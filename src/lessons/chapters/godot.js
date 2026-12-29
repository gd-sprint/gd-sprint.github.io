/* godot.js — Bölüm: Godot sahneleri. Her ders tree.js'teki sahne ağacında çalışır; aynı testler gerçek Godot'ta da geçer. */
(function (root) {
  'use strict';
  const D = root.DERS,
    R = String.raw;

  D('agac', 'g', 'Scene tree: $, yollar ve @onready', {
    sahne: {
      kok: [
        'Player',
        'Node2D',
        { script: '@' },
        [
          ['Weapon', 'Node2D', { position: [20, 0] }, [['Muzzle', 'Marker2D', { position: [12, -4] }]]],
          [
            'UI',
            'CanvasLayer',
            {},
            [['Box', 'VBoxContainer', {}, [['HealthLabel', 'Label', { tek: true, text: '?' }]]]],
          ],
        ],
      ],
    },
    k: `**Scene tree**, oyundaki bütün node'ların bağlı olduğu ağaçtır. Her node'un bir türü, bir adı ve bir parent'ı vardır. Altında çocukları da olabilir.

Bu derste şu sahneyle çalışacaksın:

~~~
Player (Node2D)            ← script'in burada
├ Weapon (Node2D)
│  └ Muzzle (Marker2D)
└ UI (CanvasLayer)
   └ Box (VBoxContainer)
      └ HealthLabel (Label)  ← benzersiz ad: %HealthLabel
~~~

Bir çocuğa iki yolla ulaşırsın:

- **Yolunu yazarak:** [[$Weapon/Muzzle]]. Bu, [[get_node("Weapon/Muzzle")]] ile aynıdır.
- **Benzersiz adıyla:** [[%HealthLabel]]. Editörde node'a sağ tıkla, "Benzersiz İsim olarak Erişim" (Access as Unique Name) seç. Node'u sonradan başka yere taşısan da çalışır.

Değişkenler oluşurken çocuklar daha hazır değildir. [[@onready]] yazarsan Godot o satırı [[_ready()]]'den hemen öncesine bırakır:

~~~
@onready var muzzle: Marker2D = $Weapon/Muzzle
~~~

Yolu en üste bir kez yaz, sonra hep [[muzzle]] kullan. Node'un yeri değişirse sadece bu satırı düzeltirsin.

**Konum:** [[position]] parent'a göre, [[global_position]] haritaya göre yerdir. Oyuncu yürüyünce namlunun [[position]] değeri değişmez.

Yolu yanlış yazarsan [[$Yok]] sana [[null]] verir ve sonraki satır "null instance" hatası verir. Bu hatayı görünce önce yola bak.`,
    g: R`
- [[@onready]] ile [[muzzle]] (Silah/Namlu) ve [[health_label]] (benzersiz ad) değişkenlerini tanımla.
- [[_ready()]] içinde yazıyı [["Can: 100"]] yap.
- [[func show_health(c: int) -> void]]: yazıyı güncelle.
- [[func muzzle_point() -> Vector2]]: merminin çıkacağı **dünya** konumu.
- [[func child_total() -> int]]: Oyuncu'nun doğrudan çocuk sayısı.
`,
    b: R`
extends Node2D

func _ready() -> void:
	pass

func show_health(c: int) -> void:
	pass

func muzzle_point() -> Vector2:
	return position

func child_total() -> int:
	return 0
`,
    z: R`
extends Node2D

@onready var muzzle: Marker2D = $Weapon/Muzzle
@onready var health_label: Label = %HealthLabel

func _ready() -> void:
	show_health(100)

func show_health(c: int) -> void:
	health_label.text = "Can: %d" % c

func muzzle_point() -> Vector2:
	return muzzle.global_position

func child_total() -> int:
	return get_child_count()
`,
    i: [
      '[[@onready var muzzle: Marker2D = $Weapon/Muzzle]] ve [[@onready var health_label: Label = %HealthLabel]].',
      '[[_ready]] içinde kendi fonksiyonunu çağır: [[show_health(100)]]. Aynı metni iki yere yazma.',
      'Dünya konumu için [[muzzle.global_position]].',
    ],
    t: [
      ['%HealthLabel.text', '"Can: 100"'],
      ['show_health(35)\nreturn %HealthLabel.text', '"Can: 35"', 'show_health(35)'],
      ['muzzle_point()', 'Vector2(32, -4)'],
      [
        'position = Vector2(100, 50)\nreturn muzzle_point()',
        'Vector2(132, 46)',
        'Oyuncu hareket edince namlu da gider',
      ],
      ['child_total()', '2'],
      ['muzzle == $Weapon/Muzzle', 'true'],
      [
        'health_label benzersiz adla bulunuyor',
        T =>
          /@onready\s+var\s+health_label\b[^\n]*(%HealthLabel|["\']%HealthLabel["\'])/.test(T.src.replace(/#.*/g, ''))
            ? true
            : 'health_label için uzun yolu yazma, %HealthLabel kullan. Yazı başka bir kutuya taşınınca yol bozulur, bu ad bozulmaz.',
      ],
    ],
    ne: "Node'lara $ yoluyla ve benzersiz adla ulaştın, yolları @onready ile script'in başında topladın.",
    oyun: "Godot script'lerinin en üstünde genelde bunları görürsün: signal'ler, @export ayarlar ve @onready node'lar.",
    q: {
      c: [
        R`
extends Node2D

func _ready():
	position = Vector2(10, 0)
	var c = Node2D.new()
	c.position = Vector2(5, 5)
	add_child(c)
	print(c.position, " ", c.global_position)`,
        ['(5.0, 5.0) (15.0, 5.0)', '(15.0, 5.0) (5.0, 5.0)', '(5.0, 5.0) (5.0, 5.0)'],
        "position parent'a göre, global_position dünyaya göredir.",
      ],
      h: [
        R`
extends Node

func _ready():
	var box = Node.new()
	box.name = "Box"
	add_child(box)
	var tag = Label.new()
	tag.name = "Text"
	tag.text = "Merhaba"
	box.add_child(tag)
	print($Text.text)`,
        11,
        '\tprint($Box/Text.text)',
        'Merhaba',
        "Text doğrudan çocuk değil, Kutu'nun içinde. Yol, script'in bulunduğu node'dan başlar.",
      ],
      k: [
        "[[func names(n: Node) -> Array]]: verilen node'un doğrudan çocuklarının adları (String olarak).",
        'func names(n: Node) -> Array:\n\treturn []',
        'func names(n: Node) -> Array:\n\treturn n.get_children().map(func(c): return str(c.name))',
        [
          [
            'var n = Node.new()\nfor a in ["A", "B"]:\n\tvar c = Node.new()\n\tc.name = a\n\tn.add_child(c)\nreturn names(n)',
            '["A", "B"]',
            'İki çocuk',
          ],
          ['names(Node.new())', '[]'],
        ],
      ],
    },
  });

  D('yasam', 'g', "Lifecycle: _init'ten queue_free'ye", {
    sahne: { kok: ['Bullet', 'Area2D', { script: '@' }, [['Iz', 'Node2D']]] },
    k: `**Lifecycle**, bir node'un oluşmasından silinmesine kadar geçen süredir. Bu sırada Godot şu fonksiyonları sırayla çağırır:

- [[_init()]]: node oluştu ama daha ağaçta değil.
- [[_enter_tree()]]: ağaca girdi. **Önce parent**, sonra çocuklar.
- [[_ready()]]: hazır. **Önce çocuklar**, sonra parent. Yani parent'ın [[_ready]]'si çalışınca bütün çocuklar hazırdır.
- [[_process(delta)]]: her çizim karesinde. Görüntü ve menüler için.
- [[_physics_process(delta)]]: saniyede 60 kez. Hareket ve çarpışma için.
- [[_exit_tree()]]: ağaçtan çıkarken.

Node'u [[queue_free()]] ile silersin. Silme **karenin sonunda** olur, alttaki satırlar yine çalışır. Çalışmasını istemiyorsan [[return]] yaz:

~~~
if lifetime <= 0.0:
    queue_free()
    return
~~~

**Silinen hedefe dikkat et.** Mermi bir düşmanı kovalıyor ve düşman öldü. [[target]] o zaman [[null]] olmaz. Kullanırsan "previously freed" hatası alırsın. Önce [[is_instance_valid(target)]] ile bak.

Yeni bir node'a değer vereceksen bunu [[add_child()]]'dan önce yap. Eklediğin anda [[_ready()]] çalışır.`,
    g: R`
Bir güdümlü mermi yaz:

- [[@export var speed := 200.0]], [[@export var lifetime := 1.0]], [[var target: Node2D]], [[var direction := Vector2.RIGHT]].
- [[_physics_process(delta)]]: ömrü azalt; 0 ya da altına inince [[queue_free()]] ve çık. Hedef **geçerliyse** yönü ona çevir. Sonra [[position]]'ı yön × hız × delta kadar ilerlet.
- [[_exit_tree()]]: [["mermi gitti"]] yazdır.
- [[func is_target_valid() -> bool]].
`,
    b: R`
extends Area2D

@export var speed := 200.0
@export var lifetime := 1.0

var target: Node2D
var direction := Vector2.RIGHT

func is_target_valid() -> bool:
	return false

func _physics_process(delta: float) -> void:
	pass
`,
    z: R`
extends Area2D

@export var speed := 200.0
@export var lifetime := 1.0

var target: Node2D
var direction := Vector2.RIGHT

func is_target_valid() -> bool:
	return is_instance_valid(target)

func _physics_process(delta: float) -> void:
	lifetime -= delta
	if lifetime <= 0.0:
		queue_free()
		return
	if is_target_valid():
		direction = global_position.direction_to(target.global_position)
	position += direction * speed * delta

func _exit_tree() -> void:
	print("mermi gitti")
`,
    i: [
      '[[is_target_valid]]: [[return is_instance_valid(target)]]. null için de silinmiş nesne için de false verir.',
      'Sıra: ömrü azalt → bittiyse [[queue_free()]] + [[return]] → yönü güncelle → ilerle.',
      "Yön: [[global_position.direction_to(target.global_position)]]. Farklı parent'ları olabileceği için [[global_position]] kullan.",
    ],
    t: [
      [
        'lifetime = 0.3\n_physics_process(0.2)\nvar a = is_queued_for_deletion()\n_physics_process(0.2)\nreturn [a, is_queued_for_deletion()]',
        '[false, true]',
        'Ömrü zamanla azalır, dolunca silinir',
      ],
      ['_ilerle(0.5)\nreturn absf(position.x - 100.0) < 8.0', 'true', 'Yarım saniyede yaklaşık 100 piksel'],
      [
        'target = Node2D.new()\nget_parent().add_child(target)\ntarget.position = Vector2(0, 500)\n_ilerle(0.5)\nvar p = position\ntarget.queue_free()\nreturn p.y > 85.0 and absf(p.x) < 1.0',
        'true',
        'Hedefe döner',
      ],
      [
        'target = Node2D.new()\nget_parent().add_child(target)\ntarget.position = Vector2(0, 500)\n_ilerle(0.2)\ntarget.queue_free()\n_ilerle(0.2)\nreturn [is_target_valid(), position.y > 60.0]',
        '[false, true]',
        'Hedef silinince yoluna devam eder',
      ],
      [
        'var net = get_tree()\nvar p = get_parent()\nvar before = p.get_child_count()\nlifetime = 0.3\nset_meta("x", 1)\nreturn [before - p.get_child_count(), is_queued_for_deletion()]',
        '[0, false]',
        'Ömrü bitmeden silinmez',
      ],
      [
        'lifetime = 0.0\n_physics_process(0.1)\nreturn [is_queued_for_deletion(), position]',
        '[true, Vector2(0, 0)]',
        'Ömrü bitince silinir ve hareket etmez',
      ],
      [
        'Ağaçtan çıkarken "mermi gitti" yazdırır',
        s => {
          const c = s.taze(),
            once = c.out.length;
          GD.runIn(c.rt, c.inst, 'get_parent().remove_child(self)');
          return (!once && c.out.join() === 'mermi gitti') || '_exit_tree içinde "mermi gitti" yazdır';
        },
      ],
    ],
    ne: 'Kendini zamanı gelince silen ve hedefi yok olsa da çökmeyen bir mermi yazdın.',
    oyun: 'Düşmanın üstünde çıkan hasar sayısı da süresi dolunca kendini siler.',
    q: {
      c: [
        R`
extends Node

class Child extends Node:
	func _ready():
		print("çocuk")

func _init():
	print("init")
	add_child(Child.new())

func _ready():
	print("ebeveyn")`,
        ['init\nçocuk\nebeveyn', 'init\nebeveyn\nçocuk', 'çocuk\ninit\nebeveyn'],
        '[[_ready]] aşağıdan yukarı çalışır: önce çocuklar, sonra parent.',
      ],
      h: [
        R`
extends Node
var health = 1

func hit():
	health -= 1
	if health <= 0:
		queue_free()
	print("canı kaldı: ", health)

func _ready():
	hit()
	print("son")`,
        7,
        '\t\tqueue_free(); return',
        'son',
        '[[queue_free()]] fonksiyonu bitirmez; ardından [[return]] gelmezse ölü düşman konuşmaya devam eder.',
      ],
      k: [
        "[[extends Node]]: [[var remaining := 3.0]], [[signal finished]]. [[_process(delta)]] geri saysın; 0'a inince [[remaining]] 0.0 olsun, [[finished]] bir kez yayılsın ve [[set_process(false)]] ile dursun.",
        'extends Node\n\nsignal finished\nvar remaining := 3.0\n\nfunc _process(delta: float) -> void:\n\tpass',
        'extends Node\n\nsignal finished\nvar remaining := 3.0\n\nfunc _process(delta: float) -> void:\n\tremaining = maxf(remaining - delta, 0.0)\n\tif remaining == 0.0:\n\t\tset_process(false)\n\t\tfinished.emit()',
        [
          ['_process(1.0)\nreturn remaining', '2.0', 'Geri sayar'],
          [
            'var g = []\nfinished.connect(func(): g.append(1))\n_process(5.0)\nreturn [remaining, g.size(), is_processing()]',
            '[0.0, 1, false]',
            'Biter ve durur',
          ],
        ],
      ],
    },
  });

  const DUSMAN_G = `extends Node2D
signal died(score)
var health := 20
func take_damage(n: int) -> void:
	health -= n
	if health <= 0:
		died.emit(10)
		queue_free()
func freeze(b: bool) -> void:
	set_meta("frozen", b)
`;
  D('grup', 'g', 'Gruplar ve "aşağı çağır, yukarı signal ver"', {
    sahne: {
      kok: [
        'Level',
        'Node2D',
        { script: '@' },
        [
          [
            'Enemies',
            'Node2D',
            {},
            [
              ['Slime', 'Node2D', { script: DUSMAN_G, grup: ['enemy'], position: [30, 0] }],
              ['Orc', 'Node2D', { script: DUSMAN_G, grup: ['enemy'], position: [90, 0], health: 50 }],
              ['Bat', 'Node2D', { script: DUSMAN_G, grup: ['enemy', 'ucan'], position: [300, 0] }],
            ],
          ],
          ['Score', 'Label', { text: '0' }],
        ],
      ],
    },
    k: `**Grup**, node'lara verdiğin bir etikettir. Bütün düşmanları [["enemy"]] grubuna koyarsan ağacın neresinde olurlarsa olsunlar hepsine birden ulaşırsın.

~~~
get_tree().get_nodes_in_group("enemy")
get_tree().call_group("enemy", "freeze", true)
node.is_in_group("enemy")
~~~

- İlk satır gruptaki bütün node'ları verir.
- İkinci satır hepsinde [[freeze(true)]] çağırır.
- Üçüncü satır node bu grupta mı diye bakar.

Gruba editördeki Gruplar (Groups) panelinden ya da [[add_to_group("enemy")]] ile eklersin.

Düşmanı **adından** tanıma ([[if body.name == "Orc"]]). İkinci orkun adı [[Ork2]] olur. Gruba bak ya da [[has_method("take_damage")]] ile hasar alıp alamadığını sor.

Şöyle bir satır da sorun çıkarır:

~~~
get_parent().get_parent().get_node("UI/Score").text = "10"
~~~

Düşmanı başka bir bölüme koyunca bu yol yanlış olur. **Aşağı doğru fonksiyon çağır, yukarı doğru signal gönder.** Parent çocuğunu bilir, çocuk parent'ını bilmez.

Düşmanda [[signal died(points)]] olsun, ölünce göndersin. Bölüm bu signal'e bağlansın ve puanı kendisi eklesin:

~~~
for d in $Enemies.get_children():
    d.died.connect(_on_enemy_died)
~~~`,
    g: R`
Düşman script'i hazır: [[signal died(points)]], [[health]], [[take_damage(n)]], [[freeze(b)]]. Üçü de [["enemy"]] grubunda.

Bölüm script'inde:
- [[var score := 0]]. [[_ready()]] içinde bütün düşmanların [[died]] signal'ine bağlan; öldükçe skoru artır ve [[$Score]] yazısını güncelle.
- [[func explosion(center: Vector2, radius: float, damage: int) -> int]]: yarıçaptaki düşmanlara hasar ver, kaç düşman vurduğunu döndür.
- [[func freeze_all(b: bool) -> void]]: tek satırda, [[call_group]] ile.
- [[func nearest(p: Vector2) -> Node2D]]: en yakın düşman, yoksa null.
`,
    b: R`
extends Node2D

var score := 0

func _ready() -> void:
	pass

func explosion(center: Vector2, radius: float, damage: int) -> int:
	return 0

func freeze_all(b: bool) -> void:
	pass

func nearest(p: Vector2) -> Node2D:
	return null
`,
    z: R`
extends Node2D

var score := 0

func _ready() -> void:
	for d in get_tree().get_nodes_in_group("enemy"):
		d.died.connect(_on_enemy_died)

func _on_enemy_died(points: int) -> void:
	score += points
	$Score.text = str(score)

func explosion(center: Vector2, radius: float, damage: int) -> int:
	var n := 0
	for d in get_tree().get_nodes_in_group("enemy"):
		if d.global_position.distance_to(center) <= radius:
			d.take_damage(damage)
			n += 1
	return n

func freeze_all(b: bool) -> void:
	get_tree().call_group("enemy", "freeze", b)

func nearest(p: Vector2) -> Node2D:
	var best: Node2D = null
	for d in get_tree().get_nodes_in_group("enemy"):
		if best == null or d.global_position.distance_to(p) < best.global_position.distance_to(p):
			best = d
	return best
`,
    i: [
      'Bağlanma: [[d.died.connect(_on_enemy_died)]]. Fonksiyon adını parantezsiz ver; puanı signal kendisi getirir.',
      'Patlama: gruptaki herkesi gez, [[global_position.distance_to(center)]] ile süz, [[take_damage]] çağır, say.',
      '[[get_tree().call_group("enemy", "freeze", b)]]. En yakın: ilk elemanla başla, daha yakını buldukça değiştir.',
    ],
    t: [
      ['explosion(Vector2(0, 0), 100.0, 5)', '2'],
      ['explosion(Vector2(0, 0), 90.0, 5)', '2'],
      ['explosion(Vector2(0, 0), 100.0, 25)\nreturn [score, $Score.text]', '[10, "10"]', 'Ölen düşman skor getirir'],
      [
        'explosion(Vector2(0, 0), 999.0, 99)\n_ilerle(0.1)\nreturn [score, $Enemies.get_child_count()]',
        '[30, 0]',
        'Hepsi ölünce',
      ],
      ['freeze_all(true)\nreturn $Enemies/Bat.get_meta("frozen", false)', 'true', 'Grup çağrısı'],
      ['str(nearest(Vector2(80, 0)).name)', '"Orc"'],
      [
        'explosion(Vector2(0, 0), 999.0, 99)\n_ilerle(0.1)\nreturn nearest(Vector2(0, 0)) == null',
        'true',
        'Düşman kalmayınca null',
      ],
    ],
    ne: "Düşmanların ölümünü signal'le skora bağladın, patlama ve dondurmada hepsine grup üzerinden ulaştın.",
    oyun: 'Düşman skoru bilmediği için aynı düşmanı her bölüme koyabilirsin.',
    q: {
      c: [
        R`
extends Node

func _ready():
	for i in 3:
		var n = Node.new()
		if i != 1:
			n.add_to_group("gold")
		add_child(n)
	print(get_tree().get_nodes_in_group("gold").size(), " ", get_child_count())`,
        ['2 3', '3 3', '2 2'],
        'Grup sadece etiketlenenleri sayar; çocuk sayısı hepsini.',
      ],
      h: [
        R`
extends Node
signal died(points)

func _increase(p):
	print("puan ", p)

func _ready():
	died.connect(_increase(5))
	died.emit(10)`,
        8,
        '\tdied.connect(_increase)',
        'puan 10',
        'Parantez yazınca fonksiyon o an **çalışır** ve sonucu bağlanmaya çalışılır. Bağlarken parantezsiz yaz.',
      ],
      k: [
        '[[func count_items(group: String) -> int]]: gruptaki, silinmeyi beklemeyen ([[is_queued_for_deletion()]]) çocuk sayısı. [[get_children()]] ve [[is_in_group]] kullan.',
        'func count_items(group: String) -> int:\n\treturn -1',
        'func count_items(group: String) -> int:\n\tvar n := 0\n\tfor c in get_children():\n\t\tif c.is_in_group(group) and not c.is_queued_for_deletion():\n\t\t\tn += 1\n\treturn n',
        [
          [
            'for i in 3:\n\tvar n = Node.new()\n\tn.add_to_group("a")\n\tadd_child(n)\nget_child(0).queue_free()\nreturn count_items("a")',
            '2',
            'Silinmekte olan sayılmaz',
          ],
          ['count_items("missing")', '0'],
        ],
      ],
    },
  });

  D('bekle', 'g', 'await, timer ve Tween', {
    sahne: {
      kok: [
        'Chest',
        'Node2D',
        { script: '@' },
        [
          ['Lid', 'Node2D'],
          ['Text', 'Label', { text: '' }],
        ],
      ],
    },
    k: `[[await]], fonksiyonu bir **signal** gelene kadar bekletir. O sırada oyun devam eder. Signal gelince fonksiyon kaldığı satırdan devam eder.

Mesela oyuncu ölünce 1 saniye bekleyip bölümü yeniden başlatalım:

~~~
func game_over() -> void:
    $Text.text = "Kaybettin"
    await get_tree().create_timer(1.0).timeout
    get_tree().reload_current_scene()
~~~

Bekleyen başka bir fonksiyonun bitmesini de bekleyebilirsin: [[await open_door()]].

**Tween** ise bir değeri zamanla değiştirir. Mesela sandığın kapağını yavaşça kaydırıp sonra görünmez yapalım:

~~~
var tw := create_tween()
tw.tween_property($Lid, "position", Vector2(0, -20), 0.3)
tw.tween_property($Lid, "modulate:a", 0.0, 0.2)
await tw.finished
~~~

- Adımlar sırayla çalışır. Aynı anda çalışsınlar istersen [[tw.set_parallel()]] yaz.
- Sona doğru yavaşlasın istersen satırın sonuna [[.set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)]] ekle. Sadece [[set_ease]] yazarsan bir şey değişmez.

[[await]] kullanırken üç şeye dikkat et:

- Sen beklerken hedef ölmüş olabilir. Sonra [[is_instance_valid]] ile bak.
- Oyuncu düğmeye iki kez basarsa fonksiyon **iki kez** çalışır. Bunu bir [[bool]] ile engelle.
- [[_process]] içinde kullanma, her karede yeni bir bekleyiş başlar.`,
    g: R`
- [[signal opened(gold: int)]], [[var busy := false]].
- [[func open() -> void]]: meşgulse hiçbir şey yapma. Yoksa [[busy]]'yi true yap, yazıyı [["Açılıyor…"]] yap, 0.5 saniye bekle, Tween ile [[$Lid]]'in [[position]]'ını 0.3 saniyede [[Vector2(0, -20)]]'ye götür ve bitmesini bekle. Sonra yazı [["+50"]], [[opened]] 50 ile yayılsın. ([[busy]] true kalır: sandık bir kez açılır.)
- [[func countdown(n: int) -> void]]: yazıda n, n-1, … 1 değerlerini 0.2 saniye arayla göster, sonunda [["Başla!"]].
`,
    b: R`
extends Node2D

signal opened(gold: int)

var busy := false

func open() -> void:
	$Text.text = "+50"
	opened.emit(50)

func countdown(n: int) -> void:
	pass
`,
    z: R`
extends Node2D

signal opened(gold: int)

var busy := false

func open() -> void:
	if busy:
		return
	busy = true
	$Text.text = "Açılıyor…"
	await get_tree().create_timer(0.5).timeout
	var tw := create_tween()
	tw.tween_property($Lid, "position", Vector2(0, -20), 0.3)
	await tw.finished
	$Text.text = "+50"
	opened.emit(50)

func countdown(n: int) -> void:
	for i in range(n, 0, -1):
		$Text.text = str(i)
		await get_tree().create_timer(0.2).timeout
	$Text.text = "Başla!"
`,
    i: [
      'İlk iki satır kilit: [[if busy: return]], [[busy = true]].',
      'Bekleme: [[await get_tree().create_timer(0.5).timeout]]. Tween: [[var tw := create_tween()]], [[tw.tween_property($Lid, "position", Vector2(0, -20), 0.3)]], [[await tw.finished]].',
      'Geri sayım bir döngüdür ve [[await]] döngünün içinde olabilir: [[for i in range(n, 0, -1):]].',
    ],
    t: [
      ['open()\nreturn $Text.text', '"Açılıyor…"', 'Hemen başlar'],
      [
        'open()\n_ilerle(0.4)\nreturn [$Text.text, $Lid.position]',
        '["Açılıyor…", Vector2(0, 0)]',
        'Yarım saniye bekler',
      ],
      [
        'open()\n_ilerle(0.7)\nvar a = $Text.text\n_ilerle(0.2)\nreturn [a, $Text.text]',
        '["Açılıyor…", "+50"]',
        '+50 kapak durunca çıkar',
      ],
      ['open()\n_ilerle(0.65)\nreturn $Lid.position.y < -3.0 and $Lid.position.y > -19.0', 'true', 'Kapak yolda'],
      [
        'var g = []\nopened.connect(func(a): g.append(a))\nopen()\n_ilerle(0.1)\nopen()\nopen()\n_ilerle(1.5)\nreturn [g, $Text.text, $Lid.position]',
        '[[50], "+50", Vector2(0, -20)]',
        'Üç kez basılsa da bir kez açılır',
      ],
      [
        'countdown(3)\nvar a = $Text.text\n_ilerle(0.3)\nvar b = $Text.text\n_ilerle(0.2)\nvar c = $Text.text\n_ilerle(0.4)\nreturn [a, b, c, $Text.text]',
        '["3", "2", "1", "Başla!"]',
        'Geri sayım',
      ],
    ],
    ne: 'Sandığın bekleyip açılmasını ve geri sayımı, sayaç tutmadan yukarıdan aşağı okunan fonksiyonlarla yazdın.',
    oyun: 'Ara sahnedeki "yürü, dur, konuş" sırasını ve düşman dalgaları arasındaki molayı [[await]] ile yazarsın.',
    q: {
      c: [
        R`
extends Node

func work():
	print("1")
	await get_tree().create_timer(0.1).timeout
	print("3")

func _ready():
	work()
	print("2")`,
        ['1\n2\n3', '1\n3\n2', '2\n1\n3'],
        '[[await]] sadece kendi fonksiyonunu durdurur; çağıran beklemeden devam eder.',
      ],
      h: [
        R`
extends Node

func load_game():
	await get_tree().create_timer(0.1).timeout
	print("yüklendi")

func _ready():
	load_game()
	print("oyun başladı")`,
        8,
        '\tawait load_game()',
        'yüklendi\noyun başladı',
        'Bekleyen bir fonksiyonun bitmesini istiyorsan çağrının önüne de [[await]] yaz.',
      ],
      k: [
        '[[func write(m: String) -> void]]: [[label_text]] değişkenine harfleri 0.05 saniye arayla tek tek ekle (daktilo efekti). [[signal done]] sonunda yayılsın.',
        'signal done\nvar label_text := ""\n\nfunc write(m: String) -> void:\n\tlabel_text = m',
        'signal done\nvar label_text := ""\n\nfunc write(m: String) -> void:\n\tlabel_text = ""\n\tfor h in m:\n\t\tlabel_text += h\n\t\tawait get_tree().create_timer(0.05).timeout\n\tdone.emit()',
        [
          s => {
            const c = s.agac();
            c.rt.call(c.inst, 'write', ['greeting']);
            const a = c.rt.getAttr(c.inst, 'label_text').length;
            c.rt.advance(1);
            return (
              (a === 1 && c.rt.getAttr(c.inst, 'label_text') === 'greeting') ||
              'Harfler tek tek gelmeli: başta ' + a + ' harf göründü'
            );
          },
        ],
      ],
    },
  });

  const MERMI = [
    'Mermi',
    'Area2D',
    { script: 'extends Area2D\nvar direction := Vector2.RIGHT\nvar damage := 1\n' },
    [],
  ];
  const SLIME = [
    'Slime',
    'Node2D',
    {
      script:
        'extends Node2D\nsignal died\n@export var health := 3\nvar ready_health := 0\nfunc _ready():\n\tready_health = health\nfunc hit(n):\n\thealth -= n\n\tif health <= 0:\n\t\tdied.emit()\n\t\tqueue_free()\n',
    },
    [],
  ];
  D('sahneuret', 'g', 'Instantiate: PackedScene', {
    sahne: {
      kok: [
        'Uretici',
        'Node2D',
        { script: '@' },
        [
          ['Point', 'Marker2D', { position: [200, 40] }],
          ['Enemies', 'Node2D'],
          ['TimerNode', 'Timer', { wait_time: 0.5 }],
        ],
      ],
      sahneler: { 'res://slime.tscn': SLIME },
    },
    k: `**PackedScene**, kaydettiğin bir sahnedir. Slime'ı bir kez yapıp [[slime.tscn]] olarak kaydedersin, sonra ondan istediğin kadar kopya çıkarırsın. Kopyayı [[instantiate()]] verir.

~~~
const SLIME := preload("res://slime.tscn")

func spawn(place: Vector2) -> void:
    var s = SLIME.instantiate()
    s.position = place
    s.health = 10
    add_child(s)
~~~

- Önce kopya yapılıyor.
- Sonra yeri ve canı yazılıyor.
- **En son** [[add_child()]] onu oyuna ekliyor. O anda [[_ready()]] çalışır, o yüzden canı daha önce yazman gerekir.

Sahneyi üç yolla alabilirsin:

- [[preload]] onu script yüklenirken alır, yolun sabit olması gerekir.
- [[load]] o satıra gelince alır, oyun bir an takılabilir.
- [[@export var sahne: PackedScene]] yazarsan sahneyi editörden sürükleyip bırakırsın. Çoğu zaman en rahatı bu, kodu değiştirmeden slime yerine ork koyabilirsin.

**Nereye eklemeli?** Mermiyi oyuncunun çocuğu yaparsan oyuncu dönünce mermi de döner. Bunun için ayrı bir node kullan, mesela [[$Enemies]]. Kaç tane olduklarını da kolayca sayarsın.

Belli aralıklarla üretmek için bir Timer node'u ekle. [[$TimerNode.timeout]] signal'ine bağlan ve [[start()]] ile başlat.`,
    g: R`
- [[const SLIME := preload("res://slime.tscn")]], [[@export var max_count := 3]], [[var dead_count := 0]].
- [[func spawn(health: int) -> Node2D]]: bir slime üret, canını ver, [[$Point]]'in konumuna koy, [[$Enemies]] altına ekle, [[died]] signal'ini bağla ([[dead_count]] artsın) ve döndür. Slime [[_ready]]'de canını kaydediyor; sırayı doğru kur.
- [[func start_game() -> void]]: timer'ı başlat. Her [[timeout]]'ta canı 3 olan bir slime doğsun, ama aynı anda en çok [[max_count]] tane olsun.
`,
    b: R`
extends Node2D

const SLIME := preload("res://slime.tscn")

@export var max_count := 3

var dead_count := 0

func spawn(health: int) -> Node2D:
	var s = SLIME.instantiate()
	$Enemies.add_child(s)
	s.health = health
	return s

func start_game() -> void:
	pass
`,
    z: R`
extends Node2D

const SLIME := preload("res://slime.tscn")

@export var max_count := 3

var dead_count := 0

func _ready() -> void:
	$TimerNode.timeout.connect(_on_timeout)

func spawn(health: int) -> Node2D:
	var s = SLIME.instantiate()
	s.health = health
	s.position = $Point.position
	s.died.connect(func(): dead_count += 1)
	$Enemies.add_child(s)
	return s

func start_game() -> void:
	$TimerNode.start()

func _on_timeout() -> void:
	if $Enemies.get_child_count() < max_count:
		spawn(3)
`,
    i: [
      'Sıra: [[instantiate()]] → can, konum, signal → en son [[add_child(s)]].',
      '[[dead_count]] sınıfın alanı olduğu için lambda içinde artırabilirsin: [[s.died.connect(func(): dead_count += 1)]].',
      "Bağlantıyı bir kez, [[_ready]]'de kur: [[$TimerNode.timeout.connect(_on_timeout)]]. Sınır için [[$Enemies.get_child_count()]].",
    ],
    t: [
      [
        'var s = spawn(10)\nreturn [s.health, s.ready_health, s.position]',
        '[10, 10, Vector2(200, 40)]',
        "Ayarlar _ready'den önce verildi",
      ],
      ['spawn(1)\nreturn $Enemies.get_child_count()', '1', 'Enemies altına eklendi'],
      ['var s = spawn(2)\ns.hit(1)\nvar a = dead_count\ns.hit(1)\nreturn [a, dead_count]', '[0, 1]', 'Ölüm sayılıyor'],
      ['start_game()\n_ilerle(0.8)\nreturn $Enemies.get_child(0).health', '3', 'Kendi çıkan slime 3 canlı'],
      ['start_game()\n_ilerle(1.25)\nreturn $Enemies.get_child_count()', '2', '1.25 saniyede 2 slime'],
      ['start_game()\n_ilerle(4.0)\nreturn $Enemies.get_child_count()', '3', 'En çok 3 tane'],
      [
        'start_game()\n_ilerle(1.7)\n$Enemies.get_child(0).hit(9)\n_ilerle(0.6)\nreturn [dead_count, $Enemies.get_child_count()]',
        '[1, 3]',
        'Ölenin yerine yenisi gelir',
      ],
    ],
    ne: "slime.tscn'den timer'la düşman üreten, aynı anda en çok max_count tane çıkaran bir üretici kurdun.",
    oyun: 'Mermileri, patlamaları ve envanterdeki kutuları oyun sürerken sahneden üretirsin.',
    q: {
      c: [
        R`
extends Node

class Health extends Node:
	var d = 1
	var first = 0
	func _ready():
		first = d

func _ready():
	var a = Health.new()
	add_child(a)
	a.d = 9
	print(a.first, " ", a.d)`,
        ['1 9', '9 9', '1 1'],
        'add_child anında _ready çalıştı ve eski değeri kaydetti. Ayarları eklemeden önce yap.',
      ],
      h: [
        R`
extends Node

func _ready():
	var mold = Label.new()
	mold.text = "x"
	for i in 3:
		add_child(mold)
	print(get_child_count())
	mold.text = "y"`,
        7,
        '\t\tadd_child(mold.duplicate())',
        '3',
        "Aynı node iki kez eklenemez, bir node'un tek parent'ı olur. Her tur yeni bir kopya gerekir.",
      ],
      k: [
        '[[func boxes(n: int) -> void]]: önce eski çocukları sil ([[queue_free]]), sonra n tane [[Label]] ekle; yazıları "1", "2", …',
        'func boxes(n: int) -> void:\n\tpass',
        'func boxes(n: int) -> void:\n\tfor c in get_children():\n\t\tc.queue_free()\n\tfor i in n:\n\t\tvar l = Label.new()\n\t\tl.text = str(i + 1)\n\t\tadd_child(l)',
        [
          ['boxes(2)\nreturn get_children().map(func(c): return c.text)', '["1", "2"]', 'İki kutu'],
          [
            'boxes(2)\nboxes(1)\nreturn get_children().filter(func(c): return not c.is_queued_for_deletion()).size()',
            '1',
            'Eskiler siliniyor',
          ],
        ],
      ],
    },
  });

  const TABELA = `extends Label
var incoming: Array = []
func _ready():
	Events.gold_changed.connect(_write)
func _write(y):
	text = str(y)
	incoming.append(y)
`;
  D('otoyol', 'g', 'Autoload: sahneler arası ortak hafıza', {
    sahne: {
      autoload: { Events: '@' },
      kok: ['Level', 'Node', {}, [['Scoreboard', 'Label', { script: TABELA, text: '0' }]]],
    },
    k: `**Autoload**, oyun açılınca yüklenen ve sahne değişse de silinmeyen bir script'tir. Altın ve ayarlar gibi kaybolmaması gereken şeyleri burada tutarsın.

Bir script'i Proje Ayarları → Globals → Autoload'dan eklersin. Godot onu [[/root]] altına koyar ve her yerden adıyla ulaşırsın: [[Events.gold]].

En çok iki iş için kullanılır:

- **Oyunun durumu:** altın, açılan bölümler, ayarlar.
- **Ortak signal'ler** (event bus): birbirinden uzak parçalar bununla haberleşir.

~~~
# Events.gd
extends Node
signal enemy_died(kind: String)

# düşman
Events.enemy_died.emit("slime")

# görev sistemi (başka bir sahnede)
Events.enemy_died.connect(_say)
~~~

Düşman ölünce haberi [[Events]]'e gönderiyor, görev sistemi de oradan dinliyor. İkisi birbirini bilmiyor.

**Her şeyi Autoload'a koyma.** Yoksa altını kimin değiştirdiğini bulamazsın. Parent ile çocuğu arasında normal signal yeter.

Bu derste **Autoload'ın kendisini** yazacaksın. Sahnedeki [[Scoreboard]], [[Events.gold_changed]] signal'ini dinliyor.`,
    g: R`
[[Events]] adıyla Autoload olacak script:

- [[signal gold_changed(new_value: int)]], [[signal quest_finished(name: String)]].
- [[var gold := 0]]: setter ile 0'ın altına inmesin, sadece değişince signal yaysın.
- [[func spend(n: int) -> bool]]: yetmiyorsa false ve değişiklik yok.
- [[func add_quest(name: String, kind: String, amount: int) -> void]] ve [[func enemy_died(kind: String) -> void]]: o türü isteyen görevlerin sayacını azalt; biten görev için [[quest_finished]] yay ve görevi listeden çıkar.
- [[func quest_count() -> int]].
`,
    b: R`
extends Node

signal gold_changed(new_value: int)
signal quest_finished(name: String)

var gold := 0

func spend(n: int) -> bool:
	gold -= n
	return true

func add_quest(name: String, kind: String, amount: int) -> void:
	pass

func enemy_died(kind: String) -> void:
	pass

func quest_count() -> int:
	return -1
`,
    z: R`
extends Node

signal gold_changed(new_value: int)
signal quest_finished(name: String)

var gold := 0:
	set(v):
		v = maxi(v, 0)
		if v == gold:
			return
		gold = v
		gold_changed.emit(gold)

var _quests: Array[Dictionary] = []

func spend(n: int) -> bool:
	if gold < n:
		return false
	gold -= n
	return true

func add_quest(name: String, kind: String, amount: int) -> void:
	_quests.append({"name": name, "kind": kind, "remaining": amount})

func enemy_died(kind: String) -> void:
	for g in _quests:
		if g["kind"] == kind:
			g["remaining"] -= 1
	var finished_ones := _quests.filter(func(g): return g["remaining"] <= 0)
	_quests = _quests.filter(func(g): return g["remaining"] > 0)
	for g in finished_ones:
		quest_finished.emit(g["name"])

func quest_count() -> int:
	return _quests.size()
`,
    i: [
      '[[gold]] için setter dersinde yazdığının aynısı: sınırla, aynıysa çık, ata, yay.',
      '[[spend]] önce [[if gold < n: return false]] der.',
      'Görevleri [[{"name": …, "kind": …, "remaining": …}]] sözlükleriyle tut. Azalt, bitenleri [[filter]] ile ayır, listeyi yenile, **en son** signal yay.',
    ],
    t: [
      ['gold = 50\nreturn get_node("/root/Level/Scoreboard").text', '"50"', 'Uzaktaki tabela güncellenir'],
      [
        'gold = 50\ngold = 50\ngold = -5\nreturn get_node("/root/Level/Scoreboard").incoming',
        '[50, 0]',
        'Sadece değişince haber verir',
      ],
      ['gold = 30\nvar a = spend(40)\nvar b = spend(20)\nreturn [a, b, gold]', '[false, true, 10]', 'spend'],
      [
        'var g = []\nquest_finished.connect(func(a): g.append(a))\nadd_quest("Slime avı", "slime", 2)\nadd_quest("Ork avı", "orc", 1)\nenemy_died("slime")\nvar before = g.duplicate()\nenemy_died("slime")\nreturn [before, g, quest_count()]',
        '[[], ["Slime avı"], 1]',
        'Görev ilerler ve biter',
      ],
      [
        'var g = []\nquest_finished.connect(func(a): g.append(a))\nadd_quest("a", "x", 1)\nadd_quest("b", "x", 1)\nenemy_died("x")\nenemy_died("x")\nreturn g',
        '["a", "b"]',
        'Aynı türde iki görev, birer kez biter',
      ],
      ['gold = 10\nreturn [spend(10), gold]', '[true, 0]', 'Tam yeten altın harcanabilir'],
    ],
    ne: 'Altını ve görevleri tutan, değişince signal yayan bir Autoload yazdın. Scoreboard onu sadece dinliyor.',
    oyun: 'Oyunun müziğini çalan script de genelde Autoload olur, sahne değişince müzik kesilmez.',
    q: {
      c: [
        R`
extends Node
signal line(x)

func _ready():
	line.connect(func(x): print("ses ", x))
	line.connect(func(x): print("skor ", x))
	line.emit(5)`,
        ['ses 5\nskor 5', 'skor 5\nses 5', 'ses 5'],
        "Bir signal'e çok sayıda dinleyici bağlanabilir; bağlanma sırasıyla çalışırlar.",
      ],
      h: [
        R`
extends Node
signal finished
var list = ["a", "b"]

func clean():
	for x in list:
		list.erase(x)

func _ready():
	clean()
	print(list)`,
        6,
        '\tfor x in list.duplicate():',
        '[]',
        'Gezerken silmek elemanların atlanmasına yol açar. Kopyayı gez ya da [[filter]] ile yeni liste kur.',
      ],
      k: [
        '[[class Settings]]: [[signal changed(name, value)]], [[take(name: String, default_value = null)]], [[write(name: String, value)]]. Aynı değer yazılırsa signal yok.',
        'class Settings:\n\tsignal changed(name, value)\n\tfunc take(name: String, default_value = null):\n\t\treturn default_value\n\tfunc write(name: String, value):\n\t\tpass',
        'class Settings:\n\tsignal changed(name, value)\n\tvar _d := {}\n\tfunc take(name: String, default_value = null):\n\t\treturn _d.get(name, default_value)\n\tfunc write(name: String, value):\n\t\tif _d.has(name) and _d[name] == value:\n\t\t\treturn\n\t\t_d[name] = value\n\t\tchanged.emit(name, value)',
        [
          [
            'var a = Settings.new()\na.write("sound", 5)\nreturn [a.take("sound"), a.take("lang", "tr")]',
            '[5, "tr"]',
            'Oku ve yaz',
          ],
          [
            'var a = Settings.new()\nvar g = []\na.changed.connect(func(x, y): g.append(y))\na.write("sound", 5)\na.write("sound", 5)\nreturn g',
            '[5]',
            'Aynı değerde sessiz',
          ],
        ],
      ],
    },
  });

  D('arayuz', 'g', 'Arayüz, girdi ve duraklatma', {
    sahne: {
      kok: [
        'Game',
        'Node',
        { script: '@' },
        [
          ['World', 'Node2D', { script: 'extends Node2D\nvar elapsed := 0.0\nfunc _process(d):\n\telapsed += d\n' }],
          [
            'Menu',
            'CanvasLayer',
            { visible: false, script: 'extends CanvasLayer\n' },
            [
              ['Resume', 'Button', { text: 'Devam' }],
              ['Title', 'Label', { text: '' }],
            ],
          ],
          ['HealthBar', 'ProgressBar', { value: 100 }],
        ],
      ],
    },
    k: `Menüler ve yazılar **Control** node'larıyla yapılır: [[Label]], [[Button]], [[ProgressBar]], [[VBoxContainer]]…

Yerlerini elle verme, bir **Container** içine koy. Ekran boyutu değişince kendileri dizilir. Hepsini bir [[CanvasLayer]] altına koyarsan kamera hareket edince yerlerinde kalırlar.

Düğmeye basılınca ne olacağını signal ile bağlarsın: [[$Menu/Resume.pressed.connect(_resume)]]

**Tuşları iki yolla okursun:**

- Yürümek gibi, tuş basılı kaldıkça süren işler için her karede [[Input.is_action_pressed("right")]] sor.
- Menü açmak gibi, tek bir **basış** gereken işler için [[_unhandled_input(event)]] yaz.

~~~
func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("ui_cancel"):
        open_menu()
~~~

[[_unhandled_input]] sadece menülerin kullanmadığı basışları alır. Oyuncu düğmeye tıklayınca karakter ateş etmez.

Kodda tuşun değil, **aksiyonun** adını yaz (Proje Ayarları → Girdi Haritası). Tuşu sonradan değiştirirsen kod aynı kalır.

**Duraklatma:** [[get_tree().paused = true]] bütün ağacı durdurur, **menüyü de**. Devam düğmesi çalışsın diye [[process_mode]]'u değiştir:

~~~
process_mode = Node.PROCESS_MODE_ALWAYS          # hep çalış
$World.process_mode = Node.PROCESS_MODE_PAUSABLE # bu durabilsin
~~~

Çocuklar parent'larına uyar. En üstteki node'u ALWAYS yaparsan altındakiler de durmaz. O yüzden dünyayı ayrıca PAUSABLE yap.`,
    g: R`
- [[_ready()]]: bu node hep çalışsın, [[$World]] duraklayabilsin. [[$Menu/Resume]] düğmesini bağla.
- [[_unhandled_input(event)]]: [["ui_cancel"]] basılınca menüyü aç; açıksa kapat.
- [[func menu(is_open: bool) -> void]]: menünün görünürlüğü ve [[get_tree().paused]] birlikte değişsin. Açılırken başlık [["Duraklatıldı"]] olsun.
- [[func show_health(health: int, maximum: int) -> void]]: [[$HealthBar]]'ın [[max_value]] ve [[value]] değerlerini ayarla. Can oranı 0.25 ve altındaysa [[$HealthBar.modulate]] [[Color.RED]], değilse [[Color.WHITE]].
`,
    b: R`
extends Node

func _ready() -> void:
	pass

func menu(is_open: bool) -> void:
	pass

func show_health(health: int, maximum: int) -> void:
	$HealthBar.value = health
`,
    z: R`
extends Node

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	$World.process_mode = Node.PROCESS_MODE_PAUSABLE
	$Menu/Resume.pressed.connect(menu.bind(false))

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		menu(not $Menu.visible)

func menu(is_open: bool) -> void:
	$Menu.visible = is_open
	get_tree().paused = is_open
	if is_open:
		$Menu/Title.text = "Duraklatıldı"

func show_health(health: int, maximum: int) -> void:
	$HealthBar.max_value = maximum
	$HealthBar.value = health
	$HealthBar.modulate = Color.RED if float(health) / maximum <= 0.25 else Color.WHITE
`,
    i: [
      '[[process_mode = Node.PROCESS_MODE_ALWAYS]] ve [[$World.process_mode = Node.PROCESS_MODE_PAUSABLE]].',
      'Düğme parametre göndermez; [[bind]] ile sen ver: [[$Menu/Resume.pressed.connect(menu.bind(false))]].',
      'Aç/kapa tek satır: [[menu(not $Menu.visible)]]. Barda **önce** [[max_value]], sonra [[value]]; yoksa değer eski üst sınıra takılır.',
    ],
    t: [
      [
        '_tus("ui_cancel")\nvar r = [$Menu.visible, get_tree().paused, $Menu/Title.text]\nget_tree().paused = false\nreturn r',
        '[true, true, "Duraklatıldı"]',
        'Esc menüyü açar',
      ],
      [
        'menu(true)\nvar a = $World.elapsed\n_ilerle(0.3)\nvar b = $World.elapsed\nget_tree().paused = false\nreturn a == b',
        'true',
        'Dünya durur',
      ],
      [
        'menu(true)\n_tus("ui_cancel")\nvar r = [$Menu.visible, get_tree().paused]\nget_tree().paused = false\nreturn r',
        '[false, false]',
        'Duraklamışken Esc kapatır',
      ],
      [
        'menu(true)\n$Menu/Resume.pressed.emit()\n_ilerle(0.2)\nreturn [$Menu.visible, get_tree().paused, $World.elapsed > 0.1]',
        '[false, false, true]',
        'Devam düğmesi',
      ],
      [
        'show_health(150, 200)\nreturn [$HealthBar.value, $HealthBar.max_value]',
        '[150.0, 200.0]',
        "Üst sınır 100'ü geçebilir",
      ],
      [
        'show_health(50, 200)\nvar a = $HealthBar.modulate == Color.RED\nshow_health(51, 200)\nreturn [a, $HealthBar.modulate == Color.WHITE]',
        '[true, true]',
        'Az canda kırmızı',
      ],
    ],
    ne: 'Esc ile açılan bir duraklatma menüsü, çalışan bir Devam düğmesi ve az canda kızaran bir can çubuğu yaptın.',
    oyun: 'Duraklatma menüsü neredeyse her oyunda var. Bu kodu kendi projende de kullanabilirsin.',
    q: {
      c: [
        R`
extends Node

func _ready():
	var b = ProgressBar.new()
	b.value = 250
	b.max_value = 300
	print(b.value)`,
        ['100.0', '250.0', '300.0'],
        'Üst sınır o an 100 olduğu için 250 yazılamadı. Önce [[max_value]], sonra [[value]].',
      ],
      h: [
        R`
extends Node

func pick(i):
	print("seçildi ", i)

func _ready():
	var b = Button.new()
	add_child(b)
	b.pressed.connect(pick)
	b.pressed.emit()`,
        9,
        '\tb.pressed.connect(pick.bind(2))',
        'seçildi 2',
        '[[pressed]] argüman göndermez, pick ise bir tane bekler. [[bind]] ile ver.',
      ],
      k: [
        '[[func build_menu(names: Array, pick: Callable) -> void]]: her ad için bir [[Button]] ekle; basılınca [[pick]] o adla çağrılsın.',
        'func build_menu(names: Array, pick: Callable) -> void:\n\tpass',
        'func build_menu(names: Array, pick: Callable) -> void:\n\tfor name in names:\n\t\tvar b = Button.new()\n\t\tb.text = name\n\t\tb.pressed.connect(pick.bind(name))\n\t\tadd_child(b)',
        [
          [
            'var g = []\nbuild_menu(["Oyna", "Çık"], func(a): g.append(a))\nget_child(1).pressed.emit()\nreturn [g, get_child(0).text]',
            '[["Çık"], "Oyna"]',
            'Düğmeler doğru adla çağırır',
          ],
        ],
      ],
    },
  });

  const ALTIN_SAHNE = [
    'Altin',
    'Area2D',
    {
      grup: ['gold'],
      script:
        'extends Area2D\nsignal taken(value)\nvar value := 1\nfunc collect():\n\ttaken.emit(value)\n\tqueue_free()\n',
    },
    [],
  ];
  D('boss-g', 'g', 'Boss: Ağaç Bekçisi', {
    boss: { ad: 'Ağaç Bekçisi', tip: 'golem', renk: '#4f8a4a' },
    sahne: {
      kok: [
        'Game',
        'Node2D',
        { script: '@' },
        [
          ['Coins', 'Node2D'],
          ['Duration', 'Timer', { one_shot: true, wait_time: 2 }],
          [
            'UI',
            'CanvasLayer',
            {},
            [
              ['Score', 'Label', { tek: true, text: '-' }],
              ['Result', 'Label', { tek: true, text: '' }],
            ],
          ],
        ],
      ],
      sahneler: { 'res://gold.tscn': ALTIN_SAHNE },
    },
    k: `Bekçi, scene tree'yi bilmeyeni geçirmiyor! Bu sefer küçük bir oyunun **bölüm yöneticisini** baştan sona yazacaksın. Altınları koyacak, toplananları sayacak, süreye bakacak ve sonucu gösterecek.

~~~
Game (Node2D)              ← script'in burada
├ Coins (Node2D)
├ Duration (Timer, tek seferlik, 2 sn)
└ UI (CanvasLayer)
   ├ %Score (Label)
   └ %Result (Label)
~~~

[[gold.tscn]] hazır. İçinde [[signal taken(value)]], [[var value := 1]] ve [[collect()]] var, [["gold"]] grubunda.`,
    g: `[[start_game(positions, values)]] çağrılınca oyun şöyle işlesin:

- Verilen yerlerde, verilen değerlerde altınlar belirir ve süre başlar.
- [[%Score]] toplanan puanı ve altınların toplam değerini gösterir: [["3 / 10"]] gibi.
- Bütün altınlar toplanınca oyuncu kazanır. Önce süre dolarsa kaybeder.
- Oyun bitince [[%Result]] [["Kazandın!"]] ya da [["Süre doldu"]] yazar, [[is_finished]] [[true]] olur ve [[finished]] gönderilir.
- Bir oyun **bir kez** biter. Bittikten sonra toplanan altın hiçbir şeyi değiştirmez.
- Oyun yarıdayken bile [[start_game]] yeniden çağrılabilir. Eski oyundan hiçbir şey kalmasın.

Testler [[score]], [[is_finished]] ve [[finished]] adlarına da bakıyor. Gerisini nasıl böleceğin sana kalmış.`,
    b: R`
extends Node2D

signal finished(won: bool)

const GOLD := preload("res://gold.tscn")

var score := 0
var is_finished := false

func start_game(positions: Array, values: Array) -> void:
	pass
`,
    z: R`
extends Node2D

signal finished(won: bool)

const GOLD := preload("res://gold.tscn")

var score := 0
var is_finished := false
var _sum := 0

@onready var _duration: Timer = $Duration

func _ready() -> void:
	_duration.timeout.connect(_finish.bind(false))

func start_game(positions: Array, values: Array) -> void:
	score = 0
	_sum = 0
	is_finished = false
	%Result.text = ""
	for a in $Coins.get_children():
		a.queue_free()
	for i in positions.size():
		var a = GOLD.instantiate()
		a.position = positions[i]
		a.value = values[i]
		a.taken.connect(_on_gold_taken)
		$Coins.add_child(a)
		_sum += values[i]
	_write()
	_duration.start()

func _on_gold_taken(value: int) -> void:
	if is_finished:
		return
	score += value
	_write()
	if score == _sum:
		_finish(true)

func _write() -> void:
	%Score.text = "%d / %d" % [score, _sum]

func _finish(won: bool) -> void:
	if is_finished:
		return
	is_finished = true
	_duration.stop()
	%Result.text = "Kazandın!" if won else "Süre doldu"
	finished.emit(won)
`,
    i: [
      'İşi küçük fonksiyonlara böl: [[_on_gold_taken(value)]], [[_write()]], [[_finish(won)]].',
      'Oyunu hep [[_finish]] bitirsin ve [[if is_finished: return]] ile başlasın. Süre için: [[_duration.timeout.connect(_finish.bind(false))]].',
      'Altınların toplam değerini bir değişkende tut. Altın sayısına değil, değere bak: [[if score == _sum: _finish(true)]].',
    ],
    t: [
      [
        'start_game([Vector2(10, 0), Vector2(20, 5)], [1, 5])\nreturn [$Coins.get_child(1).position, $Coins.get_child(1).value, %Score.text]',
        '[Vector2(20, 5), 5, "0 / 6"]',
        'Altınlar yerinde',
      ],
      [
        'start_game([Vector2(1, 0), Vector2(2, 0)], [1, 5])\n$Coins.get_child(1).collect()\nreturn [score, %Score.text, is_finished]',
        '[5, "5 / 6", false]',
        'Toplayınca skor artar',
      ],
      [
        'var g = []\nfinished.connect(func(k): g.append(k))\nstart_game([Vector2(1, 0), Vector2(2, 0)], [1, 2])\nfor a in $Coins.get_children():\n\ta.collect()\n_ilerle(2.5)\nreturn [g, %Result.text]',
        '[[true], "Kazandın!"]',
        'Hepsi toplanınca bir kez kazanılır',
      ],
      [
        'var g = []\nfinished.connect(func(k): g.append(k))\nstart_game([Vector2(1, 0)], [3])\n_ilerle(2.3)\nreturn [g, %Result.text]',
        '[[false], "Süre doldu"]',
        'Süre dolunca kaybedilir',
      ],
      [
        'start_game([Vector2(1, 0), Vector2(2, 0)], [3, 4])\n_ilerle(2.3)\n$Coins.get_child(0).collect()\nreturn score',
        '0',
        'Bittikten sonra toplama sayılmaz',
      ],
      [
        'start_game([Vector2(1, 0)], [3])\n_ilerle(2.3)\nstart_game([Vector2(1, 0), Vector2(2, 0)], [1, 1])\n_ilerle(0.1)\nreturn [is_finished, %Result.text, %Score.text, $Coins.get_child_count()]',
        '[false, "", "0 / 2", 2]',
        'Yeniden başlatılabilir',
      ],
      [
        'start_game([Vector2(1, 0), Vector2(2, 0)], [3, 4])\n$Coins.get_child(0).collect()\n_ilerle(0.1)\nstart_game([Vector2(1, 0)], [5])\nreturn [score, %Score.text]',
        '[0, "0 / 5"]',
        'Yeniden başlayınca skor sıfırlanır',
      ],
    ],
    ne: 'Altınları üreten, skoru ve süreyi izleyen, oyunu sadece bir kez bitiren bir bölüm yöneticisi yazdın.',
    oyun: "Küçük oyunların ana script'i genelde buna benzer. Aynı sahneyi Godot'da kurarsan bu kod orada da çalışır.",
  });
})(typeof window !== 'undefined' ? window : globalThis);
