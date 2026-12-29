/* extra_quiz_advanced.js — akıllı tekrar için ek sorular (temiz kod, algoritma, oyun sistemleri, Godot sahneleri, kod okuma ve zindan).
   Biçim: curriculum.js içindeki EKSORU. Her konuda 2 çıktı tahmini, 2 hata avı, 2 kısa kod. */
(function (root) {
  'use strict';
  const E = root.EKSORU,
    R = String.raw;

  /* ---------------- Temiz kod ve tasarım ---------------- */

  E('erken', {
    c: [
      [
        R`
extends Node

func drink_potion(health):
	if health >= 100:
		print("canın dolu")
		return
	print("gluk gluk")

func _ready():
	drink_potion(100)
	drink_potion(60)
	print("devam")`,
        ['canın dolu\ngluk gluk\ndevam', 'canın dolu', 'canın dolu\ngluk gluk\ngluk gluk\ndevam', 'canın dolu\ndevam'],
        `[[return]] sadece içinde durduğu fonksiyonu bitirir. [[_ready]] kaldığı yerden sürer, ikinci iksir içilir.`,
      ],
      [
        R`
extends Node

func first_free(slots):
	for i in slots.size():
		if slots[i] == "":
			return i
	return -1

func _ready():
	print(first_free(["ok", "", ""]))
	print(first_free(["ok", "bow"]))`,
        ['1\n-1', '2\n-1', '1\n1', '1\n2\n-1'],
        `Döngünün içindeki [[return]] döngüyü de fonksiyonu da bitirir, o yüzden ilk boş yuva döner. Hiç bulamazsa en alttaki -1'e iner.`,
      ],
    ],
    h: [
      [
        R`
extends Node

var mana = 5

func cast_spell(cost):
	if mana < cost:
		print("mana yetmiyor")
		pass
	mana -= cost

func _ready():
	cast_spell(8)
	print(mana)`,
        8,
        '\t\treturn',
        'mana yetmiyor\n5',
        `[[pass]] hiçbir şey yapmaz, kod alttan akıp manayı yine düşer. Engelde fonksiyondan çıkmak için [[return]] gerekir.`,
      ],
      [
        R`
extends Node

func state_text(health):
	if health < 50:
		return "yaralı"
	if health <= 0:
		return "öldü"
	return "iyi"

func _ready():
	print(state_text(0))
	print(state_text(30))`,
        4,
        '\tif health > 0 and health < 50:',
        'öldü\nyaralı',
        `0 da 50'den küçük olduğu için ölü oyuncu ilk kapıdan "yaralı" diye çıkıyor. Dar şartı öne al ya da geniş şartı daralt.`,
      ],
    ],
    k: [
      [
        `[[func will_jump(on_ground, pay, stunned) -> bool]]: sersemse zıplayamaz. Yerdeyse zıplar. Havadaysa ancak [[pay]] 0'dan büyükse zıplar (kenardan yeni düşmüş).`,
        R`
extends Node

func will_jump(on_ground, pay, stunned) -> bool:
	return true`,
        R`
extends Node

func will_jump(on_ground, pay, stunned) -> bool:
	if stunned:
		return false
	if on_ground:
		return true
	return pay > 0.0`,
        [
          ['will_jump(true, 0.0, false)', 'true'],
          ['will_jump(true, 0.1, true)', 'false'],
          ['will_jump(false, 0.1, false)', 'true'],
          ['will_jump(false, 0.0, false)', 'false'],
        ],
      ],
      [
        `[[func all_dead(healths: Array) -> bool]]: canı 0'dan büyük birini gördüğün an [[false]] döndür. Kimse sağ kalmadıysa [[true]].`,
        R`
extends Node

func all_dead(healths: Array) -> bool:
	return false`,
        R`
extends Node

func all_dead(healths: Array) -> bool:
	for health in healths:
		if health > 0:
			return false
	return true`,
        [
          ['all_dead([0, 0])', 'true'],
          ['all_dead([0, 7, 0])', 'false'],
          ['all_dead([])', 'true'],
        ],
      ],
    ],
  });

  E('tipler', {
    c: [
      [
        R`
extends Node

func _ready():
	var speed: float = 10
	var amount: int = 7.9
	print(speed, " ", amount)`,
        ['10.0 7', '10 7.9', '10.0 8', '10 7'],
        `Değer, değişkenin tipine çevrilir. 10 float olunca 10.0 yazılır. 7.9 int'e girince küsuratı atılır, yuvarlanmaz.`,
      ],
      [
        R`
extends Node

func _ready():
	var box = 5
	box = "key"
	print(box, " ", box is String)`,
        ['key true', '5 false', 'key false', '5 true'],
        `Tip yazmadan [[var box = 5]] dersen kutuya sonradan her şey girer. [[:=]] kullansaydın Godot bu satırda seni durdururdu.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func _ready():
	var duration := 0
	for frame in 4:
		duration += 0.25
	print(duration)`,
        4,
        '\tvar duration := 0.0',
        '1.0',
        `[[:= 0]] tipi int yapar. Her karede eklenen 0.25'in küsuratı atılır, süre hep 0'da kalır. Zaman tutacaksan 0.0 ile başla.`,
      ],
      [
        R`
extends Node

func _ready():
	var piece = "12,7".split(",")
	var x: int = piece[0]
	print(x + 1)`,
        5,
        '\tvar x: int = int(piece[0])',
        '13',
        `[[split()]] sana metin verir, içinde rakam yazsa bile. int bir değişkene koymadan önce [[int()]] ile çevir.`,
      ],
    ],
    k: [
      [
        `[[func numbers(p: Array[String]) -> Array[int]]]: metinleri sayıya çevirip tipli dizi olarak döndür.`,
        R`
extends Node

func numbers(p: Array[String]) -> Array[int]:
	return []`,
        R`
extends Node

func numbers(p: Array[String]) -> Array[int]:
	var result: Array[int] = []
	for m in p:
		result.append(int(m))
	return result`,
        [
          ['numbers(["3", "40"])', '[3, 40]'],
          ['numbers([])', '[]'],
        ],
      ],
      [
        `[[bag]] eşya adından adede giden tipli bir sözlük. [[func add(name: String, n: int) -> void]] adedi artırsın, [[func amount(name: String) -> int]] kaç tane olduğunu söylesin (yoksa 0).`,
        R`
extends Node

var bag: Dictionary[String, int] = {}

func add(name: String, n: int) -> void:
	pass

func amount(name: String) -> int:
	return 0`,
        R`
extends Node

var bag: Dictionary[String, int] = {}

func add(name: String, n: int) -> void:
	bag[name] = amount(name) + n

func amount(name: String) -> int:
	return bag.get(name, 0)`,
        [
          ['add("ok", 3)\nadd("ok", 4)\nreturn amount("ok")', '7', 'Üst üste eklenir'],
          ['amount("bomb")', '0'],
        ],
      ],
    ],
  });

  E('referans', {
    c: [
      [
        R`
extends Node

func give_reward(bag, gold):
	bag.append("potion")
	gold += 50

func _ready():
	var bag = ["ok"]
	var gold = 10
	give_reward(bag, gold)
	print(bag.size(), " ", gold)`,
        ['2 10', '2 60', '1 10', '1 60'],
        `Dizi referansla gider, içeride eklenen iksir dışarıda da görünür. Sayı kopyalanır, fonksiyon kendi kopyasını artırıp atar.`,
      ],
      [
        R`
extends Node

func new_list(d):
	d = []

func clear_all(d):
	d.clear()

func _ready():
	var bullets = [1, 2, 3]
	new_list(bullets)
	print(bullets.size())
	clear_all(bullets)
	print(bullets.size())`,
        ['3\n0', '0\n0', '3\n3'],
        `[[d = []]] sadece içerideki adı başka bir diziye bağlar, dışarısı habersiz kalır. [[clear()]] ise ortak dizinin kendisini boşaltır.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func _ready():
	var position = [0, 0]
	var trail = []
	for i in 3:
		position[0] += 1
		trail.append(position)
	print(trail)`,
        8,
        '\t\ttrail.append(position.duplicate())',
        '[[1, 0], [2, 0], [3, 0]]',
        `İze üç kez aynı diziyi koydun, hepsi son konumu gösteriyor. O anı saklamak istiyorsan kopyasını ekle.`,
      ],
      [
        R`
extends Node

func _ready():
	var player = {"pos": Vector2(5, 0)}
	var pos = player["pos"]
	pos.x += 10
	print(player["pos"])`,
        6,
        '\tplayer["pos"].x += 10',
        '(15.0, 0.0)',
        `Vector2 değerle kopyalanır. [[pos]] ayrı bir kopya, onu kaydırınca oyuncu kıpırdamaz. Sözlükteki değeri değiştir.`,
      ],
    ],
    k: [
      [
        `[[func preview(player, damage: int) -> Dictionary]]: [[health]] değeri hasar kadar azalmış bir kopya döndür. Bu sadece önizleme, gerçek oyuncu aynı kalsın.`,
        R`
extends Node

func preview(player, damage: int) -> Dictionary:
	return player`,
        R`
extends Node

func preview(player, damage: int) -> Dictionary:
	var copy = player.duplicate()
	copy["health"] -= damage
	return copy`,
        [
          ['preview({"health": 50}, 20)["health"]', '30'],
          ['var o = {"health": 50}\npreview(o, 20)\nreturn o["health"]', '50', 'Gerçek oyuncu değişmez'],
        ],
      ],
      [
        `[[func duplicate_items(wave: Array, n: int) -> Array]]: düşman sözlüklerinden oluşan dalganın n kopyasını bir dizide döndür. Bir kopyadaki düşmana vurunca ötekiler etkilenmesin.`,
        R`
extends Node

func duplicate_items(wave: Array, n: int) -> Array:
	return [wave]`,
        R`
extends Node

func duplicate_items(wave: Array, n: int) -> Array:
	var result = []
	for i in n:
		result.append(wave.duplicate(true))
	return result`,
        [
          ['duplicate_items([{"health": 5}], 3).size()', '3'],
          [
            'var k = duplicate_items([{"health": 5}], 2)\nk[0][0]["health"] = 1\nreturn k[1][0]["health"]',
            '5',
            'Kopyalar bağımsız',
          ],
        ],
      ],
    ],
  });

  E('filtre', {
    c: [
      [
        R`
func _ready():
	var n = 0
	var f = func(): n += 1
	f.call()
	f.call()
	print(n)`,
        ['0', '2', '1'],
        'Lambda, [[n]] sayısının o anki kopyasını yakalar; dışarıdaki değişmez. Paylaşmak istersen dizi, sözlük ya da sınıf alanı kullan.',
      ],
    ],
    h: [
      [
        R`
func _ready():
	var d = [3, 1, 2]
	d.sort_custom(func(a, b): return a - b)
	print(d)`,
        3,
        '\td.sort_custom(func(a, b): return a < b)',
        '[1, 2, 3]',
        '[[sort_custom]] sayı değil true/false bekler: a önce mi gelmeli?',
      ],
    ],
    k: [
      [
        '[[func best(d: Array, score: Callable) -> Variant]]: [[score.call(x)]] değeri en yüksek olan elemanı döndür (dizi boş değil).',
        'func best(d: Array, score: Callable) -> Variant:\n\treturn null',
        'func best(d: Array, score: Callable) -> Variant:\n\tvar best_item = d[0]\n\tfor x in d:\n\t\tif score.call(x) > score.call(best_item):\n\t\t\tbest_item = x\n\treturn best_item',
        [
          ['best([3, 9, 4], func(x): return x)', '9'],
          ['best([3, 9, 4], func(x): return -x)', '3'],
          ['best(["a", "abc", "ab"], func(s): return s.length())', '"abc"'],
        ],
      ],
    ],
  });

  E('filtre', {
    c: [
      [
        R`
extends Node

func hit(target, power):
	print(target, " -", power)

func _ready():
	var attack = hit.bind(7)
	attack.call("orc")
	attack.call("slime")`,
        ['orc -7\nslime -7', '7 -orc\n7 -slime', 'orc -7', 'orc -slime'],
        `[[bind(7)]] değeri sona ekler, yani [[power]] hep 7. Hedefi her çağrıda sen verirsin.`,
      ],
      [
        R`
extends Node

func _ready():
	var strikes = [5, 12, 8]
	var t = strikes.filter(
		func(v): return v > 6).reduce(
		func(top, v): return top + v, 100)
	print(t)`,
        ['120', '20', '125', '100'],
        `Önce 5 elenir, geriye 12 ve 8 kalır. [[reduce]] toplamaya verdiğin 100'den başlar: 100 + 12 + 8.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func twice(x):
	return x * 2

func _ready():
	var power = [4, 5]
	print(power.map(twice()))`,
        8,
        '\tprint(power.map(twice))',
        '[8, 10]',
        `Parantez koyarsan fonksiyonu o anda çağırırsın, üstelik argümansız. [[map]] fonksiyonun kendisini istiyor, adını yaz yeter.`,
      ],
      [
        R`
extends Node

func _ready():
	var price = [10, 20]
	var raised_price = price.map(
		func(f): f * 3)
	print(raised_price)`,
        6,
        '\t\tfunc(f): return f * 3)',
        '[30, 60]',
        `Lambda da fonksiyon, sonucu [[return]] ile vermen gerekir. Yazmazsan hesap yapılıp atılır, dizi null dolar.`,
      ],
    ],
    k: [
      [
        `[[func repeat_text(n: int, f: Callable) -> Array]]: [[f]]'yi 0'dan n - 1'e kadar her sayıyla çağır, sonuçları sırayla diziye koy.`,
        R`
extends Node

func repeat_text(n: int, f: Callable) -> Array:
	return []`,
        R`
extends Node

func repeat_text(n: int, f: Callable) -> Array:
	var result = []
	for i in n:
		result.append(f.call(i))
	return result`,
        [
          ['repeat_text(3, func(i): return i * 10)', '[0, 10, 20]'],
          ['repeat_text(0, func(i): return i)', '[]'],
        ],
      ],
      [
        `[[func count_items(d: Array, condition: Callable) -> int]]: [[condition]] kaç eleman için [[true]] diyor?`,
        R`
extends Node

func count_items(d: Array, condition: Callable) -> int:
	return d.size()`,
        R`
extends Node

func count_items(d: Array, condition: Callable) -> int:
	var n = 0
	for x in d:
		if condition.call(x):
			n += 1
	return n`,
        [
          ['count_items([3, 0, 9, 0], func(c): return c == 0)', '2'],
          ['count_items(["ok", "bow"], func(a): return a == "axe")', '0'],
        ],
      ],
    ],
  });

  E('ozellik', {
    c: [
      [
        R`
extends Node

var health := 40
var wounded: bool:
	get:
		return health < 30

func _ready():
	print(wounded)
	health -= 15
	print(wounded)`,
        ['false\ntrue', 'false\nfalse', 'true\ntrue', 'true\nfalse'],
        `Getter değeri saklamaz, her okuyuşta yeniden bakar. Can 25'e inince [[wounded]] kendiliğinden true olur.`,
      ],
      [
        R`
extends Node

var fuel := 90:
	set(v):
		fuel = mini(v, 100)

func _ready():
	fuel += 30
	fuel -= 5
	print(fuel)`,
        ['95', '115', '100', '90'],
        `[[+=]] de setter'dan geçer. 120 yazmak istersin, depo 100'de kalır, sonra 5 düşer.`,
      ],
    ],
    h: [
      [
        R`
extends Node

var speed := 0:
	set(v):
		v = clampi(v, 0, 300)

func _ready():
	speed = 450
	print(speed)`,
        5,
        '\t\tspeed = clampi(v, 0, 300)',
        '300',
        `Sınırlanan sayı [[v]]'de kalmış, [[speed]]'e yazan yok. Setter'ın içinde değişkenin kendisine atama yapmazsan değer hiç değişmez.`,
      ],
      [
        R`
extends Node

signal changed(v)
var level := 1:
	set(v):
		if v < level:
			return
		level = v
		changed.emit(v)

func _ready():
	changed.connect(func(v): print("lv ", v))
	level = 1
	level = 2`,
        6,
        '\t\tif v == level:',
        'lv 2',
        `Seviye 1'ken yine 1 yazılıyor ve "seviye atladın" signal'i boşuna çıkıyor. Değer aynıysa haber verme.`,
      ],
    ],
    k: [
      [
        `[[var xp := 0]] hazır. [[var level: int]] için getter yaz: her 100 xp bir seviye, başlangıç seviyesi 1.`,
        R`
extends Node

var xp := 0
var level: int:
	get:
		return 1`,
        R`
extends Node

var xp := 0
var level: int:
	get:
		return xp / 100 + 1`,
        [
          ['level', '1'],
          ['xp = 250\nreturn level', '3', '250 xp'],
          ['xp = 99\nreturn level', '1', '99 xp yetmez'],
        ],
      ],
      [
        `[[heat]] için setter yaz: 0'ın altına inmesin. 100'e ulaşınca silah patlasın, yani [[exploded]] yayılsın ve ısı 0'a dönsün.`,
        R`
extends Node

signal exploded
var heat := 0:
	set(v):
		heat = v`,
        R`
extends Node

signal exploded
var heat := 0:
	set(v):
		heat = maxi(v, 0)
		if heat >= 100:
			heat = 0
			exploded.emit()`,
        [
          [
            'var g = []\nexploded.connect(func(): g.append(1))\nheat += 60\nheat += 60\nreturn [g.size(), heat]',
            '[1, 0]',
            'Bir kez patlar, ısı 0 olur',
          ],
          ['heat = -20\nreturn heat', '0', 'Eksiye inmez'],
          ['heat = 70\nreturn heat', '70', 'Arada dokunmaz'],
        ],
      ],
    ],
  });

  E('kalitim', {
    c: [
      [
        R`
extends Node

class Enemy:
	func reward(): return 10

class Golden extends Enemy:
	func reward(): return super() + 25

func _ready():
	var t = 0
	for d in [Enemy.new(), Golden.new()]:
		t += d.reward()
	print(t)`,
        ['45', '35', '20', '60'],
        `Düz düşman 10 verir. Altınlı önce [[super()]] ile 10'u alır, üstüne 25 koyar. Döngü kimin ne olduğunu sormaz.`,
      ],
      [
        R`
extends Node

class Enemy:
	var health = 10

class Boss extends Enemy:
	pass

func _ready():
	var d = Enemy.new()
	var b = Boss.new()
	print(b is Enemy, " ", d is Boss)`,
        ['true false', 'false false', 'true true', 'false true'],
        `Her Boss bir Düşman'dır, her Düşman Boss olmaz. [[is]] üst sınıfa da evet der.`,
      ],
    ],
    h: [
      [
        R`
extends Node

class Weapon:
	var power = 1
	func _init(g):
		power = g

class Axe extends Weapon:
	func _init():
		pass

func _ready():
	print(Axe.new().power)`,
        10,
        '\t\tsuper(12)',
        '12',
        `Alt sınıfın kendi [[_init]]'i var, üsttekini senin çağırman gerekiyor. Çağırmazsan güç varsayılan 1'de kalır, hata da görmezsin.`,
      ],
      [
        R`
extends Node

class Chest:
	func reward(): return "gold"

class Trap extends Chest:
	func rewarded(): return "bomb"

func _ready():
	print(Trap.new().reward())`,
        7,
        '\tfunc reward(): return "bomb"',
        'bomb',
        `Ezmek için ad harfi harfine aynı olmalı. [[rewarded]] yepyeni bir fonksiyon sayılır, [[reward()]] üst sınıftakini çalıştırır.`,
      ],
    ],
    k: [
      [
        `[[class Creature]] hazır. [[class Armored extends Creature]]: gelen hasarın yarısını alsın (int bölme). Asıl işi [[super]] yapsın.`,
        R`
extends Node

class Creature:
	var health := 10
	func take_damage(n: int) -> void:
		health -= n

class Armored extends Creature:
	pass`,
        R`
extends Node

class Creature:
	var health := 10
	func take_damage(n: int) -> void:
		health -= n

class Armored extends Creature:
	func take_damage(n: int) -> void:
		super(n / 2)`,
        [
          ['var z = Armored.new()\nz.take_damage(8)\nreturn z.health', '6', '8 hasar, 4 can'],
          ['var c = Creature.new()\nc.take_damage(8)\nreturn c.health', '2', 'Zırhsız aynı kalır'],
        ],
      ],
      [
        `[[func count_bosses(d: Array) -> int]]: listede kaç Boss var? Boss'tan türeyenler de sayılsın.`,
        R`
extends Node

class Orc:
	var health := 10

class Boss extends Orc:
	pass

class FinalBoss extends Boss:
	pass

func count_bosses(d: Array) -> int:
	return d.size()`,
        R`
extends Node

class Orc:
	var health := 10

class Boss extends Orc:
	pass

class FinalBoss extends Boss:
	pass

func count_bosses(d: Array) -> int:
	var n = 0
	for x in d:
		if x is Boss:
			n += 1
	return n`,
        [
          ['count_bosses([Orc.new(), Boss.new(), Orc.new()])', '1'],
          ['count_bosses([FinalBoss.new(), Boss.new()])', '2'],
        ],
      ],
    ],
  });

  E('bilesen', {
    c: [
      [
        R`
extends Node

class Health:
	var value = 10

class Enemy:
	var health := Health.new()

func _ready():
	var a = Enemy.new()
	var b = Enemy.new()
	a.health.value -= 4
	print(a.health.value, " ", b.health.value)`,
        ['6 10', '6 6', '10 10', '10 6'],
        `Her düşman kurulurken kendi [[Health]] component'ini yaratır. Birine vurunca öteki etkilenmez.`,
      ],
      [
        R`
extends Node

class Safe:
	var gold = 0

class Player:
	var safe
	func _init(k): safe = k

func _ready():
	var shared = Safe.new()
	var ali = Player.new(shared)
	var ece = Player.new(shared)
	ali.safe.gold += 30
	ece.safe.gold += 20
	print(ali.safe.gold)`,
        ['50', '30', '20', '0'],
        `İkisine de aynı kasayı verdin, co-op oyunda ortak cüzdan böyle kurulur. Ayrı olsun istesen her birine [[Safe.new()]] verirdin.`,
      ],
    ],
    h: [
      [
        R`
extends Node

class Health:
	signal finished
	func finish(): finished.emit()

func _ready():
	var orc = Health.new()
	var barrel = Health.new()
	orc.finished.connect(
		func(): print("ork öldü"))
	orc.finished.connect(
		func(): print("fıçı patladı"))
	barrel.finish()`,
        12,
        '\tbarrel.finished.connect(',
        'fıçı patladı',
        `Kopyala yapıştır kazası: fıçının işi orkun signal'ine bağlanmış. Fıçı bitince kimse dinlemiyor.`,
      ],
      [
        R`
extends Node

class Health:
	var value = 10

func _ready():
	var health = Health.new()
	var orcs = []
	for i in 2:
		orcs.append({"health": health})
	orcs[0]["health"].value -= 3
	print(orcs[1]["health"].value)`,
        10,
        '\t\torcs.append({"health": Health.new()})',
        '10',
        `Döngüden önce tek bir [[Health]] yaratılmış, iki ork onu paylaşıyor. Her orka döngünün içinde yenisini ver.`,
      ],
    ],
    k: [
      [
        `[[class Cooldown]]: yeteneklere takılacak bir component. [[use()]] süreyi başlatır, [[update(delta)]] azaltır, [[ready_items()]] süre bittiyse [[true]] der. İlk başta hazır.`,
        R`
extends Node

class Cooldown:
	var duration: float
	var remaining := 0.0
	func _init(s: float): duration = s
	func ready_items() -> bool:
		return true
	func use() -> void:
		pass
	func update(delta: float) -> void:
		pass`,
        R`
extends Node

class Cooldown:
	var duration: float
	var remaining := 0.0
	func _init(s: float): duration = s
	func ready_items() -> bool:
		return remaining <= 0.0
	func use() -> void:
		remaining = duration
	func update(delta: float) -> void:
		remaining -= delta`,
        [
          ['Cooldown.new(2.0).ready_items()', 'true'],
          [
            'var b = Cooldown.new(2.0)\nb.use()\nb.update(1.5)\nreturn b.ready_items()',
            'false',
            '1.5 saniye sonra hazır olmaz',
          ],
          [
            'var b = Cooldown.new(2.0)\nb.use()\nb.update(1.5)\nb.update(1.5)\nreturn b.ready_items()',
            'true',
            '3 saniye sonra hazır',
          ],
        ],
      ],
      [
        `[[class Lock]] hazır. [[class Door]]'un [[lock_left]] adında bir Kilit'i ve başta false olan [[is_open]] alanı olsun. Kilit çözülünce [[is_open]] true olsun.`,
        R`
extends Node

class Lock:
	signal solved
	func solve(): solved.emit()

class Door:
	var lock_left := Lock.new()
	var is_open := false`,
        R`
extends Node

class Lock:
	signal solved
	func solve(): solved.emit()

class Door:
	var lock_left := Lock.new()
	var is_open := false
	func _init():
		lock_left.solved.connect(_open)
	func _open():
		is_open = true`,
        [
          ['var k = Door.new()\nk.lock_left.solve()\nreturn k.is_open', 'true', 'Çözülünce açılır'],
          ['Door.new().is_open', 'false'],
        ],
      ],
    ],
  });

  E('kaynak', {
    c: [
      [
        R`
extends Node

class Item extends Resource:
	@export var name := "?"
	@export var price := 10

func _ready():
	var a = Item.new()
	a.name = "potion"
	var b = Item.new()
	b.price = 80
	print(a.name, " ", a.price)
	print(b.name, " ", b.price)`,
        ['potion 10\n? 80', 'potion 80\npotion 80', 'potion 10\npotion 80', '? 10\n? 80'],
        `Her [[new()]] ayrı bir kaynak yaratır. Doldurmadığın alanlar tarifte yazan varsayılanı taşır.`,
      ],
      [
        R`
extends Node

class Data extends Resource:
	@export var max_value := 30

class Slime:
	var data
	var health
	func _init(v):
		data = v
		health = v.max_value

func _ready():
	var v = Data.new()
	var s = Slime.new(v)
	v.max_value = 50
	print(s.health, " ", s.data.max_value)`,
        ['30 50', '50 50', '30 30', '50 30'],
        `[[health]] doğarken kopyalanan bir sayı, 30'da kalır. [[data]] ise ortak tarifi gösterir, oradaki değişikliği anında görür.`,
      ],
    ],
    h: [
      [
        R`
extends Node

class Data extends Resource:
	@export var max_value := 40

class Orc:
	var data := Data.new()
	var health := 40
	func hit(n):
		data.max_value -= n

func _ready():
	var o = Orc.new()
	o.hit(15)
	print(o.health, "/", o.data.max_value)`,
        10,
        '\t\thealth -= n',
        '25/40',
        `Hasar tarife yazılıyor, can çubuğu 40/25 gibi tuhaf bir şey gösteriyor. Tarif sabit kalsın, değişen canı nesne tutsun.`,
      ],
      [
        R`
extends Node

class Data extends Resource:
	@export var max_value := 10

class Boss:
	var health
	func _init(v):
		health = 10

func _ready():
	var v = Data.new()
	v.max_value = 500
	print(Boss.new(v).health)`,
        9,
        '\t\thealth = v.max_value',
        '500',
        `Can koda gömülü kalmış, Denetçi'de 500 yazman boşuna. Sayı tariften okunmazsa oyunu dengelerken hangi dosyayı değiştireceğini şaşırırsın.`,
      ],
    ],
    k: [
      [
        `[[class BulletData extends Resource]]: Denetçi'de görünen ve [[duplicate()]] ile taşınan iki alan yaz. [[damage: int]] başta 5, [[speed: float]] başta 300.0.`,
        R`
extends Node

class BulletData extends Resource:
	var damage: int = 5`,
        R`
extends Node

class BulletData extends Resource:
	@export var damage: int = 5
	@export var speed: float = 300.0`,
        [
          ['var m = BulletData.new()\nreturn [m.damage, m.speed]', '[5, 300.0]', 'Varsayılanlar'],
          [
            'var m = BulletData.new()\nm.damage = 8\nm.speed = 90.0\nvar k = m.duplicate()\nreturn [k.damage, k.speed]',
            '[8, 90.0]',
            'Kopyaya geçer',
          ],
        ],
      ],
      [
        `[[func spawn(v: Data, n: int) -> Array]]: aynı tarifi paylaşan n tane [[Slime]] üret. Birine vurunca ötekilerin canı düşmesin.`,
        R`
extends Node

class Data extends Resource:
	@export var max_value := 20

class Slime:
	var data: Data
	var health: int
	func _init(v: Data):
		data = v
		health = v.max_value

func spawn(v: Data, n: int) -> Array:
	return []`,
        R`
extends Node

class Data extends Resource:
	@export var max_value := 20

class Slime:
	var data: Data
	var health: int
	func _init(v: Data):
		data = v
		health = v.max_value

func spawn(v: Data, n: int) -> Array:
	var herd = []
	for i in n:
		herd.append(Slime.new(v))
	return herd`,
        [
          ['spawn(Data.new(), 3).size()', '3'],
          [
            'var s = spawn(Data.new(), 2)\ns[0].health -= 5\nreturn [s[0].health, s[1].health]',
            '[15, 20]',
            'Canlar ayrı',
          ],
          ['var s = spawn(Data.new(), 2)\nreturn s[0].data == s[1].data', 'true', 'Tarif ortak'],
        ],
      ],
    ],
  });

  /* ---------------- Algoritmalar ---------------- */

  E('kabarcik', {
    c: [
      [
        R`
extends Node

func _ready():
	var d = [3, 2, 1]
	var swap = 0
	for pass_no in 2:
		for i in 2:
			if d[i] > d[i + 1]:
				var g = d[i]
				d[i] = d[i + 1]
				d[i + 1] = g
				swap += 1
	print(swap)`,
        ['3', '2', '4', '1'],
        `İlk turda 3 iki kez sağa kayar: [2, 1, 3]. İkinci turda sadece 2 ile 1 yer değiştirir. Ters dizi en çok takas isteyen dizidir.`,
      ],
      [
        R`
extends Node

func _ready():
	var facing = 0
	for pass_no in range(3):
		for i in range(3 - pass_no):
			facing += 1
	print(facing)`,
        ['6', '9', '3', '12'],
        `Her tur sondaki bir eleman yerine oturur, bir sonraki tur bir eksik bakar: 3 + 2 + 1. 4 elemanlı dizide işin tamamı bu.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func pass_no(d):
	for i in d.size():
		if d[i] > d[i + 1]:
			var g = d[i]
			d[i] = d[i + 1]
			d[i + 1] = g
	return d

func _ready():
	print(pass_no([9, 4, 6]))`,
        4,
        '\tfor i in d.size() - 1:',
        '[4, 6, 9]',
        `Son elemanın sağında kimse yok, [[d[i + 1]]] orada dizinin dışına taşar. Komşuya bakan döngü bir eksik döner.`,
      ],
      [
        R`
extends Node

func sort_list(d):
	for pass_no in d.size() - 1:
		var changed = false
		for i in d.size() - 1:
			if d[i] > d[i + 1]:
				var g = d[i]
				d[i] = d[i + 1]
				d[i + 1] = g
				changed = true
		if changed: break
	return d

func _ready():
	print(sort_list([3, 2, 1]))`,
        12,
        '\t\tif not changed: break',
        '[1, 2, 3]',
        `Erken çıkış ters kurulmuş, ilk takastan sonra pes ediyor. Ancak hiç takas olmayan turda dizi sıralı demektir.`,
      ],
    ],
    k: [
      [
        `[[func bring_to_front(d: Array, i: int) -> Array]]: hamle sırasında i. savaşçıyı solundakiyle yer değiştir ve diziyi döndür. i 0 ise zaten en önde, dokunma.`,
        R`
extends Node

func bring_to_front(d: Array, i: int) -> Array:
	return d`,
        R`
extends Node

func bring_to_front(d: Array, i: int) -> Array:
	if i > 0:
		var g = d[i]
		d[i] = d[i - 1]
		d[i - 1] = g
	return d`,
        [
          ['bring_to_front(["orc", "island", "elf"], 2)', '["orc", "elf", "island"]'],
          ['bring_to_front(["orc", "island"], 0)', '["orc", "island"]'],
        ],
      ],
      [
        `[[func leaders(d: Array) -> Array]]: elemanlar [[["Ada", 50]]] gibi. Kabarcık yöntemiyle puanı yüksek olanı başa getir. [[sort]] kullanma.`,
        R`
extends Node

func leaders(d: Array) -> Array:
	return d`,
        R`
extends Node

func leaders(d: Array) -> Array:
	for pass_no in d.size() - 1:
		for i in d.size() - 1:
			if d[i][1] < d[i + 1][1]:
				var g = d[i]
				d[i] = d[i + 1]
				d[i + 1] = g
	return d`,
        [
          ['leaders([["Ada", 10], ["Can", 40], ["Ece", 25]])', '[["Can", 40], ["Ece", 25], ["Ada", 10]]'],
          ['leaders([["Ada", 5]])', '[["Ada", 5]]'],
          ['leaders([["Ada", 1], ["Health", 2], ["Ece", 3]])', '[["Ece", 3], ["Health", 2], ["Ada", 1]]'],
        ],
      ],
    ],
  });

  E('ikili', {
    c: [
      [
        R`
extends Node

func _ready():
	var d = [2, 5, 8, 11, 14, 17, 20]
	var left = 0
	var right = 6
	while left <= right:
		var o = (left + right) / 2
		print(d[o])
		if d[o] == 14: break
		if d[o] < 14: left = o + 1
		else: right = o - 1`,
        ['11\n17\n14', '11\n14', '2\n5\n8\n11\n14', '11\n17\n20\n14'],
        `Ortadaki 11 küçük kaldı, sol yarı gitti. Sağ yarının ortası 17 büyük geldi, geriye tek aday olarak 14 kaldı.`,
      ],
      [
        R`
extends Node

func _ready():
	var low = 0
	var high = 10
	while low < high:
		var ok = (low + high) / 2
		if ok * 15 >= 70:
			high = ok
		else:
			low = ok + 1
	print(low)`,
        ['5', '4', '10', '7'],
        `Canı 70 olan boss'a her ok 15 vuruyor, "kaç ok yeter?" diye arıyorsun. 4 ok 60 eder, 5 ok 75. Aralık tam o sınırda kapanır.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func search(d, target):
	var left = 0
	var right = d.size()
	while left <= right:
		var o = (left + right) / 2
		if d[o] == target: return o
		if d[o] < target: left = o + 1
		else: right = o - 1
	return -1

func _ready():
	print(search([1, 3, 5], 8))`,
        5,
        '\tvar right = d.size() - 1',
        '-1',
        `Son indeks [[size() - 1]]. Büyük bir şey arayınca [[o]] dizinin dışına çıkıyor ve oyun patlıyor. Küçük sayılarda fark etmezdin.`,
      ],
      [
        R`
extends Node

func search(d, target):
	var left = 0
	var right = d.size() - 1
	while left <= right:
		var o = (left + right) / 2
		if d[o] == target: return o
		if d[o] < target: right = o - 1
		else: left = o + 1
	return -1

func _ready():
	print(search([10, 20, 30, 40], 40))`,
        9,
        '\t\tif d[o] > target: right = o - 1',
        '3',
        `Ortadaki küçükse hedef sağdadır, sen sağ yarıyı atıyorsun. Yön ters olunca var olan eleman bile bulunmaz.`,
      ],
    ],
    k: [
      [
        `[[func guesses_needed(hidden_value: int) -> int]]: 1 ile 100 arasında tutulan sayıyı hep ortayı söyleyerek arıyorsun. Kaçıncı tahminde bulursun? (İlk tahmin 50.)`,
        R`
extends Node

func guesses_needed(hidden_value: int) -> int:
	return 0`,
        R`
extends Node

func guesses_needed(hidden_value: int) -> int:
	var low = 1
	var high = 100
	var n = 1
	while (low + high) / 2 != hidden_value:
		var o = (low + high) / 2
		if o < hidden_value: low = o + 1
		else: high = o - 1
		n += 1
	return n`,
        [
          ['guesses_needed(50)', '1'],
          ['guesses_needed(75)', '2'],
          ['guesses_needed(100)', '7'],
        ],
      ],
      [
        `[[func find_rank(d: Array, score: int) -> int]]: skor tablosu büyükten küçüğe sıralı. Binary search'le skorun indeksini bul, yoksa -1.`,
        R`
extends Node

func find_rank(d: Array, score: int) -> int:
	return -1`,
        R`
extends Node

func find_rank(d: Array, score: int) -> int:
	var left = 0
	var right = d.size() - 1
	while left <= right:
		var o = (left + right) / 2
		if d[o] == score: return o
		if d[o] > score: left = o + 1
		else: right = o - 1
	return -1`,
        [
          ['find_rank([90, 70, 40, 10], 10)', '3'],
          ['find_rank([90, 70, 40, 10], 90)', '0'],
          ['find_rank([90, 70], 80)', '-1'],
        ],
      ],
    ],
  });

  E('ozyineleme', {
    c: [
      [
        R`
extends Node

func go_down(floor_no):
	if floor_no == 0:
		print("zemin")
		return
	print("in ", floor_no)
	go_down(floor_no - 1)
	print("çık ", floor_no)

func _ready():
	go_down(2)`,
        [
          'in 2\nin 1\nzemin\nçık 1\nçık 2',
          'in 2\nin 1\nzemin\nçık 2\nçık 1',
          'in 2\nçık 2\nin 1\nçık 1\nzemin',
          'in 2\nin 1\nzemin',
        ],
        `Çağrıdan sonraki satır, içerideki çağrı bitince çalışır. En son giren ilk çıkar, dönüş sırası terstir.`,
      ],
      [
        R`
extends Node

func sum_all(d):
	var t = 0
	for x in d:
		if x is Array: t += sum_all(x)
		else: t += x
	return t

func _ready():
	print(sum_all([1, [2, 3], [[4]]]))`,
        ['10', '1', '6', '3'],
        `Kesenin içinde kese varsa fonksiyon onu da kendine sorar. Kaç kat iç içe olduğu fark etmez: 1 + 5 + 4.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func count_boxes(box):
	var n = 1
	for inner in box:
		count_boxes(inner)
	return n

func _ready():
	print(count_boxes([[], [[]]]))`,
        6,
        '\t\tn += count_boxes(inner)',
        '4',
        `İçerideki kutular sayılıyor ama sonuç hiçbir yere eklenmiyor. Özyineli çağrının cevabını kullanmazsan çöpe gider.`,
      ],
      [
        R`
extends Node

var memo = {}

func path(x, y):
	if x == 0 or y == 0:
		return 1
	var k = x + y
	if not memo.has(k):
		memo[k] = path(x - 1, y) + path(x, y - 1)
	return memo[k]

func _ready():
	print(path(3, 2))`,
        8,
        '\tvar k = Vector2i(x, y)',
        '10',
        `(3, 1) ile (2, 2) aynı toplamı veriyor, biri ötekinin cevabını okuyor. Hafızanın anahtarı bütün parametreleri ayırt etmeli.`,
      ],
    ],
    k: [
      [
        `Zincirleme bomba: gücü g olan bomba patlayınca gücü g - 1 olan iki bomba saçar, gücü 0 olan patlamaz. [[func explosion(g: int) -> int]]: toplam kaç patlama olur?`,
        R`
extends Node

func explosion(g: int) -> int:
	return 1`,
        R`
extends Node

func explosion(g: int) -> int:
	if g == 0:
		return 0
	return 1 + 2 * explosion(g - 1)`,
        [
          ['explosion(0)', '0'],
          ['explosion(1)', '1'],
          ['explosion(3)', '7'],
        ],
      ],
      [
        `Ekranı boşluk kalmadan kaplayan en büyük kare tile'ı arıyorsun. [[func tile(a: int, b: int) -> int]]: b 0 ise cevap a, yoksa aynı soruyu b ve [[a % b]] ile sor.`,
        R`
extends Node

func tile(a: int, b: int) -> int:
	return a`,
        R`
extends Node

func tile(a: int, b: int) -> int:
	if b == 0:
		return a
	return tile(b, a % b)`,
        [
          ['tile(24, 18)', '6'],
          ['tile(320, 180)', '20'],
          ['tile(7, 0)', '7'],
        ],
      ],
    ],
  });

  E('komsu', {
    c: [
      [
        R`
extends Node

func _ready():
	var g = [["a", "b", "c"], ["d", "e", "f"]]
	var h = Vector2i(0, 1)
	print(g[h.y][h.x])
	print(g[h.y][h.x - 1])`,
        ['d\nf', 'd\nc', 'b\na', 'd\ne'],
        `Sol kenarda x - 1, -1 olur ve GDScript satırın sonundaki elemanı verir. Hata çıkmaz, düşman haritanın öbür ucunu görür.`,
      ],
      [
        R`
extends Node

func _ready():
	var n = 0
	var h = Vector2i(0, 0)
	for dy in [-1, 0, 1]:
		for dx in [-1, 0, 1]:
			var k = h + Vector2i(dx, dy)
			if k.x >= 0 and k.y >= 0:
				n += 1
	print(n)`,
        ['4', '9', '3', '8'],
        `Köşede 9 kareden 5'i haritanın dışına taşar. Kalan 4'ün biri hücrenin kendisi, komşu sayacaksan onu da atla.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func read(g, h):
	return g[h.x][h.y]

func _ready():
	var g = [["grass", "water", "stone"]]
	print(read(g, Vector2i(2, 0)))`,
        4,
        '\treturn g[h.y][h.x]',
        'stone',
        `Dizide önce satır, yani y gelir. Kare haritada bu hata saklanır, tek satırlık haritada hemen patlar.`,
      ],
      [
        R`
extends Node

func walk(g, h, direction):
	var k = h + direction
	if g[h.y][h.x] == 1:
		return h
	return k

func _ready():
	var g = [[0, 1, 0]]
	print(walk(g, Vector2i(0, 0), Vector2i.RIGHT))`,
        5,
        '\tif g[k.y][k.x] == 1:',
        '(0, 0)',
        `Duvar kontrolü durduğun kareye bakıyor, orası zaten boş. Gideceğin kareye bakmazsan oyuncu duvarın içine girer.`,
      ],
    ],
    k: [
      [
        `Mayın tarlası: [[func count_mines(g: Array, h: Vector2i) -> int]]: h'nin çaprazlar dahil 8 komşusunda kaç mayın (1) var? Harita dışına taşma, h'nin kendisini sayma.`,
        R`
extends Node

func count_mines(g: Array, h: Vector2i) -> int:
	return 0`,
        R`
extends Node

func count_mines(g: Array, h: Vector2i) -> int:
	var n = 0
	for y in range(h.y - 1, h.y + 2):
		for x in range(h.x - 1, h.x + 2):
			if y < 0 or y >= g.size(): continue
			if x < 0 or x >= g[0].size(): continue
			if Vector2i(x, y) != h:
				n += g[y][x]
	return n`,
        [
          ['count_mines([[1, 0, 1], [0, 1, 0]], Vector2i(1, 1))', '2'],
          ['count_mines([[0, 1], [1, 1]], Vector2i(0, 0))', '3'],
          ['count_mines([[0, 0, 1]], Vector2i(0, 0))', '0'],
        ],
      ],
      [
        `[[func find_index(g: Array, value: int) -> Vector2i]]: haritada bu değeri taşıyan ilk hücrenin konumu (örneğin 2 çıkış kapısı). Yoksa [[Vector2i(-1, -1)]].`,
        R`
extends Node

func find_index(g: Array, value: int) -> Vector2i:
	return Vector2i(0, 0)`,
        R`
extends Node

func find_index(g: Array, value: int) -> Vector2i:
	for y in g.size():
		for x in g[y].size():
			if g[y][x] == value:
				return Vector2i(x, y)
	return Vector2i(-1, -1)`,
        [
          ['find_index([[0, 0, 0], [0, 0, 2]], 2)', 'Vector2i(2, 1)'],
          ['find_index([[0, 1]], 5)', 'Vector2i(-1, -1)'],
        ],
      ],
    ],
  });

  E('flood', {
    c: [
      [
        R`
extends Node

func _ready():
	var door = {1: [2, 3], 2: [4], 3: [], 4: []}
	var queue = [1]
	var order = []
	while not queue.is_empty():
		var room = queue.pop_front()
		order.append(room)
		queue.append_array(door[room])
	print(order)`,
        ['[1, 2, 3, 4]', '[1, 2, 4, 3]', '[1, 3, 2, 4]', '[1, 4, 2, 3]'],
        `Baştan aldığın için önce 1'in komşuları 2 ve 3 biter, 4'e sonra sıra gelir. Sondan alsaydın bir koridorun dibine kadar giderdin.`,
      ],
      [
        R`
extends Node

func _ready():
	var path = [0, 0, 0, 1, 0]
	var seen = {0: true}
	var queue = [0]
	while not queue.is_empty():
		var y = queue.pop_front() + 1
		if y < path.size() and path[y] == 0:
			seen[y] = true
			queue.append(y)
	print(seen.size())`,
        ['3', '4', '5', '2'],
        `Su 0'dan başlar, 1 ve 2'ye akar, 3'teki duvarda durur. Arkadaki 4 boş olsa da ona ulaşan yok.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func walk(door, start):
	var queue = [start]
	var seen = {}
	var n = 0
	while not queue.is_empty():
		n += 1
		for k in door[queue.pop_front()]:
			if not seen.has(k):
				seen[k] = true
				queue.append(k)
	return n

func _ready():
	print(walk({1: [2], 2: [1]}, 1))`,
        5,
        '\tvar seen = {start: true}',
        '2',
        `Başlangıç odası işaretlenmediği için komşusu onu yeniden kuyruğa atıyor ve iki kez sayılıyor. Kuyruğa giren her şey işaretli olsun, ilki de.`,
      ],
      [
        R`
extends Node

func nearest(door, chest, start):
	var list = [start]
	while not list.is_empty():
		var room = list.pop_back()
		if chest.has(room):
			return room
		list.append_array(door[room])
	return -1

func _ready():
	var door = {1: [2, 3], 2: [], 3: [4], 4: []}
	print(nearest(door, [2, 4], 1))`,
        6,
        '\t\tvar room = list.pop_front()',
        '2',
        `Sondan alınca arama önce 3'e dalıp 4'teki sandığı buluyor. Yan odadakini istiyorsan baştan al, arama yakından uzağa yayılsın.`,
      ],
    ],
    k: [
      [
        `Boya kovası, tek satırlık hali: [[func paint(d: Array, i: int, new_value: int) -> Array]]: i. karedeki renge bitişik giden bütün aynı renkli kareleri [[new_value]] yap, diziyi döndür. ([[new_value]] hep farklı bir renk.)`,
        R`
extends Node

func paint(d: Array, i: int, new_value: int) -> Array:
	d[i] = new_value
	return d`,
        R`
extends Node

func paint(d: Array, i: int, new_value: int) -> Array:
	var old = d[i]
	var queue = [i]
	while not queue.is_empty():
		var h = queue.pop_front()
		if h < 0 or h >= d.size(): continue
		if d[h] != old: continue
		d[h] = new_value
		queue.append_array([h - 1, h + 1])
	return d`,
        [
          ['paint([1, 1, 2, 1], 0, 5)', '[5, 5, 2, 1]'],
          ['paint([3, 1, 1, 1, 3], 2, 7)', '[3, 7, 7, 7, 3]'],
        ],
      ],
      [
        `BFS'nin iç adımı: [[func add_neighbors(neighbors, seen, queue) -> void]]: görülmemiş her komşuyu işaretle ve kuyruğun sonuna ekle.`,
        R`
extends Node

func add_neighbors(neighbors, seen, queue) -> void:
	queue.append_array(neighbors)`,
        R`
extends Node

func add_neighbors(neighbors, seen, queue) -> void:
	for k in neighbors:
		if not seen.has(k):
			seen[k] = true
			queue.append(k)`,
        [
          [
            'var g = {1: true}\nvar k = [9]\nadd_neighbors([1, 2, 3], g, k)\nreturn k',
            '[9, 2, 3]',
            'Görülen 1 atlanır',
          ],
          ['var g = {}\nvar k = []\nadd_neighbors([5, 5], g, k)\nreturn k', '[5]', 'Aynı komşu iki kez girmez'],
        ],
      ],
    ],
  });

  E('bfs', {
    c: [
      [
        R`
extends Node

func _ready():
	var door = {1: [2, 3], 2: [4], 3: [4], 4: []}
	var came_from = {1: null}
	var queue = [1]
	while not queue.is_empty():
		var h = queue.pop_front()
		for k in door[h]:
			if not came_from.has(k):
				came_from[k] = h
				queue.append(k)
	print(came_from[4])`,
        ['2', '3', '1', '<null>'],
        `4'e hem 2'den hem 3'ten gidilir. Sırası önce gelen 2 onu ilk gördü, 3 geldiğinde 4 çoktan yazılmıştı.`,
      ],
      [
        R`
extends Node

func _ready():
	var far = {0: 0}
	var queue = [0]
	while not queue.is_empty():
		var h = queue.pop_front()
		for k in [h + 1, h + 3]:
			if k <= 7 and not far.has(k):
				far[k] = far[h] + 1
				queue.append(k)
	print(far[7])`,
        ['3', '7', '4', '2'],
        `Bir ya da üç kare atlayan biri 7'ye en az 3 hamlede varır: 3 + 3 + 1. BFS her kareye ilk ulaştığı, yani en kısa sayıyı yazar.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func first_step(came_from, target):
	var a = target
	while came_from[a] != null:
		a = came_from[a]
	return a

func _ready():
	var n = {"A": null, "B": "A", "C": "B"}
	print(first_step(n, "C"))`,
        5,
        '\twhile came_from[came_from[a]] != null:',
        'B',
        `Döngü başlangıca kadar geri gidiyor, düşmana "olduğun yerde kal" demiş oluyorsun. Başlangıçtan bir önceki karede durman lazım.`,
      ],
      [
        R`
extends Node

func _ready():
	var door = {1: [3, 2], 2: [3], 3: []}
	var came_from = {1: null}
	var queue = [1]
	while not queue.is_empty():
		var h = queue.pop_front()
		for k in door[h]:
			if k != h:
				came_from[k] = h
				queue.append(k)
	print(came_from[3])`,
        10,
        '\t\t\tif not came_from.has(k):',
        '1',
        `3'e 1'den doğrudan gidiliyordu, sonra 2 gelip kaydın üstüne yazdı ve yol uzadı. İlk yazan en kısa yoldan gelmiştir, bir daha dokunma.`,
      ],
    ],
    k: [
      [
        `[[func distances(door, start: int) -> Dictionary]]: ulaşılan her oda için kaç kapı uzakta olduğunu yaz. Başlangıç 0.`,
        R`
extends Node

func distances(door, start: int) -> Dictionary:
	return {start: 0}`,
        R`
extends Node

func distances(door, start: int) -> Dictionary:
	var far = {start: 0}
	var queue = [start]
	while not queue.is_empty():
		var h = queue.pop_front()
		for k in door[h]:
			if not far.has(k):
				far[k] = far[h] + 1
				queue.append(k)
	return far`,
        [
          ['distances({1: [2], 2: [1, 3], 3: [2]}, 1)', '{1: 0, 2: 1, 3: 2}'],
          ['distances({1: [2, 3], 2: [3], 3: [], 4: [1]}, 1)[3]', '1'],
          ['distances({5: []}, 5)', '{5: 0}'],
        ],
      ],
      [
        `[[func route(came_from, target: String) -> String]]: zinciri geriye izleyip yolu [["village > forest > castle"]] biçiminde yaz. Başlangıcın değeri null.`,
        R`
extends Node

func route(came_from, target: String) -> String:
	return target`,
        R`
extends Node

func route(came_from, target: String) -> String:
	var a = target
	var text = target
	while came_from[a] != null:
		a = came_from[a]
		text = a + " > " + text
	return text`,
        [
          [
            'route({"village": null, "forest": "village", "castle": "forest"}, "castle")',
            '"village > forest > castle"',
          ],
          ['route({"village": null}, "village")', '"village"'],
        ],
      ],
    ],
  });

  E('astar', {
    c: [
      [
        R`
extends Node

func _ready():
	var cost = {}
	for t in [["B", 7], ["B", 4], ["B", 6]]:
		var k = t[0]
		if not cost.has(k) or t[1] < cost[k]:
			cost[k] = t[1]
	print(cost["B"])`,
        ['4', '6', '7', '17'],
        `B'ye üç ayrı yoldan gelindi. Kayıt sadece daha ucuzu gelince değişir: 7 yazılır, 4 onu geçer, 6 geçemez.`,
      ],
      [
        R`
extends Node

# [ad, buraya kadar maliyet, hedefe tahmin]
func _ready():
	var open_list = [
		["x", 2, 9], ["y", 5, 3], ["z", 4, 6]]
	var best = open_list[0]
	for a in open_list:
		if a[1] + a[2] < best[1] + best[2]:
			best = a
	print(best[0])`,
        ['y', 'x', 'z'],
        `A* toplamlara bakar: x 11, y 8, z 10. Sadece harcanana baksaydı (Dijkstra) x'i açardı ve hedefe en uzak kareyle uğraşırdı.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func path_cost(path, cost):
	var t = 0
	for tile in path:
		t = cost[tile]
	return t

func _ready():
	var cost = {"grass": 1, "çamur": 5}
	print(path_cost(
		["grass", "çamur", "grass"], cost))`,
        6,
        '\t\tt += cost[tile]',
        '7',
        `Sadece son karenin bedeli kalıyor, çamurdan geçen yol bedava görünüyor. Maliyet yol boyunca birikmeli.`,
      ],
      [
        R`
extends Node

# 0 = duvar
func cheapest(tiles):
	var best = null
	for k in tiles:
		if tiles[k] < 0: continue
		if best == null or tiles[k] < tiles[best]:
			best = k
	return best

func _ready():
	print(cheapest({"left": 5, "right": 0, "up": 2}))`,
        7,
        '\t\tif tiles[k] == 0: continue',
        'up',
        `Duvar 0 diye yazılınca en ucuz kare o çıkıyor ve düşman duvara yürüyor. Duvarı karşılaştırmadan önce elemen gerek.`,
      ],
    ],
    k: [
      [
        `[[func path_cost(g: Array, path: Array) -> int]]: yoldaki hücrelere girmenin toplam bedeli. Bedeller haritada. İlk hücrede zaten duruyorsun, onu ödeme.`,
        R`
extends Node

func path_cost(g: Array, path: Array) -> int:
	return 0`,
        R`
extends Node

func path_cost(g: Array, path: Array) -> int:
	var t = 0
	for i in range(1, path.size()):
		t += g[path[i].y][path[i].x]
	return t`,
        [
          ['path_cost([[9, 1, 5]], [Vector2i(0, 0), Vector2i(1, 0), Vector2i(2, 0)])', '6'],
          ['path_cost([[1, 2], [3, 4]], [Vector2i(0, 0), Vector2i(0, 1)])', '3'],
          ['path_cost([[7]], [Vector2i(0, 0)])', '0'],
        ],
      ],
      [
        `[[func take_cheapest(open_list, cost) -> Variant]]: maliyeti en düşük olanı [[open_list]] listesinden çıkar ve döndür. Liste boş gelmez.`,
        R`
extends Node

func take_cheapest(open_list, cost) -> Variant:
	return open_list.pop_front()`,
        R`
extends Node

func take_cheapest(open_list, cost) -> Variant:
	var best = open_list[0]
	for k in open_list:
		if cost[k] < cost[best]:
			best = k
	open_list.erase(best)
	return best`,
        [
          [
            'var a = ["x", "y", "z"]\nvar e = take_cheapest(a, {"x": 4, "y": 1, "z": 3})\nreturn [e, a]',
            '["y", ["x", "z"]]',
            'y seçilir ve listeden çıkar',
          ],
          ['take_cheapest(["k"], {"k": 8})', '"k"'],
        ],
      ],
    ],
  });

  E('buyuko', {
    c: [
      [
        R`
extends Node

func _ready():
	var n = 0
	for i in 6:
		for j in range(i + 1, 6):
			n += 1
	print(n)`,
        ['15', '36', '30', '21'],
        `6 düşmanın her ikilisine bir kez bakıyorsun: 5 + 4 + 3 + 2 + 1. Yarısından azına indi ama hâlâ O(n²), düşman iki katına çıkınca iş yaklaşık dört katına çıkar.`,
      ],
      [
        R`
extends Node

func step(height):
	var n = 0
	for i in height:
		for j in height:
			n += 1
	return n

func _ready():
	print(step(20) / step(10))
	print(step(30) / step(10))`,
        ['4\n9', '2\n3', '4\n6', '10\n20'],
        `Herkes herkese bakıyorsa boyut 2 katına çıkınca iş 4, 3 katına çıkınca 9 katına çıkar. 500 düşmanda oyunun takılması bundan.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func collision(positions):
	var n = 0
	for i in positions.size():
		for j in positions.size():
			if positions[i] == positions[j]:
				n += 1
	return n

func _ready():
	print(collision([3, 8, 3]))`,
        6,
        '\t\tfor j in range(i + 1, positions.size()):',
        '1',
        `Herkes kendisiyle de çarpışıyor, her çift iki kez sayılıyor. [[i + 1]]'den başlarsan ikisi de düzelir, iş de yarıya iner.`,
      ],
      [
        R`
extends Node

func _ready():
	var key = {"red": true}
	for door in ["blue", "red"]:
		if key[door]:
			print(door, " açıldı")`,
        6,
        '\t\tif key.has(door):',
        'red açıldı',
        `Sözlüğü hızlı arama için kullanmak iyi fikir ama olmayan anahtarı okuyunca oyun durur. "Var mı?" sorusunu [[has()]] ile sor.`,
      ],
    ],
    k: [
      [
        `[[func two_stones(d: Array, target: int) -> bool]]: toplamı tam hedef eden iki ayrı taş var mı? İç içe döngü kurma, gördüklerini sözlüğe yaz.`,
        R`
extends Node

func two_stones(d: Array, target: int) -> bool:
	return false`,
        R`
extends Node

func two_stones(d: Array, target: int) -> bool:
	var seen = {}
	for x in d:
		if seen.has(target - x):
			return true
		seen[x] = true
	return false`,
        [
          ['two_stones([2, 9, 5, 4], 13)', 'true'],
          ['two_stones([2, 9, 5], 8)', 'false'],
          ['two_stones([4, 1], 8)', 'false'],
          ['two_stones([4, 4], 8)', 'true'],
        ],
      ],
      [
        `[[func guide(d: Array) -> Dictionary]]: düşmanlar [[{"id": 7, "name": "orc"}]] gibi. id'den ada giden bir sözlük kur, sonra her arama tek adım sürsün.`,
        R`
extends Node

func guide(d: Array) -> Dictionary:
	return {}`,
        R`
extends Node

func guide(d: Array) -> Dictionary:
	var s = {}
	for x in d:
		s[x["id"]] = x["name"]
	return s`,
        [
          ['guide([{"id": 7, "name": "orc"}, {"id": 3, "name": "elf"}])', '{7: "orc", 3: "elf"}'],
          ['guide([])', '{}'],
        ],
      ],
    ],
  });

  E('bellek', {
    c: [
      [
        R`
extends Node

func _ready():
	var xp = [3, 1, 4, 1, 5]
	var t = [0]
	for x in xp:
		t.append(t[-1] + x)
	print(t[5] - t[2])`,
        ['10', '14', '5', '6'],
        `t dizisi [0, 3, 4, 8, 9, 14] olur. Aradaki bölümlerin toplamı artık tek çıkarma: 14 - 4. Toplamları bir kez hesaplayıp saklamanın kârı bu.`,
      ],
      [
        R`
extends Node

func _ready():
	var remaining = 8
	var amount = 0
	for coins in [5, 4, 1]:
		while remaining >= coins:
			remaining -= coins
			amount += 1
	print(amount)`,
        ['4', '2', '3', '8'],
        `Hep en büyüğü kapınca 5 + 1 + 1 + 1 çıkıyor. 4 + 4 iki parayla bitirirdi, açgözlü yöntem onu göremez. Tablo doldurursan görür.`,
      ],
    ],
    h: [
      [
        R`
extends Node

# yan yana iki sandık açılmaz
func best_total(chest):
	var before = 0
	var last = 0
	for x in chest:
		var new_value = max(last, last + x)
		before = last
		last = new_value
	return last

func _ready():
	print(best_total([5, 9, 5, 1]))`,
        8,
        '\t\tvar new_value = max(last, before + x)',
        '10',
        `[[last]] bir önceki sandığı da içeriyor olabilir. Bu sandığı açacaksan iki öncekinin cevabına, yani [[before]]'ye eklemelisin. Doğrusu 5 + 5.`,
      ],
      [
        R`
extends Node

func least(coin_list, amount):
	var t = []
	for i in amount + 1:
		t.append(0)
	t[0] = 0
	for i in range(1, amount + 1):
		for p in coin_list:
			if p <= i:
				t[i] = min(t[i], t[i - p] + 1)
	return t[amount]

func _ready():
	print(least([2, 5], 9))`,
        6,
        '\t\tt.append(99)',
        '3',
        `En küçüğü ararken 0 ile başlarsan hiçbir cevap onu geçemez. Tabloyu önce "imkânsız" sayılacak kadar büyük bir sayıyla doldur.`,
      ],
    ],
    k: [
      [
        `Sadece sağa ya da aşağı gidebiliyorsun. [[func count_paths(width: int, height: int) -> int]]: en x boy karelik haritada sol üstten sağ alta kaç farklı yol var?`,
        R`
extends Node

func count_paths(width: int, height: int) -> int:
	return width * height`,
        R`
extends Node

func count_paths(width: int, height: int) -> int:
	var t = []
	for x in width:
		t.append(1)
	for y in range(1, height):
		for x in range(1, width):
			t[x] += t[x - 1]
	return t[width - 1]`,
        [
          ['count_paths(2, 2)', '2'],
          ['count_paths(3, 3)', '6'],
          ['count_paths(1, 5)', '1'],
          ['count_paths(4, 3)', '10'],
        ],
      ],
      [
        `[[func best_streak(d: Array) -> int]]: her tur kazandığın ya da kaybettiğin puan. Art arda gelen turlardan en yüksek toplamı bul (dizi boş değil). İpucu: her turda seriyi sürdür ya da yeni seri başlat.`,
        R`
extends Node

func best_streak(d: Array) -> int:
	return d[0]`,
        R`
extends Node

func best_streak(d: Array) -> int:
	var streak = d[0]
	var best = d[0]
	for i in range(1, d.size()):
		streak = max(d[i], streak + d[i])
		best = max(best, streak)
	return best`,
        [
          ['best_streak([2, -5, 4, -1, 3])', '6'],
          ['best_streak([1, 2, 3])', '6'],
          ['best_streak([-3, -1])', '-1'],
        ],
      ],
    ],
  });

  E('oncelik', {
    c: [
      [
        R`
extends Node

func _ready():
	var d = [4, 7, 6, 1]
	var i = 3
	while i > 0 and d[(i - 1) / 2] > d[i]:
		var e = (i - 1) / 2
		var g = d[i]
		d[i] = d[e]
		d[e] = g
		i = e
	print(d)`,
        ['[1, 4, 6, 7]', '[4, 1, 6, 7]', '[1, 7, 6, 4]', '[4, 6, 7, 1]'],
        `Sona eklenen 1 önce parent'ı 7'yi, sonra kök 4'ü geçer. En acil iş böyle iki takasta tepeye çıkar.`,
      ],
      [
        R`
extends Node

func _ready():
	var i = 100
	var step = 0
	while i > 0:
		i = (i - 1) / 2
		step += 1
	print(step)`,
        ['6', '50', '99', '10'],
        `100 → 49 → 24 → 11 → 5 → 2 → 0. 101 elemanlı yığında en dipten köke 6 adım. Listeyi baştan taramakla arandaki fark bu.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func smaller_child(d, i):
	var left = 2 * i + 1
	var right = 2 * i + 2
	if right >= d.size():
		return left
	return left if d[left] > d[right] else right

func _ready():
	print(smaller_child([1, 4, 2, 9], 0))`,
        8,
        '\treturn left if d[left] < d[right] else right',
        '2',
        `Aşağı inerken küçük çocukla yer değiştirirsin. Büyüğünü yukarı alırsan parent küçük kardeşten büyük kalır, kural bozulur.`,
      ],
      [
        R`
extends Node

# 1 en acil iş
var jobs = [
	["ateş et", 2], ["kaç", 1], ["ye", 3]]

func most_urgent():
	jobs.sort_custom(
		func(a, b): return a[1] > b[1])
	return jobs.pop_front()[0]

func _ready():
	print(most_urgent(), " ", most_urgent())`,
        9,
        '\t\tfunc(a, b): return a[1] < b[1])',
        'kaç ateş et',
        `Priority queue'da küçük sayı önce çıkar. Sıra ters kurulunca canı azalan düşman kaçmak yerine yemek yiyor.`,
      ],
    ],
    k: [
      [
        `Yığının sonuna yeni bir sayı eklendi. [[func up(d: Array) -> Array]]: son elemanı, parent'ından küçük oldukça onunla yer değiştirerek yerine çıkar.`,
        R`
extends Node

func up(d: Array) -> Array:
	return d`,
        R`
extends Node

func up(d: Array) -> Array:
	var i = d.size() - 1
	while i > 0 and d[i] < d[(i - 1) / 2]:
		var e = (i - 1) / 2
		var g = d[i]
		d[i] = d[e]
		d[e] = g
		i = e
	return d`,
        [
          ['up([2, 5, 3, 9, 1])', '[1, 2, 3, 9, 5]'],
          ['up([2, 5, 3, 9])', '[2, 5, 3, 9]'],
          ['up([3, 4, 1])', '[1, 4, 3]'],
        ],
      ],
      [
        `[[func children(d: Array, i: int) -> Array]]: yığında i. elemanın çocuklarının değerleri. Dizinin dışına taşan çocuk yok demektir.`,
        R`
extends Node

func children(d: Array, i: int) -> Array:
	return []`,
        R`
extends Node

func children(d: Array, i: int) -> Array:
	var result = []
	for c in [2 * i + 1, 2 * i + 2]:
		if c < d.size():
			result.append(d[c])
	return result`,
        [
          ['children([2, 5, 3, 9, 6], 1)', '[9, 6]'],
          ['children([2, 5, 3, 9], 1)', '[9]'],
          ['children([2, 5, 3], 2)', '[]'],
        ],
      ],
    ],
  });

  E('zindan', {
    c: [
      [
        R`
extends Node

func _ready():
	var room = [2, 3, 5, 4]
	var m = Vector2i(
		room[0] + room[2] / 2,
		room[1] + room[3] / 2)
	print(m)`,
        ['(4, 5)', '(5, 5)', '(3, 3)', '(4.5, 5.0)'],
        `Oda x = 2'den başlıyor ve 5 kare geniş. 5 / 2 int bölmeyle 2 eder, merkez tam bir kareye denk gelir.`,
      ],
      [
        R`
extends Node

func _ready():
	var row = [1, 1, 1, 1, 1, 1]
	var a = 4
	var b = 1
	for x in range(min(a, b), max(a, b)):
		row[x] = 0
	print(row)`,
        ['[1, 0, 0, 0, 1, 1]', '[1, 0, 0, 0, 0, 1]', '[1, 1, 1, 1, 1, 1]', '[0, 0, 0, 0, 1, 1]'],
        `[[range]] son sayıyı almaz, 4. kare duvar kalır. Koridor odaya bir kare kala durur, [[+ 1]] bunun için var.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func dig(row, a, b):
	for x in range(a, b + 1):
		row[x] = 0
	return row

func _ready():
	print(dig([1, 1, 1, 1], 3, 1))`,
        4,
        '\tfor x in range(min(a, b), max(a, b) + 1):',
        '[1, 0, 0, 0]',
        `İkinci oda solda kalınca aralık boş çıkıyor ve koridor hiç kazılmıyor. Harita bazen bölünüyorsa ilk buraya bak.`,
      ],
      [
        R`
extends Node

# oda = [x, genişlik]
func carve(row, room):
	for x in range(room[0], room[1]):
		row[x] = 0
	return row

func _ready():
	print(carve([1, 1, 1, 1, 1, 1], [3, 2]))`,
        5,
        '\tfor x in range(room[0], room[0] + room[1]):',
        '[1, 1, 1, 0, 0, 1]',
        `Genişlik bitiş noktası sanılmış. Bitiş, başlangıç artı genişlik eder. Sol üstteki odalarda çalışır gibi görünür, sağa gidince oda kaybolur.`,
      ],
    ],
    k: [
      [
        `[[func drawing(map: Array) -> String]]: haritayı konsola basılacak metne çevir. 1 yerine [["#"]], 0 yerine [["."]], satırların arasında [["\\n"]] olsun (sonda olmasın).`,
        R`
extends Node

func drawing(map: Array) -> String:
	return ""`,
        R`
extends Node

func drawing(map: Array) -> String:
	var rows = []
	for row in map:
		var s = ""
		for h in row:
			s += "#" if h == 1 else "."
		rows.append(s)
	return "\n".join(rows)`,
        [
          ['drawing([[1, 0, 1], [1, 1, 1]])', '"#.#\\n###"'],
          ['drawing([[0, 0]])', '".."'],
        ],
      ],
      [
        `[[func fits(room, width: int, height: int) -> bool]]: oda [[[x, y, width, height]]]. Haritanın dört kenarında en az birer kare duvar kalıyor mu?`,
        R`
extends Node

func fits(room, width: int, height: int) -> bool:
	return true`,
        R`
extends Node

func fits(room, width: int, height: int) -> bool:
	if room[0] < 1 or room[1] < 1:
		return false
	if room[0] + room[2] > width - 1:
		return false
	return room[1] + room[3] <= height - 1`,
        [
          ['fits([1, 1, 4, 3], 6, 5)', 'true'],
          ['fits([0, 1, 4, 3], 9, 9)', 'false'],
          ['fits([2, 1, 4, 3], 6, 5)', 'false'],
          ['fits([1, 2, 4, 3], 6, 5)', 'false'],
        ],
      ],
    ],
  });

  /* ---------------- Oyun sistemleri ---------------- */

  E('koni', {
    c: [
      [
        R`
extends Node

func _ready():
	var facing = Vector2(3, 0)
	var difference = Vector2(2, 5)
	print(facing.dot(difference))`,
        ['6.0', '1.0', '21.0', '0.0'],
        `3 x 2 + 0 x 5. Uzunlukları 1 olmayan vektörlerde sonuç 1'i aşar, kosinüsle karşılaştıramazsın. Önce ikisini de normalize et.`,
      ],
      [
        R`
extends Node

func _ready():
	var facing = Vector2.UP
	print(facing.dot(Vector2(3, -9)) > 0)
	print(facing.dot(Vector2(3, 9)) > 0)`,
        ['true\nfalse', 'false\ntrue', 'true\ntrue', 'false\nfalse'],
        `Godot 2D'de yukarı eksi y'dir. (3, -9) yukarıda, yani önde. (3, 9) aşağıda, arkada kalıyor.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func can_see(facing, direction):
	return facing.dot(direction) >= cos(60)

func _ready():
	print(can_see(Vector2.RIGHT, Vector2.UP))`,
        4,
        '\treturn facing.dot(direction) >= cos(deg_to_rad(60))',
        'false',
        `[[cos]] radyan bekler. 60 radyanın kosinüsü yaklaşık -0.95, muhafız neredeyse arkasını bile görür. Dereceyi [[deg_to_rad]] ile çevir.`,
      ],
      [
        R`
extends Node

func is_backstab(my_pos, victim, facing):
	var difference = victim - my_pos
	return facing.dot(difference) < 0

func _ready():
	print(is_backstab(
		Vector2(0, 0), Vector2(50, 0),
		Vector2.RIGHT))`,
        4,
        '\tvar difference = my_pos - victim',
        'true',
        `Soru "ben kurbanın neresindeyim?", o yüzden ok kurbandan sana doğru çıkmalı. Ters çıkarınca sırttan vuruş önden sayılıyor.`,
        5,
      ],
    ],
    k: [
      [
        `El feneri: [[func light(direction, target) -> float]]: hedef tam önündeyse 1, yana kaydıkça azalsın, yanda ve arkada 0. İkisini de normalize etmen gerek.`,
        R`
extends Node

func light(direction, target) -> float:
	return 1.0`,
        R`
extends Node

func light(direction, target) -> float:
	var a = direction.normalized()
	var b = target.normalized()
	return maxf(a.dot(b), 0.0)`,
        [
          ['light(Vector2(4, 0), Vector2(90, 0))', '1.0'],
          ['light(Vector2.RIGHT, Vector2(-5, 0))', '0.0'],
          ['light(Vector2(10, 0), Vector2(3, 4))', '0.6'],
        ],
      ],
      [
        `[[func multiplier(facing, incoming) -> float]]: ikisi de 1 uzunluğunda, [[incoming]] kurbandan saldırana bakar. dot 0.5'ten büyükse kalkana geldi: 0.5. -0.5'ten küçükse sırttan: 2.0. Yoksa 1.0.`,
        R`
extends Node

func multiplier(facing, incoming) -> float:
	return 1.0`,
        R`
extends Node

func multiplier(facing, incoming) -> float:
	var d = facing.dot(incoming)
	if d > 0.5:
		return 0.5
	if d < -0.5:
		return 2.0
	return 1.0`,
        [
          ['multiplier(Vector2.RIGHT, Vector2.RIGHT)', '0.5'],
          ['multiplier(Vector2.RIGHT, Vector2.LEFT)', '2.0'],
          ['multiplier(Vector2.RIGHT, Vector2.UP)', '1.0'],
        ],
      ],
    ],
  });

  E('ganimet', {
    c: [
      [
        R`
extends Node

var table = [["gold", 70], ["potion", 30]]

func pick(roll):
	for e in table:
		if roll < e[1]:
			return e[0]
		roll -= e[1]
	return "?"

func _ready():
	print(pick(69.9), " ", pick(70))`,
        ['gold potion', 'gold gold', 'potion potion', 'gold ?'],
        `Altın 0'dan 70'e kadar, 70 hariç. 70 gelince çıkarılır, kalan 0 iksirin payına düşer.`,
      ],
      [
        R`
extends Node

func _ready():
	var chance = 0.1
	var chest = 0
	for dice in [0.5, 0.35, 0.25, 0.9]:
		chest += 1
		if dice < chance:
			break
		chance += 0.1
	print(chest)`,
        ['3', '4', '1', '2'],
        `Her boş sandık şansı 0.1 artırıyor. Üçüncü sandıkta şans 0.3 ve zar 0.25, kılıç çıktı. İlk şansla dördünde de eli boş dönerdin.`,
      ],
    ],
    h: [
      [
        R`
extends Node

var table = [["ok", 30], ["bow", 10]]

func pick(dice):
	var roll = dice * 100
	for e in table:
		if roll < e[1]:
			return e[0]
		roll -= e[1]
	return "boş"

func _ready():
	print(pick(0.5))`,
        6,
        '\tvar roll = dice * 40',
        'ok',
        `Ağırlıkların toplamı 40, zar 100'e göre atılmış. Atışların yarısından çoğu tablonun dışına düşüyor. Zarı toplamla çarp.`,
      ],
      [
        R`
extends Node

var misses = 0

func open():
	if misses >= 2:
		misses += 1
		return true
	misses += 1
	return false

func _ready():
	var sword = 0
	for i in 6:
		if open(): sword += 1
	print(sword)`,
        7,
        '\t\tmisses = 0',
        '2',
        `Acıma sayacı ödülden sonra sıfırlanmıyor, üçüncü sandıktan sonra her sandık kılıç veriyor. Oyunun ekonomisi bir akşamda çöker.`,
      ],
    ],
    k: [
      [
        `[[func percent(table: Array, name: String) -> float]]: satırlar [[["gold", 30]]] gibi. Bu eşyanın çıkma yüzdesi kaç? (30 ve 10 ağırlıkta altın 75.0) Eşya tabloda yoksa 0.0.`,
        R`
extends Node

func percent(table: Array, name: String) -> float:
	return 0.0`,
        R`
extends Node

func percent(table: Array, name: String) -> float:
	var total = 0.0
	var pay = 0.0
	for e in table:
		total += e[1]
		if e[0] == name:
			pay = e[1]
	return pay / total * 100.0`,
        [
          ['percent([["gold", 30], ["potion", 10]], "gold")', '75.0'],
          ['percent([["gold", 30], ["potion", 10]], "potion")', '25.0'],
          ['percent([["gold", 1]], "stone")', '0.0'],
        ],
      ],
      [
        `Aynı şarkı iki kez üst üste çalmasın. [[func next_item(d: Array, last, dice: int) -> String]]: [[last]] dışındaki adaylardan [[dice % candidate sayısı]] sıradakini döndür.`,
        R`
extends Node

func next_item(d: Array, last, dice: int) -> String:
	return d[dice % d.size()]`,
        R`
extends Node

func next_item(d: Array, last, dice: int) -> String:
	var candidate = d.filter(func(x): return x != last)
	return candidate[dice % candidate.size()]`,
        [
          ['next_item(["a", "b", "c"], "b", 1)', '"c"'],
          ['next_item(["a", "b", "c"], "a", 0)', '"b"'],
          ['next_item(["a", "b", "c"], "c", 5)', '"b"'],
        ],
      ],
    ],
  });

  E('komut', {
    c: [
      [
        R`
extends Node

var history = []
var upcoming = []

func execute(h):
	history.append(h)
	upcoming.clear()

func revert():
	upcoming.append(history.pop_back())

func _ready():
	execute("left")
	execute("right")
	revert()
	execute("stop")
	print(history, " ", upcoming)`,
        [
          '["left", "stop"] []',
          '["left", "stop"] ["right"]',
          '["left", "right", "stop"] []',
          '["left", "right", "stop"] ["right"]',
        ],
        `"right" geri alındı, sonra yeni hamle geldi ve geleceği sildi. O hamlenin ait olduğu harita artık yok.`,
      ],
      [
        R`
extends Node

func _ready():
	var color = "blue"
	var history = []
	for new_color in ["red", "green", "yellow"]:
		history.append(color)
		color = new_color
	color = history.pop_back()
	color = history.pop_back()
	print(color)`,
        ['red', 'green', 'blue', 'yellow'],
        `Geçmişte eski renkler duruyor: blue, red, green. İlk geri alma green'i, ikincisi red'i getirir.`,
      ],
    ],
    h: [
      [
        R`
extends Node

var place = 0
var history = []

func go(n):
	place += n
	history.append(n)

func revert():
	place -= history.pop_front()

func _ready():
	go(4)
	go(1)
	revert()
	print(place)`,
        11,
        '\tplace -= history.pop_back()',
        '4',
        `Baştan alınca en eski hamle geri alınıyor. Ctrl+Z son yaptığını geri alır, yığının sonundan çek.`,
      ],
      [
        R`
extends Node

class Paint:
	var old
	func execute(wall, color):
		old = color
		wall["color"] = color
	func revert(wall):
		wall["color"] = old

func _ready():
	var wall = {"color": "blue"}
	var k = Paint.new()
	k.execute(wall, "red")
	k.revert(wall)
	print(wall["color"])`,
        6,
        '\t\told = wall["color"]',
        'blue',
        `Komut geri dönmek için yeni rengi saklamış, geri alınca hiçbir şey değişmiyor. Üstüne yazmadan önce oradaki rengi not et.`,
      ],
    ],
    k: [
      [
        `[[history]] ve [[upcoming]] hazır. [[func redo() -> bool]]: gelecekteki son hamleyi geçmişin sonuna taşı ve [[true]] döndür. Gelecek boşsa [[false]].`,
        R`
extends Node

var history := []
var upcoming := []

func redo() -> bool:
	return false`,
        R`
extends Node

var history := []
var upcoming := []

func redo() -> bool:
	if upcoming.is_empty():
		return false
	history.append(upcoming.pop_back())
	return true`,
        [
          ['redo()', 'false'],
          [
            'history = ["a"]\nupcoming = ["c", "b"]\nvar r = redo()\nreturn [r, history, upcoming]',
            '[true, ["a", "b"], ["c"]]',
            'b geçmişe döner',
          ],
        ],
      ],
      [
        `Kayıttan oynatma: [[func play(health: int, commands: Array) -> int]]: komutlar [[["damage", 5]]] ya da [[["heal", 3]]] gibi. Sırayla uygula, son canı döndür.`,
        R`
extends Node

func play(health: int, commands: Array) -> int:
	return health`,
        R`
extends Node

func play(health: int, commands: Array) -> int:
	for k in commands:
		if k[0] == "damage":
			health -= k[1]
		else:
			health += k[1]
	return health`,
        [
          ['play(20, [["damage", 5], ["heal", 3]])', '18'],
          ['play(20, [["damage", 5], ["damage", 5]])', '10'],
          ['play(20, [])', '20'],
        ],
      ],
    ],
  });

  E('kayit', {
    c: [
      [
        R`
extends Node

func _ready():
	var v = JSON.parse_string("[3, 4]")
	print(v, " ", v[0] + v[1])`,
        ['[3.0, 4.0] 7.0', '[3, 4] 7', '[3, 4] 34', '[3.0, 4.0] 7'],
        `JSON'dan gelen her sayı float olur, dizinin içindekiler bile. Ekrana "7.0 altın" yazmamak için [[int()]] ile çevir.`,
      ],
      [
        R`
extends Node

func _ready():
	var m = JSON.stringify({1: "orc"})
	var v = JSON.parse_string(m)
	print(v.has(1), " ", v.has("1"))`,
        ['false true', 'true false', 'true true', 'false false'],
        `JSON'da anahtar hep metindir. 1 diye kaydedersin, "1" diye geri gelir. Seviye numarasıyla anahtarladığın kayıt böyle "kaybolur".`,
      ],
    ],
    h: [
      [
        R`
extends Node

func _ready():
	var v = JSON.parse_string("{\"para\": 40}")
	var version = int(v["version"])
	print("sürüm ", version)`,
        5,
        '\tvar version = int(v.get("version", 1))',
        'sürüm 1',
        `Eski kayıtta "version" alanı hiç yok, köşeli parantezle okuyunca oyun açılışta patlar. [[get]] ile bir varsayılan ver.`,
      ],
      [
        R`
extends Node

func _ready():
	var sound = false
	var m = JSON.stringify({"sound": str(sound)})
	var v = JSON.parse_string(m)
	if v["sound"]:
		print("müzik çalıyor")
	else:
		print("sessiz")`,
        5,
        '\tvar m = JSON.stringify({"sound": sound})',
        'sessiz',
        `[[str(false)]] "false" yazan bir metin olur ve boş olmayan her metin true sayılır. JSON bool'u zaten tanır, olduğu gibi ver.`,
      ],
    ],
    k: [
      [
        `[[func raise_level(v: Dictionary) -> Dictionary]]: sürüm 1 kayıtta [[version]] alanı yok ve [[health]] 0 ile 1 arasında. Sürüm 2'de can 0 ile 100 arasında bir int. Eskiyi çevir, [[version]]'ü 2 yap, yeniye dokunma.`,
        R`
extends Node

func raise_level(v: Dictionary) -> Dictionary:
	return v`,
        R`
extends Node

func raise_level(v: Dictionary) -> Dictionary:
	if v.get("version", 1) < 2:
		v["health"] = int(v["health"] * 100)
		v["version"] = 2
	return v`,
        [
          ['raise_level({"health": 0.5})', '{"health": 50, "version": 2}'],
          ['raise_level({"health": 80, "version": 2})', '{"health": 80, "version": 2}'],
        ],
      ],
      [
        `[[func write_record(m: String, score: int) -> String]]: [[m]], [[{"record_score": 50}]] gibi bir JSON metni ya da bozuk. Rekor ile puanın büyüğünü aynı biçimde JSON olarak döndür. Bozuksa eski rekor 0 sayılır.`,
        R`
extends Node

func write_record(m: String, score: int) -> String:
	return m`,
        R`
extends Node

func write_record(m: String, score: int) -> String:
	var v = JSON.parse_string(m)
	var record_score = 0
	if v is Dictionary:
		record_score = int(v.get("record_score", 0))
	record_score = maxi(record_score, score)
	return JSON.stringify({"record_score": record_score})`,
        [
          ['write_record("{\\"record_score\\": 50}", 80)', '"{\\"record_score\\":80}"', 'Rekor kırıldı'],
          ['write_record("{\\"record_score\\": 50}", 20)', '"{\\"record_score\\":50}"', 'Rekor durur'],
          ['write_record("null", 5)', '"{\\"record_score\\":5}"', 'Kayıt yoksa sıfırdan'],
        ],
      ],
    ],
  });

  E('izgara', {
    c: [
      [
        R`
extends Node

func _ready():
	var x = 100.0
	var r = 30.0
	var left = int(floor((x - r) / 50))
	var right = int(floor((x + r) / 50))
	print(left, " ", right, " ", right - left + 1)`,
        ['1 2 2', '1 3 3', '1 2 1', '2 2 1'],
        `Çember 70'ten 130'a uzanıyor, yani 1. ve 2. kareye değiyor. İki uç da dahil olduğu için sayarken + 1 gerekir.`,
      ],
      [
        R`
extends Node

func _ready():
	var tiles = {Vector2i(0, 0): ["orc"]}
	print(tiles.get(Vector2i(1, 0), []).size())
	print(tiles.size())`,
        ['0\n1', '0\n2', '1\n1', '1\n2'],
        `[[get]] boş kare için sana hazır bir boş dizi verir ama sözlüğe eklemez. Haritayı ararken bellek şişmez.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func tile(x):
	return int(x / 32.0)

func _ready():
	print(tile(-10), " ", tile(10))`,
        4,
        '\treturn int(floor(x / 32.0))',
        '-1 0',
        `[[int]] küsuratı atar, sıfırın iki yanı aynı kareye düşer. [[floor]] hep aşağı yuvarladığı için sol taraf -1 olur.`,
      ],
      [
        R`
extends Node

func move_to(tiles, name, old, new_value):
	tiles[new_value].erase(name)
	tiles[new_value].append(name)

func _ready():
	var tiles = [["orc"], []]
	move_to(tiles, "orc", 0, 1)
	print(tiles)`,
        4,
        '\ttiles[old].erase(name)',
        '[[], ["orc"]]',
        `Ork yeni kareye geçti, eski karede hayaleti kaldı. Oraya atılan mermi, orada olmayan bir orka çarpar.`,
      ],
    ],
    k: [
      [
        `[[func nine_cells(h: Vector2i) -> Array]]: karenin kendisi ve 8 komşusu, toplam 9 [[Vector2i]]. Sırası önemli değil.`,
        R`
extends Node

func nine_cells(h: Vector2i) -> Array:
	return [h]`,
        R`
extends Node

func nine_cells(h: Vector2i) -> Array:
	var d = []
	for x in [-1, 0, 1]:
		for y in [-1, 0, 1]:
			d.append(h + Vector2i(x, y))
	return d`,
        [
          ['nine_cells(Vector2i(2, 5)).size()', '9'],
          ['nine_cells(Vector2i(2, 5)).has(Vector2i(1, 6))', 'true'],
          ['nine_cells(Vector2i(0, 0)).has(Vector2i(-1, -1))', 'true'],
          ['nine_cells(Vector2i(2, 5)).has(Vector2i(4, 5))', 'false'],
        ],
      ],
      [
        `Kule yerleştirme: [[func snap(p: Vector2, cell_width: float) -> Vector2]]: farenin olduğu karenin tam ortasını döndür. Eksi koordinatlarda da çalışsın.`,
        R`
extends Node

func snap(p: Vector2, cell_width: float) -> Vector2:
	return p`,
        R`
extends Node

func snap(p: Vector2, cell_width: float) -> Vector2:
	var tile = (p / cell_width).floor()
	return (tile + Vector2(0.5, 0.5)) * cell_width`,
        [
          ['snap(Vector2(70, 5), 64.0)', 'Vector2(96, 32)'],
          ['snap(Vector2(-10, 5), 20.0)', 'Vector2(-10, 10)'],
          ['snap(Vector2(40, 40), 20.0)', 'Vector2(50, 50)'],
        ],
      ],
    ],
  });

  E('dalga', {
    c: [
      [
        R`
extends Node

func _ready():
	var pool = []
	var created = 0
	for i in 3:
		var bullet = {}
		if pool.is_empty():
			created += 1
		else:
			bullet = pool.pop_back()
		pool.append(bullet)
	print(created)`,
        ['1', '3', '0', '2'],
        `Her mermi işi bitince havuza döner, sonraki atış onu alır. Üç atış için tek mermi yetti.`,
      ],
      [
        R`
extends Node

const WAVES = [
	{"amount": 3, "interval": 1.0},
	{"amount": 2, "interval": 2.5},
]

func _ready():
	var duration = 0.0
	for d in WAVES:
		duration += d["amount"] * d["interval"]
	print(duration)`,
        ['8.0', '3.5', '5.0', '17.5'],
        `3 x 1.0 + 2 x 2.5. Dalgalar veri olunca bölümün kaç saniye süreceğini oynamadan hesaplayabilirsin.`,
      ],
    ],
    h: [
      [
        R`
extends Node

var waves = ["slime", "orc"]

func _ready():
	var order = 0
	while order <= waves.size():
		print(waves[order])
		order += 1
	print("boss geldi")`,
        7,
        '\twhile order < waves.size():',
        'slime\norc\nboss geldi',
        `İki dalga var, indeksleri 0 ve 1. [[<=]] üçüncüyü de okumaya kalkıyor ve oyun boss gelmeden patlıyor.`,
      ],
      [
        R`
extends Node

func _ready():
	var accumulated = 0.0
	var spawned_count = 0
	for frame in 90:
		accumulated += 1
		if accumulated >= 0.4:
			accumulated -= 0.4
			spawned_count += 1
	print(spawned_count)`,
        7,
        '\t\taccumulated += 1 / 60.0',
        '3',
        `Kare sayısı saniye sanılmış, her karede bir düşman doğuyor. 60 karelik oyunda bir kare 1/60 saniyedir, oyunda bunu [[delta]] verir.`,
      ],
    ],
    k: [
      [
        `[[func make_wave(n: int) -> Dictionary]]: n. dalga için [[{"amount": ..., "interval": ...}]]. Adet 3 + 2n. Aralık 1.0'dan başlar, her dalgada 0.1 kısalır, 0.3'ün altına inmez.`,
        R`
extends Node

func make_wave(n: int) -> Dictionary:
	return {"amount": 3, "interval": 1.0}`,
        R`
extends Node

func make_wave(n: int) -> Dictionary:
	return {
		"amount": 3 + 2 * n,
		"interval": maxf(1.0 - 0.1 * n, 0.3),
	}`,
        [
          ['make_wave(0)', '{"amount": 3, "interval": 1.0}'],
          ['make_wave(2)', '{"amount": 7, "interval": 0.8}'],
          ['make_wave(20)["interval"]', '0.3'],
        ],
      ],
      [
        `Ekranda "slime x5, ork x2" yazacaksın. [[func roster(waves: Array) -> Dictionary]]: her türden toplam kaç tane geleceğini say. Aynı tür birkaç dalgada geçebilir.`,
        R`
extends Node

func roster(waves: Array) -> Dictionary:
	return {}`,
        R`
extends Node

func roster(waves: Array) -> Dictionary:
	var s = {}
	for d in waves:
		var kind = d["kind"]
		s[kind] = s.get(kind, 0) + d["amount"]
	return s`,
        [
          [
            'roster([{"kind": "slime", "amount": 3}, {"kind": "orc", "amount": 2}, {"kind": "slime", "amount": 2}])',
            '{"slime": 5, "orc": 2}',
          ],
          ['roster([])', '{}'],
        ],
      ],
    ],
  });

  /* ---------------- Godot sahneleri ---------------- */

  E('agac', {
    c: [
      [
        R`
extends Node

func _ready():
	var weapon = Node.new()
	add_child(weapon)
	weapon.add_child(Node.new())
	weapon.add_child(Node.new())
	print(get_child_count())
	print(weapon.get_child_count())`,
        ['1\n2', '3\n2', '2\n1', '1\n0'],
        `[[get_child_count()]] sadece doğrudan çocukları sayar. Silahın altındaki ikili senin torunun olur.`,
      ],
      [
        R`
extends Node

func _ready():
	var arm = Node.new()
	arm.name = "Arm"
	add_child(arm)
	var el = Node.new()
	el.name = "Hand"
	arm.add_child(el)
	print($Arm/Hand.get_parent().name)
	print(has_node("Hand"))`,
        ['Arm\nfalse', 'Arm\ntrue', 'Hand\nfalse', 'Hand\ntrue'],
        `Hand'in parent'ı Arm. Yol senin node'undan başlar, arada Arm'ı atlayınca Hand bulunmaz.`,
      ],
    ],
    h: [
      [
        R`
extends Node2D

func _ready():
	position = Vector2(100, 0)
	var muzzle = Node2D.new()
	muzzle.position = Vector2(20, 0)
	add_child(muzzle)
	var bullet_spot = muzzle.position
	print(bullet_spot)`,
        8,
        '\tvar bullet_spot = muzzle.global_position',
        '(120.0, 0.0)',
        `[[position]] parent'a göre ölçülür. Mermiyi dünyada (20, 0) noktasına koyarsan haritanın köşesinden ateş edersin.`,
      ],
      [
        R`
extends Node

var label_text = $Text

func _init():
	var l = Label.new()
	l.name = "Text"
	l.text = "Can: 3"
	add_child(l)

func _ready():
	print(label_text.text)`,
        3,
        '@onready var label_text = $Text',
        'Can: 3',
        `Alanlar doldurulurken ortada çocuk yok, [[$Text]] boşa bakar. Godot bu satırı baştan hatayla işaretler. [[@onready]] o satırı [[_ready]]'den hemen önceye erteler.`,
      ],
    ],
    k: [
      [
        `[[func count_descendants(n: Node) -> int]]: node'un altındaki herkesi say, çocuklar, onların çocukları, hepsi. n'nin kendisi sayılmaz.`,
        R`
extends Node

func count_descendants(n: Node) -> int:
	return n.get_child_count()`,
        R`
extends Node

func count_descendants(n: Node) -> int:
	var t = 0
	for c in n.get_children():
		t += 1 + count_descendants(c)
	return t`,
        [
          ['count_descendants(Node.new())', '0'],
          [
            'var a = Node.new()\nvar b = Node.new()\na.add_child(b)\nb.add_child(Node.new())\nb.add_child(Node.new())\nreturn count_descendants(a)',
            '3',
            'Bir çocuk, iki torun',
          ],
        ],
      ],
      [
        `Menüde sekmeler: [[func open_tab(n: Node, name: String) -> void]]: n'nin çocuklarından sadece adı [[name]] olan görünür kalsın ([[visible]]).`,
        R`
extends Node

func open_tab(n: Node, name: String) -> void:
	pass`,
        R`
extends Node

func open_tab(n: Node, name: String) -> void:
	for c in n.get_children():
		c.visible = c.name == name`,
        [
          [
            'var n = Node.new()\nfor a in ["Sound", "Tus"]:\n\tvar l = Label.new()\n\tl.name = a\n\tn.add_child(l)\nopen_tab(n, "Tus")\nreturn [n.get_child(0).visible, n.get_child(1).visible]',
            '[false, true]',
            'Sadece Tus açık',
          ],
          [
            'var n = Node.new()\nfor a in ["Sound", "Tus"]:\n\tvar l = Label.new()\n\tl.name = a\n\tn.add_child(l)\nopen_tab(n, "Tus")\nopen_tab(n, "Sound")\nreturn [n.get_child(0).visible, n.get_child(1).visible]',
            '[true, false]',
            'Geri dönünce Ses açılır',
          ],
        ],
      ],
    ],
  });

  E('yasam', {
    c: [
      [
        R`
extends Node

func _ready():
	print("hazır")

func _enter_tree():
	print("ağaca girdi")

func _init():
	print("doğdu")`,
        [
          'doğdu\nağaca girdi\nhazır',
          'hazır\nağaca girdi\ndoğdu',
          'doğdu\nhazır\nağaca girdi',
          'ağaca girdi\ndoğdu\nhazır',
        ],
        `Dosyada hangi sırayla yazdığın fark etmez. Godot önce [[_init]], sonra [[_enter_tree]], en son [[_ready]] çağırır.`,
      ],
      [
        R`
extends Node

func _ready():
	var orc = Node.new()
	add_child(orc)
	orc.queue_free()
	print(is_instance_valid(orc))
	print(orc.is_queued_for_deletion())`,
        ['true\ntrue', 'false\ntrue', 'true\nfalse', 'false\nfalse'],
        `[[queue_free()]] node'u silinecekler listesine yazar, silme karenin sonunda olur. O ana kadar ork hâlâ ortada.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func _ready():
	var target = Node2D.new()
	target.name = "Orc"
	target.free()
	if target is Node2D:
		print(target.name)
	else:
		print("hedef yok")`,
        7,
        '\tif is_instance_valid(target):',
        'hedef yok',
        `Hedef silindi, değişkende geçersiz bir bağ kaldı. Kullanmadan önce [[is_instance_valid]] ile sor.`,
      ],
      [
        R`
extends Node

var x = 0.0
var speed = 120.0

func _movement(delta):
	x += speed

func _ready():
	for frame in 10:
		_movement(0.1)
	print(x)`,
        7,
        '\tx += speed * delta',
        '120.0',
        `Hız saniyede 120, sen her karede 120 ekliyorsun. [[delta]] ile çarpmazsan hızlı bilgisayarda karakter uçar.`,
      ],
    ],
    k: [
      [
        `Bir patlama efekti: [[var lifetime := 1.0]]. [[_physics_process(delta)]] ömrü azaltsın, 0'a ya da altına inince node [[queue_free()]] ile silinsin.`,
        R`
extends Node

var lifetime := 1.0

func _physics_process(delta: float) -> void:
	lifetime -= delta`,
        R`
extends Node

var lifetime := 1.0

func _physics_process(delta: float) -> void:
	lifetime -= delta
	if lifetime <= 0.0:
		queue_free()`,
        [
          ['_physics_process(0.6)\nreturn is_queued_for_deletion()', 'false', '0.6 saniyede durur'],
          [
            '_physics_process(0.6)\n_physics_process(0.6)\nreturn is_queued_for_deletion()',
            'true',
            '1.2 saniyede silinir',
          ],
        ],
      ],
      [
        `Taret hedef arıyor: [[func choose_target(d: Array) -> Node]]: listede hâlâ geçerli olan ilk node. Hepsi silinmişse [[null]].`,
        R`
extends Node

func choose_target(d: Array) -> Node:
	return null`,
        R`
extends Node

func choose_target(d: Array) -> Node:
	for h in d:
		if is_instance_valid(h):
			return h
	return null`,
        [
          [
            'var a = Node.new()\nvar b = Node.new()\na.free()\nreturn choose_target([a, b]) == b',
            'true',
            'Silineni atlar',
          ],
          ['var a = Node.new()\na.free()\nreturn choose_target([a]) == null', 'true', 'Kimse kalmadı'],
        ],
      ],
    ],
  });

  E('grup', {
    c: [
      [
        R`
extends Node

class Orc extends Node:
	var health = 5
	func hit(n): health -= n

func _ready():
	for i in 3:
		var o = Orc.new()
		if i > 0: o.add_to_group("battle")
		add_child(o)
	get_tree().call_group("battle", "hit", 4)
	for o in get_children():
		print(o.health)`,
        ['5\n1\n1', '1\n1\n1', '5\n5\n1', '1\n5\n5'],
        `[[call_group]] sadece o etiketi taşıyanlara seslenir. İlk ork grupta olmadığı için hiç hasar almadı.`,
      ],
      [
        R`
extends Node

func _ready():
	var orc = Node.new()
	add_child(orc)
	orc.add_to_group("enemy")
	orc.add_to_group("flying")
	orc.remove_from_group("enemy")
	print(orc.is_in_group("enemy"))
	print(orc.is_in_group("flying"))`,
        ['false\ntrue', 'false\nfalse', 'true\ntrue', 'true\nfalse'],
        `Bir node birçok grupta olabilir, birinden çıkarmak ötekine dokunmaz. Büyüyle friend yaptığın ork uçmaya devam eder.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func _ready():
	for i in 2:
		var o = Node.new()
		o.name = "Orc"
		o.add_to_group("orc")
		add_child(o)
	var n = 0
	for c in get_children():
		if c.name == "Orc":
			n += 1
	print(n)`,
        11,
        '\t\tif c.is_in_group("orc"):',
        '2',
        `Aynı parent'ın altında iki "Ork" olamaz, Godot ikincinin adını değiştirir. Kim olduğunu adla sorma, gruba bak.`,
      ],
      [
        R`
extends Node

func _ready():
	for i in 3:
		var d = Node.new()
		d.add_to_group("enemy")
		add_child(d)
	var remaining = get_tree().get_nodes_in_group(
		"enemies").size()
	print("kalan: ", remaining)`,
        9,
        '\t\t"enemy").size()',
        'kalan: 3',
        `Grup adında bir harf bile kaysa Godot hata vermez, boş liste döner. Bölüm düşman varken "temizlendi" sayılır.`,
      ],
    ],
    k: [
      [
        `[[func watch_enemy(d: Array) -> void]]: her düşmanın [[died]] signal'ine bağlan. Öldükçe [[remaining]] azalsın, sonuncusu ölünce [[cleared]] yayılsın.`,
        R`
extends Node

signal cleared
var remaining := 0

class Enemy:
	signal died

func watch_enemy(d: Array) -> void:
	remaining = d.size()`,
        R`
extends Node

signal cleared
var remaining := 0

class Enemy:
	signal died

func watch_enemy(d: Array) -> void:
	remaining = d.size()
	for x in d:
		x.died.connect(_on_someone_died)

func _on_someone_died() -> void:
	remaining -= 1
	if remaining == 0:
		cleared.emit()`,
        [
          [
            'var g = []\ncleared.connect(func(): g.append(1))\nvar d = [Enemy.new(), Enemy.new()]\nwatch_enemy(d)\nd[0].died.emit()\nreturn [remaining, g.size()]',
            '[1, 0]',
            'Biri öldü, savaş sürüyor',
          ],
          [
            'var g = []\ncleared.connect(func(): g.append(1))\nvar d = [Enemy.new(), Enemy.new()]\nwatch_enemy(d)\nd[0].died.emit()\nd[1].died.emit()\nreturn [remaining, g.size()]',
            '[0, 1]',
            'Bölüm temiz',
          ],
        ],
      ],
      [
        `Mermi neye çarptığını bilmiyor. [[func hit(target: Object, n: int) -> bool]]: hedefin [[take_damage]] fonksiyonu varsa n ile çağır ve [[true]] döndür, yoksa [[false]].`,
        R`
extends Node

class Orc:
	var health := 10
	func take_damage(n: int): health -= n

class Wall:
	var stone := true

func hit(target: Object, n: int) -> bool:
	return false`,
        R`
extends Node

class Orc:
	var health := 10
	func take_damage(n: int): health -= n

class Wall:
	var stone := true

func hit(target: Object, n: int) -> bool:
	if target.has_method("take_damage"):
		target.take_damage(n)
		return true
	return false`,
        [
          ['var o = Orc.new()\nvar r = hit(o, 4)\nreturn [r, o.health]', '[true, 6]', 'Ork hasar alır'],
          ['hit(Wall.new(), 4)', 'false'],
        ],
      ],
    ],
  });

  E('bekle', {
    c: [
      [
        R`
extends Node

func cook(name, sec):
	await get_tree().create_timer(sec).timeout
	print(name)

func _ready():
	cook("çorba", 0.3)
	cook("yumurta", 0.1)
	print("ocak yandı")`,
        [
          'ocak yandı\nyumurta\nçorba',
          'çorba\nyumurta\nocak yandı',
          'ocak yandı\nçorba\nyumurta',
          'yumurta\nçorba\nocak yandı',
        ],
        `[[_ready]] kimseyi beklemiyor, ikisini de başlatıp yoluna gidiyor. Sonra süresi önce dolan önce yazar.`,
      ],
      [
        R`
extends Node

var busy = false

func open():
	if busy:
		print("meşgul")
		return
	busy = true
	await get_tree().create_timer(0.1).timeout
	print("açıldı")

func _ready():
	open()
	open()`,
        ['meşgul\naçıldı', 'açıldı\naçıldı', 'açıldı\nmeşgul', 'meşgul\nmeşgul'],
        `İlk çağrı kilidi takıp beklemeye geçti, ikincisi kapıda kaldı. Düğmeye iki kez basan oyuncu sandığı iki kez açamaz.`,
      ],
    ],
    h: [
      [
        R`
extends Node2D

func _ready():
	var tw = create_tween()
	tw.tween_property(
		self, "position", Vector2(50, 0), 0.2)
	tw.finished
	print(position)`,
        7,
        '\tawait tw.finished',
        '(50.0, 0.0)',
        `Signal'in adını yazmak beklemek sayılmaz. [[await]] olmadan kod hemen akar ve kapı daha kıpırdamadan konumu okursun.`,
      ],
      [
        R`
extends Node

func load_game():
	await get_tree().create_timer(0.1).timeout
	print("harita hazır")

func _ready():
	load_game()
	await get_tree().create_timer(0.3)
	print("başla")`,
        9,
        '\tawait get_tree().create_timer(0.3).timeout',
        'harita hazır\nbaşla',
        `[[create_timer]] sana sayacın kendisini verir. Bekleyeceğin şey onun [[timeout]] signal'i. Onu yazmazsan [[await]] hiç durmadan geçer.`,
      ],
    ],
    k: [
      [
        `Hasar alınca karakter yanıp söner. [[func blink(n: int) -> void]]: n kez [[is_shown]]'u false yap, 0.1 sn bekle, true yap, 0.1 sn bekle.`,
        R`
extends Node

var is_shown := true

func blink(n: int) -> void:
	is_shown = false`,
        R`
extends Node

var is_shown := true

func blink(n: int) -> void:
	for i in n:
		is_shown = false
		await get_tree().create_timer(0.1).timeout
		is_shown = true
		await get_tree().create_timer(0.1).timeout`,
        [
          [
            'Yanıp söner ve görünür kalır',
            s => {
              const c = s.agac(),
                g = () => c.rt.getAttr(c.inst, 'is_shown');
              c.rt.call(c.inst, 'blink', [2]);
              const d = [g()];
              for (const t of [0.15, 0.1, 0.1, 0.5]) {
                c.rt.advance(t);
                d.push(g());
              }
              return (
                d.join() === 'false,true,false,true,true' ||
                'Beklenen sıra: sönük, açık, sönük, açık. Gelen: ' + d.map(x => (x ? 'açık' : 'sönük')).join(', ')
              );
            },
          ],
        ],
      ],
      [
        `Yavaş dolan yetenek: [[func fill() -> void]]: [[energy]]'yi 1'er artırarak 3'e çıkar, her artıştan önce 0.1 saniye bekle. Sonunda [[filled]] yayılsın. Zaten doluyorsa ikinci çağrı bir şey yapmasın.`,
        R`
extends Node

signal filled
var energy := 0
var filling := false

func fill() -> void:
	energy = 3`,
        R`
extends Node

signal filled
var energy := 0
var filling := false

func fill() -> void:
	if filling:
		return
	filling = true
	while energy < 3:
		await get_tree().create_timer(0.1).timeout
		energy += 1
	filling = false
	filled.emit()`,
        [
          [
            'Yavaş dolar, iki kez basmak hızlandırmaz',
            s => {
              const c = s.agac(),
                g = () => c.rt.getAttr(c.inst, 'energy');
              c.rt.call(c.inst, 'fill', []);
              c.rt.call(c.inst, 'fill', []);
              const d = [g()];
              c.rt.advance(0.15);
              d.push(g());
              c.rt.advance(1);
              d.push(g());
              return d.join() === '0,1,3' || 'Enerji 0, 1, 3 diye gitmeliydi, gelen: ' + d.join(', ');
            },
          ],
          [
            'Sonunda haber verir',
            s => {
              const c = s.agac();
              s.GD.runIn(c.rt, c.inst, 'filled.connect(func(): energy = 50)\nfill()');
              c.rt.advance(1);
              return c.rt.getAttr(c.inst, 'energy') === 50 || "doldu signal'i gelmedi";
            },
          ],
        ],
      ],
    ],
  });

  E('sahneuret', {
    c: [
      [
        R`
extends Node2D

func _ready():
	var bullet = Node2D.new()
	add_child(bullet)
	position.x = 30
	print(bullet.position.x)
	print(bullet.global_position.x)`,
        ['0.0\n30.0', '30.0\n30.0', '0.0\n0.0', '30.0\n0.0'],
        `Mermiyi kendi altına ekledin, sen yürüyünce o da sürüklendi. Mermileri oyuncunun dışında ayrı bir node'a koymanın sebebi bu.`,
      ],
      [
        R`
extends Node

var max_count = 2

func spawn():
	if get_child_count() >= max_count:
		return
	add_child(Node.new())

func _ready():
	for i in 5:
		spawn()
	get_child(0).free()
	spawn()
	print(get_child_count())`,
        ['2', '5', '1', '3'],
        `Sınır dolunca doğum durur. Biri silinince yer açılır, sonraki çağrı onu doldurur ve sayı yine 2 olur.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func _ready():
	for i in 3:
		var s = Node2D.new()
		s.position = Vector2(40, 0)
		add_child(s)
	for c in get_children():
		print(c.position.x)`,
        6,
        '\t\ts.position = Vector2(40 * i, 0)',
        '0.0\n40.0\n80.0',
        `Üç slime üst üste doğuyor, ekranda tek slime varmış gibi duruyor. Her birine döngü sayacından ayrı bir yer hesapla.`,
      ],
      [
        R`
extends Node

func _ready():
	var bullets = Node.new()
	bullets.name = "Bullets"
	add_child(bullets)
	for i in 4:
		add_child(Node.new())
	print("ekranda ",
		$Bullets.get_child_count())`,
        8,
        '\t\tbullets.add_child(Node.new())',
        'ekranda 4',
        `Çıplak [[add_child]] script'in olduğu node'a ekler. Mermiler kutusu boş kalır, "en çok 10 mermi" sınırın hiç tutmaz.`,
      ],
    ],
    k: [
      [
        `Boss mermileri halka halinde saçıyor. [[func ring(n: int, r: float) -> void]]: n tane [[Node2D]]'yi r yarıçaplı çembere eşit aralıkla diz ve çocuk yap. İlki sağda, [[Vector2.RIGHT.rotated(angle)]] işini görür.`,
        R`
extends Node

func ring(n: int, r: float) -> void:
	for i in n:
		add_child(Node2D.new())`,
        R`
extends Node

func ring(n: int, r: float) -> void:
	for i in n:
		var m = Node2D.new()
		var direction = Vector2.RIGHT.rotated(TAU * i / n)
		m.position = direction * r
		add_child(m)`,
        [
          ['ring(6, 10.0)\nreturn get_child_count()', '6', '6 mermi'],
          [
            'ring(4, 50.0)\nreturn [get_child(0).position, get_child(1).position]',
            '[Vector2(50, 0), Vector2(0, 50)]',
            'Çeyrek turla dizilir',
          ],
        ],
      ],
      [
        `Yerde kan lekesi birikmesin. [[func clean(max_count: int) -> void]]: çocuk sayısı [[max_count]]'u aşıyorsa en eskilerden başlayıp [[free()]] ile sil.`,
        R`
extends Node

func clean(max_count: int) -> void:
	pass`,
        R`
extends Node

func clean(max_count: int) -> void:
	while get_child_count() > max_count:
		get_child(0).free()`,
        [
          [
            'for a in ["A", "B", "C", "D"]:\n\tvar n = Node.new()\n\tn.name = a\n\tadd_child(n)\nclean(2)\nreturn [get_child_count(), str(get_child(0).name)]',
            '[2, "C"]',
            'En yeni ikisi kalır',
          ],
          ['add_child(Node.new())\nclean(5)\nreturn get_child_count()', '1', 'Sınır aşılmadıysa dokunma'],
        ],
      ],
    ],
  });

  E('otoyol', {
    c: [
      [
        R`
extends Node

signal gold_received(n)

func _label(n): print("yazı ", n)
func _sound(n): print("ses ", n)

func _ready():
	gold_received.connect(_label)
	gold_received.connect(_sound)
	gold_received.disconnect(_label)
	gold_received.emit(10)`,
        ['ses 10', 'yazı 10\nses 10', 'yazı 10', 'ses 10\nyazı 10'],
        `[[disconnect]] tek dinleyiciyi hattan çıkarır, ötekiler dinlemeye devam eder. Signal'i yayan bundan habersizdir.`,
      ],
      [
        R`
extends Node

signal quest_finished

func _ready():
	quest_finished.emit()
	quest_finished.connect(
		func(): print("tebrikler"))
	quest_finished.emit()
	print("son")`,
        ['tebrikler\nson', 'tebrikler\ntebrikler\nson', 'son\ntebrikler', 'son'],
        `Signal geçmişi saklamaz. İlk yayında dinleyen yoktu, o haber uçup gitti.`,
      ],
    ],
    h: [
      [
        R`
extends Node

var gold = 30

func spend(n):
	if gold < 0:
		return false
	gold -= n
	return true

func _ready():
	print(spend(50), " ", gold)`,
        6,
        '\tif gold < n:',
        'false 30',
        `Soru "borcum var mı?" olmuş, "param yetiyor mu?" olmalıydı. Oyuncu 30 altınla 50'lik kılıcı alıp -20'ye düşer.`,
      ],
      [
        R`
extends Node

signal quest_finished
var remaining = 2

func slime_died(n):
	remaining -= n
	if remaining == 0:
		quest_finished.emit()

func _ready():
	quest_finished.connect(
		func(): print("görev tamam"))
	slime_died(3)`,
        8,
        '\tif remaining <= 0:',
        'görev tamam',
        `Tek bombayla 3 slime ölünce sayaç -1'e atlıyor ve 0'a hiç uğramıyor. Görev sonsuza kadar açık kalır.`,
      ],
    ],
    k: [
      [
        `Metinle çalışan küçük bir olay hattı. [[listen(event, f)]] fonksiyonu o olaya kaydetsin, [[send(event, data)]] kayıtlı herkesi veriyle çağırsın. Dinleyen yoksa bir şey olmasın.`,
        R`
extends Node

var listener := {}

func listen(event: String, f: Callable) -> void:
	pass

func send(event: String, data) -> void:
	pass`,
        R`
extends Node

var listener := {}

func listen(event: String, f: Callable) -> void:
	if not listener.has(event):
		listener[event] = []
	listener[event].append(f)

func send(event: String, data) -> void:
	for f in listener.get(event, []):
		f.call(data)`,
        [
          [
            'var g = []\nlisten("gold", func(v): g.append(v))\nlisten("gold", func(v): g.append(v * 2))\nsend("gold", 5)\nreturn g',
            '[5, 10]',
            'İki dinleyici de duyar',
          ],
          ['var g = []\nlisten("gold", func(v): g.append(v))\nsend("death", 5)\nreturn g', '[]', 'Başka olay karışmaz'],
        ],
      ],
      [
        `[[func report_score(p: int) -> void]]: p, [[record_score]]'dan büyükse rekoru güncelle ve [[new_record]]'u p ile yay. Değilse sessiz kal.`,
        R`
extends Node

signal new_record(p: int)
var record_score := 100

func report_score(p: int) -> void:
	new_record.emit(p)`,
        R`
extends Node

signal new_record(p: int)
var record_score := 100

func report_score(p: int) -> void:
	if p > record_score:
		record_score = p
		new_record.emit(p)`,
        [
          [
            'var g = []\nnew_record.connect(func(p): g.append(p))\nreport_score(80)\nreport_score(100)\nreturn [record_score, g]',
            '[100, []]',
            'Eşit puan rekor sayılmaz',
          ],
          [
            'var g = []\nnew_record.connect(func(p): g.append(p))\nreport_score(150)\nreport_score(120)\nreturn [record_score, g]',
            '[150, [150]]',
            'Bir kez haber verir',
          ],
        ],
      ],
    ],
  });

  E('arayuz', {
    c: [
      [
        R`
extends Node

func _select_level(no):
	print("bölüm ", no)

func _ready():
	for i in 3:
		var b = Button.new()
		b.pressed.connect(_select_level.bind(i + 1))
		add_child(b)
	get_child(1).pressed.emit()`,
        ['bölüm 2', 'bölüm 1', 'bölüm 3', 'bölüm 1\nbölüm 2\nbölüm 3'],
        `Her düğmeye kendi numarası iliştirildi. İndeks 1 ikinci düğmedir, onun numarası da 2.`,
      ],
      [
        R`
extends Node

func _ready():
	var menu = VBoxContainer.new()
	add_child(menu)
	var b = Button.new()
	menu.add_child(b)
	menu.visible = false
	print(b.visible)
	print(b.is_visible_in_tree())`,
        ['true\nfalse', 'false\nfalse', 'true\ntrue', 'false\ntrue'],
        `Menüyü gizleyince içindekiler ekrandan kalkar ama kendi [[visible]] ayarları değişmez. Menü açılınca eski hallerine dönerler.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func _ready():
	var score = 40
	var label_text = Label.new()
	add_child(label_text)
	label_text.text = score
	print(label_text.text)`,
        7,
        '\tlabel_text.text = str(score)',
        '40',
        `[[text]] metin ister, eline sayı tutuşturunca Godot atamayı reddeder. [[str()]] ile çevir.`,
      ],
      [
        R`
extends Node

func color(health, maximum):
	if health / maximum <= 0.25:
		return "red"
	return "white"

func _ready():
	print(color(60, 100))
	print(color(10, 100))`,
        4,
        '\tif float(health) / maximum <= 0.25:',
        'white\nred',
        `İki int bölününce 60 / 100 sıfır eder, can çubuğu hep kırmızı yanar. Birini [[float()]] yap.`,
      ],
    ],
    k: [
      [
        `[[func write_health(l: Label, health, maximum) -> void]]: yazı [["30/100"]] biçiminde olsun. Can tam doluysa etiketi gizle, yoksa göster.`,
        R`
extends Node

func write_health(l: Label, health, maximum) -> void:
	l.text = "?"`,
        R`
extends Node

func write_health(l: Label, health, maximum) -> void:
	l.text = "%d/%d" % [health, maximum]
	l.visible = health < maximum`,
        [
          [
            'var l = Label.new()\nwrite_health(l, 30, 100)\nreturn [l.text, l.visible]',
            '["30/100", true]',
            'Yaralıyken görünür',
          ],
          [
            'var l = Label.new()\nwrite_health(l, 50, 50)\nvar a = l.visible\nwrite_health(l, 49, 50)\nreturn [a, l.visible]',
            '[false, true]',
            'Doluyken gizli, vurulunca açılır',
          ],
        ],
      ],
      [
        `"Ödülü al" düğmesi bir kez çalışsın. [[func single_press(b: Button, f: Callable) -> void]]: basılınca düğme [[disabled]] olsun ve [[f]] çağrılsın.`,
        R`
extends Node

func single_press(b: Button, f: Callable) -> void:
	pass`,
        R`
extends Node

func single_press(b: Button, f: Callable) -> void:
	b.pressed.connect(func():
		b.disabled = true
		f.call())`,
        [
          [
            'var g = []\nvar b = Button.new()\nsingle_press(b, func(): g.append("gold"))\nvar before = b.disabled\nb.pressed.emit()\nreturn [before, b.disabled, g]',
            '[false, true, ["gold"]]',
            'Basınca ödül gelir, düğme kapanır',
          ],
        ],
      ],
    ],
  });

  /* ---------------- Profesyonel kod okuma ---------------- */

  E('stil', {
    c: [
      [
        R`
extends Node

var health := 10

func is_dead() -> bool:
	return health <= 0

func take_damage(amount: int) -> bool:
	if is_dead():
		return false
	health -= amount
	return true

func _ready() -> void:
	print(take_damage(12), " ", take_damage(5))
	print(health)`,
        ['true false\n-2', 'true true\n-7', 'false false\n10', 'true false\n0'],
        `İlk vuruş oyuncuyu öldürür, ikincisi [[is_dead()]] kapısından döner. Sınırlama olmadığı için can -2'de kalır, bunu da okurken fark etmelisin.`,
      ],
      [
        R`
extends Node

var ammo := 2
var _cooldown := 0.0

func can_shoot() -> bool:
	return ammo > 0 and _cooldown <= 0.0

func shoot() -> void:
	if not can_shoot():
		return
	ammo -= 1
	_cooldown = 0.5

func _ready() -> void:
	shoot()
	shoot()
	print(ammo)`,
        ['1', '0', '2', '-1'],
        `İlk atış cooldown'ı başlatır. İkincisi hemen ardından geldiği için [[can_shoot()]] hayır der, mermi gitmez.`,
      ],
    ],
    h: [
      [
        R`
extends Node

signal health_changed(old_value, new_value)
var health := 50

func hit(amount: int) -> void:
	var old_value := health
	health -= amount
	health_changed.emit(health, old_value)

func _ready() -> void:
	health_changed.connect(
		func(a, b): print(a, " -> ", b))
	hit(20)`,
        9,
        '\thealth_changed.emit(old_value, health)',
        '50 -> 30',
        `Signal önce eskiyi, sonra yeniyi vaat ediyor. Ters yollarsan Godot ses çıkarmaz, can çubuğu hasar alınca dolar.`,
      ],
      [
        R`
extends Node

var speed := 100

func setup(speed: int) -> void:
	speed = speed

func _ready() -> void:
	setup(250)
	print(speed)`,
        6,
        '\tself.speed = speed',
        '250',
        `Parametre alanla aynı adı taşıyınca onu gölgeler, satır parametreyi kendine atar. [[self.]] yaz ya da parametreye [[p_speed]] de.`,
      ],
    ],
    k: [
      [
        `[[func add_xp(amount: int) -> void]]: her 100 xp bir seviye eder. Seviye atladıkça 100 düş, [[level]]'i artır, [[leveled_up]]'ı yeni seviyeyle yay. Tek seferde birkaç seviye atlanabilir.`,
        R`
extends Node

signal leveled_up(new_level: int)
var level := 1
var xp := 0

func add_xp(amount: int) -> void:
	xp += amount`,
        R`
extends Node

signal leveled_up(new_level: int)
var level := 1
var xp := 0

func add_xp(amount: int) -> void:
	xp += amount
	while xp >= 100:
		xp -= 100
		level += 1
		leveled_up.emit(level)`,
        [
          ['add_xp(40)\nreturn [level, xp]', '[1, 40]', '40 xp yetmez'],
          [
            'var g = []\nleveled_up.connect(func(n): g.append(n))\nadd_xp(230)\nreturn [level, xp, g]',
            '[3, 30, [2, 3]]',
            '230 xp iki seviye',
          ],
        ],
      ],
      [
        `[[func remove_item(item: String) -> bool]]: eşya çantadaysa bir tanesini çıkar ve [[true]] döndür. Yoksa çantaya dokunma, [[false]].`,
        R`
extends Node

var _bag: Array[String] = ["key", "bow", "key"]

func remove_item(item: String) -> bool:
	return false`,
        R`
extends Node

var _bag: Array[String] = ["key", "bow", "key"]

func remove_item(item: String) -> bool:
	if not _bag.has(item):
		return false
	_bag.erase(item)
	return true`,
        [
          [
            'var r = remove_item("key")\nreturn [r, _bag.size(), _bag.has("key")]',
            '[true, 2, true]',
            'Sadece bir anahtar gider',
          ],
          ['var r = remove_item("map")\nreturn [r, _bag.size()]', '[false, 3]', 'Olmayan eşya'],
        ],
      ],
    ],
  });

  E('envanter', {
    c: [
      [
        R`
extends Node

func add(slots: Array, amount: int) -> int:
	for i in slots.size():
		var moved := mini(amount, 5 - slots[i])
		slots[i] += moved
		amount -= moved
	return amount

func _ready() -> void:
	var slots := [4, 0]
	print(add(slots, 8), " ", slots)`,
        ['2 [5, 5]', '6 [5, 5]', '0 [5, 7]', '8 [4, 0]'],
        `İlk yuvaya 1, ikinciye 5 sığar. Dönen 2, yere düşecek iksir sayısı.`,
      ],
      [
        R`
extends Node

func _ready() -> void:
	var slots := []
	slots.resize(4)
	slots[1] = "sword"
	print(slots.size(), " ", slots.count(null))
	print(slots[0])`,
        ['4 3\n<null>', '1 0\nsword', '4 3\n0', '2 1\n<null>'],
        `[[resize(4)]] dört boş yuva açar, içleri null. Çantanın boyu sabit kalır, dolu olup olmadığına null ile bakarsın.`,
      ],
    ],
    h: [
      [
        R`
extends Node

const MAX_STACK := 10

func fill(count: int, amount: int) -> int:
	var moved := mini(amount, MAX_STACK)
	return count + moved

func _ready() -> void:
	print(fill(7, 6))`,
        6,
        '\tvar moved := mini(amount, MAX_STACK - count)',
        '10',
        `Yuvada zaten 7 tane var, sığan 3. Boş yuva hesabını dolu yuvaya uygulayınca 13'lük yığın çıkıyor.`,
      ],
      [
        R`
extends Node

func _ready() -> void:
	var slots := [null, {"count": 3}, null]
	var total := 0
	for stack in slots:
		if stack["count"] > 0:
			total += stack["count"]
	print(total)`,
        7,
        '\t\tif stack != null:',
        '3',
        `Boş yuva null, onun "count"u olmaz ve oyun ilk yuvada durur. Önce yuva dolu mu diye bak.`,
      ],
    ],
    k: [
      [
        `[[func free_space(slots: Array, cap: int) -> int]]: yuvalar ya [[null]] ya da adet. Çantaya bu eşyadan daha kaç tane sığar?`,
        R`
extends Node

func free_space(slots: Array, cap: int) -> int:
	return 0`,
        R`
extends Node

func free_space(slots: Array, cap: int) -> int:
	var total := 0
	for count in slots:
		if count == null:
			total += cap
		else:
			total += cap - count
	return total`,
        [
          ['free_space([null, 3], 5)', '7'],
          ['free_space([5, 5], 5)', '0'],
          ['free_space([null, null], 10)', '20'],
        ],
      ],
      [
        `"Çantayı düzenle" düğmesi: [[func compact(slots: Array) -> Array]]: dolu yuvaları sırayı bozmadan başa topla, kalanı [[null]] olsun. Yuva sayısı değişmesin.`,
        R`
extends Node

func compact(slots: Array) -> Array:
	return slots`,
        R`
extends Node

func compact(slots: Array) -> Array:
	var out := slots.filter(
		func(s): return s != null)
	out.resize(slots.size())
	return out`,
        [
          ['compact([null, "bow", null, "key"])', '["bow", "key", null, null]'],
          ['compact(["a", "b"])', '["a", "b"]'],
        ],
      ],
    ],
  });

  E('fsm', {
    c: [
      [
        R`
extends Node

class State:
	var label: String
	func _init(n): label = n
	func enter(): print("+", label)
	func exit(): print("-", label)

var current: State

func change_state(next: State) -> void:
	if current: current.exit()
	current = next
	current.enter()

func _ready() -> void:
	change_state(State.new("idle"))
	change_state(State.new("run"))`,
        ['+idle\n-idle\n+run', '+idle\n+run\n-idle', '-idle\n+idle\n+run', '+idle\n+run'],
        `İlk geçişte çıkılacak bir durum yok. İkincisinde önce eskiye [[exit()]], sonra yeniye [[enter()]] denir.`,
      ],
      [
        R`
extends Node

func next_state(state, on_floor) -> String:
	if state == "Jump" and on_floor:
		return "Idle"
	return ""

func _ready() -> void:
	var state := "Jump"
	for on_floor in [false, false, true]:
		var next := next_state(state, on_floor)
		if next != "":
			state = next
		print(state)`,
        ['Jump\nJump\nIdle', 'Jump\nJump\nJump', 'Jump\nIdle\nIdle', 'Idle\nIdle\nIdle'],
        `Boş metin "olduğun yerde kal" demek. Durum ancak yere değince değişir, o ana kadar her karede Jump çalışır.`,
      ],
    ],
    h: [
      [
        R`
extends Node

class Player:
	var speed := 150

class RunState:
	func enter(p): p.speed *= 2
	func exit(p): p.speed -= 100

func _ready() -> void:
	var p := Player.new()
	var s := RunState.new()
	s.enter(p)
	s.exit(p)
	print(p.speed)`,
        8,
        '\tfunc exit(p): p.speed /= 2',
        '150',
        `Hız 100'ken test edilmiş, orada ikisi aynı sonucu verir. [[enter]] ne yaptıysa [[exit]] tam tersini yapmalı, yoksa her koşuda hız kayar.`,
      ],
      [
        R`
extends Node

var speeds := {"Idle": 0, "Run": 200}

func update(input_dir: float) -> String:
	if input_dir != 0.0:
		return "run"
	return "Idle"

func _ready() -> void:
	print(speeds[update(1.0)])`,
        7,
        '\t\treturn "Run"',
        '200',
        `Sözlükte "Run" var, "run" yok. Metinle taşınan durum adında tek harf oyunu durdurur, bu yüzden adları const yapan çok olur.`,
      ],
    ],
    k: [
      [
        `[[class JumpState extends State]] yaz: [[enter()]] oyuncunun [[velocity_y]] değerini -400.0 yapsın. [[update()]] oyuncu yerdeyse ([[on_floor]]) [["Idle"]], havadaysa [[""]] döndürsün.`,
        R`
extends Node

class Player:
	var velocity_y := 0.0
	var on_floor := false

class State:
	var player: Player
	func enter() -> void: pass
	func update() -> String: return ""

class JumpState extends State:
	pass`,
        R`
extends Node

class Player:
	var velocity_y := 0.0
	var on_floor := false

class State:
	var player: Player
	func enter() -> void: pass
	func update() -> String: return ""

class JumpState extends State:
	func enter() -> void:
		player.velocity_y = -400.0
	func update() -> String:
		return "Idle" if player.on_floor else ""`,
        [
          [
            'var s = JumpState.new()\ns.player = Player.new()\ns.enter()\nreturn [s.player.velocity_y, s.update()]',
            '[-400.0, ""]',
            'Zıplar ve havada kalır',
          ],
          [
            'var s = JumpState.new()\ns.player = Player.new()\ns.player.on_floor = true\nreturn s.update()',
            '"Idle"',
            'Yere değince biter',
          ],
        ],
      ],
      [
        `[[func change_state(new_name: String) -> void]]: zaten o durumdaysa bir şey yapma. Yoksa eskisini [[previous]]'a yaz, [[state_name]]'i değiştir, [[changes]]'i 1 artır.`,
        R`
extends Node

var state_name := "Idle"
var previous := ""
var changes := 0

func change_state(new_name: String) -> void:
	state_name = new_name`,
        R`
extends Node

var state_name := "Idle"
var previous := ""
var changes := 0

func change_state(new_name: String) -> void:
	if new_name == state_name:
		return
	previous = state_name
	state_name = new_name
	changes += 1`,
        [
          [
            'change_state("Run")\nchange_state("Jump")\nreturn [previous, state_name, changes]',
            '["Run", "Jump", 2]',
            'Önceki durum saklanır',
          ],
          [
            'change_state("Run")\nchange_state("Run")\nreturn [previous, changes]',
            '["Idle", 1]',
            'Aynı duruma geçiş sayılmaz',
          ],
        ],
      ],
    ],
  });

  E('ayikla', {
    c: [
      [
        R`
extends Node

func _ready() -> void:
	var scores := ["10", "9", "25"]
	scores.sort()
	print(scores)`,
        ['["10", "25", "9"]', '["9", "10", "25"]', '["25", "10", "9"]'],
        `Metinler harf harf karşılaştırılır, "9" en büyük ilk karakterle sona gider. Skor tablon saçmalıyorsa sayılar metin mi diye bak.`,
      ],
      [
        R`
extends Node

func _ready() -> void:
	var t := 0.0
	for i in 3:
		t += 0.1
	print(t == 0.3)
	print(is_equal_approx(t, 0.3))`,
        ['false\ntrue', 'true\ntrue', 'true\nfalse', 'false\nfalse'],
        `0.1 bilgisayarda tam tutulamaz, üç kez toplayınca 0.3'ü kıl payı ıskalar. Float'ları [[==]] yerine [[is_equal_approx]] ile karşılaştır.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func hit_all(hp: Array) -> Array:
	for i in range(hp.size() - 1):
		hp[i] -= 10
	return hp

func _ready() -> void:
	print(hit_all([30, 40, 50]))`,
        4,
        '\tfor i in range(hp.size()):',
        '[20, 30, 40]',
        `[[range]] son sayıyı zaten almaz, bir daha çıkarınca son düşman patlamadan sağ kurtulur. "Hep sonuncuya bir şey olmuyor" bu hatanın imzası.`,
      ],
      [
        R`
extends Node

func is_warm(color: String) -> bool:
	return color == "red" or "orange"

func _ready() -> void:
	print(is_warm("orange"))
	print(is_warm("blue"))`,
        4,
        '\treturn color == "red" or color == "orange"',
        'true\nfalse',
        `[[or]]'un sağında tek başına duran "orange" dolu bir metin, yani hep true. Karşılaştırmayı iki tarafta da yazman gerekir.`,
      ],
    ],
    k: [
      [
        `[[func error_line(place: String) -> int]]: [["res://hud.gd:14"]] gibi bir yerden satır numarasını çıkar. İpucu: [[split(":")]].`,
        R`
extends Node

func error_line(place: String) -> int:
	return 0`,
        R`
extends Node

func error_line(place: String) -> int:
	var parts = place.split(":")
	return int(parts[-1])`,
        [
          ['error_line("res://hud.gd:14")', '14'],
          ['error_line("res://ui/menu.gd:203")', '203'],
        ],
      ],
      [
        `Kare süreleri kaydedilmiş, takılmanın başladığı yeri arıyorsun. [[func first_spike(t: Array, limit: int) -> int]]: limiti aşan ilk değerin indeksi, yoksa -1.`,
        R`
extends Node

func first_spike(t: Array, limit: int) -> int:
	return -1`,
        R`
extends Node

func first_spike(t: Array, limit: int) -> int:
	for i in t.size():
		if t[i] > limit:
			return i
	return -1`,
        [
          ['first_spike([16, 17, 90, 16, 80], 30)', '2'],
          ['first_spike([16, 30], 30)', '-1'],
          ['first_spike([], 30)', '-1'],
        ],
      ],
    ],
  });

  E('duzenle', {
    c: [
      [
        R`
extends Node

func _ready() -> void:
	print(int(3 * 1.5) + int(3 * 1.5))
	print(int((3 + 3) * 1.5))`,
        ['8\n9', '9\n9', '8\n8', '9\n8'],
        `"Aynı hesabı kısalttım" derken yuvarlamanın yeri değişti: 4 + 4 ile 9 aynı şey olmaz. Sadeleştirmeden önce testin dursun.`,
      ],
      [
        R`
extends Node

const BASE := 10
const BONUS := {"crit": 2.0, "weak": 0.5}

func damage(tags: Array) -> float:
	var result := float(BASE)
	for tag in tags:
		result *= BONUS.get(tag, 1.0)
	return result

func _ready() -> void:
	print(damage(["crit", "crit"]))
	print(damage(["crit", "weak", "fire"]))`,
        ['40.0\n10.0', '20.0\n10.0', '40.0\n0.0', '40.0\n25.0'],
        `Uzun bir if zinciri yerine tablo ve döngü. Etiketler sırayla çarpılır, tabloda olmayan "fire" 1.0 sayılır.`,
      ],
    ],
    h: [
      [
        R`
extends Node

func total(bag: Dictionary) -> int:
	var sum := 0
	sum += bag["sword"] * 50
	sum += bag["bow"] * 40
	sum += bag["bow"] * 5
	return sum

func _ready() -> void:
	print(total(
		{"sword": 1, "bow": 1, "potion": 4}))`,
        7,
        '\tsum += bag["potion"] * 5',
        '110',
        `Satırı kopyalayıp fiyatı değiştirmişsin, eşyanın adı eski kalmış. Tabloya çevirip döngüyle toplasan bu hataya yer kalmaz.`,
      ],
      [
        R`
extends Node

func shoot(alive: bool, ammo: int) -> String:
	if not alive and ammo <= 0:
		return "click"
	return "bang"

func _ready() -> void:
	print(shoot(true, 0))
	print(shoot(true, 3))`,
        4,
        '\tif not alive or ammo <= 0:',
        'click\nbang',
        `Eski kod "hayattaysa ve mermi varsa ateş et" diyordu. Şartı ters çevirirken [[and]] de [[or]]'a döner, engellerden biri yeter.`,
      ],
    ],
    k: [
      [
        `Uzun bir if zincirini tabloya çevir. [[const DROPS]] hazır. [[func total_drops(kills: Array) -> int]]: ölen türlerin bıraktığı toplam altın, tabloda olmayan tür 0.`,
        R`
extends Node

const DROPS := {"slime": 2, "orc": 5}

func total_drops(kills: Array) -> int:
	return 0`,
        R`
extends Node

const DROPS := {"slime": 2, "orc": 5}

func total_drops(kills: Array) -> int:
	var total := 0
	for type in kills:
		total += DROPS.get(type, 0)
	return total`,
        [
          ['total_drops(["slime", "orc", "slime"])', '9'],
          ['total_drops(["ghost"])', '0'],
          ['total_drops([])', '0'],
        ],
      ],
      [
        `Aynı satırın üç kopyası var ve biri unutulmuş. [[func level_up(hero: Dictionary) -> Dictionary]]: [["hp"]], [["mp"]] ve [["str"]] 10'ar artsın, hiçbiri 100'ü geçmesin. Döngüyle yaz.`,
        R`
extends Node

func level_up(hero: Dictionary) -> Dictionary:
	hero["hp"] = mini(hero["hp"] + 10, 100)
	hero["mp"] = mini(hero["mp"] + 10, 100)
	hero["str"] = hero["str"] + 10
	return hero`,
        R`
extends Node

func level_up(hero: Dictionary) -> Dictionary:
	for stat in ["hp", "mp", "str"]:
		hero[stat] = mini(hero[stat] + 10, 100)
	return hero`,
        [
          ['level_up({"hp": 50, "mp": 95, "str": 8})', '{"hp": 60, "mp": 100, "str": 18}'],
          ['level_up({"hp": 1, "mp": 1, "str": 99})["str"]', '100'],
        ],
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
