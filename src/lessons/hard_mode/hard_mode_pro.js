/* hard_mode_pro.js — Profesyonel kod okuma, Merak edersen, Final bölümlerinin zor hâlleri (hard_mode.js'teki ZOR ile). */
(function (root) {
  'use strict';
  const GD = root.GD,
    { ZOR, D, yerde, sf, N } = root.ZORYAZ;
  const vir = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const modul = src => {
    const G = root.MADEN.oyun(src),
      o = G.yeni();
    return { G, o, c: (f, ...a) => G.cal(o, f, a) };
  };

  /* ================= PROFESYONEL KOD OKUMA ================= */
  ZOR('stil', {
    ad: 'Canını geri al',
    g: `Oyuncular vurulunca hep geri kaçıyor. Kaçmak yerine karşılık versinler diye yeni bir kural geliyor: kaybettiğin canı, hemen düşmana vurarak geri alabilirsin.

- [[var recoverable: int = 0]] geri alınabilecek canı tutsun. Vuruş gelince, o vuruşta giden can kadar olsun. Önceki vuruştan kalan silinsin.
- Kalkanın tuttuğu hasar sayılmasın. Hepsini kalkan tuttuysa [[recoverable]] 0 olsun.
- [[land_hit(damage: int)]] oyuncu düşmana vurunca çağrılıyor. Can [[damage]] kadar artsın ama en fazla [[recoverable]] kadar. Geri alınan can [[recoverable]] sayısından düşsün.
- Son vuruştan **3 saniye** sonra [[recoverable]] 0 olsun.
- I-frame sırasında gelen vuruş ne sayıyı ne süreyi değiştirsin.
- Ölü oyuncu bu yolla dirilmesin.
- Can değişince [[health_changed]] yine gönderilsin.`,
    i: [
      '[[take_damage]] içinde canın gerçekten ne kadar azaldığını nereden anlarsın? Kalkan araya giriyor.',
      'Süre için dosyada hazır bir örnek var: [[_invulnerable_for]]. Nerede dolduğuna, nerede azaldığına bak.',
      'Can 0 iken geri alınacak can hâlâ duruyor olabilir. O anda [[land_hit]] çağrılırsa ne olur?',
    ],
    z: `
class_name HealthComponent
extends Node
## Tracks hit points for its owner and reports changes through signals.

signal health_changed(old_value: int, new_value: int)
signal died
signal shield_broken

@export_range(1, 999) var max_health: int = 100
@export var max_shield: int = 0
@export var invulnerability_time: float = 0.5
@export var recover_time: float = 3.0

var health: int:
	set = set_health
var shield: int = 0
var recoverable: int = 0

var _invulnerable_for: float = 0.0
var _recover_left: float = 0.0


func _ready() -> void:
	health = max_health
	shield = max_shield


func _process(delta: float) -> void:
	_invulnerable_for = maxf(_invulnerable_for - delta, 0.0)
	_recover_left = maxf(_recover_left - delta, 0.0)
	if _recover_left == 0.0:
		recoverable = 0


func take_damage(amount: int) -> bool:
	if is_dead() or is_invulnerable():
		return false
	var old_health := health
	health -= _absorb(amount)
	recoverable = old_health - health
	_recover_left = recover_time
	_invulnerable_for = invulnerability_time
	return true


## Gives back health lost in the last hit, up to [damage].
func land_hit(damage: int) -> void:
	if is_dead():
		return
	var regained := mini(damage, recoverable)
	recoverable -= regained
	health += regained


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


func _absorb(amount: int) -> int:
	if shield <= 0:
		return amount
	var absorbed := mini(shield, amount)
	shield -= absorbed
	if shield == 0:
		shield_broken.emit()
	return amount - absorbed`,
    t: [
      D('30 can gidince 30 can geri alınabilir', 'take_damage(30)\nreturn [health, recoverable]', '[70, 30]'),
      D('Düşmana vurunca can geri gelir', 'take_damage(30)\nland_hit(12)\nreturn [health, recoverable]', '[82, 18]'),
      D(
        'Güçlü vuruş kaybettiğinden fazlasını vermez',
        'take_damage(50)\nheal(10)\nland_hit(500)\nvar first = health\nland_hit(500)\nreturn [first, health, recoverable]',
        '[100, 100, 0]',
      ),
      D('Vurulmadan önce düşmana vurmak can vermez', 'health = 40\nland_hit(20)\nreturn health', '40'),
      D('Kalkanın tuttuğu hasar sayılmaz', 'shield = 20\ntake_damage(50)\nreturn [health, recoverable]', '[70, 30]'),
      D(
        'Hepsini kalkan tuttuysa pay 0 olur',
        'take_damage(30)\n_ilerle(0.7)\nshield = 50\ntake_damage(10)\nreturn [health, recoverable]',
        '[70, 0]',
      ),
      D(
        'Yeni vuruş eski payı siler',
        'take_damage(30)\n_ilerle(0.7)\ntake_damage(5)\nreturn [health, recoverable]',
        '[65, 5]',
      ),
      D('Süre dolmadan can geri alınır', 'take_damage(30)\n_ilerle(2.6)\nland_hit(30)\nreturn health', '100'),
      D(
        '3 saniye sonra geri alınamaz',
        'take_damage(30)\n_ilerle(3.3)\nland_hit(30)\nreturn [health, recoverable]',
        '[70, 0]',
      ),
      D(
        'Yeni vuruş süreyi baştan başlatır',
        'take_damage(30)\n_ilerle(2.0)\ntake_damage(20)\n_ilerle(2.0)\nland_hit(20)\nreturn health',
        '70',
      ),
      D(
        'I-frame sırasındaki vuruş sayıyı ve süreyi değiştirmez',
        'invulnerability_time = 5.0\ntake_damage(30)\n_ilerle(2.0)\ntake_damage(10)\nvar kept = recoverable\n_ilerle(1.4)\nreturn [kept, recoverable]',
        '[30, 0]',
      ),
      D('Ölü oyuncu dirilmez', 'take_damage(500)\nland_hit(50)\nreturn health', '0'),
      D(
        'Can geri gelince signal gider',
        'take_damage(30)\nvar g = []\nhealth_changed.connect(func(a, b): g.append([a, b]))\nland_hit(10)\nreturn g',
        '[[70, 80]]',
      ),
    ],
    oyun: "Bloodborne'da kaybettiğin canın bir kısmını hemen karşılık vererek geri alırsın. Bu kural oyuncuyu geri kaçmak yerine saldırmaya iter.",
  });

  ZOR('envanter', {
    ad: 'Yığını böl, taşı, birleştir',
    g: `Oyuncu 40 oktan 10 tanesini ayırıp başka yuvaya koymak istiyor. [[swap]] ise yığının hepsini taşıyor.

[[move(from: int, to: int, amount: int) -> int]] yaz. [[from]] yuvasından [[to]] yuvasına eşya taşısın ve kaç tane taşıdığını döndürsün.

- [[to]] boşsa orada yeni bir yığın başlasın.
- [[to]] yuvasında aynı eşya varsa üstüne eklensin. Yığın [[max_stack]] sayısını geçmesin, sığmayan yerinde kalsın.
- [[to]] yuvasında başka bir eşya varsa hiçbir şey taşınmasın.
- [[amount]] yuvadakinden fazlaysa yuvadakilerin hepsi taşınsın.
- [[from]] boşsa ya da iki yuva aynıysa hiçbir şey olmasın.
- Boşalan yuva [[null]] olsun.
- Değişen iki yuva için birer kez [[slot_changed]] gönderilsin. Hiçbir şey taşınmadıysa signal gitmesin ve 0 dönsün.`,
    i: [
      'Önce kaç tane taşınacağını bul, eşyalara sonra dokun. Bu sayıyı üç şey sınırlıyor.',
      '[[to]] boşken ve doluyken yapılacak iş farklı. [[from]] tarafındaki iş ikisinde de aynı.',
      'Bölünen yığından sonra iki yuva da aynı [[ItemStack]] nesnesini gösterirse, birinden iksir içince öbürüne ne olur?',
    ],
    z: `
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
		if stack != null and stack.item == item and stack.space_left() > 0:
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


## Moves up to [amount] items between two slots. Returns how many were moved.
func move(from: int, to: int, amount: int) -> int:
	var source: ItemStack = _slots[from]
	if source == null or from == to:
		return 0
	var moved := mini(mini(amount, source.count), _room_in(to, source.item))
	if moved <= 0:
		return 0
	if _slots[to] == null:
		_slots[to] = ItemStack.new(source.item, 0)
	_slots[to].count += moved
	source.count -= moved
	if source.count == 0:
		_slots[from] = null
	slot_changed.emit(from)
	slot_changed.emit(to)
	return moved


func _room_in(index: int, item: ItemData) -> int:
	var stack: ItemStack = _slots[index]
	if stack == null:
		return item.max_stack
	return stack.space_left() if stack.item == item else 0`,
    t: (() => {
      const P = 'var p = ItemData.new()\np.max_stack = 10\n',
        G = 'var g = []\nslot_changed.connect(func(i): g.append(i))\n';
      return [
        D(
          'Boş yuvaya bölünür',
          P + 'add(p, 8)\nvar n = move(0, 3, 3)\nreturn [n, get_slot(0).count, get_slot(3).count, count_of(p)]',
          '[3, 5, 3, 8]',
        ),
        D(
          'Bölünen iki yığın birbirine bağlı kalmaz',
          P + 'add(p, 8)\nmove(0, 3, 3)\nget_slot(3).count = 1\nreturn get_slot(0).count',
          '5',
        ),
        D(
          'Aynı eşyanın üstüne sığdığı kadar eklenir',
          P + 'add(p, 18)\nvar n = move(0, 1, 9)\nreturn [n, get_slot(0).count, get_slot(1).count]',
          '[2, 8, 10]',
        ),
        D(
          'Birleşince boşalan yuva null olur',
          P + 'add(p, 13)\nmove(0, 5, 4)\nvar n = move(1, 5, 3)\nreturn [n, get_slot(1) == null, get_slot(5).count]',
          '[3, true, 7]',
        ),
        D(
          'Fazla istenirse yuvadakilerin hepsi gider',
          P + 'add(p, 4)\nvar n = move(0, 2, 99)\nreturn [n, get_slot(0) == null, get_slot(2).count]',
          '[4, true, 4]',
        ),
        D(
          'Başka eşyanın üstüne taşınmaz',
          P +
            'var q = ItemData.new()\nq.max_stack = 10\nadd(p, 4)\nadd(q, 2)\n' +
            G +
            'var n = move(0, 1, 2)\nreturn [n, get_slot(0).count, get_slot(1).count, g]',
          '[0, 4, 2, []]',
        ),
        D(
          'Kendi üstüne ve boş yuvadan taşıma bir şey yapmaz',
          P +
            'add(p, 4)\n' +
            G +
            'var n = move(0, 0, 4)\nvar m = move(6, 0, 1)\nreturn [n, m, count_of(p), get_slot(6) == null, g]',
          '[0, 0, 4, true, []]',
        ),
        D(
          'Dolu yığının üstüne eklenmez, signal gitmez',
          P + 'add(p, 15)\n' + G + 'var n = move(1, 0, 5)\nreturn [n, get_slot(1).count, g]',
          '[0, 5, []]',
        ),
        [
          'İki yuva için birer signal gider',
          { run: P + 'add(p, 8)\n' + G + 'move(0, 3, 3)\nreturn g', eq: '[0, 3]', unordered: true },
        ],
      ];
    })(),
    oyun: "Minecraft'ta sandıktaki bir yığına sağ tıklayınca yarısını alırsın, kalanı yerinde durur. Aynı eşyanın üstüne bırakınca iki yığın birleşir.",
  });

  ZOR('fsm', {
    ad: 'Üç vuruşluk kombo',
    g: `Karaktere bir kılıç geliyor. Tek vuruş sıkıcı, oyuncu art arda basınca üç vuruşluk bir kombo çıksın. Oyun [[wants_attack = true]] yapacak.

- Yeni durumun adı [[Attack]] olsun. Her vuruş **0.3 saniye** sürsün, başladığı kare de bu süreye dahil. Vururken [[velocity.x]] 0 olsun.
- [[var combo_step: int = 0]] kaçıncı vuruşta olduğunu tutsun: 1, 2 ya da 3. [[Attack]] dışındaki durumlarda 0 olsun.
- Vuruş sürerken yeniden basılırsa bu akılda kalsın ve vuruş bitince sıradaki başlasın. Bir vuruş sırasında kaç kez basılırsa basılsın tek vuruş eklensin.
- Basılmadıysa ya da üçüncü vuruş bittiyse yön tuşu basılıyken [[Run]], değilse [[Idle]] durumuna geçsin.
- Dash vuruşu kessin. İkisine aynı anda basılırsa dash çıksın.
- Dash sırasında basılan vuruş bir işe yaramasın, sonraya da kalmasın.
- [[tick()]] bitince [[wants_attack]] hep [[false]] olsun.`,
    i: [
      'Basma isteği iki yerde farklı iş yapıyor: dururken vuruşu başlatıyor, vururken sıradakini hazırlıyor. [[tick]] hangi durumda olduğunu biliyor.',
      'Vuruş bitince üç şeye bak: sırada vuruş var mı, kaçıncı vuruştasın, yön tuşu basılı mı?',
      'Dash komboyu yarıda keserse [[combo_step]] kaçta kalıyor? Durumdan her çıkışta çalışan bir fonksiyon var.',
    ],
    z: `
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


class AttackState extends State:
	const DURATION := 0.3
	const LAST_STEP := 3
	var queued: bool = false
	var _left: float = 0.0

	func enter() -> void:
		player.velocity.x = 0.0
		_start_hit(1)

	func exit() -> void:
		player.combo_step = 0

	func update(delta: float) -> String:
		_left -= delta
		if _left > 0.0:
			return ""
		if queued and player.combo_step < LAST_STEP:
			_start_hit(player.combo_step + 1)
			return ""
		return "Run" if player.input_dir != 0.0 else "Idle"

	func _start_hit(step: int) -> void:
		player.combo_step = step
		queued = false
		_left = DURATION


@export var speed: float = 200.0
@export var dash_speed: float = 600.0

var input_dir: float = 0.0
var facing: float = 1.0
var wants_dash: bool = false
var wants_attack: bool = false
var combo_step: int = 0
var state_name: String = ""
var _states: Dictionary = {}


func _init() -> void:
	_add_state("Idle", IdleState.new())
	_add_state("Run", RunState.new())
	_add_state("Dash", DashState.new())
	_add_state("Attack", AttackState.new())
	change_state("Idle")


func tick(delta: float) -> void:
	if input_dir != 0.0:
		facing = signf(input_dir)
	if wants_dash and state_name != "Dash":
		change_state("Dash")
	elif wants_attack and state_name == "Attack":
		_states["Attack"].queued = true
	elif wants_attack and state_name != "Dash":
		change_state("Attack")
	wants_dash = false
	wants_attack = false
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
	_states[key] = state`,
    t: (() => {
      const B = 'wants_attack = true\n',
        V = B + 'tick(0.2)\n',
        S = 'tick(0.15)\n';
      return [
        D(
          'Basınca vuruş başlar',
          'input_dir = 1.0\ntick(0.1)\nwants_attack = true\ntick(0.1)\nreturn [state_name, combo_step, velocity.x, wants_attack]',
          '["Attack", 1, 0.0, false]',
        ),
        D(
          'Yeniden basılmazsa tek vuruşta biter',
          V + 'var a = [state_name, combo_step]\n' + S + 'return [a, state_name, combo_step]',
          '[["Attack", 1], "Idle", 0]',
        ),
        D('Yön tuşu basılıysa Run durumuna geçer', 'input_dir = 1.0\n' + V + S + 'return state_name', '"Run"'),
        D(
          'Vururken basınca sıradaki başlar ve o da 0.3 saniye sürer',
          V +
            B +
            S +
            'var a = [state_name, combo_step]\ntick(0.2)\nvar b = combo_step\n' +
            S +
            'return [a, b, state_name]',
          '[["Attack", 2], 2, "Idle"]',
        ),
        D(
          'Erken basılan da akılda kalır',
          B + 'tick(0.05)\n' + B + 'tick(0.05)\ntick(0.1)\ntick(0.15)\nreturn combo_step',
          '2',
        ),
        D(
          'Bir vuruşta iki kez basmak tek vuruş ekler',
          B +
            'tick(0.1)\n' +
            B +
            'tick(0.05)\n' +
            B +
            'tick(0.05)\n' +
            S +
            'tick(0.2)\n' +
            S +
            'return [state_name, combo_step]',
          '["Idle", 0]',
        ),
        D(
          'Üçüncü vuruştan sonra kombo biter',
          V + B + S + V + S + 'var third = combo_step\n' + V + S + 'return [third, state_name, combo_step]',
          '[3, "Idle", 0]',
        ),
        D(
          "Bitince yeni kombo 1'den başlar",
          V + B + S + 'tick(0.2)\n' + S + B + 'tick(0.1)\nvar a = combo_step\ntick(0.25)\nreturn [a, state_name]',
          '[1, "Idle"]',
        ),
        D(
          'Dash vuruşu keser',
          V + B + 'wants_dash = true\ntick(0.05)\nreturn [state_name, velocity.x, combo_step, wants_attack]',
          '["Dash", 600.0, 0, false]',
        ),
        D(
          'Dash ile kesilen kombonun isteği sonraya kalmaz',
          B +
            'tick(0.1)\n' +
            B +
            'tick(0.05)\nwants_dash = true\ntick(0.25)\n' +
            V +
            S +
            'return [state_name, combo_step]',
          '["Idle", 0]',
        ),
        D(
          'Dash sırasında basılan vuruş boşa gider',
          'wants_dash = true\ntick(0.05)\n' +
            B +
            'tick(0.1)\nvar a = state_name\ntick(0.1)\ntick(0.1)\nreturn [a, state_name, wants_attack]',
          '["Dash", "Idle", false]',
        ),
      ];
    })(),
    oyun: 'Aksiyon oyunlarında tuşa biraz erken bassan da sıradaki vuruş çıkar. Oyun basışını vuruş bitene kadar aklında tutar.',
  });

  ZOR('ayikla', {
    ad: 'Hileli skoru sil',
    g: `Ada'nın 900 puanlık skoru hileli çıktı. O skor silinince tabloda Ada'nın ondan önceki en iyi skoru görünmeli. Ama kod eski skorları saklamıyor.

[[cancel(player_name, points)]] yaz. O oyuncunun bu puandaki skorunu silsin.

- Oyuncu tabloda kalan en yüksek skoruyla dursun. Daha yüksek skordan **sonra** yaptığı düşük skorlar da sayılsın.
- Oyuncu aynı puanı iki kez yaptıysa sadece biri silinsin.
- Hiç skoru kalmayan oyuncu tablodan çıksın.
- Öyle bir oyuncu ya da öyle bir skor yoksa hiçbir şey değişmesin.
- [[top]], [[average]] ve [[line]] eskisi gibi her oyuncunun sadece en iyi skoruna baksın.`,
    i: [
      '[[_scores]] her oyuncu için tek bir sayı tutuyor. Silinen skorun yerine geleni oradan bulabilir misin?',
      'Bir oyuncu için artık birden çok sayı lazım. Bunu değiştirince [[_scores]] kullanan bütün fonksiyonlara tek tek bak.',
      'Bir oyuncunun en iyi skorunu soran satır üç yerde geçecek. Onu ayrı bir fonksiyona koyarsan hangileri sadeleşir?',
    ],
    z: `
extends Node

var _scores: Dictionary = {}

func add(player_name: String, points: int) -> void:
	if not _scores.has(player_name):
		_scores[player_name] = []
	_scores[player_name].append(points)

func cancel(player_name: String, points: int) -> void:
	if not _scores.has(player_name):
		return
	_scores[player_name].erase(points)
	if _scores[player_name].is_empty():
		_scores.erase(player_name)

func top(n: int) -> Array:
	var names := _scores.keys()
	names.sort_custom(func(a, b): return _best(a) > _best(b))
	return names.slice(0, n)

func average() -> float:
	if _scores.is_empty():
		return 0.0
	var total := 0
	for player_name in _scores:
		total += _best(player_name)
	return float(total) / _scores.size()

func line(rank: int) -> String:
	var player_name = top(rank)[rank - 1]
	return "%d. %s - %d" % [rank, player_name, _best(player_name)]

func _best(player_name: String) -> int:
	return _scores[player_name].max()`,
    t: [
      D(
        'Önceki en iyi skor geri gelir',
        'add("Ada", 40)\nadd("Ada", 900)\nadd("Can", 60)\ncancel("Ada", 900)\nreturn [line(1), line(2)]',
        '["1. Can - 60", "2. Ada - 40"]',
      ),
      D(
        'Sonradan yapılan düşük skorlar da sayılır',
        'add("Ada", 900)\nadd("Ada", 30)\nadd("Ada", 70)\nadd("Ada", 50)\ncancel("Ada", 900)\nreturn line(1)',
        '"1. Ada - 70"',
      ),
      D(
        'Düşük bir skoru silmek en iyiyi değiştirmez',
        'add("Ada", 80)\nadd("Ada", 30)\ncancel("Ada", 30)\nreturn line(1)',
        '"1. Ada - 80"',
      ),
      D(
        'Aynı puandan sadece biri silinir',
        'add("Ada", 50)\nadd("Ada", 50)\nadd("Ada", 20)\ncancel("Ada", 50)\nvar first = line(1)\ncancel("Ada", 50)\nreturn [first, line(1)]',
        '["1. Ada - 50", "1. Ada - 20"]',
      ),
      D(
        'Skoru kalmayan tablodan çıkar',
        'add("Ada", 900)\nadd("Can", 60)\ncancel("Ada", 900)\nreturn [top(5), average()]',
        '[["Can"], 60.0]',
      ),
      D('Tablo tamamen boşalabilir', 'add("Ada", 900)\ncancel("Ada", 900)\nreturn [top(3), average()]', '[[], 0.0]'),
      D(
        'Olmayan oyuncu ya da skor bir şey bozmaz',
        'add("Ada", 40)\ncancel("Can", 10)\ncancel("Ada", 41)\nreturn [top(5), average()]',
        '[["Ada"], 40.0]',
      ),
      D(
        'Ortalama sadece en iyi skorlardan',
        'add("Ada", 10)\nadd("Ada", 90)\nadd("Can", 20)\nadd("Can", 5)\nreturn average()',
        '55.0',
      ),
    ],
    oyun: 'Çevrimiçi skor tablolarında hileli skorlar silinir. Oyun sadece en iyi skoru saklasaydı, silinen oyuncunun gerçek skorları da kaybolurdu.',
  });

  /* ---- hayalet avı: sahne listeyi vis.av adıyla AVCI.liste içinde arar, ilk satır doğru kod, ardından beş bozuk ---- */
  /* listede gezilince çıkmaz: dersin kendi testleri sadece ders listelerini gezer */
  const avEkle = (ad, D) => Object.defineProperty(root.AVCI.liste, ad, { value: D });
  const avla = (ad, src) => root.AVCI.av(src, root.AVCI.liste[ad]);
  const avT = ad => [
    [
      'Testin doğru kodu geçiriyor',
      T => {
        const r = avla(ad, T.src)[0];
        return r[1] === 'gecti' ? true : r[2];
      },
    ],
    [
      'Testin beş bozuk kodu da yakalıyor',
      T => {
        const r = avla(ad, T.src).filter(x => x[1] === 'kacti');
        return r.length ? r.length + ' bozuk kod kaçtı. İlki için ipucu: ' + r[0][2] : true;
      },
    ],
  ];

  const ZH = (govde, bas) => `extends Node

const MAX_HP = 100

func drink(hp, amount, poisoned = false):
${bas === undefined ? '\tif hp <= 0:\n\t\treturn 0\n' : bas}${govde}
`;
  const ZSON = '\treturn min(hp + amount, MAX_HP)';
  avEkle('zor-devral', {
    dogru: ZH('\tif poisoned:\n\t\tamount = max(amount / 2, 1)\n' + ZSON),
    bozuk: [
      ['Zehri bilmeyen kod', ZH(ZSON), 'Zehirli oyuncu iksirin hepsini alıyor. Testinde zehirli biri var mı?'],
      ['1. hayalet', ZH('\tamount = max(amount / 2, 1)\n' + ZSON), 'Zehirli olmayan oyuncu ne kadar can alıyor?'],
      ['2. hayalet', ZH('\tif poisoned:\n\t\tamount = amount / 2\n' + ZSON), 'Zehirliyken en küçük iksiri dene.'],
      [
        '3. hayalet',
        ZH('\tif poisoned:\n\t\treturn hp + max(amount / 2, 1)\n' + ZSON),
        'Zehirli oyuncunun canı neredeyse doluysa ne oluyor?',
      ],
      [
        '4. hayalet',
        ZH(
          '\tif poisoned:\n\t\tamount = max(amount / 2, 1)\n' + ZSON,
          '\tif hp <= 0 and not poisoned:\n\t\treturn 0\n',
        ),
        'Hem ölü hem zehirli birini dene.',
      ],
    ],
  });

  ZOR('devral', {
    ad: 'Zehirliyken iksir',
    g: `Oyuna zehir geldi. Zehirli oyuncuya iksir daha az yarıyor.

[[drink]] üçüncü bir bilgi alsın: [[drink(hp, amount, poisoned = false)]]. Eski kurallar aynı kalsın, üstüne şunlar gelsin:

- Zehirliyken iksir **yarısı kadar** can versin. Yarım çıkarsa aşağı yuvarlansın: 15'lik iksir 7 can verir.
- Zehirliyken de her iksir **en az 1** can versin.
- Can yine [[MAX_HP]] sayısını geçmesin, ölü yine dirilmesin.

Sonra [[check()]] fonksiyonunu yeni kurallara göre büyüt. Beş yeni bozuk kopya var, testin hepsine [[false]] demeli. Bu kopyalarda zehir kuralının başka bir yeri yanlış.`,
    i: [
      'Yeni kuralın her satırı için bir deneme lazım. Zehirli olmayan oyuncuyu da unutma.',
      'Zehir ile eski iki kuralı birlikte dene: canı dolmak üzere olan zehirli, canı 0 olan zehirli.',
      "En küçük iksir 1'lik. Yarısını alıp aşağı yuvarlarsan elinde ne kalır?",
    ],
    z: `
extends Node

const MAX_HP = 100

## İksir içen oyuncunun yeni canını döndürür.
## Can MAX_HP sayısını geçmez.
## Ölü oyuncu (canı 0) iksirle dirilmez.
## Zehirliyken iksir yarısı kadar, en az 1 can verir.
func drink(hp, amount, poisoned = false):
	if hp <= 0:
		return 0
	if poisoned:
		amount = max(amount / 2, 1)
	return min(hp + amount, MAX_HP)

func check():
	if drink(50, 20) != 70:
		return false
	if drink(0, 20) != 0:
		return false
	if drink(1, 50) != 51:
		return false
	if drink(90, 20) != 100:
		return false
	if drink(50, 15, true) != 57:
		return false
	if drink(50, 1, true) != 51:
		return false
	if drink(98, 20, true) != 100:
		return false
	return drink(0, 20, true) == 0`,
    eski: l => !/^Testin/.test(l),
    vis: { av: 'zor-devral' },
    t: [
      [
        'drink zehir kuralına uyuyor',
        T => {
          const { c } = modul(T.src);
          for (const [h, a, z, b] of [
            [50, 20, true, 60],
            [50, 15, true, 57],
            [50, 1, true, 51],
            [98, 20, true, 100],
            [100, 1, true, 100],
            [0, 20, true, 0],
            [1, 2, true, 2],
            [50, 15, false, 65],
          ]) {
            const r = N(c('drink', h, a, z));
            if (r !== b) return 'drink(' + h + ', ' + a + ', ' + z + ') ' + b + ' vermeliydi, ' + r + ' verdi.';
          }
          return true;
        },
      ],
      ...avT('zor-devral'),
    ],
    oyun: "World of Warcraft'ta bazı saldırılar rakibin aldığı iyileşmeyi bir süre azaltır. Böyle bir kural eski iyileşme kurallarının hepsiyle yeniden denenmek zorundadır.",
  });

  const KY = (s, l) => `extends Node

var bag = ["potion"]
var saves = {}

func pick(item):
	bag.append(item)

func save_game(slot = 1):
	${s}

func load_game(slot = 1):
	${l}
`;
  const KS = 'saves[slot] = bag.duplicate()',
    KL = 'if saves.has(slot):\n\t\tbag = saves[slot].duplicate()';
  avEkle('zor-sessizhata', {
    dogru: KY(KS, KL),
    bozuk: [
      [
        'Tek kayıt yeri olan kod',
        KY('saves[1] = bag.duplicate()', 'if saves.has(1):\n\t\tbag = saves[1].duplicate()'),
        'İki ayrı yere farklı çantalar kaydet, sonra ilkini yükle.',
      ],
      ['1. hayalet', KY('saves[slot] = bag', KL), 'Kayıttan sonra eşya almak kaydı değiştiriyor mu?'],
      [
        '2. hayalet',
        KY(KS, 'if saves.has(slot):\n\t\tbag = saves[slot]'),
        'Aynı yeri iki kez yükle. Arada bir eşya al.',
      ],
      [
        '3. hayalet',
        KY(KS, 'bag = saves.get(slot, []).duplicate()'),
        'Hiç kayıt yapılmamış bir yeri yükle. Çantaya ne oldu?',
      ],
      [
        '4. hayalet',
        KY(KS, 'if not saves.get(slot, []).is_empty():\n\t\tbag = saves[slot].duplicate()'),
        'Çantası boşken kaydeden oyuncu ne yüklemeli?',
      ],
    ],
  });

  ZOR('sessizhata', {
    ad: 'Üç kayıt yeri',
    g: `Kardeşler aynı oyunu oynuyor ve birbirinin kaydını siliyor. Oyunda artık üç kayıt yeri olsun: 1, 2 ve 3.

- [[save_game(slot = 1)]] çantayı o yere kaydetsin. Öbür yerlerdeki kayıtlar değişmesin.
- [[load_game(slot = 1)]] o yerdeki çantayı geri getirsin. Aynı kayıt istendiği kadar yüklenebilsin.
- Hiç kayıt yapılmamış yer yüklenirse çanta olduğu gibi kalsın.
- Boş çanta da bir kayıttır. Yüklenince çanta boş gelsin.

Sonra [[check()]] fonksiyonunu büyüt. Beş yeni bozuk kopya var, testin hepsine [[false]] demeli.

Testte sadece [[bag]], [[pick]], [[save_game]] ve [[load_game]] kullan, kopyalarda başka ad yok. [[bag.clear()]] çantayı boşaltır.`,
    i: [
      'Kayıtları neyin içinde tutarsan "3 numaradaki kayıt" diye sorabilirsin?',
      '"Bu yere hiç kaydedilmedi" ile "buraya boş çanta kaydedildi" farklı şeyler. İkisini ayıran soru ne?',
      'Testi hikâye gibi yaz: iki yere farklı çantalar kaydet, ilkini iki kez yükle, boş yeri yükle, en sonda boş çantayla kaydet.',
    ],
    z: `
extends Node

var bag = ["potion"]
var saves = {}

func pick(item):
	bag.append(item)

## Çantanın şu anki halini verilen yere saklar.
func save_game(slot = 1):
	saves[slot] = bag.duplicate()

## Çantayı o yerde saklanan haline döndürür.
## Aynı kayıt istendiği kadar yüklenebilir.
func load_game(slot = 1):
	if saves.has(slot):
		bag = saves[slot].duplicate()

func check():
	pick("key")
	save_game(1)
	pick("gem")
	save_game(2)
	for i in 2:
		load_game(1)
		if bag != ["potion", "key"]:
			return false
		pick("hammer")
	load_game(2)
	if bag != ["potion", "key", "gem"]:
		return false
	load_game(3)
	if bag != ["potion", "key", "gem"]:
		return false
	bag.clear()
	save_game(3)
	pick("sword")
	load_game(3)
	return bag == []`,
    eski: l => !/^Testin/.test(l),
    vis: { av: 'zor-sessizhata' },
    t: [
      [
        'Kayıt yerleri birbirine karışmıyor',
        T => {
          const { G, o, c } = modul(T.src),
            k = () => G.rt.str(o.f.get('bag')).replace(/["\s]/g, ''),
            b = {};
          for (const [y, e] of [
            [1, 'key'],
            [2, 'gem'],
            [3, 'hammer'],
          ]) {
            c('pick', e);
            c('save_game', y);
            b[y] = k();
          }
          for (const y of [1, 3, 2, 1, 2, 3]) {
            c('load_game', y);
            if (k() !== b[y]) return y + ' numaralı yeri yükledim, çanta ' + k() + ' geldi. ' + b[y] + ' olmalıydı.';
            c('pick', 'sword');
          }
          return true;
        },
      ],
      [
        'Kayıt olmayan yer çantayı değiştirmiyor',
        T => {
          const { G, o, c } = modul(T.src),
            k = () => G.rt.str(o.f.get('bag')).replace(/["\s]/g, '');
          c('load_game', 2);
          if (k() !== '[potion]') return 'Hiç kayıt yokken 2 numarayı yükledim, çanta ' + k() + ' oldu.';
          c('save_game', 1);
          c('pick', 'key');
          c('load_game', 3);
          return k() === '[potion,key]' ? true : '3 numarada kayıt yok ama yükleyince çanta ' + k() + ' oldu.';
        },
      ],
      [
        'Boş çanta da kaydediliyor',
        T => {
          const { G, o, c } = modul(T.src);
          o.f.get('bag').length = 0;
          c('save_game', 2);
          c('pick', 'key');
          c('load_game', 2);
          const n = o.f.get('bag').length;
          return n === 0 ? true : 'Boş çantayı kaydettim, yükleyince çantada ' + n + ' eşya vardı.';
        },
      ],
      ...avT('zor-sessizhata'),
    ],
    oyun: "Celeste'te üç ayrı kayıt yeri var. Evde üç kişi aynı oyunu oynayabilir, kimse öbürünün ilerlemesini silmez.",
  });

  ZOR('duzenle', {
    ad: 'Sepet',
    g: `Oyuncular dükkânda sepet istiyor. [[cart_price(cart: Dictionary, is_member: bool) -> int]] yaz. Sepet şöyle geliyor: [[{"sword": 2, "potion": 3}]]

- Aynı eşyadan alınan **her 3 taneden biri bedava** olsun. 7 iksir alan 5 iksir öder.
- Sepette **toplam** 10 ya da daha çok eşya varsa bütün sepete × 0.9 indirim gelsin. Bedava eşyalar da bu sayıya dahil.
- Üyeye yine × 0.8 olsun.
- Küsuratı **sadece en sonda**, sepetin toplamından at.
- Verilen sepet değişmesin.

[[total_price]] eskisi gibi çalışsın, bedava eşya kuralı ona uygulanmasın. Dersteki biçim kuralları da sürüyor: 0.8 ve 0.9 kodda hâlâ birer kez geçsin.`,
    i: [
      '[[total_price]] fonksiyonunu her eşya için çağırırsan küsuratı kaç kez atmış olursun?',
      'İndirim hesabı iki yerde lazım ama oranlar kodda bir kez geçebilir. O hesabı ikisinin de çağıracağı ayrı bir fonksiyona taşı.',
      'Bu ortak fonksiyon bir fiyat ve bir eşya sayısı alsa, iki taraf da ona ne verir?',
    ],
    z: `
extends Node

const PRICES := {"sword": 50, "bow": 40, "potion": 5, "shield": 70}
const MEMBER_RATE := 0.8
const BULK_RATE := 0.9
const BULK_COUNT := 10
const FREE_EVERY := 3

func total_price(type: String, count: int, is_member: bool) -> int:
	return _discounted(PRICES.get(type, 0) * count, count, is_member)

func cart_price(cart: Dictionary, is_member: bool) -> int:
	var price := 0
	var total_count := 0
	for type in cart:
		var count: int = cart[type]
		price += PRICES.get(type, 0) * (count - count / FREE_EVERY)
		total_count += count
	return _discounted(price, total_count, is_member)

func _discounted(price: float, count: int, is_member: bool) -> int:
	if is_member:
		price *= MEMBER_RATE
	if count >= BULK_COUNT:
		price *= BULK_RATE
	return int(price)`,
    t: [
      D(
        'Sepetin toplamı',
        '[cart_price({"sword": 2, "bow": 1}, false), cart_price({"sword": 2, "bow": 1}, true)]',
        '[140, 112]',
      ),
      D(
        'Her 3 taneden biri bedava',
        '[cart_price({"potion": 2}, false), cart_price({"potion": 3}, false), cart_price({"potion": 7}, false)]',
        '[10, 10, 25]',
      ),
      D('Bedava kuralı her eşyaya ayrı bakar', 'cart_price({"sword": 2, "bow": 2}, false)', '180'),
      D(
        '10 eşya sayısı bütün sepetten',
        '[cart_price({"sword": 6, "potion": 6}, false), cart_price({"sword": 5, "potion": 4}, false)]',
        '[198, 215]',
      ),
      D('Bedava eşyalar da 10 sayısına dahil', 'cart_price({"potion": 10}, false)', '31'),
      D('Küsurat bir kez, en sonda atılır', 'cart_price({"bow": 1, "shield": 1, "potion": 10}, true)', '104'),
      D(
        'Boş sepet ve bilinmeyen eşya',
        '[cart_price({}, true), cart_price({"rock": 2, "sword": 1}, false)]',
        '[0, 50]',
      ),
      D('Verilen sepet aynı kalır', 'var cart = {"sword": 6}\ncart_price(cart, true)\nreturn cart', '{"sword": 6}'),
      D(
        'total_price bedava eşya vermez',
        '[total_price("sword", 3, false), total_price("potion", 7, false)]',
        '[150, 35]',
      ),
    ],
    oyun: 'Market oyunlarında indirimler üst üste biner. Hangisinin önce hesaplandığı ve küsuratın nerede atıldığı son fiyatı birkaç altın değiştirir.',
  });

  /* ================= MERAK EDERSEN ================= */
  ZOR('buyuko', {
    ad: 'Tekrarsız en uzun seri',
    g: `Kaykay oyununda aynı numarayı tekrarlamak seriyi bozuyor. [[longest_streak(moves: Array) -> int]] yaz: art arda gelen ve içinde **hiçbir numara iki kez geçmeyen** en uzun seri kaç numara?

- [["flip", "spin", "flip", "grab"]] için cevap 3: [["spin", "flip", "grab"]].
- Boş listede cevap 0.
- 1000 numarada **20.000 adımı** geçmesin.

Dizilerde [[has]], [[count]], [[find]] ve [[if x in moves]] yine yasak.`,
    i: [
      'Tekrar gelince seri tamamen sıfırlanmıyor. Önceki aynı numaradan sonrası hâlâ duruyor.',
      'Listeyi bir kez gez ve iki şeyi aklında tut: şimdiki seri nerede başladı, her numarayı en son nerede gördün?',
      '"a", "b", "b", "a" listesini kâğıtta dene. Son "a" gelince serinin başı geri gidiyor mu?',
    ],
    z: `
extends Node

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

func longest_streak(moves: Array) -> int:
	var last_seen = {}
	var start = 0
	var best = 0
	for i in moves.size():
		var move = moves[i]
		if last_seen.has(move):
			start = max(start, last_seen[move] + 1)
		last_seen[move] = i
		best = max(best, i - start + 1)
	return best`,
    t: [
      D('Örnekteki seri', 'longest_streak(["flip", "spin", "flip", "grab"])', '3'),
      D(
        'Hiç tekrar yoksa hepsi, hep aynıysa 1',
        '[longest_streak([1, 2, 3, 4]), longest_streak([7, 7, 7]), longest_streak([])]',
        '[4, 1, 0]',
      ),
      D('Seri tekrar edenden sonra sürer', 'longest_streak([1, 2, 3, 1, 4, 5])', '5'),
      D(
        'Serinin başı geri gitmez',
        '[longest_streak(["a", "b", "b", "a"]), longest_streak([1, 2, 3, 3, 2, 1, 4])]',
        '[2, 4]',
      ),
      D('En uzun seri ortada da olabilir', 'longest_streak([1, 1, 2, 3, 4, 4, 1, 4])', '4'),
      [
        '1000 numarada 20.000 adımdan az',
        s => {
          const r = s.steps('return longest_streak(range(500) + range(500))');
          if (N(r.v) !== 500) return '1000 numaralık listede cevap 500 olmalıydı, ' + r.v + ' geldi.';
          return r.steps < 20000 || r.steps + ' adım sürdü. Listeyi bir kez gezmek yeter.';
        },
      ],
      [
        'Yeni fonksiyonda dizide arama yok',
        s => {
          const g = /func longest_streak[^\n]*\n((?:[ \t]+[^\n]*\n?|[ \t]*\n)*)/.exec(s.src.replace(/#.*/g, '')),
            k = g ? g[1] : '',
            p = (/func longest_streak\s*\(\s*(\w+)/.exec(s.src) || [])[1] || 'moves';
          return (
            !new RegExp('\\b' + p + '\\.(has|count|find|rfind)\\(|\\bif\\b.*\\bin ' + p + '\\b').test(k) ||
            p + ' içinde arama yapıyorsun. O arama da listeyi baştan sona geziyor.'
          );
        },
      ],
    ],
    oyun: "Tony Hawk's Pro Skater'da aynı numarayı tekrarladıkça daha az puan alırsın. Oyuncu bu yüzden yeni numaralar dener.",
  });

  ZOR('bellek', {
    ad: 'Çantaya hangileri girdi?',
    g: `[[best_bag]] en yüksek toplam değeri söylüyor ama oyuncu "Peki hangilerini alayım?" diye soruyor.

[[pick_items(items: Array, capacity: int) -> Array]] yaz. En değerli çantaya giren eşyaların **sıra numaralarını** versin, küçükten büyüğe. İlk eşya 0.

- Toplam ağırlık [[capacity]] sayısını geçmesin.
- Toplam değer [[best_bag]] ile aynı olsun.
- Her eşyadan yine bir tane var, aynı numara iki kez çıkmasın.
- Birden çok en iyi çanta varsa hangisini verdiğin önemli değil.
- Hiçbiri sığmıyorsa boş liste dönsün.
- 40 eşyada da hemen cevap versin. Bütün çantaları tek tek denersen bitmez.`,
    i: [
      '[[best_bag]] tablosu her ağırlık için en iyi değeri biliyor. O değere nasıl ulaştığını ise yazmıyor.',
      'Bir eşya bir yeri iyileştirince iki şey değişiyor: değer ve çantadakiler. İkisini yan yana tut.',
      'Dizide [[=]] kopya yapmıyordu. İki ağırlık aynı listeyi paylaşırsa birine eklenen eşya nereye daha girer?',
    ],
    z: `
extends Node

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

func pick_items(items: Array, capacity: int) -> Array:
	var values := []
	var bags := []
	for k in capacity + 1:
		values.append(0)
		bags.append([])
	for i in items.size():
		var weight: int = items[i]["weight"]
		for k in range(capacity, weight - 1, -1):
			var new_value: int = values[k - weight] + items[i]["value"]
			if new_value > values[k]:
				values[k] = new_value
				bags[k] = bags[k - weight] + [i]
	return bags[capacity]`,
    t: (() => {
      const E = l => '[' + l.map(([w, v]) => '{"weight": ' + w + ', "value": ' + v + '}').join(', ') + ']',
        B = [
          [3, 40],
          [4, 50],
          [5, 60],
        ];
      const eniyi = (l, kap) => {
        const t = Array(kap + 1).fill(0);
        for (const [w, v] of l) for (let k = kap; k >= w; k--) t[k] = Math.max(t[k], t[k - w] + v);
        return t[kap];
      };
      const uret = (n, t) => {
        const z = () => (t = (t * 48271) % 2147483647);
        return Array.from({ length: n }, () => [2 + (z() % 14), 5 + (z() % 60)]);
      };
      const dene = (T, l, kap) => {
        const c = T.taze(),
          r = T.js(GD.runIn(c.rt, c.inst, 'return pick_items(' + E(l) + ', ' + kap + ')'));
        const on = l.length + ' eşya, ' + kap + ' kapasite: ';
        if (!Array.isArray(r)) return on + 'liste gelmedi.';
        const no = r.map(Number);
        if (no.some(i => !Number.isInteger(i) || i < 0 || i >= l.length))
          return on + 'öyle bir eşya numarası yok, [' + no + '] geldi.';
        if (new Set(no).size !== no.length) return on + 'aynı eşya iki kez alınmış, [' + no + '].';
        if (no.some((x, i) => i && x < no[i - 1])) return on + 'numaralar küçükten büyüğe değil, [' + no + '].';
        const w = no.reduce((a, i) => a + l[i][0], 0),
          v = no.reduce((a, i) => a + l[i][1], 0),
          b = eniyi(l, kap);
        return w > kap
          ? on + 'seçilenler ' + w + ' ağırlığında, çantaya sığmaz.'
          : v !== b
            ? on + 'çantanın değeri ' + v + ' oldu, ' + b + ' olabilirdi.'
            : true;
      };
      const sira = l => T => {
        for (const [e, k] of l) {
          const r = dene(T, e, k);
          if (r !== true) return r;
        }
        return true;
      };
      return [
        D('En iyi ikili', 'pick_items(' + E(B) + ', 8)', '[0, 2]'),
        D('Hepsi sığıyorsa hepsi', 'pick_items(' + E(B) + ', 20)', '[0, 1, 2]'),
        D('Hiçbiri sığmıyorsa boş liste', '[pick_items(' + E(B) + ', 2), pick_items([], 5)]', '[[], []]'),
        D(
          'Tek pahalı eşya iki ucuzdan iyi olabilir',
          'pick_items(' +
            E([
              [4, 10],
              [4, 10],
              [7, 45],
            ]) +
            ', 8)',
          '[2]',
        ),
        [
          'En iyi oranlı eşya her zaman doğru seçim değil',
          sira([
            [
              [
                [6, 60],
                [5, 45],
                [5, 45],
              ],
              10,
            ],
            [
              [
                [1, 6],
                [10, 50],
              ],
              10,
            ],
            [
              [
                [3, 9],
                [3, 9],
                [3, 9],
              ],
              6,
            ],
          ]),
        ],
        ['Karışık çantalar', sira(Array.from({ length: 12 }, (_, i) => [uret(5 + i, 77 + i * 31), 10 + i * 4]))],
        ['40 eşya da hemen bitiyor', sira([[uret(40, 4242), 100]])],
      ];
    })(),
    oyun: "Skyrim'de taşıyabileceğin ağırlığın bir sınırı var. Oyuncular mağaradan çıkarken neyi bırakacaklarını hesaplar, bu fonksiyon o hesabı yapıyor.",
  });

  ZOR('oncelik', {
    ad: 'Hızlandırma büyüsü',
    g: `Savaşta iki sorun çıktı. Aynı hızdaki iki kişiden bazen sonra gelen önce oynuyor. Bir de hızlandırma büyüsü sırada bekleyen birinin yerini değiştirmeli.

- Önceliği eşit olanlar **geliş sırasıyla** çıksın.
- [[change_priority(value, priority)]] sırada bekleyen birinin önceliğini değiştirsin. Öncelik küçülebilir de büyüyebilir de.
- Önceliği değişen kişi yeni gelmiş sayılsın. Yeni önceliği başkasıyla eşitse onun arkasında kalsın.
- O kişi sırada yoksa hiçbir şey olmasın.
- [[count_left()]] hep doğru sayıyı versin.

Aynı [[value]] sırada en fazla bir kez bulunur. [[take]] ve [[add]] eskisi kadar hızlı kalsın: 300 kişi girip 300 kişi çıkarken yine 65.000 adımı geçme.`,
    i: [
      'Heap eşit olanların sırasını kendi başına korumaz. Hangisinin önce geldiğini bir yere yazman lazım.',
      'İki kişiyi karşılaştırırken önce önceliğe bak. Eşitse geliş numarası karar versin. Karşılaştırma kodda kaç yerde yapılıyor?',
      'Önceliği küçülen biri heap içinde hangi yöne gider, büyüyen hangi yöne? İki yön için de kodun zaten var.',
    ],
    z: `
extends Node

class Queue:
	var _d := []
	var _arrived := 0

	func count_left() -> int:
		return _d.size()

	func add(value, priority: float) -> void:
		_d.append([priority, _arrived, value])
		_arrived += 1
		_up(_d.size() - 1)

	func take() -> Variant:
		if _d.is_empty():
			return null
		var root = _d[0]
		var last = _d.pop_back()
		if not _d.is_empty():
			_d[0] = last
			_down(0)
		return root[2]

	func change_priority(value, priority: float) -> void:
		for i in _d.size():
			if _d[i][2] == value:
				_d[i] = [priority, _arrived, value]
				_arrived += 1
				_up(i)
				_down(i)
				return

	func _before(a: Array, b: Array) -> bool:
		return a[0] < b[0] or (a[0] == b[0] and a[1] < b[1])

	func _up(i: int) -> void:
		while i > 0:
			var e := (i - 1) / 2
			if not _before(_d[i], _d[e]):
				return
			_change(i, e)
			i = e

	func _down(i: int) -> void:
		while true:
			var best := i
			for c in [2 * i + 1, 2 * i + 2]:
				if c < _d.size() and _before(_d[c], _d[best]):
					best = c
			if best == i:
				return
			_change(i, best)
			i = best

	func _change(a: int, b: int) -> void:
		var t = _d[a]
		_d[a] = _d[b]
		_d[b] = t`,
    t: (() => {
      const K = 'var k = Queue.new()\n',
        H = 'var s = []\nwhile k.count_left() > 0:\n\ts.append(k.take())\nreturn s',
        DORT = K + 'k.add("a", 1.0)\nk.add("b", 2.0)\nk.add("c", 3.0)\nk.add("d", 4.0)\n';
      return [
        D(
          'Eşit öncelikte ilk gelen önce çıkar',
          K + 'for x in ["a", "b", "c", "d", "e", "f"]:\n\tk.add(x, 1.0)\n' + H,
          '["a", "b", "c", "d", "e", "f"]',
        ),
        D(
          'Karışık öncelikte de geliş sırası korunur',
          K + 'for i in 12:\n\tk.add(i, i % 3)\n' + H,
          '[0, 3, 6, 9, 1, 4, 7, 10, 2, 5, 8, 11]',
        ),
        D('Hızlanan öne geçer', DORT + 'k.change_priority("d", 0.5)\n' + H, '["d", "a", "b", "c"]'),
        D('Yavaşlayan arkaya düşer', DORT + 'k.change_priority("a", 3.5)\n' + H, '["b", "c", "a", "d"]'),
        D(
          'Önceliği değişen, eşit olanların arkasında kalır',
          DORT + 'k.change_priority("a", 3.0)\nk.change_priority("d", 2.0)\n' + H,
          '["b", "d", "c", "a"]',
        ),
        D(
          'Aynı önceliği yeniden almak da yeni gelmek sayılır',
          K + 'k.add("a", 1.0)\nk.add("b", 1.0)\nk.change_priority("a", 1.0)\n' + H,
          '["b", "a"]',
        ),
        D(
          'Sırada olmayan bir şeyi değiştirmez',
          DORT +
            'k.take()\nk.change_priority("a", 0.0)\nk.change_priority("z", 0.0)\nreturn [k.count_left(), k.take()]',
          '[3, "b"]',
        ),
        D(
          'Kişi sayısı değişmez',
          DORT +
            'k.change_priority("b", 9.0)\nk.change_priority("b", 0.0)\nreturn [k.count_left(), k.take(), k.count_left()]',
          '[4, "b", 3]',
        ),
        D(
          '60 kişinin yeri değişince de sıra doğru',
          K +
            'for i in 60:\n\tk.add(i, i * 7 % 60)\nfor i in 60:\n\tk.change_priority(i, i * 13 % 60)\nvar before = -1\nfor i in 60:\n\tvar p = k.take() * 13 % 60\n\tif p < before:\n\t\treturn false\n\tbefore = p\nreturn k.count_left() == 0',
          'true',
        ),
      ];
    })(),
    oyun: "Final Fantasy X'te sıradaki hamleler ekranın kenarında listelenir. Birini hızlandırınca adı o listede yukarı çıkar.",
  });

  ZOR('izgara', {
    ad: 'En yakın düşman',
    g: `Kulen her atışta en yakın düşmanı arıyor. Menzil geniş olunca oyun yine yavaşlıyor.

[[Grid]] sınıfına [[nearest(p, reach)]] ekle. [[p]] noktasına **en yakın** düşmanın id'sini versin.

- Sadece uzaklığı en fazla [[reach]] olan düşmanlar sayılsın. Kimse yoksa -1 dönsün.
- İkisi aynı uzaklıktaysa id'si küçük olan seçilsin.
- Yakında biri varken uzaklara bakmasın: 800 düşmanın içinde, [[reach]] 1500 iken bir arama **800 adımı** geçmesin.
- Yakında kimse yoksa uzaktakini yine bulsun.`,
    i: [
      '[[nearby_items(p, r)]] küçük bir [[r]] ile hızlı, büyük bir [[r]] ile yavaş. En küçük hangi [[r]] ile başlayabilirsin?',
      'İlk aramada biri çıkmazsa daha geniş bak. Ne zaman durman gerektiğini de düşün.',
      'Yakındaki karelerden birinde bulduğun ilk düşman en yakını olmayabilir. Yan karede daha yakın biri kalmış olabilir mi?',
    ],
    z: `
extends Node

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

	func nearest(p: Vector2, reach: float) -> int:
		var r := minf(cell_width, reach)
		while true:
			var found := nearby_items(p, r)
			if not found.is_empty():
				return _closest(found, p)
			if r >= reach:
				break
			r = minf(r * 2.0, reach)
		return -1

	func _closest(ids: Array, p: Vector2) -> int:
		var best: int = ids[0]
		for id in ids:
			if positions[id].distance_to(p) < positions[best].distance_to(p):
				best = id
		return best`,
    t: (() => {
      const G = 'var g = Grid.new(50.0)\n',
        SEK = G + 'for i in 800:\n\tg.add(i, Vector2(i % 40, i / 40) * 50.0)\n';
      return [
        D(
          'En yakındaki seçilir',
          G +
            'g.add(1, Vector2(30, 0))\ng.add(2, Vector2(12, 0))\ng.add(3, Vector2(-20, 0))\nreturn g.nearest(Vector2(0, 0), 500.0)',
          '2',
        ),
        D(
          'Yan karedeki daha yakın olabilir',
          G + 'g.add(1, Vector2(2, 2))\ng.add(2, Vector2(55, 48))\nreturn g.nearest(Vector2(48, 48), 500.0)',
          '2',
        ),
        D(
          'Çaprazdaki, düz gidilenden uzak olabilir',
          G + 'g.add(1, Vector2(98, 98))\ng.add(2, Vector2(25, 105))\nreturn g.nearest(Vector2(25, 25), 500.0)',
          '2',
        ),
        D(
          'Uzaktaki tek düşman bulunur',
          G + 'g.add(9, Vector2(-900, 300))\nreturn g.nearest(Vector2(0, 0), 1500.0)',
          '9',
        ),
        D(
          'Menzil sınırı dahil, dışı değil',
          G +
            'g.add(4, Vector2(130, 0))\nreturn [g.nearest(Vector2(0, 0), 130.0), g.nearest(Vector2(0, 0), 129.0), g.nearest(Vector2(125, 0), 3.0)]',
          '[4, -1, -1]',
        ),
        D('Boş bölgede -1', G + 'return g.nearest(Vector2(0, 0), 400.0)', '-1'),
        D(
          'Eşit uzaklıkta küçük id',
          G +
            'g.add(8, Vector2(-30, 0))\ng.add(5, Vector2(30, 0))\ng.add(6, Vector2(0, 30))\nreturn g.nearest(Vector2(0, 0), 500.0)',
          '5',
        ),
        D(
          'Taşınan düşman yeni yerinde aranır',
          G +
            'g.add(1, Vector2(10, 0))\ng.add(2, Vector2(200, 0))\ng.move_to(1, Vector2(600, 0))\nreturn g.nearest(Vector2(0, 0), 1500.0)',
          '2',
        ),
        D(
          'Kalabalıkta herkese bakan aramayla aynı cevap',
          G +
            'for i in 60:\n\tg.add(i, Vector2(i * 137 % 700, i * 91 % 500))\nfor k in 25:\n\tvar p = Vector2(k * 53 % 900, k * 211 % 700)\n\tvar best = 0\n\tfor i in 60:\n\t\tif g.positions[i].distance_to(p) < g.positions[best].distance_to(p) - 0.001:\n\t\t\tbest = i\n\tvar n = g.nearest(p, 2000.0)\n\tif n < 0 or absf(g.positions[n].distance_to(p) - g.positions[best].distance_to(p)) > 0.01:\n\t\treturn [p, n, best]\nreturn true',
          'true',
        ),
        [
          '800 düşmanda geniş menzil 800 adımdan az',
          s => {
            const r = s.steps(SEK + 'return g'),
              q = s.steps(SEK + 'return g.nearest(Vector2(505, 490), 1500.0)'),
              f = q.steps - r.steps;
            return N(q.v) !== 410
              ? 'En yakını 410 numaraydı, ' + q.v + ' geldi.'
              : f < 800 || f + ' adım sürdü. Yakında biri varken uzak karelere de bakıyorsun.';
          },
        ],
      ];
    })(),
    oyun: "Vampire Survivors'ta bazı silahlar kendiliğinden en yakın düşmana ateş eder. Ekranda yüzlerce düşman varken bu soru her atışta yeniden sorulur.",
  });

  /* ================= FİNAL ================= */
  const isi = s => {
    const v = s.has('heat') ? N(s.get('heat')) : NaN;
    if (!Number.isFinite(v)) throw new GD.GDError('heat adında bir sayı lazım.');
    return v;
  };
  /* yeni doğan mermileri sayar: tuslar her karede basılı, bak(yeni, kare) true dönerse durur */
  const atesle = (s, sn, tuslar, bak) => {
    const kare = Math.round(sn * 60);
    let top = 0,
      son = new Set(s.get('bullets'));
    for (let i = 0; i < kare; i++) {
      s.step(typeof tuslar === 'function' ? tuslar(i) : tuslar);
      const m = [...s.get('bullets')],
        y = m.filter(b => !son.has(b)).length;
      son = new Set(m);
      top += y;
      if (bak && bak(y, i, top)) return top;
    }
    return top;
  };
  const kilitle = s => {
    let k = 0;
    atesle(s, 25, ['attack'], () => (k = isi(s) >= 95));
    return k ? '' : 'Tuşu uzun süre basılı tuttum, heat ' + sf(isi(s)) + " oldu. 100'e çıkmalıydı.";
  };
  ZOR('final', {
    ad: 'Isınan silah',
    g: `Kâşif tuşu hiç bırakmadan ateş ediyor, dövüşte düşünecek bir şey kalmıyor. Silah artık ısınsın.

- [[var heat = 0.0]] silahın ısısını tutsun. Çıkan **her mermi 20** eklesin.
- Isı **100 olunca silah kilitlensin**. Kilitliyken hiç mermi çıkmasın.
- Kilitliyken ısı **saniyede 50** azalsın, ateş tuşu basılı olsa da. Isı 0 olunca kilit açılsın, daha önce açılmasın.
- Kilitli değilken ateş tuşu basılı değilse ısı yine saniyede 50 azalsın. Tuş basılıyken azalmasın.
- Isı 0'ın altına inmesin.
- Dash sırasında da soğuma sürsün.
- Para almak silahı hemen soğutsun: [[heat]] 0 olsun, kilit açılsın.

Sahnede sağ üstteki çubuk ısıyı gösterir. Dersin bütün eski kuralları aynen sürsün.`,
    i: [
      'Isıya bakarak kilidi anlayamazsın: 40 derecede silah kilitli de olabilir, açık da. Bunu ayrıca aklında tutman lazım.',
      'Merminin çıktığı satırı ve ateş etme şartını bul. Isı orada artıyor, kilit de o şarta giriyor.',
      'Soğuma satırını nereye koyarsan dash sırasında da çalışır? Mermilerin dash sırasında nasıl ilerlediğine bak.',
    ],
    z: (() => {
      const A = root.LESSONS.find(l => l.id === 'final'),
        k = A.steps[A.steps.length - 1].cozum,
        y = (s, a, b) => {
          if (!s.includes(a)) throw new Error('hard_mode_pro final: parça yok ' + a);
          return s.replace(a, () => b);
        };
      let s = y(
        k,
        'const PATROL_DISTANCE',
        'const HEAT_PER_SHOT = 20.0\nconst MAX_HEAT = 100.0\nconst COOLING = 50.0\nconst PATROL_DISTANCE',
      );
      s = y(
        s,
        'var shot_cooldown_left = 0.0\n',
        'var shot_cooldown_left = 0.0\nvar heat = 0.0\nvar overheated = false\n',
      );
      s = y(s, '\tscore += 10\n', '\tscore += 10\n\theat = 0.0\n\toverheated = false\n');
      s = y(
        s,
        'func update_enemy(',
        'func cool_down(delta):\n\tif overheated or not Input.is_action_pressed("attack"):\n\t\theat = max(heat - COOLING * delta, 0.0)\n\tif heat <= 0:\n\t\toverheated = false\n\nfunc add_heat():\n\theat += HEAT_PER_SHOT\n\tif heat >= MAX_HEAT:\n\t\toverheated = true\n\nfunc update_enemy(',
      );
      s = y(
        s,
        '\tif Input.is_action_pressed("attack") and shot_cooldown_left <= 0 and',
        '\tif Input.is_action_pressed("attack") and not overheated and shot_cooldown_left <= 0 and',
      );
      s = y(s, '\tshoot()\n', '\tcool_down(delta)\n\tshoot()\n');
      return y(
        s,
        '\t\tshot_cooldown_left = SHOOT_COOLDOWN\n',
        '\t\tshot_cooldown_left = SHOOT_COOLDOWN\n\t\tadd_heat()\n',
      );
    })(),
    vis: { olcer: [{ ad: 'heat', etiket: 'ısı', max: 100 }] },
    t: [
      [
        'Her mermi 20 ısı ekler, basılıyken soğumaz',
        T => {
          const s = yerde(T);
          if (isi(s) !== 0) return 'Oyun başında heat ' + sf(isi(s)) + ', 0 olmalıydı.';
          let n = 0;
          n = atesle(s, 8, ['attack'], (y, i, top) => top >= 3);
          const h = isi(s);
          if (n < 3) return 'Tuşu 8 saniye basılı tuttum, ' + n + ' mermi çıktı.';
          return Math.abs(h - 20 * n) < 1.5
            ? true
            : 'Tuşu basılı tutarken ' + n + ' mermi çıktı, heat ' + sf(h) + ' oldu. ' + 20 * n + ' olmalıydı.';
        },
      ],
      [
        '100 olunca silah kilitlenir',
        T => {
          const s = yerde(T),
            e = kilitle(s);
          if (e) return e;
          const n = atesle(s, 1.8, ['attack']);
          return !n ? true : 'Isı 100 oldu ama tuş basılıyken ' + n + ' mermi daha çıktı.';
        },
      ],
      [
        'Kilitliyken tuş basılı olsa da soğur',
        T => {
          const s = yerde(T),
            e = kilitle(s);
          if (e) return e;
          const a = isi(s);
          atesle(s, 1, ['attack']);
          const f = a - isi(s);
          return Math.abs(f - 50) < 3 ? true : 'Kilitli silah 1 saniyede ' + sf(f) + ' soğudu. 50 olmalıydı.';
        },
      ],
      [
        'Isı 0 olunca yeniden ateş eder',
        T => {
          const s = yerde(T),
            e = kilitle(s);
          if (e) return e;
          const n = atesle(s, 3.4, ['attack'], y => y > 0);
          return n ? true : 'Silah soğudu ama tuş basılıyken yeniden ateş etmedi.';
        },
      ],
      [
        'Yarı soğumuş silah hâlâ kilitli',
        T => {
          const s = yerde(T),
            e = kilitle(s);
          if (e) return e;
          s.run(1.3, []);
          const h = isi(s),
            n = atesle(s, 0.4, i => (i % 4 < 2 ? ['attack'] : []));
          return !n ? true : 'Isı ' + sf(h) + "'e indi, 0 olmadan silah ateş etti.";
        },
      ],
      [
        "Tuş bırakılınca soğur, 0'ın altına inmez",
        T => {
          const s = yerde(T),
            n = atesle(s, 4, ['attack'], (y, i, top) => top >= 2),
            a = isi(s);
          s.run(0.4, []);
          const f = a - isi(s);
          if (n < 2) return 'Ateşe bastım, iki mermi çıkmadı.';
          if (Math.abs(f - 20) > 2) return 'Tuşu bıraktım, 0,4 saniyede ' + sf(f) + ' soğudu. 20 olmalıydı.';
          s.run(1.5, []);
          return Math.abs(isi(s)) < 0.01 ? true : 'Uzun süre ateş etmedim, heat ' + sf(isi(s)) + '. 0 olmalıydı.';
        },
      ],
      [
        'Dash sırasında da soğur',
        T => {
          const s = yerde(T, 200),
            e = kilitle(s);
          if (e) return e;
          s.step(['dash']);
          const a = isi(s);
          s.run(4 / 60, []);
          const f = a - isi(s);
          return Math.abs(f - (50 * 4) / 60) < 1
            ? true
            : 'Kilitli silahla dash attım, dash sırasında ısı ' + vir(f) + ' azaldı. Yaklaşık 3,3 olmalıydı.';
        },
      ],
      [
        'Para almak kilidi açar',
        T => {
          const s = yerde(T),
            e = kilitle(s);
          if (e) return e;
          s.call('coin_collected');
          if (Math.abs(isi(s)) > 0.01) return 'Para aldım, heat ' + sf(isi(s)) + ' oldu. 0 olmalıydı.';
          const n = atesle(s, 1.2, ['attack'], y => y > 0);
          return n ? true : 'Para alınca heat 0 oldu ama silah hâlâ ateş etmiyor.';
        },
      ],
    ],
    oyun: "Halo'daki plazma silahları uzun süre ateş edince ısınır ve bir süre çalışmaz. Oyuncu tuşu ne zaman bırakacağını düşünür.",
  });

  /* tabanlar: her karede oyunun geri kalanı kaç ms. Döner: her karede gelen düşman sayısı */
  const kareler = (src, dalga, tabanlar) => {
    const { c } = modul(src);
    return tabanlar.map((b, i) => {
      if (dalga[i]) c('spawn_wave', dalga[i]);
      const r = c('tick', new GD.F(b)),
        n = r === null ? NaN : N(r);
      if (!Number.isInteger(n) || n < 0) throw new GD.GDError('tick(base) o karede gelen düşman sayısını döndürmeli.');
      return n;
    });
  };
  const esle = (src, dalga, tabanlar, bek) => {
    const r = kareler(src, dalga, tabanlar),
      i = r.findIndex((x, k) => x !== bek[k]);
    return i < 0
      ? true
      : i +
          1 +
          '. karede oyunun geri kalanı ' +
          vir(tabanlar[i]) +
          ' ms sürdü. ' +
          r[i] +
          ' düşman geldi, ' +
          bek[i] +
          ' olmalıydı.';
  };
  ZOR('bitir', {
    ad: 'Her kare aynı değil',
    vis: { degisen: true },
    g: `Oyunun geri kalanı her karede 6 ms sürmüyor. Patlama olunca 13 ms'ye çıkıyor, sakin bir karede 4 ms'ye iniyor. Sabit [[PER_FRAME]] birinde takılıyor, öbüründe düşmanları boşuna bekletiyor.

- [[tick(base = 6.0)]] o karede oyunun geri kalanının kaç ms sürdüğünü alsın.
- Her düşman yine 2 ms. O kareye **sığan en çok** düşman gelsin: süre [[BUDGET]] sayısını geçmesin, boş yer de kalmasın. Kimse sığmıyorsa 0 gelsin.
- Düşmanlar sonsuza kadar beklemesin. Bekleyen varken **art arda 10 kare** kimse gelemediyse, sonraki karede sığmasa da **1 düşman** gelsin. Sonra saymaya baştan başlasın.
- Bekleyen kimse yokken geçen kareler bu 10 kareye sayılmasın.
- [[tick]] yine o karede gelen düşman sayısını versin, [[worst]] ve [[hitches]] aynı kalsın.`,
    i: [
      'Karede kalan süreye kaç düşman sığar? Oyunun geri kalanı bütçeden uzun sürerse bu hesap kaç çıkar?',
      'Kaç karedir kimsenin gelemediğini bir sayaçta tut. Bu sayaç ne zaman artar, ne zaman 0 olur?',
      'Bekleyen yokken sayaç artarsa, ağır bir anda gelen yeni dalgaya ne olur?',
    ],
    z: `
extends Node

const BUDGET = 16.7
const ENEMY_COST = 2.0
const MAX_WAIT = 10

var waiting = 0
var empty_frames = 0

func worst(frames):
	var longest = 0.0
	for ms in frames:
		longest = max(longest, ms)
	return longest

func hitches(frames):
	var count = 0
	for ms in frames:
		if ms > BUDGET:
			count += 1
	return count

func spawn_wave(count):
	waiting += count

func tick(base = 6.0):
	if waiting == 0:
		empty_frames = 0
		return 0
	var room = max(int((BUDGET - base) / ENEMY_COST), 0)
	if room == 0 and empty_frames >= MAX_WAIT:
		room = 1
	var born = min(waiting, room)
	waiting -= born
	empty_frames = 0 if born > 0 else empty_frames + 1
	return born`,
    t: (() => {
      const R = (n, v) => Array(n).fill(v);
      return [
        ['Kareye sığan en çok düşman gelir', T => esle(T.src, { 0: 40 }, [4, 6, 9, 13, 14.5, 5], [6, 5, 3, 1, 1, 5])],
        [
          'Bütçe dolmuşsa kimse gelmez',
          T => esle(T.src, { 0: 12 }, [15, 16.5, 25, 60, 4, 4, 4], [0, 0, 0, 0, 6, 6, 0]),
        ],
        [
          'Sayı verilmezse base 6 sayılır',
          T => {
            const { c } = modul(T.src);
            c('spawn_wave', 8);
            const a = N(c('tick')),
              b = N(c('tick'));
            return a === 5 && b === 3
              ? true
              : '8 düşmanı tick() ile getirdim, ' + a + ' ve ' + b + ' geldi. 5 ve 3 olmalıydı.';
          },
        ],
        [
          '10 boş kareden sonra 1 düşman gelir',
          T =>
            esle(
              T.src,
              { 0: 3 },
              R(35, 20),
              Array.from({ length: 35 }, (_, i) => (i % 11 === 10 ? 1 : 0)),
            ),
        ],
        [
          'Araya bir düşman girince sayma baştan başlar',
          T => esle(T.src, { 0: 9 }, [...R(6, 20), 14, ...R(12, 20)], [...R(6, 0), 1, ...R(10, 0), 1, 0]),
        ],
        [
          'Bekleyen yokken geçen kareler sayılmaz',
          T =>
            esle(
              T.src,
              { 15: 2 },
              R(30, 20),
              Array.from({ length: 30 }, (_, i) => (i === 25 ? 1 : 0)),
            ),
        ],
        [
          'Biten bekleyiş yeni dalgaya geçmez',
          T => esle(T.src, { 0: 1, 12: 1 }, [...R(8, 20), 4, ...R(16, 20)], [...R(8, 0), 1, ...R(13, 0), 1, 0, 0]),
        ],
      ];
    })(),
    oyun: 'Büyük oyunlar bölüm yüklemeyi de böyle böler: her karede kalan süre kadar iş yapılır, gerisi sonraki kareye kalır.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
