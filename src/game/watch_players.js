/* watch_players.js — "Sus ve izle" dersinin beş oyuncusu. Hareketleri room_builder.js'in hamlelerinden gelir, yani gerçek karakterin yapabildiği şeylerdir.
   Her oyuncu odanın sadece dikkat ettiği yerini kullanır: önünü (çıkış tarafını) uzağa kadar, arkasını az görür, parayı her yönden fark eder.
   ODA.izle(rows) → { oyuncu: [{ iz: [[x, y]] (saniyede 20 nokta), olay: [[i, 'oldu' | 'cikti' | 'para']], cikti, sure, olum, yay: yayın dibine geldi mi, durak: en uzun oyalandığı sütun }], gecen }
   ODA.degisen(eski, yeni) → { tek: tek parça mı değişti, kac, sabit: başlangıç ve çıkış yerinde mi } */
(function (root) {
  'use strict';
  const O = root.ODA,
    G = O.G,
    T = 32,
    SURE = 14 * 20;
  /* on: önünde, arka: arkasında kaç sütun fark eder. para: parayı kaç sütundan görür. sabir: aynı duvarı kaç kez dener. gez: sonra kaç sütun geri döner. acemi: dikende kaç kez ölür. bekle: başta düşünme (1/20 sn) */
  const OYUNCU = [
    { on: 5, arka: 1, para: 6, sabir: 9, gez: 0, acemi: 0, bekle: 4 },
    { on: 6, arka: 1, para: 7, sabir: 3, gez: 2, acemi: 3, bekle: 8 },
    { on: 5, arka: 4, para: 6, sabir: 2, gez: 1, acemi: 0, bekle: 24 },
    { on: 4, arka: 0, para: 0, sabir: 4, gez: 1, acemi: 1, bekle: 2 },
    { on: 6, arka: 1, para: 6, sabir: 5, gez: 1, acemi: 0, bekle: 12 },
  ];
  let J = null;
  function tur(rows, h, p) {
    const X = O.bul(rows, 'X'),
      P = O.bul(rows, 'P'),
      yer = k => [k % G, Math.floor(k / G)],
      iz = [],
      olay = [],
      gezdi = new Set(),
      aldi = new Set(),
      s = { olum: 0, yay: false, cikti: false };
    let y0 = P[1];
    while (!h.dur(P[0], y0) && y0 < 9) y0++;
    const bas = h.no(P[0], y0);
    let k = bas,
      acemi = p.acemi,
      deneme = 0;
    const ek = (x, y) => {
        if (iz.length < SURE) iz.push([x, y]);
      },
      bekle = n => {
        const [x, y] = yer(k);
        for (let i = 0; i < n; i++) ek(x * T + 16, y * T + 16);
      };
    /* fark ettiği sütunlar: durduğu her kareden, çıkışın olduğu yöne doğru daha uzağı görür */
    const gor = (x, q) => {
      const f = x - q,
        yon = Math.sign(X[0] - q) || 1;
      return f * yon >= 0 ? Math.abs(f) <= p.on : Math.abs(f) <= p.arka;
    };
    const bilir = x => {
      for (const q of gezdi) if (gor(x, q)) return true;
      return false;
    };
    const git = m => {
      gezdi.add(yer(m)[0]);
      k = m;
    };
    /* bildiği hamlelerle en kısa yollar */
    const yollar = izin => {
      const g = new Map([[k, [null, null, 0]]]),
        bek = [k];
      while (bek.length) {
        bek.sort((a, b) => g.get(a)[2] - g.get(b)[2]);
        const q = bek.shift();
        for (const e of h.kenar.get(q) || []) {
          if (e.sev || (e.k !== -1 && !izin(yer(e.k)[0]))) continue;
          const t = g.get(q)[2] + e.sure;
          if (!g.has(e.k) || g.get(e.k)[2] > t) {
            g.set(e.k, [q, e, t]);
            if (e.k !== -1 && !bek.includes(e.k)) bek.push(e.k);
          }
        }
      }
      return g;
    };
    const oyna = (q, e) => {
      /* bir hamleyi göster. Öldüyse false */
      const f = [],
        [x, y] = yer(q);
      h.uc(x, y, e.m, f);
      if (e.diken && acemi > 0) {
        acemi--;
        const d = f.findIndex(([a, b]) => {
            const c = Math.floor(a / T);
            for (let r = Math.floor(b / T); r < 10; r++) {
              if (h.at(c, r) === '^') return true;
              if ('#='.includes(h.at(c, r))) return false;
            }
            return false;
          }),
          n = Math.max(1, d);
        f.slice(0, n).forEach(a => ek(...a));
        const c = Math.floor(f[n][0] / T);
        let r = Math.floor(f[n][1] / T);
        while (h.at(c, r) !== '^') r++;
        ek(c * T + 16, r * T + 6);
        olay.push([iz.length - 1, 'oldu']);
        s.olum++;
        k = bas;
        bekle(10);
        return false;
      }
      f.forEach(a => ek(...a));
      for (const i of e.para)
        if (!aldi.has(i)) {
          aldi.add(i);
          olay.push([iz.length - 1, 'para']);
        }
      return true;
    };
    const yuru = (g, hedef) => {
      const l = [];
      for (let q = hedef; g.get(q)[1]; q = g.get(q)[0]) l.unshift([g.get(q)[0], g.get(q)[1], q]);
      for (const [q, e, v] of l) {
        if (iz.length >= SURE) return false;
        if (!oyna(q, e)) return false;
        if (v === -1) {
          s.cikti = true;
          olay.push([iz.length - 1, 'cikti']);
          return true;
        }
        git(v);
      }
      return true;
    };
    const yaylar = [];
    rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === 'Y') yaylar.push([x, y]);
      }),
    );
    gezdi.add(P[0]);
    bekle(p.bekle);
    let don = 0;
    while (iz.length < SURE && !s.cikti && don++ < 90) {
      const g = yollar(bilir);
      if (g.has(-1)) {
        yuru(g, -1);
        continue;
      }
      /* para: uzaktan parlar, almaya gider */
      const para = h.paralar
        .map((q, i) => [q, i])
        .filter(([q, i]) => q[2] === 'C' && !aldi.has(i) && Math.abs((q[0] - 16) / T - yer(k)[0]) <= p.para);
      let gitti = false;
      if (para.length) {
        const gp = yollar(
          x =>
            bilir(x) ||
            para.some(([q]) => Math.abs((q[0] - 16) / T - x) <= 1 || (x - (q[0] - 16) / T) * (x - yer(k)[0]) <= 0),
        );
        let en = null;
        for (const [v, [q, e, t]] of gp)
          if (e && v !== -1 && e.para.some(i => para.some(z => z[1] === i)) && (!en || t < en[1])) en = [v, t];
        if (en) {
          yuru(gp, en[0]);
          gitti = true;
        }
      }
      if (gitti) continue;
      /* çıkışa en çok yaklaştığı yer */
      let en = k,
        eu = 1e9;
      for (const [v] of g) {
        const [x, y] = yer(v),
          u = Math.abs(x - X[0]) * 10 - (y < y0 ? 1 : 0);
        if (u < eu) {
          eu = u;
          en = v;
        }
      }
      if (en !== k) {
        yuru(g, en);
        continue;
      }
      /* duvara karşı zıplayıp durur */
      const [x, y] = yer(k),
        yon = Math.sign(X[0] - x) || 1;
      if (deneme < p.sabir) {
        deneme++;
        for (let i = 0, a = y * T + 16, v = 0; i < 100; i++) {
          v = J.zip[Math.min(i, J.zip.length - 1)];
          a += v / 60;
          if (v > 0 && a >= y * T + 16) break;
          if (h.at(x, Math.floor((a - 16) / T)) === '#') a = (Math.floor((a - 16) / T) + 1) * T + 16;
          if (i % 3 === 0) ek(x * T + 16 + yon * 3, a);
        }
        bekle(5 + deneme * 2);
        continue;
      }
      deneme = 0;
      if (!p.gez) {
        bekle(30);
        continue;
      }
      let v = k;
      for (const [q] of g)
        if (yer(q)[1] === y && (yer(v)[0] - yer(q)[0]) * yon > 0 && Math.abs(yer(q)[0] - x) <= p.gez) v = q;
      if (v !== k) yuru(g, v);
      bekle(12);
    }
    /* aynı sütunda (bir komşusuyla) geçen en uzun toplam süre */
    const say = new Array(G).fill(0);
    iz.forEach(([x]) => say[Math.floor(x / T)]++);
    s.durak = say.indexOf(Math.max(...say));
    s.yay = yaylar.some(([x, y]) =>
      iz.some(([a, b]) => Math.abs(a - x * T - 16) < 1.6 * T && Math.abs(b - y * T - 16) < T),
    );
    s.iz = iz;
    s.olay = olay;
    s.sure = iz.length / 20;
    return s;
  }
  const bellek = new Map();
  function izle(rows) {
    const an = rows.join('\n');
    if (bellek.has(an)) return bellek.get(an);
    if (!J) J = O.olc({ zipla: root.LESSONS.find(l => l.id === 'zipla').cozum });
    const h = O.hamleler(rows, J);
    h.sev01();
    const oyuncu = OYUNCU.map(p => tur(rows, h, p)),
      r = { oyuncu, gecen: oyuncu.filter(o => o.cikti).length };
    if (bellek.size > 40) bellek.clear();
    bellek.set(an, r);
    return r;
  }
  /* Tek parça: en çok üç yan yana ya da üst üste kare eklenir, silinir ya da aynı harf başka yere taşınır */
  function degisen(a, b) {
    const art = [],
      eks = [];
    a.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (b[y][x] !== c) {
          if (c !== '.') eks.push([x, y, c]);
          if (b[y][x] !== '.') art.push([x, y, b[y][x]]);
        }
      }),
    );
    const bir = l =>
      !l.length ||
      (l.length <= 3 &&
        l.every(q => q[2] === l[0][2]) &&
        (l.every(q => q[1] === l[0][1]) || l.every(q => q[0] === l[0][0])) &&
        Math.max(...l.map(q => q[0])) -
          Math.min(...l.map(q => q[0])) +
          Math.max(...l.map(q => q[1])) -
          Math.min(...l.map(q => q[1])) ===
          l.length - 1);
    const ust = art.some(q => eks.some(z => z[0] === q[0] && z[1] === q[1]));
    return {
      kac: art.length + eks.length,
      tek:
        art.length + eks.length > 0 &&
        bir(art) &&
        bir(eks) &&
        (!art.length || !eks.length || ust || (art[0][2] === eks[0][2] && art.length === eks.length)),
      sabit: O.bul(a, 'P').join() === O.bul(b, 'P').join() && O.bul(a, 'X').join() === O.bul(b, 'X').join(),
    };
  }
  Object.assign(O, { izle, degisen });
})(typeof window !== 'undefined' ? window : globalThis);
