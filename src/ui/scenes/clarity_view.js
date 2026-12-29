/* clarity_view.js — okunaklılık derslerinin sahneleri: Göz testi (okunur) ve vuruş vuruş çalan sahne (sesler).
   Hesaplar clarity.js'te. app.js'ten önce yüklenir. */
(function (root) {
  'use strict';
  const PX = root.PX,
    K = root.KOC,
    M = root.MadenSahne,
    T = root.T,
    O = root.OKUNUR,
    S = root.SESLER;
  const lin = x => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)),
    gam = x => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055),
    par = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  /* bir rengi istenen ışık değerine getirir, tonunu olabildiğince korur */
  function isikla(r, g, b, hedef, gri) {
    const y = Math.min(1, Math.max(0, hedef));
    if (gri) return [y, y, y];
    const e = par(r, g, b);
    if (e < 1e-4) return [y, y, y];
    let q = [r, g, b].map(x => (x * y) / e);
    const m = Math.max(...q);
    if (m > 1) {
      const s = (1 - y) / (m - y || 1);
      q = q.map(x => y + (x - y) * s);
    }
    return q;
  }
  const css = q => 'rgb(' + q.map(x => Math.round(gam(Math.min(1, Math.max(0, x))) * 255)).join() + ')';
  const bellek = new Map();
  function kare(p, no, isik, gri) {
    const an = p + no + '|' + isik + '|' + gri;
    if (bellek.has(an)) return bellek.get(an);
    const a = PX.kare(p, no),
      c = document.createElement('canvas');
    c.width = a.width;
    c.height = a.height;
    const x = c.getContext('2d');
    x.drawImage(a, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height),
      q = d.data;
    let top = 0,
      n = 0;
    for (let i = 0; i < q.length; i += 4)
      if (q[i + 3] > 100) {
        top += par(lin(q[i] / 255), lin(q[i + 1] / 255), lin(q[i + 2] / 255));
        n++;
      }
    const f = isik / Math.max(0.02, top / Math.max(1, n));
    for (let i = 0; i < q.length; i += 4)
      if (q[i + 3]) {
        const r = lin(q[i] / 255),
          g = lin(q[i + 1] / 255),
          b = lin(q[i + 2] / 255),
          v = isikla(r, g, b, par(r, g, b) * f, gri);
        for (let j = 0; j < 3; j++) q[i + j] = Math.round(gam(Math.min(1, v[j])) * 255);
      }
    x.putImageData(d, 0, 0);
    if (bellek.size > 400) bellek.clear();
    bellek.set(an, c);
    return c;
  }

  /* ================= OKUNUR ================= */
  const KARO = {
    hero: null,
    slime: ['d', 108],
    coin: ['t', 151],
    spike: ['t', 68],
    potion: ['d', 115],
    door: ['t', 150],
  };
  function visOkunur(L, host, getSrc) {
    M.stil();
    const AY = L.vis.ayar,
      V = M.tuval(host, 230, T('Karakter, slime ve paralar olan bir sahne')),
      say = document.createElement('p'),
      pad = document.createElement('div'),
      sr = document.createElement('div');
    say.className = 'msoz';
    say.setAttribute('role', 'status');
    pad.className = 'pad';
    host.append(say, pad);
    V.c.canvas.style.touchAction = 'manipulation';
    let gri = false,
      I = null,
      isr = {},
      yer = null,
      durum = 'bak',
      tur = 0,
      dogru = 0,
      zam = 0,
      zt = 0,
      gosterilen = null;
    const ILK = T("Slime'ı hemen buluyor musun?");
    let mesaj = '';
    const oku = () => {
      try {
        I = O.isik(getSrc());
        isr = {};
        for (const k of O.SEY) {
          try {
            isr[k] = O.isaret(getSrc(), k);
          } catch (e) {
            /* mark henüz bozuk */
          }
        }
        mesaj = '';
      } catch (e) {
        I = null;
        mesaj = M.hata(e);
      }
    };
    /* yedi yer: sahnede hangi sırada ne durduğu */
    const diz = () => {
      const a = ['hero', 'slime', 'coin', 'spike', 'potion', 'door', 'coin'];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    yer = ['hero', 'coin', 'spike', 'slime', 'coin', 'potion', 'door'];
    const isikOf = k =>
      ({ hero: I.HERO, slime: I.SLIME, spike: I.SLIME, coin: I.COIN, potion: I.COIN, door: I.COIN })[k];
    function ciz() {
      const c = V.c,
        W = V.W,
        H = V.H,
        g = H - 40,
        a = W / yer.length,
        b = Math.min(44, a * 0.94);
      c.imageSmoothingEnabled = false;
      if (!I || durum === 'gizli') {
        c.fillStyle = PX.koyu() ? '#24283d' : '#dfe3ee';
        c.fillRect(0, 0, W, H);
        if (durum === 'gizli') {
          c.fillStyle = PX.koyu() ? '#fff' : '#2f354c';
          c.font = '600 19px Rubik, sans-serif';
          c.textAlign = 'center';
          c.fillText(T('Slime neredeydi? Oraya dokun.'), W / 2, H / 2);
          c.strokeStyle = c.fillStyle;
          c.globalAlpha = 0.35;
          c.lineWidth = 2;
          for (let i = 0; i < yer.length; i++) c.strokeRect(i * a + 3, g - 46, a - 6, 46);
          c.globalAlpha = 1;
        }
        return;
      }
      c.fillStyle = css(isikla(0.25, 0.5, 0.85, I.SKY, gri));
      c.fillRect(0, 0, W, H);
      for (let i = 0; i * 62 < W + 62; i++)
        c.drawImage(kare('t', i % 2 ? 124 : 126, I.DECOR, gri), i * 62 - 20, g - 88, 88, 88);
      for (let x = 0; x < W; x += 40) c.drawImage(kare('t', 22, I.DECOR, gri), x, g, 40.5, 40.5);
      yer.forEach((k, i) => {
        const x = i * a + a / 2,
          y = g - (k === 'coin' ? 6 : 0),
          hr = K.skinOf().renk.k,
          q = KARO[k] || [hr[0], hr[1]];
        c.drawImage(kare(q[0], q[1], isikOf(k), gri), x - b / 2, y - b, b, b);
        const s = isr[k];
        if (s && k !== 'hero' && L.vis.isaret()) {
          const Y = g - b - 26,
            r = 9;
          c.beginPath();
          if (s === 'triangle') {
            c.moveTo(x, Y - r);
            c.lineTo(x + r + 1, Y + r);
            c.lineTo(x - r - 1, Y + r);
            c.closePath();
          } else if (s === 'circle') c.arc(x, Y, r, 0, 7);
          else if (s === 'square') c.rect(x - r, Y - r, r * 2, r * 2);
          c.fillStyle = '#fff';
          c.fill();
          c.strokeStyle = '#1b2036';
          c.lineWidth = 3;
          c.stroke();
        }
        if (gosterilen && gosterilen.i === i) {
          c.strokeStyle = '#fff';
          c.lineWidth = 7;
          c.strokeRect(i * a + 4, g - b - 4, a - 8, b + 4);
          c.strokeStyle = gosterilen.ok ? '#1f9d76' : '#d8433b';
          c.lineWidth = 3;
          c.strokeRect(i * a + 4, g - b - 4, a - 8, b + 4);
        }
      });
    }
    V.ciz = ciz;
    function yaz() {
      say.textContent = mesaj || ILK;
      say.className = 'msoz' + (mesaj && !I ? ' no' : '');
      pad.innerHTML =
        durum === 'bak'
          ? `<button type="button" class="btn" data-k="test" ${I ? '' : 'disabled'}>${T('Göz testi')}</button><button type="button" class="btn ghost" data-k="gri" aria-pressed="${gri}">${gri ? T('Renkleri aç') : T('Renksiz')}</button>`
          : `<button type="button" class="btn ghost" data-k="dur">${T('Bırak')}</button>`;
      ciz();
    }
    const sonra = (ms, f) => {
      clearTimeout(zam);
      zam = setTimeout(() => {
        if (host.isConnected) f();
      }, ms);
    };
    function goster() {
      yer = diz();
      gosterilen = null;
      durum = 'goster';
      mesaj = T`${tur + 1}. sahne`;
      yaz();
      sonra(500, () => {
        durum = 'gizli';
        ciz();
      });
    }
    V.c.canvas.onclick = e => {
      if (durum !== 'gizli') return;
      const r = V.c.canvas.getBoundingClientRect(),
        i = Math.min(yer.length - 1, Math.floor(((e.clientX - r.left) / r.width) * yer.length)),
        ok = yer[i] === 'slime';
      if (ok) dogru++;
      tur++;
      K.snd(ok ? 'ok' : 'no', 3 + tur);
      gosterilen = { i: yer.indexOf('slime'), ok };
      durum = 'cevap';
      ciz();
      sonra(900, () => {
        if (tur < 5) return goster();
        durum = 'bak';
        gosterilen = null;
        mesaj = T`5 sahnede slime'ı ${dogru} kez buldun.`;
        yaz();
      });
    };
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio();
      const k = b.dataset.k;
      if (k === 'gri') {
        gri = !gri;
        yaz();
      } else if (k === 'test') {
        tur = dogru = 0;
        goster();
      } else {
        clearTimeout(zam);
        durum = 'bak';
        gosterilen = null;
        mesaj = '';
        yaz();
      }
    };
    /* sürgüler koda yazar, altında ölçülen kontrast durur */
    sr.className = 'sayar';
    sr.innerHTML = AY.map(
      (a, i) =>
        `<label><span>${a.etiket}</span><output></output><input type="range" aria-label="${a.etiket}" data-i="${i}" min="0" max="1" step="${a.adim}"></label>`,
    ).join('');
    host.appendChild(sr);
    const tab = document.createElement('div');
    tab.className = 'mtablo';
    host.appendChild(tab);
    const vir = x => x.toFixed(1).replace('.', DIL.virgul);
    const surgu = () => {
      sr.querySelectorAll('input').forEach((g, i) => {
        g.disabled = !I;
        if (I) {
          g.value = I[AY[i].ad];
          g.previousElementSibling.textContent = String(I[AY[i].ad]).replace('.', DIL.virgul);
        }
      });
      tab.innerHTML = I
        ? `<h3>${T('Arkasıyla kontrastı')}</h3>` +
          M.satirlar(
            [
              ['HERO', T('Karakter')],
              ['SLIME', 'Slime'],
              ['COIN', T('Para')],
            ]
              .map(([k, ad]) => {
                const v = O.enAz(I, k);
                return [ad, v, vir(v), k === 'HERO'];
              })
              .concat([[T('Süsler'), O.oran(I.DECOR, I.SKY), vir(O.oran(I.DECOR, I.SKY))]]),
            12,
          )
        : '';
    };
    sr.oninput = e => {
      const g = e.target,
        k = AY[+g.dataset.i].ad;
      if (I) {
        I[k] = +g.value;
        const J = I;
        if (durum === 'bak') ciz();
        surgu();
        I = J;
      }
      clearTimeout(zt);
      zt = setTimeout(() => {
        if (!host.isConnected) return;
        L.vis.yaz({ [k]: +g.value });
        oku();
        surgu();
        yaz();
      }, 200);
    };
    const hepsi = () => {
      clearTimeout(zam);
      durum = 'bak';
      gosterilen = null;
      oku();
      surgu();
      yaz();
    };
    hepsi();
    PX.hazir(ciz);
    return {
      stop: () => {
        clearTimeout(zam);
        clearTimeout(zt);
        V.kapat();
      },
      onRun: hepsi,
    };
  }

  /* ================= SESLER ================= */
  const AD = { warning: 'Uyarı', hit: 'Vuruş', coin: 'Para', jump: 'Zıplama', step: 'Adım' },
    ARA = 520;
  /* ses, gecikme, yükseklik */
  const CAL = {
    warning: (v, g) => {
      K.nota(740, g, 0.16, 'triangle', 0.075 * v, 990);
      K.nota(740, g + 0.18, 0.16, 'triangle', 0.075 * v, 990);
    },
    hit: (v, g) => K.nota(200, g, 0.2, 'sawtooth', 0.09 * v, 65),
    jump: (v, g) => K.nota(300, g, 0.14, 'square', 0.035 * v, 620),
    coin: (v, g) => {
      K.nota(988, g, 0.07, 'square', 0.035 * v);
      K.nota(1319, g + 0.07, 0.16, 'square', 0.035 * v);
    },
    step: (v, g) => K.nota(130, g, 0.07, 'square', 0.05 * v, 80),
  };
  function visSesler(L, host, getSrc) {
    M.stil();
    const V = M.tuval(host, 206, T('Vuruş vuruş hangi seslerin çaldığını gösteren tablo')),
      say = document.createElement('p'),
      pad = document.createElement('div');
    say.className = 'msoz';
    say.setAttribute('role', 'status');
    pad.className = 'pad';
    host.append(say, pad);
    let s = null,
      plan = null,
      no = -1,
      zam = 0,
      durum = 'bos',
      kim = 'kod';
    const ILK = T('Sahneyi başlat ve boss uyarısını yakalamaya çalış. İki kısa, tiz sesten oluşuyor.');
    const soz = (t, h) => {
      say.textContent = t;
      say.className = 'msoz' + (h ? ' no' : '');
    };
    function ciz() {
      const c = V.c,
        W = V.W,
        H = V.H,
        ko = PX.koyu(),
        sol = 78,
        a = (W - sol) / 8,
        y = 34;
      c.fillStyle = ko ? '#1d2238' : '#eef0f7';
      c.fillRect(0, 0, W, H);
      c.font = '600 15px Rubik, sans-serif';
      c.textBaseline = 'middle';
      for (let i = 0; i < 8; i++) {
        if (i === no) {
          c.fillStyle = '#ffc22e';
          c.fillRect(sol + i * a + 1, 4, a - 2, 24);
        }
        c.fillStyle = i === no ? '#2f354c' : ko ? '#c9cfe6' : '#4b5270';
        c.textAlign = 'center';
        c.fillText(i + 1, sol + i * a + a / 2, 17);
      }
      S.SES.forEach((k, j) => {
        const Y = y + j * 34;
        c.fillStyle = ko ? '#fff' : '#2f354c';
        c.textAlign = 'left';
        c.fillText(T(AD[k]), 10, Y + 17);
        for (let i = 0; i < 8; i++) {
          const x = sol + i * a + 2,
            w = a - 4;
          c.fillStyle = ko ? '#2b3150' : '#dde1ee';
          c.fillRect(x, Y + 3, w, 28);
          if (durum !== 'tablo' || !plan) continue;
          const ist = s.vurus[i].includes(k),
            v = plan[i][k];
          if (v) {
            const h = 28 * Math.max(0.2, Math.min(1, v.ses));
            c.fillStyle = k === 'warning' ? '#e5533d' : '#2f9e8f';
            c.fillRect(x, Y + 31 - h, w, h);
            if (v.n > 1) {
              c.fillStyle = '#fff';
              c.textAlign = 'center';
              c.fillText(v.n, x + w / 2, Y + 18);
            }
          } else if (ist) {
            c.strokeStyle = ko ? '#8f97bd' : '#7a819d';
            c.lineWidth = 2;
            c.strokeRect(x + 1, Y + 4, w - 2, 26);
          }
        }
      });
    }
    V.ciz = ciz;
    function yaz() {
      pad.innerHTML =
        durum === 'cal'
          ? `<button type="button" class="btn ghost" data-k="dur">${T('Durdur')}</button>`
          : durum === 'sor'
            ? Array.from(
                { length: 8 },
                (_, i) =>
                  `<button type="button" class="btn ghost" data-v="${i}" aria-label="${T`${i + 1}. vuruş`}">${i + 1}</button>`,
              ).join('') + `<button type="button" class="btn ghost" data-k="tablo">${T('Duyamadım')}</button>`
            : `<button type="button" class="btn" data-k="kod">${T('Senin kodunla çal')}</button><button type="button" class="btn ghost" data-k="ham">${T('Hepsini birden çal')}</button>`;
      ciz();
    }
    function cal(k) {
      try {
        const src = getSrc();
        kim = k;
        s = S.sahne(1 + Math.floor(Math.random() * 1e6));
        plan = s.vurus.map(l => {
          const q = k === 'ham' ? l : S.sec(src, l),
            r = {};
          for (const x of q) {
            if (!r[x]) r[x] = { n: 0, ses: k === 'ham' ? 1 : Math.max(0, Math.min(1, S.kis(src, x, q))) };
            r[x].n++;
          }
          return r;
        });
      } catch (e) {
        durum = 'bos';
        soz(M.hata(e), 1);
        return yaz();
      }
      durum = 'cal';
      no = -1;
      soz(
        K.sessiz()
          ? T('Uygulamanın sesi kapalı. Sahne bitince tabloya bakabilirsin.')
          : T('Dinle. Uyarı kaçıncı vuruşta?'),
      );
      yaz();
      const vur = () => {
        if (!host.isConnected) return;
        no++;
        if (no === 8) {
          no = -1;
          durum = 'sor';
          soz(T('Uyarı kaçıncı vuruştaydı?'));
          return yaz();
        }
        for (const x in plan[no]) for (let i = 0; i < plan[no][x].n; i++) if (CAL[x]) CAL[x](plan[no][x].ses, i * 0.03);
        ciz();
        zam = setTimeout(vur, ARA);
      };
      zam = setTimeout(vur, 500);
    }
    const ac = t => {
      durum = 'tablo';
      soz(t + ' ' + T('Dolu kutu çaldı, boş çerçeve seçilmedi. Alçak kutu kısık çaldı.'));
      yaz();
    };
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio();
      clearTimeout(zam);
      if (b.dataset.v) {
        const ok = +b.dataset.v === s.uyari;
        K.snd(ok ? 'ok' : 'no', 6);
        return ac(ok ? T`Evet, ${s.uyari + 1}. vuruştaydı.` : T`${s.uyari + 1}. vuruştaydı.`);
      }
      const k = b.dataset.k;
      if (k === 'tablo') ac(T`${s.uyari + 1}. vuruştaydı.`);
      else if (k === 'dur') {
        durum = 'bos';
        no = -1;
        soz(ILK);
        yaz();
      } else cal(k);
    };
    const bas = () => {
      clearTimeout(zam);
      durum = 'bos';
      no = -1;
      plan = null;
      soz(ILK);
      yaz();
    };
    bas();
    return {
      stop: () => {
        clearTimeout(zam);
        V.kapat();
      },
      onRun: bas,
    };
  }
  root.visOkunur = visOkunur;
  root.visSesler = visSesler;
})(window);
