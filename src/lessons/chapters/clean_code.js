/* clean_code.js — Bölüm: Temiz kod ve tasarım */
(function (root) {
  'use strict';
  const D = root.DERS,
    R = String.raw;

  D('erken', 's', 'Okunan fonksiyon: early return', {
    k: `**Early return**, bir sorun görünce fonksiyondan hemen çıkmaktır. Buna guard clause da denir. Kodu çok daha kolay okursun.

Mesela ateş etmek için üç şart var: hayatta olmak, mermisi olmak ve silahın hazır olması. Hepsini iç içe yazarsan böyle olur:

~~~
func shoot(o):
    if o.health > 0:
        if o.bullet > 0:
            if o.cooldown <= 0:
                spawn_bullet()
~~~

Asıl iş en içeride kaldı. Şartları **ters çevirip** hemen çıkarsan böyle olur:

~~~
func shoot(o):
    if o.health <= 0:
        return
    if o.bullet <= 0:
        return
    if o.cooldown > 0:
        return
    spawn_bullet()
~~~

Her [[if]] bir engele bakıyor. Son satıra gelindiyse hiçbir engel kalmamış demektir.

Fonksiyon yazarken iki şey daha işine yarar:

- Bir fonksiyon **tek iş** yapsın. Adında "ve" geçiyorsa ikiye böl.
- true ya da false veren fonksiyona soru gibi bir ad ver: [[is_alive()]], [[can_shoot()]].`,
    g: R`
Oyuncu bir sözlük: [[{"health": 80, "stunned": false, "bullet": 5, "cooldown": 0.0}]]

- [[func is_alive(o: Dictionary) -> bool]]: canı 0'dan büyük mü?
- [[func fire_state(o: Dictionary) -> String]]: sırayla [["dead"]], [["stunned"]], [["no_ammo"]], [["wait"]] engellerinden ilk tutanı, hiçbiri yoksa [["fire"]] döndür.

Son test kodunun biçimine bakar: [[fire_state]] içinde hiçbir satır 2 tab'dan derine inmemeli ve [[else]] / [[elif]] geçmemeli.
`,
    b: R`
func is_alive(o: Dictionary) -> bool:
	return false

func fire_state(o: Dictionary) -> String:
	if o["health"] > 0:
		if o["bullet"] > 0:
			return "fire"
		else:
			return "no_ammo"
	return "dead"
`,
    z: R`
func is_alive(o: Dictionary) -> bool:
	return o["health"] > 0

func fire_state(o: Dictionary) -> String:
	if not is_alive(o):
		return "dead"
	if o["stunned"]:
		return "stunned"
	if o["bullet"] <= 0:
		return "no_ammo"
	if o["cooldown"] > 0:
		return "wait"
	return "fire"
`,
    i: [
      'Karşılaştırmanın kendisi zaten true/false verir: [[return o["health"] > 0]]',
      'Her engel için iki satır: [[if engel:]] ve altında [[return "…"]]. [[else]] gerekmez, çünkü return fonksiyondan çıkar.',
      'Sıra önemli: [[not is_alive(o)]], [[o["stunned"]]], [[o["bullet"] <= 0]], [[o["cooldown"] > 0]], en sonda [[return "fire"]].',
    ],
    t: [
      ['is_alive({"health": 0})', 'false'],
      ['is_alive({"health": 1})', 'true'],
      ['fire_state({"health": 0, "stunned": true, "bullet": 0, "cooldown": 1.0})', '"dead"'],
      ['fire_state({"health": 5, "stunned": true, "bullet": 0, "cooldown": 1.0})', '"stunned"'],
      ['fire_state({"health": 5, "stunned": false, "bullet": 0, "cooldown": 1.0})', '"no_ammo"'],
      ['fire_state({"health": 5, "stunned": false, "bullet": 2, "cooldown": 0.3})', '"wait"'],
      [
        'fire_state({"health": 5, "stunned": false, "bullet": 1, "cooldown": 0.0})',
        '"fire"',
        'Son mermiyi de atabilir',
      ],
      ['fire_state({"health": 5, "stunned": false, "bullet": 2, "cooldown": 0.0})', '"fire"'],
      [
        'Biçim: iç içe if yok, else yok',
        s => {
          const m = /func fire_state[^\n]*\n((?:[ \t]+[^\n]*\n?|\n)*)/.exec(s.src);
          const b = m ? m[1].replace(/#.*/g, '') : '';
          if (/\b(else|elif)\b/.test(b)) return "else ya da elif kullanmadan, early return'le yaz";
          return !/^(\t{3}|\t* {12})/m.test(b) || "Bazı satırlar 2 tab'dan derinde; şartı ters çevirip hemen dön";
        },
      ],
    ],
    ne: 'İç içe şartları düz bir engel listesine çevirdin, can kontrolünü de is_alive diye ayrı bir fonksiyona aldın.',
    oyun: 'Ateş etmek, kapı açmak, büyü yapmak: hepsi önce "yapabilir mi?" diye sorar. Bu fonksiyonlar çoğunlukla early return\'le başlar.',
    q: {
      c: [
        R`
func f(x):
	if x < 0:
		return "eksi"
	if x < 10:
		return "az"
	return "çok"

func _ready():
	print(f(5), " ", f(-5), " ", f(50))`,
        ['az eksi çok', 'eksi az çok', 'az eksi az'],
        'Her çağrıda ilk tutan [[return]] fonksiyonu bitirir; alttaki satırlar hiç çalışmaz.',
      ],
      h: [
        R`
func discount(age):
	if age < 12:
		return 50
	if age > 12:
		return 0
	return 0

func _ready():
	print(discount(12))`,
        2,
        '\tif age <= 12:',
        '50',
        '12 yaşın da indirimli olması isteniyordu. Sınır değerleri (12) her zaman ayrıca dene.',
      ],
      k: [
        '[[func door(key: bool, locked: bool, enemy: int) -> String]]: düşman varsa [["tehlike"]], kapı kilitli ve anahtar yoksa [["locked"]], yoksa [["opened"]]. Early return kullan.',
        'func door(key: bool, locked: bool, enemy: int) -> String:\n\treturn ""',
        'func door(key: bool, locked: bool, enemy: int) -> String:\n\tif enemy > 0:\n\t\treturn "tehlike"\n\tif locked and not key:\n\t\treturn "locked"\n\treturn "opened"',
        [
          ['door(true, true, 2)', '"tehlike"'],
          ['door(false, true, 0)', '"locked"'],
          ['door(true, true, 0)', '"opened"'],
          ['door(false, false, 0)', '"opened"'],
        ],
      ],
    },
  });

  D('tipler', 's', 'Statik tipler: hatayı oyun açılmadan yakala', {
    k: `**Tip**, bir değişkenin içine ne koyabileceğini söyler: sayı, metin ya da liste. GDScript'te yazmak zorunda değilsin. Ama yazarsan Godot birçok hatayı **oyun açılmadan** gösterir.

~~~
var health: int = 100          # tipi ben yazdım
var speed := 220.0            # := tipi değerden bulur (float)
var names: Array[String] = []
var price: Dictionary[String, int] = {"potion": 20}

func hit(amount: int) -> void:   # void: değer döndürmez
    health -= amount
~~~

- [[health]] sadece tam sayı alır.
- [[names]] sadece metin alır.
- [[hit("on")]] yazarsan Godot hemen hata verir.

Editör de doğru öneriler verir, kod daha hızlı çalışır.

İki noktaya dikkat et. [[var x = 5]] yazarsan [[x]] sonradan [["beş"]] olabilir. [[var x := 5]] yazarsan olamaz.

**[[map()]] tipi unutur.** Sana hep tipsiz bir dizi verir, o yüzden bu satır hata verir:

~~~
var tiles: Array[int] = numbers.map(func(n): return n * n)   # HATA
~~~

Önce boş bir tipli dizi aç, sonra elemanları içine kopyala:

~~~
var tiles: Array[int] = []
tiles.assign(numbers.map(func(n): return n * n))
~~~

[[filter()]], [[slice()]] ve [[duplicate()]] dizinin tipini korur.`,
    g: R`
Tiplerini tam yazarak:

- [[var scores: Array[int]]] alanı, başta boş.
- [[func add_score(s: int) -> void]]: ekler.
- [[func passed(threshold: int) -> Array[int]]]: eşikten büyük ya da eşit skorlar.
- [[func double_it() -> Array[int]]]: her skorun iki katı, **tipli** dizi olarak.
- [[func average() -> float]]: ortalama; dizi boşsa 0.0. Tam sayı bölmesine dikkat.
`,
    b: R`
var scores = []

func add_score(s: int) -> void:
	pass

func passed(threshold: int) -> Array[int]:
	return []

func double_it() -> Array[int]:
	return []

func average() -> float:
	return -1.0
`,
    z: R`
var scores: Array[int] = []

func add_score(s: int) -> void:
	scores.append(s)

func passed(threshold: int) -> Array[int]:
	return scores.filter(func(s): return s >= threshold)

func double_it() -> Array[int]:
	var result: Array[int] = []
	result.assign(scores.map(func(s): return s * 2))
	return result

func average() -> float:
	if scores.is_empty():
		return 0.0
	var total := 0
	for s in scores:
		total += s
	return float(total) / scores.size()
`,
    i: [
      'Alanı [[var scores: Array[int] = []]] diye tanımla. [[passed]] için [[filter]] yeter, çünkü tipi korur.',
      '[[map]] tipsiz döndürür: [[var result: Array[int] = []]] aç, sonra [[result.assign(scores.map(...))]].',
      'int / int küsuratı atar. [[float(total) / scores.size()]] yaz; öncesinde [[is_empty()]] ise 0.0 döndür.',
    ],
    t: [
      ['add_score(5)\nadd_score(9)\nreturn scores', '[5, 9]', 'add_score çalışıyor'],
      ['scores.is_typed()', 'true', 'skorlar tipli bir dizi'],
      ['scores.assign([3, 10, 7])\nreturn passed(7)', '[10, 7]', 'passed(7)'],
      ['scores.assign([3, 10])\nreturn double_it()', '[6, 20]', 'double_it'],
      ['scores.assign([3])\nreturn double_it().is_typed()', 'true', 'Sonuç Array[int]'],
      ['scores.assign([1, 2])\nreturn average()', '1.5', 'Ortalama küsuratlı'],
      ['average()', '0.0', 'Boşken 0.0'],
    ],
    ne: 'Tipli diziler kullandın ve map sonucunu [[assign]] ile tipli diziye taşıdın.',
    oyun: 'Yanlış yazılmış bir ad ya da yanlış türde bir değer oyun açılmadan bulunur. Ama "null instance" hatasını tipler bulmaz, ona yine sen bakarsın.',
    q: {
      c: [
        R`
func _ready():
	var a := 7
	var b := 2
	print(a / b, " ", a / float(b))`,
        ['3 3.5', '3.5 3.5', '3 3'],
        'İki [[int]] bölününce küsurat atılır. Birini [[float]] yapmak yeter.',
      ],
      h: [
        R`
func _ready():
	var a: Array[int] = [1, 2, 3]
	var b: Array[int] = []
	b = a.map(func(x): return x + 1)
	print(b)`,
        4,
        '\tb.assign(a.map(func(x): return x + 1))',
        '[2, 3, 4]',
        '[[map]] tipsiz bir dizi döndürür; tipli değişkene doğrudan atanamaz.',
      ],
      k: [
        "[[func long_ones(names: Array[String], n: int) -> Array[String]]]: uzunluğu n'den büyük adlar.",
        'func long_ones(names: Array[String], n: int) -> Array[String]:\n\treturn []',
        'func long_ones(names: Array[String], n: int) -> Array[String]:\n\treturn names.filter(func(a): return a.length() > n)',
        [
          ['long_ones(["orc", "ejderha", "slime"], 4)', '["ejderha", "slime"]'],
          ['long_ones(["a"], 4)', '[]'],
          ['long_ones(["abcde"], 4).is_typed()', 'true'],
        ],
      ],
    },
  });

  D('referans', 's', 'Referans mı kopya mı: gizli bağlar', {
    k: `**Referans**, bir değerin kendisi yerine onu gösteren addır. Bir diziyi başka bir değişkene verince yeni dizi oluşmaz, iki ad da aynı diziyi gösterir.

~~~
var a = [1, 2]
var b = a
b.append(3)
print(a)   # [1, 2, 3]  ← a da değişti!
~~~

- [[Array]], [[Dictionary]] ve nesneler **referansla** taşınır.
- Sayılar, [[String]], [[bool]] ve [[Vector2]] **kopyalanır**.

Bir diziyi fonksiyona verince de aynısı olur. Fonksiyon diziyi değiştirirse dışarıdaki dizi de değişir.

Ayrı bir dizi istiyorsan kopyasını al:

~~~
var b = a.duplicate()       # dıştaki dizi yeni, içindekiler aynı
var c = a.duplicate(true)   # içindeki diziler ve sözlükler de yeni
~~~

[[[{"name": "potion", "amount": 1}]]] dizisini [[duplicate()]] ile kopyalarsan içindeki sözlük hâlâ ortaktır. İçinde başka dizi ya da sözlük varsa [[duplicate(true)]] kullan.

Kendi fonksiyonun verilen diziyi değiştiriyorsa bunu adından belli et: [[shuffle]], [[sort_list]]. Değiştirmiyorsa yeni bir dizi versin.`,
    g: R`
- [[func sorted_list(list: Array) -> Array]]: sıralanmış **yeni** dizi döndür; verilen dizi değişmesin.
- [[const TEMPLATE]] hazır. [[func new_player(name: String) -> Dictionary]]: şablondan bağımsız bir oyuncu üret ve adını yaz. İki oyuncunun çantası ortak olmamalı.
- [[func give_item(player: Dictionary, item: String) -> void]]: oyuncunun çantasına ekle. Burada **aynı** oyuncunun değişmesini istiyoruz.
`,
    b: R`
const TEMPLATE = {"name": "", "health": 100, "bag": ["torch"]}

func sorted_list(list: Array) -> Array:
	list.sort()
	return list

func new_player(name: String) -> Dictionary:
	var o = TEMPLATE.duplicate()
	o["name"] = name
	return o

func give_item(player: Dictionary, item: String) -> void:
	pass
`,
    z: R`
const TEMPLATE = {"name": "", "health": 100, "bag": ["torch"]}

func sorted_list(list: Array) -> Array:
	var copy = list.duplicate()
	copy.sort()
	return copy

func new_player(name: String) -> Dictionary:
	var o = TEMPLATE.duplicate(true)
	o["name"] = name
	return o

func give_item(player: Dictionary, item: String) -> void:
	player["bag"].append(item)
`,
    i: [
      '[[sort()]] diziyi yerinde değiştirir. Önce [[var copy = list.duplicate()]] al, onu sırala.',
      'Şablonun içinde bir dizi var; yüzeysel kopya yetmez: [[TEMPLATE.duplicate(true)]].',
      '[[give_item]] için tek satır: [[player["bag"].append(item)]]. Sözlük referans olduğu için dışarıdaki oyuncu değişir.',
    ],
    t: [
      ['sorted_list([3, 1, 2])', '[1, 2, 3]'],
      ['var a = [3, 1, 2]\nsorted_list(a)\nreturn a', '[3, 1, 2]', 'Verilen dizi değişmedi'],
      ['new_player("Ada")["name"]', '"Ada"'],
      [
        'var a = new_player("Ada")\ngive_item(a, "sword")\nreturn a["bag"]',
        '["torch", "sword"]',
        'give_item oyuncuyu değiştiriyor',
      ],
      [
        'var a = new_player("Ada")\nvar b = new_player("Can")\ngive_item(a, "sword")\nreturn b["bag"]',
        '["torch"]',
        'Çantalar birbirinden bağımsız',
      ],
    ],
    ne: 'Listeyi sıralarken ve yeni oyuncu üretirken kopya aldın, eşya verirken bilerek aynı oyuncuyu değiştirdin.',
    oyun: 'Bir düşmana vurunca hepsinin canı düşüyorsa büyük ihtimalle hepsi aynı sözlüğü kullanıyordur.',
    q: {
      c: [
        R`
func _ready():
	var a = {"health": 10}
	var b = a
	var c = a.duplicate()
	b["health"] = 5
	print(a["health"], " ", c["health"])`,
        ['5 10', '10 10', '5 5'],
        '[[b]] aynı sözlüğün ikinci adı, [[c]] ise ayrı bir kopya.',
      ],
      h: [
        R`
func _ready():
	var template = [[0, 0], [0, 0]]
	var map = template.duplicate()
	map[0][0] = 9
	print(template)`,
        3,
        '\tvar map = template.duplicate(true)',
        '[[0, 0], [0, 0]]',
        'İç içe dizide yüzeysel kopya, içteki satırları paylaşır. Derin kopya gerekir.',
      ],
      k: [
        '[[func odd_one(d: Array) -> Array]]: çift sayıları atılmış yeni dizi; verilen dizi değişmesin.',
        'func odd_one(d: Array) -> Array:\n\treturn d',
        'func odd_one(d: Array) -> Array:\n\treturn d.filter(func(x): return x % 2 != 0)',
        [
          ['odd_one([1, 2, 3, 4])', '[1, 3]'],
          ['var a = [1, 2]\nodd_one(a)\nreturn a', '[1, 2]', 'Verilen dizi aynı kaldı'],
        ],
      ],
    },
  });

  D('ozellik', 's', 'Setter, getter ve haber veren değişkenler', {
    k: `**Setter**, bir değişken değiştirilince çalışan koddur. Can 0'ın altına inmesin ve her değişince can çubuğu yenilensin istiyorsan bunu setter'a yazarsın.

~~~
signal health_changed(new_value: int)

var health := 100:
    set(value):
        health = clampi(value, 0, 100)
        health_changed.emit(health)
~~~

Biri [[player.health -= 30]] yazınca bu kod kendiliğinden çalışır. Setter'ın **içindeki** [[health = …]] onu bir daha çalıştırmaz, sadece değeri yazar.

**Getter** ise değişken okununca çalışır ve değeri o anda hesaplar:

~~~
var olu: bool:
    get:
        return health <= 0
~~~

[[olu]] düz bir değişken olsaydı onu can her değişince elle değiştirmen gerekirdi. Başka bir değerden hesaplayabildiğin şeyi **saklama, hesapla**.

Şunlara dikkat et:

- Başlangıç değeri ([[:= 100]]) setter'dan geçmez.
- Değer aynı kaldıysa signal gönderme. Yoksa menüler boş yere yenilenir.
- Setter'da uzun süren bir iş yapma. [[x = 5]] yazan kişi bunu beklemez.`,
    g: R`
- [[signal health_changed(old: int, new_value: int)]] ve [[signal died]].
- [[const MAX := 100]] ve [[var health := MAX]]. Setter: değeri 0 ile MAX arasında tut; **gerçekten değiştiyse** [[health_changed]] yay; can 0'a indiyse ardından [[died]] yay.
- [[var ratio: float]]: getter ile can / MAX (0.0 ile 1.0 arası).
`,
    b: R`
signal health_changed(old: int, new_value: int)
signal died

const MAX := 100

var health := MAX

var ratio: float
`,
    z: R`
signal health_changed(old: int, new_value: int)
signal died

const MAX := 100

var health := MAX:
	set(value):
		var old := health
		health = clampi(value, 0, MAX)
		if health == old:
			return
		health_changed.emit(old, health)
		if health == 0:
			died.emit()

var ratio: float:
	get:
		return float(health) / MAX
`,
    i: [
      'Satır sonuna iki nokta koy: [[var health := MAX:]], altına bir tab içeride [[set(value):]].',
      'Setter içinde önce [[var old := health]] sakla, sonra [[clampi(value, 0, MAX)]] ata, eşitse [[return]].',
      'Getter: [[var ratio: float:]] altında [[get:]] ve [[return float(health) / MAX]].',
    ],
    t: [
      ['health = 250\nreturn health', '100', "Can MAX'ı geçmez"],
      ['health = -40\nreturn health', '0', "Can 0'ın altına inmez"],
      ['health -= 25\nreturn ratio', '0.75', 'oran hesaplanıyor'],
      [
        'var g = []\nhealth_changed.connect(func(e, y): g.append([e, y]))\nhealth -= 30\nhealth -= 20\nreturn g',
        '[[100, 70], [70, 50]]',
        'Signal eski ve yeni değeri taşır',
      ],
      [
        'var g = []\nhealth_changed.connect(func(e, y): g.append(y))\nhealth = 100\nhealth = 500\nreturn g',
        '[]',
        'Değişmediyse signal yok',
      ],
      [
        'var g = []\ndied.connect(func(): g.append(health))\nhealth = 10\nhealth = -5\nhealth = -9\nreturn g',
        '[0]',
        'died sadece can 0 olunca, bir kez',
      ],
      [
        'var g = []\nhealth_changed.connect(func(_e, _y): g.append("health_changed"))\ndied.connect(func(): g.append("died"))\nhealth = 0\nreturn g',
        '["health_changed", "died"]',
        'Önce health_changed, sonra died',
      ],
    ],
    ne: "Can kuralını setter'a koydun. Kim değiştirirse değiştirsin can 0 ile MAX arasında kalıyor ve signal sadece gerçekten değişince çıkıyor.",
    oyun: 'Altın sayacında da sıra aynıdır. Değer değişir, signal gelir, yazı değişir.',
    q: {
      c: [
        R`
var x := 1:
	set(v):
		x = v * 2

func _ready():
	print(x)
	x = 5
	print(x)`,
        ['1\n10', '2\n10', '1\n5'],
        "Başlangıç değeri setter'dan geçmez; sonraki atama geçer.",
      ],
      h: [
        R`
signal changed(v)

var gold := 0:
	set(v):
		changed.emit(gold)
		gold = v

func _ready():
	changed.connect(func(v): print(v))
	gold = 50`,
        5,
        '\t\tchanged.emit(v)',
        '50',
        'Signal, değer atanmadan önce eski değeri yayıyordu. Yeni değeri yay (daha da iyisi: önce ata, sonra yay).',
        6,
      ],
      k: [
        '[[var sound := 0.5]]: setter değeri 0.0 ile 1.0 arasında tutsun. [[var silent: bool]]: getter, ses 0 ise true.',
        'var sound := 0.5\n\nvar silent: bool',
        'var sound := 0.5:\n\tset(v):\n\t\tsound = clampf(v, 0.0, 1.0)\n\nvar silent: bool:\n\tget:\n\t\treturn sound == 0.0',
        [
          ['sound = 3.0\nreturn sound', '1.0', 'Üst sınır'],
          ['sound = -1.0\nreturn silent', 'true', 'Sessiz'],
          ['silent', 'false'],
        ],
      ],
    },
  });

  D('kalitim', 's', 'Inheritance: extends, super, is', {
    k: `**Inheritance**, bir sınıfın başka bir sınıfın her şeyini almasıdır. [[extends Node]] yazarken de bunu yapıyordun, script'in Node'un her şeyini alıyordu.

Mesela boss da bir düşman, sadece canı ve saldırısı farklı:

~~~
class Enemy:
    var health := 10
    func attack() -> int:
        return 5

class Boss extends Enemy:
    func _init():
        health = 100               # Enemy'den gelen değişken
    func attack() -> int:       # Enemy'dekini değiştirdik
        return super() * 3      # Enemy'deki attack
~~~

- [[Boss extends Enemy]]: Boss, Enemy'deki her şeyi alır.
- Aynı adla bir fonksiyon yazarsan Boss'ta seninki çalışır.
- [[super()]] Enemy'deki **aynı adlı** fonksiyonu çağırır. Başka bir fonksiyon için [[super.other_func()]] yaz.

[[_init]]'e dikkat et. Alt sınıfa kendi [[_init]]'ini yazarsan üst sınıfınki kendiliğinden çalışmaz ve Godot hata vermez. İlk satıra [[super(value)]] yaz.

Düşmanları tek listede tutup hepsine aynı fonksiyonu çağırabilirsin:

~~~
for d in enemies:
    total += d.attack()   # ork da boss da olabilir
~~~

Her düşman kendi [[attack]] fonksiyonunu çalıştırır. Buna **çok biçimlilik** (polymorphism) denir.

Türünü sorman gerekirse [[if d is Boss:]] yaz. Ama arka arkaya çok fazla [[if d is A … elif d is B …]] yazıyorsan o kodu sınıfların içine bir fonksiyon olarak koy.

Alt sınıf, üst sınıfın yaptığı her şeyi yapabilmeli. Kuş sınıfına [[uc()]] koyup Penguen'i ondan yaparsan bir gün biri pengueni uçurmaya çalışır.`,
    g: R`
Hazır [[class Weapon]] üzerinden:

- [[class Sword extends Weapon]]: [[_init()]] ile adı [["Sword"]], gücü 10.
- [[class FireSword extends Sword]]: [[damage(armor)]] = normal hasar + 5 yanma. Normal hasarı [[super]] ile al. Adı [["Fire Sword"]].
- [[class Bow extends Weapon]]: adı [["Bow"]], gücü 6; [[damage]] zırhı **yok sayar**.
- [[func total_damage(weapons: Array, armor: int) -> int]]: türlerine bakmadan topla.
`,
    b: R`
class Weapon:
	var name: String
	var power: int

	func _init(a: String, g: int):
		name = a
		power = g

	func damage(armor: int) -> int:
		return maxi(power - armor, 1)

class Sword extends Weapon:
	func _init():
		super("?", 0)

class FireSword extends Sword:
	pass

class Bow extends Weapon:
	func _init():
		super("?", 0)

func total_damage(weapons: Array, armor: int) -> int:
	return 0
`,
    z: R`
class Weapon:
	var name: String
	var power: int

	func _init(a: String, g: int):
		name = a
		power = g

	func damage(armor: int) -> int:
		return maxi(power - armor, 1)

class Sword extends Weapon:
	func _init():
		super("Sword", 10)

class FireSword extends Sword:
	func _init():
		super()
		name = "Fire Sword"

	func damage(armor: int) -> int:
		return super(armor) + 5

class Bow extends Weapon:
	func _init():
		super("Bow", 6)

	func damage(_armor: int) -> int:
		return power

func total_damage(weapons: Array, armor: int) -> int:
	var t := 0
	for s in weapons:
		t += s.damage(armor)
	return t
`,
    i: [
      'Alt sınıfın [[_init]]\'inde önce [[super("Sword", 10)]] çağır; Silah kendi alanlarını doldurur.',
      '[[FireSword]]: [[_init]] içinde [[super()]] sonra [[name = "Fire Sword"]]. Hasar: [[return super(armor) + 5]].',
      'Kullanmadığın parametrenin başına alt çizgi koy: [[func damage(_armor: int) -> int: return power]]. "Bilerek kullanmıyorum" demek.',
    ],
    t: [
      ['[Sword.new().name, Sword.new().damage(4)]', '["Sword", 6]'],
      ['Sword.new().damage(99)', '1'],
      ['[FireSword.new().name, FireSword.new().damage(4)]', '["Fire Sword", 11]'],
      ['Bow.new().damage(100)', '6'],
      ['[FireSword.new(), Bow.new()].map(func(s): return [s is Sword, s is Weapon])', '[[true, true], [false, true]]'],
      ['total_damage([Sword.new(), FireSword.new(), Bow.new()], 3)', '25'],
    ],
    ne: "Üç silahı Silah'tan türettin, farklı olan hasar hesabını ezdin ve toplarken türlerine bakmadın.",
    oyun: "Yeni bir düşman çeşidi isteyince ortak kodu yeniden yazmazsın. Godot'da Button bir Control'dür, Control da bir Node.",
    q: {
      c: [
        R`
class A:
	func name(): return "A"
	func greeting(): return "ben " + name()

class B extends A:
	func name(): return "B"

func _ready():
	print(B.new().greeting())`,
        ['ben B', 'ben A', 'ben AB'],
        'selam() üst sınıfta yazılı ama nesne B. [[name()]] çağrısı nesnenin gerçek sınıfındaki sürüme gider.',
      ],
      h: [
        R`
class Orc:
	func power(): return 10

class OrcChief extends Orc:
	func power(): return 5

func _ready():
	print(OrcChief.new().power())`,
        5,
        '\tfunc power(): return super() + 5',
        '15',
        'Şefin gücü normal orkun 5 fazlası olmalıydı. Ezilen fonksiyon üst sınıftakini kendiliğinden çağırmaz; [[super()]] gerekir.',
      ],
      k: [
        '[[class Shape]] içinde [[area()]] 0.0 döndürür. [[class Square extends Shape]]: [[_init(k: float)]], alan k*k. [[class Circle extends Shape]]: [[_init(r: float)]], alan PI*r*r.',
        'class Shape:\n\tfunc area() -> float:\n\t\treturn 0.0\n\nclass Square extends Shape:\n\tfunc _init(k: float):\n\t\tpass\n\nclass Circle extends Shape:\n\tfunc _init(r: float):\n\t\tpass',
        'class Shape:\n\tfunc area() -> float:\n\t\treturn 0.0\n\nclass Square extends Shape:\n\tvar edge: float\n\tfunc _init(k: float):\n\t\tedge = k\n\tfunc area() -> float:\n\t\treturn edge * edge\n\nclass Circle extends Shape:\n\tvar r: float\n\tfunc _init(radius: float):\n\t\tr = radius\n\tfunc area() -> float:\n\t\treturn PI * r * r',
        [
          ['Square.new(3.0).area()', '9.0'],
          ['Circle.new(2.0).area()', '12.566371'],
          ['Square.new(1.0) is Shape', 'true'],
        ],
      ],
    },
  });

  D('bilesen', 's', "Component'ler: inheritance yerine birleştirme", {
    k: `**Component**, tek bir iş yapan küçük bir parçadır. Mesela biri sadece canı tutar, biri sadece ateş eder. Düşmanı ya da sandığı bu parçaları birleştirerek yaparsın.

Hepsini inheritance ile yapmaya çalışırsan bir süre sonra karışır. Uçan düşman, yüzen düşman, hem uçan hem ateş eden düşman... [[FlyingShootingEnemy]] hangisinden gelecek?

~~~
class Health:                  # tek işi canı tutmak
    signal finished
    var value: int
    func _init(d): value = d
    func decrease(n):
        value = maxi(value - n, 0)
        if value == 0: finished.emit()

class Chest:
    var health := Health.new(1)   # sandığın bir canı VAR
~~~

[[Health]] sadece canı tutuyor. [[Chest]] ise içinde bir [[Health]] taşıyor.

Karar veremezsen cümle kur:

- Boss **bir düşmandır**: inheritance kullan.
- Sandığın **canı var**: component kullan.

Godot'da da böyle çalışırsın. Oyuncunun altına [[HealthComponent]] ve [[HitBox]] node'ları eklersin, aynılarını düşmanda da kullanırsın.

Component'ler birbirini **bilmesin**. [[Health]] ölünce puan verileceğini bilmez, sadece [[finished]] haberini gönderir. Ne olacağına onu kullanan karar verir. Godot'da bunun kuralı şöyle: "**aşağıya fonksiyon çağır, yukarıya signal gönder**".`,
    g: R`
- [[class Health]]: [[signal finished]], [[_init(max_value: int)]], [[value]], [[max_value]], [[decrease(n)]], [[heal(n)]]. Değer 0..maks arasında kalsın. [[finished]] sadece 0'a **ilk** inişte yayılsın; ölü bir can iyileşmesin.
- [[class Loot]]: [[_init(a: int)]] ile [[gold]]. 
- [[class Enemy]]: [[health]] (30) ve [[loot]] (12) component'leri, [[_init(safe: Dictionary)]]. Canı bitince [[safe["gold"]]] ganimet kadar artsın.
- [[class Chest]]: aynısı, canı 1, ganimeti 50.
`,
    b: R`
class Health:
	signal finished
	var max_value: int
	var value: int

	func _init(m: int):
		max_value = m
		value = m

	func decrease(n: int):
		value -= n

	func heal(n: int):
		value += n

class Loot:
	var gold: int

	func _init(a: int):
		gold = a

class Enemy:
	var health := Health.new(30)
	var loot := Loot.new(12)

	func _init(safe: Dictionary):
		pass

class Chest:
	var health := Health.new(1)
	var loot := Loot.new(50)

	func _init(safe: Dictionary):
		pass
`,
    z: R`
class Health:
	signal finished
	var max_value: int
	var value: int

	func _init(m: int):
		max_value = m
		value = m

	func decrease(n: int):
		if value == 0:
			return
		value = maxi(value - n, 0)
		if value == 0:
			finished.emit()

	func heal(n: int):
		if value == 0:
			return
		value = mini(value + n, max_value)

class Loot:
	var gold: int

	func _init(a: int):
		gold = a

	func give(safe: Dictionary):
		safe["gold"] += gold

class Enemy:
	var health := Health.new(30)
	var loot := Loot.new(12)

	func _init(safe: Dictionary):
		health.finished.connect(loot.give.bind(safe))

class Chest:
	var health := Health.new(1)
	var loot := Loot.new(50)

	func _init(safe: Dictionary):
		health.finished.connect(loot.give.bind(safe))
`,
    i: [
      "[[decrease]] ve [[heal]] early return'le başlasın: [[if value == 0: return]]. İkinci ölüm signal'ini de bu satır engeller.",
      'Ganimet\'e [[func give(safe: Dictionary): safe["gold"] += gold]] ekle.',
      'Sahibi parçaları bağlar: [[health.finished.connect(loot.give.bind(safe))]]. Can altından, Ganimet candan habersiz kalır.',
    ],
    t: [
      ['var c = Health.new(10)\nc.decrease(4)\nc.heal(99)\nreturn c.value', '10', "İyileşme max_value'ı geçmez"],
      ['var c = Health.new(10)\nc.decrease(50)\nc.heal(5)\nreturn c.value', '0', 'Ölü can iyileşmez'],
      [
        'var g = []\nvar c = Health.new(5)\nc.finished.connect(func(): g.append(1))\nc.decrease(3)\nc.decrease(3)\nc.decrease(3)\nreturn g.size()',
        '1',
        'finished bir kez yayılır',
      ],
      [
        'var k = {"gold": 0}\nvar d = Enemy.new(k)\nd.health.decrease(20)\nvar before = k["gold"]\nd.health.decrease(20)\nreturn [before, k["gold"]]',
        '[0, 12]',
        'Düşman ölünce altın verir',
      ],
      [
        'var k = {"gold": 5}\nChest.new(k).health.decrease(1)\nreturn k["gold"]',
        '55',
        'Sandık aynı parçalarla çalışır',
      ],
    ],
    ne: "Can ile Ganimet'i birbirinden habersiz yazdın, düşman ve sandık içinde signal'le bağladın.",
    oyun: "Can component'ini bir kez yazarsın. Sonra oyuncuya, düşmana ve patlayan varile aynısını takarsın.",
    q: {
      c: [
        R`
class Motor:
	signal warmed_up
	func work(): warmed_up.emit()

class Car:
	var motor := Motor.new()
	func _init():
		motor.warmed_up.connect(func(): print("dur"))

func _ready():
	var a = Car.new()
	a.motor.work()
	print("bitti")`,
        ['dur\nbitti', 'bitti\ndur', 'bitti'],
        'Signal bağlı fonksiyonları **hemen**, emit satırında çalıştırır; sonra akış devam eder.',
      ],
      h: [
        R`
class Health:
	signal finished
	var d = 2
	func decrease():
		d -= 1
		if d <= 0:
			finished.emit()

func _ready():
	var c = Health.new()
	c.finished.connect(func(): print("öldü"))
	for i in 4:
		c.decrease()`,
        6,
        '\t\tif d == 0:',
        'öldü',
        'd eksiye inmeye devam ettiği için [[<=]] her seferinde yeniden signal yayıyordu.',
      ],
      k: [
        "[[class Counter]]: [[signal filled]], [[_init(h: int)]], [[increase()]]. h. artışta [[filled]] yay ve sayacı 0'la.",
        'class Counter:\n\tsignal filled\n\tvar n := 0\n\tfunc _init(h: int):\n\t\tpass\n\tfunc increase():\n\t\tpass',
        'class Counter:\n\tsignal filled\n\tvar n := 0\n\tvar target: int\n\tfunc _init(h: int):\n\t\ttarget = h\n\tfunc increase():\n\t\tn += 1\n\t\tif n == target:\n\t\t\tn = 0\n\t\t\tfilled.emit()',
        [
          [
            'var g = []\nvar s = Counter.new(3)\ns.filled.connect(func(): g.append(1))\nfor i in 7:\n\ts.increase()\nreturn g.size()',
            '2',
            '7 artışta 2 kez dolar',
          ],
          ['var s = Counter.new(3)\nfor i in 4:\n\ts.increase()\nreturn s.n', '1', 'Sayaç başa döner'],
        ],
      ],
    },
  });

  D('durum', 's', 'State machine: düzenli davranış', {
    k: R`**State machine**, karakterin şu an ne yaptığını tek bir değişkende tutar. Karakter her an sadece bir durumda olur.

Bir muhafız düşün. Ya devriye geziyor, ya kovalıyor, ya da saldırıyor. Her durumda çalışacak kod da farklı:

~~~
enum State { PATROL, CHASE, ATTACK }
var state := State.PATROL

func update(delta):
    match state:
        State.PATROL: patrol(delta)
        State.CHASE: chase(delta)
~~~

[[enum]] seçeneklere ad verir. Arkada her biri bir sayıdır: PATROL 0, CHASE 1, ATTACK 2. [[print(state)]] bu yüzden 0 yazar. Adını görmek için [[State.keys()[state]]] kullan.

[[match]] o anki duruma bakar ve sadece onun kodunu çalıştırır.

Durumu tek bir fonksiyondan değiştir:

~~~
func change_state(new_state: State) -> void:
    if new_state == state:
        return
    _exit(state)
    state = new_state
    _enter(new_state)
~~~

Animasyonu başlatmak ya da sayacı sıfırlamak gibi işleri burada yaparsın. Başka bir yerde [[state = …]] yazarsan bu işler o sefer yapılmaz.`,
    g: R`
Bir muhafız yaz:

- [[enum State { PATROL, CHASE, ATTACK, DEAD }]], [[var state]], [[var journal: Array[String]]], [[var counter := 0.0]].
- [[func change_state(new_state: State) -> void]]: aynı durumsa ya da durum DEAD ise hiçbir şey yapma. Yoksa günlüğe [["exit:CHASE"]], ardından durumu değiştirip [["enter:ATTACK"]] biçiminde ekle ve [[counter]]'ı 0'la.
- [[func update(distance: float, delta: float) -> void]]: sayacı artır. PATROL'da mesafe < 200 ise CHASE. CHASE'de < 40 ise ATTACK, > 300 ise PATROL. ATTACK'ta mesafe >= 40 **ve** sayaç >= 0.5 ise CHASE.
- [[func damage(lethal: bool) -> void]]: öldürücüyse DEAD.

Durumun adı: [[State.keys()[state]]].
`,
    b: R`
enum State { PATROL, CHASE, ATTACK, DEAD }

var state := State.PATROL
var journal: Array[String] = []  # içinde sadece metin olabilen dizi
var counter := 0.0

func change_state(new_state: State) -> void:
	state = new_state

func update(distance: float, delta: float) -> void:
	pass

func damage(lethal: bool) -> void:
	pass
`,
    z: R`
enum State { PATROL, CHASE, ATTACK, DEAD }

var state := State.PATROL
var journal: Array[String] = []
var counter := 0.0

func change_state(new_state: State) -> void:
	if new_state == state or state == State.DEAD:
		return
	journal.append("exit:" + State.keys()[state])
	state = new_state
	journal.append("enter:" + State.keys()[state])
	counter = 0.0

func update(distance: float, delta: float) -> void:
	counter += delta
	match state:
		State.PATROL:
			if distance < 200:
				change_state(State.CHASE)
		State.CHASE:
			if distance < 40:
				change_state(State.ATTACK)
			elif distance > 300:
				change_state(State.PATROL)
		State.ATTACK:
			if distance >= 40 and counter >= 0.5:
				change_state(State.CHASE)

func damage(lethal: bool) -> void:
	if lethal:
		change_state(State.DEAD)
`,
    i: [
      '[[change_state]]: [[if new_state == state or state == State.DEAD: return]]. Sonra çıkış yaz, değiştir, giriş yaz, sayacı sıfırla.',
      '[[update]]: önce [[counter += delta]], sonra [[match state:]] ve her durumda sadece kendi çıkış şartları.',
      'Başlama (200) ile bırakma (300) mesafesi bilerek farklı, yoksa düşman sınırda sürekli kararsız kalırdı. Buna histerezis denir.',
    ],
    t: [
      ['update(150.0, 0.1)\nreturn State.keys()[state]', '"CHASE"', 'Yaklaşınca kovalar'],
      ['update(150.0, 0.1)\nreturn journal', '["exit:PATROL", "enter:CHASE"]', 'Çıkış ve giriş sırası'],
      [
        'update(150.0, 0.1)\nupdate(250.0, 0.1)\nreturn State.keys()[state]',
        '"CHASE"',
        "250'de hâlâ kovalar (histerezis)",
      ],
      ['update(150.0, 0.1)\nupdate(350.0, 0.1)\nreturn State.keys()[state]', '"PATROL"', "300'ü geçince bırakır"],
      [
        'change_state(State.ATTACK)\nupdate(80.0, 0.3)\nvar a = State.keys()[state]\nupdate(80.0, 0.3)\nreturn [a, State.keys()[state]]',
        '["ATTACK", "CHASE"]',
        'Saldırı en az 0.5 sn sürer',
      ],
      [
        'damage(true)\nupdate(10.0, 1.0)\nchange_state(State.PATROL)\nreturn State.keys()[state]',
        '"DEAD"',
        'Ölümden dönüş yok',
      ],
      ['change_state(State.PATROL)\nreturn journal.size()', '0', 'Aynı duruma geçiş sessiz'],
      ['damage(false)\nreturn State.keys()[state]', '"PATROL"', 'Öldürücü olmayan hasar durumu değiştirmez'],
      ['update(200.0, 0.1)\nreturn State.keys()[state]', '"PATROL"', "200'de daha kovalamaz"],
      [
        'update(150.0, 0.1)\nupdate(40.0, 0.1)\nvar a = State.keys()[state]\nupdate(300.0, 0.1)\nreturn [a, State.keys()[state]]',
        '["CHASE", "CHASE"]',
        "40'ta saldırmaz, 300'de bırakmaz",
      ],
      [
        'update(150.0, 1.0)\nupdate(30.0, 1.0)\nupdate(80.0, 0.3)\nreturn State.keys()[state]',
        '"ATTACK"',
        "40'tan yakında saldırır, geçişte sayaç sıfırlanır",
      ],
    ],
    ne: 'Muhafızın bütün geçişlerini gec() içinden yaptın. Her giriş ve çıkış günlüğe düşüyor, ölü muhafız başka duruma geçemiyor.',
    oyun: 'Yürüme, zıplama ve sersemleme birer durumdur. Sıra tabanlı bir oyunda sıranın kimde olduğu da bir durumdur.',
    q: {
      c: [
        R`
enum D { A, B, C }

func _ready():
	var d = D.B
	print(d, " ", D.keys()[d], " ", D.size())`,
        ['1 B 3', 'B B 3', '1 A 3'],
        "enum değerleri 0'dan başlayan sayılardır; adını [[D.keys()]] ile alırsın.",
      ],
      h: [
        R`
enum D { EMPTY, RUN }
var d = D.EMPTY
var entrance = 0

func change_state(y):
	if y != d:
		return
	d = y
	entrance += 1

func _ready():
	change_state(D.RUN)
	change_state(D.RUN)
	print(entrance)`,
        6,
        '\tif y == d:',
        '1',
        'Şart ters yazılmış: zaten o durumdaysak çıkmalıyız, farklıysa geçiş yapmalıyız.',
      ],
      k: [
        'Trafik ışığı: [[enum Light { RED, GREEN, YELLOW }]], [[var light := Light.RED]], [[func move_forward() -> void]] sırayla kırmızı → yeşil → sarı → kırmızı.',
        'enum Light { RED, GREEN, YELLOW }\n\nvar light := Light.RED\n\nfunc move_forward() -> void:\n\tpass',
        'enum Light { RED, GREEN, YELLOW }\n\nvar light := Light.RED\n\nfunc move_forward() -> void:\n\tmatch light:\n\t\tLight.RED:\n\t\t\tlight = Light.GREEN\n\t\tLight.GREEN:\n\t\t\tlight = Light.YELLOW\n\t\tLight.YELLOW:\n\t\t\tlight = Light.RED',
        [
          ['move_forward()\nreturn light == Light.GREEN', 'true', 'Kırmızıdan yeşile'],
          ['move_forward()\nmove_forward()\nreturn light == Light.YELLOW', 'true', 'Yeşilden sarıya'],
          ['move_forward()\nmove_forward()\nmove_forward()\nreturn light == Light.RED', 'true', 'Başa döner'],
        ],
      ],
    },
  });

  D('kaynak', 's', 'Resource: veriyi koddan ayır', {
    k: `**Resource**, oyundaki bir şeyin bilgilerini tutan dosyadır. 40 eşya için 40 sınıf yazmazsın. Bir eşya türü yazıp 40 dosya doldurursun.

~~~
class_name Item
extends Resource

@export var name: String
@export var price: int = 10
@export var simge: Texture2D
~~~

[[@export]] yazdığın değişkenler Godot'un Inspector panelinde görünür, oradan doldurursun.

Yeni bir eşya eklemek için:

- Dosya Sistemi panelinde sağ tıkla, Yeni Oluştur → Kaynak… (Create New → Resource…) seç.
- Listeden Item'ı bul.
- Bilgileri doldur ve [[potion.tres]] adıyla kaydet.

41. eşya için kod yazman gerekmez.

Aynı [[.tres]] dosyasını kullanan herkes **aynı nesneyi** paylaşır. Üç slime tek bir [[slime.tres]] kullanıyorsa [[data.health -= 10]] üçünün de canını azaltır. O yüzden:

- **Resource'a** değişmeyen bilgileri koy: en fazla can, hız, ad.
- **Node'a ya da nesneye** o anki durumu koy: şu anki can.

Kopya lazımsa [[data.duplicate()]] kullan. O sadece [[@export]] yazdıklarını kopyalar. Düz [[var]] değişkenler başlangıç değerine döner.

Bu derste her şey tek script'te dursun diye [[class … extends Resource]] yazıyoruz. Kendi projende her birini ayrı bir dosyaya koyarsın.`,
    g: R`
- [[class EnemyData extends Resource]]: [[@export]] alanlar [[name: String]], [[max_health: int = 10]], [[speed: float = 50.0]].
- [[class Enemy]]: [[data: EnemyData]], [[health: int]]. [[_init(v: EnemyData)]] canı veriden alır. [[take_damage(n)]] sadece kendi canını azaltır (en az 0). [[health_ratio() -> float]].
- [[func make_data(name: String, health: int, speed: float) -> EnemyData]].
- [[func elite(v: EnemyData) -> EnemyData]]: adı [["Elit "]] ile başlayan, canı 2 katı **ayrı** bir veri. Orijinali değiştirme.
`,
    b: R`
class EnemyData extends Resource:
	@export var name: String
	@export var max_health: int = 10
	@export var speed: float = 50.0

class Enemy:
	var data: EnemyData
	var health: int

	func _init(v: EnemyData):
		data = v

	func take_damage(n: int) -> void:
		data.max_health -= n

	func health_ratio() -> float:
		return 1.0

func make_data(name: String, health: int, speed: float) -> EnemyData:
	return EnemyData.new()

func elite(v: EnemyData) -> EnemyData:
	v.max_health *= 2
	return v
`,
    z: R`
class EnemyData extends Resource:
	@export var name: String
	@export var max_health: int = 10
	@export var speed: float = 50.0

class Enemy:
	var data: EnemyData
	var health: int

	func _init(v: EnemyData):
		data = v
		health = v.max_health

	func take_damage(n: int) -> void:
		health = maxi(health - n, 0)

	func health_ratio() -> float:
		return float(health) / data.max_health

func make_data(name: String, health: int, speed: float) -> EnemyData:
	var v := EnemyData.new()
	v.name = name
	v.max_health = health
	v.speed = speed
	return v

func elite(v: EnemyData) -> EnemyData:
	var e = make_data("Elit " + v.name, v.max_health * 2, v.speed)
	return e
`,
    i: [
      "Paylaşılan veriye dokunma: [[_init]] içinde [[health = v.max_health]] ile kendi canını başlat, [[take_damage]] sadece [[health]]'i değiştirsin.",
      '[[make_data]]: [[EnemyData.new()]] oluştur, üç alanı ata, döndür.',
      '[[elite]] yeni bir nesne üretmeli: [[make_data("Elit " + v.name, v.max_health * 2, v.speed)]].',
    ],
    t: [
      [
        'var v = make_data("Slime", 20, 40.0)\nreturn [v.name, v.max_health, v.speed]',
        '["Slime", 20, 40.0]',
        'make_data',
      ],
      [
        'var v = make_data("Slime", 20, 40.0)\nvar a = Enemy.new(v)\nvar b = Enemy.new(v)\na.take_damage(15)\nreturn [a.health, b.health, v.max_health]',
        '[5, 20, 20]',
        'Aynı veriyi paylaşan düşmanlar bağımsız',
      ],
      [
        'var d = Enemy.new(make_data("a", 40, 1.0))\nd.take_damage(10)\nreturn d.health_ratio()',
        '0.75',
        'health_ratio',
      ],
      [
        'var v = make_data("Orc", 30, 60.0)\nvar e = elite(v)\nreturn [e.name, e.max_health, e.speed, v.name, v.max_health]',
        '["Elit Orc", 60, 60.0, "Orc", 30]',
        'elit ayrı bir veri',
      ],
      ['make_data("a", 1, 1.0) is Resource', 'true'],
      ['var d = Enemy.new(make_data("a", 10, 1.0))\nd.take_damage(99)\nreturn d.health', '0', 'Can eksiye inmez'],
    ],
    ne: "Maksimum can ve hız gibi değişmeyen bilgileri EnemyData'ne koydun, şu anki canı her düşman kendi tuttu.",
    oyun: 'Godot projelerinde silahlar ve düşman türleri genelde Resource dosyasıdır. Yeni bir kılıç için yeni bir [[.tres]] açarsın.',
    q: {
      c: [
        R`
class V extends Resource:
	@export var health := 10

func _ready():
	var a = V.new()
	var b = a
	var c = a.duplicate()
	a.health = 3
	print(b.health, " ", c.health)`,
        ['3 10', '10 10', '3 3'],
        'Resource referansla paylaşılır; [[duplicate()]] ayrı bir nesne verir.',
      ],
      h: [
        R`
class Weapon extends Resource:
	@export var bullet := 6

func _ready():
	var recipe = Weapon.new()
	var mine = recipe
	mine.bullet -= 1
	print(recipe.bullet)`,
        6,
        '\tvar mine = recipe.duplicate()',
        '6',
        'Tarif paylaşılmamalıydı; kendi kopyanı al ya da mermi sayısını ayrı bir değişkende tut.',
      ],
      k: [
        '[[class Item extends Resource]]: [[name]], [[price]] alanları hazır. [[func total(e: Array) -> int]] fiyatları toplasın; [[func discounted(x: Item) -> Item]] fiyatı yarı olan ayrı bir eşya döndürsün.',
        'class Item extends Resource:\n\t@export var name := ""\n\t@export var price := 10\n\nfunc total(e: Array) -> int:\n\treturn 0\n\nfunc discounted(x: Item) -> Item:\n\treturn x',
        'class Item extends Resource:\n\t@export var name := ""\n\t@export var price := 10\n\nfunc total(e: Array) -> int:\n\tvar t := 0\n\tfor x in e:\n\t\tt += x.price\n\treturn t\n\nfunc discounted(x: Item) -> Item:\n\tvar y = Item.new()\n\ty.name = x.name\n\ty.price = x.price / 2\n\treturn y',
        [
          ['total([Item.new(), Item.new()])', '20'],
          ['var e = Item.new()\nvar i = discounted(e)\nreturn [e.price, i.price]', '[10, 5]', 'Orijinal aynı kaldı'],
        ],
      ],
    },
  });

  D('boss-s', 's', 'Boss: Spagetti Hidra', {
    boss: { ad: 'Spagetti Hidra', tip: 'slime', renk: '#c9762c' },
    k: `Hidra karışık koddan besleniyor. Bir yeri düzeltiyorsun, iki yer bozuluyor! Onu yenmek için bu bölümde öğrendiklerin lazım: tip, getter, signal, component, veri ve early return.

Bir **etki (buff) sistemi** yazacaksın. Bitince kendi oyununda da kullanabilirsin.`,
    g: `Karakter iksir içince bir süre hızlansın, zehirlenince yavaşlasın. Kurallar:

- [[Effect]] sadece veri taşır: [[name]], [[duration]], [[multiplier]]. Değerleri [[_init]] ile alır.
- Karakterin [[speed]] değeri, [[base_speed]] ile o an çalışan bütün çarpanların çarpımıdır. Her okunduğunda doğru olsun.
- [[add_effect(e)]] etkiyi başlatır. Aynı adlı etki zaten çalışıyorsa ikinci kez eklenmez, sadece süresi baştan başlar.
- [[update(delta)]] zamanı ilerletir. Süresi dolan etki kalkar.
- Etki başlayınca [[effect_started]], bitince [[effect_ended]] adıyla birlikte birer kez gönderilir.
- [[active_items()]] çalışan etkilerin adlarını eklenme sırasıyla verir.

Aynı [[Effect]] nesnesi başka bir karaktere de verilecek. Biri içince öbürünün süresi değişmesin.`,
    b: R`
class Effect extends Resource:
	@export var name: String
	@export var duration: float
	@export var multiplier: float = 1.0

	func _init(a: String = "", s: float = 0.0, c: float = 1.0):
		pass

class Character:
	signal effect_started(name)
	signal effect_ended(name)

	var base_speed := 100.0
	var speed: float

	func add_effect(e: Effect) -> void:
		pass

	func update(delta: float) -> void:
		pass

	func active_items() -> Array[String]:
		return []
`,
    z: R`
class Effect extends Resource:
	@export var name: String
	@export var duration: float
	@export var multiplier: float = 1.0

	func _init(a: String = "", s: float = 0.0, c: float = 1.0):
		name = a
		duration = s
		multiplier = c

class Character:
	signal effect_started(name)
	signal effect_ended(name)

	var base_speed := 100.0
	var _active: Array[Dictionary] = []
	var speed: float:
		get:
			var h := base_speed
			for a in _active:
				h *= a["effect"].multiplier
			return h

	func add_effect(e: Effect) -> void:
		for a in _active:
			if a["effect"].name == e.name:
				a["remaining"] = e.duration
				return
		_active.append({"effect": e, "remaining": e.duration})
		effect_started.emit(e.name)

	func update(delta: float) -> void:
		for a in _active:
			a["remaining"] -= delta
		var finished_ones := _active.filter(func(a): return a["remaining"] <= 0.0)
		_active = _active.filter(func(a): return a["remaining"] > 0.0)
		for b in finished_ones:
			effect_ended.emit(b["effect"].name)

	func active_items() -> Array[String]:
		var names: Array[String] = []
		for a in _active:
			names.append(a["effect"].name)
		return names
`,
    i: [
      'Kalan süreyi Effect\'in içine yazma. Karakterin kendi listesinde tut: [[{"effect": e, "remaining": e.duration}]].',
      "Listeyi gezerken eleman silme. Önce hepsini azalt. Bitenleri [[filter]] ile ayrı bir listeye al, kalanları da [[filter]] ile tut. Signal'leri en son gönder.",
      '[[speed]] için getter yaz. [[base_speed]] ile başla, her etkinin [[multiplier]] değeriyle çarp.',
    ],
    t: [
      [
        'var k = Character.new()\nk.add_effect(Effect.new("speed", 2.0, 1.5))\nreturn [k.speed, k.active_items()]',
        '[150.0, ["speed"]]',
        'Etki hızı değiştirir',
      ],
      [
        'var k = Character.new()\nk.add_effect(Effect.new("speed", 2.0, 1.5))\nk.add_effect(Effect.new("ice", 2.0, 0.5))\nreturn k.speed',
        '75.0',
        'Çarpanlar birikir',
      ],
      [
        'var k = Character.new()\nk.add_effect(Effect.new("speed", 1.0, 2.0))\nk.update(0.5)\nk.update(0.5)\nreturn [k.speed, k.active_items().size()]',
        '[100.0, 0]',
        'Süresi dolunca biter',
      ],
      [
        'var g = []\nvar k = Character.new()\nk.effect_started.connect(func(a): g.append("+" + a))\nk.effect_ended.connect(func(a): g.append("-" + a))\nk.add_effect(Effect.new("a", 1.0))\nk.add_effect(Effect.new("a", 1.0))\nk.update(2.0)\nk.update(2.0)\nreturn g',
        '["+a", "-a"]',
        "Signal'ler birer kez",
      ],
      [
        'var k = Character.new()\nk.add_effect(Effect.new("a", 1.0))\nk.update(0.75)\nk.add_effect(Effect.new("a", 1.0))\nk.update(0.75)\nreturn k.active_items()',
        '["a"]',
        'Yeniden alınca süre tazelenir',
      ],
      [
        'var e = Effect.new("a", 1.0)\nvar k = Character.new()\nvar m = Character.new()\nk.add_effect(e)\nm.add_effect(e)\nk.update(5.0)\nreturn [k.active_items().size(), m.active_items().size(), e.duration]',
        '[0, 1, 1.0]',
        'Paylaşılan etki bozulmaz',
      ],
      [
        'var k = Character.new()\nk.add_effect(Effect.new("a", 1.0))\nk.update(0.5)\nk.add_effect(Effect.new("a", 1.0))\nk.update(1.0)\nreturn k.active_items().size()',
        '0',
        'Süre eklenmez, tazelenir',
      ],
    ],
    ne: "Etkinin tarifini Etki'de, kalan süresini karakterde tuttun; başlayıp bitişini signal'le duyurdun.",
    oyun: 'Hız iksiri de yavaşlatan çamur da bu sistemle çalışır, sadece çarpanları farklıdır.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
