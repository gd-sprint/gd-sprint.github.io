/* sounds.js — bütün sesler. Ses dosyası yok, hepsi burada koddan üretilir.
   Dört takım var, oyuncu Ayarlar'dan seçer. Her takımda aynı adlar bulunur:
   tik dokunma, ok küçük başarı (i yükseldikçe tizleşir), dogru doğru cevap (s: üst üste kaçıncı, 0'dan), no yanlış,
   adim dersin bir adımı, win ders sonu, seviye boss ve bölüm sonu, yildiz kazanılan yıldız, para/zipla/vur oyun sesleri,
   dokun sahnedeki bir karakterin ya da eşyanın kendi sesi (a: adı, k: kaçıncı dokunuş). */
(function (root) {
  'use strict';
  const hz = n => 523.25 * Math.pow(2, n / 12),
    PENTA = [0, 2, 4, 7, 9, 12, 14, 16],
    SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
  const sc = i => hz(SC[Math.max(0, Math.min(i || 0, SC.length - 1))] - 5);
  /* ortak çıkış: hafif oda yankısı ve üst üste binen seslerin çatlamasını önleyen sıkıştırma */
  function masa(c) {
    const cik = c.createGain(),
      s = c.createDynamicsCompressor(),
      y = c.createConvolver(),
      yg = c.createGain(),
      son = c.createGain();
    son.gain.value = 0.7;
    s.threshold.value = -14;
    s.ratio.value = 5;
    s.attack.value = 0.002;
    s.release.value = 0.14;
    yg.gain.value = 0.2;
    const n = (c.sampleRate * 0.9) | 0,
      b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
    }
    y.buffer = b;
    cik.connect(s);
    cik.connect(y);
    y.connect(yg);
    yg.connect(s);
    s.connect(son);
    son.connect(c.destination);
    return cik;
  }
  function kur(c, cik) {
    const zarf = (g, t, a, d, v) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    };
    const ton = (f, at, d, tip, v, f2, a = 0.004) => {
      const t = c.currentTime + at,
        o = c.createOscillator(),
        g = c.createGain();
      o.type = tip;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      zarf(g, t, a, d, v);
      o.connect(g);
      g.connect(cik);
      o.start(t);
      o.stop(t + a + d + 0.03);
    };
    const kum = (at, d, v, tip, f, f2) => {
      const t = c.currentTime + at,
        n = Math.ceil(c.sampleRate * (d + 0.05)),
        b = c.createBuffer(1, n, c.sampleRate),
        x = b.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(),
        q = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = b;
      q.type = tip;
      q.frequency.setValueAtTime(f, t);
      if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d);
      zarf(g, t, 0.003, d, v);
      s.connect(q);
      q.connect(g);
      g.connect(cik);
      s.start(t);
    };
    const gum = (at, v = 0.5, f = 165) => {
      ton(f, at, 0.16, 'sine', v, 52, 0.002);
      kum(at, 0.025, v * 0.35, 'lowpass', 2200);
    };
    /* marimba: temel ses, dört katı ve kısa tahta vuruşu */
    const mar = (f, at, d = 0.42, v = 0.3) => {
      ton(f, at, d, 'sine', v);
      ton(f * 2, at, d * 0.5, 'sine', v * 0.22);
      ton(f * 3.93, at, 0.07, 'sine', v * 0.4);
      kum(at, 0.012, v * 0.3, 'bandpass', 2500);
    };
    /* çan: üst sesleri birbirine tam uymayan ince parıltı */
    const can = (f, at, d = 0.7, v = 0.16) => {
      ton(f, at, d, 'sine', v);
      ton(f * 2.01, at, d * 0.7, 'sine', v * 0.5);
      ton(f * 5.4, at, d * 0.16, 'sine', v * 0.3);
      ton(f / 2, at, d * 0.5, 'triangle', v * 0.7);
    };
    const pul = (f, at, d = 0.12, v = 0.12) => {
      ton(f, at, d, 'square', v * 0.7);
      ton(f * 1.006, at, d, 'square', v * 0.35);
      ton(f / 2, at, d, 'triangle', v * 1.5);
    };
    const E = (f, at, d, t, v, g) => ton(f, at, d, t, v, g, 0.012);
    const parilti = (at, n, v = 0.05) => {
      for (let i = 0; i < n; i++) can(hz(24 + PENTA[(i * 3) % 8]), at + i * 0.045, 0.25, v);
    };
    const oyun = {
      para: () => {
        ton(988, 0, 0.07, 'square', 0.12);
        ton(1319, 0.07, 0.16, 'square', 0.12);
      },
      zipla: () => ton(300, 0, 0.12, 'square', 0.22, 560),
      vur: () => {
        ton(220, 0, 0.18, 'sawtooth', 0.3, 70);
        gum(0, 0.5);
      },
    };
    /* sade takım: uygulamanın ilk sesleri. Tek düz nota, yankısız ve kısık. */
    const duz = (f, at, d, tip, v, f2) => {
      const t = c.currentTime + at,
        o = c.createOscillator(),
        g = c.createGain();
      o.type = tip;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      zarf(g, t, 0.012, d, v);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + d + 0.04);
    };
    const uc = (i, at = 0, d = 0.16) =>
        duz(hz(SC[Math.max(0, Math.min(i || 0, SC.length - 1))]), at, d, 'triangle', 0.13),
      dizi = (L, ara, d) => L.forEach((n, i) => duz(hz(n), i * ara, d, 'triangle', 0.13));
    /* Sahnedeki karakter ve eşyaların sesleri. Adlar: karakterlerin game.js'teki kimliği, süslerin pixel.js'teki kare adı, kutu, elmas, sikke. p: üst üste dokununca sesi inceltir. */
    const uzayli = (tip, L) => p =>
      L.forEach(([f, f2, at, d]) => ton(f * p, at, d, tip, tip === 'sine' ? 0.3 : 0.15, f2 * p, 0.01));
    const hisir =
      (f, v = 0.55) =>
      p =>
        [0, 0.07, 0.13].forEach((a, i) => kum(a, 0.05, v * (1 - i * 0.25), 'bandpass', f * p * (1 + i * 0.25)));
    const lokma =
      (f, v = 0.4) =>
      p =>
        [0, 0.09, 0.16].forEach((a, i) => {
          kum(a, 0.035, v * (1 - i * 0.2), 'bandpass', f * p * (1 - i * 0.12));
          ton(190 * p, a, 0.04, 'sine', 0.16, 110);
        });
    const metal =
      (f, d, v = 0.13) =>
      p => {
        [1, 1.51, 2.37, 3.12].forEach((k, i) =>
          ton(f * p * k, 0, d / (1 + i * 0.6), i ? 'sine' : 'triangle', v / (1 + i * 0.4)),
        );
        kum(0, 0.02, 0.2, 'highpass', 2500);
      };
    const tahta =
      (f, v = 0.45) =>
      p => {
        ton(f * p, 0, 0.07, 'sine', v, f * p * 0.7, 0.002);
        kum(0, 0.018, 0.25, 'bandpass', f * 4);
        ton(f * p * 1.2, 0.1, 0.06, 'sine', v * 0.6, f * p * 0.85, 0.002);
      };
    const SAHNE = {
      /* uzaylılar: hepsinin sesi ayrı iki üç hecelik bir cıvıltı */
      kirmizi: uzayli('triangle', [
        [520, 780, 0, 0.08],
        [700, 1050, 0.1, 0.11],
      ]),
      mavi: uzayli('sine', [
        [440, 330, 0, 0.1],
        [390, 620, 0.12, 0.15],
      ]),
      yesil: uzayli('triangle', [
        [1050, 1400, 0, 0.05],
        [1050, 1400, 0.07, 0.05],
        [1250, 1750, 0.14, 0.09],
      ]),
      efsane: uzayli('square', [
        [620, 930, 0, 0.06],
        [930, 620, 0.08, 0.06],
        [620, 1240, 0.16, 0.1],
      ]),
      mor: uzayli('triangle', [
        [260, 390, 0, 0.11],
        [330, 240, 0.13, 0.15],
      ]),
      kanat: p => {
        [0, 1, 2, 3].forEach(i =>
          ton((i % 2 ? 470 : 390) * p, i * 0.09, 0.13, 'sine', 0.2, (i % 2 ? 390 : 470) * p, 0.04),
        );
        kum(0, 0.4, 0.05, 'bandpass', 900, 400);
      },
      pelerin: p => {
        kum(0, 0.22, 0.12, 'bandpass', 900, 4500);
        [12, 16, 19, 24, 28].forEach((n, i) => can(hz(n) * p, 0.05 + i * 0.045, 0.22, 0.09));
      },
      migfer: metal(620, 0.35),
      boynuz: p => {
        [
          [147, 0, 0.13],
          [220, 0.15, 0.32],
        ].forEach(([f, a, d]) => {
          ton(f * p, a, d, 'sawtooth', 0.13, 0, 0.03);
          ton(f * p * 2, a, d, 'triangle', 0.16, 0, 0.03);
        });
      },
      tac: p =>
        [7, 11, 14, 19].forEach((n, i) => {
          ton(hz(n) * p, i * 0.06, 0.32, 'triangle', 0.14);
          ton(hz(n + 12) * p, i * 0.06, 0.14, 'sine', 0.06);
        }),
      /* bitkiler */
      t128: p => {
        ton(190 * p, 0, 0.1, 'sine', 0.4, 520 * p);
        ton(500 * p, 0.1, 0.13, 'sine', 0.26, 280 * p);
      },
      t124: hisir(3200),
      t125: hisir(2700),
      f58: hisir(4600, 0.6),
      t126: p => {
        hisir(1800, 0.35)(p);
        tahta(210, 0.25)(p);
      },
      t127: p =>
        [0, 0.05, 0.1].forEach((a, i) => {
          ton((900 + i * 260) * p, a, 0.035, 'triangle', 0.24, 0, 0.001);
          kum(a, 0.008, 0.2, 'highpass', 5000);
        }),
      f20: p => [0, 4, 7, 9].forEach((n, i) => ton(hz(n) * p, i * 0.055, 0.12, 'sine', 0.24)),
      f57: p => [0, 0.08, 0.16].forEach((a, i) => ton((330 + i * 90) * p, a, 0.05, 'sine', 0.4, (760 + i * 120) * p)),
      f4: tahta(135, 0.6),
      f5: p => [0, 1, 2, 3].forEach(i => ton((430 - i * 45) * p, i * 0.085, 0.055, 'square', 0.11, (330 - i * 40) * p)),
      /* eşyalar */
      i10: p => {
        metal(130, 0.4, 0.22)(p);
        ton(85 * p, 0, 0.2, 'sine', 0.45, 60);
      },
      i9: p => {
        metal(210, 0.25, 0.2)(p);
        tahta(170, 0.3)(p);
      },
      i64: p => [0, 1, 2, 3].forEach(i => ton((i % 2 ? 620 : 830) * p, i * 0.09, 0.075, 'square', 0.1)),
      t111: p => [0, 0.08, 0.16].forEach((a, i) => kum(a, 0.06, 0.45 - i * 0.1, 'lowpass', 1500 * p, 500)),
      t108: p => {
        ton(260 * p, 0, 0.09, 'triangle', 0.28, 900 * p);
        [0, 1, 2].forEach(i => ton(700 * p, 0.09 + i * 0.06, 0.05, 'triangle', 0.14 - i * 0.035, 520 * p));
      },
      f27: metal(980, 0.28),
      t106: tahta(320),
      t145: p => {
        [0, 0.07].forEach(a => kum(a, 0.05, 0.4, 'bandpass', 1300 * p, 700));
        [19, 24, 21].forEach((n, i) => can(hz(n) * p, 0.12 + i * 0.07, 0.22, 0.08));
      },
      /* yiyecekler */
      y14: lokma(1500),
      y43: lokma(3300),
      y92: lokma(900, 0.5),
      y105: p => {
        ton(700 * p, 0, 0.07, 'sine', 0.24, 1150 * p);
        ton(820 * p, 0.09, 0.09, 'sine', 0.24, 1350 * p);
      },
      /* ödüller */
      kutu: p => {
        tahta(240, 0.35)(1);
        ton(988 * p, 0.05, 0.06, 'square', 0.1);
        ton(1319 * p, 0.11, 0.15, 'square', 0.1);
      },
      elmas: () => {
        can(hz(19), 0, 0.3, 0.12);
        parilti(0.05, 7, 0.07);
      },
      sikke: p => {
        ton(988 * p, 0, 0.06, 'square', 0.1);
        ton(1319 * p, 0.06, 0.14, 'square', 0.1);
      },
    };
    const dokun = (a, k) => (SAHNE[a] || SAHNE.kutu)(Math.pow(2, PENTA[Math.min(k || 0, 7)] / 12));
    oyun.dokun = dokun;
    /* sade takımda aynı ses kısık ve yankısız çalar */
    let kuru = null;
    const dokunSade = (a, k) => {
      const eski = cik;
      if (!kuru) {
        kuru = c.createGain();
        kuru.gain.value = 0.2;
        kuru.connect(c.destination);
      }
      cik = kuru;
      try {
        dokun(a, k);
      } finally {
        cik = eski;
      }
    };
    return {
      atari: {
        tik: () => pul(hz(7), 0, 0.045, 0.24),
        dogru: s => {
          const k = PENTA[Math.min(s, 7)];
          gum(0, 0.4, 200);
          pul(hz(k + 7), 0.01, 0.07, 0.15);
          pul(hz(k + 12), 0.08, 0.24, 0.17);
          if (s === 2 || s === 4) [12, 16, 19, 24].forEach((n, i) => pul(hz(k + n), 0.24 + i * 0.05, 0.08, 0.12));
        },
        no: () => {
          ton(240, 0, 0.26, 'square', 0.2, 85);
          ton(120, 0, 0.26, 'triangle', 0.55, 50);
        },
        win: () => {
          [
            [0, 0, 0.09],
            [0, 0.1, 0.09],
            [0, 0.2, 0.09],
            [4, 0.3, 0.16],
            [7, 0.47, 0.16],
            [12, 0.64, 0.6],
          ].forEach(([n, a, d]) => {
            gum(a, n === 12 ? 0.5 : 0.28);
            pul(hz(n), a, d, 0.15);
            pul(hz(n - 5), a, d, 0.09);
          });
          [16, 19].forEach(n => pul(hz(n), 0.64, 0.55, 0.08));
        },
        seviye: () => {
          ton(110, 0, 0.5, 'sawtooth', 0.12, 40);
          kum(0, 0.55, 0.4, 'lowpass', 2600, 120);
          gum(0, 0.7, 220);
          [
            [0, 0.5],
            [0, 0.62],
            [0, 0.74],
            [5, 0.86],
            [9, 1.1],
            [7, 1.34],
            [12, 1.6],
          ].forEach(([n, a], i) => {
            const d = i === 6 ? 0.8 : i < 3 ? 0.09 : 0.2;
            gum(a, i === 6 ? 0.6 : 0.3);
            pul(hz(n), a, d, 0.15);
            pul(hz(n + 4), a, d, 0.08);
            pul(hz(n - 12), a, d, 0.1);
          });
          [12, 16, 19, 24, 28].forEach((n, i) => pul(hz(n), 1.75 + i * 0.05, 0.07, 0.08));
        },
        yildiz: i => {
          pul(hz([7, 12, 16][i]), 0, 0.06, 0.14);
          pul(hz([12, 16, 24][i]), 0.06, 0.2, 0.15);
        },
        ok: i => {
          pul(sc(i), 0, 0.05, 0.13);
          pul(sc(i) * 1.5, 0.05, 0.1, 0.13);
        },
        adim: () => {
          [0, 7, 12].forEach((n, i) => pul(hz(n), i * 0.09, i === 2 ? 0.28 : 0.07, 0.16));
          gum(0.18, 0.4);
        },
        ...oyun,
      },
      tok: {
        tik: () => {
          ton(420, 0, 0.05, 'sine', 0.55, 260);
          kum(0, 0.012, 0.25, 'lowpass', 1800);
        },
        dogru: s => {
          const k = PENTA[Math.min(s, 7)] - 5;
          gum(0, 0.45);
          mar(hz(k), 0.01);
          mar(hz(k + 7), 0.09, 0.55, 0.34);
          if (s === 2 || s === 4) [12, 16, 19].forEach((n, i) => mar(hz(k + n), 0.2 + i * 0.07, 0.4, 0.2));
        },
        no: () => {
          ton(150, 0, 0.16, 'sine', 0.4, 95);
          mar(hz(-17), 0.02, 0.22, 0.22);
          mar(hz(-18), 0.13, 0.28, 0.2);
        },
        win: () => {
          [
            [0, 0],
            [4, 0.11],
            [7, 0.22],
            [12, 0.36],
          ].forEach(([n, a], i) => {
            gum(a, i === 3 ? 0.55 : 0.28);
            mar(hz(n - 5), a, 0.6, 0.3);
          });
          [4, 7, 12].forEach(n => mar(hz(n - 5), 0.36, 0.9, 0.22));
          mar(hz(-17), 0.36, 1.1, 0.35);
        },
        seviye: () => {
          [0, 0.13, 0.26].forEach(a => {
            gum(a, 0.45);
            mar(hz(-5), a, 0.3, 0.3);
            mar(hz(-1), a, 0.3, 0.2);
          });
          [
            [0, 0.44],
            [5, 0.7],
            [7, 0.96],
          ].forEach(([n, a]) => {
            gum(a, 0.6, 190);
            [0, 4, 7, 12].forEach(k => mar(hz(n + k - 5), a, 1, 0.21));
            mar(hz(n - 17), a, 1, 0.34);
          });
          [12, 16, 19, 24].forEach((n, i) => mar(hz(n + 2), 1.2 + i * 0.07, 0.9, 0.2));
        },
        yildiz: i => {
          gum(0, 0.3);
          mar(hz([0, 4, 7][i] + 7), 0, 0.5, 0.32);
        },
        ok: i => mar(sc(i), 0, 0.3, 0.5),
        adim: () =>
          [0, 7, 12].forEach((n, i) => {
            gum(i * 0.1, 0.2 + i * 0.12);
            mar(hz(n - 5), i * 0.1, 0.45, 0.3);
          }),
        ...oyun,
      },
      parlak: {
        tik: () => {
          can(hz(19), 0, 0.09, 0.3);
          kum(0, 0.01, 0.15, 'highpass', 4000);
        },
        dogru: s => {
          const k = PENTA[Math.min(s, 7)];
          gum(0, 0.28, 140);
          [0, 4, 7, 12].forEach((n, i) => can(hz(k + n), i * 0.045, 0.3 + i * 0.15, 0.13 + i * 0.02));
          kum(0.1, 0.25, 0.03, 'highpass', 7000);
          if (s === 2 || s === 4) parilti(0.26, s === 4 ? 9 : 5, 0.07);
        },
        no: () => {
          can(hz(-10), 0, 0.2, 0.2);
          can(hz(-13), 0.12, 0.35, 0.2);
        },
        win: () => {
          [0, 4, 7, 12, 16, 19].forEach((n, i) => can(hz(n), i * 0.075, 0.5, 0.15));
          gum(0.46, 0.45);
          [0, 4, 7, 12, 24].forEach(n => can(hz(n), 0.46, 1.5, 0.11));
          kum(0.46, 0.7, 0.07, 'highpass', 5000);
          parilti(0.62, 8);
        },
        seviye: () => {
          kum(0, 0.45, 0.12, 'bandpass', 400, 5000);
          [0, 2, 4, 5, 7, 9, 11].forEach((n, i) => can(hz(n), i * 0.055, 0.25, 0.13));
          [
            [0, 0.44],
            [5, 0.74],
            [7, 1.0],
            [12, 1.3],
          ].forEach(([n, a], i) => {
            gum(a, i === 3 ? 0.6 : 0.4);
            [0, 4, 7, 12].forEach(k => can(hz(n + k - 12), a, i === 3 ? 1.8 : 0.7, 0.13));
            kum(a, i === 3 ? 0.9 : 0.25, 0.06, 'highpass', 5000);
          });
          parilti(1.45, 14, 0.06);
        },
        yildiz: i => {
          can(hz([12, 16, 19][i]), 0, 0.8, 0.2);
          parilti(0.05, 4, 0.05);
        },
        ok: i => can(sc(i), 0, 0.35, 0.34),
        adim: () => {
          [0, 7, 12, 19].forEach((n, i) => can(hz(n), i * 0.07, 0.5, 0.16));
          gum(0.21, 0.3);
        },
        ...oyun,
      },
      sade: {
        tik: () => duz(700, 0, 0.05, 'sine', 0.06),
        ok: i => uc(i),
        dogru: s => uc(4 + (s || 0)),
        no: () => duz(190, 0, 0.22, 'triangle', 0.13, 120),
        adim: () => dizi([0, 7, 12], 0.09, 0.3),
        win: () => dizi([0, 4, 7, 12, 16], 0.09, 0.35),
        seviye: () => dizi([0, 7, 12, 19, 24], 0.1, 0.5),
        yildiz: i => uc(5 + i * 3),
        para: () => {
          duz(988, 0, 0.07, 'square', 0.035);
          duz(1319, 0.07, 0.16, 'square', 0.035);
        },
        zipla: () => duz(300, 0, 0.12, 'square', 0.03, 560),
        vur: () => duz(220, 0, 0.18, 'sawtooth', 0.07, 70),
        dokun: dokunSade,
      },
    };
  }
  root.Sesler = { TAKIM: ['atari', 'tok', 'parlak', 'sade'], masa, kur };
})(typeof window !== 'undefined' ? window : globalThis);

;
/* game.js — ilerleme mantığı (XP, yıldız, seri, tekrar, koleksiyon), sesler, konfeti ve "Kendi oyunun" birleştiricisi.
   Mantık fonksiyonları saf: ilerleme nesnesi P'yi alır, P.g üzerinde çalışır. test_game.js bunları Node'da dener. */
(function (root) {
  'use strict';
  const GD = root.GD;

  /* ---------- gün ---------- */
  const pad2 = n => String(n).padStart(2, '0');
  const dstr = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const dnum = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
  const nstr = n => new Date(n * 864e5).toISOString().slice(0, 10);
  let fixed = null;
  const today = () => fixed || dstr(new Date());

  /* ---------- durum ---------- */
  const LS = () => root.LESSONS;
  const BASE = {
    t: 20,
    u: 25,
    e: 45,
    k: 30,
    s: 35,
    a: 45,
    b: 45,
    m: 30,
    n: 35,
    l: 35,
    d: 35,
    h: 30,
    g: 40,
    r: 45,
    o: 60,
  };
  const base = L => (L.boss ? 80 : L.bos ? (L.bos.ara ? 40 : 60) : L.extra ? 15 : BASE[L.ch] || 20);
  function hintsUsed(P, L) {
    const h = P.hints || {};
    if (h[L.id] > 0) return true;
    return (L.steps || []).some((_, i) => h[L.id + ':' + i] > 0);
  }
  /* P.g'yi hazırlar; eski sürümden gelen ilerlemeyi XP'ye çevirir. Kaydetmez. */
  function G(P) {
    if (!P.g) {
      const g = (P.g = {
        xp: 0,
        days: {},
        st: {},
        tries: {},
        sol: {},
        srs: {},
        zor: {},
        seen: {},
        ok: {},
        best: {},
        skin: {},
        daily: null,
        mute: false,
        tour: 0,
      });
      const t = dnum(today());
      LS().forEach((L, i) => {
        if (!P.done || !P.done[L.id]) return;
        const clean = !hintsUsed(P, L);
        g.st[L.id] = clean ? 3 : 1;
        g.xp += base(L) + (L.steps ? L.steps.length * 15 : 0) + (clean ? Math.round(base(L) / 2) : 0);
        if (!L.boss && root.QUIZ[L.id]) g.srs[L.id] = { b: 0, t: t + (i % 5) };
        const day = dstr(new Date(P.done[L.id]));
        if (/^\d{4}/.test(day)) g.days[day] = (g.days[day] || 0) + base(L);
      });
    }
    if (!P.g.v2) {
      /* yürüme adımı artık hazır geliyor: yarım kalmış derslerde adım numaraları bir kayar */
      P.g.v2 = 1;
      for (const id of ['zipla', 'duvar', 'hasar', 'ates', 'kamera', 'dusman', 'toplama']) {
        for (const k of ['step', 'xs']) if (P[k] && P[k][id]) P[k][id]--;
        for (let i = 0, h = P.hints || {}; i < 7; i++) {
          const a = h[id + ':' + (i + 1)];
          if (a) h[id + ':' + i] = a;
          else delete h[id + ':' + i];
        }
      }
    }
    return P.g;
  }
  const need = l => 40 * (l - 1) * l;
  function level(xp) {
    let l = 1;
    while (xp >= need(l + 1)) l++;
    return { l, from: need(l), to: need(l + 1), p: (xp - need(l)) / (need(l + 1) - need(l)) };
  }
  const RANKS = [
    [1, 'Çırak'],
    [3, 'Betikçi'],
    [5, 'Hata Avcısı'],
    [7, 'Mekanik Ustası'],
    [9, 'Bölüm Tasarımcısı'],
    [12, 'Oyun Mimarı'],
  ];
  const rank = l => RANKS.filter(r => r[0] <= l).pop()[1];
  function addXp(P, n) {
    const g = G(P),
      a = level(g.xp).l;
    g.xp += n;
    const d = today();
    g.days[d] = (g.days[d] || 0) + n;
    const b = level(g.xp).l;
    return { n, up: b > a ? b : 0 };
  }

  /* Seri: üst üste çalışılan günler. 7 günde bir kez tek günlük boşluk affedilir. Bugün henüz çalışılmadıysa seri bozulmaz. */
  function streak(days, now) {
    const t = dnum(now || today()),
      on = n => (days[nstr(n)] || 0) > 0;
    let n = 0,
      d = t,
      lastSkip = Infinity,
      pending = 0;
    if (!on(d)) d--;
    for (;;) {
      if (on(d)) {
        n++;
        pending = 0;
        d--;
        continue;
      }
      if (!n && d < t - 2) break;
      if (!pending && lastSkip - d >= 7 && on(d - 1)) {
        pending = 1;
        lastSkip = d;
        d--;
        continue;
      }
      break;
    }
    return { n, today: on(t), hak: !(lastSkip <= t && t - lastSkip < 7) };
  }

  /* ---------- ders bitirme ---------- */
  const BOX = [1, 3, 7, 21, 60];
  function finish(P, L) {
    const g = G(P),
      first = !P.done[L.id],
      items0 = unlocked(P).map(i => i.id),
      clean = !hintsUsed(P, L) && !g.sol[L.id],
      tries = g.tries[L.id] || 1;
    let xp = 0;
    const why = [];
    if (!L.extra && (first || LS().every(l => P.done[l.id]))) g.bitir = today();
    const add = (n, t) => {
      if (n > 0) {
        xp += n;
        why.push([t, n]);
      }
    };
    const old = g.st[L.id] || 0;
    let st = old | 1;
    if (clean) st |= 2;
    /* üçüncü yıldız: boss ve boş sayfada plan yazmak, ara görevde ipucusuz çözmek. Çalıştırma sayısına bakılmaz, çok denemek iyidir. */
    const planli = ((P.plan || {})[L.id] || '').split('\n').filter(x => x.trim()).length > 1;
    if (L.bos && L.bos.ara ? clean : (L.boss || L.bos) && planli) st |= 4;
    if (first) {
      add(
        g.sol[L.id] ? Math.round(base(L) / 2) : base(L),
        L.boss ? 'Boss yenildi' : L.zor ? 'Zor hâl tamam' : 'Ders tamam',
      );
      if (tries === 1 && clean && !L.steps) add(Math.round(base(L) / 4), 'İlk denemede');
    }
    if (!L.extra) {
      if (st & 2 && !(old & 2)) add(Math.round(base(L) / 2), 'İpucusuz');
      if (L.plan && st & 4 && !(old & 4)) add(L.boss ? 20 : 15, 'Planını yazdın');
      g.st[L.id] = st;
    }
    P.done[L.id] = P.done[L.id] || Date.now();
    if (first && !L.boss && !L.extra && root.QUIZ[L.id]) {
      const n = (L.steps || [0]).length,
        b = clean && tries <= n + 2 ? 1 : 0;
      g.srs[L.id] = { b, t: dnum(today()) + BOX[b] };
      if (!clean || tries > n * 2 + 3) g.zor[L.id] = (g.zor[L.id] || 0) + 1;
    }
    const r = xp ? addXp(P, xp) : { n: 0, up: 0 };
    return {
      first,
      xp,
      why,
      up: r.up,
      st: g.st[L.id] || 0,
      yeni: L.extra ? [] : unlocked(P).filter(i => !items0.includes(i.id)),
    };
  }
  const stars = (P, id) => {
    const m = G(P).st[id] || 0;
    return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
  };
  /* Bir konunun sorusu: ilk soru dersin kendisinde, gerisi QUIZEK'te. Her cevaptan sonra sıradakine geçilir, hepsi bitince başa döner. */
  /* s: kavram sorusu, concepts.js'ten */
  const cesit = (id, tp) =>
    tp === 's' ? [root.KAVRAM[id].soru] : [root.QUIZ[id][tp], ...(((root.QUIZEK || {})[id] || {})[tp] || [])];
  const soru = (P, id, tp) => {
    const c = cesit(id, tp),
      i = (((G(P).cs || {})[id + tp] || 0) + (tp === 'k' && c.length > 1 ? 1 : 0)) % c.length;
    /* k: ilki bonus görevin sorusu */ return { q: c[i], i, n: c.length };
  };
  const ilerlet = (P, id, tp) => {
    const g = G(P);
    g.cs = g.cs || {};
    g.cs[id + tp] = (g.cs[id + tp] || 0) + 1;
  };
  function bonus(P, id) {
    const g = G(P),
      n = (g.st[id] || 0) & 4 ? 0 : 15;
    g.st[id] = (g.st[id] || 0) | 4;
    return n ? Object.assign(addXp(P, n), { first: true }) : { n: 0, up: 0 };
  }

  /* ---------- tekrar ve günlük görev ---------- */
  const pool = P => LS().filter(l => !l.boss && P.done[l.id] && root.QUIZ[l.id]);
  const due = P => {
    const g = G(P),
      t = dnum(today());
    return pool(P)
      .filter(l => g.srs[l.id] && g.srs[l.id].t <= t)
      .sort((a, b) => g.srs[a.id].t - g.srs[b.id].t);
  };
  /* Bir konu sorusu cevaplandı. first: ilk denemede doğru mu, zorla: üç ya da daha çok yanlış denemeden sonra çözüldü (puan kesilmez).
   srs[konu] = { b: kaçıncı aralık, t: sıradaki gün, c: cevap anı, e: konu ne kadar zorladı (0-3, aralığı kısaltır),
     n: üst üste temiz cevap, z: e'nin, y: b'nin yanlış yüzünden en son değiştiği gün (günde bir kez), m: yanlış yapılan soru türü }
   Yanlışta konu ertesi gün gelir ve iki aralık geri gider ("Yeni durum" sorusunda bir). Zamanı gelmeden verilen doğru cevap bir şeyi değiştirmez. */
  const ara = s => Math.max(1, Math.round(BOX[Math.min(s.b, 4)] * [1, 0.8, 0.6, 0.45][s.e || 0]));
  function answer(P, id, type, first, zorla) {
    const g = G(P),
      s = g.srs[id],
      t = dnum(today()),
      geldi = s && s.t <= t;
    g.seen[id + type] = t;
    ilerlet(P, id, type);
    if (!first) g.zor[id] = (g.zor[id] || 0) + 1;
    if (!s || (first && !geldi)) return;
    s.c = Date.now();
    if (first && !zorla) {
      s.b = Math.min(4, s.b + 1);
      s.n = (s.n || 0) + 1;
      delete s.m;
      if (g.zor[id]) g.zor[id]--;
      if (s.n >= 2) {
        s.n = 0;
        if (s.e) s.e--;
      }
      s.t = t + ara(s);
      return;
    }
    s.n = 0;
    if (s.z !== t) {
      s.z = t;
      s.e = Math.min(3, (s.e || 0) + 1);
    }
    if (first) {
      s.t = t + Math.min(3, ara(s));
      return;
    }
    if (s.y !== t) {
      s.y = t;
      s.b = Math.max(0, s.b - (type === 'y' ? 1 : 2));
    }
    s.m = type;
    s.t = t + 1;
  }
  /* Tekrarda sıradaki soru türü: yanlış yapılan tür başka bir sorusu varsa yine gelir, yoksa soruları en az görülmüş tür.
   Konu bir haftadır biliniyorsa yeni türler de sırayla katılır: y (Yeni durum), b (Kodu boz), d (Bul ve düzelt). d telefonda uzun sürer, duzeltYok ile atlanır. */
  function tur(P, id, duzeltYok) {
    const g = G(P),
      cs = g.cs || {},
      s = g.srs[id] || {},
      YENI = { y: 'YENIDURUM', b: 'BOZ', d: 'DUZELT' },
      soruSay = x => (YENI[x] || x === 's' ? 1 : cesit(id, x).length);
    if (s.m && !YENI[s.m] && soruSay(s.m) > 1) return s.m;
    const T = [...(s.b >= 2 ? 'ybd' : ''), ...((root.KAVRAM || {})[id] ? 'schk' : 'chk')].filter(
      x => !YENI[x] || ((root[YENI[x]] || {})[id] && !(x === 'd' && duzeltYok)),
    );
    const kac = x => (cs[id + x] || 0) / soruSay(x);
    return T.sort((a, b) => kac(a) - kac(b))[0];
  }
  function daily(P) {
    const g = G(P),
      d = today();
    if (g.daily && g.daily.d === d) return g.daily;
    const ls = pool(P);
    if (!ls.length) return null;
    const dd = due(P).map(l => l.id),
      used = new Set();
    const h = s => {
      let x = 7;
      for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
      return x % 997;
    };
    const q = ['h', 'c', 'k'].map(tp => {
      const r = ls
        .slice()
        .sort(
          (a, b) =>
            used.has(a.id) - used.has(b.id) ||
            dd.includes(b.id) - dd.includes(a.id) ||
            (g.seen[a.id + tp] || 0) - (g.seen[b.id + tp] || 0) ||
            h(d + a.id) - h(d + b.id),
        )[0];
      used.add(r.id);
      return [tp, r.id];
    });
    return (g.daily = { d, q, ok: [] });
  }
  function dailyDone(P, i) {
    const g = G(P),
      D = g.daily;
    if (!D || D.ok.includes(i)) return null;
    D.ok.push(i);
    return D.ok.length === 3 ? addXp(P, 20) : null;
  }

  /* ---------- koleksiyon ---------- */
  const D = id => P => !!P.done[id];
  const ITEMS = [
    { id: 'kirmizi', slot: 'renk', ad: 'Yeşil', nasil: 'Başlangıç', c: ['#2fb183', '#1c7a56'], k: ['c', 0, 1] },
    {
      id: 'mavi',
      slot: 'renk',
      ad: 'Mavi',
      nasil: "Koca Slime'ı yen",
      ok: D('boss-t'),
      c: ['#3fc0f0', '#1987b8'],
      k: ['c', 2, 1],
    },
    {
      id: 'yesil',
      slot: 'renk',
      ad: 'Pembe',
      nasil: "Sandık Canavarı'nı yen",
      ok: D('boss-k'),
      c: ['#ffb3c4', '#e0728c'],
      k: ['c', 4, 1],
    },
    {
      id: 'efsane',
      slot: 'renk',
      ad: 'Sarı',
      nasil: "Oyunum'daki bir sandıktan efsane çıkar",
      ok: P => G(P).efsane > 0,
      c: ['#ffc93c', '#d99a0b'],
      k: ['c', 6, 1],
    },
    {
      id: 'mor',
      slot: 'renk',
      ad: 'Bej',
      nasil: "Labirent Golemi'ni yen",
      ok: D('boss-a'),
      c: ['#eac9a0', '#b98a58'],
      k: ['c', 9, 1],
    },
    {
      id: 'kanat',
      slot: 'renk',
      ad: 'Hayalet',
      nasil: 'Zıplama dersini bitir',
      ok: D('zipla'),
      c: ['#dfe5f0', '#a9b2c8'],
      k: ['d', 121, 0, 1],
    },
    {
      id: 'pelerin',
      slot: 'renk',
      ad: 'Büyücü',
      nasil: 'Duvar zıplaması dersini bitir',
      ok: D('duvar'),
      c: ['#a85bb8', '#73357f'],
      k: ['d', 84, 0, 1],
    },
    {
      id: 'migfer',
      slot: 'renk',
      ad: 'Şövalye',
      nasil: 'Hasar dersini bitir',
      ok: D('hasar'),
      c: ['#a9b2c8', '#6d7896'],
      k: ['d', 96, 0, 1],
    },
    {
      id: 'boynuz',
      slot: 'renk',
      ad: 'Viking',
      nasil: "Çelik Muhafız'ı yen",
      ok: D('boss-m'),
      c: ['#d8dbe6', '#c77b4a'],
      k: ['d', 87, 0, 1],
    },
    {
      id: 'tac',
      slot: 'renk',
      ad: 'Prenses',
      nasil: "Mağara Kaçışı'nı bitir",
      ok: D('final'),
      c: ['#c77b4a', '#a85bb8'],
      k: ['d', 99, 0, 1],
    },
    { id: 'izyok', slot: 'iz', ad: 'İz yok', nasil: 'Başlangıç' },
    { id: 'toz', slot: 'iz', ad: 'Yıldız tozu', nasil: 'Yürüme dersini bitir', ok: D('yuru') },
    { id: 'simsek', slot: 'iz', ad: 'Şimşek izi', nasil: 'Dash dersini bitir', ok: D('dash') },
    { id: 'isik', slot: 'mermi', ad: 'Çark', nasil: 'Başlangıç' },
    { id: 'alev', slot: 'mermi', ad: 'Testere', nasil: 'Mermi dersini bitir', ok: D('ates') },
    { id: 'altin', slot: 'para', ad: 'Altın', nasil: 'Başlangıç' },
    { id: 'elmas', slot: 'para', ad: 'Elmas', nasil: 'Toplama dersini bitir', ok: D('toplama') },
    { id: 'slime', slot: 'dusman', ad: 'Slime', nasil: 'Başlangıç' },
    { id: 'yarasa', slot: 'dusman', ad: 'Yarasa', nasil: 'Düşman dersini bitir', ok: D('dusman') },
    { id: 'gunduz', slot: 'tema', ad: 'Gündüz', nasil: 'Başlangıç' },
    { id: 'gece', slot: 'tema', ad: 'Gece', nasil: 'Kamera dersini bitir', ok: D('kamera') },
    { id: 'magara', slot: 'tema', ad: 'Mağara', nasil: 'Zindan dersini bitir', ok: D('zindan') },
    { id: 'col', slot: 'tema', ad: 'Çöl', nasil: '7 günlük seri yap', ok: P => !!G(P).seri7 },
  ];
  const SLOTS = { renk: 'Karakter', iz: 'İz', mermi: 'Mermi', para: 'Para', dusman: 'Düşman', tema: 'Tema' };
  function unlocked(P) {
    const g = G(P);
    if (!g.seri7 && streak(g.days).n >= 7) g.seri7 = 1;
    return ITEMS.filter(i => !i.ok || i.ok(P));
  }
  function skin(P) {
    const g = G(P),
      un = unlocked(P),
      o = {};
    for (const s in SLOTS) o[s] = un.find(i => i.slot === s && i.id === g.skin[s]) || ITEMS.find(i => i.slot === s);
    return o;
  }

  /* ---------- bulut ile birleştirme: yeni olan temel alınır, kazanılmış hiçbir şey kaybolmaz ---------- */
  /* A/B denemeleri. acik[ders]: saklanan A ({ s: kod ya da null, t }), kayit: biten denemeler. XP vermez, yıldızı ve tekrarı etkilemez. */
  const DENEY_TAVAN = 60;
  const deney = P => {
    const d = (P.deney = P.deney || {});
    d.acik = d.acik || {};
    d.kayit = d.kayit || [];
    return d;
  };
  const deneyA = (P, id, s) => {
    const d = deney(P);
    if (s !== undefined) d.acik[id] = { s, t: Date.now() };
    return (d.acik[id] || {}).s || null;
  };
  function deneyYaz(P, k) {
    const d = deney(P),
      t = Date.now(),
      r = Object.assign({ id: t.toString(36) + Math.random().toString(36).slice(2, 6), t, u: t }, k);
    d.kayit.push(r);
    d.kayit = d.kayit.slice(-DENEY_TAVAN);
    return r;
  }
  function deneyNot(P, id, not) {
    const r = deney(P).kayit.find(x => x.id === id);
    if (r) {
      r.not = not;
      r.u = Date.now();
    }
  }
  function deneyBirles(a, b) {
    a = a || {};
    b = b || {};
    const acik = Object.assign({}, a.acik),
      m = new Map();
    for (const k in b.acik || {}) if (!acik[k] || b.acik[k].t > acik[k].t) acik[k] = b.acik[k];
    for (const r of [...(a.kayit || []), ...(b.kayit || [])]) if (!m.has(r.id) || r.u > m.get(r.id).u) m.set(r.id, r);
    return { acik, kayit: [...m.values()].sort((x, y) => x.t - y.t).slice(-DENEY_TAVAN) };
  }
  /* Dışarıdan gelen kaydı (yedek, bulut, bu cihaz) alan alan süzer: biçimi bozuk olan atılır, kalanı durur. Bilinmeyen alana dokunulmaz ama metni HTML'e girmez. */
  const sayi = x => typeof x === 'number' && Math.abs(x) <= 8.64e15,
    /* tarih olarak da geçerli en büyük sayı */ tam = (x, en) => Number.isInteger(x) && x >= 0 && x <= en,
    metin = x => typeof x === 'string',
    nesne = x => !!x && typeof x === 'object' && !Array.isArray(x),
    sayili = x => nesne(x) && Object.values(x).every(v => v === null || typeof v === 'boolean' || sayi(v));
  const EKSTRA = x =>
    nesne(x) &&
    /^[\w-]+$/.test(x.id) &&
    /^[\w-]+$/.test(x.parent) &&
    ['title', 'gorevText', 'starter', 'cozum'].every(k => metin(x[k])) &&
    Array.isArray(x.tests) &&
    x.tests.length > 0 &&
    x.tests.every(t => nesne(t) && metin(t.eq) && (metin(t.ex) || metin(t.run))) &&
    Array.isArray(x.hints) &&
    x.hints.every(metin) &&
    LS().some(l => l.id === x.parent);
  /* Yedekteki alıştırma yalnızca bilinen alanlarıyla alınır. Geri kalanı (zor, gorev, steps, konu...) derslerde HTML olarak basılıyor, dışarıdan gelmemeli. */
  const ekstraAl = x => ({
    id: x.id,
    parent: x.parent,
    ch: LS().find(l => l.id === x.parent).ch,
    extra: true,
    title: x.title,
    gorevText: x.gorevText,
    starter: x.starter,
    cozum: x.cozum,
    tests: x.tests.map(t => (metin(t.run) ? { run: t.run, eq: t.eq } : { ex: t.ex, eq: t.eq })),
    hints: x.hints.slice(),
    ozetText: String(x.ozetText || ''),
  });
  const ALAN = {
    done: sayi,
    code: metin,
    hints: x => tam(x, 50),
    step: x => tam(x, 50),
    xs: x => tam(x, 50),
    yine: sayi,
    bil: sayi,
    nas: x => tam(x, 50) && x > 0,
    bas: sayi,
    geri: x => nesne(x) && tam(x.a, 50) && tam(x.s, 50) && tam(x.y, 1),
    eski: metin,
    plan: metin,
    kiyas: sayili,
    bedel: sayili,
    dosya: sayili,
    proje: x => Array.isArray(x) && x.length === 2 && x.every(sayi),
    extra: a => Array.isArray(a) && a.every(EKSTRA),
  };
  const ALANG = {
    days: x => sayi(x) && x >= 0 && x <= 1e6,
    st: sayi,
    tries: sayi,
    sol: sayi,
    zor: sayi,
    seen: sayi,
    best: sayi,
    cs: sayi,
    pr: sayi,
    rek: sayi,
    kapali: sayi,
    ok: metin,
    skin: metin,
    srs: x => nesne(x) && tam(x.b, 4) && tam(x.t, 1e5) && (x.c === undefined || sayi(x.c)),
    iz: x => nesne(x) && sayi(x.t) && metin(x.s),
  };
  function suz(o, alan, sart) {
    for (const k in alan) {
      if (o[k] === undefined) continue;
      if (!nesne(o[k])) {
        delete o[k];
        continue;
      }
      for (const id of Object.keys(o[k])) if (!/^[^<>"'&]*$/.test(id) || !alan[k](o[k][id])) delete o[k][id];
    }
    for (const k of sart) if (!o[k]) o[k] = {};
  }
  function temizle(P) {
    if (!nesne(P)) return null;
    if (root.dersTasi) root.dersTasi(P);
    for (const id of Object.keys(nesne(P.extra) ? P.extra : {}))
      if (Array.isArray(P.extra[id])) P.extra[id] = P.extra[id].filter(EKSTRA).map(ekstraAl);
    suz(P, ALAN, ['done', 'code', 'hints', 'extra', 'step']);
    if (!sayi(P.t)) P.t = 0;
    if (!metin(P.last)) P.last = null;
    if (P.sifir !== undefined && !(sayi(P.sifir) && P.sifir > 0)) delete P.sifir;
    if (P.oda && !(nesne(P.oda) && metin(P.oda.s) && sayi(P.oda.t))) delete P.oda;
    if (P.soz && !(nesne(P.soz) && metin(P.soz.s) && sayi(P.soz.t))) delete P.soz;
    if (P.deney !== undefined) {
      if (!nesne(P.deney)) delete P.deney;
      else {
        const d = P.deney;
        if (!nesne(d.acik)) d.acik = {};
        for (const k of Object.keys(d.acik))
          if (!nesne(d.acik[k]) || !sayi(d.acik[k].t) || !(d.acik[k].s === null || metin(d.acik[k].s)))
            delete d.acik[k];
        d.kayit = (Array.isArray(d.kayit) ? d.kayit : []).filter(
          r =>
            nesne(r) &&
            /^[\w-]+$/.test(r.id) &&
            metin(r.ders) &&
            sayi(r.t) &&
            sayi(r.u) &&
            ['tuttu', 'kac'].every(k => r[k] === undefined || sayi(r[k])) &&
            ['ne', 'not'].every(k => r[k] === undefined || metin(r[k])),
        );
      }
    }
    if (P.g !== undefined) {
      if (!nesne(P.g)) delete P.g;
      else {
        const g = P.g;
        suz(g, ALANG, ['days', 'st', 'tries', 'sol', 'srs', 'zor', 'seen', 'ok', 'best', 'skin']);
        for (const s of Object.values(g.srs))
          for (const [k, ok] of [
            ['e', x => tam(x, 3)],
            ['n', x => tam(x, 1)],
            ['z', x => tam(x, 1e5)],
            ['y', x => tam(x, 1e5)],
            ['m', x => 'schkybd'.includes(x) && x.length === 1],
          ])
            if (s[k] !== undefined && !((k !== 'm' || metin(s[k])) && ok(s[k]))) delete s[k];
        /* 27 Aralık 2026'ya kadar 60 günlük aralığa geçen konunun kaydı açılışta siliniyordu. Kaydı olmayan biten konu, dersin bitişinden 91 gün sonra (1 + 3 + 7 + 21 + 60 günde bir) sorulur. */
        for (const l of pool(P))
          if (!g.srs[l.id]) {
            const t = dnum(dstr(new Date(P.done[l.id]))) + 91;
            g.srs[l.id] = { b: 3, t: tam(t, 1e5) ? t : dnum(today()) };
          }
        for (const d of Object.keys(g.days)) if (!/^\d{4}-\d\d-\d\d$/.test(d)) delete g.days[d];
        if (!sayi(g.xp) || g.xp < 0 || g.xp > 1e7) g.xp = Object.values(g.days).reduce((a, b) => a + b, 0);
        const D = g.daily;
        if (
          D &&
          !(
            nesne(D) &&
            metin(D.d) &&
            Array.isArray(D.ok) &&
            D.ok.every(sayi) &&
            Array.isArray(D.q) &&
            D.q.length === 3 &&
            D.q.every(q => Array.isArray(q) && ['h', 'c', 'k'].includes(q[0]) && root.QUIZ[q[1]])
          )
        )
          g.daily = null;
        for (const k of ['efsane', 'sandik', 'tour', 'zorSoz']) if (g[k] !== undefined && !sayi(g[k])) delete g[k];
        for (const k of ['ses', 'efekt', 'sandikac', 'tek']) if (g[k] !== undefined && !metin(g[k])) delete g[k];
        if (g.titre !== undefined && g.titre !== 0) delete g.titre;
      }
    }
    return P;
  }
  /* yalnız ötekinde biten derslerin XP'si: iki cihazda ayrı dersler bittiyse toplam eksik kalmasın */
  function eksikXp(P, o) {
    return LS().reduce((n, L) => {
      if (!o.done[L.id] || P.done[L.id]) return n;
      const s = (o.g && o.g.st[L.id]) || 0,
        c = !!(o.g && o.g.sol[L.id]);
      return (
        n +
        (c ? Math.round(base(L) / 2) : base(L)) +
        (L.steps ? (L.steps.length - 1) * 15 : 0) +
        (s & 2 ? Math.round(base(L) / 2) + (!L.steps && (o.g.tries[L.id] || 1) === 1 ? Math.round(base(L) / 4) : 0) : 0)
      );
    }, 0);
  }
  /* sekme: aynı cihazdaki iki sekme birleşiyor, kod farkı "Önceki kodum"a yazılmaz */
  function merge(a, b, aNewer, sekme) {
    const x = JSON.parse(JSON.stringify(aNewer ? a : b)),
      y = JSON.parse(JSON.stringify(aNewer ? b : a));
    const ek = a.g && b.g ? [eksikXp(a, b), eksikXp(b, a)] : [0, 0],
      xp = !a.g || !b.g ? 0 : ek[0] && ek[1] ? Math.max(a.g.xp + ek[0], b.g.xp + ek[1]) : Math.max(a.g.xp, b.g.xp);
    /* bas: dersin en son sıfırlandığı an (':i' ipuçlarıyla birlikte). Sıfırlamadan habersiz kayıt eski adımı ve ipuçlarını geri getirmesin. */
    for (const [yeni, eski] of [
      [x, y],
      [y, x],
    ])
      for (const k in yeni.bas || {})
        if (yeni.bas[k] > ((eski.bas || {})[k] || 0)) {
          const id = k.replace(/:i$/, '');
          if (id === k) {
            delete (eski.step || {})[id];
            continue;
          }
          for (const i of Object.keys(eski.hints || {})) if (i === id || i.startsWith(id + ':')) delete eski.hints[i];
          if (eski.g) for (const o of [eski.g.tries, eski.g.sol]) if (o) delete o[id];
        }
    if (x.bas || y.bas) {
      x.bas = Object.assign({}, x.bas);
      for (const k in y.bas || {}) x.bas[k] = Math.max(x.bas[k] || 0, y.bas[k]);
    }
    for (const k of ['done', 'code', 'hints', 'extra', 'step', 'plan', 'bil', 'kiyas', 'bedel', 'dosya', 'eski'])
      if (x[k] || y[k]) x[k] = Object.assign({}, y[k], x[k]);
    /* aynı dersin iki farklı kodu: yenisi editöre, ötekisi "Önceki kodum"a */
    if (!sekme)
      for (const id in y.code || {})
        if (x.code[id] !== y.code[id] && !(x.eski || {})[id]) {
          const L = LS().find(l => l.id === id);
          if (L && y.code[id].trim() !== (L.starter || '').trim()) (x.eski = x.eski || {})[id] = y.code[id];
        }
    for (const id in y.extra || {}) {
      const v = new Set(x.extra[id].map(e => e.id));
      x.extra[id] = y.extra[id]
        .filter(e => !v.has(e.id))
        .concat(x.extra[id])
        .sort((p, q) => (parseInt(p.id.slice(1), 36) || 0) - (parseInt(q.id.slice(1), 36) || 0))
        .slice(-8);
    }
    for (const id in y.step || {}) x.step[id] = Math.max(x.step[id] || 0, y.step[id]);
    if (x.proje || y.proje) {
      x.proje = Object.assign({}, x.proje);
      for (const k in y.proje || {}) if (!x.proje[k] || y.proje[k][1] > x.proje[k][1]) x.proje[k] = y.proje[k];
    }
    x.xs = Object.assign({}, y.xs, x.xs);
    for (const id in y.xs || {}) x.xs[id] = Math.max(x.xs[id] || 0, y.xs[id]);
    if (y.oda && (!x.oda || y.oda.t > x.oda.t)) x.oda = y.oda;
    if (y.soz && (!x.soz || y.soz.t > x.soz.t)) x.soz = y.soz;
    if (x.deney || y.deney) x.deney = deneyBirles(x.deney, y.deney);
    if (y.g && !x.g) x.g = y.g;
    else if (y.g && x.g) {
      const g = x.g,
        h = y.g;
      g.xp = xp;
      for (const d in h.days) g.days[d] = Math.max(g.days[d] || 0, h.days[d]);
      for (const id in h.st) g.st[id] = (g.st[id] || 0) | h.st[id];
      for (const k in h.pr || {}) {
        g.pr = g.pr || {};
        g.pr[k] = (g.pr[k] || 0) | h.pr[k];
      }
      for (const k in h.cs || {}) {
        g.cs = g.cs || {};
        g.cs[k] = Math.max(g.cs[k] || 0, h.cs[k]);
      }
      for (const k of ['tries', 'sol', 'zor', 'seen', 'ok', 'skin']) g[k] = Object.assign({}, h[k], g[k]);
      /* tekrar zamanı: son cevaplanan kazanır (c: cevap anı) */
      for (const id in h.srs)
        if (
          !g.srs[id] ||
          (h.srs[id].c || 0) - (g.srs[id].c || 0) > 0 ||
          ((h.srs[id].c || 0) === (g.srs[id].c || 0) && h.srs[id].t > g.srs[id].t)
        )
          g.srs[id] = h.srs[id];
      for (const k in h.best) g.best[k] = g.best[k] ? Math.min(g.best[k], h.best[k]) : h.best[k];
      /* Oyunum: açık/kapalı seçimleri yeni olandan, rekorlar iyi olandan */
      if (g.kapali || h.kapali) g.kapali = Object.assign({}, h.kapali, g.kapali);
      for (const k in h.iz || {}) {
        g.iz = g.iz || {};
        if (!g.iz[k] || h.iz[k].t < g.iz[k].t) g.iz[k] = h.iz[k];
      }
      for (const k in h.rek || {}) {
        g.rek = g.rek || {};
        g.rek[k] = Math.max(g.rek[k] || 0, h.rek[k]);
      }
      for (const k of ['efsane', 'sandik']) if (h[k]) g[k] = Math.max(g[k] || 0, h[k]);
      g.tour = g.tour || h.tour;
      if (h.zorSoz) g.zorSoz = 1;
      g.seri7 = g.seri7 || h.seri7;
      if (
        h.daily &&
        (!g.daily || h.daily.d > g.daily.d || (h.daily.d === g.daily.d && h.daily.ok.length > g.daily.ok.length))
      )
        g.daily = h.daily;
    }
    x.t = Math.max(a.t || 0, b.t || 0);
    if (a.sifir || b.sifir) x.sifir = Math.max(a.sifir || 0, b.sifir || 0);
    return x;
  }
  /* Ayarlar'daki "İlerlemeyi sıfırla": boş bir kayıt verir, yalnızca ayarlar kalır.
     sifir: sıfırlama anı. Sıfırlamadan habersiz bir sekme eski ilerlemeyi geri getirmesin. */
  function sifirla(P, simdi) {
    const y = { v: 1, done: {}, code: {}, hints: {}, extra: {}, step: {}, last: null, t: simdi, sifir: simdi },
      g = G(P),
      h = G(y);
    if (P.ad) y.ad = P.ad;
    for (const k of ['mute', 'ses', 'efekt', 'titre', 'tour']) if (g[k] !== undefined) h[k] = g[k];
    return y;
  }
  /* Kendiliğinden birleşen iki kayıttan biri daha sonra sıfırlandıysa yalnızca o geçerlidir, değilse null */
  const sifirli = (a, b) => ((a.sifir || 0) === (b.sifir || 0) ? null : (a.sifir || 0) > (b.sifir || 0) ? a : b);

  /* ---------- Kendi oyunun: ayrı derslerde yazılmış betikleri tek karakterde çalıştırır ----------
   Her betik kendi Sim'inde aynı durumdan bir kare ilerler; o karede kontrol kimdeyse (geri tepme > dash > duvar > zıplama)
   onun sonucu karaktere yazılır. */
  const val = (s, n) => {
    const v = s && s.has(n) ? s.get(n) : null;
    return typeof v === 'number' || v instanceof GD.F ? GD.num(v) : 0;
  };
  const OWN = {
    health: 'hasar',
    MAX_HEALTH: 'hasar',
    invincible: 'hasar',
    take_damage: 'hasar',
    bullets: 'ates',
    bullet_hit: 'ates',
    facing: 'ates',
    update_enemy: 'dusman',
    coin_collected: 'toplama',
    score: 'toplama',
    combo: 'toplama',
    update_camera: 'kamera',
    SPEED: 'zipla',
  };
  const CEKIRDEK = ['zipla', 'dash', 'duvar', 'toplama', 'hasar', 'ates', 'dusman', 'kamera'];
  /* Oyuna bir şey ekleyen her ders ve eklediği şey. Anahtar sırası ders sırasıdır; listeler ve kazanma ekranı buradan okur. */
  const EKLER = {
    zipla: 'Oyunum: Çayır bölümü artık senin kodunla çalışıyor.',
    dash: 'Oyunum: dash ve Uçurum bölümü.',
    duvar: 'Oyunum: duvar zıplaması ve Kule bölümü.',
    toplama: 'Oyunum: puan ve kombo.',
    hasar: 'Oyunum: can ve Dikenli Geçit bölümü.',
    ates: 'Oyunum: ateş etme.',
    dusman: 'Oyunum: devriye gezip kovalayan düşmanlar ve Av bölümü.',
    kamera: 'Oyunum: takip kamerası. Bütün mekanikler tamamsa Büyük Kaçış da açılır.',
    ziphis: 'Zıplama, seçtiğin yükseklik ve süreyle hesaplanır.',
    esneme: 'Karakter zıplarken uzar, inince ezilir.',
    vurus: 'Mermi isabet edince oyun kısacık donar.',
    travma: 'Hasarda ve sert inişte ekran sarsılır.',
    butce: 'Efektler bir bütçeden dağıtılır, üst üste binmez.',
    kaynak: 'Yeni düşmanlar: üç canlı Taş ve Elit Slime.',
    'boss-s': 'Hız iksirleri.',
    sahneuret: 'Av ve Büyük Kaçış bölümlerinde slime yuvası.',
    arayuz: 'Can çubuğu ve duraklatma menüsü.',
    'boss-g': 'Altın Koşusu bölümü: süre bitmeden bütün altınları topla.',
    bfs: 'Av ve Büyük Kaçış bölümlerinde yol bulup kovalayan bir gölge.',
    astar: 'Fenerler. Gölge ışığın çevresinden dolaşır.',
    zindan: 'Mağara bölümü. Harita her seferinde yeniden üretilir.',
    koni: 'Düşmanlar sadece baktıkları yeri görür.',
    ganimet: 'Bölümlerde sandıklar.',
    komut: '"Geri al" düğmesi: son güvenli yere dönersin, deneme başına üç hak.',
    kayit: 'En iyi turunla yarışan bir hayalet.',
    dalga: 'Arena bölümü: dalga dalga düşman.',
    'boss-r': 'Zor mod ve süre tablosu: tek can, hızlı düşmanlar.',
    final: "Çizdiğin seviye Oyunum'da bir bölüm olur.",
  };
  const MODS = Object.keys(EKLER);
  /* Zıplama dersine kadar Oyunum'da oynanan sahne: karakter bu derslerden en son bitirilenin koduyla oynar */
  const ILK = {
    uyandir: 'Oyunum: karakterin ilk sahnede yürüyor.',
    paralar: 'Oyunum: paralar puan veriyor.',
    yerde: 'Oyunum: karakterin zıplıyor.',
    firlat: 'Oyunum: para alınca havaya fırlıyorsun.',
  };
  /* Oyun hissi dersleri; bölüm açmayan, listeden kapatılabilen her şey KAPANIR'da */
  const HIS = ['ziphis', 'esneme', 'vurus', 'travma', 'butce'];
  const KAPANIR = [
    ...HIS,
    'kaynak',
    'boss-s',
    'sahneuret',
    'arayuz',
    'bfs',
    'astar',
    'koni',
    'ganimet',
    'komut',
    'kayit',
  ];
  class Koca {
    /* o: { bolum: LEVELS'teki kayıt, zor, bos, kat }. o yoksa yalnızca karakter kurulur, bölüm ekleri kurulmaz. */
    constructor(src, rows, o) {
      this.m = {};
      for (const k of CEKIRDEK)
        if (src[k]) {
          try {
            this.m[k] = new GD.Sim(src[k], { level: rows });
          } catch (e) {
            e.message = '[' + k + '] ' + e.message;
            throw e;
          }
        }
      this.main = this.m.zipla;
      this.body = this.main.body;
      this.level = this.main.level;
      if (this.m.kamera) this.m.kamera.cls.consts.set('LEVEL_SIZE', new GD.V2(this.level.W, this.level.H));
      if (this.m.dusman) this.cls = this.m.dusman.cls;
      else this.cls = this.main.cls;
      const Ek = root.OyunEk; /* game_extras.js */
      this.his = Ek ? new Ek.His(this, src) : null;
      this.oy = Ek && o ? new Ek.Bolum(this, src, o) : null;
    }
    static put(a, b) {
      a.pos = new GD.V2(b.pos.x, b.pos.y);
      a.vel = new GD.V2(b.vel.x, b.vel.y);
      a.floor = b.floor;
      a.wall = b.wall;
      a.ceil = b.ceil;
      a.wallN = b.wallN;
    }
    step(held) {
      const m = this.m,
        B = this.body,
        his = this.his;
      if (his && his.donuk(held)) return;
      const once = { floor: B.floor, vy: B.vel.y };
      if (his) his.once(held);
      for (const k in m) if (m[k] !== this.main && k !== 'dusman') Koca.put(m[k].body, B);
      for (const k in m)
        if (k !== 'dusman') {
          try {
            m[k].step(held);
          } catch (e) {
            e.message = '[' + k + '] ' + e.message;
            throw e;
          }
        }
      let d = this.main;
      if (
        m.duvar &&
        (val(m.duvar, 'lock_left') > 0 || (m.duvar.body.wall && !m.duvar.body.floor && m.duvar.body.vel.y > 0))
      )
        d = m.duvar;
      if (m.dash && val(m.dash, 'dash_time_left') > 0) d = m.dash;
      if (m.hasar && val(m.hasar, 'lock_left') > 0) d = m.hasar;
      if (d !== this.main) Koca.put(B, d.body);
      if (his) his.sonra(once, held);
    }
    own(n) {
      const s = this.m[OWN[n]];
      return s && (s.has(n) || s.hasFn(n)) ? s : null;
    }
    has(n) {
      if (this.his && this.his.var(n)) return true;
      if (n === 'shake') return !!(this.m.hasar || this.m.kamera);
      return !!this.own(n);
    }
    hasFn(n) {
      if (this.his && this.his.olayVar(n)) return true;
      const s = this.own(n);
      return !!s && s.hasFn(n);
    }
    get(n) {
      if (this.his && this.his.var(n)) return this.his.al(n);
      if (n === 'shake') return new GD.F(Math.max(val(this.m.hasar, n), val(this.m.kamera, n)));
      return this.own(n).get(n);
    }
    call(n, a) {
      const s = this.own(n);
      if (this.his) this.his.olay(n, a);
      if (!s) return null;
      if (s.body && s !== this.main) Koca.put(s.body, this.body);
      const r = s.call(n, a);
      if (n === 'take_damage') {
        this.body.vel = new GD.V2(s.body.vel.x, s.body.vel.y);
        if (this.m.dash && this.m.dash.has('dash_time_left')) this.m.dash.set('dash_time_left', new GD.F(0));
      }
      return r;
    }
  }
  function lv(w, h, put) {
    const g = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => (y === 0 || y === h - 1 || x === 0 || x === w - 1 ? '#' : '.')),
    );
    for (const [x, y, s, hh] of put)
      for (let j = 0; j < (hh || 1); j++)
        [...s].forEach((c, i) => {
          if (c !== ' ') g[y + j][x + i] = c;
        });
    return g.map(r => r.join(''));
  }
  const LEVELS = [
    {
      id: 'cayir',
      ad: 'Çayır',
      ders: ['zipla'],
      ek: { iksir: [[16, 10]], sandik: [44, 10] },
      rows: lv(50, 12, [
        [2, 10, 'P'],
        [6, 10, 'C.C'],
        [13, 10, '##'],
        [13, 8, 'CC'],
        [18, 8, '===='],
        [18, 7, 'CC.C'],
        [27, 9, '###', 2],
        [28, 7, 'C'],
        [34, 8, '==='],
        [35, 5, 'C'],
        [39, 10, 'C.C'],
        [47, 10, 'X'],
      ]),
    },
    {
      id: 'ucurum',
      ad: 'Uçurum',
      ders: ['dash'],
      ek: { iksir: [[34, 10]], sandik: [53, 10] },
      rows: lv(62, 12, [
        [2, 10, 'P'],
        [9, 10, '^^^^^^'],
        [12, 7, 'C'],
        [21, 10, 'C'],
        [25, 10, '^^^^^^'],
        [28, 7, 'C'],
        [37, 9, '##', 2],
        [45, 10, '^^^^^^'],
        [47, 6, 'C.C'],
        [54, 10, 'C.C'],
        [59, 10, 'X'],
      ]),
    },
    {
      id: 'kule',
      ad: 'Kule',
      ders: ['duvar'],
      ek: { iksir: [[4, 22]], sandik: [20, 2] },
      rows: lv(26, 24, [
        [2, 22, 'P'],
        [6, 22, 'C'],
        [9, 4, '#', 16],
        [14, 3, '#', 20],
        [14, 3, '###########'],
        [12, 5, '=='],
        [11, 18, 'C'],
        [12, 14, 'C'],
        [11, 10, 'C'],
        [12, 6, 'C'],
        [18, 2, 'C'],
        [23, 2, 'X'],
      ]),
    },
    {
      id: 'diken',
      ad: 'Dikenli Geçit',
      ders: ['hasar'],
      ek: { iksir: [[20, 10]], sandik: [38, 10] },
      rows: lv(60, 12, [
        [2, 10, 'P'],
        [9, 10, '^^'],
        [10, 7, 'C'],
        [16, 10, '^^^'],
        [23, 10, '##'],
        [23, 8, 'C'],
        [28, 10, '^^'],
        [34, 10, '^^^'],
        [35, 7, 'C'],
        [41, 9, '##', 2],
        [46, 10, '^^'],
        [47, 7, 'C'],
        [57, 10, 'X'],
      ]),
    },
    {
      id: 'av',
      ad: 'Av',
      ders: ['ates', 'dusman'],
      ek: {
        iksir: [[26, 10]],
        sandik: [58, 10],
        yuva: [52, 10],
        avci: [44, 3],
        fener: [
          [35, 4],
          [47, 5],
        ],
      },
      rows: lv(66, 12, [
        [2, 10, 'P'],
        [8, 10, 'T'],
        [15, 10, 'E'],
        [22, 10, '##'],
        [22, 8, 'C'],
        [29, 10, 'E'],
        [34, 8, '===='],
        [35, 7, 'T.C'],
        [41, 10, 'E'],
        [47, 9, '##', 2],
        [47, 7, 'C'],
        [55, 10, 'E'],
        [59, 10, 'C'],
        [63, 10, 'X'],
      ]),
    },
    {
      id: 'kacis',
      ad: 'Büyük Kaçış',
      ders: ['dash', 'duvar', 'hasar', 'ates', 'kamera', 'dusman', 'toplama'],
      ek: {
        iksir: [
          [25, 12],
          [70, 12],
        ],
        sandik: [64, 12],
        yuva: [84, 12],
        avci: [66, 4],
        fener: [
          [61, 5],
          [72, 6],
        ],
      },
      rows: lv(112, 14, [
        [2, 12, 'P'],
        [6, 12, 'CCCC'],
        [13, 12, '^^^'],
        [20, 11, '##', 2],
        [20, 9, 'CC'],
        [28, 12, 'E'],
        [35, 12, '^^^^^^'],
        [37, 9, 'C.C'],
        [46, 12, 'T'],
        [50, 12, '##'],
        [52, 11, '##', 2],
        [54, 10, '##', 3],
        [56, 9, '####', 4],
        [57, 7, 'CC'],
        [68, 12, 'E'],
        [75, 12, '^^^^^^'],
        [77, 9, 'CCC'],
        [87, 12, '##'],
        [93, 12, 'E'],
        [98, 12, 'CCCC'],
        [103, 12, '^^'],
        [109, 12, 'X'],
      ]),
    },
    {
      id: 'altin',
      ad: 'Altın Koşusu',
      ders: ['boss-g'],
      tur: 'altin',
      sure: 32,
      rows: lv(40, 14, [
        [19, 12, 'P'],
        [4, 12, 'C'],
        [6, 10, '==='],
        [7, 9, 'C'],
        [2, 7, '==='],
        [3, 6, 'C'],
        [7, 5, '===='],
        [8, 4, 'C'],
        [14, 12, '^^'],
        [15, 8, '==='],
        [16, 7, 'C'],
        [21, 8, '==='],
        [22, 7, 'C'],
        [24, 12, '^^'],
        [27, 5, '===='],
        [28, 4, 'C'],
        [34, 7, '==='],
        [35, 6, 'C'],
        [30, 10, '==='],
        [31, 9, 'C'],
        [36, 12, 'C'],
      ]),
    },
    {
      id: 'magara',
      ad: 'Mağara',
      ders: ['zindan'],
      tur: 'magara',
      rows: lv(20, 12, [
        [2, 10, 'P'],
        [17, 10, 'X'],
      ]),
    },
    {
      id: 'arena',
      ad: 'Arena',
      ders: ['dalga', 'ates', 'dusman', 'hasar'],
      tur: 'arena',
      ek: { iksir: [[15, 6]] },
      rows: lv(30, 12, [
        [14, 10, 'P'],
        [4, 7, '===='],
        [22, 7, '===='],
        [13, 7, '===='],
      ]),
    },
    {
      id: 'benim',
      ad: 'Kendi bölümün',
      ders: ['final'],
      tur: 'benim',
      rows: lv(20, 12, [
        [2, 10, 'P'],
        [17, 10, 'X'],
      ]),
    },
  ];

  const ILK_SAHNE = lv(34, 10, [
    [2, 8, 'P'],
    [6, 8, 'C'],
    [10, 8, 'C'],
    [14, 6, '===='],
    [15, 5, 'CC'],
    [19, 8, 'C'],
    [22, 5, '===='],
    [23, 4, 'CC'],
    [28, 8, 'C'],
    [31, 8, 'C'],
  ]);

  /* ---------- ses ---------- */
  let AC = null,
    muted = () => false;
  function ac() {
    const A = root.AudioContext || root.webkitAudioContext;
    if (!A) return null;
    if (!AC) AC = new A();
    if (AC.state !== 'running') AC.resume();
    return AC;
  }
  function tone(f, at, dur, type, vol, to) {
    const c = AC,
      t = c.currentTime + at,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  /* K.snd: sesler sounds.js'te, takımı oyuncu seçer. K.nota tek düz notadır, ses derslerinin sahneleri kullanır. */
  let takimlar = null,
    takim = () => 'atari';
  const nota = (...a) => {
    if (muted()) return;
    try {
      if (ac()) tone(...a);
    } catch (e) {
      /* ses yok */
    }
  };
  function snd(n, i, k) {
    if (muted()) return;
    try {
      if (!ac()) return;
      takimlar = takimlar || root.Sesler.kur(AC, root.Sesler.masa(AC));
      (takimlar[takim()] || takimlar.atari)[n](i, k);
    } catch (e) {
      /* ses yoksa sessiz devam */
    }
  }

  /* ---------- konfeti ---------- */
  const calm = () => {
    try {
      return matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };
  function confetti(n) {
    if (calm()) return;
    const cv = document.createElement('canvas');
    cv.className = 'konfeti';
    document.body.appendChild(cv);
    const W = (cv.width = innerWidth),
      H = (cv.height = innerHeight),
      c = cv.getContext('2d'),
      col = ['#ffc22e', '#3fc0f0', '#ef5b41', '#2fb183', '#ff8fb0', '#8f7be0'];
    const ps = Array.from({ length: n || 90 }, (_, i) => ({
      x: i % 2 ? 0 : W,
      y: H * 0.65,
      vx: (i % 2 ? 1 : -1) * (2 + Math.random() * 8) * Math.min(1.4, W / 500),
      vy: -7 - Math.random() * 10,
      r: Math.random() * 6,
      s: 5 + Math.random() * 6,
      k: col[i % col.length],
    }));
    let t = 0,
      last = 0;
    const son = performance.now() + 2600,
      sil = () => {
        cv.remove();
        removeEventListener('hashchange', sil);
      };
    addEventListener('hashchange', sil);
    const f = now => {
      const k = last ? Math.min(3, (now - last) / 16.7) : 1;
      last = now;
      t += k;
      c.clearRect(0, 0, W, H);
      c.globalAlpha = Math.max(0, Math.min(1, (130 - t) / 30));
      for (const p of ps) {
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.vy += 0.32 * k;
        p.vx *= Math.pow(0.985, k);
        p.r += 0.14 * k;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.r);
        c.scale(1, Math.cos(p.r * 2));
        c.fillStyle = p.k;
        c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
        c.restore();
      }
      if (t < 130 && now < son && cv.isConnected) requestAnimationFrame(f);
      else sil();
    };
    requestAnimationFrame(f);
  }

  root.KOC = {
    today,
    dnum,
    nstr,
    dstr,
    setToday: s => {
      fixed = s;
    },
    G,
    base,
    level,
    rank,
    RANKS,
    addXp,
    streak,
    finish,
    stars,
    soru,
    ilerlet,
    cesit,
    bonus,
    due,
    answer,
    tur,
    daily,
    dailyDone,
    pool,
    ITEMS,
    SLOTS,
    unlocked,
    skin,
    merge,
    temizle,
    sifirla,
    sifirli,
    deney,
    deneyA,
    deneyYaz,
    deneyNot,
    hintsUsed,
    Koca,
    ILK,
    ILK_SAHNE,
    nota,
    sessiz: () => muted(),
    MODS,
    CEKIRDEK,
    HIS,
    KAPANIR,
    EKLER,
    ekVar: id => !!EKLER[id],
    LEVELS,
    snd,
    setMuted: f => {
      muted = f;
    },
    setSes: f => {
      takim = f;
    },
    unlockAudio: ac,
    confetti,
    calm,
    skinOf: null,
  };
})(typeof window !== 'undefined' ? window : globalThis);

;
/* game_extras.js — "Oyunum"a sonraki derslerden eklenenler. game.js'teki Koca ve stage.js'teki sahne buradakileri çağırır.
   His:     "Oyun hissi" derslerindeki kodları karakterin üstünde çalıştırır.
   Bolum:   iksir, sandık, yuva, gölge, hayalet, arena gibi bölüm ekleri. Her biri o dersin geçmiş kodunu çağırır.
   hazirla: Mağara'nın haritasını ve finalde çizilen seviyeyi kurar.
   Bir ekin kodu hata verirse o ek kapanır, "soz" ile haber verilir, oyun sürer. */
(function (root) {
  'use strict';
  const GD = root.GD,
    T = 32,
    DT = 1 / 60;
  const F = x => new GD.F(x),
    V = (x, y) => new GD.V2(x, y),
    Vi = (x, y) => new GD.V2(x, y, true),
    N = v => (v == null ? 0 : GD.num(v));
  const sayi = v => typeof v === 'number' || v instanceof GD.F,
    kis = (v, a, b) => Math.max(a, Math.min(b, v));
  const ders = id => root.LESSONS.find(l => l.id === id);
  const progs = new Map();
  function ayris(src) {
    let p = progs.get(src);
    if (!p) {
      if (progs.size > 80) progs.clear();
      progs.set(src, (p = GD.parse(src)));
    }
    return p;
  }
  const sozluk = o => {
    const d = new GD.GDict();
    for (const k in o) d.set(k, o[k]);
    return d;
  };
  const durdu = (id, e) => '"' + ders(id).title + '" kodun oyunda durdu, onsuz devam ediyorum. ' + e.message;

  /* Öğrencinin betiği + altına eklenen küçük köprü fonksiyonları */
  class Betik {
    constructor(src, ek, L) {
      const f = root.GDEngine.fresh(ayris(src.replace(/\s+$/, '') + '\n\n\n' + (ek || '')), 400000, L);
      this.rt = f.rt;
      this.inst = f.inst;
      this.out = f.out;
    }
    cal(n, ...a) {
      this.rt.steps = 0;
      if (this.out.length > 200) this.out.length = 0;
      return this.rt.callMethod(this.inst, n, a, 0);
    }
    kare() {
      this.rt.steps = 0;
      this.rt.frame();
    }
  }
  function oku(sim, n) {
    const c = sim.cls.consts,
      v = c.has(n) ? c.get(n) : sim.inst.f.has(n) ? sim.inst.f.get(n) : null;
    return sayi(v) ? N(v) : null;
  }
  function yaz(sim, n, v) {
    if (sim.cls.consts.has(n)) sim.cls.consts.set(n, F(v));
    else sim.inst.f.set(n, F(v));
  }

  /* ---------- oyun hissi ----------
   Her his betiği kendi boş odasında durur. Karaktere ne olduysa (zıpladı, indi, havada, yerde) aynısı ona da yaşatılır,
   sonra ürettiği olcek, ekran_kayma, donma ve parlama okunur. */
  const ODA = Array.from({ length: 14 }, (_, y) => (y === 0 || y === 13 ? '#'.repeat(14) : '#' + '.'.repeat(12) + '#')),
    YER = 13 * T - 16,
    ORTA = 7 * T;
  const CANLI = ['esneme', 'vurus', 'travma', 'butce'];
  class His {
    constructor(koca, src) {
      this.k = koca;
      this.s = {};
      this.kapali = {};
      this.hepsi = false;
      this.sorun = [];
      this.buz = 0;
      const m = koca.main;
      this.ana = { g: oku(m, 'GRAVITY'), z: oku(m, 'JUMP_VELOCITY') };
      for (const id of root.KOC.HIS)
        if (src[id])
          this.dene(id, () => {
            this.s[id] = new GD.Sim(ayris(src[id]), { level: ODA });
          });
      if (this.s.ziphis && (this.ana.g == null || this.ana.z == null)) {
        this.sorun.push(
          'Zıplama kodunda YERCEKIMI ve ZIPLAMA adlı sayılar yok, bu yüzden yeni zıplama hesabını oyuna takamadım.',
        );
        delete this.s.ziphis;
      }
      if (this.s.ziphis)
        this.dene('ziphis', () => {
          /* sayıları adından değil, kodu zıplatarak okur */
          const s = this.s.ziphis;
          this.koy(s, 'yer', 0, 0);
          s.step(['jump']);
          const z = s.body.vel.y;
          s.step(['jump']);
          const g = (s.body.vel.y - z) * 60,
            h = (z * z) / 2 / g;
          if (!(z < -200 && g > 300 && h > 90 && h < 150)) throw new Error('Zıplama yüksekliği bölümlere uymuyor.');
          this.zip = { g, z };
          this.koy(s, 'hava', 0, -300);
          s.step([]);
          this.agirG = (s.body.vel.y + 300) * 60;
          if (!(this.agirG > 100))
            throw new Error('Yükselirken yerçekimi yok.'); /* düşüş ve tepe çarpanı buna bölünerek bulunur */
        });
    }
    dene(id, f) {
      try {
        return f();
      } catch (e) {
        delete this.s[id];
        this.sorun.push(durdu(id, e));
      }
    }
    on(id) {
      return !!this.s[id] && !this.kapali[id] && !this.hepsi;
    }
    koy(s, ev, vx, vy) {
      const b = s.body,
        h = ev === 'hava',
        i = ev === 'indi';
      b.pos = V(ORTA, h ? YER - 160 : i ? YER - 0.5 : YER);
      b.vel = V(vx, h ? vy : i ? Math.max(vy, 60) : 0);
      b.floor = !h && !i;
      b.wall = b.ceil = false;
    }
    /* karakterin kodu çalışmadan önce: zıplama hızı ve o karedeki yerçekimi */
    once(held) {
      const m = this.k.main,
        B = this.k.body;
      if (this.ana.g == null || this.ana.z == null) return;
      const z = this.on('ziphis') ? this.zip : this.ana;
      let g = z.g;
      if (this.on('ziphis') && !B.floor)
        this.dene('ziphis', () => {
          const s = this.s.ziphis;
          this.koy(s, 'hava', 0, B.vel.y);
          const v = s.body.vel.y;
          s.step(held);
          g *= kis(((s.body.vel.y - v) * 60) / this.agirG, 0, 6);
        });
      if (this.sonG !== g) {
        yaz(m, 'GRAVITY', g);
        this.sonG = g;
      }
      if (this.sonZ !== z.z) {
        yaz(m, 'JUMP_VELOCITY', z.z);
        this.sonZ = z.z;
        const d = this.k.m.duvar;
        if (d) {
          if (this.duvarZ === undefined) this.duvarZ = oku(d, 'JUMP_VELOCITY');
          if (this.duvarZ != null) yaz(d, 'JUMP_VELOCITY', (this.duvarZ * z.z) / this.ana.z);
        }
      } /* duvar zıplaması da aynı oranda değişir */
    }
    adim(ev, vy, held) {
      const B = this.k.body,
        h = new Set([...held].filter(a => a === 'ui_left' || a === 'ui_right'));
      if (ev === 'zipla') h.add('jump');
      for (const id of CANLI)
        if (this.on(id))
          this.dene(id, () => {
            this.koy(this.s[id], ev, B.vel.x, vy);
            this.s[id].step(h);
          });
    }
    sonra(once, held) {
      const B = this.k.body,
        zip = !B.floor && B.vel.y < -150 && once.vy > B.vel.y + 100;
      this.adim(
        zip ? 'zipla' : B.floor && !once.floor ? 'indi' : B.floor ? 'yer' : 'hava',
        B.floor && !once.floor ? once.vy : B.vel.y,
        held,
      );
    }
    donuk(held) {
      if (!this.var('freeze_left') || N(this.al('freeze_left')) <= 0) {
        this.buz = 0;
        return false;
      }
      const B = this.k.body;
      this.adim(B.floor ? 'yer' : 'hava', B.vel.y, held);
      if (++this.buz > 45) {
        const id = this.on('butce') ? 'butce' : 'vurus';
        delete this.s[id];
        this.sorun.push(durdu(id, { message: 'donma hiç bitmedi.' }));
        this.buz = 0;
      }
      return true;
    }
    var(n) {
      if (n === 'stretch') return this.on('esneme') || this.on('butce');
      if (n === 'camera_shake_offset') return this.on('travma') || this.on('butce');
      if (n === 'freeze_left' || n === 'flash_left') return this.on('vurus') || this.on('butce');
      return false;
    }
    al(n) {
      const v = id => (this.on(id) && this.s[id].has(n) ? this.s[id].get(n) : null);
      if (n === 'freeze_left' || n === 'flash_left') {
        const x = v(this.on('butce') ? 'butce' : 'vurus');
        return F(sayi(x) ? N(x) : 0);
      }
      const o = n === 'stretch' ? 1 : 0;
      let en = V(o, o),
        u = -1; /* iki ders de veriyorsa büyük olan */
      for (const x of n === 'stretch' ? [v('esneme'), v('butce')] : [v('travma'), v('butce')])
        if (x instanceof GD.V2) {
          const f = Math.hypot(x.x - o, x.y - o);
          if (f > u) {
            u = f;
            en = x;
          }
        }
      return en;
    }
    olayVar(n) {
      return n === 'bullet_hit'
        ? this.on('vurus') || this.on('butce')
        : (n === 'target_broken' || n === 'coin_collected') && this.on('butce');
    }
    olay(n, a) {
      const id = n === 'take_damage' ? 'travma' : this.on('butce') ? 'butce' : n === 'bullet_hit' ? 'vurus' : null;
      if (id && this.on(id) && ['take_damage', 'bullet_hit', 'target_broken', 'coin_collected'].includes(n))
        this.dene(id, () => {
          if (this.s[id].hasFn(n)) this.s[id].call(n, a);
        });
    }
  }

  /* ---------- köprüler: dersin kodunun altına eklenir ---------- */
  const KOPRU = {
    kaynak: `func _oy_yap(name, health, speed, seckin):
	var v = make_data(name, health, speed)
	if seckin:
		v = elite(v)
	return Enemy.new(v)
func _oy_vur(d, n):
	d.take_damage(n)
	return d.health
func _oy_bilgi(d):
	return [d.health, d.data.speed, d.data.name]`,
    'boss-s': `var _oy_k = Character.new()
func _oy_ic(name, duration, multiplier):
	_oy_k.add_effect(Effect.new(name, duration, multiplier))
func _oy_kare(delta):
	_oy_k.update(delta)
	return [_oy_k.speed / _oy_k.base_speed, _oy_k.active_items()]`,
    sahneuret: `func _oy_kur(p, duration):
	$Point.position = p
	$TimerNode.wait_time = duration
	start_game()
func _oy_liste():
	return $Enemies.get_children()
func _oy_vur(s, n):
	s.hit(n)
	return s.health`,
    arayuz: `func _oy_can(c, m):
	show_health(c, m)
	return [$HealthBar.value, $HealthBar.max_value, $HealthBar.modulate == Color.RED]
func _oy_menu(is_open):
	menu(is_open)
	return [get_tree().paused, $Menu/Title.text]`,
    'boss-g': `var _oy_dizi = []
func _oy_kur(k, d, s):
	$Duration.wait_time = s
	start_game(k, d)
	_oy_dizi = $Coins.get_children()
func _oy_topla(i):
	_oy_dizi[i].collect()
func _oy_durum():
	return [%Score.text, %Result.text, is_finished, $Duration.time_left]`,
    ganimet: `var _oy_s
func _oy_kur(chance, guaranteed):
	_oy_s = Chest.new(chance, guaranteed)
func _oy_zar(dice):
	return _oy_s.open(dice)
func _oy_sec(table, ratio):
	return pick(table, ratio * total_weight(table))`,
    komut: `var _oy_h = {}
var _oy_t = History.new()
func _oy_yaz(s):
	_oy_t.run_command(PlaceCommand.new(_oy_h, Vector2i(0, 0), s))
func _oy_geri():
	var died = _oy_t.undo()
	return [died, _oy_h.get(Vector2i(0, 0), "")]`,
    kayit: `func _oy_yaz(a, k, e):
	gold = a
	position = k
	items = e
	return to_text()
func _oy_oku(m):
	return [from_text(m), items]`,
    dalga: `var _oy_kutu = []
var _oy_son = false
var _oy_y
var _oy_h
func _oy_kur(d):
	_oy_son = false
	_oy_y = Manager.new(d)
	_oy_y.spawned.connect(func(t): _oy_kutu.append(t))
	_oy_y.finished.connect(func(): _oy_son = true)
	if _oy_h == null:
		_oy_h = Pool.new(func(): return {"alive": true})
func _oy_kare(delta):
	_oy_y.update(delta)
	var k = _oy_kutu
	_oy_kutu = []
	return [k, _oy_son]
func _oy_al():
	return _oy_h.take()
func _oy_birak(n):
	_oy_h.release(n)`,
  };
  const TURLER = [
    ['Slime', 1, 50, false],
    ['Taş', 3, 32, false],
    ['Slime', 1, 50, true],
  ];
  const TABLO = [
    ['para', 55],
    ['iksir', 25],
    ['can', 20],
  ];
  const KONI = 60,
    IZ_ARA = 12,
    HAK = 3,
    SANS = 0.06,
    GARANTI = 12;

  class Bolum {
    /* o: { bolum, zor, bos, kat, g (P.g: sandık sayacı, efsane), iz (saklı en iyi tur), kaydet() } */
    constructor(koca, src, o) {
      this.k = koca;
      this.o = o;
      this.b = o.bolum;
      this.ek = this.b.ek || {};
      this.kapali = {};
      this.n = 0;
      this.soz = koca.his.sorun.join(' ');
      koca.his.sorun = [];
      this.s = {};
      this.durdu = false;
      this.son = null;
      this.yazi = [];
      this.hiz0 = oku(koca.main, 'SPEED');
      this.oran = 1;
      this.etki = [];
      this.hak = HAK;
      this.kayit = [];
      this.vurulan = 0;
      this.dalga = 0;
      const b = this.b,
        e = this.ek,
        gerek = {
          kaynak: 1,
          'boss-s': e.iksir,
          sahneuret: e.yuva && src.dusman,
          arayuz: src.hasar,
          'boss-g': b.tur === 'altin',
          bfs: e.avci,
          astar: e.avci,
          koni: src.dusman,
          ganimet: e.sandik,
          komut: b.tur !== 'arena',
          kayit: !b.tur || b.tur === 'altin' || b.tur === 'benim',
          dalga: b.tur === 'arena',
        };
      for (const id in gerek)
        if (gerek[id] && src[id])
          this.dene(id, () => {
            const L = ders(id);
            this.s[id] = new Betik(src[id], KOPRU[id], L.sahne ? L : null);
          });
      if (o.zor && koca.m.hasar) {
        const h = koca.m.hasar;
        if (h.cls.consts.has('MAX_HEALTH')) h.cls.consts.set('MAX_HEALTH', 1);
        h.set('health', 1);
      }
      if (this.s.kayit && o.iz)
        this.dene('kayit', () => {
          const [ok, a] = this.s.kayit.cal('_oy_oku', o.iz);
          if (ok && Array.isArray(a) && a.length > 3 && a.every(sayi)) this.hayalet = a.map(N);
        });
      if (this.s.ganimet)
        this.dene('ganimet', () => {
          const q = this.s.ganimet;
          q.cal('_oy_kur', F(SANS), GARANTI);
          for (let i = Math.min((o.g && o.g.sandik) || 0, GARANTI - 1); i > 0; i--) q.cal('_oy_zar', F(1));
        });
    }
    dene(id, f) {
      try {
        return f();
      } catch (e) {
        delete this.s[id];
        this.soz = durdu(id, e);
        if (id === 'boss-g' || id === 'dalga')
          this.son = { kind: 'lose', baslik: 'Bölüm durdu', alt: 'Nedeni aşağıda', bekle: 1e9 };
      }
    }
    on(id) {
      return !!this.s[id] && !this.kapali[id];
    }
    ayarla(kapali) {
      this.kapali = this.k.his.kapali = kapali || {};
    }
    yazdir(s, x, y) {
      this.yazi.push({ s, x, y, t: 80 });
    }

    bagla(S) {
      this.S = S;
      const e = this.ek,
        p = ([x, y]) => ({ x: x * T + T / 2, y: y * T + T / 2 });
      this.iksir = (e.iksir || []).map(p).map(q => Object.assign(q, { yok: 0 }));
      this.sandik = e.sandik ? Object.assign(p(e.sandik), { acik: false }) : null;
      this.yuva = e.yuva ? p(e.yuva) : null;
      this.fener = (e.fener || []).map(p);
      this.avci = e.avci ? Object.assign(p(e.avci), { yol: [], bay: 0, uyan: false }) : null;
      S.enemies.forEach((en, i) => this.turVer(en, i));
      S.coins.forEach((c, i) => {
        c.no = i;
      });
      if (this.s.sahneuret)
        this.dene('sahneuret', () =>
          this.s.sahneuret.cal('_oy_kur', V(this.yuva.x, this.yuva.y + 2), F(this.o.zor ? 1.6 : 2.4)),
        );
      if (this.b.tur === 'altin') {
        if (this.s['boss-g'])
          this.dene('boss-g', () => {
            this.s['boss-g'].cal(
              '_oy_kur',
              S.coins.map(c => V(c.x, c.y)),
              S.coins.map(() => 1),
              F(this.b.sure * (this.o.zor ? 0.75 : 1)),
            );
            this.altin = this.s['boss-g'].cal('_oy_durum');
          });
      }
      if (this.b.tur === 'arena') this.yeniDalga();
    }
    turVer(en, i) {
      en.kat = this.o.zor ? 1.4 : 1;
      const t = TURLER[i % 3];
      if (this.s.kaynak)
        this.dene('kaynak', () => {
          en.veri = this.s.kaynak.cal('_oy_yap', t[0], t[1], F(t[2]), t[3]);
          const [can, hiz, ad] = this.s.kaynak.cal('_oy_bilgi', en.veri);
          en.can = en.mc = N(can);
          en.vk = N(hiz) / 50;
          en.ad = GD.gstr(ad);
          en.tur = i % 3;
        });
    }
    /* sahne sorar: bu düşmanın görünüşü */
    gorunus(en) {
      if (en.dugum) return { boy: 0.85 };
      return en.veri && this.on('kaynak')
        ? [null, { renk: ['#8b929c', '#646b75'], boy: 1.15 }, { renk: ['#e08a2e', '#ad641a'], boy: 1.3 }][en.tur]
        : null;
    }
    hizKat(en) {
      return en.kat * (en.veri && this.on('kaynak') ? kis(en.vk, 0.2, 3) : 1);
    }

    /* koni: düşman yalnızca baktığı yeri görür. Görmüyorsa beynine çok uzak bir oyuncu verilir. */
    gordu(en, pv) {
      if (!this.on('koni')) return pv;
      const h = en.d.get('velocity'),
        k = en.d.get('position'),
        y = en.d.get('direction');
      if (h instanceof GD.V2 && Math.abs(h.x) > 1) en.bak = Math.sign(h.x);
      else if (!en.bak) en.bak = sayi(y) && N(y) < 0 ? -1 : 1;
      const g = this.dene('koni', () => this.s.koni.cal('can_see', k, V(en.bak, 0), pv, F(this.gorus(en, k)), F(KONI)));
      en.gor = g === true;
      return g === false ? V(pv.x + 6000, pv.y + 6000) : pv;
    }
    /* görüş duvarda biter */
    gorus(en, k) {
      let r = 16;
      while (r < 170 && this.dolu(k.x + en.bak * r, k.y - 4) !== '#') r += 16;
      return (en.gr = Math.min(r, 170));
    }
    dolu(x, y) {
      const r = this.k.level.rows[Math.floor(y / T)];
      return r ? r[Math.floor(x / T)] : '#';
    }
    /* düşman duvara girmesin, kenardan yürüyüp boşluğa çıkmasın */
    yuru(en, eski) {
      const k = en.d.get('position'),
        s = Math.sign(k.x - eski.x);
      if (!s) return;
      const on = this.dolu(k.x + s * 13, k.y),
        alt = this.dolu(k.x + s * 8, k.y + 20),
        altta = this.dolu(eski.x, eski.y + 20);
      if (on === '#' || (altta && '#='.includes(altta) && !(alt && '#='.includes(alt)))) {
        en.d.set('position', V(eski.x, k.y));
        if (sayi(en.d.get('direction'))) en.d.set('direction', -s);
      }
    }
    /* mermi değdi; true dönerse düşman ölür */
    vur(en) {
      let g = 1;
      const k = en.d.get('position'),
        B = this.k.body;
      if (this.on('koni'))
        this.dene('koni', () => {
          if (this.s.koni.cal('is_behind', V(B.pos.x, B.pos.y), k, V(en.bak || 1, 0)) === true) g = 2;
        });
      let ol = true;
      if (en.dugum)
        this.dene('sahneuret', () => {
          ol = N(this.s.sahneuret.cal('_oy_vur', en.dugum, g)) <= 0;
        });
      else if (en.veri && this.on('kaynak'))
        this.dene('kaynak', () => {
          en.can = N(this.s.kaynak.cal('_oy_vur', en.veri, g));
          ol = en.can <= 0;
        });
      if (g === 2 && en.mc > 1) this.yazdir('Arkadan: 2', k.x, k.y - 34);
      if (ol) {
        this.vurulan++;
        if (en.havuz) this.dene('dalga', () => this.s.dalga.cal('_oy_birak', en.d));
      }
      return ol;
    }
    para(c) {
      if (this.b.tur === 'altin' && this.s['boss-g'])
        this.dene('boss-g', () => this.s['boss-g'].cal('_oy_topla', c.no));
    }

    /* her fizik karesinde, karakter yürüdükten sonra */
    kare() {
      const B = this.k.body,
        S = this.S,
        yakin = (o, r) => Math.hypot(o.x - B.pos.x, o.y - B.pos.y) < r;
      this.n++;
      if (this.k.his.sorun.length) {
        this.soz = this.k.his.sorun.join(' ');
        this.k.his.sorun = [];
      }
      for (const y of this.yazi) {
        y.t--;
        y.y -= 0.4;
      }
      if (this.yazi.length && this.yazi[0].t <= 0) this.yazi.shift();
      for (let i = S.enemies.length - 1; i >= 0; i--)
        if (!S.enemies[i].alive && (S.enemies[i].dugum || S.enemies[i].havuz)) S.enemies.splice(i, 1);
      this.iksirler(yakin);
      if (this.sandik && !this.sandik.acik && this.on('ganimet') && yakin(this.sandik, 30)) this.ac();
      if (this.yuva && this.on('sahneuret') && yakin(this.yuva, 480)) this.yuvala();
      if (this.avci && (this.on('bfs') || this.on('astar'))) this.golge(B);
      if (this.s.kayit && this.n % IZ_ARA === 1 && this.kayit.length < 900)
        this.kayit.push(Math.round(B.pos.x), Math.round(B.pos.y));
      if (this.on('komut') && this.n % 40 === 1 && B.floor && this.guvenli(B)) {
        const x = Math.round(B.pos.x),
          y = Math.round(B.pos.y);
        if (!this.isaret || Math.hypot(this.isaret[0] - x, this.isaret[1] - y) > 48)
          this.dene('komut', () => {
            this.s.komut.cal('_oy_yaz', x + ',' + y);
            this.isaret = [x, y];
          });
      }
      if (this.b.tur === 'altin' && this.s['boss-g'] && !this.son)
        this.dene('boss-g', () => {
          const q = this.s['boss-g'];
          q.kare();
          const d = (this.altin = q.cal('_oy_durum'));
          if (d[2] === true) {
            const yazi = GD.gstr(d[1]),
              kaz = !S.coins.length;
            this.son = {
              kind: kaz ? 'win' : 'lose',
              baslik: yazi || (kaz ? 'Bitti' : 'Süre doldu'),
              alt: GD.gstr(d[0]) + ' altın',
            };
          }
        });
      if (this.b.tur === 'arena' && this.s.dalga) this.arena(B);
      if (this.on('arayuz')) {
        const h = this.k.m.hasar,
          c = Math.round(N(h.get('health'))),
          m = Math.max(1, Math.round(h.has('MAX_HEALTH') ? N(h.get('MAX_HEALTH')) : 3));
        if (c !== this.sonCan) {
          this.sonCan = c;
          this.dene('arayuz', () => {
            const r = this.s.arayuz.cal('_oy_can', c, m);
            this.bar = [N(r[0]), Math.max(1, N(r[1])), r[2] === true];
          });
        }
      }
    }
    guvenli(B) {
      return !this.k.level.spikes.some(s => Math.abs(s.x + s.w / 2 - B.pos.x) < 46 && Math.abs(s.y - B.pos.y) < 60);
    }
    ic(i) {
      const t = i % 2 ? ['Rüzgâr', 8, 1.25] : ['Hız', 5, 1.45];
      this.dene('boss-s', () => this.s['boss-s'].cal('_oy_ic', t[0], F(t[1]), F(t[2])));
      this.yazdir(t[0], this.k.body.pos.x, this.k.body.pos.y - 30);
      this.S.ses('ok', 4);
    }
    iksirler(yakin) {
      const m = this.k.main;
      let r = 1;
      if (this.on('boss-s') && this.hiz0 != null) {
        this.iksir.forEach((q, i) => {
          if (q.yok > 0) q.yok--;
          else if (yakin(q, 26)) {
            q.yok = 900;
            this.ic(i);
          }
        });
        this.dene('boss-s', () => {
          const [o, a] = this.s['boss-s'].cal('_oy_kare', F(DT));
          r = kis(N(o) || 1, 0.3, 2.5);
          this.etki = (a || []).map(x => GD.gstr(x));
        });
      } else this.etki = [];
      if (r !== this.oran) {
        this.oran = r;
        yaz(m, 'SPEED', this.hiz0 * r);
      }
    }
    ac() {
      const q = this.s.ganimet,
        k = this.k,
        s = this.sandik;
      s.acik = true;
      this.dene('ganimet', () => {
        const g = this.o.g || {},
          ef = q.cal('_oy_zar', F(Math.random())) === true;
        g.sandik = ef ? 0 : (g.sandik || 0) + 1;
        let ne = ef
          ? 'efsane'
          : GD.gstr(
              q.cal(
                '_oy_sec',
                TABLO.map(([ad, agirlik]) => sozluk({ name: ad, weight: agirlik })),
                F(Math.random()),
              ),
            );
        if (ne === 'can' && (!k.m.hasar || this.o.zor)) ne = 'para';
        if (ne === 'iksir' && !this.on('boss-s')) ne = 'para';
        if (ef) {
          g.efsane = (g.efsane || 0) + 1;
          this.yazdir('Efsane altın', s.x, s.y - 26);
          this.soz = "Sandıktan efsane çıktı. Yeni renk Koleksiyon'da seni bekliyor.";
          this.S.burst(s.x, s.y, 40, '#ffd23f', 220, 120);
          this.S.ses('win');
        } else if (ne === 'can') {
          const h = k.m.hasar;
          h.set(
            'health',
            Math.min(Math.round(N(h.get('health'))) + 1, h.has('MAX_HEALTH') ? Math.round(N(h.get('MAX_HEALTH'))) : 3),
          );
          this.yazdir('+1 can', s.x, s.y - 26);
          this.S.ses('ok', 6);
        } else if (ne === 'iksir') this.ic(0);
        else {
          this.S.topla(3);
          this.yazdir('+3 para', s.x, s.y - 26);
          this.S.burst(s.x, s.y, 16, '#ffd23f', 150, 80);
          this.S.ses('para');
        }
        if (this.o.kaydet) this.o.kaydet();
      });
    }
    yuvala() {
      this.dene('sahneuret', () => {
        const q = this.s.sahneuret,
          S = this.S;
        q.kare();
        for (const d of q.cal('_oy_liste'))
          if (!S.enemies.some(e => e.dugum === d)) {
            if (S.enemies.length > 24) break;
            const p = q.rt.getAttr(d, 'position'),
              en = S.yeni(p.x, p.y);
            en.dugum = d;
            en.kat = this.o.zor ? 1.4 : 1;
            S.enemies.push(en);
            S.burst(p.x, p.y, 8, '#8e5bd6', 90, 40);
          }
      });
    }
    /* gölge: bfs ya da astar dersindeki fonksiyon, ikisinin arasındaki kare parçada yolu bulur */
    golge(B) {
      const a = this.avci,
        L = this.k.level,
        uz = Math.hypot(a.x - B.pos.x, a.y - B.pos.y);
      if (a.bay > 0) {
        a.bay--;
        return;
      }
      if (!a.uyan) {
        if (uz < 330) {
          a.uyan = true;
          this.S.ses('no');
        } else return;
      }
      const ax = Math.floor(a.x / T),
        ay = Math.floor(a.y / T),
        bx = Math.floor(B.pos.x / T),
        by = Math.floor(B.pos.y / T);
      if (this.n % 30 === 0 || (!a.yol.length && this.n % 10 === 0)) {
        a.yol = [];
        if (Math.abs(ax - bx) < 15 && Math.abs(ay - by) < 10) {
          const W = L.rows[0].length,
            H = L.rows.length,
            x0 = kis(Math.min(ax, bx) - 3, 0, W),
            x1 = Math.min(W - 1, Math.max(ax, bx) + 3, x0 + 18),
            y0 = kis(Math.min(ay, by) - 3, 0, H),
            y1 = Math.min(H - 1, Math.max(ay, by) + 3, y0 + 13),
            agir = this.on('astar'),
            g = [];
          for (let y = y0; y <= y1; y++) {
            const r = [];
            for (let x = x0; x <= x1; x++) {
              const d = L.rows[y][x] === '#';
              r.push(agir ? (d ? 0 : this.isikli(x, y) ? 6 : 1) : d ? 1 : 0);
            }
            g.push(r);
          }
          const id = agir ? 'astar' : 'bfs',
            y = this.dene(id, () =>
              this.s[id].cal(agir ? 'cheapest_path' : 'find_path', g, Vi(ax - x0, ay - y0), Vi(bx - x0, by - y0)),
            );
          if (Array.isArray(y) && y.every(q => q instanceof GD.V2))
            a.yol = y.slice(1).map(q => ({ x: (q.x + x0) * T + T / 2, y: (q.y + y0) * T + T / 2 }));
        }
      }
      const h = a.yol[0] || (uz < 60 ? { x: B.pos.x, y: B.pos.y } : null),
        v = this.o.zor ? 1.7 : 1.2;
      if (h) {
        const d = Math.hypot(h.x - a.x, h.y - a.y);
        if (d <= v) {
          a.x = h.x;
          a.y = h.y;
          a.yol.shift();
        } else {
          a.x += ((h.x - a.x) / d) * v;
          a.y += ((h.y - a.y) / d) * v;
        }
      }
      const ms = this.k.has('bullets') ? this.k.get('bullets') : null;
      if (Array.isArray(ms))
        for (const m of ms) {
          const p = m instanceof GD.GDict && m.get('position');
          if (p instanceof GD.V2 && N(m.get('lifetime')) > 0 && Math.hypot(p.x - a.x, p.y - a.y) < 20) {
            m.set('lifetime', F(0));
            a.bay = 240;
            a.yol = [];
            this.S.burst(a.x, a.y, 16, '#bfa8ff', 150, 20);
            this.S.ses('vur');
            if (this.k.hasFn('bullet_hit')) this.k.call('bullet_hit', []);
            return;
          }
        }
      if (Math.hypot(a.x - B.pos.x, a.y - B.pos.y) < 24) {
        a.bay = 90;
        a.yol = [];
        this.S.hasar({ x: a.x, y: a.y });
      }
    }
    isikli(x, y) {
      return this.fener.some(f => Math.hypot(f.x / T - 0.5 - x, f.y / T - 0.5 - y) < 2.6);
    }
    yeniDalga() {
      this.dalga++;
      const n = this.dalga,
        h = Math.max(0.45, 2 - n * 0.2) * (this.o.zor ? 0.7 : 1);
      this.bosta = 0;
      this.dene('dalga', () =>
        this.s.dalga.cal('_oy_kur', [
          sozluk({ kind: 'slime', amount: 2 + n, interval: F(h) }),
          ...(n > 1 ? [sozluk({ kind: 'tas', amount: n - 1, interval: F(h * 1.4) })] : []),
        ]),
      );
    }
    arena(B) {
      this.dene('dalga', () => {
        const S = this.S,
          q = this.s.dalga,
          [dog, son] = q.cal('_oy_kare', F(DT)),
          W = this.k.level.W,
          H = this.k.level.H;
        for (const t of dog) {
          this.yon = this.yon === 1 ? -1 : 1;
          let x = this.yon > 0 ? W - 60 : 60;
          if (Math.abs(x - B.pos.x) < 130) x = W - x;
          const en = S.yeni(x, H - T - 14, q.cal('_oy_al'));
          en.havuz = true;
          this.turVer(en, GD.gstr(t) === 'tas' ? 1 : 0);
          en.kat *= 1 + Math.min(this.dalga, 8) * 0.06;
          S.enemies.push(en);
          S.burst(x, H - T - 14, 10, '#8e5bd6', 110, 40);
        }
        if (this.n % 20 === 0)
          for (const en of S.enemies)
            if (en.alive) {
              const k = en.d.get('position');
              en.d.set('start', V(B.pos.x, k.y));
            } /* devriye oyuncunun çevresine kaysın */
        if (son === true && !S.enemies.some(e => e.alive) && ++this.bosta > 90) {
          this.yazdir(this.dalga + 1 + '. dalga', B.pos.x, B.pos.y - 40);
          this.yeniDalga();
        }
      });
    }

    /* ---------- düğmeler ---------- */
    duraklat() {
      if (!this.on('arayuz')) return;
      this.dene('arayuz', () => {
        const r = this.s.arayuz.cal('_oy_menu', !this.durdu);
        this.durdu = r[0] === true;
        this.baslik = GD.gstr(r[1]);
      });
      if (!this.s.arayuz) this.durdu = false;
    }
    geri() {
      if (!this.on('komut') || this.durdu) return;
      if (!this.hak) {
        this.soz = 'Bu denemede geri alma hakkın kalmadı.';
        return;
      }
      this.dene('komut', () => {
        const [ok, s] = this.s.komut.cal('_oy_geri'),
          p = GD.gstr(s).split(',').map(Number);
        if (ok !== true || p.length !== 2 || !p.every(Number.isFinite)) {
          this.soz = 'Geri alınacak bir yer yok. Önce biraz ilerle.';
          return;
        }
        const B = this.k.body;
        this.S.burst(B.pos.x, B.pos.y, 12, '#8fe3ff', 120, 0, 0);
        this.hak--;
        this.isaret = p;
        B.pos = V(p[0], p[1]);
        B.vel = V(0, 0);
        this.S.burst(p[0], p[1], 12, '#8fe3ff', 120, 0, 0);
        this.S.ses('tik');
        this.soz = 'Geri alındı. ' + this.hak + ' hakkın kaldı.';
      });
    }
    /* bitirilen turu öğrencinin kayıt koduyla metne çevirir */
    izMetni(para) {
      if (!this.s.kayit) return null;
      const B = this.k.body;
      return (
        this.dene('kayit', () => {
          const m = this.s.kayit.cal(
            '_oy_yaz',
            para,
            V(Math.round(B.pos.x), Math.round(B.pos.y)),
            this.kayit.concat([Math.round(B.pos.x), Math.round(B.pos.y)]),
          );
          return typeof m === 'string' && m.length < 12000 ? m : null;
        }) || null
      );
    }

    /* ---------- çizim (sahne koordinatında); kat 0 karakterin arkası, 1 önü ---------- */
    ciz(c, kat, A) {
      const t = this.n,
        top = (x, y, r, f) => {
          c.fillStyle = f;
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        };
      if (kat === 0) {
        if (this.on('koni'))
          for (const en of this.S.enemies)
            if (en.alive && en.bak) {
              const k = en.d.get('position'),
                a = en.bak > 0 ? 0 : Math.PI;
              c.fillStyle = en.gor ? 'rgba(255,70,60,.28)' : 'rgba(255,240,150,.24)';
              c.beginPath();
              c.moveTo(k.x, k.y - 4);
              c.arc(k.x, k.y - 4, en.gr || 170, a - (KONI * Math.PI) / 360, a + (KONI * Math.PI) / 360);
              c.fill();
            }
        const PX = root.PX;
        if (this.avci && this.on('astar'))
          for (const f of this.fener) {
            top(f.x, f.y, 2.6 * T, 'rgba(255,214,110,.17)');
            top(f.x, f.y, 1.4 * T, 'rgba(255,214,110,.2)');
            PX.ciz(c, 'y', 80, f.x - 16, f.y - 16, 32, 32);
          }
        if (this.yuva && this.on('sahneuret')) PX.ciz(c, 'i', 59, this.yuva.x - 20, this.yuva.y - 24, 40, 40);
        if (this.sandik && this.on('ganimet'))
          PX.ciz(c, 'd', this.sandik.acik ? 91 : 89, this.sandik.x - 18, this.sandik.y - 20, 36, 36);
        if (this.on('boss-s'))
          this.iksir.forEach((q, i) => {
            if (!(q.yok > 0))
              PX.ciz(c, 'd', i % 2 ? 114 : 116, q.x - 17, q.y - 17 + Math.sin(t * 0.07 + i) * 3, 34, 34);
          });
        if (this.hayalet && this.on('kayit')) {
          const h = this.hayalet,
            i = Math.min(Math.floor(t / IZ_ARA), h.length / 2 - 1),
            j = Math.min(i + 1, h.length / 2 - 1),
            k = (t % IZ_ARA) / IZ_ARA,
            x = h[i * 2] + (h[j * 2] - h[i * 2]) * k,
            y = h[i * 2 + 1] + (h[j * 2 + 1] - h[i * 2 + 1]) * k;
          c.globalAlpha = 0.5;
          PX.kahraman(c, root.KOC.skinOf().renk.k, x, y + 17, 40, {
            yon: h[j * 2] < h[i * 2] ? -1 : 1,
            carp: '#b9c8ff',
          });
          c.globalAlpha = 1;
        }
        return;
      }
      const a = this.avci;
      if (a && (this.on('bfs') || this.on('astar'))) {
        c.fillStyle = 'rgba(190,160,255,.75)';
        if (a.uyan)
          for (const q of a.yol) {
            c.beginPath();
            c.arc(q.x, q.y, 3, 0, 7);
            c.fill();
          }
        const y = a.y + Math.sin(t * 0.1) * 2;
        c.globalAlpha = a.bay > 0 ? 0.35 : a.uyan ? 0.95 : 0.6;
        root.PX.ciz(c, 'd', 121, a.x - 21, y - 21, 42, 42, {
          carp: a.uyan && !(a.bay > 0) ? '#c08cff' : '#8f86b8',
          ters: this.k.body.pos.x < a.x,
        });
        c.globalAlpha = 1;
      }
      c.font = '800 24px Rubik, sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 5;
      c.lineJoin = 'round';
      for (const y of this.yazi) {
        c.globalAlpha = Math.min(1, y.t / 25);
        c.strokeStyle = 'rgba(16,20,36,.85)';
        c.strokeText(y.s, y.x, y.y);
        c.fillStyle = '#ffc22e';
        c.fillText(y.s, y.x, y.y);
      }
      c.globalAlpha = 1;
    }
    /* sağ üstteki satırlar */
    satirlar() {
      const r = [];
      if (this.b.tur === 'altin' && this.altin)
        r.push(GD.gstr(this.altin[0]) + '  ' + Math.max(0, N(this.altin[3])).toFixed(1) + ' sn');
      if (this.b.tur === 'arena') r.push(this.dalga + '. dalga · ' + this.vurulan);
      if (this.b.tur === 'magara') r.push('Kat ' + (this.o.kat || 1));
      if (this.etki.length) r.push(this.etki.join(' + '));
      return r;
    }
  }

  /* ---------- ulaşılabilirlik: gerçek zıplama sayılarıyla ---------- */
  /* Karakterin kendisini düz bir odada zıplatıp kare kare hızlarını yazar */
  function olc(src) {
    const W = 60,
      rows = Array.from({ length: 16 }, (_, y) =>
        y === 0 || y === 15 ? '#'.repeat(W) : '#' + '.'.repeat(W - 2) + '#',
      );
    rows[14] = '#P' + '.'.repeat(W - 3) + '#';
    const kur = () => {
        const k = new root.KOC.Koca(src, rows);
        for (let i = 0; i < 4; i++) k.step([]);
        return k;
      },
      zip = [],
      yat = [],
      dus = [],
      dusB = [];
    let k = kur();
    for (let i = 0; i < 90; i++) {
      k.step(['jump', 'ui_right']);
      if (k.body.floor && i > 3) break;
      zip.push(k.body.vel.y);
      yat.push(k.body.vel.x);
    }
    k = kur();
    for (let i = 0; i < 40; i++) k.step(['ui_right']);
    const v0 = k.body.vel.x;
    k.step([]);
    const fren = Math.max(120, (v0 - k.body.vel.x) * 60);
    const birak = (h, d) => {
      k = kur();
      k.step(h);
      k.body.pos = V(400, 60);
      k.body.vel = V(0, 0);
      k.body.floor = false;
      for (let i = 0; i < 90; i++) {
        k.step(h);
        if (k.body.floor) break;
        d.push(k.body.vel.y);
      }
    };
    birak([], dus);
    birak(['jump'], dusB); /* basılı tutarken tepedeki yerçekimi farklı olabilir */
    return { zip, dus, dusB, hiz: Math.max(...yat), ivme: Math.max(120, yat[0] * 60), fren };
  }
  /* yön, kaçıncı karede basıldığı, kaç kare basılı tutulduğu */
  const ACI = [[0, 0, 0], ...[-1, 1].flatMap(d => [0, 10, 20].flatMap(g => [99, 9, 17].map(s => [d, g, s])))];
  /* Her durulabilir kareden yürüyüş ve zıplayışları dener. Dönen: kenarlar[kare] = [[varılan kare, hamle]] */
  function gez(rows, J) {
    const H = rows.length,
      W = rows[0].length,
      at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '#' : rows[y][x]);
    const alt = (x, y) => at(x, y) === '#' || at(x, y) === '=',
      dur = (x, y) => at(x, y) !== '#' && at(x, y) !== '^' && alt(x, y + 1),
      no = (x, y) => y * W + x;
    /* Body.slide'ın karo haritası üzerindeki eşi. Konunca yön bırakılmış sayılır; frenlerken kenardan düşüyorsa o hamle sayılmaz. */
    function uc(sx, sy, yon, gec, sure, zipla, kay) {
      let x = sx * T + 16 + (kay || 0),
        y = sy * T + 16,
        vyD = zipla ? J.zip : J.dus,
        vi = 0,
        vx = 0,
        yer = !zipla,
        kondu = false;
      for (let i = 0; i < 260; i++) {
        const bas = !kondu && yon && i >= gec && i < gec + sure,
          py = y;
        if (bas) vx = kis(vx + yon * J.ivme * DT, -J.hiz, J.hiz);
        else vx = Math.sign(vx) * Math.max(0, Math.abs(vx) - J.fren * DT);
        if (kondu && !vx) {
          const c = Math.floor(x / T),
            ty = Math.floor(y / T);
          for (const q of [c, Math.floor((x - 11) / T), Math.floor((x + 11) / T)]) if (dur(q, ty)) return no(q, ty);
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
              if (yer && !kondu) return null;
              break;
            }
        }
        const x0 = Math.floor((x - 12 + 1e-6) / T),
          x1 = Math.floor((x + 12 - 1e-6) / T);
        if (!yer) {
          const vy = vyD[Math.min(vi++, vyD.length - 1)];
          y += vy * DT;
          if (vy < 0) {
            const q = Math.floor((y - 16 + 1e-6) / T);
            for (let c = x0; c <= x1; c++)
              if (at(c, q) === '#') {
                y = (q + 1) * T + 16;
                vyD = J.dusB;
                vi = 0;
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
        }
        const ty = Math.floor(y / T);
        for (let c = x0; c <= x1; c++)
          if (at(c, ty) === '^' && y + 16 > (ty + 1) * T - 15 && x - 13 < (c + 1) * T - 4 && x + 13 > c * T + 4)
            return null;
        if (y > H * T) return null;
        if (yer) {
          const q = Math.floor((y + 17) / T);
          let d = false;
          for (let c = x0; c <= x1; c++) if (alt(c, q)) d = true;
          if (!d) {
            if (kondu) return null;
            yer = false;
            vyD = J.dus;
            vi = 0;
          } else if (!kondu && Math.abs(x - sx * T - 16) >= T) return dur(sx + yon, sy) ? no(sx + yon, sy) : null;
        }
      }
      return null;
    }
    const kenar = new Map();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (dur(x, y)) {
          const k = [],
            v = new Set([no(x, y)]),
            ekle = (d, h) => {
              if (d != null && !v.has(d)) {
                v.add(d);
                k.push([d, h]);
              }
            };
          const dene = (s, g, u, z) => {
            const d = uc(x, y, s, g, u, z);
            if (
              d != null &&
              !v.has(d) &&
              [-6, -3, 3, 6].every(q => {
                const e = uc(x, y, s, g, u, z, q);
                return e != null && Math.abs(e - d) < 2;
              })
            )
              ekle(d, [s, g, z ? 1 : 0, u]);
          }; /* birkaç piksel kaymakla bozulan hamle sayılmaz */
          for (const s of [-1, 1]) dene(s, 0, 999, false);
          for (const [s, g, u] of ACI) dene(s, g, u, true);
          kenar.set(no(x, y), k);
        }
    return { kenar, no, W, dur };
  }
  function yayil(kenar, bas) {
    const g = new Set([bas]),
      q = [bas];
    while (q.length)
      for (const [d] of kenar.get(q.pop()) || [])
        if (!g.has(d)) {
          g.add(d);
          q.push(d);
        }
    return g;
  }
  function donenler(kenar, son) {
    const ters = new Map();
    for (const [a, k] of kenar)
      for (const [b] of k) {
        if (!ters.has(b)) ters.set(b, []);
        ters.get(b).push([a]);
      }
    return yayil(ters, son);
  }
  /* Baştan çıkışa giden hamleler; testte gerçek karaktere oynatılır */
  function plan(rows, J, bas, son) {
    const { kenar, no, W } = gez(rows, J),
      a = no(...bas),
      z = no(...son),
      geri = new Map([[a, null]]),
      q = [a];
    for (let i = 0; i < q.length && !geri.has(z); i++)
      for (const [d, h] of kenar.get(q[i]) || [])
        if (!geri.has(d)) {
          geri.set(d, [q[i], h]);
          q.push(d);
        }
    if (!geri.has(z)) return null;
    const r = [];
    for (let k = z; geri.get(k); k = geri.get(k)[0]) {
      const [n, h] = geri.get(k);
      r.unshift({ x: n % W, y: Math.floor(n / W), h });
    }
    return r;
  }

  /* ---------- Mağara ---------- */
  function zar(s) {
    return () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* Öğrencinin kodu harita vermezse kullanılan basit üretici */
  function yedekHarita(G, Y, r) {
    const m = Array.from({ length: Y }, () => Array(G).fill(1)),
      ri = (a, b) => a + Math.floor(r() * (b - a + 1));
    let on = null;
    for (let i = 0; i < 5; i++) {
      const w = ri(3, 5),
        h = ri(3, 5),
        x = ri(1 + Math.floor((i * (G - 6)) / 5), 1 + Math.floor(((i + 0.6) * (G - 6)) / 5)),
        y = ri(1, Y - h - 1);
      for (let b = y; b < y + h; b++) for (let a = x; a < Math.min(G - 1, x + w); a++) m[b][a] = 0;
      const o = [Math.min(G - 2, x + 1), y + 1];
      if (on) {
        for (let a = Math.min(on[0], o[0]); a <= Math.max(on[0], o[0]); a++) m[on[1]][a] = 0;
        for (let b = Math.min(on[1], o[1]); b <= Math.max(on[1], o[1]); b++) m[b][o[0]] = 0;
      }
      on = o;
    }
    return m;
  }
  const YON = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  function suz(m, bas, dur) {
    /* hücre haritasında BFS; dur(x,y) ilk doğru olana kadar */
    const G = m[0].length,
      ge = new Map([[bas[1] * G + bas[0], null]]),
      q = [bas];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (dur && dur(x, y)) {
        const r = [];
        for (let k = y * G + x; k != null; k = ge.get(k)) r.unshift([k % G, (k - (k % G)) / G]);
        return r;
      }
      for (const [a, b] of YON) {
        const X = x + a,
          Y = y + b,
          k = Y * G + X;
        if (m[Y] && m[Y][X] === 0 && !ge.has(k)) {
          ge.set(k, y * G + x);
          q.push([X, Y]);
        }
      }
    }
    return dur ? null : q;
  }
  /* 0/1 haritasını oynanır bölüme çevirir: her hücre 2x2 karo, yukarı gereken yerlere tahta. Çıkmaz yer kalırsa null. */
  function bolumle(ham, J, r, kat, src) {
    if (!Array.isArray(ham) || ham.length < 6 || !Array.isArray(ham[0]) || ham[0].length < 10) return null;
    const Y = ham.length,
      G = ham[0].length,
      m = ham.map((s, y) =>
        Array.from({ length: G }, (_, x) =>
          y && x && y < Y - 1 && x < G - 1 && Array.isArray(s) && N(s[x]) === 0 && s[x] != null ? 0 : 1,
        ),
      );
    let en = [];
    const gor = new Set();
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < G; x++)
        if (!m[y][x] && !gor.has(y * G + x)) {
          const b = suz(m, [x, y]);
          b.forEach(c => gor.add(c[1] * G + c[0]));
          if (b.length > en.length) en = b;
        }
    if (en.length < 35) return null;
    const uz = a => suz(m, a).pop(),
      in_ = ([x, y]) => {
        while (!m[y + 1][x]) y++;
        return [x, y];
      };
    const bh = in_(uz(en[Math.floor(r() * en.length)])),
      sh = in_(uz(bh));
    if (Math.abs(bh[0] - sh[0]) + Math.abs(bh[1] - sh[1]) < 8) return null;
    const R = Array.from({ length: Y * 2 }, (_, y) =>
        Array.from({ length: G * 2 }, (_, x) => (m[y >> 1][x >> 1] ? '#' : '.')),
      ),
      bas = [bh[0] * 2, bh[1] * 2 + 1],
      son = [sh[0] * 2 + 1, sh[1] * 2 + 1];
    let g,
      ileri,
      geri,
      tamam = false;
    const bak = () => {
      g = gez(R, J);
      const a = g.no(...bas),
        z = g.no(...son);
      ileri = yayil(g.kenar, a);
      geri = donenler(g.kenar, z);
      const tut = geri.has(a) ? [...ileri].find(k => !geri.has(k)) : a;
      return tut == null ? null : [tut % (G * 2), Math.floor(tut / (G * 2))];
    };
    for (let i = 0; i < 24; i++) {
      const k = bak();
      if (!k) {
        tamam = true;
        break;
      }
      const iyi = (x, y) =>
        (x === sh[0] && y === sh[1]) || [0, 1].some(a => [0, 1].some(b => geri.has(g.no(x * 2 + a, y * 2 + b))));
      const yol = suz(m, [k[0] >> 1, k[1] >> 1], (x, y) => (x !== k[0] >> 1 || y !== k[1] >> 1) && iyi(x, y));
      if (!yol) return null;
      let ek = 0;
      yol.forEach(([x, y], j) => {
        const s = yol[j + 1];
        if (m[y + 1][x] || (s && s[1] > y)) return;
        const ty = y * 2 + 2,
          tx = x * 2 + (y & 1);
        if (R[ty][tx] === '.') {
          R[ty][tx] = '=';
          ek++;
        }
      });
      if (!ek) {
        /* ince basamak yetmedi: aynı yola ikinci tahtaları da koy */ yol.forEach(([x, y]) => {
          if (!m[y + 1][x] && R[y * 2 + 2][x * 2 + 1 - (y & 1)] === '.' && R[y * 2 + 2][x * 2 + (y & 1)] === '=') {
            R[y * 2 + 2][x * 2 + 1 - (y & 1)] = '=';
            ek++;
          }
        });
        if (!ek) return null;
      }
    }
    if (!tamam) return null;
    /* süs: yalnızca karakterin gerçekten ulaştığı yerlere */
    const W = G * 2,
      yer = [...ileri].map(k => [k % W, Math.floor(k / W)]).filter(([x, y]) => R[y][x] === '.'),
      kul = new Set(),
      uzak = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    const kar = yer.slice();
    for (let i = kar.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [kar[i], kar[j]] = [kar[j], kar[i]];
    }
    const duz = ([x, y], n, h) => {
      for (let a = -n; a <= n; a++) {
        if (R[y + 1][x + a] !== '#') return false;
        for (let b = 0; b < h; b++) if (!R[y - b] || R[y - b][x + a] !== '.') return false;
      }
      return true;
    };
    const sec = (n, ok, ara) => {
      const s = [];
      for (const p of kar) {
        if (s.length >= n) break;
        if (!kul.has(p + '') && uzak(p, bas) > 2 && uzak(p, son) > 2 && ok(p) && s.every(q => uzak(p, q) > ara)) {
          s.push(p);
          kul.add(p + '');
        }
      }
      return s;
    };
    const ek = {},
      dusman = src.ates ? sec(Math.min(1 + kat, 7), p => uzak(p, bas) > 10 && duz(p, 2, 4), 8) : [],
      yok = p => dusman.every(q => uzak(p, q) > 2);
    ek.sandik = sec(1, p => uzak(p, bas) > 12 && duz(p, 1, 2), 0)[0];
    ek.iksir = sec(1, p => yok(p) && uzak(p, bas) > 5, 0);
    const para = sec(10 + Math.min(kat, 6) * 2, () => true, 3);
    ek.fener = sec(3, p => R[p[1] - 1][p[0]] === '.' && uzak(p, bas) > 6, 9).map(([x, y]) => [x, y - 1]);
    if (kat > 1) ek.avci = sec(1, p => uzak(p, bas) > 14, 0)[0];
    const diken = sec(Math.min(kat, 8), p => duz(p, 2, 4) && yok(p) && uzak(p, bas) > 5 && uzak(p, son) > 4, 6);
    for (const [x, y] of diken) R[y][x] = '^';
    if (diken.length) {
      const k = bak();
      if (k || para.some(p => !ileri.has(g.no(...p)))) for (const [x, y] of diken) R[y][x] = '.';
    }
    for (const [x, y] of para) R[y][x] = 'C';
    for (const [x, y] of dusman) R[y][x] = 'E';
    R[bas[1]][bas[0]] = 'P';
    R[son[1]][son[0]] = 'X';
    for (const k in ek) if (!ek[k]) delete ek[k];
    return { rows: R.map(s => s.join('')), ek, bas, son };
  }
  function magara(src, kat, tohum) {
    const J = olc(src),
      G = 24 + Math.min(kat, 6),
      Y = 13;
    let mesaj = '';
    const r = zar(tohum),
      dene = f => {
        for (let i = 0; i < 10; i++) {
          const b = bolumle(f(i), J, r, kat, src);
          if (b) return b;
        }
        return null;
      };
    let b = null;
    if (src.zindan)
      try {
        const q = new Betik(src.zindan);
        b = dene(i => {
          q.rt.rng.seed(tohum + i * 7919);
          return q.cal('dungeon', G, Y, 60);
        });
        if (!b) mesaj = 'Zindan kodunun haritaları buraya sığmadı, bu katı yedek üreticiyle çizdim.';
      } catch (e) {
        mesaj = durdu('zindan', e);
      }
    if (!b) b = dene(() => yedekHarita(G, Y, r)) || { rows: root.KOC.LEVELS.find(l => l.id === 'magara').rows, ek: {} };
    return Object.assign(b, { mesaj, J });
  }

  /* Seçilen bölümün satırları ve ekleri */
  function hazirla(lv, src, d) {
    if (lv.tur === 'magara')
      return magara(src, d.kat || 1, d.tohum == null ? Math.floor(Math.random() * 1e9) : d.tohum);
    if (lv.tur === 'benim') {
      try {
        const s = new Betik(src.final).inst.cls.consts.get('LEVEL');
        if (!Array.isArray(s) || !s.join('').includes('P')) throw new Error('LEVEL içinde P (başlangıç) yok.');
        const w = Math.max(...s.map(x => x.length)),
          rows = s.map(x => x.padEnd(w, '.'));
        GD.level(rows);
        return { rows, ek: {}, mesaj: '' };
      } catch (e) {
        return { rows: lv.rows, ek: {}, mesaj: 'Final kodundaki LEVEL okunamadı, boş bir bölüm açtım. ' + e.message };
      }
    }
    return { rows: lv.rows, ek: lv.ek || {}, mesaj: '' };
  }

  root.OyunEk = { His, Bolum, hazirla, magara, bolumle, yedekHarita, olc, gez, plan, zar };
})(typeof window !== 'undefined' ? window : globalThis);

;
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

;
/* room_bots.js — Düşmanlı odayı oynayan botlar ("Aynı düşman, başka yer" dersi).
   Her bot sağa koşar, duvarda ve boşlukta zıplar, düşman yaklaşınca zıplar. Botların tepki mesafesi, zıplama boyu ve bekleme süresi farklıdır.
   ODA.oynat(rows, src) → { n, gecen, vurulan, takilan, kor: düşmana hiç bakmayan bot vuruldu mu } */
(function (root) {
  'use strict';
  const T = 32,
    DT = 1 / 60,
    SURE = 60 * 9;
  const BOT = [];
  for (const d of [55, 75, 95, 120]) for (const u of [8, 16, 40]) for (const w of [0, 45]) BOT.push({ d, u, w });
  /* b.d: düşman kaç piksel kala zıplar (0: hiç bakmaz), b.u: tuşa kaç kare basar, b.w: başta kaç kare bekler */
  function tur(rows, src, b) {
    const GD = root.GD,
      K = root.KOC,
      oda = { id: 'oda', ad: 'Oda', ders: [], tur: 'benim', rows, ek: {} };
    const k = root.ODA.canli(new K.Koca(src, rows, { bolum: oda, zor: false, kat: 1, g: {}, kaydet: () => {} }), rows),
      B = k.body,
      lv = k.level,
      V = (x, y) => new GD.V2(x, y);
    const enemies = lv.enemies.map(e => {
      const d = new GD.GDict(),
        p = V(e.x, e.y);
      d.set('position', p);
      d.set('velocity', V(0, 0));
      d.set('state', 0);
      d.set('start', p);
      d.set('time', new GD.F(0));
      d.set('direction', 1);
      return { d, alive: true };
    });
    let vur = false;
    const bos = () => {};
    k.oy.bagla({
      coins: [],
      enemies,
      yeni: bos,
      burst: bos,
      ses: bos,
      hasar: () => {
        vur = true;
      },
      topla: bos,
    });
    const at = (x, y) => (rows[Math.floor(y / T)] || '')[Math.floor(x / T)] || '#',
      dolu = c => c === '#' || c === 'D';
    let bas = 0;
    for (let i = 0; i < SURE; i++) {
      const { x, y } = B.pos,
        tus = [];
      if (i >= b.w) {
        const geri = lv.exit && x > lv.exit.x + lv.exit.w + 6; /* çıkışın üstünden atladıysa geri döner */
        tus.push(geri ? 'ui_left' : 'ui_right');
        if (bas > 0) {
          bas--;
          tus.push('jump');
        } else if (B.floor && !geri) {
          const duvar = dolu(at(x + 22, y)),
            bosluk = !'#='.includes(at(x + 16, y + 20)) || at(x + 40, y + 4) === '^',
            yakin =
              b.d &&
              enemies.some(e => {
                const p = e.d.get('position');
                return Math.abs(p.y - y) < 40 && p.x - x > -10 && p.x - x < b.d;
              });
          if (duvar || bosluk) {
            bas = 40;
            tus.push('jump');
          } else if (yakin) {
            bas = b.u;
            tus.push('jump');
          }
        }
      }
      k.step(new Set(tus));
      if (k.oy.kare) k.oy.kare();
      for (const en of enemies) {
        const pv = V(B.pos.x, B.pos.y);
        if (k.hasFn('update_enemy')) k.call('update_enemy', [en.d, k.oy.gordu(en, pv), new GD.F(DT)]);
        const q = en.d.get('position'),
          h = en.d.get('velocity'),
          kat = k.oy.hizKat(en);
        en.d.set('position', V(q.x + h.x * kat * DT, q.y + h.y * kat * DT));
        k.oy.yuru(en, q);
        const p = en.d.get('position');
        if (Math.abs(p.x - B.pos.x) < 24 && Math.abs(p.y - B.pos.y) < 28) return 'vur';
      }
      if (
        vur ||
        lv.spikes.some(
          s =>
            Math.abs(B.pos.x - s.x - s.w / 2) < B.w / 2 + s.w / 2 &&
            Math.abs(B.pos.y - s.y - s.h / 2) < B.h / 2 + s.h / 2,
        )
      )
        return 'vur';
      const X = lv.exit;
      if (
        X &&
        Math.abs(B.pos.x - X.x - X.w / 2) < B.w / 2 + X.w / 2 &&
        Math.abs(B.pos.y - X.y - X.h / 2) < B.h / 2 + X.h / 2
      )
        return 'gec';
    }
    return 'tak';
  }
  const bellek = new Map();
  function oynat(rows, src) {
    const an = rows.join('');
    if (bellek.has(an)) return bellek.get(an);
    const s = BOT.map(b => tur(rows, src, b)),
      say = q => s.filter(x => x === q).length,
      r = {
        n: BOT.length,
        gecen: say('gec'),
        vurulan: say('vur'),
        takilan: say('tak'),
        kor: tur(rows, src, { d: 0, u: 0, w: 0 }) === 'vur',
      };
    if (bellek.size > 80) bellek.clear();
    bellek.set(an, r);
    return r;
  }
  Object.assign(root.ODA, { oynat, BOTLAR: BOT, botTur: tur });
})(typeof window !== 'undefined' ? window : globalThis);

;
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

;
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

;
/* editor.js — telefon için GDScript editörü: renklendirme, öneri çubuğu, simge çubuğu, kendi geri al/yinele geçmişi, canlı hata işareti. */
(function (root) {
  'use strict';
  const GD = root.GD;
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const KW =
    'var const func return if elif else for in while break continue pass match true false null and or not class extends signal enum self'.split(
      ' ',
    );
  const KWS = new Set(KW),
    TYPES = new Set('int float bool String Array Dictionary Vector2 Vector2i Node CharacterBody2D Input'.split(' '));
  const NOARG = new Set(
    'size is_empty clear reverse sort duplicate keys values pop_back pop_front length normalized to_upper to_lower move_and_slide is_on_floor is_on_wall is_on_wall_only is_on_ceiling get_wall_normal randf randi front back shuffle max min'
      .split(' ')
      .filter(x => x !== 'max' && x !== 'min'),
  );
  const BODY = [
    'velocity',
    'position',
    'move_and_slide',
    'is_on_floor',
    'is_on_wall',
    'is_on_wall_only',
    'is_on_ceiling',
    'get_wall_normal',
  ];
  const FUNCS = Object.keys(GD.BUILTINS),
    METH = [
      ...new Set([
        ...Object.keys(GD.ARRAY_M),
        ...Object.keys(GD.DICT_M),
        ...Object.keys(GD.STR_M),
        ...Object.keys(GD.VEC_M),
        'emit',
        'connect',
        'new',
        'x',
        'y',
      ]),
    ];
  const COMMON = [
    'append',
    'size',
    'has',
    'get',
    'is_empty',
    'x',
    'y',
    'filter',
    'map',
    'emit',
    'connect',
    'normalized',
    'distance_to',
    'direction_to',
    'length',
    'erase',
    'keys',
    'pop_front',
    'remove_at',
    'add_child',
    'queue_free',
    'instantiate',
    'global_position',
    'text',
  ];
  const INPUT = ['get_axis', 'is_action_pressed', 'is_action_just_pressed', 'is_action_just_released', 'get_vector'],
    ACT = ['ui_left', 'ui_right', 'ui_up', 'ui_down', 'ui_cancel', 'ui_accept', 'jump', 'dash', 'attack'],
    VEC = ['ZERO', 'LEFT', 'RIGHT', 'UP', 'DOWN', 'ONE'];
  const PROPS = new Set(['x', 'y', 'velocity', 'position', 'global_position', 'text', ...VEC]);
  const NODE = [
    'add_child',
    'queue_free',
    'get_node',
    'get_children',
    'get_child_count',
    'get_tree',
    'create_tween',
    'is_instance_valid',
    'position',
    'global_position',
    'await',
    'preload',
  ];
  const SNIP = [
    ['var', 'var '],
    ['func', 'func '],
    ['if', 'if '],
    ['for', 'for '],
    ['return', 'return '],
    ['print()', 'print()'],
    ['while', 'while '],
    ['else:', 'else:'],
    ['in range()', 'in range()'],
  ];
  const SYMS = [
    ['⇥', '\t', 'Tab'],
    ['⇤', 'OUT', 'Girintiyi azalt'],
    ['↶', 'UNDO', 'Geri al'],
    ['↷', 'REDO', 'Yinele'],
    ['( )', '()'],
    ['[ ]', '[]'],
    [':', ':'],
    ['" "', '""'],
    ['=', ' = '],
    ['.', '.'],
    [',', ', '],
    ['_', '_'],
    ['+', ' + '],
    ['-', ' - '],
    ['*', ' * '],
    ['/', ' / '],
    ['<', ' < '],
    ['>', ' > '],
    ['{ }', '{}'],
    ['!', '!'],
    ['%', '%'],
    ['#', '# '],
    ['Uzun satırı böl', 'SAR', 'Uzun satırları böl'],
  ];
  const TOK = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b\d[\d_]*(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)/gu;
  function hl(src) {
    let o = '',
      p = 0,
      m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(src))) {
      o += esc(src.slice(p, m.index));
      p = TOK.lastIndex;
      const w = m[0],
        c = m[1]
          ? 'c'
          : m[2]
            ? 's'
            : m[3]
              ? 'n'
              : KWS.has(w)
                ? 'k'
                : TYPES.has(w)
                  ? 't'
                  : src[p] === '('
                    ? 'f'
                    : /^[A-ZÇĞİÖŞÜ_0-9]{2,}$/.test(w)
                      ? 'n'
                      : '';
      o += c ? `<i class="${c}">${esc(w)}</i>` : esc(w);
    }
    return o + esc(src.slice(p)) + '\n';
  }
  /* imlecin solundaki metne göre öneriler: {pre, list:[[etiket, eklenecek]]} */
  function suggest(src, pos) {
    const ls = src.lastIndexOf('\n', pos - 1) + 1,
      line = src.slice(ls, pos);
    let q = '',
      i = 0;
    for (; i < line.length; i++) {
      const c = line[i];
      if (q) {
        if (c === '\\') i++;
        else if (c === q) q = '';
      } else if (c === '"' || c === "'") q = c;
      else if (c === '#') return { pre: '', list: [] };
    }
    const pre = (line.match(/[\p{L}_][\p{L}\p{N}_]*$/u) || [''])[0],
      before = line.slice(0, line.length - pre.length);
    const pick = a => a.filter(w => w.startsWith(pre) && w !== pre).slice(0, 12);
    if (q) return { pre, list: /Input\.\w+\([^)]*$/.test(line) ? pick(ACT).map(w => [w, w]) : [] };
    const fn = w => [w + '()', w + '()'];
    if (/(^|[^\d\s])\.$/.test(before) || /[\p{L}_)\]"]\d*\.$/u.test(before)) {
      if (/\bInput\.$/.test(before)) return { pre, list: pick(INPUT).map(fn) };
      if (/\bVector2i?\.$/.test(before)) return { pre, list: pick(VEC).map(w => [w, w]) };
      const en = before.match(/([\p{L}_][\p{L}\p{N}_]*)\.$/u),
        em = en && src.match(new RegExp('enum\\s+' + en[1] + '\\s*\\{([^}]*)\\}'));
      if (em)
        return {
          pre,
          list: pick(
            em[1]
              .split(',')
              .map(x => x.split('=')[0].trim())
              .filter(Boolean),
          ).map(w => [w, w]),
        };
      return {
        pre,
        list: pick([...new Set([...COMMON, ...(pre ? METH : [])])]).map(w => (PROPS.has(w) ? [w, w] : fn(w))),
      };
    }
    if (!pre) return { pre, list: SNIP.map(s => s.slice()) };
    if (/\b(var|const|func|class|enum|signal|for)\s+$/.test(before))
      return {
        pre,
        list:
          pre === 'i'
            ? []
            : pick(/func\s+$/.test(before) ? ['_ready', '_physics_process', '_process', '_init'] : []).map(w => [
                w,
                w === '_ready' || w === '_init' ? w + '():' : w + '(delta):',
              ]),
      };
    const funcs = new Set([...src.matchAll(/func\s+([\p{L}_][\p{L}\p{N}_]*)/gu)].map(m => m[1]));
    const own = new Set();
    const rest = src.slice(0, pos - pre.length) + ' ' + src.slice(pos).replace(/^[\p{L}\p{N}_]+/u, '');
    for (const m of rest.replace(/#[^\n]*|"[^"\n]*"|'[^'\n]*'/g, ' ').matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu))
      if (m[0].length > 2 && !KWS.has(m[0])) own.add(m[0]);
    /* deyim başlatan sözcükler yalnızca satır başında önerilir */
    const kw = before.trim()
      ? KW.filter(w => /^(and|or|not|in|if|else|true|false|null|self|func|pass|return)$/.test(w))
      : KW;
    const all = [
      ...new Set([
        ...own,
        ...kw,
        ...(/CharacterBody2D/.test(src) ? BODY : []),
        ...(/extends \w*(Node|Area|Body|Control|Layer|Label)|\$|@onready/.test(src) ? NODE : []),
        ...TYPES,
        ...FUNCS,
      ]),
    ];
    const isF = w =>
      funcs.has(w) ||
      (GD.BUILTINS[w] && !TYPES.has(w)) ||
      ((BODY.includes(w) || NODE.includes(w)) && !PROPS.has(w) && w !== 'await');
    return {
      pre,
      list: pick(all)
        .map(w =>
          /^_(ready|physics_process|process)$/.test(w)
            ? null
            : isF(w)
              ? fn(w)
              : [
                  w,
                  /^(var|const|func|return|if|elif|for|in|while|match|and|or|not|class|extends|signal|enum)$/.test(w)
                    ? w + ' '
                    : w === 'else'
                      ? 'else:'
                      : w,
                ],
        )
        .filter(Boolean),
    };
  }

  const SAR = 'gdkoc.sar';
  /* iPhone'da textarea yazının iki yanına kaldırılamayan bir boşluk koyar. Ölçülür ki alttaki renkli yazıyla aynı yerden bölünsün. */
  let icBos = -1;
  function icBosluk(host) {
    if (icBos >= 0) return icBos;
    const t = document.createElement('textarea'),
      s = document.createElement('span'),
      st =
        'position:absolute;visibility:hidden;left:0;top:0;font:16px/20px monospace;letter-spacing:0;padding:0;border:0;margin:0;';
    s.style.cssText = st + 'white-space:pre';
    s.textContent = t.value = 'aaaaaaaaaa';
    t.style.cssText =
      st +
      'height:0;min-height:0;white-space:pre-wrap;overflow-wrap:break-word;overflow:hidden;box-sizing:content-box;resize:none';
    host.append(s, t);
    const w = Math.ceil(s.getBoundingClientRect().width);
    let e = 0;
    if (w) {
      for (; e < 13; e++) {
        t.style.width = w + e + 'px';
        if (t.scrollHeight < 30) break;
      }
      icBos = e > 12 ? 0 : e >> 1;
    }
    s.remove();
    t.remove();
    return Math.max(icBos, 0);
  }
  function Editor(host, code, onChange, onRun, ders) {
    host.innerHTML = `<div class="edbar"><div class="sugr"><div class="sug" data-dil="yok" aria-label="Öneriler"></div>${onRun ? '<button type="button" class="ekrun" aria-label="Kodu çalıştır"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500l12 7.500-12 7.500z" fill="currentColor"/></svg></button>' : ''}</div><div class="syms" role="toolbar" aria-label="Simgeler">${SYMS.map((s, i) => `<button type="button" data-i="${i}" aria-label="${esc(s[2] || s[0])}">${esc(s[0])}</button>`).join('')}</div></div>
    <div class="ed"><pre class="gut" aria-hidden="true"></pre><div class="edc"><div class="errln" hidden></div><pre class="hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Kod editörü. Çıkmak için Escape, sonra Tab. Çalıştırmak için Ctrl ve Enter."></textarea></div></div><p class="edmsg" role="status" hidden></p>`;
    const $ = s => host.querySelector(s),
      ta = $('textarea'),
      gut = $('.gut'),
      pre = $('.hl'),
      errEl = $('.errln'),
      msg = $('.edmsg'),
      sug = $('.sug');
    ta.value = code;
    let errLine = 0,
      soft = false,
      chk = 0,
      H = [{ v: code, a: 0, b: 0 }],
      hi = 0,
      lastT = 0,
      lines = -1;
    let dokun = false; /* düğmeyle yazılırken imlecin satırı işaretli durur */
    const lh = () => parseFloat(getComputedStyle(ta).lineHeight) || 25;
    /* sar: uzun satır yana taşmaz, altına bölünür. Telefonda açık başlar, seçim bu cihazda kalır. */
    let sar = root.innerWidth < 700;
    try {
      const s = localStorage.getItem(SAR);
      if (s) sar = s === '1';
    } catch (e) {
      /* yok */
    }
    const ed = $('.ed'),
      sarBtn = $(`[data-i="${SYMS.findIndex(s => s[1] === 'SAR')}"]`);
    const sarKur = () => {
      const ic = icBosluk(document.body);
      ta.style.marginInline = -ic + 'px';
      ta.style.width = `calc(100% + ${ic * 2}px)`;
      ed.classList.toggle('sar', sar);
      ta.wrap = sar ? 'soft' : 'off';
      sarBtn.setAttribute('aria-pressed', sar);
      lines = -1;
      if (sar) {
        ta.scrollLeft = 0;
        pre.style.transform = '';
      }
    };
    /* bölünmüş satırların yüksekliği ölçülür, numaralar ve hata çizgisi ona göre yerleşir */
    const fitSar = () => {
      const v = ta.value,
        n = v.split('\n').length;
      lines = n;
      pre.innerHTML = hl(v)
        .replace(/\n$/, '')
        .split('\n')
        .map(l => `<div>${l || ' '}</div>`)
        .join('');
      const h = lh(),
        kat = [...pre.children].map(d => Math.max(1, Math.round(d.offsetHeight / h)));
      gut.innerHTML = kat
        .map(
          (k, i) =>
            `<span class="${i + 1 === errLine ? (soft ? 'warn' : 'err') : dokun && i + 1 === caretLine() ? 'imlec' : ''}">${i + 1}</span>` +
            '\n<i>↪</i>'.repeat(k - 1),
        )
        .join('\n');
      ta.style.height = Math.max(kat.reduce((a, b) => a + b, 0) * h + 40, 220) + 'px';
      errEl.hidden = !errLine || errLine > n;
      errEl.className = 'errln' + (soft ? ' warn' : '');
      if (!errEl.hidden) {
        errEl.style.top = 12 + kat.slice(0, errLine - 1).reduce((a, b) => a + b, 0) * h + 'px';
        errEl.style.height = kat[errLine - 1] * h + 'px';
      }
    };
    const fit = () => {
      if (sar) return fitSar();
      errEl.style.height = '';
      const v = ta.value,
        n = v.split('\n').length;
      if (n !== lines) {
        lines = n;
        gut.innerHTML = Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join('\n');
        ta.style.height = Math.max(n * lh() + 40, 220) + 'px';
      }
      [...gut.children].forEach((s, i) => {
        s.className = i + 1 === errLine ? (soft ? 'warn' : 'err') : dokun && i + 1 === caretLine() ? 'imlec' : '';
      });
      pre.innerHTML = hl(v);
      errEl.hidden = !errLine || errLine > n;
      errEl.className = 'errln' + (soft ? ' warn' : '');
      if (errLine) errEl.style.top = 12 + (errLine - 1) * lh() + 'px';
    };
    const setErr = (l, m, sf) => {
      errLine = l || 0;
      soft = !!sf;
      msg.hidden = !m;
      msg.textContent = m || '';
      fit();
    };
    const caretLine = () => ta.value.slice(0, ta.selectionStart).split('\n').length;
    const check = () => {
      let l = 0,
        m = '';
      try {
        const pr = GD.parse(ta.value),
          h = window.GDDenetle && window.GDDenetle.denetle(pr, ders);
        if (h) throw h;
      } catch (e) {
        l = e.line > 0 ? e.line : 0;
        m = e.message;
      }
      if (l && l === caretLine() && document.activeElement === ta) return; /* yazılmakta olan satıra karışma */
      if (l) setErr(l, 'Satır ' + l + ': ' + m, true);
      else if (soft) setErr(0);
    };
    const showSug = () => {
      const s = suggest(ta.value, ta.selectionStart);
      sug.innerHTML = s.list
        .map(
          (x, i) =>
            `<button type="button" data-s="${i}">${s.pre && x[0].startsWith(s.pre) ? '<b>' + esc(s.pre) + '</b>' + esc(x[0].slice(s.pre.length)) : esc(x[0])}</button>`,
        )
        .join('');
      sug.scrollLeft = 0;
      sug.s = s;
    };
    const push = () => {
      const now = Date.now(),
        top = H[hi],
        st = { v: ta.value, a: ta.selectionStart, b: ta.selectionEnd };
      if (st.v === top.v) return;
      const small = Math.abs(st.v.length - top.v.length) === 1 && !/\s/.test(st.v[st.a - 1] || ' ');
      H = H.slice(0, hi + 1);
      if (small && now - lastT < 700 && hi > 0) H[hi] = st;
      else {
        H.push(st);
        if (H.length > 200) H.shift();
      }
      hi = H.length - 1;
      lastT = now;
    };
    const changed = () => {
      if (errLine && !soft) setErr(0);
      else fit();
      onChange(ta.value);
      showSug();
      clearTimeout(chk);
      chk = setTimeout(check, 900);
    };
    const jump = d => {
      const n = hi + d;
      if (n < 0 || n >= H.length) return;
      hi = n;
      lastT = 0;
      ta.value = H[hi].v;
      ta.focus();
      ta.setSelectionRange(H[hi].a, H[hi].b);
      changed();
    };
    const ins = t => {
      ta.focus();
      ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end');
      push();
      changed();
    };

    if (onRun) $('.ekrun').addEventListener('click', onRun);
    /* Klavye açıkken üst başlık çekilir, koda yer kalır */
    ta.addEventListener('focus', () => document.body.classList.add('yaz'));
    ta.addEventListener('blur', () => document.body.classList.remove('yaz'));
    const sync = () => {
      pre.style.transform = 'translateX(' + -ta.scrollLeft + 'px)';
    };
    ta.addEventListener('scroll', sync);
    ta.addEventListener('input', () => {
      push();
      changed();
      sync();
    });
    ta.addEventListener('beforeinput', e => {
      if (e.inputType === 'historyUndo') {
        e.preventDefault();
        jump(-1);
      } else if (e.inputType === 'historyRedo') {
        e.preventDefault();
        jump(1);
      }
    });
    document.addEventListener('selectionchange', function f() {
      if (!ta.isConnected) return document.removeEventListener('selectionchange', f);
      if (document.activeElement === ta) showSug();
    });
    /* Tab: seçili satırların hepsini içeri alır. Shift + Tab ve ⇤ geri çeker. Seçim aynı satırlarda kalır. */
    const girinti = geri => {
      const v = ta.value,
        s = ta.selectionStart,
        e = ta.selectionEnd,
        a = v.lastIndexOf('\n', s - 1) + 1,
        sn = e > s && v[e - 1] === '\n' ? e - 1 : e;
      let b = v.indexOf('\n', sn);
      if (b < 0) b = v.length;
      const es = v.slice(a, b).split('\n'),
        ys = es.map(l => (geri ? l.replace(/^(\t| {1,4})/, '') : l.trim() || es.length === 1 ? '\t' + l : l)),
        y = ys.join('\n');
      ta.focus();
      if (y === v.slice(a, b)) return;
      const ilk = ys[0].length - es[0].length;
      ta.setRangeText(y, a, b, 'end');
      ta.setSelectionRange(Math.max(a, s + ilk), Math.max(a, e + y.length - (b - a)));
      push();
      changed();
    };
    let cik = false;
    ta.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) {
        e.preventDefault();
        jump(e.shiftKey || e.key.toLowerCase() === 'y' ? 1 : -1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (onRun) onRun();
        return;
      }
      /* Escape'ten sonraki Tab girinti yazmaz, editörden çıkar */
      if (e.key === 'Escape') {
        cik = true;
        return;
      }
      const cikis = cik;
      if (e.key !== 'Shift') cik = false;
      if (e.key === 'Tab') {
        if (cikis) return;
        e.preventDefault();
        const s = sug.s;
        if (e.shiftKey || ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n')) girinti(e.shiftKey);
        else if (s && s.pre && s.list.length && ta.selectionStart === ta.selectionEnd) take(0);
        else ins('\t');
      } else if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        const v = ta.value,
          p = ta.selectionStart,
          ls = v.lastIndexOf('\n', p - 1) + 1,
          line = v.slice(ls, p),
          ind = (line.match(/^[\t ]*/) || [''])[0];
        ins('\n' + ind + (/:\s*(#.*)?$/.test(line) ? '\t' : ''));
      }
    });
    const take = i => {
      const s = sug.s,
        x = s && s.list[i];
      if (!x) return;
      const p = ta.selectionStart;
      ta.focus();
      ta.setSelectionRange(p - s.pre.length, p);
      let t = x[1];
      const call = t.endsWith('()');
      if (call && ta.value[p] === '(') t = t.slice(0, -2);
      ins(t);
      if (t.endsWith('()') && !NOARG.has(t.slice(0, -2))) {
        const q = ta.selectionStart - 1;
        ta.setSelectionRange(q, q);
        H[hi].a = H[hi].b = q;
        showSug();
      }
    };
    host.querySelector('.edbar').addEventListener('pointerdown', e => {
      if (e.target.closest('button') && e.pointerType === 'mouse') e.preventDefault();
    });
    host.querySelector('.edbar').addEventListener('mousedown', e => {
      if (e.target.closest('button')) e.preventDefault();
    });
    sug.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) take(+b.dataset.s);
    });
    $('.syms').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const t = SYMS[+b.dataset.i][1];
      if (t === 'UNDO') return jump(-1);
      if (t === 'REDO') return jump(1);
      if (t === 'SAR') {
        sar = !sar;
        try {
          localStorage.setItem(SAR, sar ? '1' : '0');
        } catch (e2) {
          /* yok */
        }
        sarKur();
        fit();
        return;
      }
      if (t === 'OUT') return girinti(true);
      if (t === '\t' && ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n')) return girinti(false);
      ins(t);
      if (t.length === 2 && '([{"'.includes(t[0])) {
        const q = ta.selectionStart - 1;
        ta.setSelectionRange(q, q);
      }
    });
    /* Klavye açmadan satır ekler. İfadeler ([[oku()]] gibi) imlecin yerine, komutlar yeni satıra yazılır. */
    const satir = () => {
      const v = ta.value,
        p = ta.selectionStart,
        a = v.lastIndexOf('\n', p - 1) + 1;
      let b = v.indexOf('\n', p);
      if (b < 0) b = v.length;
      return { a, b, t: v.slice(a, b) };
    };
    const koy = (a, b, t, geri) => {
      ta.setRangeText(t, a, b, 'end');
      const q = a + t.length - (geri || 0);
      ta.setSelectionRange(q, q);
      push();
      changed();
      fit();
    };
    const ekle = t => {
      dokun = document.activeElement !== ta;
      const bos = /\((x|direction)\)$/.test(t);
      t = t.replace(/\((x|direction)\)$/, '()');
      if (/^(front_clear|left_clear|right_clear|front_safe|at_door|has_screw|read|position|map)\(\)$/.test(t))
        koy(ta.selectionStart, ta.selectionEnd, t);
      else {
        const s = satir(),
          dolu = s.t.trim() && s.t.trim() !== 'pass',
          once =
            ta.value
              .slice(0, dolu ? s.b : s.a)
              .split('\n')
              .filter(l => l.trim())
              .pop() || '';
        const g =
          !dolu && /\S|^[\t ]+$/.test(s.t)
            ? /^[\t ]*/.exec(s.t)[0]
            : /^[\t ]*/.exec(once)[0] + (/:\s*(#.*)?$/.test(once) ? '\t' : '');
        if (/^(elif\b|else:)/.test(t) && !dolu && g) koy(s.a, s.b, g.slice(1) + t);
        else if (dolu) koy(s.b, s.b, '\n' + (/^(func|class|signal|const)\b/.test(t) ? '\n' : g) + t, bos ? 1 : 0);
        else koy(s.a, s.b, g + t, bos ? 1 : 0);
      }
      if (bos) ta.focus();
    };
    const sil = () => {
      dokun = document.activeElement !== ta;
      const s = satir(),
        i = s.a > 0 ? s.a - 1 : 0;
      koy(i, s.a > 0 ? s.b : Math.min(ta.value.length, s.b + 1), '');
    };
    ta.addEventListener('focus', () => {
      dokun = false;
      fit();
      if (root.matchMedia && matchMedia('(pointer: coarse)').matches)
        setTimeout(() => {
          if (document.activeElement === ta) satira(caretLine());
        }, 450);
    }); /* klavye açılınca yazılan satır görünür kalsın */
    sarKur();
    fit();
    showSug();
    if (root.ResizeObserver) {
      let en = 0;
      new ResizeObserver(() => {
        const w = ta.clientWidth;
        if (w !== en) {
          en = w;
          if (sar && w) fit();
        }
      }).observe(ta);
    }
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => {
        if (ta.isConnected) {
          lines = -1;
          fit();
        }
      });
    /* satırı, yapışık çubukların altında kalan yerin üst yarısına getirir */
    const satira = l => {
      const s = gut.querySelectorAll('span')[l - 1];
      if (!s) return;
      const y = s.getBoundingClientRect(),
        ust = $('.edbar').getBoundingClientRect(),
        vv = root.visualViewport,
        h = vv ? vv.height : innerHeight,
        bar = Math.max(ust.height + (parseFloat(getComputedStyle($('.edbar')).top) || 0), 0);
      if (y.top < Math.max(bar, ust.bottom) + 8 || y.bottom > h - 90)
        scrollBy({ top: y.top - bar - (h - bar) * 0.3, behavior: 'instant' });
    };
    const api = {
      /* pencere boyutu değişip ekran yeniden çizilince geri alma geçmişi ve imleç kaybolmasın */
      durum: () => ({
        H,
        hi,
        a: ta.selectionStart,
        b: ta.selectionEnd,
        odak: document.activeElement === ta,
        kod: ta.value,
      }),
      don: d => {
        if (!d || d.kod !== ta.value) return;
        H = d.H;
        hi = d.hi;
        lastT = 0;
        ta.setSelectionRange(d.a, d.b);
        if (d.odak) ta.focus({ preventScroll: true });
      },
      /* editörün üstündeki "Kodu sıfırla" satırı. bas: ilk kod, bitti: sıfırlanınca çağrılır.
       sor verilirse iş ona kalır (ders: ilerlemiş adım varsa önce onay sorar). Sıfırlanınca yanında geri alma düğmesi çıkar. */
      sifirKur: ({ bas, bitti, sor, geri }) => {
        const r = document.createElement('div'),
          T = root.T;
        r.className = 'edust';
        r.innerHTML = `<button type="button" class="btn ghost small" data-geri hidden>${T('Önceki kodum')}</button><button type="button" class="btn ghost small" data-sifir>${T('Kodu sıfırla')}</button>`;
        const [g, b] = r.children;
        let once = '';
        const al = () => {
          g.hidden = false;
        };
        b.onclick = () => {
          if (sor) return sor(r, al);
          if (ta.value === bas) return;
          once = ta.value;
          api.set(bas);
          api.mark(0);
          al();
          if (bitti) bitti();
        };
        g.onclick = () => {
          if (geri) return geri();
          const v = ta.value;
          api.set(once);
          once = v;
          if (bitti) bitti();
        };
        host.before(r);
        return r;
      },
      ekle,
      sil,
      sona: () => {
        const v = ta.value.replace(/\s+$/, '');
        ta.setSelectionRange(v.length, v.length);
        dokun = true;
        fit();
      },
      get: () => ta.value,
      sigdir: () => fit(),
      set: v => {
        ta.value = v;
        lastT = 0;
        push();
        changed();
      },
      mark: l => {
        clearTimeout(chk);
        setErr(l || 0);
      },
      odak: () => ta.focus({ preventScroll: true }),
      goto: l => {
        const ls = ta.value.split('\n');
        let p = 0;
        for (let i = 0; i < l - 1 && i < ls.length; i++) p += ls[i].length + 1;
        ta.focus({ preventScroll: true });
        p += (ls[l - 1] || '').length;
        ta.setSelectionRange(p, p);
        /* satır seçilmez: seçilseydi ilk tuş onu silerdi */ satira(l);
        setTimeout(() => {
          if (document.activeElement === ta) satira(l);
        }, 450); /* klavye açılınca yer değişir */
      },
    };
    return (Editor.son = api);
  }
  root.Editor = Editor;
  Editor.hl = hl;
  Editor.suggest = suggest;
})(typeof window !== 'undefined' ? window : globalThis);

;
/* stage.js — mekanik dersleri için canlı oyun sahnesi.
   Kullanıcının betiği oyuncuyu sürer; sahne para, diken, düşman, mermi, kamera, efektleri yönetir.
   Sözleşme: para_toplandi(), hasar_al(kaynak), can, dokunulmaz, mermiler, mermi_isabet(),
   dusman_guncelle(d, oyuncu, delta), kamera_guncelle(hedef, delta), sarsinti, puan, kombo, Durum/durum.
   Oyun hissi (hepsi isteğe bağlı): olcek (Vector2), donma ve parlama (saniye), ekran_kayma (Vector2, piksel), hedef_kirildi().
   Oyunum (views.js) sim.oy verir (game_extras.js, Bolum): iksir, sandık, hayalet gibi ekler. Derslerde yoktur, o satırlar çalışmaz.
   vis seçenekleri: ayar, kiyas, ornek, yaz, sade, hedefCan, yenile, olcer, olcum (ayrıntısı Stage'in başında). */
(function (root) {
  'use strict';
  const VW = 640,
    VH = 360;
  const BASE = { coin: '#ffc22e', hero: '#2fb183', target: '#ef7a3c' },
    RY = 'Rubik, sans-serif';
  /* Oyuncu. o: x, by (ayak), w, h (24x32'ye göre ezilme), face, vx, vy, floor, ph, flash */
  function hero(c, o, sk) {
    const kosu = o.anim
      ? o.anim === 'run'
        ? Math.floor(o.t / 8) % 2
        : o.anim !== 'idle' && sk.renk.k[2]
      : o.floor
        ? Math.abs(o.vx) > 20 && Math.floor(o.ph * 2) % 2
        : sk.renk.k[2];
    root.PX.kahraman(c, sk.renk.k, o.x, o.by + 1, 44, {
      en: o.w / 24,
      uz: o.h / 32,
      yon: o.face,
      adim: kosu,
      beyaz: o.flash,
    });
  }
  function coin(c, x, y, s, sk) {
    if (sk.para.id === 'elmas') root.PX.ciz(c, 't', 67, x - 14, y - 14, 28, 28);
    else root.PX.ciz(c, 't', s > 0.5 ? 151 : 152, x - 14, y - 14, 28, 28);
  }
  function bullet(c, x, y, dx, dy, t, sk) {
    const te = sk.mermi.id === 'alev',
      b = te ? 26 : 18;
    c.save();
    c.translate(x, y);
    c.rotate((dx < 0 ? -1 : 1) * t * 0.3);
    root.PX.ciz(c, te ? 'c' : 'i', te ? 8 : 99, -b / 2, -b / 2, b, b);
    c.restore();
  }
  /* oda parçaları, (X, Y) karenin sol üstü. durum: yay basılı, bayrak alınmış */
  function parca(c, h, X, Y, durum) {
    const P = root.PX,
      T = 32;
    if (h === 'Y') P.ciz(c, 't', durum ? 107 : 108, X, Y, T, T);
    else if (h === 'A') P.ciz(c, 't', 27, X, Y, T, T);
    else if (h === 'D') P.ciz(c, 't', 28, X, Y, T + 0.5, T + 0.5);
    else if (h === 'K') {
      P.ciz(c, 't', 131, X, Y, T, T);
      if (durum) P.ciz(c, 't', 111, X, Y - 6, T, T);
    }
  }
  function foe(c, x, by, sq, dir, t, sk, renk) {
    if (sk.dusman.id === 'yarasa' && !renk) {
      root.PX.ciz(c, 'c', [24, 25, 26, 25][Math.floor(t / 6) % 4], x - 21, by - 42 + Math.sin(t * 0.12) * 3, 42, 42, {
        ters: dir > 0,
      });
      return;
    }
    const w = 38 * (1 + sq),
      h = 38 * (1 - sq);
    root.PX.ciz(c, 'd', 108, x - w / 2, by - h + 2, w, h, { ters: dir < 0, renk: renk ? renk[0] : '#9a62e0' });
  }
  /* gökyüzü ve düz zemin: koleksiyon, boss ve tanıtım sahneleri */
  function arka(c, W, H, tema, gy, s) {
    const Z = root.PX.tema(tema),
      b = s * 2.6;
    root.PX.gok(c, W, H, Z.gok, gy - b * 1.02, b, 0, Z.carp);
    for (let y = gy, i = 0; y < H; y += s, i++)
      for (let x = 0; x < W; x += s)
        root.PX.zemin(c, Z.zemin, x, y, s + 0.5, i > 0, true, true, true, Z.karo && { carp: Z.karo });
  }
  const LABELS = {
    ui_left: '◀',
    ui_right: '▶',
    ui_up: '▲',
    ui_down: '▼',
    jump: 'Zıpla',
    dash: 'Dash',
    attack: 'Ateş',
    ui_accept: 'Tamam',
  };

  /* Sahnenin kendi stilleri: sürgüler, iki yönlü düğme, print kutusu */
  const CSS = `.skiyas{display:grid;grid-template-columns:1fr 1fr;max-width:420px;margin:0 0 12px;border-radius:14px;overflow:hidden;box-shadow:inset 0 0 0 2px var(--line)}
.skiyas button{min-height:48px;padding:0 8px;border:0;background:none;color:var(--ink);font:550 16px var(--el);touch-action:manipulation}
.skiyas [aria-pressed=true]{background:var(--acc);color:var(--aink);font-weight:650}
.sayar{margin:16px 0 0;max-width:560px}.sayar label{display:grid;grid-template-columns:1fr auto;font:600 16px/1.3 var(--el);color:var(--ink)}
.sayar output{font:700 17px var(--mono);font-variant-numeric:tabular-nums}.sayar label.yok{color:var(--muted)}
.sayar input{grid-column:1/-1;-webkit-appearance:none;appearance:none;width:100%;height:46px;margin:0 0 4px;background:none;cursor:pointer}
.sayar input::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:var(--line)}.sayar input::-moz-range-track{height:12px;border-radius:6px;background:var(--line)}
.sayar input::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:32px;margin-top:-10px;border-radius:11px;border:0;box-shadow:inset 0 -4px 0 var(--accd);background:var(--acc)}
.sayar input::-moz-range-thumb{width:28px;height:28px;border-radius:11px;border:0;box-shadow:inset 0 -4px 0 var(--accd);background:var(--acc)}
.sayar input:disabled{opacity:.4}.sayar .pad{margin-top:4px}
.scikti{margin:14px 0 0}.scikti b{font:600 15px var(--el);color:var(--muted)}
.scikti pre{height:82px;margin:4px 0 0;padding:8px 12px;box-sizing:border-box;overflow:hidden;font:15px/22px var(--mono);white-space:pre;text-overflow:ellipsis;background:var(--code);color:var(--codeink);border-radius:12px}
#zor{margin-bottom:12px}.modlar .ac{margin-left:auto;min-width:86px;min-height:44px;padding:0 10px 4px;border:0;border-radius:11px;background:var(--yuz);box-shadow:inset 0 0 0 2px var(--line),inset 0 -4px 0 var(--line);color:var(--ink);font:550 15px var(--el);touch-action:manipulation}.modlar .ac[aria-pressed=true]{background:var(--acc);box-shadow:inset 0 -4px 0 var(--accd);color:var(--aink)}
.modlar .bilgi{color:var(--muted)}.modlar .on:has(.ac) small{padding-top:2px}.kalan summary{padding:11px 0;font:600 16px var(--el);cursor:pointer}.kalan .modlar{margin-top:0}
.sureler{width:100%;border-collapse:collapse;margin:8px 0 26px;font:500 16px var(--el);font-variant-numeric:tabular-nums}.sureler th,.sureler td{text-align:left;padding:10px 8px 10px 0;border-bottom:2px solid var(--soft)}.sureler td{font-weight:700}`;
  function stil() {
    if (document.getElementById('stagecss')) return;
    const s = document.createElement('style');
    s.id = 'stagecss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  /* Son üç print satırı. Kodda print varsa kutu baştan açılır, sonra yerinden oynamaz. */
  function Cikti(host) {
    stil();
    const d = document.createElement('div');
    d.className = 'scikti';
    d.hidden = true;
    d.innerHTML = '<b>print çıktısı</b><pre></pre>';
    host.appendChild(d);
    const p = d.querySelector('pre');
    let eski = '';
    return {
      kur: src => {
        d.hidden = !/^[^#\n]*\bprint\w*\(/m.test(src || '');
        eski = p.textContent = '';
      },
      yaz: lines => {
        if (!lines || !lines.length) return;
        const y = lines
          .slice(-3)
          .map(l => String(l).slice(0, 160))
          .join('\n');
        if (y === eski) return;
        eski = p.textContent = y;
        d.hidden = false;
      },
    };
  }

  /* L.vis seçenekleri (hepsi isteğe bağlı):
   ayar: [{ad, min, max, adim, etiket, birim}]  sürgü; betikteki aynı adlı const/var sayısının yerine geçer
   yaz(map)   "Bu sayıları koduma yaz" düğmesi çağırır; map = {AD: sayı}. Kodda bulunamayan adları dizi olarak döndürebilir.
   kiyas: true | {sabit: {AD: sayı}, etiket: ['Efektsiz', 'Efektli'], gorsel: false}  iki yönlü düğme
   ornek: betik metni  "Bitmiş halini dene" düğmesi
   sade: true  sahne kendiliğinden ezme, sarsma, parlatma yapmaz; sadece betiğin dediği olur
   hedefCan: 3 (hedef kaç vuruşta kırılır), yenile: 2 (hedef ve para kaç sn sonra geri gelir)
   bayrak: 'CHECKPOINTS'  betikteki bu listenin sayılarına (yatay yer, piksel) yere bayrak diker; farthest geçtiyse bayrak alınmış görünür
   ayarSonra: true  sürgüler ders bitene kadar gizli durur, api.ayarAc() açar
   Düşman sözlüğünde "warning" true ise düşmanın üstünde ünlem çıkar.
   olcer: [{ad, etiket, max}]  sayıyı çubuk olarak gösterir ; olcum: true  zıplamanın yüksekliğini ve süresini ölçer */
  function Stage(L, host, getSrc) {
    const A = root.AppVis,
      GD = root.GD,
      sk = root.KOC.skinOf(),
      snd = root.KOC.snd;
    const TM = root.PX.tema(L.vis.tema || sk.tema.id),
      KO = TM.karo ? { carp: TM.karo } : undefined;
    const PAL = Object.assign({}, BASE, { hero: sk.renk.c[0], dark: TM.koyu });
    const C = A.canvasIn(host),
      say = A.note(host);
    C.fig.classList.add('stage');
    const O = L.vis,
      AY = O.ayar || [],
      KI = O.kiyas === true ? {} : O.kiyas || null,
      kisitli = root.KOC.calm && root.KOC.calm();
    stil();
    const btns = (L.vis.buttons || ['ui_left', 'ui_right', 'jump']).filter(b => LABELS[b]);
    const dirs = btns.filter(b => b.startsWith('ui_') && b !== 'ui_accept'),
      acts = btns.filter(b => !dirs.includes(b));
    const pad = document.createElement('div');
    pad.className = 'gpad';
    pad.innerHTML = `<div class="gdir${dirs.length > 3 ? ' dort' : ''}">${dirs.map(b => `<button type="button" class="btn ghost" data-k="a:${b}" aria-label="${b}">${LABELS[b]}</button>`).join('')}</div>
    <div class="gact">${acts.map(b => `<button type="button" class="btn ghost" data-k="a:${b}">${LABELS[b]}</button>`).join('')}</div>`;
    host.appendChild(pad);
    const et = (KI && KI.etiket) || ['Efektsiz', 'Efektli'],
      kd = document.createElement('div');
    if (KI) {
      kd.className = 'skiyas';
      kd.setAttribute('role', 'group');
      kd.setAttribute('aria-label', 'Karşılaştır');
      kd.innerHTML = et
        .map((x, i) => `<button type="button" data-e="${i}" aria-pressed="${i === 1}">${x}</button>`)
        .join('');
      host.appendChild(kd);
    }
    const bar = A.controls(host, [
      { k: 'start', t: L.vis.startText || 'Oyna', cls: L.vis.startText ? 'big' : '' },
      ...(O.ornek ? [{ k: 'ornek', t: 'Bitmiş halini dene' }] : []),
      ...(O.dugme || []),
    ]);
    const ad = document.createElement('div'),
      basamak = a => (String(a.adim || 1).split('.')[1] || '').length;
    if (AY.length) {
      ad.className = 'sayar';
      ad.innerHTML =
        AY.map(
          (a, i) =>
            `<label><span>${a.etiket || a.ad}</span><output></output><input type="range" aria-label="${a.etiket || a.ad}" data-i="${i}" min="${a.min}" max="${a.max}" step="${a.adim || 1}"></label>`,
        ).join('') +
        `<div class="pad">${O.yaz ? '<button type="button" class="btn" data-k="yaz">Bu sayıları koduma yaz</button>' : ''}<button type="button" class="btn ghost" data-k="geri">Koddaki sayılara dön</button></div>`;
      host.appendChild(ad);
    }
    ad.hidden = !!O.ayarSonra;
    const cikti = L.vis.make ? null : Cikti(host);
    const held = new Set();
    A.holdButtons(pad, held);
    const unkey = A.keyHeld(held, {
      ArrowLeft: 'ui_left',
      ArrowRight: 'ui_right',
      ArrowUp: 'ui_up',
      ArrowDown: 'ui_down',
      ' ': 'jump',
      w: 'jump',
      a: 'ui_left',
      d: 'ui_right',
      s: 'ui_down',
      ...(O.dugme ? { r: 'geri', p: 'dur', Escape: 'dur' } : {}),
      Shift: 'dash',
      x: 'dash',
      k: 'dash',
      z: 'attack',
      j: 'attack',
    });

    let sim = null,
      stop = null,
      lv = null,
      coins = [],
      targets = [],
      enemies = [],
      parts = [],
      after = [];
    let cam = { x: VW / 2, y: VH / 2 },
      shakeAuto = 0,
      t = 0,
      face = 1,
      land = 0,
      wasFloor = true,
      prevVy = 0,
      prevCan = null,
      hurtFlash = 0;
    const basik = {};
    let overlay = null,
      collected = 0,
      startT = 0,
      err = '',
      runSpeed = 260,
      label = '',
      walkPh = 0;

    /* sürgü ve kıyas durumu */
    let yalin = false,
      ornekMod = false,
      ovr = {},
      taban = {},
      ilk = new Map(),
      kirli = false,
      donuk = 0,
      vurulan = null,
      olc = null,
      yolda = [];
    const gorselsiz = () => yalin && (!KI || KI.gorsel !== false);
    const ses = (n, i) => {
      if (!gorselsiz()) snd(n, i);
    };

    const fnum = v => (v == null ? 0 : GD.num(v));
    const safeGet = n => {
      try {
        return sim && sim.has(n) ? sim.get(n) : null;
      } catch (e) {
        return null;
      }
    };
    const burst = (x, y, n, col, sp, up, g) => {
      if (gorselsiz()) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2,
          s = sp * (0.3 + Math.random());
        parts.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - (up || 0),
          life: 1,
          dec: 0.025 + Math.random() * 0.03,
          col,
          r: 2 + Math.random() * 2.5,
          g: g == null ? 400 : g,
        });
      }
    };

    const kaynak = () => (ornekMod ? O.ornek : getSrc());
    const kurSim = src => new GD.Sim(src, { level: L.vis.level, fallback: L.vis.fallback });
    const degisik = src => {
      const m = Object.assign({}, ovr, yalin && KI && KI.sabit);
      return Object.keys(m).length ? root.sabitYaz(src, m).src : src;
    };
    function kurDegisik() {
      const src = kaynak();
      let s = kurSim(src);
      for (const a of AY) {
        const v = s.has(a.ad) ? s.get(a.ad) : null,
          n = typeof v === 'number' || v instanceof GD.F ? fnum(v) : null;
        if (n !== taban[a.ad]) delete ovr[a.ad]; /* koddaki sayı değişti, artık o geçerli */
        taban[a.ad] = n;
      }
      surgu();
      const d = degisik(src);
      if (d !== src) s = kurSim(d);
      ilk = new Map(s.inst.f);
      return s;
    }
    /* sürgülerin görünen hali */
    function surgu() {
      if (!AY.length) return;
      ad.querySelectorAll('label').forEach((l, i) => {
        const a = AY[i],
          yok = taban[a.ad] == null,
          v = ovr[a.ad] != null ? ovr[a.ad] : yok ? a.min : taban[a.ad],
          g = l.querySelector('input');
        l.classList.toggle('yok', yok);
        g.disabled = yok;
        g.value = v;
        l.querySelector('output').textContent = yok
          ? 'kodunda yok'
          : v.toFixed(basamak(a)) + (a.birim ? ' ' + a.birim : '');
      });
    }
    /* sahneyi baştan başlatmadan sayıları değiştir: yeni sayılarla kurulan boş kopyadan yalnızca değişenleri al */
    function canliYaz() {
      if (!sim || L.vis.make) return;
      try {
        const y = kurSim(degisik(kaynak())),
          say2 = v => typeof v === 'number' || v instanceof GD.F || v instanceof GD.V2;
        for (const [k, v] of y.cls.consts) if (say2(v) && !GD.eq(v, sim.cls.consts.get(k))) sim.cls.consts.set(k, v);
        for (const [k, v] of y.inst.f) if (say2(v) && ilk.has(k) && !GD.eq(v, ilk.get(k))) sim.inst.f.set(k, v);
        ilk = new Map(y.inst.f);
      } catch (e) {
        say('Bu sayılarla kod çalışmadı: ' + e.message);
      }
    }
    function kiyasSec(e) {
      yalin = !e;
      kd.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === (e ? 1 : 0))));
      kirli = true;
    }

    const yeniDusman = (x, y, sozluk) => {
      const d = sozluk || new GD.GDict(),
        p = new GD.V2(x, y);
      d.set('position', p);
      d.set('velocity', new GD.V2(0, 0));
      d.set('state', 0);
      d.set('start', p);
      d.set('time', new GD.F(0));
      d.set('direction', 1);
      return { d, alive: true, sq: 0 };
    };
    function build() {
      if (stop) stop();
      err = '';
      overlay = null;
      parts = [];
      after = [];
      collected = 0;
      hurtFlash = 0;
      donuk = 0;
      vurulan = null;
      olc = null;
      yolda = [];
      kirli = false;
      try {
        if (cikti) cikti.kur(kaynak());
        sim = L.vis.make ? L.vis.make() : kurDegisik();
        if (!sim.level) throw new GD.GDError('Bu sahne bir seviye bekliyor');
      } catch (e) {
        sim = null;
        err = e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : '');
        say('Kodun başlamadı: ' + err);
        snd('no');
        draw();
        return;
      }
      lv = sim.level;
      coins = lv.coins.map(c => ({ x: c.x, y: c.y, ph: Math.random() * 6 }));
      targets = lv.targets.map(c => ({ x: c.x, y: c.y, hp: O.hedefCan || 1 }));
      enemies = lv.enemies.map(e => yeniDusman(e.x, e.y));
      const hs = sim.has('SPEED') ? fnum(safeGet('SPEED')) : 0;
      runSpeed = hs > 0 ? hs : 260;
      const b = sim.body;
      cam = { x: b.pos.x, y: b.pos.y };
      wasFloor = true;
      prevVy = 0;
      prevCan = sim.has('health') ? fnum(safeGet('health')) : null;
      startT = performance.now();
      say(help());
      if (sim.oy) {
        if (O.kur) O.kur(sim);
        sim.oy.bagla({
          coins,
          enemies,
          yeni: yeniDusman,
          burst,
          ses,
          hasar: damage,
          topla: n => {
            if (!sim.hasFn('coin_collected')) collected += n;
            for (let i = 0; i < n; i++) if (sim.hasFn('coin_collected')) sim.call('coin_collected', []);
          },
        });
        if (sim.oy.soz) {
          say(sim.oy.soz);
          sim.oy.soz = '';
        }
      }
      stop = A.loop(tick, draw);
    }
    function help() {
      const klavye = root.matchMedia && matchMedia('(hover: hover)').matches,
        parts2 = [
          !btns.length
            ? klavye
              ? 'Klavye: oklar, boşluk, Shift/X dash, Z ateş.'
              : ''
            : 'Tuşlar: ' +
              btns.map(b => root.T(LABELS[b])).join(' ') +
              (klavye ? ' (klavye: oklar, boşluk, Shift/X dash, Z ateş).' : '.'),
        ];
      if (ornekMod) parts2.unshift('Şu an bitmiş kod çalışıyor.');
      if (kisitli && (sim.has('shake') || sim.has('camera_shake_offset')))
        parts2.push('Cihazında "hareketi azalt" açık, bu yüzden ekranı sallamıyorum; sayılar yine hesaplanıyor.');
      if (coins.length && !O.yenile) parts2.push('Paraları topla.');
      if (lv && lv.exit) parts2.push('Çıkış kapısına ulaş.');
      return parts2.filter(Boolean).join(' ');
    }
    function fail(e) {
      err = e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : '');
      say('Kodun çalışırken durdu: ' + err);
      sim = null;
      snd('no');
      return false;
    }
    function respawn() {
      const b = sim.body;
      b.pos = new GD.V2(lv.start.x, lv.start.y);
      b.vel = new GD.V2(0, 0);
      burst(b.pos.x, b.pos.y, 14, '#fff', 120, 0, 0);
    }
    /* onWin bir nesne döndürürse bitiş yazısını o belirler: { baslik, alt, devam: true (kendiliğinden sürer) } */
    function bitir() {
      if (L.vis.onWin) {
        const r = L.vis.onWin(overlay.time, collected, lv.coins.length, sim);
        if (r) Object.assign(overlay, r);
      }
    }
    function dugme(k) {
      if (!sim || !sim.oy || overlay) return;
      const oy = sim.oy;
      if (k === 'dur') oy.duraklat();
      else if (k === 'geri') oy.geri();
      if (oy.soz) {
        say(oy.soz);
        oy.soz = '';
      }
      dugmeYaz();
    }
    function dugmeYaz() {
      const d = bar.querySelector('[data-k=dur]');
      if (d) d.textContent = sim && sim.oy && sim.oy.durdu ? 'Devam et' : 'Duraklat';
    }
    const over = (b, r) =>
      Math.abs(b.pos.x - (r.x + r.w / 2)) < b.w / 2 + r.w / 2 &&
      Math.abs(b.pos.y - (r.y + r.h / 2)) < b.h / 2 + r.h / 2;
    function damage(src) {
      if (sim.hasFn('take_damage')) {
        sim.call('take_damage', [new GD.V2(src.x, src.y)]);
        if (O.bayrak) {
          ses('vur');
          hurtFlash = 1;
        }
      } else {
        ses('vur');
        respawn();
        hurtFlash = 1;
      }
    }

    function tick() {
      if (!sim || overlay) {
        t++;
        return;
      }
      t++;
      const oy = sim.oy; /* sadece Oyunum'da var */
      if (oy) {
        for (const k of ['dur', 'geri']) {
          const v = held.has(k);
          if (v && !basik[k]) dugme(k);
          basik[k] = v;
        }
        if (oy.durdu) return;
      }
      if (kirli) {
        kirli = false;
        canliYaz();
      }
      const b = sim.body;
      try {
        sim.step(held);
      } catch (e) {
        if (cikti) cikti.yaz(sim.lines);
        return fail(e);
      }
      if (cikti && t % 6 === 0) cikti.yaz(sim.lines);
      /* donma: betik kendi hareketini durdurur, sahne de düşmanı, mermiyi, parçacığı */
      if (sim.has('freeze_left') && fnum(safeGet('freeze_left')) > 0) {
        if (++donuk === 90) say('donma bir buçuk saniyedir bitmedi. Her karede delta kadar azalıyor mu?');
        return;
      }
      donuk = 0;
      if (yolda.length) yolda = yolda.filter(y => (y.kalan -= 1 / 60) > 0 || (y.geri(), false));
      const vx = b.vel.x,
        vy = b.vel.y;
      if (vx > 5) face = 1;
      else if (vx < -5) face = -1;
      const bk = safeGet('facing');
      if (bk != null) {
        const k = bk instanceof GD.V2 ? bk.x : typeof bk === 'number' || bk instanceof GD.F ? fnum(bk) : 0;
        if (k > 0) face = 1;
        else if (k < 0) face = -1;
      }
      // zıplama / iniş efektleri
      if (O.olcum) {
        const ay = b.pos.y + b.h / 2;
        if (wasFloor && !b.floor && vy < 0) olc = { y0: ay - vy / 60, y: ay, x: b.pos.x, n: 1, tepe: 0, son: 0 };
        else if (olc && !olc.son) {
          olc.n++;
          if (ay < olc.y) {
            olc.y = ay;
            olc.x = b.pos.x;
            olc.tepe = olc.n;
          }
          if (b.floor) olc.son = olc.n;
        }
      }
      if (wasFloor && !b.floor && vy < -150) {
        ses('zipla');
        burst(b.pos.x, b.pos.y + b.h / 2, 8, '#f4ecd8', 90, 20);
      }
      if (!wasFloor && b.floor && prevVy > 320) {
        land = 1;
        burst(b.pos.x, b.pos.y + b.h / 2, 10, '#f4ecd8', 110, 30);
        if (!sim.has('shake') && !O.sade) shakeAuto = Math.min(0.5, prevVy / 1400);
      }
      wasFloor = b.floor;
      prevVy = vy;
      if (b.floor && Math.abs(vx) > 20) walkPh += Math.abs(vx) / 600;
      // duvar kayması kıvılcımı
      if (b.wall && !b.floor && vy > 40 && t % 3 === 0)
        parts.push({
          x: b.pos.x - (b.wallN * b.w) / 2,
          y: b.pos.y + 6,
          vx: b.wallN * 40,
          vy: -20,
          life: 1,
          dec: 0.06,
          col: PAL.coin,
          r: 2,
          g: 200,
        });
      // dash izi
      if (Math.abs(vx) > runSpeed * 1.5 && t % 2 === 0) after.push({ x: b.pos.x, y: b.pos.y, f: face, life: 1 });
      if (sk.iz.id === 'toz' && Math.abs(vx) > 60 && t % 4 === 0)
        parts.push({
          x: b.pos.x - face * 10,
          y: b.pos.y + 8 - Math.random() * 16,
          vx: -face * 20,
          vy: -10,
          life: 1,
          dec: 0.03,
          col: t % 8 ? '#ffe28a' : '#ffffff',
          r: 2,
          g: -20,
        });
      if (sk.iz.id === 'simsek' && Math.abs(vx) > 120 && t % 2 === 0)
        parts.push({
          x: b.pos.x - face * 12,
          y: b.pos.y + (Math.random() - 0.5) * 24,
          vx: -face * 90,
          vy: (Math.random() - 0.5) * 60,
          life: 1,
          dec: 0.08,
          col: '#8fe3ff',
          r: 1.8,
          g: 0,
        });
      // paralar
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        if (Math.hypot(c.x - b.pos.x, c.y - b.pos.y) < 22) {
          coins.splice(i, 1);
          collected++;
          ses('para');
          if (oy) oy.para(c);
          if (O.yenile) yolda.push({ kalan: O.yenile, geri: () => coins.push(c) });
          burst(c.x, c.y, 12, PAL.coin, 120, 40, 200);
          if (sim.hasFn('coin_collected')) {
            try {
              sim.call('coin_collected', []);
            } catch (e) {
              return fail(e);
            }
          }
        }
      }
      if (oy) {
        try {
          oy.kare();
        } catch (e) {
          return fail(e);
        }
        if (oy.soz) {
          say(oy.soz);
          oy.soz = '';
        }
        if (oy.son) {
          overlay = Object.assign({ t: 0, time: oy.n / 60 }, oy.son);
          if (overlay.kind === 'win') {
            snd('win');
            bitir();
          } else {
            snd('no');
            if (O.onLose) O.onLose(sim);
          }
          return;
        }
      }
      // dikenler
      for (const s of lv.spikes)
        if (over(b, s)) {
          try {
            damage({ x: s.x + s.w / 2, y: s.y + s.h / 2 });
          } catch (e) {
            return fail(e);
          }
          break;
        }
      // düşmanlar
      const pv = new GD.V2(b.pos.x, b.pos.y);
      for (const en of enemies) {
        if (!en.alive) continue;
        if (sim.hasFn('update_enemy')) {
          try {
            sim.call('update_enemy', [en.d, oy ? oy.gordu(en, pv) : pv, new GD.F(1 / 60)]);
          } catch (e) {
            return fail(e);
          }
        }
        const k = en.d.get('position'),
          h = en.d.get('velocity');
        if (!(k instanceof GD.V2) || !(h instanceof GD.V2))
          return fail(new GD.GDError('düşman sözlüğünde "position" ve "velocity" Vector2 olmalı'));
        const hk = oy ? oy.hizKat(en) : 1;
        en.d.set('position', new GD.V2(k.x + (h.x * hk) / 60, k.y + (h.y * hk) / 60));
        if (oy) oy.yuru(en, k);
        en.sq += Math.abs(h.x) / 900 + 0.04;
        const kk = en.d.get('position');
        if (Math.abs(kk.x - b.pos.x) < 12 + b.w / 2 && Math.abs(kk.y - b.pos.y) < 12 + b.h / 2) {
          try {
            damage({ x: kk.x, y: kk.y });
          } catch (e) {
            return fail(e);
          }
        }
      }
      // mermiler
      const ms = safeGet('bullets');
      if (Array.isArray(ms)) {
        for (const m of ms) {
          if (!(m instanceof GD.GDict)) continue;
          const p = m.get('position');
          if (!(p instanceof GD.V2)) continue;
          const om = m.get('lifetime');
          if (om != null && fnum(om) <= 0) continue; /* çarpmış, silinmeyi bekliyor */
          let hit = null,
            kirik = false;
          for (const tg of targets)
            if (tg.hp > 0 && Math.hypot(tg.x - p.x, tg.y - p.y) < 18) {
              tg.hp--;
              hit = tg;
              if (tg.hp <= 0) {
                kirik = true;
                if (O.yenile)
                  yolda.push({
                    kalan: O.yenile,
                    geri: () => {
                      tg.hp = O.hedefCan || 1;
                    },
                  });
              }
              break;
            }
          if (!hit)
            for (const en of enemies) {
              if (!en.alive) continue;
              const k = en.d.get('position');
              if (Math.hypot(k.x - p.x, k.y - p.y) < 18) {
                kirik = oy ? oy.vur(en) : true;
                en.alive = !kirik;
                hit = { x: k.x, y: k.y, en };
                break;
              }
            }
          if (!hit)
            for (const s of lv.solids)
              if (!s.oneway && p.x > s.x && p.x < s.x + s.w && p.y > s.y && p.y < s.y + s.h) {
                burst(p.x, p.y, 4, '#ddd', 60, 0, 100);
                m.set('lifetime', new GD.F(0));
                break;
              }
          if (hit) {
            m.set('lifetime', new GD.F(0));
            vurulan = hit;
            if (O.sade) ses('vur');
            burst(hit.x, hit.y, 18, PAL.target, 160, 40, 300);
            if (!sim.has('shake') && !O.sade) shakeAuto = Math.max(shakeAuto, 0.25);
            if (sim.hasFn('bullet_hit')) {
              try {
                sim.call('bullet_hit', []);
              } catch (e) {
                return fail(e);
              }
            }
            if (kirik && sim.hasFn('target_broken')) {
              try {
                sim.call('target_broken', []);
              } catch (e) {
                return fail(e);
              }
            }
          }
        }
      }
      // can / hasar efekti
      if (prevCan != null) {
        const c = fnum(safeGet('health'));
        if (c < prevCan) {
          ses('vur');
          hurtFlash = 1;
          vurulan = b;
          burst(b.pos.x, b.pos.y, 10, PAL.hero, 140, 40);
        }
        prevCan = c;
        if (c <= 0) {
          overlay = Object.assign({ kind: 'lose', t: 0 }, O.onLose && O.onLose(sim));
        }
      }
      // seviye dışına düşme
      if (b.pos.y > lv.H + 200) respawn();
      // çıkış
      if (lv.exit && over(b, lv.exit)) {
        overlay = { kind: 'win', t: 0, time: oy ? oy.n / 60 : (performance.now() - startT) / 1000 };
        snd('win');
        bitir();
      }
      // durum etiketi
      if (L.vis.label) {
        try {
          const v = sim.get(L.vis.label);
          const en = L.vis.enumName && sim.cls.consts.get(L.vis.enumName);
          label = en ? en.keys()[fnum(v)] || String(fnum(v)) : GD.gstr(v);
        } catch (e) {
          label = '';
        }
      }
      // kamera
      let target;
      if (sim.hasFn('update_camera')) {
        try {
          const r = sim.call('update_camera', [new GD.V2(b.pos.x, b.pos.y), new GD.F(1 / 60)]);
          if (!(r instanceof GD.V2)) throw new GD.GDError('update_camera bir Vector2 döndürmeli');
          cam = { x: r.x, y: r.y };
        } catch (e) {
          return fail(e);
        }
      } else {
        target = { x: b.pos.x + vx * 0.25, y: b.pos.y - 30 };
        cam.x += (target.x - cam.x) * 0.1;
        cam.y += (target.y - cam.y) * 0.08;
        cam.x = lv.W <= VW ? lv.W / 2 : Math.max(VW / 2, Math.min(lv.W - VW / 2, cam.x));
        cam.y = lv.H <= VH ? lv.H - VH / 2 : Math.max(VH / 2, Math.min(lv.H - VH / 2, cam.y));
      }
      // fizik efektleri
      for (const p of parts) {
        p.x += p.vx / 60;
        p.y += p.vy / 60;
        p.vy += p.g / 60;
        p.life -= p.dec;
      }
      parts = parts.filter(p => p.life > 0);
      if (parts.length > 400) parts.splice(0, parts.length - 400);
      after.forEach(a => {
        a.life -= 0.08;
      });
      after = after.filter(a => a.life > 0);
      if (land > 0) land = Math.max(0, land - 0.12);
      if (hurtFlash > 0) hurtFlash = Math.max(0, hurtFlash - 0.05);
      shakeAuto = Math.max(0, shakeAuto - 0.04);
    }

    /* ---------- çizim ---------- */
    function drawBg(c, ox, oy) {
      root.PX.gok(c, VW, VH, TM.gok, 150 - oy * 0.12, 120, ox * 0.18 + (TM.koyu ? 0 : t * 0.05), TM.carp);
    }
    /* karolar harita satırlarından çizilir; komşusuna bakıp köşesini seçer */
    function drawTiles(c, x0, y0, x1, y1) {
      const T = lv.T,
        R = lv.rows,
        h = R.length,
        w = R[0].length,
        dolu = (x, y) => (y >= h || x < 0 || x >= w ? true : y < 0 ? false : R[y][x] === '#'),
        PX = root.PX;
      for (let y = Math.max(0, Math.floor(y0 / T)); y <= y1 / T; y++)
        for (let x = Math.floor(x0 / T); x <= x1 / T; x++) {
          const ch = y >= h ? '#' : x < 0 || x >= w ? (dolu(Math.max(0, Math.min(w - 1, x)), y) ? '#' : '.') : R[y][x],
            X = x * T,
            Y = y * T;
          if (ch === '#')
            PX.zemin(c, TM.zemin, X, Y, T + 0.5, dolu(x, y - 1), dolu(x, y + 1), dolu(x - 1, y), dolu(x + 1, y), KO);
          else if (ch === '=') PX.ciz(c, 't', 146, X, Y, T + 0.5, T, KO);
          else if (ch === '^') PX.ciz(c, 't', 68, X, Y, T, T);
        }
      if (lv.exit) {
        const e = lv.exit,
          g = 36,
          X = e.x + e.w / 2 - g / 2,
          Y = e.y + e.h - g * 2;
        PX.ciz(c, 't', 130, X, Y, g, g + 0.5);
        PX.ciz(c, 't', 150, X, Y + g, g, g);
        c.font = '650 24px ' + RY;
        c.textAlign = 'center';
        const m = c.measureText('ÇIKIŞ').width + 20;
        c.fillStyle = '#fff';
        A.rrect(c, X + g / 2 - m / 2, Y - 40, m, 32, 9);
        c.fill();
        c.fillStyle = '#2f354c';
        c.fillText('ÇIKIŞ', X + g / 2, Y - 15);
      }
    }
    function drawHero(c, b, parla) {
      const dok = fnum(safeGet('invincible'));
      if (dok > 0 && Math.floor(t / 4) % 2 === 0) return;
      const vy = b.vel.y,
        vx = b.vel.x;
      let sw = 1,
        sh = 1;
      if (!b.floor) {
        if (vy < 0) {
          sw = 0.86;
          sh = 1.14;
        } else {
          sw = 1.06;
          sh = 0.95;
        }
      }
      if (land > 0) {
        sw = 1 + land * 0.3;
        sh = 1 - land * 0.25;
      }
      const ol = sim.has('stretch') ? safeGet('stretch') : null;
      if (O.sade || gorselsiz()) sw = sh = 1;
      if (ol instanceof GD.V2 && !gorselsiz()) {
        sw = Math.max(0.2, Math.min(2.5, ol.x || 0));
        sh = Math.max(0.2, Math.min(2.5, ol.y || 0));
      }
      const idle = b.floor && Math.abs(vx) < 20 ? Math.sin(t * 0.08) * 1.2 : 0;
      const w = b.w * sw,
        h = b.h * sh - idle,
        x = b.pos.x,
        by = b.pos.y + b.h / 2;
      hero(
        c,
        {
          x,
          by,
          w,
          h,
          face,
          vx,
          vy,
          floor: b.floor,
          t,
          anim: L.vis.anim && label,
          ph: walkPh,
          flash: !kisitli && !gorselsiz() && (parla || (hurtFlash > 0.5 && !O.sade)),
        },
        sk,
      );
    }
    function drawEnemy(c, en) {
      const k = en.d.get('position'),
        h = en.d.get('velocity');
      const sq = Math.sin(en.sq * 6) * 0.12,
        w = 28 * (1 + sq),
        hh = 22 * (1 - sq);
      const x = k.x,
        by = k.y + 14,
        dir = h.x < -1 ? -1 : h.x > 1 ? 1 : sim && sim.body.pos.x < x ? -1 : 1;
      const g = sim.oy && sim.oy.gorunus(en);
      if (g && g.boy) {
        c.save();
        c.translate(x, by);
        c.scale(g.boy, g.boy);
        c.translate(-x, -by);
      }
      foe(c, x, by, sq, dir, t, sk, g && g.renk);
      if (g && g.boy) c.restore();
      const uy = en.d.get('warning');
      if (uy != null && GD.truthy(uy)) {
        c.fillStyle = '#2f354c';
        c.fillRect(x - 15, by - 78, 30, 40);
        c.fillStyle = '#ffc22e';
        c.fillRect(x - 12, by - 75, 24, 34);
        c.fillStyle = '#2f354c';
        c.fillRect(x - 3, by - 71, 6, 16);
        c.fillRect(x - 3, by - 51, 6, 6);
      }
      if (g && en.mc > 1) {
        c.fillStyle = 'rgba(16,20,36,.8)';
        c.fillRect(x - 17, by - 46, 34, 7);
        c.fillStyle = '#ff6b5e';
        c.fillRect(x - 16, by - 45, 32 * Math.max(0, en.can / en.mc), 5);
      }
      const en2 = L.vis.enumName ? sim && sim.cls.consts.get(L.vis.enumName) : null,
        ds = en.d.get('state');
      if (en2 && ds != null && sim.hasFn('update_enemy')) {
        const s = en2.keys()[fnum(ds)];
        if (s && !(sim.oy && !fnum(ds))) {
          /* Oyunum'da çok düşman var: sadece devriyeden çıkanın etiketi */ c.font = '600 27px ' + RY;
          c.textAlign = 'center';
          c.fillStyle = '#fff';
          const tw = c.measureText(s).width + 12;
          c.fillRect(x - tw / 2, by - hh * 1.3 - 40, tw, 33);
          c.fillStyle = '#2f354c';
          c.fillText(s, x, by - hh * 1.3 - 14);
        }
      }
    }
    function draw() {
      const c = C.ctx;
      c.save();
      c.setTransform(C.cv.width / VW, 0, 0, C.cv.height / VH, 0, 0);
      if (!sim || !lv) {
        c.clearRect(0, 0, VW, VH);
        arka(c, VW, VH, L.vis.tema || sk.tema.id, 296, 40);
        hero(c, { x: 150, by: 296, w: 48, h: 64, face: 1, vx: 0, vy: 0, floor: true, ph: 0 }, Object.assign({}, sk));
        const y = err
          ? 'Kod durdu, nedeni aşağıda'
          : L.vis.startText
            ? "Hazır olunca Başlat'a bas"
            : 'Kodunu yaz, "Oyna"ya bas';
        c.font = '650 27px ' + RY;
        c.textAlign = 'center';
        const w = c.measureText(y).width + 44;
        c.fillStyle = '#fff';
        A.rrect(c, VW / 2 - w / 2, 92, w, 58, 15);
        c.fill();
        c.fillStyle = '#2f354c';
        c.fillText(y, VW / 2, 131);
        c.restore();
        return;
      }
      const sars = sim.has('shake') ? Math.min(1, Math.max(0, fnum(safeGet('shake')))) : shakeAuto;
      let sx = (Math.random() * 2 - 1) * 14 * sars * sars,
        sy = (Math.random() * 2 - 1) * 14 * sars * sars;
      const ek = sim.has('camera_shake_offset') ? safeGet('camera_shake_offset') : null,
        kis = q => Math.max(-40, Math.min(40, q || 0));
      if (ek instanceof GD.V2) {
        sx = kis(ek.x);
        sy = kis(ek.y);
      }
      if (kisitli || gorselsiz()) sx = sy = 0;
      const ox = cam.x - VW / 2 + sx,
        oy = cam.y - VH / 2 + sy;
      drawBg(c, ox, oy);
      c.save();
      c.translate(-Math.round(ox), -Math.round(oy));
      drawTiles(c, ox - 40, oy - 40, ox + VW + 40, oy + VH + 40);
      if (sim.oda) {
        const o = sim.oda;
        for (const [x, y, s] of o.yay) parca(c, 'Y', x * 32, y * 32, !s);
        for (const [x, y] of o.kapi) parca(c, 'D', x * 32, y * 32);
        for (const [x, y] of o.anahtar) parca(c, 'A', x * 32, y * 32 + Math.sin(t * 0.06) * 3);
        for (const q of o.bayrak) parca(c, 'K', q[0] * 32, q[1] * 32, q === o.secili);
      }
      if (O.bayrak) {
        const l = safeGet(O.bayrak),
          v = fnum(safeGet('farthest')),
          kapali = sim.has('CHECKPOINTS_ON') && !fnum(safeGet('CHECKPOINTS_ON'));
        const son = !(sim && sim.has('farthest')); /* zor hâl: en uzak yerine son geçilen bayrak yanar */
        if (Array.isArray(l) && !kapali)
          for (const q of l)
            if (typeof q === 'number' || q instanceof GD.F) {
              const x = fnum(q);
              if (son && Math.abs(sim.body.pos.x - x) < 16) sim.sonBayrak = x;
              parca(c, 'K', x - 16, lv.start.y - 16, son ? sim.sonBayrak === x : x <= v);
            }
      }
      if (sim.oy) sim.oy.ciz(c, 0, A);
      for (const cn of coins)
        coin(c, cn.x, cn.y + Math.sin(t * 0.05 + cn.ph) * 2, Math.abs(Math.cos(t * 0.06 + cn.ph)), sk);
      const par = !gorselsiz() && sim.has('flash_left') && fnum(safeGet('flash_left')) > 0 ? vurulan : null;
      for (const tg of targets)
        if (tg.hp > 0) {
          root.PX.ciz(c, 'i', 57, tg.x - 17, tg.y - 16, 34, 34, { beyaz: par === tg && !kisitli });
          if (O.hedefCan > 1)
            for (let i = 0; i < tg.hp; i++) {
              c.fillStyle = PAL.dark ? '#fff' : '#2f354c';
              c.fillRect(tg.x - tg.hp * 5 + i * 10 + 1, tg.y - 26, 8, 6);
            }
        }
      for (const en of enemies) if (en.alive) drawEnemy(c, en);
      for (const a of after) {
        c.globalAlpha = a.life * 0.4;
        root.PX.kahraman(c, sk.renk.k, a.x, a.y + 17, 40, { yon: a.f, adim: 1 });
      }
      c.globalAlpha = 1;
      drawHero(c, sim.body, par === sim.body);
      if (par && kisitli) {
        const q = par.pos || par;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(q.x, q.y, 22, 0, 7);
        c.stroke();
      }
      if (olc && olc.tepe) {
        c.strokeStyle = PAL.dark ? '#ffc22e' : '#2f354c';
        c.lineWidth = 2.5;
        c.setLineDash([8, 6]);
        c.beginPath();
        c.moveTo(olc.x - 60, olc.y);
        c.lineTo(olc.x + 60, olc.y);
        c.stroke();
        c.setLineDash([]);
      }
      const ms = safeGet('bullets');
      if (Array.isArray(ms))
        for (const m of ms) {
          if (!(m instanceof GD.GDict)) continue;
          const p = m.get('position'),
            v = m.get('velocity');
          if (!(p instanceof GD.V2)) continue;
          const vxv = v instanceof GD.V2 ? v.x : 0,
            vyv = v instanceof GD.V2 ? v.y : 0,
            l = Math.hypot(vxv, vyv) || 1;
          bullet(c, p.x, p.y, vxv / l, vyv / l, t, sk);
        }
      if (sim.oy) sim.oy.ciz(c, 1, A);
      for (const p of parts) {
        c.globalAlpha = Math.max(0, p.life);
        c.fillStyle = p.col;
        c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalAlpha = 1;
      if (label) {
        const b = sim.body;
        c.font = '700 27px ' + RY;
        c.textAlign = 'center';
        const tw = c.measureText(label).width + 14;
        c.fillStyle = '#ffc22e';
        c.fillRect(b.pos.x - tw / 2, b.pos.y - b.h / 2 - 46, tw, 34);
        c.fillStyle = '#2f354c';
        c.fillText(label, b.pos.x, b.pos.y - b.h / 2 - 20);
      }
      c.restore();
      if (hurtFlash > 0 && !gorselsiz()) {
        const g = c.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VW * 0.7);
        g.addColorStop(0, 'rgba(255,0,0,0)');
        g.addColorStop(1, 'rgba(255,30,40,' + hurtFlash * (kisitli || O.sade ? 0.2 : 0.45) + ')');
        c.fillStyle = g;
        c.fillRect(0, 0, VW, VH);
      }
      hud(c);
      if (sim.oy && sim.oy.durdu && !overlay) {
        c.fillStyle = 'rgba(10,14,20,.6)';
        c.fillRect(0, 0, VW, VH);
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.font = '800 44px ' + RY;
        c.fillText(sim.oy.baslik || 'Duraklatıldı', VW / 2, VH / 2);
      }
      if (overlay) {
        overlay.t++;
        c.fillStyle = 'rgba(10,14,20,.6)';
        c.fillRect(0, 0, VW, VH);
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.font = '800 44px ' + RY;
        c.fillText(overlay.baslik || (overlay.kind === 'win' ? 'Bölüm bitti' : 'Canın bitti'), VW / 2, VH / 2 - 8);
        c.font = '500 27px ' + RY;
        c.fillText(
          overlay.alt ||
            (overlay.kind === 'win'
              ? overlay.time.toFixed(1) +
                ' sn · ' +
                collected +
                ' para' +
                (lv.coins.length ? ' / ' + lv.coins.length : '')
              : 'Baştan başlıyor'),
          VW / 2,
          VH / 2 + 32,
        );
        if ((overlay.kind === 'lose' || overlay.devam) && overlay.t > (overlay.bekle || 80)) build();
        else if (overlay.kind === 'win' && !overlay.devam) {
          c.fillText('Bir daha oynamak için aşağıdaki düğmeye bas', VW / 2, VH / 2 + 68);
        }
      }
      c.restore();
    }
    function hud(c) {
      let x = 12;
      const cb = sim.oy && sim.oy.on('arayuz') && sim.oy.bar;
      if (cb) {
        c.fillStyle = 'rgba(16,20,36,.72)';
        A.rrect(c, x - 2, 10, 124, 24, 7);
        c.fill();
        c.fillStyle = cb[2] ? '#ef5b41' : '#2fb183';
        c.fillRect(x + 3, 15, 114 * Math.max(0, Math.min(1, cb[0] / cb[1])), 14);
        x += 134;
      } else if (sim.has('health')) {
        const cn = Math.max(0, fnum(safeGet('health'))),
          mx = sim.has('MAX_HEALTH') ? fnum(safeGet('MAX_HEALTH')) : Math.max(3, cn);
        const n = Math.min(10, Math.round(mx));
        for (let i = 0; i < n; i++) {
          root.PX.ciz(c, 't', i < cn ? 44 : 46, x + i * 28 - 4, 8, 30, 30);
        }
        x += n * 28 + 10;
      }
      const score = sim.has('score') ? fnum(safeGet('score')) : collected;
      if (lv.coins.length || sim.has('score')) {
        coin(c, x + 8, 23, 1, sk);
        c.fillStyle = PAL.dark ? '#fff' : '#2f354c';
        c.font = '700 27px ' + RY;
        c.textAlign = 'left';
        c.fillText(String(Math.round(score)), x + 21, 32);
        x += 94;
      }
      if (sim.has('combo')) {
        const k = fnum(safeGet('combo'));
        if (k > 1) {
          c.fillStyle = PAL.dark ? '#ffc22e' : '#a81f1f';
          c.font = '800 28px ' + RY;
          c.textAlign = 'left';
          c.fillText('x' + k, x, 32);
        }
      }
      const kutu = (a, y, w, h) => {
        c.fillStyle = 'rgba(16,20,36,.72)';
        A.rrect(c, a, y, w, h, 8);
        c.fill();
      };
      if (olc && olc.tepe) {
        const s =
          Math.round(olc.y0 - olc.y) +
          ' px  ↑' +
          (olc.tepe / 60).toFixed(2) +
          (olc.son ? '  ↓' + ((olc.son - olc.tepe) / 60).toFixed(2) + ' sn' : ' sn');
        c.font = '700 27px ' + RY;
        c.textAlign = 'left';
        const w = c.measureText(s).width + 24;
        kutu(10, VH - 50, w, 40);
        c.fillStyle = '#fff';
        c.fillText(s, 22, VH - 21);
      }
      if (sim.oy)
        sim.oy.satirlar().forEach((s, i) => {
          c.font = '700 25px ' + RY;
          c.textAlign = 'left';
          const w = c.measureText(s).width + 20;
          kutu(VW - w - 8, 8 + i * 42, w, 36);
          c.fillStyle = '#fff';
          c.fillText(s, VW - w + 2, 35 + i * 42);
        });
      (O.olcer || []).forEach((o, i) => {
        if (!sim.has(o.ad)) return;
        const v = Math.max(0, Math.min(1, fnum(safeGet(o.ad)) / (o.max || 1))),
          y = 10 + i * 46;
        c.font = '700 27px ' + RY;
        c.textAlign = 'left';
        const m = c.measureText(o.etiket || o.ad).width;
        kutu(VW - m - 154, y, m + 144, 40);
        c.fillStyle = '#fff';
        c.fillText(o.etiket || o.ad, VW - m - 142, y + 29);
        c.fillStyle = 'rgba(255,255,255,.28)';
        c.fillRect(VW - 132, y + 13, 110, 14);
        c.fillStyle = '#ffc22e';
        c.fillRect(VW - 132, y + 13, 110 * v, 14);
      });
    }

    C.redraw = draw;
    root.PX.hazir(() => {
      if (!sim) draw();
    });
    bar.querySelector('[data-k=start]').onclick = () => {
      ornekMod = false;
      build();
      dugmeYaz();
    };
    for (const q of O.dugme || [])
      bar.querySelector('[data-k=' + q.k + ']').onclick = e => {
        e.currentTarget.blur();
        if (q.f) q.f(e.currentTarget, sim);
        else dugme(q.k);
      };
    if (O.ornek)
      bar.querySelector('[data-k=ornek]').onclick = () => {
        ornekMod = true;
        build();
      };
    if (KI)
      kd.addEventListener('click', e => {
        const b = e.target.closest('[data-e]');
        if (b) kiyasSec(b.dataset.e === '1');
      });
    if (AY.length) {
      ad.addEventListener('input', e => {
        const a = AY[e.target.dataset.i];
        if (!a) return;
        ovr[a.ad] = +e.target.value;
        if (yalin && KI.sabit && a.ad in KI.sabit) kiyasSec(1);
        surgu();
        kirli = true;
      });
      ad.addEventListener('change', e => e.target.blur());
      ad.querySelector('[data-k=geri]').onclick = () => {
        ovr = {};
        surgu();
        kirli = true;
      };
      const yb = ad.querySelector('[data-k=yaz]');
      if (yb)
        yb.onclick = () => {
          const m = {};
          for (const a of AY) if (taban[a.ad] != null) m[a.ad] = ovr[a.ad] != null ? ovr[a.ad] : taban[a.ad];
          const ek = O.yaz(m) || [],
            n = Object.keys(m).length - ek.length;
          say(
            (n > 0 ? 'Sayılar koduna yazıldı.' : 'Koda bir şey yazmadım.') +
              (ek.length ? ' Kodunda ' + ek.join(' ve ') + ' henüz yok, önce onu tanımla.' : ''),
          );
        };
      try {
        const s = kurSim(getSrc());
        for (const a of AY) {
          const v = s.has(a.ad) ? s.get(a.ad) : null;
          taban[a.ad] = typeof v === 'number' || v instanceof GD.F ? fnum(v) : null;
        }
      } catch (e) {
        for (const a of AY) taban[a.ad] = null;
      }
      surgu();
    }
    say(L.vis.startText ? '' : 'Kodunu yaz, sonra "Oyna"ya bas.');
    draw();
    return {
      ayarAc: () => {
        ad.hidden = false;
      },
      sim: () => sim,
      dur: () => {
        if (stop) stop();
      },
      stop: () => {
        if (stop) stop();
        unkey();
      },
      onRun: res => {
        if (!res.compileError) {
          ornekMod = false;
          build();
        }
      },
    };
  }
  root.Stage = Stage;
  root.StageCikti = Cikti;
  root.StageDraw = { stil, parca, hero, coin, bullet, foe, arka };
})(window);

;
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

;
/* level_editor.js — Oda kur ekranı: tepsiden sürükle, odaya bırak, kendi karakterinle oyna. Kurallar game/room_builder.js'de. */
(function (root) {
  'use strict';
  const T = 32,
    O = () => root.ODA,
    GERI = 60;
  const YOL = {
    rahat: ['iyi', "Dash'siz rahat geçiliyor."],
    sinir: ['orta', "Dash'siz geçiliyor ama zor: kenarın ucundan ya da koşarak zıplamak gerekiyor."],
    dash: ['iyi', "Dash'siz geçilmiyor, dash'le geçiliyor."],
    yok: ['kotu', 'Çıkışa giden bir yol bulamadım.'],
    bas: ['kotu', 'Başlangıç dikenin üstünde.'],
    ust: ['kotu', 'Başlangıçla çıkış iç içe.'],
  };
  /* d: { sk görünüm, kaydet(rows), rows, src: karakterin betikleri, make(rows): oynanacak Koca, eksik: ödünç alınan mekaniklerin adı }
   dash: false: karakterde dash yok, cümleler ona göre kurulur. bot: odayı 24 bot da oynar (game/room_bots.js)
   Derslerde ayrıca: parca: tepsideki parçalar, J: hazır ölçü, tempo: gerilim şeridi, iki: güvenli ve hızlı yol ayrı gösterilir, sonraki(): oynarken sıradaki oda | null, ders: true
   Dönen: { stop, ac(rows): başka oda açar } */
  const sn = x => x.toFixed(1).replace('.', DIL.virgul) + ' sn';
  function LevelEditor(host, d) {
    const $ = q => host.querySelector(q),
      PX = root.PX,
      SD = root.StageDraw,
      { G, Y } = O(),
      PARCA = d.parca ? O().PARCA.filter(p => d.parca.includes(p.id)) : O().PARCA,
      W = G * T,
      H = Y * T;
    let rows = O().oku(d.rows) || O().bos(),
      gecmis = [],
      secili = null,
      elde = null,
      imlec = null,
      rapor = null,
      yolAcik = false,
      oyun = null,
      J = d.J || null,
      sayac = 0,
      oynandi = null,
      hay = null,
      isr = 0;
    SD.stil();
    host.innerHTML = `<div class="kur"><div class="oda" id="oda"><canvas aria-label="Oda"></canvas></div>${d.tempo ? '<div class="tempo" id="tempo" role="img" aria-label="Tempo"></div>' : ''}<p class="hukum" id="hukum" role="status"></p>${d.kayit ? '<div id="kayit"></div>' : ''}
    <div class="tepsi" role="group" aria-label="Parçalar">${PARCA.map(p => `<button type="button" data-p="${p.id}" aria-pressed="false"><canvas width="96" height="96" aria-hidden="true"></canvas>${p.ad}</button>`).join('')}</div>
    <div class="pad"><button type="button" class="btn big" data-e="oyna">Oyna</button><button type="button" class="btn ghost" data-e="geri">Geri al</button><button type="button" class="btn ghost" data-e="yol" aria-pressed="false">Yolu göster</button><button type="button" class="btn ghost" data-e="temiz">Temizle</button></div>
    <ul class="rapor" id="rapor"></ul>${d.ders ? '' : '<details class="kalan"><summary>Odanın kodu</summary><pre id="odakod"></pre></details>'}</div><div class="oyna" hidden><div class="pad"><button type="button" class="btn ghost" data-e="don">Odaya dön</button></div><div id="odasahne"></div></div>`;
    const kut = $('#oda'),
      cv = kut.querySelector('canvas'),
      c = cv.getContext('2d');
    let TM, KO;
    const tema = () => {
      TM = PX.tema(d.sk.tema.id);
      KO = TM.karo ? { carp: TM.karo } : undefined;
    };
    tema(); /* açık/koyu görünüm sayfa açıkken değişebilir */
    const olcu = () => {
      const r = kut.getBoundingClientRect(),
        k = root.devicePixelRatio || 1;
      cv.width = Math.max(1, Math.round(r.width * k));
      cv.height = Math.max(1, Math.round(r.height * k));
      ciz();
    };

    /* ---------- çizim ---------- */
    const karo = (g, R, x, y, ko) => {
      const h = R[y][x],
        X = x * T,
        Z = y * T,
        dolu = (a, b) => (b < 0 || b >= Y || a < 0 || a >= G ? true : R[b][a] === '#');
      if (h === '#')
        PX.zemin(g, TM.zemin, X, Z, T + 0.5, dolu(x, y - 1), dolu(x, y + 1), dolu(x - 1, y), dolu(x + 1, y), ko);
      else if (h === '=') PX.ciz(g, 't', 146, X, Z, T + 0.5, T, ko);
      else if (h === '^') PX.ciz(g, 't', 68, X, Z, T, T);
      else if (h === 'C') SD.coin(g, X + 16, Z + 16, 1, d.sk);
      else if (h === 'E') SD.foe(g, X + 16, Z + T, 0, -1, 0, d.sk);
      else if (h === 'X') {
        PX.ciz(g, 't', 130, X - 2, Z - 40, 36, 36.5);
        PX.ciz(g, 't', 150, X - 2, Z - 4, 36, 36);
      } else if ('YKAD'.includes(h)) SD.parca(g, h, X, Z, h !== 'Y');
      else if (h === 'P')
        SD.hero(g, { x: X + 16, by: Z + T, w: 24, h: 32, face: 1, vx: 0, vy: 0, floor: true, ph: 0, t: 0 }, d.sk);
    };
    function ciz() {
      tema();
      c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      c.imageSmoothingEnabled = false;
      PX.gok(c, W, H, TM.gok, 150, 120, 0, TM.carp);
      c.fillStyle = TM.koyu ? 'rgba(255,255,255,.13)' : 'rgba(47,53,76,.13)';
      for (let x = 2; x < G - 1; x++) c.fillRect(x * T - 0.75, T, 1.5, H - 2 * T);
      for (let y = 2; y < Y - 1; y++) c.fillRect(T, y * T - 0.75, W - 2 * T, 1.5);
      for (let y = 0; y < Y; y++) for (let x = 0; x < G; x++) if (!hay || rows[y][x] !== 'P') karo(c, rows, x, y, KO);
      if (isr > 0) {
        c.fillStyle = 'rgba(255,194,46,.35)';
        c.fillRect((isr - 1) * T, T, 3 * T, H - 2 * T);
        c.fillStyle = '#ffc22e';
        c.fillRect((isr - 1) * T, T, 3, H - 2 * T);
        c.fillRect((isr + 2) * T - 3, T, 3, H - 2 * T);
      }
      if (hay) {
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (const [x, y] of hay.iz) c.fillRect(x - 2.5, y - 2.5, 5, 5);
        SD.hero(
          c,
          { x: hay.x, by: hay.y + 16, w: 24, h: 32, face: hay.yuz, vx: hay.vx, vy: 0, floor: true, ph: hay.ph, t: 0 },
          d.sk,
        );
      }
      const boya = (k, r) => {
        c.fillStyle = r;
        for (const [x, y] of k) c.fillRect(x * T, y * T, T, T);
      };
      if (rapor && !elde) {
        boya(rapor.kapan, 'rgba(220,60,40,.45)');
        if (yolAcik && rapor.varilan) boya(rapor.varilan, 'rgba(47,177,131,.45)');
        const nokta = (iz, r) => {
          for (const y of iz)
            for (const [a, b] of y) {
              c.fillStyle = '#2f354c';
              c.fillRect(a - 4, b - 4, 8, 8);
              c.fillStyle = r;
              c.fillRect(a - 2.5, b - 2.5, 5, 5);
            }
        };
        if (yolAcik && d.iki && rapor.guvenli) nokta(rapor.guvenli.iz, '#5fe0a4');
        if (yolAcik) nokta(d.iki && rapor.hizli ? rapor.hizli.iz : rapor.iz, '#ffc22e');
      }
      if (elde && imlec) {
        const k = elde.p.id === 'sil' ? null : O().yerler(rows, elde.p, imlec[0], imlec[1]);
        if (k) {
          c.globalAlpha = 0.8;
          let g = rows;
          g = O().koy(rows, elde.p, imlec[0], imlec[1]) || rows;
          for (const [x, y] of k) karo(c, g, x, y, KO);
          c.globalAlpha = 1;
          c.strokeStyle = '#ffc22e';
        } else c.strokeStyle = '#e2452f';
        c.lineWidth = 3;
        for (const [x, y] of k || [imlec]) c.strokeRect(x * T + 1.5, y * T + 1.5, T - 3, T - 3);
      }
    }
    function simge(b, p) {
      const g = b.querySelector('canvas').getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 96, 96);
      g.imageSmoothingEnabled = false;
      if (p.id === 'sil') {
        PX.ciz(g, 't', 26, 12, 12, 72, 72);
        g.strokeStyle = '#e2452f';
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(22, 22);
        g.lineTo(74, 74);
        g.moveTo(74, 22);
        g.lineTo(22, 74);
        g.stroke();
        return;
      }
      const R = Array.from({ length: Y }, () => '.'.repeat(G)),
        n = p.h.length,
        s = n > 1 ? 0.9 : p.c === 'X' ? 1.2 : 1.9,
        q = R.map((r, y) =>
          [...r].map((z, x) => (p.h.some(([a, b2]) => x === 5 + a && y === 5 + b2) ? p.c : '.')).join(''),
        );
      g.setTransform(s, 0, 0, s, 48 - (5 * T + 16) * s, 48 - (5 * T + (p.c === 'X' ? 0 : 16)) * s);
      for (const [a, b2] of p.h) karo(g, q, 5 + a, 5 + b2);
    }

    /* ---------- değişiklik, geri alma, kontrol ---------- */
    function degis(yeni, eski) {
      if (!yeni || yeni.join() === (eski || rows).join()) {
        rows = yeni || rows;
        ciz();
        return false;
      }
      gecmis.push(eski || rows);
      if (gecmis.length > GERI) gecmis.shift();
      rows = yeni;
      oynandi = null;
      d.kaydet(rows);
      bak();
      return true;
    }
    function bak() {
      if (!d.ders) $('#odakod').textContent = O().kod(rows);
      $('[data-e=geri]').disabled = !gecmis.length;
      rapor = null;
      ciz();
      clearTimeout(sayac);
      sayac = setTimeout(() => {
        try {
          J = J || O().olc(d.src);
          rapor = O().kontrol(rows, J);
        } catch (e) {
          $('#hukum').className = 'hukum kotu';
          $('#hukum').textContent = 'Karakterini ölçemedim: ' + e.message;
          return;
        }
        yazRapor();
        ciz();
      }, 220);
    }
    function yazRapor() {
      const r = rapor,
        [s, y0] = YOL[r.yol],
        y = d.dash === false ? y0.replace("Dash'siz rahat", 'Rahat').replace("Dash'siz geçiliyor", 'Geçiliyor') : y0,
        a = [],
        h = $('#hukum');
      h.className = 'hukum ' + s;
      h.textContent = oynandi && s === 'kotu' ? 'Yolu ben bulamadım ama sen geçtin.' : y;
      if (d.tempo) {
        const t = r.tempo ? O().dalga(r.tempo) : [];
        $('#tempo').innerHTML = t.map(([g, n]) => `<i class="${g ? 'ger' : ''}" style="flex-grow:${n}"></i>`).join('');
        $('#tempo').setAttribute(
          'aria-label',
          'Tempo: ' + (t.map(([g, n]) => n + ' kare ' + (g ? 'gergin' : 'sakin')).join(', ') || 'yol yok'),
        );
      }
      if (d.iki && r.hizli) {
        a.push('<b>Hızlı yol:</b> ' + sn(r.hizli.sure) + (r.hizli.diken ? ', altında diken var.' : ', tehlikesiz.'));
        a.push(r.guvenli ? '<b>Güvenli yol:</b> ' + sn(r.guvenli.sure) + '.' : '<b>Güvenli yol:</b> yok.');
      }
      if (d.bot && s !== 'kotu') {
        const b = O().oynat(rows, d.src);
        h.textContent = `${b.n} bottan ${b.gecen} tanesi geçti${b.vurulan ? `, ${b.vurulan} tanesi vuruldu` : ''}${b.takilan ? `, ${b.takilan} tanesi yolda takıldı` : ''}.`;
      }
      const n = r.para,
        say = (k, tek, hep, az) => a.push(n === 1 ? tek : k === n ? hep : `${n} paranın ${k} tanesi${az}`);
      if (n && r.paraYok.length)
        say(r.paraYok.length, 'Paraya ulaşılamıyor.', 'Paraların hiçbirine ulaşılamıyor.', 'ne ulaşılamıyor.');
      if (r.paraDash.length)
        say(
          r.paraDash.length,
          'Parayı almak için dash gerekiyor.',
          'Bütün paralar için dash gerekiyor.',
          ' için dash gerekiyor.',
        );
      if (n && !r.paraYok.length && !r.paraDash.length)
        a.push(n === 1 ? "Para dash'siz alınabiliyor." : "Bütün paralar dash'siz alınabiliyor.");
      if (r.kapan.length) a.push('Kırmızı karelere düşen çıkışa dönemiyor.');
      if (!d.bot && rows.join('').includes('E')) a.push("Slime'ları hesaba katmadım, onları oynayarak dene.");
      if (oynandi)
        a.push(
          `Sen ${oynandi.t.toFixed(1)} saniyede geçtin${oynandi.dash ? ', dash kullandın' : ', dash kullanmadın'}.`,
        );
      if (d.eksik) a.push(d.eksik);
      $('#rapor').innerHTML = a.map(x => '<li>' + x + '</li>').join('');
    }
    function sec(id) {
      secili = id;
      host.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === id)));
    }

    /* ---------- dokunma ----------
     Tepsiden sürüklenen ve odadan tutulan parça parmağın üstünde durur, böylece nereye düşeceği görünür. Seçili parçayla odada parmak gezdirmek boyar. */
    const kare = (e, yuk) => {
      const r = kut.getBoundingClientRect();
      return [Math.floor(((e.clientX - r.left) / r.width) * G), Math.floor(((e.clientY - yuk - r.top) / r.height) * Y)];
    };
    const icinde = k => k[0] >= 0 && k[0] < G && k[1] >= 0 && k[1] < Y,
      yukari = e => (e.pointerType === 'mouse' ? 0 : 52);
    /* büyüteç: parmakla boyarken parmağın altındaki kareler yukarıda büyük görünür */
    let lupa = null;
    function buyut(e) {
      if (e.pointerType === 'mouse') return;
      if (!lupa) {
        lupa = document.createElement('canvas');
        lupa.className = 'lupa';
        lupa.width = lupa.height = 260;
        host.appendChild(lupa);
      }
      const r = kut.getBoundingClientRect(),
        g = lupa.getContext('2d'),
        o = cv.width / r.width,
        n = (r.width / G) * 3 * o,
        x = (e.clientX - r.left) * o,
        y = (e.clientY - r.top) * o;
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#2f354c';
      g.fillRect(0, 0, 260, 260);
      g.drawImage(cv, x - n / 2, y - n / 2, n, n, 0, 0, 260, 260);
      const k = kare(e, 0),
        kx = ((((k[0] * r.width) / G) * o - (x - n / 2)) / n) * 260,
        ky = ((((k[1] * r.height) / Y) * o - (y - n / 2)) / n) * 260;
      g.strokeStyle = '#ffc22e';
      g.lineWidth = 6;
      g.strokeRect(kx, ky, 260 / 3, 260 / 3);
      lupa.style.left = Math.max(8, Math.min(innerWidth - 118, e.clientX - 55)) + 'px';
      lupa.style.top = (e.clientY - 165 < 60 ? e.clientY + 60 : e.clientY - 165) + 'px';
    }
    document.addEventListener(
      'pointerdown',
      function f(e) {
        if (!host.isConnected) return document.removeEventListener('pointerdown', f);
        if (par && par.tur === 'boya' && e.pointerId !== par.id) birak({ pointerId: par.id, type: 'pointerup' });
      },
      true,
    );
    const lupaKapat = () => {
      if (lupa) {
        lupa.remove();
        lupa = null;
      }
    };
    let par = null; /* { id, tur: 'tepsi' | 'tut' | 'boya', x, y, p, eski, basladi } */
    function boya(e) {
      const son = par.son,
        k = kare(e, 0),
        p = PARCA.find(q => q.id === secili),
        n = son ? Math.max(Math.abs(k[0] - son[0]), Math.abs(k[1] - son[1]), 1) : 1;
      if (son && k[0] === son[0] && k[1] === son[1]) return;
      for (let i = 1; i <= n; i++) {
        const a = son ? Math.round(son[0] + ((k[0] - son[0]) * i) / n) : k[0],
          b = son ? Math.round(son[1] + ((k[1] - son[1]) * i) / n) : k[1];
        rows = O().koy(rows, p, a, b) || rows;
      }
      par.son = k;
      rapor = null;
      ciz();
    }
    function bas(e, hedef, tur, p) {
      if (par) return;
      par = { id: e.pointerId, tur, x: e.clientX, y: e.clientY, p, eski: rows };
      try {
        hedef.setPointerCapture(e.pointerId);
      } catch (er) {
        /* yok */
      }
    }
    $('.tepsi').addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-p]');
      if (b)
        bas(
          e,
          b,
          'tepsi',
          PARCA.find(p => p.id === b.dataset.p),
        );
    });
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (par) return;
      const k = kare(e, 0);
      if (secili) {
        bas(e, cv, 'boya');
        boya(e);
        buyut(e);
        return;
      }
      const t = O().kaldir(rows, k[0], k[1]);
      if (t) (bas(e, cv, 'tut', t.p), (par.kalan = t.rows));
    });
    function surukle(e) {
      if (!par || e.pointerId !== par.id) return;
      if (par.tur === 'boya') {
        boya(e);
        buyut(e);
        return;
      }
      if (!par.basladi) {
        if (Math.hypot(e.clientX - par.x, e.clientY - par.y) < 7) return;
        par.basladi = true;
        if (par.tur === 'tut') rows = par.kalan;
        elde = { p: par.p };
        host.classList.add('suruk');
      }
      imlec = kare(e, yukari(e));
      if (!icinde(imlec)) imlec = null;
      $('#hukum').className = 'hukum';
      $('#hukum').textContent = imlec
        ? par.p.id === 'sil' || O().yerler(rows, par.p, imlec[0], imlec[1])
          ? par.p.ad
          : 'Buraya konmuyor.'
        : par.tur === 'tut'
          ? par.p.tek
            ? 'Bu parça odada kalmak zorunda.'
            : 'Bırakırsan silinir.'
          : 'Odaya sürükle.';
      ciz();
    }
    function birak(e) {
      if (!par || e.pointerId !== par.id) return;
      lupaKapat();
      const q = par,
        iptal = e.type === 'pointercancel',
        k = imlec;
      par = null;
      elde = imlec = null;
      host.classList.remove('suruk');
      if (q.tur === 'boya') {
        const y = rows;
        rows = q.eski;
        if (!degis(y, q.eski)) bak();
        return;
      }
      if (!q.basladi) {
        if (q.tur === 'tepsi' && !iptal) {
          sec(secili === q.p.id ? null : q.p.id);
          ipucu();
        }
        return;
      }
      let y = rows;
      if (iptal) y = q.eski;
      else if (k) y = O().koy(rows, q.p, k[0], k[1]) || q.eski;
      else if (q.tur === 'tut' && q.p.tek) y = q.eski;
      rows = q.eski;
      if (!degis(y, q.eski)) bak();
    }
    host.addEventListener('pointermove', surukle);
    host.addEventListener('pointerup', birak);
    host.addEventListener('pointercancel', birak);
    host.addEventListener('contextmenu', e => {
      if (e.target.closest('.tepsi,.oda')) e.preventDefault();
    });
    /* klavye: parçaya Enter ile basınca seçilir */
    $('.tepsi').addEventListener('click', e => {
      const b = e.target.closest('[data-p]');
      if (b && e.detail === 0) {
        sec(secili === b.dataset.p ? null : b.dataset.p);
        ipucu();
      }
    });
    function ipucu() {
      const p = PARCA.find(q => q.id === secili),
        h = $('#hukum');
      if (p) {
        h.className = 'hukum';
        h.textContent = p.id === 'sil' ? 'Silmek için karelere dokun.' : p.ad + ' seçili. Koymak için odaya dokun.';
      } else if (rapor) yazRapor();
    }

    /* ---------- oynama ---------- */
    function don() {
      if (oyun) {
        oyun.stop();
        oyun = null;
      }
      $('#odasahne').innerHTML = '';
      $('.oyna').hidden = true;
      $('.kur').hidden = false;
      olcu();
      if (rapor) yazRapor();
    }
    function oyna() {
      $('.kur').hidden = true;
      $('.oyna').hidden = false;
      let dash = false,
        sira = null,
        no = 0;
      const ses = root.KOC.snd,
        make = () => {
          dash = false;
          const R = sira || rows,
            k = O().canli(d.make(R), R, o => ses(o === 'yay' ? 'zipla' : o === 'anahtar' ? 'para' : 'ok', 2)),
            as = k.step.bind(k);
          k.step = h => {
            as(h);
            const m = k.m.dash;
            if (m && m.has('dash_time_left') && root.GD.num(m.get('dash_time_left')) > 0) dash = true;
          };
          return k;
        };
      oyun = root.Stage(
        {
          vis: {
            kind: 'stage',
            startText: 'Baştan',
            sade: true,
            buttons: d.tuslar,
            enumName: 'State',
            make,
            kur: d.kur,
            onWin: t => {
              if (!no) oynandi = { t, dash };
              const s = d.sonraki ? d.sonraki(no) : null;
              if (s) {
                no++;
                sira = s;
                return { baslik: 'Oda geçildi', alt: 'Sıradaki oda açılıyor', devam: true };
              }
              if (no) {
                no = 0;
                sira = null;
                return { baslik: 'Hepsi bitti' };
              }
            },
          },
        },
        $('#odasahne'),
        () => '',
      );
      $('#odasahne [data-k=start]').click();
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-e]');
      if (!b) return;
      const k = b.dataset.e;
      if (k === 'oyna') oyna();
      else if (k === 'don') don();
      else if (k === 'geri') {
        if (gecmis.length) {
          rows = gecmis.pop();
          oynandi = null;
          d.kaydet(rows);
          bak();
        }
      } else if (k === 'temiz') {
        degis(O().bos());
      } else if (k === 'yol') {
        yolAcik = !yolAcik;
        b.setAttribute('aria-pressed', String(yolAcik));
        b.textContent = yolAcik ? 'Yolu gizle' : 'Yolu göster';
        ciz();
      }
    });
    const ro = new ResizeObserver(() => {
      if (!$('.kur').hidden) olcu();
    });
    ro.observe(kut);
    PX.hazir(() => {
      host.querySelectorAll('[data-p]').forEach(b =>
        simge(
          b,
          PARCA.find(p => p.id === b.dataset.p),
        ),
      );
      olcu();
    });
    bak();
    function ac(r) {
      don();
      par = elde = imlec = null;
      rows = r;
      gecmis = [];
      oynandi = null;
      bak();
    }
    /* hayalet: { x, y, yuz, vx, ph, iz } kayıttaki oyuncu, null: yok. isaret: takılınan sütun, 0: yok */
    return {
      ac,
      hayalet: o => {
        hay = o;
        ciz();
      },
      isaret: x => {
        isr = x;
        ciz();
      },
      goster: () => {
        const r = kut.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight) kut.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      stop: () => {
        clearTimeout(sayac);
        ro.disconnect();
        if (oyun) oyun.stop();
      },
    };
  }
  root.LevelEditor = LevelEditor;

  /* ---------- derslerdeki editör: oda ile kod aynı metni gösterir ----------
   L.kur: { parca, tempo, iki, adlar, bot, izle: { ilk: ilk oda } oyuncu kayıtları (playtest_view.js), src(): odada oynanan karakter, yoksa standart }, L.kur.yaz(src): kodu değiştirir. Dönen: { stop, oku(src): kod elle değişince } */
  function visKur(L, host, getSrc) {
    const D = L.kur,
      S = D.src ? { src: D.src() } : O().standart(),
      K = root.KOC;
    let sec = 0,
      son = getSrc(),
      kayit = null;
    const al = () =>
      O()
        .odalar(son)
        .map(q => q[1]);
    let l = al();
    host.innerHTML = `${D.adlar ? `<div class="skiyas odasec" role="group" aria-label="Odalar">${D.adlar.map((x, i) => `<button type="button" data-o="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>` : ''}<p class="hukum kotu" id="odabozuk" hidden>Koddaki oda bozuk. Kodda düzelt ya da odada bir parça oynat, yeniden yazılır.</p><div></div>`;
    const uyar = () => {
      host.querySelector('#odabozuk').hidden = !!l[sec];
    };
    const api = LevelEditor(host.lastElementChild, {
      sk: K.skinOf(),
      rows: l[sec],
      src: S.src,
      J: S.J,
      ders: true,
      parca: D.parca.split(' '),
      tempo: D.tempo,
      iki: D.iki,
      bot: D.bot,
      kayit: !!D.izle,
      dash: !D.src,
      tuslar: ['ui_left', 'ui_right', 'jump', ...(D.src ? [] : ['dash'])],
      kaydet: r => {
        l[sec] = r;
        son = O().kodaYaz(son, sec, r);
        if (D.izle) son = root.SABIT.koy(son, 'GUESS', -1);
        uyar();
        D.yaz(son);
        if (kayit) kayit.yenile();
      },
      sonraki: n => l[sec + n + 1] || null,
      make: r =>
        new K.Koca(S.src, r, {
          bolum: { id: 'oda', ad: 'Oda', ders: [], tur: 'benim', rows: r, ek: {} },
          zor: false,
          kat: 1,
          g: {},
          kaydet: () => {},
        }),
    });
    const ac = () => {
      uyar();
      if (l[sec]) api.ac(l[sec]);
    };
    if (D.adlar)
      host.firstChild.onclick = e => {
        const b = e.target.closest('[data-o]');
        if (!b) return;
        sec = +b.dataset.o;
        host.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        ac();
      };
    uyar();
    if (D.izle)
      kayit = root.Kayit({
        host: host.querySelector('#kayit'),
        ed: api,
        ilk: D.izle.ilk,
        rows: () => l[0],
        src: () => son,
        yaz: s => {
          son = s;
          D.yaz(s);
        },
      });
    return {
      stop: () => {
        if (kayit) kayit.stop();
        api.stop();
      },
      oku: s => {
        if (s === son) return;
        son = s;
        const y = al();
        if (y.join() !== l.join() || !y[sec]) {
          l = y;
          ac();
        }
        if (kayit) kayit.yenile();
      },
    };
  }
  root.visKur = visKur;
})(window);

;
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

;
/* routes.js — adres çubuğunda görünen adlar. Uygulama içeride kendi kimliklerini kullanır (#ders-zipla), adreste İngilizcesi durur (#lesson-jumping).
   Kimlikler kayıtta da geçtiği için değişmez. Eski Türkçe adresler de açılır, açılınca İngilizcesine döner. İki dilde de adres aynıdır. */
(function (root) {
  'use strict';
  const oku = s =>
    Object.fromEntries(
      s
        .trim()
        .split(/\s+/)
        .map(x => x.split('=')),
    );
  const SAYFA = oku(
    'harita=map oyunum=my-game koleksiyon=collection istatistik=progress ayarlar=settings yedek=backup kavramlar=concepts dosyalar=game-files gunluk=daily tekrar=review serbest=sandbox oda=room-builder projeler=projects godot=godot-basics gizlilik=privacy lisans=license bildir=report',
  );
  const TUR = oku('ders=lesson zor=hard ekstra=extra bonus=bonus pratik=practice proje=project dosya=game-file');
  const DERS = oku(`
  kare=one-frame girdi=reading-keys animasyon=animations govde=which-node katman=collision-layers akis=game-flow halka=your-loop herkes=play-for-everyone
  uyandir=wake-up paralar=coins yerde=grounded firlat=launch oda-kapi=room-rusty-robot oda-vida=room-screws merhaba=first-script oda-ters=bug-wrong-turn kutu=variables oda-sifre=room-keep-in-mind
  ziplasec=jump-height degisken=functions oda-merdiven=room-stairs ara-satir=missing-lines ara-ay=moonwalk bos-t=first-character kosul=conditions oda-catal=room-fork dongu=for-loop oda-koridor=room-corners
  while=while-loop oda-karanlik=room-dark-corridor oda-sayim=room-stocktaking intfloat=int-and-float metin=strings oda-atla=bug-count-is-off match=match oda-oklar=room-arrows oda-labirent=room-maze bos-u=night-tower
  ara-duvar=slippery-wall boss-t=boss-giant-slime yuru=walking zipla=jumping vektor=vector2 oda-ev=room-way-back dash=dash duvar=wall-jump sinyal=signals oda-adres=room-address toplama=pickups hasar=damage bos-m=jetpack
  sampiyon=one-line-champion kararkur=build-a-decision sandikbedel=price-of-a-chest beklenen=risky-chest birdalis=one-more-dive sikiciarena=boring-arena boss-n=boss-one-button-giant
  olcu=measurements yazisiz=teach-without-text kestirme=risky-shortcut nefes=breathing-room izle=watch-players egri=ordering-rooms boss-l=boss-level-keeper
  dizi=arrays oda-iz=room-breadcrumbs oda-ortalama=room-average sozluk=dictionaries oda-fiyat=room-price-list filtre=filtering sayma=counting ates=bullets oda-bozukkutu=bug-bad-box sinif=classes bos-k=rewind-time
  ara-podyum=high-scores boss-k=boss-mimic durum=state-machine oda-emir=room-last-order dusman=enemy-ai uyari=enemy-warning aynidusman=same-enemy oda-devriye=room-past-the-guard yumusat=smoothing kamera=camera
  tekrar=try-again oda-gece=room-night-shift bos-d=your-own-guard boss-m=boss-steel-guard ziphis=jump-feel esneme=squash-and-stretch vurus=hit-weight travma=screen-shake butce=effect-budget okunur=where-is-the-slime
  sesler=everyone-at-once agirlik=three-weights ara-asili=stop-in-midair bos-h=ground-slam soz=one-sentence-promise erken=early-return oda-supurge=room-sweeping tipler=static-types referans=references oda-bant=room-conveyor
  ozellik=setters-getters kalitim=inheritance bilesen=components oda-ikirobot=room-two-robots kaynak=resources ara-harita=walk-on-the-map bos-s=text-dungeon boss-s=boss-spaghetti-hydra
  agac=scene-tree yasam=lifecycle grup=groups bekle=await-and-tweens sahneuret=instantiate otoyol=autoload arayuz=ui-and-pausing bos-g=gem-rain ara-kilitoda=locked-room boss-g=boss-tree-keeper
  kolonidoy=feed-the-colony kolonidongu=vicious-circle kolonikartopu=snowball koloniotuz=thirty-days oda-enagir=room-largest-number kabarcik=bubble-sort oda-raf=room-messy-bag ikili=binary-search oda-kat=room-which-level
  ozyineleme=recursion komsu=grids oda-magara=room-branching-cave flood=flood-fill bfs=shortest-path oda-kestirme=room-shortcut astar=cheapest-path zindan=procedural-dungeon oda-toplayici=room-collector bos-a=escape-the-fire
  boss-a=boss-maze-golem koni=vision-cone ganimet=fair-randomness komut=command-pattern oda-gerial=room-undo kayit=saving canta=bag-promise cantaistek=one-more-request oda-telgraf=room-telegraph ara-uretici=slime-nest
  dalga=wave-manager oda-kurye=room-courier teshis=why-is-it-boring bos-b=secret-move ara-zehir=poison-swamp boss-b=boss-clock-tower stil=reading-a-file oda-rekor=bug-lost-record envanter=stacking-inventory fsm=state-pattern
  ayikla=debugging devral=seems-to-work oda-uzunsalon=bug-only-on-this-map duzenle=refactoring sessizhata=silent-bug oda-kayitnoktasi=bug-coin-stays boss-r=boss-code-reviewer buyuko=big-o bellek=dynamic-programming
  oncelik=priority-queue izgara=spatial-grid final=cave-escape bitir=stuttering-frame`);
  const PROJE = oku(
    'platform=platformer arena=arena-shooter zindan=dungeon bitir=finish-it kendi=your-own-game g-ilk=first-project g-karakter=move-your-character g-ses=animation-and-sound g-his=hits-and-dust g-hata=catch-the-bug g-cikis=export-your-game',
  );
  const DOSYA = oku(
    'celeste=celeste rollerdrome=rollerdrome swindle=the-swindle hollow=hollow-knight spire=slay-the-spire',
  );
  const ters = o => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
  const LISTE = { ders: DERS, zor: DERS, bonus: DERS, pratik: DERS, proje: PROJE, dosya: DOSYA, ekstra: {} };
  const TL = new Map(Object.values(LISTE).map(o => [o, ters(o)])),
    TS = ters(SAYFA),
    TT = ters(TUR);
  const al = (o, k) => (Object.hasOwn(o, k) ? o[k] : null);
  /* pratik adresinin sonunda alıştırmanın sırası durur: pratik-zipla-2 */
  const cevir = (o, id, tur) => {
    const m = tur === 'pratik' && /^(.+)(-\d+|-break|-fix)$/.exec(id);
    return m ? (al(o, m[1]) || m[1]) + m[2] : al(o, id) || id;
  };
  const bol = (h, turler) => {
    const t = Object.keys(turler).find(t => h.startsWith(t + '-'));
    return t && [t, h.slice(t.length + 1)];
  };
  const Y = (root.YOL = {
    SAYFA,
    DERS,
    PROJE,
    DOSYA,
    /* uygulamanın adı → adreste görünen. Tanımadığını olduğu gibi bırakır. */
    dis(h) {
      const s = al(SAYFA, h);
      if (s) return s;
      const b = bol(h, TUR);
      return b ? TUR[b[0]] + '-' + cevir(LISTE[b[0]], b[1], b[0]) : h;
    },
    /* adreste görünen (ya da eski Türkçe adres) → uygulamanın adı */
    ic(h) {
      const s = al(TS, h);
      if (s) return s;
      const b = bol(h, TT);
      if (!b || Object.hasOwn(SAYFA, h)) return h;
      const t = TT[b[0]];
      return t + '-' + cevir(TL.get(LISTE[t]), b[1], t);
    },
    simdi: () => Y.ic(root.location.hash.slice(1)),
    /* adres çubuğunu İngilizceye çevirir, geçmişe yeni sayfa eklemez */
    duzelt() {
      const h = root.location.hash.slice(1),
        d = Y.dis(Y.ic(h));
      if (d !== h)
        try {
          root.history.replaceState(root.history.state, '', '#' + d);
        } catch (e) {
          /* gömülü sayfada adres değiştirilemeyebilir */
        }
    },
  });
  /* Bağlantının üstüne gelince ya da basınca adresi çevrilir, tarayıcının altta gösterdiği ve kopyaladığı da İngilizce olur. */
  if (root.document && root.document.addEventListener)
    for (const o of ['pointerover', 'pointerdown', 'focusin'])
      root.document.addEventListener(
        o,
        e => {
          const a = e.target.closest && e.target.closest('a[href^="#"]');
          if (!a) return;
          const h = a.getAttribute('href').slice(1),
            d = Y.dis(Y.ic(h));
          if (d !== h) a.setAttribute('href', '#' + d);
        },
        true,
      );
})(typeof window === 'undefined' ? globalThis : window);

;
/* about.js — uygulamanın kendisiyle ilgili sayfalar: gizlilik (#gizlilik), lisans (#lisans) ve hata bildirme (#bildir).
   Hata notu bu cihazda hazırlanır, kendiliğinden hiçbir yere gitmez. views.js'ten önce yüklenir. */
(function (root) {
  'use strict';
  /* Boş bırakılırsa not GitHub'da açılmaz, yalnızca kopyalanır. */
  const ADRES = 'https://github.com/gd-sprint/gd-sprint.github.io/issues/new';
  const T = root.T,
    hatalar = [];
  let sonDers = '';
  const kisa = (s, n) => String(s).replace(/\s+/g, ' ').slice(0, n);
  const ekle = (m, y) => {
    const s = kisa(m, 200) + (y ? ' (' + y + ')' : '');
    if (!hatalar.includes(s)) hatalar.push(s);
    if (hatalar.length > 5) hatalar.shift();
  };
  addEventListener('error', e => {
    if (e.message)
      ekle(
        e.message,
        kisa(e.filename || '', 200)
          .split('/')
          .pop() +
          ':' +
          (e.lineno || 0),
      );
  });
  addEventListener('unhandledrejection', e => ekle((e.reason && e.reason.message) || e.reason, ''));
  const bak = () => {
    const m = root.YOL.simdi().match(
      /^((?:ders|zor|ekstra|bonus|pratik|proje|dosya)-[\w-]+|oyunum|oda|serbest|gunluk|tekrar)$/,
    );
    if (m) sonDers = m[1];
  };
  addEventListener('hashchange', bak);
  bak();
  const nerede = () =>
    root.claude && root.claude.use
      ? 'Claude'
      : matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
        ? 'ana ekran'
        : 'tarayıcı';
  /* öğrencinin kodu ve ilerlemesi nota girmez */
  const not_ = ne =>
    [
      ne.trim(),
      '',
      '---',
      T('Son açık sayfa') + ': ' + (sonDers ? '#' + root.YOL.dis(sonDers) : T('yok')),
      T('Açıldığı yer') + ': ' + T(nerede()),
      T('Ekran') + ': ' + innerWidth + 'x' + innerHeight,
      T('Tarayıcı') + ': ' + navigator.userAgent,
      ...hatalar.map(h => T('Hata') + ': ' + h),
    ].join('\n');

  root.Hakkinda = o => {
    const sayfa = (ad, geri, html) => {
      o.updateTop();
      o.chrome('ayarlar');
      o.main.innerHTML =
        root.YeniGorunum.ust(ad, geri, { alt: 1 }) +
        `<section class="band yazi"><h1 class="sr">${ad}</h1>${html}</section>`;
    };
    const Y = {
      gizlilik() {
        const ic = !!(root.claude && root.claude.use);
        sayfa(
          T('Gizlilik'),
          'ayarlar',
          `<p>${T('Bu uygulamada reklam ve takip kodu yok. Senden ad ya da e-posta istemez.')}</p>
        <h2>${T('İlerlemen')}</h2><p>${ic ? T('Bitirdiğin dersler ve kodların bu cihazda ve kendi Claude hesabında durur.') : T('Bitirdiğin dersler ve kodların sadece bu tarayıcıda durur. Tarayıcının site verilerini silersen ilerlemen de silinir.')}</p>
        <h2>${T('Yapay zeka')}</h2><p>${ic ? T("Bir şey sorduğunda sorun, o dersin görevi ve yazdığın kod Claude'a gider.") : T('Bu uygulama hiçbir yapay zekaya bağlanmaz. "Soruyu kopyala"ya basarsan sorun, dersin görevi ve kodun panoya kopyalanır. Nereye yapıştıracağına sen karar verirsin.')}</p>
        ${ic ? '' : `<h2>${T('Siteyi açarken')}</h2><p>${T('Uygulamanın dosyaları tek bir sunucudan gelir. Sunucuyu işleten şirket, her sitede olduğu gibi IP adresini görebilir.')}</p>`}
        <h2>${T('Hata notu')}</h2><p>${T('Hata bildirirken hazırlanan notta şunlar olur: yazdıkların, son açtığın sayfa, uygulamayı nereden açtığın, ekran ölçün, tarayıcının adı ve sürümü, varsa son teknik hatalar.')}</p><p>${T('Kodun ve ilerlemen nota eklenmez, yalnızca teknik hata metninde kodundan bir ad geçebilir. Göndermeden önce "Notun tamamı"na basıp hepsini okuyabilirsin.')}</p>${ADRES ? `<p>${T('"GitHub\'da aç"a basınca not GitHub\'a gider. Orada yayınlarsan herkes görebilir.')}</p>` : ''}`,
        );
      },
      lisans() {
        const git = (u, ad) => `<a href="${u}" target="_blank" rel="noopener">${ad}</a>`;
        sayfa(
          T('Lisans'),
          'ayarlar',
          `<p>Copyright © 2026 Umut Yıldız</p><p>${T('GDSprint, ticari olmayan amaçlarla ücretsiz olarak kullanılabilir, değiştirilebilir ve dağıtılabilir.')}</p>
        <h2>${T('Geçerli lisanslar')}</h2><p>${T('Yazılım:')} ${git('https://polyformproject.org/licenses/noncommercial/1.0.0', 'PolyForm Noncommercial 1.0.0')}</p><p>${T('Eğitim içeriği:')} ${git('https://creativecommons.org/licenses/by-nc/4.0/', 'CC BY-NC 4.0')}</p><p>${T('Kenney varlıkları, yazı tipleri ve Godot Engine materyalleri kendi lisanslarına tabidir.')}</p>
        <h2>${T('Kullanıcı projeleri')}</h2><p>${T('Kullanıcıların yazdığı kodun tüm hakları kendilerine aittir. Derslerdeki kod örnekleri ve indirilen Godot proje dosyaları, ticari oyunlar dâhil olmak üzere kullanıcıların kendi oyunlarında kullanılabilir. Bu izin, derslerin ve projelerin eğitim materyali olarak satılmasını kapsamaz.')}</p><h2>${T('Atıf')}</h2><p>${T('Dağıtımlarda telif hakkı bildirimi korunmalı, bu siteye ve geçerli lisanslara bağlantı verilmeli, yapılan değişiklikler belirtilmelidir.')}</p><h2>${T('Ticari kullanım')}</h2><p>${T('Diğer tüm ticari kullanımlar, hak sahibinin önceden vereceği yazılı izne tabidir.')} ${T('İzin talepleri herkese açık olarak şu sayfadan iletilebilir:')} ${git('https://github.com/gd-sprint/gd-sprint.github.io/issues', 'GitHub Issues')}</p>
        <p>${git('https://github.com/gd-sprint/gd-sprint.github.io/blob/main/LICENSE.md', T('Lisans metninin tamamı'))}</p>`,
        );
      },
      bildir() {
        sayfa(
          T('Hata bildir'),
          sonDers || 'ayarlar',
          `<p>${T('Ne yaptın, ne oldu? Birkaç cümle yeter.')}</p><textarea id="bne" rows="4" maxlength="1500" aria-label="${T('Ne oldu?')}" placeholder="${T("Mesela: Zıplama dersinde Çalıştır'a bastım, ekran boş kaldı.")}"></textarea>
        <details><summary>${T('Notun tamamı')}</summary><pre id="bnot" class="hnot"></pre></details>
        <div class="acts"><button type="button" class="btn" id="bgit">${ADRES ? T("GitHub'da aç") : T('Notu kopyala')}</button></div><p id="bson" role="status"></p>${ADRES ? `<p class="muted">${T('GitHub hesabı gerekir. Yazdıkların orada herkese görünür.')}</p>` : `<p class="muted">${T('Kopyaladığın notu, uygulamayı sana veren kişiye gönder.')}</p>`}`,
        );
        const $ = s => o.main.querySelector(s),
          ne = $('#bne'),
          yaz = () => {
            $('#bson').textContent = '';
            $('#bnot').textContent = not_(ne.value);
          };
        ne.oninput = yaz;
        yaz();
        $('#bgit').onclick = async () => {
          if (!ne.value.trim()) {
            $('#bson').textContent = T('Önce ne olduğunu yaz.');
            ne.focus();
            return;
          }
          const m = not_(ne.value);
          if (ADRES) {
            const a = document.createElement('a');
            a.href = ADRES + '?title=' + encodeURIComponent(kisa(ne.value, 70)) + '&body=' + encodeURIComponent(m);
            a.target = '_blank';
            a.rel = 'noopener';
            a.click();
            return;
          }
          try {
            await navigator.clipboard.writeText(m);
            $('#bson').textContent = T('Not kopyalandı.');
          } catch (e) {
            const d = $('details');
            d.open = true;
            getSelection().selectAllChildren($('#bnot'));
            $('#bson').textContent = T('Buradan kopyalayamadım. Seçili metni kendin kopyala.');
          }
        };
      },
    };
    return Y;
  };
})(window);

;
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

;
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

;
/* views.js — harita, günlük görev, tekrar, bonus, kendi oyunun, koleksiyon, istatistik, boss sahnesi, kutlama ve tur.
   app.js bunu Views(ctx) ile kurar; ctx.P() güncel ilerlemeyi verir. */
(function (root) {
  'use strict';
  const PX = root.PX,
    K = root.KOC,
    GD = root.GD,
    EN = root.GDEngine,
    Q = root.QUIZ;
  const I = (d, f) =>
    `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    cark: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M19.1 10.0L22.4 10.0L22.4 14.0L19.1 14.0L18.4 15.6L20.8 17.9L17.9 20.8L15.6 18.4L14.0 19.1L14.0 22.4L10.0 22.4L10.0 19.1L8.4 18.4L6.1 20.8L3.2 17.9L5.6 15.6L4.9 14.0L1.6 14.0L1.6 10.0L4.9 10.0L5.6 8.4L3.2 6.1L6.1 3.2L8.4 5.6L10.0 4.9L10.0 1.6L14.0 1.6L14.0 4.9L15.6 5.6L17.9 3.2L20.8 6.1L18.4 8.4ZM12 8.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 0 0 0-7.2Z"/></svg>',
    star: I(
      '<path d="M12 2.800l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8L12 2.800z"/>',
      1,
    ),
    kilit: I('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>'),
    ara: I('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>'),
    tik: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    ses: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>'),
  };
  const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
    AY = [
      'Ocak',
      'Şubat',
      'Mart',
      'Nisan',
      'Mayıs',
      'Haziran',
      'Temmuz',
      'Ağustos',
      'Eylül',
      'Ekim',
      'Kasım',
      'Aralık',
    ];
  const tarih = n => {
    const s = K.nstr(n);
    return +s.slice(8) + ' ' + AY[+s.slice(5, 7) - 1];
  };
  const TIP = {
    h: 'Hata avı',
    c: 'Çıktıyı tahmin et',
    k: 'Kısa kod',
    s: 'Kavram',
    b: 'Kodu boz',
    d: 'Bul ve düzelt',
    y: 'Yeni durum',
  };

  function Views(ctx) {
    const { main, esc, codeify, CH_COL } = ctx,
      P = ctx.P,
      L_ = root.LESSONS,
      CH = root.CHAPTERS;
    const $ = (s, r) => (r || document).querySelector(s),
      g = () => K.G(P());
    const yildiz = id =>
      `<span class="stars" aria-label="${K.stars(P(), id)} yıldız">${[0, 1, 2].map(i => `<i class="${((g().st[id] || 0) >> i) & 1 ? 'on' : ''}">${IC.star}</i>`).join('')}</span>`;
    K.skinOf = () => K.skin(P());

    /* ---------- kutlama ---------- */
    const queue = [];
    function cele(list) {
      queue.push(...list);
      if (!$('#cele')) next();
    }
    function celeKapat() {
      queue.length = 0;
      const d = $('#cele');
      if (d) d.close();
    }
    function next() {
      const it = queue.shift();
      if (!it) return;
      const d = document.createElement('dialog');
      d.id = 'cele';
      d.className = 'cele';
      d.innerHTML = `${it.item ? '<canvas width="480" height="300"></canvas>' : `<div class="big" aria-hidden="true">${it.big}</div>`}<h2>${esc(it.t)}</h2><p>${esc(it.p)}</p><div class="acts">${it.item ? '<button class="btn" data-a="tak">Şimdi kullan</button>' : ''}<button class="btn ${it.item ? 'ghost' : ''}" data-a="ok">${it.item ? 'Sonra' : 'Devam'}</button></div>`;
      document.body.appendChild(d);
      d.showModal();
      if (it.item) itemCanvas($('canvas', d), it.item);
      K.snd('seviye');
      K.confetti(60);
      d.addEventListener('close', () => {
        d.remove();
        next();
      });
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        if (b.dataset.a === 'tak') {
          g().skin[it.item.slot] = it.item.id;
          ctx.save();
          K.snd('ok', 5);
        }
        d.close();
      });
    }
    /* üçüncü yıldızın nasıl alındığı bir kez, ilk zor hâl açılınca anlatılır */
    function zorSoz() {
      const G = g();
      if (G.zorSoz) return;
      G.zorSoz = 1;
      ctx.save();
      const d = document.createElement('dialog');
      d.id = 'zorsoz';
      d.className = 'cele';
      d.innerHTML = `<div class="stars" style="margin-top:22px" aria-hidden="true"><i class="on">${IC.star}</i><i class="on">${IC.star}</i><i class="on">${IC.star}</i></div><h2>${root.T('Üçüncü yıldız zor')}</h2><p>${root.T('Üçüncü yıldızı almak için dersin daha zor bir problemini çözmen gerekiyor.')}</p><div class="acts"><button class="btn" autofocus>${root.T('Başla')}</button></div>`;
      document.body.appendChild(d);
      d.showModal();
      d.addEventListener('close', () => d.remove());
      $('button', d).onclick = () => d.close();
    }
    const celeOf = (up, yeni) => [
      ...(up
        ? [
            {
              big: up,
              t: 'Seviye atladın',
              p:
                K.rank(up) !== K.rank(up - 1)
                  ? 'Yeni unvanın ' + K.rank(up) + '.'
                  : up +
                    '. seviyedesin.' +
                    (r => (r ? ' ' + r[0] + '. seviyede unvanın ' + r[1] + ' olacak.' : ''))(
                      K.RANKS && K.RANKS.find(r => r[0] > up),
                    ),
            },
          ]
        : []),
      ...(yeni || []).map(i => ({ item: i, t: i.ad, p: 'Koleksiyona eklendi.' })),
    ];
    function xpFly(n) {
      if (!n || root.Efekt.puan(n)) return;
      const e = document.createElement('div');
      e.className = 'xpfly';
      e.textContent = '+' + n + ' XP';
      document.body.appendChild(e);
      setTimeout(() => e.remove(), 1500);
    }
    /* XP veren her küçük işten sonra: seviye ve seri ödülünü de denetler */
    function reward(f) {
      const a = K.unlocked(P()).map(i => i.id),
        r = f() || { n: 0, up: 0 };
      const y = K.unlocked(P()).filter(i => !a.includes(i.id));
      ctx.save();
      ctx.updateTop();
      xpFly(r.n);
      cele(celeOf(r.up, y));
      return r;
    }

    /* ---------- çizim ---------- */
    const thumbSk = it => {
      const o = K.skin(P());
      return Object.assign(o, { [it.slot]: it });
    };
    const backdrop = (c, W, H, tema, gy) => root.StageDraw.arka(c, W, H, tema, gy, H / 6);
    function drawHero(c, x, by, z, sk, t, run) {
      c.save();
      c.translate(x, by);
      c.scale(z, z);
      if (sk.iz.id !== 'izyok')
        for (let i = 0; i < 9; i++) {
          const u = (i * 37 + t) % 60;
          c.globalAlpha = 1 - u / 60;
          c.fillStyle = sk.iz.id === 'toz' ? '#ffc22e' : '#7fd6ff';
          c.fillRect(-16 - u * 0.5, -8 - ((i * 13) % 24), 4, 4);
        }
      c.globalAlpha = 1;
      root.StageDraw.hero(
        c,
        { x: 0, by: 0, w: 24, h: 32, face: 1, vx: run ? 200 : 0, vy: 0, floor: true, t, ph: t / 18 },
        sk,
      );
      c.restore();
    }
    function itemCanvas(cv, it) {
      PX.hazir(() => {
        const c = cv.getContext('2d'),
          W = cv.width,
          H = cv.height,
          gy = H * 0.8,
          sk = thumbSk(it),
          S = root.StageDraw,
          z = H / 58;
        c.imageSmoothingEnabled = false;
        root.StageDraw.arka(c, W, H, it.slot === 'tema' ? it.id : 'gunduz', gy, H / 5);
        c.save();
        c.translate(W / 2, it.slot === 'dusman' ? gy : H * 0.45);
        c.scale(z, z);
        if (it.slot === 'mermi') S.bullet(c, 0, 0, 1, 0, 0, sk);
        else if (it.slot === 'para') S.coin(c, 0, 0, 1, sk);
        else if (it.slot === 'dusman') S.foe(c, 0, 0, 0, -1, 10, sk);
        c.restore();
        if (['renk', 'iz', 'tema'].includes(it.slot))
          drawHero(c, W / 2, gy, it.slot === 'tema' ? z * 0.6 : z, sk, 20, false);
      });
    }

    /* ---------- üst çubuk ve sekmeler ---------- */
    const TABS = [
      ['', 'c0', 'Ana sayfa'],
      ['harita', 't88', 'Harita'],
      ['oyunum', 't65', 'Oyunum'],
      ['koleksiyon', 't67', 'Koleksiyon'],
      ['istatistik', 't111', 'Gelişim'],
    ];
    /* gtab: bilgisayarda sol menüde yeri olan ama telefonda sekmesiz açılan sayfa */
    const GTAB = [
      ['projeler', 'i85', 'Godot'],
      ['ayarlar', '', 'Ayarlar'],
    ];
    let sonTab = null;
    /* bilgisayarda iki sütun: solda sayfanın asıl işi, sağda yanında duran bilgi. Telefon aynı parçaları kendi sırasıyla alt alta basar. */
    const sut = (ad, sol, yan, alt) =>
      `<div class="sut ${ad}"><div class="s1">${sol}</div><aside class="s2">${yan}</aside>${alt ? `<div class="s3">${alt}</div>` : ''}</div>`;
    PX.genis.addEventListener('change', () => {
      if (sonTab) chrome(...sonTab);
    });
    function chrome(tab, gtab) {
      sonTab = [tab, gtab];
      const genis = PX.genis.matches;
      if (genis && gtab) tab = gtab;
      document.body.classList.toggle('ders', tab === null);
      document.body.classList.toggle('ev', tab === '' || tab === 'harita');
      let n = $('#tabs');
      if (!n) {
        n = document.createElement('nav');
        n.id = 'tabs';
        n.setAttribute('aria-label', 'Bölümler');
        document.body.appendChild(n);
      }
      n.innerHTML = (genis ? [...TABS, ...GTAB] : TABS)
        .map(
          t =>
            `<a href="#${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}>${t[1] ? PX.simge(t[1]) : IC.cark}<span>${t[2]}</span></a>`,
        )
        .join('');
      PX.simgeler(n);
      if (!n.izle) {
        n.izle = true;
        new ResizeObserver(sekmeSigdir).observe(n);
        if (document.fonts) document.fonts.ready.then(sekmeSigdir);
      }
      sekmeSigdir();
    }
    /* Yazılar sığmıyorsa (telefonun yazı boyutu çok büyükse) yalnızca açık sekmenin adı görünür, o da sığmıyorsa hepsi simge olur. Adları ekran okuyucu yine okur. */
    function sekmeSigdir() {
      const n = $('#tabs');
      if (!n) return;
      n.classList.remove('dar', 'simge');
      if (PX.genis.matches || !n.clientWidth) return;
      const tasan = () =>
        [...n.children].some(a => a.lastElementChild.offsetWidth > a.clientWidth - 2) || n.scrollWidth > n.clientWidth;
      if (tasan()) {
        n.classList.add('dar');
        if (tasan()) n.classList.add('simge');
      }
      document.documentElement.style.setProperty(
        '--mek',
        Math.max(0, n.firstElementChild.offsetHeight - 56) + 'px',
      ); /* menü uzadıysa üstündeki çubuk da yukarı çıkar */
    }

    /* ---------- harita ----------
     Her bölüm tek canvas: 1 birim = 1 sprite pikseli, CSS 3 kat büyütür. Ders başına 35 birim (105 px) yükseklik. */
    const ADIM = 35,
      BAS = 20,
      SON = 34,
      BOSS = { slime: ['d', 108], sandik: ['d', 92], golem: ['d', 109], robot: ['c', 21] };
    const koyu = PX.koyu,
      ana = id => L_.filter(l => l.ch === id && !l.secmeli),
      yan = id => L_.filter(l => l.ch === id && l.secmeli),
      bitenler = ls => ls.filter(l => P().done[l.id]).length;
    const kisimlar = root.KISIMLAR.map((k, i) => ({
      no: i + 1,
      ad: k.ad,
      soru: k.soru,
      bos: k.bos,
      ch: [...k.ch].map(id => CH.find(c => c.id === id)),
    }));
    function haritaCiz(cv) {
      if (!cv.parentNode.clientWidth) return; /* kapalı kısım, açılınca çizilir */
      const ch = CH.find(x => x.id === cv.dataset.ch),
        ls = ana(ch.id),
        p = P(),
        [z, gok, sus] = PX.BOLUM[ch.id],
        n = PX.GOK[gok],
        c = cv.getContext('2d');
      const W = Math.ceil(cv.parentNode.clientWidth / 3),
        H = BAS + ls.length * ADIM + SON;
      cv.width = W;
      cv.height = H;
      cv.style.width = W * 3 + 'px';
      cv.style.height = H * 3 + 'px';
      c.imageSmoothingEnabled = false;
      c.fillStyle = n[1];
      c.fillRect(0, 0, W, H);
      PX.gok(c, W, H, gok, H - 18 - 24, 24, 0);
      c.fillStyle = n[1];
      c.fillRect(0, 0, W, H - 42);
      if (koyu()) {
        c.save();
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = PX.KOYU[gok];
        c.fillRect(0, 0, W, H);
        c.restore();
      }
      const o = koyu() ? { carp: PX.KARO } : undefined;
      for (let x = 0; x < W; x += 18) PX.zemin(c, z, x, H - 18, 18, false, true, true, true, o);
      const next = sirada();
      ls.forEach((l, i) => {
        const sag = i % 2,
          y = BAS + i * ADIM,
          k = x => (sag ? W - x - 18 : x),
          ok = p.done[l.id],
          simdi = l === next;
        for (let j = 0; j < 4; j++)
          PX.zemin(c, z, k(-10 + j * 18), y + 18, 18, false, false, sag ? j < 3 : true, sag ? true : j < 3, o);
        PX.ciz(c, 't', ok ? 11 : simdi ? 10 : 28, k(8), y, 18, 18);
        const koy = (q, no, b, ek) => PX.ciz(c, q, no, sag ? W - 30 - b : 30, y + 18 - b, b, b, ek);
        if (simdi) {
          const s = K.skin(p).renk.k;
          koy(s[0], s[1], s[0] === 'd' ? 16 : 24, { ters: s[3] ? !!sag : !sag });
        } else if (l.boss) {
          const b = BOSS[l.boss.tip];
          koy(b[0], b[1], b[0] === 'd' ? 16 : 24, {
            renk: b[1] === 92 ? undefined : l.boss.renk,
            ters: b[0] === 'c' && !sag,
          });
        } else if (l.oda) koy('c', l.oda.ariza ? 15 : 18, 24, { ters: !sag });
        else if (i % 3 === 1) {
          const s = sus[((i / 3) | 0) % 4];
          koy(s[0], +s.slice(1), 18);
        }
      });
    }
    const sirada = () => L_.find(l => !P().done[l.id] && !l.secmeli) || L_.find(l => !P().done[l.id]);
    /* Bir şey doğru çözülünce gidilecek yer: o dersten sonraki ilk bitmemiş ders. Sonrası bittiyse geride kalan. Bitmiş derse geri dönülmez. */
    const ileri = id => {
      const y = L_.filter(l => !l.secmeli),
        i = y.findIndex(l => l.id === id),
        acik = l => !P().done[l.id] && l.id !== id;
      return (i >= 0 && y.slice(i + 1).find(acik)) || y.find(acik) || L_.find(acik) || null;
    };
    const ileriDugme = (f, id) => {
      const n = ileri(id);
      btn(f, n ? 'Sonraki ders' : 'Ana sayfa', () => {
        location.hash = n ? 'ders-' + n.id : '';
      });
    };
    const hepsiniCiz = () => document.querySelectorAll('.yolw>canvas').forEach(haritaCiz);
    addEventListener('resize', hepsiniCiz);
    try {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(hepsiniCiz, 60));
    } catch (e) {
      /* yok */
    }
    /* bölüm başlığına ya da büyütece dokununca açılır: bölümler, arama ve süzgeç */
    const sade = t =>
      t
        .toLocaleLowerCase('tr')
        .replace(/[ıçğöşü]/g, c => 'icgosu'['ıçğöşü'.indexOf(c)])
        .replace(/signal/g, 'sinyal');
    const duz = h =>
        String(h || '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&\w+;/g, ' '),
      DIZIN = {},
      dizin = l =>
        DIZIN[l.id + (l.dil || '')] ||
        (DIZIN[l.id + (l.dil || '')] = sade(
          duz(l.konu) + ' ' + duz(l.gorev) + ' ' + (l.steps || []).map(s => s.baslik + ' ' + duz(s.gorev)).join(' '),
        ));
    const SUZ = [
      ['', 'Bölümler'],
      ['bitmemis', 'Bitmemiş'],
      ['tasarim', 'Tasarım'],
      ['yan', 'Yan yol'],
    ];
    function bolumSec(ara) {
      const n = sirada(),
        d = document.createElement('dialog');
      let suz = '';
      d.className = 'cele bolsec';
      d.setAttribute('aria-label', 'Ders bul');
      d.innerHTML = `<div class="bsust"><input type="search" id="dersara" placeholder="Ders ara" aria-label="Ders ara" autocomplete="off"><button type="button" class="btn ghost small" data-k="1">Kapat</button></div>
      <div class="suz" role="group" aria-label="Süzgeç">${SUZ.map(x => `<button type="button" data-s="${x[0]}" aria-pressed="${!x[0]}">${x[1]}</button>`).join('')}</div><div id="bsliste"></div>`;
      const satir = l =>
        `<li><a href="#ders-${l.id}" style="--cc:${CH_COL[l.ch]}"><span></span><b>${esc(l.title)}${l === n ? '<small>Sıra bunda</small>' : ''}</b><em>${P().done[l.id] ? '✓' : ''}</em></a></li>`;
      const yaz = () => {
        const q = sade($('#dersara', d).value.trim()),
          h = $('#bsliste', d);
        if (!q && !suz) {
          h.innerHTML = kisimlar
            .filter(k => k.ch.length)
            .map(
              k =>
                `<h3>${k.no}. ${esc(k.ad)}</h3><ul>${k.ch
                  .map(ch => {
                    const i = CH.indexOf(ch),
                      ls = ana(ch.id).length ? ana(ch.id) : yan(ch.id),
                      dn = bitenler(ls);
                    return `<li><button type="button" data-i="${i}" style="--cc:${CH_COL[ch.id]}"><span>${i + 1}</span><b>${esc(ch.title)}${n && n.ch === ch.id ? '<small>Sıra bunda</small>' : ''}</b><em>${dn === ls.length ? '✓' : dn + '/' + ls.length}</em></button></li>`;
                  })
                  .join('')}</ul>`,
            )
            .join('');
          return;
        }
        const uyar = l =>
            (suz === 'bitmemis'
              ? !P().done[l.id]
              : suz === 'tasarim'
                ? !!l.tasarim
                : suz === 'yan'
                  ? !!l.secmeli
                  : true) &&
            (!q || ad(l) || dizin(l).includes(q)),
          ad = l => {
            const b = [
              l.title,
              CH.find(c => c.id === l.ch).title,
              root.KAVRAM[l.id] ? root.KAVRAM[l.id].ad : '',
              root.ZOR[l.id] ? root.ZOR[l.id].title : '',
            ];
            return sade([l.id, ...b, ...(DIL.kod === 'tr' ? [] : b.map(DIL.cev))].join(' ')).includes(q);
          };
        if (q) {
          const ls = L_.filter(uyar),
            a = ls.filter(ad),
            b = ls.filter(l => !ad(l)),
            kume = (t, x) => (x.length ? `<h3>${t}</h3><ul>${x.map(satir).join('')}</ul>` : '');
          h.innerHTML =
            kume('Adında geçenler', a) + kume('İçinde geçenler', b) || '<p class="muted">Böyle bir ders yok.</p>';
          return;
        }
        h.innerHTML =
          kisimlar
            .map(k => {
              const ls = k.ch.flatMap(ch => L_.filter(l => l.ch === ch.id && uyar(l)));
              return ls.length ? `<h3>${k.no}. ${esc(k.ad)}</h3><ul>${ls.map(satir).join('')}</ul>` : '';
            })
            .join('') || '<p class="muted">Böyle bir ders yok.</p>';
      };
      document.body.appendChild(d);
      yaz();
      d.showModal();
      if (ara !== true) $('[data-k]', d).focus();
      $('#dersara', d).oninput = yaz;
      d.onclick = e => {
        if (e.target === d || e.target.closest('a') || e.target.closest('[data-k]')) {
          d.close();
          return;
        }
        const f = e.target.closest('[data-s]');
        if (f) {
          suz = f.dataset.s;
          d.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(x === f)));
          yaz();
          return;
        }
        const b = e.target.closest('[data-i]');
        if (!b) return;
        d.close();
        const c = main.querySelectorAll('.chap')[+b.dataset.i];
        ac(c);
        c.scrollIntoView({ block: 'start' });
      };
      d.onclose = () => d.remove();
    }
    /* kapalı kısmı ya da bitmiş bölümü açar */
    function ac(c) {
      const k = c.closest('details.kis');
      if (k) k.open = true;
      if (c.classList.contains('kapali')) {
        c.classList.remove('kapali');
      }
      hepsiniCiz();
    }
    /* yarım kalanlar: bitmemiş dersteki son deneme, başlanıp bırakılan ders ve kendi oyunun */
    function surenler(cont) {
      const p = P(),
        r = [],
        sat = (h, b, k) => r.push(`<a href="#${h}"><b>${b}</b><small>${k}</small></a>`);
      const dn = K.deney(p).kayit,
        son = [...dn].reverse().find(x => !p.done[x.ders] && L_.some(l => l.id === x.ders)),
        dl = son && L_.find(l => l.id === son.ders);
      if (dl)
        sat(
          'ders-' + dl.id,
          'Deneyine dön',
          esc(dl.title) + ', ' + dn.filter(x => x.ders === dl.id).length + ' deneme',
        );
      const yl = L_.find(
        l =>
          l !== cont &&
          l !== dl &&
          !p.done[l.id] &&
          ((p.step || {})[l.id] > 0 || (p.code[l.id] && p.code[l.id].trim() !== l.starter.trim())),
      );
      if (yl) sat('ders-' + yl.id, 'Yarım kalan ders', esc(yl.title));
      const m = K.MODS.filter(id => p.done[id]).length;
      if (m) sat('oyunum', 'Oyununa devam et', m + '/' + K.MODS.length + ' mekanik eklendi');
      else if (p.done.uyandir) sat('oyunum', 'Oyunum', 'karakterinle dolaş');
      return r.length ? `<nav class="band suren" aria-label="Kaldığın yerler">${r.join('')}</nav>` : '';
    }
    /* yan yol: haritanın altında açılan düz liste */
    const yanHtml = (ls, next, acik) =>
      ls.length
        ? `<details class="yan" ${acik || ls.includes(next) ? 'open' : ''}><summary>Yan yol <small>${bitenler(ls)}/${ls.length}, istersen</small></summary><ul class="konular">${ls.map(l => `<li><a href="#ders-${l.id}"><span>${esc(l.title)}</span>${P().done[l.id] ? yildiz(l.id) : ''}</a></li>`).join('')}</ul></details>`
        : '';
    function home() {
      ctx.updateTop(1);
      const p = P(),
        G = g();
      const next = sirada(),
        last = L_.find(l => l.id === p.last && !p.done[l.id]),
        cont = last || next || L_[L_.length - 1],
        done = L_.filter(l => p.done[l.id]).length,
        gor = last ? null : root.Atolye.oneri(p);
      const genis = PX.genis.matches,
        bolumler = () =>
          `<nav class="hbol" aria-label="${T('Dersin bölümleri')}">${kisimlar
            .filter(k => k.ch.length)
            .map(
              k =>
                `<h3>${k.no}. ${esc(T(k.ad))}</h3>${k.ch
                  .map(ch => {
                    const ls = ana(ch.id).length ? ana(ch.id) : yan(ch.id),
                      dn = bitenler(ls);
                    return `<button type="button" data-i="${CH.indexOf(ch)}" style="--cc:${CH_COL[ch.id]}" ${ch.id === cont.ch ? 'class="sira-bu"' : ''}><span></span><b>${esc(ch.title)}</b><em>${dn === ls.length ? '✓' : dn + '/' + ls.length}</em></button>`;
                  })
                  .join('')}`,
            )
            .join('')}</nav>`;
      main.innerHTML = `<h1 class="sr">Harita</h1>${genis ? '<div class="sut harita"><div class="s1">' : ''}
    ${kisimlar
      .map(k => {
        const kl = L_.filter(l => !l.secmeli && k.ch.some(c => c.id === l.ch)),
          kb = bitenler(kl),
          acik = k.ch.some(c => c.id === cont.ch);
        return (
          `<details class="kis" ${acik ? 'open' : ''}><summary class="kisim"><p>${k.no}. kısım: ${esc(k.ad)}</p><h2>${esc(k.soru)}</h2>${k.bos ? `<p>${esc(k.bos)}</p>` : ''}${kl.length ? `<span class="kareler"><b style="width:${(kb / kl.length) * 100}%"></b></span><p>${kb === kl.length ? 'Hepsi bitti' : kb + '/' + kl.length + ' ders bitti'}</p>` : ''}</summary>` +
          k.ch
            .map(ch => {
              const no = CH.indexOf(ch),
                ls = ana(ch.id),
                yl = yan(ch.id),
                say = ls.length ? ls : yl,
                dn = bitenler(say),
                m = ls.concat(yl).filter(l => K.MODS.includes(l.id));
              const kapali = dn === say.length && cont.ch !== ch.id;
              return `<section class="chap ${kapali ? 'kapali' : ''}" style="--cc:${CH_COL[ch.id]}"><header class="chap-h"><button type="button" class="sec" aria-haspopup="dialog" aria-label="Bölüm seç"></button><div><small>${no + 1}. bölüm <span aria-hidden="true">▾</span></small><h2>${esc(ch.title)}</h2></div><span class="chap-n" aria-label="${say.length} dersten ${dn} tanesi bitti">${dn}/${say.length}</span></header>
      <p class="chap-d">${esc(ch.desc || '')}${m.length ? ` <b>Oyununa eklenen: ${m.filter(l => p.done[l.id]).length}/${m.length} mekanik</b>` : ''}</p>
      ${
        ls.length
          ? `<div class="yolw"><canvas class="px" data-ch="${ch.id}" aria-hidden="true"></canvas><ol class="yol" style="padding-bottom:${SON * 3}px">${ls
              .map((l, i) => {
                const ok = p.done[l.id],
                  st = ok ? 'done' : l === next ? 'now' : '',
                  ex = (p.extra[l.id] || []).length,
                  tur = l.boss
                    ? 'Boss'
                    : l.bos
                      ? l.bos.ara
                        ? 'Ara görev'
                        : 'Boş sayfa'
                      : l.oda
                        ? l.oda.ariza
                          ? 'Bozuk kod'
                          : 'Robot odası'
                        : '';
                return `<li class="${st} ${i % 2 ? 'sagda' : ''}"><a href="#ders-${l.id}"><span class="nt"><b>${esc(l.title)}</b>${ok ? yildiz(l.id) : ''}${st === 'now' ? `<em>Sıra bunda${tur ? ' · ' + tur : ''}</em>` : !ok && tur ? `<em>${tur}</em>` : ''}${ex ? '<em>+' + ex + ' pratik</em>' : ''}</span></a></li>`;
              })
              .join('')}</ol></div>`
          : ''
      }${yanHtml(yl, next, !ls.length)}${root.Dosyalar.bolumHtml(p, ch.id)}${root.Atolye.bolumHtml(p, ch.id)}${kapali ? '<button type="button" class="btn ghost acil">Dersleri göster</button>' : ''}</section>`;
            })
            .join('') +
          '</details>'
        );
      })
      .join('')}
    <footer class="band foot"><p id="sync"></p>Kodlar tarayıcıda, sadeleştirilmiş bir GDScript ile çalışır. Çözümler gerçek Godot 4.7'de denendi. Piksel görseller: Kenney (kenney.nl), CC0. Bu uygulamanın Godot Foundation ile bağı yoktur ve onun onayını taşımaz.<br>© 2026 Umut Yıldız · <a href="#lisans">Lisans</a> · <a href="#gizlilik">Gizlilik</a> · <a href="#bildir">Hata bildir</a></footer>${genis ? '</div><aside class="s2">' : ''}
    <div class="devam${gor ? ' gor' : ''}">${gor ? `<p>${T('Bilgisayarın yanında mı? Sırada yarım saatlik bir Godot görevi var:')} <b>${esc(gor.ad)}</b></p>` : ''}<button type="button" class="btn ghost" id="arac" aria-label="Ders ara">${IC.ara}</button>${gor ? `<button type="button" class="btn ghost" id="sonra">${T('Şimdi değil')}</button><a class="btn big go" href="#proje-${gor.id}">${T('Göreve git')}</a>` : `<a class="btn big go" href="#ders-${cont.id}">${done ? (next ? 'Devam et' : 'Dönüp bak') : 'Başla'}</a>`}</div>${genis ? bolumler() + '</aside></div>' : ''}`;
      if (gor)
        $('#sonra').onclick = () => {
          root.Atolye.ertele(P(), gor.id);
          ctx.save();
          const y = scrollY;
          home();
          scrollTo(0, y);
        };
      main.querySelectorAll('.sec').forEach(b => {
        b.onclick = () => bolumSec();
      });
      $('#arac').onclick = () => bolumSec(true);
      main.querySelectorAll('.acil').forEach(b => {
        b.onclick = () => ac(b.closest('.chap'));
      });
      main.querySelectorAll('details.kis').forEach(k => k.addEventListener('toggle', hepsiniCiz));
      ctx.sync();
      chrome('harita');
      PX.hazir(hepsiniCiz);
      if (genis) {
        /* listeden bölüme gidilir, kaydırdıkça hangi bölümde olduğun listede görünür */
        const n = $('.hbol'),
          cl = [...main.querySelectorAll('.chap')],
          dg = [...n.querySelectorAll('[data-i]')];
        n.onclick = e => {
          const b = e.target.closest('[data-i]');
          if (!b) return;
          const c = cl[+b.dataset.i];
          ac(c);
          c.scrollIntoView({ block: 'start' });
        };
        const io = new IntersectionObserver(
          es =>
            es.forEach(x => {
              if (x.isIntersecting)
                dg.forEach(b => {
                  const bu = cl[+b.dataset.i] === x.target;
                  b.toggleAttribute('aria-current', bu);
                  if (bu) n.scrollTop = Math.max(0, b.offsetTop - n.offsetTop - n.clientHeight / 2);
                });
            }),
          { rootMargin: '-15% 0px -80% 0px' },
        );
        cl.forEach(c => io.observe(c));
      }
      if (done && next)
        requestAnimationFrame(() => {
          const e = $('.yol .now');
          if (e && e.getBoundingClientRect().bottom > innerHeight - 160) e.scrollIntoView({ block: 'center' });
        });
    }

    function yedekBagla() {
      const Y = ctx.yedek,
        so = $('#ysonuc'),
        de = (t, k) => {
          so.innerHTML = '';
          const p = document.createElement('p');
          p.className = k || '';
          p.textContent = t;
          so.appendChild(p);
        };
      const metin = m => {
        const t = document.createElement('textarea');
        t.className = 'ymet';
        t.readOnly = true;
        t.rows = 3;
        t.value = m;
        so.appendChild(t);
        t.focus();
        t.select();
      };
      $('#yindir').onclick = async () => {
        const m = Y.al(),
          ad = 'gdsprint-' + K.nstr(K.dnum(K.today())) + '.json';
        try {
          const dl = root.claude && root.claude.use ? await root.claude.use('downloads') : null;
          if (dl) await dl.save({ filename: ad, data: m });
          else {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([m], { type: 'application/json' }));
            a.download = ad;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          }
          de('Yedek dosyasını kaydettiysen hazırsın: ' + ad);
        } catch (e) {
          de('Dosya kaydedilmedi. "Kopyala"ya basıp yedeği notlarına yapıştırabilirsin.', 'hata');
        }
      };
      $('#ykopya').onclick = async () => {
        const m = Y.al();
        try {
          await navigator.clipboard.writeText(m);
          de('Yedek kopyalandı. Notlarına ya da kendine attığın bir mesaja yapıştır.');
        } catch (e) {
          de('Buradan kopyalayamadım. Aşağıdaki metnin hepsini seçip kopyala.');
          metin(m);
        }
      };
      $('#yyukle').onclick = () => {
        $('#ykutu').hidden = !$('#ykutu').hidden;
      };
      const bak = m => {
        let y;
        try {
          y = Y.oku(m);
        } catch (e) {
          de(e.message, 'hata');
          return;
        }
        de(
          (y.t ? tarih(K.dnum(K.dstr(new Date(y.t)))) + ' tarihli yedek, ' : 'Yedekte ') +
            y.ders +
            ' ders bitmiş. Şimdiki ilerlemen silinmez, ikisi birleşir. Aynı dersin iki farklı kodu varsa yeni tarihli olan kalır.',
        );
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.textContent = 'Geri yükle';
        so.appendChild(b);
        b.onclick = () => {
          try {
            Y.koy(y);
          } catch (e) {
            de('Yedek bozuk, geri yüklenemedi. İlerlemen aynı duruyor.', 'hata');
            return;
          }
          ctx.reroute();
          const s2 = $('#ysonuc');
          if (s2) s2.innerHTML = '<p>Yedek geri yüklendi.</p>';
        };
      };
      $('#ybak').onclick = () => bak($('#ymetin').value.trim());
      $('#ydosya').onchange = async e => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > 8e6) {
          de('Bu dosya bir yedek için fazla büyük.', 'hata');
          return;
        }
        bak(await f.text());
        e.target.value = '';
      };
    }

    /* ---------- soru kartı ---------- */
    let seri = 0; /* üst üste ilk denemede bilinen soru */
    let odakla = false; /* cevaptan sonra klavye ve ekran okuyucu yerini kaybetmesin */
    const odak = e => {
      e.tabIndex = -1;
      e.style.outline = 'none';
      e.focus({ preventScroll: true });
    };
    function card(host, id, tp, onDone, no) {
      if (odakla) {
        odakla = false;
        setTimeout(() => {
          const q = $('.qh', host);
          if (q && document.activeElement === document.body) odak(q);
        }, 0);
      }
      const L = L_.find(l => l.id === id),
        S =
          tp === 'y'
            ? { q: root.YENIDURUM[id][DIL.kod] || root.YENIDURUM[id].tr }
            : tp === 'b'
              ? { q: root.BOZ[id] }
              : tp === 'd'
                ? { q: K.cesit(id, 'h')[root.DUZELT[id].i] }
                : no === undefined
                  ? K.soru(P(), id, tp)
                  : { q: K.cesit(id, tp)[no], i: no },
        q = S.q;
      let wrong = 0,
        over = false,
        deneme = 0,
        sonKod = '';
      const head = `<p class="qh" style="--cc:${CH_COL[L.ch]}"><b>${TIP[tp]}</b> ${tp === 'y' ? '' : `<a href="#ders-${id}">${esc(L.title)}</a>`}</p>`;
      const finish = (txt, bulamadi) => {
        over = true;
        const first = !wrong;
        const f = document.createElement('div');
        f.className = 'aciklama';
        f.innerHTML = `<b>${first ? 'Doğru.' : bulamadi ? (tp === 'b' ? 'Cevap buydu.' : 'Suçlu bu satırdı.') : 'Buldun.'}</b> ${txt}${tp === 'y' ? `<p class="muted">${T('Bunu şu derste öğrendin:')} <a href="#ders-${id}">${esc(L.title)}</a></p>` : ''}`;
        host.appendChild(f);
        if (bulamadi) {
          seri = 0;
          K.snd('ok', 4);
        } else {
          seri = first ? seri + 1 : 0;
          if (seri > 1) f.insertAdjacentHTML('beforeend', `<p class="seri">${T`Üst üste ${seri} doğru`}</p>`);
          root.Efekt.dogru($('.siklar .ok', host) || f, Math.max(0, seri - 1), host);
        }
        onDone(first, f, first && deneme >= 3);
        odakla = true;
        odak(f);
        f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      if (tp === 'c' || tp === 's' || tp === 'y') {
        const op = q.o.map((o, i) => [o, i]);
        const r = K.dnum(K.today()) + id.length;
        for (let i = 0; i < r % op.length; i++) op.push(op.shift());
        host.innerHTML =
          tp === 'y'
            ? `${head}<p>${codeify(q.s)}</p><div class="siklar metin">${op.map(([o, i]) => `<button type="button" data-i="${i}">${codeify(o)}</button>`).join('')}</div>`
            : tp === 's'
              ? `${head}<p>${esc(q.s)}</p><div class="siklar metin">${op.map(([o, i]) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('')}</div>`
              : `${head}<p>${q.g ? codeify(q.g) : 'Bu kod çalışınca ekrana ne yazar?'}</p><pre class="kod">${root.Editor.hl(q.s)}</pre><div class="siklar">${op.map(([o, i]) => `<button type="button" data-i="${i}"><pre>${esc(o)}</pre></button>`).join('')}</div>`;
        $('.siklar', host).onclick = e => {
          const b = e.target.closest('button');
          if (!b || over || b.disabled) return;
          if (b.dataset.i === '0') {
            b.classList.add('ok');
            finish(codeify(q.a));
          } else {
            wrong++;
            b.classList.add('no');
            b.disabled = true;
            K.snd('no');
            const n = q.n && q.n[b.dataset.i - 1];
            if (n) {
              const p = document.createElement('p');
              p.className = 'neden';
              p.setAttribute('role', 'status');
              p.innerHTML = codeify(n);
              b.after(p);
            }
          }
        };
      } else if (tp === 'b') {
        /* bozan girdiyi bul: aynı girdi hatalı koda ve doğrusuna verilir */
        const y = q[DIL.kod] || q.tr,
          V = q.p.map(p => p.d),
          gor = new Set(),
          cagri = () => q.f + '(' + V.join(', ') + ')';
        host.innerHTML = `${head}<p>${codeify(y.g)}</p><p>${T("Kod çoğu zaman bu kurala uyuyor ama bir yerde yanılıyor. Aşağıdaki değerleri değiştirip Dene'ye bas. Kodun yanlış cevap verdiği değerleri bul.")}</p><pre class="kod">${root.Editor.hl(q.s.trimEnd())}</pre>
        <div class="girdi">${q.p.map((p, i) => `<div><code>${p.ad}</code>${typeof p.d === 'boolean' ? `<button type="button" class="btn ghost" data-g="${i}" aria-pressed="${p.d}" aria-label="${p.ad}"></button>` : `<span><button type="button" class="btn ghost" data-g="${i}" data-y="-1" aria-label="${T`${p.ad} azalt`}">−</button><output></output><button type="button" class="btn ghost" data-g="${i}" data-y="1" aria-label="${T`${p.ad} artır`}">+</button></span>`}</div>`).join('')}</div>
        <div class="acts"><button class="btn big bdene" type="button"></button><button class="btn ghost bgos" type="button" hidden>${T('Cevabı göster')}</button></div><div class="bres" role="status"></div>`;
        const ciz = () => {
          $('.bdene', host).innerHTML = `${T('Dene')}: <code>${cagri()}</code>`;
          host.querySelectorAll('.girdi>div').forEach((d, i) => {
            const p = q.p[i],
              v = V[i],
              o = $('output', d);
            if (o) {
              o.textContent = v;
              d.querySelectorAll('button').forEach(b => {
                b.disabled = over || (b.dataset.y < 0 ? v <= p.en : v >= p.cok);
              });
            } else {
              const b = $('button', d);
              b.textContent = v;
              b.setAttribute('aria-pressed', v);
              b.disabled = over;
            }
          });
        };
        const degis = (b, kat) => {
          const i = +b.dataset.g,
            p = q.p[i];
          if (over) return;
          V[i] = b.dataset.y ? Math.max(p.en, Math.min(p.cok, V[i] + b.dataset.y * (p.adim || 1) * kat)) : !V[i];
          ciz();
        };
        /* basılı tutunca hızlı değişir */
        let say = 0;
        const dur = () => {
          clearTimeout(say);
          say = 0;
        };
        const g = $('.girdi', host);
        g.onclick = e => {
          const b = e.target.closest('button');
          if (b && !b.disabled) degis(b, 1);
        };
        g.onpointerdown = e => {
          const b = e.target.closest('[data-y]');
          dur();
          if (!b) return;
          const git = () => {
            if (!b.isConnected || b.disabled) return dur();
            degis(b, 1);
            say = setTimeout(git, 110);
          };
          say = setTimeout(git, 450);
        };
        g.onpointerup = g.onpointerleave = g.onpointercancel = dur;
        g.oncontextmenu = e => e.preventDefault();
        const kutu = r =>
          `<div class="kiyas"><div><b>${T('Kodun cevabı')}</b><pre>${esc(r[0])}</pre></div><div><b>${T('Kurala göre')}</b><pre>${esc(r[1])}</pre></div></div>`;
        const bozdu = (r, bakti) => {
          over = true;
          ciz();
          $('.bres', host).innerHTML = `<p><code>${cagri()}</code></p>${kutu(r)}`;
          $('.acts', host).hidden = true;
          finish(codeify(y.a), bakti);
        };
        $('.bdene', host).onclick = () => {
          if (over) return;
          K.unlockAudio();
          const r = root.BOZ_DENE(q, V);
          if (r[0] !== r[1]) return bozdu(r);
          const c = cagri();
          if (!gor.has(c)) {
            gor.add(c);
            deneme++;
          }
          K.snd('no');
          if (deneme >= 5) $('.bgos', host).hidden = false;
          $('.bres', host).innerHTML =
            `<p><code>${c}</code> → <code>${esc(r[0])}</code>. ${T('Kurala göre de cevap bu, kod burada yanılmıyor. Değerleri değiştirip yine dene.')}</p>${deneme >= 2 ? `<p class="neden">${codeify(y.hint)}</p>` : ''}`;
        };
        $('.bgos', host).onclick = () => {
          const b = root.BOZ_CEVAP(q);
          wrong++;
          V.splice(0, V.length, ...b);
          bozdu(root.BOZ_DENE(q, V), 1);
        };
        ciz();
      } else if (tp === 'h' || tp === 'd') {
        /* hatalı satır belli olunca: hata avında doğrusu görünür, "bul ve düzelt"te kod düzenlenir */
        const bulundu = bulamadi => {
          const t = $(`[data-l="${q.l}"]`, host);
          t.classList.add('ok');
          if (tp === 'h') {
            $('code', t).innerHTML = `<s>${$('code', t).innerHTML}</s>\n${root.Editor.hl(q.d).trimEnd()}`;
            finish(codeify(q.a), bulamadi);
            return;
          }
          const n = $('.ipuc', host);
          if (n) n.remove();
          $('.satirlar', host).remove();
          $('.bulsoz', host).textContent = bulamadi
            ? T`Hatalı satır ${q.l}. satırdı. Şimdi onu düzelt.`
            : T`Buldun, hata ${q.l}. satırda. Şimdi onu düzelt.`;
          const k = document.createElement('div');
          host.append(k);
          k.innerHTML = `<div class="ked"></div><div class="acts"><button class="btn big krun" type="button">Çalıştır</button><button class="btn ghost ksol" type="button" hidden>Çözümü göster</button></div><div class="kres" role="status"></div>`;
          const ed = root.Editor(
              $('.ked', k),
              q.s,
              () => {},
              () => $('.krun', k).click(),
            ),
            ta = $('textarea', k),
            son = q.s.split('\n').slice(0, q.l).join('\n').length;
          ed.sifirKur({
            bas: q.s,
            bitti: () => {
              $('.kres', k).innerHTML = '';
            },
          });
          ta.focus({ preventScroll: true });
          ta.setSelectionRange(son, son);
          k.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          $('.krun', k).onclick = () => {
            if (over) return;
            K.unlockAudio();
            const kod = ed.get(),
              r = root.DUZELT_DENE(q, root.DUZELT[id].v, kod),
              R = $('.kres', k);
            if (!r) {
              R.innerHTML = '';
              $('.acts', k).hidden = true;
              return finish(codeify(q.a));
            }
            K.snd('no');
            if (kod !== sonKod) {
              deneme++;
              sonKod = kod;
            }
            ed.mark(r.line || 0);
            if (deneme >= 3) $('.ksol', k).hidden = false;
            const ik = (a, b) =>
              `<div class="kiyas"><div><b>${T('Şu an')}</b><pre>${esc(a) || '<i>boş</i>'}</pre></div><div><b>${T('Olması gereken')}</b><pre>${esc(b)}</pre></div></div>`;
            R.innerHTML = r.bozuk
              ? `<p class="neden">${T('Yalnızca hatalı satırı değiştir. Şu parça kodda aynen kalmalı:')} <code>${esc(r.bozuk)}</code></p>`
              : r.hata
                ? `<div class="errbox"><b>${r.line ? T`Satır ${r.line}` : T('Hata')}</b><p>${esc(r.hata)}</p></div>`
                : `${r.yerine ? `<p>${T('Bu çıktı doğru. Ama kodda şu parça böyle olunca yanlış çıkıyor:')} <code>${esc(r.yerine)}</code></p>` : ''}${ik(r.cikti, r.beklenen)}`;
            if (q.hint) R.insertAdjacentHTML('beforeend', `<p class="neden">${codeify(q.hint)}</p>`);
          };
          $('.ksol', k).onclick = () => {
            wrong++;
            $('.kres', k).innerHTML =
              `<pre class="kod">${root.Editor.hl(q.d.trim())}</pre><p class="muted">Çözüme baktığın için daha az puan alırsın. Şimdi kendin yazıp çalıştır.</p>`;
          };
        };
        host.innerHTML = `${head}${q.actual === undefined ? `<p>${q.g ? esc(q.g) : 'Satırlardan birinde hata var, <b>bul ve dokun.</b>'} Çıktı şu olmalıydı:</p><pre class="bek">${esc(q.out)}</pre>` : `<p>${q.g ? codeify(q.g) : 'Bu kod yanlış çalışıyor.'}</p><div class="kiyas"><div><b>${/^HATA:/.test(q.actual) ? 'Şu an hata veriyor' : 'Şu an'}</b><pre>${esc(q.actual.replace(/^HATA:/, '')) || '<i>boş</i>'}</pre></div><div><b>Olması gereken</b><pre>${esc(q.out)}</pre></div></div><p class="bulsoz">${tp === 'd' ? T('Önce hatalı satırı bul ve dokun, sonra düzelteceksin.') : 'Hatalı satırı bul ve dokun.'}</p>`}<ol class="satirlar">${q.s
          .split('\n')
          .map(
            (l, i) =>
              `<li><button type="button" data-l="${i + 1}" ${l.trim() ? '' : 'disabled'}><span>${i + 1}</span><code>${root.Editor.hl(l).trimEnd() || ' '}</code></button></li>`,
          )
          .join('')}</ol>`;
        $('.satirlar', host).onclick = e => {
          const b = e.target.closest('button');
          if (!b || over || b.disabled) return;
          const l = +b.dataset.l;
          if (l === q.l || l === q.l2) {
            bulundu();
          } else {
            wrong++;
            b.classList.add('no');
            b.disabled = true;
            K.snd('no');
            if (wrong > 1) {
              bulundu(1);
            } else {
              const n =
                $('.ipuc', host) ||
                host.appendChild(Object.assign(document.createElement('p'), { className: 'muted ipuc' }));
              n.innerHTML = q.hint
                ? T('Bu satır sağlam.') + ' ' + codeify(q.hint) + ' ' + T('Bir hakkın daha var.')
                : 'Bu satır sağlam. Kodu baştan, satır satır kafanda çalıştır. Bir hakkın daha var.';
            }
          }
        };
      } else {
        const key = '__k:' + id + (S.i ? ':' + S.i : '');
        host.innerHTML = `${head}<p>${codeify(q.g)}</p><div class="ked"></div><div class="acts"><button class="btn big krun" type="button">Çalıştır</button><button class="btn ghost ksol" type="button" hidden>Çözümü göster</button></div><div class="kres"></div>`;
        const ed = root.Editor(
          $('.ked', host),
          P().code[key] || q.s,
          v => {
            P().code[key] = v;
            ctx.save();
          },
          () => $('.krun', host).click(),
        );
        ed.sifirKur({
          bas: q.s,
          bitti: () => {
            $('.kres', host).innerHTML = '';
          },
        });
        let runs = 0,
          peek = false;
        $('.krun', host).onclick = () => {
          K.unlockAudio();
          const r = EN.runTests({ tests: q.t }, GD.duzelt(ed.get()));
          runs++;
          if (!r.passed && !r.compileError && ed.get() !== sonKod) {
            deneme++;
            sonKod = ed.get();
          }
          ed.mark(r.compileError ? r.compileError.line : (r.results.find(x => x.line) || {}).line);
          $('.kres', host).innerHTML = r.compileError
            ? `<div class="errbox"><b>Satır ${r.compileError.line}</b><p>${esc(r.compileError.msg)}</p></div>`
            : `<ul class="tests">${r.results.map(x => `<li class="${x.ok ? 'ok' : 'no'}"><span class="mk">${x.ok ? '✓' : '✗'}</span><div><code>${esc(x.label)}</code>${x.ok ? '' : `<p class="e">${esc(x.err || x.ipucu || x.msg || x.exp + ' olmalıydı, ' + x.got + ' çıktı')}</p>`}</div></li>`).join('')}</ul>`;
          if (!r.passed && q.hint)
            $('.kres', host).insertAdjacentHTML('afterbegin', `<p class="neden" role="status">${codeify(q.hint)}</p>`);
          if (r.passed && !over) {
            delete P().code[key];
            if (peek) wrong++;
            finish('Testlerin hepsi geçti.');
          } else if (!r.passed) {
            K.snd('no');
            if (runs >= 3) $('.ksol', host).hidden = false;
          }
        };
        $('.ksol', host).onclick = () => {
          peek = true;
          $('.kres', host).innerHTML =
            `<pre class="kod">${root.Editor.hl(q.z)}</pre><p class="muted">Çözüme baktığın için daha az puan alırsın. Şimdi kendin yazıp çalıştır.</p>`;
        };
      }
    }
    /* üç yanlış denemeden sonra çözülen konu yakında yine gelir (game.js answer), nedeni burada yazar */
    const yakinda = (f, id, zorla) => {
      const s = g().srs[id];
      if (!zorla || !s || s.t - K.dnum(K.today()) > 3) return;
      const p = document.createElement('p');
      p.className = 'muted';
      p.textContent = T('Uğraştırdı, o yüzden bu konu birkaç gün içinde yine gelecek.');
      f.append(p);
    };
    const xpFor = (tp, first) => (first ? (tp === 'k' ? 10 : 5) : 2);

    /* ---------- günlük ve tekrar ---------- */
    const YG = root.YeniGorunum;
    const bitti = (h, bas, metin, dug, ch) => {
      h.innerHTML = `<div class="yd-sahne"><canvas aria-hidden="true"></canvas></div><div class="yd-odul"><h2>${bas}</h2><p>${metin}</p>${dug}</div>`;
      YG.kutla($('canvas', h), ch, { P: P() });
    };
    function daily() {
      ctx.updateTop();
      chrome(null);
      const p = P(),
        D = K.daily(p),
        du = K.due(p).length;
      if (!D) {
        main.innerHTML = `${YG.ust('Günün 3 sorusu', '')}<section class="band"><h1>Önce bir ders</h1><p>Her gün, bitirdiğin derslerden üç kısa soru gelir: birinde hatayı bulursun, birinde çıktıyı tahmin edersin, birinde kısa bir kod yazarsın. Önce ilk dersi bitirmen gerek.</p><a class="btn big" href="#ders-${L_[0].id}">İlk derse git</a></section>`;
        return;
      }
      ctx.save();
      const i = [0, 1, 2].find(x => !D.ok.includes(x));
      main.innerHTML = `${YG.ust('', '', { oran: (D.ok.length / 3) * 100 })}<section class="${i === undefined ? '' : 'band'}"><h1 class="sr">Günün 3 sorusu</h1><div id="kart"></div></section>`;
      const h = $('#kart'),
        sch = L_.find(l => l.id === D.q[0][1]).ch;
      if (i === undefined)
        return bitti(
          h,
          'Üçü de tamam',
          'Yarın yenileri gelir.',
          `<a class="btn big" href="#${du ? 'tekrar' : ''}">${du ? du + ' konuyu tekrar et' : 'Ana sayfa'}</a>${du ? '<a class="btn ghost" href="#">Ana sayfa</a>' : ''}`,
          sch,
        );
      const [tp, id] = D.q[i];
      card(h, id, tp, (first, f, zorla) => {
        let son = null;
        reward(() => {
          K.answer(P(), id, tp, first, zorla);
          const a = K.addXp(P(), xpFor(tp, first));
          son = K.dailyDone(P(), i);
          return son ? { n: a.n + son.n, up: son.up || a.up } : a;
        });
        yakinda(f, id, zorla);
        {
          const y = $('#ydyol');
          if (y) y.style.width = (K.daily(P()).ok.length / 3) * 100 + '%';
        }
        if (son) K.confetti(120);
        btn(f, son ? 'Bitir' : 'Sonraki soru', daily);
      });
    }
    function btn(f, t, fn) {
      const b = document.createElement('button');
      b.className = 'btn big';
      b.type = 'button';
      b.textContent = t;
      b.onclick = () => {
        fn();
        scrollTo(0, 0);
      };
      f.appendChild(b);
    }
    let tur = 0,
      duzeltti = false; /* bir oturumda en fazla bir "Bul ve düzelt" */
    function review() {
      ctx.updateTop();
      chrome(null);
      const p = P(),
        G = g(),
        du = K.due(p);
      if (!du.length) {
        const n = K.pool(p)
          .map(l => G.srs[l.id])
          .filter(Boolean)
          .map(s => s.t)
          .sort((a, b) => a - b)[0];
        const m = `<span>${n ? 'Sıradaki tekrar ' + tarih(n) + '.' : 'Bitirdiğin dersler buraya düşer.'}</span> <span>Bildiğin konuyu gittikçe daha seyrek sorarız: 1, 3, 7, 21, sonra 60 gün arayla. Takıldığın konu ertesi gün yine gelir, sonra da ötekilerden daha sık sorulur.</span>`;
        if (tur) {
          G.tek = K.today();
          ctx.save();
          main.innerHTML =
            YG.ust('', '', { oran: 100 }) + '<section><h1 class="sr">Tekrar</h1><div id="kart"></div></section>';
          bitti($('#kart'), tur + ' konuyu tazeledin', m, '<a class="btn big" href="#">Ana sayfa</a>', 't');
          K.confetti(70);
        } else
          main.innerHTML = `${YG.ust('Tekrar', '')}<section class="band"><h1>Bekleyen tekrar yok</h1><p>${m}</p><a class="btn big" href="#">Ana sayfa</a></section>`;
        tur = 0;
        duzeltti = false;
        return;
      }
      const id = du[0].id,
        tp = K.tur(p, id, duzeltti);
      main.innerHTML = `${YG.ust('', '', { oran: (tur / Math.max(1, tur + du.length)) * 100 })}<section class="band"><h1 class="sr">Tekrar</h1><p class="muted">${du.length} konu kaldı</p><div id="kart"></div></section>`;
      card($('#kart'), id, tp, (first, f, zorla) => {
        tur++;
        if (tp === 'd') duzeltti = true;
        if (tp === 'b') zorla = false;
        /* değer denemek bu sorunun kendisi */ reward(() => {
          K.answer(P(), id, tp, first, zorla);
          return K.addXp(P(), xpFor(tp, first));
        });
        yakinda(f, id, zorla);
        btn(f, 'Devam', review);
      });
    }
    function bonus(id) {
      const L = L_.find(l => l.id === id);
      ctx.updateTop();
      chrome(null);
      main.innerHTML = `${YG.ust('Bonus görev', ctx.geri())}<section class="band"><h1>Üçüncü yıldız</h1><div id="kart"></div></section>`;
      card(
        $('#kart'),
        id,
        'k',
        (first, f) => {
          const r = reward(() => K.bonus(P(), id));
          if (r.first) {
            K.confetti(70);
            K.snd('win');
          }
          const y = document.createElement('p');
          y.innerHTML = yildiz(id);
          f.appendChild(y);
          ileriDugme(f, id);
        },
        0,
      );
    }
    /* ---------- konuya özel kısa alıştırmalar ---------- */
    const prn = id => K.cesit(id, 'k').length - 1,
      prok = (id, i) => (((g().pr || {})[id] || 0) >> i) & 1;
    function pratikHtml(id) {
      const n = Q[id] ? prn(id) : 0;
      if (!n) return '';
      return `<p class="muted">Bu konudan ${n} kısa alıştırma. Her biri birkaç dakika sürer.</p><p class="pratikler">${Array.from({ length: n }, (_, i) => `<a class="btn ghost small ${prok(id, i + 1) ? 'tamam' : ''}" href="#pratik-${id}-${i + 1}" aria-label="${i + 1}. alıştırma${prok(id, i + 1) ? ', çözüldü' : ''}">${prok(id, i + 1) ? IC.tik : ''}${i + 1}</a>`).join('')}</p>${ekHtml(id)}`;
    }
    /* yeni soru türleri: pratik-kosul-break, pratik-kosul-fix. Çözülenler pr sayısının 28. ve 29. bitinde durur. */
    const EKTUR = { break: ['b', 28, 'BOZ'], fix: ['d', 29, 'DUZELT'] },
      ekTur = id => Object.entries(EKTUR).filter(([, t]) => (root[t[2]] || {})[id]);
    const ekHtml = id => {
      const l = ekTur(id);
      return l.length
        ? `<p class="pratikler">${l.map(([ad, [tp, bit]]) => `<a class="btn ghost small ${prok(id, bit) ? 'tamam' : ''}" href="#pratik-${id}-${ad}">${prok(id, bit) ? IC.tik : ''}${T(TIP[tp])}</a>`).join('')}</p>`
        : '';
    };
    const pratikXp = (id, i, first) =>
      reward(() => {
        const yeni = !prok(id, i),
          G = g();
        G.pr = G.pr || {};
        G.pr[id] = (G.pr[id] || 0) | (1 << i);
        return yeni ? K.addXp(P(), first ? 10 : 3) : { n: 0, up: 0 };
      });
    function pratik(h) {
      const e = /^([\w-]+)-(break|fix)$/.exec(h),
        E = e && EKTUR[e[2]];
      if (e) {
        const id = e[1];
        if (!ekTur(id).some(([ad]) => ad === e[2])) return false;
        ctx.updateTop();
        chrome(null);
        main.innerHTML = `${YG.ust('', ctx.geri())}<section class="band"><h1 class="sr">Kısa alıştırma</h1><div id="kart"></div></section>`;
        card($('#kart'), id, E[0], (first, f) => {
          pratikXp(id, E[1], first);
          const s = ekTur(id).find(([, t]) => !prok(id, t[1]));
          if (s)
            btn(f, 'Sıradaki alıştırma', () => {
              location.hash = 'pratik-' + id + '-' + s[0];
            });
          else ileriDugme(f, id);
        });
        return true;
      }
      const m = /^([\w-]+?)-(\d+)$/.exec(h),
        L = m && L_.find(l => l.id === m[1]),
        i = m && +m[2];
      if (!L || !Q[L.id] || i < 1 || i > prn(L.id)) return false;
      ctx.updateTop();
      chrome(null);
      const n = prn(L.id);
      main.innerHTML = `${YG.ust(`Alıştırma ${i}/${n}`, ctx.geri())}<section class="band"><h1 class="sr">Kısa alıştırma</h1><div id="kart"></div></section>`;
      card(
        $('#kart'),
        L.id,
        'k',
        (first, f) => {
          pratikXp(L.id, i, first);
          const s = Array.from({ length: n }, (_, j) => ((i + j) % n) + 1).find(j => !prok(L.id, j));
          if (s)
            btn(f, 'Sıradaki alıştırma', () => {
              location.hash = 'pratik-' + L.id + '-' + s;
            });
          else ileriDugme(f, L.id);
        },
        i,
      );
      return true;
    }

    /* ---------- kendi oyunun ---------- */
    const MAD = {
      zipla: 'Zıplama',
      dash: 'Dash',
      duvar: 'Duvar zıplaması',
      hasar: 'Can ve hasar',
      ates: 'Ateş',
      kamera: 'Kamera',
      dusman: 'Düşman zekâsı',
      toplama: 'Puan ve kombo',
      ziphis: 'Zıplama hesabı ve ağır düşüş',
      esneme: 'Ezilme ve uzama',
      vurus: 'Vuruşta donma',
      travma: 'Screen shake',
      butce: 'Efekt bütçesi',
      kaynak: 'Düşman türleri',
      'boss-s': 'Hız iksirleri',
      sahneuret: 'Slime yuvası',
      arayuz: 'Can çubuğu ve duraklatma',
      'boss-g': 'Altın Koşusu',
      bfs: 'Gölge',
      astar: 'Fenerler',
      zindan: 'Mağara',
      koni: 'Düşmanların görüşü',
      ganimet: 'Sandıklar',
      komut: 'Geri al',
      kayit: 'Hayalet',
      dalga: 'Arena',
      'boss-r': 'Zor mod',
      final: 'Kendi bölümün',
    };
    /* Kullanıcının dersi geçen kodu. Eski sürümde bitirilen dersler için editördeki kod testleri geçiyorsa o alınır. */
    const kaldi = new Map();
    function mods() {
      const p = P(),
        G = g(),
        o = {};
      let ch = 0;
      for (const k of K.MODS) {
        if (!p.done[k]) continue;
        if (!G.ok[k] && p.code[k] && kaldi.get(k) !== p.code[k]) {
          if (
            EN.runTests(
              L_.find(l => l.id === k),
              p.code[k],
            ).passed
          ) {
            G.ok[k] = p.code[k];
            ch = 1;
          } else kaldi.set(k, p.code[k]);
        }
        if (G.ok[k]) o[k] = G.ok[k];
      }
      if (ch) ctx.save();
      return o;
    }
    let sel = null,
      zor = false;
    /* Zıplama dersinden önce: kendi karakterinle ilk sahne, hazır kodla Çayır, gerisi kilitli */
    let onsel = null;
    function ilkOyun() {
      const p = P(),
        bitmis = Object.keys(K.ILK)
          .filter(k => p.done[k])
          .reverse(),
        ders = id => L_.find(l => l.id === id);
      const k = bitmis.find(id => p.code[id] && EN.runTests(ders(id), p.code[id]).passed) || bitmis[0],
        hazir = onsel === 'cayir' || !k; /* bozulmuş kod yerine dersin çözümü */
      const src = hazir
          ? ders('zipla').cozum
          : p.code[k] && EN.runTests(ders(k), p.code[k]).passed
            ? p.code[k]
            : ders(k).cozum,
        C = K.LEVELS[0];
      const tas = (id, no, ad, alt, on) =>
        `<button type="button" data-b="${id}" ${no ? '' : 'disabled'} class="${on ? 'on' : ''}"><b>${no || IC.kilit}</b>${ad}<small>${alt}</small></button>`;
      const bas = `<h1>${T('Oyunum')}</h1>${root.sozHtml(p)}`,
        bol = `<div class="bolumler">${tas('ilk', k ? 1 : 0, T('İlk sahne'), k ? T('senin kodun') : T('ilk dersle açılır'), !hazir)}${tas('cayir', 2, C.ad, T('hazır kodla'), hazir)}${K.LEVELS.slice(
          1,
        )
          .map(l =>
            tas(
              l.id,
              0,
              l.ad,
              l.ders
                .map(d => root.T(MAD[d]))
                .slice(0, 2)
                .join(', ') + (l.ders.length > 2 ? '…' : ''),
            ),
          )
          .join('')}</div>`,
        acik = `<p>${hazir ? T('Bu bölüm şimdilik hazır kodla çalışıyor. Zıplama dersinde aynı kodu sen yazacaksın.') : T`Karakterin "${esc(T(ders(k).title))}" dersindeki kodunla oynuyor.`}</p>`,
        dug = `<p class="pad"><a class="btn ghost" href="#ders-${sirada().id}">${k ? T('Sıradaki derse geç') : T('İlk derse başla')}</a> <a class="btn ghost" href="#oda">${T('Kendi odanı kur')}</a></p>`;
      main.innerHTML = PX.genis.matches
        ? sut('oyunum', bas + acik + '<div id="vis"></div>', `<h2>${T('Oyunun bölümleri')}</h2>` + bol + dug)
        : `<section class="band">${bas}${bol}
      ${acik}<div id="vis"></div>
      ${dug}</section>`;
      const tus = ['ui_left', 'ui_right', ...(hazir || k === 'yerde' || k === 'firlat' ? ['jump'] : [])],
        vis = { kind: 'stage', startText: T('Başlat'), buttons: tus };
      if (hazir)
        Object.assign(vis, {
          sade: true,
          enumName: 'State',
          make: () =>
            new K.Koca({ zipla: src }, C.rows, {
              bolum: Object.assign({}, C, { ek: {} }),
              zor: false,
              kat: 1,
              g: {},
              kaydet: () => {},
            }),
        });
      else vis.level = K.ILK_SAHNE;
      const api = root.Stage({ vis }, $('#vis'), () => src);
      ctx.setStop(api.stop);
      $('.bolumler').onclick = e => {
        const b = e.target.closest('[data-b]');
        if (!b || b.disabled) return;
        onsel = b.dataset.b;
        ctx.reroute();
      };
    }
    function game() {
      ctx.updateTop();
      chrome('oyunum');
      const p = P(),
        G = g(),
        M = mods();
      G.kapali = G.kapali || {};
      G.rek = G.rek || {};
      G.iz = G.iz || {};
      const row = k =>
        `<li class="${M[k] ? 'on' : ''}"><i>${M[k] ? IC.tik : IC.kilit}</i><a href="#ders-${k}">${MAD[k]}</a>${M[k] && K.KAPANIR.includes(k) ? `<button type="button" class="ac" data-ac="${k}" aria-label="${MAD[k]}" aria-pressed="${!G.kapali[k]}">${G.kapali[k] ? 'Kapalı' : 'Açık'}</button>` : ''}${p.done[k] && !M[k] ? '<small>Kodun şu an testlerden geçmiyor. Derse dönüp yeniden çalıştır.</small>' : K.CEKIRDEK.includes(k) ? '' : `<small class="bilgi">${M[k] ? K.EKLER[k] : T`"${esc(T(L_.find(l => l.id === k).title))}" dersiyle gelir.`}</small>`}</li>`;
      if (!M.zipla && !p.done.zipla) return ilkOyun();
      if (!M.zipla) {
        main.innerHTML = `<section class="band"><h1>Oyunum</h1>${root.sozHtml(P())}<p>Zıplama dersindeki kodun şu an testlerden geçmiyor. Derse dönüp yeniden çalıştır.</p><a class="btn big" href="#ders-zipla">Zıplama dersine git</a></section>`;
        return;
      }
      if (!M['boss-r']) zor = false;
      const open = l => l.ders.every(d => M[d]),
        key = l => l.id + (zor ? '!' : ''),
        sn = t => t.toFixed(1) + ' sn';
      const puan = l =>
        l.tur === 'magara'
          ? G.rek[key(l)]
            ? 'Kat ' + G.rek[key(l)]
            : 'Yeni'
          : l.tur === 'arena'
            ? G.rek[key(l)]
              ? G.rek[key(l)] + ' düşman'
              : 'Yeni'
            : G.best[key(l)]
              ? sn(G.best[key(l)])
              : 'Yeni';
      if (!sel || !open(K.LEVELS.find(l => l.id === sel)))
        sel = (K.LEVELS.find(l => open(l) && puan(l) === 'Yeni') || K.LEVELS[0]).id;
      const ekler = K.MODS.filter(k => !K.CEKIRDEK.includes(k)),
        acik = ekler.filter(k => p.done[k]),
        kapa = ekler.filter(k => !p.done[k]),
        ul = a => `<ul class="modlar">${a.map(row).join('')}</ul>`,
        sureli = K.LEVELS.filter(l => open(l) && l.tur !== 'magara' && l.tur !== 'arena'),
        his = K.HIS.some(k => M[k]);
      const bas = `<h1>Oyunum</h1>${root.sozHtml(P())}`,
        bol = `<div class="bolumler">${K.LEVELS.map(
          (l, i) =>
            `<button type="button" data-b="${l.id}" ${open(l) ? '' : 'disabled'} class="${l.id === sel ? 'on' : ''}"><b>${open(l) ? i + 1 : IC.kilit}</b>${l.ad}<small>${
              open(l)
                ? puan(l)
                : l.ders
                    .filter(d => !M[d])
                    .map(d => root.T(MAD[d]))
                    .slice(0, 2)
                    .join(', ') + (l.ders.filter(d => !M[d]).length > 2 ? '…' : '')
            }</small></button>`,
        ).join('')}</div>`,
        zorb = `${M['boss-r'] ? `<div class="pad"><button type="button" class="btn ghost" id="zor" aria-pressed="${zor}">Zor mod: ${zor ? 'açık' : 'kapalı'}</button></div>` : ''}`,
        sah = '<div id="vis"></div><p id="rekor" class="rekor" role="status"></p>',
        odal = '<p class="pad"><a class="btn ghost" href="#oda">Kendi odanı kur</a></p>',
        sur = `${M['boss-r'] ? `<h2>Sürelerin</h2><table class="sureler"><thead><tr><th>Bölüm</th><th>Normal</th><th>Zor</th></tr></thead><tbody>${sureli.map(l => `<tr><th scope="row">${l.ad}</th><td>${G.best[l.id] ? sn(G.best[l.id]) : '-'}</td><td>${G.best[l.id + '!'] ? sn(G.best[l.id + '!']) : '-'}</td></tr>`).join('')}</tbody></table>` : ''}`,
        yap = `<h2>Karakterinin yapabildikleri</h2>${ul(K.CEKIRDEK)}`,
        ekl = `<h2>Oyununa eklenenler</h2>${acik.length ? ul(acik) : ''}${kapa.length ? `<p class="muted">Sıradakiler</p>${ul(kapa.slice(0, 3))}` : ''}${kapa.length > 3 ? `<details class="kalan"><summary>${kapa.length - 3} ek daha var</summary>${ul(kapa.slice(3))}</details>` : ''}`;
      main.innerHTML = PX.genis.matches
        ? sut(
            'oyunum',
            bas + sah,
            `<h2>${T('Oyunun bölümleri')}</h2>` + bol + zorb + odal,
            `<div>${yap}${sur}</div><div>${ekl}</div>`,
          )
        : `<section class="band">${bas}
      ${bol}
      ${zorb}
      ${sah}
      ${odal}
      ${sur}
      ${yap}
      ${ekl}</section>`;
      const lv = K.LEVELS.find(l => l.id === sel),
        bk = key(lv),
        E = root.OyunEk;
      let kat = 1,
        surer = false,
        mesaj = '';
      const yaz = t => {
          const r = $('#rekor');
          if (r) r.textContent = t;
        },
        kart = () => {
          const b = $(`[data-b="${lv.id}"] small`);
          if (b) b.textContent = puan(lv);
        };
      const rekor = n => {
        const eski = G.rek[bk] || 0;
        if (n > eski) {
          G.rek[bk] = n;
          ctx.save();
          kart();
        }
        return n > eski;
      };
      const make = () => {
        if (!surer) kat = 1;
        surer = false;
        const h = E ? E.hazirla(lv, M, { kat }) : { rows: lv.rows, ek: {} };
        mesaj = h.mesaj || '';
        return new K.Koca(M, h.rows, {
          bolum: Object.assign({}, lv, { ek: h.ek }),
          zor,
          kat,
          g: G,
          iz: G.iz[bk] && G.iz[bk].s,
          kaydet: ctx.save,
        });
      };
      const dugme = [
        ...(M.komut ? [{ k: 'geri', t: 'Geri al' }] : []),
        ...(M.arayuz ? [{ k: 'dur', t: 'Duraklat' }] : []),
        ...(his
          ? [
              {
                k: 'his',
                t: 'Hissi kapat',
                f: (b, s) => {
                  if (!s || !s.his) return;
                  s.his.hepsi = hissiz = !hissiz;
                  b.textContent = hissiz ? 'Hissi aç' : 'Hissi kapat';
                },
              },
            ]
          : []),
      ];
      let hissiz = false;
      const vis = {
        kind: 'stage',
        startText: 'Başlat',
        sade: true,
        tema: lv.tur === 'magara' ? 'magara' : undefined,
        dugme: dugme.length ? dugme : undefined,
        buttons: ['ui_left', 'ui_right', 'jump', ...(M.dash ? ['dash'] : []), ...(M.ates ? ['attack'] : [])],
        enumName: 'State',
        make,
        kur: s => {
          s.oy.ayarla(G.kapali);
          s.his.hepsi = hissiz;
          if (mesaj) s.oy.soz = mesaj;
        },
        onLose: s => {
          if (lv.tur === 'arena') {
            const n = s.oy.vurulan,
              y = rekor(n);
            yaz(n + ' düşman indirdin.' + (y ? ' Yeni rekorun.' : ' Rekorun ' + G.rek[bk] + '.'));
            return { baslik: n + ' düşman', alt: y ? 'Yeni rekorun' : 'Rekorun ' + (G.rek[bk] || 0), bekle: 160 };
          }
          if (lv.tur === 'magara') {
            rekor(kat);
            return {
              baslik: kat + '. katta kaldın',
              alt: 'Rekorun kat ' + G.rek[bk] + ', baştan başlıyor',
              bekle: 150,
            };
          }
        },
        onWin: (time, c, n, s) => {
          if (lv.tur === 'magara') {
            const ilk = !G.rek[bk];
            kat++;
            surer = true;
            rekor(kat);
            if (ilk) reward(() => K.addXp(P(), 25));
            yaz('Kat ' + kat + '. Bu haritayı da zindan kodun çizdi.');
            return { baslik: kat - 1 + '. kat bitti', alt: 'Sıradaki mağara çiziliyor', devam: true, bekle: 75 };
          }
          const old = G.best[bk],
            yeni = !old || time < old,
            t = Math.round(time * 10) / 10;
          if (yeni) G.best[bk] = t;
          if (yeni || !G.iz[bk]) {
            const m = s.oy && s.oy.izMetni(c);
            if (m) G.iz[bk] = { t: time, s: m };
          }
          if (!old) reward(() => K.addXp(P(), 25));
          else ctx.save();
          if (yeni) K.confetti(old ? 60 : 120);
          yaz(
            (!old
              ? 'Bölümü ' + t + ' saniyede geçtin.'
              : yeni
                ? 'Yeni rekor: ' + t + ' sn (eskisi ' + old + ').'
                : t + ' sn. Rekorun ' + old + ' sn.') +
              ' Para: ' +
              c +
              '/' +
              n,
          );
          kart();
        },
      };
      const api = root.Stage({ vis }, $('#vis'), () => '');
      ctx.setStop(api.stop);
      const on = $('.bolumler .on');
      $('.bolumler').scrollLeft = on.offsetLeft - $('.bolumler').offsetLeft - 110;
      $('.bolumler').onclick = e => {
        const b = e.target.closest('[data-b]');
        if (!b || b.disabled) return;
        sel = b.dataset.b;
        ctx.reroute();
      };
      if ($('#zor'))
        $('#zor').onclick = () => {
          zor = !zor;
          ctx.reroute();
        };
      main.querySelectorAll('[data-ac]').forEach(b => {
        b.onclick = () => {
          const k = b.dataset.ac;
          if (G.kapali[k]) G.kapali[k] = 0;
          else G.kapali[k] = 1;
          ctx.save();
          b.setAttribute('aria-pressed', String(!G.kapali[k]));
          b.textContent = G.kapali[k] ? 'Kapalı' : 'Açık';
        };
      });
    }

    /* ---------- oda kur ---------- */
    /* Bitmemiş zıplama ya da dash dersinin yerine dersin kendi çözümü geçer; oda herkeste oynanabilsin. */
    function oda() {
      ctx.updateTop();
      chrome('oyunum');
      const M = mods(),
        G = g(),
        eksik = ['zipla', 'dash'].filter(k => !M[k]),
        kapali = G.kapali || {},
        src = {};
      for (const k in M) if (!(K.HIS.includes(k) && kapali[k])) src[k] = M[k];
      for (const k of eksik) src[k] = L_.find(l => l.id === k).cozum;
      main.innerHTML = `<section class="band"><h1>Oda kur</h1><p>Parçaları odaya sürükle. İlk deneme: dash'siz geçilemeyen, dash'le geçilen bir oda kur.</p><div id="odakur"></div></section>`;
      const api = root.LevelEditor($('#odakur'), {
        sk: K.skin(P()),
        rows: (P().oda || {}).s,
        src,
        kaydet: r => {
          P().oda = { s: r.join('\n'), t: Date.now() };
          ctx.save();
        },
        kur: s => {
          if (s.oy) s.oy.ayarla(kapali);
        },
        eksik: eksik.length
          ? (eksik.length > 1
              ? 'Zıplama ve dash derslerini'
              : eksik[0] === 'dash'
                ? 'Dash dersini'
                : 'Zıplama dersini') + ' henüz bitirmedin, burada hazır kodla oynuyorsun.'
          : '',
        tuslar: ['ui_left', 'ui_right', 'jump', 'dash', ...(M.ates ? ['attack'] : [])],
        make: r =>
          new K.Koca(src, r, {
            bolum: { id: 'oda', ad: 'Oda', ders: [], tur: 'benim', rows: r, ek: {} },
            zor: false,
            kat: 1,
            g: Object.assign({}, G),
            kaydet: () => {},
          }),
      });
      ctx.setStop(api.stop);
    }

    /* ---------- koleksiyon ---------- */
    function coll() {
      ctx.updateTop();
      chrome('koleksiyon');
      const un = new Set(K.unlocked(P()).map(i => i.id));
      const bas = `<h1>Koleksiyon</h1><p class="muted">${un.size}/${K.ITEMS.length} parça</p><div class="fig onizle"><canvas id="onz"></canvas></div>`;
      main.innerHTML = PX.genis.matches
        ? sut('kolek', bas, '<div id="slots"></div>')
        : `<section class="band">${bas}<div id="slots"></div></section>`;
      const paint = () => {
        const sk = K.skin(P());
        $('#slots').innerHTML = Object.entries(K.SLOTS)
          .map(
            ([s, ad]) =>
              `<h2>${ad}</h2><div class="parca">${K.ITEMS.filter(i => i.slot === s)
                .map(
                  i =>
                    `<button type="button" data-it="${i.id}" class="${sk[s].id === i.id ? 'on' : ''}" ${un.has(i.id) ? `aria-pressed="${sk[s].id === i.id}"` : 'disabled'}><canvas width="200" height="140"></canvas><b>${i.ad}</b>${un.has(i.id) ? '' : `<small>${i.nasil}</small>`}</button>`,
                )
                .join('')}</div>`,
          )
          .join('');
        document.querySelectorAll('[data-it]').forEach(b =>
          itemCanvas(
            $('canvas', b),
            K.ITEMS.find(i => i.id === b.dataset.it),
          ),
        );
      };
      paint();
      $('#slots').onclick = e => {
        const b = e.target.closest('[data-it]');
        if (!b || b.disabled) return;
        const it = K.ITEMS.find(i => i.id === b.dataset.it);
        g().skin[it.slot] = it.id;
        ctx.save();
        K.snd('ok', 3);
        const y = scrollY;
        paint();
        scrollTo(0, y);
      };
      const cv = $('#onz'),
        c = cv.getContext('2d');
      let t = 0;
      const fit = () => {
        const r = cv.getBoundingClientRect(),
          d = devicePixelRatio || 1;
        cv.width = r.width * d;
        cv.height = r.height * d;
      };
      const draw = () => {
        const W = 320,
          H = 180,
          sk = K.skin(P()),
          S = root.StageDraw;
        t++;
        c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
        root.StageDraw.arka(c, W, H, sk.tema.id, 146, 34);
        S.coin(c, 210, 100 + Math.sin(t * 0.05) * 3, Math.abs(Math.cos(t * 0.05)), sk);
        S.foe(c, 268, 146, Math.sin(t * 0.15) * 0.1, -1, t, sk);
        const m = (t * 3) % 220;
        if (m < 130) S.bullet(c, 132 + m * 0.9, 124, 1, 0, t, sk);
        drawHero(c, 95, 146, 1.7, sk, t, true);
      };
      fit();
      const stop = root.AppVis.loop(() => {}, draw);
      addEventListener('resize', fit);
      ctx.setStop(() => {
        stop();
        removeEventListener('resize', fit);
      });
    }

    /* ---------- gelişim ---------- */
    /* ---------- kavram kartları ---------- */
    const acikKavram = () => L_.filter(l => root.KAVRAM[l.id] && P().done[l.id]);
    const kavramHtml = (id, h) => {
      const k = root.KAVRAM[id];
      return `<div class="kavram"><${h}>${esc(k.ad)}</${h}><p>${esc(k.ne)}</p><p><b>Oynarken bak:</b> ${esc(k.ara)}</p></div>`;
    };
    function kavramlar() {
      ctx.updateTop();
      chrome('istatistik');
      const genis = PX.genis.matches,
        a = acikKavram(),
        kalan = Object.keys(root.KAVRAM).length - a.length;
      main.innerHTML = `${YG.ust('Kavramlar', 'istatistik', { alt: 1 })}<section class="band"><h1 class="sr">Kavramlar</h1>${genis ? '<div class="kk">' : ''}${a.map(l => (genis ? '<div>' : '') + kavramHtml(l.id, 'h2') + `<p class="muted"><a href="#ders-${l.id}">${esc(l.title)}</a> dersinden</p>` + (genis ? '</div>' : '')).join('')}${genis ? '</div>' : ''}${kalan ? `<p class="muted">${a.length ? `${kalan} kavram daha var.` : `Burada ${kalan} kavram birikecek.`} Dersini bitirdikçe açılır.</p>` : ''}</section>`;
    }

    /* bu haftanın günleri ve serinin durumu: Gelişim'de ve bilgisayarda Bugün sayfasında */
    function hafta() {
      const G = g(),
        s = K.streak(G.days),
        t = K.dnum(K.today()),
        wd = (t + 3) % 7;
      return `<div class="week"><span class="fl"><b>${s.n}</b>gün seri</span><ol>${GUN.map((n, i) => {
        const dn = t - wd + i,
          on = G.days[K.nstr(dn)] > 0;
        return `<li class="${on ? 'on' : ''} ${i === wd ? 'bu' : ''}"><i>${on ? PX.simge('y80') : ''}</i>${n}</li>`;
      }).join('')}</ol></div>
      <p class="muted">${s.n ? (s.today ? 'Bugün tamam.' : 'Seri bozulmasın, bugün bir şey bitir.') + (s.hak ? ' Bu hafta bir gün kaçırabilirsin.' : ' Bu haftaki boş gününü kullandın.') : 'Bir ders ya da günlük görev bitir, serin başlasın.'}</p>`;
    }
    function stats() {
      ctx.updateTop();
      chrome('istatistik');
      const p = P(),
        G = g(),
        lv = K.level(G.xp),
        s = K.streak(G.days),
        t = K.dnum(K.today()),
        wd = (t + 3) % 7;
      const st = L_.reduce((n, l) => n + K.stars(p, l.id), 0),
        start = t - wd - 77,
        dn = L_.filter(l => p.done[l.id]);
      const lvl = v => (!v ? 0 : v < 20 ? 1 : v < 50 ? 2 : v < 100 ? 3 : 4);
      const zor = dn
          .filter(l => !l.boss && (G.zor[l.id] || 0) > 0)
          .sort((a, b) => G.zor[b.id] - G.zor[a.id])
          .slice(0, 4),
        guc = dn
          .filter(l => G.srs[l.id] && G.srs[l.id].b >= 2)
          .sort((a, b) => G.srs[b.id].b - G.srs[a.id].b)
          .slice(0, 4);
      const li = (a, bos) =>
        a.length
          ? `<ul class="konular">${a.map(l => `<li style="--cc:${CH_COL[l.ch]}"><a href="#ders-${l.id}">${esc(l.title)}</a></li>`).join('')}</ul>`
          : `<p class="muted">${bos}</p>`;
      const bas = `<h1>Gelişim</h1>
      <div class="me"><p><strong>${K.rank(lv.l)}</strong><span>Seviye ${lv.l}</span></p><span class="kareler"><b style="width:${lv.p * 100}%"></b></span><p class="muted"><span>Sonraki seviyeye ${lv.to - G.xp} XP kaldı</span></p></div>`,
        say = `<dl class="sayi"><div><dt>Ana yol</dt><dd>${dn.filter(l => !l.secmeli).length}/${L_.filter(l => !l.secmeli).length}</dd></div><div><dt>Yan yol</dt><dd>${dn.filter(l => l.secmeli).length}/${L_.filter(l => l.secmeli).length}</dd></div><div><dt>Toplam XP</dt><dd>${G.xp}</dd></div><div><dt>Yıldız</dt><dd>${st}/${L_.length * 3}</dd></div></dl>
      <h2>Becerilerin</h2><ul class="bars">${root.BECERILER.map(([b, ad], i) => {
        const ls = L_.filter(l => l.beceri === b && !l.secmeli),
          n = bitenler(ls);
        return `<li style="--cc:${CH_COL['nhtsk'[i]]}"><span>${ad}</span><i class="kareler"><b style="width:${(n / ls.length) * 100}%"></b></i><small>${n}/${ls.length}</small></li>`;
      }).join('')}</ul>`,
        kav = `<a class="btn" href="#kavramlar">Kavramlar ${acikKavram().length}/${Object.keys(root.KAVRAM).length}</a> <a class="btn" href="#dosyalar">Oyun dosyaları ${root.Dosyalar.biten(p)}/${root.DOSYA.length}</a>`,
        tak = `<h2>Son 12 hafta</h2><div class="takvim" role="img" aria-label="Son 12 haftada ${Array.from({ length: 84 }, (_, i) => G.days[K.nstr(start + i)]).filter(v => v > 0).length} gün çalışıldı">${Array.from(
          { length: 84 },
          (_, i) => {
            const n = start + i,
              v = G.days[K.nstr(n)] || 0;
            return `<i class="k${n > t ? 'x' : lvl(v)} ${n === t ? 'bu' : ''}" title="${tarih(n)}: ${v} XP"></i>`;
          },
        ).join('')}</div><p class="muted">Kare ne kadar koyuysa o gün o kadar çok XP kazandın.</p>`,
        kis = `<h2>Kısımlar</h2><ul class="bars">${kisimlar
          .filter(k => k.ch.length)
          .map(k => {
            const ls = k.ch.flatMap(ch => ana(ch.id)),
              n = bitenler(ls);
            return `<li style="--cc:${CH_COL[k.ch[0].id]}"><span>${esc(k.ad)}</span><i class="kareler"><b style="width:${(n / ls.length) * 100}%"></b></i><small>${n}/${ls.length}</small></li>`;
          })
          .join('')}</ul>
      <div class="wcols"><div><h2>Biraz daha çalış</h2>${li(zor, 'Şimdilik zorlandığın bir konu görünmüyor.')}</div><div><h2>Oturan konular</h2>${li(guc, 'Tekrarlarda bildiğin konular burada birikir.')}</div></div>`;
      main.innerHTML = PX.genis.matches
        ? sut(
            'gelisim',
            bas + say + kis,
            `<div class="kutu"><h2>${T('Bu hafta')}</h2>${hafta()}</div><div class="kutu">${tak}</div><p class="acts">${kav}</p>`,
          )
        : `<section class="band">${bas}
      ${hafta()}
      ${say}
      ${kav}
      ${tak}
      ${kis}</section>`;
      PX.simgeler(main);
    }

    /* ---------- ayarlar ---------- */
    /* Her kutu bir ayar. Dokununca sıradaki seçeneğe geçer, alttaki noktalar kaç seçenek olduğunu gösterir.
     [anahtar, ad, simge, [değer, yazı] listesi, şimdiki değer, seçince] */
    const kutular = () => {
      const G = g(),
        D = root.DIL,
        koy = k => v => {
          G[k] = v;
        };
      return [
        [
          'acik',
          T('Sesler'),
          't66',
          [
            [1, T('Açık')],
            [0, T('Kapalı')],
          ],
          G.mute ? 0 : 1,
          v => {
            G.mute = !v;
          },
        ],
        [
          'ses',
          T('Ses türü'),
          't10',
          [
            ['atari', T('Atari')],
            ['tok', T('Tok')],
            ['parlak', T('Parlak')],
            ['sade', T('Sade')],
          ],
          G.ses,
          koy('ses'),
        ],
        [
          'efekt',
          T('Efekt'),
          't151',
          [
            ['guclu', T('Güçlü')],
            ['kivilcim', T('Kıvılcım')],
            ['sade', T('Sade')],
          ],
          G.efekt,
          koy('efekt'),
        ],
        navigator.vibrate && [
          'titre',
          T('Titreşim'),
          'i41',
          [
            [1, T('Açık')],
            [0, T('Kapalı')],
          ],
          G.titre === 0 ? 0 : 1,
          v => {
            if (v) delete G.titre;
            else G.titre = 0;
          },
        ],
        [
          'tema',
          T('Görünüm'),
          'd125',
          [
            ['', T('Cihazdaki gibi')],
            ['light', T('Açık renk')],
            ['dark', T('Koyu renk')],
          ],
          root.Tema.al(),
          v => root.Tema.sec(v),
        ],
        D.diller().length > 1 && [
          'dil',
          T('Dil'),
          't88',
          D.diller().map(k => [k, D.ad[k]]),
          D.kod,
          v => {
            if (D.sec(v)) {
              ctx.save();
              location.reload();
            }
          },
        ],
      ].filter(Boolean);
    };
    const kutuIc = ([k, ad, ic, L, v]) => {
      const i = Math.max(
        0,
        L.findIndex(x => x[0] === v),
      );
      return `${PX.simge(ic)}<span><small>${ad}</small> <b${k === 'dil' ? ' data-dil="yok"' : ''}>${L[i][1]}</b></span><i class="nokta" aria-hidden="true">${L.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</i>`;
    };
    function ayarlar(yedek) {
      ctx.updateTop();
      chrome('ayarlar');
      const link = (h, ic, ad) => `<a class="ayk en" href="#${h}">${PX.simge(ic)}<b>${ad}</b></a>`;
      main.innerHTML = `${YG.ust(T('Ayarlar'), ctx.geri(), { alt: 1 })}<section class="band ayar"><h1 class="sr">${T('Ayarlar')}</h1>
      <div class="ayg">${kutular()
        .map(k => `<button type="button" class="ayk" data-ayar="${k[0]}">${kutuIc(k)}</button>`)
        .join('')}</div>
      <p class="muted">${T('iPhone sessizdeyse sesi duymayabilirsin.')}</p>
      <div class="ayg"><button type="button" class="ayk en tam" id="yac" aria-expanded="false" aria-controls="ypan">${PX.simge('d89')}<b>${T('Yedek al, geri yükle')}</b></button></div>
      <div id="ypan" hidden><p class="muted" id="sync"></p><p>Yedekte bitirdiğin dersler, kodların ve oyunun var. Dosyayı saklarsan başka bir cihazda ya da ilerlemen silinirse geri yükleyebilirsin.</p>
        <div class="acts"><button class="btn" id="yindir" type="button">Yedeği indir</button><button class="btn ghost" id="ykopya" type="button">Kopyala</button><button class="btn ghost" id="yyukle" type="button">Geri yükle</button></div>
        <div id="ykutu" hidden><label class="btn ghost" id="ydosyal">Dosya seç<input type="file" id="ydosya" class="sr" accept=".json,application/json,text/plain"></label><textarea id="ymetin" rows="3" aria-label="Yedek metni" placeholder="Ya da kopyaladığın yedeği buraya yapıştır"></textarea><button class="btn" id="ybak" type="button">Yedeğe bak</button></div>
        <div id="ysonuc" role="status"></div></div>
      <div class="ayg"><button type="button" class="ayk en tam" id="turac">${PX.simge('t111')}<b>${T('Tanıtımı yeniden göster')}</b></button>${link('bildir', 'd120', T('Hata bildir')).replace('en"', 'en tam"')}${link('gizlilik', 'd74', T('Gizlilik'))}${link('lisans', 't87', T('Lisans'))}</div>
      <div class="ayg"><button type="button" class="ayk en tam" id="sifac" aria-expanded="false" aria-controls="sifpan">${PX.simge('d121')}<b>${T('İlerlemeyi sıfırla')}</b></button></div>
      <div id="sifpan" class="confirm" role="group" aria-labelledby="sifac" hidden><p>${T('Bitirdiğin dersler, yazdığın kodlar, XP ve karakterlerin, Oyunum ve kurduğun odalar silinir. Ses ve görünüm ayarların kalır.')}</p><p>${T('Bunu geri alamazsın. Sonra lazım olabilir diyorsan önce yedek al.')}</p>
        <div class="acts"><button type="button" class="btn ghost" id="sifyok">${T('Vazgeç')}</button><button type="button" class="btn ghost" id="sifyedek">${T('Önce yedek al')}</button><button type="button" class="btn" id="sifevet">${T('Evet, hepsini sil')}</button></div></div>
      <div id="kurulum"></div></section>`;
      if (root.Kurulum) root.Kurulum.koy($('#kurulum'));
      PX.simgeler(main);
      ctx.sync();
      yedekBagla();
      $('#turac').onclick = tour;
      const ac = v => {
        $('#ypan').hidden = !v;
        $('#yac').setAttribute('aria-expanded', v);
      };
      $('#yac').onclick = () => ac($('#ypan').hidden);
      const sifAc = v => {
        $('#sifpan').hidden = !v;
        $('#sifac').setAttribute('aria-expanded', v);
        if (v) $('#sifpan').scrollIntoView({ block: 'nearest' });
      };
      $('#sifac').onclick = () => sifAc($('#sifpan').hidden);
      $('#sifyok').onclick = () => {
        sifAc(false);
        $('#sifac').focus();
      };
      $('#sifyedek').onclick = () => {
        ac(true);
        $('#yac').scrollIntoView({ block: 'start' });
        $('#yindir').focus({ preventScroll: true });
      };
      $('#sifevet').onclick = ctx.sifirla;
      if (yedek) {
        ac(true);
        $('#yac').scrollIntoView({ block: 'center' });
      }
      main.querySelectorAll('[data-ayar]').forEach(b => {
        b.onclick = () => {
          const bul = () => kutular().find(x => x[0] === b.dataset.ayar),
            [k, , , L, v, koy] = bul(),
            i = Math.max(
              0,
              L.findIndex(x => x[0] === v),
            ),
            y = L[(i + 1) % L.length][0];
          K.unlockAudio();
          koy(y);
          ctx.save();
          b.innerHTML = kutuIc(bul());
          PX.simgeler(b);
          if (k === 'ses' || k === 'efekt') root.Efekt.dogru(b, 0, b);
          else {
            K.snd(k === 'acik' ? 'ok' : 'tik', 4);
            if (k === 'titre' && y) root.Efekt.titre(60);
          }
        };
      });
    }
    /* ---------- tur ---------- */
    function tour() {
      if ($('#turd')) return;
      const A = [
        ['Dersler', 'Her ders bir soruyla başlar. Sonra kodu yazar, sahnede denersin.', 'kirmizi'],
        ['Robot odaları', 'Robotu kod yazarak kapıya götür.', 'mavi'],
        ['Takılırsan', 'İpucu al ya da kod parçalarını iste. İpucusuz çözmek ikinci yıldızı verir.', 'yesil'],
        ['Oyunum', 'Mekanik derslerindeki kodların bu sekmede tek oyunda birleşir.', 'efsane'],
      ];
      const d = document.createElement('dialog');
      d.id = 'turd';
      d.className = 'cele';
      document.body.appendChild(d);
      let i = 0,
        t = 0;
      const show = () => {
        d.innerHTML = `<canvas width="480" height="240"></canvas><h2>${A[i][0]}</h2><p>${A[i][1]}</p><div class="noktalar">${A.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div><div class="acts">${i < 3 ? '<button class="btn ghost" data-a="kapat">Geç</button>' : ''}<button class="btn" data-a="ileri">${i < 3 ? 'İleri' : 'Başla'}</button></div>`;
      };
      show();
      d.showModal();
      const sk = () =>
          Object.assign(K.skin({ done: {}, g: { days: {}, skin: {}, st: {} } }), {
            renk: K.ITEMS.find(x => x.id === A[i][2]),
          }),
        TE = ['gunduz', 'magara', 'col', 'gece'];
      const stop = root.AppVis.loop(
        () => {},
        () => {
          const cv = $('canvas', d);
          if (!cv) return;
          t++;
          const c = cv.getContext('2d'),
            s = sk();
          backdrop(c, 480, 240, TE[i], 200);
          if (i === 1) PX.ciz(c, 'c', 18 + (Math.floor(t / 12) % 2), 280, 200 - 96, 96, 96);
          drawHero(c, i === 1 ? 180 : 240, 200, 3, s, t, true);
        },
      );
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        K.unlockAudio();
        K.snd('tik');
        if (b.dataset.a === 'kapat' || i === 3) d.close();
        else {
          i++;
          show();
        }
      });
      d.addEventListener('close', () => {
        stop();
        d.remove();
        g().tour = 1;
        ctx.save();
      });
    }

    /* ---------- boss sahnesi ---------- */
    function boss(L, host) {
      const A = root.AppVis,
        C = A.canvasIn(host),
        say = A.note(host),
        N = L.tests.length,
        B = L.boss,
        W = 640,
        H = 360,
        gy = 296;
      C.fig.classList.add('stage');
      let hp = N,
        shown = N,
        t = 0,
        shots = [],
        parts = [],
        shake = 0,
        flash = 0,
        ofke = 0,
        dead = 0,
        hurt = 0;
      say('Canı ' + N + '. Geçen her test ona bir vuruş.');
      const boom = (x, y, n, col) => {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * 7,
            s = 1 + Math.random() * 5;
          parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, l: 1, col, r: 2 + Math.random() * 4 });
        }
      };
      /* boss, paketteki tek karenin büyütülmüş hali */
      function body(c) {
        const [q, no] = BOSS[B.tip],
          k = Math.sin(t * 0.06),
          b = 176,
          en = b * (1 + k * 0.03),
          uz = b * (1 - k * 0.04) * (dead ? Math.max(0.1, 1 - dead / 90) : 1);
        if (dead) c.globalAlpha = Math.max(0, 1 - dead / 70);
        PX.ciz(
          c,
          q,
          no,
          460 - en / 2,
          gy - uz + 4,
          en,
          uz,
          flash > 0
            ? { beyaz: 1 }
            : { renk: no === 92 ? undefined : B.renk, carp: ofke > 0 && ofke % 20 > 9 ? '#ff9d8c' : undefined },
        );
        c.globalAlpha = 1;
      }
      const tick = () => {
        t++;
        if (shake > 0) shake -= 0.06;
        if (flash > 0) flash--;
        if (ofke > 0) ofke--;
        if (hurt > 0) hurt -= 0.05;
        if (dead) {
          dead++;
          if (dead < 60 && dead % 9 === 0)
            boom(400 + Math.random() * 110, gy - Math.random() * 130, 14, ['#ffc93c', B.renk, '#fff'][dead % 3]);
        }
        shown += (hp - shown) * 0.15;
        for (const s of shots) {
          s.x += s.d * 13;
          if (s.d > 0 && s.x > 385) {
            s.z = 1;
            hp = Math.max(0, hp - 1);
            flash = 5;
            shake = 0.7;
            boom(395, s.y, 14, '#ffc93c');
            K.snd('ok', N - hp);
            if (!hp && !dead) {
              dead = 1;
              K.snd('win');
            }
          }
          if (s.d < 0 && s.x < 130) {
            s.z = 1;
            hurt = 1;
            shake = 0.8;
            K.snd('vur');
          }
        }
        shots = shots.filter(s => !s.z);
        for (const p of parts) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.18;
          p.l -= 0.025;
        }
        parts = parts.filter(p => p.l > 0);
      };
      const draw = () => {
        const c = C.ctx,
          sk = K.skin(P());
        c.setTransform(C.cv.width / W, 0, 0, C.cv.height / H, 0, 0);
        c.save();
        if (shake > 0 && !K.calm()) c.translate((Math.random() - 0.5) * 14 * shake, (Math.random() - 0.5) * 14 * shake);
        root.StageDraw.arka(c, W, H, BT[L.ch] || 'gunduz', gy, 40);
        body(c);
        drawHero(c, 110, gy, 1.9, sk, t, shots.length > 0);
        if (hurt > 0) {
          c.fillStyle = `rgba(255,40,50,${hurt * 0.3})`;
          c.fillRect(-20, -20, W + 40, H + 40);
        }
        for (const s of shots) {
          c.save();
          c.translate(s.x, s.y);
          c.scale(2, 2);
          if (s.d > 0) root.StageDraw.bullet(c, 0, 0, 1, 0, t, sk);
          else {
            c.rotate(-t * 0.3);
            PX.ciz(c, 'c', 8, -15, -15, 30, 30, { carp: '#ff8f7d' });
          }
          c.restore();
        }
        for (const p of parts) {
          c.globalAlpha = p.l;
          c.fillStyle = p.col;
          c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        c.globalAlpha = 1;
        c.restore();
        const kutu = (x, y, w, h, r, f) => {
          c.fillStyle = f;
          A.rrect(c, x, y, w, h, r);
          c.fill();
        };
        kutu(106, 12, 428, 74, 16, '#fff');
        c.fillStyle = '#2f354c';
        c.font = '650 25px Rubik, sans-serif';
        c.textAlign = 'left';
        c.fillText(B.ad, 124, 43);
        c.textAlign = 'right';
        c.fillText(Math.round(hp) + '/' + N, 516, 43);
        kutu(124, 55, 392, 18, 9, '#dbe2e8');
        if (shown > 0.05) kutu(124, 55, Math.max(18, (392 * shown) / N), 18, 9, '#ef5b41');
        c.fillStyle = '#fff';
        for (let i = 1; i < N; i++) c.fillRect(122.5 + (392 * i) / N, 55, 3, 18);
        if (dead > 40) {
          c.textAlign = 'center';
          c.font = '700 46px Rubik, sans-serif';
          const w = c.measureText('Yenildi').width + 48;
          kutu(W / 2 - w / 2, 146, w, 70, 18, '#ffc22e');
          c.fillStyle = '#2f354c';
          c.fillText('Yenildi', W / 2, 197);
        }
      };
      const BT = { c: 'gunduz', k: 'magara', a: 'col', m: 'gece', n: 'magara', l: 'gunduz', s: 'magara', r: 'gece' };
      C.redraw = draw;
      const stop = A.loop(tick, draw);
      return {
        stop,
        reset: () => {
          hp = N;
          dead = 0;
          shots = [];
        },
        hit: ok => {
          if (ok) shots.push({ x: 140, y: gy - 50 - Math.random() * 30, d: 1 });
        },
        end: res => {
          const n = res.results ? res.results.filter(r => !r.ok).length : N;
          if (n) {
            ofke = 60;
            shots.push({ x: 380, y: gy - 40, d: -1 });
            say(
              res.compileError ? B.ad + ': kodda hata var, çalışmadı.' : B.ad + ' hâlâ ayakta, ' + n + ' canı kaldı.',
            );
          } else say(B.ad + ' yenildi!');
        },
      };
    }
    return {
      zorSoz,
      hafta,
      sirada,
      ileri,
      surenler,
      tur: tour,
      celeKapat,
      pratik,
      pratikHtml,
      home,
      daily,
      review: () => {
        tur = 0;
        duzeltti = false;
        review();
      },
      bonus,
      game,
      bolumSec: id => {
        sel = id;
      },
      oda,
      coll,
      stats,
      ayarlar,
      kavramlar,
      kavramHtml,
      chrome,
      boss,
      cele,
      celeOf,
      xpFly,
      yildiz,
      reward,
      IC,
    };
  }
  root.Views = Views;
})(window);

;
/* godot_guide.js — bilgisayar projelerinin resimli rehberi: numaralı görüntüler, büyütme, "Takıldım" kutusu, paket indirme ve "Godot'da ilk 5 dakika" sayfası. İçerik src/projects/guides.js'te. */
(function (root) {
  'use strict';
  const T = root.T,
    R = root.REHBER || {},
    O = root.REHBERORTAK,
    F = root.GodotFiles;
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  /* seçili dilde görüntü yoksa Türkçesi gösterilir */
  const bul = ad => {
    const d = root.DIL.kod,
      H = root.GORSEL,
      k = H[d] && H[d][ad] ? d : 'tr';
    return H[k][ad] && [...H[k][ad], `src/projects/img/${k}/${ad}.webp`];
  };
  const md = s => root.DERSMD(s);
  const isaret = ls =>
    ls
      .map(
        (n, i) => `<span class="gno" style="left:${n[0]}%;top:max(14px,${n[1]}%)" aria-hidden="true">${i + 1}</span>`,
      )
      .join('');
  /* [ad, açıklama, [numaraların anlamı]] */
  function sekil([ad, yazi, nolar], ilk) {
    const g = bul(ad);
    if (!g) return '';
    return `<figure class="gor${g[0] < 600 ? ' dar' : ''}"><button type="button" class="gbuyut" data-gor="${ad}" aria-label="${esc(T('Görüntüyü büyüt') + ': ' + yazi)}"><img src="${g[3]}" width="${g[0]}" height="${g[1]}" alt="${esc(yazi)}" ${ilk ? '' : 'loading="lazy"'} decoding="async">${isaret(g[2])}</button>
    <figcaption>${esc(yazi)}${nolar.length ? `<ol>${nolar.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : ''}</figcaption></figure>`;
  }
  const sekiller = ls => (ls && ls.length ? `<div class="gorler">${ls.map(x => sekil(x)).join('')}</div>` : '');
  const dis = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;

  function kapak(p) {
    const r = R[p.id];
    return r && r.bas ? sekil([r.bas, T('Bitince böyle görünecek.'), []], true) : '';
  }
  function indirHtml(p) {
    const r = R[p.id];
    if (!r) return '';
    const gorsel = p.sahne && Object.keys(F.resimler(p)).length;
    return `<section class="band indir"><h2>${T('Dosyalar')}</h2>
    <p><a href="#godot">${T("Godot'u ilk kez açıyorsan önce şu 5 dakikalık sayfaya bak.")}</a></p>
    ${
      p.sahne
        ? `<div class="paketler">
      <button type="button" class="btn" data-paket="baslangic">${T('Başlangıç dosyası')}</button><p>${p.id === 'g-hata' ? T("Sahneler ve bozuk script'ler hazır, hataları sen bulacaksın.") : T("Sahneler ve görseller hazır, script'lerin içi boş. Kodu sen yazıyorsun.")}</p>
      <button type="button" class="btn ghost" data-paket="bitmis">${T('Bitmiş hali')}</button><p>${T('Takılınca açıp karşılaştırmak için.')}</p>
      ${gorsel ? `<button type="button" class="btn ghost" data-paket="gorsel">${Object.keys(F.sesler(p)).length ? T('Görseller ve sesler') : T('Sadece görseller')}</button><p>${T('Her şeyi sıfırdan kendin kuracaksan.')}</p>` : ''}</div>
      <p class="pson muted" role="status"></p>
      <p class="muted">${T("Zip'i bir klasöre ayıkla. Godot'nun proje listesinde İçe Aktar (Import) de, klasördeki project.godot dosyasını seç.")}</p><p class="muted">${T('Başlangıç dosyasıyla gidiyorsan sahne kurma adımları yapılmış gelir. Onları okuyup geçebilirsin.')}</p>
      <details class="sahne"><summary>${T('Klasörlerde ne var?')}</summary><dl class="klas">${F.klasorler(
        F.dosyalar(p, true),
      )
        .map(k => `<dt><code>${k}</code></dt><dd>${esc(T(F.KLASOR[k]))}</dd>`)
        .join('')}</dl></details>`
        : ''
    }
    ${
      r.varlik.length
        ? `<h3>${T('Görsel ve sesler nereden')}</h3><ul class="kaynaklar">${r.varlik
            .map(k => {
              const v = O.VARLIK[k];
              return `<li>${dis(v[2], v[0])}<span>${esc(v[1])}</span></li>`;
            })
            .join(
              '',
            )}</ul><p class="muted">${T("Hepsi Kenney'nin, lisansı CC0. Kendi oyununda da ücretsiz kullanabilirsin.")}</p>`
        : ''
    }
    ${r.belge.length ? `<h3>${T("Godot'nun kendi belgeleri")}</h3><ul class="kaynaklar">${r.belge.map(k => `<li>${dis(O.BELGE[k][1], O.BELGE[k][0])}</li>`).join('')}</ul><p class="muted">${T('Belgeler İngilizce.')}</p>` : ''}</section>`;
  }
  const adimHtml = (p, j) => sekiller(((R[p.id] || {}).adim || {})[j]);
  const takilHtml = p => {
    const t = (R[p.id] || {}).takil || [];
    return t.length
      ? `<section class="band takil"><h2>${T('Takıldım')}</h2>${t.map(x => `<details class="sahne"><summary>${esc(x[0])}</summary><p>${esc(x[1])}</p></details>`).join('')}</section>`
      : '';
  };

  async function kaydet(ad, veri) {
    const dl = root.claude && root.claude.use ? await root.claude.use('downloads') : null;
    if (dl) {
      await dl.save({ filename: ad, data: veri });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([veri], { type: 'application/zip' }));
    a.download = ad;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function buyut(ad, yazi) {
    const g = bul(ad),
      d = document.createElement('dialog');
    d.className = 'gbak';
    d.setAttribute('aria-label', yazi);
    d.innerHTML = `<div class="gkay" tabindex="0"><div class="gic" style="width:max(100%,${Math.round(g[0] / 1.6)}px)"><img src="${g[3]}" width="${g[0]}" height="${g[1]}" alt="${esc(yazi)}">${isaret(g[2])}</div></div><button type="button" class="btn">${T('Kapat')}</button>`;
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('.btn')) d.close();
    });
    d.addEventListener('close', () => d.remove());
    document.body.appendChild(d);
    d.showModal();
  }
  function bagla(el, p) {
    el.addEventListener('click', async e => {
      const g = e.target.closest('[data-gor]');
      if (g) return buyut(g.dataset.gor, g.querySelector('img').alt);
      const b = e.target.closest('[data-paket]');
      if (!b || !p) return;
      const so = el.querySelector('.pson'),
        tur = b.dataset.paket,
        ad = tur === 'gorsel' ? F.gorselAdi(p) : F.paketAdi(p, tur === 'bitmis');
      b.disabled = true;
      try {
        await kaydet(ad + '.zip', tur === 'gorsel' ? F.gorselPaketi(p) : F.paket(p, tur === 'bitmis'));
        so.textContent = T('Kaydettiysen hazırsın:') + ' ' + ad + '.zip';
      } catch (er) {
        so.textContent = T('Dosya kaydedilmedi. İstersen yeniden dene.');
      }
      b.disabled = false;
    });
  }
  function sayfa(x) {
    const { main, V } = x;
    x.updateTop();
    V.chrome(null, 'projeler');
    main.innerHTML = `<div class="lesson rehber" style="--cc:var(--c-t);--cb:var(--b-t)">${root.YeniGorunum.ust(T('Bilgisayarda'), root.PX.genis.matches ? 'projeler' : 'harita')}
    <header class="lh band"><h1>${T("Godot'da ilk 5 dakika")}</h1></header>
    <section class="band prose"><p>${T("Bütün Godot'yu öğrenmen gerekmiyor. Projelerimizi yapmak için bunlar yetiyor.")}</p><p class="muted">${T("Görüntüler Godot 4.7.2'nin Türkçe editöründen. Editör sende İngilizceyse parantez içindeki adlara bak.")}</p></section>
    ${O.ILK5.map((a, i) => `<section class="band adim"><h2><span>${i + 1}</span>${esc(a[0])}</h2><div class="prose">${md(a[1])}</div>${sekiller(a[2])}</section>`).join('')}
    <section class="band"><a class="btn big" href="#proje-g-ilk">${T('İlk projeye geç')}</a></section></div>`;
    bagla(main.firstElementChild);
  }
  const resim = p => {
    const r = R[p.id],
      g = r && r.bas && bul(r.bas);
    return g ? `<img src="${g[3]}" width="${g[0]}" height="${g[1]}" alt="" loading="lazy" decoding="async">` : '';
  };
  root.GodotRehber = { resim, kapak, indirHtml, adimHtml, takilHtml, bagla, sayfa };
})(window);

;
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

;
/* decisions_view.js — "İlginç kararlar" bölümünün sahneleri: Derin Maden, düello ve altlarındaki sonuç tablosu.
   Oyun her zaman öğrencinin o anki koduyla oynanır, hesaplar decisions.js'te. app.js'ten önce yüklenir.
   L.vis: { kind:'maden', tablo:'tek'|'taktik'|'sandik'|'dongu', oto, sandik, dukkan, ayar }  ya da { kind:'duello' } */
(function (root) {
  'use strict';
  const GD = root.GD,
    K = root.KOC,
    esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const hata = e => 'Kodda hata var: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''),
    vir = (x, n) => x.toFixed(n).replace('.', DIL.virgul);
  const CSS = `.mdurum{display:grid;grid-template-columns:auto 1fr auto;gap:4px 18px;margin:0 0 10px;font:550 16px/1.3 var(--el)}.mdurum div{min-width:0}.mdurum dt{color:var(--muted);font-size:15px}.mdurum dd{margin:0;font:700 19px/1.3 var(--el);font-variant-numeric:tabular-nums}
.misik{height:12px;margin-top:7px;border-radius:6px;background:var(--line);overflow:hidden}.misik i{display:block;height:100%;border-radius:6px;background:var(--acc);transition:width .25s}.misik.az i{background:#ef5b41}
.mfig canvas{display:block;width:100%;border-radius:12px}.msoz{min-height:48px;margin:10px 0;font:550 17px/1.4 var(--el)}.msoz.no{color:var(--no,var(--ink))}
.mtablo{margin:22px 0 0}.mtablo h3{margin:0 0 4px}.mtablo p{margin:0 0 10px;font-size:16px;color:var(--muted)}.mtablo ul{list-style:none;margin:0 0 14px;padding:0}.mtablo li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:7px 0;font:550 16px/1.35 var(--el)}.mtablo li b{font-variant-numeric:tabular-nums}
.mtablo li span{grid-column:1/-1;height:12px;border-radius:6px;background:var(--line);overflow:hidden}.mtablo li span i{display:block;height:100%;min-width:3px;border-radius:6px;background:var(--cc)}.mtablo li.ben span i{background:var(--acc)}
.mdal{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:0 0 12px}.mdal i{display:grid;place-items:center;height:32px;border-radius:8px;background:var(--line);color:var(--muted);font:600 15px var(--el)}.mdal i.al{background:var(--acc);color:var(--aink)}
.mab{margin:22px 0 0}.mab h3{margin:0 0 4px}.mab p{margin:0 0 10px;font-size:16px}.mab .skiyas{grid-template-columns:repeat(3,1fr);margin:4px 0 14px}.mab table{width:100%;border-collapse:collapse;margin:0 0 12px;font:550 16px/1.35 var(--el)}.mab th{text-align:left;font-weight:550}.mab td,.mab thead th+th{text-align:right;font-variant-numeric:tabular-nums}.mab th,.mab td{padding:7px 0 7px 10px}.mab th:first-child{padding-left:0}.mab thead th{color:var(--muted);font-size:15px}
.mab label{display:block;font:600 16px/1.35 var(--el)}.mab textarea{width:100%;margin:6px 0 12px;font:17px/1.5 var(--metin);padding:10px 14px;border-radius:12px;border:2px solid var(--kenar);background:var(--bg);color:var(--ink);resize:vertical}.mab details{margin-top:14px}.mab summary{min-height:44px;padding:10px 0;font:600 16px/1.4 var(--el);cursor:pointer}.mab details ul{list-style:none;margin:0;padding:0}.mab details li{padding:10px 0;font-size:16px}.mab details li p{margin:0}`;
  function stil() {
    root.StageDraw.stil();
    /* sürgülerin biçimi orada */ if (document.getElementById('madencss')) return;
    const s = document.createElement('style');
    s.id = 'madencss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  /* ---------- A/B denemesi: A'yı sakla, bir şeyi değiştir, sonucu görmeden tahmin et, karşılaştır, birini seç ---------- */
  const SORU = {
    kara: ['Hep inen ne kazanır?', ['Daha az', 'Aynı', 'Daha çok']],
    kat: ['Meşaleye bakan nerede döner?', ['Daha erken', 'Aynı katta', 'Daha derinde']],
    benim: ['Senin kodun ne kazanır?', ['Daha az', 'Aynı', 'Daha çok']],
  };
  const sayiYaz = (k, v) => (k === 'kat' ? vir(v, 1) : String(Math.round(v)));
  function abKur(host, V, getSrc, tazele, tabloEl) {
    const d = document.createElement('div');
    d.className = 'mab';
    host.appendChild(d);
    const D = V.defter,
      AY = V.ayar || [],
      ad = k => (AY.find(a => a.ad === k) || { etiket: k }).etiket,
      dg = (k, t, c) => `<button type="button" class="btn small ${c || ''}" data-k="${k}">${t}</button>`;
    let B = null,
      tahmin = {},
      son = null;
    const degisti = f =>
      f.sayi
        .map(([k, a, b]) => ad(k) + ' ' + (a === undefined ? 'yoktu' : a) + ' yerine ' + (b === undefined ? 'yok' : b))
        .concat(f.kod ? ['fonksiyonların kodu'] : [])
        .join(', ');
    const gecmis = () => {
      const l = D.liste();
      return l.length
        ? `<details><summary>Eski denemelerin <small>${l.length}</small></summary><ul>${l.map(r => `<li><b>${esc(r.ne)}</b><p>${r.tuttu} / ${r.kac} tahminin tuttu. ${r.sec === 'B' ? 'Yeni hali tuttun.' : 'Eski hale döndün.'}</p>${r.not ? `<p>${esc(r.not)}</p>` : ''}</li>`).join('')}</ul></details>`
        : '';
    };
    const bitir = sec => {
      const f = root.MADEN.fark(D.a(), B),
        not = d.querySelector('textarea').value.trim(),
        a = D.a();
      D.yaz({
        ne: degisti(f),
        sayi: f.sayi,
        sonuc: son.map(o => [o.k, +o.a.toFixed(2), +o.b.toFixed(2)]),
        tahmin,
        tuttu: Object.keys(tahmin).filter(k => tahmin[k] === son.find(o => o.k === k).yon).length,
        kac: Object.keys(tahmin).length,
        sec,
        not,
      });
      D.a(null);
      B = son = null;
      tahmin = {};
      if (sec === 'A') D.koy(a);
      tazele();
    };
    /* döner: tablo görünsün mü */
    function yap() {
      const src = getSrc(),
        A = D.a();
      let h = '<h3>A mı B mi?</h3>',
        gor = true;
      try {
        if (!A)
          h += `<p>Şimdiki hali A olarak sakla. Sonra bir şeyi değiştir, ne olacağını sonucu görmeden tahmin et.</p>${dg('a', 'A olarak sakla')}`;
        else {
          const f = root.MADEN.fark(A, src);
          if (!f.sayi.length && !f.kod) {
            B = null;
            h += `<p>A saklandı. Şimdi bir sayıyı değiştir, o da B olsun.</p>${dg('vaz', "A'yı bırak", 'ghost')}`;
          } else {
            root.MADEN.taktikler(src); /* kod bozuksa burada durur, A yerinde kalır */
            if (B === null || root.MADEN.fark(B, src).sayi.length || root.MADEN.fark(B, src).kod) {
              tahmin = {};
              son = null;
            }
            B = src;
            const sor = f.sayi.length ? ['kara', 'kat'] : ['benim'],
              hazir = sor.every(k => k in tahmin);
            h += `<p>B'de değişen: <b>${esc(degisti(f))}</b>.${f.sayi.length + f.kod > 1 ? ' Birden çok şey değişti, sonucu hangisinin yaptığını ayıramazsın.' : ''}</p>`;
            if (!hazir) {
              gor = false;
              h +=
                sor
                  .map(
                    k =>
                      `<p id="ab-${k}">${SORU[k][0]}</p><div class="skiyas" role="group" aria-labelledby="ab-${k}">${SORU[k][1].map((t, i) => `<button type="button" data-t="${k}" data-y="${i - 1}" aria-pressed="${tahmin[k] === i - 1}">${t}</button>`).join('')}</div>`,
                  )
                  .join('') + dg('vaz', 'Vazgeç', 'ghost');
            } else {
              son = son || root.MADEN.kiyas(A, src);
              h +=
                `<table><thead><tr><th></th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>${son.map(o => `<tr><th scope="row">${o.ad}</th><td>${sayiYaz(o.k, o.a)}</td><td>${sayiYaz(o.k, o.b)}</td></tr>`).join('')}</tbody></table>` +
                sor
                  .map(k => {
                    const o = son.find(x => x.k === k);
                    return `<p>${SORU[k][0]} "${SORU[k][1][tahmin[k] + 1]}" dedin, ${o.yon === tahmin[k] ? '<b>tuttu</b>' : '<b>tutmadı</b>, doğrusu "' + SORU[k][1][o.yon + 1] + '"'}.</p>`;
                  })
                  .join('') +
                `<label>Oynarken hangisi daha gergindi? <small>İstersen yaz.</small><textarea rows="2"></textarea></label><div class="acts">${dg('B', "B'yi tut")}${dg('A', "A'ya dön", 'ghost')}</div>`;
            }
          }
        }
      } catch (e) {
        gor = true;
        h += `<p>${esc(hata(e))}</p><p>A yerinde duruyor. Kodu düzeltince devam edersin.</p>`;
      }
      const yazi = d.querySelector('textarea'),
        eski = yazi ? yazi.value : '';
      d.innerHTML = h + gecmis();
      const y = d.querySelector('textarea');
      if (y) y.value = eski;
      tabloEl().hidden = !gor;
      return gor;
    }
    d.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.t) {
        tahmin[b.dataset.t] = +b.dataset.y;
        const kac = Object.keys(tahmin).length;
        yap();
        if (son) K.snd('ok', kac);
        return;
      }
      const k = b.dataset.k;
      if (k === 'a') {
        try {
          root.MADEN.taktikler(getSrc());
          D.a(getSrc());
        } catch (h) {
          /* tablo hatayı zaten yazıyor */
        }
        yap();
      } else if (k === 'vaz') {
        D.a(null);
        B = son = null;
        tahmin = {};
        tazele();
      } else if (k === 'A' || k === 'B') bitir(k);
    };
    return yap;
  }
  const satirlar = (r, en) =>
    '<ul>' +
    r
      .map(
        ([ad, v, yazi, ben]) =>
          `<li class="${ben ? 'ben' : ''}">${ad}<b>${yazi}</b><span><i style="width:${Math.max(0, Math.min(100, (v / en) * 100))}%"></i></span></li>`,
      )
      .join('') +
    '</ul>';

  /* ---------- tablolar ---------- */
  const TABLO = {
    tek: src => {
      const r = root.MADEN.taktikler(src),
        en = Math.max(r.kara, r.ezber, r.dikkat, r.benim || 0);
      return [
        '500 dalışın ortalaması',
        satirlar(
          [
            ['Senin kodun', r.benim || 0, Math.round(r.benim || 0) + ' altın', 1],
            ['Bulunan en iyi sonuç', en, Math.round(en) + ' altın'],
          ],
          en,
        ),
      ];
    },
    taktik: src => {
      const r = root.MADEN.taktikler(src),
        en = Math.max(r.kara, r.ezber, r.dikkat, r.benim || 0, 1),
        s = v => Math.round(v) + ' altın';
      return [
        '500 dalışın ortalaması',
        satirlar(
          [
            ['Hep inen', r.kara, s(r.kara)],
            ['Ezberci, hep ' + r.ezberKat + '. katta dönen', r.ezber, s(r.ezber)],
            ['Meşaleye bakan', r.dikkat, s(r.dikkat)],
            ['Senin kodun', r.benim || 0, s(r.benim || 0), 1],
          ],
          en,
        ) + `<p>Meşaleye bakan ortalama ${vir(r.kat, 1)}. katta dönüyor.</p>`,
      ];
    },
    sandik: src => {
      const r = root.MADEN.sandik(src),
        en = Math.max(r.hep, r.hic, r.secen, 1),
        s = v => Math.round(v) + ' altın';
      return [
        '500 dalışın ortalaması',
        satirlar(
          [
            ['Hiç açmayan', r.hic, s(r.hic)],
            ['Hep açan', r.hep, s(r.hep)],
            ['Seçerek açan', r.secen, s(r.secen), 1],
          ],
          en,
        ),
      ];
    },
    dongu: src => {
      const r = root.MADEN.dongu(src);
      return [
        'Bir oyuncunun 20 dalışı',
        `<div class="mdal" role="img" aria-label="Dalış başına alınan meşale">${r.ornek.map(([n]) => `<i class="${n ? 'al' : ''}">${n > 8 ? '9+' : n || ''}</i>`).join('')}</div><p>Sarı kutu o dönüşte alınan meşale sayısı. Aşağıdakiler 25 oyuncunun ortalaması.</p><ul><li>İlk meşale<b>${r.ilk > 20 ? 'alamayan var' : vir(r.ilk, 1) + '. dalış'}</b></li><li>20 dalışta alınan<b>${vir(r.alis, 1)}</b></li><li>En uzun bekleyiş<b>${vir(r.ara, 1)} dalış</b></li><li>Bir dönüşte en çok<b>${r.enCok > 8 ? '9+' : r.enCok}</b></li></ul>`,
      ];
    },
    duello: src => {
      const r = root.DUELLO.coz(src),
        y = x => '%' + Math.round(x * 100);
      return [
        '400 dövüşün sonucu',
        satirlar(
          [
            ['Hep saldıran', r.saldir.w, y(r.saldir.w) + ' kazandı'],
            ['Ezberden oynayanların en iyisi', r.kor, y(r.kor) + ' kazandı'],
            ['Niyete hep aynı cevabı veren', r.tepki, y(r.tepki) + ' kazandı'],
            ['İyi oyuncu', r.iyi.w, y(r.iyi.w) + ' kazandı', 1],
          ],
          1,
        ) +
          `<p>İyi oyuncunun hamleleri: saldırı ${y(r.iyi.pay[0])}, savunma ${y(r.iyi.pay[1])}, güç toplama ${y(r.iyi.pay[2])}. Dövüş ortalama ${vir(r.iyi.tur, 1)} tur.</p>`,
      ];
    },
  };
  function tablo(host, tur, getSrc) {
    const d = document.createElement('div');
    d.className = 'mtablo';
    host.appendChild(d);
    const yap = () => {
      try {
        const [b, h] = TABLO[tur](getSrc());
        d.innerHTML = `<h3>${b}</h3>${h}`;
      } catch (e) {
        d.innerHTML = `<p>${esc(hata(e))}</p>`;
      }
      d.insertAdjacentHTML('beforeend', '<button type="button" class="btn ghost" data-k="olc">Yeniden ölç</button>');
      d.querySelector('button').onclick = yap;
    };
    yap.el = d;
    return yap;
  }
  /* canvas: genişliğe uyar, yükseklik sabit */
  function tuval(host, H, etiket) {
    const f = document.createElement('div');
    f.className = 'mfig';
    f.innerHTML = `<canvas role="img" aria-label="${etiket}"></canvas>`;
    host.appendChild(f);
    const cv = f.firstChild,
      c = cv.getContext('2d'),
      a = { c, W: 340, H, ciz: null };
    const uy = () => {
      const r = Math.min(3, root.devicePixelRatio || 1);
      a.W = f.clientWidth || 340;
      cv.width = a.W * r;
      cv.height = H * r;
      cv.style.height = H + 'px';
      c.setTransform(r, 0, 0, r, 0, 0);
      c.imageSmoothingEnabled = false;
      if (a.ciz) a.ciz();
    };
    uy();
    const ro = new ResizeObserver(uy);
    ro.observe(f);
    a.kapat = () => ro.disconnect();
    return a;
  }

  /* ================= DERİN MADEN ================= */
  function visMaden(L, host, getSrc) {
    stil();
    const V = L.vis,
      PX = root.PX,
      S = 40,
      KAT = 80;
    host.innerHTML = `<dl class="mdurum"${V.dukkan ? ' style="grid-template-columns:auto 1fr auto auto"' : ''}></dl>`;
    const dl = host.firstChild,
      T = tuval(host, 250, 'Madenin kesiti');
    const say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let G = null,
      o = null,
      durum = 'ev',
      en = 0,
      dalisNo = 0,
      y = 0,
      x = 0,
      hy = 0,
      hx = 0,
      raf = 0,
      oto = 0,
      sallan = 0,
      acik = new Set(),
      sandiklar = new Set();
    const al = k => G.al(o, k),
      dip = () => G.sabit('FLOORS'),
      enCok = () => (V.dukkan ? al('torch_max') : G.sabit('TORCH'));
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const yer = d => (d === 0 ? T.W * 0.5 : d % 2 ? T.W * 0.3 : T.W * 0.7);
    function ciz() {
      const c = T.c,
        W = T.W,
        H = T.H;
      if (!o) return;
      const kam = hy - 130,
        Y = d => d * KAT + 40 - kam,
        mer = d => (d % 2 ? W * 0.82 : W * 0.18) - S / 2; /* mer(d): d. kata inen merdiven */
      c.fillStyle = '#2a2233';
      c.fillRect(0, 0, W, H);
      const g0 = Y(0);
      if (g0 > 0) PX.gok(c, W, g0, 'mavi', Math.max(0, g0 - 60), 60, 0, PX.koyu() ? '#33406e' : undefined);
      for (let d = Math.max(1, Math.floor(kam / KAT) - 1); d <= dip() && Y(d) - KAT < H; d++)
        for (let i = 0; i * S < W; i++)
          for (let j = 0; j < 2; j++)
            PX.ciz(c, 't', 122, i * S, Y(d - 1) + j * S, S + 0.5, S + 0.5, {
              carp: '#6b5566',
              ters: (i * 7 + j * 3 + d * 5) % 3 === 0,
            });
      for (let d = 0; d <= dip() && Y(d) < H; d++) {
        if (Y(d) < -S) continue;
        for (let i = 0; i * S < W; i++)
          (PX.zemin(c, d ? 'metal' : 'cim', i * S, Y(d), S / 2, true, true, true, true),
            PX.zemin(c, d ? 'metal' : 'cim', i * S + S / 2, Y(d), S / 2, true, true, true, true));
      }
      for (let d = 1; d <= dip() && Y(d - 1) < H; d++)
        for (let j = 0; j < 2; j++) PX.ciz(c, 't', 71, mer(d), Y(d - 1) + j * S, S, S);
      for (const d of sandiklar)
        PX.ciz(c, 'd', acik.has(d) ? 91 : 89, (d % 2 ? W * 0.55 : W * 0.38) - S / 2, Y(d) - S, S, S);
      const k = K.skinOf().renk.k,
        cx = hx,
        cy = hy + 40 - kam;
      PX.kahraman(c, k, cx, cy, k[0] === 'd' ? 32 : 44, {});
      /* karanlık: meşale azaldıkça ışık daralır */
      if (hy > 4) {
        const oran = Math.max(0, al('torch') / Math.max(1, enCok())),
          r = al('torch') <= 0 ? 24 : 50 + 170 * oran,
          koyu = Math.min(1, hy / KAT) * (al('torch') <= 0 ? 0.97 : 0.88),
          q = c.createRadialGradient(cx, cy - 18, r * 0.35, cx, cy - 18, r);
        q.addColorStop(0, 'rgba(12,8,22,0)');
        q.addColorStop(1, `rgba(12,8,22,${koyu})`);
        c.fillStyle = q;
        c.fillRect(0, 0, W, H);
      }
    }
    T.ciz = ciz;
    const git = () => {
      cancelAnimationFrame(raf);
      y = al('depth') * KAT;
      x = yer(al('depth'));
      const ad = () => {
        if (!host.isConnected) return;
        hy += (y - hy) * 0.18;
        hx += (x - hx) * 0.18;
        if ((K.calm && K.calm()) || Math.abs(y - hy) + Math.abs(x - hx) < 0.6) {
          hy = y;
          hx = x;
          ciz();
          return;
        }
        ciz();
        raf = requestAnimationFrame(ad);
      };
      ad();
    };
    const dugme = (k, t, cls, kapali) =>
      `<button type="button" class="btn ${cls || ''}" data-k="${k}" ${kapali ? 'disabled' : ''}>${t}</button>`;
    function goster() {
      const t = al('torch'),
        m = Math.max(1, enCok());
      dl.innerHTML = `<div><dt>Kat</dt><dd>${al('depth')}</dd></div><div><dt>Meşale ${t}</dt><dd class="misik ${t <= G.sabit('MAX_BURN') ? 'az' : ''}"><i style="width:${Math.max(0, Math.min(100, (t / m) * 100))}%"></i></dd></div><div><dt>Torba</dt><dd>${al('bag')}</dd></div>${V.dukkan ? `<div><dt>Kasa</dt><dd>${Math.floor(al('gold'))}</dd></div>` : ''}`;
      let h = '';
      if (oto) h = dugme('dur', 'Durdur', 'ghost');
      else if (durum === 'ic')
        h =
          dugme('in', 'Bir kat in', '', al('depth') >= dip()) +
          (V.sandik && al('chest') ? dugme('ac', 'Sandığı aç', '') : '') +
          dugme('don', 'Eve dön', 'ghost', !al('depth'));
      else
        h =
          dugme('yeni', durum === 'ev' && !dalisNo ? 'Madene in' : 'Yeni dalış', '') +
          (V.dukkan ? dugme('al', 'Meşale al, ' + Math.ceil(GD.num(G.cal(o, 'price'))) + ' altın', '') : '');
      if (V.oto && !oto && durum !== 'ic') h += dugme('oto', 'Kodum oynasın', 'ghost');
      pad.innerHTML = h;
    }
    const guvenli = f => {
      try {
        f();
      } catch (e) {
        clearInterval(oto);
        oto = 0;
        soz(hata(e), 1);
        pad.innerHTML = dugme('kur', 'Yeniden dene', '');
      }
    };
    function kur() {
      clearInterval(oto);
      oto = 0;
      G = root.MADEN.oyun(getSrc());
      G.tohum(1 + Math.floor(Math.random() * 1e9));
      o = G.yeni();
      durum = 'ev';
      acik = new Set();
      sandiklar = new Set();
      enCok();
      hy = 0;
      hx = yer(0);
      git();
      goster();
    }
    function basla() {
      if (!V.dukkan) kur();
      acik = new Set();
      sandiklar = new Set();
      dalisNo++;
      durum = 'ic';
      in_();
    }
    function in_() {
      const t = al('torch');
      G.cal(o, 'dig');
      const y2 = t - al('torch');
      git();
      if (al('torch') <= 0) {
        bitti(false);
        return;
      }
      if (V.sandik && al('chest')) sandiklar.add(al('depth'));
      K.snd('zipla');
      soz(
        al('depth') >= dip()
          ? 'Madenin dibi burası. Torbanı eve götür.'
          : 'Bu kat ' +
              y2 +
              ' ışık yaktı. Sonraki ' +
              (al('depth') + 1) * G.sabit('GOLD') +
              ' altın verir, 1 ile ' +
              G.sabit('MAX_BURN') +
              ' arası ışık yakar.' +
              (V.sandik && al('chest')
                ? ' Burada bir sandık var: ' + G.sabit('CHEST_GOLD') + ' altın, ' + G.sabit('CHEST_TORCH') + ' ışık.'
                : ''),
      );
      goster();
    }
    function bitti(sag) {
      clearInterval(oto);
      oto = 0;
      durum = 'son';
      const b = al('bag');
      if (sag) {
        K.snd('para');
        const rekor = b > en;
        en = Math.max(en, b);
        soz(
          b +
            ' altınla eve döndün.' +
            (rekor && dalisNo > 1 ? ' Bu en iyisi.' : dalisNo > 1 ? ' En iyin ' + en + '.' : ''),
        );
      } else {
        K.snd('vur');
        soz('Meşale ' + al('depth') + '. katta söndü. Torbadaki altın orada kaldı.', 1);
      }
      if (V.dukkan) G.cal(o, 'go_home');
      if (sag) {
        if (!V.dukkan) {
          y = 0;
          const d = al('depth');
          G.koy(o, 'depth', 0);
          git();
          G.koy(o, 'depth', d);
        } else git();
      }
      goster();
    }
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      guvenli(() => {
        if (k === 'yeni') {
          if (V.dukkan) git();
          basla();
        } else if (k === 'in') in_();
        else if (k === 'don') bitti(true);
        else if (k === 'kur') {
          kur();
          soz(ILK);
        } else if (k === 'ac') {
          const g = al('bag'),
            t = al('torch'),
            d = al('depth');
          G.cal(o, 'open_chest');
          if (al('torch') <= 0) {
            acik.add(d);
            git();
            bitti(false);
            return;
          }
          if (al('bag') === g && al('torch') === t) {
            soz('Sandık açılmadı. open_chest() fonksiyonun bir şey değiştirmiyor.', 1);
            return;
          }
          acik.add(d);
          K.snd('para');
          soz('Sandıktan ' + (al('bag') - g) + ' altın çıktı, ' + (t - al('torch')) + ' ışık gitti.');
          git();
          goster();
        } else if (k === 'al') {
          const t = al('torch_max'),
            g = al('gold'),
            f = GD.num(G.cal(o, 'price'));
          G.cal(o, 'buy_torch');
          if (al('torch_max') > t) {
            K.snd('ok', 3);
            soz('Yeni meşale: ' + al('torch_max') + ' ışık. Artık daha derine inebilirsin.');
          } else
            soz(
              g >= f
                ? 'Paran yetiyor ama buy_torch() fonksiyonun bir şey yapmıyor.'
                : 'Kasada ' + Math.floor(g) + ' altın var, ' + Math.ceil(f - g) + ' altın daha lazım.',
              1,
            );
          goster();
        } else if (k === 'dur') {
          clearInterval(oto);
          oto = 0;
          goster();
        } else if (k === 'oto') {
          kur();
          dalisNo++;
          durum = 'ic';
          const adim = () =>
            guvenli(() => {
              if (!host.isConnected) {
                clearInterval(oto);
                return;
              }
              if (al('depth') < dip() && GD.truthy(G.cal(o, 'wants_to_dig'))) in_();
              else bitti(true);
            });
          oto = setInterval(adim, 520);
          goster();
        }
      });
    };
    const ILK = V.dukkan
      ? 'In, altın getir, dükkândan meşale al. Bakalım kaç dalış sonra sıkılacaksın.'
      : V.sandik
        ? 'Bazı katlarda sandık çıkar.'
        : 'Meşale sönerse torbadaki altın orada kalır.';
    guvenli(() => {
      kur();
      soz(ILK);
    });
    /* sürgüler koda yazar */
    const AY = V.ayar || [],
      sr = document.createElement('div');
    let zt = 0;
    const surgu = () =>
      sr.querySelectorAll('input').forEach((g, i) => {
        let v = null;
        try {
          v = root.MADEN.oyun(getSrc()).sabit(AY[i].ad);
        } catch (e) {
          /* kod bozuk, sürgü bekler */
        }
        g.disabled = v === null;
        if (v !== null) {
          g.max = Math.max(AY[i].max, v);
          g.value = v;
        }
        g.previousElementSibling.textContent = v === null ? 'kodunda yok' : v;
      });
    if (AY.length) {
      sr.className = 'sayar';
      sr.innerHTML = AY.map(
        (a, i) =>
          `<label><span>${a.etiket}</span><output></output><input type="range" aria-label="${a.etiket}" data-i="${i}" min="${a.min}" max="${a.max}" step="${a.adim}"></label>`,
      ).join('');
      host.appendChild(sr);
      surgu();
      sr.oninput = e => {
        const g = e.target;
        g.previousElementSibling.textContent = g.value;
        clearTimeout(zt);
        zt = setTimeout(() => {
          if (!host.isConnected) return;
          V.yaz({ [AY[+g.dataset.i].ad]: +g.value });
          guvenli(() => {
            kur();
            soz('Sayı koduna yazıldı, maden yeniden kuruldu.');
          });
          olc();
        }, 180);
      };
    }
    const tab = tablo(host, V.tablo, getSrc),
      ab =
        V.ab && V.defter
          ? abKur(
              host,
              V,
              getSrc,
              () => {
                surgu();
                guvenli(() => {
                  kur();
                  soz(ILK);
                });
                olc();
              },
              () => tab.el,
            )
          : null;
    const olc = () => {
      if (!ab || ab()) tab();
    };
    olc();
    PX.hazir(ciz);
    return {
      stop: () => {
        clearInterval(oto);
        clearTimeout(zt);
        cancelAnimationFrame(raf);
        T.kapat();
      },
      onRun: () => {
        surgu();
        guvenli(() => {
          kur();
          soz(ILK);
        });
        olc();
      },
    };
  }

  /* ================= DÜELLO ================= */
  const NIYET = { hit: 'Vuracak', guard: 'Korunacak', rest: 'Soluklanacak' };
  function visDuello(L, host, getSrc) {
    stil();
    const PX = root.PX,
      B = L.boss;
    host.innerHTML = '<dl class="mdurum"></dl>';
    const dl = host.firstChild,
      T = tuval(host, 190, 'Dövüş'),
      say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let G = null,
      o = null,
      tur = 0,
      bit = 0,
      ben = 0,
      sen = 0,
      raf = 0,
      ilk = [1, 1];
    const al = k => G.al(o, k),
      var_ = k => o.f.has(k) && GD.truthy(o.f.get(k)),
      niyet = () => G.rt.str(o.f.get('intent')),
      zar = () => G.koy(o, 'intent', root.DUELLO.NIYET[Math.floor(Math.random() * 3)]);
    const ciz = () => {
      const c = T.c,
        W = T.W,
        H = T.H,
        gy = H - 36;
      PX.gok(c, W, H, 'yesil', gy - 70, 70, 0, PX.koyu() ? '#3a4478' : undefined);
      for (let x = 0; x < W; x += 36)
        PX.zemin(c, 'metal', x, gy, 36, false, true, true, true, PX.koyu() ? { carp: PX.KARO } : undefined);
      if (!o) return;
      const k = K.skinOf().renk.k,
        hx = W * 0.24 + ben * 26,
        dx = W * 0.74 - sen * 26;
      PX.kahraman(c, k, hx, gy, k[0] === 'd' ? 52 : 72, {});
      if (var_('shield')) PX.ciz(c, 'd', 102, hx + 18, gy - 40, 34, 34);
      if (var_('power')) PX.ciz(c, 'd', 105, hx - 46, gy - 58, 40, 40);
      if (al('enemy_hp') > 0) {
        PX.ciz(c, 'd', 109, dx - 48, gy - 94, 96, 96, { renk: B.renk });
        if (!bit && niyet() === 'guard') PX.ciz(c, 'd', 101, dx - 66, gy - 46, 38, 38);
      }
    };
    T.ciz = ciz;
    const vur = kim => {
      cancelAnimationFrame(raf);
      const t0 = performance.now(),
        f = t => {
          const p = Math.min(1, (t - t0) / 240),
            v = K.calm && K.calm() ? 0 : Math.sin(p * Math.PI);
          ben = kim & 1 ? v : 0;
          sen = kim & 2 ? v : 0;
          ciz();
          if (p < 1 && host.isConnected) raf = requestAnimationFrame(f);
        };
      raf = requestAnimationFrame(f);
    };
    const goster = () => {
      dl.innerHTML = [
        ['Sen', 'hp', 0],
        [bit ? B.ad : B.ad + ': ' + (NIYET[niyet()] || niyet()), 'enemy_hp', 1],
      ]
        .map(
          ([a, k, i]) =>
            `<div style="grid-column:1/-1"><dt>${a}</dt><dd style="display:flex;gap:10px;align-items:center">${Math.max(0, al(k))}<span class="misik ${i ? 'az' : ''}" style="flex:1;margin:0"><i style="width:${Math.max(0, Math.min(100, (al(k) / ilk[i]) * 100))}%"></i></span></dd></div>`,
        )
        .join('');
      pad.innerHTML = bit
        ? '<button type="button" class="btn" data-k="yeni">Yeni dövüş</button>'
        : [
            ['attack', 'Saldır'],
            ['block', 'Savun'],
            ['charge', 'Güç topla'],
          ]
            .map(([k, t]) => `<button type="button" class="btn" data-k="${k}">${t}</button>`)
            .join('');
      ciz();
    };
    const guvenli = f => {
      try {
        f();
      } catch (e) {
        say.textContent = hata(e);
        pad.innerHTML = '<button type="button" class="btn" data-k="yeni">Yeniden dene</button>';
      }
    };
    const kur = () => {
      G = root.MADEN.oyun(getSrc());
      o = G.yeni();
      ilk = [Math.max(1, al('hp')), Math.max(1, al('enemy_hp'))];
      tur = bit = 0;
      zar();
      say.textContent = "Dev'in ne yapacağı yukarıda yazıyor. Hamleni ona göre seç.";
      goster();
    };
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      guvenli(() => {
        if (k === 'yeni') return kur();
        const e0 = al('enemy_hp'),
          h0 = al('hp'),
          n = niyet();
        G.cal(o, k);
        tur++;
        const v = e0 - al('enemy_hp');
        let s = k === 'attack' ? v + ' hasar verdin.' : k === 'block' ? 'Kalkanını kaldırdın.' : 'Güç topladın.';
        if (al('enemy_hp') <= 0) {
          bit = 1;
          s += ' ' + tur + ' turda kazandın.';
          K.snd('win');
          vur(1);
        } else {
          G.cal(o, 'enemy_turn');
          const y = h0 - al('hp');
          s += y > 0 ? ' Dev ' + y + ' hasar verdi.' : n === 'hit' ? ' Dev vurdu ama işlemedi.' : '';
          K.snd(y > 0 ? 'vur' : 'tik');
          vur((k === 'attack' ? 1 : 0) | (n === 'hit' ? 2 : 0));
          if (al('hp') <= 0) {
            bit = 1;
            s += ' ' + tur + '. turda yenildin.';
          } else zar();
        }
        say.textContent = s;
        goster();
      });
    };
    guvenli(kur);
    const olc = tablo(host, 'duello', getSrc);
    olc();
    PX.hazir(ciz);
    return {
      stop: () => {
        cancelAnimationFrame(raf);
        T.kapat();
      },
      onRun: () => {
        guvenli(kur);
        olc();
      },
    };
  }
  /* görev bitince: fikir kimin, nereden okunur */
  const fikirHtml = L =>
    `<h3>Ne öğrendin</h3><div class="prose">${L.tasarim.fikir}<p>Okumak istersen:</p><ul>${L.tasarim.kaynak.map(([a, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(a)}</a></li>`).join('')}</ul></div>`;
  root.MadenSahne = { visMaden, visDuello, fikirHtml, TABLO, tablo, tuval, satirlar, stil, hata, vir };
})(window);

;
/* chance_view.js — "Riskli sandık" sahnesi: sandığı aç, deneme başına ortalamanın yerine oturmasını izle. Sayılar ve expected() öğrencinin kodundan. */
(function (root) {
  'use strict';
  const S = root.SANS,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    GD = root.GD,
    v1 = x => M.vir(Math.round(x * 10) / 10 || 0),
    EN = 400;
  function visSans(L, host, getSrc) {
    M.stil();
    const T = M.tuval(host, 230, 'Üstte iki sandık, altta riskli sandığın deneme başına ortalaması'),
      say = document.createElement('p'),
      pad = document.createElement('div');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    pad.className = 'pad';
    pad.innerHTML =
      '<button type="button" class="btn">Riskliyi aç</button><button type="button" class="btn">100 kez aç</button><button type="button" class="btn ghost">Baştan</button>';
    host.append(say, pad);
    let s = null,
      bek = null,
      iz = [],
      top = 0,
      son = null,
      err = '';
    const oku = () => {
      err = '';
      bek = null;
      try {
        const src = getSrc(),
          G = root.MADEN.oyun(src),
          f = x => new GD.F(x);
        s = S.sabitler(src);
        const r = G.cal(G.yeni(), 'expected', [f(s.chance), f(s.win), f(s.lose)]);
        bek = r === null || r === undefined ? null : GD.num(r);
        if (!Number.isFinite(bek)) bek = null;
      } catch (e) {
        s = null;
        err = M.hata(e);
      }
    };
    const yaz = () => {
      say.className = 'msoz' + (err ? ' no' : '');
      say.textContent =
        err ||
        (iz.length
          ? iz.length +
            ' deneme. Son sandık ' +
            (son > 0 ? '+' : '') +
            v1(son) +
            ' altın. Deneme başına ' +
            v1(iz[iz.length - 1]) +
            ' altın.'
          : 'Riskli sandık %' +
            v1(s.chance * 100) +
            ' ihtimalle ' +
            v1(s.win) +
            ' altın veriyor, tutmazsa ' +
            v1(Math.abs(s.lose)) +
            (s.lose < 0 ? ' altın alıyor.' : ' altın veriyor.') +
            ' Birkaç kez aç.');
    };
    function ciz() {
      const c = T.c,
        W = T.W,
        ko = PX.koyu(),
        yz = ko ? '#eef0ff' : '#2b2118',
        Y = 78,
        H = 230 - Y - 12;
      c.fillStyle = ko ? '#171a2b' : '#fffaf0';
      c.fillRect(0, 0, W, 230);
      c.fillStyle = ko ? '#24304a' : '#e9dfc8';
      c.fillRect(0, 0, W, Y - 10);
      if (!s) return;
      const o = ko ? { carp: PX.KARO } : undefined,
        f = '15px ' + getComputedStyle(host).fontFamily;
      c.font = '600 ' + f;
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      PX.ciz(c, 'd', 89, 12, 16, 36, 36, o);
      PX.ciz(c, 'd', son > 0 ? 91 : son === null ? 89 : 92, W / 2 + 6, 16, 36, 36, o);
      c.fillStyle = yz;
      c.fillText('Sağlam', 56, 24);
      c.fillText(v1(s.safe) + ' altın', 56, 44);
      c.fillText('Riskli', W / 2 + 50, 24);
      c.fillText(son === null ? '?' : (son > 0 ? '+' : '') + v1(son), W / 2 + 50, 44);
      const de = [s.safe, 0, bek === null ? 0 : bek, ...iz.slice(4)],
        ust = Math.max(...de) + 12,
        alt = Math.min(...de) - 12,
        y = v => Y + H - ((Math.max(alt, Math.min(ust, v)) - alt) / (ust - alt)) * H;
      const cizgi = (v, r, ad, sag) => {
        c.strokeStyle = r;
        c.lineWidth = 2;
        c.setLineDash([6, 4]);
        c.beginPath();
        c.moveTo(0, y(v));
        c.lineTo(W, y(v));
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = r;
        c.font = '600 ' + f;
        c.textAlign = sag ? 'right' : 'left';
        c.fillText(ad, sag ? W - 8 : 8, y(v) - 11 < Y ? y(v) + 12 : y(v) - 11);
      };
      cizgi(s.safe, ko ? '#7fd6c4' : '#1f7a6d', 'sağlam ' + v1(s.safe));
      if (bek !== null) cizgi(bek, ko ? '#ffb27a' : '#b4501a', 'expected() ' + v1(bek), true);
      if (iz.length) {
        const n = Math.max(20, iz.length);
        c.strokeStyle = yz;
        c.lineWidth = 2.5;
        c.beginPath();
        iz.forEach((v, i) => {
          const x = ((i + 1) / n) * W;
          i ? c.lineTo(x, y(v)) : c.moveTo(x, y(v));
        });
        c.stroke();
      }
    }
    T.ciz = ciz;
    const ac = n => {
      if (!s) return;
      for (let i = 0; i < n && iz.length < EN; i++) {
        son = Math.random() < s.chance ? s.win : s.lose;
        top += son;
        iz.push(top / (iz.length + 1));
      }
      K.snd(n > 1 ? 'tik' : son > 0 ? 'para' : 'no');
      yaz();
      if (iz.length >= EN) say.textContent += ' Ortalama artık pek oynamıyor.';
      ciz();
    };
    const bas = () => {
        iz = [];
        top = 0;
        son = null;
        oku();
        yaz();
        ciz();
      },
      [b1, b2, b3] = pad.children;
    b1.onclick = () => ac(1);
    b2.onclick = () => ac(100);
    b3.onclick = bas;
    bas();
    return { stop: () => {}, onRun: bas };
  }
  root.visSans = visSans;
})(window);

;
/* arena_view.js — "Sıkıcı arena" sahnesi: parmağı sürükleyerek yürünen 60 saniyelik tur, botları izleme ve puan tablosu.
   Oyunun hesabı arena.js'te, puan kuralı öğrencinin kodunda. */
(function (root) {
  'use strict';
  const A = root.ARENA,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX;
  const AD = { duran: 'Duran, telefonu masada', daire: 'Daire çizen', dalan: 'Dalan', iyi: 'İyi oyuncu' };
  M.TABLO.arena = src => {
    const r = A.botlar(src),
      en = Math.max(1, ...Object.values(r).map(x => x.puan));
    return [
      '12 turun ortalaması',
      M.satirlar(
        ['duran', 'daire', 'dalan', 'iyi'].map(k => [AD[k], r[k].puan, Math.round(r[k].puan) + ' puan', k === 'iyi']),
        en,
      ) +
        `<p>Dalan bir turda ${Math.round(r.dalan.vuruldu)} kez vuruluyor, iyi oyuncu ${Math.max(1, Math.round(r.iyi.vuruldu))}.</p>`,
    ];
  };
  function visArena(L, host, getSrc) {
    M.stil();
    host.innerHTML = '<dl class="mdurum"></dl>';
    const dl = host.firstChild,
      T = M.tuval(host, 300, 'Arena. Yürümek için parmağını sürükle.'),
      cv = T.c.canvas;
    cv.style.touchAction = 'none';
    const say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let s = null,
      bot = '',
      raf = 0,
      once = 0,
      birikim = 0,
      ef = [],
      yon = null,
      dokundu = false,
      bitti = true,
      son = 0;
    const tus = new Set();
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const guvenli = f => {
      try {
        return f();
      } catch (e) {
        dur();
        s = null;
        soz(M.hata(e), 1);
        goster();
        return null;
      }
    };
    const dur = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      bitti = true;
    };
    function durum() {
      dl.innerHTML = `<div><dt>Puan</dt><dd>${s ? Math.round(A.puan(s)) : 0}</dd></div><div><dt>Süre</dt><dd class="misik"><i style="width:${s ? Math.max(0, 100 - (s.t / A.SURE) * 100) : 100}%"></i></dd></div><div><dt>Vuruldun</dt><dd>${s ? s.vuruldu : 0}</dd></div>`;
      if (bot) dl.lastChild.firstChild.textContent = 'Vuruldu';
    }
    function goster() {
      durum();
      pad.innerHTML = bitti
        ? '<button type="button" class="btn" data-k="ben">' +
          (son ? 'Yeni tur' : 'Oyna') +
          '</button>' +
          ['duran', 'dalan', 'iyi']
            .map(
              (k, i) =>
                `<button type="button" class="btn ghost" data-k="${k}">${['Duranı izle', 'Dalanı izle', 'İyi oyuncuyu izle'][i]}</button>`,
            )
            .join('')
        : '<button type="button" class="btn ghost" data-k="dur">Bitir</button>';
      ciz();
    }
    function ciz() {
      const c = T.c,
        W = T.W,
        H = T.H,
        o = Math.min(W / A.W, H / A.H),
        kx = (W - A.W * o) / 2,
        ky = (H - A.H * o) / 2,
        ko = PX.koyu();
      c.fillStyle = ko ? '#3a3247' : '#d9a066';
      c.fillRect(0, 0, W, H);
      for (let y = 0; y * 32 < H; y++)
        for (let x = 0; x * 32 < W; x++)
          PX.ciz(
            c,
            'd',
            (x * 7 + y * 5) % 11 === 0 ? 49 : 48,
            x * 32,
            y * 32,
            32.5,
            32.5,
            ko ? { carp: '#6f6a92' } : undefined,
          );
      if (!s) return;
      c.save();
      c.translate(kx, ky);
      c.scale(o, o);
      c.strokeStyle = ko ? 'rgba(255,255,255,.16)' : 'rgba(70,35,10,.2)';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(s.x, s.y, A.MENZIL, 0, 7);
      c.stroke();
      for (const e of s.d.slice().sort((a, b) => a.y - b.y))
        PX.ciz(c, 'd', e.h > 60 ? 121 : 108, e.x - 14, e.y - 16, 28, 28, { ters: e.x > s.x, beyaz: e.pat > 0 });
      for (const f of ef)
        if (f.t === 'ates') {
          c.strokeStyle = `rgba(255,255,255,${f.k / 0.12})`;
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(s.x, s.y);
          c.lineTo(f.x, f.y);
          c.stroke();
        }
      const k = K.skinOf().renk.k;
      if (s.koru <= 0 || Math.floor(s.t * 12) % 2) PX.kahraman(c, k, s.x, s.y + 15, k[0] === 'd' ? 30 : 38, {});
      c.textAlign = 'center';
      c.font = '700 15px Rubik, sans-serif';
      for (const f of ef)
        if (f.t === 'puan') {
          c.fillStyle = ko ? `rgba(255,225,120,${Math.min(1, f.k * 3)})` : `rgba(74,32,8,${Math.min(1, f.k * 3)})`;
          c.fillText(f.y2, f.x, f.y - 14 - (0.7 - f.k) * 26);
        }
      c.restore();
      if (yon) {
        c.strokeStyle = ko ? 'rgba(255,255,255,.4)' : 'rgba(50,25,10,.35)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(yon.x0, yon.y0, 30, 0, 7);
        c.stroke();
        c.fillStyle = c.strokeStyle;
        const m = Math.hypot(yon.x - yon.x0, yon.y - yon.y0) || 1,
          q = Math.min(30, m) / m;
        c.beginPath();
        c.arc(yon.x0 + (yon.x - yon.x0) * q, yon.y0 + (yon.y - yon.y0) * q, 12, 0, 7);
        c.fill();
      }
    }
    const olay = (ad, v) => {
      if (ad === 'ates') {
        ef.push({ t: 'ates', x: v.x, y: v.y, k: 0.12 });
        v.pat = 0.08;
      } else if (ad === 'oldu') {
        ef.push({ t: 'puan', x: v.x, y: v.y, y2: (v.p > 0 ? '+' : '') + Math.round(v.p), k: 0.7 });
        K.snd(v.p > 10 ? 'para' : 'tik');
      } else K.snd('vur');
    };
    function basla(k) {
      dur();
      bot = k;
      ef = [];
      yon = null;
      dokundu = false;
      once = 0;
      birikim = 0;
      if (
        !guvenli(() => {
          s = A.yeni(getSrc(), 1 + Math.floor(Math.random() * 1e9), olay);
          return s;
        })
      )
        return;
      bitti = false;
      soz(
        bot
          ? 'İzle. Bu oyuncu senin kurallarınla oynuyor.'
          : 'Parmağını sürükle, karakter o yöne yürür. Ateş etmek senin işin değil.',
      );
      goster();
      raf = requestAnimationFrame(kare);
    }
    function kare(t) {
      if (!host.isConnected) {
        dur();
        return;
      }
      const gec = once ? Math.min(0.1, (t - once) / 1000) : 0;
      once = t;
      birikim += gec;
      for (const f of ef) f.k -= gec;
      ef = ef.filter(f => f.k > 0);
      for (const e of s.d) if (e.pat > 0) e.pat -= gec;
      const tamam = guvenli(() => {
        while (birikim >= 1 / 40 && s.t < A.SURE) {
          birikim -= 1 / 40;
          let d = [0, 0];
          if (bot) d = (bot === 'iyi' ? A.IYI[1] : A.BOT[bot])(s);
          else if (yon) {
            const a = (yon.x - yon.x0) / 30,
              b = (yon.y - yon.y0) / 30;
            d = Math.hypot(a, b) < 0.25 ? [0, 0] : [a, b];
          } else
            d = [
              (tus.has('ArrowRight') || tus.has('d')) - (tus.has('ArrowLeft') || tus.has('a')),
              (tus.has('ArrowDown') || tus.has('s')) - (tus.has('ArrowUp') || tus.has('w')),
            ];
          if (d[0] || d[1]) dokundu = true;
          A.adim(s, d[0], d[1], 1 / 40);
        }
        return true;
      });
      if (!tamam) return;
      if (s.t >= A.SURE) {
        bit();
        return;
      }
      durum();
      ciz();
      raf = requestAnimationFrame(kare);
    }
    function bit() {
      dur();
      yon = null;
      const p = Math.round(A.puan(s));
      if (!bot) son = p;
      K.snd('win');
      soz(
        bot
          ? AD[bot] + ': ' + p + ' puan.' + (son ? ' Sen son turunda ' + son + ' almıştın.' : '')
          : !dokundu
            ? 'Hiç kıpırdamadın ve ' + p + ' puan aldın. Bu oyunun sana ihtiyacı var mı?'
            : p + ' puan, ' + s.vuruldu + ' kez vuruldun. Şimdi bir tur hiç dokunmadan bitir.',
      );
      goster();
    }
    const yer = e => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    cv.onpointerdown = e => {
      if (bitti || bot) return;
      const [x, y] = yer(e);
      yon = { x0: x, y0: y, x, y };
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (h) {
        /* sahte olayda yakalama olmaz */
      }
      e.preventDefault();
    };
    cv.onpointermove = e => {
      if (yon) [yon.x, yon.y] = yer(e);
    };
    cv.onpointerup = cv.onpointercancel = () => {
      yon = null;
    };
    const tusla = e => {
      if (bitti || bot || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const t = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (!/^(Arrow|[wasd]$)/.test(t)) return;
      if (e.type !== 'keydown') {
        tus.delete(t);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      tus.add(t);
      e.preventDefault();
    };
    addEventListener('keydown', tusla);
    addEventListener('keyup', tusla);
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      if (k === 'dur') {
        dur();
        yon = null;
        soz('Turu yarıda bıraktın.');
        goster();
      } else basla(k === 'ben' ? '' : k);
    };
    T.ciz = ciz;
    const ILK = 'Bir tur 60 saniye. Önce oyna, sonra hiç dokunmadan bir tur daha dene.';
    soz(ILK);
    goster();
    PX.hazir(ciz);
    const olc = M.tablo(host, 'arena', getSrc);
    olc();
    return {
      stop: () => {
        dur();
        T.kapat();
        removeEventListener('keydown', tusla);
        removeEventListener('keyup', tusla);
      },
      onRun: () => {
        if (!bitti) {
          dur();
          yon = null;
          soz('Kodun değişti, tur durdu. Yeni kurallarla başla.');
          goster();
        }
        olc();
      },
    };
  }
  root.visArena = visArena;
})(window);

;
/* colony_view.js — "Küçük koloni" sahnesi: evler, tarla ve orman. Oyuncu her gün çiftçi sayısını seçer, ev kurar, günü bitirir.
   Hesap colony.js'te, kurallar öğrencinin kodunda.   L.vis: { kind:'koloni', tablo:'on5'|'kitlik'|'iki'|'dort', ayar } */
(function (root) {
  'use strict';
  const KO = root.KOLONI,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    GD = root.GD,
    GUN = 30;
  const yz = x => '%' + Math.round(x * 100),
    kutu = (l, f, ad) =>
      `<div class="mdal" role="img" aria-label="${ad}">${l.map(x => `<i class="${f(x) ? 'al' : ''}">${Math.round(x)}</i>`).join('')}</div>`;
  M.TABLO.on5 = src => {
    const r = KO.on5(src),
      ad = ['Herkes tarlada', 'Yarı yarıya', 'Herkes ormanda'];
    return [
      '15 gün sonra',
      '<ul>' +
        r
          .map(
            (x, i) =>
              `<li>${ad[i]}<b>${x.dustu ? x.gun + '. gün dağıldı' : x.kisi + ' kişi'}</b><small style="grid-column:1/-1;color:var(--muted);font-size:15px">${Math.round(x.yemek)} yemek, ${Math.round(x.odun)} odun, ${x.ev} ev</small></li>`,
          )
          .join('') +
        '</ul>',
    ];
  };
  M.TABLO.kitlik = src => {
    const a = KO.kitlik(src, 'tarla'),
      b = KO.kitlik(src, 'az');
    return [
      'Kıtlıktan sonraki 10 gün',
      `<p>Köyde 6 kişi var, ambar boş, dün herkes aç yattı. Kutular o gün aç kalanların sayısı.</p><p style="color:var(--ink)">Herkes tarlaya giderse</p>${kutu(a.ac, x => x > 0, 'Herkes tarlada: her gün aç kalan')}<p style="color:var(--ink)">Sadece 2 kişi giderse</p>${kutu(b.ac, x => x > 0, 'İki kişi tarlada: her gün aç kalan')}`,
    ];
  };
  M.TABLO.iki = src => {
    const r = KO.iki(src),
      en = Math.max(1, r[0].kisi, r[1].kisi);
    return [
      'Aynı oynayan iki komşu',
      ['Arkadaki, 4 kişiyle başladı', 'Öndeki, 8 kişiyle başladı']
        .map((ad, i) => {
          const g = [0, 10, 20, 30].map(n => r[i].iz[Math.min(n, r[i].iz.length - 1)]);
          return (
            M.satirlar([[ad, r[i].kisi, r[i].kisi + ' kişi', i]], en) +
            `<p>Başta ${g[0]}, 10. gün ${g[1]}, 20. gün ${g[2]}, 30. gün ${g[3]}.</p>`
          );
        })
        .join('') + `<p>Öndeki köy arkadakinin ${M.vir(r[1].kisi / Math.max(1, r[0].kisi), 1)} katı.</p>`,
    ];
  };
  M.TABLO.dort = src => {
    const r = KO.dort(src),
      ad = { yari: 'Ezberci', atilgan: 'Günü kurtaran', tedbirli: 'Tedbirli', bakan: 'Havaya bakan' };
    return [
      'Her reisin 60 köyü',
      M.satirlar(
        Object.keys(ad).map(k => [ad[k], r[k].sag, yz(r[k].sag) + ' ayakta', k === 'bakan']),
        1,
      ) +
        '<p>30. güne çıkan köylerin ortalaması:</p><ul>' +
        Object.keys(ad)
          .map(k => `<li>${ad[k]}<b>${r[k].sag ? M.vir(r[k].kisi, 0) + ' kişi' : 'çıkan yok'}</b></li>`)
          .join('') +
        '</ul>',
    ];
  };
  const CSS = `.kcif{display:flex;align-items:center;gap:12px;margin:0 0 12px;font:600 17px/1.3 var(--el)}.kcif span{flex:1}.kcif output{min-width:2ch;text-align:center;font:700 22px var(--el);font-variant-numeric:tabular-nums}.kcif button{display:grid;place-items:center;width:52px;min-height:48px;padding:0 0 4px;font-size:24px}.khava{margin:0 0 10px;font:550 16px/1.4 var(--el)}.kdur{grid-template-columns:repeat(4,auto)}`;
  function visKoloni(L, host, getSrc) {
    M.stil();
    if (!document.getElementById('kolonicss')) {
      const e = document.createElement('style');
      e.id = 'kolonicss';
      e.textContent = CSS;
      document.head.appendChild(e);
    }
    const V = L.vis;
    host.innerHTML = '<dl class="mdurum kdur"></dl><p class="khava"></p>';
    const dl = host.firstChild,
      hv = host.children[1];
    const T = M.tuval(host, 270, 'Köy: evler, tarla ve orman'),
      say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const cif = document.createElement('div');
    cif.className = 'kcif';
    host.appendChild(cif);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let s = null,
      f = 2,
      en = 0,
      raf = 0,
      yag = 0;
    const al = k => KO.al(s, k);
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const guvenli = g => {
      try {
        g();
      } catch (e) {
        s = null;
        soz(M.hata(e), 1);
        dl.innerHTML = hv.textContent = cif.innerHTML = '';
        pad.innerHTML = '<button type="button" class="btn" data-k="yeni">Yeniden dene</button>';
        ciz();
      }
    };
    const KISI = [84, 85, 86, 87, 88, 98, 99, 100, 112];
    function ciz() {
      const c = T.c,
        W = T.W,
        ko = PX.koyu(),
        kar = s && s.firtina(s.no),
        carp = kar ? '#7f8bb8' : ko ? PX.KARO : '',
        o = carp ? { carp } : undefined,
        B = 90;
      const zem = ['#9ad17b', '#dcae6c', '#5fae72'],
        koyu = ['#3f6b52', '#77583c', '#2c5a4a'],
        firt = ['#6f9a83', '#8f7f77', '#4c7f6d'];
      for (let i = 0; i < 3; i++) {
        c.fillStyle = (ko ? koyu : kar ? firt : zem)[i];
        c.fillRect(0, i * B, W, B);
      }
      if (!s) return;
      const p = Math.round(al('people')),
        e = Math.round(al('homes')),
        F = Math.max(0, Math.min(p, f)),
        kisi = (n, y, bas) => {
          const m = Math.min(n, 40),
            ad = Math.min(30, (W - 40) / Math.max(1, m - 1));
          for (let i = 0; i < m; i++) PX.ciz(c, 'd', KISI[(i + bas) % 9], 6 + i * ad, y + (i % 2) * 5, 28, 28, o);
        };
      const g = Math.min(e, 30),
        ea = Math.min(44, (W - 44) / Math.max(1, g - 1));
      for (let i = 0; i < g; i++) {
        const y = 8 + (i % 2) * 12;
        PX.ciz(c, 't', 47, 6 + i * ea, y, 32, 32, o);
        PX.ciz(c, 't', 150, 6 + i * ea, y + 30, 32, 32, o);
      }
      for (let x = 0; x * 30 < W; x++) PX.ciz(c, 'f', x < F * 2 ? 58 : 106, x * 30, B + 8, 30, 30, o);
      for (let x = 0; x * 30 < W; x++) PX.ciz(c, 't', 126, x * 30, 2 * B + (x % 2) * 6, 32, 32, o);
      kisi(F, B + 48, 0);
      kisi(p - F, 2 * B + 48, F);
      c.fillStyle = ko || kar ? '#fff' : '#2b2118';
      c.font = '700 15px Rubik, sans-serif';
      c.textAlign = 'right';
      for (const [t, y] of [
        [e + ' ev', B - 8],
        [F + ' çiftçi', 2 * B - 6],
        [p - F + ' oduncu', 3 * B - 6],
      ]) {
        const w = c.measureText(t).width;
        c.save();
        c.fillStyle = ko || kar ? 'rgba(20,18,34,.7)' : 'rgba(255,250,238,.85)';
        c.fillRect(W - w - 16, y - 16, w + 12, 22);
        c.restore();
        c.fillText(t, W - 10, y);
      }
      if (kar) {
        c.strokeStyle = 'rgba(225,235,255,.55)';
        c.lineWidth = 2;
        c.beginPath();
        for (let i = 0; i < 46; i++) {
          const x = (i * 71 + yag * 2) % (W + 30),
            y = (i * 47 + yag * 9) % 270;
          c.moveTo(x, y);
          c.lineTo(x - 5, y + 13);
        }
        c.stroke();
      }
    }
    T.ciz = ciz;
    const yagmur = () => {
      cancelAnimationFrame(raf);
      if (!s || !s.firtina(s.no) || (K.calm && K.calm())) return;
      const ad = () => {
        if (!host.isConnected || !s || !s.firtina(s.no)) return;
        yag++;
        ciz();
        raf = requestAnimationFrame(ad);
      };
      raf = requestAnimationFrame(ad);
    };
    function goster() {
      const p = al('people'),
        son = s.bitti || s.no > GUN;
      f = Math.max(0, Math.min(p, f));
      const fy = Math.ceil(KO.fiyat(s)),
        ha = /STORM_CHANCE/.test(getSrc());
      dl.innerHTML = [
        ['Gün', Math.min(s.no, GUN)],
        ['Kişi', Math.round(p)],
        ['Yemek', Math.floor(al('food'))],
        ['Odun', Math.floor(al('wood'))],
      ]
        .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
        .join('');
      hv.textContent = !ha
        ? ''
        : son
          ? ''
          : 'Bugün ' +
            (s.firtina(s.no) ? 'fırtına' : 'güneşli') +
            ', yarın ' +
            (s.firtina(s.no + 1) ? 'FIRTINA' : 'güneşli') +
            '.';
      hv.hidden = !hv.textContent;
      cif.innerHTML = son
        ? ''
        : `<span>Tarlaya giden</span><button type="button" class="btn ghost" data-k="az" aria-label="Bir çiftçi azalt" ${f <= 0 ? 'disabled' : ''}>−</button><output>${Math.round(f)}</output><button type="button" class="btn ghost" data-k="cok" aria-label="Bir çiftçi artır" ${f >= p ? 'disabled' : ''}>+</button>`;
      pad.innerHTML = son
        ? '<button type="button" class="btn" data-k="yeni">Yeni köy</button>'
        : `<button type="button" class="btn" data-k="gun">Günü bitir</button><button type="button" class="btn ghost" data-k="ev">Ev kur, ${fy} odun</button>`;
      ciz();
      yagmur();
    }
    const ILK = 'Kim tarlaya gidecek, sen seç. Kalanlar odun keser.';
    const kur = () => {
      s = KO.yeni(getSrc(), 1 + Math.floor(Math.random() * 1e9));
      f = Math.min(al('people'), al('farmers'));
      KO.fiyat(s);
      soz(ILK);
      goster();
    };
    function gun() {
      const p = al('people'),
        y = al('food'),
        h = s.hasat(s.no);
      KO.gun(s, f, false);
      const p2 = al('people'),
        ac = al('hungry'),
        d = p2 - p,
        fy = Math.round(al('food') - y);
      let t =
        ac > 0
          ? Math.round(ac) + ' kişi aç yattı.'
          : !h
            ? 'Fırtına tarlayı dövdü, ambardan yediniz.'
            : 'Herkes doydu, ' +
              (fy > 0
                ? 'ambara ' + fy + ' yemek girdi.'
                : fy < 0
                  ? 'ambardan ' + -fy + ' yemek gitti.'
                  : 'ambar aynı kaldı.');
      if (d < 0) t += ' ' + Math.round(-d) + ' kişi köyü terk etti.';
      else if (d > 0) t += ' Köye ' + Math.round(d) + ' kişi geldi.';
      if (s.bitti) {
        t += ' Köyde ' + Math.round(p2) + ' kişi kaldı, köy ' + (s.no - 1) + '. günde dağıldı.';
        K.snd('vur');
      } else if (s.no > GUN) {
        const n = Math.round(p2);
        t =
          '30 gün doldu. Köyünde ' +
          n +
          ' kişi yaşıyor.' +
          (en ? (n > en ? ' En kalabalık köyün bu.' : ' En kalabalığı ' + en + ' kişiydi.') : '');
        en = Math.max(en, n);
        K.snd('win');
      } else K.snd(ac > 0 ? 'vur' : d > 0 ? 'para' : 'tik');
      soz(t, ac > 0 || s.bitti);
      goster();
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]');
      if (!b || !(pad.contains(b) || cif.contains(b))) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      guvenli(() => {
        if (k === 'yeni') kur();
        else if (k === 'gun') gun();
        else if (k === 'az' || k === 'cok') {
          f += k === 'az' ? -1 : 1;
          K.snd('tik');
          goster();
          const y = cif.querySelector(`[data-k="${k}"]`);
          if (y && !y.disabled) y.focus({ preventScroll: true });
        } else if (k === 'ev') {
          const ev = al('homes'),
            w = al('wood'),
            fy = KO.fiyat(s);
          s.G.cal(s.o, 'build_home');
          if (al('homes') > ev) {
            K.snd('ok', 3);
            soz('Yeni ev hazır. İki kişilik yer açıldı.');
          } else
            soz(
              w >= fy
                ? 'Odunun yetiyor ama build_home() fonksiyonun bir şey yapmıyor.'
                : 'Ambarda ' + Math.floor(w) + ' odun var, ' + Math.ceil(fy - w) + ' odun daha lazım.',
              1,
            );
          goster();
        }
      });
    });
    guvenli(kur);
    const AY = V.ayar || [],
      sr = document.createElement('div');
    let zt = 0;
    const surgu = () =>
      sr.querySelectorAll('input').forEach((g, i) => {
        let v = null;
        try {
          v = root.MADEN.oyun(getSrc()).sabit(AY[i].ad);
        } catch (e) {
          /* kod bozuk, sürgü bekler */
        }
        g.disabled = v === null;
        if (v !== null) {
          g.max = Math.max(AY[i].max, v);
          g.value = v;
        }
        g.previousElementSibling.textContent = v === null ? 'kodunda yok' : String(v).replace('.', DIL.virgul);
      });
    if (AY.length) {
      sr.className = 'sayar';
      sr.innerHTML = AY.map(
        (a, i) =>
          `<label><span>${a.etiket}</span><output></output><input type="range" aria-label="${a.etiket}" data-i="${i}" min="${a.min}" max="${a.max}" step="${a.adim}"></label>`,
      ).join('');
      host.appendChild(sr);
      surgu();
      sr.oninput = e => {
        const g = e.target;
        g.previousElementSibling.textContent = g.value.replace('.', DIL.virgul);
        clearTimeout(zt);
        zt = setTimeout(() => {
          if (!host.isConnected) return;
          V.yaz({ [AY[+g.dataset.i].ad]: +g.value });
          guvenli(() => {
            kur();
            soz('Sayı koduna yazıldı, köy yeniden kuruldu.');
          });
          olc();
        }, 180);
      };
    }
    const olc = M.tablo(host, V.tablo, getSrc);
    olc();
    PX.hazir(ciz);
    return {
      stop: () => {
        cancelAnimationFrame(raf);
        clearTimeout(zt);
        T.kapat();
      },
      onRun: () => {
        surgu();
        guvenli(kur);
        olc();
      },
    };
  }
  root.visKoloni = visKoloni;
})(window);

;
/* changing_view.js — "Çantanın sözü" ve "Bir istek daha" için tıklanan çanta, "Devraldığın kod" için hayalet avı.
   Hesaplar changing_code.js'te. Sahne çantanın içine bakmaz, sadece öğrencinin fonksiyonlarına sorar. */
(function (root) {
  'use strict';
  const C = root.CANTA,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    GD = root.GD,
    N = v => GD.num(v),
    esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const SIM = { potion: 'd115', sword: 'd106', key: 't27', gem: 't67', shield: 'd102', hammer: 'd117' },
    HEP = Object.keys(SIM),
    buyuk = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
  const CSS = `.cgoz{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0 0 6px}.cgoz button{position:relative;aspect-ratio:1;display:grid;place-items:center;padding:0;border:2px solid var(--kenar);border-radius:14px;background:var(--soft);color:var(--ink);font:700 16px var(--el);touch-action:manipulation}.cgoz button:disabled{border-style:dashed;border-color:var(--line)}.cgoz button[aria-pressed=true]{border-color:var(--cb);box-shadow:0 0 0 2px var(--cb)}
.cgoz canvas{width:62%;height:62%}.cgoz b{position:absolute;right:7px;bottom:3px;font-variant-numeric:tabular-nums}.cust{display:flex;justify-content:space-between;gap:12px;margin:0 0 10px;font:600 17px/1.3 var(--el)}.cust span:last-child{color:var(--muted);font-weight:550}
.cyer{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:0 0 14px}.cyer button{aspect-ratio:1;min-height:46px;padding:0;display:grid;place-items:center;border:0;border-radius:12px;background:var(--soft);touch-action:manipulation}.cyer canvas{width:66%;height:66%}.cbas{margin:12px 0 6px;font:600 16px/1.3 var(--el)}
.ctut h3{margin:18px 0 4px}.csoz,.cavci{list-style:none;margin:0 0 8px;padding:0}.csoz li{display:grid;grid-template-columns:24px 1fr;gap:2px 8px;padding:7px 0;font:550 16px/1.35 var(--el)}.csoz li p,.cavci p{margin:0;font-size:15px;color:var(--muted)}.csoz li p{grid-column:2}.csoz i{font-style:normal;font-weight:700}
.cavci li{display:grid;grid-template-columns:52px 1fr;gap:0 12px;align-items:center;padding:10px 0;border-top:2px solid var(--line)}.cavci li:first-child{border-top:0}.cavci canvas{width:48px;height:48px;grid-row:span 2}.cavci li.tut canvas{opacity:.35;filter:grayscale(1)}.cavci b{font:650 17px/1.3 var(--el)}.cavci .kac b{color:var(--bad)}`;
  function stil() {
    M.stil();
    if (document.getElementById('cantacss')) return;
    const e = document.createElement('style');
    e.id = 'cantacss';
    e.textContent = CSS;
    document.head.appendChild(e);
  }

  /* ================= ÇANTA ================= */
  function visCanta(L, host, getSrc) {
    stil();
    host.innerHTML =
      '<div class="cust"><span></span><span></span></div><div class="cgoz"></div><p class="msoz" aria-live="polite"></p><div class="pad"></div><p class="cbas">Yerdeki eşyalar</p><div class="cyer"></div><div class="ctut"><h3>Çantanın sözleri</h3><ul class="csoz"></ul></div>';
    const [ust, goz, say, pad, , yer, tab] = host.children;
    let c = null,
      sec = null,
      tuccar = 'hammer';
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const guvenli = f => {
      try {
        f();
      } catch (e) {
        soz(M.hata(e), 1);
        goz.innerHTML = '';
        c = null;
        pad.innerHTML = '<button type="button" class="btn" data-k="yeni">Yeniden dene</button>';
      }
    };
    const sayi = e => C.say(c, e),
      var_ = f =>
        c.var_(f) && !new RegExp('^func[ \\t]+' + f + '\\b[^\\n]*\\n\\s*pass[ \\t]*(\\n|$)', 'm').test(getSrc());
    function goster() {
      const y = [];
      for (const e of HEP) for (let n = sayi(e); n > 0; n -= c.stack) y.push([e, Math.min(n, c.stack)]);
      if (sec && !sayi(sec)) sec = null;
      const d = C.dolu(c),
        bos = Math.max(0, c.goz - y.length);
      ust.children[0].textContent = 'Çanta: ' + d + '/' + c.goz + ' göz dolu';
      ust.children[1].textContent = c.o.f.has('gold') ? 'Kese: ' + Math.round(c.G.al(c.o, 'gold')) + ' altın' : '';
      goz.innerHTML =
        y
          .map(
            ([e, n]) =>
              `<button type="button" data-e="${e}" aria-pressed="${sec === e}" aria-label="${buyuk(C.AD[e])}, ${n} tane">${PX.simge(SIM[e])}${c.stack > 1 ? `<b>${n}</b>` : ''}</button>`,
          )
          .join('') + '<button type="button" disabled aria-label="Boş göz"></button>'.repeat(bos);
      const sd = c.var_('chest_count') ? HEP.map(e => [e, N(c.cal('chest_count', e))]).filter(x => x[1] > 0) : [];
      let h = '';
      if (sec)
        h =
          `<button type="button" class="btn ghost" data-k="remove">Bir tane at</button>` +
          (var_('store') ? '<button type="button" class="btn ghost" data-k="store">Hepsini sandığa koy</button>' : '') +
          (var_('sell') ? '<button type="button" class="btn ghost" data-k="sell">Sat</button>' : '') +
          (var_('trade')
            ? `<button type="button" class="btn ghost" data-k="trade">Ver, ${C.AD[tuccar]} al</button>`
            : '');
      h += sd
        .map(
          ([e, n]) =>
            `<button type="button" class="btn ghost" data-k="take" data-e="${e}">Sandıktan ${C.AD[e]} al (${n})</button>`,
        )
        .join('');
      pad.innerHTML = h;
      PX.simgeler(host);
    }
    const taban = () => {
      const u = tab.querySelector('ul');
      u.innerHTML = C.sozler(getSrc())
        .map(
          ([ad, r]) =>
            `<li><i aria-hidden="true" style="color:var(--${r === true ? 'ok' : 'bad'})">${r === true ? '✓' : '✗'}</i><span>${ad}${r === true ? '' : '<span class="sr">, tutulmuyor</span>'}</span>${r === true ? '' : `<p>${esc(r)}</p>`}</li>`,
        )
        .join('');
    };
    const kur = () => {
      c = C.yeni(getSrc());
      sec = null;
      soz('Yerdeki bir eşyaya dokun, çantana girsin. Çantadakine dokunursan ne yapacağını seçersin.');
      goster();
    };
    yer.innerHTML = HEP.map(
      e => `<button type="button" data-e="${e}" aria-label="${buyuk(C.AD[e])} topla">${PX.simge(SIM[e])}</button>`,
    ).join('');
    const olay = e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k,
        x = b.dataset.e;
      guvenli(() => {
        if (k === 'yeni' || !c) {
          kur();
          taban();
          return;
        }
        const ne = r => r !== null && GD.truthy(r),
          ad = C.AD[x || sec];
        if (yer.contains(b)) {
          const n = sayi(x),
            r = ne(c.cal('add', x)),
            y = sayi(x);
          if (y > n) {
            K.snd('para');
            soz(buyuk(ad) + ' çantada.' + (r ? '' : ' Ama add bunu söylemedi, true döndürmeliydi.'), !r);
          } else {
            K.snd('no');
            soz(
              r
                ? 'add "girdi" dedi ama çantada yok.'
                : C.dolu(c) >= c.goz
                  ? 'Çanta dolu, ' + ad + ' yerde kaldı.'
                  : buyuk(ad) + ' çantaya girmedi. add fonksiyonun bir şey yapmıyor.',
              1,
            );
          }
        } else if (goz.contains(b)) {
          sec = sec === x ? null : x;
          K.snd('tik');
        } else if (k === 'remove') {
          const n = sayi(sec);
          c.cal('remove', sec);
          if (sayi(sec) < n) {
            K.snd('tik');
            soz('Bir ' + ad + ' yere bırakıldı.');
          } else soz(buyuk(ad) + ' çıkmadı. remove fonksiyonun bir şey yapmıyor.', 1);
        } else if (k === 'store') {
          const n = sayi(sec);
          c.cal('store', sec);
          K.snd('ok', 3);
          soz(n + ' ' + ad + ' sandığa gitti.');
        } else if (k === 'take') {
          const n = sayi(x),
            s = N(c.cal('chest_count', x));
          c.cal('take', x);
          const y = sayi(x),
            z = N(c.cal('chest_count', x));
          if (y > n && z < s) {
            K.snd('para');
            soz(buyuk(ad) + ' sandıktan çantaya geçti.');
          } else if (y === n && z < s) {
            K.snd('no');
            soz(buyuk(ad) + ' sandıktan gitti ama çantaya girmedi. Kayboldu.', 1);
          } else soz(var_('take') ? 'Çanta dolu, ' + ad + ' sandıkta kaldı.' : 'take fonksiyonun bir şey yapmıyor.', 1);
        } else if (k === 'sell') {
          const g = c.G.al(c.o, 'gold'),
            n = sayi(sec);
          c.cal('sell', sec);
          const f = c.G.al(c.o, 'gold') - g;
          if (f > 0) {
            K.snd('para');
            soz(buyuk(ad) + ' ' + f + ' altına satıldı.');
          } else {
            K.snd('no');
            soz(sayi(sec) < n ? buyuk(ad) + ' gitti, altın gelmedi.' : 'Tüccar ' + ad + ' almıyor.', 1);
          }
        } else if (k === 'trade') {
          const al = tuccar,
            n = sayi(al),
            v = sayi(sec),
            ayni = al === sec,
            r = ne(c.cal('trade', sec, al));
          if (ayni ? r : sayi(al) > n) {
            K.snd('para');
            soz(buyuk(ad) + ' verdin, ' + C.AD[al] + ' aldın.');
            tuccar = HEP[(HEP.indexOf(al) + 1) % HEP.length];
          } else {
            K.snd('no');
            soz(
              sayi(sec) < v ? buyuk(ad) + ' gitti, yerine bir şey gelmedi.' : 'Alacağın eşyaya yer yok, takas olmadı.',
              1,
            );
          }
        }
        goster();
      });
    };
    host.addEventListener('click', olay);
    guvenli(() => {
      kur();
      taban();
    });
    return {
      stop: () => host.removeEventListener('click', olay),
      onRun: () =>
        guvenli(() => {
          kur();
          taban();
        }),
    };
  }

  /* ================= HAYALET AVI ================= */
  const RES = ['c4', 'd108', 'd121', 'd121', 'd121', 'd121'],
    SON = {
      gecti: 'Testin geçirdi, doğrusu bu.',
      yanlis: 'Testin buna da "bozuk" dedi.',
      yakaladi: 'Yakaladın.',
      kacti: 'Kaçtı.',
    };
  function visAvci(L, host, getSrc) {
    stil();
    const D = root.AVCI.liste[L.vis.av];
    host.innerHTML = '<p class="msoz" aria-live="polite"></p><ul class="cavci"></ul>';
    const [say, ul] = host.children;
    let once = -1;
    const yap = ses => {
      let r;
      try {
        r = root.AVCI.av(getSrc(), D);
      } catch (e) {
        say.textContent = M.hata(e);
        say.className = 'msoz no';
        ul.innerHTML = '';
        return;
      }
      const y = r.filter(x => x[1] === 'yakaladi').length;
      say.className = 'msoz';
      say.textContent =
        r[0][1] === 'yanlis'
          ? 'Testin doğru kodu da suçluyor. Önce onu temize çıkar.'
          : y === D.bozuk.length
            ? 'Beşi de yakalandı. Bu testten bozuk kod geçmez.'
            : y
              ? y + ' bozuk sürüm yakalandı, ' + (D.bozuk.length - y) + ' tanesi elini kolunu sallayarak geçti.'
              : 'Testin beş bozuk sürümün hepsine "sorun yok" dedi.';
      ul.innerHTML = r
        .map(
          ([ad, d, ip], i) =>
            `<li class="${d === 'yakaladi' ? 'tut' : d === 'kacti' || d === 'yanlis' ? 'kac' : ''}">${PX.simge(RES[i])}<b>${ad}</b><p>${SON[d]}${d === 'yanlis' || (d === 'kacti' && (i === 1 || r[1][1] === 'yakaladi')) ? ' ' + ip : ''}</p></li>`,
        )
        .join('');
      PX.simgeler(host);
      if (ses && y > once) K.snd('ok', y * 2);
      once = y;
    };
    yap(false);
    return { stop: () => {}, onRun: () => yap(true) };
  }
  Object.assign(root, { visCanta, visAvci });
})(window);

;
/* finish_view.js — "Tek cümlelik söz": kendi oyununun cümlesi ve fikirlerin listesi. "Takılan kare": dalga ve kare süresi çizgisi. */
(function (root) {
  'use strict';
  const S = root.SOZ,
    KR = root.KARE,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
    vir = x => String(Math.round(x * 10) / 10).replace('.', DIL.virgul);
  const CSS = `.scum{display:grid;gap:8px;margin:0 0 20px}.scum select,.scum textarea{width:100%;min-height:48px;padding:10px 12px;border:2px solid var(--kenar);border-radius:12px;background:var(--soft);color:var(--ink);font:550 17px/1.35 var(--el)}.scum textarea{min-height:76px;resize:vertical}.scum label{font:600 16px/1.3 var(--el)}
.sgun{display:flex;align-items:center;gap:12px;margin:0 0 10px;font:600 17px/1.3 var(--el)}.sgun input{flex:1;min-height:44px;accent-color:var(--cb)}.sgun output{min-width:5ch;text-align:right;font-variant-numeric:tabular-nums}.slis h3{margin:14px 0 4px}.slis ul{list-style:none;margin:0;padding:0}.slis li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:2px solid var(--line);font:600 16px/1.3 var(--el)}.slis li:first-child{border-top:0}.slis small{color:var(--muted);font-size:15px;font-weight:550;text-align:right}.slis .yok li{color:var(--muted)}
.soyunum{margin:0 0 16px;font:650 19px/1.35 var(--el)}`;
  function stil() {
    M.stil();
    if (document.getElementById('sozcss')) return;
    const e = document.createElement('style');
    e.id = 'sozcss';
    e.textContent = CSS;
    document.head.appendChild(e);
  }

  /* ================= SÖZ ================= */
  const PAR = [
    [
      'Nerede?',
      [
        'Çöken bir mağarada',
        'Dar bir arenada',
        'Kışa hazırlanan bir köyde',
        'Terk edilmiş bir uzay gemisinde',
        'Her gece değişen bir evde',
      ],
    ],
    [
      'Oyuncu ne yapıyor?',
      [
        'zıplayarak kaçıyorsun',
        'sürüyü peşine takıp vuruyorsun',
        'herkesi doyurmaya çalışıyorsun',
        'kimseye görünmeden geziyorsun',
        'eşyaları doğru yere koyuyorsun',
      ],
    ],
    [
      'Ama?',
      [
        'ama ışığın azalıyor',
        'ama her vuruş seni yavaşlatıyor',
        'ama yarın fırtına var',
        'ama sadece üç hamlen kaldı',
        'ama bir şey seni taklit ediyor',
      ],
    ],
  ];
  function visSoz(L, host, getSrc, kayit) {
    stil();
    const P = kayit.P;
    host.innerHTML = `<div class="scum">${PAR.map(([ad, l], i) => `<label for="sp${i}">${ad}</label><select id="sp${i}"><option value="">Seç</option>${l.map(x => `<option>${x}</option>`).join('')}</select>`).join('')}<label for="scumle">Oyununun sözü</label><textarea id="scumle" maxlength="140" rows="2" placeholder="Üç parçayı seç ya da kendin yaz"></textarea></div><h3>Mağara oyununun ilk sürümü</h3><div class="sgun"><label for="sgun">Takvim</label><input type="range" id="sgun" min="5" max="90" step="5" value="30"><output></output></div><p class="msoz" aria-live="polite"></p><div class="slis"></div>`;
    const q = s => host.querySelector(s),
      alan = q('#scumle'),
      gun = q('#sgun'),
      say = q('.msoz'),
      lis = q('.slis');
    alan.value = (P().soz || {}).s || '';
    const sakla = () => {
      P().soz = { s: alan.value.trim(), t: Date.now() };
      kayit.save();
    };
    host.querySelectorAll('select').forEach(x => {
      x.onchange = () => {
        const v = PAR.map((_, i) => q('#sp' + i).value)
          .filter(Boolean)
          .join(' ');
        if (v.length) {
          alan.value = v[0].toLocaleUpperCase('tr') + v.slice(1).replace(/ ama /, ', ama ') + '.';
          sakla();
          K.snd('tik');
        }
      };
    });
    alan.onchange = sakla;
    const goster = () => {
      const g = +gun.value;
      q('output').textContent = g + ' gün';
      try {
        const s = getSrc(),
          soz = S.sozVer(s),
          pl = S.planla(s, S.FIKIR, g),
          hz = S.hizmet(s, S.FIKIR),
          al = S.FIKIR.filter(f => pl.includes(f.name)),
          yok = S.FIKIR.filter(f => !al.includes(f)),
          top = al.reduce((t, f) => t + f.days, 0) * 1.5;
        const li = (f, n) => `<li><span>${f.name}</span><small>${n}</small></li>`,
          his = f => (f.must ? 'şart' : S.HIS[f.feel]),
          sebep = f =>
            f.must
              ? 'şarttı, unutuldu'
              : !hz[S.FIKIR.indexOf(f)]
                ? S.HIS[f.feel] + ', söze uymuyor'
                : 'yetişmiyor, ' + vir(f.days * 1.5) + ' gün';
        say.className = 'msoz' + (top > g ? ' no' : '');
        say.textContent =
          'Söz: ' +
          (soz.map(x => S.HIS[x] || x).join(', ') || 'yok') +
          '. Seçilenler gerçekte ' +
          vir(top) +
          ' gün sürer' +
          (top > g ? ', takvime sığmıyor.' : '.');
        lis.innerHTML = `<h3>İlk sürümde</h3><ul>${al.map(f => li(f, his(f) + ', ' + f.days + ' gün')).join('')}</ul>${yok.length ? `<h3>Olmayacaklar</h3><ul class="yok">${yok.map(f => li(f, sebep(f))).join('')}</ul>` : ''}`;
      } catch (e) {
        say.textContent = M.hata(e);
        say.className = 'msoz no';
        lis.innerHTML = '';
      }
    };
    gun.oninput = goster;
    goster();
    return {
      stop: () => {
        if (alan.value.trim() !== ((P().soz || {}).s || '')) sakla();
      },
      onRun: goster,
    };
  }
  /* kaydedilen cümle: Oyunum ve proje sayfasında */
  const sozHtml = P => {
    const s = (P.soz || {}).s;
    if (!s) return '';
    stil();
    return `<p class="soyunum"><small class="muted">Oyununun sözü</small><br>${esc(s)}</p>`;
  };

  /* ================= KARE ================= */
  function visKare(L, host, getSrc) {
    stil();
    const T = M.tuval(host, 250, 'Koşan karakter, gelen düşmanlar ve altta her karenin süresi'),
      say = document.createElement('p'),
      pad = document.createElement('div');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    pad.className = 'pad';
    pad.innerHTML = '<button type="button" class="btn">Dalgayı gönder</button>';
    host.append(say, pad);
    const N = 150,
      BAS = 45,
      b = pad.firstChild;
    let r = null,
      kare = 0,
      raf = 0,
      bekle = 0,
      once = 0,
      dogan = 0;
    const ILK = 'Dalgayı gönder ve koşan karaktere bak. Çubuklar her karenin süresi, çizgi 16,7 ms sınırı.';
    say.textContent = ILK;
    function ciz() {
      const c = T.c,
        W = T.W,
        ko = PX.koyu(),
        Y = 150;
      c.fillStyle = ko ? '#24304a' : '#bfe3f2';
      c.fillRect(0, 0, W, Y);
      c.fillStyle = ko ? '#3f6b52' : '#8ccf74';
      c.fillRect(0, Y - 26, W, 26);
      c.fillStyle = ko ? '#171a2b' : '#fffaf0';
      c.fillRect(0, Y, W, 100);
      const o = ko ? { carp: PX.KARO } : undefined;
      for (let i = 0; i < Math.min(dogan, 40); i++)
        PX.ciz(
          c,
          'd',
          108,
          W - 34 - (i % 10) * 20,
          16 + Math.floor(i / 10) * 24 + Math.sin(kare / 6 + i) * 2,
          26,
          26,
          o,
        );
      PX.ciz(c, 'd', 98, ((kare * 2.6) % (W + 30)) - 30, Y - 54 + Math.abs(Math.sin(kare / 4)) * -5, 32, 32, o);
      if (r) {
        const en = Math.max(...r.sure),
          ol = Math.min(3.4, 88 / en),
          g = W / N;
        for (let i = 0; i < Math.min(kare, N); i++) {
          const h = r.sure[i] * ol;
          c.fillStyle = r.sure[i] > KR.SINIR ? '#d6456b' : '#2f9e8f';
          c.fillRect(i * g, 250 - h, Math.max(1, g - 0.6), h);
        }
        c.strokeStyle = ko ? '#fff' : '#2b2118';
        c.lineWidth = 1.5;
        c.setLineDash([5, 4]);
        c.beginPath();
        c.moveTo(0, 250 - KR.SINIR * ol);
        c.lineTo(W, 250 - KR.SINIR * ol);
        c.stroke();
        c.setLineDash([]);
      }
    }
    T.ciz = ciz;
    const bitti = () => {
      b.disabled = false;
      let t = 'Ortalama ' + vir(r.sure.reduce((a, x) => a + x, 0) / N) + ' ms. ';
      try {
        const o = KR.olc(getSrc(), r.sure);
        t +=
          o.en === null || o.tak === null
            ? 'Güzel görünüyor, değil mi? En kötü kareyi henüz ölçmüyorsun.'
            : 'Senin ölçümün: en uzun kare ' + vir(o.en) + ' ms, geç kalan ' + o.tak + ' kare.';
      } catch (e) {
        t = M.hata(e);
      }
      say.textContent = t;
    };
    /* bir kare 16,7 ms'yi aştığında sahne gerçekten o kadar bekler */
    const ad = z => {
      if (!host.isConnected) return;
      const dt = Math.min(100, z - once);
      once = z;
      bekle -= dt;
      let ilerle = 0;
      while (bekle <= 0 && kare < N && ilerle < 6) {
        dogan += r.dogan[kare];
        bekle += Math.max(KR.SINIR, r.sure[kare]);
        kare++;
        ilerle++;
      }
      ciz();
      if (kare < N) raf = requestAnimationFrame(ad);
      else bitti();
    };
    const basla = () => {
      cancelAnimationFrame(raf);
      try {
        r = KR.oynat(getSrc(), { [BAS]: 40 }, N, L.vis.degisen ? i => (i >= 50 && i < 62 ? 13 : i % 7 ? 6 : 4) : null);
      } catch (e) {
        r = null;
        say.textContent = M.hata(e);
        say.className = 'msoz no';
        b.disabled = false;
        return;
      }
      say.className = 'msoz';
      kare = dogan = bekle = 0;
      b.disabled = true;
      once = performance.now();
      say.textContent = '40 düşman yolda.';
      raf = requestAnimationFrame(ad);
    };
    b.onclick = () => {
      K.unlockAudio && K.unlockAudio();
      K.snd('tik');
      basla();
    };
    ciz();
    return { stop: () => cancelAnimationFrame(raf), onRun: basla };
  }
  Object.assign(root, { visSoz, visKare, sozHtml });
})(window);

;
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

;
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

;
/* cases_view.js — Oyun dosyaları: liste, dosya sayfası ve beş sahne. Metinler ve hesaplar lessons/game_cases.js'te.
   Kayıt: P.dosya[id] = { s: verilen karar, t: tahmin ilk seferde tuttu mu (1/0), z: zaman }
   Her sahne (host, ctx) alır, durdurma fonksiyonu döner. */
(function (root) {
  'use strict';
  const H = root.DOSYAHESAP,
    D = root.DOSYA,
    K = root.KOC,
    PX = root.PX,
    esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const ders = id => root.LESSONS.find(l => l.id === id),
    bitti = (P, d) => {
      const k = (P.dosya || {})[d.id];
      return !!(k && k.t !== undefined);
    },
    acik = (P, d) => !!(P.done || {})[d.ders] || !!(P.dosya || {})[d.id];
  const vir = (x, n) => x.toFixed(n === undefined ? 1 : n).replace('.', DIL.virgul);
  const CSS = `.dsec{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.dsec button{min-height:46px;padding:5px 14px 9px;border:0;border-radius:12px;background:var(--yuz);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line),inset 0 -4px 0 var(--line);font:550 16px/1.2 var(--el);cursor:pointer;touch-action:manipulation}.dsec button[aria-pressed=true]{background:var(--acc);color:var(--aink);box-shadow:inset 0 -4px 0 var(--accd)}.dsec button:disabled{opacity:.5}
.dsahne canvas{display:block;width:100%;border-radius:12px;touch-action:manipulation}.dsoz{min-height:50px;margin:10px 0;font:550 17px/1.45 var(--el)}.dpad{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin:10px 0}.dpad button{min-height:64px;border:0;border-radius:var(--r);background:var(--b-t);color:#fff;box-shadow:inset 0 -5px 0 #175c43;font:600 17px/1.2 var(--el);padding:6px 4px 11px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}.dpad button:active{transform:translateY(2px)}.dpad button:disabled{opacity:.45}
.dtab{width:100%;border-collapse:collapse;margin:14px 0;font:550 16px/1.35 var(--el)}.dtab th{text-align:left;font-weight:550}.dtab td,.dtab thead th+th{text-align:right;font-variant-numeric:tabular-nums}.dtab th,.dtab td{padding:8px 0 8px 10px;border-bottom:2px solid var(--soft)}.dtab th:first-child{padding-left:0}.dtab thead th{color:var(--muted);font-size:15px;vertical-align:bottom}
.dcan{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:0 0 10px;font:600 16px var(--el)}.dcan i{display:block;height:12px;margin-top:6px;border-radius:6px;background:var(--line);overflow:hidden}.dcan b{display:block;height:100%;border-radius:6px;background:#ef5b41;transition:width .2s}
.dsonuc p+p{margin-top:12px}.kaynaklar{padding-left:20px;font-size:16px}.kaynaklar li{margin:8px 0}.kaynaklar a{display:inline-block;padding:6px 0}.siklar .dsecili{background:var(--mark);box-shadow:inset 0 0 0 2px var(--accd),inset 0 -5px 0 var(--accd);font-weight:600}.dkilit{min-height:46px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 12px;padding:8px 0;color:var(--muted)}.konular a small{color:var(--muted);font-weight:500}.dlist a{flex-wrap:wrap;justify-content:space-between;gap:2px 12px;padding:8px 0}`;
  function stil() {
    if (document.getElementById('dosyacss')) return;
    const s = document.createElement('style');
    s.id = 'dosyacss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- ortak parçalar ---------- */
  const W = 360,
    BOY = 200;
  function tuval(host) {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const c = cv.getContext('2d');
    const fit = () => {
      const g = cv.clientWidth || 340,
        r = devicePixelRatio || 1;
      cv.width = Math.round(g * r);
      cv.height = Math.round((g * r * BOY) / W);
    };
    fit();
    return {
      cv,
      c,
      fit,
      bas: () => {
        c.setTransform(cv.width / W, 0, 0, cv.height / BOY, 0, 0);
        c.imageSmoothingEnabled = false;
      },
    };
  }
  const el = (host, tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    host.appendChild(e);
    return e;
  };
  /* yan yana seçenekler; sec(anahtar) çağrılır */
  function secenek(host, ad, l, ilk, sec) {
    const d = el(host, 'div', 'dsec');
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', ad);
    const yaz = k => {
      d.innerHTML = l
        .map(([a, t]) => `<button type="button" data-k="${a}" aria-pressed="${a === k}">${t}</button>`)
        .join('');
    };
    yaz(ilk);
    d.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.snd('tik');
      yaz(b.dataset.k);
      sec(b.dataset.k);
    };
    return d;
  }

  /* ---------- koşu sahnesi: Rollerdrome ve Celeste dosyaları kullanır ---------- */
  function kosuSahnesi(host, ctx, o) {
    const T = tuval(host),
      soz = el(host, 'p', 'dsoz', o.giris),
      pad = el(host, 'div', 'dpad'),
      git = el(host, 'button', 'btn', 'Başla');
    git.type = 'button';
    let s = null,
      t = 0,
      ay = o.ayar(),
      tohum = 1,
      dur = null,
      hata = 0;
    const sk = K.skin(ctx.P());
    const tuslar = () => {
      pad.innerHTML = o
        .tus(ay)
        .map(([k, ad]) => `<button type="button" data-k="${k}">${ad}</button>`)
        .join('');
    };
    const bas = k => {
      if (!s) return;
      s.bas(k);
    };
    pad.addEventListener('pointerdown', e => {
      const b = e.target.closest('button');
      if (b) {
        e.preventDefault();
        bas(b.dataset.k);
      }
    });
    pad.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b && !e.detail) bas(b.dataset.k);
    }); /* klavyeyle basılınca */
    function ciz() {
      T.bas();
      const c = T.c,
        yol = s ? s.yol : t * 0.6;
      root.StageDraw.arka(c, W, BOY, sk.tema.id, H.YER, 24);
      const y = s ? s.y : H.YER;
      if (s) {
        for (const e of s.engel) {
          const x = e.x - yol;
          if (x > -30 && x < W + 30)
            PX.ciz(c, 't', 68, x - 13, H.YER - 26, 26, 26, e.vur ? { carp: '#ff9d8c' } : undefined);
        }
        for (const h of s.hedef) {
          const x = h.x - yol;
          if (h.gec || x < -30 || x > W + 30 || (h.vur && s.t - h.vur > 8)) continue;
          PX.ciz(
            c,
            'c',
            [24, 25, 26, 25][(s.t >> 3) % 4],
            x - 15,
            (h.ust ? 34 : 92) + Math.sin(s.t * 0.1) * 3,
            30,
            30,
            h.vur ? { beyaz: 1 } : undefined,
          );
        }
        if (s.ates && s.t - s.ates.t < 6) {
          const h = s.ates.h,
            x2 = h ? h.x - yol : W,
            y2 = s.ates.ust ? 50 : 107;
          c.strokeStyle = '#ffc22e';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(H.KX + 14, y - 18);
          c.lineTo(x2, y2);
          c.stroke();
        }
        if (o.mermi)
          for (let i = 0; i < 4; i++) {
            c.fillStyle = i < s.mermi ? '#ffc22e' : 'rgba(20,26,45,.35)';
            c.fillRect(12 + i * 15, 12, 10, 16);
          }
      }
      c.save();
      if (s && s.sersem) {
        c.translate(H.KX, y);
        c.rotate(-1.2);
        c.translate(-H.KX, -y);
      }
      PX.kahraman(c, sk.renk.k, H.KX, y + 1, 40, {
        yon: 1,
        adim: s && s.yerde && !s.sersem && (s.t >> 3) % 2,
        beyaz: s && s.sersem > 32,
      });
      c.restore();
    }
    let bir = 0;
    function basla() {
      if (dur) dur();
      ay = o.ayar();
      tuslar();
      s = H.kosu(ay, ++tohum);
      git.textContent = 'Baştan';
      soz.innerHTML = '';
      bir = 0;
      host.scrollIntoView({
        block: 'center',
        behavior: K.calm() ? 'auto' : 'smooth',
      }); /* sahne ve düğmeler aynı anda görünsün */
      dur = root.AppVis.loop(() => {
        bir += ay.hiz || 1;
        while (bir >= 1) {
          bir--;
          s.step();
        }
        for (const x of s.olay.splice(0))
          K.snd({ zipla: 'zipla', vurdu: 'para', carpti: 'vur', dustu: 'vur' }[x] || 'tik');
        if (s.bitti) {
          if (s.oldu) {
            hata++;
            const n = hata;
            dur();
            dur = null;
            ciz();
            git.textContent = 'Yeniden dene';
            soz.textContent = o.oldu(n);
            return false;
          }
          git.textContent = 'Bir daha';
          soz.innerHTML = o.bitti(s, ay, hata);
          hata = 0;
          dur = null;
          return false;
        }
      }, ciz);
    }
    git.onclick = basla;
    tuslar();
    const rs = () => {
      T.fit();
      ciz();
    };
    addEventListener('resize', rs);
    PX.hazir(ciz);
    ciz();
    const tus = e => {
      if (e.code === 'Space' && s && !s.bitti && e.target === document.body) {
        e.preventDefault();
        bas('zipla');
      }
    };
    addEventListener('keydown', tus);
    return {
      dur: () => {
        if (dur) dur();
        removeEventListener('resize', rs);
        removeEventListener('keydown', tus);
      },
      yenile: () => {
        if (dur) dur();
        dur = null;
        s = null;
        hata = 0;
        ay = o.ayar();
        tuslar();
        git.textContent = 'Başla';
        soz.innerHTML = o.giris;
        ciz();
      },
    };
  }
  const SAHNE = {
    kosu(host, ctx) {
      let mod = 'uc';
      const M = {
          uc: ['Üç iş birden', { nisan: 1, denge: 1, hedef: 1 }],
          nisan: ['Nişan almak yok', { denge: 1, hedef: 1 }],
          denge: ['Düşmek yok', { nisan: 1, hedef: 1 }],
          hedef: ['Düşman yok', { denge: 1 }],
        },
        son = {};
      let S;
      secenek(
        host,
        'Kural',
        Object.keys(M).map(k => [k, M[k][0]]),
        mod,
        k => {
          mod = k;
          S.yenile();
        },
      );
      const oyun = el(host, 'div'),
        tab = el(host, 'div');
      S = kosuSahnesi(oyun, ctx, {
        mermi: true,
        giris: "Engelden atla, yarasaları vur. Denge açıksa inerken Denge'ye bas.",
        ayar: () => Object.assign({ n: 14, ara: 230 }, M[mod][1]),
        tus: a => [
          ['zipla', 'Zıpla'],
          ...(a.denge ? [['denge', 'Denge']] : []),
          ...(a.hedef
            ? a.nisan
              ? [
                  ['ust', 'Üste ateş'],
                  ['alt', 'Alta ateş'],
                ]
              : [['ust', 'Ateş']]
            : []),
        ],
        bitti: (s, a) => {
          son[mod] = s;
          tab.innerHTML = `<table class="dtab"><thead><tr><th></th><th scope="col">Çarpma</th><th scope="col">Düşme</th><th scope="col">Kaçan yarasa</th></tr></thead><tbody>${Object.keys(
            M,
          )
            .filter(k => son[k])
            .map(
              k =>
                `<tr><th scope="row">${M[k][0]}</th><td>${son[k].carpma}</td><td>${M[k][1].denge ? son[k].dusme : '–'}</td><td>${M[k][1].hedef ? son[k].kacan + '/14' : '–'}</td></tr>`,
            )
            .join('')}</tbody></table>`;
          return Object.keys(son).length < 2
            ? 'Şimdi bir işi çıkar, aynı parkuru bir daha oyna.'
            : 'Hangisinde elin rahatladı ama oyun hâlâ ilgini çekti?';
        },
      });
      return S.dur;
    },
    yardim(host, ctx) {
      let hiz = 1,
        can = 'tek',
        S;
      secenek(
        host,
        'Oyun hızı',
        [
          ['1', 'Hız %100'],
          ['0.8', '%80'],
          ['0.6', '%60'],
        ],
        '1',
        k => {
          hiz = +k;
          S.yenile();
        },
      );
      secenek(
        host,
        'Can',
        [
          ['tek', 'Çarpınca biter'],
          ['son', 'Çarpınca devam'],
        ],
        'tek',
        k => {
          can = k;
          S.yenile();
        },
      );
      S = kosuSahnesi(el(host, 'div'), ctx, {
        giris: '12 dikenin üstünden atla.',
        ayar: () => ({ n: 12, ara: 132, hiz, tek: can === 'tek' }),
        tus: () => [['zipla', 'Zıpla']],
        oldu: n => (n < 3 ? n + '. denemede bitti.' : n + '. denemede bitti. Yukarıdan hızı düşürüp bir daha dene.'),
        bitti: (s, a, h) =>
          a.tek
            ? `Bitirdin, ${h + 1}. denemede. ${hiz < 1 ? 'Yavaşlattın ama her zıplayışı yine kendin yaptın.' : 'Yardım almadan geçtin. Sence herkes geçebilir mi?'}`
            : `Sona vardın, yolda ${s.carpma} kez çarptın. Bu haliyle oyunun ne kadarı kaldı?`,
      });
      return S.dur;
    },
    soygun(host, ctx) {
      const AD = { yok: 'Kural yok', sure: H.GECE + ' gece', odul: 'Hepsine ödül', masraf: 'Gece masrafı' },
        AC = {
          yok: 'İstediğin kadar gece var.',
          sure: 'Sadece ' + H.GECE + ' gecen var.',
          odul: 'Dört odayı da gezersen ' + H.ODUL + ' altın ek gelir.',
          masraf: 'Her gece ' + H.MASRAF + ' altına mal oluyor. ' + H.KASA + ' altınla başlıyorsun.',
        },
        oynanan = {};
      let kural = 'yok',
        s;
      secenek(
        host,
        'Kural',
        Object.keys(AD).map(k => [k, AD[k]]),
        kural,
        k => {
          kural = k;
          bas();
        },
      );
      const T = tuval(host),
        soz = el(host, 'p', 'dsoz'),
        pad = el(
          host,
          'div',
          'dpad',
          '<button type="button" data-k="gir"></button><button type="button" data-k="kac"></button>',
        ),
        yeni = el(host, 'button', 'btn', 'Bir daha'),
        tab = el(host, 'div');
      yeni.type = 'button';
      const [gir, kac] = pad.children,
        sk = K.skin(ctx.P());
      function ciz() {
        T.bas();
        const c = T.c;
        root.StageDraw.arka(c, W, BOY, 'magara', 160, 24);
        for (let i = 0; i < 4; i++) {
          const x = 48 + i * 77,
            gor = s.bitti || i < s.k;
          c.fillStyle = gor ? 'rgba(255,226,150,.30)' : 'rgba(15,20,38,.55)';
          c.fillRect(x, 84, 72, 76);
          if (!gor) root.StageDraw.coin(c, x + 36, 138, 1, sk);
          c.fillStyle = '#fff';
          c.font = '650 15px Rubik, sans-serif';
          c.textAlign = 'center';
          c.fillText(H.ODA[i][0] + ' altın', x + 36, 104);
          c.font = '550 13px Rubik, sans-serif';
          c.fillText('risk %' + Math.round(H.ODA[i][1] * 100), x + 36, 120);
        }
        PX.kahraman(c, sk.renk.k, s.k ? 64 + (s.k - 1) * 77 : 24, 161, 40, { yon: 1 });
        c.fillStyle = 'rgba(15,20,38,.7)';
        c.fillRect(0, 0, W, 34);
        c.fillStyle = '#fff';
        c.font = '650 16px Rubik, sans-serif';
        c.textAlign = 'left';
        c.fillText(`Kasa ${s.kasa}/${H.HEDEF}`, 12, 23);
        c.textAlign = 'center';
        c.fillText(`Çanta ${s.canta}`, 190, 23);
        c.textAlign = 'right';
        c.fillText(kural === 'sure' ? `${s.kalan} gece kaldı` : `${s.geceNo}. gece`, W - 12, 23);
      }
      function yaz(m) {
        if (m) soz.textContent = m;
        gir.disabled = s.bitti;
        kac.disabled = s.bitti || !s.k;
        gir.textContent = s.bitti ? 'Bitti' : `Gir, +${H.ODA[s.k][0]}`;
        kac.textContent = 'Kaç';
        yeni.hidden = !s.bitti;
        ciz();
      }
      function tablo() {
        const l = Object.keys(AD).filter(k => oynanan[k]);
        tab.innerHTML = `<table class="dtab"><thead><tr><th scope="col">Kural</th><th scope="col">Sen, gecede</th><th scope="col">Hep kazanmak isteyen</th><th scope="col">Başarısı</th></tr></thead><tbody>${l
          .map(k => {
            const r = hes(k);
            return `<tr><th scope="row">${AD[k]}</th><td>${vir(oynanan[k])} oda</td><td>${vir(r.oda)} oda</td><td>%${Math.round(r.sans * 100)}</td></tr>`;
          })
          .join(
            '',
          )}</tbody></table><p class="muted">"Hep kazanmak isteyen" eğlenceye bakmaz, her adımda kazanma ihtimalini en yükseğe çıkarır. 4000 oyunun ortalaması.</p>`;
      }
      const bel = {},
        hes = k => bel[k] || (bel[k] = H.kazanan(k));
      function bas() {
        s = H.soygun(kural);
        yaz(AC[kural] + ' Yakalanırsan o geceki çanta gider.');
      }
      pad.onclick = e => {
        const b = e.target.closest('button');
        if (!b || s.bitti) return;
        const c = s.canta,
          r = b.dataset.k === 'gir' ? s.gir(Math.random()) : s.kac();
        K.snd(r === 'yakalandi' ? 'vur' : r === 'aldi' ? 'para' : 'ok', 3);
        let m =
          r === 'yakalandi'
            ? `Yakalandın, çantadaki ${c} altın gitti.`
            : r === 'aldi'
              ? 'Devam mı, kaçış mı?'
              : r === 'hepsi'
                ? 'Bütün odaları gezdin ve çıktın.'
                : `${c} altınla kaçtın.`;
        if (s.bitti) {
          oynanan[kural] = s.toplamOda / s.odalar.length;
          m += s.kazandi
            ? ` Kasa doldu, ${s.odalar.length} gece sürdü.`
            : kural === 'sure'
              ? ' Geceler bitti, kasa dolmadı.'
              : ' Masrafa yetecek para kalmadı.';
          tablo();
        }
        yaz(m);
      };
      yeni.onclick = bas;
      const rs = () => {
        T.fit();
        ciz();
      };
      addEventListener('resize', rs);
      bas();
      PX.hazir(ciz);
      return () => removeEventListener('resize', rs);
    },
    harita(host) {
      const HR = H.HARITA,
        ek = new Set(),
        soz = el(host, 'p', 'dsoz', 'Kesik çizgilere dokunarak iki geçit aç.'),
        kut = el(host, 'div', 'dsahne'),
        calis = el(host, 'button', 'btn', '2000 oyuncu gezsin'),
        tab = el(host, 'div');
      calis.type = 'button';
      const yer = i => [45 + (i % HR.G) * 90, 40 + ((i / HR.G) | 0) * 90],
        sat = [];
      let enIyi = null;
      const ciz = () => {
        const ciz1 = (y, a) => {
          const [p, q] = y.split('-').map(Number),
            [x1, y1] = yer(p),
            [x2, y2] = yer(q);
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${a}/>`;
        };
        kut.innerHTML = `<svg viewBox="0 0 360 260" width="100%" role="group" aria-label="Harita">${HR.YOLLAR.map(y => ciz1(y, 'stroke="var(--kenar)" stroke-width="12"')).join('')}${ciz1(HR.kapiYol, 'stroke="#ef5b41" stroke-width="12"')}
        ${H.ADAY.map(y => {
          const on = ek.has(y);
          return `<g data-y="${y}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${y
            .split('-')
            .map(n => +n + 1)
            .join(
              ' ile ',
            )} arası geçit" style="cursor:pointer">${ciz1(y, on ? 'stroke="var(--acc)" stroke-width="14"' : 'stroke="var(--kenar)" stroke-width="5" stroke-dasharray="6 8"')}${ciz1(y, 'stroke="transparent" stroke-width="44"')}</g>`;
        }).join('')}
        ${Array.from({ length: 12 }, (_, i) => {
          const [x, y] = yer(i),
            oz = { [HR.giris]: 'Giriş', [HR.anahtar]: 'Anahtar', [HR.kapi]: 'Çıkış' }[i];
          return `<rect x="${x - 25}" y="${y - 23}" width="50" height="46" rx="10" fill="${oz ? 'var(--b-t)' : 'var(--yuz)'}" stroke="${oz ? 'var(--b-t)' : 'var(--kenar)'}" stroke-width="3" pointer-events="none"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${oz ? 12.5 : 15}" font-weight="650" fill="${oz ? '#fff' : 'var(--ink)'}" pointer-events="none">${oz || i + 1}</text>`;
        }).join('')}</svg>`;
      };
      const tabloYaz = () => {
        tab.innerHTML = `<table class="dtab"><thead><tr><th></th><th scope="col">Boşa yürüme</th><th scope="col">Gördüğü oda</th></tr></thead><tbody>${sat.map(([a, r]) => `<tr><th scope="row">${a}</th><td>${vir(r.bos)}</td><td>${vir(r.oda)}</td></tr>`).join('')}</tbody></table><p class="muted">Boşa yürüme: daha önce gördüğü odaya yeniden girmesi. Oyuncular haritayı bilmez, görmediği odayı seçer.</p>`;
      };
      const sec = y => {
        if (ek.has(y)) ek.delete(y);
        else if (ek.size < HR.EK) ek.add(y);
        else {
          soz.textContent = 'İki geçit hakkın var. Birini kapat, sonra yenisini aç.';
          return;
        }
        K.snd('tik');
        ciz();
        calis.disabled = ek.size < HR.EK;
        soz.textContent = ek.size < HR.EK ? HR.EK - ek.size + ' geçit daha açabilirsin.' : 'Hazır, oyuncuları yolla.';
      };
      kut.onclick = e => {
        const g = e.target.closest('[data-y]');
        if (g) sec(g.dataset.y);
      };
      kut.onkeydown = e => {
        const g = e.target.closest('[data-y]');
        if (g && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          const y = g.dataset.y;
          sec(y);
          kut.querySelector(`[data-y="${y}"]`).focus();
        }
      };
      calis.onclick = () => {
        if (!sat.length) {
          sat.push(['Eski harita', H.gezdir([])], ['Ok gösterince', H.okla([])]);
        }
        const r = H.gezdir([...ek]),
          eski = sat[0][1].bos;
        if (sat.length > 2) sat.pop();
        if (!enIyi || r.bos < enIyi.bos) enIyi = r;
        sat.push(['Senin haritan', r]);
        tabloYaz();
        K.snd(r.bos < eski ? 'ok' : 'no', 4);
        soz.textContent =
          r.bos > eski
            ? 'Daha da çok dolaştılar. Yeni geçit onları aynı yere geri getiriyor.'
            : r.bos < 6
              ? 'Çok iyi. Yine de oku izleyenden daha çok oda görüyorlar.'
              : `Azaldı ama daha iyisi var. En iyin ${vir(enIyi.bos)}. Oyuncular en çok hangi köşeden geri dönüyor?`;
      };
      calis.disabled = true;
      ciz();
      return () => {};
    },
    duello(host, ctx) {
      let tur = 'sabit',
        s,
        t = 0,
        sars = 0,
        vur = 0;
      const son = { sabit: [], rastgele: [] };
      secenek(
        host,
        'Düşman',
        [
          ['sabit', 'Hep aynı sıra'],
          ['rastgele', 'Her tur zar'],
        ],
        tur,
        k => {
          tur = k;
          bas();
        },
      );
      const can = el(host, 'div', 'dcan'),
        T = tuval(host),
        soz = el(host, 'p', 'dsoz'),
        pad = el(
          host,
          'div',
          'dpad',
          '<button type="button" data-k="vur">Vur, 6</button><button type="button" data-k="koru">Koru, 9</button><button type="button" data-k="topla">Topla, x3</button>',
        ),
        yeni = el(host, 'button', 'btn', 'Bir daha'),
        tab = el(host, 'div'),
        sk = K.skin(ctx.P());
      yeni.type = 'button';
      const ciz = () => {
        T.bas();
        const c = T.c;
        root.StageDraw.arka(c, W, BOY, 'gece', 160, 24);
        PX.kahraman(c, sk.renk.k, 90 + (vur > 0 ? vur * 2 : 0), 161, 56, { yon: 1, beyaz: sars > 6 });
        PX.ciz(
          c,
          'd',
          109,
          224 - (sars > 0 ? sars * 2 : 0),
          78 + Math.sin(t * 0.06),
          84,
          84,
          vur > 6 ? { beyaz: 1 } : undefined,
        );
        if (!s.bitti) {
          const [ad, h] = H.HAMLE[s.niyet],
            y = h ? `${ad}: ${h}` : ad;
          c.font = '650 16px Rubik, sans-serif';
          c.textAlign = 'center';
          const g = c.measureText(y).width + 24;
          c.fillStyle = h > 9 ? '#c2331f' : '#fff';
          c.fillRect(266 - g / 2, 38, g, 30);
          c.fillStyle = h > 9 ? '#fff' : '#2f354c';
          c.fillText(y, 266, 59);
        }
        if (s.guc) {
          c.fillStyle = '#ffc22e';
          c.font = '700 18px Rubik, sans-serif';
          c.textAlign = 'center';
          c.fillText('x3', 90, 94);
        }
      };
      const yaz = m => {
        if (m) soz.textContent = m;
        can.innerHTML = `<div>Sen ${s.can}<i><b style="width:${(s.can / H.DU.can) * 100}%"></b></i></div><div>Düşman ${s.dcan}<i><b style="width:${(s.dcan / H.DU.dcan) * 100}%"></b></i></div>`;
        for (const b of pad.children) b.disabled = s.bitti || (b.dataset.k === 'topla' && s.guc);
        yeni.hidden = !s.bitti;
      };
      let pl = null;
      const tablo = () => {
        pl = pl || { sabit: H.planci('sabit'), rastgele: H.planci('rastgele') };
        const sat = k => {
          const a = pl[k],
            n = a.length;
          return `<tr><th scope="row">${k === 'sabit' ? 'Hep aynı sıra' : 'Her tur zar'}</th><td>${son[k].length ? son[k].slice(-3).join(', ') : '–'}</td><td>${a[0] === a[n - 1] ? a[0] : a[0] + ' ile ' + a[n - 1] + ' arası'}</td><td>%${Math.round((a.filter(x => !x).length / n) * 100)}</td></tr>`;
        };
        tab.innerHTML = `<table class="dtab"><thead><tr><th></th><th scope="col">Sana kalan can</th><th scope="col">İyi planlayana kalan</th><th scope="col">Kaybı</th></tr></thead><tbody>${sat('sabit')}${sat('rastgele')}</tbody></table><p class="muted">İyi planlayan oyuncu 1000 kez dövüştü. İki düşmanın canı da hamleleri de aynı, sadece sırası farklı.</p>`;
      };
      function bas() {
        s = H.duello(tur, Math.random);
        yaz(
          tur === 'sabit'
            ? 'Sırası: hafif, ağır, bekle. Sonra baştan.'
            : 'Bu turu görüyorsun, sonrakini kimse bilmiyor.',
        );
      }
      pad.onclick = e => {
        const b = e.target.closest('button');
        if (!b || s.bitti || b.disabled) return;
        const r = s.oyna(b.dataset.k);
        if (r.v) vur = 10;
        if (r.a) sars = 10;
        K.snd(r.v ? 'ok' : r.a ? 'vur' : 'tik', 3);
        let m =
          (r.v ? `${r.v} vurdun. ` : b.dataset.k === 'topla' ? 'Sonraki vuruşun üç katı. ' : 'Korundun. ').trim() +
          (s.kazandi ? '' : r.a ? ' ' + `${r.a} hasar aldın.` : ' Hasar almadın.');
        if (s.bitti) {
          son[tur].push(s.can);
          m += s.kazandi ? ` Kazandın, ${s.can} canın kaldı.` : ' Kaybettin.';
          tablo();
        }
        yaz(m);
      };
      yeni.onclick = bas;
      const rs = () => T.fit();
      addEventListener('resize', rs);
      bas();
      const dur = root.AppVis.loop(() => {
        t++;
        if (sars > 0) sars--;
        if (vur > 0) vur--;
      }, ciz);
      return () => {
        dur();
        removeEventListener('resize', rs);
      };
    },
  };

  /* ---------- sayfalar ---------- */
  const satir = (P, d) => {
    const L = ders(d.ders);
    return acik(P, d)
      ? `<li><a href="#dosya-${d.id}"><span>${esc(d.ad)}</span><small>${esc(d.oyun)}${bitti(P, d) ? ' ✓' : ''}</small></a></li>`
      : `<li class="dkilit"><span>${esc(d.oyun)}</span><small>${esc(L.title)} dersinden sonra</small></li>`;
  };
  function liste(ctx) {
    stil();
    const P = ctx.P();
    ctx.updateTop();
    ctx.V.chrome('istatistik');
    ctx.main.innerHTML = `${root.YeniGorunum.ust('Oyun dosyaları', 'istatistik', { alt: 1 })}<section class="band"><h1 class="sr">Oyun dosyaları</h1><p>Gerçek oyunların yapımcıları bir yerde tıkandı. Önce sen karar ver, sonra onların ne yaptığına bak.</p><ul class="konular dlist">${D.map(d => satir(P, d)).join('')}</ul><p class="muted">Oyun adları sahiplerine aittir. Bu uygulamanın o oyunlarla ya da yapımcılarıyla bir bağı yoktur. Buradaki sahneler o oyunlardan alınmadı, bu uygulama için yapıldı.</p></section>`;
  }
  function ac(id, ctx) {
    const d = D.find(x => x.id === id);
    if (!d || !acik(ctx.P(), d)) return false;
    stil();
    ctx.updateTop();
    ctx.V.chrome(null);
    const P = ctx.P();
    P.dosya = P.dosya || {};
    const eski = P.dosya[id] || {};
    ctx.main.innerHTML = `${root.YeniGorunum.ust(esc(d.oyun) + ', ' + d.yil, 'dosyalar', { alt: 1 })}<header class="band"><h1>${esc(d.ad)}</h1><p>${esc(d.durum)}</p></header>
    <section class="band"><h2>Dene</h2><p>${esc(d.dene)}</p><div id="dsahne" class="dsahne"></div></section>
    <section class="band"><h2>Karar senin</h2><p>${esc(d.soru.s)}</p><div class="siklar metin" id="dkarar"></div><div id="dne" class="dsonuc" aria-live="polite"></div></section><section class="band" id="dolan" hidden></section>`;
    const $ = q => ctx.main.querySelector(q),
      kar = $('#dkarar'),
      kayit = o => {
        const q = ctx.P();
        q.dosya = q.dosya || {};
        q.dosya[id] = Object.assign({}, q.dosya[id], o, { z: Date.now() });
        ctx.save();
      };
    let secili = eski.s;
    const kararYaz = () => {
      kar.innerHTML = d.soru.o
        .map(
          ([o], i) =>
            `<button type="button" data-i="${i}" aria-pressed="${secili === i}" class="${secili === i ? 'dsecili' : ''}">${esc(o)}</button>`,
        )
        .join('');
      $('#dne').innerHTML =
        secili === undefined ? '' : `<div class="aciklama"><b>Bunun bedeli</b> ${esc(d.soru.o[secili][1])}</div>`;
    };
    /* şıkların yeri dosyaya göre değişir, doğru cevap hep başta durmasın */
    const T = d.tahmin,
      op = T.o.map((o, i) => [o, i]);
    for (let i = 0; i < d.id.length % 3; i++) op.push(op.shift());
    function olan(tamam) {
      const o = $('#dolan');
      o.hidden = false;
      o.innerHTML = `<h2>${esc(d.oyun)} ne yaptı?</h2><p>${esc(d.olan)}</p><h3>Tahmin et</h3><p>${esc(T.s)}</p><div class="siklar metin" id="dtah">${op.map(([x, i]) => `<button type="button" data-i="${i}" ${tamam ? 'disabled' : ''} class="${tamam && !i ? 'ok' : ''}">${esc(x)}</button>`).join('')}</div><div id="dson"></div>`;
      let yanlis = 0;
      const son = () => {
        $('#dson').innerHTML =
          `<div class="aciklama"><b>${tamam ? '' : yanlis ? 'Buldun.' : 'Doğru.'}</b> ${esc(T.a)}</div><h3>Aklında kalsın</h3><p>${esc(d.cep)}</p><h3>Kaynaklar</h3><ul class="kaynaklar">${d.kaynak.map(([a, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(a)}</a></li>`).join('')}</ul><div class="acts"><a class="btn big" href="#dosyalar">Dosyalara dön</a><a class="btn ghost" href="#ders-${d.ders}">${esc(ders(d.ders).title)} dersi</a></div>`;
      };
      if (tamam) return son();
      $('#dtah').onclick = e => {
        const b = e.target.closest('button');
        if (!b || b.disabled) return;
        if (+b.dataset.i) {
          yanlis++;
          b.className = 'no';
          b.disabled = true;
          K.snd('no');
          return;
        }
        b.className = 'ok';
        $('#dtah')
          .querySelectorAll('button')
          .forEach(x => {
            x.disabled = true;
          });
        root.Efekt.dogru(b, 0, $('#dolan'));
        kayit({ t: yanlis ? 0 : 1 });
        ctx.V.reward(() => K.addXp(ctx.P(), yanlis ? 10 : 15));
        son();
      };
    }
    kar.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const ilk = secili === undefined;
      secili = +b.dataset.i;
      kayit({ s: secili });
      K.snd('tik');
      kararYaz();
      if (ilk) olan(false);
    };
    kararYaz();
    if (secili !== undefined) olan(eski.t !== undefined);
    ctx.setStop(SAHNE[d.sahne]($('#dsahne'), ctx));
    return true;
  }
  const bolumHtml = (P, ch) => {
    const l = D.filter(d => ders(d.ders).ch === ch && acik(P, d));
    if (!l.length) return '';
    stil();
    return `<div class="yan"><h3>Oyun dosyaları</h3><ul class="konular dlist">${l.map(d => satir(P, d)).join('')}</ul></div>`;
  };
  const dersHtml = (P, id) => {
    const d = D.find(x => x.ders === id);
    return d && !bitti(P, d)
      ? `<h3>Yeni oyun dosyası: ${esc(d.oyun)}</h3><p>${esc(d.ad)} <a href="#dosya-${d.id}">Aç</a></p>`
      : '';
  };
  root.Dosyalar = { liste, ac, bolumHtml, dersHtml, biten: P => D.filter(d => bitti(P, d)).length };
})(window);

;
/* ai.js — yapay zekaya soru. Uygulama Claude içinde açıldıysa oradaki Claude cevaplar.
   Kendi sitesinde bağlantı yoktur: soru ders bilgisiyle birlikte kopyalanır, kullanıcı istediği yere yapıştırır. */
(function (root) {
  'use strict';
  const T = root.T;
  let ic = null;
  const AI = {};
  const hata = code => Object.assign(new Error(code), { code });
  try {
    localStorage.removeItem('gdkoc.ai');
  } catch (e) {
    /* kayıt kapalı */
  } /* eski sürümde bağlanmış anahtar cihazda kalmasın */
  AI.bagli = () => (ic ? 'Claude' : '');
  AI.basla = async () => {
    try {
      ic = await root.claude.use('sample');
    } catch (e) {
      ic = null;
    }
    document.body.classList.toggle('noai', !ic);
  };
  AI.mesaj = e => {
    const c = e && e.code;
    return c === 'rate_limited'
      ? T('Çok sık sordun ya da kotan doldu. Biraz sonra yine dene.')
      : c === 'not_granted'
        ? T("Claude'u kullanmak için izin vermedin.")
        : T('Cevap gelmedi, bir daha dene.');
  };
  /* girdi: metin ya da [{role, content}]. Söz { text } döndürür, hata olursa code taşır. */
  AI.sor = async (girdi, o) => {
    if (!ic) throw hata('yok');
    return ic(girdi, { onText: (o || {}).onText, modelTier: (o || {}).hizli ? 'quick' : 'default', cache: false });
  };
  AI.json = async p => {
    if (!ic) throw hata('yok');
    return ic.json(p, { modelTier: 'default', cache: false });
  };

  /* Metni panoya koyar. Olmazsa seçilebilsin diye gösterir. */
  AI.kopyala = async (metin, el) => {
    el.hidden = false;
    el.textContent = '';
    try {
      await navigator.clipboard.writeText(metin);
      el.textContent = T('Kopyalandı. ChatGPT, Gemini, Claude ya da başka birine yapıştır.');
    } catch (e) {
      el.textContent = T('Buradan kopyalayamadım. Aşağıdaki metnin hepsini seçip kopyala.');
      const t = document.createElement('textarea');
      t.className = 'ymet';
      t.readOnly = true;
      t.rows = 4;
      t.value = metin;
      el.append(t);
      t.focus();
      t.select();
    }
  };
  root.AI = AI;
})(window);

;
/* shell.js — ekranların ortak kabuğu: ana sayfa, ders ekranı, sonuç kartı ve bitiş ekranları.
   FİKİR: çalışırken ekran sakin, tek iş ve tek büyük düğme. Hareket, ses ve renk başarıya saklanır.
   Ders mantığı app.js'te, öbür sayfalar views.js'te. */
(function (root) {
  'use strict';
  const T = root.T,
    PX = root.PX,
    K = root.KOC;
  const $ = (s, r) => (r || document).querySelector(s),
    bekle = ms => new Promise(f => setTimeout(f, K.calm() ? 0 : ms));
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const Y = {};
  try {
    localStorage.removeItem('gdkoc.yeni');
  } catch (e) {
    /* kayıt kapalı */
  }

  /* Canlı sahne: 1 birim = o CSS pikseli. Sayfadan çıkınca kendisi durur. */
  function sahne(cv, H, ciz, o = 3) {
    const c = cv.getContext('2d');
    let W = 0,
      t = 0;
    const boy = () => {
      const w = Math.ceil((cv.parentNode.clientWidth || 300) / o);
      if (w === W) return;
      W = w;
      cv.width = W * o;
      cv.height = H * o;
      c.imageSmoothingEnabled = false;
    };
    const dur = root.AppVis.loop(
      () => {
        t++;
      },
      () => {
        if (!cv.isConnected) return dur();
        boy();
        c.setTransform(o, 0, 0, o, 0, 0);
        ciz(c, W, H, t);
      },
    );
  }
  function yer(c, ch, W, H) {
    const [z, gok, sus] = PX.BOLUM[ch],
      koyu = PX.koyu();
    PX.gok(c, W, H, gok, H - 18 - 48, 48, 0, koyu ? PX.KOYU[gok] : undefined);
    for (let x = 0; x < W; x += 18)
      PX.zemin(c, z, x, H - 18, 18, false, true, true, true, koyu ? { carp: PX.KARO } : undefined);
    return sus;
  }
  const kisi = (c, k, x, y, t, yuru) =>
    PX.kahraman(c, k, x, y, k[0] === 'd' ? 16 : 24, { yon: 1, adim: yuru && t % 16 < 8 });

  /* Sahnedeki şeylere dokunma. yerler(): [{ x, y, w, h, vur, uze }] sahne biriminde. Düğme ve kartların üstünde çalışmaz, klavyenin durduğu düğme de odağını kaybetmez.
     Hareketi azaltmak isteyen cihazda kapalıdır. */
  function dokun(el, cv, o, yerler) {
    if (K.calm()) return;
    let ust = null;
    const bul = e => {
      if (
        !cv.isConnected ||
        (e.target !== cv && e.target.closest('a,button,input,summary,.bil,h1,.yd-ust,.yd-sayfa,.yd-son,#gerisi'))
      )
        return null;
      const r = cv.getBoundingClientRect(),
        k = cv.width / o / r.width,
        x = (e.clientX - r.left) * k,
        y = (e.clientY - r.top) * k;
      dokun.x = x;
      return yerler().find(q => x > q.x - 4 && x < q.x + q.w + 4 && y > q.y - 4 && y < q.y + q.h + 4) || null;
    };
    const L = [
      [
        'pointermove',
        e => {
          if (e.pointerType !== 'mouse') return;
          const q = bul(e);
          el.style.cursor = q ? 'pointer' : '';
          if (q && q.ad !== ust && q.uze) q.uze();
          ust = q && q.ad;
        },
      ],
      [
        'mousedown',
        e => {
          if (bul(e)) e.preventDefault();
        },
      ],
      [
        'click',
        e => {
          const q = bul(e);
          if (q) {
            K.unlockAudio();
            q.vur();
          }
        },
      ],
    ];
    const sil = () => {
      L.forEach(([a, f]) => el.removeEventListener(a, f));
      el.style.cursor = '';
    };
    L.forEach(([a, f]) => el.addEventListener(a, f));
    return sil;
  }
  /* esneyen süs: dokununca ezilip toparlanır, hafifçe yana sallanır */
  const yay = () => ({
    s: 0,
    v: 0,
    yon: 1,
    it(g) {
      this.v += g;
      this.yon = -this.yon;
    },
    adim() {
      this.v += -0.1 * this.s - 0.13 * this.v;
      this.s = Math.max(-0.3, Math.min(0.32, this.s + this.v));
      if (Math.abs(this.s) + Math.abs(this.v) < 0.002) this.s = this.v = 0;
    },
  });
  function esnek(c, q, x, g, y) {
    /* x, g: tabanın sol köşesi */
    if (!y.s) return PX.ciz(c, q[0], +q.slice(1), x, g - 18, 18, 18);
    c.save();
    c.translate(x + 9, g);
    c.transform(1 + y.s, 0, y.s * 0.6 * y.yon, 1 - y.s, 0, 0);
    PX.ciz(c, q[0], +q.slice(1), -9, -18, 18, 18);
    c.restore();
  }

  /* Kutlama sahnesi: karakter zıplar, paralar saçılır. bayrak: bölüm sonu */
  Y.kutla = (cv, ch, o) =>
    PX.hazir(() => {
      const k = K.skin(o.P).renk.k,
        para = [];
      let t0 = 0;
      sahne(cv, 84, (c, W, H, t) => {
        if (!t0) t0 = t;
        yer(c, ch, W, H);
        const g = H - 18,
          d = K.calm(),
          z = d ? 0 : Math.abs(Math.sin((t - t0) / 13)) * (o.zip || 14),
          en = o.para || 9;
        if (o.bayrak)
          [0.16, 0.84].forEach(u => {
            const x = (u * W - 9) | 0;
            PX.ciz(c, 't', 131, x, g - 18, 18, 18);
            PX.ciz(c, 't', 111 + (d ? 0 : ((t / 12) | 0) % 2), x, g - 36, 18, 18);
          });
        if (!d && o.para !== 0 && para.length < en && (t - t0) % (en > 9 ? 4 : 7) === 0)
          para.push({ x: W / 2, y: g - 20, vx: ((para.length % 9) - 4) * 0.42, vy: -2.7 - (para.length % 3) * 0.35 });
        for (const p of para) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.11;
          if (p.y > g - 10) {
            p.y = g - 10;
            p.vy *= -0.45;
            p.vx *= 0.8;
          }
          PX.ciz(c, 't', t % 30 < 15 ? 151 : 152, p.x - 9, p.y - 9, 18, 18);
        }
        kisi(c, k, W / 2, g - z, t, false);
      });
    });
  /* Oyuna bir şey ekleyen ders bitince: oyuncunun oyunu, yeni gelen şey en başta (my_game_scene.js) */
  Y.oyunum = (cv, ch, id, P) =>
    PX.hazir(() => {
      const sk = K.skin(P),
        O = root.OyunSahne,
        dur = K.calm();
      let s = null,
        t0 = 0;
      sahne(cv, 84, (c, W, H, t) => {
        if (!s || s.W !== W) {
          s = O.kur(P.done, id, W);
          s.zemin = PX.BOLUM[ch][0];
          t0 = t;
        }
        while (t0 < t) {
          t0++;
          if (!dur) O.adim(s);
        }
        yer(c, ch, W, H);
        O.ciz(c, s, H - 18, sk.renk.k, sk);
      });
    });
  const CARPI =
      '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    GERI = CARPI.replace(/<path.*\/>/, '<path d="M15 5l-7 7 7 7"/>');
  /* Üst çubuk. oran verilirse ortada ilerleme, verilmezse başlık. alt: sekmeli bir sayfanın alt sayfası, geri oku çizilir. */
  Y.ust = (ad, geri, o) => {
    o = o || {};
    return `<header class="yd-ust"><a href="#${esc(geri || '')}" aria-label="${o.alt ? T('Geri') : T('Kapat')}">${o.alt ? GERI : CARPI}</a>${o.sol || ''}${o.oran === undefined ? `<b>${ad}</b>` : `<span class="kareler" role="img" aria-label="${T('İlerleyiş')}"><b id="ydyol" style="width:${o.oran}%"></b></span>`}${o.sag || ''}</header>`;
  };

  const OK = CARPI.replace(/<path.*\/>/, '<path d="M9 5l7 7-7 7"/>');

  /* ---------- ana sayfa ---------- */
  const bugunBitti = (P, L_) =>
    K.G(P).bitir === K.today() || L_.some(l => P.done[l.id] > 1e6 && K.dstr(new Date(P.done[l.id])) === K.today());
  Y.hedef = P => {
    const L_ = root.LESSONS,
      d = K.daily(P),
      du = K.due(P).length,
      h = [
        {
          k: 'ders',
          ad: L_.every(l => P.done[l.id]) ? T('Bir dersi yeniden çöz') : T('Bir ders bitir'),
          ok: bugunBitti(P, L_),
        },
      ];
    if (d)
      h.push({
        k: 'gunluk',
        ad: T('Günün 3 sorusu'),
        not: d.ok.length && d.ok.length < 3 ? d.ok.length + '/3' : '',
        ok: d.ok.length === 3,
        git: 'gunluk',
      });
    if (du) h.push({ k: 'tekrar', ad: T('Eskilere dön'), not: T`${du} konu`, ok: false, git: 'tekrar' });
    else if (K.G(P).tek === K.today()) h.push({ k: 'tekrar', ad: T('Eskilere dön'), ok: true, git: 'tekrar' });
    return h;
  };
  /* günün bütün işleri ilk kez bitince bir kerelik kutlama */
  const kutlaGun = tamam => {
    if (tamam) {
      const gun = K.today();
      let e = '';
      try {
        e = localStorage.getItem('gdkoc.hedef');
        localStorage.setItem('gdkoc.hedef', gun);
      } catch (x) {
        e = gun;
      }
      if (e !== gun) {
        K.confetti(110);
        K.snd('seviye');
      }
    }
  };
  /* Ana sayfa: seçili karakter ortada durur, oklarla değişir. Günün işleri birer sandıktır, iş bitince açılır. */
  const acilan = P => {
    const a = (K.G(P).sandikac || '').split(' ');
    return a[0] === K.today() ? a.slice(1) : [];
  };
  const KAR = K.ITEMS.filter(i => i.slot === 'renk');
  let bakilan = null;
  const sandikHtml = (x, acik) => {
    const ic = PX.simge(acik ? 'd91' : 'd89'),
      y = `${ic}<b>${x.ad}</b>`;
    return x.ok
      ? acik
        ? `<li class="ok"><div>${y}<small>${T('bitti')}</small></div></li>`
        : `<li class="hazir"><button type="button" data-sandik="${x.k}">${y}<small>${T('Sandığı aç')}</small></button></li>`
      : `<li><a href="#${x.git}">${y}${x.not ? `<small>${x.not}</small>` : ''}</a></li>`;
  };
  /* Hiç ders bitirmemiş kişi sayılar yerine uygulamanın ne olduğunu okur. Aynı ekranın hazır kopyası sayfanın içinde durur: tools/build_site.js karsila */
  const tanis =
    L => `<h1>${PX.genis.matches ? T('Oyun yapmayı öğren') : T('Telefonda oyun yapmayı öğren')}</h1><p>${T('Kısa derslerde bir platform oyununun kodunu yazar, karakteri hemen oynatırsın. Hiç kod yazmamış olabilirsin, sıfırdan başlıyoruz.')}</p>
      <a class="btn big ye-git" href="#ders-${L.id}">${T('İlk derse başla')}</a><a class="btn ghost" href="#oyunum">${T('Önce oyunu dene')}</a>${root.DIL.diller()
        .filter(x => x !== root.DIL.kod)
        .map(
          x =>
            `<button type="button" class="btn ghost" data-dil="yok" data-kod="${x}" lang="${x}">${root.DIL.ad[x]}</button>`,
        )
        .join(
          '',
        )}<p class="muted">${T("Dilin adı GDScript. Yazdığın kod gerçek oyun motoru Godot'da da çalışır.")}</p>`;
  const sandiklar = (h, a, tamam) =>
    `<section class="band ye-san"><h2>${tamam ? T('Bugünlük tamam') : T('Bugünün sandıkları')}</h2><ul>${h.map(x => sandikHtml(x, a.includes(x.k))).join('')}</ul></section>`;
  function karakterHtml(o, { P, L, ch, ls, h, ileri, tamam, yeni }) {
    const L_ = root.LESSONS,
      ana = L_.filter(l => !l.secmeli),
      biten = ls.filter(l => P.done[l.id]).length,
      a = acilan(P);
    const say = [
      [ana.filter(l => P.done[l.id]).length + '/' + ana.length, T('ders')],
      [L_.reduce((n, l) => n + K.stars(P, l.id), 0), T('yıldız')],
      [K.unlocked(P).length + '/' + K.ITEMS.length, T('parça')],
    ];
    return `<section class="ye-ilk ye-kar${yeni ? ' ye-yeni' : ''}" style="--cc:${o.CH_COL[L.ch]}">${yeni ? '' : `<h1 class="sr">${T('Ana sayfa')}</h1>`}<div class="ye-sahne"><canvas aria-hidden="true"></canvas><button type="button" data-kar="-1" aria-label="${T('Önceki karakter')}">${OK}</button><button type="button" data-kar="1" aria-label="${T('Sonraki karakter')}">${OK}</button><p class="ye-ad" role="status"></p></div>
      <div class="ye-kart">${
        yeni
          ? tanis(L)
          : `<p class="ye-bol"><span>${esc(ch.title)}</span> <span>${biten}/${ls.length}</span></p><span class="sira" role="img" aria-label="${T`Bölümde ${ls.length} dersten ${biten} tanesi bitti`}">${ls.map(l => `<i class="${P.done[l.id] ? 'done' : ''} ${l === L ? 'bu' : ''}"></i>`).join('')}</span>
      <a class="btn big ye-git" href="#ders-${L.id}"><span>${ileri}<small>${esc(L.title)}</small></span></a>
      <dl class="ye-say">${say.map(([n, ad]) => `<div><dd>${n}</dd><dt>${ad}</dt></div>`).join('')}</dl>`
      }</div></section>${sandiklar(h, a, tamam)}`;
  }
  function karakterBagla(o, L) {
    const P = o.P(),
      ad = $('.ye-ad'),
      genis = PX.genis.matches;
    bakilan = K.skin(P).renk;
    let zip = 0,
      simdi = 0;
    const al = [-999, -999, -999, -999]; /* al: paranın alındığı an, biraz sonra geri gelir */
    const acik = () => K.unlocked(P).includes(bakilan),
      yaz = ilk => {
        ad.classList.toggle('kilit', !acik());
        ad.innerHTML = acik()
          ? ilk
            ? ''
            : esc(T(bakilan.ad))
          : `${o.V.IC.kilit}<span><b>${esc(T(bakilan.ad))}:</b> ${esc(T(bakilan.nasil))}</span>`;
      };
    yaz(1);
    o.main.querySelectorAll('[data-kar]').forEach(b => {
      b.onclick = () => {
        bakilan = KAR[(KAR.indexOf(bakilan) + +b.dataset.kar + KAR.length) % KAR.length];
        zip = 30;
        K.unlockAudio();
        if (acik()) {
          K.G(P).skin.renk = bakilan.id;
          o.save();
          K.snd('dokun', bakilan.id);
        } else K.snd('tik');
        yaz();
      };
    });
    o.main.querySelectorAll('[data-sandik]').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.sandik,
          a = acilan(P);
        if (a.includes(k)) return;
        b.disabled = true;
        K.unlockAudio();
        K.G(P).sandikac = [K.today(), ...a, k].join(' ');
        root.Efekt.dogru(b, 0, b);
        o.V.reward(() => K.addXp(P, 5));
        o.updateTop(2);
        const li = b.closest('li'),
          x = Y.hedef(P).find(q => q.k === k);
        li.outerHTML = sandikHtml(x, true);
        PX.simgeler(o.main);
        const s = $('.ye-san h2');
        s.tabIndex = -1;
        s.style.outline = 'none';
        s.focus({ preventScroll: true });
      };
    });
    const PARA = [
      [-46, 24],
      [46, 28],
      [-28, 13],
      [29, 15],
    ];
    PX.hazir(() => {
      const cv = $('.ye-sahne canvas'),
        buyuk = genis ? (innerHeight > 820 ? 5 : 4) : 3;
      let W0 = 0,
        kisa0 = 0;
      if (cv)
        sahne(
          cv,
          82,
          (c, W, H, t) => {
            const [z, gok] = PX.BOLUM[L.ch],
              koyu = PX.koyu(),
              g = H - 20,
              dur = K.calm(),
              boya = koyu ? { carp: PX.KARO } : undefined,
              k = bakilan.k,
              kisa = !genis && innerHeight <= 680 ? 10 : 0;
            /* kısa ekranda sahnenin üstü kesilir (style.css) */ if (zip) zip--;
            W0 = W;
            kisa0 = kisa;
            simdi = t;
            PX.gok(c, W, H, gok, H - 52, 48, -Math.round(W / 2), koyu ? PX.KOYU[gok] : undefined);
            for (let i = 0; i < 3; i++) PX.zemin(c, z, W / 2 - 27 + i * 18, g, 18, false, false, i > 0, i < 2, boya);
            const u = t % 170,
              y = dur ? 0 : zip ? Math.sin((zip / 30) * Math.PI) * 9 : u < 34 ? Math.sin((u / 34) * Math.PI) * 6 : 0;
            if (acik())
              PARA.forEach(([x, q], i) => {
                const a = t - al[i];
                if (a > 18 && a < 200) return;
                c.globalAlpha = a <= 18 ? 1 - a / 19 : Math.min(1, (a - 199) / 20);
                PX.ciz(
                  c,
                  't',
                  (t + i * 9) % 40 < 26 || dur ? 151 : 152,
                  W / 2 + x - 9,
                  q + kisa - 9 + (dur ? 0 : Math.sin(t / 22 + i) * 2) - (a <= 18 ? a * 0.8 : 0),
                  18,
                  18,
                );
                c.globalAlpha = 1;
              });
            PX.kahraman(c, k, W / 2, g - y, k[0] === 'd' ? 30 : 40, { yon: 1, carp: acik() ? undefined : '#20263d' });
          },
          buyuk,
        );
      /* karaktere dokununca zıplar, paralar toplanır. Dördü birden toplanınca sevinir. Yalnızca oyuncak, puan vermez. */
      if (cv)
        dokun(cv, cv, buyuk, () => [
          ...(acik()
            ? PARA.map(([x, q], i) => ({
                ad: i,
                x: W0 / 2 + x - 8,
                y: q + kisa0 - 8,
                w: 16,
                h: 16,
                yok: simdi - al[i] < 200,
                vur: () => {
                  al[i] = simdi;
                  const n = al.filter(a => simdi - a < 200).length;
                  K.snd('dokun', n === 4 ? 'elmas' : 'sikke', n - 1);
                  if (n === 4) zip = 30;
                },
              })).filter(p => !p.yok)
            : []),
          {
            ad: 'k',
            x: W0 / 2 - 16,
            y: 62 - 34,
            w: 32,
            h: 34,
            vur: () => {
              if (zip) return;
              zip = 30;
              K.snd('dokun', bakilan.id);
            },
          },
        ]);
    });
  }
  Y.ev = o => {
    const P = o.P(),
      L_ = root.LESSONS,
      next = o.V.sirada(),
      son = L_.find(l => l.id === P.last && !P.done[l.id]),
      L = son || next || L_[L_.length - 1],
      biten = L_.some(l => P.done[l.id]);
    const ch = root.CHAPTERS.find(x => x.id === L.ch),
      ls = L_.filter(l => l.ch === L.ch && !l.secmeli === !L.secmeli),
      h = Y.hedef(P),
      hn = h.filter(x => x.ok).length,
      genis = PX.genis.matches,
      tamam = hn === h.length,
      gor = son ? null : root.Atolye.oneri(P);
    h[0].git = 'ders-' + L.id;
    o.updateTop(biten ? 2 : 1);
    const ileri = next ? T('Devam et') : T('Dönüp bak');
    o.main.innerHTML =
      karakterHtml(o, { P, L, ch, ls, h, ileri, tamam, yeni: !biten }) +
      `${gor ? `<section class="band ye-gor"><p>${genis ? T('Sırada yarım saatlik bir Godot görevi var:') : T('Bilgisayarın yanında mı? Sırada yarım saatlik bir Godot görevi var:')} <b>${esc(gor.ad)}</b></p><div class="pad"><a class="btn" href="#proje-${gor.id}">${T('Göreve git')}</a><button type="button" class="btn ghost" id="sonra">${T('Şimdi değil')}</button></div></section>` : ''}
      ${genis ? `<section class="band ye-seri"><h2>${T('Bu hafta')}</h2>${o.V.hafta()}</section>` : ''}${root.Kurulum ? root.Kurulum.uyari(Object.keys(P.done).length) : ''}${o.V.surenler(L)}<p class="band ye-ser"><a href="#serbest">${T('Serbest alan')}</a> <span class="muted">${T('aklındakini boş sayfada dene')}</span></p>`;
    if (gor)
      $('#sonra').onclick = () => {
        root.Atolye.ertele(P, gor.id);
        o.save();
        Y.ev(o);
      };
    o.main.querySelectorAll('.ye-kart [data-kod]').forEach(b => {
      b.onclick = () => {
        if (root.DIL.sec(b.dataset.kod)) location.reload();
      };
    });
    o.V.chrome('');
    PX.simgeler(o.main);
    if (root.Kurulum) root.Kurulum.uyariBagla(o.main);
    karakterBagla(o, L);
    kutlaGun(tamam);
  };

  /* ---------- ders ---------- */
  /* p: app.js'in hazırladığı parçalar. Kimlikler eski ekranla aynıdır, düğmeleri app.js bağlar. */
  Y.dersHtml = p => `<div class="lesson yd-ders" style="--cc:${p.renk}">
    ${Y.ust('', p.geri, { oran: p.soru ? 6 : 38, sol: p.bil ? `<button type="button" id="ydgeri" aria-label="${T('Önceki bölüme dön')}" title="${T('Önceki bölüme dön')}" style="visibility:hidden">${GERI}</button>` : '', sag: `<button type="button" id="ydac" aria-expanded="false" aria-controls="ydmenu">${T('Yardım')}</button>` })}
    <h1 id="ydbas">${esc(p.baslik)}</h1>${p.not ? `<div class="band yd-not">${p.not}</div>` : ''}${p.ustte}
    ${p.bil ? `<section class="band bil" id="bil" ${p.soru ? '' : 'hidden'}>${p.soru}</section>` : ''}
    <div id="gerisi" ${p.soru ? 'hidden' : ''}>${p.govde}
      <div id="ydson" ${p.bitti ? '' : 'hidden'}>${p.son}</div>
      <div class="yd-alt"><button class="btn ghost" id="hint" type="button"></button><button class="btn ghost" id="ydsonra" type="button" hidden></button><button class="btn big" id="run" type="button">${p.calis}</button></div>
    </div>
    <section class="yd-sayfa" id="hintsec" hidden><header><h2 id="hinth"></h2><button type="button" class="btn ghost small" data-kapat>${T('Kapat')}</button></header>${p.ipucu}</section>
    <section class="yd-sayfa ust" id="ressec" role="status" hidden><div id="res"></div></section>
    <section class="yd-sayfa ust" id="ydmenu" hidden><header><h2>${T('Yardım')}</h2><button type="button" class="btn ghost small" data-kapat>${T('Kapat')}</button></header>${p.menu}${
      PX.genis.matches
        ? `<h3>${T('Klavye')}</h3><dl class="kisayol">${[
            ['Ctrl + Enter', T('Kodu çalıştır')],
            ['Ctrl + Z', T('Geri al')],
            ['1, 2, 3', T('Sorunun cevabını seç')],
            ['Esc', T('Açık kartı kapat')],
          ]
            .map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`)
            .join('')}</dl>`
        : ''
    }</section>
    <section class="yd-son" id="win" hidden></section>
  </div>`;
  const yol = n => {
    const e = $('#ydyol');
    if (e) e.style.width = n + '%';
  };
  let taban = 38;
  Y.ilerle = (cur, N) => {
    taban = 38 + (cur / N) * 62;
    if (!$('#gerisi').hidden) yol(taban);
  };
  Y.menu = () => {
    Y.kapat();
    $('#ydmenu').hidden = false;
    $('#ydac').setAttribute('aria-expanded', 'true');
  };
  /* kart kapatılınca alttaki çubukta kalan ikinci düğme: sonraki adım ya da ders */
  Y.sonra = (ad, git) => {
    const b = $('#ydsonra');
    b.hidden = !ad;
    $('#hint').hidden = !!ad;
    b.textContent = ad || '';
    b.onclick = git;
    b.className = 'btn ghost';
    $('#run').className = 'btn big';
  };
  Y.dersKur = () => {
    const kok = $('.yd-ders'),
      menu = $('#ydmenu'),
      ac = $('#ydac');
    const kapat = () => {
      kok.querySelectorAll('.yd-sayfa').forEach(s => {
        s.hidden = true;
      });
      ac.setAttribute('aria-expanded', 'false');
    };
    {
      const da = $('#defterac');
      if (da)
        da.onclick = () => {
          const d = $('#defter');
          Y.menu();
          d.open = true;
          $('summary', d).focus({ preventScroll: true });
          requestAnimationFrame(() => d.scrollIntoView({ block: 'start' }));
        };
    }
    ac.onclick = () => {
      const a = menu.hidden;
      kapat();
      menu.hidden = !a;
      if (a) $('[data-kapat]', menu).focus({ preventScroll: true });
      ac.classList.remove('bak');
      ac.setAttribute('aria-expanded', String(a));
    };
    kok.addEventListener('click', e => {
      if (e.target.closest('[data-kapat]')) kapat();
    });
    $('#cf').addEventListener('click', e => {
      if (e.target === $('#cf button')) {
        kapat();
      }
    });
    $('#onceki').addEventListener('click', kapat);
    $('#run').addEventListener(
      'click',
      () => {
        kapat();
      },
      true,
    );
    kok.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || $('#win').hidden === false) return;
      const a = kok.querySelector('.yd-sayfa:not([hidden])');
      if (!a) return;
      e.preventDefault();
      kapat();
      (a.id === 'ydmenu' ? ac : a.id === 'hintsec' ? $('#hint') : $('#run')).focus({ preventScroll: true });
    });
    /* bitiş ekranı açıkken arkadaki ders sekme tuşuyla gezilmez */
    const win = $('#win'),
      arka = $('#gerisi');
    new MutationObserver(() => {
      arka.inert = !win.hidden;
      ac.parentElement.inert = !win.hidden;
    }).observe(win, { attributes: true, attributeFilter: ['hidden'] });
    Y.kapat = kapat;
  };
  /* bilgisayarda tahmin sorusunun arkasındaki sahne */
  Y.fon = (ch, P) => {
    const f = document.createElement('div'),
      kok = $('.yd-ders');
    f.className = 'yd-fon';
    f.innerHTML = '<canvas aria-hidden="true"></canvas>';
    kok.prepend(f);
    PX.hazir(() => {
      const cv = $('canvas', f),
        k = K.skin(P).renk.k;
      if (!cv.isConnected) return;
      /* karakter zıplar (havada bir kez daha), kutudan para çıkar, süsler esner */
      const kis = { h: 0, v: 0, hak: 2, e: yay() },
        kutu = { h: 0, v: 0, n: 0 },
        sus = [0, 1, 2, 3].map(yay),
        para = [];
      let W = 0,
        H = 0,
        t0 = 0;
      const YER = [0.03, 0.27, 0.69, 0.93],
        kx = () => (W * 0.12) | 0,
        bx = () => (W * 0.84) | 0,
        g = () => H - 18;
      const ziplat = () => {
        if (!kis.hak) return;
        kis.hak--;
        kis.v = 3.1;
        K.snd('dokun', K.skin(P).renk.id, 1 - kis.hak);
      };
      const kutuVur = () => {
        const p = para[para.length - 1];
        if (p && p.t < 9) return;
        kutu.v = 1.7;
        kutu.n++;
        const tas = kutu.n % 5 === 0;
        para.push({ x: bx(), y: g() - 58, v: -2.6, t: 0, no: tas ? 67 : 0 });
        K.snd('dokun', tas ? 'elmas' : 'kutu', (kutu.n - 1) % 5);
        if (tas && kis.hak === 2) {
          kis.hak--;
          kis.v = 3.1;
        }
      };
      const adim = () => {
        kis.e.adim();
        sus.forEach(y => y.adim());
        if (kis.v || kis.h) {
          kis.h += kis.v;
          kis.v -= 0.17;
          if (kis.h <= 0) {
            kis.h = kis.v = 0;
            kis.hak = 2;
            kis.e.it(0.09);
          }
        }
        if (kutu.v || kutu.h) {
          kutu.h += kutu.v;
          kutu.v -= 0.28;
          if (kutu.h <= 0) kutu.h = kutu.v = 0;
        }
        for (const p of para) {
          p.t++;
          p.y += p.v;
          p.v += 0.13;
        }
        while (para.length && para[0].t > 38) para.shift();
      };
      sahne(
        cv,
        Math.ceil(Math.max(innerHeight, screen.height) / 4),
        (c, w, h, t) => {
          W = w;
          H = h;
          if (!t0) t0 = t;
          while (t0 < t) {
            t0++;
            adim();
          }
          const s = yer(c, ch, W, H),
            z = K.calm() ? 0 : Math.max(0, Math.sin(t / 22)) * 2;
          YER.forEach((u, i) => esnek(c, s[i % 2], (u * W) | 0, g(), sus[i]));
          PX.kahraman(c, k, kx(), g() - kis.h, k[0] === 'd' ? 16 : 24, {
            yon: dokun.x < kx() - 6 ? -1 : 1,
            en: 1 + kis.e.s,
            uz: 1 - kis.e.s,
          });
          for (const p of para) {
            c.globalAlpha = Math.min(1, (39 - p.t) / 10);
            PX.ciz(c, 't', p.no || (p.t % 12 < 6 ? 151 : 152), p.x, p.y, 18, 18);
            c.globalAlpha = 1;
          }
          PX.ciz(c, 't', 10, bx(), g() - 46 - z - kutu.h, 18, 18);
        },
        4,
      );
      dokun.x = 1e9;
      const birak = dokun(kok, cv, 4, () => [
        {
          ad: 'k',
          x: kx() - 11,
          y: g() - 24 - kis.h,
          w: 22,
          h: 24,
          vur: ziplat,
          uze: () => {
            if (!kis.h) kis.e.it(0.03);
          },
        },
        {
          ad: 'b',
          x: bx(),
          y: g() - 48,
          w: 18,
          h: 18,
          vur: kutuVur,
          uze: () => {
            if (!kutu.h) kutu.v = 0.7;
          },
        },
        ...YER.map((u, i) => ({
          ad: i,
          x: (u * W) | 0,
          y: g() - 18,
          w: 18,
          h: 18,
          vur: () => {
            sus[i].it(0.13);
            K.snd('dokun', PX.BOLUM[ch][2][i % 2]);
          },
          uze: () => sus[i].it(0.05),
        })),
      ]);
      f.birak = birak;
    });
  };
  /* Ekran değişince düğmelerin yeri aynı kalır. Çift dokunmanın ikincisi yeni düğmeye gitmesin diye kısa süre dokunuş alınmaz. */
  let durak = 0;
  const dokunma = ms => {
    durak = performance.now() + ms;
  };
  document.addEventListener(
    'click',
    e => {
      if (e.isTrusted && performance.now() < durak) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  /* basılı tutulan Enter tanıtımı baştan sona geçmesin */
  document.addEventListener(
    'keydown',
    e => {
      if (
        e.repeat &&
        (e.key === 'Enter' || e.key === ' ') &&
        e.target.closest &&
        e.target.closest('.yd-ders>#bil button')
      )
        e.preventDefault();
    },
    true,
  );
  /* Dersin bölümleri: konu > soru > "Nasıl çalışıyor?" > görev. Üst çubuktaki ok bir önceki bölüme ya da sayfaya döner. f yoksa ok görünmez. */
  Y.geri = f => {
    const b = $('#ydgeri');
    if (!b) return;
    b.style.visibility = f ? '' : 'hidden';
    b.onclick = f
      ? () => {
          dokunma(250);
          K.snd('tik');
          f();
        }
      : null;
  };
  let kay = 0,
    basS = 'sr'; /* görevden geriye bakılınca kaldığı yer */
  Y.soruda = h => {
    yol(20);
    scrollTo(0, 0);
    const b = $('h2', h);
    b.tabIndex = -1;
    b.focus({ preventScroll: true });
  };
  Y.goreve = h => {
    dokunma(450);
    h.hidden = true;
    h.innerHTML = '';
    h.classList.remove('konusu');
    const f = $('.yd-fon');
    if (f) {
      if (f.birak) f.birak();
      f.remove();
    }
    const bas = $('#ydbas');
    bas.className = basS;
    $('#gerisi').hidden = false;
    yol(taban);
    scrollTo(0, kay);
    bas.tabIndex = -1;
    bas.focus({ preventScroll: true });
    K.snd('tik');
  };
  Y.gorevKur = ilk => {
    kay = 0;
    basS = ilk ? 'sr' : '';
  };
  Y.gorevden = h => {
    kay = scrollY;
    const bas = $('#ydbas');
    basS = bas.className;
    if (document.activeElement) document.activeElement.blur();
    Y.kapat();
    bas.className = '';
    $('#gerisi').hidden = true;
    h.hidden = false;
  };
  const donBtn = `<button type="button" class="btn ghost" data-don></button>`,
    donBagla = (h, don) => {
      const b = $('[data-don]', h);
      if (b) {
        b.textContent = T('Göreve dön');
        b.onclick = don;
      }
    };
  /* tahmin sorusu cevaplandı: açıklama altta, altında Devam. don: görev daha önce açıldıysa oraya kestirme. yeni: az önce cevaplandı */
  Y.bildi = (h, ileri, don, yeni) => {
    h.classList.remove('konusu');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn big yd-devam';
    b.textContent = T('Devam');
    h.append(b);
    yol(24);
    b.onclick = ileri;
    if (don) {
      b.insertAdjacentHTML('afterend', donBtn);
      donBagla(h, don);
    }
    if (yeni) {
      b.focus({ preventScroll: true });
      b.scrollIntoView({ behavior: K.calm() ? 'auto' : 'smooth', block: 'end' });
    } else {
      scrollTo(0, 0);
      const t = $('h2', h);
      t.tabIndex = -1;
      t.focus({ preventScroll: true });
    }
  };

  /* Tahmin sorusundan önce konu: Defter'deki anlatım en çok iki sayfada. Alıştırma önerileri kod yazılmadan işe yaramaz, burada geçmez; hepsi Defter'de durur. */
  const SONRA =
    /^(Dene|Karşılaştır|Sayılarla oyna|Kendin oyna|Çantanı dene|Köşede dene|Try your bag|Try it in a corner|Sık yapılan .*|Try it|Compare|Play with the numbers|Play it yourself|(A|Two) common mistakes?)$/;
  Y.konuSayfa = L => {
    const t = document.createElement('template');
    t.innerHTML = L.konu.replace(/<div class="derin">[^]*$/, '');
    let at = false;
    const e = [...t.content.children].filter(x => {
      if (x.tagName === 'H4') at = SONRA.test(x.textContent.trim());
      return !at;
    });
    const n = x => x.textContent.length + (x.tagName === 'PRE' ? 80 : 30),
      top = e.reduce((a, x) => a + n(x), 0),
      html = a => a.map(x => x.outerHTML).join('');
    if (top < 720) return [html(e)];
    let iyi = 0,
      puan = 1e9,
      bas = 0;
    e.forEach((x, i) => {
      /* kod ve liste, kendisini anlatan paragraftan kopmaz */
      if (i && x.tagName !== 'PRE' && x.tagName !== 'UL' && e[i - 1].tagName !== 'H4') {
        const p = Math.abs(top - 2 * bas) + (x.tagName === 'H4' ? 0 : 350);
        if (p < puan) {
          puan = p;
          iyi = i;
        }
      }
      bas += n(x);
    });
    return iyi ? [html(e.slice(0, iyi)), html(e.slice(iyi))] : [html(e)];
  };
  let konuda = ['', 0]; /* pencere değişip ekran yeniden çizilirse aynı sayfada kalır */
  Y.konu = (h, L, { bit, don, sondan, ilk }) => {
    const S = Y.konuSayfa(L),
      son = S.length - 1;
    let i = sondan ? son : konuda[0] === L.id ? Math.min(konuda[1], son) : 0;
    const git = () => {
      h.classList.remove('konusu');
      konuda = ['', 0];
      dokunma(450);
      K.snd('tik');
      bit();
    };
    const ciz = sessiz => {
      konuda = [L.id, i];
      h.classList.add('konusu');
      h.innerHTML = `<h2 tabindex="-1">${T('Önce konu')}${son ? ` <small>${i + 1}/${son + 1}</small>` : ''}</h2><div class="prose">${S[i]}</div>${i === son ? `<p class="muted">${T("Bu anlatım Yardım'daki Defter'de de var. Takılınca dönüp bakabilirsin.")}</p>` : ''}<div class="ndug">${don ? donBtn : `<button type="button" class="btn ghost" data-gec>${T('Geç')}</button>`}<button type="button" class="btn big">${i === son ? T('Soruya geç') : T('Devam')}</button></div>`;
      h.querySelectorAll('.prose pre').forEach(p => {
        p.className = 'kod';
        p.innerHTML = root.Editor.hl(p.textContent);
      });
      if (don)
        donBagla(h, () => {
          konuda = ['', 0];
          don();
        });
      else $('[data-gec]', h).onclick = git;
      $('.ndug .big', h).onclick = () => {
        if (i === son) return git();
        i++;
        ciz();
        K.snd('tik');
      };
      Y.geri(
        i
          ? () => {
              i--;
              ciz();
            }
          : null,
      );
      yol(6 + i * 7);
      if (sessiz) return;
      dokunma(250);
      scrollTo(0, 0);
      $('h2', h).focus({ preventScroll: true });
    };
    ciz(ilk);
  };

  /* "Nasıl çalışıyor?": örnek kodun satırları sırayla yanar, altında ne yaptıkları yazar. Sonra göreve geçilir. */
  const nasilCik = N =>
    N.cikti === null ? '' : `<p class="muted">${T('Çıktı')}</p><pre class="console">${esc(N.cikti)}</pre>`;
  const nasilKod = N =>
    `<pre class="kod nkod">${N.kod
      .split('\n')
      .map(l => {
        const k = l.replace(/^\t+/, '');
        return `<span style="--g:${l.length - k.length}">${root.Editor.hl(k) || ' '}</span>`;
      })
      .join('')}</pre>`;
  Y.nasil = (h, N, { bit, adimda, ilk, geri, don }) => {
    const n = N.adim.length;
    let i = Math.min(ilk, n) - 1;
    h.classList.remove('konusu');
    h.innerHTML = `<h2 tabindex="-1">${T('Nasıl çalışıyor?')}</h2>${nasilKod(N)}<div class="nmetin prose" aria-live="polite">${N.adim.map((a, j) => `<div id="nas${j}"><p><span class="sr">${a[0] === a[1] ? T`${a[0]}. satır:` : T`${a[0]}-${a[1]}. satırlar:`} </span>${a[2]}</p>${j === n - 1 ? nasilCik(N) : ''}</div>`).join('')}</div><div class="ndug"><button type="button" class="btn ghost">${don ? T('Göreve dön') : T('Geç')}</button><button type="button" class="btn big"></button></div>`;
    const sat = [...h.querySelectorAll('.nkod span')],
      p = [...h.querySelectorAll('.nmetin>div')],
      [gec, ileri] = h.querySelectorAll('.ndug button');
    const ciz = sessiz => {
      const [a, b] = N.adim[i];
      sat.forEach((s, j) => {
        s.className = j >= a - 1 && j < b ? 'on' : '';
      });
      p.forEach((x, j) => {
        x.className = j === i ? 'on' : '';
        x.setAttribute('aria-hidden', String(j !== i));
      });
      if (adimda) adimda(i + 1);
      ileri.setAttribute('aria-describedby', 'nas' + i);
      if (!sessiz) dokunma(250);
      Y.geri(
        i
          ? () => {
              i--;
              ciz();
            }
          : geri,
      );
      ileri.textContent = i === n - 1 ? T('Göreve geç') : T('Devam');
      gec.hidden = i === n - 1;
      yol(24 + ((i + 1) / n) * 12);
      requestAnimationFrame(() => {
        const d = $('.ndug', h),
          m = p[i] && p[i].lastElementChild;
        if (!m) return;
        const y = sat.filter(s => s.className),
          sabit = getComputedStyle(d).position === 'fixed',
          yan = getComputedStyle($('.nmetin', h)).position === 'sticky',
          alt = (yan ? y[y.length - 1] : m).getBoundingClientRect().bottom,
          ust = y[0].getBoundingClientRect().top;
        scrollTo(
          0,
          Math.max(
            0,
            scrollY +
              Math.min(
                sabit ? alt - d.getBoundingClientRect().top + 10 : d.getBoundingClientRect().bottom + 28 - innerHeight,
                ust - 64,
              ),
          ),
        );
      }); /* küçük ekranda metin çubuğun, yanan satır üst çubuğun arkasında kalmasın */
    };
    ileri.onclick = () => {
      if (i === n - 1) return bit();
      i++;
      ciz();
      K.snd('tik');
    };
    gec.onclick = bit;
    dokunma(450);
    ciz(true);
    scrollTo(0, 0);
    ileri.focus({ preventScroll: true });
  };
  /* cevaplanmış soruya yeniden bakınca: aynı örnek, bütün adımlar alt alta */
  Y.nasilHtml = N =>
    `<div class="nasil"><h3>${T('Nasıl çalışıyor?')}</h3>${nasilKod(N)}<ol>${N.adim.map(a => `<li>${a[2]}</li>`).join('')}</ol>${nasilCik(N)}</div>`;

  /* Klavye: Ctrl + Enter kodu her yerden çalıştırır, 1-9 tahmin sorusunun şıkkını seçer. Yazı alanlarında karışmaz. */
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing || e.repeat || e.altKey || document.querySelector('dialog[open]')) return;
    const win = $('#win');
    if ((win && !win.hidden) || (e.target.closest && e.target.closest('input,textarea,select'))) return;
    if (e.ctrlKey || e.metaKey) {
      const b = $('#run'),
        g = $('#gerisi');
      if (e.key === 'Enter' && b && !b.disabled && !(g && g.hidden)) {
        e.preventDefault();
        b.click();
      }
      return;
    }
    if (/^[1-9]$/.test(e.key)) {
      const b = document.querySelectorAll('.yd-ders>#bil .siklar button')[e.key - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
    }
  });

  /* ---------- sonuç: testler sırayla yanar, karakter her birinde zıplar ---------- */
  Y.sonuc = async (res, src, ed, P, o) => {
    const box = $('#res'),
      kart = $('#ressec'),
      ce = res.compileError,
      hepsi = res.results || [],
      son = hepsi.some(x => x.step),
      eski = x => son && x.step < o.cur,
      r = hepsi.filter(x => !eski(x) || !x.ok),
      kotu = r.find(x => !x.ok),
      k = K.skin(P).renk.k;
    let zip = 99;
    kart.className = 'yd-sayfa ust';
    kart.hidden = false;
    const satir = ce ? ce.line : (r.find(x => x.line > 0) || {}).line || 0,
      git = satir && !(o.kur && !ce);
    ed.mark(satir);
    const duzelt = (bas, metin, kod) => {
      kart.classList.add('kotu');
      const n = r.filter(x => x.ok).length;
      box.querySelector('.yd-metin').innerHTML =
        `<h2>${bas}</h2><p>${metin}</p>${kod ? `<pre>${kod}</pre>` : ''}${r.length > 1 ? `<details><summary>${T`Bütün testler ${n}/${r.length}`}</summary><ul>${r.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : '✗'} ${esc(x.label)}</li>`).join('')}</ul></details>` : ''}${res.out && res.out.length ? `<details><summary>${T('Çıktı')}</summary><pre class="console">${esc(res.out.slice(0, 200).join('\n'))}</pre></details>` : ''}<button type="button" class="btn big">${git ? T`${satir}. satıra git` : o.kur ? T('Odaya dön') : T('Koda dön')}</button>`;
      $('.btn', box).onclick = () => {
        kart.hidden = true;
        if (git) {
          const d = $('#kurkod');
          if (d) d.open = true;
          ed.goto(satir);
        } else if (!o.kur) ed.odak();
      };
    };
    box.innerHTML = `<div class="yd-isik"><canvas aria-hidden="true"></canvas><ol>${r.map(() => '<li></li>').join('')}</ol></div><div class="yd-metin"></div>`;
    const cv = $('canvas', box);
    cv.style.width = '84px';
    cv.style.height = '84px';
    cv.width = cv.height = 84;
    PX.hazir(() => {
      const c = cv.getContext('2d'),
        dur = root.AppVis.loop(
          () => {
            zip++;
          },
          () => {
            if (!cv.isConnected) return dur();
            c.imageSmoothingEnabled = false;
            c.setTransform(3, 0, 0, 3, 0, 0);
            c.clearRect(0, 0, 28, 28);
            kisi(c, k, 14, 28 - (zip < 14 ? Math.sin((zip / 14) * Math.PI) * 5 : 0), zip, false);
          },
        );
    });
    if (ce) {
      K.snd('no');
      $('.yd-isik', box).hidden = true;
      return duzelt(
        satir ? T`${satir}. satırda bir sorun var` : T('Kodda bir sorun var'),
        esc(ce.msg),
        satir ? root.Editor.hl(src.split('\n')[satir - 1] || '') : '',
      );
    }
    const li = [...box.querySelectorAll('ol li')],
      m = $('.yd-metin', box),
      hiz = Math.min(420, 2200 / li.length);
    for (let i = 0; i < li.length; i++) {
      if (!r[i].ok && r[i] !== kotu) continue; /* yalnızca ilk takılan işaretlenir, gerisi boş kare kalır */
      m.innerHTML = `<h2>${esc(r[i].label)}</h2>`;
      await bekle(hiz * 0.6);
      if (o.bosa()) return;
      li[i].className = r[i].ok ? 'ok' : 'no';
      if (r[i].ok) {
        zip = 0;
        if (o.hit) o.hit(true);
        else K.snd('ok', Math.round((i * 12) / Math.max(4, li.length)));
      }
      await bekle(hiz * 0.4);
      if (o.bosa()) return;
    }
    if (kart.hidden) {
      Y.kapat();
      kart.hidden = false;
    } /* bu arada Yardım açıldıysa sonuç onun yerine gelir */
    if (kotu) {
      K.snd('no');
      const n = r.filter(x => x.ok).length;
      return duzelt(
        n ? T`${n} test tamam, ${r.length - n} kaldı` : T('Henüz olmadı'),
        `<b>${eski(kotu) ? T`${kotu.step + 1}. adımdan:` + ' ' : ''}${esc(kotu.label)}</b><br>` +
          (kotu.err
            ? esc(kotu.err)
            : kotu.ipucu
              ? esc(kotu.ipucu)
              : kotu.msg
                ? esc(kotu.msg)
                : kotu.exp !== undefined
                  ? T`${'<code>' + esc(kotu.exp) + '</code>'} olmalıydı, ${'<code>' + esc(kotu.got) + '</code>'} çıktı`
                  : ''),
      );
    }
    kart.classList.add('iyi');
    m.innerHTML = `<h2>${T('Hepsi geçti')}</h2>`;
    await bekle(650);
  };
  /* Bir adım bitti: aynı kartta sıradaki adım */
  Y.adim = o => {
    Y.kapat();
    const kart = $('#ressec'),
      ileri = T`${o.no + 1}. adıma geç`,
      git = () => {
        kart.hidden = true;
        o.git();
      };
    kart.className = 'yd-sayfa ust iyi';
    kart.hidden = false;
    $('#res .yd-metin').innerHTML =
      `<h2>${T`${o.no}. adım tamam`}${o.xp ? ` <span class="yd-art">+${o.xp} XP</span>` : ''}</h2><p>${o.metin}</p><button type="button" class="btn big" data-ileri>${ileri}</button>${o.dene ? `<button type="button" class="btn ghost" data-bak>${T('Önce sahnede dene')}</button>` : ''}`;
    $('#res [data-ileri]').onclick = git;
    const b = $('#res [data-bak]');
    if (b)
      b.onclick = () => {
        kart.hidden = true;
        Y.sonra(ileri, git);
        o.bak();
      };
  };

  /* ---------- bitiş ekranı ---------- */
  Y.kazan = async (L, r, o) => {
    const w = $('#win'),
      P = o.P,
      st = r.st,
      h = Y.hedef(P),
      hn = h.filter(x => x.ok).length,
      B = o.bolum;
    $('#ressec').hidden = true;
    yol(100);
    const git = o.nx ? 'ders-' + o.nx.id : '',
      gitAd = o.nx ? (B ? T('Sonraki bölüm') : T('Sonraki ders')) : T('Ana sayfa');
    w.hidden = false;
    w.scrollTop = 0;
    document.body.classList.add('yd-bitti');
    w.innerHTML = `<div class="yd-sahne"><canvas aria-hidden="true"></canvas></div><div class="yd-odul"><h2 tabindex="-1">${B ? T`${esc(B.ad)} bitti` : r.first ? (L.boss ? T`${esc(L.boss.ad)} yenildi` : L.zor ? T('Zor hâli de tamam') : o.isX ? T('Alıştırma tamam') : T('Ders tamam')) : r.xp ? T('Bir yıldız daha') : T('Yine oldu')}</h2>
      ${B ? `<p class="yd-bolum">${T`${B.ders} ders, ${B.yildiz} yıldız`}</p>` : ''}
      ${o.isX && !L.zor ? '' : `<div class="yd-yildiz" role="img" aria-label="${T`${K.stars(P, L.zor ? L.parent : L.id)} yıldız`}">${[0, 1, 2].map(i => `<i>${o.V.IC.star}</i>`).join('')}</div>`}
      ${r.xp ? `<p class="yd-xp">+<b>0</b> XP</p><p class="muted yd-neden">${r.why.map(([t, n]) => `${esc(T(t))} +${n}`).join(' · ')}</p>` : ''}
      ${o.eklendi ? `<p class="yd-ek">${o.eklendi}</p>` : ''}${o.isX ? '' : `<p class="yd-gun">${hn === h.length ? T('Bugünlük tamam') : T`Bugün ${hn}/${h.length}`}</p>`}
      ${o.nx ? `<p class="yd-ek">${T('Sırada')} <b>${esc(o.nx.title)}</b></p>` : ''}<a class="btn big" href="#${git}">${gitAd}</a>${o.dug.join('')}${o.son.map(([t], i) => `<button type="button" class="btn ghost" data-son="${i}">${T(t)}</button>`).join('')}
      <details><summary>${T('Bu derste')}</summary>${o.ek}</details></div>`;
    {
      const b = $('[data-bolum]', w);
      if (b) b.onclick = () => o.V.bolumSec(b.dataset.bolum);
    }
    w.querySelectorAll('[data-son]').forEach(b => {
      b.onclick = () => {
        w.hidden = true;
        document.body.classList.remove('yd-bitti');
        Y.sonra(gitAd, () => {
          location.hash = git;
        });
        o.git(o.son[+b.dataset.son][1]);
      };
    });
    const buyuk = B || (L.boss && r.first);
    if (o.oyunda) Y.oyunum($('.yd-sahne canvas', w), L.ch, L.id, P);
    else
      Y.kutla($('.yd-sahne canvas', w), L.ch, {
        P,
        zip: r.first ? 14 : 7,
        para: r.xp ? (buyuk ? 22 : 9) : 0,
        bayrak: !!B,
      });
    if (buyuk || r.xp) {
      K.snd(buyuk ? 'seviye' : 'win');
      root.Efekt.kutla(w, buyuk);
    }
    $('h2', w).focus({ preventScroll: true });
    const ys = [...w.querySelectorAll('.yd-yildiz i')];
    await bekle(!r.xp ? 350 : buyuk ? 1900 : 1000); /* yıldızlar melodinin bitişine denk gelsin */
    for (let i = 0; i < ys.length; i++)
      if ((st >> i) & 1) {
        if (!w.isConnected) return;
        ys[i].className = 'on';
        K.snd('yildiz', i);
        root.Efekt.yildiz(ys[i]);
        await bekle(260);
      }
    const x = $('.yd-xp b', w);
    if (x)
      for (let i = 1; i <= 14; i++) {
        x.textContent = Math.round((r.xp * i) / 14);
        if (i % 3 === 0) K.snd('tik');
        await bekle(32);
      }
  };
  root.YeniGorunum = Y;
})(window);

;
/* save_migration.js — dersler İngilizce adlara geçmeden önce yazılmış kayıtlı kodu yeni adlara çevirir.
   app.js her kayıtta bir kez çalıştırır (state.ad). Yorumlara dokunmaz; tabloda olmayan ad olduğu gibi kalır. */
(function (root) {
  'use strict';
  const T = new Map(
    'ACIK OPEN|ACILIYOR OPENING|KAPALI CLOSED|KILITLI LOCKED|ALTIN GOLD|ATIS_BEKLEME SHOOT_COOLDOWN|Altinlar Coins|Altinli Golden|Araba Car|AtesKilici FireSword|Ayarlar Settings|BEKLEME COOLDOWN|BOS EMPTY|BUTCE BUDGET|Balta Axe|Baslik Title|Bekleme Cooldown|Boya Paint|CAN HEALTH|Can Health|CanBar HealthBar|CanYazisi HealthLabel|Canli Creature|Cocuk Child|DALGALAR WAVES|DASH_BEKLEME DASH_COOLDOWN|DASH_HIZ DASH_SPEED|DASH_SURE DASH_TIME|DEVRIYE PATROL|DEVRIYE_HIZ PATROL_SPEED|DEVRIYE_MESAFE PATROL_DISTANCE|DOKUNULMAZ_SURE INVINCIBLE_TIME|DOLUM RELOAD_TIME|DON TURN|DONMA FREEZE_TIME|DON_HIZ TURN_SPEED|DUR STOP|DUSMAN_HIZ ENEMY_SPEED|DUSUS_KAT FALL_MULTIPLIER|DUVAR_ITME WALL_PUSH|Daire Circle|DemirKapi IronDoor|Devam Resume|Dunya World|Durum State|Dusman Enemy|DusmanVerisi EnemyData|Dusmanlar Enemies|Duvar Wall|EKRAN SCREEN|EZ SQUASH|El Hand|Envanter Inventory|Esya Item|EsyaVerisi ItemData|Etki Effect|Ev House|Fener Lantern|GERI_TEPME KNOCKBACK|GORUS SIGHT_RANGE|Ganimet Loot|HARF LETTERS|HAVADA AIRBORNE|HAVA_IVME AIR_ACCELERATION|HIZ SPEED|Havuz Pool|IKSIR POTION|ILERI_BAKIS LOOK_AHEAD|IVME ACCELERATION|Isik Light|Izgara Grid|KALP HEART|KAMERA_TAKIP CAMERA_FOLLOW|KARAR REASON|KAYMA SLIDE|KAYMA_HIZ SLIDE_SPEED|KILIT LOCK|KILIT_SURE LOCK_TIME|KIRMIZI RED|SARI YELLOW|YESIL GREEN|KOMBO_SURE COMBO_TIME|KOS RUN|KOSU RUN|KOVALA CHASE|KOVALAMA_HIZ CHASE_SPEED|Kalem Pen|Kalp Heart|Kapak Lid|Kapi Door|Kar Snow|Karakter Character|Kare Square|Kasa Safe|Kilic Sword|Kilit Lock|Kol Arm|Komut Command|KoyKomutu PlaceCommand|Kule Tower|Kutu Box|Kuyruk Queue|MAKS MAX|MAKS_CAN MAX_HEALTH|MAKS_DUSUS MAX_FALL_SPEED|MAKS_MERMI MAX_BULLETS|MAKS_ODA MAX_ROOMS|MERMI_HIZ BULLET_SPEED|MERMI_OMUR BULLET_LIFETIME|MermiVerisi BulletData|Mermiler Bullets|Mermi Bullet|Namlu Muzzle|Nokta Point|OLU DEAD|Oklar Arrows|Ork Orc|Oyun Game|Oyuncu Player|Oyuncular Players|PARLAMA FLASH|Pil Battery|SABLON TEMPLATE|SAG RIGHT|SALDIR ATTACK|SALDIRI_MESAFE ATTACK_RANGE|SALDIRI_SURE ATTACK_TIME|SARSINTI_AZALMA SHAKE_DECAY|SERSEM STUNNED|SEVIYE LEVEL|SEVIYE_BOYUT LEVEL_SIZE|SONME FADE|SURE DURATION|SURTUNME FRICTION|Sanal Virtual|Sandik Chest|Sayac Counter|SefOrk OrcChief|Sekil Shape|Silah Weapon|Skor Score|SonBoss FinalBoss|Sonuc Result|TAMPON BUFFER|TEPE_HIZ APEX_SPEED|TEPE_KAT APEX_MULTIPLIER|TOPARLA RECOVERY|Tarihce History|Torba Bag|Tuzak Trap|UYKU SLEEP|UZAT STRETCH|Veri Data|YERCEKIMI GRAVITY|YERDE GROUNDED|YOL PATH|YONLER DIRECTIONS|YUKSEKLIK HEIGHT|Yarasa Bat|Yay Bow|Yazi Text|Yonetici Manager|ZIPLAMA JUMP_VELOCITY|Zamanlayici TimerNode|Zehir Poison|Zirhli Armored|Ses Sound|Yarat Spawn|_aktif _active|_altin_alindi _on_gold_taken|_aralik _interval|_arttir _increase|_asagi _down|_bekleme _wait|_biri_oldu _on_someone_died|_birikim _accumulated|_bitir _finish|_bolum_sec _select_level|_bos _free|_dalgalar _waves|_degis _change|_dogan _spawned_count|_dusman_oldu _on_enemy_died|_eski _old|_gecmis _undo_stack|_gelecek _redo_stack|_gorevler _quests|_hareket _movement|_harita _map|_hasar _damage|_hucre _cell_size|_kaynak _source|_menzil _range|_ses _sound|_sira _heap|_sure _duration|_toplam _sum|_tur _kind|_uret _create|_yaz _write|_yazi _label|_yer _place|_zaman_doldu _on_timeout|_zirh _armor|ac open|_ac _open|aci angle|acik open_list|acildi opened|ad name|aday candidate|adet amount|adim step|adim_sayisi step_count|adlar names|ag net|agir heavy|agirlik weight|aktifler active_items|al take|alabilir can_take|alan area|ali ali|alindi taken|alt bottom|altin gold|altin_degisti gold_changed|altin_geldi gold_received|altyazi subtitle|anahtar key|ara search|aralik interval|aranan target|arkadan_mi is_behind|artir increase|asama phase|asil original|ates fire|ates_durumu fire_state|ates_et shoot|atis shot_timer|atis_kalan shot_cooldown_left|ayar setting|ayar_oku read_setting|azalt decrease|bagir shout|baglar connections|bakis facing|bant band|bar_genisligi bar_width|bas start|basamak digit|baslangic start|basili pressed|basla start_game|basti pressed_down|bedel cost|bekle wait|bekleme cooldown|ben my_pos|ben_x my_x|benim mine|bir_adim one_step|bir_fazla plus_one|birak release|birikim accumulated|biriktir accumulate|birlestir merge_lists|bitenler finished_ones|bitir finish|bitmis is_finished|bitti finished|blokla block|bloklandi blocked|bolge region|bolge_sayisi region_count|bolum level|bomba bomb|bos empty|bos_harita empty_map|bos_mu is_empty_slot|bosalt clear_all|bosluk gap|boss_dovusu boss_fight|boss_say count_bosses|boy height|boya paint|boylar sizes|boyut size|bul find_index|butce budget|buyu spell|buyu_yap cast_spell|cagri call_count|cakisir overlaps|caldi rang|calis work|calistir run_command|can health|can_bari health_bar|can_degisti health_changed|can_goster show_health|can_kazandi gained_health|can_metni health_text|can_orani health_ratio|can_rengi health_color|can_yaz write_health|can_yazisi health_label|canlar healths|canli alive|canli_dusmanlar living_enemies|canlilar living|canta bag|carp hit|carpan multiplier|carpim product|carpisma collision|cek pull|cevap answer|cevir convert|cift_say count_even|ciftsiz odd_one|cizim drawing|cocuk_sayisi child_total|cocuklar children|cogalt duplicate_items|cok many|coz solve|cozuldu solved|dakika minutes|dalga wave|dalga_yap make_wave|dalgalar waves|darbe blow|darbeler hits|dash_atiyor is_dashing|dash_bekleme dash_cooldown_left|dash_hakki can_dash|dash_hizi dash_speed|dash_kalan dash_time_left|dash_mesafe dash_distance|dash_olur can_start_dash|dash_sonu dash_end|deger value|degerler values|degisti changed|deneme attempts|derece degrees|derinlik depth|devriye patrol|diken spike|dikene_basti hit_spike|dinle listen|dinleyen listener|dizi list|dogan spawned_count|dogdu spawned|dogur spawn|doku_boyu texture_size|dokun touch|dokunulmaz invincible|dokuz_kare nine_cells|doldu filled|doldur fill|dolu full|doluyor filling|don turn|donma freeze_left|donma_suresi freeze_time_for|dugmeye_basildi on_button_pressed|durum state|durum_yazisi state_text|dusman enemy|dusman_guncelle update_enemy|dusman_oldu enemy_died|dusman_x enemy_x|dusmanlar enemies|dusme_hasari fall_damage|dusus fall_speed|dusus_suresi fall_time|duvar wall|duvar_hizi wall_speed|duvar_say count_walls|duvar_zipla wall_jump|duvarda on_wall|ece ece|efekt effect|ekip team|ekle add|ekran_kayma camera_shake_offset|ekranda_mi is_on_screen|eksik missing|eleman element|elit elite|emilen absorbed|emir command|en best|en_acil most_urgent|en_az least|en_az_para min_coins|en_buyuk largest|en_cok most|en_degerli most_valuable|en_fazla at_most|en_iyi best|en_iyi_canta best_bag|en_iyi_seri best_streak|en_kucuk smallest|en_kucukler smallest_items|en_onemli most_important|en_seri longest_streak|en_ucuz cheapest|en_ucuz_yol cheapest_path|en_ucuzu_al take_cheapest|en_yakin nearest|en_yakin_sandik nearest_chest|en_yakina_git go_to_nearest|enerji energy|es partner|esik threshold|eski old|esya item|esya_ekle add_item|esya_kullan use_item|esya_ver give_item|esyalar items|etiket tag|etki effect|etki_basladi effect_started|etki_bitti effect_ended|etki_ekle add_effect|etkiler effects|ev home|evre stage|evre_degisti stage_changed|ez squash|ezik squashed|faktoriyel factorial|fark difference|fark_eder is_noticeable|fici barrel|fiyat price|fiyatlar prices|ganimet loot|garanti guaranteed|gec change_state|gecen elapsed|gecenler passed|gecer_mi can_pass|gecici temp|gecmis history|gelecek upcoming|gelen incoming|gen width|genislik width|gerekli required|geri back|geri_al undo|geri_say countdown|geri_tepme knockback|gerisi rest|gez walk|gezilen visited|girdi_acik input_enabled|giris entrance|git go|gizli hidden_value|gor seen|gorev_bitti quest_finished|gorev_ekle add_quest|gorev_sayisi quest_count|gorulen seen|gorulenler seen_items|gorunur is_shown|goruyor can_see|goruyor_mu can_see|grup group|grupla group_by|guc power|guclendir power_up|gun day|gun_bitti day_ended|guncelle update|gunluk journal|hafiza memo|hak chances|halka ring|hamle move|harca spend|hareket movement|harita map|hasar damage|hasar_al take_damage|hasarlar damages|hat line|hava_hasari weather_damage|havada in_air|havuz pool|hazir ready_items|hedef target|hedef_bakis target_facing|hedef_gecerli is_target_valid|hedef_hiz target_speed|hedef_kirildi target_broken|hedef_sec choose_target|hedef_sirasi target_order|hedefler targets|hepsi_oldu all_dead|hepsini_dondur freeze_all|hiz speed|hiz_cizmesi speed_boots|hucre cell|ic inner|icinde inside|icinde_mi is_inside|iki_katina double_value|iki_tas two_stones|ikile twice|ikili_ara binary_search|ikiye_katla double_it|iksir potion|iksir_ic drink_potion|ileri forward|ileri_bak look_ahead|ilk first|ilk_adim first_step|ilk_bos first_free|ilk_buyuk first_greater|ilk_tekrar first_duplicate|in_asagi go_down|indi landed|indirim discount|indirimli discounted|inis landing|inis_sayisi landing_count|isabet hit_count|isi heat|isik light|isim name_text|isindi warmed_up|isler jobs|iste request|istek request|istekler requests|itme push|ivme acceleration|ivme_sec pick_acceleration|iyiles heal|iyilestir heal|iz trail|izle watch_enemy|kac_atis shots_needed|kac_gun days_needed|kac_karo tiles_needed|kac_tahmin guesses_needed|kac_tur turns_needed|kac_vurus hits_needed|kacan escaping|kacinci index_of|kadro roster|kalan remaining|kalip mold|kalkan shield|kalkan_yonu shield_direction|kam cam|kam_x cam_x|kamera camera|kamera_guncelle update_camera|kamera_x camera_x|kanat wing|kap container|kapasite capacity|kapi door|kapi_acildi door_opened|kapi_acilir door_opens|kapiya_dokun touch_door|kare tile|kare_listesi tile_list|kareler tiles|karo tile|kasa safe|kat multiplier|kaydet save|kayit record|kayit_adi save_name|kayma slide|kayma_hizi slide_speed|kaynak source|kaynak_x source_x|kaz dig|kazanan winner|kazanc earnings|kazandi won|kelime word|kelime_say count_words|kenar edge|kesilen cut|kez times|kilic sword|kilit lock_left|kilitli locked|kim who|kimden from_whom|kirik_at throw_broken|kok root|kol arm|kombo combo|kombo_kalan combo_time_left|kombo_puani combo_score|komsular neighbors|komut command|komutlar commands|konum position|konumlar positions|kopya copy|koridor corridor|kosu running|kosul condition|kritik critical|kucuk_cocuk smaller_child|kuleler towers|kullan use|kume group_set|kurban victim|kutu box|kutu_ac open_box|kutu_say count_boxes|kutular boxes|kuyruk queue|lamba lamp|liderler leaders|liste list|maddele bullet_points|maks max_value|maks_can max_health|maliyet cost|mayin_say count_mines|menu_kur build_menu|menzil reach|menzilde_mi is_in_range|merdiven stairs|merkez center|mermi bullet|mermi_degisti ammo_changed|mermi_hizi bullet_speed|mermi_isabet bullet_hit|mermi_noktasi muzzle_point|mermi_yeri bullet_spot|mermi_yurut move_bullets|mermiler bullets|mesafe distance|mesgul busy|metin text|metinden from_text|metne to_text|miknatis magnet|miktar amount|nabiz pulse|namlu muzzle|nereden came_from|notlar notes|oda room|oda_oy carve_room|odalar rooms|odul reward|odul_ver give_reward|odull rewarded|oku read|olay event|olaylar events|olcek stretch|oldu died|oldu_mu is_dead|oldurucu lethal|olen dead_one|olu_bolge dead_zone|olum death|omur lifetime|omurler lifetimes|on_floor on_floor|once before|onceki previous|oncelik priority|onde_mi is_ahead|one_al bring_to_front|onizle preview|onunde_mi is_in_front|oran ratio|orklar orcs|ork orc|orta mid|ortak shared|ortaklar common_items|ortalama average|oturt snap|oy carve|oylar votes|oynat play|oyuncu player|oyuncu_x player_x|para coins|para_toplandi coin_collected|paralar coin_list|parca piece|parlama flash_left|patla explode|patladi exploded|patlama explosion|piksel pixels|pil battery|pisir cook|puan score|puan_bildir report_score|puan_degisti score_changed|puan_ekle add_score|rakam_topla sum_digits|rapor report|rehber guide|rekor record_score|rekor_yaz write_record|renk color|sablon template|saga to_right|saglam solid|saldirabilir_mi can_attack|saldiran attacker|saldiri attack|sandik chest|sandik_ac open_chest|sandiklar chests|sans chance|sarjor magazine|sars shake|sarsinti shake|sarsinti_ayari shake_setting|satin_al buy|satir row|satirlar rows|say count_items|sayac counter|saydamlik opacity|sayi number|sayilar numbers|sayim tally|sec pick|sekme_ac open_tab|selam greeting|seri streak|sersem stunned|sert_indi landed_hard|ses sound|sessiz silent|seviye level|sifirla reset|sigar_mi fits|silah weapon|silahlar weapons|silinen removed|simdiki current|sinir limit|sinirla limit_speed|sira order|sira_bul find_rank|sirala sort_list|sirali sorted_list|sirali_mi is_sorted|sirayi_topla fix_heap|sirttan_mi is_backstab|skor score|skor_ekle add_score|skorlar scores|slime_oldu slime_died|sol left|sol_kenar left_edge|son last|son_hasar last_damage|son_kayit last_save|son_silah last_weapon|sonraki next_item|sonuc result|sonus fade|soyle say|soz promise|sure duration|sure_doldu time_up|surtun rub|surtunme friction|suru herd|surum version|sutun column|taban_hiz base_speed|tablo table|takas swap|takip follow|tamam done|tampon buffer|tarif recipe|tarihce history|tas stone|tasi move_to|tek_basim single_press|tekrar_eden duplicated|tekrar_gucu repeat_power|tekrar_var_mi has_duplicate|tekrarla repeat_text|telgraf telegraph|temizle clean|temizlendi cleared|tepede at_apex|ters reversed_list|tirman climb|toparla recover|topla sum_all|toplam total|toplam_agirlik total_weight|toplam_deger total_value|toplam_hasar total_damage|toplandi collected|torun_say count_descendants|travma trauma|tukendi depleted|tur kind|tur_say count_kinds|turdekiler items_of_kind|tus key|tus_birak release_key|tutar total_cost|tutun hold|ulasilan reached|uret create|uretilen created|us exponent|ust top|uygula apply|uygun suitable|uzaga far_away|uzak far|uzaklik distance|uzakliklar distances|uzunlar long_ones|var_mi exists|varsayilan default_value|ver give|veri data|veri_yap make_data|verilen given|vur hit|vurulan target_hit|vuruldu was_hit|vurus strike|vuruslar strikes|xp_seviye xp_level|yakin nearby|yakindakiler nearby_items|yakinlar near_ones|yakit fuel|yaklas approach|yanip_son blink|yap do_action|yarali wounded|yaricap radius|yas age|yasiyor_mu is_alive|yatay horizontal|yavasla slow_down|yay bow|yaz write|yazi label_text|yeni new_value|yeni_can new_health|yeni_dizi new_list|yeni_guc new_power|yeni_oyuncu new_player|yeni_puan new_score|yeni_rekor new_record|yeni_tampon new_buffer|yeni_vy new_vy|yer place|yer_bul find_place|yercekimi gravity|yerde on_ground|yerdeydi was_on_floor|yerler places|yeter_mi is_enough|yigin_mi is_heap|yildiz stars|yinele redo|yok missing|yol path|yol_bedeli path_cost|yol_bul find_path|yol_maliyeti path_cost|yol_say count_paths|yolu_cikar build_path|yon direction|yon_vektoru direction_vector|yuk height|yukari up|yukle load_game|yukseklik height|yukselt raise_level|yumusak smooth|yuru walk|yuvalar slots|yuzde percent|zamli raised_price|zaman time|zar dice|zar_sonucu dice_result|zehir poison|zemin ground|zemin_hizi ground_speed|zil bell|zil_cal ring_bell|zindan dungeon|zipla jump|zipla_turu jump_type|ziplama jump_velocity|ziplar jumps|ziplar_mi will_jump|zipliyor is_jumping|zirh armor|zirhli armored|ziyaret visited|zorluk difficulty|ilerle move_forward|saga_don turn_right|sola_don turn_left|onum_acik front_clear|sagim_acik right_clear|solum_acik left_clear|onum_guvenli front_safe|vida_al pick_up|vida_var has_screw|kapi_ac open_door|kapida at_door|kilit_ac unlock|sifre password|canta_bos bag_empty|nobetciler guards|ileri_git go_forward|kac how_many|sagim right_side|sag right|ogeler items|sozluk dictionary|digerleri others|hepsi all_items|kisi person|oyuncular players|karakterler characters|sinyal signal_name|gorev quest|gorevler quests|arayuz ui|ayarlar settings|muzik music|yaratik monster|kopru bridge|tuzak trap|top_say count_balls|slime slime|tabanca pistol|pompali shotgun|kovala chase|balta axe|kale castle|orman forest|odun wood|elf elf|buz ice|camur mud|mavi blue|beyaz white|kirmizi red|yesil green|asagi down|dur stop|ip rope|ada island|adalar islands|yine again|esneme squish|sapan slingshot|tek single|iki double|Sure Duration|sn sec|KARO TILEhedef_no|saldir attack|dusman_hizi enemy_velocity|_cikis _exit|_giris _enter|_devam _resume|_esyalar _items|cubugu_ciz draw_bar|vurul get_hit|dondur freeze|donuk frozen|dost friend|CanBileseni HealthComponent|HasarKutusu HitBox|esya_sec choose_item|hasar_ver_ve_ses_cal deal_damage_and_play_sound|hazir_can ready_health|iki_kat twice|kapi_acik door_open|kapiyi_ac open_door|menu_ac open_menu|mermi_olustur spawn_bullet|not_defteri notebook|Olaylar Events|oyun_bitti game_over|parla glow|renk1 color1|renk2 color2|Tabela Scoreboard|UcanAtesEdenDusman FlyingShootingEnemy|zipzip hop_twice|Arayuz UI|BOYUT CELL|baska other_func|bulundu found|buton button|karistir shuffle|kapi_kapali door_closed|tahmin estimate|izgara grid|FIYAT PRICE|bitis end|ucler triples|yumusat smooth|uyari warning|savas battle|ucan flying|dil lang'
      .split('|')
      .map(x => x.split(' ')),
  );
  const OZEL = {
    'butce': { 'istek': 'requested', 'en': 'width' },
    'grup': { 'puan': 'points', 'ad': 'enemy_name' },
    'arayuz': { 'maks': 'maximum' },
    'oda-kurye': { 'aranan': 'wanted', 'tur': 'trip', 'boy': 'trip_length', 'en': 'shortest', 'bul': 'find_tiles' },
    'oda-uzunsalon': { 'yon': 'dir' },
    'final': { 'gelen': 'received' },
    'oncelik': { 'boyut': 'count_left' },
    'izgara': { 'boyut': 'cell_width' },
    'sayma': { 'kalkan': 'kalkan', 'iksir': 'iksir', 'ok': 'ok' },
    'metin': { 'Yay': 'Yay', 'Can': 'Can', 'kat': 'floor_no' },
    'ayikla': { 'Can': 'Can' },
    'while': { 'kat': 'floor_no', 'tur': 'turn_no' },
    'ozyineleme': { 'kat': 'floor_no' },
    'boss-t': { 'tur': 'turn_no' },
    'dongu': { 'tur': 'turn_count' },
    'kabarcik': { 'tur': 'pass_no' },
    'yuru': { 'kare': 'frame' },
    'esneme': { 'kareler': 'frames' },
    'intfloat': { 'kare': 'frame' },
    'ikili': { 'alt': 'low', 'ust': 'high' },
    'oda-kat': { 'alt': 'low', 'ust': 'high' },
    'dash': { 'bas': 'press' },
    'yumusat': { 'son': 'end' },
    'oda-sayim': { 'sayi': 'count' },
    'oda-atla': { 'sayi': 'count' },
    'ganimet': { 'bos': 'misses' },
    'toplama': { 'gelen': 'received' },
    'bellek': { 'tutar': 'amount', 'yok': 'impossible' },
    'sinyal': { 'kayit': 'log_entries' },
    'oda-ikirobot': { 'yap': 'run_command' },
    'komut': { 'yap': 'execute', 'geri': 'revert', '_hucre': '_cell' },
    'oda-gerial': { 'geri': 'revert' },
    'lambda': { 'en': 'best_item' },
    'boss-b': { 'yer': 'pos_x', '_yer': '_pos_x' },
    'dalga': { '_sira': '_index' },
    'astar': { 'yeni': 'new_cost' },
    'durum': { 'yeni': 'new_state' },
  };
  const HIZ = ['ates', 'dusman', 'vurus', 'butce', 'final', 'boss-m'];
  const ad = (w, id, nokta) => {
    const o = OZEL[id];
    if (o && o[w]) return o[w];
    if (w === 'hiz' && nokta && HIZ.includes(id)) return 'velocity';
    return T.get(w) || w;
  };
  root.adCevir = (src, id) => {
    let on = '';
    if (id === 'durum') src = src.replace(/"cikis:/g, '"exit:').replace(/"giris:/g, '"enter:');
    if (id === 'kalitim') src = src.replace(/"Kılıç"/g, '"Sword"').replace(/"Ateş Kılıcı"/g, '"Fire Sword"');
    if (id === 'referans') src = src.replace(/"meşale"/g, '"torch"');
    return src.replace(
      /#[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[A-Za-z_]\w*|[\s\S]/g,
      (t, k) => {
        const o = on;
        on = t;
        if (t[0] === '#') return t;
        if (t[0] === '"' || t[0] === "'") {
          const m = /^(["'])([A-Za-z_]\w*)\1$/.exec(t);
          if (!m || (/\bprints?\($/.test(src.slice(Math.max(0, k - 8), k)) && src[k + t.length] === ')')) return t;
          return m[1] + ad(m[2], id, true) + m[1];
        }
        return /^[A-Za-z_]/.test(t) ? ad(t, id, o === '.') : t;
      },
    );
  };
  /* birleşen dersler: { eski: yeni }. Eski dersin kaydı yenisine geçer, kazanılan hiçbir şey geri alınmaz. İkinci kez çağrılınca yapacak işi kalmaz. */
  const TASI = { agirdusus: 'ziphis', lambda: 'filtre' };
  const UC =
    '\n\nfunc target_order(d: Array) -> Array:\n\treturn []\n\nfunc apply(value: int, effects: Array) -> int:\n\treturn value\n';
  root.dersTasi = P => {
    const d = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
      g = d(P.g),
      kod = d(P.code),
      en = (a, b) => (a === undefined ? b : b === undefined ? a : Math.max(a, b)),
      bit = (a, b) => (a || 0) | (b || 0);
    const eskiVar = Object.keys(TASI).filter(e =>
      [
        P.done,
        P.code,
        P.hints,
        P.step,
        P.xs,
        P.yine,
        P.eski,
        P.bil,
        P.kiyas,
        P.extra,
        g.st,
        g.srs,
        g.ok,
        g.tries,
        g.sol,
        g.zor,
      ].some(o => d(o)[e] !== undefined || Object.keys(d(o)).some(k => k.startsWith(e + ':'))),
    );
    const ek =
      Object.keys(kod).includes('filtre') && typeof kod.filtre === 'string' && !/func target_order\b/.test(kod.filtre);
    /* yalnız ilk yarısı bitmiş ders bitmiş kalır, açılınca eklenen ilk adımdan başlar; o adımların XP'si yeniden verilmez */
    const ac = (id, adim, N) => {
      if (!d(P.done)[id]) return;
      P.yine = Object.assign({}, d(P.yine), { [id]: 1 });
      P.xs = Object.assign({}, d(P.xs), { [id]: N });
      P.step = Object.assign({}, d(P.step), { [id]: adim });
    };
    if (ek && !/func target_order\b/.test(typeof kod.lambda === 'string' ? kod.lambda : '')) ac('filtre', 1, 3);
    if (ek)
      kod.filtre =
        kod.filtre.trimEnd() +
        (typeof kod.lambda === 'string' && /func target_order\b/.test(kod.lambda)
          ? '\n\n' + kod.lambda.replace(/^extends[^\n]*\n+/, '')
          : UC);
    else if (typeof kod.lambda === 'string' && kod.filtre === undefined)
      kod.filtre =
        'extends Node\n\nfunc living_enemies(healths: Array) -> Array:\n\treturn []\n\nfunc double_value(list: Array) -> Array:\n\treturn []\n\n' +
        kod.lambda.replace(/^extends[^\n]*\n+/, '');
    if (typeof kod.agirdusus === 'string')
      kod.ziphis = kod.agirdusus; /* ağır düşüşün kodu zıplama hesabını zaten içeriyor */
    /* "Zıplamayı histen kur"u eski haliyle geçen kodda çarpan satırları yok */
    else if (typeof kod.ziphis === 'string' && !/\bmultiplier\b|MAX_FALL_SPEED/.test(kod.ziphis))
      kod.ziphis = kod.ziphis.replace(/^([ \t]*)velocity\.y \+= GRAVITY \* delta[ \t]*$/m, (m, t) => {
        ac('ziphis', 3, 6);
        return t + 'var multiplier = 1.0\n' + t + 'velocity.y += GRAVITY * multiplier * delta';
      });
    if (typeof d(g.ok).agirdusus === 'string') g.ok.ziphis = g.ok.agirdusus;
    for (const e of eskiVar) {
      const y = TASI[e];
      for (const [o, f] of [
        [P.done, (a, b) => (a === undefined ? b : b === undefined ? a : Math.min(a, b))],
        [P.bil, en],
        [g.st, bit],
        [P.kiyas, (a, b) => a || b],
        [g.zor, en],
        [g.tries, en],
        [g.sol, en],
      ])
        if (d(o)[e] !== undefined) o[y] = f(o[y], o[e]);
      if (Array.isArray(d(P.extra)[e]))
        P.extra[y] = [
          ...(Array.isArray(P.extra[y]) ? P.extra[y] : []),
          ...P.extra[e].map(x => Object.assign({}, x, { parent: y })),
        ];
      if (d(d(g.srs)[e]).t && !g.srs[y]) g.srs[y] = g.srs[e];
      if (e === 'agirdusus' && typeof d(P.step)[e] === 'number')
        P.step[y] = 3 + P.step[e]; /* ağır düşüşün üç adımı ziphis'in 4-6. adımı oldu */
      for (const o of [
        P.done,
        P.code,
        P.hints,
        P.step,
        P.xs,
        P.yine,
        P.eski,
        P.bil,
        P.kiyas,
        P.extra,
        g.st,
        g.srs,
        g.ok,
        g.tries,
        g.sol,
        g.zor,
      ])
        for (const k of Object.keys(d(o))) if (k === e || k.startsWith(e + ':')) delete o[k];
      if (g.daily && Array.isArray(g.daily.q) && g.daily.q.some(q => Array.isArray(q) && q[1] === e)) delete g.daily;
      if (P.last === e) P.last = y;
    }
    return P;
  };
  /* final 7 adımdan 13 adıma bölündü: biten adım sayısı ve ipucu yerleri yeni adımlara taşınır */
  const FB = [0, 2, 4, 5, 7, 9, 11, 13];
  const finalBol = P => {
    for (const o of [P.step, P.xs])
      if (o && typeof o.final === 'number') o.final = FB[Math.max(0, Math.min(7, Math.floor(o.final)))] || 0;
    if (P.hints) {
      const h = {};
      for (const k of Object.keys(P.hints))
        if (/^final:\d+$/.test(k)) {
          h['final:' + (FB[+k.slice(6)] || 0)] = P.hints[k];
          delete P.hints[k];
        }
      Object.assign(P.hints, h);
    }
    P.ad = 3;
    return P;
  };
  /* kayıttaki bütün kodları bir kez çevirir; ikinci kez çağrılınca dokunmaz */
  root.adGecir = P => {
    if (P.ad >= 3) return P;
    if (P.ad === 2) return finalBol(P);
    /* ikinci tur: ilk çeviride yanlış seçilmiş adlar */
    const IKI = {
      kosul: { degrees: 'grade' },
      dongu: { tile_list: 'squares' },
      sayma: { most: 'most_common' },
      sahneuret: { most: 'max_count', dead_one: 'dead_count' },
      arayuz: { open_list: 'is_open' },
      ganimet: { shot_timer: 'roll' },
      dusman: { TURN: 'RETURN', TURN_SPEED: 'RETURN_SPEED' },
      final: { TURN: 'RETURN', TURN_SPEED: 'RETURN_SPEED' },
      'oda-merdiven': { digit: 'climb_step' },
      'oda-supurge': { fix_heap: 'sweep_row' },
    };
    const iki = (src, id) => {
      const m = IKI[id];
      if (id === 'erken') src = src.replace(/"olu"/g, '"dead"').replace(/"mermi yok"/g, '"no_ammo"');
      return m ? src.replace(/\b[A-Za-z_]\w*\b/g, w => (Object.hasOwn(m, w) ? m[w] : w)) : src;
    };
    /* ek alıştırmaların (x…) testleri kendi adlarını kullanır, onlara dokunulmaz */
    for (const o of [P.code, P.eski, P.g && P.g.ok])
      for (const id in o || {})
        if (typeof o[id] === 'string' && !/^x[0-9a-z]{7,}$/.test(id))
          o[id] = iki(P.ad ? o[id] : root.adCevir(o[id], id), id);
    return finalBol(P);
  };
})(typeof window !== 'undefined' ? window : globalThis);

;
/* install.js — yalnızca ayrı web sürümünde yüklenir: internetsiz çalışma, güncelleme ve ana ekrana ekleme */
(function (root) {
  'use strict';
  const T = root.T,
    ekranda = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  /* uygulamanın açıklaması da seçilen dilde olsun */
  if (root.DIL.kod === 'en') {
    const m = document.querySelector('link[rel=manifest]');
    if (m) m.href = 'manifest.en.webmanifest';
  }
  let istem = null,
    ciz = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    istem = e;
    if (ciz) ciz();
  });
  const HAFTA = 7 * 864e5,
    son = k => {
      try {
        return +localStorage.getItem(k) || 0;
      } catch (e) {
        return 0;
      }
    };
  root.Kurulum = {
    /* iPhone tarayıcısı uzun süre açılmayan sitenin kaydını silebilir. Üç dersten sonra, son yedek ya da "Sonra" bir haftadan eskiyse ana sayfada hatırlatılır */
    uyari(n) {
      if (ekranda || !ios || n < 3 || Date.now() - Math.max(son('gdkoc.yedek'), son('gdkoc.yedeksonra')) < HAFTA)
        return '';
      return `<section class="band ye-yedek"><h2>${T('İlerlemeni koru')}</h2><p>${T('Buraya 7 gün uğramazsan iPhone ilerlemeni silebilir. Yedeğini al, istersen uygulamayı ana ekranına ekle.')}</p><div class="acts"><a class="btn" href="#yedek">${T('Yedek al')}</a><button type="button" class="btn ghost" data-sonra>${T('Sonra')}</button></div></section>`;
    },
    uyariBagla(m) {
      const b = m.querySelector('[data-sonra]');
      if (b)
        b.onclick = () => {
          try {
            localStorage.setItem('gdkoc.yedeksonra', Date.now());
          } catch (e) {
            /* kayıt kapalı */
          }
          b.closest('section').remove();
        };
    },
    /* Ayarlar sayfasındaki bölüm */
    koy(h) {
      if (ekranda) {
        h.innerHTML = '';
        return;
      }
      const pc = !ios && matchMedia('(hover: hover) and (pointer: fine)').matches;
      h.innerHTML = `<h2>${pc ? T('Bilgisayarına ekle') : T('Telefonuna ekle')}</h2><p>${pc ? T('Eklersen kendi penceresinde açılır ve internetsiz de çalışır.') : T('Ana ekrana eklersen tam ekran açılır ve internetsiz de çalışır.')}</p>${ios ? `<ol><li>${T("Safari'de Paylaş düğmesine dokun.")}</li><li>${T('"Ana Ekrana Ekle"yi seç.')}</li></ol><p class="muted">${T("Ana ekrandaki uygulama ilerlemeni Safari'den ayrı tutar. Burada ders bitirdiysen önce yedeğini al, orada geri yükle.")}</p>` : '<button type="button" class="btn ghost" hidden></button>'}`;
      const b = h.querySelector('button');
      if (!b) return;
      ciz = () => {
        if (!istem || !b.isConnected) return;
        b.hidden = false;
        b.textContent = T('Ekle');
        b.onclick = () => {
          istem.prompt();
          istem = null;
          b.hidden = true;
        };
      };
      ciz();
    },
  };
  if (navigator.storage && navigator.storage.persist && ekranda) navigator.storage.persist().catch(() => {});
  if (!('serviceWorker' in navigator)) return;
  let yenile = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (yenile) location.reload();
  });
  /* Sayfa yenilendiyse eski sw.js zaten inmiş yeni sürümü vermiştir: o zaman şerit çıkmaz, yeni sw.js de sessizce geçer */
  const guncelMi = () =>
    new Promise(ok => {
      const k = new MessageChannel();
      k.port1.onmessage = e => ok(!!e.data);
      setTimeout(ok, 2000, false);
      navigator.serviceWorker.controller.postMessage('hangi', [k.port2]);
    });
  addEventListener('load', async () => {
    if (root.IlkPaket) await root.IlkPaket.inince();
    let r;
    try {
      r = await navigator.serviceWorker.register('sw.js');
    } catch (e) {
      return;
    }
    const haber = w => {
      if (document.getElementById('yenisurum')) return;
      const p = document.createElement('p');
      p.id = 'yenisurum';
      p.setAttribute('role', 'status');
      p.textContent = T('Yeni sürüm hazır.') + ' ';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn small';
      b.textContent = T('Yenile');
      b.onclick = () => {
        if (!r.waiting) return location.reload();
        /* öbür sekme yeni sürüme geçmiş */ yenile = true;
        r.waiting.postMessage('gec');
        /* eski sw.js yerini hemen bırakmazsa da yenilenen sayfa yeni sürümle açılır */
        setTimeout(() => location.reload(), 1500);
      };
      p.append(b);
      document.getElementById('top').after(p);
    };
    if (r.waiting) {
      if (navigator.serviceWorker.controller && (await guncelMi())) r.waiting && r.waiting.postMessage('gec');
      else haber(r.waiting);
    }
    r.addEventListener('updatefound', () => {
      const w = r.installing;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) haber(w);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) r.update().catch(() => {});
    });
  });
})(window);

;
/* app.js — arayüz, editör, görseller, ilerleme, Claude */
{
  window.DIL.uygula(true);
  const GD = window.GD,
    EN = window.GDEngine,
    K = window.KOC;
  const LESSONS = window.LESSONS || [],
    CHAPTERS = window.CHAPTERS || [];
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const inl = s =>
    esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
      .replace(/\n/g, '<br>');
  const codeify = s =>
    String(s)
      .split(/```[a-zA-Z]*\n?/)
      .map((p, i) => (i % 2 ? '<pre><code>' + esc(p.replace(/\n$/, '')) + '</code></pre>' : inl(p)))
      .join('');
  /* --cc bölümün yazı rengi, --cb dolgu rengi */
  const CH_COL = Object.fromEntries('eudhtkamosbgrnlc'.split('').map(k => [k, `var(--c-${k});--cb:var(--b-${k})`]));
  const main = $('#main'),
    ANA = LESSONS.filter(l => !l.secmeli);

  /* ---------- ilerleme ---------- */
  const KEY = 'gdkoc.v1';
  let P = { v: 1, done: {}, code: {}, hints: {}, extra: {}, step: {}, last: null, t: 0 };
  /* taban: bu sekmenin en son okuduğu ya da yazdığı kayıt. Depoda başkası duruyorsa başka bir sekme yazmıştır. */
  let taban = null;
  /* çeviri ertelendiyse: ana sayfanın baktığı yarım kalan derslerin kodu, eski kayıtta ise bütün dersler hemen çevrilir */
  const cevirDers = p => {
    p = p || {};
    const y = Object.assign({}, p.code, p.step),
      d = p.done || {};
    window.DIL.tamamla(Object.keys(d).length && !(p.ad >= 3) ? undefined : Object.keys(y).filter(id => !d[id]));
  };
  try {
    taban = localStorage.getItem(KEY);
    if (taban) {
      const p = JSON.parse(taban);
      cevirDers(p);
      P = Object.assign(P, K.temizle(p));
    }
  } catch (e) {
    /* yok */
  }
  window.adGecir(P);
  /* cihaza yazılamayan ilerleme sekmede duruyorsa (i18n.js kayitAl) onu da kat */
  let sekmeden = false;
  try {
    const s = DIL.kayitAl();
    if (s) {
      sekmeden = true;
      const p = JSON.parse(s);
      cevirDers(p);
      const o = Object.assign(
        { v: 1, done: {}, code: {}, hints: {}, extra: {}, step: {}, last: null, t: 0 },
        K.temizle(p),
      );
      window.adGecir(o);
      if (taban) {
        K.G(P);
        K.G(o);
        P = K.sifirli(o, P) || K.merge(o, P, (o.t || 0) >= (P.t || 0), true);
      } else P = o;
    }
  } catch (e) {
    /* bozuk */
  }
  const T0 = P.t || 0; /* bulutla karşılaştırma için açılıştaki zaman */
  let dbDoc = null,
    saveTimer = 0,
    writing = Promise.resolve();
  /* kayıt durumu: null henüz denenmedi, sayı son başarılı kaydın zamanı, false kaydedilemedi */
  const KAYIT = {
    yerel: null,
    bulut: null,
    sekme: false,
  }; /* sekme: cihaza yazılamadı ama sekme açık kaldıkça duruyor */
  if (sekmeden) {
    KAYIT.yerel = false;
    KAYIT.sekme = true;
    setTimeout(yerelYaz);
  } /* depo açıldıysa cihaza geçer, açılmadıysa uyarı görünür */
  /* P ve P.g'yi elinde tutan ekranlar var, o yüzden içleri değişir, kendileri kalır */
  function yerlestir(m) {
    const g = P.g,
      h = m.g;
    if (g && h && g !== h) {
      for (const k of Object.keys(g)) delete g[k];
      Object.assign(g, h);
      m.g = g;
    }
    if (m !== P) {
      for (const k of Object.keys(P)) delete P[k];
      Object.assign(P, m);
    }
  }
  /* başka sekmenin yazdıklarını kat. Bu sekmede değişmemiş kod ötekinden alınır. */
  function katil(m, yeniMi) {
    let o,
      t = {};
    try {
      o = K.temizle(JSON.parse(m));
      t = JSON.parse(taban || '{}').code || {};
    } catch (e) {
      return false;
    }
    if (!o) return false;
    window.adGecir(o);
    K.G(P);
    K.G(o);
    const son = K.sifirli(P, o);
    if (son) {
      if (son === o) yerlestir(o);
      taban = m;
      return son === o ? true : 'eski';
    }
    const r = K.merge(P, o, yeniMi, true);
    for (const id in o.code)
      if (P.code[id] === t[id]) r.code[id] = o.code[id];
      else if (P.code[id] !== undefined) r.code[id] = P.code[id];
    yerlestir(r);
    taban = m;
    return true;
  }
  window.addEventListener('storage', e => {
    const sonSifir = P.sifir;
    if (e.key !== KEY || !e.newValue || e.newValue === taban) return;
    const k = katil(e.newValue, false);
    if (!k) return;
    /* haberi geç alan bir sekme sıfırlanan ilerlemeyi geri yazmış: sıfırlanmış kaydı yeniden koy */
    if (k === 'eski') return yerelYaz();
    const ders =
      P.sifir === sonSifir &&
      /^(ders|zor|ekstra|bonus|pratik|oyunum|oda|gunluk|tekrar|serbest|dosya)/.test(window.YOL.simdi());
    if (ders) updateTop();
    else {
      const y = scrollY;
      route();
      scrollTo(0, y);
    }
  });
  function yerelYaz() {
    try {
      const s = localStorage.getItem(KEY);
      if (s && s !== taban) katil(s, true);
      const y = JSON.stringify(P);
      localStorage.setItem(KEY, y);
      taban = y;
      /* yazılamadıysa taban eski kalır, yoksa depodaki eski kayıt başka sekmeden gelmiş sanılır */ KAYIT.yerel =
        Date.now();
      DIL.kayitKoy('');
    } catch (e) {
      KAYIT.yerel = false;
      KAYIT.sekme = DIL.kayitKoy(JSON.stringify(P));
    }
    kayitUyari();
  }
  function kayitUyari() {
    let u = $('#kayituyari');
    const kotu = KAYIT.yerel === false;
    if (!kotu) {
      if (u) u.remove();
      return;
    }
    if (!u) {
      u = document.createElement('p');
      u.id = 'kayituyari';
      u.setAttribute('role', 'alert');
      $('#top').after(u);
    }
    const t =
      dbDoc && KAYIT.bulut !== false
        ? 'Bu cihaza kaydedemiyorum. İlerlemen Claude hesabına kaydediliyor.'
        : KAYIT.sekme
          ? 'İlerlemen yalnızca bu sekmede duruyor. Sekmeyi kapatırsan kaybolur.'
          : 'İlerlemen kaydedilmiyor. Sayfayı kapatırsan kaybolur.';
    if (u.dataset.t !== t) {
      u.dataset.t = t;
      u.innerHTML = t + ' <a href="#yedek">Yedek al</a>';
    }
  }
  const saat = t =>
    new Date(t).toLocaleString(DIL.yerel(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  function kayitYazi() {
    const son = Math.max(KAYIT.yerel || 0, KAYIT.bulut || 0),
      z = son ? ' Son kayıt: ' + saat(son) + '.' : '';
    if (KAYIT.bulut === false)
      return (
        (KAYIT.yerel === false
          ? KAYIT.sekme
            ? 'İlerlemen yalnızca bu sekmede duruyor.'
            : 'İlerlemen kaydedilmiyor.'
          : 'Hesabına kaydedemedim, ilerlemen bu cihazda duruyor.') + z
      );
    if (dbDoc) return 'İlerlemen hesabına kaydediliyor.' + z;
    return (
      (KAYIT.yerel === false
        ? KAYIT.sekme
          ? 'İlerlemen yalnızca bu sekmede duruyor.'
          : 'İlerlemen kaydedilmiyor.'
        : 'İlerlemen bu cihazda duruyor.') + z
    );
  }
  function save() {
    P.t = Date.now();
    yerelYaz();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!dbDoc) return;
      const body = JSON.parse(JSON.stringify(P));
      writing = writing
        .then(() => dbDoc.set(body))
        .then(
          () => {
            KAYIT.bulut = Date.now();
          },
          () => {
            KAYIT.bulut = false;
          },
        )
        .then(() => {
          kayitUyari();
          setSync();
        });
    }, 1500);
  }
  function sifirla() {
    yerlestir(K.sifirla(P, Date.now()));
    save();
    for (const k of [CKEY, 'gdkoc.hedef'])
      try {
        localStorage.removeItem(k);
      } catch (e) {
        /* kayıt kapalı */
      }
    /* ekranların elinde tuttuğu her şey de gitsin: ana sayfa baştan açılır */
    history.replaceState(null, '', location.pathname + location.search);
    location.reload();
  }
  function setSync() {
    const el = $('#sync');
    if (el) el.textContent = kayitYazi();
  }
  /* yedek: { uygulama, surum, t, veri: P }. Geri yüklerken eldeki ilerleme silinmez, ikisi birleşir. */
  const YEDEK = 'gdscript-atolyesi'; /* uygulamanın ilk adı; eski yedekler açılsın diye değişmez */
  const yedekAl = () => {
    try {
      localStorage.setItem('gdkoc.yedek', Date.now());
    } catch (e) {
      /* kayıt kapalı */
    }
    return yedekYaz();
  };
  const yedekYaz = () => JSON.stringify({ uygulama: YEDEK, surum: 1, t: Date.now(), veri: P });
  function yedekOku(m) {
    let y;
    try {
      y = JSON.parse(m);
    } catch (e) {
      throw new Error('Bu bir yedek değil ya da eksik kopyalanmış.');
    }
    const nesne = x => x && typeof x === 'object' && !Array.isArray(x);
    if (!nesne(y) || y.uygulama !== YEDEK || !nesne(y.veri) || !nesne(y.veri.done) || !nesne(y.veri.code))
      throw new Error('Bu dosya GDSprint yedeği değil.');
    if (!(y.surum <= 1)) throw new Error('Bu yedek uygulamanın daha yeni bir sürümünden. Önce uygulamayı güncelle.');
    y.veri = K.temizle(y.veri);
    return { t: +y.t > 0 && +y.t < 8e15 ? +y.t : 0, veri: y.veri, ders: LESSONS.filter(l => y.veri.done[l.id]).length };
  }
  function yedekKoy(y) {
    const v = window.adGecir(JSON.parse(JSON.stringify(y.veri)));
    K.G(P);
    K.G(v);
    yerlestir(K.merge(P, v, (P.t || 0) >= (v.t || 0)));
    save();
  }
  (async () => {
    try {
      const user = await claude.use('user');
      const db = await claude.use('db');
      if (!user || !db) {
        setSync();
        return;
      }
      const id = await user.id();
      if (!id) {
        setSync();
        return;
      }
      dbDoc = db.collection('data/users/' + id).doc('ilerleme');
      const snap = await dbDoc.get();
      if (snap.exists) {
        const d = snap.data();
        if (d) {
          const bulut = window.adGecir(K.temizle(JSON.parse(JSON.stringify(d)))),
            onceki = JSON.stringify(P);
          K.G(P);
          K.G(bulut);
          yerlestir(K.sifirli(P, bulut) || K.merge(P, bulut, T0 >= (d.t || 0)));
          yerelYaz();
          if (JSON.stringify(P) !== JSON.stringify(d)) save();
          /* yazmakta olanın ekranını altından çekme: ders açıkken ve değişiklik yoksa yeniden çizme */
          if (
            JSON.stringify(P) !== onceki &&
            !(document.activeElement && document.activeElement.tagName === 'TEXTAREA')
          )
            route();
        }
      } else if (P.t) save();
      setSync();
    } catch (e) {
      if (dbDoc) KAYIT.bulut = false;
      setSync();
    }
  })();

  /* ---------- yapay zeka ---------- */
  const AI = window.AI;
  AI.basla();

  /* istek seçilen dilde yazılır: sitede kullanıcı bu metni kendisi kopyalayıp yapıştırıyor. Alıştırma isteği yalnızca Claude içinde gider, Türkçe kalır. */
  const INGIL = DIL.kod === 'en';
  const YANIT = () => (DIL.kod === 'tr' ? 'Türkçe' : DIL.ad[DIL.kod] + ' dilinde');
  const SUBSET = `Desteklenen GDScript alt kümesi: extends, var/const (tip ipuçları), func (varsayılan parametre, -> dönüş tipi), if/elif/else, for x in (range, Array, Dictionary, String, int), while, break/continue, match (değer, _, var x, [a, b]), return, enum, signal (connect/emit), class_name, iç sınıflar (class X: ... X.new()), inheritance ve super(), setter/getter, _init, static func, lambda (yerel değişkenleri değer olarak yakalar), Array[T] ve Dictionary[K, V], await, Array/Dictionary/String/Vector2/Vector2i metotları, print/str/len/range/min/max/clamp/abs/sqrt/floor/ceil/round/randi/randf/randi_range/seed/lerp/move_toward, a if c else b, "%d" % x biçimleme. Scene tree basitleştirilmiş olarak var: $Yol, %Ad, get_node, add_child, queue_free, gruplar, Timer, create_tween, PackedScene, Label, Button, ProgressBar, get_tree(). YOK: gerçek çarpışma ve çizim, NavigationAgent, TileMapLayer, shader, ses çalma. Sayılar Godot 4.7 gibi yazılır (float 3 → 3.0).`;
  const SUBSET_EN = `Supported GDScript subset: extends, var/const (type hints), func (default parameters, -> return type), if/elif/else, for x in (range, Array, Dictionary, String, int), while, break/continue, match (value, _, var x, [a, b]), return, enum, signal (connect/emit), class_name, inner classes (class X: ... X.new()), inheritance and super(), setters/getters, _init, static func, lambdas (they capture local variables by value), Array[T] and Dictionary[K, V], await, Array/Dictionary/String/Vector2/Vector2i methods, print/str/len/range/min/max/clamp/abs/sqrt/floor/ceil/round/randi/randf/randi_range/seed/lerp/move_toward, a if c else b, "%d" % x formatting. A simplified scene tree: $Path, %Name, get_node, add_child, queue_free, groups, Timer, create_tween, PackedScene, Label, Button, ProgressBar, get_tree(). NOT available: real collision and drawing, NavigationAgent, TileMapLayer, shaders, audio playback. Numbers print like in Godot 4.7 (float 3 → 3.0).`;

  function lessonBrief(L) {
    const tmp = document.createElement('div');
    tmp.innerHTML = (L.konu || '') + ' ' + (L.gorev || '');
    return DIL.cev(L.title) + '\n' + tmp.textContent.replace(/\s+/g, ' ').slice(0, 1500);
  }
  function ipucuIstekEn(L, code, res, question) {
    const satir = n => (n ? ' (line ' + n + ')' : ''),
      fails = !res
        ? 'Not run yet.'
        : res.compileError
          ? 'Compile error' + satir(res.compileError.line) + ': ' + DIL.cev(res.compileError.msg)
          : res.results
              .filter(r => !r.ok)
              .slice(0, 5)
              .map(
                r =>
                  '- ' +
                  DIL.cev(r.label) +
                  (r.err
                    ? ' → ERROR: ' + DIL.cev(r.err) + satir(r.line)
                    : r.msg
                      ? ' → ' + DIL.cev(r.msg)
                      : ' → expected ' + r.exp + ', got ' + r.got),
              )
              .join('\n');
    return `You are a patient GDScript (Godot 4) teacher. The student is working on a phone. Answer in English.
RULES: Don't use praise or a flowery opening. NEVER write the whole solution. You may show a small piece of code, 2-3 lines at most. Explain WHERE the mistake is (line number) and WHY, then give a question or a next step that makes the student think. 130 words at most. Put code and names in \`backticks\` and use no other formatting (headings, bold).
${SUBSET_EN}

LESSON: ${lessonBrief(L)}

THE STUDENT'S CODE:
${code
  .split('\n')
  .map((l, i) => i + 1 + ': ' + l)
  .join('\n')}

TEST RESULTS:
${fails}

THE STUDENT'S QUESTION: ${question || '(no question; guess why they are stuck and point them in the right direction)'}`;
  }
  function ipucuIstek(L, code, res, question) {
    if (INGIL) return ipucuIstekEn(L, code, res, question);
    const fails = res
      ? res.compileError
        ? 'Derleme hatası (satır ' + res.compileError.line + '): ' + res.compileError.msg
        : res.results
            .filter(r => !r.ok)
            .slice(0, 5)
            .map(
              r =>
                '- ' +
                r.label +
                (r.err
                  ? ' → HATA: ' + r.err + (r.line ? ' (satır ' + r.line + ')' : '')
                  : r.msg
                    ? ' → ' + r.msg
                    : ' → beklenen ' + r.exp + ', gelen ' + r.got),
            )
            .join('\n')
      : 'Henüz çalıştırılmadı.';
    const numbered = code
      .split('\n')
      .map((l, i) => i + 1 + ': ' + l)
      .join('\n');
    return `Sen sabırlı bir GDScript (Godot 4) öğretmenisin. Öğrenci telefondan çalışıyor. ${YANIT()} yanıt ver.
KURALLAR: Değişken, fonksiyon ve signal adlarını İngilizce yaz; yerleşik terimleri çevirme (signal, node, state machine, cooldown gibi). Övgü ve süslü giriş cümlesi kullanma. Çözümün tamamını ASLA yazma. En fazla 2-3 satırlık küçük bir kod parçası gösterebilirsin. Hatanın NEREDE (satır numarası) ve NEDEN olduğunu açıkla, sonra düşünmesini sağlayacak bir soru ya da sonraki adımı ver. En fazla 130 kelime. Kod ve isimleri \`ters tırnak\` içinde yaz, başka biçimlendirme (başlık, kalın) kullanma.
${SUBSET}

DERS: ${lessonBrief(L)}

ÖĞRENCİNİN KODU:
${numbered}

TEST SONUÇLARI:
${fails}

ÖĞRENCİNİN SORUSU: ${question || '(soru yazmadı; neden takıldığını tahmin et ve yönlendir)'}`;
  }
  async function ipucuSor(istek, outEl, btn) {
    outEl.hidden = false;
    outEl.textContent = AI.bagli() + ' düşünüyor…';
    btn.disabled = true;
    try {
      const r = await AI.sor(istek, {
        onText: ({ text }) => {
          outEl.innerHTML = codeify(text);
        },
      });
      outEl.innerHTML = codeify(r.text);
    } catch (e) {
      outEl.textContent = AI.mesaj(e);
    } finally {
      btn.disabled = false;
    }
  }
  async function makeExtra(L, btn, statusEl) {
    if (!AI.bagli()) return;
    btn.disabled = true;
    const have = (P.extra[L.id] || []).map(x => x.title).join(', ');
    const prompt = `GDScript (Godot 4) öğrenen birine, aşağıdaki dersin konusunu pekiştiren YENİ bir alıştırma üret. Oyun geliştirmeyle ilgili somut bir senaryo seç (envanter, can, hasar, hareket, grid, düşman, puan...). Kodda ve testlerdeki bütün adlar İngilizce olsun, yerleşik terimleri çevirme. Zorluk ders seviyesinde ya da bir tık üstünde olsun.
${SUBSET}
DERS: ${lessonBrief(L)}
Daha önce üretilenler (tekrarlama): ${have || 'yok'}

Sadece şu JSON nesnesini döndür:
{"title": "${YANIT()} kısa başlık", "gorev": "${YANIT()} görev metni; fonksiyon imzalarını \`ters tırnak\` içinde ver", "starter": "extends Node ile başlayan, fonksiyon imzaları hazır ama gövdesi eksik GDScript (girinti için \\t)", "cozum": "tam çalışan çözüm", "tests": [{"ex": "fonk(1, 2)", "eq": "3"}, {"run": "var a = []\\nfonk2(a)\\nreturn a", "eq": "[1]"}], "hints": ["ipucu 1", "ipucu 2", "ipucu 3"], "ozet": "oyunlarda nerede kullanılır (1 cümle, övgü yok)"}
4-6 test yaz; ex ve eq geçerli GDScript ifadeleri olmalı, run çok satırlı gövdedir ve return ile biter.`;
    for (let attempt = 0; attempt < 2; attempt++) {
      statusEl.textContent = attempt
        ? 'İlki olmadı, bir daha deniyor…'
        : AI.bagli() + ' yeni bir alıştırma hazırlıyor…';
      try {
        const x = await AI.json(prompt);
        if (
          !x ||
          typeof x.starter !== 'string' ||
          typeof x.cozum !== 'string' ||
          !Array.isArray(x.tests) ||
          !x.tests.length
        )
          continue;
        const tests = x.tests
          .filter(t => t && typeof t.eq === 'string' && (typeof t.ex === 'string' || typeof t.run === 'string'))
          .slice(0, 8)
          .map(t => (t.run ? { run: t.run, eq: t.eq } : { ex: t.ex, eq: t.eq }));
        const ex = {
          id: 'x' + Date.now().toString(36),
          parent: L.id,
          ch: L.ch,
          extra: true,
          title: String(x.title || 'Ekstra pratik').slice(0, 80),
          gorevText: String(x.gorev || ''),
          starter: x.starter,
          cozum: x.cozum,
          tests,
          hints: (Array.isArray(x.hints) ? x.hints : []).slice(0, 3).map(String),
          ozetText: String(x.ozet || ''),
        };
        const ok = EN.runTests(ex, ex.cozum);
        if (!ok.passed) continue;
        const st = EN.runTests(ex, ex.starter);
        if (st.passed) continue;
        (P.extra[L.id] = P.extra[L.id] || []).push(ex);
        if (P.extra[L.id].length > 8) P.extra[L.id].shift();
        save();
        statusEl.textContent = 'Alıştırma hazır, bu dersin altında duruyor.';
        if (btn.isConnected) location.hash = 'ekstra-' + ex.id; /* başka sayfaya geçildiyse orada kalınır */
        return;
      } catch (e) {
        if (e && e.code && e.code !== 'bos') {
          statusEl.textContent = AI.mesaj(e);
          btn.disabled = false;
          return;
        }
      }
    }
    statusEl.textContent = 'Bu sefer testlerden geçen bir alıştırma çıkmadı. Bir daha dene.';
    btn.disabled = false;
  }

  /* ---------- konu soru-cevap ---------- */
  const CKEY = 'gdkoc.chat';
  let CH = {};
  try {
    CH = JSON.parse(localStorage.getItem(CKEY) || '{}');
  } catch (e) {
    CH = {};
  }
  if (!CH || typeof CH !== 'object' || Array.isArray(CH)) CH = {};
  const sohbet = id => (Array.isArray(CH[id]) ? CH[id].filter(m => m && typeof m.t === 'string') : []);
  const chTur = {}; /* ders > kaçıncı temizleme: temizlenince süren cevap düşer */
  let chCiz = null;
  function saveChat() {
    try {
      localStorage.setItem(CKEY, JSON.stringify(CH));
    } catch (e) {
      /* yok */
    }
  }
  function qaMount(L, ctx) {
    const box = $('#chat'),
      form = $('#qaf'),
      inp = $('#qai'),
      go = $('#qago'),
      clr = $('#qaclr');
    if (!box) return;
    let hist = sohbet(L.id);
    let busy = false;
    const render = () => {
      box.innerHTML = hist
        .map(
          m =>
            `<div class="msg ${m.r === 'u' ? 'u' : 'a'}">${m.r === 'u' ? esc(m.t).replace(/\n/g, '<br>') : codeify(m.t)}</div>`,
        )
        .join('');
      clr.hidden = !hist.length;
      $('#qan').textContent = hist.length ? '(' + Math.ceil(hist.length / 2) + ')' : '';
    };
    render();
    chCiz = id => {
      if (id === L.id && !busy && box.isConnected) {
        hist = sohbet(id);
        render();
      }
    };
    const istek = h => {
      const c = ctx();
      const stepTxt = c.step
        ? (() => {
            const d = document.createElement('div');
            d.innerHTML = c.step.gorev || '';
            return (
              (INGIL ? 'Current step: ' : 'Şu anki adım: ') +
              c.step.baslik +
              ': ' +
              d.textContent.replace(/\s+/g, ' ').slice(0, 600)
            );
          })()
        : '';
      const intro = INGIL
        ? `You are a patient GDScript (Godot 4) teacher who explains clearly. The student is working through the lesson below on a phone and asks about the parts they don't understand.
RULES: Answer in English and keep it simple. Don't use praise or a flowery opening. Usually stay under 160 words. You may give short code examples to explain an idea (multi-line code in a \`\`\`gdscript block, single words in \`backticks\`). DON'T write code that directly solves the student's current task. If they ask about the task, guide them so they think it through. Don't use headings. You may talk about the real Godot, but keep examples the student will try in this app to this subset: ${SUBSET_EN}

LESSON: ${lessonBrief(L)}
${stepTxt}${L.oku ? '\n\nCODE READ IN THE LESSON:\n' + L.oku.slice(0, 4500) : ''}${c.code && $('#qacode').checked ? "\n\nTHE STUDENT'S CURRENT CODE:\n" + c.code.slice(0, 4000) : ''}

First question:`
        : `Sen sabırlı ve net anlatan bir GDScript (Godot 4) öğretmenisin. Öğrenci telefondan aşağıdaki dersi çalışıyor ve konu anlatımında anlamadığı yerleri soruyor.
KURALLAR: ${YANIT()} yanıt ver; sade ol. Değişken, fonksiyon ve signal adlarını İngilizce yaz; yerleşik terimleri çevirme (signal, node, state machine, cooldown gibi). Övgü ve süslü giriş cümlesi kullanma. Yanıt genelde 160 kelimeyi geçme. Kavramı açıklamak için kısa kod örnekleri verebilirsin (çok satırlı kodu \`\`\`gdscript bloğu içinde yaz, tek kelimelik kodu \`ters tırnak\` içinde). Öğrencinin şu anki görevini doğrudan çözen kodu YAZMA; görevle ilgili sorarsa düşünmesini sağlayacak şekilde yol göster. Başlık kullanma. Gerçek Godot'tan söz edebilirsin, ama öğrencinin bu uygulamada deneyeceği örnekleri şu alt kümeyle sınırla: ${SUBSET}

DERS: ${lessonBrief(L)}
${stepTxt}${L.oku ? '\n\nDERSTE OKUNAN KOD:\n' + L.oku.slice(0, 4500) : ''}${c.code && $('#qacode').checked ? '\n\nÖĞRENCİNİN ŞU ANKİ KODU:\n' + c.code.slice(0, 4000) : ''}

İlk soru:`;
      const msgs = h.slice(-12).map((m, i, a) => ({ role: m.r === 'u' ? 'user' : 'assistant', content: m.t }));
      while (msgs.length && msgs[0].role !== 'user') msgs.shift();
      msgs[0] = { role: 'user', content: intro + '\n' + msgs[0].content };
      return msgs;
    };
    const kopyala = q => AI.kopyala(istek([{ r: 'u', t: q }])[0].content, $('#qakop'));
    const ask = async q => {
      q = q.trim();
      if (!q || busy) return;
      if (!AI.bagli()) return kopyala(q);
      busy = true;
      go.disabled = true;
      const no = (chTur[L.id] = chTur[L.id] || 1);
      hist.push({ r: 'u', t: q });
      render();
      const out = document.createElement('div');
      out.className = 'msg a';
      out.textContent = 'Düşünüyor…';
      box.appendChild(out);
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      try {
        const r = await AI.sor(istek(hist), {
          onText: ({ text }) => {
            out.innerHTML = codeify(text);
          },
          hizli: true,
        });
        if (no !== chTur[L.id]) return;
        /* bu arada dersten çıkılıp yeniden girilmiş olabilir: kayda ekle, ekranda olan yenilensin */
        hist = CH[L.id] = sohbet(L.id).concat({ r: 'u', t: q }, { r: 'a', t: r.text }).slice(-30);
        saveChat();
        if (!box.isConnected) {
          if (chCiz) chCiz(L.id);
          return;
        }
        inp.value = '';
      } catch (e) {
        if (no !== chTur[L.id]) return;
        hist.pop();
        out.textContent = AI.mesaj(e);
        out.classList.add('err');
        busy = false;
        go.disabled = false;
        return;
      }
      busy = false;
      go.disabled = false;
      render();
      box.lastElementChild && box.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('#qakopb').onclick = () => {
      const q = inp.value.trim();
      if (q) kopyala(q);
      else inp.focus();
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      ask(inp.value);
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && window.matchMedia('(hover: hover)').matches) {
        e.preventDefault();
        ask(inp.value);
      }
    });
    $('#chips').addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (b) ask(DIL.cev(b.dataset.q));
    });
    clr.onclick = () => {
      chTur[L.id] = (chTur[L.id] || 1) + 1;
      busy = false;
      go.disabled = false;
      hist = [];
      delete CH[L.id];
      saveChat();
      render();
    };
  }

  /* ---------- yönlendirme ---------- */
  const YG = window.YeniGorunum;
  const HK = window.Hakkinda({ main, updateTop: ev => updateTop(ev), chrome: t => V.chrome(t) });
  let stopVis = null;
  /* dersten çıkınca dönülecek sayfa: ders ve alıştırma dışındaki son yer */
  let geriYer = '';
  K.setMuted(() => !!K.G(P).mute);
  K.setSes(() => K.G(P).ses);
  Efekt.sec(
    () => {
      const e = K.G(P).efekt;
      return Efekt.BICIM.includes(e) ? e : 'guclu';
    },
    () => K.G(P).titre !== 0,
  );
  const V = window.Views({
    geri: () => geriYer,
    P: () => P,
    save,
    main,
    esc,
    codeify,
    CH_COL,
    updateTop: ev => updateTop(ev),
    reroute: () => {
      const y = scrollY;
      route();
      scrollTo(0, y);
    },
    setStop: f => {
      stopVis = f;
    },
    sync: setSync,
    yedek: { al: yedekAl, oku: yedekOku, koy: yedekKoy },
    sifirla,
  });
  function findExtra(id) {
    for (const k in P.extra) {
      const e = (P.extra[k] || []).find(x => x.id === id);
      if (e) return e;
    }
    return null;
  }
  const dosyaCtx = () => ({
    P: () => P,
    save,
    main,
    V,
    updateTop,
    setStop: f => {
      stopVis = f;
    },
  });
  /* seviye ve koleksiyon kartları: bitiş ekranında gösterilemediyse ders dışındaki ilk sayfada çıkar */
  let kartlar = [];
  function kartGoster() {
    const k = kartlar;
    kartlar = [];
    if (k.length) V.cele(k);
  }
  function route() {
    window.YOL.duzelt();
    if (stopVis) {
      stopVis();
      stopVis = null;
    }
    document.querySelectorAll('dialog[open]').forEach(d => {
      d.close();
      if (d.classList.contains('bolsec')) d.remove();
    });
    V.celeKapat();
    if (kartlar.length && !/^(ders|zor|ekstra)-/.test(window.YOL.simdi())) setTimeout(kartGoster, 400);
    document.body.classList.remove('yaz', 'sek', 'yd', 'yd-bitti');
    sekAc = null;
    const h = window.YOL.simdi();
    if (window.IlkPaket && window.IlkPaket.gec(h, P)) return; /* web/first_run.js */
    if (h) window.DIL.tamamla();
    else cevirDers(P);
    if (
      !/^((ders|zor|ekstra|bonus|pratik|proje|dosya)-|godot$|serbest$|bildir$|gizlilik$|lisans$|ayarlar$|yedek$)/.test(
        h,
      )
    )
      geriYer = h;
    if (h.startsWith('ders-')) {
      const L = LESSONS.find(l => l.id === h.slice(5));
      if (L) return renderLesson(L);
    }
    if (h.startsWith('ekstra-')) {
      const L = findExtra(h.slice(7));
      if (L) return renderLesson(L);
    }
    {
      const m = /^(?:zor|bonus)-(.+)$/.exec(h),
        Z = m && Object.hasOwn(window.ZOR, m[1]) && window.ZOR[m[1]];
      if (Z && P.done[m[1]]) {
        renderLesson(Object.assign({}, Z, { starter: window.zorBasla(Z, P.code[m[1]]) }));
        V.zorSoz();
        return;
      }
    }
    if (h.startsWith('bonus-') && Object.hasOwn(window.QUIZ, h.slice(6)) && P.done[h.slice(6)])
      return V.bonus(h.slice(6));
    if (h.startsWith('pratik-') && V.pratik(h.slice(7))) return;
    if (h.startsWith('proje-') && window.Atolye.proje(h.slice(6), { P: () => P, save, main, V, updateTop })) return;
    if (h === 'projeler') return window.Atolye.liste({ P: () => P, main, V, updateTop });
    if (h === 'godot') return window.GodotRehber.sayfa({ main, V, updateTop });
    if (h.startsWith('dosya-') && window.Dosyalar.ac(h.slice(6), dosyaCtx())) return;
    if (h === 'dosyalar') return window.Dosyalar.liste(dosyaCtx());
    const sayfa = {
      __proto__: null,
      serbest: renderFree,
      gunluk: V.daily,
      tekrar: V.review,
      oyunum: V.game,
      oda: V.oda,
      koleksiyon: V.coll,
      istatistik: V.stats,
      ayarlar: () => V.ayarlar(),
      yedek: () => V.ayarlar(1),
      kavramlar: V.kavramlar,
      gizlilik: HK.gizlilik,
      lisans: HK.lisans,
      bildir: HK.bildir,
    }[h];
    if (sayfa) return sayfa();
    if (h !== 'harita') {
      YG.ev({ P: () => P, V, main, CH_COL, updateTop, save, reroute: route });
      return;
    }
    V.home();
  }
  /* dersten derse geçerken araya kısa bir sahne girer (effects.js) */
  const dersi = h => {
    const m = /^(?:ders|zor|bonus)-(.+)$/.exec(h);
    return m ? LESSONS.findIndex(l => l.id === m[1]) : -1;
  };
  Efekt.kayit = () => P;
  let onceki = window.YOL.simdi();
  window.addEventListener('hashchange', () => {
    const git = () => {
        route();
        window.scrollTo(0, 0);
      },
      h = window.YOL.simdi(),
      a = dersi(onceki),
      b = dersi(h);
    onceki = h;
    Efekt.gecisSil();
    if (
      a < 0 ||
      b < 0 ||
      a === b ||
      !Efekt.gecis({ ad: T(LESSONS[b].title), ch: LESSONS[b].ch, yon: b < a ? -1 : 1 }, git)
    )
      git();
  });

  const PX = window.PX;
  /* ev: 1 harita ve karşılama, 2 ana sayfa (biten ders sayısı orada ayrıca yazar) */
  function updateTop(ev) {
    const g = K.G(P),
      lv = K.level(g.xp),
      s = K.streak(g.days);
    $('#topin').innerHTML =
      `<a href="#istatistik" class="cip" aria-label="${s.n} günlük seri">${PX.simge('y80')}${s.n}${ev ? ' gün' : ''}</a><a href="#istatistik" class="cip" aria-label="Seviye ${lv.l}">${PX.simge('t151')}${ev === 2 || (ev && window.PX.genis.matches) ? 'Seviye' : 'Sv'} ${lv.l}</a>${ev === 1 ? `<a href="#istatistik" class="cip" aria-label="Ana yoldaki ${ANA.length} dersten ${ANA.filter(l => P.done[l.id]).length} tanesi bitti">${PX.simge('t111')}${ANA.filter(l => P.done[l.id]).length}/${ANA.length}</a>` : ''}<a href="#ayarlar" class="cip cark" aria-label="Ayarlar">${V.IC.cark}</a>`;
    PX.simgeler($('#topin'));
  }

  const editor = window.Editor;

  /* ---------- ders ekranı ---------- */
  /* Uzun derslerde ekran üç sekmeye bölünür: Görev, Kod, Dene. Kapalı sekme sayfada kalır ama yer kaplamaz, böylece sahneler ölçüsünü bilir. */
  let sekAc = null;
  /* geniş ekranda kod solda, görev ve sahne sağda durur, sekme olmaz. Pencere sınırı geçince ders yeniden çizilir, kod kayıtlı olduğu için kaybolmaz. */
  const GENIS = window.PX.genis;
  for (const m of [GENIS, window.PX.uc])
    m.addEventListener('change', () => {
      if (
        $('.ye-ilk') ||
        /^(harita|oyunum|koleksiyon|istatistik|ayarlar|yedek|kavramlar|projeler|godot|proje-.*)$/.test(
          window.YOL.simdi(),
        ) ||
        (/^(ders|zor|ekstra)-/.test(window.YOL.simdi()) && $('.yd-ders') && $('#win').hidden)
      ) {
        const e = $('.ed textarea') && window.Editor.son,
          d = e && e.durum();
        route();
        scrollTo(0, 0);
        if (d && $('.ed textarea') && window.Editor.son !== e) window.Editor.son.don(d);
      }
    });
  function yanKur(L) {
    const kap = $('#gerisi'),
      yan = document.createElement('div'),
      son = $('.yd-alt');
    yan.className = 'yd-yan';
    $('.yd-ders').classList.add('genis');
    const boss = $('.yd-ders>.vis');
    for (const x of [boss, ...kap.children]) if (x && x !== son && !x.classList.contains('edwrap')) yan.append(x);
    kap.insertBefore(yan, son);
    /* yer varsa görev kendi sütununa çıkar, Defter de yanında durur */
    const uc = window.PX.uc.matches && !L.kur && !!(L.vis || L.vis2);
    if (uc) {
      const g = document.createElement('div'),
        d = $('#defter');
      g.className = 'yd-gor';
      g.append(
        ...(L.denetim ? ['.gorev', '#okusec', '#plan'] : ['#okusec', '.gorev', '#plan'])
          .map(q => $(q, yan))
          .filter(Boolean),
      );
      if (d) g.append(d);
      kap.prepend(g);
      $('.yd-ders').classList.add('uc');
    }
    /* seviye kurma derslerinde asıl iş odada: oda sola geçer */
    if (L.kur) {
      const sol = document.createElement('div'),
        ed = $('.edwrap');
      sol.className = 'yd-sol';
      kap.insertBefore(sol, yan);
      sol.append($(L.vis2 ? '#dene2' : '#vissec'), ed);
    }
    /* kod alanını genişletme: düğme sağ tarafı gizler, aradaki çizgi sürüklenir. Çizginin yeri bu cihazda kalır. */
    else {
      const u = document.createElement('div'),
        b = document.createElement('button'),
        f = $('.fgit');
      u.className = 'yd-gen';
      b.type = 'button';
      b.id = 'kodgen';
      b.className = 'btn ghost small';
      b.onclick = () => kodGenis(!kap.classList.contains('kodtam'));
      if (f) u.append(f);
      u.append(b);
      $('.edwrap').prepend(u);
    }
    const c = document.createElement('div'),
      koy = o => {
        o = Math.min(72, Math.max(35, Math.round(o)));
        kap.style.setProperty('--sol', o + '%');
        kap.style.setProperty('--solk', o / 100);
        c.setAttribute('aria-valuenow', o);
        return o;
      };
    let oran = 53;
    try {
      oran = +localStorage.getItem('gdkoc.oran') || 53;
    } catch (e) {
      /* kayıt kapalı */
    }
    const yaz = () => {
      try {
        localStorage.setItem('gdkoc.oran', oran);
      } catch (e) {
        /* kayıt kapalı */
      }
    };
    c.className = 'yd-cizgi';
    c.tabIndex = 0;
    for (const [k, v] of [
      ['role', 'separator'],
      ['aria-orientation', 'vertical'],
      ['aria-valuemin', 35],
      ['aria-valuemax', 72],
      ['aria-label', T('Kod alanının genişliği')],
    ])
      c.setAttribute(k, v);
    c.onpointerdown = e => {
      e.preventDefault();
      c.setPointerCapture(e.pointerId);
      c.classList.add('tut');
    };
    c.onpointermove = e => {
      if (!c.classList.contains('tut')) return;
      const r = kap.getBoundingClientRect(),
        p = parseFloat(getComputedStyle(kap).paddingLeft),
        s = uc ? $('.edwrap').getBoundingClientRect().left - r.left - p : 0;
      oran = koy(((e.clientX - r.left - p - s) / (r.width - 2 * p - s - (uc ? 28 : 0))) * 100);
    };
    c.onpointerup = c.onpointercancel = () => {
      c.classList.remove('tut');
      yaz();
    };
    c.onkeydown = e => {
      const y = { ArrowLeft: -3, ArrowRight: 3 }[e.key];
      if (!y) return;
      e.preventDefault();
      oran = koy(oran + y);
      yaz();
    };
    c.ondblclick = () => {
      oran = koy(53);
      yaz();
    };
    kap.insertBefore(c, yan);
    oran = koy(oran);
    kodGenis(false);
  }
  function kodGenis(a) {
    const b = $('#kodgen');
    if (!b) return;
    $('#gerisi').classList.toggle('kodtam', a);
    b.textContent = a ? T('Görevi göster') : T('Kodu genişlet');
  }
  function gor(el, o) {
    if (el.closest('.yd-yan,.yd-gor')) kodGenis(false);
    const p = el.closest('.pane');
    if (p && sekAc) sekAc(p.dataset.p);
    el.scrollIntoView(o || { behavior: 'smooth', block: 'start' });
  }
  const sekmeli = L =>
    (!L.extra || L.zor) &&
    !L.oda &&
    !L.kur &&
    !L.boss &&
    (!!L.steps || (L.cozum || '').trim().split('\n').length >= 20);
  function sekmeKur() {
    const yer = {},
      bar = $('.sekme'),
      kap = $('#gerisi');
    let ac = 'g';
    sekAc = p => {
      if (p === ac) return;
      const ust = Math.floor(kap.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(bar).top || 0)),
        eski = Math.ceil(scrollY),
        yapisik = eski >= ust;
      if (yapisik) yer[ac] = eski - ust;
      ac = p;
      kap.querySelectorAll('.pane').forEach(x => x.classList.toggle('ac', x.dataset.p === p));
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === p)));
      if (yapisik || yer[p]) scrollTo({ top: ust + (yer[p] || 0), behavior: 'instant' });
    };
    bar.onclick = e => {
      const b = e.target.closest('[data-s]');
      if (b) sekAc(b.dataset.s);
    };
  }
  function renderLesson(L) {
    const isX = !!L.extra;
    if (!isX) {
      P.last = L.id;
      save();
    }
    updateTop();
    V.chrome(null);
    K.G(P);
    document.body.classList.add('yd');
    const parent = isX ? LESSONS.find(l => l.id === L.parent) : null;
    if (!P.step) P.step = {};
    const steps = L.steps || null,
      N = steps ? steps.length : 1;
    /* ulas: açılmış son adım. Bitmiş ders baştan alınınca (P.yine) adımlar yeniden sırayla açılır. */
    const ulas = () => (P.done[L.id] && !(P.yine || {})[L.id] ? N - 1 : Math.min(P.step[L.id] || 0, N - 1));
    let cur = steps ? ulas() : 0;
    const S = () => (steps ? steps[cur] : L);
    const hk = () => (steps ? L.id + ':' + cur : L.id);
    const bil = !isX && L.bilmece,
      nasYarim = !!bil && !P.done[L.id] && !!(P.nas || {})[L.id] && !!(window.NASIL || {})[L.id],
      bilOk = !nasYarim && (!!(P.bil || {})[L.id] || !!P.done[L.id]),
      gAd = L.oda ? (L.oda.ariza ? 'Arıza kaydı' : 'Hedef') : L.boss ? 'Savaş' : L.bos ? 'Ne olsun?' : 'Bulmaca';
    const konu =
      isX && !L.zor
        ? ''
        : L.bos
          ? window.BOSDEFTER(L)
          : L.konu.replace(
              /<div class="derin"><h3>Derine in<\/h3>([^]*)<\/div>$/,
              '<details class="derin" id="derin"><summary>Derine in <small>istersen, ders bitince</small></summary>$1</details>',
            );
    const dene2 = L.vis2
      ? `<section class="band vis" id="dene2"><h2 class="${L.kur ? '' : 'sr'}">${L.kur ? 'Odalar' : 'Dene'}</h2><div id="vis2"></div></section>`
      : '';
    const visHtml =
      L.vis && !L.boss
        ? `<section class="band vis" id="vissec"><h2 class="${L.kur ? '' : 'sr'}">${/^(plat|cooldown|chase|signal|stage|agac|yangin|maden|arena|koloni|canta|avci|soz|kare|egri|okunur|sesler)$/.test(L.vis.kind) ? 'Dene' : L.oda || L.kur ? 'Oda' : 'Kodunu izle'}</h2><div id="vis"></div></section>`
        : '';
    const calis = L.kur ? 'Kontrol et' : 'Çalıştır',
      genis = GENIS.matches,
      sek = sekmeli(L) && !genis;
    sekAc = null;
    document.body.classList.toggle('sek', sek);
    const okuB = isX ? '' : window.Atolye.okuHtml(L),
      adimB = steps ? '<h3>Adımlar</h3><ol class="steps" id="steps"></ol>' : '',
      gorevB = `<section class="gorev band"><h2 id="gtitle" class="${steps ? '' : 'sr'}">${gAd}</h2><div class="prose" id="gbody"></div>${!isX && (window.NASIL || {})[L.id] ? `<button type="button" class="btn ghost small" id="defterac">${T("Defter'i aç")}</button>` : ''}</section>`,
      defterB = L.oda
        ? `<details class="konu band"><summary>Defter <small>robotun bildiği komutlar</small></summary><div class="prose">${window.Oda.defter(L)}</div></details>`
        : konu
          ? `<details class="konu band" id="defter"><summary>Defter <small>takılınca aç</small></summary><div class="prose">${konu}</div></details>`
          : '',
      planB = L.plan ? '<section class="band plan" id="plan"></section>' : '';
    const sekB = (k, t) => `<button type="button" role="tab" data-s="${k}" aria-selected="${k === 'g'}">${t}</button>`,
      pane = (k, h) => `<div class="pane ${k === 'g' ? 'ac' : ''}" data-p="${k}">${h}</div>`;
    const ipB = `<ol class="hints" id="hints"></ol>
      <div class="ai"><label for="q">Yapay zekaya sor <small class="ai-only">Koduna ve test sonuçlarına bakar, çözümü söylemez.</small><small class="no-ai">Kodun ve test sonuçların da kopyalanır.</small></label>
        <textarea id="q" rows="2" placeholder="Nerede takıldın? Boş da bırakabilirsin."></textarea>
        <div class="acts"><button class="btn ai-only" id="ask" type="button">Sor</button><button class="btn ghost" id="askkop" type="button">Soruyu kopyala</button></div>
        <div class="answer" id="ans" role="status" hidden></div></div>
      <div id="parca" hidden></div>
      <button class="btn ghost small" id="parcaver" type="button" hidden>Kod parçalarını ver</button>
      <button class="btn ghost small" id="showsol" type="button" hidden>Çözümü göster</button>
      <pre class="sol" id="sol" hidden></pre>`;
    const edB = `<section class="band edwrap">${L.oda ? window.Oda.komutHtml(L.oda.kom) : ''}${L.kur ? '<details class="kalan" id="kurkod"><summary>Odanın kodu</summary><div id="ed"></div></details>' : (sek || genis ? `${genis ? '' : '<div class="yd-gen">'}<div class="fgit" hidden><select id="fgit" aria-label="Fonksiyona git"></select></div>${genis ? '' : '</div>'}` : '') + '<div id="ed"></div>'}
    </section>`,
      qaB = `<details class="qa band" id="qa"><summary>Soru sor <small id="qan"></small></summary>
      <p class="muted ai-only">Anlamadığın yeri sor, örnekle anlatsın. Görevi çözmez.</p><p class="muted no-ai">Sorunu yaz ve kopyala. Ders bilgisiyle birlikte kopyalanır, istediğin yapay zekaya yapıştırırsın.</p>
      <div class="chat" id="chat" aria-live="polite"></div>
      <div class="chips" id="chips">${[
        'Bunu daha basit, adım adım anlatır mısın?|Daha basit anlat',
        'Başka bir kod örneği verir misin?|Başka örnek',
        'Bu bir oyunda nerede ve nasıl kullanılır?|Oyunda nerede?',
        'Bu konuda en sık yapılan hatalar neler?|Sık hatalar',
      ]
        .map(x => {
          const [q, t] = x.split('|');
          return `<button type="button" class="btn ghost small" data-q="${esc(q)}">${t}</button>`;
        })
        .join('')}</div>
      <form class="qaf" id="qaf"><textarea id="qai" rows="2" placeholder="Örn: delta neden her şeyle çarpılıyor?" aria-label="Sorun"></textarea>
        <div class="qrow"><label class="chk"><input type="checkbox" id="qacode"> Kodumu da gönder</label><span class="qbtn"><button class="btn ghost" id="qakopb" type="button">Soruyu kopyala</button><button class="btn ai-only" id="qago" type="submit">Sor</button></span></div></form>
      <p class="muted" id="qakop" role="status" hidden></p>
      <button class="btn ghost small" id="qaclr" type="button" hidden>Sohbeti temizle</button>
    </details>`,
      sonB = `${!isX && window.ZOR[L.id] && P.done[L.id] ? `<section class="band"><h2>${T('Zor hâli')}</h2><p>${window.ZOR[L.id].title}. ${window.ZOR[L.id].sabit ? T('Aynı konuda daha zor bir problem.') : T('Bu dersteki koduna yeni bir kural eklersin.')}</p><a class="btn ghost" href="#zor-${L.id}">${P.done['zor-' + L.id] ? T('Yeniden aç') : T('Dene')}</a></section>` : ''}${!isX && window.BEDEL[L.id] ? '<section class="band bedel" id="bedel"></section>' : ''}${!isX && window.KIYAS[L.id] ? `<section class="band vis" id="absec"></section>` : ''}
    ${
      !isX && !L.boss && !L.oda && !L.bos
        ? `<section class="band extra"><h2>Biraz daha pratik</h2>${V.pratikHtml(L.id)}${L.kur ? '<div hidden>' : '<div>'}<p class="muted ai-only">İstersen yapay zeka bu konudan yeni bir alıştırma da yazar. Çözümü testlerden geçmeyen alıştırma sana gelmez.</p>
      <ul class="xl">${(P.extra[L.id] || []).map(x => `<li><a href="#ekstra-${esc(x.id)}">${esc(x.title)}</a>${P.done[x.id] ? ' <span class="pill ok">Bitti</span>' : ''}</li>`).join('')}</ul>
      <button class="btn ghost ai-only" id="mkx" type="button">Yeni alıştırma iste</button> <span class="muted" id="xst"></span>
      </div></section>`
        : ''
    }`;
    const not =
      [
        L.bos && (L.bos.ara || 'Boş sayfa görevi. Hazır kod yok, nasıl kuracağın sana kalmış.'),
        L.secmeli && 'Yan yolda bir ders. Atlarsan sonraki derslerde eksikliğini çekmezsin.',
        L.uzun && !GENIS.matches && 'Kodu uzun bir ders. Telefonda da olur ama bilgisayarda daha rahat edersin.',
      ]
        .filter(Boolean)
        .map(x => `<p class="nott">${x}</p>`)
        .join('') + (L.id === 'final' ? window.sozHtml(P) : '');
    main.innerHTML = YG.dersHtml({
      baslik: L.title,
      renk: CH_COL[L.ch] || 'var(--c-t)',
      geri: isX && !P.done[parent.id] ? 'ders-' + parent.id : geriYer,
      calis,
      not,
      bitti: !!P.done[L.id],
      ustte: L.boss ? '<section class="band vis" id="vissec"><div id="vis"></div></section>' : '',
      bil: !!bil,
      soru: bil && !bilOk ? bilHtml(L) : '',
      ipucu: ipB,
      son: sonB,
      menu: `${adimB}${defterB}${qaB}${bil && bilOk ? `<details class="konu band"><summary>Sence? <small>cevapladın, yine bak</small></summary><div class="bil">${bilHtml(L, true)}</div></details>` : ''}<div class="acts"><button class="btn ghost" id="reset" type="button">${P.done[L.id] && !isX && !(K.G(P).st[L.id] & 2) ? 'Yıldız için baştan' : 'Baştan'}</button><button class="btn ghost" id="onceki" type="button" hidden>Önceki kodum</button></div><div class="confirm" id="cf" hidden></div><p class="bildirl"><a href="#bildir">${T('Bir şey bozuksa bildir')}</a></p>`,
      govde: sek
        ? `<div class="sekme" role="tablist">${sekB('g', 'Görev')}${sekB('k', 'Kod')}${!L.ust && visHtml ? sekB('d', 'Dene') : ''}</div>
      ${pane('g', (L.denetim ? gorevB + okuB : okuB + gorevB) + (L.ust ? visHtml : '') + dene2 + planB)}${pane('k', '<details class="ozgorev band" id="ozgorev"><summary></summary><div class="prose"></div></details>' + edB)}${visHtml && !L.ust ? pane('d', visHtml) : ''}`
        : `${!L.denetim ? okuB + gorevB : genis ? gorevB + okuB : gorevB}${L.kur ? '' : dene2}${planB}${L.kur ? visHtml + dene2 : ''}${L.ust ? visHtml : ''}${edB}${L.denetim && !genis ? okuB : ''}${L.ust || L.kur ? '' : visHtml}`,
    });

    if (genis) {
      yanKur(L);
      if (bil && !bilOk) YG.fon(L.ch, P);
    }
    YG.dersKur();
    window.Atolye.okuBagla();
    let kurApi = null;
    if (sek) sekmeKur();
    const ed = editor(
      $('#ed'),
      P.code[L.id] || L.starter,
      v => {
        P.code[L.id] = v;
        save();
        if (kurApi) kurApi.oku(v);
        fonk(v);
      },
      () => $('#run').click(),
      L,
    );
    if (sek) {
      const g0 = ed.goto,
        o0 = ed.odak;
      ed.goto = l => {
        sekAc('k');
        g0(l);
      };
      ed.odak = () => {
        sekAc('k');
        o0();
      };
    }
    /* uzun kodda fonksiyona atla */
    function fonk(v) {
      const f = $('#fgit');
      if (!f) return;
      const l = v
        .split('\n')
        .map((x, i) => [i + 1, (/^[ \t]*(?:static )?(func|class) +(\w+)/.exec(x) || []).slice(1).join(' ')])
        .filter(x => x[1]);
      f.parentNode.hidden = l.length < 3;
      const h =
        '<option value="">Fonksiyona git</option>' +
        l.map(x => `<option value="${x[0]}">${esc(x[1])}</option>`).join('');
      if (f.dataset.h !== h) {
        f.dataset.h = h;
        f.innerHTML = h;
      }
    }
    if ($('#fgit')) {
      fonk(ed.get());
      $('#fgit').onchange = e => {
        const l = +e.target.value;
        e.target.value = '';
        if (l) ed.goto(l);
      };
    }
    /* Silinen kod bir kez geri alınabilir */
    const sakla = () => {
      const v = ed.get();
      if (v.trim() === L.starter.trim() || v === (P.eski || {})[L.id]) return;
      P.eski = P.eski || {};
      P.eski[L.id] = v;
      if (P.geri) delete P.geri[L.id];
      save();
      $('#onceki').hidden = false;
    };
    $('#onceki').hidden = !(P.eski || {})[L.id];
    $('#onceki').onclick = () => {
      const v = P.eski[L.id],
        simdi = ed.get();
      if (v === simdi) return;
      P.eski[L.id] = simdi;
      ed.set(v);
      const r = steps && (P.geri || {})[L.id];
      if (r) {
        delete P.geri[L.id];
        P.step[L.id] = Math.max(P.step[L.id] || 0, r.s);
        if (!r.y && P.yine) delete P.yine[L.id];
        adimaGit(Math.min(r.a, N - 1));
      } /* "Kodu sıfırla"dan önceki adım */
      save();
    };
    let lastRes = null,
      visApi = null;
    if (L.oda) {
      ed.sona();
      const k = $('.komutlar');
      k.onmousedown = e => e.preventDefault();
      k.onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.sil) ed.sil();
        else ed.ekle(L.oda.kom[+b.dataset.p]);
      };
    }
    if (bil) bilBagla(L, nasYarim, bilOk);
    if (L.plan) planBagla(L, ed);
    if (L.vis && L.vis.ayar)
      L.vis.yaz = m => {
        const r = window.sabitYaz(ed.get(), m);
        ed.set(r.src);
        return r.eksik;
      };
    if (L.vis && L.vis.ab)
      L.vis.defter = {
        a: s => {
          const r = K.deneyA(P, L.id, s);
          if (s !== undefined) save();
          return r;
        },
        yaz: k => {
          const r = K.deneyYaz(P, Object.assign({ ders: L.id }, k));
          save();
          return r;
        },
        not: (id, t) => {
          K.deneyNot(P, id, t);
          save();
        },
        liste: () =>
          K.deney(P)
            .kayit.filter(r => r.ders === L.id)
            .reverse(),
        koy: s => {
          sakla();
          ed.set(s);
        },
      };
    if (L.kur) {
      L.kur.yaz = v => ed.set(v);
      $('#kurkod').ontoggle = () => ed.sigdir();
    }
    if (L.vis && (L.vis.kind === 'egri' || L.vis.kind === 'teshis')) L.vis.yazKod = v => ed.set(v);
    if (L.vis && L.vis.kind === 'okunur') L.vis.isaret = () => cur === N - 1 || !!P.done[L.id];
    if (L.vis) {
      visApi = mountVis(L, $('#vis'), () => ed.get());
      if (L.vis.ayarSonra && P.done[L.id]) visApi.ayarAc();
    }
    if (L.kur && !L.vis2) kurApi = visApi;
    let vis2 = null;
    if (L.vis2) {
      const dur = stopVis;
      vis2 = (L.kur ? window.visKur : window.MadenSahne.visDuello)(L, $('#vis2'), () => ed.get());
      const v2 = vis2;
      stopVis = () => {
        if (dur) dur();
        v2.stop();
      };
      if (L.kur) {
        kurApi = vis2;
        vis2 = null;
      }
    }

    if ($('#bedel')) bedelBagla(L);
    if ($('#absec'))
      kiyasBagla(
        L,
        () => ed.get(),
        () => {
          if (visApi && visApi.dur) visApi.dur();
        },
      );

    const hintsEl = $('#hints');
    const showHints = n => {
      const H = S().hints || [];
      $('#hinth').textContent = n ? 'İpuçları' : 'Takıldın mı?';
      hintsEl.innerHTML = H.slice(0, n)
        .map(h => `<li>${isX && !L.zor ? codeify(h) : h}</li>`)
        .join('');
      $('#hint').textContent = n >= H.length ? 'İpucu bitti' : 'İpucu ' + (n + 1) + '/' + H.length;
      const p = n >= H.length ? parcaList() : [];
      $('#parcaver').hidden = !p.length || parcaOn;
      $('#showsol').hidden = n < H.length || (p.length > 0 && !parcaOn);
    };
    /* İpuçları bitince önce karışık satırlar, en son çözüm */
    let parcaOn = false;
    const parcaList = () => {
      if (L.kur) return [];
      const p = window.Oda.parcalar(S().cozum || L.cozum, steps ? (cur ? steps[cur - 1].cozum : L.starter) : L.starter);
      return p.length > 1 && p.length <= 24 ? p : [];
    };
    $('#parcaver').onclick = () => {
      const p = parcaList();
      parcaOn = true;
      const h = $('#parca');
      h.hidden = false;
      h.innerHTML = window.Oda.parcaHtml(p);
      h.onclick = e => {
        const b = e.target.closest('[data-p]');
        if (b) {
          ed.ekle(p[+b.dataset.p]);
          b.classList.add('kon');
        }
      };
      showHints(hn);
      if (!L.kur) gor($('#ed'));
    };
    let hn = 0;
    const renderStep = () => {
      $('#gbody').innerHTML = isX && !L.zor ? codeify(L.gorevText) : S().gorev;
      $('#gtitle').textContent = steps ? cur + 1 + '. adım: ' + S().baslik : isX ? 'Görev' : gAd;
      if (steps) {
        const u = ulas(),
          bitti = P.done[L.id] && !(P.yine || {})[L.id];
        $('#steps').innerHTML = steps
          .map(
            (st, j) =>
              `<li class="${j === cur ? 'now' : j < u || bitti ? 'done' : ''}"><button type="button" data-ad="${j}" ${j > u ? 'disabled' : ''} ${j === cur ? 'aria-current="step"' : ''}><span>${j + 1}</span>${esc(st.baslik)}</button></li>`,
          )
          .join('');
        const n = $('#steps .now'),
          k = $('#steps');
        if (n) k.scrollLeft = Math.max(0, n.offsetLeft - k.offsetLeft - 16);
        const es = S().eski && P.code[S().eski];
        $('#gbody').insertAdjacentHTML(
          'beforeend',
          es
            ? `<details class="eskikod"><summary>Eski kodun: ${esc((LESSONS.find(l => l.id === S().eski) || {}).title || '')}</summary><pre class="kod">${editor.hl(es)}</pre></details>`
            : '',
        );
      }
      YG.sonra(null);
      YG.ilerle(cur, N);
      if (sek) {
        $('#ozgorev summary').textContent = $('#gtitle').textContent;
        $('#ozgorev .prose').innerHTML = $('#gbody').innerHTML;
      }
      hn = Math.min(P.hints[hk()] || 0, (S().hints || []).length);
      parcaOn = false;
      $('#parca').hidden = true;
      $('#sol').hidden = true;
      $('#cf').hidden = true;
      $('#cf').innerHTML = '';
      {
        const an = $('#ans');
        if (an) {
          an.hidden = true;
          an.innerHTML = '';
        }
      }
      showHints(hn);
    };
    renderStep();
    let kosu = 0; /* Baştan ve adım değiştirme, süren kontrolü geçersiz kılar */
    const kosuBitir = () => {
      kosu++;
      const b = $('#run');
      b.disabled = false;
      b.firstChild.textContent = calis;
    };
    const adimaGit = j => {
      kosuBitir();
      cur = j;
      lastRes = null;
      renderStep();
      $('#win').hidden = true;
      YG.kapat();
    };
    if (steps)
      $('#steps').onclick = e => {
        const b = e.target.closest('[data-ad]');
        if (b && +b.dataset.ad !== cur) adimaGit(+b.dataset.ad);
      };
    $('#hint').onclick = () => {
      const kapali = $('#hintsec').hidden;
      YG.kapat();
      $('#hintsec').hidden = false;
      if (kapali && hn) return;
      if (hn < (S().hints || []).length) {
        hn++;
        P.hints[hk()] = hn;
        save();
        showHints(hn);
      }
    };
    const confirmBox = (yer, msg, yes, fn) => {
      /* yer: onayın altında açılacağı düğme satırı */
      const cf = $('#cf');
      yer.after(cf);
      cf.hidden = false;
      cf.innerHTML = `<p>${msg}</p><button class="btn small" type="button">${yes}</button> <button class="btn ghost small" type="button">Vazgeç</button>`;
      const [a, b] = cf.querySelectorAll('button');
      a.onclick = () => {
        cf.hidden = true;
        fn();
      };
      b.onclick = () => {
        cf.hidden = true;
      };
      requestAnimationFrame(() =>
        cf.scrollIntoView({ block: 'nearest' }),
      ); /* İngilizcede yazı çevrilince kutunun boyu değişir */
    };
    /* kod ilk haline, adımlı ders ilk adıma döner. İpuçlarına dokunmaz. */
    const kodBas = () => {
      if (P.geri) delete P.geri[L.id];
      P.bas = Object.assign(P.bas || {}, { [L.id]: Date.now() });
      kosuBitir();
      sakla();
      ed.set(L.starter);
      ed.mark(0);
      if (steps) {
        cur = 0;
        if (P.done[L.id]) P.yine = Object.assign(P.yine || {}, { [L.id]: 1 });
        P.xs = Object.assign(P.xs || {}, {
          [L.id]: P.done[L.id] ? N : Math.max((P.xs || {})[L.id] || 0, P.step[L.id] || 0),
        });
        P.step[L.id] = 0;
      }
      save();
      lastRes = null;
      $('#win').hidden = $('#ressec').hidden = true;
      renderStep();
    };
    /* Yardım'daki "Baştan": ders yıldız için yeniden çözülür, ipuçları da sıfırlanır */
    $('#reset').onclick = () =>
      confirmBox(
        $('#reset').parentNode,
        (L.kur ? 'Oda' : 'Kodun') +
          ' ilk haline dönsün mü? Şimdiki kodunu "Önceki kodum" ile geri alabilirsin. ' +
          (steps ? 'İlk adıma dönersin, i' : 'İ') +
          'puçları da sıfırlanır.' +
          (isX ? '' : ' Bu sefer ipucusuz çözersen ikinci yıldızı alırsın.'),
        'Evet, baştan başla',
        () => {
          for (const k of Object.keys(P.hints)) if (k === L.id || k.startsWith(L.id + ':')) delete P.hints[k];
          P.bas = Object.assign(P.bas || {}, { [L.id + ':i']: Date.now() });
          const g = K.G(P);
          delete g.sol[L.id];
          delete g.tries[L.id];
          kodBas();
        },
      );
    /* editörün üstündeki "Kodu sıfırla": yalnızca kod. İlerlemiş adım varsa önce sorar. */
    {
      const sifirla = (yer, sonra) => {
        const yap = () => {
          const v = ed.get(),
            r = { a: cur, s: P.step[L.id] || 0, y: (P.yine || {})[L.id] ? 1 : 0 };
          kodBas();
          if (steps && (P.eski || {})[L.id] === v) {
            P.geri = Object.assign(P.geri || {}, { [L.id]: r });
            save();
          }
          if (!$('#onceki').hidden) sonra();
        };
        if (cur)
          confirmBox(
            yer.closest('.yd-gen') || yer,
            T('Kodun ilk haline dönsün mü? İlk adıma dönersin. Şimdiki kodunu "Önceki kodum" ile geri alabilirsin.'),
            T('Evet, sıfırla'),
            yap,
          );
        else yap();
      };
      const r = ed.sifirKur({ sor: sifirla, geri: () => $('#onceki').click() }),
        u = $('.edwrap .yd-gen');
      if (u) {
        const k = $('#kodgen');
        if (k) u.insertBefore(r, k);
        else u.append(r);
      }
    }
    $('#showsol').onclick = () => {
      const sol = $('#sol');
      if (!sol.hidden) {
        sol.hidden = true;
        return;
      }
      sol.hidden = false;
      K.G(P).sol[L.id] = 1;
      save();
      const cz = S().cozum || L.cozum;
      sol.innerHTML = `${steps ? '<small>Bu adımın sonunda kod böyle olabilir:</small><br>' : L.bos ? '<small>Çözümlerden biri. Seninki buna benzemek zorunda değil.</small><br>' : ''}<code>${editor.hl(cz)}</code><button class="btn small" id="usesol" type="button">${L.kur ? 'Odaya koy' : 'Editöre koy'}</button>`;
      $('#usesol').onclick = () =>
        confirmBox(
          sol,
          (L.kur ? 'Kurduğun oda gidecek' : 'Editördeki kodun gidecek') +
            ', yerine çözüm gelecek. Önce kendin denersen daha iyi öğrenirsin.',
          'Çözümü koy',
          () => {
            sakla();
            ed.set(cz);
            YG.kapat();
            if (!L.kur) gor($('#ed'));
          },
        );
    };
    const ipucu = () => ipucuIstek(L, ed.get(), lastRes, $('#q').value.trim());
    $('#ask').onclick = () => ipucuSor(ipucu(), $('#ans'), $('#ask'));
    $('#askkop').onclick = () => AI.kopyala(ipucu(), $('#ans'));
    qaMount(L, () => ({ step: steps ? S() : null, code: ed.get() }));
    const mk = $('#mkx');
    if (mk) mk.onclick = () => makeExtra(L, mk, $('#xst'));

    /* kod geçti: adımı ya da dersi kaydet, kazancı döndür */
    const gecti = src => {
      if (!isX && K.MODS.includes(L.id) && cur === N - 1) K.G(P).ok[L.id] = src;
      if (steps && cur < N - 1) {
        const yeni = !P.done[L.id] && cur + 1 > Math.max(P.step[L.id] || 0, (P.xs || {})[L.id] || 0);
        P.step[L.id] = Math.max(P.step[L.id] || 0, cur + 1);
        const a = yeni ? K.addXp(P, 15) : { n: 0, up: 0 };
        kartlar.push(...V.celeOf(a.up));
        return a;
      }
      if (P.yine) delete P.yine[L.id];
      const r = K.finish(P, L);
      if (L.oda && window.Robot.satirSay(src) <= L.oda.kisa && !(r.st & 4)) {
        const b = K.bonus(P, L.id);
        r.st |= 4;
        r.xp += b.n;
        r.why.push(['Kısa kod', b.n]);
        r.up = r.up || b.up;
      }
      if (L.zor) {
        r.st = K.G(P).st[L.parent] || 0;
        if (!K.G(P).sol[L.id]) {
          const b = K.bonus(P, L.parent);
          r.st |= 4;
          if (b.n) {
            r.xp += b.n;
            r.why.push(['Üçüncü yıldız', b.n]);
            r.up = r.up || b.up;
          }
        }
      }
      kartlar.push(...V.celeOf(r.up, r.yeni));
      return r;
    };
    $('#run').onclick = () => {
      const btn = $('#run'),
        no = ++kosu,
        bosa = () => no !== kosu || !main.contains(btn);
      YG.sonra(null);
      btn.disabled = true;
      btn.firstChild.textContent = 'Çalışıyor…';
      K.unlockAudio();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      setTimeout(async () => {
        if (bosa()) return;
        const src = duzelt(ed);
        const res = EN.runTests(L, src, cur),
          g = K.G(P);
        lastRes = res;
        g.tries[L.id] = (g.tries[L.id] || 0) + 1;
        const kazanc = res.passed ? gecti(src) : null;
        save(); /* ilerleme hemen yazılır, animasyon yarıda kalsa da ders bitmiş sayılır */
        if (L.oda && !res.compileError) {
          $('#ressec').hidden = $('#win').hidden = true;
          $('#vissec').scrollIntoView({ behavior: 'smooth', block: 'start' });
          await visApi.kosu(src);
          if (bosa()) return;
        }
        btn.firstChild.textContent = calis;
        showHints(hn);
        $('#win').hidden = true;
        if (vis2) vis2.onRun(res);
        if (L.oda) {
          /* sahnesi yukarıda oynadı */
        } else if (visApi && visApi.reset) visApi.reset();
        else if (visApi && visApi.onRun) visApi.onRun(res);
        if (!res.passed && !L.oda && g.tries[L.id] >= 2 && !hn && $('#ydmenu #defter')) $('#ydac').classList.add('bak');
        const hedef = !res.compileError && (L.boss || L.ust || sek) ? $('#vissec') : null;
        if (hedef) gor(hedef, { behavior: 'instant', block: 'start' });
        const bekle =
          L.oda && !res.compileError
            ? odaSonuc(res, ed)
            : YG.sonuc(res, src, ed, P, { cur, kur: L.kur, hit: L.boss && visApi ? visApi.hit : null, bosa });
        await bekle;
        if (bosa()) return; /* bu arada sayfadan çıkıldı ya da adım değişti */
        if (L.boss && visApi) {
          visApi.end(res);
          if (res.passed) await new Promise(f => setTimeout(f, 1500));
          if (bosa()) return;
        }
        btn.disabled = false;
        if (!res.passed) return;
        updateTop();
        if (steps && cur < N - 1) {
          K.snd('adim');
          YG.adim({
            no: cur + 1,
            xp: kazanc.n,
            metin:
              'Sırada <b>' +
              esc(steps[cur + 1].baslik) +
              '</b> var. ' +
              (L.kur && L.kur.izle
                ? ''
                : L.kur
                  ? 'Kurduğun oda duruyor, onu değiştireceksin.'
                  : 'Aynı kodun üstüne ekleyeceksin.'),
            dene: !!L.vis && !L.kur,
            git: () => {
              adimaGit(cur + 1);
              if (sek) sekAc('g');
              gor($('#gtitle'));
            },
            bak: () => gor($('#vissec')),
          });
          V.cele(kartlar);
          kartlar = [];
        } else {
          const r = kazanc;
          if (steps) renderStep();
          if (L.vis && L.vis.ayarSonra) visApi.ayarAc();
          showWin(L, r);
          if (kartlar.length)
            setTimeout(
              () => {
                if (main.contains(btn)) kartGoster();
              },
              L.boss || $('.yd-bolum') ? 4600 : 2600,
            );
        }
      }, 30);
    };
  }

  /* ---------- açılış bilmecesi: önce tahmin, sonra açıklama ve eldeki parça ---------- */
  function bilHtml(L, eski, akis) {
    /* akis: örnek ayrı sayfada, burada tekrar gösterilmez */
    const N = (window.NASIL || {})[L.id],
      b = L.bilmece,
      c = (P.bil || {})[L.id],
      ok = c || P.done[L.id],
      op = b.o.map((o, i) => [o, i]);
    for (let i = 0; i < (L.id.length * 7 + L.id.charCodeAt(1)) % op.length; i++) op.push(op.shift());
    return `<h2>Sence?</h2><div class="prose">${b.s}</div>${b.kod ? `<pre class="kod">${editor.hl(b.kod)}</pre>` : ''}
    <div class="siklar metin">${op.map(([o, i]) => `<button type="button" data-i="${i}" ${ok ? 'disabled' : ''} class="${ok && !i ? 'ok' : ok && c === i + 1 ? 'no' : ''}">${o}</button>`).join('')}</div>
    ${ok ? `<div class="aciklama"><div class="prose">${c === 1 ? '<p><b>Bildin.</b></p>' : c ? (b.n && b.n[c - 2] ? `<p class="neden">${b.n[c - 2]}</p>` : '<p><b>Böyle değilmiş.</b></p>') : ''}${b.a}</div></div>${N ? (!akis && (P.done[L.id] || eski) ? YG.nasilHtml(N) : '') : b.parca ? `<div class="elde"><h3>Eline geçen parça</h3><pre class="kod">${editor.hl(b.parca)}</pre></div>` : ''}` : '<p class="muted"></p>'}`;
  }
  /* Bölümler arasında gezinti. gorevde: görev açık, bölümlere yalnızca geri okuyla dönülür; o sırada ilerleme kaydı değişmez. */
  function bilBagla(L, yarim, gorevde) {
    const h = $('#bil');
    if (!h) return; /* bilmecesi olmayan ders */
    const N = (window.NASIL || {})[L.id],
      cevapli = () => !!((P.bil || {})[L.id] || P.done[L.id]);
    let don = null;
    const adimda = i => {
      if (don || (P.nas || {})[L.id] === i) return;
      P.nas = Object.assign(P.nas || {}, { [L.id]: i });
      save();
    }; /* pencere ya da sayfa değişirse aynı adımdan sürer */
    const goreve = () => {
      don = goreve;
      if (P.nas && P.nas[L.id]) {
        delete P.nas[L.id];
        save();
      }
      YG.goreve(h);
      YG.geri(gorevden);
    };
    const gorevden = () => {
      YG.gorevden(h);
      if (GENIS.matches) YG.fon(L.ch, P);
      if (N) nasil(N.adim.length);
      else soru();
    };
    const konu = (sondan, ilk) => YG.konu(h, L, { bit: () => soru(), don, sondan, ilk });
    const nasil = ilk => YG.nasil(h, N, { bit: goreve, adimda, ilk, geri: () => soru(), don });
    const ileri = () => (N ? nasil(1) : goreve());
    const soru = yeni => {
      h.innerHTML = bilHtml(L, false, true);
      YG.geri(() => konu(true));
      if (cevapli()) return YG.bildi(h, ileri, don, yeni);
      YG.soruda(h);
    };
    h.onclick = e => {
      const b = e.target.closest('.siklar button');
      if (!b || b.disabled) return;
      P.bil = P.bil || {};
      P.bil[L.id] = +b.dataset.i + 1;
      if (N) P.nas = Object.assign(P.nas || {}, { [L.id]: 1 });
      save();
      K.unlockAudio();
      K.snd(b.dataset.i === '0' ? 'ok' : 'tik', 4);
      soru(true);
    };
    YG.gorevKur(!gorevde);
    if (gorevde) {
      don = goreve;
      YG.geri(gorevden);
    } else if (yarim) nasil(P.nas[L.id]);
    else konu(false, true); /* önce konu anlatılır, sonra sorulur */
  }
  /* ---------- boss planı: önce sen böl, sonra yaz ---------- */
  function planBagla(L, ed) {
    const h = $('#plan'),
      v = (P.plan || {})[L.id] || '',
      bitti = P.done[L.id];
    if (L.planSoru) {
      /* iki soru, iki cevap: kayıtta yine satır satır durur */
      const [bir, ...iki] = v.split('\n');
      h.innerHTML = `<h2>Önce teşhis</h2>${L.planSoru.map((s, i) => `<label for="ps${i}">${s}</label><textarea rows="2" id="ps${i}">${esc(i ? iki.join('\n') : bir)}</textarea>`).join('')}
      ${bitti ? `<h3>Böyle de düzeltilebilirdi</h3><ol>${L.plan.map(x => `<li>${x}</li>`).join('')}</ol>` : ''}`;
      const ts = [...h.querySelectorAll('textarea')];
      for (const t of ts)
        t.oninput = () => {
          P.plan = P.plan || {};
          P.plan[L.id] = ts.map(x => x.value.replace(/\s*\n\s*/g, ' ')).join('\n');
          save();
        };
      return;
    }
    h.innerHTML = `<h2>Planın</h2><p>Kod yazmadan önce işi kendi cümlelerinle parçala. Neyi önce yapacaksın, hangisi ötekine dayanıyor? Her satıra bir parça.</p>
    <textarea rows="4" aria-label="Planın" placeholder="Önce ...&#10;Sonra ...&#10;En son ...">${esc(v)}</textarea><div class="acts"><button type="button" class="btn ghost">Koda yorum olarak ekle</button></div>
    ${bitti ? `<h3>Böyle de bölünebilirdi</h3><ol>${L.plan.map(x => `<li>${x}</li>`).join('')}</ol>` : ''}`;
    const t = $('textarea', h);
    t.oninput = () => {
      P.plan = P.plan || {};
      P.plan[L.id] = t.value;
      save();
    };
    $('button', h).onclick = () => {
      const ls = t.value
        .split('\n')
        .map(x => x.trim())
        .filter(Boolean);
      if (!ls.length) return t.focus();
      const k = ed
          .get()
          .split('\n')
          .filter(l => !/^# \d+\) /.test(l)),
        i = Math.max(0, k.findIndex(l => /^extends\b/.test(l)) + 1);
      k.splice(i, 0, ...ls.map((x, j) => '# ' + (j + 1) + ') ' + x));
      ed.set(k.join('\n'));
      $('#ed').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }
  /* Robot odası: sonuç sahnede görünür, burada yalnızca derleme hatası ve satır işareti kalır */
  async function odaSonuc(res, ed) {
    const k = res.results.find(r => !r.ok),
      m = k && /\(satır (\d+)\)$/.exec(k.msg || '');
    ed.mark(m ? +m[1] : 0);
    $('#ressec').hidden = true;
  }

  /* Telefonun koyduğu kıvrık tırnak gibi harfleri düzeltip çalışan kodu editöre de yazar */
  function duzelt(ed) {
    const a = ed.get(),
      b = GD.duzelt(a);
    if (b !== a) ed.set(b);
    return b;
  }

  /* Tasarım dersi bitince: bu kararı kim sevmez, bedeli ne? Doğru cevabı yok, seçim P.bedel'de durur. Bedel önce sorulur, sonra gösterilir. */
  function bedelBagla(L) {
    const h = $('#bedel'),
      k = window.BEDEL[L.id];
    let ac = false;
    const ciz = () => {
      const s = ((P.bedel || {})[L.id] || {}).s;
      h.innerHTML = `<h2>${T('Bunu kim sevmez?')}</h2><p>${T('Her tasarım kararı birinin hoşuna gitmez. En çok kimin canı sıkılır?')}</p><div class="siklar metin">${k.kim.map((x, i) => `<button type="button" data-s="${i}" class="${s === i ? 'secim' : ''}" aria-pressed="${s === i}">${x[0]}</button>`).join('')}</div>${s === undefined || !k.kim[s] ? '' : `<div class="aciklama" role="status"><p>${k.kim[s][1]}</p></div><h3>${T('Peki sen neyi feda ettin?')}</h3>${ac ? `<p>${k.feda}</p>` : `<p>${T('Önce kendin bir cümleyle söyle, sonra bizimkine bak.')}</p><button type="button" class="btn ghost" data-ac>${T('Bizim cevabımız')}</button>`}`}`;
    };
    h.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.snd('tik');
      if ('ac' in b.dataset) ac = true;
      else {
        P.bedel = P.bedel || {};
        P.bedel[L.id] = { s: +b.dataset.s, t: Date.now() };
        save();
      }
      const y = b.dataset.s;
      ciz();
      const f = y === undefined ? null : h.querySelector(`[data-s="${y}"]`);
      if (f) f.focus({ preventScroll: true });
    };
    ciz();
  }

  /* Biten mekaniğin karşılaştırması: aynı parkur, iki ayar. Doğru cevabı yok, seçim P.kiyas'ta durur. */
  function kiyasBagla(L, getSrc, anaDur) {
    const h = $('#absec'),
      k = window.KIYAS[L.id],
      AD = [...k.etiket, 'Fark etmedim'],
      sec = () => ((P.kiyas || {})[L.id] || {}).s;
    h.innerHTML = `<h2>Hangisi daha iyi?</h2><p>${k.soru}</p><div id="abvis"></div><div class="acts" id="abac"><button type="button" class="btn">Karşılaştır</button></div><div id="abcevap"></div>`;
    const cevap = () => {
      const s = sec();
      $('#abcevap').innerHTML =
        `<p><b>Hangisini oyununa koyardın?</b></p><div class="siklar metin">${AD.map((x, i) => `<button type="button" data-s="${i}" class="${s === i ? 'secim' : ''}" aria-pressed="${s === i}">${x}</button>`).join('')}</div>${s === undefined ? '' : `<div class="aciklama"><p>${k.a}</p></div>`}`;
    };
    if (sec() !== undefined) cevap();
    $('#abac button').onclick = () => {
      K.unlockAudio();
      anaDur();
      $('#abac').remove();
      const eksik = window.sabitYaz(getSrc(), k.sabit).eksik;
      const api = window.Stage(
          {
            vis: Object.assign({}, L.vis, {
              ayar: null,
              ornek: null,
              dugme: null,
              olcum: false,
              startText: 'Oyna',
              kiyas: { etiket: k.etiket, sabit: k.sabit, gorsel: false },
            }),
          },
          $('#abvis'),
          eksik.length ? () => L.cozum : getSrc,
        ),
        dur = stopVis;
      if (eksik.length)
        $('#abvis').insertAdjacentHTML(
          'beforeend',
          `<p class="muted">Kodunda ${eksik.join(' ve ')} yok, burada örnek çözüm oynuyor.</p>`,
        );
      stopVis = () => {
        if (dur) dur();
        api.stop();
      };
      cevap();
      $('#abvis [data-k=start]').click();
      $('#absec').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $('#abcevap').onclick = e => {
      const b = e.target.closest('[data-s]');
      if (!b) return;
      P.kiyas = P.kiyas || {};
      P.kiyas[L.id] = { s: +b.dataset.s, t: Date.now() };
      save();
      K.snd('tik');
      cevap();
    };
  }

  function showWin(L, r) {
    const isX = !!L.extra,
      st = r.st,
      ek =
        L.zor && !(st & 4)
          ? [`<p>${T('Çözüme baktığın için üçüncü yıldız gelmedi. Yardım\'dan "Baştan"a bas ve kendin çöz.')}</p>`]
          : [];
    const nx = V.ileri(isX ? L.parent : L.id);
    if (L.plan) {
      const p = ((P.plan || {})[L.id] || '').trim();
      ek.push(
        `${
          p
            ? `<h3>${L.planSoru ? 'Teşhisin' : 'Planın'}</h3><ul>${p
                .split('\n')
                .filter(x => x.trim())
                .map(x => `<li>${esc(x)}</li>`)
                .join('')}</ul>`
            : ''
        }<h3>${L.planSoru ? 'Böyle de düzeltilebilirdi' : 'Böyle de bölünebilirdi'}</h3><ol class="ornekplan">${L.plan.map(x => `<li>${x}</li>`).join('')}</ol>`,
      );
    }
    ek.push(isX && !L.zor ? `<p>${codeify(L.ozetText || '')}</p>` : `<h3>Oyunlarda</h3><p>${L.ozet.oyun}</p>`);
    if (L.tasarim) ek.push(window.MadenSahne.fikirHtml(L));
    if (!isX && window.KAVRAM[L.id]) ek.push(V.kavramHtml(L.id, 'h3'));
    if (!isX) {
      ek.push(window.Dosyalar ? window.Dosyalar.dersHtml(P, L.id) : '');
      if (!(st & 2))
        ek.push(
          '<p>' +
            (L.bos && L.bos.ara ? 'Öteki iki yıldız' : 'İkinci yıldız') +
            ' için Yardım\'daki "Yıldız için baştan"a bas ve dersi ipucusuz çöz.</p>',
        );
      if (L.oda && !(st & 4))
        ek.push(
          '<p>Üçüncü yıldız için odayı en çok ' +
            L.oda.kisa +
            ' satırla çöz. Kodun ' +
            window.Robot.satirSay(P.code[L.id] || L.starter) +
            ' satır.</p>',
        );
      if (L.plan && !(st & 4))
        ek.push(
          '<p>' +
            (L.planSoru
              ? 'Üçüncü yıldız için teşhisteki iki soruyu da cevapla.'
              : 'Üçüncü yıldız için kod yazmadan önce planını en az iki satır yaz.') +
            '</p>',
        );
    }
    const bol = !isX && !L.secmeli && r.first ? ANA.filter(l => l.ch === L.ch) : [],
      dug = [];
    if (!isX && !L.boss && !L.oda && !L.bos && !(st & 4))
      dug.push(
        window.ZOR[L.id]
          ? `<a class="btn ghost" href="#zor-${L.id}">${T('Üçüncü yıldız')}</a>`
          : `<a class="btn ghost" href="#bonus-${L.id}">${T('Üçüncü yıldız')}</a>`,
      );
    /* Oyunum'a yalnızca bu dersle yeni bir bölüm açılınca çağrılır */
    {
      const b = r.first && !isX && K.LEVELS.find(l => l.ders.includes(L.id) && l.ders.every(d => P.done[d]));
      if (b)
        dug.push(
          `<a class="btn ghost" href="#oyunum" data-bolum="${b.id}">${T('Yeni bölümü oyna:')} ${esc(T(b.ad))}</a>`,
        );
    }
    $('#ydson').hidden = false;
    const son = [
      $('#bedel') && ['Bunu kim sevmez?', '#bedel'],
      $('#absec') && ['İki ayarı karşılaştır', '#absec'],
      $('#derin') && ['Derine in', '#derin'],
    ].filter(Boolean);
    {
      const g = bol.length && bol.every(l => P.done[l.id]) ? window.Atolye.oneri(P) : null;
      if (g && g.bolum === L.ch)
        dug.push(`<a class="btn ghost" href="#proje-${g.id}">${T('Bilgisayarda yap:')} ${esc(g.ad)}</a>`);
    }
    YG.kazan(L, r, {
      P,
      V,
      nx,
      isX,
      oyunda: !isX && (K.EKLER[L.id] || K.ILK[L.id]),
      ek: ek.join(''),
      dug,
      son,
      eklendi: (!isX && (K.EKLER[L.id] || (!P.done.zipla && K.ILK[L.id]))) || '',
      bolum:
        bol.length && bol.every(l => P.done[l.id])
          ? {
              ad: T(CHAPTERS.find(c => c.id === L.ch).title),
              ders: bol.length,
              yildiz: bol.reduce((t, l) => t + K.stars(P, l.id), 0),
            }
          : null,
      git: q => {
        const e = $(q);
        if (q === '#derin') {
          if (e.closest('#ydmenu')) YG.menu();
          e.open = e.closest('.konu').open = true;
        }
        gor(e);
      },
    });
  }

  /* ---------- serbest alan ---------- */
  function renderFree() {
    updateTop();
    V.chrome(null);
    const ilk =
        'extends Node\n\nfunc _ready():\n\tvar enemies = ["slime", "bat", "skeleton"]\n\tfor d in enemies:\n\t\tprint(d.to_upper(), " ' +
        T('geldi!') +
        '")\n',
      start = P.code.__free || ilk;
    main.innerHTML = `<div class="lesson" style="--cc:var(--c-t)">
    ${YG.ust('Serbest alan', geriYer)}
    <section class="band"><p class="prose">Burada ne istersen yaz. <code>_ready()</code> çalışır, <code>print</code> ile yazdırdıkların aşağıda çıkar. <code>add_child</code> ile node eklersen scene tree'yi da görürsün.</p></section>
    <section class="band edwrap"><div id="ed"></div><div class="acts"><button class="btn big" id="run" type="button">Çalıştır</button></div></section>
    <section class="band" id="ressec" hidden><h2>Çıktı</h2><div id="res"></div></section></div>`;
    const ed = editor(
      $('#ed'),
      start,
      v => {
        P.code.__free = v;
        save();
      },
      () => $('#run').click(),
    );
    ed.sifirKur({
      bas: ilk,
      bitti: () => {
        $('#ressec').hidden = true;
      },
    });
    $('#run').onclick = () => {
      const r = EN.runFree(duzelt(ed));
      $('#ressec').hidden = false;
      ed.mark(r.line || 0);
      $('#res').innerHTML =
        `<pre class="console">${esc(r.out.join('\n') || T('(ekrana bir şey yazılmadı)'))}</pre>${r.agac ? '<h3>Scene tree</h3><pre class="agac">' + esc(r.agac.join('\n')) + '</pre>' : ''}${r.err ? `<div class="errbox"><b>${r.line ? r.line + '. satırda hata var' : 'Hata var'}</b><p>${esc(r.err)}</p></div>` : ''}`;
    };
  }

  /* ---------- görseller ---------- */
  const VW = 640,
    VH = 360;
  const cssCache = new Map();
  let cssProbe = null;
  function css(n) {
    let v = cssCache.get(n);
    if (v) return v;
    if (!cssProbe) {
      cssProbe = document.createElement('i');
      cssProbe.style.display = 'none';
      document.body.appendChild(cssProbe);
    }
    cssProbe.style.color = 'var(' + n + ')';
    v = getComputedStyle(cssProbe).color || '#888';
    cssCache.set(n, v);
    return v;
  }
  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => cssCache.clear());
  } catch (e) {
    /* yok */
  }
  new MutationObserver(() => cssCache.clear()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class', 'style'],
  });
  function canvasIn(host) {
    const fig = document.createElement('div');
    fig.className = 'fig';
    const cv = document.createElement('canvas');
    fig.appendChild(cv);
    host.appendChild(fig);
    const ctx = cv.getContext('2d');
    const fit = () => {
      const r = fig.getBoundingClientRect();
      const d = window.devicePixelRatio || 1;
      cv.width = Math.max(1, r.width * d);
      cv.height = Math.max(1, r.height * d);
      ctx.setTransform(cv.width / VW, 0, 0, cv.height / VH, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(() => {
      fit();
      if (api.redraw) api.redraw();
    });
    ro.observe(fig);
    const toV = e => {
      const r = cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * VW, y: ((e.clientY - r.top) / r.height) * VH };
    };
    const api = { cv, ctx, fig, toV, ro, redraw: null };
    return api;
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function note(host) {
    const p = document.createElement('p');
    p.className = 'vnote';
    host.appendChild(p);
    return t => {
      p.textContent = t;
    };
  }
  function controls(host, defs) {
    const d = document.createElement('div');
    d.className = 'pad';
    d.innerHTML = defs
      .map(x => `<button type="button" class="btn ${x.cls || 'ghost'}" data-k="${x.k}">${x.t}</button>`)
      .join('');
    host.appendChild(d);
    return d;
  }
  function holdButtons(pad, held) {
    pad.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      if (!k.startsWith('a:')) return;
      const a = k.slice(2);
      const on = e => {
        e.preventDefault();
        held.add(a);
        b.classList.add('on');
        try {
          b.setPointerCapture(e.pointerId);
        } catch (er) {
          /* yok */
        }
      };
      const off = () => {
        held.delete(a);
        b.classList.remove('on');
      };
      b.addEventListener('pointerdown', on);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('lostpointercapture', off);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  function gridOf(L) {
    return (L.vis.grid || []).map(r => r.slice());
  }
  function toGDGrid(g) {
    return g.map(r => r.slice());
  }
  function callUser(src, fn, args, extra) {
    const prog = GD.parse(src);
    const rt = new GD.Runtime({ stepLimit: 3000000 });
    const cls = rt.load(prog);
    const inst = rt.instantiate(cls, null);
    if (extra) extra(rt, inst);
    return { v: rt.call(inst, fn, args), rt, inst };
  }

  function mountVis(L, host, getSrc) {
    const k = L.vis.kind;
    const M = {
      oda: window.Oda.OdaVis,
      boss: V.boss,
      agac: window.Atolye.visAgac,
      yangin: window.Atolye.visYangin,
      maden: (window.MadenSahne || {}).visMaden,
      sans: window.visSans,
      arena: window.visArena,
      koloni: window.visKoloni,
      canta: window.visCanta,
      avci: window.visAvci,
      soz: window.visSoz,
      kare: window.visKare,
      kur: window.visKur,
      egri: window.visEgri,
      teshis: window.visTeshis,
      okunur: window.visOkunur,
      sesler: window.visSesler,
      stage: (a, b, c) => window.Stage(a, b, c),
      bars: visBars,
      fill: visGrid,
      path: visGrid,
      cost: visGrid,
      dungeon: visDungeon,
      plat: visPlat,
      cooldown: visCooldown,
      chase: visChase,
      signal: visSignal,
    }[k];
    if (!M) return null;
    const api = M(L, host, getSrc, { P: () => P, save }) || {};
    stopVis = () => {
      if (api.stop) api.stop();
    };
    return api;
  }

  function visBars(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [{ k: 'go', t: 'Karışık diziyle çalıştır', cls: '' }]);
    let frames = [],
      fi = 0,
      raf = 0,
      arr = [],
      changed = -1;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      const a = frames[fi] || arr;
      if (!a.length) return;
      const mx = Math.max(...a.map(x => GD.num(x))) || 1,
        w = VW / a.length;
      a.forEach((v, i) => {
        const h = (GD.num(v) / mx) * (VH - 40);
        c.fillStyle = i === changed ? css('--acc') : css('--c-a');
        rrect(c, i * w + 3, VH - h - 10, w - 6, h, 4);
        c.fill();
      });
    };
    C.redraw = draw;
    const go = () => {
      cancelAnimationFrame(raf);
      arr = Array.from({ length: 16 }, () => 5 + Math.floor(Math.random() * 95));
      frames = [arr.slice()];
      fi = 0;
      changed = -1;
      try {
        const input = arr.slice();
        callUser(getSrc(), L.vis.fn, [input], rt => {
          rt.trace = {
            arr: input,
            on: (o, j) => {
              if (frames.length < 3000) frames.push(Object.assign(o.slice(), { j }));
            },
          };
        });
        say(frames.length - 1 + ' kez diziye yazdın. Sarı çubuk o adımda değişen eleman.');
      } catch (e) {
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      let last = 0;
      const step = t => {
        if (t - last > 70) {
          last = t;
          if (fi < frames.length - 1) {
            fi++;
            changed = frames[fi].j;
          } else changed = -1;
          draw();
        }
        if (fi < frames.length - 1) raf = requestAnimationFrame(step);
        else {
          changed = -1;
          draw();
        }
      };
      raf = requestAnimationFrame(step);
    };
    pad.querySelector('[data-k=go]').onclick = go;
    say('Kodunu yazıp "Karışık diziyle çalıştır"a bas, sıralamayı adım adım izle.');
    draw();
    return { stop: () => cancelAnimationFrame(raf), onRun: () => go() };
  }

  function visGrid(L, host, getSrc) {
    const k = L.vis.kind;
    const C = canvasIn(host),
      say = note(host);
    let g = gridOf(L);
    let bas = L.vis.bas || [0, 0],
      hedef = L.vis.hedef || [g[0].length - 1, g.length - 1];
    let order = [],
      shown = 0,
      path = [],
      raf = 0,
      cost = 0;
    const geo = () => {
      const R = g.length,
        Cn = g[0].length,
        s = Math.min(VW / Cn, VH / R);
      return { R, Cn, s, ox: (VW - s * Cn) / 2, oy: (VH - s * R) / 2 };
    };
    const draw = () => {
      const c = C.ctx,
        { R, Cn, s, ox, oy } = geo();
      c.clearRect(0, 0, VW, VH);
      const vis = new Map(order.slice(0, shown).map((p, i) => [p.x + ',' + p.y, i]));
      for (let y = 0; y < R; y++)
        for (let x = 0; x < Cn; x++) {
          const v = g[y][x];
          let col;
          if (k === 'cost') col = v === 0 ? css('--ink') : v >= 5 ? '#8a6a3f' : css('--grass');
          else col = v === 1 ? css('--ink') : css('--soft');
          c.fillStyle = col;
          c.fillRect(ox + x * s + 1, oy + y * s + 1, s - 2, s - 2);
          const vi = vis.get(x + ',' + y);
          if (vi !== undefined) {
            c.fillStyle = css('--c-a');
            c.globalAlpha = 0.35 + 0.65 * (1 - vi / Math.max(1, order.length));
            c.fillRect(ox + x * s + 1, oy + y * s + 1, s - 2, s - 2);
            c.globalAlpha = 1;
          }
        }
      if (path.length > 1) {
        c.strokeStyle = css('--acc');
        c.lineWidth = Math.max(3, s * 0.22);
        c.lineJoin = 'round';
        c.lineCap = 'round';
        c.beginPath();
        path.forEach((p, i) => {
          const px = ox + (p.x + 0.5) * s,
            py = oy + (p.y + 0.5) * s;
          if (i) c.lineTo(px, py);
          else c.moveTo(px, py);
        });
        c.stroke();
      }
      const dotAt = (p, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(ox + (p[0] + 0.5) * s, oy + (p[1] + 0.5) * s, s * 0.32, 0, 7);
        c.fill();
      };
      dotAt(bas, css('--c-t'));
      if (k !== 'fill') dotAt(hedef, css('--c-m'));
    };
    C.redraw = draw;
    const run = () => {
      cancelAnimationFrame(raf);
      order = [];
      path = [];
      shown = 0;
      const V = p => new GD.V2(p[0], p[1], true);
      try {
        const args = k === 'fill' ? [toGDGrid(g), V(bas)] : [toGDGrid(g), V(bas), V(hedef)];
        const r = callUser(getSrc(), L.vis.fn, args).v;
        if (!Array.isArray(r)) throw new Error('Fonksiyon bir Array döndürmeli, ' + GD.typeName(r) + ' döndü');
        const pts = r.filter(p => p instanceof GD.V2).map(p => ({ x: p.x, y: p.y }));
        if (k === 'fill') {
          order = pts;
          say(
            pts.length +
              ' hücre dolduruldu. Renk ne kadar koyuysa o kadar erken ziyaret edildi. Başlangıcı değiştirmek için bir hücreye dokun.',
          );
        } else {
          path = pts;
          cost = k === 'cost' ? pts.slice(1).reduce((a, p) => a + (g[p.y] ? g[p.y][p.x] : 0), 0) : pts.length - 1;
          say(
            pts.length
              ? k === 'cost'
                ? 'Yol maliyeti: ' +
                  cost +
                  ' (' +
                  (pts.length - 1) +
                  ' adım). Hücreye dokunarak çim → çamur → duvar arasında değiştir.'
                : 'Yol uzunluğu: ' + (pts.length - 1) + ' adım. Duvar eklemek/kaldırmak için hücrelere dokun.'
              : 'Yol bulunamadı (boş dizi döndü).',
          );
        }
      } catch (e) {
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      if (k === 'fill') {
        const anim = () => {
          shown = Math.min(order.length, shown + 1);
          draw();
          if (shown < order.length) raf = requestAnimationFrame(anim);
        };
        raf = requestAnimationFrame(anim);
      } else {
        shown = 0;
        draw();
      }
    };
    C.cv.addEventListener('pointerdown', e => {
      const p = C.toV(e),
        { s, ox, oy, R, Cn } = geo();
      const x = Math.floor((p.x - ox) / s),
        y = Math.floor((p.y - oy) / s);
      if (x < 0 || y < 0 || x >= Cn || y >= R) return;
      if (k === 'fill') {
        if (g[y][x] === 0) {
          bas = [x, y];
          run();
        }
        return;
      }
      if ((x === bas[0] && y === bas[1]) || (x === hedef[0] && y === hedef[1])) return;
      if (k === 'cost') g[y][x] = g[y][x] === 1 ? 5 : g[y][x] === 5 ? 0 : 1;
      else g[y][x] = g[y][x] ? 0 : 1;
      run();
    });
    const pad = controls(host, [
      { k: 'go', t: 'Haritada dene', cls: '' },
      { k: 'rs', t: 'Haritayı sıfırla' },
    ]);
    pad.querySelector('[data-k=go]').onclick = run;
    pad.querySelector('[data-k=rs]').onclick = () => {
      g = gridOf(L);
      bas = L.vis.bas || [0, 0];
      run();
    };
    say('Kodunu çalıştırınca sonuç burada çizilir.');
    draw();
    return { stop: () => cancelAnimationFrame(raf), onRun: run };
  }

  function visDungeon(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    let g = null,
      tohum = 1,
      raf = 0,
      reveal = 0;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      if (!g || !g.length || !Array.isArray(g[0])) return;
      const R = g.length,
        Cn = g[0].length,
        s = Math.min(VW / Cn, VH / R),
        ox = (VW - s * Cn) / 2,
        oy = (VH - s * R) / 2;
      for (let y = 0; y < R; y++)
        for (let x = 0; x < Cn; x++) {
          const v = g[y][x];
          const d = Math.abs(x - Cn / 2) + Math.abs(y - R / 2);
          c.fillStyle = v === 0 ? (d <= reveal ? css('--soft') : css('--ink')) : css('--ink');
          c.fillRect(ox + x * s, oy + y * s, s + 0.5, s + 0.5);
        }
    };
    C.redraw = draw;
    const run = () => {
      cancelAnimationFrame(raf);
      try {
        const r = callUser(getSrc(), L.vis.fn, [48, 27, 900], rt => rt.rng.seed(tohum)).v;
        g = EN.toJS(r);
        const n = g.flat ? g.flat().filter(v => v === 0).length : 0;
        say(
          'Tohum ' +
            tohum +
            ' · ' +
            n +
            ' zemin karesi. "Yeni tohum" farklı bir zindan üretir; aynı tohum hep aynı zindanı verir.',
        );
      } catch (e) {
        g = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      reveal = 0;
      const anim = () => {
        reveal += 1.2;
        draw();
        if (reveal < 80) raf = requestAnimationFrame(anim);
      };
      raf = requestAnimationFrame(anim);
    };
    const pad = controls(host, [
      { k: 'go', t: 'Kodumla üret', cls: '' },
      { k: 'nt', t: 'Yeni tohum' },
    ]);
    pad.querySelector('[data-k=go]').onclick = run;
    pad.querySelector('[data-k=nt]').onclick = () => {
      tohum++;
      run();
    };
    say('dungeon(48, 27, 900)');
    return { stop: () => cancelAnimationFrame(raf), onRun: run };
  }

  /* gerçek zamanlı sim döngüsü */
  function loop(stepFn, draw) {
    let raf = 0,
      acc = 0,
      last = 0,
      on = true;
    const f = t => {
      if (!on) return;
      if (!last) last = t;
      acc += Math.min(0.1, (t - last) / 1000);
      last = t;
      let n = 0;
      while (acc >= 1 / 60 && n < 5) {
        acc -= 1 / 60;
        n++;
        if (stepFn() === false) {
          on = false;
          break;
        }
      }
      draw();
      if (on) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => {
      on = false;
      cancelAnimationFrame(raf);
    };
  }
  /* Tab ile gelinen düğmede boşluk tuşu düğmeye basar. Fareyle basılan düğmede (Oyna gibi) boşluk oyunda zıplatır. */
  let tabla = false;
  addEventListener(
    'keydown',
    e => {
      if (e.key === 'Tab') tabla = true;
    },
    true,
  );
  addEventListener(
    'pointerdown',
    () => {
      tabla = false;
    },
    true,
  );
  function keyHeld(held, map) {
    const bul = e => map[e.key] || map[e.key.length === 1 ? e.key.toLowerCase() : e.key],
      bas = new Map();
    const kd = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || !e.key) return;
      const h = e.target.closest ? e.target : null;
      if (
        h &&
        (h.closest('textarea,input,select,dialog') ||
          (e.key === ' ' && ((tabla && h.closest('button,a,summary,[role=button]')) || h.closest('#bil button'))))
      )
        return;
      const a = bul(e);
      if (a) {
        bas.set(e.code || e.key, a);
        held.add(a);
        e.preventDefault();
      }
    };
    /* tuş, basıldığı andaki işiyle bırakılır: arada Shift'e basılması hareketi takılı bırakmaz */
    const ku = e => {
      const c = e.code || e.key,
        a = bas.get(c);
      if (!a) return;
      bas.delete(c);
      if (![...bas.values()].includes(a)) held.delete(a);
    };
    const birak = () => {
      bas.forEach(a => held.delete(a));
      bas.clear();
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', birak);
    return () => {
      birak();
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', birak);
    };
  }
  /* col verilirse düşman, yoksa oyuncunun seçtiği karakter */
  function drawHero(c, x, y, w, h, face, dusman, squash) {
    const sq = squash || 0,
      g = h * 1.25;
    if (dusman)
      PX.ciz(c, 'c', 15 + (Math.floor(performance.now() / 160) % 2), x - g / 2, y + h / 2 - g, g, g, {
        ters: face > 0,
      });
    else PX.kahraman(c, K.skin(P).renk.k, x, y + h / 2 + 1, g, { yon: face, en: 1 + sq * 0.06, uz: 1 - sq * 0.06 });
  }

  function visPlat(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const held = new Set();
    const pad = controls(host, [
      { k: 'a:ui_left', t: '◀' },
      { k: 'a:ui_right', t: '▶' },
      { k: 'a:jump', t: 'Zıpla' },
      { k: 'start', t: 'Oyna', cls: '' },
    ]);
    holdButtons(pad, held);
    const unkey = keyHeld(held, {
      ArrowLeft: 'ui_left',
      ArrowRight: 'ui_right',
      ' ': 'jump',
      ArrowUp: 'jump',
      a: 'ui_left',
      d: 'ui_right',
      w: 'jump',
    });
    let sim = null,
      stop = null,
      face = 1,
      trail = [],
      label = '',
      errMsg = '';
    const opts = () => ({
      world: L.vis.world || { solids: [{ x: 0, y: 300, w: 640, h: 60 }] },
      x: L.vis.x == null ? 320 : L.vis.x,
      y: L.vis.y == null ? 284 : L.vis.y,
    });
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      const o = opts();
      PX.gok(c, VW, VH, 'mavi', 170, 120, 0);
      for (const s of o.world.solids)
        for (let y = 0; y < s.h; y += 20)
          for (let x = 0; x < s.w; x += 20)
            PX.zemin(c, 'cim', s.x + x, s.y + y, 20.5, y > 0, y + 20 < s.h, x > 0, x + 20 < s.w);
      c.strokeStyle = css('--line');
      c.lineWidth = 1;
      c.fillStyle = css('--c-m');
      trail.forEach((p, i) => {
        c.globalAlpha = (i / trail.length) * 0.25;
        c.beginPath();
        c.arc(p.x, p.y, 3, 0, 7);
        c.fill();
      });
      c.globalAlpha = 1;
      if (sim && sim.body) {
        const b = sim.body;
        const sq = b.floor ? 0 : Math.max(-3, Math.min(3, -b.vel.y / 200));
        drawHero(c, b.pos.x, b.pos.y, b.w, b.h, face, 0, sq);
        if (label) {
          c.font = '700 20px Rubik, sans-serif';
          c.textAlign = 'center';
          const tw = c.measureText(label).width + 14;
          c.fillStyle = css('--ink');
          c.fillRect(b.pos.x - tw / 2, b.pos.y - b.h / 2 - 38, tw, 28);
          c.fillStyle = css('--bg');
          c.fillText(label, b.pos.x, b.pos.y - b.h / 2 - 17);
        }
        c.font = '500 19px Recursive, monospace';
        c.textAlign = 'left';
        c.fillStyle = css('--ink');
        c.fillText(
          'velocity (' + b.vel.x.toFixed(0) + ', ' + b.vel.y.toFixed(0) + ')  ' + (b.floor ? 'yerde' : 'havada'),
          10,
          26,
        );
      } else {
        c.font = '700 23px Rubik, sans-serif';
        c.textAlign = 'center';
        c.fillStyle = css('--ink');
        c.fillText(errMsg ? 'Kod durdu, nedeni aşağıda' : '"Oyna"ya bas', VW / 2, 120);
      }
    };
    C.redraw = draw;
    const start = () => {
      if (stop) stop();
      errMsg = '';
      trail = [];
      try {
        sim = new GD.Sim(getSrc(), opts());
      } catch (e) {
        sim = null;
        errMsg = e.message;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
        draw();
        return;
      }
      say(
        "◀ ▶ ile yürü, Zıpla'ya bas ya da basılı tut. Klavyede ok tuşları ve boşluk da çalışır. Karakter düşerse yeniden başlar.",
      );
      let fr = 0;
      stop = loop(() => {
        try {
          sim.step(held);
        } catch (e) {
          errMsg = e.message;
          say('Kod çalışırken durdu: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
          sim = null;
          return false;
        }
        const b = sim.body;
        if (b.vel.x > 1) face = 1;
        else if (b.vel.x < -1) face = -1;
        if (++fr % 3 === 0) {
          trail.push({ x: b.pos.x, y: b.pos.y + b.h / 2 - 3 });
          if (trail.length > 40) trail.shift();
        }
        if (L.vis.label) {
          try {
            const v = sim.get(L.vis.label);
            const en = L.vis.enumName ? sim.rt.getAttr(sim.cls, L.vis.enumName) : null;
            label = en ? en.keys()[GD.num(v)] || String(GD.num(v)) : GD.gstr(v);
          } catch (e) {
            label = '?';
          }
        }
        if (b.pos.y > VH + 200) {
          const o = opts();
          b.pos = new GD.V2(o.x, o.y);
          b.vel = new GD.V2(0, 0);
          trail = [];
        }
      }, draw);
    };
    pad.querySelector('[data-k=start]').onclick = start;
    say('Kodunu yazdıktan sonra "Oyna"ya bas ve karakteri kendin oynat.');
    draw();
    return {
      stop: () => {
        if (stop) stop();
        unkey();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  function visCooldown(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [
      { k: 'atk', t: 'Saldır', cls: '' },
      { k: 'start', t: 'Oyna' },
    ]);
    let sim = null,
      stop = null,
      swing = 0,
      deny = 0,
      hits = 0,
      misses = 0;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      const x = VW / 2 + (deny > 0 ? Math.sin(deny * 2) * 6 : 0),
        y = 200;
      let k = 0,
        max = 0.5;
      if (sim) {
        try {
          k = GD.num(sim.get('remaining'));
          max = GD.num(sim.get('COOLDOWN')) || 0.5;
        } catch (e) {
          k = 0;
        }
      }
      c.lineWidth = 10;
      c.strokeStyle = css('--line');
      c.beginPath();
      c.arc(x, y, 70, 0, 7);
      c.stroke();
      if (k > 0) {
        c.strokeStyle = css('--c-m');
        c.beginPath();
        c.arc(x, y, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k / max));
        c.stroke();
      }
      drawHero(c, x, y, 34, 44, 1, 0, 0);
      if (swing > 0) {
        c.strokeStyle = css('--acc');
        c.lineWidth = 8;
        c.lineCap = 'round';
        c.beginPath();
        const a0 = -1.6 + (1 - swing / 14) * 2.6;
        c.arc(x, y, 52, a0 - 0.6, a0);
        c.stroke();
      }
      c.font = '700 23px Rubik, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = css('--ink');
      c.fillText(sim ? (k > 0 ? 'bekleme: ' + k.toFixed(2) + ' sn' : 'hazır') : '"Oyna"ya bas', x, 70);
      c.font = '500 20px Recursive, monospace';
      c.fillText('vuruş ' + hits + ' · reddedilen ' + misses, x, VH - 24);
      if (deny > 0) {
        c.fillStyle = css('--bad');
        c.fillText('false: henüz olmaz!', x, 300);
      }
    };
    C.redraw = draw;
    const start = () => {
      if (stop) stop();
      hits = misses = 0;
      try {
        sim = new GD.Sim(getSrc(), { body: false });
      } catch (e) {
        sim = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
        draw();
        return;
      }
      say(
        '"Saldır"a hızlı hızlı bas: attack() true dönerse kılıç sallanır, false dönerse karakter sallanıp reddeder. Halka kalan cooldown.',
      );
      stop = loop(() => {
        try {
          sim.step([]);
        } catch (e) {
          say('Kod durdu: ' + e.message);
          sim = null;
          return false;
        }
        if (swing > 0) swing--;
        if (deny > 0) deny--;
      }, draw);
    };
    pad.querySelector('[data-k=atk]').addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!sim) start();
      if (!sim) return;
      try {
        const r = sim.rt.call(sim.inst, 'attack', []);
        if (GD.truthy(r)) {
          swing = 14;
          hits++;
        } else {
          deny = 14;
          misses++;
        }
      } catch (er) {
        say('Hata: ' + er.message);
      }
    });
    pad.querySelector('[data-k=start]').onclick = start;
    say('Kodunu yazıp "Oyna"ya bas, sonra "Saldır"ı dene.');
    draw();
    return {
      stop: () => {
        if (stop) stop();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  function visChase(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [{ k: 'start', t: 'Oyna', cls: '' }]);
    let sim = null,
      stop = null,
      pl = { x: 320, y: 300 },
      en = { x: 320, y: 180 },
      target = null,
      seen = false;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      let G = 160,
        pts = [];
      if (sim) {
        try {
          G = GD.num(sim.get('SIGHT_RANGE'));
          pts = EN.toJS(sim.get('patrol'));
        } catch (e) {
          /* yok */
        }
      }
      pts.forEach((p, i) => {
        c.strokeStyle = css('--line');
        c.lineWidth = 2;
        c.setLineDash([5, 5]);
        if (i) {
          c.beginPath();
          c.moveTo(pts[i - 1].x, pts[i - 1].y);
          c.lineTo(p.x, p.y);
          c.stroke();
        }
        c.setLineDash([]);
        c.fillStyle = css('--line');
        c.beginPath();
        c.arc(p.x, p.y, 6, 0, 7);
        c.fill();
      });
      c.fillStyle = seen ? 'rgba(214,69,107,.18)' : 'rgba(60,120,220,.14)';
      c.beginPath();
      c.arc(en.x, en.y, G, 0, 7);
      c.fill();
      c.strokeStyle = seen ? css('--c-m') : css('--c-t');
      c.lineWidth = 1.5;
      c.stroke();
      drawHero(c, pl.x, pl.y, 24, 28, 1, 0, 0);
      drawHero(c, en.x, en.y, 28, 28, pl.x < en.x ? -1 : 1, 1, 0);
      c.font = '700 22px Rubik, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = css('--ink');
      c.fillText(sim ? (seen ? 'Gördü! Kovalıyor' : 'Devriyede') : '"Oyna"ya bas', VW / 2, 30);
    };
    C.redraw = draw;
    const mv = e => {
      if (e.buttons || e.pointerType === 'touch') target = C.toV(e);
    };
    C.cv.addEventListener('pointerdown', e => {
      target = C.toV(e);
      C.cv.setPointerCapture(e.pointerId);
    });
    C.cv.addEventListener('pointermove', mv);
    C.cv.addEventListener('pointerup', () => {
      target = null;
    });
    const start = () => {
      if (stop) stop();
      pl = { x: 320, y: 320 };
      en = { x: 320, y: 180 };
      try {
        sim = new GD.Sim(getSrc(), { body: false });
      } catch (e) {
        sim = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
        draw();
        return;
      }
      say('Parmağını sürükle, karakterin oraya yürür. Turuncu robotun hızı enemy_velocity() fonksiyonundan gelir.');
      stop = loop(() => {
        if (target) {
          const dx = target.x - pl.x,
            dy = target.y - pl.y,
            l = Math.hypot(dx, dy);
          if (l > 2) {
            const s = Math.min(l, 150 / 60);
            pl.x += (dx / l) * s;
            pl.y += (dy / l) * s;
          }
        }
        try {
          sim.step([]);
          const v = sim.rt.call(sim.inst, 'enemy_velocity', [new GD.V2(en.x, en.y), new GD.V2(pl.x, pl.y)]);
          if (!(v instanceof GD.V2)) throw new GD.GDError('enemy_velocity bir Vector2 döndürmeli');
          en.x += v.x / 60;
          en.y += v.y / 60;
          seen = Math.hypot(pl.x - en.x, pl.y - en.y) < GD.num(sim.get('SIGHT_RANGE'));
        } catch (e) {
          say('Kod durdu: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
          sim = null;
          return false;
        }
      }, draw);
    };
    pad.querySelector('[data-k=start]').onclick = start;
    say('Kodunu yazıp "Oyna"ya bas.');
    draw();
    return {
      stop: () => {
        if (stop) stop();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  function visSignal(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [
      { k: 'hit', t: 'Hasar ver (15)', cls: '' },
      { k: 'heal', t: 'İyileş (10)' },
      { k: 'start', t: 'Baştan' },
    ]);
    let sim = null,
      stop = null,
      shown = 100,
      target = 100,
      max = 100,
      dead = false,
      pops = [],
      log = [];
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      shown += (target - shown) * 0.15;
      const x = 120,
        y = 150,
        w = 400,
        h = 30;
      c.fillStyle = css('--line');
      rrect(c, x, y, w, h, 8);
      c.fill();
      c.fillStyle = shown / max > 0.3 ? css('--ok') : css('--bad');
      rrect(c, x, y, Math.max(0, w * Math.min(1, shown / max)), h, 8);
      c.fill();
      c.font = '700 23px Rubik, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = css('--ink');
      c.fillText(sim ? 'can ' + Math.round(target) + ' / ' + max : 'Kodunda hata var', VW / 2, y - 14);
      pops = pops.filter(p => p.t > 0);
      pops.forEach(p => {
        p.t--;
        p.y -= 0.8;
        c.globalAlpha = p.t / 50;
        c.fillStyle = p.col;
        c.font = '700 22px Rubik, sans-serif';
        c.fillText(p.s, p.x, p.y);
        c.globalAlpha = 1;
      });
      c.font = '500 19px Recursive, monospace';
      c.textAlign = 'left';
      c.fillStyle = css('--ink');
      log.slice(-5).forEach((l, i) => c.fillText(l, 20, 232 + i * 25));
      if (dead) {
        c.fillStyle = 'rgba(0,0,0,.55)';
        c.fillRect(0, 0, VW, VH);
        c.fillStyle = '#fff';
        c.font = '700 40px Rubik, sans-serif';
        c.textAlign = 'center';
        c.fillText("died signal'i geldi", VW / 2, VH / 2 + 12);
      }
    };
    C.redraw = draw;
    const start = () => {
      if (stop) stop();
      dead = false;
      pops = [];
      log = [];
      try {
        sim = new GD.Sim(getSrc(), { body: false });
        max = GD.num(sim.get('MAX_HEALTH')) || 100;
        target = shown = GD.num(sim.get('health'));
        const cd = sim.inst.sig.get('health_changed'),
          ol = sim.inst.sig.get('died');
        if (!cd || !ol) throw new GD.GDError("health_changed ve died signal'leri tanımlı olmalı");
        cd.conns.push(v => {
          const n = GD.num(v);
          pops.push({
            s: (n - target > 0 ? '+' : '') + Math.round(n - target),
            x: 120 + 400 * Math.min(1, n / max),
            y: 140,
            t: 50,
            col: n >= target ? css('--ok') : css('--bad'),
          });
          target = n;
          log.push('health_changed.emit(' + GD.gstr(v) + ')');
        });
        ol.conns.push(() => {
          dead = true;
          log.push('died.emit()');
        });
        say(
          'Butonlar take_damage() ve heal() fonksiyonlarını çağırır. Bar, ekrandaki yazı ve "öldü" ekranı sadece signal\'lerine bağlı: signal yaymazsan hiçbiri kıpırdamaz.',
        );
      } catch (e) {
        sim = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      stop = loop(() => {}, draw);
    };
    const call = (fn, n) => {
      if (!sim) return;
      try {
        sim.rt.steps = 0;
        sim.rt.call(sim.inst, fn, [n]);
      } catch (e) {
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
    };
    pad.querySelector('[data-k=hit]').onclick = () => call('take_damage', 15);
    pad.querySelector('[data-k=heal]').onclick = () => call('heal', 10);
    pad.querySelector('[data-k=start]').onclick = start;
    start();
    return {
      stop: () => {
        if (stop) stop();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  window.AppVis = { canvasIn, note, controls, holdButtons, keyHeld, loop, rrect, css };
  addEventListener(
    'pointerdown',
    () => {
      if (!K.G(P).mute) K.unlockAudio();
    },
    { once: true },
  );
  route();
}
