/* room_view.js — robot odasının ekranı: haritayı çizer, robotun hamlelerini oynatır, satır satır ilerletir.
   Ayrıca dokunarak kod yazmaya yarayan parçalar: komut düğmeleri ve karışık çözüm satırları. */
(function (root) {
  'use strict';
  const PX = root.PX,
    MUR = '#2f354c',
    KAGIT = '#fff';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const renk = n => {
    const e = document.createElement('i');
    e.style.color = 'var(' + n + ')';
    document.body.appendChild(e);
    const c = getComputedStyle(e).color;
    e.remove();
    return c;
  };

  function OdaVis(L, host, getSrc) {
    const K = root.KOC,
      R = root.Robot,
      M = L.oda.m;
    host.innerHTML = `${M.length > 1 ? `<div class="odalar" role="group" aria-label="Haritalar">${M.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="${!i}">Harita ${i + 1}<span></span></button>`).join('')}</div>` : ''}
    <div class="odafig"><canvas role="img" aria-label="Robotun odası"></canvas></div>
    <p class="odayazi" hidden></p>
    <p class="odasatir" aria-live="polite"></p>
    <div class="odakon"><button type="button" class="btn ghost" data-k="bas">Başa sar</button><button type="button" class="btn ghost" data-k="adim">Adım</button><button type="button" class="btn ghost" data-k="oynat">Oynat</button></div>
    <pre class="console odacik" hidden></pre>`;
    const cv = host.querySelector('canvas'),
      c = cv.getContext('2d'),
      say = host.querySelector('.odasatir'),
      cik = host.querySelector('.odacik'),
      $k = k => host.querySelector(`[data-k=${k}]`);
    let mi = 0,
      src = null,
      kos = null,
      fi = 0,
      raf = 0,
      S = 40,
      dur = false,
      yolla = null,
      C = {},
      bak = 1;
    const renkler = () => {
      C = { cc: renk('--b-t') };
    };
    const harita = () => M[mi];
    /* ilk fi hamleden sonra odanın hali */
    const durum = () => {
      const m = harita(),
        g = m.r.map(r => [...r]),
        v = {};
      let x = 0,
        y = 0,
        d = 0,
        son = '';
      g.forEach((r, j) =>
        r.forEach((ch, i) => {
          const o = '>v<^'.indexOf(ch);
          if (o >= 0) {
            x = i;
            y = j;
            d = o;
            g[j][i] = '.';
          } else if (m.v && ch in m.v) {
            v[i + ',' + j] = m.v[ch];
            g[j][i] = '.';
          }
        }),
      );
      let n = (m.n || []).map(a => [a[0], a[1]]),
        soz;
      for (let i = 0; i < fi && kos && i < kos.iz.length; i++) {
        const e = kos.iz[i];
        x = e.x;
        y = e.y;
        d = e.d;
        n = e.n;
        son = e.olay;
        if (e.olay === 'vida') g[y][x] = '.';
        if (e.olay === 'write') {
          if (e.deger === null) delete v[x + ',' + y];
          else v[x + ',' + y] = e.deger;
        }
        if (e.olay === 'open') g[e.deger.y][e.deger.x] = '.';
        if (e.olay === 'say') soz = e.deger;
      }
      return { g, v, x, y, d, n, son, soz };
    };
    const yazi = v => {
      const G = root.GD;
      return v && typeof v === 'object' && G.F && v instanceof G.F
        ? String(v.v)
        : typeof v === 'object' && v !== null
          ? G.gstr(v)
          : String(v);
    };
    /* her bölümün duvarı ve zemini başka renk: [duvar karosu, duvar rengi, tavan rengi, zemin rengi] */
    const RENK = {
      t: [40, '#8a93b8', '#262d49'],
      u: [58, '#6fa58c', '#1d3a36', '#dfe8c8'],
      m: [40, '#c98a6a', '#47242a'],
      k: [58, '#a98a5c', '#3a2c26', '#ffe6bd'],
      d: [40, '#7fb4d6', '#1c3350', '#cfe2f2'],
      s: [58, '#8f98a8', '#2b3040', '#d5dbe4'],
      a: [40, '#a47fc4', '#30204a', '#ecd8f2'],
      b: [58, '#c67f8c', '#441f33', '#f6dcc4'],
      r: [40, '#68aaa4', '#17383c', '#d2ebdc'],
    };
    const [DK, DR, TR, ZR] = RENK[L.ch] || RENK.t;
    /* duvarın süsü: önünde zemin olan duvarlara sancak ya da pencere, tek başına duranlara fıçı ya da sandık. Yeri haritadan çıkar, hep aynıdır. */
    const duv = (g, i, j) => !g[j] || g[j][i] === undefined || g[j][i] === '#';
    const sus = (i, j) => (i * 31 + j * 17 + L.id.length * 7) % 5;
    /* robot dönmez, baktığı yönü önündeki ok gösterir */
    function robot(x, y, d, kotu) {
      const s = S;
      if (d === 0) bak = 1;
      if (d === 2) bak = -1;
      PX.ciz(c, 'c', 18, x - s * 0.62, y - s * 0.84, s * 1.24, s * 1.24, {
        ters: bak > 0,
        renk: kotu ? '#e0452b' : undefined,
      });
    }
    function ok(x, y, d) {
      const s = S;
      c.save();
      c.translate(x, y);
      c.fillStyle = 'rgba(20,24,44,.28)';
      c.beginPath();
      c.ellipse(0, s * 0.36, s * 0.36, s * 0.12, 0, 0, 7);
      c.fill();
      c.rotate((d * Math.PI) / 2);
      c.lineCap = 'square';
      c.lineJoin = 'miter';
      c.beginPath();
      c.moveTo(s * 0.58, -s * 0.11);
      c.lineTo(s * 0.69, 0);
      c.lineTo(s * 0.58, s * 0.11);
      c.strokeStyle = MUR;
      c.lineWidth = s * 0.17;
      c.stroke();
      c.strokeStyle = '#fff';
      c.lineWidth = s * 0.08;
      c.stroke();
      c.restore();
    }
    function ciz() {
      const m = harita(),
        w = host.clientWidth || 340,
        r = Math.min(2, root.devicePixelRatio || 1);
      S = Math.min(56, Math.floor(w / m.r[0].length));
      const px = S * m.r[0].length,
        py = S * m.r.length;
      if (cv.width !== px * r || cv.height !== py * r) {
        cv.width = px * r;
        cv.height = py * r;
        cv.style.width = px + 'px';
        cv.style.height = py + 'px';
      }
      cv.parentNode.style.minHeight =
        Math.max(...M.map(q => Math.min(56, Math.floor(w / q.r[0].length)) * q.r.length)) + 'px';
      c.setTransform(r, 0, 0, r, 0, 0);
      c.fillStyle = TR;
      c.fillRect(0, 0, px, py);
      const gece = PX.koyu();
      const D = durum(),
        yaz = (t, i, j, b, f) => {
          c.fillStyle = f || (gece ? '#fff' : MUR);
          const n = Math.max(1, t.length);
          c.font = `750 ${Math.min(S * b, (S * 1.5) / n)}px Recursive,ui-monospace,monospace`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(t, (i + 0.5) * S, (j + 0.54) * S);
        };
      c.lineWidth = 1;
      D.g.forEach((row, j) =>
        row.forEach((ch, i) => {
          const x = i * S,
            y = j * S;
          const zemin = () => {
            PX.ciz(c, 'd', (i * 7 + j * 5) % 9 === 0 ? 49 : 48, x, y, S + 0.5, S + 0.5, ZR && { carp: ZR });
            if (duv(D.g, i, j - 1)) {
              c.fillStyle = 'rgba(30,20,50,.22)';
              c.fillRect(x, y, S + 0.5, S * 0.16);
            }
          };
          if (ch === '#') {
            const alt = !duv(D.g, i, j + 1),
              yan = [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
              ].filter(([a, b]) => !duv(D.g, i + a, j + b)).length;
            if (yan === 4) {
              zemin();
              PX.ciz(c, 'd', sus(i, j) % 2 ? 82 : 63, x + S * 0.04, y - S * 0.06, S * 0.92, S * 0.98);
            } else if (alt) {
              PX.ciz(c, 'd', DK, x, y, S + 0.5, S + 0.5, { carp: DR });
              if (sus(i, j) === 0) PX.ciz(c, 'd', 29, x, y, S + 0.5, S + 0.5, { carp: DR });
            }
            return;
          }
          zemin();
          if (ch === 'K') PX.ciz(c, 'd', 45, x, y, S + 0.5, S + 0.5, { carp: DR });
          else {
            c.strokeStyle = 'rgba(70,40,40,.2)';
            c.lineWidth = 1;
            c.strokeRect(x + 0.5, y + 0.5, S, S);
          }
          if (ch === 'D') PX.ciz(c, 't', 28, x, y, S, S);
          if (ch === 'o') PX.ciz(c, 'i', 99, x + S * 0.2, y + S * 0.2, S * 0.6, S * 0.6);
        }),
      );
      /* tavanın zemine bakan kenarı */
      c.fillStyle = DR;
      D.g.forEach((row, j) =>
        row.forEach((ch, i) => {
          if (ch !== '#') return;
          const x = i * S,
            y = j * S,
            k = Math.max(3, S * 0.09);
          if (!duv(D.g, i, j + 1)) return;
          if (!duv(D.g, i + 1, j)) c.fillRect(x + S - k, y, k, S + 0.5);
          if (!duv(D.g, i - 1, j)) c.fillRect(x, y, k, S + 0.5);
          if (!duv(D.g, i, j - 1)) c.fillRect(x, y, S + 0.5, k);
        }),
      );
      if (gece) {
        c.save();
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = '#8f98cc';
        c.fillRect(0, 0, px, py);
        c.restore();
      }
      if (m.son) {
        c.strokeStyle = C.cc;
        c.lineWidth = 4;
        c.strokeRect(m.son[0] * S + 4, m.son[1] * S + 4, S - 8, S - 8);
      }
      for (const [x, y] of D.n) PX.ciz(c, 'c', 15, (x - 0.12) * S, (y - 0.34) * S, S * 1.24, S * 1.24);
      /* harfler karede okunmayacak kadar küçülürse yazıları altta da sırala */
      const ys = Object.keys(D.v)
          .map(k => [k.split(',').map(Number), yazi(D.v[k])])
          .sort((a, b) => a[0][1] - b[0][1] || a[0][0] - b[0][0]),
        oy = host.querySelector('.odayazi');
      oy.hidden = !ys.some(a => (S * 1.5) / a[1].length < 11);
      if (!oy.hidden) {
        const t = 'Yazılar: ' + ys.map(a => a[1]).join(', ');
        if (oy.textContent !== t) oy.textContent = t;
      }
      const kotu = ['wall', 'yakalandi', 'password'].includes(D.son);
      ok((D.x + 0.5) * S, (D.y + 0.5) * S, D.d);
      robot((D.x + 0.5) * S, (D.y + 0.5) * S, D.d, kotu);
      for (const k in D.v) {
        const [x, y] = k.split(',').map(Number),
          t = yazi(D.v[k]);
        if (x === D.x && y === D.y) {
          c.fillStyle = KAGIT;
          c.fillRect((x + 0.12) * S, y * S + 1, S * 0.76, S * 0.34);
          c.font = `750 ${Math.min(S * 0.32, S / t.length)}px Recursive,monospace`;
          c.fillStyle = MUR;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(t, (x + 0.5) * S, y * S + S * 0.19);
        } else yaz(t, x, y, 0.5);
      }
      if (D.soz !== undefined) {
        const t = yazi(D.soz),
          f = Math.min(20, S * 0.5);
        c.font = `750 ${f}px Recursive,monospace`;
        const g = c.measureText(t).width + 16,
          bx = Math.min(Math.max(2, (D.x + 0.5) * S - g / 2), px - g - 2),
          by = D.y > 1 ? D.y * S - f - 12 : (D.y + 1) * S + 4;
        c.fillStyle = KAGIT;
        c.strokeStyle = MUR;
        c.lineWidth = 2;
        c.fillRect(bx, by, g, f + 10);
        c.strokeRect(bx, by, g, f + 10);
        c.fillStyle = MUR;
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText(t, bx + 8, by + f / 2 + 6);
      }
    }
    const soyle = () => {
      const n = kos ? kos.iz.length : 0,
        bitti = kos && fi >= n,
        e = kos && fi ? kos.iz[fi - 1] : null,
        ls = (src || '').split('\n');
      const p = kos ? kos.out.slice(0, bitti ? kos.out.length : e ? e.out : 0) : [];
      cik.hidden = !p.length;
      cik.textContent = p.slice(-12).join('\n');
      if (bitti) {
        say.className = 'odasatir ' + (kos.ok ? 'ok' : 'no');
        say.textContent = kos.ok ? 'Oda çözüldü.' : kos.msg + (kos.line ? ' (' + kos.line + '. satır)' : '');
      } else {
        say.className = 'odasatir';
        say.innerHTML =
          e && e.line ? `<b>${e.line}</b><code>${esc((ls[e.line - 1] || '').trim())}</code>` : 'Robot hazır.';
      }
      $k('oynat').textContent = raf ? 'Durdur' : 'Oynat';
    };
    const tazele = () => {
      ciz();
      soyle();
    };
    const durdur = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (yolla) {
        const f = yolla;
        yolla = null;
        f();
      }
    };
    const hazirla = zorla => {
      const s = root.GD.duzelt(getSrc());
      if (zorla || s !== src || !kos) {
        src = s;
        kos = R.kos(s, harita());
        fi = 0;
        return true;
      }
      return false;
    };
    const oynat = () =>
      new Promise(coz => {
        const n = kos.iz.length,
          hiz = K.calm() ? 0 : Math.max(28, Math.min(230, 2600 / Math.max(1, n)));
        yolla = coz;
        let t0 = 0;
        if (!hiz) {
          fi = n;
          tazele();
          return durdur();
        }
        const f = t => {
          if (!host.isConnected) return durdur();
          if (!t0) t0 = t;
          while (t - t0 >= hiz && fi < n) {
            t0 += hiz;
            fi++;
            if (kos.iz[fi - 1].olay === 'vida') K.snd('para');
          }
          ciz();
          if (fi >= n) {
            raf = 0;
            soyle();
            return durdur();
          }
          soyle();
          raf = requestAnimationFrame(f);
        };
        raf = requestAnimationFrame(f);
        soyle();
        setTimeout(() => {
          if (yolla === coz && root.document.hidden) {
            fi = n;
            tazele();
            durdur();
          }
        }, 400);
      });
    const sec = i => {
      durdur();
      mi = i;
      kos = null;
      fi = 0;
      host.querySelectorAll('[data-m]').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      tazele();
    };
    const tik = (i, ok) => {
      const b = host.querySelector(`[data-m="${i}"]`);
      if (b) {
        b.className = ok === undefined ? '' : ok ? 'ok' : 'no';
        b.lastChild.textContent = ok === undefined ? '' : ok ? ' ✓' : ' ✗';
      }
    };
    if (M.length > 1)
      host.querySelector('.odalar').onclick = e => {
        const b = e.target.closest('[data-m]');
        if (b) sec(+b.dataset.m);
      };
    $k('bas').onclick = () => {
      durdur();
      fi = 0;
      tazele();
    };
    $k('adim').onclick = () => {
      durdur();
      const y = hazirla();
      if (!y && fi >= kos.iz.length) fi = 0;
      else fi = Math.min(kos.iz.length, fi + 1);
      tazele();
    };
    $k('oynat').onclick = () => {
      K.unlockAudio();
      if (raf) {
        durdur();
        return soyle();
      }
      hazirla();
      if (fi >= kos.iz.length) fi = 0;
      oynat();
    };
    /* Çalıştır: haritaları sırayla oynatır, ilk takıldığı yerde durur */
    async function kosu(s) {
      M.forEach((m, i) => tik(i));
      dur = false;
      for (let i = 0; i < M.length; i++) {
        sec(i);
        src = s;
        kos = R.kos(s, harita());
        fi = 0;
        const bu = kos;
        await oynat();
        if (dur || !host.isConnected || kos !== bu) return;
        tik(i, bu.ok);
        if (!bu.ok) {
          K.snd('no');
          return;
        }
        if (i < M.length - 1) await new Promise(f => setTimeout(f, K.calm() ? 0 : 260));
      }
    }
    renkler();
    const ro = new ResizeObserver(() => {
      renkler();
      ciz();
    });
    ro.observe(host);
    const mq = matchMedia('(prefers-color-scheme: dark)'),
      tema = () => {
        renkler();
        ciz();
      };
    mq.addEventListener('change', tema);
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => {
        if (host.isConnected) ciz();
      });
    tazele();
    PX.hazir(() => {
      if (host.isConnected) ciz();
    });
    return {
      kosu,
      stop: () => {
        dur = true;
        cancelAnimationFrame(raf);
        ro.disconnect();
        mq.removeEventListener('change', tema);
        if (yolla) yolla();
      },
    };
  }

  /* Çözümde olup öğrencide olmayan satırlar, karışık sırada. Girintiyi öğrenci düşünür. */
  function parcalar(cozum, once) {
    const say = {},
      ls = s =>
        s
          .split('\n')
          .map(l => l.replace(/\s+#.*$/, '').trim())
          .filter(l => l && l[0] !== '#');
    for (const l of ls(once)) say[l] = (say[l] || 0) + 1;
    const out = [...new Set(ls(cozum).filter(l => (say[l] ? (say[l]--, false) : true)))];
    let h = 7;
    for (const c of cozum) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return out
      .map(l => {
        h = (h * 1103515245 + 12345) >>> 0;
        return [h, l];
      })
      .sort((a, b) => a[0] - b[0])
      .map(x => x[1]);
  }
  const parcaHtml = p =>
    `<p class="muted">Lazım olan satırlar burada ama sıraları karışık. Dokunduğun satır imlecin altına yazılır. Kaç tab içeride duracağını sen seç.</p><div class="satirlik">${p.map((l, i) => `<button type="button" data-p="${i}"><code>${root.Editor.hl(l)}</code></button>`).join('')}</div>`;
  const komutHtml = kom =>
    `<div class="komutlar" aria-label="Robot komutları">${kom.map((k, i) => `<button type="button" data-p="${i}">${esc(k)}</button>`).join('')}<button type="button" data-sil="1" aria-label="Satırı sil">satırı sil</button></div>`;
  const defter = L =>
    `<ul class="komdef">${(L.oda.kom || [])
      .filter(k => root.Robot.KOMUT[k])
      .map(k => `<li><code>${esc(k)}</code> ${esc(root.Robot.KOMUT[k])}</li>`)
      .join('')}</ul>`;
  root.Oda = { OdaVis, parcalar, parcaHtml, komutHtml, defter };
})(typeof window !== 'undefined' ? window : globalThis);
