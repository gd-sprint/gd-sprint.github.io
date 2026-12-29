/* diagnosis_view.js — "Oyunum neden sıkıcı?": bir oyuncunun hızlandırılmış kaydı, sebep ve ölçüm düğmeleri, sevilen oyunla karşılaştırma.
   Hesap lessons/chapters/diagnosis.js'teki TESHIS'te. Seçimler koddaki CAUSE ve MEASURE satırlarına yazılır. */
(function (root) {
  'use strict';
  const H = root.TESHIS,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    HIZ = 6;
  const CSS = `.tes h3{margin:18px 0 8px}.tes .laf{margin:0 0 12px;padding:0;list-style:none;display:grid;gap:6px;font:550 16px/1.4 var(--el)}.tes .laf li{padding:8px 12px;border-radius:12px;background:var(--soft)}
.tes .cev{display:grid;gap:8px}.tes .cev button{min-height:48px;padding:10px 14px 14px;border:0;border-radius:12px;background:var(--yuz);box-shadow:inset 0 0 0 2px var(--line),inset 0 -4px 0 var(--line);color:var(--ink);font:600 16px/1.35 var(--el);text-align:left;touch-action:manipulation}.tes .cev [aria-pressed=true]{background:var(--acc);box-shadow:inset 0 -4px 0 var(--accd);color:var(--aink)}.tes .cev .elendi{opacity:.6;text-decoration:line-through}
.tes .kar{display:grid;grid-template-columns:auto 1fr auto;gap:8px 10px;align-items:center;margin:0;font:600 16px/1.3 var(--el)}.tes .kar i{display:block;height:14px;border-radius:7px;background:var(--line);overflow:hidden}.tes .kar b{display:block;height:100%;min-width:3px;border-radius:7px;background:var(--cc)}.tes .kar .sev b{background:#2f9e8f}.tes .kar span:nth-child(3n){font-variant-numeric:tabular-nums;text-align:right}`;
  function stil() {
    M.stil();
    if (document.getElementById('tescss')) return;
    const e = document.createElement('style');
    e.id = 'tescss';
    e.textContent = CSS;
    document.head.appendChild(e);
  }
  const koy = (src, ad, v) =>
    src.replace(new RegExp('^(const[ \\t]+' + ad + '\\b[^=\\n]*=[ \\t]*)"[^"\\n]*"', 'm'), (m, a) => a + '"' + v + '"');

  function visTeshis(L, host, getSrc, D0) {
    stil();
    const kutu = document.createElement('div');
    kutu.className = 'tes';
    host.appendChild(kutu);
    kutu.innerHTML = '<ul class="laf" aria-label="Oyuncular ne dedi"></ul>';
    const T = M.tuval(kutu, 150, 'Bir oyuncunun hızlandırılmış kaydı'),
      alt = document.createElement('div');
    alt.innerHTML =
      '<p class="msoz" role="status"></p><div class="pad"><button type="button" class="btn" data-k="izle">Oyuncuyu izle</button><button type="button" class="btn ghost" data-k="yeni">Yeni oyun</button></div><div class="sor"></div>';
    kutu.append(...alt.childNodes);
    const q = s => kutu.querySelector(s),
      say = q('.msoz'),
      sor = q('.sor');
    let raf = 0,
      olay = null,
      i = 0,
      gec = 0,
      once = 0,
      tur = 0,
      top = 0,
      oyunNo = 0,
      elenen = new Set();
    const yazSay = (t, kotu) => {
      say.textContent = t;
      say.className = 'msoz' + (kotu ? ' no' : '');
    };
    const dur = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    function ciz() {
      const c = T.c,
        W = T.W,
        ko = PX.koyu(),
        Y = 126,
        o = olay && olay[Math.min(i, olay.length - 1)],
        [t, d, oda, kalp, altin, x, y, z, n] = o || ['yuru', 1, 1, 5, 0],
        u = Math.min(1, gec / d),
        kr = ko ? { carp: PX.KARO } : undefined;
      c.fillStyle = ko ? '#22263d' : '#d9d2e6';
      c.fillRect(0, 0, W, Y);
      c.fillStyle = ko ? '#3c3555' : '#9b8fb5';
      c.fillRect(0, Y, W, 24);
      const yol = top * 34;
      c.fillStyle = ko ? '#2d3150' : '#c9c0da';
      for (let a = -(yol % 90); a < W; a += 90) c.fillRect(a + 20, 44, 34, Y - 44);
      const hx = W * 0.3;
      if (o) {
        if (t === 'tuzak') {
          c.fillStyle = u < 0.5 ? '#ffc93c' : x ? '#d6456b' : ko ? '#6b6390' : '#8a7fa6';
          for (let a = 0; a < 3; a++) {
            c.beginPath();
            c.moveTo(hx + 30 + a * 13, Y);
            c.lineTo(hx + 36 + a * 13, Y - 20);
            c.lineTo(hx + 42 + a * 13, Y);
            c.fill();
          }
        }
        if (t === 'dovus')
          for (let a = 0; a < Math.min(n, 6); a++)
            PX.ciz(
              c,
              'd',
              x && !a ? 120 : 108,
              hx + 58 + a * 27 - (a ? 0 : Math.sin(u * 9) * 6),
              Y - 32 - (x && !a ? 30 : 0),
              32,
              32,
              kr,
            );
      }
      const zip =
        t === 'tuzak' && !x
          ? Math.sin(Math.min(1, u) * Math.PI) * 26
          : t === 'yuru'
            ? Math.abs(Math.sin(top * 9)) * 3
            : 0;
      PX.ciz(c, 'd', t === 'oldu' ? 121 : 98, hx, Y - 34 - zip, 34, 34, kr);
      c.fillStyle = ko ? '#f4efe4' : '#2b2118';
      c.font = '650 15px ' + getComputedStyle(kutu).fontFamily;
      c.textBaseline = 'top';
      c.fillText(oda + '. oda', 10, 10);
      c.fillText('Kalp ' + kalp + '   Altın ' + altin, 74, 10);
      c.textAlign = 'right';
      c.fillText(Math.floor(top) + ' sn', W - 10, 10);
      c.textAlign = 'left';
      if (o) {
        const m =
          t === 'dovus'
            ? y
              ? root.DIL && root.DIL.kod === 'en'
                ? 'Bow'
                : 'Yay'
              : 'Kılıç'
            : t === 'iksir'
              ? 'İksir aldı'
              : t === 'tuzak' && x && u > 0.5
                ? 'Tuzağa yakalandı'
                : t === 'oldu'
                  ? 'Öldü'
                  : t === 'son'
                    ? 'Çıkışı buldu'
                    : '';
        if (m) c.fillText(m, hx - 4, Y - 62 - zip);
      }
    }
    T.ciz = ciz;
    const ad = z => {
      if (!host.isConnected) return;
      let dt = Math.min(0.1, (z - once) / 1000) * HIZ;
      once = z;
      while (dt > 0 && i < olay.length) {
        const a = Math.min(dt, olay[i][1] - gec);
        gec += a;
        dt -= a;
        top += a;
        if (gec >= olay[i][1] - 1e-9) {
          i++;
          gec = 0;
        }
      }
      if (i >= olay.length) {
        i = olay.length - 1;
        gec = olay[i][1];
        ciz();
        raf = 0;
        const e = olay[i];
        yazSay(
          e[0] === 'son'
            ? 'Oyuncu ' + Math.round(top) + ' saniyede bitirdi.'
            : 'Oyuncu ' + e[2] + '. odada öldü, ' + Math.round(top) + ' saniye oynadı.',
        );
        return;
      }
      ciz();
      raf = requestAnimationFrame(ad);
    };
    function izle() {
      dur();
      try {
        olay = [];
        H.kosu(H.kurallar(getSrc()), 31 + tur++ * 7919, olay);
      } catch (e) {
        olay = null;
        yazSay(M.hata(e), 1);
        return;
      }
      i = gec = top = 0;
      once = performance.now();
      yazSay('Kayıt 6 kat hızlı oynuyor.');
      raf = requestAnimationFrame(ad);
    }
    function ciz2() {
      const P = D0.P();
      q('[data-k=yeni]').hidden = !P.done[L.id] && (P.step[L.id] || 0) < 2; /* ilk iki adım aynı oyunla çalışır */
      let s, n, ne, ol;
      try {
        s = getSrc();
        n = H.no(s);
        ne = H.metin(s, 'CAUSE');
        ol = H.metin(s, 'MEASURE');
      } catch (e) {
        yazSay(M.hata(e), 1);
        sor.innerHTML = '';
        return;
      }
      if (n !== oyunNo) {
        if (oyunNo) {
          dur();
          olay = null;
          top = 0;
          ciz();
          yazSay(n + '. oyun. Önce izle.');
        } else yazSay('');
        oyunNo = n;
        elenen = new Set();
        q('.laf').innerHTML = H.OYUN[n].laf.map(x => `<li>"${x}"</li>`).join('');
      }
      const dug = (k, t, on, el) =>
        `<button type="button" ${k} aria-pressed="${on}"${el ? ' class="elendi"' : ''}>${t}</button>`;
      let sonuc = '';
      if (H.OLCUM[ol]) {
        try {
          const v = H.olc(s)[ol],
            w = H.SEVILEN[ol],
            O = H.OLCUM[ol],
            b = Math.max(v, w, 0.001),
            uyar = H.SEBEP[ne] && H.SEBEP[ne][1] === ol,
            ilk = H.ASIL(n)[ol];
          if (uyar && !H.durum(ol, ilk)) elenen.add(ne);
          sonuc = `<h3>${O[1]}</h3><div class="kar"><span>Bu oyun</span><i><b style="width:${(v / b) * 100}%"></b></i><span>${O[2](v)}</span><span>Sevilen</span><i class="sev"><b style="width:${(w / b) * 100}%"></b></i><span>${O[2](w)}</span></div>${!H.SEBEP[ne] ? '' : uyar ? '' : '<p>Bu ölçüm tahminini sınamıyor.</p>'}`;
        } catch (e) {
          sonuc = `<p class="msoz no"></p>`;
          yazSay(M.hata(e), 1);
        }
      }
      sor.innerHTML = `<h3 id="ts">Sence sebep ne?</h3><div class="cev" role="group" aria-labelledby="ts">${Object.entries(
        H.SEBEP,
      )
        .map(([k, x]) => dug(`data-s="${k}"`, x[0], k === ne, elenen.has(k)))
        .join('')}</div>${
        H.SEBEP[ne]
          ? `<h3 id="to">Bunu hangi ölçüm sınar?</h3><div class="cev" role="group" aria-labelledby="to">${Object.entries(
              H.OLCUM,
            )
              .map(([k, x]) => dug(`data-o="${k}"`, x[0], k === ol))
              .join('')}</div>`
          : ''
      }${sonuc}`;
    }
    kutu.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const D = b.dataset;
      if (D.k === 'izle') {
        K.unlockAudio && K.unlockAudio();
        K.snd('tik');
        izle();
        return;
      }
      if (D.k === 'yeni') {
        let n = 1;
        try {
          n = H.no(getSrc());
        } catch (x) {
          /* bozuk kod: ilk oyundan sonraki açılır */
        }
        const C = root.DIL && root.DIL.dersKod.teshis,
          k = H.KOD((n % 5) + 1);
        L.vis.yazKod(C ? C(k) : k);
        K.snd('tik');
        ciz2();
        return;
      }
      let s = getSrc();
      if (D.s) {
        s = koy(s, 'CAUSE', D.s);
        s = koy(s, 'MEASURE', '');
      } else if (D.o) s = koy(s, 'MEASURE', D.o);
      else return;
      const y = b.getBoundingClientRect().top,
        a = D.s ? 's' : 'o',
        v = D.s || D.o;
      L.vis.yazKod(s);
      K.snd('tik');
      ciz2();
      const z = sor.querySelector(`[data-${a}="${v}"]`);
      if (z) {
        z.focus({ preventScroll: true });
        scrollBy(0, z.getBoundingClientRect().top - y);
      }
    };
    ciz2();
    ciz();
    PX.hazir(() => ciz());
    return {
      stop: () => {
        dur();
        if (T.kapat) T.kapat();
      },
      onRun: () => ciz2(),
    };
  }
  root.visTeshis = visTeshis;
})(window);
