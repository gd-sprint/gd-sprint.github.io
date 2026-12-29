/* code_reading.js — Bölüm: Profesyonel kod okuma. Kodlar bilerek İngilizce isimli ve resmi GDScript stil rehberine uygun. */
(function (root) {
  'use strict';
  const D = root.DERS,
    R = String.raw;

  const HEALTH = R`
class_name HealthComponent
extends Node
## Tracks hit points for its owner and reports changes through signals.

signal health_changed(old_value: int, new_value: int)
signal died

@export_range(1, 999) var max_health: int = 100
@export var invulnerability_time: float = 0.5

var health: int:
	set = set_health

var _invulnerable_for: float = 0.0


func _ready() -> void:
	health = max_health


func _process(delta: float) -> void:
	_invulnerable_for = maxf(_invulnerable_for - delta, 0.0)


func take_damage(amount: int) -> bool:
	if is_dead() or is_invulnerable():
		return false
	health -= amount
	_invulnerable_for = invulnerability_time
	return true


func heal(amount: int) -> void:
	if is_dead():
		return
	health += amount


func set_health(value: int) -> void:
	var old_value := health
	health = clampi(value, 0, max_health)
	if health == old_value:
		return
	health_changed.emit(old_value, health)
	if health == 0:
		died.emit()


func is_dead() -> bool:
	return health <= 0


func is_invulnerable() -> bool:
	return _invulnerable_for > 0.0
`;
  D('stil', 'r', 'Bir dosyayı ilk kez okumak', {
    sahne: { kok: ['Player', 'Node2D', {}, [['Health', 'Node', { script: '@' }]]] },
    oku: true,
    k: `GDScript dosyalarının çoğu aynı **düzenle** yazılır. Bu düzeni bilirsen 300 satırlık bir dosyada aradığını hemen bulursun. Adlar da genelde İngilizcedir.

~~~
class_name, extends, ## belge yorumu
signal …        → dışarıya ne haber veriyor?
enum / const
@export var …   → editörden ne ayarlanıyor?
var public      → dışarıdan ne okunuyor?
var _private    → alt çizgi: "bana dışarıdan dokunma"
@onready var
func _ready, _process …
public fonksiyonlar
_private fonksiyonlar
~~~

**Dosyayı üç kez oku:**

- **İlkinde 30 saniye:** sadece [[class_name]], signal'ler, [[@export]] ve fonksiyon **adlarına** bak. Bu dosya ne işe yarıyor?
- **İkincisinde** tek bir olayı takip et. Mesela [[take_damage(10)]] çağrılınca sırayla ne oluyor?
- **Üçüncüsünde** farklı durumları sor. Can 0 ise? Karakter ölüyse? İki kez çağrılırsa?

**Adlar da sana bir şey söyler:**

- [[is_…]], [[has_…]] ve [[can_…]] true ya da false verir.
- [[_on_…]] bir signal'e bağlıdır.
- [[died]] ve [[health_changed]] gibi geçmiş zamanlı adlar signal'dir.
- Dosyalar ve fonksiyonlar [[snake_case]], sınıflar [[PascalCase]], sabitler [[CONSTANT_CASE]] yazılır.

Aşağıdaki kodu böyle oku, soruları cevapla, sonra ona yeni bir özellik ekle.`,
    s: [
      [
        "[[take_damage(10)]] çağrıldı ve can 100'den 90'a indi. [[health_changed]] signal'ini hangi satır yayar?",
        [
          'set_health içindeki emit',
          'take_damage içindeki health -= amount satırının kendisi',
          '_process içindeki maxf',
        ],
        "[[health -= amount]] setter olan [[set_health]]'i tetikler; signal orada yayılır. Bir atamanın arkasında setter olabileceğini aklında tut.",
      ],
      [
        '[[_invulnerable_for]] neden alt çizgiyle başlıyor?',
        [
          'Dışarıdan dokunulmaması gereken iç ayrıntı olduğu için',
          'float olduğu için',
          '@export edilmediği için Godot zorunlu kılıyor',
        ],
        'Godot bunu zorlamaz, programcılar kendi aralarında böyle anlaşmış. Dışarıdan sormak için [[is_invulnerable()]] var.',
      ],
      [
        'Ölü bir karaktere [[heal(50)]] çağrılırsa?',
        ['Hiçbir şey olmaz', 'Can 50 olur ve dirilir', 'died tekrar yayılır'],
        "[[heal]] early return'le başlıyor: ölüyse çık.",
      ],
      [
        '[[take_damage]] neden bool döndürüyor?',
        [
          'Çağıran, vuruşun işe yarayıp yaramadığını bilsin diye',
          'Karakterin ölüp ölmediğini söylemek için',
          'Setter bunu gerektirdiği için',
        ],
        'Mermi "vuruş geçti mi?" sorusunun cevabına göre ses çalabilir ya da kendini silebilir.',
      ],
    ],
    g: `Arkadaşların senden bir **kalkan** istiyor. Dosyanın düzenine ve ad yazma biçimine uyarak ekle:

- [[@export var max_shield: int = 0]] ve [[var shield: int = 0]]. Kalkan [[_ready()]] içinde dolsun.
- [[signal shield_broken]].
- [[take_damage]]: hasar önce kalkandan düşsün, **artan** kısım cana geçsin. Bu vuruşla kalkan 0 olduysa [[shield_broken]] gönderilsin.
- Eskiden çalışan her şey aynı kalsın (i-frame, dönüş değeri, signal'ler).`,
    b: HEALTH,
    z:
      HEALTH.replace('signal died\n', 'signal died\nsignal shield_broken\n')
        .replace(
          '@export var invulnerability_time',
          '@export var max_shield: int = 0\n@export var invulnerability_time',
        )
        .replace('var _invulnerable_for: float = 0.0\n', 'var shield: int = 0\n\nvar _invulnerable_for: float = 0.0\n')
        .replace('\thealth = max_health\n', '\thealth = max_health\n\tshield = max_shield\n')
        .replace('\thealth -= amount\n\t_inv', '\thealth -= _absorb(amount)\n\t_inv') +
      R`

func _absorb(amount: int) -> int:
	if shield <= 0:
		return amount
	var absorbed := mini(shield, amount)
	shield -= absorbed
	if shield == 0:
		shield_broken.emit()
	return amount - absorbed
`,
    i: [
      "Her şeyi ait olduğu yere yaz: signal'i signal'lerin, export'u export'ların yanına.",
      'Kalkanın karşıladığı hasar [[mini(shield, amount)]]. Cana geçen ise [[amount - absorbed]].',
      'Küçük bir fonksiyon yaz: [[func _absorb(amount: int) -> int]] cana geçecek hasarı versin. [[take_damage]] içinde sadece bir satır değişsin: [[health -= _absorb(amount)]].',
    ],
    t: [
      ['take_damage(30)\nreturn [health, take_damage(30), health]', '[70, false, 70]', 'Eski davranış: i-frame'],
      [
        'var g = []\nhealth_changed.connect(func(a, b): g.append([a, b]))\ndied.connect(func(): g.append("died"))\ntake_damage(500)\nreturn g',
        '[[100, 0], "died"]',
        "Eski davranış: signal'ler",
      ],
      [
        'var g = []\nshield_broken.connect(func(): g.append(1))\nshield = 20\ntake_damage(5)\nreturn g.size()',
        '0',
        'Kalkan bitmeden shield_broken gitmiyor',
      ],
      ['shield = 20\ntake_damage(15)\nreturn [shield, health]', '[5, 100]', 'Kalkan hasarı emer'],
      ['shield = 20\nvar ok = take_damage(50)\nreturn [ok, shield, health]', '[true, 0, 70]', 'Artan hasar cana geçer'],
      [
        'var g = []\nshield_broken.connect(func(): g.append(1))\nshield = 10\ntake_damage(10)\n_ilerle(0.7)\ntake_damage(10)\nreturn [g.size(), health]',
        '[1, 90]',
        'shield_broken bir kez',
      ],
      ['max_shield = 25\n_ready()\nreturn shield', '25', '_ready kalkanı doldurur'],
    ],
    ne: "Tanımadığın bir can component'ini okudun ve düzenini bozmadan içine kalkan ekledin.",
    oyun: 'Birçok Godot projesinde buna çok benzeyen bir HealthComponent görürsün.',
    q: {
      c: [
        R`
var health: int = 5:
	set = set_health

func set_health(value: int) -> void:
	health = maxi(value, 0)
	print("set ", health)

func _ready() -> void:
	health -= 3
	health -= 9`,
        ['set 2\nset 0', 'set 2\nset -7', 'set 5\nset 2\nset 0'],
        "[[health -= 3]] setter'ı çağırır. Başlangıç değeri setter'dan geçmez.",
      ],
      h: [
        R`
var _items: Array[String] = []

func has_item(item_name: String) -> bool:
	return _items.find(item_name)

func _ready() -> void:
	_items.append("key")
	print(has_item("key"), " ", has_item("sword"))`,
        4,
        '\treturn _items.has(item_name)',
        'true false',
        '[[find]] indeks döndürür: bulunca 0 (false!), bulamayınca -1 (true!). [[is_/has_]] fonksiyonu gerçek bir bool döndürmeli.',
      ],
      k: [
        'Stil düzelt: [[func is_full_health(current: int, maximum: int) -> bool]] ve [[func health_ratio(current: int, maximum: int) -> float]] (maximum 0 ise 0.0).',
        'func is_full_health(current: int, maximum: int) -> bool:\n\treturn false\n\nfunc health_ratio(current: int, maximum: int) -> float:\n\treturn 0.0',
        'func is_full_health(current: int, maximum: int) -> bool:\n\treturn current >= maximum\n\nfunc health_ratio(current: int, maximum: int) -> float:\n\tif maximum <= 0:\n\t\treturn 0.0\n\treturn float(current) / maximum',
        [
          ['[is_full_health(10, 10), is_full_health(9, 10)]', '[true, false]'],
          ['health_ratio(1, 4)', '0.25'],
          ['health_ratio(5, 0)', '0.0'],
        ],
      ],
    },
  });

  const INV = R`
class_name Inventory
extends RefCounted
## Fixed-size inventory. Each slot is either null or an ItemStack.

signal slot_changed(index: int)


class ItemData extends Resource:
	@export var id: StringName
	@export var max_stack: int = 1


class ItemStack:
	var item: ItemData
	var count: int

	func _init(p_item: ItemData, p_count: int = 1) -> void:
		item = p_item
		count = p_count

	func space_left() -> int:
		return item.max_stack - count


var _slots: Array = []


func _init(slot_count: int = 8) -> void:
	_slots.resize(slot_count)


## Adds up to [amount] items. Returns how many did NOT fit.
func add(item: ItemData, amount: int = 1) -> int:
	for i in _slots.size():
		if amount == 0:
			break
		var stack: ItemStack = _slots[i]
		if stack != null and stack.item == item:
			var moved := mini(amount, stack.space_left())
			stack.count += moved
			amount -= moved
			slot_changed.emit(i)
	for i in _slots.size():
		if amount == 0:
			break
		if _slots[i] == null:
			var moved := mini(amount, item.max_stack)
			_slots[i] = ItemStack.new(item, moved)
			amount -= moved
			slot_changed.emit(i)
	return amount


func count_of(item: ItemData) -> int:
	return _slots.reduce(
		func(total, stack): return total + (stack.count if stack and stack.item == item else 0), 0)


func get_slot(index: int) -> ItemStack:
	return _slots[index]
`;
  D('envanter', 'r', 'Yığınlı envanter: gerçek bir modülü çözümlemek', {
    oku: true,
    k: `Bu bir **envanter modülü**, gerçek oyunlarda göreceğin kodlara çok benziyor. İçinde ilk kez göreceğin birkaç şey var:

- [[StringName]] ve [[&"potion"]]: hızlı karşılaştırılan bir metin. Eşya kimlikleri için kullanılır.
- [[p_item]]: parametrenin adı değişkenle karışmasın diye başına [[p_]] konmuş.
- [[## …]]: belge yorumu. Fonksiyonun ne yaptığını anlatır. Editörde fareyi üstüne getirince görürsün.
- [[a if şart else b]]: tek satırda seçim. Şart doğruysa a, değilse b.

**[[add]] içinde neden iki döngü var?** İlki yarım yığınları doldurur, ikincisi boş yuva açar. Tek döngü olsaydı iksirler çantaya dağılırdı.

[[add]]'in verdiği sayıya dikkat et. Eklenen miktarı değil, **sığmayanı** veriyor. Bunu sadece belge yorumu söylüyor.

Kodu anlamak için küçük bir örneği elle hesapla. [[max_stack = 5]], iki yuva var, 7 iksir ekliyorsun. Her satırda [[amount]] kaç olur?`,
    s: [
      [
        'max_stack 5, 2 yuva, boş envanter. [[add(potion, 12)]] ne döndürür?',
        ['2', '10', '12'],
        'İki yuvaya 5 + 5 sığar, 2 tanesi dışarıda kalır ve dönen sayı **sığmayandır**.',
      ],
      [
        'Birinci döngüde, dolu bir yığına ([[space_left()]] 0) rastlanınca ne olur?',
        ['moved 0 olur ama yine de slot_changed yayılır', 'Döngü biter', 'Yeni yuva açılır'],
        'Küçük bir kusur: hiçbir şey değişmediği halde signal yayılıyor. Birazdan düzelteceksin.',
      ],
      [
        '[[_slots[i] == null]] neyi anlatır?',
        ['Yuvanın boş olduğunu', 'Dizinin bittiğini', 'Eşyanın silinmiş olduğunu'],
        '[[resize]] diziyi [[null]] ile doldurur; sınıfın en üstündeki belge yorumu da bunu söylüyor.',
      ],
    ],
    g: R`
- **Kusur:** dolu yığın için gereksiz [[slot_changed]] yayılmasın.
- [[func remove(item: ItemData, amount: int = 1) -> bool]]: yeterince yoksa **hiçbir şeyi değiştirmeden** false. Varsa **son** yuvadan başlayarak eksilt; biten yuva [[null]] olsun; değişen her yuva için signal yay.
- [[func swap(from: int, to: int) -> void]]: iki yuvanın içeriğini değiştir, ikisi için de signal yay.

Test kodu eşyaları şöyle kurar: [[ItemData.new()]], [[id]] ve [[max_stack]] ataması.
`,
    b: INV,
    z:
      INV.replace(
        'stack.item == item:\n\t\t\tvar moved',
        'stack.item == item and stack.space_left() > 0:\n\t\t\tvar moved',
      ) +
      R`

## Removes [amount] items, or nothing at all if there are not enough.
func remove(item: ItemData, amount: int = 1) -> bool:
	if count_of(item) < amount:
		return false
	for i in range(_slots.size() - 1, -1, -1):
		if amount == 0:
			break
		var stack: ItemStack = _slots[i]
		if stack == null or stack.item != item:
			continue
		var taken := mini(amount, stack.count)
		stack.count -= taken
		amount -= taken
		if stack.count == 0:
			_slots[i] = null
		slot_changed.emit(i)
	return true


func swap(from: int, to: int) -> void:
	var temp = _slots[from]
	_slots[from] = _slots[to]
	_slots[to] = temp
	slot_changed.emit(from)
	slot_changed.emit(to)
`,
    i: [
      'Kusur için birinci döngünün şartına [[and stack.space_left() > 0]] ekle.',
      '[[remove]] önce hazır fonksiyonu kullansın: [[if count_of(item) < amount: return false]]. Dosyada zaten olanı yeniden yazma.',
      'Sondan başa döngü: [[for i in range(_slots.size() - 1, -1, -1):]]. Alınan: [[mini(amount, stack.count)]]. Sayı 0 olunca yuvayı null yap.',
    ],
    t: [
      [
        'var p = ItemData.new()\np.max_stack = 5\nadd(p, 3)\nreturn [remove(p, 3), count_of(p)]',
        '[true, 0]',
        'Hepsini çıkarabiliyor',
      ],
      [
        'var p = ItemData.new()\np.max_stack = 5\nreturn [add(p, 7), count_of(p), get_slot(1).count]',
        '[0, 7, 2]',
        'Ekleme çalışmayı sürdürüyor',
      ],
      [
        'var p = ItemData.new()\np.max_stack = 5\nadd(p, 5)\nvar g = []\nslot_changed.connect(func(i): g.append(i))\nadd(p, 1)\nreturn g',
        '[1]',
        'Dolu yığın için signal yok',
      ],
      [
        'var p = ItemData.new()\np.max_stack = 5\nadd(p, 7)\nvar g = []\nslot_changed.connect(func(i): g.append(i))\nvar ok = remove(p, 4)\nreturn [ok, count_of(p), get_slot(1) == null, get_slot(0).count, g]',
        '[true, 3, true, 3, [1, 0]]',
        'Sondan eksiltir',
      ],
      [
        'var p = ItemData.new()\np.max_stack = 5\nadd(p, 3)\nvar g = []\nslot_changed.connect(func(i): g.append(i))\nreturn [remove(p, 4), count_of(p), g]',
        '[false, 3, []]',
        'Yetmiyorsa dokunmaz',
      ],
      [
        'var a = ItemData.new()\nvar b = ItemData.new()\nadd(a)\nadd(b)\nswap(0, 1)\nswap(1, 5)\nreturn [get_slot(0).item == b, get_slot(1) == null, get_slot(5).item == a]',
        '[true, true, true]',
        'swap boş yuvayla da çalışır',
      ],
    ],
    ne: "Envanterdeki gereksiz signal'i düzelttin, count_of fonksiyonundan yararlanarak remove ve swap ekledin.",
    oyun: 'Sandık ve dükkân ekranları da aynı envanter kodunu kullanabilir.',
    q: {
      c: [
        R`
func pick(stack) -> int:
	return stack.count if stack and stack.count > 1 else 0

class S:
	var count := 3

func _ready() -> void:
	print(pick(null), " ", pick(S.new()))`,
        ['0 3', 'hata', '0 1'],
        '[[and]] soldan sağa bakar ve null görünce durur; sağ taraf hiç çalışmaz, bu yüzden hata olmaz.',
      ],
      h: [
        R`
var slots := [null, "potion", null]

func first_empty() -> int:
	for i in slots.size():
		if not slots[i]:
			return i
	return 0

func _ready() -> void:
	slots = ["a", "b"]
	print(first_empty())`,
        7,
        '\treturn -1',
        '-1',
        'Boş yuva yokken 0 dönmek "ilk yuva boş" demektir ve üzerine yazılır. "Bulunamadı" için -1 kullanılır.',
      ],
      k: [
        '[[func split(count: int, max_stack: int) -> Array]]: sayıyı yığınlara böl, örn. 12 ve 5 için [[[5, 5, 2]]].',
        'func split(count: int, max_stack: int) -> Array:\n\treturn []',
        'func split(count: int, max_stack: int) -> Array:\n\tvar result := []\n\twhile count > 0:\n\t\tvar part := mini(count, max_stack)\n\t\tresult.append(part)\n\t\tcount -= part\n\treturn result',
        [
          ['split(12, 5)', '[5, 5, 2]'],
          ['split(5, 5)', '[5]'],
          ['split(0, 5)', '[]'],
        ],
      ],
    },
  });

  const FSM = R`
class_name Player
extends CharacterBody2D

class State:
	var player: Player

	func enter() -> void:
		pass

	func exit() -> void:
		pass

	## Returns the name of the next state, or an empty string to stay.
	func update(_delta: float) -> String:
		return ""


class IdleState extends State:
	func enter() -> void:
		player.velocity.x = 0.0

	func update(_delta: float) -> String:
		if player.input_dir != 0.0:
			return "Run"
		return ""


class RunState extends State:
	func update(_delta: float) -> String:
		if player.input_dir == 0.0:
			return "Idle"
		player.velocity.x = player.input_dir * player.speed
		return ""


@export var speed: float = 200.0

var input_dir: float = 0.0
var state_name: String = ""

var _states: Dictionary = {}


func _init() -> void:
	_add_state("Idle", IdleState.new())
	_add_state("Run", RunState.new())
	change_state("Idle")


func tick(delta: float) -> void:
	var next: String = _states[state_name].update(delta)
	if next != "":
		change_state(next)


func change_state(new_name: String) -> void:
	if state_name != "":
		_states[state_name].exit()
	state_name = new_name
	_states[state_name].enter()


func _add_state(key: String, state: State) -> void:
	state.player = self
	_states[key] = state
`;
  D('fsm', 'r', 'Sınıflarla state machine (State pattern)', {
    oku: true,
    k: `**State pattern**, her durumu ayrı bir sınıfa koyar. State machine'i daha önce [[enum]] ve [[match]] ile yazmıştın. Durumlar çoğalınca o [[match]] yüzlerce satır olur. Büyük projeler bu yüzden her durumu **kendi sınıfına** ya da kendi node'una ayırır.

Kodu okurken şunlara bak:

- **Bütün durumlarda ne ortak?** [[State]] sınıfında üç fonksiyon var: [[enter]], [[exit]] ve [[update]]. Hepsi boş, her durum kendine gerekeni yazıyor.
- **Duruma kim karar veriyor?** Durum, geçmek istediği durumun **adını veriyor**. Geçişi [[Player.tick]] yapıyor.
- **Ortak bilgiler nerede?** [[player]] içinde. Dash süresi gibi tek bir durumun bilgisi ise o durumun içinde.

Yeni bir davranış için eski durumları değiştirmezsin, **yeni bir sınıf eklersin**. Buna açık/kapalı ilkesi denir.

[[_delta]]'nın başındaki alt çizgi "bunu burada kullanmıyorum" demek. Godot böylece uyarı vermez.

Test edebilelim diye [[tick()]] yazdık. Gerçek oyunda onu [[_physics_process]] çağırır.`,
    s: [
      [
        'Oyun başlar başlamaz fonksiyonlar hangi sırayla çalışır?',
        [
          '_init → change_state("Idle") → IdleState.enter()',
          '_init → IdleState.exit() → IdleState.enter()',
          'tick → change_state → enter',
        ],
        '[[state_name]] başta boş olduğu için ilk [[exit]] atlanıyor.',
      ],
      [
        "Idle'dan Run'a geçilen karede [[velocity.x]] ne olur?",
        ["Hâlâ 0; hız ancak bir sonraki tick'te verilir", 'Hemen speed olur', 'null olur'],
        "Run durumunun [[update]]'i o karede çalışmadı. Bir karelik gecikme burada zararsız; istenmezse [[enter]] içinde de hız verilir.",
      ],
      [
        'Yeni bir durum eklerken hangi mevcut fonksiyonu değiştirmen gerekir?',
        ['Sadece _init (kayıt satırı) ve ona geçecek durumlar', 'change_state ve tick', 'State sınıfı'],
        '[[tick]] ve [[change_state]] durumların ne olduğunu bilmez, o yüzden onlara dokunmazsın.',
      ],
    ],
    g: R`
**Dash** durumu ekle:

- [[class DashState extends State]]: [[const DURATION := 0.2]]. Girişte süre sayacını başa al ve [[player.velocity.x = player.facing * player.dash_speed]]. Süre dolunca yön basılıysa [["Run"]], değilse [["Idle"]]. Çıkışta [[velocity.x]] 0.
- [[Player]]: [[@export var dash_speed: float = 600.0]], [[var facing: float = 1.0]], [[var wants_dash: bool = false]].
- [[tick()]]: [[input_dir]] 0 değilse [[facing]] onun işareti olsun. [[wants_dash]] ise ve Dash'te değilsek [["Dash"]]'e geç; isteği her durumda tüket (false yap). O karede [[update]] yine çalışsın.
`,
    b: FSM,
    z: FSM.replace(
      '\n\n@export var speed: float = 200.0\n',
      R`


class DashState extends State:
	const DURATION := 0.2
	var _left: float = 0.0

	func enter() -> void:
		_left = DURATION
		player.velocity.x = player.facing * player.dash_speed

	func exit() -> void:
		player.velocity.x = 0.0

	func update(delta: float) -> String:
		_left -= delta
		if _left > 0.0:
			return ""
		return "Run" if player.input_dir != 0.0 else "Idle"


@export var speed: float = 200.0
@export var dash_speed: float = 600.0
`,
    )
      .replace(
        'var input_dir: float = 0.0\n',
        'var input_dir: float = 0.0\nvar facing: float = 1.0\nvar wants_dash: bool = false\n',
      )
      .replace(
        '\t_add_state("Run", RunState.new())\n',
        '\t_add_state("Run", RunState.new())\n\t_add_state("Dash", DashState.new())\n',
      )
      .replace(
        'func tick(delta: float) -> void:\n',
        'func tick(delta: float) -> void:\n\tif input_dir != 0.0:\n\t\tfacing = signf(input_dir)\n\tif wants_dash and state_name != "Dash":\n\t\tchange_state("Dash")\n\twants_dash = false\n',
      ),
    i: [
      "DashState'in kendi sayacı olmalı: [[var _left: float]]. [[enter]] içinde [[_left = DURATION]]; aksi halde ikinci dash anında biter.",
      '[[update]]: süreyi azalt, bitmediyse [[""]] döndür. Bittiyse [["Run" if player.input_dir != 0.0 else "Idle"]].',
      '[[_init]] içine [[_add_state("Dash", DashState.new())]] eklemeyi unutma. [[tick]] başında yönü güncelle, dash isteğini işle, sonra [[wants_dash = false]].',
    ],
    t: [
      [
        'input_dir = 1.0\ntick(0.1)\ntick(0.1)\nvar v = velocity.x\ninput_dir = 0.0\ntick(0.1)\nreturn [v, state_name, velocity.x]',
        '[200.0, "Idle", 0.0]',
        'Koşma eskisi gibi',
      ],
      [
        'wants_dash = true\ntick(0.05)\nreturn [state_name, velocity.x, wants_dash]',
        '["Dash", 600.0, false]',
        'Dash başlar',
      ],
      [
        'input_dir = -1.0\ntick(0.05)\ninput_dir = 0.0\nwants_dash = true\ntick(0.05)\nreturn velocity.x',
        '-600.0',
        'Son bakılan yöne',
      ],
      [
        'wants_dash = true\ntick(0.15)\nvar a = state_name\ntick(0.1)\nreturn [a, state_name, velocity.x]',
        '["Dash", "Idle", 0.0]',
        '0.2 saniye sonra biter',
      ],
      [
        'wants_dash = true\ninput_dir = 1.0\ntick(0.15)\nwants_dash = true\ntick(0.1)\nvar a = state_name\nwants_dash = true\ntick(0.15)\nreturn [a, state_name]',
        '["Run", "Dash"]',
        'Dash sırasında yenisi başlamaz, sonra yeniden atılabilir',
      ],
      [
        'wants_dash = true\ninput_dir = 1.0\ntick(0.15)\ntick(0.1)\nreturn [state_name, velocity.x]',
        '["Run", 0.0]',
        'Dash çıkışında hız sıfırlanır',
      ],
    ],
    ne: "Idle ve Run sınıflarına dokunmadan Dash'i ayrı bir durum sınıfı olarak ekledin.",
    oyun: 'Açık kaynak oyunlarda oyuncu ve boss kodlarında bu enter, exit, update üçlüsünü sık görürsün.',
    q: {
      c: [
        R`
class State:
	func enter(): print("base")

class Jump extends State:
	func enter():
		super()
		print("jump")

class Fall extends State:
	pass

func _ready():
	for s in [Jump.new(), Fall.new()]:
		s.enter()`,
        ['base\njump\nbase', 'jump\nbase', 'base\njump'],
        'Jump ezdi ama [[super()]] ile üsttekini de çağırdı. Fall ezmediği için üst sınıftaki çalışır.',
      ],
      h: [
        R`
class Dash:
	var left := 0.2
	func enter(): pass
	func update(d):
		left -= d
		return left <= 0.0

func _ready():
	var s = Dash.new()
	s.enter()
	s.update(0.3)
	s.enter()
	print(s.update(0.1))`,
        3,
        '\tfunc enter(): left = 0.2',
        'false',
        'Durum nesnesi yeniden kullanılıyor; girişte sayaç sıfırlanmazsa ikinci dash hemen biter.',
      ],
      k: [
        '[[class Machine]]: [[add(key: String, next: Dictionary)]] duruma geçiş tablosu verir, [[current: String]] ilk eklenendir, [[fire(event: String) -> bool]] tabloda varsa geçer.',
        'class Machine:\n\tvar current := ""\n\tfunc add(key: String, next: Dictionary) -> void:\n\t\tpass\n\tfunc fire(event: String) -> bool:\n\t\treturn false',
        'class Machine:\n\tvar current := ""\n\tvar _table := {}\n\tfunc add(key: String, next: Dictionary) -> void:\n\t\tif current == "":\n\t\t\tcurrent = key\n\t\t_table[key] = next\n\tfunc fire(event: String) -> bool:\n\t\tif not _table[current].has(event):\n\t\t\treturn false\n\t\tcurrent = _table[current][event]\n\t\treturn true',
        [
          [
            'var m = Machine.new()\nm.add("closed", {"open": "opened"})\nm.add("opened", {"close": "closed"})\nreturn [m.current, m.fire("close"), m.fire("open"), m.current]',
            '["closed", false, true, "opened"]',
            'Tablo ile geçiş',
          ],
        ],
      ],
    },
  });

  D('ayikla', 'r', 'Debug: mesajı oku, izi sür', {
    k: `**Hata mesajı**, neyin yanlış gittiğini, hangi satırda olduğunu ve oraya nasıl gelindiğini söyler. Hatayı çabuk bulmak için önce mesajı oku.

~~~
Invalid access to property or key 'text' on a base object of type 'null instance'.
   at: update_ui (res://hud.gd:14)
   at: _on_coin_taken (res://level.gd:40)
~~~

Yani hud.gd'nin 14. satırında [[.text]]'in **solundaki şey** null. Oraya level.gd'nin 40. satırından gelinmiş.

**En sık göreceğin mesajlar:**

- **null instance:** yol yanlış, [[@onready]] unutulmuş ya da [[@export]] boş kalmış.
- **Nonexistent function 'x' in base 'y':** nesne senin sandığın türde değil.
- **previously freed:** node silinmiş, [[is_instance_valid]] ile bak.
- **Out of bounds get index '3':** dizi o kadar uzun değil. [[size()]] ile [[size() - 1]] karışmış olabilir.
- **Invalid operands 'String' and 'int':** [[str()]] unutulmuş.

**Mesaj yetmediyse:**

- **Hatayı yeniden çıkar.** Onu her seferinde çıkaran en kısa yolu bul.
- **Tahmin et, sonra bak.** "Burada can 30 olmalı" de. [[print]] ile ya da satıra kesme noktası (breakpoint, F9) koyup bak.
- **İkiye böl.** Değer başta doğru, sonda yanlışsa ortasına bak. Hatanın hangi yarıda olduğunu bulursun.
- **Tek seferde tek şey değiştir.** Yoksa neyin düzelttiğini bilemezsin.
- **Asıl sebebi düzelt.** [[if x != null]] yazmak çoğu zaman hatayı saklar. Önce neden null olduğunu bul.`,
    oku: R`
extends Node

var scores: Array[int] = [30, 10, 20]
var names := ["Ada", "Can", "Ela"]


func highest() -> int:
	var best := 0
	for i in range(1, scores.size()):
		if scores[i] > scores[best]:
			best = i
	return scores[best]


func winner() -> String:
	return names[scores.max()]


func summary() -> String:
	var text := ""
	for i in range(scores.size() + 1):
		text += names[i] + ": " + scores[i] + "\n"
	return text
`,
    s: [
      [
        '[[winner()]] çağrılınca hangi hata çıkar?',
        ['İndeks dizinin dışında (30)', 'null instance', 'Hata çıkmaz, "Ada" döner'],
        '[[scores.max()]] en büyük **değeri** (30) verir, indeksi değil. [[names[30]]] diye bir eleman yok.',
      ],
      [
        '[[summary()]] içinde kaç ayrı hata var?',
        ['İki: döngü bir fazla dönüyor, int metne eklenemez', 'Bir: sadece int metne eklenemez', 'Hata yok'],
        'İlk çalıştırmada sadece birini görürsün; onu düzeltince ikincisi ortaya çıkar. Bir hatayı düzeltince yeniden çalıştırmak bu yüzden şart.',
      ],
      [
        '[[highest()]] doğru mu?',
        [
          "Doğru: best bir indeks, 1'den başlamak da sorun değil",
          'Yanlış: 0. eleman hiç bakılmıyor',
          'Yanlış: best değer olmalıydı',
        ],
        'best 0 ile başladığı için 0. eleman zaten "şimdiye kadarki en iyi". Şüphelendiğin her satır hatalı değildir.',
      ],
    ],
    g: `Aşağıdaki skor tablosunda **beş** hata var. Mesajları oku, hepsini tek tek düzelt. İkisi hiç mesaj vermiyor, onları yanlış sonuçtan bulacaksın. Kod şöyle çalışmalı:

- [[add(player_name, points)]]: skoru eklesin. Aynı oyuncu varsa sadece **daha yüksekse** değiştirsin.
- [[top(n)]]: en yüksek skordan başlayarak n ad versin. n, oyuncu sayısından büyük olabilir.
- [[average()]]: küsuratıyla ortalama. Tablo boşsa 0.0.
- [[line(rank)]]: [["1. Ada - 30"]] gibi bir yazı. Sıra 1'den başlar.`,
    b: R`
var _scores: Dictionary = {}

func add(player_name: String, points: int) -> void:
	if _scores[player_name] < points:
		_scores[player_name] = points

func top(n: int) -> Array:
	var names := _scores.keys()
	names.sort_custom(func(a, b): return _scores[a] > _scores[b])
	var result := []
	for i in n:
		result.append(names[i])
	return result

func average() -> float:
	var total := 0
	for v in _scores.values():
		total += v
	return total / _scores.size()

func line(rank: int) -> String:
	var player_name = top(rank)[rank]
	return "%d. %s - %d" % [rank, player_name, _scores[player_name]]
`,
    z: R`
var _scores: Dictionary = {}

func add(player_name: String, points: int) -> void:
	if _scores.get(player_name, -1) < points:
		_scores[player_name] = points

func top(n: int) -> Array:
	var names := _scores.keys()
	names.sort_custom(func(a, b): return _scores[a] > _scores[b])
	return names.slice(0, n)

func average() -> float:
	if _scores.is_empty():
		return 0.0
	var total := 0
	for v in _scores.values():
		total += v
	return float(total) / _scores.size()

func line(rank: int) -> String:
	var player_name = top(rank)[rank - 1]
	return "%d. %s - %d" % [rank, player_name, _scores[player_name]]
`,
    i: [
      'İlk hata [[add]]: anahtar henüz yokken okunuyor. [[_scores.get(player_name, -1)]] varsayılan verir.',
      '[[top]]: n listeden uzunsa indeks taşar. [[names.slice(0, n)]] taşmayı kendisi halleder.',
      "[[average]]: boşluk denetimi ve [[float(total)]]. [[line]]: sıra 1'den, indeks 0'dan başlar: [[rank - 1]].",
    ],
    t: [
      ['add("Ada", 30)\nadd("Ada", 10)\nadd("Ada", 50)\nreturn top(1)', '["Ada"]', 'add ilk kez çağrılınca çökmez'],
      ['add("a", 5)\nadd("a", 3)\nreturn average()', '5.0', 'Düşük skor eskisini ezmez'],
      [
        'add("a", 1)\nadd("b", 9)\nadd("c", 5)\nreturn [top(2), top(99)]',
        '[["b", "c"], ["b", "c", "a"]]',
        'top taşmaz',
      ],
      ['add("a", 1)\nadd("b", 2)\nreturn average()', '1.5', 'Küsuratlı ortalama'],
      ['average()', '0.0'],
      [
        'add("Can", 10)\nadd("Ada", 30)\nreturn [line(1), line(2)]',
        '["1. Ada - 30", "2. Can - 10"]',
        "Sıra 1'den başlar",
      ],
    ],
    ne: 'Beş hata buldun: eksik anahtar, taşma, boşken sıfıra bölme, tam sayı bölmesi ve bir kayma. İkisi mesaj bile vermiyordu.',
    oyun: 'Oyun yaparken en çok bu beş hatayla karşılaşırsın.',
    q: {
      c: [
        R`
func _ready() -> void:
	var list := [1, 2, 3, 4]
	for i in range(list.size() - 1, -1, -1):
		if list[i] % 2 == 0:
			list.remove_at(i)
	print(list)`,
        ['[1, 3]', '[1, 3, 4]', 'hata'],
        'Sondan başa silmek güvenlidir: silinen elemanın sağındakiler kayar, onlara zaten bakılmıştır.',
      ],
      h: [
        R`
func damage(power: int, armor: int) -> int:
	return power * (100 / (100 + armor))

func _ready() -> void:
	print(damage(50, 25))`,
        2,
        '\treturn int(power * (100.0 / (100 + armor)))',
        '40',
        '[[100 / 125]] tam sayı bölmesiyle 0 olur; hasar hep 0 çıkar. Birini float yap.',
      ],
      k: [
        '[[func safe_get(list: Array, index: int, fallback: Variant) -> Variant]]: indeks geçerliyse eleman, değilse fallback. Negatif indeks de geçersiz sayılsın.',
        'func safe_get(list: Array, index: int, fallback: Variant) -> Variant:\n\treturn list[index]',
        'func safe_get(list: Array, index: int, fallback: Variant) -> Variant:\n\tif index < 0 or index >= list.size():\n\t\treturn fallback\n\treturn list[index]',
        [
          ['safe_get([1, 2], 1, 0)', '2'],
          ['safe_get([1, 2], 2, 0)', '0'],
          ['safe_get([1, 2], -1, "missing")', '"missing"'],
        ],
      ],
    },
  });

  D('duzenle', 'r', 'Refactor: davranışı bozmadan güzelleştir', {
    k: `**Refactor**, kodun yaptığı işi değiştirmeden yazılışını düzeltmektir. Oyuncu hiçbir fark görmez ama sen kodu daha kolay okur ve değiştirirsin.

Bunun için **önce test** lazım. Yoksa bir şeyi bozduğunu oyunculardan öğrenirsin. Bu derste testler hazır. Bir kısmı eski davranışa, bir kısmı yeni eşyaya ([["shield"]]) ve kodun düzenine bakıyor.

**Nereleri düzeltmelisin?**

- **Anlamı belli olmayan sayılar:** [[if x > 37]]. 37 ne? Ona ad ver, bir [[const]] yap.
- **Kopyalanmış satırlar:** aynı üç satır üç yerde varsa birini düzeltir, ikisini unutursun.
- **Uzun fonksiyonlar:** ekrana sığmıyorsa küçük fonksiyonlara böl.
- **Anlamsız adlar:** [[d]], [[tmp2]], [[data]].
- **Uzayıp giden [[if type == …]]:** çoğu zaman yerine bir **tablo** (Dictionary) koyabilirsin.

~~~
# önce
if type == "sword": price = 50
elif type == "bow": price = 40

# sonra
const PRICES := {"sword": 50, "bow": 40}
var price: int = PRICES.get(type, 0)
~~~

Yeni bir eşya için artık tabloya bir satır eklemen yeter.

**Küçük adımlarla ilerle.** Bir adı değiştir ve çalıştır. Bir parçayı fonksiyon yap ve çalıştır. Bozulursa son adımı geri al.

Kod rahat okunuyorsa **dur**. İleride belki lazım olur diye fazladan kod ekleme.`,
    oku: R`
func f(t, n, m):
	var p = 0
	if t == "sword":
		p = 50 * n
		if m:
			p = p * 0.8
	elif t == "bow":
		p = 40 * n
		if m:
			p = p * 0.8
	elif t == "potion":
		p = 5 * n
		if m:
			p = p * 0.8
	if n >= 10:
		p = p * 0.9
	return int(p)
`,
    s: [
      [
        '[[m]] ne anlama geliyor?',
        ['Üyelik: %20 indirim veren bir bool', 'Miktar', 'Bilinemez, kodda hiç kullanılmıyor'],
        'Kullanıldığı yerden çıkarılabiliyor, ama okuyan herkes bu dedektifliği yeniden yapmak zorunda. Adı [[is_member]] olsa kimse düşünmezdi.',
      ],
      [
        "Üye indirimi %25'e çıkarsa kaç yeri değiştirmen gerekir?",
        ['Üç', 'Bir', 'Dört'],
        'Biri unutulursa "bazen yanlış fiyat" gibi bulunması zor bir hata doğar.',
      ],
      [
        'Yeni eşya "shield" 70 olarak eklenecek. En temiz yapı hangisi?',
        ['Fiyat tablosuna tek satır', 'Yeni bir elif bloğu', 'Yeni bir fonksiyon'],
        'Fiyatlar tabloda durursa kalkan için tek satır yazarsın, fonksiyona hiç dokunmazsın.',
      ],
    ],
    g: R`
[[total_price(type, count, is_member)]] fonksiyonunu temizle. Davranış aynı kalsın:

- Fiyatlar: kılıç 50, yay 40, iksir 5; bilinmeyen tür 0. Yeni olarak [["shield"]] 70 eklensin.
- Üye indirimi × 0.8, 10 ve üzeri adette ayrıca × 0.9; sonuç [[int]].

Biçim testleri: fiyatlar bir [[const PRICES]] tablosunda; [[0.8]] ve [[0.9]] kodda **birer kez** ve [[const]] olarak; hiç [[elif]] yok; fonksiyonun gövdesi en çok 8 satır.
`,
    b: R`
func total_price(type: String, count: int, is_member: bool) -> int:
	var p = 0
	if type == "sword":
		p = 50 * count
		if is_member:
			p = p * 0.8
	elif type == "bow":
		p = 40 * count
		if is_member:
			p = p * 0.8
	elif type == "potion":
		p = 5 * count
		if is_member:
			p = p * 0.8
	if count >= 10:
		p = p * 0.9
	return int(p)
`,
    z: R`
const PRICES := {"sword": 50, "bow": 40, "potion": 5, "shield": 70}
const MEMBER_RATE := 0.8
const BULK_RATE := 0.9
const BULK_COUNT := 10

func total_price(type: String, count: int, is_member: bool) -> int:
	var price: float = PRICES.get(type, 0) * count
	if is_member:
		price *= MEMBER_RATE
	if count >= BULK_COUNT:
		price *= BULK_RATE
	return int(price)
`,
    i: [
      'En üste [[const PRICES := {"sword": 50, …}]] koy; [[PRICES.get(type, 0)]] bilinmeyen türü de halleder.',
      'Üye indirimi artık türden bağımsız, tek bir [[if is_member:]].',
      'Oranlara ad ver: [[const MEMBER_RATE := 0.8]], [[const BULK_RATE := 0.9]]. [[price]] değişkenini [[float]] yap ki [[*=]] küsuratı kaybetmesin.',
    ],
    t: [
      [
        '[total_price("sword", 1, false), total_price("bow", 2, true), total_price("potion", 3, false)]',
        '[50, 64, 15]',
        'Eski fiyatlar aynı',
      ],
      [
        '[total_price("sword", 10, false), total_price("bow", 10, true), total_price("rock", 5, true)]',
        '[450, 288, 0]',
        'İndirimler aynı',
      ],
      ['total_price("shield", 2, false)', '140'],
      ['Biçim: PRICES tablosu var', s => /const\s+PRICES\b/.test(s.src) || 'const PRICES := {...} tablosunu ekle'],
      ['Biçim: elif yok', s => !/\belif\b/.test(s.src.replace(/#.*/g, '')) || 'elif zincirini tabloya çevir'],
      [
        'Biçim: oranlar tek yerde, const olarak',
        s => {
          const k = s.src.replace(/#.*/g, '');
          for (const o of ['0.8', '0.9']) {
            const n = k.split(o).length - 1;
            if (n !== 1) return o + ' kodda ' + n + ' kez geçiyor';
            if (!new RegExp('const[^\\n]*' + o.replace('.', '\\.')).test(k)) return o + ' için bir const tanımla';
          }
          return true;
        },
      ],
      [
        'Biçim: gövde en çok 8 satır',
        s => {
          const m = /func total_price[^\n]*\n((?:[ \t]+[^\n]*\n?|\s*\n)*)/.exec(s.src);
          const n = m ? m[1].split('\n').filter(l => l.trim()).length : 99;
          return n <= 8 || 'Gövde ' + n + ' satır';
        },
      ],
    ],
    ne: 'Tekrarlanan indirimi teke indirdin, oranlara ad verdin, elif zincirini fiyat tablosuna çevirdin.',
    oyun: 'Altı ay sonra yeni bir eşya eklemek istediğinde tabloya bir satır yazman yeter.',
    q: {
      c: [
        R`
const RATES := {"easy": 0.5, "hard": 2.0}

func damage(base: int, mode: String) -> int:
	return int(base * RATES.get(mode, 1.0))

func _ready() -> void:
	print(damage(10, "hard"), " ", damage(10, "normal"))`,
        ['20 10', '20 0', '20 hata'],
        '[[get]] bulunamayan anahtar için verdiğin varsayılanı (1.0) döndürür.',
      ],
      h: [
        R`
func area(w, h):
	return w * h

func price(w, h):
	return w + h * 3

func _ready() -> void:
	print(price(4, 5))`,
        5,
        '\treturn area(w, h) * 3',
        '60',
        'Aynı hesap ikinci kez, yanlış yazılmış. Var olan fonksiyonu kullanmak hem tekrarı hem hatayı bitirir.',
      ],
      k: [
        '[[elif]] kullanmadan [[func speed_for(terrain: String) -> float]]: "road" 1.5, "mud" 0.5, "ice" 2.0, diğerleri 1.0.',
        'func speed_for(terrain: String) -> float:\n\treturn 0.0',
        'const SPEEDS := {"road": 1.5, "mud": 0.5, "ice": 2.0}\n\nfunc speed_for(terrain: String) -> float:\n\treturn SPEEDS.get(terrain, 1.0)',
        [
          ['[speed_for("road"), speed_for("mud"), speed_for("ice"), speed_for("grass")]', '[1.5, 0.5, 2.0, 1.0]'],
          ['elif yok', s => !/\belif\b/.test(s.src) || 'Tablo kullan'],
        ],
      ],
    },
  });

  const SAVAS = R`
class_name BattleSystem
extends RefCounted
## Turn-based battle: the fastest living unit acts first in every round.

signal unit_died(unit: Unit)
signal battle_ended(winner: String)


class Unit:
	var unit_name: String
	var team: String
	var health: int
	var power: int
	var speed: int
	var statuses: Array[String] = []

	func _init(p_name: String, p_team: String, p_health: int, p_power: int, p_speed: int) -> void:
		unit_name = p_name
		team = p_team
		health = p_health
		power = p_power
		speed = p_speed

	func is_alive() -> bool:
		return health > 0


var units: Array[Unit] = []
var is_over: bool = false


func add_unit(unit: Unit) -> void:
	units.append(unit)


func turn_order() -> Array[Unit]:
	var order := units
	order.sort_custom(func(a, b): return a.speed > b.speed)
	return order


func find_target(attacker: Unit) -> Unit:
	var best: Unit = null
	for unit in units:
		if unit.team == attacker.team:
			continue
		if best == null or unit.health < best.health:
			best = unit
	return best


func play_round() -> void:
	if is_over:
		return
	for unit in turn_order():
		if unit.statuses.has("stunned"):
			unit.statuses.erase("stunned")
			continue
		var target := find_target(unit)
		if target == null:
			break
		attack(unit, target)
	_check_end()


func attack(attacker: Unit, target: Unit) -> void:
	target.health -= attacker.power
	if target.health < 0:
		unit_died.emit(target)


func _check_end() -> void:
	var teams := {}
	for unit in units:
		if unit.is_alive():
			teams[unit.team] = true
	if teams.size() == 1:
		is_over = true
		battle_ended.emit(teams.keys()[0])
`;
  D('boss-r', 'r', 'Boss: Kod İnceleyicisi', {
    boss: { ad: 'Kod İnceleyicisi', tip: 'robot', renk: '#3f6fb5' },
    oku: true,
    k: `Arkadaşın sana incelemen için kodunu gönderdi, buna **code review** denir. Sıra tabanlı bir savaş sistemi yazmış. "Bende çalışıyor" diyor. Kod temiz görünüyor ama oyunculardan garip mesajlar geliyor!

- "Ölen birimim hâlâ saldırıyor."
- "Düşmanlarım ölü birimimi hedef alıp turlarını boşa harcıyor."
- "Canı tam 0'a inen düşman için ölüm efekti oynamıyor."
- "İlk turdan sonra takımımın ekrandaki sırası değişiyor."

Her fonksiyonu okurken şunları sor: Liste boşsa ne olur? Birim ölüyse? Can tam sınırdaysa? Verilen diziyi değiştiriyor mu? Adı ne diyorsa onu mu yapıyor?

Dört hata da tek satırda düzelir. Kodu baştan yazma, hatayı bul ve sadece orayı değiştir.`,
    s: [
      [
        '[[turn_order()]] içindeki [[var order := units]] neden sorunlu?',
        ["Kopya değil, aynı dizi; sıralama units'i de bozar", 'Tip uyuşmaz', 'Sorun yok'],
        'Referans dersi: [[duplicate()]] gerekir.',
      ],
      [
        '[[attack]] içindeki şart hangi değerde yanılır?',
        ['health tam 0 iken', 'health 1 iken', 'health çok büyükken'],
        "[[is_alive()]] 0'ı ölü sayıyor, burası saymıyor. Aynı soruyu iki farklı yerde sormak bu tür uyumsuzluk doğurur.",
      ],
    ],
    g: `Dört hatayı düzelt. Yanına iki küçük şey de ekle:

- Zaten ölü bir birime saldırılırsa [[unit_died]] **ikinci kez** gönderilmesin ve canı değişmesin.
- [[health]] 0'ın altına inmesin.`,
    b: SAVAS,
    z: SAVAS.replace('var order := units\n', 'var order := units.duplicate()\n')
      .replace('if unit.team == attacker.team:', 'if unit.team == attacker.team or not unit.is_alive():')
      .replace(
        '\tfor unit in turn_order():\n',
        '\tfor unit in turn_order():\n\t\tif not unit.is_alive():\n\t\t\tcontinue\n',
      )
      .replace(
        '\ttarget.health -= attacker.power\n\tif target.health < 0:',
        '\tif not target.is_alive():\n\t\treturn\n\ttarget.health = maxi(target.health - attacker.power, 0)\n\tif not target.is_alive():',
      ),
    i: [
      'Testlerin adı sana belirtiyi söylüyor. Ölü birimler hangi iki yerde hâlâ hesaba katılıyor?',
      'Fonksiyona gelen [[units]] dizisini başka biri de kullanıyor. Sen onu sıralayınca onda da sırası değişir.',
      '[[attack]] hedefin yaşayıp yaşamadığına iki kez bakmalı: vurmadan önce ve can azaldıktan sonra. Haber sadece o vuruşta ölürse gitsin.',
    ],
    t: [
      [
        'var g = []\nbattle_ended.connect(func(w): g.append(w))\nadd_unit(Unit.new("a", "x", 30, 10, 5))\nadd_unit(Unit.new("b", "y", 30, 10, 1))\nplay_round()\nreturn [is_over, g]',
        '[false, []]',
        'İki takım da ayaktayken savaş sürer',
      ],
      [
        'add_unit(Unit.new("a", "x", 10, 99, 1))\nadd_unit(Unit.new("b", "y", 10, 99, 9))\nplay_round()\nreturn [units[0].health, units[1].health]',
        '[0, 10]',
        'Ölen birim saldıramaz',
      ],
      [
        'add_unit(Unit.new("ölü", "x", 0, 1, 1))\nadd_unit(Unit.new("sağ", "x", 50, 1, 1))\nadd_unit(Unit.new("b", "y", 10, 5, 9))\nreturn find_target(units[2]).unit_name',
        '"sağ"',
        'Ölüler hedef alınmaz',
      ],
      [
        'var g = []\nunit_died.connect(func(u): g.append(u.unit_name))\nvar a = Unit.new("a", "x", 10, 10, 1)\nvar b = Unit.new("b", "y", 10, 1, 1)\nattack(a, b)\nreturn g',
        '["b"]',
        "Tam 0'da ölüm signal'i",
      ],
      [
        'add_unit(Unit.new("yavaş", "x", 10, 1, 1))\nadd_unit(Unit.new("hızlı", "y", 10, 1, 9))\nvar o = turn_order()\nreturn [o[0].unit_name, units[0].unit_name]',
        '["hızlı", "yavaş"]',
        'Sıra hesaplanır, units bozulmaz',
      ],
      [
        'var g = []\nunit_died.connect(func(u): g.append(1))\nvar a = Unit.new("a", "x", 10, 99, 1)\nvar b = Unit.new("b", "y", 10, 1, 1)\nattack(a, b)\nattack(a, b)\nreturn [g.size(), b.health]',
        '[1, 0]',
        "İkinci vuruş sessiz, can 0'da kalır",
      ],
      [
        'var g = []\nbattle_ended.connect(func(w): g.append(w))\nadd_unit(Unit.new("a", "x", 30, 10, 5))\nadd_unit(Unit.new("b", "y", 20, 10, 1))\nfor i in 5:\n\tplay_round()\nreturn [g, is_over, units[0].health]',
        '[["x"], true, 20]',
        'Savaş doğru biter',
      ],
      [
        'add_unit(Unit.new("a", "x", 30, 10, 5))\nadd_unit(Unit.new("b", "y", 30, 10, 1))\nunits[0].statuses.append("stunned")\nplay_round()\nreturn [units[1].health, units[0].statuses]',
        '[30, []]',
        'Sersemletme hâlâ çalışıyor',
      ],
    ],
    ne: 'Başkasının yazdığı 90 satırlık savaş sisteminde dört oyuncu raporunun sebebini buldun ve birkaç satırla düzelttin.',
    oyun: 'Açık kaynak bir Godot projesini okurken de aynı soruları sorabilirsin.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
