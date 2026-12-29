/* rewrites_character.js — yeni dille yazılmış ders metinleri, biçimi rewrites.js başında. */
(function (root) {
  'use strict';
  const YENIDEN = root.YENIDEN;

  YENIDEN('vektor', {
    b: {
      s: "Bomba 0 noktasında patladı. 10'da duran karakter 15'e savrulacaktı ama 5'e geldi, yani bombaya yaklaştı. Hata nerede?",
      o: [
        'Yön karakterden bombaya doğru alınmış',
        '5 sayısı itmek için çok küçük',
        'Toplamak yerine çarpmak gerekiyordu',
      ],
      n: [
        'Karakter tam 5 piksel gitti, sorun mesafede değil. Sayıyı büyütürsen bombaya daha da yaklaşır.',
        'Yön zaten 5 ile çarpılıyor. Bulunan yolu konuma eklemek için toplama doğru işlem.',
      ],
      a: "[[a.direction_to(b)]] a'dan b'ye giden yönü verir. Kodda yön karakterden bombaya doğru alınmış, karakter de oraya gitmiş. Yönün uzunluğu 1'dir, bu yüzden 5 ile çarpınca 5 piksel gidersin.",
    },
    k: `[[Vector2]], x ve y adında iki sayıyı bir arada tutan bir değerdir. Onunla hem bir yeri hem de bir yönü gösterebilirsin.

Oyunda en çok iki şey sorarsın: düşman ne kadar uzakta ve hangi yönde? Bomba patladığında da önce karakterin menzilde olup olmadığına, sonra hangi yöne savrulacağına bakarsın. İki sorunun da hazır bir fonksiyonu var:

~~~
var a = Vector2(0, 0)
var b = Vector2(3, 4)
a.distance_to(b)        # 5.0
a.direction_to(b)       # (0.6, 0.8)
(b - a).length()        # 5.0
b.normalized()          # (0.6, 0.8)
a + Vector2(2, 0) * 3   # (6.0, 0.0)
~~~

- [[distance_to]] iki nokta arasındaki uzaklığı verir.
- [[direction_to]] bir noktadan öbürüne giden yönü verir. Bu yönün uzunluğu 1'dir.
- [[length]] bir vektörün uzunluğunu verir.
- [[normalized]] yönü korur ve uzunluğu 1 yapar.

### Yönü yola çevirmek

Uzunluğu 1 olan bir yönü bir sayıyla çarparsan o yönde o kadar gidersin. Örnekteki son satır sağa doğru 2 piksellik bir adımı üç kez atıyor. Sonucu konuma ekleyince yeni konumu bulursun.

### Sık yapılan hata

[[a.direction_to(b)]] yazınca yön a'dan başlar ve b'ye bakar. Sırayı ters çevirirsen yön de tersine döner. Bir şeyi bombadan uzağa itmek istiyorsan yönün bombadan başlaması gerekir.`,
    d: `**Yön ile hızı ayrı tut.** Yönün uzunluğu 1 olsun, hız da ayrı bir sayı olarak dursun. Bir karede gidilen yolu [[direction * speed * delta]] ile bulursun. Hızı değiştirmek istediğinde yöne dokunman gerekmez.

**Çok düşman varsa.** Yüzlerce düşman arasından en yakını ararken [[distance_squared_to]] kullanabilirsin. Uzaklığın karesini verir, karekök almadığı için daha hızlıdır ve en yakın düşman yine aynı çıkar. Menzile bakarken sonucu [[reach * reach]] ile karşılaştır: menzil 5 ise sınır 25 olur.

**İki nokta aynıysa** aralarında bir yön yoktur, [[direction_to]] de [[(0, 0)]] verir. Karakter bombanın tam üstündeyse oyun çökmez ama itme de olmaz. O durumda ne olacağına sen karar verirsin, mesela karakteri yukarı fırlatabilirsin.

Aşağıdaki kodda ilk satır bu durumu gösteriyor. İkinci satırda yatay fark 3, dikey fark 4 olduğu için kareleri toplamı 25. Son satırdaki [[lerp]] iki nokta arasındaki yolun yarısını buluyor.`,
    c: [
      [
        "Uzunluk, 9 + 16'nın karekökü, yani 5. `a.x` ise vektörün ilk sayısı olan 3, iki katı 6 eder.",
        ["Uzunluk 3 ile 4'ün toplamı değil. Karelerini topla, sonra karekökünü al.", "`a.x` 3'tür. 4 olan sayı `a.y`."],
      ],
      [
        '`Vector2.RIGHT` (1, 0) demek. 5 ile çarpınca (5, 0) olur, bu yüzden sadece x değişir.',
        [
          '`RIGHT` vektörünün y değeri 0. 5 ile çarpınca yine 0 kalır.',
          '5 ile çarpılan şey konum değil, yön. Konuma sonuç ekleniyor.',
          '5 yanlış sayıya eklenmiş. Sağa gidince x artar, y ise dikey konumdur.',
        ],
      ],
      [
        '`normalized()` yönü korur, uzunluğu 1 yapar. Sıfır vektörün yönü olmadığı için o sıfır kalır. Hiçbir tuşa basmayınca karakterin yerinde durması da bundan.',
        [
          'Yön korunduğu için eksi işareti kaybolmaz.',
          "8 vektörün eski uzunluğu. `normalized()` onu 1'e indirir.",
          'Sıfır vektörün bir yönü yok. `normalized()` ona yeni bir yön uydurmaz.',
        ],
      ],
    ],
    h: [
      [
        'Oyuncu sağda. Çıkarmanın sonucunda x artı mı çıkıyor, eksi mi?',
        'Hedefe giden yön "hedef eksi ben" ile bulunur. Ters yazılınca düşman oyuncudan kaçıyordu.',
        'false',
      ],
      [
        '(1, 1) vektörünün uzunluğu kaç? Sadece sağa giderken kaç olurdu?',
        '(1, 1) vektörünün uzunluğu yaklaşık 1,41. Bu yüzden karakter çaprazda 141 hızla koşuyordu. Önce yönün uzunluğunu 1 yap, sonra hızla çarp.',
        '141',
      ],
      [
        'Fonksiyon iki nokta alıyor. Hesapta ikisi de kullanılıyor mu?',
        '`length()` burada hedefin (0, 0) noktasına uzaklığını veriyordu. İki nokta arasındaki uzaklık için `distance_to` kullanılır.',
        '50.0',
      ],
    ],
    g: [
      [
        'Düşman her adımda hedefine biraz yaklaşıyor. `go`, `my_pos` noktasından `target` yönüne `step` kadar ilerleyince varılan yeri döndürsün.',
        'Önce uzunluğu 1 olan yönü bul. Onu `step` ile çarpınca gidilecek yol çıkar, bu yol nereye eklenmeli?',
      ],
      [
        'İki kişilik oyunda kamera iki oyuncunun tam ortasına baksın. `mid(a, b)` o noktayı döndürsün.',
        'İki sayının ortalamasını nasıl alırdın? Vektörler de toplanır ve bir sayıya bölünür.',
      ],
      [
        'Taret oyuncuya ateş ediyor. `bullet_speed`, namludan (`muzzle`) hedefe doğru giden ve uzunluğu `speed` olan vektörü döndürsün.',
        'Şu an mermi, hedef uzaksa hızlı, yakınsa yavaş gidiyor. Hızın uzaklığa bağlı kalmaması için yönün uzunluğu kaç olmalı?',
      ],
    ],
  });

  YENIDEN('dash', {
    b: {
      s: 'Dash, öne doğru kısa ve hızlı bir atılma. Koşarken çalışıyor ama dururken basınca karakter kıpırdamıyor. Neden?',
      o: [
        'Yön tuşu bırakılınca [[direction]] 0 oluyor',
        '600 hız duran karaktere yetmiyor',
        'Yerçekimi duran karakteri yere çiviliyor',
      ],
      n: [
        '600, yürüme hızından çok daha fazla. Ama önce neyle çarpıldığına bak.',
        'Yerçekimi sadece dikey hızı değiştirir. Bu satır yatay hızı ayarlıyor.',
      ],
      a: 'Tuşu bırakınca yön 0 olur, 0 çarpı 600 de 0 eder. Oysa karakter hâlâ bir tarafa bakıyor. En son nereye baktığını bir değişkende tutarsan dururken de dash atabilir.',
    },
    k: `Dash, karaktere kısa süreliğine çok yüksek hız veren bir harekettir. Mesela dikenli bir çukuru dash ile geçersin.

Bu derste yazacağın dash şöyle çalışacak:

- Karakterin baktığı yöne gider. Son yönü [[facing]] tutar, bu yüzden dururken de çalışır.
- Hızı ve süresi hep aynıdır. Saniyede 600 pikselle 0,15 saniye gidince yaklaşık 90 piksel eder.
- Sürerken karakter düşmez ve yön tuşlarını dinlemez.
- Bir dash başladıktan 0,4 saniye sonra yenisi gelebilir. Havada ise sadece bir kez yapılır.

### Kısa süren bir durum yazmak

Karakter bir süre boyunca farklı davranacaksa kalan süreyi bir sayaçta tutarsın. Aşağıdaki örnekte karakter sersemlemiş ve sayaç bitene kadar yerinde duruyor:

~~~
if stun_left > 0:
    stun_left -= delta
    velocity = Vector2.ZERO
    move_and_slide()
    return   # gerisini atla
~~~

Önce bu karede geçen süre sayaçtan düşülür. Sonra hız ayarlanır ve karakter hareket ettirilir. [[return]] fonksiyondan çıktığı için aşağıdaki yürüme, yerçekimi ve zıplama satırları o karede çalışmaz. Dash için de aynı düzeni kurabilirsin, değişen şey karakterin hızı olur.

### Sık yapılan hata

[[return]] satırının altında kalan kod, bu durum sürerken hiç çalışmaz. Bekleme süresini azaltan satır da orada kalırsa sayaç dash boyunca durur.

### Dene

Bütün adımlar bitince yere inmeden iki kez dash atmaya çalış. Sonra yerde art arda bas. İlkini havadaki hak, ikincisini bekleme süresi engellemeli.`,
    d: `Bu derste süre, bekleme ve hak için üç ayrı değişken kullanıyorsun. Büyü, kaçınma ya da ağır saldırı yazarken de aynı üçü işine yarar. Bir yeteneğin ne kadar sürdüğü ile ne zaman yeniden kullanılabileceği ayrı kararlardır, bu yüzden sayaçları da ayrı durur.

**Dash'i güçlü göstermek:** Başına çok kısa bir donma, arkasına bir iz, kameraya da küçük bir itme ekleyebilirsin. Hız aynı kalsa bile hareket daha güçlü görünür.

**Dash bitince hız ne olacak?** Bu dersteki yürüme satırı her karede yatay hızı yeniden yazıyor, bu yüzden karakter hemen normal hızına döner. İvmeyle yürüyen bir karakterde ise 600'lük hız bir süre kalır ve karakter buzda gibi kayar. Orada dash biterken hızı koşu hızına indirmen gerekir.

Aşağıdaki [[use()]] ilk çağrıda bekleme süresini başlatıyor. Hemen yapılan ikinci çağrı [[false]] döndürüyor, süre dolunca aynı fonksiyon yeniden çalışıyor.`,
    c: [
      [
        'Süre her karede 0,125 azalır. İki karede 0 olur ve döngü durur.',
        ['İki kareden sonra süre tam 0. `> 0` şartı artık tutmaz.', 'İlk kareden sonra hâlâ 0,125 saniye var.'],
      ],
      [
        'İlk iki kare dash sürer, 60 + 60. Süre bitince iki kare normal koşulur, 20 + 20. Toplamı 160.',
        [
          'Dört karenin hepsini dash saymışsın. Süre ikinci karede bitiyor.',
          'Üç kareyi dash saymışsın. Üçüncü karede `remaining` artık 0.',
          'Dört karenin hepsini normal koşu saymışsın. İlk ikisinde 60 gidiliyor.',
        ],
      ],
      [
        'Tuş bırakılınca `direction` 0 olur ama `facing` değişmez, son yönü tutmaya devam eder. Dururken dash atınca bu yöne gidersin.',
        [
          '0 olan `direction`. `if` bu değerin `facing` içine yazılmasını engelliyor.',
          '1 baştaki yöndü. Ortadaki -1 onu değiştirdi.',
        ],
      ],
    ],
    h: [
      [
        'Bekleme süresi 0,4 iken şart tutmamalı. 0,4 yerine 0 olsaydı ne olurdu?',
        'Dash sadece bekleme bitince başlamalı. `>=` yazınca tam tersi oluyordu, karakter beklerken dash atıyordu.',
        'true',
      ],
      [
        'Şu an hiçbir tuşa basılmıyor. İki değişkenden hangisi hâlâ bir yön tutuyor?',
        'Tuşa basılmayınca `direction` 0 olur, dash de olduğun yerde kalır. Son bakılan yönü `facing` tutuyor.',
        '(0.0, 0.0)',
      ],
      [
        '`step(false)` karakterin havada olduğunu söylüyor. Bu durumda hak geri gelmeli mi?',
        'Hak havadayken yenilenirse oyuncu yere hiç inmeden dash ata ata uçar. Hakkı yere basınca geri ver.',
        'true',
      ],
    ],
    g: [
      [
        'Önünde dikenli bir boşluk var, dash yeter mi? `dash_distance` hızla süreyi çarpıp gidilen yolu versin. `can_pass` bu yol boşluk (`gap`) kadar ya da daha uzunsa `true` döndürsün.',
        'Yolu bir kez hesapladın, `can_pass` içinde o fonksiyonu çağırabilirsin. Yol boşlukla tam aynıysa da geçilir.',
      ],
      [
        '`can_start_dash` üç şart birden tutuyorsa `true` versin: bekleme bitmiş (0 ya da altı), dash hakkın var ve en az 20 enerjin var.',
        'Şu an sadece hakka bakılıyor. Şartlardan biri bile tutmazsa sonuç `false` olmalı. Tam 20 enerji yeter.',
      ],
      [
        "Dash bitince karakter buzda kayar gibi uçmasın. `dash_end` hızı en fazla 200'e indirsin, sola giderken de -200'e. Daha yavaşsa dokunma.",
        "Üç durum var: sağa fazla hızlı, sola fazla hızlı ve zaten yavaş. Sola giderken fazla hızlı olan sayı -200'den küçüktür.",
      ],
    ],
  });

  YENIDEN('duvar', {
    b: {
      s: 'Karakter sağdaki duvara yaslı. Sağa basarken zıpladın, kod onu sola fırlattı. Ama karakter hemen duvara geri yapıştı. Neden?',
      o: [
        'Yürüme satırı hızı hemen sağa çeviriyor',
        'Fırlatma gücü duvardan koparmaya yetmiyor',
        'Duvar yakındaki karakteri kendine çekiyor',
      ],
      n: [
        'Güç ne kadar büyük olursa olsun, bir sonraki karede hızın üstüne yeni bir sayı yazılıyor.',
        'Duvarın çekme gücü yok. Karakteri oraya götüren şey kendi hızı.',
      ],
      a: 'Fırlatma sadece bir kez çalışır, yürüme satırı ise her karede. Bir kare sonra sağ tuşu gördü ve hızı yine sağa çevirdi. Bu derste yürüme satırını kısa bir süre durduracaksın.',
    },
    k: `Duvar zıplaması, karakterin duvara basıp kendini öbür yana fırlatmasıdır. Böylece iki duvar arasında zıplaya zıplaya yukarı çıkabilirsin.

Bu hareketin iki parçası var:

- **Duvar kayması:** Karakter duvara yaslanınca yavaş düşer. Oyuncunun nereye zıplayacağını düşünecek zamanı olur.
- **Duvar zıplaması:** Zıplayınca karakter hem yukarı hem duvardan uzağa gider.

### Duvar hangi tarafta?

Bunu Godot'ya sorabilirsin:

~~~
if is_on_wall_only():
    print(get_wall_normal().x)
    # duvar sağdaysa -1, soldaysa 1
~~~

[[is_on_wall_only()]] karakter duvardaysa ama yerde değilse [[true]] verir. Köşede dururken hem yere hem duvara değersin. O sırada sonuç [[false]] olur ve normal zıplama çalışır.

[[get_wall_normal()]] duvardan dışarı bakan yönü verir, buna duvarın normali denir. Sağdaki duvar için [[(-1, 0)]], soldaki için [[(1, 0)]]. Bu yön zaten duvardan uzağı gösterdiği için itme gücüyle çarpman yeterli, başına eksi koymazsın.

### Kontrol kilidi

Oyuncu zıplarken çoğu zaman hâlâ duvara doğru basar. Yürüme kodu her karede çalıştığı için yatay hızı yeniden yazar ve karakter duvara döner. Bunu önlemek için zıpladıktan sonra 0,18 saniye yön tuşları yatay hızı değiştirmez. Buna kontrol kilidi denir ve dash'teki gibi bir sayaçla yazılır.

### Dene

Duvara doğru basılı tutarak zıpla. Kilidi önce 0,05 sonra 0,5 yap. Çok kısa olunca karakter duvara hemen dönüyor, çok uzun olunca tuşlara geç cevap veriyor.`,
    d: `**Duvarda coyote time:** Bazı oyuncular önce ters yöne, sonra zıplamaya basar. Zıplamaya bastıklarında duvardan çoktan ayrılmış olurlar. Zıplama dersindeki coyote time'ın aynısını duvara da eklersen bu zıplama da çalışır.

**İki duvar için tek kod yeter.** [[get_wall_normal()]] iki tarafta da doğru yönü verdiği için sağ ve sol duvarı ayrı ayrı yazman gerekmez.

Aşağıdaki örnekte duvar sağda, normali de [[Vector2.LEFT]]. Onun x değeri -1 olduğu için yatay hız -200 çıkıyor, yani karakter sola gidiyor. Sol duvarı denemek için [[Vector2.RIGHT]] yaz. Yatay hızın işareti değişir, yukarı hız -300 olarak kalır.`,
    c: [
      [
        "`min` iki sayıdan küçüğünü verir. Hızlı düşen karakter 90'a iner, 50 ile düşen aynı kalır.",
        [
          '400 büyük olan sayı. `min` küçüğünü seçer.',
          "50 zaten 90'dan küçük. Sınır yavaş düşen karakteri hızlandırmaz.",
        ],
      ],
      [
        'Normal, duvardan dışarı bakar. Sola bakıyorsa duvar sağındadır ve sola fırlarsın.',
        [
          'Yön doğru ama duvarın yeri ters. Normal sola bakıyorsa duvar öbür taraftadır.',
          '`Vector2.LEFT` vektörünün x değeri -1. 300 ile çarpınca eksi çıkar.',
        ],
      ],
      [
        'Kilit iki kare sürer, o sırada hız değişmez. Üçüncü karede kilit biter ve tuş hızı 200 yapar.',
        [
          'İkinci karede kilitte hâlâ 0,25 saniye var.',
          'Kilit baştan dolu. Tuş ilk karede hızı değiştiremez.',
          'Kilit iki karede bitiyor. Üçüncü karede `else` kısmı çalışır.',
        ],
      ],
    ],
    h: [
      [
        '`normal_x` 1 ise duvar solda. Karakter hangi yöne gitmeli?',
        'Duvarın normali zaten duvardan dışarı bakıyor. Eksi koyunca oyuncu duvara doğru itiliyordu.',
        'false',
      ],
      [
        'İlk denemede karakter köşede, hem yerde hem duvarda. Şart bu ikisinden hangisine bakıyor?',
        "Köşede dururken hem yere hem duvara değersin ve normal zıplamak istersin. Godot'daki `is_on_wall_only()` da bunu kontrol eder.",
        'duvardan\nduvardan',
      ],
      [
        'Kilitte 0,2 saniye var. Bu durumda `if` mi çalışıyor, `else` mi?',
        'Kilit sürerken tuşlar hızı değiştirmemeli. Şart ters olduğu için oyuncu duvara basmaya devam ettiği an geri yapışıyordu.',
        '-200',
      ],
    ],
    g: [
      [
        'Karakter duvarda yavaşça kaysın. `slide_speed`, karakter duvardayken ve düşerken (`vy > 0`) hızı en fazla `limit` yapsın. Diğer durumlarda `vy` olduğu gibi dönsün.',
        'İki şart birden gerekiyor. Yükselirken `vy` eksidir, ona dokunma. Sınır için iki sayıdan küçüğünü seçebilirsin.',
      ],
      [
        'Duvarda asılı kalmak yorucu. `new_power`, tutunurken gücü `delta` kadar azaltsın (en az 0), bırakınca `delta` kadar artırsın (en çok 2).',
        'Azalırken alt sınır, artarken üst sınır var. `max` ve `min` fonksiyonlarından hangisi hangi duruma uyuyor?',
      ],
      [
        'Duvardan iki tür zıplama olsun. Oyuncu duvardan uzağa basıyorsa (`far_away`) itme 300, basmıyorsa 120. Yukarı hız hep -500. `wall_speed` hızı `Vector2` olarak döndürsün.',
        "120'lik zıplama hazır. İtme gücünü önce `far_away` değerine göre seç, sonra aynı hesapta kullan.",
      ],
    ],
  });

  YENIDEN('toplama', {
    b: {
      s: '1,5 saniye içinde alınan ikinci para kombo sayılıyor. Bir para aldın, çay koymaya gittin, dönüp bir para daha aldın. Oyun yine "kombo!" dedi. Kodda ne eksik?',
      o: [
        'Süreyi azaltan bir satır',
        'Daha kısa bir süre, 1,5 saniye çok uzun',
        '[[combo]] değerini ikinci parada 0 yapan bir satır',
      ],
      n: [
        'Süreyi 0,5 yapsan da çaydan döndüğünde yine 0,5 olurdu. Bu sayıyı değiştiren bir şey yok.',
        'O zaman hızlı topladığın paralar da kombo yapmazdı. Kombo sadece süre dolunca sıfırlanmalı.',
      ],
      a: "[[combo_time_left]] senin için bir süre ama bilgisayar için 1.5 yazan bir sayı. Kimse azaltmazsa hep 1.5 kalır. Dash'teki sayaç gibi bunu da her karede azaltman gerekiyor.",
    },
    k: `Kombo, art arda yapılan işlere fazladan puan vermektir. Bu derste ilk para 10, hemen ardından gelen 20, sonraki 30 puan verecek. Böylece oyuncunun paraları hızlı toplamak için bir sebebi olur.

Karakter paraya değince sahne senin [[coin_collected()]] fonksiyonunu çağırır. Orada önce bir önceki komboya süre kalıp kalmadığına bakarsın:

~~~
if combo_time_left > 0:    # süre dolmamış
    combo += 1
else:
    combo = 1
score += 10 * combo
~~~

Süre dolmadan yeni para gelirse [[combo]] 1 artar. Süre dolduysa bu para yeni bir kombonun ilki olur. Sonra 10 puan kombo ile çarpılıp [[score]] değerine eklenir.

Bu kod işin yarısı. [[combo_time_left]] burada sadece okunuyor. Her yeni parada baştan dolması ve oyun ilerledikçe azalması gerekiyor.

### Puanın değiştiğini haber vermek

Puan değişince ekrandaki yazı yenilenmeli, belki bir ses de çalmalı. Bunu önceki derste gördüğün signal ile yaparsın. Karakter puanın değiştiğini haber verir, haberin yanında yeni puanı da gönderir. Yazı ve ses bu habere bağlanır. Yeni bir ses eklemek istediğinde karakterin koduna dokunmazsın.

### Dene

İki parayı hemen art arda al, sonra 1,5 saniyeden uzun bekleyip bir tane daha al. İlk ikisi 10 ve 20 puan, beklediğin para yine 10 puan vermeli.`,
    d: `**Komboyu duyurmak:** Kombo sürerken para sesini her seferinde biraz inceltebilirsin. Tek satır yeter: [[pitch_scale = 1.0 + combo * 0.05]]. Oyuncu komboyu ekrana bakmadan da duyar.

**Para, puanı bilmek zorunda değil.** Paranın kodu skor yazısını ya da ses sistemini tanımaz, sadece alındığını haber verir. İleride başarım eklemek istersen para kodunu açman gerekmez.

**Ekrandaki sayıyla gerçek puanı ayır.** Gerçek puan hemen 100 olsun, ekrandaki sayı ise ona 30, 60, 90 diye yaklaşsın. Aşağıdaki kod bunu yapıyor. Oyuncu mağazada 100 puan harcayacaksa gerçek puana bak, yoksa sayının ekranda yükselmesini beklemek zorunda kalır.`,
    c: [
      [
        'Kombo her parada 1 artar: 10 + 20 + 30 = 60.',
        [
          'Her parayı 10 puan saymışsın. `combo` değeri her parayla büyüyor.',
          'Üç parayı da 30 puan saymışsın. İlk para 10, ikincisi 20 veriyor.',
        ],
      ],
      [
        'Kombo 1, 2 olur. Üçüncü paradan önce 2 saniye geçtiği için sıfırlanır ve yeniden 1, 2 diye sayılır.',
        [
          'Dört paranın hepsini aynı komboya katmışsın. Aralardan biri 1,5 saniyeden uzun.',
          'Üçüncü parada 1 oluyor, ondan sonra bir para daha var.',
          "Kombo 0'a dönmeden devam etmiş gibi saymışsın. Son komboda sadece iki para var.",
        ],
      ],
      [
        "Signal'i dinleyen kimse yok ama `emit` hata vermez, kod devam eder. Bu yüzden ses ya da arayüz eklenmeden de oyun çalışır.",
        [
          "Paraları artıran satır signal'e bağlı değil, `collect` içinde kendisi çalışıyor.",
          'Dinleyen olmasa da kod durmaz, ikinci `collect` de çalışır.',
        ],
      ],
    ],
    h: [
      [
        'Haber gönderildiği anda `score` kaç?',
        'Haber puan artmadan önce gönderiliyordu, ekranda eski puan görünürdü. Burada artmış puan gönderiliyor. İki satırın yerini değiştirmek de aynı işi görür.',
        '0',
      ],
      [
        "İkinci para gelince süre 1,5'te kalmalı. Şu an ne oluyor?",
        'Her para süreyi üst üste ekliyordu. On para toplayan oyuncunun 15 saniyesi olurdu. Yeni para süreyi baştan başlatmalı.',
        '3.0',
      ],
      [
        'İlk dokunuştan sonra `taken` kaç olmalı ki ikincisi sayılmasın?',
        'Oyuncu paraya birkaç kare üst üste değer. Alındığı işaretlenmezse tek para her karede puan verir.',
        '20',
      ],
    ],
    g: [
      [
        'Oyuncu paraları hiç ara vermeden topladı. `combo_score`, arka arkaya alınan `amount` para için toplam puanı bulsun: 1. para 10, 2. para 20, 3. para 30, böyle devam eder.',
        "Üç para için sonuç 60 olmalı. Sırayla 1'den `amount` sayısına kadar gitmen gerekiyor, `amount` da dahil.",
      ],
      [
        'Para mıknatısı: oyuncu 100 pikselden yakınsa para ona doğru saniyede 300 piksel gitsin, uzaktaysa yerinde kalsın. `pull` paranın yeni konumunu döndürsün.',
        'Önce uzaklığa bak. Yakınsa yönü paradan oyuncuya doğru al. Saniyede 300 piksel, bu karede kaç piksel eder?',
      ],
      [
        "Her 100 para bir ekstra can. Para bir anda 95'ten 105'e atlayabilir. `gained_health`, eski ve yeni para arasında bir yüzlük geçildiyse `true` döndürsün.",
        "95'te ve 105'te kaç tane tam yüzlük var? İki tam sayıyı bölünce küsurat atılır.",
      ],
    ],
  });

  YENIDEN('hasar', {
    b: {
      s: 'Karakterin 3 canı var. Diken her değişte 1 can alıyor. Dikene bir kez bastın ve kaçamadan öldün! Nasıl oldu?',
      o: [
        'Oyun teması saniyede 60 kez sayıyor',
        'Diken canların hepsini bir anda alıyor',
        'Dikenin üç ucu var, üçü ayrı sayılıyor',
      ],
      n: [
        'Diken her değişte 1 can alıyor. Sen bastığın sürece kaç kez değmiş sayıldın?',
        'Oyun uçları saymaz, sadece karakterin dikene değip değmediğine bakar. Tek uçlu bir dikende de ölürdün.',
      ],
      a: 'Oyun saniyede 60 kez "değiyor mu?" diye bakıyor. Her karede 1 can gidince 3 can hemen biter. Bu yüzden birçok oyunda vurulan karakter kısa bir süre hasar almaz. Karakterin yanıp söndüğü süre budur.',
    },
    k: `I-frame, hasar alan karakterin kısa bir süre yeni hasar almamasıdır. Bu süre olmazsa dikene bir kez basan oyuncu üç canını hemen kaybeder.

Oyuncunun vurulduğunu anlaması da gerekir. Bu derste hasarı dört parçayla kuracaksın:

- **Knockback:** Karakter vuran şeyden uzağa ve biraz yukarı savrulur.
- **I-frame:** Karakter 1 saniye boyunca yeni hasar almaz ve yanıp söner.
- **Screen shake:** Ekran kısa bir süre sallanır.
- **Signal:** Can bitince [[died]] haberi gider.

### Hasar nereden geliyor?

Karakter dikene değince sahne [[take_damage(source)]] fonksiyonunu çağırır. Değmeye devam ederse çağırmayı da sürdürür. Hangi vuruşun sayılmayacağına senin kodun karar verir.

### Savrulma yönü

[[source]] vuran şeyin yeridir. Karakterin hangi tarafta kaldığını x değerlerini karşılaştırarak bulursun:

~~~
if position.x >= source.x:
    print("dikenin sağındayım")
else:
    print("dikenin solundayım")
~~~

Sağındaysa sağa, solundaysa sola savrulmalı. Yukarı yön eksi olduğu için [[KNOCKBACK]] sabitinin y değeri -320.

### İki ayrı süre

Savrulan karakter 0,25 saniye yön tuşlarını dinlemez, hasardan ise 1 saniye korunur. Yani kontrol geri geldiğinde karakter hâlâ korunuyordur ve oyuncu dikenden uzaklaşmaya vakit bulur. İkisi için ayrı sayaç tut.

### Dene

Dikenin üstünde bekle ve canların ne zaman azaldığını say. Sonra koruma bitmeden kaçmayı dene.`,
    d: `**Hasarı nasıl hesaplarsın?** İki yaygın yol var:

- **Çıkarma:** [[power - armor]]. Anlaması kolay ama zırh saldırıdan büyükse sonuç eksi çıkar ve vurulan karakter can kazanır. Bu yüzden en az 1 hasar koyabilirsin.
- **Oran:** [[power * 100.0 / (100 + armor)]]. Zırh arttıkça hasar küçülür ama 0'a inmez. Yine de tam sayıya çevirince 0 çıkabilir, burada da en az 1 koymak işe yarar.

Aşağıdaki kod oranı kullanıyor. 30'luk bir saldırı 50 zırha 20 hasar veriyor. Zırh 5000 olunca hesap 0 çıkıyor ama [[maxi]] onu 1'e yükseltiyor. Bu sınır sayesinde zayıf bir düşman bile ağır zırhlı birini sonunda yenebilir. Bunu istemiyorsan sınırı 0 yaparsın.

**Can tek bir yerde azalsın.** Bütün hasarlar [[take_damage()]] içinden geçerse i-frame, zırh, ses ve ölüm de hep çalışır. Canı başka bir yerde de azaltırsan bunlardan birini orada unutabilirsin.`,
    c: [
      [
        'İlk vuruş canı 2 yapar ve korumayı başlatır. Sonraki iki çağrı `return` satırında biter.',
        [
          "Üç vuruşu da saymışsın. İlkinden sonra `invincible` 0'dan büyük.",
          'İlk vuruş geldiğinde koruma henüz başlamamıştı.',
        ],
      ],
      [
        "Kalkan 5 hasarın 3'ünü karşılar ve biter. Kalan 2 hasar cana gider, can 8 olur.",
        [
          "Hasarın hepsini candan düşmüşsün. 3'ünü kalkan karşıladı.",
          'Kalkan en fazla kendisi kadar hasar karşılar, eksiye inmez. Artan hasar cana geçer.',
          'Bu, kalkan hiç yokmuş gibi bir sonuç. Hasar önce kalkandan düşer.',
        ],
      ],
      [
        'Can ikinci vuruşta biter ve "öldün" yazılır. Sonraki vuruşlar en üstteki kontrole takılır. O kontrol olmasa can eksiye inmeye devam ederdi.',
        [
          'Can 0 olduktan sonraki vuruşlar yazıya hiç ulaşmadan bitiyor.',
          "Yazı sayısı doğru ama can 0'da kalır. En üstteki `return` sonraki azaltmaları da engelliyor.",
        ],
      ],
    ],
    h: [
      [
        "5 candan 2 gidince 3 kalıyor. 3 ile 0'dan hangisi seçiliyor?",
        "`min` küçük olanı seçer, bu yüzden can ilk vuruşta 0 oluyordu. 0'ın altına inmemek için `max` kullanılır.",
        '0',
      ],
      [
        'Saldırı 10, zırh 4. Kod önce hangi işlemi yapıyor?',
        'Çarpma çıkarmadan önce yapılır, bu yüzden sadece zırh iki katına çıkıyordu. Parantez koyunca önce zırh düşülür, sonra kalan ikiyle çarpılır.',
        '2',
      ],
      [
        '25 / 100 kaç çıkıyor? İki sayı da tam sayı.',
        '`25 / 100` iki tam sayının bölümü olduğu için 0 çıkıyordu ve zırh hiçbir işe yaramıyordu. `100.0` yazınca sonuç 0,25 olur.',
        '40',
      ],
    ],
    g: [
      [
        'Vurulan karakter kaynaktan uzağa savrulsun. `knockback` yatay hızı versin: kaynak sağdaysa `-power`, soldaysa ya da aynı yerdeyse `power`.',
        '`my_x` ile `source_x` değerlerini karşılaştır. İkisi eşitse sonuç artı olmalı.',
      ],
      [
        'Hasar almadığı sürede karakter yanıp sönsün. `is_shown(duration)`: kalan sürede kaç tam 0.1 saniye var, say. Sayı çiftse `true`, tekse `false`. 0.25 saniyede 2 tane var, yani `true`.',
        "Süreyi 10 ile çarpıp küsuratı at. Bir sayının çift olduğunu 2'ye bölümünden kalan söyler.",
      ],
      [
        "Yüksekten düşünce canın yansın. `fall_damage`, iniş hızı 500'e kadarsa 0 versin. Üstündeki her tam 100 için 1 hasar eklensin: 750 → 2.",
        "Önce hızın 500'ü ne kadar geçtiğini bul. 750'de bu 250 eder, içinde kaç tam 100 var?",
      ],
    ],
  });

  YENIDEN('sampiyon', {
    b: {
      s: 'Kılıç 10 altın, saniyede 8 hasar. Balta 25 altın, saniyede 12 hasar. Asa 40 altın, saniyede 11 hasar. Oyuncunun parası bol. Hangi silahı almak için hiçbir sebep yok?',
      o: ['Asayı, hem pahalı hem baltadan zayıf', 'Kılıcı, en az hasarı o veriyor', 'Baltayı, ortada kaldığı için'],
      n: [
        'En zayıfı o ama en ucuzu da o. Oyunun başında parası az olan onu alır.',
        'Fiyatı ortada ama hasarı en yüksek olan o. Parası olan baltayı alır.',
      ],
      a: 'Asa baltadan pahalı, üstelik daha az vuruyor. Kılıç zayıf ama ucuz, parası az olan onu alır. Her durumda en iyi olan seçeneğe baskın strateji (dominant strategy) denir. Bu derste maden oyununda onu arayacaksın.',
    },
    k: `Strateji, oyuncunun nasıl oynayacağını belirleyen kuraldır. Bu kuralı koda yazarsan kod senin yerine binlerce kez oynar, sen de hangi kuralın daha çok kazandığını görürsün.

Bu derste kuralı [[wants_to_dig]] fonksiyonuna yazıyorsun. Oyun onu her katta çağırır. [[true]] verirsen oyuncu bir kat daha iner, [[false]] verirsen eve döner.

Karar verirken şunlara bakabilirsin:

- [[depth]]: kaçıncı kattasın.
- [[torch]]: meşalende ne kadar ışık kaldı. 0'a inerse torbandaki altın gider.
- [[bag]]: torbandaki altın.

Mesela "meşalemde en az 5 ışık varsa inerim" kuralı şöyle yazılır:

~~~
func wants_to_dig():
    return torch >= 5
~~~

Başlangıç kodundaki kural ise ışığa hiç bakmıyor, oyuncu 3. kata gelince eve dönüyor.

### Bir katın getirdiği ve götürdüğü

Yeni bir kata inince o katın numarasının 5 katı kadar altın alırsın. 1. kat 5, 2. kat 10 altın verir. Karşılığında meşaleden biraz ışık yanar.

Ne kadar yanacağını [[randi_range(1, MAX_BURN)]] seçer. Bu fonksiyon iki sayı arasından rastgele bir tam sayı verir, iki uç da çıkabilir. [[MAX_BURN]] şu an 2 olduğu için her katta 1 ya da 2 ışık yanar.

### Dene

Bir seferde tek bir şeyi değiştir ve tabloya bak. Şans işin içinde olduğu için tek oyuna bakıp karar verme.`,
    c: [
      [
        "5 ve 8, 4'ten büyük olduğu için şartı sağlar. 3 sağlamaz.",
        ["Sadece birini saymışsın. 5 de 4'ten büyük.", "3 ışık 4'ten büyük değil, o denemede sayaç artmıyor."],
      ],
    ],
    h: [
      [
        'Meşalede 10 ışık varken oyuncu inmeli. Bu sayıyla `if` tutuyor mu?',
        'Karşılaştırma ters yazılmıştı. Oyuncu meşalesi boldayken eve dönüyor, bitmek üzereyken bir kat daha iniyordu.',
        'false\ntrue',
      ],
    ],
    g: [
      [
        "Bu oyuncu hem kata hem ışığa bakıyor. `wants_to_dig(depth, torch)`: 8. kattan önceyse ve `torch` 2'den büyükse `true` döndür, değilse `false`.",
        'İki şart birden tutmalı. Tam 8. katta ya da tam 2 ışıkta oyuncu artık inmiyor.',
      ],
    ],
    s: {
      s: 'Kılıç her düşmana 10 vuruyor. Mızrak yerdekine 10, uçana 9, zırhlıya 8 vuruyor. Çekiç zırhlıya 18, öbürlerine 4 vuruyor. Oyuncular bir süre sonra hangi silahı bırakır?',
      o: ['Mızrağı', 'Çekici', 'Kılıcı', 'Hiçbirini, her birinin yeri var'],
      n: [
        'Ortalaması en düşük olan o ama zırhlıya karşı en iyisi de o. Zırhlı görünce çıkarırlar.',
        'Zırhlı dışında herkese karşı en iyi ya da eşit. En çok kullanılan silah olur.',
        'Mızrağın kılıcı geçtiği bir düşman ara. Yerdekinde eşitler, diğerlerinde mızrak geride.',
      ],
      a: 'Mızrak hiçbir düşmana karşı kılıçtan iyi değil. Bu sayılarla, kılıcı olan birinin mızrağı seçmesi için bir sebep kalmıyor.',
    },
    kav: {
      ne: 'Durum ne olursa olsun hep en iyi sonucu veren taktik (dominant strategy). Varsa öbür seçenekleri kullanmak için sebep kalmaz.',
      ara: 'Oynadığın oyunda "hep şunu yap" diye anlatabildiğin bir taktik var mı? İşe yaramadığı bir durum bulabiliyor musun?',
    },
  });

  YENIDEN('kararkur', {
    b: {
      s: "Yol ikiye ayrılıyor. Soldan altın parıltısı geliyor, sağda görünen bir şey yok. Testte 20 oyuncunun 20'si sola gitti. Oyuncuyu düşündürmek için neyi değiştirirsin?",
      o: ['Soldan bir de hırlama sesi gelsin', 'Soldaki parıltı daha güçlü olsun', 'İki yol da tamamen karanlık olsun'],
      n: [
        'Zaten herkes sola gidiyor. Sola gitmek için bir sebep daha eklemiş olursun.',
        'Oyuncunun elinde hiçbir bilgi kalmaz. Düşünecek bir şey olmayınca rastgele seçer.',
      ],
      a: 'Şimdi solda bir ödül var, sağda hiçbir şey yok. Parıltının yanına bir tehlike gelince oyuncu canına bakıp düşünür: canı çoksa girer, azsa sağa gider. İki yol da karanlık olursa yazı tura atar.',
    },
    k: `İlginç bir kararda doğru cevap duruma göre değişir. Maden şu an böyle değil, ne olursa olsun inmek kazandırıyor. Bu derste sayıları değiştirip bunu düzelteceksin.

### Neden hep inmek kazandırıyor?

Meşalede 20 ışık var ve her katta en fazla 2 ışık yanıyor. Maden 10 kat olduğu için en kötü ihtimalle bile ışık ancak son katta biter. Bu da neredeyse hiç olmaz. Oyuncunun yolda meşalesine bakması için bir sebep yok.

İki sayıyı değiştirebilirsin:

- [[TORCH]]: oyuncunun başlangıçtaki ışığı.
- [[MAX_BURN]]: bir katta en fazla kaç ışık yanabileceği.

Sayıları sürgüyle ya da elle değiştir. Sürgü, sayıyı koda da yazar. Önce birini sabit tutup öbürüyle oyna, böylece tablodaki değişikliğin nereden geldiğini görürsün.

### Tablodaki dört oyuncu

- **Hep inen** hiç dönmez.
- **Ezberci** her seferinde aynı katta döner. Tablo, onun için en iyi katı gösterir.
- **Meşaleye bakan** bir sonraki katta meşale sönebilecekse döner.
- **Senin kodun** [[wants_to_dig]] ne derse onu yapar.

İlk ikisi duruma hiç bakmıyor. Meşaleye bakan onları geçiyorsa oyuncunun dikkati bir işe yarıyor demektir.

### Kuralını sınamak

İki farklı oyunda aynı kattasın, birinde 12, öbüründe 2 ışığın var. Kuralın ikisinde de aynı cevabı veriyorsa duruma bakmıyordur. Kuralını birkaç farklı [[TORCH]] değeriyle dene, sayılar değişince de işe yaraması gerekiyor.`,
    c: [
      [
        "Meşale 2'den -1'e iner. Şart tutar ve torba boşalır.",
        [
          'Meşale -1 oldu, `<= 0` şartı tutuyor. Bu yüzden torba olduğu gibi kalmaz.',
          '3 ışıktan düşüldü, altından değil. Torbayı değiştiren tek satır `if` içinde.',
        ],
      ],
    ],
    h: [
      [
        '3 ışıkla indin ve en kötü ihtimalle 3 ışık yandı. Geriye kaç kaldı?',
        '3 ışıkla inip 3 yakarsan meşale söner. Güvende olmak için ışığın `MAX_BURN` sayısından fazla olması gerekir.',
        'true\ntrue',
      ],
    ],
    g: [
      [
        'Bir kat daha inmeye değer mi? `worth_it(chance, reward, bag)`: inmek ortalamada kazandırıyorsa `true` döndür. Kazanç `chance * reward`, kayıp `(1.0 - chance) * bag`. Kazanç kayıptan büyük olmalı.',
        'İki sonucu ayrı değişkenlere yazıp karşılaştır. Eşit çıkarlarsa cevap `false` olur.',
      ],
    ],
    s: {
      s: 'İki kapı var. Soldaki kesin 20 altın veriyor. Sağdaki canının yarısını alıp 50 altın veriyor. Odadan sonra herkesin canı bedavaya doluyor. Testte herkes sağa giriyor. Hangi değişiklik oyuncuyu düşündürür?',
      o: [
        'Odadan sonraki bedava canı kaldırırım',
        'Sol kapıyı 40 altın yaparım',
        'Kapılarda ne olduğunu gizlerim',
        'Sağ kapıyı 80 altın yaparım',
      ],
      n: [
        'Sağ hâlâ 10 altın fazla veriyor, can da yine bedava doluyor.',
        'Bilgi olmayınca oyuncu düşünemez, yazı tura atar.',
        'Zaten herkes sağa giriyor. Bir sebep daha vermiş olursun.',
      ],
      a: 'Can hemen dolduğu için sağ kapının bedeli yok. Can dolmazsa canı az olan sola, çok olan sağa gitmeyi düşünür.',
    },
    kav: {
      ne: 'Doğru cevabı duruma göre değişen ve bir şeyden vazgeçmeni isteyen seçim.',
      ara: 'Bir oyunda aynı seçenekle iki kez karşılaş. İkincisinde farklı karar verdin mi? Verdiysen neye baktın?',
    },
  });

  YENIDEN('birdalis', {
    b: {
      s: 'Her dalışta zindandan 50 altınla dönüyorsun. İlk kılıç 200 altın, 4 dönüşte alınıyor. Onunla artık 60 altın getiriyorsun ama sıradaki kılıç 900 altın. Oyuncu büyük ihtimalle nerede sıkılır?',
      o: [
        'İkinci kılıcı beklerken, 15 dönüş sürüyor',
        'İlk kılıcı beklerken, daha zayıf çünkü',
        'İkinci kılıcı alınca, işi kolaylaşıyor',
      ],
      n: [
        'O zaman daha az kazanıyor ama 4 dönüş sonra kılıcı alıyor.',
        'Oraya gelmesi için önce 900 altın biriktirmesi lazım. Bu kaç dönüş eder?',
      ],
      a: '900 altın, dönüş başına 60 altınla 15 dönüş eder. İlki 4 dönüştü. Fiyat kazançtan çok daha hızlı büyümüş. Bu derste ikisini birlikte ayarlayacaksın.',
    },
    k: `Core loop, oyuncunun oyun boyunca tekrar ettiği işlerdir. Oyuncu bir şey yapar, karşılığını alır, onunla güçlenir ve yeniden başlar.

Bu madende döngü şöyle: madene in, altın getir, meşaleni büyüt, daha derine in. Şu an meşale alınamadığı için döngü yarım kalıyor, altın kasada birikip duruyor.

### Kodda hazır olanlar

- [[go_home()]] torbandaki altını kasaya, yani [[gold]] değişkenine koyar ve seni yeni dalışa hazırlar.
- [[torch_max]] meşalenin dolu halidir. Her dalış bu kadar ışıkla başlar.
- [[level]] kaçıncı meşalede olduğunu tutar, 1'den başlar.
- [[price()]] sıradaki meşalenin fiyatını verir.

### Fiyatı büyütmek

Fiyat her seviyede aynı miktarda artabilir, mesela hep 40 altın. Her seviyede aynı oranda da artabilir. İkincisi için [[pow]] kullanılır:

~~~
print(pow(1.5, 1))   # 1.5
print(pow(1.5, 3))   # 3.375
~~~

[[pow(1.5, 3)]], üç tane 1.5'i birbiriyle çarpar. 80 altınlık bir fiyat bu şekilde üç kez artınca 270 altın olur. Oran sabit olsa da artış her seferinde büyür, bu yüzden yüksek seviyelerde fiyat birden çok pahalı gelebilir.

### Tabloya nasıl bakmalı?

Fiyatın kendisinden çok, sıradaki meşale için kaç dalış gerektiğine bak. Yeni meşale oyuncuyu daha derine indirir, kazancı da artar. Fiyat 200 altın olsa bile dalış başına 100 altın geliyorsa iki dalışta alınır.

### Sık yapılan hata

[[price()]] sonucu [[level]] ile değişiyorsa, [[level]] arttıktan sonra çağırınca sıradaki meşalenin fiyatını verir. Satın alırken doğru fiyatı düştüğüne bir örnekle bak.`,
    c: [
      [
        'Önce 50, sonra 100 altın gider ve 10 altın kalır. Sıradaki fiyat 150 olduğu için döngü durur.',
        [
          'Üçüncü alışveriş için 150 altın gerekiyor. Kasada 10 altın var.',
          'İlk alışverişten sonra 110 altın kalıyor. Sıradaki fiyat 100, ona da yetiyor.',
        ],
      ],
    ],
    h: [
      [
        'Kasada kaç altın var, fiyat kaç? Şart bu iki sayıyla tutuyor mu?',
        'Kasadaki altın fiyata tam eşitti ama `>` eşitliği saymaz. Oyuncunun parası yettiği halde meşale alınmıyordu.',
        '1',
      ],
    ],
    g: [
      [
        'Her yükseltme bir öncekinden pahalı olsun. `price(level)`: ilk seviyede 80 altın, sonraki her seviyede bir öncekinden 30 altın fazla.',
        '1. seviyede hiç artış yok, 2. seviyede bir artış var. 5. seviyede kaç artış olmuş olur?',
      ],
    ],
    s: {
      s: 'Çiftlikte her hasat 100 altın. İkinci tarla 500 altın, alınca hasat 200 altın oluyor. Üçüncü tarla 5.000 altın. Oyuncuların çoğu ikinci tarlayı alıp oyunu bırakıyor. En olası sebep ne?',
      o: [
        'Sıradaki ödül 5 yerine 25 hasat uzakta',
        'İkinci tarla geliri yeterince artırmıyor',
        'İlk büyüme fazla ucuz',
        'Hasat her seferinde aynı altını veriyor',
      ],
      n: [
        'Geliri iki katına çıkarıyor. Fiyat ise on katına çıkmış.',
        'Oyuncular o kısmı geçiyor, bırakanlar sonrasında bırakıyor.',
        'İlk tarlada da hep 100 altındı ve oyuncular devam etti.',
      ],
      a: '500 altın 5 hasat ediyordu. 5.000 altın, hasat 200 olsa da 25 hasat eder. Döngü aynı ama bir turu beş kat uzadı.',
    },
    kav: {
      ne: 'Oyuncunun baştan sona tekrarladığı kısa döngü: yap, kazan, geliş, yeniden yap.',
      ara: 'Oynadığın oyunun son beş dakikasını üç fiille anlat. Beş dakika sonra yine aynı üçünü mü yapıyorsun?',
    },
  });

  YENIDEN('sikiciarena', {
    b: {
      s: 'Her düşman 10 puan. Uzaktan vuran oyuncu bir turda 12 düşman vuruyor. Yakından vuran, tur boyunca yaşasa 20 düşman vuracak kadar hızlı ama turun ortasında ölüyor. Hangisi daha çok puan alır?',
      o: ['Uzaktan vuran, 120 puan', 'Yakından vuran, 200 puan', 'İkisi de aynı, 100 puan'],
      n: [
        '200 puan için turun sonuna kadar yaşaması gerekirdi. Turun yarısında öldü.',
        '100 puan sadece yakından vuranın puanı. Uzaktan vuran 12 düşman vurdu.',
      ],
      a: 'Yakından vuran turun ortasında ölünce 10 düşmanda, yani 100 puanda kalıyor. Uzak durmak hem güvenli hem kârlı, çoğu oyuncu da öyle oynar. Bu derste puanı, eğlenceli olan hareketi ödüllendirecek şekilde değiştireceksin.',
    },
    k: `Oyuncuların çoğu puanı nereden kazanıyorsa onu yapar. Bu yüzden puanı neye verdiğin, oyunun nasıl oynanacağını da değiştirir.

Bu arenada 60 saniyen var. Sen yürüyorsun, silah yaklaşan düşmanı kendisi vuruyor. Şu an her düşman 10 puan veriyor, nasıl öldüğünün bir önemi yok. Bu yüzden hiç kıpırdamayan biri de neredeyse aynı puanı alıyor.

### Puanı veren fonksiyonlar

Üç fonksiyonu da oyun çağırır, sen içlerini yazarsın:

- [[on_kill(distance)]]: bir düşman öldü. [[distance]] düşmanın sana kaç piksel uzakta olduğunu söyler, en fazla 130 olur.
- [[on_hit()]]: bir düşman sana değdi.
- [[on_second()]]: bir saniye geçti.

Toplam puan [[score]] içinde durur. [[combo]] ise şimdilik boşta, bir şey saymak istersen kullanabilirsin.

### Tablodaki dört oyuncu

- **Duran** telefonu masaya bırakmış.
- **Daire çizen** hep aynı turu atıyor.
- **Dalan** en yakın düşmanın üstüne koşuyor.
- **İyi oyuncu** düşmanlara bakıyor, puana göre yaklaşıyor ya da uzaklaşıyor ve kendine değdirmemeye çalışıyor.

Bunlar gerçek insan değil, kuralla oynayan kodlar. Puanın hangi davranışa gittiğini hızlıca görmene yararlar.

### Dene

Önce bir turu hiç dokunmadan, bir turu da düşmanlara yaklaşarak oyna. Sonra tek bir kuralı değiştirip tabloya bak. İki kuralı birden değiştirirsen sonucu hangisinin değiştirdiğini anlayamazsın.`,
    c: [
      [
        "60, 60'tan küçük olmadığı için uzak sayılır. Bir yakın vuruş 50, iki uzak vuruş 20 puan verir.",
        [
          "60'ı da yakın saymışsın. `<` tam 60'ı içine almaz.",
          'Üç vuruşu da yakın saymışsın. 60 ve 90 bu şarta uymuyor.',
        ],
      ],
    ],
    h: [
      [
        'Vurulunca puan kalmalı, kombo bitmeli. `on_hit` çalışınca bu ikisine ne oluyor?',
        'Vurulan oyuncunun kombosu sıfırlanacaktı ama bütün puanı siliniyordu. Kombo da yerinde kaldığı için sonraki düşman 30 puan veriyordu.',
        '30',
      ],
    ],
    g: [
      [
        "Düşmana yaklaşan daha çok puan alsın. `kill_score(distance)`: 50'den yakınsa 40, 50 ile 100 arasındaysa (50 dahil, 100 değil) 20, 100 ve daha uzaksa 10 döndür.",
        'Önce en yakın aralığa bak, sonra ortadakine. Tam 50 ve tam 100 hangi aralığa giriyor?',
      ],
    ],
    s: {
      s: "Nişancı oyununda öldürmek 10 puan veriyor, ölmek 20 puan götürüyor. Oyuncular eşit güçte. Herkes köşede bekliyor. Ödülü 10'dan 15'e çıkarırsan puanını düşünen oyuncular ne yapar?",
      o: [
        'Yine beklerler',
        'Ortaya çıkmaya başlarlar',
        'Yarısı çıkar, yarısı bekler',
        'Harita küçükse çıkarlar, büyükse beklerler',
      ],
      n: [
        'Hesapla: iki dövüşün birini kazanıp birini kaybeden 15 alır, 20 verir.',
        'Hesap herkes için aynı, çünkü herkes eşit güçte. İki dövüşte ortalama 5 puan kaybederler.',
        'Haritanın boyu puan hesabını değiştirmez. Dövüşe giren iki durumda da zarar eder.',
      ],
      a: "Eşit güçte iki dövüşün birini kazanır, birini kaybedersin. 15 kazanıp 20 vermek hâlâ zarar. Ödül 20'yi geçince dövüşe girmek kâra döner.",
    },
    kav: {
      ne: 'Oyunun neyi ödüllendirdiği (incentive). Çoğu oyuncu, yolu sıkıcı olsa da ödülün olduğu yere gider.',
      ara: 'Bir oyunda en çok puan getiren hareketi bul. O hareket eğlenceli mi? Puan vermeseydi yine yapar mıydın?',
    },
  });

  YENIDEN('olcu', {
    b: {
      s: 'Karakterin dash yapmadan en çok 5 kare geçebiliyor. Bölümdeki on çukurun hepsini 5 kare yaptın. Oyunu deneyen arkadaşın büyük ihtimalle ne der?',
      o: ['Haksızlık, bastım ama zıplamadı', 'Çok kolay, uyudum', 'Çukurların hepsi aynı, fark etmedim'],
      n: [
        '5 kare, karakterin geçebildiği en geniş çukur. On kez üst üste tam kenardan zıplaması gerekiyor.',
        'Hepsi aynı ama hepsi en zoru. Biraz erken bastığı her çukurda düşer, bunu fark eder.',
      ],
      a: '5 kareyi geçmek için tam kenardan zıplaman lazım. Biraz erken basarsan düşersin ve bunu oyunun hatası sanabilirsin. Bölüm çizerken karakterinin neyi rahat yaptığını da bilmen gerekiyor.',
    },
    k: `Metrics, karakterin ölçüleridir: ne kadar uzağa ve ne kadar yükseğe zıplayabildiği. Bölümdeki çukurları ve duvarları bu ölçülere göre çizersin.

Bir çukurun iki ayrı ölçüsü olur. Biri karakterin geçebildiği en geniş çukur, öbürü rahatça geçtiği en geniş çukur. En genişini geçmek için tam kenardan zıplamak gerekir. Rahat olanda biraz erken bassan da karşıya varırsın.

### Odayı düzenlemek

- Parçayı odaya sürükle ya da önce parçaya, sonra odaya dokun.
- Odadaki bir parçayı tutup taşıyabilirsin. Dışarı bırakırsan silinir.

### Nasıl ölçülür?

Kareleri saymak için ızgaraya bak, karakterin boyu bir kare. Çukuru önce tam kenardan zıplayarak geç, sonra bir kare geriden dene. İkisinde de karşıya varıyorsan o çukur rahat demektir.

Genişliği ölçerken çukurun iki yanını aynı yükseklikte tut. Karşı taraf daha yukarıdaysa karakter o kadar uzağa gidemez. Yükseklik farkını sonra ayrıca dene.

Bölüm tasarımı derslerinde herkesin karakteri aynıdır. Zıplama ve Dash derslerinde yazdığın gibi hareket eder, sayıları da aynıdır.`,
    c: [
      [
        '`count`, verdiğin karakterin metinde kaç kez geçtiğini sayar. Burada dört nokta var, çukur 4 kare.',
        [
          '8, `#` sayısı. Kod noktaları sayıyor.',
          '12, satırdaki bütün karakterlerin sayısı. `count` sadece aradığın karakteri sayar.',
        ],
      ],
    ],
    h: [
      [
        '4 karelik çukur geçilebilmeli. 4 bu şartı sağlıyor mu?',
        'Karakter en çok 5 kare geçebiliyor. Karşılaştırma ters yazıldığı için sadece fazla geniş çukurlara izin veriyordu.',
        'false\ntrue',
      ],
    ],
    g: [
      [
        'Bir satırdaki çukurun kaç kare olduğunu kod saysın. `gap_width(row)`: satırdaki `.` sayısını döndür.',
        'Satır bir metin. Metinlerde aradığın karakterin kaç kez geçtiğini sayan hazır bir fonksiyon var.',
      ],
    ],
    s: {
      s: 'Karakter düz zeminde en çok 5 kare uzağa, en çok 3 kare yükseğe zıplıyor. Çukur 5 kare, karşı taraf da 2 kare yukarıda. Dash yapmadan geçebilir mi?',
      o: [
        'Geçemez, 2 kare yukarıya inerken 4 kareye yakın gider',
        'Geçer, iki sayı da sınırın içinde',
        'Geçer ama tam kenardan zıplaması gerekir',
        'Geçemez, 2 kare onun için çok yüksek',
      ],
      n: [
        'İki sınıra aynı anda ulaşamaz. 5 kare gittiğinde başladığı yüksekliğe inmiş olur.',
        'Tam kenardan zıplasa bile 5. karede yüksekliği 0 olur, karşı taraf ise 2 kare yukarıda.',
        '3 kareye kadar çıkıyor. Tek başına 2 kare yükseklik sorun olmazdı.',
      ],
      a: '5 kareye ancak başladığı yüksekliğe inerken varıyor. Karşı taraf yukarıdaysa oraya varmadan duvarına çarpar. Ölçüyü alırken yükseklik farkını da dene.',
    },
    kav: {
      ne: 'Karakterin ölçüleri: ne kadar yükseğe ve ne kadar uzağa gidebildiği. Bölümler bu sayılara göre çizilir.',
      ara: 'Bir platform oyununda boşlukların kaç kare olduğunu say. Aynı sayılar tekrar ediyor mu? En genişi nerede çıkıyor?',
    },
  });

  YENIDEN('kestirme', {
    b: {
      s: 'İki yol da 20 saniye. Üst yolda üç para var ama on denemenin dördünde düşüyorsun, düşünce paralar da gidiyor. Alt yolda iki para var, tehlike yok. Çok para isteyen hangisinden gitmeli?',
      o: ['Alttan, ortalamada daha çok para veriyor', 'Üstten, bir para fazla', 'Fark etmez, süreler aynı'],
      n: [
        'Üç parayı sadece düşmediğinde alıyorsun. On denemede toplam kaç para eder?',
        'Süreler aynı ama eline geçen para aynı değil.',
      ],
      a: 'Üst yolda on denemenin altısında 3 para, toplam 18 para alırsın. Alt yolda on denemede 20 para. Tehlikeli yol da seçilsin istiyorsan ödülü, düşünce kaybedilenleri karşılayacak kadar büyük olmalı.',
    },
    k: `Kestirme, çıkışa daha çabuk varan ama daha riskli olan yoldur. Oyuncunun onu seçip seçmemeyi düşünmesi için yanında güvenli bir yol da olmalı.

Bu odada iki yol kuracaksın:

- **Güvenli yol:** Bütün zıplayışları rahat, altında hiç diken yok. Daha uzun sürer.
- **Hızlı yol:** Çıkışa en çabuk varan yol. Zor zıplayışlar ve dash olabilir.

### Odayı düzenlemek

- Parçayı odaya sürükle ya da önce parçaya, sonra odaya dokun.
- Odadaki bir parçayı tutup taşıyabilirsin. Dışarı bırakırsan silinir.
- "Yolu göster" güvenli yolu yeşil, hızlı yolu sarı çizer.
- Yay, karakteri 6 kare yukarı fırlatır.

Karakter, Zıplama ve Dash derslerinde yazdığın gibi hareket ediyor. Sayıları herkeste aynı.

### Risk ne kadar büyük?

Önce güvenli yolu kur ve acele etmeden çıkışa var. Sonra hızlı yolu birkaç kez dene ve iki süreye bak: başarınca kaç saniye kazanıyorsun, düşünce kaç saniye kaybediyorsun?

Düşmek çok pahalıysa çoğu oyuncu hızlı yolu denemez. Kazanılan süre çok azsa da denemek için bir sebep kalmaz. Paralar bu yüzden işe yarar, acelesi olmayan oyuncuya da hızlı yolu denemesi için bir sebep verir.`,
    c: [
      [
        'Güvenli yol iki kat uzun sürüyor. İki sayı da `float` olduğu için sonuç 2.0 yazılır.',
        ['1.5 iki sürenin farkı. `/` ise böler.', '4.5 iki sürenin toplamı. Kod bir süreyi öbürüne bölüyor.'],
      ],
    ],
    h: [
      [
        'Tek canı kalan oyuncu hangi yolu seçmeli? `lives` 1 iken şart tutuyor mu?',
        'Tek canı kalan güvenli yolu seçmeliydi. Karşılaştırma ters olduğu için riskli yola giriyordu.',
        'risky\nsafe',
      ],
    ],
    g: [
      [
        'Oyuncu riskli yola ancak ödülü yeterliyse giriyor. `is_worth_it(risky_coins, safe_coins)`: riskli yolda en az 2 para fazlaysa `true` döndür.',
        'Önce iki yol arasındaki para farkını bul. Fark tam 2 ise sonuç `true` olmalı.',
      ],
    ],
    s: {
      s: 'Ana yol 30 saniye. Kestirme 20 saniye ama düşen 20 saniye daha kaybediyor. İyi oyuncu on denemenin birinde, acemi on denemenin altısında düşüyor. Kestirme ortalamada kime zaman kazandırır?',
      o: [
        'Sadece iyi oyuncuya',
        'İkisine de, 10 saniye kısa',
        'Hiçbirine, düşmenin bedeli ağır',
        'Sadece acemiye, daha çok zaman kazanır',
      ],
      n: [
        'Aceminin düşüşlerini de say: on denemede altı düşüş 120 saniye eder.',
        'İyi oyuncu on denemede bir kez düşüyor. Kaybı 20 saniye, kazancı bundan çok daha fazla.',
        'Acemi daha çok düşüyor, yani daha çok zaman kaybediyor.',
      ],
      a: 'İyi oyuncu ortalama 22 saniyede geçiyor, acemi 32 saniyede. Ana yol 30 saniye olduğu için acemi oradan gitse daha çabuk varır. Oyuncu ustalaştıkça kestirme onun da işine yarar.',
    },
    kav: {
      ne: 'Tehlikeli yolun karşılığında bir şey vermek. Oyuncu ikisini de önceden görürse gerçekten seçim yapabilir.',
      ara: 'Bir oyunda kestirme gördüğünde dur. Ne kaybedebilirsin, ne kazanırsın? Canın az olsaydı da girer miydin?',
    },
  });

  YENIDEN('nefes', {
    b: {
      s: 'Dört odan var: ikisi zor dövüş, biri sakin, biri boss. En büyük an boss olsun istiyorsun. Sakin odayı nereye koyarsın?',
      o: ["Boss'tan hemen önceye", 'En başa, oyuncu ısınsın', "Boss'tan sonraya, oyuncu dinlensin"],
      n: [
        'O zaman iki zor dövüşün hemen ardından boss gelir. Oyuncu ona yorgun ve az canla varır.',
        'Dinlenmek güzel ama boss çoktan bitti. Onun daha büyük hissedilmesine bir katkısı olmaz.',
      ],
      a: 'Sakin odada gerilim düşer, bu yüzden arkasından gelen boss daha büyük hissedilir. Oyuncu da canını toplar. Sakin oda en başta olursa boss, üst üste üçüncü zor dövüş olur.',
    },
    k: `Tempo, bir bölümde gergin ve sakin yerlerin hangi sırayla geldiğidir.

Bu odada baştan sona tehlike var. Oyuncu bir engeli geçer geçmez yenisine zıplamak zorunda kalıyor, durup önüne bakamıyor. Araya güvenli bir yer koyarsan hem dinlenir hem de sıradaki engeli görüp hazırlanır.

### Şeridi okumak

Odanın altındaki şerit, yolun temposunu gösterir. Soldan sağa oku:

- **Kırmızı:** Karakterin hemen yanında ya da altında diken veya slime var.
- **Yeşil:** Yakında tehlike yok.

Bir dikenin iki yanındaki kareler de kırmızı sayılır. Bu yüzden tek diken şeritte bir kareden daha uzun bir kırmızı yer açar. Dinlenme yeri kurarken buna göre yer bırak.

### Odayı düzenlemek

- Parçayı odaya sürükle ya da önce parçaya, sonra odaya dokun.
- Odadaki bir parçayı tutup taşıyabilirsin. Dışarı bırakırsan silinir.

Karakter, Zıplama ve Dash derslerinde yazdığın gibi hareket ediyor. Sayıları herkeste aynı.

### Dene

Odayı değiştirmeden önce bir kez oyna. Sonra uzun kırmızı yerin ortasında bir dinlenme alanı aç ve yeniden oyna. Hangisinde sıradaki tehlikeye bakacak vaktin oldu?`,
    c: [
      [
        'Döngü listedeki sayıları toplar. İki tane 1 olduğu için sonuç 2, yani iki gergin yer var.',
        [
          '4 listedeki bütün yerlerin sayısı. Sakin olanlar 0 ekliyor.',
          "Sadece ilk 1'i saymışsın. Listenin sonunda bir tane daha var.",
        ],
      ],
    ],
    h: [
      [
        'Tehlike gelince o anki sayaç mı sıfırlanmalı, en iyi sonuç mu?',
        'Tehlike gelince sıfırlanması gereken `now` sayacıydı. En iyi sonuç silindiği için iki ayrı dinlenme birbirine ekleniyordu.',
        '4',
      ],
    ],
    g: [
      [
        'Bir bölümde kaç gergin yer var? Listede gergin yerler `1`, sakin yerler `0`. `count_tense(tempo)`: listedeki `1` sayısını döndür.',
        'Listeyi dolaşıp sayabilirsin. Listelerin bir değeri sayan hazır bir fonksiyonu da var.',
      ],
    ],
    s: {
      s: 'Korku oyununda altı odanın gerilimi 10 üzerinden şöyle: 8, 8, 9, 9, 8, 9. Testçiler "bir süre sonra korkmadım" diyor. Tek odayı değiştirebilirsin. Hangisini denersin?',
      o: [
        "Üçüncü odayı 2'ye indiririm",
        'Son odayı 10 yaparım',
        'Birinci odayı 10 yaparım',
        "Dördüncü odayı 8'e indiririm",
      ],
      n: [
        'Oyuncu beş oda boyunca alıştı. 9 ile 10 arasındaki farkı büyük ihtimalle fark etmez.',
        'Baştan daha yükseğe alışır, sonrası daha da sönük kalır.',
        'Odalar yine 8 ile 9 arasında kalıyor. Oyuncuyu alıştıran da gerilimin hiç düşmemesi.',
      ],
      a: "Sakin bir oda, sonraki 9'u yeniden 9 gibi hissettirebilir. Gerilim hep yüksek kalınca oyuncu alışıyor, değişince yeniden fark ediyor.",
    },
    kav: {
      ne: 'Gergin ve sakin yerlerin sırası. Biri öbürünü daha çok hissettirir.',
      ara: 'Bir oyunda iki savaş arasında sana kaç saniye verildiğini say. O sırada ne yapıyorsun?',
    },
  });

  YENIDEN('izle', {
    b: {
      s: 'Arkadaşın yaptığın odada takıldı, iki dakikadır aynı duvara zıplıyor. Yolu biliyorsun. Neden takıldığını öğrenmek için ne yaparsın?',
      o: ['Susarım, izlerim', 'Küçük bir ipucu veririm', 'Odanın kolay olduğunu söylerim'],
      n: [
        'İpucunu alınca geçer. Oyunu indiren kişinin yanında ise sen olmayacaksın, o ne yapardı bilemezsin.',
        'Kendini kötü hisseder ve rahat oynamayı bırakır. Neden takıldığını yine öğrenemezsin.',
      ],
      a: 'Yardım edersen odayı geçer ama sen neden takıldığını öğrenemezsin. Çok sıkılırsa testi bitir ama önce nerede kaldığını yaz.',
    },
    k: `Playtest, oyununu başkasına oynatıp izlemektir. Odayı sen yaptığın için yolun nerede olduğunu biliyorsun. İlk kez gören birinin nereye baktığını ancak izleyerek görürsün.

Bu odayı beş oyuncu oynadı. Hepsinin karakteri aynı ve odayı ilk kez görüyorlar ama her biri başka bir yere dikkat ediyor. Bunlar gerçek insan değil, bu ders için yazılmış oyuncular.

### İzlemek ve cevap vermek

Sayının üstüne basınca o oyuncuyu izlersin. Cevaplarını ekrandaki düğmelerle ver, onlar koda yazılır:

- [[STUCK_X]]: oyuncuların takıldığı sütun.
- [[SAW]]: ekranda gördüğün şey.
- [[WHY]]: sence sebebi.
- [[GUESS]]: odayı değiştirince kaç oyuncunun geçeceği.

### Gördüğün ile tahmin ettiğin

Bir oyuncunun aynı yerde iki kez zıpladığını ekranda görürsün. Neden orada zıpladığını ise göremezsin, bu senin tahminin. İkisini ayrı yazarsan tahminin yanlış çıktığında gördüğün şey hâlâ elinde kalır.

Sebebi ararken takılanlarla geçeni karşılaştır. Aynı odada, aynı karakterle farklı ne yaptılar?

### Tek bir şeyi değiştirmek

Bir seferde tek parçayı değiştir, sonra aynı oyuncuları yeniden izle. İki parçayı birden değiştirirsen sonucu hangisinin değiştirdiğini bilemezsin.`,
    c: [
      [
        '`count(9)`, listede kaç tane 9 olduğunu sayar. Üç oyuncu aynı yerde takılmış.',
        [
          '9 aranan sayı. `count` onun kaç kez geçtiğini verir.',
          '4 oyuncu var ama biri başka yerde, 4. sütunda takılmış.',
        ],
      ],
    ],
    h: [
      [
        'Sınır 10 saniye. 4 saniyede bitiren oyuncu geçmiş sayılıyor mu?',
        'Süresi sınırdan kısa olanlar geçmiş sayılmalıydı. Karşılaştırma ters yazıldığı için sadece 14 saniyede bitiren sayılıyordu.',
        '1',
      ],
    ],
    g: [
      [
        'Oyuncuların çoğu aynı yerde takılıyorsa oda düzeltilmeli. `needs_fix(stuck, players)`: oyuncuların yarısından fazlası takıldıysa `true` döndür.',
        'Tam yarısı yetmez. Tam sayıları bölünce küsurat atılır, 5 oyuncunun yarısını hesaplarken buna dikkat et.',
      ],
    ],
    s: {
      s: 'Beş arkadaşın oynadı, üçü anahtarı görmeden geçti. Oyundan sonra hepsi "güzeldi, zorlanmadım" dedi. Anahtarın yerini değiştirdin. İlk kez gören biri onu artık fark ediyor mu, kime denetirsin?',
      o: [
        'Oyunu hiç görmemiş beş kişiye',
        'Aynı beş kişiye, farkı söylerler',
        'Anahtarı görmeyen üç kişiye',
        'Kimseye, zaten zorlanmamışlar',
      ],
      n: [
        'Odayı artık tanıyorlar. Neye bakacaklarını önceden biliyorlar.',
        'Odayı bir kez oynadılar, ilk kez oynayanın gözüyle bakamazlar.',
        'Söyledikleri kibarlık olabilir. Üç kişinin anahtarı kaçırdığını gördün.',
      ],
      a: 'Bir kişi bir odayı sadece bir kez ilk defa görebilir, bu yüzden yeni oyuncular gerekiyor. Söylediklerini dinle ama ne yaptıklarına da bak: zorlanmadım diyen üç kişi anahtarı kaçırmıştı.',
    },
    kav: {
      ne: 'Oyunu başkasına oynatıp susarak izlemek. Önce ne gördüğünü yazarsın, sebebini sonra düşünürsün.',
      ara: 'Bir arkadaşın oyun oynarken iki dakika sus. Nerede durup etrafına bakıyor?',
    },
  });

  YENIDEN('egri', {
    b: {
      s: "Üç bölümün var. Oyuncular A'da ortalama 2, B'de 7, C'de 4 kez ölüyor. Dash B'de öğretiliyor, C'yi geçmek için de dash lazım. Hangi sırayla koyarsın?",
      o: [
        "A, B, C ve B'nin başını kolaylaştırırım",
        'A, C, B ki sayılar düzgün artsın',
        'B, A, C ki zor kısım başta bitsin',
      ],
      n: [
        "Sayılar 2, 4, 7 diye artıyor ama C'ye gelen oyuncu dash'i daha öğrenmemiş oluyor.",
        'Oyuncu, ortalama 7 kez ölünen bölümle başlar. Daha oyuna alışmadan bırakabilir.',
      ],
      a: "Sayılara bakınca A, C, B doğru görünüyor. Ama C'ye gelen oyuncu dash'i bilmiyor olurdu. Sıra hem zorluğa hem de oyuncunun o ana kadar ne öğrendiğine bağlı.",
    },
    k: `Difficulty curve (zorluk eğrisi), zorluğun oyun boyunca nasıl değiştiğidir.

Oyuncu oynadıkça ustalaşır. Başta zor gelen bir oda, beş oda sonra ona daha kolay gelir. Bu yüzden bir odanın ne kadar zor geldiği sırasına da bağlıdır.

### Bu dersteki oyuncular

Burada on oda ve 24 sanal oyuncu var. Oyuncular odaları senin sıranla oynuyor ve her denemede biraz daha iyi zıplıyor. Aynı odada 6 kez ölen oyunu bırakıyor, sonraki odaları hiç görmüyor.

Bu sayılar gerçek insanlardan gelmiyor. Sıralamaları birbiriyle karşılaştırmana yarıyor.

### Çubukları okumak

Her çubuk, bir oyuncunun o odada ortalama kaç kez öldüğünü gösterir. Turuncu çubuk zor oda demek. İki odanın yerini değiştirmek için birine, sonra öbürüne dokun.

Bir değişiklikten sonra iki şeye bak: sona kaç oyuncu vardı ve çubuklar nasıl değişti? Bir odayı ileriye taşıyınca oyuncular oraya daha çok deneme yapmış olarak gelir, çubuğu da kısalabilir.

### Kendi oyununda

Kendi oyununda zor bir odayı taşırken orada gereken hareketin daha önce öğretilip öğretilmediğine de bak.`,
    c: [
      [
        "En büyük sayı 2. `find` onun yerini verir, sayma 0'dan başladığı için bu 3 olur.",
        [
          'Dördüncü sırada ama ilk elemanın numarası 0.',
          'İki satırın yeri karışmış. Önce en büyük değer, sonra onun yeri yazılıyor.',
        ],
      ],
    ],
    h: [
      [
        '36 / 24 aslında kaç eder? Bölünen iki sayının türüne bak.',
        'İki tam sayı bölününce küsurat atılır. Birini `float` yapınca sonuç 1.5 çıkar.',
        '1',
      ],
    ],
    g: [
      [
        'Bir odayı ilk denemede kimse geçemiyorsa haksız olabilir. `is_unfair(first_try)`: ilk denemede geçen oyuncu sayısı 0 ise `true` döndür.',
        'Tek bir oyuncu bile geçtiyse sonuç `false`. Karşılaştırmanın sonucu zaten `true` ya da `false` olur.',
      ],
    ],
    s: {
      s: "Bölüm başına ortalama ölüm: 1, 2, 9, 3, 4, 5. Oyuncuların %40'ı 3. bölümde bırakıyor. O bölüm çift zıplamayı öğretiyor, sonrakiler de onu kullanıyor. Önce neyi denersin?",
      o: [
        'Çift zıplamayı önce kolay bir odada öğretirim',
        '3. bölümü en sona alırım',
        '4, 5 ve 6. bölümleri zorlaştırırım',
        '3. bölümün ödülünü iki katına çıkarırım',
      ],
      n: [
        '4. bölüme gelen oyuncu çift zıplamayı bilmiyor olur ve orada takılır.',
        '3. bölümde bırakanlar o bölümleri hiç görmüyor.',
        'Ödülü bölümü bitiren alır. Bırakan kişi ona ulaşamıyor.',
      ],
      a: '3. bölümün yeri değişemiyor, çünkü sonrası bu harekete dayanıyor. Bu yüzden bölümü yumuşatırsın: hareketi önce rahat bir yerde öğret, zor kısmı arkasına koy.',
    },
    kav: {
      ne: 'Zorluğun oyun boyunca nasıl değiştiği. Çoğu oyunda dalga gibi yükselir, arada iner.',
      ara: "Bir boss'tan sonraki bölüme bak. Boss'tan kolay mı? Zorluk kaç bölüm sonra yeniden yükseliyor?",
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
