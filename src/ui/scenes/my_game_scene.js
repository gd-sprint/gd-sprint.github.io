/* my_game_scene.js — ders bitince üstte oynayan küçük sahne: oyuncunun oyunu o ana kadar ne kazandıysa karakter onu gösterir.
   Yeni eklenen şey en başta durur. Karakter kendi kendine koşar, oyuncunun kodu burada çalışmaz; gerçek oyun Oyunum'dadır.
   kur ve adim çizimsizdir, tests/game/test_my_game.js her ders için karakterin yolu bitirdiğini dener. Birim: 3 CSS pikseli. */
(function (root) {
  'use strict';
  const HIZ = 1.2,
    G = 0.28,
    ZIP = -4,
    T = 18;
  /* ders → sahnede onu gösteren durak. Durağı olmayan ders (kamera, gölge, hayalet) bütün sahneyi değiştirir. */
  const DURAK = {
    paralar: 'para',
    yerde: 'blok',
    firlat: 'firlat',
    zipla: 'blok',
    dash: 'dash',
    duvar: 'duvar',
    toplama: 'kombo',
    hasar: 'diken',
    ates: 'hedef',
    dusman: 'slime',
    ziphis: 'blok',
    esneme: 'blok',
    vurus: 'hedef',
    travma: 'diken',
    butce: 'hedef',
    kaynak: 'slime',
    'boss-s': 'iksir',
    sahneuret: 'slime',
    arayuz: 'diken',
    'boss-g': 'kombo',
    zindan: 'kapi',
    koni: 'slime',
    ganimet: 'sandik',
    komut: 'diken',
    dalga: 'slime',
    'boss-r': 'slime',
    final: 'bayrak',
  };
  const EN = {
      para: 34,
      kombo: 56,
      firlat: 62,
      blok: 58,
      dash: 104,
      duvar: 74,
      diken: 56,
      hedef: 56,
      iksir: 70,
      sandik: 46,
      kapi: 34,
      bayrak: 34,
    },
    SON = ['bayrak', 'kapi'];

  /* var: biten dersler {id: 1}, yeni: şimdi biten ders, W: ekranın eni */
  function kur(biten, yeni, W) {
    const V = id => id === yeni || !!biten[id],
      sira = Object.keys(DURAK).filter(V),
      yd = DURAK[yeni],
      kac = V('dalga') ? 3 : V('kaynak') || V('sahneuret') ? 2 : 1;
    const en = d => (d === 'slime' ? 62 + kac * 16 : EN[d]),
      sinir = V('kamera') ? 420 : Math.min(300, Math.max(120, W - 24));
    /* önce yenisi, sonra en son öğrenilenler; sığmayan gelmez */
    const sec = [];
    let top = 0;
    for (const d of [yd, ...sira.reverse().map(k => DURAK[k])])
      if (d && !sec.includes(d) && !(d === 'para' && sec.includes('kombo')) && (!sec.length || top + en(d) <= sinir)) {
        sec.push(d);
        top += en(d);
      }
    const [ilk, ...ote] = sec,
      dizi = [ilk, ...ote.reverse()].filter(Boolean);
    dizi.sort((a, b) => SON.includes(a) - SON.includes(b));
    const uzun = Math.max(W, V('kamera') ? top + 60 : 0),
      s = { V, W, uzun, kac, o: [], h: V('ziphis') ? -4.3 : ZIP, can: 3, t: 0, tur: 0 };
    let x = Math.max(20, (uzun - top) / 2);
    const ek = (tip, dx, y, o) => s.o.push(Object.assign({ tip, x: x + dx, y: y || 0, x0: x + dx }, o));
    s.bas = x - 34;
    for (const d of dizi) {
      if (d === 'para') ek('para', 14, 0);
      else if (d === 'kombo') [0, 1, 2].forEach(i => ek('para', 10 + i * 15, 0));
      else if (d === 'firlat') {
        ek('para', 10, 0, { firlat: 1 });
        ek('para', 30, 32);
      } else if (d === 'blok') {
        ek('blok', 22, 0, { kat: 1 });
        if (V('paralar')) ek('para', 22, 26);
      } else if (d === 'dash') [0, 1, 2].forEach(i => ek('diken', 24 + i * T, 0, { dash: i === 0 ? 1 : 2 }));
      else if (d === 'duvar') ek('blok', 34, 0, { kat: 2 });
      else if (d === 'diken') ek('diken', 22, 0, { carp: 1 });
      else if (d === 'hedef') ek('hedef', 40, 0);
      else if (d === 'slime') for (let i = 0; i < kac; i++) ek('slime', 44 + i * 18, 0, { i });
      else if (d === 'iksir') ek('iksir', 12, 0);
      else if (d === 'sandik') ek('sandik', 20, 0);
      else if (d === 'kapi') ek('kapi', 16, 0);
      else if (d === 'bayrak') ek('bayrak', 16, 0);
      x += en(d);
    }
    s.k = { x: s.bas, y: 0, vy: 0, yer: true, dash: 0, geri: 0, hizli: 0, acik: 0, zip: 0 };
    s.mermi = [];
    s.iz = [];
    s.uc = [];
    return s;
  }
  /* karakterin bastığı yükseklik */
  const yuk = (s, x) =>
    s.o.reduce((m, o) => (o.tip === 'blok' && Math.abs(o.x - x) < 14 ? Math.max(m, o.kat * T) : m), 0);

  function adim(s) {
    const k = s.k,
      V = s.V;
    s.t++;
    for (const o of s.o) if (o.vur > 0) o.vur++;
    for (const p of s.uc) p.t++;
    s.uc = s.uc.filter(p => p.t < 26);
    if (s.sars > 0) s.sars--;
    if (s.don > 0) {
      s.don--;
      return;
    } /* vuruşta donma */
    const zipla = v => {
      if (k.yer) {
        k.vy = v || s.h;
        k.yer = false;
        k.zip = 1;
      }
    };
    let h = HIZ * (k.hizli > 0 ? 1.8 : 1);
    if (k.hizli > 0) k.hizli--;
    if (k.acik > 0) k.acik--;
    for (const o of s.o) {
      const d = o.x - k.x;
      if (o.tip === 'blok' && k.y < o.kat * T && d > 0 && d < 30 + (h - HIZ) * 14) zipla();
      else if (o.dash === 1 && d > 0 && d < 24) zipla();
      else if (o.tip === 'diken' && o.carp && !o.oldu && Math.abs(d) < 9 && k.y < 12) {
        o.oldu = 1;
        s.can--;
        k.acik = 50;
        k.yer = false;
        k.vy = -2.9;
        if (V('travma')) s.sars = 14;
      } else if ((o.tip === 'hedef' || o.tip === 'slime') && !o.vur) {
        if (o.tip === 'slime') o.x = o.x0 + Math.sin((s.t + o.i * 20) / 16) * 4;
        if (V('ates')) {
          if (!o.ates && d > 0 && d < 46) {
            o.ates = 1;
            s.mermi.push({ x: k.x + 8, y: k.y + 9, o });
          }
        } else if (d > 0 && d < 20) zipla(-3.4);
      } else if (o.tip === 'para' && !o.oldu && Math.abs(d) < 10 && Math.abs(o.y - k.y) < 16) {
        o.oldu = 1;
        s.uc.push({ x: o.x, y: o.y + 14, t: 0 });
        if (o.firlat) {
          k.yer = true;
          zipla(-4.6);
        }
      } else if (o.tip === 'iksir' && !o.oldu && Math.abs(d) < 8) {
        o.oldu = 1;
        k.hizli = 46;
      } else if (o.tip === 'sandik' && !o.oldu && d < 10) {
        o.oldu = 1;
        [-6, 0, 6].forEach((u, i) => s.uc.push({ x: o.x + u, y: 12, t: -i * 5 }));
      }
    }
    for (const m of s.mermi) {
      m.x += 4;
      if (m.x >= m.o.x - 6) {
        m.bitti = 1;
        m.o.vur = 1;
        if (V('vurus')) s.don = 6;
      }
    }
    s.mermi = s.mermi.filter(m => !m.bitti);
    /* dash: zıplamanın tepesinde düz ve hızlı uçar */
    const dik = s.o.find(o => o.dash === 1);
    if (dik && !k.yer && !dik.oldu && k.vy > -0.6 && Math.abs(k.x - dik.x) < 26) {
      dik.oldu = 1;
      k.dash = 13;
    }
    if (k.dash > 0) {
      k.dash--;
      k.vy = 0;
      h = 4.4;
    } else if (!k.yer) k.vy += G;
    if (k.geri > 0) {
      k.geri--;
      h = -0.9;
    }
    let nx = k.x + h;
    const yk = yuk(s, nx);
    if (yk > k.y + 3) {
      nx = k.x;
      if (yk > T && !k.yer && !k.tek) {
        k.tek = 1;
        k.vy = -2.9;
        k.geri = 6;
      } else if (k.yer) zipla();
    } /* duvara değince geri itip bir daha zıplar */
    k.x = nx;
    if (k.yer && yuk(s, k.x) < k.y) k.yer = false;
    if (!k.yer) {
      k.y -= k.vy;
      const z = yuk(s, k.x);
      if (k.vy >= 0 && k.y <= z) {
        k.y = z;
        k.yer = true;
        k.vy = 0;
        k.tek = 0;
        if (k.zip) {
          k.ez = 8;
          k.zip = 0;
        }
      }
    }
    if (k.ez > 0) k.ez--;
    s.iz.push([k.x, k.y, k.yer]);
    if (s.iz.length > 60) s.iz.shift();
    if (k.x > s.uzun + 14) {
      s.tur++;
      s.can = 3;
      s.mermi = [];
      s.iz = [];
      s.o.forEach(o => {
        o.oldu = o.vur = o.ates = 0;
        o.x = o.x0;
      });
      k.x = -14;
      k.y = 0;
      k.yer = true;
      k.hizli = k.acik = 0;
    }
  }

  /* g: zeminin üst çizgisi */
  function ciz(c, s, g, kar, sk) {
    const PX = root.PX,
      V = s.V,
      k = s.k,
      t = s.t,
      b = kar[0] === 'd' ? 16 : 24,
      P = (p, n, x, y, e, o) => PX.ciz(c, p, n, x - e / 2, g - y - e, e, e, o),
      koyu = PX.koyu() ? { carp: PX.KARO } : undefined;
    const para = (x, y) => (sk.para.id === 'elmas' ? P('t', 67, x, y, 14) : P('t', t % 30 < 15 ? 151 : 152, x, y, T));
    c.save();
    c.translate(
      s.uzun > s.W ? -Math.round(Math.max(0, Math.min(s.uzun - s.W, k.x - s.W / 2))) : 0,
      s.sars > 0 ? (s.sars % 4 < 2 ? 2 : -2) : 0,
    );
    if (V('astar'))
      for (let x = 30; x < s.uzun; x += 90) {
        c.fillStyle = 'rgba(255,214,110,.2)';
        c.beginPath();
        c.arc(x, g - 48, 16, 0, 7);
        c.fill();
        P('y', 80, x, 40, 16);
      }
    for (const o of s.o) {
      const x = o.x,
        y = o.y;
      if (o.tip === 'blok')
        for (let i = 0; i < o.kat; i++)
          PX.zemin(c, s.zemin, x - 9, g - T * (i + 1), T, i < o.kat - 1, true, true, true, koyu);
      else if (o.tip === 'diken') P('t', 68, x, 0, T);
      else if (o.tip === 'para') {
        if (!o.oldu) para(x, y);
      } else if (o.tip === 'hedef') {
        if (!o.vur || o.vur < 7) P('i', 57, x, 0, T, o.vur ? { beyaz: 1 } : undefined);
      } else if (o.tip === 'slime') {
        if (o.vur >= 9) continue;
        if (V('koni') && !o.vur) {
          c.fillStyle = 'rgba(255,120,100,.28)';
          c.beginPath();
          c.moveTo(x - 4, g - 11);
          c.lineTo(x - 30, g - 22);
          c.lineTo(x - 30, g);
          c.fill();
        }
        const be = o.vur ? { beyaz: 1 } : null;
        if (sk.dusman.id === 'yarasa') P('c', [24, 25, 26, 25][((t / 6) | 0) % 4], x, 4, 20, be || undefined);
        else P('d', 108, x, -1, T, be || { renk: V('kaynak') && o.i === 1 ? '#e8a13a' : '#9a62e0', ters: true });
      } else if (o.tip === 'iksir') {
        if (!o.oldu) P('d', 116, x, 2 + Math.sin(t * 0.07) * 1.5, 16);
      } else if (o.tip === 'sandik') P('d', o.oldu ? 91 : 89, x, 0, 16);
      else if (o.tip === 'kapi') {
        P('t', 150, x, 0, T);
        P('t', 130, x, T, T);
      } else if (o.tip === 'bayrak') {
        P('t', 131, x, 0, T);
        P('t', 111 + (((t / 12) | 0) % 2), x, T, T);
      }
    }
    for (const p of s.uc)
      if (p.t >= 0) {
        c.globalAlpha = 1 - p.t / 26;
        para(p.x, p.y + p.t * 0.7);
      }
    c.globalAlpha = 1;
    const kisi = (i, a, o) => {
      const q = s.iz[s.iz.length - 1 - i];
      if (!q) return;
      c.globalAlpha = a;
      PX.kahraman(c, kar, q[0], g - q[1], b, Object.assign({ yon: 1, adim: q[2] && (t - i) % 16 < 8 }, o));
      c.globalAlpha = 1;
    };
    if (V('bfs')) kisi(46, 0.75, { carp: '#3a3358' });
    if (V('kayit')) kisi(24, 0.4, { beyaz: 1 });
    if (k.dash > 0 || k.hizli > 0) {
      kisi(6, 0.25);
      kisi(3, 0.45);
    }
    const esne = V('esneme') ? (!k.yer ? Math.min(0.22, Math.abs(k.vy) * 0.06) : k.ez > 0 ? -0.24 : 0) : 0;
    if (!(k.acik > 0 && k.acik % 8 < 4))
      PX.kahraman(c, kar, k.x, g - k.y, b, {
        yon: k.geri > 0 ? -1 : 1,
        adim: k.yer && s.t % 16 < 8,
        uz: 1 + esne,
        en: 1 - esne,
      });
    for (const m of s.mermi) P('i', 99, m.x, m.y - 5, 10);
    c.restore();
    if (V('arayuz')) {
      c.fillStyle = '#2f354c';
      c.fillRect(5, 7, 40, 7);
      c.fillStyle = s.can < 3 ? '#ffc22e' : '#3ccf7f';
      c.fillRect(6, 8, (38 * s.can) / 3, 5);
    } else if (V('hasar'))
      for (let i = 0; i < (V('boss-r') ? 1 : 3); i++) PX.ciz(c, 't', i < s.can ? 44 : 46, 4 + i * 14, 4, 15, 15);
  }
  root.OyunSahne = { kur, adim, ciz, DURAK };
})(typeof window !== 'undefined' ? window : globalThis);
