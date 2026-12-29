/* stage.js — mekanik dersleri için canlı oyun sahnesi.
   Kullanıcının betiği oyuncuyu sürer; sahne para, diken, düşman, mermi, kamera, efektleri yönetir.
   Sözleşme: para_toplandi(), hasar_al(kaynak), can, dokunulmaz, mermiler, mermi_isabet(),
   dusman_guncelle(d, oyuncu, delta), kamera_guncelle(hedef, delta), sarsinti, puan, kombo, Durum/durum.
   Oyun hissi (hepsi isteğe bağlı): olcek (Vector2), donma ve parlama (saniye), ekran_kayma (Vector2, piksel), hedef_kirildi().
   Oyunum (views.js) sim.oy verir (game_extras.js, Bolum): iksir, sandık, hayalet gibi ekler. Derslerde yoktur, o satırlar çalışmaz.
   vis seçenekleri: ayar, kiyas, ornek, yaz, sade, hedefCan, yenile, olcer, olcum (ayrıntısı Stage'in başında). */
(function (root) {
  'use strict';
  const VW = 640,
    VH = 360;
  const BASE = { coin: '#ffc22e', hero: '#2fb183', target: '#ef7a3c' },
    RY = 'Rubik, sans-serif';
  /* Oyuncu. o: x, by (ayak), w, h (24x32'ye göre ezilme), face, vx, vy, floor, ph, flash */
  function hero(c, o, sk) {
    const kosu = o.anim
      ? o.anim === 'run'
        ? Math.floor(o.t / 8) % 2
        : o.anim !== 'idle' && sk.renk.k[2]
      : o.floor
        ? Math.abs(o.vx) > 20 && Math.floor(o.ph * 2) % 2
        : sk.renk.k[2];
    root.PX.kahraman(c, sk.renk.k, o.x, o.by + 1, 44, {
      en: o.w / 24,
      uz: o.h / 32,
      yon: o.face,
      adim: kosu,
      beyaz: o.flash,
    });
  }
  function coin(c, x, y, s, sk) {
    if (sk.para.id === 'elmas') root.PX.ciz(c, 't', 67, x - 14, y - 14, 28, 28);
    else root.PX.ciz(c, 't', s > 0.5 ? 151 : 152, x - 14, y - 14, 28, 28);
  }
  function bullet(c, x, y, dx, dy, t, sk) {
    const te = sk.mermi.id === 'alev',
      b = te ? 26 : 18;
    c.save();
    c.translate(x, y);
    c.rotate((dx < 0 ? -1 : 1) * t * 0.3);
    root.PX.ciz(c, te ? 'c' : 'i', te ? 8 : 99, -b / 2, -b / 2, b, b);
    c.restore();
  }
  /* oda parçaları, (X, Y) karenin sol üstü. durum: yay basılı, bayrak alınmış */
  function parca(c, h, X, Y, durum) {
    const P = root.PX,
      T = 32;
    if (h === 'Y') P.ciz(c, 't', durum ? 107 : 108, X, Y, T, T);
    else if (h === 'A') P.ciz(c, 't', 27, X, Y, T, T);
    else if (h === 'D') P.ciz(c, 't', 28, X, Y, T + 0.5, T + 0.5);
    else if (h === 'K') {
      P.ciz(c, 't', 131, X, Y, T, T);
      if (durum) P.ciz(c, 't', 111, X, Y - 6, T, T);
    }
  }
  function foe(c, x, by, sq, dir, t, sk, renk) {
    if (sk.dusman.id === 'yarasa' && !renk) {
      root.PX.ciz(c, 'c', [24, 25, 26, 25][Math.floor(t / 6) % 4], x - 21, by - 42 + Math.sin(t * 0.12) * 3, 42, 42, {
        ters: dir > 0,
      });
      return;
    }
    const w = 38 * (1 + sq),
      h = 38 * (1 - sq);
    root.PX.ciz(c, 'd', 108, x - w / 2, by - h + 2, w, h, { ters: dir < 0, renk: renk ? renk[0] : '#9a62e0' });
  }
  /* gökyüzü ve düz zemin: koleksiyon, boss ve tanıtım sahneleri */
  function arka(c, W, H, tema, gy, s) {
    const Z = root.PX.tema(tema),
      b = s * 2.6;
    root.PX.gok(c, W, H, Z.gok, gy - b * 1.02, b, 0, Z.carp);
    for (let y = gy, i = 0; y < H; y += s, i++)
      for (let x = 0; x < W; x += s)
        root.PX.zemin(c, Z.zemin, x, y, s + 0.5, i > 0, true, true, true, Z.karo && { carp: Z.karo });
  }
  const LABELS = {
    ui_left: '◀',
    ui_right: '▶',
    ui_up: '▲',
    ui_down: '▼',
    jump: 'Zıpla',
    dash: 'Dash',
    attack: 'Ateş',
    ui_accept: 'Tamam',
  };

  /* Sahnenin kendi stilleri: sürgüler, iki yönlü düğme, print kutusu */
  const CSS = `.skiyas{display:grid;grid-template-columns:1fr 1fr;max-width:420px;margin:0 0 12px;border-radius:14px;overflow:hidden;box-shadow:inset 0 0 0 2px var(--line)}
.skiyas button{min-height:48px;padding:0 8px;border:0;background:none;color:var(--ink);font:550 16px var(--el);touch-action:manipulation}
.skiyas [aria-pressed=true]{background:var(--acc);color:var(--aink);font-weight:650}
.sayar{margin:16px 0 0;max-width:560px}.sayar label{display:grid;grid-template-columns:1fr auto;font:600 16px/1.3 var(--el);color:var(--ink)}
.sayar output{font:700 17px var(--mono);font-variant-numeric:tabular-nums}.sayar label.yok{color:var(--muted)}
.sayar input{grid-column:1/-1;-webkit-appearance:none;appearance:none;width:100%;height:46px;margin:0 0 4px;background:none;cursor:pointer}
.sayar input::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:var(--line)}.sayar input::-moz-range-track{height:12px;border-radius:6px;background:var(--line)}
.sayar input::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:32px;margin-top:-10px;border-radius:11px;border:0;box-shadow:inset 0 -4px 0 var(--accd);background:var(--acc)}
.sayar input::-moz-range-thumb{width:28px;height:28px;border-radius:11px;border:0;box-shadow:inset 0 -4px 0 var(--accd);background:var(--acc)}
.sayar input:disabled{opacity:.4}.sayar .pad{margin-top:4px}
.scikti{margin:14px 0 0}.scikti b{font:600 15px var(--el);color:var(--muted)}
.scikti pre{height:82px;margin:4px 0 0;padding:8px 12px;box-sizing:border-box;overflow:hidden;font:15px/22px var(--mono);white-space:pre;text-overflow:ellipsis;background:var(--code);color:var(--codeink);border-radius:12px}
#zor{margin-bottom:12px}.modlar .ac{margin-left:auto;min-width:86px;min-height:44px;padding:0 10px 4px;border:0;border-radius:11px;background:var(--yuz);box-shadow:inset 0 0 0 2px var(--line),inset 0 -4px 0 var(--line);color:var(--ink);font:550 15px var(--el);touch-action:manipulation}.modlar .ac[aria-pressed=true]{background:var(--acc);box-shadow:inset 0 -4px 0 var(--accd);color:var(--aink)}
.modlar .bilgi{color:var(--muted)}.modlar .on:has(.ac) small{padding-top:2px}.kalan summary{padding:11px 0;font:600 16px var(--el);cursor:pointer}.kalan .modlar{margin-top:0}
.sureler{width:100%;border-collapse:collapse;margin:8px 0 26px;font:500 16px var(--el);font-variant-numeric:tabular-nums}.sureler th,.sureler td{text-align:left;padding:10px 8px 10px 0;border-bottom:2px solid var(--soft)}.sureler td{font-weight:700}`;
  function stil() {
    if (document.getElementById('stagecss')) return;
    const s = document.createElement('style');
    s.id = 'stagecss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  /* Son üç print satırı. Kodda print varsa kutu baştan açılır, sonra yerinden oynamaz. */
  function Cikti(host) {
    stil();
    const d = document.createElement('div');
    d.className = 'scikti';
    d.hidden = true;
    d.innerHTML = '<b>print çıktısı</b><pre></pre>';
    host.appendChild(d);
    const p = d.querySelector('pre');
    let eski = '';
    return {
      kur: src => {
        d.hidden = !/^[^#\n]*\bprint\w*\(/m.test(src || '');
        eski = p.textContent = '';
      },
      yaz: lines => {
        if (!lines || !lines.length) return;
        const y = lines
          .slice(-3)
          .map(l => String(l).slice(0, 160))
          .join('\n');
        if (y === eski) return;
        eski = p.textContent = y;
        d.hidden = false;
      },
    };
  }

  /* L.vis seçenekleri (hepsi isteğe bağlı):
   ayar: [{ad, min, max, adim, etiket, birim}]  sürgü; betikteki aynı adlı const/var sayısının yerine geçer
   yaz(map)   "Bu sayıları koduma yaz" düğmesi çağırır; map = {AD: sayı}. Kodda bulunamayan adları dizi olarak döndürebilir.
   kiyas: true | {sabit: {AD: sayı}, etiket: ['Efektsiz', 'Efektli'], gorsel: false}  iki yönlü düğme
   ornek: betik metni  "Bitmiş halini dene" düğmesi
   sade: true  sahne kendiliğinden ezme, sarsma, parlatma yapmaz; sadece betiğin dediği olur
   hedefCan: 3 (hedef kaç vuruşta kırılır), yenile: 2 (hedef ve para kaç sn sonra geri gelir)
   bayrak: 'CHECKPOINTS'  betikteki bu listenin sayılarına (yatay yer, piksel) yere bayrak diker; farthest geçtiyse bayrak alınmış görünür
   ayarSonra: true  sürgüler ders bitene kadar gizli durur, api.ayarAc() açar
   Düşman sözlüğünde "warning" true ise düşmanın üstünde ünlem çıkar.
   olcer: [{ad, etiket, max}]  sayıyı çubuk olarak gösterir ; olcum: true  zıplamanın yüksekliğini ve süresini ölçer */
  function Stage(L, host, getSrc) {
    const A = root.AppVis,
      GD = root.GD,
      sk = root.KOC.skinOf(),
      snd = root.KOC.snd;
    const TM = root.PX.tema(L.vis.tema || sk.tema.id),
      KO = TM.karo ? { carp: TM.karo } : undefined;
    const PAL = Object.assign({}, BASE, { hero: sk.renk.c[0], dark: TM.koyu });
    const C = A.canvasIn(host),
      say = A.note(host);
    C.fig.classList.add('stage');
    const O = L.vis,
      AY = O.ayar || [],
      KI = O.kiyas === true ? {} : O.kiyas || null,
      kisitli = root.KOC.calm && root.KOC.calm();
    stil();
    const btns = (L.vis.buttons || ['ui_left', 'ui_right', 'jump']).filter(b => LABELS[b]);
    const dirs = btns.filter(b => b.startsWith('ui_') && b !== 'ui_accept'),
      acts = btns.filter(b => !dirs.includes(b));
    const pad = document.createElement('div');
    pad.className = 'gpad';
    pad.innerHTML = `<div class="gdir${dirs.length > 3 ? ' dort' : ''}">${dirs.map(b => `<button type="button" class="btn ghost" data-k="a:${b}" aria-label="${b}">${LABELS[b]}</button>`).join('')}</div>
    <div class="gact">${acts.map(b => `<button type="button" class="btn ghost" data-k="a:${b}">${LABELS[b]}</button>`).join('')}</div>`;
    host.appendChild(pad);
    const et = (KI && KI.etiket) || ['Efektsiz', 'Efektli'],
      kd = document.createElement('div');
    if (KI) {
      kd.className = 'skiyas';
      kd.setAttribute('role', 'group');
      kd.setAttribute('aria-label', 'Karşılaştır');
      kd.innerHTML = et
        .map((x, i) => `<button type="button" data-e="${i}" aria-pressed="${i === 1}">${x}</button>`)
        .join('');
      host.appendChild(kd);
    }
    const bar = A.controls(host, [
      { k: 'start', t: L.vis.startText || 'Oyna', cls: L.vis.startText ? 'big' : '' },
      ...(O.ornek ? [{ k: 'ornek', t: 'Bitmiş halini dene' }] : []),
      ...(O.dugme || []),
    ]);
    const ad = document.createElement('div'),
      basamak = a => (String(a.adim || 1).split('.')[1] || '').length;
    if (AY.length) {
      ad.className = 'sayar';
      ad.innerHTML =
        AY.map(
          (a, i) =>
            `<label><span>${a.etiket || a.ad}</span><output></output><input type="range" aria-label="${a.etiket || a.ad}" data-i="${i}" min="${a.min}" max="${a.max}" step="${a.adim || 1}"></label>`,
        ).join('') +
        `<div class="pad">${O.yaz ? '<button type="button" class="btn" data-k="yaz">Bu sayıları koduma yaz</button>' : ''}<button type="button" class="btn ghost" data-k="geri">Koddaki sayılara dön</button></div>`;
      host.appendChild(ad);
    }
    ad.hidden = !!O.ayarSonra;
    const cikti = L.vis.make ? null : Cikti(host);
    const held = new Set();
    A.holdButtons(pad, held);
    const unkey = A.keyHeld(held, {
      ArrowLeft: 'ui_left',
      ArrowRight: 'ui_right',
      ArrowUp: 'ui_up',
      ArrowDown: 'ui_down',
      ' ': 'jump',
      w: 'jump',
      a: 'ui_left',
      d: 'ui_right',
      s: 'ui_down',
      ...(O.dugme ? { r: 'geri', p: 'dur', Escape: 'dur' } : {}),
      Shift: 'dash',
      x: 'dash',
      k: 'dash',
      z: 'attack',
      j: 'attack',
    });

    let sim = null,
      stop = null,
      lv = null,
      coins = [],
      targets = [],
      enemies = [],
      parts = [],
      after = [];
    let cam = { x: VW / 2, y: VH / 2 },
      shakeAuto = 0,
      t = 0,
      face = 1,
      land = 0,
      wasFloor = true,
      prevVy = 0,
      prevCan = null,
      hurtFlash = 0;
    const basik = {};
    let overlay = null,
      collected = 0,
      startT = 0,
      err = '',
      runSpeed = 260,
      label = '',
      walkPh = 0;

    /* sürgü ve kıyas durumu */
    let yalin = false,
      ornekMod = false,
      ovr = {},
      taban = {},
      ilk = new Map(),
      kirli = false,
      donuk = 0,
      vurulan = null,
      olc = null,
      yolda = [];
    const gorselsiz = () => yalin && (!KI || KI.gorsel !== false);
    const ses = (n, i) => {
      if (!gorselsiz()) snd(n, i);
    };

    const fnum = v => (v == null ? 0 : GD.num(v));
    const safeGet = n => {
      try {
        return sim && sim.has(n) ? sim.get(n) : null;
      } catch (e) {
        return null;
      }
    };
    const burst = (x, y, n, col, sp, up, g) => {
      if (gorselsiz()) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2,
          s = sp * (0.3 + Math.random());
        parts.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - (up || 0),
          life: 1,
          dec: 0.025 + Math.random() * 0.03,
          col,
          r: 2 + Math.random() * 2.5,
          g: g == null ? 400 : g,
        });
      }
    };

    const kaynak = () => (ornekMod ? O.ornek : getSrc());
    const kurSim = src => new GD.Sim(src, { level: L.vis.level, fallback: L.vis.fallback });
    const degisik = src => {
      const m = Object.assign({}, ovr, yalin && KI && KI.sabit);
      return Object.keys(m).length ? root.sabitYaz(src, m).src : src;
    };
    function kurDegisik() {
      const src = kaynak();
      let s = kurSim(src);
      for (const a of AY) {
        const v = s.has(a.ad) ? s.get(a.ad) : null,
          n = typeof v === 'number' || v instanceof GD.F ? fnum(v) : null;
        if (n !== taban[a.ad]) delete ovr[a.ad]; /* koddaki sayı değişti, artık o geçerli */
        taban[a.ad] = n;
      }
      surgu();
      const d = degisik(src);
      if (d !== src) s = kurSim(d);
      ilk = new Map(s.inst.f);
      return s;
    }
    /* sürgülerin görünen hali */
    function surgu() {
      if (!AY.length) return;
      ad.querySelectorAll('label').forEach((l, i) => {
        const a = AY[i],
          yok = taban[a.ad] == null,
          v = ovr[a.ad] != null ? ovr[a.ad] : yok ? a.min : taban[a.ad],
          g = l.querySelector('input');
        l.classList.toggle('yok', yok);
        g.disabled = yok;
        g.value = v;
        l.querySelector('output').textContent = yok
          ? 'kodunda yok'
          : v.toFixed(basamak(a)) + (a.birim ? ' ' + a.birim : '');
      });
    }
    /* sahneyi baştan başlatmadan sayıları değiştir: yeni sayılarla kurulan boş kopyadan yalnızca değişenleri al */
    function canliYaz() {
      if (!sim || L.vis.make) return;
      try {
        const y = kurSim(degisik(kaynak())),
          say2 = v => typeof v === 'number' || v instanceof GD.F || v instanceof GD.V2;
        for (const [k, v] of y.cls.consts) if (say2(v) && !GD.eq(v, sim.cls.consts.get(k))) sim.cls.consts.set(k, v);
        for (const [k, v] of y.inst.f) if (say2(v) && ilk.has(k) && !GD.eq(v, ilk.get(k))) sim.inst.f.set(k, v);
        ilk = new Map(y.inst.f);
      } catch (e) {
        say('Bu sayılarla kod çalışmadı: ' + e.message);
      }
    }
    function kiyasSec(e) {
      yalin = !e;
      kd.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === (e ? 1 : 0))));
      kirli = true;
    }

    const yeniDusman = (x, y, sozluk) => {
      const d = sozluk || new GD.GDict(),
        p = new GD.V2(x, y);
      d.set('position', p);
      d.set('velocity', new GD.V2(0, 0));
      d.set('state', 0);
      d.set('start', p);
      d.set('time', new GD.F(0));
      d.set('direction', 1);
      return { d, alive: true, sq: 0 };
    };
    function build() {
      if (stop) stop();
      err = '';
      overlay = null;
      parts = [];
      after = [];
      collected = 0;
      hurtFlash = 0;
      donuk = 0;
      vurulan = null;
      olc = null;
      yolda = [];
      kirli = false;
      try {
        if (cikti) cikti.kur(kaynak());
        sim = L.vis.make ? L.vis.make() : kurDegisik();
        if (!sim.level) throw new GD.GDError('Bu sahne bir seviye bekliyor');
      } catch (e) {
        sim = null;
        err = e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : '');
        say('Kodun başlamadı: ' + err);
        snd('no');
        draw();
        return;
      }
      lv = sim.level;
      coins = lv.coins.map(c => ({ x: c.x, y: c.y, ph: Math.random() * 6 }));
      targets = lv.targets.map(c => ({ x: c.x, y: c.y, hp: O.hedefCan || 1 }));
      enemies = lv.enemies.map(e => yeniDusman(e.x, e.y));
      const hs = sim.has('SPEED') ? fnum(safeGet('SPEED')) : 0;
      runSpeed = hs > 0 ? hs : 260;
      const b = sim.body;
      cam = { x: b.pos.x, y: b.pos.y };
      wasFloor = true;
      prevVy = 0;
      prevCan = sim.has('health') ? fnum(safeGet('health')) : null;
      startT = performance.now();
      say(help());
      if (sim.oy) {
        if (O.kur) O.kur(sim);
        sim.oy.bagla({
          coins,
          enemies,
          yeni: yeniDusman,
          burst,
          ses,
          hasar: damage,
          topla: n => {
            if (!sim.hasFn('coin_collected')) collected += n;
            for (let i = 0; i < n; i++) if (sim.hasFn('coin_collected')) sim.call('coin_collected', []);
          },
        });
        if (sim.oy.soz) {
          say(sim.oy.soz);
          sim.oy.soz = '';
        }
      }
      stop = A.loop(tick, draw);
    }
    function help() {
      const klavye = root.matchMedia && matchMedia('(hover: hover)').matches,
        parts2 = [
          !btns.length
            ? klavye
              ? 'Klavye: oklar, boşluk, Shift/X dash, Z ateş.'
              : ''
            : 'Tuşlar: ' +
              btns.map(b => root.T(LABELS[b])).join(' ') +
              (klavye ? ' (klavye: oklar, boşluk, Shift/X dash, Z ateş).' : '.'),
        ];
      if (ornekMod) parts2.unshift('Şu an bitmiş kod çalışıyor.');
      if (kisitli && (sim.has('shake') || sim.has('camera_shake_offset')))
        parts2.push('Cihazında "hareketi azalt" açık, bu yüzden ekranı sallamıyorum; sayılar yine hesaplanıyor.');
      if (coins.length && !O.yenile) parts2.push('Paraları topla.');
      if (lv && lv.exit) parts2.push('Çıkış kapısına ulaş.');
      return parts2.filter(Boolean).join(' ');
    }
    function fail(e) {
      err = e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : '');
      say('Kodun çalışırken durdu: ' + err);
      sim = null;
      snd('no');
      return false;
    }
    function respawn() {
      const b = sim.body;
      b.pos = new GD.V2(lv.start.x, lv.start.y);
      b.vel = new GD.V2(0, 0);
      burst(b.pos.x, b.pos.y, 14, '#fff', 120, 0, 0);
    }
    /* onWin bir nesne döndürürse bitiş yazısını o belirler: { baslik, alt, devam: true (kendiliğinden sürer) } */
    function bitir() {
      if (L.vis.onWin) {
        const r = L.vis.onWin(overlay.time, collected, lv.coins.length, sim);
        if (r) Object.assign(overlay, r);
      }
    }
    function dugme(k) {
      if (!sim || !sim.oy || overlay) return;
      const oy = sim.oy;
      if (k === 'dur') oy.duraklat();
      else if (k === 'geri') oy.geri();
      if (oy.soz) {
        say(oy.soz);
        oy.soz = '';
      }
      dugmeYaz();
    }
    function dugmeYaz() {
      const d = bar.querySelector('[data-k=dur]');
      if (d) d.textContent = sim && sim.oy && sim.oy.durdu ? 'Devam et' : 'Duraklat';
    }
    const over = (b, r) =>
      Math.abs(b.pos.x - (r.x + r.w / 2)) < b.w / 2 + r.w / 2 &&
      Math.abs(b.pos.y - (r.y + r.h / 2)) < b.h / 2 + r.h / 2;
    function damage(src) {
      if (sim.hasFn('take_damage')) {
        sim.call('take_damage', [new GD.V2(src.x, src.y)]);
        if (O.bayrak) {
          ses('vur');
          hurtFlash = 1;
        }
      } else {
        ses('vur');
        respawn();
        hurtFlash = 1;
      }
    }

    function tick() {
      if (!sim || overlay) {
        t++;
        return;
      }
      t++;
      const oy = sim.oy; /* sadece Oyunum'da var */
      if (oy) {
        for (const k of ['dur', 'geri']) {
          const v = held.has(k);
          if (v && !basik[k]) dugme(k);
          basik[k] = v;
        }
        if (oy.durdu) return;
      }
      if (kirli) {
        kirli = false;
        canliYaz();
      }
      const b = sim.body;
      try {
        sim.step(held);
      } catch (e) {
        if (cikti) cikti.yaz(sim.lines);
        return fail(e);
      }
      if (cikti && t % 6 === 0) cikti.yaz(sim.lines);
      /* donma: betik kendi hareketini durdurur, sahne de düşmanı, mermiyi, parçacığı */
      if (sim.has('freeze_left') && fnum(safeGet('freeze_left')) > 0) {
        if (++donuk === 90) say('donma bir buçuk saniyedir bitmedi. Her karede delta kadar azalıyor mu?');
        return;
      }
      donuk = 0;
      if (yolda.length) yolda = yolda.filter(y => (y.kalan -= 1 / 60) > 0 || (y.geri(), false));
      const vx = b.vel.x,
        vy = b.vel.y;
      if (vx > 5) face = 1;
      else if (vx < -5) face = -1;
      const bk = safeGet('facing');
      if (bk != null) {
        const k = bk instanceof GD.V2 ? bk.x : typeof bk === 'number' || bk instanceof GD.F ? fnum(bk) : 0;
        if (k > 0) face = 1;
        else if (k < 0) face = -1;
      }
      // zıplama / iniş efektleri
      if (O.olcum) {
        const ay = b.pos.y + b.h / 2;
        if (wasFloor && !b.floor && vy < 0) olc = { y0: ay - vy / 60, y: ay, x: b.pos.x, n: 1, tepe: 0, son: 0 };
        else if (olc && !olc.son) {
          olc.n++;
          if (ay < olc.y) {
            olc.y = ay;
            olc.x = b.pos.x;
            olc.tepe = olc.n;
          }
          if (b.floor) olc.son = olc.n;
        }
      }
      if (wasFloor && !b.floor && vy < -150) {
        ses('zipla');
        burst(b.pos.x, b.pos.y + b.h / 2, 8, '#f4ecd8', 90, 20);
      }
      if (!wasFloor && b.floor && prevVy > 320) {
        land = 1;
        burst(b.pos.x, b.pos.y + b.h / 2, 10, '#f4ecd8', 110, 30);
        if (!sim.has('shake') && !O.sade) shakeAuto = Math.min(0.5, prevVy / 1400);
      }
      wasFloor = b.floor;
      prevVy = vy;
      if (b.floor && Math.abs(vx) > 20) walkPh += Math.abs(vx) / 600;
      // duvar kayması kıvılcımı
      if (b.wall && !b.floor && vy > 40 && t % 3 === 0)
        parts.push({
          x: b.pos.x - (b.wallN * b.w) / 2,
          y: b.pos.y + 6,
          vx: b.wallN * 40,
          vy: -20,
          life: 1,
          dec: 0.06,
          col: PAL.coin,
          r: 2,
          g: 200,
        });
      // dash izi
      if (Math.abs(vx) > runSpeed * 1.5 && t % 2 === 0) after.push({ x: b.pos.x, y: b.pos.y, f: face, life: 1 });
      if (sk.iz.id === 'toz' && Math.abs(vx) > 60 && t % 4 === 0)
        parts.push({
          x: b.pos.x - face * 10,
          y: b.pos.y + 8 - Math.random() * 16,
          vx: -face * 20,
          vy: -10,
          life: 1,
          dec: 0.03,
          col: t % 8 ? '#ffe28a' : '#ffffff',
          r: 2,
          g: -20,
        });
      if (sk.iz.id === 'simsek' && Math.abs(vx) > 120 && t % 2 === 0)
        parts.push({
          x: b.pos.x - face * 12,
          y: b.pos.y + (Math.random() - 0.5) * 24,
          vx: -face * 90,
          vy: (Math.random() - 0.5) * 60,
          life: 1,
          dec: 0.08,
          col: '#8fe3ff',
          r: 1.8,
          g: 0,
        });
      // paralar
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        if (Math.hypot(c.x - b.pos.x, c.y - b.pos.y) < 22) {
          coins.splice(i, 1);
          collected++;
          ses('para');
          if (oy) oy.para(c);
          if (O.yenile) yolda.push({ kalan: O.yenile, geri: () => coins.push(c) });
          burst(c.x, c.y, 12, PAL.coin, 120, 40, 200);
          if (sim.hasFn('coin_collected')) {
            try {
              sim.call('coin_collected', []);
            } catch (e) {
              return fail(e);
            }
          }
        }
      }
      if (oy) {
        try {
          oy.kare();
        } catch (e) {
          return fail(e);
        }
        if (oy.soz) {
          say(oy.soz);
          oy.soz = '';
        }
        if (oy.son) {
          overlay = Object.assign({ t: 0, time: oy.n / 60 }, oy.son);
          if (overlay.kind === 'win') {
            snd('win');
            bitir();
          } else {
            snd('no');
            if (O.onLose) O.onLose(sim);
          }
          return;
        }
      }
      // dikenler
      for (const s of lv.spikes)
        if (over(b, s)) {
          try {
            damage({ x: s.x + s.w / 2, y: s.y + s.h / 2 });
          } catch (e) {
            return fail(e);
          }
          break;
        }
      // düşmanlar
      const pv = new GD.V2(b.pos.x, b.pos.y);
      for (const en of enemies) {
        if (!en.alive) continue;
        if (sim.hasFn('update_enemy')) {
          try {
            sim.call('update_enemy', [en.d, oy ? oy.gordu(en, pv) : pv, new GD.F(1 / 60)]);
          } catch (e) {
            return fail(e);
          }
        }
        const k = en.d.get('position'),
          h = en.d.get('velocity');
        if (!(k instanceof GD.V2) || !(h instanceof GD.V2))
          return fail(new GD.GDError('düşman sözlüğünde "position" ve "velocity" Vector2 olmalı'));
        const hk = oy ? oy.hizKat(en) : 1;
        en.d.set('position', new GD.V2(k.x + (h.x * hk) / 60, k.y + (h.y * hk) / 60));
        if (oy) oy.yuru(en, k);
        en.sq += Math.abs(h.x) / 900 + 0.04;
        const kk = en.d.get('position');
        if (Math.abs(kk.x - b.pos.x) < 12 + b.w / 2 && Math.abs(kk.y - b.pos.y) < 12 + b.h / 2) {
          try {
            damage({ x: kk.x, y: kk.y });
          } catch (e) {
            return fail(e);
          }
        }
      }
      // mermiler
      const ms = safeGet('bullets');
      if (Array.isArray(ms)) {
        for (const m of ms) {
          if (!(m instanceof GD.GDict)) continue;
          const p = m.get('position');
          if (!(p instanceof GD.V2)) continue;
          const om = m.get('lifetime');
          if (om != null && fnum(om) <= 0) continue; /* çarpmış, silinmeyi bekliyor */
          let hit = null,
            kirik = false;
          for (const tg of targets)
            if (tg.hp > 0 && Math.hypot(tg.x - p.x, tg.y - p.y) < 18) {
              tg.hp--;
              hit = tg;
              if (tg.hp <= 0) {
                kirik = true;
                if (O.yenile)
                  yolda.push({
                    kalan: O.yenile,
                    geri: () => {
                      tg.hp = O.hedefCan || 1;
                    },
                  });
              }
              break;
            }
          if (!hit)
            for (const en of enemies) {
              if (!en.alive) continue;
              const k = en.d.get('position');
              if (Math.hypot(k.x - p.x, k.y - p.y) < 18) {
                kirik = oy ? oy.vur(en) : true;
                en.alive = !kirik;
                hit = { x: k.x, y: k.y, en };
                break;
              }
            }
          if (!hit)
            for (const s of lv.solids)
              if (!s.oneway && p.x > s.x && p.x < s.x + s.w && p.y > s.y && p.y < s.y + s.h) {
                burst(p.x, p.y, 4, '#ddd', 60, 0, 100);
                m.set('lifetime', new GD.F(0));
                break;
              }
          if (hit) {
            m.set('lifetime', new GD.F(0));
            vurulan = hit;
            if (O.sade) ses('vur');
            burst(hit.x, hit.y, 18, PAL.target, 160, 40, 300);
            if (!sim.has('shake') && !O.sade) shakeAuto = Math.max(shakeAuto, 0.25);
            if (sim.hasFn('bullet_hit')) {
              try {
                sim.call('bullet_hit', []);
              } catch (e) {
                return fail(e);
              }
            }
            if (kirik && sim.hasFn('target_broken')) {
              try {
                sim.call('target_broken', []);
              } catch (e) {
                return fail(e);
              }
            }
          }
        }
      }
      // can / hasar efekti
      if (prevCan != null) {
        const c = fnum(safeGet('health'));
        if (c < prevCan) {
          ses('vur');
          hurtFlash = 1;
          vurulan = b;
          burst(b.pos.x, b.pos.y, 10, PAL.hero, 140, 40);
        }
        prevCan = c;
        if (c <= 0) {
          overlay = Object.assign({ kind: 'lose', t: 0 }, O.onLose && O.onLose(sim));
        }
      }
      // seviye dışına düşme
      if (b.pos.y > lv.H + 200) respawn();
      // çıkış
      if (lv.exit && over(b, lv.exit)) {
        overlay = { kind: 'win', t: 0, time: oy ? oy.n / 60 : (performance.now() - startT) / 1000 };
        snd('win');
        bitir();
      }
      // durum etiketi
      if (L.vis.label) {
        try {
          const v = sim.get(L.vis.label);
          const en = L.vis.enumName && sim.cls.consts.get(L.vis.enumName);
          label = en ? en.keys()[fnum(v)] || String(fnum(v)) : GD.gstr(v);
        } catch (e) {
          label = '';
        }
      }
      // kamera
      let target;
      if (sim.hasFn('update_camera')) {
        try {
          const r = sim.call('update_camera', [new GD.V2(b.pos.x, b.pos.y), new GD.F(1 / 60)]);
          if (!(r instanceof GD.V2)) throw new GD.GDError('update_camera bir Vector2 döndürmeli');
          cam = { x: r.x, y: r.y };
        } catch (e) {
          return fail(e);
        }
      } else {
        target = { x: b.pos.x + vx * 0.25, y: b.pos.y - 30 };
        cam.x += (target.x - cam.x) * 0.1;
        cam.y += (target.y - cam.y) * 0.08;
        cam.x = lv.W <= VW ? lv.W / 2 : Math.max(VW / 2, Math.min(lv.W - VW / 2, cam.x));
        cam.y = lv.H <= VH ? lv.H - VH / 2 : Math.max(VH / 2, Math.min(lv.H - VH / 2, cam.y));
      }
      // fizik efektleri
      for (const p of parts) {
        p.x += p.vx / 60;
        p.y += p.vy / 60;
        p.vy += p.g / 60;
        p.life -= p.dec;
      }
      parts = parts.filter(p => p.life > 0);
      if (parts.length > 400) parts.splice(0, parts.length - 400);
      after.forEach(a => {
        a.life -= 0.08;
      });
      after = after.filter(a => a.life > 0);
      if (land > 0) land = Math.max(0, land - 0.12);
      if (hurtFlash > 0) hurtFlash = Math.max(0, hurtFlash - 0.05);
      shakeAuto = Math.max(0, shakeAuto - 0.04);
    }

    /* ---------- çizim ---------- */
    function drawBg(c, ox, oy) {
      root.PX.gok(c, VW, VH, TM.gok, 150 - oy * 0.12, 120, ox * 0.18 + (TM.koyu ? 0 : t * 0.05), TM.carp);
    }
    /* karolar harita satırlarından çizilir; komşusuna bakıp köşesini seçer */
    function drawTiles(c, x0, y0, x1, y1) {
      const T = lv.T,
        R = lv.rows,
        h = R.length,
        w = R[0].length,
        dolu = (x, y) => (y >= h || x < 0 || x >= w ? true : y < 0 ? false : R[y][x] === '#'),
        PX = root.PX;
      for (let y = Math.max(0, Math.floor(y0 / T)); y <= y1 / T; y++)
        for (let x = Math.floor(x0 / T); x <= x1 / T; x++) {
          const ch = y >= h ? '#' : x < 0 || x >= w ? (dolu(Math.max(0, Math.min(w - 1, x)), y) ? '#' : '.') : R[y][x],
            X = x * T,
            Y = y * T;
          if (ch === '#')
            PX.zemin(c, TM.zemin, X, Y, T + 0.5, dolu(x, y - 1), dolu(x, y + 1), dolu(x - 1, y), dolu(x + 1, y), KO);
          else if (ch === '=') PX.ciz(c, 't', 146, X, Y, T + 0.5, T, KO);
          else if (ch === '^') PX.ciz(c, 't', 68, X, Y, T, T);
        }
      if (lv.exit) {
        const e = lv.exit,
          g = 36,
          X = e.x + e.w / 2 - g / 2,
          Y = e.y + e.h - g * 2;
        PX.ciz(c, 't', 130, X, Y, g, g + 0.5);
        PX.ciz(c, 't', 150, X, Y + g, g, g);
        c.font = '650 24px ' + RY;
        c.textAlign = 'center';
        const m = c.measureText('ÇIKIŞ').width + 20;
        c.fillStyle = '#fff';
        A.rrect(c, X + g / 2 - m / 2, Y - 40, m, 32, 9);
        c.fill();
        c.fillStyle = '#2f354c';
        c.fillText('ÇIKIŞ', X + g / 2, Y - 15);
      }
    }
    function drawHero(c, b, parla) {
      const dok = fnum(safeGet('invincible'));
      if (dok > 0 && Math.floor(t / 4) % 2 === 0) return;
      const vy = b.vel.y,
        vx = b.vel.x;
      let sw = 1,
        sh = 1;
      if (!b.floor) {
        if (vy < 0) {
          sw = 0.86;
          sh = 1.14;
        } else {
          sw = 1.06;
          sh = 0.95;
        }
      }
      if (land > 0) {
        sw = 1 + land * 0.3;
        sh = 1 - land * 0.25;
      }
      const ol = sim.has('stretch') ? safeGet('stretch') : null;
      if (O.sade || gorselsiz()) sw = sh = 1;
      if (ol instanceof GD.V2 && !gorselsiz()) {
        sw = Math.max(0.2, Math.min(2.5, ol.x || 0));
        sh = Math.max(0.2, Math.min(2.5, ol.y || 0));
      }
      const idle = b.floor && Math.abs(vx) < 20 ? Math.sin(t * 0.08) * 1.2 : 0;
      const w = b.w * sw,
        h = b.h * sh - idle,
        x = b.pos.x,
        by = b.pos.y + b.h / 2;
      hero(
        c,
        {
          x,
          by,
          w,
          h,
          face,
          vx,
          vy,
          floor: b.floor,
          t,
          anim: L.vis.anim && label,
          ph: walkPh,
          flash: !kisitli && !gorselsiz() && (parla || (hurtFlash > 0.5 && !O.sade)),
        },
        sk,
      );
    }
    function drawEnemy(c, en) {
      const k = en.d.get('position'),
        h = en.d.get('velocity');
      const sq = Math.sin(en.sq * 6) * 0.12,
        w = 28 * (1 + sq),
        hh = 22 * (1 - sq);
      const x = k.x,
        by = k.y + 14,
        dir = h.x < -1 ? -1 : h.x > 1 ? 1 : sim && sim.body.pos.x < x ? -1 : 1;
      const g = sim.oy && sim.oy.gorunus(en);
      if (g && g.boy) {
        c.save();
        c.translate(x, by);
        c.scale(g.boy, g.boy);
        c.translate(-x, -by);
      }
      foe(c, x, by, sq, dir, t, sk, g && g.renk);
      if (g && g.boy) c.restore();
      const uy = en.d.get('warning');
      if (uy != null && GD.truthy(uy)) {
        c.fillStyle = '#2f354c';
        c.fillRect(x - 15, by - 78, 30, 40);
        c.fillStyle = '#ffc22e';
        c.fillRect(x - 12, by - 75, 24, 34);
        c.fillStyle = '#2f354c';
        c.fillRect(x - 3, by - 71, 6, 16);
        c.fillRect(x - 3, by - 51, 6, 6);
      }
      if (g && en.mc > 1) {
        c.fillStyle = 'rgba(16,20,36,.8)';
        c.fillRect(x - 17, by - 46, 34, 7);
        c.fillStyle = '#ff6b5e';
        c.fillRect(x - 16, by - 45, 32 * Math.max(0, en.can / en.mc), 5);
      }
      const en2 = L.vis.enumName ? sim && sim.cls.consts.get(L.vis.enumName) : null,
        ds = en.d.get('state');
      if (en2 && ds != null && sim.hasFn('update_enemy')) {
        const s = en2.keys()[fnum(ds)];
        if (s && !(sim.oy && !fnum(ds))) {
          /* Oyunum'da çok düşman var: sadece devriyeden çıkanın etiketi */ c.font = '600 27px ' + RY;
          c.textAlign = 'center';
          c.fillStyle = '#fff';
          const tw = c.measureText(s).width + 12;
          c.fillRect(x - tw / 2, by - hh * 1.3 - 40, tw, 33);
          c.fillStyle = '#2f354c';
          c.fillText(s, x, by - hh * 1.3 - 14);
        }
      }
    }
    function draw() {
      const c = C.ctx;
      c.save();
      c.setTransform(C.cv.width / VW, 0, 0, C.cv.height / VH, 0, 0);
      if (!sim || !lv) {
        c.clearRect(0, 0, VW, VH);
        arka(c, VW, VH, L.vis.tema || sk.tema.id, 296, 40);
        hero(c, { x: 150, by: 296, w: 48, h: 64, face: 1, vx: 0, vy: 0, floor: true, ph: 0 }, Object.assign({}, sk));
        const y = err
          ? 'Kod durdu, nedeni aşağıda'
          : L.vis.startText
            ? "Hazır olunca Başlat'a bas"
            : 'Kodunu yaz, "Oyna"ya bas';
        c.font = '650 27px ' + RY;
        c.textAlign = 'center';
        const w = c.measureText(y).width + 44;
        c.fillStyle = '#fff';
        A.rrect(c, VW / 2 - w / 2, 92, w, 58, 15);
        c.fill();
        c.fillStyle = '#2f354c';
        c.fillText(y, VW / 2, 131);
        c.restore();
        return;
      }
      const sars = sim.has('shake') ? Math.min(1, Math.max(0, fnum(safeGet('shake')))) : shakeAuto;
      let sx = (Math.random() * 2 - 1) * 14 * sars * sars,
        sy = (Math.random() * 2 - 1) * 14 * sars * sars;
      const ek = sim.has('camera_shake_offset') ? safeGet('camera_shake_offset') : null,
        kis = q => Math.max(-40, Math.min(40, q || 0));
      if (ek instanceof GD.V2) {
        sx = kis(ek.x);
        sy = kis(ek.y);
      }
      if (kisitli || gorselsiz()) sx = sy = 0;
      const ox = cam.x - VW / 2 + sx,
        oy = cam.y - VH / 2 + sy;
      drawBg(c, ox, oy);
      c.save();
      c.translate(-Math.round(ox), -Math.round(oy));
      drawTiles(c, ox - 40, oy - 40, ox + VW + 40, oy + VH + 40);
      if (sim.oda) {
        const o = sim.oda;
        for (const [x, y, s] of o.yay) parca(c, 'Y', x * 32, y * 32, !s);
        for (const [x, y] of o.kapi) parca(c, 'D', x * 32, y * 32);
        for (const [x, y] of o.anahtar) parca(c, 'A', x * 32, y * 32 + Math.sin(t * 0.06) * 3);
        for (const q of o.bayrak) parca(c, 'K', q[0] * 32, q[1] * 32, q === o.secili);
      }
      if (O.bayrak) {
        const l = safeGet(O.bayrak),
          v = fnum(safeGet('farthest')),
          kapali = sim.has('CHECKPOINTS_ON') && !fnum(safeGet('CHECKPOINTS_ON'));
        const son = !(sim && sim.has('farthest')); /* zor hâl: en uzak yerine son geçilen bayrak yanar */
        if (Array.isArray(l) && !kapali)
          for (const q of l)
            if (typeof q === 'number' || q instanceof GD.F) {
              const x = fnum(q);
              if (son && Math.abs(sim.body.pos.x - x) < 16) sim.sonBayrak = x;
              parca(c, 'K', x - 16, lv.start.y - 16, son ? sim.sonBayrak === x : x <= v);
            }
      }
      if (sim.oy) sim.oy.ciz(c, 0, A);
      for (const cn of coins)
        coin(c, cn.x, cn.y + Math.sin(t * 0.05 + cn.ph) * 2, Math.abs(Math.cos(t * 0.06 + cn.ph)), sk);
      const par = !gorselsiz() && sim.has('flash_left') && fnum(safeGet('flash_left')) > 0 ? vurulan : null;
      for (const tg of targets)
        if (tg.hp > 0) {
          root.PX.ciz(c, 'i', 57, tg.x - 17, tg.y - 16, 34, 34, { beyaz: par === tg && !kisitli });
          if (O.hedefCan > 1)
            for (let i = 0; i < tg.hp; i++) {
              c.fillStyle = PAL.dark ? '#fff' : '#2f354c';
              c.fillRect(tg.x - tg.hp * 5 + i * 10 + 1, tg.y - 26, 8, 6);
            }
        }
      for (const en of enemies) if (en.alive) drawEnemy(c, en);
      for (const a of after) {
        c.globalAlpha = a.life * 0.4;
        root.PX.kahraman(c, sk.renk.k, a.x, a.y + 17, 40, { yon: a.f, adim: 1 });
      }
      c.globalAlpha = 1;
      drawHero(c, sim.body, par === sim.body);
      if (par && kisitli) {
        const q = par.pos || par;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(q.x, q.y, 22, 0, 7);
        c.stroke();
      }
      if (olc && olc.tepe) {
        c.strokeStyle = PAL.dark ? '#ffc22e' : '#2f354c';
        c.lineWidth = 2.5;
        c.setLineDash([8, 6]);
        c.beginPath();
        c.moveTo(olc.x - 60, olc.y);
        c.lineTo(olc.x + 60, olc.y);
        c.stroke();
        c.setLineDash([]);
      }
      const ms = safeGet('bullets');
      if (Array.isArray(ms))
        for (const m of ms) {
          if (!(m instanceof GD.GDict)) continue;
          const p = m.get('position'),
            v = m.get('velocity');
          if (!(p instanceof GD.V2)) continue;
          const vxv = v instanceof GD.V2 ? v.x : 0,
            vyv = v instanceof GD.V2 ? v.y : 0,
            l = Math.hypot(vxv, vyv) || 1;
          bullet(c, p.x, p.y, vxv / l, vyv / l, t, sk);
        }
      if (sim.oy) sim.oy.ciz(c, 1, A);
      for (const p of parts) {
        c.globalAlpha = Math.max(0, p.life);
        c.fillStyle = p.col;
        c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalAlpha = 1;
      if (label) {
        const b = sim.body;
        c.font = '700 27px ' + RY;
        c.textAlign = 'center';
        const tw = c.measureText(label).width + 14;
        c.fillStyle = '#ffc22e';
        c.fillRect(b.pos.x - tw / 2, b.pos.y - b.h / 2 - 46, tw, 34);
        c.fillStyle = '#2f354c';
        c.fillText(label, b.pos.x, b.pos.y - b.h / 2 - 20);
      }
      c.restore();
      if (hurtFlash > 0 && !gorselsiz()) {
        const g = c.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VW * 0.7);
        g.addColorStop(0, 'rgba(255,0,0,0)');
        g.addColorStop(1, 'rgba(255,30,40,' + hurtFlash * (kisitli || O.sade ? 0.2 : 0.45) + ')');
        c.fillStyle = g;
        c.fillRect(0, 0, VW, VH);
      }
      hud(c);
      if (sim.oy && sim.oy.durdu && !overlay) {
        c.fillStyle = 'rgba(10,14,20,.6)';
        c.fillRect(0, 0, VW, VH);
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.font = '800 44px ' + RY;
        c.fillText(sim.oy.baslik || 'Duraklatıldı', VW / 2, VH / 2);
      }
      if (overlay) {
        overlay.t++;
        c.fillStyle = 'rgba(10,14,20,.6)';
        c.fillRect(0, 0, VW, VH);
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.font = '800 44px ' + RY;
        c.fillText(overlay.baslik || (overlay.kind === 'win' ? 'Bölüm bitti' : 'Canın bitti'), VW / 2, VH / 2 - 8);
        c.font = '500 27px ' + RY;
        c.fillText(
          overlay.alt ||
            (overlay.kind === 'win'
              ? overlay.time.toFixed(1) +
                ' sn · ' +
                collected +
                ' para' +
                (lv.coins.length ? ' / ' + lv.coins.length : '')
              : 'Baştan başlıyor'),
          VW / 2,
          VH / 2 + 32,
        );
        if ((overlay.kind === 'lose' || overlay.devam) && overlay.t > (overlay.bekle || 80)) build();
        else if (overlay.kind === 'win' && !overlay.devam) {
          c.fillText('Bir daha oynamak için aşağıdaki düğmeye bas', VW / 2, VH / 2 + 68);
        }
      }
      c.restore();
    }
    function hud(c) {
      let x = 12;
      const cb = sim.oy && sim.oy.on('arayuz') && sim.oy.bar;
      if (cb) {
        c.fillStyle = 'rgba(16,20,36,.72)';
        A.rrect(c, x - 2, 10, 124, 24, 7);
        c.fill();
        c.fillStyle = cb[2] ? '#ef5b41' : '#2fb183';
        c.fillRect(x + 3, 15, 114 * Math.max(0, Math.min(1, cb[0] / cb[1])), 14);
        x += 134;
      } else if (sim.has('health')) {
        const cn = Math.max(0, fnum(safeGet('health'))),
          mx = sim.has('MAX_HEALTH') ? fnum(safeGet('MAX_HEALTH')) : Math.max(3, cn);
        const n = Math.min(10, Math.round(mx));
        for (let i = 0; i < n; i++) {
          root.PX.ciz(c, 't', i < cn ? 44 : 46, x + i * 28 - 4, 8, 30, 30);
        }
        x += n * 28 + 10;
      }
      const score = sim.has('score') ? fnum(safeGet('score')) : collected;
      if (lv.coins.length || sim.has('score')) {
        coin(c, x + 8, 23, 1, sk);
        c.fillStyle = PAL.dark ? '#fff' : '#2f354c';
        c.font = '700 27px ' + RY;
        c.textAlign = 'left';
        c.fillText(String(Math.round(score)), x + 21, 32);
        x += 94;
      }
      if (sim.has('combo')) {
        const k = fnum(safeGet('combo'));
        if (k > 1) {
          c.fillStyle = PAL.dark ? '#ffc22e' : '#a81f1f';
          c.font = '800 28px ' + RY;
          c.textAlign = 'left';
          c.fillText('x' + k, x, 32);
        }
      }
      const kutu = (a, y, w, h) => {
        c.fillStyle = 'rgba(16,20,36,.72)';
        A.rrect(c, a, y, w, h, 8);
        c.fill();
      };
      if (olc && olc.tepe) {
        const s =
          Math.round(olc.y0 - olc.y) +
          ' px  ↑' +
          (olc.tepe / 60).toFixed(2) +
          (olc.son ? '  ↓' + ((olc.son - olc.tepe) / 60).toFixed(2) + ' sn' : ' sn');
        c.font = '700 27px ' + RY;
        c.textAlign = 'left';
        const w = c.measureText(s).width + 24;
        kutu(10, VH - 50, w, 40);
        c.fillStyle = '#fff';
        c.fillText(s, 22, VH - 21);
      }
      if (sim.oy)
        sim.oy.satirlar().forEach((s, i) => {
          c.font = '700 25px ' + RY;
          c.textAlign = 'left';
          const w = c.measureText(s).width + 20;
          kutu(VW - w - 8, 8 + i * 42, w, 36);
          c.fillStyle = '#fff';
          c.fillText(s, VW - w + 2, 35 + i * 42);
        });
      (O.olcer || []).forEach((o, i) => {
        if (!sim.has(o.ad)) return;
        const v = Math.max(0, Math.min(1, fnum(safeGet(o.ad)) / (o.max || 1))),
          y = 10 + i * 46;
        c.font = '700 27px ' + RY;
        c.textAlign = 'left';
        const m = c.measureText(o.etiket || o.ad).width;
        kutu(VW - m - 154, y, m + 144, 40);
        c.fillStyle = '#fff';
        c.fillText(o.etiket || o.ad, VW - m - 142, y + 29);
        c.fillStyle = 'rgba(255,255,255,.28)';
        c.fillRect(VW - 132, y + 13, 110, 14);
        c.fillStyle = '#ffc22e';
        c.fillRect(VW - 132, y + 13, 110 * v, 14);
      });
    }

    C.redraw = draw;
    root.PX.hazir(() => {
      if (!sim) draw();
    });
    bar.querySelector('[data-k=start]').onclick = () => {
      ornekMod = false;
      build();
      dugmeYaz();
    };
    for (const q of O.dugme || [])
      bar.querySelector('[data-k=' + q.k + ']').onclick = e => {
        e.currentTarget.blur();
        if (q.f) q.f(e.currentTarget, sim);
        else dugme(q.k);
      };
    if (O.ornek)
      bar.querySelector('[data-k=ornek]').onclick = () => {
        ornekMod = true;
        build();
      };
    if (KI)
      kd.addEventListener('click', e => {
        const b = e.target.closest('[data-e]');
        if (b) kiyasSec(b.dataset.e === '1');
      });
    if (AY.length) {
      ad.addEventListener('input', e => {
        const a = AY[e.target.dataset.i];
        if (!a) return;
        ovr[a.ad] = +e.target.value;
        if (yalin && KI.sabit && a.ad in KI.sabit) kiyasSec(1);
        surgu();
        kirli = true;
      });
      ad.addEventListener('change', e => e.target.blur());
      ad.querySelector('[data-k=geri]').onclick = () => {
        ovr = {};
        surgu();
        kirli = true;
      };
      const yb = ad.querySelector('[data-k=yaz]');
      if (yb)
        yb.onclick = () => {
          const m = {};
          for (const a of AY) if (taban[a.ad] != null) m[a.ad] = ovr[a.ad] != null ? ovr[a.ad] : taban[a.ad];
          const ek = O.yaz(m) || [],
            n = Object.keys(m).length - ek.length;
          say(
            (n > 0 ? 'Sayılar koduna yazıldı.' : 'Koda bir şey yazmadım.') +
              (ek.length ? ' Kodunda ' + ek.join(' ve ') + ' henüz yok, önce onu tanımla.' : ''),
          );
        };
      try {
        const s = kurSim(getSrc());
        for (const a of AY) {
          const v = s.has(a.ad) ? s.get(a.ad) : null;
          taban[a.ad] = typeof v === 'number' || v instanceof GD.F ? fnum(v) : null;
        }
      } catch (e) {
        for (const a of AY) taban[a.ad] = null;
      }
      surgu();
    }
    say(L.vis.startText ? '' : 'Kodunu yaz, sonra "Oyna"ya bas.');
    draw();
    return {
      ayarAc: () => {
        ad.hidden = false;
      },
      sim: () => sim,
      dur: () => {
        if (stop) stop();
      },
      stop: () => {
        if (stop) stop();
        unkey();
      },
      onRun: res => {
        if (!res.compileError) {
          ornekMod = false;
          build();
        }
      },
    };
  }
  root.Stage = Stage;
  root.StageCikti = Cikti;
  root.StageDraw = { stil, parca, hero, coin, bullet, foe, arka };
})(window);
