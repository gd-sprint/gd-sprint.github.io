/* playtest_view.js — "Sus ve izle": oyuncu kayıtları odanın üstünde oynar, cevaplar koddaki sabitlere yazılır. "On odanın sırası": iki odaya dokununca yer değiştirirler.
   Hesaplar game/watch_players.js ve game/level_curve.js'te, sabitler lessons/chapters/playtest.js'teki SABIT ile okunup yazılır. */
(function (root) {
  'use strict';
  const S = root.SABIT,
    K = root.KOC,
    PX = root.PX,
    T = 32,
    vir = x => x.toFixed(1).replace('.', DIL.virgul);
  const CSS = `.kayit{margin:0 0 18px}.kayit h3{margin:16px 0 8px}.kayit .no5{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.kayit .no6{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.kayit button{min-height:48px;padding:4px 6px 8px;border:0;border-radius:12px;background:var(--yuz);box-shadow:inset 0 0 0 2px var(--line),inset 0 -4px 0 var(--line);color:var(--ink);font:600 17px var(--el);touch-action:manipulation}
.kayit [aria-pressed=true]{background:var(--acc);box-shadow:inset 0 -4px 0 var(--accd);color:var(--aink)}.kayit .cev{display:grid;gap:8px}.kayit .cev button{text-align:left;padding:10px 14px 14px;font-size:16px;line-height:1.35}.kayit input[type=range]{width:100%;min-height:44px;margin:0;accent-color:var(--cb)}.kayit p{margin:10px 0 0;min-height:24px;font:550 16px/1.4 var(--el)}
.egri{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:6px}.egri button{display:grid;grid-template-columns:24px 84px 1fr 34px;align-items:center;gap:10px;width:100%;min-height:52px;padding:5px 10px 5px 12px;border:0;border-radius:12px;background:var(--soft);color:var(--ink);font:650 17px var(--el);text-align:left;touch-action:manipulation}.egri [aria-pressed=true]{outline:3px solid var(--acc);outline-offset:-1px;background:var(--mark)}
.egri canvas{display:block;width:84px;height:34px;border-radius:6px}.egri span{height:14px;border-radius:7px;background:var(--line);overflow:hidden}.egri i{display:block;height:100%;min-width:3px;border-radius:7px;background:var(--cc)}.egri .zor i{background:#e2702f}.egri b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}.egri .bos{opacity:.45}`;
  function stil() {
    root.StageDraw.stil();
    if (document.getElementById('kayitcss')) return;
    const e = document.createElement('style');
    e.id = 'kayitcss';
    e.textContent = CSS;
    document.head.appendChild(e);
  }

  /* ---------- oyuncu kayıtları ----------
   d: { host, ed: LevelEditor'ün döndürdüğü, rows(), src(), yaz(src) }. Dönen: { yenile(), stop() } */
  const SAW = [
    ['jumped_at_wall', 'Duvarın dibinde zıplayıp durdular'],
    ['too_hard', 'Oda onlara zor geldi'],
    ['hated_spring', 'Yayı beğenmediler'],
  ];
  const WHY = [
    ['not_seen', 'Göremediler'],
    ['not_understood', 'Anlamadılar'],
    ['not_able', 'Yapamadılar'],
  ];
  function Kayit(d) {
    stil();
    const h = d.host;
    let raf = 0,
      sec = -1,
      gordu = new Set(),
      an = '',
      bitti = false;
    h.className = 'kayit';
    const v = (ad, y) => {
        const x = S.oku(d.src(), ad);
        return x === undefined ? y : x;
      },
      degisti = () => d.rows() && d.rows().join() !== d.ilk.join();
    const dur = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      d.ed.hayalet(null);
    };
    const dugme = (l, ad) =>
      l
        .map(
          ([k, t]) => `<button type="button" data-ad="${ad}" data-v="${k}" aria-pressed="${v(ad) === k}">${t}</button>`,
        )
        .join('');
    function ciz() {
      const r = d.rows();
      if (!r) {
        h.innerHTML = '';
        return;
      }
      const a = r.join();
      if (a !== an) {
        an = a;
        gordu = new Set();
        sec = -1;
        dur();
      }
      const yeni = degisti(),
        g = v('GUESS', -1),
        sor = yeni && !(g >= 0 && g <= 5),
        x = +v('STUCK_X', 0) || 0,
        cevap = v('STUCK_X', 0) && v('SAW', '');
      d.ed.isaret(yeni ? 0 : x);
      h.innerHTML =
        (sor
          ? `<h3 id="kt">Beş oyuncudan kaçı geçer?</h3><div class="no6" role="group" aria-labelledby="kt">${[0, 1, 2, 3, 4, 5].map(i => `<button type="button" data-g="${i}">${i}</button>`).join('')}</div><p>Tahmin edince kayıtlar açılır.</p>`
          : `<h3 id="kt">Oyuncuyu izle</h3><div class="no5" role="group" aria-labelledby="kt">${[1, 2, 3, 4, 5].map((n, i) => `<button type="button" data-o="${i}" aria-pressed="${sec === i}" aria-label="${n}. oyuncu">${n}${gordu.has(i) ? ' ✓' : ''}</button>`).join('')}</div><p role="status">${yazi(yeni, g)}</p>`) +
        (yeni
          ? ''
          : `<h3><label for="kx">Nerede takıldılar?</label></h3><input type="range" id="kx" min="0" max="14" value="${x}"><h3 id="ks">Ne gördün?</h3><div class="cev" role="group" aria-labelledby="ks">${dugme(SAW, 'SAW')}</div>${cevap ? `<h3 id="kn">Sence neden?</h3><div class="cev" role="group" aria-labelledby="kn">${dugme(WHY, 'WHY')}</div>` : ''}`);
    }
    function yazi(yeni, g) {
      if (raf) return sec + 1 + '. oyuncu oynuyor.';
      const son = root.ODA.izle(d.rows()),
        o = son.oyuncu[sec];
      let s = '';
      if (o && bitti)
        s = `${sec + 1}. oyuncu ${o.cikti ? vir(o.sure) + ' saniyede çıktı' : Math.round(o.sure) + ' saniye sonra bıraktı'}.`;
      if (gordu.size === 5)
        s +=
          (s ? ' ' : '') +
          `Beş oyuncudan ${son.gecen} tanesi çıktı.` +
          (yeni ? (g === son.gecen ? ' Tahminin tuttu.' : ` Sen ${g} demiştin.`) : '');
      return s || 'Bir sayıya dokun.';
    }
    function oynat(i) {
      dur();
      sec = i;
      bitti = false;
      const o = root.ODA.izle(d.rows()).oyuncu[i],
        t0 = performance.now(),
        HIZ = 1.5;
      let olay = 0,
        yuz = 1,
        dx = 0;
      d.ed.goster();
      const kare = t => {
        const f = (Math.max(0, t - t0) / 1000) * 20 * HIZ,
          n = Math.floor(f),
          son = n >= o.iz.length - 1,
          a = o.iz[Math.min(n, o.iz.length - 1)],
          b = o.iz[Math.min(n + 1, o.iz.length - 1)],
          u = Math.hypot(b[0] - a[0], b[1] - a[1]) > 40 ? 0 : f - n;
        if (b[0] !== a[0]) yuz = Math.sign(b[0] - a[0]);
        dx = b[0] - a[0];
        while (olay < o.olay.length && o.olay[olay][0] <= n) {
          const [, ne] = o.olay[olay++];
          K.snd(ne === 'oldu' ? 'vur' : ne === 'para' ? 'para' : 'ok', 1);
        }
        d.ed.hayalet(
          son && o.cikti
            ? null
            : {
                x: a[0] + (b[0] - a[0]) * (son ? 0 : u),
                y: a[1] + (b[1] - a[1]) * (son ? 0 : u),
                yuz,
                vx: Math.abs(dx) * 20,
                ph: n / 4,
                iz: o.iz.slice(Math.max(0, n - 30), n + 1),
              },
        );
        if (son) {
          raf = 0;
          bitti = true;
          gordu.add(i);
          ciz();
          setTimeout(() => {
            if (!raf) d.ed.hayalet(null);
          }, 700);
          return;
        }
        raf = requestAnimationFrame(kare);
      };
      raf = requestAnimationFrame(kare);
      ciz();
    }
    h.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.o) oynat(+b.dataset.o);
      else if (b.dataset.g) {
        d.yaz(S.koy(d.src(), 'GUESS', +b.dataset.g));
        K.snd('tik');
        ciz();
      } else if (b.dataset.ad) {
        d.yaz(S.koy(d.src(), b.dataset.ad, b.dataset.v));
        K.snd('tik');
        ciz();
      }
    };
    h.oninput = e => {
      if (e.target.id === 'kx') {
        d.yaz(S.koy(d.src(), 'STUCK_X', +e.target.value));
        d.ed.isaret(+e.target.value);
      }
    };
    h.onchange = e => {
      if (e.target.id === 'kx') {
        ciz();
        h.querySelector('#kx').focus({ preventScroll: true });
      }
    };
    ciz();
    return { yenile: ciz, stop: dur };
  }
  root.Kayit = Kayit;

  /* ---------- oda sırası ---------- */
  function visEgri(L, host, getSrc) {
    stil();
    const E = root.EGRI,
      { ort, ZOR } = root.EGRIDERS,
      HEP = Object.keys(E.ODALAR);
    let tut = null,
      bak = null;
    host.innerHTML = '<p class="msoz" role="status"></p><ol class="egri"></ol><div class="pad" id="egat"></div>';
    const say = host.querySelector('.msoz'),
      ol = host.querySelector('ol'),
      alt = host.querySelector('#egat');
    function resim(cv, o) {
      const c = cv.getContext('2d'),
        tm = PX.tema(K.skinOf().tema.id),
        R = o.rows,
        W = R[0].length,
        y0 = 5,
        H = R.length - 1 - y0;
      cv.width = W * 16;
      cv.height = H * 16;
      c.imageSmoothingEnabled = false;
      PX.gok(c, cv.width, cv.height, tm.gok, 60, 50, 0, tm.carp);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const h = R[y + y0][x],
            X = x * 16,
            Z = y * 16,
            dolu = (a, b) => (R[b + y0] || '')[a] === '#';
          if (h === '#') PX.zemin(c, tm.zemin, X, Z, 16.5, dolu(x, y - 1), true, true, true);
          else if (h === '^' && !(o.gizli && R[y + y0 + 1][x] === '#')) PX.ciz(c, 't', 68, X, Z, 16, 16);
          else if (h === 'X') PX.ciz(c, 't', 150, X, Z, 16, 16);
        }
    }
    function ciz() {
      const s = getSrc(),
        l = S.oku(s, 'ORDER'),
        cut = S.oku(s, 'CUT');
      if (!Array.isArray(l) || !l.length || l.some(x => !E.ODALAR[x])) {
        say.textContent = 'ORDER satırı bozulmuş. İçinde A ile J arası harfler olmalı.';
        say.className = 'msoz no';
        ol.innerHTML = alt.innerHTML = '';
        return;
      }
      const r = E.sirala(l),
        mx = Math.max(3, ...r.odalar.map(ort)),
        o = r.odalar.find(q => q.ad === bak);
      say.className = 'msoz';
      say.textContent =
        tut !== null
          ? l[tut] + ' odasını nereye koyalım? Yer değiştireceği odaya dokun.'
          : r.biten + ' / 24 oyuncu bitirdi.';
      ol.innerHTML = r.odalar
        .map(
          (q, i) =>
            `<li><button type="button" data-i="${i}" class="${!q.giren ? 'bos' : ort(q) >= ZOR ? 'zor' : ''}" aria-pressed="${tut === i}" aria-label="${i + 1}. sırada ${q.ad} odası, ${q.giren ? 'ortalama ' + vir(ort(q)) + ' ölüm' : 'kimse gelemedi'}">${q.ad}<canvas aria-hidden="true"></canvas><span><i style="width:${(ort(q) / mx) * 100}%"></i></span><b>${q.giren ? vir(ort(q)) : '-'}</b></button></li>`,
        )
        .join('');
      PX.hazir(() => ol.querySelectorAll('canvas').forEach((cv, i) => l[i] && resim(cv, E.ODALAR[l[i]])));
      alt.innerHTML =
        (o
          ? `<p class="msoz">${o.ad}: ${o.giren ? `${o.giren} oyuncu geldi, ilk denemede ${o.ilk || 'hiçbiri'} geç${o.ilk ? 'ti' : 'emedi'}${o.birakan ? `, ${o.birakan} oyuncu burada bıraktı` : ''}.` : 'Buraya kadar kimse gelemedi.'}</p>${cut ? '' : `<button type="button" class="btn ghost" data-k="cik">${o.ad} odasını çıkar</button>`}`
          : '') +
        (cut && HEP.includes(cut) && !l.includes(cut)
          ? `<button type="button" class="btn ghost" data-k="geri">${cut} odasını geri koy</button>`
          : '');
    }
    const yaz = (l, cut) => {
      let s = S.koy(getSrc(), 'ORDER', l);
      if (cut !== undefined) s = S.koy(s, 'CUT', cut);
      L.vis.yazKod(s);
      ciz();
    };
    ol.onclick = e => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      const i = +b.dataset.i,
        l = S.oku(getSrc(), 'ORDER').slice();
      bak = l[i];
      if (tut === null) {
        tut = i;
        ciz();
      } else if (tut === i) {
        tut = null;
        ciz();
      } else {
        [l[tut], l[i]] = [l[i], l[tut]];
        bak = null;
        tut = null;
        K.snd('tik');
        yaz(l);
      }
      const y = ol.querySelector(`[data-i="${i}"]`);
      if (y) y.focus({ preventScroll: true });
    };
    alt.onclick = e => {
      const k = (e.target.closest('[data-k]') || { dataset: {} }).dataset.k,
        l = S.oku(getSrc(), 'ORDER');
      if (k === 'cik') {
        const ad = bak;
        tut = bak = null;
        yaz(
          l.filter(x => x !== ad),
          ad,
        );
      } else if (k === 'geri') yaz([...l, S.oku(getSrc(), 'CUT')], '');
    };
    ciz();
    return {
      onRun: () => {
        tut = null;
        ciz();
      },
      oku: ciz,
    };
  }
  root.visEgri = visEgri;
})(window);
