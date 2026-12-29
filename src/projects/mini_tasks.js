/* mini_tasks.js — bölüm aralarındaki kısa bilgisayar görevleri (yarım saat kadar). Biçim projects.js ile aynı, ek olarak kisa: true.
   projects.js'ten sonra yüklenir. Tarifte fazladan { dosya: 'x.tres' } (dış kaynak) ve iç içe { yeni: 'Tür', … } var; test_mini_tasks.js bunlardan
   gerçek .tscn üretip Godot'ta oynatır. Menü adları Godot 4.7.2'nin kendi Türkçe çevirisinden alındı, parantez içindekiler İngilizcesi. */
(function (root) {
  'use strict';
  const R = (s, ...v) =>
    String.raw(s, ...v)
      .replace(/^\n+/, '')
      .replace(/\s+$/, '\n');
  const { kare, sekil, daire, gok, yazi, bolum, tasZemin } = root.CIZIM;
  const kisi = (ek = {}, not = 'konum (0, -2)') => kare('c', 0, { position: [0, -2], ...ek }, not);
  const kamera = (sag, ek = {}, not = '') => [
    'Camera',
    'Camera2D',
    {
      process_callback: 0,
      zoom: [3, 3],
      limit_left: 0,
      limit_right: sag,
      limit_bottom: 270,
      ...ek,
      not: `Zoom (3, 3), Limit Left 0, Limit Right ${sag}, Limit Bottom 270${not}`,
    },
  ];
  const YUMUSAK = [{ position_smoothing_enabled: true }, ', Position Smoothing açık'];
  const bayrak = x => [
    'Flag',
    'Sprite2D',
    kare('t', 131, { position: [x, 171] }, `konum (${x}, 171)`),
    [['Cloth', 'Sprite2D', kare('t', 111, { position: [0, -18] }, 'konum (0, -18)')]],
  ];
  /* 8 tile'lık iki boşluğu olan örnek bölüm: dar boşluklar zıplayarak, genişler dash ile geçiliyor */
  const BOSLUK = [
    ...Array(5).fill('#'),
    '#' + ' '.repeat(43) + '####',
    '#' + ' '.repeat(18) + '###',
    '#' + ' '.repeat(12) + 'c' + ' '.repeat(26) + 'm',
    '#' + ' '.repeat(11) + '####' + ' '.repeat(23) + '###' + ' '.repeat(14) + 'c',
    '#  a c' +
      ' '.repeat(14) +
      'b  m' +
      ' '.repeat(7) +
      'a' +
      ' '.repeat(20) +
      'a m  c' +
      ' '.repeat(11) +
      'b' +
      ' '.repeat(12) +
      'c  a  m',
    ...Array(5).fill(
      '#########   ############   #####        ########  ##############     ####        ##################',
    ),
  ];
  /* ses ve his görevlerinin bölümü: düz zemin, üstünde ince platformlar */
  const PLATFORMLU = ust => [
    ...Array(4).fill('#'),
    ...ust,
    '#    m         c      a    m     c   b   c m ',
    ...Array(5).fill('#'.repeat(46)),
  ];
  const SES_BOLUM = PLATFORMLU(['#', '#', '#', '#' + ' '.repeat(16) + '====' + ' '.repeat(9) + '====', '#']);
  const HIS_BOLUM = PLATFORMLU([
    '#' + ' '.repeat(22) + '=====',
    '#',
    '#',
    '#' + ' '.repeat(16) + '====' + ' '.repeat(13) + '===',
    '#',
  ]);
  const PARA = [
    [140, 168],
    [170, 168],
    [200, 168],
    [324, 112],
    [342, 112],
    [360, 112],
    [440, 168],
    [470, 168],
    [500, 168],
    [558, 112],
    [576, 112],
    [594, 112],
    [700, 168],
    [730, 168],
    [760, 168],
  ];

  /* Aynı oyuncu üç görevde büyüyor: m'de hareket, k'de ses, h'de his eklenir. */
  const oyuncu = ({ ses, his } = {}) => R`
class_name Player
extends CharacterBody2D
## Walk, jump and dash. Tune every number from the Inspector.

@export var speed: float = 160.0
@export var gravity: float = 1100.0
@export var jump_velocity: float = -380.0
@export var coyote_time: float = 0.1
@export var dash_speed: float = 420.0
@export var dash_time: float = 0.14
@export var dash_cooldown: float = 0.4
## Below this height the player goes back to the start.
@export var fall_limit: float = 400.0
${his ? '@export var hard_landing_speed: float = 150.0\n@export var freeze_time: float = 0.06\n\nvar effects_on: bool = true\n' : ''}
var _facing: float = 1.0
var _coyote_left: float = 0.0
var _dash_left: float = 0.0
var _dash_wait: float = 0.0
var _can_dash: bool = true

@onready var _start: Vector2 = position
${
  ses
    ? `@onready var _jump_sound: AudioStreamPlayer = $JumpSound
@onready var _dash_sound: AudioStreamPlayer = $DashSound
@onready var _coin_sound: CoinSound = $CoinSound
`
    : ''
}${
    his
      ? `@onready var _visual: Visual = $Visual
@onready var _dust: GPUParticles2D = $Dust
@onready var _camera: ShakingCamera = $Camera
`
      : ''
  }

func _physics_process(delta: float) -> void:
	_update_timers(delta)
	_try_dash()
	if _dash_left > 0.0:
		velocity = Vector2(_facing * dash_speed, 0.0)
	else:
		_run()
		_fall(delta)
		_try_jump()
${
  his
    ? `	var was_on_floor := is_on_floor()
	var fall_speed := velocity.y
	move_and_slide()
	if effects_on and is_on_floor() and not was_on_floor and fall_speed > hard_landing_speed:
		_visual.squash(Vector2(1.3, 0.7))
		_dust.restart()
`
    : '	move_and_slide()\n'
}	if position.y > fall_limit:
		_go_to_start()
${
  ses
    ? `

func collect_coin() -> void:
	_coin_sound.play_next()
`
    : ''
}${
    his
      ? `

func take_hit() -> void:
	velocity.y = -220.0
	if not effects_on:
		return
	_visual.flash()
	_camera.shake(5.0)
	_freeze()


## Slows the whole game for a blink. The timer ignores the slow motion.
func _freeze() -> void:
	Engine.time_scale = 0.05
	await get_tree().create_timer(freeze_time, true, false, true).timeout
	Engine.time_scale = 1.0
`
      : ''
  }

func _go_to_start() -> void:
	position = _start
	velocity = Vector2.ZERO
	_dash_left = 0.0
	# Without this the drawing would slide back across the level.
	reset_physics_interpolation()


func _update_timers(delta: float) -> void:
	_dash_left -= delta
	_dash_wait -= delta
	_coyote_left -= delta
	if is_on_floor():
		_coyote_left = coyote_time
		_can_dash = true


func _try_dash() -> void:
	if Input.is_action_just_pressed("dash") and _can_dash and _dash_wait <= 0.0:
		_can_dash = false
		_dash_left = dash_time
		_dash_wait = dash_cooldown
${ses ? '\t\t_dash_sound.play()\n' : ''}

func _run() -> void:
	var direction := Input.get_axis("move_left", "move_right")
	if direction != 0.0:
		_facing = signf(direction)
	velocity.x = direction * speed
${
  ses
    ? ''
    : `	# The drawing looks left, so flip it when we go right.
	${his ? '$Visual/Body' : '$Body'}.flip_h = _facing > 0.0
`
}

func _fall(delta: float) -> void:
	if not is_on_floor():
		velocity.y += gravity * delta


func _try_jump() -> void:
	if Input.is_action_just_pressed("jump") and _coyote_left > 0.0:
		velocity.y = jump_velocity
		_coyote_left = 0.0
${ses ? '\t\t_jump_sound.play()\n' : ''}${his ? '\t\tif effects_on:\n\t\t\t_visual.squash(Vector2(0.75, 1.3))\n' : ''}`;

  const TUS = [
      ['move_left', 'A, Sol ok'],
      ['move_right', 'D, Sağ ok'],
      ['jump', 'Boşluk'],
      ['dash', 'Shift'],
    ],
    YENIDEN = [...TUS, ['restart', 'R']];

  /* g-hata: bozuk ve onarılmış sürüm aynı metinden çıkar, yalnızca dört yer farklıdır. */
  const HATALI = R`
extends Node2D
## Has four bugs on purpose. Find them with the debugger.

const DOT_INTERVAL := 0.1
const DOT_LIFETIME := 1.0

var _score: int = 0
var _dot_wait: float = 0.0

@onready var _player: CharacterBody2D = $Player
@onready var _score_label: Label = $HUD/ScoreLable


func _ready() -> void:
	_connect_coins()
	_show_score()


func _physics_process(delta: float) -> void:
	_dot_wait -= delta
	if _dot_wait <= 0.0:
		_dot_wait = DOT_INTERVAL
		_drop_dot()


func _connect_coins() -> void:
	var coins := $Coins.get_children()
	for i in range(1, coins.size()):
		var coin: Coin = coins[i]
		coin.collected.connect(_on_coin_collected)


func _on_coin_collected(value: int) -> void:
	_score += value
	_show_score()
	if $Coins.get_child_count() == 0:
		_score_label.text = "Bitti! Skor %d" % _score


func _show_score() -> void:
	_score_label.text = "Skor %d" % _score


func _drop_dot() -> void:
	var dot := ColorRect.new()
	dot.size = Vector2(4, 4)
	dot.position = _player.position
	$Trail.add_child(dot)
`;
  const ONARIK = HATALI.replace(
    '## Has four bugs on purpose. Find them with the debugger.',
    '## Same game with the four bugs fixed.',
  )
    .replace('ScoreLable', 'ScoreLabel')
    .replace('range(1, coins.size())', 'coins.size()')
    .replace(
      '\tif $Coins.get_child_count() == 0:',
      '\t# The last coin is still here. queue_free removes it at the end of the frame.\n\tif $Coins.get_child_count() == 1:',
    )
    .replace(
      '\t$Trail.add_child(dot)\n',
      '\t$Trail.add_child(dot)\n\tget_tree().create_timer(DOT_LIFETIME).timeout.connect(dot.queue_free)\n',
    );

  (root.PROJELER = root.PROJELER || []).push(
    {
      id: 'g-ilk',
      kisa: true,
      ad: "Godot'yu aç, karakteri yürüt",
      renk: '#0d8a94',
      bolum: 't',
      ozet: "Godot'yu kuruyorsun, ilk sahneni yapıyorsun ve ilk dersteki karakteri bu sefer kendi bilgisayarında yürütüyorsun.",
      ogren: [
        'Editörde neyin nerede durduğu',
        'Sahne kurmak, node eklemek, script bağlamak',
        'İlk günün üç klasik sorununu tanımak',
      ],
      tus: [
        ['ui_left', "Sol ok, Godot'ta hazır gelir"],
        ['ui_right', "Sağ ok, Godot'ta hazır gelir"],
      ],
      sahne: {
        'main.tscn': [
          'Main',
          'Node2D',
          {},
          [
            [
              'Sky',
              'Sprite2D',
              { texture: { dosya: 'sky.png' }, position: [576, 324], not: 'sky.png, konum (576, 324)' },
            ],
            [
              'Flag',
              'Sprite2D',
              kare('t', 111, { scale: [3, 3], position: [1000, 513] }, 'Scale (3, 3), konum (1000, 513)'),
            ],
            [
              'Player',
              'CharacterBody2D',
              { script: 'walker.gd', position: [300, 300], speed: 200, not: 'Konum (300, 300), Speed = 200' },
              [
                ['Body', 'Sprite2D', kare('c', 0, { scale: [3, 3], position: [0, -6] }, 'Scale (3, 3), konum (0, -6)')],
                ['Shape', 'CollisionShape2D', sekil(42, 60)],
                [
                  'Speech',
                  'Label',
                  {
                    ...yazi(
                      {
                        offset_left: -100,
                        offset_top: -84,
                        offset_right: 100,
                        offset_bottom: -48,
                        horizontal_alignment: 1,
                      },
                      'karakterin üstünde, ortalı',
                    ),
                    tek: false,
                  },
                ],
              ],
            ],
            [
              'Floor',
              'StaticBody2D',
              { position: [576, 594], not: 'Konum (576, 594)' },
              [
                ['Body', 'Sprite2D', { texture: { dosya: 'floor.png' }, not: 'floor.png' }],
                ['Shape', 'CollisionShape2D', sekil(972, 108)],
              ],
            ],
          ],
        ],
      },
      adim: [
        {
          ad: 'Kur ve projeyi aç',
          m: R`
Bu görevde sahneyi sıfırdan sen kuruyorsun, ilk günde en çok bunu yaparken öğreniyorsun. Vaktin azsa yukarıdan **Başlangıç dosyası**nı indir: 2. adım hazır gelir, 3. adımda da yeni script açmak yerine [[scripts]] klasöründeki [[walker.gd]] dosyasını açarsın.

Bilgisayarda [[godotengine.org]] adresine gir, indirme sayfasından **Standard** sürümü al. Yanındaki .NET sürümü C# yazanlar için. Biz her şeyi 4.7.2'de denedik. Daha yeni bir 4.x de olur, sadece bir iki menünün yeri oynamış olabilir.

Kurulum yok. İnen zip'e sağ tıkla, **Tümünü ayıkla** de, çıkan klasördeki Godot'ya çift tıkla.

- Açılan pencere proje listesi. **Oluştur (Create)** düğmesine bas.
- Proje İsmi (Project Name): [[ilk-oyunum]]. Proje Yolu (Project Path) için boş bir klasör seç.
- İşleyici (Renderer): **Uyumluluk (Compatibility)**. 2B oyuna yeter, eski bilgisayarda da çalışır.

Editör açılınca ortada sahneyi göreceğin büyük alan var. Sol üstte **Sahne (Scene)**, onun altında **DosyaSistemi (FileSystem)**, sağda seçtiğin şeyin ayarlarını gösteren **Denetleyici (Inspector)**, altta da yazıların çıkacağı **Çıktı (Output)** duruyor. Ortada 3B görünüyorsa en üstten **2B (2D)** seç.

Editör sende İngilizce açıldıysa parantez içindeki adlara bak.`,
          k: [
            'Godot açıldı, proje boş bir editörle karşında',
            'Sahne, DosyaSistemi, Denetleyici ve Çıktı panellerini buldun',
          ],
        },
        {
          ad: 'Karakteri ve zemini koy',
          m: R`
Önce resimleri al: bu sayfanın başındaki **Sadece görseller** paketini indir, zip'i aç, içindeki [[assets]] klasörünü DosyaSistemi'ne sürükle. Resimler [[assets/sprites]] altında. Pikseller bulanık durmasın diye Proje Ayarları → İşleme → Dokular (Rendering → Textures) altında Default Texture Filter'ı **Nearest** yap. Bir de Fizik → Ortak (Physics → Common) altında **Fizik Ara Değerleme**'yi (Physics Interpolation) aç. Kapalıyken karakter hızlı ekranlarda takıla takıla yürüyor gibi görünür.

Sahne panelinde **2B Sahne (2D Scene)** düğmesine bas. [[Node2D]] geldi. Üstündeyken F2'ye bas, adını [[Main]] yap.

- [[Main]] seçiliyken panelin üstündeki **+** ile (kısayolu Ctrl+A) [[CharacterBody2D]] ekle, adı [[Player]] olsun.
- [[Player]] seçiliyken içine [[CollisionShape2D]] ekle, adı [[Shape]]. Sağda Shape alanına tıkla, listeden **RectangleShape2D** seç. Üstüne bir daha tıkla, Size 42 ve 60 olsun.
- Yine [[Player]] seçiliyken [[Sprite2D]] ekle, adı [[Body]]. [[tilemap-characters_packed.png]] resmini DosyaSistemi'nden Texture alanına sürükle. Resimde 27 karakter var. Animation bölümünü aç, Hframes 9, Vframes 3 yaz, tek karakter kalır. Transform bölümünde Scale (3, 3), Position (0, -6).
- [[Main]]'e dön, bir [[StaticBody2D]] ekle, adı [[Floor]]. İçine 972×108 boyutunda bir [[Shape]] ve resmi [[floor.png]] olan bir [[Body]] koy.
- [[Main]]'in içine son bir [[Sprite2D]] ekle, adı [[Sky]], resmi [[sky.png]]. Ağaçta yukarı sürükle, [[Main]]'in ilk çocuğu olsun. Üstteki önce çizilir, gökyüzü arkada kalır.

Şimdi [[Player]]'ı seç, sağda Dönüştürme (Transform) → Konum (Position) kutularına 300 ve 300 yaz. [[Floor]] için 576 ve 594, [[Sky]] için 576 ve 324. Ölçüler birebir tutmasa da olur. Yukarıdaki [[main.tscn]] ağacıyla karşılaştır, iç içe duruşları aynı olsun.

Ağaçtaki [[Flag]] ve [[Speech]]'i şimdilik atla, onları 5. adımda ekliyoruz.

Ctrl+S ile kaydet. Açılan pencerede **Klasör Oluştur (Create Folder)** de, adı [[scenes]] olsun. Sahneyi onun içine [[main.tscn]] adıyla kaydet.`,
          k: [
            'Flag ve Speech dışında scene tree yukarıdaki main.tscn ile aynı',
            "Hiçbir node'un yanında sarı uyarı üçgeni yok",
            'Karakter zeminin üstünde, ikisi de ince ekran çerçevesinin içinde',
          ],
        },
        {
          ad: "Script'i bağla, ilk yazını gör",
          m: R`
[[Player]]'a sağ tıkla → **Script İliştir (Attach Script)**. Şablon (Template) kısmında **Object: Empty** seç, yoksa Godot içine hazır bir hareket kodu koyar. Yol (Path) kutusunun yanındaki klasör simgesiyle [[scripts]] adında bir klasör aç, dosyanın adı [[walker.gd]] olsun. Sonra **Oluştur (Create)** de.

İçindekileri sil, uygulamadaki gibi başla:

~~~
extends CharacterBody2D


func _ready() -> void:
	print("Merhaba, Godot!")
~~~

F5'e bas. İlk seferinde ana sahneyi sorar, **Açık Olan Sahneyi Seç (Select Current)** de. Oyun açılır, yazın da alttaki Çıktı panelinde görünür. Oyunu F8 durdurur.`,
          k: [
            'F5 oyunu açıyor, karakter ve zemin görünüyor',
            'Çıktı panelinde "Merhaba, Godot!" yazıyor',
            "Ağaçta Player'ın yanında script simgesi var",
          ],
        },
        {
          ad: 'Yürüt',
          m: R`
Örnekteki kodu [[walker.gd]] içine koy ve F5'e bas. Karakter zemine düşer ama ok tuşlarına kıpırdamaz. Tanıdık geldi mi? İlk dersteki gibi hız 0.

Bu sefer koda girmene gerek yok. [[speed]] satırının başındaki [[@export]] o sayıyı Denetleyici'ye (Inspector) çıkarıyor. [[Player]]'ı seç, sağda **Speed** kutusuna 200 yaz, yeniden F5.

Kodda [[if]] ve fonksiyon dışında sadece iki yeni satır var: [[move_and_slide()]] karakteri hızına göre ilerletip çarptığı yerde durduruyor, [[_physics_process]] da bunu saniyede 60 kez çağırıyor.`,
          k: [
            'Karakter yere düşüp zeminin üstünde duruyor',
            'Ok tuşlarıyla iki yöne de yürüyor',
            '50 ve 600 hızlarını da denedin, sevdiğin sayıyı bıraktın',
          ],
          kod: ['walker.gd'],
        },
        {
          ad: 'Bir hedef koy',
          m: R`
Karakter yürüyor ama gidecek bir yeri yok. Üstelik zeminin kenarından düşünce bir daha geri gelmiyor. İkisini de [[if]] ile çözüyoruz.

- [[Main]]'e bir [[Sprite2D]] ekle, adı [[Flag]], resmi [[tilemap_packed.png]]. Hframes 20, Vframes 9, Frame 111, Scale (3, 3), konum (1000, 513). Ağaçta [[Player]]'ın üstüne sürükle, karakter bayrağın önünden geçsin.
- [[Player]]'ın içine bir [[Label]] ekle, adı [[Speech]]. Karakterin başının üstüne taşı, yazıyı ortala.

[[walker_goal.gd]] örnekteki kodun üç ekli hali. Eklediklerini kendi [[walker.gd]] dosyana taşı:

- Karakter gittiği yöne bakıyor. Resim sola bakarak çizilmiş, sağa giderken [[flip_h]] açılıyor.
- Ekranın altına düşerse başladığı yere dönüyor.
- Bayrağı geçince "Vardım!" diyor. Geri dönersen yazı siliniyor.

Bitmiş projede [[walker.gd]] zaten bu haliyle duruyor.`,
          k: [
            'Karakter gittiği yöne bakıyor',
            'Kenardan düşünce başa dönüyor',
            'Bayrağa varınca başının üstünde yazı çıkıyor',
          ],
          kod: ['walker_goal.gd'],
        },
        {
          ad: 'Üç sorunu bilerek çıkar',
          m: R`
Bunlar ilk günlerde herkesin başına gelir. Şimdi bilerek yap, sonra görünce tanı. Her birinden sonra geri al.

- **Bomboş gri pencere.** Oyun ya başka bir sahneyi açıyor ya da karakter ekranın dışında. Denemek için [[Player]] konumunu (-500, 300) yap. Ekranın sol üst köşesi (0, 0), sağ alt köşesi (1152, 648). Doğru sahnedeysen DosyaSistemi'nde [[main.tscn]]'ye sağ tıkla → Ana Sahne olarak ayarla (Set as Main Scene).
- **Karakter zeminden geçip düşüyor.** İki taraftan birinin çarpışma şekli yok. [[Floor]] içindeki [[Shape]]'in şeklini temizle, ağaçta sarı üçgen çıkar. Hata Ayıklama → Görünür Çarpışma Şekilleri (Debug → Visible Collision Shapes) açıkken oyunda da görürsün: şekli olmayanın çerçevesi yoktur.
- **Tuşlar çalışmıyor, hata da yok.** Script yanlış node'da ya da fonksiyonun adı yanlış. [[_physics_process]] adından bir harf sil: Godot onu artık kendi çağırmaz, hata da vermez. Önce [[Player]]'ın yanındaki script simgesine, sonra bu ada bak.

Kırmızı bir hata çıkarsa en üsttekinden başla, satır numarası orada yazar.`,
          k: [
            'Üç sorunu da çıkarıp geri düzelttin',
            'Görünür Çarpışma Şekilleri ile zeminin çerçevesini oyunda gördün',
            'Oyun yeniden çalışıyor, projeyi kaydettin',
          ],
        },
      ],
      kod: {
        'walker.gd': R`
extends CharacterBody2D
## Falls to the floor and walks with the arrow keys.

@export var speed: float = 0.0
@export var gravity: float = 900.0


func _physics_process(delta: float) -> void:
	velocity.x = read_direction() * speed
	velocity.y += gravity * delta
	move_and_slide()


func read_direction() -> float:
	if Input.is_action_pressed("ui_right"):
		return 1.0
	if Input.is_action_pressed("ui_left"):
		return -1.0
	return 0.0
`,
        'walker_goal.gd': R`
extends CharacterBody2D
## Walks, turns around, comes back after a fall and cheers at the flag.

@export var speed: float = 0.0
@export var gravity: float = 900.0
@export var goal_x: float = 1000.0
@export var fall_limit: float = 760.0

var _start: Vector2


func _ready() -> void:
	_start = position
	print("Merhaba, Godot!")


func _physics_process(delta: float) -> void:
	velocity.x = read_direction() * speed
	velocity.y += gravity * delta
	move_and_slide()
	# The drawing looks left, so flip it when we go right.
	if velocity.x != 0.0:
		$Body.flip_h = velocity.x > 0.0
	if position.y > fall_limit:
		position = _start
		velocity = Vector2.ZERO
	if position.x > goal_x:
		$Speech.text = "Vardım!"
	else:
		$Speech.text = ""


func read_direction() -> float:
	if Input.is_action_pressed("ui_right"):
		return 1.0
	if Input.is_action_pressed("ui_left"):
		return -1.0
	return 0.0
`,
      },
      ek: [
        'Bayrağı sol uca taşı, goal_x karşılaştırmasını ona göre çevir',
        "_ready içinde bir for döngüsüyle 1'den 5'e kadar say, Çıktı'da izle",
      ],
    },

    {
      id: 'g-karakter',
      kisa: true,
      ad: "Karakterini Godot'ya taşı",
      renk: '#d6456b',
      bolum: 'm',
      ozet: "Uygulamada yazdığın yürüme, zıplama ve dash kodunu gerçek projeye alıyor, altına tile'larla bir bölüm boyuyorsun. Sonunda bayrağa kaç saniyede vardığın yazıyor.",
      ogren: [
        'Girdi haritasına kendi aksiyonlarını eklemek',
        'TileMapLayer ile çarpışan bir bölüm boyamak',
        'Kamerayı karaktere bağlamak',
      ],
      tus: YENIDEN,
      sahne: {
        'player.tscn': [
          'Player',
          'CharacterBody2D',
          { script: 'player.gd' },
          [['Body', 'Sprite2D', kisi()], ['Shape', 'CollisionShape2D', sekil(14, 20)], kamera(1764, ...YUMUSAK)],
        ],
        'level.tscn': [
          'Level',
          'Node2D',
          { script: 'level.gd' },
          [
            gok(),
            bolum('Ground', BOSLUK),
            bayrak(1700),
            ['Player', 'player.tscn', { position: [60, 160] }],
            [
              'HUD',
              'CanvasLayer',
              {},
              [
                ['TimeLabel', 'Label', yazi({ position: [16, 10] })],
                [
                  'MessageLabel',
                  'Label',
                  yazi({ offset_top: 200, offset_right: 1152, offset_bottom: 270, horizontal_alignment: 1 }),
                ],
              ],
            ],
          ],
        ],
      },
      adim: [
        {
          ad: 'Aksiyonları ekle',
          m: R`
Yeni bir proje aç, yine Uyumluluk (Compatibility). Proje → Proje Ayarları → Girdi Haritası (Project → Project Settings → Input Map) sekmesine gel.

**Yeni Eylem Ekle (Add New Action)** kutusuna [[move_left]] yaz, **Ekle (Add)** de. Satırındaki **+** ile tuşa bas ve onayla. Tablodaki beş aksiyonu da böyle ekle.

Dosyalar birbirine karışmasın diye DosyaSistemi'nde [[res://]]'e sağ tıkla → Yeni Oluştur → Klasör (Create New → Folder). Dört klasör yeter: [[scenes]], [[scripts]], [[assets]], [[resources]].

Kodda tuş adı yerine aksiyon adı yazınca oyun kolunu eklemek de tuşu değiştirmek de buradan olur, koda dokunmazsın. Adlar harfi harfine aynı olmalı: [[Jump]] ile [[jump]] ayrı iki aksiyon.`,
          k: ['Beş aksiyon listede, her birinin en az bir tuşu var'],
        },
        {
          ad: 'Kendi kodunu getir',
          m: R`
[[player.tscn]] için yeni bir sahne kur, bu sefer kök node [[CharacterBody2D]]. Sahneyi yukarıdaki ağaca göre tamamla ve [[player.gd]] bağla.

Dash dersindeki son kodunu buraya yapıştır. Orada [[ui_left]] ve [[ui_right]] kullanıyordun, bunları [[move_left]] ve [[move_right]] yap. Uygulamadaki dünya daha büyüktü, o yüzden hızlar burada fazla gelebilir. Üstteki [[const]] satırlarını [[@export var]] yap ki sayıları Denetleyici'den değiştirebilesin, sonra örnekteki sayılardan başlayıp kendin ayarla.

Sahneyi denemek için bir de zemin lazım, onu sıradaki adımda boyuyorsun.`,
          k: ['Script kırmızı satır olmadan kaydedildi', "Hız, yerçekimi ve zıplama @export; Denetleyici'de görünüyor"],
          kod: ['player.gd'],
        },
        {
          ad: 'Bölümü boya',
          m: R`
kenney.nl'den **Pixel Platformer** paketini indir (CC0, yani her yerde kullanabilirsin). Zip'in içindeki **boşluksuz** tile resmini, adı [[tilemap_packed.png]], DosyaSistemi'ne sürükle. Pikseller bulanık durmasın diye Proje Ayarları → İşleme → Dokular (Rendering → Textures) altında Default Texture Filter'ı **Nearest** yap. Bir de Fizik → Ortak (Physics → Common) altında **Fizik Ara Değerleme**'yi (Physics Interpolation) aç. Kapalıyken karakter hızlı ekranlarda takıla takıla yürüyor gibi görünür.

Yeni bir sahne: kök [[Node2D]], adı [[Level]]. İçine [[TileMapLayer]] ekle, adı [[Ground]].

- Denetleyici'de Tile Set alanına **yeni TileSet** koy, üstüne tıklayıp aç. **Tile Size değerini resmi eklemeden önce** ayarla: bu pakette 18×18.
- Fizik Katmanları (Physics Layers) → **Eleman Ekle (Add Element)**.
- Alttaki **TileSet** paneline resmi sürükle, tile'ları kendisi oluştursun mu diye sorunca evet de.
- Aynı panelde **Boya (Paint)** → özellik olarak Fizik Katmanı 0 (Physics Layer 0). Kare boşsa F'ye bas, tam kare gelir. Sonra zemin olacak tile'lara tek tek tıkla.
- Alttaki **TileMap** paneline geç, tile seç ve sahneye boya. Sağ tık siler, Shift basılıyken düz çizgi çeker.

[[player.tscn]]'yi DosyaSistemi'nden sahneye sürükle, F6 ile dene.`,
          k: [
            "Karakter boyadığın tile'ların üstünde duruyor",
            "Duvar olan tile'ın içinden geçemiyor",
            "8 tile'lık bir boşluk var: zıplamak yetmiyor, zıplayıp dash atınca geçiliyor",
          ],
        },
        {
          ad: 'Kamera ve kenar payı',
          m: R`
[[player.tscn]] içine [[Camera2D]] ekle. Zoom (3, 3) olsun, **Position Smoothing** açık olsun. Sahnede başka kamera yoksa oyun bunu kendiliğinden kullanır.

Şimdi coyote süresine gel. Kodunda henüz yoksa örnekteki [[_coyote_left]] satırlarını al. Platformun ucundan koşarak çık, ayağın boşa geldiği anda zıpla. Önce [[coyote_time]] 0 iken on kez, sonra 0.1 iken on kez dene. 0'da "bastım ama zıplamadı" dediğin yerler 0.1'de kayboluyor.

Oyun açıkken de sayı değiştirebilirsin: Sahne panelinin üstündeki **Uzak (Remote)** düğmesine bas, [[Player]]'ı bul, Denetleyici'den oyna. Oyunu kapatınca bu değerler uçar, sevdiğin sayıyı not al.`,
          k: [
            'Kamera karakteri yumuşakça izliyor',
            'coyote_time 0 ve 0.1 arasındaki farkı elinle hissettin',
            'Beğendiğin hız ve zıplama sayılarını sahneye kaydettin',
          ],
        },
        {
          ad: 'Başı ve sonu',
          m: R`
Şimdi çukura düşünce sonsuza kadar düşüyorsun, bölümün bir sonu da yok.

[[player.gd]] içindeki [[_go_to_start()]] fonksiyonunu al. Karakter [[fall_limit]] çizgisinin altına inince başladığı yere dönüyor. Hızı da sıfırlıyoruz, yoksa düşerkenki hızıyla zemine çakılır.

Bölümün sonuna bir bayrak koy, adı [[Flag]]. Sonra bir [[CanvasLayer]] içine iki [[Label]] ekle: [[TimeLabel]] ve [[MessageLabel]]. İkisine de sağ tıkla, Benzersiz İsim Olarak Eriş'i (Access as Unique Name) işaretle. [[level.gd]]'yi köke bağla.

Süre ilk adımını atınca başlıyor, bayrağı geçince duruyor. R bölümü baştan açıyor. En iyi süre [[static var]] içinde, o yüzden sahne yeniden açılınca silinmiyor. Oyunu kapatınca gider.

Bir oyunu tekrar oynatan şey bazen sadece bu sayıdır. Birkaç tur at, süreni nerede kısalttığına bak: bir boşluğu dash'siz geçmek ya da hiç durmamak olabilir.`,
          k: [
            'Çukura düşünce başa dönüyorsun',
            'Süre sen kıpırdamadan başlamıyor',
            'İlk turundan daha hızlı bir tur attın',
          ],
          kod: ['level.gd'],
        },
      ],
      kod: {
        'player.gd': oyuncu(),
        'level.gd': R`
extends Node2D
## Counts the time from the first step to the flag.

# Static, so it survives reloading the scene.
static var _best_time: float = INF

var _time: float = 0.0
var _has_started: bool = false
var _is_done: bool = false

@onready var _player: Player = $Player
@onready var _flag: Sprite2D = $Flag


func _process(delta: float) -> void:
	if Input.is_action_just_pressed("restart"):
		get_tree().reload_current_scene()
	if _is_done:
		return
	if _player.velocity.x != 0.0:
		_has_started = true
	if _has_started:
		_time += delta
	%TimeLabel.text = "%.1f sn" % _time
	if _player.position.x > _flag.position.x:
		_finish()


func _finish() -> void:
	_is_done = true
	_best_time = minf(_best_time, _time)
	%MessageLabel.text = "Bitti! %.1f sn, en iyin %.1f sn\nR: yeniden" % [_time, _best_time]
`,
      },
      ek: [
        'Duvar zıplaması dersindeki kodu da ekle, bölüme onun için dar bir baca boya',
        "Arkaya ikinci bir TileMapLayer koy: çarpışması olmayan süs tile'ları",
      ],
    },

    {
      id: 'g-ses',
      kisa: true,
      ad: 'Animasyon ve ses',
      renk: '#3a6fd8',
      bolum: 'k',
      ozet: "Tek resim duran karakterin yerine yürüyen bir karakter geliyor. Zıplamanın, dash'in ve paraların sesi var.",
      ogren: [
        'AnimatedSprite2D ile durma, koşma, zıplama',
        'AudioStreamPlayer ile ses çalmak',
        'Üst üste toplanan paranın sesini inceltmek',
      ],
      tus: YENIDEN,
      sahne: {
        'player.tscn': [
          'Player',
          'CharacterBody2D',
          { script: 'player.gd' },
          [
            [
              'Sprite',
              'AnimatedSprite2D',
              {
                script: 'hero_sprite.gd',
                sprite_frames: { dosya: 'hero_frames.tres' },
                position: [0, -2],
                not: 'SpriteFrames: idle, run, jump. Konum (0, -2)',
              },
            ],
            ['Shape', 'CollisionShape2D', sekil(14, 20)],
            kamera(828, ...YUMUSAK),
            ['JumpSound', 'AudioStreamPlayer', { stream: { dosya: 'jump.wav' }, not: 'Stream: zıplama sesin' }],
            [
              'DashSound',
              'AudioStreamPlayer',
              { stream: { dosya: 'shoot.wav' }, volume_db: -6, not: 'Stream: kısa bir hışırtı, Volume dB -6' },
            ],
            [
              'CoinSound',
              'AudioStreamPlayer',
              { script: 'coin_sound.gd', stream: { dosya: 'coin.wav' }, not: 'Stream: para sesin' },
            ],
          ],
        ],
        'coin.tscn': [
          'Coin',
          'Area2D',
          { script: 'coin.gd' },
          [
            ['Body', 'Sprite2D', kare('t', 151)],
            ['Shape', 'CollisionShape2D', daire(7)],
          ],
        ],
        'level.tscn': [
          'Level',
          'Node2D',
          { script: 'level.gd' },
          [
            gok(),
            bolum('Ground', SES_BOLUM),
            [
              'Coins',
              'Node2D',
              { not: '15 para, üçerli gruplar' },
              PARA.map((p, n) => ['Coin' + (n + 1), 'coin.tscn', { position: p }]),
            ],
            ['Player', 'player.tscn', { position: [60, 160] }],
            [
              'HUD',
              'CanvasLayer',
              {},
              [
                ['CoinLabel', 'Label', yazi({ position: [16, 10] })],
                [
                  'MessageLabel',
                  'Label',
                  yazi({ offset_top: 200, offset_right: 1152, offset_bottom: 270, horizontal_alignment: 1 }),
                ],
              ],
            ],
            ['WinSound', 'AudioStreamPlayer', { stream: { dosya: 'win.wav' }, not: 'Stream: win.wav' }],
          ],
        ],
      },
      adim: [
        {
          ad: 'Dosyaları getir',
          m: R`
Geçen görevdeki projeyi aç, onun üstüne ekliyorsun. Boyadığın bölüm varsa [[level.tscn]] içindeki zemine gerek yok, paraları kendi bölümüne koy.

Karakter resmi Pixel Platformer paketinde var: [[tilemap-characters_packed.png]]. Ses için yine kenney.nl'deki ses paketlerinden birini indir. Hepsi CC0. Paketten dört ses seç: zıplama, dash, para ve bölüm bitince çalacak olan. Hepsi kısa olsun.

Dosyaları DosyaSistemi'ne sürükle. Bir ses dosyasına çift tıklayınca editörde dinleyebilirsin.`,
          k: ['Karakter resmi ve dört ses projede', 'Sesleri editörde dinledin'],
        },
        {
          ad: 'Üç animasyon',
          m: R`
[[player.tscn]]'de [[Body]]'yi sil, yerine [[AnimatedSprite2D]] ekle, adı [[Sprite]]. Denetleyici'de Sprite Frames alanına yeni bir **SpriteFrames** koy ve üstüne tıkla, altta kareleri düzenlediğin panel açılır.

[[Body]] gidince [[player.gd]] içindeki [[$Body.flip_h]] satırı onu bulamaz ve oyun hata verir. O satırı ve üstündeki yorumu sil. Karakteri döndürme işini birazdan [[hero_sprite.gd]] yapacak.

- Hazır gelen [[default]] animasyonunun adını [[idle]] yap. Panelin sol üstündeki düğmeyle [[run]] ve [[jump]] ekle. Adlar küçük harf.
- Grid simgeli **Add Frames from Sprite Sheet** düğmesiyle karakter resmini aç. Horizontal ve Vertical kutularına sütun ve satır sayısını yaz, çizgiler karakterlerin arasına otursun. Kareleri seçip ekle.
- [[idle]] ve [[jump]] için tek kare yeter, [[run]] için en az iki. [[run]] hızını 10 FPS yapıp dene, döngüsü (Animation Looping) açık olsun.

Sonra [[hero_sprite.gd]] dosyasını [[Sprite]]'a bağla. Hangi animasyonun oynayacağına sadece karakterin hızına ve yerde olup olmadığına bakarak karar veriyor. Karakterin ters yöne bakıyorsa [[flip_h]] satırındaki [[>]] işaretini [[<]] yap. Buradaki çizim sola bakıyor, sağa bakanlar da var.`,
          k: [
            'Dururken idle, yürürken run, havada jump oynuyor',
            'Sola yürüyünce sola bakıyor',
            'Resim net, bulanık değil',
          ],
          kod: ['hero_sprite.gd'],
        },
        {
          ad: 'Zıplama ve dash sesi',
          m: R`
[[Player]]'ın içine bir [[AudioStreamPlayer]] ekle, adı [[JumpSound]]. Zıplama sesini Stream alanına sürükle.

[[player.gd]]'nin üstüne, öbür değişkenlerin altına sesi ekle:

~~~
@onready var _jump_sound: AudioStreamPlayer = $JumpSound
~~~

Sonra zıpladığın yere tek satır yetiyor: [[_jump_sound.play()]]. Tuşa basılan yere yazarsan havada boşa basınca da öter, [[velocity.y]]'yi değiştirdiğin satırın yanına koy.

Ses fazla geliyorsa Volume dB değerini -6 ya da -10 yap.

Dash için de aynısını yap: [[DashSound]], [[_dash_sound]] ve dash'in başladığı yerde [[_dash_sound.play()]].`,
          k: [
            'Ses sadece gerçekten zıplayınca çıkıyor',
            'Havada tuşa basmak ses çıkarmıyor',
            "Dash beklemedeyken Shift'e basınca ses yok",
          ],
        },
        {
          ad: 'İncelen para sesi',
          m: R`
[[coin.tscn]]'yi kur: [[Area2D]], bir şekil, bir görüntü. [[body_entered]] signal'ini [[_ready]] içinde bağlıyoruz, Signal'ler dersindeki gibi.

[[Player]]'ın içine bir [[AudioStreamPlayer]] daha ekle, adı [[CoinSound]]. Para sesini Stream alanına sürükle, [[coin_sound.gd]]'yi de bu node'a bağla. Sonra [[player.gd]]'yi örnekteki son haline getir: [[_coin_sound]] satırı ve [[collect_coin()]] fonksiyonu yeni.

Ses node'u parada değil oyuncuda duruyor. Para toplanınca [[queue_free()]] ile siliniyor, ses onun içinde olsaydı çalmaya başlamadan o da silinirdi.

[[coin_sound.gd]] her parada [[pitch_scale]] değerini biraz artırıyor. 0.8 saniye para almazsan sıfırlanıyor. Üç parayı arka arkaya al, sonra bir de bekleyerek al.`,
          k: [
            'Arka arkaya alınan paraların sesi inceliyor',
            'Bir saniye bekleyince ses başa dönüyor',
            'pitch_step ile oynayıp kulağına hoş geleni buldun',
          ],
          kod: ['coin_sound.gd', 'player.gd', 'coin.gd'],
        },
        {
          ad: 'Paraları diz',
          m: R`
Şimdi bölümü paralarla doldur. Örnekte üçerli beş grup var. Grup içindeki paralar yakın, hiç durmadan alırsan ses incelip gidiyor. Gruplar arası uzak, yolda ses başa dönüyor. Yani sesin ritmini paraların arası belirliyor.

Para oyuncuya yol da gösterir. İki grup ince platformların üstünde, onları görünce zıplaman gerektiğini kimse söylemeden anlıyorsun.

Son parayı alınca ne olacağını [[level.gd]] söylüyor. [[Coins]] altında kaç para kaldığına bakıyor, hiç kalmayınca bitiş sesini çalıyor.`,
          k: [
            'Bir grubu hiç durmadan toplayınca ses inceliyor',
            'Paraları görünce nereye gideceğin belli',
            'Son parada bitiş sesi bir kez çalıyor',
          ],
          kod: ['level.gd'],
        },
      ],
      kod: {
        'hero_sprite.gd': R`
class_name HeroSprite
extends AnimatedSprite2D
## Picks an animation from the parent's movement.

const RUN_THRESHOLD := 5.0

@onready var _body: CharacterBody2D = get_parent()


func _process(_delta: float) -> void:
	if _body.velocity.x != 0.0:
		flip_h = _body.velocity.x > 0.0
	play(pick_animation(_body.is_on_floor(), _body.velocity.x))


static func pick_animation(on_floor: bool, speed_x: float) -> String:
	if not on_floor:
		return "jump"
	if absf(speed_x) > RUN_THRESHOLD:
		return "run"
	return "idle"
`,
        'player.gd': oyuncu({ ses: true }),
        'coin.gd': R`
class_name Coin
extends Area2D
## Tells the player it was collected, then disappears.


func _ready() -> void:
	body_entered.connect(_on_body_entered)


func _on_body_entered(body: Node2D) -> void:
	if body is Player:
		body.collect_coin()
		queue_free()
`,
        'level.gd': R`
extends Node2D
## Counts the coins that are left and plays a sound after the last one.

var _is_done: bool = false

@onready var _coins: Node2D = $Coins
@onready var _total: int = _coins.get_child_count()


func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("restart"):
		get_tree().reload_current_scene()
	var left := _coins.get_child_count()
	%CoinLabel.text = "%d / %d" % [_total - left, _total]
	if left == 0 and not _is_done:
		_is_done = true
		$WinSound.play()
		%MessageLabel.text = "Hepsini topladın!\nR: yeniden"
`,
        'coin_sound.gd': R`
class_name CoinSound
extends AudioStreamPlayer
## Plays higher and higher while coins keep coming.

@export var pitch_step: float = 0.08
@export var max_pitch: float = 1.6
@export var streak_time: float = 0.8

var _streak: int = 0
var _streak_left: float = 0.0


func _process(delta: float) -> void:
	_streak_left -= delta
	if _streak_left <= 0.0:
		_streak = 0


func play_next() -> void:
	pitch_scale = minf(1.0 + _streak * pitch_step, max_pitch)
	play()
	_streak += 1
	_streak_left = streak_time
`,
      },
      ek: [
        "Üç ayak sesini bir Array'e koy, koşarken pick_random() ile birini çal",
        'velocity.y yukarı mı aşağı mı diye bakıp jump yanına bir fall animasyonu ekle',
      ],
    },

    {
      id: 'g-his',
      kisa: true,
      ad: 'Vuruş, toz, esneme',
      renk: '#e2762b',
      bolum: 'h',
      ozet: 'Aynı karakter, aynı hareket. Beş küçük dokunuşla zıplaması ve hasar alması belli oluyor. E tuşu hepsini kapatıyor, farkı kendin görüyorsun.',
      ogren: [
        'Küçük bir canvas_item shader yazmak',
        'GPUParticles2D ile tek seferlik toz',
        'Tween ile ezilmek, kamera sarsıntısı ve bir anlık duruş',
      ],
      tus: [...TUS, ['effects', 'E']],
      sahne: {
        'player.tscn': [
          'Player',
          'CharacterBody2D',
          { script: 'player.gd' },
          [
            [
              'Visual',
              'Node2D',
              { script: 'visual.gd', position: [0, 10], not: 'Konum (0, 10), yani ayak hizası' },
              [
                [
                  'Body',
                  'Sprite2D',
                  {
                    ...kisi({ position: [0, -12] }),
                    material: {
                      yeni: 'ShaderMaterial',
                      resource_local_to_scene: true,
                      shader: { dosya: 'flash.gdshader' },
                    },
                    not:
                      kisi().not.replace('(0, -2)', '(0, -12)') +
                      ', ShaderMaterial: flash.gdshader, Local to Scene açık',
                  },
                ],
              ],
            ],
            [
              'Dust',
              'GPUParticles2D',
              {
                position: [0, 10],
                emitting: false,
                one_shot: true,
                amount: 10,
                lifetime: 0.4,
                explosiveness: 1,
                process_material: {
                  yeni: 'ParticleProcessMaterial',
                  direction: { ham: 'Vector3(0, -1, 0)' },
                  spread: 85,
                  initial_velocity_min: 25,
                  initial_velocity_max: 60,
                  gravity: { ham: 'Vector3(0, 60, 0)' },
                  scale_min: 2,
                  scale_max: 4,
                  color: { ham: 'Color(0.62, 0.4, 0.29, 1)' },
                },
                not: 'Konum (0, 10), Emitting kapalı, One Shot açık, Amount 10, Lifetime 0.4, Explosiveness 1',
              },
            ],
            ['Shape', 'CollisionShape2D', sekil(14, 20)],
            kamera(828, { script: 'shaking_camera.gd' }),
          ],
        ],
        'spike.tscn': [
          'Spike',
          'Area2D',
          { script: 'spike.gd' },
          [
            ['Body', 'Sprite2D', kare('t', 68)],
            ['Shape', 'CollisionShape2D', sekil(14, 8, { position: [0, 5] }, 'konum (0, 5)')],
          ],
        ],
        'level.tscn': [
          'Level',
          'Node2D',
          { script: 'level.gd' },
          [
            gok(),
            bolum('Ground', HIS_BOLUM),
            ['Spike1', 'spike.tscn', { position: [198, 171] }],
            ['Spike2', 'spike.tscn', { position: [549, 171] }],
            ['Spike3', 'spike.tscn', { position: [567, 171] }],
            ['Player', 'player.tscn', { position: [60, 100] }],
            ['HUD', 'CanvasLayer', {}, [['EffectsLabel', 'Label', yazi({ position: [16, 10] })]]],
          ],
        ],
      },
      adim: [
        {
          ad: 'Görüntüyü ayır',
          m: R`
Karakter projeni aç. [[Player]]'ın içine bir [[Node2D]] ekle, adı [[Visual]], konumu ayak hizası (0, 10). Görüntüyü, yani [[Body]]'yi ya da AnimatedSprite2D'yi, bunun içine sürükle, y değerinden 10 çıkar. Örnekte (0, -12) oluyor. Ekranda yeri değişmemiş olmalı.

[[player.gd]] görüntüyü hâlâ eski yerinde arıyor. [[$Body.flip_h]] yazan satırı [[$Visual/Body.flip_h]] yap, yoksa oyun açılınca hata verir.

Az sonra karakteri ezip uzatacağız. Ölçeği [[Visual]]'a verince sadece görüntü esniyor, çarpışma şekli aynı kalıyor. Ayak hizasında durduğu için de ezilince ayakları yerden kesilmiyor.

AnimatedSprite2D kullanıyorsan [[hero_sprite.gd]] oyuncuyu [[get_parent()]] ile buluyordu. Artık araya [[Visual]] girdi, o satırı [[get_parent().get_parent()]] yap. Örnek kodlarda görüntünün adı [[Body]], seninki [[Sprite]] ise [[visual.gd]] içindeki [[$Body]]'yi değiştir.`,
          k: ['Oyun eskisi gibi çalışıyor', "Visual'ın ölçeğini editörde (1.3, 0.7) yapınca ayaklar yerinde kalıyor"],
        },
        {
          ad: 'Ezil ve uza',
          m: R`
[[visual.gd]] dosyasını [[Visual]]'a bağla. [[squash]] ölçeği bir anda bozuyor, sonra [[Tween]] çeyrek saniyede geri getiriyor. [[TRANS_BACK]] biraz fazla kaçırıp döndüğü için lastik gibi duruyor.

Üst üste iki zıplamada eski tween hâlâ çalışıyor olabilir. O yüzden önce [[kill()]] çağrılıyor, yoksa ikisi aynı ölçeği çekiştirir.

Zıplarken uzuyor (0.75, 1.3), sert inince eziliyor (1.3, 0.7). Bunları kendi [[player.gd]]'ne ekle. Yukarıya, öbür değişkenlerin altına:

~~~
@export var hard_landing_speed: float = 150.0
@onready var _visual: Visual = $Visual
~~~

[[_physics_process]] içindeki [[move_and_slide()]] satırının yerine:

~~~
	var was_on_floor := is_on_floor()
	var fall_speed := velocity.y
	move_and_slide()
	if is_on_floor() and not was_on_floor and fall_speed > hard_landing_speed:
		_visual.squash(Vector2(1.3, 0.7))
~~~

Zıpladığın yere, [[velocity.y]] satırının altına da [[_visual.squash(Vector2(0.75, 1.3))]].`,
          k: [
            'Zıplarken uzuyor, inince eziliyor',
            'Küçük basamaktan inince ezilmiyor',
            "Ölçek her seferinde (1, 1)'e dönüyor",
          ],
          kod: ['visual.gd'],
        },
        {
          ad: 'İnişte toz',
          m: R`
[[Player]]'a [[GPUParticles2D]] ekle, adı [[Dust]]. Process Material alanına yeni bir **ParticleProcessMaterial** koy. Toz ayaktan çıkacağı için bu da ayak hizasında.

- **One Shot** açık, **Emitting** kapalı: sadece kod isteyince, bir kez.
- **Explosiveness** 1: bütün taneler aynı anda çıkar.
- Malzemede yön (0, -1, 0), Spread 85, ilk hız 25 ile 60 arası, yerçekimi (0, 60, 0), ölçek 2 ile 4 arası. Rengi toprak kahvesi yap, beyaz bırakırsan bulutun önünde görünmüyor.

Kodda iki satır var: yukarıda [[@onready var _dust: GPUParticles2D = $Dust]], sert inişte de [[squash]] satırının altında [[_dust.restart()]]. Deneme için editörde [[Dust]] seçiliyken Emitting kutusunu da işaretleyebilirsin, tek seferlik patlayıp kendi kapanır.`,
          k: ['Sert inişte ayağın dibinden toz çıkıyor', 'Yürürken ya da dururken toz yok'],
          kod: ['player.gd'],
        },
        {
          ad: 'Vurulunca parlama',
          m: R`
[[Body]]'yi seç, Denetleyici'de Material alanına yeni bir **ShaderMaterial** koy ve üstüne tıkla. Açılan Shader alanından yeni bir gölgelendirici (Shader) oluştur, adı [[flash.gdshader]]. Örnekteki kodu içine yaz.

[[fragment()]] görüntünün her pikseli için çalışıyor. [[mix]] iki rengi karıştırıyor: [[flash_amount]] 0 iken resmin kendisi, 1 iken düz beyaz. Saydam yerlere dokunmuyor.

Malzemenin Resource bölümünde **Local to Scene** kutusunu işaretle. İşaretlemezsen aynı sahneden çıkan bütün kopyalar tek malzemeyi paylaşır, birine vurunca hepsi parlar.

Örnekteki [[take_hit()]] fonksiyonunu [[player.gd]]'ne ekle. Sonra bölüme bir diken koy, üstüne yürü.`,
          k: [
            'Dikene değince karakter bir an bembeyaz oluyor',
            'Kenarındaki saydam alan beyaz kutu olarak görünmüyor',
            'flash_time 0.05 ve 0.3 iken nasıl durduğuna baktın',
          ],
          kod: ['flash.gdshader', 'spike.gd'],
        },
        {
          ad: 'Sarsıntı, duruş ve kıyas',
          m: R`
Vuruşu ağırlaştıran iki şey kaldı.

- **Sarsıntı:** [[shaking_camera.gd]]'yi [[Camera]]'ya bağla. [[shake()]] çağrılınca kamera birkaç piksel oynuyor ve çeyrek saniyede duruluyor.
- **Duruş:** [[_freeze()]] oyunu çok kısa bir an neredeyse durduruyor. Bekleyen zamanlayıcı bu yavaşlamadan etkilenmiyor, yoksa kendi bitişini de geciktirirdi.

Şimdi en önemlisi. Köke [[level.gd]]'yi bağla, **E** tuşu bütün efektleri açıp kapatsın. Dikene bir açıkken, bir kapalıyken değ. Hareket kodu iki halde de aynı, değişen sadece gördüklerin.

Sonra ayarla. Sarsıntı 5 yerine 20 olunca vuruş güçlenmiyor, sadece ekranı takip etmek zorlaşıyor. Oyunda daha küçük olaylar da var, onlara daha küçük efekt kalsın. Her şey sarsılırsa hiçbiri önemli görünmez.`,
          k: [
            'Efektler kapalıyken oyun aynı hareket ediyor',
            'Vuruş açıkken ve kapalıyken nasıl fark ettiğini bir cümleyle anlattın',
            'Sarsıntıyı fazla kaçırıp geri düşürdün',
          ],
          kod: ['shaking_camera.gd', 'level.gd'],
        },
      ],
      kod: {
        'visual.gd': R`
class_name Visual
extends Node2D
## Effects for the eye only. Collision shapes stay untouched.

@export var squash_time: float = 0.25
@export var flash_time: float = 0.12

var _squash_tween: Tween
var _flash_tween: Tween

@onready var _material: ShaderMaterial = $Body.material


func squash(amount: Vector2) -> void:
	if _squash_tween:
		_squash_tween.kill()
	scale = amount
	_squash_tween = create_tween()
	_squash_tween.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	_squash_tween.tween_property(self, "scale", Vector2.ONE, squash_time)


func flash() -> void:
	if _flash_tween:
		_flash_tween.kill()
	_material.set_shader_parameter("flash_amount", 1.0)
	_flash_tween = create_tween()
	_flash_tween.tween_property(_material, "shader_parameter/flash_amount", 0.0, flash_time)
`,
        'player.gd': oyuncu({ his: true }),
        'flash.gdshader': R`
shader_type canvas_item;

uniform vec4 flash_color : source_color = vec4(1.0);
uniform float flash_amount : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	COLOR.rgb = mix(COLOR.rgb, flash_color.rgb, flash_amount);
}
`,
        'shaking_camera.gd': R`
class_name ShakingCamera
extends Camera2D
## Moves the view a few pixels, then calms down.

@export var shake_time: float = 0.25

var _strength: float = 0.0
var _left: float = 0.0


func shake(strength: float) -> void:
	_strength = strength
	_left = shake_time


func _process(delta: float) -> void:
	_left = maxf(_left - delta, 0.0)
	var amount := _strength * _left / shake_time
	offset = Vector2(randf_range(-amount, amount), randf_range(-amount, amount))
`,
        'level.gd': R`
extends Node2D
## Turns every effect on and off, so you can compare.

@onready var _player: Player = $Player


func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("effects"):
		_player.effects_on = not _player.effects_on
	%EffectsLabel.text = "E: efektler %s" % ("açık" if _player.effects_on else "kapalı")
`,
        'spike.gd': R`
class_name Spike
extends Area2D
## Hurts the player on touch.


func _ready() -> void:
	body_entered.connect(_on_body_entered)


func _on_body_entered(body: Node2D) -> void:
	if body is Player:
		body.take_hit()
`,
      },
      ek: [
        'Aynı visual.gd dosyasını bir düşmana tak, vurulunca o da parlasın',
        'Dash atarken de toz çıkar, yönü gidişin tersine olsun',
      ],
    },

    {
      id: 'g-hata',
      kisa: true,
      ad: 'Hatayı yerinde yakala',
      renk: '#4caf6a',
      bolum: 's',
      ozet: 'Bilerek bozulmuş küçük bir oyun. İçindeki dört hatayı print yazmadan, hata ayıklayıcıyla bulacaksın. Sonuncusunda ipucu yok.',
      ogren: [
        'Kırmızı hatayı ve yığını okumak',
        'Kesme noktası koyup satır satır ilerlemek',
        "Çalışan oyunun scene tree'sine bakmak",
      ],
      tus: [['ui_left …', "Ok tuşları Godot'ta hazır gelir"]],
      sahne: {
        'player.tscn': [
          'Player',
          'CharacterBody2D',
          { script: 'player.gd', motion_mode: 1, not: 'Motion Mode: Floating' },
          [
            ['Body', 'Sprite2D', kare('c', 0, { scale: [2, 2], position: [0, -4] }, 'Scale (2, 2), konum (0, -4)')],
            ['Shape', 'CollisionShape2D', daire(14)],
          ],
        ],
        'coin.tscn': [
          'Coin',
          'Area2D',
          { script: 'coin.gd' },
          [
            ['Body', 'Sprite2D', kare('t', 151, { scale: [2, 2] }, 'Scale (2, 2)')],
            ['Shape', 'CollisionShape2D', daire(12)],
          ],
        ],
        'game.tscn': [
          'Game',
          'Node2D',
          { script: 'game.gd' },
          [
            tasZemin(24, 14, 3),
            ['Trail', 'Node2D'],
            [
              'Coins',
              'Node2D',
              {},
              [
                ['Coin1', 'coin.tscn', { position: [300, 200] }],
                ['Coin2', 'coin.tscn', { position: [400, 200] }],
                ['Coin3', 'coin.tscn', { position: [500, 200] }],
              ],
            ],
            ['Player', 'player.tscn', { position: [150, 200] }],
            ['HUD', 'CanvasLayer', {}, [['ScoreLabel', 'Label', { ...yazi({ position: [16, 16] }, ''), tek: false }]]],
          ],
        ],
      },
      adim: [
        {
          ad: 'Bozuk oyunu kur',
          m: R`
Sahneleri kurmakla uğraşma. Bu sayfanın başındaki **Başlangıç dosyası**nı indir, Godot'nun proje listesinde İçe Aktar (Import) de. Üç sahne ve bozuk script'ler içinde. [[game.gd]] içindeki yanlışları görürsen de **şimdilik düzeltme**. Amaç hatayı bulmaktan çok, nasıl arandığını görmek.

Oyun şöyle olmalıydı: ok tuşlarıyla geziyorsun, her para 10 puan, arkanda bir saniye sonra kaybolan noktalar kalıyor. Son parayı alınca "Bitti!" yazıyor.

F6 ile [[game.tscn]]'yi çalıştır. Oyun daha açılırken duracak, bu beklenen şey.`,
          k: ['Oyun açılırken durdu ve editör öne geldi', 'game.gd içinde bir satır işaretlendi'],
          kod: ['game.gd', 'player.gd', 'coin.gd'],
        },
        {
          ad: 'Kırmızı hatayı oku',
          m: R`
Altta **Hata Ayıklayıcı (Debugger)** açıldı. Mesaj şu:

~~~
Invalid assignment of property or key 'text' with value of type 'String' on a base object of type 'null instance'.
~~~

Sondan oku: [[null instance]], yani ortada node yok. Kod, olmayan bir şeyin [[text]]'ini değiştirmeye çalışmış. Demek ki [[_score_label]] boş.

Hemen altta yığın (Stack Frames) var. En üstteki satır durduğun yer, [[_show_score]]. Altındaki onu çağıran, [[_ready]]. Satırlara tıkla, editör oraya götürür. Hatanın patladığı yer ile yapıldığı yer burada farklı: [[_score_label]] yukarıda, [[@onready]] satırında dolduruluyor.

**Hatalar (Errors)** sekmesine de bak. Orada "Node not found" ile başlayan ve aradığı yolu yazan bir satır var. Yolu scene tree'yle harf harf karşılaştır, düzelt, yeniden çalıştır.`,
          k: [
            "Mesajdaki null instance'ın hangi değişken olduğunu buldun",
            "Yığında bir alt satıra tıklayıp _ready'ye gittin",
            'Yolu düzelttin, oyun açılıyor ve "Skor 0" yazıyor',
          ],
        },
        {
          ad: 'Satır satır yürüt',
          m: R`
Üç parayı da topla. Skor 30 olmalı, 20 oldu. Bu sefer kırmızı bir şey yok, o yüzden kodu durdurup içine bakacağız.

[[_connect_coins]] içinde [[var coin: Coin = coins[i]]] satırının numarasının soluna tıkla (ya da F9), kırmızı bir işaret çıkar. Buna **kesme noktası (breakpoint)** denir. Çalıştır, oyun tam orada durur.

- Hata Ayıklayıcı'nın sağında o anki değişkenler listeli. [[i]] kaç?
- **Üstünden Geç (Step Over)**, F10: bir satır ilerler, çağrılan fonksiyonun içine girmez. **İçine Gir (Step Into)**, F11: girer.
- F10 ile döngüyü sonuna kadar yürüt, [[i]] hangi değerleri alıyor say.
- **Devam Et (Continue)**, F12: oyun kaldığı yerden akar.

Dizinin ilk elemanı kaçıncı sıradaydı? Döngüyü düzelt, işarete tekrar tıklayıp kaldır.`,
          k: [
            'i değişkenini hata ayıklayıcıda gördün',
            'Hangi paranın hiç bağlanmadığını söyleyebiliyorsun',
            'Üç para 30 puan veriyor',
          ],
        },
        {
          ad: 'Çalışan oyunun içine bak',
          m: R`
Bu hata sessiz: oyun doğru görünüyor ama uzun oynayınca ağırlaşır. Oyunu çalıştır ve kapatmadan editöre dön.

Sahne panelinin üstünde **Uzak (Remote)** ve **Yerel (Local)** düğmeleri çıktı. Uzak, o an çalışan oyunun ağacı. [[Trail]]'i aç, içi durmadan doluyor. Hata Ayıklayıcı → İzleyiciler (Monitors) altındaki node sayısı da hep yukarı gidiyor.

Yerel'e geri dön ve [[_drop_dot]]'a bak. Nokta ekleniyor, silen kimse yok. [[DOT_LIFETIME]] sabiti de tanımlanmış ama hiçbir yerde kullanılmıyor. Eksik satırı sen yaz.`,
          k: ["Uzak ağaçta Trail'in altı dolarken gördün", 'Düzeltince nokta sayısı 10 civarında sabitlendi'],
        },
        {
          ad: 'Sonuncusu sende',
          m: R`
Üç para, 30 puan, noktalar siliniyor. Ama son parayı alınca "Bitti!" yazmıyor. Kırmızı bir şey de yok.

Bu sefer nereye bakacağını söylemiyorum. Elinde kesme noktası, değişken listesi ve Uzak ağaç var, üçü bu iş için yetiyor. Koda bakıp tahmin etme, önce oyunu doğru yerde durdur ve sayının gerçekten kaç olduğunu gör.

Bulduğunda sebebi seni şaşırtabilir. Yine de önce kendin uğraş. Yarım saat geçtiyse [[game_fixed.gd]]'ye bak, düzeltmenin üstünde sebebi yazıyor. Tek doğru çözüm o değil, seninki başka türlü çalışıyorsa kalsın.`,
          k: [
            'Koşulun olduğu satırda oyunu durdurdun',
            'Son para alınırken sayının kaç olduğunu gördün',
            '"Bitti!" yazıyor',
            'Dört hatayı da birer cümleyle anlatabiliyorsun',
          ],
          kod: ['game_fixed.gd'],
        },
      ],
      kod: {
        'game.gd': HATALI,
        'player.gd': R`
extends CharacterBody2D
## Moves in eight directions.

@export var speed: float = 220.0


func _physics_process(_delta: float) -> void:
	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * speed
	move_and_slide()
`,
        'coin.gd': R`
class_name Coin
extends Area2D
## Reports its value when something walks into it.

signal collected(value: int)

@export var value: int = 10


func _ready() -> void:
	body_entered.connect(_on_body_entered)


func _on_body_entered(_body: Node2D) -> void:
	collected.emit(value)
	queue_free()
`,
        'game_fixed.gd': ONARIK,
      },
      ek: [
        "Kendi projende bir node'un adını bozup hatayı baştan sona sen oku",
        'Kesme noktasında dururken Değerlendirici (Evaluator) sekmesine coins.size() yaz',
      ],
    },

    {
      id: 'g-cikis',
      kisa: true,
      ad: 'Oyununu dışarı çıkar',
      renk: '#b8860b',
      bolum: 'g',
      ozet: "Oyunun Godot'suz bir bilgisayarda ve tarayıcıda açılıyor. Sonunda arkadaşına atacağın bir link var.",
      ogren: [
        'Dışa aktarma şablonları ve hazır ayarlar',
        'Windows ve Web sürümü almak',
        'Dışarıda çıkan hatayı okumak',
      ],
      sahne: {
        'build_label.tscn': [
          'BuildLabel',
          'CanvasLayer',
          {},
          [
            [
              'Label',
              'Label',
              { script: 'build_label.gd', ...yazi({ position: [16, 606] }, 'Konum (16, 606)'), tek: false },
            ],
          ],
        ],
        'catch.tscn': [
          'Catch',
          'Node2D',
          { script: 'catch.gd', not: 'Ana sahne' },
          [
            gok(),
            ['Coin', 'Sprite2D', kare('t', 151, { scale: [5, 5], position: [576, 400] }, 'Scale (5, 5)')],
            [
              'HUD',
              'CanvasLayer',
              {},
              [
                ['ScoreLabel', 'Label', yazi({ position: [16, 10] })],
                [
                  'TimeLabel',
                  'Label',
                  yazi({
                    offset_left: 936,
                    offset_top: 10,
                    offset_right: 1136,
                    offset_bottom: 42,
                    horizontal_alignment: 2,
                  }),
                ],
                [
                  'Menu',
                  'VBoxContainer',
                  {
                    tek: true,
                    offset_left: 326,
                    offset_top: 200,
                    offset_right: 826,
                    offset_bottom: 330,
                    'theme_override_constants/separation': 16,
                    not: 'Benzersiz ad',
                  },
                  [
                    ['MessageLabel', 'Label', yazi({ horizontal_alignment: 1 })],
                    [
                      'StartButton',
                      'Button',
                      {
                        tek: true,
                        text: 'Başla',
                        custom_minimum_size: [0, 64],
                        'theme_override_font_sizes/font_size': 24,
                        not: 'Benzersiz ad, en az 64 yüksek',
                      },
                    ],
                  ],
                ],
              ],
            ],
            ['CatchSound', 'AudioStreamPlayer', { stream: { dosya: 'coin.wav' }, not: 'Stream: coin.wav' }],
            [
              'MissSound',
              'AudioStreamPlayer',
              { stream: { dosya: 'hurt.wav' }, volume_db: -8, not: 'Stream: hurt.wav, Volume dB -8' },
            ],
            ['EndSound', 'AudioStreamPlayer', { stream: { dosya: 'win.wav' }, not: 'Stream: win.wav' }],
            ['BuildLabel', 'build_label.tscn'],
          ],
        ],
      },
      adim: [
        {
          ad: 'Hazırla',
          m: R`
Şimdiye kadar yaptığın projelerden birini seç, karakterli olan iyi gider. Ana sahnesi ayarlı olsun, F5 ile hatasız açılsın.

Elinde göndermek istediğin bir oyun yoksa örnekteki **Para yakala**'yı kullan. Yirmi saniyelik küçük bir oyun: para kaybolmadan üstüne tıklıyorsun, yakaladıkça hızlanıyor. Sadece tıklama istediği için telefonun tarayıcısında da oynanıyor. Sayfanın başındaki **Bitmiş hali** dosyasını indirip doğrudan 2. adıma geçebilirsin.

Proje Ayarları → Genel (General) sekmesinde Uygulama → Yapılandırma (Application → Config) altındaki **sürüm (Version)** alanına [[0.1.0]] yaz.

[[build_label.tscn]]'yi kur ve ana sahnene sürükle. Kökü [[CanvasLayer]], çünkü onun içindekiler kamerayla kaymaz, hep ekranın köşesinde durur. Köşede sürümü, hangi sistemde çalıştığını ve oyunun kaçıncı kez açıldığını yazıyor. Son sayı [[user://]] altına kaydediliyor, dışarıda kaydın çalıştığını buradan anlayacaksın.

Düzenleyici → Dışa Aktarım Şablonlarını Yönet (Editor → Manage Export Templates) penceresini aç. Çevrimdışı diyorsa **Çevrimiçi Ol (Go Online)** de. Listeden **Windows** ve **Web** şablonlarını indir. Bir kez yapıyorsun, ama her Godot sürümü kendi şablonunu ister.`,
          k: [
            'Köşede "v0.1.0" ve "Windows" yazıyor',
            "Her F5'te açılış sayısı bir artıyor",
            'Şablonlar kurulu görünüyor',
          ],
          kod: ['build_label.gd', 'catch.gd'],
        },
        {
          ad: 'Windows sürümü',
          m: R`
Proje → Dışa Aktar (Project → Export) → **Ekle (Add)** → **Windows Desktop**. Altta kırmızı bir uyarı yoksa hazırsın.

**Projeyi Dışa Aktar (Export Project)** de. Proje klasörünün **dışında** boş bir klasör seç, adı [[oyunum.exe]]. İlk denemede **Hata Ayıklama İle Dışa Aktar (Export With Debug)** işaretli kalsın.

Klasörde üç dosya çıkar: [[oyunum.exe]], [[oyunum.pck]] ve [[oyunum.console.exe]]. Oyunun bütün içeriği [[.pck]] içinde, sadece [[.exe]]'yi gönderirsen açılmaz. Arkadaşına verirken klasörü zip'le.

Windows tanımadığı bir exe için uyarı gösterebilir, çünkü oyunun imzalı değil.`,
          k: [
            'Oyun Godot kapalıyken çift tıklayınca açılıyor',
            'Açılış sayısı burada da artıyor',
            "Zip'i başka bir klasöre ya da bilgisayara açıp denedin",
          ],
        },
        {
          ad: 'Web sürümü',
          m: R`
Aynı pencerede bir hazır ayar daha ekle: **Web**. Boş bir klasöre dışa aktar, dosya adı **[[index.html]]** olsun. itch.io bu adı arıyor.

[[index.html]]'e çift tıklarsan çalışmaz, tarayıcı oyunun dosyalarını diskten okutmaz. Denemek için editörün sağ üstündeki **Uzaktan Dağıtım (Remote Deploy)** simgesi → **Tarayıcıda Çalıştır (Run in Browser)**. Godot küçük bir sunucu açıp oyunu tarayıcıda gösterir.

Tarayıcılar kullanıcı bir yere tıklamadan ses çalmaz. Oyunun bir "Başla" düğmesiyle açılırsa bu sorun kendiliğinden kalkar.`,
          k: ['Oyun tarayıcıda oynanıyor', 'Köşede "Web" yazıyor', 'Sayfayı yenileyince açılış sayısı artıyor'],
        },
        {
          ad: 'Hatayı dışarıda oku',
          m: R`
Dışarıda Çıktı paneli yok, ama yazıları yine görebilirsin.

- **Windows:** [[oyunum.console.exe]]'yi aç. Yanında siyah bir pencere gelir, [[print]] ve hatalar oraya yazılır.
- **Web:** Tarayıcıda F12 → Console.

Editörde çalışıp dışarıda bozulmanın en sık sebebi büyük küçük harf. Dosya [[coin.tscn]] iken kodda [[res://scenes/Coin.tscn]] yazarsan Windows'ta editör açar, dışa aktarılan oyun bulamaz. Bunu bir kez bilerek yap ve konsolda hangi satırın çıktığına bak. Dosya adlarını hep küçük harfle yazarsan başına gelmez.`,
          k: [
            'Konsol penceresinde kendi sürüm satırını gördün',
            'Tarayıcı konsolunda da aynı satırı buldun',
            'Harf hatasını çıkarıp konsolda okudun, sonra düzelttin',
          ],
        },
        {
          ad: 'Gizli sayfaya yükle',
          m: R`
Web klasörünün **içindeki** dosyaları seçip zip'le, [[index.html]] zip'i açınca hemen karşına çıksın.

itch.io'da hesap aç, yeni bir proje oluştur. Tür olarak **HTML** seç, zip'i yükle ve tarayıcıda oynanacağını işaretle. Oyun alanını kendi pencere boyutuna göre ayarla: hiç dokunmadıysan 1152×648.

Görünürlüğü **Draft** bırak. Bu haldeyken sayfayı sen ve gizli linki verdiğin kişiler görür, aramada çıkmaz. Linki bir arkadaşına at. Oyunun klavye istiyorsa bilgisayarda açsın, Para yakala telefonda da olur.`,
          k: [
            'Oyun itch.io sayfanda açılıyor',
            'Bir arkadaşın kendi cihazında oynadı',
            'Tarayıcı konsolunda kırmızı satır yok',
          ],
        },
      ],
      kod: {
        'catch.gd': R`
extends Node2D
## Click the coin before it moves away. Each catch makes it faster.

const GAME_TIME := 20.0
const FIRST_STAY := 1.4
const SHORTEST_STAY := 0.55
const FASTER_PER_COIN := 0.05
const CLICK_RADIUS := 60.0
const AREA := Rect2(100, 110, 952, 420)
const PATH := "user://best_score.txt"

var _score: int = 0
var _best: int = 0
var _time_left: float = 0.0
var _stay_left: float = 0.0
var _is_playing: bool = false

@onready var _coin: Sprite2D = $Coin


func _ready() -> void:
	%StartButton.pressed.connect(start)
	if FileAccess.file_exists(PATH):
		_best = int(FileAccess.get_file_as_string(PATH))
	%MessageLabel.text = "Parayı kaybolmadan yakala.\nBoşa tıklarsan bir puan gider."


func start() -> void:
	_score = 0
	_time_left = GAME_TIME
	_is_playing = true
	%Menu.hide()
	_move_coin()


func _process(delta: float) -> void:
	if not _is_playing:
		return
	_time_left -= delta
	_stay_left -= delta
	if _stay_left <= 0.0:
		_move_coin()
	%ScoreLabel.text = "Para %d" % _score
	%TimeLabel.text = "%d sn" % ceili(_time_left)
	if _time_left <= 0.0:
		_finish()


# A tap on a touch screen arrives here as a mouse click too.
func _unhandled_input(event: InputEvent) -> void:
	if not _is_playing or not event is InputEventMouseButton:
		return
	if not event.pressed or event.button_index != MOUSE_BUTTON_LEFT:
		return
	if event.position.distance_to(_coin.position) < CLICK_RADIUS:
		_score += 1
		$CatchSound.play()
		_move_coin()
	else:
		_score = maxi(_score - 1, 0)
		$MissSound.play()


func _move_coin() -> void:
	_coin.position = AREA.position + Vector2(randf(), randf()) * AREA.size
	_stay_left = maxf(FIRST_STAY - _score * FASTER_PER_COIN, SHORTEST_STAY)


func _finish() -> void:
	_is_playing = false
	$EndSound.play()
	var is_record := _score > _best
	if is_record:
		_best = _score
		_save_best()
	%MessageLabel.text = "%d para yakaladın.\n%s" % [_score, "Yeni rekor!" if is_record else "Rekorun %d." % _best]
	%Menu.show()


func _save_best() -> void:
	var file := FileAccess.open(PATH, FileAccess.WRITE)
	if file == null:
		push_error("Rekor yazılamadı: %s" % error_string(FileAccess.get_open_error()))
		return
	file.store_string(str(_best))
`,
        'build_label.gd': R`
class_name BuildLabel
extends Label
## Shows version, platform and launch count. The count proves that saving works.

const PATH := "user://launch_count.txt"


func _ready() -> void:
	var version: String = ProjectSettings.get_setting("application/config/version")
	text = "v%s  %s  açılış: %d" % [version, OS.get_name(), _count_launch()]
	print(text)


func _count_launch() -> int:
	var count := 1
	if FileAccess.file_exists(PATH):
		count += int(FileAccess.get_file_as_string(PATH))
	var file := FileAccess.open(PATH, FileAccess.WRITE)
	if file == null:
		push_error("Kayıt yazılamadı: %s" % error_string(FileAccess.get_open_error()))
		return count
	file.store_string(str(count))
	return count
`,
      },
      ek: [
        'Kendi simgeni ve açılış ekranını koy: Proje Ayarları, Application altında',
        'Ekrana dokunmatik düğmeler ekle (TouchScreenButton), web sürümünü telefonda da aç',
      ],
    },
  );
})(typeof window !== 'undefined' ? window : globalThis);
