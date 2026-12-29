/* deep_dive.js — eski derslerin konu anlatımına "Derine in" eki: neden böyle, sık hata, profesyonel alışkanlık.
   Her maddede [metin, örnek kod, örneğin çıktısı]; örnekler test_quiz.js ve test_godot.js içinde çalıştırılır. */
(function (root) {
  'use strict';
  const D = {
    merhaba: [
      `Godot, oyun açıkken aynı işleri tekrar tekrar yapar. Her tekrara **kare** denir. Bazı fonksiyonları da doğru zamanda kendisi çağırır:

- [[_ready]] node hazır olunca,
- [[_process]] her karede,
- [[_input]] tuşa basılınca.

Bu adların başında alt çizgi var. Sen içlerini yazarsın, çağırmayı Godot yapar.

Girintide tab ile boşluğu karıştırma. İkisi ekranda aynı görünür ama Godot hata verir.

Çıktıya değerin adını da yaz. Ekranda sadece [[5]] görürsen neyin 5 olduğunu bilemezsin.`,
      'func _ready():\n\tvar health = 5\n\tprint("health = ", health)\n\tprints("position", 3, 4)',
      'health = 5\nposition 3 4',
    ],
    degisken: [
      `Değişkenlere de tip yazabilirsin: [[var health: int = 100]]. Buraya yanlışlıkla yazı koyarsan Godot bunu oyunu açmadan söyler. Kod yazarken de daha iyi öneri verir.

**Bir fonksiyonu ne zaman bölmeli?** Adını yazarken "ve" demen gerekiyorsa büyük ihtimalle iki iş yapıyordur. [[deal_damage_and_play_sound]] yerine iki ayrı fonksiyon yaz.

Aşağıdaki örnekte [[doubled]] değişkeni fonksiyonun içinde açılıyor ve fonksiyon bitince siliniyor. [[total]] ise en üstte olduğu için değerini koruyor.`,
      'var total := 0\n\nfunc add(n: int) -> void:\n\tvar doubled := n * 2\n\ttotal += doubled\n\nfunc _ready():\n\tadd(3)\n\tadd(4)\n\tprint(total)',
      '14',
    ],
    intfloat: [
      `Bilgisayar 0.1 gibi bazı ondalıklı sayıları tam tutamaz, çok yakın bir sayı saklar. İki float'ı [[==]] ile karşılaştırınca bu yüzden yanlış cevap alabilirsin. Yerine [[is_equal_approx(a, b)]] kullan.

Parayı ve adetleri de int tut. Altını 0.1'er 0.1'er biriktirirsen bir gün ekranda 9.999999 görebilirsin.

[[%]] bölmeden kalanı verir ve oyunlarda çok işe yarar:

- [[i % 2]] sayının tek mi çift mi olduğunu söyler.
- [[i % width]] haritada kaçıncı sütunda olduğunu verir.
- [[(i + 1) % n]] listenin sonuna gelince başa döner.`,
      'func _ready():\n\tprint(0.1 + 0.2 == 0.3)\n\tprint(is_equal_approx(0.1 + 0.2, 0.3))\n\tprint(13 / 5, " ", 13 % 5)',
      'false\ntrue\n2 3',
    ],
    kosul: [
      `Şartların sırası önemli. [[health < 50]] önce gelirse [[health < 10]] satırına hiç sıra gelmez. En dar şartı en üste yaz.

**Erken çıkış:** İç içe üç [[if]] açmak yerine olmayacak durumları baştan ele. Aşağıdaki kod önce ölüyü, sonra manası yetmeyeni eliyor. Ateş satırına gelindiyse her şey tamamdır.

[[and]] soldan sağa bakar, ilk yanlışta durur. [[target != null and target.health > 0]] bu yüzden güvenlidir: hedef yoksa ikinci kısma hiç bakmaz. Ters yazarsan hedef yokken hata verir.`,
      'func attack(health: int, mana: int) -> String:\n\tif health <= 0:\n\t\treturn "ölü"\n\tif mana < 10:\n\t\treturn "mana yetmez"\n\treturn "ateş!"\n\nfunc _ready():\n\tprint(attack(0, 50))\n\tprint(attack(5, 3))\n\tprint(attack(5, 30))',
      'ölü\nmana yetmez\nateş!',
    ],
    metin: [
      `[[name.to_upper()]] elindeki yazıyı değiştirmez, büyük harfli **yeni bir yazı** verir. Onu bir yere koymazsan kaybolur. Aşağıdaki kodda [["orc"]] bu yüzden küçük kaldı.

[[%]] ile sayıları hizalayabilirsin. [[%03d]] 7'yi 007 yapar. Süre sayaçları ve skor tabloları böyle yazılır.

**Oyuncunun gördüğü adla kodun kullandığı adı ayır.** Kodda [[if name == "Kılıç"]] yazarsan, oyunu İngilizceye çevirince çalışmaz. Kod hep [["sword"]] adına baksın, ekranda çevirisi görünsün.`,
      'func _ready():\n\tvar name = "orc"\n\tname.to_upper()\n\tprint(name)\n\tprint("%02d:%02d" % [125 / 60, 125 % 60])',
      'orc\n02:05',
    ],
    dongu: [
      `Döngü hataları genelde başta ya da sonda çıkar: bir tur eksik ya da bir tur fazla. Yazınca kontrol et. İlk turda [[i]] kaç, son turda kaç?

**Listeyi gezerken eleman silme.** Bir elemanı silince sonrakiler bir yer kayar ve biri atlanır. Aşağıdaki kod bu yüzden sondan başa gidiyor.

Sana sadece değer lazımsa [[for d in enemies]] yaz. Sırası da lazımsa [[for i in enemies.size()]] kullan.`,
      'func _ready():\n\tvar a = [1, 2, 2, 3]\n\tfor i in range(a.size() - 1, -1, -1):\n\t\tif a[i] == 2:\n\t\t\ta.remove_at(i)\n\tprint(a)',
      '[1, 3]',
    ],
    while: [
      `Tur sayısı belliyse [[for]], bir şey **olana kadar** sürecekse [[while]] kullan.

Oyunda [[while]] ile bekleme. [[while not door_open: pass]] yazarsan Godot o kareyi bitiremez ve oyun donar. Beklemek için ya [[_process]] içinde her karede sorarsın ya da ileride göreceğin [[await]] komutunu kullanırsın.

Rastgele deneyen döngülere **deneme sınırı** koy. "Boş yer bulana kadar dene" dersen, harita doluysa döngü hiç bitmez. Aşağıdaki kod en fazla 100 kez deniyor.`,
      'func _ready():\n\tvar attempts := 0\n\tvar found := false\n\twhile not found and attempts < 100:\n\t\tattempts += 1\n\t\tfound = attempts * attempts > 50\n\tprint(attempts, " ", found)',
      '8 true',
    ],
    match: [
      `Hangisini ne zaman kullanırsın?

- Bir aralık soruyorsan [[if]]: [[health < 30]].
- Belli değerlere göre farklı işler yapacaksan [[match]].
- Sadece farklı bir sayı lazımsa Dictionary: [[PRICE[kind]]].

[[_]] bölümünü hep yaz. Yarın yeni bir silah ekleyip burayı unutursan, [[_: push_warning("bilinmeyen silah")]] seni uyarır.

**Çapraz hız:** Sağ ile yukarıyı toplarsan [[(1, -1)]] çıkar. Bunun uzunluğu 1.41'dir, yani karakter çaprazda %41 daha hızlı gider. [[normalized()]] uzunluğu 1 yapar.`,
      'func _ready():\n\tvar direction = Vector2.RIGHT + Vector2.UP\n\tprint("%.2f" % direction.length())\n\tprint("%.2f" % direction.normalized().length())',
      '1.41\n1.00',
    ],
    dizi: [
      `[[var b = a]] yazınca yeni bir dizi oluşmaz. İkisi de aynı diziyi gösterir, [[b.append(3)]] deyince [[a]] da değişir. Ayrı bir dizi istiyorsan [[a.duplicate()]] kullan.

**Dizi boşsa ne olur?** [[list[0]]] yazdığın her yerde bunu sor. Son düşman ölünce liste boşalır ve o satır hata verir.

Sona eklemek hızlıdır. [[pop_front()]] ve [[insert(0, x)]] ise bütün elemanları kaydırır. On elemanda fark etmez, binlercesinde oyunu yavaşlatır.`,
      'func _ready():\n\tvar a = [1, 2]\n\tvar b = a\n\tvar c = a.duplicate()\n\tb.append(3)\n\tprint(a, " ", c)',
      '[1, 2, 3] [1, 2]',
    ],
    filtre: [
      `Bu fonksiyonları art arda yazabilirsin. Aşağıdaki ilk satır önce canlı olanları alıyor, sonra canlarını topluyor.

- [[reduce]] diziyi tek bir değere indirir, mesela toplamı bulur.
- [[any]] "en az biri böyle mi?" diye sorar.
- [[all]] "hepsi böyle mi?" diye sorar.

Lambda iki satırı geçiyorsa düz [[for]] yaz, okuması daha kolay olur.`,
      'func _ready():\n\tvar health = [30, 0, 12]\n\tprint(health.filter(func(c): return c > 0).reduce(func(t, c): return t + c, 0))\n\tprint(health.any(func(c): return c == 0), " ", health.all(func(c): return c == 0))',
      '42\ntrue false',
    ],
    sozluk: [
      `**Dizi mi, sözlük mü?** "Kaçıncı?" diye soruyorsan dizi, "hangisi?" diye soruyorsan sözlük kullan. Sözlük bir adı hemen bulur, dizi baştan sona arar.

Sözlük yazım hatasını yakalamaz. [[env["iksri"] = 1]] hata vermez, yeni bir kayıt açar. Alanları belli olan şeylerde (düşman, silah) bu yüzden **sınıf** kullanılır. Orada yanlış adı Godot hemen söyler.

Godot 4.4'ten beri [[Dictionary[String, int]]] de yazabilirsin. Yanlış türde bir şey koyarsan hata verir.`,
      'func _ready():\n\tvar env: Dictionary[String, int] = {"potion": 2}\n\tenv["arrow"] = 5\n\tfor k in env:\n\t\tprint(k, " x", env[k])',
      'potion x2\narrow x5',
    ],
    sayma: [
      `Oyunda "en çok hangisi?" diye soruyorsan iki adım var: önce say, sonra en büyüğünü bul. İkisini ayrı döngülerde yap, daha kolay okunur.

İki kelime aynı sayıda geçerse hangisi kazanır? [[>]] yazarsan ilk gelen, [[>=]] yazarsan son gelen.

Sayı yerine dizi koyarsan **gruplama** yapmış olursun. Aşağıdaki kod adları ilk harflerine göre ayırıyor.`,
      'func _ready():\n\tvar group = {}\n\tfor name in ["orc", "ogre", "slime"]:\n\t\tvar h = name[0]\n\t\tif not group.has(h):\n\t\t\tgroup[h] = []\n\t\tgroup[h].append(name)\n\tprint(group["o"], " ", group["s"])',
      '["orc", "ogre"] ["slime"]',
    ],
    vektor: [
      `**Yön ile hızı ayrı tut.** Yönün uzunluğu 1 olsun, hız da ayrı bir sayı. Hareketi [[direction * speed * delta]] diye yazarsın.

Yüzlerce düşman arasından en yakını arıyorsan [[distance_squared_to]] kullan. Aynı sırayı verir ve daha hızlı çalışır. Menzile bakarken onu [[reach * reach]] ile karşılaştır.

İki nokta aynıysa yön yoktur, [[direction_to]] [[(0, 0)]] verir. Düşman hedefin tam üstündeyse oyun çökmez ama itme de olmaz.`,
      'func _ready():\n\tvar a = Vector2(10, 10)\n\tprint(a.direction_to(a))\n\tprint(a.distance_squared_to(Vector2(13, 14)))\n\tprint(a.lerp(Vector2(20, 30), 0.5))',
      '(0.0, 0.0)\n25.0\n(15.0, 20.0)',
    ],
    sinif: [
      `Çantanın bir kuralı varsa onu kendi fonksiyonları korusun. Dışarıdan biri [[env.items["ok"] = -5]] yazarsa kural bozulur. İçeride kalacak değişkenin adını alt çizgiyle başlat: [[_items]]. Bu, "dışarıdan dokunma" demek.

**Canı dışarıdan değiştirme.** [[d.health -= 10]] yerine [[d.hit(10)]] yaz. Yarın zırh eklersen sadece [[hit]] fonksiyonunu değiştirirsin.

[[var b = a]] yeni bir düşman yapmaz, ikisi de aynı düşmanı gösterir. Aşağıda [[a]]'ya 6, [[b]]'ye 4 vurunca aynı düşman ölüyor.`,
      'class Enemy:\n\tvar _health := 10\n\tfunc hit(n: int) -> bool:\n\t\t_health = maxi(_health - n, 0)\n\t\treturn _health == 0\n\nfunc _ready():\n\tvar a = Enemy.new()\n\tvar b = a\n\ta.hit(6)\n\tprint(b.hit(4))',
      'true',
    ],
    kabarcik: [
      `Bir algoritmayı ezberlemek yerine şunu sor: her turun sonunda **kesin doğru** olan ne? Burada "sondaki i eleman yerinde". Buna döngü değişmezi denir.

Kendi oyununda [[sort()]] ve [[sort_custom()]] kullanırsın. [[sort_custom()]]'a verdiğin fonksiyon "a, b'den **önce** mi gelsin?" sorusuna cevap verir. İkisi eşitse false vermeli. [[<=]] yazarsan Godot "bad comparison function" hatası verebilir.

Önce skora, eşitse ada bakmak istersen ikisini aynı fonksiyona yaz:`,
      'func _ready():\n\tvar l = [["Can", 5], ["Ada", 9], ["Ayla", 5]]\n\tl.sort_custom(func(a, b): return a[0] < b[0] if a[1] == b[1] else a[1] > b[1])\n\tprint(l.map(func(x): return x[0]))',
      '["Ada", "Ayla", "Can"]',
    ],
    ikili: [
      `20 soruda bir milyon, 30 soruda bir milyar seçenekten tek cevaba inersin.

**Döngü bitmeyebilir, dikkat et.** [[left = mid]] yazarsan iki eleman kalınca [[mid]] hep [[left]] çıkar ve döngü sonsuza kadar döner. O yüzden hep [[mid + 1]] yaz.

[[right]] için ne aradığına bak. Belli bir elemanı arıyorsan [[mid - 1]] yaz. "Şarta uyan ilk sayı"yı arıyorsan [[mid]] yaz, çünkü ortadaki de cevap olabilir.

Bunu dizi olmadan da kullanabilirsin. "Bu hızla duvarı aşar mı?" sorusunun cevabı bir yere kadar hep hayır, sonra hep evettir. Aşağıdaki kod da böyle bir sınırı arıyor. Diziler için Godot'da hazır [[bsearch()]] var.`,
      'func _ready():\n\tvar low := 0\n\tvar high := 100\n\twhile low < high:\n\t\tvar mid := (low + high) / 2\n\t\tif mid * mid >= 2000:\n\t\t\thigh = mid\n\t\telse:\n\t\t\tlow = mid + 1\n\tprint(low)',
      '45',
    ],
    ozyineleme: [
      `Bütün çağrıları kafanda takip etmeye çalışma. Fonksiyonun küçük iş için doğru çalıştığını **kabul et**, sadece bir adımı yaz.

Recursion en çok iç içe duran şeylerde işe yarar: klasörler, diyalog seçenekleri, Godot'un scene tree'si. Düz bir liste için döngü yaz.

**Çok derine inme.** Her çağrı bellekte yer tutar. Binlerce kat inersen "stack overflow" hatası alırsın. O zaman işi bir döngü ve bir diziyle yap.`,
      'var tree = {"name": "kök", "c": [{"name": "a", "c": [{"name": "b", "c": []}]}, {"name": "d", "c": []}]}\n\nfunc count_items(n) -> int:\n\tvar t := 1\n\tfor c in n["c"]:\n\t\tt += count_items(c)\n\treturn t\n\nfunc _ready():\n\tprint(count_items(tree))',
      '4',
    ],
    komsu: [
      `Yer yazarken [[Vector2i(x, y)]], diziye bakarken [[grid[y][x]]]. Hataların çoğu bu ters sıradan çıkar. Kareyi hep tek bir [[take(h)]] fonksiyonuyla okursan yanlış yapacağın yer de bir tane olur.

**Kare bir haritayla deneme.** 5×5 haritada x ile y'yi karıştırsan bile kod çalışır. 5×3 ile dene, hata hemen çıkar.

Dünyadaki yerden kareyi bulmak için [[Vector2i((position / tile).floor())]] yaz. Kareden ortasını bulmak için [[(hücre + yarım) * tile]]. TileMapLayer'da bunlar hazır: [[local_to_map]] ve [[map_to_local]].`,
      'func _ready():\n\tvar position = Vector2(37, -5)\n\tprint(Vector2i((position / 16).floor()))\n\tprint((Vector2(2, 1) + Vector2(0.5, 0.5)) * 16)',
      '(2, -1)\n(40.0, 24.0)',
    ],
    flood: [
      `Diziyi baştan alırsan önce yakındakilere gidersin, bu BFS. Sondan alırsan bir yönde sonuna kadar gidersin, buna DFS denir. "Hangi kareler bağlı?" için ikisi de olur. "En yakını hangisi?" için BFS lazım.

**Kareyi sıraya eklerken işaretle.** Alırken işaretlersen aynı kare sıraya birçok kez girer. Sonuç yine doğru çıkar ama kod yavaşlar.

Bunu ulaşılamayan odaları bulmak ya da bir sesin nereye kadar yayıldığını hesaplamak için de kullanabilirsin.`,
      'func _ready():\n\tvar k = [0]\n\tvar seen = {0: true}\n\tvar order = []\n\twhile not k.is_empty():\n\t\tvar n = k.pop_front()\n\t\torder.append(n)\n\t\tfor c in [n * 2 + 1, n * 2 + 2]:\n\t\t\tif c < 7 and not seen.has(c):\n\t\t\t\tseen[c] = true\n\t\t\t\tk.append(c)\n\tprint(order)',
      '[0, 1, 2, 3, 4, 5, 6]',
    ],
    bfs: [
      `BFS önce 1 adım uzaktakilere, sonra 2 adım uzaktakilere bakar. Daha kısa bir yol olsaydı hedefe daha önce varırdı.

**100 düşman aynı oyuncuyu arıyorsa** 100 kez arama. Oyuncudan bir kez yayıl ve her kareye oyuncuya kaç adım olduğunu yaz. Her düşman, yanındaki en küçük sayıya yürüsün. Buna akış alanı (flow field) denir.

Çapraz yürümek de varsa adımların uzunluğu farklı olur. O zaman sonraki derstekini kullan.`,
      'func _ready():\n\tvar came_from = {"d": "c", "c": "b", "b": "a", "a": null}\n\tvar path = []\n\tvar h = "d"\n\twhile h != null:\n\t\tpath.append(h)\n\t\th = came_from[h]\n\tpath.reverse()\n\tprint(" > ".join(path))',
      'a > b > c > d',
    ],
    astar: [
      `**Tahmin gerçek maliyetten büyük olmasın.** Büyük olursa A* hızlanır ama en ucuz yolu kaçırabilir. Dört yöne gidiliyorsa [[abs(dx) + abs(dy)]] güvenlidir. En ucuz kare 1'den azsa tahmini de o kadar küçült.

Godot'da bunlar hazır var: grid için [[AStarGrid2D]], serbest alan için [[NavigationAgent2D]]. Ama bir kez kendin yazınca, düşman garip bir yoldan gittiğinde nereye bakacağını bilirsin.

Yolu her karede yeniden hesaplama. Yarım saniyede bir ya da hedef yer değiştirince yeter.`,
      'func estimate(a: Vector2i, b: Vector2i) -> int:\n\treturn absi(a.x - b.x) + absi(a.y - b.y)\n\nfunc _ready():\n\tvar cost = {"grass": 1, "çamur": 5}\n\tprint(["grass", "grass", "grass"].reduce(func(t, k): return t + cost[k], 0), " < ", cost["çamur"])\n\tprint(estimate(Vector2i(1, 1), Vector2i(4, 3)))',
      '3 < 5\n5',
    ],
    yuru: [
      `[[move_toward]] her seferinde aynı adımı atar ve hedefe tam varır. [[lerp]] ise kalan yolun bir kısmını alır, hedefe hiç tam varmaz. İvme için [[move_toward]] kullan.

**[[delta]] ile ne zaman çarparsın?** Bir şey saniyede şu kadar değişiyorsa çarp. İvme hızı değiştirir, o yüzden çarpılır. [[velocity]] ise çarpılmaz, çünkü [[move_and_slide()]] bunu kendisi yapar. İkinci kez çarparsan karakter neredeyse yerinden kıpırdamaz.

Sayıları seçerken önce tam hızı belirle. Sonra kaç saniyede oraya çıkacağına karar ver. İvme = hız / süre.`,
      'func _ready():\n\tvar speed := 0.0\n\tvar frame := 0\n\twhile speed < 200.0:\n\t\tspeed = move_toward(speed, 200.0, 1000.0 * 0.05)\n\t\tframe += 1\n\tprint(frame, " adım, ", speed)',
      '4 adım, 200.0',
    ],
    zipla: [
      `Zıplamayı istediğin yüksekliğe göre hesaplayabilirsin. Mesela "3 tile yükselsin, tepeye 0.4 saniyede çıksın" de. Yerçekimi [[2 * height / duration²]], ilk hız da [[gravity * duration]] olur. Aşağıdaki kod bunu yapıyor.

Tepeden sonra yerçekimini 1.5 ile çarpmayı da dene. Karakter daha çabuk iner, zıplama daha ağır gelir.

**Neden bool yerine sayaç?** Bool sadece "oldu mu?" sorusuna cevap verir. Burada "az önce oldu mu?" diye soruyorsun. Azalan bir sayaç, üstünden ne kadar geçtiğini de bilir.`,
      'func _ready():\n\tvar height := 48.0\n\tvar duration := 0.4\n\tvar g := 2.0 * height / (duration * duration)\n\tprint(roundi(g), " ", roundi(g * duration))',
      '600 240',
    ],
    dash: [
      `Bu derste üç sayı kullanıyorsun: süre, bekleme ve hak. Büyü, kaçınma ya da ağır saldırı yazarken de aynı üçü işine yarar.

Dash'i güçlü göstermek için etrafına efekt ekle: başında kısa bir donma, arkada iz, kamerada küçük bir itme. Hız aynı kalsa da oyuncu onu daha güçlü hisseder.

**Bitişi unutma.** Dash bitince hızı normal koşu hızına indir. Yoksa karakter buzda kayar gibi gitmeye devam eder.`,
      'var remaining := 0.0\n\nfunc use() -> bool:\n\tif remaining > 0.0:\n\t\treturn false\n\tremaining = 1.0\n\treturn true\n\nfunc _ready():\n\tprint(use(), " ", use())\n\tremaining -= 1.0\n\tprint(use())',
      'true false\ntrue',
    ],
    duvar: [
      `Oyuncu duvardan zıplarken çoğu zaman hâlâ duvara doğru basar. Kontrol kilidi olmazsa karakter hemen geri döner, zıplama hiç olmamış gibi görünür.

**Duvarda coyote time:** Bazı oyuncular önce ters yöne, sonra zıplamaya basar. O sırada duvardan ayrılmış olurlar. Yerdeki coyote time'ın aynısını duvara da eklersen zıplama yine çalışır.

Sağ ve sol duvar için ayrı kod yazma. [[get_wall_normal()]] ikisinde de doğru yönü verir.`,
      'func _ready():\n\tvar normal = Vector2.LEFT\n\tvar speed = Vector2(normal.x * 200.0, -300.0)\n\tprint(speed, " ", signf(speed.x))',
      '(-200.0, -300.0) -1.0',
    ],
    hasar: [
      `Dikenin üstünde duran oyuncu saniyede 60 kez dikene değer. I-frame bu yüzden lazım.

**Hasarı nasıl hesaplarsın?** İki yaygın yol var:

- Çıkarma: [[power - armor]]. Anlaması kolay ama zırh büyüyünce hasar 0 olur. En az 1 koy.
- Oran: [[power * 100.0 / (100 + armor)]]. Büyük sayılarda daha dengeli. Tam sayıya çevirince yine 0 çıkabilir, buna da en az 1 koy.

Can sadece [[take_damage()]] içinde azalsın. I-frame, zırh, ses ve ölüm hep oradan geçer. Canı başka yerde de azaltırsan bir gün birini unutursun.`,
      'func damage(power: int, armor: int) -> int:\n\treturn maxi(int(power * 100.0 / (100 + armor)), 1)\n\nfunc _ready():\n\tprint(damage(30, 0), " ", damage(30, 50), " ", damage(30, 5000))',
      '30 20 1',
    ],
    ates: [
      `**Hızlı mermi duvardan geçebilir.** Mermi bir karede 40 piksel giderse 16 piksellik duvarın üstünden atlar. Sadece vardığı yere değil, **geçtiği yola** da bak. Godot'da bunu [[RayCast2D]] ya da [[intersect_ray]] yapar.

Saniyede yüzlerce mermi açıp kapatıyorsan bitenleri saklayıp yeniden kullanabilirsin. Buna object pool denir. Birkaç düzine mermi için gerek yok.

Merminin kimden çıktığını da bil. Yoksa düşman kendi mermisiyle ölür. Godot'da bunu collision layer ile ayırırsın.`,
      'func _ready():\n\tvar x := 0.0\n\tvar wall := 100.0\n\tvar new_value := x + 160.0\n\tprint(new_value == wall, " ", x <= wall and new_value >= wall)',
      'false true',
    ],
    kamera: [
      `**Ekran titriyorsa sıraya bak.** Önce karakter hareket etmeli, sonra kamera. Ters yaparsan kamera hep bir kare geriden gelir.

[[lerp(a, b, 0.1)]] yerine hep [[1.0 - exp(-speed * delta)]] kullan. Aşağıdaki kod 30 ve 120 karede aynı sonuca varıyor.

Ayarlara sarsıntıyı kapatma seçeneği koy. Bazı oyuncuların midesi bulanır.`,
      'func smooth(a: float, b: float, speed: float, duration: float, fps: int) -> float:\n\tfor i in int(duration * fps):\n\t\ta = lerpf(a, b, 1.0 - exp(-speed / fps))\n\treturn a\n\nfunc _ready():\n\tprint("%.2f %.2f" % [smooth(0, 100, 5, 1.0, 30), smooth(0, 100, 5, 1.0, 120)])',
      '99.33 99.33',
    ],
    dusman: [
      `Oyuncu, düşmanın ne yapacağını anlayabilmeli. Saldırıdan önce bir **hazırlık** durumu koy. Mesela gözleri parlasın ya da biraz geri çekilsin.

**Düşman neden titrer?** Görüş 100 ise ve oyuncu tam 100'de duruyorsa düşman bir kovalar, bir bırakır. Kovalamaya 100'de başlasın, 140'ta bıraksın. Aşağıdaki kod bunu yapıyor. Buna histerezis denir.

Durumu hep tek bir [[change_state(new_state)]] fonksiyonundan değiştir. İçine bir [[print]] koyarsan düşmanın ne yaptığını adım adım görürsün.`,
      'var chase := false\n\nfunc update(distance: float) -> bool:\n\tif chase:\n\t\tchase = distance < 140.0\n\telse:\n\t\tchase = distance < 100.0\n\treturn chase\n\nfunc _ready():\n\tprint([120.0, 99.0, 120.0, 141.0, 120.0].map(update))',
      '[false, true, true, false, false]',
    ],
    toplama: [
      `Kombo sürerken para sesini her seferinde biraz incelt. Tek satır yeter: [[pitch_scale = 1.0 + combo * 0.05]]. Oyuncu komboyu ekrana bakmadan da anlar.

Para, skor yazısını ya da ses sistemini bilmek zorunda değil. Sadece "alındım" der. Yarın başarımları eklerken para kodunu açman gerekmez.

**Ekrandaki sayıyla gerçek puanı ayır.** Gerçek puan hemen artsın, ekrandaki sayı ona yavaş yavaş yaklaşsın. Aşağıdaki kod bunu yapıyor. Oyunun kuralları hep gerçek puana baksın.`,
      'func _ready():\n\tvar score := 100\n\tvar shown := 0.0\n\tvar g = []\n\tfor i in 4:\n\t\tshown = move_toward(shown, score, 30)\n\t\tg.append(int(shown))\n\tprint(g)',
      '[30, 60, 90, 100]',
    ],
    zindan: [
      `Rastgele haritalar bir **tohum** (seed) sayısından çıkar. Aynı tohum hep aynı haritayı verir. Tohumu ekrana yazarsan, oyuncu hata bildirince aynı haritayı yeniden açabilirsin.

**Harita ile savaşın rastgeleliğini ayır.** Harita için [[RandomNumberGenerator.new()]] ile ayrı bir üreteç aç. Yoksa oyuncu bir kez fazla vurunca sonraki kat değişir.

Haritayı oyuncuya vermeden önce kontrol et. Bütün odalara ulaşılıyor mu? Flood fill bunu söyler. Çıkış girişten yeterince uzak mı? Bunu da BFS söyler. Olmadıysa haritayı at, yenisini üret.`,
      'func create(t: int) -> Array:\n\tvar r = RandomNumberGenerator.new()\n\tr.seed = t\n\treturn range(5).map(func(_i): return r.randi_range(0, 9))\n\nfunc _ready():\n\tprint(create(7) == create(7), " ", create(7) == create(8))',
      'true false',
    ],
  };
  root.DERIN = D;
  for (const id in D) {
    const L = root.LESSONS.find(l => l.id === id);
    if (!L) throw new Error('derin: ' + id);
    L.konu +=
      '<div class="derin"><h3>Derine in</h3>' +
      root.DERSMD(D[id][0] + '\n\n~~~\n' + D[id][1] + '\n~~~\n\n**Çıktı:**\n\n~~~\n' + D[id][2] + '\n~~~') +
      '</div>';
  }
})(typeof window !== 'undefined' ? window : globalThis);
