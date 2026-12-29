/* mechanics.js — Oyun mekanikleri (çok adımlı) ve Final bölümü. foundations.js'ten sonra yüklenir. */
(function (root) {
  'use strict';

  /* ---------- seviye kurucu: kenarları duvar olan dikdörtgen ---------- */
  function LV(w, h, f) {
    const g = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => (y === 0 || y === h - 1 || x === 0 || x === w - 1 ? '#' : '.')),
    );
    const a = {
      s: (x, y, c) => {
        g[y][x] = c;
      },
      h: (x1, x2, y, c) => {
        for (let x = x1; x <= x2; x++) g[y][x] = c;
      },
      v: (x, y1, y2, c) => {
        for (let y = y1; y <= y2; y++) g[y][x] = c;
      },
      r: (x1, y1, x2, y2, c) => {
        for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) g[y][x] = c;
      },
    };
    if (f) f(a);
    return g.map(r => r.join(''));
  }
  const J = a => a.filter(l => l !== null).join('\n');

  /* ---------- test seviyeleri ---------- */
  const TL = {
    flat: LV(24, 12), // zemin üstü: y = 336
    ledge: LV(24, 12, a => a.h(1, 6, 8, '#')), // çıkıntı üstü y = 240, sağ kenar x = 224
    wall: LV(20, 14), // sağ iç duvar x = 608, zemin üstü y = 400
  };
  const FY = 336;

  /* ---------- ortak test yardımcıları ---------- */
  const H = {
    floor(T, x) {
      const s = T.sim({ level: TL.flat, x: x || 400, y: FY });
      s.run(0.1, []);
      return s;
    },
    walk(T, hiz) {
      const s = H.floor(T);
      s.run(0.5, ['ui_right']);
      if (Math.abs(s.body.vel.x - hiz) > 1)
        return 'Sağa basılıyken velocity.x ' + hiz + ' olmalı; şu an ' + s.body.vel.x.toFixed(1);
      s.run(0.6, []);
      if (Math.abs(s.body.vel.x) > 0.5)
        return 'Tuş bırakılınca karakter durmalı; velocity.x = ' + s.body.vel.x.toFixed(1);
      s.run(0.5, ['ui_left']);
      if (Math.abs(s.body.vel.x + hiz) > 1) return 'Sola basılıyken velocity.x -' + hiz + ' olmalı';
      return true;
    },
    fall(T) {
      const s = T.sim({ level: TL.flat, x: 400, y: 80 });
      s.run(1.5, []);
      if (!s.body.floor) return 'Havadan bırakılan karakter 1,5 saniye içinde yere inmeli (yerçekimi)';
      if (Math.abs(s.body.pos.y - FY) > 1) return 'Karakter zeminde durmalı';
      return true;
    },
    jump(T, zip, g) {
      const s = H.floor(T);
      s.step(['jump']);
      if (s.body.vel.y > zip + 40)
        return '"jump" basılınca velocity.y yaklaşık ' + zip + ' olmalı; şu an ' + s.body.vel.y.toFixed(0);
      let miny = 1e9;
      s.run(1.2, ['jump'], x => {
        miny = Math.min(miny, x.body.pos.y);
      });
      const h = FY - miny,
        exp = (zip * zip) / (2 * g);
      if (h < exp * 0.8 || h > exp * 1.2)
        return 'Zıplama yüksekliği ' + h.toFixed(0) + ' px; yaklaşık ' + exp.toFixed(0) + ' px bekleniyordu';
      if (!s.body.floor) return 'Zıpladıktan sonra yere geri inmeli';
      return true;
    },
    noDouble(T) {
      const s = H.floor(T);
      s.step(['jump']);
      s.run(0.2, ['jump']);
      s.step([]);
      if (s.body.floor) return 'Test için havada olmalıydı';
      const vb = s.body.vel.y;
      s.step(['jump']);
      if (s.body.vel.y < vb - 200) return 'Havadayken tekrar zıplanmamalı (çift zıplama olmamalı)';
      return true;
    },
    peakHeight(T, holdFrames) {
      const s = H.floor(T);
      let miny = 1e9;
      for (let i = 0; i < 80; i++) {
        s.step(i < holdFrames ? ['jump'] : []);
        miny = Math.min(miny, s.body.pos.y);
      }
      return FY - miny;
    },
    leaveLedge(T) {
      const s = T.sim({ level: TL.ledge, x: 176, y: 240 });
      s.run(0.1, []);
      let n = 0;
      while (s.body.floor && n++ < 120) s.step(['ui_right']);
      return s;
    },
    coyoteTek(T) {
      const s = T.sim({
        level: [
          '####################',
          ...Array(12).fill('#..................#'),
          '#..P...............#',
          '####################',
        ],
      });
      s.run(0.4, []);
      s.run(1 / 60, ['jump']);
      const v = s.body.vel.y;
      s.run(1 / 60, []);
      s.run(1 / 60, ['jump']);
      return s.body.vel.y <= v + 5
        ? 'Zıpladıktan hemen sonra bir daha basınca havada yeniden zıpladı. Zıpladığın an coyote süresini bitir.'
        : true;
    },
    coyote(T) {
      let s = H.leaveLedge(T);
      if (s.body.floor) return 'Karakter çıkıntıdan yürüyerek düşemedi';
      s.run(3 / 60, ['ui_right']);
      s.step(['ui_right', 'jump']);
      if (s.body.vel.y > -300) return 'Çıkıntıdan düştükten 0,05 sn sonra zıplama hâlâ çalışmalı (coyote time)';
      s = H.leaveLedge(T);
      s.run(0.25, ['ui_right']);
      s.step(['ui_right', 'jump']);
      if (s.body.vel.y < -100) return '0,25 sn sonra coyote süresi bitmiş olmalı; havada zıplanmamalı';
      return true;
    },
    bakis(T) {
      const s = H.floor(T);
      s.run(0.2, ['ui_left']);
      s.run(0.1, []);
      if (GD.num(s.get('facing')) !== -1)
        return 'Sola yürüdükten sonra facing -1 olmalı (tuş bırakılınca da korunmalı)';
      s.run(0.2, ['ui_right']);
      if (GD.num(s.get('facing')) !== 1) return 'Sağa yürürken facing 1 olmalı';
      return true;
    },
    dict(T, o) {
      const d = new T.GD.GDict();
      for (const k in o) d.set(k, o[k]);
      return d;
    },
  };
  const GD = root.GD;

  /* ---------- ortak kod parçaları ---------- */
  const TEMEL = [
    '\tvar direction = Input.get_axis("ui_left", "ui_right")',
    '\tvelocity.x = direction * SPEED',
    '\tif not is_on_floor():',
    '\t\tvelocity.y += GRAVITY * delta',
    '\tif Input.is_action_just_pressed("jump") and is_on_floor():',
    '\t\tvelocity.y = JUMP_VELOCITY',
    '\tmove_and_slide()',
  ];
  const temelGorev = (
    hiz,
    g,
    z,
  ) => `<p>Önce karakteri yürüt ve zıplat . <code>_physics_process(delta)</code> içinde:</p>
<ul><li><code>velocity.x = yön × SPEED</code> (yön: <code>Input.get_axis("ui_left", "ui_right")</code>)</li><li>yerde değilken <code>velocity.y += GRAVITY * delta</code></li><li>yerdeyken <code>"jump"</code> basılınca <code>velocity.y = JUMP_VELOCITY</code></li><li>en sonda <code>move_and_slide()</code></li></ul>
<p>Sabitler: <code>SPEED = ${hiz}</code>, <code>GRAVITY = ${g}</code>, <code>JUMP_VELOCITY = ${z}</code>.</p>`;
  const temelHints = [
    'En üste <code>const SPEED = ...</code> gibi sabitleri yaz; <code>func _physics_process(delta):</code> fonksiyonunu aç.',
    'Yerçekimi sadece havadayken eklenir: <code>if not is_on_floor():</code>. Zıplama sadece yerdeyken: <code>is_action_just_pressed("jump") and is_on_floor()</code>.',
    "Sıra: yön → <code>velocity.x</code> → yerçekimi → zıplama → <code>move_and_slide()</code>. Godot'da y aşağı doğru artar; bu yüzden JUMP_VELOCITY negatiftir.",
  ];
  const temelTests = (hiz, g, z) => [
    { label: 'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur', js: T => H.walk(T, hiz) },
    { label: 'Yerçekimi: havadan bırakılınca yere iner', js: T => H.fall(T) },
    { label: 'Zıplama: yerdeyken "jump" ile zıplar ve geri iner', js: T => H.jump(T, z, g) },
  ];

  /* ================= 1) YÜRÜME ================= */
  function yuruKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 200.0',
      n >= 2 ? 'const ACCELERATION = 1200.0' : null,
      n >= 3 ? 'const FRICTION = 1600.0' : null,
      n >= 4 ? 'const AIR_ACCELERATION = 400.0' : null,
      '',
      'func _physics_process(delta):',
      '\tvar direction = Input.get_axis("ui_left", "ui_right")',
      ...(n === 1 ? ['\tvelocity.x = direction * SPEED'] : []),
      ...(n === 2 ? ['\tvelocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)'] : []),
      ...(n === 3
        ? [
            '\tif direction != 0:',
            '\t\tvelocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)',
            '\telse:',
            '\t\tvelocity.x = move_toward(velocity.x, 0, FRICTION * delta)',
          ]
        : []),
      ...(n === 4
        ? [
            '\tvar acceleration = ACCELERATION',
            '\tvar friction = FRICTION',
            '\tif not is_on_floor():',
            '\t\tacceleration = AIR_ACCELERATION',
            '\t\tfriction = AIR_ACCELERATION',
            '\tif direction != 0:',
            '\t\tvelocity.x = move_toward(velocity.x, direction * SPEED, acceleration * delta)',
            '\telse:',
            '\t\tvelocity.x = move_toward(velocity.x, 0, friction * delta)',
          ]
        : []),
      '\tmove_and_slide()',
    ]);
  }
  const YURU = {
    id: 'yuru',
    ch: 'm',
    title: 'Yürüme: ivme, sürtünme, hava kontrolü',
    konu: "<p><b>İvme</b>, hızın ne kadar çabuk değiştiğidir. İvme yoksa karakter bir anda tam hıza çıkar, tuşu bırakınca da bir anda durur.</p><p>Bu derste yürüyüşe üç ayar ekleyeceksin:</p><ul><li><b>İvme:</b> Hız her karede hedefe biraz yaklaşır.</li><li><b>Sürtünme:</b> Tuşu bırakınca karakter kayarak durur.</li><li><b>Hava kontrolü:</b> Havadayken yön değiştirmek daha zordur.</li></ul><p>Üçü de aynı fonksiyonla yapılır:</p><pre>velocity.x = move_toward(velocity.x, target, ACCELERATION * delta)</pre><p><code>move_toward(a, b, step)</code> a'yı b'ye yaklaştırır, bir seferde en fazla <code>step</code> kadar. Adımı <code>delta</code> ile çarpınca karakter hızlı telefonda da yavaş telefonda da aynı sürede hızlanır.</p><p>Yerçekimi bu derste yok, sadece sağa sola gideceksin.</p>",
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Sabit hızla yürü',
        gorev:
          '<p>Karakteri sabit hızla yürüt.</p><ul><li>Önce <code>const SPEED = 200.0</code> tanımla.</li><li><code>func _physics_process(delta):</code> içinde yönü <code>Input.get_axis("ui_left", "ui_right")</code> ile al. Sonuç -1, 0 ya da 1 olur.</li><li><code>velocity.x = direction * SPEED</code> yaz, sonra <code>move_and_slide()</code> çağır.</li></ul>',
        hints: [
          '<code>const SPEED = 200.0</code> satırı fonksiyonların dışında, en başta girintisiz durur.',
          '<code>_physics_process</code> her karede çalışır. Yönü bir değişkene al: <code>var direction = Input.get_axis(...)</code>.',
          'Önce <code>velocity.x = direction * SPEED</code>, hemen altına <code>move_and_slide()</code>. İkisi de lazım, yoksa karakter kıpırdamaz.',
        ],
        tests: [
          { label: 'Sağa basınca 200 hızla gider, bırakınca durur, sola da gider', js: T => H.walk(T, 200) },
          {
            label: 'Karakter gerçekten yer değiştirir',
            js: T => {
              const s = H.floor(T, 300);
              s.run(0.4, ['ui_right']);
              return s.body.pos.x > 350
                ? true
                : '0,4 sn sağa basınca en az 50 px gitmeli; gitti: ' + (s.body.pos.x - 300).toFixed(0);
            },
          },
        ],
        cozum: yuruKod(1),
      },
      {
        baslik: 'İvme ekle',
        gorev:
          "<p>Karakter hıza yavaş yavaş çıksın. <code>const ACCELERATION = 1200.0</code> ekle.</p><p>Hızı doğrudan vermek yerine hedefe yaklaştır: <code>move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)</code>. Sonucu <code>velocity.x</code>'e koy.</p><p>0'dan 200'e yaklaşık 0,17 saniyede çıkmalı.</p>",
        hints: [
          'Hedef hız aynı: <code>direction * SPEED</code>. Sadece oraya nasıl gittiğin değişiyor.',
          '<code>move_toward(şimdiki, hedef, adım)</code> üç şey ister. Adım olarak <code>ACCELERATION * delta</code> ver.',
          '<code>velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)</code>',
        ],
        tests: [
          {
            label: '0,1 sn sonra hız ~120 (anında 200 değil)',
            js: T => {
              const s = H.floor(T);
              s.run(0.1, ['ui_right']);
              const v = s.body.vel.x;
              return v > 95 && v < 145
                ? true
                : '0,1 sn sağa basınca velocity.x 100-140 arası olmalı; şu an ' + v.toFixed(1);
            },
          },
        ],
        cozum: yuruKod(2),
      },
      {
        baslik: 'Sürtünme: kayarak dur',
        gorev:
          "<p>Tuşu bırakınca karakter kayarak dursun. <code>const FRICTION = 1600.0</code> ekle.</p><ul><li>Tuşa basılıysa (<code>direction != 0</code>) <code>ACCELERATION</code> ile hedefe git.</li><li>Basılı değilse <code>velocity.x</code>'i <code>FRICTION * delta</code> adımlarla <code>0</code>'a yaklaştır.</li></ul>",
        hints: [
          'İki durum var: tuş basılı ya da değil. <code>if direction != 0:</code> ve <code>else:</code> kullan.',
          '<code>else</code> kısmında hedef 0: <code>move_toward(velocity.x, 0, FRICTION * delta)</code>.',
          '<code>FRICTION</code> daha büyük, o yüzden karakter hızlandığından daha çabuk durur. Kayması uzun geliyorsa bu sayıyı artır.',
        ],
        tests: [
          {
            label: 'Bırakınca 3 karede ~80 hız kaybeder (FRICTION ile)',
            js: T => {
              const s = H.floor(T);
              s.run(0.5, ['ui_right']);
              s.run(3 / 60, []);
              const v = s.body.vel.x;
              return v > 110 && v < 130
                ? true
                : 'Tam hızdayken bırakılınca 3 kare sonra velocity.x ~120 olmalı; şu an ' + v.toFixed(1);
            },
          },
        ],
        cozum: yuruKod(3),
      },
      {
        baslik: 'Havada daha az kontrol',
        gorev:
          '<p>Havadayken yön değiştirmek zorlaşsın. <code>const AIR_ACCELERATION = 400.0</code> ekle.</p><p><code>is_on_floor()</code> false ise hem ivme hem sürtünme yerine <code>AIR_ACCELERATION</code> kullan. Yerdeyken eskisi gibi kalsın.</p>',
        hints: [
          'İki değişken aç: <code>var acceleration = ACCELERATION</code> ve <code>var friction = FRICTION</code>.',
          'Havadaysan ikisini de <code>AIR_ACCELERATION</code> yap. <code>move_toward</code> satırlarında artık bu değişkenleri kullan.',
          '<code>if not is_on_floor():</code> kısmı <code>move_toward</code> satırlarından önce gelsin.',
        ],
        tests: [
          {
            label: 'Havada tuşu bırakınca yavaş durur',
            js: T => {
              const s = T.sim({ level: TL.flat, x: 300, y: 120 });
              s.run(0.1, ['ui_right']);
              s.run(0.05, []);
              const v = s.body.vel.x;
              return v > 12 && v < 28
                ? true
                : 'Havada tuş bırakılınca da AIR_ACCELERATION kullanılmalı. 0,05 sn sonra velocity.x ~20 olmalı; şu an ' +
                    v.toFixed(1);
            },
          },
          {
            label: 'Havadayken 0,1 sn sonra hız ~40',
            js: T => {
              const s = T.sim({ level: TL.flat, x: 300, y: 120 });
              s.run(0.1, ['ui_right']);
              const v = s.body.vel.x;
              return v > 34 && v < 46
                ? true
                : 'Havada 0,1 sn sağa basınca velocity.x ~40 olmalı (AIR_ACCELERATION); şu an ' + v.toFixed(1);
            },
          },
        ],
        cozum: yuruKod(4),
      },
    ],
    ozet: {
      oyun: 'Buzda sürtünmeyi, çamurda hızı, ağır zırhta ivmeyi düşürürsün. Kod aynı kalır, sadece sayılar değişir.',
    },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right'],
      level: LV(30, 9, a => {
        a.s(2, 7, 'P');
        [7, 12, 17, 22, 27].forEach(x => a.s(x, 7, 'C'));
      }),
    },
  };

  /* ================= 2) ZIPLAMA ================= */
  function ziplaKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 220.0',
      'const ACCELERATION = 1400.0',
      'const FRICTION = 1800.0',
      n >= 2 ? 'const GRAVITY = 1500.0' : null,
      n >= 3 ? 'const JUMP_VELOCITY = -560.0' : null,
      n >= 4 ? 'const MAX_FALL_SPEED = 700.0' : null,
      n >= 5 ? 'const COYOTE = 0.1' : null,
      n >= 6 ? 'const BUFFER = 0.1' : null,
      n >= 5 ? '' : null,
      n >= 5 ? 'var coyote = 0.0' : null,
      n >= 6 ? 'var buffer = 0.0' : null,
      '',
      'func _physics_process(delta):',
      '\tvar direction = Input.get_axis("ui_left", "ui_right")',
      '\tif direction != 0:',
      '\t\tvelocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)',
      '\telse:',
      '\t\tvelocity.x = move_toward(velocity.x, 0, FRICTION * delta)',
      ...(n >= 2 && n < 5 ? ['\tif not is_on_floor():', '\t\tvelocity.y += GRAVITY * delta'] : []),
      ...(n >= 5
        ? [
            '\tif is_on_floor():',
            '\t\tcoyote = COYOTE',
            '\telse:',
            '\t\tvelocity.y += GRAVITY * delta',
            '\t\tcoyote -= delta',
          ]
        : []),
      ...(n >= 3 && n < 5
        ? ['\tif Input.is_action_just_pressed("jump") and is_on_floor():', '\t\tvelocity.y = JUMP_VELOCITY']
        : []),
      ...(n === 5
        ? [
            '\tif Input.is_action_just_pressed("jump") and coyote > 0:',
            '\t\tvelocity.y = JUMP_VELOCITY',
            '\t\tcoyote = 0.0',
          ]
        : []),
      ...(n >= 6
        ? [
            '\tif Input.is_action_just_pressed("jump"):',
            '\t\tbuffer = BUFFER',
            '\telse:',
            '\t\tbuffer -= delta',
            '\tif buffer > 0 and coyote > 0:',
            '\t\tvelocity.y = JUMP_VELOCITY',
            '\t\tbuffer = 0.0',
            '\t\tcoyote = 0.0',
          ]
        : []),
      ...(n >= 4
        ? [
            '\tif Input.is_action_just_released("jump") and velocity.y < 0:',
            '\t\tvelocity.y *= 0.4',
            '\tvelocity.y = min(velocity.y, MAX_FALL_SPEED)',
          ]
        : []),
      '\tmove_and_slide()',
    ]);
  }
  function bufferTest(T) {
    const mk = () => T.sim({ level: TL.flat, x: 400, y: 150 });
    const a = mk();
    let L = -1;
    for (let i = 0; i < 120; i++) {
      a.step([]);
      if (a.body.floor) {
        L = i;
        break;
      }
    }
    if (L < 6) return 'Test için karakter havadan düşüp yere inebilmeli';
    const b = mk();
    for (let i = 0; i < L - 4; i++) b.step([]);
    b.step(['jump']);
    let jumped = false;
    for (let i = 0; i < 8; i++) {
      b.step(['jump']);
      if (b.body.vel.y < -400) {
        jumped = true;
        break;
      }
    }
    if (!jumped) return 'Yere inmeden 4 kare önce basılan zıplama, iner inmez gerçekleşmeli (jump buffer)';
    const c = mk();
    for (let i = 0; i < L - 20; i++) c.step([]);
    c.step(['jump']);
    for (let i = 0; i < 30; i++) {
      c.step(['jump']);
      if (c.body.vel.y < -400) return '20 kare (0,33 sn) önceki basış artık geçersiz olmalı; tampon süresi 0,1 sn';
    }
    return true;
  }
  const ZIPLA = {
    id: 'zipla',
    ch: 'm',
    title: "Zıplama: yerçekiminden jump buffer'a",
    konu: `<p>Zıplama sadece yukarı hız vermekle bitmez. Oyuncu tuşa biraz erken ya da biraz geç basınca da istediği şey olmalı.</p><p>Bu derste zıplamaya dört ayar ekleyeceksin:</p><ul><li><b>Değişken yükseklik:</b> Tuşu erken bırakınca karakter daha alçak zıplar.</li><li><b>En yüksek düşme hızı:</b> Karakter düşerken sonsuza kadar hızlanmaz.</li><li><b>Coyote time:</b> Kenardan düştükten hemen sonra hâlâ zıplayabilirsin.</li><li><b>Jump buffer:</b> Yere inmeden hemen önce basarsan oyun bunu hatırlar, inince zıplatır.</li></ul><p>Son ikisi birer sayaçla yapılır:</p><pre>if is_on_floor():
    coyote = COYOTE      # yerdeyken doldur
else:
    coyote -= delta      # havada azalt</pre><p>Karakter yerdeyken sayaç dolu durur. Yerden ayrılınca azalmaya başlar. Sayaçta süre varsa zıplamaya izin verirsin.</p><p>Yürüme kodu hazır, her adımda bir ayar ekleyeceksin.</p>`,
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Yürüme (tekrar)',
        gorev: `<p>Bir önceki dersteki gibi ivmeli yürüme kur: <code>SPEED = 220.0</code>, <code>ACCELERATION = 1400.0</code>, <code>FRICTION = 1800.0</code>. Basılıyken <code>ACCELERATION</code>, bırakınca <code>FRICTION</code> ile <code>move_toward</code>; en sonda <code>move_and_slide()</code>.</p>`,
        hints: [
          'Yürüme dersinin 3. adımındaki kodun neredeyse aynısı.',
          '<code>if direction != 0:</code> → hedef <code>direction * SPEED</code>, adım <code>ACCELERATION * delta</code>.',
          '<code>else:</code> → hedef 0, adım <code>FRICTION * delta</code>.',
        ],
        tests: [{ label: 'Sağa/sola yürür, bırakınca durur', js: T => H.walk(T, 220) }],
        cozum: ziplaKod(1),
      },
      {
        baslik: 'Yerçekimi',
        gorev: `<p><code>const GRAVITY = 1500.0</code>. Karakter yerde değilse her karede <code>velocity.y += GRAVITY * delta</code>.</p>`,
        hints: [
          'Karakterin yerde olup olmadığını <code>is_on_floor()</code> söyler.',
          '<code>if not is_on_floor():</code> yaz, altında <code>velocity.y</code> artsın. Artışı <code>delta</code> ile çarp.',
          "Bu satırlar <code>move_and_slide()</code>'dan önce dursun.",
        ],
        tests: [{ label: 'Havadan düşer ve zemine iner', js: T => H.fall(T) }],
        cozum: ziplaKod(2),
      },
      {
        baslik: 'Zıpla',
        gorev: `<p><code>const JUMP_VELOCITY = -560.0</code>. Yerdeyken <code>Input.is_action_just_pressed("jump")</code> olursa <code>velocity.y = JUMP_VELOCITY</code>. Bu değerlerle zıplama yaklaşık 105 piksel (3 tile) yükselir.</p>`,
        hints: [
          '<code>just_pressed</code> sadece tuşa bastığın ilk karede doğru olur. Basılı tutmak saymaz.',
          'Şart şu: <code>Input.is_action_just_pressed("jump") and is_on_floor()</code>.',
          'Şart tutunca <code>velocity.y = JUMP_VELOCITY</code> yaz.',
        ],
        tests: [
          { label: 'Zıplar, ~105 px yükselir, geri iner', js: T => H.jump(T, -560, 1500) },
          { label: 'Havada ikinci kez zıplamaz', js: T => H.noDouble(T) },
        ],
        cozum: ziplaKod(3),
      },
      {
        baslik: 'Değişken yükseklik ve düşme sınırı',
        gorev: `<p>1) <code>Input.is_action_just_released("jump")</code> olduğunda karakter yukarı gidiyorsa (<code>velocity.y < 0</code>) <code>velocity.y *= 0.4</code> yap.<br>2) <code>const MAX_FALL_SPEED = 700.0</code> ekle ve her karede <code>velocity.y</code>'yi bu değerle sınırla (<code>min</code>).</p>`,
        hints: [
          'Tuş bırakıldığı anda <code>velocity.y</code> eksiyse karakter yukarı gidiyor demektir. O zaman hızı 0.4 ile çarp.',
          'Düşme sınırı için <code>velocity.y = min(velocity.y, MAX_FALL_SPEED)</code> yaz. Yukarı giderken bir şeyi değiştirmez.',
          "İkisini de <code>move_and_slide()</code>'dan hemen önce koy.",
        ],
        tests: [
          {
            label: 'Kısa basış belirgin şekilde daha alçak zıplar',
            js: T => {
              const full = H.peakHeight(T, 80),
                kisa = H.peakHeight(T, 4);
              return kisa < full - 40
                ? true
                : 'Tam: ' +
                    full.toFixed(0) +
                    ' px, 4 kare basış: ' +
                    kisa.toFixed(0) +
                    ' px. Kısa basış en az 40 px daha alçak olmalı';
            },
          },
          {
            label: "Düşerken hız 700'ü geçmez",
            js: T => {
              const s = T.sim({ level: TL.flat, x: 400, y: 60 });
              let mx = 0;
              s.run(1.2, [], x => {
                mx = Math.max(mx, x.body.vel.y);
              });
              return mx <= 700.5 ? true : 'En yüksek düşme hızı ' + mx.toFixed(0) + '; 700 ile sınırlanmalı';
            },
          },
        ],
        cozum: ziplaKod(4),
      },
      {
        baslik: 'Coyote time',
        gorev: `<p><code>const COYOTE = 0.1</code> ve <code>var coyote = 0.0</code>. Yerdeyken <code>coyote = COYOTE</code>; havadayken (yerçekimiyle aynı yerde) <code>coyote -= delta</code>. Zıplama şartını <code>is_on_floor()</code> yerine <code>coyote > 0</code> yap ve zıplayınca <code>coyote = 0.0</code> (yoksa havada iki kez zıplanır).</p>`,
        hints: [
          'Yerçekimindeki <code>if not is_on_floor()</code> kısmını ikiye ayır: <code>if is_on_floor(): ... else: ...</code>. Yerdeyken sayacı doldur, havada azalt.',
          'Zıplama şartı şöyle olsun: <code>if Input.is_action_just_pressed("jump") and coyote &gt; 0:</code>',
          'Zıplayınca <code>coyote = 0.0</code> yaz. Yoksa karakter havada bir kez daha zıplayabilir.',
        ],
        tests: [
          { label: 'Çıkıntıdan düştükten 0,05 sn sonra zıplanabilir, 0,25 sn sonra zıplanamaz', js: T => H.coyote(T) },
          { label: 'Zıpladıktan sonra havada ikinci kez zıplanamaz', js: T => H.coyoteTek(T) },
          { label: 'Hâlâ çift zıplama yok', js: T => H.noDouble(T) },
        ],
        cozum: ziplaKod(5),
      },
      {
        baslik: 'Jump buffer',
        gorev: `<p><code>const BUFFER = 0.1</code> ve <code>var buffer = 0.0</code>. <code>"jump"</code> basıldığı karede <code>buffer = BUFFER</code>, diğer karelerde <code>buffer -= delta</code>. Zıplama şartı: <code>buffer > 0 and coyote > 0</code>. Zıplayınca ikisini de sıfırla.</p>`,
        hints: [
          'Artık "şimdi basıldı mı?" yerine "son 0,1 saniyede basıldı mı?" diye soracaksın.',
          'Eski şartı (<code>just_pressed and coyote &gt; 0</code>) ikiye böl. Önce sayacı doldur ya da azalt, sonra <code>if buffer &gt; 0 and coyote &gt; 0:</code> diye sor.',
          'Zıplayınca ikisini de sıfırla: <code>buffer = 0.0</code> ve <code>coyote = 0.0</code>.',
        ],
        tests: [
          {
            label: 'İnişten 4 kare önce basılan zıplama iner inmez gerçekleşir; çok erken basış gerçekleşmez',
            js: bufferTest,
          },
        ],
        cozum: ziplaKod(6),
      },
    ],
    ozet: { oyun: 'Oyununu deneyen biri "bastım ama zıplamadı" derse önce COYOTE ve BUFFER sürelerine bak.' },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      level: LV(40, 13, a => {
        a.s(2, 11, 'P');
        a.h(7, 11, 9, '=');
        a.h(13, 17, 6, '=');
        a.h(19, 23, 3, '=');
        a.r(26, 4, 38, 4, '#');
        a.s(30, 3, 'X');
        a.s(9, 8, 'C');
        a.s(15, 5, 'C');
        a.s(21, 2, 'C');
        a.h(18, 20, 11, '^');
        a.s(33, 11, 'C');
      }),
    },
  };

  /* ================= 3) DASH ================= */
  function dashKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 220.0',
      'const GRAVITY = 1500.0',
      'const JUMP_VELOCITY = -560.0',
      n >= 2 ? 'const DASH_SPEED = 600.0' : null,
      n >= 2 ? 'const DASH_TIME = 0.15' : null,
      n >= 3 ? 'const DASH_COOLDOWN = 0.4' : null,
      '',
      'var facing = 1',
      n >= 2 ? 'var dash_time_left = 0.0' : null,
      n >= 3 ? 'var dash_cooldown_left = 0.0' : null,
      n >= 4 ? 'var can_dash = true' : null,
      '',
      'func _physics_process(delta):',
      '\tvar direction = Input.get_axis("ui_left", "ui_right")',
      '\tif direction != 0:',
      '\t\tfacing = 1 if direction > 0 else -1',
      ...(n >= 3 ? ['\tif dash_cooldown_left > 0:', '\t\tdash_cooldown_left -= delta'] : []),
      ...(n >= 4 ? ['\tif is_on_floor():', '\t\tcan_dash = true'] : []),
      ...(n === 2 ? ['\tif Input.is_action_just_pressed("dash"):', '\t\tdash_time_left = DASH_TIME'] : []),
      ...(n === 3
        ? [
            '\tif Input.is_action_just_pressed("dash") and dash_cooldown_left <= 0:',
            '\t\tdash_time_left = DASH_TIME',
            '\t\tdash_cooldown_left = DASH_COOLDOWN',
          ]
        : []),
      ...(n >= 4
        ? [
            '\tif Input.is_action_just_pressed("dash") and dash_cooldown_left <= 0 and can_dash:',
            '\t\tdash_time_left = DASH_TIME',
            '\t\tdash_cooldown_left = DASH_COOLDOWN',
            '\t\tcan_dash = false',
          ]
        : []),
      ...(n >= 2
        ? [
            '\tif dash_time_left > 0:',
            '\t\tdash_time_left -= delta',
            '\t\tvelocity = Vector2(facing * DASH_SPEED, 0)',
            '\t\tmove_and_slide()',
            '\t\treturn',
          ]
        : []),
      '\tvelocity.x = direction * SPEED',
      '\tif not is_on_floor():',
      '\t\tvelocity.y += GRAVITY * delta',
      '\tif Input.is_action_just_pressed("jump") and is_on_floor():',
      '\t\tvelocity.y = JUMP_VELOCITY',
      '\tmove_and_slide()',
    ]);
  }
  function dashFrames(T) {
    const s = H.floor(T);
    s.step(['dash']);
    let n = s.body.vel.x >= 599 ? 1 : 0;
    for (let i = 0; i < 30; i++) {
      s.step([]);
      if (s.body.vel.x >= 599) n++;
    }
    if (n < 8 || n > 10) return 'Dash yaklaşık 9 kare (0,15 sn) 600 hızla sürmeli; ' + n + ' kare sürdü';
    if (Math.abs(s.body.vel.x) > 1) return 'Dash bitince normal harekete dönmeli';
    s.run(0.2, ['ui_left']);
    s.run(0.1, []);
    s.step(['dash']);
    if (s.body.vel.x > -599) return 'Karakter sola bakarken dash sola gitmeli; velocity.x = ' + s.body.vel.x.toFixed(0);
    return true;
  }
  function dashNoGravity(T) {
    const s = T.sim({ level: TL.flat, x: 300, y: 100 });
    s.step(['dash']);
    const y0 = s.body.pos.y;
    for (let i = 0; i < 6; i++) s.step([]);
    if (Math.abs(s.body.pos.y - y0) > 0.5)
      return 'Dash sırasında yerçekimi olmamalı; karakter ' + (s.body.pos.y - y0).toFixed(1) + ' px düştü';
    return true;
  }
  function dashCooldown(T) {
    const s = H.floor(T, 200);
    s.step(['dash']);
    s.run(0.2, []);
    s.step(['dash']);
    if (s.body.vel.x >= 599) return 'Cooldown (0,4 sn) dolmadan ikinci dash yapılmamalı';
    s.run(0.4, []);
    s.step(['dash']);
    if (s.body.vel.x < 599) return 'Cooldown dolunca tekrar dash yapılabilmeli';
    return true;
  }
  function dashAirOnce(T) {
    const s = T.sim({ level: TL.flat, x: 200, y: 60 });
    s.step(['dash']);
    if (s.body.vel.x < 599) return 'Havada ilk dash yapılabilmeli';
    s.run(0.45, []);
    if (s.body.floor) return 'Test için hâlâ havada olmalıydı';
    s.step(['dash']);
    if (s.body.vel.x >= 599) return 'Havada ikinci dash olmamalı; yere değince hak yenilenmeli';
    s.run(1.5, []);
    s.step(['dash']);
    if (s.body.vel.x < 599) return 'Yere indikten sonra dash hakkı geri gelmeli';
    return true;
  }
  const DASH = {
    id: 'dash',
    ch: 'm',
    title: 'Dash: kısa ve güçlü atılma',
    konu: `<p><b>Dash</b>, karaktere kısa süreliğine çok yüksek hız veren bir harekettir. Mesela dikenli bir çukuru dash ile geçersin.</p><p>Bizimki şöyle çalışacak:</p><ul><li>Karakterin baktığı yöne gider. Son yönü <code>facing</code> tutar.</li><li>Hızı ve süresi hep aynıdır, yani hep aynı mesafeyi gider.</li><li>Sürerken karakter düşmez.</li><li>Art arda kullanılamaz, havada da bir kez yapılır.</li></ul><p>Dash sürerken şu kod çalışır:</p><pre>if dash_time_left &gt; 0:
    dash_time_left -= delta
    velocity = Vector2(facing * DASH_SPEED, 0)
    move_and_slide()
    return   # gerisini atla</pre><p>Önce kalan süre azalır. Sonra karakter baktığı yöne tam hızla gider, dikey hızı 0 olur. <code>return</code> fonksiyondan çıkar. O yüzden dash sürerken yürüme, yerçekimi ve zıplama satırları çalışmaz.</p>`,
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Temel hareket ve bakış yönü',
        gorev:
          temelGorev('220.0', '1500.0', '-560.0') +
          `<p>Ayrıca <code>var facing = 1</code> tut: yön sıfır değilse <code>facing</code> yönün işareti olsun (1 ya da -1). Tuş bırakılınca <code>facing</code> değişmemeli.</p>`,
        hints: [
          'Tuşu bırakınca <code>direction</code> 0 olur. O zaman <code>facing</code> değişmemeli.',
          'Sadece bir yöne basılıyken güncelle: <code>if direction != 0:</code>',
          '<code>if direction != 0: facing = 1 if direction &gt; 0 else -1</code>',
        ],
        tests: temelTests(220, 1500, -560).concat([{ label: 'facing son yürünen yönü tutar', js: H.bakis }]),
        cozum: dashKod(1),
      },
      {
        baslik: 'Dash hareketi',
        gorev: `<p><code>const DASH_SPEED = 600.0</code>, <code>const DASH_TIME = 0.15</code>, <code>var dash_time_left = 0.0</code>. <code>"dash"</code> basıldığı karede <code>dash_time_left = DASH_TIME</code>. <code>dash_time_left > 0</code> iken: sayacı azalt, <code>velocity = Vector2(facing * DASH_SPEED, 0)</code>, <code>move_and_slide()</code> ve <code>return</code>.</p>`,
        hints: [
          'Dash kodunu yürüme kodundan önce koy. Böylece <code>return</code> gerisini atlar.',
          "<code>velocity</code>'ye yeni bir vektör ver. y'si 0 olursa karakter düşmez.",
          'Tuşa bakan kısım (<code>is_action_just_pressed("dash")</code>) dash kodundan önce gelsin.',
        ],
        tests: [
          { label: 'Dash ~0,15 sn boyunca 600 hızla sürer, sonra normale döner', js: dashFrames },
          { label: 'Dash sırasında yerçekimi yok', js: dashNoGravity },
        ],
        cozum: dashKod(2),
      },
      {
        baslik: 'Cooldown',
        gorev: `<p><code>const DASH_COOLDOWN = 0.4</code> ve <code>var dash_cooldown_left = 0.0</code>. Dash başlarken <code>dash_cooldown_left = DASH_COOLDOWN</code>; her karede (dash sırasında da) <code>0</code>'dan büyükse <code>delta</code> kadar azalt. Dash sadece <code>dash_cooldown_left <= 0</code> iken başlayabilsin.</p>`,
        hints: [
          "Azaltan satır fonksiyonun en başında dursun. Aşağıda kalırsa dash'teki <code>return</code> onu atlar.",
          'Şart artık iki parça: <code>is_action_just_pressed("dash") and dash_cooldown_left &lt;= 0</code>.',
          'Sayacı dash başlarken doldur. Dash 0,15 saniye sürdüğü için bitince 0,25 saniye daha beklersin.',
        ],
        tests: [{ label: '0,2 sn sonra ikinci dash yok, 0,6 sn sonra var', js: dashCooldown }],
        cozum: dashKod(3),
      },
      {
        baslik: 'Havada tek dash',
        gorev: `<p><code>var can_dash = true</code>. Dash başlarken <code>can_dash = false</code>; yerdeyken <code>can_dash = true</code>. Dash şartına <code>can_dash</code> da eklensin.</p>`,
        hints: [
          'Hakkı fonksiyonun başında geri ver: <code>if is_on_floor(): can_dash = true</code>.',
          'Şart üç parça oldu: tuşa basıldı, bekleme bitti, hakkı var.',
          'Dash başlarken <code>can_dash = false</code> yap. Bazı oyunlar bu hakkı kristal toplayınca da geri verir.',
        ],
        tests: [{ label: 'Havada bir kez dash; yere inince hak geri gelir', js: dashAirOnce }],
        cozum: dashKod(4),
      },
    ],
    ozet: {
      oyun: "Yuvarlanarak kaçmak ve ileri atılıp vurmak da birer dash'tir. Büyülerin bekleme süresini de aynı sayaçla yaparsın.",
    },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump', 'dash'],
      level: LV(40, 11, a => {
        a.s(2, 9, 'P');
        a.h(11, 16, 9, '^');
        a.s(13, 6, 'C');
        a.h(23, 26, 7, '=');
        a.s(24, 6, 'C');
        a.h(30, 34, 9, '^');
        a.s(32, 6, 'C');
        a.s(37, 9, 'X');
      }),
    },
  };

  /* ================= 4) DUVAR ================= */
  function duvarKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 200.0',
      'const GRAVITY = 1400.0',
      'const JUMP_VELOCITY = -520.0',
      n >= 2 ? 'const SLIDE_SPEED = 90.0' : null,
      n >= 3 ? 'const WALL_PUSH = 260.0' : null,
      n >= 4 ? 'const LOCK = 0.18' : null,
      n >= 4 ? '' : null,
      n >= 4 ? 'var lock_left = 0.0' : null,
      '',
      'func _physics_process(delta):',
      '\tvar direction = Input.get_axis("ui_left", "ui_right")',
      ...(n >= 4
        ? ['\tif lock_left > 0:', '\t\tlock_left -= delta', '\telse:', '\t\tvelocity.x = direction * SPEED']
        : ['\tvelocity.x = direction * SPEED']),
      '\tif not is_on_floor():',
      '\t\tvelocity.y += GRAVITY * delta',
      ...(n >= 2
        ? ['\tif is_on_wall_only() and velocity.y > 0:', '\t\tvelocity.y = min(velocity.y, SLIDE_SPEED)']
        : []),
      ...(n >= 3
        ? [
            '\tif Input.is_action_just_pressed("jump"):',
            '\t\tif is_on_floor():',
            '\t\t\tvelocity.y = JUMP_VELOCITY',
            '\t\telif is_on_wall_only():',
            '\t\t\tvelocity = Vector2(get_wall_normal().x * WALL_PUSH, JUMP_VELOCITY)',
            ...(n >= 4 ? ['\t\t\tlock_left = LOCK'] : []),
          ]
        : ['\tif Input.is_action_just_pressed("jump") and is_on_floor():', '\t\tvelocity.y = JUMP_VELOCITY']),
      '\tmove_and_slide()',
    ]);
  }
  function wallSim(T) {
    const s = T.sim({ level: TL.wall, x: 596, y: 60 });
    return s;
  }
  const DUVAR = {
    id: 'duvar',
    ch: 'm',
    title: 'Duvar kayması ve duvar zıplaması',
    konu: `<p><b>Duvar zıplaması</b>, karakterin duvara basıp kendini öbür yana fırlatmasıdır. Böylece iki duvar arasından zıplaya zıplaya yukarı çıkarsın.</p><p>Bunun için iki parça lazım:</p><ul><li><b>Duvar kayması:</b> Karakter duvara yaslanınca yavaş düşer. Oyuncu nereye zıplayacağını düşünecek zaman bulur.</li><li><b>Duvar zıplaması:</b> Zıplayınca karakter hem yukarı hem duvardan uzağa gider.</li></ul><p>Hangi yana gideceğini Godot söyler:</p><pre>if is_on_wall_only():          # duvarda ama yerde değil
    velocity = Vector2(get_wall_normal().x * WALL_PUSH, JUMP_VELOCITY)</pre><p><code>get_wall_normal()</code> duvardan dışarı bakan yönü verir. Sağdaki duvar için <code>(-1, 0)</code>, soldaki için <code>(1, 0)</code>. Bunu itme gücüyle çarpınca karakter duvardan uzaklaşır.</p><p>Oyuncu hâlâ duvara doğru basıyorsa yürüme kodu onu geri çevirir. O yüzden zıpladıktan sonra 0,18 saniye yön tuşlarını dinlemeyeceksin. Buna <b>kontrol kilidi</b> diyoruz.</p>`,
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Temel hareket',
        gorev: temelGorev('200.0', '1400.0', '-520.0'),
        hints: temelHints,
        tests: temelTests(200, 1400, -520),
        cozum: duvarKod(1),
      },
      {
        baslik: 'Duvar kayması',
        gorev: `<p><code>const SLIDE_SPEED = 90.0</code>. Yerçekiminden sonra: <code>is_on_wall_only()</code> true ve karakter aşağı gidiyorsa (<code>velocity.y > 0</code>) <code>velocity.y</code>'yi <code>SLIDE_SPEED</code> ile sınırla.</p>`,
        hints: [
          'Önce sor: <code>is_on_wall_only()</code> doğru mu?',
          'Sadece düşerken yavaşlat, yani <code>velocity.y &gt; 0</code> iken.',
          '<code>velocity.y = min(velocity.y, SLIDE_SPEED)</code>',
        ],
        tests: [
          {
            label: "Duvara doğru basarak düşerken hız 90'ı geçmez",
            js: T => {
              const s = wallSim(T);
              s.run(0.6, ['ui_right']);
              if (s.body.floor) return 'Test için havada olmalıydı';
              return s.body.vel.y <= 90.5
                ? true
                : 'Duvarda kayarken velocity.y ' + s.body.vel.y.toFixed(0) + '; en fazla 90 olmalı';
            },
          },
        ],
        cozum: duvarKod(2),
      },
      {
        baslik: 'Duvar zıplaması',
        gorev: `<p><code>const WALL_PUSH = 260.0</code>. <code>"jump"</code> basıldığında: yerdeysen normal zıpla; değilse ve <code>is_on_wall_only()</code> ise <code>velocity = Vector2(get_wall_normal().x * WALL_PUSH, JUMP_VELOCITY)</code>.</p>`,
        hints: [
          'Dışta tuşu sor: <code>if Input.is_action_just_pressed("jump"):</code>. İçeride yeri ve duvarı sor: <code>if is_on_floor(): ... elif is_on_wall_only(): ...</code>',
          '<code>get_wall_normal()</code> bir Vector2 verir. Sana sadece <code>.x</code> lazım.',
          'Yönü <code>WALL_PUSH</code> ile çarp. Sağdaki duvarda sonuç -260 olur, karakter sola gider.',
        ],
        tests: [
          {
            label: 'Sağ duvarda kayarken zıplayınca yukarı ve sola fırlar',
            js: T => {
              const s = wallSim(T);
              s.run(0.3, ['ui_right']);
              s.step(['ui_right', 'jump']);
              if (s.body.vel.y > -400)
                return 'Duvar zıplamasında velocity.y ≈ -520 olmalı; şu an ' + s.body.vel.y.toFixed(0);
              return s.body.vel.x < -200
                ? true
                : 'Duvardan uzağa (sola) itilmeli; velocity.x = ' + s.body.vel.x.toFixed(0);
            },
          },
          {
            label: 'Sol duvarda zıplayınca sağa fırlar',
            js: T => {
              const s = T.sim({ level: TL.wall, x: 44, y: 60 });
              s.run(0.3, ['ui_left']);
              s.step(['ui_left', 'jump']);
              return s.body.vel.y < -400 && s.body.vel.x > 200
                ? true
                : 'Sol duvardan yukarı ve sağa fırlamalı; velocity = (' +
                    s.body.vel.x.toFixed(0) +
                    ', ' +
                    s.body.vel.y.toFixed(0) +
                    ')';
            },
          },
          {
            label: 'Duvardan uzakta, havadayken zıplamaz',
            js: T => {
              const s = T.sim({ level: TL.wall, x: 300, y: 60 });
              s.run(0.2, []);
              s.step(['jump']);
              return s.body.vel.y > 0 ? true : 'Yanında duvar yokken havada bir daha zıpladı';
            },
          },
        ],
        cozum: duvarKod(3),
      },
      {
        baslik: 'Kontrol kilidi',
        gorev: `<p><code>const LOCK = 0.18</code> ve <code>var lock_left = 0.0</code>. Duvar zıplamasında <code>lock_left = LOCK</code>. <code>lock_left > 0</code> iken sayacı azalt ve <code>velocity.x</code>'i girdiyle DEĞİŞTİRME; sıfırsa her zamanki gibi <code>velocity.x = direction * SPEED</code>.</p>`,
        hints: [
          '<code>velocity.x = direction * SPEED</code> satırını <code>if lock_left &gt; 0: ... else: ...</code> içine al. Bu satır <code>else</code> kısmında dursun.',
          "Kilit varken sadece <code>lock_left</code> azalsın, <code>velocity.x</code>'e dokunma. Karakter -260 ile gitmeye devam eder.",
          'Kilidi duvardan zıplarken doldur: <code>lock_left = LOCK</code>.',
        ],
        tests: [
          {
            label: 'Duvara doğru basmaya devam etse bile 0,1 sn uzaklaşır, sonra kontrol döner',
            js: T => {
              const s = wallSim(T);
              s.run(0.3, ['ui_right']);
              s.step(['ui_right', 'jump']);
              s.run(0.1, ['ui_right']);
              if (s.body.vel.x > -200)
                return (
                  'Kilit sırasında sağa basmak hızı değiştirmemeli; 0,1 sn sonra velocity.x = ' +
                  s.body.vel.x.toFixed(0)
                );
              s.run(0.15, ['ui_right']);
              return s.body.vel.x > 150
                ? true
                : 'Kilit bitince kontrol geri gelmeli; velocity.x = ' + s.body.vel.x.toFixed(0);
            },
          },
        ],
        cozum: duvarKod(4),
      },
    ],
    ozet: { oyun: 'Bazı oyunlar duvar zıplamasını sonradan verir. Oyuncu eskiden çıkamadığı yerlere artık çıkar.' },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      level: LV(24, 20, a => {
        a.s(3, 18, 'P');
        a.s(6, 18, 'C');
        a.v(9, 4, 15, '#');
        a.v(14, 4, 18, '#');
        a.h(15, 22, 4, '#');
        a.s(20, 3, 'X');
        a.s(11, 14, 'C');
        a.s(12, 10, 'C');
        a.s(11, 6, 'C');
        a.s(17, 3, 'C');
      }),
    },
  };

  /* ================= 5) HASAR ================= */
  function hasarKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 200.0',
      'const GRAVITY = 1400.0',
      'const JUMP_VELOCITY = -520.0',
      n >= 2 ? 'const MAX_HEALTH = 3' : null,
      n >= 3 ? 'const KNOCKBACK = Vector2(260, -320)' : null,
      n >= 3 ? 'const LOCK_TIME = 0.25' : null,
      n >= 4 ? 'const INVINCIBLE_TIME = 1.0' : null,
      n >= 5 ? '' : null,
      n >= 5 ? 'signal died' : null,
      n >= 2 ? '' : null,
      n >= 2 ? 'var health = MAX_HEALTH' : null,
      n >= 3 ? 'var lock_left = 0.0' : null,
      n >= 4 ? 'var invincible = 0.0' : null,
      n >= 5 ? 'var shake = 0.0' : null,
      ...(n >= 2
        ? [
            '',
            'func take_damage(source: Vector2):',
            ...(n >= 4 ? ['\tif invincible > 0 or health <= 0:', '\t\treturn'] : []),
            '\thealth = max(health - 1, 0)',
            ...(n >= 3
              ? [
                  '\tvar direction = 1 if position.x >= source.x else -1',
                  '\tvelocity = Vector2(direction * KNOCKBACK.x, KNOCKBACK.y)',
                  '\tlock_left = LOCK_TIME',
                ]
              : []),
            ...(n >= 4 ? ['\tinvincible = INVINCIBLE_TIME'] : []),
            ...(n >= 5 ? ['\tshake = 1.0', '\tif health == 0:', '\t\tdied.emit()'] : []),
          ]
        : []),
      '',
      'func _physics_process(delta):',
      ...(n >= 4 ? ['\tif invincible > 0:', '\t\tinvincible -= delta'] : []),
      ...(n >= 5 ? ['\tshake = max(shake - delta * 2.0, 0.0)'] : []),
      '\tvar direction = Input.get_axis("ui_left", "ui_right")',
      ...(n >= 3
        ? ['\tif lock_left > 0:', '\t\tlock_left -= delta', '\telse:', '\t\tvelocity.x = direction * SPEED']
        : ['\tvelocity.x = direction * SPEED']),
      '\tif not is_on_floor():',
      '\t\tvelocity.y += GRAVITY * delta',
      '\tif Input.is_action_just_pressed("jump") and is_on_floor():',
      '\t\tvelocity.y = JUMP_VELOCITY',
      '\tmove_and_slide()',
    ]);
  }
  const V = (T, x, y) => T.v(x, y);
  const HASAR = {
    id: 'hasar',
    ch: 'm',
    title: 'Hasar, knockback ve i-frame',
    konu: `<p><b>I-frame</b>, hasar aldıktan sonra karakterin yeni hasar almadığı kısa süredir. Bu olmazsa dikene bir kez basan oyuncu hemen ölür.</p><p>Oyuncu vurulduğunu da anlamalı. Bunun için dört parça ekleyeceksin:</p><ul><li><b>Knockback:</b> Karakter vuran şeyden uzağa ve biraz yukarı savrulur.</li><li><b>I-frame:</b> 1 saniye boyunca yeni hasar almaz ve yanıp söner.</li><li><b>Screen shake:</b> Ekran biraz sallanır.</li><li><b>Signal:</b> Can bitince <code>died</code> haberi gider.</li></ul><p>Savrulma yönünü şöyle bulursun:</p><pre>var direction = 1 if position.x &gt;= source.x else -1
velocity = Vector2(direction * KNOCKBACK.x, KNOCKBACK.y)</pre><p><code>source</code> vuran şeyin yeridir. Karakter onun sağındaysa yön 1 olur ve sağa savrulur, solundaysa sola.</p><p>Karakter dikene değdikçe sahne <code>take_damage(source)</code> fonksiyonunu çağırır. Değmeye devam ederse çağırmayı sürdürür. Hasarı ne zaman saymayacağına senin kodun karar verir.</p>`,
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Temel hareket',
        gorev: temelGorev('200.0', '1400.0', '-520.0'),
        hints: temelHints,
        tests: temelTests(200, 1400, -520),
        cozum: hasarKod(1),
      },
      {
        baslik: 'Can ve take_damage',
        gorev: `<p><code>const MAX_HEALTH = 3</code>, <code>var health = MAX_HEALTH</code>. <code>func take_damage(source: Vector2):</code> canı 1 azaltsın, ama 0'ın altına düşürmesin.</p>`,
        hints: [
          "Fonksiyonu <code>_physics_process</code>'in dışına yaz.",
          '<code>source</code> bu adımda işine yaramayacak ama parantezde dursun.',
          '<code>health = max(health - 1, 0)</code>',
        ],
        tests: [
          {
            label: 'Bir hasar → can 2',
            js: T => {
              const s = H.floor(T);
              s.call('take_damage', [V(T, 0, 0)]);
              const c = GD.num(s.get('health'));
              return c === 2 ? true : 'can 2 olmalı; şu an ' + c;
            },
          },
          {
            label: "Can 0'ın altına inmez",
            js: T => {
              const s = H.floor(T);
              s.set('health', 1);
              s.call('take_damage', [V(T, 0, 0)]);
              s.call('take_damage', [V(T, 0, 0)]);
              const c = GD.num(s.get('health'));
              return c === 0 ? true : 'can 0 olmalı; şu an ' + c;
            },
          },
        ],
        cozum: hasarKod(2),
      },
      {
        baslik: 'Knockback',
        gorev: `<p><code>const KNOCKBACK = Vector2(260, -320)</code>, <code>const LOCK_TIME = 0.25</code>, <code>var lock_left = 0.0</code>. <code>take_damage</code> içinde kaynaktan uzağa doğru <code>velocity = Vector2(direction * KNOCKBACK.x, KNOCKBACK.y)</code> yap ve <code>lock_left = LOCK_TIME</code>. <code>_physics_process</code>'te kilit sürerken girdi <code>velocity.x</code>'i değiştirmesin.</p>`,
        hints: [
          'Karakter sağdaysa (<code>position.x &gt;= source.x</code>) yön 1, soldaysa -1.',
          'Kilit duvar dersindeki gibi: <code>if lock_left &gt; 0: lock_left -= delta else: velocity.x = direction * SPEED</code>.',
          '<code>take_damage</code> içinde de <code>direction</code> adını kullanabilirsin. Öbür fonksiyondaki <code>direction</code> ile karışmaz.',
        ],
        tests: [
          {
            label: 'Sağdaki dikene değince sola ve yukarı fırlar; 0,1 sn sağa basmak bunu iptal etmez',
            js: T => {
              const s = H.floor(T, 300);
              s.call('take_damage', [V(T, 330, FY)]);
              if (s.body.vel.x > -259 || s.body.vel.y > -319)
                return (
                  'velocity (-260, -320) olmalı; şu an (' +
                  s.body.vel.x.toFixed(0) +
                  ', ' +
                  s.body.vel.y.toFixed(0) +
                  ')'
                );
              s.run(0.1, ['ui_right']);
              return s.body.vel.x < -100
                ? true
                : "Kilit sırasında girdi knockback'i bozmamalı; velocity.x = " + s.body.vel.x.toFixed(0);
            },
          },
          {
            label: 'Soldaki dikene değince sağa fırlar; kilit bitince kontrol geri gelir',
            js: T => {
              const s = H.floor(T, 300);
              s.call('take_damage', [V(T, 270, FY)]);
              if (s.body.vel.x < 259) return 'Diken soldayken velocity.x 260 olmalı; şu an ' + s.body.vel.x.toFixed(0);
              s.run(0.35, ['ui_left']);
              return s.body.vel.x < -150
                ? true
                : '0,25 saniye geçti ama karakter hâlâ sola yürümüyor; velocity.x = ' + s.body.vel.x.toFixed(0);
            },
          },
        ],
        cozum: hasarKod(3),
      },
      {
        baslik: 'I-frame',
        gorev: `<p><code>const INVINCIBLE_TIME = 1.0</code>, <code>var invincible = 0.0</code>. <code>take_damage</code> en başta <code>invincible > 0</code> ise hiçbir şey yapmadan dönsün (<code>return</code>); hasar alınca <code>invincible = INVINCIBLE_TIME</code>. <code>_physics_process</code>'te sayacı azalt. Sahne <code>invincible > 0</code> iken karakteri yanıp söndürür.</p>`,
        hints: [
          'Fonksiyonun ilk satırı şu olsun: <code>if invincible &gt; 0: return</code>.',
          "Süreyi <code>_physics_process</code>'in en başında azalt.",
          'Can zaten 0 ise de hasar alma: <code>if invincible &gt; 0 or health &lt;= 0:</code>',
        ],
        tests: [
          {
            label: 'Arka arkaya iki hasar sadece 1 can götürür',
            js: T => {
              const s = H.floor(T);
              s.call('take_damage', [V(T, 0, 0)]);
              s.call('take_damage', [V(T, 0, 0)]);
              const c = GD.num(s.get('health'));
              return c === 2 ? true : 'Dokunulmazken hasar alınmamalı; can = ' + c;
            },
          },
          {
            label: '1,1 sn sonra tekrar hasar alınabilir',
            js: T => {
              const s = H.floor(T);
              s.call('take_damage', [V(T, 0, 0)]);
              s.run(1.1, []);
              s.call('take_damage', [V(T, 0, 0)]);
              const c = GD.num(s.get('health'));
              return c === 1 ? true : 'Süre dolunca hasar alınmalı; can = ' + c;
            },
          },
        ],
        cozum: hasarKod(4),
      },
      {
        baslik: "Sarsıntı ve ölüm signal'i",
        gorev: `<p><code>var shake = 0.0</code>: hasar alınca <code>1.0</code> yap, <code>_physics_process</code>'te saniyede 2 hızla 0'a indir (<code>max(shake - delta * 2.0, 0.0)</code>). <code>signal died</code> tanımla ve can 0 olduğu anda <code>died.emit()</code> yap (bir kez).</p>`,
        hints: [
          "Signal'i en üstte tanımla: <code>signal died</code>.",
          'Canı azaltan satırın hemen altına yaz: <code>if health == 0: died.emit()</code>.',
          '<code>health &lt;= 0</code> şartın zaten var. Ölü karakter bir daha vurulmaz, haber de ikinci kez gitmez.',
        ],
        tests: [
          {
            label: "Hasarla shake 1.0 olur, 0,25 sn sonra ~0,5'e iner",
            js: T => {
              const s = H.floor(T);
              s.call('take_damage', [V(T, 0, 0)]);
              const a = GD.num(s.get('shake'));
              if (Math.abs(a - 1) > 0.001) return 'Hasardan hemen sonra shake 1.0 olmalı; şu an ' + a;
              s.run(0.25, []);
              const b = GD.num(s.get('shake'));
              return b > 0.45 && b < 0.55 ? true : '0,25 sn sonra ~0,5 olmalı; şu an ' + b.toFixed(2);
            },
          },
          {
            label: "3. hasarda died signal'i bir kez yayılır",
            js: T => {
              const s = H.floor(T);
              const sg = s.inst.sig.get('died');
              if (!sg) return '"signal died" tanımlı değil';
              let n = 0;
              sg.conns.push(() => {
                n++;
              });
              for (let i = 0; i < 4; i++) {
                s.call('take_damage', [V(T, 0, 0)]);
                s.run(1.1, []);
                if (i === 1 && n) return 'Karakterin hâlâ 1 canı var ama died gönderildi';
              }
              return n === 1 ? true : 'died ' + n + ' kez yayıldı; tam 1 kez olmalı';
            },
          },
        ],
        cozum: hasarKod(5),
      },
    ],
    ozet: { oyun: 'Oyununa kolay mod eklemek istersen önce i-frame süresini uzatmayı dene.' },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      level: LV(44, 11, a => {
        a.s(2, 9, 'P');
        a.h(8, 10, 9, '^');
        a.s(9, 7, 'C');
        a.h(15, 19, 7, '=');
        a.h(15, 19, 9, '^');
        a.s(17, 6, 'C');
        a.h(24, 25, 9, '^');
        a.h(28, 29, 9, '^');
        a.s(26, 7, 'C');
        a.r(32, 7, 34, 9, '#');
        a.h(35, 38, 9, '^');
        a.s(36, 6, 'C');
        a.s(41, 9, 'X');
      }),
    },
  };

  /* ================= 6) ATEŞ ================= */
  function atesKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 200.0',
      'const GRAVITY = 1400.0',
      'const JUMP_VELOCITY = -520.0',
      n >= 2 ? 'const BULLET_SPEED = 520.0' : null,
      n >= 2 ? 'const BULLET_LIFETIME = 0.8' : null,
      n >= 4 ? 'const SHOOT_COOLDOWN = 0.25' : null,
      n >= 4 ? 'const MAX_BULLETS = 5' : null,
      '',
      'var facing = 1',
      n >= 2 ? 'var bullets = []' : null,
      n >= 4 ? 'var shot_cooldown_left = 0.0' : null,
      '',
      'func _physics_process(delta):',
      '\tvar direction = Input.get_axis("ui_left", "ui_right")',
      '\tif direction != 0:',
      '\t\tfacing = 1 if direction > 0 else -1',
      ...TEMEL.slice(1),
      ...(n >= 4 ? ['\tif shot_cooldown_left > 0:', '\t\tshot_cooldown_left -= delta'] : []),
      ...(n >= 2
        ? [
            n >= 4
              ? '\tif Input.is_action_pressed("attack") and shot_cooldown_left <= 0 and bullets.size() < MAX_BULLETS:'
              : '\tif Input.is_action_pressed("attack"):',
            '\t\tbullets.append({"position": position + Vector2(facing * 16, -4), "velocity": Vector2(facing * BULLET_SPEED, 0), "lifetime": BULLET_LIFETIME})',
            ...(n >= 4 ? ['\t\tshot_cooldown_left = SHOOT_COOLDOWN'] : []),
          ]
        : []),
      ...(n >= 3
        ? [
            '\tfor m in bullets:',
            '\t\tm["position"] += m["velocity"] * delta',
            '\t\tm["lifetime"] -= delta',
            '\tfor i in range(bullets.size() - 1, -1, -1):',
            '\t\tif bullets[i]["lifetime"] <= 0:',
            '\t\t\tbullets.remove_at(i)',
          ]
        : []),
    ]);
  }
  function mermi(T, s, i) {
    const m = s.get('bullets');
    if (!Array.isArray(m)) throw new GD.GDError('mermiler bir Array olmalı');
    return m[i];
  }
  const ATES = {
    id: 'ates',
    ch: 'm',
    title: 'Mermi sistemi: ateş, ömür, temizlik',
    konu: `<p>Bir mermi için üç şey bilmen yeter: nerede, ne kadar hızlı ve ne kadar ömrü kaldı. Bunları bir sözlüğe yazarsın, bütün mermileri de bir dizide tutarsın.</p><pre>bullets.append({"position": position, "velocity": Vector2(520, 0), "lifetime": 0.8})
for m in bullets:
    m["position"] += m["velocity"] * delta</pre><p>İlk satır diziye yeni bir mermi ekliyor. Döngü de her karede bütün mermileri biraz ilerletiyor.</p><p>Ömrü biten mermiyi silmen lazım. Baştan sona gezerken silersen sonrakiler kayar ve biri atlanır. <b>Sondan başa</b> git: <code>range(bullets.size() - 1, -1, -1)</code>.</p><p>Godot'da her mermi genelde ayrı bir sahne olur, onu ileride göreceksin. Buradaki mantık orada da aynı.</p><p>Sahne mermileri çizer. Mermi bir hedefe çarpınca sahne onun <code>"lifetime"</code> değerini 0 yapar. Onu silmek senin kodunun işi.</p><p>Tuş basılıyken silah kendisi ateş edecek. Ekran mermiyle dolmasın diye atışların arasına bekleme ve en fazla 5 mermi sınırı koyacaksın.</p>`,
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Temel hareket ve bakış',
        gorev:
          temelGorev('200.0', '1400.0', '-520.0') +
          '<p>Ayrıca <code>var facing = 1</code>: yön sıfır değilse <code>facing = 1 if direction > 0 else -1</code>.</p>',
        hints: [
          'Tuşu bıraktığında <code>direction</code> kaç oluyor? O anda <code>facing</code> değişmemeli.',
          'Sadece bir yöne basılıyken güncelle: <code>if direction != 0:</code>',
          'Bakış satırını <code>var direction = ...</code> satırının hemen altına koy.',
        ],
        tests: temelTests(200, 1400, -520).concat([{ label: 'facing son yönü tutar', js: H.bakis }]),
        cozum: atesKod(1),
      },
      {
        baslik: 'Ateş et',
        gorev: `<p><code>const BULLET_SPEED = 520.0</code>, <code>const BULLET_LIFETIME = 0.8</code>, <code>var bullets = []</code>. <code>move_and_slide()</code>'dan sonra: <code>Input.is_action_pressed("attack")</code> ise diziye şu sözlüğü ekle:<br><code>{"position": position + Vector2(facing * 16, -4), "velocity": Vector2(facing * BULLET_SPEED, 0), "lifetime": BULLET_LIFETIME}</code></p>`,
        hints: [
          'Sahne sözlükten <code>"position"</code>, <code>"velocity"</code> ve <code>"lifetime"</code> adlarını okuyor. Aynen böyle yaz.',
          "Mermi karakterin önünden çıksın. <code>position</code>'a baktığı yönde 16 px ekle.",
          '<code>bullets.append({...})</code> ile diziye ekle.',
        ],
        tests: [
          {
            label: 'attack ile bakış yönünde bir mermi oluşur',
            js: T => {
              const s = H.floor(T, 300);
              s.step(['attack']);
              const m = s.get('bullets');
              if (!Array.isArray(m) || m.length !== 1)
                return '1 mermi bekleniyordu; ' + (Array.isArray(m) ? m.length : 'dizi yok');
              const h = m[0].get('velocity');
              if (!h || Math.abs(h.x - 520) > 0.01) return 'Sağa bakarken speed (520, 0) olmalı';
              return m[0].get('position').x > 300 ? true : 'Mermi karakterin önünde başlamalı';
            },
          },
          {
            label: 'Mermi karakterin 16 px önünden, 4 px yukarısından çıkar',
            js: T => {
              for (const [tus, yon] of [
                ['ui_right', 1],
                ['ui_left', -1],
              ]) {
                const s = H.floor(T, 300);
                s.run(0.2, [tus]);
                s.step([]);
                s.step(['attack']);
                const m = s.get('bullets'),
                  p = m[m.length - 1].get('position'),
                  dx = (p.x - s.body.pos.x) * yon,
                  dy = p.y - s.body.pos.y; /* mermi aynı karede ilerlemiş olabilir */
                if (dx < 15 || dx > 26)
                  return (
                    (yon > 0 ? 'Sağa' : 'Sola') +
                    ' bakarken mermi 16 px önde başlamalı. Baktığın yöne göre ' +
                    Math.round(dx) +
                    ' px ileride çıktı.'
                  );
                if (Math.abs(dy + 4) > 0.6) return 'Mermi karakterin 4 px yukarısından çıkmalı.';
              }
              return true;
            },
          },
          {
            label: 'Sola bakarken mermi sola gider',
            js: T => {
              const s = H.floor(T, 300);
              s.run(0.2, ['ui_left']);
              s.step([]);
              s.step(['attack']);
              const m = s.get('bullets');
              const h = m[m.length - 1].get('velocity');
              return Math.abs(h.x + 520) < 0.01 ? true : 'Sola bakarken speed (-520, 0) olmalı';
            },
          },
        ],
        cozum: atesKod(2),
      },
      {
        baslik: 'Mermileri hareket ettir ve temizle',
        gorev: `<p>Her karede her mermi için: <code>m["position"] += m["velocity"] * delta</code> ve <code>m["lifetime"] -= delta</code>. Sonra diziyi <b>sondan başa</b> dolaşıp <code>"lifetime" <= 0</code> olanları <code>remove_at(i)</code> ile sil.</p>`,
        hints: [
          '<code>for m in bullets:</code> ile her mermiyi al, yerini ve ömrünü değiştir. Dizideki mermi de değişir.',
          'Silmek için: <code>for i in range(bullets.size() - 1, -1, -1):</code>',
          'Hedefe çarpan merminin ömrünü sahne 0 yapıyor. Aynı döngü onu da siler.',
        ],
        tests: [
          {
            label: "Mermi 0,2 sn'de ~104 px ilerler, 0,8 sn sonra silinir",
            js: T => {
              const s = H.floor(T, 200);
              s.step(['attack']);
              const x0 = mermi(T, s, 0).get('position').x;
              s.run(0.2, []);
              const dx = mermi(T, s, 0).get('position').x - x0;
              if (Math.abs(dx - 104) > 4) return "0,2 sn'de ~104 px gitmeli; gitti: " + dx.toFixed(1);
              s.run(0.8, []);
              return s.get('bullets').length === 0 ? true : 'Ömrü biten mermi diziden silinmeli';
            },
          },
          {
            label: 'Ömrü dışarıdan 0 yapılan mermi bir sonraki karede silinir',
            js: T => {
              const s = H.floor(T, 200);
              s.step(['attack']);
              mermi(T, s, 0).set('lifetime', T.f(0));
              s.step([]);
              return s.get('bullets').length === 0 ? true : 'İsabet eden mermi (lifetime 0) silinmeli';
            },
          },
        ],
        cozum: atesKod(3),
      },
      {
        baslik: 'Atış hızı ve mermi sınırı',
        gorev: `<p><code>const SHOOT_COOLDOWN = 0.25</code>, <code>const MAX_BULLETS = 5</code>, <code>var shot_cooldown_left = 0.0</code>. Ateş şartı: <code>attack</code> basılı <b>ve</b> <code>shot_cooldown_left <= 0</code> <b>ve</b> <code>bullets.size() < MAX_BULLETS</code>. Ateş edince <code>shot_cooldown_left = SHOOT_COOLDOWN</code>; her karede azalt.</p>`,
        hints: [
          'Şu an her karede bir mermi çıkıyor, yani saniyede 60. Araya 0,25 saniye bekleme koy.',
          'Sayacı azaltan satır, ateş eden satırdan önce gelsin.',
          'Şart üç parça: <code>Input.is_action_pressed("attack") and shot_cooldown_left &lt;= 0 and bullets.size() &lt; MAX_BULLETS</code>',
        ],
        tests: [
          {
            label: '0,6 sn basılı tutunca 3 mermi',
            js: T => {
              const s = H.floor(T, 100);
              s.run(0.6, ['attack']);
              const n = s.get('bullets').length;
              return n === 3 ? true : "0,6 sn'de 3 mermi olmalı (0, 0,25, 0,5 sn); oldu: " + n;
            },
          },
          {
            label: 'Dizide 5 mermi varken yenisi eklenmez',
            js: T => {
              const s = H.floor(T, 100);
              const a = [];
              for (let i = 0; i < 5; i++)
                a.push(H.dict(T, { position: T.v(0, 0), velocity: T.v(0, 0), lifetime: T.f(10) }));
              s.set('bullets', a);
              s.step(['attack']);
              const n = s.get('bullets').length;
              return n === 5 ? true : 'En fazla 5 mermi olmalı; oldu: ' + n;
            },
          },
        ],
        cozum: atesKod(4),
      },
    ],
    ozet: {
      oyun: 'Kıvılcım, toz ve uçuşan hasar sayıları da mermiye benzer. Hepsinin yeri, hızı ve kalan ömrü vardır.',
    },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump', 'attack'],
      level: LV(40, 11, a => {
        a.s(2, 9, 'P');
        a.s(10, 9, 'T');
        a.s(14, 8, 'T');
        a.h(17, 21, 7, '=');
        a.s(24, 6, 'T');
        a.s(27, 9, 'T');
        a.r(30, 7, 31, 9, '#');
        a.s(34, 9, 'T');
        a.s(35, 5, 'T');
        a.s(19, 6, 'C');
        a.s(37, 9, 'X');
      }),
    },
  };

  /* ================= 7) KAMERA ================= */
  const KAM_LV = LV(100, 14, a => {
    a.s(3, 12, 'P');
    for (let i = 0; i < 9; i++) {
      const x = 8 + i * 10,
        y = i % 2 ? 10 : 12;
      a.h(x, x + 3, y, i % 2 ? '=' : '#');
      a.s(x + 1, y - 1, 'C');
    }
    a.h(20, 22, 12, '^');
    a.h(50, 52, 12, '^');
    a.h(75, 77, 12, '^');
    a.s(97, 12, 'X');
  });
  function kameraKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 260.0',
      'const GRAVITY = 1400.0',
      'const JUMP_VELOCITY = -560.0',
      n >= 2 ? 'const CAMERA_FOLLOW = 5.0' : null,
      n >= 3 ? 'const LOOK_AHEAD = 0.35' : null,
      n >= 4 ? 'const SCREEN = Vector2(640, 360)' : null,
      n >= 4 ? 'const LEVEL_SIZE = Vector2(3200, 448)' : null,
      n >= 5 ? 'const SHAKE_DECAY = 1.5' : null,
      n >= 2 ? '' : null,
      n >= 2 ? 'var camera = Vector2(320, 180)' : null,
      n >= 5 ? 'var shake = 0.0' : null,
      ...(n >= 2
        ? [
            '',
            'func update_camera(target: Vector2, delta: float) -> Vector2:',
            ...(n >= 3
              ? [
                  '\tvar forward = target + Vector2(velocity.x * LOOK_AHEAD, 0)',
                  '\tcamera = camera.lerp(forward, 1.0 - exp(-CAMERA_FOLLOW * delta))',
                ]
              : ['\tcamera = camera.lerp(target, 1.0 - exp(-CAMERA_FOLLOW * delta))']),
            ...(n >= 4
              ? [
                  '\tcamera.x = clamp(camera.x, SCREEN.x / 2, LEVEL_SIZE.x - SCREEN.x / 2)',
                  '\tcamera.y = clamp(camera.y, SCREEN.y / 2, LEVEL_SIZE.y - SCREEN.y / 2)',
                ]
              : []),
            '\treturn camera',
          ]
        : []),
      '',
      'func _physics_process(delta):',
      ...(n >= 5 ? ['\tshake = max(shake - SHAKE_DECAY * delta, 0.0)'] : []),
      ...TEMEL.slice(0, 6),
      ...(n >= 5
        ? [
            '\tvar fall_speed = velocity.y',
            '\tmove_and_slide()',
            '\tif is_on_floor() and fall_speed > 600:',
            '\t\tshake = 0.6',
          ]
        : ['\tmove_and_slide()']),
    ]);
  }
  const kam = (T, s, k, h, d) => {
    s.set('camera', T.v(k[0], k[1]));
    const r = s.call('update_camera', [T.v(h[0], h[1]), T.f(d)]);
    if (!(r instanceof GD.V2)) throw new GD.GDError('update_camera bir Vector2 döndürmeli');
    return r;
  };
  const near = (r, x, y) => Math.abs(r.x - x) < 0.5 && Math.abs(r.y - y) < 0.5;
  const KAMERA = {
    id: 'kamera',
    ch: 'm',
    title: 'Kamera: yumuşak takip, ileri bakış, sarsıntı',
    konu: '<p>Kamera, ekranda bölümün neresini göreceğini belirler. Onu oyuncuya yapıştırırsan her zıplamada bütün ekran sallanır.</p><p>Bu derste kamerayı sen yöneteceksin. Sahne her karede <code>update_camera(target, delta)</code> fonksiyonunu çağırır, ekranı da verdiğin yere ortalar. Dört parça ekleyeceksin:</p><ul><li><b>Yumuşak takip:</b> Kamera hedefe yavaş yavaş yaklaşır.</li><li><b>İleri bakış:</b> Koşarken kamera biraz öne kayar, oyuncu önünü daha erken görür.</li><li><b>Sınırlar:</b> Kamera bölümün dışındaki boşluğu göstermez.</li><li><b>Sarsıntı:</b> Yere sert inince ekran kısa süre sallanır.</li></ul><p>Yumuşak takip bu satırla olur:</p><pre>camera = camera.lerp(target, 1.0 - exp(-CAMERA_FOLLOW * delta))</pre><p>Kamera her karede kalan yolun bir kısmını gider. <code>exp</code> sayesinde hızı her ekranda aynı olur, bunu yumuşatma dersinde görmüştün.</p><p>Sarsıntıyı <code>shake</code> tutar, 0 ile 1 arasında bir sayıdır. Sahne ekranı <code>14 × shake²</code> piksel kadar titretir.</p><p>Bölüm 3200 px genişliğinde, yani 5 ekran.</p>',
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Temel hareket',
        gorev: temelGorev('260.0', '1400.0', '-560.0'),
        hints: temelHints,
        tests: temelTests(260, 1400, -560),
        cozum: kameraKod(1),
      },
      {
        baslik: 'Yumuşak takip',
        gorev: `<p><code>const CAMERA_FOLLOW = 5.0</code>, <code>var camera = Vector2(320, 180)</code>. <code>func update_camera(target: Vector2, delta: float) -> Vector2:</code> → <code>camera = camera.lerp(target, CAMERA_FOLLOW * delta)</code> ve <code>camera</code>'yı döndür.</p>`,
        hints: [
          '<code>a.lerp(b, t)</code> a ile b arasında bir yer verir. <code>t</code> 0 ise a, 1 ise b.',
          'Oran şu olsun: <code>1.0 - exp(-CAMERA_FOLLOW * delta)</code>.',
          'Son satıra <code>return camera</code> yazmayı unutma.',
        ],
        tests: [
          {
            label: 'kamera (1000,200) → hedef (1100,200), delta 0.1 → (1039.3, 200)',
            js: T => {
              const s = H.floor(T);
              const r = kam(T, s, [1000, 200], [1100, 200], 0.1);
              return near(r, 1039.35, 200) ? true : '(1039.3, 200) bekleniyordu; gelen ' + GD.gstr(r);
            },
          },
        ],
        cozum: kameraKod(2),
      },
      {
        baslik: 'İleri bakış',
        gorev: `<p><code>const LOOK_AHEAD = 0.35</code>. Hedefe yatay hızın 0,35 saniyelik yolunu ekle: <code>target + Vector2(velocity.x * LOOK_AHEAD, 0)</code>, lerp'i bu noktaya yap.</p>`,
        hints: [
          'Karakterin hızı <code>velocity</code> içinde. Onu <code>update_camera</code> içinde de kullanabilirsin.',
          'Hız çarpı süre, karakterin gideceği yolu verir. Sana sadece x lazım.',
          '<code>var forward = target + Vector2(velocity.x * LOOK_AHEAD, 0)</code>',
        ],
        tests: [
          {
            label: 'Düşerken kamera dikeyde ileri bakmaz',
            js: T => {
              const s = H.floor(T);
              s.set('velocity', T.v(0, 400));
              const r = kam(T, s, [1000, 200], [1000, 200], 0.1);
              return near(r, 1000, 200)
                ? true
                : 'Hız sadece dikeydeyken kamera yerinde kalmalı, ' + GD.gstr(r) + ' oldu.';
            },
          },
          {
            label: 'velocity.x = 200 iken kamera 70 px ileriye bakar (0,1 sn sonra 1027.5)',
            js: T => {
              const s = H.floor(T);
              s.set('velocity', T.v(200, 0));
              const r = kam(T, s, [1000, 200], [1000, 200], 0.1);
              return near(r, 1027.54, 200) ? true : '(1027.5, 200) bekleniyordu; gelen ' + GD.gstr(r);
            },
          },
        ],
        cozum: kameraKod(3),
      },
      {
        baslik: 'Seviye sınırları',
        gorev: `<p><code>const SCREEN = Vector2(640, 360)</code>, <code>const LEVEL_SIZE = Vector2(3200, 448)</code>. Lerp'ten sonra kameranın x'ini <code>SCREEN.x / 2</code> ile <code>LEVEL_SIZE.x - SCREEN.x / 2</code> arasına, y'sini de benzer şekilde sınırla (<code>clamp</code>).</p>`,
        hints: [
          'Kamera sol kenardan en az yarım ekran uzakta durmalı.',
          '<code>camera.x = clamp(camera.x, SCREEN.x / 2, LEVEL_SIZE.x - SCREEN.x / 2)</code>',
          'y için de aynısını yap. 180 ile 268 arasında kalmalı.',
        ],
        tests: [
          {
            label: 'Dört kenarda da kamera seviye dışına taşmaz',
            js: T => {
              const s = H.floor(T);
              let r = kam(T, s, [400, 200], [0, 200], 0.1);
              if (!near(r, 320, 200)) return 'Sol sınır: (320, 200) bekleniyordu; gelen ' + GD.gstr(r);
              r = kam(T, s, [3000, 200], [3300, 200], 0.1);
              if (!near(r, 2880, 200)) return 'Sağ sınır: (2880, 200) bekleniyordu; gelen ' + GD.gstr(r);
              r = kam(T, s, [1000, 200], [1000, 0], 0.1);
              if (!near(r, 1000, 180)) return 'Üst sınır: (1000, 180) bekleniyordu; gelen ' + GD.gstr(r);
              r = kam(T, s, [1000, 250], [1000, 448], 0.1);
              return near(r, 1000, 268) ? true : 'Alt sınır: (1000, 268) bekleniyordu; gelen ' + GD.gstr(r);
            },
          },
        ],
        cozum: kameraKod(4),
      },
      {
        baslik: 'Sert inişte sarsıntı',
        gorev: `<p><code>var shake = 0.0</code>, <code>const SHAKE_DECAY = 1.5</code>. <code>_physics_process</code> başında <code>shake = max(shake - SHAKE_DECAY * delta, 0.0)</code>. <code>move_and_slide()</code>'dan hemen önce <code>var fall_speed = velocity.y</code> sakla; sonrasında yere indiysen ve <code>fall_speed > 600</code> ise <code>shake = 0.6</code>.</p>`,
        hints: [
          "<code>move_and_slide()</code>'dan önce <code>velocity.y</code>'yi bir değişkene koy.",
          'Sonra bak: <code>if is_on_floor() and fall_speed &gt; 600: shake = 0.6</code>',
          "<code>shake</code>'i her karede azalt. <code>max</code> ile 0'ın altına inmesini engelle.",
        ],
        tests: [
          {
            label: 'Sarsıntı yere çarpınca başlar, havada değil',
            js: T => {
              const s = T.sim({ level: TL.flat, x: 400, y: 60 });
              let erken = false;
              s.run(1.2, [], x => {
                if (!x.body.floor && GD.num(x.get('shake')) > 0) erken = true;
              });
              return erken ? 'Karakter daha yere değmeden ekran sallanmaya başladı.' : true;
            },
          },
          {
            label: 'shake saniyede 1,5 hızla söner',
            js: T => {
              const s = H.floor(T);
              s.set('shake', T.f(1));
              s.run(0.2, []);
              const v = GD.num(s.get('shake'));
              if (v < 0.68 || v > 0.72) return '0,2 sn sonra ~0,7 bekleniyordu; şu an ' + v.toFixed(3);
              s.run(1, []);
              return GD.num(s.get('shake')) === 0 ? true : "Sarsıntı 0'da durmalı (negatife inmemeli)";
            },
          },
          {
            label: 'Yüksekten düşünce sarsıntı oluşur, normal zıplamanın inişinde (~560) oluşmaz',
            js: T => {
              let s = T.sim({ level: TL.flat, x: 400, y: 60 });
              let mx = 0;
              s.run(1.2, [], x => {
                mx = Math.max(mx, GD.num(x.get('shake')));
              });
              if (mx < 0.5) return 'Yüksekten düşünce shake 0.6 olmalı';
              s = H.floor(T);
              mx = 0;
              s.step(['jump']);
              s.run(1, [], x => {
                mx = Math.max(mx, GD.num(x.get('shake')));
              });
              return mx === 0 ? true : 'Normal zıplamanın inişi (hız ~560) bile sarsıyor; eşik 600 değil mi?';
            },
          },
        ],
        cozum: kameraKod(5),
      },
    ],
    ozet: {
      oyun: "Godot'nun Camera2D node'unda yumuşak takip ve sınırlar hazır gelir. İleri bakışı genelde kendin yazarsın.",
    },
    vis: { kind: 'stage', buttons: ['ui_left', 'ui_right', 'jump'], level: KAM_LV },
  };
  if (KAM_LV[0].length * 32 !== 3200 || KAM_LV.length * 32 !== 448) throw new Error('kamera seviyesi boyutu');

  /* ================= 8) DÜŞMAN ================= */
  function dusmanKod(n) {
    const L = [
      'extends CharacterBody2D',
      '',
      'const SPEED = 220.0',
      'const GRAVITY = 1500.0',
      'const JUMP_VELOCITY = -560.0',
    ];
    if (n >= 2) L.push('', 'const PATROL_DISTANCE = 96.0', 'const PATROL_SPEED = 60.0');
    if (n >= 3) L.push('const SIGHT_RANGE = 160.0', 'const LOSE_RANGE = 220.0', 'const CHASE_SPEED = 130.0');
    if (n >= 4) L.push('const ATTACK_RANGE = 28.0', 'const ATTACK_TIME = 0.6');
    if (n >= 5) L.push('const RETURN_SPEED = 80.0');
    if (n >= 2) {
      L.push(
        '',
        'enum State { PATROL, CHASE, ATTACK, RETURN }',
        '',
        'func update_enemy(d: Dictionary, player: Vector2, delta: float):',
      );
      if (n >= 3)
        L.push(
          '\tvar difference = player - d["position"]',
          '\tvar can_see = abs(difference.x) < SIGHT_RANGE and abs(difference.y) < 48',
          '\tvar is_lost = abs(difference.x) > LOSE_RANGE or abs(difference.y) >= 48',
        );
      L.push('\tmatch d["state"]:', '\t\tState.PATROL:');
      const dev = [
        'if d["position"].x > d["start"].x + PATROL_DISTANCE:',
        '\td["direction"] = -1',
        'elif d["position"].x < d["start"].x - PATROL_DISTANCE:',
        '\td["direction"] = 1',
        'd["velocity"] = Vector2(d["direction"] * PATROL_SPEED, 0)',
      ];
      if (n >= 3) {
        L.push('\t\t\tif can_see:', '\t\t\t\td["state"] = State.CHASE', '\t\t\telse:');
        dev.forEach(l => L.push('\t\t\t\t' + l));
      } else dev.forEach(l => L.push('\t\t\t' + l));
      if (n >= 3) {
        L.push(
          '\t\tState.CHASE:',
          '\t\t\tif is_lost:',
          n >= 5 ? '\t\t\t\td["state"] = State.RETURN' : '\t\t\t\td["state"] = State.PATROL',
        );
        if (n >= 4)
          L.push(
            '\t\t\telif abs(difference.x) < ATTACK_RANGE:',
            '\t\t\t\td["state"] = State.ATTACK',
            '\t\t\t\td["time"] = 0.0',
            '\t\t\t\td["velocity"] = Vector2.ZERO',
          );
        L.push('\t\t\telse:', '\t\t\t\td["velocity"] = Vector2(sign(difference.x) * CHASE_SPEED, 0)');
      }
      if (n >= 4)
        L.push(
          '\t\tState.ATTACK:',
          '\t\t\td["velocity"] = Vector2.ZERO',
          '\t\t\td["time"] += delta',
          '\t\t\tif d["time"] >= ATTACK_TIME:',
          '\t\t\t\td["state"] = State.CHASE',
        );
      if (n >= 5)
        L.push(
          '\t\tState.RETURN:',
          '\t\t\tif can_see:',
          '\t\t\t\td["state"] = State.CHASE',
          '\t\t\telif abs(d["position"].x - d["start"].x) < 4:',
          '\t\t\t\td["state"] = State.PATROL',
          '\t\t\t\td["velocity"] = Vector2.ZERO',
          '\t\t\telse:',
          '\t\t\t\td["velocity"] = Vector2(sign(d["start"].x - d["position"].x) * RETURN_SPEED, 0)',
        );
    }
    L.push('', 'func _physics_process(delta):', ...TEMEL);
    return J(L);
  }
  const DD = (konum, bas, durum, yon) =>
    `var d = {"position": Vector2(${konum}), "velocity": Vector2.ZERO, "state": State.${durum}, "start": Vector2(${bas}), "time": 0.0, "direction": ${yon == null ? 1 : yon}}`;
  const DUSMAN = {
    id: 'dusman',
    ch: 'm',
    title: 'Enemy AI: state machine',
    konu: `<p>Oyundaki düşmanların çoğu bir <b>state machine</b> ile çalışır. Düşman her an tek bir durumdadır ve o durumun kodu ne yapacağını söyler.</p><p>Bizim düşmanın dört durumu var:</p><ul><li><b>PATROL:</b> Başladığı yerin 96 px sağı ile solu arasında gezer.</li><li><b>CHASE:</b> Seni görünce sana koşar. 160 px'ten yakın ve aynı katta olman lazım. Bırakması için 220 px'ten uzağa kaçman gerekir.</li><li><b>ATTACK:</b> Çok yaklaşınca durur ve saldırır.</li><li><b>RETURN:</b> Seni kaybedince başladığı yere döner, sonra yine gezer.</li></ul><pre>match d["state"]:
    State.PATROL:
        if can_see:
            d["state"] = State.CHASE</pre><p>Bu kod şunu diyor: devriyedeyken oyuncuyu görürsen kovalamaya geç.</p><p>Sahne her düşman için <code>d</code> adında bir sözlük tutar. İçinde <code>"position"</code>, <code>"velocity"</code>, <code>"state"</code>, <code>"start"</code>, <code>"time"</code> ve <code>"direction"</code> var. Sahne her karede <code>update_enemy(d, player, delta)</code> fonksiyonunu çağırır. Sen hızı ve durumu değiştirirsin, düşmanı sahne yürütür. Durumun adını da başının üstünde görürsün.</p><p>Godot'da her düşman genelde kendi sahnesi ve kendi koduyla gelir, onu ileride göreceksin. Durumlar orada da böyle çalışır.</p>`,
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Oyuncu hareketi',
        gorev:
          temelGorev('220.0', '1500.0', '-560.0') +
          '<p>Düşmanı deneyebilmen için oyuncunun yürüyüp zıplayabilmesi lazım.</p>',
        hints: temelHints,
        tests: temelTests(220, 1500, -560),
        cozum: dusmanKod(1),
      },
      {
        baslik: 'Devriye',
        gorev: `<p><code>enum State { PATROL, CHASE, ATTACK, RETURN }</code>, <code>const PATROL_DISTANCE = 96.0</code>, <code>const PATROL_SPEED = 60.0</code>. <code>func update_enemy(d: Dictionary, player: Vector2, delta: float):</code> içinde <code>match d["state"]:</code> kur. <code>State.PATROL</code> dalında: önce sınırları kontrol et (başlangıcın 96 px sağını geçtiyse <code>d["direction"] = -1</code>, 96 px solunu geçtiyse <code>1</code>), sonra <code>d["velocity"] = Vector2(d["direction"] * PATROL_SPEED, 0)</code>.</p>`,
        hints: [
          'Düşmanın yeri <code>d["position"].x</code>, başladığı yer <code>d["start"].x</code>.',
          'Sağ sınır için: <code>if d["position"].x &gt; d["start"].x + PATROL_DISTANCE: d["direction"] = -1</code>. Sol sınır için: <code>elif ... &lt; d["start"].x - PATROL_DISTANCE: d["direction"] = 1</code>.',
          'Önce sınıra bak, sonra hızı yaz. Böylece düşman hemen döner.',
        ],
        tests: [
          {
            run:
              DD('200, 300', '200, 300', 'PATROL') + '\nupdate_enemy(d, Vector2(1000, 300), 0.1)\nreturn d["velocity"]',
            eq: 'Vector2(60, 0)',
            label: 'Devriyede direction yönünde 60 hızla gider',
          },
          {
            run:
              DD('200, 300', '200, 300', 'PATROL', -1) +
              '\nupdate_enemy(d, Vector2(1000, 300), 0.1)\nreturn d["velocity"]',
            eq: 'Vector2(-60, 0)',
            label: 'Sola giderken yarı yolda dönmez',
          },
          {
            run:
              DD('300, 300', '200, 300', 'PATROL') +
              '\nupdate_enemy(d, Vector2(1000, 300), 0.1)\nreturn [d["direction"], d["velocity"]]',
            eq: '[-1, Vector2(-60, 0)]',
            label: 'Sağ sınırı geçince geri döner',
          },
          {
            run:
              DD('100, 300', '200, 300', 'PATROL', -1) +
              '\nupdate_enemy(d, Vector2(1000, 300), 0.1)\nreturn d["direction"]',
            eq: '1',
            label: 'Sol sınırı geçince sağa döner',
          },
        ],
        cozum: dusmanKod(2),
      },
      {
        baslik: 'Görüş ve kovalama',
        gorev: `<p><code>const SIGHT_RANGE = 160.0</code>, <code>const LOSE_RANGE = 220.0</code>, <code>const CHASE_SPEED = 130.0</code>. Fonksiyonun başında <code>var difference = player - d["position"]</code> ve <code>var can_see = abs(difference.x) < SIGHT_RANGE and abs(difference.y) < 48</code>. PATROL'da görüyorsa <code>State.CHASE</code>'e geç. CHASE'de oyuncuya doğru <code>sign(difference.x) * CHASE_SPEED</code> ile koş; oyuncu <code>LOSE_RANGE</code>'den uzaksa ya da başka kattaysa şimdilik PATROL'a dön.</p>`,
        hints: [
          '<code>abs(difference.y) &lt; 48</code> aynı katta olduğunuzu söyler. Düşman üst kattaki oyuncuyu görmesin.',
          'PATROL kısmında: <code>if can_see: d["state"] = State.CHASE</code>. <code>else:</code> altında eski devriye kodu kalsın.',
          'CHASE kısmında bırakma şartı farklı: <code>var is_lost = abs(difference.x) &gt; LOSE_RANGE or abs(difference.y) &gt;= 48</code>. Sonra <code>if is_lost: ... else: d["velocity"] = Vector2(sign(difference.x) * CHASE_SPEED, 0)</code>',
        ],
        tests: [
          {
            run:
              DD('200, 300', '200, 300', 'PATROL') +
              '\nupdate_enemy(d, Vector2(300, 300), 0.1)\nupdate_enemy(d, Vector2(300, 300), 0.1)\nreturn [d["state"], d["velocity"]]',
            eq: '[State.CHASE, Vector2(130, 0)]',
            label: 'Oyuncu 100 px sağdaysa kovalar',
          },
          {
            run: DD('200, 300', '200, 300', 'PATROL') + '\nupdate_enemy(d, Vector2(300, 400), 0.1)\nreturn d["state"]',
            eq: 'State.PATROL',
            label: 'Farklı kattaki oyuncuyu görmez',
          },
          {
            run:
              DD('200, 300', '200, 300', 'CHASE') +
              '\nupdate_enemy(d, Vector2(600, 300), 0.1)\nreturn d["state"] != State.CHASE',
            eq: 'true',
            label: 'Oyuncu uzaklaşınca kovalamayı bırakır',
          },
          {
            run:
              DD('200, 300', '200, 300', 'CHASE') +
              '\nupdate_enemy(d, Vector2(400, 300), 0.1)\nvar a = d["state"]\nupdate_enemy(d, Vector2(425, 300), 0.1)\nreturn [a, d["state"] != State.CHASE]',
            eq: '[State.CHASE, true]',
            label: '200 px uzaktayken hâlâ kovalar, 225 px olunca bırakır',
          },
          {
            run:
              DD('200, 300', '200, 300', 'CHASE') +
              '\nupdate_enemy(d, Vector2(300, 400), 0.1)\nreturn d["state"] != State.CHASE',
            eq: 'true',
            label: 'Başka kata geçince kovalamayı bırakır',
          },
        ],
        cozum: dusmanKod(3),
      },
      {
        baslik: 'Saldırı',
        gorev: `<p><code>const ATTACK_RANGE = 28.0</code>, <code>const ATTACK_TIME = 0.6</code>. CHASE'de yatay mesafe 28'den azsa <code>State.ATTACK</code>'a geç, <code>d["time"] = 0.0</code> ve hızı sıfırla. ATTACK dalında: hız sıfır, <code>d["time"] += delta</code>; 0,6'ya ulaşınca CHASE'e dön.</p>`,
        hints: [
          'CHASE kısmındaki <code>if/else</code> arasına bir şart daha ekle: <code>elif abs(difference.x) &lt; ATTACK_RANGE:</code>',
          '<code>match</code> içine yeni bir kısım aç: <code>State.ATTACK:</code>',
          'Orada hızı 0 yap, süreyi artır. Süre <code>ATTACK_TIME</code> olunca <code>CHASE</code> durumuna dön.',
        ],
        tests: [
          {
            run:
              DD('200, 300', '200, 300', 'CHASE') +
              '\nupdate_enemy(d, Vector2(220, 300), 0.1)\nvar a = [d["state"], d["velocity"]]\nupdate_enemy(d, Vector2(220, 300), 0.7)\nreturn [a, d["state"]]',
            eq: '[[State.ATTACK, Vector2.ZERO], State.CHASE]',
            label: 'Yakında saldırır, süre dolunca tekrar kovalar',
          },
          {
            run:
              DD('200, 300', '200, 300', 'CHASE') +
              '\nd["time"] = 5.0\nupdate_enemy(d, Vector2(220, 300), 0.1)\nupdate_enemy(d, Vector2(220, 300), 0.3)\nreturn d["state"]',
            eq: 'State.ATTACK',
            label: 'Saldırıya her girişte 0,6 saniyeyi baştan sayar',
          },
        ],
        cozum: dusmanKod(4),
      },
      {
        baslik: 'Geri dönüş',
        gorev: `<p><code>const RETURN_SPEED = 80.0</code>. CHASE'de oyuncuyu kaybedince PATROL yerine <code>State.RETURN</code>'e geç. RETURN dalı: oyuncuyu yeniden görürse CHASE; başlangıca 4 px'ten yakınsa PATROL (hız sıfır); değilse başlangıca doğru <code>RETURN_SPEED</code> ile git.</p>`,
        hints: [
          'Eve giden yön: <code>sign(d["start"].x - d["position"].x)</code>.',
          'Eve vardı mı? <code>abs(d["position"].x - d["start"].x) &lt; 4</code>.',
          'RETURN kısmı üç parça: seni görürse kovala, eve vardıysa devriyeye geç, değilse yürü. <code>if / elif / else</code> yeter.',
        ],
        tests: [
          {
            run: DD('300, 300', '100, 300', 'RETURN') + '\nupdate_enemy(d, Vector2(380, 300), 0.1)\nreturn d["state"]',
            eq: 'State.CHASE',
            label: 'Dönerken seni görürse yine kovalar',
          },
          {
            run:
              DD('200, 300', '100, 300', 'CHASE') +
              '\nupdate_enemy(d, Vector2(600, 300), 0.1)\nvar a = d["state"]\nupdate_enemy(d, Vector2(600, 300), 0.1)\nreturn [a, d["velocity"]]',
            eq: '[State.RETURN, Vector2(-80, 0)]',
            label: 'Oyuncu kaçınca başlangıca döner',
          },
          {
            run: DD('102, 300', '100, 300', 'RETURN') + '\nupdate_enemy(d, Vector2(600, 300), 0.1)\nreturn d["state"]',
            eq: 'State.PATROL',
            label: 'Başlangıca varınca devriyeye başlar',
          },
        ],
        cozum: dusmanKod(5),
      },
    ],
    ozet: { oyun: 'Boss savaşındaki 1., 2. ve 3. evreler de birer durumdur.' },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      enumName: 'State',
      level: LV(44, 11, a => {
        a.s(2, 9, 'P');
        a.s(14, 9, 'E');
        a.h(19, 25, 6, '#');
        a.s(22, 5, 'E');
        a.s(30, 9, 'E');
        a.s(22, 3, 'C');
        a.s(36, 9, 'C');
        a.s(41, 9, 'X');
        a.h(16, 17, 8, '=');
      }),
    },
  };

  /* ================= 9) TOPLAMA ================= */
  function toplamaKod(n) {
    return J([
      'extends CharacterBody2D',
      '',
      'const SPEED = 220.0',
      'const GRAVITY = 1500.0',
      'const JUMP_VELOCITY = -560.0',
      n >= 3 ? 'const COMBO_TIME = 1.5' : null,
      n >= 4 ? '' : null,
      n >= 4 ? 'signal score_changed(new_score)' : null,
      n >= 2 ? '' : null,
      n >= 2 ? 'var score = 0' : null,
      n >= 3 ? 'var combo = 0' : null,
      n >= 3 ? 'var combo_time_left = 0.0' : null,
      ...(n >= 2
        ? [
            '',
            'func coin_collected():',
            ...(n >= 3
              ? [
                  '\tif combo_time_left > 0:',
                  '\t\tcombo += 1',
                  '\telse:',
                  '\t\tcombo = 1',
                  '\tcombo_time_left = COMBO_TIME',
                  '\tscore += 10 * combo',
                ]
              : ['\tscore += 10']),
            ...(n >= 4 ? ['\tscore_changed.emit(score)'] : []),
          ]
        : []),
      '',
      'func _physics_process(delta):',
      ...(n >= 3 ? ['\tif combo_time_left > 0:', '\t\tcombo_time_left -= delta', '\telse:', '\t\tcombo = 0'] : []),
      ...TEMEL,
    ]);
  }
  const TOPLAMA = {
    id: 'toplama',
    ch: 'm',
    title: "Toplama, kombo ve signal'ler",
    konu: `<p><b>Kombo</b>, art arda yapılan işlere fazladan puan vermektir. İlk para 10, hemen ardından gelen 20, sonraki 30 puan versin. Oyuncu paraları hızlı toplamak ister.</p><pre>if combo_time_left &gt; 0:    # süre dolmadan yeni para
    combo += 1
else:
    combo = 1
score += 10 * combo</pre><p>Süre dolmadan para gelirse <code>combo</code> 1 artar. Süre dolduysa kombo baştan başlar. Puan da komboyla çarpılır.</p><p>Puan değişince ekrandaki yazının ve sesin haberi olmalı. Bunu önceki derste gördüğün <b>signal</b> ile yaparsın. Karakter "puanım değişti" diye haber verir, isteyen dinler. Yeni bir ses eklerken karakterin koduna dokunmazsın.</p><p>Karakter paraya değince sahne senin <code>coin_collected()</code> fonksiyonunu çağırır, ekranda da <code>score</code> görünür.</p>`,
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Oyuncu hareketi',
        gorev: temelGorev('220.0', '1500.0', '-560.0'),
        hints: temelHints,
        tests: temelTests(220, 1500, -560),
        cozum: toplamaKod(1),
      },
      {
        baslik: 'Puan',
        gorev: `<p><code>var score = 0</code> ve <code>func coin_collected():</code> → <code>score += 10</code>.</p>`,
        hints: [
          'Fonksiyonun parantezi boş kalacak.',
          'Fonksiyonu sen çağırma, sahne çağırıyor. Sadece içini yaz.',
          '<code>func coin_collected():</code> altına tek satır: <code>score += 10</code>.',
        ],
        tests: [
          {
            run: 'var before = score\ncoin_collected()\nreturn [before, score]',
            eq: '[0, 10]',
            label: "Puan 0'dan başlar, bir para 10 puan",
          },
        ],
        cozum: toplamaKod(2),
      },
      {
        baslik: 'Kombo',
        gorev: `<p><code>const COMBO_TIME = 1.5</code>, <code>var combo = 0</code>, <code>var combo_time_left = 0.0</code>. <code>coin_collected</code>: <code>combo_time_left > 0</code> ise <code>combo += 1</code>, değilse <code>combo = 1</code>; sonra <code>combo_time_left = COMBO_TIME</code> ve <code>score += 10 * combo</code>. <code>_physics_process</code>: <code>combo_time_left > 0</code> ise azalt, değilse <code>combo = 0</code>.</p>`,
        hints: [
          'Üç hızlı para toplam 60 puan etmeli: 10 + 20 + 30.',
          'Süreyi her parada yeniden doldur. Yoksa kombo 1,5 saniyede biter.',
          "Süreyi <code>_physics_process</code>'in en başında azalt.",
        ],
        tests: [
          {
            run: 'coin_collected()\ncoin_collected()\ncoin_collected()\nreturn score',
            eq: '60',
            label: 'Art arda 3 para: 10 + 20 + 30',
          },
          {
            label: 'Arada 1,2 sn geçerse kombo sürer',
            js: T => {
              const s = H.floor(T);
              s.call('coin_collected');
              s.run(1.2, []);
              s.call('coin_collected');
              const p = GD.num(s.get('score'));
              return p === 30 ? true : '1,2 saniye sonra gelen ikinci para 20 puan vermeli, toplam 30. Şu an ' + p;
            },
          },
          {
            label: 'Arada 2 sn geçerse kombo sıfırlanır',
            js: T => {
              const s = H.floor(T);
              s.call('coin_collected');
              s.run(2, []);
              s.call('coin_collected');
              const p = GD.num(s.get('score')),
                k = GD.num(s.get('combo'));
              return p === 20 && k === 1 ? true : 'puan 20 ve kombo 1 bekleniyordu; puan ' + p + ', kombo ' + k;
            },
          },
        ],
        cozum: toplamaKod(3),
      },
      {
        baslik: 'Signal',
        gorev: `<p><code>signal score_changed(new_score)</code> tanımla ve <code>coin_collected</code>'in sonunda <code>score_changed.emit(score)</code> yap.</p>`,
        hints: [
          "Signal'i en üstte, fonksiyonların dışında tanımla.",
          "Yeni puanı <code>emit</code>'in parantezine yaz, dinleyenlere o gider.",
          '<code>score_changed.emit(score)</code> satırı, puanı artıran satırın altında dursun.',
        ],
        tests: [
          {
            run: 'var received = []\nscore_changed.connect(func(p): received.append(p))\ncoin_collected()\ncoin_collected()\nreturn received',
            eq: '[10, 30]',
            label: 'Dinleyici her yeni puanı alır',
          },
        ],
        cozum: toplamaKod(4),
      },
    ],
    ozet: { oyun: 'Dövüş oyunlarındaki vuruş zinciri de aynı sayaçla çalışır: her vuruş süreyi yeniden doldurur.' },
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      level: LV(40, 11, a => {
        a.s(2, 9, 'P');
        a.h(5, 10, 9, 'C');
        a.h(13, 18, 7, '=');
        a.h(13, 18, 6, 'C');
        [21, 22, 23, 24, 25].forEach((x, i) => a.s(x, 8 - (i < 3 ? i : 4 - i), 'C'));
        a.h(28, 33, 9, 'C');
        a.s(37, 9, 'X');
      }),
    },
  };

  /* ================= 10) ZİNDAN (odalar + koridorlar) ================= */
  function zindanKod(n) {
    const L = ['extends Node'];
    if (n >= 5) L.push('', 'const MAX_ROOMS = 12');
    L.push(
      '',
      'func empty_map(width: int, height: int) -> Array:',
      '\tvar map = []',
      '\tfor y in height:',
      '\t\tvar row = []',
      '\t\tfor x in width:',
      '\t\t\trow.append(1)',
      '\t\tmap.append(row)',
      '\treturn map',
    );
    if (n >= 2)
      L.push(
        '',
        '# room = [x, y, width, height]',
        'func carve_room(map: Array, room: Array):',
        '\tfor y in range(room[1], room[1] + room[3]):',
        '\t\tfor x in range(room[0], room[0] + room[2]):',
        '\t\t\tmap[y][x] = 0',
      );
    if (n >= 3)
      L.push(
        '',
        'func overlaps(a: Array, b: Array) -> bool:',
        '\treturn a[0] <= b[0] + b[2] and a[0] + a[2] >= b[0] and a[1] <= b[1] + b[3] and a[1] + a[3] >= b[1]',
      );
    if (n >= 4)
      L.push(
        '',
        'func corridor(map: Array, a: Vector2i, b: Vector2i):',
        '\tfor x in range(min(a.x, b.x), max(a.x, b.x) + 1):',
        '\t\tmap[a.y][x] = 0',
        '\tfor y in range(min(a.y, b.y), max(a.y, b.y) + 1):',
        '\t\tmap[y][b.x] = 0',
      );
    if (n >= 5)
      L.push(
        '',
        'func center(room: Array) -> Vector2i:',
        '\treturn Vector2i(room[0] + room[2] / 2, room[1] + room[3] / 2)',
        '',
        'func dungeon(width: int, height: int, attempts: int) -> Array:',
        '\tvar map = empty_map(width, height)',
        '\tvar rooms = []',
        '\tfor i in attempts:',
        '\t\tif rooms.size() >= MAX_ROOMS:',
        '\t\t\tbreak',
        '\t\tvar w = randi_range(4, 9)',
        '\t\tvar h = randi_range(3, 6)',
        '\t\tvar room = [randi_range(1, width - w - 1), randi_range(1, height - h - 1), w, h]',
        '\t\tvar empty = true',
        '\t\tfor o in rooms:',
        '\t\t\tif overlaps(room, o):',
        '\t\t\t\tempty = false',
        '\t\t\t\tbreak',
        '\t\tif not empty:',
        '\t\t\tcontinue',
        '\t\tcarve_room(map, room)',
        '\t\tif rooms.size() > 0:',
        '\t\t\tcorridor(map, center(rooms[-1]), center(room))',
        '\t\trooms.append(room)',
        '\treturn map',
      );
    return J(L);
  }
  function cellsZero(g) {
    const r = [];
    g.forEach((row, y) =>
      row.forEach((v, x) => {
        if (v === 0) r.push(x + ',' + y);
      }),
    );
    return r;
  }
  function zindanCheck(T) {
    const g = T.js(T.val('seed(3)\nreturn dungeon(48, 27, 900)'));
    if (!Array.isArray(g) || g.length !== 27 || g.some(r => !Array.isArray(r) || r.length !== 48))
      return '27 satır × 48 sütun bekleniyordu';
    for (let x = 0; x < 48; x++) if (g[0][x] !== 1 || g[26][x] !== 1) return 'Üst ve alt kenar hep duvar olmalı';
    for (let y = 0; y < 27; y++) if (g[y][0] !== 1 || g[y][47] !== 1) return 'Sol ve sağ kenar hep duvar olmalı';
    const z = cellsZero(g);
    if (z.length < 120) return 'Çok az zemin (' + z.length + '); en az birkaç oda bekleniyordu';
    const set = new Set(z),
      seen = new Set([z[0]]),
      q = [z[0]];
    while (q.length) {
      const [x, y] = q.shift().split(',').map(Number);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = x + dx + ',' + (y + dy);
        if (set.has(k) && !seen.has(k)) {
          seen.add(k);
          q.push(k);
        }
      }
    }
    if (seen.size !== set.size)
      return 'Bütün zemin birbirine bağlı olmalı; ' + (set.size - seen.size) + ' kare ulaşılamaz';
    return true;
  }
  /* Birleşen odalar haritadan sayılamaz. Yalnız bir oda açılabilecek bir durum kurulur: geriye tek bir dolu dikdörtgen kalmalı, fazlası koridorla şekli bozar. */
  function tekOda(T, kur, hic, cok) {
    for (let t = 1; t <= 5; t++) {
      const c = GDEngine.fresh(GD.parse(T.src), 0, null);
      kur(c);
      const z = cellsZero(T.js(GD.runIn(c.rt, c.inst, 'seed(' + t + ')\nreturn dungeon(48, 27, 60)'))).map(k =>
        k.split(',').map(Number),
      );
      if (!z.length) return hic;
      const X = z.map(p => p[0]),
        Y = z.map(p => p[1]),
        w = Math.max(...X) - Math.min(...X) + 1,
        h = Math.max(...Y) - Math.min(...Y) + 1;
      if (z.length !== w * h || w > 9 || h > 6) return cok;
    }
    return true;
  }
  /* iki odalı haritada ikinci oda birinciye bağlı mı */
  function zindanBagli(T) {
    for (let t = 1; t <= 12; t++) {
      const c = GDEngine.fresh(GD.parse(T.src), 0, null);
      c.cls.consts.set('MAX_ROOMS', 2);
      const z = new Set(cellsZero(T.js(GD.runIn(c.rt, c.inst, 'seed(' + t + ')\nreturn dungeon(48, 27, 60)')))),
        q = [[...z][0]],
        g = new Set(q);
      while (q.length) {
        const [x, y] = q.pop().split(',').map(Number);
        for (const k of [x + 1 + ',' + y, x - 1 + ',' + y, x + ',' + (y + 1), x + ',' + (y - 1)])
          if (z.has(k) && !g.has(k)) {
            g.add(k);
            q.push(k);
          }
      }
      if (g.size !== z.size)
        return 'İki odalı bir haritada ikinci odaya yol yok. İlk oda dışında her oda bir öncekine bağlanmalı.';
    }
    return true;
  }
  function zindanSinir(T) {
    if (T.taze().cls.consts.get('MAX_ROOMS') !== 12) return 'const MAX_ROOMS = 12 bekleniyordu';
    return tekOda(
      T,
      c => c.cls.consts.set('MAX_ROOMS', 1),
      'MAX_ROOMS 1 olunca bir oda açılmalıydı, hiç açılmadı',
      'MAX_ROOMS 1 olunca birden fazla oda açıldı. Oda sayısı MAX_ROOMS olunca dur.',
    );
  }
  /* overlaps hep true derse ilk odadan sonrası açılmamalı */
  function zindanCakisma(T) {
    const f = GD.parse('extends Node\nfunc overlaps(a, b):\n\treturn true').funcs.get('overlaps');
    return tekOda(
      T,
      c => c.cls.funcs.set('overlaps', f),
      'İlk odanın çakışacağı bir oda yok, o hep açılmalı',
      'Çakışan odalar da açılıyor. Yeni odayı açmadan önce bütün odalarla overlaps ile karşılaştır.',
    );
  }
  const ZINDAN = {
    id: 'zindan',
    ch: 'm',
    title: 'Procedural zindan: odalar ve koridorlar',
    konu: `<p><b>Procedural</b> harita, oyunun kendisinin ürettiği haritadır. Rogue, Diablo ve The Binding of Isaac'ta her oyunda yeni bir harita çıkar.</p><p>Biz en yaygın yöntemlerden birini kullanacağız, <b>oda koy ve bağla</b>:</p><ul><li>Her yeri duvarla doldur.</li><li>Rastgele bir yere, rastgele boyutta bir oda dene. Başka bir odaya değiyorsa vazgeç, değmiyorsa odayı aç.</li><li>Yeni odayı bir öncekine <b>L şeklinde bir koridorla</b> bağla: önce yatay, sonra dikey.</li></ul><pre>room = [x, y, width, height]
center = Vector2i(x + width / 2, y + height / 2)</pre><p>Her oda bir dizi olarak tutuluyor. Koridor iki odanın ortasını birleştiriyor.</p><p>Her oda bir öncekine bağlı olduğu için hepsine ulaşılır. Odalar birbirine yapışmasın diye aralarında en az bir duvar olacak.</p><p>Önce dört küçük fonksiyon yazacaksın, en sonda hepsini <code>dungeon()</code> içinde kullanacaksın. Her birini ayrı denediğin için hata çıkarsa yerini kolayca bulursun.</p>`,
    starter: 'extends Node\n',
    steps: [
      {
        baslik: 'Dolu harita',
        gorev:
          '<p><code>func empty_map(width: int, height: int) -&gt; Array</code> duvarla dolu bir harita versin. <code>height</code> satır olsun, her satırda <code>width</code> tane <code>1</code> olsun.</p><p>Bir kareye <code>map[y][x]</code> ile ulaşacaksın.</p>',
        hints: [
          'İç içe iki döngü yaz. Dıştaki satırları (y), içteki sütunları (x) gezsin.',
          'Her satır için yeni bir dizi aç: <code>var row = []</code>.',
          '<code>for y in height:</code> içinde satırı aç, <code>for x in width: row.append(1)</code> ile doldur, sonra <code>map.append(row)</code>.',
        ],
        tests: [
          { ex: 'empty_map(4, 2)', eq: '[[1, 1, 1, 1], [1, 1, 1, 1]]' },
          {
            run: 'var h = empty_map(3, 3)\nh[0][0] = 0\nreturn h[1][0]',
            eq: '1',
            label: 'Satırlar birbirinden bağımsız (aynı dizi paylaşılmıyor)',
          },
        ],
        cozum: zindanKod(1),
      },
      {
        baslik: 'Oda oy',
        gorev:
          '<p><code>func carve_room(map: Array, room: Array)</code> haritada bir oda açsın. Oda <code>room = [x, y, width, height]</code> şeklinde geliyor. İçindeki bütün kareleri <code>0</code> yapsın.</p>',
        hints: [
          '<code>range(start, end)</code> sondaki sayıyı almaz. <code>range(room[0], room[0] + room[2])</code> tam odanın genişliği kadar döner.',
          'Dıştaki döngü y, içteki x olsun.',
          '<code>map[y][x] = 0</code>',
        ],
        tests: [
          {
            run: 'var h = empty_map(5, 4)\ncarve_room(h, [1, 1, 3, 2])\nreturn h',
            eq: '[[1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]]',
          },
        ],
        cozum: zindanKod(2),
      },
      {
        baslik: 'Çakışma kontrolü',
        gorev:
          '<p><code>func overlaps(a: Array, b: Array) -&gt; bool</code> iki oda üst üste geliyorsa ya da birbirine değiyorsa <code>true</code> versin. Aralarında en az bir duvar varsa <code>false</code>.</p><p>x için formül: <code>a[0] &lt;= b[0] + b[2]</code> ve <code>a[0] + a[2] &gt;= b[0]</code>. y için de aynısını yaz.</p>',
        hints: [
          "İki oda hem x'te hem y'de çakışıyorsa üst üstedir. Sadece birinde çakışmaları yetmez.",
          '<code>&lt;=</code> ve <code>&gt;=</code> kullanınca yan yana değen odalar da çakışmış sayılır. Böylece aralarında hep bir duvar kalır.',
          'Tek satır yeter: <code>return ... and ... and ... and ...</code>',
        ],
        tests: [
          { ex: 'overlaps([1, 1, 4, 3], [3, 2, 4, 3])', eq: 'true', label: 'Üst üste binen odalar çakışır' },
          {
            ex: 'overlaps([1, 1, 4, 3], [5, 1, 3, 3])',
            eq: 'true',
            label: 'Yan yana değen odalar çakışır (arada duvar yok)',
          },
          { ex: 'overlaps([1, 1, 4, 3], [6, 1, 3, 3])', eq: 'false', label: 'Arada bir duvar varsa çakışmaz' },
          { ex: 'overlaps([1, 1, 4, 3], [1, 6, 4, 3])', eq: 'false', label: 'Dikeyde ayrık odalar çakışmaz' },
          {
            ex: '[overlaps([5, 1, 3, 3], [1, 1, 4, 3]), overlaps([1, 1, 4, 3], [1, 4, 4, 3]), overlaps([1, 4, 4, 3], [1, 1, 4, 3])]',
            eq: '[true, true, true]',
            label: 'Soldan, alttan ve üstten değen odalar da çakışır',
          },
        ],
        cozum: zindanKod(3),
      },
      {
        baslik: 'L biçimli koridor',
        gorev:
          "<p><code>func corridor(map: Array, a: Vector2i, b: Vector2i)</code> iki nokta arasında L şeklinde bir koridor açsın:</p><ul><li>Önce <code>a.y</code> satırında <code>a.x</code>'ten <code>b.x</code>'e kadar olan kareleri <code>0</code> yapsın.</li><li>Sonra <code>b.x</code> sütununda <code>a.y</code>'den <code>b.y</code>'ye kadar.</li></ul><p>İki uç da açılsın. b, a'nın solunda ya da üstünde olabilir.</p>",
        hints: [
          'Hangisi solda olursa olsun çalışsın diye <code>range(min(a.x, b.x), max(a.x, b.x) + 1)</code> kullan.',
          'Yatay kısımda <code>map[a.y][x] = 0</code>, dikey kısımda <code>map[y][b.x] = 0</code>.',
          'İki kısım köşede, (b.x, a.y) karesinde birleşir.',
        ],
        tests: [
          {
            run: 'var h = empty_map(6, 5)\ncorridor(h, Vector2i(1, 1), Vector2i(4, 3))\nreturn h',
            eq: '[[1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 1], [1, 1, 1, 1, 0, 1], [1, 1, 1, 1, 0, 1], [1, 1, 1, 1, 1, 1]]',
            label: 'Sağ-aşağı koridor',
          },
          {
            run: 'var h = empty_map(6, 5)\ncorridor(h, Vector2i(4, 3), Vector2i(1, 1))\nreturn h',
            eq: '[[1, 1, 1, 1, 1, 1], [1, 0, 1, 1, 1, 1], [1, 0, 1, 1, 1, 1], [1, 0, 0, 0, 0, 1], [1, 1, 1, 1, 1, 1]]',
            label: 'Sol-yukarı koridor',
          },
        ],
        cozum: zindanKod(4),
      },
      {
        baslik: 'Zindanı üret',
        gorev:
          '<p>Şimdi hepsini birleştir! Önce <code>const MAX_ROOMS = 12</code> yaz, sonra <code>func dungeon(width: int, height: int, attempts: int) -&gt; Array</code> fonksiyonunu.</p><ul><li><code>empty_map</code> ile başla.</li><li><code>attempts</code> kez rastgele bir oda dene. Genişliği <code>randi_range(4, 9)</code>, yüksekliği <code>randi_range(3, 6)</code> olsun. Oda haritanın içinde kalsın, kenarlara değmesin.</li><li>Oda hiçbir odayla <code>overlaps</code> değilse onu aç. İlk oda değilse bir önceki odanın ortasına koridorla bağla.</li><li><code>MAX_ROOMS</code> odaya ulaşınca dur.</li></ul>',
        hints: [
          'Odanın yeri için <code>randi_range(1, width - w - 1)</code> kullan, sağ kenara da değmez.',
          'Odanın ortasını bulan bir fonksiyon daha yaz: <code>func center(room) -&gt; Vector2i: return Vector2i(room[0] + room[2] / 2, room[1] + room[3] / 2)</code>',
          '<code>empty = true</code> ile başla ve <code>for o in rooms:</code> ile bütün odalara bak. Biri çakışıyorsa <code>continue</code> ile bu denemeyi geç.',
        ],
        tests: [
          { label: '48×27 zindan: kenarlar duvar, yeterli zemin, hepsi bağlı', js: zindanCheck },
          { label: 'İkinci oda da birinciye bağlı', js: zindanBagli },
          { label: "Oda sayısı MAX_ROOMS'u geçmez", js: zindanSinir },
          { label: 'Çakışan oda açılmıyor', js: zindanCakisma },
          {
            run: 'seed(5)\nvar a = dungeon(30, 20, 300)\nseed(5)\nvar b = dungeon(30, 20, 300)\nseed(6)\nvar c = dungeon(30, 20, 300)\nreturn [a == b, a == c]',
            eq: '[true, false]',
            label: 'Aynı tohum aynı zindanı, farklı tohum farklı zindanı verir',
          },
        ],
        cozum: zindanKod(5),
      },
    ],
    ozet: { oyun: 'Roguelike yapmak istersen buradan başlayabilirsin. Sonra hazine ve boss odası eklersin.' },
    vis: { kind: 'dungeon', fn: 'dungeon' },
  };

  /* ================= FİNAL ================= */
  const FINAL_LV = LV(64, 15, a => {
    a.s(2, 13, 'P');
    a.h(6, 9, 13, 'C');
    a.h(11, 13, 13, '^');
    a.h(15, 19, 11, '=');
    a.s(17, 10, 'C');
    a.r(21, 11, 30, 13, '#');
    a.s(25, 10, 'E');
    a.h(31, 36, 13, '^');
    a.h(33, 35, 8, '=');
    a.s(34, 7, 'C');
    a.r(37, 11, 40, 13, '#');
    a.s(38, 10, 'T');
    a.h(43, 46, 10, '#');
    a.s(45, 9, 'C');
    a.h(48, 51, 7, '#');
    a.s(50, 6, 'C');
    a.h(47, 52, 13, '^');
    a.h(53, 62, 4, '#');
    a.s(55, 3, 'C');
    a.s(58, 3, 'E');
    a.s(61, 3, 'X');
  });
  const MY_LV = LV(30, 10, a => {
    a.s(2, 8, 'P');
    a.h(5, 7, 8, 'C');
    a.h(10, 11, 8, '^');
    a.h(13, 17, 6, '=');
    a.s(15, 5, 'C');
    a.s(20, 8, 'E');
    a.s(24, 8, 'T');
    a.s(27, 8, 'X');
  });
  /* n: 1 yürüme, 2 zıplama ayarı, 3 dash, 4 dash sınırı, 5 puan, 6 can, 7 savrulma, 8 ateş, 9 aralık ve temizlik, 10 devriye, 11 kovalama, 12 bölüm, 13 kamera */
  function finalKod(n) {
    const L = [
        'extends CharacterBody2D',
        '',
        'const SPEED = 220.0',
        'const GRAVITY = 1500.0',
        'const JUMP_VELOCITY = -560.0',
      ],
      ek = (k, ...x) => {
        if (n >= k) L.push(...x);
      };
    ek(2, 'const MAX_FALL_SPEED = 700.0', 'const COYOTE = 0.1');
    ek(3, 'const DASH_SPEED = 600.0', 'const DASH_TIME = 0.15');
    ek(4, 'const DASH_COOLDOWN = 0.4');
    ek(6, 'const MAX_HEALTH = 3', 'const INVINCIBLE_TIME = 1.0');
    ek(7, 'const KNOCKBACK = Vector2(260, -320)', 'const LOCK_TIME = 0.25');
    ek(8, 'const BULLET_SPEED = 520.0', 'const BULLET_LIFETIME = 0.8');
    ek(9, 'const SHOOT_COOLDOWN = 0.25', 'const MAX_BULLETS = 5');
    ek(10, 'const PATROL_DISTANCE = 96.0', 'const PATROL_SPEED = 60.0');
    ek(
      11,
      'const SIGHT_RANGE = 160.0',
      'const LOSE_RANGE = 220.0',
      'const CHASE_SPEED = 130.0',
      'const ATTACK_RANGE = 28.0',
      'const ATTACK_TIME = 0.6',
      'const RETURN_SPEED = 80.0',
    );
    ek(13, 'const CAMERA_FOLLOW = 5.0', 'const SCREEN = Vector2(640, 360)');
    ek(12, '', 'const LEVEL = [', ...MY_LV.map(r => '\t"' + r + '",'), ']');
    ek(10, '', 'enum State { PATROL, CHASE, ATTACK, RETURN }');
    ek(5, '', 'signal score_changed(new_score)');
    ek(6, 'signal died');
    ek(2, '', 'var coyote = 0.0');
    ek(3, 'var facing = 1', 'var dash_time_left = 0.0');
    ek(4, 'var dash_cooldown_left = 0.0', 'var can_dash = true');
    ek(5, 'var score = 0');
    ek(6, 'var health = MAX_HEALTH', 'var invincible = 0.0');
    ek(7, 'var lock_left = 0.0', 'var shake = 0.0');
    ek(8, 'var bullets = []');
    ek(9, 'var shot_cooldown_left = 0.0');
    ek(13, 'var camera = Vector2(320, 180)');
    ek(5, '', 'func coin_collected():', '\tscore += 10', '\tscore_changed.emit(score)');
    ek(
      6,
      '',
      'func take_damage(' + (n >= 7 ? 'source' : '_source') + ': Vector2):',
      '\tif invincible > 0 or health <= 0:',
      '\t\treturn',
      '\thealth -= 1',
      '\tinvincible = INVINCIBLE_TIME',
    );
    ek(
      7,
      '\tvar direction = 1 if position.x >= source.x else -1',
      '\tvelocity = Vector2(direction * KNOCKBACK.x, KNOCKBACK.y)',
      '\tlock_left = LOCK_TIME',
      '\tdash_time_left = 0.0',
      '\tshake = 1.0',
    );
    ek(6, '\tif health == 0:', '\t\tdied.emit()');
    if (n >= 10) {
      const d = dusmanKod(n >= 11 ? 5 : 2).split('\n'),
        a = d.findIndex(l => l.startsWith('func update_enemy')),
        b = d.findIndex(l => l.startsWith('func _physics_process')),
        g = d.slice(a, b - 1);
      if (n < 11) g[0] = 'func update_enemy(d: Dictionary, _player: Vector2, _delta: float):';
      L.push('', ...g);
    }
    ek(
      13,
      '',
      'func update_camera(target: Vector2, delta: float) -> Vector2:',
      '\tvar size = Vector2(LEVEL[0].length() * 32, LEVEL.size() * 32)',
      '\tcamera = camera.lerp(target, 1.0 - exp(-CAMERA_FOLLOW * delta))',
      '\tcamera.x = clamp(camera.x, SCREEN.x / 2, max(SCREEN.x / 2, size.x - SCREEN.x / 2))',
      '\tcamera.y = clamp(camera.y, SCREEN.y / 2, max(SCREEN.y / 2, size.y - SCREEN.y / 2))',
      '\treturn camera',
    );
    const yon = '\tvar direction = Input.get_axis("ui_left", "ui_right")',
      yuru = [
        ...(n >= 7
          ? ['\tif lock_left > 0:', '\t\tlock_left -= delta', '\telse:', '\t\tvelocity.x = direction * SPEED']
          : ['\tvelocity.x = direction * SPEED']),
        ...(n >= 2
          ? [
              '\tif is_on_floor():',
              '\t\tcoyote = COYOTE',
              '\telse:',
              '\t\tvelocity.y += GRAVITY * delta',
              '\t\tcoyote -= delta',
              '\tif Input.is_action_just_pressed("jump") and coyote > 0:',
              '\t\tvelocity.y = JUMP_VELOCITY',
              '\t\tcoyote = 0.0',
              '\tif Input.is_action_just_released("jump") and velocity.y < 0:',
              '\t\tvelocity.y *= 0.4',
              '\tvelocity.y = min(velocity.y, MAX_FALL_SPEED)',
            ]
          : [
              '\tif not is_on_floor():',
              '\t\tvelocity.y += GRAVITY * delta',
              '\tif Input.is_action_just_pressed("jump") and is_on_floor():',
              '\t\tvelocity.y = JUMP_VELOCITY',
            ]),
      ];
    if (n < 3) {
      L.push('', 'func _physics_process(delta):', yon, ...yuru, '\tmove_and_slide()');
      return J(L);
    }
    L.push('', 'func walk(direction, delta):', ...yuru);
    L.push('', 'func dash(delta):', '\tdash_time_left -= delta', '\tvelocity = Vector2(facing * DASH_SPEED, 0)');
    ek(4, '', 'func count_down(delta):', '\tdash_cooldown_left -= delta');
    ek(6, '\tinvincible -= delta');
    ek(7, '\tshake = max(shake - delta * 2.0, 0.0)');
    ek(9, '\tshot_cooldown_left -= delta');
    ek(8, '', 'func shoot():');
    if (n >= 9)
      L.push('\tif Input.is_action_pressed("attack") and shot_cooldown_left <= 0 and bullets.size() < MAX_BULLETS:');
    else ek(8, '\tif Input.is_action_just_pressed("attack"):');
    ek(
      8,
      '\t\tbullets.append({"position": position + Vector2(facing * 16, -4), "velocity": Vector2(facing * BULLET_SPEED, 0), "lifetime": BULLET_LIFETIME})',
    );
    ek(9, '\t\tshot_cooldown_left = SHOOT_COOLDOWN');
    ek(
      8,
      '',
      'func move_bullets(delta):',
      '\tfor m in bullets:',
      '\t\tm["position"] += m["velocity"] * delta',
      '\t\tm["lifetime"] -= delta',
    );
    ek(9, '\tbullets = bullets.filter(func(m): return m["lifetime"] > 0)');
    L.push('', 'func _physics_process(delta):');
    ek(4, '\tcount_down(delta)');
    L.push(yon, '\tif direction != 0:', '\t\tfacing = 1 if direction > 0 else -1');
    ek(4, '\tif is_on_floor():', '\t\tcan_dash = true');
    L.push(
      '\tif Input.is_action_just_pressed("dash")' + (n >= 4 ? ' and dash_cooldown_left <= 0 and can_dash:' : ':'),
      '\t\tdash_time_left = DASH_TIME',
    );
    ek(4, '\t\tdash_cooldown_left = DASH_COOLDOWN', '\t\tcan_dash = false');
    L.push(
      '\tif dash_time_left > 0:',
      '\t\tdash(delta)',
      '\telse:',
      '\t\twalk(direction, delta)',
      '\tmove_and_slide()',
    );
    ek(8, '\tshoot()', '\tmove_bullets(delta)');
    return J(L);
  }
  function seviyeCheck(T) {
    let rows;
    try {
      rows = T.js(T.val('LEVEL'));
    } catch (e) {
      return '"const LEVEL = [...]" tanımlı değil';
    }
    if (!Array.isArray(rows) || !rows.length || rows.some(r => typeof r !== 'string'))
      return 'LEVEL bir String dizisi olmalı';
    if (rows.some(r => r.length !== rows[0].length)) return "LEVEL'in bütün satırları aynı uzunlukta olmalı";
    if (rows.length < 6 || rows[0].length < 20) return 'LEVEL en az 20 sütun × 6 satır olmalı';
    const lv = GD.level(rows);
    if (!/^#+$/.test(rows[rows.length - 1])) return 'En alt satır tamamen zemin (#) olmalı';
    if (!rows.every(r => r[0] === '#' && r[r.length - 1] === '#')) return 'Sol ve sağ kenarlar duvar (#) olmalı';
    if (!rows.some(r => r.includes('P'))) return 'Bir başlangıç noktası (P) olmalı';
    if (lv.coins.length < 3) return 'En az 3 para (C) olmalı';
    if (lv.enemies.length < 1) return 'En az 1 düşman (E) olmalı';
    if (!lv.exit) return 'Bir çıkış (X) olmalı';
    /* çıkışa giden boş bir yol var mı? (taşma doldurma; zıplama yüksekliğine bakmaz) */
    const bul = c => {
        const y = rows.findIndex(r => r.includes(c));
        return [rows[y].indexOf(c), y];
      },
      [cx, cy] = bul('X'),
      gor = new Set(),
      sira = [bul('P')];
    while (sira.length) {
      const [x, y] = sira.pop(),
        k = x + ',' + y;
      if (gor.has(k) || !rows[y] || rows[y][x] === undefined || rows[y][x] === '#') continue;
      gor.add(k);
      sira.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (!gor.has(cx + ',' + cy)) return 'Çıkışa giden yol yok, X duvarların arkasında kalmış';
    const s = T.sim({ level: 'script', fallback: FINAL_LV });
    s.run(0.5, []);
    if (!s.body.floor) return "Oyuncu başlangıçta bir zeminin üstüne inebilmeli (P'nin altında # olsun)";
    return true;
  }
  /* Final testleri sayı ve ad sormaz, yalnızca sahnenin çağırdığı adları bilir. Sınırlar geniştir: oyunu öğrenci tasarlıyor. */
  const vg = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const FT = {
    hiz(T) {
      const s = H.floor(T, 300);
      s.run(0.6, ['ui_right']);
      return Math.abs(s.body.vel.x);
    },
    yuru(T) {
      const s = H.floor(T, 300);
      s.run(0.5, ['ui_right']);
      const v = s.body.vel.x;
      if (v < 100) return 'Sağa basınca saniyede ' + Math.round(v) + ' piksel gidiyor. Bu seviyede en az 100 olsun.';
      if (v > 450) return 'Saniyede ' + Math.round(v) + ' piksel gidiyor, platformlara tutunmak imkânsız olur.';
      s.run(0.5, []);
      if (Math.abs(s.body.vel.x) > 1) return 'Tuşu bıraktım, yarım saniye sonra hâlâ kayıyor.';
      s.run(0.5, ['ui_left']);
      return s.body.vel.x < -100 ? true : 'Sola basınca sola yürümedi.';
    },
    boy(T, kare) {
      const s = H.floor(T);
      let y = FY;
      for (let i = 0; i < 150; i++) {
        s.step(i < kare ? ['jump'] : []);
        y = Math.min(y, s.body.pos.y);
      }
      return s.body.floor ? FY - y : -1;
    },
    zipla(T) {
      const h = FT.boy(T, 60);
      return h < 0
        ? 'Zıpladı ama yere dönmedi.'
        : h < 64
          ? 'Tuşu basılı tutunca ' + Math.round(h) + ' piksel yükseldi. En az 2 tile (64) olsun.'
          : h > 200
            ? Math.round(h) + ' piksel yükseldi, tavana çarpıyor.'
            : true;
    },
    kisa(T) {
      const u = FT.boy(T, 60),
        k = FT.boy(T, 3);
      return u > k * 1.25
        ? true
        : 'Tuşa dokunup bırakınca ' +
            Math.round(k) +
            ', basılı tutunca ' +
            Math.round(u) +
            ' piksel yükseldi. Arada belirgin fark olsun.';
    },
    sinir(T) {
      const s = T.sim({ level: LV(20, 160), x: 300, y: 60 });
      s.run(1.6, []);
      const a = s.body.vel.y;
      s.run(0.4, []);
      return a < 50 ? 'Karakter düşmüyor.' : s.body.vel.y > a + 5 ? 'İki saniye düştü, hızı hâlâ artıyor.' : true;
    },
    kenar(T) {
      const git = () => {
        const s = T.sim({ level: LV(24, 24, a => a.h(1, 6, 8, '#')), x: 176, y: 240 });
        s.run(0.1, []);
        for (let n = 0; s.body.floor && n < 120; n++) s.step(['ui_right']);
        return s;
      };
      let s = git();
      if (s.body.floor) return 'Karakter kenardan yürüyerek düşemedi.';
      s.run(2 / 60, ['ui_right']);
      s.step(['ui_right', 'jump']);
      if (s.body.vel.y > -100) return 'Kenardan düştükten 0,03 saniye sonra bastım, zıplamadı.';
      s = git();
      s.run(0.35, ['ui_right']);
      s.step(['ui_right', 'jump']);
      return s.body.vel.y > 0 ? H.coyoteTek(T) : 'Kenardan düşeli 0,35 saniye olmuştu, havada yine zıpladı.';
    },
    /* tuşa sürekli bas bırak: kaç ayrı dash çıktı, sürenin ne kadarı dash'ti */
    dashler(s, sinir, kare) {
      let n = 0,
        sur = 0,
        top = 0;
      for (let k = 0; k < kare; k++) {
        s.step(k % 2 ? [] : ['dash']);
        if (Math.abs(s.body.vel.x) > sinir) {
          if (!sur) n++;
          sur++;
          top++;
        } else sur = 0;
      }
      return { n, oran: top / kare };
    },
    dash(T) {
      const h = FT.hiz(T),
        s = H.floor(T, 100);
      s.step(['dash']);
      let v = Math.abs(s.body.vel.x),
        n = 0;
      if (v > h * 1.4) n++;
      s.run(0.8, [], x => {
        const a = Math.abs(x.body.vel.x);
        v = Math.max(v, a);
        if (a > h * 1.4) n++;
      });
      return v < h * 1.4
        ? 'Dash hızı ' + Math.round(v) + ', yürüme hızı ' + Math.round(h) + '. Dash belirgin biçimde hızlı olsun.'
        : n < 4
          ? 'Dash ' + n + ' kare sürdü, göz görmeden bitiyor.'
          : n > 24
            ? 'Dash ' + vg(n / 60) + ' saniye sürdü. Kısa bir hamle olsun.'
            : true;
    },
    dashYon(T) {
      const s = H.floor(T, 400);
      s.run(0.2, ['ui_left']);
      s.run(0.3, []);
      const x = s.body.pos.x;
      s.step(['dash']);
      s.run(0.1, []);
      return s.body.pos.x < x - 10 ? true : 'Sola yürüyüp durdum, dash sola gitmedi.';
    },
    dashAra(T) {
      const h = FT.hiz(T),
        s = T.sim({ level: LV(200, 12), x: 100, y: FY });
      s.run(0.1, []);
      const r = FT.dashler(s, h * 1.4, 180);
      return r.n < 2
        ? 'Üç saniye boyunca tuşa bastım, ikinci dash hiç gelmedi.'
        : r.oran > 0.75
          ? 'Tuşa art arda basınca karakter neredeyse hep dash atıyor. Araya bekleme koy.'
          : true;
    },
    dashHava(T) {
      const h = FT.hiz(T),
        s = T.sim({ level: LV(200, 40), x: 100, y: 60 });
      s.run(0.1, []);
      let n = 0,
        on = false,
        y0 = 0,
        kay = 0,
        tam = 0;
      for (let i = 0; i < 400 && !s.body.floor; i++) {
        s.step(i % 2 ? [] : ['dash']);
        const d = Math.abs(s.body.vel.x) > h * 1.4;
        if (d && !on) {
          n++;
          y0 = s.body.pos.y;
          tam = Math.abs(s.body.vel.x) * 0.95;
        }
        if (d && Math.abs(s.body.vel.x) >= tam) kay = Math.max(kay, s.body.pos.y - y0);
        on = d;
      }
      return !n
        ? 'Havadayken dash atamadı.'
        : n > 1
          ? 'Yere değmeden ' + n + ' kez dash attı. Havada bir hak olsun.'
          : kay > 6
            ? 'Dash sırasında ' + Math.round(kay) + ' piksel düştü. O an yerçekimi sussun.'
            : true;
    },
    can: s => GD.num(s.get('health')),
    hasar(T) {
      const s = H.floor(T),
        a = FT.can(s);
      if (a < 2) return 'Oyun en az 2 canla başlasın.';
      s.call('take_damage', [V(T, 0, 0)]);
      const b = FT.can(s);
      if (b >= a) return 'take_damage çağırdım, health azalmadı.';
      s.call('take_damage', [V(T, 0, 0)]);
      if (FT.can(s) !== b) return 'Aynı anda iki kez çarptı, ikisinde de can gitti.';
      s.run(3, []);
      s.call('take_damage', [V(T, 0, 0)]);
      return FT.can(s) < b || !b ? true : 'Üç saniye geçti, karakter hâlâ hasar almıyor.';
    },
    savrul(T) {
      for (const [k, tus] of [
        [1, 'ui_right'],
        [-1, 'ui_left'],
      ]) {
        const s = H.floor(T, 380),
          x = s.body.pos.x;
        s.call('take_damage', [V(T, x + 30 * k, FY)]);
        s.run(0.12, [tus]);
        const g = (x - s.body.pos.x) * k;
        if (g < 8)
          return (
            'Diken ' +
            (k > 0 ? 'sağdaydı' : 'soldaydı') +
            ', oyuncu da ona doğru basıyordu. Karakter ' +
            (g < 0 ? 'dikenin içine yürüdü.' : 'yerinden oynamadı.')
          );
        s.run(1.5, []);
        const y = s.body.pos.x;
        s.run(0.4, [tus]);
        if ((s.body.pos.x - y) * k < 20) return 'Savrulduktan sonra kontrol oyuncuya geri dönmedi.';
      }
      return true;
    },
    hasarDash(T) {
      const s = H.floor(T, 300);
      s.step(['dash']);
      const x = s.body.pos.x;
      s.call('take_damage', [V(T, x + 30, FY)]);
      s.run(0.12, []);
      return s.body.pos.x < x ? true : 'Dash atarken dikene çarptı, geri savrulmak yerine dash sürdü.';
    },
    mermiler(s) {
      const m = s.get('bullets');
      if (!Array.isArray(m)) throw new GD.GDError('bullets bir Array olmalı');
      for (const b of m)
        if (
          !(b instanceof GD.GDict) ||
          !(b.get('position') instanceof GD.V2) ||
          !(b.get('velocity') instanceof GD.V2) ||
          b.get('lifetime') == null
        )
          throw new GD.GDError('Her mermi position, velocity ve lifetime anahtarları olan bir Dictionary olmalı');
      return m;
    },
    ates(T) {
      for (const [k, tus] of [
        [1, 'ui_right'],
        [-1, 'ui_left'],
      ]) {
        const s = H.floor(T, 380);
        s.run(0.1, [tus]);
        s.run(0.3, []);
        s.step(['attack']);
        s.step([]);
        const m = FT.mermiler(s);
        if (!m.length) return 'Ateşe bastım, bullets boş kaldı.';
        const x = m[0].get('position').x;
        s.run(0.1, []);
        const n = FT.mermiler(s);
        if (!n.length) return 'Mermi 0,1 saniyede yok oldu.';
        const g = (n[0].get('position').x - x) * k;
        if (g < 15)
          return (
            (k > 0 ? 'Sağa' : 'Sola') +
            ' bakarken ateş ettim, mermi ' +
            (g < -5 ? 'ters yöne gitti.' : 'yerinde durdu.')
          );
      }
      return true;
    },
    seri(T) {
      const s = H.floor(T, 100);
      let en = 0,
        dogan = 0,
        on = 0;
      s.run(2, ['attack'], x => {
        const n = FT.mermiler(x).length;
        if (n > on) dogan += n - on;
        on = n;
        en = Math.max(en, n);
      });
      if (dogan < 3) return 'Tuşu 2 saniye basılı tuttum, ' + dogan + ' mermi çıktı.';
      if (en > 10) return 'Ekranda aynı anda ' + en + ' mermi vardı, en fazla 10 olsun.';
      s.run(5, []);
      return s.get('bullets').length ? 'Ateşi bıraktım, 5 saniye sonra listede hâlâ mermi var.' : true;
    },
    isabet(T) {
      const s = H.floor(T, 200);
      s.step(['attack']);
      s.step([]);
      const m = FT.mermiler(s);
      if (!m.length) return 'Ateşe bastım, bullets boş kaldı.';
      const b = m[0];
      b.set('lifetime', new GD.F(0));
      s.step([]);
      return FT.mermiler(s).includes(b)
        ? 'Mermi hedefe çarptı, sahne lifetime değerini 0 yaptı, mermi listede kaldı.'
        : true;
    },
    /* düşmanı sahnenin yaptığı gibi yürütür */
    dusman(T) {
      const s = H.floor(T),
        d = H.dict(T, {
          position: V(T, 1000, 300),
          velocity: V(T, 0, 0),
          state: 0,
          start: V(T, 1000, 300),
          time: new GD.F(0),
          direction: 1,
        });
      return {
        d,
        x: () => d.get('position').x,
        y: () => d.get('position').y,
        git(sn, px, her) {
          for (let i = 0, n = Math.round(sn * 60); i < n; i++) {
            s.call('update_enemy', [d, V(T, typeof px === 'function' ? px() : px, 300), T.f(1 / 60)]);
            const k = d.get('position'),
              h = d.get('velocity');
            if (!(k instanceof GD.V2) || !(h instanceof GD.V2))
              throw new GD.GDError('d["position"] ve d["velocity"] Vector2 kalmalı');
            d.set('position', V(T, k.x + h.x / 60, k.y + h.y / 60));
            if (her) her();
          }
        },
      };
    },
    devriye(T) {
      const e = FT.dusman(T);
      let sol = 1e9,
        sag = 0,
        don = 0,
        y = 0;
      e.git(16, 5000, () => {
        sol = Math.min(sol, e.x());
        sag = Math.max(sag, e.x());
        const v = Math.sign(e.d.get('velocity').x);
        if (v && v !== y) {
          if (y) don++;
          y = v;
        }
      });
      return sag - sol < 20
        ? 'Oyuncu uzaktayken yaratık yerinde duruyor. Hızını d["velocity"] ile vermelisin.'
        : sag - sol > 500 || !don
          ? 'Oyuncu uzakta, yaratık hep aynı yöne gidiyor. Bir yerde dönmeli.'
          : don > 60
            ? 'Yaratık olduğu yerde titriyor.'
            : true;
    },
    kovala(T) {
      for (const k of [1, -1]) {
        const e = FT.dusman(T);
        e.git(0.5, 5000);
        const p = e.x() + 100 * k;
        e.git(2.5, p);
        if (Math.abs(p - e.x()) > 60)
          return (
            'Oyuncu yaratığın ' + (k > 0 ? 'sağında' : 'solunda') + ', 100 piksel ötede durdu. Yaratık yanına gelmedi.'
          );
        let en = 0;
        e.git(1.5, p, () => {
          en = Math.max(en, Math.abs(p - e.x()));
        });
        if (en > 90) return 'Yaratık oyuncunun yanına vardı ama orada durmadı, geçip gitti.';
      }
      return true;
    },
    birak(T) {
      const e = FT.dusman(T);
      let px = e.x() + 100;
      e.git(1, px);
      e.git(1.5, () => (px = e.x() + 90));
      const uz = e.x();
      if (uz < 1040) return 'Oyuncu kaçarken yaratık peşinden gitmedi.';
      let en = 1e9;
      e.git(14, 5000, () => {
        en = Math.min(en, Math.abs(e.x() - 1000));
      });
      return en < 60 ? true : 'Oyuncu uzaklaşalı 14 saniye oldu, yaratık yerine dönmedi.';
    },
    kam(T, f) {
      const s = T.sim({ level: 'script', fallback: FINAL_LV }),
        rows = T.js(T.val('LEVEL')),
        W = rows[0].length * 32,
        Y = rows.length * 32;
      const git = (x, y, sn) => {
        let r;
        for (let i = 0, n = Math.max(1, Math.round(sn * 60)); i < n; i++) {
          r = s.call('update_camera', [V(T, x, y), T.f(1 / 60)]);
          if (!(r instanceof GD.V2)) throw new GD.GDError('update_camera bir Vector2 döndürmeli');
        }
        return r;
      };
      return f(git, W, Y, Math.max(320, W - 320), Math.max(180, Y - 180));
    },
    kamSinir: T =>
      FT.kam(T, (git, W, Y, mx, my) => {
        let r = git(16, 16, 8);
        if (r.x < 317 || r.y < 177)
          return 'Oyuncu sol üst köşede, kamera ' + GD.gstr(r) + '. Seviyenin dışı görünüyor.';
        r = git(W - 16, Y - 16, 8);
        return r.x > mx + 3 || r.y > my + 3
          ? 'Oyuncu sağ alt köşede, kamera ' + GD.gstr(r) + '. Seviyenin dışı görünüyor.'
          : r.x < mx - 40 || r.y < my - 40
            ? 'Oyuncu sağ alt köşeye gitti, kamera (' + mx + ', ' + my + ') yerine ' + GD.gstr(r) + ' noktasında kaldı.'
            : true;
      }),
    kamTakip: T =>
      FT.kam(T, (git, W, Y, mx) => {
        if (mx < 400) return true;
        const a = git(16, 16, 8).x,
          b = git(mx, 16, 0).x,
          c = git(mx, 16, 0.4).x,
          yol = mx - a;
        return b - a > yol * 0.5
          ? 'Oyuncu birden uzaklaştı, kamera tek karede oraya sıçradı. Yumuşak gitsin.'
          : c - a < yol * 0.1
            ? 'Kamera oyuncunun peşinden çok yavaş gidiyor.'
            : true;
      }),
  };
  const FINAL = {
    id: 'final',
    ch: 'o',
    title: 'Mağara Kaçışı: kendi oyununu kur',
    konu: '<p>Bu projede kendi <b>platform oyununu</b> yapacaksın! Bir kâşif mağaradan kaçıyor. Paraları toplayacak, dikenlerden kaçacak, yaratıkları vuracak ve çıkışa gidecek.</p><p>Hızları, süreleri, değişkenlerin adlarını ve kodun düzenini sen seçiyorsun. Testler sadece karakterin ne yaptığına bakıyor.</p><p>Birkaç ad sabit kalmalı, çünkü sahne onları çağırıyor:</p><ul><li><code>coin_collected()</code>, <code>score</code>, <code>score_changed</code></li><li><code>take_damage(source)</code>, <code>health</code>, <code>died</code></li><li><code>bullets</code></li><li><code>update_enemy(d, player, delta)</code></li><li><code>update_camera(target, delta)</code>, <code>LEVEL</code></li></ul><p>Eski derslerde yazdığın kodlar her adımın altında duruyor, onlardan parça alabilirsin. Oyun 13 küçük adımda kuruluyor. En zoru, bu parçaları birlikte çalıştırmak.</p>',
    starter: 'extends CharacterBody2D\n',
    steps: [
      {
        baslik: 'Kâşifi yürüt ve zıplat',
        gorev: `<p>Boş bir dosyayla başlıyorsun. Önce kâşif mağarada dolaşabilsin:</p><ul><li>Sağa sola yürüsün, tuşu bırakınca dursun.</li><li>Yere düşsün, <code>"jump"</code> tuşuyla en az 2 tile yükseğe zıplasın.</li></ul><p>Sayıları oynayarak seç, bütün oyunu bunlarla oynayacaksın.</p>`,
        hints: [
          'Her şey <code>_physics_process(delta)</code> içinde olacak: önce hızı hesapla, en sonda <code>move_and_slide()</code>.',
          'Yatay hızı <code>Input.get_axis</code> verir. Dikey hız yerde değilken her karede artar, zıplayınca eksi bir sayı olur.',
          'Bu kodu zıplama dersinde yazmıştın. Adımın altındaki eski kodundan bakabilirsin.',
        ],
        tests: [
          { label: 'Yürür ve durur', js: FT.yuru },
          { label: 'En az 2 tile zıplar', js: FT.zipla },
        ],
        cozum: finalKod(1),
      },
      {
        baslik: 'Zıplamayı ayarla',
        gorev: `<p>Zıplama çalışıyor. Şimdi oyuncunun elinde rahat dursun:</p><ul><li>Tuşa kısa basınca kısa, uzun basınca uzun zıplasın.</li><li>Kenardan düştükten hemen sonra basılan zıplama da sayılsın. Ama havada ikinci bir zıplama olmasın.</li><li>Düşerken hızının bir sınırı olsun.</li></ul>`,
        hints: [
          'Kısa zıplama için: tuş bırakılınca karakter hâlâ yükseliyorsa <code>velocity.y</code> küçülsün.',
          'Kenar için bir sayaç tut. Yerdeyken dolu olsun, havada azalsın. Zıplama yere değil bu sayaca baksın.',
          'Zıpladıktan hemen sonra sayaçta hâlâ süre var. Oyuncu o anda bir daha basarsa ne olur?',
        ],
        tests: [
          { label: 'Kısa ve uzun zıplama farklı', js: FT.kisa },
          { label: 'Kenardan düşünce kısa bir hoşgörü var', js: FT.kenar },
          { label: 'Düşme hızının bir sınırı var', js: FT.sinir },
        ],
        cozum: finalKod(2),
      },
      {
        baslik: 'Dash',
        gorev: `<p>Kâşife kısa ve hızlı bir dash ekle. Tuşun adı <code>"dash"</code>.</p><ul><li>Yürümekten çok daha hızlı olsun ve çabuk bitsin.</li><li>Yön tuşu basılı değilse en son baktığı yöne gitsin.</li></ul><p>Kod uzamaya başlıyor. Yürüme ve zıplamayı <code>walk(direction, delta)</code> gibi ayrı bir fonksiyona taşırsan <code>_physics_process</code> kısa kalır. Bu zorunlu değil ama sonraki adımlarda çok işine yarar.</p>`,
        hints: [
          "İki şey tut: karakterin baktığı yön ve dash'in kalan süresi.",
          'Süre varken sadece dash hızı çalışsın. Yürüme, yerçekimi ve zıplama <code>else</code> altında kalsın.',
          '<code>move_and_slide()</code> iki durumda da en sonda bir kez çalışsın. <code>return</code> ile çıkarsan ileride dash sırasında ateş edemezsin.',
        ],
        tests: [
          { label: 'Hızlı ve kısa', js: FT.dash },
          { label: 'Bakılan yöne gider', js: FT.dashYon },
        ],
        cozum: finalKod(3),
      },
      {
        baslik: "Dash'e sınır koy",
        gorev: `<p>Şu anda oyuncu tuşa basıp durarak bütün bölümü uçarak geçebilir. Bunu engelle:</p><ul><li>İki dash arasında kısa bir bekleme olsun.</li><li>Havada sadece bir dash hakkı olsun, yere inince yenilensin.</li><li>Dash sırasında karakter düşmesin.</li></ul>`,
        hints: [
          'Bir bekleme sayacı, bir de "hakkım var mı?" değişkeni lazım.',
          'Bekleme sayacı dash sürerken de azalmalı. Onu <code>if / else</code> kısmının dışında azalt.',
          'Hak ne zaman geri geliyor? Dash başlatan şarttan önce yere bak.',
        ],
        tests: [
          { label: 'Art arda basınca araya bekleme girer', js: FT.dashAra },
          { label: 'Havada bir kez, düşmeden', js: FT.dashHava },
        ],
        cozum: finalKod(4),
      },
      {
        baslik: 'Para ve puan',
        gorev: `<p>Paraya değince sahne <code>coin_collected()</code> fonksiyonunu çağırıyor. Puan <code>score</code> içinde dursun ve her parada artsın. Kaç puan vereceğini sen seç, istersen kombo da ekle.</p><p>Puan değişince <code>score_changed</code> signal'i yeni puanla gönderilsin.</p>`,
        hints: [
          'Sana bir değişken, bir signal ve bir fonksiyon lazım.',
          "Önce puanı artır, sonra signal'i gönder. Tersini yaparsan dinleyenler eski puanı görür.",
          '<code>score_changed.emit(score)</code>',
        ],
        tests: [
          {
            run: 'var received = []\nscore_changed.connect(func(p): received.append(p))\ncoin_collected()\nvar first = score\ncoin_collected()\nreturn first > 0 and score > first and received == [first, score]',
            eq: 'true',
            label: 'Her para puanı artırır, signal yeni puanı taşır',
          },
        ],
        cozum: finalKod(5),
      },
      {
        baslik: 'Can',
        gorev: `<p>Dikene ya da yaratığa değince sahne <code>take_damage(source)</code> çağırıyor. <code>source</code> hasarın geldiği yer, bir <code>Vector2</code>. Ona sonraki adımda bakacaksın.</p><ul><li><code>health</code> azalsın. Kaç canla başlayacağını sen seç, en az 2 olsun.</li><li>Vurulduktan sonra kısa süre yeniden hasar almasın.</li><li>Can bitince <code>died</code> signal'i bir kez gönderilsin.</li></ul>`,
        hints: [
          'Hasar almadığı süreyi bir sayaçta tut, her karede azalt.',
          'Fonksiyonun en başında iki şeye bak: sayaçta süre var mı, can kaldı mı? Hasar alamayacaksa <code>return</code>.',
          'Ölü karakter bir daha vurulursa <code>died</code> yeniden gitmemeli.',
        ],
        tests: [
          { label: 'Can azalır, hemen ardından gelen sayılmaz', js: FT.hasar },
          {
            label: 'Can bitince died bir kez yayılır',
            js: T => {
              const s = H.floor(T);
              T.GD.runIn(s.rt, s.inst, 'died.connect(func(): set_meta("oldu", get_meta("oldu", 0) + 1))');
              for (let i = 0; i < 30 && FT.can(s) > 0; i++) {
                s.call('take_damage', [V(T, 0, 0)]);
                s.run(3, []);
              }
              s.call('take_damage', [V(T, 0, 0)]);
              const n = GD.num(T.GD.runIn(s.rt, s.inst, 'get_meta("oldu", 0)'));
              return FT.can(s) > 0
                ? 'Otuz kez vurdum, can bitmedi.'
                : n === 1
                  ? true
                  : n
                    ? 'died ' + n + ' kez yayıldı.'
                    : 'Can bitti, died yayılmadı.';
            },
          },
        ],
        cozum: finalKod(6),
      },
      {
        baslik: 'Vurulunca savrul',
        gorev: `<p>Vurulmak daha hissedilmiyor. Kâşif geri savrulsun:</p><ul><li>Hasarın geldiği yerin tersine gitsin.</li><li>Oyuncu dikene doğru bassa bile kısa bir an savrulsun, sonra kontrol geri gelsin.</li><li>Dash sırasında vurulursa dash bitsin.</li></ul><p>İstersen <code>shake</code> adında bir sayı tut ve vurulunca 1 yap. Sahne ekranı o kadar sallar.</p>`,
        hints: [
          'Yönü bulmak için <code>source.x</code> ile kendi <code>position.x</code> değerini karşılaştır.',
          '<code>take_damage</code> hızı bir kez yazar. Yürüme durmazsa sonraki karede onun üstüne yazar.',
          "Yürümeyi kısa süre durduran ayrı bir sayaç tut. Dash'in kalan süresini de sıfırla.",
        ],
        tests: [
          { label: 'Hasarın tersine savrulur, sonra kontrol döner', js: FT.savrul },
          { label: "Hasar dash'i keser", js: FT.hasarDash },
        ],
        cozum: finalKod(7),
      },
      {
        baslik: 'Ateş',
        gorev: `<p>Kâşif ateş etsin! Sahne <code>bullets</code> listesindeki mermileri çiziyor. Her mermi bir sözlük: <code>position</code>, <code>velocity</code> ve kalan süresi <code>lifetime</code>.</p><ul><li><code>"attack"</code> tuşuna basınca listeye bir mermi eklensin.</li><li>Mermi karakterin baktığı yöne gitsin. Onu her karede sen ilerleteceksin.</li></ul>`,
        hints: [
          'İki ayrı iş var: yeni mermi eklemek ve listedekileri yürütmek. İki ayrı fonksiyon yazabilirsin.',
          'Merminin yeni yeri, eski yerine <code>velocity * delta</code> eklenince çıkar.',
          "İkisini de <code>move_and_slide()</code>'dan sonra, dash'in <code>if / else</code> kısmının dışında çağır. O zaman dash sırasında da çalışır.",
        ],
        tests: [{ label: 'Mermi bakılan yöne gider', js: FT.ates }],
        cozum: finalKod(8),
      },
      {
        baslik: 'Mermileri yönet',
        gorev: `<p>Listeye eklenen mermi hiç çıkmıyor, oyun uzadıkça liste büyüyor. Silahı ve listeyi düzene sok:</p><ul><li>Tuş basılı tutulunca aralıklı ateş etsin.</li><li>Ekranda aynı anda en fazla 10 mermi olsun.</li><li>Süresi biten mermi listeden çıksın. Mermi bir şeye çarpınca sahne <code>lifetime</code> değerini 0 yapıyor, o da çıksın.</li></ul>`,
        hints: [
          'Bir bekleme sayacı tut. Sayaç bittiyse ve liste dolu değilse ateş etsin.',
          'Merminin süresini onu ilerlettiğin yerde azalt.',
          'Listeyi gezerken eleman silersen sonrakini atlarsın. Kalanları <code>filter</code> ile seç ya da sondan başa git.',
        ],
        tests: [
          { label: 'Aralıklı ateş, sonra hepsi silinir', js: FT.seri },
          { label: 'Çarpan mermi listeden çıkar', js: FT.isabet },
        ],
        cozum: finalKod(9),
      },
      {
        baslik: 'Yaratık gezsin',
        gorev: `<p>Sahne her yaratık için her karede <code>update_enemy(d, player, delta)</code> çağırıyor. <code>player</code> oyuncunun yeri, <code>d</code> o yaratığın sözlüğü. İçinde şunlar hazır:</p><ul><li><code>position</code>, <code>velocity</code> ve başladığı yer olan <code>start</code></li><li>0 ile başlayan <code>state</code> ve <code>time</code></li><li>1 ile başlayan <code>direction</code></li></ul><p>Sen <code>d["velocity"]</code> değerini seç, sahne yaratığı o hızla yürütsün. Şimdilik başladığı yerin çevresinde gidip gelsin.</p>`,
        hints: [
          'Yaratık <code>start</code> noktasından ne kadar uzaklaşınca dönsün? Bir sayı seç.',
          'Sağ sınırı geçtiyse yön -1, sol sınırı geçtiyse 1 olsun. Yönü <code>d["direction"]</code> içinde tut.',
          'Önce sınıra bak, sonra hızı yaz.',
        ],
        tests: [{ label: 'Oyuncu uzaktayken gidip gelir', js: FT.devriye }],
        cozum: finalKod(10),
      },
      {
        baslik: 'Yaratık kovalasın',
        gorev: `<p>Yaratık artık oyuncuyu fark etsin:</p><ul><li>Oyuncu 100 piksel kadar yaklaşınca onu kovalasın. Yanına gelince geçip gitmesin.</li><li>Oyuncu uzaklaşınca yerine dönsün, sonra yine gezsin.</li></ul>`,
        hints: [
          'Bu bir state machine: devriye, kovalama, dönüş. Durumu <code>d["state"]</code> içinde tut.',
          'Her durum iki şeyi söylesin: hızı ne, ne zaman başka duruma geçiyor? Uzaklık için <code>distance_to</code> kullan.',
          'Kovalamaya başladığı ve bıraktığı uzaklık aynı olursa sınırda titrer. Bırakma uzaklığını biraz daha büyük yap.',
        ],
        tests: [
          { label: 'Yaklaşan oyuncunun yanına gelir', js: FT.kovala },
          { label: 'Oyuncu kaçınca yerine döner', js: FT.birak },
        ],
        cozum: finalKod(11),
      },
      {
        baslik: 'Kendi bölümünü çiz',
        gorev: `<p>Oyunun kendi mağarasını çiz. <code>LEVEL</code> sabitine yaz, sahne onu açacak:</p><pre>const LEVEL = [
    "##########",
    "#P..C...X#",
    "##########",
]</pre><ul><li><code>#</code> blok, <code>=</code> alttan geçilen platform, <code>C</code> para, <code>^</code> diken.</li><li><code>E</code> yaratık, <code>T</code> hedef, <code>P</code> başlangıç, <code>X</code> çıkış.</li><li>En az 20×6 tile olsun. Satırlar aynı uzunlukta, kenarlar duvar olsun.</li><li>İçinde en az 3 para ve 1 yaratık olsun.</li></ul><p>Bitince bir arkadaşına oynat. Nerede takıldığına bak ve bölümü düzelt.</p>`,
        hints: [
          'Önce kâğıda çiz: başlangıç solda, çıkış sağda, arada bir engel ve bir ödül.',
          'Kâşifin ne kadar yükseğe zıpladığını ölç, platformları ona göre koy.',
          'Oyuncu ilk 10 saniyede ne öğreniyor? Tehlikeyi önce kolay bir yerde göster, sonra zor halini koy.',
        ],
        tests: [{ label: 'LEVEL geçerli ve oynanabilir', js: seviyeCheck }],
        cozum: finalKod(12),
      },
      {
        baslik: 'Kamera',
        gorev: `<p>Son parça. Sahne her karede <code>update_camera(target, delta)</code> çağırıyor ve ekranı verdiğin <code>Vector2</code> noktasına ortalıyor. <code>target</code> oyuncunun yeri.</p><ul><li>Kamera oyuncuyu yumuşak takip etsin.</li><li>Bölümün dışını göstermesin. Ekran 640×360, bir tile 32 piksel.</li></ul>`,
        hints: [
          'Kameranın yerini bir değişkende tut. Her karede hedefe biraz yaklaştır, <code>lerp</code> dersindeki <code>1.0 - exp(...)</code> burada da işine yarar.',
          'Kamera ekranın ortası. En solda 320, en sağda bölümün genişliği eksi 320 olabilir. <code>clamp</code> ile sınırla.',
          'Bölüm ekrandan küçükse üst sınır alttan küçük çıkar, bunu <code>max</code> ile düzelt.',
        ],
        tests: [
          { label: 'Kamera seviyenin dışını göstermez', js: FT.kamSinir },
          { label: 'Kamera yumuşak takip eder', js: FT.kamTakip },
        ],
        cozum: finalKod(13),
      },
    ],
    ozet: {
      oyun: "Godot'da bu kodu ayrı sahnelere bölersin: Player, Enemy, Bullet, Camera2D, TileMap. Sıradaki iş, oyunu editörde kurmak.",
    },
    vis: {
      kind: 'stage',
      level: 'script',
      fallback: FINAL_LV,
      buttons: ['ui_left', 'ui_right', 'jump', 'dash', 'attack'],
      enumName: 'State',
    },
  };

  /* ---------- kayıt ---------- */
  const NEW = [YURU, ZIPLA, DASH, DUVAR, HASAR, ATES, KAMERA, DUSMAN, TOPLAMA, ZINDAN, FINAL];
  /* Görev metinleri satırı vermez, davranışı anlatır. Satırın kendisi ipuçlarında. */
  const ad = (...x) =>
    '<p class="adlar">Testlerin aradığı adlar: ' + x.map(t => '<code>' + t + '</code>').join(', ') + '.</p>';
  const GOREVLER = {
    zipla: {
      'Yerçekimi':
        '<p>Karakter havada asılı kalıyor. Yerde olmadığı her karede aşağı doğru hızlansın. Saniyede ne kadar hızlanacağını <code>GRAVITY</code> söylüyor.</p><p>Bu da bir ivme. Yürüme dersinde <code>ACCELERATION</code> sayısını neyle çarpmıştın?</p>' +
        ad('const GRAVITY = 1500.0'),
      'Zıpla':
        '<p><code>"jump"</code> tuşuna basınca karakter yerdeyse zıplasın. Tuşu basılı tutunca tekrar tekrar zıplamasın.</p><p>Godot\'da yukarı eksi yön, <code>JUMP_VELOCITY</code> de bu yüzden eksi. Bu sayılarla karakter yaklaşık 3 tile yükselir.</p>' +
        ad('const JUMP_VELOCITY = -560.0'),
      'Değişken yükseklik ve düşme sınırı':
        "<p>Zıplamaya iki ayar daha ekle:</p><ul><li>Tuş erken bırakılırsa zıplama kısa kalsın. Karakter hâlâ yukarı gidiyorsa dikey hızını 0.4 katına indir.</li><li>Düşme hızı <code>MAX_FALL_SPEED</code>'i hiç geçmesin.</li></ul>" +
        ad('const MAX_FALL_SPEED = 700.0'),
      'Coyote time':
        '<p>Kenardan düştükten sonraki 0,1 saniye içinde hâlâ zıplanabilsin. Bir sayaç tut: yerdeyken dolu olsun, havada azalsın. Zıplama artık yere değil bu sayaca baksın.</p><p>Dikkat: Zıpladıktan hemen sonra sayaçta hâlâ süre var. Sıfırlamazsan ne olur?</p>' +
        ad('const COYOTE = 0.1', 'var coyote = 0.0'),
      'Jump buffer':
        '<p>Yere inmeden hemen önce basılan zıplama da sayılsın. Tuşa basınca ikinci bir sayaç dolsun, her karede azalsın.</p><p>İki sayaçta da süre varsa karakter zıplasın ve ikisi de sıfırlansın.</p>' +
        ad('const BUFFER = 0.1', 'var buffer = 0.0'),
    },
    dash: {
      'Bakış yönü':
        '<p>Yürüme ve zıplama hazır, onlara dokunma.</p><p>Karakter nereye bakıyor? Bunu <code>facing</code> değişkeninde tut. Sağa yürürken 1, sola yürürken -1 olsun. Tuş bırakılınca son değer kalsın.</p><p>Şu yazım işine yarar: <code>x = A if condition else B</code>. Şart doğruysa A, değilse B olur.</p>' +
        ad('var facing = 1'),
      'Dash hareketi':
        '<p>Dash zamanı. <code>"dash"</code> tuşuna basınca karakter 0,15 saniye boyunca baktığı yöne sabit hızla gitsin.</p><p>Bu sürede düşmesin, yön tuşlarını da dinlemesin. Kalan süreyi bir sayaçta tut.</p>' +
        ad('const DASH_SPEED = 600.0', 'const DASH_TIME = 0.15', 'var dash_time_left = 0.0'),
      'Cooldown':
        '<p>Art arda dash yapılamasın. Bir dash başladıktan 0,4 saniye sonra yenisi gelebilsin.</p><p>Bekleme sayacı dash sürerken de azalmalı. Azaltan satırı nereye koyarsan hiç atlanmaz?</p>' +
        ad('const DASH_COOLDOWN = 0.4', 'var dash_cooldown_left = 0.0'),
      'Havada tek dash':
        '<p>Havada sadece bir kez dash yapılabilsin. Dash başlayınca hak gitsin, ayak yere değince geri gelsin.</p>' +
        ad('var can_dash = true'),
    },
    duvar: {
      'Duvar kayması':
        "<p>Karakter duvara yaslanmış düşüyorsa hızı <code>SLIDE_SPEED</code>'i geçmesin. Yukarı çıkarken yavaşlatma.</p><p><code>is_on_wall_only()</code> karakter duvardaysa ama yerde değilse <code>true</code> verir.</p>" +
        ad('const SLIDE_SPEED = 90.0'),
      'Duvar zıplaması':
        '<p>Duvardayken zıplayınca karakter hem yukarı hem duvardan uzağa fırlasın. Yerdeki zıplama eskisi gibi kalsın.</p><p>Hangi yana gideceğini <code>get_wall_normal().x</code> söyler.</p>' +
        ad('const WALL_PUSH = 260.0'),
      'Kontrol kilidi':
        '<p>Duvara doğru basarken zıpla. Karakter hemen duvara dönüyor.</p><p>Duvardan zıpladıktan sonra 0,18 saniye yön tuşları yatay hızı değiştirmesin. Süre bitince her şey eskisi gibi olsun.</p>' +
        ad('const LOCK = 0.18', 'var lock_left = 0.0'),
    },
    hasar: {
      'Can ve take_damage':
        "<p>Karakterin 3 canı olsun. Dikene değince sahne <code>take_damage(source)</code> fonksiyonunu çağırıyor, onu sen yazacaksın. Her seferinde can 1 azalsın ama 0'ın altına inmesin.</p>" +
        ad('const MAX_HEALTH = 3', 'var health', 'func take_damage(source: Vector2)'),
      'Knockback':
        '<p>Vurulan karakter kaynaktan uzağa ve biraz yukarı savrulsun. <code>source</code> vuran şeyin yeri. Karakter onun sağında mı, solunda mı?</p><p>Yön tuşları savrulmayı bozmasın diye 0,25 saniyelik bir kilit koy. Duvar dersindeki kilidin aynısı.</p>' +
        ad('const KNOCKBACK = Vector2(260, -320)', 'const LOCK_TIME = 0.25', 'var lock_left = 0.0'),
      'I-frame':
        "<p>Dikenin üstünde bir an durunca bütün canlar gidiyor. Hasar aldıktan sonra 1 saniye yeni hasar gelmesin. Bu sürede gelen vuruş canı da hızı da değiştirmesin.</p><p><code>invincible</code> 0'dan büyükken sahne karakteri yakıp söndürür.</p>" +
        ad('const INVINCIBLE_TIME = 1.0', 'var invincible = 0.0'),
      "Sarsıntı ve ölüm signal'i":
        "<p>Son iki parça kaldı.</p><ul><li>Hasar alınca <code>shake</code> 1.0 olsun ve saniyede 2 hızla 0'a insin. Ekranı sahne sallıyor, sen sadece sayıyı ver.</li><li>Can bitince <code>died</code> haberi bir kez gitsin.</li></ul>" +
        ad('var shake = 0.0', 'signal died'),
    },
    ates: {
      'Ateş et':
        '<p><code>"attack"</code> basılıyken <code>bullets</code> dizisine yeni bir mermi ekle. Mermi bir sözlük olsun:</p><ul><li><code>"position"</code>: karakterin 16 px önü, 4 px yukarısı.</li><li><code>"velocity"</code>: baktığı yöne <code>BULLET_SPEED</code>.</li><li><code>"lifetime"</code>: <code>BULLET_LIFETIME</code> saniye.</li></ul><p>Bunu <code>move_and_slide()</code>\'dan sonra yap, karakterin yeri güncel olsun.</p>' +
        ad('const BULLET_SPEED = 520.0', 'const BULLET_LIFETIME = 0.8', 'var bullets = []'),
      'Mermileri hareket ettir ve temizle':
        "<p>Mermiler çıktığı yerde duruyor. Her karede hepsini hızları kadar ilerlet ve ömürlerini azalt. Ömrü bitenleri diziden sil.</p><p>Silerken sondan başa git, yoksa bir mermiyi atlarsın. Döngü Yardım'daki Defter'de var.</p>",
      'Atış hızı ve mermi sınırı':
        "<p>Tuş basılıyken saniyede 4 mermi çıksın. Ekranda aynı anda en fazla 5 mermi olsun. Dash'teki bekleme sayacını hatırla, burada da aynısı lazım.</p>" +
        ad('const SHOOT_COOLDOWN = 0.25', 'const MAX_BULLETS = 5', 'var shot_cooldown_left = 0.0'),
    },
    kamera: {
      'Yumuşak takip':
        "<p><code>update_camera(target, delta)</code> fonksiyonunu yaz. Her çağrıda <code>camera</code> hedefe biraz yaklaşsın, sonra yeni yerini versin. Oranı Yardım'daki Defter'de bulabilirsin.</p>" +
        ad(
          'const CAMERA_FOLLOW = 5.0',
          'var camera = Vector2(320, 180)',
          'func update_camera(target: Vector2, delta: float) -> Vector2',
        ),
      'İleri bakış':
        '<p>Koşarken kamera önünü göstersin. Kamera karaktere değil, karakterin 0,35 saniye sonra olacağı yere yaklaşsın. Bunu sadece yatayda yap, dikeyde yaparsan ekran çok sallanır.</p>' +
        ad('const LOOK_AHEAD = 0.35'),
      'Seviye sınırları':
        '<p>Bölümün kenarında boşluk görünüyor. Kamera hedefe yaklaştıktan sonra onu bölümün içinde tut.</p><p><code>camera</code> ekranın tam ortası. Sol kenara en fazla ne kadar yaklaşabilir?</p>' +
        ad('const SCREEN = Vector2(640, 360)', 'const LEVEL_SIZE = Vector2(3200, 448)'),
      'Sert inişte sarsıntı':
        "<p>Yere 600'den hızlı çarpınca <code>shake</code> 0.6 olsun. Sonra saniyede <code>SHAKE_DECAY</code> hızla 0'a insin. Normal zıplamada ekran sallanmasın.</p><p>Dikkat: <code>move_and_slide()</code> yere değince dikey hızı 0 yapar. Çarpma hızını ondan önce kaydet.</p>" +
        ad('var shake = 0.0', 'const SHAKE_DECAY = 1.5'),
    },
    dusman: {
      'Devriye':
        '<p>Düşman, başladığı yerin 96 px sağı ile 96 px solu arasında gidip gelsin. <code>update_enemy</code> içinde <code>match d["state"]:</code> kur, şimdilik sadece <code>PATROL</code> kısmını yaz.</p><p>Sınırı geçince <code>d["direction"]</code> dönsün, <code>d["velocity"]</code> da ona göre değişsin.</p>' +
        ad(
          'enum State { PATROL, CHASE, ATTACK, RETURN }',
          'const PATROL_DISTANCE = 96.0',
          'const PATROL_SPEED = 60.0',
          'func update_enemy(d: Dictionary, player: Vector2, delta: float)',
        ),
      'Görüş ve kovalama':
        "<p>Düşman seni görünce kovalasın. Görmesi için yatayda <code>SIGHT_RANGE</code>'den, dikeyde 48 px'ten yakın olman lazım.</p><p>Görünce <code>CHASE</code> durumuna geçsin ve sana koşsun. Yatayda <code>LOSE_RANGE</code>'den uzağa kaçarsan ya da başka kata geçersen bıraksın, şimdilik devriyeye dönsün.</p><p>İki uzaklık aynı olsaydı düşman tam sınırda bir kovalar bir bırakırdı.</p>" +
        ad('const SIGHT_RANGE = 160.0', 'const LOSE_RANGE = 220.0', 'const CHASE_SPEED = 130.0'),
      'Saldırı':
        '<p>Kovalarken yatayda 28 px\'ten yakına gelirse <code>ATTACK</code> durumuna geçip dursun. 0,6 saniye bekleyip yeniden kovalasın.</p><p>Süreyi <code>d["time"]</code> içinde say. Saldırıya her girişte sıfırlamayı unutma.</p>' +
        ad('const ATTACK_RANGE = 28.0', 'const ATTACK_TIME = 0.6'),
      'Geri dönüş':
        "<p>Seni kaybedince olduğu yerde gezmeye başlamasın. Önce <code>RETURN</code> durumunda başladığı yere yürüsün. 4 px'ten yakına gelince devriyeye geçsin.</p><p>Dönerken seni yeniden görürse yine kovalasın.</p>" +
        ad('const RETURN_SPEED = 80.0'),
    },
    toplama: {
      'Puan':
        '<p>Karakter paraya değince sahne <code>coin_collected()</code> fonksiyonunu çağırıyor. Her parada <code>score</code> 10 artsın. Bunu daha önce yaptın, bu sefer baştan sen yaz.</p>' +
        ad('var score = 0', 'func coin_collected()'),
      'Kombo':
        "<p>1,5 saniye içinde art arda alınan paralar kombo yapsın. İlk para 10, ikinci 20, üçüncü 30 puan versin. Süre dolunca kombo 0'a dönsün.</p><p>Yardım'daki Defter'deki kod işin yarısı. Süreyi nerede dolduracaksın, nerede azaltacaksın?</p>" +
        ad('const COMBO_TIME = 1.5', 'var combo = 0', 'var combo_time_left = 0.0'),
      'Signal':
        '<p>Puan her değiştiğinde <code>score_changed</code> haberi gitsin, yanında yeni puan olsun. Önce puanı artır, sonra haber ver. Yoksa dinleyenler eski puanı görür.</p>' +
        ad('signal score_changed(new_score)'),
    },
  };
  /* Yürüme ve zıplama her derste yeniden yazılmaz: ilk adımın çözümü başlangıç kodu olur, testleri sonraki adıma geçer. */
  DASH.starter =
    DASH.steps[0].cozum
      .split('\n')
      .filter(l => !/facing|direction != 0/.test(l))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n') + '\n';
  DASH.steps[0].baslik = 'Bakış yönü';
  [
    'zipla',
    'zipla',
    'dash',
    'dash',
    'toplama',
    'hasar',
    'hasar',
    'ates',
    'ates',
    'dusman',
    'dusman',
    '',
    'kamera',
  ].forEach((id, i) => {
    if (id) FINAL.steps[i].eski = id;
  }); /* final: adımın yanında senin eski kodun görünür */
  for (const L of [ZIPLA, DUVAR, HASAR, ATES, KAMERA, DUSMAN, TOPLAMA]) {
    const s = L.steps.shift(),
      n = L.steps[0];
    L.starter = s.cozum.trimEnd() + '\n';
    n.tests = n.tests.concat(s.tests);
  }
  for (const L of NEW)
    for (const s of L.steps) {
      const m = GOREVLER[L.id];
      if (m) {
        if (!m[s.baslik]) throw new Error('görev metni yok: ' + L.id + ' ' + s.baslik);
        s.gorev = m[s.baslik];
      }
    }
  for (const L of [DUVAR, HASAR, ATES, KAMERA, DUSMAN, TOPLAMA])
    L.steps[0].gorev = '<p>Yürüme ve zıplama hazır, onlara dokunma.</p>' + L.steps[0].gorev;
  ZIPLA.steps[0].gorev = '<p>Yürüme kodun hazır, üstüne ekleyeceksin.</p>' + ZIPLA.steps[0].gorev;
  for (const L of NEW) {
    L.cozum = L.steps[L.steps.length - 1].cozum;
    L.hints = L.steps[0].hints;
  }
  root.LESSONS = root.LESSONS.filter(l => l.ch !== 'm').concat(NEW);
  const m = root.CHAPTERS.find(c => c.id === 'm');
  if (m) {
    m.title = 'Oyun mekanikleri';
    m.desc =
      'Yürüme, zıplama, dash, duvar zıplaması, hasar, mermiler, kamera, enemy AI, kombo ve procedural zindan. Her mekaniği sıfırdan, adım adım kendin kuruyorsun.';
  }
  if (!root.CHAPTERS.find(c => c.id === 'o'))
    root.CHAPTERS.push({ id: 'o', title: 'Final: mini oyun', desc: 'Bütün mekanikler tek oyunda.' });
  root.CHAPTERS.push({ id: 'e', title: 'Merak edersen', desc: 'Hız ve bellek üzerine dört konu.' });
  root.MECH_LEVELS = { TL, FINAL_LV, MY_LV, LV };
})(typeof window !== 'undefined' ? window : globalThis);
