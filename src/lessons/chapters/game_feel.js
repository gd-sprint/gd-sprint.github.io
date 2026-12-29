/* game_feel.js — "Oyun hissi" bölümü: aynı mekaniğin cansız ve canlı hali.
   curriculum.js ve deep_dive.js'ten sonra yüklenir. Hareket kodu başlangıçta hazır gelir, öğrenci sadece hissi yazar.
   Dışarı açtığı: sabitYaz(src, {AD: sayı}) → { src, eksik }  betikteki const/var sayılarını değiştirir (sürgüler ve testler kullanır). */
(function (root) {
  'use strict';
  const GD = root.GD,
    md = root.DERSMD,
    { LV, TL } = root.MECH_LEVELS,
    FY = 336;
  const N = v => GD.num(v),
    sat = s => md(s).replace(/^<p>|<\/p>$/g, '');

  function sabitYaz(src, harita) {
    const eksik = [];
    for (const ad in harita) {
      const re = new RegExp(
        '^((?:@export(?:\\([^)]*\\))?[ \\t]+)?(?:const|var)[ \\t]+' +
          ad +
          '\\b[ \\t]*(:[ \\t]*\\w+[ \\t]*)?:?=[ \\t]*)([^#\\n]*?)([ \\t]*(?:#.*)?)$',
        'm',
      );
      if (!re.test(src)) {
        eksik.push(ad);
        continue;
      }
      src = src.replace(re, (_, bas, tip, eski, son) => {
        const v = harita[ad];
        if (/^-?[\d.]+$/.test(eski) && +eski === v) return _;
        const tam = Number.isInteger(v),
          int = /^-?\d+$/.test(eski) && !/float/.test(tip || '');
        return bas + (tam && !int ? v + '.0' : String(v)) + son;
      });
    }
    return { src, eksik };
  }

  /* ---------- test yardımcıları ---------- */
  const yerde = (T, src, x) => {
    const s = src
      ? new GD.Sim(src, { level: TL.flat, x: x || 400, y: FY })
      : T.sim({ level: TL.flat, x: x || 400, y: FY });
    s.run(0.1, []);
    return s;
  };
  /* zıplat, iniene kadar izle. basili: kaç kare tuşa basılı */
  function zipla(s, basili) {
    const y0 = s.body.pos.y,
      dv = [];
    let ust = y0,
      tepe = 0,
      n = 0,
      inis = 0;
    for (; n < 240; n++) {
      const v0 = s.body.vel.y;
      s.step(n < (basili == null ? 999 : basili) ? ['jump'] : []);
      if (n === 0 && s.body.floor) return null;
      if (s.body.floor) {
        inis = n;
        break;
      }
      if (n > 0) dv.push([v0, s.body.vel.y - v0]);
      if (s.body.pos.y < ust - 1e-6) {
        ust = s.body.pos.y;
        tepe = n + 1;
      }
    }
    return { h: y0 - ust, t: tepe / 60, inis: (inis + 1 - tepe) / 60, dv, indi: !!inis };
  }
  const ort = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const ivme = (z, a, b) => ort(z.dv.filter(([v]) => v > a && v < b).map(x => x[1]));
  const YOKZIP = 'Yerdeyken "jump" karakteri zıplatmalı';
  const sayi = (s, ad) => {
    if (!s.has(ad)) throw new GD.GDError(ad + ' tanımlı değil');
    return N(s.get(ad));
  };
  const v2 = (s, ad) => {
    const v = s.has(ad) ? s.get(ad) : null;
    if (!(v instanceof GD.V2)) throw new GD.GDError(ad + ' bir Vector2 olmalı');
    return v;
  };
  const ayarli = (T, m) => {
    const r = sabitYaz(T.src, m);
    if (r.eksik.length) throw new GD.GDError(r.eksik.join(', ') + " script'in en üstünde tanımlı olmalı");
    return r.src;
  };

  const K = a => a.filter(x => x !== null).join('\n');
  const HAR = ['\tvar direction = Input.get_axis("ui_left", "ui_right")', '\tvelocity.x = direction * SPEED'];
  const dersler = [];
  function HIS(id, title, o) {
    const steps = o.adim.map(a => ({
      baslik: a.b,
      gorev: md(a.g),
      hints: a.i.map(sat),
      tests: a.t.map(([label, js]) => ({ label, js })),
      cozum: a.z,
    }));
    const cozum = steps[steps.length - 1].cozum;
    const L = {
      id,
      ch: 'h',
      title,
      konu: md(o.k),
      starter: o.b,
      steps,
      cozum,
      hints: steps[0].hints,
      ozet: { oyun: sat(o.oyun) },
      vis: Object.assign({ kind: 'stage', buttons: ['ui_left', 'ui_right', 'jump'], sade: true, ornek: cozum }, o.vis),
    };
    L.konu +=
      '<div class="derin"><h3>Derine in</h3>' +
      md(o.d[0] + '\n\n~~~\n' + o.d[1] + '\n~~~\n\n**Çıktı:**\n\n~~~\n' + o.d[2] + '\n~~~') +
      '</div>';
    (root.DERIN = root.DERIN || {})[id] = o.d;
    /* EKSORU ile aynı biçim; ilk c/h/k dersin asıl sorusu olur */
    root.EKSORU(id, o.q);
    const q = root.QUIZEK[id];
    root.QUIZ[id] = { c: q.c.shift(), h: q.h.shift(), k: q.k.shift() };
    dersler.push(L);
  }
  const R = s =>
    'func _ready():\n' +
    s
      .split('\n')
      .map(l => '\t' + l)
      .join('\n');

  /* ================= 1) ZIPLAMAYI HİSTEN KUR ================= */
  const zipKod = n =>
    K([
      'extends CharacterBody2D',
      '',
      'const SPEED = 230.0',
      '# bir tile 32 piksel',
      n >= 3 ? 'const HEIGHT = 115.0' : 'const HEIGHT = 60.0',
      n >= 3 ? 'const DURATION = 0.35' : 'const DURATION = 0.6',
      n >= 1 ? 'const GRAVITY = 2.0 * HEIGHT / (DURATION * DURATION)' : 'const GRAVITY = 980.0',
      n >= 2 ? 'const JUMP_VELOCITY = -2.0 * HEIGHT / DURATION' : 'const JUMP_VELOCITY = -400.0',
      'const MAX_FALL_SPEED = 850.0',
      n >= 4 ? 'const FALL_MULTIPLIER = 2.4' : null,
      n >= 5 ? 'const APEX_MULTIPLIER = 0.5' : null,
      n >= 5 ? 'const APEX_SPEED = 40.0' : null,
      '',
      'func _physics_process(delta):',
      ...HAR,
      '\tif not is_on_floor():',
      '\t\tvar multiplier = 1.0',
      ...(n >= 4 ? ['\t\tif velocity.y > 0:', '\t\t\tmultiplier = FALL_MULTIPLIER'] : []),
      ...(n >= 6 ? ['\t\tvar pressed = Input.is_action_pressed("jump")'] : []),
      ...(n >= 5
        ? [
            n >= 6 ? '\t\tif abs(velocity.y) < APEX_SPEED and pressed:' : '\t\tif abs(velocity.y) < APEX_SPEED:',
            '\t\t\tmultiplier = APEX_MULTIPLIER',
          ]
        : []),
      '\t\tvelocity.y += GRAVITY * multiplier * delta',
      '\t\tvelocity.y = min(velocity.y, MAX_FALL_SPEED)',
      '\tif Input.is_action_just_pressed("jump") and is_on_floor():',
      '\t\tvelocity.y = JUMP_VELOCITY',
      '\tmove_and_slide()',
      '',
    ]);
  HIS('ziphis', 'Zıplamayı histen kur', {
    k: `Zıplamayı iki şey belirler: karakter ne kadar yükselecek ve oraya kaç saniyede varacak. Bunları sen seçersin, yerçekimi ile zıplama hızını kod hesaplar.

Şimdiye kadar [[GRAVITY = 1500]] ve [[JUMP_VELOCITY = -560]] gibi sayılar yazıyordun. Birini değiştirince hem yükseklik hem süre değişiyordu, ikisini birden ayarlamak zordu.

Artık şu iki sabitle başlayacaksın:

- **HEIGHT:** kaç piksel yükselecek?
- **DURATION:** tepeye kaç saniyede varacak?

Gerisini bu iki formül verir:

~~~
yerçekimi = 2 × yükseklik / süre²
ilk hız     = 2 × yükseklik / süre
~~~

Sonra çıkışla inişi ayıracaksın. **Yerçekimi çarpanı**, yerçekimini zıplamanın bir kısmında artırır ya da azaltır:

- **Düşerken** yerçekimini artır. Karakter çabuk iner, sen de sonraki hamleye geçersin.
- **Tepede** kısa bir an azalt. Oyuncu nereye ineceğini görüp düzeltebilir.

Kodda bunun için [[multiplier]] hazır duruyor. 1 ise yerçekimi normaldir, 2 ise karakter iki kat hızlanarak düşer.

Sahnede "Bitmiş halini dene"ye bas ve sürgülerle oyna. **Düz / Ağır düşüş** düğmesiyle ikisini karşılaştır. Yükseklik aynı ama karakter başka biri gibi duruyor.`,
    d: [
      `Karakter tepeye varınca hızı 0 olur, yani [[ilk hız = yerçekimi × süre]]. Hız düzenli azaldığı için ortalaması ilk hızın yarısıdır, yani [[yükseklik = ilk hız × süre / 2]]. Yukarıdaki iki formül buradan çıkar.

Sahnede ölçülen yükseklik senin sayından birkaç piksel farklı olabilir. Oyun saniyede 60 küçük adım atar, fark bundan gelir.

[[GRAVITY]] değerini elle yazarsan yüksekliği değiştirince onu da değiştirmen gerekir. Hesaplatırsan kendisi değişir.

**Şartların sırası önemli.** Tepeyi yeni geçen karakter hem düşüyordur hem tepeye yakındır. İki [[if]] yazarsan son yazdığın kazanır. [[if / elif]] yazarsan ilk yazdığın kazanır, o yüzden tepeyi başa koy.

Celeste'in yayımlanan kodunda da bu var. Dikey hız küçükken **ve zıplama tuşu basılıyken** yerçekimi yarıya iniyor.

[[MAX_FALL_SPEED]] düşüşe bir sınır koyar. Olmazsa karakter uzun boşluklarda çok hızlanır ve oyuncu ekranı takip edemez.

Merak edersen Kyle Pittman'ın GDC'deki "Building a Better Jump" konuşması bu konuyu anlatıyor.`,
      'const HEIGHT = 100.0\nconst DURATION = 0.5\n\nfunc _ready():\n\tprint("g = ", 2.0 * HEIGHT / (DURATION * DURATION))\n\tprint("v = ", 2.0 * HEIGHT / DURATION)',
      'g = 800.0\nv = 400.0',
    ],
    b: zipKod(0),
    adim: [
      {
        b: 'Yerçekimini hesaplat',
        z: zipKod(1),
        g: "[[HEIGHT]] ve [[DURATION]] hazır ama hiçbir satır onları kullanmıyor. [[GRAVITY]] satırındaki 980'i sil, yerine Yardım'daki Defter'deki formülü yaz. Artık yerçekimini elle yazmana gerek yok.",
        i: [
          'Bir [[const]], ondan önce yazılmış başka sabitlerle hesaplanabilir.',
          'Karesini almak için [[DURATION * DURATION]] yaz ve paranteze al.',
          '[[const GRAVITY = 2.0 * HEIGHT / (DURATION * DURATION)]]',
        ],
        t: [
          [
            'Yerçekimi HEIGHT ve DURATION sayılarına uyuyor',
            T => {
              for (const m of [null, { HEIGHT: 150, DURATION: 0.4 }]) {
                const s = yerde(T, m ? ayarli(T, m) : T.src),
                  g = (2 * sayi(s, 'HEIGHT')) / sayi(s, 'DURATION') ** 2,
                  z = zipla(s);
                if (!z) return YOKZIP;
                const olc = ivme(z, -900, -100) * 60;
                if (Math.abs(olc - g) > g * 0.05)
                  return (
                    (m ? 'HEIGHT 150, DURATION 0.4 yapınca' : 'Şu anki sayılarınla') +
                    ' yerçekimi ' +
                    g.toFixed(0) +
                    ' olmalı; ölçülen ' +
                    olc.toFixed(0)
                  );
              }
              return true;
            },
          ],
        ],
      },
      {
        b: 'Zıplama hızını hesaplat',
        z: zipKod(2),
        g: `Aynısını [[JUMP_VELOCITY]] için de yap. Formül sana hızı veriyor ama yönünü söylemiyor. Yukarı çıkmak için ne yapman lazım?

Bitince karakter, sürgüyle seçtiğin yüksekliğe çıkmalı.`,
        i: [
          "Godot'da y aşağı doğru büyür. Yukarı çıkan karakterin hızı nasıl olmalı?",
          "Bu formülde [[DURATION]]'ın karesi yok, bir kez bölüyorsun.",
          '[[const JUMP_VELOCITY = -2.0 * HEIGHT / DURATION]]',
        ],
        t: [
          [
            'Karakter HEIGHT kadar çıkıyor, tepeye DURATION kadar sürede varıyor',
            T => {
              for (const m of [null, { HEIGHT: 100, DURATION: 0.3 }, { HEIGHT: 160, DURATION: 0.45 }]) {
                const s = yerde(T, m ? ayarli(T, m) : T.src),
                  h = sayi(s, 'HEIGHT'),
                  t = sayi(s, 'DURATION'),
                  z = zipla(s);
                if (!z) return YOKZIP;
                const on = m ? 'HEIGHT ' + h + ', DURATION ' + t + ' iken ' : '';
                if (Math.abs(z.h - h) > h * 0.12 + 2)
                  return on + 'yaklaşık ' + h + ' px çıkmalı; çıktığı ' + z.h.toFixed(0) + ' px';
                if (Math.abs(z.t - t) > 0.06)
                  return on + 'tepeye ' + t + " sn'de varmalı; ölçülen " + z.t.toFixed(2) + ' sn';
              }
              return true;
            },
          ],
        ],
      },
      {
        b: 'Kararı sen ver',
        z: zipKod(3),
        g: `Şimdi zıplamayı bu bölüme göre ayarla:

- 3 tile'lık duvara (96 px) rahat çıkılsın.
- 4 tile'lık yere (128 px) zıplayarak yetişilmesin.
- Tepeye 0.28 ile 0.42 saniye arasında varılsın.

Sürgülerle dene, beğendiğin iki sayıyı [[HEIGHT]] ve [[DURATION]] satırlarına yaz.`,
        i: [
          "Oyuncu tuşa hep tam zamanında basmaz. Yüksekliği 96'dan biraz fazla seç.",
          'Ölçülen yükseklik ve süre sahnenin sol altında yazıyor. 105 ile 120 arasını dene.',
          'Mesela [[HEIGHT = 115.0]] ve [[DURATION = 0.35]].',
        ],
        t: [
          [
            "3 tile'a çıkar, 4 tile'a yetişmez",
            T => {
              const z = zipla(yerde(T));
              return !z
                ? YOKZIP
                : z.h < 101
                  ? 'Ölçülen ' + z.h.toFixed(0) + ' px. 96 piksele rahat çıkmak için en az 101 olsun'
                  : z.h > 127
                    ? 'Ölçülen ' + z.h.toFixed(0) + " px; bununla 4 tile'a da çıkılıyor"
                    : true;
            },
          ],
          [
            'Tepeye 0.28 ile 0.42 sn arasında varır',
            T => {
              const z = zipla(yerde(T));
              return !z ? YOKZIP : z.t >= 0.275 && z.t <= 0.43 ? true : 'Ölçülen süre ' + z.t.toFixed(2) + ' sn';
            },
          ],
        ],
      },
      {
        b: 'Düşüşü ağırlaştır',
        z: zipKod(4),
        g: `[[multiplier]] hazır ama hep 1.0. Yukarıya [[FALL_MULTIPLIER]] adında bir sabit ekle, 1.8 ile 2.6 arasını dene. Karakter **düşerken** [[multiplier]] bu değeri alsın.

Çıkışa dokunma, yükseklik değişmesin.`,
        i: [
          'Karakterin düştüğünü hangi değişkenden anlarsın?',
          "[[velocity.y]] 0'dan büyükse karakter aşağı gidiyor. Buna [[multiplier]] satırının hemen altında bak.",
          '[[if velocity.y > 0:]] altına [[multiplier = FALL_MULTIPLIER]] yaz.',
        ],
        t: [
          [
            'Düşerken yerçekimi belirgin şekilde büyük',
            T => {
              const z = zipla(yerde(T));
              if (!z) return YOKZIP;
              const a = ivme(z, -600, -150),
                b = ivme(z, 150, 700),
                o = b / a;
              return o < 1.2
                ? 'Düşüş çıkışın ' + o.toFixed(2) + ' katı hızlanıyor; en az 1.2 kat olsun'
                : o > 4
                  ? 'Düşüş ' + o.toFixed(1) + " kat ağır. Bu taş gibi düşer, 4'ün altında kal"
                  : true;
            },
          ],
          [
            'Zıplama yüksekliği değişmedi',
            T => {
              const s = yerde(T),
                h = sayi(s, 'HEIGHT'),
                z = zipla(s);
              return !z
                ? YOKZIP
                : z.h > h * 0.9
                  ? true
                  : 'Yaklaşık ' + h + ' px çıkmalıydı; çıktığı ' + z.h.toFixed(0) + '. Çarpan çıkışta da mı çalışıyor?';
            },
          ],
        ],
      },
      {
        b: 'Tepede bir nefes',
        z: zipKod(5),
        g: `İki sabit daha ekle: [[APEX_MULTIPLIER = 0.5]] ve [[APEX_SPEED = 40.0]].

Dikey hız [[APEX_SPEED]]'den küçükse [[multiplier]] tepe değerini alsın. Karakter yukarı da gitse aşağı da gitse fark etmez.

Dikkat: Tepeyi yeni geçen karakter iki şarta da uyar. Hangisinin geçerli olacağını satırların sırası belirler.`,
        i: [
          '-30 da 30 da yavaş sayılmalı. Bir sayının işaretini atan fonksiyon hangisiydi?',
          '[[abs(velocity.y)]] işareti atar. Bu şartı düşme şartının altına yaz, son o çalışsın.',
          '[[if abs(velocity.y) < APEX_SPEED:]] altına [[multiplier = APEX_MULTIPLIER]] yaz.',
        ],
        t: [
          [
            'Tepede hız daha yavaş değişiyor',
            T => {
              const z = zipla(yerde(T));
              if (!z) return YOKZIP;
              const a = ivme(z, -600, -150),
                c = ort(z.dv.filter(([v]) => v > 0 && v < 30).map(x => x[1])),
                u = ort(z.dv.filter(([v]) => v <= 0 && v > -40).map(x => x[1]));
              return u > a * 0.85
                ? 'Tepeye varırken yerçekimi hâlâ tam güçte'
                : c > a * 0.85
                  ? 'Tepeyi geçer geçmez düşüş ağırlaşıyor. Tepe kontrolü sonra gelmeli'
                  : true;
            },
          ],
          [
            'Karakter havada asılı kalmıyor',
            T => {
              const z = zipla(yerde(T));
              return !z
                ? YOKZIP
                : z.indi && z.t + z.inis < 1.2
                  ? true
                  : 'Zıplama 1.2 saniyeden uzun sürüyor; APEX_MULTIPLIER çok küçük ya da APEX_SPEED çok büyük';
            },
          ],
        ],
      },
      {
        b: 'Tepeyi oyuncuya bırak',
        z: zipKod(6),
        g: `Oyuncu tuşu bıraktıysa hemen inmek istiyordur. Tepedeki hafiflik sadece zıplama tuşu **basılıyken** çalışsın.

Böylece aynı tuşla iki farklı zıplama yapabilirsin.`,
        i: [
          '[[just_pressed]] sadece ilk karede doğru olur. Sana tuşun hâlâ basılı olup olmadığı lazım.',
          '[[Input.is_action_pressed("jump")]] tuş basılı kaldıkça doğru olur. Tepe şartına [[and]] ile ekle.',
          '[[if abs(velocity.y) < APEX_SPEED and Input.is_action_pressed("jump"):]]',
        ],
        t: [
          [
            'Tuş basılıyken tepe hafif, bırakınca normal',
            T => {
              const a = zipla(yerde(T)),
                b = zipla(yerde(T), 10);
              if (!a || !b) return YOKZIP;
              const g = ivme(a, -600, -150),
                u = z => ort(z.dv.filter(([v]) => Math.abs(v) < 40).map(x => x[1]));
              return u(a) > g * 0.85
                ? 'Tuş basılıyken tepe hâlâ hafif olmalı'
                : u(b) < g * 0.9
                  ? 'Tuş bırakılınca tepedeki hafiflik kalkmalı'
                  : true;
            },
          ],
        ],
      },
    ],
    ne: 'Yüksekliği ve süreyi seçiyorsun, kod gerisini hesaplıyor. Karakter düşerken ağırlaşıyor, tepede bir an hafifliyor.',
    oyun: 'Bölüm çizerken de işine yarar. Karakter 3 tile zıplıyorsa duvarı 3 tile yaparsın. Zırhlı bir düşmanın [[FALL_MULTIPLIER]] değerini büyütürsen çok daha ağır görünür.',
    vis: {
      olcum: true,
      kiyas: { sabit: { FALL_MULTIPLIER: 1, APEX_MULTIPLIER: 1 }, etiket: ['Düz', 'Ağır düşüş'], gorsel: false },
      ayar: [
        { ad: 'HEIGHT', etiket: 'Yükseklik', min: 40, max: 180, adim: 5, birim: 'px' },
        { ad: 'DURATION', etiket: 'Tepeye varma süresi', min: 0.2, max: 0.7, adim: 0.01, birim: 'sn' },
        { ad: 'FALL_MULTIPLIER', etiket: 'Düşüş çarpanı', min: 1, max: 3.5, adim: 0.1 },
        { ad: 'APEX_MULTIPLIER', etiket: 'Tepe çarpanı', min: 0.1, max: 1, adim: 0.05 },
      ],
      level: LV(36, 12, a => {
        a.s(2, 10, 'P');
        a.r(7, 8, 9, 10, '#');
        a.h(13, 16, 7, '=');
        a.r(20, 8, 23, 10, '#');
        a.h(26, 29, 5, '=');
        a.r(32, 7, 34, 10, '#');
      }),
    },
    q: {
      c: [
        [
          R('var h = 100.0\nvar t = 0.5\nprint(2.0 * h / (t * t))'),
          ['800.0', '400.0', '200.0'],
          '200 / 0.25 = 800. Süre kareyle girer, o yüzden sonucu çok etkiler.',
        ],
        [
          'func g(h, t):\n\treturn 2.0 * h / (t * t)\n\nfunc _ready():\n\tprint(g(80.0, 0.3) / g(80.0, 0.6))',
          ['4.0', '2.0', '0.5'],
          'Süreyi yarıya indirince yerçekimi 4 katına çıkar, çünkü süre kareyle giriyor.',
        ],
        [
          R('var v = -300.0\nvar frame = 0\nwhile v < 0:\n\tv += 50.0\n\tframe += 1\nprint(frame)'),
          ['6', '5', '7'],
          'Her karede 50 azalan hız 6. karede sıfırlanır. Karakter o anda tepededir.',
        ],
        [
          'func multiplier(vy):\n\tif abs(vy) < 50.0:\n\t\treturn 0.5\n\tif vy > 0:\n\t\treturn 2.0\n\treturn 1.0\n\nfunc _ready():\n\tprints(multiplier(-300.0), multiplier(20.0), multiplier(300.0))',
          ['1.0 0.5 2.0', '1.0 2.0 2.0', '2.0 0.5 1.0'],
          'Çıkarken 1, tepeye yakınken 0.5, düşerken 2. 20 değeri ilk şarta takılır, düşüş kontrolüne hiç gelmez.',
        ],
        [
          R('var vy = 700.0\nfor i in 3:\n\tvy = min(vy + 150.0, 900.0)\nprint(vy)'),
          ['900.0', '1150.0', '1000.0'],
          "850, sonra 900'de durur. min hızın sınırı geçmesine izin vermez.",
        ],
        [
          R(
            'var vy = 20.0\nvar multiplier = 1.0\nif vy > 0:\n\tmultiplier = 2.0\nelif abs(vy) < 50.0:\n\tmultiplier = 0.5\nprint(multiplier)',
          ),
          ['2.0', '0.5', '1.0'],
          "İlk şart tuttuğu için elif'e bakılmaz. Tepeyi istiyorsan dar şartı başa almalısın.",
        ],
      ],
      h: [
        [
          'func jump_velocity(h, t):\n\treturn 2.0 * h / t\n\nfunc _ready():\n\tprint(jump_velocity(100.0, 0.5))',
          2,
          '\treturn -2.0 * h / t',
          '-400.0',
          "Yukarı gitmek için hız negatif olmalı, çünkü Godot'da y aşağı doğru artar.",
        ],
        [
          'func gravity(h, t):\n\treturn 2.0 * h / t * t\n\nfunc _ready():\n\tprint(gravity(100.0, 0.5))',
          2,
          '\treturn 2.0 * h / (t * t)',
          '800.0',
          "Parantez olmayınca önce t'ye bölünür, sonra t ile çarpılır; süre hesaptan tamamen düşer.",
        ],
        [
          'func _ready():\n\tvar frame = 21\n\tvar duration = frame / 60\n\tprint(duration)',
          3,
          '\tvar duration = frame / 60.0',
          '0.35',
          'İki tam sayıyı bölünce küsurat atılır, 21 / 60 sıfır olur. Birini ondalıklı yazman yeter.',
        ],
        [
          'func multiplier(vy):\n\tif vy < 0:\n\t\treturn 2.0\n\treturn 1.0\n\nfunc _ready():\n\tprints(multiplier(-300.0), multiplier(300.0))',
          2,
          '\tif vy > 0:',
          '1.0 2.0',
          'Düşerken velocity.y pozitiftir. İşaret ters olunca çıkış ağırlaşır, karakter alçak zıplar.',
        ],
        [
          'func limit_speed(vy):\n\treturn max(vy, 900.0)\n\nfunc _ready():\n\tprints(limit_speed(300.0), limit_speed(1500.0))',
          2,
          '\treturn min(vy, 900.0)',
          '300.0 900.0',
          "Üst sınır için min gerekir. max kullanırsan yavaş düşen karakter de 900'e fırlar.",
        ],
        [
          'func at_apex(vy):\n\treturn vy < 50.0\n\nfunc _ready():\n\tprints(at_apex(-300.0), at_apex(20.0))',
          2,
          '\treturn abs(vy) < 50.0',
          'false true',
          "-300 da 50'den küçüktür, oysa karakter hızla çıkıyor. Büyüklüğe bakmak için abs kullan.",
        ],
      ],
      k: [
        [
          '[[func height(g: float, v: float) -> float]]: yerçekimi [[g]], ilk hız [[v]] ise karakter kaç piksel yükselir? Formül: hızın karesi bölü (2 × g).',
          'func height(g: float, v: float) -> float:\n\treturn 0.0',
          'func height(g: float, v: float) -> float:\n\treturn v * v / (2.0 * g)',
          [
            ['height(1000.0, -400.0)', '80.0'],
            ['height(800.0, -400.0)', '100.0'],
          ],
        ],
        [
          "[[func tiles_needed(height: float) -> int]]: bu yükseklikle en fazla kaç tile'a çıkılır? Bir tile 32 piksel, yarım tile sayılmaz.",
          'func tiles_needed(height: float) -> int:\n\treturn 0',
          'func tiles_needed(height: float) -> int:\n\treturn int(height / 32.0)',
          [
            ['tiles_needed(115.0)', '3'],
            ['tiles_needed(128.0)', '4'],
            ['tiles_needed(20.0)', '0'],
          ],
        ],
        [
          '[[func in_air(h: float, g: float) -> float]]: [[h]] piksel zıplayan karakter toplam kaç saniye havada kalır? Tepeden düşüş [[sqrt(2 * h / g)]] sürer, çıkış da o kadar.',
          'func in_air(h: float, g: float) -> float:\n\treturn 0.0',
          'func in_air(h: float, g: float) -> float:\n\treturn 2.0 * sqrt(2.0 * h / g)',
          [
            ['in_air(100.0, 800.0)', '1.0'],
            ['in_air(50.0, 1600.0)', '0.5'],
          ],
        ],
        [
          "[[func multiplier(vy: float, pressed: bool) -> float]]: hızın büyüklüğü 50'den küçükse ve tuş basılıysa [[0.5]], değilse düşerken [[2.0]], çıkarken [[1.0]].",
          'func multiplier(vy: float, pressed: bool) -> float:\n\treturn 1.0',
          'func multiplier(vy: float, pressed: bool) -> float:\n\tif abs(vy) < 50.0 and pressed:\n\t\treturn 0.5\n\tif vy > 0:\n\t\treturn 2.0\n\treturn 1.0',
          [
            ['multiplier(20.0, true)', '0.5'],
            ['multiplier(20.0, false)', '2.0'],
            ['multiplier(-300.0, true)', '1.0'],
            ['multiplier(300.0, true)', '2.0'],
          ],
        ],
        [
          '[[func fall_time(h: float, g: float, multiplier: float) -> float]]: [[h]] pikselden düşmek kaç saniye sürer? Yerçekimi [[g * multiplier]], süre [[sqrt(2 * h / yerçekimi)]].',
          'func fall_time(h: float, g: float, multiplier: float) -> float:\n\treturn 0.0',
          'func fall_time(h: float, g: float, multiplier: float) -> float:\n\treturn sqrt(2.0 * h / (g * multiplier))',
          [
            ['fall_time(100.0, 800.0, 1.0)', '0.5'],
            ['fall_time(100.0, 800.0, 4.0)', '0.25'],
          ],
        ],
        [
          '[[func step(vy: float, acceleration: float, max_value: float, delta: float) -> float]]: bir karelik yerçekimini ekle, sonuç [[max_value]] değerini geçmesin.',
          'func step(vy: float, acceleration: float, max_value: float, delta: float) -> float:\n\treturn vy',
          'func step(vy: float, acceleration: float, max_value: float, delta: float) -> float:\n\treturn min(vy + acceleration * delta, max_value)',
          [
            ['step(0.0, 1000.0, 900.0, 0.1)', '100.0'],
            ['step(850.0, 1000.0, 900.0, 0.1)', '900.0'],
            ['step(-300.0, 1000.0, 900.0, 0.1)', '-200.0'],
          ],
        ],
      ],
    },
  });

  /* ================= 3) EZ VE UZAT ================= */
  const esneKod = n =>
    K([
      'extends CharacterBody2D',
      '',
      'const SPEED = 230.0',
      'const GRAVITY = 1900.0',
      'const JUMP_VELOCITY = -660.0',
      n >= 1 ? 'const STRETCH = 1.3' : null,
      n >= 2 ? 'const RECOVERY = 12.0' : null,
      n >= 3 ? 'const SQUASH = 0.5' : null,
      '',
      'var stretch = Vector2(1, 1)',
      '',
      'func _physics_process(delta):',
      ...(n >= 3 ? ['\tvar was_on_floor = is_on_floor()'] : []),
      ...HAR,
      ...(n >= 2 ? ['\tvar ratio = 1.0 - exp(-RECOVERY * delta)', '\tstretch = stretch.lerp(Vector2.ONE, ratio)'] : []),
      '\tif not is_on_floor():',
      '\t\tvelocity.y += GRAVITY * delta',
      '\tif Input.is_action_just_pressed("jump") and is_on_floor():',
      '\t\tvelocity.y = JUMP_VELOCITY',
      ...(n >= 1 ? ['\t\tstretch = Vector2(1.0 / STRETCH, STRETCH)'] : []),
      ...(n >= 3 ? ['\tvar fall_speed = velocity.y'] : []),
      '\tmove_and_slide()',
      ...(n >= 3
        ? [
            '\tif is_on_floor() and not was_on_floor:',
            '\t\tvar squash = 1.0 + SQUASH * min(fall_speed / 900.0, 1.0)',
            '\t\tstretch = Vector2(squash, 1.0 / squash)',
          ]
        : []),
      '',
    ]);
  HIS('esneme', 'Ez ve uzat', {
    k: `**Squash and stretch**, karakterin hareket ederken ezilip uzamasıdır. Çizgi filmlerde çok kullanılır. Lastik top yere vurunca yassılır, zıplarken uzar.

Sahne bunun için [[stretch]] adında bir Vector2 okuyor. [[x]] karakterin enini, [[y]] boyunu değiştirir. [[(1, 1)]] normal halidir.

İki kuralı var:

- **Boyu uzuyorsa eni daralsın.** Yoksa karakter sadece büyümüş görünür.
- **Çabuk toparlansın.** Saniyenin onda biri kadar sürsün, sonra [[(1, 1)]] olsun.

Hitbox değişmez, sadece resim esner. Başlamadan **Efektsiz / Efektli** düğmesiyle ikisini de dene.`,
    d: [
      `**Neden [[1.0 - exp(-RECOVERY * delta)]]?** Oranı düz [[0.2]] yazsan 120 kare çizen ekranda daha hızlı toparlanır. Kamera dersinde de aynısını yapmıştın.

Godot'da bunu [[$Sprite2D.scale = stretch]] ile resme verirsin. [[CharacterBody2D]]'nin boyutunu değiştirme, hitbox da değişir ve karakter duvarlara takılır.

Resmin merkezini ayaklarına koy. Ortada kalırsa ezilen karakter havada durur.`,
      'func _ready():\n\tvar stretch = Vector2(1.4, 0.6)\n\tfor i in 3:\n\t\tstretch = stretch.lerp(Vector2.ONE, 0.5)\n\t\tprint("%.2f %.2f" % [stretch.x, stretch.y])',
      '1.20 0.80\n1.10 0.90\n1.05 0.95',
    ],
    b: esneKod(0),
    adim: [
      {
        b: 'Zıplarken uza',
        z: esneKod(1),
        g: `[[STRETCH]] adında bir sabit ekle, 1.2 ile 1.5 arasında olsun. Karakter zıplayınca [[stretch]]'in boyu [[STRETCH]] olsun. Eni kaç olmalı ki en ile boyun çarpımı 1 kalsın?

Karakter şimdilik hep uzun kalacak. Bunu sonraki adımda düzelteceksin.`,
        i: [
          'En × boy hep 1 olmalı.',
          'Boy [[STRETCH]] ise en şu olur: [[1.0 / STRETCH]].',
          'Zıplama kısmının içine [[stretch = Vector2(1.0 / STRETCH, STRETCH)]] yaz.',
        ],
        t: [
          [
            'Zıplayınca boyu uzar, eni daralır',
            T => {
              const s = yerde(T);
              s.step(['jump']);
              s.step(['jump']);
              const o = v2(s, 'stretch');
              return o.y > 1.05 && o.x < 0.97
                ? o.y > 2
                  ? 'Boy ' + o.y.toFixed(2) + '. İki katından uzun, sakız gibi görünür'
                  : true
                : 'Zıplayınca stretch ' + GD.gstr(o) + "; boy 1'den büyük, en 1'den küçük olmalı";
            },
          ],
          [
            'Hacim korunur',
            T => {
              const s = yerde(T);
              s.step(['jump']);
              const o = v2(s, 'stretch'),
                h = o.x * o.y;
              return o.y > 1.03 && h > 0.9 && h < 1.1 ? true : 'en × boy = ' + h.toFixed(2) + "; 1'e yakın olmalı";
            },
          ],
        ],
      },
      {
        b: 'Toparlan',
        z: esneKod(2),
        g: `Her karede [[stretch]] biraz [[Vector2.ONE]]'a yaklaşsın, yani [[(1, 1)]] olsun. Hızını [[RECOVERY]] sabiti belirlesin. Kamera dersindeki [[exp]]'li satırı burada da kullan.

Karakter yarım saniyede tamamen toparlansın.`,
        i: [
          "[[Vector2]]'nin de [[lerp]]'i var: [[a.lerp(b, ratio)]]. Sonucu yine [[stretch]]'e yazmayı unutma.",
          'Oran [[1.0 - exp(-RECOVERY * delta)]] olsun. [[RECOVERY]] için 10 ile 20 arasını dene.',
          '[[stretch = stretch.lerp(Vector2.ONE, 1.0 - exp(-RECOVERY * delta))]]. Bunu zıplama kısmının üstüne yaz.',
        ],
        t: [
          [
            '0.05 sn sonra hâlâ esnek, 0.5 sn sonra normal',
            T => {
              const s = yerde(T);
              s.step(['jump']);
              s.run(0.05, ['jump']);
              const a = v2(s, 'stretch').y;
              s.run(0.45, ['jump']);
              const b = v2(s, 'stretch');
              return a < 1.02
                ? 'Esneme görülmeden bitiyor; RECOVERY fazla büyük'
                : Math.abs(b.y - 1) > 0.04 || Math.abs(b.x - 1) > 0.04
                  ? 'Yarım saniye sonra stretch hâlâ ' + GD.gstr(b)
                  : true;
            },
          ],
          [
            '30 ve 120 karede aynı hızda toparlanır',
            T => {
              const son = d => {
                const s = yerde(T);
                s.world.dt = d;
                s.set('stretch', T.v(0.5, 2));
                for (let i = 0; i < Math.round(0.1 / d); i++) s.step([]);
                return v2(s, 'stretch').y;
              };
              const a = son(1 / 30),
                b = son(1 / 120);
              return a > 1.98
                ? 'stretch hiç toparlanmıyor'
                : Math.abs(a - b) < 0.03
                  ? true
                  : '0.1 sn sonra boy 30 karede ' +
                    a.toFixed(2) +
                    ', 120 karede ' +
                    b.toFixed(2) +
                    '. Oranı exp ile hesapla';
            },
          ],
        ],
      },
      {
        b: 'İnişte ezil',
        z: esneKod(3),
        g: `Karakter yere **değdiği anda** ezilsin. Eni genişlesin, boyu kısalsın, çarpımları yine 1 olsun. Yüksekten düşerse daha çok ezilsin.

En fazla ne kadar ezileceğini [[SQUASH]] sabitiyle sen seç. İki şeyi bilmen lazım: karakter yere bu karede mi değdi, ne hızla geldi?`,
        i: [
          "[[move_and_slide()]] yere değince [[velocity.y]]'yi 0 yapar. Hızı ondan önce bir değişkene al. Karakterin yerde olup olmadığını da en başta kaydet.",
          'Şimdi yerde ama kare başlarken değilse yeni inmiştir. Ezilme için [[1.0 + SQUASH * min(fall_speed / 900.0, 1.0)]] yazabilirsin.',
          "[[move_and_slide()]]'dan sonra [[if is_on_floor() and not was_on_floor:]] altına [[stretch = Vector2(squash, 1.0 / squash)]] yaz.",
        ],
        t: [
          [
            'Yüksekten düşünce daha çok ezilir, hacim korunur',
            T => {
              const dus = y => {
                const s = T.sim({ level: TL.flat, x: 400, y });
                let en = T.v(1, 1);
                s.run(1, [], q => {
                  const o = v2(q, 'stretch');
                  if (o.x > en.x) en = o;
                });
                return en;
              };
              const a = dus(290),
                b = dus(80),
                h = b.x * b.y;
              return b.x < 1.08
                ? 'Yüksekten inince en büyük en ' + b.x.toFixed(2) + '; belirgin biçimde açılmalı'
                : b.x > 2.2
                  ? 'En ' + b.x.toFixed(2) + ' oluyor, krep gibi. SQUASH değerini küçült'
                  : b.x < a.x + 0.04
                    ? 'Alçaktan da yüksekten de aynı eziliyor (' + a.x.toFixed(2) + ' ve ' + b.x.toFixed(2) + ')'
                    : h < 0.88 || h > 1.12
                      ? 'İnişte en × boy = ' + h.toFixed(2) + "; 1'e yakın olmalı"
                      : true;
            },
          ],
          [
            'Yerde yürürken esneme yok',
            T => {
              const s = yerde(T);
              s.run(0.6, []);
              let k = 0;
              s.run(0.5, ['ui_right'], q => {
                k = Math.max(k, Math.abs(v2(q, 'stretch').x - 1));
              });
              return k < 0.03 ? true : 'Yürürken de eziliyor. Sadece yere değdiği karede olmalı';
            },
          ],
        ],
      },
    ],
    ne: 'Zıplarken uzayan, inerken düştüğü yüksekliğe göre ezilen ve hemen toparlanan bir karakterin var. Fizik hiç değişmedi.',
    oyun: 'Aynı efekt düğmede ve parada da güzel durur. Bastığın düğme biraz ezilsin, aldığın para biraz şişsin.',
    vis: {
      kiyas: true,
      ayar: [
        { ad: 'STRETCH', etiket: 'Zıplarken uzama', min: 1, max: 1.8, adim: 0.05 },
        { ad: 'SQUASH', etiket: 'İnişte ezilme', min: 0, max: 1, adim: 0.05 },
        { ad: 'RECOVERY', etiket: 'Toparlanma hızı', min: 3, max: 30, adim: 1 },
      ],
      level: LV(36, 14, a => {
        a.s(2, 12, 'P');
        a.h(6, 8, 9, '=');
        a.h(11, 13, 6, '=');
        a.h(16, 19, 3, '=');
        a.r(24, 10, 26, 12, '#');
        a.h(29, 32, 7, '=');
      }),
    },
    q: {
      c: [
        [
          R('var height = 1.25\nvar o = Vector2(1.0 / height, height)\nprint("%.2f" % (o.x * o.y))'),
          ['1.00', '1.25', '0.80'],
          'En, boyun tersi olduğu için çarpımları hep 1 çıkar. Hacim korunur.',
        ],
        [
          R(
            'var a = 1.0 - exp(-10.0 * 0.2)\nvar b = 0.0\nfor i in 2:\n\tb = lerp(b, 1.0, 1.0 - exp(-10.0 * 0.1))\nprint(is_equal_approx(a, b))',
          ),
          ['true', 'false', '1.0'],
          'Bir uzun kare ile iki yarım kare aynı yere varır. exp bu yüzden kullanılıyor.',
        ],
        [
          R('for fall_speed in [225.0, 1800.0]:\n\tprint(1.0 + 0.4 * min(fall_speed / 900.0, 1.0))'),
          ['1.1\n1.4', '1.1\n1.8', '0.4\n0.4'],
          "min oranı 1'de tutar. Ne kadar yüksekten düşersen düş en fazla 1.4 kat açılır.",
        ],
      ],
      h: [
        [
          'func _ready():\n\tvar o = Vector2(1.5, 0.5)\n\to.lerp(Vector2.ONE, 0.5)\n\tprint(o.x)',
          3,
          '\to = o.lerp(Vector2.ONE, 0.5)',
          '1.25',
          'lerp yeni bir vektör döndürür. Bir yere atamazsan karakter hiç toparlanmaz.',
        ],
        [
          'func squashed(squash):\n\treturn Vector2(squash, squash)\n\nfunc _ready():\n\tvar o = squashed(1.25)\n\tprint("%.2f" % (o.x * o.y))',
          2,
          '\treturn Vector2(squash, 1.0 / squash)',
          '1.00',
          'İkisi birden büyüyünce karakter ezilmez, büyür. Boy enin tersi olmalı.',
        ],
        [
          'func _ready():\n\tvar was_on_floor = false\n\tvar landing = 0\n\tfor on_ground in [false, true, true, true]:\n\t\tif on_ground:\n\t\t\tlanding += 1\n\t\twas_on_floor = on_ground\n\tprint(landing)',
          5,
          '\t\tif on_ground and not was_on_floor:',
          '1',
          'Yerde durduğun her kare iniş sayılmaz. Önceki karede havadaysan inmişsindir.',
        ],
      ],
      k: [
        [
          '[[func squashed(amount: float) -> Vector2]]: en [[1 + amount]] olsun, boy hacmi koruyacak kadar kısalsın.',
          'func squashed(amount: float) -> Vector2:\n\treturn Vector2.ONE',
          'func squashed(amount: float) -> Vector2:\n\tvar width = 1.0 + amount\n\treturn Vector2(width, 1.0 / width)',
          [
            ['squashed(0.25)', 'Vector2(1.25, 0.8)'],
            ['squashed(1.0)', 'Vector2(2.0, 0.5)'],
            ['squashed(0.0)', 'Vector2(1.0, 1.0)'],
          ],
        ],
        [
          '[[func landing_count(frames: Array) -> int]]: her eleman o karede yerde miydi, onu söylüyor. Karakter havadan yere kaç kez inmiş? İlk karede yerdeyse sayma.',
          'func landing_count(frames: Array) -> int:\n\treturn 0',
          'func landing_count(frames: Array) -> int:\n\tvar n = 0\n\tfor i in range(1, frames.size()):\n\t\tif frames[i] and not frames[i - 1]:\n\t\t\tn += 1\n\treturn n',
          [
            ['landing_count([false, true, true, false, true])', '2'],
            ['landing_count([true, true])', '0'],
            ['landing_count([])', '0'],
          ],
        ],
        [
          "[[func recover(stretch: Vector2, speed: float, delta: float) -> Vector2]]: ölçeği [[exp]]'li yumuşatmayla [[(1, 1)]]'e yaklaştır.",
          'func recover(stretch: Vector2, speed: float, delta: float) -> Vector2:\n\treturn stretch',
          'func recover(stretch: Vector2, speed: float, delta: float) -> Vector2:\n\treturn stretch.lerp(Vector2.ONE, 1.0 - exp(-speed * delta))',
          [
            ['recover(Vector2(2, 0.5), 0.0, 0.1)', 'Vector2(2, 0.5)'],
            ['recover(Vector2(2, 0.5), 1000.0, 1.0)', 'Vector2(1, 1)'],
            ['is_equal_approx(recover(Vector2(2, 1), 10.0, 0.1).x, 1.0 + exp(-1.0))', 'true'],
          ],
        ],
      ],
    },
  });

  /* ================= 4) VURUŞ AĞIRLIĞI ================= */
  const HAREKET = [
    'func movement(delta):',
    ...HAR,
    '\tif direction != 0:',
    '\t\tfacing = 1 if direction > 0 else -1',
    '\tif not is_on_floor():',
    '\t\tvelocity.y += GRAVITY * delta',
  ];
  const ZIPT = ['\tif buffer > 0 and is_on_floor():', '\t\tvelocity.y = JUMP_VELOCITY', '\t\tbuffer = 0.0'];
  const MERMI = [
    'func move_bullets(delta):',
    '\tshot_timer -= delta',
    '\tif Input.is_action_pressed("attack") and shot_timer <= 0:',
    '\t\tshot_timer = COOLDOWN',
    '\t\tbullets.append({',
    '\t\t\t"position": position + Vector2(facing * 16, 0),',
    '\t\t\t"velocity": Vector2(facing * BULLET_SPEED, 0),',
    '\t\t\t"lifetime": 0.8})',
    '\tfor m in bullets:',
    '\t\tm["position"] += m["velocity"] * delta',
    '\t\tm["lifetime"] -= delta',
    '\tbullets = bullets.filter(func(m): return m["lifetime"] > 0)',
  ];
  const SABIT = [
    'const SPEED = 220.0',
    'const GRAVITY = 1900.0',
    'const JUMP_VELOCITY = -620.0',
    'const BULLET_SPEED = 620.0',
    'const COOLDOWN = 0.35',
    'const BUFFER = 0.12',
  ];
  const DEG = ['var facing = 1', 'var bullets = []', 'var shot_timer = 0.0', 'var buffer = 0.0'];
  const vurKod = n =>
    K([
      'extends CharacterBody2D',
      '',
      ...SABIT,
      n >= 1 ? 'const FREEZE_TIME = 0.06' : null,
      n >= 3 ? 'const FLASH = 0.1' : null,
      '',
      ...DEG,
      n >= 1 ? 'var freeze_left = 0.0' : null,
      n >= 3 ? 'var flash_left = 0.0' : null,
      '',
      '# mermin hedefe değince sahne bunu çağırır',
      'func bullet_hit():',
      n >= 1 ? '\tfreeze_left = FREEZE_TIME' : '\tpass',
      n >= 3 ? '\tflash_left = FLASH' : null,
      '',
      'func _physics_process(delta):',
      ...(n >= 2 ? ['\tif Input.is_action_just_pressed("jump"):', '\t\tbuffer = BUFFER'] : []),
      ...(n >= 1 ? ['\tif freeze_left > 0:', '\t\tfreeze_left -= delta', '\t\treturn'] : []),
      n >= 3 ? '\tflash_left -= delta' : null,
      n >= 2 ? '\tbuffer -= delta' : null,
      '\tmovement(delta)',
      '\tmove_bullets(delta)',
      '',
      ...HAREKET,
      ...(n < 2
        ? ['\tif Input.is_action_just_pressed("jump"):', '\t\tbuffer = BUFFER', '\telse:', '\t\tbuffer -= delta']
        : []),
      ...ZIPT,
      '\tmove_and_slide()',
      '',
      ...MERMI,
      '',
    ]);
  /* vurduktan sonra kaç kare yerinde kalıyor */
  function donukKare(s, kez) {
    s.run(0.3, ['ui_right']);
    for (let i = 0; i < (kez || 1); i++) s.call('bullet_hit', []);
    let n = 0;
    for (; n < 60; n++) {
      const x = s.body.pos.x;
      s.step(['ui_right']);
      if (Math.abs(s.body.pos.x - x) > 0.01) break;
    }
    return n;
  }
  HIS('vurus', 'Vuruş ağırlığı', {
    k: `**Hit stop**, vuruş anında oyunun çok kısa süre donmasıdır. Dövüş oyunlarında çok kullanılır. Oyuncu vuruşun yerini bulduğunu hisseder.

Yanına bir de parlama ekleyeceğiz. Vurulan şey bir an beyaz olacak.

Sahne bunun için iki sayı okuyor:

- [[freeze_left]]: 0'dan büyükken düşmanlar, particle'lar ve kamera durur.
- [[flash_left]]: 0'dan büyükken son vurulan şey beyaz çizilir.

İkisi de dash'teki gibi saniye sayan birer sayaç. Süreleri kısa tut, **0.04 ile 0.1 saniye** arası çoğu vuruşa yeter.`,
    d: [
      `**Donarken basılan tuş kaybolmasın.** O kareyi [[return]] ile atlarsan basışı da atlarsın. Tuşu en üstte oku ve tampona yaz, donmaya sonra bak.

**Süreleri toplama.** [[freeze_left += FREEZE_TIME]] yazarsan beş mermi aynı anda değince oyun uzun süre donar. [[freeze_left = FREEZE_TIME]] yaz.

Godot'da [[Engine.time_scale]] bütün oyunu yavaşlatır. Ama sayaçların ve menülerin de yavaşlayabilir. Küçük bir oyunda kendi sayacını kullanmak daha kolay.`,
      'func _ready():\n\tvar freeze_left = 0.06\n\tvar x = 0.0\n\tfor frame in 6:\n\t\tif freeze_left > 0.001:\n\t\t\tfreeze_left -= 0.02\n\t\telse:\n\t\t\tx += 10.0\n\t\tprint(frame, ": ", x)',
      '0: 0.0\n1: 0.0\n2: 0.0\n3: 10.0\n4: 20.0\n5: 30.0',
    ],
    b: vurKod(0),
    adim: [
      {
        b: 'Zamanı durdur',
        z: vurKod(1),
        g: `[[FREEZE_TIME]] sabitini ve [[freeze_left]] sayacını ekle, süreyi sen seç. Mermi isabet edince ([[bullet_hit]]) sayaç dolsun. Sayaç bitene kadar [[_physics_process]] karakteri ve mermileri yürütmesin.

Karakterin hızını sıfırlama. Donma bitince aynı hızla devam etsin.`,
        i: [
          "Dash'teki sayacın aynısı. Doldur, her karede azalt, bitene kadar başka bir şey yap.",
          "[[_physics_process]]'in başında sayaca bak. Doluysa [[delta]] kadar azalt ve [[return]] ile çık.",
          '[[if freeze_left > 0:]] altına [[freeze_left -= delta]] ve [[return]] yaz. [[bullet_hit]] içine de [[freeze_left = FREEZE_TIME]].',
        ],
        t: [
          [
            'İsabetten sonra karakter kısa bir an durur, sonra aynı hızla devam eder',
            T => {
              const s = yerde(T, null, 200),
                n = donukKare(s);
              return n < 2
                ? 'Vuruş anında karakter durmadı'
                : n > 10
                  ? n >= 60
                    ? 'Karakter bir daha hareket etmedi; sayaç azalıyor mu?'
                    : 'Donma ' + (n / 60).toFixed(2) + ' sn sürdü; 0.03 ile 0.15 arası iyi'
                  : Math.abs(s.body.vel.x - 220) > 1
                    ? 'Donmadan sonra hız 220 olmalı'
                    : true;
            },
          ],
          [
            'Havada donunca düşüş kaldığı yerden sürer',
            T => {
              const s = yerde(T);
              s.step(['jump']);
              s.run(0.1, ['jump']);
              const v = s.body.vel.y;
              s.call('bullet_hit', []);
              s.step([]);
              return Math.abs(s.body.vel.y - v) < 0.01 ? true : 'Donarken velocity.y değişti; yerçekimi de beklemeli';
            },
          ],
          [
            'Üst üste vuruşlar donmayı uzatmaz',
            T => {
              const n = donukKare(yerde(T, null, 200), 6);
              return n <= 10 ? true : '6 vuruş ' + (n / 60).toFixed(2) + ' sn dondurdu. Süreyi ekleme, baştan ver';
            },
          ],
        ],
      },
      {
        b: 'Basışı kaybetme',
        z: vurKod(2),
        g: `Oyun donmuşken zıplamaya basarsan hiçbir şey olmuyor. Tampona yazan satırlar [[movement]] içinde ve donma sırasında çalışmıyor.

Kodun yerini değiştir. Donarken basılan zıplama, donma biter bitmez çalışsın.`,
        i: [
          'Yeni kod yazmayacaksın, var olan satırları taşıyacaksın. Tuşa hangi satır bakıyor?',
          "Tuşa bakan [[if]]'i [[_physics_process]]'in en üstüne taşı. Donma şartından önce gelsin.",
          'En üstte [[if Input.is_action_just_pressed("jump"):]] ve altında [[buffer = BUFFER]] olsun. [[buffer -= delta]] donma şartından sonra kalsın.',
        ],
        t: [
          [
            'Donarken basılan zıplama donma bitince olur',
            T => {
              const s = yerde(T);
              s.call('bullet_hit', []);
              s.step([]);
              s.step(['jump']);
              for (let i = 0; i < 14; i++) {
                if (s.body.vel.y < -300) return true;
                s.step([]);
              }
              return 'Donma sırasında "jump" basıldı ama karakter zıplamadı';
            },
          ],
          [
            'Normal zıplama çalışıyor, eski basışlar unutuluyor',
            T => {
              const z = zipla(yerde(T));
              if (!z) return YOKZIP;
              const s = T.sim({ level: TL.flat, x: 400, y: 60 });
              s.step(['jump']);
              let ziplar = 0;
              s.run(1.2, [], q => {
                if (q.body.vel.y < -300) ziplar = 1;
              });
              return ziplar ? 'Çok önce basılmış zıplama yere inince çalıştı; tampon azalmıyor' : true;
            },
          ],
        ],
      },
      {
        b: 'Beyaz parlama',
        z: vurKod(3),
        g: `[[FLASH]] sabitini ve [[flash_left]] sayacını ekle. Mermi isabet edince dolsun, sonra azalsın.

Parlama donmadan **biraz uzun** sürsün. Oyun devam edince oyuncu nereye vurduğunu hâlâ görsün. Sayacı donma şartından önce de sonra da azaltabilirsin, süreyi ona göre seç.`,
        i: [
          'Donmaya benziyor ama bu sayaç hiçbir şeyi durdurmuyor.',
          'Sayacı donma şartından sonra azaltırsan parlama, donma bitene kadar beklemiş olur.',
          '[[bullet_hit]] içine [[flash_left = FLASH]], donma şartının altına [[flash_left -= delta]] yaz.',
        ],
        t: [
          [
            'Parlama donmadan sonra da sürer, sonra söner',
            T => {
              const s = yerde(T, null, 200);
              s.run(0.4, ['ui_right']);
              if (sayi(s, 'flash_left') > 0) return "Vuruş yokken parlama 0'dan büyük olmamalı";
              donukKare(s);
              if (sayi(s, 'flash_left') <= 0)
                return 'Karakter yeniden hareket ettiğinde parlama çoktan bitmiş; süreyi uzat';
              s.run(0.45, []);
              return sayi(s, 'flash_left') <= 0 ? true : 'Yarım saniye sonra hâlâ parlıyor';
            },
          ],
        ],
      },
    ],
    ne: 'Vuruşa kısa bir donma ve parlama ekledin, bu arada oyuncunun bastığı tuşu da kaçırmıyorsun.',
    oyun: 'Hafif vuruşta 0.03, ağır vuruşta 0.1 saniye dondurabilirsin. Oyuncu güçlü silahı hemen anlar.',
    vis: {
      buttons: ['ui_left', 'ui_right', 'jump', 'attack'],
      hedefCan: 4,
      yenile: 2,
      kiyas: { sabit: { FREEZE_TIME: 0, FLASH: 0 } },
      ayar: [
        { ad: 'FREEZE_TIME', etiket: 'Donma süresi', min: 0, max: 0.25, adim: 0.01, birim: 'sn' },
        { ad: 'FLASH', etiket: 'Parlama süresi', min: 0, max: 0.4, adim: 0.01, birim: 'sn' },
      ],
      level: LV(30, 12, a => {
        a.s(3, 10, 'P');
        a.s(9, 10, 'T');
        a.s(15, 10, 'T');
        a.h(19, 22, 8, '=');
        a.s(21, 7, 'T');
        a.s(27, 10, 'T');
      }),
    },
    q: {
      c: [
        [
          R(
            'var freeze_left = 0.05\nvar frame = 0\nwhile freeze_left > 0:\n\tfreeze_left -= 0.02\n\tframe += 1\nprint(frame)',
          ),
          ['3', '2', '5'],
          '0.03, 0.01, sonra sıfırın altı. Üçüncü karede sayaç biter.',
        ],
        [
          R('var freeze_left = 0.0\nfor strike in 4:\n\tfreeze_left = 0.06\nprint(freeze_left)'),
          ['0.06', '0.24', '0.0'],
          'Atama süreyi baştan verir, toplamaz. Dört vuruş da olsa oyun 0.06 saniye durur.',
        ],
        [
          'func frame(freeze_left):\n\tif freeze_left > 0:\n\t\treturn "wait"\n\treturn "walk"\n\nfunc _ready():\n\tprints(frame(0.03), frame(0.0))',
          ['wait walk', 'wait wait', 'walk wait'],
          'Sayaç doluyken erken çıkılır. 0 olunca hareket kodu yeniden çalışır.',
        ],
      ],
      h: [
        [
          'func _ready():\n\tvar freeze_left = 0.0\n\tfor strike in 5:\n\t\tfreeze_left += 0.06\n\tprint(freeze_left)',
          4,
          '\t\tfreeze_left = 0.06',
          '0.06',
          'Eklersen beş vuruş oyunu 0.3 saniye takar. Süreyi baştan vermek yeter.',
        ],
        [
          'var freeze_left = 0.05\nvar x = 0\n\nfunc step(delta):\n\tif freeze_left < 0:\n\t\tfreeze_left -= delta\n\t\treturn\n\tx += 1\n\nfunc _ready():\n\tfor i in 5:\n\t\tstep(0.03)\n\tprint(x)',
          5,
          '\tif freeze_left > 0:',
          '3',
          "Sayaç doluyken, yani 0'dan büyükken beklenir. Ters yazınca hiç donmaz.",
        ],
        [
          'var buffer = 0.0\n\nfunc step(pressed_down, delta):\n\tif pressed_down:\n\t\tbuffer = 0.12\n\tbuffer = 0.0\n\nfunc _ready():\n\tstep(true, 0.02)\n\tstep(false, 0.02)\n\tprint(buffer > 0)',
          6,
          '\tbuffer -= delta',
          'true',
          'Tampon her karede sıfırlanırsa basış aynı karede unutulur. Yavaşça azalmalı ki donma bitince hâlâ geçerli olsun.',
        ],
      ],
      k: [
        [
          '[[func move_forward(x: float, speed: float, freeze_left: float, delta: float) -> float]]: donma sürüyorsa [[x]] değişmesin, yoksa bir kare ilerlesin.',
          'func move_forward(x: float, speed: float, freeze_left: float, delta: float) -> float:\n\treturn x',
          'func move_forward(x: float, speed: float, freeze_left: float, delta: float) -> float:\n\tif freeze_left > 0:\n\t\treturn x\n\treturn x + speed * delta',
          [
            ['move_forward(10.0, 200.0, 0.0, 0.1)', '30.0'],
            ['move_forward(10.0, 200.0, 0.05, 0.1)', '10.0'],
          ],
        ],
        [
          '[[func freeze_time_for(damage: int) -> float]]: hasar başına 0.01 saniye, ama en az 0.02, en çok 0.12.',
          'func freeze_time_for(damage: int) -> float:\n\treturn 0.0',
          'func freeze_time_for(damage: int) -> float:\n\treturn clampf(damage * 0.01, 0.02, 0.12)',
          [
            ['freeze_time_for(5)', '0.05'],
            ['freeze_time_for(1)', '0.02'],
            ['freeze_time_for(90)', '0.12'],
          ],
        ],
        [
          "[[func decrease(counter: float, delta: float) -> float]]: sayacı [[delta]] kadar azalt, 0'ın altına inmesin.",
          'func decrease(counter: float, delta: float) -> float:\n\treturn counter',
          'func decrease(counter: float, delta: float) -> float:\n\treturn max(counter - delta, 0.0)',
          [
            ['decrease(0.5, 0.2)', '0.3'],
            ['decrease(0.1, 0.2)', '0.0'],
            ['decrease(0.0, 0.2)', '0.0'],
          ],
        ],
      ],
    },
  });

  /* ================= 5) SARSINTI ================= */
  const sarsKod = n =>
    K([
      'extends CharacterBody2D',
      '',
      'const SPEED = 230.0',
      'const GRAVITY = 1900.0',
      'const JUMP_VELOCITY = -660.0',
      n >= 1 ? 'const FADE = 1.5' : null,
      n >= 2 ? 'const SLIDE = 18.0' : null,
      '',
      'var invincible = 0.0',
      n >= 1 ? 'var trauma = 0.0' : null,
      n >= 2 ? 'var camera_shake_offset = Vector2(0, 0)' : null,
      n >= 3 ? 'var shake_setting = 1.0' : null,
      ...(n >= 1 ? ['', 'func shake(amount: float):', '\ttrauma = min(trauma + amount, 1.0)'] : []),
      '',
      '# dikene değince sahne bunu çağırır',
      'func take_damage(_source: Vector2):',
      '\tif invincible > 0:',
      '\t\treturn',
      '\tinvincible = 0.8',
      '\tvelocity.y = -420.0',
      n >= 1 ? '\tshake(0.7)' : null,
      '',
      '# yüksekten inince aşağıdan çağrılıyor',
      'func landed_hard():',
      n >= 1 ? '\tshake(0.35)' : '\tpass',
      '',
      'func _physics_process(delta):',
      '\tinvincible -= delta',
      n >= 1 ? '\ttrauma = max(trauma - FADE * delta, 0.0)' : null,
      ...(n >= 2
        ? [
            n >= 3 ? '\tvar power = trauma * trauma * shake_setting' : '\tvar power = trauma * trauma',
            '\tvar x = randf_range(-1.0, 1.0)',
            '\tvar y = randf_range(-1.0, 1.0)',
            '\tcamera_shake_offset = Vector2(x, y) * SLIDE * power',
          ]
        : []),
      ...HAR,
      '\tif not is_on_floor():',
      '\t\tvelocity.y += GRAVITY * delta',
      '\tif Input.is_action_just_pressed("jump") and is_on_floor():',
      '\t\tvelocity.y = JUMP_VELOCITY',
      '\tvar was_on_floor = is_on_floor()',
      '\tvar fall_speed = velocity.y',
      '\tmove_and_slide()',
      '\tif is_on_floor() and not was_on_floor and fall_speed > 700:',
      '\t\tlanded_hard()',
      '',
    ]);
  /* travmayı sabit tutup ekran kaymasının en büyük değerini ölç */
  function enKayma(T, travma, ayar) {
    const s = T.sim({ level: TL.flat, x: 400, y: FY, seed: 7 });
    s.run(0.1, []);
    if (ayar != null) {
      sayi(s, 'shake_setting');
      s.set('shake_setting', T.f(ayar));
    }
    let x = 0,
      y = 0,
      eksi = 0,
      arti = 0;
    for (let i = 0; i < 150; i++) {
      s.set('trauma', T.f(travma));
      s.step([]);
      const k = v2(s, 'camera_shake_offset');
      x = Math.max(x, Math.abs(k.x));
      y = Math.max(y, Math.abs(k.y));
      if (k.x < 0) eksi++;
      if (k.x > 0) arti++;
    }
    return { x, y, eksi, arti };
  }
  HIS('travma', 'Dozunda sarsıntı', {
    k: `**Trauma**, ekranın ne kadar sallanacağını tutan bir sayıdır. 0 ile 1 arasında değişir. Kamera dersinde ekranı sahne sallıyordu, şimdi bunu sen yazacaksın.

- Darbe gelince artar ama 1'i geçmez.
- Zamanla kendi kendine azalır.
- Ekran, trauma'nın **karesi** kadar kayar.

Karesini alınca şu olur: trauma 1 iken ekran tam güçle, 0.5 iken dörtte biri kadar sallanır. 0.2 iken neredeyse hiç oynamaz. Biterken de yumuşakça durur.

Ekran sallanınca bazı oyuncuların midesi bulanır. O yüzden son adımda bir **sarsıntı ayarı** ekleyeceksin.`,
    d: [
      `Bu yöntemi Squirrel Eiserloh'un GDC konuşması yaygınlaştırdı: "Juicing Your Cameras With Math".

Her karede [[randf_range]] kullanınca ekran sert titrer. Daha yumuşak olsun istersen Godot'daki [[FastNoiseLite]]'a bak. Art arda verdiği sayılar birbirine yakındır, kamera dalgalanır gibi olur.

Godot'da bu kaymayı [[Camera2D.offset]]'e ver. Kameranın yerini değiştirirsen takip kodunla karışır.

**Ayar trauma'yı değiştirmesin.** Sadece ekrana yansıyan kısmı çarpsın. Mesela kumanda titreşimi aynı sayıyı kullanıyor olabilir.`,
      'func _ready():\n\tfor trauma in [1.0, 0.5, 0.2]:\n\t\tprint("%.1f -> %.2f" % [trauma, trauma * trauma])',
      '1.0 -> 1.00\n0.5 -> 0.25\n0.2 -> 0.04',
    ],
    b: sarsKod(0),
    adim: [
      {
        b: 'Travmayı biriktir',
        z: sarsKod(1),
        g: `[[trauma]] değişkenini ve [[func shake(amount: float)]] fonksiyonunu yaz. [[shake]], trauma'yı artırsın ama 1'i geçirmesin. Trauma her karede azalsın, 0'ın altına inmesin. 1'den 0'a yarım saniye ile 1.5 saniye arasında insin.

Sonra [[take_damage]] ve [[landed_hard]] içinden [[shake]]'i çağır. Dikene basmak, yere inmekten çok daha fazla sarssın.`,
        i: [
          'Üst sınır için [[min]], alt sınır için [[max]] kullan.',
          "Azalma hızını bir sabite yaz. [[FADE = 1.5]] dersen saniyede 1.5 azalır, 1'den 0'a 0.67 saniyede iner.",
          '[[shake]] içine [[trauma = min(trauma + amount, 1.0)]], [[_physics_process]] içine [[trauma = max(trauma - FADE * delta, 0.0)]] yaz.',
        ],
        t: [
          [
            "shake travmayı artırır ama 1'i geçmez",
            T => {
              const s = yerde(T);
              s.call('shake', [T.f(0.4)]);
              const a = sayi(s, 'trauma');
              s.call('shake', [T.f(0.4)]);
              const b = sayi(s, 'trauma');
              for (let i = 0; i < 3; i++) s.call('shake', [T.f(0.4)]);
              const c = sayi(s, 'trauma');
              return Math.abs(a - 0.4) < 0.01 && Math.abs(b - 0.8) < 0.01 && Math.abs(c - 1) < 0.01
                ? true
                : 'shake(0.4) peş peşe: ' + [a, b, c].map(v => v.toFixed(2)).join(', ') + '; beklenen 0.40, 0.80, 1.00';
            },
          ],
          [
            "Kendi kendine söner, 0'da durur",
            T => {
              const s = yerde(T);
              s.call('shake', [T.f(1)]);
              let n = 0;
              while (sayi(s, 'trauma') > 0 && n < 240) {
                s.step([]);
                n++;
              }
              s.run(0.2, []);
              return n >= 240
                ? 'Travma 4 saniyede sönmedi'
                : n < 20
                  ? 'Travma ' + (n / 60).toFixed(2) + ' saniyede söndü, göz yetişemez'
                  : n > 110
                    ? 'Sönmesi ' + (n / 60).toFixed(1) + ' saniye sürüyor, fazla uzun'
                    : sayi(s, 'trauma') === 0
                      ? true
                      : "Travma 0'ın altına indi";
            },
          ],
          [
            'Hasar, sert inişten daha çok sarsar',
            T => {
              let s = yerde(T);
              s.call('take_damage', [T.v(400, 340)]);
              const a = sayi(s, 'trauma');
              s = yerde(T);
              s.call('landed_hard', []);
              const b = sayi(s, 'trauma');
              return b <= 0
                ? 'landed_hard hiç sarsmıyor'
                : a < b + 0.1
                  ? 'Hasar ' + a.toFixed(2) + ', iniş ' + b.toFixed(2) + '. Hasar belirgin şekilde büyük olsun'
                  : true;
            },
          ],
        ],
      },
      {
        b: 'Ekranı kaydır',
        z: sarsKod(2),
        g: `Sahne [[camera_shake_offset]] adında bir Vector2 okuyor ve ekranı o kadar piksel kaydırıyor. Her karede rastgele bir yöne kaydır. x de y de artı ya da eksi olabilsin.

En fazla kaç piksel kayacağını [[SLIDE]] sabitiyle seç, 8 ile 30 arasında olsun. Gücü, trauma'nın **karesi** belirlesin.`,
        i: [
          '[[randf_range(-1.0, 1.0)]] sana -1 ile 1 arasında rastgele bir sayı verir. x ve y için ayrı ayrı çağır.',
          'Karesini almak için [[trauma * trauma]] yeter.',
          '[[camera_shake_offset = Vector2(x, y) * SLIDE * trauma * trauma]]. Buradaki [[x]] ve [[y]] senin rastgele sayıların.',
        ],
        t: [
          [
            'Travma 1 iken ekran her yöne kayar, 0 iken durur',
            T => {
              const a = enKayma(T, 1),
                s = enKayma(T, 0);
              return s.x + s.y > 0.001
                ? 'Travma 0 iken ekran hâlâ kayıyor'
                : a.x < 4 || a.y < 4
                  ? 'En büyük kayma (' + a.x.toFixed(0) + ', ' + a.y.toFixed(0) + ') px; iki eksende de hissedilmeli'
                  : Math.max(a.x, a.y) > 40
                    ? 'Ekran ' + Math.max(a.x, a.y).toFixed(0) + ' px kayıyor, oyuncu karakterini kaybeder'
                    : Math.min(a.eksi, a.arti) < 30
                      ? 'Kayma hep aynı yöne; rastgele sayı eksi de olabilmeli'
                      : true;
            },
          ],
          [
            'Yarım trauma dörtte bir sarsar',
            T => {
              const o = enKayma(T, 0.5).x / enKayma(T, 1).x;
              return o > 0.15 && o < 0.34
                ? true
                : 'Travma 0.5 iken kayma tam gücün ' + o.toFixed(2) + ' katı; karesiyle 0.25 olmalı';
            },
          ],
        ],
      },
      {
        b: 'Kapatma ayarı',
        z: sarsKod(3),
        g: `[[var shake_setting = 1.0]] ekle. Oyuncu bunu ayarlardan 0 ile 1 arasında seçecek. 0 iken ekran hiç sallanmasın, 0.5 iken yarısı kadar sallansın.

Trauma yine aynı şekilde artıp azalsın. Sadece ekranın kayması değişsin.`,
        i: [
          '[[if]] yazmana gerek yok, bir çarpma yeter.',
          'Çarpmayı [[shake]] içinde yaparsan trauma da değişir. Ekranı kaydırdığın satırda yap.',
          '[[var power = trauma * trauma * shake_setting]] yaz ve kaymayı [[power]] ile çarp.',
        ],
        t: [
          [
            '0 iken ekran kıpırdamaz ama trauma sayılır',
            T => {
              const a = enKayma(T, 1, 0);
              if (a.x + a.y > 0.001) return 'Ayar 0 iken ekran hâlâ kayıyor';
              const s = yerde(T);
              s.set('shake_setting', T.f(0));
              s.call('shake', [T.f(0.8)]);
              return sayi(s, 'trauma') > 0.7 ? true : 'Ayar 0 iken trauma da artmadı; onu ellememelisin';
            },
          ],
          [
            '0.5 iken yarısı kadar kayar',
            T => {
              const o = enKayma(T, 1, 0.5).x / enKayma(T, 1, 1).x;
              return o > 0.42 && o < 0.58 ? true : 'Ayar 0.5 iken kayma ' + o.toFixed(2) + ' katı; 0.5 olmalı';
            },
          ],
        ],
      },
    ],
    ne: 'Biriken, sönen ve karesiyle çalışan bir sarsıntı yazdın. Oyuncu isterse kısabiliyor, isterse kapatabiliyor.',
    oyun: 'Uzaktaki patlama daha az sallasın istersen [[shake(1.0 - distance / 400.0)]] yaz.',
    vis: {
      kiyas: true,
      olcer: [{ ad: 'travma' }],
      ayar: [
        { ad: 'SLIDE', etiket: 'En büyük kayma', min: 0, max: 40, adim: 1, birim: 'px' },
        { ad: 'FADE', etiket: 'Sönme hızı', min: 0.5, max: 4, adim: 0.1 },
        { ad: 'shake_setting', etiket: 'Oyuncunun ayarı', min: 0, max: 1, adim: 0.1 },
      ],
      level: LV(34, 15, a => {
        a.s(2, 13, 'P');
        a.h(6, 8, 13, '^');
        a.h(11, 13, 10, '=');
        a.h(15, 17, 7, '=');
        a.h(19, 22, 4, '=');
        a.h(26, 28, 13, '^');
      }),
    },
    q: {
      c: [
        [
          R('var trauma = 0.5\nprint(trauma * trauma)'),
          ['0.25', '0.5', '1.0'],
          'Yarım trauma ekranı dörtte bir sallar. Küçük darbeler bu yüzden rahatsız etmez.',
        ],
        [
          R('var trauma = 0.5\nfor i in 3:\n\ttrauma = max(trauma - 0.25, 0.0)\nprint(trauma)'),
          ['0.0', '-0.25', '0.25'],
          'İki turda 0 olur, max üçüncü turda eksiye inmesine izin vermez.',
        ],
        [
          R('var trauma = 0.0\nfor blow in [0.5, 0.25, 0.5]:\n\ttrauma = min(trauma + blow, 1.0)\nprint(trauma)'),
          ['1.0', '1.25', '0.5'],
          "Toplam 1.25 ederdi, min onu 1'de tutar.",
        ],
      ],
      h: [
        [
          'var trauma = 0.0\n\nfunc shake(amount):\n\ttrauma += amount\n\nfunc _ready():\n\tfor i in 5:\n\t\tshake(0.5)\n\tprint(trauma)',
          4,
          '\ttrauma = min(trauma + amount, 1.0)',
          '1.0',
          'Sınır olmazsa beş patlama travmayı 2.5 yapar, kareyle birlikte ekran 6 kat sallanır.',
        ],
        [
          'func power(trauma):\n\treturn trauma * 2\n\nfunc _ready():\n\tprint(power(0.5))',
          2,
          '\treturn trauma * trauma',
          '0.25',
          'İki katı ile karesi karışmış. Karesi küçük değerleri daha da küçültür.',
        ],
        [
          'func fade(trauma, delta):\n\treturn min(trauma - 2.0 * delta, 0.0)\n\nfunc _ready():\n\tprints(fade(1.0, 0.25), fade(0.1, 0.25))',
          2,
          '\treturn max(trauma - 2.0 * delta, 0.0)',
          '0.5 0.0',
          "0'ın altına inmesin diyorsan max gerekir. min ile trauma hemen kaybolur.",
        ],
      ],
      k: [
        [
          '[[func power(trauma: float, slide: float, setting: float) -> float]]: travmanın karesi × en büyük kayma × oyuncunun ayarı.',
          'func power(trauma: float, slide: float, setting: float) -> float:\n\treturn 0.0',
          'func power(trauma: float, slide: float, setting: float) -> float:\n\treturn trauma * trauma * slide * setting',
          [
            ['power(0.5, 20.0, 1.0)', '5.0'],
            ['power(1.0, 20.0, 0.5)', '10.0'],
            ['power(1.0, 20.0, 0.0)', '0.0'],
          ],
        ],
        [
          '[[func explosion(distance: float) -> float]]: yanı başındaysa 1, 400 piksel ve ötesinde 0, arası düz azalan trauma.',
          'func explosion(distance: float) -> float:\n\treturn 1.0',
          'func explosion(distance: float) -> float:\n\treturn clampf(1.0 - distance / 400.0, 0.0, 1.0)',
          [
            ['explosion(0.0)', '1.0'],
            ['explosion(100.0)', '0.75'],
            ['explosion(900.0)', '0.0'],
          ],
        ],
        [
          "[[func accumulate(hits: Array) -> float]]: darbeleri sırayla topla, trauma hiçbir an 1'i geçmesin.",
          'func accumulate(hits: Array) -> float:\n\treturn 0.0',
          'func accumulate(hits: Array) -> float:\n\tvar t = 0.0\n\tfor d in hits:\n\t\tt = min(t + d, 1.0)\n\treturn t',
          [
            ['accumulate([0.2, 0.3])', '0.5'],
            ['accumulate([0.7, 0.7, 0.7])', '1.0'],
            ['accumulate([])', '0.0'],
          ],
        ],
      ],
    },
  });

  /* ================= 6) EFEKT BÜTÇESİ ================= */
  const butKod = n =>
    K([
      'extends CharacterBody2D',
      '',
      ...SABIT,
      n >= 3 ? 'const BUDGET = 1.0' : null,
      n >= 3 ? 'const RELOAD_TIME = 1.0' : null,
      n >= 4 ? 'const REASON = "İnişte sarsıntıyı kaldırdım, çünkü çok sık oluyor"' : null,
      '',
      '# geçen derslerden: sahne bunları okuyor',
      'var stretch = Vector2(1, 1)',
      'var freeze_left = 0.0',
      'var flash_left = 0.0',
      'var trauma = 0.0',
      'var camera_shake_offset = Vector2(0, 0)',
      'var score = 0',
      n >= 3 ? 'var budget = BUDGET' : null,
      ...(n >= 1
        ? [
            '',
            'func effect(power: float):',
            ...(n >= 3 ? ['\tpower = min(power, budget)', '\tbudget -= power'] : []),
            '\tvar width = 1.0 + power * 0.5',
            '\tstretch = Vector2(width, 1.0 / width)',
            '\tif power > 0.2:',
            '\t\ttrauma = min(trauma + power * 0.7, 1.0)',
            '\tif power > 0.4:',
            '\t\tfreeze_left = power * 0.1',
            '\t\tflash_left = 0.12',
          ]
        : []),
      '',
      '# --- olaylar: sahne çağırır ---',
      'func coin_collected():',
      '\tscore += 1',
      n >= 2 ? '\teffect(0.1)' : null,
      '',
      'func bullet_hit():',
      n >= 2 ? '\teffect(0.35)' : '\tpass',
      '',
      'func target_broken():',
      '\tscore += 5',
      n >= 2 ? '\teffect(0.9)' : null,
      '',
      'func landed(speed: float):',
      n >= 4 ? '\teffect(min(speed / 5000.0, 0.2))' : n >= 2 ? '\teffect(min(speed / 3000.0, 0.35))' : '\tpass',
      '',
      '# --- buradan sonrası hazır ---',
      ...DEG,
      '',
      'func _physics_process(delta):',
      '\tif Input.is_action_just_pressed("jump"):',
      '\t\tbuffer = BUFFER',
      '\ttrauma = max(trauma - 1.5 * delta, 0.0)',
      '\tvar x = randf_range(-1.0, 1.0)',
      '\tvar y = randf_range(-1.0, 1.0)',
      '\tcamera_shake_offset = Vector2(x, y) * 18.0 * trauma * trauma',
      n >= 3 ? '\tbudget = min(budget + RELOAD_TIME * delta, BUDGET)' : null,
      '\tif freeze_left > 0:',
      '\t\tfreeze_left -= delta',
      '\t\treturn',
      '\tflash_left -= delta',
      '\tbuffer -= delta',
      '\tstretch = stretch.lerp(Vector2.ONE, 1.0 - exp(-12.0 * delta))',
      '\tvar was_on_floor = is_on_floor()',
      '\tvar fall_speed = velocity.y',
      '\tmovement(delta)',
      '\tif is_on_floor() and not was_on_floor:',
      '\t\tlanded(fall_speed)',
      '\tmove_bullets(delta)',
      '',
      ...HAREKET,
      ...ZIPT,
      '\tmove_and_slide()',
      '',
      ...MERMI,
      '',
    ]);
  const etki = (T, f) => {
    const s = yerde(T);
    s.run(0.6, []);
    s.set('trauma', T.f(0));
    s.set('freeze_left', T.f(0));
    s.set('stretch', T.v(1, 1));
    f(s);
    const o = v2(s, 'stretch');
    return { travma: sayi(s, 'trauma'), donma: sayi(s, 'freeze_left'), esneme: Math.abs(o.x - 1) + Math.abs(o.y - 1) };
  };
  const boy = e => e.travma + e.donma * 5 + e.esneme;
  HIS('butce', 'Efekt bütçesi', {
    k: `**Efekt bütçesi**, efektlerin aynı anda ne kadar güçlü olabileceğini sınırlar. Elinde dört efekt var: esneme, donma, parlama ve sarsıntı. Hepsini her olaya koyarsan oyuncu hangisinin önemli olduğunu anlamaz.

Bütçeyi para gibi harcarsın:

- Para almak gibi sık olaylar az harcar.
- Hedefi kırmak gibi önemli olaylar çok harcar.
- Bütçe azaldıkça efektler küçülür. Zamanla yeniden dolar.

Efektlerin hepsini tek bir [[effect(power)]] fonksiyonuna koyacaksın. Olaylar sadece ne kadar önemli olduklarını söyleyecek, hangi efektlerin çıkacağını bu fonksiyon seçecek.

Kod uzun görünebilir ama alt yarısı önceki derslerin aynısı. Sen üst kısımda çalışacaksın.`,
    d: [
      `**Bir efekti ne zaman çıkarırsın?** Şunları sor:

- Bu olay dakikada kaç kez oluyor? 10'dan fazlaysa efekt çok küçük olsun.
- Efekti kapatınca oyuncu bir **bilgi** kaybediyor mu? Kaybetmiyorsa çıkar ve bir süre öyle oyna.
- Aynı anda üç şey mi oluyor? En önemlisi kalsın.
- Efekt oyuncuyu bekletiyor mu? Her vuruşta donarsa sıkar.
- Beş dakika oynayınca hâlâ hoşuna gidiyor mu?

Vlambeer'den Jan Willem Nijman, "The Art of Screenshake" konuşmasında sıradan bir oyuna efektleri tek tek ekliyor. İzlerken hangisini çıkaracağını düşün.

**Bütçe erken bitmesin.** Sıradan vuruşlar bütçeyi bitirirse hedef kırılınca efekt çıkmaz. Hedefi kırarken bütçe çubuğuna bak. Boşsa isabet daha az harcasın ya da bütçe daha hızlı dolsun.

Doğru değeri bulmak için efekti iki katına çıkarıp bak, sonra yarıya indir. Çoğu zaman ilk yazdığın sayı fazla gelir.`,
      'func _ready():\n\tvar budget = 1.0\n\tfor requested in [0.5, 0.5, 0.5]:\n\t\tvar power = min(requested, budget)\n\t\tbudget -= power\n\t\tprints("requested", requested, "given", power)',
      'requested 0.5 given 0.5\nrequested 0.5 given 0.5\nrequested 0.5 given 0.0',
    ],
    b: butKod(0),
    adim: [
      {
        b: 'Tek kapı: effect(power)',
        z: butKod(1),
        g: `[[func effect(power: float)]] yaz. [[power]] 0 ile 1 arasında gelecek. Büyüdükçe daha çok efekt çıksın:

- Her zaman: [[stretch]] biraz ezilsin.
- Orta güçte: [[trauma]] da artsın, 1'i geçmesin.
- Büyük güçte: [[freeze_left]] ve [[flash_left]] da dolsun.

Sınırları ve miktarları sen seç. [[effect(0.1)]] oyunu dondurmasın, [[effect(1.0)]] dondursun.`,
        i: [
          'Miktarları [[power]] ile çarp, güç arttıkça hepsi büyüsün. Sınırlar için iki ayrı [[if]] yaz.',
          'Ezilme için [[var width = 1.0 + power * 0.5]] ve [[Vector2(width, 1.0 / width)]]. Donma 0.1 saniyeyi geçmesin.',
          '[[if power > 0.2:]] altına [[trauma = min(trauma + power * 0.7, 1.0)]]. [[if power > 0.4:]] altına [[freeze_left = power * 0.1]] ve [[flash_left = 0.12]].',
        ],
        t: [
          [
            'Küçük güç sadece küçük efekt verir',
            T => {
              const a = etki(T, s => s.call('effect', [T.f(0.1)]));
              return a.esneme < 0.01
                ? 'effect(0.1) hiç görünmüyor; stretch biraz değişmeli'
                : a.donma > 0
                  ? 'effect(0.1) oyunu dondurmamalı'
                  : a.travma > 0.2
                    ? 'effect(0.1) travmayı ' + a.travma.toFixed(2) + ' yaptı, çok fazla'
                    : true;
            },
          ],
          [
            'Vuruşta eziliyor, uzamıyor',
            T => {
              const s = yerde(T);
              s.run(0.6, []);
              s.set('stretch', T.v(1, 1));
              s.call('effect', [T.f(0.5)]);
              const o = v2(s, 'stretch');
              return o.x > 1 && o.y <= 1.001
                ? true
                : 'effect(0.5) sonrası stretch ' +
                    GD.gstr(s.get('stretch')) +
                    ". Ezilince genişlik 1'den büyük, boy 1'den küçük olur.";
            },
          ],
          [
            'Büyük güç hepsini birden çalıştırır',
            T => {
              const a = etki(T, s => s.call('effect', [T.f(0.1)])),
                b = etki(T, s => {
                  s.call('effect', [T.f(1)]);
                  if (sayi(s, 'flash_left') <= 0) throw new GD.GDError('effect(1.0) parlama da vermeli');
                });
              return b.donma <= 0.015
                ? 'effect(1.0) kısa bir donma vermeli'
                : b.donma > 0.2
                  ? 'Donma ' + b.donma.toFixed(2) + " sn; 0.2'nin altında kalsın"
                  : b.travma < 0.3
                    ? 'effect(1.0) ekranı belirgin sarsmalı'
                    : b.esneme <= a.esneme
                      ? 'Güç artınca esneme de artmalı'
                      : true;
            },
          ],
          [
            "Travma 1'i geçmez",
            T => {
              const a = etki(T, s => {
                for (let i = 0; i < 6; i++) s.call('effect', [T.f(1)]);
              });
              return a.travma <= 1.0001 ? true : 'Travma ' + a.travma.toFixed(1) + ' oldu';
            },
          ],
        ],
      },
      {
        b: 'Olaylara değer biç',
        z: butKod(2),
        g: `Dört olay var: [[coin_collected]], [[bullet_hit]], [[target_broken]] ve [[landed(speed)]]. Her birinden [[effect]]'i çağır, gücünü sen seç.

- Para en hafif, isabet orta, hedefin kırılması en güçlü olsun.
- İniş, hız arttıkça güçlensin ama oyunu hiç dondurmasın.`,
        i: [
          'Mesela para 0.1, isabet 0.35, kırılma 0.9 olsun. Sonra oynayıp düzelt.',
          'İnişte [[speed]] 600, 800 gibi büyük gelir. Bir sayıya böl ve [[min]] ile sınırla, 0 ile 0.4 arasında kalsın.',
          '[[effect(min(speed / 3000.0, 0.35))]]',
        ],
        t: [
          [
            'Para < isabet < kırılma',
            T => {
              const p = etki(T, s => s.call('coin_collected', [])),
                m = etki(T, s => s.call('bullet_hit', [])),
                h = etki(T, s => s.call('target_broken', []));
              return boy(p) < 0.01
                ? 'Para toplayınca hiçbir şey olmuyor'
                : p.donma > 0
                  ? 'Para oyunu dondurmasın; saniyede üç tane toplanabiliyor'
                  : boy(m) <= boy(p) * 1.2
                    ? 'İsabet, paradan belirgin şekilde güçlü olmalı'
                    : boy(h) <= boy(m) * 1.2
                      ? 'Hedefin kırılması, sıradan isabetten belirgin şekilde güçlü olmalı'
                      : h.donma <= 0
                        ? 'Hedef kırılınca kısa bir donma da olsun'
                        : true;
            },
          ],
          [
            'İniş hıza göre artar, dondurmaz',
            T => {
              const a = etki(T, s => s.call('landed', [T.f(200)])),
                b = etki(T, s => s.call('landed', [T.f(800)])),
                c = etki(T, s => s.call('landed', [T.f(3000)]));
              return b.donma > 0 || c.donma > 0
                ? 'İniş oyunu dondurmamalı; oyuncu koşmaya devam etmek ister'
                : boy(b) <= boy(a)
                  ? 'Hızlı iniş yavaştan daha güçlü olmalı'
                  : true;
            },
          ],
        ],
      },
      {
        b: 'Bütçeyi koy',
        z: butKod(3),
        g: `Art arda on vuruş gelirse efektler üst üste binmesin. [[budget]] adında bir değişken ekle:

- En fazla 1.0 olsun, her saniye biraz dolsun.
- [[effect]] çağrılınca güç, kalan bütçeyi **geçemesin**. Harcanan kısım bütçeden düşsün.

Boş bütçe en geç 3 saniyede dolsun.`,
        i: [
          "[[effect]]'in en başına iki satır yeter: gücü sınırla, bütçeden düş.",
          '[[power = min(power, budget)]] ve [[budget -= power]]. Bütçeyi dolduran satır [[_physics_process]] içinde, donma şartından önce dursun.',
          '[[budget = min(budget + RELOAD_TIME * delta, BUDGET)]]. [[RELOAD_TIME = 1.0]] dersen bir saniyede dolar.',
        ],
        t: [
          [
            'Peş peşe vuruşta efekt kısılır',
            T => {
              const s = yerde(T);
              s.run(0.6, []);
              const vur = () => {
                s.set('trauma', T.f(0));
                s.set('freeze_left', T.f(0));
                s.set('stretch', T.v(1, 1));
                s.call('effect', [T.f(0.6)]);
                const o = v2(s, 'stretch');
                return sayi(s, 'trauma') + Math.abs(o.x - 1);
              };
              const ilk = vur();
              let son = 0;
              for (let i = 0; i < 8; i++) son = vur();
              return ilk < 0.05
                ? 'Bütçe doluyken effect(0.6) hissedilmeli'
                : son < ilk * 0.35
                  ? true
                  : '9. vuruş ilkinin ' + (son / ilk).toFixed(2) + ' katı; bütçe bitmiş olmalıydı';
            },
          ],
          [
            'Bütçe bir anda dolmuyor',
            T => {
              const s = yerde(T);
              s.run(0.6, []);
              const vur = () => {
                s.set('trauma', T.f(0));
                s.set('freeze_left', T.f(0));
                s.call('effect', [T.f(0.6)]);
                return sayi(s, 'trauma');
              };
              const ilk = vur();
              for (let i = 0; i < 8; i++) vur();
              s.set('freeze_left', T.f(0));
              s.run(0.1, []);
              return vur() < ilk * 0.6
                ? true
                : 'Bütçeyi bitirdim, 0,1 saniye sonra efekt yine tam güçteydi. Yavaş yavaş dolsun.';
            },
          ],
          [
            'Bütçe zamanla dolar, taşmaz',
            T => {
              const s = yerde(T);
              s.run(0.6, []);
              const vur = () => {
                s.set('trauma', T.f(0));
                s.call('effect', [T.f(0.6)]);
                return sayi(s, 'trauma');
              };
              const ilk = vur();
              for (let i = 0; i < 8; i++) vur();
              s.run(3, []);
              const son = vur();
              for (let i = 0; i < 3; i++) vur();
              s.run(20, []);
              let k = 0;
              for (let i = 0; i < 12; i++) k = vur();
              return son < ilk * 0.8
                ? '3 saniye sonra bütçe hâlâ dolmadı'
                : k > ilk * 0.35
                  ? '20 saniye bekleyince bütçe birikip taşıyor; üst sınır koy'
                  : true;
            },
          ],
        ],
      },
      {
        b: 'Bir şeyi çıkar',
        z: butKod(4),
        g: `Bu adımın tek bir doğru cevabı yok. İki dakika oyna, sonra şunlara bak:

- En sık hangi efekti gördün? Seni yordu mu?
- Birini kapatırsan oyuncu bir **bilgi** kaybeder mi?
- Oyunu en çok hangisi bekletiyor?

Para, isabet ve iniş çok sık oluyor. Bu üç olaydan **en az ikisi** ekranı sallamasın ve oyunu dondurmasın. Hangileri olacağını sen seç. Hedefin kırılması yine en güçlüsü olsun.

Ne yaptığını ve **nedenini** [[const REASON = "..."]] satırına bir cümleyle yaz. Aylar sonra koda bakınca nedenini hatırlarsın.`,
        i: [
          'Karar veremediysen paradan başla, en sık olan o.',
          'Cümlende iki şey olsun: neyi değiştirdin, neden? Mesela "Parada sarsıntı yok, çünkü çok sık oluyor".',
          '[[const REASON = "İnişi 0.35\'ten 0.2\'ye indirdim, koşarken yoruyordu"]]',
        ],
        t: [
          [
            'Sık olayların en az ikisi sakin',
            T => {
              const o = [
                ['Para', s => s.call('coin_collected', [])],
                ['İsabet', s => s.call('bullet_hit', [])],
                ['İniş', s => s.call('landed', [T.f(800)])],
              ]
                .map(([a, f]) => [a, etki(T, f)])
                .filter(([, e]) => e.travma > 0.05 || e.donma > 0)
                .map(x => x[0]);
              return o.length < 2 ? true : o.join(' ve ') + ' ekranı hâlâ sallıyor ya da donduruyor. Birini daha kıs.';
            },
          ],
          [
            'Hedefin kırılması yine en güçlü',
            T => {
              const h = etki(T, s => s.call('target_broken', [])),
                d = Math.max(
                  ...[
                    s => s.call('coin_collected', []),
                    s => s.call('bullet_hit', []),
                    s => s.call('landed', [T.f(800)]),
                  ].map(f => boy(etki(T, f))),
                );
              return h.donma > 0 && boy(h) > d * 1.2
                ? true
                : 'Hedef kırılınca çıkan efekt öbürlerinden belirgin şekilde güçlü olmalı.';
            },
          ],
          [
            'REASON ne yaptığını ve nedenini anlatıyor',
            T => {
              const s = yerde(T);
              if (!s.has('REASON')) return 'const REASON = "..." satırını ekle';
              const k = String(GD.gstr(s.get('REASON'))).trim();
              return k.length < 20 || k.split(/\s+/).length < 4
                ? 'Biraz daha açık yaz: ne değişti ve neden?'
                : /para|coin|isabet|vuru|mermi|bullet|iniş|inin|landed|hedef|target|kırıl|sars|salla|shake|trauma|don|freeze|efekt|effect|ekran/.test(
                      k.toLocaleLowerCase('tr'),
                    )
                  ? true
                  : 'Hangi efekti kıstığını da yaz: para, isabet ya da iniş.';
            },
          ],
        ],
      },
    ],
    ne: 'Efektleri tek bir fonksiyona bağladın, olaylara önemine göre güç verdin ve hepsini bir bütçeyle sınırladın. Bir tanesini de bilerek kıstın.',
    oyun: 'Oyununa sandık ya da boss eklersen ona da bir güç seçersin, gerisini [[effect]] yapar.',
    vis: {
      buttons: ['ui_left', 'ui_right', 'jump', 'attack'],
      kiyas: true,
      hedefCan: 3,
      yenile: 3,
      olcer: [{ ad: 'travma' }, { ad: 'butce', etiket: 'bütçe' }],
      ayar: [
        { ad: 'BUDGET', etiket: 'Dolu bütçe', min: 0, max: 3, adim: 0.1 },
        { ad: 'RELOAD_TIME', etiket: 'Dolma hızı', min: 0, max: 3, adim: 0.1 },
      ],
      level: LV(38, 14, a => {
        a.s(2, 12, 'P');
        a.s(8, 12, 'T');
        [11, 12, 13, 14].forEach(x => a.s(x, 12, 'C'));
        a.h(12, 14, 9, '=');
        a.h(17, 19, 6, '=');
        a.s(18, 5, 'C');
        a.s(21, 12, 'T');
        a.s(24, 12, 'T');
        a.r(28, 10, 30, 12, '#');
        a.s(29, 9, 'C');
        a.s(35, 12, 'T');
      }),
    },
    q: {
      c: [
        [
          R(
            'var budget = 1.0\nfor requested in [0.5, 0.75]:\n\tvar power = min(requested, budget)\n\tbudget -= power\n\tprint(power)',
          ),
          ['0.5\n0.5', '0.5\n0.75', '0.5\n0.25'],
          'İlk istek 0.5 harcar. İkinciye 0.5 kalmıştır, 0.75 istese de o kadarını alır.',
        ],
        [
          'func effect(power):\n\tvar list = ["squish"]\n\tif power > 0.2:\n\t\tlist.append("sarsıntı")\n\tif power > 0.4:\n\t\tlist.append("freeze_left")\n\treturn list.size()\n\nfunc _ready():\n\tprints(effect(0.1), effect(0.3), effect(0.9))',
          ['1 2 3', '0 1 2', '1 2 2'],
          "Ayrı if'ler birikir: güç arttıkça eskilerin üstüne yenisi eklenir.",
        ],
        [
          R('var budget = 0.5\nfor frame in 10:\n\tbudget = min(budget + 0.25, 1.0)\nprint(budget)'),
          ['1.0', '3.0', '0.75'],
          'İki karede dolar, min sonrasında taşmasını engeller.',
        ],
      ],
      h: [
        [
          'var budget = 1.0\n\nfunc request(power):\n\tpower = min(power, budget)\n\tbudget - power\n\treturn power\n\nfunc _ready():\n\tprints(request(0.75), request(0.75))',
          5,
          '\tbudget -= power',
          '0.75 0.25',
          'Harcanan güç bütçeden düşülmezse bütçe hiç bitmez, bütün efektler tam güçte oynar.',
        ],
        [
          'func power(speed):\n\treturn max(speed / 1000.0, 0.5)\n\nfunc _ready():\n\tprints(power(250.0), power(4000.0))',
          2,
          '\treturn min(speed / 1000.0, 0.5)',
          '0.25 0.5',
          'En fazla 0.5 olsun diyorsan min gerekir. max ile en hafif iniş bile 0.5 alır.',
        ],
        [
          'func level(power):\n\tif power > 0.2:\n\t\treturn "orta"\n\tif power > 0.6:\n\t\treturn "büyük"\n\treturn "küçük"\n\nfunc _ready():\n\tprints(level(0.1), level(0.9))',
          2,
          '\tif power > 0.2 and power <= 0.6:',
          'küçük büyük',
          "0.9 da 0.2'den büyük, o yüzden ilk şartta takılıyordu. Dar olanı başa almak da olurdu.",
        ],
      ],
      k: [
        [
          '[[func given(requests: Array, budget: float) -> Array]]: her istek sırayla kalan bütçeden alsın, bütçe bitince 0.0 alsın. Verilen güçleri döndür.',
          'func given(requests: Array, budget: float) -> Array:\n\treturn requests',
          'func given(requests: Array, budget: float) -> Array:\n\tvar result = []\n\tfor requested in requests:\n\t\tvar power = min(requested, budget)\n\t\tbudget -= power\n\t\tresult.append(power)\n\treturn result',
          [
            ['given([0.5, 0.75, 0.5], 1.0)', '[0.5, 0.5, 0.0]'],
            ['given([0.25], 1.0)', '[0.25]'],
            ['given([], 1.0)', '[]'],
          ],
        ],
        [
          '[[func most_important(events: Dictionary) -> String]]: olay adı ve gücü veriliyor. Aynı karede sadece en güçlüsü oynasın: adını döndür. Boşsa [[""]].',
          'func most_important(events: Dictionary) -> String:\n\treturn ""',
          'func most_important(events: Dictionary) -> String:\n\tvar name = ""\n\tvar width = 0.0\n\tfor o in events:\n\t\tif events[o] > width:\n\t\t\twidth = events[o]\n\t\t\tname = o\n\treturn name',
          [
            ['most_important({"coins": 0.1, "broken": 0.9, "landing": 0.3})', '"broken"'],
            ['most_important({})', '""'],
            ['most_important({"landing": 0.3})', '"landing"'],
          ],
        ],
        [
          '[[func repeat_power(power: float, index_of: int) -> float]]: aynı efekt üst üste oynadıkça zayıflasın. 1. tam güç, 2. yarısı, 3. üçte biri.',
          'func repeat_power(power: float, index_of: int) -> float:\n\treturn power',
          'func repeat_power(power: float, index_of: int) -> float:\n\treturn power / index_of',
          [
            ['repeat_power(0.6, 1)', '0.6'],
            ['repeat_power(0.6, 2)', '0.3'],
            ['repeat_power(0.9, 3)', '0.3'],
          ],
        ],
      ],
    },
  });

  /* ---------- kayıt ---------- */
  const C = root.CHAPTERS;
  if (!C.find(c => c.id === 'h')) {
    const i = Math.max(...['m', 'd'].map(x => C.findIndex(c => c.id === x)));
    C.splice(i + 1, 0, {
      id: 'h',
      title: 'Game feel',
      desc: 'Zıplama hissi, squash and stretch, hit stop ve screen shake.',
    });
  }
  const sira = l => C.findIndex(c => c.id === l.ch),
    hs = C.findIndex(c => c.id === 'h');
  let yer = root.LESSONS.findIndex(l => sira(l) > hs || (l.ch === 'h' && l.boss));
  if (yer < 0) yer = root.LESSONS.length;
  root.LESSONS.splice(yer, 0, ...dersler);
  root.sabitYaz = sabitYaz;
  root.HISLER = dersler.map(l => l.id);
})(typeof window !== 'undefined' ? window : globalThis);
