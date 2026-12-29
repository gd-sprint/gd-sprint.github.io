/* extra_quiz_basics.js — temel konular ve hareket/sistem konuları için ek sorular (biçim: curriculum.js içindeki EKSORU).
   c: çıktıyı tahmin et, h: hata avı, k: kısa kod. */
(function (root) {
  'use strict';
  const E = root.EKSORU;

  /* ---------- Temeller ---------- */

  E('merhaba', {
    c: [
      [
        `
extends Node

func _ready():
	print("Kapı açıldı")
	# print("Tuzak!")
	print("Altın: ", 4 * 5)`,
        ['Kapı açıldı\nAltın: 20', 'Kapı açıldı\nTuzak!\nAltın: 20', 'Kapı açıldı\nAltın: 4 * 5'],
        '[[#]] ile başlayan satır yorumdur, Godot onu atlar. Çarpma tırnağın dışında durduğu için hesaplanır.',
      ],
      [
        `
extends Node

func _ready():
	print("Dalga", 1)
	prints("Dalga", 2)`,
        ['Dalga1\nDalga 2', 'Dalga 1\nDalga 2', 'Dalga, 1\nDalga, 2'],
        '[[print]] değerleri boşluksuz yapıştırır. Sonunda s olan [[prints]] ise araya birer boşluk koyar.',
      ],
    ],
    h: [
      [
        `
extends Node

func ready():
	print("Oyun hazır")`,
        3,
        'func _ready():',
        'Oyun hazır',
        'Godot [[_ready]] adını arar, alt çizgisiyle birlikte. [[ready]] yazarsan hata çıkmaz ama fonksiyonu kimse çağırmaz.',
      ],
      [
        `
extends Node

func _ready():
	print("Kritik vuruş!")
	print("Hasar: ", "8 * 3")`,
        5,
        '\tprint("Hasar: ", 8 * 3)',
        'Kritik vuruş!\nHasar: 24',
        'Tırnak içindeki her şey düz yazıdır, Godot onu hesaplamaz. İşlemi tırnaktan çıkarınca 24 gelir.',
      ],
    ],
    k: [
      [
        'Oyuncu öldü ama ekranda hâlâ `Devam ediyor` yazıyor. Yazıyı `Oyun bitti` yap.',
        `
func _ready():
	print("Devam ediyor")`,
        `
func _ready():
	print("Oyun bitti")`,
        [{ out: ['Oyun bitti'], label: 'Oyun bitti yazıyor' }],
      ],
      [
        'Sandıkta 3 kese, her kesede 15 altın var. Çarpmayı koda yaptır, çıktı `Altın: 45` olsun.',
        `
func _ready():
	print("Altın: ", 3)`,
        `
func _ready():
	print("Altın: ", 3 * 15)`,
        [{ out: ['Altın: 45'], label: 'Altın: 45 yazıyor' }],
      ],
      [
        'Boss sahnesi karışmış. Satırları sırala: önce `Kapı kapandı`, sonra `Müzik başladı`, en son `Boss geldi`.',
        `
func _ready():
	print("Boss geldi")
	print("Kapı kapandı")
	print("Müzik başladı")`,
        `
func _ready():
	print("Kapı kapandı")
	print("Müzik başladı")
	print("Boss geldi")`,
        [{ out: ['Kapı kapandı', 'Müzik başladı', 'Boss geldi'], label: 'Sahne doğru sırada' }],
      ],
      [
        "Bölüm sonu ekranı: 3 dalgada 8'er slime kestin. İlk satır `Slime: 24`. Her slime 10 puan, üstüne 50 bonus var, ikinci satır `Puan: 290`. Hesabı koda bırak.",
        `
func _ready():
	pass`,
        `
func _ready():
	print("Slime: ", 3 * 8)
	print("Puan: ", 3 * 8 * 10 + 50)`,
        [{ out: ['Slime: 24', 'Puan: 290'], label: 'İki satır da doğru' }],
      ],
    ],
  });

  E('degisken', {
    c: [
      [
        `
extends Node

func _ready():
	var gold = 20
	var old = gold
	gold += 15
	print(old, " ", gold)`,
        ['20 35', '35 35', '20 15'],
        '[[old]], o anki değeri kopyalar ve orada kalır. [[gold]] sonradan artınca [[old]] bundan etkilenmez.',
      ],
      [
        `
extends Node

func power_up(power):
	power += 5

func _ready():
	var sword = 10
	power_up(sword)
	print(sword)`,
        ['10', '15', '5'],
        'Fonksiyona sayının kopyası gider. Kılıcın güçlenmesi için yeni değeri [[return]] ile döndürüp [[sword]] içine geri yazman gerekir.',
      ],
    ],
    h: [
      [
        `
extends Node

func remaining(health, damage):
	return health - damage

func _ready():
	print(remaining(30, 100))`,
        7,
        '\tprint(remaining(100, 30))',
        '70',
        'Fonksiyon önce canı, sonra hasarı bekliyor. Ters verince 30 canlı birine 100 vurmuş oldun ve -70 çıktı.',
      ],
      [
        `
extends Node

var gold = 10

func _ready():
	gold += 5
	gold = 20
	print(gold)`,
        7,
        '\tgold += 20',
        '35',
        'Sandıktan çıkan 20 altın üstüne eklenmeliydi. Tek [[=]] eski değeri siler ve kesedeki 15 altın uçar gider.',
      ],
    ],
    k: [
      [
        'Can iksiri 25 can versin. `drink_potion` şu an canı olduğu gibi döndürüyor, `return` satırını düzelt.',
        `
func drink_potion(health: int) -> int:
	return health`,
        `
func drink_potion(health: int) -> int:
	return health + 25`,
        [
          ['drink_potion(40)', '65'],
          ['drink_potion(0)', '25'],
        ],
      ],
      [
        'Dükkânda `amount` tane ok alıyorsun, tanesi `price` altın. `total_cost` toplam kaç altın ödeyeceğini döndürsün.',
        `
func total_cost(amount: int, price: int) -> int:
	return amount + price`,
        `
func total_cost(amount: int, price: int) -> int:
	return amount * price`,
        [
          ['total_cost(10, 3)', '30'],
          ['total_cost(1, 50)', '50'],
          ['total_cost(0, 8)', '0'],
        ],
      ],
      [
        '`add_score(n)` her çağrıldığında en üstteki `score` değişkeni `n` kadar artsın.',
        `
var score = 0

func add_score(n: int) -> void:
	pass`,
        `
var score = 0

func add_score(n: int) -> void:
	score += n`,
        [
          ['add_score(10)\nreturn score', '10', '10 puan ekle'],
          ['add_score(10)\nadd_score(5)\nreturn score', '15', 'Önce 10, sonra 5 puan ekle'],
        ],
      ],
      [
        'Zırh, gelen hasarı `armor` kadar azaltsın. Zırh ne kadar kalın olursa olsun vuruş en az 1 hasar versin.',
        `
func last_damage(power: int, armor: int) -> int:
	return power`,
        `
func last_damage(power: int, armor: int) -> int:
	return max(power - armor, 1)`,
        [
          ['last_damage(12, 5)', '7'],
          ['last_damage(4, 9)', '1'],
          ['last_damage(6, 6)', '1'],
        ],
      ],
    ],
  });

  E('intfloat', {
    c: [
      [
        `
extends Node

func _ready():
	var slot = 3
	slot = (slot + 1) % 4
	print(slot)`,
        ['0', '4', '1'],
        '4 slot var: 0, 1, 2, 3. Son slottan ilerleyince 4 % 4 = 0 olur ve silah seçimi başa döner.',
      ],
      [
        `
extends Node

func _ready():
	var damage = 9 * 0.5
	print(damage)
	print(int(damage))`,
        ['4.5\n4', '4.5\n5', '4\n4'],
        '0.5 float olduğu için sonuç da float çıkar. [[int()]] yuvarlamaz, virgülden sonrasını atar.',
      ],
    ],
    h: [
      [
        `
extends Node

func critical(damage):
	return damage * int(1.5)

func _ready():
	print(critical(20))`,
        4,
        '\treturn int(damage * 1.5)',
        '30',
        '[[int(1.5)]] 1 eder, yani kritik vuruş normal vuruşla aynı kalır. Önce çarp, tam sayıya en son çevir.',
      ],
      [
        `
extends Node

func _ready():
	var sec = 135
	var minutes = sec % 60
	var remaining = sec % 60
	print(minutes, " dk ", remaining, " sn")`,
        5,
        '\tvar minutes = sec / 60',
        '2 dk 15 sn',
        '[[/]] kaç tam dakika sığdığını, [[%]] geriye kaç saniye kaldığını verir. Sayaç yazarken ikisi de lazım olur.',
      ],
    ],
    k: [
      [
        'Kalkan kalkınca hasarın yarısı geçiyor. 7 hasar 3.5 olmalı ama kod 3.0 veriyor. Bölmeyi düzelt.',
        `
func block(damage: int) -> float:
	return damage / 2`,
        `
func block(damage: int) -> float:
	return damage / 2.0`,
        [
          ['block(7)', '3.5'],
          ['block(10)', '5.0'],
        ],
      ],
      [
        "Çantada her satırda 5 kutu var, kutular 0'dan sayılıyor. `column(i)`, `i` numaralı kutunun satırda kaçıncı olduğunu döndürsün. 5. kutu yeni satırın başı, yani 0.",
        `
func column(i: int) -> int:
	return i`,
        `
func column(i: int) -> int:
	return i % 5`,
        [
          ['column(3)', '3'],
          ['column(5)', '0'],
          ['column(12)', '2'],
        ],
      ],
      [
        'Bir şarjör 12 mermi alıyor. `magazine(bullet)` kaç şarjörü ağzına kadar doldurabileceğini döndürsün.',
        `
func magazine(bullet: int) -> int:
	return bullet`,
        `
func magazine(bullet: int) -> int:
	return bullet / 12`,
        [
          ['magazine(36)', '3'],
          ['magazine(30)', '2'],
          ['magazine(11)', '0'],
        ],
      ],
      [
        'Dükkânda indirim var. `discounted(price, percent)` yeni fiyatı döndürsün: 50 altınlık eşya yüzde 20 indirimle 40 altın. Şu anki kod hiç indirim yapmıyor.',
        `
func discounted(price: int, percent: int) -> int:
	return price - price * (percent / 100)`,
        `
func discounted(price: int, percent: int) -> int:
	return price - price * percent / 100`,
        [
          ['discounted(50, 20)', '40'],
          ['discounted(80, 25)', '60'],
          ['discounted(30, 0)', '30'],
        ],
      ],
    ],
  });

  E('kosul', {
    c: [
      [
        `
extends Node

func _ready():
	var energy = 80
	if energy > 50:
		print("koş")
	if energy > 20:
		print("yürü")
	else:
		print("dinlen")`,
        ['koş\nyürü', 'koş', 'koş\nyürü\ndinlen'],
        'İkinci satır [[elif]] olsaydı sadece "koş" yazardı. Ayrı [[if]] ayrı sorudur, ikisi de tuttu.',
      ],
      [
        `
extends Node

func _ready():
	var on_ground = false
	var wing = true
	if on_ground or wing:
		print("zıpladı")
	if on_ground and wing:
		print("uçtu")
	print("indi")`,
        ['zıpladı\nindi', 'zıpladı\nuçtu\nindi', 'indi'],
        '[[or]] için birinin doğru olması yeter, [[and]] ikisini birden ister. Son [[print]] bloğun dışında, o yüzden hep çalışır.',
      ],
    ],
    h: [
      [
        `
extends Node

func can_take(gold, price):
	return gold > price

func _ready():
	print(can_take(50, 50))
	print(can_take(20, 50))`,
        4,
        '\treturn gold >= price',
        'true\nfalse',
        'Cebindeki para tam fiyat kadarsa alabilmelisin. Sınırdaki değeri denemek böyle hataları hemen gösterir.',
      ],
      [
        `
extends Node

func horizontal(key):
	return key == "left" or "right"

func _ready():
	print(horizontal("up"))`,
        4,
        '\treturn key == "left" or key == "right"',
        'false',
        '[[or]] iki yanına ayrı ayrı bakar. Tek başına [[\"right\"]] boş olmayan bir metin, yani hep doğru sayılır. Karşılaştırmayı iki tarafa da yaz.',
      ],
    ],
    k: [
      [
        'Canı tam 0 olan düşman hâlâ ayakta. `is_dead`, can 0 iken de `true` döndürsün.',
        `
func is_dead(health: int) -> bool:
	return health < 0`,
        `
func is_dead(health: int) -> bool:
	return health <= 0`,
        [
          ['is_dead(0)', 'true'],
          ['is_dead(-5)', 'true'],
          ['is_dead(1)', 'false'],
        ],
      ],
      [
        'Oyuncu 10\'dan fazla öldüyse ona yardım et: `difficulty` o zaman `"kolay"`, yoksa `"normal"` döndürsün.',
        `
func difficulty(death: int) -> String:
	return "normal"`,
        `
func difficulty(death: int) -> String:
	if death > 10:
		return "kolay"
	return "normal"`,
        [
          ['difficulty(11)', '"kolay"'],
          ['difficulty(10)', '"normal"'],
          ['difficulty(0)', '"normal"'],
        ],
      ],
      [
        'Gizlilik oyunu: muhafız seni ışıktaysan ya da koşuyorsan fark eder. Ama görünmezlik iksiri içtiysen asla.',
        `
func is_noticeable(light, running, potion) -> bool:
	return light`,
        `
func is_noticeable(light, running, potion) -> bool:
	if potion:
		return false
	return light or running`,
        [
          ['is_noticeable(true, false, false)', 'true'],
          ['is_noticeable(false, true, false)', 'true'],
          ['is_noticeable(true, true, true)', 'false'],
          ['is_noticeable(false, false, false)', 'false'],
        ],
      ],
      [
        'Hayatta kalma oyunu: hava 0 derecenin altındaysa saniyede 5, 40 derecenin üstündeyse 3 hasar alırsın. Arada hasar 0.',
        `
func weather_damage(degrees: int) -> int:
	return 0`,
        `
func weather_damage(degrees: int) -> int:
	if degrees < 0:
		return 5
	elif degrees > 40:
		return 3
	return 0`,
        [
          ['weather_damage(-10)', '5'],
          ['weather_damage(45)', '3'],
          ['weather_damage(20)', '0'],
          ['weather_damage(0)', '0'],
          ['weather_damage(40)', '0'],
        ],
      ],
    ],
  });

  E('metin', {
    c: [
      [
        `
extends Node

func _ready():
	print("5" + "3")
	print(5 + 3)
	print(str(5) + "3")`,
        ['53\n8\n53', '8\n8\n8', '53\n8\n8'],
        'Metinlerde [[+]] yan yana yapıştırır, sayılarda toplar. [[str(5)]] artık metin olduğu için o da yapışır.',
      ],
      [
        `
extends Node

func _ready():
	print("%04d" % 85)
	print("%.1f sn" % 12.34)`,
        ['0085\n12.3 sn', '85\n12.34 sn', '8500\n12.3 sn', '0085\n12 sn'],
        '[[%04d]] sayıyı baştan sıfırla dört haneye tamamlar, atari skorları gibi. [[%.1f]] virgülden sonra tek hane bırakır.',
      ],
    ],
    h: [
      [
        `
extends Node

func _ready():
	var bullet = 6
	print("Mermi: %d/%d" % bullet)`,
        5,
        '\tprint("Mermi: %d/%d" % [bullet, 30])',
        'Mermi: 6/30',
        'İki tane [[%d]] iki değer ister. Birden fazla değeri köşeli parantez içinde sırayla verirsin, burada 30 unutulmuş.',
      ],
      [
        `
extends Node

func _ready():
	var speed = 4.5
	print("Hız: %d" % speed)`,
        5,
        '\tprint("Hız: %.1f" % speed)',
        'Hız: 4.5',
        '[[%d]] tamsayı içindir, küsuratı sessizce atar ve ekranda 4 görürsün. Ondalıklı sayılar için [[%.1f]] kullan.',
      ],
    ],
    k: [
      [
        'Köylü oyuncuyu adıyla karşılasın: `greeting("Ece")` → `"Selam, Ece!"`. Şu an herkese "ad" diyor.',
        `
func greeting(name: String) -> String:
	return "Selam, ad!"`,
        `
func greeting(name: String) -> String:
	return "Selam, " + name + "!"`,
        [
          ['greeting("Ece")', '"Selam, Ece!"'],
          ['greeting("Can")', '"Selam, Can!"'],
        ],
      ],
      [
        'Ganimet yazısı: `loot(340)` → `"+340 altın"`.',
        `
func loot(n: int) -> String:
	return "+ altın"`,
        `
func loot(n: int) -> String:
	return "+" + str(n) + " altın"`,
        [
          ['loot(340)', '"+340 altın"'],
          ['loot(5)', '"+5 altın"'],
        ],
      ],
      [
        'Kayıt dosyaları listede düzgün sıralansın diye numara hep üç hane olsun: `save_name(7)` → `"kayit_007"`.',
        `
func save_name(no: int) -> String:
	return "kayit_" + str(no)`,
        `
func save_name(no: int) -> String:
	return "kayit_%03d" % no`,
        [
          ['save_name(7)', '"kayit_007"'],
          ['save_name(42)', '"kayit_042"'],
          ['save_name(125)', '"kayit_125"'],
        ],
      ],
      [
        'Altyazıda konuşanın adı büyük harf: `subtitle("kral", "Kaç!")` → `"KRAL: Kaç!"`. Büyük harf için `who.to_upper()` işini görür.',
        `
func subtitle(who, promise) -> String:
	return who + promise`,
        `
func subtitle(who, promise) -> String:
	return "%s: %s" % [who.to_upper(), promise]`,
        [
          ['subtitle("kral", "Kaç!")', '"KRAL: Kaç!"'],
          ['subtitle("orc", "Hrr")', '"ORC: Hrr"'],
        ],
      ],
    ],
  });

  E('dongu', {
    c: [
      [
        `
extends Node

func _ready():
	var box = 0
	for row in range(3):
		for column in range(4):
			box += 1
	print(box)`,
        ['12', '7', '16', '4'],
        'Dıştaki döngünün her turunda içteki baştan sona 4 kez döner. 3 satır × 4 sütun, 12 kutu. Harita döşerken hep bu yapıyı kurarsın.',
      ],
      [
        `
extends Node

func _ready():
	for sec in range(0, 20, 5):
		print("Düşman: ", sec)`,
        [
          'Düşman: 0\nDüşman: 5\nDüşman: 10\nDüşman: 15',
          'Düşman: 0\nDüşman: 5\nDüşman: 10\nDüşman: 15\nDüşman: 20',
          'Düşman: 5\nDüşman: 10\nDüşman: 15\nDüşman: 20',
        ],
        "0'dan başlar, 5'er gider, 20'ye gelince durur. Bitiş sayısı listeye girmez.",
      ],
    ],
    h: [
      [
        `
extends Node

func total(strikes):
	var t = 0
	for v in strikes:
		t += v
		return t

func _ready():
	print(total([5, 8, 2]))`,
        7,
        '\treturn t',
        '15',
        '[[return]] döngünün içinde kalınca fonksiyon ilk turda biter ve sadece 5 döner. Bir tab geri çekince döngü sonuna kadar çalışır.',
      ],
      [
        `
extends Node

func _ready():
	var stars = 0
	# 5 bölüm, her birinde 3 yıldız
	for level in range(1, 5):
		stars += 3
	print(stars)`,
        6,
        '\tfor level in range(1, 6):',
        '15',
        '[[range(1, 5)]] 1, 2, 3, 4 verir, beşinci bölüm atlanır. Son sayı da girsin istiyorsan bitişi bir fazla yaz.',
      ],
    ],
    k: [
      [
        '`health_bar(n)` canın kadar `#` koysun: `health_bar(5)` → `"#####"`. Döngü şimdilik hep 3 kez dönüyor, onu düzelt.',
        `
func health_bar(n: int) -> String:
	var bar = ""
	for i in range(3):
		bar += "#"
	return bar`,
        `
func health_bar(n: int) -> String:
	var bar = ""
	for i in range(n):
		bar += "#"
	return bar`,
        [
          ['health_bar(5)', '"#####"'],
          ['health_bar(1)', '"#"'],
          ['health_bar(0)', '""'],
        ],
      ],
      [
        'Zehir ilk tur 1 hasar verir, sonra her tur ikiye katlanır (1, 2, 4, 8…). `poison(turn_count)` o turdaki hasarı döndürsün.',
        `
func poison(turn_count: int) -> int:
	var damage = 1
	return damage`,
        `
func poison(turn_count: int) -> int:
	var damage = 1
	for i in range(1, turn_count):
		damage *= 2
	return damage`,
        [
          ['poison(1)', '1'],
          ['poison(2)', '2'],
          ['poison(5)', '16'],
        ],
      ],
      [
        "`n` düşmanı yan yana diz: ilki x = 100'de, her sonraki 50 piksel sağda. `places(3)` → `[100, 150, 200]`.",
        `
func places(n: int) -> Array:
	var list = []
	return list`,
        `
func places(n: int) -> Array:
	var list = []
	for i in range(n):
		list.append(100 + i * 50)
	return list`,
        [
          ['places(3)', '[100, 150, 200]'],
          ['places(1)', '[100]'],
          ['places(0)', '[]'],
        ],
      ],
      [
        "Canı 20'nin altına düşen düşman korkup kaçıyor. `escaping(healths)` kaç düşmanın kaçtığını saysın.",
        `
func escaping(healths: Array) -> int:
	var n = 0
	return n`,
        `
func escaping(healths: Array) -> int:
	var n = 0
	for health in healths:
		if health < 20:
			n += 1
	return n`,
        [
          ['escaping([50, 10, 5])', '2'],
          ['escaping([20, 90])', '0'],
          ['escaping([19])', '1'],
        ],
      ],
    ],
  });

  E('while', {
    c: [
      [
        `
extends Node

func _ready():
	var floor_no = 0
	while floor_no < 10:
		floor_no += 1
		if floor_no == 4:
			break
		print("Kat ", floor_no)`,
        ['Kat 1\nKat 2\nKat 3', 'Kat 1\nKat 2\nKat 3\nKat 4', 'Kat 0\nKat 1\nKat 2\nKat 3'],
        'Asansör 4. kata gelince [[break]] döngüyü o anda keser. Altındaki [[print]] satırına sıra gelmez.',
      ],
      [
        `
extends Node

func _ready():
	var fuel = 0
	var path = 0
	while fuel > 0:
		path += 10
		fuel -= 1
	print("Yol: ", path)`,
        ['Yol: 0', 'Yol: 10', 'Yol: -10'],
        '[[while]] şarta daha ilk turdan önce bakar. Depo boşsa içeri hiç girmez ve araba yerinden kıpırdamaz.',
      ],
    ],
    h: [
      [
        `
extends Node

func _ready():
	var step = 0
	while step < 5:
		step += 1
		if step == 3: # tuzak, üstünden atla
			break
		print("Adım ", step)`,
        8,
        '\t\t\tcontinue',
        'Adım 1\nAdım 2\nAdım 4\nAdım 5',
        '[[break]] bütün yürüyüşü bitirir. Tek bir turu atlayıp devam etmek istiyorsan [[continue]] yaz.',
      ],
      [
        `
extends Node

func _ready():
	var mana = 60
	var spell = 0
	while mana > 20: # büyü 20 mana
		mana -= 20
		spell += 1
	print(spell)`,
        6,
        '\twhile mana >= 20:',
        '3',
        'Elinde tam 20 mana kalınca bir büyü daha atabilirsin. [[>]] o son büyüyü yakar, [[>=]] saydırır.',
      ],
    ],
    k: [
      [
        'Tüfek her atışta 3 mermi yakıyor ama kod 1 mermi düşüyor. `shots_needed(9)` 3 olmalı.',
        `
func shots_needed(bullet: int) -> int:
	var shots = 0
	while bullet >= 3:
		bullet -= 1
		shots += 1
	return shots`,
        `
func shots_needed(bullet: int) -> int:
	var shots = 0
	while bullet >= 3:
		bullet -= 3
		shots += 1
	return shots`,
        [
          ['shots_needed(9)', '3'],
          ['shots_needed(11)', '3'],
          ['shots_needed(2)', '0'],
        ],
      ],
      [
        'Yarış başlıyor: `countdown(3)` → `[3, 2, 1]`. `while` ile `n` 0 olana kadar listeye ekle.',
        `
func countdown(n: int) -> Array:
	var list = []
	return list`,
        `
func countdown(n: int) -> Array:
	var list = []
	while n > 0:
		list.append(n)
		n -= 1
	return list`,
        [
          ['countdown(3)', '[3, 2, 1]'],
          ['countdown(1)', '[1]'],
          ['countdown(0)', '[]'],
        ],
      ],
      [
        'Eski ekran kartları resimleri 1, 2, 4, 8, 16… boyutlarında ister. `texture_size(n)`, `n` piksellik resmin sığdığı en küçük boyutu döndürsün.',
        `
func texture_size(n: int) -> int:
	var height = 1
	return height`,
        `
func texture_size(n: int) -> int:
	var height = 1
	while height < n:
		height *= 2
	return height`,
        [
          ['texture_size(5)', '8'],
          ['texture_size(16)', '16'],
          ['texture_size(100)', '128'],
          ['texture_size(1)', '1'],
        ],
      ],
      [
        'Kuyuya düştün. Her tur 5 metre tırmanıyorsun, tepeye varamadıysan 2 metre geri kayıyorsun. `turns_needed(depth)` kaç turda çıkacağını döndürsün.',
        `
func turns_needed(depth: int) -> int:
	var y = 0
	var turn_no = 0
	return turn_no`,
        `
func turns_needed(depth: int) -> int:
	var y = 0
	var turn_no = 0
	while y < depth:
		y += 5
		turn_no += 1
		if y < depth:
			y -= 2
	return turn_no`,
        [
          ['turns_needed(5)', '1'],
          ['turns_needed(6)', '2'],
          ['turns_needed(10)', '3'],
        ],
      ],
    ],
  });

  E('match', {
    c: [
      [
        `
extends Node

func _ready():
	var key = "E"
	match key:
		"e":
			print("eşyayı aldın")
		"q":
			print("eşyayı attın")
	print("tur bitti")`,
        ['tur bitti', 'eşyayı aldın\ntur bitti', 'eşyayı aldın', 'eşyayı attın\ntur bitti'],
        '"E" ile "e" farklı metinler, hiçbir dal tutmaz. [[_]] dalı da olmadığı için [[match]] sessizce geçilir.',
      ],
      [
        `
extends Node

func _ready():
	var position = Vector2(0, 50)
	var key = "up"
	match key:
		"up":
			position += Vector2.UP * 10
		"down":
			position += Vector2.DOWN * 10
	print(position.y)`,
        ['40.0', '60.0', '50.0'],
        "Godot'da y aşağı doğru büyür, [[Vector2.UP]] ise (0, -1). Yukarı çıkınca y azalır.",
      ],
    ],
    h: [
      [
        `
extends Node

func menu(key):
	match key:
		"1":
			return "Oyna"
		2:
			return "Çıkış"
	return "?"

func _ready():
	print(menu("2"))`,
        7,
        '\t\t"2":',
        'Çıkış',
        'Klavyeden gelen tuş metin: "2". Dalda ise sayı olan 2 duruyor. [[match]] türe de bakar, bu ikisini eş saymaz.',
      ],
      [
        `
extends Node

func direction(key):
	match key:
		"up":
			return Vector2(0, 1)
		"down":
			return Vector2(0, 1)
	return Vector2.ZERO

func _ready():
	print(direction("up"))`,
        6,
        '\t\t\treturn Vector2(0, -1)',
        '(0.0, -1.0)',
        'Yukarı çıkmak için y eksi olmalı. Matematik dersindeki eksenin tersi olduğu için herkes bir kez buna takılır.',
      ],
    ],
    k: [
      [
        '`bullet(weapon)` tabancayı biliyor, pompalıyı bilmiyor. `"shotgun"` için 6 döndüren bir dal ekle.',
        `
func bullet(weapon: String) -> int:
	match weapon:
		"pistol":
			return 12
	return 0`,
        `
func bullet(weapon: String) -> int:
	match weapon:
		"pistol":
			return 12
		"shotgun":
			return 6
	return 0`,
        [
          ['bullet("shotgun")', '6'],
          ['bullet("pistol")', '12'],
          ['bullet("stick")', '0'],
        ],
      ],
      [
        'Eşyanın rengi kaç yıldız ettiğini söylesin: `"gray"` ve `"white"` 1, `"blue"` 3, `"gold"` 5, başka renk 0.',
        `
func stars(color: String) -> int:
	return 0`,
        `
func stars(color: String) -> int:
	match color:
		"gray", "white":
			return 1
		"blue":
			return 3
		"gold":
			return 5
	return 0`,
        [
          ['stars("gray")', '1'],
          ['stars("white")', '1'],
          ['stars("blue")', '3'],
          ['stars("gold")', '5'],
          ['stars("purple")', '0'],
        ],
      ],
      [
        'Zemin hızı değiştirsin: `"ice"` üstünde hız 1.5 katı, `"mud"` içinde yarısı, diğer zeminlerde aynı.',
        `
func ground_speed(ground, speed) -> float:
	return speed`,
        `
func ground_speed(ground, speed) -> float:
	match ground:
		"ice":
			return speed * 1.5
		"mud":
			return speed * 0.5
	return speed`,
        [
          ['ground_speed("ice", 200.0)', '300.0'],
          ['ground_speed("mud", 200.0)', '100.0'],
          ['ground_speed("cim", 200.0)', '200.0'],
        ],
      ],
      [
        'Merdivendesin: `"w"` 16 piksel yukarı, `"s"` 16 piksel aşağı götürsün. Başka tuşta yerinde kal. Yeni konumu döndür.',
        `
func climb(position, key) -> Vector2:
	return position`,
        `
func climb(position, key) -> Vector2:
	match key:
		"w":
			return position + Vector2.UP * 16
		"s":
			return position + Vector2.DOWN * 16
	return position`,
        [
          ['climb(Vector2(40, 100), "w")', 'Vector2(40, 84)'],
          ['climb(Vector2(40, 100), "s")', 'Vector2(40, 116)'],
          ['climb(Vector2(40, 100), "x")', 'Vector2(40, 100)'],
        ],
      ],
    ],
  });

  /* ---------- Hareket, savaş, veri ---------- */

  E('yuru', {
    c: [
      [
        `
extends Node

func _ready():
	var speed = 100.0
	for i in range(2):
		speed = move_toward(speed, -100.0, 50.0)
	print(speed)`,
        ['0.0', '-100.0', '50.0'],
        'Sağa koşarken sola bastın. 100, 50, 0 diye iner, dönmek için önce durman gerekir. Dönüşteki o kısa kayma buradan gelir.',
      ],
      [
        `
extends Node

func path(fps):
	var x = 0.0
	for i in range(fps):
		x += 120.0 * (1.0 / fps)
	return x

func _ready():
	print(path(4), " ", path(8))`,
        ['120.0 120.0', '480.0 960.0', '30.0 15.0', '120.0 240.0'],
        '[[1.0 / fps]] bir karenin süresi, yani delta. Kare sayısı artınca her adım kısalır, bir saniyede gidilen yol aynı kalır.',
      ],
    ],
    h: [
      [
        `
extends Node

func rub(speed):
	return speed - 30.0

func _ready():
	print(rub(100.0))
	print(rub(20.0))`,
        4,
        '\treturn move_toward(speed, 0.0, 30.0)',
        '70.0\n0.0',
        "Düz çıkarma 20'den -10'a geçer ve karakter dururken geri geri kayar. [[move_toward]] tam 0'da durur.",
      ],
      [
        `
extends Node

func frame(x, direction, delta):
	var speed = direction * 200.0 * delta
	return x + speed * delta

func _ready():
	print(frame(0.0, 1, 0.5))`,
        4,
        '\tvar speed = direction * 200.0',
        '100.0',
        'delta iki kez çarpılmış, karakter yerinde sayar. Hız zaten "saniyede piksel", delta sadece konuma eklerken girer.',
      ],
    ],
    k: [
      [
        'Yürüyüş hızı 180, koşu tuşu basılıyken 320. `target_speed` yönü de hesaba katsın: sola koşarken -320.',
        `
func target_speed(direction, running) -> float:
	return direction * 180.0`,
        `
func target_speed(direction, running) -> float:
	if running:
		return direction * 320.0
	return direction * 180.0`,
        [
          ['target_speed(1.0, false)', '180.0'],
          ['target_speed(-1.0, true)', '-320.0'],
          ['target_speed(0.0, true)', '0.0'],
        ],
      ],
      [
        'Karakter ters yöne basınca daha çabuk dönsün. `pick_acceleration` normalde 800, gittiğin yönün tersine basıyorsan 1600 döndürsün. Hız ile yönün işareti farklıysa çarpımları eksi çıkar.',
        `
func pick_acceleration(speed, direction) -> float:
	return 800.0`,
        `
func pick_acceleration(speed, direction) -> float:
	if speed * direction < 0:
		return 1600.0
	return 800.0`,
        [
          ['pick_acceleration(150.0, 1.0)', '800.0'],
          ['pick_acceleration(150.0, -1.0)', '1600.0'],
          ['pick_acceleration(-90.0, 1.0)', '1600.0'],
          ['pick_acceleration(0.0, 1.0)', '800.0'],
        ],
      ],
    ],
  });

  E('zipla', {
    c: [
      [
        `
extends Node

func _ready():
	var chances = 2
	for basis in range(3):
		if chances > 0:
			chances -= 1
			print("hop")
	print(chances)`,
        ['hop\nhop\n0', 'hop\nhop\nhop\n-1', 'hop\nhop\nhop\n0'],
        "Çift zıplama böyle bir sayaçla yazılır. Üçüncü basışta hak 0, o yüzden hiçbir şey olmaz. Yere inince 2'ye geri doldurursun.",
      ],
      [
        `
extends Node

func _ready():
	var vy = 600
	for frame in range(3):
		vy = min(vy + 50, 700)
	print(vy)`,
        ['700', '750', '650'],
        '650, 700, sonra yine 700. [[min]] düşüş hızına tavan koyar, oyuncunun nereye ineceğini seçmeye vakti kalır.',
      ],
    ],
    h: [
      [
        `
extends Node

func jumps(buffer, coyote):
	return buffer > 0 or coyote > 0

func _ready():
	print(jumps(0.0, 0.1))
	print(jumps(0.08, 0.1))`,
        4,
        '\treturn buffer > 0 and coyote > 0',
        'false\ntrue',
        'İlk satırda tuşa basılmadı, tampon 0. [[or]] ile karakter yerde dururken kendi kendine zıplar. İkisi birden lazım: basmış olacak ve yer yakın olacak.',
      ],
      [
        `
extends Node

func release_key(vy):
	if vy > 0:
		return vy * 0.5
	return vy

func _ready():
	print(release_key(-400.0))
	print(release_key(300.0))`,
        4,
        '\tif vy < 0:',
        '-200.0\n300.0',
        'Yükselirken [[vy]] eksidir. Tuşu bırakınca yükselişi kesmen gerekiyor, bu haliyle düşüşü yavaşlatıyorsun.',
      ],
    ],
    k: [
      [
        'Düşüş ağır gelsin: yükselirken yerçekimi 1000, düşerken (`vy > 0`) 1500. `new_vy` bu karenin sonundaki hızı döndürsün.',
        `
func new_vy(vy, delta) -> float:
	return vy + 1000.0 * delta`,
        `
func new_vy(vy, delta) -> float:
	if vy > 0:
		return vy + 1500.0 * delta
	return vy + 1000.0 * delta`,
        [
          ['new_vy(-300.0, 0.1)', '-200.0'],
          ['new_vy(200.0, 0.1)', '350.0'],
          ['new_vy(0.0, 0.1)', '100.0'],
        ],
      ],
      [
        "Zıplama tamponu: tuşa bu kare basıldıysa sayaç 0.1 olsun, basılmadıysa `delta` kadar azalsın ama 0'ın altına inmesin.",
        `
func new_buffer(t, pressed_down, delta) -> float:
	return t`,
        `
func new_buffer(t, pressed_down, delta) -> float:
	if pressed_down:
		return 0.1
	return max(t - delta, 0.0)`,
        [
          ['new_buffer(0.0, true, 0.02)', '0.1'],
          ['new_buffer(0.1, false, 0.04)', '0.06'],
          ['new_buffer(0.01, false, 0.02)', '0.0'],
        ],
      ],
    ],
  });

  E('vektor', {
    c: [
      [
        `
extends Node

func _ready():
	var position = Vector2(10, 20)
	position += Vector2.RIGHT * 5
	print(position)`,
        ['(15.0, 20.0)', '(15.0, 25.0)', '(50.0, 20.0)', '(10.0, 25.0)'],
        '[[Vector2.RIGHT]] (1, 0). 5 ile çarpınca (5, 0) olur, sadece x değişir.',
      ],
      [
        `
extends Node

func _ready():
	var a = Vector2(0, -8)
	print(a.normalized())
	print(Vector2.ZERO.normalized())`,
        ['(0.0, -1.0)\n(0.0, 0.0)', '(0.0, 1.0)\n(0.0, 0.0)', '(0.0, -8.0)\n(0.0, 0.0)', '(0.0, -1.0)\n(1.0, 1.0)'],
        '[[normalized()]] yönü korur, uzunluğu 1 yapar. Sıfır vektörün yönü yok, o yüzden sıfır kalır. Tuşa basılmayınca karakter de böyle durur.',
      ],
    ],
    h: [
      [
        `
extends Node

func movement(direction):
	return direction * 100.0

func _ready():
	var v = movement(Vector2(1, 1))
	print(roundi(v.length()))`,
        4,
        '\treturn direction.normalized() * 100.0',
        '100',
        '(1, 1) vektörünün uzunluğu 1.41, karakter çaprazda 141 hızla koşar. Önce yönün uzunluğunu 1 yap, sonra hızla çarp.',
      ],
      [
        `
extends Node

func distance(my_pos, target):
	return target.length()

func _ready():
	var my_pos = Vector2(30, 0)
	print(distance(my_pos, Vector2(30, 40)))`,
        4,
        '\treturn my_pos.distance_to(target)',
        '40.0',
        '[[length()]] burada hedefin (0, 0) noktasına uzaklığını verir, yani haritanın köşesine. İki nokta arası için [[distance_to]] kullan.',
      ],
    ],
    k: [
      [
        'İki kişilik oyunda kamera iki oyuncunun tam ortasına baksın. `mid(a, b)` o noktayı döndürsün.',
        `
func mid(a: Vector2, b: Vector2) -> Vector2:
	return a`,
        `
func mid(a: Vector2, b: Vector2) -> Vector2:
	return (a + b) / 2`,
        [
          ['mid(Vector2(0, 0), Vector2(100, 40))', 'Vector2(50, 20)'],
          ['mid(Vector2(-20, 10), Vector2(20, 10))', 'Vector2(0, 10)'],
        ],
      ],
      [
        'Taret oyuncuya ateş ediyor. `bullet_speed`, namludan hedefe doğru giden ve uzunluğu `speed` olan vektörü döndürsün.',
        `
func bullet_speed(muzzle, target, speed) -> Vector2:
	return target - muzzle`,
        `
func bullet_speed(muzzle, target, speed) -> Vector2:
	return muzzle.direction_to(target) * speed`,
        [
          ['bullet_speed(Vector2(0, 0), Vector2(50, 0), 300.0)', 'Vector2(300, 0)'],
          ['bullet_speed(Vector2(10, 10), Vector2(10, -30), 200.0)', 'Vector2(0, -200)'],
        ],
      ],
    ],
  });

  E('dash', {
    c: [
      [
        `
extends Node

func _ready():
	var remaining = 0.5
	var x = 0
	for frame in range(4):
		if remaining > 0:
			remaining -= 0.25
			x += 60
		else:
			x += 20
	print(x)`,
        ['160', '240', '200', '80'],
        'İlk iki kare dash (60 + 60), süre bitince iki kare normal koşu (20 + 20). Dash dediğin, sayaç bitene kadar geçerli bir hız.',
      ],
      [
        `
extends Node

func _ready():
	var facing = 1
	for direction in [0, -1, 0]:
		if direction != 0:
			facing = direction
	print(facing)`,
        ['-1', '0', '1'],
        'Tuş bırakılınca [[direction]] 0 olur ama [[facing]] son yönü hatırlar. Dururken dash atınca yine baktığın yöne gidersin.',
      ],
    ],
    h: [
      [
        `
extends Node

var direction = 0
var facing = -1

func dash_speed():
	return Vector2(direction * 600, 0)

func _ready():
	print(dash_speed())`,
        7,
        '\treturn Vector2(facing * 600, 0)',
        '(-600.0, 0.0)',
        'Hiçbir tuşa basmazken [[direction]] 0, dash de olduğun yerde kalır. Son baktığın yönü tutan [[facing]] bunun için var.',
      ],
      [
        `
extends Node

var chances = false

func step(on_ground):
	if not on_ground:
		chances = true

func _ready():
	step(false)
	print(chances)`,
        6,
        '\tif on_ground:',
        'false',
        'Hak havadayken yenilenirse oyuncu yere hiç inmeden dash ata ata uçar. Hakkı sadece yere basınca geri ver.',
      ],
    ],
    k: [
      [
        'Dash atabilmen için üç şey gerek: bekleme bitmiş (0 ya da altı), hakkın var ve en az 20 enerjin var.',
        `
func can_start_dash(cooldown, chances, energy) -> bool:
	return chances`,
        `
func can_start_dash(cooldown, chances, energy) -> bool:
	if cooldown > 0 or not chances:
		return false
	return energy >= 20`,
        [
          ['can_start_dash(0.0, true, 20)', 'true'],
          ['can_start_dash(0.2, true, 50)', 'false'],
          ['can_start_dash(0.0, false, 50)', 'false'],
          ['can_start_dash(0.0, true, 19)', 'false'],
        ],
      ],
      [
        "Dash bitince karakter buzda kayar gibi uçmasın. `dash_end` hızı en fazla 200'e indirsin, sola giderken de -200'e. Daha yavaşsa dokunma.",
        `
func dash_end(speed: float) -> float:
	return speed`,
        `
func dash_end(speed: float) -> float:
	if speed > 200:
		return 200.0
	if speed < -200:
		return -200.0
	return speed`,
        [
          ['dash_end(600.0)', '200.0'],
          ['dash_end(-600.0)', '-200.0'],
          ['dash_end(120.0)', '120.0'],
        ],
      ],
    ],
  });

  E('duvar', {
    c: [
      [
        `
extends Node

func _ready():
	var normal = Vector2.LEFT
	print(normal.x * 300)
	if normal.x < 0:
		print("duvar sağda")
	else:
		print("duvar solda")`,
        ['-300.0\nduvar sağda', '-300.0\nduvar solda', '300.0\nduvar sağda'],
        'Normal duvardan dışarı bakar. Sola bakıyorsa duvar sağındadır ve sen sola fırlarsın.',
      ],
      [
        `
extends Node

func _ready():
	var lock_left = 0.5
	var speed = -260
	for frame in range(3):
		if lock_left > 0:
			lock_left -= 0.25
		else:
			speed = 200
		print(speed)`,
        ['-260\n-260\n200', '-260\n200\n200', '200\n200\n200', '-260\n-260\n-260'],
        'Kilit iki kare sürer, o sırada tuşlar hızı değiştiremez. Üçüncü karede kontrol oyuncuya geri geçer.',
      ],
    ],
    h: [
      [
        `
extends Node

func jump_type(on_ground, on_wall):
	if on_wall:
		return "duvardan"
	return "normal"

func _ready():
	print(jump_type(true, true))
	print(jump_type(false, true))`,
        4,
        '\tif on_wall and not on_ground:',
        'normal\nduvardan',
        "Köşede dururken hem yere hem duvara değersin ve düz zıplamak istersin. Godot'daki [[is_on_wall_only()]] tam bunu sorar.",
      ],
      [
        `
extends Node

var lock_left = 0.2
var speed = 260

func step(direction, delta):
	if lock_left < 0:
		lock_left -= delta
	else:
		speed = direction * 200

func _ready():
	step(-1, 0.1)
	print(speed)`,
        7,
        '\tif lock_left > 0:',
        '260',
        'Kilit sürerken tuşlar hızı ezmemeli. Şart ters olunca oyuncu duvara basmaya devam ettiği an geri yapışır.',
      ],
    ],
    k: [
      [
        'Duvarda asılı kalmak yorucu. `new_power`, tutunurken gücü `delta` kadar azaltsın (en az 0), bırakınca `delta` kadar artırsın (en çok 2).',
        `
func new_power(power, hold, delta) -> float:
	return power`,
        `
func new_power(power, hold, delta) -> float:
	if hold:
		return max(power - delta, 0.0)
	return min(power + delta, 2.0)`,
        [
          ['new_power(1.0, true, 0.25)', '0.75'],
          ['new_power(0.1, true, 0.25)', '0.0'],
          ['new_power(1.0, false, 0.25)', '1.25'],
          ['new_power(1.9, false, 0.25)', '2.0'],
        ],
      ],
      [
        'Duvardan iki tür zıplama olsun. Oyuncu duvardan uzağa basıyorsa (`far_away`) itme 300, basmıyorsa 120. Yukarı hız hep -500. Hızı `Vector2` olarak döndür.',
        `
func wall_speed(normal_x, far_away) -> Vector2:
	return Vector2(normal_x * 120, -500)`,
        `
func wall_speed(normal_x, far_away) -> Vector2:
	var push = 300 if far_away else 120
	return Vector2(normal_x * push, -500)`,
        [
          ['wall_speed(1.0, true)', 'Vector2(300, -500)'],
          ['wall_speed(-1.0, true)', 'Vector2(-300, -500)'],
          ['wall_speed(-1.0, false)', 'Vector2(-120, -500)'],
        ],
      ],
    ],
  });

  E('toplama', {
    c: [
      [
        `
extends Node

func _ready():
	var combo = 0
	for search in [0.5, 0.3, 2.0, 0.4]:
		if search > 1.5:
			combo = 0
		combo += 1
	print(combo)`,
        ['2', '4', '1', '3'],
        'İki para arası 1.5 saniyeyi geçince kombo sıfırlanır. 1, 2, sonra yeniden 1, 2. Üçüncü parada oyalandın.',
      ],
      [
        `
extends Node

signal collected
var coins = 0

func collect():
	coins += 5
	collected.emit()

func _ready():
	collect()
	collect()
	print(coins)`,
        ['10', '0', '5'],
        "Signal'i dinleyen kimse yok ama [[emit]] hata vermez, kod akmaya devam eder. Bu yüzden ses ya da arayüz eklenmeden de oyun çalışır.",
      ],
    ],
    h: [
      [
        `
extends Node

var combo_time_left = 0.0

func collect():
	combo_time_left += 1.5

func _ready():
	collect()
	collect()
	print(combo_time_left)`,
        6,
        '\tcombo_time_left = 1.5',
        '1.5',
        'Her para süreyi üst üste ekliyor. On para toplayan oyuncu 15 saniye kombo tutar. Yeni para sayacı baştan kurmalı.',
      ],
      [
        `
extends Node

var score = 0
var taken = false

func touch():
	if taken:
		return
	taken = false
	score += 10

func _ready():
	touch()
	touch()
	print(score)`,
        9,
        '\ttaken = true',
        '10',
        'Oyuncu paraya birkaç kare üst üste değer. Alındı işareti konmazsa tek para her karede puan yazar.',
      ],
    ],
    k: [
      [
        'Para mıknatısı: oyuncu 100 pikselden yakınsa para ona doğru saniyede 300 piksel gitsin. Uzaktaysa yerinde kalsın. Paranın yeni konumunu döndür.',
        `
func pull(coins, my_pos, delta) -> Vector2:
	return coins`,
        `
func pull(coins, my_pos, delta) -> Vector2:
	if coins.distance_to(my_pos) < 100:
		var direction = coins.direction_to(my_pos)
		return coins + direction * 300 * delta
	return coins`,
        [
          ['pull(Vector2(0, 0), Vector2(50, 0), 0.1)', 'Vector2(30, 0)'],
          ['pull(Vector2(0, 80), Vector2(0, 0), 0.1)', 'Vector2(0, 50)'],
          ['pull(Vector2(0, 0), Vector2(500, 0), 0.1)', 'Vector2(0, 0)'],
        ],
      ],
      [
        "Her 100 para bir ekstra can. Para bir anda 95'ten 105'e atlayabilir. `gained_health`, eski ve yeni para arasında bir yüzlük geçildiyse `true` döndürsün.",
        `
func gained_health(old, new_value) -> bool:
	return new_value % 100 == 0`,
        `
func gained_health(old, new_value) -> bool:
	return new_value / 100 > old / 100`,
        [
          ['gained_health(95, 105)', 'true'],
          ['gained_health(100, 150)', 'false'],
          ['gained_health(190, 200)', 'true'],
          ['gained_health(80, 95)', 'false'],
        ],
      ],
    ],
  });

  E('hasar', {
    c: [
      [
        `
extends Node

func _ready():
	var shield = 3
	var health = 10
	var damage = 5
	var absorbed = min(shield, damage)
	shield -= absorbed
	health -= damage - absorbed
	print(shield, " ", health)`,
        ['0 8', '0 5', '-2 10', '3 5'],
        "Kalkan 5 hasarın 3'ünü yutar ve biter. Kalan 2 cana gider.",
      ],
      [
        `
extends Node

var health = 2

func hit():
	if health <= 0:
		return
	health -= 1
	if health == 0:
		print("öldün")

func _ready():
	for i in range(4):
		hit()
	print(health)`,
        ['öldün\n0', 'öldün\nöldün\nöldün\n-2', 'öldün\n-2'],
        'En üstteki kontrol ölüye vurulmasını engeller. O olmasa ölüm animasyonu ve sesi üst üste başlardı.',
      ],
    ],
    h: [
      [
        `
extends Node

func critical(power, armor):
	return power - armor * 2

func _ready():
	print(critical(10, 4))`,
        4,
        '\treturn (power - armor) * 2',
        '12',
        'Çarpma önce yapılır, yani zırh ikiye katlanır ve kritik vuruş normalden zayıf çıkar. Parantez, önce zırhı düşmeyi sağlar.',
      ],
      [
        `
extends Node

func decrease(damage, armor): # armor: yüzde
	return damage * (1 - armor / 100)

func _ready():
	print(decrease(40, 25))`,
        4,
        '\treturn damage * (1 - armor / 100.0)',
        '30.0',
        '[[25 / 100]] iki tamsayının bölümü, 0 eder ve zırh hiçbir işe yaramaz. Tek bir [[.0]] sorunu çözer.',
      ],
    ],
    k: [
      [
        'Dokunulmazken karakter yanıp sönsün. `is_shown(duration)`: kalan sürede kaç tam 0.1 saniye var, say. Sayı çiftse `true`, tekse `false`. 0.25 saniyede 2 tane var, yani `true`.',
        `
func is_shown(duration: float) -> bool:
	return duration <= 0`,
        `
func is_shown(duration: float) -> bool:
	return int(duration * 10) % 2 == 0`,
        [
          ['is_shown(0.0)', 'true'],
          ['is_shown(0.15)', 'false'],
          ['is_shown(0.25)', 'true'],
          ['is_shown(0.95)', 'false'],
        ],
      ],
      [
        "Yüksekten düşünce canın yansın. İniş hızı 500'e kadar hasar 0. Üstündeki her tam 100 için 1 hasar: 750 → 2.",
        `
func fall_damage(vy: float) -> int:
	return 0`,
        `
func fall_damage(vy: float) -> int:
	if vy <= 500:
		return 0
	return int((vy - 500) / 100)`,
        [
          ['fall_damage(300.0)', '0'],
          ['fall_damage(500.0)', '0'],
          ['fall_damage(750.0)', '2'],
          ['fall_damage(1000.0)', '5'],
        ],
      ],
    ],
  });

  E('dizi', {
    c: [
      [
        `
extends Node

func _ready():
	var order = ["orc", "slime", "ogre"]
	order.remove_at(0)
	print(order[0], " ", order.size())`,
        ['slime 2', 'orc 2', 'slime 3', 'ogre 2'],
        'İlk eleman gidince herkes bir adım öne kayar. Sıra tabanlı oyunda "sıradaki kim?" sorusu böyle çözülür.',
      ],
      [
        `
extends Node

func _ready():
	var healths = [10, 20]
	for c in healths:
		c -= 5
	print(healths)`,
        ['[10, 20]', '[5, 15]', '[5, 20]'],
        '[[c]] sayının kopyasıdır, onu değiştirmek diziye dokunmaz. Diziyi değiştirmek için [[healths[i] -= 5]] yazman gerekir.',
      ],
    ],
    h: [
      [
        `
extends Node

func last_save(d):
	return d[d.size()]

func _ready():
	print(last_save([3, 6, 9]))`,
        4,
        '\treturn d[d.size() - 1]',
        '9',
        'Üç elemanlı dizinin indeksleri 0, 1, 2. [[d[3]]] diye bir yer yok, oyun hata verir. Kısa yolu [[d[-1]]].',
      ],
      [
        `
extends Node

func _ready():
	var bag = ["rope"]
	var record = bag
	bag.append("bomb")
	print(record)`,
        5,
        '\tvar record = bag.duplicate()',
        '["rope"]',
        '[[record]] aynı çantanın ikinci adı olmuş, kayıt noktası da çantayla birlikte değişiyor. Gerçek kopya için [[duplicate()]] lazım.',
      ],
    ],
    k: [
      [
        '`find_place(d, name)` eşyanın çantada kaçıncı sırada olduğunu döndürsün (ilk sıra 0). Yoksa -1.',
        `
func find_place(d: Array, name: String) -> int:
	return 0`,
        `
func find_place(d: Array, name: String) -> int:
	for i in range(d.size()):
		if d[i] == name:
			return i
	return -1`,
        [
          ['find_place(["rope", "ok", "bomb"], "ok")', '1'],
          ['find_place(["rope"], "rope")', '0'],
          ['find_place(["rope"], "sword")', '-1'],
          ['find_place([], "rope")', '-1'],
        ],
      ],
      [
        'Ritim oyunu: `true` isabet, `false` ıska. `longest_streak(d)` araya ıska girmeden en çok kaç isabet yaptığını döndürsün.',
        `
func longest_streak(d: Array) -> int:
	var best = 0
	var streak = 0
	return best`,
        `
func longest_streak(d: Array) -> int:
	var best = 0
	var streak = 0
	for hit_count in d:
		streak = streak + 1 if hit_count else 0
		best = max(best, streak)
	return best`,
        [
          ['longest_streak([true, true, false, true])', '2'],
          ['longest_streak([false, true, true, true])', '3'],
          ['longest_streak([false])', '0'],
          ['longest_streak([])', '0'],
        ],
      ],
    ],
  });

  E('filtre', {
    c: [
      [
        `
extends Node

func _ready():
	var d = [10, 4, 7]
	print(d.map(func(c): return c > 5))
	print(d.filter(func(c): return c > 5))`,
        ['[true, false, true]\n[10, 7]', '[10, 7]\n[10, 7]', '[10, 7]\n[true, false, true]'],
        '[[map]] her elemanın yerine lambdanın cevabını koyar, burada cevap true ya da false. [[filter]] o cevaba bakıp elemanı tutar ya da atar.',
      ],
      [
        `
extends Node

func finished(d):
	var right = d.filter(func(c): return c > 0)
	return right.is_empty()

func _ready():
	print(finished([0, 0]))
	print(finished([0, 3]))`,
        ['true\nfalse', 'false\ntrue', 'false\nfalse'],
        'Canlı düşman kalmadıysa süzülen dizi boştur ve dalga biter. İkincide canı 3 olan biri hâlâ ayakta.',
      ],
    ],
    h: [
      [
        `
extends Node

func _ready():
	var d = [5, 10]
	d = d.map(func(x): x * 2)
	print(d)`,
        5,
        '\td = d.map(func(x): return x * 2)',
        '[10, 20]',
        'Lambda da bir fonksiyon, [[return]] yazmazsan geriye null döner. Dizin birden null dolar.',
      ],
      [
        `
extends Node

func throw_broken(d):
	return d.filter(func(s): return s == 0)

func _ready():
	print(throw_broken([3, 0, 8]))`,
        4,
        '\treturn d.filter(func(s): return s > 0)',
        '[3, 8]',
        '[[filter]] içindeki şart kalacakları tarif eder. Buraya atmak istediklerini yazınca elinde sadece kırık eşyalar kaldı.',
      ],
    ],
    k: [
      [
        'Taret sadece menzildekilere ateş eder. `near_ones(d, reach)` menzile eşit ya da daha yakın mesafeleri döndürsün.',
        `
func near_ones(d: Array, reach: int) -> Array:
	return d`,
        `
func near_ones(d: Array, reach: int) -> Array:
	var suitable = func(m): return m <= reach
	return d.filter(suitable)`,
        [
          ['near_ones([50, 200, 120], 120)', '[50, 120]'],
          ['near_ones([300], 100)', '[]'],
          ['near_ones([10, 20], 100)', '[10, 20]'],
        ],
      ],
      [
        'Görev listesi ekrana maddeli çıksın: `["Kapıyı bul"]` → `["- Kapıyı bul"]`. Her elemanın başına `"- "` ekle.',
        `
func bullet_points(d: Array) -> Array:
	return d`,
        `
func bullet_points(d: Array) -> Array:
	return d.map(func(g): return "- " + g)`,
        [
          ['bullet_points(["Kapıyı bul"])', '["- Kapıyı bul"]'],
          ['bullet_points(["Kaç", "Saklan"])', '["- Kaç", "- Saklan"]'],
          ['bullet_points([])', '[]'],
        ],
      ],
    ],
  });

  E('sozluk', {
    c: [
      [
        `
extends Node

func _ready():
	var env = {"rope": 1}
	print(env.get("ok", 5))
	print(env.has("ok"), " ", env.size())`,
        ['5\nfalse 1', '5\ntrue 2', '0\nfalse 1', 'null\nfalse 1'],
        '[[get]] sadece bakar, bulamazsa sana 5 verir. Sözlüğe hiçbir şey eklemez.',
      ],
      [
        `
extends Node

func _ready():
	var bag = {"potion": 2, "ok": 3}
	var price = {"potion": 20, "ok": 5}
	var t = 0
	for name in bag:
		t += bag[name] * price[name]
	print(t)`,
        ['55', '25', '125', '5'],
        'Döngü anahtarları gezer. Aynı adla iki sözlüğe de bakarsın: 2 × 20 + 3 × 5 = 55.',
      ],
    ],
    h: [
      [
        `
extends Node

func _ready():
	var env = {"potion": 4, "ok": 6}
	var total = 0
	for name in env:
		total += name
	print(total)`,
        7,
        '\t\ttotal += env[name]',
        '10',
        'Sözlükte [[for]] sana anahtarı verir, yani "potion" yazısını. Adedi almak için [[env[name]]] yaz.',
      ],
      [
        `
extends Node

func _ready():
	var setting = {"sound": 80}
	setting["Sound"] = 30
	print(setting["sound"])`,
        5,
        '\tsetting["sound"] = 30',
        '30',
        'Büyük S başka bir anahtar sayılır. Godot uyarmadan yeni bir kayıt açar, oyuncunun kıstığı ses de aynı kalır.',
      ],
    ],
    k: [
      [
        'Üretim masası: `is_enough(bag, recipe)`, tarifteki her malzemeden çantada yeterince varsa `true` döndürsün.',
        `
func is_enough(bag, recipe) -> bool:
	return true`,
        `
func is_enough(bag, recipe) -> bool:
	for name in recipe:
		if bag.get(name, 0) < recipe[name]:
			return false
	return true`,
        [
          ['is_enough({"wood": 5, "rope": 1}, {"wood": 3, "rope": 1})', 'true'],
          ['is_enough({"wood": 2}, {"wood": 3})', 'false'],
          ['is_enough({"wood": 9}, {"wood": 1, "rope": 1})', 'false'],
        ],
      ],
      [
        'Dükkân: `buy(gold, prices, name)` alışverişten sonra kalan altını döndürsün. Dükkânda öyle bir eşya yoksa ya da paran yetmiyorsa altın aynı kalsın.',
        `
func buy(gold, prices, name) -> int:
	return gold`,
        `
func buy(gold, prices, name) -> int:
	if not prices.has(name):
		return gold
	if gold < prices[name]:
		return gold
	return gold - prices[name]`,
        [
          ['buy(50, {"sword": 30}, "sword")', '20'],
          ['buy(30, {"sword": 30}, "sword")', '0'],
          ['buy(10, {"sword": 30}, "sword")', '10'],
          ['buy(50, {"sword": 30}, "bow")', '50'],
        ],
      ],
    ],
  });

  E('sayma', {
    c: [
      [
        `
extends Node

func _ready():
	var command = "vur  vur kaç"
	print(command.split(" ", false).size())
	print(command.split(" ").size())`,
        ['3\n4', '4\n3', '3\n3', '2\n3'],
        'Aradaki çift boşluk bir de boş parça doğurur. Sondaki [[false]] onu atar, kelime sayarken bunu istersin.',
      ],
      [
        `
extends Node

func _ready():
	var s = {"ok": 4, "bomb": 7, "rope": 7}
	var best = ""
	var many = 0
	for name in s:
		if s[name] > many:
			many = s[name]
			best = name
	print(best)`,
        ['bomb', 'rope', '7', 'ok'],
        "Eşitlikte [[>]] ilk bulduğunu tutar, ip 7'yi geçemez. [[>=]] yazsaydın sonuncu kazanırdı.",
      ],
    ],
    h: [
      [
        `
extends Node

func count_items(d):
	var s = {}
	for name in d:
		s[name] = 1
	return s

func _ready():
	print(count_items(["orc", "orc"])["orc"])`,
        6,
        '\t\ts[name] = s.get(name, 0) + 1',
        '2',
        'Her ork gördüğünde sayacı yeniden 1 yapıyorsun. Eski sayıyı [[get]] ile alıp üstüne eklemen lazım.',
      ],
      [
        `
extends Node

func _ready():
	var s = {"slime": 4, "orc": 2}
	var total = 0
	for name in s.size():
		total += s[name]
	print(total)`,
        6,
        '\tfor name in s:',
        '6',
        '[[s.size()]] ile dönünce [[name]] 0, 1 olur ve sözlükte 0 diye bir anahtar yok. Sözlüğü doğrudan gez, anahtarlar gelsin.',
      ],
    ],
    k: [
      [
        'Oyuncular harita oyluyor. Sayma kısmı hazır, sen en çok oy alan haritayı bulup döndür. Eşitlikte ilk oy alan kazansın.',
        `
func winner(votes: Array) -> String:
	var s = {}
	for o in votes:
		s[o] = s.get(o, 0) + 1
	var best = votes[0]
	return best`,
        `
func winner(votes: Array) -> String:
	var s = {}
	for o in votes:
		s[o] = s.get(o, 0) + 1
	var best = votes[0]
	for name in s:
		if s[name] > s[best]:
			best = name
	return best`,
        [
          ['winner(["ice", "desert", "desert"])', '"desert"'],
          ['winner(["forest"])', '"forest"'],
          ['winner(["ice", "desert"])', '"ice"'],
        ],
      ],
      [
        'Av görevi: `target` hangi türden kaç tane keseceğini, `cut` kaç tane kestiğini tutuyor. Toplam kaç av kaldı? Fazla kestiklerin başka türün eksiğini kapatmasın.',
        `
func remaining(target, cut) -> int:
	var t = 0
	return t`,
        `
func remaining(target, cut) -> int:
	var t = 0
	for name in target:
		var missing = target[name] - cut.get(name, 0)
		t += max(missing, 0)
	return t`,
        [
          ['remaining({"slime": 3, "orc": 2}, {"slime": 1})', '4'],
          ['remaining({"slime": 3, "orc": 2}, {"slime": 9})', '2'],
          ['remaining({"orc": 1}, {"orc": 1})', '0'],
        ],
      ],
    ],
  });

  E('ates', {
    c: [
      [
        `
extends Node

func _ready():
	var wait = 0
	var shots = 0
	for frame in range(6):
		if wait <= 0:
			shots += 1
			wait = 3
		wait -= 1
	print(shots)`,
        ['2', '6', '3', '1'],
        'Tuş altı kare basılı ama silah üç karede bir atıyor: 0. ve 3. karede. Otomatik silahın hızını [[wait]] belirler.',
      ],
      [
        `
extends Node

func _ready():
	for i in range(-1, 2):
		print("açı: ", i * 15)`,
        ['açı: -15\naçı: 0\naçı: 15', 'açı: 0\naçı: 15\naçı: 30', 'açı: -15\naçı: 0\naçı: 15\naçı: 30'],
        '[[i]] sırayla -1, 0, 1 olur. Pompalının saçması böyle dağılır: biri düz, ikisi yanlara.',
      ],
    ],
    h: [
      [
        `
extends Node

func _ready():
	var lifetime = [0, 0, 5]
	for i in range(lifetime.size()):
		if lifetime[i] <= 0:
			lifetime.remove_at(i)
	print(lifetime)`,
        5,
        '\tfor i in range(lifetime.size() - 1, -1, -1):',
        '[5]',
        'Baştan silince kalanlar öne kayar: ikinci mermi atlanır, sonunda olmayan bir indekse bakıp hata alırsın. Sondan başa git.',
      ],
      [
        `
extends Node

func _ready():
	var mold = {"x": 0}
	var bullets = []
	for i in range(2):
		bullets.append(mold)
	bullets[0]["x"] = 50
	print(bullets[1]["x"])`,
        7,
        '\t\tbullets.append(mold.duplicate())',
        '0',
        'Listeye iki kez aynı sözlüğü koymuşsun, biri oynayınca öbürü de oynar. Her mermiye [[duplicate()]] ile kendi kopyasını ver.',
      ],
    ],
    k: [
      [
        'Ekranda en fazla 5 mermi olsun. `shoot`, yer varsa listeye `{"x": x, "direction": direction}` eklesin. Her durumda listeyi döndür.',
        `
func shoot(d, x, direction) -> Array:
	return d`,
        `
func shoot(d, x, direction) -> Array:
	if d.size() < 5:
		d.append({"x": x, "direction": direction})
	return d`,
        [
          ['shoot([], 10, -1)', '[{"x": 10, "direction": -1}]'],
          ['shoot([1, 2, 3, 4], 0, 1).size()', '5'],
          ['shoot([1, 2, 3, 4, 5], 0, 1).size()', '5'],
        ],
      ],
      [
        '`target_hit(bullet, targets)`, mermiye 12 pikselden yakın ilk hedefin indeksini döndürsün. Kimseye değmediyse -1.',
        `
func target_hit(bullet, targets) -> int:
	return -1`,
        `
func target_hit(bullet, targets) -> int:
	for i in range(targets.size()):
		if bullet.distance_to(targets[i]) < 12:
			return i
	return -1`,
        [
          ['target_hit(Vector2(0, 0), [Vector2(90, 0), Vector2(5, 5)])', '1'],
          ['target_hit(Vector2(0, 0), [Vector2(3, 0), Vector2(1, 0)])', '0'],
          ['target_hit(Vector2(0, 0), [Vector2(12, 0)])', '-1'],
          ['target_hit(Vector2(0, 0), [])', '-1'],
        ],
      ],
    ],
  });

  E('sinif', {
    c: [
      [
        `
extends Node

class Slime:
	var health = 5

func _ready():
	var d = [Slime.new(), Slime.new()]
	for s in d:
		s.health -= 2
	print(d[0].health, " ", d[1].health)`,
        ['3 3', '5 5', '1 5', '3 5'],
        "Döngü değişkeni sayılarda kopya olur. Nesnelerde ise [[s]] gerçek slime'ı gösterir, canı gerçekten azalır.",
      ],
      [
        `
extends Node

class Door:
	var is_open = false
	func toggle():
		is_open = not is_open
		return is_open

func _ready():
	var k = Door.new()
	k.toggle()
	k.toggle()
	print(k.is_open, " ", k.toggle())`,
        ['false true', 'true false', 'false false', 'true true'],
        'İki kez çevirince kapı yine kapalı. Üçüncü [[toggle()]] açar ve yeni halini döndürür.',
      ],
    ],
    h: [
      [
        `
extends Node

class Chest:
	var gold = 25

func _ready():
	var s = Chest
	print(s.gold)`,
        7,
        '\tvar s = Chest.new()',
        '25',
        '[[Chest]] sadece kalıbın adı. Ortada gerçek bir sandık olması için [[.new()]] ile üretmen gerekir.',
      ],
      [
        `
extends Node

class Enemy:
	var health = 10

func _ready():
	var a = Enemy.new()
	var b = a
	a.health = 0
	print(b.health)`,
        8,
        '\tvar b = Enemy.new()',
        '10',
        '[[b = a]] ikinci bir düşman yaratmaz, aynı düşmana ikinci bir ad takar. Birine vurunca ikisi birden ölür.',
      ],
    ],
    k: [
      [
        "`Heart` sınıfını tamamla: `hit(n)` canı `n` azaltsın ama 0'ın altına inmesin, `died()` can 0 ise `true` döndürsün.",
        `
class Heart:
	var health = 3

	func hit(n: int) -> void:
		pass

	func died() -> bool:
		return false`,
        `
class Heart:
	var health = 3

	func hit(n: int) -> void:
		health = max(health - n, 0)

	func died() -> bool:
		return health == 0`,
        [
          ['var k = Heart.new()\nk.hit(1)\nreturn k.health', '2', '1 hasar: can 2'],
          ['var k = Heart.new()\nk.hit(5)\nreturn k.health', '0', '5 hasar: can 0'],
          ['var k = Heart.new()\nk.hit(3)\nreturn k.died()', 'true', '3 hasar: öldü'],
          ['Heart.new().died()', 'false', 'Yeni kalp ölü sayılmaz'],
        ],
      ],
      [
        '`Weapon` sınıfında şarjör `capacity` kadar dolu başlıyor. `fire()` mermi varsa bir tane harcayıp `true`, yoksa `false` döndürsün. `fill()` şarjörü yeniden doldursun.',
        `
class Weapon:
	var capacity = 0
	var bullet = 0

	func _init(k: int):
		capacity = k
		bullet = k

	func fire() -> bool:
		return true

	func fill() -> void:
		pass`,
        `
class Weapon:
	var capacity = 0
	var bullet = 0

	func _init(k: int):
		capacity = k
		bullet = k

	func fire() -> bool:
		if bullet <= 0:
			return false
		bullet -= 1
		return true

	func fill() -> void:
		bullet = capacity`,
        [
          ['var s = Weapon.new(6)\ns.fire()\nreturn s.bullet', '5', '6 mermi, 1 atış: 5 kalır'],
          ['var s = Weapon.new(1)\nreturn [s.fire(), s.fire()]', '[true, false]', 'Tek mermiyle iki atış'],
          ['var s = Weapon.new(3)\ns.fire()\ns.fire()\ns.fill()\nreturn s.bullet', '3', 'Doldurunca yine 3'],
        ],
      ],
    ],
  });

  E('durum', {
    c: [
      [
        `
extends Node

enum D { GROUNDED, AIRBORNE }
var d = D.GROUNDED

func jump():
	if d != D.GROUNDED:
		return
	d = D.AIRBORNE
	print("hop")

func _ready():
	jump()
	jump()
	print(d)`,
        ['hop\n1', 'hop\nhop\n1', 'hop\nAIRBORNE', 'hop\n0'],
        'İkinci çağrıda karakter havada, fonksiyon hemen çıkar. AIRBORNE listede ikinci sırada olduğu için ekrana 1 yazılır.',
      ],
      [
        `
extends Node

enum D { SLEEP, ATTACK }

func _ready():
	var d = D.SLEEP
	match d:
		D.SLEEP:
			print("uyandı")
			d = D.ATTACK
		D.ATTACK:
			print("vurdu")
	print(d)`,
        ['uyandı\n1', 'uyandı\nvurdu\n1', 'uyandı\n0', 'vurdu\n1'],
        '[[match]] tek dal çalıştırıp çıkar. Durum içeride değişse de yeni dal ancak bir sonraki karede sıraya girer.',
      ],
    ],
    h: [
      [
        `
extends Node

enum D { RIGHT, STUNNED, DEAD }
var d = D.RIGHT

func change_state(new_state):
	if new_state == D.DEAD:
		return
	d = new_state

func _ready():
	change_state(D.DEAD)
	change_state(D.STUNNED)
	print(D.keys()[d])`,
        7,
        '\tif d == D.DEAD:',
        'DEAD',
        'Kural "ölü olan başka duruma geçemez" olmalı, yani şimdiki duruma bakmalısın. Bu haliyle ölmek yasak ve düşman ölümsüz.',
      ],
      [
        `
extends Node

enum D { STOP, RUN }
var d = D.RUN

func speed():
	if d == "RUN":
		return 300
	return 0

func _ready():
	print(speed())`,
        7,
        '\tif d == D.RUN:',
        '300',
        'Enum arkada sayıdır, [[d]] burada 1. Onu "RUN" yazısıyla karşılaştıramazsın, adını [[D.RUN]] diye ver.',
      ],
    ],
    k: [
      [
        'Kapı 1 saniyede açılıyor. `update(delta)`: durum `OPENING` ise `counter` artsın, 1.0 olunca (ya da geçince) durum `OPEN` olsun. Diğer durumlarda hiçbir şey yapma.',
        `
enum Door { CLOSED, OPENING, OPEN }
var door = Door.CLOSED
var counter = 0.0

func update(delta: float) -> void:
	pass`,
        `
enum Door { CLOSED, OPENING, OPEN }
var door = Door.CLOSED
var counter = 0.0

func update(delta: float) -> void:
	if door == Door.OPENING:
		counter += delta
		if counter >= 1.0:
			door = Door.OPEN`,
        [
          ['door = Door.OPENING\nupdate(0.5)\nreturn door', 'Door.OPENING', '0.5 sn: hâlâ açılıyor'],
          ['door = Door.OPENING\nupdate(0.5)\nupdate(0.5)\nreturn door', 'Door.OPEN', '1 sn: açık'],
          ['update(5.0)\nreturn [door, counter]', '[Door.CLOSED, 0.0]', 'Kapalı kapı kendi kendine açılmaz'],
        ],
      ],
      [
        'Sersemken ve ölüyken tuşlar çalışmasın. `input_enabled(d)` diğer durumlarda `true` döndürsün.',
        `
enum D { STOP, RUN, STUNNED, DEAD }

func input_enabled(d: D) -> bool:
	return true`,
        `
enum D { STOP, RUN, STUNNED, DEAD }

func input_enabled(d: D) -> bool:
	return d != D.STUNNED and d != D.DEAD`,
        [
          ['input_enabled(D.STOP)', 'true'],
          ['input_enabled(D.RUN)', 'true'],
          ['input_enabled(D.STUNNED)', 'false'],
          ['input_enabled(D.DEAD)', 'false'],
        ],
      ],
    ],
  });

  E('dusman', {
    c: [
      [
        `
extends Node

func _ready():
	var x = 90
	var direction = 1
	for frame in range(3):
		x += direction * 10
		if x >= 100:
			direction = -1
	print(x)`,
        ['80', '120', '100', '90'],
        "İlk karede 100'e varır ve yönü döner. Sonra 90, 80. Uçurumun kenarından dönen devriye tam olarak bu.",
      ],
      [
        `
extends Node

func _ready():
	print(sign(30 - 50))
	print(sign(50 - 50))`,
        ['-1\n0', '-20\n0', '1\n0', '-1\n1'],
        '[[sign]] sadece işareti verir: oyuncu solda, -1. Düşman oyuncunun tam üstündeyse yön 0 olur ve yerinde durur.',
      ],
    ],
    h: [
      [
        `
extends Node

func can_see(difference):
	return difference.x < 160 or difference.y < 48

func _ready():
	print(can_see(Vector2(20, 300)))
	print(can_see(Vector2(20, 10)))`,
        4,
        '\treturn difference.x < 160 and difference.y < 48',
        'false\ntrue',
        'Oyuncu 300 piksel aşağıdaki katta. [[or]] ile yatayda yakın olması yetiyor ve düşman tavandan görüyor. Hem yakın hem aynı katta olmalı.',
      ],
      [
        `
extends Node

func nearby(my_pos, player):
	return player - my_pos < 160

func _ready():
	print(nearby(900, 100))
	print(nearby(100, 200))`,
        4,
        '\treturn abs(player - my_pos) < 160',
        'false\ntrue',
        "Oyuncu soldaysa fark eksi çıkar (-800) ve hep 160'tan küçüktür. [[abs]] işareti atar, geriye uzaklık kalır.",
      ],
    ],
    k: [
      [
        'Düşman arkasını görmesin. `direction` baktığı taraf (1 sağ, -1 sol). `is_in_front`, oyuncu o taraftaysa `true` döndürsün.',
        `
func is_in_front(direction, my_x, player_x) -> bool:
	return player_x > my_x`,
        `
func is_in_front(direction, my_x, player_x) -> bool:
	return (player_x - my_x) * direction > 0`,
        [
          ['is_in_front(1, 100.0, 300.0)', 'true'],
          ['is_in_front(1, 100.0, 20.0)', 'false'],
          ['is_in_front(-1, 100.0, 20.0)', 'true'],
          ['is_in_front(-1, 100.0, 300.0)', 'false'],
        ],
      ],
      [
        'Adil düşman vurmadan önce haber verir. Saldırının başından beri geçen süreye göre: 0.4\'ten önce `"hazirlik"`, 0.6\'dan önce `"strike"`, 1.0\'dan önce `"dinlen"`, sonrası `"finished"`.',
        `
func phase(duration: float) -> String:
	return "hazirlik"`,
        `
func phase(duration: float) -> String:
	if duration < 0.4:
		return "hazirlik"
	elif duration < 0.6:
		return "strike"
	elif duration < 1.0:
		return "dinlen"
	return "finished"`,
        [
          ['phase(0.1)', '"hazirlik"'],
          ['phase(0.5)', '"strike"'],
          ['phase(0.8)', '"dinlen"'],
          ['phase(1.0)', '"finished"'],
        ],
      ],
    ],
  });

  E('yumusat', {
    c: [
      [
        `
extends Node

func _ready():
	for t in [0.0, 0.5, 1.0]:
		print(lerp(0.0, 80.0, t * t))`,
        ['0.0\n20.0\n80.0', '0.0\n40.0\n80.0', '0.0\n60.0\n80.0'],
        'Sürenin yarısında yolun sadece çeyreği gidilmiş (0.5 × 0.5 = 0.25). Yavaş başlar, sonda hızlanır.',
      ],
      [
        `
extends Node

func _ready():
	var t = 1.5
	print(lerp(0.0, 100.0, t))
	print(lerp(0.0, 100.0, clampf(t, 0.0, 1.0)))`,
        ['150.0\n100.0', '100.0\n100.0', '150.0\n150.0'],
        "[[lerp]] kendini durdurmaz, t 1'i geçerse hedefi de geçer. Süre dolunca panel ekrandan taşmasın diye t'yi sıkıştır.",
      ],
    ],
    h: [
      [
        `
extends Node

func panel_x(elapsed, duration):
	var t = duration / elapsed
	return lerp(0.0, 300.0, t)

func _ready():
	print(panel_x(1.0, 2.0))`,
        4,
        '\tvar t = elapsed / duration',
        '150.0',
        'İki saniyelik kaymanın birinci saniyesindesin, oran 0.5 olmalı. Ters bölünce 2 çıkar ve panel ekranın dışına fırlar.',
      ],
      [
        `
extends Node

func approach(x, target):
	return lerp(target, x, 0.25)

func _ready():
	print(approach(0.0, 100.0))`,
        4,
        '\treturn lerp(x, target, 0.25)',
        '25.0',
        "[[lerp]] önce nereden, sonra nereye gideceğini sorar. Ters yazınca tek karede yolun dörtte üçünü atlayıp 75'e varıyor.",
      ],
    ],
    k: [
      [
        "Hasar yazısı 1 saniye net dursun, sonraki 0.5 saniyede sönsün. `opacity(elapsed)` 1.0'dan 0.0'a insin, bu aralığın dışına çıkmasın.",
        `
func opacity(elapsed: float) -> float:
	return 1.0`,
        `
func opacity(elapsed: float) -> float:
	var a = remap(elapsed, 1.0, 1.5, 1.0, 0.0)
	return clampf(a, 0.0, 1.0)`,
        [
          ['opacity(0.3)', '1.0'],
          ['opacity(1.25)', '0.5'],
          ['opacity(3.0)', '0.0'],
        ],
      ],
      [
        "Asansör yavaş kalksın, yavaş dursun. `smooth(t)`: `t` 0.5'ten küçükse `2 * t * t`, değilse `1 - 2 * (1 - t) * (1 - t)`.",
        `
func smooth(t: float) -> float:
	return t`,
        `
func smooth(t: float) -> float:
	if t < 0.5:
		return 2 * t * t
	return 1 - 2 * (1 - t) * (1 - t)`,
        [
          ['smooth(0.0)', '0.0'],
          ['smooth(0.25)', '0.125'],
          ['smooth(0.5)', '0.5'],
          ['smooth(0.75)', '0.875'],
          ['smooth(1.0)', '1.0'],
        ],
      ],
    ],
  });

  E('kamera', {
    c: [
      [
        `
extends Node

func _ready():
	var camera_x = 500
	var player_x = 620
	# ekran 640 px, kamera ortada
	var left_edge = camera_x - 320
	print(player_x - left_edge)`,
        ['440', '120', '300', '620'],
        "Ekranın solu dünyada 180'e denk gelir, oyuncu ondan 440 piksel sağda. Can barını düşmanın üstüne koyarken bu hesabı yaparsın.",
      ],
      [
        `
extends Node

func _ready():
	for s in [1.0, 0.5]:
		print(14 * s * s)`,
        ['14.0\n3.5', '14.0\n7.0', '14.0\n14.0'],
        'Sarsıntının karesi alınınca yarım güç dörtte bire iner. Küçük darbeler hafif kalır, büyükler sahiden sallar.',
      ],
    ],
    h: [
      [
        `
extends Node

func look_ahead(x, speed):
	return x - speed * 0.5

func _ready():
	print(look_ahead(100.0, 200.0))`,
        4,
        '\treturn x + speed * 0.5',
        '200.0',
        'Oyuncu sağa koşuyor ama kamera sola kaçmış, önünü göremiyor. Kamera hızla aynı yöne kaymalı.',
      ],
      [
        `
extends Node

func explosion(shake, power):
	return shake + power

func _ready():
	print(explosion(0.25, 0.5))
	print(explosion(0.75, 0.5))`,
        4,
        '\treturn min(shake + power, 1.0)',
        '0.75\n1.0',
        "Üst üste patlamalarda sarsıntı büyüdükçe büyür, ekran okunmaz olur. Tavanı 1.0'da tut.",
      ],
    ],
    k: [
      [
        "Oyuncu ortada küçük adımlar atınca kamera kıpırdamasın. Oyuncu kameradan 40 pikselden fazla uzaklaşırsa kamera, arada tam 40 kalacak kadar kaysın. Kameranın yeni x'ini döndür.",
        `
func dead_zone(cam: float, x: float) -> float:
	return x`,
        `
func dead_zone(cam: float, x: float) -> float:
	if x > cam + 40:
		return x - 40
	if x < cam - 40:
		return x + 40
	return cam`,
        [
          ['dead_zone(100.0, 120.0)', '100.0'],
          ['dead_zone(100.0, 200.0)', '160.0'],
          ['dead_zone(100.0, 10.0)', '50.0'],
        ],
      ],
      [
        'Ekranda görünmeyen düşmanı boşuna çalıştırma. Ekran 640 piksel geniş, kamera ortada. `is_on_screen`, düşman görünüyorsa (kenarlar dahil) `true` döndürsün.',
        `
func is_on_screen(x, cam_x) -> bool:
	return x <= cam_x + 320`,
        `
func is_on_screen(x, cam_x) -> bool:
	return abs(x - cam_x) <= 320`,
        [
          ['is_on_screen(600.0, 500.0)', 'true'],
          ['is_on_screen(900.0, 500.0)', 'false'],
          ['is_on_screen(100.0, 500.0)', 'false'],
          ['is_on_screen(180.0, 500.0)', 'true'],
        ],
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
