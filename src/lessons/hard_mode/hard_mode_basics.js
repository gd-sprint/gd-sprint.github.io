/* hard_mode_basics.js — Temeller, Karar ve döngü, Veri ve mermi bölümlerinin zor hâlleri (hard_mode.js'teki ZOR ile). */
(function (root) {
  'use strict';
  const { ZOR, D, yerde, sf, N } = root.ZORYAZ;
  const yaz = (src, ad, v) => {
    const y = src.replace(new RegExp('(const\\s+' + ad + '\\b[^=\\n]*=\\s*)[\\d.]+'), (_, a) => a + v);
    return y === src ? null : y;
  };
  const cikti = src => {
    const r = root.GDEngine.runFree(src);
    return r.err ? { err: r.err } : { l: r.out.map(String) };
  };

  /* ================= TEMELLER ================= */
  ZOR('uyandir', {
    ad: 'Ters dünya',
    g: `Karakter büyülendi! Artık **sağa basınca sola**, sola basınca sağa gidiyor. Üstelik **iki kat hızlı**.

[[SPEED]] satırına dokunma. Karakter o sayının iki katı hızla gitsin.`,
    i: [
      '[[SPEED]] aynı kalacak. O zaman hızı hangi satırda değiştirebilirsin?',
      '[[direction]] sağda 1, solda -1. Bu sayıyı neyle çarparsan işareti döner?',
      'Hem yönü çevirmek hem hızı iki katına çıkarmak tek bir sayıyla olur.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED * -2
	move_and_slide()`,
    eski: () => false,
    t: [
      [
        'Sağa basınca sola gidiyor',
        T => {
          const s = yerde(T);
          s.run(0.2, ['ui_right']);
          return s.body.vel.x < -1
            ? true
            : s.body.vel.x > 1
              ? 'Sağa bastım, yine sağa gitti.'
              : 'Sağa bastım, karakter kıpırdamadı.';
        },
      ],
      [
        'Sola basınca sağa gidiyor',
        T => {
          const s = yerde(T);
          s.run(0.2, ['ui_left']);
          return s.body.vel.x > 1 ? true : 'Sola bastım, sağa gitmedi.';
        },
      ],
      [
        'SPEED sayısının iki katı hızla gidiyor',
        T => {
          const s = yerde(T),
            v = N(s.get('SPEED'));
          if (v <= 0) return 'SPEED ' + sf(v) + '. Artı bir sayı kalsın, yönü başka yerde çevir.';
          s.run(0.2, ['ui_right']);
          const h = Math.abs(s.body.vel.x);
          return Math.abs(h - v * 2) < 1
            ? true
            : 'SPEED ' + sf(v) + ', karakterin hızı ' + sf(h) + '. ' + sf(v * 2) + ' olmalıydı.';
        },
      ],
    ],
    oyun: 'Birçok oyunda "sersemleme" büyüsü tuşları ters çevirir. Kodda yaptığı şey bu: yönü eksi bir sayıyla çarpmak.',
  });

  ZOR('paralar', {
    ad: 'Gittikçe değerlenen para',
    g: `Her para bir öncekinden **10 puan fazla** versin. İlk para 10, ikinci 20, üçüncü 30.

Üç parayı toplayınca sol üstte **60** yazmalı.`,
    i: [
      'Oyunun bir şeyi daha aklında tutması lazım. Puanı aklında nasıl tutuyor?',
      'Yeni bir değişken aç: sıradaki para kaç puan? Her parada bu sayı da büyüsün.',
      'Önce sayıyı büyütüp sonra puana eklersen ilk para kaç verir? Başlangıç sayısını ona göre seç.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0
var score = 0
var worth = 10

func coin_collected():
	score += worth
	worth += 10

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	move_and_slide()`,
    eski: l => /Bir para/.test(l),
    t: [
      [2, 30],
      [3, 60],
      [5, 150],
    ].map(([n, p]) => [
      n + ' para ' + p + ' puan',
      T => {
        const s = yerde(T);
        for (let i = 0; i < n; i++) s.call('coin_collected');
        const v = N(s.get('score'));
        return v === p ? true : n + ' para topladım, puan ' + v + ' oldu. ' + p + ' olmalıydı.';
      },
    ]),
    oyun: "Subway Surfers'ta görev bitirdikçe puan çarpanı büyür. Aynı işi yapmak gittikçe daha çok kazandırınca oyuncu bırakmak istemez.",
  });

  ZOR('yerde', {
    ad: 'Yere çakılma',
    g: `Karaktere yeni bir hareket ver. Havadayken zıpla tuşuna basınca **900 hızla aşağı** çakılsın.

- Yerdeyken basınca eskisi gibi zıplasın.
- Zıplamadan, platformdan düşerken basınca da çakılsın.`,
    i: [
      'Tuşa basıldığında iki durum var: karakter yerde ya da havada. Şu an kodun sadece birine bakıyor.',
      '[[if]] tutmadığında çalışacak satırlar [[else]] altına yazılır.',
      'Yukarı zıplama eksi bir sayıydı. Aşağısı hangi işaret?',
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
		else:
			velocity.y = 900
	move_and_slide()`,
    t: [
      [
        'Zıpladıktan sonra havada basınca çakılıyor',
        T => {
          const s = yerde(T);
          s.step(['jump']);
          s.run(0.15, ['jump']);
          s.step([]);
          s.step(['jump']);
          const v = s.body.vel.y;
          return Math.abs(v - 900) < 30 ? true : 'Havada zıplaya bastım, velocity.y ' + sf(v) + ' oldu. 900 olmalıydı.';
        },
      ],
      [
        'Düşerken basınca da çakılıyor',
        T => {
          const s = T.sim({ level: root.ZORYAZ.ODA, x: 600, y: 100 });
          s.run(0.1, []);
          s.step(['jump']);
          const v = s.body.vel.y;
          return Math.abs(v - 900) < 30
            ? true
            : 'Zıplamadan düşerken bastım, velocity.y ' + sf(v) + ' oldu. 900 olmalıydı.';
        },
      ],
      [
        'Tuşa basmadan çakılmıyor',
        T => {
          const s = yerde(T);
          s.step(['jump']);
          s.run(0.2, ['jump']);
          const v = s.body.vel.y;
          return v < 0 ? true : 'Zıpladım, havada bir daha basmadım. Yine de aşağı iniyor.';
        },
      ],
    ],
    oyun: "Super Mario 64'te çömelme tuşu yerde Mario'yu çömeltir, havada yere çakar. Az tuşla çok hareket böyle çıkar.",
  });

  ZOR('firlat', {
    ad: 'Fırlatma zinciri',
    g: `Havada art arda alınan paralar karakteri gittikçe daha güçlü fırlatsın.

- İlk para 700 güçle fırlatsın. Yere inmeden alınan her para bir öncekinden **100 daha güçlü** olsun: 800, 900...
- Karakter **yere inince** güç 700'e dönsün.
- Zıpla tuşu eskisi gibi çalışsın.`,
    i: [
      'Fırlatma gücü artık değişiyor. Değişen bir sayıyı nerede tutarsın?',
      'Karakterin yerde olup olmadığını zıplarken soruyordun. Aynı soruyu başka bir iş için de sorabilirsin.',
      "Güç ne zaman büyüyor, ne zaman 700'e dönüyor? İkisi farklı fonksiyonların işi.",
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0
var power_now = 700

func jump(power):
	velocity.y = -power

func coin_collected():
	jump(power_now)
	power_now += 100

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			jump(560)
	move_and_slide()
	if is_on_floor():
		power_now = 700`,
    t: (() => {
      const zip = s => {
          s.step(['jump']);
          s.run(0.1, ['jump']);
        },
        para = s => {
          s.call('coin_collected');
          const v = -s.body.vel.y;
          s.run(0.05, []);
          return v;
        };
      return [
        [
          'Havadaki paralar 700, 800, 900 güçle fırlatıyor',
          T => {
            const s = yerde(T);
            zip(s);
            const v = [para(s), para(s), para(s)].map(sf);
            return v.join() === '700,800,900' ? true : 'Havada üç para aldım. Güçler ' + v.join(', ') + ' oldu.';
          },
        ],
        [
          "Yere inince güç 700'e dönüyor",
          T => {
            const s = yerde(T);
            zip(s);
            para(s);
            para(s);
            s.run(3, []);
            if (!s.body.floor) return 'Karakter yere inmedi.';
            zip(s);
            const v = sf(para(s));
            return v === 700 ? true : 'Yere indim, zıpladım, para aldım. Güç ' + v + ' oldu, 700 olmalıydı.';
          },
        ],
      ];
    })(),
    oyun: "Doodle Jump'ta yaya basan karakter normal zıplayıştan çok daha yükseğe fırlar. Oyuncu bir sonraki yayı gözüyle aramaya başlar.",
  });

  ZOR('merhaba', {
    ad: 'Tek print, üç satır',
    g: `Ekrana şu üç satırı yazdır. Ama kodda **tek bir** [[print]] olsun.

- Merhaba, Godot!
- Oyunun adı "Kule"
- Oyun başlıyor

Yazının içindeki [[\\n]] alt satıra geçmek demek. [[\\"]] ise yazının içine tırnak koyar, yazıyı bitirmez.`,
    i: [
      'Tırnaklar arasına yazdığın her şey tek bir yazı sayılır. Alt satıra geçmek de o yazının içinde olabilir.',
      'Üç satırı tek yazıda topla. Satırların arasına ne gelecek?',
      "Kule'nin iki yanında da tırnak var. İkisi de aynı işareti ister.",
    ],
    z: `
extends Node

func _ready():
	print("Merhaba, Godot!\\nOyunun adı \\"Kule\\"\\nOyun başlıyor")`,
    eski: () => false,
    t: [
      [
        'Üç satır doğru yazılıyor',
        T => {
          const r = cikti(T.src);
          if (r.err) return r.err;
          const l = r.l.join('\n').split('\n'),
            b = ['Merhaba, Godot!', 'Oyunun adı "Kule"', 'Oyun başlıyor'];
          for (let i = 0; i < 3; i++)
            if (l[i] !== b[i])
              return i + 1 + '. satır "' + (l[i] === undefined ? '' : l[i]) + '" oldu, "' + b[i] + '" olmalıydı.';
          return l.length === 3 ? true : l.length + ' satır yazıldı, 3 olmalıydı.';
        },
      ],
      [
        'Kodda tek print var',
        T => {
          const n = (T.src.replace(/#.*/g, '').match(/\bprint\w*\s*\(/g) || []).length;
          return n === 1 ? true : 'Kodda ' + n + ' print var.';
        },
      ],
    ],
    oyun: 'Oyunlardaki uzun diyaloglar tek bir yazı olarak saklanır. Kutuda nerede alt satıra geçileceğini içindeki işaretler söyler.',
  });

  ZOR('kutu', {
    ad: 'İkinci iksir',
    g: `Oyuncu sandıktan sonra **bir iksir daha** alıyor. Bu iksir ilkinden **5 altın ucuz**.

Dört sayı yazdır, her biri ayrı satırda:
- İlk iksirden sonra kalan altın: 20
- Sandıktan sonra: 35
- İkinci iksirden sonra: 10
- Oyuncunun iksirlere harcadığı toplam altın: 55

[[POTION]] sayısını değiştirince dördü de doğru çıksın.`,
    i: [
      'İkinci iksirin fiyatını elle yazma. İlkinden nasıl bulursun?',
      'Harcanan altını aklında tutacak ayrı bir değişken aç. Sandık onu etkilemesin.',
      'Her alışta iki şey değişiyor: kalan altın azalıyor, harcanan artıyor.',
    ],
    z: `
extends Node

const POTION = 30

func _ready():
	var gold = 50
	var spent = 0
	gold -= POTION
	spent += POTION
	print(gold)
	gold += 15
	print(gold)
	var second = POTION - 5
	gold -= second
	spent += second
	print(gold)
	print(spent)`,
    eski: () => false,
    t: [
      ['Önce 20, 35, 10, sonra 55 yazıyor', { out: ['20', '35', '10', '55'] }],
      [
        'İksirin fiyatı değişince de doğru',
        T => {
          for (const p of [12, 20]) {
            const y = yaz(T.src, 'POTION', p);
            if (!y) return 'const POTION = 30 satırı yerinde dursun.';
            const r = cikti(y),
              b = [50 - p, 65 - p, 70 - 2 * p, 2 * p - 5].join(', ');
            if (r.err) return r.err;
            if (r.l.join(', ') !== b)
              return 'POTION ' + p + ' olunca ' + r.l.join(', ') + ' yazdı. ' + b + ' olmalıydı.';
          }
          return true;
        },
      ],
    ],
    oyun: 'Oyunların sonundaki "Toplam harcanan altın" gibi istatistikler böyle tutulur: asıl sayının yanında, sadece artan ikinci bir sayı.',
  });

  ZOR('ziplasec', {
    ad: 'Ağır karakter',
    g: `Karakter ağırlaştı. [[GRAVITY]] artık **2000** ve öyle kalacak, [[SPEED]] da 180 kalsın.

[[JUMP_SPEED]] sayısını yeniden bul:
- İlk denemede en az 5, en çok 15 oyuncu geçsin.
- Üç denemede en az 22 oyuncu geçsin.

Zıplama yüksekliği hızın karesi bölü yerçekiminin iki katı. Havada kalma süresi ise hızın iki katı bölü yerçekimi. Denemeden önce hesapla, sayıyı daha az denemede bulursun.`,
    i: [
      'Boşluğu geçmek için hangisi önemli: ne kadar yükseldiğin mi, havada ne kadar kaldığın mı?',
      'Hız aynı kaldığı için aynı süre havada kalan karakter aynı uzağa gider.',
      'Eski kodunda 1200 yerçekimiyle havada ne kadar kalıyordun? 2000 yerçekimiyle aynı süre için hız kaç olmalı?',
    ],
    b: `
extends CharacterBody2D

const JUMP_SPEED = 450
const SPEED = 180
const GRAVITY = 2000

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -JUMP_SPEED
	move_and_slide()`,
    z: `
extends CharacterBody2D

const JUMP_SPEED = 745
const SPEED = 180
const GRAVITY = 2000

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -JUMP_SPEED
	move_and_slide()`,
    eski: l => !/alçak/.test(l),
    t: [
      [
        'Yerçekimi 2000, hız 180',
        T => {
          const s = yerde(T),
            g = N(s.get('GRAVITY')),
            v = N(s.get('SPEED'));
          return g === 2000 && v === 180 ? true : 'GRAVITY ' + g + ', SPEED ' + v + '. İkisi de yerinde kalsın.';
        },
      ],
    ],
    oyun: 'Yerçekimi büyüyünce karakter daha ağır hissettirir, zıplama hızı da onunla büyümezse kısa kalır. Platform oyunlarında bu iki sayı birlikte seçilir.',
  });

  ZOR('degisken', {
    ad: 'Zırh',
    g: `[[take_damage]] fonksiyonuna üçüncü bir parametre ekle: [[armor]]. Zırh kaçsa gelen hasar o kadar azalsın.

- Zırh ne kadar kalın olursa olsun, vuran bir darbe **en az 1** can götürsün.
- Hasar zaten 0 ise can azalmasın.
- Eski [[take_damage(100, 30)]] çağrıları da çalışsın. Bunun için parametreye başlangıç değeri ver: [[armor: int = 0]].
- Can yine 0'ın altına düşmesin.`,
    i: [
      'Önce zırhtan sonra kalan hasarı bul, canı sonra azalt.',
      'Zırh hasardan büyükse çıkarma eksi bir sayı verir. O zaman can artar.',
      'Hasarı en az 1 yapan satır, 0 hasarı da 1 yapar mı? O durumu ayrı ele al.',
    ],
    z: `
extends Node

func take_damage(health: int, damage: int, armor: int = 0) -> int:
	if damage <= 0:
		return health
	var hit = max(damage - armor, 1)
	return max(health - hit, 0)`,
    t: [
      D('Zırh hasarı azaltıyor', 'take_damage(100, 30, 12)', '82'),
      D('Kalın zırh bile 1 can kaybettiriyor', 'take_damage(100, 30, 500)', '99'),
      D('Hasar zırha eşitse 1 can gidiyor', 'take_damage(50, 8, 8)', '49'),
      D('0 hasar can götürmüyor', 'take_damage(100, 0, 5)', '100'),
      D('Can yine eksiye düşmüyor', 'take_damage(10, 90, 20)', '0'),
    ],
    oyun: "Pokémon'da savunması ne kadar yüksek olursa olsun vurulan canavar en az 1 can kaybeder. Yoksa iki güçlü canavarın dövüşü hiç bitmezdi.",
  });

  /* ================= KARAR VE DÖNGÜ ================= */
  ZOR('kosul', {
    ad: 'Ölen bir harf düşer',
    g: `[[final_grade(score, deaths)]] fonksiyonunu ekle. Bölüm sonundaki asıl harfi o versin. Puan 0 ile 100 arasında gelir.

- 3 ya da daha çok ölen oyuncu, puanının hak ettiğinden **bir harf düşük** alsın: A yerine B, B yerine C, C yerine F.
- Hiç ölmeyen ve puanı en az 90 olan "S" alsın.
- Öbür herkes [[grade]] ne veriyorsa onu alsın.`,
    i: [
      '[[grade]] fonksiyonu elinde hazır. Harfleri baştan yazmak yerine onu çağır.',
      'Bir harf düşürmek için [[grade]] fonksiyonuna başka bir puan verebilirsin.',
      'Harflerin sınırları 90, 70 ve 50. Aralarında kaç puan var?',
    ],
    z: `
extends Node

func grade(score: int) -> String:
	if score >= 90:
		return "A"
	elif score >= 70:
		return "B"
	elif score >= 50:
		return "C"
	else:
		return "F"

func final_grade(score: int, deaths: int) -> String:
	if deaths == 0 and score >= 90:
		return "S"
	if deaths >= 3:
		return grade(score - 20)
	return grade(score)

func can_attack(distance: float, reach: float, bullet: int) -> bool:
	return distance <= reach and bullet > 0`,
    t: [
      D('Hiç ölmeden 90', 'final_grade(90, 0)', '"S"'),
      D('Hiç ölmeden 89', 'final_grade(89, 0)', '"B"'),
      D('Bir kez ölen S alamıyor', 'final_grade(100, 1)', '"A"'),
      D(
        '3 kez ölen bir harf düşüyor',
        '[final_grade(100, 3), final_grade(90, 3), final_grade(89, 5), final_grade(70, 3), final_grade(69, 3), final_grade(50, 9), final_grade(20, 3)]',
        '["B", "B", "C", "C", "F", "F", "F"]',
      ),
      D('2 kez ölen harf kaybetmiyor', 'final_grade(75, 2)', '"B"'),
    ],
    oyun: 'Devil May Cry bölüm sonunda S, A, B, C diye harf verir. Ölmek harfi düşürdüğü için oyuncular aynı bölümü temiz oynamak için geri döner.',
  });

  ZOR('dongu', {
    ad: 'Piramit',
    g: `Bölüm editörün için bir piramit çizici yaz. [[pyramid(n)]] n katlı bir piramidi satır satır liste olarak versin. Taş [[#]], boşluk nokta.

[[pyramid(3)]] şunu versin:

- [["..#.."]]
- [[".###."]]
- [["#####"]]

Bütün satırlar aynı uzunlukta olsun. [[pyramid(0)]] boş liste versin.`,
    i: [
      'Kâğıda 4 katlı bir piramit çiz. Her satırda kaç nokta, kaç taş var?',
      'Yukarıdan aşağı inerken nokta bir azalıyor, taş iki artıyor. İkisini de satırın numarasından bulabilirsin.',
      'Bir döngü satırları gezer. Onun içindeki döngüler o satıra harf ekler.',
    ],
    z: `
extends Node

func total(n: int) -> int:
	var result = 0
	for i in range(1, n + 1):
		result += i
	return result

func squares(n: int) -> Array:
	var list = []
	for i in range(1, n + 1):
		list.append(i * i)
	return list

func pyramid(n: int) -> Array:
	var rows = []
	for i in range(n):
		var dots = ""
		for k in range(n - 1 - i):
			dots += "."
		var stones = ""
		for k in range(2 * i + 1):
			stones += "#"
		rows.append(dots + stones + dots)
	return rows`,
    t: [
      D('3 katlı piramit', 'pyramid(3)', '["..#..", ".###.", "#####"]'),
      D('1 katlı piramit tek taş', 'pyramid(1)', '["#"]'),
      D('5 katlı piramit', 'pyramid(5)', '["....#....", "...###...", "..#####..", ".#######.", "#########"]'),
      D('0 kat boş liste', 'pyramid(0)', '[]'),
    ],
    oyun: "Super Mario Bros.'taki taş merdivenler hep aynı kurala uyar. Spelunky gibi oyunlar böyle küçük kurallarla sayısız bölüm üretir.",
  });

  ZOR('while', {
    ad: 'İyileşen boss',
    g: `Bu boss her vuruştan sonra [[heal]] kadar can kazanıyor. [[boss_hits(health, damage, heal)]] kaç vuruşta öleceğini söylesin.

- Canı 0'a ya da altına düşen boss ölür, bir daha iyileşmez.
- Boss hiç ölmeyecekse **-1** versin. Oyun donmasın.
- Can baştan 0 ise 0 versin.

Örnek: 100 can, 30 hasar, 10 iyileşme 5 vuruş eder.`,
    i: [
      'Örneği kâğıtta oyna: 100, vuruştan sonra 70, iyileşince 80. Devam et.',
      'Döngü ne zaman hiç bitmez? Vuruşun götürdüğü ile iyileşmenin getirdiğini karşılaştır.',
      'İyileşme çok olsa bile tek vuruşta ölen bir boss var. -1 vermeden önce ona da bak.',
    ],
    z: `
extends Node

func hits_needed(health: int, damage: int) -> int:
	var strike = 0
	while health > 0:
		health -= damage
		strike += 1
	return strike

func boss_hits(health: int, damage: int, heal: int) -> int:
	if health > damage and heal >= damage:
		return -1
	var strike = 0
	while health > 0:
		health -= damage
		strike += 1
		if health > 0:
			health += heal
	return strike

func xp_level(xp: int) -> int:
	var level = 1
	var required = 100
	while xp >= required:
		xp -= required
		level += 1
		required *= 2
	return level`,
    t: [
      D('100 can, 30 hasar, 10 iyileşme', 'boss_hits(100, 30, 10)', '5'),
      D('İyileşmeyen boss eskisi gibi', 'boss_hits(100, 30, 0)', '4'),
      D('Çok iyileşen boss hiç ölmüyor', 'boss_hits(100, 30, 40)', '-1'),
      D('Vurduğun kadar iyileşen de ölmüyor', 'boss_hits(100, 30, 30)', '-1'),
      D('Tek vuruşta ölen iyileşemiyor', 'boss_hits(30, 30, 99)', '1'),
      D('Canı 0 olan boss', 'boss_hits(0, 5, 50)', '0'),
      D('Son vuruş tam yetiyor', 'boss_hits(50, 30, 10)', '2'),
    ],
    oyun: "World of Warcraft'ta bazı boss'lar iyileşir. Takımın hasarı iyileşmeden azsa dövüş hiç bitmez, tasarımcı bu sayıyı önceden hesaplar.",
  });

  ZOR('intfloat', {
    ad: 'Yalan söylemeyen can barı',
    g: `Can barı [[size]] kareden oluşuyor. [[filled(health, max_health, size)]] kaç karenin dolu olacağını versin, tam sayı olarak.

- Bar can oranı kadar dolsun, yarım kalan kare **boş** görünsün. 100 canın 55'i, 10 karede 5 dolu kare.
- Canı 0'dan büyük olan oyuncunun **en az 1** karesi dolu olsun. Yoksa oyuncu öldüğünü sanır.
- Can 0 ise bar boş olsun.`,
    i: [
      'İki tam sayıyı bölünce ne oluyordu? Bu sefer o tuzak bazen işine yarar, bazen yaramaz.',
      'Önce bölersen sonuç hemen 0 olabilir. Çarpmayı ve bölmeyi hangi sırayla yapmalısın?',
      'En az 1 kare kuralı 0 canı da 1 yapmasın.',
    ],
    z: `
extends Node

func average(a: int, b: int) -> float:
	return (a + b) / 2.0

func percent(value: int, total: int) -> float:
	return float(value) / total * 100.0

func filled(health: int, max_health: int, size: int) -> int:
	if health <= 0:
		return 0
	return max(health * size / max_health, 1)`,
    t: [
      D('Yarım can, yarım bar', 'filled(50, 100, 10)', '5'),
      D('Yarım kalan kare boş', 'filled(55, 100, 10)', '5'),
      D('99 can tam dolu görünmüyor', 'filled(99, 100, 10)', '9'),
      D('Tam can', 'filled(100, 100, 10)', '10'),
      D('3 can bile 1 kare', 'filled(3, 100, 10)', '1'),
      D('Ölünce bar boş', 'filled(0, 100, 10)', '0'),
      D('Üçte iki', 'filled(2, 3, 6)', '4'),
    ],
    oyun: "Assassin's Creed'de barın son dilimi göründüğünden daha çok can taşır. Oyuncu kıl payı kurtulduğunu hisseder.",
  });

  ZOR('metin', {
    ad: 'Bölüm süresi',
    g: `[[time_text(seconds)]] saniyeyi saate çevirsin.

- 65 saniye [["01:05"]], 9 saniye [["00:09"]] olsun. Dakika ve saniye hep iki basamak.
- Bir saati geçince başa saat gelsin, tek basamak kalabilsin: 3725 saniye [["1:02:05"]].

[[%02d]] sayıyı iki basamak yazar, başına gerekirse 0 koyar.`,
    i: [
      '[[%]] işareti sayılarda bölümden kalanı verir. 65 saniyeden dakikaları ayırınca ne kalıyor?',
      'Bir saatin 3600 saniye olduğunu düşün. Saati ayırdıktan sonra kalan saniyeyle dakikayı bul.',
      '3725 saniye 62 dakika eder. Ama ekranda 62 yazmamalı.',
    ],
    z: `
extends Node

func tag(name_text: String, level: int) -> String:
	return name_text + " (Sv. " + str(level) + ")"

func health_text(health: int, max_value: int) -> String:
	return "Can: %d/%d" % [health, max_value]

func time_text(seconds: int) -> String:
	var hours = seconds / 3600
	var minutes = seconds % 3600 / 60
	var rest = seconds % 60
	if hours > 0:
		return "%d:%02d:%02d" % [hours, minutes, rest]
	return "%02d:%02d" % [minutes, rest]`,
    t: [
      D('65 saniye', 'time_text(65)', '"01:05"'),
      D('9 saniye', 'time_text(9)', '"00:09"'),
      D('0 saniye', 'time_text(0)', '"00:00"'),
      D('Bir saate 1 saniye kala', 'time_text(3599)', '"59:59"'),
      D('Tam bir saat', 'time_text(3600)', '"1:00:00"'),
      D('3725 saniye', 'time_text(3725)', '"1:02:05"'),
      D('12 saat', 'time_text(43200 + 61)', '"12:01:01"'),
    ],
    oyun: 'Hız koşusu yapan oyuncular ekrandaki süreye bakıp rota değiştirir. Süre 1:2:5 diye yazılsaydı bir bakışta okunmazdı.',
  });

  ZOR('match', {
    ad: 'Aynı anda iki tuş',
    g: `Oyuncu artık aynı anda birkaç tuşa basabiliyor. [[move(keys)]] basılan tuşların listesini alıp tek bir yön versin.

- [["up"]] ve [["right"]] birlikte basılınca karakter çapraz gitsin ama **düz giderken olduğundan hızlı gitmesin**. Sonucun uzunluğu en çok 1 olsun.
- [["left"]] ve [["right"]] birlikte basılırsa birbirini götürsün.
- Bilinmeyen tuşlar bir şey değiştirmesin. Liste boşsa [[Vector2.ZERO]] versin.`,
    i: [
      '[[direction_vector]] fonksiyonu elinde. Her tuş için onu çağırabilirsin.',
      "Vector2'ler toplanır. Yukarı ile sağı toplayınca ne çıkıyor?",
      "Çapraz toplamın uzunluğu 1'den büyük. Boyu 1'e indiren hazır bir fonksiyon var, adı normal kelimesinden geliyor.",
    ],
    z: `
extends Node

func direction_vector(key: String) -> Vector2:
	match key:
		"left":
			return Vector2.LEFT
		"right":
			return Vector2.RIGHT
		"up":
			return Vector2.UP
		"down":
			return Vector2.DOWN
		_:
			return Vector2.ZERO

func move(keys: Array) -> Vector2:
	var sum = Vector2.ZERO
	for key in keys:
		sum += direction_vector(key)
	return sum.normalized()

func dice_result(number: int) -> String:
	match number:
		1:
			return "kritik ıska"
		6:
			return "kritik vuruş"
		_:
			return "normal"`,
    t: [
      D('Tek tuş eskisi gibi', 'move(["left"])', 'Vector2(-1, 0)'),
      D('Çapraz gidiyor', 'var v = move(["up", "right"])\nreturn v.x > 0 and v.y < 0', 'true'),
      D('Çapraz daha hızlı değil', 'return is_equal_approx(move(["up", "right"]).length(), 1.0)', 'true'),
      D('Karşılıklı tuşlar birbirini götürüyor', 'move(["left", "right"])', 'Vector2.ZERO'),
      D('Üç tuş: sol, sağ, yukarı', 'move(["left", "up", "right"])', 'Vector2(0, -1)'),
      D('Bilinmeyen tuş etkisiz', 'move(["jump", "down"])', 'Vector2(0, 1)'),
      D('Tuş yoksa duruyor', 'move([])', 'Vector2.ZERO'),
    ],
    oyun: 'İlk GoldenEye oyununda çapraz koşmak düz koşmaktan hızlıydı. Hız koşucuları bölümleri yan yan koşarak bitirirdi.',
  });

  /* ================= VERİ VE MERMİ ================= */
  ZOR('dizi', {
    ad: 'En iyi seri',
    g: `Oyuncunun her turda kazandığı puan bir listede. Bazı turlarda puan kaybediyor, onlar eksi.

[[best_run(list)]] **art arda** gelen turlardan en çok kazandıranı bulsun ve toplamını versin.

- [[[-2, 3, -1, 4, -5]]] için 6: üçüncü tur eksi ama 3, -1, 4 birlikte 6 eder.
- En az bir tur seçilsin. Hepsi eksiyse en az kaybettiren tur kazanır.
- Liste boş gelmez.`,
    i: [
      'Bütün serileri tek tek denemek de olur. Bir döngü serinin başını, içindeki döngü sonunu seçer.',
      'Daha kısa bir yol da var: baştan sona giderken o ana kadarki seriyi sürdürmek mi iyi, yeni seri başlatmak mı?',
      'En iyi toplamı 0 ile başlatırsan hepsi eksi olan listede ne çıkar? [[largest]] nasıl başlıyordu?',
    ],
    z: `
extends Node

func largest(list: Array) -> int:
	var best = list[0]
	for x in list:
		if x > best:
			best = x
	return best

func total_damage(strikes: Array) -> int:
	var t = 0
	for v in strikes:
		t += v
	return t

func best_run(list: Array) -> int:
	var best = list[0]
	for start in range(list.size()):
		var sum = 0
		for i in range(start, list.size()):
			sum += list[i]
			if sum > best:
				best = sum
	return best`,
    t: [
      D('Aradaki küçük kayıp seriyi bozmuyor', 'best_run([-2, 3, -1, 4, -5])', '6'),
      D('Büyük kayıp seriyi bölüyor', 'best_run([5, -20, 6, 1])', '7'),
      D('Hepsi artı', 'best_run([1, 2, 3])', '6'),
      D('Hepsi eksi', 'best_run([-8, -3, -5])', '-3'),
      D('Tek tur', 'best_run([4])', '4'),
      D('En iyi seri başta', 'best_run([7, 2, -1, -4, 3])', '9'),
      D('Eski listeye dokunmuyor', 'var l = [2, -1, 5]\nbest_run(l)\nreturn l', '[2, -1, 5]'),
    ],
    oyun: "Guitar Hero'da ekranda en uzun serin yazar. Oyuncu şarkıyı bitirse bile o sayıyı büyütmek için bir daha çalar.",
  });

  ZOR('sozluk', {
    ad: 'Demirci',
    g: `Oyuncu demirciye malzeme verip eşya yaptırıyor. [[craft(env, recipe, name)]] yaz. [[recipe]] tarifte ne kadar malzeme gerektiğini söyleyen bir sözlük, mesela [[{"wood": 2, "iron": 1}]].

- Malzemelerin **hepsi** yetiyorsa harcansın, çantaya [[name]] eklensin ve true dönsün.
- Biri bile eksikse çantada **hiçbir şey değişmesin**, false dönsün.
- Tükenen malzemenin adı çantadan silinsin.`,
    i: [
      'Demirci odunu alıp sonra demirin eksik olduğunu fark ederse oyuncunun odunu gider.',
      'İşi ikiye böl. İlk gezişte sadece bak, ikinci gezişte harca.',
      '[[add_item]] ve [[use_item]] elinde hazır. Harcarken [[use_item]] kaç kez çağrılmalı?',
    ],
    z: `
extends Node

func add_item(env: Dictionary, name: String, amount: int) -> Dictionary:
	env[name] = env.get(name, 0) + amount
	return env

func use_item(env: Dictionary, name: String) -> bool:
	if not env.has(name):
		return false
	env[name] -= 1
	if env[name] <= 0:
		env.erase(name)
	return true

func craft(env: Dictionary, recipe: Dictionary, name: String) -> bool:
	for part in recipe:
		if env.get(part, 0) < recipe[part]:
			return false
	for part in recipe:
		for i in range(recipe[part]):
			use_item(env, part)
	add_item(env, name, 1)
	return true`,
    t: [
      D(
        'Malzeme yetince eşya yapılıyor',
        'var e = {"wood": 5, "iron": 3}\nvar r = craft(e, {"wood": 2, "iron": 1}, "sword")\nreturn [r, e]',
        '[true, {"wood": 3, "iron": 2, "sword": 1}]',
      ),
      D(
        'İkinci malzeme eksikse hiçbir şey harcanmıyor',
        'var e = {"wood": 5}\nvar r = craft(e, {"wood": 2, "iron": 1}, "sword")\nreturn [r, e]',
        '[false, {"wood": 5}]',
      ),
      D(
        'Miktar yetmeyince de olmuyor',
        'var e = {"wood": 1, "iron": 1}\nvar r = craft(e, {"wood": 2, "iron": 1}, "sword")\nreturn [r, e]',
        '[false, {"wood": 1, "iron": 1}]',
      ),
      D(
        'Tükenen malzeme siliniyor',
        'var e = {"wood": 2, "iron": 4}\ncraft(e, {"wood": 2, "iron": 1}, "bow")\nreturn e',
        '{"iron": 3, "bow": 1}',
      ),
      D(
        'Aynı eşyadan ikincisi üstüne ekleniyor',
        'var e = {"wood": 4}\ncraft(e, {"wood": 2}, "arrow")\ncraft(e, {"wood": 2}, "arrow")\nreturn e',
        '{"arrow": 2}',
      ),
    ],
    oyun: "Minecraft'ta masaya koyduğun malzeme yetmezse sonuç kutusu boş kalır ve hiçbir şeyin eksilmez.",
  });

  ZOR('filtre', {
    ad: 'Düzenli çanta',
    g: `[[bag_lines(items, order)]] karışık bir çantayı ekrana hazır satırlara çevirsin. Eşyalar şöyle geliyor: [[{"name": "sword", "rarity": "common"}]]

- Aynı adlı eşyalar tek satırda toplansın: [["sword x2"]]. Tek olan da [["bow x1"]] diye yazılsın.
- [[order]] en değerliden başlayan bir liste, mesela [[["legend", "rare", "common"]]]. Satırlar bu sıraya göre dizilsin.
- Aynı değerdekiler ada göre alfabetik gelsin.
- Gelen çanta değişmesin.`,
    i: [
      'Bir satır yazmak için üç şey lazım: ad, adet, değer. Önce aynı adlıları bir araya topla.',
      '[[order.find("rare")]] bir şeyin listedeki sırasını verir. Sıralarken karşılaştırabileceğin bir sayı bu.',
      'Sıralama şartı [[target_order]] ile aynı biçimde. Önce hangi sayıya bakılacak, eşitse neye?',
    ],
    z: `
extends Node

func living_enemies(healths: Array) -> Array:
	return healths.filter(func(c): return c > 0)

func double_value(list: Array) -> Array:
	return list.map(func(x): return x * 2)

func target_order(d: Array) -> Array:
	var s = d.duplicate()
	s.sort_custom(func(a, b):
		if a["health"] != b["health"]:
			return a["health"] < b["health"]
		return a["distance"] < b["distance"])
	return s.map(func(e): return e["name"])

func apply(value: int, effects: Array) -> int:
	for effect in effects:
		value = effect.call(value)
	return value

func bag_lines(items: Array, order: Array) -> Array:
	var count = {}
	var rarity = {}
	for item in items:
		var name = item["name"]
		count[name] = count.get(name, 0) + 1
		rarity[name] = item["rarity"]
	var names = count.keys()
	names.sort_custom(func(a, b):
		var x = order.find(rarity[a])
		var y = order.find(rarity[b])
		if x != y:
			return x < y
		return a < b)
	return names.map(func(n): return "%s x%d" % [n, count[n]])`,
    t: (() => {
      const C =
        'var o = ["legend", "rare", "common"]\nvar c = [{"name": "sword", "rarity": "common"}, {"name": "ring", "rarity": "legend"}, {"name": "sword", "rarity": "common"}, {"name": "bow", "rarity": "common"}, {"name": "cape", "rarity": "rare"}]\n';
      return [
        D(
          'Toplanıyor ve değerine göre diziliyor',
          C + 'return bag_lines(c, o)',
          '["ring x1", "cape x1", "bow x1", "sword x2"]',
        ),
        D(
          'Sıra order listesinden geliyor',
          C + 'o.reverse()\nreturn bag_lines(c, o)',
          '["bow x1", "sword x2", "cape x1", "ring x1"]',
        ),
        D(
          'Aynı değerde alfabetik',
          'return bag_lines([{"name": "b", "rarity": "rare"}, {"name": "c", "rarity": "rare"}, {"name": "a", "rarity": "rare"}], ["rare"])',
          '["a x1", "b x1", "c x1"]',
        ),
        D(
          'Gelen çanta değişmiyor',
          C + 'bag_lines(c, o)\nreturn c.map(func(e): return e["name"])',
          '["sword", "ring", "sword", "bow", "cape"]',
        ),
        D('Boş çanta', 'bag_lines([], ["rare"])', '[]'),
      ];
    })(),
    oyun: 'Birçok rol yapma oyununda çantanın bir düzenle düğmesi var. Basınca değerli eşyalar öne gelir, aynı olanlar tek satırda toplanır. Arkada böyle bir sıralama çalışır.',
  });

  ZOR('sayma', {
    ad: 'En çok konuşulanlar',
    g: `Sohbette en çok geçen kelimeleri listele. [[top_words(text, n)]] en çok geçen **n** kelimeyi çoktan aza sırayla versin.

- Büyük küçük harf fark etmesin: [["Boss boss BOSS"]] aynı kelime, listede [["boss"]] diye görünsün.
- Sayıları eşit olanlar alfabetik gelsin.
- Metinde n taneden az kelime varsa olanların hepsi gelsin.`,
    i: [
      'Sayma işini [[count_words]] zaten yapıyor. Ona vermeden önce metne ne yapmalısın?',
      '[[to_lower()]] yazıyı küçük harfe çevirir. Sonra sözlüğün kelimelerini bir diziye al ve sırala.',
      'Sıralarken iki kurala bak: önce sayı, sayılar eşitse kelimenin kendisi.',
    ],
    z: `
extends Node

func count_words(text: String) -> Dictionary:
	var tally = {}
	for word in text.split(" ", false):
		tally[word] = tally.get(word, 0) + 1
	return tally

func most_common(tally: Dictionary) -> String:
	var best = ""
	var at_most = -1
	for k in tally:
		if tally[k] > at_most:
			at_most = tally[k]
			best = k
	return best

func top_words(text: String, n: int) -> Array:
	var tally = count_words(text.to_lower())
	var words = tally.keys()
	words.sort_custom(func(a, b):
		if tally[a] != tally[b]:
			return tally[a] > tally[b]
		return a < b)
	return words.slice(0, n)`,
    t: [
      D('Çoktan aza ilk 2', 'top_words("bat orc bat slime orc bat", 2)', '["bat", "orc"]'),
      D('Büyük küçük harf aynı', 'top_words("Boss boss BOSS", 5)', '["boss"]'),
      D('Eşitse alfabetik', 'top_words("sword axe bow", 2)', '["axe", "bow"]'),
      D('Az kelime varsa hepsi', 'top_words("gg wp gg", 10)', '["gg", "wp"]'),
      D('Boş metin', 'top_words("", 3)', '[]'),
    ],
    oyun: "Twitch Plays Pokémon'da oyunu sohbet yönetti. Bir ara en çok yazılan komut seçiliyor, karakter ona göre yürüyordu.",
  });

  ZOR('ates', {
    ad: 'Şarjör',
    g: `Silahın şarjörü olsun.

- Şarjörde [[MAGAZINE]] = 6 mermi var. Altıncı mermiden sonra silah **1 saniye** ateş etmesin, sonra şarjör dolsun. Süreyi [[RELOAD_TIME]] sabitinde tut.
- Oyuncu 1 saniye boyunca hiç ateş etmezse şarjör kendiliğinden dolsun.
- Saniyede 4 mermi ve ekranda en fazla 5 mermi kuralları kalsın.`,
    i: [
      'İki yeni bilgi lazım: kaç mermi kaldı ve son atıştan beri ne kadar geçti.',
      'İki kural aslında aynı şeyi söylüyor: son atıştan 1 saniye sonra şarjör dolar.',
      'Sayacı her atışta baştan başlat. Dolum tuş basılıyken de basılı değilken de çalışmalı.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 200.0
const GRAVITY = 1400.0
const JUMP_VELOCITY = -520.0
const BULLET_SPEED = 520.0
const BULLET_LIFETIME = 0.8
const SHOOT_COOLDOWN = 0.25
const MAX_BULLETS = 5
const MAGAZINE = 6
const RELOAD_TIME = 1.0

var facing = 1
var bullets = []
var shot_cooldown_left = 0.0
var ammo = MAGAZINE
var reload_left = 0.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	if direction != 0:
		facing = 1 if direction > 0 else -1
	velocity.x = direction * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()
	if shot_cooldown_left > 0:
		shot_cooldown_left -= delta
	if reload_left > 0:
		reload_left -= delta
		if reload_left <= 0:
			ammo = MAGAZINE
	if Input.is_action_pressed("attack") and shot_cooldown_left <= 0 and ammo > 0 and bullets.size() < MAX_BULLETS:
		bullets.append({"position": position + Vector2(facing * 16, -4), "velocity": Vector2(facing * BULLET_SPEED, 0), "lifetime": BULLET_LIFETIME})
		shot_cooldown_left = SHOOT_COOLDOWN
		ammo -= 1
		reload_left = RELOAD_TIME
	for m in bullets:
		m["position"] += m["velocity"] * delta
		m["lifetime"] -= delta
	for i in range(bullets.size() - 1, -1, -1):
		if bullets[i]["lifetime"] <= 0:
			bullets.remove_at(i)`,
    t: (() => {
      /* plan: [süre, tuşlar] listesi → her merminin çıktığı an */
      const say = (T, plan) => {
        const s = yerde(T),
          g = new Set(),
          an = [];
        let t = 0;
        for (const [d, k] of plan)
          for (let i = 0; i < Math.round(d * 60); i++) {
            s.step(k);
            t++;
            for (const m of s.get('bullets') || [])
              if (!g.has(m)) {
                g.add(m);
                an.push(t / 60);
              }
          }
        return an;
      };
      const A = ['attack'],
        v = x => x.toFixed(2).replace('.', ',');
      return [
        [
          'Altı mermiden sonra 1 saniye susuyor',
          T => {
            const a = say(T, [[4, A]]);
            if (a.length < 7)
              return '4 saniye tuşa basılı tuttum, ' + a.length + ' mermi çıktı. Şarjör dolunca atış sürmeliydi.';
            const f = a[6] - a[5];
            if (a[5] - a[0] > 1.5) return 'İlk altı mermi saniyede 4 tane çıkmadı.';
            return f > 0.95 && f < 1.1
              ? true
              : '6. ile 7. mermi arasında ' + v(f) + ' saniye geçti, 1 saniye olmalıydı.';
          },
        ],
        [
          'Dolan şarjörde yine altı mermi var',
          T => {
            const a = say(T, [[6, A]]);
            if (a.length < 13) return '6 saniyede ' + a.length + ' mermi çıktı. En az 13 olmalıydı.';
            const f = a[12] - a[11];
            return a[11] - a[6] < 1.5 && f > 0.95 && f < 1.1
              ? true
              : 'İkinci şarjörden 6 mermi çıkıp 1 saniye beklemedi.';
          },
        ],
        [
          '1 saniye ateş etmeyince şarjör doluyor',
          T => {
            const a = say(T, [
              [0.6, A],
              [1.2, []],
              [1.45, A],
            ]).filter(x => x > 1.8);
            return a.length === 6
              ? true
              : '3 mermi attım, 1,2 saniye bekledim. Sonra art arda ' + a.length + ' mermi çıktı, 6 olmalıydı.';
          },
        ],
        [
          'Kısa ara vermek şarjörü doldurmuyor',
          T => {
            const a = say(T, [
                [0.6, A],
                [0.5, []],
                [1.3, A],
              ]),
              n = a.filter(x => x < 2.2).length;
            return n === 6
              ? true
              : '3 mermi attım, yarım saniye bekledim, yine bastım. Toplam ' + n + ' mermi çıktı, 6 olmalıydı.';
          },
        ],
      ];
    })(),
    oyun: "Counter-Strike'ta şarjörü boşalan oyuncu birkaç saniye savunmasız kalır. Rakibin mermisini saymak o yüzden işe yarar.",
  });

  ZOR('sinif', {
    ad: 'Çantadan çantaya',
    g: `Oyuncu sandığa eşya aktaracak. [[Inventory]] sınıfına [[move_to(other, name)]] ekle: adı verilen eşyadan **bir tanesini** öbür çantaya taşısın ve true versin.

- Eşya bu çantada yoksa ya da öbürüne sığmıyorsa **iki çanta da değişmesin**, false versin.
- Aynı adda iki eşya varsa sadece biri gitsin.
- Ağırlıklar doğru kalsın, [[total()]] iki çantada da doğru çıksın.`,
    i: [
      '[[add]] sığıp sığmadığını zaten söylüyor. Cevabına bak.',
      'Önce eşyayı bul, sonra öbür çantaya koymayı dene. Kendi çantandan ne zaman silmelisin?',
      'Silince hemen fonksiyondan çık. Yoksa döngü ikinci kılıcı da taşır.',
    ],
    z: `
extends Node

class Inventory:
	var capacity: int
	var items = []

	func _init(k: int):
		capacity = k

	func total() -> int:
		var t = 0
		for e in items:
			t += e["weight"]
		return t

	func add(name: String, weight: int) -> bool:
		if total() + weight > capacity:
			return false
		items.append({"name": name, "weight": weight})
		return true

	func move_to(other, name: String) -> bool:
		for i in range(items.size()):
			if items[i]["name"] == name:
				if not other.add(name, items[i]["weight"]):
					return false
				items.remove_at(i)
				return true
		return false`,
    t: (() => {
      const C =
        'var a = Inventory.new(20)\nvar b = Inventory.new(5)\na.add("sword", 4)\na.add("sword", 4)\na.add("ring", 1)\n';
      return [
        D('Eşya öbür çantaya geçiyor', C + 'return [a.move_to(b, "ring"), a.total(), b.total()]', '[true, 8, 1]'),
        D('İki kılıçtan biri gidiyor', C + 'return [a.move_to(b, "sword"), a.total(), b.total()]', '[true, 5, 4]'),
        D(
          'Sığmayınca iki çanta da aynı',
          C + 'a.move_to(b, "sword")\nreturn [a.move_to(b, "sword"), a.total(), b.total()]',
          '[false, 5, 4]',
        ),
        D('Olmayan eşya taşınmıyor', C + 'return [a.move_to(b, "bow"), a.total(), b.total()]', '[false, 9, 0]'),
        D(
          'Geri de taşınıyor',
          C + 'a.move_to(b, "ring")\nreturn [b.move_to(a, "ring"), a.total(), b.total()]',
          '[true, 9, 0]',
        ),
      ];
    })(),
    oyun: "Diablo II'nin ilk zamanlarında eşya taşırken oluşan hatalar kılıçların kopyalanmasına yol açtı. Kopya eşyalar oyunun pazarını bozdu.",
  });
})(typeof window !== 'undefined' ? window : globalThis);
