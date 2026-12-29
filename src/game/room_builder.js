/* room_builder.js — Oda kur: parçalar, odaya koyma kuralları ve odanın gerçekten geçilip geçilmediğinin kontrolü. Ekranı ui/screens/level_editor.js'de.
   Oda, derslerdeki LEVEL ile aynı metindir: 16x11 karo, kenarları sabit duvar. */
(function (root) {
  'use strict';
  const G = 16,
    Y = 11,
    T = 32,
    DT = 1 / 60;
  const YAN = [
      [-1, 0],
      [0, 0],
      [1, 0],
    ],
    DIK = [
      [0, -1],
      [0, 0],
      [0, 1],
    ],
    TEK = [[0, 0]];
  /* c: haritadaki harf, h: kapladığı kareler, yer: bırakılınca zemine iner, tek: odada bir tane olur */
  const PARCA = [
    { id: 'blok', ad: 'Blok', c: '#', h: TEK },
    { id: 'zemin', ad: 'Zemin', c: '#', h: YAN },
    { id: 'duvar', ad: 'Duvar', c: '#', h: DIK },
    { id: 'platform', ad: 'Platform', c: '=', h: YAN },
    { id: 'diken', ad: 'Diken', c: '^', h: TEK, yer: 1 },
    { id: 'slime', ad: 'Slime', c: 'E', h: TEK, yer: 1 },
    { id: 'para', ad: 'Para', c: 'C', h: TEK },
    { id: 'bas', ad: 'Başlangıç', c: 'P', h: TEK, yer: 1, tek: 1 },
    { id: 'cikis', ad: 'Çıkış', c: 'X', h: TEK, yer: 1, tek: 1 },
    { id: 'yay', ad: 'Yay', c: 'Y', h: TEK, yer: 1 },
    { id: 'bayrak', ad: 'Checkpoint', c: 'K', h: TEK, yer: 1 },
    { id: 'anahtar', ad: 'Anahtar', c: 'A', h: TEK },
    {
      id: 'kapi',
      ad: 'Kapı',
      c: 'D',
      h: [
        [0, -1],
        [0, 0],
      ],
    },
    { id: 'sil', ad: 'Sil', c: '.', h: TEK },
  ];
  const bos = () =>
    Array.from({ length: Y }, (_, y) =>
      y === 0 || y > 7 ? '#'.repeat(G) : '#' + (y === 7 ? '.P..........X.' : '.'.repeat(G - 2)) + '#',
    );
  const ic = (x, y) => x > 0 && x < G - 1 && y > 0 && y < Y - 1;
  const yaz = (rows, x, y, c) => rows.map((r, j) => (j === y ? r.slice(0, x) + c + r.slice(x + 1) : r));
  const bul = (rows, c) => {
    for (let y = 0; y < Y; y++) {
      const x = rows[y].indexOf(c);
      if (x >= 0) return [x, y];
    }
    return null;
  };
  /* Kayıttan ya da başka cihazdan gelen metin bozuksa null */
  function oku(s) {
    const r = typeof s === 'string' ? s.split('\n') : s;
    return Array.isArray(r) &&
      r.length === Y &&
      r.every(
        (q, y) =>
          typeof q === 'string' &&
          q.length === G &&
          /^[#=^CEPXYKAD.]+$/.test(q) &&
          q[0] === '#' &&
          q[G - 1] === '#' &&
          ((y && y < Y - 1) || /^#+$/.test(q)),
      ) &&
      r.join('').split('P').length === 2 &&
      r.join('').split('X').length === 2
      ? r
      : null;
  }
  /* Parçanın (x, y)'ye bırakılınca kaplayacağı kareler; sığmıyorsa null */
  function yerler(rows, p, x, y) {
    if (p.yer) {
      if (!ic(x, y) || rows[y][x] === '#') return null;
      while (y < Y - 1 && !'#=D'.includes(rows[y + 1][x])) y++;
      if (!ic(x, y) || (p.c === 'X' && rows[y - 1][x] === '#')) return null;
    }
    const r = p.h.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => ic(a, b) && (p.tek || !'PX'.includes(rows[b][a])));
    return r.length && (!p.tek || !'PX'.includes(rows[y][x]) || rows[y][x] === p.c) ? r : null;
  }
  function koy(rows, p, x, y) {
    const k = yerler(rows, p, x, y);
    if (!k) return null;
    if (p.tek) {
      const e = bul(rows, p.c);
      if (e) rows = yaz(rows, e[0], e[1], '.');
    }
    for (const [a, b] of k) rows = yaz(rows, a, b, p.c);
    return rows;
  }
  /* Odadan parça tutma: platform bütün gelir, diğerleri tek kare. Dönen: { rows: parçasız oda, p } */
  function kaldir(rows, x, y) {
    const c = ic(x, y) ? rows[y][x] : '.';
    if (c === '.') return null;
    const p = PARCA.find(q => q.c === c);
    let h = TEK;
    if (c === '=') {
      let a = x,
        b = x;
      while (rows[y][a - 1] === '=') a--;
      while (rows[y][b + 1] === '=') b++;
      h = [];
      for (let i = a; i <= b; i++) h.push([i - x, 0]);
    }
    for (const [a] of h) rows = yaz(rows, x + a, y, '.');
    return { rows, p: Object.assign({}, p, { h }) };
  }
  const kod = (rows, ad) => 'const ' + (ad || 'LEVEL') + ' = [\n' + rows.map(r => '\t"' + r + '",').join('\n') + '\n]';

  /* Kodun içindeki bütün odalar: [[ad, rows | null]]. Bozuk oda null gelir. */
  const odalar = src =>
    [...String(src).matchAll(/^const[ \t]+(LEVEL\w*)[^=\n]*=[ \t]*\[([^\]]*)\]/gm)].map(m => [
      m[1],
      oku([...m[2].matchAll(/"([^"\n]*)"/g)].map(q => q[1])),
    ]);

  /* Kodun i. odasını değiştirir, gerisine dokunmaz. Bozuk oda da düzelir. */
  const kodaYaz = (src, i, rows) => {
    let n = -1;
    return String(src).replace(/^const[ \t]+(LEVEL\w*)[^=\n]*=[ \t]*\[[^\]]*\]/gm, (m, ad) =>
      ++n === i ? kod(rows, ad) : m,
    );
  };

  /* ---------- oynarken: yay, anahtar, kapı, checkpoint ---------- */
  const YAY = 780;
  /* Koca'yı odanın parçalarıyla çalıştırır. olay(ad): 'yay' | 'anahtar' | 'bayrak' */
  function canli(k, rows, olay) {
    const B = k.body,
      yerleri = c => rows.flatMap((r, y) => [...r].flatMap((q, x) => (q === c ? [[x, y]] : []))),
      o = {
        yay: yerleri('Y').map(q => [...q, 0]),
        anahtar: yerleri('A'),
        kapi: yerleri('D'),
        bayrak: yerleri('K'),
        secili: null,
      },
      kati = [],
      adim = k.step.bind(k);
    for (const l of new Set([k.level, ...Object.values(k.m).flatMap(s => [s.level, s.world])].map(l => l.solids)))
      for (const [x, y] of o.kapi) {
        const s = { x: x * T, y: y * T, w: T, h: T };
        l.push(s);
        kati.push(s);
      }
    k.oda = o;
    k.step = h => {
      adim(h);
      const { x, y } = B.pos,
        yakin = ([a, b], r) => Math.hypot(a * T + 16 - x, b * T + 16 - y) < r;
      for (const s of o.yay) {
        if (s[2]) s[2]--;
        if (B.floor && Math.floor(y / T) === s[1] && Math.abs(x - s[0] * T - 16) < 24) {
          B.vel = new root.GD.V2(B.vel.x, -YAY);
          B.floor = false;
          s[2] = 14;
          const d = k.m.dash;
          if (d && d.has('can_dash')) d.set('can_dash', true);
          if (olay) olay('yay');
          break;
        }
      }
      if (o.kapi.length || o.anahtar.length) {
        const i = o.anahtar.findIndex(q => yakin(q, 22));
        if (i >= 0) {
          o.anahtar.splice(i, 1);
          o.kapi = [];
          for (const s of kati) s.x = -9999;
          if (olay) olay('anahtar');
        }
      }
      for (const q of o.bayrak)
        if (q !== o.secili && yakin(q, 26)) {
          o.secili = q;
          k.level.start = { x: q[0] * T + 16, y: q[1] * T + 16 };
          if (olay) olay('bayrak');
        }
    };
    return k;
  }

  /* ---------- karakteri ölçme ---------- */
  /* Sayılar koddan okunmaz, karakter boş bir odada oynatılıp kare kare hızı yazılır; böylece her çözüm ölçülebilir. */
  function olc(src) {
    const W = 60,
      H = 44,
      rows = Array.from({ length: H }, (_, y) =>
        y === 0 || y === H - 1
          ? '#'.repeat(W)
          : '#' + (y === 12 ? '#'.repeat(20) : '.'.repeat(20)) + '.'.repeat(W - 22) + '#',
      );
    rows[11] = '#' + '.'.repeat(11) + 'P' + '.'.repeat(W - 14) + '#';
    const V = (x, y) => new root.GD.V2(x, y),
      J = root.OyunEk.olc(src),
      kur = () => {
        const k = new root.KOC.Koca(src, rows);
        for (let i = 0; i < 4; i++) k.step([]);
        return k;
      };
    J.kisa = [];
    let k = kur();
    for (let i = 0; i < 90; i++) {
      k.step(i < 2 ? ['jump'] : []);
      if (k.body.floor && i > 3) break;
      J.kisa.push(k.body.vel.y);
    }
    if (J.kisa.every((v, i) => Math.abs(v - (J.zip[i] || 0)) < 5)) J.kisa = null;
    J.yay = [];
    k = kur();
    k.body.vel = V(0, -YAY);
    k.body.floor = false;
    for (let i = 0; i < 160; i++) {
      k.step([]);
      if (k.body.floor) break;
      J.yay.push(k.body.vel.y);
    }
    J.dash = [];
    /* zip: zıplayıp dk. karede dash; değilse kenardan düşerken; dk 0 yerde atılan dash'tir, küçük boşlukların üstünden kayar. dt: dash'ten sonra yönün kaç kare daha basılı kaldığı */
    if (src.dash)
      for (const zip of [1, 0])
        for (const dk of zip ? [3, 8, 13, 18, 23, 28, 34, 40] : [0, 1, 8])
          for (const dt of [999, 14, 2]) {
            k = kur();
            if (!zip) {
              k.body.pos = V(22 * T, 5 * T);
              k.body.vel = V(J.hiz, 0);
              k.body.floor = false;
            }
            const v = [];
            for (let i = 0; i < 150; i++) {
              const h = [];
              if (i < dk + dt) h.push('ui_right');
              if (zip && i < 40) h.push('jump');
              if (i >= dk && i < dk + 3) h.push('dash');
              k.step(h);
              if (i >= dk) {
                if (k.body.floor || k.body.wall) break;
                v.push([k.body.vel.x, k.body.vel.y]);
              } else if (zip && i > 3 && k.body.floor) break;
            }
            if (v.length > 6) J.dash.push({ zip, dk, dt, v });
          }
    return J;
  }

  /* ---------- odanın kontrolü ---------- */
  const CIK = -1,
    kis = (v, a, b) => Math.max(a, Math.min(b, v));
  /* Her durulabilir kareden yürüme, zıplama, yay ve dash dener.
   sev 0: karenin ortasından, durarak, birkaç piksel kaymaya dayanan hamle. sev 1: kenarın ucundan, koşarak. sev 2: dash'li. */
  function hamleler(rows, J) {
    const at = (x, y) => (y < 0 || y >= Y || x < 0 || x >= G ? '#' : rows[y][x]),
      alt = (x, y) => at(x, y) === '#' || at(x, y) === '=',
      dur = (x, y) => at(x, y) !== '#' && at(x, y) !== '^' && alt(x, y + 1),
      no = (x, y) => y * G + x;
    const paralar = [],
      X = bul(rows, 'X'),
      cx = X[0] * T + 16,
      cy = X[1] * T;
    for (const h of 'CA')
      rows.forEach((r, y) =>
        [...r].forEach((c, x) => {
          if (c === h) paralar.push([x * T + 16, y * T + 16, h]);
        }),
      );
    const altDiken = (x, y) => {
      for (; y < Y; y++) {
        if (at(x, y) === '^') return true;
        if (alt(x, y)) return false;
      }
      return false;
    };
    /* m: { s yön, g yöne basma karesi, u basılı kalma, z 0|1|2|3 (2: kısa basış, 3: yay), kay, v0, d dash tablosu, tam: konunca durmasını da bekle } */
    function uc(sx, sy, m, iz) {
      let x = sx * T + 16 + m.kay,
        y = sy * T + 16,
        tab = m.z ? [0, J.zip, J.kisa, J.yay][m.z] : J.dus,
        vi = 0,
        vx = m.v0,
        yer = !m.z && !(m.d && !m.d.dk),
        kondu = false,
        hava = -1,
        engel = false,
        tavan = false,
        diken = false;
      const para = [],
        son = (k, i) => ({ k, para, diken, sure: i + 1 });
      for (let i = 0; i < 300; i++) {
        if (!yer) hava++;
        const d = m.d && !kondu && hava >= m.d.dk ? m.d.v[Math.min(hava - m.d.dk, m.d.v.length - 1)] : null,
          bas = !kondu && i >= m.g && i < m.g + m.u,
          py = y;
        if (d) vx = engel ? 0 : d[0] * m.s;
        else if (bas) vx = kis(vx + m.s * J.ivme * DT, -J.hiz, J.hiz);
        else vx = Math.sign(vx) * Math.max(0, Math.abs(vx) - J.fren * DT);
        if (yer || (m.d && !m.d.dk && y === sy * T + 16 && alt(Math.floor(x / T), sy + 1))) {
          const q = Math.floor(y / T);
          for (let c = Math.floor((x - 24) / T); c <= Math.floor((x + 24) / T); c++)
            if (at(c, q) === 'Y' && Math.abs(x - c * T - 16) < 24) return dur(c, q) ? son(no(c, q), i) : null;
        }
        if (kondu && (!vx || !m.tam)) {
          const c = Math.floor(x / T),
            q = Math.floor(y / T),
            p = m.tam ? 11 : 12 - 1e-6;
          for (const a of [c, Math.floor((x - p) / T), Math.floor((x + p) / T)]) if (dur(a, q)) return son(no(a, q), i);
          return null;
        }
        x += vx * DT;
        if (vx) {
          const s = Math.sign(vx),
            kx = Math.floor((x + s * 12 - s * 1e-6) / T);
          for (let q = Math.floor((y - 16 + 1e-6) / T); q <= Math.floor((y + 16 - 1e-6) / T); q++)
            if (at(kx, q) === '#') {
              x = s > 0 ? kx * T - 12 : (kx + 1) * T + 12;
              vx = 0;
              if (m.d) engel = true;
              if (yer && !kondu) return null;
              break;
            }
        }
        const x0 = Math.floor((x - 12 + 1e-6) / T),
          x1 = Math.floor((x + 12 - 1e-6) / T);
        if (!yer) {
          const vy = d && !tavan ? d[1] : tab[Math.min(vi++, tab.length - 1)];
          y += vy * DT;
          if (vy < 0) {
            const q = Math.floor((y - 16 + 1e-6) / T);
            for (let c = x0; c <= x1; c++)
              if (at(c, q) === '#') {
                y = (q + 1) * T + 16;
                tab = J.dusB;
                vi = 0;
                if (d) tavan = true;
                break;
              }
          } else {
            const q = Math.floor((y + 16 - 1e-6) / T);
            for (let c = x0; c <= x1; c++)
              if (at(c, q) === '#' || (at(c, q) === '=' && py + 16 <= q * T + 0.5)) {
                y = q * T - 16;
                yer = kondu = true;
                break;
              }
          }
          if (!diken && altDiken(Math.floor(x / T), Math.floor(y / T))) diken = true;
        }
        if (iz && i % 3 === 0) iz.push([x, y]);
        paralar.forEach((p, n) => {
          if (Math.hypot(p[0] - x, p[1] - y) < 22 && !para.includes(n)) para.push(n);
        });
        if (Math.abs(x - cx) < 24 && y > cy - 48 && y < cy + 46) return son(CIK, i);
        const ty = Math.floor((y + 15) / T);
        for (let c = x0; c <= x1; c++)
          if (at(c, ty) === '^' && y + 16 > (ty + 1) * T - 14 && x - 12 < (c + 1) * T - 4 && x + 12 > c * T + 4)
            return null;
        if (yer) {
          const q = Math.floor((y + 17) / T);
          let a = false;
          for (let c = x0; c <= x1; c++) if (alt(c, q)) a = true;
          if (!a) {
            if (kondu) return null;
            yer = false;
            tab = J.dus;
            vi = 0;
          } else if (!kondu && Math.abs(x - sx * T - 16 - m.kay) >= T)
            return dur(sx + m.s, sy) ? son(no(sx + m.s, sy), i) : null;
        }
      }
      return null;
    }
    const kenar = new Map(),
      hepsi = [],
      yaylar = [];
    for (let y = 1; y < Y - 1; y++)
      for (let x = 1; x < G - 1; x++)
        if (dur(x, y)) {
          (at(x, y) === 'Y' ? yaylar : hepsi).push([x, y]);
          kenar.set(no(x, y), []);
        }
    const ekle = (x, y, m, sev) => {
      const r = uc(x, y, m);
      if (!r) return;
      const k = kenar.get(no(x, y));
      if (r.k === no(x, y) && !r.para.length) return;
      if (
        k.some(
          e =>
            e.k === r.k &&
            e.sev <= sev &&
            e.sure <= r.sure + 6 &&
            (!e.diken || r.diken) &&
            r.para.every(p => e.para.includes(p)),
        )
      )
        return;
      if (
        !sev &&
        ![-6, 6].every(q => {
          const e = uc(x, y, Object.assign({}, m, { kay: q }));
          return e && e.k === r.k;
        })
      )
        return;
      k.push({ k: r.k, para: r.para, sure: r.sure, diken: r.diken, sev, m });
    };
    /* kenarın ucu: gövdenin yarısı boşlukta. Koşu payı kadar hız alınır. */
    const uclar = (x, y, s) => {
      const r = [[0, 0]];
      let n = 0;
      while (n < 6 && dur(x - s * (n + 1), y) && at(x - s * (n + 1), y) !== 'Y') n++;
      const v = q => s * Math.min(J.hiz, Math.sqrt(2 * J.ivme * Math.max(1, q)));
      r.push([0, v(n * T)]);
      if (!alt(x + s, y + 1) && at(x + s, y) !== '#') r.push([s * 27, v(n * T + 39)]);
      return r;
    };
    const M = o => Object.assign({ s: 1, g: 0, u: 999, z: 0, kay: 0, v0: 0 }, o);
    function sev01() {
      for (const [x, y] of hepsi)
        for (const s of [-1, 1]) {
          ekle(x, y, M({ s, tam: 1 }), 0);
          for (const g of [0, 10, 20]) for (const u of [99, 9, 17]) ekle(x, y, M({ s, g, u, z: 1, tam: 1 }), 0);
          for (const [kay, v0] of uclar(x, y, s)) {
            ekle(x, y, M({ s, kay, v0 }), 1);
            for (const z of J.kisa ? [1, 2] : [1])
              for (const g of v0 ? [0] : [0, 5, 10, 15, 20, 28, 40])
                for (const u of [999, 4, 8, 13, 19, 26]) ekle(x, y, M({ s, g, u, z, kay, v0 }), 1);
          }
        }
      for (const [x, y] of yaylar)
        for (const s of [-1, 1]) {
          for (const g of [0, 12, 24, 36]) for (const u of [99, 9, 17, 30]) ekle(x, y, M({ s, g, u, z: 3, tam: 1 }), 0);
          for (const kay of [0, -20, 20])
            for (const g of [0, 6, 12, 18, 24, 32, 40, 50])
              for (const u of [999, 4, 8, 13, 19, 26, 38]) ekle(x, y, M({ s, g, u, z: 3, kay }), 1);
        }
    }
    function sev2() {
      for (const [x, y] of hepsi)
        for (const s of [-1, 1])
          for (const [kay, v0] of uclar(x, y, s))
            for (const d of J.dash) {
              ekle(x, y, { s, g: 0, u: 999, z: d.zip, kay, v0, d }, 2);
              if (d.zip && !v0)
                ekle(x, y, { s, g: d.dk, u: 999, z: 1, kay, v0, d }, 2); /* dik zıpla, havada yana dash */
            }
      const kalip = J.dash.filter(d => d.zip && d.dk === 18);
      for (const [x, y] of yaylar)
        for (const s of [-1, 1])
          for (const g of [0, 20])
            for (const dk of [6, 14, 22, 30, 38, 46, 56, 66])
              for (const d of kalip) ekle(x, y, M({ s, g, z: 3, d: Object.assign({}, d, { dk }) }), 2);
    }
    return { kenar, uc, at, no, dur, alt, paralar, sev01, sev2 };
  }
  /* Dönen: { yol: 'rahat' | 'sinir' | 'dash' | 'yok' | 'bas' (başlangıç dikenin üstünde) | 'ust' (başlangıç çıkışın içinde), para: toplam, paraDash: yalnızca dash'le alınanlar, paraYok,
   kapan: [[x, y]] çıkışa dönülemeyen kareler, iz: [[[x, y]...]] en kolay yolun en hızlısı,
   hizli, guvenli: { iz, sure (saniye), para: [no], diken: üstünden diken geçilen hamle sayısı } | null.  hizli her hamleyi, guvenli sadece rahat ve dikensiz hamleleri kullanır } */
  function kontrol(rows, J) {
    const anahtar = rows.some(r => r.includes('D')) && rows.some(r => r.includes('A')),
      cev = c => rows.map(r => r.replace(/D/g, c)),
      H = [hamleler(cev('#'), J)];
    if (anahtar) H.push(hamleler(cev('.'), J));
    let [x, y] = bul(rows, 'P');
    const X = bul(rows, 'X'),
      y0 = y,
      h = H[0],
      S = 1000;
    while (y < Y - 1 && !h.alt(x, y + 1)) y++;
    const paraNo = h.paralar.flatMap((p, i) => (p[2] === 'C' ? [i] : [])),
      r = { yol: 'yok', para: paraNo.length, paraDash: [], paraYok: [], kapan: [], iz: [], hizli: null, guvenli: null };
    if (!h.dur(x, y)) {
      r.yol = 'bas';
      return r;
    }
    if (X[0] === x && X[1] >= y0 && X[1] - 1 <= y) {
      r.yol = 'ust';
      return r;
    }
    const a = h.no(x, y);
    H.forEach(q => q.sev01());
    /* durum = kare + 1000 * (anahtar alındı mı). Kare süresiyle en kısa yol. */
    const var_ = e => anahtar && e.para.some(p => h.paralar[p][2] === 'A'),
      dus = k => {
        let b = Math.floor(k / G);
        const a = k % G;
        while (b < Y - 1 && !H[1].dur(a, b)) {
          if (H[1].at(a, b) === '^') return null;
          b++;
        }
        return b < Y - 1 ? H[1].no(a, b) + S : null;
      } /* anahtarı alınca kapının üstünde duran düşer */,
      nere = (q, e) => (e.k === CIK ? CIK : q >= S || var_(e) ? dus(e.k) : e.k),
      kom = q => H[q >= S ? 1 : 0].kenar.get(q % S) || [];
    const git = uy => {
      const ge = new Map([[a, [null, null, 0]]]),
        kap = new Set(),
        para = new Set(),
        bek = [[0, a]];
      while (bek.length) {
        let i = 0;
        for (let j = 1; j < bek.length; j++) if (bek[j][0] < bek[i][0]) i = j;
        const [t, q] = bek.splice(i, 1)[0];
        if (kap.has(q)) continue;
        kap.add(q);
        if (q === CIK) continue;
        for (const e of kom(q))
          if (uy(e)) {
            e.para.forEach(p => para.add(p));
            const n = nere(q, e),
              s = t + e.sure;
            if (n !== null && !kap.has(n) && (!ge.has(n) || ge.get(n)[2] > s)) {
              ge.set(n, [q, e, s]);
              bek.push([s, n]);
            }
          }
      }
      return { ge, para };
    };
    const yolu = g => {
      if (!g.ge.has(CIK)) return null;
      const o = { iz: [], sure: g.ge.get(CIK)[2] / 60, para: [], diken: 0 };
      for (let k = CIK; g.ge.get(k)[1]; k = g.ge.get(k)[0]) {
        const [n, e] = g.ge.get(k),
          iz = [];
        H[n >= S ? 1 : 0].uc((n % S) % G, Math.floor((n % S) / G), e.m, iz);
        o.iz.unshift(iz);
        if (e.diken) o.diken++;
        for (const p of e.para) if (!o.para.includes(p)) o.para.push(p);
      }
      return o;
    };
    const kapan = (g, sev) => {
      const iyi = new Set([CIK]);
      let n;
      do {
        n = iyi.size;
        for (const q of g.ge.keys())
          if (!iyi.has(q) && kom(q).some(e => e.sev <= sev && iyi.has(nere(q, e)))) iyi.add(q);
      } while (iyi.size > n);
      return [...new Set([...g.ge.keys()].filter(q => !iyi.has(q)).map(q => q % S))];
    };
    const g0 = git(e => !e.sev),
      g1 = git(e => e.sev < 2);
    let g = g1,
      kp = g1.ge.has(CIK) ? kapan(g1, 1) : [];
    if (J.dash.length) {
      H.forEach(q => q.sev2());
      g = git(() => true);
      kp = g.ge.has(CIK) ? kapan(g, 2) : [];
    }
    const s = g0.ge.has(CIK) ? g0 : g1.ge.has(CIK) ? g1 : g.ge.has(CIK) ? g : null;
    r.yol = s === null ? 'yok' : s === g0 ? 'rahat' : s === g1 ? 'sinir' : 'dash';
    for (const i of paraNo) {
      const p = h.paralar[i],
        k = [(p[0] - 16) / T, (p[1] - 16) / T];
      if (!g.para.has(i)) r.paraYok.push(k);
      else if (!g1.para.has(i)) r.paraDash.push(k);
    }
    r.kapan = kp.map(k => [k % G, Math.floor(k / G)]);
    if (s) {
      r.iz = yolu(s).iz;
      r.hizli = yolu(g);
      r.guvenli = yolu(git(e => !e.sev && !e.diken));
      r.tempo = tempo(rows, r.iz);
    } else r.varilan = [...g.ge.keys()].map(k => [(k % S) % G, Math.floor((k % S) / G)]);
    return r;
  }
  /* Yol boyunca her kare gergin mi (1), sakin mi (0): bir kare yakınında ya da hemen altında diken veya slime var mı */
  function tempo(rows, iz) {
    const r = [];
    let son = '';
    for (const [px, py] of iz.flat()) {
      const x = Math.floor(px / T),
        y = Math.floor(py / T),
        k = x + ',' + y;
      if (k === son) continue;
      const dik = son !== '' && +son.split(',')[0] === x;
      son = k;
      let t = 0;
      for (let a = x - 1; a <= x + 1; a++)
        for (let b = y - 1; b < Y; b++) {
          const c = rows[b] && rows[b][a];
          if (c === '^' || c === 'E') t = 1;
          if (c === '#' || c === '=') {
            if (b >= y) break;
          }
        }
      if (dik) r[r.length - 1] = Math.max(r[r.length - 1], t);
      else r.push(t); /* aynı sütunda yukarı aşağı giden yol tek kare sayılır */
    }
    return r;
  }
  /* tempo dizisini parçalara böler: [[0 | 1, uzunluk]]. Tek karelik kesinti sayılmaz. */
  function dalga(t) {
    const r = [];
    for (const v of t) {
      const s = r[r.length - 1];
      if (s && s[0] === v) s[1]++;
      else r.push([v, 1]);
    }
    for (let i = 1; i < r.length - 1; i++)
      if (r[i][1] < 2) {
        r[i - 1][1] += r[i][1] + r[i + 1][1];
        r.splice(i--, 2);
      }
    return r;
  }

  /* Derslerde herkesin karakteri aynıdır: Zıplama ve Dash derslerindeki sayılar */
  let ortak = null;
  function standart() {
    if (!ortak) {
      const src = {};
      for (const k of ['zipla', 'dash']) src[k] = root.LESSONS.find(l => l.id === k).cozum;
      ortak = { src, J: olc(src) };
    }
    return ortak;
  }
  root.ODA = {
    G,
    Y,
    PARCA,
    bos,
    oku,
    yerler,
    koy,
    kaldir,
    kod,
    bul,
    olc,
    hamleler,
    kontrol,
    dalga,
    standart,
    odalar,
    kodaYaz,
    canli,
  };
})(typeof window !== 'undefined' ? window : globalThis);
