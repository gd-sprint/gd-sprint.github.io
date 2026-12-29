/* projects.js — bilgisayarda, gerçek Godot'ta yapılacak projeler. Sahneler tarif olarak durur: uygulama ağacı ondan çizer,
   test_projects.js gerçek .tscn üretip oynatır. Tarif: [ad, tür | 'x.tscn', {özellik, script:'dosya.gd', grup, tek, not}, [çocuklar]] */
(function (root) {
  'use strict';
  const R = (s, ...v) =>
    String.raw(s, ...v)
      .replace(/^\n+/, '')
      .replace(/\s+$/, '\n');
  const { kare, sekil, daire, gok, yazi, bolum, tasZemin } = root.CIZIM;
  /* Platform oyununun örnek bölümü. zemin: [genişlik, üst satır], üst satır 0 ise boşluk. Satır 15'te biter, bir tile 18 piksel. */
  const ZEMIN = [
    [16, 11],
    [6, 9],
    [3, 0],
    [18, 11],
    [5, 9],
    [14, 0],
    [10, 10],
    [2, 8],
    [10, 10],
    [4, 0],
    [6, 11],
    [4, 9],
    [15, 0],
    [6, 8],
    [4, 0],
    [12, 10],
    [5, 8],
    [5, 0],
    [15, 11],
  ];
  const ASILI = [
    [33, 37, 8],
    [50, 52, 9],
    [56, 58, 8],
    [100, 103, 7],
    [106, 109, 6],
    [131, 133, 7],
  ]; /* havada duran platformlar: ilk sütun, son sütun, satır */
  const SUS = [
    [6, 'a'],
    [13, 'c'],
    [27, 'b'],
    [40, 'a'],
    [45, 'c'],
    [63, 'm'],
    [81, 'a'],
    [90, 'c'],
    [95, 'm'],
    [115, 'b'],
    [125, 'c'],
    [137, 'a'],
    [147, 'c'],
    [150, 'b'],
    [156, 'a'],
  ];
  const HARITA = (() => {
    const ust = ZEMIN.flatMap(([n, y]) => Array(n).fill(y)),
      en = ust.length;
    return Array.from({ length: 15 }, (_, y) =>
      ust
        .map((u, x) =>
          x === 0 || x === en - 1 || (u && y >= u) || ASILI.some(([a, b, s]) => y === s && x >= a && x <= b)
            ? '#'
            : (u && y === u - 1 && (SUS.find(s => s[0] === x) || [])[1]) || ' ',
        )
        .join(''),
    );
  })();
  const PARA = [
    [10, 10],
    [19, 8],
    [35, 7],
    [57, 7],
    [72.5, 6],
    [107.5, 5],
    [132, 6],
    [142, 3.4],
  ]; /* sütun, satır */
  const DUSMAN = [
    [38, 11],
    [68, 10],
    [79, 10],
    [130, 10],
  ]; /* sütun, bastığı satır */

  const HEALTH = R`
class_name HealthComponent
extends Node
## Hit points for any scene. Knows nothing about its owner.

signal health_changed(current: int, maximum: int)
signal died

@export var max_health: int = 3

var health: int


func _ready() -> void:
	health = max_health


func take_damage(amount: int) -> void:
	if health <= 0:
		return
	health = maxi(health - amount, 0)
	health_changed.emit(health, max_health)
	if health == 0:
		died.emit()
`;

  /* Arena nişancı: duvarlı ve dört kapılı zemin, panel kutuları, seslerin dosya adları */
  const arenaZemin = () => {
    const n = [];
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 20; x++) {
        const kenar = x === 0 || x === 19 || y === 0 || y === 11,
          kapi = ((y === 0 || y === 11) && (x === 9 || x === 10)) || ((x === 0 || x === 19) && (y === 5 || y === 6));
        n.push([x, y, kapi ? 0 : kenar ? 40 : (x * 7 + y * 5) % 11 ? 48 : 49]);
      }
    return [
      'Floor',
      'TileMapLayer',
      {
        position: [0, -12],
        scale: [2, 2],
        tile_set: { dosya: 'dungeon_tiles.tres' },
        tile_map_data: { hucre: n, sutun: 12 },
        not: 'TileSet: dungeon_packed.png, 16×16 tile. Konum (0, -12), Scale (2, 2)',
      },
    ];
  };
  const kutu = (renk, kose) => ({
    yeni: 'StyleBoxFlat',
    bg_color: { ham: renk },
    content_margin_left: 14,
    content_margin_top: 8,
    content_margin_right: 14,
    content_margin_bottom: 8,
    ...Object.fromEntries(
      ['top_left', 'top_right', 'bottom_right', 'bottom_left'].map(k => ['corner_radius_' + k, kose]),
    ),
  });
  const SESI = {
    Shoot: 'shoot.wav',
    Hit: 'hit.wav',
    Defeat: 'stomp.wav',
    Hurt: 'hurt.wav',
    Heart: 'coin.wav',
    Wave: 'wave.wav',
    Lose: 'death.wav',
  };

  const ZSES = {
    Hit: 'hit.wav',
    Hurt: 'hurt.wav',
    Defeat: 'stomp.wav',
    Item: 'coin.wav',
    Fire: 'fire.wav',
    Stairs: 'wave.wav',
    Lose: 'death.wav',
    Win: 'win.wav',
  }; /* zindanın sesleri */

  /* koloninin düğme ve panel renkleri */
  const TEMA = {
    yeni: 'Theme',
    'Button/colors/font_color': { ham: 'Color(0.2, 0.13, 0.1, 1)' },
    'Button/colors/font_hover_color': { ham: 'Color(0.2, 0.13, 0.1, 1)' },
    'Button/colors/font_pressed_color': { ham: 'Color(0.2, 0.13, 0.1, 1)' },
    'Button/colors/font_focus_color': { ham: 'Color(0.2, 0.13, 0.1, 1)' },
    'Button/colors/font_disabled_color': { ham: 'Color(0.82, 0.84, 0.9, 0.75)' },
    'Button/font_sizes/font_size': 18,
    'Button/styles/normal': kutu('Color(1, 0.78, 0.36, 1)', 10),
    'Button/styles/hover': kutu('Color(1, 0.87, 0.55, 1)', 10),
    'Button/styles/pressed': kutu('Color(0.86, 0.6, 0.24, 1)', 10),
    'Button/styles/disabled': kutu('Color(0.25, 0.28, 0.38, 0.85)', 10),
    'Button/styles/focus': { yeni: 'StyleBoxEmpty' },
    'PanelContainer/styles/panel': kutu('Color(0.13, 0.15, 0.24, 0.88)', 12),
  };

  root.PROJELER = [
    {
      id: 'platform',
      ad: 'Platform oyunu',
      renk: '#0d8a94',
      bolum: 'd',
      ozet: 'Koşan, zıplayan, düşmanın üstüne basan bir karakter ve bitirilebilen bir bölüm.',
      ogren: [
        'CharacterBody2D ve move_and_slide',
        'Sahneleri küçük parçalara bölmek',
        "Collision layer'ları",
        'TileMapLayer ile bölüm çizmek',
        'AudioStreamPlayer ile ses çalmak',
      ],
      tus: [
        ['move_left', 'A, Sol ok'],
        ['move_right', 'D, Sağ ok'],
        ['jump', 'Boşluk'],
      ],
      sahne: {
        'player.tscn': [
          'Player',
          'CharacterBody2D',
          { script: 'player.gd', collision_layer: 2, not: 'Katman 2, maske 1' },
          [
            ['Body', 'Sprite2D', kare('c', 0, { position: [0, -2] }, 'konum (0, -2)')],
            ['Shape', 'CollisionShape2D', sekil(14, 20)],
            [
              'Camera',
              'Camera2D',
              {
                process_callback: 0,
                zoom: [3, 3],
                limit_left: 0,
                limit_right: 2880,
                limit_bottom: 270,
                position_smoothing_enabled: true,
                not: 'Zoom (3, 3), Limit Left 0, Limit Right 2880, Limit Bottom 270, Position Smoothing açık',
              },
            ],
            ['JumpSound', 'AudioStreamPlayer', { stream: { dosya: 'jump.wav' }, not: 'Stream: jump.wav' }],
          ],
        ],
        'coin.tscn': [
          'Coin',
          'Area2D',
          { script: 'coin.gd', grup: ['coin'], collision_mask: 2, not: 'Maske 2' },
          [
            ['Body', 'Sprite2D', kare('t', 151)],
            ['Shape', 'CollisionShape2D', daire(8)],
          ],
        ],
        'enemy.tscn': [
          'Enemy',
          'CharacterBody2D',
          { script: 'enemy.gd', collision_layer: 4, not: 'Katman 3, maske 1' },
          [
            ['Body', 'Sprite2D', kare('d', 108)],
            ['Shape', 'CollisionShape2D', sekil(14, 12)],
            [
              'EdgeCheck',
              'RayCast2D',
              { position: [9, 0], target_position: [0, 18], not: 'Konum (9, 0), hedef (0, 18)' },
            ],
            ['Hitbox', 'Area2D', { collision_mask: 2, not: 'Maske 2' }, [['Shape', 'CollisionShape2D', sekil(18, 20)]]],
          ],
        ],
        'level.tscn': [
          'Level',
          'Node2D',
          { script: 'level.gd' },
          [
            gok(),
            bolum('Ground', HARITA),
            [
              'Coins',
              'Node2D',
              {},
              PARA.map(([x, y], i) => ['Coin' + (i + 1), 'coin.tscn', { position: [x * 18 + 9, y * 18 + 5] }]),
            ],
            [
              'Enemies',
              'Node2D',
              {},
              DUSMAN.map(([x, y], i) => ['Enemy' + (i + 1), 'enemy.tscn', { position: [x * 18, y * 18 - 13] }]),
            ],
            [
              'Goal',
              'Area2D',
              { position: [2754, 180], collision_mask: 2, not: 'Maske 2' },
              [
                ['DoorTop', 'Sprite2D', kare('t', 130, { position: [0, -9] }, 'konum (0, -9)')],
                ['DoorBottom', 'Sprite2D', kare('t', 150, { position: [0, 9] }, 'konum (0, 9)')],
                ['Shape', 'CollisionShape2D', sekil(18, 36)],
              ],
            ],
            ['Player', 'player.tscn', { position: [60, 170] }],
            [
              'HUD',
              'CanvasLayer',
              {},
              [
                ['CoinLabel', 'Label', yazi({ position: [16, 12] })],
                ['MessageLabel', 'Label', yazi({ position: [16, 46] })],
              ],
            ],
            ...['Coin', 'Stomp', 'Death', 'Win'].map(a => [
              a + 'Sound',
              'AudioStreamPlayer',
              { stream: { dosya: a.toLowerCase() + '.wav' }, not: 'Stream: ' + a.toLowerCase() + '.wav' },
            ]),
          ],
        ],
      },
      adim: [
        {
          ad: 'Projeyi kur',
          m: "Yeni proje aç (Uyumluluk çizicisi yeterli). Proje Ayarları → Girdi Haritası'na üç aksiyonu ekle. Aynı pencerede Fizik → Ortak (Physics → Common) altında **Fizik Ara Değerleme**'yi (Physics Interpolation) aç. Fizik saniyede 60 kez hesaplanıyor. Ekranın daha hızlıysa ve bu ayar kapalıysa karakter takıla takıla yürüyor gibi görünür. Klasörü baştan düzenle: [[scenes/]], [[scripts/]], [[assets/]], [[resources/]]. Başlangıç dosyası da bu düzende geliyor. Sonra [[git init]] yap ve ilk kaydını at. [[.gitignore]] dosyasını proje açarken Godot kendisi oluşturabilir.",
          k: ['Boş bir sahne F5 ile açılıyor', 'Üç aksiyon girdi haritasında', 'İlk git kaydı atıldı'],
        },
        {
          ad: 'Hareket eden oyuncu',
          m: 'Yerçekimi, hızlanma ve zıplamayı yaz. Derslerdeki **kojot süresi** (coyote time) ve **zıplama tamponu** burada gerçek fizikle çalışacak. Önce kendin dene, takılınca örneğe bak.',
          k: [
            'Platformdan düştükten hemen sonra bile zıplanabiliyor',
            'Yere değmeden az önce basılan zıplama boşa gitmiyor',
            'Tuşu erken bırakınca kısa zıplıyor',
            "Ayarların hepsi @export, oyun açıkken Inspector'dan değiştirdin",
          ],
          kod: ['player.gd'],
        },
        {
          ad: 'Altın ve düşman',
          m: '[[coin.tscn]] ve [[enemy.tscn]] ayrı birer sahne olsun, ikisi de tek başına (F6) açılabilsin. Düşman, önünde zemin yoksa ya da duvara çarparsa döner. Düşmanın üstüne düşersen o ölür, yandan değersen sen ölürsün.',
          k: [
            'Düşman platformun kenarından düşmüyor',
            'Üstüne basınca ölüyor ve oyuncu sekiyor',
            'coin ve enemy, bölümün varlığından habersiz',
          ],
          kod: ['coin.gd', 'enemy.gd'],
        },
        {
          ad: 'Bölümü bağla',
          m: "Altınları saymak, yazıları güncellemek ve ölünce bölümü yeniden başlatmak bölüm script'inin işi. Çocuklar sadece signal verir. F5 bu bölümü açsın diye FileSystem'de [[level.tscn]] üstüne sağ tıkla → Ana Sahne olarak ayarla (Set as Main Scene).",
          k: [
            'Altın sayacı doğru',
            'Ölünce bölüm baştan başlıyor',
            'Bitiş kapısı tüm altınlar toplanınca çalışıyor',
            'Konsolda hiç kırmızı satır yok',
          ],
          kod: ['level.gd'],
        },
        {
          ad: 'Kendi bölümünü çiz',
          m: "Örnek bölümü bir kere baştan sona oyna. İlk para düz yolda, sonuncusu en geniş boşluğun üstünde. Düşmanlar da hep iki basamağın ya da iki boşluğun arasında, kapıya kadar yürüyemiyorlar. Şimdi [[Ground]]'u seç, alttaki TileMap panelinden kendi bölümünü boya. Tile seti ve çarpışma şekilleri başlangıç dosyasında hazır. Bölümünün sağ ucu kaç pikseldeyse [[Player]] içindeki kameranın Limit Right değerini de o yap. Karakter için AnimatedSprite2D kullan ve animasyonu hıza göre seç.",
          k: [
            'En az 3 ekran genişliğinde bölüm',
            'idle, run, jump animasyonları',
            'Hiçbir düşman kapıya ya da başlangıç noktasına kadar gelemiyor',
            'Bölümü başka biri açıklamasız bitirebildi',
          ],
        },
        {
          ad: 'Sesleri ekle',
          m: 'Beş kısa ses [[assets/sounds]] klasöründe hazır, istersen kendi seslerinle değiştir. [[Player]] içine [[JumpSound]] adında bir AudioStreamPlayer koy, Stream alanına [[jump.wav]] sürükle. Öbür dört ses [[Level]] içinde dursun: [[CoinSound]], [[StompSound]], [[DeathSound]], [[WinSound]].\n\nPara sesi neden paranın içinde değil? Para toplanınca [[queue_free()]] ile siliniyor, içindeki ses de onunla birlikte susardı. Düşman için de aynısı geçerli. İkisi de sadece signal veriyor, sesi bölüm çalıyor. Zıplama sesini zıplama tuşunun değil, [[velocity.y]] satırının yanına yaz.',
          k: [
            'Havada tuşa basınca zıplama sesi çıkmıyor',
            'Para ve düşman silinse de sesleri yarıda kesilmiyor',
            'Ölünce ve kapıya varınca ayrı birer ses var',
          ],
          kod: ['player.gd', 'enemy.gd', 'level.gd'],
        },
      ],
      kod: {
        'player.gd': R`
class_name Player
extends CharacterBody2D

signal died

@export var speed: float = 180.0
@export var acceleration: float = 1400.0
@export var gravity: float = 1100.0
@export var jump_velocity: float = -400.0
@export var coyote_time: float = 0.1
@export var jump_buffer_time: float = 0.12
@export var fall_limit: float = 340.0

var _coyote_left: float = 0.0
var _buffer_left: float = 0.0
var _is_dead: bool = false


func _physics_process(delta: float) -> void:
	if _is_dead:
		return
	_update_timers(delta)
	_apply_gravity(delta)
	_run(delta)
	_try_jump()
	move_and_slide()
	if global_position.y > fall_limit:
		die()


func die() -> void:
	if _is_dead:
		return
	_is_dead = true
	died.emit()


func bounce() -> void:
	velocity.y = jump_velocity * 0.7


func _update_timers(delta: float) -> void:
	_coyote_left = coyote_time if is_on_floor() else _coyote_left - delta
	_buffer_left = jump_buffer_time if Input.is_action_just_pressed("jump") else _buffer_left - delta


func _apply_gravity(delta: float) -> void:
	if not is_on_floor():
		velocity.y += gravity * delta


func _run(delta: float) -> void:
	var direction := Input.get_axis("move_left", "move_right")
	velocity.x = move_toward(velocity.x, direction * speed, acceleration * delta)
	# The drawing looks left, so flip it when we go right.
	if direction != 0.0:
		$Body.flip_h = direction > 0.0


func _try_jump() -> void:
	if _buffer_left > 0.0 and _coyote_left > 0.0:
		velocity.y = jump_velocity
		$JumpSound.play()
		_buffer_left = 0.0
		_coyote_left = 0.0
	elif Input.is_action_just_released("jump") and velocity.y < 0.0:
		velocity.y *= 0.5
`,
        'coin.gd': R`
class_name Coin
extends Area2D

signal collected


func _ready() -> void:
	body_entered.connect(_on_body_entered)


func _on_body_entered(body: Node2D) -> void:
	if body is Player:
		collected.emit()
		queue_free()
`,
        'enemy.gd': R`
class_name Enemy
extends CharacterBody2D

signal stomped

@export var speed: float = 50.0
@export var gravity: float = 1100.0

var _direction: float = 1.0

@onready var _edge_check: RayCast2D = $EdgeCheck


func _ready() -> void:
	$Hitbox.body_entered.connect(_on_hitbox_body_entered)


func _physics_process(delta: float) -> void:
	velocity.y += gravity * delta
	if is_on_floor() and (is_on_wall() or not _edge_check.is_colliding()):
		_turn_around()
	velocity.x = _direction * speed
	move_and_slide()


func _turn_around() -> void:
	_direction *= -1.0
	$Body.flip_h = _direction < 0.0
	_edge_check.position.x = absf(_edge_check.position.x) * _direction
	_edge_check.force_raycast_update()


func _on_hitbox_body_entered(body: Node2D) -> void:
	var player := body as Player
	if player == null:
		return
	var is_stomp := player.velocity.y > 0.0 and player.global_position.y < global_position.y - 6.0
	if is_stomp:
		player.bounce()
		stomped.emit()
		queue_free()
	else:
		player.die()
`,
        'level.gd': R`
extends Node2D

var _collected: int = 0
var _total: int = 0


func _ready() -> void:
	for coin: Coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)
		_total += 1
	for enemy: Enemy in $Enemies.get_children():
		enemy.stomped.connect($StompSound.play)
	$Player.died.connect(_on_player_died)
	$Goal.body_entered.connect(_on_goal_body_entered)
	_update_label()


func _on_coin_collected() -> void:
	_collected += 1
	$CoinSound.play()
	_update_label()


func _on_player_died() -> void:
	%MessageLabel.text = "Tekrar dene!"
	$DeathSound.play()
	await get_tree().create_timer(0.8).timeout
	get_tree().reload_current_scene()


func _on_goal_body_entered(body: Node2D) -> void:
	if body is not Player:
		return
	if _collected == _total:
		%MessageLabel.text = "Bölüm bitti!"
		$WinSound.play()
		body.set_deferred("process_mode", Node.PROCESS_MODE_DISABLED)
	else:
		%MessageLabel.text = "Önce bütün altınları topla"


func _update_label() -> void:
	%CoinLabel.text = "%d / %d" % [_collected, _total]
`,
      },
      ek: [
        'Hareketli platform (AnimatableBody2D + Tween)',
        'Kontrol noktası: ölünce oradan başla',
        'Üç bölüm ve bölüm seçme ekranı (Autoload)',
        'Mekanikler bölümündeki çift zıplama ya da dash',
      ],
    },

    {
      id: 'arena',
      ad: 'Arena nişancı',
      renk: '#d6456b',
      bolum: 'g',
      ozet: 'Yukarıdan bakış, fare ile nişan, dört kapıdan gelen dalgalar. Her dalgadan sonra bir yükseltme seçiyorsun, rekorun kaydediliyor.',
      ogren: [
        "Component'le tasarım (HealthComponent)",
        'Resource ile düşman türleri ve yükseltmeler',
        "Signal'lerle gevşek bağ",
        'Game feel, ses ve kayıt',
        'Oyunu durdurup seçim yaptırmak',
      ],
      tus: [
        ['move_left', 'A'],
        ['move_right', 'D'],
        ['move_up', 'W'],
        ['move_down', 'S'],
        ['shoot', 'Sol fare tuşu'],
      ],
      sahne: {
        'player.tscn': [
          'Player',
          'CharacterBody2D',
          { script: 'player.gd', collision_layer: 2, motion_mode: 1, not: 'Katman 2, maske 1, Motion Mode: Floating' },
          [
            [
              'Body',
              'Sprite2D',
              kare('c', 0, { scale: [1.5, 1.5], position: [0, -3] }, 'Scale (1.5, 1.5), konum (0, -3)'),
            ],
            ['Shape', 'CollisionShape2D', daire(12)],
            [
              'Aim',
              'Node2D',
              { not: 'Fareye dönen kol' },
              [
                [
                  'Blade',
                  'Sprite2D',
                  kare('d', 103, { position: [18, 0], rotation: Math.PI / 2 }, 'konum (18, 0), Rotation 90'),
                ],
                ['Muzzle', 'Marker2D', { position: [22, 0], not: 'Konum (22, 0)' }],
              ],
            ],
            [
              'HealthComponent',
              'Node',
              {
                script: 'health_component.gd',
                max_health: 5,
                grace_time: 0.6,
                not: 'max_health = 5, grace_time = 0.6',
              },
            ],
          ],
        ],
        'bullet.tscn': [
          'Bullet',
          'Area2D',
          { script: 'bullet.gd', collision_mask: 5, not: 'Maske 1 ve 3' },
          [
            ['Body', 'Sprite2D', kare('d', 103, { rotation: Math.PI / 2 }, 'Rotation 90, bıçağın ucu sağa baksın')],
            ['Shape', 'CollisionShape2D', daire(4)],
          ],
        ],
        'magic_bullet.tscn': [
          'MagicBullet',
          'Area2D',
          {
            script: 'bullet.gd',
            collision_mask: 3,
            speed: 170,
            lifetime: 3.5,
            not: 'Maske 1 ve 2, speed = 170, lifetime = 3.5',
          },
          [
            ['Body', 'Sprite2D', kare('d', 115, {}, 'kırmızı şişe')],
            ['Shape', 'CollisionShape2D', daire(5)],
          ],
        ],
        'enemy.tscn': [
          'Enemy',
          'CharacterBody2D',
          {
            script: 'enemy.gd',
            grup: ['enemy'],
            collision_layer: 4,
            collision_mask: 7,
            motion_mode: 1,
            not: 'Katman 3, maske 1, 2 ve 3, Motion Mode: Floating',
          },
          [
            ['Body', 'Sprite2D', kare('d', 110, { scale: [1.5, 1.5] }, 'Scale (1.5, 1.5)')],
            ['Shape', 'CollisionShape2D', daire(12)],
            ['HealthComponent', 'Node', { script: 'health_component.gd' }],
          ],
        ],
        'barrel.tscn': [
          'Barrel',
          'StaticBody2D',
          { script: 'barrel.gd', not: 'Katman 1' },
          [
            ['Body', 'Sprite2D', kare('d', 82, { scale: [2, 2] }, 'Scale (2, 2)')],
            ['Shape', 'CollisionShape2D', daire(14)],
            ['HealthComponent', 'Node', { script: 'health_component.gd', max_health: 4, not: 'max_health = 4' }],
          ],
        ],
        'heart.tscn': [
          'Heart',
          'Area2D',
          { script: 'heart.gd', collision_mask: 2, not: 'Maske 2' },
          [
            ['Body', 'Sprite2D', kare('t', 44, { scale: [1.3, 1.3] }, 'Scale (1.3, 1.3)')],
            ['Shape', 'CollisionShape2D', daire(12)],
          ],
        ],
        'burst.tscn': [
          'Burst',
          'CPUParticles2D',
          {
            script: 'burst.gd',
            emitting: false,
            one_shot: true,
            amount: 12,
            lifetime: 0.35,
            explosiveness: 1,
            spread: 180,
            gravity: [0, 0],
            initial_velocity_min: 60,
            initial_velocity_max: 160,
            scale_amount_min: 2,
            scale_amount_max: 5,
            not: 'Emitting kapalı, One Shot, Amount 12, Lifetime 0.35, Explosiveness 1, Spread 180, Gravity (0, 0), hız 60-160, Scale 2-5',
          },
        ],
        'upgrade_panel.tscn': [
          'UpgradePanel',
          'PanelContainer',
          {
            script: 'upgrade_panel.gd',
            visible: false,
            process_mode: 3,
            offset_left: 120,
            offset_top: 92,
            offset_right: 520,
            offset_bottom: 268,
            'theme_override_styles/panel': kutu('Color(0.13, 0.15, 0.24, 0.96)', 14),
            upgrades: { kaynaklar: ['fast_hands.tres', 'extra_blade.tres', 'quick_feet.tres', 'strong_heart.tres'] },
            not: 'Process Mode: Always, StyleBoxFlat, dört yükseltme listede',
          },
          [
            [
              'Rows',
              'VBoxContainer',
              { 'theme_override_constants/separation': 8 },
              [
                ['Title', 'Label', { ...yazi({ text: 'Birini seç', horizontal_alignment: 1 }, ''), tek: false }],
                ...[1, 2, 3].map(i => [
                  'Choice' + i,
                  'Button',
                  {
                    custom_minimum_size: [0, 36],
                    focus_mode: 0,
                    'theme_override_font_sizes/font_size': 16,
                    'theme_override_colors/font_color': { ham: 'Color(0.16, 0.13, 0.1, 1)' },
                    'theme_override_colors/font_hover_color': { ham: 'Color(0.16, 0.13, 0.1, 1)' },
                    'theme_override_styles/normal': kutu('Color(0.98, 0.78, 0.3, 1)', 8),
                    'theme_override_styles/hover': kutu('Color(1, 0.88, 0.5, 1)', 8),
                    'theme_override_styles/pressed': kutu('Color(0.86, 0.62, 0.2, 1)', 8),
                    'theme_override_styles/disabled': kutu('Color(0.55, 0.52, 0.5, 1)', 8),
                    not: 'StyleBoxFlat: normal, hover, pressed, disabled',
                  },
                ]),
              ],
            ],
          ],
        ],
        'arena.tscn': [
          'Arena',
          'Node2D',
          { script: 'arena.gd' },
          [
            arenaZemin(),
            [
              'Walls',
              'StaticBody2D',
              { not: 'Dört duvar, iki taş' },
              [
                ['Top', [320, 4], [640, 32]],
                ['Bottom', [320, 356], [640, 32]],
                ['Left', [12, 180], [40, 360]],
                ['Right', [628, 180], [40, 360]],
              ]
                .map(([a, p, b]) => [a, 'CollisionShape2D', { position: p, ...sekil(...b) }])
                .concat(
                  [
                    ['Stone1', [226, 142]],
                    ['Stone2', [414, 218]],
                  ].flatMap(([a, p]) => [
                    [a + 'Body', 'Sprite2D', kare('d', 65, { position: p, scale: [2, 2] }, 'Scale (2, 2)')],
                    [a, 'CollisionShape2D', { position: p, ...daire(15) }],
                  ]),
                ),
            ],
            [
              'Barrels',
              'Node2D',
              {},
              [
                [136, 100],
                [504, 100],
                [136, 260],
                [504, 260],
              ].map((p, i) => ['Barrel' + (i + 1), 'barrel.tscn', { position: p }]),
            ],
            ['Hearts', 'Node2D'],
            ['Bullets', 'Node2D'],
            ['Enemies', 'Node2D'],
            ['Player', 'player.tscn', { position: [320, 180] }],
            [
              'Spawner',
              'Node',
              {
                script: 'wave_spawner.gd',
                not: "enemy_scene ve kinds dizisini Inspector'dan doldur",
                enemy_scene: { sahne: 'enemy.tscn' },
                kinds: { kaynaklar: ['crab.tres', 'brute.tres', 'mage.tres'] },
              },
              [
                ['GateTop', [320, 40]],
                ['GateRight', [588, 180]],
                ['GateBottom', [320, 320]],
                ['GateLeft', [52, 180]],
              ].map(([a, p]) => [a, 'Marker2D', { position: p }]),
            ],
            ['Camera', 'Camera2D', { process_callback: 0, script: 'shake_camera.gd', position: [320, 180] }],
            [
              'HUD',
              'CanvasLayer',
              {},
              [
                ['ScoreLabel', 'Label', yazi({ position: [10, 4] })],
                [
                  'HealthLabel',
                  'Label',
                  yazi({
                    offset_left: 430,
                    offset_top: 4,
                    offset_right: 630,
                    offset_bottom: 36,
                    horizontal_alignment: 2,
                  }),
                ],
                [
                  'MessageLabel',
                  'Label',
                  yazi({ offset_top: 52, offset_right: 640, offset_bottom: 116, horizontal_alignment: 1 }),
                ],
                ['UpgradePanel', 'upgrade_panel.tscn', { tek: true, not: 'Benzersiz ad' }],
                [
                  'Crosshair',
                  'Sprite2D',
                  kare(
                    'd',
                    60,
                    { script: 'crosshair.gd', process_mode: 3, physics_interpolation_mode: 2, scale: [1.5, 1.5] },
                    'Process Mode: Always, Physics Interpolation: Off',
                  ),
                ],
              ],
            ],
            [
              'Sounds',
              'Node',
              {},
              [
                ['Shoot', -14],
                ['Hit', -8],
                ['Defeat', -4],
                ['Hurt', 0],
                ['Heart', -2],
                ['Wave', -4],
                ['Lose', 0],
              ].map(([a, db]) => [
                a,
                'AudioStreamPlayer',
                {
                  stream: { dosya: SESI[a] },
                  volume_db: db,
                  max_polyphony: 3,
                  not: `Stream: ${SESI[a]}, Volume dB ${db}, Max Polyphony 3`,
                },
              ]),
            ],
          ],
        ],
      },
      kaynak: {
        'crab.tres': ['enemy_kind.gd', { health: 2, speed: 75.0, score: 10, frame: 110, knockback: 150.0 }],
        'brute.tres': ['enemy_kind.gd', { health: 7, speed: 42.0, score: 40, frame: 121, knockback: 40.0 }],
        'mage.tres': [
          'enemy_kind.gd',
          { health: 3, speed: 55.0, score: 30, frame: 84, knockback: 120.0, shoot_range: 210.0 },
        ],
        'fast_hands.tres': [
          'upgrade.gd',
          { title: 'Seri el: daha hızlı at', property: 'fire_interval', amount: -0.03, limit: 3 },
        ],
        'extra_blade.tres': [
          'upgrade.gd',
          { title: 'Fazladan bıçak: yana bir tane daha', property: 'bullet_count', amount: 1.0, limit: 2 },
        ],
        'quick_feet.tres': [
          'upgrade.gd',
          { title: 'Çevik ayak: daha hızlı koş', property: 'speed', amount: 20.0, limit: 3 },
        ],
        'strong_heart.tres': [
          'upgrade.gd',
          { title: 'Sağlam kalp: can sınırın bir artar', property: 'max_health', amount: 1.0, limit: 4 },
        ],
      },
      adim: [
        {
          ad: 'Koş ve ateş et',
          m: "Önce pencereyi ayarla: Proje Ayarları → Görüntüle → Pencere (Display → Window), boyut 640×360, Stretch Mode [[canvas_items]]. Fizik → Ortak (Physics → Common) altında **Fizik Ara Değerleme**'yi (Physics Interpolation) de aç, yoksa hareket hızlı ekranlarda takılıyor gibi görünür. F5 arenayı açsın diye FileSystem'de [[arena.tscn]] üstüne sağ tıkla → Ana Sahne olarak ayarla (Set as Main Scene). Oyuncu sekiz yönde yürüsün ([[Input.get_vector]]), [[Aim]] fareye dönsün ([[look_at]]), karakterin kendisi dik kalsın, cooldown'la ateş etsin. Mermiyi **kendisi eklemesin**, signal'le yukarı versin. Yoksa mermiler oyuncuyla birlikte sürüklenir.\n\nMermiyi sahneye arena ekliyor. [[arena.gd]]'yi [[Arena]] node'una bağla, şimdilik içinde bu kadarı yeter:\n\n~~~\nextends Node2D\n\n\nfunc _ready() -> void:\n\t$Player.bullet_fired.connect($Bullets.add_child)\n~~~\n\nÖrnek kodlar oyunun son hali. [[max_health]], [[bullet_count]] ve [[apply_upgrade()]] 7. adımda işine yarayacak, şimdilik atlayabilirsin. Sahneleri sıfırdan kuruyorsan önce 2. adımdaki [[health_component.gd]] dosyasını projeye koy, örnek kodlar ondan söz ediyor.",
          k: [
            'Çapraz hareket daha hızlı değil',
            'Basılı tutunca sabit aralıkla ateş ediyor',
            'Mermiler oyuncudan bağımsız uçuyor ve sonunda siliniyor',
          ],
          kod: ['player.gd', 'bullet.gd'],
        },
        {
          ad: "Can component'i",
          m: "Aynı [[HealthComponent]] hem oyuncuda hem düşmanda dursun. Mermi neye çarptığını bilmez, sadece can component'i var mı diye bakar. 6. adımda kırılabilir fıçı ekleyeceksin ve mermi kodu hiç değişmeyecek.\n\nOyuncuda [[grace_time]] 0.6 olsun. Hasar aldıktan sonra o kadar süre yeniden hasar almıyorsun. Bu olmazsa üç düşman aynı anda değince canının yarısı bir anda gider ve ne olduğunu anlamazsın.",
          k: ['Component iki sahnede de çalışıyor', "Component'in içinde Player ya da Enemy kelimesi geçmiyor"],
          kod: ['health_component.gd'],
        },
        {
          ad: 'Veriyle düşman türü',
          m: "Yengeç ve Dev için iki sahne ya da iki script yazma. Tek [[enemy.tscn]] ve iki [[EnemyKind]] kaynağı ([[.tres]]) yeter. FileSystem'de sağ tıkla → Yeni Oluştur → Kaynak… → EnemyKind. Alanlara yazacağın değerler yukarıdaki [[crab.tres]] ve [[brute.tres]] listelerinde.\n\nYengeç vurulunca uzağa savruluyor, Dev neredeyse hiç kıpırdamıyor. Bunu yapan tek şey [[knockback]] sayısı.",
          k: ['İki tür sadece .tres dosyalarıyla ayrılıyor', 'Üçüncü türü koda dokunmadan ekledin'],
          kod: ['enemy_kind.gd', 'enemy.gd'],
        },
        {
          ad: 'Dalgalar',
          m: "Üretici her dalgada daha çok düşman çıkarır. Dalga, bütün düşmanlar ölünce biter.\n\nDüşmanlar dört kapıdan geliyor. Kapılar [[Spawner]]'ın içindeki [[Marker2D]]'ler. Üretici sana yakın olan kapıyı seçmiyor, yani hiçbir düşman bir anda dibinde belirmiyor. Nereden geleceklerini bildiğin için de önceden yer seçebiliyorsun. İlerleyen dalgalarda düşmanlar biraz daha hızlı ve dayanıklı geliyor: [[speed_per_wave]] ve [[waves_per_extra_health]].",
          k: [
            'Düşmanlar oyuncunun üstünde doğmuyor',
            'Dalga sayısı arttıkça zorlaşıyor',
            'Üretici skor ya da arayüz bilmiyor',
          ],
          kod: ['wave_spawner.gd'],
        },
        {
          ad: 'Skor, rekor ve his',
          m: "Skoru, can yazısını, oyun sonunu ve yeniden başlamayı arena script'i bağlar. Rekoru [[user://]] altına kaydet. Kamerada **trauma** yöntemini kullan. Sarsıntı travmanın karesiyle arttığı için küçük vuruş hafif, büyük vuruş sert gelir.\n\nVurulan düşman bir an parlıyor, geri savruluyor ve ses çıkarıyor. Yedi ses [[assets/sounds]] içinde hazır. Ateş sesi en çok duyacağın ses, bu yüzden en kısığı o.",
          k: [
            'Rekor oyunu kapatıp açınca duruyor',
            'Kayıt dosyasını silince oyun çökmüyor',
            'Her vuruşun görsel ve işitsel karşılığı var',
            "Profiler'da 100 düşmanla 60 FPS gördün",
          ],
          kod: ['arena.gd', 'save_data.gd', 'shake_camera.gd', 'burst.gd', 'crosshair.gd'],
        },
        {
          ad: 'Fıçılar ve büyücü',
          m: "Oyunu şimdi bir kere sadece daire çizerek oyna. Yengeç ve Dev sana yetişemiyor, uzun süre hiç tehlikeye girmiyorsun. İki ekleme bunu değiştiriyor.\n\n**Büyücü** yaklaşınca duruyor ve ateş ediyor. Artık uzakta durmak da güvenli değil. Yeni script yok: [[enemy.gd]] içindeki [[shoot_range]] 0'dan büyükse o düşman ateş ediyor. Ateşten önce 0.4 saniye şişiyor, mermisi de yavaş. Gören oyuncu kaçabiliyor.\n\n**Fıçı** iki işe yarıyor. Dururken arkasına saklanabiliyorsun, kırınca içinden kalp çıkıyor. Canın azken siperini kırıp kalbi almak sana kalmış bir karar. Kırılan fıçılardan her dalgada sadece biri geri geliyor.",
          k: [
            'Büyücü sadece mage.tres ile eklendi',
            'Büyücünün mermisinden bakıp kaçabiliyorsun',
            'Mermi koduna dokunmadan fıçılar kırılıyor',
            'Fıçının arkasında dururken mermi sana değmiyor',
          ],
          kod: ['barrel.gd', 'heart.gd', 'enemy.gd'],
        },
        {
          ad: 'Dalga arasında seçim',
          m: 'Her dalgadan sonra oyun duruyor ve dört yükseltmeden üçü çıkıyor. [[Upgrade]] kaynağı sadece üç şey söylüyor: başlık, oyuncunun hangi sayısı, ne kadar, en fazla kaç kere. Yeni yükseltme eklemek için kod yazmıyorsun, [[.tres]] dosyası ekliyorsun.\n\n[[get_tree().paused]] bütün oyunu durduruyor. Panel de dursaydı düğmeye basamazdın. Bu yüzden panelin **Process Mode** ayarı Always. Düğmeler ilk 0.4 saniye kapalı, çünkü oyuncu o sırada hâlâ ateş etmek için tıklıyor.\n\n[[limit]] ölçerek eklendi. Sınır yokken hep bıçak seçen oyuncu hiç ölmüyordu, hep seri el seçende de bekleme süresi sıfırın altına iniyordu. Sen de hep aynı yükseltmeyi seçerek üç oyun oyna. Biri öbürlerinden çok ileri gidiyorsa herkes onu seçer, sayısını azalt.',
          k: [
            'Oyun dururken panel çalışıyor',
            'Ateş ederken yanlışlıkla yükseltme seçilmiyor',
            'Her yükseltmeyi seçtiğin bir oyun oldu, hiçbiri açık ara en iyisi değil',
          ],
          kod: ['upgrade.gd', 'upgrade_panel.gd', 'player.gd', 'arena.gd'],
        },
      ],
      kod: {
        'player.gd': R`
class_name Player
extends CharacterBody2D

signal bullet_fired(bullet: Bullet)

const BULLET := preload("res://scenes/bullet.tscn")
const BLADE_SPREAD := deg_to_rad(12.0)

@export var speed: float = 160.0
@export var fire_interval: float = 0.28
@export var bullet_count: int = 1

## Goes through the component, so an upgrade can treat it like the numbers above.
var max_health: int:
	get:
		return health.max_health
	set(value):
		health.max_health = value
		health.heal(1)

var _cooldown: float = 0.0

@onready var health: HealthComponent = $HealthComponent
@onready var _aim: Node2D = $Aim
@onready var _muzzle: Marker2D = $Aim/Muzzle


func _physics_process(delta: float) -> void:
	velocity = Input.get_vector("move_left", "move_right", "move_up", "move_down") * speed
	move_and_slide()
	_aim.look_at(get_global_mouse_position())
	$Body.flip_h = get_global_mouse_position().x > position.x
	$Body.modulate.a = 0.45 if health.is_in_grace() else 1.0
	_cooldown -= delta
	if Input.is_action_pressed("shoot") and _cooldown <= 0.0:
		_cooldown = fire_interval
		_shoot()


func apply_upgrade(upgrade: Upgrade) -> void:
	set(upgrade.property, get(upgrade.property) + upgrade.amount)


func _shoot() -> void:
	for i in bullet_count:
		var bullet: Bullet = BULLET.instantiate()
		bullet.global_transform = _muzzle.global_transform
		bullet.rotation += (i - (bullet_count - 1) / 2.0) * BLADE_SPREAD
		bullet_fired.emit(bullet)
`,
        'bullet.gd': R`
class_name Bullet
extends Area2D

@export var speed: float = 520.0
@export var damage: int = 1
@export var lifetime: float = 1.2


func _ready() -> void:
	body_entered.connect(_on_body_entered)
	get_tree().create_timer(lifetime, false).timeout.connect(queue_free)


func _physics_process(delta: float) -> void:
	position += transform.x * speed * delta


func _on_body_entered(body: Node2D) -> void:
	var health := body.get_node_or_null("HealthComponent") as HealthComponent
	if health != null:
		health.take_damage(damage)
	queue_free()
`,
        'health_component.gd': R`
class_name HealthComponent
extends Node
## Hit points for any scene. Knows nothing about its owner.

signal health_changed(current: int, maximum: int)
signal damaged
signal died

@export var max_health: int = 3
## Seconds without damage after a hit. 0 turns it off.
@export var grace_time: float = 0.0

var health: int

var _grace_left: float = 0.0


func _ready() -> void:
	health = max_health


func _physics_process(delta: float) -> void:
	_grace_left = maxf(_grace_left - delta, 0.0)


func take_damage(amount: int) -> void:
	if health <= 0 or is_in_grace():
		return
	_grace_left = grace_time
	health = maxi(health - amount, 0)
	health_changed.emit(health, max_health)
	damaged.emit()
	if health == 0:
		died.emit()


func heal(amount: int) -> void:
	if health <= 0:
		return
	health = mini(health + amount, max_health)
	health_changed.emit(health, max_health)


func is_in_grace() -> bool:
	return _grace_left > 0.0
`,
        'enemy_kind.gd': R`
class_name EnemyKind
extends Resource
## Pure data. Create one .tres file per enemy type.

@export var health: int = 2
@export var speed: float = 60.0
@export var score: int = 10
## How fast a hit pushes it back.
@export var knockback: float = 120.0
## Shoots when the player is this close. 0 means it only bites.
@export var shoot_range: float = 0.0
## Which picture on the dungeon sheet.
@export var frame: int = 110
`,
        'enemy.gd': R`
class_name Enemy
extends CharacterBody2D

signal defeated(score: int)
signal damaged
signal bullet_fired(bullet: Bullet)

const BULLET := preload("res://scenes/magic_bullet.tscn")
const ATTACK_INTERVAL := 0.8
const SHOOT_INTERVAL := 2.0
const WARNING_TIME := 0.4
const KNOCKBACK_FADE := 700.0

@export var kind: EnemyKind

var target: Node2D
var extra_health: int = 0
var speed_factor: float = 1.0

var _cooldown: float = 0.6
var _knockback: Vector2 = Vector2.ZERO
var _side: float = [-1.0, 1.0].pick_random()

@onready var health: HealthComponent = $HealthComponent


func _ready() -> void:
	health.max_health = kind.health + extra_health
	health.health = health.max_health
	health.damaged.connect(_on_damaged)
	health.died.connect(_on_died)
	$Body.frame = kind.frame


func _physics_process(delta: float) -> void:
	_cooldown -= delta
	_knockback = _knockback.move_toward(Vector2.ZERO, KNOCKBACK_FADE * delta)
	if not is_instance_valid(target):
		return
	var is_shooter := kind.shoot_range > 0.0
	var can_shoot := is_shooter and _sees_target()
	var direction := global_position.direction_to(target.global_position)
	if can_shoot:
		# Step sideways while aiming, a standing target is boring.
		direction = direction.orthogonal() * _side * 0.6
	velocity = _go_around(direction) * kind.speed * speed_factor + _knockback
	move_and_slide()
	if _cooldown > 0.0:
		return
	if can_shoot:
		_warn_then_shoot()
	elif not is_shooter:
		_attack_on_contact()


func _sees_target() -> bool:
	if global_position.distance_to(target.global_position) > kind.shoot_range:
		return false
	# Layer 1 is walls, stones and barrels. Nothing in between means a clear shot.
	var line := PhysicsRayQueryParameters2D.create(global_position, target.global_position, 1)
	return get_world_2d().direct_space_state.intersect_ray(line).is_empty()


func _go_around(direction: Vector2) -> Vector2:
	# Walking straight into a stone or a barrel? Slide along its side.
	var hit := get_last_slide_collision()
	if hit != null and hit.get_collider() is StaticBody2D:
		return (direction + hit.get_normal().orthogonal()).normalized()
	return direction


func _attack_on_contact() -> void:
	for i in get_slide_collision_count():
		if get_slide_collision(i).get_collider() == target:
			_cooldown = ATTACK_INTERVAL
			target.health.take_damage(1)
			return


func _warn_then_shoot() -> void:
	_cooldown = SHOOT_INTERVAL
	var normal_scale: Vector2 = $Body.scale
	var tween := create_tween()
	tween.tween_property($Body, "scale", normal_scale * 1.35, WARNING_TIME)
	tween.tween_callback(_shoot)
	tween.tween_property($Body, "scale", normal_scale, 0.1)


func _shoot() -> void:
	if not is_instance_valid(target):
		return
	var bullet: Bullet = BULLET.instantiate()
	bullet.position = global_position
	bullet.rotation = global_position.angle_to_point(target.global_position)
	bullet_fired.emit(bullet)


func _on_damaged() -> void:
	damaged.emit()
	if is_instance_valid(target):
		_knockback = target.global_position.direction_to(global_position) * kind.knockback
	$Body.modulate = Color(4.0, 4.0, 4.0)
	create_tween().tween_property($Body, "modulate", Color.WHITE, 0.15)


func _on_died() -> void:
	defeated.emit(kind.score)
	queue_free()
`,
        'wave_spawner.gd': R`
class_name WaveSpawner
extends Node
## Sends waves through its gates. The gates are the Marker2D children.

signal enemy_spawned(enemy: Enemy)
signal wave_started(number: int)

@export var enemy_scene: PackedScene
@export var kinds: Array[EnemyKind] = []
@export var safe_distance: float = 180.0
@export var spawn_interval: float = 0.35
@export var speed_per_wave: float = 0.05
@export var waves_per_extra_health: int = 4

var wave: int = 0

var _alive: int = 0
var _last_gate: Marker2D


func start_next_wave(target: Node2D) -> void:
	wave += 1
	wave_started.emit(wave)
	var count := 2 + wave * 2
	_alive = count
	for i in count:
		if not is_instance_valid(target):
			return
		_spawn(_pick_gate(target.global_position))
		await get_tree().create_timer(spawn_interval, false).timeout


func is_wave_cleared() -> bool:
	return _alive == 0


func _spawn(at: Vector2) -> void:
	var enemy: Enemy = enemy_scene.instantiate()
	enemy.kind = _pick_kind()
	enemy.position = at
	enemy.speed_factor = 1.0 + (wave - 1) * speed_per_wave
	@warning_ignore("integer_division")
	enemy.extra_health = wave / waves_per_extra_health
	enemy.defeated.connect(func(_score): _alive -= 1)
	enemy_spawned.emit(enemy)


func _pick_gate(avoid: Vector2) -> Vector2:
	# Never the same gate twice in a row, or two enemies start inside each other.
	var gates := get_children().filter(func(gate): return gate != _last_gate)
	var far_gates := gates.filter(
			func(gate): return gate.position.distance_to(avoid) >= safe_distance)
	_last_gate = (gates if far_gates.is_empty() else far_gates).pick_random()
	return _last_gate.position + Vector2(randf_range(-6.0, 6.0), randf_range(-6.0, 6.0))


func _pick_kind() -> EnemyKind:
	# Harder kinds unlock one by one as waves go up.
	return kinds[randi() % mini(wave, kinds.size())]
`,
        'arena.gd': R`
extends Node2D

const BARREL := preload("res://scenes/barrel.tscn")
const HEART := preload("res://scenes/heart.tscn")
const BURST := preload("res://scenes/burst.tscn")

var _score: int = 0
var _is_over: bool = false
var _empty_spots: Array[Vector2] = []

@onready var _player: Player = $Player
@onready var _spawner: WaveSpawner = $Spawner


func _ready() -> void:
	_player.bullet_fired.connect(_on_player_bullet_fired)
	_player.health.health_changed.connect(_on_player_health_changed)
	_player.health.damaged.connect(_on_player_damaged)
	_player.health.died.connect(_on_player_died)
	_spawner.enemy_spawned.connect(_on_enemy_spawned)
	_spawner.wave_started.connect(_on_wave_started)
	%UpgradePanel.chosen.connect(_on_upgrade_chosen)
	for barrel: Barrel in $Barrels.get_children():
		barrel.broken.connect(_on_barrel_broken)
	_update_score(0)
	_on_player_health_changed(_player.health.health, _player.health.max_health)
	_spawner.start_next_wave(_player)


func _unhandled_input(event: InputEvent) -> void:
	if _is_over and event.is_action_pressed("ui_accept"):
		get_tree().reload_current_scene()


func _on_player_bullet_fired(bullet: Bullet) -> void:
	$Bullets.add_child(bullet)
	$Sounds/Shoot.play()


func _on_wave_started(number: int) -> void:
	%MessageLabel.text = "Dalga %d" % number
	%MessageLabel.modulate.a = 1.0
	create_tween().tween_property(%MessageLabel, "modulate:a", 0.0, 0.5).set_delay(1.2)
	$Sounds/Wave.play()


func _on_enemy_spawned(enemy: Enemy) -> void:
	if _is_over:
		enemy.queue_free()
		return
	enemy.target = _player
	enemy.damaged.connect($Sounds/Hit.play)
	enemy.bullet_fired.connect($Bullets.add_child)
	enemy.defeated.connect(_on_enemy_defeated.bind(enemy))
	$Enemies.add_child(enemy)


func _on_enemy_defeated(points: int, enemy: Enemy) -> void:
	_update_score(points)
	_burst(enemy.position, Color(0.86, 0.3, 0.28))
	$Sounds/Defeat.play()
	$Camera.add_trauma(0.3)
	if _spawner.is_wave_cleared() and not _is_over:
		_finish_wave()


func _finish_wave() -> void:
	await get_tree().create_timer(0.8, false).timeout
	if _is_over:
		return
	_put_back_barrel()
	if %UpgradePanel.has_offers():
		%UpgradePanel.offer()
	else:
		_spawner.start_next_wave(_player)


func _on_upgrade_chosen(upgrade: Upgrade) -> void:
	_player.apply_upgrade(upgrade)
	_spawner.start_next_wave(_player)


func _on_barrel_broken(at: Vector2) -> void:
	_empty_spots.append(at)
	_burst(at, Color(0.62, 0.38, 0.2))
	$Sounds/Defeat.play()
	var heart: Heart = HEART.instantiate()
	heart.position = at
	heart.taken.connect($Sounds/Heart.play)
	# The bullet hit us inside a physics callback, so wait until it ends.
	$Hearts.add_child.call_deferred(heart)


func _put_back_barrel() -> void:
	# One barrel per wave, never on top of the player or a heart.
	var things: Array[Node] = $Hearts.get_children()
	things.append(_player)
	for spot in _empty_spots:
		if things.all(func(thing): return spot.distance_to(thing.position) > 40.0):
			_empty_spots.erase(spot)
			var barrel: Barrel = BARREL.instantiate()
			barrel.position = spot
			barrel.broken.connect(_on_barrel_broken)
			$Barrels.add_child(barrel)
			return


func _burst(at: Vector2, color: Color) -> void:
	var burst: Burst = BURST.instantiate()
	burst.position = at
	burst.color = color
	add_child(burst)


func _on_player_health_changed(current: int, maximum: int) -> void:
	%HealthLabel.text = "Can %d / %d" % [current, maximum]


func _on_player_damaged() -> void:
	$Camera.add_trauma(0.6)
	$Sounds/Hurt.play()


func _on_player_died() -> void:
	_is_over = true
	_burst(_player.position, Color(0.35, 0.76, 0.5))
	_player.queue_free()
	$Sounds/Lose.play()
	var best := maxi(SaveData.load_best(), _score)
	SaveData.save_best(best)
	%MessageLabel.text = "Dalga %d, skor %d, rekor %d\nEnter: tekrar" % [_spawner.wave, _score, best]
	# A new tween, so the old fade cannot hide this text.
	create_tween().tween_property(%MessageLabel, "modulate:a", 1.0, 0.1).set_delay(1.8)


func _update_score(points: int) -> void:
	_score += points
	%ScoreLabel.text = "Skor %d" % _score
`,
        'barrel.gd': R`
class_name Barrel
extends StaticBody2D
## Cover while it stands, a heart when it breaks.

signal broken(at: Vector2)


func _ready() -> void:
	$HealthComponent.damaged.connect(_on_damaged)
	$HealthComponent.died.connect(_on_died)


func _on_damaged() -> void:
	$Body.rotation = 0.2
	create_tween().tween_property($Body, "rotation", 0.0, 0.15)


func _on_died() -> void:
	broken.emit(position)
	queue_free()
`,
        'heart.gd': R`
class_name Heart
extends Area2D

signal taken


func _ready() -> void:
	body_entered.connect(_on_body_entered)


func _on_body_entered(body: Node2D) -> void:
	if body is Player:
		body.health.heal(1)
		taken.emit()
		queue_free()
`,
        'burst.gd': R`
class_name Burst
extends CPUParticles2D
## Plays once, then removes itself.


func _ready() -> void:
	finished.connect(queue_free)
	emitting = true
`,
        'upgrade.gd': R`
class_name Upgrade
extends Resource
## One choice between waves: which number of the player changes, by how much, how many times.

@export var title: String = ""
@export var property: StringName = &""
@export var amount: float = 0.0
@export var limit: int = 3
`,
        'upgrade_panel.gd': R`
class_name UpgradePanel
extends PanelContainer
## Stops the game, offers three upgrades, starts the game again.

signal chosen(upgrade: Upgrade)

const WAKE_UP_TIME := 0.4

@export var upgrades: Array[Upgrade] = []

var _offer: Array[Upgrade] = []
var _times_taken: Dictionary[Upgrade, int] = {}

@onready var _buttons: Array[Button] = [$Rows/Choice1, $Rows/Choice2, $Rows/Choice3]


func _ready() -> void:
	for i in _buttons.size():
		_buttons[i].pressed.connect(pick.bind(i))


func has_offers() -> bool:
	return not _get_available().is_empty()


func offer() -> void:
	_offer = _get_available()
	_offer.shuffle()
	for i in _buttons.size():
		_buttons[i].visible = i < _offer.size()
		if i < _offer.size():
			_buttons[i].text = _offer[i].title
	_set_disabled(true)
	show()
	get_tree().paused = true
	# The player is still clicking like mad. Give them a moment to read.
	await get_tree().create_timer(WAKE_UP_TIME).timeout
	_set_disabled(false)


func get_offer(index: int) -> Upgrade:
	return _offer[index]


func pick(index: int) -> void:
	hide()
	get_tree().paused = false
	var upgrade := _offer[index]
	_times_taken[upgrade] = _times_taken.get(upgrade, 0) + 1
	chosen.emit(upgrade)


func _get_available() -> Array[Upgrade]:
	return upgrades.filter(
			func(upgrade): return _times_taken.get(upgrade, 0) < upgrade.limit)


func _set_disabled(is_disabled: bool) -> void:
	for button in _buttons:
		button.disabled = is_disabled
`,
        'crosshair.gd': R`
class_name Crosshair
extends Sprite2D
## Replaces the mouse arrow while the game runs.


func _process(_delta: float) -> void:
	visible = not get_tree().paused
	Input.mouse_mode = Input.MOUSE_MODE_HIDDEN if visible else Input.MOUSE_MODE_VISIBLE
	position = get_viewport().get_mouse_position()


func _exit_tree() -> void:
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
`,
        'save_data.gd': R`
class_name SaveData
extends RefCounted
## Reads and writes the best score. Never trusts the file blindly.

const PATH := "user://save.json"


static func load_best() -> int:
	if not FileAccess.file_exists(PATH):
		return 0
	var data = JSON.parse_string(FileAccess.get_file_as_string(PATH))
	if data is not Dictionary:
		return 0
	return int(data.get("best", 0))


static func save_best(best: int) -> void:
	var file := FileAccess.open(PATH, FileAccess.WRITE)
	if file == null:
		push_error("Kayıt yazılamadı: %s" % error_string(FileAccess.get_open_error()))
		return
	file.store_string(JSON.stringify({"version": 1, "best": best}))
`,
        'shake_camera.gd': R`
class_name ShakeCamera
extends Camera2D

@export var max_offset: float = 14.0
@export var decay: float = 1.8

var _trauma: float = 0.0


func add_trauma(amount: float) -> void:
	_trauma = minf(_trauma + amount, 1.0)


func _process(delta: float) -> void:
	_trauma = maxf(_trauma - decay * delta, 0.0)
	var strength := _trauma * _trauma * max_offset
	offset = Vector2(randf_range(-1.0, 1.0), randf_range(-1.0, 1.0)) * strength
`,
      },
      ek: [
        'Her beş dalgada bir gelen, iki farklı saldırısı olan bir patron',
        'Beşinci bir yükseltme: bir şeyi artırırken başka bir şeyi azaltsın',
        'Kısa bir dash: kaçarken hasar almazsın ama ateş de edemezsin',
        'Son düşmanda kısa ağır çekim (Engine.time_scale)',
      ],
    },

    {
      id: 'zindan',
      ad: 'Zindan (roguelike)',
      renk: '#3a6fd8',
      bolum: 'a',
      ozet: 'Her oyunda yeniden üretilen beş kat, sıra tabanlı savaş, karanlıkta keşif. En altta bir elmas var, onu al.',
      ogren: [
        'Oyun mantığını görüntüden ayırmak',
        'Tohumlu rastgelelik ve üretim',
        'AStarGrid2D ve görüş alanı',
        'Kendi otomatik testlerini yazmak',
        'Eşyalarla oyuncuya karar bırakmak',
      ],
      tus: [
        ['move_left', 'A, Sol ok'],
        ['move_right', 'D, Sağ ok'],
        ['move_up', 'W, Yukarı ok'],
        ['move_down', 'S, Aşağı ok'],
        ['wait_turn', 'Boşluk'],
        ['use_potion', '1'],
        ['use_scroll', '2'],
      ],
      sahne: {
        'game.tscn': [
          'Game',
          'Node2D',
          { script: 'game.gd' },
          [
            [
              'Board',
              'Node2D',
              {
                script: 'board.gd',
                scale: [3, 3],
                physics_interpolation_mode: 2,
                not: 'Scale (3, 3), Physics Interpolation: Off',
              },
              [['Camera', 'Camera2D', { position_smoothing_enabled: true, not: 'Position Smoothing açık' }]],
            ],
            [
              'HUD',
              'CanvasLayer',
              {},
              [
                ['StatsLabel', 'Label', yazi({ position: [14, 8] })],
                [
                  'PackLabel',
                  'Label',
                  yazi({
                    offset_left: 460,
                    offset_top: 8,
                    offset_right: 946,
                    offset_bottom: 40,
                    horizontal_alignment: 2,
                  }),
                ],
                [
                  'LogLabel',
                  'Label',
                  yazi({
                    offset_left: 14,
                    offset_top: 400,
                    offset_right: 946,
                    offset_bottom: 530,
                    vertical_alignment: 2,
                  }),
                ],
                [
                  'EndLabel',
                  'Label',
                  yazi({ offset_top: 120, offset_right: 960, offset_bottom: 230, horizontal_alignment: 1 }),
                ],
              ],
            ],
            [
              'Sounds',
              'Node',
              {},
              [
                ['Hit', -6],
                ['Hurt', 0],
                ['Defeat', -4],
                ['Item', -2],
                ['Fire', 0],
                ['Stairs', -2],
                ['Lose', 0],
                ['Win', 0],
              ].map(([a, db]) => [
                a,
                'AudioStreamPlayer',
                {
                  stream: { dosya: ZSES[a] },
                  volume_db: db,
                  max_polyphony: 3,
                  not: `Stream: ${ZSES[a]}, Volume dB ${db}, Max Polyphony 3`,
                },
              ]),
            ],
          ],
        ],
      },
      kaynak: {
        'bat.tres': [
          'monster_kind.gd',
          { title: 'Yarasa', health: 4, power: 2, first_floor: 1, wander_chance: 0.4, turns_per_step: 1, picture: 120 },
        ],
        'ghost.tres': [
          'monster_kind.gd',
          {
            title: 'Hayalet',
            health: 9,
            power: 2,
            first_floor: 1,
            wander_chance: 0.0,
            turns_per_step: 1,
            picture: 121,
          },
        ],
        'demon.tres': [
          'monster_kind.gd',
          { title: 'İblis', health: 17, power: 7, first_floor: 2, wander_chance: 0.0, turns_per_step: 2, picture: 110 },
        ],
      },
      adim: [
        {
          ad: 'Harita üret',
          m: 'Üretici ekranı, node\'u, tuşu bilmez. Tohum alır, harita döndürür. Aynı tohum her zaman aynı haritayı verir. "37 numaralı tohumda çıkmaz var" diye bir hata gelirse o haritayı hemen açıp bakarsın, kayıt dosyasına da bütün haritayı yazman gerekmez.\n\n[[can_see()]] 6. adımda lazım olacak, şimdilik geç.',
          k: ['Aynı tohum aynı haritayı veriyor', 'Bütün odalara ulaşılabiliyor', 'Odalar birbirine binmiyor'],
          kod: ['dungeon_map.gd', 'dungeon_generator.gd'],
        },
        {
          ad: 'Önce testi yaz',
          m: 'Her değişiklikten sonra 200 haritayı elle gezemezsin, aşağıdaki script bunu oyunu açmadan yapar. Önce projeyi editörde bir kez aç ki Godot [[class_name]] adlarını tanısın. Sonra terminalde proje klasöründe: [[godot --headless -s tests/run_tests.gd]]. [[godot]] komutu bulunamazsa Godot.exe\'nin tam yolunu ver, PowerShell\'de şöyle: [[& "C:\\Program Files\\Godot\\Godot.exe" --headless -s tests/run_tests.gd]]',
          k: ['Testler geçiyor', 'Üreticiyi bilerek bozunca test yakalıyor', 'Kendin bir test daha ekledin'],
          kod: ['tests/run_tests.gd'],
        },
        {
          ad: 'Kuralları yaz',
          m: 'Hareket, saldırı, eşya, merdiven ve canavar turu [[GameModel]] içinde. Onu node yapmadık ki sahne açmadan test edebilesin, kaydı da küçük kalsın.\n\nÖnce sadece yürümeyi, saldırıyı ve canavar turunu yaz. Görüş alanı 6. adımda, eşyalar 7. adımda geliyor.',
          k: [
            'Duvara yürümek tur harcamıyor',
            'Canavarlar en kısa yoldan geliyor, üst üste binmiyor',
            'Ölünce oyun yeni hamle kabul etmiyor',
          ],
          kod: ['actor.gd', 'game_model.gd'],
        },
        {
          ad: 'Görüntüyü bağla',
          m: "Tahta sadece modele bakıp çizer, kural bilmez. Yarın [[_draw]] yerine TileMapLayer ve Sprite2D koyarsan kurallara dokunmazsın. F5 oyunu açsın diye FileSystem'de [[game.tscn]] üstüne sağ tıkla → Ana Sahne olarak ayarla (Set as Main Scene).\n\nPencere ayarı: Proje Ayarları → Görüntüle → Pencere (Display → Window), boyut 960×540, Stretch Mode [[canvas_items]].\n\nModelde herkes bir anda kare değiştiriyor. Ekranda ise yeni kareye kayarak gidiyor, çünkü tahta her karakterin çizildiği yeri [[_shown]] içinde ayrı tutuyor. Vurunca öne atılmak ve uçan hasar sayısı da burada. Hepsi görüntü, kurallar bunlardan haberdar değil.",
          k: [
            'board.gd modeli hiç değiştirmiyor',
            'Kuralı bozmadan kayma hızını değiştirebildin',
            'Mesaj günlüğü son olayları gösteriyor',
          ],
          kod: ['board.gd', 'game.gd'],
        },
        {
          ad: 'Kaydet ve canavarları ayır',
          m: 'Harita tohumdan üretildiği için bütün katı kaydetmene gerek yok: tohum, kat, can, güç ve çantadakiler yetiyor. Oyun her katın başında kaydediyor. Ölünce kayıt siliniyor.\n\nÜç canavar da aynı kodla çalışıyor, onları ayıran şey [[MonsterKind]] dosyalarındaki sayılar:\n\n- **Yarasa** zayıf ama arada rastgele uçuyor, nereye gideceği belli olmuyor.\n- **Hayalet** dümdüz üstüne geliyor.\n- **İblis** çok sert vuruyor ama iki turda bir hareket ediyor. Vur, bir adım geri çekil, tekrar vur.',
          k: [
            'Oyunu kapatıp aynı kattan devam ettin',
            'Bozuk kayıt dosyası oyunu çökertmiyor',
            'İblisi hiç hasar almadan yendin',
            'Dördüncü bir canavarı .tres dosyasıyla ekledin',
          ],
          kod: ['monster_kind.gd', 'dungeon_save.gd'],
        },
        {
          ad: 'Karanlık',
          m: 'Bütün harita baştan görünürse gidilecek yer bellidir: merdiven. Keşfedecek bir şey kalmaz.\n\n[[can_see()]] iki kare arasına bir çizgi çekiyor, arada duvar varsa görmüyorsun. [[visible_cells]] şu an gördüklerin, [[explored_cells]] daha önce gördüklerin. Eski yerler koyu çiziliyor, oradaki canavarlar çizilmiyor.\n\nCanavarlar da seni görene kadar uyuyor. Uyandıkları turda kıpırdamıyorlar, yani görmediğin bir şeyden hasar almıyorsun.',
          k: [
            'Köşeyi dönmeden arkası görünmüyor',
            'Gezdiğin yerler koyu ama ekranda kalıyor',
            'Hiç görmediğin bir canavar sana vurmuyor',
          ],
          kod: ['dungeon_map.gd', 'game_model.gd'],
        },
        {
          ad: 'Seçim bırakan eşyalar',
          m: 'İlk halinde iksir üstüne basınca içiliyordu ve karakter hiç güçlenmiyordu. Ölçtük: merdivene koşan oyuncu 3. kata, herkesle savaşan 2. kata iniyordu. Yani en iyi oyun, oyunu oynamamaktı.\n\n- **İksir** artık çantada. Ne zaman içeceğine sen karar veriyorsun, içmek de bir tur harcıyor.\n- **Ateş parşömeni** gördüğün bütün canavarları yakıyor. Tek canavara harcarsan kalabalıkta elin boş kalır.\n- **Sandık** her katta bir tane, canını ve gücünü kalıcı artırıyor. Onu aramak tehlikeli ama aramadan inersen alt katlar çok sert.\n\nSayıları değiştirdikten sonra iki şekilde de oyna: bir kere sadece merdiveni ara, bir kere her odayı gez. Gezmek daha iyi sonuç vermeli ama garanti olmamalı.',
          k: [
            'Bir iksiri tam zamanında içtiğin bir oyun oldu',
            'Parşömeni kalabalığa sakladın',
            'Koşarak inen oyuncu gezen oyuncudan daha çok ölüyor',
          ],
          kod: ['game_model.gd', 'game.gd'],
        },
      ],
      kod: {
        'dungeon_map.gd': R`
class_name DungeonMap
extends RefCounted
## Plain data describing one floor.

var size: Vector2i
var floor_cells: Dictionary[Vector2i, bool] = {}
var rooms: Array[Rect2i] = []
var stairs: Vector2i


func is_floor(cell: Vector2i) -> bool:
	return floor_cells.has(cell)


func carve(area: Rect2i) -> void:
	for y in range(area.position.y, area.end.y):
		for x in range(area.position.x, area.end.x):
			floor_cells[Vector2i(x, y)] = true


## Walls block sight, but the first wall on the line is seen.
func can_see(from: Vector2i, to: Vector2i) -> bool:
	for cell in Geometry2D.bresenham_line(from, to):
		if cell != to and not is_floor(cell):
			return false
	return true
`,
        'dungeon_generator.gd': R`
class_name DungeonGenerator
extends RefCounted
## Places random rooms and joins each one to the previous with a corridor.

const ROOM_ATTEMPTS := 40
const MIN_ROOM := 4
const MAX_ROOM := 8


static func generate(size: Vector2i, map_seed: int) -> DungeonMap:
	var rng := RandomNumberGenerator.new()
	rng.seed = map_seed
	var map := DungeonMap.new()
	map.size = size
	for i in ROOM_ATTEMPTS:
		var room := _random_room(size, rng)
		if _overlaps_any(room, map.rooms):
			continue
		map.carve(room)
		if not map.rooms.is_empty():
			_carve_corridor(map, map.rooms.back().get_center(), room.get_center())
		map.rooms.append(room)
	map.stairs = map.rooms.back().get_center()
	return map


static func _random_room(size: Vector2i, rng: RandomNumberGenerator) -> Rect2i:
	var room_size := Vector2i(rng.randi_range(MIN_ROOM, MAX_ROOM), rng.randi_range(MIN_ROOM, MAX_ROOM))
	var corner := Vector2i(
			rng.randi_range(1, size.x - room_size.x - 1),
			rng.randi_range(1, size.y - room_size.y - 1))
	return Rect2i(corner, room_size)


static func _overlaps_any(room: Rect2i, others: Array[Rect2i]) -> bool:
	# grow(1) keeps at least one wall between rooms.
	return others.any(func(other: Rect2i): return other.grow(1).intersects(room))


static func _carve_corridor(map: DungeonMap, from: Vector2i, to: Vector2i) -> void:
	var cell := from
	while cell.x != to.x:
		map.floor_cells[cell] = true
		cell.x += signi(to.x - cell.x)
	while cell.y != to.y:
		map.floor_cells[cell] = true
		cell.y += signi(to.y - cell.y)
`,
        'tests/run_tests.gd': R`
extends SceneTree
## Run with: godot --headless -s tests/run_tests.gd

const SIZE := Vector2i(48, 30)

var _failures: int = 0


func _initialize() -> void:
	for map_seed in 200:
		var map := DungeonGenerator.generate(SIZE, map_seed)
		_check(map.rooms.size() >= 2, "seed %d: at least two rooms" % map_seed)
		_check(_count_reachable(map) == map.floor_cells.size(), "seed %d: everything reachable" % map_seed)
	_check(_layout(7) == _layout(7), "same seed gives same map")
	_check(_layout(7) != _layout(8), "different seed gives different map")
	_check_sight()
	print("Tests finished, failures: %d" % _failures)
	quit(1 if _failures > 0 else 0)


func _check(condition: bool, description: String) -> void:
	if not condition:
		_failures += 1
		print("FAILED: ", description)


func _check_sight() -> void:
	var map := DungeonMap.new()
	map.carve(Rect2i(0, 0, 9, 1))
	_check(map.can_see(Vector2i(0, 0), Vector2i(8, 0)), "open floor does not block sight")
	map.floor_cells.erase(Vector2i(4, 0))
	_check(not map.can_see(Vector2i(0, 0), Vector2i(8, 0)), "a wall blocks sight")
	_check(map.can_see(Vector2i(0, 0), Vector2i(4, 0)), "the wall itself is seen")


func _layout(map_seed: int) -> Array:
	return DungeonGenerator.generate(SIZE, map_seed).floor_cells.keys()


func _count_reachable(map: DungeonMap) -> int:
	var start := map.rooms[0].get_center()
	var seen := {start: true}
	var frontier: Array[Vector2i] = [start]
	while not frontier.is_empty():
		var cell: Vector2i = frontier.pop_back()
		for step: Vector2i in [Vector2i.UP, Vector2i.DOWN, Vector2i.LEFT, Vector2i.RIGHT]:
			var next := cell + step
			if map.is_floor(next) and not seen.has(next):
				seen[next] = true
				frontier.append(next)
	return seen.size()
`,
        'monster_kind.gd': R`
class_name MonsterKind
extends Resource
## Pure data. Create one .tres file per monster type.

@export var title: String = ""
@export var health: int = 8
@export var power: int = 3
@export var first_floor: int = 1
## 0.4 means four of ten steps go in a random direction.
@export var wander_chance: float = 0.0
## 2 means it acts every other turn.
@export var turns_per_step: int = 1
## Which picture on the dungeon sheet.
@export var picture: int = 121
`,
        'actor.gd': R`
class_name Actor
extends RefCounted
## The player or a monster. A monster also has a kind.

var cell: Vector2i
var health: int
var power: int
var kind: MonsterKind
var is_awake: bool = false
var turns_waited: int = 0


func _init(p_cell: Vector2i, p_health: int, p_power: int, p_kind: MonsterKind = null) -> void:
	cell = p_cell
	health = p_health
	power = p_power
	kind = p_kind
`,
        'game_model.gd': R`
class_name GameModel
extends RefCounted
## All rules of the game. Has no nodes, so it can be tested and saved easily.

signal logged(text: String)
signal attacked(attacker: Actor, target: Actor, amount: int)
signal monster_defeated
signal item_taken
signal scroll_used
signal floor_changed
signal finished(has_won: bool)

const KINDS: Array[MonsterKind] = [
	preload("res://resources/bat.tres"),
	preload("res://resources/ghost.tres"),
	preload("res://resources/demon.tres"),
]
const DIRECTIONS: Array[Vector2i] = [Vector2i.UP, Vector2i.DOWN, Vector2i.LEFT, Vector2i.RIGHT]
const SIZE := Vector2i(48, 30)
const LAST_FLOOR := 5
const SIGHT := 7
const START_HEALTH := 30
const START_POWER := 5
const POTION_HEAL := 14
const SCROLL_DAMAGE := 10
const CHEST_HEALTH := 5
const CHEST_POWER := 1

var run_seed: int = 0
var depth: int = 0
var map: DungeonMap
var player: Actor
var max_health: int = START_HEALTH
var potion_count: int = 0
var scroll_count: int = 0
var monsters: Array[Actor] = []
## What lies on the floor: "potion", "scroll" or "chest".
var items: Dictionary[Vector2i, String] = {}
var visible_cells: Dictionary[Vector2i, bool] = {}
var explored_cells: Dictionary[Vector2i, bool] = {}
var is_over: bool = false

var _grid := AStarGrid2D.new()
var _rng := RandomNumberGenerator.new()


func start(p_seed: int) -> void:
	_reset(p_seed)
	descend()


func _reset(p_seed: int) -> void:
	run_seed = p_seed
	depth = 0
	is_over = false
	max_health = START_HEALTH
	potion_count = 1
	scroll_count = 0
	player = Actor.new(Vector2i.ZERO, START_HEALTH, START_POWER)


func descend() -> void:
	depth += 1
	var floor_seed := hash([run_seed, depth])
	_rng.seed = floor_seed
	map = DungeonGenerator.generate(SIZE, floor_seed)
	player.cell = map.rooms[0].get_center()
	explored_cells.clear()
	_build_grid()
	_populate()
	_look_around()
	logged.emit("%d. kattasın." % depth)
	floor_changed.emit()


## Moves or attacks. Returns true if the turn was used.
func try_step(direction: Vector2i) -> bool:
	if is_over:
		return false
	var target := player.cell + direction
	if not map.is_floor(target):
		return false
	var monster := monster_at(target)
	if monster != null:
		_hurt_monster(monster, player.power)
	else:
		player.cell = target
		_pick_up_item()
		if target == map.stairs:
			_use_stairs()
			return true
	_end_turn()
	return true


func wait_turn() -> bool:
	if is_over:
		return false
	_end_turn()
	return true


func use_potion() -> bool:
	if is_over or potion_count == 0 or player.health == max_health:
		return false
	potion_count -= 1
	player.health = mini(player.health + POTION_HEAL, max_health)
	logged.emit("İksir içtin.")
	item_taken.emit()
	_end_turn()
	return true


## Burns every monster in sight, so it is worth waiting for a crowd.
func use_scroll() -> bool:
	var targets := monsters.filter(func(monster): return visible_cells.has(monster.cell))
	if is_over or scroll_count == 0 or targets.is_empty():
		return false
	scroll_count -= 1
	logged.emit("Parşömen gördüğün herkesi yaktı.")
	scroll_used.emit()
	for monster in targets:
		_hurt_monster(monster, SCROLL_DAMAGE)
	_end_turn()
	return true


func monster_at(cell: Vector2i) -> Actor:
	for monster in monsters:
		if monster.cell == cell:
			return monster
	return null


func to_save() -> Dictionary:
	return {
		"version": 1, "seed": run_seed, "depth": depth,
		"health": player.health, "max_health": max_health, "power": player.power,
		"potions": potion_count, "scrolls": scroll_count,
	}


func from_save(data: Dictionary) -> void:
	_reset(int(data.get("seed", 0)))
	max_health = maxi(int(data.get("max_health", START_HEALTH)), 1)
	player.health = clampi(int(data.get("health", max_health)), 1, max_health)
	player.power = maxi(int(data.get("power", START_POWER)), 1)
	potion_count = maxi(int(data.get("potions", 0)), 0)
	scroll_count = maxi(int(data.get("scrolls", 0)), 0)
	depth = clampi(int(data.get("depth", 1)), 1, LAST_FLOOR) - 1
	descend()


func _build_grid() -> void:
	_grid.region = Rect2i(Vector2i.ZERO, SIZE)
	_grid.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_NEVER
	_grid.update()
	for y in SIZE.y:
		for x in SIZE.x:
			var cell := Vector2i(x, y)
			_grid.set_point_solid(cell, not map.is_floor(cell))


func _populate() -> void:
	monsters.clear()
	items.clear()
	# The first room is safe. One room gets the chest, so exploring pays off.
	var rooms := map.rooms.slice(1)
	var chest_room: Rect2i = rooms[_rng.randi_range(0, maxi(rooms.size() - 2, 0))]
	for room in rooms:
		if room == chest_room:
			items[_free_cell(room)] = "chest"
		elif _rng.randf() < 0.55:
			items[_free_cell(room)] = "potion" if _rng.randf() < 0.6 else "scroll"
		for i in _rng.randi_range(0, 1 + (depth + 1) / 3):
			_add_monster(_free_cell(room))


func _free_cell(room: Rect2i) -> Vector2i:
	while true:
		var cell := Vector2i(
				_rng.randi_range(room.position.x, room.end.x - 1),
				_rng.randi_range(room.position.y, room.end.y - 1))
		if cell != map.stairs and not items.has(cell) and monster_at(cell) == null:
			return cell
	return room.position


func _add_monster(cell: Vector2i) -> void:
	var kinds := KINDS.filter(func(kind): return kind.first_floor <= depth)
	var kind: MonsterKind = kinds[_rng.randi_range(0, kinds.size() - 1)]
	monsters.append(Actor.new(cell, kind.health + (depth - 1) * 2, kind.power + depth / 2, kind))


func _hurt_monster(monster: Actor, amount: int) -> void:
	monster.is_awake = true
	monster.health -= amount
	attacked.emit(player, monster, amount)
	if monster.health <= 0:
		monsters.erase(monster)
		logged.emit("%s öldü." % monster.kind.title)
		monster_defeated.emit()


func _pick_up_item() -> void:
	if not items.has(player.cell):
		return
	match items[player.cell]:
		"potion":
			potion_count += 1
			logged.emit("İksir buldun.")
		"scroll":
			scroll_count += 1
			logged.emit("Ateş parşömeni buldun.")
		"chest":
			max_health += CHEST_HEALTH
			player.health += CHEST_HEALTH
			player.power += CHEST_POWER
			logged.emit("Sandıktan güç çıktı: can +%d, güç +%d." % [CHEST_HEALTH, CHEST_POWER])
	items.erase(player.cell)
	item_taken.emit()


func _use_stairs() -> void:
	if depth < LAST_FLOOR:
		descend()
		return
	is_over = true
	_look_around()
	logged.emit("Elmas senin!")
	finished.emit(true)


func _end_turn() -> void:
	_look_around()
	for monster in monsters:
		if monster.is_awake:
			_act(monster)
		elif visible_cells.has(monster.cell):
			# It wakes up now and moves next turn, so you always see it first.
			monster.is_awake = true
			logged.emit("%s seni gördü." % monster.kind.title)
		if is_over:
			return


func _act(monster: Actor) -> void:
	monster.turns_waited += 1
	if monster.turns_waited < monster.kind.turns_per_step:
		return
	monster.turns_waited = 0
	var path := _grid.get_id_path(monster.cell, player.cell)
	if path.size() == 2:
		_monster_attacks(monster)
		return
	var next := path[1]
	if _rng.randf() < monster.kind.wander_chance:
		next = monster.cell + DIRECTIONS[_rng.randi_range(0, 3)]
	if map.is_floor(next) and monster_at(next) == null and next != player.cell:
		monster.cell = next


func _monster_attacks(monster: Actor) -> void:
	player.health = maxi(player.health - monster.power, 0)
	attacked.emit(monster, player, monster.power)
	logged.emit("%s sana %d hasar verdi." % [monster.kind.title, monster.power])
	if player.health == 0:
		is_over = true
		logged.emit("%d. katta öldün." % depth)
		finished.emit(false)


func _look_around() -> void:
	visible_cells.clear()
	for y in range(-SIGHT, SIGHT + 1):
		for x in range(-SIGHT, SIGHT + 1):
			var cell := player.cell + Vector2i(x, y)
			if Vector2(x, y).length() <= SIGHT + 0.5 and map.can_see(player.cell, cell):
				visible_cells[cell] = true
				explored_cells[cell] = true
`,
        'board.gd': R`
class_name Board
extends Node2D
## Draws a GameModel. Never changes it.

const CELL := 16
const SHEET := preload("res://assets/sprites/dungeon_packed.png")
const GEM_SHEET := preload("res://assets/sprites/tilemap_packed.png")
const GEM_AREA := Rect2(126, 54, 18, 18)
const COLUMNS := 12
# Picture numbers on the sheet, counted from the top left.
const FLOORS: Array[int] = [48, 48, 48, 49]
const WALL := 40
const STAIRS := 39
const PLAYER := 112
const ITEMS := {"potion": 115, "scroll": 107, "chest": 89}
const WALL_TOP := Color(0.42, 0.32, 0.55)
const REMEMBERED := Color(0.42, 0.4, 0.55)
const MOVE_SPEED := 160.0
const NUMBER_TIME := 0.7

var model: GameModel

# Where each actor is drawn. It slides toward the actor's real cell.
var _shown: Dictionary[Actor, Vector2] = {}
var _flash: Dictionary[Actor, float] = {}
var _numbers: Array[Dictionary] = []


func setup(p_model: GameModel) -> void:
	model = p_model
	model.attacked.connect(_on_attacked)
	model.floor_changed.connect(_on_floor_changed)


func _process(delta: float) -> void:
	if model == null or model.player == null:
		return
	for actor: Actor in model.monsters + [model.player]:
		var target := Vector2(actor.cell * CELL)
		_shown[actor] = _shown.get(actor, target).move_toward(target, MOVE_SPEED * delta)
		_flash[actor] = maxf(_flash.get(actor, 0.0) - delta, 0.0)
	for number in _numbers:
		number.age += delta
	_numbers = _numbers.filter(func(number): return number.age < NUMBER_TIME)
	$Camera.position = _shown[model.player] + Vector2.ONE * CELL / 2.0
	queue_redraw()


func _draw() -> void:
	if model == null or model.map == null:
		return
	for cell in model.explored_cells:
		var light := Color.WHITE if model.visible_cells.has(cell) else REMEMBERED
		if model.map.is_floor(cell):
			# The hash picks the same picture for a cell every frame.
			_draw_picture(cell * CELL, FLOORS[hash(cell) % FLOORS.size()], light)
		elif model.map.is_floor(cell + Vector2i.DOWN):
			_draw_picture(cell * CELL, WALL, light)
		else:
			draw_rect(Rect2(cell * CELL, Vector2.ONE * CELL), WALL_TOP * light)
	if model.explored_cells.has(model.map.stairs):
		_draw_exit(model.map.stairs * CELL)
	for cell in model.items:
		if model.explored_cells.has(cell):
			var light := Color.WHITE if model.visible_cells.has(cell) else REMEMBERED
			_draw_picture(cell * CELL, ITEMS[model.items[cell]], light)
	for monster in model.monsters:
		if model.visible_cells.has(monster.cell):
			_draw_actor(monster, monster.kind.picture)
	_draw_actor(model.player, PLAYER)
	for number in _numbers:
		var place: Vector2 = number.place - Vector2(0.0, number.age * 14.0)
		draw_string_outline(ThemeDB.fallback_font, place, number.text, HORIZONTAL_ALIGNMENT_CENTER, CELL, 9, 3, Color.BLACK)
		draw_string(ThemeDB.fallback_font, place, number.text, HORIZONTAL_ALIGNMENT_CENTER, CELL, 9, number.color)


func _draw_exit(at: Vector2) -> void:
	if model.depth < GameModel.LAST_FLOOR:
		_draw_picture(at, STAIRS)
	else:
		draw_texture_rect_region(GEM_SHEET, Rect2(at, Vector2.ONE * CELL), GEM_AREA)


func _draw_actor(actor: Actor, picture: int) -> void:
	var light := Color(3.0, 3.0, 3.0) if _flash.get(actor, 0.0) > 0.0 else Color.WHITE
	var at: Vector2 = _shown.get(actor, Vector2(actor.cell * CELL))
	_draw_picture(at, picture, light)
	if actor.kind != null and not actor.is_awake:
		draw_string(ThemeDB.fallback_font, at + Vector2(10, 4), "z", HORIZONTAL_ALIGNMENT_LEFT, -1, 8, Color.WHITE)


func _draw_picture(at: Vector2, picture: int, light: Color = Color.WHITE) -> void:
	var on_sheet := Vector2(picture % COLUMNS, picture / COLUMNS) * CELL
	draw_texture_rect_region(SHEET, Rect2(at, Vector2.ONE * CELL), Rect2(on_sheet, Vector2.ONE * CELL), light)


func _on_attacked(attacker: Actor, target: Actor, amount: int) -> void:
	# Lean into the target. _process slides the attacker back.
	var place := Vector2(target.cell * CELL)
	_shown[attacker] = Vector2(attacker.cell * CELL).move_toward(place, 7.0)
	_flash[target] = 0.12
	var color := Color(1.0, 0.45, 0.4) if target == model.player else Color.WHITE
	_numbers.append({"text": str(amount), "place": place, "age": 0.0, "color": color})


func _on_floor_changed() -> void:
	_shown.clear()
	_flash.clear()
	_numbers.clear()
	$Camera.position = Vector2(model.player.cell * CELL) + Vector2.ONE * CELL / 2.0
	$Camera.reset_smoothing()
`,
        'game.gd': R`
extends Node2D

const DIRECTIONS := {
	"move_left": Vector2i.LEFT,
	"move_right": Vector2i.RIGHT,
	"move_up": Vector2i.UP,
	"move_down": Vector2i.DOWN,
}
const LOG_LINES := 3

var _model := GameModel.new()
var _log: Array[String] = []


func _ready() -> void:
	_model.logged.connect(_on_logged)
	_model.attacked.connect(_on_attacked)
	_model.monster_defeated.connect($Sounds/Defeat.play)
	_model.item_taken.connect($Sounds/Item.play)
	_model.scroll_used.connect($Sounds/Fire.play)
	_model.floor_changed.connect(_on_floor_changed)
	_model.finished.connect(_on_finished)
	$Board.setup(_model)
	var saved := DungeonSave.read()
	if saved.is_empty():
		_start_new_run()
	else:
		_model.from_save(saved)
		_refresh()


func _unhandled_input(event: InputEvent) -> void:
	if _model.is_over:
		if event.is_action_pressed("ui_accept"):
			_start_new_run()
		return
	if _play_turn(event):
		_refresh()


## Returns true if the key used a turn.
func _play_turn(event: InputEvent) -> bool:
	for action: String in DIRECTIONS:
		if event.is_action_pressed(action, true):
			return _model.try_step(DIRECTIONS[action])
	if event.is_action_pressed("wait_turn"):
		return _model.wait_turn()
	if event.is_action_pressed("use_potion"):
		return _model.use_potion()
	if event.is_action_pressed("use_scroll"):
		return _model.use_scroll()
	return false


func _start_new_run() -> void:
	_log.clear()
	%EndLabel.text = ""
	_model.start(randi())
	_refresh()


func _refresh() -> void:
	%StatsLabel.text = "Kat %d / %d   Can %d / %d   Güç %d" % [
			_model.depth, GameModel.LAST_FLOOR, _model.player.health, _model.max_health, _model.player.power]
	%PackLabel.text = "[1] İksir %d   [2] Parşömen %d" % [_model.potion_count, _model.scroll_count]
	%LogLabel.text = "\n".join(_log)


func _on_logged(text: String) -> void:
	_log.append(text)
	if _log.size() > LOG_LINES:
		_log.pop_front()


func _on_attacked(_attacker: Actor, target: Actor, _amount: int) -> void:
	if target == _model.player:
		$Sounds/Hurt.play()
	else:
		$Sounds/Hit.play()


func _on_floor_changed() -> void:
	DungeonSave.write(_model.to_save())
	if _model.depth > 1:
		$Sounds/Stairs.play()


func _on_finished(has_won: bool) -> void:
	# A finished run cannot be continued.
	DungeonSave.erase()
	if has_won:
		%EndLabel.text = "Elması aldın, kazandın!\nEnter: yeni zindan"
		$Sounds/Win.play()
	else:
		%EndLabel.text = "%d. katta öldün.\nEnter: yeni zindan" % _model.depth
		$Sounds/Lose.play()
`,
        'dungeon_save.gd': R`
class_name DungeonSave
extends RefCounted
## Keeps the run between sessions. Never trusts the file blindly.

const PATH := "user://dungeon.json"


static func read() -> Dictionary:
	if not FileAccess.file_exists(PATH):
		return {}
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(PATH)) != OK or json.data is not Dictionary:
		return {}
	return json.data


static func write(data: Dictionary) -> void:
	var file := FileAccess.open(PATH, FileAccess.WRITE)
	if file == null:
		push_error("Kayıt yazılamadı: %s" % error_string(FileAccess.get_open_error()))
		return
	file.store_string(JSON.stringify(data))


static func erase() -> void:
	if FileAccess.file_exists(PATH):
		DirAccess.remove_absolute(PATH)
`,
      },
      ek: [
        'Envanter dersindeki modülü bağla, taşıyabildiğin eşya sınırlı olsun',
        'Kapı ve anahtar (kilit çözülebilir mi? testini yaz)',
        'Menzilli canavar: can_see hazır, onu kullan',
        'Aynı günde herkese aynı zindan: tarihi tohum yap',
      ],
    },

    {
      id: 'bitir',
      ad: 'Bitir',
      renk: '#b8860b',
      bolum: 'o',
      ozet: 'Platform, arena ya da koloniden birini seçiyorsun. Başı ve sonu olan, donmayan, çift tıklayınca açılan bir oyun oluyor.',
      ogren: [
        'Bir oyunu bitmiş yapan parçalar',
        'Profiler ile en yavaş kareyi bulmak',
        'Tek komutla dışa aktarmak',
        'Yeni özellik eklememek',
      ],
      sahne: {
        'colony.tscn': [
          'Colony',
          'Control',
          {
            script: 'colony.gd',
            offset_right: 1152,
            offset_bottom: 648,
            theme: TEMA,
            not: 'Ana sahne. Theme: düğme renkleri burada, bütün düğmelere geçiyor',
          },
          [
            gok(),
            [
              'VillageView',
              'Node2D',
              { tek: true, script: 'village_view.gd', position: [0, 456], not: 'Benzersiz ad, konum (0, 456)' },
            ],
            [
              'Night',
              'ColorRect',
              {
                tek: true,
                offset_right: 1152,
                offset_bottom: 648,
                mouse_filter: 2,
                color: { ham: 'Color(0.06, 0.07, 0.18, 1)' },
                modulate: { ham: 'Color(1, 1, 1, 0)' },
                not: 'Benzersiz ad, bütün ekran, Mouse Filter: Ignore, Modulate saydam',
              },
            ],
            [
              'Menu',
              'VBoxContainer',
              { tek: true, position: [40, 40], 'theme_override_constants/separation': 12, not: 'Benzersiz ad' },
              [
                ['Title', 'Label', { text: 'Küçük koloni', ...yazi({}, ''), tek: false }],
                [
                  'GoalLabel',
                  'Label',
                  {
                    text: 'Kış 30 gün sonra geliyor. O güne kadar nehrin üstüne köprüyü kur.\nHerkesi doyur, köyü büyüt, fareleri kapıda tut.',
                    ...yazi({}, ''),
                    tek: false,
                  },
                ],
                ['RecordLabel', 'Label', yazi()],
                ['StartButton', 'Button', { tek: true, text: 'Başla', not: 'Benzersiz ad' }],
              ],
            ],
            [
              'Play',
              'Control',
              { tek: true, offset_right: 1152, offset_bottom: 420, not: 'Benzersiz ad' },
              [
                [
                  'StatsPanel',
                  'PanelContainer',
                  { offset_left: 24, offset_top: 14, offset_right: 1128, offset_bottom: 62 },
                  [['StatsLabel', 'Label', yazi()]],
                ],
                [
                  'PlanPanel',
                  'PanelContainer',
                  { offset_left: 24, offset_top: 74, offset_right: 480, offset_bottom: 340 },
                  [
                    [
                      'Rows',
                      'VBoxContainer',
                      {},
                      [
                        ['WeatherLabel', 'Label', yazi()],
                        ['RaidLabel', 'Label', yazi()],
                        ...[['Farmers'], ['Guards']].map(([a]) => [
                          a + 'Row',
                          'HBoxContainer',
                          {},
                          [
                            [
                              a + 'Label',
                              'Label',
                              yazi({ custom_minimum_size: [150, 0] }, 'Benzersiz ad, en az 150 geniş'),
                            ],
                            ...[
                              ['Minus', '-'],
                              ['Plus', '+'],
                            ].map(([b, t]) => [
                              a + b,
                              'Button',
                              { tek: true, text: t, custom_minimum_size: [56, 40], not: 'Benzersiz ad, en az 56×40' },
                            ]),
                          ],
                        ]),
                        ['WoodLabel', 'Label', yazi()],
                        ['ForecastLabel', 'Label', yazi()],
                      ],
                    ],
                  ],
                ],
                [
                  'BuildGrid',
                  'GridContainer',
                  {
                    columns: 2,
                    offset_left: 600,
                    offset_top: 74,
                    offset_right: 1128,
                    offset_bottom: 226,
                    not: 'Columns: 2',
                  },
                  ['Home', 'Bakery', 'Tower', 'Bridge'].map(a => [
                    a + 'Button',
                    'Button',
                    { tek: true, custom_minimum_size: [262, 72], not: 'Benzersiz ad, en az 262×72' },
                  ]),
                ],
                [
                  'DayButton',
                  'Button',
                  {
                    tek: true,
                    text: 'Günü bitir',
                    offset_left: 600,
                    offset_top: 238,
                    offset_right: 1128,
                    offset_bottom: 290,
                    not: 'Benzersiz ad',
                  },
                ],
                [
                  'MessageLabel',
                  'Label',
                  yazi({ offset_left: 600, offset_top: 302, offset_right: 1128, offset_bottom: 336 }),
                ],
              ],
            ],
            [
              'Result',
              'VBoxContainer',
              { tek: true, position: [40, 40], 'theme_override_constants/separation': 12, not: 'Benzersiz ad' },
              [
                ['ResultLabel', 'Label', yazi()],
                ['BestLabel', 'Label', yazi()],
                ['AgainButton', 'Button', { tek: true, text: 'Yeniden başla', not: 'Benzersiz ad' }],
              ],
            ],
            ['PerfMeter', 'Label', { script: 'perf_meter.gd', ...yazi({ position: [820, 606] }, ''), tek: false }],
            [
              'Sounds',
              'Node',
              {},
              [
                ['Click', 'hit.wav', -14],
                ['Build', 'stomp.wav', -4],
                ['Good', 'coin.wav', -6],
                ['Bad', 'hurt.wav', -2],
                ['Win', 'win.wav', 0],
                ['Lose', 'death.wav', 0],
              ].map(([a, dosya, db]) => [
                a,
                'AudioStreamPlayer',
                { stream: { dosya }, volume_db: db, not: `Stream: ${dosya}, Volume dB ${db}` },
              ]),
            ],
          ],
        ],
      },
      adim: [
        {
          ad: 'Birini seç',
          m: R`
Üç adayın var:

- **Platform oyunu:** Örneği "Platform oyunu" projesinde.
- **Arena nişancı:** Örneği "Arena nişancı" projesinde.
- **Küçük koloni:** Uygulamada oynadığın köyün büyütülmüş Godot hali, bütün kodu bu sayfada.

En çok hangisini yeniden açmak istiyorsan onu seç, en havalı olanı değil. Sözünü [[README.md]] dosyasının ilk satırına yaz. Altına "olmayacaklar" listesini koy.`,
          k: ['Söz ve olmayacaklar listesi README.md içinde', 'Seçtiğin oyun F5 ile hatasız açılıyor'],
        },
        {
          ad: 'Koloninin kuralları',
          m: R`
Platform ya da arenayı seçtiysen bu adımı ve sonrakini geç.

[[village.gd]] köyün bütün kurallarını tutuyor, ekranda ne göründüğünü bilmiyor. Üç iş var: tarla yemek veriyor, orman odun veriyor, bekçi fareleri durduruyor. Köprü bitince kazanıyorsun, 30 gün dolunca ya da köy aç kalınca kaybediyorsun.

[[preview()]] yarını hesaplıyor. Ekrandaki tahmin de [[end_day()]] de onu çağırıyor. İki ayrı hesap yazsaydık birini değiştirip öbürünü unutabilirdik, oyuncu da yanlış tahmine bakardı.

İlk halinde köprü ve fare yoktu, 30 gün dayanman yetiyordu. Düğmelere rastgele basan bir test oyuncusu 200 oyunun 185'ini kazandı. Yani ne seçtiğinin bir önemi yoktu. Köprü bunu değiştirdi: odunu eve verirsen büyürsün, köprüye verirsen yaklaşırsın.

Şimdi 300'er oyunda durum şu:

- **Rastgele basan** hiç kazanamıyor.
- **Herkesi hep yarı yarıya bölen** yaklaşık %40 kazanıyor.
- **Bekçi koymayan** yaklaşık %55 kazanıyor.
- **Hava ve fareye bakıp plan yapan** %85-90 kazanıyor.

Fiyatlarla oynarsan bu dört oyuncuyu sen de dene. Aradaki fark kapanıyorsa kararların önemi azalmıştır.`,
          k: [
            'Ekrandaki tahmin ertesi gün hep doğru çıkıyor',
            'Köprüye çok erken başlayıp kaybettiğin bir oyun oldu',
            'Bir fiyatı değiştirip iki farklı planla yeniden denedin',
          ],
          kod: ['village.gd'],
        },
        {
          ad: 'Koloninin ekranı',
          m: R`
[[colony.tscn]]'yi kur ve ana sahne yap. Evleri, köylüleri ve nehri [[village_view.gd]] çiziyor, o da köye sadece bakıyor.

Tarla sayısını artırınca bir köylü ormandan tarlaya yürüyor. Bekçiler solda, farelerin geldiği yerde duruyor. Baskın günü fareler sabahtan görünüyor, fırtınada yağmur yağıyor. Oyuncu yazıları okumadan da günün nasıl geçeceğini anlasın.`,
          k: [
            'Eksi ve artıya basınca köylüler yer değiştiriyor',
            'Köprünün her parçası nehirde görünüyor',
            'village_view.gd köyde hiçbir sayıyı değiştirmiyor',
          ],
          kod: ['village_view.gd'],
        },
        {
          ad: 'Başı ve sonu olsun',
          m: R`
Üç ekran lazım: **başlangıç**, **oyun**, **sonuç**. Sonuçtan yeniden oyuna dönülsün.

Örnekte üçü de aynı sahnede duruyor, [[_show]] sadece birini görünür yapıyor. Yeniden başlayınca eski köyü temizlemeye çalışmıyoruz, yenisini kuruyoruz. Böylece dünden kalan bir sayı unutulmuyor.

Sonuç ekranı en hızlı köprünü de yazıyor. [[colony_record.gd]] onu saklıyor, dosya yoksa ya da bozuksa oyun yine açılıyor.`,
          k: [
            'Oyunu fareyle baştan sona oynadın',
            'Üç kez üst üste yeniden başlattın, her seferinde aynı sayılarla başladı',
            'Hem kazanınca hem kaybedince sonuç ekranı geliyor',
          ],
          kod: ['colony.gd', 'colony_record.gd'],
        },
        {
          ad: 'Kapıyı kapat',
          m: R`
Bugünden sonra **yeni özellik yok**. Aklına gelen her şeyi olmayacaklar listesine yaz.

Kalan işleri üçe ayır: oyunu bozanlar, oyuncuyu şaşırtanlar, güzel olurdu dediklerin. İlk grubu bitir, ikinciden üç tane seç, üçüncüye dokunma.

Ses yoksa şimdi ekle: düğme, iyi haber, kötü haber. Üç ses yeter. Kenney'nin ücretsiz ses paketleri işini görür. Koloni örneğinde altı ses var, [[Sounds]] altında duruyorlar.`,
          k: ['Bilinen çökme kalmadı', 'Üç ses çalıyor', 'Listeye yazıp yapmadığın en az bir güzel fikir var'],
        },
        {
          ad: 'Ölç, sonra hızlandır',
          m: R`
[[perf_meter.gd]]'yi bir Label'a tak. Son bir saniyenin ortalama ve **en uzun** karesini yazıyor. En kalabalık yerde bak.

En uzun kare 16,7 ms'yi geçiyorsa: Hata Ayıklayıcı (Debugger) → **Profiler** → Başlat (Start). Oyunu oynat, grafikte sivrilen yere tıkla. Altta o karede hangi fonksiyonun ne kadar sürdüğü yazar. En üsttekini düzelt, yeniden ölç.

Geçmiyorsa hiçbir şeyi hızlandırma. Bu adım bitti.`,
          k: [
            'En kalabalık anda en uzun kareyi not ettin',
            "Profiler'da en pahalı fonksiyonun adını gördün",
            'Bir şey değiştirdiysen öncesi ve sonrası yazılı',
          ],
          kod: ['perf_meter.gd'],
        },
        {
          ad: 'Dışarı çıkar',
          m: R`
Proje → Dışa Aktar'dan **Windows Desktop** ayarını ekle. İlk seferde "Oyununu dışarı çıkar" görevindeki adımlara bak.

Ayar bir kez durunca pencereyi açmana gerek yok. Proje klasöründe terminal aç, [[build]] klasörünü oluştur ve şunu yaz:

[[godot --headless --export-release "Windows Desktop" build/oyunum.exe]]

Tırnak içindeki ad, dışa aktarma penceresindeki adla aynı olmalı. [[godot]] tanınmıyorsa Godot.exe'nin tam yolunu yaz.

Ölçüm yazısını oyuncu görmesin: örnek, dışa aktarılan son sürümde kendini gizliyor.`,
          k: [
            'Oyun Godot kapalıyken açılıyor',
            'Tek komutla yeni sürüm aldın',
            'Ölçüm yazısı oyuncunun sürümünde görünmüyor',
          ],
        },
        {
          ad: 'Birine ver',
          m: R`
Oyunu bir kişiye ver ve **ağzını açma**. İlk dakikada ne yaptığını yaz.

Oyunu oynadıktan sonra ona "Bu oyun neyle ilgiliydi?" diye sor. Cevabı senin cümlene benziyorsa sözünü tutmuşsun. Benzemiyorsa ya oyunu ya cümleyi değiştir.

En çok takıldığı **bir** yeri düzelt, sürümü [[1.0.0]] yap ve bırak. Bitti.`,
          k: ['Bir kişi yardımsız sona ulaştı', 'Oyunu kendi cümlesiyle anlattı', 'Sürüm 1.0.0'],
        },
      ],
      kod: {
        'village.gd': R`
class_name Village
extends RefCounted
## Rules of the village. Knows nothing about buttons or labels.

const LAST_DAY := 30
const MIN_PEOPLE := 2
const MAX_HOMES := 7
const HOME_ROOM := 2
const HARVEST := 3
const BAKERY_BONUS := 1
const TOWER_GUARDS := 2
const FOOD_PER_RAT := 4
const FIRST_RAID := 5
const RAID_GAP := 4
const STORM_CHANCE := 0.2
const BRIDGE_PARTS := 5
const COSTS: Dictionary[String, int] = {"home": 6, "bakery": 14, "tower": 10, "bridge": 18}

var day: int = 1
var people: int = 4
var homes: int = 2
var food: int = 10
var wood: int = 0
var bridge: int = 0
var has_bakery: bool = false
var has_tower: bool = false
var hungry: int = 0
var next_raid: int = FIRST_RAID
var storm_today: bool = false
var storm_tomorrow: bool = false

var _rng := RandomNumberGenerator.new()


func _init(weather_seed: int = 0) -> void:
	if weather_seed == 0:
		_rng.randomize()
	else:
		_rng.seed = weather_seed


func can_build(what: String) -> bool:
	if wood < COSTS[what]:
		return false
	match what:
		"home":
			return homes < MAX_HOMES
		"bakery":
			return not has_bakery
		"tower":
			return not has_tower
	return bridge < BRIDGE_PARTS


func build(what: String) -> bool:
	if not can_build(what):
		return false
	wood -= COSTS[what]
	match what:
		"home":
			homes += 1
		"bakery":
			has_bakery = true
		"tower":
			has_tower = true
		"bridge":
			bridge += 1
	return true


## What this plan brings tonight. end_day uses it too, so the forecast never lies.
func preview(farmers: int, guards: int) -> Dictionary[String, int]:
	var choppers := people - farmers - guards
	var per_farmer := HARVEST + (BAKERY_BONUS if has_bakery else 0)
	var harvest := 0 if storm_today else farmers * per_farmer
	var stolen := mini(loose_rats(guards) * FOOD_PER_RAT, food + harvest)
	return {
		"harvest": harvest,
		"stolen": stolen,
		"wood": choppers / 2 if storm_today else choppers,
		"food": food + harvest - stolen - people,
	}


func end_day(farmers: int, guards: int) -> void:
	farmers = clampi(farmers, 0, people)
	guards = clampi(guards, 0, people - farmers)
	var result := preview(farmers, guards)
	wood += result.wood
	food = maxi(result.food, 0)
	hungry = maxi(-result.food, 0)
	if hungry > 0:
		people -= 1
	elif people < homes * HOME_ROOM:
		people += 1
	if is_raid_today():
		next_raid += RAID_GAP
	day += 1
	storm_today = storm_tomorrow
	storm_tomorrow = _rng.randf() < STORM_CHANCE


func is_raid_today() -> bool:
	return day == next_raid


## How many rats come with the next raid. They grow in number.
func rat_count() -> int:
	return 2 + next_raid / 4


func loose_rats(guards: int) -> int:
	if not is_raid_today():
		return 0
	return maxi(rat_count() - guards - (TOWER_GUARDS if has_tower else 0), 0)


func is_won() -> bool:
	return bridge == BRIDGE_PARTS


func is_lost() -> bool:
	return not is_won() and (people <= MIN_PEOPLE or day > LAST_DAY)
`,
        'village_view.gd': R`
class_name VillageView
extends Node2D
## Draws the village. Reads the numbers, never changes them.

const GROUND := preload("res://assets/sprites/tilemap_packed.png")
const PEOPLE := preload("res://assets/sprites/dungeon_packed.png")
const FACES: Array[int] = [84, 85, 86, 87, 88, 98, 99, 100, 112]
const SIZE := 36.0
const WALK_SPEED := 8.0
# Columns where things stand, counted in tiles.
const TOWER_X := 4.3
const HOMES_X := 5.6
const BAKERY_X := 13.4
const FIELD_X := 15.0
const FOREST_X := 19.3
const RIVER_X := 24
const RIVER_WIDTH := 5

var village: Village
var farmers: int = 0
var guards: int = 0

var _walkers: Array[Vector2] = []
var _time: float = 0.0


func _process(delta: float) -> void:
	if village == null:
		return
	_time += delta
	while _walkers.size() < village.people:
		_walkers.append(Vector2(HOMES_X, 1.05))
	_walkers.resize(village.people)
	for i in _walkers.size():
		_walkers[i] = _walkers[i].move_toward(_work_place(i), WALK_SPEED * delta)
	queue_redraw()


func _draw() -> void:
	_draw_ground()
	if village == null:
		return
	for i in village.homes:
		_draw_house(Vector2(HOMES_X + i * 1.1, 0), 47, 150)
	if village.has_bakery:
		_draw_house(Vector2(BAKERY_X, 0), 13, 130)
	if village.has_tower:
		_draw_person(29, Vector2(TOWER_X, -1))
		_draw_person(40, Vector2(TOWER_X, 0))
		_draw_person(40, Vector2(TOWER_X, 1))
	for i in 5:
		_draw_tile(125, Vector2(FIELD_X + i * 0.75, 1))
		_draw_tile(126, Vector2(FOREST_X + i * 0.85, 1))
	if village.is_raid_today():
		for i in village.rat_count():
			_draw_person(123, Vector2(i * 0.45, 1.1 + sin(_time * 9.0 + i) * 0.04))
	for i in _walkers.size():
		var is_walking := _walkers[i] != _work_place(i)
		var hop := absf(sin(_time * 12.0 + i)) * 0.12 if is_walking else 0.0
		_draw_person(FACES[i % FACES.size()], _walkers[i] - Vector2(0.0, hop))
	if village.storm_today:
		_draw_rain()


func _draw_ground() -> void:
	for x in 32:
		var is_river := x >= RIVER_X and x < RIVER_X + RIVER_WIDTH
		_draw_tile(33 if is_river else 22, Vector2(x, 2))
		for y in range(3, 6):
			_draw_tile(73 if is_river else 122, Vector2(x, y))
	if village != null:
		for i in village.bridge:
			_draw_tile(146, Vector2(RIVER_X + i, 1.95))


## The first people farm, the next ones guard, the rest cut wood.
func _work_place(i: int) -> Vector2:
	if village.is_won():
		return Vector2(RIVER_X + RIVER_WIDTH + 0.1 + i * 0.15, 1.05)
	if i < farmers:
		return Vector2(FIELD_X - 0.1 + i * 3.4 / maxi(farmers, 5), 1.05)
	if i < farmers + guards:
		return Vector2(TOWER_X + 0.3 + (i - farmers) * 0.5, 1.05)
	var choppers := maxi(village.people - farmers - guards, 4)
	return Vector2(FOREST_X - 0.1 + (i - farmers - guards) * 4.0 / choppers, 1.05)


func _draw_house(at: Vector2, roof: int, door: int) -> void:
	_draw_tile(roof, at)
	_draw_tile(door, at + Vector2.DOWN)


func _draw_rain() -> void:
	draw_rect(Rect2(0, -456, 1152, 648), Color(0.1, 0.14, 0.3, 0.35))
	for i in 90:
		var x := fposmod(i * 97.0 - _time * 120.0, 1180.0)
		var y := fposmod(i * 53.0 + _time * 700.0, 560.0) - 456.0
		draw_line(Vector2(x, y), Vector2(x - 4.0, y + 18.0), Color(0.8, 0.9, 1.0, 0.7), 2.0)


func _draw_tile(picture: int, at: Vector2) -> void:
	_draw_picture(GROUND, 20, 18, picture, at)


func _draw_person(picture: int, at: Vector2) -> void:
	_draw_picture(PEOPLE, 12, 16, picture, at)


func _draw_picture(sheet: Texture2D, columns: int, cell: int, picture: int, at: Vector2) -> void:
	var on_sheet := Vector2(picture % columns, picture / columns) * cell
	draw_texture_rect_region(sheet, Rect2(at * SIZE, Vector2.ONE * SIZE), Rect2(on_sheet, Vector2.ONE * cell))
`,
        'colony.gd': R`
class_name Colony
extends Control
## Three screens and one village. Restarting means a new Village.

var village: Village
var farmers: int = 0
var guards: int = 0

@onready var _build_buttons: Dictionary[String, Button] = {
	"home": %HomeButton,
	"bakery": %BakeryButton,
	"tower": %TowerButton,
	"bridge": %BridgeButton,
}


func _ready() -> void:
	%StartButton.pressed.connect(start)
	%AgainButton.pressed.connect(start)
	%DayButton.pressed.connect(_on_day_pressed)
	%FarmersMinus.pressed.connect(_change_farmers.bind(-1))
	%FarmersPlus.pressed.connect(_change_farmers.bind(1))
	%GuardsMinus.pressed.connect(_change_guards.bind(-1))
	%GuardsPlus.pressed.connect(_change_guards.bind(1))
	for what in _build_buttons:
		_build_buttons[what].pressed.connect(_on_build_pressed.bind(what))
	%RecordLabel.text = _record_text()
	_show(%Menu)


func start() -> void:
	village = Village.new()
	farmers = 2
	guards = 0
	%VillageView.village = village
	%MessageLabel.text = "Boşta kalan herkes odun keser."
	$Sounds/Click.play()
	_show(%Play)
	_refresh()


func _change_farmers(amount: int) -> void:
	farmers = clampi(farmers + amount, 0, village.people - guards)
	$Sounds/Click.play()
	_refresh()


func _change_guards(amount: int) -> void:
	guards = clampi(guards + amount, 0, village.people - farmers)
	$Sounds/Click.play()
	_refresh()


func _on_build_pressed(what: String) -> void:
	if not village.build(what):
		return
	$Sounds/Build.play()
	if village.is_won():
		_finish("Köprü %d. günde bitti. %d kişi karşıya geçti." % [village.day, village.people])
		return
	_refresh()


func _on_day_pressed() -> void:
	var plan := village.preview(farmers, guards)
	var people_before := village.people
	village.end_day(farmers, guards)
	if village.is_lost():
		_finish(_loss_text())
		return
	# Somebody may have left, so the plan has to fit the village again.
	guards = mini(guards, village.people)
	farmers = mini(farmers, village.people - guards)
	%MessageLabel.text = _day_text(plan, village.people - people_before)
	if village.hungry > 0 or plan.stolen > 0:
		$Sounds/Bad.play()
	else:
		$Sounds/Good.play()
	_fade_night()
	_refresh()


func _day_text(plan: Dictionary[String, int], change: int) -> String:
	if village.hungry > 0:
		return "%d kişi aç yattı, biri köyden gitti." % village.hungry
	if plan.stolen > 0:
		return "Fareler %d yemek götürdü." % plan.stolen
	if change > 0:
		return "Köye biri taşındı."
	return "Herkes doydu."


func _loss_text() -> String:
	if village.people <= Village.MIN_PEOPLE:
		return "Köy %d. günde açlıktan dağıldı." % (village.day - 1)
	return "Kış geldi, köprünün %d parçası eksik kaldı." % (Village.BRIDGE_PARTS - village.bridge)


func _finish(message: String) -> void:
	%ResultLabel.text = message
	if village.is_won():
		$Sounds/Win.play()
		if ColonyRecord.submit(village.day):
			%ResultLabel.text += "\nYeni rekor!"
	else:
		$Sounds/Lose.play()
	%BestLabel.text = _record_text()
	%VillageView.queue_redraw()
	_show(%Result)


func _record_text() -> String:
	var best := ColonyRecord.best_day()
	return "En hızlı köprü: %d. gün" % best if best > 0 else "Henüz bitmiş köprün yok."


func _show(screen: Control) -> void:
	for other: Control in [%Menu, %Play, %Result]:
		other.visible = other == screen


func _fade_night() -> void:
	%Night.modulate.a = 0.8
	create_tween().tween_property(%Night, "modulate:a", 0.0, 0.5)


func _refresh() -> void:
	var room := village.homes * Village.HOME_ROOM
	%StatsLabel.text = "Gün %d / %d     Kişi %d / %d     Yemek %d     Odun %d" % [
			village.day, Village.LAST_DAY, village.people, room, village.food, village.wood]
	%WeatherLabel.text = "Hava: bugün %s, yarın %s" % [_weather(village.storm_today), _weather(village.storm_tomorrow)]
	%RaidLabel.text = _raid_text()
	%FarmersLabel.text = "Tarla: %d" % farmers
	%GuardsLabel.text = "Bekçi: %d" % guards
	%WoodLabel.text = "Orman: %d" % (village.people - farmers - guards)
	%FarmersMinus.disabled = farmers == 0
	%GuardsMinus.disabled = guards == 0
	%FarmersPlus.disabled = farmers + guards == village.people
	%GuardsPlus.disabled = farmers + guards == village.people
	_refresh_forecast()
	_refresh_buildings()
	%VillageView.farmers = farmers
	%VillageView.guards = guards


func _refresh_forecast() -> void:
	var plan := village.preview(farmers, guards)
	var food_text := "yemek %d" % plan.food if plan.food >= 0 else "%d kişi aç" % -plan.food
	%ForecastLabel.text = "Yarın: %s, odun %d" % [food_text, village.wood + plan.wood]
	%ForecastLabel.modulate = Color.WHITE if plan.food >= 0 else Color(1.0, 0.55, 0.5)


func _refresh_buildings() -> void:
	var costs := Village.COSTS
	%HomeButton.text = "Ev, %d odun\n2 kişilik yer" % costs.home
	%BakeryButton.text = "Fırın, %d odun\nçiftçi başına +%d yemek" % [costs.bakery, Village.BAKERY_BONUS]
	%TowerButton.text = "Kule, %d odun\n%d bekçinin işini görür" % [costs.tower, Village.TOWER_GUARDS]
	%BridgeButton.text = "Köprü, %d odun\n%d / %d parça" % [costs.bridge, village.bridge, Village.BRIDGE_PARTS]
	if village.homes == Village.MAX_HOMES:
		%HomeButton.text = "Ev\nyer kalmadı"
	if village.has_bakery:
		%BakeryButton.text = "Fırın\nhazır"
	if village.has_tower:
		%TowerButton.text = "Kule\nhazır"
	for what in _build_buttons:
		_build_buttons[what].disabled = not village.can_build(what)


func _raid_text() -> String:
	var days := village.next_raid - village.day
	var when := "bu gece" if days == 0 else "%d gün sonra" % days
	return "Fareler: %s, %d tane" % [when, village.rat_count()]


func _weather(is_storm: bool) -> String:
	return "fırtına" if is_storm else "güneş"
`,
        'colony_record.gd': R`
class_name ColonyRecord
extends RefCounted
## Remembers the earliest day the bridge was finished.

const PATH := "user://colony.cfg"


## Returns 0 if there is no record yet.
static func best_day() -> int:
	var file := ConfigFile.new()
	if file.load(PATH) != OK:
		return 0
	var value: Variant = file.get_value("record", "day", 0)
	return value if value is int and value > 0 else 0


## Returns true if this day beats the record.
static func submit(day: int) -> bool:
	var best := best_day()
	if best > 0 and day >= best:
		return false
	var file := ConfigFile.new()
	file.set_value("record", "day", day)
	return file.save(PATH) == OK
`,
        'perf_meter.gd': R`
class_name PerfMeter
extends Label
## Average and longest frame of the last second. Hidden in release builds.

var longest: float = 0.0

var _frames: int = 0
var _total: float = 0.0
var _max: float = 0.0
var _last: int = 0


func _ready() -> void:
	_last = Time.get_ticks_usec()
	if not OS.is_debug_build():
		hide()
		set_process(false)


func _process(_delta: float) -> void:
	var now := Time.get_ticks_usec()
	var ms := (now - _last) / 1000.0
	_last = now
	_frames += 1
	_total += ms
	_max = maxf(_max, ms)
	if _total < 1000.0:
		return
	longest = _max
	text = "ort %.1f ms   en uzun %.1f ms" % [_total / _frames, longest]
	_frames = 0
	_total = 0.0
	_max = 0.0
`,
      },
      ek: [
        'Tüccar: üç günde bir gelsin, yemeği odunla değiştirsin',
        'Bölüm kaydı: köyü user:// altına yaz, ertesi gün devam et',
        'Web sürümünü de al ve gizli bir itch.io sayfasına koy',
      ],
    },

    {
      id: 'kendi',
      ad: 'Kendi oyunun',
      renk: '#b8860b',
      bolum: 'o',
      ozet: 'Fikri senden çıkan küçük bir oyun. Bitecek ve başka biri de oynayabilecek.',
      ogren: ['Kapsamı küçük tutmak', 'Bitirmek', 'Geri bildirimle düzeltmek', 'Dışa aktarma ve paylaşma'],
      adim: [
        {
          ad: 'Bir sayfalık tasarım',
          m: 'Üç cümle yaz: Oyuncu **ne yapıyor**, **neden zor**, **neden bir daha oynasın**? Sonra "ilk sürümde olmayacaklar" listesi yap, bu liste daha uzun olsun. Nereden başlayacağını bilmiyorsan uygulamadaki **Kendi oyunun** ekranında kurduğun mekanik birleşimini al.',
          k: ['Oyunu tek cümlede anlatabiliyorsun', 'Olmayacaklar listesi yazıldı'],
        },
        {
          ad: 'Çirkin prototip',
          m: 'Sadece kutularla yap, ses ve menü ekleme. Şu an tek merak ettiğimiz **ana hareketin eğlenceli olup olmadığı**. Değilse daha çok özellik eklemek kurtarmaz. Hareketi değiştir ya da fikri bırak. Şimdi bırakırsan sadece bir haftan gider.',
          k: ['Bir arkadaşın kutularla oynadı ve bir kez daha denemek istedi'],
        },
        {
          ad: 'Vertical slice',
          m: 'Oyunun **bir dakikasını** son haline getir: grafik, ses, menü, ölüm, yeniden başlama. Kalan her şeyin ne kadar süreceğini bu dilim söyler.',
          k: [
            'Bir dakikalık bölüm bitmiş bir oyun gibi görünüyor',
            'Menü → oyun → sonuç → menü döngüsü çalışıyor',
            'Ses seviyesi ayarı var ve kaydediliyor',
          ],
        },
        {
          ad: 'Çoğalt ve ayıkla',
          m: 'İçeriği veriyle ekle: yeni düşman = yeni [[.tres]], yeni bölüm = yeni sahne. Her çalışan adımda git kaydı at. Her hafta kodunu bir kez **okumak için** aç ve Refactor dersindeki kokuları ara.',
          k: [
            'Yeni içerik eklemek için script değiştirmen gerekmiyor',
            "200 satırı geçen script'leri böldün",
            'Bilinen çökme kalmadı',
          ],
        },
        {
          ad: 'İzle, sonra düzelt',
          m: 'En az üç kişiye ver ve **hiç konuşmadan** izle. Nerede durduklarını yaz. "Güzel olmuş" sözünden bir şey öğrenemezsin, ama iki kişi aynı yerde takılıyorsa orayı düzelt.',
          k: ['Üç kişi izlendi', 'En sık takılınan üç yer düzeltildi'],
        },
        {
          ad: 'Dışa aktar',
          m: "Proje → Dışa Aktar: şablonları indir, Windows ve Web ayarını ekle. Dışa aktarılan sürümü **başka bir bilgisayarda** dene. Dosya adlarında büyük/küçük harf farkı editörde çalışıp dışa aktarınca bozulabilir. İstersen itch.io'ya önce gizli bir sayfa olarak yükle.",
          k: ['Dışa aktarılan oyun başka bir cihazda açıldı', 'user:// kaydı orada da çalışıyor'],
        },
        {
          ad: 'Yabancı kod oku',
          m: "github.com/godotengine/godot-demo-projects içindeki resmi örneklerden birini aç ve **üç geçişte** oku: önce scene tree ve signal'ler, sonra tek bir olayın yolu, sonra kenar durumlar. Bir özelliğini değiştir ve çalıştır.",
          k: [
            'Bir projenin yapısını bir paragrafla anlattın',
            'Yabancı bir projede bir davranışı değiştirdin',
            'Beğendiğin bir fikri kendi oyununa taşıdın',
          ],
        },
      ],
      kod: {},
      ek: [],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
