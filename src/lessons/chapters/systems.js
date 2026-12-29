/* systems.js — Algoritmalar bölümüne ekler ve "Oyun sistemleri" bölümü */
(function (root) {
  'use strict';
  const D = root.DERS,
    R = String.raw;

  /* ================= ALGORİTMALAR (ek) ================= */
  D('buyuko', 'a', 'Big O: kodun neden yavaşladı?', {
    k: `**Big O**, veri büyüdükçe işin ne kadar arttığını gösterir. Oyunun 10 düşmanla akıyor, 500 düşmanla takılıyorsa şunu sor: düşman sayısı iki katına çıkınca iş kaç katına çıkıyor?

- **O(1)**: hep aynı. [[list[5]]], [[dictionary.has(x)]]
- **O(log n)**: her adımda yarısı kalır. Binary search
- **O(n)**: bir kez baştan sona. [[for x in list]], [[list.has(x)]], [[list.find(x)]]
- **O(n log n)**: iyi bir sıralama. [[sort()]]
- **O(n²)**: iç içe iki döngü, herkes herkese bakar

n = 1000 ise O(n) bin adım, O(n²) bir milyon adım sürer. Oyun bunu saniyede 60 kez yaparsa takılır.

O(n²) bazen iç içe iki [[for]] gibi görünmez. Bu kodda ikinci döngü gizli:

~~~
for a in list:
    if a in others:     # others diziyse her seferinde baştan arar
~~~

[[others]] bir **sözlük** olursa [[dictionary.has(x)]] tek adımda cevap verir, kaç eleman olursa olsun.

Bunu her yerde yapma. 20 elemanlık bir listede fark etmez. Önce ölç (Godot'da Hata Ayıklayıcı → Profil Oluşturucu), sonra en yavaş yeri düzelt.`,
    g: R`
Aşağıdaki iki fonksiyon doğru çalışıyor ama O(n²). İkisini de O(n) yap:

- [[func has_duplicate(d: Array) -> bool]]: aynı eleman iki kez geçiyor mu?
- [[func common_items(a: Array, b: Array) -> Array]]: a'da olup b'de de bulunanlar, a'daki sırayla ve tekrarsız.

Dizilerde [[has]], [[count]], [[find]] ve [[if x in list]] kullanma, hepsi gizli birer döngüdür. Sözlükte [[has]] serbest. Testler sadece sonucu değil, **adım sayısını** da ölçer.
`,
    b: R`
func has_duplicate(d: Array) -> bool:
	for i in d.size():
		for j in d.size():
			if i != j and d[i] == d[j]:
				return true
	return false

func common_items(a: Array, b: Array) -> Array:
	var result = []
	for x in a:
		for y in b:
			if x == y and not result.has(x):
				result.append(x)
	return result
`,
    z: R`
func has_duplicate(d: Array) -> bool:
	var seen = {}
	for x in d:
		if seen.has(x):
			return true
		seen[x] = true
	return false

func common_items(a: Array, b: Array) -> Array:
	var group_set = {}
	for y in b:
		group_set[y] = true
	var result = []
	for x in a:
		if group_set.has(x):
			result.append(x)
			group_set.erase(x)
	return result
`,
    i: [
      'Gördüklerini bir sözlükte tut: [[seen[x] = true]]. Yeni eleman zaten [[has]] ise tekrar var.',
      "[[common_items]]: önce b'yi bir sözlüğe dök (bir döngü), sonra a'yı gez (ikinci, ayrı döngü). İç içe değil, art arda.",
      'Tekrarları önlemek için eklediğin elemanı kümeden sil: [[group_set.erase(x)]].',
    ],
    t: [
      ['has_duplicate([1, 2, 3, 2])', 'true'],
      ['has_duplicate([1, 2, 3])', 'false'],
      ['has_duplicate([])', 'false'],
      ['common_items([3, 1, 2, 3], [3, 2, 9])', '[3, 2]'],
      [
        'has_duplicate: 400 elemanda 5000 adımdan az',
        s => {
          const x = s.steps('return has_duplicate(range(400))').steps;
          return x < 5000 || x + ' adım sürdü; iç içe döngü yerine sözlük kullan';
        },
      ],
      [
        'ortaklar: 300 elemanda 6000 adımdan az',
        s => {
          const x = s.steps('return common_items(range(300), range(300, 600))').steps;
          return x < 6000 || x + ' adım sürdü';
        },
      ],
      [
        'Dizide gizli arama yok',
        s =>
          !/\b(a|b|d|result)\.(has|count|find)\(|\bif\b.*\bin (a|b|d|result)\b/.test(s.src.replace(/#.*/g, '')) ||
          'Dizide has, count, find ya da in gizli bir döngüdür; sözlük kullan',
      ],
    ],
    ne: 'İki O(n²) fonksiyonu, hafızada bir sözlük tutarak O(n) yaptın: bellekle hız satın aldın.',
    oyun: 'Çarpışma ve hedef arama gibi her karede çalışan döngülerde bunu mutlaka düşün.',
    q: {
      c: [
        R`
func _ready():
	var n = 0
	for i in 10:
		for j in 10:
			n += 1
	for i in 10:
		n += 1
	print(n)`,
        ['110', '100', '20'],
        'İç içe döngüler çarpılır (10×10), art arda döngüler toplanır (+10).',
      ],
      h: [
        R`
func count_items(d):
	var s = {}
	for x in d:
		s[x] = 1
	return s

func _ready():
	print(count_items(["a", "b", "a"])["a"])`,
        4,
        '\t\ts[x] = s.get(x, 0) + 1',
        '2',
        'Her seferinde 1 yazılıyordu; önceki sayının üstüne eklemek gerekir.',
      ],
      k: [
        '[[func first_duplicate(d: Array) -> Variant]]: ikinci kez görülen ilk eleman, yoksa null. Tek döngüyle.',
        'func first_duplicate(d: Array) -> Variant:\n\treturn -1',
        'func first_duplicate(d: Array) -> Variant:\n\tvar g = {}\n\tfor x in d:\n\t\tif g.has(x):\n\t\t\treturn x\n\t\tg[x] = true\n\treturn null',
        [
          ['first_duplicate([4, 7, 2, 7, 4])', '7'],
          ['first_duplicate([1, 2])', 'null'],
        ],
      ],
    },
  });

  D('bellek', 'a', 'Dynamic programming: aynı işi iki kez yapma', {
    k: `**Dynamic programming**, küçük soruların cevabını bir yere yazıp büyük soruyu onlarla çözmektir. Böylece aynı işi iki kez yapmazsın.

Fibonacci'de [[fib(30)]] bir milyondan fazla çağrı yapar, çünkü aynı sayıları tekrar tekrar hesaplar. **Bulduğun cevabı yazarsan** her birini bir kez hesaplarsın:

~~~
var notebook = {}
func fib(n):
    if n < 2:
        return n
    if notebook.has(n):
        return notebook[n]
    notebook[n] = fib(n - 1) + fib(n - 2)
    return notebook[n]
~~~

Buna **memoization** denir. Küçük cevaplardan başlayıp bir **tablo** da doldurabilirsin, o zaman recursion'a gerek kalmaz.

Bunu şu iki durumda kullan:

- Büyük cevap küçük cevaplardan bulunuyorsa.
- Aynı küçük sorular tekrar tekrar geliyorsa.

Mesela elinde 3 ve 4 değerinde paralar var, 6 ödeyeceksin. Önce 4 verirsen kalan 2'yi ödeyemezsin. Doğrusu 3 + 3. Tablo bütün yollara bakar:

~~~
least[amount] = 1 + min(least[amount - coins])   # her para için
~~~`,
    g: R`
- [[func stairs(n: int) -> int]]: her adımda 1 ya da 2 basamak çıkabiliyorsun. n basamağı kaç farklı yolla çıkarsın? (n = 0 için 1)
- [[func min_coins(coin_list: Array, amount: int) -> int]]: tutarı tam ödeyen en az para adedi; olmuyorsa -1. Her paradan sınırsız var.
- [[func best_bag(items: Array, capacity: int) -> int]]: her eşya [[{"weight": 3, "value": 40}]], her birinden **bir tane** var. Kapasiteyi aşmadan en yüksek toplam değer.
`,
    b: R`
func stairs(n: int) -> int:
	if n <= 1:
		return 1
	return stairs(n - 1) + stairs(n - 2)

func min_coins(coin_list: Array, amount: int) -> int:
	return -1

func best_bag(items: Array, capacity: int) -> int:
	return 0
`,
    z: R`
func stairs(n: int) -> int:
	var previous := 1
	var current := 1
	for i in range(2, n + 1):
		var new_value := previous + current
		previous = current
		current = new_value
	return current

func min_coins(coin_list: Array, amount: int) -> int:
	var impossible := amount + 1
	var table := []
	table.resize(amount + 1)
	table.fill(impossible)
	table[0] = 0
	for t in range(1, amount + 1):
		for p in coin_list:
			if p <= t:
				table[t] = mini(table[t], table[t - p] + 1)
	return -1 if table[amount] == impossible else table[amount]

func best_bag(items: Array, capacity: int) -> int:
	var table := []
	table.resize(capacity + 1)
	table.fill(0)
	for e in items:
		for k in range(capacity, e["weight"] - 1, -1):
			table[k] = maxi(table[k], table[k - e["weight"]] + e["value"])
	return table[capacity]
`,
    i: [
      "Merdiven: n'e ancak n-1'den ya da n-2'den gelebilirsin. Son iki sonucu iki değişkende tutup ilerlemen yeter.",
      'Para: [[table[0] = 0]], gerisi "imkânsız" büyük bir sayı. Her tutar için her parayı dene: [[mini(table[t], table[t - p] + 1)]].',
      'Çanta: [[table[k]]] = k kapasitesindeki en iyi değer. Her eşya için kapasiteyi **büyükten küçüğe** gez; küçükten büyüğe gidersen aynı eşyayı iki kez alırsın.',
    ],
    t: [
      ['stairs(4)', '5'],
      ['[stairs(0), stairs(1), stairs(2)]', '[1, 1, 2]'],
      ['stairs(50)', '20365011074'],
      ['min_coins([1, 3, 4], 6)', '2'],
      ['min_coins([5, 10], 3)', '-1'],
      ['min_coins([2], 0)', '0'],
      ['best_bag([{"weight": 3, "value": 40}, {"weight": 4, "value": 50}, {"weight": 5, "value": 60}], 8)', '100'],
      ['best_bag([{"weight": 2, "value": 10}], 10)', '10'],
      ['best_bag([{"weight": 9, "value": 10}], 4)', '0'],
    ],
    ne: 'Merdiven, para ve çanta problemlerini tabloyla çözdün. Son ikisinde açgözlü yöntem yanlış cevap verirdi.',
    oyun: 'Ağırlık sınırı olan bir oyunda en iyi eşyaları önermek de çanta sorusunun aynısıdır.',
    q: {
      c: [
        R`
var notes = {}
var call_count = 0

func f(n):
	call_count += 1
	if n < 2:
		return n
	if notes.has(n):
		return notes[n]
	notes[n] = f(n - 1) + f(n - 2)
	return notes[n]

func _ready():
	print(f(5), " ", call_count)`,
        ['5 9', '5 15', '8 9'],
        'Not defteri olmasa 15 çağrı gerekirdi. Her değer sadece bir kez hesaplanıyor.',
      ],
      h: [
        R`
func bag(partner, container):
	var t = [0]
	for k in container: t.append(0)
	for e in partner:
		for k in range(e[0], container + 1):
			t[k] = max(t[k], t[k - e[0]] + e[1])
	return t[container]

func _ready():
	print(bag([[2, 10]], 6))`,
        5,
        '\t\tfor k in range(container, e[0] - 1, -1):',
        '10',
        'Kapasite küçükten büyüğe gezilince aynı eşya birden çok kez alınıyor (30). Tek eşya varsa tersten gez.',
      ],
      k: [
        '[[func cheapest(cost: Array) -> int]]: 0. ya da 1. basamaktan başla, 1 ya da 2 basamak atla, üstüne bastığın basamağın maliyetini öde. Tepeye (dizinin sonrasına) en ucuz çıkış.',
        'func cheapest(cost: Array) -> int:\n\treturn 0',
        'func cheapest(cost: Array) -> int:\n\tvar a := 0\n\tvar b := 0\n\tfor i in range(2, cost.size() + 1):\n\t\tvar c := mini(b + cost[i - 1], a + cost[i - 2])\n\t\ta = b\n\t\tb = c\n\treturn b',
        [
          ['cheapest([10, 15, 20])', '15'],
          ['cheapest([1, 100, 1, 1, 1, 100, 1, 1, 100, 1])', '6'],
        ],
      ],
    },
  });

  D('oncelik', 'a', 'Priority queue: binary heap', {
    k: `**Priority queue**, sıradaki en acil işi hızlıca bulur. A* ve Dijkstra da her adımda "bekleyenlerin **en ucuzu** hangisi?" diye sorar. Bütün listeye bakarsan bu O(n) sürer ve büyük haritada oyun yavaşlar.

**Binary heap** bunu O(log n) ile bulur. Onu bir ağaç gibi düşün ama düz bir dizide tut:

~~~
i'nin ebeveyni:  (i - 1) / 2
i'nin çocukları: 2 * i + 1  ve  2 * i + 2
~~~

Tek kuralı var: **parent, çocuklarından küçük ya da onlara eşit olmalı.** O yüzden en küçük eleman hep [[d[0]]]'dadır.

~~~
        2                 d = [2, 5, 3, 9, 6]
      5   3
     9 6
~~~

- **Eklerken:** elemanı sona koy. Parent'ından küçük oldukça onunla yer değiştirsin.
- **Çıkarırken:** en üsttekini al. Sondaki elemanı en üste koy. Küçük çocuğuyla yer değiştirerek aşağı insin.

İkisi de en fazla ağacın yüksekliği kadar sürer. 1.000.000 elemanda bu yaklaşık 20 adım eder.`,
    g: R`
[[class Queue]]:

- [[add(value, priority: float) -> void]]
- [[take() -> Variant]]: önceliği **en küçük** değeri çıkarıp döndür; boşsa [[null]].
- [[count_left() -> int]]

İçeride [[_d]] dizisinde [[[priority, value]]] ikilileri tut.
`,
    b: R`
class Queue:
	var _d := []

	func count_left() -> int:
		return _d.size()

	func add(value, priority: float) -> void:
		_d.append([priority, value])
		# yukarı çık

	func take() -> Variant:
		if _d.is_empty():
			return null
		var root = _d[0]
		# sondakini köke taşı ve aşağı indir
		return root[1]
`,
    z: R`
class Queue:
	var _d := []

	func count_left() -> int:
		return _d.size()

	func add(value, priority: float) -> void:
		_d.append([priority, value])
		var i := _d.size() - 1
		while i > 0:
			var e := (i - 1) / 2
			if _d[e][0] <= _d[i][0]:
				break
			_change(i, e)
			i = e

	func take() -> Variant:
		if _d.is_empty():
			return null
		var root = _d[0]
		var last = _d.pop_back()
		if not _d.is_empty():
			_d[0] = last
			_down(0)
		return root[1]

	func _down(i: int) -> void:
		while true:
			var best := i
			for c in [2 * i + 1, 2 * i + 2]:
				if c < _d.size() and _d[c][0] < _d[best][0]:
					best = c
			if best == i:
				return
			_change(i, best)
			i = best

	func _change(a: int, b: int) -> void:
		var t = _d[a]
		_d[a] = _d[b]
		_d[b] = t
`,
    i: [
      'Yer değiştirme için küçük bir yardımcı yaz: [[_change(a, b)]].',
      'Yukarı çıkış: [[i > 0]] iken parent [[(i - 1) / 2]]; parent küçük ya da eşitse dur, değilse değiş ve [[i = e]].',
      'Aşağı iniş: i ve iki çocuğu arasından en küçüğü bul. En küçük i ise bitti, değilse değiş ve oradan devam et. Çocuk indekslerinin dizi içinde olduğunu denetle.',
    ],
    t: [
      [
        'var k = Queue.new()\nfor x in [5, 2, 8, 1, 9, 3]:\n\tk.add(x, x)\nvar s = []\nwhile k.count_left() > 0:\n\ts.append(k.take())\nreturn s',
        '[1, 2, 3, 5, 8, 9]',
        'Küçükten büyüğe çıkıyor',
      ],
      ['Queue.new().take()', 'null'],
      [
        'var k = Queue.new()\nk.add("yavaş", 9.0)\nk.add("acil", 0.5)\nk.add("normal", 3.0)\nreturn [k.take(), k.count_left()]',
        '["acil", 2]',
        'Değer ve öncelik ayrı',
      ],
      [
        'var k = Queue.new()\nk.add("a", 1.0)\nk.take()\nk.add("b", 2.0)\nreturn [k.take(), k.take()]',
        '["b", null]',
        'Boşalıp yeniden dolabiliyor',
      ],
      [
        'Yığın gibi hızlı: 300 ekle + 300 al, 65000 adımdan az',
        s => {
          const r = s.steps(
            'var k = Queue.new()\nfor i in range(300, 0, -1):\n\tk.add(i, i)\nvar before = -1\nfor i in 300:\n\tvar x = k.take()\n\tif x == null or x < before:\n\t\treturn false\n\tbefore = x\nreturn true',
          );
          return r.v !== true ? 'Sıra yanlış' : r.steps < 65000 || r.steps + ' adım sürdü; bütün listeyi tarama';
        },
      ],
    ],
    ne: 'Düz bir dizinin içine ağaç kurdun. En küçük öncelik hep başta duruyor, ekleme ve alma birkaç yer değiştirmeyle bitiyor.',
    oyun: "Sadece yol bulacaksan Godot'da AStar2D ve AStarGrid2D hazır.",
    q: {
      c: [
        R`
func _ready():
	var d = [2, 5, 3, 9, 6]
	var i = 4
	print(d[(i - 1) / 2], " ", d[2 * 1 + 1])`,
        ['5 9', '3 9', '5 3'],
        "4. indeksin parent'ı (4-1)/2 = 1, yani 5. 1. indeksin sol çocuğu 3, yani 9.",
      ],
      h: [
        R`
func is_heap(d):
	for i in range(1, d.size()):
		if d[i / 2] > d[i]:
			return false
	return true

func _ready():
	print(is_heap([1, 3, 2, 4]), is_heap([1, 2, 5, 3, 4, 3]))`,
        3,
        '\t\tif d[(i - 1) / 2] > d[i]:',
        'truefalse',
        "0'dan başlayan dizide parent [[(i - 1) / 2]]'dir. [[i / 2]] 1'den başlayan diziler içindir.",
      ],
      k: [
        '[[func smallest_items(d: Array, k: int) -> Array]]: en küçük k eleman, küçükten büyüğe; verilen dizi değişmesin.',
        'func smallest_items(d: Array, k: int) -> Array:\n\treturn []',
        'func smallest_items(d: Array, k: int) -> Array:\n\tvar s = d.duplicate()\n\ts.sort()\n\treturn s.slice(0, k)',
        [
          ['smallest_items([5, 1, 4, 2], 2)', '[1, 2]'],
          ['smallest_items([5, 1], 9)', '[1, 5]'],
          ['var a = [3, 1]\nsmallest_items(a, 1)\nreturn a', '[3, 1]', 'Dizi aynı kaldı'],
        ],
      ],
    },
  });

  /* ================= OYUN SİSTEMLERİ ================= */
  D('koni', 'b', 'Vision cone: nokta çarpımı', {
    k: `**Vision cone**, bir düşmanın önünde görebildiği alandır. Muhafızın arkasından sessizce geçersen seni görmemeli. O yüzden sadece yakın olman yetmez, **önünde** de olman lazım.

Bunu nokta çarpımı (dot product) ile bulursun. Uzunluğu 1 olan iki yön için [[a.dot(b)]] şunu verir:

- aynı yön → **1**
- dik → **0**
- ters yön → **-1**

Arada kalan değerler, iki yön arasındaki açının kosinüsüdür. Mesela muhafız 90° görüyorsa baktığı yönün 45° sağını ve 45° solunu görür:

~~~
var direction = position.direction_to(player)      # uzunluğu 1
var can_see = facing.dot(direction) >= cos(deg_to_rad(90.0 / 2.0)) - 0.0001
~~~

- Açının **yarısını** aldık, çünkü yarısı sağda, yarısı solda.
- Açı büyüdükçe kosinüs küçülür, o yüzden [[>=]] yazdık.
- Ondalıklı sayılar tam tutmaz. Tam sınırdaki oyuncu 0.70710 yerine 0.70709 çıkabilir. [[- 0.0001]] ona küçük bir pay bırakır.

Yönlerin uzunluğu 1 değilse sonuç yanlış çıkar. Emin değilsen [[facing.normalized()]] yaz.

Sadece "önümde mi, arkamda mı?" diye soruyorsan işarete bak. [[dot > 0]] önünde, [[dot < 0]] arkanda demek.`,
    g: R`
- [[func can_see(position: Vector2, facing: Vector2, target: Vector2, reach: float, angle: float) -> bool]]: hedef menzil içinde **ve** toplam [[angle]] derecelik koninin içinde mi? [[facing]] normalize gelmeyebilir.
- [[func is_behind(attacker: Vector2, target: Vector2, target_facing: Vector2) -> bool]]: saldıran, hedefin arkasındaki yarıda mı?
- [[func seen_items(position: Vector2, facing: Vector2, targets: Array, reach: float, angle: float) -> Array]]: görülenler, **yakından uzağa** sıralı.
`,
    b: R`
func can_see(position: Vector2, facing: Vector2, target: Vector2, reach: float, angle: float) -> bool:
	return position.distance_to(target) <= reach

func is_behind(attacker: Vector2, target: Vector2, target_facing: Vector2) -> bool:
	return false

func seen_items(position: Vector2, facing: Vector2, targets: Array, reach: float, angle: float) -> Array:
	return []
`,
    z: R`
func can_see(position: Vector2, facing: Vector2, target: Vector2, reach: float, angle: float) -> bool:
	if position.distance_to(target) > reach:
		return false
	var direction := position.direction_to(target)
	return facing.normalized().dot(direction) >= cos(deg_to_rad(angle / 2.0)) - 0.0001

func is_behind(attacker: Vector2, target: Vector2, target_facing: Vector2) -> bool:
	return target_facing.dot(target.direction_to(attacker)) < 0.0

func seen_items(position: Vector2, facing: Vector2, targets: Array, reach: float, angle: float) -> Array:
	var s = targets.filter(func(h): return can_see(position, facing, h, reach, angle))
	s.sort_custom(func(a, b): return position.distance_squared_to(a) < position.distance_squared_to(b))
	return s
`,
    i: [
      'Önce menzil için early return. Sonra [[position.direction_to(target)]] ile yönü al.',
      'Eşik: [[cos(deg_to_rad(angle / 2.0))]]. Dot bu değerden **büyük ya da eşitse** koninin içindedir.',
      '[[is_behind]]: hedeften saldırana giden yön ile hedefin bakışı ters mi? [[dot < 0]]. [[seen_items]]: [[filter]] + [[sort_custom]].',
    ],
    t: [
      ['can_see(Vector2(0, 0), Vector2(1, 0), Vector2(50, 10), 100.0, 90.0)', 'true'],
      ['can_see(Vector2(0, 0), Vector2(1, 0), Vector2(100, 0), 100.0, 90.0)', 'true'],
      ['can_see(Vector2(0, 0), Vector2(1, 0), Vector2(-50, 0), 100.0, 90.0)', 'false'],
      ['can_see(Vector2(0, 0), Vector2(1, 0), Vector2(10, 50), 100.0, 90.0)', 'false'],
      ['can_see(Vector2(0, 0), Vector2(1, 0), Vector2(500, 0), 100.0, 90.0)', 'false'],
      [
        '[can_see(Vector2(0, 0), Vector2(1, 0), Vector2(50, 50), 100.0, 90.0), can_see(Vector2(0, 0), Vector2(1, 0), Vector2(30, -30), 100.0, 90.0), can_see(Vector2(0, 0), Vector2(1, 0), Vector2(50, 52), 100.0, 90.0)]',
        '[true, true, false]',
        'Tam sınırdaki görünüyor',
      ],
      [
        'can_see(Vector2(0, 0), Vector2(30, 0), Vector2(10, 50), 100.0, 90.0)',
        'false',
        'Uzun bakış vektörü sonucu bozmuyor',
      ],
      [
        '[is_behind(Vector2(-10, 0), Vector2(0, 0), Vector2(1, 0)), is_behind(Vector2(10, 0), Vector2(0, 0), Vector2(1, 0))]',
        '[true, false]',
      ],
      [
        'seen_items(Vector2(0, 0), Vector2(1, 0), [Vector2(80, 0), Vector2(-5, 0), Vector2(20, 5)], 100.0, 60.0)',
        '[Vector2(20, 5), Vector2(80, 0)]',
      ],
    ],
    ne: 'İki yönün ne kadar aynı tarafa baktığını nokta çarpımıyla ölçtün ve muhafızın koni içinde gördüklerini listeledin.',
    oyun: 'Sadece önden gelen oku durduran bir kalkan için de dot kullanırsın.',
    q: {
      c: [
        R`
func _ready():
	print(Vector2.RIGHT.dot(Vector2.LEFT), " ", Vector2.RIGHT.dot(Vector2.UP))`,
        ['-1.0 0.0', '1.0 0.0', '0.0 -1.0'],
        'Ters yönler -1, dik yönler 0 verir.',
      ],
      h: [
        R`
func is_ahead(my_pos, facing, target):
	return facing.dot(target) > 0

func _ready():
	print(is_ahead(Vector2(100, 0), Vector2.RIGHT, Vector2(50, 0)))`,
        2,
        '\treturn facing.dot(my_pos.direction_to(target)) > 0',
        'false',
        'Hedefin **konumu** ile değil, hedefe giden **yön** ile çarpılmalı.',
      ],
      k: [
        '[[func blocked(shield_direction: Vector2, bullet_speed: Vector2) -> bool]]: mermi kalkana doğru, yani kalkan yönüne ters geliyorsa (normalize dot <= -0.5) true.',
        'func blocked(shield_direction: Vector2, bullet_speed: Vector2) -> bool:\n\treturn false',
        'func blocked(shield_direction: Vector2, bullet_speed: Vector2) -> bool:\n\treturn shield_direction.normalized().dot(bullet_speed.normalized()) <= -0.5',
        [
          ['blocked(Vector2(1, 0), Vector2(-300, 0))', 'true'],
          ['blocked(Vector2(1, 0), Vector2(300, 0))', 'false'],
          ['blocked(Vector2(1, 0), Vector2(0, 300))', 'false'],
        ],
      ],
    },
  });

  D('yumusat', 'b', 'Yumuşatma: lerp, easing ve frame rate', {
    k: `[[lerp(a, b, t)]], a ile b arasında bir değer verir. [[t]] 0 ise a, 1 ise b, 0.5 ise tam ortası. Bir menüyü kaydırırken ya da rengi yavaşça değiştirirken bunu kullanırsın.

İşine yarayacak iki şey daha var:

- [[remap]] bir aralığı başka bir aralığa çevirir. Mesela hız 0 ile 400 arasındayken ses 0.8 ile 1.4 arasında değişsin: [[remap(speed, 0, 400, 0.8, 1.4)]].
- Easing, hareketin başını ya da sonunu yavaşlatır. [[t * t]] yavaş başlar, [[1 - (1 - t) * (1 - t)]] yavaş biter. Menülerde genelde ikincisi kullanılır.

Kamera bir şeyi takip ederken şu satır sorun çıkarır:

~~~
position = lerp(position, target, 0.1)         # her karede
~~~

Bu satır saniyede ne kadar çok çalışırsa takip o kadar hızlı olur. 60 ve 144 kare çizen iki ekranda farklı görünür. Doğrusu şöyle:

~~~
position = lerp(position, target, 1.0 - exp(-speed * delta))
~~~

Burada oran geçen süreye göre hesaplanır. Bir büyük adımla iki yarım adım aynı yere varır. [[speed]] büyüdükçe takip hızlanır. Kamera için 5 ile 10 arasını dene.

Bir şey sürekli gidip gelsin istersen [[sin]] kullan. [[sin(t * TAU)]] saniyede bir kez gidip gelir, değeri -1 ile 1 arasında değişir.`,
    g: R`
- [[func follow(current: float, target: float, speed: float, delta: float) -> float]]: frame rate'ten bağımsız yumuşak takip.
- [[func ease_out(t: float) -> float]]: yavaş biten eğri; t önce 0 ile 1 arasında tutulsun: [[clampf(t, 0.0, 1.0)]].
- [[func panel_x(elapsed: float, duration: float, start: float, end: float) -> float]]: süre boyunca ease_out ile bas'tan son'a.
- [[func health_color(ratio: float) -> Color]]: 0'da [[Color.RED]], 1'de [[Color.GREEN]], arası karışım.
`,
    b: R`
func follow(current: float, target: float, speed: float, delta: float) -> float:
	return lerpf(current, target, 0.1)

func ease_out(t: float) -> float:
	return t

func panel_x(elapsed: float, duration: float, start: float, end: float) -> float:
	return start

func health_color(ratio: float) -> Color:
	return Color.WHITE
`,
    z: R`
func follow(current: float, target: float, speed: float, delta: float) -> float:
	return lerpf(current, target, 1.0 - exp(-speed * delta))

func ease_out(t: float) -> float:
	t = clampf(t, 0.0, 1.0)
	return 1.0 - (1.0 - t) * (1.0 - t)

func panel_x(elapsed: float, duration: float, start: float, end: float) -> float:
	return lerpf(start, end, ease_out(elapsed / duration))

func health_color(ratio: float) -> Color:
	return Color.RED.lerp(Color.GREEN, clampf(ratio, 0.0, 1.0))
`,
    i: [
      "[[follow]]: lerp'in ağırlığı [[1.0 - exp(-speed * delta)]].",
      '[[ease_out]]: önce [[t = clampf(t, 0.0, 1.0)]], sonra defterdeki formül.',
      '[[panel_x]] iki parçayı birleştirir: [[lerpf(start, end, ease_out(elapsed / duration))]]. Renklerin de [[lerp]] metodu vardır: [[Color.RED.lerp(Color.GREEN, ratio)]].',
    ],
    t: [
      ['follow(0.0, 100.0, 5.0, 0.1)', '39.346934'],
      [
        'var single = follow(0.0, 100.0, 5.0, 0.1)\nvar double = follow(follow(0.0, 100.0, 5.0, 0.05), 100.0, 5.0, 0.05)\nreturn absf(single - double) < 0.001',
        'true',
        "Frame rate'ten bağımsız",
      ],
      ['[ease_out(0.0), ease_out(0.5), ease_out(1.0)]', '[0.0, 0.75, 1.0]'],
      ['[ease_out(-3.0), ease_out(7.0)]', '[0.0, 1.0]'],
      ['panel_x(0.5, 1.0, -200.0, 0.0)', '-50.0'],
      ['panel_x(9.0, 1.0, -200.0, 0.0)', '0.0'],
      ['health_color(0.0) == Color.RED and health_color(1.0) == Color.GREEN', 'true'],
      ['var c = health_color(0.25)\nreturn [c.r, c.g]', '[0.75, 0.25]', 'Ara renk'],
    ],
    ne: "30 FPS'te de 144 FPS'te de aynı hızda takip eden bir fonksiyon ve yavaş biten bir easing yazdın.",
    oyun: 'Yavaşça azalan can çubuğu ve oyuncuya doğru süzülen para için de aynı satır yeter.',
    q: {
      c: [
        R`
func _ready():
	print(lerp(10.0, 20.0, 0.3), " ", remap(50, 0, 100, 0, 1), " ", inverse_lerp(10.0, 20.0, 15.0))`,
        ['13.0 0.5 0.5', '13.0 50.0 0.5', '3.0 0.5 0.5'],
        'lerp orandan değere, inverse_lerp değerden orana gider; remap ikisini birleştirir.',
      ],
      h: [
        R`
func sound(distance):
	return remap(distance, 0.0, 200.0, 0.0, 1.0)

func _ready():
	print(sound(0.0), " ", sound(200.0))`,
        2,
        '\treturn remap(distance, 0.0, 200.0, 1.0, 0.0)',
        '1.0 0.0',
        'Uzaklaştıkça ses azalmalı; hedef aralığı ters çevir.',
      ],
      k: [
        '[[func pulse(t: float) -> float]]: [[sin]] ile 0.9 ile 1.1 arasında gidip gelen ölçek; t = 0 iken 1.0, saniyede bir tam tur ([[TAU]]).',
        'func pulse(t: float) -> float:\n\treturn 0.0',
        'func pulse(t: float) -> float:\n\treturn 1.0 + 0.1 * sin(t * TAU)',
        [
          ['pulse(0.0)', '1.0'],
          ['pulse(0.25)', '1.1'],
          ['pulse(0.75)', '0.9'],
        ],
      ],
    },
  });

  D('ganimet', 'b', 'Ağırlıklı şans ve adil rastgelelik', {
    k: `**Ağırlıklı şans**, bazı eşyaların daha sık çıkmasını sağlar. Mesela sandıktan %70 altın, %25 iksir, %5 efsane kılıç çıksın.

Eşyaları bir çizgiye diz. Ağırlığı büyük olan daha çok yer kaplasın. Sonra çizgiden rastgele bir yer seç:

~~~
|---------- altın 70 ----------|--- potion 25 ---|5|
0                              70               95 100
~~~

Seçtiğin yerde hangi eşya var? Bunu ağırlıkları sırayla çıkararak bulursun:

~~~
for e in table:
    if roll < e.weight:
        return e.name
    roll -= e.weight
~~~

Atış bu eşyanın ağırlığından küçükse eşya bulundu. Değilse ağırlığı çıkarıp sonrakine bakıyoruz. Ağırlıkların toplamı 100 olmak zorunda değil, [[roll]]'u 0 ile **toplam** arasında seç.

[[roll]]'u fonksiyona dışarıdan veriyoruz. İçeride [[randf()]] kullansaydık her seferinde başka sonuç çıkardı ve kodu test edemezdik.

**Şans her zaman adil hissettirmez.** %5 şansla 60 sandık açıp hiç kılıç görmeme ihtimali yaklaşık %4.6. Binlerce oyuncuda bu onlarca kişi eder. Oyunlar bunun için **acıma sayacı** (pity) tutar. Her boş sandıkta şans artar ya da belli bir sandıkta ödül kesin gelir.`,
    g: R`
Tablo: [[[{"name": "gold", "weight": 70}, …]]]

- [[func total_weight(table: Array) -> int]]
- [[func pick(table: Array, roll: float) -> String]]: [[roll]] 0 ile toplam arasında bir sayı (ikisi de dahil). Tam toplama eşitse son eşya döner.
- [[class Chest]]: [[_init(chance: float, guaranteed: int)]]. [[open(dice: float) -> bool]]: zar < chance ise efsane çıkar. Art arda [[guaranteed - 1]] başarısızlıktan sonraki açılış **kesin** efsane olur. Efsane çıkınca sayaç sıfırlanır.
`,
    b: R`
func total_weight(table: Array) -> int:
	return 0

func pick(table: Array, roll: float) -> String:
	return ""

class Chest:
	var chance: float
	var guaranteed: int
	var misses := 0

	func _init(s: float, g: int):
		chance = s
		guaranteed = g

	func open(dice: float) -> bool:
		return dice < chance
`,
    z: R`
func total_weight(table: Array) -> int:
	return table.reduce(func(t, e): return t + e["weight"], 0)

func pick(table: Array, roll: float) -> String:
	for e in table:
		if roll < e["weight"]:
			return e["name"]
		roll -= e["weight"]
	return table[-1]["name"]

class Chest:
	var chance: float
	var guaranteed: int
	var misses := 0

	func _init(s: float, g: int):
		chance = s
		guaranteed = g

	func open(dice: float) -> bool:
		if dice < chance or misses >= guaranteed - 1:
			misses = 0
			return true
		misses += 1
		return false
`,
    i: [
      'Toplam için [[reduce]] ya da düz bir döngü.',
      '[[pick]]: atış, elemanın ağırlığından küçükse bulundu; değilse ağırlığı çıkarıp sonrakine geç. Döngü biterse (atış tam toplam ise) sonuncuyu döndür.',
      '[[open]]: [[if dice < chance or misses >= guaranteed - 1:]] sayaç sıfırla ve true. Yoksa sayacı artır, false.',
    ],
    t: [
      ['total_weight([{"name": "a", "weight": 70}, {"name": "b", "weight": 25}])', '95'],
      [
        'var t = [{"name": "gold", "weight": 70}, {"name": "potion", "weight": 25}, {"name": "sword", "weight": 5}]\nreturn [pick(t, 0.0), pick(t, 69.9), pick(t, 70.0), pick(t, 94.0), pick(t, 95.0), pick(t, 100.0)]',
        '["gold", "gold", "potion", "potion", "sword", "sword"]',
        'Sınırlar doğru',
      ],
      [
        'var t = [{"name": "a", "weight": 1}, {"name": "b", "weight": 3}]\nvar n = 0\nfor i in 400:\n\tif pick(t, (i + 0.5) / 100.0) == "b":\n\t\tn += 1\nreturn n',
        '300',
        'Oran 1:3',
      ],
      [
        'var s = Chest.new(0.05, 4)\nvar r = []\nfor i in 8:\n\tr.append(s.open(0.9))\nreturn r',
        '[false, false, false, true, false, false, false, true]',
        '4. açılış garanti',
      ],
      [
        'var s = Chest.new(0.5, 3)\nreturn [s.open(0.9), s.open(0.1), s.open(0.9), s.open(0.9), s.open(0.9)]',
        '[false, true, false, false, true]',
        'Şanslı çıkış sayacı sıfırlar',
      ],
    ],
    ne: 'Ağırlığa göre eşya seçen bir tablo yazdın, şanssız oyuncu için de garantili bir sandık yaptın.',
    oyun: 'Hangi düşmanın çıkacağını da bir tabloyla seçebilirsin. Atışı oyunda [[randf() * total_weight(table)]] ile yaparsın.',
    q: {
      c: [
        R`
func pick(t, roll):
	for e in t:
		if roll < e[1]:
			return e[0]
		roll -= e[1]
	return "?"

func _ready():
	print(pick([["a", 10], ["b", 5]], 12))`,
        ['b', 'a', '?'],
        "12, 10'dan küçük değil; 10 çıkarılınca 2 kalır ve 2 < 5 olduğu için b seçilir.",
      ],
      h: [
        R`
func pick(t, roll):
	for e in t:
		if roll < e[1]:
			return e[0]
		roll += e[1]
	return t[-1][0]

func _ready():
	print(pick([["a", 50], ["b", 40], ["c", 10]], 60))`,
        5,
        '\t\troll -= e[1]',
        'b',
        'Geçilen elemanın ağırlığı atıştan çıkarılacağına ekleniyordu; ortadaki elemanlar hiç seçilemez.',
      ],
      k: [
        'Bag yöntemi: [[class Bag]], [[_init(e: Array)]]; [[pull() -> Variant]] sondan bir eleman çıkarır, torba boşalınca baştaki içerikle yeniden dolar. (Karıştırma yok.)',
        'class Bag:\n\tfunc _init(e: Array):\n\t\tpass\n\tfunc pull() -> Variant:\n\t\treturn null',
        'class Bag:\n\tvar original: Array\n\tvar remaining: Array\n\tfunc _init(e: Array):\n\t\toriginal = e.duplicate()\n\tfunc pull() -> Variant:\n\t\tif remaining.is_empty():\n\t\t\tremaining = original.duplicate()\n\t\treturn remaining.pop_back()',
        [
          [
            'var t = Bag.new([1, 2, 3])\nreturn [t.pull(), t.pull(), t.pull(), t.pull()]',
            '[3, 2, 1, 3]',
            'Boşalınca yeniden dolar',
          ],
          ['var a = [1, 2]\nvar t = Bag.new(a)\nt.pull()\nreturn a', '[1, 2]', 'Verilen dizi aynı kaldı'],
        ],
      ],
    },
  });

  D('komut', 'b', 'Command pattern: geri al, yinele', {
    k: `**Command pattern**, oyuncunun her hamlesini bir **nesne** olarak saklar. Böylece hamleyi geri alabilirsin. Her hamlede bütün haritayı kopyalamak büyük haritalarda çok yer tutar.

~~~
class Command:
    func execute() -> void: pass
    func revert() -> void: pass
~~~

[[execute()]] hamleyi yapar, [[revert()]] geri alır.

Hamleleri iki dizide tutarsın, biri [[history]], öbürü [[upcoming]]:

- **Yap:** hamleyi çalıştır, geçmişe ekle, **geleceği sil**.
- **Geri al:** hamleyi geçmişten çıkar, [[revert()]] çağır, geleceğe ekle.
- **Yinele:** hamleyi gelecekten çıkar, [[execute()]] çağır, geçmişe ekle.

Yeni hamlede geleceği silmezsen oyuncu artık geçerli olmayan hamleleri yineleyebilir.

Komut, geri dönmek için gereken bilgiyi **çalıştığı anda** kaydetmeli. Mesela duvar koymadan önce o karede ne olduğunu yazmalı.`,
    g: R`
Bir sözlük tutan harita: [[map[Vector2i(x, y)] = "wall"]]

- [[class PlaceCommand extends Command]]: [[_init(map: Dictionary, cell: Vector2i, kind: String)]]. [[execute()]] hücreye türü yazar, [[revert()]] **eski hali** geri getirir; önceden boşsa anahtarı tamamen siler.
- [[class History]]: [[run_command(k: Command)]], [[undo() -> bool]], [[redo() -> bool]]. Yapacak bir şey yoksa false.
`,
    b: R`
class Command:
	func execute() -> void:
		pass

	func revert() -> void:
		pass

class PlaceCommand extends Command:
	func _init(map: Dictionary, cell: Vector2i, kind: String):
		pass

class History:
	func run_command(k: Command) -> void:
		k.execute()

	func undo() -> bool:
		return false

	func redo() -> bool:
		return false
`,
    z: R`
class Command:
	func execute() -> void:
		pass

	func revert() -> void:
		pass

class PlaceCommand extends Command:
	var _map: Dictionary
	var _cell: Vector2i
	var _kind: String
	var _old = null

	func _init(map: Dictionary, cell: Vector2i, kind: String):
		_map = map
		_cell = cell
		_kind = kind

	func execute() -> void:
		_old = _map.get(_cell)
		_map[_cell] = _kind

	func revert() -> void:
		if _old == null:
			_map.erase(_cell)
		else:
			_map[_cell] = _old

class History:
	var _undo_stack: Array[Command] = []
	var _redo_stack: Array[Command] = []

	func run_command(k: Command) -> void:
		k.execute()
		_undo_stack.append(k)
		_redo_stack.clear()

	func undo() -> bool:
		if _undo_stack.is_empty():
			return false
		var k: Command = _undo_stack.pop_back()
		k.revert()
		_redo_stack.append(k)
		return true

	func redo() -> bool:
		if _redo_stack.is_empty():
			return false
		var k: Command = _redo_stack.pop_back()
		k.execute()
		_undo_stack.append(k)
		return true
`,
    i: [
      '[[execute()]] içinde önce eskiyi sakla: [[_old = _map.get(_cell)]]. Anahtar yoksa [[null]] gelir.',
      '[[revert()]]: eski null ise [[_map.erase(_cell)]], değilse eskiyi geri yaz.',
      'Tarihçede iki dizi. [[pop_back()]] ile al, öteki diziye koy. [[run_command]] sonunda [[_redo_stack.clear()]].',
    ],
    t: [
      [
        'var h = {}\nvar t = History.new()\nt.run_command(PlaceCommand.new(h, Vector2i(1, 1), "wall"))\nreturn h',
        '{Vector2i(1, 1): "wall"}',
        'Komut çalışıyor',
      ],
      [
        'var h = {}\nvar t = History.new()\nt.run_command(PlaceCommand.new(h, Vector2i(1, 1), "wall"))\nt.undo()\nreturn h',
        '{}',
        'Geri alınca hücre tamamen boş',
      ],
      [
        'var h = {Vector2i(0, 0): "water"}\nvar t = History.new()\nt.run_command(PlaceCommand.new(h, Vector2i(0, 0), "wall"))\nt.undo()\nreturn h[Vector2i(0, 0)]',
        '"water"',
        'Eski hal geri geliyor',
      ],
      [
        'var h = {}\nvar t = History.new()\nfor i in 3:\n\tt.run_command(PlaceCommand.new(h, Vector2i(i, 0), "x"))\nt.undo()\nt.undo()\nt.redo()\nreturn h.size()',
        '2',
        '3 yap, 2 geri, 1 yinele',
      ],
      [
        'var h = {}\nvar t = History.new()\nt.run_command(PlaceCommand.new(h, Vector2i(0, 0), "a"))\nt.undo()\nt.run_command(PlaceCommand.new(h, Vector2i(5, 5), "b"))\nreturn [t.redo(), h.size()]',
        '[false, 1]',
        'Yeni hamle geleceği siler',
      ],
      ['var t = History.new()\nreturn [t.undo(), t.redo()]', '[false, false]', 'Boşken sorun yok'],
      [
        'var t = History.new()\nt.run_command(PlaceCommand.new({}, Vector2i(0, 0), "a"))\nreturn [t.undo(), t.redo()]',
        '[true, true]',
        'İş yapınca true döner',
      ],
    ],
    ne: 'Haritaya koyma işini bir nesneye çevirdin, iki yığınla geri alıp yeniden yaptın.',
    oyun: 'Hamleleri saklarsan bütün maçı baştan oynatıp tekrarını da izletebilirsin.',
    q: {
      c: [
        R`
func _ready():
	var history = ["a", "b", "c"]
	var upcoming = []
	upcoming.append(history.pop_back())
	upcoming.append(history.pop_back())
	print(upcoming.pop_back(), " ", history)`,
        ['b ["a"]', 'c ["a"]', 'b ["a", "b"]'],
        'Son geri alınan ilk yinelenir: yığın mantığı.',
      ],
      h: [
        R`
var x = 0
var history = []

func go(n):
	x += n
	history.append(x)

func revert():
	x -= history.pop_back()

func _ready():
	go(5)
	go(3)
	revert()
	print(x)`,
        6,
        '\thistory.append(n)',
        '5',
        'Geri alabilmek için yapılan **değişikliği** saklamak gerekirdi, sonucu değil.',
      ],
      k: [
        '[[class Pen]]: [[text := ""]], [[write(s: String)]], [[revert()]]. Her geri, son yazılan parçayı siler; yazı yoksa bir şey yapmaz.',
        'class Pen:\n\tvar text := ""\n\tfunc write(s: String):\n\t\ttext += s\n\tfunc revert():\n\t\tpass',
        'class Pen:\n\tvar text := ""\n\tvar sizes := []\n\tfunc write(s: String):\n\t\ttext += s\n\t\tsizes.append(s.length())\n\tfunc revert():\n\t\tif sizes.is_empty():\n\t\t\treturn\n\t\ttext = text.substr(0, text.length() - sizes.pop_back())',
        [
          [
            'var k = Pen.new()\nk.write("mer")\nk.write("haba")\nk.revert()\nreturn k.text',
            '"mer"',
            'Son parça silinir',
          ],
          ['var k = Pen.new()\nk.revert()\nreturn k.text', '""', 'Boşken sorun yok'],
        ],
      ],
    },
  });

  D('kayit', 'b', 'Kayıt sistemi: JSON, sürüm ve bozuk dosya', {
    k: `**Kayıt sistemi**, oyunun durumunu bir dosyaya yazar ve sonra geri okur. Bunun için en kolay yol JSON'dur, yani düz metin.

~~~
var text := JSON.stringify(state)
var f := FileAccess.open("user://kayit.json", FileAccess.WRITE)
f.store_string(text)
~~~

- [[JSON.stringify]] sözlüğü metne çevirir.
- [[FileAccess.open]] dosyayı açar.
- [[store_string]] metni dosyaya yazar.

[[user://]] oyuncunun cihazında yazabildiğin klasördür. [[res://]] oyunun kendi dosyalarını tutar, yayınladığın oyunda oraya **yazamazsın**.

JSON'da üç şeye dikkat et:

- Bütün sayılar **float** olarak gelir. 5 kaydedersin, [[5.0]] okursun. [[int(...)]] ile çevir.
- [[Vector2]] bilmez. [[[x, y]]] dizisi olarak yaz, okurken yeniden [[Vector2]] yap.
- Metin bozuksa [[JSON.parse_string]] sana [[null]] verir. Konsola bir hata yazar ama oyun çökmez. O zaman varsayılan değerlerle başla.

**Kayda bir sürüm numarası koy.** Oyunu güncelleyince eski kayıtlarda yeni bilgiler olmaz. [["version": 2]] yazarsan eski kaydı tanır ve yeni hale getirirsin.

Dosyada bir bilgi eksik olabilir. [[data["gold"]]] o zaman hata verir, [[data.get("gold", 0)]] ise 0 verir.`,
    g: R`
Oyun durumu: [[gold: int]], [[position: Vector2]], [[items: Array]].

- [[func to_text() -> String]]: [[{"version": 2, "gold": …, "position": [x, y], "items": […]}]] JSON'u.
- [[func from_text(m: String) -> bool]]: durumu yükler. Bozuk JSON'da ya da sonuç sözlük değilse durumu **değiştirmeden** false. Eksik alanlarda varsayılan: 0, [[Vector2.ZERO]], [[[]]].
- Sürüm 1 kayıtlarda [["gold"]] yerine [["coins"]] yazıyordu (sürüm alanı da yoktu). Onları da doğru yükle.
- [[func save(path: String)]] ve [[func load_game(path: String) -> bool]]: dosya yoksa false.
`,
    b: R`
var gold: int = 0
var position: Vector2 = Vector2.ZERO
var items: Array = []

func to_text() -> String:
	return ""

func from_text(m: String) -> bool:
	return false

func save(path: String) -> void:
	pass

func load_game(path: String) -> bool:
	return false
`,
    z: R`
var gold: int = 0
var position: Vector2 = Vector2.ZERO
var items: Array = []

func to_text() -> String:
	return JSON.stringify({"version": 2, "gold": gold, "position": [position.x, position.y], "items": items})

func from_text(m: String) -> bool:
	var v = JSON.parse_string(m)
	if not v is Dictionary:
		return false
	if int(v.get("version", 1)) < 2:
		v["gold"] = v.get("coins", 0)
	gold = int(v.get("gold", 0))
	var k = v.get("position", [0, 0])
	position = Vector2(k[0], k[1])
	items = v.get("items", [])
	return true

func save(path: String) -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(to_text())
	f.close()

func load_game(path: String) -> bool:
	if not FileAccess.file_exists(path):
		return false
	return from_text(FileAccess.open(path, FileAccess.READ).get_as_text())
`,
    i: [
      '[[to_text]]: sözlüğü kur, konumu [[[position.x, position.y]]] olarak koy, [[JSON.stringify]] ile çevir.',
      '[[from_text]]: [[var v = JSON.parse_string(m)]], ardından [[if not v is Dictionary: return false]]. Atamaları ancak bundan sonra yap.',
      'Yükseltme: [[if int(v.get("version", 1)) < 2: v["gold"] = v.get("coins", 0)]]. Sonrası tek ortak yol.',
    ],
    t: [
      [
        'gold = 5\nposition = Vector2(1.5, 2)\nitems = ["sword"]\nvar v = JSON.parse_string(to_text())\nreturn [v["version"], v["gold"], v["position"], v["items"]]',
        '[2.0, 5.0, [1.5, 2.0], ["sword"]]',
        'metne doğru JSON üretir',
      ],
      [
        'gold = 7\nposition = Vector2(3, 4)\nitems = ["a", "b"]\nvar m = to_text()\ngold = 0\nposition = Vector2.ZERO\nitems = []\nvar ok = from_text(m)\nreturn [ok, gold, position, items]',
        '[true, 7, Vector2(3, 4), ["a", "b"]]',
        'Yaz ve geri oku',
      ],
      ['gold = 9\nvar ok = from_text("[1, 2]")\nreturn [ok, gold]', '[false, 9]', 'Sözlük olmayan veri durumu bozmaz'],
      [
        'from_text("{\\"coins\\": 40}")\nreturn [gold, position, items]',
        '[40, Vector2(0, 0), []]',
        'Sürüm 1 kaydı yükseltilir',
      ],
      ['from_text("{\\"version\\": 2}")\nreturn gold', '0', 'Eksik alan varsayılan alır'],
      ['load_game("user://hic_yok_boyle.json")', 'false'],
      [
        'gold = 33\nsave("user://deneme_kayit.json")\ngold = 0\nvar ok = load_game("user://deneme_kayit.json")\nreturn [ok, gold]',
        '[true, 33]',
        'Dosyaya yaz, dosyadan oku',
      ],
      ['gold = 9\nvar ok = from_text("{bozuk")\nreturn [ok, gold]', '[false, 9]', 'Bozuk JSON durumu bozmaz'],
    ],
    ne: 'Eski kayıtları yükselten, bozuk veride çökmeyen bir kayıt sistemi yazdın.',
    oyun: 'Ayarları ve en yüksek skoru da bir dosyaya yazarsın.',
    q: {
      c: [
        R`
func _ready():
	var v = JSON.parse_string("{\"health\": 10}")
	print(v["health"], " ", v.get("mana", 3))`,
        ['10.0 3', '10 3', '10.0 null'],
        "JSON'dan gelen sayılar float'tır; varsayılan ise senin verdiğin int.",
      ],
      h: [
        R`
func _ready():
	var m = JSON.stringify({"level": 4})
	var v = JSON.parse_string(m)
	var name = "Seviye " + str(v["level"])
	print(name)`,
        4,
        '\tvar name = "Seviye " + str(int(v["level"]))',
        'Seviye 4',
        'JSON sayıları float döndürür: ekranda "Seviye 4.0" görünürdü.',
      ],
      k: [
        '[[func read_setting(m: String) -> Dictionary]]: varsayılan [[{"sound": 0.8, "lang": "tr"}]]; geçerli JSON sözlüğündeki alanlar bunların üzerine yazsın; bozuksa sadece varsayılan.',
        'func read_setting(m: String) -> Dictionary:\n\treturn {}',
        'func read_setting(m: String) -> Dictionary:\n\tvar a = {"sound": 0.8, "lang": "tr"}\n\tvar v = JSON.parse_string(m)\n\tif v is Dictionary:\n\t\ta.merge(v, true)\n\treturn a',
        [
          ['read_setting("{\\"sound\\": 0.2}")', '{"sound": 0.2, "lang": "tr"}'],
          ['read_setting("[]")', '{"sound": 0.8, "lang": "tr"}'],
        ],
      ],
    },
  });

  D('izgara', 'b', 'Spatial grid: 1000 düşman, akıcı oyun', {
    k: `**Spatial grid**, dünyayı karelere böler ve her nesnenin hangi karede olduğunu tutar. Buna spatial hash da denir. Bir mermi sadece **yakınındaki** düşmanlara çarpabilir, o yüzden uzaktakilere bakmana gerek yok.

~~~
func cell(p: Vector2) -> Vector2i:
    return Vector2i((p / CELL).floor())

var grid = {}     # Vector2i → o karedeki nesneler
~~~

[[cell]] bir yerin hangi karede olduğunu bulur. [[floor()]]'u unutma. Sadece [[int()]] kullanırsan -0.5 de 0.5 de 0. kareye düşer.

**Ararken** iki adım var:

- Yarıçapın değdiği karelerdeki nesneleri topla.
- Bunların **gerçek uzaklığına** bak, uzakta kalanları çıkar.

Karenin boyu, aradığın yarıçapa yakın olsun. O zaman çoğunlukla 9 kareye bakarsın.

Önce hızlı ama kaba bir seçim yapıyorsun, sonra kalan birkaç nesneye tam bakıyorsun. Fizik motorlarında buna "broad phase / narrow phase" denir.`,
    g: R`
[[class Grid]], [[_init(cell_width: float)]]:

- [[add(id: int, p: Vector2) -> void]]
- [[move_to(id: int, p: Vector2) -> void]]: nesne başka kareye geçtiyse eskisinden silinmeli.
- [[nearby_items(p: Vector2, r: float) -> Array]]: mesafesi <= r olan id'ler, küçükten büyüğe sıralı.

Son test adım sayısını ölçer, bütün nesneleri tarayan çözüm geçmez.
`,
    b: R`
class Grid:
	var cell_width: float
	var tiles := {}
	var positions := {}

	func _init(b: float):
		cell_width = b

	func cell(p: Vector2) -> Vector2i:
		return Vector2i((p / cell_width).floor())

	func add(id: int, p: Vector2) -> void:
		positions[id] = p

	func move_to(id: int, p: Vector2) -> void:
		pass

	func nearby_items(p: Vector2, r: float) -> Array:
		var s := []
		for id in positions:
			if positions[id].distance_to(p) <= r:
				s.append(id)
		return s
`,
    z: R`
class Grid:
	var cell_width: float
	var tiles := {}
	var positions := {}

	func _init(b: float):
		cell_width = b

	func cell(p: Vector2) -> Vector2i:
		return Vector2i((p / cell_width).floor())

	func add(id: int, p: Vector2) -> void:
		positions[id] = p
		var h := cell(p)
		if not tiles.has(h):
			tiles[h] = []
		tiles[h].append(id)

	func move_to(id: int, p: Vector2) -> void:
		var old := cell(positions[id])
		if old == cell(p):
			positions[id] = p
			return
		tiles[old].erase(id)
		add(id, p)

	func nearby_items(p: Vector2, r: float) -> Array:
		var s := []
		var a := cell(p - Vector2(r, r))
		var b := cell(p + Vector2(r, r))
		for x in range(a.x, b.x + 1):
			for y in range(a.y, b.y + 1):
				for id in tiles.get(Vector2i(x, y), []):
					if positions[id].distance_to(p) <= r:
						s.append(id)
		s.sort()
		return s
`,
    i: [
      '[[add]]: hem [[positions[id]]] hem [[tiles[h]]] güncellenmeli. Kare yoksa önce boş dizi aç.',
      "[[move_to]]: eski kareyi [[positions[id]]]'den hesapla. Kare değiştiyse eskisinden [[erase(id)]], sonra [[add]].",
      'Arama köşeleri: [[cell(p - Vector2(r, r))]] ile [[cell(p + Vector2(r, r))]] arasındaki kareler. [[tiles.get(tile, [])]] boş kareleri atlar.',
    ],
    t: [
      [
        'var g = Grid.new(50.0)\ng.add(1, Vector2(10, 10))\ng.add(2, Vector2(40, 10))\ng.add(3, Vector2(400, 10))\nreturn g.nearby_items(Vector2(0, 0), 60.0)',
        '[1, 2]',
        'Yakındakiler',
      ],
      [
        'var g = Grid.new(50.0)\ng.add(1, Vector2(-10, -10))\ng.add(2, Vector2(10, 10))\nreturn g.nearby_items(Vector2(0, 0), 20.0)',
        '[1, 2]',
        'Kare sınırının iki yanı ve eksi konumlar',
      ],
      [
        'var g = Grid.new(50.0)\ng.add(1, Vector2(10, 10))\ng.move_to(1, Vector2(500, 500))\nreturn [g.nearby_items(Vector2(0, 0), 60.0), g.nearby_items(Vector2(490, 500), 20.0)]',
        '[[], [1]]',
        'Taşınan nesne eski yerinde kalmaz',
      ],
      [
        'var g = Grid.new(50.0)\ng.add(1, Vector2(10, 10))\ng.move_to(1, Vector2(60, 10))\nreturn g.nearby_items(Vector2(30, 10), 60.0)',
        '[1]',
        'Yandaki kareye taşınan nesne iki kez çıkmaz',
      ],
      [
        'var g = Grid.new(10.0)\ng.add(7, Vector2(35, 0))\nreturn g.nearby_items(Vector2(0, 0), 35.0)',
        '[7]',
        'Büyük yarıçap birden çok kareye bakar',
      ],
      [
        '800 nesnede arama 400 adımdan az',
        s => {
          const r = s.steps(
              'var g = Grid.new(50.0)\nfor i in 800:\n\tg.add(i, Vector2(i % 40, i / 40) * 50.0)\nreturn g',
            ),
            q = s.steps(
              'var g = Grid.new(50.0)\nfor i in 800:\n\tg.add(i, Vector2(i % 40, i / 40) * 50.0)\nreturn g.nearby_items(Vector2(500, 500), 40.0)',
            );
          const f = q.steps - r.steps;
          return !s.js(q.v).length
            ? 'Yakındakiler boş döndü'
            : f < 400 || f + ' adım sürdü; bütün nesneleri gezme, sadece yakın karelere bak';
        },
      ],
      [
        'var g = Grid.new(50.0)\ng.add(5, Vector2(-10, 0))\ng.add(2, Vector2(5, 5))\nvar before = g.nearby_items(Vector2(0, 0), 20.0)\ng.move_to(2, Vector2(45, 45))\nreturn [before, g.nearby_items(Vector2(0, 0), 20.0)]',
        '[[2, 5], [5]]',
        'Sıralı sonuç; aynı karede taşınınca konum güncellenir',
      ],
    ],
    ne: 'Dünyayı karelere böldün, ararken bütün nesneler yerine sadece yakındaki karelere baktın.',
    oyun: "Yüzlerce düşmanın üstüne geldiği oyunlarda lazım olur. Az nesne varsa Godot'nun Area2D'si yeter.",
    q: {
      c: [
        R`
func _ready():
	print(Vector2i((Vector2(-10, 60) / 50.0).floor()), " ", int(-10 / 50.0))`,
        ['(-1, 1) 0', '(0, 1) 0', '(-1, 1) -1'],
        '[[floor]] aşağı yuvarlar (-0.2 → -1); [[int]] küsuratı atar (-0.2 → 0).',
      ],
      h: [
        R`
func _ready():
	var tiles = {}
	for p in [[0, "a"], [0, "b"], [1, "c"]]:
		tiles[p[0]] = [p[1]]
	print(tiles[0].size())`,
        4,
        '\t\ttiles.get_or_add(p[0], []).append(p[1])',
        '2',
        'Her ekleme kareyi baştan yazıyordu. [[get_or_add]] varsa mevcut diziyi, yoksa yenisini verir.',
      ],
      k: [
        '[[func group_by(positions: Array, cell_width: float) -> Dictionary]]: kare (Vector2i) → o karedeki konum sayısı.',
        'func group_by(positions: Array, cell_width: float) -> Dictionary:\n\treturn {}',
        'func group_by(positions: Array, cell_width: float) -> Dictionary:\n\tvar s = {}\n\tfor p in positions:\n\t\tvar h = Vector2i((p / cell_width).floor())\n\t\ts[h] = s.get(h, 0) + 1\n\treturn s',
        [
          ['group_by([Vector2(1, 1), Vector2(9, 9), Vector2(11, 1)], 10.0)', '{Vector2i(0, 0): 2, Vector2i(1, 0): 1}'],
          ['group_by([Vector2(-1, 0)], 10.0)', '{Vector2i(-1, 0): 1}'],
        ],
      ],
    },
  });

  D('dalga', 'b', 'Dalga yöneticisi ve object pool', {
    k: `**Dalga yöneticisi**, düşmanların hangi sırayla ve ne zaman geleceğini tutar. Dalgaları koda [[if score > 500: …]] diye yazarsan her değişiklikte o satırları ararsın. Bir liste yaz, kod onu oynatsın:

~~~
const WAVES = [
    {"kind": "slime", "amount": 3, "interval": 1.0},
    {"kind": "orc", "amount": 2, "interval": 2.0},
]
~~~

İlk dalgada 1 saniye arayla 3 slime, ikincisinde 2 saniye arayla 2 ork geliyor.

**Süreyi böyle say.** Sayaç dolunca 0 yapma, **aralığı çıkar**. Sayaç genelde biraz geç dolar. Sıfırlarsan o fazla süre her seferinde kaybolur.

~~~
accumulated += delta
while accumulated >= interval:
    accumulated -= interval
    spawn()
~~~

Oyun bir an takılırsa bir karede birden çok düşman gelmesi gerekebilir. [[while]] bunun için.

**Object pool**, biten nesneleri silmeyip yeniden kullanmaktır. Saniyede yüzlerce mermi yapıp silmek oyunu yavaşlatabilir. İki şeye dikkat et:

- Geri dönen nesneyi **sıfırla**, eski canı ya da yeri kalmasın.
- Aynı nesneyi iki kez bırakma.

Godot'da çoğu oyunun buna ihtiyacı yok, önce ölç.`,
    g: R`
- [[class Manager]]: [[signal spawned(kind)]], [[signal finished]], [[_init(waves: Array)]], [[update(delta: float)]]. Her [[interval]] dolunca o dalganın türünden bir tane doğsun; adet bitince sonraki dalgaya geç. Birikim dalga değişince de korunur. Son düşmandan sonra [[finished]] **bir kez** yayılır.
- [[class Pool]]: [[_init(create: Callable)]], [[take() -> Dictionary]]: kenarda varsa onu, yoksa [[create.call()]]. [[release(n: Dictionary)]]: [[n["alive"] = false]] yapıp kenara koyar; zaten kenardaysa bir şey yapmaz. [[take()]] verdiği nesnede [["alive"]]'ı true yapar.
`,
    b: R`
class Manager:
	signal spawned(kind)
	signal finished
	var _waves: Array

	func _init(waves: Array):
		_waves = waves

	func update(delta: float) -> void:
		pass

class Pool:
	var _create: Callable
	var _free: Array = []

	func _init(create: Callable):
		_create = create

	func take() -> Dictionary:
		return _create.call()

	func release(n: Dictionary) -> void:
		pass
`,
    z: R`
class Manager:
	signal spawned(kind)
	signal finished
	var _waves: Array
	var _index := 0
	var _spawned_count := 0
	var _accumulated := 0.0

	func _init(waves: Array):
		_waves = waves

	func update(delta: float) -> void:
		if _index >= _waves.size():
			return
		_accumulated += delta
		while _accumulated >= _waves[_index]["interval"]:
			var d = _waves[_index]
			_accumulated -= d["interval"]
			_spawned_count += 1
			spawned.emit(d["kind"])
			if _spawned_count < d["amount"]:
				continue
			_index += 1
			_spawned_count = 0
			if _index == _waves.size():
				finished.emit()
				return

class Pool:
	var _create: Callable
	var _free: Array = []

	func _init(create: Callable):
		_create = create

	func take() -> Dictionary:
		var n = _create.call() if _free.is_empty() else _free.pop_back()
		n["alive"] = true
		return n

	func release(n: Dictionary) -> void:
		if not n["alive"]:
			return
		n["alive"] = false
		_free.append(n)
`,
    i: [
      'Üç alan yeter: [[_index]] (hangi dalga), [[_spawned_count]] (o dalgadan kaç tane), [[_accumulated]].',
      "Doğurunca [[_spawned_count]] artar; [[amount]]'e ulaşınca [[_index += 1]], [[_spawned_count = 0]]. Dalgalar bittiyse [[finished.emit()]] ve [[return]], yoksa while şartı olmayan bir dalgaya bakar.",
      'Havuz: [[take]] boşsa üret, doluysa [[pop_back()]]. [[release]] early return\'le başlasın: [[if not n["alive"]: return]].',
    ],
    t: [
      [
        'var g = []\nvar y = Manager.new([{"kind": "s", "amount": 2, "interval": 1.0}, {"kind": "o", "amount": 1, "interval": 2.0}])\ny.spawned.connect(func(t): g.append(t))\ny.finished.connect(func(): g.append("finished"))\nfor i in 10:\n\ty.update(0.5)\nreturn g',
        '["s", "s", "o", "finished"]',
        'Dalgalar sırayla',
      ],
      [
        'var g = []\nvar y = Manager.new([{"kind": "s", "amount": 2, "interval": 1.0}, {"kind": "o", "amount": 3, "interval": 1.0}])\ny.spawned.connect(func(t): g.append(t))\nfor i in 14:\n\ty.update(0.5)\nreturn g',
        '["s", "s", "o", "o", "o"]',
        'Her dalga kendi sayısı kadar',
      ],
      [
        'var g = []\nvar y = Manager.new([{"kind": "s", "amount": 3, "interval": 0.5}])\ny.spawned.connect(func(t): g.append(t))\ny.update(1.2)\nreturn g.size()',
        '2',
        'Takılan karede birden çok doğar',
      ],
      [
        'var g = []\nvar y = Manager.new([{"kind": "s", "amount": 99, "interval": 0.3}])\ny.spawned.connect(func(t): g.append(t))\nfor i in 15:\n\ty.update(0.25)\nreturn g.size()',
        '12',
        'Zaman kaybolmaz (3.75 sn / 0.3)',
      ],
      [
        'var g = []\nvar y = Manager.new([{"kind": "s", "amount": 1, "interval": 0.1}])\ny.finished.connect(func(): g.append(1))\nfor i in 5:\n\ty.update(1.0)\nreturn g.size()',
        '1',
        'bitti bir kez',
      ],
      [
        'var n = [0]\nvar h = Pool.new(func():\n\tn[0] += 1\n\treturn {"alive": false})\nvar a = h.take()\nh.release(a)\nvar b = h.take()\nreturn [n[0], b["alive"]]',
        '[1, true]',
        'Bırakılan nesne yeniden kullanılır',
      ],
      [
        'var h = Pool.new(func(): return {"alive": false})\nvar a = h.take()\nh.release(a)\nh.release(a)\nvar x = h.take()\nvar y = h.take()\nx["id"] = 1\nreturn y.has("id")',
        'false',
        'İki kez bırakmak zarar vermez',
      ],
      [
        'var g = []\nvar y = Manager.new([{"kind": "s", "amount": 1, "interval": 1.0}, {"kind": "o", "amount": 1, "interval": 1.0}])\ny.spawned.connect(func(t): g.append(t))\ny.update(1.5)\ny.update(0.5)\nreturn g',
        '["s", "o"]',
        'Birikim dalgalar arasında korunur',
      ],
    ],
    ne: 'Dalgaları bir listeden okuyup düşmanları tam zamanında doğurdun, biten nesneleri de havuzda saklayıp yeniden verdin.',
    oyun: 'Silahın ateş hızını ve zehrin her saniye verdiği hasarı da aynı sayaçla yaparsın.',
    q: {
      c: [
        R`
func _ready():
	var b = 0.0
	var n = 0
	for i in 4:
		b += 0.3
		while b >= 0.5:
			b -= 0.5
			n += 1
	print(n)`,
        ['2', '1', '4'],
        '4 × 0.3 = 1.2 saniye birikir; 1.2 / 0.5 = 2 tam aralık.',
      ],
      h: [
        R`
func _ready():
	var b = 0.0
	var n = 0
	for i in 10:
		b += 0.4
		if b >= 1.0:
			b = 0.0
			n += 1
	print(n)`,
        7,
        '\t\t\tb -= 1.0',
        '4',
        '4 saniyede 4 kez olmalıydı. Sayacı sıfırlamak her seferinde artan 0.2 saniyeyi çöpe atıyordu.',
      ],
      k: [
        "[[class Poison]]: [[health := 20]], [[update(delta: float)]]: her tam 0.5 saniyede can 2 azalsın, 0'ın altına inmesin.",
        'class Poison:\n\tvar health := 20\n\tfunc update(delta: float):\n\t\tpass',
        'class Poison:\n\tvar health := 20\n\tvar b := 0.0\n\tfunc update(delta: float):\n\t\tb += delta\n\t\twhile b >= 0.5:\n\t\t\tb -= 0.5\n\t\t\thealth = maxi(health - 2, 0)',
        [
          ['var z = Poison.new()\nz.update(0.4)\nz.update(0.4)\nreturn z.health', '18', "0.8 sn'de bir vuruş"],
          ['var z = Poison.new()\nz.update(1.5)\nreturn z.health', '14', 'Uzun karede üç vuruş'],
          ['var z = Poison.new()\nz.update(99.0)\nreturn z.health', '0', 'Eksiye inmez'],
        ],
      ],
    },
  });

  D('boss-b', 'b', 'Boss: Saat Kulesi', {
    boss: { ad: 'Saat Kulesi', tip: 'golem', renk: '#6a7fb0' },
    k: `Bu sefer küçük bir **kule savunma** oyununun kodunu yazıyorsun! Düşmanlar yürüyecek, kuleler ateş edecek, ölen düşman altın bırakacak.

Düşman hazır, kule ile oyunun içi boş. Hepsini birden yazma, her parçadan sonra testleri çalıştır.`,
    g: `Yol düz bir çizgi. Düşmanlar 0'dan [[PATH]] = 100'e yürüyor. Kuralların hepsi bu:

- Kule menzilindeki canlı düşmanlardan **en öndekine** vurur. Bir atıştan sonra [[interval]] saniye bekler, ilk atışta beklemez.
- Ölen düşman yoldan kalkar ve 10 altın bırakır.
- [[PATH]]'a ulaşan düşman yoldan kalkar ve oyuncudan 1 can götürür.
- Bir karede önce düşmanlar yürür, sonra kuleler ateş eder. Yolun sonunda vurulup ölen düşman can götürmez.

[[Tower]] sınıfında [[target(d)]] vurulacak düşmanı versin, yoksa [[null]]. [[Tower.update]] ve [[Game.update]] her karede çağrılır. İçlerinde hangi değişkenleri tutacağına sen karar ver.`,
    b: R`
const PATH := 100.0

class Enemy:
	var health: int
	var speed: float
	var x := 0.0

	func _init(c: int, h: float):
		health = c
		speed = h

class Tower:
	func _init(pos_x: float, reach: float, damage: int, interval: float):
		pass

	func target(d: Array):
		return null

	func update(d: Array, delta: float) -> void:
		pass

class Game:
	var gold := 0
	var health := 3
	var enemies: Array = []
	var towers: Array = []

	func update(delta: float) -> void:
		pass
`,
    z: R`
const PATH := 100.0

class Enemy:
	var health: int
	var speed: float
	var x := 0.0

	func _init(c: int, h: float):
		health = c
		speed = h

class Tower:
	var _pos_x: float
	var _range: float
	var _damage: int
	var _interval: float
	var _wait := 0.0

	func _init(pos_x: float, reach: float, damage: int, interval: float):
		_pos_x = pos_x
		_range = reach
		_damage = damage
		_interval = interval

	func target(d: Array):
		var best = null
		for e in d:
			if e.health <= 0 or absf(e.x - _pos_x) > _range:
				continue
			if best == null or e.x > best.x:
				best = e
		return best

	func update(d: Array, delta: float) -> void:
		_wait -= delta
		if _wait > 0.0:
			return
		var h = target(d)
		if h == null:
			_wait = 0.0
			return
		h.health -= _damage
		_wait += _interval

class Game:
	var gold := 0
	var health := 3
	var enemies: Array = []
	var towers: Array = []

	func update(delta: float) -> void:
		for d in enemies:
			d.x += d.speed * delta
		for k in towers:
			k.update(enemies, delta)
		var remaining := []
		for d in enemies:
			if d.health <= 0:
				gold += 10
			elif d.x >= PATH:
				health -= 1
			else:
				remaining.append(d)
		enemies = remaining
`,
    i: [
      "[[target]] içinde ölüleri ve uzaktakileri ([[absf(e.x - _pos_x) > _range]]) [[continue]] ile geç. Kalanlardan x'i en büyük olanı tut.",
      '[[Tower.update]] önce iki şeye baksın: hâlâ bekliyor mu, hedef yok mu? İkisinde de çıksın. Değilse vursun ve bekleme baştan dolsun. [[_wait += _interval]] yazarsan karede artan süre kaybolmaz.',
      '[[Game.update]] içinde listeyi gezerken eleman silme. Yaşayanları yeni bir [[remaining]] dizisine koy, sonunda [[enemies = remaining]] yaz.',
    ],
    t: [
      [
        'var a = Enemy.new(5, 1.0)\nvar b = Enemy.new(5, 1.0)\na.x = 40.0\nb.x = 55.0\nreturn Tower.new(50.0, 20.0, 1, 1.0).target([a, b]) == b',
        'true',
        'En ilerideki hedeflenir',
      ],
      [
        'var a = Enemy.new(5, 1.0)\na.x = 5.0\nreturn Tower.new(50.0, 20.0, 1, 1.0).target([a])',
        'null',
        'Menzil dışı hedeflenmez',
      ],
      [
        'var a = Enemy.new(10, 0.0)\na.x = 50.0\nvar k = Tower.new(50.0, 20.0, 3, 1.0)\nk.update([a], 0.1)\nvar first = a.health\nk.update([a], 0.5)\nvar double = a.health\nk.update([a], 0.6)\nreturn [first, double, a.health]',
        '[7, 7, 4]',
        'Ateş hızı',
      ],
      [
        'var o = Game.new()\no.enemies = [Enemy.new(1, 50.0)]\no.update(1.0)\nvar x = o.enemies[0].x\no.update(1.0)\nreturn [x, o.health, o.enemies.size()]',
        '[50.0, 2, 0]',
        'Kaçan düşman can götürür',
      ],
      [
        'var o = Game.new()\no.towers = [Tower.new(50.0, 60.0, 5, 0.5)]\no.enemies = [Enemy.new(5, 10.0), Enemy.new(5, 5.0)]\nfor i in 20:\n\to.update(0.1)\nreturn [o.gold, o.health, o.enemies.size()]',
        '[20, 3, 0]',
        'Vurulanlar altın kazandırır',
      ],
      [
        'var o = Game.new()\no.enemies = [Enemy.new(1, 200.0), Enemy.new(1, 200.0), Enemy.new(1, 1.0)]\no.update(1.0)\nreturn [o.health, o.enemies.size()]',
        '[1, 1]',
        'Aynı karede iki kaçak',
      ],
      [
        'var a = Enemy.new(0, 1.0)\nvar b = Enemy.new(5, 1.0)\na.x = 55.0\nb.x = 40.0\nreturn Tower.new(50.0, 20.0, 1, 1.0).target([a, b]) == b',
        'true',
        'Canı bitmiş düşman hedeflenmez',
      ],
    ],
    ne: 'Düşman, kule ve oyun sınıflarıyla kendi kendine oynayan bir kule savunma mantığı yazdın.',
    oyun: 'Bu koda görüntü eklersen elinde oynanabilir bir kule savunma oyunu olur.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
