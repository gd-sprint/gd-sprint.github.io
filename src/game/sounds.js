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
