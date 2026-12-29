/* blank_page.js — "boş sayfa" görevleri: hazır iskelet yok, ad yok, yalnızca ne olması gerektiği yazar.
   Testler kodun içine değil, ortaya çıkan davranışa bakar; sınırlar geniştir, çünkü sayıları öğrenci seçer.
   Her bölümün sonuna doğru bir tane var (yeri order.js'te). Alanlar DERS ile aynı, farkları:
   ara: boş sayfaya geçiş görevi, kodun bir kısmı hazır, planı yok (değer, başlığın altında yazan not).
   bak: takılınca dönülecek derslerin id'leri, plan: ders bitince gösterilen örnek bölme.
   Kabul edilmesi ve edilmemesi gereken başka yazımlar test_blank_page.js'te denenir. */
(function (root) {
  'use strict';
  const GD = root.GD,
    md = root.DERSMD,
    sat = s => md(s).replace(/^<p>|<\/p>$/g, ''),
    N = v => GD.num(v),
    T32 = 32;
  const LV = (w, h, f) => {
    const a = Array.from({ length: h }, (_, j) =>
      Array.from({ length: w }, (_, i) => (j === 0 || j === h - 1 || i === 0 || i === w - 1 ? '#' : '.')),
    );
    if (f) f(a);
    return a.map(r => r.join(''));
  };
  function BOS(id, ch, title, o) {
    root.DERS(id, ch, title, {
      k: o.k || 'Hazır kod yok. Takılırsan bu derslerde yazdığın kodlara bak.',
      g: o.g,
      b: o.b || 'extends CharacterBody2D',
      z: o.z,
      i: o.i,
      t: o.t,
      oyun: o.oyun,
      sahne: o.sahne,
    });
    const L = root.LESSONS.find(l => l.id === id);
    L.bos = { bak: o.bak, ara: o.ara };
    if (o.plan) L.plan = o.plan.map(sat);
    if (o.vis) L.vis = o.vis;
  }
  /* defterdeki bağlantılar, başlıklar bütün dersler yüklenince belli olur */
  root.BOSDEFTER = L =>
    L.konu +
    '<ul>' +
    L.bos.bak.map(i => `<li><a href="#ders-${i}">${sat(root.LESSONS.find(l => l.id === i).title)}</a></li>`).join('') +
    '</ul>';

  /* ---------- ölçüm yardımcıları: yalnızca gövdenin yerine ve hızına bakarlar ---------- */
  const DUZ = LV(40, 14),
    YER = 13 * T32 - 16;
  const kur = (T, x, lv, y) => {
    const s = T.sim({ level: lv || DUZ, x: x || 600, y: y || YER });
    s.run(0.15, []);
    return s;
  };
  const yuru = T => {
    const s = kur(T, 600),
      a = s.body.pos.x;
    s.run(0.5, ['ui_right']);
    const b = s.body.pos.x;
    if (b - a < 25)
      return b < a - 5
        ? 'Sağa basınca sola gitti.'
        : 'Sağa basılı tuttum, yarım saniyede ' + Math.round(b - a) + ' piksel gitti. Yürüdüğü belli olmuyor.';
    if (b - a > 400) return 'Yarım saniyede ' + Math.round(b - a) + ' piksel gitti. Ekrandan fırlıyor, biraz yavaşlat.';
    s.run(0.7, []);
    const c = s.body.pos.x;
    s.run(0.2, []);
    if (Math.abs(s.body.pos.x - c) > 1) return 'Tuşu bıraktım, karakter hâlâ gidiyor.';
    s.run(0.5, ['ui_left']);
    return c - s.body.pos.x > 25 ? true : 'Sola basınca sola gitmedi.';
  };
  const dus = T => {
    const s = T.sim({ level: DUZ, x: 600, y: 90 });
    s.run(2.5, []);
    return s.body.floor && Math.abs(s.body.pos.y - YER) < 2
      ? true
      : 'Havadan bıraktım, 2,5 saniye geçti, hâlâ yere inmedi.';
  };
  const zipla = T => {
    const s = kur(T);
    s.step(['jump']);
    let ust = s.body.pos.y;
    s.run(2.5, [], x => {
      ust = Math.min(ust, x.body.pos.y);
    });
    const h = YER - ust;
    if (h < 20)
      return (
        'Yerdeyken zıpla tuşuna bastım, karakter ' +
        (h < 2 ? 'yerinden kalkmadı.' : Math.round(h) + ' piksel kalktı, zıpladığı belli olmuyor.')
      );
    if (h > 330) return 'Tavana çarpacak kadar zıpladı.';
    return s.body.floor ? true : 'Zıpladı ama 2,5 saniyede yere dönmedi.';
  };
  const TEMEL = [
    ['Sağa sola yürür, bırakınca durur', yuru],
    ['Havadan bırakınca yere iner', dus],
    ['Yerdeyken zıplar ve geri iner', zipla],
  ];
  const HAVADA = [
    'Havadayken bir daha zıplamaz',
    T => {
      const s = kur(T);
      s.step(['jump']);
      s.run(0.15, []);
      if (s.body.floor) return 'Önce yerden zıplayabilmeli.';
      for (let i = 0; i < 12; i++) {
        const v = s.body.vel.y;
        s.step(i % 2 ? [] : ['jump']);
        if (s.body.vel.y < v - 60) return 'Havadayken tuşa bastım, bir daha zıpladı.';
      }
      return true;
    },
  ];
  const num1 = x => x.toFixed(1).replace('.', ',');
  const sahne = (buttons, level, ek) => Object.assign({ kind: 'stage', level, buttons }, ek);

  /* ================= 1. bölüm ================= */
  BOS('ara-satir', 't', 'Eksik satırlar', {
    ara: 'Ara görev. Kodun iskeleti hazır, üç satırı sen yazacaksın.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Karakter hiçbir şey yapmıyor. Kodda üç satır eksik. Notların olduğu yerleri doldur:
- Sağa sola yürüsün, tuşu bırakınca dursun.
- Havada kalmasın, düşsün.
- Zıpla tuşuna basınca zıplasın, ama sadece yerdeyken.
Hızı ve zıplama gücünü sen seç.`,
    b: `
extends CharacterBody2D

const SPEED = 200.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	# 1) yürüsün

	# 2) düşsün

	if Input.is_action_just_pressed("jump"):
		# 3) yerdeyse zıplasın
		pass
	move_and_slide()`,
    i: [
      "Sırayla git. Önce sadece 1. satırı yaz, Oyna'ya bas ve yürüt.",
      'Yürümek için [[velocity.x]], yön çarpı [[SPEED]] olsun. Düşmek için [[velocity.y]] her karede artsın. Ne kadar artacağını [[delta]] ile çarp.',
      'Zıplamadan önce [[is_on_floor()]] diye sor. Yerdeyse [[velocity.y]] eksi bir sayı olsun, çünkü yukarı eksi yöndür.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -560
	move_and_slide()`,
    t: [...TEMEL, HAVADA],
    bak: ['uyandir', 'yerde'],
    oyun: 'Platform oyunlarının çoğunda karakter bu üç satıra benzer bir kodla hareket eder. Oyundan oyuna sayılar değişir.',
    vis: sahne(
      ['ui_left', 'ui_right', 'jump'],
      LV(24, 12, a => {
        a[8][6] = a[8][7] = a[8][8] = '=';
        a[7][14] = a[7][15] = a[7][16] = '=';
        a[10][3] = 'P';
        a[7][7] = a[6][15] = a[10][21] = 'C';
      }),
    ),
  });

  BOS('ara-ay', 't', 'Ay yürüyüşü', {
    ara: 'Ara görev. Fonksiyonların adları hazır, içleri boş.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Karakterin Ay'a indi! Burada her şey yavaş düşüyor. Üç fonksiyonun içini doldur:
- [[walk]]: sağa sola yürüsün, tuşu bırakınca dursun.
- [[fall]]: düşsün ama yavaş yavaş.
- [[jump]]: sadece yerdeyken zıplasın. Zıplayınca en az bir buçuk saniye havada kalsın.
Sayıları Oyna'ya basıp deneyerek bul.`,
    b: `
extends CharacterBody2D

func _physics_process(delta):
	walk()
	fall(delta)
	jump()
	move_and_slide()

func walk():
	pass

func fall(delta):
	pass

func jump():
	pass`,
    i: [
      "Tek tek git. Önce [[walk]] yaz, Oyna'ya bas. Çalışıyorsa [[fall]] fonksiyonuna geç.",
      '[[walk]] içinde yönü [[Input.get_axis("ui_left", "ui_right")]] ile al. [[jump]] içinde iki şey sor: tuşa yeni mi basıldı, karakter yerde mi?',
      "Havada az kalıyorsa [[fall]] içindeki sayıyı küçült. Önceki derslerde 1500'dü, burada 500 civarını dene.",
    ],
    z: `
extends CharacterBody2D

func _physics_process(delta):
	walk()
	fall(delta)
	jump()
	move_and_slide()

func walk():
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * 120

func fall(delta):
	velocity.y += 500 * delta

func jump():
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -450`,
    t: [
      ...TEMEL,
      HAVADA,
      [
        'Zıplayınca en az 1,5 saniye havada kalır',
        T => {
          const s = kur(T);
          let n = 0,
            bitti = false;
          s.step(['jump']);
          s.run(4, [], x => {
            if (x.body.floor) bitti = true;
            else if (!bitti) n++;
          });
          const sn = n / 60;
          return sn >= 1.45 ? true : sn < 0.1 ? 'Tuşa bastım, zıplamadı.' : num1(sn) + ' saniye havada kaldı.';
        },
      ],
    ],
    bak: ['uyandir', 'yerde', 'firlat', 'oda-merdiven'],
    oyun: 'Düşme hızı ve zıplama gücü karakterin hissini değiştirir. Aynı iki sayıyla ağır bir robot da yapabilirsin, hafif bir hayalet de.',
    vis: sahne(
      ['ui_left', 'ui_right', 'jump'],
      LV(24, 14, a => {
        a[8][8] = a[8][9] = a[8][10] = '=';
        a[5][15] = a[5][16] = a[5][17] = '=';
        a[12][3] = 'P';
        a[7][9] = a[4][16] = a[12][21] = 'C';
      }),
    ),
  });

  BOS('bos-t', 't', 'İlk karakterin', {
    g: `Bu sefer kodu baştan sen yazıyorsun. Sadece ilk satır hazır. Karakterin şunları yapsın:
- Sağa sola yürüsün, tuşu bırakınca dursun.
- Havada kalmasın, düşsün.
- Yerdeyken zıplasın. Havadayken tuş işe yaramasın.
- Zıpla tuşunu basılı tutunca sadece bir kez zıplasın.
Hızı, zıplama gücünü ve adları sen seç. Testler karakterin ne yaptığına bakıyor, kodunu istediğin gibi yazabilirsin.`,
    i: [
      'Hepsini birden yazma. Önce karakteri yürüt ve çalıştır. Oluyorsa düşmeyi ekle.',
      'Kodunu [[_physics_process(delta)]] içine yaz, o her karede çalışır. Önce hızı hesapla, en sona [[move_and_slide()]] koy.',
      'Düşmek için [[velocity.y]] her karede biraz artsın. Zıplamak için tuşa yeni basıldı mı ve [[is_on_floor()]] doğru mu diye bak. İkisi de tamamsa [[velocity.y]] eksi bir sayı olsun.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0

func _physics_process(delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -560
	move_and_slide()`,
    t: [
      ...TEMEL,
      HAVADA,
      [
        'Basılı tutunca bir kez zıplar',
        T => {
          const s = kur(T);
          let n = 0,
            on = true;
          s.run(3, ['jump'], x => {
            if (on && !x.body.floor) n++;
            on = x.body.floor;
          });
          return n === 1
            ? true
            : n
              ? 'Tuşu 3 saniye basılı tuttum, ' + n + ' kez zıpladı.'
              : 'Tuşa bastım, hiç zıplamadı.';
        },
      ],
    ],
    bak: ['uyandir', 'yerde', 'firlat'],
    plan: [
      'Karakter yürüsün: yön tuşundan bir hız çıkar, karakteri hareket ettir.',
      'Düşsün: aşağı hız her karede biraz artsın.',
      'Zıplasın: tuşa yeni basıldıysa yukarı hız ver.',
      'Sadece yerdeyken zıplasın.',
    ],
    oyun: 'Yeni bir platform oyununa başlarken ilk bunu yazarsın. Artık boş bir dosyadan başlayabilirsin.',
    vis: sahne(
      ['ui_left', 'ui_right', 'jump'],
      LV(24, 12, a => {
        a[8][9] = a[8][10] = a[8][11] = '=';
        a[6][15] = a[6][16] = a[6][17] = '=';
        a[10][3] = 'P';
        a[7][10] = a[5][16] = a[10][20] = 'C';
      }),
    ),
  });

  /* ================= 2. bölüm ================= */
  const KULE = [
    '  /\\',
    ' /  \\',
    ...Array.from({ length: 12 }, (_, i) => ((i + 1) % 3 ? '|    |' : '| [] |')),
    '======',
  ];
  BOS('bos-u', 'u', 'Gece kulesi', {
    b: 'extends Node',
    g: `Oyun açılınca ekrana bu kule çizilsin:

~~~
  /\\
 /  \\
|    |
|    |
| [] |
|    |
|    |
| [] |
|    |
|    |
| [] |
|    |
|    |
| [] |
======
~~~

Tek kural var: kodunda en fazla **5 tane** [[print]] olsun. Pencerelerin hangi katlarda olduğuna bak.

Bitince kuleyi 30 kat yapmayı dene. Kodda kaç yeri değiştirdin?`,
    i: [
      'Kule üç parçadan oluşuyor: çatı, katlar ve zemin. Çatıyla zemini birer kez çizeceksin.',
      'Katları bir [[for]] döngüsü çizsin. Pencereli katlar hangileri? 3, 6, 9, 12.',
      "Bir sayı 3'e tam bölünüyorsa [[%]] ile kalanı 0 çıkar. [[range(1, 13)]] 1'den 12'ye kadar sayar.",
    ],
    z: `
extends Node

const FLOORS = 12

func _ready():
	print("  /\\\\")
	print(" /  \\\\")
	for i in range(1, FLOORS + 1):
		if i % 3 == 0:
			print("| [] |")
		else:
			print("|    |")
	print("======")`,
    t: [
      { out: KULE, label: 'Kule aynen çiziliyor' },
      [
        'En fazla 5 print var',
        T => {
          const n = (T.src.replace(/#.*/g, '').match(/\bprint\w*\s*\(/g) || []).length;
          return n > 5
            ? 'Kodunda ' + n + ' print var. Birbirine benzeyen satırları bir döngüye çizdir.'
            : n
              ? true
              : 'Kodunda hiç print yok.';
        },
      ],
    ],
    bak: ['dongu', 'intfloat', 'merhaba'],
    plan: [
      'Çatıyı yazdır.',
      'On iki katı bir döngüyle yazdır.',
      "Kat numarası 3'e bölünüyorsa pencereli olanı seç.",
      'Zemini yazdır.',
    ],
    oyun: 'Bölümü koda kurdurmak istersen döngü tekrar eden yerleri kurar, bir şart da farklı olanları seçer.',
  });

  /* ================= 3. bölüm ================= */
  const KUYU = LV(20, 26, a => {
    for (const [x, y] of [
      [4, 19],
      [5, 19],
      [6, 19],
      [13, 15],
      [14, 15],
      [15, 15],
      [4, 10],
      [5, 10],
      [6, 10],
      [12, 6],
      [13, 6],
      [14, 6],
    ])
      a[y][x] = '=';
    a[24][9] = 'P';
    a[18][5] = a[14][14] = a[9][5] = a[5][13] = 'C';
  });
  const BORU = LV(20, 60),
    BY = 59 * T32 - 16;
  BOS('bos-m', 'm', 'Jetpack', {
    g: `Karakterin sırtına bir jetpack tak.

- Sağa sola yürüsün, boşta kalınca düşsün.
- Zıpla tuşu basılı kaldıkça yükselsin, bırakınca düşsün.
- Yakıt sınırlı olsun. Yaklaşık bir saniye uçsun, sonra tuş basılı olsa da düşsün.
- Tuşu bırakıp yeniden basınca kalan yakıtla devam etsin.
- Yere değince yakıt dolsun.

Tepedeki paraya ulaşmak için yakıtı bölerek kullan.`,
    i: [
      'Yeni olan tek şey yakıt. Kaç saniyelik uçuş kaldığını bir değişkende tut.',
      'Tuşun basılı olup olmadığını [[Input.is_action_pressed("jump")]] söyler. Tuş basılıysa ve yakıt varsa yukarı hızlan, yakıtı [[delta]] kadar azalt.',
      'Yukarı itiş yerçekiminden güçlü olsun, yoksa karakter kalkmaz. Yakıtı [[is_on_floor()]] doğruyken doldur.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 900.0
const THRUST = 1700.0
const TANK = 1.0

var fuel = TANK

func _physics_process(delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += GRAVITY * delta
	if Input.is_action_pressed("jump") and fuel > 0:
		velocity.y -= THRUST * delta
		fuel -= delta
	move_and_slide()
	if is_on_floor():
		fuel = TANK`,
    t: [
      TEMEL[0],
      TEMEL[1],
      [
        'Basılı tutunca yükselir, bırakınca iner',
        T => {
          const s = kur(T, 320, BORU, BY);
          s.run(0.5, ['jump']);
          const h = BY - s.body.pos.y;
          if (h < 25) return 'Tuşu yarım saniye basılı tuttum, ' + Math.round(Math.max(0, h)) + ' piksel yükseldi.';
          s.run(6, []);
          return s.body.floor ? true : 'Tuşu bıraktım, 6 saniye geçti, yere inmedi.';
        },
      ],
      [
        'Yakıt bitince düşer',
        T => {
          const s = kur(T, 320, BORU, BY);
          let n = 0,
            dustu = -1;
          s.run(6, ['jump'], (x, i) => {
            if (dustu < 0 && x.body.vel.y > 30) dustu = i;
          });
          if (dustu < 0) return 'Tuşu 6 saniye basılı tuttum, hiç düşmeye başlamadı. Yakıt bitmiyor.';
          if (dustu > 210)
            return (
              'Tuşu basılı tuttum, ancak ' +
              (dustu / 60).toFixed(1).replace('.', ',') +
              ' saniye sonra düşmeye başladı. Yakıt bir saniye kadar yetsin.'
            );
          const g = kur(T, 320, BORU, BY);
          g.run(0.35, ['jump']);
          return g.body.vel.y < 0 ? true : 'Yakıt 0,35 saniyede bitti. Bir saniye kadar yetsin.';
        },
      ],
      [
        'Basış boşa gitmez, kalan yakıt durur',
        T => {
          const s = kur(T, 320, BORU, BY);
          s.run(0.4, ['jump']);
          s.run(0.15, []);
          const v = s.body.vel.y;
          s.run(0.2, ['jump']);
          return s.body.floor
            ? 'Tuşu bırakınca hemen yere indi. Biraz daha havada kalsın.'
            : s.body.vel.y < v
              ? true
              : 'Havada bırakıp yeniden bastım, yakıt varken jetpack çalışmadı.';
        },
      ],
      [
        'Havada depo dolmaz',
        T => {
          const s = kur(T, 320, BORU, BY);
          for (let i = 0; i < 90; i++) {
            s.run(0.1, ['jump']);
            s.run(0.1, []);
            if (i > 3 && s.body.floor) return true;
          }
          return 'Tuşa kesik kesik basarak 18 saniye havada kaldı. Yakıt yere değmeden doluyor.';
        },
      ],
      [
        'Yere değince yeniden uçar',
        T => {
          const s = kur(T, 320, BORU, BY);
          s.run(4, ['jump']);
          s.run(8, []);
          if (!s.body.floor) return 'Yakıt bittikten sonra yere inmedi.';
          const y = s.body.pos.y;
          s.run(0.5, ['jump']);
          return y - s.body.pos.y > 25 ? true : 'Yere indikten sonra jetpack bir daha çalışmadı.';
        },
      ],
    ],
    bak: ['zipla', 'dash', 'yuru'],
    plan: ['Yürüme ve düşme.', 'Tuş basılıyken yukarı it.', 'Yakıtı say, bitince itme.', 'Yere değince doldur.'],
    oyun: 'Koşma, su altında nefes ve büyü puanı için de aynı kodu kullanabilirsin. Kullandıkça azalır, belli bir anda yeniden dolar.',
    vis: sahne(['ui_left', 'ui_right', 'jump'], KUYU),
  });

  /* ================= 4. bölüm ================= */
  const UZUN = LV(160, 14);
  const izle = (s, sn, tus, iz) =>
    s.run(sn, tus, x => {
      iz.push([x.body.pos.x, x.body.pos.y]);
    });
  const uzak = (p, iz) => {
    let m = 1e9;
    for (let i = 0; i < iz.length; i++) {
      const [ax, ay] = iz[i],
        [bx, by] = iz[Math.min(i + 1, iz.length - 1)],
        dx = bx - ax,
        dy = by - ay,
        u = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy || 1)));
      m = Math.min(m, Math.hypot(p.x - ax - u * dx, p.y - ay - u * dy));
    }
    return m;
  };
  BOS('bos-k', 'k', 'Zamanı geri sar', {
    g: `Dikene düştün! Keşke zamanı iki saniye geri alabilsen.

- Karakter yürüsün, düşsün, zıplasın.
- Dash tuşu basılı kaldıkça zaman geri aksın. Karakter geldiği yoldan geri gitsin, zıplamaları da tersten yapsın.
- Tuşu bırakınca oyun oradan devam etsin.
- En fazla son **5 saniye** geri alınabilsin. Yol bitince karakter orada beklesin.

Geri gidebilmek için önceden neyi kaydetmen lazım?`,
    i: [
      'Karakterin nereden geçtiğini bilmen lazım. Her karede bunu bir listeye yaz.',
      'Listeye [[position]] yaz. Tuş basılıyken yürüme kodu çalışmasın, karakter listenin sonundaki yere gitsin. [[pop_back()]] sondakini hem verir hem siler.',
      'Saniyede 60 kare var, 5 saniye 300 kayıt eder. Liste daha uzunsa [[pop_front()]] ile en eskisini at. Liste boşsa bir şey almaya çalışma.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0
const MEMORY = 300

var trail = []

func _physics_process(delta):
	if Input.is_action_pressed("dash"):
		if not trail.is_empty():
			position = trail.pop_back()
		velocity = Vector2.ZERO
		return
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = -560
	move_and_slide()
	trail.append(position)
	if trail.size() > MEMORY:
		trail.pop_front()`,
    t: [
      ...TEMEL,
      [
        'Geldiği yoldan geri gider',
        T => {
          const s = kur(T, 400, UZUN),
            iz = [];
          izle(s, 0.8, ['ui_right'], iz);
          izle(s, 0.02, ['ui_right', 'jump'], iz);
          izle(s, 0.5, ['ui_right'], iz);
          const a = { x: s.body.pos.x, y: s.body.pos.y };
          let kot = 0;
          s.run(0.6, ['dash'], x => {
            kot = Math.max(kot, uzak(x.body.pos, iz));
          });
          if (a.x - s.body.pos.x < 20)
            return 'Sağa yürüyüp zıpladım, sonra dash tuşunu 0,6 saniye tuttum. Karakter geri gitmedi.';
          return kot < 14
            ? true
            : 'Geri gidiyor ama geldiği yoldan değil. Yoldan ' + Math.round(kot) + ' piksel saptı.';
        },
      ],
      [
        'Bırakınca oradan devam eder',
        T => {
          const s = kur(T, 900, UZUN);
          s.run(1, ['ui_right']);
          s.run(0.4, ['dash']);
          s.run(0.3, []);
          const a = s.body.pos.x;
          s.run(0.5, ['ui_right']);
          return s.body.pos.x - a > 25 ? true : 'Geri sarmayı bıraktım, karakter bir daha yürümedi.';
        },
      ],
      [
        'En fazla 5 saniye geri gider',
        T => {
          const s = kur(T, 200, UZUN),
            iz = [];
          izle(s, 9, ['ui_right'], iz);
          s.run(12, ['dash']);
          const g = iz.findIndex(p => p[0] >= s.body.pos.x - 2),
            sn = g < 0 ? 0 : (iz.length - g) / 60;
          return sn > 5.6
            ? '9 saniye yürüdüm, tuşu basılı tuttum. ' + sn.toFixed(1).replace('.', ',') + ' saniye geri gitti.'
            : sn < 4.4
              ? 'Sadece ' + sn.toFixed(1).replace('.', ',') + ' saniye geri gidebildi.'
              : true;
        },
      ],
      [
        'Yol bitince hata vermez',
        T => {
          const s = kur(T, 500, UZUN);
          s.run(2, ['dash']);
          s.run(0.4, []);
          const a = s.body.pos.x;
          s.run(0.5, ['ui_right']);
          return s.body.pos.x - a > 25 ? true : 'Boş yolda geri sardıktan sonra karakter yürüyemedi.';
        },
      ],
    ],
    bak: ['dizi', 'ates', 'yerde'],
    plan: [
      'Yürüme, düşme, zıplama.',
      'Her karede olduğun yeri bir listeye yaz.',
      'Tuş basılıyken yürümek yerine listenin sonundan geri git.',
      'Listeyi 5 saniyede sınırla, boşsa bekle.',
    ],
    oyun: 'Geri sarma yerine maçın tekrarını göstermek istersen listeyi baştan oku.',
    vis: sahne(
      ['ui_left', 'ui_right', 'jump', 'dash'],
      LV(40, 12, a => {
        a[10][3] = 'P';
        for (const x of [10, 11, 20, 21, 22]) a[10][x] = '^';
        for (const x of [15, 16, 17]) a[8][x] = '=';
        a[7][16] = a[10][26] = 'C';
        a[9][30] = a[10][30] = '#';
        a[10][35] = 'C';
      }),
    ),
  });

  /* ================= 5. bölüm ================= */
  const BEKCI = LV(16, 10, a => {
    a[8][2] = a[8][13] = '#';
    a[7][2] = a[7][13] = '#';
    a[8][7] = 'P';
  });
  const devriye = (T, sn) => {
    const s = T.sim({ level: BEKCI }),
      iz = [];
    s.run(sn || 24, [], x => {
      iz.push(x.body.pos.x);
    });
    return iz;
  };
  BOS('bos-d', 'd', 'Kendi bekçin', {
    g: `Bu sefer bir bekçi yapıyorsun. Kimse tuşa basmayacak, bekçi kendi kendine gezecek.

- Oyun başlayınca bir yöne yürüsün.
- Duvara gelince **yarım saniye** kadar dursun.
- Sonra dönüp öbür duvara yürüsün, orada da aynısını yapsın. Hep böyle sürsün.
- Havada bırakılırsa düşsün.

Bekçi duvarın dibinde titriyorsa dönüş kodun her karede yeniden çalışıyordur.`,
    i: [
      'Bekçinin iki durumu var: yürüyor ya da bekliyor. Hangisinde olduğunu bir değişkende tut.',
      "[[move_and_slide()]]'dan sonra [[is_on_wall()]] duvara değip değmediğini söyler. Değdiyse beklemeye geç ve yönü ters çevir.",
      'Beklerken sayacı [[delta]] kadar azalt. Bitince yeniden yürüsün. Duvara sadece yürürken bak.',
    ],
    z: `
extends CharacterBody2D

enum State { WALK, WAIT }

const SPEED = 90.0
const WAIT_TIME = 0.5

var state = State.WALK
var direction = 1
var wait_left = 0.0

func _physics_process(delta):
	velocity.y += 1500 * delta
	match state:
		State.WALK:
			velocity.x = direction * SPEED
		State.WAIT:
			velocity.x = 0
			wait_left -= delta
			if wait_left <= 0:
				state = State.WALK
	move_and_slide()
	if state == State.WALK and is_on_wall():
		direction = -direction
		wait_left = WAIT_TIME
		state = State.WAIT`,
    t: [
      TEMEL[1],
      [
        'Kendi başına yürür',
        T => {
          const iz = devriye(T, 1.5),
            d = Math.max(...iz) - Math.min(...iz);
          return d < 15
            ? 'Bir buçuk saniye bekledim, bekçi yerinden kıpırdamadı.'
            : d > 900
              ? 'Çok hızlı, göz takip edemez.'
              : true;
        },
      ],
      [
        'İki duvara da gider',
        T => {
          const iz = devriye(T),
            sol = Math.min(...iz),
            sag = Math.max(...iz);
          return sol > 120
            ? sag < 390
              ? 'İki duvara da ulaşamadı. Daha hızlı yürüsün.'
              : 'Sağdaki duvara gitti, soldakine hiç gitmedi.'
            : sag < 390
              ? 'Soldaki duvara gitti, sağdakine hiç gitmedi.'
              : true;
        },
      ],
      [
        'Duvarda yarım saniye bekler',
        T => {
          const iz = devriye(T),
            dur = [];
          let n = 0;
          for (let i = 1; i < iz.length; i++) {
            if (Math.abs(iz[i] - iz[i - 1]) < 0.05) n++;
            else {
              if (n > 1 && i > 20) dur.push(n);
              n = 0;
            }
          }
          if (!dur.length) return 'Duvara gelince hiç beklemedi.';
          if (dur.length < 2) return 'Bir kez bekledi. İkinci duvarda beklediğini görmedim.';
          const k = dur.find(d => d < 20 || d > 45);
          return k
            ? 'Bir duvarda ' + (k / 60).toFixed(2).replace('.', ',') + ' saniye bekledi. Yarım saniye kadar olmalı.'
            : true;
        },
      ],
      [
        'Duvarda titremez',
        T => {
          const iz = devriye(T);
          let y = 0,
            son = 0;
          for (let i = 1; i < iz.length; i++) {
            const d = Math.sign(Math.round((iz[i] - iz[i - 1]) * 20));
            if (d && d !== y) {
              if (y && i - son < 25) return 'Duvarın dibinde ileri geri titriyor.';
              y = d;
              son = i;
            }
          }
          return true;
        },
      ],
    ],
    bak: ['durum', 'dusman', 'duvar'],
    plan: [
      'Bir yöne yürüsün, düşsün.',
      'Duvara değince yön ters dönsün.',
      'Dönmeden önce beklesin: ikinci bir hal ve bir sayaç.',
      'Beklerken duvara yeniden bakmasın.',
    ],
    oyun: "Mario'daki Goomba da gider gelir. Bekçine oyuncuyu gören üçüncü bir durum ekleyebilirsin.",
    vis: sahne([], BEKCI),
  });

  /* ================= 6. bölüm ================= */
  const YUKSEK = LV(40, 22),
    YY = 21 * T32 - 16;
  const cak = (T, tus) => {
    const s = T.sim({ level: YUKSEK, x: 600, y: 120 });
    s.run(0.15, tus || []);
    s.step([...(tus || []), 'ui_down']);
    return s;
  };
  BOS('bos-h', 'h', 'Yere çakılma', {
    g: `Mario havadayken kendini yere çakabiliyor. Şimdi bunu sen yapıyorsun.

- Karakter yürüsün, düşsün, zıplasın.
- Havadayken aşağı tuşuna basınca kısacık bir an **havada asılı kalsın**.
- Sonra normal düşüşten çok daha hızlı, dümdüz aşağı insin.
- Yere vurunca kısa bir an kıpırdayamasın, sonra her şey normale dönsün.
- Yerdeyken aşağı tuşu bir işe yaramasın.

Asılı kalma ve bekleme sürelerini sen seç. Birini sıfır yap ve farkına bak.`,
    i: [
      'Dört durum var: normal, asılı, iniyor, kilitli. Kâğıda yaz ve hangisinden hangisine geçtiğini okla göster.',
      'Bir durum değişkeni ve tek bir sayaç yeter. Asılıyken [[velocity]] 0 olsun. İnerken sadece [[velocity.y]] büyük bir sayı olsun.',
      'Asılıyken sayaç bitince inmeye geçsin. İnerken [[is_on_floor()]] olunca kilitlensin. Kilitliyken sayaç bitince normale dönsün. Yürüme kodu sadece normalde çalışsın.',
    ],
    z: `
extends CharacterBody2D

enum State { NORMAL, HANG, SLAM, LOCKED }

const SPEED = 220.0
const HANG_TIME = 0.15
const SLAM_SPEED = 1100.0
const LOCK_TIME = 0.2

var state = State.NORMAL
var time_left = 0.0

func _physics_process(delta):
	time_left -= delta
	match state:
		State.NORMAL:
			walk(delta)
			if Input.is_action_just_pressed("ui_down") and not is_on_floor():
				state = State.HANG
				time_left = HANG_TIME
				velocity = Vector2.ZERO
		State.HANG:
			velocity = Vector2.ZERO
			if time_left <= 0:
				state = State.SLAM
		State.SLAM:
			velocity = Vector2(0, SLAM_SPEED)
		State.LOCKED:
			velocity = Vector2.ZERO
			if time_left <= 0:
				state = State.NORMAL
	move_and_slide()
	if state == State.SLAM and is_on_floor():
		state = State.LOCKED
		time_left = LOCK_TIME

func walk(delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = -560`,
    t: [
      ...TEMEL,
      [
        'Havada bir an asılı kalır',
        T => {
          const s = cak(T);
          let n = 0,
            y = s.body.pos.y;
          s.run(1, [], x => {
            if (Math.abs(x.body.pos.y - y) < 0.5) n++;
            y = x.body.pos.y;
            return !x.body.floor;
          });
          return n < 3
            ? 'Aşağı tuşuna bastım, asılı kaldığını göremedim.'
            : n > 30
              ? 'Yarım saniyeden uzun asılı kaldı. Oyuncu o sırada bekliyor.'
              : true;
        },
      ],
      [
        'Normalden hızlı iner',
        T => {
          const ol = s => {
            let v = 0,
              i = 0;
            s.run(3, [], (x, k) => {
              v = Math.max(v, x.body.vel.y);
              i = k;
              return !x.body.floor;
            });
            return v;
          };
          const a = T.sim({ level: YUKSEK, x: 600, y: YY - 180 }),
            b = T.sim({ level: YUKSEK, x: 600, y: YY - 180 });
          a.run(0.05, []);
          b.run(0.05, []);
          a.step([]);
          b.step(['ui_down']);
          const n = ol(a),
            c = ol(b);
          return c > n * 1.3
            ? true
            : 'Tuşla ' + Math.round(c) + ' hızla indi, tuşsuz ' + Math.round(n) + '. Arada belirgin bir fark olsun.';
        },
      ],
      [
        'Dümdüz aşağı iner',
        T => {
          const s = cak(T, ['ui_right']);
          s.run(0.05, ['ui_right']);
          const x0 = s.body.pos.x;
          s.run(3, ['ui_right'], x => !x.body.floor);
          return Math.abs(s.body.pos.x - x0) < 12
            ? true
            : 'İnerken sağ tuşu basılıydı, ' + Math.round(Math.abs(s.body.pos.x - x0)) + ' piksel yana kaydı.';
        },
      ],
      [
        'Yere vurunca kısa bir an kilitlenir',
        T => {
          const s = cak(T);
          s.run(3, [], x => !x.body.floor);
          if (!s.body.floor) return 'Çakıldıktan sonra yere varmadı.';
          const x0 = s.body.pos.x;
          let n = 0;
          s.run(1.5, ['ui_right'], x => {
            if (Math.abs(x.body.pos.x - x0) < 1) n++;
            else return false;
          });
          return n < 4
            ? 'Yere vurur vurmaz yürüyebildi.'
            : n > 45
              ? n > 88
                ? 'Yere vurduktan sonra bir daha yürüyemedi.'
                : 'Kilit ' + (n / 60).toFixed(2).replace('.', ',') + ' saniye sürdü. Bu kadar uzunu sinir bozar.'
              : true;
        },
      ],
      [
        'Yerdeyken aşağı tuşu işe yaramaz',
        T => {
          const s = kur(T, 600);
          s.step(['ui_down', 'ui_right']);
          const x0 = s.body.pos.x;
          s.run(0.3, ['ui_right', 'ui_down']);
          return s.body.pos.x - x0 > 15 ? true : 'Yerdeyken aşağı tuşuna bastım, karakter takıldı.';
        },
      ],
    ],
    bak: ['durum', 'ziphis', 'hasar'],
    plan: [
      'Yürüme, düşme, zıplama.',
      'Hal değişkeni: normal, asılı, iniyor, kilitli.',
      'Her halde hangi hızın geçerli olduğunu yaz.',
      'Halden hale geçişleri yaz, süreleri tek sayaçla tut.',
    ],
    oyun: 'Dövüş oyunlarındaki yumruklar da üç parçadır: hazırlık, vuruş ve toparlanma.',
    vis: sahne(
      ['ui_left', 'ui_down', 'ui_right', 'jump'],
      LV(24, 14, a => {
        a[12][4] = 'P';
        for (const x of [8, 9, 10]) a[10][x] = '=';
        for (const x of [14, 15, 16]) a[7][x] = '=';
        a[6][15] = 'C';
      }),
    ),
  });

  /* ================= 7. bölüm ================= */
  const git = (...k) => 'var o = ""\nfor k in ' + JSON.stringify(k) + ':\n\to = send(k)\nreturn o';
  BOS('bos-s', 's', 'Yazıyla oynanan zindan', {
    b: 'extends Node',
    g: `Bu sefer sadece yazıyla oynanan bir oyun yapıyorsun. Oyuncunun yazdığı komut [[send(command)]] fonksiyonuna girer, oyunun cevabı oradan çıkar. Gerisini nasıl yazacağın sana kalmış.

**Harita:** Oyun Hol'de başlıyor. Kuzeyde Kütüphane, doğuda Hazine odası var. Hazine odasının kapısı kilitli, anahtar Kütüphane'de.

- [[look]]: bulunduğun yerin adı. [[Hol]], [[Kütüphane]] ya da [[Hazine odası]].
- [[north]], [[south]], [[east]], [[west]]: o yöne geçer ve yeni yerin adını verir. Yol yoksa [[Oradan geçilmiyor]].
- Anahtarsız doğuya gidersen [[Kapı kilitli]] der, yerinde kalırsın.
- [[take]]: Kütüphane'deyken [[Anahtarı aldın]]. Başka yerde ya da ikinci kez [[Burada bir şey yok]].
- Başka ne yazılırsa yazılsın [[Anlamadım]].

Yarın on oda daha eklersen kodunda neyi değiştirmen gerekecek? Yazarken bunu düşün.`,
    i: [
      'Oyunun iki şeyi hatırlaması lazım: hangi odadasın, anahtar sende mi?',
      'Haritayı bir sözlüğe yaz. Her odanın hangi yönde hangi odaya açıldığı orada dursun.',
      '[[send]] önce komut bir yön mü diye baksın. Yönse sözlükten yeni odayı bulsun, değilse öbür komutlara baksın.',
    ],
    z: `
extends Node

const EXITS = {
	"Hol": {"north": "Kütüphane", "east": "Hazine odası"},
	"Kütüphane": {"south": "Hol"},
	"Hazine odası": {"west": "Hol"},
}
const DIRECTIONS = ["north", "south", "east", "west"]

var room := "Hol"
var has_key := false

func send(command: String) -> String:
	if command in DIRECTIONS:
		return _move(command)
	match command:
		"look":
			return room
		"take":
			return _take()
	return "Anlamadım"

func _move(direction: String) -> String:
	if not EXITS[room].has(direction):
		return "Oradan geçilmiyor"
	var target: String = EXITS[room][direction]
	if target == "Hazine odası" and not has_key:
		return "Kapı kilitli"
	room = target
	return room

func _take() -> String:
	if room != "Kütüphane" or has_key:
		return "Burada bir şey yok"
	has_key = true
	return "Anahtarı aldın"`,
    t: [
      ['send("look")', '"Hol"'],
      [git('north', 'look'), '"Kütüphane"', 'north, look'],
      [git('north', 'south', 'look'), '"Hol"', 'north, south, look'],
      [git('south'), '"Oradan geçilmiyor"', "Hol'den south"],
      [git('north', 'east', 'look'), '"Kütüphane"', 'Olmayan yöne gidince yerinde kalır'],
      [git('east'), '"Kapı kilitli"', 'Anahtarsız east'],
      [git('east', 'look'), '"Hol"', 'Kapı kilitliyse yerinde kalır'],
      [git('take'), '"Burada bir şey yok"', "Hol'de take"],
      [git('north', 'take'), '"Anahtarı aldın"', 'north, take'],
      [git('north', 'take', 'take'), '"Burada bir şey yok"', 'İkinci take'],
      [git('north', 'take', 'south', 'east'), '"Hazine odası"', 'Anahtarla hazineye'],
      [git('north', 'take', 'south', 'east', 'west', 'look'), '"Hol"', 'Hazineden geri'],
      [git('dance'), '"Anlamadım"', 'Tanımadığı komut'],
    ],
    bak: ['sozluk', 'match', 'erken'],
    plan: [
      'Durum: hangi odadayım, anahtar bende mi?',
      'Harita bir sözlük olsun. Yeni oda eklemek için kod değil, bir satır veri yazılır.',
      '<code>send</code> sadece komutu ayırıp doğru fonksiyona yollasın.',
      'Hareket ve anahtar alma ayrı iki küçük fonksiyon olsun. Kilit kuralı tek yerde dursun.',
    ],
    oyun: 'Oyununa bir komut konsolu koymak istersen buradan başlarsın. Bir komut girer, bir cevap çıkar.',
    sahne: { kok: ['Game', 'Node', { script: '@' }] },
  });

  /* ================= 8. bölüm ================= */
  const torun = o => o.host.kids.flatMap(k => [k, ...torun(k)]);
  const dusen = c =>
    torun(c.inst)
      .filter(
        k =>
          k.host && k.host.p.has('position') && k.host.p.has('rotation') && k.host.p.get('position') instanceof GD.V2,
      )
      .map(k => ({ k, x: k.host.p.get('position').x, y: k.host.p.get('position').y }));
  const ilerle = (c, sn, her) => {
    for (let i = 0, n = Math.round(sn * 60); i < n; i++) {
      c.rt.steps = 0;
      c.rt.frame();
      if (her) her(i);
    }
  };
  const yagmur = (T, sn, her) => {
    const c = T.agac(),
      gor = new Map();
    ilerle(c, sn, i => {
      for (const d of dusen(c)) {
        const g = gor.get(d.k);
        if (g) {
          g.son = d;
          g.n++;
        } else gor.set(d.k, { ilk: d, son: d, i, n: 0 });
      }
      if (her) her(i, c);
    });
    return { c, gor: [...gor.values()].filter(g => g.son.y - g.ilk.y > 1 || g.n < 3) };
  };
  BOS('bos-g', 'g', 'Elmas yağmuru', {
    b: 'extends Node2D',
    g: `Sahne bomboş, tek bir node var ve script'i sende. Gökten elmas yağdır!

- Yarım saniyede bir yeni bir elmas çıksın.
- Ekranın genişliği 640. Elmas yukarıda rastgele bir yerde çıksın ve aşağı düşsün.
- Ekranın yüksekliği 360. Altından çıkan elmas silinsin, yoksa oyun gittikçe yavaşlar.

Elmas için hazır sahne yok, düz bir [[Node2D.new()]] yeter. Burada her çocuk elmas olarak çiziliyor.`,
    i: [
      'Üç iş var: elmas çıkarmak, düşürmek ve silmek. Önce tek bir elmas çıkarıp düşür.',
      "Elmasları bir [[Timer]] ile ya da [[_process]] içinde bir sayaçla çıkar. Yeni node'u [[add_child()]] ile ağaca ekle.",
      "[[_process(delta)]] içinde [[get_children()]] ile hepsini gez. Aşağı kaydır, [[position.y]] 360'ı geçince [[queue_free()]] ile sil.",
    ],
    z: `
extends Node2D

const INTERVAL := 0.5
const FALL_SPEED := 200.0

var _time_left := 0.0

func _process(delta: float) -> void:
	_time_left -= delta
	if _time_left <= 0.0:
		_time_left += INTERVAL
		_spawn()
	for gem in get_children():
		gem.position.y += FALL_SPEED * delta
		if gem.position.y > 360.0:
			gem.queue_free()

func _spawn() -> void:
	var gem := Node2D.new()
	gem.position = Vector2(randf_range(20.0, 620.0), 0.0)
	add_child(gem)`,
    t: [
      [
        'Yarım saniyede bir elmas doğar',
        T => {
          const { gor } = yagmur(T, 5);
          const n = gor.length;
          return !n
            ? 'Beş saniye bekledim, düşen bir şey görmedim.'
            : n < 8
              ? 'Beş saniyede ' + n + ' elmas doğdu, 10 kadar olmalı.'
              : n > 12
                ? 'Beş saniyede ' + n + ' elmas doğdu. Çok sık.'
                : true;
        },
      ],
      [
        'Yukarıdan aşağı düşer',
        T => {
          const { gor } = yagmur(T, 4);
          const g = gor.filter(x => x.n > 40);
          if (!g.length) return 'Düşen bir elmas göremedim.';
          if (g.some(x => x.ilk.y > 120)) return 'Bir elmas ekranın ortasında belirdi. Yukarıdan başlasın.';
          return g.every(x => x.son.y - x.ilk.y > 20) ? true : 'Bazı elmaslar olduğu yerde duruyor.';
        },
      ],
      [
        'Hep başka yerde belirir',
        T => {
          const { gor } = yagmur(T, 6);
          const xs = gor.map(g => g.ilk.x);
          if (xs.length < 4) return 'Yeterince elmas doğmadı.';
          if (xs.some(x => x < -1 || x > 641)) return 'Bir elmas ekranın dışında doğdu.';
          return Math.max(...xs) - Math.min(...xs) > 60 && new Set(xs.map(Math.round)).size > xs.length / 2
            ? true
            : 'Elmaslar hep aynı yerde doğuyor.';
        },
      ],
      [
        'Ekrandan çıkan silinir',
        T => {
          let en = 0,
            alt = 0;
          const { gor } = yagmur(T, 25, (i, c) => {
            const d = dusen(c);
            en = Math.max(en, d.length);
            alt = Math.max(alt, d.filter(x => x.y > 460).length);
          });
          if (gor.length < 20) return 'Yeterince elmas doğmadı.';
          return alt || en > 40 ? 'Ekranın altından çıkan elmaslar hâlâ ağaçta duruyor.' : true;
        },
      ],
    ],
    bak: ['sahneuret', 'yasam', 'agac'],
    plan: [
      'Bir sayaç yarım saniyede bir dolsun.',
      'Her dolduğunda rastgele bir yerde yeni bir node doğsun.',
      'Her karede bütün çocuklar biraz aşağı insin.',
      'Ekranın altına geçen silinsin.',
    ],
    oyun: 'Asteroid yağmuru ya da düşen engeller için de üç adım var: çıkar, hareket ettir, sil.',
    sahne: { kok: ['Rain', 'Node2D', { script: '@' }] },
    vis: { kind: 'agac', ciz: true },
  });

  /* ================= 9. bölüm ================= */
  const YONLER = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const YANGIN = [
    ['#########', '#K#.....#', '#...###.#', '#.~.~...#', '#...#X#.#', '#.F.~.#.#', '#########'],
    ['#########', '#X..~...#', '###..~#.#', '#F~.#~..#', '#K#..~#.#', '#.~..~..#', '#....#..#', '#########'],
    ['#########', '#.....#.#', '#...X#.##', '#...~.#.#', '##.#~.#.#', '#...#.F.#', '##...K~.#', '#########'],
    ['######', '#K.#X#', '#..~##', '#...F#', '######'],
  ];
  /* Yangını adım adım yürütür. Doğruysa null, değilse ne olduğunu söyler. */
  function yangin(map, yol) {
    let ates = new Set(),
      k,
      cik;
    const g = (x, y) => (map[y] || '')[x] || '#';
    map.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === 'F') ates.add(x + ',' + y);
        if (c === 'K') k = [x, y];
        if (c === 'X') cik = [x, y];
      }),
    );
    const yay = () => {
      const n = new Set(ates);
      for (const a of ates) {
        const [x, y] = a.split(',').map(Number);
        for (const [i, j] of YONLER) if (!'#~'.includes(g(x + i, y + j))) n.add(x + i + ',' + (y + j));
      }
      ates = n;
    };
    const kareler = [{ k, ates }];
    if (yol.length && yol[0][0] === k[0] && yol[0][1] === k[1]) yol = yol.slice(1);
    for (const [x, y] of yol) {
      if (Math.abs(x - k[0]) + Math.abs(y - k[1]) !== 1)
        return { kareler, m: `(${k}) karesinden (${x}, ${y}) karesine tek adımda geçilmez` };
      k = [x, y];
      if (g(x, y) === '#') return { kareler, m: `(${x}, ${y}) duvar` };
      const yandi = ates.has(x + ',' + y);
      kareler.push({ k, ates });
      if (yandi) return { kareler, m: `(${x}, ${y}) karesine girdiğinde orası yanıyordu` };
      if (x === cik[0] && y === cik[1]) return { kareler, m: null };
      yay();
      kareler[kareler.length - 1] = { k, ates };
      if (ates.has(x + ',' + y)) return { kareler, m: `(${x}, ${y}) karesinde ateş yetişti` };
    }
    return { kareler, m: 'Yol çıkışta bitmiyor' };
  }
  const yolOku = v => {
    if (!Array.isArray(v)) throw new GD.GDError('escape bir Array döndürmeli');
    return v.map(p => {
      if (!(p instanceof GD.V2)) throw new GD.GDError('Yolun her elemanı bir Vector2i olmalı');
      return [p.x, p.y];
    });
  };
  const kos = (T, m) => yolOku(T.val('escape(' + JSON.stringify(m) + ')')),
    kacar = m => T => {
      const y = kos(T, m);
      if (!y.length) return 'Boş liste döndü ama bu haritada kaçış var.';
      const r = yangin(m, y);
      return r.m === null ? true : r.m + '.';
    };
  root.YANGIN = { oyna: yangin, oku: yolOku };
  BOS('bos-a', 'a', 'Yangından kaç', {
    b: 'extends Node',
    g: `Zindan yanıyor! [[escape(map)]] oyuncuyu dışarı çıkaran yolu bulsun. Harita yazılardan oluşan bir liste: [[#]] duvar, [[.]] boş, [[~]] su, [[K]] kâşif, [[F]] ateş, [[X]] çıkış.

~~~
######
#K.#X#
#..~##
#...F#
######
~~~

- Önce sen bir kare gidersin, sonra ateş dört yanındaki karelere yayılır. Ateş duvarı ve suyu geçemez ama çıkışı yakar.
- Sen suda yürüyebilirsin, duvardan geçemezsin.
- Yanan kareye giremezsin. Durduğun kareye ateş gelirse yanarsın. Çıkışa vardığın an kurtulursun.
- Kaçış varsa geçtiğin kareleri sırayla, [[Vector2i]] listesi olarak ver. En kısa yol olması gerekmez.
- Kaçış yoksa boş liste ver. Yukarıdaki haritada kaçış yok, çıkışın etrafı duvar.`,
    i: [
      'Ateşin her kareye kaçıncı turda geleceğini bilsen işin kolaylaşırdı. Önce onu hesapla.',
      'Ateşin yayılması bir BFS. Senin yürümen ikinci bir BFS. Ama bir kareye sadece ateşten önce varıyorsan gir.',
      'Çıkışta kural biraz farklı. Ateşle aynı turda varsan da kurtulursun, çünkü önce sen hareket ediyorsun.',
    ],
    z: `
extends Node

const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func escape(map: Array) -> Array:
	var player = find_all(map, "K")[0]
	var exit = find_all(map, "X")[0]
	var fire_time = spread(map, find_all(map, "F"))
	var queue = [player]
	var came_from = {player: null}
	var steps = {player: 0}
	while not queue.is_empty():
		var cell = queue.pop_front()
		if cell == exit:
			return build_path(came_from, exit)
		for next in neighbors(map, cell):
			if came_from.has(next):
				continue
			var arrival = steps[cell] + 1
			var fire = fire_time.get(next, 99999)
			if arrival < fire or (next == exit and arrival == fire):
				came_from[next] = cell
				steps[next] = arrival
				queue.append(next)
	return []

func spread(map: Array, fires: Array) -> Dictionary:
	var time = {}
	for f in fires:
		time[f] = 0
	var queue = fires.duplicate()
	while not queue.is_empty():
		var cell = queue.pop_front()
		for next in neighbors(map, cell):
			if not time.has(next) and map[next.y][next.x] != "~":
				time[next] = time[cell] + 1
				queue.append(next)
	return time

func neighbors(map: Array, cell: Vector2i) -> Array:
	var result = []
	for direction in DIRECTIONS:
		var next = cell + direction
		if map[next.y][next.x] != "#":
			result.append(next)
	return result

func find_all(map: Array, letter: String) -> Array:
	var result = []
	for y in map.size():
		for x in map[y].length():
			if map[y][x] == letter:
				result.append(Vector2i(x, y))
	return result

func build_path(came_from: Dictionary, target: Vector2i) -> Array:
	var path = []
	var step = target
	while step != null:
		path.append(step)
		step = came_from[step]
	path.reverse()
	return path`,
    t: [
      ['Birinci harita', kacar(YANGIN[0])],
      ['İkinci harita', kacar(YANGIN[1])],
      ['Üçüncü harita', kacar(YANGIN[2])],
      ['Su seni korur', kacar(['########', '#K~...X#', '#F######', '########'])],
      ['Ateş yoksa da yol bulur', kacar(['#####', '#K..#', '###.#', '#X..#', '#####'])],
      ['Çıkışa ateşle aynı turda varır', kacar(['#######', '#K.X.F#', '#######'])],
      [
        'Kaçış yoksa boş liste',
        T => {
          for (const m of [
            YANGIN[3],
            ['######', '#KF.X#', '######'],
            ['#######', '#K..XF#', '#######'],
            ['########', '#K...FX#', '########'],
          ]) {
            const y = kos(T, m);
            if (y.length) {
              const r = yangin(m, y);
              return r.m === null ? true : 'Kaçışı olmayan bir haritada yol verdin: ' + r.m + '.';
            }
          }
          return true;
        },
      ],
      [
        'Birden çok ateş',
        T => {
          const m = ['#########', '#F.....F#', '#.#####~#', '#..K...X#', '#########'];
          return kacar(m)(T);
        },
      ],
    ],
    bak: ['bfs', 'flood', 'sozluk'],
    plan: [
      'Haritada kâşifi, çıkışı ve ateşleri bul.',
      'Ateşin her kareye kaçıncı turda vardığını hesapla.',
      'Kâşif için BFS yap, ateşten geç kalacağı karelere hiç girme.',
      'Çıkışa varınca yolu geriye doğru topla.',
    ],
    oyun: 'Aynı fikirle bekçinin görüşünden kaçan bir hırsız da yazabilirsin.',
    vis: { kind: 'yangin', haritalar: YANGIN },
  });

  /* ================= 10. bölüm ================= */
  const bas = (s, dizi, bekle) =>
    dizi.forEach((t, i) => {
      if (i) s.run(bekle, []);
      s.run(0.05, [t]);
    });
  /* tuşlardan sonra ulaşılan en yüksek hız ve gidilen yol */
  const hamle = (T, dizi, bekle) => {
    const s = kur(T, 1800, UZUN);
    bas(s, dizi.slice(0, -1), bekle);
    s.run(bekle, []);
    const x0 = s.body.pos.x;
    let v = 0;
    bas(s, dizi.slice(-1), 0);
    s.run(0.5, [], x => {
      v = Math.max(v, Math.abs(x.body.vel.x));
    });
    return { d: s.body.pos.x - x0, v, s };
  };
  BOS('bos-b', 'b', 'Gizli hareket', {
    g: `Dövüş oyunlarındaki gibi gizli bir hareket ekle.

- Karakter yürüsün, düşsün.
- Sırayla **aşağı, sağ, ateş** tuşlarına basınca sağa hızla atılsın. Yürümekten çok daha hızlı olsun ama kısa sürsün.
- **Aşağı, sol, ateş** aynı hareketi sola yapsın.
- Tuşların arası yarım saniyeyi geçerse hareket çıkmasın.
- Sıra yanlışsa da çıkmasın. Öncesinde başka tuşlara basılmışsa sorun olmasın.

Her tuş için ayrı [[if]] yazmadan önce düşün: oyuncunun son bastığı tuşları bir yere yazabilir misin?`,
    i: [
      'Son basılan tuşları bir listede tut. Son basıştan beri kaç saniye geçtiğini de say.',
      'Her karede dört tuşa [[is_action_just_pressed]] ile bak. Basılanı listeye ekle, süreyi sıfırla. Yarım saniye geçince listeyi boşalt.',
      'Ateşe basılınca listenin son üç elemanına bak. [[slice(-3)]] son üçünü verir, iki listeyi [[==]] ile karşılaştırabilirsin.',
    ],
    z: `
extends CharacterBody2D

const SPEED := 200.0
const LEAP_SPEED := 900.0
const LEAP_TIME := 0.2
const MAX_GAP := 0.5
const BUTTONS := ["ui_down", "ui_left", "ui_right", "attack"]
const MOVES := {
	1: ["ui_down", "ui_right", "attack"],
	-1: ["ui_down", "ui_left", "attack"],
}

var _history := []
var _gap := 0.0
var _leap_left := 0.0
var _leap_direction := 1

func _physics_process(delta: float) -> void:
	_read_buttons(delta)
	_leap_left -= delta
	if _leap_left > 0.0:
		velocity = Vector2(_leap_direction * LEAP_SPEED, 0.0)
	else:
		velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
		velocity.y += 1500.0 * delta
	move_and_slide()

func _read_buttons(delta: float) -> void:
	_gap += delta
	if _gap > MAX_GAP:
		_history.clear()
	for button in BUTTONS:
		if Input.is_action_just_pressed(button):
			_history.append(button)
			_gap = 0.0
			_check_moves()

func _check_moves() -> void:
	for direction in MOVES:
		if _history.slice(-3) == MOVES[direction]:
			_leap_direction = direction
			_leap_left = LEAP_TIME
			_history.clear()`,
    t: [
      TEMEL[0],
      TEMEL[1],
      [
        'Aşağı, sağ, ateş: sağa atılır',
        T => {
          const y = kur(T, 1800, UZUN);
          y.run(0.5, ['ui_right']);
          const n = y.body.pos.x - 1800,
            h = hamle(T, ['ui_down', 'ui_right', 'attack'], 0.05);
          return h.d < 30
            ? h.d < -30
              ? 'Sola atıldı.'
              : 'Üç tuşa sırayla bastım, atılma çıkmadı.'
            : h.v > n * 2 * 1.6
              ? true
              : 'Atılma yürümekten pek hızlı değil.';
        },
      ],
      [
        'Aşağı, sol, ateş: sola atılır',
        T => {
          const h = hamle(T, ['ui_down', 'ui_left', 'attack'], 0.05);
          return h.d < -30
            ? true
            : h.d > 30
              ? 'Sola atılması gerekirken sağa gitti.'
              : 'Üç tuşa sırayla bastım, atılma çıkmadı.';
        },
      ],
      [
        'Kısa sürer',
        T => {
          const { s } = hamle(T, ['ui_down', 'ui_right', 'attack'], 0.05);
          s.run(0.5, []);
          return Math.abs(s.body.vel.x) < 5 ? true : 'Bir saniye geçti, atılma hâlâ sürüyor.';
        },
      ],
      [
        'Biraz yavaş basınca da çıkar',
        T =>
          hamle(T, ['ui_down', 'ui_right', 'attack'], 0.25).d > 20
            ? true
            : 'Tuşların arasında 0,3 saniye bıraktım, atılma çıkmadı.',
      ],
      [
        'Çok yavaş basınca çıkmaz',
        T =>
          Math.abs(hamle(T, ['ui_down', 'ui_right', 'attack'], 0.7).d) < 25
            ? true
            : 'Tuşların arasında 0,7 saniye bekledim, atılma yine de çıktı.',
      ],
      [
        'Yanlış sırada çıkmaz',
        T => {
          for (const [d, ad] of [
            [['ui_right', 'ui_down', 'attack'], 'sağ, aşağı, ateş'],
            [['ui_right', 'attack'], 'sağ, ateş'],
            [['ui_down', 'attack', 'ui_right'], 'aşağı, ateş, sağ'],
          ])
            if (Math.abs(hamle(T, d, 0.05).d) > 40) return ad + ' bastım, yine de atıldı.';
          return true;
        },
      ],
      [
        'Öncesinde başka tuş olsa da çıkar',
        T =>
          hamle(T, ['ui_right', 'ui_down', 'ui_down', 'ui_right', 'attack'], 0.05).d > 30
            ? true
            : 'Önce sağa ve aşağıya bastım, sonra doğru sırayı girdim. Atılma çıkmadı.',
      ],
    ],
    bak: ['dizi', 'dash', 'komut'],
    plan: [
      'Son basılan tuşları bir listede biriktir.',
      'Uzun süre basılmazsa listeyi unut.',
      'Listenin sonu tarifle aynıysa atılmayı başlat.',
      'Atılma sürerken yürüme sussun, süresi bitince geri gelsin.',
    ],
    oyun: "Street Fighter'daki özel hareketlerde oyun, son bastığın tuşlara bakar. Hile kodunu da aynı fonksiyonla yakalarsın.",
    vis: sahne(
      ['ui_left', 'ui_down', 'ui_right', 'attack'],
      LV(40, 12, a => {
        a[10][19] = 'P';
        for (const x of [5, 12, 27, 34]) a[10][x] = 'C';
      }),
    ),
  });

  /* ================= ara görevler: büyük bir basamağın hemen altında, o basamağın tek bir parçası ================= */
  BOS('ara-duvar', 'u', 'Kaygan duvar', {
    ara: 'Ara görev. Tek fonksiyon, tek döngü.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Karakterin buzlu bir duvara tırmanıyor. Her hamlede [[climb]] metre çıkıyor. Tepeye hâlâ varamadıysa [[slip]] metre geri kayıyor.

[[moves_to_top(height, climb, slip)]] kaç hamlede tepeye vardığını versin. Tepeye varan ya da geçen artık kaymaz. [[climb]] her zaman [[slip]] sayısından büyük.

Örnek: duvar 10 metre, 4 çıkıp 1 kayıyor. Üç hamlede varır: 4, sonra 3'ten 7, sonra 6'dan 10.`,
    b: `
extends Node

func moves_to_top(height: int, climb: int, slip: int) -> int:
	return 0`,
    i: [
      'Örneği kâğıda yaz. Her hamlede hangi iki sayı değişiyor?',
      'Biri kaç metrede olduğun, öbürü kaç hamle yaptığın. Kaç tur süreceğini baştan bilmiyorsun, o yüzden [[while]] kullan.',
      'Çıktıktan hemen sonra, kaymadan önce bir şeye bakman lazım. Neye?',
    ],
    z: `
extends Node

func moves_to_top(height: int, climb: int, slip: int) -> int:
	var place = 0
	var moves = 0
	while place < height:
		place += climb
		moves += 1
		if place < height:
			place -= slip
	return moves`,
    t: [
      { ex: 'moves_to_top(10, 4, 1)', eq: '3' },
      { ex: 'moves_to_top(10, 3, 2)', eq: '8' },
      { ex: 'moves_to_top(5, 5, 1)', eq: '1' },
      { ex: 'moves_to_top(6, 2, 0)', eq: '3' },
      { ex: 'moves_to_top(0, 3, 1)', eq: '0' },
    ],
    bak: ['while', 'kosul'],
    oyun: "Celeste'de duvara tutundukça gücün azalır. Tasarımcı da duvarları çizerken böyle bir hesap yapar: oyuncu buraya gücü bitmeden çıkabilir mi?",
  });

  BOS('ara-podyum', 'k', 'Skor tablosu', {
    ara: 'Ara görev. Tek fonksiyon, içinde sıralama var.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Oyun bitti, ekranda en iyi oyuncular görünecek. Oyuncular böyle geliyor: [[{"name": "Ada", "score": 40}]]

[[top_names(players, n)]] en yüksek puanlı [[n]] oyuncunun adını versin.
- En yüksek puan başta dursun.
- Puanı 0 olan tabloya girmesin.
- Yeterince oyuncu yoksa liste kısa kalsın.
- [[players]] dizisinin sırası bozulmasın, oyunun başka yerleri de onu kullanıyor.`,
    b: `
extends Node

func top_names(players: Array, n: int) -> Array:
	return ["?"]`,
    i: [
      'İşi böl: sırala, 0 puanlıları atla, adları topla, yeterince ad olunca dur.',
      'Önce dizinin kopyasını al, sonra kopyayı [[sort_custom]] ile sırala. Lambda "ilki önde mi?" sorusuna cevap verir.',
      'Adlar için boş bir dizi aç. Eklemeden önce iki şey sor: puanı var mı, listede yer kaldı mı?',
    ],
    z: `
extends Node

func top_names(players: Array, n: int) -> Array:
	var ranked = players.duplicate()
	ranked.sort_custom(func(a, b): return a["score"] > b["score"])
	var names = []
	for p in ranked:
		if p["score"] > 0 and names.size() < n:
			names.append(p["name"])
	return names`,
    t: (() => {
      const P =
        '[{"name": "Ada", "score": 40}, {"name": "Can", "score": 0}, {"name": "Ece", "score": 90}, {"name": "Efe", "score": 55}]';
      return [
        { ex: 'top_names(' + P + ', 2)', eq: '["Ece", "Efe"]', label: 'En iyi iki oyuncu' },
        { ex: 'top_names(' + P + ', 9)', eq: '["Ece", "Efe", "Ada"]', label: '9 kişilik yer var, 0 puanlı girmez' },
        { ex: 'top_names([], 3)', eq: '[]', label: 'Hiç oyuncu yoksa boş liste' },
        { ex: 'top_names(' + P + ', 0)', eq: '[]', label: '0 kişilik tablo boş kalır' },
        {
          run: 'var p = ' + P + '\ntop_names(p, 2)\nreturn [p.size(), p[0]["name"], p[1]["name"]]',
          eq: '[4, "Ada", "Can"]',
          label: 'Gelen dizinin sırası bozulmaz',
        },
      ];
    })(),
    bak: ['filtre', 'sozluk', 'dizi'],
    oyun: 'Eski atari salonlarındaki ilk on listesi böyle çalışır. Listenin kısa olması da bir karar: girmesi kolay olursa kimse sevinmez.',
  });

  BOS('ara-asili', 'h', 'Havada dur', {
    ara: 'Ara görev. Yürüme ve zıplama hazır, sen sadece havada durmayı ekleyeceksin.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Karakter yürüyor, düşüyor, zıplıyor. Ona yeni bir hareket ver:
- Havadayken aşağı tuşuna **bir kez** basınca olduğu yerde asılı kalsın.
- Asılıyken sağa sola da gidemesin.
- Süre dolunca kendi kendine düşmeye devam etsin. Süreyi sen seç, 0,25 ile 1 saniye arasında olsun.
- Yerdeyken aşağı tuşu bir işe yaramasın.`,
    b: `
extends CharacterBody2D

const SPEED = 220.0

func _physics_process(delta):
	walk(delta)
	move_and_slide()

func walk(delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = -560`,
    i: [
      'Karakter tuşu bıraktıktan sonra da asılı kalacak. Kodun ne kadar daha asılı kalacağını hatırlaması lazım.',
      'Dash dersindeki gibi bir sayaç tut. Tuşa basınca dolsun, her karede [[delta]] kadar azalsın.',
      'Sayaç bitmediyse karakter kıpırdamıyor. O karelerde [[walk]] çalışmalı mı?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const HANG_TIME = 0.4

var hang_left = 0.0

func _physics_process(delta):
	hang_left -= delta
	if Input.is_action_just_pressed("ui_down") and not is_on_floor():
		hang_left = HANG_TIME
	if hang_left > 0:
		velocity = Vector2.ZERO
	else:
		walk(delta)
	move_and_slide()

func walk(delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = -560`,
    t: [
      ...TEMEL,
      [
        'Aşağı tuşuna basınca asılı kalır',
        T => {
          const s = kur(T);
          s.step(['jump']);
          s.run(0.25, []);
          s.step(['ui_down']);
          const x = s.body.pos.x,
            y = s.body.pos.y;
          s.run(0.17, ['ui_right']);
          if (Math.abs(s.body.pos.y - y) > 4)
            return (
              'Havada aşağı tuşuna bastım, ' +
              Math.round(Math.abs(s.body.pos.y - y)) +
              ' piksel ' +
              (s.body.pos.y > y ? 'düştü.' : 'yükseldi.')
            );
          return Math.abs(s.body.pos.x - x) < 4 ? true : 'Asılıyken sağa bastım, sağa kaydı.';
        },
      ],
      [
        'Süre dolunca düşer',
        T => {
          const s = kur(T);
          s.step(['jump']);
          s.run(0.25, []);
          s.step(['ui_down']);
          const y = s.body.pos.y;
          s.run(1.3, []);
          return s.body.pos.y - y > 10 ? true : 'Bir saniyeden uzun süre geçti, hâlâ havada asılı.';
        },
      ],
      [
        'Yerdeyken aşağı tuşu işe yaramaz',
        T => {
          const s = kur(T),
            x = s.body.pos.x;
          s.step(['ui_down']);
          s.run(0.2, ['ui_right']);
          return s.body.pos.x - x > 15 ? true : 'Yerdeyken aşağı tuşuna bastım, sonra yürüyemedi.';
        },
      ],
    ],
    bak: ['dash', 'zipla'],
    oyun: 'Mario yere çakılmadan önce havada bir an durur. O an hem oyuncuya nişan alma zamanı verir hem de vuruşu daha güçlü gösterir.',
    vis: sahne(
      ['ui_left', 'ui_right', 'jump', 'ui_down'],
      LV(24, 12, a => {
        a[8][6] = a[8][7] = a[8][8] = '=';
        a[7][14] = a[7][15] = a[7][16] = '=';
        a[10][3] = 'P';
        a[7][7] = a[6][15] = 'C';
      }),
    ),
  });

  BOS('ara-harita', 's', 'Haritada yürü', {
    ara: 'Ara görev. Harita hazır, içinde gezen kodu sen yazacaksın.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Harita bir sözlük: her yer, hangi yönde nereye çıkıldığını biliyor. Oyuncu Köy'de başlıyor.
- [[go(direction)]]: o yönde yol varsa oyuncu oraya geçsin ve [[true]] dönsün. Yol yoksa yerinde kalsın ve [[false]] dönsün.
- [[follow(directions)]]: yönleri sırayla denesin. Yol olmayan ilk yönde dursun, kalanlara bakmasın. Sonunda bulunduğu yerin adını versin.

Testler haritaya yeni bir yer de ekliyor. Yer adlarını tek tek [[if]] ile yazarsan o yeri bulamazsın.`,
    b: `
extends Node

var exits := {
	"Köy": {"north": "Orman"},
	"Orman": {"south": "Köy", "east": "Mağara"},
	"Mağara": {"west": "Orman"},
}
var place := "Köy"

func go(direction: String) -> bool:
	return false

func follow(directions: Array) -> String:
	return ""`,
    i: [
      'Şu an durduğun yerin yollarına nasıl ulaşırsın? Sözlüğün içinde bir sözlük daha var.',
      'Önce o yönde yol var mı diye [[has]] ile sor. Yoksa hemen çık.',
      '[[follow]] içinde haritaya yeniden bakmana gerek yok. [[go]] sana gidip gidemediğini zaten söylüyor.',
    ],
    z: `
extends Node

var exits := {
	"Köy": {"north": "Orman"},
	"Orman": {"south": "Köy", "east": "Mağara"},
	"Mağara": {"west": "Orman"},
}
var place := "Köy"

func go(direction: String) -> bool:
	if not exits[place].has(direction):
		return false
	place = exits[place][direction]
	return true

func follow(directions: Array) -> String:
	for direction in directions:
		if not go(direction):
			break
	return place`,
    t: [
      { run: 'var ok = go("north")\nreturn [ok, place]', eq: '[true, "Orman"]', label: 'Kuzeye gidince Orman' },
      { run: 'var ok = go("east")\nreturn [ok, place]', eq: '[false, "Köy"]', label: 'Yol yoksa yerinde kalır' },
      { ex: 'follow(["north", "east"])', eq: '"Mağara"' },
      { ex: 'follow(["north", "west", "east"])', eq: '"Orman"', label: 'Yol olmayan ilk yönde durur' },
      { ex: 'follow([])', eq: '"Köy"' },
      {
        run: 'exits["Mağara"]["down"] = "Göl"\nexits["Göl"] = {"up": "Mağara"}\nreturn [follow(["north", "east", "down"]), go("up"), place]',
        eq: '["Göl", true, "Mağara"]',
        label: 'Haritaya eklenen yeni yer de çalışır',
      },
    ],
    bak: ['sozluk', 'erken'],
    oyun: "Zelda'daki zindanlarda da her oda hangi kapının nereye açıldığını bilir. Yeni oda eklemek için kodu değil, haritayı değiştirirsin.",
  });

  BOS('ara-kilitoda', 'g', 'Kilitli oda', {
    ara: 'Ara görev. Sahne hazır, odanın kurallarını sen yazacaksın.',
    k: `Takılırsan bu derslerde yazdığın kodlara bak.

~~~
Room (Node2D)        ← script'in burada
├ Enemies (Node2D)
├ Door (Node2D)
└ Left (Label)
~~~

[[slime.tscn]] hazır. Ölünce [[died]] signal'ini gönderir ve kendini siler.`,
    g: `Oyuncu odaya girince kapı kapanıyor. Bütün slime'lar ölünce açılıyor.

[[start_room(count)]] çağrılınca:
- [[Enemies]] altına [[count]] tane slime gelsin.
- Kapı kapansın: [[$Door.visible]] [[true]] olsun.
- [[Left]] yazısı kaç slime kaldığını göstersin: [["3"]] gibi. Her ölümde azalsın.
- Son slime ölünce kapı açılsın, yani görünmez olsun. [[cleared]] signal'i de bir kez gönderilsin.

[[count]] en az 1 gelir.`,
    b: `
extends Node2D

signal cleared

const SLIME := preload("res://slime.tscn")

func start_room(count: int) -> void:
	pass`,
    i: [
      'Kaç slime kaldığını bir değişkende tut. Bu sayı ne zaman değişiyor?',
      "Her slime'ı eklerken [[died]] signal'ini kendi yazdığın bir fonksiyona bağla. Sayı orada azalsın, yazı orada yenilensin.",
      "Slime'ları [[get_child_count()]] ile sayarsan bir sorun çıkar: [[queue_free]] çağrılan slime hemen gitmez, karenin sonunda silinir.",
    ],
    z: `
extends Node2D

signal cleared

const SLIME := preload("res://slime.tscn")

var _left := 0

func start_room(count: int) -> void:
	_left = count
	$Door.visible = true
	$Left.text = str(_left)
	for i in count:
		var slime = SLIME.instantiate()
		slime.died.connect(_on_slime_died)
		$Enemies.add_child(slime)

func _on_slime_died() -> void:
	_left -= 1
	$Left.text = str(_left)
	if _left == 0:
		$Door.visible = false
		cleared.emit()`,
    t: [
      {
        run: 'start_room(3)\nreturn [$Enemies.get_child_count(), $Door.visible, $Left.text]',
        eq: '[3, true, "3"]',
        label: 'Üç slime gelir, kapı kapanır',
      },
      {
        run: 'start_room(3)\n$Enemies.get_child(0).die()\nreturn [$Left.text, $Door.visible]',
        eq: '["2", true]',
        label: 'Biri ölünce 2 kalır, kapı hâlâ kapalı',
      },
      {
        run: 'var g = []\ncleared.connect(func(): g.append("cleared"))\nstart_room(2)\nfor s in $Enemies.get_children():\n\ts.die()\n_ilerle(0.3)\nreturn [g, $Left.text, $Door.visible]',
        eq: '[["cleared"], "0", false]',
        label: 'Hepsi ölünce kapı bir kez açılır',
      },
      {
        run: 'start_room(1)\n$Enemies.get_child(0).die()\n_ilerle(0.1)\nstart_room(2)\nreturn [$Enemies.get_child_count(), $Door.visible, $Left.text]',
        eq: '[2, true, "2"]',
        label: 'Oda ikinci kez de çalışır',
      },
    ],
    bak: ['sahneuret', 'grup'],
    oyun: 'The Binding of Isaac ve Hades odaları böyle işler. Kapı kapanınca oyuncu kaçamaz, dövüşü bitirmek zorunda kalır.',
    sahne: {
      kok: [
        'Room',
        'Node2D',
        { script: '@' },
        [
          ['Enemies', 'Node2D'],
          ['Door', 'Node2D', { visible: false }],
          ['Left', 'Label', { text: '' }],
        ],
      ],
      sahneler: {
        'res://slime.tscn': [
          'Slime',
          'Node2D',
          { script: 'extends Node2D\nsignal died\nfunc die():\n\tdied.emit()\n\tqueue_free()\n' },
          [],
        ],
      },
    },
    vis: { kind: 'agac' },
  });

  BOS('ara-uretici', 'b', 'Slime yuvası', {
    ara: 'Ara görev. Tek sınıf, tek sayaç.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Bir yuvadan belli aralıklarla slime çıkacak. [[Nest.new(interval, amount)]] ile kuruluyor. Örneğin [[Nest.new(1.0, 3)]]: saniyede bir, toplam 3 slime.

[[update(delta)]] her karede çağrılacak:
- Her [[interval]] saniyede [[spawned]] gönderilsin. İlk slime da bir aralık bekler.
- Oyun takılıp uzun bir kare gelirse slime eksik kalmasın, aynı karede birkaç tane çıkabilir.
- Artan süre kaybolmasın, sonraki kareye kalsın.
- Toplam [[amount]] slime çıkınca yuva dursun.`,
    b: `
extends Node

class Nest:
	signal spawned

	func _init(interval: float, amount: int):
		pass

	func update(delta: float) -> void:
		pass`,
    i: [
      'Yuvanın bir kareden öbürüne neleri hatırlaması lazım?',
      'Süreyi biriktir. Bir slime çıkınca süreyi sıfırlama, sadece [[interval]] kadar azalt.',
      'Bir karede birden çok slime çıkabiliyor. Bunu tek bir [[if]] yapabilir mi? Tekrar ederken [[amount]] sayısını da aşma.',
    ],
    z: `
extends Node

class Nest:
	signal spawned
	var _interval: float
	var _left: int
	var _elapsed := 0.0

	func _init(interval: float, amount: int):
		_interval = interval
		_left = amount

	func update(delta: float) -> void:
		_elapsed += delta
		while _left > 0 and _elapsed >= _interval:
			_elapsed -= _interval
			_left -= 1
			spawned.emit()`,
    t: (() => {
      const K = (kur, sonra) =>
        'var g = []\nvar n = Nest.new(' +
        kur +
        ')\nn.spawned.connect(func(): g.append(1))\n' +
        sonra +
        '\nreturn g.size()';
      return [
        { run: K('1.0, 3', 'n.update(0.5)'), eq: '0', label: 'İlk slime hemen çıkmaz' },
        { run: K('1.0, 3', 'for i in 4:\n\tn.update(0.5)'), eq: '2', label: '2 saniyede 2 slime' },
        { run: K('0.5, 9', 'n.update(1.75)'), eq: '3', label: 'Uzun bir karede üç slime birden' },
        { run: K('1.0, 9', 'for i in 4:\n\tn.update(0.75)'), eq: '3', label: 'Artan süre kaybolmaz' },
        { run: K('1.0, 3', 'for i in 9:\n\tn.update(1.0)'), eq: '3', label: 'Toplam 3 slime, sonra durur' },
        { run: K('1.0, 2', 'n.update(50.0)'), eq: '2', label: 'Çok uzun karede de sayı aşılmaz' },
      ];
    })(),
    bak: ['sinif', 'while'],
    oyun: "Minecraft'taki canavar kafesleri de belli aralıklarla canavar çıkarır. Aralığı kısaltırsan aynı oda bir anda çok zorlaşır.",
  });

  BOS('ara-zehir', 'b', 'Zehirli bataklık', {
    ara: 'Ara görev. Düşman sınıfı hazır, bataklığı sen yazacaksın.',
    k: 'Takılırsan bu derslerde yazdığın kodlara bak.',
    g: `Düşmanlar düz bir yolda sağa yürüyor. Yolun 40 ile 60 arası zehirli bataklık, iki uç da bataklığa dahil.

[[Swamp]] içindeki [[update(delta)]] her karede çağrılacak:
- Önce bütün düşmanlar yürüsün: saniyede [[speed]] kadar.
- Sonra bataklıkta duranlar saniyede 10 can kaybetsin.
- Canı biten düşman [[enemies]] listesinden çıksın ve [[gold]] 5 artsın.

Aynı karede birkaç düşman birden ölebilir.`,
    b: `
extends Node

class Enemy:
	var x := 0.0
	var speed: float
	var health: float

	func _init(start: float, s: float, h: float):
		x = start
		speed = s
		health = h

class Swamp:
	var enemies: Array = []
	var gold := 0

	func update(delta: float) -> void:
		pass`,
    i: [
      'Üç işi ayrı ayrı yaz: yürüt, zehirle, ölenleri çıkar. Her birinden sonra testleri çalıştır.',
      'Bir dizide gezerken eleman silersen sıradaki elemanı atlarsın. Yan yana iki düşman ölürse ne olur?',
      'Silmek yerine yaşayanlardan yeni bir liste yap. Listeye girmeyenler için altın ver.',
    ],
    z: `
extends Node

class Enemy:
	var x := 0.0
	var speed: float
	var health: float

	func _init(start: float, s: float, h: float):
		x = start
		speed = s
		health = h

class Swamp:
	var enemies: Array = []
	var gold := 0

	func update(delta: float) -> void:
		var alive := []
		for e in enemies:
			e.x += e.speed * delta
			if e.x >= 40.0 and e.x <= 60.0:
				e.health -= 10.0 * delta
			if e.health > 0.0:
				alive.append(e)
			else:
				gold += 5
		enemies = alive`,
    t: (() => {
      const K = (d, son) =>
        'var b = Swamp.new()\nfor e in [' +
        d.map(x => 'Enemy.new(' + x + ')').join(', ') +
        ']:\n\tb.enemies.append(e)\n' +
        son;
      return [
        {
          run: K(['0.0, 20.0, 30.0'], 'b.update(0.5)\nreturn [b.enemies[0].x, b.enemies[0].health]'),
          eq: '[10.0, 30.0]',
          label: 'Düşman yürür, bataklık dışında can kaybetmez',
        },
        {
          run: K(['50.0, 0.0, 30.0'], 'b.update(0.5)\nreturn b.enemies[0].health'),
          eq: '25.0',
          label: 'Bataklıkta yarım saniyede 5 can',
        },
        {
          run: K(['30.0, 20.0, 30.0'], 'b.update(0.5)\nreturn [b.enemies[0].x, b.enemies[0].health]'),
          eq: '[40.0, 25.0]',
          label: 'Önce yürür, sonra zehirlenir',
        },
        {
          run: K(['50.0, 0.0, 10.0'], 'b.update(1.0)\nreturn [b.enemies.size(), b.gold]'),
          eq: '[0, 5]',
          label: 'Canı biten çıkar, 5 altın gelir',
        },
        {
          run: K(
            ['50.0, 0.0, 5.0', '51.0, 0.0, 5.0', '52.0, 0.0, 5.0', '10.0, 0.0, 5.0'],
            'b.update(1.0)\nreturn [b.enemies.size(), b.gold]',
          ),
          eq: '[1, 15]',
          label: 'Yan yana üç düşman aynı anda ölür',
        },
      ];
    })(),
    bak: ['sinif', 'ates'],
    oyun: 'Kule savunma oyunlarında yavaş düşman bataklıkta daha çok can kaybeder. Aynı bataklık hızlı düşmana pek bir şey yapmaz, oyuncu ona başka bir çözüm bulur.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
