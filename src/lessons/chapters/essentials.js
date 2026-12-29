/* essentials.js — her gün yazılan ama ayrıca anlatılmamış temeller: bir kare, tuşlar.
   YENI(id, bölüm, başlık, { b: bilmece { s, kod, o, n, a, parca }, k: defter, g: görev, bas: başlangıç, z: çözüm, i: ipuçları, t: testler, oyun, vis,
     c: [[kod, şıklar (ilki doğru), açıklama, [yanlışların açıklaması]]], h: [[kod, hatalı satır, doğrusu, doğru çıktı, açıklama, ipucu, şu anki çıktı]],
     q: [[görev, başlangıç, çözüm, testler, ipucu]] })   Testlerdeki [ifade, beklenen, etiket] biçimi curriculum.js'teki gibidir. */
(function (root) {
  'use strict';
  const md = root.DERSMD,
    sat = s => md(s).replace(/^<p>|<\/p>$/g, ''),
    bt = s => s.replace(/\[\[(.+?)\]\](?!\])/g, '`$1`');
  const kod = s => {
    s = s.replace(/^\n+|\s+$/g, '') + '\n';
    return /^(extends|class_name|@|##)/.test(s) ? s : 'extends Node\n\n' + s;
  };
  const tst = ([a, eq, label]) => (label || a.includes('\n') ? { run: a, eq, label } : { ex: a, eq });
  function YENI(id, ch, title, o) {
    root.DERS(id, ch, title, { k: o.k, g: o.g, b: o.bas, z: o.z, i: o.i, t: o.t, oyun: o.oyun, sahne: o.sahne });
    const L = root.LESSONS.find(l => l.id === id),
      b = o.b;
    if (o.vis) L.vis = o.vis;
    L.bilmece = { s: md(b.s), kod: b.kod || '', o: b.o.map(sat), n: b.n.map(sat), a: md(b.a), parca: b.parca || '' };
    L.yeniden = true;
    const c = o.c.map(x => ({ s: x[0], o: x[1], a: bt(x[2]), n: x[3].map(bt) })),
      h = o.h.map(x => ({ s: x[0], l: x[1], d: x[2], out: x[3], a: bt(x[4]), hint: bt(x[5]), actual: x[6] }));
    const k = o.q.map(x => ({ g: bt(x[0]), s: kod(x[1]), z: kod(x[2]), t: x[3].map(tst), hint: bt(x[4]) }));
    root.QUIZ[id] = { c: c[0], h: h[0], k: k[0] };
    root.QUIZEK[id] = { c: c.slice(1), h: h.slice(1), k: k.slice(1) };
  }
  root.YENIDERS = YENI;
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
  const N = (T, v) => T.GD.num(v),
    DUZ = lv(24, 12, [[2, 10, 'P']]),
    ORTA = lv(24, 12, [[12, 10, 'P']]),
    HAVA = lv(24, 40, [[4, 2, 'P']]);

  YENI('kare', 't', 'Bir karede ne olur?', {
    b: {
      s: 'Bu kod kutuyu sağa kaydırıyor. Bir saniye sonra kutu kaç piksel gitmiş olur?',
      kod: 'func _physics_process(delta):\n\tposition.x += 3  # yatay yeri',
      o: ['180', '3', '60'],
      n: [
        '3 piksel, tek bir karede gidilen yol. Bir saniyede kaç kare var?',
        '60, bir saniyedeki kare sayısı. Kutu her karede 3 piksel gidiyor.',
      ],
      a: 'Godot [[_physics_process]] fonksiyonunu saniyede 60 kez çağırır. Her çağrıda kutu 3 piksel kayar, 60 karede 180 piksel eder. Satırı bir kez yazdın ama kutu durmadan ilerler.',
      parca: 'velocity.x = 180   # saniyelik hız\nmove_and_slide()   # 3 piksel yürüt',
    },
    k: `Oyun küçük adımlarla ilerler. Her adıma **kare** denir. Godot, ayarını değiştirmediysen [[_physics_process]] fonksiyonunu saniyede 60 kez çağırır. Fonksiyonun içindeki satırlar her seferinde baştan sona yeniden çalışır.

Kendi kendine sağa giden bir kutu şöyle yazılır:

~~~
func _physics_process(delta):
    velocity.x = 120
    move_and_slide()
~~~

- [[velocity.x = 120]] kutunun hızını yazar. Kutu bu satırda daha yerinden oynamaz.
- [[move_and_slide()]] kutuyu o hızla, tek bir karelik yol kadar yürütür. Önünde duvar varsa durdurur.

Saniyede 120 piksel, 60 karede 2'şer piksel eder.

### velocity içinde iki sayı var

[[velocity.x]] sağa sola, [[velocity.y]] aşağı yukarı hızdır. Aradaki nokta "içindeki" demektir: [[velocity]] içindeki [[x]].

Godot'da [[y]] aşağı doğru büyür. Artı bir [[velocity.y]] karakteri düşürür, eksi bir [[velocity.y]] yukarı çıkarır. Zıplarken [[-560]] yazmanın sebebi bu.

### Düşen şey neden hızlanır?

Yerçekimi her karede düşme hızını biraz artırır. Bu derste her karede [[1500 * delta]] kadar artırır, bu da 25 eder. [[delta]], iki çağrı arasında geçen süredir, yani 60'ta 1 saniye.

- 1. karede [[velocity.y]] 25 olur.
- 2. karede 50 olur.
- 3. karede 75 olur.

Hızın böyle birikmesi için eski değerin üstüne eklemen gerekir.

### Sık yapılan hata

[[velocity.x]] değerini de [[delta]] ile çarpma. [[velocity]] zaten saniyelik hızdır, karelik payı [[move_and_slide()]] kendisi hesaplar. Bir de sen çarparsan karakter neredeyse yerinden kıpırdamaz.`,
    g: `Karakter havada asılı kaldı, tuşlara da cevap vermiyor. Kodda iki sorun var:

- Hız yazılıyor ama karakteri yürüten satır eksik. Fonksiyonun **en sonuna** ekle.
- Yerçekimi birikmiyor. Karakter tüy gibi iniyor, oysa her karede biraz daha hızlı düşmeli.

Önce ilkini düzelt ve Oyna'ya bas. Sahnenin altında her karedeki düşme hızı yazar. İkinci sorunu orada da göreceksin.`,
    bas: `extends CharacterBody2D

const SPEED = 180.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	velocity.y = 1500 * delta
	print(velocity.y)`,
    z: `extends CharacterBody2D

const SPEED = 180.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	velocity.y += 1500 * delta
	print(velocity.y)
	move_and_slide()`,
    i: [
      'Önceki derslerdeki kodların son satırına bak. Burada hangi satır yok?',
      'En alta, bir tab içeriden [[move_and_slide()]] yaz. Sonra yerçekimi satırına bak: [[=]] her karede eski hızı silip yerine 25 yazıyor.',
      'Yerçekimi satırı şöyle olmalı: [[velocity.y += 1500 * delta]]',
    ],
    t: [
      [
        'Tuşa basınca her karede 3 piksel yürüyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.3, []);
          const x = s.body.pos.x;
          s.run(0.5, ['ui_right']);
          const d = (s.body.pos.x - x) / 30;
          return Math.abs(d - 3) < 0.15
            ? true
            : d === 0
              ? 'Karakter yerinden kıpırdamıyor. Hızı yazdın, onu yürüten satır da lazım.'
              : 'Bir karede 3 piksel yürümeliydi, ' + d.toFixed(1) + ' piksel yürüdü.';
        },
      ],
      [
        'Tuşlar yönü belirliyor',
        T => {
          const s = T.sim({ level: ORTA });
          s.run(0.3, []);
          const a = s.body.pos.x;
          s.run(0.3, []);
          const b = s.body.pos.x;
          s.run(0.3, ['ui_left']);
          return Math.abs(b - a) < 1 && s.body.pos.x < b - 20
            ? true
            : 'Tuş boşken karakter durmalı, sola basınca sola gitmeli.';
        },
      ],
      [
        'Düşme hızı her karede artıyor',
        T => {
          const s = T.sim({ level: HAVA }),
            y = [];
          for (let i = 0; i < 3; i++) {
            s.step([]);
            y.push(Math.round(N(T, s.body.vel.y)));
          }
          return y.join() === '25,50,75'
            ? true
            : 'İlk üç karede velocity.y 25, 50, 75 olmalı. Seninki: ' + y.join(', ');
        },
      ],
      [
        'Yere iniyor ve orada duruyor',
        T => {
          const s = T.sim({ level: HAVA });
          s.run(3, []);
          return s.body.floor ? true : 'Karakter üç saniyede yere inmedi.';
        },
      ],
    ],
    oyun: 'Oyunlarda hareket eden her şey bu sırayla çalışır: hızı hesapla, sonra yürüt. Mermi, düşman ve kayan platform da her karede küçük bir adım atar.',
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right'],
      level: [
        '####################',
        '#..................#',
        '#.P................#',
        '#..................#',
        '#####..............#',
        '#..................#',
        '#........C.........#',
        '#......#####.......#',
        '#..................#',
        '#..................#',
        '#..............C...#',
        '####################',
      ],
    },
    c: [
      [
        'var fall = 0\n\nfunc frame():\n\tfall += 25\n\tprint(fall)\n\nfunc _ready():\n\tframe()\n\tframe()\n\tframe()',
        ['25\n50\n75', '25\n25\n25', '75'],
        'Her kare, önceki karenin bıraktığı hızın üstüne 25 ekledi.',
        [
          "`+=` eski değeri silmez. İkinci karede `fall` zaten 25'ti.",
          '`print` de fonksiyonun içinde, bu yüzden her karede bir satır yazılır.',
        ],
      ],
      [
        'var x = 100\nvar speed = 0\n\nfunc frame():\n\tx += speed\n\nfunc _ready():\n\tspeed = 3\n\tprint(x)\n\tframe()\n\tprint(x)',
        ['100\n103', '103\n106', '103\n103'],
        'Hızı yazmak kutuyu oynatmaz. Kutu ancak kare çalışınca 3 piksel gider.',
        [
          'İlk `print` çalıştığında henüz hiç kare geçmedi.',
          'İlk satırda kutu daha yerinde duruyor. Onu `frame()` yürütüyor.',
        ],
      ],
    ],
    h: [
      [
        'var y = 200\n\nfunc frame():\n\ty += 5\n\nfunc _ready():\n\tframe()\n\tframe()\n\tprint("balon: ", y)',
        4,
        '\ty -= 5',
        'balon: 190',
        "Godot'da `y` aşağı doğru büyür. Balonun yükselmesi için `y` azalmalı.",
        'Balon yukarı çıkmalıydı ama aşağı indi. Ekranda yukarı çıkan bir şeyin `y` sayısı büyür mü, küçülür mü?',
        'balon: 210',
      ],
      [
        'const SPEED = 180.0   # saniyede 180 piksel\nvar x = 0\n\nfunc frame():\n\tx += SPEED\n\nfunc _ready():\n\tframe()\n\tframe()\n\tprint(x)',
        5,
        '\tx += SPEED / 60',
        '6.0',
        '`SPEED` saniyelik hız. Saniyede 60 kare olduğu için bir kareye 180 / 60 = 3 piksel düşer.',
        'Kutu iki karede ekranın yarısını geçti. 180 piksel ne kadar sürede gidilmeliydi?',
        '360.0',
      ],
    ],
    q: [
      [
        'Araba fren yapıyor. Her karede hızı 10 azalsın ama durunca geri geri gitmesin.',
        'var speed = 30\n\nfunc frame():\n\tspeed -= 10',
        'var speed = 30\n\nfunc frame():\n\tif speed > 0:\n\t\tspeed -= 10',
        [
          ['frame()\nreturn speed', '20', 'Bir kare sonra 20'],
          ['frame()\nframe()\nframe()\nframe()\nframe()\nreturn speed', '0', 'Beş kare sonra 0'],
        ],
        'Hız 0 olduktan sonra bu satır yine çalışırsa ne olur?',
      ],
      [
        'Roket her karede önce 2 hızlansın, sonra hızı kadar sağa gitsin.',
        'var speed = 0\nvar x = 0\n\nfunc frame():\n\tpass',
        'var speed = 0\nvar x = 0\n\nfunc frame():\n\tspeed += 2\n\tx += speed',
        [
          ['frame()\nreturn x', '2', 'İlk karede 2 piksel gider'],
          ['frame()\nframe()\nframe()\nreturn x', '12', 'Üç karede 2 + 4 + 6 = 12 piksel gider'],
        ],
        'İki satır lazım. Hız birikecek, yer de o anki hız kadar değişecek.',
      ],
    ],
  });

  YENI('girdi', 't', 'Basmak ve basılı tutmak', {
    b: {
      s: '10 bomban var. Ateş tuşuna bir kez bastın ve parmağın tuşta yarım saniye kaldı. 10 bombanın hepsi gitti! Tuşa bakan kod aşağıda, neden böyle oldu?',
      kod: 'func _physics_process(delta):\n\tif Input.is_action_pressed("attack"):\n\t\tbombs -= 1',
      o: [
        'Kod her karede yeniden soruyor ve tuş hâlâ basılı',
        'Tuş takılmış, kendi kendine tekrar basıyor',
        '[[bombs -= 1]] bütün bombaları birden siliyor',
      ],
      n: [
        'Tuşa bir kez bastın. Kod ise bu fonksiyonu saniyede kaç kez çalıştırıyor?',
        'O satır tek bir bomba eksiltir. Kaç kez çalıştığına bak.',
      ],
      a: 'Yarım saniye 30 kare eder. [[is_action_pressed]] "tuş şu an basılı mı?" diye sorar ve 30 karede de evet cevabını alır. "Tuşa **şimdi mi** basıldı?" diye soran komut [[is_action_just_pressed]], o sadece ilk karede evet der.',
      parca:
        '# sadece bastığın karede doğru\nInput.is_action_just_pressed("attack")\n\n# basılı tuttuğun her karede doğru\nInput.is_action_pressed("attack")',
    },
    k: `Input, oyuncunun o anda hangi tuşlara bastığını bilir. Ona üç türlü soru sorabilirsin. Kapı açan bir düğme ve gerilen bir yay düşün:

~~~
if Input.is_action_just_pressed("ui_accept"):
    print("kapı açıldı")

if Input.is_action_pressed("attack"):
    power += 1
~~~

- [[is_action_just_pressed]] sadece tuşa bastığın karede doğrudur. Kapı bir basışta bir kez açılır.
- [[is_action_pressed]] tuş basılı kaldığı sürece her karede doğrudur. Yay sen bırakana kadar gerilir.
- [[is_action_just_released]] tuşu bıraktığın karede doğrudur. Oku fırlatmak için kullanılır.

Hangisini seçeceğini bulmak için şunu sor: oyuncu tuşu basılı tutarsa bu iş tekrar etsin mi?

### Tırnak içindeki ad

[["attack"]] bir tuşun adı değil, yapılacak işin adıdır. Buna **aksiyon** denir. Aynı aksiyona hem klavyedeki bir tuşu hem gamepad'deki bir düğmeyi bağlayabilirsin, kodun değişmez. [[ui_left]] ve [[ui_right]] Godot'da hazır gelir. [[jump]] ve [[attack]] gibi adları kendi projende sen eklersin.

### Sağ mı, sol mu?

[[Input.get_axis("ui_left", "ui_right")]] iki tuşa birden bakar ve tek bir sayı verir:

- Sadece sol basılıysa -1.
- Sadece sağ basılıysa 1.
- İkisi de basılı ya da ikisi de boşsa 0.

Bu sayıyı hızla çarpınca karakterin yönü çıkar: [[-1 * 160]] sola, [[1 * 160]] sağa gider, [[0 * 160]] ise durur. Gamepad'de çubuğu yarıya kadar itersen 0.5 gibi ara sayılar da gelir.

### Sık yapılan hata

Yazım hatası yaparsan aksiyon bulunamaz. [["jmup"]] yazıp tuşa basınca hiçbir şey olmuyorsa önce tırnak içindeki ada bak. Godot da Hata Ayıklayıcı (Debugger) panelinde böyle bir aksiyon olmadığını yazar.`,
    g: `İki tuş da yanlış soruyla bağlanmış:

- **Zıpla:** Tuşu basılı tutunca karakter yere değer değmez yine zıplıyor. Bir basışta bir kez zıplasın.
- **Koşma (Dash düğmesi):** Basılı tutunca karakter hep hızlı gitmeli ama sadece bir an hızlanıyor.

Düzeltince sağdaki dikenleri geç. Koşmadan o boşluğu aşamazsın.`,
    bas: `extends CharacterBody2D

const SPEED = 160.0
const RUN_SPEED = 320.0

func _physics_process(delta):
	var speed = SPEED
	if Input.is_action_just_pressed("dash"):
		speed = RUN_SPEED
	velocity.x = Input.get_axis("ui_left", "ui_right") * speed
	velocity.y += 1500 * delta
	if Input.is_action_pressed("jump"):
		if is_on_floor():
			velocity.y = -560
	move_and_slide()`,
    z: `extends CharacterBody2D

const SPEED = 160.0
const RUN_SPEED = 320.0

func _physics_process(delta):
	var speed = SPEED
	if Input.is_action_pressed("dash"):
		speed = RUN_SPEED
	velocity.x = Input.get_axis("ui_left", "ui_right") * speed
	velocity.y += 1500 * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -560
	move_and_slide()`,
    i: [
      'İki tuş için de sor: oyuncu basılı tutarsa bu iş tekrar etsin mi?',
      'Koşmak basılı tuttukça sürsün. Zıplamak bir basışta bir kez olsun. Her tuş hangi soruyu istiyor?',
      'Koşma: [[if Input.is_action_pressed("dash"):]] Zıplama: [[if Input.is_action_just_pressed("jump"):]]',
    ],
    t: [
      [
        'Tuşlar yönü belirliyor',
        T => {
          const s = T.sim({ level: ORTA });
          s.run(0.3, []);
          const a = s.body.pos.x;
          s.run(0.3, []);
          const b = s.body.pos.x;
          s.run(0.3, ['ui_left']);
          return Math.abs(b - a) < 1 && s.body.pos.x < b - 20
            ? true
            : 'Tuş boşken karakter durmalı, sola basınca sola gitmeli.';
        },
      ],
      [
        'Dash basılıyken hep hızlı koşuyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.3, []);
          const x = s.body.pos.x;
          s.run(1, ['ui_right', 'dash']);
          const d = Math.round(s.body.pos.x - x);
          return d > 300 ? true : 'Dash basılıyken bir saniyede ' + d + ' piksel gitti. 320 olmalı.';
        },
      ],
      [
        'Dash bırakılınca normal hızına dönüyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.3, []);
          s.run(0.3, ['ui_right', 'dash']);
          s.step(['ui_right']);
          const x = s.body.pos.x;
          s.run(0.5, ['ui_right']);
          const d = Math.round(s.body.pos.x - x);
          return Math.abs(d - 80) < 6
            ? true
            : 'Dash bırakılınca yarım saniyede 80 piksel gitmeliydi, ' + d + ' piksel gitti.';
        },
      ],
      [
        'Zıpla basılı kalınca bir kez zıplıyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.3, []);
          let n = 0,
            yerde = true;
          s.run(2.5, ['jump'], q => {
            const f = q.body.floor;
            if (yerde && !f) n++;
            yerde = f;
          });
          return n === 1
            ? true
            : n === 0
              ? "Zıpla'ya basınca karakter zıplamadı."
              : 'Tuşu bir kez bastım ve basılı tuttum. Karakter ' + n + ' kez zıpladı.';
        },
      ],
      [
        'Havada zıplamıyor',
        T => {
          const s = T.sim({ level: ORTA });
          s.run(0.3, []);
          s.step(['jump']);
          s.run(0.2, []);
          const v = N(T, s.body.vel.y);
          s.step(['jump']);
          return N(T, s.body.vel.y) > v ? true : 'Havadayken basınca yine zıpladı. is_on_floor() sorusu kalsın.';
        },
      ],
      [
        'Her yeni basışta yine zıplıyor',
        T => {
          const s = T.sim({ level: DUZ });
          s.run(0.3, []);
          let n = 0;
          for (let i = 0; i < 2; i++) {
            s.step(['jump']);
            s.step([]);
            if (!s.body.floor) n++;
            s.run(1.2, []);
          }
          return n === 2 ? true : 'Tuşu bırakıp yeniden basınca karakter yine zıplamalı.';
        },
      ],
    ],
    oyun: 'Kapı açmak, silah değiştirmek ve menüye girmek tek basışlık işlerdir. Koşmak, nişan almak ve yayı germek ise basılı tutulur.',
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump', 'dash'],
      level: [
        '##############################',
        '#............................#',
        '#............................#',
        '#............................#',
        '#............................#',
        '#...............C............#',
        '#............................#',
        '#.P........................C.#',
        '#############......###########',
        '#############^^^^^^###########',
        '##############################',
      ],
    },
    c: [
      [
        'func axis(left, right):\n\treturn right - left\n\nfunc _ready():\n\tprint(axis(1, 0))\n\tprint(axis(0, 1))\n\tprint(axis(1, 1))',
        ['-1\n1\n0', '1\n1\n2', '-1\n1\n1'],
        'Sadece sol basılıyken -1, sadece sağ basılıyken 1 çıkar. İkisi birden basılıysa birbirini götürür ve karakter durur. `Input.get_axis` de böyle çalışır.',
        ['Fonksiyon iki tuşu toplamıyor, sağdan solu çıkarıyor.', 'Son satırda iki tuş da basılı: 1 - 1.'],
      ],
      [
        'var power = 0\n\nfunc frame(pressed):\n\tif pressed == 1:\n\t\tpower += 5\n\nfunc _ready():\n\tframe(1)\n\tframe(1)\n\tframe(1)\n\tframe(0)\n\tprint(power)',
        ['15', '5', '20'],
        'Tuş üç kare basılı kaldı, yay üç kez gerildi. Dördüncü karede tuş bırakılmıştı.',
        [
          'Tek basıştı ama tuş üç kare basılı kaldı. Kod her karede yeniden soruyor.',
          'Son karede tuş basılı değildi, güç artmadı.',
        ],
      ],
    ],
    h: [
      [
        'var bombs = 3\n\nfunc frame(pressed, just_pressed):\n\tif pressed:\n\t\tbombs -= 1\n\nfunc _ready():\n\tframe(true, true)\n\tframe(true, false)\n\tframe(true, false)\n\tprint(bombs)',
        4,
        '\tif just_pressed:',
        '2',
        'Tuş üç kare basılı kaldı ama tek bir basıştı. Bir basışta bir bomba için "şimdi mi basıldı?" diye sormalısın.',
        'Oyuncu tuşa bir kez bastı, üç bomba gitti. İki bilgiden hangisi sadece ilk karede `true`?',
        '0',
      ],
      [
        'var power = 0\n\nfunc frame(pressed, just_released):\n\tif pressed:\n\t\tpower += 5\n\tif pressed:\n\t\tprint("ok fırladı: ", power)\n\nfunc _ready():\n\tframe(true, false)\n\tframe(true, false)\n\tframe(true, false)\n\tframe(false, true)',
        6,
        '\tif just_released:',
        'ok fırladı: 15',
        'Ok, tuş bırakılınca fırlamalı. Kod ise tuş basılıyken her karede fırlatıyordu.',
        'Yay gerilirken üç ok çıktı. Ok, oyuncu ne yapınca fırlamalı?',
        'ok fırladı: 5\nok fırladı: 10\nok fırladı: 15',
      ],
    ],
    q: [
      [
        'Yay, tuş basılı kaldığı her karede 2 gerilsin.',
        'var power = 0\n\nfunc frame(pressed, just_pressed):\n\tif just_pressed:\n\t\tpower += 2',
        'var power = 0\n\nfunc frame(pressed, just_pressed):\n\tif pressed:\n\t\tpower += 2',
        [
          ['frame(true, true)\nframe(true, false)\nframe(true, false)\nreturn power', '6', 'Üç kare basılı: 6'],
          ['frame(false, false)\nreturn power', '0', 'Tuş boşta: 0'],
          ['power = 5\nframe(true, false)\nreturn power', '7', 'Güç 5 iken bir kare daha: 7'],
        ],
        'Yay şu an sadece ilk karede geriliyor. Hangi bilgi tuş basılı kaldıkça `true` kalıyor?',
      ],
      [
        'Kapı zili her yeni basışta bir kez çalsın. Tuş basılı kalınca tekrar çalmasın.',
        'var rings = 0\n\nfunc frame(pressed, just_pressed):\n\tpass',
        'var rings = 0\n\nfunc frame(pressed, just_pressed):\n\tif just_pressed:\n\t\trings += 1',
        [
          ['frame(true, true)\nframe(true, false)\nreturn rings', '1', 'Basılı tutunca bir kez'],
          ['frame(true, true)\nframe(false, false)\nframe(true, true)\nreturn rings', '2', 'İki basışta iki kez'],
        ],
        'Önce doğru bilgiyi sor, sonra `rings` değerini artır.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
