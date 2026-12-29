/* first_steps.js — ilk dersler: hazır koda tek dokunuşla karakteri canlandırma, değişkenler ve sinyaller. */
(function (root) {
  'use strict';
  const R = String.raw,
    D = root.DERS;
  /* put: [x, y, yazı]. Kenarlar duvar. */
  const lv = (w, h, put) => {
    const g = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => (y === 0 || y === h - 1 || x === 0 || x === w - 1 ? '#' : '.')),
    );
    for (const [x, y, s] of put)
      [...s].forEach((c, i) => {
        g[y][x + i] = c;
      });
    return g.map(r => r.join(''));
  };
  const DUZ = lv(20, 12, [[2, 10, 'P']]);
  const N = (T, v) => (T.GD ? T.GD.num(v) : root.GD.num(v));
  const tus = {
    uyandir: ['ui_left', 'ui_right'],
    paralar: ['ui_left', 'ui_right'],
    yerde: ['ui_left', 'ui_right', 'jump'],
    firlat: ['ui_left', 'ui_right', 'jump'],
  };
  const YURU = `func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED`;

  D('uyandir', 't', 'Karakteri uyandır', {
    k: R`
**Sabit**, bir sayıya verdiğin isimdir. Oyun çalışırken değeri değişmez. [[const]] ile yazılır.

Bu derste [[SPEED]] adında bir sabit var. Karakterin ne kadar hızlı yürüyeceğini o belirliyor:

~~~
const SPEED = 0.0
~~~

Karakteri yürüten kod hazır ve hızı bu satırdan alıyor. Buradaki sayıyı değiştirince karakterin hızı da değişir.

Öbür satırları şimdilik geç. Onlara sonraki derslerde bakacaksın.`,
    g: "[[SPEED]] değerini [[200]] yap, **Çalıştır**'a bas. Testler geçince karakteri sen yürüteceksin.",
    b: `extends CharacterBody2D

const SPEED = 0.0

${YURU}
	move_and_slide()`,
    z: `extends CharacterBody2D

const SPEED = 200.0

${YURU}
	move_and_slide()`,
    i: [
      'Değiştireceğin tek yer üçüncü satır.',
      '[[0.0]] yazan yere dokun, sil, yerine yeni sayıyı yaz.',
      'Satırın son hali: [[const SPEED = 200.0]]',
    ],
    t: [
      [
        'Sağa basınca karakter yürüyor',
        T => {
          const s = T.sim({ level: DUZ }),
            x = s.body.pos.x;
          s.run(0.5, ['ui_right']);
          const d = s.body.pos.x - x;
          return d > 15
            ? true
            : d < -1
              ? 'Sağa basınca sola gidiyor. SPEED eksi olunca yön ters döner.'
              : d === 0
                ? "Karakter hâlâ yerinde duruyor. SPEED 0'dan büyük olmalı."
                : 'Kıpırdıyor ama çok yavaş. SPEED biraz daha büyük olsun.';
        },
      ],
      [
        'Sola da yürüyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.5, ['ui_right']);
          const x = s.body.pos.x;
          s.run(0.3, ['ui_left']);
          return s.body.pos.x < x - 5 ? true : 'Sola basınca geri dönmüyor.';
        },
      ],
    ],
    ne: 'Tek bir sayıyı değiştirdin, karakter yürümeye başladı.',
    oyun: 'Oyun yaparken bunu çok tekrarlarsın: sayıyı değiştir, çalıştır, dene, bir daha değiştir.',
    q: {
      c: [
        'const SPEED = 200\n\nfunc _ready():\n\tprint(SPEED)\n\tprint(SPEED + 50)',
        ['200\n250', 'SPEED\nSPEED + 50', '200\n20050'],
        '[[print]] ekrana yazar. [[SPEED]] adını gördüğü yere 200 koyar.',
      ],
      h: [
        'const SPEED = 0\n\nfunc _ready():\n\tprint("Hız: ", SPEED)',
        1,
        'const SPEED = 300',
        'Hız: 300',
        'Hızı sabit belirliyor. 0 kaldıkça karakter yerinden oynamaz.',
      ],
      k: [
        'Karakter çok az zıplıyor. [[JUMP_VELOCITY]] değerini 500 yap.',
        'const JUMP_VELOCITY = 50',
        'const JUMP_VELOCITY = 500',
        [['JUMP_VELOCITY', '500']],
      ],
    },
  });

  D('paralar', 't', 'Paralar puan versin', {
    k: R`
**Değişken**, oyunun aklında tuttuğu bir değerdir. Puan, can ve mermi sayısı hep birer değişkendir, çünkü oyun sırasında değişirler.

Bu derste puanı [[score]] tutuyor. [[var score = 0]] satırı onu oluşturur ve başta 0 yapar. Önceki derste kullandığın [[const]] ise hiç değişmeyecek sayılar içindir.

Bir değişkeni artırmak için [[+=]] kullanırsın:

~~~
score += 5    # puanı 5 artır
~~~

Bu satır [[score]] içindeki sayıya 5 ekler. Puan 20 ise 25 olur.

[[#]] işaretinden sonrası nottur, bilgisayar orayı okumaz.`,
    g: 'Her parada [[score]] 10 artsın. [[pass]] yazan satırı sil, yerine kendi satırını yaz. Satır bir tab içeride kalmalı.\n\nSonra üç parayı topla, sol üstte 30 görmelisin.',
    b: `extends CharacterBody2D

const SPEED = 200.0

var score = 0

func coin_collected():
	pass

${YURU}
	move_and_slide()`,
    z: `extends CharacterBody2D

const SPEED = 200.0

var score = 0

func coin_collected():
	score += 10

${YURU}
	move_and_slide()`,
    i: [
      'Sadece [[coin_collected]] fonksiyonunun içine dokunacaksın.',
      'Eline geçen parça 5 artırıyor. Senin 10 artırman lazım.',
      '[[pass]] yerine: [[score += 10]]',
    ],
    t: [
      [
        'Bir para 10 puan',
        T => {
          const s = T.sim({ level: DUZ });
          s.call('coin_collected');
          const p = N(T, s.get('score'));
          return p === 10 ? true : 'Bir paradan sonra puan 10 olmalı, şu an ' + p;
        },
      ],
      [
        'Üç para 30 puan',
        T => {
          const s = T.sim({ level: DUZ });
          for (let i = 0; i < 3; i++) s.call('coin_collected');
          const p = N(T, s.get('score'));
          return p === 30 ? true : 'Üç paradan sonra puan 30 olmalı, şu an ' + p + '. = yerine += yazdığından emin ol.';
        },
      ],
    ],
    ne: 'Bir değişkenin değerini oyun sürerken değiştirdin.',
    oyun: 'Can, mermi, altın ve süre birer değişkendir. Ekranda değişen bir sayı görürsen arkasında bir değişken vardır.',
    q: {
      c: [
        'func _ready():\n\tvar score = 5\n\tscore += 10\n\tscore += 10\n\tprint(score)',
        ['25', '20', '10'],
        '5 ile başladı, iki kez 10 arttı.',
      ],
      h: [
        'var score = 0\n\nfunc coins():\n\tscore = 10\n\nfunc _ready():\n\tcoins()\n\tcoins()\n\tprint(score)',
        4,
        '\tscore += 10',
        '20',
        '[[=]] eskisini silip yerine 10 yazar. [[+=]] üstüne ekler.',
      ],
      k: [
        'Düşman ölünce [[score]] 50 artsın.',
        'var score = 0\n\nfunc enemy_died():\n\tpass',
        'var score = 0\n\nfunc enemy_died():\n\tscore += 50',
        [
          ['enemy_died()\nreturn score', '50', 'Bir düşman 50 puan'],
          ['enemy_died()\nenemy_died()\nreturn score', '100', 'İki düşman 100 puan'],
        ],
      ],
    },
  });

  D('yerde', 't', 'Yerdeyken zıpla', {
    k: R`
[[if]], altındaki satırları sadece şart doğruysa çalıştırır.

Mesela can 0 olunca oyun bitsin istiyorsun. Kod önce cana bakar, sonra karar verir:

~~~
if health == 0:
    print("oyun bitti")
~~~

Burada üç şeye dikkat et:

- [[==]] iki değerin eşit olup olmadığını sorar.
- [[if]] satırı [[:]] ile biter.
- Şarta bağlı satır **bir tab daha içeride** durur. Godot hangi satırın şarta bağlı olduğunu bu boşluktan anlar.

Karakterin yerde olup olmadığını [[is_on_floor()]] söyler. Yere basıyorsa sonuç doğrudur.`,
    g: 'Karakter sadece yerdeyken zıplasın. [[velocity.y = -560]] satırı yeni bir [[if]] satırının içine girecek.\n\nTab için editörün üstündeki **⇥** tuşunu kullan.',
    b: `extends CharacterBody2D

const SPEED = 200.0

${YURU}
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		velocity.y = -560
	move_and_slide()`,
    z: `extends CharacterBody2D

const SPEED = 200.0

${YURU}
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -560
	move_and_slide()`,
    i: [
      'Zıplama satırının hemen üstüne yeni bir satır aç: [[if is_on_floor():]]',
      'Yeni [[if]] iki tab içeride, zıplama satırı üç tab içeride olmalı.',
      'Sıra şöyle: tuşa basıldı mı, yerde mi, o zaman [[velocity.y = -560]].',
    ],
    t: [
      [
        'Yerdeyken zıplıyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.3, []);
          const y = s.body.pos.y;
          let m = y;
          s.run(0.4, ['jump'], q => {
            m = Math.min(m, q.body.pos.y);
          });
          return y - m > 60 ? true : "Zıpla'ya basınca karakter yükselmedi.";
        },
      ],
      [
        'Havadayken bir daha zıplamıyor',
        T => {
          const c = T.sim({ level: lv(20, 20, [[2, 18, 'P']]) });
          c.run(0.3, []);
          c.run(0.25, ['jump']);
          c.step([]);
          const h = c.body.vel.y;
          c.step(['jump']);
          return c.body.vel.y >= h - 1 ? true : 'Havadayken de zıplıyor. Tuşa basılınca önce is_on_floor() sorulmalı.';
        },
      ],
    ],
    ne: 'Zıplamayı bir şarta bağladın.',
    oyun: 'Anahtarın varsa kapı açılır, manan yetiyorsa büyü çalışır. Oyunlardaki bu kurallar hep [[if]] ile yazılır.',
    q: {
      c: [
        'func _ready():\n\tvar health = 3\n\tif health == 0:\n\t\tprint("finished")\n\tprint("devam")',
        ['devam', 'finished\ndevam', 'finished'],
        'can 3 olduğu için şart tutmadı, içerideki satır atlandı. Son satır dışarıda, o hep çalışır.',
      ],
      h: [
        'func _ready():\n\tvar key = 1\n\tif key == 0:\n\t\tprint("kapı açıldı")',
        3,
        '\tif key == 1:',
        'kapı açıldı',
        'Kapı anahtar varken açılmalı. Şart tersini soruyordu.',
      ],
      k: [
        'Ateş edince [[bullet]] 1 azalsın, ama sadece [[bullet > 0]] ise.',
        'var bullet = 1\n\nfunc fire():\n\tbullet -= 1',
        'var bullet = 1\n\nfunc fire():\n\tif bullet > 0:\n\t\tbullet -= 1',
        [
          ['fire()\nreturn bullet', '0', 'İlk atış mermiyi 0 yapar'],
          ['fire()\nfire()\nfire()\nreturn bullet', '0', 'Mermi eksiye düşmez'],
        ],
      ],
    },
  });

  D('firlat', 't', 'Para seni fırlatsın', {
    k: R`
**Fonksiyon**, adı olan bir iştir. Adını parantezle yazınca o iş yapılır. Buna fonksiyonu **çağırmak** denir.

Bu script'te [[jump(power)]] adında hazır bir fonksiyon var, karakteri zıplatıyor. Ne kadar güçlü zıplatacağını parantezin içine yazıyorsun:

~~~
jump(300)    # az zıpla
jump(900)    # çok zıpla
~~~

Parantezdeki sayı fonksiyona [[power]] adıyla gider. İlk satırda [[power]] 300, ikincisinde 900 olur. Fonksiyon aynı, sadece sayı farklı.`,
    g: 'Karakter para alınca havaya fırlasın: [[coin_collected]] içinden [[jump]] fonksiyonunu [[700]] gücüyle çağır.\n\nYukarıdaki platforma yalnız zıplayarak çıkamazsın, parayı kullan.',
    b: `extends CharacterBody2D

const SPEED = 200.0

func jump(power):
	velocity.y = -power

func coin_collected():
	pass

${YURU}
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			jump(560)
	move_and_slide()`,
    z: `extends CharacterBody2D

const SPEED = 200.0

func jump(power):
	velocity.y = -power

func coin_collected():
	jump(700)

${YURU}
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			jump(560)
	move_and_slide()`,
    i: [
      'Kodun sonuna doğru [[jump(560)]] yazan bir satır var. Senin yazacağın da ona benziyor.',
      '[[pass]] satırını silip yerine fonksiyonun adını, parantezin içine de gücü yaz.',
      '[[coin_collected]] içi: [[jump(700)]]',
    ],
    t: [
      [
        'Para alınca karakter 700 güçle fırlıyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.2, []);
          s.call('coin_collected');
          const v = s.body.vel.y;
          return Math.abs(v + 700) < 1 ? true : 'Para alınca velocity.y -700 olmalı, şu an ' + v.toFixed(0);
        },
      ],
      [
        'Normal zıplama bozulmadı',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.3, []);
          const y = s.body.pos.y;
          let m = y;
          s.run(0.5, ['jump'], q => {
            m = Math.min(m, q.body.pos.y);
          });
          return y - m > 60 && y - m < 130 ? true : 'Zıpla tuşu eskisi gibi çalışmalı.';
        },
      ],
    ],
    ne: 'Hazır bir fonksiyonu başka bir yerden, kendi sayınla çağırdın.',
    oyun: 'Trambolin de patlama da aynı [[jump]] fonksiyonunu çağırabilir. Sadece güç değişir.',
    q: {
      c: [
        'func greeting(name):\n\tprint("Selam ", name)\n\nfunc _ready():\n\tgreeting("Orc")\n\tgreeting("Elf")',
        ['Selam Orc\nSelam Elf', 'Selam name\nSelam name', 'Selam Orc'],
        'Fonksiyon iki kez çağrıldı, her seferinde parantezdeki metin [[name]] yerine geçti.',
      ],
      h: [
        'var health = 10\n\nfunc hit(power):\n\thealth -= 1\n\nfunc _ready():\n\thit(4)\n\tprint(health)',
        4,
        '\thealth -= power',
        '6',
        'Fonksiyon kendisine verilen gücü hiç kullanmıyordu.',
      ],
      k: [
        'Görev bitince [[add_score]] fonksiyonunu 50 ile çağır.',
        'var score = 0\n\nfunc add_score(n):\n\tscore += n\n\nfunc quest_finished():\n\tpass',
        'var score = 0\n\nfunc add_score(n):\n\tscore += n\n\nfunc quest_finished():\n\tadd_score(50)',
        [['quest_finished()\nreturn score', '50', 'Görev 50 puan verir']],
      ],
    },
  });

  D('kutu', 't', 'Değişkenler: değeri değişen isim', {
    k: R`
[[var]] yeni bir değişken oluşturur. Adını sen seçersin, ilk değerini [[=]] ile verirsin.

Oyuncu önce hasar alsın, sonra biraz iyileşsin:

~~~
var health = 100
health -= 30           # 70
health = health + 5    # 75
print(health)
~~~

[[=]] önce sağ tarafı hesaplar, sonucu soldaki değişkene koyar. Üçüncü satırda [[health + 5]] 75 eder, [[health]] de 75 olur. [[-=]] ve [[+=]] aynı işi daha kısa yazar.

Hiç değişmeyecek değerler için [[const]] kullan. Adını büyük harfle yaz ki sabit olduğu belli olsun.

Fonksiyonun içinde açtığın değişken, fonksiyon bitince silinir. Kalmasını istiyorsan onu script'in üst kısmında aç.`,
    g: 'Oyuncunun 50 altını var. İki işi sırayla yap, her birinden sonra altını yazdır:\n\n- İksir al: altın [[POTION]] kadar azalsın.\n- Sandık bul: altın 15 artsın.\n\nEkranda önce 20, sonra 35 yazmalı.',
    b: `const POTION = 30

func _ready():
	var gold = 50
	# iksir al
	print(gold)
	# sandık bul
	print(gold)`,
    z: `const POTION = 30

func _ready():
	var gold = 50
	gold -= POTION
	print(gold)
	gold += 15
	print(gold)`,
    i: [
      'Yazman gereken iki satır var, ikisi de not satırlarının yerine geliyor.',
      'Azaltmak için [[-=]], artırmak için [[+=]].',
      '[[gold -= POTION]] ve [[gold += 15]]',
    ],
    t: [
      { out: ['20', '35'], label: 'Önce 20, sonra 35 yazıyor' },
      [
        'İksir zamlanınca da doğru hesaplıyor',
        T => {
          const y = T.src.replace(/(const\s+POTION\b[^=\n]*=\s*)\d+/, '$15');
          if (y === T.src) return 'const POTION = 30 satırı yerinde dursun.';
          const r = root.GDEngine.runFree(y);
          return r.err
            ? r.err
            : r.out.join() === '45,60'
              ? true
              : 'İksir 5 altın olsaydı önce 45, sonra 60 yazmalıydı, ' +
                (r.out.join(' ve ') || 'hiçbir şey') +
                ' yazdı. Sayıyı elle yazma, gold değişkenini değiştir.';
        },
      ],
    ],
    ne: 'Değişken açtın, değerini iki kez değiştirdin ve her seferinde baktın.',
    oyun: 'Dükkânda da can çubuğunda da sıra aynıdır: önce değişken değişir, sonra yeni değer ekrana gelir.',
    q: {
      c: [
        'func _ready():\n\tvar a = 3\n\tvar b = a\n\ta += 1\n\tprint(a, " ", b)',
        ['4 3', '4 4', '3 3'],
        'b o anki değeri kopyaladı. a sonradan değişince b yerinde kaldı.',
      ],
      h: [
        'const MAX = 100\n\nfunc _ready():\n\tvar health = 40\n\thealth + 25\n\tprint(health, "/", MAX)',
        5,
        '\thealth += 25',
        '65/100',
        '[[health + 25]] hesaplar ama sonucu hiçbir yere koymaz.',
      ],
      k: [
        '[[speed_boots()]]: [[speed]] iki katına çıksın.',
        'var speed = 100\n\nfunc speed_boots():\n\tpass',
        'var speed = 100\n\nfunc speed_boots():\n\tspeed = speed * 2',
        [
          ['speed_boots()\nreturn speed', '200', 'Bir çizme: 200'],
          ['speed_boots()\nspeed_boots()\nreturn speed', '400', 'İki çizme: 400'],
        ],
      ],
    },
  });

  D('sinyal', 'm', "Signal'ler: haber veren kod", {
    k: R`
**Signal**, bir şey olduğunda gönderilen haberdir. Haberi duymak isteyen fonksiyonlar signal'e bağlanır, haber gelince de çalışırlar.

Can çubuğunu düşün. Oyuncu hasar alınca da iksir içince de çubuk değişmeli. Karakter her can değişiminde bir haber gönderirse çubuk bunu duyar ve kendini yeniler. Karakterin kodunda çubukla ilgili tek satır olmaz.

~~~
signal health_changed(new_health)

func _ready():
    health_changed.connect(draw_bar)

func draw_bar(c):
    print("çubuk: ", c)

func get_hit():
    health_changed.emit(70)    # çubuk: 70
~~~

Burada üç adım var:

- [[signal health_changed(new_health)]] haberi tanımlar. Parantezdeki değer haberle birlikte gidecek.
- [[health_changed.connect(draw_bar)]] haberi [[draw_bar]] fonksiyonuna bağlar. [[draw_bar]] burada parantezsiz yazılır, çünkü onu şimdi çalıştırmıyoruz.
- [[health_changed.emit(70)]] haberi gönderir. [[draw_bar]] çalışır ve [[c]] 70 olur.

Bir signal'e birden çok fonksiyon bağlayabilirsin. Sesi eklemek istediğinde karakterin koduna dokunman gerekmez.`,
    g: `Can çubuğu ve "öldü" yazısı senin signal'lerini dinliyor.

- [[take_damage(amount)]]: can zaten 0 ise hiçbir şey yapma. Değilse canı azalt, 0'ın altına indirme, [[health_changed]]'i yeni canla yay. Can 0'a indiyse [[died]]'i da yay.
- [[heal(amount)]]: canı artır, [[MAX_HEALTH]]'i geçirme, [[health_changed]]'i yay.`,
    b: `signal health_changed(new_health)
signal died

const MAX_HEALTH = 100
var health = MAX_HEALTH

func take_damage(amount: int) -> void:
	health -= amount

func heal(amount: int) -> void:
	health += amount`,
    z: `signal health_changed(new_health)
signal died

const MAX_HEALTH = 100
var health = MAX_HEALTH

func take_damage(amount: int) -> void:
	if health == 0:
		return
	health = max(health - amount, 0)
	health_changed.emit(health)
	if health == 0:
		died.emit()

func heal(amount: int) -> void:
	health = min(health + amount, MAX_HEALTH)
	health_changed.emit(health)`,
    i: [
      'Ölüyü baştan ele: [[if health == 0:]] altında tek başına [[return]]. Fonksiyon orada biter.',
      'Alt sınır için [[max(..., 0)]], üst sınır için [[min(..., MAX_HEALTH)]]. Fonksiyonlar dersinden hatırla.',
      'Sıra: canı değiştir → [[health_changed.emit(health)]] → can 0 ise [[died.emit()]].',
    ],
    t: [
      [
        'var log_entries = []\nhealth_changed.connect(func(c): log_entries.append(c))\ntake_damage(30)\ntake_damage(30)\nreturn log_entries',
        '[70, 40]',
        'Her vuruşta yeni can haber veriliyor: 70, 40',
      ],
      [
        'var log_entries = []\nhealth_changed.connect(func(c): log_entries.append(c))\ntake_damage(130)\nreturn [health, log_entries]',
        '[0, [0]]',
        "Can 0'ın altına inmiyor",
      ],
      [
        'var death = []\ndied.connect(func(): death.append(health))\ntake_damage(60)\ntake_damage(60)\ntake_damage(60)\nreturn death',
        '[0]',
        'died sadece can 0 olunca, bir kez',
      ],
      [
        'var log_entries = []\ntake_damage(50)\nhealth_changed.connect(func(c): log_entries.append(c))\nheal(80)\nreturn [health, log_entries]',
        '[100, [100]]',
        "İyileşme 100'ü geçmiyor ve haber veriliyor",
      ],
    ],
    ne: 'Canı değiştiren ama çubuğu, sesi, ekranı hiç bilmeyen bir can sistemi yazdın.',
    oyun: "Düğmeye basılması, bir alana girilmesi, timer'ın dolması… Godot bunların hepsini sana signal'le haber verir.",
    q: {
      c: [
        'signal rang(times)\n\nfunc bell(n):\n\tprint("zil ", n)\n\nfunc _ready():\n\trang.emit(1)\n\trang.connect(bell)\n\trang.emit(2)',
        ['zil 2', 'zil 1\nzil 2', 'zil 1'],
        'İlk haber yayıldığında dinleyen yoktu. Signal eski haberleri saklamaz.',
      ],
      h: [
        'signal score_changed(p)\nvar score = 0\n\nfunc write(p):\n\tprint(p)\n\nfunc collect():\n\tscore += 10\n\tscore_changed.emit(10)\n\nfunc _ready():\n\tscore_changed.connect(write)\n\tcollect()\n\tcollect()',
        9,
        '\tscore_changed.emit(score)',
        '10\n20',
        'Dinleyenlere toplam puan gitmeli. Hep 10 gönderirsen tabela hiç ilerlemez.',
      ],
      k: [
        "[[open()]] kapıyı açsın ve [[opened]] signal'ini yaysın. Kapı zaten açıksa haber verme.",
        'signal opened\nvar is_open = false\n\nfunc open() -> void:\n\tis_open = true',
        'signal opened\nvar is_open = false\n\nfunc open() -> void:\n\tif is_open:\n\t\treturn\n\tis_open = true\n\topened.emit()',
        [
          [
            'var n = [0]\nopened.connect(func(): n[0] += 1)\nopen()\nreturn [is_open, n[0]]',
            '[true, 1]',
            'Kapı açılınca haber geliyor',
          ],
          [
            'var n = [0]\nopened.connect(func(): n[0] += 1)\nopen()\nopen()\nreturn n[0]',
            '1',
            'Açık kapı ikinci kez haber vermiyor',
          ],
        ],
      ],
    },
  });

  const E = root.EKSORU;
  E('uyandir', {
    c: [
      [
        'const HEALTH = 3\nconst HEART = 20\n\nfunc _ready():\n\tprint(HEALTH * HEART)',
        ['60', '320', 'HEALTH * HEART'],
        '3 kere 20. İsimlerin yerine değerleri konur, sonra hesap yapılır.',
      ],
    ],
    h: [
      [
        'const SPEED = 100\nconst RUN = 100\n\nfunc _ready():\n\tprint("Yürüme ", SPEED)\n\tprint("Koşu ", RUN)',
        2,
        'const RUN = 250',
        'Yürüme 100\nKoşu 250',
        'Koşu yürümeyle aynı hızdaydı. Tuşa bassan da farkı göremezdin.',
      ],
    ],
    k: [
      [
        'Oyuncu tek vuruşta ölüyor. [[MAX_HEALTH]] 100 olsun.',
        'const MAX_HEALTH = 1',
        'const MAX_HEALTH = 100',
        [['MAX_HEALTH', '100']],
      ],
      [
        "Düşman senden hızlı, kaçamıyorsun. [[SPEED]] 200 olarak kalsın, [[ENEMY_SPEED]] 120'ye insin.",
        'const SPEED = 200\nconst ENEMY_SPEED = 320',
        'const SPEED = 200\nconst ENEMY_SPEED = 120',
        [
          ['SPEED', '200'],
          ['ENEMY_SPEED', '120'],
        ],
      ],
    ],
  });
  E('paralar', {
    c: [
      [
        'func _ready():\n\tvar bullet = 10\n\tbullet -= 3\n\tprint(bullet)\n\tprint(bullet)',
        ['7\n7', '7\n4', '10\n7'],
        '[[print]] sadece gösterir, değeri değiştirmez. Azaltan satır bir kez çalıştı.',
      ],
    ],
    h: [
      [
        'var health = 3\n\nfunc spike():\n\thealth += 1\n\nfunc _ready():\n\tspike()\n\tprint(health)',
        4,
        '\thealth -= 1',
        '2',
        'Diken can eklememeli. Eksiltmek için [[-=]] yazılır.',
      ],
    ],
    k: [
      [
        'Oyuncu dikene basınca [[health]] 1 azalsın.',
        'var health = 3\n\nfunc hit_spike():\n\tpass',
        'var health = 3\n\nfunc hit_spike():\n\thealth -= 1',
        [
          ['hit_spike()\nreturn health', '2', 'Bir diken: 2 can'],
          ['hit_spike()\nhit_spike()\nreturn health', '1', 'İki diken: 1 can'],
        ],
      ],
      [
        'Sandık hem 25 altın hem 1 anahtar versin.',
        'var gold = 0\nvar key = 0\n\nfunc open_chest():\n\tgold += 25',
        'var gold = 0\nvar key = 0\n\nfunc open_chest():\n\tgold += 25\n\tkey += 1',
        [
          ['open_chest()\nreturn gold', '25', 'Altın 25'],
          ['open_chest()\nreturn key', '1', 'Anahtar 1'],
        ],
      ],
    ],
  });
  E('yerde', {
    c: [
      [
        'func _ready():\n\tvar gold = 30\n\tif gold > 20:\n\t\tprint("kılıç al")\n\t\tgold -= 20\n\tprint(gold)',
        ['kılıç al\n10', 'kılıç al\n30', '30'],
        "30, 20'den büyük. İçerideki iki satır da çalıştı.",
      ],
    ],
    h: [
      [
        'func _ready():\n\tvar health = 0\n\tif health > 0:\n\t\tprint("oyun bitti")',
        3,
        '\tif health == 0:',
        'oyun bitti',
        'Oyun can bitince biter. Eşit mi diye sormak için iki tane [[=]] yazılır.',
      ],
    ],
    k: [
      [
        "Kapı sadece [[key]] 0'dan büyükse açılsın.",
        'var key = 0\nvar is_open = false\n\nfunc touch_door():\n\tis_open = true',
        'var key = 0\nvar is_open = false\n\nfunc touch_door():\n\tif key > 0:\n\t\tis_open = true',
        [
          ['touch_door()\nreturn is_open', 'false', 'Anahtar yokken kapalı'],
          ['key = 1\ntouch_door()\nreturn is_open', 'true', 'Anahtar varken açık'],
        ],
      ],
      [
        'İksir 10 can versin ama can 100 ya da fazlaysa hiçbir şey yapmasın.',
        'var health = 90\n\nfunc potion():\n\thealth += 10',
        'var health = 90\n\nfunc potion():\n\tif health < 100:\n\t\thealth += 10',
        [
          ['potion()\nreturn health', '100', 'İlk iksir 100 yapar'],
          ['potion()\npotion()\nreturn health', '100', 'İkinci iksir boşa gider'],
        ],
      ],
    ],
  });
  E('firlat', {
    c: [
      [
        'var health = 10\n\nfunc heal(n):\n\thealth += n\n\nfunc _ready():\n\theal(5)\n\theal(1)\n\tprint(health)',
        ['16', '15', '11'],
        'Her çağrı kendi sayısını ekledi: 10 + 5 + 1.',
      ],
    ],
    h: [
      [
        'func explode():\n\tprint("BUM")\n\nfunc _ready():\n\tprint("3, 2, 1")\n\tprint("explode")',
        6,
        '\texplode()',
        '3, 2, 1\nBUM',
        'Tırnak içindeki patla sadece yazı. Fonksiyonu çağırmak için adını ve parantezi yazarsın.',
      ],
    ],
    k: [
      [
        'Bomba patlayınca oyuncuya 3 hasar versin. Hazır [[hit]] fonksiyonunu kullan.',
        'var health = 10\n\nfunc hit(power):\n\thealth -= power\n\nfunc bomb():\n\tpass',
        'var health = 10\n\nfunc hit(power):\n\thealth -= power\n\nfunc bomb():\n\thit(3)',
        [['bomb()\nreturn health', '7', 'Bombadan sonra 7 can']],
      ],
      [
        '[[slow_down(n)]] fonksiyonu [[speed]] değerini kendisine verilen sayı kadar azaltsın.',
        'var speed = 200\n\nfunc slow_down(n):\n\tspeed -= 1',
        'var speed = 200\n\nfunc slow_down(n):\n\tspeed -= n',
        [
          ['slow_down(50)\nreturn speed', '150', '50 yavaşla: 150'],
          ['slow_down(20)\nslow_down(30)\nreturn speed', '150', '20 ve 30 yavaşla: 150'],
        ],
      ],
    ],
  });
  E('kutu', {
    c: [
      [
        'func _ready():\n\tvar sword = 5\n\tvar armor = 2\n\tsword = sword + armor\n\tarmor = 0\n\tprint(sword, " ", armor)',
        ['7 0', '5 0', '7 2'],
        'Toplama yapıldığı anda armor 2 idi. Sonradan 0 olması kilici geri değiştirmez.',
      ],
    ],
    h: [
      [
        'const SPEED = 200\n\nfunc _ready():\n\tvar running = SPEED\n\trunning * 2\n\tprint(running)',
        5,
        '\trunning = running * 2',
        '400',
        'Çarpma yapıldı ama sonuç hiçbir yere konmadı.',
      ],
    ],
    k: [
      [
        '[[swap()]] fonksiyonu [[right]] ile [[left]] elindeki eşyanın yerini değiştirsin. Bir yardımcı değişken lazım olacak.',
        'var right = "sword"\nvar left = "shield"\n\nfunc swap():\n\tright = left\n\tleft = right',
        'var right = "sword"\nvar left = "shield"\n\nfunc swap():\n\tvar temp = right\n\tright = left\n\tleft = temp',
        [
          ['swap()\nreturn right', '"shield"', 'Sağ elde kalkan'],
          ['swap()\nreturn left', '"sword"', 'Sol elde kılıç'],
        ],
      ],
      [
        '[[day_ended()]]: [[day]] 1 artsın, [[gold]] 10 azalsın.',
        'var day = 1\nvar gold = 50\n\nfunc day_ended():\n\tpass',
        'var day = 1\nvar gold = 50\n\nfunc day_ended():\n\tday += 1\n\tgold -= 10',
        [
          ['day_ended()\nreturn day', '2', 'Gün 2'],
          ['day_ended()\nday_ended()\nreturn gold', '30', 'İki günde altın 30'],
        ],
      ],
    ],
  });
  E('sinyal', {
    c: [
      [
        'signal was_hit(power)\nvar health = 10\n\nfunc decrease(n):\n\thealth -= n\n\nfunc _ready():\n\twas_hit.connect(decrease)\n\twas_hit.emit(3)\n\twas_hit.emit(4)\n\tprint(health)',
        ['3', '10', '6'],
        'Her [[emit]] bağlı fonksiyonu çalıştırdı: 10 - 3 - 4.',
      ],
    ],
    h: [
      [
        'signal died\nvar health = 10\n\nfunc write():\n\tprint("+100 puan")\n\nfunc hit():\n\thealth -= 10\n\tif health <= 0:\n\t\tdied.emit()\n\nfunc _ready():\n\tdied.connect(write)\n\thit()\n\thit()',
        9,
        '\tif health == 0:',
        '+100 puan',
        'Ölmüş düşmana bir daha vurunca can -10 oluyor, haber yine yayılıyordu. Ölüm haberi bir kez gitmeli.',
      ],
    ],
    k: [
      [
        "[[fill()]] mermiyi 6 yapsın ve [[ammo_changed]] signal'ini yeni sayıyla yaysın.",
        'signal ammo_changed(n)\nvar bullet = 0\n\nfunc fill() -> void:\n\tbullet = 6',
        'signal ammo_changed(n)\nvar bullet = 0\n\nfunc fill() -> void:\n\tbullet = 6\n\tammo_changed.emit(bullet)',
        [['var k = []\nammo_changed.connect(func(n): k.append(n))\nfill()\nreturn k', '[6]', 'Haber 6 ile geliyor']],
      ],
      [
        "[[_ready]] içinde [[finished]] signal'ine [[count_items]] fonksiyonunu bağla, sonra signal'i iki kez yay.",
        'signal finished\nvar times = 0\n\nfunc count_items():\n\ttimes += 1\n\tprint("tur ", times)\n\nfunc _ready():\n\tpass',
        'signal finished\nvar times = 0\n\nfunc count_items():\n\ttimes += 1\n\tprint("tur ", times)\n\nfunc _ready():\n\tfinished.connect(count_items)\n\tfinished.emit()\n\tfinished.emit()',
        [{ out: ['tur 1', 'tur 2'], label: 'tur 1, sonra tur 2 yazıyor' }],
      ],
    ],
  });

  const by = id => root.LESSONS.find(l => l.id === id);
  const L1 = [
    [2, 7, 'P'],
    [7, 7, 'C'],
    [11, 7, 'C'],
    [15, 7, 'C'],
  ];
  const SEV = {
    uyandir: lv(20, 9, L1),
    paralar: lv(20, 9, [
      [2, 7, 'P'],
      [6, 7, 'C'],
      [9, 7, 'C'],
      [12, 7, 'C'],
    ]),
    yerde: lv(20, 12, [
      [2, 10, 'P'],
      [8, 7, 'C'],
      [12, 8, '###'],
      [13, 6, 'C'],
    ]),
    firlat: lv(24, 12, [
      [2, 10, 'P'],
      [7, 10, 'C'],
      [10, 6, 'C'],
      [11, 5, '====='],
      [14, 4, 'CC'],
    ]),
  };
  for (const id in SEV) {
    const L = by(id);
    L.vis = { kind: 'stage', buttons: tus[id], level: SEV[id] };
    L.ust = true;
  }
  Object.assign(by('uyandir').vis, { ayarSonra: true, ayar: [{ ad: 'SPEED', min: 0, max: 600, adim: 10 }] });
  by('sinyal').vis = { kind: 'signal' };
})(typeof window !== 'undefined' ? window : globalThis);
