/* essentials_design.js — kendi oyununun döngüsü ve herkesin oynayabilmesi. Biçimi essentials.js'in başında anlatılıyor. */
(function (root) {
  'use strict';
  const YENI = root.YENIDERS;

  YENI('halka', 's', 'Döngün kapanıyor mu?', {
    b: {
      s: 'Oyununda altın topluyorsun, altınla evine heykel alıyorsun, sonra yine altın topluyorsun. Oyuncular birkaç heykelden sonra bırakıyor. Önce neye bakarsın?',
      o: [
        'Heykel, sıradaki toplamada hiçbir şeyi değiştirmiyor',
        'Oyunda yeterince heykel yok',
        'Altın çok yavaş toplanıyor',
      ],
      n: [
        'Yüz heykel daha eklesen sıradaki tur yine aynı geçer.',
        'Altın hızlı gelse heykeller de çabuk biter. Heykel alan oyuncu sonra ne yapacak?',
      ],
      a: "Core loop'ta her adım sıradakine bir şey verir. Altınla kanca alsaydın yeni bir yere çıkabilir, orada başka şeyler bulurdun. Süs de hoş bir ödül ama tek başına yeni bir tur istetmez.",
      parca: '{"do": "dal", "needs": "ip", "gives": "inci"}',
    },
    k: `Maden dersinde hazır bir döngüyü ayarladın. Şimdi kendi oyununun döngüsünü yazacaksın.

Her adım için iki şey sor: buna başlamak için ne lazım, bitince elime ne geçiyor? Balıkçı oyununda şöyle:

- Balığa çık: yem ister, balık verir.
- Balığı sat: balık ister, para verir.
- Dükkâna git: para ister, yem verir.

Son adımın verdiği şey ilk adımın istediği şey, yani döngü kapandı. Dükkân yem yerine tablo satsaydı oyuncunun bir daha balığa çıkması için sebep kalmazdı.

### Kopuk halkayı kodla bulmak

Adımları bir dizide tutarsan her adımın [["gives"]] değerini sıradakinin [["needs"]] değeriyle karşılaştırabilirsin. Son adımdan sonra başa dönmek için [[%]] kullan:

~~~
var days = ["pzt", "sal", "çar"]
for i in days.size():
    print(days[(i + 1) % days.size()])   # sal, çar, pzt
~~~

[[i]] 2 iken [[3 % 3]] 0 eder ve ilk gün gelir.

### Tur ne kadar sürsün?

Kısa turlar oyuncuya "bir tane daha" dedirtir. Ama oyunların çoğunda iç içe birkaç döngü vardır: bir dövüş saniyeler, bir zindan dakikalar sürer, yeni bir bölge açmak ise saatler alabilir.

### Sık yapılan hata

Oyuncu güçlendikçe düşmanları da aynı oranda güçlendirirsen oyuncu bir şey kazandığını hissetmez. Bazen eski bir düşmanı tek vuruşta yensin.`,
    g: `Bu döngü bir yerde kopuyor. Önce kopuk halkayı bulan fonksiyonu yaz, sonra döngüyü kendi oyununa çevir.

- [[broken_link(steps)]] kopuk ilk adımın sırasını versin. Bir adımın verdiği şey, sıradakinin istediği şey değilse orası kopuktur. Son adımdan sonra ilk adım gelir.
- Kopuk yer yoksa -1 versin.
- [[loop]] dizisini **kendi oyunundaki** adımlarla değiştir. En az 3 adım olsun ve döngü kapansın. Bir adım, aldığından farklı bir şey versin.`,
    bas: `extends Node

var loop = [
	{"do": "mağaraya in", "needs": "ip", "gives": "kristal"},
	{"do": "kristali sat", "needs": "kristal", "gives": "altın"},
	{"do": "dükkâna git", "needs": "altın", "gives": "heykel"},
]

func broken_link(steps):
	return -1`,
    z: `extends Node

var loop = [
	{"do": "mağaraya in", "needs": "ip", "gives": "kristal"},
	{"do": "kristali sat", "needs": "kristal", "gives": "altın"},
	{"do": "dükkâna git", "needs": "altın", "gives": "ip"},
]

func broken_link(steps):
	for i in steps.size():
		var next = steps[(i + 1) % steps.size()]
		if steps[i]["gives"] != next["needs"]:
			return i
	return -1`,
    i: [
      'Mağaraya inmek için ne gerekiyor? Oyuncu dükkândan onunla mı çıkıyor?',
      'Her adımı sıradakiyle karşılaştır. Son adımın sıradakini notlardaki günler gibi bul.',
      '[[for i in steps.size():]] ile gez, sıradaki adım [[steps[(i + 1) % steps.size()]]]. Karşılaştırma: [[if steps[i]["gives"] != next["needs"]:]], farklıysa [[return i]]. [[return -1]] döngünün dışında, en sonda kalsın.',
    ],
    t: [
      ['broken_link([{"needs": "a", "gives": "b"}, {"needs": "b", "gives": "a"}])', '-1', 'Kapalı döngü: -1'],
      ['broken_link([{"needs": "a", "gives": "b"}, {"needs": "c", "gives": "a"}])', '0', 'İlk adım kopuk: 0'],
      [
        'broken_link([{"needs": "a", "gives": "b"}, {"needs": "b", "gives": "c"}, {"needs": "c", "gives": "d"}])',
        '2',
        'Sondan başa dönüş kopuk: 2',
      ],
      [
        'broken_link([{"needs": "a", "gives": "b"}, {"needs": "x", "gives": "c"}, {"needs": "y", "gives": "a"}])',
        '0',
        'İki kopuk varsa ilki: 0',
      ],
      ['loop.size() >= 3', 'true', 'Döngünde en az 3 adım var'],
      [
        'for i in loop.size():\n\tif loop[i]["gives"] != loop[(i + 1) % loop.size()]["needs"]:\n\t\treturn loop[i]["do"]\nreturn "tamam"',
        '"tamam"',
        'Senin döngün kapanıyor',
      ],
      [
        'for step in loop:\n\tif step["gives"] == step["needs"]:\n\t\treturn step["do"]\nreturn "tamam"',
        '"tamam"',
        'Her adım yeni bir şey veriyor',
      ],
    ],
    oyun: "Stardew Valley'de ürünü satar, parayla tohum ve alet alırsın. Yeni aletle aynı işi daha çabuk bitirir, günün kalanını başka bir şeye ayırırsın.",
    c: [
      [
        'var gold = 0\nvar damage = 1\n\nfunc play_round():\n\tgold += damage * 10\n\tif gold >= 20:\n\t\tgold -= 20\n\t\tdamage += 1\n\nfunc _ready():\n\tfor i in 3:\n\t\tplay_round()\n\tprint(damage, " ", gold)',
        ['3 0', '2 20', '1 30'],
        'İlk kılıç iki turda, ikincisi tek turda geldi. Güçlenmek sıradaki turu kolaylaştırdığı için döngü hızlandı.',
        [
          'Üçüncü turda hasar 2, yani 20 altın geliyor. Bu da yeni kılıca yetiyor.',
          'İkinci turun sonunda 20 altın oldu ve kılıca harcandı.',
        ],
      ],
      [
        'var rope = 1\nvar gold = 0\n\nfunc dive():\n\tif rope == 0:\n\t\tprint("ip yok")\n\t\treturn\n\trope -= 1\n\tgold += 5\n\nfunc buy_rope():\n\tif gold >= 8:\n\t\tgold -= 8\n\t\trope += 1\n\nfunc _ready():\n\tdive()\n\tbuy_rope()\n\tdive()\n\tprint(gold)',
        ['ip yok\n5', '10', 'ip yok\n0'],
        'Bir dalış 5 altın veriyor, ip 8 altın. Adımlar birbirine bağlı ama sayılar yetmiyor, oyuncu takılıyor.',
        ['İkinci dalıştan önce ip alınabildi mi?', 'Altın yetmeyince hiçbir şey harcanmadı.'],
      ],
    ],
    h: [
      [
        'var depth = 0\nvar rope = 5\n\nfunc buy_rope():\n\trope += 5\n\nfunc dive():\n\tdepth = 5\n\nfunc _ready():\n\tdive()\n\tprint("derinlik: ", depth)\n\tbuy_rope()\n\tdive()\n\tprint("derinlik: ", depth)',
        8,
        '\tdepth = rope',
        'derinlik: 5\nderinlik: 10',
        'İp uzadı ama dalış ona hiç bakmıyordu. Aldığın şey sıradaki turu değiştirince döngü kapanır.',
        'Oyuncu ip aldı, yine aynı derinliğe indi. Dalarken ipe bakılıyor mu?',
        'derinlik: 5\nderinlik: 5',
      ],
      [
        'var damage = 10\nvar enemy_health = 30\n\nfunc level_up():\n\tdamage += 10   # yeni kılıç\n\tenemy_health += 30\n\nfunc _ready():\n\tprint("gereken vuruş: ", enemy_health / damage)\n\tlevel_up()\n\tprint("gereken vuruş: ", enemy_health / damage)',
        6,
        '\tenemy_health += 10',
        'gereken vuruş: 3\ngereken vuruş: 2',
        'Düşman da oyuncuyla aynı oranda güçlenince yeni kılıcın farkı kalmaz. Düşmanı daha yavaş güçlendir.',
        'Yeni kılıç aldın, düşman yine 3 vuruşta ölüyor. Kılıcın farkını ne siliyor?',
        'gereken vuruş: 3\ngereken vuruş: 3',
      ],
    ],
    q: [
      [
        '`next_step`, döngüde verilen adımdan sonra geleni versin. Son adımdan sonra ilk adım gelsin.',
        'var steps = ["dive", "sell", "upgrade"]\n\nfunc next_step(step):\n\treturn steps[steps.find(step) + 1]',
        'var steps = ["dive", "sell", "upgrade"]\n\nfunc next_step(step):\n\treturn steps[(steps.find(step) + 1) % steps.size()]',
        [
          ['next_step("dive")', '"sell"'],
          ['next_step("upgrade")', '"dive"', 'Sondan başa döner'],
        ],
        '`find` adımın dizideki sırasını verir. Son adımın sırası 2, 1 ekleyince 3 oluyor ama dizide 3. sıra yok.',
      ],
      [
        'Her inci 10 altın etsin. Hiç inci bulamayan oyuncu da eli boş dönmesin, 5 altın alsın.',
        'func reward(pearls):\n\treturn pearls * 10',
        'func reward(pearls):\n\tif pearls == 0:\n\t\treturn 5\n\treturn pearls * 10',
        [
          ['reward(3)', '30'],
          ['reward(1)', '10'],
          ['reward(0)', '5'],
        ],
        '`pearls` 0 olunca ne veriyor?',
      ],
    ],
  });

  YENI('herkes', 'g', 'Herkes oynayabilsin', {
    b: {
      s: "Oyuncu ayarlardan zıplamayı J tuşuna aldı. J'ye basıyor, karakter zıplamıyor. Boşluk'a basınca hâlâ zıplıyor! Neden?",
      kod: 'if Input.is_key_pressed(KEY_SPACE):\n\tjump()',
      o: [
        'Kod, zıplama aksiyonunu değil Boşluk tuşunu soruyor',
        'J tuşu başka bir işe ayrılmış',
        'Yeni tuş ancak oyun kapanıp açılınca çalışır',
      ],
      n: [
        'Öyle olsa başka bir şey olurdu ve Boşluk da artık zıplatmazdı.',
        'Tuş değişikliği hemen geçerli olur. Kodun hangi tuşa baktığını oku.',
      ],
      a: 'Tuşun kendisini sorarsan oyuncu onu değiştiremez. Aksiyonu sor: [["jump"]] hangi tuşa bağlıysa o çalışır. Gamepad düğmesi de bağlıysa aynı kodla çalışır.',
      parca: 'if Input.is_action_just_pressed("jump"):\n\tjump()',
    },
    k: `Oyununu tek eliyle, gamepad'le ya da sesi kapalı oynayan biri olacak. Hızlı tuşlara basmakta zorlananlar da var. Birkaç ayar, onların da oyunu bitirebilmesini sağlar.

### Tuşlar değişebilsin

Godot'da aksiyonları InputMap tutar. Oyuncunun bastığı yeni tuşu şöyle bağlarsın:

~~~
func _unhandled_input(event):
    if waiting and event is InputEventKey and event.pressed and not event.echo:
        for old in InputMap.action_get_events("dash"):
            if old is InputEventKey:
                InputMap.action_erase_event("dash", old)
        InputMap.action_add_event("dash", event)
        waiting = false
~~~

[[pressed]] tuşun bırakılmasını, [[echo]] basılı tutulan tuşun tekrarlarını ayırır. Yalnızca eski klavye tuşu silinir, gamepad düğmesi kalır.

Bu değişiklik oyun kapanınca kaybolur. Seçilen tuşları kaydedip açılışta yeniden yüklemen gerekir. Dosyaya kaydetmeyi ilerideki bir derste yapacaksın.

### Basılı tutmak zorunda kalmasın

Koşmak için tuşu hep basılı tutmak bazı elleri yorar. Ayarlara "bir basışta koş, bir basışta dur" seçeneği koyabilirsin.

### Zorluğu oyuncu ayarlasın

- Oyun hızı: [[Engine.time_scale = 0.7]] hareketi ve sayaçları yavaşlatır, sesleri yavaşlatmaz. [[delta]] kullanmayan kod da yavaşlamaz.
- Fazladan can.
- Ekran sarsıntısını azaltmak ya da kapatmak. Bazı oyuncuların başını döndürür.
- Önemli sesler için ekranda bir işaret.

### Bunu nasıl söylemeli?

Bu ayarları oyunun ortasında da açılıp kapanabilir yap. Adları ne yaptıklarını söylesin: "Oyun hızı %70" yaz, "Acemi modu" yazma. Yardım aldı diye oyuncudan sonu ya da ödülleri saklama.

### Sık yapılan hata

Oyuncu iki işi aynı tuşa bağlayabilir. O zaman ya uyar ya da iki tuşun yerini değiştir. Hiçbir iş tuşsuz kalmasın.`,
    g: `Ayarlar ekranını kur. [[keys]] sözlüğünde her işin tuşu yazıyor.

- [[action_for(key)]]: Basılan tuş hangi işe bağlıysa onun adını versin. Hiçbirine bağlı değilse [[""]] versin.
- [[rebind(action, key)]]: İşin tuşunu değiştirsin. Yeni tuş başka bir işin tuşuysa ikisi yer değiştirsin, iki iş aynı tuşta kalmasın.
- [[set_help(on)]]: Açılınca [[game_speed]] 0.7 ve [[extra_health]] 2 olsun. Kapanınca 1.0 ve 0'a dönsün.`,
    bas: `extends Node

var keys = {"jump": "Space", "dash": "Shift", "attack": "X"}
var game_speed = 1.0
var extra_health = 0

func action_for(key):
	if key == "Space":
		return "jump"
	return ""

func rebind(action, key):
	keys[action] = key

func set_help(on):
	pass`,
    z: `extends Node

var keys = {"jump": "Space", "dash": "Shift", "attack": "X"}
var game_speed = 1.0
var extra_health = 0

func action_for(key):
	for action in keys:
		if keys[action] == key:
			return action
	return ""

func rebind(action, key):
	var other = action_for(key)
	if other != "":
		keys[other] = keys[action]
	keys[action] = key

func set_help(on):
	if on:
		game_speed = 0.7
		extra_health = 2
	else:
		game_speed = 1.0
		extra_health = 0`,
    i: [
      'Sözlükteki her işe bak. Hangisinin tuşu, basılan tuşla aynı?',
      '[[rebind]] yeni tuşu yazmadan önce [[action_for(key)]] ile o tuşun kimde olduğunu öğrensin. Birindeyse ona senin eski tuşunu ver.',
      'Yer değiştirme: [[keys[other] = keys[action]]], sonra [[keys[action] = key]]. Sırayı ters yazarsan eski tuş kaybolur.',
    ],
    t: [
      ['action_for("Shift")', '"dash"'],
      ['action_for("Q")', '""'],
      [
        'rebind("jump", "J")\nreturn [action_for("J"), action_for("Space")]',
        '["jump", ""]',
        'Zıplama J tuşuna geçer, Boşluk boşta kalır',
      ],
      [
        'rebind("jump", "Shift")\nreturn [keys["jump"], keys["dash"]]',
        '["Shift", "Space"]',
        'Dolu tuş seçilince ikisi yer değiştirir',
      ],
      [
        'rebind("dash", "Shift")\nreturn [keys["jump"], keys["dash"]]',
        '["Space", "Shift"]',
        'Kendi tuşu yeniden seçilince bir şey bozulmaz',
      ],
      ['set_help(true)\nreturn [game_speed, extra_health]', '[0.7, 2]', 'Yardım açık'],
      [
        'set_help(true)\nset_help(false)\nreturn [game_speed, extra_health]',
        '[1.0, 0]',
        'Yardım kapanınca eski hâline döner',
      ],
      [
        'set_help(true)\nset_help(true)\nset_help(false)\nreturn [game_speed, extra_health]',
        '[1.0, 0]',
        'İki kez açılsa da bozulmaz',
      ],
    ],
    oyun: "Celeste zor bir oyun ama Yardım Modu'nda (Assist Mode) oyun hızını düşürebilir, sonsuz dayanıklılık açabilirsin. Hikâyenin tamamını yine görürsün.",
    c: [
      [
        'var running = false\n\nfunc frame(just_pressed):\n\tif just_pressed:\n\t\trunning = not running\n\nfunc _ready():\n\tframe(true)\n\tframe(false)\n\tprint(running)\n\tframe(true)\n\tprint(running)',
        ['true\nfalse', 'false\ntrue', 'true\ntrue'],
        'İlk basış koşmayı açtı, tuş bırakılınca da açık kaldı. İkinci basış kapattı. Tuşu basılı tutmak gerekmiyor.',
        [
          'Tuş bırakılınca `just_pressed` yanlış olur ve `running` hiç değişmez.',
          '`not running`, `true` olanı `false` yapar.',
        ],
      ],
      [
        'func travel(seconds, game_speed):\n\treturn 100 * seconds * game_speed\n\nfunc _ready():\n\tprint(travel(2, 1.0))\n\tprint(travel(2, 0.5))',
        ['200.0\n100.0', '200.0\n400.0', '200.0\n200.0'],
        'Oyun yarı hızda aktığı için mermi aynı sürede yarı yol gidiyor. Oyuncunun kaçmaya daha çok vakti oluyor.',
        ['0.5 ile çarpınca sayı büyür mü, küçülür mü?', 'İkinci satırda oyun hızı değişti, yol da onunla çarpılıyor.'],
      ],
    ],
    h: [
      [
        'var keys = {"jump": "J", "dash": "K"}\n\nfunc rebind(action, key):\n\tkeys["jump"] = key\n\nfunc _ready():\n\trebind("dash", "L")\n\tprint("jump: ", keys["jump"])\n\tprint("dash: ", keys["dash"])',
        4,
        '\tkeys[action] = key',
        'jump: J\ndash: L',
        '`rebind` hangi iş için çağrıldıysa onun tuşu değişmeli. O işin adı `action` parametresinde.',
        'Oyuncu dash tuşunu değiştirdi ama zıplama tuşu değişti. Fonksiyon hangi işin tuşunu yazıyor?',
        'jump: L\ndash: K',
      ],
      [
        'var sound_on = false\nvar captions = true\n\nfunc footsteps():\n\tif sound_on:\n\t\tprint("ses: ayak sesi")\n\tif sound_on:\n\t\tprint("ekranda: arkanda biri var")\n\nfunc _ready():\n\tfootsteps()\n\tprint("düşman saldırdı")',
        7,
        '\tif captions:',
        'ekranda: arkanda biri var\ndüşman saldırdı',
        'Yazının kendi ayarı olmalı. Ses kapalıyken de, sesi açık olup duyamayan oyuncuda da çıkmalı.',
        'Sesi kapalı oynayan biri düşmanı hiç fark edemedi. Ona haber verecek yazı ne zaman çıkıyor?',
        'düşman saldırdı',
      ],
    ],
    q: [
      [
        'Oyuncu ekran sarsıntısını ayarlayabilsin. `shake_scale` 1 iken sarsıntı aynen kalsın, 0 iken hiç olmasın, 0.5 iken yarıya insin.',
        'var shake_scale = 1.0\n\nfunc shake(power):\n\treturn power',
        'var shake_scale = 1.0\n\nfunc shake(power):\n\treturn power * shake_scale',
        [
          ['shake_scale = 0.0\nreturn shake(10)', '0.0', 'Sarsıntı kapalı'],
          ['shake_scale = 0.5\nreturn shake(10)', '5.0', 'Yarı sarsıntı'],
          ['shake(10)', '10.0', 'Tam sarsıntı'],
        ],
        'Hangi işlemde 1 sayıyı değiştirmez, 0 da onu sıfır yapar?',
      ],
      [
        'Oyuncu vuruşu, düşman vurmadan en fazla 0.2 saniye önce savuşturabiliyor. `help` açıkken bu süre 0.4 olsun.',
        'var help = false\n\nfunc can_parry(time_left):\n\treturn time_left <= 0.2',
        'var help = false\n\nfunc can_parry(time_left):\n\tif help:\n\t\treturn time_left <= 0.4\n\treturn time_left <= 0.2',
        [
          ['can_parry(0.3)', 'false', 'Yardım kapalı, 0.3 saniye: olmaz'],
          ['help = true\nreturn can_parry(0.3)', 'true', 'Yardım açık, 0.3 saniye: olur'],
          ['help = true\nreturn can_parry(0.5)', 'false', 'Yardım açık, 0.5 saniye: yine olmaz'],
          ['can_parry(0.2)', 'true', 'Yardım kapalı, tam 0.2 saniye: olur'],
          ['help = true\nreturn can_parry(0.4)', 'true', 'Yardım açık, tam 0.4 saniye: olur'],
        ],
        'Önce yardımın açık olup olmadığına bak. İki durumda sınır farklı.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
