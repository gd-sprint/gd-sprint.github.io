/* hard_mode_systems.js — Algoritmalar, Oyun sistemleri bölümlerinin zor hâlleri (hard_mode.js'teki ZOR ile). */
(function (root) {
  'use strict';
  const { ZOR, D, sf, N } = root.ZORYAZ;

  /* ================= ALGORİTMALAR ================= */

  ZOR('kabarcik', {
    ad: 'Kilitli gözler',
    g: `Çantanın "sırala" düğmesi eşyaları fiyatına göre diziyor. Ama oyuncu bazı gözleri kilitledi, oradaki eşyalar yerinden oynamasın.

[[sort_list]] fonksiyonuna ikinci bir parametre ekle: [[locked]]. İçinde kilitli gözlerin sırası var, ilk göz 0.

- Kilitli gözdeki sayı yerinde kalsın.
- Kalan sayılar, kalan gözlere küçükten büyüğe dizilsin. Kilitli bir göz araya girse bile sıra onun iki yanında devam etsin.
- [[locked]] karışık sırada gelebilir. Boşsa her şey eskisi gibi sıralansın.
- Eski [[sort_list(list)]] çağrısı da çalışsın. Bunun için parametreye başlangıç değeri ver: [[locked: Array = []]].
- Yine verilen dizinin kendisini sırala. Hazır [[sort()]] kullanma.

Örnek: [[sort_list([5, 9, 1, 4], [1])]] sonucu [[[1, 9, 4, 5]]] olsun.`,
    i: [
      'Şu an her sayıyı hemen sağındakiyle karşılaştırıyorsun. Sağındaki kilitliyse kiminle karşılaştırman gerekir?',
      'Önce kilitli olmayan gözlerin sırasını bir listeye yaz. Sonra bu listede dolaş.',
      'Örnekteki dizide kilitli olmayan gözler 0, 2 ve 3. Bu üç gözü yan yanaymış gibi düşünürsen eski iki döngün ne kadar değişir?',
    ],
    z: `
extends Node

func open_places(list: Array, locked: Array) -> Array:
	var places = []
	for i in list.size():
		if not i in locked:
			places.append(i)
	return places

func sort_list(list: Array, locked: Array = []) -> Array:
	var places = open_places(list, locked)
	var n = places.size()
	for pass_no in range(n - 1):
		var changed = false
		for i in range(n - 1 - pass_no):
			var a = places[i]
			var b = places[i + 1]
			if list[a] > list[b]:
				var temp = list[a]
				list[a] = list[b]
				list[b] = temp
				changed = true
		if not changed:
			break
	return list`,
    t: [
      D('Kilitli göz yerinde kalıyor', 'sort_list([5, 9, 1, 4], [1])', '[1, 9, 4, 5]'),
      D('İki kilit yan yana', 'sort_list([8, 1, 2, 7, 3], [1, 2])', '[3, 1, 2, 7, 8]'),
      D('Kilitler karışık sırada ve iki uçta', 'sort_list([9, 6, 5, 4, 0], [4, 0])', '[9, 4, 5, 6, 0]'),
      D('Bütün gözler kilitli', 'sort_list([3, 2, 1], [0, 1, 2])', '[3, 2, 1]'),
      D('Kilit listesi boşken hepsi sıralanıyor', 'sort_list([3, 2, 1], [])', '[1, 2, 3]'),
      D('Boş dizi', 'sort_list([], [])', '[]'),
      D('Verilen dizinin kendisi değişiyor', 'var a = [4, 7, 2, 1]\nsort_list(a, [2])\nreturn a', '[1, 4, 2, 7]'),
    ],
    oyun: 'Envanteri olan birçok oyunda bir eşyayı kilitleyebilirsin. Sıralama düğmesi ona dokunmaz, alıştığın tuş hep aynı eşyayı kullanır.',
  });

  ZOR('ikili', {
    ad: 'Yeten en zayıf kılıç',
    g: `Bölümün başında oyuncuya bir kılıç vereceksin. Çok güçlü olursa bölüm sıkıcı, çok zayıf olursa bitmez. [[weakest_sword(enemies, hits)]] yeten en küçük hasarı bulsun.

- [[enemies]] düşmanların canları, [[hits]] oyuncunun toplam kaç vuruş hakkı olduğu.
- Her vuruş tek bir düşmana işler ve tam hasar kadar can götürür. 4 hasarlı kılıç 10 canlı düşmanı 3 vuruşta öldürür.
- Bütün düşmanları [[hits]] vuruşta öldürebilen **en küçük tam sayı** hasarı ver.
- Vuruş hakkı düşman sayısından azsa hiçbir kılıç yetmez, o zaman [[-1]] ver.
- En az bir düşman gelir, canları en az 1. Can **bir milyar** olabilir. Bütün hasarları tek tek denersen yetişmez, son test seni 20.000 adımda durdurur.

Örnek: canlar [[[10, 4]]], hak 4 ise cevap 4. Hasar 3 olsaydı 6 vuruş gerekirdi.`,
    i: [
      'Önce işi böl: hasarı bilsen, kaç vuruş gerektiğini hesaplayabilir misin?',
      'Hasar 4 yetiyorsa 5 de yeter. 3 yetmiyorsa 2 de yetmez. Bu, sıralı bir tabloda arama yapmaya benziyor.',
      'Bu sefer ortadaki hasar yetse bile durma, daha küçüğü de yetebilir. Peki hasar en çok kaç olabilir?',
    ],
    z: `
extends Node

func binary_search(list: Array, target: int) -> int:
	var left = 0
	var right = list.size() - 1
	while left <= right:
		var mid = (left + right) / 2
		if list[mid] == target:
			return mid
		elif list[mid] < target:
			left = mid + 1
		else:
			right = mid - 1
	return -1

func hits_needed(enemies: Array, power: int) -> int:
	var total = 0
	for health in enemies:
		total += (health + power - 1) / power
	return total

func weakest_sword(enemies: Array, hits: int) -> int:
	if hits < enemies.size():
		return -1
	var left = 1
	var right = enemies.max()
	while left < right:
		var mid = (left + right) / 2
		if hits_needed(enemies, mid) <= hits:
			right = mid
		else:
			left = mid + 1
	return left`,
    t: [
      D('Canlar 10 ve 4, 4 vuruş hakkı', 'weakest_sword([10, 4], 4)', '4'),
      D('Her düşmana tek vuruş düşüyorsa en büyük can', 'weakest_sword([3, 12, 7], 3)', '12'),
      D('Vuruş hakkı çoksa 1 hasar yeter', 'weakest_sword([3, 5], 8)', '1'),
      D('Bir vuruş eksilince 2 gerekir', 'weakest_sword([3, 5], 7)', '2'),
      D('Artan can için bir vuruş daha gider', 'weakest_sword([10], 3)', '4'),
      D('Düşmandan az vuruş varsa -1', 'weakest_sword([5, 5, 5], 2)', '-1'),
      [
        'Farklı canlar ve haklar',
        T => {
          const e = [14, 3, 29, 8, 21];
          for (let h = 5; h <= 40; h++) {
            let p = 1;
            while (e.reduce((t, c) => t + Math.ceil(c / p), 0) > h) p++;
            const v = N(T.val('weakest_sword([' + e.join(', ') + '], ' + h + ')'));
            if (v !== p)
              return 'Canlar ' + e.join(', ') + ', hak ' + h + '. Cevap ' + v + ' oldu, ' + p + ' olmalıydı.';
          }
          return true;
        },
      ],
      D('Bir milyar canlı düşman', 'weakest_sword([1000000000, 999999999, 1], 1000)', '2004009'),
      [
        'Milyarlık can en çok 20.000 adım',
        T => {
          const { steps } = T.steps('weakest_sword([1000000000, 999999999, 1], 1000)');
          return steps <= 20000 ? true : steps + ' adım sürdü, en çok 20.000 olmalıydı.';
        },
      ],
    ],
    oyun: 'Oyun yapanlar bölümün zorluğunu bazen böyle ayarlar. Bilgisayar bir sayıyı dener, bölüm bitiyor mu diye bakar, aralığı daraltır.',
  });

  ZOR('ozyineleme', {
    ad: 'Almak mı, yapmak mı?',
    g: `Oyuncu bir eşyayı dükkândan alabilir ya da parçalarından yapabilir. [[cheapest(item, prices, recipes)]] o eşyaya sahip olmanın en ucuz yolunun kaç altın tuttuğunu bulsun.

- [[prices]] dükkândaki fiyatlar: [[{"iron": 5, "wood": 2, "sword": 30}]].
- [[recipes]] tarifler: [[{"sword": ["iron", "iron", "wood"]}]]. Aynı parça birkaç kez geçebilir, her biri ayrı ödenir.
- Eşya iki yerde de varsa ucuz olanı seç. Yukarıdaki kılıç 12 altın.
- Parçaların da tarifi olabilir. Onların da ucuz yolunu bul.
- Her eşya en az bir yerde vardır. Tarifler dönüp kendine gelmez.
- Tarifler 40 kat iç içe olabilir, yine de hemen cevap ver.
- Dükkân her gün fiyat değiştiriyor. Fonksiyon yeni fiyatlarla çağrılınca eski cevabı vermesin.`,
    i: [
      'Kılıcın fiyatını bulmak için önce demirin en ucuz yolunu bilmen gerekiyor. Bu soruyu hangi fonksiyon cevaplıyor?',
      'Bir eşyanın cevabı iki sayıdan küçük olanı: dükkân fiyatı ve parçaların toplamı. Biri hiç olmayabilir.',
      '[[fib]] için kullandığın hafıza burada da işe yarar ama fiyat değişince içindekiler eskir. Hafızayı ne zaman boşaltabilirsin? Kendini çağıran fonksiyon boşaltırsa hız kaybolur.',
    ],
    z: `
extends Node

var memo = {}

func factorial(n: int) -> int:
	if n <= 1:
		return 1
	return n * factorial(n - 1)

func fib(n: int) -> int:
	if n < 2:
		return n
	if memo.has(n):
		return memo[n]
	var result = fib(n - 1) + fib(n - 2)
	memo[n] = result
	return result

var known = {}

func cheapest(item: String, prices: Dictionary, recipes: Dictionary) -> int:
	known = {}
	return find_cost(item, prices, recipes)

func find_cost(item: String, prices: Dictionary, recipes: Dictionary) -> int:
	if known.has(item):
		return known[item]
	var costs = []
	if prices.has(item):
		costs.append(prices[item])
	if recipes.has(item):
		var total = 0
		for part in recipes[item]:
			total += find_cost(part, prices, recipes)
		costs.append(total)
	known[item] = costs.min()
	return known[item]`,
    t: [
      D(
        'Yapmak ucuzsa parçalar',
        'cheapest("sword", {"iron": 5, "wood": 2, "sword": 30}, {"sword": ["iron", "iron", "wood"]})',
        '12',
      ),
      D(
        'Dükkân ucuzsa dükkân',
        'cheapest("sword", {"iron": 5, "wood": 2, "sword": 10}, {"sword": ["iron", "iron", "wood"]})',
        '10',
      ),
      D('Tarifi olmayan eşya', 'cheapest("wood", {"wood": 2}, {})', '2'),
      D('Dükkânda olmayan eşya', 'cheapest("bow", {"wood": 2, "rope": 3}, {"bow": ["wood", "rope", "rope"]})', '8'),
      D(
        'Parçanın da ucuz yolu',
        'cheapest("armor", {"ore": 2, "iron": 9, "leather": 4, "skin": 7}, {"armor": ["iron", "iron", "leather"], "iron": ["ore", "ore"], "leather": ["skin"]})',
        '12',
      ),
      D(
        'Fiyat değişince yeni cevap',
        'var r = {"sword": ["iron", "iron"]}\nvar a = cheapest("sword", {"iron": 5}, r)\nvar b = cheapest("sword", {"iron": 8}, r)\nreturn [a, b]',
        '[10, 16]',
      ),
      D(
        'Aynı sözlükte fiyat değişince de yeni cevap',
        'var p = {"iron": 5}\nvar r = {"sword": ["iron", "iron"]}\nvar a = cheapest("sword", p, r)\np["iron"] = 1\nreturn [a, cheapest("sword", p, r)]',
        '[10, 2]',
      ),
      D(
        '40 kat iç içe tarif',
        'var r = {}\nfor i in range(1, 41):\n\tr["part" + str(i)] = ["part" + str(i - 1), "part" + str(i - 1)]\nreturn cheapest("part40", {"part0": 1}, r)',
        '1099511627776',
      ),
    ],
    oyun: 'Üretim yapılan oyunlarda oyuncular bunun için hesap tabloları hazırlar. Oyunun içinde "yaparsan 12, alırsan 30" yazan bir kutu bu fonksiyonla çıkar.',
  });

  ZOR('komsu', {
    ad: 'Köşeden sıyrılma yok',
    g: `Robot artık çapraz da yürüyor. Ama iki duvarın birleştiği köşeden sıyrılıp geçmemeli, oyuncu bunu görünce "duvarın içinden geçti" der.

[[neighbors_8(grid, h)]] fonksiyonunu yaz. Tek adımda gidilebilecek kareleri versin, sırası önemli değil.

- Dört düz yön eskisi gibi: harita dışı ve duvarlar listede olmasın.
- Dört çapraz kare de gidilebilenler arasında olsun, ama o kare haritanın içinde ve boşsa.
- Çapraz adımda köşenin iki yanındaki kareler de **boş** olmalı. Sağ alta gitmek için hem sağ hem aşağı boş olsun. Biri bile duvarsa o çapraz yok.
- [[neighbors(grid, h)]] yine sadece dört düz yönü versin.`,
    i: [
      'Düz komşuları bulan fonksiyonun hazır. Yeni fonksiyon onun verdiği listeyle başlayabilir.',
      'Her çapraz yön iki düz yönün toplamı. Sağ alt için hangi üç kareye bakman gerekiyor?',
      'Çapraz yön [[d]] ise [[Vector2i(d.x, 0)]] ve [[Vector2i(0, d.y)]] ne anlatır?',
    ],
    z: `
extends Node
# grid[y][x]: 0 = boş, 1 = duvar
const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func is_inside(grid: Array, h: Vector2i) -> bool:
	return h.y >= 0 and h.y < grid.size() and h.x >= 0 and h.x < grid[0].size()

func neighbors(grid: Array, h: Vector2i) -> Array:
	var result = []
	for direction in DIRECTIONS:
		var k = h + direction
		if is_inside(grid, k) and grid[k.y][k.x] == 0:
			result.append(k)
	return result

const DIAGONALS = [Vector2i(1, 1), Vector2i(1, -1), Vector2i(-1, 1), Vector2i(-1, -1)]

func is_open(grid: Array, h: Vector2i) -> bool:
	return is_inside(grid, h) and grid[h.y][h.x] == 0

func neighbors_8(grid: Array, h: Vector2i) -> Array:
	var result = neighbors(grid, h)
	for d in DIAGONALS:
		var side = h + Vector2i(d.x, 0)
		var above = h + Vector2i(0, d.y)
		if is_open(grid, h + d) and is_open(grid, side) and is_open(grid, above):
			result.append(h + d)
	return result`,
    t: (() => {
      const S = (ad, ex, eq) => [ad, { ex, eq, unordered: true }],
        v = a => '[' + a.map(([x, y]) => 'Vector2i(' + x + ', ' + y + ')').join(', ') + ']';
      return [
        S(
          'Boş alanda sekiz kare',
          'neighbors_8([[0,0,0],[0,0,0],[0,0,0]], Vector2i(1, 1))',
          v([
            [2, 1],
            [0, 1],
            [1, 2],
            [1, 0],
            [2, 2],
            [2, 0],
            [0, 2],
            [0, 0],
          ]),
        ),
        S(
          'Haritanın köşesinde üç kare',
          'neighbors_8([[0,0,0,0],[0,0,0,0]], Vector2i(3, 1))',
          v([
            [2, 1],
            [3, 0],
            [2, 0],
          ]),
        ),
        S(
          'Çapraz kare duvarsa yok',
          'neighbors_8([[0,0],[0,1]], Vector2i(0, 0))',
          v([
            [1, 0],
            [0, 1],
          ]),
        ),
        S('Yandaki tek duvar çaprazı kapatıyor', 'neighbors_8([[0,1],[0,0]], Vector2i(0, 0))', v([[0, 1]])),
        S('Alttaki tek duvar da kapatıyor', 'neighbors_8([[0,0],[1,0]], Vector2i(0, 0))', v([[1, 0]])),
        S('İki duvarın arasından geçilmiyor', 'neighbors_8([[0,1],[1,0]], Vector2i(0, 0))', '[]'),
        S(
          'Bir duvar iki çaprazı birden kapatıyor',
          'neighbors_8([[0,0,0],[0,0,1],[0,0,0]], Vector2i(1, 1))',
          v([
            [0, 1],
            [1, 2],
            [1, 0],
            [0, 0],
            [0, 2],
          ]),
        ),
        S(
          'neighbors dört yönlü kaldı',
          'neighbors([[0,0,0],[0,0,0],[0,0,0]], Vector2i(1, 1))',
          v([
            [2, 1],
            [0, 1],
            [1, 2],
            [1, 0],
          ]),
        ),
      ];
    })(),
    oyun: "Godot'nun hazır yol bulucusu AStarGrid2D içinde de bu seçim var. Çapraz yürüyüşü hep açık, hep kapalı ya da sadece engel yokken açık yapabilirsin.",
  });

  ZOR('flood', {
    ad: 'Küçük mağaraları kapat',
    g: `Rastgele çizdiğin mağarada hiçbir yere açılmayan minik boşluklar kaldı. Oyuncu haritada görüyor ama gidemiyor.

[[close_small(grid, smallest)]] bunları duvarla doldursun.

- Birbirine bağlı boş kareler bir mağara sayılır. Bağlantı dört yöne bakar, çapraz değen kareler bağlı sayılmaz.
- [[smallest]] kareden **az** karesi olan mağaranın bütün kareleri 1 olsun. Tam [[smallest]] karelik mağara kalsın.
- Verilen haritanın kendisini değiştir ve kaç mağara kapattığını ver.
- Kalan mağaralara ve duvarlara dokunma.
- [[fill]] yine eskisi gibi çalışsın.`,
    i: [
      '[[fill]] bir kareden başlayınca o mağaranın bütün karelerini veriyor. Kaç kare olduğunu da buradan bilirsin.',
      'Haritadaki her kareyi dolaş, boş olandan [[fill]] başlat. Mağara küçükse karelerini duvar yap.',
      'Büyük bir mağaranın her karesinden yeniden [[fill]] başlatmak gerekir mi? Daha önce gördüğün kareleri bir yere yazabilirsin.',
    ],
    z: `
extends Node
const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func neighbors(grid: Array, h: Vector2i) -> Array:
	var result = []
	for direction in DIRECTIONS:
		var k = h + direction
		if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] == 0:
			result.append(k)
	return result

func fill(grid: Array, start: Vector2i) -> Array:
	var queue = [start]
	var visited = {start: true}
	var result = []
	while not queue.is_empty():
		var h = queue.pop_front()
		result.append(h)
		for k in neighbors(grid, h):
			if not visited.has(k):
				visited[k] = true
				queue.append(k)
	return result

func close_small(grid: Array, smallest: int) -> int:
	var seen = {}
	var closed = 0
	for y in grid.size():
		for x in grid[y].size():
			var h = Vector2i(x, y)
			if grid[y][x] != 0 or seen.has(h):
				continue
			var cave = fill(grid, h)
			for k in cave:
				seen[k] = true
			if cave.size() < smallest:
				wall_up(grid, cave)
				closed += 1
	return closed

func wall_up(grid: Array, cave: Array) -> void:
	for k in cave:
		grid[k.y][k.x] = 1`,
    t: (() => {
      const M = '[[0,0,1,0],[0,1,1,1],[1,1,0,0]]',
        H = (ad, m, n, eq) => D(ad, 'var g = ' + m + '\nvar n = close_small(g, ' + n + ')\nreturn [n, g]', eq);
      return [
        H('Tek karelik boşluk kapanıyor', M, 2, '[1, [[0,0,1,1],[0,1,1,1],[1,1,0,0]]]'),
        H('Sınırdaki mağara kalıyor', M, 3, '[2, [[0,0,1,1],[0,1,1,1],[1,1,1,1]]]'),
        H('Hepsi küçükse hepsi kapanıyor', M, 4, '[3, [[1,1,1,1],[1,1,1,1],[1,1,1,1]]]'),
        H('Çapraz değen kareler ayrı mağara', '[[0,1],[1,0]]', 2, '[2, [[1,1],[1,1]]]'),
        H('Kapatacak bir şey yoksa harita aynı', '[[0,0,0],[1,1,0]]', 4, '[0, [[0,0,0],[1,1,0]]]'),
        H('Hiç boş kare yok', '[[1,1],[1,1]]', 5, '[0, [[1,1],[1,1]]]'),
      ];
    })(),
    oyun: 'Rastgele mağara üreten oyunlarda haritayı çizdikten sonra böyle bir temizlik yapılır. Küçük boşluklar kapanır, büyükler kalır ya da tünelle bağlanır.',
  });

  ZOR('bfs', {
    ad: 'Anahtar ve kilitli kapı',
    g: `Haritaya kilitli kapı ve anahtar geldi. Oyuncu yolu kendisi arıyor, ama ipucu düğmesine basınca sen göstereceksin. [[find_path_with_key(grid, start, target)]] en kısa yolu versin.

- [[grid]] içinde 0 boş, 1 duvar, **2 kilitli kapı**, **3 anahtar**.
- Anahtar karesinde yürünür. Oraya basınca anahtar alınır.
- Kapıdan sadece anahtar alındıktan sonra geçilir. Anahtar harcanmaz, haritadaki bütün kapıları açar.
- Haritada en fazla bir anahtar var, hiç de olmayabilir.
- Anahtara uğramadan daha kısa yol varsa onu ver.
- Gerekirse aynı kareden iki kez geçilebilir.
- Yol [[start]] ile başlasın, [[target]] ile bitsin, her adım yandaki kareye olsun. Yol yoksa [[[]]] ver.
- [[start]] ve [[target]] duvar ya da kapı olmaz. [[start]] anahtar karesi olabilir.
- [[find_path]] yine eskisi gibi çalışsın.`,
    i: [
      'Anahtarlı yolu iki parçaya böl. Oyuncu önce nereye, sonra nereye gidiyor?',
      'İki parçada yürünebilen kareler farklı. İlkinde kapı kapalı, ikincisinde açık. [[neighbors]] bunu nereden öğrenecek?',
      'İki parçayı birleştirince anahtar karesi yolda iki kez yazılıyor mu? Bir de doğrudan giden yolla uzunluklarını karşılaştır.',
    ],
    z: `
extends Node
const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func neighbors(grid: Array, h: Vector2i, walkable: Array = [0]) -> Array:
	var result = []
	for direction in DIRECTIONS:
		var k = h + direction
		if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] in walkable:
			result.append(k)
	return result

func find_path(grid: Array, start: Vector2i, target: Vector2i, walkable: Array = [0]) -> Array:
	var queue = [start]
	var came_from = {start: null}
	while not queue.is_empty():
		var h = queue.pop_front()
		if h == target:
			break
		for k in neighbors(grid, h, walkable):
			if not came_from.has(k):
				came_from[k] = h
				queue.append(k)
	if not came_from.has(target):
		return []
	var path = []
	var step = target
	while step != null:
		path.append(step)
		step = came_from[step]
	path.reverse()
	return path

func find_key(grid: Array):
	for y in grid.size():
		for x in grid[y].size():
			if grid[y][x] == 3:
				return Vector2i(x, y)
	return null

func find_path_with_key(grid: Array, start: Vector2i, target: Vector2i) -> Array:
	var direct = find_path(grid, start, target, [0, 3])
	var key = find_key(grid)
	if key == null:
		return direct
	var to_key = find_path(grid, start, key, [0, 3])
	var from_key = find_path(grid, key, target, [0, 2, 3])
	if to_key.is_empty() or from_key.is_empty():
		return direct
	var with_key = to_key + from_key.slice(1)
	if direct.is_empty() or with_key.size() < direct.size():
		return with_key
	return direct`,
    t: (() => {
      const ara = (g, s, t) => {
        const a = (x, y) => x + ',' + y,
          q = [[s[0], s[1], g[s[1]][s[0]] === 3, 1]],
          gor = new Set([a(...s) + q[0][2]]);
        while (q.length) {
          const [x, y, k, n] = q.shift();
          if (x === t[0] && y === t[1]) return n;
          for (const [i, j] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const X = x + i,
              Y = y + j,
              v = (g[Y] || [])[X];
            if (v === undefined || v === 1 || (v === 2 && !k)) continue;
            const K2 = k || v === 3,
              c = a(X, Y) + K2;
            if (!gor.has(c)) {
              gor.add(c);
              q.push([X, Y, K2, n + 1]);
            }
          }
        }
        return 0;
      };
      const V = p => 'Vector2i(' + p[0] + ', ' + p[1] + ')',
        yaz = p => p.map(k => '(' + k.x + ', ' + k.y + ')').join(' ');
      const den = (T, g, s, t) => {
        const p = T.js(T.val('find_path_with_key(' + JSON.stringify(g) + ', ' + V(s) + ', ' + V(t) + ')')),
          en = ara(g, s, t);
        if (!Array.isArray(p)) return 'Bir liste dönmeliydi.';
        if (!en) return p.length ? 'Hedefe gidilemiyordu, boş liste dönmeliydi. Gelen: ' + yaz(p) : true;
        if (!p.length) return 'Yol vardı, boş liste döndü.';
        if (p.some(k => !k || k.x === undefined)) return 'Listede sadece Vector2i kareler olmalı.';
        if (p[0].x !== s[0] || p[0].y !== s[1]) return 'Yol start ile başlamıyor.';
        let k = false;
        for (let i = 0; i < p.length; i++) {
          const c = p[i],
            v = (g[c.y] || [])[c.x];
          if (i && Math.abs(c.x - p[i - 1].x) + Math.abs(c.y - p[i - 1].y) !== 1)
            return 'Yolda yan yana olmayan ya da iki kez yazılmış kareler var: ' + yaz(p.slice(i - 1, i + 1));
          if (v === undefined || v === 1) return 'Yol duvardan geçiyor: ' + yaz([c]);
          if (v === 2 && !k) return 'Anahtar alınmadan kapıdan geçildi: ' + yaz([c]);
          if (v === 3) k = true;
        }
        const l = p[p.length - 1];
        return l.x !== t[0] || l.y !== t[1]
          ? 'Yol target ile bitmiyor.'
          : p.length === en
            ? true
            : p.length + ' karelik yol geldi, ' + en + ' karelik bir yol var.';
      };
      const Y = (ad, g, s, t) => [ad, T => den(T, g, s, t)];
      return [
        Y(
          'Önce anahtar, sonra kapı',
          [
            [0, 0, 2, 0],
            [0, 1, 1, 1],
            [3, 0, 0, 0],
          ],
          [0, 0],
          [3, 0],
        ),
        Y('Aynı kareden dönülebiliyor', [[3, 0, 0, 2, 0]], [1, 0], [4, 0]),
        Y(
          'Anahtarsız yol daha kısaysa o',
          [
            [0, 0, 0],
            [0, 1, 1],
            [0, 0, 3],
          ],
          [0, 0],
          [2, 0],
        ),
        Y(
          'Anahtarla kestirme daha kısa',
          [
            [0, 3, 2, 0, 0],
            [0, 1, 1, 1, 0],
            [0, 1, 1, 1, 0],
            [0, 1, 1, 1, 0],
            [0, 0, 0, 0, 0],
          ],
          [0, 0],
          [3, 0],
        ),
        Y('Anahtar kapının arkasındaysa yol yok', [[0, 2, 3, 0]], [0, 0], [3, 0]),
        Y(
          'Anahtar yoksa kapı açılmaz',
          [
            [0, 2, 0],
            [1, 1, 1],
          ],
          [0, 0],
          [2, 0],
        ),
        Y(
          'Anahtar yoksa düz yol yine bulunuyor',
          [
            [0, 2, 0],
            [0, 0, 0],
          ],
          [0, 0],
          [2, 0],
        ),
        Y('Bir anahtar iki kapı', [[3, 0, 2, 0, 2, 0]], [1, 0], [5, 0]),
        Y('Oyuncu anahtarın üstünde başlıyor', [[3, 2, 0]], [0, 0], [2, 0]),
        Y(
          'Hedef anahtarın kendisi',
          [
            [0, 0, 3],
            [2, 1, 1],
          ],
          [0, 0],
          [2, 0],
        ),
        [
          'Rastgele haritalar',
          T => {
            let r = 5;
            const z = n => (r = (r * 48271) % 2147483647) % n;
            for (let i = 0; i < 25; i++) {
              const g = Array.from({ length: 5 }, () => Array.from({ length: 6 }, () => [0, 0, 0, 1, 2][z(5)]));
              g[0][0] = 0;
              g[4][5] = 0;
              g[z(3) + 1][z(6)] = 3;
              const c = den(T, g, [0, 0], [5, 4]);
              if (c !== true) return c + ' Harita: ' + JSON.stringify(g);
            }
            return true;
          },
        ],
        D('Kaç kare sürüyor', 'find_path_with_key([[3, 0, 0, 2, 0]], Vector2i(1, 0), Vector2i(4, 0)).size()', '6'),
      ];
    })(),
    oyun: 'Zelda zindanlarında küçük anahtarı bulup kilitli kapıya geri dönersin. Bölümü yapanlar her kapının anahtarına kapıdan geçmeden varılabildiğini böyle bir aramayla denetleyebilir.',
  });

  ZOR('astar', {
    ad: 'Hareket alanı',
    g: `Sıra tabanlı bir oyunda askere dokununca gidebileceği kareler maviye boyanır. [[reachable(grid, start, energy, friends)]] bu kareleri versin.

- Harita dersteki gibi: 0 duvar, öbür sayılar o kareye girmenin bedeli. Asker düz dört yöne yürür.
- Bir kareye giden **en ucuz** yolun bedeli [[energy]] kadarsa ya da daha azsa kare listede olsun. [[start]] için bedel ödenmez.
- [[friends]] arkadaşlarının durduğu kareler. Üstlerinden **geçilir**, bedeli normal ödenir. Ama üstlerinde **durulmaz**, o yüzden listede olmasınlar.
- [[start]] hep listede olsun, enerji 0 olsa bile. [[friends]] içinde [[start]] olmaz.
- Her kare listede bir kez olsun, sırası önemli değil.
- [[cheapest_path]] yine çalışsın.`,
    i: [
      '[[cheapest_path]] zaten karelerin bedelini bir sözlükte topluyor. Bu sefer tek bir hedef yok, hepsi lazım.',
      'Yeni bedel enerjiyi aşıyorsa o kareyi açık listeye hiç ekleme. Aşmıyorsa eskisi gibi devam et.',
      'Arkadaşın karesini aramadan çıkarırsan arkasındaki kareler ne olur? Onu hangi anda elemen gerekir?',
    ],
    z: `
extends Node
# grid[y][x]: 0 = duvar, diğer sayılar = o kareye girme maliyeti
const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func neighbors(grid: Array, h: Vector2i) -> Array:
	var result = []
	for direction in DIRECTIONS:
		var k = h + direction
		if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] != 0:
			result.append(k)
	return result

func cheapest_path(grid: Array, start: Vector2i, target: Vector2i) -> Array:
	var cost = {start: 0}
	var came_from = {start: null}
	var open_list = [start]
	while not open_list.is_empty():
		var best = 0
		for i in open_list.size():
			if cost[open_list[i]] < cost[open_list[best]]:
				best = i
		var h = open_list.pop_at(best)
		if h == target:
			break
		for k in neighbors(grid, h):
			var new_cost = cost[h] + grid[k.y][k.x]
			if not cost.has(k) or new_cost < cost[k]:
				cost[k] = new_cost
				came_from[k] = h
				if not k in open_list:
					open_list.append(k)
	if not came_from.has(target):
		return []
	var path = []
	var step = target
	while step != null:
		path.append(step)
		step = came_from[step]
	path.reverse()
	return path

func walk_costs(grid: Array, start: Vector2i, energy: int) -> Dictionary:
	var cost = {start: 0}
	var open_list = [start]
	while not open_list.is_empty():
		var h = open_list.pop_front()
		for k in neighbors(grid, h):
			var new_cost = cost[h] + grid[k.y][k.x]
			if new_cost > energy:
				continue
			if not cost.has(k) or new_cost < cost[k]:
				cost[k] = new_cost
				open_list.append(k)
	return cost

func reachable(grid: Array, start: Vector2i, energy: int, friends: Array) -> Array:
	var result = []
	for h in walk_costs(grid, start, energy):
		if not h in friends:
			result.append(h)
	return result`,
    t: (() => {
      const S = (ad, ex, eq) => [ad, { ex, eq, unordered: true }],
        v = a => '[' + a.map(([x, y]) => 'Vector2i(' + x + ', ' + y + ')').join(', ') + ']';
      return [
        S(
          'Çimende iki adım',
          'reachable([[1,1,1,1]], Vector2i(0, 0), 2, [])',
          v([
            [0, 0],
            [1, 0],
            [2, 0],
          ]),
        ),
        S(
          'Çamura enerji yetmiyor',
          'reachable([[1,5,1],[1,1,1]], Vector2i(0, 0), 4, [])',
          v([
            [0, 0],
            [0, 1],
            [1, 1],
            [2, 1],
            [2, 0],
          ]),
        ),
        S(
          'Enerji tam yetince kare listede',
          'reachable([[1,5,1]], Vector2i(0, 0), 5, [])',
          v([
            [0, 0],
            [1, 0],
          ]),
        ),
        S(
          'Uzun ama ucuz yol da sayılıyor',
          'reachable([[1,5,5,1],[1,0,0,1],[1,1,1,1]], Vector2i(0, 0), 7, [])',
          v([
            [0, 0],
            [1, 0],
            [3, 0],
            [0, 1],
            [3, 1],
            [0, 2],
            [1, 2],
            [2, 2],
            [3, 2],
          ]),
        ),
        S(
          'Arkadaşın üstünden geçiliyor, üstünde durulmuyor',
          'reachable([[1,1,1,1]], Vector2i(0, 0), 3, [Vector2i(1, 0)])',
          v([
            [0, 0],
            [2, 0],
            [3, 0],
          ]),
        ),
        S(
          'Arkadaş çamurdaysa bedeli ödeniyor',
          'reachable([[1,5,1,1]], Vector2i(0, 0), 6, [Vector2i(1, 0)])',
          v([
            [0, 0],
            [2, 0],
          ]),
        ),
        S('Duvar geçirmiyor', 'reachable([[1,0,1]], Vector2i(0, 0), 9, [])', v([[0, 0]])),
        S('Enerji 0 iken sadece start', 'reachable([[1,1],[1,1]], Vector2i(1, 1), 0, [])', v([[1, 1]])),
        [
          'Rastgele haritalar',
          T => {
            let r = 11;
            const z = n => (r = (r * 48271) % 2147483647) % n;
            for (let i = 0; i < 15; i++) {
              const g = Array.from({ length: 6 }, () => Array.from({ length: 6 }, () => [1, 1, 2, 5, 0, 3][z(6)])),
                e = 3 + z(8),
                c = { '2,2': 0 },
                f = [
                  [1, 2],
                  [3, 3],
                ];
              g[2][2] = 1;
              for (let d = 1; d;) {
                d = 0;
                for (const h of Object.keys(c)) {
                  const [x, y] = h.split(',').map(Number);
                  for (const [X, Y] of [
                    [x + 1, y],
                    [x - 1, y],
                    [x, y + 1],
                    [x, y - 1],
                  ]) {
                    const b = (g[Y] || [])[X];
                    if (!b) continue;
                    const m = c[h] + b,
                      a = X + ',' + Y;
                    if (m <= e && !(c[a] <= m)) {
                      c[a] = m;
                      d = 1;
                    }
                  }
                }
              }
              const bek = Object.keys(c)
                  .filter(a => !f.some(p => p.join() === a))
                  .sort()
                  .join(' '),
                p = T.js(T.val('reachable(' + JSON.stringify(g) + ', Vector2i(2, 2), ' + e + ', ' + v(f) + ')'));
              if (!Array.isArray(p)) return 'Bir liste dönmeliydi.';
              const gel = p
                .map(k => k.x + ',' + k.y)
                .sort()
                .join(' ');
              if (gel !== bek)
                return (
                  'Enerji ' + e + ', harita ' + JSON.stringify(g) + '. Gelen kareler: ' + gel + '. Beklenen: ' + bek
                );
            }
            return true;
          },
        ],
      ];
    })(),
    oyun: "Fire Emblem ve Advance Wars'ta askeri seçince böyle bir alan görürsün. Orman ya da dağ karesine girmek daha çok hareket puanı ister.",
  });

  ZOR('zindan', {
    ad: 'Merdiven nereye?',
    g: `Zindanın hazır ama oyuncu nerede başlayacak, alt kata inen merdiven nerede olacak? Merdiven yanı başında çıkarsa oyuncu katı hiç gezmeden iner.

İki fonksiyon yaz:

- [[farthest_cell(map, start)]]: [[start]] karesinden **yürüyerek** en uzak boş kareyi versin. Dört yöne yürünür, duvardan geçilmez. Aynı uzaklıkta birkaç kare varsa herhangi biri olur. Hiçbir yere gidilemiyorsa [[start]] dönsün. Harita değişmesin.
- [[make_level(width, height, attempts)]]: [[{"map": ..., "start": ..., "exit": ...}]] sözlüğünü versin.

[[make_level]] kuralları:

- [[map]] haritası [[dungeon]] fonksiyonundan gelsin.
- [[start]] haritada boş bir kare olsun, [[exit]] de ona yürüyerek en uzak kare.
- İkisinin arası **en az 25 adım** olsun. Zindan bunun için küçük kaldıysa baştan yeni bir zindan üret. Testlerdeki boyutlarda 25 adımlık zindan er geç çıkar.`,
    i: [
      'En uzak kareyi bulmak için en kısa yol dersindeki arama yeter: start karesinden dört yana yayılan BFS.',
      'BFS kareleri yakından uzağa gezer. En son gezdiğin kare neyi söyler? 25 adım için kaç adımda vardığını da yazman gerek.',
      'Rastgele üretilen bir şey kuralı tutmayınca onu yamamak yerine baştan üretebilirsin. Hangi döngü "olana kadar" döner?',
    ],
    z: `
extends Node

const MAX_ROOMS = 12

func empty_map(width: int, height: int) -> Array:
	var map = []
	for y in height:
		var row = []
		for x in width:
			row.append(1)
		map.append(row)
	return map

# room = [x, y, width, height]
func carve_room(map: Array, room: Array):
	for y in range(room[1], room[1] + room[3]):
		for x in range(room[0], room[0] + room[2]):
			map[y][x] = 0

func overlaps(a: Array, b: Array) -> bool:
	return a[0] <= b[0] + b[2] and a[0] + a[2] >= b[0] and a[1] <= b[1] + b[3] and a[1] + a[3] >= b[1]

func corridor(map: Array, a: Vector2i, b: Vector2i):
	for x in range(min(a.x, b.x), max(a.x, b.x) + 1):
		map[a.y][x] = 0
	for y in range(min(a.y, b.y), max(a.y, b.y) + 1):
		map[y][b.x] = 0

func center(room: Array) -> Vector2i:
	return Vector2i(room[0] + room[2] / 2, room[1] + room[3] / 2)

func dungeon(width: int, height: int, attempts: int) -> Array:
	var map = empty_map(width, height)
	var rooms = []
	for i in attempts:
		if rooms.size() >= MAX_ROOMS:
			break
		var w = randi_range(4, 9)
		var h = randi_range(3, 6)
		var room = [randi_range(1, width - w - 1), randi_range(1, height - h - 1), w, h]
		var empty = true
		for o in rooms:
			if overlaps(room, o):
				empty = false
				break
		if not empty:
			continue
		carve_room(map, room)
		if rooms.size() > 0:
			corridor(map, center(rooms[-1]), center(room))
		rooms.append(room)
	return map

const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]
const FAR_ENOUGH = 25

func walk_distances(map: Array, start: Vector2i) -> Dictionary:
	var steps = {start: 0}
	var queue = [start]
	while not queue.is_empty():
		var h = queue.pop_front()
		for direction in DIRECTIONS:
			var k = h + direction
			if k.y < 0 or k.y >= map.size() or k.x < 0 or k.x >= map[0].size():
				continue
			if map[k.y][k.x] == 0 and not steps.has(k):
				steps[k] = steps[h] + 1
				queue.append(k)
	return steps

func farthest_cell(map: Array, start: Vector2i) -> Vector2i:
	return walk_distances(map, start).keys()[-1]

func first_open(map: Array) -> Vector2i:
	for y in map.size():
		for x in map[y].size():
			if map[y][x] == 0:
				return Vector2i(x, y)
	return Vector2i(-1, -1)

func make_level(width: int, height: int, attempts: int) -> Dictionary:
	while true:
		var map = dungeon(width, height, attempts)
		var start = first_open(map)
		var exit = farthest_cell(map, start)
		if walk_distances(map, start)[exit] >= FAR_ENOUGH:
			return {"map": map, "start": start, "exit": exit}
	return {}`,
    t: (() => {
      const uzak = (m, s) => {
        const d = { [s.x + ',' + s.y]: 0 },
          q = [[s.x, s.y]];
        while (q.length) {
          const [x, y] = q.shift();
          for (const [X, Y] of [
            [x + 1, y],
            [x - 1, y],
            [x, y + 1],
            [x, y - 1],
          ])
            if ((m[Y] || [])[X] === 0 && d[X + ',' + Y] === undefined) {
              d[X + ',' + Y] = d[x + ',' + y] + 1;
              q.push([X, Y]);
            }
        }
        return d;
      };
      const katlar = (T, w, h, a, n) => {
        const l = T.js(
          T.val('var l = []\nfor i in ' + n + ':\n\tl.append(make_level(' + w + ', ' + h + ', ' + a + '))\nreturn l'),
        );
        for (const r of l) {
          const c = kat(r, w, h);
          if (c !== true) return c;
        }
        return true;
      };
      const kat = (r, w, h) => {
        for (const k of ['map', 'start', 'exit'])
          if (!r || r[k] === undefined || r[k] === null) return 'Sözlükte "' + k + '" yok.';
        const { map: m, start: s, exit: e } = r;
        if (!Array.isArray(m) || m.length !== h || m[0].length !== w) return 'Harita ' + w + ' x ' + h + ' olmalıydı.';
        if ((m[s.y] || [])[s.x] !== 0) return 'start boş bir karede değil: (' + s.x + ', ' + s.y + ').';
        const d = uzak(m, s),
          en = Math.max(...Object.values(d)),
          n = d[e.x + ',' + e.y];
        return n === undefined
          ? 'exit karesine yürünemiyor.'
          : n !== en
            ? 'exit ' + n + ' adım uzakta, ' + en + ' adımlık bir kare vardı.'
            : n < 25
              ? 'start ile exit arası sadece ' + n + ' adım.'
              : true;
      };
      return [
        D('Koridorun öbür ucu', 'farthest_cell([[0,0,0,0,0]], Vector2i(1, 0))', 'Vector2i(4, 0)'),
        D(
          'Yakın görünen ama yolu uzun kare',
          'farthest_cell([[0,1,0],[0,1,0],[0,0,0]], Vector2i(0, 0))',
          'Vector2i(2, 0)',
        ),
        D('Gidilemeyen kare sayılmıyor', 'farthest_cell([[0,0,1,0],[1,1,1,0]], Vector2i(0, 0))', 'Vector2i(1, 0)'),
        D('Tek kare kaldıysa start', 'farthest_cell([[1,1],[1,0]], Vector2i(1, 1))', 'Vector2i(1, 1)'),
        D(
          'Harita değişmiyor',
          'var m = [[0,0,1],[1,0,0]]\nfarthest_cell(m, Vector2i(0, 0))\nreturn m',
          '[[0,0,1],[1,0,0]]',
        ),
        ['Büyük zindanda merdiven en uzakta', T => katlar(T, 40, 24, 60, 3)],
        ['Küçük zindanda da en az 25 adım', T => katlar(T, 24, 16, 6, 8)],
      ];
    })(),
    oyun: 'Spelunky ve Rogue gibi oyunlarda her kat yeniden üretilir. Üreten kod haritayı oyuncuya vermeden önce giriş ile çıkışa bakar, kötü çıkanı atar.',
  });

  /* ================= OYUN SİSTEMLERİ ================= */

  ZOR('koni', {
    ad: 'Sütunun arkası',
    g: `Oyuncu bir sütunun arkasına saklandı ama muhafız onu yine de gördü. Sütunlar görüşü kapatsın.

[[can_see]] ve [[seen_items]] fonksiyonlarına en sona bir parametre ekle: [[pillars]]. Her sütun yuvarlak: [[{"center": Vector2(50, 0), "radius": 10.0}]].

- Muhafızdan hedefe çizilen düz çizgi bir sütunun içinden geçiyorsa hedef görünmesin.
- Sütun muhafızın arkasında, hedefin ötesinde ya da yanda kalıyorsa hiçbir şey değişmesin.
- Çizgi sütunun merkezinden geçmese de içinden geçmesi yeter.
- [[seen_items]] de sütunun arkasındakileri listeye almasın.
- Eski çağrılar da çalışsın. Bunun için parametreye başlangıç değeri ver: [[pillars: Array = []]].

Çizginin sütunun kıyısına tam değdiği durum test edilmiyor. Muhafız ve hedef sütunun içinde durmaz.`,
    i: [
      'Soru şu: çizginin sütun merkezine en yakın noktası merkeze ne kadar uzak? Yarıçaptan azsa çizgi içinden geçiyor.',
      'Nokta çarpımı bir şeyi daha söyler. Yön 1 uzunluğundaysa, muhafızdan sütuna giden okun o yönle nokta çarpımı sütunun kaç piksel **ileride** olduğudur.',
      'Bu sayı eksi çıkarsa sütun nerede? Hedefin uzaklığından büyük çıkarsa nerede? [[clamp(x, a, b)]] bir sayıyı iki sınırın arasında tutar.',
    ],
    z: `
extends Node

func can_see(position: Vector2, facing: Vector2, target: Vector2, reach: float, angle: float, pillars: Array = []) -> bool:
	if position.distance_to(target) > reach:
		return false
	if is_blocked(position, target, pillars):
		return false
	var direction := position.direction_to(target)
	return facing.normalized().dot(direction) >= cos(deg_to_rad(angle / 2.0)) - 0.0001

func is_behind(attacker: Vector2, target: Vector2, target_facing: Vector2) -> bool:
	return target_facing.dot(target.direction_to(attacker)) < 0.0

func seen_items(position: Vector2, facing: Vector2, targets: Array, reach: float, angle: float, pillars: Array = []) -> Array:
	var s = targets.filter(func(h): return can_see(position, facing, h, reach, angle, pillars))
	s.sort_custom(func(a, b): return position.distance_squared_to(a) < position.distance_squared_to(b))
	return s

func is_blocked(position: Vector2, target: Vector2, pillars: Array) -> bool:
	var direction = position.direction_to(target)
	var length = position.distance_to(target)
	for p in pillars:
		var ahead = (p["center"] - position).dot(direction)
		var nearest = position + direction * clamp(ahead, 0.0, length)
		if nearest.distance_to(p["center"]) < p["radius"]:
			return true
	return false`,
    t: (() => {
      const G = (hx, hy, s) =>
        'can_see(Vector2(0, 0), Vector2(1, 0), Vector2(' +
        hx +
        ', ' +
        hy +
        '), 200.0, 120.0, [' +
        s.map(([x, y, r]) => '{"center": Vector2(' + x + ', ' + y + '), "radius": ' + r + '.0}').join(', ') +
        '])';
      return [
        D('Aradaki sütun gizliyor', G(100, 0, [[50, 0, 10]]), 'false'),
        D('Kenarından kesen sütun da gizliyor', G(100, 0, [[50, 7, 10]]), 'false'),
        D('Yandaki sütun gizlemiyor', G(100, 0, [[50, 20, 10]]), 'true'),
        D('Hedefin ötesindeki sütun gizlemiyor', G(100, 0, [[130, 0, 10]]), 'true'),
        D('Muhafızın arkasındaki sütun gizlemiyor', G(100, 0, [[-30, 0, 10]]), 'true'),
        D(
          'Çapraz çizgide de çalışıyor',
          '[' + G(80, 60, [[40, 30, 8]]) + ', ' + G(80, 60, [[40, 0, 8]]) + ']',
          '[false, true]',
        ),
        D(
          'İkinci sütun gizliyor',
          G(100, 0, [
            [50, 60, 10],
            [70, -4, 10],
          ]),
          'false',
        ),
        D('Sütun yoksa eskisi gibi', G(100, 0, []), 'true'),
        D('Sütun olsa da arkadaki görünmüyor', G(-100, 0, [[50, 60, 10]]), 'false'),
        D(
          'seen_items sütunun arkasını atlıyor',
          'seen_items(Vector2(0, 0), Vector2(1, 0), [Vector2(150, 0), Vector2(90, 40), Vector2(40, 0)], 200.0, 120.0, [{"center": Vector2(100, 0), "radius": 12.0}])',
          '[Vector2(40, 0), Vector2(90, 40)]',
        ),
      ];
    })(),
    oyun: "Metal Gear Solid gibi gizlilik oyunlarında duvarın arkasına geçince muhafızın görüşü kesilir. Godot'da bunu çoğu zaman RayCast2D ile yaparsın, o da aynı soruyu sorar.",
  });

  ZOR('ganimet', {
    ad: 'Boss sandığı',
    g: `Boss ölünce açılan sandık birkaç eşya birden veriyor. Oyuncular aynı sandıktan iki kılıç çıkınca kızıyor, o yüzden hepsi farklı olsun.

[[pick_many(table, rolls)]] çıkan eşyaların adlarını sırayla bir listede versin.

- [[rolls]] içindeki her sayı bir çekiliş. Sayılar 0 ile 1 arası: 0.5 demek, o an tabloda **kalan** eşyaların toplam ağırlığının yarısı demek.
- Çekilişin sonucu [[pick]] ile aynı kurallara uysun.
- Çıkan eşya sonraki çekilişlere katılmasın. Kalanların şansı kendi ağırlıklarına göre paylaşılsın.
- Eşya biterse dur, kalan çekilişler boşa gitsin.
- Verilen [[table]] değişmesin, sandık yarın yine açılacak.
- Tabloda her ad bir kez geçer.

Örnek: tabloda altın 70, iksir 25, kılıç 5 olsun. [[[0.0, 0.5, 0.5]]] sırayla altın, iksir ve kılıç verir. Altın çıkınca toplam 30 kalır, yarısı 15 eder ve iksire düşer.`,
    i: [
      '[[pick]] toplama kadar bir sayı istiyor, sana 0 ile 1 arası sayı geliyor. Aradaki çevirme için hangi fonksiyonun hazır?',
      'Her çekilişten sonra elinde bir eşya eksik yeni bir tablo olmalı. Bir sonraki toplamı da ondan hesapla.',
      'Tablodan silersen kimin tablosundan siliyorsun? Fonksiyonu iki kez çağırınca ikincisi de dolu sandıkla başlamalı.',
    ],
    z: `
extends Node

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

func pick_many(table: Array, rolls: Array) -> Array:
	var left = table.duplicate()
	var result = []
	for roll in rolls:
		if left.is_empty():
			break
		var found = pick(left, roll * total_weight(left))
		result.append(found)
		left = left.filter(func(e): return e["name"] != found)
	return result`,
    t: (() => {
      const S =
        'var t = [{"name": "gold", "weight": 70}, {"name": "potion", "weight": 25}, {"name": "sword", "weight": 5}]\n';
      return [
        D('Örnekteki sandık', S + 'return pick_many(t, [0.0, 0.5, 0.5])', '["gold", "potion", "sword"]'),
        D('Aynı eşya iki kez çıkmıyor', S + 'return pick_many(t, [0.1, 0.1])', '["gold", "potion"]'),
        D(
          'Şans kalan ağırlıklara göre',
          S + 'return [pick_many(t, [0.8, 0.9]), pick_many(t, [0.8, 0.95])]',
          '[["potion", "gold"], ["potion", "sword"]]',
        ),
        D('Tam 1.0 son eşyayı veriyor', S + 'return pick_many(t, [1.0, 1.0, 1.0])', '["sword", "potion", "gold"]'),
        D('Eşya bitince duruyor', S + 'return pick_many(t, [0.0, 0.0, 0.0, 0.0, 0.0])', '["gold", "potion", "sword"]'),
        D(
          'Tablo değişmiyor',
          S + 'pick_many(t, [0.0, 0.0])\nreturn [t.size(), total_weight(t), pick_many(t, [0.0])]',
          '[3, 100, ["gold"]]',
        ),
        D('Çekiliş yoksa boş liste', S + 'return pick_many(t, [])', '[]'),
      ];
    })(),
    oyun: 'Slay the Spire dövüşten sonra üç kart gösterir ve üçü birbirinden farklıdır. Çıkan kart o çekilişte bir daha aday olmaz.',
  });

  ZOR('komut', {
    ad: 'Tek fırça darbesi',
    g: `Oyuncu editörde fareyi basılı tutup on kare duvar çiziyor. Ctrl+Z'ye basınca sadece son kare siliniyor, on kez basması gerekiyor. Bir fırça darbesi tek seferde geri alınsın.

[[History]] sınıfına iki fonksiyon ekle:

- [[begin_stroke()]]: fareye basıldı, darbe başladı.
- [[end_stroke()]]: fare bırakıldı, darbe bitti.

Kurallar:

- Darbe sürerken [[run_command]] her hamleyi yine **hemen** yapsın, oyuncu çizdiğini görsün.
- Darbe bitince tek [[undo()]] o darbedeki bütün hamleleri geri alsın, tek [[redo()]] hepsini yeniden yapsın.
- Aynı kare bir darbede iki kez boyanabilir. Geri alınca kare darbeden önceki haline dönsün.
- Darbe dışındaki hamleler eskisi gibi tek tek geri alınsın.
- İçinde hiç hamle olmayan darbe sayılmasın: [[undo()]] onu görmesin, yinelenecek hamleler de silinmesin.
- Darbe sürerken [[undo()]] ve [[redo()]] çağrılmaz.`,
    i: [
      '[[History]] listesinde duran şeyden iki şey bekliyor: [[execute()]] ve [[revert()]]. Bir darbe de bu ikisini yapabilir mi?',
      'İçinde bir hamle listesi tutan yeni bir [[Command]] yaz. Darbe sürerken hamleler ona girsin, bitince tek parça olarak geçmişe eklensin.',
      'Su olan kareye önce duvar, sonra kapı çizildi. Hangisini önce geri alırsan su geri gelir?',
    ],
    z: `
extends Node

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

class Stroke extends Command:
	var commands: Array[Command] = []
	func execute() -> void:
		for k in commands:
			k.execute()
	func revert() -> void:
		for i in range(commands.size() - 1, -1, -1):
			commands[i].revert()

class History:
	var _undo_stack: Array[Command] = []
	var _redo_stack: Array[Command] = []
	var _stroke = null
	func begin_stroke() -> void:
		_stroke = Stroke.new()
	func end_stroke() -> void:
		if not _stroke.commands.is_empty():
			_undo_stack.append(_stroke)
		_stroke = null
	func run_command(k: Command) -> void:
		k.execute()
		_redo_stack.clear()
		if _stroke == null:
			_undo_stack.append(k)
		else:
			_stroke.commands.append(k)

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
		return true`,
    t: (() => {
      const B = 'var h = {}\nvar t = History.new()\n',
        K = (x, k) => 't.run_command(PlaceCommand.new(h, Vector2i(' + x + ', 0), "' + (k || 'wall') + '"))\n',
        C = (...a) => 't.begin_stroke()\n' + a.join('') + 't.end_stroke()\n';
      return [
        D('Darbe sürerken kareler hemen boyanıyor', B + 't.begin_stroke()\n' + K(0) + K(1) + 'return h.size()', '2'),
        D(
          'Tek undo bütün darbeyi geri alıyor',
          B + C(K(0), K(1), K(2)) + 'var r = t.undo()\nreturn [r, h]',
          '[true, {}]',
        ),
        D(
          'Tek redo bütün darbeyi geri getiriyor',
          B + C(K(0), K(1), K(2)) + 't.undo()\nvar r = t.redo()\nreturn [r, h.size()]',
          '[true, 3]',
        ),
        D(
          'Aynı kare iki kez boyanınca eski haline dönüyor',
          B + 'h[Vector2i(0, 0)] = "water"\n' + C(K(0), K(0, 'door')) + 't.undo()\nreturn h',
          '{Vector2i(0, 0): "water"}',
        ),
        D(
          'Yineleyince son boya üstte kalıyor',
          B + C(K(0), K(0, 'door')) + 't.undo()\nt.redo()\nvar a = h[Vector2i(0, 0)]\nt.undo()\nreturn [a, h]',
          '["door", {}]',
        ),
        D(
          'Tek hamleler ve darbeler karışık',
          B +
            K(0) +
            C(K(1), K(2)) +
            K(3) +
            'var r = [h.size()]\nfor i in 3:\n\tt.undo()\n\tr.append(h.size())\nr.append(t.undo())\nreturn r',
          '[4, 3, 1, 0, false]',
        ),
        D('Arka arkaya iki darbe ayrı ayrı', B + C(K(0), K(1)) + C(K(2)) + 't.undo()\nreturn h.size()', '2'),
        D(
          'Boş darbeyi undo görmüyor',
          B + K(0) + C() + 'var r = t.undo()\nreturn [r, h.size(), t.undo()]',
          '[true, 0, false]',
        ),
        D(
          'Boş darbe yinelenecekleri silmiyor',
          B + K(0) + 't.undo()\n' + C() + 'return [t.redo(), h.size()]',
          '[true, 1]',
        ),
        D(
          'Dolu darbe yinelenecekleri siliyor',
          B + K(0) + 't.undo()\n' + C(K(1)) + 'return [t.redo(), h.size()]',
          '[false, 1]',
        ),
      ];
    })(),
    oyun: "Godot'nun kendi editöründe TileMap'e fareyle çizdiğin uzun bir çizgi tek Ctrl+Z ile gider. Çizim programları da böyle çalışır.",
  });

  ZOR('kayit', {
    ad: 'Yedek kayıt',
    g: `Oyun kayıt yazarken elektrik gitti, dosya yarım kaldı. Oyuncu on saatlik kaydını kaybetti. Bunun için bir yedek tut.

Yedeğin yolu kayıt yolunun sonuna [[".bak"]] eklenmiş hali: [[save.json]] için [[save.json.bak]].

[[save(path)]]:

- Yeni kaydı yazmadan önce orada duran kaydı yedeğe kopyalasın.
- Duran kayıt bozuksa yedeğe **dokunmasın**. Yoksa bozuk dosya sağlam yedeğin üstüne yazılır.
- Kayıtta oyuncunun şu anki altını, yeri ve eşyaları olsun, önceki dosyadakiler karışmasın.

[[load_game(path)]]:

- Kayıt sağlamsa onu açsın.
- Kayıt yoksa ya da bozuksa yedeği açsın ve [[true]] versin.
- İkisi de açılmıyorsa [[false]] versin, oyuncunun elindekiler değişmesin.

Bozuk demek, dersteki gibi, metinden sözlük çıkmıyor demek.`,
    i: [
      '[[from_text]] zaten metnin bozuk olup olmadığını söylüyor. [[load_game]] bunu iki dosya için sırayla sorabilir.',
      'Kaydetmeden önce eski dosyanın sağlam olup olmadığına bakman gerek. Bunu [[from_text]] ile yaparsan oyuncunun altınına ne olur?',
      'Dosya okumayı kısa bir fonksiyona ayır, dosya yoksa boş yazı versin. Boş yazıdan sözlük çıkar mı?',
    ],
    z: `
extends Node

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

func read_file(path: String) -> String:
	if not FileAccess.file_exists(path):
		return ""
	return FileAccess.open(path, FileAccess.READ).get_as_text()

func write_file(path: String, text: String) -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()

func save(path: String) -> void:
	var old = read_file(path)
	if JSON.parse_string(old) is Dictionary:
		write_file(path + ".bak", old)
	write_file(path, to_text())
func load_game(path: String) -> bool:
	if from_text(read_file(path)):
		return true
	return from_text(read_file(path + ".bak"))`,
    t: (() => {
      const Y = (p, m) =>
          'var w' +
          Y.n +
          ' = FileAccess.open("' +
          p +
          '", FileAccess.WRITE)\nw' +
          Y.n +
          '.store_string("' +
          m +
          '")\nw' +
          Y.n++ +
          '.close()\n',
        BOZ = '{\\"gold\\": 1';
      Y.n = 0;
      const K = (n, p) => 'gold = ' + n + '\nsave("' + p + '")\n';
      return [
        D(
          'Kayıt bozulunca yedek açılıyor',
          K(10, 'user://zk1.json') +
            K(20, 'user://zk1.json') +
            Y('user://zk1.json', BOZ) +
            'gold = 0\nvar r = load_game("user://zk1.json")\nreturn [r, gold]',
          '[true, 10]',
        ),
        D(
          'Kayıt sağlamsa yedek karışmıyor',
          K(10, 'user://zk2.json') +
            K(20, 'user://zk2.json') +
            'gold = 0\nvar r = load_game("user://zk2.json")\nreturn [r, gold]',
          '[true, 20]',
        ),
        D(
          'Kayıt dosyası hiç yoksa yedek açılıyor',
          Y('user://zk3.json.bak', '{\\"version\\": 2, \\"gold\\": 7}') +
            'var r = load_game("user://zk3.json")\nreturn [r, gold]',
          '[true, 7]',
        ),
        D(
          'Yedekte bir önceki kayıt duruyor',
          K(10, 'user://zk4.json') +
            K(20, 'user://zk4.json') +
            K(30, 'user://zk4.json') +
            'return JSON.parse_string(FileAccess.open("user://zk4.json.bak", FileAccess.READ).get_as_text())["gold"]',
          '20.0',
        ),
        D(
          'Bozuk kayıt sağlam yedeği silmiyor',
          K(10, 'user://zk5.json') +
            K(20, 'user://zk5.json') +
            Y('user://zk5.json', BOZ) +
            K(30, 'user://zk5.json') +
            'return JSON.parse_string(FileAccess.open("user://zk5.json.bak", FileAccess.READ).get_as_text())["gold"]',
          '10.0',
        ),
        D(
          'Kaydederken oyuncunun elindekiler değişmiyor',
          K(10, 'user://zk6.json') +
            'gold = 25\nposition = Vector2(3, 4)\nitems = ["key"]\nsave("user://zk6.json")\nvar a = [gold, position, items]\ngold = 0\nload_game("user://zk6.json")\nreturn [a, gold]',
          '[[25, Vector2(3, 4), ["key"]], 25]',
        ),
        D(
          'İkisi de bozuksa false, altın yerinde',
          Y('user://zk7.json', BOZ) +
            Y('user://zk7.json.bak', '[1, 2]') +
            'gold = 9\nvar r = load_game("user://zk7.json")\nreturn [r, gold]',
          '[false, 9]',
        ),
        D(
          'Eski sürüm kayıt da yedekleniyor',
          Y('user://zk8.json', '{\\"coins\\": 40}') +
            K(50, 'user://zk8.json') +
            Y('user://zk8.json', '') +
            'var r = load_game("user://zk8.json")\nreturn [r, gold]',
          '[true, 40]',
        ),
      ];
    })(),
    oyun: 'Stardew Valley her kaydın yanında bir önceki günün kaydını da saklar. Son kayıt bozulursa oyuncu en fazla bir gün kaybeder.',
  });

  ZOR('canta', {
    ad: 'Yerdeki yığın',
    g: `Sandık patladı, yere yığınla eşya saçıldı. Oyuncu tek tek toplamak istemiyor. İki fonksiyon yaz.

[[room_for(item)]]: çantaya bu eşyadan **kaç tane daha** sığacağını versin.

- Yarım kalmış gözdeki yer de sayılsın, boş gözler de.
- Çanta değişmesin. Bu sayı ekranda her karede yazacak.

[[pick_up(pile)]]: yerdeki yığından sığanı çantaya alsın.

- [[pile]] bir sözlük: [[{"potion": 7, "gem": 3}]]. Eşyalar sözlükteki sırayla alınsın.
- Her eşyadan sığdığı kadar al. Hepsi sığmadıysa kalanı yığında kalsın. Biri sığmadı diye durma, sonraki eşyayı da dene.
- Bir eşyanın hepsi alındıysa adı yığından silinsin.
- Toplam kaç tane aldığını ver.

Yığındaki sayılar en az 1. Önceki fonksiyonlar eskisi gibi çalışsın.`,
    i: [
      '7 iksir iki göz kaplıyor. İkinci gözde kaç kişilik yer kaldı? Bunu [[count(item)]] ve [[STACK]] ile bulabilirsin.',
      '[[room_for]] iki parçadan oluşuyor: açık gözde kalan yer ve boş gözler. 5 iksir varken açık gözde yer kalmış mı?',
      'Bir sözlükte dolaşırken içinden eleman silmek hata verir. [[pile.keys()]] adların ayrı bir listesini verir, onda dolaşabilirsin.',
    ],
    z: `
extends Node

const SLOTS = 4
const STACK = 5

var bag = {}

func count(item):
	return bag.get(item, 0)

func used():
	var total = 0
	for item in bag:
		total += int(ceil(float(bag[item]) / STACK))
	return total

func add(item):
	bag[item] = count(item) + 1
	if used() > SLOTS:
		bag[item] -= 1
		return false
	return true

func remove(item):
	if count(item) == 0:
		return false
	bag[item] -= 1
	return true

func room_for(item):
	var stacks = int(ceil(float(count(item)) / STACK))
	var in_open_stack = stacks * STACK - count(item)
	return in_open_stack + (SLOTS - used()) * STACK

func pick_up(pile):
	var total = 0
	for item in pile.keys():
		var amount = min(room_for(item), pile[item])
		for i in amount:
			add(item)
		total += amount
		pile[item] -= amount
		if pile[item] == 0:
			pile.erase(item)
	return total`,
    t: (() => {
      const E = (e, n) => 'for i in ' + n + ':\n\tadd("' + e + '")\n',
        DOLU = E('sword', 5) + E('key', 5) + E('gem', 5);
      return [
        D('Boş çantaya 20 iksir sığar', 'room_for("potion")', '20'),
        D(
          'Yarım gözdeki yer de sayılıyor',
          E('potion', 7) + 'return [room_for("potion"), room_for("gem")]',
          '[13, 10]',
        ),
        D('Tam dolu gözde yer yok', E('potion', 5) + 'return room_for("potion")', '15'),
        D(
          'Göz bitince sadece yarım göz kalıyor',
          DOLU + E('potion', 2) + 'return [room_for("potion"), room_for("gem"), room_for("hammer")]',
          '[3, 0, 0]',
        ),
        D(
          'room_for çantayı değiştirmiyor',
          E('potion', 7) + 'room_for("potion")\nroom_for("gem")\nreturn [count("potion"), count("gem"), used()]',
          '[7, 0, 2]',
        ),
        D(
          'Hepsi sığınca yığın boşalıyor',
          'var p = {"potion": 7, "gem": 3}\nvar n = pick_up(p)\nreturn [n, p, count("potion"), count("gem")]',
          '[10, {}, 7, 3]',
        ),
        D(
          'Sığmayan yerde kalıyor',
          DOLU + 'var p = {"potion": 8}\nvar n = pick_up(p)\nreturn [n, p, count("potion"), used()]',
          '[5, {"potion": 3}, 5, 4]',
        ),
        D(
          'Biri sığmasa da sonraki deneniyor',
          DOLU +
            E('potion', 2) +
            'var p = {"hammer": 2, "potion": 1}\nvar n = pick_up(p)\nreturn [n, p, count("potion")]',
          '[1, {"hammer": 2}, 3]',
        ),
        D(
          'Sıradaki ilk eşya son gözü alıyor',
          DOLU + 'var p = {"hammer": 1, "potion": 4}\nreturn [pick_up(p), p]',
          '[1, {"potion": 4}]',
        ),
        D('Yerde bir şey yoksa 0', 'pick_up({})', '0'),
        [
          'Rastgele yığınlar',
          T => {
            let r = 3;
            const z = n => (r = (r * 48271) % 2147483647) % n,
              C = root.CANTA,
              ad = Object.keys(C.FIYAT);
            for (let i = 0; i < 25; i++) {
              const m = C.model(4, 5),
                kod = [];
              for (let j = 0; j < z(16); j++) {
                const e = ad[z(6)];
                m.add(e);
                kod.push('add("' + e + '")');
              }
              const p = {};
              for (const e of ad) if (z(2)) p[e] = 1 + z(9);
              const ilk = JSON.stringify(p);
              let al = 0;
              for (const e in p) {
                while (p[e] && m.add(e)) {
                  p[e]--;
                  al++;
                }
                if (!p[e]) delete p[e];
              }
              const v = T.js(
                  T.val(
                    kod.join('\n') +
                      '\nvar p = ' +
                      ilk +
                      '\nvar n = pick_up(p)\nreturn [n, p, ' +
                      ad.map(e => 'count("' + e + '")').join(', ') +
                      ']',
                  ),
                ),
                gel = JSON.stringify([v[0], Object.entries(v[1]).sort(), v.slice(2)]),
                bek = JSON.stringify([al, Object.entries(p).sort(), ad.map(e => m.n(e))]);
              if (gel !== bek)
                return (
                  'Çantaya sırayla ' +
                  (kod.join(', ') || 'hiçbir şey') +
                  ', sonra pick_up(' +
                  ilk +
                  '). ' +
                  al +
                  ' tane alınıp yerde ' +
                  JSON.stringify(p) +
                  ' kalmalıydı. Alınan ' +
                  JSON.stringify(v[0]) +
                  ', kalan ' +
                  JSON.stringify(v[1]) +
                  '.'
                );
            }
            return true;
          },
        ],
      ];
    })(),
    oyun: "Minecraft'ta çantan doluyken bile yerdeki taşların bir kısmı girer, çünkü yarım kalmış bir taş gözün vardır. Kalanı yerde durur.",
  });

  ZOR('cantaistek', {
    ad: 'Görev teslimi',
    g: `Köylü senden üç iksirle bir elmas istiyor, karşılığında kılıç ve kalkan verecek. [[deliver(wanted, rewards)]] teslimi yapsın.

- İkisi de sözlük: [[{"potion": 3, "gem": 1}]] istenenler, [[{"sword": 1, "shield": 1}]] ödüller. Sayılar en az 1.
- İstenenlerin **hepsi** çantadan çıksın, ödüllerin **hepsi** çantaya girsin, [[true]] versin.
- İstenenlerden biri bile eksikse ya da ödüllerden biri bile sığmıyorsa hiçbir şey olmasın, [[false]] versin. Çanta eskisiyle tıpatıp aynı kalsın.
- Dolu çantada da çalışsın. İstenen eşyalar çıkınca açılan yer ödüllere kalır.
- Aynı eşya hem istenenlerde hem ödüllerde olabilir.
- İstenenler ya da ödüller boş olabilir.
- Sandık ve [[gold]] değişmesin.

[[wanted]] ve [[rewards]] sözlüklerini de değiştirme, köylü yarın aynı görevi yine verecek.`,
    i: [
      'Hiçbir şey almadan önce neyi baştan bilebilirsin? İstenenlerin tamam olup olmadığını.',
      'Ödüllerin sığıp sığmadığını denemeden bilmek zor. Denersen, olmayınca her şeyi geri koyabilmen gerek.',
      'İkinci ödül sığmadı. O ana kadar çantada neler değişti? Hepsini geri almanın bir yolu, çantanın önceki halini saklamak.',
    ],
    z: `
extends Node

const SLOTS = 4
const STACK = 5
const PRICES = {"potion": 5, "sword": 40, "gem": 25, "shield": 30}

var bag = {}
var chest = {}
var gold = 0

func count(item):
	return bag.get(item, 0)

func used():
	var total = 0
	for item in bag:
		total += int(ceil(float(bag[item]) / STACK))
	return total

func add(item):
	bag[item] = count(item) + 1
	if used() > SLOTS:
		bag[item] -= 1
		return false
	return true

func remove(item):
	if count(item) == 0:
		return false
	bag[item] -= 1
	return true

func chest_count(item):
	return chest.get(item, 0)

func store(item):
	var moved = count(item)
	chest[item] = chest_count(item) + moved
	bag[item] = 0
	return moved

func take(item):
	if chest_count(item) == 0:
		return false
	if not add(item):
		return false
	chest[item] -= 1
	return true

func sell(item):
	if not PRICES.has(item):
		return false
	if not remove(item):
		return false
	gold += PRICES[item]
	return true

func trade(give, get):
	if not remove(give):
		return false
	if not add(get):
		add(give)
		return false
	return true

func deliver(wanted, rewards):
	for item in wanted:
		if count(item) < wanted[item]:
			return false
	var before = bag.duplicate()
	for item in wanted:
		for i in wanted[item]:
			remove(item)
	for item in rewards:
		for i in rewards[item]:
			if not add(item):
				bag = before
				return false
	return true`,
    t: (() => {
      const E = (e, n) => 'for i in ' + n + ':\n\tadd("' + e + '")\n',
        S = 'return [r, count("potion"), count("gem"), count("sword"), count("shield"), count("key")]';
      return [
        D(
          'Görev teslim ediliyor',
          E('potion', 4) + E('gem', 1) + 'var r = deliver({"potion": 3, "gem": 1}, {"sword": 1, "shield": 1})\n' + S,
          '[true, 1, 0, 1, 1, 0]',
        ),
        D(
          'Biri eksikse hiçbir şey çıkmıyor',
          E('potion', 5) + 'var r = deliver({"potion": 3, "gem": 1}, {"sword": 1})\n' + S,
          '[false, 5, 0, 0, 0, 0]',
        ),
        D(
          'Sayı bir eksikse de olmuyor',
          E('potion', 2) + 'var r = deliver({"potion": 3}, {"sword": 1})\n' + S,
          '[false, 2, 0, 0, 0, 0]',
        ),
        D(
          'Dolu çantada açılan yer kullanılıyor',
          E('potion', 5) +
            E('gem', 5) +
            E('sword', 5) +
            E('key', 5) +
            'var r = deliver({"potion": 5}, {"shield": 2})\n' +
            S,
          '[true, 0, 5, 5, 2, 5]',
        ),
        D(
          'İkinci ödül sığmazsa hepsi geri dönüyor',
          E('potion', 5) +
            E('gem', 5) +
            E('sword', 5) +
            E('key', 1) +
            'var r = deliver({"potion": 5}, {"key": 2, "shield": 1, "hammer": 1})\nreturn [r, count("potion"), count("key"), count("shield"), count("hammer"), used()]',
          '[false, 5, 1, 0, 0, 4]',
        ),
        D(
          'Ödülün yarısı sığmıyorsa da geri dönüyor',
          E('potion', 5) +
            E('gem', 5) +
            E('sword', 5) +
            E('key', 4) +
            'var r = deliver({"potion": 1}, {"key": 3})\n' +
            S,
          '[false, 5, 5, 5, 0, 4]',
        ),
        D(
          'Aynı eşya iki tarafta',
          E('potion', 3) + 'var r = deliver({"potion": 3}, {"potion": 1, "gem": 2})\n' + S,
          '[true, 1, 2, 0, 0, 0]',
        ),
        D(
          'Karşılıksız hediye ve karşılıksız bağış',
          'var a = deliver({}, {"gem": 2})\nvar b = deliver({"gem": 1}, {})\nreturn [a, b, count("gem")]',
          '[true, true, 1]',
        ),
        D(
          'Sandık, altın ve sözlükler aynı kalıyor',
          E('potion', 4) +
            'store("potion")\n' +
            E('potion', 4) +
            'var w = {"potion": 2}\nvar o = {"gem": 1}\nvar r = [deliver(w, o), deliver(w, o), deliver(w, o)]\nreturn [r, chest_count("potion"), gold, w, o]',
          '[[true, true, false], 4, 0, {"potion": 2}, {"gem": 1}]',
        ),
        D(
          'Olmayan teslimden sonra çanta çalışmaya devam ediyor',
          E('potion', 1) +
            'deliver({"gem": 1}, {"sword": 1})\nvar a = add("gem")\nreturn [a, count("gem"), used(), remove("potion")]',
          '[true, 1, 2, true]',
        ),
      ];
    })(),
    oyun: 'Ödülün sığmayacağı baştan söylenmeyen oyunlarda eşyalar yere düşer ya da kaybolur. Birçok RPG bu yüzden "Çantanda yer aç" der ve görevi teslim almaz.',
  });

  ZOR('dalga', {
    ad: 'Boss bekliyor',
    g: `Oyuncu ikinci dalgayla uğraşırken tepesine bir de boss indi. Bazı dalgalar, önceki düşmanlar ölmeden başlamasın.

Böyle bir dalganın satırında [["wait": true]] yazar: [[{"kind": "boss", "amount": 1, "interval": 2.0, "wait": true}]]. Bir düşman ölünce oyun [[Manager]] üstünde [[enemy_died()]] çağırır.

- [["wait": true]] olan dalga, o ana kadar gelen düşmanların hepsi ölene kadar başlamasın.
- Beklerken geçen süre sayılmasın. Son düşman ölünce süre **sıfırdan** başlasın, ilk düşman [[interval]] saniye sonra gelsin.
- Uzun bir karede önceki dalga bittiyse artan süre de bekleyen dalgaya geçmesin.
- Dalga bir kez başladıktan sonra kendi düşmanları yaşasa da gelmeye devam etsin.
- Sahnede yaşayan düşman yoksa bekleme de yok. Listenin ilk dalgası da böyle.
- [["wait"]] yazmayan dalgalar ve [[finished]] eskisi gibi çalışsın.`,
    i: [
      'Kaç düşmanın yaşadığını bilmen gerekiyor. Bu sayı ne zaman artar, ne zaman azalır?',
      'Beklemek sadece dalganın ilk düşmanından önce olur. [[update]] içinde "şu an bekliyor muyum?" sorusunu iki yerde sorman gerekiyor.',
      'Döngünün ortasında dalga değişti ve sıradaki bekliyor. O ana kadar biriken süreye ne olmalı?',
    ],
    z: `
extends Node

class Manager:
	signal spawned(kind)
	signal finished
	var _waves: Array
	var _index := 0
	var _spawned_count := 0
	var _accumulated := 0.0
	var _alive := 0
	func _init(waves: Array):
		_waves = waves

	func enemy_died() -> void:
		_alive -= 1
	func is_waiting() -> bool:
		return _alive > 0 and _spawned_count == 0 and _waves[_index].get("wait", false)
	func update(delta: float) -> void:
		if _index >= _waves.size() or is_waiting():
			return
		_accumulated += delta
		while _accumulated >= _waves[_index]["interval"]:
			var d = _waves[_index]
			_accumulated -= d["interval"]
			_spawned_count += 1
			_alive += 1
			spawned.emit(d["kind"])
			if _spawned_count < d["amount"]:
				continue
			_index += 1
			_spawned_count = 0
			if _index == _waves.size():
				finished.emit()
				return
			if is_waiting():
				_accumulated = 0.0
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
		_free.append(n)`,
    t: (() => {
      const B = w =>
          'var g = []\nvar y = Manager.new([' +
          w +
          '])\ny.spawned.connect(func(t): g.append(t))\ny.finished.connect(func(): g.append("finished"))\n',
        G = (n, d) => 'for i in ' + n + ':\n\ty.update(' + (d || 0.5) + ')\n',
        BIR = '{"kind": "s", "amount": 2, "interval": 1.0}',
        BOSS = '{"kind": "boss", "amount": 1, "interval": 2.0, "wait": true}',
        OLU = 'y.enemy_died()\n';
      return [
        D('Düşmanlar yaşarken boss gelmiyor', B(BIR + ', ' + BOSS) + G(20) + 'return g', '["s", "s"]'),
        D('Biri ölünce yetmiyor', B(BIR + ', ' + BOSS) + G(8) + OLU + G(12) + 'return g', '["s", "s"]'),
        D(
          'Hepsi ölünce süre sıfırdan başlıyor',
          B(BIR + ', ' + BOSS) + G(20) + OLU + OLU + G(3) + 'var a = g.size()\n' + G(1) + 'return [a, g]',
          '[2, ["s", "s", "boss", "finished"]]',
        ),
        D(
          'Uzun karede artan süre geçmiyor',
          B(BIR + ', ' + BOSS) +
            'y.update(3.5)\n' +
            OLU +
            OLU +
            'y.update(1.5)\nvar a = g.size()\ny.update(0.5)\nreturn [a, g.size()]',
          '[2, 4]',
        ),
        D(
          'Düşmanlar dalga bitmeden ölürse bekleme yok',
          B('{"kind": "s", "amount": 1, "interval": 1.0}, ' + BIR + ', ' + BOSS) +
            'y.spawned.connect(func(_t): y.enemy_died())\n' +
            G(10) +
            'return g',
          '["s", "s", "s", "boss", "finished"]',
        ),
        D(
          'Başlayan dalga kendi düşmanını beklemiyor',
          B('{"kind": "s", "amount": 1, "interval": 1.0}, {"kind": "o", "amount": 3, "interval": 1.0, "wait": true}') +
            G(4) +
            OLU +
            G(6) +
            'return g',
          '["s", "o", "o", "o", "finished"]',
        ),
        D(
          'İlk dalga beklemeden başlıyor',
          B('{"kind": "boss", "amount": 1, "interval": 1.0, "wait": true}, ' + BIR) + G(6) + 'return g',
          '["boss", "s", "s", "finished"]',
        ),
        D(
          'wait yazmayan dalga ve wait: false beklemiyor',
          B(
            BIR +
              ', {"kind": "o", "amount": 1, "interval": 1.0, "wait": false}, {"kind": "k", "amount": 1, "interval": 1.0}',
          ) + 'y.update(4.0)\nreturn g',
          '["s", "s", "o", "k", "finished"]',
        ),
      ];
    })(),
    oyun: "Plants vs. Zombies'de zombilerin çoğunu erken yenersen sıradaki dalga daha çabuk gelir. Dalgayı sadece saate bağlamayan oyunlar, sahnede kaç düşman kaldığını da sayar.",
  });

  ZOR('teshis', {
    ad: 'Harita değişmiyor',
    g: `İlk oyunun haritası büyüdü, iki oda arası artık 8 saniye. Boş yürüyüş yine çok uzun. Bu sefer kolay yol kapalı: harita çizildi, [[WALK]] değişmeyecek.

Sebep ve ölçüm seçili geliyor. Oyunu öbür kurallarla düzelt.

- [[WALK]] 8 ve [[GAME]] 1 kalsın.
- Öbür kurallardan **en fazla üçünü** değiştir: [[WARNING]], [[SWORD]], [[BOW]], [[POTION]] ve [[enemies]].
- Boş yürüyüş sürenin en az %10'u, en çok %40'ı olsun.
- En çok kullanılan silahın payı %40 ile %75 arasında kalsın.
- Tuzağa yakalananlar %2 ile %55 arasında kalsın.
- Oyuncu başına alınan iksir 0,5 ile 3,4 arasında kalsın.
- Son iki odada, ilk iki odadakinin 1,3 ile 5,6 katı kadar düşman olsun.
- 100 oyuncudan **en az 70, en çok 95** kişi oyunu bitirsin.

Sahnedeki ölçüm düğmeleriyle beş sayının her birine bakabilirsin. Kaç kişinin bitirdiğini testler söyler.`,
    i: [
      'Yürüyüşün payı iki sayının oranı. Üstteki sayı sabit, o zaman hangisini büyütebilirsin?',
      'Oyuncu yürümediği zaman en çok ne yapıyor? O işin daha uzun sürmesini sağlayan kuralları bul.',
      'Oran düzelince kaç kişinin bitirdiğine bak. Üçüncü değişikliği oyuncunun daha uzun yaşaması için harca, küçük bir adım yeterli olabilir.',
    ],
    b: root.TESHIS.KOD(1, { ne: 'long_walk', ol: 'time', k: { WALK: 8 } }),
    z: `
extends Node

const GAME = 1
const CAUSE = "long_walk"
const MEASURE = "time"

# Oyunun kuralları
const WALK = 8.0  # iki oda arası kaç saniye yürünüyor
const WARNING = 0.8  # tuzak vurmadan kaç saniye önce parlıyor
const SWORD = 2  # kılıcın hasarı, uçan düşmana yarısı işler
const BOW = 1  # yayın hasarı, yerdeki düşmana yarısı işler
const POTION = 20  # bir iksir kaç altın

# kaçıncı odada kaç düşman var? room 1 ile 8 arası
func enemies(room):
	return 1 + room / 2`,
    eski: () => false,
    t: (() => {
      const H = root.TESHIS,
        BAS = H.kurallar(H.KOD(1, { k: { WALK: 8 } })),
        arasi = (m, a, b) => T => {
          const [, ad, yz] = H.OLCUM[m],
            v = H.olc(T.src)[m];
          return v >= a && v <= b
            ? true
            : ad + ': ' + yz(v) + '. ' + yz(a).replace(' kat', '') + ' ile ' + yz(b) + ' arasında olmalıydı.';
        };
      return [
        [
          'Harita aynı, en fazla üç kural değişti',
          T => {
            const g = H.no(T.src),
              { k, dus } = H.kurallar(T.src);
            if (g !== 1) return 'GAME ' + g + ' olmuş, 1 kalsın.';
            if (k.WALK !== 8) return 'WALK ' + String(k.WALK).replace('.', ',') + ' olmuş. Harita çizildi, 8 kalsın.';
            const d = Object.keys(k).filter(a => k[a] !== BAS.k[a]);
            if (dus.some((x, i) => x !== BAS.dus[i])) d.push('enemies');
            return d.length > 3
              ? d.length + ' kural değişmiş: ' + d.join(', ') + '. En fazla üç olmalıydı.'
              : d.length
                ? true
                : 'Kurallar hâlâ ilk halinde.';
          },
        ],
        ['Boş yürüyüş payı', arasi('time', 0.1, 0.4)],
        ['Silahların payı', arasi('weapons', 0.4, 0.75)],
        ['Tuzak', arasi('traps', 0.02, 0.55)],
        ['İksir', arasi('shop', 0.5, 3.4)],
        ['Son odalar daha kalabalık', arasi('rooms', 1.3, 5.6)],
        [
          '100 oyuncudan 70 ile 95 arası bitiriyor',
          T => {
            const v = H.olc(T.src).biten;
            return v >= 0.7 && v <= 0.95
              ? true
              : '100 oyuncudan ' +
                  sf(v * 100) +
                  ' tanesi bitirdi. ' +
                  (v < 0.7 ? 'En az 70 olmalıydı.' : 'En çok 95 olmalıydı, oyun fazla kolaylaştı.');
          },
        ],
      ];
    })(),
    oyun: 'Oyun geliştirirken harita ya da animasyon bitmiş olabilir ve değiştirmek pahalıya gelir. O zaman sorunu, değiştirmesi ucuz olan sayılarla çözmeye çalışırsın.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
