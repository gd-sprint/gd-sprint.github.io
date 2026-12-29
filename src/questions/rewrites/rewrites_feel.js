/* rewrites_feel.js — yeni dille yazılmış ders metinleri, biçimi rewrites.js başında. */
(function (root) {
  'use strict';
  const YENIDEN = root.YENIDEN;

  YENIDEN('ziphis', {
    b: {
      s: 'Zıplama fazla süzülüyor. Yerçekimini iki katına çıkardın, zıplama hızına dokunmadın. Şimdi zıplama nasıl oldu?',
      o: ['Hem alçaldı hem kısa sürdü', 'Yüksekliği aynı, daha kısa sürdü', 'Alçaldı ama aynı sürede bitti'],
      n: [
        'Aynı hızla kalkan karakteri yerçekimi artık daha erken durduruyor. Eski yüksekliğe çıkmadan düşmeye başlar.',
        'Yerçekimi hızı iki kat çabuk bitiriyor. Karakter tepeye yarı sürede varır.',
      ],
      a: 'Yerçekimi iki katına çıkınca yükseklik de süre de yarıya iner. Hızı artırıp yüksekliği düzeltirsen bu sefer süre uzar. Bu derste tersini yapacaksın: yüksekliği ve süreyi sen seçeceksin, sayıları kod hesaplayacak.',
    },
    k: `Zıplamayı iki şey belirler: karakterin ne kadar yükseldiği ve tepeye ne kadar sürede vardığı. Bu derste ikisini sen seçeceksin, yerçekimi ile zıplama hızını kod hesaplayacak.

Şimdiye kadar [[GRAVITY]] ve [[JUMP_VELOCITY]] için elle sayı yazıyordun. Birini değiştirince hem yükseklik hem süre değiştiği için istediğin zıplamayı bulmak zordu. Artık şu iki sabitle başlayacaksın:

- [[HEIGHT]]: Karakter kaç piksel yükselecek?
- [[DURATION]]: Tepeye kaç saniyede varacak? Bu süre sadece çıkıştır, iniş içinde yoktur.

Gerisini iki formül verir:

~~~
yerçekimi = 2 × yükseklik / süre²
ilk hız   = 2 × yükseklik / süre
~~~

Yükseklik 100 piksel, süre 0,5 saniye olsun. Yerçekimi 200 / 0,25 = 800, ilk hız 200 / 0,5 = 400 çıkar. Bu sayılarla karakter tam 100 pikselde durur ve düşmeye başlar.

Kodda süre² yerine süreyi kendisiyle çarp ve çarpımı parantez içine al. Formül ilk hızın sadece büyüklüğünü verir. Yönünü sen eklemelisin.

### Çıkış ve iniş ayrı ayarlanır

Yerçekimi zıplama boyunca aynı kalmak zorunda değil. Kodda bunun için [[multiplier]] hazır duruyor. 1 iken yerçekimi normaldir, 2 iken karakter iki kat hızlanarak düşer. İki yerde işine yarar:

- **Düşerken** yerçekimini artırırsan karakter çabuk iner ve oyuncu sonraki hamlesine geçer. [[MAX_FALL_SPEED]] uzun düşüşlerde hızı sınırlar.
- **Tepede** kısa bir an azaltırsan oyuncu nereye ineceğini görüp düzeltebilir.

Tepeye yaklaşırken dikey hız 0'a yaklaşır. Çıkarken eksi, inerken artı olduğu için işaretine bakmadan büyüklüğünü ölçmen gerekir. [[abs()]] bunu yapar: [[abs(-30.0)]] ve [[abs(30.0)]] ikisi de 30 verir.

### Karşılaştır

Sahnede "Bitmiş halini dene"ye basıp sürgülerle oyna. Sonra **Düz / Ağır düşüş** düğmesiyle iki inişi karşılaştır. Yükseklik aynı kalıyor, peki aynı platforma inmek hangisinde daha kolay?`,
    c: [
      [
        '200 / 0.25 = 800. Süre kendisiyle çarpıldığı için sonucu çok etkiler.',
        [
          'Süreye bir kez bölmüşsün. Paydada `t * t` var, yani 0.25.',
          "200 sadece bölünen kısım, `2.0 * h`. Daha 0.25'e bölünecek.",
        ],
      ],
      [
        'Süreyi yarıya indirince yerçekimi 4 katına çıkar, çünkü formülde sürenin karesi var.',
        [
          'Süre bir kez bölseydi 2 kat olurdu. Burada iki kez bölüyor.',
          'Süre kısalınca yerçekimi azalmaz, artar. Aynı yüksekliğe daha çabuk varmak gerekiyor.',
        ],
      ],
      [
        'Hız her karede 50 artar ve altıncı karede 0 olur. Karakter o anda tepededir.',
        [
          'Beş kare sonra hız hâlâ -50, karakter yükseliyor.',
          'Hız altıncı karede 0 oluyor. `v < 0` artık tutmadığı için yedinci kare yok.',
        ],
      ],
      [
        'Çıkarken 1, tepeye yakınken 0.5, düşerken 2. 20 ilk şarta uyduğu için düşüş kontrolüne hiç gelmez.',
        [
          "20 düşüş hızı ama 50'den küçük. Önce tepe şartına bakılıyor.",
          'Çıkış ile inişi karıştırmışsın. Eksi hız yukarı gider.',
        ],
      ],
      [
        "Hız önce 850 olur, sonra 900'de durur. `min` sınırın geçilmesine izin vermez.",
        [
          "Üç kez 150 eklersen 1150 eder. Ama `min` her turda sonucu 900'e indiriyor.",
          '1000, ikinci turda sınır olmasaydı çıkacak sayı.',
        ],
      ],
      [
        "İlk şart tuttuğu için `elif`'e bakılmaz. Tepe çarpanını istiyorsan o şartı başa almalısın.",
        [
          '20 tepe şartına da uyuyor ama ilk şart tutunca ona sıra gelmiyor.',
          '1.0 başlangıç değeri. `vy > 0` tuttuğu için değişti.',
        ],
      ],
    ],
    h: [
      [
        "Karakter yukarı gidecek. Godot'da yukarı giden hızın işareti nedir?",
        "Godot'da y aşağı doğru artar. Yukarı gitmek için hız eksi olmalı.",
        '400.0',
      ],
      [
        '`2.0 * h / t * t` işlemini soldan sağa, adım adım yap. `t` sonuçta kalıyor mu?',
        "Parantez olmayınca önce `t`'ye bölünür, sonra `t` ile çarpılır. Süre hesaptan tamamen düşer.",
        '200.0',
      ],
      [
        '21 ile 60 tam sayı. GDScript iki tam sayıyı bölünce küsurata ne yapar?',
        'İki tam sayıyı bölünce küsurat atılır, 21 / 60 sıfır olur. Birini ondalıklı yazman yeter.',
        '0',
      ],
      [
        'Çarpan 2 karakter düşerken gelmeli. Düşen karakterin `vy` değeri artı mı, eksi mi?',
        'Düşerken dikey hız artıdır. Şart ters olunca çıkış ağırlaşır, karakter alçak zıplar.',
        '2.0 1.0',
      ],
      [
        '300 sınırın altında, olduğu gibi kalmalıydı. Neden 900 oldu?',
        "Üst sınır için `min` gerekir. `max` kullanırsan yavaş düşen karakter de 900'e fırlar.",
        '900.0 1500.0',
      ],
      [
        "-300 ile hızla çıkan karakter tepede sayılıyor. -300 ile 50'yi karşılaştırınca hangisi küçük?",
        "-300 da 50'den küçüktür, oysa karakter hızla çıkıyor. Hızın büyüklüğüne bakmak için `abs` kullan.",
        'true true',
      ],
    ],
    g: [
      [
        'Yerçekimi `g`, ilk hız `v` ise karakter kaç piksel yükselir? `height` bunu döndürsün. Formül: hızın karesi bölü (2 × `g`).',
        'Karesini almak için hızı kendisiyle çarp. Bölünecek kısmı parantez içine al.',
      ],
      [
        "Karakter `height` piksel zıplıyor. `tiles_needed` bu yükseklikle en fazla kaç tile'a çıkabileceğini döndürsün. Bir tile 32 piksel, yarım tile sayılmaz.",
        '100 pikselde 3 tam tile var, artan 4 piksel sayılmaz. Bölmeden sonra küsuratı nasıl atarsın?',
      ],
      [
        '`h` piksel zıplayan karakter toplam kaç saniye havada kalır? `in_air` bunu döndürsün. Tepeden düşüş `sqrt(2 * h / g)` sürer, çıkış da o kadar.',
        'Formül yolun sadece yarısını veriyor. Çıkışı da katman gerekiyor.',
      ],
      [
        "`multiplier` yerçekimi çarpanını seçsin. Hızın büyüklüğü 50'den küçükse ve tuş basılıysa `0.5`, değilse düşerken `2.0`, çıkarken `1.0` döndürsün.",
        'Tepeyi yeni geçen karakter hem tepede hem düşüyor. Hangi şarta önce bakmalısın?',
      ],
      [
        '`h` pikselden düşmek kaç saniye sürer? `fall_time` bunu döndürsün. Yerçekimi `g * multiplier`, süre `sqrt(2 * h / yerçekimi)`.',
        'Önce çarpılmış yerçekimini bul, sonra formülde onun yerine koy.',
      ],
      [
        '`step` bir karelik yerçekimini hıza eklesin: `acceleration * delta`. Sonuç `max_value` değerini geçmesin.',
        'Önce yeni hızı hesapla. Yeni hız ile sınırdan küçük olanı hangi fonksiyon verir?',
      ],
    ],
  });

  YENIDEN('esneme', {
    b: {
      s: 'Karakter zıplarken lastik gibi uzasın istedin ve boyunu 1,3 katına çıkardın. Oyuncular "zıplayınca büyüyor" dedi. Ne eksik?',
      o: ['Boyu uzarken eninin daralması', 'Eninin de 1,3 katına çıkması', 'Boyunun daha az, 1,1 kat uzaması'],
      n: [
        'O zaman her yönden büyür. Oyuncuların şikâyeti tam da bu.',
        'Daha az büyür ama yine büyür. Eni hâlâ aynı duruyor.',
      ],
      a: 'Bir lastiği çekince uzar ama incelir de. Sadece boyu uzarsa karakter büyümüş görünür. En ile boyu çarpınca hep 1 çıkarsa esnemiş görünür.',
    },
    k: `**Squash and stretch**, karakterin hareket ederken ezilip uzamasıdır. Çizgi filmlerde çok kullanılır: lastik top yere vurunca yassılır, zıplarken uzar.

Oyunda da zıplamanın başladığı ve bittiği an böyle daha belirgin olur. Karakter yerden kalkarken bir an uzar, yere değince bir an ezilir.

Sahne bunun için [[stretch]] adında bir [[Vector2]] okuyor. [[x]] karakterin enini, [[y]] boyunu değiştirir. [[(1, 1)]] normal halidir, bunu kısaca [[Vector2.ONE]] diye de yazabilirsin.

### En ile boy birlikte değişir

Boyu uzuyorsa eni daralmalı, yoksa karakter sadece büyümüş görünür. Bunu sağlamak için ikisinin çarpımını 1'de tut:

~~~
var wide = Vector2(2.0, 0.5)
print(wide.x * wide.y)    # 1.0
~~~

Bu karakterin eni iki katına çıkmış, boyu yarıya inmiş. Yayılıp ezilmiş görünür. Daha hafif bir ezilme için eni 1,25, boyu 0,8 yapabilirsin, çarpımları yine 1 eder.

### Çabuk toparlansın

Esneme kısa sürmeli. Karakter yarım saniyeyi geçmeden [[(1, 1)]] olmazsa sürekli şekli bozuk görünür. Bunun için her karede normale biraz yaklaştıracaksın. [[lerp]] yeni değeri sana verir ama [[stretch]] değişkenini kendisi değiştirmez, sonucu geri atamayı unutma.

### İnişin hızını kaçırma

Yere ne kadar hızlı inersen o kadar ezileceksin. Ama [[move_and_slide()]] karakter yere değince dikey hızı sıfırlar. İnişte [[velocity.y]] değerine bu satırdan sonra bakarsan 0 bulursun, o yüzden hızı önceden sakla.

Hitbox değişmez, sadece resim esner. Başlamadan **Efektsiz / Efektli** düğmesiyle ikisini de dene ve özellikle ayağın yere değdiği ana bak.`,
    c: [
      [
        'En, 1 bölü boy olduğu için çarpımları hep 1 çıkar. Karakter esner ama büyümez.',
        [
          '1.25 sadece boyu. Ekrana en ile boyun çarpımı yazılıyor.',
          '0.80 sadece eni. Onu bir de boyla çarpman gerekiyor.',
        ],
      ],
      [
        'Bir uzun kare ile iki yarım kare aynı yere varır. `exp` bu yüzden kullanılıyor.',
        [
          'İkinci adım yolun kalanından alıyor. İki adımı birlikte hesaplarsan toplam aynı çıkar.',
          '`is_equal_approx` bir sayı vermez, iki sayı eşit mi diye bakar.',
        ],
      ],
      [
        "`min` oranı 1'de tutar. Ne kadar hızlı düşersen düş, en 1.4 katını geçmez.",
        [
          "1800 / 900 = 2 eder ama `min` bunu 1'e indiriyor.",
          '0.4 en fazla ne kadar genişleyeceği. Üstüne normal en, yani 1 ekleniyor.',
        ],
      ],
    ],
    h: [
      [
        '`lerp` satırı çalıştıktan sonra yeni değer nerede duruyor?',
        '`lerp` yeni bir vektör döndürür. Bir yere atamazsan karakter hiç toparlanmaz.',
        '1.5',
      ],
      [
        'Karakterin eni 1.25 oluyor. Çarpım 1 çıksın diye boyu kaç olmalı?',
        'İkisi birden büyüyünce karakter ezilmez, büyür. Boyu 1 bölü en olmalı.',
        '1.56',
      ],
      [
        'Karakter bir kez indi, sonra iki kare yerde durdu. `was_on_floor` ne işe yarıyor?',
        'Yerde durduğun her kare iniş sayılmaz. Bu karede yerdeysen ve önceki karede havadaysan inmişsindir.',
        '3',
      ],
    ],
    g: [
      [
        'Karakter yere inince ezilsin. `squashed` ezilmiş ölçeği döndürsün: en `1 + amount` olsun, boy ise en ile çarpımı 1 kalacak kadar kısalsın.',
        "Önce eni bir değişkene yaz. 1'i ona bölersen ne bulursun?",
      ],
      [
        '`frames` listesindeki her eleman, karakterin o karede yerde olup olmadığını söylüyor. `landing_count` karakterin havadan yere kaç kez indiğini döndürsün. İlk karede zaten yerdeyse onu sayma.',
        'İnişi görmek için iki kareye bakman gerekiyor: şimdiki ve bir önceki. İlk karenin öncesi yok.',
      ],
      [
        "`recover` karakterin ölçeğini `(1, 1)`'e yaklaştırsın. Kamera dersindeki `exp`'li yumuşatmayı kullan, hızı `speed` olsun.",
        'Oran `1.0 - exp(-speed * delta)`. `lerp` bu oranla nereden nereye gitmeli?',
      ],
    ],
  });

  YENIDEN('vurus', {
    b: {
      s: 'Kılıç aynı, hasar aynı. A\'da kılıç değiyor ve oyun akıp gidiyor. B\'de kılıç değince her şey 0,06 saniye donuyor. Oyuncular hangisine "daha güçlü" der?',
      o: [
        "B'ye, kısa duruş darbeyi hissettiriyor",
        "A'ya, hiç durmadığı için daha sert geliyor",
        'Fark etmezler, 0,06 saniye çok kısa',
      ],
      n: [
        "A'da kılıç düşmanın içinden bir şey olmamış gibi geçer. Darbenin olduğu anı gösteren bir şey yok.",
        'Durduğunu söyleyemeyebilirler ama dört kare hissedilir. Vuruş farklı gelir.',
      ],
      a: '0,06 saniye dört kare kadar sürer. Oyuncu çoğu zaman durduğunu fark etmez ama vuruşu daha güçlü hisseder. Buna hit stop denir. Yeter ki donma sırasında basılan tuş kaybolmasın.',
    },
    k: `**Hit stop**, vuruş anında oyunun çok kısa bir süre donmasıdır. Dövüş oyunlarında çok kullanılır ve oyuncuya vuruşun yerini bulduğunu hissettirir.

Yanına bir de parlama ekleyeceksin. Donma vuruşun ne zaman olduğunu, parlama ise kime vurduğunu gösterir.

Sahne bunun için iki sayı okuyor:

- [[freeze_left]]: 0'dan büyükken düşmanlar, particle'lar ve kamera durur.
- [[flash_left]]: 0'dan büyükken son vurulan şey beyaz çizilir.

### İkisi de birer sayaç

Dash'teki gibi saniye sayarlar. Bir olay sayacı doldurur, geçen süre onu azaltır. Aynı şekilde iki saniye açık kalan bir kapı yazabilirdin:

~~~
var open_left = 0.0

func open_door():
    open_left = 2.0

func _physics_process(delta):
    open_left -= delta
~~~

[[open_door()]] çağrılınca sayaç 2 olur. Her karede geçen süre çıkar ve iki saniye sonra sayaç biter. Kapı, sayaç 0'dan büyükken açıktır.

Donma ve parlama sürelerini kısa tut. **0.04 ile 0.1 saniye** arası çoğu vuruşa yeter.

### Sık yapılan hata

Donma sürerken hareket kodunu atlayacaksın. Sayacı azaltan satırı da onunla birlikte atlarsan sayaç hiç azalmaz. Süre dolmaz ve oyun donmuş kalır.`,
    c: [
      [
        "Sayaç 0.03, 0.01 ve sonra 0'ın altına iner. Üçüncü karede biter.",
        ['İki kare sonra hâlâ 0.01 saniye var, döngü bir kez daha çalışır.', 'Her karede 0.01 değil, 0.02 azalıyor.'],
      ],
      [
        '`=` süreyi baştan verir, üstüne eklemez. Dört vuruş da olsa oyun 0.06 saniye durur.',
        ['0.24 için `+=` yazılması gerekirdi.', 'Bu kodda sayacı azaltan bir satır yok, son verilen süre duruyor.'],
      ],
      [
        'Sayaç doluyken fonksiyondan erken çıkılır. 0 olunca hareket kodu yeniden çalışır.',
        ['İkinci çağrıda sayaç 0. `> 0` şartı 0 için tutmaz.', 'İlk çağrıda 0.03 saniye var, yani donma sürüyor.'],
      ],
    ],
    h: [
      [
        'Beş vuruş arka arkaya geldi. Her biri sayaca ne yapıyor?',
        'Süreyi eklersen beş vuruş oyunu 0.3 saniye dondurur. Sayaca her vuruşta 0.06 vermek yeter.',
        '0.3',
      ],
      [
        '`x` beş adımda da arttı, yani karakter hiç durmadı. Sayaç 0.05 iken hangi satırlar çalışıyor?',
        "Sayaç 0'dan büyükken beklemek gerekir. Şart ters olunca oyun hiç donmaz.",
        '5',
      ],
      [
        'Tuşa basıldığı karede `buffer` sırayla hangi değerleri alıyor?',
        'Tampon her karede sıfırlanırsa basış aynı karede unutulur. Yavaş yavaş azalmalı ki donma bitince hâlâ geçerli olsun.',
        'false',
      ],
    ],
    g: [
      [
        'Vuruş anında karakter yerinde dursun. `move_forward`: donma sürüyorsa `x` aynı kalsın, bittiyse `speed` hızıyla bir kare ilerlesin.',
        "Donma sürerken `freeze_left` 0'dan büyüktür. Bir karelik yol, hız ile hangi sayının çarpımı?",
      ],
      [
        'Ağır vuruş oyunu daha uzun dondursun. `freeze_time_for` hasar başına 0.01 saniye versin ama sonuç en az 0.02, en çok 0.12 olsun.',
        'Önce çarp, sonra sonucu iki sınırın arasında tut. `clampf` ikisini birden yapar.',
      ],
      [
        "`decrease` sayacı `delta` kadar azaltsın ve yeni değeri döndürsün. Sayaç 0'ın altına inmesin.",
        'Çıkarma sonucu eksiyse yerine 0 gelmeli. İki sayıdan büyüğünü hangi fonksiyon verir?',
      ],
    ],
  });

  YENIDEN('travma', {
    b: {
      s: 'Her darbenin 0 ile 1 arasında bir gücü var. Ekran bu gücün karesi kadar sallanıyor. Gücü 1 olan bomba ekranı 25 piksel kaydırıyor. Gücü 0,2 olan bir çarpma kaç piksel kaydırır?',
      o: ['1 piksel', '5 piksel', '12 piksel', '25 piksel'],
      n: [
        '25 × 0,2 = 5 eder ama gücün karesini almayı atladın.',
        "Gücü 0,5 olsaydı bile 6 piksel kadar kayardı. 0,2'nin karesini hesapla.",
        '25 piksel bombanınki. Çarpmanın gücü çok daha az.',
      ],
      a: "0,2 × 0,2 = 0,04 eder. 25 pikselin 0,04'ü de 1 piksel. Karesini alınca küçük darbeler ekranı neredeyse hiç oynatmaz, bomba ise iyice sallar.",
    },
    k: `**Trauma**, ekranın ne kadar sallanacağını tutan bir sayıdır. 0 ile 1 arasında değişir. Kamera dersinde ekranı sahne sallıyordu, bu derste sallamayı sen yazacaksın.

Karakter dikene basınca trauma artar ve ekran sarsılır. Yeni bir darbe gelmezse trauma kendi kendine azalır, ekran da durulur.

### Sayıyı sınırda tutmak

Darbeler üst üste gelince trauma 1'i geçmemeli, azalırken de 0'ın altına inmemeli. İlki için [[min]], ikincisi için [[max]] kullanılır. Can puanında da aynı iş yapılır:

~~~
print(min(90 + 20, 100))    # 100
print(max(10 - 20, 0))      # 0
~~~

[[min]] iki sayıdan küçüğünü verdiği için sonuç 100'ü geçemez. [[max]] büyüğünü verir, sonuç da 0'ın altına inemez.

### Neden karesi alınıyor?

Ekran, trauma'nın **karesi** kadar kayar:

- Trauma 1 iken ekran tam güçle sallanır.
- 0.5 iken gücün dörtte biri kalır.
- 0.2 iken yüzde 4'ü kalır, ekran neredeyse hiç oynamaz.

Böylece küçük çarpmalar rahatsız etmez. Sarsıntı biterken de birden kesilmez, yumuşakça durur.

### Rastgele yön

[[randf_range(-5.0, 5.0)]] her çağrıldığında -5 ile 5 arasında başka bir sayı verir. Eksi ve artı sayılar birlikte çıkabildiği için ekran iki yana da kayabilir.

### Sarsıntı ayarı

Ekran sallanınca bazı oyuncuların midesi bulanır. Bu yüzden son adımda oyuncunun sarsıntıyı azaltabileceği ya da kapatabileceği bir ayar ekleyeceksin. Ayar sadece görüntüyü değiştirmeli, alınan hasar aynı kalmalı.`,
    c: [
      [
        'Trauma yarıdayken ekran dörtte bir güçle sallanır. Küçük darbeler bu yüzden rahatsız etmez.',
        [
          "0.5 trauma'nın kendisi. Bir de kendisiyle çarpılıyor.",
          '1.0 için toplaman gerekirdi. Buradaki işaret çarpma.',
        ],
      ],
      [
        'İki turda 0 olur. Üçüncü turda `max` eksiye inmesine izin vermez.',
        [
          'Çıkarma eksi verir ama `max` onun yerine 0.0 alır.',
          '0.25 ilk turdan sonraki değer. Döngü üç kez çalışıyor.',
        ],
      ],
      [
        "Toplam 1.25 ederdi, `min` onu 1'de tutar.",
        [
          "Üç darbenin toplamı bu. `min` ise 1.0'ı geçirmiyor.",
          '0.5 sadece son darbe. Her darbe öncekilerin üstüne ekleniyor.',
        ],
      ],
    ],
    h: [
      [
        'Beş darbeden sonra trauma 2.5 oldu ama en fazla 1 olabilir. Bu sınır kodda yazıyor mu?',
        "Sınır olmazsa beş patlama trauma'yı 2.5 yapar. Karesi de alınınca ekran 6 kat sallanır.",
        '2.5',
      ],
      [
        "Yarım trauma'nın gücü dörtte bir olmalıydı. 0.5'in iki katı kaç, karesi kaç?",
        'İki katı ile karesi karışmış. Karesini almak 0 ile 1 arasındaki sayıları küçültür.',
        '1.0',
      ],
      [
        'İlk çağrıda çıkarma 0.5 veriyor. Sonra bu 0.5 ile 0.0 arasından hangisi seçiliyor?',
        "0'ın altına inmesin istiyorsan `max` gerekir. `min` küçüğünü seçtiği için trauma hemen kayboluyordu.",
        '0.0 -0.4',
      ],
    ],
    g: [
      [
        "`power` ekranın kaç piksel kayacağını döndürsün: trauma'nın karesi × en büyük kayma × oyuncunun ayarı.",
        "Karesini almak için trauma'yı kendisiyle çarp. En büyük kayma `slide`, oyuncunun ayarı `setting` içinde.",
      ],
      [
        'Uzaktaki patlama ekranı daha az sallasın. `explosion` trauma değerini döndürsün: patlama yanı başındaysa 1, 400 piksel ve ötesinde 0, arada düz azalsın.',
        "200 pikselde trauma 0.5 olmalı. Uzaklık 400'ün kaçta kaçı? 400'den sonra eksiye inmemesine de dikkat et.",
      ],
      [
        "`accumulate` listedeki darbeleri sırayla toplasın ve son trauma değerini döndürsün. Trauma hiçbir an 1'i geçmesin.",
        "Trauma 0'dan başlar. Her darbeyi ekledikten sonra sonucun 1'i geçip geçmediğine bak.",
      ],
    ],
  });

  YENIDEN('butce', {
    b: {
      s: "En sevdiğin efekti her şeye bağladın. Para alınca da kutu kırılınca da ekran sallanıyor. Yirmi dakika sonra oyuncu boss'u yendi ve aynı efekt geldi. Ne hisseder?",
      o: ['Pek bir şey, onu yüz kez gördü', 'Büyük heyecan, en güçlü efekt bu', 'Rahatlık, efekt ona tanıdık geliyor'],
      n: [
        "Efekt güçlü ama para alınca da aynısı geliyordu. Boss'u ayıran bir şey yok.",
        "Tanıdık gelir ama boss'u yenmek bir kutu kırmak gibi geçer.",
      ],
      a: 'Oyuncu o efekti belki yüz kez gördü, artık heyecanlanmıyor. Büyük efekti büyük anlara sakla. Bu derste efektlere bir bütçe vereceksin: sık olan şeyler az harcayacak, önemli olanlar çok.',
    },
    k: `**Efekt bütçesi**, kısa sürede ne kadar efekt çıkabileceğini sınırlayan bir sayıdır.

Elinde dört efekt var: esneme, donma, parlama ve sarsıntı. Para alınca da hedef kırılınca da dördünü tam güçle çalıştırırsan oyuncu hangisinin önemli olduğunu anlamaz.

Bütçeyi para gibi harcarsın:

- Para almak gibi sık olaylar az harcar.
- Hedefi kırmak gibi önemli olaylar çok harcar.
- Bütçe azaldıkça efektler küçülür. Zamanla yeniden dolar.

Bütçe 1.0 iken bir olay 0.7 isterse hepsini alır ve geriye 0.3 kalır. Hemen ardından gelen olay 0.5 istese de 0.3 alır, çünkü elde o kadar var.

### Tek fonksiyon

Bütün efektleri [[effect(power)]] fonksiyonuna koyacaksın. Olaylar sadece ne kadar önemli olduklarını söyler, hangi efektlerin çıkacağını bu fonksiyon seçer. Oyunda bir de kapı olsaydı şöyle yazardın:

~~~
func door_opened():
    effect(0.3)
~~~

Kapının kodu sarsıntıyı ya da donmayı bilmez. Yarın efektleri değiştirmek istersen yalnızca [[effect]] fonksiyonuna dokunursun.

Kod uzun görünebilir ama alt yarısı önceki derslerin aynısı. Sen üst kısımda çalışacaksın. Tek istisna bütçenin dolması: her saniye biraz dolacağı için o satır [[_physics_process]] içinde olmalı.

### Dene

Bütçe çalışınca art arda para topla ve hemen ardından hedefi kır. Sonra biraz bekleyip bir hedef daha kır. İki kırılma arasında ne fark görüyorsun?`,
    c: [
      [
        "İlk istek 0.5 harcar ve geriye 0.5 kalır. İkincisi 0.75 istese de elde kalan 0.5'i alır.",
        ['0.75 istenen güç. Bütçede o kadar kalmamıştı.', '0.25, isteğin karşılanamayan kısmı. Verilen güç 0.5.'],
      ],
      [
        "`if`'ler ayrı ayrı yazılmış. Güç arttıkça öncekilerin üstüne yenisi eklenir.",
        [
          'Liste boş başlamıyor, `"squish"` baştan içinde.',
          "0.9 hem 0.2'den hem 0.4'ten büyük. İki şart da tutuyor ve ikisi de ekliyor.",
        ],
      ],
      [
        "Bütçe iki karede dolar. Ondan sonra `min` 1.0'ı geçmesine izin vermez.",
        [
          'On kez 0.25 eklersen 3.0 eder. Ama `min` her karede sınırı uyguluyor.',
          '0.75 ilk karedeki değer. Döngü on kez çalışıyor.',
        ],
      ],
    ],
    h: [
      [
        'İlk istekten sonra `budget` kaç kalmalıydı? Değişkenin gerçekten değişip değişmediğine bak.',
        'Çıkarma yapılıyor ama sonuç hiçbir yere yazılmıyordu. Bütçe hiç bitmediği için bütün efektler tam güçte oynar.',
        '0.75 0.75',
      ],
      [
        'Yavaş iniş 0.25 almalıydı. 0.25 ile 0.5 arasından hangisi seçilmiş?',
        'En fazla 0.5 olsun istiyorsan `min` gerekir. `max` ile en hafif iniş bile 0.5 alır.',
        '0.5 4.0',
      ],
      [
        '0.9 için şartları yukarıdan aşağıya dene. İlk hangisi tutuyor?',
        "0.9 da 0.2'den büyük, o yüzden ilk şartta kalıyordu. Şartların yerini değiştirip 0.6'yı başa almak da olurdu.",
        'küçük orta',
      ],
    ],
    g: [
      [
        'Efektler sırayla güç istiyor. `given`: her istek kalan bütçeden alabildiği kadar alsın, bütçe bitince 0.0 alsın. Verilen güçleri bir listede, aynı sırayla döndür.',
        'Döngüde her istek için iki iş var: ne kadar verebileceğini bul, verdiğini bütçeden düş.',
      ],
      [
        'Aynı karede birkaç olay oldu ama sadece en güçlüsü oynasın. `events` sözlüğünde olayların adları ve güçleri var. `most_important` en güçlü olayın adını döndürsün, sözlük boşsa `""`.',
        'Şimdiye kadarki en büyük gücü ve onun adını iki ayrı değişkende tut.',
      ],
      [
        'Aynı efekt üst üste oynadıkça zayıflasın. `repeat_power` bu tekrarın gücünü döndürsün: 1. tam güç, 2. yarısı, 3. üçte biri.',
        'Yarısı ikiye, üçte biri üçe bölmek demek. Kaçıncı tekrar olduğu `index_of` içinde.',
      ],
    ],
  });

  YENIDEN('okunur', {
    b: {
      s: "Oyuncular aynı slime'a çarpıp duruyor. Slime yavaş, yeri de hep aynı. Kendisi koyu yeşil, arkasında da koyu yeşil ağaçlar var. Önce neyi değiştirirsin?",
      o: [
        "Slime'ın ya da ağaçların ışığını",
        "Slime'ın hızını, biraz daha yavaş olsun",
        'Karakterin canını, biraz daha çok olsun',
      ],
      n: [
        'Slime zaten yavaş. Yavaşlasa da ağaçların önünde görünmez.',
        "Oyuncu daha geç ölür ama slime'a yine çarpar.",
      ],
      a: 'Slime ağaçlara karışıyor, oyuncular onu ancak çarpınca fark ediyor. Aralarındaki ışık farkını açarsan önceden görürler. Bu derste o farkı ölçeceksin.',
    },
    k: `**Kontrast**, iki rengin parlaklıklarının birbirinden ne kadar ayrıldığını söyleyen sayıdır. Kontrast düşükse şekiller birbirine karışır.

Bu derste her katmanın tek bir ışık değeri var. 0 siyah, 1 beyaz:

- [[SKY]]: gökyüzü
- [[DECOR]]: ağaçlar ve zemin
- [[HERO]], [[SLIME]], [[COIN]]: karakter, slime ve para

### Kontrast nasıl hesaplanır?

Açık olana 0.05 ekle, koyu olana da 0.05 ekle, sonra birinciyi ikinciye böl.

Başlangıçta [[SLIME]] 0.12, [[DECOR]] ise 0.1. Hesap 0.17 / 0.15, yani yaklaşık 1,13 eder. Sonuç 1 olsaydı ikisi aynı parlaklıkta olurdu, demek ki slime ağaçların önünde neredeyse kayboluyor. Siyahla beyaz arasında ise 21 çıkar.

Bölmede açık olan hep üstte durmalı. Hangi değerin açık olduğunu iki fonksiyonla bulabilirsin:

~~~
print(max(3, 8))    # 8, büyük olan
print(min(3, 8))    # 3, küçük olan
~~~

### Göz testini kullan

Göz testi sahneyi yarım saniye gösterip kapatır. Yerini seçemediğin şeyi bul ve önce onun değerini ya da arkasındakini değiştir. Her seferinde tek bir sayıyı değiştirip testi tekrarlarsan neyin işe yaradığını görürsün.

### Renk tek başına yetmez

Bazı oyuncular kırmızıyla yeşil gibi renkleri birbirinden ayıramaz. Son adımda her şeye rengin yanında bir de şekil vereceksin, böylece tehlike **Renksiz** görünümde de anlaşılacak.`,
    c: [
      [
        "İlkinde 1.0 / 0.1 çıkıyor, yani 10. İkincisi 1'i biraz geçiyor.",
        [
          'Aralarındaki fark büyük olan ilk çift: 0.95 neredeyse beyaz, 0.05 neredeyse siyah.',
          '0.5 ile 0.4 birbirine çok yakın. Kontrastları 1.2 kadar.',
        ],
      ],
    ],
    h: [
      [
        'Kontrast 7, yani sınırın üstünde. Kod buna neden "görünmez" diyor?',
        'Kontrast büyüdükçe görmek kolaylaşır. Karşılaştırma ters yazılmıştı.',
        'false',
      ],
    ],
    g: [
      [
        'Haritadaki her türün bir rengi olsun. `color_of(kind)`: `kind`, `"spike"` ise `"red"`, `"coin"` ise `"yellow"`, başka bir şeyse `"white"` döndür.',
        'İki türü ayrı ayrı yaz. İkisi de tutmazsa çalışacak satır nerede durmalı?',
      ],
    ],
    s: {
      s: 'Zeminin parlaklığı 0,20, paranın 0,90, süs çiçeklerinin 0,85. Oyuncular süslere koşuyor, paraları kaçırıyor. Tek bir şeyi değiştirebilirsin. Hangisini seçersin?',
      o: ['Süsleri 0,30 yaparım', 'Parayı 1,00 yaparım', 'Zemini 0,05 yaparım', 'Para alınca çıkan sesi yükseltirim'],
      n: [
        'Süsle arası 0,15 olur. Uzaktan yine ayırt edilmez.',
        'Para da süs de zeminden daha çok ayrılır ama birbirlerine yine aynı kadar benzerler.',
        'Ses para alınınca çalar. Oyuncu parayı daha bulamadı.',
      ],
      a: 'Göz önce en parlak şeye gider. Süsler geri çekilince ekranda parlayan tek şey para kalır.',
    },
    kav: {
      ne: 'Oyuncunun gözüne önce neyin, sonra neyin çarpacağını seçmek. Bunu en çok ışık farkıyla kurarsın.',
      ara: 'Bir oyunun ekran görüntüsüne gözünü kısıp bak. Hâlâ seçebildiğin ilk şey ne?',
    },
  });

  YENIDEN('sesler', {
    b: {
      s: 'Boss saldırmadan önce bir uyarı sesi veriyor. Tam o anda dört para, iki vuruş ve ayak sesleri de çalıyor. Oyuncu uyarıyı duymuyor. Ne yaparsın?',
      o: ['O anda daha az ses çalarım', 'Uyarıyla birlikte her sesi açarım', 'Uyarı sesini iki kez çalarım'],
      n: [
        'Hepsi birden yükselir. Uyarı yine öbür seslerin altında kalır.',
        'İkincisi de aynı kalabalığa denk gelir. Geç duyulan uyarı da oyuncuya kaçacak zaman bırakmaz.',
      ],
      a: 'Uyarı çalıyor ama öbür sesler onu bastırıyor. Hepsini açarsan aralarındaki fark değişmez. Bu derste oyuna hangi sesin önemli olduğunu öğreteceksin.',
    },
    k: `Oyunda bir anda on ses birden istenebilir. Hepsini çalarsan önemli olan arada kaybolur. Bu yüzden oyun hangi seslerin çalacağını ve ne kadar yüksek çalacağını seçer.

Bu derste iki fonksiyon var:

- [[choose(sounds)]]: O anda çalınmak istenen seslerin listesini alır, gerçekten çalacak olanları döndürür.
- [[volume(sound, playing)]]: Bir sesin ne kadar yüksek çalacağını verir. 1.0 normal, 0.0 sessiz demek. [[playing]] o anda çalan seslerin listesidir.

### Listelerle ilgili üç hatırlatma

~~~
var bag = ["key", "potion", "potion"]
print(bag.has("key"))    # true
bag.erase("potion")      # ilk iksiri siler
print(bag.size())        # 2
~~~

- [[has(x)]]: [[x]] listede varsa [[true]] verir.
- [[erase(x)]]: Listedeki ilk [[x]] değerini siler. Aynısından bir tane daha varsa o kalır.
- [[size()]]: Listede kaç eleman olduğunu verir.

### Yer kalmayınca

[[MAX_SOUNDS]] aynı anda en çok kaç ses çalacağını, [[PRIORITY]] ise her sesin ne kadar önemli olduğunu söyler. Sınır aşılınca listeden önemi en düşük olan çıkmalı. Kod listenin başındakini ya da sonundakini atarsa bazen uyarıyı atar.

### Önemli ses çalarken

Önemli bir ses çalarken öbürlerini geçici olarak kısmaya **ducking** denir. Kısılan sesler susmaz, geride kalır. Oyuncu parayı aldığını yine duyar ama uyarıyı kaçırmaz.

Her adımdan sonra sahneyi yeniden dinle. Uyarının kaçıncı vuruşta geldiğini daha rahat buluyor musun? Sesin kapalıysa da ders çalışır, sahne bitince çalan sesleri tabloda görürsün.`,
    c: [
      [
        'Listede olmayan tek ses `"step"` idi, sadece o eklendi.',
        [
          'Beş çıkması için hepsinin eklenmesi gerekirdi. `"coin"` ile `"hit"` zaten listedeydi.',
          'Başta iki ses vardı ama `"step"` listede yoktu, eklendi.',
        ],
      ],
    ],
    h: [
      [
        'Boss çalmıyor, sadece para var. İki şarttan hangisi tutuyor?',
        '`or` olunca boss çalmasa da para kısılıyordu. Kısmak için iki şartın birlikte tutması gerekir.',
        '0.3',
      ],
    ],
    g: [
      [
        'İki ses aynı anda istendi, yüksek olanı bul. `loudest(a, b)`: `a` ve `b` birer sözlük. `volume` değeri büyük olanın `name` değerini döndür. Eşitse `a` kazansın.',
        "`b` sadece `a`'dan daha yüksekse kazanır. Eşitlikte ne olduğuna dikkat et.",
      ],
    ],
    s: {
      s: 'Oyunun aynı anda en çok dört ses çalabiliyor. Şu an müzik, uzaktaki bir patlama, yanındaki bir patlama ve "canın az" uyarısı çalıyor. Arkandan bir düşman yaklaşıyor. Onun adım sesine yer açmak için hangisini kesersin?',
      o: ['Uzaktaki patlamayı', 'Müziği', '"Canın az" uyarısını', 'Hiçbirini, adım beklesin'],
      n: [
        'Müzik birden kesilince oyuncu hemen fark eder. Uzak patlamanın yokluğunu duymak çok daha zor.',
        'Oyuncu o sese göre kaçıp kaçmayacağına karar veriyor.',
        'Oyuncunun hemen dönmesi gerekiyor. En acil ses o.',
      ],
      a: 'Her sese şunu sor: Oyuncu bunu duymazsa ne kaybeder? Uzaktaki patlama ona bir şey yaptırmıyor.',
    },
    kav: {
      ne: 'Aynı anda çok ses istenince hangisinin çalacağını önem sırasıyla seçmek. Önemli ses çalarken öbürlerini kısmaya ducking denir.',
      ara: 'Kalabalık bir dövüşte gözünü kapat. Hangi sesi hâlâ duyuyorsun?',
    },
  });

  YENIDEN('agirlik', {
    b: {
      s: 'Dev bir savaşçı yapıyorsun. Tam hıza çıkması 0,1 saniye sürüyor. Testçiler "kocaman ama tüy gibi" diyor. Hangi değişiklik onu daha ağır hissettirir?',
      o: ['Tam hıza 0,5 saniyede çıkması', 'En yüksek hızının yarıya inmesi', 'Boyunun bir buçuk katına çıkması'],
      n: [
        'O hıza yine bir anda çıkar. Ağır görünmez, sadece yavaş biri olur.',
        'Testçiler zaten "kocaman" diyor. Tüy gibi gelen şey hareketi.',
      ],
      a: 'Ağır biri geç kalkar, geç durur ve hızlı iner. Tam hıza çıkması uzayınca oyuncu her adımda bu ağırlığı hisseder. En yüksek hızı düşürmek ise onu sadece yavaşlatır.',
    },
    k: `**Ağırlık hissi**, karakterin oyuncuya ne kadar ağır ya da hafif geldiğidir. Bunu en çok hızlanma, durma ve düşme süreleri belirler.

İki karakterin en yüksek hızı aynı olabilir. Biri o hıza ilk adımda çıkar ve hafif görünür, öteki uzun bir mesafede hızlanır ve ağır görünür.

Bu derste görüntü ve kod aynı kalacak, sadece beş sayıyı değiştireceksin:

- [[SPEED]]: En yüksek hız.
- [[ACCELERATION]]: Karakterin o hıza ne kadar çabuk çıktığı ve tuşu bırakınca ne kadar çabuk durduğu.
- [[HEIGHT]]: Kaç piksel zıpladığı. Bir tile 32 piksel.
- [[DURATION]]: Tepeye kaç saniyede vardığı.
- [[FALL_MULTIPLIER]]: İnerken yerçekiminin kaç katına çıktığı. Çıkışı etkilemez.

### Süreleri hesapla

Görevlerde süreler yazıyor. Tam hıza çıkma süresini bulmak için hızı ivmeye böl:

~~~
print(230.0 / 1800.0)    # yaklaşık 0.13
~~~

Başlangıçtaki karakter tam hıza 0,13 saniyede çıkıyor. Hızı artırıp ivmeye dokunmazsan bu süre de uzar.

Havada kalma süresi çıkış ile inişin toplamıdır. [[FALL_MULTIPLIER]] 1 iken ikisi eşit sürer, yani [[DURATION]] 0.38 ise karakter havada 0.76 saniye kalır. İniş süresi çarpanın kareköküne bölünür: çarpan 4 olursa iniş 2 kat çabuk biter.

### Karşılaştır

Önce [[SPEED]] aynı kalsın, sadece [[ACCELERATION]] değerini değiştirip kalkışa ve duruşa bak. "Eski" düğmesi dersin başındaki karakteri açar. Aynı parkuru bir onunla, bir seninkiyle koş ve aynı platforma inmeyi dene.`,
    c: [
      [
        'Hız ivmeye bölünür. İlk karakter yarım saniyede hızlanır ve ağır gelir, ikincisi çok daha çevik.',
        [
          'Bölmeyi ters yapmışsın. Hız üstte, ivme altta.',
          'İvmesi 3000 olan ikinci karakter daha kısa sürede hızlanır.',
        ],
      ],
    ],
    h: [
      [
        'Süre yarım saniye. Sonuç 400 değil 800 çıkmalıydı, yani 200 kaça bölünmeliydi?',
        'Yerçekimi formülünde sürenin karesi var. Karesi unutulursa karakter seçtiğin yüksekliğe çıkmaz.',
        '400.0',
      ],
    ],
    g: [
      [
        'Bir karakterin ağır gelip gelmediğini kod söylesin. `feels_heavy(speed_up_time, fall_multiplier)`: hızlanma en az 0.3 saniyeyse ve iniş çarpanı en az 1.5 ise `true`, yoksa `false` döndür.',
        '"En az" derken sınırın kendisi de sayılır: 0.3 ve 1.5 de ağır. İki şart birlikte tutmalı.',
      ],
    ],
    s: {
      s: 'Dev robot saniyede 300 piksel hızla gidiyor, ivmesi 3000. Testçiler "oyuncak gibi" diyor. En yüksek hızı aynı kalsın istiyorsun. Neyi değiştirirsin?',
      o: [
        'İvmeyi 500 yaparım',
        'İvmeyi 6000 yaparım',
        'Yerçekimini yarıya indiririm',
        'Zıplamasını iki kat yükseltirim',
      ],
      n: [
        'Tam hıza 0,05 saniyede çıkar. Daha da hafif durur.',
        'Havada süzülür, balona benzer.',
        'Kolayca yükselen bir şey ağır görünmez.',
      ],
      a: 'Şimdi tam hıza 0,1 saniyede çıkıyor. İvme 500 olunca 0,6 saniye sürer. Oyuncu büyük bir şeyin zor kalktığını bu sürede hisseder.',
    },
    kav: {
      ne: 'Oyuncunun bir karakteri ağır ya da hafif algılaması. Bunu en çok hızlanma, durma ve düşme süreleri belirler.',
      ara: 'İki karakter seç ve sadece duruşlarına bak. Hangisi daha geç duruyor?',
    },
  });

  YENIDEN('kolonidoy', {
    b: {
      s: 'Köyde 6 kişi var. İkisi tarlada çalışıyor, dördü ormanda. Bir çiftçi günde 3 yemek çıkarıyor, herkes günde 1 yemek yiyor. Bir hafta sonra ambar ne halde?',
      o: ['Bugünküyle aynı', 'Dolup taşmış', 'Bomboş'],
      n: [
        'Dolması için her gün yenenden fazla yemek çıkması gerekirdi. İki çiftçi kaç yemek çıkarıyor?',
        'Ormandakiler yemek çıkarmıyor ama iki çiftçinin çıkardığı altı kişiye yetiyor.',
      ],
      a: 'İki çiftçi 6 yemek çıkarıyor, 6 kişi 6 yemek yiyor. Ambar aynı kalır. Köye bir kişi daha gelirse her gün 1 yemek eksilir.',
    },
    k: `Oyun ekonomisi, bir sayıya ne girdiği ve ondan ne çıktığıyla kurulur. Kaynağın girdiği yere **source**, çıktığı yere **sink** denir.

Bu derste küçük bir köyün var. Yemek için tarla source, herkesin yediği öğün sink olur. Her sabah kaç kişinin tarlaya, kaç kişinin ormana gideceğini sen seçersin. Gün bitince [[next_day]] çalışır.

- [[people]]: Köyde kaç kişi var?
- [[homes]]: Kaç ev var? Bir evde iki kişi yaşar.
- [[farmers]]: Bugün tarlada olanlar. Kalanlar odun keser.
- [[food]] ve [[wood]]: Ambardaki yemek ve odun.
- [[hungry]]: Bugün kaç kişi aç kaldı?

### Bir günü elle hesapla

Köyde 6 kişi, ambarda 4 yemek olsun. İki çiftçi üçer yemek çıkarırsa ambarda 10 yemek olur. Herkes 1 yemek yiyince geriye yine 4 kalır:

~~~
4 + 2 × 3 - 6 = 4
~~~

Yiyenleri sayarken ormandakileri unutma, onlar da yemek yiyor. Bu köyde bir çiftçiyi ormana gönderseydin ambar kaç gün dayanırdı?

### Günün sırası

[[next_day]] önce hasadı ambara ekler, sonra [[eat()]], en son [[settle()]] çalışır. Yani köyden kimin gideceğine, bugün aç kalan olup olmadığı belli olduktan sonra karar verilir.

### Sık yapılan hata

[[hungry]] dünkü sayıyı saklar. Bugün herkes doyduysa onu 0 yapmazsan köy tok olduğu halde insanlar gitmeye devam eder.`,
    c: [
      [
        'Her gün 3 giriyor, 4 çıkıyor. Ambar günde 1 azalır: 4, 3, 2.',
        [
          '5 kalması için giren ile çıkanın eşit olması gerekirdi.',
          'Yemek günde 3 azalmıyor. 4 yeniyor ama 3 de geliyor.',
        ],
      ],
    ],
    h: [
      [
        'Ambar 3 iken beş kişi yedi. `food` çıkarmadan sonra kaç oldu?',
        'Ambar -2\'ye indi. Aç kalanların sayısı bunun artı hali, yoksa köyde "eksi iki aç" oluyor.',
        '-2',
      ],
    ],
    g: [
      [
        'Bir çiftçi 3 kişi doyuruyor. `farmers_needed(people)` kimsenin aç kalmaması için en az kaç çiftçi gerektiğini döndürsün. `ceil()` yukarı yuvarlar.',
        '4 kişi için 2 çiftçi gerekir. İki tam sayıyı bölersen küsurat yuvarlamadan önce kaybolur.',
      ],
    ],
    s: {
      s: 'Çevrimiçi oyunda herkes günde 100 altın kazanıp 60 altın harcıyor. Fiyatlar her hafta yükseliyor. Hangisi oyundaki altını gerçekten azaltır?',
      o: [
        'Oyunun sattığı 3.000 altınlık bir at',
        'Oyuncuların birbirine sattığı 3.000 altınlık bir at',
        'Altın saklanan bir banka',
        'Pazarda en yüksek fiyat sınırı',
      ],
      n: [
        'Altın bir oyuncudan öbürüne geçer. Toplam aynı kalır.',
        'Altın bankada bekler. Oyuncu çekince yine pazara gelir.',
        'Etiket sabit kalır ama altın birikmeye devam eder.',
      ],
      a: 'Oyuna giren altın çıkandan fazla. Altın ancak oyunun kendisine ödenince yok olur. Oyuncular arasındaki alışveriş onu sadece gezdirir.',
    },
    kav: {
      ne: 'Bir kaynağın oyuna girdiği (source) ve oyundan çıktığı (sink) yerler.',
      ara: 'Bir oyunda para nereden geliyor, nereye gidiyor? İki listeyi yaz.',
    },
  });

  YENIDEN('kolonidongu', {
    b: {
      s: 'Köy normalde yediğinin 1,5 katını üretiyor. Aç kalanlar ise yarı güçle çalışıyor. Ambar boşaldı ve herkes bir gün aç kaldı. Ertesi gün ne olur?',
      o: ['Yine aç kalırlar', 'Toparlanırlar, normalde fazlası var', 'Karınları tam doyar, ambar boş kalır'],
      n: [
        'Fazlası tam güçle çalışırken vardı. Aç kalınca üretim yarıya iniyor.',
        "Tam doymaları için üretimin 1 kat olması gerekirdi. 1,5'in yarısı kaç?",
      ],
      a: '1,5 katın yarısı 0,75 eder, yani yemek herkese yetmez. Aç kalınca az üretirler, az üretince yine aç kalırlar. Bu derste bu döngüden çıkacak bir yol açacaksın.',
    },
    k: `**Kısır döngü** (death spiral), kötü bir şeyin kendini büyütmesidir. Oyuncu bir kez geriye düşer, geride olduğu için daha da geriye düşer.

Bu köyde artık fırtına da var. Fırtına günü tarladan hiçbir şey çıkmaz. Ambar boşsa insanlar aç kalır. Açlık ertesi günün hasadını da düşürürse hava düzelse bile köy toparlanamayabilir. Yarının havası yukarıda yazıyor, ona göre hazırlan.

### Köyün gücü

[[power()]] köyün bugün ne kadar güçlü çalıştığını söyler. [[1.0]] tam güç, [[0.5]] yarım güç, [[0.0]] hiç demek. [[next_day]] hasadı bu sayıyla çarpar.

Başlangıç kodunda hep 1.0 döndürüyor, yani açlık hiçbir şeyi değiştirmiyor.

Altı kişilik köyde iki çiftçi üçer yemek çıkarsın. Köyün yarısı açsa hasat 2 × 3 × 0.5 = 3 olur ve köyün ancak yarısına yeter. [[hungry]] bu sırada dün aç kalanların sayısını tutar, çünkü hasat bugünkü yemekten önce hesaplanır.

### Bölmeye dikkat

İki tam sayıyı bölersen GDScript kesri atar. Birini [[float()]] ile ondalıklı yaparsan kesir kalır:

~~~
print(3 / 6)           # 0
print(float(3) / 6)    # 0.5
~~~

Sınır koymak için [[max(a, b)]] işine yarayabilir, iki sayıdan büyüğünü verir.

### Döngüyü izle

İlk adımdan sonra kıtlıktaki köyü elle hesapla. Dün herkes aç kaldıysa bugünkü güç kaç? Peki yarınki? Bu iki sayı, oyuncunun neden kurtulamadığını gösterir.`,
    c: [
      [
        'Güç her gün yarıya iner: 4, 2, 1.',
        [
          '2, ikinci günün sonundaki güç. Bir gün daha var.',
          "Yarıya bölmek 8'i üç günde 0 yapmaz. Son gün 2 ikiye bölünüyor.",
        ],
      ],
    ],
    h: [
      [
        '`2 / 4` kaç eder? İkisinin de tam sayı olduğuna dikkat et.',
        'İki tam sayı bölününce kesir atıldı, 2 / 4 sıfır oldu. Köyün yarısı açken güç hiç düşmüyordu.',
        '1.0',
      ],
    ],
    g: [
      [
        "Zor durumdaki oyuncu toparlanacak zaman bulsun. `enemy_damage(player_health)`: canı 30'un altındaki oyuncuya 5, ötekilere 10 vur.",
        "Canı tam 30 olan oyuncu 10 hasar alır. Hangi karşılaştırma 30'u dışarıda bırakır?",
      ],
    ],
    s: {
      s: "Strateji oyununda ilk savaşı kaybedenin geliri maç sonuna kadar %30 düşüyor. İlk savaşı kaybedenlerin %90'ı maçı da kaybediyor. Kaybetmek acıtsın ama maç orada bitmesin istiyorsun. Hangisi uyar?",
      o: [
        'Gelir iki tur düşsün, sonra geri gelsin',
        'Kaybın hiçbir bedeli olmasın',
        'Savaşı kazanana bir ödül de verilsin',
        'Maç iki kat uzun sürsün',
      ],
      n: [
        'Maç kopmaz ama savaşı kaybetmenin de anlamı kalmaz. Acıtsın demiştik.',
        'İki oyuncunun arası daha da açılır.',
        'Gelir geri gelmedikçe uzun maç, umutsuz geçen süreyi uzatır.',
      ],
      a: 'Bedel iki tur boyunca duruyor, yani savaş önemli. Sonra gelir geri geliyor ve oyuncunun dönmek için bir şansı oluyor.',
    },
    kav: {
      ne: 'Bir kaybın sonraki kaybı kolaylaştırması (death spiral).',
      ara: 'Bir oyunda "artık kurtulamam" dediğin anı hatırla. Oyun ne kadar daha sürdü?',
    },
  });

  YENIDEN('kolonikartopu', {
    b: {
      s: 'İki oyuncu 100 altınla başlıyor. Birinin altını her tur %20 büyüyor, öbürü her tur 25 altın kazanıyor. Üç tur sonra 173 ve 175 altınları var. On tur sonra ne olur?',
      o: ['Birincinin altını öbürünün bir buçuk katını geçer', 'Yine başa baş giderler', 'İkinci az farkla önde olur'],
      n: [
        'Üç turda başa baş görünüyorlar ama birincinin kazancı her tur artıyor. İkincininki hep 25.',
        'İkinci üç tur sonra önde. Birinci ise 173 altınla dördüncü turda 35 altın kazanacak.',
      ],
      a: 'On tur sonra birincide 619, ikincide 350 altın var. Kazanç eldeki altına bağlı olunca her tur bir öncekinden fazla getirir. Buna kartopu etkisi (snowball) denir.',
    },
    k: `**Kartopu etkisi** (snowball), öndeki oyuncunun giderek daha hızlı büyümesidir.

Bu köyde ev kurduğun an dolar ve bir evle iki kişi birden gelir. Onları ormana gönderirsen sonraki evin odunu daha çabuk toplanır. Çok ev çok işçi, çok işçi de yeni ev demek. Baştaki küçük fark böyle büyür.

Bir evin 6 odun olduğunu düşün:

- Ormanda 2 kişi varsa yeni ev için 3 gün beklersin.
- O evden gelen 2 kişi de ormana giderse sonraki ev 2 günde hazır olur ve biraz odun artar.

### Ev kurmak

Bu derste iki fonksiyon yazacaksın, fırtına yok:

- [[home_cost()]]: Sıradaki evin kaç odun olduğunu söyler.
- [[build_home()]]: Ev kurma düğmesine basınca çalışır. Odun yetmiyorsa odun da ev sayısı da aynı kalmalı.

Kontrol ettiğin fiyat ile ambardan düştüğün fiyat aynı olmalı. İkinci adımda fiyat değişmeye başlayacak. Evi ekledikten sonra [[home_cost()]] çağırırsan yeni evin fiyatını alabilirsin.

### Tabloyu okumak

Tabloda iki komşu köy var, ikisi de aynı şekilde oynuyor. Soldaki 4 kişiyle başlıyor, sağdaki 8. Önce fiyat sabitken 10. ve 30. gündeki farka bak. Sonra fiyatı değiştir ve aynı günleri yeniden karşılaştır. Öndeki köyü hangi kural yavaşlatıyor, hangisi iki köyü birden?`,
    c: [
      [
        "İki katına çıkan sayı beş günde 32 oldu, her gün 3 artan sayı 25'te kaldı. Kartopu küçük başlar.",
        ['1 her gün 2 artmıyor, ikiye katlanıyor: 2, 4, 8, 16, 32.', '`b` bir kez değil, beş gün boyunca 3 artıyor.'],
      ],
    ],
    h: [
      [
        'Tabelada yazan fiyat ev sayısıyla artıyor. Ambardan düşen odun da her turda artıyor mu?',
        'Fiyat artıyor gibi görünüyordu ama ambardan hep ilk evin fiyatı çıkıyordu.',
        '5 6',
      ],
    ],
    g: [
      [
        "Yarışta geride kalana yardım et. `item_chance(place)`: birinci 10, ikinci 20, üçüncü 30... diye artan şans alsın ama hiç kimse 60'ı geçmesin.",
        'Sıra ile şans arasında basit bir çarpma var. Sekizinci için bu çarpma kaç verir, kaç olmalı?',
      ],
    ],
    s: {
      s: "İki şehir de 100 gelirle başlıyor. A'nın geliri her tur %10 artıyor, B'ninki her tur 15. Beş turluk testte B önde bitirdi: 175'e 161. Ama gerçek maçlar 15 tur sürüyor. Ne yaparsın?",
      o: [
        'Testi 15 tura uzatırım, A öne geçebilir',
        "A'yı güçlendiririm, geride kalıyor",
        "B'yi 10'a indiririm, fark kapanır",
        'Dokunmam, aradaki fark küçük',
      ],
      n: [
        "A geç açılıyor. Güçlendirirsen uzun maçta B'nin hiç şansı kalmaz.",
        'B zaten uzun maçta geride kalacak. Onu daha da zayıflatırsın.',
        'Beşinci turda küçük. 15. turda A 418, B 325 oluyor.',
      ],
      a: 'Yüzdeyle büyüyen yavaş başlar, sonra hızlanır. Onuncu turda A 259, B 250. Kısa test bunu göstermez.',
    },
    kav: {
      ne: 'Öne geçenin daha da öne geçmesi. Oyuncular buna kartopu (snowball) da der.',
      ara: 'Son oynadığın maçta kazanan ne zaman belli oldu, maç ne zaman bitti?',
    },
  });

  YENIDEN('koloniotuz', {
    b: {
      s: 'Köyü iki taktikle onar kez denedin. İlkinde ortalama 14 kişi kaldı ama on köyün dördü dağıldı. İkincisinde ortalama 11 kişi kaldı, hiçbiri dağılmadı. Hangi taktik daha iyi?',
      o: ['Oyuncunun ne istediğine bağlı', 'İlki, ortalaması yüksek', 'İkincisi, dağılan yok'],
      n: [
        'Ortalama yüksek ama on oyunun dördünde köy dağılmış. Herkes bu riski istemez.',
        'Güvenli ama köy daha küçük kalıyor. Büyük köy isteyen biri bunu seçmeyebilir.',
      ],
      a: 'Büyük köy isteyen riski göze alır. Köyünü kaybetmek istemeyen ikincisini seçer. İkisi de akla yatkınsa oyunun iki ayrı oynanışı var. Bunu görmek için ortalamadan başka sayılara da bakman gerekiyor.',
    },
    k: `Bir oyunun dengesini anlamanın bir yolu, onu farklı oyunculara oynatmaktır. Hepsi aynı sonucu alıyorsa nasıl oynadıkları fark etmiyor demektir.

Önceki üç dersin kuralları da bu köyde. 30 gün dayanan kazanır, nüfus 2'ye düşerse köy dağılır.

### Dört oyuncu

Tabloda dört oyuncu var. Her biri 60 ayrı havada oynuyor:

- **Ezberci:** Ne olursa olsun köyün yarısını tarlaya yollar.
- **Günü kurtaran:** Sadece bugünü doyuracak kadar çiftçi yollar.
- **Tedbirli:** Ambarda günlerce yetecek yemek olmadan ev kurmaz.
- **Havaya bakan:** Yarın fırtına varsa bugünden hazırlanır.

Bu dört oyuncu, kuralına hep uyan birer program. Gerçek bir oyuncu yolda fikrini değiştirebilir. Yine de hangi oynayışın senin sayılarınla işe yaradığını gösterirler.

### Tabloda iki sayıya bak

Kaç köyün ayakta kaldığı oynayışın ne kadar güvenli olduğunu söyler, köylerin nüfusu ise ne kadar büyüttüğünü. Tek sayıya bakarsan güvenli ama küçük bir köy ile riskli ama büyük bir köyü ayırt edemezsin.

### Nereden başlamalı?

Her seferinde tek bir sayıyı değiştir ve tabloya yeniden bak. Birkaç şeyi birden değiştirirsen hangisinin işe yaradığını anlayamazsın. Fırtınanın sıklığı, baştaki yemek ve açlığın bedeli dört oyuncuyu aynı ölçüde etkilemez.

Yarım kişi olmadığı için bölme yaptığında sonucu yuvarlaman gerekebilir. [[ceil(x)]] sayıyı yukarı yuvarlar:

~~~
print(ceil(7 / 2.0))    # 4
~~~

Bölende [[2.0]] yazdığına dikkat et. [[7 / 2]] yazsaydın kesir baştan atılır, yuvarlanacak bir şey kalmazdı.`,
    c: [
      [
        "İlk gün ambar 2 artıp 12 olur. İki fırtına günü 4'er götürür, 4 kalır.",
        [
          '10 kalması için fırtına günlerinden birinde de hasat yapılması gerekirdi.',
          'İlk gün fırtına yok, o günün 6 yemeğini saymamışsın.',
        ],
      ],
    ],
    h: [
      [
        '50 yemeği olan köy tarlaya gidiyor, 5 yemeği olan odun kesiyor. Hangisinin tarlaya ihtiyacı var?',
        'Fırtına gelirken ambarı dolu köy tarlaya koşuyor, boş köy odun kesiyordu. Karşılaştırma ters.',
        'odun\ntarla',
      ],
    ],
    g: [
      [
        'Fırtınadan önce ambara bak. `days_left(food, people)` yemeğin kaç tam gün yeteceğini döndürsün. Köyde kimse yoksa 0 döndür.',
        '20 yemek 6 kişiye 3 tam gün yeter. Köyde kimse yokken bölme yapılırsa ne olur?',
      ],
    ],
    s: {
      s: "Oyununda üç ırk var. Kazanma oranları %52, %49 ve %51. Ama oyuncular maçların %80'inde ilk ırkı seçiyor. Bundan ne anlarsın?",
      o: [
        'Güçleri yakın, öbür ikisini oynamak zor ya da sıkıcı olabilir',
        'İlk ırk çok güçlü, zayıflatmalıyım',
        'Oyun dengeli, yapacak bir şey yok',
        'Öbür iki ırkı güçlendirmeliyim',
      ],
      n: [
        '%52 ile %49 arası küçük bir fark. Çoğu oyuncunun onu seçmesini açıklamaz.',
        'Kazanma oranı dengeli. Ama oyuncular iki ırkı çok az seçiyor.',
        'Oynayanlar zaten yarı yarıya kazanıyor. Güç, neden az seçildiklerini açıklamıyor.',
      ],
      a: 'Tek sayı oyunun tek yanını gösterir. Kazanma oranı gücü, seçilme oranı ilgiyi ölçer. Burada ikisi ayrı şey söylüyor.',
    },
    kav: {
      ne: 'Bir oyunu tek puan yerine birkaç ayrı sonuçla okumak.',
      ara: 'Bir strateji oyununda iki arkadaşının bitirdiği haritayı karşılaştır. Hangisi "daha iyi", neye göre?',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
