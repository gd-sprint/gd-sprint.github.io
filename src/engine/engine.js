/* engine.js — ders testlerini çalıştırır (tarayıcı + node) */
(function (root) {
  'use strict';
  const GD = root.GD;

  /* L.sahne varsa betik gerçek bir sahne ağacında çalışır: { kok: tarif, sahneler: {yol: tarif}, autoload, siniflar } */
  function fresh(prog, limit, L) {
    const out = [];
    const rt = new GD.Runtime({ out: l => out.push(l), stepLimit: limit || 3000000 });
    if (L && L.sahne) rt.scenes = L.sahne.sahneler || {};
    const cls = rt.load(prog);
    rt.user = cls;
    if (L && L.sahne) {
      rt.makeTree(L.sahne);
      if (L.sahne.kok) {
        const k = rt.build(L.sahne.kok);
        rt.addRoot(k);
      }
      if (!rt.inst) rt.inst = rt.instantiate(cls);
      return { rt, cls, inst: rt.inst, out };
    }
    const inst = rt.instantiate(cls, null);
    return { rt, cls, inst, out };
  }
  function toJS(v) {
    if (v instanceof GD.F) return v.v;
    if (v instanceof GD.V2) return { x: v.x, y: v.y };
    if (Array.isArray(v)) return v.map(toJS);
    if (v instanceof GD.GDict) {
      const o = {};
      for (const [k, x] of v.m.values()) o[GD.gstr(k)] = toJS(x);
      return o;
    }
    return v;
  }
  function unorderedEq(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    const rest = b.slice();
    for (const x of a) {
      const i = rest.findIndex(y => GD.eq(x, y, 1e-4));
      if (i < 0) return false;
      rest.splice(i, 1);
    }
    return true;
  }
  function makeT(prog, src, L) {
    return {
      GD,
      src,
      js: toJS,
      v: (x, y) => new GD.V2(x, y),
      vi: (x, y) => new GD.V2(x, y, true),
      f: x => new GD.F(x),
      sim: o => new GD.Sim(prog, o),
      agac: () => {
        const p = prog;
        const c = { rt: new GD.Runtime({}) };
        c.rt.user = c.rt.load(p);
        c.rt.makeTree();
        c.inst = c.rt.instantiate(c.rt.user);
        c.inst.host.p.set('name', 'Main');
        c.rt.addRoot(c.inst);
        return c;
      },
      taze: () => fresh(prog, 0, L),
      val: code => {
        const c = fresh(prog, 0, L);
        return GD.runIn(c.rt, c.inst, code);
      },
      steps: code => {
        const c = fresh(prog, 0, L);
        c.rt.steps = 0;
        const v = GD.runIn(c.rt, c.inst, code);
        return { v, steps: c.rt.steps };
      },
    };
  }
  /* Godot'un derlemeyeceği kodu çalıştırmadan durdurur (linter.js yüklüyse) */
  function denetle(prog, L) {
    const h = root.GDDenetle && root.GDDenetle.denetle(prog, L);
    if (h) throw h;
  }
  function lineOf(e) {
    return e && e.line > 0 ? e.line : 0;
  }

  /* Çok adımlı ders: lesson.steps = [{baslik, gorev, tests, hints, cozum}]; upto adımına kadarki testler birikimli çalışır. lesson.ayri: her adım kendi başına sınanır */
  function testsOf(lesson, upto) {
    if (!lesson.steps) return lesson.tests.map(t => Object.assign({ step: 0 }, t));
    const n = upto == null ? lesson.steps.length - 1 : Math.min(upto, lesson.steps.length - 1);
    const all = [];
    for (let i = lesson.ayri ? n : 0; i <= n; i++)
      for (const t of lesson.steps[i].tests) all.push(Object.assign({ step: i }, t));
    return all;
  }
  /* if is_on_floor: gibi, çağrılmadan koşula konan fonksiyon */
  function parantezsiz(prog, src) {
    const ls = src.split('\n');
    for (let i = 0; i < ls.length; i++)
      for (const m of ls[i]
        .replace(/#.*/, '')
        .matchAll(/\b(?:if|elif|while|and|or|not)\s+(?:not\s+)?([a-z_]\w*)(?=\s*(?::|and\b|or\b|$))/g))
        if (m[1] !== 'not' && (prog.funcs.has(m[1]) || /^is_(on_(floor|wall|ceiling)|queued_for_deletion)$/.test(m[1])))
          return { ad: m[1], line: i + 1 };
    return null;
  }
  /* Robotun komutları öğrencinin koduna eklenir. Kod boşlukla girintiliyse eklenen kısım da öyle olmalı. */
  function ekle(src, ek) {
    const m = /^( +)\S/m.exec(src);
    return src.replace(/\s+$/, '') + '\n\n\n' + (m ? ek.replace(/^\t+/gm, t => m[1].repeat(t.length)) : ek);
  }
  function runTests(lesson, src, upto) {
    const res = { compileError: null, results: [], out: [], passed: false, stepOk: [] };
    let prog;
    const n = src.replace(/\s+$/, '').split('\n').length;
    try {
      prog = GD.parse(lesson.ek ? ekle(src, lesson.ek) : src);
      denetle(prog, lesson);
    } catch (e) {
      const l = lineOf(e);
      res.compileError =
        lesson.ek && l > n
          ? {
              msg: /"(\w+)"/.test(e.message)
                ? '"' + /"(\w+)"/.exec(e.message)[1] + '" adını robot kullanıyor, başka bir ad seç.'
                : 'Kodun sonunda bir şey yarım kalmış.',
              line: 0,
            }
          : { msg: e.message, line: l };
      return res;
    }
    let dur = false; /* takılan testten sonrakiler denenmez, yoksa bekleme her testte baştan başlar */
    for (const t of testsOf(lesson, upto)) {
      const r = {
        step: t.step,
        label: t.label || (t.ex ? t.ex + '  →  ' + t.eq : t.out ? 'Çıktı: ' + t.out.join(' / ') : 'Test'),
        ok: false,
      };
      if (dur) {
        r.err = 'Önceki test takıldı, bunu denemedim.';
        res.results.push(r);
        continue;
      }
      GD.sureKoy(GD.SURE);
      try {
        if (t.out) {
          const c = fresh(prog, 0, lesson);
          if (lesson.sahne) {
            if (t.sure) c.rt.advance(t.sure);
          } else if (c.rt.hasMethod(c.inst, '_ready')) c.rt.call(c.inst, '_ready', []);
          for (const l of c.out) res.out.push(l);
          r.got = c.out.join('\n');
          r.exp = t.out.join('\n');
          const cs = c.out.join('\n').split('\n'),
            ts = t.out.join('\n').split('\n'); /* print içindeki \n de yeni satırdır */
          r.ok = cs.length === ts.length && cs.every((l, i) => l.trim() === ts[i].trim());
        } else if (t.ex || t.run) {
          const c = fresh(prog, 0, lesson);
          const v = GD.runIn(c.rt, c.inst, t.run || t.ex);
          const e = GD.runIn(c.rt, c.inst, t.eq);
          for (const l of c.out) res.out.push(l);
          r.got = c.rt.str(v, true);
          r.exp = c.rt.str(e, true);
          r.ok = t.unordered ? unorderedEq(v, e) : GD.eq(v, e, 1e-4);
          if (!r.ok && v === null && root.GDDenetle)
            r.ipucu = root.GDDenetle.returnIpucu(prog, t.run || t.ex) || undefined;
        } else if (t.js) {
          const x = t.js(makeT(prog, src, lesson));
          r.ok = x === true;
          if (!r.ok) r.msg = typeof x === 'string' ? x : 'Beklenen davranış görülmedi';
        }
      } catch (e) {
        if (!(e instanceof GD.GDError)) {
          r.err = 'İç hata: ' + (e && e.message);
        } else {
          dur = !!e.takildi;
          r.err = e.message;
          r.line = lineOf(e);
          if (e.line < 0) r.err += ' (test kodunu çalıştırırken)';
        }
      }
      if (!r.ok && !r.err && !r.ipucu) {
        const f = parantezsiz(prog, src);
        if (f) {
          r.ipucu = f.ad + ' sonunda () yok. Parantezsiz yazınca fonksiyon çalışmaz, şart da hep doğru sayılır.';
          r.line = r.line || f.line;
        }
      }
      res.results.push(r);
    }
    GD.sureKoy(0);
    res.passed = res.results.length > 0 && res.results.every(r => r.ok);
    for (const r of res.results) res.stepOk[r.step] = res.stepOk[r.step] !== false && r.ok;
    return res;
  }

  /* serbest alan: betiği bir sahne ağacına koyar, _ready'yi çalıştırır; bekleyen await/Timer/Tween varsa en çok 10 sn, _process varsa 1 sn ilerletir */
  function runFree(src) {
    const out = [];
    let agac = null;
    try {
      const prog = GD.parse(src);
      if (!prog.extendsName) prog.extendsName = 'Node';
      denetle(prog);
      const rt = new GD.Runtime({
        out: l => {
          out.push(l);
          if (out.length > 300) throw new GD.GDError('Çıktı çok uzun (300 satır); durduruldu.', 0);
        },
      });
      const cls = rt.load(prog);
      rt.user = cls;
      rt.makeTree();
      const inst = rt.instantiate(cls, null);
      if (inst.host instanceof GD.Host && inst.host.d.props.process_mode !== undefined) {
        inst.host.p.set('name', 'Main');
        rt.addRoot(inst);
        const kare = rt.hasMethod(inst, '_process') || rt.hasMethod(inst, '_physics_process');
        for (let i = 0; i < 600 && !rt.tree.bitti && ((kare && i < 60) || rt.pending()); i++) rt.frame();
        if (inst.host.kids.length) agac = GD.agac(inst);
      } else {
        rt.onready(inst);
        if (rt.hasMethod(inst, '_ready')) rt.call(inst, '_ready', []);
      }
      if (
        !cls.funcs.size ||
        !['_ready', '_init', '_process', '_physics_process', '_enter_tree'].some(f => rt.hasMethod(inst, f))
      )
        out.push('(Bilgi: _ready() fonksiyonu yok; çalıştırılacak bir şey bulunamadı.)');
      return { out, agac };
    } catch (e) {
      return { out, err: e.message, line: lineOf(e) };
    }
  }

  root.GDEngine = { ekle, testsOf, runTests, runFree, toJS, makeT, fresh, unorderedEq };
})(typeof window !== 'undefined' ? window : globalThis);
