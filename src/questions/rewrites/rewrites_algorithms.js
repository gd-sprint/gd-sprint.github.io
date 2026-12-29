/* rewrites_algorithms.js — yeni dille yazılmış ders metinleri, biçimi rewrites.js başında. */
(function (root) {
  'use strict';
  const YENIDEN = root.YENIDEN;

  YENIDEN('kabarcik', {
    b: {
      s: 'Farklı boylarda insanlar yan yana duruyor. Baştan sona bir kez yürüyorsun. Yan yana duran iki kişiden soldaki daha uzunsa yerlerini değiştiriyorsun. Tur bitti. Kimin doğru yerde olduğundan eminsin?',
      o: ['En uzunun, en sonda', 'En kısanın, en başta', 'Hiç kimsenin, tur yetmez'],
      n: [
        'Bu sırada öyle oldu ama şansa. En kısa en sonda dursaydı bir turda sadece bir adım sola gelirdi.',
        'En uzuna rastladığın andan sonra kimse onu geçemez. Tur bitene kadar hep sağa gider.',
      ],
      a: 'En uzunu bulunca onu hep sağa taşırsın, tur bitince en sondadır: [[[1, 4, 2, 5]]]. En kısa ise bir turda en fazla bir adım sola gelir. Yani her tur en az bir kişiyi doğru yerine koyar.',
    },
    k: `Bubble sort, bir diziyi yan yana duran elemanları karşılaştırarak sıralar. Soldaki sağdakinden büyükse ikisi yer değiştirir. Dizi sıralanana kadar baştan sona tekrar tekrar geçersin.

Skor tablosunda [[[5, 1, 4, 2]]] olsun. İlk turda 5 önce 1 ile, sonra 4 ve 2 ile yer değiştirir ve en sona gider. Dizi [[[1, 4, 2, 5]]] olur. İkinci turda 4 onun yanına yerleşir: [[[1, 2, 4, 5]]].

### İki elemanın yerini değiştirmek

~~~
var temp = list[i]
list[i] = list[i + 1]
list[i + 1] = temp
~~~

[[temp]] soldaki değeri saklar. Saklamazsan ikinci satır onun üstüne yazar ve elinde aynı sayıdan iki tane kalır.

### Kaç tur gerekir?

Her turun sonunda bir eleman daha doğru yerine ulaşır. Bu yüzden n elemanlı bir dizide en fazla n - 1 tur yeter. Buradan iki kolaylık çıkar:

- Sondaki elemanlar yerine oturduğu için sonraki turlarda onlara bakmayabilirsin.
- Bir turda hiçbir şey yer değiştirmediyse dizi sıralıdır, orada durabilirsin.

### Sık yapılan hata

Son elemanın sağında kimse yoktur. Döngü oraya kadar giderse [[list[i + 1]]] dizinin dışına çıkar ve oyun hata verir.

Kendi oyununda hazır [[sort()]] fonksiyonunu kullanacaksın. Bunu bir kez elle yazmak iç içe döngülere ve indekslere alışmanı sağlar.`,
    d: `Bir algoritmayı ezberlemek yerine her turun sonunda neyin kesin doğru olduğunu sor. Burada i tur bittiğinde sondaki i eleman yerindedir. Döngü boyunca hep doğru kalan böyle bir bilgiye döngü değişmezi (loop invariant) denir.

Kendi oyununda [[sort()]] ve [[sort_custom()]] kullanırsın. [[sort_custom()]] senden bir karşılaştırma fonksiyonu ister. Bu fonksiyon "a, b'den önce mi gelsin?" sorusuna cevap verir. İkisi eşitse [[false]] dönmeli. [[<]] yerine [[<=]] yazarsan Godot "bad comparison function" hatası verebilir.

Önce puana, puanlar eşitse ada bakmak istersen ikisini aynı fonksiyona yazarsın. Aşağıdaki kodda Ada 9 puanla başa geçiyor. Can ile Ayla'nın puanı eşit olduğu için onları alfabe sıralıyor.`,
    c: [
      [
        'Tek tur en büyük elemanı sona taşır: 3 önce 1 ile, sonra 2 ile yer değiştirir.',
        [
          'Döngü iki kez çalışıyor. İlk takastan sonra 3 bir de 2 ile karşılaştırılıyor.',
          "3, 1'den büyük olduğu için daha ilk adımda yer değiştiriyorlar.",
        ],
      ],
      [
        'İlk turda 3 iki kez sağa kayar: `[2, 1, 3]`. İkinci turda sadece 2 ile 1 yer değiştirir. En çok takas isteyen dizi, böyle tersten sıralı olandır.',
        [
          "Bunlar sadece ilk turun takasları. İkinci tura 2, 1'in önünde giriyor.",
          '4 karşılaştırma yapılıyor ama sonuncusunda 2 ile 3 zaten sıralı, takas olmuyor.',
          '3 sona gitmek için tek başına iki takas yapıyor.',
        ],
      ],
      [
        'Her tur sondaki bir eleman yerine oturur, sonraki tur bir eksik bakar: 3 + 2 + 1. 4 elemanlı dizide işin tamamı bu.',
        [
          'İçteki döngü her turda 3 kez dönseydi 9 olurdu. `pass_no` arttıkça kısalıyor.',
          'Bu sadece ilk turun karşılaştırmaları.',
          'Yerine oturanlara bakılmıyor, en uzun turda bile 3 karşılaştırma var.',
        ],
      ],
    ],
    h: [
      [
        "8 iki kez çıktı, 5 kayboldu. 5'in eski yeri değişmeden önce nerede saklanmıştı?",
        '`d[i]` değerinin üstüne çoktan yazılmıştı. Eski değer geçici değişken `g` içinde duruyor, onu geri koymak gerekir.',
        '[8, 8]',
      ],
      [
        'Hata mesajı dizide olmayan 3 numaralı elemanı söylüyor. `i + 1` ne zaman 3 olur?',
        'Son elemanın sağında kimse yok, `d[i + 1]` orada dizinin dışına taşıyordu. Sağdaki komşuya bakan döngü bir eksik döner.',
        "HATA:İndeks dışında: 3 (boyut 3). Son eleman 2 numarada, saymaya 0'dan başlanır.",
      ],
      [
        'Sıralama ilk turdan sonra bırakılmış. Döngü hangi durumda erken bitmeli?',
        'Erken çıkış ters kurulmuştu, takas olan ilk turdan sonra pes ediyordu. Hiç takas olmayan turda dizi sıralı demektir, ancak o zaman çıkılır.',
        '[2, 1, 3]',
      ],
    ],
    g: [
      [
        'Skor tablosu sıralı mı? `is_sorted` dizi küçükten büyüğe sıralıysa `true`, değilse `false` döndürsün. Yan yana iki eşit sayı sırayı bozmaz.',
        'Sırayı bozan tek bir komşu çift bile cevabı belli eder. `true` demek için hepsine bakmış olmalısın.',
      ],
      [
        'Savaşçılar hamle sırasında bekliyor. `bring_to_front` i. savaşçıyı solundakiyle yer değiştirsin ve diziyi döndürsün. `i` 0 ise zaten en önde, dokunma.',
        'Yer değiştirirken değerlerden birini geçici bir değişkende tut. Solundaki eleman hangi indekste?',
      ],
      [
        'Skor tablosu kur. Elemanlar `["Ada", 50]` gibi. `leaders` bubble sort ile puanı yüksek olanı başa getirsin ve diziyi döndürsün. `sort` kullanma.',
        'Puan her elemanın 1 numaralı değerinde. Bu kez büyük olan sola geçmeli.',
      ],
    ],
  });

  YENIDEN('ikili', {
    b: {
      s: 'Aklımdan 1 ile 1000 arasında bir sayı tuttum. Her tahminine "daha büyük", "daha küçük" ya da "buldun" diyorum. En kötü ihtimalle kaç tahminde bulursun?',
      o: ['10', '100', '500', '1000'],
      n: [
        'Onar onar ilerlersen bu kadar sürebilir. Bir tahminle bundan çok daha fazla sayıyı eleyebilirsin.',
        '500 iyi bir ilk tahmin. Ondan sonra geriye kaç sayı kalıyor?',
        'Sayıları tek tek denersen böyle olur. "Daha büyük" cevabı ise bir sürü sayıyı birden eler.',
      ],
      a: 'Hep ortadaki sayıyı sor. 500 dersin, sayıların yarısı gider. Sonra 250, sonra 125... En geç onuncu tahminde bulursun. Bir milyon sayıda bile 20 tahmin yeter. Tek şart, sayıların sıralı olması.',
    },
    k: `Binary search, sıralı bir dizide aradığını hep ortaya bakarak bulur. Ortadaki değer her seferinde kalan elemanların yaklaşık yarısını eler.

Küçükten büyüğe sıralı bir skor tablosunda 700'ü aradığını düşün. Ortadaki skor 400 ise 700 onun solunda olamaz. 400'ü ve solundaki bütün skorları tek bakışta elersin. Ortadaki skor 900 olsaydı bu kez onu ve sağını elerdin.

~~~
var left = 0
var right = list.size() - 1
while left <= right:
    var mid = (left + right) / 2
    # list[mid] ile target'ı karşılaştır
    # sonra left ya da right'ı değiştir
~~~

- [[left]] ve [[right]] aradığın aralığın iki ucudur.
- [[mid]] bu aralığın ortasıdır. İki [[int]] bölündüğünde küsurat atılır, bu yüzden [[mid]] her zaman geçerli bir indeks olur.
- Aralıkta tek eleman kaldığında [[left]] ile [[right]] eşittir. Ona da bakılması için şart [[<=]] ile yazılır.

### Ne kadar hızlı?

1.000.000 elemana tek tek bakarsan 1.000.000 adım sürebilir. Binary search en fazla 20 adımda bitirir. Bu dersteki 200.000 satır için 18 adım yeter.

### Dizi sıralı olmalı

Sıralı olmayan bir dizide ortadaki sayı sana sağ ve sol hakkında hiçbir şey söylemez. Yanlış yarıyı atabilirsin ve dizide olan bir sayıyı bulamazsın.

### Sık yapılan hata

Ortadaki eleman aradığın çıkmadıysa yeni sınır onu dışarıda bırakmalı. Yoksa aralık küçülmez ve döngü bitmez. Bunu tek elemanlı bir dizide olmayan bir sayıyı arayarak dene, kodun [[-1]] verip durmalı.`,
    d: `Her tahmin seçenekleri yarıya indirir. Bu yüzden 20 tahmin bir milyon, 30 tahmin bir milyar seçeneğe yeter.

**Döngü neden bitmeyebilir?** [[left = mid]] yazarsan aralıkta iki eleman kaldığında [[mid]] yine [[left]] çıkar. Aralık küçülmez ve döngü sonsuza kadar döner. Bu yüzden sol sınıra [[mid + 1]] yazılır.

**[[right]] için ne yazılır?** Bu, ne aradığına bağlı. Belli bir elemanı arıyorsan ortadaki elenmiştir, [[mid - 1]] yazarsın. Şarta uyan ilk sayıyı arıyorsan ortadaki de cevap olabilir, bu yüzden [[mid]] yazar ve döngüyü [[left < right]] ile kurarsın.

**Dizi olmadan da çalışır.** "Bu hızla duvarı aşar mı?" sorusunun cevabı bir hıza kadar hep hayır, ondan sonra hep evettir. Aşağıdaki kod da böyle bir sınır arıyor: karesi 2000 ya da daha büyük olan ilk sayı. 44'ün karesi 1936, 45'in karesi 2025 olduğu için sonuç 45.

Diziler için Godot'da hazır [[bsearch()]] var. Aradığın değer dizide yoksa [[-1]] vermez, onun gireceği yerin indeksini verir.`,
    c: [
      [
        'Aralık her turda yarıya iner: 50, 25, 12, 6, 3, 1. Binary search hızını buradan alır.',
        [
          '50, `right` değişkeninin ilk turdan sonraki değeri. Sorulan ise tur sayısı.',
          '`right` her turda bir azalsaydı 99 olurdu. Burada yarıya iniyor.',
        ],
      ],
      [
        'Ortadaki 11 küçük kaldı, sol yarı gitti. Sağ yarının ortasındaki 17 büyük geldi, geriye tek aday olarak 14 kaldı.',
        [
          "11'den sonra kalan sayılar 14, 17 ve 20. Bunların ortası 14 değil.",
          'Diziyi baştan tarasaydı böyle olurdu. Burada aramaya ortadan başlanıyor.',
          "17, aranan 14'ten büyük. Bundan sonra 17'nin sağına değil, soluna bakılır.",
        ],
      ],
      [
        'Boss\'un canı 70, her ok 15 vuruyor. Kod "kaç ok yeter?" diye arıyor. 4 ok 60 eder, 5 ok 75. Aralık tam o sınırda kapanır.',
        [
          '4 ok 60 hasar verir, boss 10 canla ayakta kalır.',
          '10 aramanın başladığı üst sınır. Daha az ok da yetiyor.',
          '7 ok 105 hasar verir, yeter. Ama aranan, yeten en küçük sayı.',
        ],
      ],
    ],
    h: [
      [
        '6 dizide var ama bulunamıyor. Aralıkta tek eleman kaldığında `left` ve `right` kaçtır?',
        '`left == right` olduğunda bakılacak bir eleman daha vardır. `<` yazınca döngü o elemana bakmadan bitiyordu.',
        '-1',
      ],
      [
        '3 elemanlı dizide 3 numaralı elemana bakılmış. `o` bu değere nasıl ulaştı?',
        'Son indeks `size() - 1`. Büyük bir sayı arayınca `o` dizinin dışına çıkıyor ve oyun hata veriyordu. Küçük sayılar ararken bunu fark etmezdin.',
        "HATA:İndeks dışında: 3 (boyut 3). Son eleman 2 numarada, saymaya 0'dan başlanır.",
      ],
      [
        'İlk bakılan sayı 20. Aranan 40 onun hangi tarafında, kod hangi tarafa gidiyor?',
        'Ortadaki sayı küçükse hedef sağdadır, kod ise sağ yarıyı atıyordu. Yön ters olunca dizide olan eleman bile bulunmaz.',
        '-1',
      ],
    ],
    g: [
      [
        "Sıralı dizide x'ten büyük olan ilk elemanın indeksini bul. `first_greater`, öyle bir eleman yoksa `d.size()` döndürsün. Mesela `[1, 3, 3, 7]` içinde 3'ten büyük ilk eleman 3. indekste.",
        "Ortadaki x'ten büyükse cevap o olabilir, onu atma. Değilse cevap onun sağındadır.",
      ],
      [
        '1 ile 100 arasında bir sayı tutuldu. Sen hep kalan aralığın ortasını söylüyorsun, tam orta yoksa küçük olanını. `guesses_needed` sayıyı kaçıncı tahminde bulacağını döndürsün. İlk tahmin 50, yani 50 için cevap 1, 75 için 2.',
        'Oyunu kendin oynat: alt ve üst sınırı tut, her yanlış tahminde aralığı daralt ve say.',
      ],
      [
        'Skor tablosu bu kez büyükten küçüğe sıralı. `find_rank` binary search ile skorun indeksini bulsun, skor tabloda yoksa -1 döndürsün.',
        'Sıra ters döndü. Ortadaki skor aradığından büyükse hedef artık hangi tarafta?',
      ],
    ],
  });

  YENIDEN('ozyineleme', {
    b: {
      s: 'Bu fonksiyon işin ortasında kendini çağırıyor. Sayılar ekrana hangi sırayla yazılır?',
      o: ['1, 2, 3', '3, 2, 1', 'Sadece 3'],
      n: [
        '[[print]] çağrıdan önce dursaydı böyle olurdu. Burada her çağrı önce içeridekini bekliyor.',
        'İçerideki çağrıların da birer [[print]] satırı var, onlar da çalışır.',
      ],
      a: '[[back(3)]] yazmadan önce [[back(2)]] bitsin diye bekliyor, o da [[back(1)]] bitsin diye. İlk biten en içteki, o yüzden önce 1 yazılıyor. [[n == 0]] satırı olmasa hiçbiri durmazdı.',
    },
    k: `Recursion, bir fonksiyonun kendini çağırmasıdır. Fonksiyon her seferinde aynı işin biraz daha küçüğünü ister ve bir yerde durur. Durduğu yere **bitiş şartı** denir.

Dalga başlamadan önce geri sayım yapmak istediğini düşün:

~~~
func countdown(n):
    if n == 0:      # bitiş şartı
        return
    print(n)
    countdown(n - 1)
~~~

[[countdown(3)]] ekrana 3 yazar ve [[countdown(2)]] çağrısını yapar. O da 2 yazar ve 1 ile devam eder. [[n]] 0 olunca fonksiyon hiçbir şey yazmadan döner. Her çağrının kendi [[n]] değeri vardır, biri ötekini değiştirmez.

### Yazarken iki şeye bak

- Fonksiyon hangi değerde duracak?
- Her çağrı onu bu değere yaklaştırıyor mu?

İkisinden biri eksikse çağrılar bitmez ve oyun hata verir.

### Sonuç döndüren çağrı

Fonksiyon bir değer de döndürebilir. Faktöriyelde 4'ün sonucu için önce 3'ün sonucu gerekir. İçerideki çağrı onu bulup döndürür, sen de o sonuçla kendi adımını tamamlarsın.

### Aynı işi tekrar yapmamak

[[fib(n - 1) + fib(n - 2)]] satırı iki çağrı birden yapar ve bunlar aynı sayıları tekrar tekrar hesaplar. [[fib(30)]] bile bir milyondan fazla çağrı ister. Bulduğun her sonucu bir sözlüğe yazarsan ikinci kez hesaplaman gerekmez. Buna memoization denir.

~~~
if memo.has(n):
    return memo[n]
~~~

Bu kontrol yeni hesaptan önce gelmeli. Sonucu bulunca sözlüğe yazmayı da unutma, yoksa [[memo]] hep boş kalır.`,
    d: `Bütün çağrıları kafanda takip etmeye çalışma. Fonksiyonun daha küçük iş için doğru çalıştığını kabul et ve sadece tek bir adımı yaz.

Recursion en çok iç içe duran şeylerde işe yarar: klasörler, dallanan diyaloglar, Godot'nun scene tree'si. Düz bir liste için döngü daha uygundur.

**Çok derine inme.** Her çağrı, bitene kadar bellekte yer tutar. Çağrılar binlerce kat iç içe girerse "stack overflow" hatası alırsın. Böyle bir işi döngü ve diziyle yaz.

Aşağıdaki kod bir ağaçtaki parçaları sayıyor. Fonksiyon kendisi için 1 ile başlıyor, sonra her çocuğun altındaki sayıyı aynı fonksiyonla bulup ekliyor. Çocuğu olmayan parçada döngü hiç çalışmıyor ve sonuç 1 oluyor. Bitiş şartı burada kendiliğinden geliyor.`,
    c: [
      [
        '4 + 3 + 2 + 1 + 0 = 10. Her çağrı, bir küçüğünün sonucunu bekler ve kendi sayısını ekler.',
        [
          '4 sadece ilk çağrının eklediği sayı. İçerideki çağrıların sonucu da geliyor.',
          'Sayılar çarpılsaydı 24 çıkardı. Kodda `+` var.',
        ],
      ],
      [
        'Çağrıdan sonraki satır, içerideki çağrı bitince çalışır. Son giren ilk çıktığı için dönüş sırası terstir.',
        [
          'Zeminden dönerken önce 1. katın çağrısı biter, çünkü en son o başladı.',
          '`in 2` yazıldıktan sonra hemen aşağı iniliyor. "çık 2" bütün inişin bitmesini bekliyor.',
          '`return` sadece zemindeki çağrıyı bitirir. Yukarıda bekleyenler kaldığı yerden devam eder.',
        ],
      ],
      [
        'Dizinin içinden dizi çıkarsa fonksiyon onun toplamını da kendine sorar. Kaç kat iç içe olduğu fark etmez: 1 + 5 + 4.',
        [
          'İçteki diziler atlanmıyor, `sum_all(x)` onların toplamını ekliyor.',
          'En içteki 4 eksik kalmış. İki kat dizinin içinde ama fonksiyon oraya da iniyor.',
          '3, dıştaki dizinin eleman sayısı. Kod ise sayıların kendisini topluyor.',
        ],
      ],
    ],
    h: [
      [
        'Sonuç neden tam 0? En dipteki çağrının döndürdüğü değer yukarıda neyle çarpılıyor?',
        "En dipteki çağrı 0 döndürünce yukarıdaki bütün çarpımlar da 0 oluyordu. Bir sayının 0. kuvveti 1'dir, orada 1 dönmeli.",
        '0',
      ],
      [
        'İçerideki kutular da sayılıyor. Peki buldukları sayı nereye gidiyor?',
        'İçerideki kutuların sayısı bulunuyor ama hiçbir yere eklenmiyordu. Fonksiyonun döndürdüğü değeri kullanmazsan kaybolur.',
        '1',
      ],
      [
        '(3, 1) ile (2, 2) farklı yerler. `memo` onları birbirinden ayırabiliyor mu?',
        '(3, 1) ile (2, 2) aynı toplamı veriyor, bu yüzden biri ötekinin cevabını okuyordu. Sözlüğün anahtarı bütün parametreleri ayırt etmeli.',
        '12',
      ],
    ],
    g: [
      [
        '`sum_digits` sayının rakamlarını recursion ile toplasın. `n % 10` son rakamı, `n / 10` kalan sayıyı verir. Mesela 253 için sonuç 10.',
        'Tek basamaklı bir sayının rakam toplamı kaçtır? Orada durabilirsin.',
      ],
      [
        'Zincirleme bomba: gücü g olan bomba patlayınca gücü g - 1 olan iki bomba saçar, gücü 0 olan patlamaz. `explosion` toplam kaç patlama olacağını döndürsün. Gücü 2 olan bomba 3 patlama yapar.',
        'Bir patlama kendisi, gerisi saçtığı iki bomba. O iki bombanın her biri kaç patlama yapar?',
      ],
      [
        "Ekranı boşluk kalmadan kaplayan en büyük kare tile'ı arıyorsun. `tile` ekranın enini ve boyunu alıyor. b 0 ise cevap a, yoksa aynı soruyu b ve `a % b` ile sor. 12'ye 8'lik ekranda cevap 4.",
        'Bitiş şartı görevde yazıyor. Diğer durumda fonksiyonun kendi cevabını döndür.',
      ],
    ],
  });

  YENIDEN('komsu', {
    b: {
      s: 'Haritanın sol kenarındasın, solunda harita bitiyor. Yine de soldaki kareye bakıyorsun. Ekrana ne yazar?',
      o: ['castle', 'null', 'Hiçbir şey, hata verir'],
      n: [
        'Orada bir kare yok ama GDScript boş değer de vermez. Dizide -1 numara neyi gösterir?',
        'Sağ kenardan taşsaydın hata alırdın. Eksi numaralar ise dizinin sonundan sayılır.',
      ],
      a: 'Dizide -1, son elemanı verir. Karakter soluna baktı ve haritanın öbür ucundaki kaleyi gördü! Hata çıkmadığı için bunu fark etmek zordur. Sağ kenarda ise oyun hata verir. Bakmadan önce o kare haritada mı diye sor.',
    },
    k: `Grid, karelerden oluşan bir haritadır. Kodda satırları tutan bir dizi olarak yazılır, her satır da kendi içinde bir dizidir. Bu derste [[0]] boş kare, [[1]] duvar.

Robot (2, 1) karesinde duruyor ve sağına gitmek istiyor. Önce o karenin yerini bulmalı, sonra orada ne olduğuna bakmalı:

~~~
var h = Vector2i(2, 1)
var right = h + Vector2i.RIGHT   # (3, 1)

print(grid[h.y][h.x])
print(grid.size())       # satır sayısı
print(grid[0].size())    # sütun sayısı
~~~

[[Vector2i]] karenin yerini tutar ve içinde sadece tam sayı olur. x sütun, y satır numarasıdır. Bir kareye yön eklersen o yöndeki komşusunu bulursun. Satır sayısı haritanın yüksekliği, sütun sayısı genişliğidir.

### Önce y, sonra x

Dizide önce satırı, sonra o satırın içindeki kareyi seçersin. Bu yüzden konum [[Vector2i(x, y)]] diye yazılır ama harita [[grid[y][x]]] diye okunur.

### Haritanın dışına bakmak

Komşu karenin haritada olduğunu, okumadan önce kontrol etmelisin. İki kenar farklı davranır:

- Sağdan ya da alttan taşarsan oyun hata verir.
- Soldan ya da üstten taşarsan hata çıkmaz. -1 numara son elemanı verir ve robot haritanın öbür ucunu görür.

İkincisi daha tehlikeli, çünkü yanlış sonuç sessizce gelir. x ve y için hem 0'dan küçük olmama hem de boyutu aşmama şartına bakman gerekir.

### Köşede dene

Sol üst köşede, çevrede duvar yoksa dört yönden sadece ikisine gidilebilir. Kodun orada ikiden fazla komşu veriyorsa sınır kontrolüne dön.`,
    d: `Konum yazarken [[Vector2i(x, y)]], diziye bakarken [[grid[y][x]]]. Grid hatalarının çoğu bu ters sıradan çıkar. Kareyi her yerde [[take(h)]] gibi tek bir fonksiyonla okursan sırayı karıştırabileceğin yer de bir tane olur.

**Kare bir haritayla deneme.** 5×5 haritada x ile y'yi karıştırsan bile kod hata vermeden çalışır. 5×3 ile denersen hata hemen ortaya çıkar.

**Dünya konumundan kareye geçmek:** Konumu karenin boyuna böl ve aşağı yuvarla: [[Vector2i((position / tile).floor())]]. Aşağıdaki kodda kareler 16 piksel. -5 piksel sıfırın solunda kaldığı için -1 numaralı kareye düşer. [[floor()]] olmasaydı 0 çıkardı.

**Kareden dünya konumuna dönmek:** Karenin numarasına yarım ekleyip boyuyla çarparsan ortasını bulursun. TileMapLayer'da ikisi de hazır: [[local_to_map]] ve [[map_to_local]].`,
    c: [
      [
        '`g[satır][sütun]`: 2. satırın 0. sütununda 4 var. Satır sayısı 3, sütun sayısı 2.',
        [
          '1 ilk satırda duruyor. Baştaki `[2]` ise son satırı, yani `[4, 5]` dizisini seçiyor.',
          '`g.size()` satırları sayar, `g[0].size()` bir satırdaki kareleri. İkisinin yeri karışmış.',
        ],
      ],
      [
        'Sol kenarda `x - 1`, -1 olur ve GDScript aynı satırın son elemanını verir. Hata çıkmaz, düşman haritanın öbür ucunu görür.',
        [
          '-1 bir önceki satıra geçmez, aynı satırın sonuna gider.',
          'x ile y yer değiştirmiş. İlk parantezde `h.y`, yani satır var.',
          "`e` sağdaki komşu. Kod x'ten 1 çıkarıyor.",
        ],
      ],
      [
        "Köşede 9 kareden 5'i haritanın dışına taşar. Kalan 4'ün biri hücrenin kendisi, komşu sayacaksan onu da atla.",
        [
          'Sınır kontrolü olmasaydı 9 çıkardı. Eksi x ya da y taşıyan kareler sayılmıyor.',
          '3, komşuların sayısı. Kod (0, 0) karesinin kendisini de sayıyor.',
          '8, haritanın ortasındaki bir karenin komşu sayısı. Burada köşedesin.',
        ],
      ],
    ],
    h: [
      [
        'Haritada 2 sütun var. Son sütunun numarası kaç?',
        "2 sütun varsa geçerli x değerleri 0 ve 1'dir. `<=` bir fazlasına da izin veriyordu.",
        'true',
      ],
      [
        'Harita tek satır, robot 2. sütunda. Kod önce hangisini seçiyor?',
        'Dizide önce satır, yani y gelir. Kare haritada bu hata gizli kalabilir, tek satırlık haritada hemen ortaya çıkar.',
        "HATA:İndeks dışında: 2 (boyut 1). Son eleman 0 numarada, saymaya 0'dan başlanır.",
      ],
      [
        'Oyuncu duvarın içine girdi. Kodda iki kare var, `h` ve `k`. Duvar hangisinde aranıyor?',
        'Duvar kontrolü oyuncunun durduğu kareye bakıyordu, orası zaten boş. Gideceği kareye bakmazsan oyuncu duvarın içine girer.',
        '(1, 0)',
      ],
    ],
    g: [
      [
        '`count_walls` haritada kaç duvar, yani kaç tane `1` olduğunu saysın.',
        'Harita satırlardan oluşuyor. Önce tek bir satırdaki duvarları nasıl sayarsın?',
      ],
      [
        "Mayın tarlasında bir kareye bastın, üstünde kaç yazmalı? `count_mines` h'nin çaprazlar dahil 8 komşusundaki mayınları (1) saysın. Harita dışına taşma, h'nin kendisini sayma.",
        "Hem satırda hem sütunda bir öncekinden bir sonrakine kadar gez. Her kare için iki soru var: haritada mı, h'nin kendisi mi?",
      ],
      [
        'Haritada çıkış kapısı 2 ile gösteriliyor. `find_index` verilen değeri taşıyan ilk karenin konumunu döndürsün. Yukarıdan aşağıya, her satırda soldan sağa ara. Değer yoksa `Vector2i(-1, -1)` döndür.',
        "Bulduğun an döndürebilirsin. Konumu yazarken x'in sütun, y'nin satır olduğuna dikkat et.",
      ],
    ],
  });

  YENIDEN('flood', {
    b: {
      s: 'Mayın tarlasında boş bir kareye bastın, yanındaki boş kareler de açılmalı. Kural basit: açılan her kare, yanındaki boş kareleri de açıyor. Denedin, oyun dondu. Neden?',
      o: [
        'İki komşu birbirini durmadan açtırıyor',
        'Kenardaki kareler haritadan taşıyor',
        'Harita büyük, biraz daha beklemek gerek',
      ],
      n: [
        'Haritadan taşsaydı hata mesajı alırdın ya da yanlış kare açılırdı. Oyun ise hiç durmadan çalışıyor.',
        'İki karelik bir haritada da donardı. İş uzun sürmüyor, hiç bitmiyor.',
      ],
      a: 'Sen yandaki kareyi açtın, o da seni açtı, sen yine onu... İki karede bile hiç bitmez. Açtığın kareleri bir yere yazarsan aynı kareye ikinci kez gitmezsin.',
    },
    k: `Flood fill, bir kareden başlayıp oradan ulaşılabilen bütün kareleri bulur. Yere su döktüğünde su önce yandaki karelere, sonra onların yanındakilere yayılır ve duvarda durur. Mayın tarlasında boş alanın açılması ve boya programındaki kova da böyle çalışır.

Kareleri yakından uzağa bu sırayla gezmeye BFS denir. Sırasını bekleyen kareleri bir dizide tutarsın, baştan alır ve sona eklersin:

~~~
var queue = [start]
var visited = {start: true}
while not queue.is_empty():
    var h = queue.pop_front()
    # h'ye bak, yanındaki kareleri
    # daha önce görülmediyse sıraya ekle
~~~

- [[queue]] sırada bekleyen kareleri tutar. [[pop_front()]] baştakini sıradan çıkarıp sana verir.
- [[visited]] daha önce görülen kareleri tutar. Bu olmazsa iki komşu birbirini durmadan ekler ve döngü bitmez.
- Sıra boşaldığında ulaşılabilen bütün kareleri bulmuşsundur, döngü de orada biter.

### Kareyi ne zaman işaretlemeli?

Kareyi sıraya eklediğin anda işaretle. Sıradan alırken işaretlersen o zamana kadar başka bir komşusu onu ikinci kez ekleyebilir. Başlangıç karesi de sıraya girdiği için en başta işaretlenir.

### Dene

Haritayı bir uçtan öbür uca duvarla böl. Kodun sadece suyun olduğu taraftaki kareleri vermeli, duvarın arkasındaki boş kareler listede olmamalı.`,
    d: `Diziyi baştan alırsan önce yakındaki karelere gidersin, bu BFS. Sondan alırsan bir yönde sonuna kadar gidersin, buna DFS denir. "Hangi kareler bağlı?" sorusuna ikisi de cevap verir. "En yakını hangisi?" diye soruyorsan BFS gerekir.

**Geç işaretlersen ne olur?** Kareyi sıradan alırken işaretlersen aynı kare sıraya birkaç kez girebilir. Sonuç listesinde tekrarlar çıkar. Tekrarları sonradan elesen bile kod gereksiz iş yapmış olur.

Aynı yöntemle haritada ulaşılamayan odaları bulabilir ya da bir sesin nereye kadar yayıldığını hesaplayabilirsin.

Aşağıdaki kodda her sayının iki çocuğu var: 0'ın çocukları 1 ve 2, 1'in çocukları 3 ve 4. Sıraya önce giren 1 olduğu için onun çocukları da 2'nin çocuklarından önce gelir. [[order]] bu yüzden 0'dan 6'ya sırayla çıkar.`,
    c: [
      [
        'Sırada ilk giren ilk çıkar: baştan alınır, sona eklenir.',
        [
          '3 dizinin sonunda. Onu almak için `pop_back()` yazılırdı.',
          '`pop_front()` elemanı sadece göstermez, diziden de çıkarır.',
        ],
      ],
      [
        "Baştan aldığın için önce 1'in komşuları 2 ve 3 biter, 4'e sonra sıra gelir. Sondan alsaydın bir koridorun dibine kadar giderdin.",
        [
          '4 sıraya girdiğinde 3 zaten bekliyordu, önce o alınır.',
          "2 sıraya 3'ten önce girdi.",
          "4, 1'in komşusu değil. Onu ancak 2'ye girince görüyorsun.",
        ],
      ],
      [
        "Su 0'dan başlar, 1 ve 2'ye akar, 3'teki duvarda durur. Arkadaki 4 boş olsa da ona ulaşan yok.",
        [
          'Haritada dört boş kare var ama sonuncusu duvarın arkasında kalıyor.',
          'Duvar geçilmez, bu yüzden ne duvar ne de arkası sayılır.',
          'Suyun başladığı 0 numaralı kare de `seen` içinde.',
        ],
      ],
    ],
    h: [
      [
        "Arama başladığı yerde kalıyor. 1'den 2'ye bakıldığında 2 daha önce görülmüş mü?",
        'Sıraya sadece daha önce görülmeyen yerler eklenir. `not` eksik olduğu için arama hiçbir yere yayılmıyordu.',
        '1',
      ],
      [
        'İki oda var ama üç sayılıyor. Hangi oda ikinci kez sıraya giriyor?',
        'Başlangıç odası işaretlenmediği için komşusu onu yeniden sıraya atıyordu ve oda iki kez sayılıyordu. Sıraya giren her oda işaretlenmeli, ilki de.',
        '3',
      ],
      [
        "Önce 2'ye bakılsaydı sandık hemen bulunurdu. Sıradan hangi uçtaki oda alınıyor?",
        "Sondan alınca arama önce 3'e dalıp 4'teki sandığı buluyordu. Yan odadakini istiyorsan baştan al, arama yakından uzağa yayılsın.",
        '4',
      ],
    ],
    g: [
      [
        'Oyuncu bu odadan kaç odaya gidebilir? `reached`, `start` odasından başlayıp bağlantıları izlesin ve ulaşılan odaları saysın. Başlangıç odası da sayılır. `connections[room]` komşu odaların dizisidir.',
        'Dersteki sıra ve görülenler sözlüğü burada da işe yarar. Sonunda sözlükte kaç oda var?',
      ],
      [
        "Boya kovasının tek satırlık hali. `paint` i. kareyi ve onunla aynı renkte olup ona bitişik giden bütün kareleri `new_value` yapsın, sonra diziyi döndürsün. `[1, 1, 2, 1]` dizisinde 0. kareyi 5'e boyarsan `[5, 5, 2, 1]` olur. `new_value` hep farklı bir renktir.",
        'Boyamadan önce eski rengi sakla. Hem sola hem sağa yayıl, renk değişince ya da dizi bitince dur.',
      ],
      [
        "BFS'nin iç adımını yaz. `add_neighbors` daha önce görülmemiş her komşuyu `seen` içinde işaretlesin ve `queue` dizisinin sonuna eklesin.",
        'Hazır kod bütün komşuları ekliyor. Eklemeden önce neye bakmalı, ekleyince neyi yazmalı?',
      ],
    ],
  });

  YENIDEN('bfs', {
    b: {
      s: 'Düşman, geçen dersteki su gibi yayılıp oyuncuyu arıyor. Su oyuncunun karesine geldi. Düşman şimdi hangi yoldan yürüyeceğini biliyor mu?',
      o: [
        'Hayır, sadece bir yol olduğunu biliyor',
        'Evet, ıslanan karelerin hepsi yoldur',
        'Evet, en son ıslanan kareler yoldur',
      ],
      n: [
        'Su çıkmaz sokaklara da girdi. O kareler de ıslak ama oyuncuya götürmüyor.',
        'En son ıslananlar başlangıca en uzak kareler. Yan yana bile olmayabilirler.',
      ],
      a: 'Su her yere yayıldı, çıkmaz sokaklara da. Düşman sadece oyuncuya bir yol olduğunu biliyor. Ama her kare suyun nereden geldiğini hatırlarsa oyuncudan geriye doğru gidebilirsin. Çıkan yol da en kısası olur.',
    },
    k: `BFS ile en kısa yolu bulmak için her karenin yanına bir bilgi daha yazarsın: su bu kareye hangi kareden geldi? Düşman hedefe ulaşınca bu bilgiyle yolu geriye doğru çıkarırsın.

~~~
var came_from = {start: null}
# yandaki k karesini ilk kez görünce:
came_from[k] = h
~~~

[[came_from]] bir sözlük. Anahtarı kare, değeri ise ona hangi kareden gelindiği. Başlangıcın öncesi olmadığı için onun değeri [[null]].

Ayrı bir [[visited]] sözlüğüne gerek kalmaz. [[came_from.has(k)]] true ise o kareyi daha önce görmüşsündür.

### Yolu geri kurmak

Hedeften başla ve her adımda [[came_from]] içindeki önceki kareye geç. [[null]] gördüğünde başlangıca gelmişsindir. Topladığın kareler hedeften başlangıca doğru dizilir, [[reverse()]] onları yürüyüş sırasına çevirir.

### Neden en kısa yol?

BFS önce bir adım uzaktaki karelere, sonra iki adım uzaktakilere bakar. Hedefe daha kısa bir yol olsaydı oraya daha önce varılırdı. Aynı uzunlukta birkaç yol varsa bunlardan birini bulursun. Bu, her adımın bedeli aynıyken doğrudur.

### Sık yapılan iki hata

**Kaydın üstüne yazmak.** Bir kareyi ilk bulan, ona en kısa yoldan gelmiştir. Kare sözlükte varsa kaydını değiştirme.

**Hedefe ulaşıldığını varsaymak.** Hedef duvarların arkasındaysa sözlükte hiç yer almaz. Geriye yürümeye başlamadan önce orada olup olmadığına bak.`,
    d: `**100 düşman aynı oyuncuyu arıyorsa** 100 ayrı arama yapma. Oyuncudan başlayıp bir kez yayıl ve her kareye oyuncunun kaç adım uzakta olduğunu yaz. Her düşman, komşu kareler içinde en küçük sayıya yürür. Buna akış alanı (flow field) denir.

**Çapraz yürüyüş de varsa** adımların uzunluğu aynı olmaz, çapraz adım daha uzundur. O zaman sonraki derste göreceğin Dijkstra gerekir.

Aşağıdaki kod yolu geri kuruyor. Hedef d karesinden başlayıp c, b ve a'ya gidiyor, a'nın değeri [[null]] olduğu için orada duruyor. Dizi bu anda tersten sıralı, [[reverse()]] onu düzeltiyor.`,
    c: [
      [
        '`came_from` zinciri hedeften geriye yürür. Doğru sıra için sonunda `reverse()` gerekir.',
        [
          'Bu yürüyüş sırası. Kodda diziyi ters çeviren bir satır yok.',
          "A'nın değeri `null` ama A'nın kendisi değil. Bu yüzden o da diziye eklenir.",
        ],
      ],
      [
        "4'e hem 2'den hem 3'ten gidilir. Sırası önce gelen 2 onu ilk gördü, 3'e sıra geldiğinde 4 çoktan yazılmıştı.",
        [
          "3 de 4'e bakıyor ama `has` onu sözlükte bulduğu için kayıt değişmiyor.",
          "1'den 4'e doğrudan kapı yok, araya bir oda giriyor.",
          "`null` sadece başlangıcın, yani 1'in değeri.",
        ],
      ],
      [
        "Her hamlede bir ya da üç kare atlayan biri 7'ye en az 3 hamlede varır: 3 + 3 + 1. BFS her kareye ilk ulaştığında en az hamle sayısını yazar.",
        [
          'Hep birer kare gitseydi 7 olurdu. Üçer kare de atlayabiliyor.',
          "İki kez üç kare atlayınca 6'ya gelirsin. Geriye kaç hamle kalıyor?",
          "İki hamlede en fazla 6 kare gidilir, 7'ye yetmez.",
        ],
      ],
    ],
    h: [
      [
        'Döngü hiç bitmiyor. Her turda `a` hangi değeri alıyor?',
        'Geriye yürürken her seferinde bulunduğun karenin nereden geldiğine bakmalısın. `target` yazılınca hep aynı yere dönülüyordu.',
        'HATA:Çok fazla adım (3.000.000) — sonsuz döngü ya da çok yavaş bir algoritma olabilir.',
      ],
      [
        'A düşmanın zaten durduğu yer. Döngü bir kare önce durmak için neye bakmalı?',
        'Döngü başlangıca kadar geri gidiyor ve düşmana olduğu yerde kalmasını söylüyordu. İlk adım, başlangıcın hemen yanındaki karedir.',
        'A',
      ],
      [
        "3'e önce kim ulaştı? O kayda sonra ne oldu?",
        "3'e 1'den doğrudan gidiliyordu, sonra 2 kaydın üstüne yazdı ve yol uzadı. İlk yazan en kısa yoldan gelmiştir, bir daha dokunma.",
        '2',
      ],
    ],
    g: [
      [
        'Düşman hedeften kaç adım uzakta? `step_count` hedeften başlayıp `came_from` zincirini başlangıca kadar izlesin ve adımları saysın. Başlangıcın değeri `null`. Hedef sözlükte yoksa `-1` döndür.',
        'Zinciri izlemeden önce hedefin sözlükte olup olmadığına bak. Hedef başlangıçsa cevap 0.',
      ],
      [
        'Her oda başlangıçtan kaç kapı uzakta? `distances` ulaşılan her oda için bu sayıyı bir sözlüğe yazsın. Başlangıç 0. `door[h]` o odadan gidilen odaların dizisi.',
        'Yeni bulduğun oda, onu bulduran odadan bir kapı daha uzakta.',
      ],
      [
        'Haritada yolu yazıyla göster. `route` zinciri hedeften geriye izlesin ve yolu baştan sona `"village > forest > castle"` biçiminde döndürsün. Başlangıcın değeri `null`.',
        'Geriye doğru gidiyorsun, bu yüzden her yeni yer yazının başına eklenmeli.',
      ],
    ],
  });

  YENIDEN('astar', {
    b: {
      s: 'Çamura basmak 5, çimene basmak 1 enerji. Düz gidersen 3 kare çamur var, dolanırsan 7 kare çimen. Geçen derste yazdığın kod hangisini seçer?',
      o: ['Çamuru seçer, 15 enerji harcar', 'Çimeni seçer, 7 enerji harcar', 'İkisini eşit görür, rastgele seçer'],
      n: [
        'En iyisi bu olurdu. Ama geçen dersteki kod karelerin bedeline hiç bakmıyor.',
        'O kod adım sayar, 3 adım ile 7 adım onun için eşit değil.',
      ],
      a: 'O kod kareleri sayıyor, enerjiyi bilmiyor. 3 kare 7\'den az diye çamuru seçer ve 15 enerji harcar. Şimdi her kare için "buraya kadar kaç enerji harcadım?" diye sorman lazım.',
    },
    k: `Dijkstra, iki nokta arasındaki en ucuz yolu bulan bir algoritmadır. BFS adımları sayar, Dijkstra ise harcanan bedeli toplar. Haritada çamur gibi zor yürünen yerler varsa bunu kullanırsın.

Çamura girmenin bedeli 5, çimene girmenin bedeli 1 olsun. Üç çamurlu yol 15, yedi çimenli yol 7 eder. Dijkstra daha uzun olduğu halde çimenli yolu seçer.

~~~
var cost = {start: 0}
var open_list = [start]
# Her turda:
# cost değeri en küçük kareyi seç ve çıkar
# yandaki k için yeni bedel:
#   cost[h] + grid[k.y][k.x]
# k yeniyse ya da bu bedel düşükse kaydet
~~~

- [[cost]] her kareye gelene kadar harcanan enerjiyi tutar.
- [[open_list]] sırada bekleyen kareleri tutar. BFS baştakini alırdı, burada şimdiye kadar en az harcananı alırsın.

### Daha ucuz bir yol çıkarsa

Bir kareye önce pahalı, sonra ucuz bir yoldan gelebilirsin. Bu yüzden daha önce gördüğün kareyi hemen geçme, yeni bedeli eskisiyle karşılaştır. Yenisi düşükse hem [[cost]] hem de [[came_from]] kaydını değiştir. Birini unutursan bedel ile yol birbirini tutmaz.

### Ne zaman durmalı?

Hedefi ilk gördüğünde durma, ona daha ucuz bir yol çıkabilir. En ucuz kare olarak sırası geldiğinde yolu kesinleşmiştir. Bunun doğru olması için bedeller eksi olmamalı.

### A* ne ekler?

A* aynı şekilde çalışır ama kareyi seçerken [[cost + estimate]] toplamına bakar. Tahmin, hedefe kalan yatay ve dikey uzaklığın toplamıdır: [[abs(dx) + abs(dy)]]. Arama böylece hedefe doğru gider ve çoğunlukla daha az kareye bakar. Bu ders Dijkstra ile çözülüyor, bitince tahmini de eklemeyi deneyebilirsin.`,
    d: `**Tahmin gerçek bedelden büyük olmasın.** Büyük olursa A* hızlanır ama en ucuz yolu kaçırabilir. Sadece dört yöne gidiliyorsa [[abs(dx) + abs(dy)]] kullanılır, buna Manhattan uzaklığı denir. En ucuz karenin bedeli 1 değilse bu sayıyı o bedelle çarp. Sonuç, yolda hiç engel yokmuş gibi hesaplanan en düşük bedeldir.

**Godot'da hazırları var.** Grid için [[AStarGrid2D]], serbest alan için [[NavigationAgent2D]] kullanabilirsin. Bir kez kendin yazmış olursan düşman garip bir yoldan gittiğinde nereye bakacağını bilirsin.

**Yolu her karede yeniden hesaplama.** Çoğu oyunda yarım saniyede bir ya da hedef yer değiştirince hesaplamak yeter.

Aşağıdaki kodun ilk satırı üç çimenle tek bir çamurun bedelini karşılaştırıyor. İkincisi (1, 1) ile (4, 3) arasındaki tahmini yazıyor: 3 yatay, 2 dikey, toplam 5.`,
    c: [
      [
        'Dijkstra her turda bedeli en düşük olanı seçer. Burada bu `"grass"`, bedeli 1.',
        [
          '`"path"` 2 enerji istiyor, ondan ucuzu var.',
          '`"swamp"` en pahalısı. Karşılaştırma `<` ile küçük olanı arıyor.',
        ],
      ],
      [
        "B'ye üç ayrı yoldan gelindi. Kayıt sadece daha ucuzu gelince değişir: 7 yazılır, 4 onun yerine geçer, 6 geçemez.",
        [
          "6 son gelen ama 4'ten pahalı olduğu için yazılmıyor.",
          '7 ilk kayıttı. Ondan sonra daha ucuz bir yol geldi.',
          'Bunlar ayrı yollar, bedelleri birbirine eklenmez.',
        ],
      ],
      [
        "A* toplamlara bakar: x 11, y 8, z 10. Dijkstra sadece harcanana bakar, bu yüzden x'i açar ve hedefe en uzak görünen kareyle uğraşırdı.",
        [
          "x'e gelmek en ucuzu ama hedefe tahmini 9 daha var, toplamı 11.",
          "z'nin toplamı 10. Daha düşük bir toplam var mı?",
        ],
      ],
    ],
    h: [
      [
        '`a` için 5 yazılıydı, 3 enerjilik bir yol bulundu. Kod hangi durumda kaydı değiştiriyor?',
        'Kayıt, daha ucuz bir yol bulunduğunda değişmeli. `>` sadece daha pahalı yolları kabul ediyordu.',
        '5',
      ],
      [
        'Yolda çimen, çamur ve çimen var. Çıkan 1 hangi karenin bedeli?',
        'Sadece son karenin bedeli kalıyordu, çamurdan geçen yol 1 enerji gibi görünüyordu. Bedel yol boyunca birikmeli.',
        '1',
      ],
      [
        '`right` neden en ucuz çıktı? Onun 0 olması ne demek?',
        'Duvar 0 ile gösterildiği için en ucuz kare gibi görünüyor ve düşman duvara yürüyordu. Duvarları karşılaştırmadan önce atlaman gerekir.',
        'right',
      ],
    ],
    g: [
      [
        'A* hedefe ne kadar kaldığını tahmin etmek ister. `manhattan` iki kare arasındaki yatay ve dikey uzaklığın toplamını döndürsün. (1, 1) ile (4, 3) arası 5.',
        "Uzaklık eksi olamaz. `b`, `a`'nın solunda ya da üstünde olsa da sonuç aynı çıkmalı.",
      ],
      [
        'Bu yol askere kaç enerjiye mal olur? `path_cost` yoldaki karelere girmenin toplam bedelini döndürsün. Bedeller `g` haritasında. İlk karede zaten duruyorsun, onu ödeme.',
        'Yoldaki ikinci kareden başla. Haritadan okurken önce satır, yani y gelir.',
      ],
      [
        "Dijkstra'nın sıradaki kareyi seçen parçasını yaz. `take_cheapest`, `cost` değeri en düşük olanı `open_list` içinden çıkarsın ve döndürsün. Liste boş gelmez.",
        'Hazır kod hep baştakini alıyor. Önce en ucuzunu bul, sonra onu listeden sil.',
      ],
    ],
  });

  YENIDEN('zindan', {
    b: {
      s: '12 odayı haritaya rastgele koyuyorsun. Her yeni odayı bir önceki odaya koridorla bağlıyorsun. Hiç ulaşılamayan bir oda çıkabilir mi?',
      o: [
        'Çıkmaz, odalar bir zincirin halkaları',
        'Çıkar, uzaktaki odalar kopuk kalır',
        'Şansa bağlı, yerleri rastgele',
      ],
      n: [
        'Uzaktaki oda da bir önceki odaya bağlanıyor, sadece koridoru daha uzun oluyor.',
        'Yerler rastgele ama koridor her seferinde kazılıyor, orada şans yok.',
      ],
      a: "2. oda 1'e, 3. oda 2'ye bağlı. Koridorları takip edersen her odaya gidebilirsin. Odaların yeri rastgele ama hepsi mutlaka bir öncekine bağlanıyor.",
    },
    k: `Procedural harita, oyunun kendisinin ürettiği haritadır. Haritayı elle çizmek yerine nasıl çizileceğini kodla anlatırsın. Rogue, Diablo ve The Binding of Isaac'ta her yeni oyunda farklı bir harita çıkar.

Bu derste sık kullanılan bir yöntemi yazacaksın, odaları koyup birbirine bağlayacaksın:

- Haritanın her yerini duvarla doldur.
- Rastgele bir yere, rastgele boyutta bir oda dene. Başka bir odaya değiyorsa vazgeç, değmiyorsa odayı aç.
- Yeni odayı bir öncekine L şeklinde bir koridorla bağla: önce yatay, sonra dikey.

### Bir odayı kodda tutmak

Her oda dört sayılık bir dizi: sol üst köşesinin yeri, genişliği ve yüksekliği.

~~~
# [x, y, width, height]
var room = [10, 4, 6, 4]
var center = Vector2i(
    room[0] + room[2] / 2,
    room[1] + room[3] / 2)
print(center)    # (13, 6)
~~~

Koridor iki odanın ortasını birleştirir. Orta nokta, köşeye genişliğin ve yüksekliğin yarısı eklenerek bulunur.

### Hepsi neden ulaşılabilir?

Her oda bir öncekine bağlı olduğu için ilk odadan başlayıp hepsine gidebilirsin. Odalar birbirine yapışmasın diye aralarında en az bir duvar kalır.

### Neden deneme sayısı var?

Harita doldukça yeni odaya yer bulmak zorlaşır. "12 oda olana kadar dene" dersen yer kalmadığında döngü hiç bitmez. [[attempts]] kaç kez deneyeceğini sınırlar, bu yüzden bazı haritalarda 12'den az oda çıkar.

### Parça parça yaz

Önce dört küçük fonksiyon yazacaksın, en sonda hepsini [[dungeon()]] içinde birleştireceksin. Her birini ayrı denediğin için hata çıkarsa yerini daha kolay bulursun. Harita hazır olunca flood fill ile bütün odalara gerçekten ulaşılıp ulaşılmadığına bakabilirsin.`,
    d: `Rastgele haritalar bir tohum (seed) sayısından çıkar. Aynı kod aynı tohumla hep aynı haritayı üretir. Tohumu ekrana yazarsan, oyuncu bir hata bildirdiğinde aynı haritayı yeniden açabilirsin.

**Harita ile savaşın rastgeleliğini ayır.** Harita için [[RandomNumberGenerator.new()]] ile ayrı bir üreteç aç. İkisi aynı üreteci kullanırsa oyuncu bir kez fazla vurduğunda sonraki kat da değişir.

**Haritayı oyuncuya vermeden önce kontrol et.** Bütün odalara ulaşılıyor mu? Bunu flood fill söyler. Çıkış girişten yeterince uzak mı? Bunu da BFS söyler. Olmadıysa haritayı at ve yenisini üret.

Aşağıdaki [[create]] fonksiyonu verilen tohumla beş sayı üretiyor. 7 ile iki kez çağrıldığında aynı sayılar geliyor, 8 ile başka sayılar.`,
    c: [
      [
        'Her satır ayrı bir dizi olduğu için sadece 1. satırın 2. sütunu değişir.',
        [
          'İki satır da değişseydi ikisi aynı dizi olurdu. `var s = []` her turda yeni bir dizi açıyor.',
          "Sütunlar da 0'dan sayılır, 2 numara üçüncü sütundur.",
        ],
      ],
      [
        "Oda x = 2'den başlıyor ve 5 kare geniş. 5 / 2 iki `int` arasında bölme olduğu için 2 eder ve merkez tam bir kareye denk gelir.",
        [
          '2,5 yukarı yuvarlanmaz, `int` bölmede küsurat atılır.',
          'Önce toplayıp sonra bölersen (3, 3) çıkar. Bölme toplamadan önce yapılır.',
          '`int` bölmenin sonucu küsuratlı olmaz, `Vector2i` de sadece tam sayı tutar.',
        ],
      ],
      [
        '`range` son sayıyı almaz, bu yüzden 4. kare duvar kalır. Koridor odaya bir kare kala durur, `+ 1` bunun için eklenir.',
        [
          '`range(1, 4)` 1, 2 ve 3 verir. 4 dahil değil.',
          '`a` daha büyük ama `min` ve `max` sırayı düzeltiyor, döngü çalışıyor.',
          "Kazma 0'dan değil, iki sayının küçüğünden, yani 1'den başlıyor.",
        ],
      ],
    ],
    h: [
      [
        'Tek bir kare değişti ama iki satırda da göründü. `row` kaç kez oluşturuluyor?',
        'Aynı dizi iki kez eklenmişti, yani iki satır aslında tek bir diziydi. `duplicate()` her satır için ayrı bir kopya verir.',
        '[[0, 1], [0, 1]]',
      ],
      [
        "Koridor 3'ten 1'e gidiyor. Bu iki sayıyla `range` hangi kareleri verir?",
        'İkinci oda solda kalınca aralık boş çıkıyor ve koridor hiç kazılmıyordu. Harita bazen ikiye bölünüyorsa önce buraya bak.',
        '[1, 1, 1, 1]',
      ],
      [
        'Oda 3. karede başlıyor ve 2 kare geniş. Hangi karede bitmeli?',
        "Genişlik, bitiş noktası sanılmıştı. Bitiş, başlangıç artı genişliktir. Hata 0'dan başlayan odada görünmez, oda sağa kaydıkça daralır ve sonunda kaybolur.",
        '[1, 1, 1, 1, 1, 1]',
      ],
    ],
    g: [
      [
        'İki oda üst üste biniyor mu? `overlaps` biniyorsa `true` döndürsün. Odalar `[x, y, width, height]` şeklinde. Dersteki görevden farklı olarak burada sadece kenarların değmesi sayılmaz.',
        'Binmeleri için hem yatayda hem dikeyde kesişmeleri gerekir. Kenar değmesinde iki sayı eşit çıkar.',
      ],
      [
        'Haritayı konsolda görmek istiyorsun. `drawing` haritayı metne çevirsin: 1 yerine `"#"`, 0 yerine `"."` yaz. Satırların arasında `"\\n"` olsun, en sonda olmasın.',
        'Önce her satırı ayrı bir metin yap. Sonra bu metinleri birleştirmek için `join` işine yarar.',
      ],
      [
        'Oda haritaya sığıyor mu? `fits`, haritanın dört kenarında en az birer kare duvar kalıyorsa `true` döndürsün. Oda `[x, y, width, height]` şeklinde.',
        'Sol ve üst için odanın köşesine bak. Sağ ve alt için odanın bittiği yer gerekli.',
      ],
    ],
  });

  YENIDEN('buyuko', {
    b: {
      s: 'Listede 1000 farklı düşman var. Kodda tek bir döngü görüyorsun. Bu kod toplamda kabaca kaç karşılaştırma yapar?',
      o: ['500 bin', '2 bin', 'Bin'],
      n: [
        '[[has()]] tek bir karşılaştırma gibi görünüyor. Aradığını bulmak için listede kaç elemana bakıyor?',
        'Döngü bin kez dönüyor. Ama her dönüşte [[has()]] da kendi içinde listeyi geziyor.',
      ],
      a: 'Dizideki [[has()]] her seferinde listeyi baştan sona gezer. İlk düşmanda 0, sonuncuda 999 karşılaştırma yapar, toplamı yaklaşık 500 bin. Düşman sayısı iki katına çıkarsa iş yaklaşık dört katına çıkar.',
    },
    k: `Big O, veri büyüdükçe işin ne kadar arttığını gösterir. Oyunun 10 düşmanla akıyor, 500 düşmanla takılıyorsa sorulacak soru şu: düşman sayısı iki katına çıkınca iş kaç katına çıkıyor?

- **O(1)**: İş hep aynı kalır. [[list[5]]], [[dictionary.has(x)]]
- **O(log n)**: Her adımda verinin yarısı kalır. Binary search böyledir.
- **O(n)**: Veriyi bir kez baştan sona gezer. [[for x in list]], [[list.has(x)]], [[list.find(x)]]
- **O(n log n)**: İyi bir sıralama. [[sort()]]
- **O(n²)**: Herkes herkese bakar. İç içe iki döngü böyledir.

n = 1000 ise O(n) yaklaşık bin, O(n²) yaklaşık bir milyon adım sürer. Oyun bunu saniyede 60 kez yaparsa takılır.

### Gizli ikinci döngü

O(n²) her zaman iç içe iki [[for]] gibi görünmez. Bu kodda tek döngü var:

~~~
for a in list:
    if a in others:
        print(a)
~~~

[[others]] bir dizi ise [[in]] aradığını bulana kadar baştan bakar. Aranan en sondaysa ya da hiç yoksa bütün diziyi gezer. Bu, [[list]] içindeki her eleman için tekrarlanır.

### Sözlükle aramak

[[others]] bir sözlük olursa aynı soru, içinde kaç eleman olursa olsun yaklaşık tek adımda cevaplanır. Elemanları anahtar olarak yazarsın, değerin ne olduğu önemli değildir:

~~~
var others = {"orc": true, "bat": true}
print(others.has("bat"))    # true
~~~

Sözlüğü kurmak da diziyi bir kez gezmek demektir. Bunu döngüden önce bir kez yap, içinde yaparsan kazancın kaybolur.

### Önce ölç

Bunu her yerde yapman gerekmez, 20 elemanlık bir listede fark hissedilmez. Önce Godot'da Hata Ayıklayıcı → Profil Oluşturucu ile en yavaş yeri bul, sonra orayı düzelt. Ölçerken sözlüğü kurmak için geçen süreyi de hesaba kat.`,
    c: [
      [
        'İç içe döngüler çarpılır (10 × 10), art arda döngüler toplanır (+ 10).',
        [
          'İç içe döngülerden sonra bir döngü daha var, o da 10 ekliyor.',
          'İçteki döngü, dıştakinin her turunda baştan başlıyor. 10 ile 10 toplanmaz, çarpılır.',
        ],
      ],
      [
        '6 düşmanın her ikilisine bir kez bakıyorsun: 5 + 4 + 3 + 2 + 1. İş yarıdan aza indi ama hâlâ O(n²), düşman iki katına çıkınca iş yaklaşık dört katına çıkar.',
        [
          "İçteki döngü 0'dan başlasaydı 36 olurdu. `i + 1`'den başlıyor.",
          "30, her çifti iki kez sayınca çıkar. Burada A ile B'ye bakınca B ile A'ya bir daha bakılmıyor.",
          '21, düşmanı kendisiyle de eşleştirince çıkar. `i + 1` bunu atlıyor.',
        ],
      ],
      [
        'Herkes herkese bakıyorsa boyut 2 katına çıkınca iş 4, 3 katına çıkınca 9 katına çıkar. Düşman çoğalınca oyunun birden takılması bundan.',
        [
          'Tek döngü olsaydı böyle olurdu. Burada iki döngü birden büyüyor.',
          'İlk sayı doğru. 3 katına çıkınca iki döngü de 3 katına çıkar: 3 × 3.',
          'Bunlar boyutların farkı. Kod ise yapılan işi birbirine bölüyor.',
        ],
      ],
    ],
    h: [
      [
        '"a" ikinci kez görüldüğünde sözlükteki sayısı ne oluyor?',
        'Her seferinde 1 yazılıyordu. Saymak için önceki sayının üstüne eklemek gerekir, `get` ilk görülende 0 verir.',
        '1',
      ],
      [
        'Tek çarpışma var ama 5 sayılıyor. İlk düşman kimlerle karşılaştırılıyor?',
        "Herkes kendisiyle de çarpışıyor, her çift de iki kez sayılıyordu. `i + 1`'den başlarsan ikisi de düzelir, iş de yarıdan aza iner.",
        '5',
      ],
      [
        'Sözlükte sadece `"red"` var. Mavi kapıya gelince sözlükten ne okunuyor?',
        'Aramayı sözlükle yapmak iyi fikir ama olmayan bir anahtarı okuyunca oyun durur. "Var mı?" sorusunu `has()` ile sor.',
        'HATA:Sözlükte "blue" anahtarı yok. Emin değilsen .get(anahtar, varsayılan) ya da .has(anahtar) kullan.',
      ],
    ],
    g: [
      [
        "Çantada aynı eşyadan iki tane var mı? `first_duplicate` ikinci kez görülen ilk elemanı döndürsün, tekrar yoksa `null`. Tek döngü kullan. `[3, 5, 5, 3]` için cevap 5, çünkü ikinci 5 ikinci 3'ten önce geliyor.",
        'Gördüklerini bir sözlüğe yaz. Yeni elemana gelince önce neyi sorman gerekir?',
      ],
      [
        'Kapı, ağırlıkları toplamı tam `target` eden iki ayrı taşla açılıyor. `two_stones` böyle iki taş varsa `true` döndürsün. İç içe döngü kurma, gördüklerini sözlüğe yaz.',
        'Elindeki taşın yanına kaç ağırlıkta bir taş lazım? Onu daha önce gördün mü?',
      ],
      [
        'Düşmanlar `{"id": 7, "name": "orc"}` gibi geliyor. `guide` id\'den ada giden bir sözlük kursun. Böylece her arama tek adım sürer.',
        'Her düşman için sözlüğe bir kayıt ekle. Anahtar hangisi, değer hangisi olacak?',
      ],
    ],
  });

  YENIDEN('bellek', {
    b: {
      s: 'Dükkândaki otomat 1, 3 ve 4 değerinde para veriyor. Para üstünü hep sığan en büyük parayla tamamlıyor. 6 altın para üstünde ne olur?',
      o: [
        '3 para verir, oysa 2 parayla olurdu',
        '3 para verir, daha azı mümkün değil',
        '2 para verir, en azı da budur',
      ],
      n: [
        "Üç para vereceği doğru. 6'yı iki eşit parayla tamamlamayı dene.",
        '3 + 3 en azı ama otomat onu bulamıyor. İlk parayı seçerken 4 de sığıyor.',
      ],
      a: "Otomat önce 4 verir, kalan 2'yi 1 + 1 ile tamamlar. Üç para! Oysa 3 + 3 yeterdi. Her adımda en büyüğü almak her zaman en iyisi değil. Küçük tutarların cevabını bir yere yazarsan büyüğünü onlardan bulursun.",
    },
    k: `Dynamic programming, küçük soruların cevabını saklayıp büyük soruyu onlarla çözmektir. Böylece aynı işi iki kez yapmazsın. Şu iki durum birlikte varsa işine yarar:

- Büyük sorunun cevabı küçük soruların cevabından bulunuyor.
- Aynı küçük sorular tekrar tekrar geliyor.

### Bulduğunu deftere yazmak

[[fib(30)]] düz recursion ile bir milyondan fazla çağrı yapar, çünkü aynı sayıları tekrar tekrar hesaplar. Bulduğun cevabı bir sözlüğe yazarsan her sayıyı bir kez hesaplarsın:

~~~
var notebook = {}
func fib(n):
    if n < 2:
        return n
    if notebook.has(n):
        return notebook[n]
    notebook[n] = fib(n - 1) + fib(n - 2)
    return notebook[n]
~~~

Buna memoization denir. Fonksiyon önce deftere bakar, cevap oradaysa yeni bir hesap başlatmaz.

### Küçükten büyüğe tablo doldurmak

En küçük cevaptan başlayıp yukarı doğru da gidebilirsin, o zaman recursion'a gerek kalmaz. Elinde 3 ve 4 değerinde paralar var ve 6 altın ödeyeceksin. Her tutar için en az kaç para gerektiğini sırayla yaz:

- 0 altın: 0 para
- 1 ve 2 altın: ödenemez
- 3 altın: 1 para
- 4 altın: 1 para
- 5 altın: ödenemez
- 6 altın: ?

6 için son verdiğin parayı düşün. Son para 4 ise geriye 2 kalır ve o ödenemez. Son para 3 ise geriye 3 kalır, onun cevabı 1 para. Bir de son para eklenir, toplam 2. Her tutarda bütün paraları böyle dener ve en küçük sonucu yazarsın. Hep en büyük parayla başlasaydın 6'yı ödeyemezdin.

Ödenemeyen tutarları da tabloda belli etmen gerekir. Onlara 0 yazarsan bedava ödeniyor gibi görünürler.

### Çantayı doldurmak

Çantada her eşyadan bir tane var. Her eşya için iki sonucu karşılaştırırsın: eşyayı almazsan elde ettiğin değer ve eşyayı alıp kalan yeri öteki eşyalarla doldurursan elde ettiğin değer. Büyük olanı saklarsın.

Mesela çanta 5 ağırlık taşıyor. 4 ağırlığındaki eşya 50, 3 ağırlığındaki 40, 2 ağırlığındaki 25 değerinde. En değerlisini alırsan 50'de kalırsın, diğer ikisi birlikte 65 eder.

### Sık yapılan hata

Çanta tablosunda aynı eşyayı iki kez alabilirsin. Bunu tek eşyalı bir listeyle dene. Çanta ne kadar büyük olursa olsun sonuç o eşyanın değeri kadar kalmalı.`,
    c: [
      [
        '`notes` olmasaydı 15 çağrı gerekirdi. Sözlük sayesinde her değer sadece bir kez hesaplanıyor.',
        [
          '15, hiçbir sonuç saklanmasaydı yapılacak çağrı sayısı.',
          '8 bir sonraki sayı, yani `f(6)`. Dizi 0, 1, 1, 2, 3, 5 diye gidiyor.',
        ],
      ],
      [
        '`t` dizisi `[0, 3, 4, 8, 9, 14]` olur. Son üç sayının toplamı artık tek bir çıkarma: 14 - 4. Toplamları bir kez hesaplayıp saklamanın faydası bu.',
        [
          '14 bütün sayıların toplamı. Baştaki ikisi, yani 4 çıkarılıyor.',
          '5 sadece son sayı. Aradaki 4 ve 1 de toplama giriyor.',
          "14'ten 8 çıkarırsan 6 kalır. 8 ise `t[3]`, kodda `t[2]` var.",
        ],
      ],
      [
        'Hep en büyüğü alınca 5 + 1 + 1 + 1 çıkıyor. 4 + 4 iki parayla biterdi ama bu yöntem (greedy) onu göremez. Tablo doldurursan bulursun.',
        [
          "4 + 4 en iyisi ama kod önce 5'i deniyor ve 5 sığıyor.",
          "5'ten sonra üç tane 1 geliyor. Baştaki 5 de bir para.",
          "Hepsi 1'lik olsaydı 8 olurdu. Kod en büyük paradan başlıyor.",
        ],
      ],
    ],
    h: [
      [
        'Çantada tek eşya var ve değeri 10. 30 çıkması için o eşya kaç kez alınmış olmalı?',
        'Kapasite küçükten büyüğe gezilince aynı eşya üç kez alınıyordu. Her eşyadan bir tane varsa kapasiteyi büyükten küçüğe gez.',
        '30',
      ],
      [
        '20, dört sandığın toplamı. Bu sandığı açınca hangi toplamın üstüne ekleyebilirsin?',
        '`last` bir önceki sandığı da içeriyor olabilir. Bu sandığı açacaksan iki öncekinin cevabına, yani `before` değerine eklemelisin. Doğrusu 5 + 5.',
        '20',
      ],
      [
        'En küçük sayı aranıyor. Tablodaki ilk değerlerden küçük bir cevap çıkabilir mi?',
        'En küçüğü ararken 0 ile başlarsan hiçbir cevap onu geçemez. Tabloyu önce, gerçek cevapların hepsinden büyük bir sayıyla doldur.',
        '0',
      ],
    ],
    g: [
      [
        'Bir kulenin merdiveninde her basamağa basmanın bedeli var. 0. ya da 1. basamaktan başlıyorsun, her adımda 1 ya da 2 basamak çıkıyorsun ve üstüne bastığın basamağın bedelini ödüyorsun. `cheapest` dizinin hemen sonrasındaki tepeye en ucuz çıkışı döndürsün. `[10, 15, 20]` için cevap 15.',
        'Bir yere ya bir ya da iki basamak geriden gelinir. İkisinin toplam bedelini bilsen hangisini seçerdin?',
      ],
      [
        'Karakter haritada sadece sağa ya da aşağı gidebiliyor. `count_paths` sol üstten sağ alta kaç farklı yol olduğunu saysın. `width` haritanın eni, `height` boyu, ikisi de kare sayısı. Eni 3, boyu 2 olan haritada 3 yol var.',
        'Bir kareye sadece soldan ya da yukarıdan gelinir. O iki karenin yol sayısı ne işine yarar?',
      ],
      [
        'Dizide her turda kazandığın ya da kaybettiğin puan yazıyor. `best_streak` art arda gelen turlardan çıkabilecek en yüksek toplamı döndürsün. Dizi boş gelmez. `[3, -5, 4, 2]` için cevap 6.',
        'Her turda iki seçeneğin var: seriyi sürdürmek ya da bu turdan yeni bir seri başlatmak.',
      ],
    ],
  });

  YENIDEN('oncelik', {
    b: {
      s: 'İşleri ağaç gibi dizdin. Tek bir kural var: üstteki kutu, altındaki iki kutudan her zaman daha acil. En üstteki işi bitirdin. Kalanların en acili nerede?',
      o: [
        'Tepenin hemen altındaki iki kutudan birinde',
        'En alt sıranın son kutusunda',
        'Herhangi bir yerde, hepsine bakmak gerek',
      ],
      n: [
        'En alttaki kutunun üstünde ondan daha acil kutular var, en acil o olamaz.',
        'Aşağılara bakman gerekmez. Oradaki her kutunun üstünde daha acil biri duruyor.',
      ],
      a: 'Daha aşağıda olsaydı üstündeki kutu ondan daha acil olurdu. O yüzden bin iş de olsa iki kutuya bakman yeter. Şimdi soru şu: en üst boşalınca ağacı nasıl düzeltirsin?',
    },
    k: `Priority queue, sıradaki en acil işi veren bir yapıdır. Kim önce gelmiş olursa olsun önceliği en acil olan çıkar. Bu derste küçük sayı daha acil demek.

Savaşta sıranın kimde olduğunu bulmak buna bir örnek. Dijkstra ve A* da her adımda "bekleyenlerin en ucuzu hangisi?" diye sorar. Her seferinde bütün listeye bakarsan bu O(n) sürer ve büyük haritada oyun yavaşlar.

### Binary heap

Binary heap bu işi hızlandırır. Onu bir ağaç gibi düşünürsün ama düz bir dizide tutarsın:

~~~
        2            d = [2, 5, 3, 9, 6]
      5   3
     9 6
~~~

Tek kuralı var: parent, çocuklarından küçük ya da onlara eşit olmalı. Bu yüzden en küçük eleman hep [[d[0]]] olur ve onu okumak O(1) sürer. Dizinin tamamı sıralı olmak zorunda değil, yukarıda 5'in 3'ten önce geldiğine bak.

Bir elemanın parent'ını ve çocuklarını indeksinden bulursun:

~~~
var parent = (i - 1) / 2
var left = 2 * i + 1
var right = 2 * i + 2
~~~

### Eleman eklemek

Yeni elemanı dizinin sonuna koy. Parent'ından küçük oldukça onunla yer değiştirsin. Yukarıdaki heap'e 1 eklersen önce 3 ile, sonra 2 ile yer değiştirir ve tepeye çıkar: [[[1, 5, 2, 9, 6, 3]]].

### En küçüğü çıkarmak

En üsttekini al ve dizinin son elemanını onun yerine koy. Bu eleman, çocuklarından büyük oldukça küçük olanıyla yer değiştirerek aşağı insin. İlk heap'ten 2'yi çıkarırsan tepeye 6 gelir, sonra 3 ile yer değiştirir: [[[3, 5, 6, 9]]].

İki işlem de en fazla ağacın yüksekliği kadar, yani O(log n) sürer. 1.000.000 elemanda bu yaklaşık 20 adım eder.

### Sık yapılan hata

Aşağı inerken büyük çocukla yer değiştirirsen o, küçük kardeşinin parent'ı olur ve kural bozulur. Tek elemanlı ve boş heap'i de ayrıca dene, son eleman çıkınca tepeye koyacak bir şey kalmaz.`,
    c: [
      [
        "4. indeksin parent'ı (4 - 1) / 2 = 1. indekste, orada 5 var. 1. indeksin sol çocuğu 3. indekste, orada 9 var.",
        [
          '3, 2. indeksteki değer. (4 - 1) / 2 küsurat atılınca 1 eder.',
          'İkinci hesaptan çıkan 3 bir indeks. Kod o indeksteki değeri yazıyor.',
        ],
      ],
      [
        "Sona eklenen 1 önce parent'ı 7'yi, sonra tepedeki 4'ü geçer. En acil iş böyle iki takasta tepeye çıkar.",
        [
          '1, ilk takastan sonra 1. indekste. Üstündeki 4 hâlâ ondan büyük, bir takas daha var.',
          '1 doğrudan tepeye atlamıyor. Önce 7 ile yer değiştirdiği için en alta 7 iniyor.',
          "Sona eklenen 1 orada kalmıyor, parent'ından küçük olduğu için yukarı çıkıyor.",
        ],
      ],
      [
        "100 → 49 → 24 → 11 → 5 → 2 → 0. 101 elemanlı heap'te en dipten tepeye 6 adım var. Bütün listeyi taramakla aradaki fark bu.",
        [
          'Her adım ikişer ikişer azaltmıyor, kalan sayıyı yarıya indiriyor.',
          "Eleman eleman geri gitseydi böyle bir sayı çıkardı. Kod her adımda parent'a atlıyor.",
          "10 adım için heap'te binden fazla eleman olmalı.",
        ],
      ],
    ],
    h: [
      [
        "İlk heap kurala uyuyor ama false çıkıyor. 2 numaralı elemanın parent'ı hangi indekste?",
        "0'dan başlayan dizide parent `(i - 1) / 2` ile bulunur. `i / 2`, 1'den başlayan diziler içindir.",
        'falsefalse',
      ],
      [
        'Çocukların değerleri 4 ve 2. Fonksiyon hangisinin indeksini veriyor?',
        'Aşağı inerken küçük çocukla yer değiştirirsin. Büyüğünü yukarı alırsan parent küçük kardeşinden büyük kalır ve kural bozulur.',
        '1',
      ],
      [
        'Listede 1 en acil iş. Sıralama en başa hangi sayıyı koyuyor?',
        'Bu sırada küçük sayı önce çıkmalı. Sıra ters kurulunca canı azalan düşman kaçmak yerine yemek yiyordu.',
        'ye ateş et',
      ],
    ],
    g: [
      [
        'En acil k işi seçeceksin. `smallest_items` en küçük k elemanı küçükten büyüğe sıralı döndürsün. Verilen dizi değişmesin.',
        '`sort()` dizinin kendisini değiştirir. Onu bir kopya üzerinde kullan.',
      ],
      [
        "Heap'in sonuna yeni bir sayı eklendi. `up` son elemanı, parent'ından küçük oldukça onunla yer değiştirerek yerine çıkarsın ve diziyi döndürsün.",
        'Yer değiştirince elemanın indeksi de değişir. Tepeye, yani 0. indekse gelince dur.',
      ],
      [
        "`children` heap'teki i. elemanın çocuklarının değerlerini döndürsün, önce sol sonra sağ. İndeksi dizinin dışına taşan çocuk yok demektir, onu ekleme.",
        "İki çocuğun indeksini Defter'deki hesapla bul. Okumadan önce dizide var mı diye bak.",
      ],
    ],
  });

  YENIDEN('izgara', {
    b: {
      s: '1000 mermi, 1000 düşman var. Hepsini karşılaştırınca karede bir milyon kontrol. Haritayı 20 × 20 bölgeye ayırdın. Mermi sadece kendi bölgesine ve çevresindeki 8 bölgeye bakıyor. Düşmanlar eşit dağılmışsa kabaca kaç kontrol kalır?',
      o: ['22 bin', '110 bin', '500 bin'],
      n: [
        'O zaman her mermi 110 düşmana bakardı, yani bölge başına 12 düşman olurdu. 1000 düşman 400 bölgeye dağılıyor.',
        "Bu, her merminin haritanın yarısına bakması demek. 400 bölgenin sadece 9'una bakıyor.",
      ],
      a: '400 bölge var, her birinde 2-3 düşman olur. Dokuz bölgede 22 kadar düşman eder, 1000 mermiyle 22 bin kontrol. Bir milyondan çok daha az. Bunun için kimin hangi bölgede olduğunu bilmen lazım.',
    },
    k: `Spatial grid, dünyayı eşit karelere böler ve her nesnenin hangi karede olduğunu tutar. Spatial hash adıyla da geçer. "Yakınımda kim var?" diye sorduğunda bütün düşmanlar yerine sadece yakın karelerdekilere bakarsın.

Bir mermi haritanın öbür ucundaki düşmana çarpamaz. 800 düşmanın hepsiyle uzaklık hesaplamak yerine merminin çevresindeki birkaç kareye bakmak yeter.

### Konumdan kareyi bulmak

~~~
var cell_width = 50.0
var p = Vector2(60, -10)
var h = Vector2i((p / cell_width).floor())
print(h)          # (1, -1)

var tiles = {}    # kare → oradaki id'ler
~~~

Konumu karenin boyuna bölüp aşağı yuvarlarsan karenin numarasını bulursun. [[tiles]] sözlüğünde anahtar bu numara, değer ise o karedeki düşmanların listesidir. Sözlük kullandığın için boş kareler yer kaplamaz ve eksi numaralar da sorun olmaz.

[[floor()]] yerine sadece [[int()]] kullanma. [[int()]] küsuratı atar, bu yüzden -0.5 de 0.5 de 0. kareye düşer.

### Aramak

- Yarıçapın değdiği karelerdeki düşmanları topla. x'i 100 olan bir noktadan 30 uzağa bakıyorsan 70 ile 130 arasındaki kareler gerekir.
- Topladıklarının gerçek uzaklığına bak ve uzakta kalanları çıkar. Aynı karede olmak yakın olmak demek değildir.

Önce hızlı ama kaba bir seçim yapıyorsun, sonra kalan birkaç nesneye tam bakıyorsun. Fizik motorlarında bu iki adıma broad phase ve narrow phase denir.

### Kare ne kadar büyük olsun?

Kenarı, sık aradığın yarıçapa yakın seçebilirsin. O zaman çoğunlukla 9 kareye bakarsın. Kareler çok küçükse fazla sayıda kare gezersin, çok büyükse her karede fazla düşman birikir. Çarpışma arıyorsan nesnelerin boyunu da yarıçapa kat.

### Sık yapılan hata

Düşman başka bir kareye geçince eski karedeki kaydını silmelisin. Silmezsen aynı düşman iki yerde birden görünür. İki karenin tam sınırına bir düşman koyup oraya yakın bir yerden arama yap, kodunu en iyi bu durum sınar.`,
    c: [
      [
        "`floor` aşağı yuvarlar, -0.2'den -1 yapar. `int` küsuratı atar, -0.2'den 0 yapar.",
        [
          "-10 sıfırın solunda. `floor` -0.2'yi yukarıdaki 0'a değil, aşağıdaki -1'e götürür.",
          '`int` aşağı yuvarlamaz, sadece küsuratı atar. Geriye 0 kalır.',
        ],
      ],
      [
        "Çember 70'ten 130'a uzanıyor, yani 1. ve 2. kareye değiyor. İki uç da dahil olduğu için sayarken + 1 gerekir.",
        [
          "130 / 50 = 2.6. `floor` bunu 3'e değil, 2'ye yuvarlar.",
          '2 - 1 = 1 eder ama iki kare var. Son terimdeki + 1 atlanmış.',
          "Merkez 2. karede başlıyor ama çemberin sol ucu 70'te, o da 1. karede.",
        ],
      ],
      [
        '`get` boş kare için verdiğin boş diziyi döndürür ama sözlüğe eklemez. Haritada arama yapmak sözlüğü büyütmez.',
        [
          '`get` sadece okur. Yeni kayıt ekleyen fonksiyon `get_or_add`.',
          'Ork (0, 0) karesinde. Kod (1, 0) karesine bakıyor, orada kimse yok.',
          'Bakılan kare boş ve sözlüğe de bir şey eklenmiyor.',
        ],
      ],
    ],
    h: [
      [
        '0. kareye önce "a", sonra "b" geliyor. "b" gelince "a"ya ne oluyor?',
        'Her ekleme karedeki listeyi baştan yazıyordu. `get_or_add` liste varsa onu, yoksa yenisini verir.',
        '1',
      ],
      [
        '-10 ile 10 sıfırın iki yanında ama aynı kareye düşmüş. -10 / 32 kaç eder, sonra ne oluyor?',
        '`int` küsuratı attığı için sıfırın iki yanı aynı kareye düşüyordu. `floor` hep aşağı yuvarlar, sol taraf -1 olur.',
        '0 0',
      ],
      [
        'Ork iki karede birden görünüyor. Hangi karedeki kaydı silinmeliydi?',
        'Ork yeni kareye geçti ama eski karede hayaleti kaldı. Oraya atılan mermi, orada olmayan bir orka çarpardı.',
        '[["orc"], ["orc"]]',
      ],
    ],
    g: [
      [
        'Hangi karede kaç düşman var? `group_by` her konumun karesini bulsun ve bir sözlük döndürsün: anahtar kare (`Vector2i`), değer o karedeki konum sayısı. Karenin kenarı `cell_width`.',
        "Eksi konumlar için aşağı yuvarla. Kare sözlükte yoksa saymaya 0'dan başla.",
      ],
      [
        'Mermi kendi karesine ve çevresine bakacak. `nine_cells` karenin kendisini ve 8 komşusunu, toplam 9 `Vector2i` döndürsün. Sırası önemli değil.',
        'x için de y için de -1, 0 ve 1 ekleniyor. Bunların bütün eşleşmelerini nasıl gezersin?',
      ],
      [
        'Kule yerleştiriyorsun, kule farenin olduğu karenin ortasına otursun. `snap` o karenin tam ortasını döndürsün. Kare 50 genişse (60, -10) için sonuç (75, -25). Eksi konumlarda da çalışsın.',
        'Önce farenin hangi karede olduğunu bul. Karenin ortası, başladığı yerden yarım kare ileride.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
