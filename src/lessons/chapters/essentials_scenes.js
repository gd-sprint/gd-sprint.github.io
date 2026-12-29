/* essentials_scenes.js — sahne temelleri: hangi node, çarpışma katmanları, oyunun akışı, animasyon. Biçimi essentials.js'in başında anlatılıyor. */
(function (root) {
  'use strict';
  const YENI = root.YENIDERS;

  YENI('animasyon', 'd', 'Doğru anda doğru animasyon', {
    b: {
      s: 'Zıpla tuşuna basınca zıplama animasyonu oynasın istedin. Karakter havada ama ekranda koşuyor! Neden?',
      kod: 'if Input.is_action_just_pressed("jump"):\n\tsprite.play("jump")\nif velocity.x != 0:\n\tsprite.play("run")\nelse:\n\tsprite.play("idle")',
      o: [
        'Alttaki satırlar aynı karede başka bir animasyon başlatıyor',
        'Zıplama animasyonu çok kısa, hemen bitiyor',
        '[[play]] havadayken çalışmaz',
      ],
      n: [
        'Animasyon uzun olsa da görünmezdi. O karede en son hangi [[play]] çalışıyor?',
        '[[play]] yere bakmaz, her yerde çalışır. Ondan sonra gelen satırlara bak.',
      ],
      a: 'Bir karede birkaç [[play]] çalışırsa sonuncusu kalır. Bu yüzden animasyonu tuşa göre seçme. Karakterin o anki durumuna bak, **tek bir ad** seç ve karenin sonunda bir kez oynat.',
      parca: 'var next = pick_animation(on_floor, velocity)\nsprite.play(next)',
    },
    k: `AnimatedSprite2D, resimleri sırayla göstererek karakteri canlandıran node'dur. Her animasyonun bir adı vardır, [[play("run")]] yazınca o ad oynar.

Hangi adın oynayacağını tek bir fonksiyon seçsin. Yüzen bir balık şöyle seçer:

~~~
func pick_animation(in_water, speed):
    if not in_water:
        return "flop"
    if speed.x != 0:
        return "swim"
    return "float"
~~~

Şartlar yukarıdan aşağı denenir ve ilk tutan kazanır. Karadaki balık ne kadar hızlı olursa olsun çırpınır, bu yüzden o soru en üstte.

### Yükseliyor mu, düşüyor mu?

Godot'da [[y]] aşağı doğru büyür. [[velocity.y]] eksiyse karakter yükseliyordur, artıysa düşüyordur.

### Ne zaman seçmeli?

[[move_and_slide()]] satırından sonra seç. [[is_on_floor()]] cevabını o satır yeniler. Önce sorarsan bir önceki karenin cevabını alırsın.

### Her karede play demek sorun mu?

Hayır. Zaten oynayan animasyona [[play]] dersen baştan başlamaz, kaldığı yerden devam eder.

### Sık yapılan hata

Koşma gibi dönüp duran animasyonlar hiç bitmez, bu yüzden [[animation_finished]] signal'ini göndermez. Saldırı gibi bir kez oynaması gereken animasyonda döngüyü (Loop) editörden kapat.

Bitmiş bir animasyona yeniden [[play]] dersen baştan başlar. Bir kez oynayacaksa önce sor: [[if sprite.animation != next:]]`,
    g: `Karakter havadayken de koşuyor. Sahnede adı görünen animasyon, [[pick_animation]] fonksiyonunun seçtiği animasyon.

Fonksiyonu tamamla:

- Havada yükselirken [["jump"]], düşerken [["fall"]] versin.
- Yerde yürürken [["run"]], dururken [["idle"]] versin.

Tuşlar ve hareket hazır, onlara dokunma.`,
    bas: `extends CharacterBody2D

const SPEED = 200.0

var animation = "idle"

func pick_animation(on_floor, speed):
	if speed.x != 0:
		return "run"
	return "idle"

func _physics_process(delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += 1500 * delta
	if is_on_floor() and Input.is_action_just_pressed("jump"):
		velocity.y = -640
	move_and_slide()
	animation = pick_animation(is_on_floor(), velocity)`,
    z: `extends CharacterBody2D

const SPEED = 200.0

var animation = "idle"

func pick_animation(on_floor, speed):
	if not on_floor:
		if speed.y < 0:
			return "jump"
		return "fall"
	if speed.x != 0:
		return "run"
	return "idle"

func _physics_process(delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	velocity.y += 1500 * delta
	if is_on_floor() and Input.is_action_just_pressed("jump"):
		velocity.y = -640
	move_and_slide()
	animation = pick_animation(is_on_floor(), velocity)`,
    i: [
      'Karakter hem havada hem sağa gidiyor olabilir. Bu durumda hangi soru önce gelmeli?',
      'En üste [[if not on_floor:]] yaz. İçinde [[speed.y]] sayısının eksi olup olmadığına bak.',
      'Havadaki kısım: [[if speed.y < 0:]] ise [["jump"]], değilse [["fall"]] döndür. Altındaki satırlar aynı kalsın.',
    ],
    t: [
      ['Sağa giderken zıplıyor: jump', T => sec(T, false, 200, -300, 'jump')],
      ['Sola giderken düşüyor: fall', T => sec(T, false, -200, 300, 'fall')],
      ['Yerinde zıplıyor: jump', T => sec(T, false, 0, -300, 'jump')],
      ['Dümdüz düşüyor: fall', T => sec(T, false, 0, 300, 'fall')],
      ['Yerde sola yürüyor: run', T => sec(T, true, -200, 0, 'run')],
      ['Yerde koşuyor, hızı biraz aşağı: run', T => sec(T, true, 200, 25, 'run')],
      ['Yerde duruyor: idle', T => sec(T, true, 0, 0, 'idle')],
      [
        'Koşarken zıplayınca sırayla run, jump, fall, run',
        T => {
          const s = T.sim({
              level: ['##############################'].concat(Array(10).fill('#............................#'), [
                '#.P..........................#',
                '##############################',
              ]),
            }),
            a = [];
          s.run(0.3, []);
          const yaz = q => {
            const x = String(q.get('animation'));
            if (a[a.length - 1] !== x) a.push(x);
          };
          s.run(0.2, ['ui_right'], yaz);
          s.run(1.3, ['ui_right', 'jump'], yaz);
          return a.join() === 'run,jump,fall,run'
            ? true
            : 'Sıra böyle olmalıydı: run, jump, fall, run. Seninki: ' + a.join(', ');
        },
      ],
    ],
    oyun: 'Zıplama ve düşme animasyonu ayrı olunca oyuncu yere bakmadan da ne zaman ineceğini sezer. Platform oyunlarının çoğunda bu yüzden ikisi ayrı çizilir.',
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      label: 'animation',
      anim: true,
      level: [
        '####################',
        '#..................#',
        '#..................#',
        '#...........C......#',
        '#..................#',
        '#.........#####....#',
        '#..................#',
        '#...C..............#',
        '#..................#',
        '#..................#',
        '#.P..............C.#',
        '####################',
      ],
    },
    c: [
      [
        'var on_floor = true\nvar speed_y = 0\n\nfunc move():\n\ton_floor = speed_y >= 0\n\nfunc _ready():\n\tspeed_y = -640\n\tprint(on_floor)\n\tmove()\n\tprint(on_floor)',
        ['true\nfalse', 'false\nfalse', 'true\ntrue'],
        'Hızı yazmak karakteri yerden kaldırmaz. Yerde olup olmadığı `move()` çalışınca yenilenir.',
        [
          'İlk `print` çalıştığında `move()` daha çalışmadı.',
          '`move()` hızın eksi olduğunu görüyor. `on_floor` ne olur?',
        ],
      ],
      [
        'var current = ""\nvar picture = 0\n\nfunc play(animation):\n\tif animation == current:\n\t\treturn\n\tcurrent = animation\n\tpicture = 0\n\nfunc _ready():\n\tplay("run")\n\tpicture = 5\n\tplay("run")\n\tprint(picture)\n\tplay("jump")\n\tprint(picture)',
        ['5\n0', '0\n0', '5\n5'],
        "Aynı animasyon yeniden istenince kaldığı resimden devam etti. Ad değişince baştan başladı. Godot'daki `play` de böyle davranır.",
        [
          'İkinci `play("run")` geldiğinde `current` zaten `"run"`. Fonksiyon orada ne yapıyor?',
          '`"jump"` yeni bir ad, bu yüzden `picture` sıfırlandı.',
        ],
      ],
    ],
    h: [
      [
        'func pick(speed_y):\n\tif speed_y > 0:\n\t\treturn "jump"\n\treturn "fall"\n\nfunc _ready():\n\tprint("yükselirken: ", pick(-300))\n\tprint("düşerken: ", pick(300))',
        2,
        '\tif speed_y < 0:',
        'yükselirken: jump\ndüşerken: fall',
        '`y` aşağı doğru büyür. Yükselen karakterin `y` hızı eksidir.',
        'İki animasyon yer değiştirmiş. Yükselirken `speed_y` eksi mi, artı mı?',
        'yükselirken: fall\ndüşerken: jump',
      ],
      [
        'func pick(health, on_floor):\n\tif not on_floor:\n\t\treturn "jump"\n\tif health <= 0:\n\t\treturn "dead"\n\treturn "idle"\n\nfunc _ready():\n\tprint(pick(3, false))\n\tprint(pick(0, false))',
        2,
        '\tif not on_floor and health > 0:',
        'jump\ndead',
        'Canı biten karakter havada olsa da ölme animasyonu oynamalı. Zıplama artık sadece canı olan karaktere bakıyor.',
        'Karakter havada vuruldu, canı 0 oldu ama hâlâ zıplıyor görünüyor. İlk şart onun canına bakıyor mu?',
        'jump\njump',
      ],
    ],
    q: [
      [
        'Karakter yürüdüğü yöne baksın. Durunca son baktığı yöne bakmaya devam etsin.',
        'var facing_left = false\n\nfunc frame(direction):\n\tfacing_left = direction < 0',
        'var facing_left = false\n\nfunc frame(direction):\n\tif direction != 0:\n\t\tfacing_left = direction < 0',
        [
          ['frame(-1)\nframe(0)\nreturn facing_left', 'true', 'Sola yürüyüp durdu: true'],
          ['frame(-1)\nframe(1)\nreturn facing_left', 'false', 'Sola, sonra sağa yürüdü: false'],
        ],
        '`direction` 0 iken yön değişmemeli.',
      ],
      [
        '`attack_left`, saldırının bitmesine kalan süre. 0\'dan büyükse koşarken de `"attack"` versin. Değilse yürürken `"run"`, dururken `"idle"` versin.',
        'func pick(attack_left, speed_x):\n\treturn "idle"',
        'func pick(attack_left, speed_x):\n\tif attack_left > 0:\n\t\treturn "attack"\n\tif speed_x != 0:\n\t\treturn "run"\n\treturn "idle"',
        [
          ['pick(0.2, 200)', '"attack"'],
          ['pick(0.2, 0)', '"attack"'],
          ['pick(0.0, -200)', '"run"'],
          ['pick(0.0, 0)', '"idle"'],
        ],
        'Saldırı koşmayı da durmayı da geçiyor. Önce hangisini sormalısın?',
      ],
    ],
  });
  function sec(T, yer, x, y, ok) {
    const s = T.sim({ level: ['#####', '#.P.#', '#####'] }),
      F = n => new T.GD.F(n),
      r = s.call('pick_animation', [yer, new T.GD.V2(x, y)]);
    return r === ok
      ? true
      : 'pick_animation(' + yer + ', Vector2(' + x + ', ' + y + ')) "' + ok + '" vermeliydi, "' + r + '" verdi.';
  }

  YENI('govde', 'g', 'Duvar, para, fıçı: hangi node?', {
    sahne: {
      kok: [
        'Level',
        'Node2D',
        { script: '@' },
        [
          ['Player', 'CharacterBody2D', {}],
          ['Barrel', 'RigidBody2D', {}],
        ],
      ],
    },
    b: {
      s: 'Bölüme bir para koydun, node türünü de duvarlarla aynı seçtin: StaticBody2D. Oyuncu paraya doğru koşuyor. Ne olur?',
      o: ['Oyuncu paraya çarpıp durur', 'Oyuncu paranın içinden geçer ve parayı alır', 'Para itilir ve yuvarlanır'],
      n: [
        'Duvarla aynı türü seçtin. Oyuncu duvarın içinden geçebiliyor mu?',
        'İtilip yuvarlanan tür RigidBody2D. StaticBody2D yerinden oynamaz.',
      ],
      a: 'StaticBody2D yolu kapatır. Paranın yolu kapatmaması, sadece "biri bana değdi" demesi gerekir. Bunu yapan node **Area2D**.',
      parca: 'coin.body_entered.connect(_on_coin_touched)',
    },
    k: `Godot'da bir şeye çarpan ya da değen node'ların dört ana türü var. Doğru türü iki soruyla bulursun.

### 1. Yolu kapatsın mı?

Kapatmayacaksa **Area2D** seç. İçine biri girince [[body_entered]], çıkınca [[body_exited]] signal'ini gönderir. Para, diken, lav ve kayıt noktası böyledir.

### 2. Kapatacaksa onu kim hareket ettiriyor?

- Kimse: **StaticBody2D**. Duvar, zemin, kilitli kapı.
- Senin kodun: **CharacterBody2D**. Oyuncu ve düşman. Hızını sen yazarsın, [[move_and_slide()]] yürütür. Kodla kayan platform için AnimatableBody2D var, üstündekini de taşır.
- Fizik: **RigidBody2D**. Fıçı, top, yıkılan kutular. Kendi düşer, itilince yuvarlanır.

### Signal'e bağlanmak

Kaplıcaya giren iyileşsin istiyorsun:

~~~
func _ready():
    $Spring.body_entered.connect(_on_spring_entered)

func _on_spring_entered(body):
    if body == $Player:
        health = 100
~~~

[[body]], içeri giren node'dur. Kaplıcaya fıçı da yuvarlanabilir, bu yüzden kimin girdiğine bak.

### Sık yapılan hatalar

- Bu node'ların şekli yoktur. İçine bir CollisionShape2D eklemezsen kimse ona çarpmaz, değmez. Editör node'un yanında sarı bir uyarı gösterir.
- CharacterBody2D bir sandığa yürüyünce onu kendiliğinden itmez, önünde durur. İtmesini istiyorsan çarptığı sandığa kodda [[apply_impulse()]] uygula.
- RigidBody2D'nin [[position]] değerini her karede kendin yazma, fizikle çekişirsin. Onu [[apply_impulse()]] ile it.`,
    g: `Bu bölümde her şey duvar gibi: hepsi StaticBody2D. Türleri düzelt.

- [[make("wall")]] duvar yapıyor, o doğru.
- [["coin"]]: Oyuncu içinden geçebilsin, değince haber versin.
- [["guard"]]: Bir muhafız. Yolu kapatsın, onu senin kodun yürütsün.
- [["crate"]]: Bir sandık. Yolu kapatsın, itilince fizik onu kaydırsın.

Sonra parayı çalıştır. [[place_coin()]] paranın signal'ini [[_on_coin_touched]] fonksiyonuna bağlasın. Paraya **oyuncu** değerse [[gold]] 1 artsın ve para [[queue_free()]] ile silinsin. Fıçı değerse bir şey olmasın.`,
    bas: `extends Node2D

var gold := 0
var coin: Node2D

func make(thing: String) -> Node2D:
	match thing:
		"wall":
			return StaticBody2D.new()
		"coin":
			return StaticBody2D.new()
		"guard":
			return StaticBody2D.new()
		"crate":
			return StaticBody2D.new()
	return null

func place_coin() -> void:
	coin = make("coin")
	add_child(coin)

func _on_coin_touched(body: Node2D) -> void:
	pass`,
    z: `extends Node2D

var gold := 0
var coin: Node2D

func make(thing: String) -> Node2D:
	match thing:
		"wall":
			return StaticBody2D.new()
		"coin":
			return Area2D.new()
		"guard":
			return CharacterBody2D.new()
		"crate":
			return RigidBody2D.new()
	return null

func place_coin() -> void:
	coin = make("coin")
	add_child(coin)
	coin.body_entered.connect(_on_coin_touched)

func _on_coin_touched(body: Node2D) -> void:
	if body == $Player:
		gold += 1
		coin.queue_free()`,
    i: [
      'Her biri için iki soruyu sor: yolu kapatsın mı, kapatıyorsa onu kim hareket ettiriyor?',
      "Signal'i para sahneye eklendikten sonra bağla. Değen şeyin oyuncu olup olmadığını fonksiyonun içinde sor.",
      '[[place_coin()]] sonuna [[coin.body_entered.connect(_on_coin_touched)]] yaz. [[_on_coin_touched]] içinde önce [[if body == $Player:]] diye sor. Altına [[gold += 1]] ve [[coin.queue_free()]] yaz.',
    ],
    t: [
      ['make("wall") is StaticBody2D', 'true', 'Duvar yerinde duruyor'],
      ['make("coin") is Area2D', 'true', 'Paranın içinden geçiliyor'],
      ['make("guard") is CharacterBody2D', 'true', 'Muhafızı kodun yürütüyor'],
      ['make("crate") is RigidBody2D', 'true', 'Sandığı fizik kaydırıyor'],
      [
        'place_coin()\nif not coin is Area2D:\n\treturn coin.get_class()\ncoin.body_entered.emit($Player)\nreturn gold',
        '1',
        'Oyuncu değince altın 1 olur',
      ],
      [
        'place_coin()\nif not coin is Area2D:\n\treturn coin.get_class()\ncoin.body_entered.emit($Barrel)\nreturn gold',
        '0',
        'Fıçı değince altın artmaz',
      ],
      [
        'place_coin()\nif not coin is Area2D:\n\treturn coin.get_class()\ncoin.body_entered.emit($Player)\n_ilerle(0.1)\nreturn [is_instance_valid(coin), has_node("Player")]',
        '[false, true]',
        'Alınan para silinir, oyuncu kalır',
      ],
      [
        'place_coin()\nif not coin is Area2D:\n\treturn coin.get_class()\ncoin.body_entered.emit(make("guard"))\nreturn gold',
        '0',
        'Muhafız değince altın artmaz',
      ],
    ],
    oyun: "Angry Birds'te kuşu ve kutuları fizik hareket ettirir. Super Mario Bros.'ta ise Mario'nun her adımını oyunun kodu hesaplar.",
    c: [
      [
        'func pick(blocks, mover):\n\tif not blocks:\n\t\treturn "Area2D"\n\tif mover == "code":\n\t\treturn "CharacterBody2D"\n\tif mover == "physics":\n\t\treturn "RigidBody2D"\n\treturn "StaticBody2D"\n\nfunc _ready():\n\tprint(pick(true, "physics"))  # top\n\tprint(pick(false, "code"))    # yükselen lav',
        ['RigidBody2D\nArea2D', 'RigidBody2D\nCharacterBody2D', 'StaticBody2D\nArea2D'],
        'Lavı kod yükseltiyor ama yolu kapatmıyor, oyuncu içine düşebiliyor. İlk soru bu yüzden önce geliyor.',
        ['Lav yolu kapatmıyor. Fonksiyon daha ilk şartta cevap veriyor.', 'Topu fizik hareket ettiriyor.'],
      ],
      [
        'var health = 3\n\nfunc _on_spikes_entered(body):\n\thealth -= 1\n\nfunc _ready():\n\tvar spikes = Area2D.new()\n\tspikes.body_entered.connect(_on_spikes_entered)\n\tspikes.body_entered.emit(self)  # girdi\n\tspikes.body_exited.emit(self)   # çıktı\n\tspikes.body_entered.emit(self)  # yine girdi\n\tprint(health)',
        ['1', '0', '2'],
        "`body_entered` her girişte bir kez gelir. İki giriş oldu, can 3'ten 1'e indi.",
        [
          'Çıkınca `body_exited` gelir, ona bağlı bir fonksiyon yok.',
          'Oyuncu çıkıp yeniden girdi, signal ikinci kez geldi.',
        ],
      ],
    ],
    h: [
      [
        'var gold = 0\n\nfunc touched(who):\n\tif who != "enemy":\n\t\tgold += 1\n\nfunc _ready():\n\ttouched("player")\n\ttouched("enemy")\n\ttouched("barrel")\n\tprint("altın: ", gold)',
        4,
        '\tif who == "player":',
        'altın: 1',
        'Paraya kimin değemeyeceğini tek tek saymak yerine kimin alabileceğini sor. Yeni bir şey eklesen de kod bozulmaz.',
        'Düşman parayı alamadı ama yuvarlanan fıçı aldı. Parayı kim alabilmeli?',
        'altın: 2',
      ],
      [
        'var speed = 0\n\nfunc push(power):\n\tspeed = power\n\nfunc _ready():\n\tpush(50)\n\tpush(30)\n\tprint("fıçının hızı: ", speed)',
        4,
        '\tspeed += power',
        'fıçının hızı: 80',
        "Her itiş, fıçının o anki hızının üstüne eklenir. RigidBody2D'de `apply_impulse()` de böyle çalışır.",
        'Yuvarlanan fıçıyı arkasından bir daha ittin ama yavaşladı. İlk itişin hızı nereye gitti?',
        'fıçının hızı: 30',
      ],
    ],
    q: [
      [
        'Kaplıca bir Area2D. Oyuncu içindeyken her `tick()` 5 can versin, dışındayken vermesin.',
        'var health = 50\nvar inside = false\n\nfunc entered():\n\tpass\n\nfunc exited():\n\tpass\n\nfunc tick():\n\thealth += 5',
        'var health = 50\nvar inside = false\n\nfunc entered():\n\tinside = true\n\nfunc exited():\n\tinside = false\n\nfunc tick():\n\tif inside:\n\t\thealth += 5',
        [
          ['tick()\nreturn health', '50', 'Dışarıda: 50'],
          ['entered()\ntick()\ntick()\nreturn health', '60', 'İçeride iki tick: 60'],
          ['entered()\ntick()\nexited()\ntick()\nreturn health', '55', 'Bir tick sonra çıktı: 55'],
        ],
        'Girince ve çıkınca `inside` değişsin. `tick` can vermeden önce ona baksın.',
      ],
      [
        'Yerdeki düğmeye basan bir şey olduğu sürece kapı açık kalsın. Şimdi oyuncu ile sandık birlikte basıyor, oyuncu inince kapı kapanıyor. Düzelt.',
        'var pressed = false\n\nfunc entered():\n\tpressed = true\n\nfunc exited():\n\tpressed = false\n\nfunc door_open():\n\treturn pressed',
        'var count = 0\n\nfunc entered():\n\tcount += 1\n\nfunc exited():\n\tcount -= 1\n\nfunc door_open():\n\treturn count > 0',
        [
          ['door_open()', 'false'],
          ['entered()\nentered()\nexited()\nreturn door_open()', 'true', 'İkisi bastı, biri indi: açık'],
          ['entered()\nentered()\nexited()\nexited()\nreturn door_open()', 'false', 'İkisi de indi: kapalı'],
        ],
        '`true` ya da `false`, düğmenin üstünde kaç şey olduğunu bilemez. Bunun yerine ne tutabilirsin?',
      ],
    ],
  });

  const gor = (a, b, ok, ad) => [
    'return ($' + a + '.collision_mask & $' + b + '.collision_layer) != 0',
    String(ok),
    ad,
  ];
  YENI('katman', 'g', 'Kim kime çarpar?', {
    vis: {
      kind: 'agac',
      maske: {
        node: ['EnemyBullet', 'Enemy', 'Coin'],
        katman: [
          ['WORLD', 1],
          ['PLAYER', 2],
          ['ENEMY', 3],
        ],
      },
    },
    sahne: {
      kok: [
        'Level',
        'Node2D',
        { script: '@' },
        [
          ['Wall', 'StaticBody2D', { collision_layer: 1 }],
          ['Player', 'CharacterBody2D', { collision_layer: 2, collision_mask: 1 }],
          ['Enemy', 'CharacterBody2D', { collision_layer: 4, collision_mask: 7 }],
          ['EnemyBullet', 'Area2D', { collision_layer: 0, collision_mask: 7 }],
          ['Coin', 'Area2D', { collision_layer: 0, collision_mask: 7 }],
        ],
      ],
    },
    b: {
      s: 'Düşman sana ateş ediyor ama mermi namludan çıkar çıkmaz düşmanın kendisini vuruyor! Ayarları aşağıda. Neden?',
      kod: 'enemy.collision_layer = 1\nplayer.collision_layer = 1\nbullet.collision_mask = 1',
      o: [
        'Mermi 1. katmana bakıyor, düşman da orada',
        'Mermi yavaş, düşmandan uzaklaşamıyor',
        'Her mermi ilk değdiği şeyi vurur, bu değişmez',
      ],
      n: [
        'Hızlı mermi de namludan çıkarken düşmana değer. Ayarlardaki sayılara bak.',
        'Mermi sadece baktığı katmandakileri görür. Hangi katmana bakıyor?',
      ],
      a: 'Godot\'da her node iki ayrı soruya cevap verir. **collision_layer**: "Ben hangi katmandayım?" **collision_mask**: "Hangi katmanlara bakıyorum?" Düşmanı oyuncudan ayrı bir katmana koyarsan mermi ona bakmaz.',
      parca: '# 3. katmana bakma\nbullet.set_collision_mask_value(3, false)',
    },
    k: `Godot'da 32 çarpışma katmanı var. Her node'un katmanlarla ilgili iki listesi olur:

- **collision_layer**: Ben neredeyim?
- **collision_mask**: Kimlere bakıyorum?

Editörde ikisi de Denetleyici'de (Inspector), Collision başlığının altında kutucuklar olarak durur.

Duvardan geçen ama oyuncuya dokunabilen bir hayalet düşün. Duvarlar 1., oyuncu 2. katmanda:

~~~
$Ghost.set_collision_mask_value(1, false)
$Ghost.set_collision_mask_value(2, true)
~~~

İlk sayı katman, ikincisi o katmana bakıp bakmayacağı. Node'un kendi katmanını değiştirmek için [[set_collision_layer_value]] var.

### Tek tarafın bakması yeter

Para oyuncunun katmanına bakıyorsa oyuncu paraya değince haber verir. Oyuncunun da paranın katmanına bakması gerekmez. Parayı herhangi bir katmana koyman da gerekmez.

### Katmanlara ad ver

Proje Ayarları'nda (Project Settings) Layer Names bölümü var. Oraya "world", "player", "enemy" yazarsan kutucukların üstünde bu adları görürsün. Kodda da sayı yerine [[const]] kullan.

### Grup ile farkı ne?

Katman, iki node'un birbirini fark edip etmeyeceğini belirler. Grup, fark ettikten sonra karşındakinin ne olduğunu söyler.

### Sık yapılan hata

[[collision_mask = 3]] 3. katmana bakmaz, 1. ve 2. katmanlara bakar. Bu sayıda her katmanın ayrı bir değeri var: birinci katman 1, ikinci 2, üçüncü 4. Katman numarası yazmak için [[set_collision_mask_value]] kullan.`,
    g: `Bu bölümde düşman, mermisi ve para bütün katmanlara bakıyor. Sahnedeki tablo kimin nereye baktığını gösteriyor. Katmanlar doğru, bakılan yerler yanlış. [[_ready()]] içinde düzelt:

- [[$EnemyBullet]] düşmanlara çarpmasın. Duvara ve oyuncuya çarpsın.
- [[$Enemy]] öteki düşmanların içinden geçsin. Duvar ve oyuncu onu durdursun.
- [[$Coin]] sadece oyuncuyu fark etsin.

Katman numaraları hazır: [[WORLD]], [[PLAYER]] ve [[ENEMY]].`,
    bas: `extends Node2D

const WORLD = 1
const PLAYER = 2
const ENEMY = 3

func _ready() -> void:
	pass`,
    z: `extends Node2D

const WORLD = 1
const PLAYER = 2
const ENEMY = 3

func _ready() -> void:
	$EnemyBullet.set_collision_mask_value(ENEMY, false)
	$Enemy.set_collision_mask_value(ENEMY, false)
	$Coin.set_collision_mask_value(WORLD, false)
	$Coin.set_collision_mask_value(ENEMY, false)`,
    i: [
      'Üçü de her katmana bakıyor. Her biri için sor: hangisine bakmaması gerekiyor?',
      'Notlardaki hayalet bir katmana bakmayı nasıl bıraktı? Aynısını burada yap.',
      'Mermi için: [[$EnemyBullet.set_collision_mask_value(ENEMY, false)]]. [[$Enemy]] için de aynı satır lazım. [[$Coin]] için iki satır yaz: biri [[WORLD]], biri [[ENEMY]].',
    ],
    t: [
      gor('EnemyBullet', 'Enemy', false, 'Mermi düşmanı vurmuyor'),
      gor('EnemyBullet', 'Player', true, 'Mermi oyuncuyu vuruyor'),
      gor('EnemyBullet', 'Wall', true, 'Mermi duvara çarpıyor'),
      gor('Enemy', 'Enemy', false, 'Düşmanlar birbirinin içinden geçiyor'),
      gor('Enemy', 'Wall', true, 'Duvar düşmanı durduruyor'),
      gor('Enemy', 'Player', true, 'Oyuncu düşmanı durduruyor'),
      gor('Coin', 'Player', true, 'Para oyuncuyu fark ediyor'),
      gor('Coin', 'Enemy', false, 'Para düşmanı fark etmiyor'),
      gor('Coin', 'Wall', false, 'Para duvarı fark etmiyor'),
      ['$Enemy.collision_layer', '4', 'Düşman hâlâ kendi katmanında'],
    ],
    oyun: "Birçok oyunda düşmanlar birbirinin mermisinden etkilenmez. Doom'da ise bazı canavarlar birbirini vurabilir, sonra da kendi aralarında kavga ederler!",
    c: [
      [
        'var player = {"layer": 2, "mask": [1]}\nvar coin = {"layer": 4, "mask": [2]}\n\nfunc sees(a, b):\n\treturn b["layer"] in a["mask"]\n\nfunc _ready():\n\tprint(sees(coin, player))\n\tprint(sees(player, coin))',
        ['true\nfalse', 'true\ntrue', 'false\ntrue'],
        'Para 2. katmana bakıyor, oyuncu da orada. Oyuncu paraya bakmıyor ama parayı almak için bu gerekmez.',
        [
          'Oyuncunun baktığı tek katman 1. Para hangi katmanda?',
          'İlk satır paranın oyuncuyu görüp görmediğini soruyor. Paranın `mask` listesine bak.',
        ],
      ],
      [
        'func _ready():\n\tvar bullet = Area2D.new()\n\tbullet.collision_mask = 3\n\tprint(bullet.get_collision_mask_value(1))\n\tprint(bullet.get_collision_mask_value(2))\n\tprint(bullet.get_collision_mask_value(3))',
        ['true\ntrue\nfalse', 'false\nfalse\ntrue', 'true\ntrue\ntrue'],
        '1. katmanın değeri 1, 2. katmanınki 2. İkisinin toplamı 3 eder. 3. katmanın değeri ise 4.',
        [
          'Katmanların değeri 1, 2, 4 diye gider. Hangileri toplanınca 3 eder?',
          '3. katman da açık olsaydı sayı 1 + 2 + 4 = 7 olurdu.',
        ],
      ],
    ],
    h: [
      [
        'var enemy_bullet = ["world", "enemy"]\nvar player_bullet = ["world", "enemy"]\n\nfunc _ready():\n\tprint("sana değer: ", "player" in enemy_bullet)\n\tprint("düşmana değer: ", "enemy" in player_bullet)',
        1,
        'var enemy_bullet = ["world", "player"]',
        'sana değer: true\ndüşmana değer: true',
        'Düşman mermisi düşmanlara değil, oyuncuya bakmalı. Senin mermin zaten doğru yere bakıyordu.',
        'Düşman mermileri senin içinden geçiyor. Hangi listede oyuncu olmalıydı?',
        'sana değer: false\ndüşmana değer: true',
      ],
      [
        'func _ready():\n\tvar ghost = CharacterBody2D.new()\n\tvar wall = StaticBody2D.new()\n\twall.set_collision_layer_value(1, false)\n\tprint("duvar 1. katmanda: ", wall.get_collision_layer_value(1))\n\tprint("hayalet 1. katmana bakıyor: ", ghost.get_collision_mask_value(1))',
        4,
        '\tghost.set_collision_mask_value(1, false)',
        'duvar 1. katmanda: true\nhayalet 1. katmana bakıyor: false',
        'Duvarı katmanından çıkarırsan kimse ona çarpmaz. Sadece hayalet geçsin istiyorsan hayaletin baktığı katmanı değiştir.',
        'Hayalet duvardan geçsin istedin. Şimdi oyuncu da duvardan geçiyor. Kimin ayarı değişmeliydi?',
        'duvar 1. katmanda: false\nhayalet 1. katmana bakıyor: true',
      ],
    ],
    q: [
      [
        'Oyuncu hayalet iksirini içince düşmanların içinden geçsin, iksir bitince yine çarpsın. Düşmanlar 3. katmanda, duvarlar 1. katmanda.',
        'var player = CharacterBody2D.new()\n\nfunc ghost_mode(on):\n\tpass',
        'var player = CharacterBody2D.new()\n\nfunc ghost_mode(on):\n\tplayer.set_collision_mask_value(3, not on)',
        [
          ['ghost_mode(true)\nreturn player.get_collision_mask_value(3)', 'false', 'İksir varken düşmana bakmaz'],
          [
            'ghost_mode(true)\nghost_mode(false)\nreturn player.get_collision_mask_value(3)',
            'true',
            'İksir bitince yine bakar',
          ],
          ['ghost_mode(true)\nreturn player.get_collision_mask_value(1)', 'true', 'Duvarlardan geçemez'],
        ],
        '`on` doğruyken 3. katmana bakmamalı. `not on` ne verir?',
      ],
      [
        'Mermin duvarlara (1. katman) ve düşmanlara (3. katman) baksın. Şimdi 2. katmandaki oyuncuyu, yani seni vuruyor.',
        'var bullet = Area2D.new()\n\nfunc setup():\n\tbullet.collision_mask = 3',
        'var bullet = Area2D.new()\n\nfunc setup():\n\tbullet.set_collision_mask_value(1, true)\n\tbullet.set_collision_mask_value(3, true)',
        [
          ['setup()\nreturn bullet.get_collision_mask_value(1)', 'true', 'Duvara bakıyor'],
          ['setup()\nreturn bullet.get_collision_mask_value(2)', 'false', 'Oyuncuya bakmıyor'],
          ['setup()\nreturn bullet.get_collision_mask_value(3)', 'true', 'Düşmana bakıyor'],
        ],
        '`collision_mask = 3` iki katmanı birden açıyor: 1 ve 2. Katmanları numarasıyla açan fonksiyonu kullan.',
      ],
    ],
  });

  const bitis = '\nget_tree().paused = false\nreturn r';
  YENI('akis', 'g', 'Kaybettin, yeniden dene', {
    sahne: {
      kok: [
        'Game',
        'Node',
        { script: '@' },
        [
          ['World', 'Node2D', { script: 'extends Node2D\nvar elapsed := 0.0\nfunc _process(d):\n\telapsed += d\n' }],
          ['Menu', 'CanvasLayer', {}, [['Start', 'Button', { text: 'Başla' }]]],
          ['Lost', 'CanvasLayer', {}, [['Retry', 'Button', { text: 'Yeniden' }]]],
        ],
      ],
    },
    b: {
      s: 'Kaybedince oyunu durdurdun. "Yeniden" düğmesi oyun dururken de çalışıyor. Oyuncu ona bastı, bölüm baştan açıldı ama hiçbir şey kıpırdamıyor! Neden?',
      kod: 'func lose():\n\tget_tree().paused = true\n\nfunc _on_retry_pressed():\n\tget_tree().reload_current_scene()',
      o: [
        'Oyun hâlâ duraklatılmış, sahneyi yeniden açmak bunu değiştirmez',
        'Sahne daha yüklenmedi, biraz beklemek lazım',
        '[[reload_current_scene()]] karakteri geri getirmez',
      ],
      n: [
        'Bölüm ekranda duruyor, yani yüklendi. Kaybedince hangi ayarı değiştirmiştin?',
        "Bütün node'lar baştan kurulur, karakter de geri gelir. Ama bir şey açık kaldı.",
      ],
      a: '[[paused]] sahneye değil, bütün oyunun ağacına aittir. Sahneyi yeniden açsan da [[true]] kalır. Yeniden başlarken kaybedince değiştirdiğin **her şeyi** geri al.',
      parca: 'get_tree().paused = false\nget_tree().reload_current_scene()',
    },
    k: `Oyun hep bir ekrandadır: menüde, oyunda ya da kaybettin ekranında. Kod yazmadan önce hangisinden hangisine geçilebildiğini çiz:

~~~
MENU → PLAY → LOST
         ↑       │
         └───────┘
~~~

Her ok bir olaydır. Başla düğmesi menüden oyuna geçirir, canın bitmesi kaybettin ekranına, Yeniden düğmesi yine oyuna.

### Geçişi tek yerde yap

Hangi ekranın görüneceği ve dünyanın durup durmayacağı tek bir fonksiyonda dursun. Bir dükkânın iki ekranı olsaydı şöyle olurdu:

~~~
func change_screen(new_screen):
    screen = new_screen
    $Shelf.visible = screen == Screen.SHELF
    $Basket.visible = screen == Screen.BASKET
~~~

[[screen == Screen.SHELF]] ya [[true]] ya [[false]] verir, onu doğrudan [[visible]] içine yazabilirsin. Böylece iki ekran hiç aynı anda görünmez.

### Yeniden başlatmanın iki yolu

- Değerleri kendin sıfırlarsın: can, puan, konum. Hızlıdır ama birini unutursan eski oyundan kalır.
- [[get_tree().reload_current_scene()]] sahnedeki bütün node'ları baştan kurar.

İkincisi de her şeyi sıfırlamaz. Şunlar olduğu gibi kalır:

- [[get_tree().paused]].
- Autoload'daki değişkenler. Autoload, sahne değişince silinmeyen node'dur. Rekor gibi kalması gereken şeyler oraya konur.
- Dosyaya kaydettiklerin.

### Sık yapılan hata

Can 0 olduktan sonra oyuncuya bir mermi daha değebilir. Oyunda değilken gelen hasarı sayma, yoksa kaybettin ekranı ikinci kez açılır.`,
    g: `Oyunun üç ekranı var ama düğmeler çalışmıyor, kaybedince de bir şey olmuyor. Akışı kur:

- Start ve Retry düğmeleri oyunu başlatsın. Her başlangıçta [[health]] 3, [[score]] 0 olsun.
- [[$Menu]] sadece menüde, [[$Lost]] sadece kaybedince görünsün.
- Dünya sadece oynarken aksın, öteki iki ekranda dursun.
- [[hurt()]] bir can götürsün. Can bitince kaybettin ekranı gelsin. Oynamıyorken hiçbir şey yapmasın.`,
    bas: `extends Node

enum Screen { MENU, PLAY, LOST }

var screen := Screen.MENU
var health := 3
var score := 0

func _ready() -> void:
	# düğmeler dünya dururken de çalışsın
	process_mode = Node.PROCESS_MODE_ALWAYS
	$World.process_mode = Node.PROCESS_MODE_PAUSABLE
	change_screen(Screen.MENU)

func change_screen(new_screen: Screen) -> void:
	screen = new_screen

func hurt() -> void:
	health -= 1`,
    z: `extends Node

enum Screen { MENU, PLAY, LOST }

var screen := Screen.MENU
var health := 3
var score := 0

func _ready() -> void:
	# düğmeler dünya dururken de çalışsın
	process_mode = Node.PROCESS_MODE_ALWAYS
	$World.process_mode = Node.PROCESS_MODE_PAUSABLE
	$Menu/Start.pressed.connect(change_screen.bind(Screen.PLAY))
	$Lost/Retry.pressed.connect(change_screen.bind(Screen.PLAY))
	change_screen(Screen.MENU)

func change_screen(new_screen: Screen) -> void:
	screen = new_screen
	$Menu.visible = screen == Screen.MENU
	$Lost.visible = screen == Screen.LOST
	get_tree().paused = screen != Screen.PLAY
	if screen == Screen.PLAY:
		health = 3
		score = 0

func hurt() -> void:
	if screen != Screen.PLAY:
		return
	health -= 1
	if health <= 0:
		change_screen(Screen.LOST)`,
    i: [
      'Bütün geçişler [[change_screen]] içinden geçiyor. Bir ekrana girince neler değişmeli?',
      'Görünürlük ve durma, hangi ekranda olduğuna bağlı. Oyuna girerken can ve puan da sıfırlanmalı.',
      'Görünürlük: [[$Menu.visible = screen == Screen.MENU]]. Durma: [[get_tree().paused = screen != Screen.PLAY]]. Düğmeyi [[_ready()]] içinde bağla: [[$Menu/Start.pressed.connect(change_screen.bind(Screen.PLAY))]]. [[hurt()]] başında oynanıyor mu diye bak.',
    ],
    t: [
      [
        'var r = [$Menu.visible, $Lost.visible, get_tree().paused]' + bitis,
        '[true, false, true]',
        'Açılışta menü görünür, dünya durur',
      ],
      [
        '$Menu/Start.pressed.emit()\nvar r = [$Menu.visible, $Lost.visible, get_tree().paused]' + bitis,
        '[false, false, false]',
        'Başla düğmesi oyunu başlatır',
      ],
      [
        '$Menu/Start.pressed.emit()\nhurt()\nhurt()\nvar r = [health, $Lost.visible]' + bitis,
        '[1, false]',
        'İki vuruşta oyun sürer',
      ],
      [
        '$Menu/Start.pressed.emit()\nhurt()\nhurt()\nhurt()\nvar r = [$Menu.visible, $Lost.visible, get_tree().paused]' +
          bitis,
        '[false, true, true]',
        'Can bitince kaybettin ekranı gelir, dünya durur',
      ],
      [
        '$Menu/Start.pressed.emit()\nscore = 70\nhurt()\nhurt()\nhurt()\n$Lost/Retry.pressed.emit()\nvar r = [health, score, $Lost.visible, get_tree().paused]' +
          bitis,
        '[3, 0, false, false]',
        'Yeniden düğmesi her şeyi sıfırlar',
      ],
      [
        '$Menu/Start.pressed.emit()\nhurt()\nhurt()\nhurt()\nhurt()\nvar r = health' + bitis,
        '0',
        'Kaybettikten sonra gelen hasar sayılmaz',
      ],
      ['hurt()\nvar r = [health, $Lost.visible]' + bitis, '[3, false]', 'Menüdeyken hasar alınmaz'],
    ],
    oyun: "Super Meat Boy'da ölünce bölüm bir saniyeden kısa sürede baştan başlar. Oyuncu beklemediği için bir daha dener.",
    c: [
      [
        'var health = 3\nvar score = 0\n\nfunc start():\n\thealth = 3\n\nfunc _ready():\n\tstart()\n\tscore += 50\n\thealth = 0\n\tstart()\n\tprint(health, " ", score)',
        ['3 50', '3 0', '0 50'],
        'İkinci oyun, ilk oyunun puanıyla başladı. `start` sadece canı sıfırlıyor.',
        ['Puanı sıfırlayan bir satır var mı?', '`start` ikinci kez çalıştı ve canı 3 yaptı.'],
      ],
      [
        'var screen = "menu"\n\nfunc go(new_screen):\n\tif screen == "menu" and new_screen == "lost":\n\t\treturn\n\tscreen = new_screen\n\nfunc _ready():\n\tgo("lost")\n\tprint(screen)\n\tgo("play")\n\tgo("lost")\n\tprint(screen)',
        ['menu\nlost', 'lost\nlost', 'menu\nplay'],
        'Menüdeyken kaybedilmez, bu yüzden ilk geçiş yapılmadı. Oyundayken aynı geçiş çalıştı.',
        [
          'İlk çağrıda `screen` daha `"menu"`. Şart o geçişi durduruyor.',
          'Son `go("lost")` çalışırken ekran `"play"` olmuştu, şart tutmadı.',
        ],
      ],
    ],
    h: [
      [
        'var screen = "play"\nvar score = 0\n\nfunc add_score(points):\n\tif screen != "menu":\n\t\tscore += points\n\nfunc _ready():\n\tadd_score(10)\n\tscreen = "lost"\n\tadd_score(10)\n\tprint("puan: ", score)',
        5,
        '\tif screen == "play":',
        'puan: 10',
        'Puan sadece oynarken artmalı. Yeni bir ekran eklesen de bu şart doğru kalır.',
        'Kaybettin ama puanın artmaya devam ediyor. Puan hangi ekranda artmalı?',
        'puan: 20',
      ],
      [
        'var score = 0\nvar best = 0\n\nfunc restart():\n\tbest = 0\n\nfunc _ready():\n\tscore = 80\n\tbest = max(best, score)\n\trestart()\n\tprint("puan: ", score, ", rekor: ", best)',
        5,
        '\tscore = 0',
        'puan: 0, rekor: 80',
        'Yeni oyunda puan sıfırlanır, rekor kalır.',
        'Yeniden başladın, rekorun gitti ama eski puanın duruyor. Hangisi kalmalıydı?',
        'puan: 80, rekor: 0',
      ],
    ],
    q: [
      [
        'Bölümde 3 para var. Üçüncüyü alınca `screen` `"won"` olsun. Kazandıktan sonra para sayılmasın.',
        'var screen = "play"\nvar coins = 0\n\nfunc collect():\n\tcoins += 1',
        'var screen = "play"\nvar coins = 0\n\nfunc collect():\n\tif screen != "play":\n\t\treturn\n\tcoins += 1\n\tif coins == 3:\n\t\tscreen = "won"',
        [
          ['collect()\ncollect()\nreturn screen', '"play"', 'İki parada oyun sürer'],
          ['collect()\ncollect()\ncollect()\nreturn screen', '"won"', 'Üçüncü parada kazanırsın'],
          ['collect()\ncollect()\ncollect()\ncollect()\nreturn coins', '3', 'Dördüncü sayılmaz'],
        ],
        'Önce oynanıyor mu diye bak. Parayı saydıktan sonra 3 oldu mu diye sor.',
      ],
      [
        '`next_screen(screen, event)` oklara uysun: `"menu"` iken `"start"` `"play"` yapsın, `"play"` iken `"died"` `"lost"` yapsın, `"lost"` iken `"retry"` `"play"` yapsın. Başka durumda ekran aynı kalsın.',
        'func next_screen(screen, event):\n\treturn screen',
        'func next_screen(screen, event):\n\tif screen == "menu" and event == "start":\n\t\treturn "play"\n\tif screen == "play" and event == "died":\n\t\treturn "lost"\n\tif screen == "lost" and event == "retry":\n\t\treturn "play"\n\treturn screen',
        [
          ['next_screen("menu", "start")', '"play"'],
          ['next_screen("play", "died")', '"lost"'],
          ['next_screen("lost", "retry")', '"play"'],
          ['next_screen("menu", "died")', '"menu"'],
          ['next_screen("play", "start")', '"play"'],
          ['next_screen("lost", "died")', '"lost"'],
          ['next_screen("lost", "start")', '"lost"'],
          ['next_screen("play", "retry")', '"play"'],
          ['next_screen("menu", "retry")', '"menu"'],
        ],
        'Her ok için hem ekrana hem olaya bakman gerekir.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
