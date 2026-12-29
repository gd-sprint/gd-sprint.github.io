/* rooms_advanced.js — ikinci yarının robot odaları (m, k, d, s, a, b, r). Biçim: robot.js içindeki ODA */
(function (root) {
  'use strict';
  const O = root.ODA,
    R = String.raw,
    DON = ['turn_left()', 'turn_right()'],
    HAR = ['move_forward()', ...DON];

  /* ---------------- Karakterin ---------------- */
  O('oda-ev', 'm', 'Oda 11: Dönüş yolu', {
    g: `Vida koridorun bir ucunda ama hangisinde olduğunu bilmiyorsun. Bul, al ve **başladığın kareye** dön. O karede hiçbir işaret yok.

İki yeni komut var:

- [[go(direction)]] robotu o yöne bir kare yürütür, önce dönmene gerek yok: [[go(Vector2i.RIGHT)]]. Robot artık o yöne bakar.
- [[position()]] robotun bulunduğu kareyi verir.

[[Vector2i]], Vector2'nin tam sayılı hali.`,
    b: 'func _ready():\n\tprint(position())\n\tgo(Vector2i.RIGHT)\n\tprint(position())',
    kom: ['go(direction)', 'position()', 'front_clear()', 'has_screw()', 'pick_up()'],
    z: `func _ready():
	var home = position()
	var direction = Vector2i.RIGHT
	while not has_screw():
		go(direction)
		if not front_clear():
			direction = -direction
	pick_up()
	if position().x > home.x:
		direction = Vector2i.LEFT
	else:
		direction = Vector2i.RIGHT
	while position() != home:
		go(direction)`,
    i: [
      'Yola çıktıktan sonra nereden başladığını nasıl bileceksin? Bunu ne zaman kaydetmen lazım?',
      'Yönü bir değişkende tut. Duvara gelince ters çevir: [[direction = -direction]]. Başladığın kareyi de ilk adımdan önce kaydet.',
      "Vida yokken [[direction]] yönüne git, önün kapanınca yönü ters çevir. Vidayı al. Şimdiki x evin x'inden büyükse sola, değilse sağa git. Eve varınca dur.",
    ],
    m: [
      { r: ['#########', '#..>...o#', '#########'], son: [3, 1] },
      { r: ['########', '#o..>..#', '########'], son: [4, 1] },
      { r: ['########', '#..o.>.#', '########'], son: [5, 1] },
    ],
    ne: 'Yönü bir değişkende tuttun, duvara gelince işaretini çevirdin. Başladığın yeri de daha kıpırdamadan sakladın.',
    oyun: 'Devriye gezen düşman da duvara gelince yönünü ters çevirir. Yerine dönecekse doğduğu yeri baştan kaydeder.',
  });

  O('oda-adres', 'm', 'Oda 12: Adres', {
    g: `İlk iki karede kapının adresi yazıyor: önce **x**, sonra **y**. Sol üst köşe (0, 0). x sağa gittikçe, y aşağı indikçe büyür.

Salon boş, önünü kesen duvar yok. Ama kapı sağında, solunda ya da tam altında olabilir.

Bunlar işine yarar: [[abs(-3)]] 3 verir. [[sign(-3)]] ise -1 verir. [[sign]] bir sayının eksi mi, artı mı, sıfır mı olduğunu söyler: -1, 1 ya da 0.`,
    b: 'func _ready():\n\tmove_forward()\n\tprint(read())\n\tprint(position())',
    kom: ['move_forward()', 'read()', 'go(direction)', 'position()', 'at_door()'],
    z: `func _ready():
	move_forward()
	var x = read()
	move_forward()
	var y = read()
	var difference = Vector2i(x, y) - position()
	for i in abs(difference.x):
		go(Vector2i(sign(difference.x), 0))
	for i in abs(difference.y):
		go(Vector2i(0, sign(difference.y)))`,
    i: [
      'Adres (7, 3) ise sağa yedi kare mi gideceksin? Robot şu an hangi karede?',
      'Hedeften kendi yerini çıkar. Sonucun büyüklüğü kaç kare gideceğini, işareti de hangi yöne gideceğini söyler.',
      "[[difference = Vector2i(x, y) - position()]]. Yatayda [[abs(difference.x)]] kez git, yönün x'i [[sign(difference.x)]] olsun. Aynısını y için dikey yap.",
    ],
    m: [
      { r: ['#########', '#>ab....#', '#.......#', '#......K#', '#########'], v: { a: 7, b: 3 } },
      { r: ['########', '#.K....#', '#......#', '#...ba<#', '########'], v: { a: 2, b: 1 } },
      { r: ['######', '#..v.#', '#..a.#', '#..b.#', '#....#', '#..K.#', '######'], v: { a: 3, b: 5 } },
    ],
    ne: 'Hedeften kendi yerini çıkardın. Tek bir çıkarma sana hem yönü hem uzaklığı verdi.',
    oyun: 'Oyuncuya koşan düşman da imlece giden mermi de böyle başlar: hedefin yerinden kendi yerini çıkarır.',
  });

  /* ---------------- Veri ve mermi ---------------- */
  O('oda-iz', 'k', 'Oda 13: Ekmek kırıntısı', {
    g: `Tabelalar robotu vidaya kadar götürüyor. Ama dönüş için tabela yok ve koridorlar birbirine benziyor. Vidayı al, **başladığın kareye** dön.

[[one_step()]] hazır. Tabelaya bakıp bir kare yürüyor, onu değiştirme.`,
    b: `func _ready():
	while not has_screw():
		one_step()
	pick_up()

func one_step():
	match read():
		"right":
			turn_right()
		"left":
			turn_left()
	move_forward()`,
    kom: ['one_step()', 'position()', 'go(direction)', 'has_screw()', 'pick_up()'],
    z: `func _ready():
	var trail = []
	while not has_screw():
		trail.append(position())
		one_step()
	pick_up()
	trail.reverse()
	for tile in trail:
		go(tile - position())

func one_step():
	match read():
		"right":
			turn_right()
		"left":
			turn_left()
	move_forward()`,
    i: [
      'Dönüş yolunu bulmak için giderken neyi kaydetmen lazım?',
      'Her adımdan **önce** bulunduğun kareyi bir diziye ekle. Dönerken diziyi sondan başa gez. [[trail.reverse()]] diziyi ters çevirir.',
      'İki komşu karenin farkı sana yönü verir. Ters çevirdiğin dizideki her kare için [[go(tile - position())]] yaz.',
    ],
    m: [
      {
        r: ['########', '#>.a...#', '#.#.##.#', '#.#b..o#', '#...#..#', '########'],
        v: { a: 'right', b: 'left' },
        son: [1, 1],
      },
      {
        r: ['#########', '#a...a..#', '#.###.#.#', '#.#o.a#.#', '#.#.###.#', '#^......#', '#########'],
        v: { a: 'right' },
        son: [1, 5],
      },
    ],
    ne: 'Geçtiğin kareleri bir dizide biriktirdin, sonra diziyi tersten oynattın.',
    oyun: 'Yarış oyununa hayalet araba eklemek istersen her karede arabanın yerini bir diziye yaz.',
  });

  O('oda-ortalama', 'k', 'Oda 14: Ortadan ağır kutular', {
    g: `Raftaki bazı karelerde kutunun ağırlığı yazıyor, bazıları boş. **Ortalamadan ağır** kaç kutu var? Cevabı bir kez söyle.

Ortalamaya tam eşit olan kutuyu sayma.`,
    b: 'func _ready():\n\twhile front_clear():\n\t\tmove_forward()\n\t\tprint(read())',
    kom: ['move_forward()', 'front_clear()', 'read()', 'say(x)', 'while front_clear():'],
    kisa: 15,
    z: `func _ready():
	var boxes = []
	while front_clear():
		move_forward()
		if read() != null:
			boxes.append(read())
	var total = 0.0
	for k in boxes:
		total += k
	var mid = total / boxes.size()
	var heavy = 0
	for k in boxes:
		if k > mid:
			heavy += 1
	say(heavy)`,
    i: [
      'İlk kutuya bastın. Ağır mı, hafif mi? Bunu bilmek için önce neyi görmen lazım?',
      'Yürürken karar verme, sadece sayıları topla. Koridor bitince hepsi elinde olur.',
      'Boş olmayanları diziye ekle. Döngü bitince toplamı kutu sayısına böl. Sonra diziyi bir daha gez, ortalamadan büyükleri say.',
    ],
    m: [
      { r: ['#########', '#>ab.cd.#', '#########'], v: { a: 2, b: 4, c: 9, d: 1 }, s: 1 },
      { r: ['######', '#>aaa#', '######'], v: { a: 3 }, s: 0 },
      { r: ['########', '#>aa.bc#', '########'], v: { a: 1, b: 9, c: 8 }, s: 2 },
    ],
    ne: 'Aynı veriye iki kez baktın: ilkinde ortalamayı öğrendin, ikincisinde karar verdin. Dizi olmasaydı koridoru baştan yürümen gerekirdi.',
    oyun: 'Zorluğu oyuncuya göre ayarlamak istersen önce son denemelerini toplar, sonra ortalamasına bakarsın.',
  });

  O('oda-fiyat', 'k', 'Oda 15: Fiyat listesi', {
    g: `Üst koridorda büfenin fiyat listesi var: önce bir ad, yanında fiyatı, sonra bir ad daha...

Köşeyi dönünce müşterinin siparişi başlıyor. Kapının şifresi siparişin **toplam tutarı**. Listede olmayan bir şey istenirse sayma.

Her odada büfe başka. Adları önceden bilemezsin.`,
    kom: ['move_forward()', 'turn_right()', 'front_clear()', 'read()', 'open_door(x)'],
    z: `func _ready():
	var price = {}
	while front_clear():
		move_forward()
		var name = read()
		move_forward()
		price[name] = read()
	turn_right()
	var total = 0
	while front_clear():
		move_forward()
		total += price.get(read(), 0)
	open_door(total)
	move_forward()
	move_forward()`,
    i: [
      'Siparişte "çay" yazıyor. Fiyatını bulmak için "kaçıncı?" diye mi sorarsın, "hangisi?" diye mi?',
      'Fiyatları bir sözlüğe yaz: anahtar ad, değer fiyat olsun. Üst koridorda her turda iki kare ilerle.',
      'Köşeden sonra her karede [[price.get(read(), 0)]] değerini toplama ekle. Kilitli kapı önünü kapatır, döngü orada kendi durur.',
    ],
    m: [
      {
        r: ['########', '#>abcd##', '#####e##', '#####f##', '#####D##', '#####K##', '########'],
        v: { a: 'elma', b: 4, c: 'muz', d: 6, e: 'muz', f: 'muz' },
        k: 12,
      },
      {
        r: [
          '##########',
          '#>abcdef##',
          '#######g##',
          '#######h##',
          '#######i##',
          '#######D##',
          '#######K##',
          '##########',
        ],
        v: { a: 'su', b: 5, c: 'çay', d: 8, e: 'ayran', f: 12, g: 'çay', h: 'kola', i: 'su' },
        k: 13,
      },
      { r: ['######', '#>ab##', '###c##', '###D##', '###K##', '######'], v: { a: 'simit', b: 15, c: 'simit' }, k: 15 },
    ],
    ne: 'Önce tabloyu kurdun, sonra tabloya sordun. Adların ne olacağını bilmeden çalışan bir kod yazdın.',
    oyun: 'Dükkân fiyatları ve üretim tarifleri de sözlüğe yazılır. Kod eşyanın adını sorar, fiyatını alır.',
  });

  O('oda-bozukkutu', 'k', 'Arıza: Bozuk kutu rafta kaldı', {
    ariza: 1,
    g: `Üstünde eksi yazan kutular bozuk. Kod kutuları diziye alıyor, bozukları atıyor ve **kaç sağlam kutu kaldığını** söylüyor.

Depocu diyor ki: "Aylardır çalışıyordu. Dün art arda iki bozuk kutu geldi, birini sağlam saydı!"

Kod hata vermiyor ama cevap yanlış. Sorunu bul.`,
    b: `func _ready():
	var boxes = []
	while front_clear():
		move_forward()
		boxes.append(read())
	for k in boxes:
		if k < 0:
			boxes.erase(k)
	say(boxes.size())`,
    kom: ['move_forward()', 'front_clear()', 'read()', 'say(x)'],
    z: `func _ready():
	var boxes = []
	while front_clear():
		move_forward()
		boxes.append(read())
	var solid = []
	for k in boxes:
		if k >= 0:
			solid.append(k)
	say(solid.size())`,
    i: [
      'Döngünün içine [[print(k)]] koy ve ikinci haritaya bak. Dizideki her kutuya sıra geliyor mu?',
      'Bir elemanı silince arkadakiler öne kayar. Döngü ise sıradakine geçer. Arada kim atlandı?',
      'Gezdiğin diziden eleman silme. Sağlamları yeni bir diziye ekle ya da filter kullan. Sonra onun boyunu söyle.',
    ],
    m: [
      { r: ['#######', '#>abcd#', '#######'], v: { a: 5, b: -2, c: 7, d: 3 }, s: 3 },
      { r: ['#######', '#>abcd#', '#######'], v: { a: 4, b: -1, c: -3, d: 6 }, s: 2 },
      { r: ['######', '#>abc#', '######'], v: { a: -1, b: -4, c: -2 }, s: 0 },
    ],
    ne: 'Gezerken silinen dizide bir elemanın atlandığını buldun. Bozuk kutular ayrı ayrı gelince görünmüyordu, art arda gelince ortaya çıktı.',
    oyun: 'Aynı anda ölen iki düşmandan biri ekranda kalıyorsa önce bu hataya bak.',
  });

  /* ---------------- Düşman ve kamera ---------------- */
  O('oda-emir', 'd', 'Oda 16: Son emir', {
    g: `Yerdeki [["right"]] ve [["left"]] yazıları bu sefer "hemen dön" demek değil. Şunu söylüyor: **bundan sonra önün kapanınca bu tarafa dön.** Yeni bir yazı gelene kadar geçerli.

Robot önü açıksa düz gitsin. Onu kapıya ulaştır.`,
    b: 'func _ready():\n\twhile front_clear():\n\t\tmove_forward()\n\t\tprint(read())',
    kom: [...HAR, 'front_clear()', 'read()', 'at_door()'],
    z: `func _ready():
	var command = ""
	while not at_door():
		if read() != null:
			command = read()
		if front_clear():
			move_forward()
		elif command == "right":
			turn_right()
		else:
			turn_left()`,
    i: [
      'Duvara gelince yazı arkada kalmış oluyor. Robot ne tarafa döneceğini nasıl bilecek?',
      'En son okuduğu yazıyı bir değişkende tut. Yazıyı görünce sadece değişken değişsin, robot dönmesin.',
      'Kapıya gelene kadar tekrarla: yazı varsa command\'a koy. Önün açıksa ilerle. Kapalıysa command "right" ise sağa, değilse sola dön.',
    ],
    m: [
      { r: ['#######', '####..#', '####.##', '#>.a.##', '####.##', '##K..##', '#######'], v: { a: 'right' } },
      {
        r: ['#########', '#......##', '####.#K##', '####a####', '#>b..####', '####.####', '####..###', '#########'],
        v: { a: 'right', b: 'left' },
      },
      {
        r: ['########', '###K.###', '####.###', '#>ab.###', '####.###', '####.###', '########'],
        v: { a: 'right', b: 'left' },
      },
    ],
    ne: 'Robota bir durum verdin. Aynı duvara geldiğinde ne yapacağı, az önce ne yaşadığına bağlı oldu.',
    oyun: 'Alarmı duyan bir muhafız yazarsan ses bitince hemen unutmasın, bir süre daha seni arasın.',
  });

  O('oda-devriye', 'd', 'Oda 17: Nöbetçi geçerken', {
    g: `Koridorda nöbetçiler dolaşıyor. Sen her hamle yapınca onlar da bir kare yürüyor. Dönmek ve beklemek de hamle sayılır.

Vidayı al, kapıya dön. Kapı hemen arkanda.

- [[wait()]] bir hamle bekler.
- [[front_safe()]] önündeki kareye **şimdi** girersen yakalanmayacaksan true verir.`,
    b: 'func _ready():\n\tmove_forward()\n\tprint(front_safe())',
    kom: ['move_forward()', 'turn_right()', 'wait()', 'front_safe()', 'has_screw()', 'pick_up()', 'at_door()'],
    z: `func _ready():
	while not has_screw():
		step()
	pick_up()
	turn_right()
	turn_right()
	while not at_door():
		step()

func step():
	while not front_safe():
		wait()
	move_forward()`,
    i: [
      'Giderken de dönerken de nöbetçi var. Aynı kodu iki kez mi yazacaksın?',
      'Yeni bir fonksiyon yaz: [[step()]]. Önce güvenli olana kadar beklesin, sonra bir kare yürüsün.',
      'step() içinde: önün güvenli değilken bekle, sonra ilerle. Vidaya kadar step çağır, vidayı al, iki kez dön, kapıya kadar yine step çağır.',
    ],
    m: [
      {
        r: ['#########', '####.####', '####.####', '#K>...o##', '####.####', '####.####', '#########'],
        n: [[4, 1, 0, 1]],
      },
      {
        r: [
          '###########',
          '####.######',
          '####.##.###',
          '#K>......o#',
          '####.##.###',
          '#######.###',
          '#######.###',
          '###########',
        ],
        n: [
          [4, 1, 0, 1],
          [7, 5, 0, 1],
          [7, 4, 0, 1],
        ],
      },
      { r: ['########', '#K>...o#', '####.###', '####.###', '########'], n: [[4, 1, 0, 1]] },
    ],
    ne: 'Beklemeyi adımın içine koydun. Kodun geri kalanı nöbetçileri düşünmek zorunda kalmadı.',
    oyun: 'Lazerli bir koridorda oyuncu "şimdi geçersem ne olur?" diye bakar ve doğru anı bekler.',
  });

  O('oda-gece', 'd', 'Oda 18: Gece vardiyası', {
    g: `Yine nöbetçiler, yine tek vida. Ama bu sefer yol **köşeli**! Vidayı al, aynı yoldan dön. Kapı başladığın yerin arkasında.

Dikkat: [[front_safe()]] önünde duvar varsa da false verir.`,
    b: 'func _ready():\n\tprint(front_safe())\n\tprint(front_clear())',
    kom: [...HAR, 'wait()', 'front_safe()', 'front_clear()', 'right_clear()'],
    z: `func _ready():
	while not has_screw():
		move()
	pick_up()
	turn_right()
	turn_right()
	while not at_door():
		move()

func move():
	if front_safe():
		move_forward()
	elif front_clear():
		wait()
	elif right_clear():
		turn_right()
	else:
		turn_left()`,
    i: [
      'Robot iki sebepten ilerleyemez: önünde nöbetçi vardır ya da duvar. Hangisinde beklemek işe yarar?',
      'İki soruyu birlikte sor. Güvenli değil ama önün açıksa orada nöbetçi var. Açık da değilse duvar var.',
      'Tek hamlelik bir fonksiyon yaz. Güvenliyse ilerle. Değilse ama açıksa bekle. O da değilse sağın açıksa sağa, yoksa sola dön. Vidaya kadar çağır, arkanı dön, kapıya kadar yine çağır.',
    ],
    m: [
      {
        r: [
          '###########',
          '####.######',
          '####.######',
          '#K>.....###',
          '#######.###',
          '####....###',
          '#######.###',
          '#######..o#',
          '###########',
        ],
        n: [
          [4, 1, 0, 1],
          [4, 5, 1, 0],
        ],
      },
      {
        r: [
          '###########',
          '##.......o#',
          '##.###.####',
          '##.###.####',
          '##.###.####',
          '##....#####',
          '##.########',
          '##^########',
          '##K########',
          '###########',
        ],
        n: [
          [6, 4, 0, -1],
          [5, 5, -1, 0],
        ],
      },
    ],
    ne: 'Aynı "hayır" cevabının arkasındaki iki sebebi ayırdın ve her birine başka davranış verdin.',
    oyun: 'Düşmanın yolu kapanınca ne yapacağını sen seçersin. Önünde arkadaşı varsa beklesin, duvar varsa dolaşsın.',
  });

  /* ---------------- Temiz kod ve tasarım ---------------- */
  O('oda-supurge', 's', 'Oda 19: Süpürge turu', {
    g: `Salonun her yerinde vida var, hepsini topla. Salon bazen dört sıra, bazen tek sıra. Kapı yok, vidalar bitince iş biter.

Hepsini tek fonksiyona yazarsan çok karışır. İşi parçalara böl, her parçaya ne yaptığını anlatan bir ad ver. Parçaları sen seç.`,
    kom: [...HAR, 'front_clear()', 'has_screw()', 'pick_up()'],
    kisa: 24,
    z: `func _ready():
	var to_right = true
	sweep_row()
	turn(to_right)
	while front_clear():
		move_forward()
		turn(to_right)
		sweep_row()
		to_right = not to_right
		turn(to_right)

func sweep_row():
	take()
	while front_clear():
		move_forward()
		take()

func take():
	if has_screw():
		pick_up()

func turn(to_right):
	if to_right:
		turn_right()
	else:
		turn_left()`,
    i: [
      'Bahçede çim biçen biri hangi sırayla gider? Hep neyi tekrar eder?',
      'Bir sırayı toplamak bir iş, alt sıraya geçmek başka bir iş. Alt sıraya geçerken döndüğün yön her seferinde değişir.',
      "Sırayı topla ve dön. Önün açık oldukça: ilerle, aynı yöne bir daha dön, sırayı topla, yönü değiştir, dön. Yönü bir bool'da tut.",
    ],
    m: [
      { r: ['#######', '#>..o.#', '#.o..o#', '#o....#', '#######'] },
      { r: ['######', '#>.oo#', '######'] },
      { r: ['#####', '#>.o#', '#o..#', '#..o#', '#o.o#', '#####'] },
    ],
    ne: 'Karışık bir işi adı olan küçük işlere böldün. Ana fonksiyon artık yapılacaklar listesi gibi okunuyor.',
    oyun: "Space Invaders'taki uzaylılar sıranın sonuna gelir, bir aşağı iner, ters yöne döner. Senin robotun da aynı yolu izledi.",
  });

  O('oda-bant', 's', 'Oda 20: Bant', {
    g: `Yerde sırayla emirler yazıyor: [["forward"]], [["right"]], [["left"]]. Önce hepsini sonuna kadar oku, okurken yapma.

Emirler bitince hepsini sırayla yap. Kapıya varamadıysan **baştan bir daha** yap, kapıya gelene kadar devam et.`,
    b: 'func _ready():\n\twhile front_clear():\n\t\tmove_forward()\n\t\tprint(read())',
    kom: [...HAR, 'front_clear()', 'read()', 'at_door()'],
    z: `func _ready():
	var jobs = {
		"forward": move_forward,
		"right": turn_right,
		"left": turn_left,
	}
	var band = []
	while front_clear():
		move_forward()
		band.append(jobs[read()])
	while not at_door():
		for command in band:
			command.call()`,
    i: [
      'Diziye yazı ve sayı koyabiliyorsun. Fonksiyon da koyabilir misin?',
      'Adını parantezsiz yazarsan fonksiyon çalışmaz, saklanır: [[move_forward]]. Hangi yazının hangi fonksiyon olduğunu bir sözlükte tut.',
      'Okurken [[band.append(jobs[read()])]] yaz. Sonra kapıda değilken banttaki her emir için [[command.call()]].',
    ],
    m: [
      {
        r: ['##########', '#>sili####', '#####..###', '######..##', '#######.K#', '##########'],
        v: { s: 'right', i: 'forward', l: 'left' },
      },
      { r: ['######', '#>sii#', '####.#', '##K..#', '######'], v: { s: 'right', i: 'forward' } },
      {
        r: ['############', '########..K#', '######...###', '#>lisii#####', '############'],
        v: { s: 'right', i: 'forward', l: 'left' },
      },
    ],
    ne: 'Bir dizi fonksiyonu veri gibi taşıdın ve sonra çalıştırdın. Program artık koddan ayrı, yerde yazılı.',
    oyun: "Birçok boss'un saldırıları da böyle bir listededir. Saldırı sırasını değiştirmek için listeyi değiştirmek yeter.",
  });

  O('oda-ikirobot', 's', 'Oda 21: Tek bant, iki robot', {
    g: `Yerdeki emirleri **yapma**! Onlar başka bir odadaki iki robot için. Birinci emir kırmızının, ikinci mavinin, üçüncü yine kırmızının, dördüncü mavinin...

İkisi de aynı kareden, sağa bakarak başlıyor. Emirler bitince aralarında **kaç adım** kalır? Kapının şifresi, yatay ve dikey farkın toplamı.

O odada duvar yok, robotlar birbirinin üstünden de geçebilir.`,
    kom: ['move_forward()', 'front_clear()', 'read()', 'open_door(x)', 'match command:'],
    z: `class Virtual:
	var place = Vector2i.ZERO
	var direction = Vector2i.RIGHT

	func run_command(command):
		match command:
			"forward":
				place += direction
			"right":
				direction = Vector2i(-direction.y, direction.x)
			"left":
				direction = Vector2i(direction.y, -direction.x)

func _ready():
	var team = [Virtual.new(), Virtual.new()]
	var order = 0
	while front_clear():
		move_forward()
		team[order % 2].run_command(read())
		order += 1
	var difference = team[0].place - team[1].place
	open_door(abs(difference.x) + abs(difference.y))
	move_forward()
	move_forward()`,
    i: [
      'Bir robot için neleri bilmen lazım? İki robot olunca hepsinden ikişer tane gerekir.',
      'Yeri ve yönü olan bir sınıf yaz, emri alınca kendini değiştirsin. Ondan iki tane yap. Sağa dönünce (x, y) yönü (-y, x) olur, sola dönünce (y, -x).',
      'Kaçıncı emirde olduğunu say. order % 2 sıfırsa ilk robot, birse ikinci robot emri alsın. Sonunda iki yerin farkını al, abs ile topla.',
    ],
    m: [
      { r: ['#############', '#>iiisliiiDK#', '#############'], v: { i: 'forward', s: 'right', l: 'left' }, k: 4 },
      { r: ['############', '#>siiiliiDK#', '############'], v: { i: 'forward', s: 'right', l: 'left' }, k: 3 },
      { r: ['###########', '#>iisiilDK#', '###########'], v: { i: 'forward', s: 'right', l: 'left' }, k: 2 },
    ],
    ne: 'Hiç görmediğin iki robotu kodun içinde yürüttün. Sınıfı bir kez yazdın, ikinci robot bedavaya geldi.',
    oyun: 'Strateji oyununda bilgisayar bir hamleyi önce hesaplar, sonucunu beğenirse oynar.',
  });

  /* ---------------- Algoritmalar ---------------- */
  O('oda-enagir', 'a', 'Oda 22: En büyük sayı', {
    g: `Koridorun her karesinde bir sayı var. Robot **en büyük sayının üstünde** dursun.

Sayılar eksi de olabilir. Her odada sayılar değişiyor, o yüzden koridora bakıp kendin seçme.`,
    b: 'func _ready():\n\twhile front_clear():\n\t\tmove_forward()\n\t\tprint(read())',
    kom: ['move_forward()', 'front_clear()', 'read()', 'position()', 'go(direction)'],
    z: `func _ready():
	move_forward()
	var best = read()
	var place = position()
	while front_clear():
		move_forward()
		if read() > best:
			best = read()
			place = position()
	while position() != place:
		go(Vector2i.LEFT)`,
    i: [
      'En büyük sayıyı ancak koridor bitince biliyorsun. Ama o sayı geride kaldı. Yerini nasıl bulacaksın?',
      'Yürürken iki şey tut: şimdiye kadarki en büyük sayı ve onu gördüğün yer.',
      'İlk sayıyla başla, 0 ile başlama. Daha büyüğünü görünce sayıyı da yeri de değiştir. Sonra o yere kadar sola git.',
    ],
    m: [
      { r: ['########', '#>abcde#', '########'], v: { a: 3, b: 1, c: 8, d: 5, e: 2 }, son: [4, 1] },
      { r: ['######', '#>abc#', '######'], v: { a: 9, b: 2, c: 4 }, son: [2, 1] },
      { r: ['######', '#>abc#', '######'], v: { a: -7, b: -5, c: -3 }, son: [4, 1] },
    ],
    ne: 'Tek geçişte bir şampiyon tuttun: her yeni sayı onunla yarıştı, yanında yerini de sakladın.',
    oyun: 'En yakın düşmana ateş eden bir kulede "daha büyük" yerine "daha yakın" yazarsın.',
  });

  O('oda-raf', 'a', 'Oda 23: Dağınık çanta', {
    g: `Bazı karelerde sayı var, bazıları boş. Sayıları soldan sağa **küçükten büyüğe** diz. Boş kareler **sağda** kalsın.

- [[write(x)]] bastığın kareye x yazar, eskisi silinir.
- [[write(null)]] kareyi boşaltır.

Robot sadece bastığı kareyi görüyor. İstersen hazır [[sort()]]'u kullanabilirsin.`,
    b: 'func _ready():\n\tmove_forward()\n\tprint(read())',
    kom: ['move_forward()', 'front_clear()', 'read()', 'write(x)', 'go(direction)'],
    kisa: 15,
    z: `func _ready():
	var tile = 0
	var numbers = []
	while front_clear():
		move_forward()
		tile += 1
		if read() != null:
			numbers.append(read())
	numbers.sort()
	for i in range(tile - 1, -1, -1):
		if i < numbers.size():
			write(numbers[i])
		else:
			write(null)
		go(Vector2i.LEFT)`,
    i: [
      'Çantanı düzenlerken önce her şeyi dışarı çıkarırsın. Burada sayıları nereye çıkarabilirsin?',
      'Üç iş var: yürürken hepsini bir diziye al, diziyi sırala, geri dönerken yaz. Robot sağ uçta olacak, yani sondan başlayarak yazacak.',
      'Kaç kare olduğunu da say. Geri gelirken i. kareye dizideki i. elemanı yaz. O sırada eleman yoksa null yaz. Sonra sola git.',
    ],
    m: [
      {
        r: ['#######', '#>abcd#', '#######'],
        v: { a: 5, b: 2, c: 9, d: 1 },
        yazi: [
          [2, 1, 1],
          [3, 1, 2],
          [4, 1, 5],
          [5, 1, 9],
        ],
      },
      {
        r: ['#########', '#>.a.bca#', '#########'],
        v: { a: 4, b: 1, c: 7 },
        yazi: [
          [2, 1, 1],
          [3, 1, 4],
          [4, 1, 4],
          [5, 1, 7],
          [6, 1, null],
          [7, 1, null],
        ],
      },
      {
        r: ['######', '#>..a#', '######'],
        v: { a: 6 },
        yazi: [
          [2, 1, 6],
          [3, 1, null],
          [4, 1, null],
        ],
      },
    ],
    ne: 'Okumayı, düşünmeyi ve yazmayı ayırdın. Zor görünen iş hafızada bir satıra indi.',
    oyun: 'Envanterdeki "düzenle" düğmesi de bunu yapar: eşyaları toplar, sıralar, baştan yerleştirir.',
  });

  O('oda-kat', 'a', 'Oda 24: Kaçıncı seviye?', {
    g: `Yerde bir oyuncunun toplam puanı yazıyor. Kapının şifresi oyuncunun **seviyesi**.

n. seviyeye çıkmak için toplam [[n * n + 25 * n]] puan lazım. 1. seviye 26, 2. seviye 54 puan ister. Puanı yetmeyen 0. seviyededir. Seviye en çok 100 milyon olabilir.

Seviyeleri tek tek denersen son oda çok uzun sürer.`,
    b: 'func _ready():\n\tmove_forward()\n\tprint(read())',
    kom: ['move_forward()', 'read()', 'open_door(x)', 'while low < high:'],
    z: `func _ready():
	move_forward()
	var score = read()
	var low = 0
	var high = 100000000
	while low < high:
		var mid = (low + high + 1) / 2
		if mid * mid + 25 * mid <= score:
			low = mid
		else:
			high = mid - 1
	open_door(low)
	move_forward()
	move_forward()`,
    i: [
      '"50 milyonuncu seviyeye puanı yetiyor mu?" diye sorsan kaç seviyeyi birden elersin?',
      'Bir seviyeye kadar puan hep yeter, ondan sonra hiç yetmez. O sınırı ortadan bölerek ara.',
      "low = 0, high = 100 milyon. mid = (low + high + 1) / 2. Puan mid'e yetiyorsa low = mid, yetmiyorsa high = mid - 1. İkisi eşit olunca cevap low.",
    ],
    m: [
      { r: ['######', '#>aDK#', '######'], v: { a: 100 }, k: 3 },
      { r: ['######', '#>aDK#', '######'], v: { a: 25 }, k: 0 },
      { r: ['######', '#>aDK#', '######'], v: { a: 54 }, k: 2 },
      { r: ['######', '#>aDK#', '######'], v: { a: 1524157875019052 }, k: 39040452 },
    ],
    ne: 'Cevabı aramak yerine cevabın sınırını aradın. 100 milyon olasılık 27 soruda bire indi.',
    oyun: 'Bir okun duvarı aştığı en düşük hızı ya da ekrana sığan en büyük yazı boyunu aynı aramayla bulabilirsin.',
  });

  O('oda-magara', 'a', 'Oda 25: Dallı mağara', {
    g: `Mağarada yol dallara ayrılıyor, bazı dallar birbirine bağlanıyor. Bütün vidaları topla ve **başladığın kareye** dön!

Artık haritayı da görebiliyorsun. [[map()]] bütün kareleri verir, [["#"]] duvar demek. Sıra yine önce y: [[map()[y][x]]].`,
    b: 'func _ready():\n\tvar k = position()\n\tprint(k)\n\tprint(map()[k.y][k.x + 1])',
    kom: ['map()', 'position()', 'go(direction)', 'has_screw()', 'pick_up()'],
    z: `const DIRECTIONS = [Vector2i.RIGHT, Vector2i.DOWN,
	Vector2i.LEFT, Vector2i.UP]
var visited = {}

func _ready():
	walk()

func walk():
	visited[position()] = true
	if has_screw():
		pick_up()
	for direction in DIRECTIONS:
		var k = position() + direction
		var tile = map()[k.y][k.x]
		if tile != "#" and not visited.has(k):
			go(direction)
			walk()
			go(-direction)`,
    i: [
      'Yol ikiye ayrılıyor. Sol dalı gezip geri döndün. O dalda yaptığın iş, bütün mağarada yapacağın işe benziyor mu?',
      '"Buradan sonrasını gez ve aynı kareye dön" diyen bir fonksiyon yaz. İçinde yandaki kareye geçip kendini çağırsın. Gezdiğin kareleri bir yere yaz ki aynı yere ikinci kez girmesin.',
      'walk(): kareyi işaretle, vida varsa al. Dört yönün her biri için, yandaki kare duvar değilse ve gezilmediyse: go(direction), walk(), go(-direction).',
    ],
    m: [
      { r: ['#########', '#>..#..o#', '###.#.###', '#o....###', '#####.###', '#####o###', '#########'], son: [1, 1] },
      { r: ['#######', '#>....#', '#.#.#.#', '#.#o#.#', '#.###.#', '#....o#', '#######'], son: [1, 1] },
      { r: ['#######', '#o...o#', '#..^..#', '#o...o#', '#######'], son: [3, 2] },
    ],
    ne: 'Kendini çağıran bir gezgin yazdın. Her çağrı kendi dalını bitirip bir adım geri çekildi, dönüş yolunu ayrıca tutman gerekmedi.',
    oyun: 'Labirent üreten bir kod yazarsan haritayı yine bu sırayla gezersin.',
  });

  O('oda-kestirme', 'a', 'Oda 26: Kestirme', {
    g: `Kapıcı, kapıya giden **en kısa yolun kaç adım** olduğunu soruyor. Bir kez söyle, sonra kapıya git.

Yanlış sayı söylersen seni içeri almaz.`,
    b: 'func _ready():\n\tfor row in map():\n\t\tprint(row)',
    kom: ['map()', 'position()', 'go(direction)', 'say(x)', 'while not queue.is_empty():'],
    kisa: 31,
    z: `const DIRECTIONS = [Vector2i.RIGHT, Vector2i.DOWN,
	Vector2i.LEFT, Vector2i.UP]

func _ready():
	var path = find_path()
	say(path.size())
	for tile in path:
		go(tile - position())

func find_path():
	var h = map()
	var queue = [position()]
	var came_from = {position(): null}
	while not queue.is_empty():
		var k = queue.pop_front()
		if h[k.y][k.x] == "K":
			return build_path(came_from, k)
		for direction in DIRECTIONS:
			var n = k + direction
			if h[n.y][n.x] == "#":
				continue
			if came_from.has(n):
				continue
			came_from[n] = k
			queue.append(n)

func build_path(came_from, k):
	var path = []
	while came_from[k] != null:
		path.append(k)
		k = came_from[k]
	path.reverse()
	return path`,
    i: [
      'Robot yürümeden önce cevabı bilmeli. Yolu haritaya bakarak bulabilir misin?',
      'Yürümeden haritada yayıl: önce bir adım uzaktakiler, sonra iki adım uzaktakiler. Her kareye nereden geldiğini yaz.',
      'Sıradan aldığın kare "K" ise came_from ile geriye git, yolu diziye al ve ters çevir. Kaç adım olduğunu söyle, sonra her kare için [[go(tile - position())]].',
    ],
    m: [
      {
        r: [
          '#########',
          '#...#...#',
          '#.#...#.#',
          '#.###.#.#',
          '#>..#...#',
          '#.#...#K#',
          '#.#.#.#.#',
          '#...#...#',
          '#########',
        ],
        s: 9,
      },
      {
        r: ['#########', '#.......#', '#.#####.#', '#.>...#.#', '#.#.#.#.#', '#.#.#.#K#', '#...#...#', '#########'],
        s: 9,
      },
      { r: ['########', '#^.....#', '#......#', '#....K.#', '########'], s: 6 },
    ],
    ne: 'Önce haritada düşündün, sonra yürüdün. Yolun en kısa olduğunu denemeden biliyordun.',
    oyun: 'Tıkladığın yere giden karakterler ya bu aramayı ya da onun daha hızlı bir halini kullanır.',
  });

  O('oda-toplayici', 'a', 'Oda 27: Toplayıcı', {
    g: `Bütün vidaları topla, sonra kapıya git. Vidaların sayısı ve yeri her odada değişiyor.

[[map()]] aldığın vidaları artık göstermez. Kestirme odasında yazdığın kod burada da işine yarar. Vidaya gitmekle kapıya gitmek arasında ne fark var?`,
    kom: ['map()', 'position()', 'go(direction)', 'pick_up()', 'while not queue.is_empty():'],
    kisa: 33,
    z: `const DIRECTIONS = [Vector2i.RIGHT, Vector2i.DOWN,
	Vector2i.LEFT, Vector2i.UP]

func _ready():
	while go_to_nearest("o"):
		pick_up()
	go_to_nearest("K")

func go_to_nearest(target) -> bool:
	var h = map()
	var queue = [position()]
	var came_from = {position(): null}
	while not queue.is_empty():
		var k = queue.pop_front()
		if h[k.y][k.x] == target:
			walk(came_from, k)
			return true
		for direction in DIRECTIONS:
			var n = k + direction
			if h[n.y][n.x] == "#":
				continue
			if came_from.has(n):
				continue
			came_from[n] = k
			queue.append(n)
	return false

func walk(came_from, k):
	var path = []
	while came_from[k] != null:
		path.append(k)
		k = came_from[k]
	path.reverse()
	for tile in path:
		go(tile - position())`,
    i: [
      'En yakın vidayı bulmak için her vidaya ayrı yol araman gerekmez. Yayılan arama önce hangi vidaya ulaşır?',
      'Aramaya nereye gideceğini değil, neyi aradığını söyle: "o" ya da "K". Bulup bulamadığını da versin.',
      'go_to_nearest(target) bulursa yürüyüp true, bulamazsa false versin. "o" için true geldikçe vidayı al, sonra bir kez "K" için çağır.',
    ],
    m: [
      { r: ['#########', '#>..#..o#', '#.#.#.#.#', '#.#...#.#', '#o###.#.#', '#...#..K#', '#########'] },
      {
        r: [
          '###########',
          '#o..#....o#',
          '#.#.#.##.##',
          '#.#...#...#',
          '#.###.#.#.#',
          '#..^....#o#',
          '###.###.###',
          '#K..#o..###',
          '###########',
        ],
      },
      { r: ['#######', '#v#..K#', '#...#.#', '#######'] },
    ],
    ne: 'Tek bir aramayı iki iş için kullandın. "Neyi arıyorum" bir değişken olunca planın kendisi üç satıra indi.',
    oyun: 'Maden toplayan bir işçi yazarsan üç adım yeter: en yakınını bul, git, tekrar et.',
  });

  /* ---------------- Oyun sistemleri ---------------- */
  O('oda-gerial', 'b', 'Oda 28: Kararsız usta', {
    g: `Yerdeki emirleri bir usta yazdırmış ama kararsız biri. Araya [["revert"]] ve [["again"]] de yazdırmış.

- [["revert"]]: son emri sil.
- [["again"]]: son silineni geri koy.
- Yeni bir emir gelince silinenler artık geri konamaz.
- Silecek ya da geri koyacak bir şey yoksa hiçbir şey olmaz.

Hepsini sonuna kadar oku, sonra ustanın **son halini** uygula.`,
    b: 'func _ready():\n\twhile front_clear():\n\t\tmove_forward()\n\t\tprint(read())',
    kom: [...HAR, 'front_clear()', 'read()', 'match command:'],
    kisa: 24,
    z: `func _ready():
	var jobs = {
		"forward": move_forward,
		"right": turn_right,
		"left": turn_left,
	}
	var list = []
	var removed = []
	while front_clear():
		move_forward()
		var command = read()
		if command == "revert":
			move_to(list, removed)
		elif command == "again":
			move_to(removed, list)
		else:
			list.append(command)
			removed.clear()
	for command in list:
		jobs[command].call()

func move_to(source, target):
	if not source.is_empty():
		target.append(source.pop_back())`,
    i: [
      'Robot emri yaptıktan sonra "revert" gelirse geç kalmış olursun. Emirleri okurken yapmak zorunda mısın?',
      'İki liste tut: geçerli emirler ve silinenler. "revert" ve "again", emri birinin sonundan alıp öbürünün sonuna koysun.',
      'Başka her emri listeye ekle ve silinenleri boşalt. pop_back() yapmadan önce listenin boş olup olmadığına bak. Emirler bitince listeyi çalıştır.',
    ],
    m: [
      {
        r: ['#########', '#>sigii##', '######.##', '######K##', '######.##', '#########'],
        v: { s: 'right', i: 'forward', g: 'revert' },
      },
      {
        r: ['#############', '#>gsiiiggysi#', '###########.#', '##########K.#', '###########.#', '#############'],
        v: { s: 'right', i: 'forward', g: 'revert', y: 'again' },
      },
      {
        r: ['##########', '#>siigsyi#', '######.K.#', '########.#', '##########'],
        v: { s: 'right', i: 'forward', g: 'revert', y: 'again' },
      },
    ],
    ne: 'Emirleri uygulamadan önce veri olarak düzenledin. Geri alma ve yineleme iki yığının arasında gidip gelen elemanlardan ibaret kaldı.',
    oyun: "Sokoban'daki geri al düğmesi de bu iki listeyle yapılabilir.",
  });

  O('oda-telgraf', 'b', 'Oda 29: Telgraf', {
    g: `Robot kapıya gidecek ve geçtiği yolu telgrafla bildirecek. Harf başına para ödüyorsun, o yüzden yolu kısalt. Mesela:

~~~
4D3G1D
~~~

Bu, "4 kare doğu, 3 kare güney, 1 kare doğu" demek. Harfler: D doğu (sağ), G güney (aşağı), B batı (sol), K kuzey (yukarı).

Yol hiç ikiye ayrılmıyor, sadece köşeler var. Kapıya git ve telgrafı bir kez söyle.`,
    kom: [...HAR, 'front_clear()', 'right_clear()', 'position()', 'say(x)'],
    kisa: 23,
    z: `const LETTERS = {
	Vector2i.RIGHT: "D",
	Vector2i.DOWN: "G",
	Vector2i.LEFT: "B",
	Vector2i.UP: "K",
}

func _ready():
	var telegraph = ""
	while not at_door():
		if not front_clear():
			if right_clear():
				turn_right()
			else:
				turn_left()
		var before = position()
		move_forward()
		var direction = position() - before
		var step = 1
		while front_clear():
			move_forward()
			step += 1
		telegraph += str(step) + LETTERS[direction]
	say(telegraph)`,
    i: [
      'Sayıyı telgrafa ne zaman yazabilirsin? Her adımda mı, yön değişince mi?',
      'Bir köşeden öbürüne kadar adımları say. Köşeye gelince sayıyı ve harfi ekle: [[str(step) + harf]]. Yönü bulmak için önceki yerinle şimdiki yerinin farkına bak.',
      'Kapıya gelene kadar tekrarla: önün kapalıysa açık tarafa dön. Önün kapanana kadar ilerle ve say. Yönün harfini bir sözlükten al, telgrafa ekle. En sonda söyle.',
    ],
    m: [
      { r: ['#######', '#K..###', '###.###', '###.###', '#>..###', '#######'], s: '2D3K2B' },
      { r: ['#############', '#>..........#', '###########.#', '###########K#', '#############'], s: '10D2G' },
      { r: ['#####', '#v###', '#..##', '##K##', '#####'], s: '1G1D1G' },
    ],
    ne: 'Uzun bir hareketi kısa bir metne sıkıştırdın. Metin bir kez doğruysa yolu baştan çizmek için yeter.',
    oyun: 'Oyun tekrarlarını küçültürken lazım olur. 60 kere "sağ" yerine "60 kare sağ" yazarsın.',
  });

  O('oda-kurye', 'b', 'Oda 30: Kurye', {
    g: `Duvarsız bir salonda birkaç vida ve bir kapı var. Bütün vidaları alıp kapıda biten **en kısa yol kaç adım**? Önce söyle, sonra o yolu yürü.

Hep en yakın vidaya gitmek ilk odada bile yanlış cevap veriyor. Nedenini parmağınla dene.

Kapının üstünden geçebilirsin. En çok dört vida var.`,
    b: `func _ready():
	pass

func distance(a, b):
	return abs(a.x - b.x) + abs(a.y - b.y)

func find_tiles(wanted):
	var h = map()
	var tiles = []
	for y in h.size():
		for x in h[y].size():
			if h[y][x] == wanted:
				tiles.append(Vector2i(x, y))
	return tiles

func walk(target):
	var difference = target - position()
	for i in abs(difference.x):
		go(Vector2i(sign(difference.x), 0))
	for i in abs(difference.y):
		go(Vector2i(0, sign(difference.y)))`,
    kom: ['find_tiles("o")', 'distance(a, b)', 'walk(target)', 'pick_up()', 'say(x)', 'position()'],
    kisa: 45,
    z: `func _ready():
	var door = find_tiles("K")[0]
	var trip = best(position(), find_tiles("o"), door)
	say(trip_length(position(), trip))
	for target in trip:
		walk(target)
		if has_screw():
			pick_up()

func best(place, remaining, door):
	if remaining.is_empty():
		return [door]
	var shortest = []
	for h in remaining:
		var rest = remaining.duplicate()
		rest.erase(h)
		var last = best(h, rest, door)
		var trip = [h] + last
		if shortest.is_empty():
			shortest = trip
		elif trip_length(place, trip) < trip_length(place, shortest):
			shortest = trip
	return shortest

func trip_length(place, trip):
	var total = 0
	for target in trip:
		total += distance(place, target)
		place = target
	return total

func distance(a, b):
	return abs(a.x - b.x) + abs(a.y - b.y)

func find_tiles(wanted):
	var h = map()
	var tiles = []
	for y in h.size():
		for x in h[y].size():
			if h[y][x] == wanted:
				tiles.append(Vector2i(x, y))
	return tiles

func walk(target):
	var difference = target - position()
	for i in abs(difference.x):
		go(Vector2i(sign(difference.x), 0))
	for i in abs(difference.y):
		go(Vector2i(0, sign(difference.y)))`,
    i: [
      'Üç vidayı kaç farklı sırayla alabilirsin? Bilgisayar bunların hepsini deneyebilir mi?',
      'Her vidayı "ilk durak" olarak dene. Birini seçince elinde aynı soru kalır, sadece bir vida eksik.',
      'best(place, remaining, door): remaining boşsa [door] ver. Değilse her h için [h] ile geri kalanın en iyisini birleştir, toplamı en kısa olanı ver. Sonra kaç adım olduğunu söyle, durakları sırayla yürü.',
    ],
    m: [
      { r: ['############', '#o..>.o...K#', '############'], s: 12 },
      { r: ['#########', '#>.....o#', '#.......#', '#.......#', '#K..o..o#', '#########'], s: 15 },
      {
        r: ['###########', '#.....o...#', '#.o....K..#', '#.........#', '#.........#', '#o.....o.>#', '###########'],
        s: 19,
      },
    ],
    ne: 'Bütün sıraları denedin ve en iyisini seçtin. Az durakta bu kesin cevabı verir, durak arttıkça süresi patlar.',
    oyun: 'Teslimat oyununda durak arttıkça denenecek yol sayısı çok büyür. Oyunlar o zaman yeterince iyi bir yolla yetinir.',
  });

  /* ---------------- Profesyonel kod okuma ---------------- */
  O('oda-rekor', 'r', 'Arıza: Kayıp rekor', {
    ariza: 1,
    g: `Bu, bir ritim oyununun puan kodu. Karelerde puanlar var, boş kare komboyu bozuyor. Robot sonunda **en yüksek kombo toplamını** söylüyor.

Bir oyuncu yazmış: "Hayatımın kombosunu yaptım, bitiş çizgisine kadar hiç kaçırmadım. Rekor değişmedi! Kardeşim ortada bir yerde düşük puanla rekor kırdı."

Kodda bir hata var. Baştan yazma, hatayı bul ve sadece orayı düzelt.`,
    b: `var best_combo: int = 0
var current_combo: int = 0

func _ready() -> void:
	while front_clear():
		move_forward()
		_on_tile(read())
	say(best_combo)

func _on_tile(points) -> void:
	if points == null:
		_end_combo()
		return
	current_combo += points

func _end_combo() -> void:
	if current_combo > best_combo:
		best_combo = current_combo
	current_combo = 0`,
    kom: ['move_forward()', 'front_clear()', 'read()', 'say(x)', '_end_combo()'],
    z: `var best_combo: int = 0
var current_combo: int = 0

func _ready() -> void:
	while front_clear():
		move_forward()
		_on_tile(read())
	_end_combo()
	say(best_combo)

func _on_tile(points) -> void:
	if points == null:
		_end_combo()
		return
	current_combo += points

func _end_combo() -> void:
	if current_combo > best_combo:
		best_combo = current_combo
	current_combo = 0`,
    i: [
      'Bir kombo bitiş çizgisinde, öbürü ortada bitmiş. Kod için aradaki fark ne?',
      'best_combo sadece bir yerde değişiyor. Kod oraya ne zaman giriyor?',
      'Son kombodan sonra boş kare yok, o yüzden kod komboyu hiç bitirmiyor. Döngü bitince, söylemeden önce _end_combo() çağır.',
    ],
    m: [
      { r: ['########', '#>ab.cd#', '########'], v: { a: 3, b: 4, c: 2, d: 1 }, s: 7 },
      { r: ['########', '#>a.bcd#', '########'], v: { a: 2, b: 5, c: 6, d: 1 }, s: 12 },
      { r: ['######', '#>abc#', '######'], v: { a: 1, b: 2, c: 3 }, s: 6 },
    ],
    ne: 'Oyuncunun anlattığından hatanın yerini çıkardın: iş sadece "bitince" yapılıyordu, son parça için o an hiç gelmiyordu.',
    oyun: 'Son dalganın ödülü verilmiyorsa sebebi genelde bu hatadır.',
  });

  O('oda-uzunsalon', 'r', 'Arıza: Yalnız bu haritada', {
    ariza: 1,
    g: `Bu, bir yol bulma kodu. Robot kapıya en kısa yoldan yürümeli.

Oyunu deneyenler yazmış: "Deneme haritasında kusursuz. Yeni haritalarda robot duvara giriyor, geniş haritada yerinden bile kıpırdamıyor. Algoritma internetten, ona güveniyoruz."

Kodda bir hata var. Hepsini okumadan önce düşün: deneme haritasının öbürlerinden farkı ne?`,
    b: `const DIRECTIONS = [Vector2i.RIGHT,
	Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]

var _grid: Array = []

func _ready() -> void:
	_grid = map()
	var door := _find_door()
	var path := find_path(position(), door)
	for cell in path:
		go(cell - position())

func find_path(from, to) -> Array:
	var queue := [from]
	var came_from := {from: null}
	while not queue.is_empty():
		var cell: Vector2i = queue.pop_front()
		if cell == to:
			break
		for direction in DIRECTIONS:
			var next = cell + direction
			if came_from.has(next):
				continue
			if _is_free(next):
				came_from[next] = cell
				queue.append(next)
	return _build_path(came_from, to)

func _build_path(came_from, to) -> Array:
	var path := []
	while came_from.get(to) != null:
		path.push_front(to)
		to = came_from[to]
	return path

func _is_free(cell: Vector2i) -> bool:
	return _grid[cell.x][cell.y] != "#"

func _find_door() -> Vector2i:
	for y in _grid.size():
		var x: int = _grid[y].find("K")
		if x != -1:
			return Vector2i(x, y)
	return Vector2i.ZERO`,
    kom: ['map()', 'position()', 'go(direction)', '_is_free(next)'],
    z: `const DIRECTIONS = [Vector2i.RIGHT,
	Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]

var _grid: Array = []

func _ready() -> void:
	_grid = map()
	var door := _find_door()
	var path := find_path(position(), door)
	for cell in path:
		go(cell - position())

func find_path(from, to) -> Array:
	var queue := [from]
	var came_from := {from: null}
	while not queue.is_empty():
		var cell: Vector2i = queue.pop_front()
		if cell == to:
			break
		for direction in DIRECTIONS:
			var next = cell + direction
			if came_from.has(next):
				continue
			if _is_free(next):
				came_from[next] = cell
				queue.append(next)
	return _build_path(came_from, to)

func _build_path(came_from, to) -> Array:
	var path := []
	while came_from.get(to) != null:
		path.push_front(to)
		to = came_from[to]
	return path

func _is_free(cell: Vector2i) -> bool:
	return _grid[cell.y][cell.x] != "#"

func _find_door() -> Vector2i:
	for y in _grid.size():
		var x: int = _grid[y].find("K")
		if x != -1:
			return Vector2i(x, y)
	return Vector2i.ZERO`,
    i: [
      'Deneme haritasını sol üstten sağ alta, köşeden köşeye katladığını düşün. İki yarı aynı mı? Öbür haritalarda da öyle mi?',
      'Haritanın karelerine sadece iki yerde bakılıyor. Oralarda x ile y hangi sırayla yazılmış?',
      '_is_free içinde önce satır, sonra sütun gelmeli: _grid[cell.y][cell.x].',
    ],
    m: [
      { r: ['#######', '#>....#', '#.#.#.#', '#...#.#', '#.###.#', '#....K#', '#######'] },
      { r: ['#######', '#>#...#', '#.#.#.#', '#...#.#', '#.###.#', '#...#K#', '#######'] },
      { r: ['###########', '#>..#....K#', '###.#.#####', '###...#####', '###########'] },
    ],
    ne: 'Kodun çalıştığı haritayı özel yapan şeyi buldun. Köşegene göre simetrik haritada x ile y karışsa da fark edilmez.',
    oyun: 'Haritalı oyunlarda bu hata çok görülür. Yol bulmayı hep eni ile boyu farklı bir haritada dene.',
  });

  O('oda-kayitnoktasi', 'r', 'Arıza: Silinmeyen para', {
    ariza: 1,
    g: `Karelerdeki sayılar toplanan paralar. [["save"]] kayıt noktası, [["dead"]] ölüm demek. Oyuncu ölünce son kayıttaki paralarına dönüyor, kayıt yoksa parası kalmıyor. Kapının şifresi eldeki **toplam para**.

İki oyuncu yazmış:

- "Ölünce kayıt noktasına dönüyorum ama sonradan topladığım paralar bende kalıyor. Bedava para, söylemeyin!"
- "Bende öyle bir şey yok. Ama ben kaydedince hemen ölüyorum."

Kodda bir hata var, bul ve düzelt.`,
    b: `class Checkpoint:
	var _coins: Array = []

	func store(coins: Array) -> void:
		_coins = coins

	func restore() -> Array:
		return _coins.duplicate()

var _coins: Array = []
var _checkpoint := Checkpoint.new()

func _ready() -> void:
	while front_clear():
		move_forward()
		_on_tile(read())
	open_door(_total())
	move_forward()
	move_forward()

func _on_tile(tile) -> void:
	match tile:
		"save":
			_checkpoint.store(_coins)
		"dead":
			_coins = _checkpoint.restore()
		_:
			_coins.append(tile)

func _total() -> int:
	var sum := 0
	for coin in _coins:
		sum += coin
	return sum`,
    kom: ['move_forward()', 'read()', 'open_door(x)', '_total()', 'restore()'],
    z: `class Checkpoint:
	var _coins: Array = []

	func store(coins: Array) -> void:
		_coins = coins.duplicate()

	func restore() -> Array:
		return _coins.duplicate()

var _coins: Array = []
var _checkpoint := Checkpoint.new()

func _ready() -> void:
	while front_clear():
		move_forward()
		_on_tile(read())
	open_door(_total())
	move_forward()
	move_forward()

func _on_tile(tile) -> void:
	match tile:
		"save":
			_checkpoint.store(_coins)
		"dead":
			_coins = _checkpoint.restore()
		_:
			_coins.append(tile)

func _total() -> int:
	var sum := 0
	for coin in _coins:
		sum += coin
	return sum`,
    i: [
      'Kaydettikten sonra bir para daha toplayınca kayıttaki liste de değişiyor mu? Her karede ikisini de yazdır.',
      'İki değişken aynı diziyi gösteriyor olabilir. Kayıt noktasının kendi listesi var mı?',
      'store içinde kopya al: _coins = coins.duplicate().',
    ],
    m: [
      { r: ['#########', '#>asdbDK#', '#########'], v: { a: 3, s: 'save', d: 'dead', b: 4 }, k: 7 },
      { r: ['##########', '#>asbdcDK#', '##########'], v: { a: 5, s: 'save', b: 2, d: 'dead', c: 1 }, k: 6 },
      { r: ['############', '#>dasbdcdDK#', '############'], v: { a: 4, s: 'save', b: 9, d: 'dead', c: 2 }, k: 4 },
    ],
    ne: 'İki yorumun farkından yola çıkıp paylaşılan bir diziyi yakaladın. Kayıt, o anın kopyası olmalıydı.',
    oyun: 'Kayıt bir kopya olmazsa oyun sürerken o da değişir.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
