/* level_curve.js — zıplamayı hiçbir zaman tam yerinde yapamayan 24 oyuncu. "Ne kadar zıplasın?" ve "On odanın sırası" derslerinin ölçümü.
   Her oyuncu sağa koşar, engelden bir miktar erken zıplar. Erkenliği oyuncuya, engele ve denemeye göre değişir, denedikçe azalır.
   Karakterin hareketi gerçek koddan gelir (GD.Sim), burada sadece tuşa ne zaman basılacağı seçilir. Rastgelelik yok, aynı kod hep aynı sonucu verir.
   EGRI.parkur(prog) → { ilk: ilk denemede geçen, uc: üç denemede geçen, takilan, yuksek: ilk engelde takılan mı }
   EGRI.sirala(['A', …]) → { odalar: [{ ad, olum, ilk: ilk denemede geçen, giren, birakan }], biten } */
(function (root) {
  'use strict';
  const GD = root.GD,
    T = 32,
    N = 24,
    HATA = 78;
  const seviye = (zemin, ust) => {
    const W = zemin.length,
      bos = '#' + '.'.repeat(W - 2) + '#';
    return [
      '#'.repeat(W),
      bos,
      bos,
      bos,
      bos,
      ...ust,
      zemin,
      [...zemin].map(c => (c === '.' ? '^' : '#')).join(''),
      '#'.repeat(W),
    ];
  };
  /* zemindeki boşluklar, yerdeki dikenler ve duvarlar soldan sağa */
  function engeller(rows) {
    const z = rows.length - 3,
      l = [];
    let on = '';
    for (let x = 1; x < rows[0].length - 1; x++) {
      const h = rows[z][x] === '.' ? 'b' : rows[z - 1][x] === '^' ? 'd' : rows[z - 1][x] === '#' ? 'w' : '';
      if (h && h !== on) l.push({ x: x * T, h });
      on = h;
    }
    return l;
  }
  /* erken[i]: i. engelden kaç piksel önce basar, null: engeli görmez. 'gecti' | 'oldu' | 'takildi' */
  function kos(prog, rows, eng, erken) {
    const s = new GD.Sim(prog, { level: rows }),
      z = (rows.length - 3) * T,
      X = rows[z / T - 1].indexOf('X') * T;
    let o = 0,
      bas = 0,
      px = 0,
      dur = 0;
    for (let i = 0; i < 60 * 14; i++) {
      const x = s.body.pos.x,
        y = s.body.pos.y,
        k = ['ui_right'];
      while (o < eng.length && (erken[o] === null || x > eng[o].x + T * 2)) o++;
      if (bas > 0) {
        bas--;
        k.push('jump');
      } else if (o < eng.length && s.body.floor && x + 12 >= eng[o].x - erken[o] - (eng[o].h === 'b' ? 0 : 4)) {
        bas = 20;
        k.push('jump');
        o++;
      }
      s.step(new Set(k));
      const p = s.body.pos;
      if (p.y > z + 20) return 'oldu';
      const c = Math.floor(p.x / T);
      if (rows[z / T - 1][c] === '^' && p.y + 16 > z - 14) return 'oldu';
      if (p.x > X) return 'gecti';
      dur = Math.abs(p.x - px) < 0.2 ? dur + 1 : 0;
      px = p.x;
      if (dur > 90) return 'takildi';
    }
    return 'takildi';
  }
  const pay = (b, i, t, r) => ((b * 7 + i * 11 + t * 5 + r * 3) % N) / (N - 1);

  /* ---------- 1) tek parkur, öğrencinin karakteri ---------- */
  const PARKUR = seviye('########..######...###########...#####', [
      '#......................##............#',
      '#.P....................##..........X.#',
    ]),
    PENG = engeller(PARKUR);
  const bellek = new Map();
  function parkur(prog, src) {
    if (bellek.has(src)) return bellek.get(src);
    const r = { ilk: 0, uc: 0, takilan: 0, n: N };
    for (let b = 0; b < N; b++) {
      let tak = false;
      for (let t = 0; t < 3; t++) {
        const s = kos(
          prog,
          PARKUR,
          PENG,
          PENG.map((_, i) => (pay(b, i, t, 0) * HATA) / (1 + t * 0.7)),
        );
        if (s === 'takildi') tak = true;
        if (s === 'gecti') {
          if (!t) r.ilk++;
          r.uc++;
          break;
        }
      }
      if (tak) r.takilan++;
    }
    if (bellek.size > 40) bellek.clear();
    bellek.set(src, r);
    return r;
  }

  /* ---------- 2) on oda, sırası öğrencinin ---------- */
  const KARAKTER =
    'extends CharacterBody2D\n\nfunc _physics_process(delta):\n\tvelocity.x = Input.get_axis("ui_left", "ui_right") * 180\n\tvelocity.y += 1200 * delta\n\tif Input.is_action_just_pressed("jump") and is_on_floor():\n\t\tvelocity.y = -460\n\tmove_and_slide()';
  const D = '#..................#',
    oda = (zemin, yer, ust) => seviye(zemin, [ust || D, yer]);
  const ODALAR = {
    A: { rows: oda('########..##########', '#.P..............X.#') },
    B: { rows: oda('########...#########', '#.P..............X.#') },
    C: { rows: oda('####################', '#.P......^.......X.#') },
    D: { rows: oda('######...#####...###', '#.P..............X.#') },
    E: { rows: oda('####################', '#.P.....##.......X.#', '#.......##.........#') },
    F: { rows: oda('########....########', '#.P..............X.#') },
    G: { rows: oda('######..############', '#.P..........^...X.#') },
    H: { rows: oda('#####...###....#####', '#.P..............X.#') },
    I: { rows: oda('####################', '#.P......^.......X.#'), gizli: true },
    J: { rows: oda('######..######..####', '#.P..............X.#') },
  };
  for (const ad in ODALAR) ODALAR[ad].eng = engeller(ODALAR[ad].rows);
  let PROG = null;
  const mem = new Map();
  const SABIR = 6; /* aynı odada bu kadar ölen oyuncu oyunu bırakır */
  function oyna(ad, b, t, usta) {
    const o = ODALAR[ad],
      r = ad.charCodeAt(0) - 65,
      e = o.eng.map((_, i) => (o.gizli && !t ? null : Math.round((pay(b, i, t, r) * 130) / usta))),
      an = ad + e.join();
    if (!mem.has(an)) mem.set(an, kos((PROG = PROG || GD.parse(KARAKTER)), o.rows, o.eng, e));
    return mem.get(an) === 'gecti';
  }
  function sirala(sira) {
    const odalar = sira.map(ad => ({ ad, olum: 0, ilk: 0, giren: 0, birakan: 0 }));
    let biten = 0;
    for (let b = 0; b < N; b++) {
      let usta = 1,
        i = 0;
      for (; i < sira.length; i++) {
        const o = odalar[i];
        o.giren++;
        let t = 0;
        while (t < SABIR && !oyna(sira[i], b, t, usta)) {
          t++;
          usta += 0.08;
        }
        usta += 0.08;
        o.olum += t;
        if (!t) o.ilk++;
        if (t === SABIR) {
          o.birakan++;
          break;
        }
      }
      if (i === sira.length) biten++;
    }
    return { odalar, biten, n: N };
  }
  root.EGRI = { parkur, sirala, ODALAR, PARKUR, SABIR };
})(typeof window !== 'undefined' ? window : globalThis);
