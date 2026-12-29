/* rewrites_data.js — yeni dille yazılmış ders metinleri, biçimi rewrites.js başında. */
(function (root) {
  'use strict';
  const YENIDEN = root.YENIDEN;

  YENIDEN('dizi', {
    b: {
      s: 'Buz bölümündeki üç odanın sıcaklığı -5, -2 ve -9. Bu kod en sıcak odayı arıyor. Ne bulur?',
      o: ['0', '-2', '-9', '-5'],
      n: [
        "En sıcak oda gerçekten bu. Ama kod -2'yi 0 ile karşılaştırıyor ve -2 daha küçük kalıyor.",
        '-9 en soğuk oda. Kod küçüğü değil, büyüğü arıyor.',
        "-5 listenin ilk sayısı. Kod ise aramaya 0'dan başlıyor.",
      ],
      a: "Kod 0 buldu ama sıcaklığı 0 olan bir oda yok. Aramaya 0'dan başladığı için eksi sayıların hiçbiri onu geçemedi. Köşeli parantez içindeki listeye dizi denir, Godot'daki adı [[Array]].",
    },
    k: `Dizi ([[Array]]), birden çok değeri sırayla tutan listedir.

Skor tablosunu düşün. Her oyuncunun puanı için ayrı bir değişken açarsan yeni oyuncu geldikçe kodu değiştirmen gerekir. Puanları bir dizide tutarsan kaç tane olursa olsun aynı kod çalışır:

~~~
var scores = [40, 75, 12]
var passed = 0
for s in scores:
    if s >= 30:
        passed += 1
print(passed)          # 2
print(scores.size())   # 3
~~~

Döngü her turda sıradaki puanı [[s]] içine koyar. Bu örnekte 30 ve üstü puanlar sayılıyor. [[size()]] dizide kaç eleman olduğunu söyler.

### Tek bir elemana ulaşmak

Elemanlar sıra numarasıyla okunur ve saymaya 0'dan başlanır:

- [[scores[0]]] ilk eleman, 40.
- [[scores[-1]]] son eleman, 12.
- [[scores.append(5)]] sona yeni bir eleman ekler.

Üç elemanlı bir dizide son numara 2'dir. [[scores[3]]] yazarsan oyun hata verir.

### Aramaya nereden başlamalı?

Toplama yaparken 0 iyi bir başlangıçtır, çünkü sonucu değiştirmez. En büyüğü ararken ise 0 yanıltabilir. Bütün sayılar eksiyse hiçbiri 0'ı geçemez ve dizide olmayan bir sayı bulursun. Bu yüzden ilk elemanı alıp kalanları onunla karşılaştır.

Dizi boş olabiliyorsa ilk elemanı okumadan önce bunu kontrol etmen gerekir. Bu dersteki [[largest]] fonksiyonuna boş dizi gelmiyor ama [[total_damage]] fonksiyonuna gelebilir.`,
    d: `**Dizi kopyalamak:** [[var b = a]] yazınca yeni bir dizi oluşmaz, iki ad da aynı diziyi gösterir. Bu yüzden [[b.append(3)]] deyince [[a]] da değişir. Ayrı bir dizi istiyorsan [[a.duplicate()]] kullan. Aşağıdaki kodda [[c]] böyle bir kopya, sonradan eklenen 3 onda görünmüyor.

**Boş dizi:** [[list[0]]] yazdığın her yerde dizinin boş olup olamayacağını düşün. Mesela son düşman ölünce düşman listesi boşalır ve o satır hata verir.

**Eklemenin hızı:** Sona eklemek hızlıdır. [[pop_front()]] ve [[insert(0, x)]] ise bütün elemanları kaydırır. On elemanda fark etmezsin ama binlerce elemanda oyun yavaşlar.`,
    c: [
      [
        "`append` 16'yı sona ekler, dizide 4 eleman olur. `-1` son elemanı verir, o da artık 16.",
        [
          'Bu, 16 eklenmeden önceki hali. `print` eklemeden sonra çalışıyor.',
          'Son eleman doğru ama 16 gelince eleman sayısı da 4 oldu.',
        ],
      ],
      [
        'İlk eleman gidince diğerleri bir sıra öne kayar. Sıra tabanlı bir oyunda "sıradaki kim?" sorusu böyle çözülür.',
        [
          'Ork 0 numaradaydı ve `remove_at(0)` onu sildi.',
          'Slime öne geçti, doğru. Ama ork silindiği için geriye 2 düşman kaldı.',
          "Ogre bir sıra kaydı ama hâlâ slime'ın arkasında, 1 numarada.",
        ],
      ],
      [
        '`c` sayının kopyasıdır, onu değiştirmek diziye dokunmaz. Diziyi değiştirmek için `healths[i] -= 5` yazman gerekir.',
        [
          'Azalan şey `c`. Yeni değer diziye geri yazılmıyor.',
          'Döngü iki elemana da aynı şekilde davranıyor. İlki için de diziye bir şey yazılmıyor.',
        ],
      ],
    ],
    h: [
      [
        "3, 7 ve 9 arasında 0'dan küçük olan var mı? `best` ilk değerini nereden alıyor?",
        "Sayıların hepsi 0'dan büyük olunca `best` hiç değişmiyordu. Aramaya dizinin ilk elemanıyla başlayınca 3 bulunur.",
        '0',
      ],
      [
        'Üç kayıt var ve ilkinin numarası 0. Sonuncunun numarası kaç?',
        'Üç elemanlı dizinin numaraları 0, 1 ve 2. `d[3]` diye bir yer olmadığı için oyun hata veriyordu. Kısa yolu `d[-1]`.',
        "HATA:İndeks dışında: 3 (boyut 3). Son eleman 2 numarada, saymaya 0'dan başlanır.",
      ],
      [
        'Bomba sadece çantaya eklendi ama kayıtta da görünüyor. Kayıt ile çanta gerçekten ayrı iki dizi mi?',
        '`record` aynı çantanın ikinci adıydı, bu yüzden kayıt da çantayla birlikte değişiyordu. `duplicate()` ayrı bir kopya verir.',
        '["rope", "bomb"]',
      ],
    ],
    g: [
      [
        'Skor ekranı ortalama puanı da göstersin. `average(d)` dizinin ortalamasını döndürsün, dizi boşsa `0.0` versin.',
        'Ortalama, toplamın eleman sayısına bölümüdür. Dizi boşken neye bölmüş olursun?',
      ],
      [
        'Eşya çantanın kaçıncı sırasında? `find_place(d, name)` bu sırayı döndürsün, ilk sıra 0. Eşya yoksa -1.',
        'Elemanın kendisi yetmez, numarası da lazım. Döngüyü numaralar üzerinde kurmayı dene.',
      ],
      [
        'Ritim oyununda `true` isabet, `false` ıska demek. `longest_streak(d)` araya ıska girmeden en çok kaç isabet yaptığını döndürsün.',
        '`streak` şu anki seriyi, `best` en uzun seriyi tutuyor. Iska gelince hangisi sıfırlanmalı?',
      ],
    ],
  });

  YENIDEN('sozluk', {
    b: {
      s: 'Çantanda iksir ve ok var ama anahtar yok. Kapı çantaya "kaç anahtarın var?" diye soruyor. Ne olur?',
      o: ['Hata verir, oyun orada durur', '0 yazar, çünkü hiç yok', 'Boş bir satır yazar, oyun sürer'],
      n: [
        'Sen "hiç yok, demek ki 0" diye düşünüyorsun. Çantada ise anahtarla ilgili hiçbir kayıt yok, 0 bile yazmıyor.',
        'Köşeli parantez kaydı bulamazsa sessizce geçmez, hata verir.',
      ],
      a: 'Bu bir sözlük, Godot\'daki adı [[Dictionary]]. Değerleri adlarıyla tutar, aradığın ad yoksa hata verir. Önce [[has]] ile var mı diye sorabilir ya da [[get]] ile "yoksa 0 ver" diyebilirsin.',
    },
    k: `Sözlük ([[Dictionary]]), her değeri bir adla birlikte tutar. Bu ada anahtar (key) denir.

Çantada kaç iksir olduğunu öğrenmek istiyorsun. Çanta bir dizi olsaydı iksiri bulana kadar bütün eşyalara bakardın. Sözlükte ise doğrudan adıyla sorarsın. Eşyanın adı anahtar, kaç tane olduğu değer olur:

~~~
var env = {"potion": 2, "ok": 10}
env["potion"] += 1            # 3
env["key"] = 1                # yeni eşya
print(env.has("sword"))       # false
print(env.get("sword", 0))    # 0
env.erase("ok")               # oku sil
~~~

### Satır satır

- [[env["potion"]]] iksir sayısını verir. Aynı yazımla sayıyı değiştirebilirsin de.
- [[env["key"] = 1]] satırında bu adla kayıt yoktu, bu yüzden yeni bir kayıt açılır.
- [[has]] o ad sözlükte var mı diye bakar.
- [[get]] değeri verir. Ad yoksa ikinci sırada yazdığın değeri alırsın, burada 0.
- [[erase]] kaydı adıyla birlikte siler.

[[get]] sadece okur. Kılıcı sorunca 0 alırsın ama çantaya kılıç eklenmez.

### Sık yapılan hata

Olmayan bir adı [[env["sword"]]] diye okursan oyun hata verir. [[env["sword"] += 1]] de önce eski değeri okuduğu için aynı hatayı alır. Adın sözlükte olduğundan emin değilsen [[has()]] ya da [[get()]] kullan.`,
    d: `**Dizi mi, sözlük mü?** "Kaçıncı?" diye soruyorsan dizi, "hangisi?" diye soruyorsan sözlük kullan. Sözlük bir adı hemen bulur, dizi ise baştan sona arar.

**Yazım hatası:** Sözlük yanlış yazılmış bir adı yakalamaz. [[env["iksri"] = 1]] hata vermez, yeni bir kayıt açar. Alanları baştan belli olan şeylerde, mesela düşmanda ya da silahta, bu yüzden sınıf kullanılır. Orada yanlış adı Godot sana söyler.

**Tipli sözlük:** Godot 4.4'ten beri [[Dictionary[String, int]]] yazabilirsin. Bu sözlükte anahtarlar metin, değerler tam sayı olur ve yanlış tipte bir şey koyarsan hata alırsın.

Aşağıdaki [[for]] döngüsü her turda bir anahtar verir. Sayıyı okumak için o anahtarı sözlükte kullanıyoruz.`,
    c: [
      [
        'İksir zaten vardı, sayısı 3 oldu. `"ok"` ise yeni bir kayıt, bu yüzden sözlükte 2 anahtar var.',
        [
          'İksire sonradan 1 eklendi, `print` ondan sonra çalışıyor.',
          '`"ok"` için yeni bir kayıt açıldı. `size()` onu da sayar.',
        ],
      ],
      [
        '`get` sadece bakar. Oku bulamayınca sana 5 verir ama sözlüğe hiçbir şey eklemez.',
        [
          '5 sadece sana verilen cevap. Sözlükte hâlâ tek kayıt var, o da ip.',
          'Yoksa ne verileceğini ikinci değer söylüyor. Burada 0 değil, 5 yazıyor.',
          'İkinci değer yazılmasaydı null gelirdi. Burada 5 verilmiş.',
        ],
      ],
      [
        'Döngü anahtarları gezer. Aynı adla hem çantaya hem fiyata bakılır: 2 × 20 + 3 × 5 = 55.',
        [
          '25, her eşyadan bir tane olsaydı doğru olurdu. Çantada 2 iksir ve 3 ok var.',
          '5 eşyanın hepsi 20 ya da 5 altın değil. Her eşyanın adedi kendi fiyatıyla çarpılır.',
          '5, çantadaki eşya sayısı. Kod fiyatlarla da çarpıyor.',
        ],
      ],
    ],
    h: [
      [
        'Çantada iksir kaydı var mı? İksir sayısı nasıl okunuyor?',
        'Olmayan bir anahtarı köşeli parantezle okumak hata verir. `get("potion", 0)` ise kayıt yoksa 0 verir, oyun da devam eder.',
        'HATA:Sözlükte "potion" anahtarı yok. Emin değilsen .get(anahtar, varsayılan) ya da .has(anahtar) kullan.',
      ],
      [
        'Döngünün ilk turunda `name` ne oluyor, bir sayı mı, bir yazı mı?',
        'Sözlükte `for` sana anahtarı verir, yani "potion" yazısını. Kaç tane olduğunu almak için `env[name]` yazılır.',
        'HATA:Geçersiz işlem: int + String — metni sayıyla birleştirmek için str(sayı) kullan.',
      ],
      [
        "Ses 30'a kısıldı ama ekranda 80 var. İki satırdaki anahtarları harf harf karşılaştır.",
        'Büyük S ile yazılan ad başka bir anahtar sayılır. Godot uyarmadan yeni bir kayıt açıyor, oyuncunun kıstığı ses de aynı kalıyordu.',
        '80',
      ],
    ],
    g: [
      [
        'İki oyuncu eşyalarını tek sandıkta topluyor. `merge_lists(a, b)` iki envanteri birleştirsin, aynı eşyaların adetlerini toplasın.',
        '`b` içindeki her eşyayı `a` içine ekle. Eşya `a` içinde hiç yoksa eski adedi kaç saymalısın?',
      ],
      [
        'Üretim masası: `is_enough(bag, recipe)`, tarifteki her malzemeden çantada yeterince varsa `true` döndürsün.',
        'Tek bir eksik malzeme `false` için yeter. Çantada hiç olmayan malzemeyi de unutma.',
      ],
      [
        'Dükkân: `buy(gold, prices, name)` alışverişten sonra kalan altını döndürsün. Dükkânda öyle bir eşya yoksa ya da paran yetmiyorsa altın aynı kalsın.',
        'Satın almanın olmadığı iki durum var. Fiyatı okumadan önce hangisine bakmalısın?',
      ],
    ],
  });

  YENIDEN('filtre', {
    b: {
      s: 'Canı 0 olan düşmanı listeden ayıkladın, sonra listeyi yazdırdın. Ne görürsün?',
      o: ['[30, 0, 12]', '[30, 12]', '[0]'],
      n: [
        'Ayıklanmış liste gerçekten böyle. Ama kod onu bir yere koymuyor, eski listeyi yazdırıyor.',
        "Şart 0'dan büyük canları tutuyor, 0'ı değil. Üstelik yazdırılan yine eski liste.",
      ],
      a: '[[filter]] eski listeyi değiştirmez, yeni bir liste verir. Yeni listeyi bir yere koymadığın için kayboldu. Parantezdeki [[func(c): return c > 0]] adı olmayan küçük bir fonksiyon, her elemana "kalsın mı?" diye sorar. Buna lambda denir.',
    },
    k: `Lambda, adı olmayan küçük bir fonksiyondur. Listeyle çalışan hazır fonksiyonlara ne yapacaklarını onunla söylersin.

Bölüm sonunda sadece belli düşmanları göstermek istediğini düşün. Hangilerinin kalacağını lambda söyler, listeyi ise hazır fonksiyon gezer:

~~~
var n = [4, 12, 7]
print(n.filter(func(x): return x < 10))
# [4, 7]
print(n.map(func(x): return x * 3))
# [12, 36, 21]
~~~

Godot lambda'yı her eleman için bir kez çağırır ve elemanı [[x]] olarak verir.

- [[filter]] lambda'nın [[true]] dediği elemanları tutar.
- [[map]] her elemanın yerine lambda'nın verdiği sonucu koyar.

İkisi de eski diziyi değiştirmez, yeni bir dizi verir. Sonucu bir değişkene koymayı ya da [[return]] ile döndürmeyi unutma. Lambda'nın içindeki [[return]] de gerekli, yazmazsan sonuç null olur.

### Sıralamak

[[sort_custom]] dizinin kendisini sıralar. Lambda'ya iki eleman verir ve "[[a]] önce mi gelsin?" diye sorar:

~~~
# küçükten büyüğe
list.sort_custom(func(a, b): return a < b)
~~~

Elemanlar bir ölçüte göre eşitse [[a]] ile [[b]] için ikinci bir ölçüte bakabilirsin. Lambda uzarsa alt satıra geç ve bir tab içeriden yaz.

Burada [[<=]] kullanma. Eşit iki eleman için [[true]] dönerse ikisi de öbüründen önce gelmek ister ve sıralama bozulur. Asıl dizinin sırası kalsın istiyorsan önce kopyasını al.

### Fonksiyonu değişkende saklamak

Bir fonksiyonun adını parantezsiz yazarsan fonksiyon çalışmaz, kendisini almış olursun. Buna [[Callable]] denir. Onu değişkende ya da dizide saklayabilir, başka bir fonksiyona verebilirsin. Çalıştırmak için [[call]] yazılır:

~~~
func twice(x):
    return x * 2

func _ready():
    var f = twice
    print(f.call(5))   # 10
~~~

Birkaç fonksiyonu art arda uygularken sıra sonucu değiştirir. 10 hasara önce 5 ekleyip sonra 2 ile çarparsan 30 olur. Önce çarpıp sonra eklersen 25 kalır.

### Değeri önceden vermek

[[bind]] fonksiyona vereceğin değeri şimdiden ekler. Düğmelerde işine yarar:

~~~
var choose = choose_item.bind(3)
button.pressed.connect(choose)
~~~

Düğmeye basılınca [[choose_item(3)]] çalışır.`,
    d: `[[filter]] ve [[map]] bir dizi verdiği için arkasına nokta koyup devam edebilirsin. Aşağıdaki ilk [[print]] önce canlı olanları seçiyor, sonra canlarını topluyor.

- [[reduce]] diziyi tek bir değere indirir, mesela toplamı bulur. Sondaki 0 toplamanın başladığı sayıdır.
- [[any]] "en az biri böyle mi?" diye sorar.
- [[all]] "hepsi böyle mi?" diye sorar.

Dizide tek bir 0 olduğu için [[any]] true, [[all]] false veriyor.

Lambda iki satırı geçiyorsa düz bir [[for]] döngüsü yazmayı düşün, okuması çoğu zaman daha kolay olur.`,
    c: [
      [
        '`filter` çift sayıları yeni bir diziye koyar. Asıl dizide hâlâ 4 eleman var.',
        [
          '2, yeni dizinin boyutu. Kod `d` dizisinin boyutunu yazdırıyor.',
          "Şart, 2'ye bölününce 0 kalanları tutuyor. 1 ve 3 kalanlar değil, elenenler.",
        ],
      ],
      [
        "`map` her elemanın yerine lambda'nın cevabını koyar, burada cevap true ya da false. `filter` ise o cevaba bakıp elemanı tutar ya da atar.",
        ['`map` eleman atmaz. Üç eleman girer, üç cevap çıkar.', 'İki satırın yeri değişmiş. Önce `map` yazdırılıyor.'],
      ],
      [
        'Canlı düşman kalmadıysa `right` boş kalır ve dalga biter. İkinci listede canı 3 olan biri hâlâ ayakta.',
        [
          '`is_empty()` "kimse kalmadı mı?" diye soruyor, "kalan var mı?" diye değil.',
          'İlk listede iki can da 0. İkisi de elenince geriye boş dizi kalır.',
        ],
      ],
      [
        'Lambda, `n` sayısının o anki kopyasını alır ve dışarıdaki `n` değişmez. Sayıyı paylaşmak istersen onu bir dizide, sözlükte ya da sınıfın değişkeninde tut.',
        ['Lambda iki kez çalıştı ama artırdığı şey kendi kopyası.', 'İlk çağrı da dışarıdaki `n` değerine dokunmuyor.'],
      ],
      [
        '`bind(7)` değeri sona ekler, bu yüzden `power` hep 7 olur. Hedefi ise her çağrıda sen verirsin.',
        [
          '`bind` ile verilen değer başa değil, senin verdiğinin arkasına gelir.',
          '`attack` iki kez çağrılıyor, ikinci hedef de slime.',
          '"slime" ayrı bir çağrının hedefi. İlk çağrıda `power` yerine 7 geliyor.',
        ],
      ],
      [
        "Önce 5 elenir, geriye 12 ve 8 kalır. `reduce` toplamaya verdiğin 100'den başlar: 100 + 12 + 8.",
        [
          "12 + 8 doğru ama toplama 0'dan değil, 100'den başlıyor.",
          "5, 6'dan büyük olmadığı için toplamaya hiç girmiyor.",
          '100 sadece başlangıç. Kalan iki vuruş üstüne eklenir.',
        ],
      ],
    ],
    h: [
      [
        '`filter` canlıları buldu ama sonuç nereye gitti?',
        '`filter` eldeki diziye dokunmaz, yeni bir dizi verir. Onu `healths` içine koyunca ekrandaki liste de değişir.',
        '[10, 0, 30]',
      ],
      [
        'Dizide sayı yerine null var. Lambda hesapladığı sonucu geri veriyor mu?',
        'Lambda da bir fonksiyon, `return` yazmazsan geriye null döner. Bu yüzden dizinin iki elemanı da null olmuştu.',
        '[<null>, <null>]',
      ],
      [
        '`filter` şartı tutanları atar mı, yoksa saklar mı?',
        '`filter` içindeki şart kalacakları söyler. Buraya atılacaklar yazılmıştı, elinde sadece kırık eşya kaldı.',
        '[0]',
      ],
      [
        '`sort_custom` lambda\'ya "a önce mi gelsin?" diye soruyor. Lambda bu soruya nasıl bir cevap veriyor?',
        '`sort_custom` sayı değil, true ya da false bekler. `a < b` küçük olanın önce gelmesini sağlar.',
        '[2, 1, 3]',
      ],
      [
        '`map` fonksiyonu her eleman için kendisi çağıracak. Sen ona fonksiyonu mu veriyorsun, sonucunu mu?',
        'Parantez koyunca fonksiyon o anda, üstelik değer almadan çağrılıyordu. `map` fonksiyonun kendisini istediği için sadece adı yazılır.',
        'HATA:twice() 1 değer ister, parantezin içi boş. Sırası: x.',
      ],
      [
        "10 ile 20 üçle çarpılıyor ama ekrana null geliyor. Çarpımın sonucu lambda'dan dışarı çıkıyor mu?",
        'Lambda da fonksiyon olduğu için sonucu `return` ile vermesi gerekir. Yoksa hesap yapılıp atılır, dizi de null dolar.',
        '[<null>, <null>]',
      ],
    ],
    g: [
      [
        "Zırh gelen hasarı azaltıyor. `armored(damages, armor)` her hasardan zırhı çıkarsın ama sonuç 0'ın altına inmesin. Sonra 0 olanları atsın.",
        'Burada iki iş var: önce her sayıyı değiştirmek, sonra bazılarını elemek. Sıraları önemli.',
      ],
      [
        'Taret sadece menzildekilere ateş eder. `near_ones(d, reach)` menzile eşit ya da menzilden kısa mesafeleri döndürsün.',
        'Tam menzilde duran düşman da vurulur. Hangi karşılaştırma onu da içeri alır?',
      ],
      [
        'Görev listesi ekrana maddeli çıksın. `bullet_points(d)` her elemanın başına `"- "` eklesin: `["Kapıyı bul"]` → `["- Kapıyı bul"]`.',
        'Eleman sayısı değişmiyor, her eleman başka bir yazıya dönüşüyor. Bunu hangi hazır fonksiyon yapıyordu?',
      ],
      [
        'En iyi silahı seçen bir fonksiyon lazım ama "iyi" her oyuncuya göre değişiyor. `best(d, score)`, `score.call(x)` değeri en yüksek olan elemanı döndürsün. Dizi boş gelmez.',
        'Puanları karşılaştır ama sonunda puanı değil, elemanın kendisini döndür.',
      ],
      [
        "`repeat_text(n, f)`, `f` fonksiyonunu 0'dan n - 1'e kadar her sayıyla çağırsın ve sonuçları sırayla bir diziye koysun.",
        '`n` 3 ise `f` sırayla 0, 1 ve 2 alır. Değişkende duran bir fonksiyonu nasıl çalıştırıyordun?',
      ],
      [
        '`count_items(d, condition)`: `condition` kaç eleman için `true` diyor? Bu sayıyı döndürsün.',
        'Şartı sen yazmıyorsun, `condition` içinde hazır geliyor. Her elemanı ona sor.',
      ],
    ],
  });

  YENIDEN('sayma', {
    b: {
      s: 'İki slime ve bir ork yendin. Görev ekranı kaç slime yendiğini yazacak. Ekranda kaç görürsün?',
      o: ['1', '2', '3'],
      n: [
        "İki slime yendin ama kod ikinci slime'da eski sayıyı artırmıyor. O satır ne yapıyor?",
        "3, yendiğin düşmanların hepsi. Kod sadece slime'ın sayısını yazdırıyor.",
      ],
      a: 'İkinci slime gelince de değer 1 yapıldı, eski sayıya hiç bakılmadı. Paralar dersindeki hatanın aynısı. Eski sayıyı alıp üstüne 1 eklemen gerekiyor.',
    },
    k: `Bir şeyden kaç tane olduğunu sözlükle sayabilirsin. Saydığın şey anahtar olur, onu her gördüğünde değeri 1 artar.

Mesela bir bulmaca oyununda hangi renkten kaç taş var?

~~~
var tally = {}
for color in ["red", "blue", "red"]:
    if tally.has(color):
        tally[color] += 1
    else:
        tally[color] = 1
# {"red": 2, "blue": 1}
~~~

İlk [["red"]] geldiğinde sözlükte böyle bir kayıt yok, bu yüzden 1 ile açılır. İkinci [["red"]] geldiğinde kayıt var, sayı 2 olur.

Bu dört satırı [[get]] ile tek satıra indirebilirsin. [[tally.get(color, 0)]] eski sayıyı verir, kayıt yoksa 0 verir. İki durumda da üstüne 1 ekleyip geri yazman yeterli.

### Metni kelimelere ayırmak

[[split(" ", false)]] metni boşluklardan böler ve kelimeleri sırayla verir. Yan yana iki boşluk varsa aralarında boş bir parça oluşur. Sondaki [[false]] bu boş parçaları atar.

### En çok geçeni bulmak

Sayma bitince [[for key in tally:]] ile sözlükteki adları gez. Her adın sayısını [[tally[key]]] verir. Gezerken iki şeyi aklında tutman gerekir: şimdiye kadarki en büyük sayı ve o sayının hangi ada ait olduğu.

### Dene

İki kelime aynı sayıda geçerse hangisi kazanıyor? Kodunu böyle bir sözlükle çalıştır, sonra karşılaştırma işaretini değiştirip yeniden bak.`,
    d: `**Önce say, sonra ara:** "En çok hangisi?" sorusunda iki adım var. Önce hepsini sayar, sonra en büyüğünü bulursun. İkisini ayrı döngülerde yaparsan kod daha kolay okunur.

**Eşitlik:** İki kelime aynı sayıda geçerse [[>]] ilk geleni, [[>=]] son geleni seçer. Hangisini istediğine oyunun kuralına göre karar ver.

**Gruplama:** Sözlükteki değer bir dizi de olabilir. Aşağıdaki kod adları ilk harflerine göre ayırıyor. Yeni bir harf gelince boş bir dizi açılıyor, aynı harf yeniden gelince ad o dizinin sonuna ekleniyor.`,
    c: [
      [
        'Her harf ikişer kez sayılır. `print` iki değeri arada boşluk olmadan yazdığı için ekranda 22 görünür.',
        [
          'Virgül sayıları toplamaz, yan yana yazdırır.',
          '`print` araya kendisi boşluk koymaz. İstersen `" "` ile sen eklersin.',
        ],
      ],
      [
        'Aradaki çift boşluk bir de boş parça oluşturur. Sondaki `false` onu atar, kelime sayarken bunu istersin.',
        [
          '`false` yazan satır boş parçayı atıyor. Az olan sayı o satırdan gelir.',
          'İkinci satırda `false` yok, boş parça da sayılıyor.',
          '`split` aynı kelimeleri birleştirmez. İki "vur" ayrı ayrı sayılır.',
        ],
      ],
      [
        'Eşitlikte `>` ilk bulduğunu tutar, ip de 7 olduğu için bombayı geçemez. `>=` yazsaydın sonuncu kazanırdı.',
        [
          'İpin sayısı da 7 ama `>` için eşit olmak yetmez, daha büyük olmalı.',
          '7, `many` içindeki sayı. Kod `best` içindeki adı yazdırıyor.',
          'İlk turda ok öndeydi ama sonra gelen bomba 7 ile onu geçti.',
        ],
      ],
    ],
    h: [
      [
        'Slime ilk kez görüldüğünde eski sayısı kaç kabul ediliyor?',
        "Henüz görülmemiş bir şeyin sayısı 0'dır. Varsayılan 1 olunca her sayı bir fazla çıkıyordu.",
        '3',
      ],
      [
        'İkinci ork geldiğinde sözlükteki eski sayıya ne oluyor?',
        'Her orkta sayı yeniden 1 yapılıyordu. Eski sayıyı `get` ile alıp üstüne 1 ekleyince 2 olur.',
        '1',
      ],
      [
        'Döngünün ilk turunda `name` ne oluyor? Sözlükte böyle bir anahtar var mı?',
        '`s.size()` ile dönünce `name` 0 ve 1 oluyordu, sözlükte ise 0 diye bir anahtar yok. Sözlüğün kendisini gezersen anahtarlar gelir.',
        'HATA:Sözlükte 0 anahtarı yok. Emin değilsen .get(anahtar, varsayılan) ya da .has(anahtar) kullan.',
      ],
    ],
    g: [
      [
        'Aynı isimle iki oyuncu girmesin. `duplicated(d)`, dizide bir değer birden fazla geçiyorsa `true` döndürsün.',
        'Diziyi gezerken gördüklerini bir yere not et. Sıradaki değer notlarında varsa ne demektir?',
      ],
      [
        'Oyuncular harita oyluyor. Sayma kısmı hazır, `winner(votes)` en çok oy alan haritayı döndürsün. Eşitlikte ilk oy alan kazansın.',
        '`best` ilk oy verilen haritayla başlıyor. Başka bir harita onu ne zaman geçmiş sayılır?',
      ],
      [
        'Av görevinde `target` hangi türden kaç tane keseceğini, `cut` kaç tane kestiğini tutuyor. `remaining(target, cut)` toplam kaç av kaldığını döndürsün. Fazla kestiklerin başka türün eksiğini kapatmasın.',
        'Her türün eksiğini ayrı hesapla. 5 slime gerekirken 8 kestiysen eksik kaç olmalı? Hiç kesmediğin bir tür de olabilir.',
      ],
    ],
  });

  YENIDEN('ates', {
    b: {
      s: 'Listede üç merminin kalan ömrü var. Ömrü 0 olanlar silinecek, geriye sadece 5 kalacak. Kod gerçekten bunu mu yazar?',
      o: ['[0, 5] yazar', '[5] yazar', '[0, 0, 5] yazar'],
      n: [
        'İstenen bu ama ilk silmeden sonra ikinci 0 hangi sıraya geçti? Döngü oraya bir daha bakmıyor.',
        '[[erase]] dizinin kendisini değiştirir. İlk 0 gerçekten siliniyor.',
      ],
      a: "İlk 0 silinince arkadakiler bir sıra öne kaydı. Döngü ise ikinci sıraya geçti ve öne kayan 0'a hiç bakmadı. Oyunda bu, havada asılı kalan bir mermi demek. Sondan başa gidersen hiçbiri atlanmaz.",
    },
    k: `Bu derste bir merminin üç bilgisini tutacaksın: nerede olduğunu, hızını ve kaç saniye ömrü kaldığını. Üçünü bir sözlüğe yazarsın, bütün mermileri de [[bullets]] adlı bir dizide toplarsın.

### İlerletmek

Hız, saniyede kaç piksel gidileceğini söyler. Bir karede gidilecek yol, hızın [[delta]] ile çarpımıdır. Aşağıdaki örnekte tavandan bir taş düşüyor:

~~~
var stone = {
    "position": Vector2(80, 0),
    "velocity": Vector2(0, 90),
}

func _physics_process(delta):
    var step = stone["velocity"] * delta
    stone["position"] += step
~~~

Taş her karede eski yerinin biraz altına gider ve bir saniyede 90 piksel düşer. Mermilerde aynı işi dizideki her mermi için yaparsın. Ömür de her karede geçen süre kadar, yani [[delta]] kadar azalır.

### Ömrü bitenleri silmek

Diziyi baştan sona gezerken silersen arkadaki elemanlar öne kayar ve biri atlanır. Bu yüzden sondan başa gidilir:

~~~
var list = [0, 0, 5]
for i in range(list.size() - 1, -1, -1):
    if list[i] == 0:
        list.remove_at(i)
# [5]
~~~

[[range]] içindeki ilk sayı son elemanın numarası. Ortadaki -1 nerede durulacağını söyler ve kendisi döngüye girmez. Sondaki -1 ise her turda bir geri gidildiğini gösterir.

### Ne kadar sık, en fazla kaç tane?

Tuş basılıyken silah kendisi ateş eder. Ateşi iki ayrı ayar sınırlar:

- **Bekleme:** İki atış arasında en az kaç saniye geçeceği.
- **Üst sınır:** Ekranda aynı anda en fazla kaç mermi olacağı.

Beklemeyi ayrı bir sayaçla tutarsan ateş sıklığı ekrandaki mermi sayısına bağlı kalmaz.

### Sahnenin yaptığı iş

Mermileri sahne çiziyor. Bir mermi hedefe çarpınca sahne onun [["lifetime"]] değerini 0 yapar, silmek ise senin kodunun işi. Godot'da her mermi genelde ayrı bir sahne olur, onu ileride göreceksin. Buradaki mantık orada da geçerli.

### Dene

Kodun bitince [[SHOOT_COOLDOWN]] değerini 0.1 yap ve tuşu basılı tut. 5 mermi sınırı ne zaman devreye giriyor?`,
    d: `**Duvardan geçen mermi:** Hızlı bir mermi bir karede 40 piksel giderse 16 piksellik duvarın üstünden atlayabilir. Sadece vardığı yere bakarsan çarpmayı kaçırırsın, geçtiği yola da bakman gerekir. Godot'da bunu [[RayCast2D]] ya da [[intersect_ray]] ile yaparsın. Aşağıdaki kodda mermi 0'dan 160'a gidiyor, duvar ise 100'de. İlk karşılaştırma çarpmayı kaçırıyor, eski ve yeni yerin arasına bakan ikincisi yakalıyor.

**Mermileri yeniden kullanmak:** Saniyede yüzlerce mermi oluşturup siliyorsan bitenleri saklayıp yeniden kullanabilirsin. Buna object pool denir. Birkaç düzine mermi için gerek yok.

**Merminin sahibi:** Merminin kimden çıktığını da bilmen gerekir, yoksa düşman kendi mermisiyle ölür. Godot'da bunu collision layer ile ayırırsın.`,
    c: [
      [
        'Sondan başa silerken kayan elemanlar, zaten baktığın elemanlardır. Bu yüzden hiçbiri atlanmaz, iki çift sayı da silinir.',
        [
          '4 ilk bakılan eleman, çünkü döngü sondan başlıyor. Çift olduğu için o da silinir.',
          'Şart, silinecekleri seçiyor. Çift sayılar kalmaz, gider.',
        ],
      ],
      [
        'Tuş altı kare basılı ama silah üç karede bir atıyor: 0. ve 3. karede. Otomatik silahın hızını `wait` belirler.',
        [
          "Her atıştan sonra `wait` 3 oluyor. 0'a inene kadar silah susuyor.",
          "Üçüncü atış 6. karede olurdu ama döngü 5'te bitiyor.",
          '3. karede `wait` yeniden 0 oluyor ve silah bir kez daha atıyor.',
        ],
      ],
      [
        '`i` sırayla -1, 0 ve 1 olur. Pompalı tüfeğin saçması böyle dağılır: biri düz, ikisi yanlara gider.',
        ["`range(-1, 2)` 0'dan değil, -1'den başlıyor.", '`range` ikinci sayıya gelmeden durur, bu yüzden 2 yok.'],
      ],
    ],
    h: [
      [
        'Mermi iki kez 250 piksel gitti. İkinci karede eski yerine ne oluyor?',
        '`=` merminin yerini her karede 250 yapıyordu. `+=` gidilen yolu eski yerin üstüne ekler.',
        '250',
      ],
      [
        'İlk mermi silinince ikinci mermi kaçıncı sıraya geçiyor? Döngü oraya yeniden bakıyor mu?',
        'Baştan silince ikinci mermi öne kayıp atlanıyordu. Dizi kısaldığı için döngü sonunda olmayan bir sıraya bakıp hata veriyordu. Sondan başa gidince ikisi de olmaz.',
        "HATA:İndeks dışında: 2 (boyut 2). Son eleman 1 numarada, saymaya 0'dan başlanır.",
      ],
      [
        'Birinci mermi oynadı, ikincisi de onunla gitti. Listede gerçekten iki ayrı sözlük var mı?',
        'Listeye iki kez aynı sözlük konmuştu, biri oynayınca öbürü de oynuyordu. `duplicate()` her mermiye kendi kopyasını verir.',
        '50',
      ],
    ],
    g: [
      [
        'Biten mermiler havada asılı kalmasın. `clean(bullets)`, `"lifetime"` değeri 0 ya da altında olan mermileri atsın ve kalanları döndürsün.',
        'Atılacakları değil, kalacakları tarif et. Kalan merminin ömrü nasıl bir sayıdır?',
      ],
      [
        'Ekranda en fazla 5 mermi olsun. `shoot(d, x, direction)`, yer varsa listeye `{"x": x, "direction": direction}` eklesin. Her durumda listeyi döndürsün.',
        'Listede 5 mermi varken altıncı eklenmemeli. Eklemeden önce listenin boyutuna bak.',
      ],
      [
        '`target_hit(bullet, targets)`, mermiye 12 pikselden yakın ilk hedefin dizideki numarasını döndürsün. Mermi kimseye değmediyse -1 versin.',
        'Mermi de hedefler de birer konum. İki konumun arasını `distance_to` ölçer. Hedefin kendisi yerine numarası istendiğini unutma.',
      ],
    ],
  });

  YENIDEN('sinif', {
    b: {
      s: 'Yarasanın bir tarifi var. Bu tariften iki yarasa çıkardın ve birine 30 vurdun. Öbürünün canı kaç?',
      o: ['100', '70', '30'],
      n: ['70, vurduğun yarasanın canı. Ekrana öbürününki yazılıyor.', '30 vuruşun gücü, kimsenin canı değil.'],
      a: '[[class]] tariftir, [[new()]] bu tariften yeni bir yarasa yapar. Her yarasanın kendi canı var, birine vurunca öbürü etkilenmez.',
    },
    k: `Sınıf ([[class]]), bir şeyin tarifidir. İçinde o şeyin değişkenleri ve fonksiyonları durur. Bu tariften yaptığın her örneğe nesne (object) denir.

Oyunda on yarasa varsa on kez can ve ad değişkeni açman gerekmez. Bir sınıf yazar, ondan on nesne çıkarırsın:

~~~
class Enemy:
    var name: String
    var health = 100

    func _init(a: String):
        name = a

    func hit(h: int):
        health -= h

func _ready():
    var d = Enemy.new("Bat")
    d.hit(30)
    print(d.health)   # 70
~~~

### Satır satır

- [[class Enemy:]] tarifi açar. Altındaki girintili satırlar bu sınıfa aittir.
- [[Enemy.new("Bat")]] yeni bir düşman yapar. O sırada [[_init]] kendiliğinden çalışır ve parantezdeki adı alıp [[name]] içine koyar.
- [[d.hit(30)]] sadece [[d]] adlı düşmanın canını azaltır.
- [[d.health]] o düşmanın canını okur.

[[hit]] gibi sınıfın içinde duran fonksiyonlara metot denir. Kodu böyle sınıflar ve nesnelerle kurmanın adı da nesne yönelimli programlamadır, kısaca OOP. İnternette bu adla ararsan aynı konuyu bulursun.

Her nesnenin değişkenleri kendine aittir. İkinci bir yarasa yaparsan onun canı hâlâ 100 olur.

### Sık yapılan hata

[[_init]] içinde [[var name = a]] yazarsan yeni ve geçici bir değişken açmış olursun. Fonksiyon bitince o kaybolur, nesnenin adı da boş kalır. Nesnenin kendi değişkenini değiştirmek için başına [[var]] koyma.

### Çantanı dene

Oyuncu ve satıcı için iki ayrı çanta oluştur, sadece oyuncununkine bir iksir koy. Sonra satıcının çantasındaki toplam ağırlığa bak. O da değiştiyse iki çanta aynı veriyi kullanıyor demektir.`,
    d: `**Kuralı sınıf korusun:** Çantanın bir ağırlık sınırı varsa bunu kendi fonksiyonları denetler. Dışarıdan biri eşya listesine doğrudan bir şey yazarsa bu kontrol atlanmış olur. İçeride kalacak değişkenin adı bu yüzden alt çizgiyle başlatılır, mesela [[_items]]. Godot bunu engellemez, alt çizgi "dışarıdan dokunma" anlamına gelen bir işarettir.

**Canı fonksiyonla değiştir:** [[d.health -= 10]] yerine [[d.hit(10)]] yaz. Yarın zırh eklersen sadece [[hit]] fonksiyonunu değiştirmen yeter.

**İki ad, tek nesne:** [[var b = a]] yeni bir düşman yapmaz, iki ad da aynı düşmanı gösterir. Aşağıdaki düşmanın 10 canı var. [[a]] üzerinden 6, [[b]] üzerinden 4 vurunca can 0'a iner. [[hit]] düşmanın ölüp ölmediğini de döndürdüğü için ekrana true yazılır.`,
    c: [
      [
        'Her nesnenin kendi değişkenleri var. `increase()` iki kez `a` için çağrıldı, `b` yerinde kaldı.',
        [
          '`b` ayrı bir `Box.new()` ile yapıldı, `a` ile sayacı ortak değil.',
          'İki çağrı iki kutuya dağılmıyor, ikisi de `a` için yapılmış.',
        ],
      ],
      [
        "Döngü değişkeni sayılarda kopya olur. Nesnelerde ise `s` slime'ın kendisini gösterir, bu yüzden canı gerçekten azalır.",
        [
          "Dizi dersindeki sayılarda böyle olurdu. Burada `s` bir kopya değil, slime'ın kendisi.",
          "İki vuruş aynı slime'a gitmiyor. Döngü her turda sıradakine geçiyor.",
          "Döngü ikinci slime'a da uğruyor, onun canı da 2 azalıyor.",
        ],
      ],
      [
        'İki kez çevrilen kapı yine kapalıdır. Üçüncü `toggle()` onu açar ve yeni halini döndürür.',
        [
          'Kapı kapalı başlıyor: bir kez çevirince açık, iki kez çevirince kapalı.',
          '`print` içindeki `toggle()` de çalışıyor ve kapıyı bir kez daha çeviriyor.',
          'İkinci `toggle()` kapıyı geri kapattı. İlk yazılan bu hali.',
        ],
      ],
    ],
    h: [
      [
        '50 değeri `_init` içine geliyor. Orada hangi `health` değişiyor?',
        'Başına `var` konunca fonksiyonun içinde yeni bir `health` açılıyordu. Nesnenin canı ise 10 olarak kalıyordu.',
        '10',
      ],
      [
        'Sandığın tarifi hazır. Bu tariften bir sandık yapıldı mı?',
        '`Chest` sadece tarifin adı. Ortada gerçek bir sandık olması için `Chest.new()` yazılır.',
        'HATA:Chest içinde "gold" yok',
      ],
      [
        'İki düşman bekliyorsun. Kodda kaç kez `Enemy.new()` yazıyor?',
        '`b = a` ikinci bir düşman yapmaz, aynı düşmana ikinci bir ad verir. Birine vurunca bu yüzden ikisi birden ölüyordu.',
        '0',
      ],
    ],
    g: [
      [
        'Oyunda bir sürü sayaç lazım. `Counter` sınıfına iki fonksiyon ekle: `increase()` `n` değerini 1 artırsın, `reset()` 0 yapsın.',
        'Fonksiyonlar sınıfın içinde, `var n` ile aynı girintide durmalı. İkisi de aynı `n` değişkenini değiştirir.',
      ],
      [
        "`Heart` sınıfını tamamla. `hit(n)` canı `n` azaltsın ama 0'ın altına indirmesin. `died()` can 0 ise `true` döndürsün.",
        '3 canı olan birine 5 vurursan canı kaç olmalı? Azaltırken bu durumu da düşün.',
      ],
      [
        '`Weapon` sınıfında şarjör `capacity` kadar dolu başlıyor. `fire()` mermi varsa bir tane harcayıp `true`, yoksa `false` döndürsün. `fill()` şarjörü yeniden doldursun.',
        '`bullet` kalan mermiyi, `capacity` şarjörün kaç mermi aldığını tutuyor. Önce mermi olmayan durumu ele al.',
      ],
    ],
  });

  YENIDEN('durum', {
    b: {
      s: 'Bir oyuncu ekran görüntüsü yolladı. Karakter aynı anda hem zıplıyor, hem dash yapıyor, hem de sersemlemiş! Kod buna nasıl izin verdi?',
      o: [
        'Üçü birbirinden habersiz, hepsi true olabiliyor',
        'true olan değişken bir daha false olamıyor',
        'Oyun aynı anda üç tuşa basılınca karışıyor',
      ],
      n: [
        '[[var]] ile açılan bir değişken istediğin kadar değişebilir. Sorun, üçünün aynı anda true olabilmesi.',
        'Tuşlar tek başına bunu yapamaz, sersemlemenin zaten tuşu yok. Üç değişkenin nasıl tutulduğuna bak.',
      ],
      a: 'Üç ayrı değişken var ve hiçbiri öbürüne bakmıyor, bu yüzden üçü birden true olabilir. Bunun yerine tek bir değişken tut: karakter şu an ne yapıyor? Tek değişken iki şeyi birden tutamaz. Buna state machine denir.',
    },
    k: `State machine, karakterin şu an ne yaptığını tek bir değişkende tutar. Karakter her an sadece bir durumda (state) olur.

Bir muhafız düşün. Ya devriye geziyor, ya kovalıyor, ya da saldırıyor. Her durumda çalışacak kod farklı:

~~~
enum State { PATROL, CHASE, ATTACK }
var state := State.PATROL

func update(delta):
    match state:
        State.PATROL: patrol(delta)
        State.CHASE: chase(delta)
~~~

### enum ve match

[[enum]] durumlara ad verir. Arkada her ad bir sayıdır ve saymaya 0'dan başlanır: [[PATROL]] 0, [[CHASE]] 1, [[ATTACK]] 2. Bu yüzden [[print(state)]] ekrana 0 yazar. Adını görmek için [[State.keys()[state]]] kullan.

[[match]] o anki duruma bakar ve sadece onun altındaki kodu çalıştırır. Durum o sırada değişse bile yeni durumun kodu ancak sonraki karede çalışır.

### Durumu tek yerden değiştirmek

Bir duruma girerken ve çıkarken yapılacak işler vardır. Animasyonu başlatmak ya da sayacı sıfırlamak gibi. Bunları tek bir fonksiyonda toplayabilirsin:

~~~
func change_state(new_state: State) -> void:
    if new_state == state:
        return
    _exit(state)
    state = new_state
    _enter(new_state)
~~~

Fonksiyon önce zaten o durumda olup olmadığına bakar. Değilse eski durumdan çıkış işlerini yapar, durumu değiştirir ve yeni durumun giriş işlerini yapar. [[_exit]] ve [[_enter]] senin yazacağın fonksiyonlardır.

### Sık yapılan hata

Başka bir yerde doğrudan [[state = State.CHASE]] yazarsan giriş ve çıkış işleri o sefer yapılmaz. Sayaç eski süreden devam eder ve saldırı beklenenden erken biter.

### Koda başlamadan

Her durum için iki soruyu yanıtla: buradan hangi durumlara geçilebilir ve hangi şartla? Bu dersteki muhafızın bütün geçişleri görevde yazıyor. Ölüm durumundan ise hiçbir yere geçilmiyor.`,
    c: [
      [
        "`enum` değerleri 0'dan başlayan sayılardır, `B` ikinci sırada olduğu için 1. Adını `D.keys()` verir.",
        ['`print(d)` adı değil, arkadaki sayıyı yazar.', "Sayma 0'dan başladığı için 1 numarada `A` değil, `B` var."],
      ],
      [
        'İkinci çağrıda karakter havada, fonksiyon hemen çıkıyor. `AIRBORNE` listede ikinci sırada olduğu için sonda 1 yazar.',
        [
          'İlk zıplama durumu `AIRBORNE` yaptı. İkinci çağrı ilk şartta geri dönüyor.',
          'Zıplama doğru ama `print(d)` durumun adını değil, sayısını yazar.',
          '0 yerde olmak demek. Karakter zıplayınca durumu değişti.',
        ],
      ],
      [
        '`match` tek bir dalı çalıştırıp çıkar. Durum içeride değişse de yeni dal ancak bir sonraki karede çalışır.',
        [
          '`match` durum değişti diye baştan bakmaz. Saldırı dalı bu çağrıda çalışmıyor.',
          'İlk dalın son satırı durumu `ATTACK` yapıyor, onun sayısı 1.',
          'Durum başta `SLEEP`. `match` önce onun dalına giriyor.',
        ],
      ],
    ],
    h: [
      [
        '`RUN` durumuna geçmek isteniyor ama giriş sayısı 0 kalıyor. Fonksiyon hangi durumda erken çıkıyor?',
        'Şart ters yazılmıştı. Zaten o durumdaysan çıkman, farklı bir durum istendiyse geçiş yapman gerekir.',
        '0',
      ],
      [
        'Düşman ölmesi gerekirken sersemliyor. Fonksiyon istenen duruma mı bakıyor, şimdiki duruma mı?',
        'Kural "ölen başka duruma geçemez" olmalı, yani şimdiki duruma bakılır. Eski haliyle ölmek yasaktı ve düşman ölümsüzdü.',
        'STUNNED',
      ],
      [
        '`d` içinde bir yazı mı var, bir sayı mı?',
        '`enum` arkada sayıdır, `d` burada 1. Bir yazıyla karşılaştırılamaz, durumu `D.RUN` diye yazman gerekir.',
        'HATA:int ile String karşılaştırılamaz; ikisi aynı tipte olmalı. int(...) ya da str(...) ile çevir.',
      ],
    ],
    g: [
      [
        'Trafik ışığını çalıştır. `move_forward()` her çağrıda ışığı sıradakine geçirsin: kırmızı → yeşil → sarı → kırmızı.',
        'Işığın şu anki rengine bak ve ona göre sıradakini seç. Tek çağrıda sadece bir geçiş olmalı.',
      ],
      [
        'Kapı 1 saniyede açılıyor. `update(delta)`: durum `OPENING` ise `counter` artsın, 1.0 olunca ya da geçince durum `OPEN` olsun. Diğer durumlarda hiçbir şey yapmasın.',
        'Kapalı kapının sayacı da artmamalı. Önce hangi durumda olduğuna bak.',
      ],
      [
        'Karakter sersemken (`STUNNED`) ve ölüyken (`DEAD`) tuşlar çalışmasın. `input_enabled(d)` diğer durumlarda `true` döndürsün.',
        'Tuşların kapalı olduğu iki durum var. `true` için ikisinde de olmaman gerekiyor.',
      ],
    ],
  });

  YENIDEN('dusman', {
    b: {
      s: 'Düşman evinin 96 px sağıyla 96 px solu arasında geziyordu. Seni kovalarken uzağa gitti ve seni kaybetti. Şimdi olduğu yerde sağa sola titriyor. Neden?',
      o: [
        'Hâlâ sınırın dışında, her karede dönüyor',
        'Seni bir görüyor, bir gözden kaçırıyor',
        '96 px gezmek için çok dar bir alan',
      ],
      n: [
        'Bu da titreme yapabilir ama düşman seni çoktan kaybetti. Üstelik bu kod oyuncuya hiç bakmıyor.',
        'Aynı alanda az önce rahatça geziyordu. Değişen şey, şimdi o alanın dışında olması.',
      ],
      a: 'Dönünce eve doğru bir adım atıyor ama hâlâ sınırın dışında olduğu için sonraki karede yine dönüyor. Yönü ters çevirmek yerine hangi tarafta olduğuna bak. Sağdan çıktıysa sola, soldan çıktıysa sağa gitsin.',
    },
    k: `Bu derste düşmanı bir state machine ile yöneteceksin. Düşman her an tek bir durumda olur ve ne yapacağını o durumun kodu belirler.

Düşmanın dört durumu var:

- **PATROL:** Başladığı yerin 96 px sağı ile 96 px solu arasında gezer.
- **CHASE:** Seni görünce sana koşar. Görmesi için 160 px'ten yakın ve aynı katta olman gerekir. 220 px'ten uzağa kaçarsan ya da başka kata geçersen bırakır.
- **ATTACK:** Çok yaklaşınca durur ve saldırır.
- **RETURN:** Seni kaybedince başladığı yere yürür, sonra yine gezer.

### Bir durumun kodu

Aşağıdaki örnekte başka bir düşman var: uyuyan bir yarasa. Oyuncu yaklaşınca uyanıp yukarı uçuyor.

~~~
match d["state"]:
    State.SLEEP:
        if player_near:
            d["state"] = State.FLY
    State.FLY:
        d["velocity"] = Vector2(0, -40)
~~~

Yarasa uyurken sadece oyuncunun yakın olup olmadığına bakıyor. Yakınsa durumu değişiyor, uçma kodu da sonraki karede çalışmaya başlıyor. [[match]] her karede tek bir dalı çalıştırdığı için iki durum birbirinin hızını bozmuyor.

### Düşmanın bilgileri

Sahne her düşman için [[d]] adında bir sözlük tutuyor. İçinde [["position"]], [["velocity"]], [["state"]], [["start"]], [["time"]] ve [["direction"]] var. [["start"]] düşmanın başladığı yerdir.

Sahne her karede [[update_enemy(d, player, delta)]] fonksiyonunu çağırır. Sen hızı ve durumu değiştirirsin, düşmanı sahne yürütür. Durumunun adını başının üstünde görürsün.

### Hangi tarafta?

Hedefin yerinden düşmanın yerini çıkarırsan farkın işareti yönü verir. Artıysa hedef sağda, eksiyse soldadır. Bu işareti [[sign()]] ile alırsın. Uzaklığa bakarken ise işareti [[abs()]] ile atman gerekir, yoksa soldaki oyuncu ne kadar uzakta olursa olsun yakın sayılır.

### Sık yapılan hata

Saldırıya her girişte [["time"]] değerini sıfırla. Eski süre kalırsa ikinci saldırı hemen biter.

Godot'da her düşman genelde kendi sahnesi ve kendi koduyla gelir, onu ileride göreceksin. Durumlar orada da böyle çalışır.`,
    d: `**Saldırıdan önce işaret:** Oyuncu düşmanın ne yapacağını anlayabilsin istiyorsan saldırıdan önce bir hazırlık durumu koy. Mesela gözleri parlasın ya da biraz geri çekilsin.

**Düşman neden titrer?** Görüş 100 ise ve oyuncu tam sınırda duruyorsa düşman bir kovalar, bir bırakır. Kovalamaya 100'den yakında başlasın, 140'a gelince bıraksın. Buna histerezis (hysteresis) denir. Aşağıdaki kodda oyuncu üç kez 120 uzaklıkta. Düşman ilkinde ve sonuncusunda kovalamıyor, ortadakinde ise zaten kovaladığı için devam ediyor.

**Durumu tek yerden değiştir:** Bütün geçişler [[change_state(new_state)]] gibi tek bir fonksiyondan geçerse içine bir [[print]] koyup düşmanın ne yaptığını adım adım görebilirsin.`,
    c: [
      [
        'Bu kod bir çağrıda en fazla bir geçiş yapar. `CHASE` ikinci sırada olduğu için sayısı 1.',
        [
          '`elif` ilk şart tuttuğunda atlanır. Saldırıya geçmek için bir kare daha gerekir.',
          "20, 100'den küçük olduğu için düşman devriyeden çıkıyor.",
        ],
      ],
      [
        "İlk karede 100'e varır ve yönü döner. Sonra 90 ve 80 olur. Uçurumun kenarından dönen devriye de böyle yürür.",
        [
          "100'e gelince yön -1 oluyor, düşman sağa devam etmiyor.",
          '100 dönüş noktası. Oraya varınca durmuyor, geri yürüyor.',
          '90 ikinci karedeki yeri. Döngü üç kez çalışıyor.',
        ],
      ],
      [
        '`sign` sadece işareti verir. Oyuncu soldaysa -1, düşman tam onun üstündeyse 0 olur ve düşman yerinde durur.',
        [
          '-20 aradaki fark. `sign` ondan sadece eksi olduğunu alır.',
          "30, 50'den küçük. Hedef solda kaldığı için işaret eksi.",
          'İki yer aynı olunca fark 0. `sign(0)` da 0 verir.',
        ],
      ],
    ],
    h: [
      [
        "Oyuncu 300'de, düşman 100'de. Düşman hangi tarafa gitmeli, fark hangi sırayla alınmış?",
        'Yön bulurken hedeften kendi yerin çıkarılır. 300 - 100 artı olduğu için düşman sağa gider.',
        '-1',
      ],
      [
        'İlk oyuncu 300 piksel aşağıdaki katta ama düşman onu görüyor. Kaç şartın tutması yetiyor?',
        '`or` ile yatayda yakın olmak yetiyordu ve düşman alt kattakini görüyordu. `and` hem yakın hem aynı katta olmayı ister.',
        'true\ntrue',
      ],
      [
        'İlk satırda oyuncu 800 piksel solda. Çıkarma işleminin sonucu kaç oluyor?',
        "Oyuncu soldaysa fark eksi çıkar, -800 de 160'tan küçüktür. `abs` işareti atar ve geriye uzaklık kalır.",
        'true\ntrue',
      ],
    ],
    g: [
      [
        'Düşman bir sonraki durumunu seçsin. `next_state(state, distance)`: `"patrol"` iken mesafe 160\'tan küçükse `"chase"`. `"chase"` iken 28\'den küçükse `"attack"`, 160 ve üstüyse `"patrol"`. Hiçbiri tutmuyorsa aynı durum kalsın.',
        'Aynı mesafe iki durumda farklı sonuç verebilir. Önce hangi durumda olduğuna, sonra mesafeye bak.',
      ],
      [
        'Düşman arkasını görmesin. `direction` baktığı taraf, 1 sağ ve -1 sol. `is_in_front(direction, my_x, player_x)`, oyuncu o taraftaysa `true` döndürsün.',
        'Şu anki kod hep sağa bakan bir düşman için doğru. Sola bakarken aradaki farkın işareti ne olmalı?',
      ],
      [
        'Adil düşman vurmadan önce haber verir. `phase(duration)` saldırının başından beri geçen süreye baksın: 0.4\'ten önce `"hazirlik"`, 0.6\'dan önce `"strike"`, 1.0\'dan önce `"dinlen"`, sonrasında `"finished"`.',
        'En küçük sınırdan başlayıp sırayla ilerle. Tam 0.4 olunca hazırlık bitmiş olmalı.',
      ],
    ],
  });

  YENIDEN('uyari', {
    b: {
      s: 'Kurt atılmadan önce 0,2 saniye duruyor. Bir oyuncu gördüğü şeye yaklaşık 0,25 saniyede tepki veriyor. Oyuncular bu kurt için ne der?',
      o: ['Haksızlık, kaçacak zaman yok', 'Zor ama adil, önceden uyarıyor', 'Çok kolay, hep kaçıyorum'],
      n: [
        'Uyarı var ama 0,2 saniye, 0,25 saniyelik tepkiden kısa. Oyuncu daha kıpırdamadan bitiyor.',
        'Kaçmak için önce tepki vermesi gerek. Kurt o sırada çoktan atılmış oluyor.',
      ],
      a: 'Uyarı var ama oyuncu parmağını oynatamadan bitiyor. Ona göre kurt habersiz atılmış oluyor. Bu derste uyarının süresini oyuncunun tepkisine göre seçeceksin.',
    },
    k: `Uyarı (telegraph), düşmanın saldıracağını önceden belli etmesidir. Oyuncu uyarıyı görür ve kaçmaya çalışır.

Bu dersteki düşman seni görür görmez üstüne atılıyor. Araya bir uyarı durumu ekleyeceksin. Düşman bu durumda atılmadan bekleyecek ve üstünde bir ünlem çıkacak.

### Uyarıyı açıp kapatmak

Düşman sözlüğünde bunun için yeni bir anahtar var. [[d["warning"]]] değerini [[true]] yaparsan ünlem çıkar, [[false]] yaparsan kaybolur. Kapatmayı unutursan ünlem atılırken de dinlenirken de görünür ve oyuncuya bir şey anlatmaz.

### Bir durumda ne kadar kalındı?

[[d["time"]]] her karede artar. Bir duruma girerken onu sıfırlarsan o durumda geçen süreyi ölçmüş olursun. Düşmanın dinlenme durumu böyle çalışıyor:

~~~
State.REST:
    if d["time"] >= 0.8:
        d["state"] = State.WAIT
~~~

Atılma bitince süre sıfırlanıyor, 0,8 saniye dolunca da düşman yeniden beklemeye geçiyor.

### Uyarı ne kadar sürmeli?

Oyuncunun önce uyarıyı fark etmesi, sonra güvenli bir yere ulaşması gerekir. Atılan düşmanın yaklaşması da biraz zaman aldığı için oyuncunun elindeki süre uyarıdan biraz uzundur. Uyarı çok kısaysa kaçmaya yetişemez, çok uzunsa düşman donmuş gibi görünür.

### Dene

"Uyarısız" ve "Uyarılı" düğmeleriyle aynı düşmanı iki şekilde oyna. Hasarı, hızı ve menzili aynı, senin de tek canın var. Vurulduğunda neyin geldiğini görmüş müydün?`,
    c: [
      [
        'İlkinde toplam 0,45 saniye oluyor ve 0,5 saniyelik tepkiye yetmiyor. İkincisinde 0,65 saniye var, o yetiyor.',
        [
          "0,2'ye 0,25 eklesen de 0,45 ediyor, yarım saniyeden az.",
          'Sadece uyarıya bakarsan 0,4 az gelir. Kod üstüne 0,25 daha ekliyor.',
        ],
      ],
    ],
    h: [
      [
        '`warn` altı kez çağrılıyor. Her çağrıdan sonra `time` kaç oluyor?',
        'Süre birikmeli. `=` ile her seferinde yeniden 0,1 oluyordu, `+=` ile geçen süreler toplanır.',
        'false',
      ],
    ],
    g: [
      [
        'Düşman önce uyarsın, sonra atılsın. `enemy_action(time, warn)`: `time`, `warn` süresinden küçükse `"warn"`, değilse `"lunge"` döndürsün.',
        'Süre tam `warn` kadar olduğunda uyarı bitmiştir. Karşılaştırman o an ne diyor?',
      ],
    ],
    s: {
      s: 'Boss vurmadan önce gözü 0,3 saniye parlıyor. Oyuncunun bunu fark etmesi 0,25, kaçması 0,2 saniye sürüyor. Testçiler "görüyorum ama yetişemiyorum" diyor. Ne yaparsın?',
      o: [
        'Uyarıyı 0,5 saniye yaparım',
        'Gözü daha parlak yaparım',
        'Vuruşun hasarını yarıya indiririm',
        "Vuruştan sonra boss'u 2 saniye bekletirim",
      ],
      n: [
        'Zaten görüyorlar. Yetmeyen şey süre.',
        'Daha az acır ama yine kaçamazlar.',
        'Bu, karşılık vermeye yarar. Vuruştan kaçmak için gereken süre yine yok.',
      ],
      a: 'Fark etmek ve kaçmak toplam 0,45 saniye tutuyor. 0,3 saniyelik uyarı buna yetmez, 0,5 saniye az da olsa pay bırakır.',
    },
    kav: {
      ne: 'Saldırıdan önce ne geleceğini belli etmek. Böylece vurulan oyuncu neyi kaçırdığını bilir.',
      ara: "Bir oyunda boss'a yenildiğinde kendine sor: saldırıdan önce ne gördüm? Bir işaret varsa kaçmaya yetecek kadar uzun muydu?",
    },
  });

  YENIDEN('aynidusman', {
    b: {
      s: "Slime'ın koduna dokunmadan, sadece odaya blok koyarak onu iki kat zorlaştırabilir misin?",
      o: ['Evet, tavanı alçaltmak yeter', 'Hayır, hızını artırmak gerekir', 'Hayır, ikinci bir slime gerekir'],
      n: [
        "Hız da zorlaştırır ama tek yol o değil. Oyuncu bu slime'dan nasıl kaçıyor?",
        'Tek slime da yeter. Önce oyuncunun onu geçmek için neye ihtiyacı olduğunu düşün.',
      ],
      a: "Oyuncu slime'dan zıplayarak kaçıyor. Tavanı alçaltırsan yeterince yükseğe zıplayamaz ve aynı slime'ı geçmek zorlaşır.",
    },
    k: `Bir düşmanın ne kadar zor olduğu, durduğu yere de bağlıdır. Dar bir geçitteki düşman oyuncuya az seçenek bırakır, aynı düşman açık alanda daha kolay geçilebilir.

Bu derste slime'ın kodu hiç değişmeyecek, sadece odayı değiştireceksin. Slime, Enemy AI dersindeki kodla çalışıyor.

### Botlar

Sen odayı kurarken 24 bot da oynuyor. Hepsi sağa koşuyor ve önüne duvar, boşluk ya da slime gelince zıplıyor. Bazısı erken, bazısı geç zıplıyor. Tuşa basma süreleri de farklı, kimi kısa basıyor, kimi uzun.

Geçen bot sayısı, odanın zamanlama hatalarını ne kadar affettiğini gösterir. Botlar gerçek oyuncu gibi düşünmez, bu yüzden odanın eğlenceli olup olmadığını bu sayıdan anlayamazsın. Onu kendin oynayarak görürsün.

### Neye bakmalı?

Odada tek bir parçayı değiştir, sonra sayıya yeniden bak. İki şeyi birden değiştirirsen farkın hangisinden geldiğini bilemezsin.

Kendin oynarken de şu sorulara cevap ara:

- Slime'ı ne kadar önceden görüyorsun?
- Zıplayacak kadar yer var mı?
- Nereye ineceğini seçebiliyor musun?`,
    c: [
      [
        'Kod, tavanla zemin arasındaki boş kareleri sayıyor. Tavan bir kare inince zıplayacak yer de bir kare azalır.',
        [
          'Satır numaralarını çıkarmak yetmez. Sondaki `- 1`, tavanın kendi karesini de düşüyor.',
          '12 ve 13, iki sayının toplamı. Aradaki boşluk için birinden öbürü çıkarılır.',
        ],
      ],
    ],
    h: [
      [
        "24 bottan 12'si geçmiş, yarısı eder. Bölme hangi sırayla yapılmış?",
        "Yüzde bulmak için geçenler toplama bölünür. Ters bölünce 24 bottan 12'si geçtiği halde yüzde 200 çıkıyordu.",
        '200',
      ],
    ],
    g: [
      [
        '`difficulty(passed, total)` odanın zorluğunu söylesin. Geçenler toplamın yarısından azsa `"hard"`, değilse `"easy"` döndürsün.',
        'Tam yarısı geçtiyse oda kolay sayılıyor. Toplam tek sayıysa yarısını alırken küsuratı kaybetmemeye dikkat et.',
      ],
    ],
    s: {
      s: 'Düşmanın önünde kalkan var, sadece arkasından vurulabiliyor. Yavaş dönüyor. Koduna dokunmadan onu en çok hangi yer zorlaştırır?',
      o: [
        'Sırtını duvara verdiği dar bir çıkmaz',
        'Geniş ve boş bir salon',
        'İki katlı bir oda',
        'Tavanı yüksek, uzun bir koridor',
      ],
      n: [
        'Etrafında dönersin. Yavaş döndüğü için arkasına geçmek kolay olur.',
        'Üst kattan arkasına atlarsın.',
        'Tavan yüksek olduğu için üstünden atlayıp arkasına geçersin.',
      ],
      a: 'Onu yenmenin tek yolu arkasına geçmek. Arkasında yer yoksa oyuncunun önce onu oradan çıkarması gerekir. Düşman aynı kalsa da dövüş zorlaşır.',
    },
    kav: {
      ne: 'Bir düşmanın zorluğu, koduyla durduğu yerin birleşiminden çıkar.',
      ara: 'Bir oyunda seni zorlayan bir düşmanı açık alana çek. Hâlâ zor mu, yoksa zor olan durduğu yer miydi?',
    },
  });

  YENIDEN('yumusat', {
    b: {
      s: 'Menü ekrana kayarak giriyor. Aynı oyunu arkadaşın da açtı ama onda menü çok daha çabuk geldi. Onun ekranı saniyede 144 kare çiziyor, seninki 60. Kod aynı olduğuna göre fark nereden geliyor?',
      o: [
        'Bu satır onda saniyede daha çok çalışıyor',
        'Onun ekranında menünün yolu daha kısa',
        '0.1 hızlı bilgisayarda daha büyük oluyor',
      ],
      n: [
        'Yol ikinizde de aynı. Değişen, o yolun bir saniyede kaç adımda gidildiği.',
        '0.1 her yerde 0.1. Ama biri onu saniyede 60 kez, öbürü 144 kez uyguluyor.',
      ],
      a: "[[lerp(a, b, ratio)]] a'dan b'ye doğru verdiğin oran kadar gider. Sende saniyede 60 kez çalışıyor, onda 144 kez. Oranı geçen süreye göre hesaplarsan ikisinde de aynı anda gelir. Formülü aşağıda, ezberlemen gerekmez.",
    },
    k: `[[lerp(a, b, t)]], [[a]] ile [[b]] arasında bir değer verir. [[t]] 0 ise sonuç [[a]], 1 ise [[b]], 0.5 ise tam ortası olur.

Bir menüyü kaydırırken ya da bir rengi yavaşça değiştirirken bunu kullanırsın. Renklerin de kendi [[lerp]] fonksiyonu var:

~~~
print(lerp(0.0, 100.0, 0.1))    # 10.0

var gray = Color.WHITE.lerp(Color.BLACK, 0.5)
~~~

İkinci satır beyazla siyahın tam ortasını, yani griyi verir.

### Bir şeyi takip etmek

Kamera oyuncunun arkasından yumuşakça gelsin istiyorsun. İlk akla gelen satır şu:

~~~
# her karede
position = lerp(position, target, 0.1)
~~~

Her karede kalan yolun onda biri gidilir. 0'dan 100'e giderken ilk adım 10 olur, sonraki adım kalan 90'ın onda biri, yani 9. Bu yüzden hareket hedefe yaklaştıkça yavaşlar.

Sorun, satırın her karede çalışması. Saniyede 144 kare çizen ekranda 60 çizene göre daha çok adım atılır ve takip daha hızlı görünür. Oranı geçen süreden hesaplarsan bu fark kalkar:

~~~
var ratio = 1.0 - exp(-speed * delta)
position = lerp(position, target, ratio)
~~~

Böylece bir büyük adımla iki yarım adım aynı yere varır. [[speed]] büyüdükçe takip hızlanır. Kamera için 5 ile 10 arasını deneyebilirsin.

### Belli bir sürede biten hareket

Menü tam 0,3 saniyede yerine otursun istiyorsan başka bir yol gerekir. Menünün başladığı yeri sakla ve hep oradan hesapla. Oran, geçen sürenin toplam süreye bölümüdür. Süre dolduktan sonra bu oran 1'i geçer ve [[lerp]] kendini durdurmadığı için menü de hedefi geçer. Bu yüzden oranı 0 ile 1 arasında tut.

### Easing

Easing, hareketin başını ya da sonunu yavaşlatır. Bunun için oranı [[lerp]] içine vermeden önce değiştirirsin:

- [[t * t]] yavaş başlar, sonda hızlanır.
- [[1 - (1 - t) * (1 - t)]] hızlı başlar, yavaş biter.

Menülerde genelde ikincisi kullanılır, çünkü tuşa basınca hareket hemen başlar.

### İki yardımcı daha

[[remap]] bir aralığı başka bir aralığa çevirir. Mesela arabanın hızı 0 ile 400 arasındayken motor sesinin 0.8 ile 1.4 arasında değişmesini istiyorsun:

~~~
var pitch = remap(speed, 0, 400, 0.8, 1.4)
~~~

Hız 200 ise, yani tam ortadaysa sonuç da ortadaki değer olan 1.1 çıkar.

[[sin]] ise sürekli gidip gelen hareketler içindir. [[t]] saniye olarak artıyorsa [[sin(t * TAU)]] saniyede bir kez gidip gelir ve değeri -1 ile 1 arasında değişir.`,
    c: [
      [
        "`lerp` orandan değeri bulur, `inverse_lerp` değerden oranı bulur. `remap` ise 50'yi 0-100 aralığından 0-1 aralığına çevirir.",
        [
          "50, 0 ile 100'ün ortası. Yeni aralık 0 ile 1 olduğu için onun da ortası, 0.5 gelir.",
          "3.0 sadece gidilen yol. `lerp` 10'dan başladığı için sonuç 13.0.",
        ],
      ],
      [
        'Sürenin yarısında yolun sadece çeyreği gidilmiş olur, çünkü 0.5 × 0.5 = 0.25. Hareket yavaş başlar, sonda hızlanır.',
        [
          'Ortada 40 olması için oranın düz `t` olması gerekirdi. Burada `t * t` yazıyor.',
          '60, hızlı başlayıp yavaş biten hareketin ortası olurdu. `t * t` başta yavaştır.',
        ],
      ],
      [
        "`lerp` kendini durdurmaz, `t` 1'i geçerse sonuç da hedefi geçer. Süre dolunca panel ekrandan taşmasın diye `t` değerini `clampf` ile sınırla.",
        [
          'İlk satırda sınır koyan bir şey yok, 1.5 olduğu gibi kullanılıyor.',
          "İkinci satırda `clampf` 1.5'i 1.0'a indiriyor.",
        ],
      ],
    ],
    h: [
      [
        "Uzaklık 0 iken ses kaç olmalı? `remap` 0'ı hangi sayıya çeviriyor?",
        "Uzaklaştıkça ses artıyordu. Yeni aralığı 1.0'dan 0.0'a yazınca yakındaki ses tam, uzaktaki sessiz olur.",
        '0.0 1.0',
      ],
      [
        'İki saniyelik hareketin birinci saniyesindesin. Oran kaç olmalı, kod kaç buluyor?',
        'Oran, geçen sürenin toplam süreye bölümüdür, burada 0.5. Ters bölünce 2 çıkıyor ve panel ekranın dışına fırlıyordu.',
        '600.0',
      ],
      [
        "0'dan 100'e giderken ilk adımda çeyrek yol gidilmeli. `lerp` nereden başlıyor?",
        "`lerp` önce nereden, sonra nereye gideceğini sorar. Ters yazınca hedeften geriye doğru hesaplıyor, ilk karede 75'e varıyordu.",
        '75.0',
      ],
    ],
    g: [
      [
        'Topladığın kalp nabız gibi atsın. `pulse(t)`, `sin` ile 0.9 ve 1.1 arasında gidip gelen bir ölçek döndürsün. `t` 0 iken 1.0 olsun ve saniyede bir tam tur (`TAU`) atsın.',
        "`sin` -1 ile 1 arasında değişir, sana ise 1.0'ın 0.1 altı ve 0.1 üstü lazım. Önce küçült, sonra kaydır.",
      ],
      [
        "Hasar yazısı 1 saniye net dursun, sonraki 0.5 saniyede sönsün. `opacity(elapsed)` 1.0'dan 0.0'a insin, bu aralığın dışına çıkmasın.",
        "Sönme 1.0 ile 1.5 saniye arasında oluyor. Bu aralığı 1.0'dan 0.0'a çevir, sonra öncesini ve sonrasını sınırla.",
      ],
      [
        "Asansör yavaş kalksın, yavaş dursun. `smooth(t)`: `t` 0.5'ten küçükse `2 * t * t`, değilse `1 - 2 * (1 - t) * (1 - t)` döndürsün.",
        'Yolun ilk yarısı ile ikinci yarısı ayrı formül kullanıyor. Hangisinde olduğunu `t` söyler.',
      ],
    ],
  });

  YENIDEN('kamera', {
    b: {
      s: 'Kamerayı oyuncuya yapıştırdın, oyuncu hep ekranın ortasında. Zıplayınca ekranda ne görürsün?',
      o: [
        'Oyuncu sabit durur, bütün bölüm sallanır',
        'Oyuncu yükselir, bölüm yerinde durur',
        'İkisi de yerinde durur, bir şey oynamaz',
      ],
      n: [
        'Kamera yerinde dursaydı böyle olurdu. Burada o da oyuncuyla birlikte yükseliyor.',
        'Oyuncu ekranda sabit, doğru. Ama kamera yükselince bölüm ekranda aşağı kayar.',
      ],
      a: 'Kamera da oyuncuyla birlikte çıkıp iniyor. Oyuncu ekranda yerinde kalıyor, bütün bölüm aşağı yukarı sallanıyor. Kamera biraz geriden gelirse göz daha az yorulur.',
    },
    k: `Kamera, ekranda bölümün neresini göreceğini belirler. Bu derste kamerayı sen yöneteceksin.

Sahne her karede [[update_camera(target, delta)]] fonksiyonunu çağırır. [[target]] karakterin yeridir. Fonksiyon bir konum döndürür, sahne de ekranı o konuma ortalar.

Dört parça ekleyeceksin:

- **Yumuşak takip:** Kamera hedefe yavaş yavaş yaklaşır.
- **İleri bakış:** Koşarken kamera biraz öne kayar, oyuncu önünü daha erken görür.
- **Sınırlar:** Kamera bölümün dışındaki boşluğu göstermez.
- **Sarsıntı:** Yere sert inince ekran kısa süre sallanır.

### Yumuşak takip

Kamera her karede kalan yolun bir kısmını gider. Bu kısmın ne kadar olacağını geçen süre belirler:

~~~
var ratio = 1.0 - exp(-CAMERA_FOLLOW * delta)
~~~

Bu oranı yumuşatma dersinde de kullandın. Onun sayesinde takip hızı her ekranda aynı olur. [[camera]] bir [[Vector2]] olduğu için [[camera.lerp(...)]] yatay ve dikey yeri birlikte hesaplar.

### İleri bakış

Bunun için kameranın hedefini değiştirirsin. Kamera, karakterin şu anki yeri yerine biraz sonra olacağı yere yaklaşır. Saniyede 260 piksel koşan karakter 0,35 saniyede 91 piksel gider, yani kamera en fazla o kadar öne bakar. Yön değiştirince hedef hemen öbür tarafa geçer ama kamera oraya da yavaş yavaş kayar.

### Sınırlar

[[camera]] ekranın ortasıdır. Ekran 640 piksel, bölüm 3200 piksel genişliğinde, yani yan yana 5 ekran ediyor. Kameranın kenara ne kadar yaklaşabileceğini bulmak için ekranın ortasından kenarına kadar olan yeri düşün.

### Sarsıntı

Sarsıntının gücünü [[shake]] tutar, 0 ile 1 arasında bir sayıdır. Sahne ekranı en fazla [[14 × shake²]] piksel titretir. [[shake]] 0.6 iken bu yaklaşık 5 piksel eder, azaldıkça titreme hızla küçülür.

Titreme takip edilen yere karışmamalı. Sahne onu sadece çizerken ekler, [[camera]] değişkenine dokunmaz. Böylece sarsıntı bitince kamera olması gereken yerde kalır.`,
    d: `**Ekran titriyorsa sıraya bak:** Önce karakter hareket etmeli, sonra kamera. Ters yaparsan kamera hep bir kare geriden gelir.

**Oranı süreden hesapla:** Her karede [[lerp(a, b, 0.1)]] yazmak yerine [[1.0 - exp(-speed * delta)]] kullan. Aşağıdaki kod bir saniyeyi önce 30, sonra 120 kareye bölüyor. İkisinde de sonuç 99.33 çıkıyor, çünkü her adımın oranı bir karenin süresine göre hesaplanıyor.

**Sarsıntıyı kapatma ayarı koy:** Ekran sallanınca bazı oyuncuların midesi bulanır. Ayarlarda bunu kapatabilsinler.`,
    c: [
      [
        'Her turda kalan yolun yarısı gidilir: önce 50, sonra 75. Kamera hedefe yaklaşırken bu yüzden yavaşlar.',
        [
          'İkinci adım 50 değil, 25. Çünkü kalan yol artık yarıya inmiş.',
          '50 ilk adımdan sonraki yer. Döngü iki kez çalışıyor.',
        ],
      ],
      [
        "Ekranın sol kenarı bölümde 180'e denk gelir, oyuncu ondan 440 piksel sağda. Can barını düşmanın üstüne koyarken bu hesabı yaparsın.",
        [
          '120, oyuncunun ekranın ortasına uzaklığı. Kod sol kenardan ölçüyor.',
          '300 için oyuncudan 320 çıkarılmış. Sol kenarı bulmak için 320 kameradan çıkarılır.',
          '620, oyuncunun bölümdeki yeri. Ekrandaki yeri kameraya bağlı.',
        ],
      ],
      [
        'Sarsıntının karesi alınınca yarım güç dörtte bire iner. Küçük darbeler hafif kalır, büyükler ise iyice sallar.',
        [
          '7, yarım gücün kendisiyle bulunur. Kod gücü iki kez çarpıyor.',
          'İkinci güç 0.5. Sonuç ilkinden küçük çıkmalı.',
        ],
      ],
    ],
    h: [
      [
        "Bölüm 1600 piksel ve kamera tam 1600'de duruyor. Ekranın sağ yarısında ne görünür?",
        "Kameranın sağında yarım ekran, yani 320 piksel daha görünür. Kamera en fazla genişlik - 320'ye gidebilir, yoksa bölümün dışı görünür.",
        '1600',
      ],
      [
        "Oyuncu 100'de ve hızı 200, yani sağa koşuyor. Kamera hangi tarafa kaymış?",
        'Kamera oyuncunun arkasına kayıyordu ve oyuncu önünü göremiyordu. Hızın yarısını ekleyince kamera koştuğu yöne kayar.',
        '0.0',
      ],
      [
        'Sarsıntı en fazla 1.0 olmalı. İkinci patlamadan sonra kaç oluyor?',
        "Üst üste patlamalarda sarsıntı sınırsız büyüyordu. `min` onu 1.0'da durdurur, ekran okunur kalır.",
        '0.75\n1.25',
      ],
    ],
    g: [
      [
        'Ekran 640 piksel geniş ve bölümün dışı görünmesin. `camera_x(player_x, width)` kameranın orta noktasını döndürsün. Bu nokta oyuncuyu takip etsin ama 320 ile `width - 320` arasında kalsın.',
        'Oyuncu bölümün ortasındayken sonuç onun yeri olmalı. Sadece kenarlarda sınır devreye girer.',
      ],
      [
        'Oyuncu küçük adımlar atınca kamera kıpırdamasın. `dead_zone(cam, x)`: oyuncu kameradan 40 pikselden fazla uzaklaşırsa kamera, arada tam 40 kalacak kadar kaysın. Kameranın yeni yerini döndürsün.',
        'Üç durum var: oyuncu fazla sağda, fazla solda ya da yeterince yakın. Kamera hangisinde yerinde kalır?',
      ],
      [
        'Ekranda görünmeyen düşmanı boşuna çalıştırma. Ekran 640 piksel geniş, kamera ortada. `is_on_screen(x, cam_x)`, düşman görünüyorsa `true` döndürsün. Tam kenardaki düşman da görünüyor sayılır.',
        'Şu anki kod sadece sağ kenara bakıyor. Kameranın çok solunda kalan düşman için ne diyor?',
      ],
    ],
  });

  YENIDEN('tekrar', {
    b: {
      s: 'Bir bölümü geçmek ortalama 10 deneme istiyor. Her deneme 20 saniye sürüyor, ölünce de 10 saniyelik bir ekran geliyor. Oyuncu bu bölümde ne kadar süre oynamadan bekler?',
      o: ['Bir buçuk dakika, sürenin üçte biri', '10 saniye, önemsiz bir süre', 'Beş dakika, sürenin tamamı'],
      n: [
        '10 saniye tek bir ölümün beklemesi. Oyuncu geçene kadar kaç kez ölüyor?',
        'Beş dakikaya yakını oyunla beklemenin toplamı. Bekleme onun sadece bir kısmı.',
      ],
      a: 'Onuncu denemede geçiyor, yani 9 kez ölüyor. Bu 90 saniye bekleme eder, oyun ise 200 saniye. Ekranı 1 saniyeye indirsen zorluk aynı kalır, oyuncu da kazandığı sürede dört deneme daha yapar.',
    },
    k: `Checkpoint, oyuncunun ölünce yeniden başladığı yerdir. Doğru yere koyarsan oyuncu takıldığı yeri hemen bir daha dener.

Checkpoint engeli kolaylaştırmaz, dikenler aynı kalır. Değişen şey, iki deneme arasında kaç saniye yürüdüğündür. Bu dersin ilk halinde dikene değen en başa dönüyor. Son dikenlerde ölen biri, oraya kadarki bütün yolu yeniden geçmek zorunda.

### Hazır olanlar

- [[farthest]]: karakterin şimdiye kadar gittiği en uzak yatay yer. Bir checkpoint'in geçilip geçilmediğini bununla anlarsın.
- [[CHECKPOINTS]]: bayrakların yatay yerleri, piksel olarak.
- [[START_X]]: bölümün başladığı yer.

[[farthest]] hiç küçülmez. Oyuncu bir bayrağı geçip geri yürüse ve sonra ölse bile o bayrak geçilmiş sayılır.

### Yolu saniyeye çevirmek

Bir kare 32 piksel, karakter saniyede 220 piksel yürüyor. Yolu hıza bölersen kaç saniye süreceğini bulursun:

~~~
var distance = 660.0
print(distance / SPEED)   # 3.0
~~~

660 piksel geride doğan oyuncu, takıldığı yere 3 saniyede döner. Aynı bölümde 20 kez ölürse bir dakika sadece yürümüş olur.

### Dikenlerin yeri

Dikenler dört grupta. Grupların başladığı yerler 320, 1408, 2432 ve 3392. Bayrakları yerleştirirken bu sayıların her biri için oyuncunun nerede doğacağına bak. Bayrak dikene çok yakınsa oyuncu hazırlanamadan yeniden ölebilir.`,
    c: [
      [
        "900'e kadar gelen oyuncu 300 ve 700'ü geçti. Döngü sonuncusunu tuttuğu için 700 yazar.",
        [
          "300'den sonra 700 de şartı tutuyor ve `x` değerini değiştiriyor.",
          "Oyuncu 900'de kaldı, 1200'e daha varmadı.",
        ],
      ],
    ],
    h: [
      [
        "Oyuncu en fazla 900'e gelmiş ama 1200'de doğuyor. Şart hangi checkpoint'leri seçiyor?",
        "Karşılaştırma tersti, varılmayan checkpoint'ler seçiliyordu. `c <= farthest` sadece geçilenleri alır, en ilerisi de 700.",
        '1200',
      ],
    ],
    g: [
      [
        "Ölen oyuncu checkpoint'ten yürüyüp öldüğü yere dönüyor. `walk_back(death_x, checkpoint_x, speed)` bunun kaç saniye sürdüğünü döndürsün.",
        'Önce arada kaç piksel olduğunu bul. Hız, bir saniyede kaç piksel gidildiğini söylüyor.',
      ],
    ],
    s: {
      s: 'Boss dövüşü 40 saniye, kapısına yürümek 60 saniye. Oyuncular ortalama 8 denemede geçiyor. Hangisi boşa giden süreyi en çok azaltır ve dövüşü aynı bırakır?',
      o: [
        'Boss kapısına checkpoint',
        'Yolu yarıya indirmek',
        "Boss'un canını yarıya indirmek",
        'Yolun üstüne para koymak',
      ],
      n: [
        '8 denemede 480 saniyelik yürüyüş 240 olur. Hâlâ dört dakika yürüyorsun.',
        'Dövüş değişir, 60 saniyelik yürüyüş ise yerinde durur.',
        'İlk seferde hoş olur ama yürüyüş kısalmaz. Sekizinci yürüyüşte paralar çoktan bitmiştir.',
      ],
      a: "8 deneme 800 saniye sürüyor ve bunun 480'i yürüyüş. Checkpoint onu tek bir 60 saniyeye indirir, dövüşe de dokunmaz.",
    },
    kav: {
      ne: 'Ölünce yeniden oynamak zorunda kaldığın kısım. Engelin zorluğundan ayrı bir ayardır.',
      ara: 'Oynadığın bir oyunda öldüğünde süre tut. Takıldığın yere dönmen kaç saniye sürüyor?',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
