/* how_it_works.js — "Nasıl çalışıyor?" adımı: yeni konu açan derslerde tahmin sorusuyla görev arasında gelir.
   kod: kısa ve çalışan bir örnek, dersin çözümü değildir. cikti: ekrana yazdığı, sahne isteyen örnekte null.
   adim: [ilk satır, son satır, metin]. Her "Devam"da o satırlar yanar, çıktı son adımda görünür. Örnek, görevin istediği yeni yazımların hepsini gösterir ama çözümü vermez. İngilizcesi src/i18n/en içinde dersin "nasil" listesinde.
   tests/questions/test_how_it_works.js kodu çalıştırır, uzunlukları ve İngilizcesini denetler. */
(function (root) {
  'use strict';
  root.NASIL = {
    paralar: {
      kod: `var arrows = 3

func _ready():
	arrow_found()
	arrow_found()
	print(arrows)

func arrow_found():
	arrows += 2`,
      cikti: '7',
      adim: [
        [1, 1, '<code>arrows</code> adında bir değişken açılıyor. Başta 3 ok var.'],
        [
          3,
          4,
          'Oyun açılınca <code>_ready</code> içindeki satırlar sırayla çalışır. İlk satırda bir ok demeti buldun: aşağıdaki <code>arrow_found</code> fonksiyonu çalışır.',
        ],
        [8, 9, '<code>+=</code> eldeki sayının üstüne ekler. 3 ok vardı, 5 oldu.'],
        [5, 5, 'İkinci demet. Aynı fonksiyon bir daha çalışır, 5 ok 7 olur.'],
        [6, 6, 'Ekrana 7 yazar. İki demetin okları da sayıldı.'],
      ],
    },
    yerde: {
      kod: `func _ready():
	var health = 3
	var has_potion = true
	if health < 5:
		if has_potion:
			print("drink potion")
	print("keep walking")`,
      cikti: 'drink potion\nkeep walking',
      adim: [
        [2, 3, 'Oyuncunun canı 3, çantasında iksir var. <code>true</code> "evet" demek.'],
        [4, 4, "İlk soru: can 5'ten az mı? Evet. Bu yüzden altındaki, bir tab içerideki satıra geçilir."],
        [5, 5, 'İkinci soru, ilkinin içinde duruyor: iksir var mı? Buraya ancak ilk cevap evetse gelinir.'],
        [6, 6, 'Bu satır iki tab içeride, yani iki sorunun da içinde. İksir olmasaydı bu satır atlanırdı.'],
        [7, 7, 'Bu satır <code>if</code> satırlarının dışında. Cevaplar ne olursa olsun çalışır.'],
      ],
    },
    firlat: {
      kod: `func _ready():
	open_chest()

func open_chest():
	print("chest opened")
	give_gold(50)

func give_gold(amount):
	print("gold: ", amount)`,
      cikti: 'chest opened\ngold: 50',
      adim: [
        [2, 2, 'Fonksiyonun adını parantezle yazınca o iş yapılır. Burada sandık açılıyor.'],
        [4, 5, 'Kod <code>open_chest</code> içine geçer ve ekrana "chest opened" yazar.'],
        [6, 6, 'Bir fonksiyonun içinden başka bir fonksiyon çağrılıyor. Parantezdeki 50 de onunla gider.'],
        [8, 9, '50 buraya <code>amount</code> adıyla gelir. Ekrana "gold: 50" yazar.'],
      ],
    },
    kare: {
      kod: `func _physics_process(delta):
	velocity.x += 300 * delta
	print(velocity.x)
	move_and_slide()`,
      cikti: null,
      adim: [
        [1, 1, 'Sağa doğru hızlanan bir roket. Godot bu fonksiyonu saniyede 60 kez, yani her karede çağırır.'],
        [
          2,
          2,
          '<code>300 * delta</code> 5 eder. <code>+=</code> bunu eski hızın üstüne ekler, hız her karede 5 artar.',
        ],
        [3, 3, 'Ekrana sırayla 5.0, 10.0, 15.0 yazar. Roket her karede biraz daha hızlı.'],
        [4, 4, 'Buraya kadar roket yerinden oynamadı. Onu bu hızla yürüten satır <code>move_and_slide()</code>.'],
      ],
    },
    merhaba: {
      kod: `func _ready():
	print("Level 1")
	print("Lives: 3")
	print(10 - 4)`,
      cikti: 'Level 1\nLives: 3\n6',
      adim: [
        [
          1,
          1,
          'Oyun açılınca Godot <code>_ready</code> fonksiyonunu bir kez çalıştırır. İçindeki satırlar bir tab içeriden başlar.',
        ],
        [2, 2, 'Tırnak içindeki yazı ekrana olduğu gibi çıkar.'],
        [3, 3, 'Sıra alttaki satırda. Her <code>print</code> yeni bir satıra yazar.'],
        [4, 4, 'Burada tırnak yok. Önce işlem yapılır, sonra sonuç yazılır.'],
      ],
    },
    girdi: {
      kod: `var power = 0

func _physics_process(delta):
	if Input.is_action_just_pressed("ui_accept"):
		print("door opened")
	if Input.is_action_pressed("attack"):
		power += 1
	if Input.is_action_just_released("attack"):
		print("arrow: ", power)
		power = 0`,
      cikti: null,
      adim: [
        [3, 3, 'Bu fonksiyon her karede çalışır. Yani aşağıdaki üç soru saniyede 60 kez sorulur.'],
        [
          4,
          5,
          '<code>is_action_just_pressed</code>: tuşa şimdi mi basıldı? Tuşu basılı tutsan da kapı bir kez açılır.',
        ],
        [6, 7, '<code>is_action_pressed</code>: tuş şu an basılı mı? Basılı tuttuğun her karede yay 1 daha gerilir.'],
        [8, 10, '<code>is_action_just_released</code>: tuş şimdi mi bırakıldı? Ok fırlar, güç sıfırlanır.'],
      ],
    },
    kosul: {
      kod: `func _ready():
	print(advice(20, true))

func advice(health, has_potion):
	if health <= 0:
		return "dead"
	elif health < 30 and has_potion:
		return "heal"
	else:
		return "fight"`,
      cikti: 'heal',
      adim: [
        [
          2,
          2,
          'Can 20. <code>true</code>, çantada iksir olduğunu söylüyor. Ne yapılacağını <code>advice</code> bulacak.',
        ],
        [5, 6, "Önce <code>if</code> satırına bakılır. 20, 0'dan büyük. Şart tutmadığı için altındaki satır atlanır."],
        [
          7,
          7,
          "Sıra <code>elif</code> satırında. <code>and</code>, iki şartın da tutmasını ister. 20, 30'dan küçük ve iksir var.",
        ],
        [8, 8, 'İki şart da tuttu, sonuç "heal" olur.'],
        [9, 10, '<code>else</code>, yukarıdakilerin hiçbiri tutmazsa çalışır. İksir olmasaydı sonuç "fight" olurdu.'],
      ],
    },
    sozluk: {
      kod: `func _ready():
	var bag = {"potion": 2}
	bag["potion"] += 1
	bag["arrow"] = 5
	var item = "sword"
	print(bag.has(item))
	print(bag.get(item, 0))
	bag.erase("arrow")
	print(bag.has("arrow"))`,
      cikti: 'false\n0\nfalse',
      adim: [
        [2, 2, 'Sözlükte her değerin bir adı var. Burada ad "potion", değer 2. Bu ada anahtar (key) denir.'],
        [3, 3, 'Değere adıyla ulaşırsın. İksir sayısı 3 oldu.'],
        [4, 4, 'Çantada "arrow" yoktu, bu satır onu ekler. Olsaydı sayısı 5 olarak değişirdi.'],
        [
          5,
          6,
          '<code>has</code>, bu ad çantada var mı diye bakar. Ad bir değişkendeyse tırnak koymazsın. Kılıç yok, <code>false</code> yazar.',
        ],
        [7, 7, '<code>get</code> değeri verir. Ad çantada yoksa virgülden sonraki sayıyı alırsın, burada 0.'],
        [8, 9, '<code>erase</code>, "arrow" kaydını siler. Artık <code>has</code> ona da <code>false</code> der.'],
      ],
    },
    sinyal: {
      kod: `signal door_opened(number)

func _ready():
	door_opened.connect(turn_on_lamp)
	open_door(3)

func open_door(number):
	door_opened.emit(number)

func turn_on_lamp(number):
	print("lamp ", number)`,
      cikti: 'lamp 3',
      adim: [
        [
          1,
          1,
          "Önce signal'i tanımlarsın. Adı <code>door_opened</code>. Parantezdeki <code>number</code>, haberle birlikte giden değer.",
        ],
        [
          4,
          4,
          "<code>connect</code>, <code>turn_on_lamp</code> fonksiyonunu signal'e bağlar. Fonksiyon şimdi çalışmaz, haberi bekler. Bu yüzden adından sonra parantez yok.",
        ],
        [5, 5, '3 numaralı kapı açılıyor.'],
        [
          7,
          8,
          '<code>emit</code> haberi gönderir, kapının numarası da onunla gider. Gidecek değer yoksa parantezin içi boş kalır: <code>emit()</code>.',
        ],
        [10, 11, 'Haber gelince <code>turn_on_lamp</code> çalışır ve ekrana "lamp 3" yazar.'],
      ],
    },
    kutu: {
      kod: `func _ready():
	var health = 100
	health = health - 30
	health -= 30
	health += 5
	print(health)`,
      cikti: '45',
      adim: [
        [2, 2, '<code>var</code> bir değişken açar. Adı <code>health</code>, içindeki değer 100.'],
        [3, 3, 'Önce sağ taraf hesaplanır: 100 eksi 30. Sonuç <code>health</code> içine konur, artık 70.'],
        [4, 4, '<code>-=</code> aynı işin kısa yazımı. 30 daha çıkar, 40 kalır.'],
        [5, 6, '<code>+=</code> ekler. Ekrana değişkenin son değeri yazılır.'],
      ],
    },
    degisken: {
      kod: `func _ready():
	var result = heal(90, 20)
	print(result)

func heal(health, amount):
	return min(health + amount, 100)`,
      cikti: '100',
      adim: [
        [2, 2, '<code>heal</code> fonksiyonu 90 ve 20 ile çağrılıyor.'],
        [5, 5, 'Değerler parantezdeki adlara sırayla geçer: <code>health</code> 90, <code>amount</code> 20 olur.'],
        [
          6,
          6,
          'Toplam 110 eder. <code>min</code> iki sayıdan küçüğünü seçer, burada 100. Büyüğünü seçmek için <code>max</code> kullanılır.',
        ],
        [2, 3, '<code>return</code> sonucu çağrıldığı yere gönderir. <code>result</code> artık 100.'],
      ],
    },
    dongu: {
      kod: `func _ready():
	var list = []
	for i in range(1, 4):
		list.append(i + 10)
	print(list)`,
      cikti: '[11, 12, 13]',
      adim: [
        [2, 2, 'Köşeli parantez boş bir liste açar.'],
        [
          3,
          3,
          "<code>range(1, 4)</code> 1, 2 ve 3'ü verir. Son sayı dahil değil. <code>i</code> her turda sıradaki sayı olur.",
        ],
        [4, 4, 'İçerideki satır her turda bir kez çalışır. <code>append</code> değeri listenin sonuna ekler.'],
        [5, 5, 'Bu satır içeride değil, döngü bitince bir kez çalışır.'],
      ],
    },
    while: {
      kod: `func _ready():
	var slimes = 1
	while slimes < 20:
		slimes *= 3
	print(slimes)`,
      cikti: '27',
      adim: [
        [2, 2, 'Başta 1 slime var.'],
        [3, 3, "<code>while</code> her turdan önce şarta bakar. 1, 20'den küçük, içeri girilir."],
        [4, 4, '<code>*=</code> çarpar. Slime sayısı 3 olur, sonraki turda 9, sonra 27.'],
        [3, 5, "27, 20'den küçük değil. Şart tutmadığı için döngü biter ve alttaki satıra geçilir."],
      ],
    },
    intfloat: {
      kod: `func _ready():
	print(7 / 2)
	print(7 / 2.0)
	var total = 7
	print(float(total) / 2)`,
      cikti: '3\n3.5\n3.5',
      adim: [
        [2, 2, 'İki sayı da tam sayı (<code>int</code>). Sonuç da tam sayı olur, virgülden sonrası atılır.'],
        [3, 3, 'Sayılardan biri ondalıklıysa (<code>float</code>) sonuç da ondalıklı olur. 2 yerine 2.0 yazmak yeter.'],
        [4, 5, 'Değer bir değişkendeyse <code>float()</code> ile çevirirsin. Bölmeden önce çevirmen gerekir.'],
      ],
    },
    metin: {
      kod: `func _ready():
	var level = 3
	print("Floor " + str(level))
	print("Floor %d" % level)
	print("Floor %d, room %d" % [level, 8])`,
      cikti: 'Floor 3\nFloor 3\nFloor 3, room 8',
      adim: [
        [3, 3, '<code>str</code> sayıyı yazıya çevirir. Artık <code>+</code> iki yazıyı birleştirebilir.'],
        [4, 4, '<code>%d</code> sayının geleceği yeri gösterir. Yazıdan sonraki <code>%</code> sayıyı oraya koyar.'],
        [5, 5, 'İki sayı varsa iki <code>%d</code> yazarsın ve sayıları köşeli parantez içinde sırayla verirsin.'],
      ],
    },
    match: {
      kod: `func _ready():
	print(price("bow"))

func price(item):
	match item:
		"sword":
			return 10
		"bow", "slingshot":
			return 6
		_:
			return 1`,
      cikti: '6',
      adim: [
        [5, 5, '<code>match</code>, <code>item</code> değerini alttaki seçeneklerle sırayla karşılaştırır.'],
        [6, 7, '"bow", "sword" ile aynı değil. Bu kısım atlanır.'],
        [8, 9, 'Virgülle birden çok seçenek yazabilirsin. "bow" burada, sonuç 6 olur.'],
        [10, 11, '<code>_</code> yukarıdakilerin hiçbiri uymazsa çalışır.'],
      ],
    },
    vektor: {
      kod: `func _ready():
	var hero = Vector2(0, 0)
	var coin = Vector2(30, 40)
	print(hero.distance_to(coin))
	var direction = hero.direction_to(coin)
	print(direction)
	print(hero + direction * 10)`,
      cikti: '50.0\n(0.6, 0.8)\n(6.0, 8.0)',
      adim: [
        [2, 3, '<code>Vector2</code> bir konumun x ve y değerini birlikte tutar.'],
        [4, 4, '<code>distance_to</code> iki nokta arasındaki uzaklığı verir.'],
        [5, 6, "<code>direction_to</code> karakterden paraya doğru olan yönü verir. Bu yönün uzunluğu 1'dir."],
        [7, 7, 'Yönü 10 ile çarpıp konuma eklersen paraya doğru 10 piksel gidersin.'],
      ],
    },
    dizi: {
      kod: `func _ready():
	var health = [30, 0, 12]
	print(health[0])
	print(health.size())
	for h in health:
		if h == 0:
			print("down")`,
      cikti: '30\n3\ndown',
      adim: [
        [2, 2, 'Bu dizide üç karakterin canı var.'],
        [3, 3, "Sayma 0'dan başlar. İlk eleman <code>health[0]</code>, ikincisi <code>health[1]</code>."],
        [4, 4, '<code>size()</code> kaç eleman olduğunu verir.'],
        [
          5,
          7,
          '<code>for</code> elemanları sırayla gezer. <code>h</code> her turda sıradaki can olur, <code>if</code> de o cana bakar.',
        ],
      ],
    },
    filtre: {
      kod: `func _ready():
	var a = [4, 12, 7]
	print(a.filter(func(x): return x > 5))
	print(a.map(func(x): return x + 1))
	print(a)`,
      cikti: '[12, 7]\n[5, 13, 8]\n[4, 12, 7]',
      adim: [
        [
          3,
          3,
          '<code>func(x): return x &gt; 5</code> adı olmayan küçük bir fonksiyon. <code>x</code> sırayla her eleman olur.',
        ],
        [3, 3, '<code>filter</code> bu fonksiyon <code>true</code> verirse elemanı alır. 4 elenir.'],
        [4, 4, '<code>map</code> her elemanın yerine fonksiyonun verdiği değeri koyar.'],
        [5, 5, 'İkisi de yeni bir dizi verir. <code>a</code> değişmedi.'],
      ],
    },
    sayma: {
      kod: `func _ready():
	var words = "go  up".split(" ", false)
	print(words)
	var stock = {"potion": 2, "arrow": 9}
	for item in stock:
		print(item, " ", stock[item])`,
      cikti: '["go", "up"]\npotion 2\narrow 9',
      adim: [
        [2, 3, '<code>split</code> metni boşluklardan böler. <code>false</code>, aradaki boş parçaları atar.'],
        [4, 4, 'Bu sözlükte her eşyanın sayısı var.'],
        [5, 5, 'Sözlüğü <code>for</code> ile gezersen sırayla anahtarlar gelir: önce "potion", sonra "arrow".'],
        [6, 6, 'Değeri okumak için anahtarı köşeli parantezde kullanırsın.'],
      ],
    },
    sinif: {
      kod: `class Bat:
	var health: int
	func _init(h: int):
		health = h
	func hit(n: int):
		health -= n

func _ready():
	var a = Bat.new(5)
	var b = Bat.new(9)
	a.hit(2)
	print(a.health, " ", b.health)`,
      cikti: '3 9',
      adim: [
        [1, 2, '<code>class</code> bir yarasada neler olacağını yazar. Burada her yarasanın bir canı var.'],
        [9, 9, '<code>Bat.new(5)</code> bu tarife göre yeni bir yarasa yapar.'],
        [
          3,
          4,
          '<code>new</code> çalışınca <code>_init</code> çağrılır. Parantezdeki 5 buraya gelir ve yarasanın canı olur.',
        ],
        [10, 10, 'Bu ikinci bir yarasa, canı 9.'],
        [
          5,
          6,
          'Sınıfın içine fonksiyon da yazabilirsin. <code>hit</code>, hangi yarasa için çağrılırsa onun canını azaltır.',
        ],
        [
          11,
          12,
          'Bir yarasanın fonksiyonuna ve değişkenine noktayla ulaşırsın. <code>a</code> hasar aldı, <code>b</code> değişmedi.',
        ],
      ],
    },
    durum: {
      kod: `enum Light { RED, GREEN }
var light := Light.RED

func _ready():
	change()
	print(Light.keys()[light])

func change():
	match light:
		Light.RED:
			light = Light.GREEN
		Light.GREEN:
			light = Light.RED`,
      cikti: 'GREEN',
      adim: [
        [1, 1, '<code>enum</code> olabilecek durumların listesidir. Lamba ya kırmızı ya yeşil.'],
        [2, 2, 'Şu anki durum tek bir değişkende durur. İçinde aynı anda iki durum olamaz.'],
        [9, 11, '<code>match</code> şu anki duruma bakar. Lamba kırmızıysa yeşile geçer.'],
        [12, 13, 'Her durumun kendi kısmı var ve bir seferde yalnızca biri çalışır.'],
        [6, 6, '<code>light</code> aslında bir sayı. Adını yazdırmak için <code>keys()</code> listesinden okursun.'],
      ],
    },
    yumusat: {
      kod: `func _ready():
	print(lerpf(0.0, 100.0, 0.25))
	print(clampf(7.0, 0.0, 1.0))
	print(Color.BLACK.lerp(Color.WHITE, 0.5))
	var delta = 0.1
	var ratio = 1.0 - exp(-5.0 * delta)
	print(roundi(ratio * 100))`,
      cikti: '25.0\n1.0\n(0.5, 0.5, 0.5, 1.0)\n39',
      adim: [
        [2, 2, '<code>lerpf</code> ilk sayıdan ikinciye doğru verdiğin oran kadar gider. 0.25 yolun dörtte biri.'],
        [3, 3, '<code>clampf</code> sayıyı iki sınırın arasında tutar. 7, en fazla 1 olabilir.'],
        [
          4,
          4,
          'Renklerin de <code>lerp</code> fonksiyonu var. Siyahtan beyaza yarı yol gridir. Ekrana grinin sayıları yazılır.',
        ],
        [5, 6, 'Bu formül geçen süreye göre bir oran verir. 5 hız, <code>delta</code> geçen süre.'],
        [7, 7, "0.1 saniyede kalan yolun yaklaşık yüzde 39'u gidilir. Bu oran <code>lerpf</code> içinde kullanılır."],
      ],
    },
    tipler: {
      kod: `var names: Array[String] = []

func _ready():
	add("Ada")
	print(names)

func add(name: String) -> void:
	names.append(name)`,
      cikti: '["Ada"]',
      adim: [
        [1, 1, '<code>Array[String]</code> içine yalnızca metin girebilen bir dizidir.'],
        [7, 7, '<code>name: String</code> bu fonksiyona metin verilmesi gerektiğini söyler.'],
        [
          7,
          7,
          '<code>-&gt; void</code> fonksiyonun bir değer vermediğini söyler. Verseydi buraya tipi yazılırdı: <code>-&gt; int</code>.',
        ],
        [4, 4, '<code>add(5)</code> yazsaydın Godot oyunu başlatmadan bu satırı gösterirdi.'],
      ],
    },
    referans: {
      kod: `func _ready():
	var a = {"bag": ["torch"]}
	var b = a
	var c = a.duplicate()
	var d = a.duplicate(true)
	a["bag"].append("key")
	print(b["bag"].size())
	print(c["bag"].size())
	print(d["bag"].size())`,
      cikti: '2\n2\n1',
      adim: [
        [3, 3, '<code>=</code> kopya çıkarmaz. <code>a</code> ve <code>b</code> aynı sözlüğün iki adı.'],
        [4, 4, '<code>duplicate()</code> yeni bir sözlük verir ama içindeki <code>bag</code> dizisi hâlâ ortak.'],
        [5, 5, '<code>duplicate(true)</code> içindekileri de kopyalar.'],
        [6, 6, "<code>a</code>'nın çantasına bir anahtar ekleniyor."],
        [
          7,
          9,
          "<code>b</code> ve <code>c</code>'nin çantasında da anahtar çıktı. <code>d</code>'nin çantası ayrı olduğu için değişmedi.",
        ],
      ],
    },
    ozellik: {
      kod: `var sound := 5:
	set(value):
		sound = clampi(value, 0, 10)

var silent: bool:
	get:
		return sound == 0

func _ready():
	sound = -3
	print(sound, " ", silent)`,
      cikti: '0 true',
      adim: [
        [10, 10, 'Buradan <code>sound</code> değişkenine -3 yazılıyor.'],
        [
          2,
          3,
          'Değer yazılınca <code>set</code> çalışır, gelen sayı <code>value</code> olur. <code>clampi</code> onu 0 ile 10 arasında tutar.',
        ],
        [5, 7, '<code>silent</code> okununca <code>get</code> çalışır ve cevabı o anda hesaplar.'],
        [11, 11, '<code>sound</code> 0 oldu, bu yüzden <code>silent</code> da <code>true</code>.'],
      ],
    },
    kalitim: {
      kod: `class Door:
	var sound: String
	func _init(s): sound = s
	func open(): return sound

class IronDoor extends Door:
	func _init(): super("creak")
	func open(): return super() + " boom"

func _ready():
	for d in [Door.new("click"), IronDoor.new()]:
		print(d.open())`,
      cikti: 'click\ncreak boom',
      adim: [
        [1, 4, '<code>Door</code> sıradan bir kapı. Sesi kurulurken verilir, <code>open</code> o sesi döndürür.'],
        [6, 6, '<code>extends Door</code>, demir kapının kapıdaki her şeyi aldığını söyler.'],
        [
          7,
          7,
          '<code>_init</code> içindeki <code>super("creak")</code>, kapının <code>_init</code> fonksiyonunu bu sesle çağırır.',
        ],
        [
          8,
          8,
          'Demir kapı <code>open</code> fonksiyonunu değiştiriyor. Buradaki <code>super()</code> kapının <code>open</code> fonksiyonunu çağırır.',
        ],
        [11, 12, 'Aynı satır iki kapı için de çalışır. Her kapı kendi sesini verir.'],
      ],
    },
    bilesen: {
      kod: `class Cell:
	signal empty
	func drain(): empty.emit()

class Lamp:
	var cell := Cell.new()
	func _init(number):
		cell.empty.connect(off.bind(number))
	func off(number): print("off ", number)

func _ready():
	var lamp = Lamp.new(3)
	lamp.cell.drain()`,
      cikti: 'off 3',
      adim: [
        [1, 3, '<code>Cell</code> bir pil. Lambayı bilmez, bitince haber verir.'],
        [6, 6, 'Lamba pili içinde taşır. Aynı pili fener de kullanabilir.'],
        [
          8,
          8,
          'Lamba pilin haberini dinler. <code>bind(number)</code> lambanın numarasını da <code>off</code> fonksiyonuna verir.',
        ],
        [12, 13, '3 numaralı lambanın pili bitiyor. Haber gelince <code>off</code> çalışır.'],
      ],
    },
    kaynak: {
      kod: `class ItemData extends Resource:
	@export var price: int = 10

func _ready():
	var a := ItemData.new()
	var b = a
	b.price = 25
	print(a.price)
	print(ItemData.new().price)`,
      cikti: '25\n10',
      adim: [
        [1, 1, '<code>Resource</code> bir şeyin bilgilerini tutar, burada bir eşyanın.'],
        [2, 2, '<code>@export</code> bu bilgiyi Inspector panelinden de değiştirebilmeni sağlar.'],
        [5, 6, '<code>a</code> yeni bir bilgi nesnesi. <code>b</code> ise onun ikinci adı, ayrı bir nesne değil.'],
        [7, 8, "Fiyat <code>b</code> üzerinden değişti ama <code>a</code>'da da 25 çıktı."],
        [9, 9, '<code>new()</code> ile yapılan ayrı bir nesnedir, fiyatı hâlâ 10.'],
      ],
    },
    agac: {
      kod: `@onready var door: Node2D = $House/Door
@onready var title: Label = %Title

func _ready():
	title.text = "Village"
	print(door.position)
	print(door.global_position)
	print(get_child_count())`,
      cikti: null,
      adim: [
        [
          1,
          1,
          "<code>$House/Door</code>, bu node'un altındaki <code>House</code> içinde duran <code>Door</code> node'unu bulur.",
        ],
        [
          1,
          1,
          '<code>@onready</code> bu satırı sahne hazır olunca çalıştırır. Daha erken çalışsaydı kapıyı bulamazdı.',
        ],
        [2, 2, "<code>%Title</code> sahnede benzersiz adı olan bir node'dur. Yeri değişse de bulunur."],
        [5, 5, '<code>Label</code> ekranda yazı gösterir. Yazısı <code>text</code> içinde durur.'],
        [6, 7, '<code>position</code> kapının eve göre yeri, <code>global_position</code> ise haritadaki yeri.'],
        [8, 8, '<code>get_child_count()</code> doğrudan çocukları sayar. Çocukların çocukları dahil değil.'],
      ],
    },
    govde: {
      kod: `func _ready():
	var bell = Area2D.new()
	add_child(bell)
	bell.body_entered.connect(_on_bell_touched)

func _on_bell_touched(body):
	if body != $Player:
		return
	print("ding")
	$Rope.queue_free()`,
      cikti: null,
      adim: [
        [2, 2, '<code>Area2D</code> yolu kapatmaz, içine gireni fark eder.'],
        [
          2,
          2,
          'Yolu kapatan üç node var. Oyundaki kaya <code>StaticBody2D</code>, oyuncu <code>CharacterBody2D</code>, tekme atılan top <code>RigidBody2D</code> olur.',
        ],
        [3, 3, 'Kodda yapılan node, <code>add_child</code> ile sahneye eklenince oyunda yer alır.'],
        [4, 4, 'Zile bir şey değince <code>_on_bell_touched</code> çalışacak.'],
        [6, 8, '<code>body</code> zile değen node. Oyuncu değilse fonksiyon burada biter.'],
        [10, 10, "<code>queue_free()</code> node'u kare sonunda siler. Burada ip gidiyor."],
      ],
    },
    yasam: {
      kod: `func _ready():
	var friend = Node2D.new()
	print(is_instance_valid(friend))
	friend.free()
	print(is_instance_valid(friend))
	queue_free()
	print("still here")

func _exit_tree():
	print("bye")`,
      cikti: 'true\nfalse\nstill here\nbye',
      adim: [
        [
          2,
          3,
          '<code>is_instance_valid</code> nesne hâlâ var mı diye sorar. Node yeni yapıldı, sonuç <code>true</code>.',
        ],
        [
          4,
          5,
          '<code>free()</code> onu hemen siler. Değişken duruyor ama içindeki nesne yok, sonuç <code>false</code>.',
        ],
        [6, 7, '<code>queue_free()</code> kare sonunu bekler. Bu yüzden alttaki satır yine çalışır.'],
        [9, 10, 'Node ağaçtan çıkarken <code>_exit_tree</code> çalışır.'],
      ],
    },
    grup: {
      kod: `func _ready():
	var tree = get_tree()
	for coin in tree.get_nodes_in_group("coins"):
		coin.taken.connect(_on_coin_taken)
	tree.call_group("coins", "glow", true)

func _on_coin_taken():
	print("+1")`,
      cikti: null,
      adim: [
        [
          2,
          3,
          '<code>get_nodes_in_group</code>, "coins" grubundaki bütün node\'ları bir dizide verir. Kaç tane olduğunu bilmen gerekmez.',
        ],
        [4, 4, "Her paranın signal'ine tek tek bağlanıyorsun. Para seni bilmez, sen onu dinlersin."],
        [
          5,
          5,
          '<code>call_group</code> gruptaki herkeste aynı fonksiyonu çağırır. Burada hepsinde <code>glow(true)</code> çalışır.',
        ],
        [7, 8, 'Hangi para alınırsa alınsın bu fonksiyon çalışır.'],
      ],
    },
    katman: {
      kod: `# 1: walls   2: player   3: ghosts
func _ready():
	$Ghost.set_collision_layer_value(3, true)
	$Arrow.set_collision_mask_value(1, true)
	$Arrow.set_collision_mask_value(3, false)`,
      cikti: null,
      adim: [
        [1, 1, 'Katmanların numarası var. Hangi numaranın ne olduğuna sen karar verirsin.'],
        [3, 3, "<code>layer</code>, node'un hangi katmanda olduğunu söyler. Hayalet 3. katmanda."],
        [4, 4, "<code>mask</code>, node'un hangi katmanlara baktığını söyler. Ok duvarlara bakıyor, onlara çarpar."],
        [5, 5, '<code>false</code> bakmayı kapatır. Ok artık hayaletlerin içinden geçer.'],
      ],
    },
    bekle: {
      kod: `func _ready():
	for i in range(3, 0, -1):
		print(i)
	await get_tree().create_timer(1.0).timeout
	var tw := create_tween()
	tw.tween_property($Door, "position",
		Vector2(0, 50), 0.5)
	await tw.finished
	print("open")`,
      cikti: null,
      adim: [
        [2, 3, "<code>range</code>'in üçüncü sayısı adımdır. -1 olunca geriye sayar: 3, 2, 1."],
        [
          4,
          4,
          '<code>create_timer</code> bir saniyelik sayaç kurar. <code>await</code> bu fonksiyonu sayaç bitene kadar bekletir, oyun devam eder.',
        ],
        [
          5,
          7,
          'Tween bir değeri yavaşça değiştirir. Kapının <code>position</code> değeri yarım saniyede (0, 50) olur.',
        ],
        [
          8,
          9,
          'Tween bitince <code>finished</code> gönderilir. Bu satır olmasaydı "open" kapı daha açılırken yazılırdı.',
        ],
      ],
    },
    sahneuret: {
      kod: `const ARROW := preload("res://arrow.tscn")

func _ready():
	$Clock.timeout.connect(shoot)
	$Clock.start()

func shoot():
	var a = ARROW.instantiate()
	a.speed = 300
	a.hit.connect(func(): print("hit"))
	$Arrows.add_child(a)`,
      cikti: null,
      adim: [
        [1, 1, '<code>preload</code> ok sahnesini dosyadan alır. Bu bir kalıp, oyunda henüz ok yok.'],
        [
          4,
          5,
          '<code>$Clock</code> bir Timer. Başlatınca süre her dolduğunda <code>timeout</code> gönderir ve <code>shoot</code> çalışır.',
        ],
        [8, 8, '<code>instantiate()</code> kalıptan yeni bir ok yapar.'],
        [9, 10, 'Değerleri ve bağlantıları sahneye eklemeden önce ayarlarsın.'],
        [
          11,
          11,
          '<code>add_child</code> oku sahneye ekler. Okun <code>_ready</code> fonksiyonu şimdi çalışır ve hızın 300 olduğunu görür.',
        ],
      ],
    },
    arayuz: {
      kod: `func _ready():
	process_mode = Node.PROCESS_MODE_ALWAYS
	$Snow.process_mode = PROCESS_MODE_PAUSABLE
	$Stop.pressed.connect(stop)

func _unhandled_input(event):
	if event.is_action_pressed("jump"): stop()

func stop():
	get_tree().paused = true
	$Stop.visible = false
	$Bar.max_value = 300
	$Bar.value = 60`,
      cikti: null,
      adim: [
        [2, 2, '<code>ALWAYS</code> yazınca bu node oyun durunca da çalışır.'],
        [3, 3, "<code>PAUSABLE</code> oyun durunca durur. Kar bu node'un çocuğu ama oyunla birlikte durur."],
        [4, 4, 'Düğmeye basılınca <code>pressed</code> gönderilir ve <code>stop</code> çalışır.'],
        [
          6,
          7,
          'Bir tuşa basılınca <code>_unhandled_input</code> çalışır. Hangi tuş olduğuna <code>event</code> ile bakarsın.',
        ],
        [
          9,
          11,
          '<code>paused</code> true olunca oyun durur, false olunca devam eder. <code>visible</code> düğmeyi gizler ya da gösterir.',
        ],
        [
          12,
          13,
          '<code>$Bar</code> bir çubuk. <code>max_value</code> en fazla kaç olabileceği, <code>value</code> şu anki değeri.',
        ],
      ],
    },
    ozyineleme: {
      kod: `func _ready():
	print(boxes(2))

func boxes(n):
	if n == 0:
		return 0
	return 1 + boxes(n - 1)`,
      cikti: '2',
      adim: [
        [2, 2, 'İç içe iki kutu var. <code>boxes(2)</code> onları sayacak.'],
        [
          7,
          7,
          'Bu kutu 1 tane. İçindekileri saymak için fonksiyon kendini <code>boxes(1)</code> diye çağırır ve cevabı bekler.',
        ],
        [5, 6, "<code>boxes(1)</code> de <code>boxes(0)</code>'ı çağırır. Kutu kalmadı, burada durulur ve 0 döner."],
        [7, 7, 'Bekleyenler sırayla biter: 1 + 0, sonra 1 + 1. Sonuç 2.'],
      ],
    },
    komsu: {
      kod: `func _ready():
	var grid = [[0, 1, 0], [0, 0, 1]]
	print(grid.size(), " ", grid[0].size())
	var h = Vector2i(2, 0)
	print(grid[h.y][h.x])
	var below = h + Vector2i.DOWN
	print(below, " ", grid[below.y][below.x])`,
      cikti: '2 3\n0\n(2, 1) 1',
      adim: [
        [2, 2, 'Harita, satırlardan oluşan bir dizi. Her satır da bir dizi.'],
        [3, 3, '<code>grid.size()</code> satır sayısı, <code>grid[0].size()</code> ilk satırdaki kare sayısı.'],
        [4, 5, '<code>Vector2i</code> tam sayılı bir konum. Kareyi okurken önce satır, yani y yazılır.'],
        [6, 7, 'Bir yön ekleyince yandaki kareye geçersin. Alttaki karede 1 var.'],
      ],
    },
    koni: {
      kod: `func _ready():
	var facing = Vector2.RIGHT
	var you = Vector2(3, 4)
	var dir = Vector2.ZERO.direction_to(you)
	print(facing.dot(dir) > 0)
	var limit = cos(deg_to_rad(60.0))
	print(facing.dot(dir) >= limit)`,
      cikti: 'true\ntrue',
      adim: [
        [2, 4, 'Muhafız (0, 0) noktasında ve sağa bakıyor. <code>dir</code> ondan sana doğru olan yön.'],
        [
          5,
          5,
          '<code>dot</code> iki yönün ne kadar aynı olduğunu söyler. Tam önü 1, yanı 0, arkası -1. Burada 0.6, yani öndesin.',
        ],
        [
          6,
          6,
          "<code>cos</code> bir açının <code>dot</code> karşılığını verir. Baktığı yönden 60 derece uzaktaki biri için bu 0.5'tir.",
        ],
        [7, 7, '0.6 sınırdan büyük, 60 dereceden daha yakındasın.'],
      ],
    },
    kayit: {
      kod: `func _ready():
	var text = JSON.stringify({"health": 3})
	var p = "user://demo.txt"
	var f = FileAccess.open(p, FileAccess.WRITE)
	f.store_string(text)
	f.close()
	print(FileAccess.file_exists(p))
	f = FileAccess.open(p, FileAccess.READ)
	var d = JSON.parse_string(f.get_as_text())
	if d is Dictionary:
		print(d.get("health", 0))
		print(int(d.get("gold", 0)))`,
      cikti: 'true\n3.0\n0',
      adim: [
        [2, 2, '<code>JSON.stringify</code> sözlüğü metne çevirir. Dosyaya metin yazılır.'],
        [
          3,
          6,
          'Dosya yazmak için açılır, metin içine konur ve dosya kapatılır. <code>user://</code> oyunun kayıt klasörüdür.',
        ],
        [7, 7, '<code>file_exists</code> böyle bir dosya var mı diye bakar. Az önce yazdık, <code>true</code>.'],
        [
          8,
          9,
          'Bu sefer okumak için açılıyor. <code>parse_string</code> metni yeniden sözlüğe çevirir, metin bozuksa <code>null</code> verir.',
        ],
        [10, 10, '<code>is</code> elindekinin gerçekten sözlük olup olmadığına bakar.'],
        [
          11,
          12,
          'Sayılar JSON\'dan ondalıklı döner, <code>int()</code> onu tam sayı yapar. Dosyada "gold" olmadığı için 0 çıktı.',
        ],
      ],
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
