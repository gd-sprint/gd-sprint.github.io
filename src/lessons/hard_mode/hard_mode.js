/* hard_mode.js — bir dersin zor hâli. Ders bitince açılır, üçüncü yıldızı verir (#zor-<ders>).
   Oyuncu derste yazdığı kendi kodunun üstüne tek bir yeni kural ekler. Eski testler de çalışır, eski davranış bozulmasın.
   Alanlar: ad, g: görev, i: 3 ipucu (tam cevap yok), z: çözüm, t: yeni testler, eski: dersin hangi testleri kalsın (verilmezse hepsi), sar: eski testleri değiştirmek için, oyun, vis,
   b: kendi kodu yerine bu kodla başlasın (tasarım dersleri), sahne, kur.
   Öbür bölümler hard_mode_*.js dosyalarında, hepsi ZORYAZ ile eklenir. */
(function (root) {
  'use strict';
  const md = root.DERSMD,
    sat = s => md(s).replace(/^<p>|<\/p>$/g, ''),
    GD = root.GD,
    N = v => GD.num(v);
  root.ZOR = {};
  function ZOR(ders, o) {
    const A = root.LESSONS.find(l => l.id === ders),
      son = A.steps ? A.steps[A.steps.length - 1] : A;
    const eski = (A.steps ? A.steps.flatMap(s => s.tests) : A.tests)
      .filter(t => !o.eski || o.eski(t.label || t.ex))
      .map(o.sar || (t => t));
    root.ZOR[ders] = {
      id: 'zor-' + ders,
      parent: ders,
      ch: A.ch,
      extra: true,
      zor: true,
      title: o.ad,
      konu: A.konu,
      gorev: md(o.g),
      gorevText: o.g,
      hints: o.i.map(sat),
      starter: o.b ? o.b.trim() + '\n' : son.cozum,
      sabit: !!o.b,
      sahne: o.sahne || A.sahne,
      kur: A.kur && Object.assign({}, A.kur, o.kur),
      cozum: o.z.trim() + '\n',
      tests: [
        ...eski,
        ...o.t.map(([label, js]) => (typeof js === 'function' ? { label, js } : Object.assign({ label }, js))),
      ],
      yeni: o.t.length,
      ozet: { oyun: o.oyun },
      ozetText: o.oyun,
      get vis() {
        return A.vis ? Object.assign({}, A.vis, o.vis) : undefined;
      },
    }; /* sahnenin bazı alanları sonradan yüklenen dosyalardan gelir */
  }
  /* Dersi geçen kendi kodu varsa onunla, yoksa dersin çözümüyle başlar */
  root.zorBasla = (Z, kod) => {
    if (Z.sabit) return Z.starter;
    const A = root.LESSONS.find(l => l.id === Z.parent);
    return typeof kod === 'string' && root.GDEngine.runTests(A, kod).passed
      ? kod
      : A.steps
        ? A.steps[A.steps.length - 1].cozum
        : A.cozum;
  };

  /* t içinde kısa yazım: D('ad', 'kod', 'beklenen'). Kodda return varsa gövde, yoksa tek ifade. */
  const D = (ad, kod, eq) => [ad, /\breturn\b/.test(kod) ? { run: kod, eq } : { ex: kod, eq }];

  /* ---------- ölçüm odası: 40x20 kare, zemin en altta, duvarlar iki uçta ---------- */
  const ODA = Array.from({ length: 20 }, (_, y) =>
    Array.from({ length: 40 }, (_, x) => (y === 0 || y === 19 || x === 0 || x === 39 ? '#' : '.')).join(''),
  );
  const RAF = ODA.map((r, y) => (y === 9 ? r.slice(0, 1) + '='.repeat(12) + r.slice(13) : r)),
    YER = 19 * 32 - 16,
    SAG = 39 * 32 - 12;
  const yerde = (T, x) => {
      const s = T.sim({ level: ODA, x: x || 600, y: YER });
      s.run(0.15, []);
      return s;
    },
    havada = (T, x, y) => T.sim({ level: ODA, x: x || 600, y: y || 100 }),
    sf = v => Math.round(v);

  root.ZORYAZ = { ZOR, D, ODA, RAF, YER, SAG, yerde, havada, sf, N };

  ZOR('yuru', {
    ad: 'Keskin dönüş',
    g: `Sağa koşarken sola basınca karakter ağır ağır dönüyor. Oyuncu bunu "tuşum çalışmadı" diye hisseder.

- Yerde tam hızla koşarken ters yöne basınca karakter en geç **0,25 saniyede** öbür yöne tam hızla koşsun.
- Bir anda dönmesin, yavaşladığı birkaç kare görünsün.
- Dururken hızlanma, tuşu bırakınca yavaşlama ve havadaki hareket eskisi gibi kalsın.`,
    i: [
      "Şu anda sağdan sola tam hıza çıkmak ne kadar sürüyor? Hız 200'den -200'e iniyor, yani 400 değişiyor.",
      'Oyuncunun ters yöne bastığını iki sayıdan anlarsın: karakterin hızı ve basılan yön. İşaretleri farklıysa dönüyor.',
      'Sadece dönerken kullanılan ayrı bir ivme sayısı tut. Hız sıfırı geçince normal ivmeye dönüyor, sayıyı seçerken bunu da hesaba kat.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0
const ACCELERATION = 1200.0
const FRICTION = 1600.0
const AIR_ACCELERATION = 400.0
const TURN = 4000.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	var acceleration = ACCELERATION
	var friction = FRICTION
	if not is_on_floor():
		acceleration = AIR_ACCELERATION
		friction = AIR_ACCELERATION
	elif velocity.x * direction < 0:
		acceleration = TURN
	if direction != 0:
		velocity.x = move_toward(velocity.x, direction * SPEED, acceleration * delta)
	else:
		velocity.x = move_toward(velocity.x, 0, friction * delta)
	move_and_slide()`,
    t: [
      [
        'Sağdan sola 0,25 saniyede döner',
        T => {
          const s = yerde(T);
          s.run(0.5, ['ui_right']);
          s.run(0.25, ['ui_left']);
          const v = s.body.vel.x;
          return v <= -195
            ? true
            : 'Sağa tam hızla koşarken sola bastım. 0,25 saniye sonra velocity.x ' + sf(v) + ', -200 olmalıydı.';
        },
      ],
      [
        'Soldan sağa da aynı sürede döner',
        T => {
          const s = yerde(T);
          s.run(0.5, ['ui_left']);
          s.run(0.25, ['ui_right']);
          const v = s.body.vel.x;
          return v >= 195
            ? true
            : 'Sola koşarken sağa bastım. 0,25 saniye sonra velocity.x ' + sf(v) + ', 200 olmalıydı.';
        },
      ],
      [
        'Bir anda dönmez, önce yavaşlar',
        T => {
          const s = yerde(T);
          s.run(0.5, ['ui_right']);
          s.step(['ui_left']);
          const v = s.body.vel.x;
          return v > 50
            ? true
            : 'Ters yöne bastım, daha ilk karede velocity.x ' + sf(v) + ' oldu. Yavaşladığı görünmüyor.';
        },
      ],
      [
        'Havada dönüş eskisi gibi yavaş',
        T => {
          const s = havada(T);
          s.run(0.3, ['ui_right']);
          const a = s.body.vel.x;
          s.run(0.1, ['ui_left']);
          const f = a - s.body.vel.x;
          return f > 30 && f < 50
            ? true
            : 'Havada ters yöne bastım, 0,1 saniyede hız ' + sf(f) + ' değişti. 40 civarı değişmeliydi.';
        },
      ],
    ],
    oyun: 'Super Mario oyunlarında Mario ters yöne basınca kısa bir an kayar, sonra döner. O kayma hem hızını gösterir hem de tuşun çalıştığını belli eder.',
  });

  const TEK = /ikinci kez|çift zıplama|Çıkıntıdan|İnişten/;
  ZOR('zipla', {
    ad: 'Çift zıplama',
    g: `Karakter havadayken **bir kez daha** zıplayabilsin.

- Havadaki zıplama da yerdeki kadar güçlü olsun. Hak yere değince geri gelsin.
- Coyote zıplaması yerdeki zıplama sayılsın, havadaki hakkı harcamasın.
- Zıplamadan kenardan düşen biri de havada sadece bir kez zıplasın.
- Hak bittikten sonra yere inmeden hemen önce basılan zıplama yine çalışsın.`,
    i: [
      'Karakterin aklında tutması gereken yeni bir bilgi var. Coyote sayacını da böyle bir değişkende tutmuştun.',
      'Aynı basış iki zıplamaya birden yaramasın. Önce yerdeki zıplamaya bak, o olmadıysa havadakine.',
      'Hak ne zaman geri geliyor, ne zaman gidiyor? Coyote ile zıplayınca gitmediğinden emin ol.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const ACCELERATION = 1400.0
const FRICTION = 1800.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0
const MAX_FALL_SPEED = 700.0
const COYOTE = 0.1
const BUFFER = 0.1

var coyote = 0.0
var buffer = 0.0
var can_jump_again = true

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	if direction != 0:
		velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)
	else:
		velocity.x = move_toward(velocity.x, 0, FRICTION * delta)
	if is_on_floor():
		coyote = COYOTE
		can_jump_again = true
	else:
		velocity.y += GRAVITY * delta
		coyote -= delta
	if Input.is_action_just_pressed("jump"):
		buffer = BUFFER
	else:
		buffer -= delta
	if buffer > 0 and coyote > 0:
		velocity.y = JUMP_VELOCITY
		buffer = 0.0
		coyote = 0.0
	elif Input.is_action_just_pressed("jump") and can_jump_again:
		velocity.y = JUMP_VELOCITY
		can_jump_again = false
		buffer = 0.0
	if Input.is_action_just_released("jump") and velocity.y < 0:
		velocity.y *= 0.4
	velocity.y = min(velocity.y, MAX_FALL_SPEED)
	move_and_slide()`,
    eski: l => !TEK.test(l),
    t: (() => {
      const bas = s => {
          s.step([]);
          s.step(['jump']);
          return s.body.vel.y < -450;
        },
        dusen = T => {
          const s = T.sim({ level: RAF, x: 370, y: 9 * 32 - 16 });
          s.run(0.15, []);
          let n = 0;
          while (s.body.floor && n++ < 120) s.step(['ui_right']);
          return s;
        };
      return [
        [
          'Havada bir kez daha zıplar, aynı güçle',
          T => {
            const s = yerde(T);
            s.step(['jump']);
            s.run(0.5, ['jump']);
            return bas(s)
              ? true
              : 'Zıpladım, havada bir daha bastım. velocity.y ' + sf(s.body.vel.y) + ' oldu, -560 civarı olmalıydı.';
          },
        ],
        [
          'Havada üçüncü zıplama yok',
          T => {
            const s = yerde(T);
            s.step(['jump']);
            s.run(0.4, ['jump']);
            bas(s);
            s.run(0.4, ['jump']);
            return bas(s) ? 'Havada ikinci kez de zıpladı, yani toplam üç zıplama oldu.' : true;
          },
        ],
        [
          'Kenardan düşünce havada tek zıplama',
          T => {
            const s = dusen(T);
            s.run(0.25, []);
            if (!bas(s)) return 'Kenardan düştüm, 0,25 saniye sonra bastım, zıplamadı.';
            s.run(0.3, ['jump']);
            return bas(s) ? 'Kenardan düştükten sonra havada iki kez zıpladı.' : true;
          },
        ],
        [
          'Coyote zıplaması havadaki hakkı harcamaz',
          T => {
            const s = dusen(T);
            s.run(0.03, []);
            if (!bas(s)) return 'Kenardan yeni düştüm, hemen bastım, zıplamadı.';
            s.run(0.3, ['jump']);
            return bas(s) ? true : 'Kenardan düşer düşmez zıpladım. Havada bir hakkım daha olmalıydı ama zıplamadı.';
          },
        ],
        [
          'Yere değince hak geri gelir',
          T => {
            const s = yerde(T);
            for (let k = 0; k < 2; k++) {
              s.step(['jump']);
              s.run(0.4, ['jump']);
              if (!bas(s))
                return k
                  ? 'Yere indim, yeniden zıpladım. Havadaki hakkım geri gelmemiş.'
                  : 'Havada bir kez daha zıplamalıydı.';
              s.run(2.5, []);
              if (!s.body.floor) return 'Karakter yere inmedi.';
            }
            return true;
          },
        ],
        [
          'Hak bitince inişten hemen önce basmak yine çalışır',
          T => {
            const kur = () => {
              const s = yerde(T);
              s.step(['jump']);
              s.run(0.3, ['jump']);
              bas(s);
              return s;
            };
            let s = kur(),
              n = 0;
            while (!s.body.floor && n++ < 300) s.step([]);
            if (n > 299) return 'Karakter yere inmedi.';
            s = kur();
            for (let i = 0; i < n - 4; i++) s.step([]);
            s.step(['jump']);
            let z = false;
            s.run(0.2, ['jump'], x => {
              if (x.body.vel.y < -400) z = true;
            });
            return z ? true : 'Havadaki hakkımı kullandım, inişten 4 kare önce bastım. İnince zıplamalıydı.';
          },
        ],
      ];
    })(),
    oyun: "Hollow Knight'ta çift zıplama oyunun ortalarında gelir. O zamana kadar çıkamadığın bir sürü yer birden açılır, eski yerlere dönmek için bir sebebin olur.",
  });

  ZOR('vektor', {
    ad: 'Yaklaştıkça güçlenen patlama',
    g: `Patlama şimdi herkesi aynı güçle itiyor. Gerçek bir patlama uzakta zayıflar.

[[blast(position, source, power, reach)]] fonksiyonunu ekle, savrulan konumu versin:
- Merkeze çok yakın olan [[power]] kadar savrulur. Uzaklaştıkça güç düzgün azalır, tam [[reach]] uzaklığında 0 olur. Yarı yolda yarı güç kalır.
- [[reach]] dışında kalan yerinden oynamaz.
- Tam patlamanın üstünde duran biri yukarı savrulur, bütün güçle.

[[is_in_range]] ve [[push]] eskisi gibi kalsın.`,
    i: [
      'Uzaklığı menzile bölersen 0 ile 1 arasında bir sayı çıkar. Merkezde kaç, menzilin ucunda kaç?',
      'Menzilin dışındaki biri için gücü hesaplarsan eksi çıkar. O zaman hangi yöne gider?',
      "İki nokta aynıysa aralarında yön yoktur. Bu durumu ayrı ele al. Godot'da yukarı hangi işaretti?",
    ],
    z: `
extends Node

func is_in_range(a: Vector2, b: Vector2, reach: float) -> bool:
	return a.distance_to(b) <= reach

func push(position: Vector2, source: Vector2, power: float) -> Vector2:
	return position + source.direction_to(position) * power

func blast(position: Vector2, source: Vector2, power: float, reach: float) -> Vector2:
	if not is_in_range(position, source, reach):
		return position
	if position == source:
		return position + Vector2.UP * power
	var strength = power * (1.0 - position.distance_to(source) / reach)
	return push(position, source, strength)`,
    t: [
      ['Yarı yolda yarı güç', { ex: 'blast(Vector2(25, 0), Vector2(0, 0), 100.0, 50.0)', eq: 'Vector2(75, 0)' }],
      ['Yakında daha güçlü', { ex: 'blast(Vector2(0, -10), Vector2(0, 0), 100.0, 50.0)', eq: 'Vector2(0, -90)' }],
      ['Çapraz da doğru', { ex: 'blast(Vector2(3, 4), Vector2(0, 0), 10.0, 10.0)', eq: 'Vector2(6, 8)' }],
      ['Menzilin tam ucunda güç 0', { ex: 'blast(Vector2(50, 0), Vector2(0, 0), 100.0, 50.0)', eq: 'Vector2(50, 0)' }],
      [
        'Menzil dışındaki yerinde kalır',
        { ex: 'blast(Vector2(90, 0), Vector2(0, 0), 100.0, 50.0)', eq: 'Vector2(90, 0)' },
      ],
      [
        'Tam üstündeki yukarı savrulur',
        { ex: 'blast(Vector2(7, 7), Vector2(7, 7), 40.0, 50.0)', eq: 'Vector2(7, -33)' },
      ],
    ],
    oyun: "Worms'da bombayı tam solucanın üstüne değil biraz yanına atarsan onu istediğin yöne savurursun. Güç uzaklıkla azaldığı için nişan almak bir beceri olur.",
  });

  ZOR('dash', {
    ad: 'Sekiz yöne dash',
    g: `Dash şimdi sadece sağa ve sola gidiyor. Artık yukarı, aşağı ve çapraz da gitsin.

- Dash başlarken hangi yön tuşları basılıysa o yöne gitsin. Yukarı ve aşağı tuşların adı [["ui_up"]] ve [["ui_down"]].
- Hiçbir yön basılı değilse eskisi gibi baktığı yöne gitsin.
- Çapraz dash da tam [[DASH_SPEED]] hızında olsun, daha hızlı değil.
- Dash sürerken tuş değiştirmek yönü değiştirmesin.
- Yukarı dash bitince karakter yukarı fırlamaya devam etmesin.`,
    i: [
      'Yön artık tek bir sayı değil. İki ekseni birlikte ne tutar?',
      "Sağa 1, yukarı 1 gidince toplam yol 1'den uzun olur. Vektörü aynı yönde bırakıp uzunluğunu 1 yapan bir fonksiyon var.",
      "Yönü dash başladığı karede bir değişkene yaz, sonra hep oradan oku. Dash'in son karesinde dikey hıza ne olması lazım?",
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0
const DASH_SPEED = 600.0
const DASH_TIME = 0.15
const DASH_COOLDOWN = 0.4

var facing = 1
var dash_time_left = 0.0
var dash_cooldown_left = 0.0
var can_dash = true
var dash_direction = Vector2.RIGHT

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	if direction != 0:
		facing = 1 if direction > 0 else -1
	if dash_cooldown_left > 0:
		dash_cooldown_left -= delta
	if is_on_floor():
		can_dash = true
	if Input.is_action_just_pressed("dash") and dash_cooldown_left <= 0 and can_dash:
		dash_time_left = DASH_TIME
		dash_cooldown_left = DASH_COOLDOWN
		can_dash = false
		dash_direction = Vector2(direction, Input.get_axis("ui_up", "ui_down")).normalized()
		if dash_direction == Vector2.ZERO:
			dash_direction = Vector2(facing, 0)
	if dash_time_left > 0:
		dash_time_left -= delta
		velocity = dash_direction * DASH_SPEED
		move_and_slide()
		if dash_time_left <= 0:
			velocity.y = 0
		return
	velocity.x = direction * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()`,
    t: (() => {
      const yon = (ad, tus, x, y) => [
        ad,
        T => {
          const s = havada(T, 600, 300);
          s.step(['dash', ...tus]);
          s.step(tus);
          const v = s.body.vel,
            k = Math.SQRT1_2 * (x && y ? 1 : Math.SQRT2);
          return Math.abs(v.x - x * k * 600) < 3 && Math.abs(v.y - y * k * 600) < 3
            ? true
            : 'velocity (' +
                sf(x * k * 600) +
                ', ' +
                sf(y * k * 600) +
                ') olmalıydı, (' +
                sf(v.x) +
                ', ' +
                sf(v.y) +
                ') oldu.';
        },
      ];
      return [
        yon('Yukarı dash', ['ui_up'], 0, -1),
        yon('Aşağı dash', ['ui_down'], 0, 1),
        yon('Sağ yukarı çapraz, aynı hızda', ['ui_right', 'ui_up'], 1, -1),
        yon('Sol aşağı çapraz, aynı hızda', ['ui_left', 'ui_down'], -1, 1),
        [
          'Dash sürerken yön değişmez',
          T => {
            const s = havada(T, 600, 300);
            s.step(['dash', 'ui_right']);
            s.run(0.05, ['ui_up', 'ui_left']);
            const v = s.body.vel;
            return Math.abs(v.x - 600) < 3 && Math.abs(v.y) < 3
              ? true
              : 'Sağa dash atarken sola ve yukarı bastım, velocity (' + sf(v.x) + ', ' + sf(v.y) + ') oldu.';
          },
        ],
        [
          'Yukarı dash bitince fırlamaz',
          T => {
            const s = havada(T, 600, 300);
            s.step(['dash', 'ui_up']);
            s.run(0.2, []);
            const v = s.body.vel.y;
            return v > -60
              ? true
              : 'Yukarı dash bitti ama velocity.y hâlâ ' + sf(v) + '. Karakter yükselmeye devam ediyor.';
          },
        ],
      ];
    })(),
    oyun: "Celeste'deki dash da sekiz yöne gider. Tek bir tuşla yaptığın hareket sayısı ikiden sekize çıkar, bölüm tasarımcısı da bir anda çok daha fazla bulmaca kurabilir.",
    vis: {
      buttons: ['ui_left', 'ui_right', 'ui_up', 'ui_down', 'jump', 'dash'],
      level: [
        '########################################',
        '#......................................#',
        '#.......................C..............#',
        '#......C...............................#',
        '#......................................#',
        '#......................................#',
        '#............C..........C.......C......#',
        '#......................====............#',
        '#......................................#',
        '#.P........^^^^^^.............^^^^^..X.#',
        '########################################',
      ],
    },
  });

  ZOR('duvar', {
    ad: 'Duvara tutun',
    g: `Karakter duvarda kaymak yerine tutunabilsin ama sonsuza kadar değil.

- Havada, duvara doğru basarken **dash tuşu basılı tutulursa** karakter olduğu yerde kalsın.
- Toplam **1,5 saniye** tutunabilsin. Süre bitince eskisi gibi kaysın.
- Bırakıp yeniden tutunmak süreyi doldurmasın. Süre sadece yere değince dolsun.
- Tutunurken de duvardan zıplanabilsin.`,
    i: [
      'Kalan gücü bir sayaçta tut. Ne zaman azalıyor, ne zaman doluyor?',
      'Tutunurken düşme hızı ne olmalı? Bunu yerçekiminden sonra yaz, yoksa karakter azar azar kayar.',
      '[[is_action_pressed]] tuş basılı kaldıkça [[true]] verir. Şartta tuştan başka neler var: duvar, yön, kalan güç.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0
const GRAVITY = 1400.0
const JUMP_VELOCITY = -520.0
const SLIDE_SPEED = 90.0
const WALL_PUSH = 260.0
const LOCK = 0.18
const GRIP_TIME = 1.5

var lock_left = 0.0
var grip_left = GRIP_TIME

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	if lock_left > 0:
		lock_left -= delta
	else:
		velocity.x = direction * SPEED
	if is_on_floor():
		grip_left = GRIP_TIME
	else:
		velocity.y += GRAVITY * delta
	if is_on_wall_only() and velocity.y > 0:
		velocity.y = min(velocity.y, SLIDE_SPEED)
	if is_on_wall_only() and direction != 0 and Input.is_action_pressed("dash") and grip_left > 0:
		velocity.y = 0
		grip_left -= delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = JUMP_VELOCITY
		elif is_on_wall_only():
			velocity = Vector2(get_wall_normal().x * WALL_PUSH, JUMP_VELOCITY)
			lock_left = LOCK
	move_and_slide()`,
    t: (() => {
      const D = ['ui_right', 'dash'],
        tut = (T, y) => {
          const s = havada(T, SAG, y || 100);
          s.run(0.3, ['ui_right']);
          s.step(D);
          return s;
        },
        kay = (s, sn, tus) => {
          const y = s.body.pos.y;
          s.run(sn, tus);
          return s.body.pos.y - y;
        };
      return [
        [
          'Dash basılıyken duvarda kalır',
          T => {
            const s = tut(T),
              d = kay(s, 1, D);
            return Math.abs(d) < 5 ? true : 'Duvarda bir saniye tutundum, karakter ' + sf(d) + ' piksel kaydı.';
          },
        ],
        [
          '1,5 saniye sonra kayar',
          T => {
            const s = tut(T);
            s.run(1.6, D);
            const d = kay(s, 0.4, D);
            return d > 20 && d < 50
              ? true
              : 'Süre doldu, 0,4 saniye daha bastım. Karakter ' + sf(d) + ' piksel indi, 36 civarı inmeliydi.';
          },
        ],
        [
          'Bırakıp yeniden tutunmak süreyi doldurmaz',
          T => {
            const s = tut(T);
            s.run(1, D);
            s.run(0.2, ['ui_right']);
            if (Math.abs(kay(s, 0.3, D)) > 8) return 'Yarım saniyem kalmıştı ama yeniden tutunamadı.';
            s.run(0.4, D);
            return kay(s, 0.4, D) > 20
              ? true
              : 'Önce 1 saniye tutundum, bıraktım, yeniden tutundum. Toplam 1,5 saniye geçti, hâlâ duvarda.';
          },
        ],
        [
          'Yere değince süre dolar',
          T => {
            const s = tut(T, 400);
            s.run(1.7, D);
            s.run(2.5, []);
            if (!s.body.floor) return 'Karakter yere inmedi.';
            s.step(['ui_right', 'jump']);
            s.run(0.45, ['ui_right']);
            s.step(D);
            const d = kay(s, 0.3, D);
            return !s.body.floor && Math.abs(d) < 5
              ? true
              : 'Yere indim, zıplayıp yeniden tutundum. Karakter ' + sf(d) + ' piksel kaydı.';
          },
        ],
        [
          'Tutunurken duvardan zıplar',
          T => {
            const s = tut(T);
            s.run(0.3, D);
            s.step([...D, 'jump']);
            s.step(D);
            const v = s.body.vel;
            return v.x < -200 && v.y < -400
              ? true
              : 'Tutunurken zıpla tuşuna bastım, velocity (' + sf(v.x) + ', ' + sf(v.y) + ') oldu.';
          },
        ],
        [
          'Duvardan uzakta tutunamaz',
          T => {
            const s = havada(T, 600, 100);
            s.run(0.3, D);
            return s.body.vel.y > 300 ? true : 'Yanında duvar yokken dash tuşuna bastım, karakter havada kaldı.';
          },
        ],
      ];
    })(),
    oyun: "Celeste'de de duvara tutunursun ve gücün bitince düşersin. Güç sınırlı olunca duvar güvenli bir yer olmaktan çıkar, oyuncu acele karar verir.",
    vis: { buttons: ['ui_left', 'ui_right', 'jump', 'dash'] },
  });

  ZOR('sinyal', {
    ad: 'Tehlike müziği',
    g: `Can azalınca gerilim müziği çalacak. Müzik kodu senden yeni bir haber bekliyor: [[signal critical(is_low)]].

- Can 30'un üstündeyken 30'a ya da altına inerse [[critical(true)]] gönderilsin. Tek vuruşta ölünce de.
- Can yeniden 30'un üstüne çıkarsa [[critical(false)]] gönderilsin.
- Aynı tarafta kaldıkça haber tekrarlanmasın, yoksa müzik her vuruşta baştan başlar.
- Can değişmediyse [[health_changed]] da gönderilmesin. Mesela can zaten doluyken iyileşince.
- Ölü karakter iyileşemesin.`,
    i: [
      'Haber sınırı geçince gidiyor. Geçip geçmediğini anlamak için iki şeyi karşılaştırman lazım.',
      'Can değişmeden önce eskisini bir kenara yaz. Eskisi hangi taraftaydı, yenisi hangi tarafta?',
      'İki fonksiyon da canı değiştirip haber veriyor. Bunu tek bir fonksiyona taşırsan kuralları iki kez yazmazsın.',
    ],
    z: `
extends Node

signal health_changed(new_health)
signal died
signal critical(is_low)

const MAX_HEALTH = 100
const LOW = 30
var health = MAX_HEALTH

func change_health(new_health: int) -> void:
	var previous = health
	health = clamp(new_health, 0, MAX_HEALTH)
	if health == previous:
		return
	health_changed.emit(health)
	if (health <= LOW) != (previous <= LOW):
		critical.emit(health <= LOW)
	if health == 0:
		died.emit()

func take_damage(amount: int) -> void:
	if health > 0:
		change_health(health - amount)

func heal(amount: int) -> void:
	if health > 0:
		change_health(health + amount)`,
    t: (() => {
      const K = (ad, s) => ({ run: 'var g = []\n' + ad + '.connect(func(x): g.append(x))\n' + s + '\nreturn g' });
      return [
        [
          "30'a inince bir kez haber gider",
          Object.assign(K('critical', 'take_damage(70)\ng.append(health)\ntake_damage(10)'), { eq: '[true, 30]' }),
        ],
        ['31 canda haber gitmez', Object.assign(K('critical', 'take_damage(69)'), { eq: '[]' })],
        [
          'Yeniden üstüne çıkınca false gider',
          Object.assign(K('critical', 'take_damage(80)\nheal(10)\nheal(5)\nheal(5)\ntake_damage(60)'), {
            eq: '[true, false, true]',
          }),
        ],
        ['Tek vuruşta ölünce de gider', Object.assign(K('critical', 'take_damage(500)'), { eq: '[true]' })],
        [
          'Can değişmediyse haber gitmez',
          Object.assign(K('health_changed', 'heal(10)\ntake_damage(0)\ntake_damage(5)'), { eq: '[95]' }),
        ],
        ['Ölü karakter iyileşmez', { run: 'take_damage(100)\nheal(40)\nreturn health', eq: '0' }],
      ];
    })(),
    oyun: 'Zelda oyunlarında kalbin azalınca uyarı sesi başlar, iyileşince susar. Sesi çalan kod canı her karede sormaz, sadece bu iki haberi bekler.',
  });

  ZOR('toplama', {
    ad: 'Kombo bitince ödül',
    g: `Uzun kombo yapmak daha heyecanlı olsun ama sınırsız puan da vermesin.

- Kombo uzadıkça paralar en çok **50 puan** versin. Altıncı ve sonraki paralar da 50.
- Süre dolup kombo bitince, komboda en az **3 para** varsa para başına **10 ek puan** gelsin. 7 paralık kombo bitince 70.
- Ek puan bir kez gelsin ve [[score_changed]] onu da haber versin.
- Yeni kombo yine 10 puandan başlasın.`,
    i: [
      'İki şeyi ayrı düşün: komboda kaç para var, bir para kaç puan veriyor? Sınır hangisine ait?',
      'Kombonun bittiği tek bir an var. Kodunda [[combo]] nerede sıfırlanıyor?',
      'Ek puanı kombo sıfırlanmadan önce hesapla. Sonraki karede yeniden gelmemesini ne sağlıyor?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0
const COMBO_TIME = 1.5

signal score_changed(new_score)

var score = 0
var combo = 0
var combo_time_left = 0.0

func coin_collected():
	if combo_time_left > 0:
		combo += 1
	else:
		combo = 1
	combo_time_left = COMBO_TIME
	score += 10 * min(combo, 5)
	score_changed.emit(score)

func _physics_process(delta):
	if combo_time_left > 0:
		combo_time_left -= delta
	else:
		if combo >= 3:
			score += combo * 10
			score_changed.emit(score)
		combo = 0
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()`,
    t: (() => {
      const topla = (T, n) => {
          const s = yerde(T);
          for (let i = 0; i < n; i++) {
            s.call('coin_collected');
            s.run(0.1, []);
          }
          return s;
        },
        p = s => N(s.get('score'));
      return [
        [
          '7 para: en çok 50 puanlık paralar',
          T => {
            const v = p(topla(T, 7));
            return v === 250
              ? true
              : 'Art arda 7 para aldım. 10 + 20 + 30 + 40 + 50 + 50 + 50 = 250 olmalıydı, ' + v + ' oldu.';
          },
        ],
        [
          'Kombo bitince para başına 10',
          T => {
            const s = topla(T, 7);
            s.run(2, []);
            const v = p(s);
            return v === 320 ? true : '7 paralık kombo bitti. 250 + 70 = 320 olmalıydı, ' + v + ' oldu.';
          },
        ],
        [
          'Ek puan bir kez gelir',
          T => {
            const s = topla(T, 3);
            s.run(6, []);
            const v = p(s);
            return v === 90 ? true : '3 paralık kombonun üstünden 6 saniye geçti. Puan 90 olmalıydı, ' + v + ' oldu.';
          },
        ],
        [
          '2 paralık komboya ek puan yok',
          T => {
            const s = topla(T, 2);
            s.run(2, []);
            const v = p(s);
            return v === 30 ? true : '2 para aldım, kombo bitti. Puan 30 kalmalıydı, ' + v + ' oldu.';
          },
        ],
        [
          'Ek puan da haber verilir',
          T => {
            const s = yerde(T),
              sg = s.inst.sig.get('score_changed'),
              g = [];
            if (!sg) return '"signal score_changed" yok.';
            sg.conns.push(v => {
              g.push(N(Array.isArray(v) ? v[0] : v));
            });
            for (let i = 0; i < 3; i++) s.call('coin_collected');
            s.run(2, []);
            return g.length === 4 && g[3] === 90
              ? true
              : 'Üç para ve bir ek puan için 10, 30, 60, 90 haberleri gelmeliydi. Gelen: ' + (g.join(', ') || 'yok');
          },
        ],
        [
          'Yeni kombo 10 puandan başlar',
          T => {
            const s = topla(T, 3);
            s.run(2, []);
            s.call('coin_collected');
            const v = p(s);
            return v === 100
              ? true
              : 'Kombo bittikten sonra bir para daha aldım. 90 + 10 = 100 olmalıydı, ' + v + ' oldu.';
          },
        ],
      ];
    })(),
    oyun: 'Tony Hawk oyunlarında kombonun puanı ancak kombo bitince hesaba geçer. Oyuncu her seferinde "bırakayım mı, biraz daha uzatayım mı?" diye düşünür.',
  });

  ZOR('hasar', {
    ad: 'Kendini yenileyen kalkan',
    g: `Karaktere bir kalkan ver. Adı [[shield]] olsun, oyun kalkanla başlasın: [[var shield = true]].

- Kalkan varken gelen vuruş canı azaltmasın, kalkanı kırsın.
- Kalkan kırılırken de karakter savrulsun, ekran sallansın ve 1 saniye dokunulmaz olsun.
- Kalkan yokken vuruş eskisi gibi can götürsün.
- Son vuruştan **5 saniye** sonra kalkan geri gelsin. Arada yeni bir vuruş gelirse süre baştan başlasın.`,
    i: [
      'Vurulunca olan şeylerin hepsi aynı kalıyor, sadece biri değişiyor. Hangisi?',
      'Kalkanın dönmesi için bir sayaç lazım. İki tür vuruş da onu baştan doldursun.',
      'Sayaç her karede azalıyor. Bittiği an kalkan geri geliyor. [[died]] haberinin kalkan kırılınca gitmediğine de bak.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0
const GRAVITY = 1400.0
const JUMP_VELOCITY = -520.0
const MAX_HEALTH = 3
const KNOCKBACK = Vector2(260, -320)
const LOCK_TIME = 0.25
const INVINCIBLE_TIME = 1.0
const SHIELD_TIME = 5.0

signal died

var health = MAX_HEALTH
var lock_left = 0.0
var invincible = 0.0
var shake = 0.0
var shield = true
var shield_wait = 0.0

func take_damage(source: Vector2):
	if invincible > 0 or health <= 0:
		return
	if shield:
		shield = false
	else:
		health = max(health - 1, 0)
	shield_wait = SHIELD_TIME
	var direction = 1 if position.x >= source.x else -1
	velocity = Vector2(direction * KNOCKBACK.x, KNOCKBACK.y)
	lock_left = LOCK_TIME
	invincible = INVINCIBLE_TIME
	shake = 1.0
	if health == 0:
		died.emit()

func _physics_process(delta):
	if invincible > 0:
		invincible -= delta
	if shield_wait > 0:
		shield_wait -= delta
		if shield_wait <= 0:
			shield = true
	shake = max(shake - delta * 2.0, 0.0)
	var direction = Input.get_axis("ui_left", "ui_right")
	if lock_left > 0:
		lock_left -= delta
	else:
		velocity.x = direction * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()`,
    /* dersin testleri kalkansız bir karakter bekliyor */
    sar: t =>
      t.js
        ? {
            label: t.label,
            js: T =>
              t.js(
                Object.assign({}, T, {
                  sim: o => {
                    const s = T.sim(o);
                    s.set('shield', false);
                    return s;
                  },
                }),
              ),
          }
        : t,
    t: (() => {
      const vur = (T, s) => s.call('take_damage', [T.v(0, 0)]),
        can = s => N(s.get('health')),
        kal = s => (s.has('shield') ? s.get('shield') === true : null),
        yok = 'Kodda "shield" adında bir değişken yok.';
      return [
        [
          'İlk vuruş kalkanı kırar, can gitmez',
          T => {
            const s = yerde(T);
            if (kal(s) === null) return yok;
            if (!kal(s)) return 'Oyun kalkanla başlamıyor.';
            vur(T, s);
            return can(s) !== 3
              ? 'Kalkan varken can ' + can(s) + ' oldu, 3 kalmalıydı.'
              : kal(s)
                ? 'Vuruştan sonra kalkan hâlâ duruyor.'
                : true;
          },
        ],
        [
          'Kalkan kırılınca da savrulur ve sallanır',
          T => {
            const s = yerde(T);
            vur(T, s);
            const v = s.body.vel;
            return v.x > 250 && v.y < -300 && N(s.get('shake')) > 0.9
              ? true
              : 'Kalkan kırıldı ama velocity (' + sf(v.x) + ', ' + sf(v.y) + '), shake ' + N(s.get('shake')) + '.';
          },
        ],
        [
          'Kalkan kırıldıktan hemen sonra can gitmez',
          T => {
            const s = yerde(T);
            vur(T, s);
            s.run(0.5, []);
            vur(T, s);
            return can(s) === 3 ? true : 'Yarım saniye sonra gelen ikinci vuruş can götürdü.';
          },
        ],
        [
          'Kalkansızken can gider',
          T => {
            const s = yerde(T);
            vur(T, s);
            s.run(1.1, []);
            vur(T, s);
            return can(s) === 2 ? true : 'Kalkan kırıldıktan sonra gelen vuruşta can 2 olmalıydı, ' + can(s) + ' oldu.';
          },
        ],
        [
          '5 saniye sonra kalkan geri gelir',
          T => {
            const s = yerde(T);
            vur(T, s);
            s.run(4.8, []);
            if (kal(s)) return 'Kalkan 5 saniye dolmadan geri geldi.';
            s.run(0.4, []);
            return kal(s) ? true : '5 saniye geçti, kalkan geri gelmedi.';
          },
        ],
        [
          'Yeni vuruş süreyi baştan başlatır',
          T => {
            const s = yerde(T);
            vur(T, s);
            s.run(3, []);
            vur(T, s);
            s.run(3, []);
            if (kal(s)) return 'İkinci vuruştan 3 saniye sonra kalkan geldi, süre baştan başlamamış.';
            s.run(2.2, []);
            return kal(s) ? true : 'Son vuruştan 5 saniye geçti, kalkan geri gelmedi.';
          },
        ],
      ];
    })(),
    oyun: 'Halo\'da kalkanın kırılınca bir süre saklanırsın, sonra yeniden dolar. Oyuncu can kutusu aramak yerine "şimdi mi çıksam?" diye düşünür.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
