/* effects.js — doğru cevap ve bitiş kutlamalarının efektleri: halka, parça, para, sarsıntı, uçan puan, titreşim. Dersten derse geçiş sahnesi de burada.
   Üç biçimi var (guclu, kivilcim, sade), oyuncu Ayarlar'dan seçer. Hareketi azaltan telefonda hiçbiri çizilmez.
   Tuval yalnızca efekt sürerken sayfada durur. Parçalar sayfayla birlikte kayar. */
(function (root) {
  'use strict';
  const K = root.KOC,
    RENK = ['#ffc22e', '#3fc0f0', '#ef5b41', '#2fb183', '#ff8fb0', '#8f7be0'],
    SARI = ['#ffc22e', '#fff3c4', '#6fdcae'];
  let bicim = () => 'guclu',
    titrek = () => true,
    cv = null,
    c = null,
    P = [],
    halka = [],
    don = 0,
    son = 0,
    bitis = 0,
    kaynak = null;
  const rast = (a, b) => a + Math.random() * (b - a);
  function sil() {
    if (cv) cv.remove();
    cv = c = null;
    P = [];
    halka = [];
    don = 0;
  }
  addEventListener('hashchange', sil);
  function basla() {
    bitis = performance.now() + 4500;
    if (cv && cv.isConnected) return;
    cv = document.createElement('canvas');
    cv.className = 'konfeti';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'width:100%;height:100%';
    document.body.appendChild(cv);
    const d = Math.min(2, root.devicePixelRatio || 1);
    cv.width = innerWidth * d;
    cv.height = innerHeight * d;
    c = cv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0);
    son = performance.now();
    requestAnimationFrame(kare);
  }
  function kare(now) {
    if (!cv) return;
    if (!cv.isConnected || now > bitis) return sil();
    const dt = Math.max(0, Math.min(0.1, (now - son) / 1000)),
      W = innerWidth,
      H = innerHeight,
      sy = scrollY;
    son = now;
    if (don > 0) don -= dt;
    const h = don > 0 ? 0 : dt;
    c.clearRect(0, 0, W, H);
    halka = halka.filter(o => (o.t += h) < o.d);
    for (const o of halka) {
      const k = o.t / o.d;
      c.globalAlpha = 1 - k;
      c.lineWidth = 7 * (1 - k) + 1;
      c.strokeStyle = o.r;
      c.beginPath();
      c.arc(o.x, o.y - sy, 12 + o.b * (1 - Math.pow(1 - k, 3)), 0, 7);
      c.stroke();
    }
    P = P.filter(p => (p.t += h) < p.d && p.y - sy < H + 30);
    for (const p of P) {
      p.vy += p.g * h;
      const s = Math.pow(p.s, h),
        k = 1 - p.t / p.d,
        b = p.b;
      p.vx *= s;
      p.vy *= s;
      p.x += p.vx * h;
      p.y += p.vy * h;
      p.a += p.w * h;
      c.globalAlpha = Math.min(1, k * 2.5);
      c.save();
      c.translate(p.x, p.y - sy);
      c.rotate(p.a);
      c.fillStyle = p.r;
      if (p.tip === 'yildiz') {
        const q = b * (0.4 + k * 0.8);
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? q * 0.32 : q;
          c.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
        }
        c.fill();
      } else if (p.tip === 'kagit') {
        c.scale(1, Math.cos(p.a * 2));
        c.fillRect(-b / 2, -b / 3, b, b * 0.66);
      } else if (p.tip === 'para') {
        c.imageSmoothingEnabled = false;
        root.PX.ciz(c, 't', ((p.t * 6) | 0) % 2 ? 151 : 152, -b / 2, -b / 2, b, b);
      } else c.fillRect(-b / 2, -b / 2, b, b);
      c.restore();
    }
    c.globalAlpha = 1;
    if (P.length || halka.length) requestAnimationFrame(kare);
    else sil();
  }
  /* x, y ekrandaki yer. o: h hız, g yerçekimi, b boy, d ömür, s sürtünme, gen yatay genişlik, yay yukarı saç, tip, renk */
  function sac(x, y, n, o) {
    basla();
    const R = o.renk || RENK;
    for (let i = 0; i < n; i++) {
      const a = o.yay ? rast(-Math.PI * 0.85, -Math.PI * 0.15) : rast(0, 7),
        h = rast(o.h * 0.35, o.h);
      P.push({
        x: x + rast(-1, 1) * (o.gen || 0),
        y: y + scrollY,
        vx: Math.cos(a) * h,
        vy: Math.sin(a) * h,
        g: o.g,
        s: o.s || 0.2,
        a: rast(0, 6),
        w: rast(-8, 8),
        b: rast(o.b * 0.6, o.b),
        d: rast(o.d * 0.6, o.d),
        t: 0,
        r: R[i % R.length],
        tip: o.tip,
      });
    }
  }
  function halkala(x, y, b, r) {
    basla();
    halka.push({ x, y: y + scrollY, b, r, t: 0, d: 0.45 });
  }
  const oynat = (e, k, ms) => {
    if (e && e.animate) e.animate(k, { duration: ms, easing: 'ease-out' });
  };
  const sars = e =>
    oynat(
      e,
      ['0,0', '-4px,3px', '4px,-3px', '-3px,-2px', '2px,2px', '0,0'].map(x => ({ transform: `translate(${x})` })),
      280,
    );
  const ESNE = {
    sade: [
      [0.96, 0.92],
      [1.02, 1.06],
      [0.99, 0.99],
      [1, 1],
    ],
    guclu: [
      [0.95, 0.86],
      [1.03, 1.12],
      [0.99, 0.96],
      [1, 1],
    ],
  };
  const titre = d => {
    if (titrek())
      try {
        if (navigator.vibrate) navigator.vibrate(d);
      } catch (e) {
        /* bu cihazda yok */
      }
  };

  /* Doğru cevap. el: esneyecek şık ya da kutu, seri: üst üste kaçıncı doğru (0'dan), kart: sarsılacak kutu */
  function dogru(el, seri, kart) {
    const s = (seri || 0) % 8,
      ek = s === 2 || s === 4,
      b = bicim();
    K.snd('dogru', s);
    titre(ek ? [18, 40, 28] : 18);
    if (!el || K.calm()) return;
    const r = el.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = Math.max(70, Math.min(innerHeight - 60, r.top + r.height / 2));
    kaynak = { x: Math.min(r.right, innerWidth) - 78, y: Math.max(64, r.top + 8), t: performance.now() };
    oynat(
      el,
      ESNE[b === 'guclu' ? 'guclu' : 'sade'].map(([p, q]) => ({ transform: `scale(${p},${q})` })),
      b === 'guclu' ? 400 : 330,
    );
    if (b === 'sade') halkala(x, y, 90, '#2fb183');
    else if (b === 'kivilcim')
      sac(x, y, 16, { gen: r.width * 0.42, h: 330, g: 260, b: 13, d: 0.8, tip: 'yildiz', renk: SARI, s: 0.08 });
    else {
      don = 0.05;
      sars(kart);
      halkala(x, y, 170, '#ffc22e');
      halkala(x, y, 110, '#6fdcae');
      sac(x, y, 26, { gen: r.width * 0.45, h: 640, g: 1300, b: 13, d: 1, yay: 1, s: 0.35 });
      sac(x, y, 5, { gen: r.width * 0.3, h: 620, g: 1300, b: 30, d: 1.1, yay: 1, tip: 'para', s: 0.5 });
    }
    if (ek)
      sac(innerWidth / 2, 60, b === 'sade' ? 10 : 30, {
        gen: Math.min(innerWidth, 720) * 0.3,
        h: 380,
        g: 500,
        b: 12,
        d: 1.1,
        tip: b === 'guclu' ? 'kagit' : 'yildiz',
      });
  }
  /* Kazanılan puan cevaptan üst çubuğa uçar. Uçacak yer yoksa false döner, çağıran eski yazıyı gösterir. */
  function puan(n) {
    const k = kaynak,
      h = document.querySelector('.yd-ust .kareler');
    kaynak = null;
    if (!k || !h || K.calm() || performance.now() - k.t > 400) return false;
    const e = document.createElement('div'),
      r = h.getBoundingClientRect();
    e.className = 'xpuc';
    e.textContent = '+' + n + ' XP';
    e.style.left = k.x - 20 + 'px';
    e.style.top = k.y + 'px';
    document.body.appendChild(e);
    const dx = r.left + r.width * 0.6 - k.x,
      dy = r.top - k.y - 8,
      a = e.animate(
        [
          { transform: 'scale(.4)' },
          { transform: 'translateY(-16px) scale(1.15)', offset: 0.25 },
          { transform: 'translateY(-16px)', offset: 0.6 },
          { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0.9 },
        ],
        { duration: 950, easing: 'ease-in-out' },
      );
    a.onfinish = a.oncancel = () => {
      e.remove();
      oynat(h, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.7)' }, { transform: 'scaleY(1)' }], 260);
    };
    return true;
  }
  /* Ders sonu ekranı. w: ekran, buyuk: boss ya da bölüm sonu */
  function kutla(w, buyuk) {
    const b = bicim();
    titre(buyuk ? [40, 60, 40, 60, 90] : [25, 50, 45]);
    if (K.calm()) return;
    const x = innerWidth / 2,
      y = 150,
      sonra = (f, ms) =>
        setTimeout(() => {
          if (w.isConnected && !w.hidden) f();
        }, ms);
    if (b === 'sade') {
      halkala(x, y, 200, '#ffc22e');
      sac(x, y, buyuk ? 60 : 30, { h: 560, g: 700, b: 11, d: 1.6, tip: 'kagit', yay: 1 });
    } else if (b === 'kivilcim')
      for (let i = 0; i < (buyuk ? 5 : 2); i++)
        sonra(() => {
          const p = i ? rast(0.2, 0.8) * innerWidth : x,
            q = i ? rast(0.2, 0.55) * innerHeight : y;
          halkala(p, q, 130, RENK[i]);
          sac(p, q, 34, {
            h: 520,
            g: 240,
            b: 16,
            d: 1.3,
            tip: 'yildiz',
            s: 0.12,
            renk: ['#ffc22e', '#fff3c4', RENK[i + 1]],
          });
        }, i * 230);
    else {
      don = buyuk ? 0.12 : 0.06;
      sars(w);
      halkala(x, y, 320, '#ffc22e');
      sac(x, y, buyuk ? 26 : 12, { h: 900, g: 1400, b: 34, d: 2, tip: 'para', yay: 1, s: 0.5 });
      K.confetti(buyuk ? 170 : 90);
      if (buyuk)
        [440, 960, 1300].forEach((ms, i) =>
          sonra(() => {
            sars(w);
            halkala(x, y, 260 + i * 60, RENK[i + 1]);
            sac(x, y, 30, { h: 760, g: 1000, b: 14, d: 1.5, yay: 1 });
          }, ms),
        );
    }
  }
  /* Bitiş ekranında yanan yıldız */
  function yildiz(el) {
    if (bicim() === 'sade' || K.calm()) return;
    const r = el.getBoundingClientRect();
    sac(r.left + r.width / 2, r.top + r.height / 2, 10, {
      h: 260,
      g: 200,
      b: 10,
      d: 0.6,
      tip: 'yildiz',
      renk: ['#ffc22e', '#fff3c4'],
    });
  }
  /* Dersten derse geçiş. Sahne ekranı kaplar, ders onun arkasında çizilir (git), sonra sahne çekilir. Toplam bir saniyeden kısa, dokununca hemen biter.
   o: ad dersin adı, ch bölümü, yon ileri 1, geri -1. false dönerse sayfayı çağıran çizer. Aşamalar setTimeout ile yürür, sekme arkada kalsa da ders açılır. */
  const GIR = 300,
    KAL = 320,
    CIK = 300;
  let gecen = null;
  function gecisSil() {
    if (gecen) {
      const g = gecen;
      gecen = null;
      g.zaman.forEach(clearTimeout);
      g.e.remove();
    }
  }
  function gecis(o, git) {
    gecisSil();
    const b = bicim();
    if (K.calm()) return false;
    if (b === 'sade') {
      git();
      oynat(document.querySelector('main'), [{ opacity: 0 }, { opacity: 1 }], 260);
      return true;
    }
    if (document.activeElement && document.activeElement.tagName === 'TEXTAREA')
      document.activeElement.blur(); /* basılan tuş eski dersin koduna yazılmasın */
    const PX = root.PX,
      e = document.createElement('div'),
      kos = b === 'guclu',
      olcek = PX.genis.matches ? 6 : 4,
      W = Math.ceil(innerWidth / olcek),
      H = Math.ceil(innerHeight / olcek),
      yer = Math.round(H * 0.62);
    e.className = 'gecis';
    e.setAttribute('aria-hidden', 'true');
    e.innerHTML = '<canvas></canvas><p><small></small><b></b></p>';
    e.querySelector('small').textContent = o.yon < 0 ? root.T('Önceki ders') : root.T('Sıradaki ders');
    e.querySelector('b').textContent = o.ad;
    const t = e.firstChild,
      x = t.getContext('2d'),
      bas = performance.now(),
      sure = GIR + KAL + CIK,
      k = K.skin(root.Efekt.kayit()).renk.k;
    t.width = W;
    t.height = H;
    t.style.width = W * olcek + 'px';
    t.style.height = H * olcek + 'px';
    const [z, gok] = PX.BOLUM[o.ch] || PX.BOLUM.t,
      koyu = PX.koyu(),
      boya = koyu ? { carp: PX.KARO } : undefined;
    x.imageSmoothingEnabled = false;
    const ciz = () => {
      if (!e.isConnected) return;
      const g = performance.now() - bas,
        u = Math.min(1, g / sure),
        n = ((g / 1000) * 60) | 0;
      PX.gok(x, W, H, gok, yer - 48, 48, 0, koyu ? PX.KOYU[gok] : undefined);
      for (let i = 0; i < W; i += 18)
        for (let j = 0; yer + j * 18 < H; j++) PX.zemin(x, z, i, yer + j * 18, 18, j > 0, true, true, true, boya);
      const px = kos ? W * (o.yon < 0 ? 1.1 - u * 1.2 : u * 1.2 - 0.1) : W / 2,
        hop = kos
          ? Math.max(0, Math.sin(((u - 0.36) / 0.28) * Math.PI)) * (u > 0.36 && u < 0.64 ? 22 : 0)
          : Math.abs(Math.sin(u * Math.PI * 2)) * 16;
      if (kos)
        for (let i = 0; i < 3; i++) {
          const q = W / 2 + (i - 1) * 22,
            al = o.yon < 0 ? px < q : px > q;
          if (!al) PX.ciz(x, 't', (n + i * 6) % 24 < 14 ? 151 : 152, q - 9, yer - 44 - (i === 1 ? 8 : 0), 18, 18);
        }
      PX.kahraman(x, k, px, yer - hop, k[0] === 'd' ? 16 : 24, { yon: o.yon < 0 ? -1 : 1, adim: kos && n % 12 < 6 });
      requestAnimationFrame(ciz);
    };
    document.body.appendChild(e);
    {
      const p = e.lastChild;
      p.style.top = Math.max(12, (yer - 56) * olcek - p.offsetHeight) + 'px';
    }
    /* paraların ve zıplayan karakterin üstünde kalsın */ gecen = { e, zaman: [] };
    ciz();
    K.snd('zipla');
    const git1 = () => {
        if (git) {
          const f = git;
          git = null;
          f();
        }
      },
      uzak = o.yon < 0 ? -100 : 100,
      ani = (A, B, ms) => {
        if (e.animate) e.animate([A, B], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
      };
    if (kos) ani({ transform: `translateX(${uzak}%)` }, { transform: 'none' }, GIR);
    else ani({ opacity: 0 }, { opacity: 1 }, GIR);
    const son_ = () => {
      git1();
      gecisSil();
    };
    e.addEventListener('pointerdown', son_);
    gecen.zaman.push(
      setTimeout(() => {
        git1();
        if (!gecen || gecen.e !== e) return;
        const kalan = Math.max(60, GIR + KAL - (performance.now() - bas));
        gecen.zaman.push(
          setTimeout(() => {
            if (kos) ani({ transform: 'none' }, { transform: `translateX(${-uzak}%)` }, CIK);
            else {
              ani({ opacity: 1 }, { opacity: 0 }, CIK);
              sac(innerWidth / 2, yer * olcek - 60, 26, {
                h: 520,
                g: 240,
                b: 15,
                d: 0.9,
                tip: 'yildiz',
                s: 0.12,
                renk: SARI,
              });
            }
          }, kalan),
          setTimeout(gecisSil, kalan + CIK),
        );
      }, GIR + 20),
    );
    return true;
  }
  root.Efekt = {
    gecis,
    gecisSil,
    kayit: () => ({}),
    BICIM: ['guclu', 'kivilcim', 'sade'],
    sec: (f, t) => {
      bicim = f;
      titrek = t;
    },
    dogru,
    puan,
    kutla,
    yildiz,
    titre,
  };
})(window);
