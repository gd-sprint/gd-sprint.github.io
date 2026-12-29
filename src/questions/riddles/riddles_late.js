/* riddles_late.js — ikinci yarının açılış bilmeceleri (s, g, a, b, r, o). Biçim: riddles.js */
(function (root) {
  'use strict';
  const B = root.BILMECE,
    R = String.raw;

  /* ---------------- Temiz kod ve tasarım ---------------- */
  B('erken', {
    s: 'Canın 80, mermin 0. Tetiğe basıyorsun. Ekranda ne yazar?',
    kod: R`
func shoot(health, bullet):
	if health > 0:
		if bullet > 0:
			print("ateş")
	else:
		print("mermi yok")

func _ready():
	shoot(80, 0)
	print("bitti")`,
    cikti: 'bitti',
    o: ['Sadece "bitti"', '"mermi yok", sonra "bitti"', '"ateş", sonra "bitti"'],
    a: '[[else]] dıştaki [[if]] ile aynı hizada, yani mermiye değil cana bakıyor. "mermi yok" yazısını sadece ölüler görüyor! Önce sorunları tek tek sorup çıkarsan böyle bir karışıklık olmaz.',
    parca: R`
func open_door(key):
	if key == 0:
		return   # engel var, hemen çık
	print("kapı açıldı")`,
    g: `Oyuncular "bazen ateş etmiyor" diyor. Silah ateş etmeyince nedenini söylesin.

Oyuncu bir sözlük: [[{"health": 80, "stunned": false, "bullet": 5, "cooldown": 0.0}]]

- [[is_alive(o)]]: canı 0'dan büyükse [[true]].
- [[fire_state(o)]]: ateş edebiliyorsa [["fire"]]. Edemiyorsa ilk engelin adı: [["dead"]], [["stunned"]], [["no_ammo"]], [["wait"]]. Birden fazla engel varsa bu sırada önce geleni söylesin. [[cooldown]] 0'dan büyükse silah daha hazır değil.

Bir kural daha var: [[fire_state]] içinde [[else]] ve [[elif]] kullanma. Hiçbir satır da 2 tab'dan içeride olmasın.`,
    i: [
      'Oyuncu hem ölü hem mermisiz olsun. Doğru cevap için önce hangisine bakmalısın?',
      '[[return]] fonksiyondan çıkarır. Bir engel bulup çıktıysan alttaki satırlar çalışmaz.',
      'Her engel iki satır olsun: şart ve [[return]]. En altta sadece her şey yolundayken çalışan satır kalsın.',
    ],
  });

  B('tipler', {
    s: 'Birisi yanlışlıkla sayı yerine "on" yazmış. O satır sadece oyunun üçüncü saatindeki boss\'ta çalışıyor. Hatayı ilk kim bulur?',
    kod: R`
var health = 100

func hit(amount):
	health -= amount

func boss_fight():
	hit("on")`,
    o: ["Üçüncü saatte boss'a varan oyuncu", 'Godot, sen satırı yazarken', 'Godot, oyun açılırken'],
    a: "Godot [[amount]]'un sayı olması gerektiğini bilmiyor, o yüzden seni uyaramıyor. [[amount: int]] yazsaydın satır sen yazarken kızarırdı.",
    parca: R`
var health: int = 100
var names: Array[String] = []

func exists(name: String) -> bool:
	return names.has(name)`,
    g: `Bir skor defteri yaz. İçine sadece sayı girebilsin, verdiği listelerde de sadece sayı olsun.

- [[scores]]: sadece [[int]] alan bir dizi, başta boş.
- [[add_score(s)]]: skoru deftere eklesin.
- [[passed(threshold)]]: bu sayıya eşit ya da ondan büyük skorlar.
- [[double_it()]]: her skorun iki katı. Verdiği dizi de [[Array[int]]] olsun.
- [[average()]]: küsuratıyla birlikte ortalama. Defter boşsa [[0.0]].

[[map()]] kullanırsan Godot bir hata verecek. Mesajı oku, hangi iki tipin uyuşmadığını söylüyor.`,
    i: [
      '[[map]] sana hangi tipte bir dizi veriyor? İki [[int]] bölününce ne oluyor?',
      '[[filter]] dizinin tipini korur, [[map]] korumaz. Boş bir [[Array[int]]] açıp elemanları içine kopyalayabilirsin.',
      'Elemanları yeni diziye [[assign]] ile kopyala. Ortalamada boş diziyi en başta ayır, bölerken sayılardan birini [[float]] yap.',
    ],
  });

  B('referans', {
    s: 'Haritaya iki ork koydun ama sadece [[a]] adlı orka vuruyorsun. Öbürünün canı kaç yazar?',
    kod: R`
func _ready():
	var recipe = {"name": "orc", "health": 30}
	var a = recipe
	var b = recipe
	a["health"] -= 10
	print(b["health"])`,
    cikti: '20',
    o: ['20', '30', '10'],
    a: 'Haritada iki ork yok, iki adı olan tek bir ork var. [[=]] sözlüğü kopyalamaz. Diziler ve nesneler de böyledir. Sayılar ve metinler ise gerçekten kopyalanır.',
    parca: R`
var new_value = old.duplicate()
# dıştaki artık ayrı bir sözlük
# ya onun içindeki liste?`,
    g: `Oyunculardan üç şikâyet geldi:

- "Skor tablosuna bakınca oyuncuların sırası karışıyor." [[sorted_list(list)]] sıralı bir dizi versin ama verilen diziyi değiştirmesin.
- "Ada kılıç aldı, Can'ın çantasında da çıktı!" [[new_player(name)]] her seferinde [[TEMPLATE]]'e göre yeni bir oyuncu yapsın. Adını yazsın, eşyası kimseyle ortak olmasın.
- "Eşya veriyorum, çantaya girmiyor." [[give_item(player, item)]] eşyayı verilen oyuncunun kendi çantasına eklesin.`,
    i: [
      'Her şikâyette şunu sor: burada tek bir şey mi olmalı, iki ayrı şey mi?',
      "[[TEMPLATE]]'in içinde bir de liste var. [[duplicate()]] sözlüğü ayırır ama o liste hâlâ ortak kalır.",
      'Önce kopyala, sonra kopyayı sırala. Yeni oyuncu için [[TEMPLATE.duplicate(true)]]. Eşya verirken kopya alma: [[player["bag"].append(item)]].',
    ],
  });

  B('ozellik', {
    s: 'Canı değiştiren on yer var, ikisi burada. Ekranda -10 yazdı. "Can 0\'ın altına inmez" kuralını nereye koyarsan bu bir daha olmaz?',
    kod: R`
var health = 100

func spike(): health = maxi(health - 30, 0)

func poison(): health -= 80

func _ready():
	spike()
	poison()
	print(health)`,
    cikti: '-10',
    o: [
      'Değişkenin kendisine, herkes oradan geçsin',
      'On fonksiyonun her birine, tek tek',
      'Can çubuğuna, eksi sayı görünmesin yeter',
    ],
    a: "On yere yazarsan birini unutursun, zehirde olan da bu. Çubukta gizlersen can hâlâ -10'dur. Godot'da kuralı değişkenin kendisine yazabilirsin. O zaman canı kim değiştirirse değiştirsin kural çalışır.",
    parca: R`
var sound := 5:
	set(value):
		sound = clampi(value, 0, 10)

var silent: bool:
	get:
		return sound == 0`,
    g: `Dikenler, iksirler, zehir: hepsi [[health]]'i değiştiriyor. Kim değiştirirse değiştirsin şu kurallar çalışsın:

- [[health]] hep 0 ile [[MAX]] arasında kalsın.
- Can **gerçekten** değişince [[health_changed(old, new_value)]] gönderilsin. Can doluyken iksir içilince gönderilmesin.
- Can 0'a inince ondan sonra bir de [[died]] gönderilsin. Ölüye vurunca bir daha gönderilmesin.
- [[ratio]] okununca canın [[MAX]]'a oranını versin, 0.0 ile 1.0 arasında. Kimse onu elle değiştirmesin.`,
    i: [
      'Eski canı da haber vermen lazım. Onu ne zaman kaydetmelisin?',
      '[[set(value)]] içinde sırayla: eski canı kaydet, yenisini sınırla ve yaz, aynıysa çık, değilse haber ver.',
      'Can değişmediyse hiçbir signal gitmesin. [[ratio]] bir yerde saklanmasın, her okunduğunda [[get]] içinde hesaplansın.',
    ],
  });

  B('kalitim', {
    s: "[[shout()]] sadece Enemy'nin içinde yazılı. Onu bir Boss'tan çağırıyorsun. Ne duyulur?",
    kod: R`
class Enemy:
	func sound(): return "cik"
	func shout(): print(sound())

class Boss extends Enemy:
	func sound(): return "GRAAA"

func _ready():
	Boss.new().shout()`,
    cikti: 'GRAAA',
    o: ['GRAAA', 'cik', "Hata: Boss'ta shout() yok"],
    a: "Boss, Enemy'deki her şeyi alır, [[shout()]] da buna dahil. Sadece [[sound()]]'u kendisi için değiştirdi. [[shout()]] çalışınca Boss'un sesini kullanır.",
    parca: R`
class Door:
	func sound(): return "gıcırt"

class IronDoor extends Door:
	func sound():
		return super() + " GÜM"`,
    g: `Demirci üç silah istiyor. [[Weapon]] hazır, hasarı zırha göre azaltıyor.

- [[Sword]]: adı [["Sword"]], gücü 10. Sıradan bir silah.
- [[FireSword]]: o da bir kılıç, adı [["Fire Sword"]]. Kılıç kadar vursun, üstüne zırhın azaltamadığı 5 hasar eklesin.
- [[Bow]]: adı [["Bow"]], gücü 6. Zırh okun hasarını azaltmasın.

[[total_damage(weapons, armor)]] hepsinin hasarını toplasın. Demirci yarın balta eklerse bu fonksiyonu değiştirmen gerekmesin.`,
    i: [
      'Her silahın üst sınıftan farkı ne? Sadece farklı olanı yaz.',
      'Ateş Kılıcı hasarı baştan hesaplamasın, üst sınıftan alsın. Yay ise üst sınıfın hesabını hiç kullanmıyor.',
      'Üst sınıfın fonksiyonunu [[super]] çağırır. Toplarken silahın türüne bakma, her silah kendi hasarını hesaplar.',
    ],
  });

  B('bilesen', {
    s: "Düşmanın canı var. Şimdi kırılabilen bir sandık istiyorsun, onun da canı olacak. A'da [[class Chest extends Enemy]] yazıyorsun, can hazır geliyor. B'de can ayrı bir sınıf, düşman da sandık da ondan birer tane kullanıyor. Bir ay sonra hangisine pişman olursun?",
    o: [
      "A'ya: düşmana eklenen ısırma sandığa da geçer",
      "B'ye: can kodunu iki kez yazmış olursun",
      "B'ye: düşmanla sandığın canı birbirine karışır",
    ],
    a: 'A\'da sandık da bir düşman olur. Kovalar, ısırır, "10 düşman öldür" görevine bile sayılır! B\'de can kodunu bir kez yazarsın, ikisi de kullanır. Kendine şunu sor: sandık bir düşman mı, yoksa sadece canı mı var?',
    parca: R`
class Battery:
	signal depleted
	var full := 3

class Lantern:
	var battery := Battery.new()
	func _init():
		battery.depleted.connect(last)
	func last(): print("karanlık")`,
    g: `Düşman da sandık da kırılınca kasaya altın eklensin. Ama parçalar birbirini bilmesin: [[Health]] altını, [[Loot]] canı bilmesin.

- [[Health]]: 0 ile [[max_value]] arasında kalsın. Ölen bir daha iyileşmesin. [[finished]] sadece can 0'a **ilk** inince gönderilsin.
- [[Enemy]]: canı 30, ganimeti 12. Canı bitince [[safe["gold"]]] o kadar artsın.
- [[Chest]]: aynı parçalar, canı 1, ganimeti 50.

[[safe]] ikisine de kurulurken veriliyor.`,
    i: [
      'Canın bittiğini kim haber veriyor? Altının kaç olduğunu kim biliyor? Bu ikisini kim bağlayacak?',
      "Loot'a altını kasaya ekleyen bir fonksiyon yaz. Düşman kurulurken canın [[finished]] signal'ini bu fonksiyona bağlasın. Kasayı [[bind]] ile verebilirsin.",
      '[[health.finished.connect(loot.give.bind(safe))]]. [[decrease]] ve [[heal]] ise [[if value == 0: return]] ile başlasın.',
    ],
  });

  B('kaynak', {
    s: "Üç slime da [[slime.tres]] adlı aynı dosyayı okuyor. Dosyada ad ve hız gibi bilgiler var. Bunlardan hangisini oraya yazarsan bir slime'a vurunca üçü birden ölür?",
    o: ["Slime'ın şu anki canı", "Slime'ın en fazla canı", "Slime'ın yürüme hızı"],
    a: "En fazla can ve hız üçünde de aynı, onlar dosyada durabilir. Ama şu anki can her slime'da farklı. Onu ortak dosyaya yazarsan birine vurunca üçünün de canı azalır.",
    parca: R`
class ItemData extends Resource:
	@export var name: String
	@export var price: int = 10

var v := ItemData.new()
v.name = "potion"`,
    g: `Birine vurunca bütün sürü ölüyor! Bir elit ork yapınca da bütün orklar güçleniyor. Kodda iki yer ortak bilgiyi değiştiriyor. Onları bul, eksikleri de tamamla.

- [[Enemy]]: kurulurken [[EnemyData]] alsın ve tam canla başlasın. [[take_damage(n)]] sadece o düşmanın canını azaltsın, can 0'ın altına inmesin. [[health_ratio()]] kalan canın en fazla cana oranını versin.
- [[make_data(name, health, speed)]]: bu üç bilgiyle yeni bir veri yapsın. [[health]], [[max_health]] olsun.
- [[elite(v)]]: **ayrı** bir veri versin. Adının başında [["Elit "]] olsun, canı iki kat, hızı aynı olsun. Eskisi değişmesin.`,
    i: [
      '[[data]] yazan her satıra bak. Orada bilgiyi okuyor musun, değiştiriyor musun?',
      'Düşmanın kendi [[health]] değişkeni var ama kimse onu doldurmuyor. [[elite]] için de eldeki veriyi değiştirme, yeni veri yapan fonksiyonu çağır.',
      '[[health = v.max_health]], [[health = maxi(health - n, 0)]], [[float(health) / data.max_health]]. Elit için [[make_data("Elit " + v.name, v.max_health * 2, v.speed)]].',
    ],
  });

  B('boss-s', {
    plan: [
      R`Önce [[Effect]]'i doldur. Üç bilgi taşısın, başka işi olmasın.`,
      R`Kalan süreyi [[Effect]]'e yazma, karakterin kendi listesinde tut. Aynı etkiyi başka karakter de alacak.`,
      R`[[add_effect]]: aynı ad listede varsa süresini tazele ve çık, yoksa ekle ve haber ver. Burada dur, dene.`,
      R`[[update]]: süreleri azalt, bitenleri ayır, listeyi yenile. Signal'leri en sona bırak.`,
      R`[[speed]] ve [[active_items]] hiçbir şey saklamasın, ikisi de o listeden hesaplansın.`,
    ],
  });

  /* ---------------- Godot sahneleri ---------------- */
  B('agac', {
    s: 'Silah oyuncunun çocuğu. Oyuncu elinde silahla 100 piksel sağa yürüyor. Silahın [[position]] değeri ne yazar?',
    kod: R`
func _ready():
	var player = Node2D.new()
	var weapon = Node2D.new()
	add_child(player)
	player.add_child(weapon)
	weapon.position = Vector2(12, -4)
	player.position.x += 100
	print(weapon.position)`,
    cikti: '(12.0, -4.0)',
    o: ['(12.0, -4.0)', '(112.0, -4.0)', '(100.0, 0.0)'],
    a: "Silah ekranda 112'de görünüyor ama [[position]] onun oyuncuya göre yerini söyler. Oyuncunun elinde yeri hiç değişmedi. Haritadaki yerini [[global_position]] söyler. Mermiyi silahtan çıkarırken bunu kullan.",
    parca: R`
@onready var door: Node2D = $House/Door
@onready var label_text = %Score  # %: tek ad

print(door.global_position)`,
    g: `Mermi namlunun ucundan çıksın, can yazısı da doğru canı göstersin. Sahne şöyle:

~~~
Player            ← script'in burada
├ Weapon
│  └ Muzzle
└ UI
   └ Box
      └ HealthLabel  (benzersiz ad)
~~~

- Oyun açılınca [["Can: 100"]] yazsın. [[show_health(35)]] çağrılınca [["Can: 35"]] olsun.
- [[muzzle_point()]]: namlunun **haritadaki** yeri. Oyuncu yürüyünce o da değişsin.
- [[child_total()]]: Oyuncu'nun kaç doğrudan çocuğu var?

Namluyu [[muzzle]] adlı değişkende tut. Arkadaşın yarın [[Box]]'u başka yere taşıyacak. Can yazısı yine çalışsın.`,
    i: [
      'Namluya yolunu yazarak ulaşabilirsin. Can yazısının yeri değişecek, ona nasıl ulaşmalısın?',
      'Çocuklar hazır olmadan onlara ulaşamazsın, satırın başına [[@onready]] yaz. Can yazısı için [[%]] ile benzersiz adını kullan.',
      '[[@onready var muzzle: Marker2D = $Weapon/Muzzle]], [[@onready var health_label: Label = %HealthLabel]]. [[_ready]] içinde [[show_health(100)]] çağır. Saymak için [[get_child_count()]].',
    ],
  });

  B('yasam', {
    s: 'Mermiyi sildin. Hemen alt satırda "hâlâ duruyor mu?" diye soruyorsun. Ne yazar?',
    kod: R`
func _ready():
	var bullet = Node2D.new()
	add_child(bullet)
	bullet.queue_free()
	print(is_instance_valid(bullet))`,
    cikti: 'true',
    o: ['true', 'false', 'Hiçbir şey, hata verir'],
    a: '[[queue_free()]] mermiyi hemen silmez, kare bitince siler. Alttaki satırlar çalışırken mermi hâlâ oradadır. Sonraki karede ise yoktur, o yüzden kullanmadan önce kontrol et.',
    parca: R`
if is_instance_valid(friend):  # hâlâ var mı?
	print(friend.name)

queue_free()  # kare sonunda silinir
return        # altı bu karede çalışmasın`,
    g: `Hedefini kovalayan bir mermi yap. [[speed]], [[lifetime]], [[target]] ve [[direction]] hazır.

- Saniyede [[speed]] piksel gitsin. Hedefi varsa ona dönsün, yoksa [[direction]] yönünde devam etsin.
- Hedef yolda ölürse oyun hata vermesin, mermi son yönünde uçsun. [[is_target_valid()]] hedefin hâlâ orada olup olmadığını söylesin.
- [[lifetime]] saniye sonra kendini silsin. Ömrünün bittiği karede hiç ilerlemesin.
- Ağaçtan çıkarken, yani [[_exit_tree()]] içinde, [["mermi gitti"]] yazsın.

Hareketi [[_physics_process]] içinde yap.`,
    i: [
      'Mermi bir karede neleri yapıyor? Sıraya koy. Ömrü bittiyse hangilerini yapmamalı?',
      "Ömrü azalt, bittiyse sil ve çık. Hedef varsa yönü ona çevir. En son ilerle. Yönü bulurken ikisinin de haritadaki yerini kullan, parent'ları farklı olabilir.",
      '[[direction = global_position.direction_to(target.global_position)]], [[position += direction * speed * delta]]. Hedef için [[return is_instance_valid(target)]].',
    ],
  });

  B('grup', {
    s: 'Mermi, çarptığı şeyin düşman olduğunu adından anlıyor. Bir orkla denedin, çalıştı. Şimdi sahneye ikinci bir ork koydun. Ne olur?',
    kod: R`
if body.name == "Ork":
	body.take_damage(10)`,
    o: [
      'İkinci ork ölümsüz olur, adı Ork2',
      'İkisi birden hasar alır, adları aynı',
      'Godot aynı adla ikinci orku eklemez',
    ],
    a: "Aynı parent'ın altında iki node aynı adı alamaz, Godot ikinciye Ork2 der. Mermi de onu düşman saymaz. Bunun için node'lara etiket verirsin. Godot'da bunun adı **grup**.",
    parca: R`
var l = get_tree().get_nodes_in_group("gold")
print(l.size())   # etiketi taşıyan herkes

get_tree().call_group("gold", "glow", true)`,
    g: `Bölümde üç düşman var, yarın otuz olabilir. Hepsi [["enemy"]] grubunda. Script'lerinde şunlar hazır: [[health]], [[take_damage(n)]], [[freeze(b)]] ve ölünce gönderilen [[died(points)]].

- Bir düşman ölünce puanı [[score]]'a eklensin, [[$Score]] yazısı da yenilensin. Düşmanlar bu yazıyı bilmiyor, onları sen dinleyeceksin.
- [[explosion(center, radius, damage)]]: yarıçapın içindeki düşmanlar hasar alsın, tam sınırdakiler de. Kaç düşmanın vurulduğunu versin.
- [[freeze_all(b)]]: bütün düşmanlarda [[freeze(b)]] çağırsın.
- [[nearest(p)]]: p'ye en yakın düşman. Hiç düşman kalmadıysa [[null]].`,
    i: [
      'Dört iş de aynı düşman listesiyle başlıyor. O listeyi nasıl alırsın?',
      "Oyun açılınca gruptaki her düşmanın [[died]] signal'ine bir fonksiyon bağla. En yakını ararken şimdiye kadarki en yakını bir değişkende tut, başta [[null]] olsun.",
      'Gruptaki herkese aynı anda bir şey yaptırmak için [[call_group]] var. Yakındakileri bulurken uzaklığı [[distance_to]] ile ölç.',
    ],
  });

  B('bekle', {
    s: 'Sandık kısa bir süre bekleyip 50 altın veriyor. Oyuncu heyecanlandı, süre dolmadan düğmeye üç kez bastı. Sonunda kaç altını olur?',
    kod: R`
var gold = 0

func open():
	await get_tree().create_timer(0.2).timeout
	gold += 50
	print(gold)

func _ready():
	open()
	open()
	open()`,
    cikti: '50\n100\n150',
    o: ['150', '50', '100'],
    a: "[[await]] oyunu durdurmaz, sadece o fonksiyonu bekletir. Üç basış, [[open()]]'ı üç kez başlattı. Üçü de bekleyip 50 altın verdi! Oyunlardaki bedava altın hatalarının çoğu böyle çıkar.",
    parca: R`
await get_tree().create_timer(1.0).timeout

var tw := create_tween()  # yavaşça değişim
tw.tween_property($Door, "position",
	Vector2(0, 50), 0.5)
await tw.finished   # bitene kadar bekle`,
    g: `Oyuncu sandığa dokununca sırayla şunlar olsun:

- [["Açılıyor…"]] yazsın ve yarım saniye beklesin.
- [[$Lid]] 0.3 saniyede kayarak [[Vector2(0, -20)]] konumuna gitsin.
- Kapak durunca [["+50"]] yazsın ve [[opened]] signal'i 50 ile gönderilsin.

Bunları [[open()]] başlatıyor. Oyuncu düğmeye üç kez bassa da sandık bir kez açılsın, altını bir kez versin.

Bir de [[countdown(n)]] yaz. n'den 1'e kadar her sayı 0.2 saniye görünsün, sonunda [["Başla!"]] yazsın.

Yazılar [[$Text]] node'unda çıkacak.`,
    i: [
      'İkinci basışta [[open()]] sandığın zaten açıldığını nasıl bilecek?',
      '[[busy]] değişkeni bunun için var. true ise hemen çık, değilse true yap. Gerisini oyuncunun gördüğü sırayla yaz.',
      "Yarım saniyelik bir timer yaratıp [[await]] ile bekleyebilirsin. Tween'in bitmesi de aynı şekilde beklenir. [[range]] geriye doğru da sayar.",
    ],
  });

  B('sahneuret', {
    s: 'Canı 10 olan bir slime yaptın. Slime oyuna girerken can çubuğunu kuruyor. Çubukta kaç yazar?',
    kod: R`
class Slime extends Node:
	var health = 3
	func _ready():
		print("çubuk: ", health)

func _ready():
	var s = Slime.new()
	add_child(s)
	s.health = 10`,
    cikti: 'çubuk: 3',
    o: ['3', '10', '0'],
    a: "[[add_child]] yazdığın anda slime ağaca girer ve [[_ready()]] çalışır. Çubuk orada 3 ile kuruldu, sen 10'u sonra yazdın. Bu iki satırın yerini değiştirince düzelir.",
    parca: R`
const OK := preload("res://ok.tscn")

var o = OK.instantiate()   # kalıptan kopya
o.speed = 300
$Arrows.add_child(o)
$Counter.timeout.connect(_at)
$Counter.start()`,
    g: `Mağaradan slime çıksın. Sahne [[SLIME]] içinde hazır. Slime'ın [[health]] değişkeni ve ölünce gönderilen [[died]] signal'i var.

- [[spawn(health)]]: verilen canla bir slime yapsın ve onu versin. Slime [[$Point]]'in yerinde çıksın ve [[$Enemies]]'in altına eklensin. Oyuna girerken canını kaydediyor, orada da senin verdiğin can yazsın.
- Slime ölünce [[dead_count]] bir artsın.
- [[start_game()]]: [[$TimerNode]]'u başlatsın. Süre her dolduğunda 3 canlı bir slime çıksın. Aynı anda en fazla [[max_count]] slime olsun, biri ölünce yenisi gelsin.

Hazır [[spawn]] yarım kalmış ve satırlarının sırası da yanlış.`,
    i: [
      "Slime oyuna girdiği anda neleri bilmeli? Onları [[add_child]]'dan önce yaz.",
      "Önce kopya, sonra can, yer ve signal, en son [[add_child]]. Timer'a [[_ready()]] içinde bir kez bağlan. Kaç slime olduğunu [[$Enemies]] bilir.",
      "[[s.died.connect(func(): dead_count += 1)]]. Timer'ın fonksiyonunda [[if $Enemies.get_child_count() < max_count:]] altına [[spawn(3)]] yaz.",
    ],
  });

  B('otoyol', {
    s: "Köyde 50 altın topladın. [[gold]] değişkeni Oyuncu'nun script'inde. Mağaraya girince Godot köy sahnesini kapatıp mağara sahnesini açtı. Orada da bir Oyuncu var. Kaç altının var?",
    o: [
      "0, 50 altın köydeki Oyuncu'yla silindi",
      '50, değişkenler oyun açıkken silinmez',
      '50, yeni Oyuncu eskisinin kopyasıdır',
    ],
    a: "Sahne değişince eski sahnedeki her şey silinir, köydeki Oyuncu da. Mağaradaki Oyuncu yeni biridir, altını 0'dan başlar. Kaybolmaması gereken şeyler için sahnelerin dışında duran bir node lazım. Godot'da buna **Autoload** denir.",
    parca: R`
# Events.gd: sahneler değişse de yaşar
signal door_opened(name)

# bambaşka bir sahnede, adıyla ulaşırsın
Events.door_opened.connect(_write)`,
    g: `Sahne değişse de silinmeyen script'i yazıyorsun. Her yerden [[Events]] adıyla kullanılacak.

- [[gold]] 0'ın altına inmesin. Gerçekten değişince [[gold_changed(new_value)]] gönderilsin, uzaktaki bir yazı bunu dinliyor.
- [[spend(n)]]: para yetiyorsa düşsün ve [[true]] versin. Yetmiyorsa hiçbir şey değişmesin, [[false]] versin.
- [[add_quest("Slime avı", "slime", 2)]]: yeni görev ekler. Sırayla adı, düşmanın türü ve kaç tane olduğu.
- [[enemy_died(kind)]]: o türü isteyen bütün görevler bir ilerlesin. Biten görev için [[quest_finished(name)]] bir kez gönderilsin ve görev listeden çıksın.
- [[quest_count()]]: kaç görev sürüyor?`,
    i: [
      'Altın kuralını setter dersinde de yazmıştın. Bir görev için hangi üç bilgiyi tutman lazım?',
      'Görevleri bir dizide tut, her biri bir sözlük olsun. Diziyi gezerken eleman silme. Önce hepsini azalt, sonra bitenlerle kalanları ayır.',
      'İki [[filter]] kullan: [[g["remaining"] <= 0]] ve [[g["remaining"] > 0]]. Listeyi yenile, signal\'leri en son gönder.',
    ],
  });

  B('arayuz', {
    s: "Esc'e basınca menü açılıyor ve [[get_tree().paused = true]] çalışıyor. Oyun durdu, güzel. Oyuncu menüdeki Devam düğmesine basıyor. Ne olur?",
    o: ['Hiçbir şey, düğme de dondu', 'Oyun sürer, düğmeler donmaz', 'Menü kapanır, oyun donuk kalır'],
    a: "[[paused]] bütün ağacı durdurur, menü de ağacın içinde. Oyuncu kendi menüsünden çıkamaz. Her node'a oyun durunca ne yapacağını ayrıca söyleyebilirsin. Çocuklar da parent'larına uyar.",
    parca: R`
process_mode = Node.PROCESS_MODE_ALWAYS
$Snow.process_mode = PROCESS_MODE_PAUSABLE

if event.is_action_pressed("ui_cancel"):
	print("Esc")`,
    g: `Bir duraklatma menüsü yap. Sahnede [[$World]], [[$Menu]] ve [[$HealthBar]] var. Menünün içinde [[Resume]] düğmesi ve [[Title]] yazısı duruyor.

- Esc ([["ui_cancel"]]) menüyü açsın, bir daha basınca kapatsın.
- Menü açıkken dünya dursun, kapanınca devam etsin. Başlıkta [["Duraklatıldı"]] yazsın.
- Devam düğmesi menüyü kapatsın. Oyuncu menüden çıkabilsin.
- Menüyü [[menu(is_open)]] açıp kapatsın, başka kod da onu çağırabilsin.
- [[show_health(health, maximum)]] çubuğu doldursun, [[maximum]] 100'den büyük olabilir. Can dörtte bire ya da altına inince çubuğun [[modulate]] rengi [[Color.RED]] olsun, yoksa [[Color.WHITE]].`,
    i: [
      "Oyun durmuşken Esc'e basıldığını kim görecek? Sadece ne durmalı?",
      "Bu node hep çalışsın, [[$World]] ise durabilsin. Esc'e [[_unhandled_input(event)]] içinde bak. Menünün açık olup olmadığını [[$Menu.visible]] söyler.",
      'Menüyü açıp kapatan tek bir fonksiyon yaz, Esc de düğme de onu çağırsın. Çubuğa önce en büyük değeri ver, yoksa sayı kesilir.',
    ],
  });

  B('boss-g', {
    plan: [
      R`Önce [[start_game]]: eskileri sil, altınları koy, toplam değeri hesapla. Yazı doğru çıkıyorsa dur, dene.`,
      R`Altın alınınca çalışan bir fonksiyon: oyun bitmişse çık, skoru artır, yazıyı yenile.`,
      R`Oyunun bitebildiği tek bir yer olsun. Kazanınca da süre dolunca da orası çağrılsın, ikinci çağrıyı kendisi geri çevirsin.`,
      R`Timer'a [[_ready]] içinde bir kez bağlan. [[start_game]] içinde bağlarsan ikinci oyunda iki kez bağlanmış olur.`,
      R`En son yeniden başlatmayı dene: yarım kalan bir oyunun üstüne [[start_game]] de.`,
    ],
  });

  /* ---------------- Algoritmalar ---------------- */
  B('kabarcik', {
    s: 'Farklı boylarda insanlar yan yana duruyor. Baştan sona bir kez yürüyorsun. Yan yana iki kişiden uzun olan soldaysa yerlerini değiştiriyorsun. Tur bitti. Kimin doğru yerde olduğundan eminsin?',
    kod: 'var sizes = [5, 1, 4, 2]',
    o: ['En uzunun, en sonda', 'En kısanın, en başta', 'Hiç kimsenin, tur yetmez'],
    a: 'En uzunu bulunca onu hep sağa taşırsın, tur bitince en sondadır: [[1, 4, 2, 5]]. En kısa ise bir turda sadece bir adım sola gelir. Yani her tur bir kişiyi doğru yerine koyar.',
    parca: R`
var temp = l[0]   # kaybolmasın diye
l[0] = l[1]
l[1] = temp`,
    g: `[[sort_list(list)]] sayıları küçükten büyüğe sıralasın. [[sort()]] kullanmak yok, kendin yaz.

Yeni bir dizi yapma. Verilen dizinin kendisini sırala ve sonunda onu ver. Boş dizide ve tek elemanlı dizide de çalışsın.`,
    b: R`
func sort_list(list: Array) -> Array:
	return list`,
    i: [
      'Her tur bir sayıyı yerine koyuyor. Hepsi için kaç tur lazım?',
      'İç içe iki döngü yaz. Dıştaki turları saysın, içteki yan yana iki elemana baksın. Son elemanın sağında kimse yok, içteki döngü nerede durmalı?',
      '[[for pass_no in range(n - 1):]] içine [[for i in range(n - 1 - pass_no):]] yaz. [[list[i] > list[i + 1]]] ise ikisinin yerini değiştir. En sonda [[return list]].',
    ],
  });

  B('ikili', {
    s: 'Aklımdan 1 ile 1000 arasında bir sayı tuttum. Her tahminine "daha büyük", "daha küçük" ya da "buldun" diyorum. En kötü ihtimalle kaç tahminde bulursun?',
    o: ['10', '100', '500', '1000'],
    a: 'Hep ortadaki sayıyı sor. 500 dersin, sayıların yarısı gider. Sonra 250, sonra 125... On soruda tek sayı kalır. Bir milyon sayıda bile 20 soru yeter. Tek şart, sayıların sıralı olması.',
    parca: R`
var low = 1
var high = 1000
var mid = (low + high) / 2   # 500
# cevap "daha büyük" ise:
low = mid + 1`,
    g: `Oyununda 200.000 satırlık bir tablo var, küçükten büyüğe **sıralı**. [[binary_search(list, target)]] aradığın sayının kaçıncı sırada olduğunu bulsun. Yoksa [[-1]] versin.

Hazır kod doğru cevap veriyor ama her satıra tek tek bakıyor. Son test onu 3.000 adımda durduruyor.`,
    i: [
      'Ortadaki satıra baktın, aradığından küçük çıktı. Artık hangi satırlara bakmana gerek yok?',
      'Aradığın yerin iki ucunu tut: [[left]] ve [[right]]. Her seferinde birini ortanın yanına getir. Birbirlerini geçerlerse aradığın sayı yok.',
      'Ortadaki sayı küçükse [[left]] ortanın bir sağına, büyükse [[right]] bir soluna gelsin. İkisi birbirini geçince dur.',
    ],
  });

  B('ozyineleme', {
    s: 'Bu fonksiyon işin ortasında kendini çağırıyor. Sayılar hangi sırayla çıkar?',
    kod: R`
func back(n):
	if n == 0:
		return
	back(n - 1)
	print(n)

func _ready():
	back(3)`,
    cikti: '1\n2\n3',
    o: ['1, 2, 3', '3, 2, 1', 'Sadece 3'],
    a: "[[back(3)]] yazmadan önce [[back(2)]]'yi bekliyor, o da [[back(1)]]'i. İlk biten en içteki, o yüzden önce 1 yazılıyor. [[n == 0]] satırı olmasa hiçbiri durmazdı.",
    parca: R`
func open_box(n):
	if n == 0:            # duracağı yer
		return "hazine"
	return open_box(n - 1) # biraz küçüğü`,
    g: `İki fonksiyon da kendini çağırsın.

- [[factorial(n)]]: n'den 1'e kadar bütün sayıların çarpımı. 5 için 5 × 4 × 3 × 2 × 1 = 120. [[factorial(0)]] ise 1.
- [[fib(n)]]: 0, 1, 1, 2, 3, 5, 8... Her sayı önceki ikisinin toplamı. [[fib(0)]] 0, [[fib(1)]] 1.

Hazır [[fib]] doğru ama [[fib(60)]] deyince bitmiyor. Aynı sayıyı kaç kez hesapladığına bak ve bunu düzelt.`,
    b: R`
func factorial(n: int) -> int:
	return 1

func fib(n: int) -> int:
	if n < 2:
		return n
	return fib(n - 1) + fib(n - 2)`,
    i: [
      "4'ün faktöriyelini biliyorsan 5'inki için ne yapman yeter? Bir de [[fib(5)]] çağrılarını kâğıda çiz. Kaç tane [[fib(2)]] var?",
      'Bulduğun cevabı bir sözlüğe yaz, aynısı gelince oradan ver. Sözlük fonksiyonun dışında dursun, yoksa her çağrıda sıfırlanır.',
      'İkisinde de en küçük sayılarda dur, kendini çağırma. [[fib]] başta sözlüğe baksın, çıkmadan önce sonucu oraya yazsın.',
    ],
  });

  B('komsu', {
    s: 'Haritanın sol kenarındasın, solunda harita bitiyor. Yine de soldaki kareye bakıyorsun. Ne yazar?',
    kod: R`
func _ready():
	var row = ["forest", "water", "castle"]
	var x = 0
	print(row[x - 1])`,
    cikti: 'castle',
    o: ['castle', 'null', 'Hiçbir şey, hata verir'],
    a: 'Dizide -1, son elemanı verir. Karakter soluna baktı ve haritanın öbür ucundaki kaleyi gördü! Hata çıkmadığı için bunu fark etmek zordur. Sağ kenarda ise oyun hata verir. Bakmadan önce o kare haritada mı diye sor.',
    parca: R`
var h = Vector2i(2, 1)       # x 2, y 1
var left = h + Vector2i.LEFT  # (1, 1)
print(grid[h.y][h.x])        # önce satır, y
print(grid.size())           # kaç satır var`,
    g: `Robot bir karede duruyor ve hangi karelere gidebileceğini soruyor.

- [[is_inside(grid, h)]]: h karesi haritanın içinde mi?
- [[neighbors(grid, h)]]: sağ, sol, aşağı ve yukarıdaki karelerden gidilebilenler. Harita dışını ve duvarları listeye alma.

[[grid[y][x]]] 0 ise boş, 1 ise duvar. Haritanın eni ile boyu farklı olabilir. Dört yön [[DIRECTIONS]] içinde hazır.`,
    b: R`
extends Node
# grid[y][x]: 0 = boş, 1 = duvar
const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func is_inside(grid: Array, h: Vector2i) -> bool:
	return true

func neighbors(grid: Array, h: Vector2i) -> Array:
	return []`,
    i: [
      'Haritanın dört kenarı var. Bir karenin her kenardan taşıp taşmadığını nasıl sorarsın?',
      "x de y de 0'dan küçük olamaz. Üst sınırları farklı: y için satır sayısı, x için bir satırın uzunluğu. Yandaki kareyi bulmak için yönü ekle.",
      '[[var k = h + direction]]. Önce [[is_inside(grid, k)]], sonra [[grid[k.y][k.x] == 0]]. Bu sırayla [[and]] ile bağla. İlki yanlışsa ikincisine hiç bakılmaz.',
    ],
  });

  B('flood', {
    s: 'Mayın tarlasında boş bir kareye bastın, yanındaki boş kareler de açılmalı. Kural basit: açılan her kare, yanındaki boş kareleri de açıyor. Denedin, oyun dondu. Neden?',
    o: [
      'İki komşu birbirini durmadan açtırıyor',
      'Kenardaki kareler haritadan taşıyor',
      'Harita büyük, biraz daha beklemek gerek',
    ],
    a: 'Sen yandaki kareyi açtın, o da seni açtı, sen yine onu... İki karede bile hiç bitmez. Açtığın kareleri bir yere yazarsan aynı kareye ikinci kez gitmezsin.',
    parca: R`
var order = ["a", "b"]
var first = order.pop_front()  # baştaki çıkar
order.append("c")            # sona girer
print(order)                 # ["b", "c"]`,
    g: `Haritaya bir kova su döküyorsun. [[fill(grid, start)]] suyun ulaştığı bütün kareleri versin.

- Su [[start]]'tan başlasın, boş karelerden dört yana yayılsın, duvardan geçmesin.
- Listede ilk [[start]] olsun. Sonra bir adım uzaktakiler, sonra iki adım uzaktakiler gelsin.
- Her kare listede bir kez olsun.

Geçen derste yazdığın [[neighbors]] hazır.`,
    b: R`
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
	return []`,
    i: [
      'Bir kareye geldin. Yandaki karelere hemen mi gideceksin, yoksa onları sıraya mı yazacaksın? Hangisinde önce yakındakiler gelir?',
      'Üç şey tut: sırada bekleyenler, görülenler, sonuç. Sıra bitene kadar baştakini al, yanındaki görülmemiş kareleri sona ekle.',
      'Kareyi sıraya eklediğin anda görüldü say. Sıradan alırken işaretlersen aynı kare listeye iki kez girebilir.',
    ],
  });

  B('bfs', {
    s: 'Düşman, geçen dersteki su gibi yayılıp oyuncuyu arıyor. Su oyuncunun karesine geldi. Düşman şimdi hangi yoldan yürüyeceğini biliyor mu?',
    o: [
      'Hayır, sadece bir yol olduğunu biliyor',
      'Evet, ıslanan karelerin hepsi yoldur',
      'Evet, en son ıslanan kareler yoldur',
    ],
    a: 'Su her yere yayıldı, çıkmaz sokaklara da. Düşman sadece oyuncuya bir yol olduğunu biliyor. Ama her kare suyun nereden geldiğini hatırlarsa oyuncudan geriye doğru gidebilirsin. Çıkan yol da en kısası olur.',
    parca: R`
var from_whom = {"c": "b", "b": "a"}
print(from_whom["c"])   # b
# null: iz burada başlamış
path.reverse()        # diziyi ters çevirir`,
    g: `[[find_path(grid, start, target)]] düşmanın yürüyeceği kareleri versin.

- Yol [[start]] ile başlasın, [[target]] ile bitsin. Her adım yandaki boş bir kareye olsun.
- En kısa yolu versin.
- Hedefe ulaşılamıyorsa [[[]]] versin.
- Düşman zaten hedefteyse yolda tek kare olsun: [[start]].`,
    b: R`
extends Node
const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func neighbors(grid: Array, h: Vector2i) -> Array:
	var result = []
	for direction in DIRECTIONS:
		var k = h + direction
		if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] == 0:
			result.append(k)
	return result

func find_path(grid: Array, start: Vector2i, target: Vector2i) -> Array:
	return []`,
    i: [
      'Önce hedefe kadar yayılacaksın, sonra geri döneceksin. Geri dönebilmek için yayılırken neyi yazman lazım?',
      '"Görüldü" diye işaretlemek yerine karenin nereden geldiğini yaz. Sözlükte olan kare zaten görülmüştür.',
      'Hedef sözlükte yoksa yol yok. Varsa hedeften başla ve her karenin nereden geldiğine bakarak geri dön. Yol ters çıkar, sonunda çevir.',
    ],
  });

  B('astar', {
    s: 'Çamura basmak 5, çimene basmak 1 enerji. Düz gidersen 3 kare çamur var, dolanırsan 7 kare çimen. Geçen derste yazdığın kod hangisini seçer?',
    o: ['Çamuru seçer, 15 enerji harcar', 'Çimeni seçer, 7 enerji harcar', 'İkisini eşit görür, rastgele seçer'],
    a: 'O kod kareleri sayıyor, enerjiyi bilmiyor. 3 kare 7\'den az diye çamuru seçer ve 15 enerji harcar. Şimdi her kare için "buraya kadar kaç enerji harcadım?" diye sorman lazım.',
    parca: R`
var cost = {"a": 7, "b": 2}
var open_list = ["a", "b"]
# sırada en ucuzu olmalı: "b", indeksi 1
var x = open_list.pop_at(1)  # 1. indeks`,
    g: `Askerlerin hedefe en az yorularak gitsin. [[cheapest_path(grid, start, target)]] toplam bedeli **en düşük** yolu versin. İlk ve son kare de yolda olsun.

- Bu haritada sayıların anlamı değişti. [[0]] duvar. Öbür sayılar o kareye **girmenin** bedeli: 1 çimen, 5 çamur.
- Kısa yol pahalıysa uzun yolu seçsin.
- Hedefe ulaşılamıyorsa [[[]]] versin.

[[neighbors]] yeni haritaya göre hazır.`,
    b: R`
extends Node
# grid[y][x]: 0 = duvar, diğer sayılar = o kareye girme bedeli
const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

func neighbors(grid: Array, h: Vector2i) -> Array:
	var result = []
	for direction in DIRECTIONS:
		var k = h + direction
		if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] != 0:
			result.append(k)
	return result

func cheapest_path(grid: Array, start: Vector2i, target: Vector2i) -> Array:
	return []`,
    i: [
      'Geçen dersin koduyla başla. Sıradaki kareyi hangi satır seçiyor? Bir kareye daha ucuz bir yol bulursan ne yapmalısın?',
      'Her kareye kadar ne harcandığını bir sözlükte tut. Bekleyenler içinden en ucuzunu al. Yandaki kareye daha ucuza geldiysen eski sayıyı değiştir.',
      'Yeni yol karenin eski sayısından ucuzsa hem sayıyı hem [[came_from]] sözlüğünü değiştir. Aynı kareyi bekleyenlere iki kez ekleme.',
    ],
  });

  B('buyuko', {
    s: 'Listede 1000 farklı düşman var. Kodda tek bir döngü görüyorsun. Bu kod toplamda kabaca kaç karşılaştırma yapar?',
    kod: R`
var seen = []
for d in enemies:
	if not seen.has(d):
		seen.append(d)`,
    o: ['500 bin', '2 bin', 'Bin'],
    a: 'Dizideki [[has()]] her seferinde listeyi baştan sona gezer. İlk düşmanda 0, sonuncuda 999 karşılaştırma yapar, toplamı yaklaşık 500 bin. Düşman sayısı iki katına çıkarsa iş dört katına çıkar.',
    parca: R`
var seen = {}          # dizi değil, sözlük
seen["orc"] = true
print(seen.has("orc")) # aramaz, tek adım`,
    g: `Oyun 10 düşmanla akıyor, 400 düşmanla takılıyor. Sorun bu iki fonksiyonda. İkisi de doğru cevap veriyor ama çok yavaş.

- [[has_duplicate(d)]]: aynı eleman iki kez geçiyor mu? 400 elemanda 5.000 adımı geçmesin.
- [[common_items(a, b)]]: iki listede de olanlar, a'daki sırayla, her biri bir kez. 300'er elemanda 6.000 adımı geçmesin.

Dizilerde [[has]], [[count]], [[find]] ve [[if x in list]] kullanma. Hepsi listeyi baştan sona geziyor.`,
    i: [
      'Kod "bunu daha önce gördüm mü?" diye her seferinde bütün listeye bakıyor. Gördüklerini nerede tutsan aramaya gerek kalmaz?',
      'Sözlükte [[has]] kullanabilirsin, tek adım sürer. İkinci fonksiyonda döngüler iç içe olmasın, biri bitince öbürü başlasın.',
      'Ortak bir eleman bulunca onu sözlükten sil. Böylece aynı eleman sonuca iki kez girmez.',
    ],
  });

  B('bellek', {
    s: 'Dükkândaki otomat 1, 3 ve 4 değerinde para veriyor. Para üstünü hep sığan en büyük parayla tamamlıyor. 6 altın para üstünde ne olur?',
    o: ['3 para verir, oysa 2 parayla olurdu', '3 para verir, daha azı mümkün değil', '2 para verir, en azı da budur'],
    a: "Otomat önce 4 verir, kalan 2'yi 1 + 1 ile tamamlar. Üç para! Oysa 3 + 3 yeterdi. Her adımda en büyüğü almak her zaman en iyisi değil. Küçük tutarların cevabını bir yere yazarsan büyüğünü onlardan bulursun.",
    parca: R`
# paralar 1, 3, 4. n altına en az kaç para?
var least = [0, 1, 2, 1]   # n = 0, 1, 2, 3
# n = 4 için son verdiğin para neydi?
# geriye ne kaldı? cevabı tabloda.`,
    g: `Üç bulmaca var. Hepsinde büyük cevabı küçük cevaplardan bulacaksın.

- [[stairs(n)]]: karakter her adımda 1 ya da 2 basamak çıkıyor. n basamağı kaç farklı şekilde çıkar? 0 basamak için cevap 1. Hazır kod doğru ama [[stairs(50)]] çok uzun sürüyor.
- [[min_coins(coin_list, amount)]]: tutarı tam ödemek için en az kaç para lazım? Her paradan istediğin kadar var. Ödenemiyorsa [[-1]].
- [[best_bag(items, capacity)]]: eşyalar [[{"weight": 3, "value": 40}]] şeklinde, her birinden **bir tane** var. Çantaya sığan en yüksek toplam değer kaç?`,
    i: [
      'Son adımı düşün. Son basamağa nereden geldin? Son verdiğin para hangisiydi? Geriye daha küçük bir soru kalıyor.',
      "Merdivende son iki cevabı tutman yeter. Parada 0'dan tutara kadar bir tablo doldur, ödenemeyenlere çok büyük bir sayı yaz. Çantada tablo, her kapasite için en iyi değeri tutsun.",
      "Tabloda 0'ın cevabı bellidir, oradan başla. Çantada kapasiteyi büyükten küçüğe gez, yoksa aynı eşyayı iki kez koyarsın.",
    ],
  });

  B('oncelik', {
    s: 'İşleri ağaç gibi dizdin. Tek bir kural var: üstteki kutu, altındaki iki kutudan her zaman daha acil. En üstteki işi bitirdin. Kalanların en acili nerede?',
    o: [
      'Tepenin hemen altındaki iki kutudan birinde',
      'En alt sıranın son kutusunda',
      'Herhangi bir yerde, hepsine bakmak gerek',
    ],
    a: 'Daha aşağıda olsaydı üstündeki kutu ondan daha acil olurdu. O yüzden bin iş de olsa iki kutuya bakman yeter. Şimdi soru şu: en üst boşalınca ağacı nasıl düzeltirsin?',
    parca: R`
#      2        d = [2, 5, 3, 9, 6]
#    5   3      i'nin altındakiler:
#   9 6         2 * i + 1  ve  2 * i + 2
# i'nin üstündeki: (i - 1) / 2`,
    g: `Savaşta sıra kimde? [[Queue]] sınıfı bunu hızlıca söylesin.

- [[add(value, priority)]]: birini sıraya ekler.
- [[take()]]: önceliği **en küçük** olanı sıradan çıkarıp değerini verir. Kimse yoksa [[null]].
- [[count_left()]]: kaç kişi bekliyor?

Boşalan sıra yeniden dolabilsin. 300 kişi girip 300 kişi çıkarken 65.000 adımı geçme. Her seferinde bütün listeye bakarsan geçersin.`,
    b: R`
class Queue:
	func count_left() -> int:
		return 0

	func add(value, priority: float) -> void:
		pass

	func take() -> Variant:
		return null`,
    i: [
      'Yeni gelen en sona oturdu. Üstündekinden küçükse ne yapmalı? Ne zaman durmalı?',
      'Dizide [[[priority, value]]] ikilileri tut. Eklenen, üstündekinden küçük oldukça yukarı çıksın. En üstteki alınınca sondaki eleman oraya geçsin ve küçük çocuğuyla yer değiştirerek insin.',
      'Bir elemanın üstündeki, dizide [[(i - 1) / 2]] sırasındadır. İnerken iki çocuğa da bak ama dizinin dışına çıkma.',
    ],
  });

  B('zindan', {
    s: '12 odayı haritaya rastgele koyuyorsun. Her yeni odayı bir önceki odaya koridorla bağlıyorsun. Hiç ulaşılamayan bir oda çıkabilir mi?',
    o: ['Çıkmaz, odalar bir zincirin halkaları', 'Çıkar, uzaktaki odalar kopuk kalır', 'Şansa bağlı, yerleri rastgele'],
    a: "2. oda 1'e, 3. oda 2'ye bağlı. Koridorları takip edersen her odaya gidebilirsin. Odaların yeri rastgele ama hepsi mutlaka bir öncekine bağlanıyor.",
    parca: R`
var row = []
row.append(1)       # 1: duvar
row.append(1)
map.append(row)  # harita[y][x]`,
  });

  B('boss-a', {
    plan: [
      R`Üç soru da "buradan nereye, kaç adımda gidilir?" sorusuna dayanıyor. Önce onu cevaplayan tek bir yardımcı yaz.`,
      R`O yardımcı su gibi yayılsın ve ulaştığı her karenin adım sayısını bir sözlükte döndürsün.`,
      R`[[distance]] o sözlükten tek bir değer okur. Yoksa -1. Burada testleri çalıştır.`,
      R`[[nearest_chest]] aynı sözlükte sandıkları karşılaştırır. Ulaşılamayan sandık sözlükte yoktur.`,
      R`[[region_count]]: henüz görülmemiş her boş kareden yayıl, her yayılış bir bölge.`,
    ],
  });

  /* ---------------- Oyun sistemleri ---------------- */
  B('koni', {
    s: 'Muhafız sağa bakıyor, sen tam tepesindesin. Bir hesap, baktığı yön ile senin yönünün ne kadar aynı olduğunu söylüyor: tam aynıysa 1, tam tersse -1. Hesap kaç verir?',
    o: ['0', '0.5', '-0.5', '90'],
    a: "Ne önündesin ne arkasında, tam ortadasın. O yüzden sonuç 0. Artı çıkarsa öndesin, eksi çıkarsa arkadasın. Muhafız daha dar bir yeri görsün istersen 0 yerine 1'e yakın bir sınır seç.",
    parca: R`
var direction = a.direction_to(b) # boyu 1
print(facing.dot(direction))  # -1 ile 1
print(cos(deg_to_rad(60.0)))  # 0.5
# iki yön arası 60 dereceyse dot 0.5 verir`,
    g: `Gizlilik oyunu yapıyorsun. Oyunu deneyenler üç şey istiyor:

- "Arkasından geçerken görmesin." [[can_see(position, facing, target, reach, angle)]]: hedef yeterince yakınsa ve muhafızın görüş konisinin içindeyse [[true]] versin. [[angle]] koninin toplam açısı, derece olarak. Tam sınırdaki de görünsün, ondalıklı sayılar tam tutmayabileceği için küçük bir pay bırak. [[facing]]'in uzunluğu farklı olabilir, sonuç değişmesin.
- "Sırtından vurunca bonus olsun." [[is_behind(attacker, target, target_facing)]]: saldıran, hedefin arkasında mı?
- "Önce yakındakine koşsun." [[seen_items(position, facing, targets, reach, angle)]]: gördükleri, yakından uzağa.`,
    i: [
      'Muhafız 90 derece görüyor ve tam ortaya bakıyor. Sağına kaç derece, soluna kaç derece görür?',
      "Açının yarısının kosinüsünü bul. Bakışını [[normalized]] yap, hedefin yönüyle [[dot]]'unu al ve karşılaştır. Açı büyüdükçe kosinüs küçülür, işarete dikkat et.",
      'Arkada olup olmadığını da dot söyler. Bu sefer hedefin baktığı yönü, hedeften saldırana giden yönle karşılaştır ve işaretine bak.',
    ],
  });

  B('ganimet', {
    s: 'Efsane kılıç her sandıktan %5 şansla çıkıyor. 100 oyuncunun her biri 60 sandık açtı. Kaçı hâlâ kılıcı görmemiştir?',
    o: ['Yaklaşık 5', 'Hiçbiri, 20 sandıkta bir çıkar', 'Yaklaşık 40'],
    a: "Sandıklar öncekileri hatırlamaz, şans hep %5. 60 kez boş gelme ihtimali yaklaşık %4.6, yani 100 oyuncudan 4-5'i hiç kılıç görmez. Onlar da oyunu bozuk sanır. Bu yüzden oyunlar boş sandıkları sayar ve bir yerde kılıcı verir.",
    parca: R`
# 0 .... altın .... 70 . iksir . 95 kılıç 100
var roll = 72.0
# altın bölgesini geç, geriye ne kaldı?
print(roll - 70.0)   # 2.0`,
    g: `Ganimet tablosu bir liste, içinde [[{"name": "gold", "weight": 70}]] gibi satırlar var. Ağırlığı 3 olan eşya, 1 olandan üç kat sık çıksın. Toplam 100 olmak zorunda değil.

- [[total_weight(table)]]: ağırlıkların toplamı.
- [[pick(table, roll)]]: çıkan eşyanın adı. [[roll]] 0 ile toplam arasında bir sayı, uçlar dahil. Sınırdaki sayı sonraki eşyaya ait olsun. Mesela altın 70, sonraki iksirse tam 70.0 iksir versin. Tam toplam gelirse son eşyayı versin.

Şanssız oyuncu için bir de [[Chest.new(chance, guaranteed)]] yaz:

- [[open(dice)]]: zar şanstan küçükse efsane çıksın ve [[true]] versin.
- [[guaranteed]] 4 ise üst üste üç boş sandıktan sonra dördüncüsü kesin efsane olsun.
- Efsane çıkınca sayaç sıfırlansın.`,
    i: [
      'Atış 72, ilk eşyanın ağırlığı 70. İlk eşyayı geçtin. İkincinin içinde neredesin?',
      'Tabloyu gez. Atış bu eşyanın ağırlığından küçükse buldun. Değilse ağırlığı atıştan çıkar, sonrakine geç. Sandık boş açılışları kendi içinde saysın.',
      'Sandık iki durumda açılır: şans tutunca ya da yeterince boş çıkınca. İkisinde de sayacı sıfırla. Tablo bir şey bulamadan biterse son eşyayı ver.',
    ],
  });

  B('komut', {
    s: 'Harita editöründe bir duvar koydun, sonra geri aldın. Başka bir yere kapı koydun. Şimdi "yinele"ye basıyorsun. Ne olmalı?',
    o: [
      'Hiçbir şey, yinelenecek hamle kalmadı',
      'Duvar geri gelir, son geri alınan oydu',
      'Bir kapı daha konur, son hamle oydu',
    ],
    a: 'Kapıyı koyunca yeni bir hamle yaptın, geri aldığın duvar artık geçerli değil. O yüzden yinelenecek bir şey kalmadı. Editörlerin çoğu da böyle çalışır.',
    parca: R`
var history = ["a", "b"]
var last = history.pop_back()   # "b"

print(map.get(tile))   # yoksa null
map.erase(tile)        # anahtarı siler`,
    g: `Harita editörüne Ctrl+Z ekle. Harita bir sözlük: [[map[Vector2i(1, 1)] = "wall"]].

- [[PlaceCommand.new(map, cell, kind)]] bir hamledir. [[execute()]] kareye yeni şeyi koysun, [[revert()]] kareyi hamleden önceki haline getirsin. Orada su varsa su geri gelsin. Bir şey yoksa kare sözlükten silinsin.
- [[History]] hamleleri tutsun. [[run_command(k)]] hamleyi yapsın ve kaydetsin. [[undo()]] son hamleyi geri alsın, [[redo()]] son geri alınanı yeniden yapsın. İkisi de bir iş yaptıysa [[true]], yapacak bir şey yoksa [[false]] versin.

Unutma, yeni bir hamle yapılınca yinelenecek bir şey kalmasın.`,
    i: [
      'Hamle karede önceden ne olduğunu bilmeli. Bunu ne zaman kaydetmeli?',
      'İki liste tut: yapılanlar ve geri alınanlar. Geri alınan hamle birinden çıkıp öbürüne geçsin.',
      'Karede önceden bir şey yoksa geri alırken kareyi boşalt, varsa eskisini yaz. Yeni bir hamle yapılınca geri alınanlar silinsin.',
    ],
  });

  B('kayit', {
    s: 'Oyuncu 5 altınla oyunu kaydetti, kapattı, yeniden açtı. Kayıttan okunan altın ekranda nasıl görünür?',
    kod: R`
func _ready():
	var m = JSON.stringify({"gold": 5})
	var v = JSON.parse_string(m)
	print(v["gold"])`,
    cikti: '5.0',
    o: ['5.0', '5', 'null'],
    a: "JSON'da tek bir sayı türü var, Godot okurken hepsini [[float]] yapar. 5 yazarsın, 5.0 okursun. [[Vector2]]'yi ise hiç bilmez. Okuduğun değerleri eski haline sen çevirirsin.",
    parca: R`
var m = JSON.stringify({"health": 3})
var v = JSON.parse_string(m)  # bozuksa null
print(v.get("ok", 0))         # alan yoksa 0

var f = FileAccess.open(p, FileAccess.WRITE)
f.store_string(m)`,
    g: `Oyuncular kayıtlarını kaybetmesin. Kaydedilecekler: [[gold]], [[position]], [[items]].

- [[to_text()]]: bunları JSON metnine çevirsin. İçinde [["version"]] (değeri 2), [["gold"]], [["position"]] ([[[x, y]]] dizisi) ve [["items"]] olsun.
- [[from_text(m)]]: metinden hepsini geri yüklesin ve [[true]] versin. Metin bozuksa ya da içinden sözlük çıkmıyorsa [[false]] versin, oyuncunun elindekiler **hiç değişmesin**. Eksik olan için 0, [[Vector2.ZERO]] ya da boş dizi kullan.
- Oyunun ilk sürümünde altının adı [["coins"]]'ti, sürüm numarası da yoktu. O kayıtlar da açılsın.
- [[save(path)]] dosyaya yazsın. [[load_game(path)]] dosyadan okusun, dosya yoksa [[false]] versin.`,
    i: [
      'Bozuk bir kayıt gelirse oyuncunun altını değişmemeli. Kontrolü nereye koymalısın?',
      'Önce oku ve sonucun [[Dictionary]] olup olmadığına bak. Eski sürümse [["coins"]]\'i yeni adına çevir. Sonrası iki sürüm için de aynı. Değerleri [[get]] ile oku.',
      'Dosyayı açmadan önce var mı diye bak. [["version"]] yazmıyorsa kayıt eskidir. Oyuncunun değerlerini bütün kontroller bitince değiştir.',
    ],
  });

  B('izgara', {
    s: '1000 mermi, 1000 düşman var. Hepsini karşılaştırınca karede bir milyon kontrol. Haritayı 20 × 20 bölgeye ayırdın. Mermi sadece kendi bölgesine ve çevresindeki 8 bölgeye bakıyor. Düşmanlar eşit dağılmışsa kabaca kaç kontrol kalır?',
    o: ['22 bin', '110 bin', '500 bin'],
    a: '400 bölge var, her birinde 2-3 düşman olur. Dokuz bölgede 22 kadar düşman eder, 1000 mermiyle 22 bin kontrol. Bir milyondan çok daha az. Bunun için kimin hangi bölgede olduğunu bilmen lazım.',
    parca: R`
var p = Vector2(-10, 70)
print(Vector2i((p / 50.0).floor()))  # (-1, 1)

var region = {Vector2i(0, 0): [4, 7]}
print(region.get(Vector2i(9, 9), []))   # []`,
    g: `Ekranda yüzlerce düşman olunca oyun yavaşlıyor. Profiler tek bir yeri gösteriyor: "yakınımda kim var?" sorusu.

[[Grid]] sınıfı buna hızlı cevap versin:

- [[add(id, p)]] düşmanı yeriyle ekler, [[move_to(id, p)]] yerini değiştirir. Taşınan düşman eski yerinde bulunmasın.
- [[nearby_items(p, r)]]: p'ye uzaklığı en fazla r olanların id'leri, küçükten büyüğe. r bir bölgeden büyük olabilir, yerler eksi de olabilir.

[[Grid.new(cell_width)]] bir bölgenin kenar uzunluğunu alır. 800 düşman içinde bir arama 400 adımı geçmesin. Hazır [[nearby_items]] herkese tek tek bakıyor.`,
    b: R`
class Grid:
	var cell_width: float
	var positions := {}

	func _init(b: float):
		cell_width = b

	func add(id: int, p: Vector2) -> void:
		positions[id] = p

	func move_to(id: int, p: Vector2) -> void:
		pass

	func nearby_items(p: Vector2, r: float) -> Array:
		var s := []
		for id in positions:
			if positions[id].distance_to(p) <= r:
				s.append(id)
		return s`,
    i: [
      'Bir yerin hangi bölgede olduğunu nasıl hesaplarsın? Bir bölgede kimlerin olduğunu nerede tutarsın?',
      "Bir sözlük kullan: anahtar bölge, değer o bölgedeki id'ler. Düşman taşınınca onu eski bölgesinden çıkar. Ararken yarıçapın değdiği bölgeleri gez, sonra gerçek uzaklığa bak.",
      'Çemberin içine sığdığı kareyi düşün. Sol üst köşesi hangi bölgede, sağ altı hangisinde? Arasındaki bölgeleri iki döngüyle gez.',
    ],
  });

  B('dalga', {
    s: 'Silah 0.3 saniyede bir ateş etmeli, yani 3.75 saniyede 12 mermi. Ama telefon yavaş, her kare 0.25 saniye sürüyor. Kaç mermi çıkar?',
    kod: R`
func _ready():
	var counter = 0.0
	var bullet = 0
	for frame in 15:
		counter += 0.25
		if counter >= 0.3:
			counter = 0.0
			bullet += 1
	print(bullet)`,
    cikti: '7',
    o: ['7', '12', '15'],
    a: "Sayaç 0.3'ü tam tutturamıyor, 0.5'te doluyor. 0 yapınca fazladan geçen 0.2 saniye kayboluyor ve sadece 7 mermi çıkıyor. Sayacı sıfırlama, 0.3 çıkar.",
    parca: R`
counter += delta
counter -= 0.3   # harcanan düşer, artan kalır
# artan hâlâ 0.3'ten büyükse ne olmalı?`,
    g: `Dalgaları bir liste olarak yazacaksın, kod onları sırayla oynatacak: [[{"kind": "slime", "amount": 3, "interval": 1.0}]]

[[Manager.new(waves)]] bu listeyi alsın. [[update(delta)]] her karede çağrılacak.

- Her [[interval]] saniyede o dalgadan bir düşman gelsin ve [[spawned(kind)]] gönderilsin. Sayı dolunca sonraki dalga başlasın.
- Oyun takılırsa düşman eksik gelmesin. Uzun bir karede birkaç tanesi birden gelebilir. Artan süre dalgalar arasında da kaybolmasın.
- Son düşmandan sonra [[finished]] bir kez gönderilsin.

Biten nesneleri de atma, yeniden kullan. [[Pool.new(create)]] için:

- [[take()]] kenarda bekleyen varsa onu versin, yoksa [[create]] ile yenisini yapsın. Verdiği nesnenin [["alive"]] değeri [[true]] olsun.
- [[release(n)]] bu değeri [[false]] yapsın ve nesneyi kenara koysun. Aynı nesne iki kez bırakılırsa kenarda yine bir tane olsun.`,
    i: [
      'Yöneticinin bir kareden öbürüne hangi üç şeyi hatırlaması lazım?',
      'Hangi dalgada, o dalgadan kaç düşman geldi, ne kadar süre birikti? Bir karede birden çok düşman gelebilsin diye [[if]] yerine [[while]] yaz. Son dalga bitince döngüden çık.',
      'Süreyi sıfırlama, sadece aralık kadar azalt. Yoksa artan süre kaybolur. [[release]] aynı düşman için ikinci kez çağrılırsa bir şey yapmasın.',
    ],
  });

  B('boss-b', {
    plan: [
      R`Düşman hazır. Kuleden başla: önce sadece [[target]]. Menzil dışındakini ve ölüyü atla, en ilerideki kalsın. Üç test bununla geçer.`,
      R`Kulenin ateşi: beklemeyi azalt, hâlâ bekliyorsa çık, hedef yoksa çık, sonra vur ve beklemeyi yeniden kur.`,
      R`Oyunda önce sadece yürüyüşü ve kaçanları yaz, kule olmadan dene.`,
      R`Sonra kuleleri ve ölenlerin altınını ekle. Sıra önemli: yürü, ateş et, ölenler, kaçanlar.`,
      R`Düşman listesini gezerken silme, kalanlardan yeni bir liste yap.`,
    ],
  });

  /* ---------------- Profesyonel kod okuma ---------------- */
  B('stil', {
    s: "Bir arkadaşın can kodunu yazmış. Karakterin canı 10, iki kez üst üste 50 hasar yiyor. Ölüm müziği [[died]] signal'ine bağlı. Müzik kaç kez başlar?",
    kod: R`
signal died

var health := 10:
	set(value):
		health = maxi(value, 0)
		if health == 0:
			died.emit()

func _ready():
	died.connect(func(): print("music"))
	health -= 50
	health -= 50`,
    cikti: 'music\nmusic',
    o: ['İki kez', 'Bir kez', 'Hiç başlamaz'],
    a: 'İlk vuruşta can 0 oldu. İkincisinde yine 0 oldu ve signal bir daha gönderildi. Başkasının kodunu okurken hep şunu sor: bu iki kez çağrılırsa ne olur? Bu dersteki dosya bunu tek satırla engelliyor, okurken onu bul.',
    parca: R`
# Where to look in a script file:
# signal, const, @export, var
# then _ready, public funcs, _private funcs

var taken := mini(5, 12)   # 5`,
  });

  B('envanter', {
    s: 'Çantanda 1. yuva boş, 5. yuvada 3 iksir var. Bir yuva 5 iksir alıyor. Kod yuvaları baştan sona geziyor, iksiri sığdığı ilk yere koyuyor. Yeni iksir nereye gider?',
    o: ['1. yuvaya, tek başına', '5. yuvaya, ötekilerin yanına', 'Hiçbirine, çanta dolu görünür'],
    a: 'Boş yuva önce geldi, iksir oraya kondu. Böyle giderse çantan birer ikişer iksirle dolar. Birazdan okuyacağın [[add]] bunu iki döngüyle çözüyor. Hangi döngü ne yapıyor, okurken bul.',
    parca: R`
var bag := ["a", null, "b"]
for i in range(bag.size() - 1, -1, -1):
	print(i)   # 2, 1, 0`,
    g: `Envanter için üç iş geldi:

- **Hata:** "İksir toplayınca dolu yuvalar da yanıp sönüyor!" Menü, [[slot_changed]] gelince o yuvayı parlatıyor. Değişmeyen yuva için signal gönderilmesin.
- **İstek:** [[remove(item, amount)]]. Oyuncuda yeterince varsa azaltsın ve [[true]] versin. Yetmiyorsa hiçbir yuvaya dokunmasın, [[false]] versin. **Son** yuvadan başlasın, boşalan yuva [[null]] olsun, değişen her yuva için signal göndersin. Miktar yazılmazsa 1 sayılsın.
- **İstek:** [[swap(from, to)]]. Oyuncu iki yuvanın yerini değiştirebilsin, biri boş olabilir. İkisi için de signal gönderilsin.

Dosyada hazır olan bir hesabı yeniden yazma.`,
    i: [
      'Yığın doluysa [[moved]] kaç oluyor? [[remove]] ise önce kaç tane olduğunu bilmeli. Dosyada bunu söyleyen bir fonksiyon var mı?',
      'İlk döngü dolu yığınları geçsin. [[remove]] önce [[count_of]] ile yetip yetmediğine baksın. Sonra yuvaları sondan başa gezip alabildiğini alsın.',
      'Sondan başa gezmek için [[range]] geriye sayabilir. Yığında 0 kalırsa yuvayı boşalt. İki yuvayı değiştirirken birini geçici bir değişkende tut.',
    ],
  });

  B('fsm', {
    s: 'Aynı Dash nesnesi oyun boyunca kullanılıyor. İlk dash çok güzel. İkincisi daha başlarken bitiyor. Neden?',
    kod: R`
class Dash:
	var left := 0.2

	func enter():
		print("whoosh")

	func update(delta):
		left -= delta
		return left <= 0.0   # finished?`,
    o: [
      'left bir kez doldu, bir daha dolmuyor',
      "İkinci dash'te delta daha büyük geliyor",
      "Dash nesnesi ilk dash'ten sonra siliniyor",
    ],
    a: '[[left := 0.2]] sadece nesne yapılırken bir kez çalışır. İlk dash onu bitirdi, ikincisinde süre kalmadı. Her seferinde yeniden dolması gereken şeyi [[enter()]] içine yaz.',
    parca: R`
class SleepState extends State:
	func enter() -> void:
		player.velocity.x = 0.0

	func update(_delta: float) -> String:
		return "Idle"   # "" means stay here`,
    g: `Oyuncular dash istiyor. Oyun [[wants_dash = true]] yapacak, gerisini sen yazacaksın.

- Dash, karakterin en son baktığı yöne saniyede 600 piksel gitsin. Hiç yürümediyse sağa baksın.
- 0.2 saniye sürsün. Bitince yön tuşu basılıysa [["Run"]], değilse [["Idle"]] durumuna geçsin. Çıkarken [[velocity.x]] 0 olsun.
- Dash sırasında yeniden basmak bir işe yaramasın, sonraya da kalmasın. [[tick()]]'ten sonra [[wants_dash]] hep [[false]] olsun.
- İkinci ve üçüncü dash de ilki kadar sürsün.
- Dash'in başladığı kare de o 0.2 saniyeye dahil olsun.

Durumun adı [["Dash"]] olsun. Koşma ve durma eskisi gibi kalsın, [[IdleState]] ve [[RunState]]'e dokunmana gerek yok.`,
    i: [
      "Üç bilgi var: kalan süre, son bakılan yön ve dash isteği. Hangisi sadece Dash'e lazım?",
      'Yeni bir durum sınıfı yaz. Girerken süreyi doldursun ve hızı versin, çıkarken hızı 0 yapsın, [[update]] süreyi azaltsın. [[tick()]] önce yöne, sonra dash isteğine baksın, sonra eskisi gibi [[update]] çağırsın.',
      'Dash isteği her [[tick]] sonunda sıfırlansın, kullanılmamış olsa bile. Dash bitince oyuncu hâlâ bir yöne basıyor mu diye bak.',
    ],
  });

  B('ayikla', {
    s: 'Oyun durdu. Godot diyor ki: [[text]] özelliğine ulaşılamadı, çünkü [[null]] üstünde arandı. Yer: [[hud.gd]], 14. satır. Oraya [[level.gd]] 40. satırdan gelinmiş. Boş olan ne?',
    kod: R`
# hud.gd, line 14
$Bar/Coins.text = str(coins)

# level.gd, line 40
hud.update_coins(coins)`,
    o: ['$Bar/Coins, öyle bir node bulunamadı', 'coins, içine hiç sayı konmamış', 'hud, 40. satırda boş gelmiş'],
    a: "Mesaj sana noktanın **solundaki** şeyin boş olduğunu söylüyor, yani [[$Bar/Coins]]. [[hud]] boş olsaydı oyun 40. satırda dururdu. Büyük ihtimalle node'un adı ya da yeri değişmiş.",
    parca: R`
# Out of bounds get index '3'
# means: the array has no index 3
print("n: ", n, " size: ", names.size())
# önce tahmin et, sonra yazana bak`,
    i: [
      'İlk testi çalıştır ve mesajı oku. Hangi satır? Noktanın ya da köşeli parantezin solunda ne var? Her düzeltmeden sonra yeniden çalıştır.',
      "Şunları tek tek dene: tabloda olmayan oyuncu, üç kişilik tabloda ilk 99, boş tabloda ortalama, 1 ile 2'nin ortalaması, birinci sıradaki kişi.",
      "Tabloda olmayan oyuncu için [[get]] yedek bir değer alabilir. Sıralama 1'den, dizi 0'dan başlar. Ortalamada bölmeye dikkat et.",
    ],
  });

  B('duzenle', {
    s: 'Dün üye indirimi %20\'den %25\'e çıktı. Bugün bir oyuncu "iksirde indirimim eksik" diyor. Bu hata **bir daha olmasın** diye ne yaparsın?',
    kod: R`
if type == "sword":
	p = 50 * count * 0.75
elif type == "bow":
	p = 40 * count * 0.75
elif type == "potion":
	p = 5 * count * 0.8`,
    o: [
      'Oranı tek yere yazıp ona ad vermek',
      'Üç satıra da hatırlatma yorumu koymak',
      'Her değişiklikten sonra üçünü de denemek',
    ],
    a: 'İndirim üç satırda ayrı ayrı yazılı, birini değiştirmeyi unutmuşlar. Onu tek bir yere yazarsan unutacak bir şey kalmaz. Fiyatlar için de üç ayrı [[if]] yerine küçük bir tablo yeter.',
    parca: R`
const COLORS := {"fire": "red", "ice": "blue"}
print(COLORS.get("ice", "gray"))   # blue
print(COLORS.get("mud", "gray"))   # gray`,
    g: `Dükkâna kalkan geliyor: [["shield"]], 70 altın! Eklemeden önce [[total_price(type, count, is_member)]] fonksiyonunu düzelt. Eski fiyatların hiçbiri değişmesin:

- Kılıç 50, yay 40, iksir 5. Bilinmeyen eşya 0.
- Üyeye × 0.8. 10 ya da daha fazla alana ayrıca × 0.9. Sonuç tam sayı olsun, küsuratı at.

Kod da şöyle olsun:

- Fiyatlar [[const PRICES]] tablosunda dursun.
- [[0.8]] ve [[0.9]] kodda birer kez geçsin, ikisi de adı olan bir [[const]] olsun.
- [[elif]] olmasın, fonksiyonun içi en çok 8 satır olsun.`,
    i: [
      "Üç eşyanın kodunda aynı olan ne, farklı olan ne? Farklı olan sadece bir sayıysa ayrı [[if]]'lere gerek var mı?",
      'Fiyatı tablodan oku, bilinmeyen eşya için 0 ver. İndirimler bütün eşyalarda aynı, her birini bir kez yaz. Her adımdan sonra testleri çalıştır.',
      'Önce fiyatı adetle çarp. İki indirimi ayrı ayrı uygula, ikisi birden de gelebilir. Tam sayıya en sonda çevir.',
    ],
  });

  B('boss-r', {
    plan: [
      R`Kodu değiştirmeden önce her raporu bir fonksiyona bağla: kim saldırıyor, kim hedef seçiyor, kim ölümü duyuruyor, kim sıralıyor?`,
      R`Her rapor için önce onu çıkaran en küçük durumu düşün. Mesela canı 10 olana tam 10 vur.`,
      R`Tek rapor, tek değişiklik, testleri çalıştır. Sonra ötekine geç.`,
      R`"Yaşıyor mu?" sorusunun cevabı dosyada hazır. Aynı şartı elle yeniden yazma.`,
      R`İki küçük isteği en sona bırak, ikisi de aynı fonksiyonda.`,
    ],
  });

  /* ---------------- Final ---------------- */
  B('final', {
    s: "Dash yaparken dikene çarptın. Hasar kodu seni geri savuracak hızı verdi. Ama dash'in bitmesine daha birkaç kare var. Ne görürsün?",
    kod: R`
func take_damage(source):
	velocity = KNOCKBACK

# her karede:
if dash_time_left > 0.0:
	velocity = Vector2(facing * DASH_SPEED, 0)`,
    o: [
      'Dash sürer, dikenin içine dalarsın',
      "Geri savrulursun, hasar dash'i bitirir",
      'İki hız toplanır, havada asılı kalırsın',
    ],
    a: 'Hasar hızı bir kez yazdı, sonraki karede dash onun üstüne yazdı. O yüzden dikenin içine girdin. Tek başına doğru çalışan kodlar bir araya gelince böyle karışabilir. Bu projede en çok bununla uğraşacaksın.',
    parca: R`
if dash_time_left > 0.0:
	pass   # sadece dash hızı
else:
	pass   # yürüme, yerçekimi, zıplama
move_and_slide()   # en sonda, bir kez`,
  });

  /* ---------- düşman tasarımı ---------- */
  root.BILMECE('uyari', {
    s: 'Kurt atılmadan önce 0,2 saniye duruyor. Bir oyuncu gördüğü şeye yaklaşık 0,25 saniyede tepki veriyor. Oyuncular ne der?',
    o: ['Haksızlık, kaçacak zaman yok', 'Zor ama adil, önceden uyarıyor', 'Çok kolay, hep kaçıyorum'],
    a: 'Uyarı var ama oyuncu parmağını oynatamadan bitiyor. Ona göre kurt habersiz atılmış oluyor. Bu derste uyarının süresini oyuncunun tepkisine göre seçeceksin.',
    parca: `d["warning"] = true\nd["time"] = 0.0\nif d["time"] >= WARN_TIME:`,
  });
  root.BILMECE('aynidusman', {
    s: "Slime'ın koduna dokunmadan, sadece odaya blok koyarak onu iki kat zorlaştırabilir misin?",
    o: ['Evet, tavanı alçaltmak yeter', 'Hayır, hızını artırmak gerekir', 'Hayır, ikinci bir slime gerekir'],
    a: "Oyuncu slime'dan zıplayarak kaçıyor. Tavanı alçaltırsan yeterince zıplayamaz ve slime'ı geçmek zorlaşır.",
  });
  root.BILMECE('tekrar', {
    s: 'Bir bölümü geçmek ortalama 10 deneme istiyor. Her deneme 20 saniye, ölünce 10 saniyelik bir ekran geliyor. Oyuncu bölümde ne kadar süre oynamadan bekler?',
    o: ['Bir buçuk dakika, sürenin üçte biri', '10 saniye, önemsiz bir süre', 'Beş dakika, sürenin tamamı'],
    a: 'Onuncu denemede geçiyor, yani 9 kez ölüyor: 90 saniye bekleme, 200 saniye oyun. Ekranı 1 saniyeye indirsen zorluk aynı kalır, oyuncu o sürede dört deneme daha yapar.',
    parca: `for c in CHECKPOINTS:\n\tif c <= farthest:\n\t\tx = max(x, c)`,
  });
  root.BILMECE('agirlik', {
    s: 'Dev bir savaşçı yapıyorsun. Tam hıza çıkması 0,1 saniye sürüyor. Testçiler "kocaman ama tüy gibi" diyor. Hangi değişiklik onu daha ağır hissettirir?',
    o: ['Tam hıza 0,5 saniyede çıkması', 'En yüksek hızının yarıya inmesi', 'Boyunun bir buçuk katına çıkması'],
    a: 'Hızı yarıya inse de o hıza bir anda çıkar, sadece yavaş biri olur. Ağır biri geç kalkar, geç durur ve hızlı iner. Oyuncu ağırlığı bu sürelerden anlar.',
    parca: `const ACCELERATION = 400.0\nconst FALL_MULTIPLIER = 2.5`,
  });

  /* ---------- bölüm tasarımı ---------- */
  root.BILMECE('olcu', {
    s: 'Karakterin dash yapmadan en çok 5 kare geçebiliyor. Bölümdeki on çukurun hepsini 5 kare yaptın. Oyunu deneyen arkadaşın ne der?',
    o: ['Haksızlık, bastım ama zıplamadı', 'Çok kolay, uyudum', 'Çukurların hepsi aynı, fark etmedim'],
    a: '5 kareyi geçmek için tam kenardan zıplaman lazım. Biraz erken basarsan düşersin ve bunu oyunun hatası sanırsın. Karakterinin neyi rahat yaptığını bilmen gerekiyor.',
  });
  root.BILMECE('yazisiz', {
    s: "Oyuncuya dash'i yeni verdin. İlk odada çukurun dibi diken dolu. Oyuncu dash'i bilmeden zıpladı ve öldü. Ne düşünür?",
    o: [
      'Zıplamayı yanlış yaptım, bir daha zıplayayım',
      'Demek ki dash atmam gerekiyor',
      'Çıkış başka yerde olmalı, geri döneyim',
    ],
    a: 'Ölünce sadece bir şeyin yanlış gittiğini anlar. Büyük ihtimalle bildiği hareketi bir daha dener. Yeni hareketi, yanlış yapınca ölmediği bir yerde ver.',
  });
  root.BILMECE('kestirme', {
    s: 'İki yol da 20 saniye. Üst yolda üç para var ama on denemenin dördünde düşüyorsun, düşünce paralar da gidiyor. Alt yolda iki para var, tehlike yok. Çok para isteyen hangisinden gider?',
    o: ['Alttan, ortalamada daha çok para veriyor', 'Üstten, bir para fazla', 'Fark etmez, süreler aynı'],
    a: 'Üst yolda on denemenin altısında 3 para, toplam 18 para alırsın. Alt yolda on denemede 20 para. Tehlikeli yoldan gidilsin istiyorsan ödülü düşmeyi karşılayacak kadar büyük olmalı.',
  });
  root.BILMECE('nefes', {
    s: 'Dört odan var: ikisi zor dövüş, biri sakin, biri boss. En büyük an boss olsun istiyorsun. Sakin odayı nereye koyarsın?',
    o: ["Boss'tan hemen önceye", 'En başa, oyuncu ısınsın', "Boss'tan sonraya, oyuncu dinlensin"],
    a: 'Sakin odadan sonra gelen boss daha büyük hissedilir, çünkü arada gerilim bir düşer. Oyuncu da canını toplar. Sakin oda en başta olursa boss üçüncü zor dövüş olur.',
  });

  root.BILMECE('ziplasec', {
    s: 'Aynı oyunu üç kişi oynadı. Biri hiç ölmeden bitirdi. Biri birkaç kez öldü ama bitirdi. Biri de bitiremedi. Oyunu en çok hangisi beğenir?',
    o: ['Birkaç kez ölüp bitiren', 'Hiç ölmeden bitiren', 'Bitiremeyen, çünkü merak eder'],
    a: 'Küçük bir denemede en yüksek puanı birkaç can kaybedip bitirenler verdi. Herkes için böyle olmayabilir, sen de kendi oyuncularına bak.',
    parca: `const JUMP_SPEED = 600
# küçük sayı: alçak zıplama
# büyük sayı: yüksek ve uzun zıplama`,
  });
  root.BILMECE('izle', {
    s: 'Arkadaşın yaptığın odada takıldı, iki dakikadır aynı duvara zıplıyor. Yolu biliyorsun. Ne yaparsın?',
    o: ['Susarım, izlerim', 'Küçük bir ipucu veririm', 'Odanın kolay olduğunu söylerim'],
    a: 'Yardım edersen odayı geçer ama sen oyuncunun neden takıldığını öğrenemezsin. Çok sıkılırsa testi bitir, ama önce nerede kaldığını yaz.',
  });
  root.BILMECE('egri', {
    s: "Üç bölümün var. Oyuncular A'da ortalama 2, B'de 7, C'de 4 kez ölüyor. Dash B'de öğretiliyor, C'yi geçmek için dash lazım. Hangi sırayla koyarsın?",
    o: [
      "A, B, C ve B'nin başını kolaylaştırırım",
      'A, C, B ki sayılar düzgün artsın',
      'B, A, C ki zor kısım başta bitsin',
    ],
    a: "Sayılara bakınca A, C, B doğru görünüyor. Ama C'ye gelen oyuncu dash'i bilmiyor olurdu. Sıra hem zorluğa hem de oyuncunun o ana kadar ne öğrendiğine bağlı.",
    parca: `const ORDER = ["A", "B", "C"]
# ORDER[0] ilk oda`,
  });

  /* ---------- arena ve koloni ---------- */
  root.BILMECE('sikiciarena', {
    s: 'Her düşman 10 puan. Uzaktan vuran bir turda 12 düşman vuruyor. Yakından vuran 20 düşman vurabilecek hızda ama turun ortasında ölüyor. Hangisi daha çok puan alır?',
    o: ['Uzaktan vuran, 120 puan', 'Yakından vuran, 200 puan', 'İkisi de aynı, 100 puan'],
    a: 'Yakından vuran turun ortasında ölünce 10 düşmanda, 100 puanda kalıyor. Uzak durmak hem güvenli hem kârlı, oyuncular da öyle oynar. Bu derste puanı, eğlenceli olan hareketi ödüllendirecek şekilde değiştireceksin.',
    parca: `func on_lap(seconds):\n\tif seconds < 40:\n\t\tscore += 5   # hızlıya bonus`,
  });
  root.BILMECE('kolonidoy', {
    s: 'Köyde 6 kişi var. İkisi tarlada çalışıyor, dördü ormanda. Bir çiftçi günde 3 yemek çıkarıyor, herkes günde 1 yiyor. Bir hafta sonra ambar ne halde?',
    o: ['Bugünküyle aynı', 'Dolup taşmış', 'Bomboş'],
    a: 'İki çiftçi 6 yemek çıkarıyor, 6 kişi 6 yemek yiyor. Ambar aynı kalır. Köye bir kişi daha gelirse her gün 1 yemek eksilir.',
    parca: `gold -= rent\nif gold < 0:\n\tdebt = -gold   # eksik kalan`,
  });
  root.BILMECE('kolonidongu', {
    s: 'Köy normalde yediğinin 1,5 katını üretiyor. Aç kalanlar ise yarı güçle çalışıyor. Ambar boşaldı ve herkes bir gün aç kaldı. Ertesi gün ne olur?',
    o: ['Yine aç kalırlar', 'Toparlanırlar, normalde fazlası var', 'Karınları tam doyar, ambar boş kalır'],
    a: '1,5 katın yarısı 0,75 eder, yani yemek herkese yetmez. Aç kalınca az üretirler, az üretince yine aç kalırlar. Bu derste bu döngüden çıkacak bir yol açacaksın.',
    parca: `# taban: en az bu kadar\nvar speed = max(40, 100 - damage)`,
  });
  root.BILMECE('kolonikartopu', {
    s: 'İki oyuncu 100 altınla başlıyor. Birinin altını her tur %20 büyüyor, öbürü her tur 25 altın kazanıyor. Üç tur sonra 173 ve 175 altınları var. On tur sonra ne olur?',
    o: ['Birincinin altını öbürünün bir buçuk katını geçer', 'Yine başa baş giderler', 'İkinci az farkla önde olur'],
    a: 'On tur sonra birincide 619, ikincide 350 altın var. Kazanç eldeki altına bağlı olunca her tur bir öncekinden fazla getirir. Buna kartopu etkisi (snowball) denir.',
    parca: `func upgrade_cost(level):\n\t# seviye arttıkça pahalı\n\treturn level * 30`,
  });
  root.BILMECE('koloniotuz', {
    s: 'Köyü iki taktikle onar kez denedin. İlkinde ortalama 14 kişi kaldı ama on köyün dördü dağıldı. İkincisinde ortalama 11 kişi kaldı, hiçbiri dağılmadı. Hangi taktik daha iyi?',
    o: ['Oyuncunun ne istediğine bağlı', 'İlki, ortalaması yüksek', 'İkincisi, dağılan yok'],
    a: 'Büyük köy isteyen riski göze alır. Köyünü kaybetmek istemeyen ikincisini seçer. İkisi de akla yatkınsa oyunun iki ayrı oynanışı var. Bunu görmek için ortalamadan başka sayılara da bakman gerekiyor.',
    parca: `# üç oyuncu, üç ayrı ölçü\nvar alive = 27      # / 30\nvar average = 14.5\nvar worst = 3`,
  });

  root.BILMECE('teshis', {
    s: 'Beş arkadaşın oyununu denedi, beşi de "biraz sıkıcı" dedi. Yarın ilk iş ne yaparsın?',
    o: ['Birini oynarken izlerim', 'Yeni bir düşman eklerim', 'Müziği daha hareketli yaparım'],
    a: 'Sıkıldıkları yeri bilmiyorsun. Yeni düşman eklersen belki sorunu saklarsın, belki büyütürsün. Önce nerede ve ne yaparken sıkıldıklarını gör.',
    parca: `const WALK = 11.0  # saniye\nconst ROOMS = 8\nprint(WALK * ROOMS)  # 88.0`,
  });

  /* ---------- değişen istek, devralınan kod ---------- */
  root.BILMECE('canta', {
    s: 'Çanta kodunu baştan yazıyorsun. Dükkân, sandık ve görev sistemi de çantayı kullanıyor. Onlar bozulmasın diye neyi aynı tutman yeter?',
    o: ['Çantaya sordukları soruların cevaplarını', 'Çantanın içindeki dizinin adını', 'Çantanın bütün satırlarını'],
    a: 'Dükkân çantanın içini bilmez, sadece sorar: "Yer var mı? Kaç tane var?" Cevaplar doğruysa içeride dizi mi var sözlük mü, fark etmez.',
    parca: `var ammo = {}\nammo["arrow"] = ammo.get("arrow", 0) + 1`,
  });
  root.BILMECE('cantaistek', {
    s: 'Oyuncu sandıktan kılıç aldı ama çantası doluydu. Kod önce kılıcı sandıktan sildi, sonra çantaya ekleyemedi. Kılıç nerede?',
    o: ['Hiçbir yerde', 'Sandıkta', 'Hem sandıkta hem çantada'],
    a: 'Kılıç sandıktan silindi ama çantaya girmedi. Oyuncu kılıcını kaybetti, bir hata mesajı bile görmedi.',
    parca: `func board(passenger):\n\tif not sit(passenger):   # yer yoksa\n\t\treturn false   # bilet yanmasın\n\ttickets -= 1\n\treturn true`,
  });
  root.BILMECE('devral', {
    s: 'Yapay zekâ sana bir fonksiyon yazdı. Bir kez denedin, doğru çalıştı. Hata varsa en çok nerede olabilir?',
    o: ['Denemediğin sınırlar, mesela can tam 0 iken', 'Hiçbir yer, denedim ve çalıştı', 'Fonksiyonun adı'],
    a: 'Kolay örnek genelde doğru çalışır. Hatalar çoğunlukla sınırlarda olur: can tam 0 iken, can doluyken, liste boşken.',
    parca: `func check():\n\tif area(2, 3) != 6:\n\t\treturn false\n\treturn area(0, 5) == 0`,
  });
  root.BILMECE('sessizhata', {
    s: 'Bu kod çalışınca ekranda ne yazar?',
    kod: `func _ready():
	var today = ["ekmek"]
	var yesterday = today
	today.append("peynir")
	print(yesterday)`,
    cikti: `["ekmek", "peynir"]`,
    o: ['Dünkü listede peynir de var', 'Dünkü listede sadece ekmek var', 'Hata verir'],
    a: 'Liste kopyalanmadı, iki ad da aynı listeyi gösteriyor. Bugüne eklediğin peynir düne de eklendi.',
    parca: `var yesterday = today.duplicate()\ntoday.append("peynir")   # dün aynı kaldı`,
  });

  /* ---------- kendi oyunun ---------- */
  root.BILMECE('soz', {
    s: 'Oyununun sözü "Işığın bitmeden mağaradan kaç". Bir arkadaşın üç fikir verdi ama birine yer var. Hangisi?',
    o: [
      'Işık azaldıkça karanlıkta gözler belirsin',
      'Mağarada çiftlik kurulabilsin',
      'Kahramanın 30 farklı şapkası olsun',
    ],
    a: 'Karanlıkta beliren gözler oyuncuyu daha hızlı kaçırır, tam bu oyuna göre. Çiftlik oyuncuyu durdurur. Şapkalar ise oyunu değiştirmez, sadece senin zamanını alır.',
    parca: `const COLORS = ["red", "blue"]\n\nfunc is_ours(card):\n\treturn card["color"] in COLORS`,
  });
  root.BILMECE('bitir', {
    s: 'Oyunun saniyede ortalama 60 kare çiziyor. Ama oyuncu "her dalgada kasıyor" diyor. Kim haklı?',
    o: [
      'Oyuncu, tek bir kare çok uzun sürüyor olabilir',
      'Sayı haklı, 60 kare yeter',
      'İkisi de, oyuncunun ekranı bozuk',
    ],
    a: '59 kare hızlı, bir kare çok yavaşsa ortalama yine güzel çıkar. Ama ekran o karede donar ve oyuncu bunu görür.',
    parca: `var tallest = 0\nfor h in heights:\n\ttallest = max(tallest, h)`,
  });
})(typeof window !== 'undefined' ? window : globalThis);
