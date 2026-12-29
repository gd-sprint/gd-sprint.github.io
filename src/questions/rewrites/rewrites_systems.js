/* rewrites_systems.js — yeni dille yazılmış ders metinleri, biçimi rewrites.js başında. */
(function (root) {
  'use strict';
  const YENIDEN = root.YENIDEN;

  YENIDEN('koni', {
    b: {
      s: 'Muhafız sağa bakıyor, sen tam tepesindesin. Bir hesap, baktığı yön ile senin yönünün ne kadar aynı olduğunu söylüyor: tam aynıysa 1, tam tersse -1. Bu hesap senin için kaç verir?',
      o: ['0', '0.5', '-0.5', '90'],
      n: [
        'Artı bir sayı, biraz önünde olduğunu söylerdi. Tam tepesi önü sayılmaz.',
        'Eksi bir sayı, arkasına doğru kaydığını söylerdi. Tepesi tam sınırda.',
        'Aradaki açı 90 derece, doğru. Ama bu hesap açıyı vermez, sonuç hep 1 ile -1 arasında çıkar.',
      ],
      a: "Ne önündesin ne arkasında, tam ortadasın. O yüzden sonuç 0. Artı çıkarsa öndesin, eksi çıkarsa arkadasın. Muhafız daha dar bir yeri görsün istersen sınırı 0 yerine 1'e yakın bir sayı seçersin.",
    },
    k: `Vision cone, bir düşmanın önünde görebildiği alandır. Muhafızın arkasından sessizce geçen oyuncu görünmemeli. Bu yüzden yakın olması yetmez, muhafızın önünde de olması gerekir.

Önünde olup olmadığını nokta çarpımı (dot product) ile bulursun. Uzunluğu 1 olan iki yön için [[a.dot(b)]] şunu verir:

- Aynı yön: 1
- Dik yön: 0
- Ters yön: -1

Sadece "önümde mi, arkamda mı?" diye soruyorsan işarete bakman yeter. Artı sonuç önde, eksi sonuç arkada demektir.

### Açıyı sınıra çevirmek

Aradaki değerler, iki yön arasındaki açının kosinüsüdür. Aşağıdaki hedef, sağa bakan birinin tam 45 derece yanında duruyor:

~~~
var facing = Vector2.RIGHT
var direction = Vector2(1, 1).normalized()
print(facing.dot(direction))  # ~0.707
print(cos(deg_to_rad(45.0)))  # ~0.707
~~~

[[cos]] açıyı radyan olarak bekler, [[deg_to_rad]] dereceyi radyana çevirir. İki satır da aynı değeri verdiği için sonucu bir açıyla karşılaştırabilirsin.

- Koninin toplam açısı 90 derece ise yarısı sağda, yarısı soldadır. Karşılaştırırken bu yüzden 45 kullanılır.
- Açı büyüdükçe kosinüs küçülür. Hedef koninin içindeyse nokta çarpımı sınırdan büyük çıkar.

### Yönlerin uzunluğu

Uzunluğu 1 olmayan yönler sonucu bozar. [[a.direction_to(b)]] sana a'dan b'ye giden, uzunluğu 1 olan yönü verir. Dışarıdan gelen bir yönden emin değilsen [[facing.normalized()]] yaz.

### Tam sınırdaki hedef

Ondalıklı sayılar tam tutmaz. Yukarıdaki iki değerden biri 0.70710, öteki 0.70709 gibi çıkabilir ve tam sınırda duran oyuncu görünmez olur. Sınırdan [[0.0001]] gibi küçük bir pay çıkarırsan bu fark sorun olmaz.

### Hangi sırayla?

Bir hedefi görmek için önce mesafeye, sonra yöne bakabilirsin. Birden çok hedef varsa önce görünmeyenleri ele, kalanları mesafeye göre sırala. Sırttan vurmayı kontrol ederken de soruyu hedefin yerinden sor: hedef nereye bakıyor, saldıran ona göre hangi yönde?`,
    c: [
      [
        'Ters yönler -1, dik yönler 0 verir.',
        [
          '1 aynı yöne bakan oklarda çıkar. Sağ ile sol birbirinin tersi.',
          'İkisinin yerini karıştırmışsın. Önce ters yönler, sonra dik yönler yazılıyor.',
        ],
      ],
      [
        "3 × 2 + 0 × 5 = 6. Uzunlukları 1 olmayan yönlerde sonuç 1'i aşar ve kosinüsle karşılaştıramazsın. Önce ikisini de normalize et.",
        [
          '1 üst sınırı, uzunluğu 1 olan yönler için geçerli. Buradakiler daha uzun.',
          "x'ler kendi arasında, y'ler kendi arasında çarpılır. 3 ile 5 çarpılmaz.",
          '0 çıkması için yönlerin dik olması gerekirdi. İkisi de biraz sağa gidiyor.',
        ],
      ],
      [
        "Godot 2D'de yukarı eksi y'dir. (3, -9) yukarıda, yani önde. (3, 9) aşağıda, arkada kalıyor.",
        [
          "Artı y'yi yukarı saymışsın. Ekranda aşağı indikçe y büyür.",
          "İkinci hedefin y'si artı, yani aşağıda. Yukarı bakanın arkasında kalır.",
          "İlk hedefin y'si eksi, yani yukarıda. Bakılan yön de orası.",
        ],
      ],
    ],
    h: [
      [
        "Hedef 50'de, sen 100'desin. Kod senin yerini hesaba katıyor mu?",
        'Hedefin konumu kullanılıyordu, oysa senden hedefe giden yön gerekiyor. `direction_to` bu yönü verir.',
        'true',
      ],
      [
        '`cos` açıyı hangi birimle bekliyor? 60 burada derece mi, radyan mı?',
        '`cos` radyan bekler. 60 radyanın kosinüsü yaklaşık -0.95, bu sınırla muhafız neredeyse arkasını bile görür. Dereceyi `deg_to_rad` ile çevir.',
        'true',
      ],
      [
        'Kurban sağa bakıyor, sen solundasın. `difference` oku kimden kime gidiyor?',
        'Soru "ben kurbanın neresindeyim?" olduğu için ok kurbandan sana gitmeli. Ters çıkarınca sırttan vuruş önden sayılıyordu.',
        'false',
      ],
    ],
    g: [
      [
        'Kalkan, üstüne gelen mermiyi durdursun. `blocked`, mermi kalkanın baktığı yönün tersine geliyorsa `true` döndürsün. Bunun için iki yönü de normalize et, nokta çarpımı -0.5 ya da daha küçükse mermi durur.',
        'Sağa bakan kalkana sola giden mermi çarpar. Bu iki yönün nokta çarpımı artı mı çıkar, eksi mi?',
      ],
      [
        'El fenerinin önündeki şeyler daha parlak görünsün. `light`, hedef tam öndeyse 1 döndürsün, hedef yana kaydıkça sonuç azalsın, yanda ve arkada 0 olsun. Gelen iki yönü de normalize etmen gerekiyor.',
        'Nokta çarpımı bu azalmayı zaten veriyor. Arkadaki hedefte çıkan eksi sayıya ne yapacaksın?',
      ],
      [
        "Kalkana gelen vuruş az, sırttan gelen çok acıtsın. `multiplier` hasar çarpanını döndürsün. İki yönün de uzunluğu 1, `incoming` kurbandan saldırana bakıyor. Nokta çarpımı 0.5'ten büyükse 0.5, -0.5'ten küçükse 2.0, arada kalırsa 1.0.",
        'Nokta çarpımını bir değişkene koy, sonra iki sınırı sırayla dene.',
      ],
    ],
  });

  YENIDEN('ganimet', {
    b: {
      s: 'Efsane kılıç her sandıktan %5 şansla çıkıyor. 100 oyuncunun her biri 60 sandık açtı. Kaçı hâlâ kılıcı görmemiştir?',
      o: ['Yaklaşık 5', 'Hiçbiri, 20 sandıkta bir çıkar', 'Yaklaşık 40'],
      n: [
        '20 sandıkta bir, sadece ortalama. Hiçbir sandık "sıra bende" demez, her birinde şans yine %5.',
        '20 sandıktan sonra 36 kadar oyuncu eli boş olurdu. Burada 60 sandık açtılar.',
      ],
      a: "Sandıklar öncekileri hatırlamaz, şans hep %5. 60 kez boş gelme ihtimali yaklaşık %4.6, yani 100 oyuncudan 4-5'i hiç kılıç görmez. Onlar da oyunu bozuk sanır. Bu yüzden bazı oyunlar boş sandıkları sayar ve bir yerde kılıcı verir.",
    },
    k: `Ağırlıklı şans, bazı eşyaların ötekilerden daha sık çıkmasını sağlar. Her eşyaya bir ağırlık verirsin, ağırlığı büyük olan daha sık çıkar.

Bir sandıktan altın, iksir ve efsane kılıç çıkabilsin. Ağırlıkları 70, 25 ve 5 olsun. Eşyaları ağırlıkları kadar yer kaplayacak şekilde bir çizgiye dizersin:

~~~
|--------- gold 70 --------|-- potion 25 -|5|
0                          70          95 100
~~~

Sonra çizgiden rastgele bir yer seçersin. Orada hangi eşya varsa o çıkar.

### Seçilen yerde hangi eşya var?

Çizgiyi baştan sona gez ve her eşyaya aynı soruyu sor: sayı bu eşyanın ağırlığından küçük mü? Küçükse eşyayı buldun. Değilse ağırlığı sayıdan çıkar, kalanla sonraki eşyaya geç.

Sayı 80 gelmiş olsun:

- Altın: 80, 70'ten küçük değil. 70 çıkar, 10 kalır.
- İksir: 10, 25'ten küçük. İksir çıktı.

### Sayıyı seçmek

Ağırlıkların toplamı 100 olmak zorunda değil. Ağırlıkları 3 ve 1 olan iki eşyada toplam 4'tür ve ilki çizginin dörtte üçünü kaplar. Bu yüzden sayıyı 0 ile toplam arasında seçersin:

~~~
var roll = randf() * total_weight(table)
print(pick(table, roll))
~~~

[[randf()]] 0 ile 1 arasında bir sayı verir. [[pick]] ise sayıyı kendisi seçmez, dışarıdan alır. İçeride [[randf()]] çağırsaydı her seferinde başka bir sonuç çıkardı ve doğru çalıştığını deneyemezdin.

[[randf()]] çok seyrek de olsa tam 1 verebilir. O zaman sayı toplama eşit olur. Görevdeki "son eşyayı versin" kuralı bu durum için.

### Şans adil hissettirmeyebilir

%5 şansla 60 sandık açıp hiç kılıç görmeme ihtimali yaklaşık %4.6. Bin oyuncuda bu 46 kişi eder. Oyunlar bunun için acıma sayacı (pity) kullanabilir. Sayaç üst üste kaç sandığın boş çıktığını tutar. Boş sandıklar arttıkça şans yükselir ya da belli bir sandıkta ödül kesin gelir.

### Dene

Ödül en geç dördüncü sandıkta gelsin. Oyuncu ikinci sandıkta kılıcı buldu ve sayaç sıfırlandı. Sonraki kesin ödül kaçıncı sandıkta?`,
    c: [
      [
        "12, 10'dan küçük değil. 10 çıkarılınca 2 kalır ve 2 < 5 olduğu için b seçilir.",
        [
          "a'nın payı 0'dan 10'a kadar. 12 onu geçiyor.",
          '"?" çıkması için sayının toplamı, yani 15\'i bulması gerekirdi.',
        ],
      ],
      [
        "Altının payı 0'dan başlar, 70'e gelince biter. 70 gelirse ağırlık çıkarılır, kalan 0 iksirin payına düşer.",
        [
          "`<` işareti 70'i altının payına almaz. 70, 70'ten küçük değil.",
          "69.9 hâlâ 70'ten küçük, yani altın çıkar.",
          "70'ten sonra kalan 0, iksirin 30'undan küçük. İksir bulunur.",
        ],
      ],
      [
        "Her boş sandık şansı 0.1 artırıyor. Üçüncü sandıkta şans 0.3, zar 0.25 olduğu için kılıç çıktı. Şans 0.1'de kalsaydı dört sandık da boş gelirdi.",
        [
          'Üçüncüde kılıç çıkınca `break` döngüyü bitirdi. Dördüncü sandık açılmadı.',
          'İlk zar 0.5, şans ise 0.1. Zar şanstan küçük değil.',
          'İkinci sandıkta şans 0.2, zar 0.35. Az kaldı ama yetmedi.',
        ],
      ],
    ],
    h: [
      [
        "60 gelince a'nın payı geçiliyor. b'ye bakarken `roll` kaç olmalıydı?",
        "Geçilen eşyanın ağırlığı sayıdan çıkarılacağına ekleniyordu. Sayı 60'tan 110'a çıktı, hiçbir ağırlıktan küçük olmadığı için de son eşya geldi.",
        'c',
      ],
      [
        'Tablodaki ağırlıkların toplamı kaç? Zar en fazla kaç olabiliyor?',
        "Ağırlıkların toplamı 40 ama zar 100'e göre atılmıştı. Atışların yarısından çoğu tablonun dışına düşüyordu. Zarı toplamla çarp.",
        'boş',
      ],
      [
        'Kılıç çıktıktan sonra `misses` kaç olmalı? Altı sandıkta değerini izle.',
        'Sayaç ödülden sonra sıfırlanmıyordu, bu yüzden üçüncüden başlayarak her sandık kılıç veriyordu.',
        '4',
      ],
    ],
    g: [
      [
        'Eşyaları bir torbadan çekiyorsun. `Bag` verilen diziyle başlasın, `pull()` sondan bir eleman çıkarıp döndürsün. Torba boşalınca baştaki içerikle yeniden dolsun. Karıştırman gerekmiyor, sana verilen dizi de değişmesin.',
        'Bir baştaki içeriği, bir de torbada kalanları ayrı tut. Birini değiştirince öteki de değişiyorsa kopya almamışsın demektir.',
      ],
      [
        'Oyuncu "altın çıkma ihtimali kaç?" diye merak ediyor. `percent` o eşyanın çıkma yüzdesini versin. Satırlar `["gold", 30]` gibi. Ağırlıklar 30 ve 10 ise altın 75.0. Eşya tabloda yoksa 0.0.',
        'Yüzdeyi bulmak için iki sayı lazım: bütün ağırlıkların toplamı ve aradığın eşyanın ağırlığı.',
      ],
      [
        'Aynı şarkı üst üste iki kez çalmasın. `next_item`, `last` dışındaki şarkılardan birini seçsin. `dice` sayısını kalan şarkıların sayısına böl, bölümden kalan (`%`) hangi sıradakini döndüreceğini söyler. Mesela a, b, c içinde son çalan b ve `dice` 1 ise c çalar.',
        'Önce `last` dışındakileri ayrı bir diziye al. Kalanı da o dizinin uzunluğuna göre hesapla.',
      ],
    ],
  });

  YENIDEN('komut', {
    b: {
      s: 'Harita editöründe bir duvar koydun, sonra geri aldın. Başka bir yere kapı koydun. Şimdi "yinele"ye basıyorsun. Ne olmalı?',
      o: [
        'Hiçbir şey, yinelenecek hamle kalmadı',
        'Duvar geri gelir, son geri alınan oydu',
        'Bir kapı daha konur, son hamle oydu',
      ],
      n: [
        'Son geri alınan duvardı, doğru. Ama sonra yeni bir hamle yaptın ve eski sıra orada bitti.',
        'Yinele son hamleyi tekrarlamaz, geri aldığın hamleyi yeniden yapar. Kapıyı geri almadın.',
      ],
      a: 'Kapıyı koyunca yeni bir hamle yaptın, geri aldığın duvar artık geçerli değil. O yüzden yinelenecek bir şey kalmadı. Editörlerin çoğu da böyle çalışır.',
    },
    k: `Command pattern, oyuncunun her hamlesini bir nesne olarak saklar. Nesne hem hamleyi yapmayı hem de geri almayı bilir.

Harita editöründe Ctrl+Z için bu işe yarar. Her hamlede bütün haritayı kopyalamak da bir yol ama büyük haritada çok yer tutar. Hamle nesnesi ise sadece değişen kareyi hatırlar.

~~~
class Command:
    func execute() -> void: pass
    func revert() -> void: pass

class MoveCommand extends Command:
    var _hero: Dictionary
    var _step: int

    func _init(hero: Dictionary, step: int):
        _hero = hero
        _step = step

    func execute() -> void:
        _hero["x"] += _step

    func revert() -> void:
        _hero["x"] -= _step
~~~

[[execute()]] hamleyi yapar, [[revert()]] geri alır. [[MoveCommand]] karakteri 3 adım ilerlettiyse geri alırken 3 adım çıkarır.

### Geri dönmek için ne saklanmalı?

Yürümenin tersi hesapla bulunuyor. Bir kareye duvar koyunca ise eski değer silinir, orada su mu vardı yoksa kare boş muydu sonradan bilemezsin. Böyle bir hamle eski değeri çalıştığı anda, üstüne yazmadan önce saklamalı. Kare önceden boşsa geri alınca yine boş kalmalı.

### İki liste

Yapılan hamleler bir dizide, geri alınanlar başka bir dizide durur. Birine [[history]], ötekine [[upcoming]] diyelim:

- **Yap:** Hamleyi çalıştır, [[history]] sonuna ekle, [[upcoming]] dizisini boşalt.
- **Geri al:** Son hamleyi [[history]] dizisinden çıkar, [[revert()]] çağır, [[upcoming]] sonuna ekle.
- **Yinele:** Son hamleyi [[upcoming]] dizisinden çıkar, [[execute()]] çağır, [[history]] sonuna ekle.

### Sık yapılan hata

Yeni hamlede [[upcoming]] boşaltılmazsa oyuncu, artık geçerli olmayan hamleleri yineleyebilir.

Kodun bitince aynı kareyi üst üste iki kez değiştir, sonra iki kez geri al. Kare baştaki haline dönüyor mu?`,
    c: [
      [
        'Önce c, sonra b geri alındı. `pop_back` son ekleneni verdiği için ilk yinelenen b olur.',
        [
          "İlk geri alınan c'ydi ama onun üstüne b eklendi. `pop_back` en sondakini alır.",
          '`pop_back` elemanı diziden de çıkarır. b artık `history` içinde yok.',
        ],
      ],
      [
        '"right" geri alındı, sonra yeni bir hamle geldi ve `upcoming` boşaldı. Geriye "left" ve "stop" kaldı.',
        [
          'Yeni hamle `upcoming.clear()` çağırıyor, "right" orada kalmaz.',
          '`revert` "right" hamlesini `history` dizisinden çıkardı.',
          '"right" önce `history` dizisinden çıktı, sonra `upcoming` içinden silindi. İkisinde de yok.',
        ],
      ],
      [
        "`history` içinde eski renkler duruyor: blue, red, green. İlk geri alma green'i, ikincisi red'i getirir.",
        [
          'Bu ilk geri almadan sonraki renk. Bir geri alma daha var.',
          'Baştaki maviye dönmek için bir kez daha geri almak gerekir.',
          'Sarı, geri almalardan önceki renk.',
        ],
      ],
    ],
    h: [
      [
        'İki hamleden sonra `history` içinde hangi sayılar var? Geri alırken 3 çıkarabiliyor mu?',
        '`history` içine adım yerine varılan yer yazılıyordu. 5 ve 3 yerine 5 ve 8 saklandı, geri alınca 8 çıkarıldı.',
        '0',
      ],
      [
        'Son hamle 1 adımdı. Geri alırken kaç adım çıkarılmış?',
        '`pop_front` en eski hamleyi alır. Ctrl+Z son yaptığını geri alır, onun için `pop_back` gerekir.',
        '1',
      ],
      [
        '`execute` bitince `old` içinde hangi renk duruyor?',
        'Komut eski renk yerine yeni rengi saklıyordu, bu yüzden geri alınca duvar kırmızı kalıyordu. Üstüne yazmadan önce duvardaki rengi sakla.',
        'red',
      ],
    ],
    g: [
      [
        'Yazı yazan bir kalem: `write(s)` metnin sonuna ekliyor. `revert()` her çağrıldığında en son yazılan parçayı silsin. "mer" ve "haba" yazıp geri alırsan "mer" kalmalı. Silinecek bir şey yoksa bir şey yapmasın.',
        'Son parçanın kaç harf olduğunu bilmen gerekiyor. Bunu ne zaman not edebilirsin?',
      ],
      [
        '`history` ve `upcoming` hazır. `redo()`, `upcoming` içindeki son hamleyi `history` sonuna taşısın ve `true` döndürsün. `upcoming` boşsa `false` döndürsün.',
        '`pop_back` elemanı hem diziden çıkarır hem de sana verir.',
      ],
      [
        'Kaydedilmiş bir dövüşü yeniden oynatıyorsun. `play` başlangıç canını ve komutları alıyor. Komutlar `["damage", 5]` ya da `["heal", 3]` gibi. Hepsini sırayla uygula ve son canı döndür.',
        'Her komutun ilk elemanı ne olduğunu, ikincisi ne kadar olduğunu söylüyor.',
      ],
    ],
  });

  YENIDEN('kayit', {
    b: {
      s: 'Oyuncu 5 altınla oyunu kaydetti, kapattı, yeniden açtı. Kayıttan okunan altın ekranda nasıl görünür?',
      o: ['5.0', '5', 'null'],
      n: [
        '5 olarak kaydettin ama kayıt metne çevrildi. Metinden okunurken sayının türü değişiyor.',
        'null, okunamayan bir metinden gelirdi. Bu metin sağlam ve içinde [["gold"]] var.',
      ],
      a: "JSON'da tek bir sayı türü var, Godot okurken hepsini [[float]] yapar. 5 yazarsın, 5.0 okursun. [[Vector2]]'yi ise hiç bilmez. Okuduğun değerleri eski haline sen çevirirsin.",
    },
    k: `Kayıt sistemi, oyunun durumunu bir dosyaya yazar ve sonra geri okur. Bu derste dosyaya JSON yazacaksın. JSON, sözlük ve dizileri düz metin olarak yazmanın bir yoludur.

Aşağıdaki örnek müziğin ses ayarını kaydediyor:

~~~
var state = {"music": 0.5}
var text := JSON.stringify(state)

var f := FileAccess.open(
    "user://settings.json", FileAccess.WRITE)
f.store_string(text)
f.close()
~~~

- [[JSON.stringify]] sözlüğü metne çevirir.
- [[FileAccess.open]] dosyayı açar. Yazmak için [[WRITE]], okumak için [[READ]] verilir.
- [[store_string]] metni dosyaya yazar, [[close]] dosyayı kapatır.

[[user://]] oyuncunun cihazında yazabildiğin klasördür. [[res://]] ise oyunun kendi dosyalarını tutar, yayınladığın oyunda oraya yazamazsın.

### Metni geri okumak

~~~
var data = JSON.parse_string(text)
if data is Dictionary:
    print(data.get("music", 1.0))
~~~

[[JSON.parse_string]] metni yeniden sözlüğe çevirir. Metin bozuksa [[null]] verir. Konsola bir hata yazar ama oyun çökmez.

Metin sağlam olduğu halde içinden sözlük yerine dizi de çıkabilir. Bu yüzden oyuncunun altınına ya da eşyalarına dokunmadan önce ne okuduğuna bak. Baştan kontrol edersen bozuk bir dosya oyuncunun elindekileri silmez.

### JSON neleri değiştirir?

- Bütün sayılar [[float]] olarak gelir. 5 kaydedersin, 5.0 okursun. [[int(...)]] ile çevir.
- [[Vector2]] JSON'da yoktur. Konumu [[[x, y]]] dizisi olarak yaz, okurken iki sayıdan yeniden [[Vector2]] yap.
- Sözlükteki anahtarlar metin olur. 1 anahtarıyla kaydettiğini [["1"]] diye ararsın.

### Eski kayıtlar

Oyunu güncelleyince eski kayıtlarda yeni bilgiler olmaz. Olmayan bir anahtarı [[data["gold"]]] diye okursan hata alırsın. [[data.get("gold", 0)]] ise anahtar yoksa 0 verir.

Bir bilginin adı da değişebilir. Kayda [["version": 2]] gibi bir sürüm numarası koyarsan eski kaydı tanır, yeni hale getirirsin. İlk sürümde böyle bir numara yoksa, numaranın olmaması da kaydın eski olduğunu söyler.

### Neyle denemeli?

Yeni bir kayıt, eski bir kayıt ve yarısı silinmiş bir metin yükle. Üçünden sonra da altına, konuma ve eşyalara bak.`,
    c: [
      [
        'JSON\'dan gelen sayı float olur, 10.0 yazar. "mana" kayıtta yok, onun yerine senin verdiğin 3 gelir ve o int olarak kalır.',
        [
          "`health` metinden okundu. JSON'dan gelen sayılar float olur.",
          '`get` ikinci değeri, anahtar yoksa verir. Orada 3 yazıyor.',
        ],
      ],
      [
        'JSON\'dan gelen her sayı float olur, dizinin içindekiler bile. Ekrana "7.0 altın" yazmamak için `int()` ile çevir.',
        [
          'Metinde 3 ve 4 yazıyor ama okununca 3.0 ve 4.0 oluyorlar.',
          'Bunlar metin değil, sayı. `+` onları yan yana koymaz, toplar.',
          'İki float toplanınca sonuç da float olur.',
        ],
      ],
      [
        'JSON\'da anahtar hep metindir. 1 diye kaydedersin, "1" diye geri gelir. Seviye numarasını anahtar yaptığın kayıt bu yüzden kaybolmuş gibi görünür.',
        [
          "Baştaki sözlükte anahtar 1'di. Metne çevrilip okununca değişti.",
          '1 ile "1" aynı anahtar sayılmaz, sözlükte sadece biri var.',
          'Kayıt kaybolmadı, anahtarı metin olarak duruyor.',
        ],
      ],
    ],
    h: [
      [
        '`level` 4 olarak kaydedildi. Metinden okununca türü ne oluyor?',
        'JSON sayıları float olarak verir. Ekrana yazmadan önce `int()` ile çevirince 4 görünür.',
        'Seviye 4.0',
      ],
      [
        'Bu eski kayıtta hangi anahtarlar var? Kod hangisini arıyor?',
        'Eski kayıtta "version" yok, köşeli parantezle okuyunca oyun açılışta duruyordu. `get` ile, bulunamazsa gelecek bir değer ver.',
        'HATA:Sözlükte "version" anahtarı yok. Emin değilsen .get(anahtar, varsayılan) ya da .has(anahtar) kullan.',
      ],
      [
        'Kayda giren şey `false` mu, yoksa "false" yazan bir metin mi?',
        '`str(false)` "false" yazan bir metin verir ve boş olmayan her metin true sayılır. JSON true ile false değerlerini zaten tanır, olduğu gibi ver.',
        'müzik çalıyor',
      ],
    ],
    g: [
      [
        'Ayar dosyasını okuyorsun. `read_setting` baştaki ayarlarla başlasın: `{"sound": 0.8, "lang": "tr"}`. Metin geçerli bir JSON sözlüğüyse içindekiler bunların üzerine yazılsın. Metin bozuksa ya da içinden sözlük çıkmıyorsa baştaki ayarlar dönsün.',
        'Önce baştaki ayarları bir sözlüğe koy. `merge` iki sözlüğü birleştirir, ikinci parametresi `true` olursa eski değerlerin üzerine yazar.',
      ],
      [
        "Eski kayıtları yeni sürüme taşı. Sürüm 1'de `version` yok ve `health` 0 ile 1 arasında. Sürüm 2'de `health` 0 ile 100 arasında bir tam sayı. `raise_level` eski kaydı çevirsin ve `version` değerini 2 yapsın. Sürüm 2 kayıt olduğu gibi dönsün.",
        '`version` yoksa kayıt eskidir. Bunu `get` ile hata almadan öğrenebilirsin.',
      ],
      [
        '`write_record` rekoru güncellesin. `m`, `{"record_score": 50}` gibi bir JSON metni ama bozuk da olabilir. Eski rekor ile `score` değerinin büyüğünü aynı biçimde JSON metni olarak döndür. Metin bozuksa eski rekoru 0 say.',
        "Rekor JSON'dan float gelir. Çevirmezsen metne 80 yerine 80.0 yazılabilir.",
      ],
    ],
  });

  YENIDEN('canta', {
    b: {
      s: 'Çanta kodunu baştan yazıyorsun. Dükkân, sandık ve görev sistemi de çantayı kullanıyor. Onlar bozulmasın diye neyi aynı tutman yeter?',
      o: ['Çantaya sordukları soruların cevaplarını', 'Çantanın içindeki dizinin adını', 'Çantanın bütün satırlarını'],
      n: [
        'Dükkân dizinin adını hiç görmüyor, sadece fonksiyonları çağırıyor.',
        'O zaman çantayı hiç değiştiremezsin. Fonksiyonların içini değiştirmek dışarıdan görünmez.',
      ],
      a: 'Dükkân çantanın içini bilmez, sadece sorar: "Yer var mı? Kaç tane var?" Cevaplar doğruysa içeride dizi mi var sözlük mü, fark etmez.',
    },
    k: `Arayüz (interface), bir kodun dışarıya verdiği fonksiyonlardır. Oyunun geri kalanı çantanın içini bilmez, sadece şu dört fonksiyonu çağırır:

- [[add(item)]]: Eşya sığarsa ekler ve [[true]] verir. Sığmazsa çantaya dokunmaz, [[false]] verir.
- [[remove(item)]]: Eşyadan bir tane çıkarır ve [[true]] verir. Eşya yoksa [[false]] verir.
- [[count(item)]]: O eşyadan kaç tane olduğunu söyler.
- [[used()]]: Kaç göz dolu olduğunu söyler.

Dükkândan iksir alındığında dükkânın kodu şuna benzer:

~~~
if add("potion"):
    print("iksir çantada")
else:
    print("çanta dolu")
~~~

Bu kod [[bag]] değişkenini hiç görmüyor. Çantada dizi de olsa sözlük de olsa çalışır. Dört fonksiyon aynı cevapları verdikçe çantanın içini istediğin gibi değiştirebilirsin. Sahnenin altındaki listede hangilerinin doğru çalıştığını görürsün.

### Dizi ve sözlük

Dizide her eşya ayrı bir eleman olur. [[has(x)]] eşya var mı diye bakar, [[erase(x)]] ilk bulduğunu siler.

Sözlükte eşyanın adını ve kaç tane olduğunu birlikte tutabilirsin. [[get(x, 0)]] sayıyı verir, eşya yoksa 0 verir.

### Dene

Çantayı tamamen doldur ve bir eşya daha eklemeyi dene. [[add]] sana [[false]] vermeli. Sonra [[count]] ve [[used]] sonuçlarına bak, ikisi de değişmemiş olmalı.`,
    c: [
      [
        '5 eşya tek göze sığar, altıncısı yeni bir göz açar. Hiç eşya yoksa göz de tutulmaz.',
        [
          "6 / 5 = 1.2 eder. `ceil` bunu 2'ye yuvarlar, artan tek eşya da bir göz ister.",
          '0 eşyada bölüm 0 çıkar, `ceil` onu 1 yapmaz.',
        ],
      ],
    ],
    h: [
      [
        'Çantada 2 anahtar varken üçüncüsü geliyor. O anda şart tutuyor mu?',
        'İki gözlü çantaya üç anahtar girdi. Kontrol ancak sınır aşıldıktan sonra "dolu" diyordu.',
        '3',
      ],
    ],
    g: [
      [
        'Oyuncunun eşyaları kaç göz tutar? `slots_needed` toplamı bulsun. `counts` her eşyadan kaç tane olduğunu tutan bir dizi, `stack` bir göze sığan sayı. Farklı eşyalar aynı göze girmez. Mesela sayılar 11, 0 ve 3, bir göz 5 eşya alıyorsa sonuç 4.',
        'Her eşyayı kendi başına hesapla. 11 iksir kaç göz ister, sonuncusu dolmasa bile?',
      ],
    ],
    s: {
      s: 'Canı kalpten can çubuğuna çeviriyorsun. On dört düşmanın kodunda player.hearts -= 1 yazıyor. İlk ne yaparsın?',
      o: [
        'take_damage() yazar, on dört yeri ona çeviririm',
        'hearts adı kalsın, içine 100 koyarım',
        'On dört yerde hearts yerine health yazarım',
        'Eski düşmanlar kalbi, yeniler çubuğu kullansın',
      ],
      n: [
        "Kod çalışır ama her vuruş artık 100 canın 1'ini alır. Düşmanlar zararsız olur.",
        'Bugün çalışır. Can bir daha değişince yine on dört yeri gezersin.',
        'Oyuncunun iki ayrı canı olur, biri bitince öbürü dolu kalır.',
      ],
      a: 'Düşmanlar canın nasıl tutulduğunu bilmesin, sadece vurduklarını söylesin. Sonra içini istediğin gibi değiştirirsin.',
    },
    kav: {
      ne: 'Bir sistemin dışarıya verdiği fonksiyonlar ve onların cevapları (interface). İçerideki kod değişse de bunlar aynı kalır.',
      ara: 'Kendi oyununda bir sistemi seç. Dışarıdan ona hangi soruları soruyorsun?',
    },
  });

  YENIDEN('cantaistek', {
    b: {
      s: 'Oyuncu sandıktan kılıç aldı ama çantası doluydu. Kod önce kılıcı sandıktan sildi, sonra çantaya ekleyemedi. Kılıç nerede?',
      o: ['Hiçbir yerde', 'Sandıkta', 'Hem sandıkta hem çantada'],
      n: [
        'Kılıç sandıktan silinmişti. Çanta dolu çıkınca onu geri koyan bir kod yok.',
        'Bu, kod önce çantaya ekleyip sonra sandıktan silmeyi unutsaydı olurdu.',
      ],
      a: 'Kılıç sandıktan silindi ama çantaya girmedi. Oyuncu kılıcını kaybetti, bir hata mesajı bile görmedi.',
    },
    k: `Bazı işler birkaç parçadan oluşur ve bu parçaların ya hepsi olmalı ya hiçbiri. Buna atomic işlem denir.

Çantadan sandığa kılıç taşımak böyle bir iştir: kılıç bir yerde azalır, ötekinde artar. Sadece ilki olursa kılıç kaybolur, sadece ikincisi olursa kılıç çoğalır.

Aşağıdaki kapı hem anahtar hem mana istiyor:

~~~
func open_gate():
    if keys < 1 or mana < 10:
        return false
    keys -= 1
    mana -= 10
    return true
~~~

Fonksiyon önce iki koşula birden bakıyor. Biri bile tutmuyorsa hiçbir şeye dokunmadan [[false]] veriyor. Kontrol bittikten sonra ikisini de alıyor, artık yarıda kalacak bir yer yok.

### Baştan bilemiyorsan

Bazen bir adımın olup olmayacağını denemeden bilmek zordur. O zaman adımı dener, başarısız olursa öncekileri geri alırsın. İşin sonunda her şey baştaki haline dönmüş olmalı.

### Hazır fonksiyonları kullan

Bu derste oyuncular üç yeni şey istiyor: sandık, satış ve takas. Üçü de aynı çantayı kullanıyor. [[add]], [[remove]], [[count]] ve [[used]] hazır, çantanın kurallarını onlar biliyor. Yeni bir eşya eklerken ya da çıkarırken [[bag]] değişkenine doğrudan yazmak yerine bu fonksiyonları çağır. [[add]] ve [[remove]] sana [[true]] ya da [[false]] vererek işin olup olmadığını da söyler.

### Dene

Bir işlem çalışınca onu bir de dolu çantayla dene. [[false]] aldıysan çanta, sandık ve altın önceki gibi kalmış olmalı.`,
    c: [
      [
        'Yer yoktu, fonksiyon sandığa dokunmadan döndü. Eşya yerinde duruyor.',
        [
          '`room` 0 olduğu için ilk şart tuttu ve fonksiyon orada bitti.',
          '`return false` çalışınca alttaki `chest -= 1` satırına gelinmez.',
        ],
      ],
    ],
    h: [
      [
        "10 altını olan oyuncu 30'luk iksiri almaya çalışıyor. Onu durduran şart fiyata bakıyor mu?",
        "Şart fiyata bakmıyordu, sadece altının eksi olup olmadığını soruyordu. 10 altını olan oyuncu 30'luk iksiri veresiye aldı.",
        'true -20',
      ],
    ],
    g: [
      [
        'İki kasa arasında altın taşınıyor. `transfer` kasaların yeni halini `[from, to]` olarak döndürsün. `from` içinde `amount` kadar altın yoksa ikisi de aynı kalsın.',
        'İlk kasada tam `amount` kadar altın varsa taşıma olur ve geriye 0 kalır.',
      ],
    ],
    s: {
      s: 'Demirci kılıcını güçlendirmek için 3 demir ve 50 altın istiyor. Kod önce demire bakıyor, yetiyorsa 3 demiri alıyor. Sonra altına bakıyor, yetmiyorsa false dönüyor. Hangi oyuncu sana şikâyet yazar?',
      o: [
        '3 demiri ve 40 altını olan',
        '2 demiri ve 80 altını olan',
        '3 demiri ve 50 altını olan',
        'Hiç demiri ve altını olmayan',
      ],
      n: [
        'Demir yetmiyor, kod ilk adımda duruyor. Hiçbir şeyi gitmez.',
        'İkisi de tam yetiyor, kılıcı güçlenir.',
        'İlk adımda durur. Kaybedecek bir şeyi de yok.',
      ],
      a: 'Demiri gitti, altını yetmedi, kılıcı güçlenmedi. Önce ikisine birden bak, sonra ikisini birden al.',
    },
    kav: {
      ne: 'Birkaç parçalı bir işin yarım kalmaması: ya bütün parçaları olur ya hiçbiri (atomic işlem).',
      ara: 'Bir oyunda eşya satın alırken bağlantın koptuysa sonra çantana ve parana bak. Para gitti mi, eşya geldi mi?',
    },
  });

  YENIDEN('dalga', {
    b: {
      s: 'Silah 0.3 saniyede bir ateş etmeli, yani 3.75 saniyede 12 mermi. Ama telefon yavaş, her kare 0.25 saniye sürüyor. Kaç mermi çıkar?',
      o: ['7', '12', '15'],
      n: [
        'Olması gereken buydu. Kod sayacı 0 yaparken artan süreyi de atıyor.',
        '15 kare var ama ilk karede sayaç 0.25, daha 0.3 olmadı. Her karede ateş edemez.',
      ],
      a: "Sayaç 0.3'ü tam tutturamıyor, 0.5 olunca ateş ediyor. 0 yapınca fazladan geçen 0.2 saniye kayboluyor ve sadece 7 mermi çıkıyor. Sayacı sıfırlamak yerine ondan 0.3 çıkarırsan artan süre bir sonraki mermiye kalır.",
    },
    k: `Dalga yöneticisi, düşmanların hangi sırayla ve ne zaman geleceğini tutar.

Dalgaları kodun içine [[if score > 500:]] gibi satırlarla yazarsan her değişiklikte o satırları ararsın. Bunun yerine dalgaları bir liste olarak yazabilirsin, kod da listeyi sırayla oynatır:

~~~
const WAVES = [
    {"kind": "slime", "amount": 3,
        "interval": 1.0},
    {"kind": "orc", "amount": 2,
        "interval": 2.0},
]
~~~

İlk dalgada 1 saniye arayla 3 slime, ikincisinde 2 saniye arayla 2 ork geliyor. Yeni bir dalga için listeye bir satır eklemen yeter, zamanı sayan koda dokunmazsın.

### Süreyi saymak

Geçen süreyi bir sayaçta biriktirirsin. Sayaç çoğu zaman tam aralıkta dolmaz, biraz geçer. Sayacı 0 yaparsan bu fazla süre her seferinde kaybolur. Aralığı çıkarırsan kalır. 0.3 saniyede bir ateş eden silahın kodu şöyle:

~~~
counter += delta
while counter >= 0.3:
    counter -= 0.3
    shoot()
~~~

Sayaç 0.5 olduysa bir mermi çıkar ve sayaçta 0.2 kalır. Oyun bir an takılır ve sayaç 0.7 olursa iki mermi birden çıkması gerekir. [[if]] sadece birini çıkarırdı, [[while]] süre yettikçe devam eder.

### Biten nesneleri yeniden kullanmak

Object pool, işi biten nesneleri silmeyip kenarda bekletmektir. Yenisi gerekince önce kenardakilere bakılır. Saniyede yüzlerce mermi yapıp silmek oyunu yavaşlatabilir, pool bunu azaltır.

İki şeye dikkat et:

- Geri dönen nesneyi sıfırla. Eski canı, yeri ya da sayacı kalırsa yeni düşman yarı canla doğabilir.
- Aynı nesneyi kenara iki kez koyma. Koyarsan sonraki iki istek aynı nesneyi alır ve iki düşman tek düşman gibi davranır.

İkincisini denemek için bir nesneyi iki kez bırak, sonra iki nesne iste. Birinin değerini değiştirince öteki de değişiyor mu?

Godot'da çoğu oyunun pool'a ihtiyacı yok. Eklemeden önce oyunun gerçekten yavaşlayıp yavaşlamadığını ölç.`,
    c: [
      [
        'Toplam 4 × 0.3 = 1.2 saniye birikir. İçinde iki tane tam 0.5 var, 0.2 artar.',
        [
          "İlk seferden 0.1 saniye artıyor. Üstüne iki kez 0.3 gelince sayaç yine 0.5'i geçiyor.",
          "Her adım 0.3 ekliyor, bu tek başına 0.5'e yetmez.",
        ],
      ],
      [
        "Her mermi işi bitince pool'a döner, sonraki atış onu alır. Üç atış için tek mermi yetti.",
        [
          'Pool sadece ilk atışta boştu. Sonrakiler oradaki mermiyi aldı.',
          'İlk atışta pool boş olduğu için bir mermi yapılması gerekti.',
          "İkinci atıştan önce ilk mermi pool'a dönmüştü, yenisi yapılmadı.",
        ],
      ],
      [
        '3 × 1.0 + 2 × 2.5 = 8.0. Dalgaları liste olarak yazınca bölümün kaç saniye süreceğini oynamadan hesaplayabilirsin.',
        [
          'Sadece aralıkları toplamışsın. Her aralık, düşman sayısı kadar tekrarlanıyor.',
          'Bu sadece ikinci dalganın süresi. İlk dalga da 3 saniye sürüyor.',
          'Düşmanları ve aralıkları ayrı ayrı toplayıp çarpmışsın. Her dalgayı kendi aralığıyla çarp.',
        ],
      ],
    ],
    h: [
      [
        '10 adımda 4 saniye geçiyor. Sayaç 1.2 olunca fazladan gelen 0.2 saniyeye ne oluyor?',
        '4 saniyede 4 kez olmalıydı. Sayacı sıfırlamak her seferinde artan 0.2 saniyeyi siliyordu.',
        '3',
      ],
      [
        'İki dalganın sıra numaraları neler? `order` en fazla kaç oluyor?',
        'İki dalga var, sıra numaraları 0 ve 1. `<=` üçüncüyü de okumaya çalışıyordu ve oyun boss gelmeden duruyordu.',
        "HATA:İndeks dışında: 2 (boyut 2). Son eleman 1 numarada, saymaya 0'dan başlanır.",
      ],
      [
        '90 kare, 60 karelik oyunda 1.5 saniye eder. Sayaç bu sürede kaça çıkıyor?',
        'Kareler saniye sanılmıştı, her karede bir düşman doğuyordu. Bir kare 1/60 saniye sürer. Oyunda bu süreyi sana `delta` verir.',
        '90',
      ],
    ],
    g: [
      [
        "Zehirlenen oyuncu yavaş yavaş can kaybediyor. `Poison` içindeki `update`, her tam 0.5 saniyede `health` değerini 2 azaltsın. Can 0'ın altına inmesin. Uzun bir karede birkaç kez azalması gerekebilir: 1.5 saniyede can 20'den 14'e iner.",
        'Gelen süreyi biriktirecek bir değişken lazım. 0.4 saniye gelirse can azalmaz ama o süre de kaybolmaz.',
      ],
      [
        'Dalgalar gittikçe zorlaşsın. `make_wave(n)` dalgayı `{"amount": ..., "interval": ...}` olarak versin. Düşman sayısı 3 + 2n. Aralık 1.0\'dan başlar, her dalgada 0.1 kısalır ve 0.3\'ün altına inmez. İlk dalgada n 0.',
        '20. dalgada hesap eksiye düşer. İki sayıdan büyüğünü veren fonksiyon hangisiydi?',
      ],
      [
        'Ekranda "slime x5, ork x2" yazacaksın. `roster` her türden toplam kaç düşman geleceğini bir sözlükte versin, mesela `{"slime": 5, "orc": 2}`. Aynı tür birkaç dalgada geçebilir.',
        "Bir türü ilk kez gördüğünde sözlükte daha yok. `get` ile 0'dan başlatabilirsin.",
      ],
    ],
  });

  YENIDEN('teshis', {
    b: {
      s: 'Beş arkadaşın oyununu denedi, beşi de "biraz sıkıcı" dedi. Yarın ilk iş ne yaparsın?',
      o: ['Birini oynarken izlerim', 'Yeni bir düşman eklerim', 'Müziği daha hareketli yaparım'],
      n: [
        'Belki de sıkıldıkları yerde hiç düşman yoktu. Nerede sıkıldıklarını daha bilmiyorsun.',
        'Kimse müzikten söz etmedi. Sebebi bilmeden seçtiğin her değişiklik bir tahmin.',
      ],
      a: 'Sıkıldıkları yeri bilmiyorsun. Yeni düşman eklersen belki sorunu saklarsın, belki büyütürsün. Önce nerede ve ne yaparken sıkıldıklarını gör.',
    },
    k: `Teşhis, bir sorunun belirtisinden sebebine gitmektir. Oyuncu sana belirtiyi söyler: "Sıkıldım." Sebebini çoğu zaman bilmez, onu sen ararsın.

Bir yarış oyunu düşün. Oyuncular ikinci turda bırakıyor. Tahminin şu: virajlar o kadar geniş ki kimse frene basmıyor. Bunu ölçebilirsin, oyuncular bir turda kaç kez frene basıyor? Sevilen bir yarış oyununda da sayı aynıysa sebep bu olmayabilir, başka bir tahmine geçersin. Seninkinde çok daha azsa virajlardan başlayabilirsin.

### Hangi sırayla?

- Oyuncuyu izle, en çok neyi tekrar ettiğine ve nerede yavaşladığına bak.
- Bir sebep tahmin et.
- Tahminin yanlışsa bunu gösterebilecek bir ölçüm seç.
- Sonucu sevilen oyunla karşılaştır. İki sayı yakınsa o sebebi ele, yenisini dene.
- Fark büyükse tek bir kuralı değiştir ve aynı ölçümü tekrarla.

İki kuralı birden değiştirirsen hangisinin işe yaradığını bilemezsin.

### Bu dersteki oyun

Sekiz odalı küçük bir zindan oyunu var. Her odada biraz yürünüyor, bir tuzak çıkıyor, düşmanlarla dövüşülüyor. Altınla iksir alınıyor. Aynı türden, sevilen bir oyunun sayıları da yanında duruyor, ölçümlerini onunla karşılaştır.

Bu derste oyuncu da simülasyon, sayılar gerçek insanlardan gelmiyor. Kendi oyununda ölçümü yaptıktan sonra oyuncuya nasıl hissettiğini de sor.`,
    c: [
      [
        "Toplam 100 saniye, 60'ı yürüyüş. Payı bulurken bütün süreye bölersin.",
        [
          '150, yürüyüşü dövüş süresine bölünce çıkar. Bölünecek sayı ikisinin toplamı.',
          '40 dövüşün payı. Fonksiyona yürüyüş süresi verildi.',
        ],
      ],
    ],
    h: [
      [
        'Yay 9 kez kullanılmış. Kılıca sıra gelince `top` kaç?',
        "Rekor hep 1 kalıyordu, bu yüzden 1'den büyük olan son silah kazanıyordu. Yeni birinciyi bulunca sayısını da sakla.",
        'sword',
      ],
    ],
    g: [
      [
        'Oyuncu zamanının ne kadarını yürüyerek geçiriyor? `idle_share` bunu bulsun. Her olay `{"kind": "walk", "time": 4}` gibi. `"walk"` olanların toplam süresini bütün olayların süresine böl. 3 saniye yürüyüp 1 saniye dövüştüyse sonuç 0.75. Hiç olay yoksa 0 döndür.',
        'İki toplam tut. Biri her olayda, öteki sadece yürüyüşte artsın. Olay yoksa neye bölmüş olursun?',
      ],
    ],
    s: {
      s: 'Testçiler "boss çok zor" diyor. On kişiden sekizi boss\'a 5 canın 1\'iyle gelip ölmüş. Dört canla gelen iki kişi ilk denemede geçmiş. İlk iş ne yaparsın?',
      o: [
        'Canın hangi odalarda gittiğine bakarım',
        "Boss'un canını azaltırım",
        'Boss kapısına bir can iksiri koyarım',
        'Geçen iki kişiyi saymam, fazla iyi oynuyorlar',
      ],
      n: [
        'Canı olan ilk denemede geçmiş. Boss onlara zor gelmemiş.',
        'Belki işe yarar. Ama canın neden gittiğini bilmeden koyarsan asıl sorun yerinde kalır.',
        'En çok şeyi o ikisi söylüyor: canla gelince boss geçiliyor.',
      ],
      a: "Şikâyet boss'u gösteriyor, kayıt ise boss'tan öncesini. Önce canın gittiği odayı bul, sonra ne yapacağına karar ver.",
    },
    kav: {
      ne: 'Belirti, oyuncunun fark edip söylediği şeydir. Sebep, onu ortaya çıkaran kuraldır.',
      ara: 'Bir oyunda sıkıldığın anı yakala. O sırada ekranda ne oluyordu, kaç saniyedir öyleydi?',
    },
  });

  YENIDEN('stil', {
    b: {
      s: "Bir arkadaşın can kodunu yazmış. Karakterin canı 10, iki kez üst üste 50 hasar yiyor. Ölüm müziği [[died]] signal'ine bağlı. Müzik kaç kez başlar?",
      o: ['İki kez', 'Bir kez', 'Hiç başlamaz'],
      n: [
        'Karakter bir kez ölüyor ama kod bunu hatırlamıyor. İkinci vuruşta can yine 0 oluyor.',
        '10 - 50 eksiye düşer, [[maxi]] onu 0 yapar. Şart tutar ve haber gider.',
      ],
      a: 'İlk vuruşta can 0 oldu. İkincisinde yine 0 oldu ve signal bir daha gönderildi. Başkasının kodunu okurken hep şunu sor: bu iki kez çağrılırsa ne olur? Bu dersteki dosya bunu tek satırla engelliyor, okurken onu bul.',
    },
    k: `GDScript dosyalarının çoğu aynı düzenle yazılır. Bu düzeni bilirsen 300 satırlık bir dosyada aradığını çabuk bulursun. Adlar da genelde İngilizcedir.

Yukarıdan aşağıya sıra şöyle:

~~~
class_name, extends
## belge yorumu   dosya ne işe yarıyor?
signal ...        dışarıya ne haber veriyor?
enum, const
@export var ...   editörden ne ayarlanıyor?
var health        dışarıdan ne okunuyor?
var _private      sadece bu dosya için
@onready var ...
_ready, _process ...
dışarıdan çağrılan fonksiyonlar
_ ile başlayan fonksiyonlar
~~~

### Dosyayı üç kez oku

- **İlkinde 30 saniye ayır.** Sadece [[class_name]], belge yorumu, signal'ler, [[@export]] satırları ve fonksiyon adlarına bak. Bu dosya ne işe yarıyor?
- **İkincisinde tek bir olayı takip et.** Mesela [[take_damage(10)]] çağrılınca sırayla ne oluyor? Can hangi satırda değişiyor, haber ne zaman gidiyor?
- **Üçüncüsünde farklı durumları sor.** Can 0 ise ne olur? Karakter ölüyse? Aynı fonksiyon iki kez çağrılırsa?

### Adlar ne söylüyor?

- [[is_]], [[has_]] ve [[can_]] ile başlayanlar [[true]] ya da [[false]] verir.
- [[_on_]] ile başlayan fonksiyonlar genelde bir signal'e bağlıdır.
- [[died]] ve [[health_changed]] gibi geçmiş zamanlı adlar signal'dir.
- Alt çizgiyle başlayan adlara başka dosyalardan dokunulmaz.
- Dosyalar, değişkenler ve fonksiyonlar [[snake_case]], sınıflar [[PascalCase]], sabitler [[CONSTANT_CASE]] yazılır.

### Setter

~~~
var ammo: int = 6:
    set = set_ammo
~~~

Bu yazımla [[ammo]] değişkenine her değer verildiğinde [[set_ammo]] çalışır. [[ammo -= 1]] bile bu fonksiyondan geçer. Okurken [[set =]] görürsen o fonksiyona mutlaka bak, değer değişince olanlar orada yazar. Baştaki 6 ise setter'dan geçmez.

### Sırada ne var?

Aşağıdaki dosyayı böyle oku, soruları cevapla, sonra ona kalkanı ekle. Eklerken can haberine dikkat et. Can çubuğu, kalkanın durdurduğu hasarı değil gerçekten giden canı öğrenmeli.`,
    c: [
      [
        "`health -= 3` setter'ı çağırır, bu yüzden iki satır yazılır. Baştaki 5 setter'dan geçmez.",
        [
          "Setter'daki `maxi` canı 0'ın altına indirmez.",
          'Baştaki değer verilirken setter çalışmaz, "set 5" yazılmaz.',
        ],
      ],
      [
        "İlk vuruş oyuncuyu öldürür, ikincisi `is_dead()` kontrolünden geri döner. Canı sınırlayan bir satır olmadığı için -2'de kalır, okurken bunu da fark etmelisin.",
        [
          'İkinci vuruş geldiğinde oyuncu ölüydü, can bir daha azalmadı.',
          "İlk vuruşta can 10'du. Oyuncu hayatta olduğu için vuruş sayıldı.",
          '0 olması için `maxi` ya da `clampi` gibi bir sınır gerekirdi, bu kodda yok.',
        ],
      ],
      [
        "İlk atış cooldown'ı başlatır. İkincisi hemen ardından geldiği için `can_shoot()` false verir ve mermi gitmez.",
        [
          'İki atışın arasında hiç süre geçmedi. `_cooldown` hâlâ 0.5.',
          "İlk atışta mermi vardı ve cooldown 0'dı. O atış oldu.",
          'Bir mermi gitti. Eksiye inmesi için üç atışın da sayılması gerekirdi.',
        ],
      ],
    ],
    h: [
      [
        '`has_item` true ya da false vermeli. `find` ne veriyor?',
        '`find` eşyanın kaçıncı sırada olduğunu verir: bulursa 0, bulamazsa -1. Bu sayı bool yerine geçseydi sonuç ters çıkardı, çünkü 0 false, -1 true sayılır. `has` doğrudan true ya da false verir.',
        'HATA:bool bekleniyordu, int verildi',
      ],
      [
        'Signal tanımında hangi değer önce geliyor? Gönderilen sırayla karşılaştır.',
        'Signal önce eski canı, sonra yeni canı bekliyor. Ters gönderince Godot hata vermez ama can çubuğu hasar alınca dolar.',
        '30 -> 50',
      ],
      [
        '`setup` içinde `speed` adında kaç şey var?',
        'Parametrenin adı değişkenle aynı olunca `speed` parametreyi gösterir ve satır onu kendisine eşitler. `self.speed` değişkeni gösterir. Parametreye `p_speed` adını vermek de çözer.',
        '100',
      ],
    ],
    g: [
      [
        "Can çubuğuna iki küçük fonksiyon lazım. `is_full_health` can tam doluysa `true` döndürsün. `health_ratio` canın ne kadarının dolu olduğunu versin: 4 canın 1'i kaldıysa 0.25. `maximum` 0 ise 0.0 döndürsün.",
        "İki int'i bölünce küsurat atılır, 1 / 4 sonucu 0 olur. Bölmeden önce birini float yap.",
      ],
      [
        'Karakter xp toplayınca seviye atlasın. `add_xp` içinde her 100 xp bir seviye eder: `xp` 100 azalsın, `level` 1 artsın, `leveled_up` yeni seviyeyle gönderilsin. Bir seferde birkaç seviye atlanabilir. Mesela 230 xp iki seviye eder, 30 xp kalır.',
        '230 xp gelince kontrolü kaç kez yapman gerekiyor? `if` yalnızca bir kez bakar.',
      ],
      [
        '`remove_item` eşya çantadaysa bir tanesini çıkarıp `true` döndürsün. Eşya yoksa çantaya dokunmadan `false` döndürsün. İki anahtar varsa biri kalmalı.',
        'Dizide `has` eşya var mı diye bakar, `erase` ilk bulduğunu siler.',
      ],
    ],
  });

  YENIDEN('envanter', {
    b: {
      s: 'Çantanda 1. yuva boş, 5. yuvada 3 iksir var. Bir yuva 5 iksir alıyor. Kod yuvaları baştan sona geziyor, iksiri sığdığı ilk yere koyuyor. Yeni iksir nereye gider?',
      o: ['1. yuvaya, tek başına', '5. yuvaya, ötekilerin yanına', 'Hiçbirine, çanta dolu görünür'],
      n: [
        'Oyuncu bunu isterdi. Ama kod 5. yuvaya gelmeden önce 1. yuvayı boş buluyor.',
        '1. yuva boş, 5. yuvada da iki iksirlik yer var.',
      ],
      a: 'Boş yuva önce geldi, iksir oraya kondu. Böyle giderse çantan birer ikişer iksirle dolar. Birazdan okuyacağın [[add]] bunu iki döngüyle çözüyor. Hangi döngü ne yapıyor, okurken bul.',
    },
    k: `Bu derste bir envanter modülü okuyacaksın. Gerçek oyunlarda göreceğin kodlara çok benziyor. Çanta belli sayıda yuvadan oluşuyor. Her yuva ya boş, yani [[null]], ya da içinde bir eşya yığını var.

### İlk kez göreceğin yazımlar

- [[StringName]]: Hızlı karşılaştırılan bir metin türü. Eşya kimlikleri için kullanılır, kodda [[&"potion"]] diye yazılır.
- [[p_item]]: Parametrenin adı sınıftaki [[item]] değişkeniyle karışmasın diye başına [[p_]] konmuş.
- [[##]]: Belge yorumu. Fonksiyonun ne yaptığını anlatır, editörde fareyi fonksiyonun üstüne getirince görünür.

Bir de tek satırda seçim var:

~~~
var text = "dolu" if count > 0 else "boş"
~~~

[[if]] ile [[else]] arasındaki şart tutuyorsa soldaki değer, tutmuyorsa sağdaki değer gelir.

### add neden iki döngü kullanıyor?

İlk döngü yarım kalmış yığınları doldurur, ikincisi boş yuvalara yeni yığın açar. Tek döngü olsaydı iksirler yarım yığın dururken boş yuvalara dağılabilirdi.

### Dönen sayı ne demek?

[[add]] eklenen miktarı değil, sığmayanı verir. Bunu sadece üstündeki belge yorumu söylüyor. Bir fonksiyonun ne döndürdüğünden emin değilsen önce oraya bak.

### Elle hesapla

[[max_stack]] 5 olsun, iki boş yuvaya 7 iksir ekle:

- İlk döngü dolduracak yığın bulamaz.
- İkinci döngü ilk yuvaya 5 koyar, [[amount]] 2 olur.
- Sonra ikinci yuvaya 2 koyar, [[amount]] 0 olur.
- Hepsi sığdığı için [[add]] 0 döndürür.

Şimdi aynı çantaya 4 iksir daha ekle. Her satırda [[amount]] kaç oluyor, [[add]] ne döndürüyor? Hangi yuvalar için [[slot_changed]] gönderildiğine de bak, ilk görevde bu işine yarayacak.`,
    c: [
      [
        '`and` önce soluna bakar. null görünce durur ve `stack.count` hiç okunmaz, bu yüzden hata çıkmaz.',
        [
          '`null.count` okunsaydı hata çıkardı. `and` sol taraf tutmayınca sağa bakmaz.',
          '1 sadece karşılaştırılan sınır. Dönen değer `stack.count`, yani 3.',
        ],
      ],
      [
        'İlk yuvaya 1, ikinciye 5 sığar. Dönen 2, yere düşecek iksir sayısı.',
        [
          '6, çantaya giren iksir sayısı. Fonksiyon kalan `amount` değerini döndürüyor.',
          'Bir yuva en fazla 5 alıyor. `mini` ikinciye 7 koymaz.',
          'İlk yuvada bir, ikincide beş boş yer vardı.',
        ],
      ],
      [
        '`resize(4)` dört boş yuva açar, içleri null olur. Çantanın boyu sabit kalır, bir yuvanın dolu olup olmadığına null ile bakarsın.',
        [
          '`size` dolu yuvaları değil, bütün yuvaları sayar. Kılıç da 0 numaralı yuvada durmuyor.',
          'Boş yuvada 0 değil, null durur.',
          '`resize` baştan dört yuva açtı. Kılıcı 1 numaraya koymak çantayı kısaltmaz.',
        ],
      ],
    ],
    h: [
      [
        'Çantada boş yuva yok. Dönen 0, çağıran koda hangi yuvayı gösteriyor?',
        'Boş yuva yokken 0 dönmek "ilk yuva boş" demektir ve oradaki eşyanın üzerine yazılır. "Bulunamadı" için -1 kullanılır.',
        '0',
      ],
      [
        'Yuvada zaten 7 eşya var. En fazla kaç tane daha sığar?',
        'Sığan miktar bulunurken yuvadaki 7 eşya hesaba katılmıyordu. Boş yer 10 - 7 = 3.',
        '13',
      ],
      [
        'Döngü ilk yuvada duruyor. O yuvanın içinde ne var?',
        'Boş yuva null olduğu için "count" değeri okunamaz ve oyun ilk yuvada durur. Önce yuvanın dolu olup olmadığına bak.',
        'HATA:null bir değer indekslenemez (null instance).',
      ],
    ],
    g: [
      [
        "Yerden topladığın eşyalar yığınlara bölünsün. `split` sayıyı en fazla `max_stack` büyüklüğünde yığınlara ayırsın. 12 eşya ve 5'lik yığın için sonuç `[5, 5, 2]`. Hiç eşya yoksa boş dizi dönsün.",
        'Her seferinde bir yığın ayır ve onu sayıdan düş. Son yığın daha küçük olabilir.',
      ],
      [
        'Çantaya bu eşyadan daha kaç tane sığar? `free_space` toplam boş yeri bulsun. `slots` içinde boş yuvalar `null`, ötekiler o yuvadaki eşya sayısı. Bir yuva `cap` kadar eşya alıyor. Hepsi aynı eşya.',
        'Boş yuvada `cap` kadar yer var. İçinde 3 eşya olan yuvada ne kadar kalır?',
      ],
      [
        'Oyuncu "Çantayı düzenle" düğmesine bastı. `compact` dolu yuvaları sıralarını bozmadan başa toplasın, geri kalanlar `null` olsun. Yuva sayısı değişmesin.',
        'Önce dolu olanları ayrı bir diziye al. Sonra o diziyi eski boyuna getir, `resize` yeni yuvaları `null` yapar.',
      ],
    ],
  });

  YENIDEN('fsm', {
    b: {
      s: 'Aynı Dash nesnesi oyun boyunca kullanılıyor. İlk dash çok güzel. İkincisi daha başlarken bitiyor. Neden?',
      o: [
        '[[left]] bir kez doldu, bir daha dolmuyor',
        "İkinci dash'te [[delta]] daha büyük geliyor",
        "Dash nesnesi ilk dash'ten sonra siliniyor",
      ],
      n: [
        '[[delta]] bir karenin süresi, kaçıncı dash olduğuna bağlı değil.',
        'Nesne silinseydi hata alırdın. Burada aynı nesne, içindeki eski sayıyla kullanılıyor.',
      ],
      a: '[[left := 0.2]] sadece nesne yapılırken bir kez çalışır. İlk dash onu bitirdi, ikincisinde süre kalmadı. Her seferinde yeniden dolması gereken şeyi [[enter()]] içine yaz.',
    },
    k: `State pattern, state machine'deki her durumu ayrı bir sınıfa koyar. Daha önce state machine'i [[enum]] ve [[match]] ile yazmıştın. Durumlar çoğalınca o [[match]] yüzlerce satır olabilir. Bu yüzden büyük projelerde her durumun kendi sınıfı ya da kendi node'u olur.

Yavaşça yürünen bir gizlenme durumu şöyle yazılır:

~~~
class SneakState extends State:
    func enter() -> void:
        player.speed = 80.0

    func exit() -> void:
        player.speed = 200.0

    func update(_delta: float) -> String:
        if player.input_dir == 0.0:
            return "Idle"
        player.velocity.x = (
            player.input_dir * player.speed)
        return ""
~~~

- [[enter]] duruma girerken bir kez çalışır, baştaki değerleri hazırlar. Burada hızı düşürüyor.
- [[update]] o durumdayken her karede çalışır. Geçilecek durumun adını verir, boş metin "burada kal" demektir.
- [[exit]] durumdan çıkarken bir kez çalışır ve [[enter]] içinde değişeni eski haline getirir.

### Kodu okurken bak

- **Bütün durumlarda ne ortak?** [[State]] sınıfında üç fonksiyon var ve içleri boş. Her durum kendine gerekeni yazıyor.
- **Geçişi kim yapıyor?** Durum sadece geçmek istediği durumun adını veriyor. Geçişi [[Player]] içindeki [[tick]] yapıyor.
- **Bilgiler nerede duruyor?** Herkesin kullandıkları [[player]] içinde. Kalan süre gibi tek bir duruma ait bilgi ise o durumun kendi içinde.

[[_delta]] başındaki alt çizgi "bu parametreyi burada kullanmıyorum" demek, Godot böylece uyarı vermez.

[[tick()]] kolay denenebilsin diye yazıldı. Gerçek oyunda onu [[_physics_process]] çağırır.

### Yeni durum eklemek

Yeni bir davranış için eski durumların içini değiştirmek yerine yeni bir sınıf eklersin. Buna açık/kapalı ilkesi (open/closed principle) denir.

### Sık yapılan hata

Durum nesneleri baştan bir kez yapılır ve oyun boyunca tekrar kullanılır. Bir sayaca sınıfın içinde verdiğin ilk değer bu yüzden ikinci girişte geri gelmez. Yeni durumunu en az iki kez üst üste dene, ikisi de aynı sürüyor mu?`,
    c: [
      [
        'Jump kendi `enter` fonksiyonunu yazmış ama `super()` ile üst sınıftakini de çağırıyor. Fall hiç yazmadığı için üst sınıftaki çalışır.',
        [
          '`super()` satırı, "jump" yazılmadan önce üst sınıftaki `enter` fonksiyonunu çalıştırır.',
          "Fall boş görünse de `enter` ona State'ten geçer.",
        ],
      ],
      [
        'İlk geçişte çıkılacak bir durum yok. İkincisinde önce eski durumun `exit()`, sonra yeninin `enter()` fonksiyonu çalışır.',
        [
          '`change_state` önce `exit()`, sonra `enter()` çağırıyor. Sıra ters.',
          'Başta `current` boş, bu yüzden ilk geçişte `exit()` çağrılmaz.',
          'İkinci geçişte "idle" durumundan çıkılıyor, onun da satırı var.',
        ],
      ],
      [
        'Boş metin "olduğun yerde kal" demek. Durum ancak karakter yere değince değişir.',
        [
          'Üçüncü turda `on_floor` true. Orada "Idle" dönüyor.',
          'İkinci turda karakter hâlâ havada, boş metin döndü.',
          'Karakter zıplama durumunda başlıyor ve ilk iki turda havada.',
        ],
      ],
    ],
    h: [
      [
        'İlk dash bitince `left` kaç oluyor? İkinci `enter()` onu değiştiriyor mu?',
        'Aynı nesne yeniden kullanılıyor. Girişte `left` yeniden 0.2 yapılmazsa ikinci dash hemen biter.',
        'true',
      ],
      [
        'Hız 150 ile başlıyor. `enter` sonrasında kaç, `exit` sonrasında kaç?',
        '`enter` hızı ikiyle çarpıyor, `exit` ise 100 çıkarıyordu. Hız 100 iken ikisi aynı sonucu verdiği için hata görünmez. `exit`, `enter` ne yaptıysa tam tersini yapmalı.',
        '200',
      ],
      [
        '`update` hangi metni döndürüyor? Sözlükteki anahtarlarla harf harf karşılaştır.',
        'Sözlükte "Run" var, "run" yok. Durum adları metin olunca tek harf oyunu durdurabilir. Bu yüzden adları `const` olarak yazanlar da var.',
        'HATA:Sözlükte "run" anahtarı yok. Emin değilsen .get(anahtar, varsayılan) ya da .has(anahtar) kullan.',
      ],
    ],
    g: [
      [
        'Geçişleri tabloyla çalışan bir `Machine` yaz. `add(key, next)` bir durumu ve geçiş tablosunu ekler, mesela `add("closed", {"open": "opened"})`. İlk eklenen durum `current` olur. `fire(event)`, bulunduğun durumun tablosunda bu olay varsa oraya geçip `true` döndürür. Yoksa durum değişmez, `false` döner.',
        'Bütün tabloları tek bir sözlükte, durum adıyla sakla. `fire` önce `current` durumunun tablosuna bakar.',
      ],
      [
        '`JumpState` sınıfını yaz. `enter()` oyuncunun `velocity_y` değerini -400.0 yapsın. `update()` oyuncu yerdeyse, yani `on_floor` true ise `"Idle"`, havadaysa `""` döndürsün.',
        'İkisi de `player` içindeki değerlerle çalışıyor. `State` sınıfındaki iki fonksiyonu aynı adlarla yeniden yaz.',
      ],
      [
        '`change_state` geçişleri saysın. Karakter zaten o durumdaysa hiçbir şey yapma. Yoksa eski durumu `previous` içine yaz, `state_name` değerini değiştir ve `changes` değerini 1 artır.',
        '`state_name` değiştikten sonra eski adı artık bulamazsın. Hangisini önce yazmalısın?',
      ],
    ],
  });

  YENIDEN('ayikla', {
    b: {
      s: 'Oyun durdu. Godot diyor ki: [[text]] özelliğine ulaşılamadı, çünkü [[null]] üstünde arandı. Yer: [[hud.gd]], 14. satır. Oraya [[level.gd]] 40. satırdan gelinmiş. Boş olan ne?',
      o: [
        '[[$Bar/Coins]], öyle bir node bulunamadı',
        '[[coins]], içine hiç sayı konmamış',
        '[[hud]], 40. satırda boş gelmiş',
      ],
      n: [
        '[[coins]] eşittirin sağında. Mesaj ise [[text]] özelliğinin arandığı yeri söylüyor.',
        '[[hud]] boş olsaydı oyun 40. satırda dururdu, 14. satıra hiç gelmezdi.',
      ],
      a: "Mesaj sana noktanın solundaki şeyin boş olduğunu söylüyor, yani [[$Bar/Coins]]. [[hud]] boş olsaydı oyun 40. satırda dururdu. Büyük ihtimalle node'un adı ya da yeri değişmiş.",
    },
    k: `Hata mesajı, neyin yanlış gittiğini, hangi satırda olduğunu ve oraya nasıl gelindiğini söyler. Hatayı ararken önce onu oku.

~~~
Invalid access to property or key 'text'
on a base object of type 'null instance'.
   at: update_ui (res://hud.gd:14)
   at: _on_coin_taken (res://level.gd:40)
~~~

İlk cümle Godot'nun ne yapmaya çalıştığını söylüyor: [[text]] özelliğine ulaşmak istemiş ama karşısında [[null]] bulmuş. Altındaki satırlar yeri gösteriyor. Oyun [[hud.gd]] dosyasının 14. satırında durmuş, oraya [[level.gd]] dosyasının 40. satırından gelinmiş.

Önce 14. satıra git ve [[.text]] yazısının soluna bak, boş olan şey o. Orada bir sorun göremezsen onu çağıran 40. satıra geç.

### Sık göreceğin mesajlar

- **null instance:** Node'un yolu yanlış, [[@onready]] unutulmuş ya da [[@export]] boş kalmış olabilir.
- **Nonexistent function 'x' in base 'y':** Nesne senin sandığın türde değil ya da fonksiyonun adı yanlış.
- **previously freed:** Node silinmiş. Hâlâ duruyor mu diye [[is_instance_valid]] ile bakabilirsin.
- **Out of bounds get index '3':** Dizi o kadar uzun değil. [[size()]] ile [[size() - 1]] karışmış olabilir.
- **Invalid operands 'String' and 'int':** Metinle sayı toplanmaya çalışılmış, [[str()]] unutulmuş.

### Mesaj yetmediyse

- **Hatayı yeniden çıkar.** Onu her seferinde çıkaran en kısa yolu bul.
- **Tahmin et, sonra bak.** "Burada can 30 olmalı" de. Sonra [[print]] ile yazdır ya da satıra kesme noktası (breakpoint, F9) koy.
- **Emin olduğun şeyi yaz.** [[assert(health >= 0)]] şart yanlış çıkarsa oyunu tam o satırda durdurur. Sadece sen geliştirirken çalışır, yayınladığın oyunda atlanır. Bu yüzden oyunun bir kuralını [[assert]] içine yazma.
- **İkiye böl.** Değer başta doğru, sonda yanlışsa ortasına bak. Hatanın hangi yarıda olduğunu böyle bulursun.
- **Her seferinde tek şey değiştir.** Yoksa neyin düzelttiğini bilemezsin.

Hiç mesaj vermeyen hatalarda da bu adımlar işe yarar. Orada ipucun, beklediğinden farklı çıkan sonuçtur.

### Sık yapılan hata

Mesajı susturmak için [[if x != null]] yazmak çoğu zaman hatayı saklar. Önce neden [[null]] olduğunu bul. Düzelttikten sonra aynı olayı yeniden yap ve mesajın gerçekten gittiğini gör.`,
    c: [
      [
        'Sondan başa silince sadece silinen elemanın sağındakiler kayar. Onlara zaten bakılmıştı.',
        [
          "Döngü en sondaki 4'ten başlıyor. 4 çift sayı, silinir.",
          'Baştan sona silseydin döngü olmayan bir sıraya bakabilirdi. Sondan başlayınca kalanların yeri değişmez.',
        ],
      ],
      [
        'Metinler harf harf karşılaştırılır. "9" ile başlayan, "1" ve "2" ile başlayanlardan sonra gelir. Skor tablon garip sıralanıyorsa sayılar metin mi diye bak.',
        [
          'Sayı olsalardı böyle sıralanırdı. Tırnak içinde oldukları için metin sayılıyorlar.',
          '`sort` küçükten büyüğe sıralar. Büyükten küçüğe olsa bile "9" en başa gelirdi.',
        ],
      ],
      [
        "0.1 bilgisayarda tam tutulamaz. Üç kez toplayınca 0.3'ten çok az farklı çıkar. Float'ları `==` yerine `is_equal_approx` ile karşılaştır.",
        [
          '`==` tam eşitlik ister. Toplamda çok küçük bir fazlalık var.',
          'İkisini ters düşünmüşsün. Küçük farkı kabul eden `is_equal_approx`.',
          'Fark çok küçük olduğu için `is_equal_approx` bunları eşit sayar.',
        ],
      ],
    ],
    h: [
      [
        'Parantezin içi kaç çıkıyor? Bölünen iki sayının türüne bak.',
        '100 ile 125 int olduğu için bölümün küsuratı atılıyor ve 0 kalıyordu. Biri float olunca sonuç 0.8 olur.',
        '0',
      ],
      [
        'Listede üç düşman var. Döngü kaç kez dönüyor?',
        '`range` verdiğin sayıyı zaten almaz. Bir daha 1 çıkarınca döngü son düşmana hiç gelmiyordu, o da patlamadan sağ kurtuluyordu.',
        '[20, 30, 50]',
      ],
      [
        '"blue" için `or` sözcüğünün iki yanını ayrı ayrı oku. Sağ taraf neyi karşılaştırıyor?',
        '`or` sözcüğünün sağında tek başına duran "orange" dolu bir metin, yani hep true sayılır. Karşılaştırmayı iki tarafta da yazman gerekir.',
        'true\ntrue',
      ],
    ],
    g: [
      [
        'Olmayan bir sıraya bakınca oyun durmasın. `safe_get`, `index` geçerliyse o elemanı, geçerli değilse `fallback` değerini döndürsün. Eksi numaralar da geçersiz sayılsın.',
        "Geçerli numaralar 0'dan başlar. İki elemanlı bir dizide en büyük geçerli numara kaç?",
      ],
      [
        'Hata mesajından satır numarasını al. `error_line("res://hud.gd:14")` 14 döndürsün, sayı olarak.',
        '`split(":")` metni iki noktalardan böler. `res://` içinde de iki nokta var, sana hangi parça lazım?',
      ],
      [
        'Karelerin kaç milisaniye sürdüğü kaydedilmiş, takılmanın başladığı yeri arıyorsun. `first_spike`, `limit` değerini aşan ilk karenin sıra numarasını döndürsün. Öyle bir kare yoksa -1 döndürsün. Limite tam eşit olan aşmış sayılmaz.',
        'İlk bulduğun yerde `return` ile çıkabilirsin. -1 ancak bütün karelere baktıktan sonra döner.',
      ],
    ],
  });

  YENIDEN('duzenle', {
    b: {
      s: 'Dün üye indirimi %20\'den %25\'e çıktı. Bugün bir oyuncu "iksirde indirimim eksik" diyor. Bu hata **bir daha olmasın** diye ne yaparsın?',
      o: [
        'Oranı tek yere yazıp ona ad vermek',
        'Üç satıra da hatırlatma yorumu koymak',
        'Her değişiklikten sonra üçünü de denemek',
      ],
      n: [
        'Yorumu okumayı da unutabilirsin. Aynı sayı hâlâ üç yerde yazılı kalır.',
        'Denemek hatayı yakalar ama her seferinde yine üç satırı değiştirmen gerekir.',
      ],
      a: 'İndirim üç satırda ayrı ayrı yazılı, birini değiştirmeyi unutmuşlar. Onu tek bir yere yazarsan unutacak bir şey kalmaz. Fiyatlar için de üç ayrı [[if]] yerine küçük bir tablo yeter.',
    },
    k: `Refactor, kodun yaptığı işi değiştirmeden yazılışını düzeltmektir. Oyuncu hiçbir fark görmez ama sen kodu daha kolay okur ve değiştirirsin.

### Önce test

Bir şeyi bozduğunu hemen görebilmen için önce test gerekir. Test yoksa eski sonuçları bir kenara yaz: her eşyanın normal ve indirimli fiyatı kaç? Bu derste testler hazır. Bir kısmı eski fiyatlara, bir kısmı yeni eşyaya ([["shield"]]) ve kodun düzenine bakıyor.

### Nereleri düzeltmeli?

- **Anlamı belli olmayan sayılar:** [[if x > 37]] satırında 37 ne? Ona bir ad ver, [[const]] yap.
- **Kopyalanmış satırlar:** Aynı satır üç yerde varsa birini düzeltip ikisini unutabilirsin.
- **Uzun fonksiyonlar:** Ekrana sığmıyorsa küçük fonksiyonlara böl.
- **Bir şey anlatmayan adlar:** [[d]], [[tmp2]], [[data]].
- **Uzayıp giden** [[if type == ...]] **satırları:** Çoğu zaman yerine bir tablo (Dictionary) koyabilirsin.

Düşmanların hasarı tabloya şöyle çevrilir:

~~~
# önce
if type == "slime": damage = 1
elif type == "orc": damage = 3

# sonra
const DAMAGE := {"slime": 1, "orc": 3}
var damage: int = DAMAGE.get(type, 0)
~~~

İki kod da aynı sonucu verir. [[get]] tabloda olmayan bir tür için 0 döndürür. Yeni bir düşman gelince artık [[elif]] eklemezsin, tabloya bir satır yazman yeter.

### Küçük adımlarla ilerle

Bir adı değiştir ve çalıştır. Bir parçayı fonksiyon yap ve yine çalıştır. Test bozulursa sebebi son yaptığın değişikliktir, onu geri al. Kalkanı da eski fiyatların hepsi aynı kaldıktan sonra ekle.

Kod rahat okunuyorsa orada dur. İleride belki lazım olur diye fazladan kod ekleme.`,
    c: [
      [
        '"normal" tabloda yok. `get` onun yerine verdiğin 1.0 değerini döndürür ve hasar 10 kalır.',
        [
          '0 çıkması için `get` içindeki ikinci değerin 0 olması gerekirdi.',
          '`RATES["normal"]` yazsaydı hata çıkardı. `get` hata vermez.',
        ],
      ],
      [
        '3 × 1.5 = 4.5. İlk satır küsuratı iki kez atar, 4 + 4 = 8. İkincisi önce toplar, küsurat kalmaz ve 9 çıkar. Kısaltırken `int` yer değiştirirse sonuç da değişebilir.',
        [
          "İlk satırda her 4.5 ayrı ayrı 4'e iniyor.",
          'İkinci satırda 6 × 1.5 tam 9 eder, atılacak küsurat yok.',
          'Satırları ters düşünmüşsün. Küsuratı iki kez atan ilk satır.',
        ],
      ],
      [
        'Her etiket sonucu çarpar. İki "crit" 10\'u 40 yapar. İkincide 10 × 2 × 0.5 = 10 eder, tabloda olmayan "fire" 1.0 sayılır.',
        [
          '"crit" listede iki kez var, ikisi de çarpılır.',
          '"fire" tabloda yok ama `get` onun için 0 yerine 1.0 veriyor.',
          '25 çıkması için çarpanların toplanması gerekirdi. Kod onları sırayla çarpıyor.',
        ],
      ],
    ],
    h: [
      [
        "4'e 5'lik alanın her karesi 3 altın. Alan kaç, fiyat kaç olmalı?",
        'Alan hesabı ikinci kez, bu kez yanlış yazılmış: 4 + 5 × 3 = 19. Hazır olan `area` fonksiyonunu çağırınca 60 çıkar.',
        '19',
      ],
      [
        '110 yerine 95 çıkıyor. Hangi eşya eksik sayılmış, hangisi iki kez?',
        'Satır kopyalanıp fiyatı değiştirilmiş ama eşyanın adı eski kalmıştı. Fiyatları tabloya koyup döngüyle toplasaydın bu hata olmazdı.',
        '95',
      ],
      [
        'Oyuncu hayatta ama mermisi yok. İki engelden kaçı var?',
        'Ateş etmek için hayatta olmak ve mermi gerekiyor, birinin eksik olması yeter. "Biri eksikse" demek için `or` yazılır, `and` ikisinin birden eksik olmasını bekliyordu.',
        'bang\nbang',
      ],
    ],
    g: [
      [
        'Zemin karakterin hızını değiştirsin. `speed_for` "road" için 1.5, "mud" için 0.5, "ice" için 2.0, diğerleri için 1.0 döndürsün. `elif` kullanma.',
        'Zeminleri ve hızları bir sözlüğe yaz. Listede olmayan zemin için `get` işine yarar.',
      ],
      [
        '`DROPS` tablosu hazır, her türün kaç altın bıraktığı orada yazıyor. `total_drops`, ölen düşmanların bıraktığı toplam altını bulsun. Tabloda olmayan tür 0 altın bırakır.',
        'Aynı tür listede birkaç kez geçebilir. Her ölen için tabloya bir kez bak.',
      ],
      [
        'Aynı satırın üç kopyası var ve birinde sınır unutulmuş. `level_up` içinde `"hp"`, `"mp"` ve `"str"` 10\'ar artsın, hiçbiri 100\'ü geçmesin. Kopyaların yerine bir döngü yaz.',
        'Üç satırda değişen tek şey anahtarın adı. Döngü bu adları gezsin.',
      ],
    ],
  });

  YENIDEN('sessizhata', {
    b: {
      s: 'Bugünkü listeye peynir ekledin, sonra dünkü listeyi yazdırdın. Bu kod çalışınca ekranda ne görürsün?',
      o: ['Dünkü listede peynir de var', 'Dünkü listede sadece ekmek var', 'Hata verir'],
      n: [
        'Listenin kopyası alınsaydı böyle olurdu. [[yesterday = today]] kopya yapmaz.',
        'Bütün satırlar geçerli, Godot hiçbir şeyden şikâyet etmez.',
      ],
      a: 'Liste kopyalanmadı, iki ad da aynı listeyi gösteriyor. Bugüne eklediğin peynir düne de eklendi.',
    },
    k: `Sessiz hata, mesaj vermeyen ama yanlış çalışan koddur. Oyun durmaz, konsolda da bir şey yazmaz.

Bir oyuncu şöyle yazmış: "Kaydettim, mağaraya girdim, öldüm, yükledim. Mağarada aldığım kılıç hâlâ bendeydi. Şikâyetçi değilim ama haberiniz olsun." Kayıt, kaydettiği andaki çantayı saklamamış.

### Aynı dizinin iki adı

Dizide ve sözlükte [[a = b]] kopya yapmaz. İki ad da aynı diziyi gösterir, birini değiştirince öteki de değişir. Ayrı bir dizi için [[duplicate()]] çağırırsın:

~~~
var team = ["Ada", "Can"]
var same = team
var copy = team.duplicate()
team.append("Ece")
print(same.size())   # 3
print(copy.size())   # 2
~~~

[[same]] aynı dizinin ikinci adı olduğu için Ece'yi o da görüyor. [[copy]] ise Ece gelmeden önce ayrılmış başka bir dizi.

### Testte birkaç adım gerekir

Bu hatayı tek bir fonksiyon çağırarak göremezsin. Kaydedip hemen yüklersen çanta zaten aynıdır, test geçer. Testin oyuncunun yaptıklarını sırayla yapmalı: kaydet, bir eşya al, yükle, çantaya bak.

İki diziyi [[==]] ile karşılaştırabilirsin. [[bag == ["potion", "key"]]] içindekiler ve sıraları aynıysa [[true]] verir.

### Düzelttikten sonra

Testi silme. Kod ileride değişirse aynı hata geri gelebilir, test o zaman sana haber verir. Tek bir sırayla da yetinme: oyuncu başka neleri arka arkaya yapabilir?`,
    c: [
      [
        '`b` aynı dizinin ikinci adı, 3 de ona eklenmiş oldu. `c` ise önceden ayrılmış başka bir dizi.',
        [
          '`b = a` yeni bir dizi yapmaz. `a` büyüyünce `b` de büyür.',
          '`c`, 3 eklenmeden önce kopyalandı ve ayrı kaldı.',
        ],
      ],
    ],
    h: [
      [
        'Yedek 10 can göstermeli. `player` hasar alınca yedek neden değişiyor?',
        'Yedek sandığın şey oyuncunun kendisiydi. Oyuncu hasar alınca yedek de aldı. `duplicate()` ayrı bir sözlük verir.',
        '6',
      ],
    ],
    g: [
      [
        'Dükkânda "alırsan çantan böyle olacak" diye göstereceksin. `with_item`, eşyanın eklendiği yeni bir dizi döndürsün. Verilen `bag` değişmesin, oyuncu daha eşyayı almadı.',
        'Şu anki kod oyuncunun kendi çantasına ekliyor. Eklemeden önce ne yapmalısın?',
      ],
    ],
    s: {
      s: 'Bir hatayı düzelttin, sonra ona bir test yazdın. Test ilk çalıştırmada geçti. Şimdi ne yaparsın?',
      o: [
        'Düzeltmeyi geçici olarak geri alır, testin kaldığını görürüm',
        'Testi birkaç kez daha çalıştırırım',
        'Kaydederim, test geçiyor',
        'Başka bir fonksiyona da test yazarım',
      ],
      n: [
        'Aynı kod aynı cevabı verir. Yeni bir şey öğrenmezsin.',
        'Belki test hatalı kodda da geçiyordu. Bunu daha görmedin.',
        'İyi fikir ama önce bu testin işe yaradığından emin ol.',
      ],
      a: 'Test hiç kalmadıysa hatayı yakalayıp yakalamadığını bilemezsin. Düzeltmeyi geri al ve testin kaldığını gör. Sonra düzeltmeyi yerine koy.',
    },
    kav: {
      ne: 'Bir kez görülen hatanın geri dönüp dönmediğine her seferinde bakan test.',
      ara: 'Güncelleme notlarında "yeniden düzeltildi" yazan bir satır ara. O hata neden geri gelmiş olabilir?',
    },
  });

  YENIDEN('final', {
    b: {
      s: "Dash yaparken dikene çarptın. Hasar kodu seni geri savuracak hızı verdi. Ama dash'in bitmesine daha birkaç kare var. Ne görürsün?",
      o: [
        'Dash sürer, dikenin içine dalarsın',
        "Geri savrulursun, hasar dash'i bitirir",
        'İki hız toplanır, havada asılı kalırsın',
      ],
      n: [
        'Hasar kodu [[dash_time_left]] değerine hiç dokunmuyor. Dash hâlâ sürüyor.',
        '[[=]] hızları toplamaz, eskisini silip yenisini yazar.',
      ],
      a: 'Hasar hızı bir kez yazdı, sonraki karede dash onun üstüne yazdı. O yüzden dikenin içine girdin. Tek başına doğru çalışan kodlar bir araya gelince böyle karışabilir. Bu projede en çok bununla uğraşacaksın.',
    },
    k: `Bu projede kendi platform oyununu yapacaksın. Bir kâşif mağaradan kaçıyor. Paraları toplayacak, dikenlerden kaçacak, yaratıkları vuracak ve çıkışa gidecek.

Hızları, süreleri, kendi değişkenlerinin adlarını ve kodun düzenini sen seçiyorsun. Testler sadece karakterin ne yaptığına bakıyor.

### Değişmeyen adlar

Sahne şu adları kullanıyor, bu yüzden aynen yazılmaları gerekiyor:

- **Para:** [[coin_collected()]], [[score]], [[score_changed]]
- **Hasar:** [[take_damage(source)]], [[health]], [[died]]
- **Mermi:** [[bullets]]
- **Yaratık:** [[update_enemy(d, player, delta)]]
- **Kamera ve bölüm:** [[update_camera(target, delta)]], [[LEVEL]]

### Adım adım kurmak

Oyun 13 küçük adımda kuruluyor. Önce karakteri yürütüp bir platformdan ötekine geçirirsin, sonra dash, para, diken, mermi ve yaratık gelir. Eski derslerde yazdığın kodlar her adımın altında duruyor, onlardan parça alabilirsin.

Yeni bir özellik çalışınca eski hareketleri de bir kez dene. Mesela dikeni ekledikten sonra üzerinden zıpla, sonra dash ile içinden geçmeye çalış.

### Parçalar aynı karede çalışınca

En çok uğraştıran kısım, tek başına çalışan parçaları birlikte çalıştırmak. Yürüme, dash ve savrulma aynı [[velocity]] değerine yazar ve en son yazan kazanır. Yeni bir kural eklerken eskilerle aynı anda çalışabileceği bir durum bul ve hangisinin önde olacağına kodu yazmadan önce karar ver.`,
    c: [
      [
        "Bölüm 5 sütun ve 3 satır, her tile 32 piksel: 160 × 96. `find` saymaya 0'dan başladığı için X 3. sırada.",
        [
          'İlk hesap bir satırın uzunluğunu, yani genişliği kullanıyor. Yükseklik ikinci sırada.',
          "4 çıkması için saymanın 1'den başlaması gerekirdi. İlk karakter 0 numara.",
        ],
      ],
    ],
    h: [
      [
        'Kilit 0.25 saniyeden başlıyor. Şart bu değerde tutuyor mu?',
        "Kilit 0.5'ten küçük olduğu için hiç çalışmıyordu ve yön tuşu savrulmayı siliyordu. Süre bitene kadar sürmesi için 0'dan büyük olup olmadığına bakılır.",
        '200',
      ],
    ],
    g: [
      [
        'Bölümünde kaç para var? `count_items`, satırlardan oluşan `level` içinde verilen `tile` karakterinden kaç tane olduğunu bulsun. Mesela `["#C#", "CC."]` içinde `"C"` 3 kez geçiyor.',
        'Önce satırları, sonra her satırın karakterlerini gez. İç içe iki döngü gerekiyor.',
      ],
    ],
  });

  YENIDEN('bitir', {
    b: {
      s: 'Oyunun saniyede ortalama 60 kare çiziyor. Ama oyuncu "her dalgada kasıyor" diyor. Kim haklı?',
      o: [
        'Oyuncu, tek bir kare çok uzun sürüyor olabilir',
        'Sayı haklı, 60 kare yeter',
        'İkisi de, oyuncunun ekranı bozuk',
      ],
      n: [
        '60 bir ortalama. Tek bir karenin ne kadar sürdüğünü göstermez.',
        'Takılma her seferinde dalga gelince oluyor. Ekran bozuk olsaydı dalgayı beklemezdi.',
      ],
      a: '59 kare hızlı, bir kare çok yavaşsa ortalama yine güzel çıkar. Ama ekran o karede donar ve oyuncu bunu görür.',
    },
    k: `Kare bütçesi (frame budget), bir karenin en fazla ne kadar sürebileceğidir. Oyun saniyede 60 kare çiziyorsa her kareye 1000 / 60, yani yaklaşık 16,7 milisaniye düşer. Hareket, çarpışma ve çizim bu sürede bitmeli.

Bir kare geç kalırsa ekran bir an donar, oyuncu buna "kasıyor" der. Dalganın geldiği tek kare 80 milisaniye sürerse ortalama yine iyi görünebilir ama oyuncu o karede donmayı görür. Bu yüzden ortalamanın yanında en uzun kareye de bakılır.

### Bu derste kullanılanlar

- [[frames]]: Her karenin kaç milisaniye sürdüğünü tutan dizi.
- [[BUDGET]]: Bir karenin en uzun süresi, 16.7.
- [[spawn_wave(count)]]: Bu kadar düşmanı sıraya ekler.
- [[waiting]]: Sırada bekleyen düşman sayısı.
- [[tick()]]: Her karede bir kez çalışır, o karede gelen düşman sayısını verir.

### Yavaş kareyi bulmak

Dalgadan hemen önceki ve sonraki kareleri karşılaştır. Düşman oluşturma, hareket ve çarpışma arasından hangisinin süresi artmış? Tek bir şey değiştir, sonra aynı dalgayla yeniden ölç.

### İşi karelere yaymak

Bir iş tek kareye sığmıyorsa birkaç kareye bölünebilir. Oyunun geri kalanı 6 ms sürüyorsa bütçeden yaklaşık 10,7 ms kalır. Her düşman 2 ms sürüyorsa bir kareye en fazla kaç düşman sığar?

Sayıyı çok küçük seçmek de sorun çıkarır, son düşman geç gelir. Saniyede 60 kare varsa yarım saniyede 30 kare geçer. Seçtiğin sayıyla 40 düşman kaç karede biter, bu süreyle karşılaştır.`,
    c: [
      [
        "Ortalama 26 ms ama oyuncunun gördüğü 80 ms'lik donma. `max` en uzun kareyi verir.",
        [
          '8 en sık geçen süre. Ortalamada 80 de hesaba katılır: 104 / 4 = 26.',
          '`max` ortalamayı vermez, dizideki en büyük sayıyı bulur.',
        ],
      ],
    ],
    h: [
      [
        "10 düşman bekliyor, ilk karede 4'ü doğuyor. Sonra `waiting` kaç olmalı?",
        'Dört düşman doğunca kalan altısı da siliniyordu. Sıradan sadece doğanları çıkarınca ötekiler sonraki kareleri bekler.',
        '400',
      ],
    ],
    g: [
      [
        '`frames_needed` bir işin kaç kareye yayılacağını bulsun. `count` tane iş var, bir karede en fazla `per_frame` tanesi yapılıyor. 41 iş dörder dörder 11 kare sürer.',
        'Son karede tek bir iş kalsa bile o kare de sayılır. Şu anki bölme küsuratı atıyor.',
      ],
    ],
    s: {
      s: 'Oyunun her karede 12 ms sürüyor, sınır 16,7 ms. Dalga gelince aynı karede 5 düşman doğuyor, her biri 2 ms. O an oyun takılıyor. Hangisi takılmayı bitirir?',
      o: [
        'Düşmanları beş kareye yaymak',
        'Dalgayı 3 düşmana indirmek',
        'Arka planı 1 ms hafifletmek',
        'Ortalama kare süresini ölçmek',
      ],
      n: [
        '12 artı 6, 18 ms eder. Hâlâ sınırın üstünde.',
        '11 artı 10, 21 ms eder.',
        'Ortalama iyi çıkar, çünkü takılan sadece bir kare. Ölçmek de tek başına düzeltmez.',
      ],
      a: 'Her kareye bir düşman düşünce kare 14 ms sürer. Beş kare saniyenin onda birinden kısa, oyuncu büyük ihtimalle fark etmez.',
    },
    kav: {
      ne: 'Bir karede her şeyin yetişmesi gereken süre (frame budget). Saniyede 60 kare için 16,7 ms.',
      ara: 'Bir oyunda ekranın bir an donduğu yeri yakala. O sırada ne yükleniyor ya da ne doğuyor olabilir?',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
