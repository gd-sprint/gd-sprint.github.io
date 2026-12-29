/* workshop.js — yeni müfredatın ekranları: canlı sahne ağacı, kod okuma soruları ve bilgisayar projeleri. app.js'ten önce yüklenir. */
(function (root) {
  'use strict';
  const GD = root.GD,
    EN = root.GDEngine,
    K = root.KOC;
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const md = s => root.DERSMD(s),
    hl = s => root.Editor.hl(s.replace(/\s+$/, ''));

  /* ---------- canlı sahne ağacı ---------- */
  const GOSTER = ['position', 'text', 'visible', 'value', 'max_value', 'modulate', 'paused', 'process_mode'];
  function dugumler(rt) {
    const out = [];
    const gez = (o, on, son, kok) => {
      const p = o.host.p,
        d = o.host.d.props,
        ek = [];
      for (const k of GOSTER) {
        if (d[k] === undefined || !p.has(k)) continue;
        const v = k === 'text' ? root.T(p.get(k)) : p.get(k),
          t = rt.str(v, true),
          ilk = rt.str(typeof d[k] === 'function' ? d[k]() : d[k], true);
        if (t !== ilk && t !== '(0.0, 0.0)' && !(k === 'process_mode' && v === 0)) ek.push(k + ' = ' + t);
      }
      out.push(
        dal(
          kok ? '' : on + (son ? '└ ' : '├ '),
          `<b>${esc(p.get('name'))}</b> <i>${esc(o.host.type)}</i>${ek.length ? ' <em>' + esc(ek.join(', ')) + '</em>' : ''}`,
        ),
      );
      const c = o.host.kids;
      c.forEach((x, i) => gez(x, kok ? '' : on + (son ? '   ' : '│  '), i === c.length - 1));
    };
    rt.tree.root.host.kids.forEach(k => gez(k, '', true, true));
    return out.join('');
  }
  function visAgac(L, host, getSrc) {
    host.innerHTML = `<p class="vnote">Kodun bu sahnede çalışıyor. Zamanı ilerlet ya da bir fonksiyonunu çağır, ağaç nasıl değişiyor bak.</p>
    ${L.vis.ciz ? '<div class="agaccv"></div>' : ''}${L.vis.maske ? '<table class="maske"></table>' : ''}<pre class="agac" tabindex="0" aria-label="Sahne ağacı"></pre>
    <div class="pad"><button type="button" class="btn" data-k="oynat">Oynat</button><button type="button" class="btn ghost" data-k="ileri">0,5 sn ileri</button><button type="button" class="btn ghost" data-k="bas">Baştan</button></div>
    <div class="cagri chips"></div>
    <form class="cagir"><input type="text" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Çalıştırılacak kod" placeholder="Örn: get_child_count()"><button class="btn ghost" type="submit">Çalıştır</button></form>
    <pre class="console" aria-live="polite" hidden></pre>`;
    const $ = s => host.querySelector(s),
      ag = $('.agac'),
      con = $('.console'),
      oy = $('[data-k=oynat]'),
      inp = $('input');
    let c = null,
      sure = 0,
      stop = null,
      log = [],
      n = 0;
    /* vis.ciz: ağaçtaki her Node2D'nin yerine bir elmas çizer (640x360) */
    const C = L.vis.ciz ? root.AppVis.canvasIn($('.agaccv')) : null,
      resim = () => {
        if (!C) return;
        const x = C.ctx;
        root.StageDraw.arka(x, 640, 360, 'gunduz', 324, 36);
        if (!c) return;
        const gez = o => {
          for (const k of o.host.kids) {
            if (k.host.p.has('rotation')) {
              const p = k.host.p.get('position');
              root.PX.ciz(x, 't', 67, p.x - 18, p.y - 18, 36, 36);
            }
            gez(k);
          }
        };
        gez(c.inst);
      };
    if (C) {
      C.fig.classList.add('stage');
      C.redraw = resim;
      root.PX.hazir(resim);
    }
    /* vis.maske: { node: [...], katman: [[ad, numara]...] }: hangi node hangi katmana bakıyor */
    const maske = () => {
      const M = L.vis.maske;
      if (!M) return;
      const bak = (ad, n) => {
        const o = c && c.inst.host.kids.find(k => k.host.p.get('name') === ad);
        return !!o && Math.floor(o.host.p.get('collision_mask') / 2 ** (n - 1)) % 2 === 1;
      };
      $('.maske').innerHTML =
        `<caption>Kim hangi katmana bakıyor?</caption><tr><td></td>${M.katman.map(([ad]) => `<th scope="col">${ad}</th>`).join('')}</tr>` +
        M.node
          .map(
            ad =>
              `<tr><th scope="row">${ad}</th>${M.katman
                .map(([, n]) => {
                  const v = bak(ad, n);
                  return `<td${v ? ' class="var"' : ''}>${v ? 'evet' : 'hayır'}</td>`;
                })
                .join('')}</tr>`,
          )
          .join('');
    };
    const yaz = () => {
      resim();
      maske();
      ag.innerHTML = c
        ? `<small>${c.rt.tree.obj.host.p.get('paused') ? root.T`${sure.toFixed(1)} sn · duraklatıldı` : root.T`${sure.toFixed(1)} sn`}</small>` +
          dugumler(c.rt)
        : '';
      if (c && c.out.length !== n) {
        log.push(...c.out.slice(n));
        n = c.out.length;
      }
      con.hidden = !log.length;
      con.textContent = log.slice(-40).join('\n');
      con.scrollTop = 1e6;
    };
    const hata = e => {
      log.push('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      dur();
      yaz();
    };
    const dur = () => {
      if (stop) stop();
      stop = null;
      oy.textContent = 'Oynat';
    };
    const kur = () => {
      dur();
      c = null;
      sure = 0;
      log = [];
      n = 0;
      try {
        const src = getSrc();
        c = EN.fresh(GD.parse(src), 0, L);
        const f = [...c.cls.funcs.values()].filter(x => !x.name.startsWith('_') && !x.static),
          tus = [...new Set([...src.matchAll(/is_action_\w+\("(\w+)"/g)].map(m => m[1]))];
        $('.cagri').innerHTML =
          f
            .map(
              x =>
                `<button type="button" class="btn ghost small" data-c="${esc(x.name)}(${x.params.length ? '' : ')'}">${esc(x.name)}(${x.params.map(p => esc(p.name)).join(', ')})</button>`,
            )
            .join('') +
          tus.map(t => `<button type="button" class="btn ghost small" data-t="${t}">Tuş: ${t}</button>`).join('');
      } catch (e) {
        c = null;
        hata(e);
      }
      yaz();
    };
    const kare = () => {
      c.rt.steps = 0;
      c.rt.frame();
      sure += 1 / 60;
    };
    const calis = kod => {
      if (!c) kur();
      if (!c) return;
      try {
        c.rt.steps = 0;
        log.push('> ' + kod.replace(/\n/g, ' '));
        const v = GD.runIn(c.rt, c.inst, kod);
        if (v !== null && v !== undefined) log.push(c.rt.str(v, true));
        yaz();
      } catch (e) {
        hata(e);
      }
    };
    oy.onclick = () => {
      if (stop) return dur();
      if (!c) kur();
      if (!c) return;
      let t = 0;
      oy.textContent = 'Durdur';
      stop = root.AppVis.loop(
        () => {
          try {
            kare();
          } catch (e) {
            hata(e);
            return false;
          }
        },
        () => {
          resim();
          if (++t % 6 === 0) yaz();
        },
      );
    };
    $('[data-k=ileri]').onclick = () => {
      if (!c) kur();
      if (!c) return;
      try {
        for (let i = 0; i < 30; i++) kare();
        yaz();
      } catch (e) {
        hata(e);
      }
    };
    $('[data-k=bas]').onclick = kur;
    $('.cagri').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.t) return calis(`_tus("${b.dataset.t}")`);
      if (b.dataset.c.endsWith(')')) return calis(b.dataset.c);
      inp.value = b.dataset.c + ')';
      inp.focus();
      inp.setSelectionRange(b.dataset.c.length, b.dataset.c.length);
    };
    $('form').onsubmit = e => {
      e.preventDefault();
      if (inp.value.trim()) calis(inp.value.trim());
    };
    kur();
    return {
      stop: dur,
      onRun: r => {
        if (!r.compileError) kur();
      },
    };
  }

  /* ---------- yangın: öğrencinin yolunu ateşle birlikte oynatır ---------- */
  function visYangin(L, host, getSrc) {
    const M = L.vis.haritalar,
      PX = root.PX,
      Y = root.YANGIN;
    let mi = 0,
      zt = 0;
    host.innerHTML = `<div class="odalar" role="group" aria-label="Haritalar">${M.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="${!i}">Harita ${i + 1}</button>`).join('')}</div><div class="odafig"><canvas role="img" aria-label="Yanan zindan"></canvas></div><p class="odasatir" aria-live="polite"></p><div class="pad"><button type="button" class="btn" data-k="kac">Kaç</button></div>`;
    const cv = host.querySelector('canvas'),
      c = cv.getContext('2d'),
      say = host.querySelector('.odasatir');
    const ciz = kare => {
      const m = M[mi],
        r = Math.min(2, root.devicePixelRatio || 1),
        S = Math.min(52, Math.floor((host.clientWidth || 340) / m[0].length)),
        W = S * m[0].length,
        H = S * m.length;
      cv.width = W * r;
      cv.height = H * r;
      cv.style.width = W + 'px';
      cv.style.height = H + 'px';
      c.setTransform(r, 0, 0, r, 0, 0);
      const k = kare || Y.oyna(m, []).kareler[0],
        sk = K.skinOf ? K.skinOf().renk.k : null;
      m.forEach((s, y) =>
        [...s].forEach((h, x) => {
          const o = [x * S, y * S, S + 0.5, S + 0.5];
          const alt = m[y + 1] && m[y + 1][x] !== '#';
          if (h === '#') {
            c.fillStyle = '#30204a';
            c.fillRect(...o);
            if (alt) PX.ciz(c, 'd', 40, ...o, { carp: '#a47fc4' });
            return;
          }
          if (k.ates.has(x + ',' + y)) PX.ciz(c, 't', 73, ...o, { renk: '#ff5a1f' });
          else if (h === '~') PX.ciz(c, 't', 73, ...o);
          else PX.ciz(c, 'd', 48, ...o, { carp: '#ecd8f2' });
          if (h === 'X') PX.ciz(c, 'd', 45, ...o);
        }),
      );
      if (PX.koyu()) {
        c.save();
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = '#aab0da';
        c.fillRect(0, 0, W, H);
        c.restore();
      }
      if (sk) PX.kahraman(c, sk, (k.k[0] + 0.5) * S, (k.k[1] + 0.95) * S, S * 0.9, {});
    };
    const sec = i => {
      clearInterval(zt);
      mi = i;
      host.querySelectorAll('[data-m]').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      say.className = 'odasatir';
      say.textContent = 'Mavi su, turuncu ateş. Kaç düğmesi kodunun bulduğu yolu yürür.';
      ciz();
    };
    const kac = () => {
      sec(mi);
      let r, yol;
      try {
        const c2 = EN.fresh(GD.parse(getSrc()), 0, L);
        yol = Y.oku(GD.runIn(c2.rt, c2.inst, 'escape(' + JSON.stringify(M[mi]) + ')'));
        r = Y.oyna(M[mi], yol);
      } catch (e) {
        say.textContent = 'Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : '');
        return;
      }
      if (!yol.length) {
        say.textContent = 'Kodun bu haritada kaçış bulamadı.';
        return;
      }
      let i = 0;
      say.textContent = '';
      zt = setInterval(() => {
        if (!host.isConnected) return clearInterval(zt);
        i++;
        if (i < r.kareler.length) {
          ciz(r.kareler[i]);
          return;
        }
        clearInterval(zt);
        say.className = 'odasatir ' + (r.m === null ? 'ok' : 'no');
        say.textContent = r.m === null ? 'Dışarı çıktın.' : r.m + '.';
      }, 260);
    };
    host.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.m) sec(+b.dataset.m);
      else kac();
    };
    sec(0);
    PX.hazir(() => ciz());
    return {
      stop: () => clearInterval(zt),
      onRun: r => {
        if (!r.compileError) kac();
      },
    };
  }

  /* ---------- kod okuma ---------- */
  const satirli = s => {
    const a = s.replace(/\s+$/, '').split('\n'),
      h = hl(a.join('\n')).split('\n');
    return `<div class="oku" tabindex="0" role="group" aria-label="Kod">${a.map((l, i) => `<div><span aria-hidden="true">${i + 1}</span><code style="--t:${/^\t*/.exec(l)[0].length}">${h[i].replace(/^\t+/, '') || ' '}</code></div>`).join('')}</div>`;
  };
  /* ağaç satırları: dar ekranda not kısmı alta, dalın hizasına kayar */
  const dal = (on, ic) => `<div style="--g:${on.length}">${esc(on)}${ic}</div>`;
  const okuHtml = L =>
    L.oku || L.sorular
      ? `<section class="band" id="okusec">${L.denetim ? `<h2>Testler neye bakıyor?</h2><div class="prose"><p>${L.denetim}</p></div>` : ''}${L.oku ? `<h2>Önce oku</h2>${satirli(L.oku)}` : ''}${
          L.sorular
            ? `<div class="osorular">${L.sorular
                .map(
                  (s, i) =>
                    `<fieldset data-i="${i}"><legend>${i + 1}. ${s.s}</legend><div class="siklar metin">${s.o
                      .map((o, j) => [o, j, (j * 7 + i * 3 + L.id.length) % 5])
                      .sort((a, b) => a[2] - b[2] || a[1] - b[1])
                      .map(([o, j]) => `<button type="button" data-j="${j}">${esc(o)}</button>`)
                      .join(
                        '',
                      )}</div>${s.n ? `<div hidden>${s.n.map(n => `<p>${n}</p>`).join('')}</div>` : ''}<p class="aciklama" role="status" hidden>${s.a}</p></fieldset>`,
                )
                .join('')}</div>`
            : ''
        }</section>`
      : '';
  function okuBagla() {
    const h = document.querySelector('#okusec');
    if (!h) return;
    h.addEventListener('click', e => {
      const b = e.target.closest('[data-j]');
      if (!b || b.disabled) return;
      const f = b.closest('fieldset'),
        d = b.dataset.j === '0';
      b.classList.add(d ? 'ok' : 'no');
      b.disabled = true;
      b.setAttribute('aria-label', b.textContent + (d ? ', doğru' : ', yanlış'));
      K.unlockAudio();
      if (d) root.Efekt.dogru(b, 0, f);
      else K.snd('no');
      const p = f.querySelector('.aciklama'),
        n = f.querySelector('div[hidden]');
      if (n) {
        p.dogru = p.dogru || p.innerHTML;
        p.innerHTML = d ? p.dogru : n.children[b.dataset.j - 1].innerHTML;
        p.hidden = false;
      }
      if (d) {
        f.querySelectorAll('button').forEach(x => {
          x.disabled = true;
        });
        f.querySelector('.aciklama').hidden = false;
      }
    });
  }

  /* ---------- projeler ---------- */
  const PR = root.PROJELER || [];
  const GR = root.GodotRehber;
  const acik = (P, k) => {
    const v = (P.proje || {})[k];
    return !!(v && v[0]);
  };
  const sayim = (P, p) => {
    let n = 0,
      t = 0;
    p.adim.forEach((a, i) =>
      a.k.forEach((_, j) => {
        t++;
        if (acik(P, p.id + ':' + i + ':' + j)) n++;
      }),
    );
    return [n, t];
  };
  const kartlar = (P, ls) =>
    `<div class="projeler">${ls
      .map(p => {
        const [n, t] = sayim(P, p);
        return `<a href="#proje-${p.id}" style="--cc:var(--c-${p.bolum});--cb:var(--b-${p.bolum})"><b>${esc(p.ad)}</b><span>${esc(p.ozet)}</span><i class="kareler"><u style="width:${(n / t) * 100}%"></u></i><small>${p.kisa ? 'Yarım saat' : 'Büyük proje'}, ${n}/${t} hedef tamam</small></a>`;
      })
      .join('')}</div>`;
  /* bölümün sonunda, gerçek Godot'ta yapılacaklar: önce yarım saatlik görev, sonra varsa büyük proje */
  const bolumHtml = (P, ch) => {
    const ls = PR.filter(p => p.bolum === ch).sort((a, b) => !!b.kisa - !!a.kisa);
    return ls.length
      ? `<div class="bilg"><h3>Şimdi bilgisayarda, gerçek Godot'ta</h3><p><a href="#godot">Godot'da ilk 5 dakika</a></p>${kartlar(P, ls)}</div>`
      : '';
  };
  /* "Devam et" için: ana yolu bitmiş bir bölümün yapılmamış yarım saatlik görevi. "Şimdi değil" denen bir daha önerilmez, haritada durur. */
  const oneri = P =>
    PR.find(
      p =>
        p.kisa &&
        !acik(P, 'atla:' + p.id) &&
        (([n, t]) => n < t)(sayim(P, p)) &&
        (ls => ls.length && ls.every(l => P.done[l.id]))(root.LESSONS.filter(l => l.ch === p.bolum && !l.secmeli)),
    ) || null;
  const ertele = (P, id) => {
    P.proje = P.proje || {};
    P.proje['atla:' + id] = [1, Date.now()];
  };
  function agacSatir(spec) {
    const out = [];
    const gez = (s, on, son, kok) => {
      const [ad, tur, oz = {}, c = []] = s,
        not = [
          oz.not,
          oz.script && 'script: ' + oz.script,
          oz.grup && root.T('grup') + ': ' + oz.grup.join(', '),
          !/(konum|position) \(/i.test(oz.not || '') &&
            Array.isArray(oz.position) &&
            root.T('konum') + ' (' + oz.position.map(x => +x.toFixed(1)).join(', ') + ')',
        ].filter(Boolean);
      out.push(
        dal(
          kok ? '' : on + (son ? '└ ' : '├ '),
          `<b>${esc(ad)}</b> <i>${esc(tur)}</i>${not.length ? ' <em>' + esc(not.join(' · ')) + '</em>' : ''}`,
        ),
      );
      c.forEach((x, i) => gez(x, kok ? '' : on + (son ? '   ' : '│  '), i === c.length - 1));
    };
    gez(spec, '', true, true);
    return out.join('');
  }
  function proje(id, x) {
    const p = PR.find(q => q.id === id);
    if (!p) return false;
    const { P, save, main, V } = x,
      i = PR.indexOf(p);
    x.updateTop();
    V.chrome(null, 'projeler');
    const genis = root.PX.genis.matches;
    const ozellik = v => (v && v.ham ? v.ham : JSON.stringify(v));
    main.innerHTML = `<div class="lesson rehber" style="--cc:var(--c-${p.bolum});--cb:var(--b-${p.bolum})">${root.YeniGorunum.ust((p.kisa ? 'Kısa görev' : 'Proje') + ', bilgisayarda', genis ? 'projeler' : 'harita')}
    <header class="lh band"><h1>${esc(p.ad)}</h1></header>
    <section class="band prose"><p>${esc(p.ozet)}</p>${GR.kapak(p)}<p><b>Bitirince şunları biliyor olacaksın:</b></p><ul>${p.ogren.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
      ${p.bolum === 'o' ? root.sozHtml(P()) : ''}${p.sahne ? "<p>Bunu bilgisayarda Godot 4 ile yapacaksın, bu sayfayı orada da açabilirsin. Hedefleri önce kendi kodunla dene, örneğe sonra bak. Örnekleri gerçek Godot 4.7'de çalıştırıp denedik.</p>" : ''}
      ${p.tus ? `<table class="tus"><caption>${p.id === 'g-ilk' || p.id === 'g-hata' ? 'Tuşlar' : 'Girdi haritası (Input Map)'}</caption><tbody>${p.tus.map(t => `<tr><th scope="row"><code>${esc(t[0])}</code></th><td>${esc(t[1])}</td></tr>`).join('')}</tbody></table>` : ''}</section>
    ${GR.indirHtml(p)}
    ${
      p.sahne
        ? `<section class="band"><h2>Sahneler</h2>${Object.entries(p.sahne)
            .map(
              ([f, s]) =>
                `<details class="sahne"><summary>${esc(root.GodotFiles.yol(f))}</summary><pre class="agac" tabindex="0">${agacSatir(s)}</pre></details>`,
            )
            .join('')}${Object.entries(p.kaynak || {})
            .map(
              ([f, k]) =>
                `<details class="sahne"><summary>${esc(root.GodotFiles.yol(f))}</summary><pre class="agac" tabindex="0"><b>EnemyKind</b> <i>Resource</i>\n${Object.entries(
                  k[1],
                )
                  .map(([a, v]) => esc(a + ' = ' + ozellik(v)))
                  .join('\n')}</pre></details>`,
            )
            .join('')}</section>`
        : ''
    }
    ${p.adim
      .map(
        (
          a,
          j,
        ) => `<section class="band adim"><h2><span>${j + 1}</span>${esc(a.ad)}</h2><div class="prose">${md(a.m)}</div>${GR.adimHtml(p, j)}<h3>Şunlar olunca bitti say</h3><div class="hedef">${a.k
          .map((k, q) => {
            const key = p.id + ':' + j + ':' + q;
            return `<label class="chk"><input type="checkbox" data-key="${key}" ${acik(P(), key) ? 'checked' : ''}> <span>${esc(k)}</span></label>`;
          })
          .join('')}</div>
      ${(a.kod || []).map(f => `<details class="sahne kodd"><summary>Örnek: ${esc(root.GodotFiles.yol(f))}</summary><button type="button" class="btn ghost small" data-kop="${esc(f)}">Kopyala</button>${satirli(p.kod[f])}</details>`).join('')}</section>`,
      )
      .join('')}
    ${GR.takilHtml(p)}
    ${p.ek.length ? `<section class="band prose"><h2>Kendin geliştir</h2><p>Bunların hazır örneği yok. Takılırsan ilgili derse dön ya da derslerin Yardım'ındaki "Soru sor" kısmına yaz.</p><ul>${p.ek.map(e => `<li>${esc(e)}</li>`).join('')}</ul></section>` : ''}
    <section class="band">${genis ? `<a class="btn big" href="#projeler">${root.T('Projelere dön')}</a>` : '<a class="btn big" href="#harita">Haritaya dön</a>'}</section></div>`;
    GR.bagla(main.firstElementChild, p);
    main.firstElementChild.addEventListener('change', e => {
      const k = e.target.dataset.key;
      if (!k) return;
      const s = P();
      s.proje = s.proje || {};
      s.proje[k] = [e.target.checked ? 1 : 0, Date.now()];
      save();
      K.unlockAudio();
      K.snd(e.target.checked ? 'ok' : 'tik', 5);
      const [n, t] = sayim(s, p);
      if (n === t && e.target.checked) {
        K.confetti(130);
        K.snd('win');
      }
    });
    main.firstElementChild.addEventListener('click', async e => {
      const b = e.target.closest('[data-kop]');
      if (!b) return;
      const kod = p.kod[b.dataset.kop];
      let ok = false;
      try {
        await navigator.clipboard.writeText(kod);
        ok = true;
      } catch (er) {
        const t = document.createElement('textarea');
        t.value = kod;
        document.body.appendChild(t);
        t.select();
        try {
          ok = document.execCommand('copy');
        } catch (e2) {
          /* yok */
        }
        t.remove();
      }
      b.textContent = ok ? 'Kopyalandı' : 'Olmadı, elle seçip kopyala';
    });
    return true;
  }
  /* Bütün Godot projeleri tek sayfada. Bilgisayarda sol menüdeki "Godot" burayı açar, telefonda aynı projeler haritada bölümlerin sonunda durur. */
  function liste(x) {
    const { P, main, V } = x,
      T = root.T,
      p = P();
    x.updateTop();
    V.chrome(null, 'projeler');
    const tamam = q => {
        const [n, t] = sayim(p, q);
        return n === t;
      },
      hazir = q => root.LESSONS.filter(l => l.ch === q.bolum && !l.secmeli).every(l => p.done[l.id]);
    const kisa = PR.filter(q => q.kisa),
      buyuk = PR.filter(q => !q.kisa),
      sira =
        kisa.find(q => sayim(p, q)[0] && !tamam(q)) ||
        oneri(p) ||
        kisa.find(q => !tamam(q)) ||
        buyuk.find(q => !tamam(q)),
      bol = q => root.CHAPTERS.find(c => c.id === q.bolum);
    const kart = q => {
      const [n, t] = sayim(p, q),
        b = bol(q);
      return `<a class="pk" href="#proje-${q.id}" style="--cb:var(--b-${q.bolum})">${GR.resim(q)}<b>${esc(q.ad)}</b><span>${esc(q.ozet)}</span><i class="kareler"><u style="width:${(n / t) * 100}%"></u></i><small>${n === t ? T('Bitti') : n ? T`${n}/${t} hedef tamam` : b && !hazir(q) ? T`Önce "${esc(T(b.title))}" bölümünü bitirmen iyi olur` : T('Hazırsın')}</small></a>`;
    };
    main.innerHTML = `${root.PX.genis.matches ? '' : root.YeniGorunum.ust(T('Bilgisayarda'), 'harita')}<div class="pliste"><h1>${T('Godot projeleri')}</h1><p>${T("Burada öğrendiklerini gerçek Godot'da kurarsın. Her projenin başlangıç dosyası ve adım adım anlatımı var.")}</p>
    ${sira ? `<section class="psira" style="--cb:var(--b-${sira.bolum})">${GR.resim(sira)}<div><small>${T(sayim(p, sira)[0] ? 'Kaldığın proje' : 'Buradan devam et')}</small><h2>${esc(sira.ad)}</h2><p>${esc(sira.ozet)}</p><p class="acts"><a class="btn big" href="#proje-${sira.id}">${T(sayim(p, sira)[0] ? 'Devam et' : 'Projeyi aç')}</a><a class="btn ghost" href="#godot">${T("Godot'da ilk 5 dakika")}</a></p></div></section>` : `<p><a class="btn ghost" href="#godot">${T("Godot'da ilk 5 dakika")}</a></p>`}
    <h2>${T('Yarım saatlik görevler')}</h2><div class="pks">${kisa.map(kart).join('')}</div><h2>${T('Büyük projeler')}</h2><div class="pks">${buyuk.map(kart).join('')}</div></div>`;
  }
  root.Atolye = { liste, visYangin, visAgac, okuHtml, okuBagla, bolumHtml, proje, oneri, ertele };
})(window);
