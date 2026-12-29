/* rewrites_basics.js — yeni dille yazılmış ders metinleri, biçimi rewrites.js başında. */
(function (root) {
  'use strict';
  const YENIDEN = root.YENIDEN;

  YENIDEN('yerde', {
    b: {
      s: 'Zıpla tuşuna art arda bastın. Karakter yere hiç inmeden tavana kadar çıktı! Kod, zıplatmadan önce neyi sormalıydı?',
      o: ['Karakter yere basıyor mu', 'Tuşa gerçekten basıldı mı', 'Tavana ne kadar yol kaldı'],
      n: [
        'Bunu zaten soruyor, [[is_action_just_pressed]] tam olarak bu. Tuşa her basışında da cevap evet.',
        'Tavan daha yüksekte olsaydı karakter daha da yukarı çıkardı. Havada zıplaması yine sürerdi.',
      ],
      a: '[[if]] "eğer" demek. Bu kod sadece tuşa basılıp basılmadığını soruyor. Havadayken de basabilirsin, o zaman karakter bir daha zıplar.',
    },
    k: `[[if]], altındaki satırları sadece şart doğruysa çalıştırır. Şart, cevabı evet ya da hayır olan bir sorudur.

Mesela can 0 olunca oyun bitsin istiyorsun. Kod önce cana bakar, sonra karar verir:

~~~
if health == 0:
    print("oyun bitti")
~~~

Can 0 ise ekrana "oyun bitti" yazılır. Can 3 ise [[print]] satırı atlanır ve kod aşağıdan devam eder.

### Yazarken dikkat et

- [[==]] iki değerin eşit olup olmadığını sorar.
- [[if]] satırı [[:]] ile biter.
- Şarta bağlı satır **bir tab daha içeride** durur. Godot hangi satırın şarta bağlı olduğunu bu boşluktan anlar.

### Hazır bir soru

Godot'da cevabı evet ya da hayır olan hazır fonksiyonlar var. [[is_on_floor()]] bunlardan biri. Karakter yere basıyorsa sonuç doğru, havadaysa yanlıştır. Bu sonucu [[if]] ile sorabilirsin.

### Dene

Kodun bitince tuşa bir kez yerde, bir kez de havada basarak dene. Sadece yerde denersen havadaki zıplamayı fark etmezsin.`,
    c: [
      [
        'Can 3 olduğu için şart tutmadı ve içerideki satır atlandı. Son satır `if` dışında durduğu için her durumda çalışır.',
        [
          'İlk mesajın yazılması için canın 0 olması gerekirdi. Burada can 3.',
          'Şart tutsaydı ilk mesaj yazılırdı ama o zaman bile son satır atlanmazdı.',
        ],
      ],
      [
        "30, 20'den büyük olduğu için içerideki iki satır da çalıştı: kılıç alındı, altın 10'a indi.",
        [
          'Altını azaltan satır da `if` içinde. Kılıç alındıysa parası da ödendi.',
          "30 altın 20'den fazla, yani şart tutuyor ve kılıç alınıyor.",
        ],
      ],
    ],
    h: [
      [
        'Oyuncunun kaç anahtarı var? Şart bu sayıyla tutuyor mu?',
        'Kapı anahtar varken açılmalıydı ama şart anahtarın 0 olmasını bekliyordu.',
        '',
      ],
      [
        'Can 0 iken şartı kendi kendine oku. Cevap evet mi, hayır mı?',
        'Oyun can bitince biter ama şart canın 0\'dan büyük olmasını istiyordu. "Eşit mi?" diye sormak için iki tane `=` yazılır.',
        '',
      ],
    ],
    g: [
      [
        'Ateş edince `bullet` 1 azalsın, ama sadece `bullet > 0` ise.',
        'Mermi 0 iken ateş edersen sayı -1 olmamalı. Azaltan satır hangi durumda çalışsın?',
      ],
      [
        "Kapı sadece `key` 0'dan büyükse açılsın.",
        'Kapıyı açan satır hazır ama hiçbir şey sormadan çalışıyor. Önce anahtar sayısına baktır.',
      ],
      [
        'İksir 10 can versin ama can 100 ya da fazlaysa hiçbir şey yapmasın.',
        "İksir hangi canlarda işe yarıyor? Şartı buna göre yaz, tam 100'ü de dene.",
      ],
    ],
  });

  YENIDEN('firlat', {
    b: {
      s: 'Başka bir projede zıplama kodu yazdın, hata da yok. Ama tuşa basınca karakter zıplamıyor. Kodun tamamı bu. Sorun ne?',
      o: [
        'Kod yazılı ama onu kimse çalıştırmıyor',
        'Eksi işareti karakteri yere bastırıyor',
        '[[power]] diye bir tuş olmadığı için',
      ],
      n: [
        "Godot'da yukarı eksi yöndür, yani eksi işareti karakteri yukarı gönderir.",
        '[[power]] bir tuş adı değil, fonksiyona verilen sayının adı. Tuşla ilgili bir satır ise hiç yok.',
      ],
      a: '[[func]] sadece işin nasıl yapılacağını yazar. İşin yapılması için fonksiyonu çağırman, yani adını parantezle yazman gerekir: [[jump(560)]]. Bu kodda onu çağıran bir satır yok.',
    },
    k: `Fonksiyon, adı olan bir iştir. Adını parantezle yazınca o iş yapılır. Buna fonksiyonu **çağırmak** denir.

Bu script'te [[jump(power)]] adında hazır bir fonksiyon var, karakteri zıplatıyor. Ne kadar güçlü zıplatacağını parantezin içine yazıyorsun:

~~~
jump(300)    # az zıpla
jump(900)    # çok zıpla
~~~

Parantezdeki sayı fonksiyona [[power]] adıyla gider. İlk satırda [[power]] 300, ikincisinde 900 olur. Aynı fonksiyonu farklı sayılarla çağırarak farklı yükseklikler elde edersin.

### Kim çağırıyor?

Zıpla tuşuna basınca kod [[jump(560)]] satırını çalıştırıyor. Karakter bir para aldığında ise oyun [[coin_collected()]] fonksiyonunu çağırıyor. Onun içinde şimdilik [[pass]] var. [[pass]] "hiçbir şey yapma" demek, boş bir fonksiyonun içine yazılır.

Bir fonksiyonun içinden başka bir fonksiyonu çağırabilirsin. [[coin_collected()]] içinden [[jump]] çağrılırsa karakter tuşa basmadan havalanır.

### Dene

Önce küçük bir sayı ver ve parayı al. Karakter platforma ne kadar yaklaşıyor? Sayıyı artırdıkça nereye indiğini izle.`,
    c: [
      [
        'Fonksiyon iki kez çağrıldı. Her seferinde parantezdeki metin `name` yerine geçti.',
        [
          '`name` sadece gelen metnin adı. Ekrana o adın içindeki "Orc" ve "Elf" yazılır.',
          'Fonksiyon bir kez de "Elf" ile çağrılıyor.',
        ],
      ],
      [
        'Her çağrı kendi sayısını ekledi: 10 + 5 + 1.',
        [
          'İlk çağrıdan sonra can 15. İkinci çağrı 1 daha ekliyor.',
          'İlk çağrıda gelen 5 can da duruyor, sadece 1 eklenmiyor.',
        ],
      ],
    ],
    h: [
      [
        'Orkun vuruş gücü 4. Bu sayı fonksiyona gittikten sonra nerede kullanılıyor?',
        'Fonksiyon kendisine verilen gücü hiç kullanmıyor, her vuruşta 1 can azaltıyordu.',
        '9',
      ],
      [
        'Geri sayım doğru ama BUM diyen fonksiyon hiç çalışmadı. Onu çağıran bir satır var mı?',
        'Tırnak içindeki `"explode"` sadece bir yazı. Fonksiyonu çağırmak için adını tırnaksız ve parantezle yazarsın.',
        '3, 2, 1\nexplode',
      ],
    ],
    g: [
      [
        'Görev bitince `add_score` fonksiyonunu 50 ile çağır.',
        '`quest_finished` içinde şu an `pass` var. Onun yerine fonksiyonun adını yaz, puanı da parantezin içine koy.',
      ],
      [
        'Bomba patlayınca oyuncuya 3 hasar versin. Hazır `hit` fonksiyonunu kullan.',
        'Canı `bomb` içinde elle azaltman gerekmiyor. `hit` bu işi yapıyor, ona sadece hasarı söyle.',
      ],
      [
        '`slow_down(n)` fonksiyonu `speed` değerini kendisine verilen sayı kadar azaltsın.',
        'Şu an hangi sayıyı verirsen ver hız 1 azalıyor. Verilen sayının fonksiyondaki adı ne?',
      ],
    ],
  });

  YENIDEN('merhaba', {
    b: {
      s: 'Bu iki satırın tek farkı tırnaklar. Sence ekranda ne yazar?',
      o: ['Önce 2 + 3, sonra 5', 'İkisinde de 5', 'İkisinde de 2 + 3'],
      n: [
        'İlk satırda işlem tırnak içinde. Godot orayı yazı sayar ve hesaplamaz.',
        'İkinci satırda tırnak yok, bu yüzden Godot önce toplar.',
      ],
      a: 'Tırnak içindeki yazı olduğu gibi çıkar. Tırnak yoksa Godot önce hesaplar, sonra sonucu yazar. Önceki sorularda da gördüğün [[_ready]] ise oyun açılınca bir kez çalışır.',
    },
    k: `Script, bir node'a ne yapacağını söyleyen kod dosyasıdır. Node da oyunun bir parçasıdır: karakter, ses, düğme gibi.

Bazı işler oyun açılınca bir kez yapılır. Oyuncunun canını doldurmak böyle bir iştir. Bunları [[_ready()]] içine yazarsın:

~~~
extends Node

func _ready():
    print("Selam!")
    print(7 * 2)   # 14 yazar
~~~

### Satır satır

- [[extends Node]] script'in hangi tür node için yazıldığını söyler.
- [[func _ready():]] ile başlayan fonksiyonu Godot, node sahneye girip hazır olunca bir kez çağırır. Satır [[:]] ile biter.
- [[print()]] parantezin içindekini çıktı paneline yazar. İlk satır Selam! yazısını, ikincisi işlemin sonucunu gösterir.
- [[#]] işaretinden sonrası nottur, Godot orayı çalıştırmaz.

Fonksiyonun içindeki satırlar **bir tab içeriden** başlar ve yukarıdan aşağıya sırayla çalışır. Her [[print]] yeni bir satıra yazar.

### Sık yapılan hata

[[_ready]] adının başındaki alt çizgiyi unutma. [[ready]] yazarsan hata mesajı çıkmaz ama Godot o fonksiyonu çağırmaz ve ekran boş kalır.`,
    d: `Godot, oyun açıkken aynı işleri tekrar tekrar yapar: tuşlara bakar, karakterleri hareket ettirir, ekranı çizer. Her tekrara **kare** denir. Bazı fonksiyonları da doğru zamanda kendisi çağırır:

- [[_ready]] node hazır olunca,
- [[_process]] her karede,
- [[_input]] tuş, fare ya da dokunma gibi bir girdi gelince.

Bu adların başında alt çizgi var. Sen içlerini yazarsın, çağırmayı Godot yapar.

**Tab mı, boşluk mu?** Girintide ikisini karıştırma. Ekranda aynı görünürler ama Godot hata verir.

**Çıktıya değerin adını da yaz.** Ekranda sadece [[5]] görürsen bunun can mı, puan mı olduğunu bilemezsin. Aşağıdaki kod değerin önüne adını koyuyor. [[prints]] ise verdiğin değerlerin arasına birer boşluk ekler.`,
    c: [
      [
        '`print` virgülle ayrılan değerleri yan yana yazar, arasına boşluk koymaz. Buradaki boşluk `"Can: "` yazısının içinden geliyor. `2 + 3` tırnaksız olduğu için hesaplanır.',
        [
          '`2 + 3` tırnak içinde yazılmamış, bu yüzden hesaplanır.',
          'Virgül iki değeri ayırmak için var, ekrana yazılmaz.',
        ],
      ],
      [
        '`#` ile başlayan satır nottur, Godot onu atlar. Çarpma tırnağın dışında durduğu için hesaplanır.',
        ['Tuzak satırının başında `#` var, o satır çalışmaz.', '`4 * 5` tırnağın dışında, bu yüzden sonucu yazılır.'],
      ],
      [
        '`print` değerleri boşluksuz yan yana yazar. Sonunda s olan `prints` ise araya birer boşluk koyar.',
        [
          'Boşluğu sadece `prints` koyar. İlk satırda `print` var ve "Dalga" yazısının sonunda boşluk yok.',
          'Virgüller değerleri ayırmak için, ekranda görünmezler.',
        ],
      ],
    ],
    h: [
      [
        'İki `print` satırını yan yana düşün. Godot hangisindeki sözcüğü yazı olarak tanıyamıyor?',
        'Yazılar tırnak içinde durur. Godot tırnaksız `Başla` sözcüğünü bir değişken adı sandı ve öyle bir değişken bulamadı.',
        'HATA:"Başla" diye bir şey tanımlı değil. Metin yazmak istediysen tırnak içine al; değişkense önce var Başla = ... ile tanımla.',
      ],
      [
        'Hata mesajı yok ama "Oyun hazır" da yazmadı. Demek ki fonksiyonu kimse çağırmıyor. Godot açılışta hangi adı arıyordu?',
        "Godot `_ready` adını arar, alt çizgisiyle birlikte. `ready` yazınca Godot'da hata çıkmaz ama fonksiyonu kimse çağırmaz.",
        '(Bilgi: _ready() fonksiyonu yok; çalıştırılacak bir şey bulunamadı.)',
      ],
      [
        'Ekranda hasar yerine işlemin kendisi yazıyor. Godot bir işlemi ne zaman hesaplamaz?',
        'Tırnak içindeki her şey düz yazıdır, Godot onu hesaplamaz. İşlemi tırnaktan çıkarınca 24 gelir.',
        'Kritik vuruş!\nHasar: 8 * 3',
      ],
    ],
    g: [
      [
        '`_ready()` içinde 3, 2, 1 sayılarını ayrı satırlara, ardından `Başla!` yazdır.',
        'Her `print` yeni bir satır açar. Sayılar tırnaksız da yazılır, peki `Başla!`?',
      ],
      [
        'Oyuncu öldü ama ekranda hâlâ `Devam ediyor` yazıyor. Yazıyı `Oyun bitti` yap.',
        'Sadece tırnakların arasını değiştir. Büyük ve küçük harfler görevdeki gibi olsun.',
      ],
      [
        'Sandıkta 3 kese, her kesede 15 altın var. Çarpmayı koda yaptır, çıktı `Altın: 45` olsun.',
        'Kese sayısı kodda hazır. Çarpma işareti `*`, işlem de tırnağın dışında durmalı.',
      ],
      [
        'Boss sahnesi karışmış. Satırları sırala: önce `Kapı kapandı`, sonra `Müzik başladı`, en son `Boss geldi`.',
        'Kod yukarıdan aşağıya çalışır. Boss en son gelecekse onun satırı nerede durmalı?',
      ],
      [
        "Bölüm sonu ekranı: 3 dalgada 8'er slime kestin. İlk satır `Slime: 24`. Her slime 10 puan, üstüne 50 bonus var, ikinci satır `Puan: 290`. Hesabı koda bırak.",
        'Yazıyı tırnak içine, hesabı virgülden sonra tırnaksız yaz. Bonus slime başına mı veriliyor, bir kez mi?',
      ],
    ],
  });

  YENIDEN('kutu', {
    b: {
      s: 'Oyuncunun 100 canı var. Önce 30 hasar aldı, sonra 10 can topladı. Ekranda ne yazar?',
      o: ['80', '100', '110', 'health'],
      n: [
        'İki satır da canı değiştiriyor. [[=]] sağdaki sonucu [[health]] içine koyar.',
        'Sadece toplanan 10 canı eklemişsin. Ondan önce 30 can gitmişti.',
        '[[health]] tırnaksız yazılmış, bu yüzden adı yerine içindeki sayı çıkar.',
      ],
      a: 'Buradaki [[=]] matematikteki "eşittir" gibi çalışmaz. Önce sağ tarafı hesaplar, sonucu soldaki değişkene koyar. 100 önce 70 olur, sonra 80.',
    },
    k: `Değişken, oyunun aklında tuttuğu bir değere verdiğin addır. [[var]] yeni bir değişken oluşturur. Adını sen seçersin, ilk değerini [[=]] ile verirsin.

Bir oyuncu düşün. Önce hasar alıyor, sonra iksir içip biraz iyileşiyor:

~~~
func _ready():
    var health = 100
    health -= 30           # 70
    health = health + 5    # 75
    print(health)
~~~

Satırlar yukarıdan aşağıya çalışır ve her biri bir öncekinin bıraktığı değerle devam eder. İyileşme satırına gelindiğinde can 70'e inmiş olur, 5 onun üstüne eklenir.

### = ne yapıyor?

[[=]] önce sağ tarafı hesaplar, sonra sonucu soldaki değişkene koyar. [[health + 5]] 75 eder, [[health]] de 75 olur.

[[-=]] ve [[+=]] aynı işi daha kısa yazar. [[health -= 30]] ile [[health = health - 30]] aynı sonucu verir.

Sağ tarafa sayı yerine başka bir ad da yazabilirsin. O zaman o adın içindeki değer kullanılır.

### Değişmeyen değerler

Oyun boyunca aynı kalacak değerler için [[const]] kullan. Adını büyük harfle yaz ki sabit olduğu belli olsun. Bu derste [[POTION]] böyle bir sabit, iksirin fiyatını tutuyor. Hesapta 30 yerine [[POTION]] yazarsan fiyat değiştiğinde hesaba dokunman gerekmez.

### Değişken nerede açılıyor?

Fonksiyonun içinde açtığın değişken, fonksiyon bitince silinir. Değerinin kalmasını istiyorsan onu script'in üst kısmında, fonksiyonların dışında aç.

### Sık yapılan hata

[[health + 5]] tek başına bir satırda durursa sonuç hesaplanır ama hiçbir yere konmaz, can da değişmez. Sonucu saklamak için [[=]] ya da [[+=]] gerekir.`,
    c: [
      [
        "`b`, `a` değişkeninin o anki değerini aldı. `a` sonradan değişince `b` 3'te kaldı.",
        [
          "`b = a` ikisini birbirine bağlamaz, o andaki 3'ü kopyalar. Artan sadece `a`.",
          '`a += 1` satırı `print` satırından önce çalışıyor, `a` 4 oldu.',
        ],
      ],
      [
        'Toplama yapıldığı anda `armor` 2 idi. Sonradan 0 olması kılıcı geri değiştirmez.',
        [
          'Toplama, zırh 0 olmadan önce yapıldı. Kılıç o sırada 2 güç aldı.',
          'Toplamadan sonraki satır zırhı 0 yapıyor.',
        ],
      ],
    ],
    h: [
      [
        'İyileşme hesaplanıyor ama ekrandaki can hâlâ 40. Hesabın sonucu nereye gidiyor?',
        '`health + 25` hesaplanıyor ama sonuç hiçbir yere konmuyordu. `+=` sonucu yeniden `health` içine koyar.',
        '40/100',
      ],
      [
        'Koşu hızı yürüme hızıyla aynı kalmış. İki katı hesaplandıktan sonra bu sonucu kim saklıyor?',
        'Çarpma yapılıyor ama sonuç hiçbir yere konmuyordu. Sonucu yeniden `running` içine koymak gerekir.',
        '200',
      ],
    ],
    g: [
      [
        'Hız botlarını giydin. `speed_boots()` çalışınca `speed` iki katına çıksın.',
        "Hesabın sonucunu yine `speed` içine koymayı unutma. İki kez çağrılırsa hız 100'den 400'e çıkmalı.",
      ],
      [
        '`swap()` fonksiyonu `right` ile `left` elindeki eşyanın yerini değiştirsin. Bir yardımcı değişken lazım olacak.',
        'İlk satır çalışınca sağ eldeki kılıç kayboluyor. Onu önceden nerede saklayabilirsin?',
      ],
      [
        'Gün bitince oyuncu bir şeyler yiyor. `day_ended()` çalışınca `day` 1 artsın, `gold` 10 azalsın.',
        'İki ayrı satır yaz. Biri artırıyor, öteki azaltıyor.',
      ],
    ],
  });

  YENIDEN('ziplasec', {
    b: {
      s: 'Aynı oyunu üç kişi oynadı. Biri hiç ölmeden bitirdi. Biri birkaç kez öldü ama bitirdi. Biri de bitiremedi. Sence oyunu en çok hangisi beğenmiştir?',
      o: ['Birkaç kez ölüp bitiren', 'Hiç ölmeden bitiren', 'Bitiremeyen, çünkü merak eder'],
      n: [
        'Hiç zorlanmadan bitirmek kulağa iyi geliyor ama oyun ona kolay gelmiş olabilir.',
        'Merak edip dönenler olur. Ama bitiremeyen oyuncu çoğu zaman oyundan soğur.',
      ],
      a: 'Küçük bir denemede en yüksek puanı birkaç can kaybedip bitirenler verdi. Herkes için böyle olmayabilir, sen de kendi oyuncularına bak.',
    },
    k: `Bu derste yazacak yeni kod yok. Bir sayı seçecek ve bu sayının bölümü ne kadar zorlaştırdığına bakacaksın.

[[JUMP_SPEED]] karakterin yerden hangi hızla fırladığını söyler:

~~~
const JUMP_SPEED = 600
~~~

Yerçekimi aynı kalırken bu sayı büyürse karakter daha yükseğe çıkar ve havada daha uzun kalır. Küçülürse zıplama alçalır, tuşa doğru anda basmak daha önemli olur.

### 24 oyuncu ne yapıyor?

"Çalıştır"a basınca aynı yolu 24 oyuncu dener. Bunlar bilgisayarın oynattığı oyuncular. Hepsi zıplamaya biraz erken basar ve her denemede zamanlamasını biraz düzeltir.

### Sonucu okumak

- **İlk denemede geçenler**, yolun baştan ne kadar hata affettiğini gösterir.
- **Üç denemede geçenler**, zamanlamasını düzelten bir oyuncunun yolu aşıp aşamadığını gösterir.

İlk sayı düşük, ikincisi yüksekse bu yol önce hata yaptırıyor, sonra geçiliyor demektir. İkisi de düşükse zamanlamayı düzeltmek yetmiyordur.

### Kendin oyna

Bu tablo oyunun eğlenceli olup olmadığını söyleyemez. Sayıyı seçtikten sonra yolu kendin de oyna. Düştüğünde bir sonraki denemede neyi farklı yapacağını anlayabildin mi?`,
    c: [
      [
        '`JUMP_SPEED - 50` yeni bir sayı hesaplar. Sabitin kendisi değişmez.',
        [
          'Çıkarmanın sonucu sadece yazdırıldı, `JUMP_SPEED` içine konmadı.',
          'Çıkarma ilk `print` satırında, yani 400 önce yazılır.',
        ],
      ],
    ],
    h: [
      [
        'Oyuncu bir kez öldü ama sayaç hâlâ 0. Ölüm hesaplandıktan sonra sonuç nereye gidiyor?',
        '`deaths + 1` hesaplanıyor ama sonuç hiçbir yere konmuyordu. `+=` sonucu sayaca geri yazar.',
        '0/3',
      ],
    ],
    g: [
      [
        'Oyuncunun kaç kez öldüğünü sayacaksın. `fail()` her çağrıldığında `deaths` bir artsın.',
        'Üç kez çağrılınca sayaç 3 olmalı. Eski sayıyı koruyup üstüne ekle.',
      ],
    ],
    s: {
      s: "20 kişi bölümünü oynadı. 12'si ilk denemede geçti, 5'i iki üç denemede. Kalan 3 kişi 15 kez ölüp bıraktı. Ortalama 3,5 deneme. Ne yaparsın?",
      o: [
        'Bırakan üç kişinin nerede öldüğüne bakarım',
        'Dokunmam, 3,5 deneme tam kararında',
        'Zorlaştırırım, çoğu ilk denemede geçti',
        'Bütün bölümü kolaylaştırırım, bırakan var',
      ],
      n: [
        '3,5 civarında deneyen kimse yok. Ortalama, rahat geçenlerle takılanları tek sayıya sıkıştırdı.',
        'O üç kişi daha da erken bırakır.',
        '17 kişi en çok üç denemede geçti. Belki tek bir yer üç kişiyi takıyor.',
      ],
      a: 'Ortalama kimin zorlandığını saklar. Üçü de aynı yerde ölmüşse sadece orayı düzeltirsin, kalan 17 kişi için bölüm aynı kalır.',
    },
    kav: {
      ne: 'Oyunun ne kadar hata affettiğini belirleyen sayılar. Birkaç kez ölüp geçmek birçok oyuncuya iyi gelir.',
      ara: 'Bir oyunda zor geçtiğin bir yeri hatırla. Kaçıncı denemede geçtin?',
    },
  });

  YENIDEN('degisken', {
    b: {
      s: 'Oyuncunun 20 canı vardı, 50 hasar yedi. Ama ölmedi! Üstelik can çubuğu ters tarafa taştı. Oyun ölüm için "can tam 0 mı?" diye soruyor. Ne olmuş olabilir?',
      o: ["Can -30 oldu, 0'ı atlayıp geçti", 'Darbe candan büyük diye sayılmadı', 'Can 0 oldu, oyun geç fark etti'],
      n: [
        'Kodda hasarı candan büyük mü diye karşılaştıran bir satır yok, çıkarma her durumda yapılıyor.',
        'Çıkarmayı yap: 20 eksi 50 kaç eder? Can hiçbir an 0 olmuyor.',
      ],
      a: "20 eksi 50, -30 eder. Can 0'ı geçip eksiye düştü, oyun da ölümü kaçırdı. [[return]] sonucu geri verir: [[hit(20, 50)]] yazan yere -30 gelir.",
    },
    k: `Parametre, fonksiyona dışarıdan verdiğin değerdir. Adını parantezin içine yazarsın. Fonksiyon bulduğu sonucu [[return]] ile geri verir.

Mesela iksir içince can artsın ama 100'ü geçmesin. Fonksiyona iki şey lazım, şimdiki can ve iksirin gücü:

~~~
func heal(health: int, amount: int) -> int:
    var new_value = health + amount
    return min(new_value, 100)
~~~

Bu fonksiyon iki adımda çalışır. Önce ikisini toplar, sonra [[min]] ile toplamı 100'le karşılaştırıp küçük olanı verir.

[[heal(60, 20)]] yazdığın yere 80 gelir. [[heal(90, 20)]] ise 110 yerine 100 verir. [[max]] bunun tersini yapar, iki sayıdan büyüğünü verir.

### Neden parametre?

Aynı fonksiyon her oyuncu ve her iksir için kullanılabilir. Canı ve miktarı dışarıdan aldığı için her çağrıda farklı sayılarla çalışır.

### int ve ok işareti

[[health: int]] "can bir tam sayı" demek. [[-> int]] de fonksiyonun tam sayı vereceğini söyler. Bunları yazmak zorunda değilsin ama yazarsan Godot yanlış bir değer verdiğinde seni uyarır.

### return çalışınca

[[return]] fonksiyonu o anda bitirir. Aynı bölümde altına yazdığın satırlar çalışmaz.

### Sık yapılan hata

[[heal(60, 20)]] yazmak oyuncunun canını tek başına değiştirmez, sadece sonucu verir. Can değişsin istiyorsan sonucu bir yere koy: [[health = heal(health, 20)]].`,
    d: `Değişkenlere de tip yazabilirsin: [[var health: int = 100]]. Buraya yanlışlıkla yazı koyarsan Godot bunu oyunu açmadan söyler. Kod yazarken sana daha iyi öneriler de verir.

**Bir fonksiyonu ne zaman bölmeli?** Adını yazarken "ve" demen gerekiyorsa büyük ihtimalle iki iş yapıyordur. [[deal_damage_and_play_sound]] yerine iki ayrı fonksiyon yaz.

**Parametreye başlangıç değeri ver.** [[func heal(health, amount = 10)]] yazarsan [[heal(50)]] çağrısında [[amount]] 10 olur, [[heal(50, 20)]] çağrısında 20. Başlangıç değeri olan parametreler en sona yazılır.

**Metot nedir?** Bir şeye ait fonksiyona metot denir, noktadan sonra çağrılır. [[Input.get_axis()]] yazınca [[Input]]'un bir metodunu çağırırsın. [[move_and_slide()]] de karakterin metodudur. Script karakterin kendisine bağlı olduğu için başına bir şey yazmazsın.

**Değişken ne kadar yaşar?** Aşağıdaki [[doubled]] fonksiyonun içinde açılıyor. Fonksiyon bitince silinir ve her çağrıda baştan hesaplanır. [[total]] ise en üstte olduğu için çağrılar arasında değerini korur. İlk çağrı ona 6, ikincisi 8 ekler. [[total]] da fonksiyonun içinde açılsaydı her çağrıda yeniden 0'dan başlardı.`,
    c: [
      [
        '100 - 30 = 70, sonra 70 + 5 = 75. `-=` ve `+=` sonucu yine aynı değişkene koyar.',
        [
          'Son satırda işaret `+=`, yani oyuncu 5 can kazanıyor.',
          'Can iki kez değişti. `-=` ve `+=` sonucu `health` içine geri yazar.',
        ],
      ],
      [
        '`old`, `gold` değişkeninin o anki değerini kopyalar ve orada kalır. `gold` sonradan artınca `old` bundan etkilenmez.',
        [
          "`old` artıştan önce kaydedildi, 20'de kaldı.",
          "15 sadece eklenen miktar. `gold` eski 20'nin üstüne çıkıyor.",
        ],
      ],
      [
        'Fonksiyona sayının kopyası gider. Kılıcın güçlenmesi için yeni değeri `return` ile döndürüp `sword` içine geri yazman gerekir.',
        [
          '15 olan, fonksiyonun içindeki `power`. O da fonksiyon bitince silindi.',
          '5 sadece eklenen miktar. Kılıcın gücü baştan beri 10.',
        ],
      ],
    ],
    h: [
      [
        'Fonksiyon iyileşmeyi hesaplıyor mu? Hesapladığı sayıyla geri verdiği sayı aynı mı?',
        'İyileşmiş can `new_value` içinde duruyor. Fonksiyon ise eski canı döndürüyor, iyileşme kayboluyordu.',
        '50',
      ],
      [
        '100 canlı biri 30 hasar yiyecekti, sonuç eksi çıktı. Fonksiyona hangi sayı önce gidiyor?',
        'Fonksiyon önce canı, sonra hasarı bekliyor. Ters verince 30 canlı birine 100 vurmuş oldun ve -70 çıktı.',
        '-70',
      ],
      [
        'Kesede 10 altın vardı, 5 daha geldi. Sandıktan 20 altın çıkınca bu 15 altına ne oluyor?',
        'Sandıktan çıkan 20 altın üstüne eklenmeliydi. Tek `=` eski değeri siler ve kesedeki 15 altın uçar gider.',
        '20',
      ],
    ],
    g: [
      [
        'Şifacı oyuncuyu iyileştiriyor. `heal` canı `amount` kadar artırsın ama sonuç `max_value` değerini geçmesin.',
        'Toplam sınırı geçtiyse sınırı, geçmediyse toplamı istiyorsun. İki sayıdan hep küçük olanı veren fonksiyon hangisiydi?',
      ],
      [
        'Can iksiri 25 can versin. `drink_potion` şu an canı olduğu gibi döndürüyor, `return` satırını düzelt.',
        '`return` satırında bir hesap da yazabilirsin. Can 50 ise 75 dönmeli.',
      ],
      [
        'Dükkânda `amount` tane ok alıyorsun, tanesi `price` altın. `total_cost` toplam kaç altın ödeyeceğini döndürsün.',
        '3 ok, tanesi 10 altın olsun. Şu anki kod 13 diyor. Doğrusu kaç, hangi işlemle çıkıyor?',
      ],
      [
        '`add_score(n)` her çağrıldığında en üstteki `score` değişkeni `n` kadar artsın.',
        '`-> void` fonksiyonun bir şey döndürmediğini söyler. Burada `return` gerekmiyor, `score` değişkenini değiştirmen yeterli.',
      ],
      [
        'Zırh, gelen hasarı `armor` kadar azaltsın. Zırh ne kadar kalın olursa olsun vuruş en az 1 hasar versin. Bunu `last_damage` hesaplayacak.',
        'Vuruş 5, zırh 20 ise çıkarma -15 verir ama sonuç 1 olmalı. İki sayıdan büyüğünü seçmek işine yarar.',
      ],
    ],
  });

  YENIDEN('kosul', {
    b: {
      s: '5 canın kaldı. Ekranda hangi uyarı çıkar?',
      o: ['dikkat', 'ölüyorsun', 'İkisi de, alt alta'],
      n: [
        "5, 10'dan küçük, doğru. Ama kod önce yukarıdaki şarta bakıyor, o da tutuyor.",
        'İki ayrı [[if]] olsaydı ikisi de çıkardı. [[elif]] ise yukarıdaki tutunca atlanır.',
      ],
      a: '5 iki şarta da uyuyor. Ama kod yukarıdan aşağı bakar ve tutan ilk şartta durur. [[elif]] "yukarıdaki tutmadıysa buna bak" demek. İlk şart tuttuğu için "ölüyorsun" satırına hiç bakılmadı.',
    },
    k: `[[if]], [[elif]] ve [[else]] ile kod birkaç seçenekten birini seçer. Önce [[if]] sorulur. Tutmazsa sıradaki [[elif]] denenir. Hiçbiri tutmazsa [[else]] çalışır.

Mesela cana göre bir uyarı göstermek istiyorsun:

~~~
func warning(health: int) -> String:
    if health <= 0:
        return "dead"
    elif health < 30:
        return "critical"
    else:
        return "good"
~~~

Can 20 ise ilk şart tutmaz, ikincisi tutar ve sonuç "critical" olur. Can 80 ise ikisi de tutmaz, [[else]] çalışır. Hangi sayı gelirse gelsin bu üç bölümden sadece biri çalışır.

### Sıra neden önemli?

Canı 0 olan oyuncunun canı aynı zamanda 30'dan azdır, yani iki şarta da uyar. [[health < 30]] en üstte olsaydı ölü oyuncu için de "critical" çıkardı.

### Şart yazarken

- [[==]] eşit mi, [[!=]] farklı mı diye sorar.
- [[<]], [[>]], [[<=]] ve [[>=]] büyüklüğü karşılaştırır.
- [[and]] iki şartı birden ister. [[or]] için biri yeter. [[not]] cevabı tersine çevirir.

Tek [[=]] değer verir, [[==]] karşılaştırır.

### Sınırları dene

[[<]] ile [[<=]] arasındaki fark sadece tam sınırda görünür. [[warning(30)]] "good" verir, çünkü 30, 30'dan küçük sayılmaz. Kendi kodunda da her sınırın tam üstünü ve bir altını dene.`,
    d: `**En dar şart en üste.** [[health < 50]] önce gelirse [[health < 10]] satırına hiç sıra gelmez. Çünkü 10'dan küçük her sayı 50'den de küçüktür.

**Erken çıkış:** İç içe üç [[if]] açmak yerine olmayacak durumları baştan ele. [[return]] fonksiyonu bitirdiği için kalan satırlar çalışmaz. Aşağıdaki kod önce ölüyü, sonra manası yetmeyeni eliyor. Ateş satırına gelindiyse iki şart da sağlanmıştır.

**[[and]] ilk yanlışta durur.** Şartlara soldan sağa bakar. [[target != null and target.health > 0]] bu yüzden güvenlidir: hedef yoksa ikinci kısma hiç bakmaz. Ters yazarsan hedef yokken hata verir. Buradaki [[null]], "hiçbir şey yok" demektir. 0 bir sayıdır, [[null]] ise ortada değer olmadığını söyler.`,
    c: [
      [
        '`if` ve `elif` içinde sadece ilk tutan bölüm çalışır. Sonrakilere bakılmaz.',
        [
          '30, 10\'dan da büyük ama "yaralı" yazıldıktan sonra kalan `elif` atlanır.',
          'Önce 20 sınırına bakılıyor ve 30 orada tutuyor.',
        ],
      ],
      [
        'İki `if` birbirinden ayrı iki soru ve 80 ikisinde de tutuyor. İkincisi `elif` olsaydı sadece "koş" yazardı.',
        [
          'İkinci satır `elif` olsaydı böyle olurdu. Ayrı bir `if` ise her durumda sorulur.',
          "`else` hemen üstündeki `if` tutmazsa çalışır. 80, 20'den büyük olduğu için o tuttu.",
        ],
      ],
      [
        '`or` için birinin doğru olması yeter, `and` ikisini birden ister. Son `print` şartların dışında durduğu için hep çalışır.',
        [
          '`and` için karakterin aynı anda yerde de olması gerekirdi.',
          'Karakter yerde değil ama kanadı var. `or` için bu yeter, "zıpladı" da yazılır.',
        ],
      ],
    ],
    h: [
      [
        'Anahtarı olan biri kilitli kapıda kalıyor. Kapının açılması için iki durumun ikisi de mi gerekli?',
        'Kapı, anahtar varsa ya da zaten kilitli değilse açılır. `and` iki şartı birden ister, `or` için biri yeter.',
        'false\nfalse\nfalse',
      ],
      [
        '50 altının var, eşya da 50 altın. Karşılaştırma iki sayı eşitken ne cevap veriyor?',
        'Cebindeki para tam fiyat kadarsa da alabilmelisin. `>` eşit durumu dışarıda bırakıyordu, `>=` onu da sayar.',
        'false\nfalse',
      ],
      [
        'Yukarı tuşu yatay sayılmış. `or` işaretinin sağında tek başına ne duruyor?',
        '`or` iki yanına ayrı ayrı bakar. Tek başına `"right"` boş olmayan bir metin, yani hep doğru sayılır. Karşılaştırmayı iki tarafa da yaz.',
        'true',
      ],
    ],
    g: [
      [
        'Zindanın kapısı oyuncuya neden açılmadığını söylesin. `door`: anahtar yoksa `"locked"`, seviye 5\'ten küçükse `"low level"`, yoksa `"open"` döndürsün.',
        'Önce anahtarı sor. Anahtarı olmayan oyuncunun seviyesi 2 de olsa cevap `"locked"` olmalı.',
      ],
      [
        'Canı tam 0 olan düşman hâlâ ayakta. `is_dead`, can 0 iken de `true` döndürsün.',
        "Şu anki işaret sadece eksi canları yakalıyor. 0'ı da içine alan işaret hangisi?",
      ],
      [
        'Oyuncu 10\'dan fazla öldüyse ona yardım et: `difficulty` o zaman `"kolay"`, yoksa `"normal"` döndürsün.',
        'Tam 10 ölümde sonuç hâlâ `"normal"`, 11\'de `"kolay"` olmalı.',
      ],
      [
        'Gizlilik oyunu: muhafız seni ışıktaysan ya da koşuyorsan fark eder. Ama görünmezlik iksiri içtiysen asla. `is_noticeable` fark edilip edilmediğini döndürsün.',
        'İksir diğer iki durumu geçersiz kılıyor. Önce onu elersen geriye tek bir "ya da" sorusu kalır.',
      ],
      [
        'Hayatta kalma oyunu: hava 0 derecenin altındaysa saniyede 5, 40 derecenin üstündeyse 3 hasar alırsın. Arada hasar 0. `weather_damage` bu hasarı döndürsün.',
        'Tam 0 ve tam 40 derece hasar vermez. İşaretleri seçerken bu iki sayıyı dene.',
      ],
    ],
  });

  YENIDEN('dongu', {
    b: {
      s: 'Üç düşman doğacak, her birinin numarası ekrana yazılacak. Hangi numaraları görürsün?',
      o: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3'],
      n: [
        "Biz 1'den sayarız ama [[range(3)]] saymaya 0'dan başlar.",
        "Bu dört sayı eder. [[range(3)]] 3'e gelmeden durur.",
      ],
      a: "[[range(3)]] saymaya 0'dan başlar, 3'e gelmeden durur. Yine üç sayı var: 0, 1, 2. 1'den başlasın istersen [[range(1, 4)]] yaz. Son sayı hep dışarıda kalır.",
    },
    k: `Döngü, aynı satırları birden çok kez çalıştırır. [[for]] ile yazdığın döngünün kaç kez döneceği baştan bellidir.

Beş düşman yaratmak için aynı satırı beş kez yazmazsın, bir kez yazıp döngüye koyarsın. [[i]] her turda sıradaki değeri alır:

~~~
for i in range(3):         # 0, 1, 2
    print(i)
for i in range(1, 4):      # 1, 2, 3
    print(i)
for i in range(10, 0, -2): # 10, 8, 6, 4, 2
    print(i)
for enemy in ["spider", "bat"]:
    print(enemy)
~~~

- [[range(3)]] 0'dan başlar, 3'ten önce durur.
- [[range(1, 4)]] 1'den başlar, 4'ten önce durur.
- Üçüncü sayı adımdır. [[-2]] yazarsan ikişer ikişer geri sayar.
- Son döngü listedeki değerleri sırayla gezer.

### Son sayı da girsin istiyorsan

Bitiş sayısı hiçbir zaman döngüye girmez. 1'den 3'e kadar, 3 de dahil saymak için bitişe bir fazlasını, yani 4 yazarsın.

### Sonuç biriktirmek

Döngüyle bir toplam buluyorsan değişkeni döngüden önce aç, içeride güncelle:

~~~
var gold = 0
for coin in [5, 10, 20]:
    gold += coin
print(gold)    # 35
~~~

### Sık yapılan hata

[[var gold = 0]] satırını döngünün içine yazarsan toplam her turda sıfırlanır. Sonunda elinde sadece son para kalır.`,
    d: `Döngü hataları genelde başta ya da sonda çıkar: bir tur eksik ya da bir tur fazla. Döngüyü yazınca iki şeye bak. İlk turda [[i]] kaç, son turda kaç?

**Listeyi gezerken eleman silme.** Bir elemanı silince sağındakiler bir yer sola kayar ve biri atlanır. Aşağıdaki kod bu yüzden sondan başa gidiyor. Kayanlar zaten bakılmış olanlar olunca kimse atlanmaz.

[[range]] içindeki üç sayı şöyle: [[a.size() - 1]] son elemanın numarası. Ortadaki [[-1]] bitiş, 0 da girsin diye 0'ın bir altı. Sondaki [[-1]] ise adım, her turda bir geri gider.

**Değer mi, numara mı?** Sana sadece değer lazımsa [[for d in enemies]] yaz. Kaçıncı olduğu da lazımsa [[for i in enemies.size()]] kullan.`,
    c: [
      [
        '`range(1, 4)` son değeri içermez: 1 + 2 + 3 = 6.',
        [
          '4 de toplansaydı 10 olurdu. `range` bitiş sayısına gelmeden durur.',
          '3, döngünün kaç kez döndüğü. Burada turlar sayılmıyor, `i` değerleri toplanıyor.',
        ],
      ],
      [
        'Dıştaki döngünün her turunda içteki baştan sona 4 kez döner. 3 satır × 4 sütun, 12 kutu. Harita döşerken de bu yapı kullanılır.',
        [
          "3 ile 4'ü toplamışsın. İçteki döngü her satır için yeniden başlıyor.",
          '4 × 4 olması için dört satır gerekirdi. `range(3)` üç satır verir.',
          'Bu sadece bir satırdaki kutular. Üç satır var.',
        ],
      ],
      [
        "0'dan başlar, 5'er gider, 20'ye gelince durur. Bitiş sayısı döngüye girmez.",
        ['20 bitiş sayısı, döngü ona gelmeden durur.', 'İlk sayı 0. Adım ancak ilk turdan sonra eklenir.'],
      ],
    ],
    h: [
      [
        '1, 2, 3 ve 4 çarpılıyor ama sonuç 0. Çarpma hangi sayıyla başlıyor?',
        "0 ile neyi çarparsan çarp 0 kalır. Toplarken 0'dan, çarparken 1'den başla.",
        '0',
      ],
      [
        'Sadece ilk vuruş sayılmış. Döngüyü ikinci tura geçmeden ne bitiriyor?',
        '`return` döngünün içinde kalınca fonksiyon ilk turda biter ve sadece 5 döner. Bir tab geri çekince döngü sonuna kadar çalışır.',
        '5',
      ],
      [
        '12 yıldız dört bölüm eder. `level` hangi sayıları alıyor, tek tek say.',
        '`range(1, 5)` 1, 2, 3, 4 verir, beşinci bölüm atlanır. Son sayı da girsin istiyorsan bitişi bir fazla yaz.',
        '12',
      ],
    ],
    g: [
      [
        "Çift numaralı odalarda sandık var. `count_even(n)`: 1'den n'e kadar (n dahil) kaç çift sayı olduğunu döngüyle saysın. Mesela 10 için 5.",
        "2'ye bölününce kalanı 0 olan sayı çifttir. Kalanı `%` verir.",
      ],
      [
        '`health_bar(n)` canın kadar `#` koysun: `health_bar(5)` → `"#####"`. Döngü şimdilik hep 3 kez dönüyor, onu düzelt.',
        'Döngünün kaç kez döneceğini parantezdeki sayı belirliyor. Can kaçsa o kadar dönmeli.',
      ],
      [
        'Zehir ilk tur 1 hasar verir, sonra her tur ikiye katlanır (1, 2, 4, 8…). `poison(turn_count)` o turdaki hasarı döndürsün.',
        '1. turda hiç katlanmıyor, 4. turda üç kez katlanıyor. Katlama sayısı tur sayısından kaç eksik?',
      ],
      [
        "`n` düşmanı yan yana diz: ilki x = 100'de, her sonraki 50 piksel sağda. `places(3)` → `[100, 150, 200]`.",
        "`range(n)` 0'dan başlar. `i` 0 iken 100, 1 iken 150 çıkaran hesabı bul.",
      ],
      [
        "Canı 20'nin altına düşen düşman korkup kaçıyor. `escaping(healths)` kaç düşmanın kaçtığını saysın.",
        'Burada `range` gerekmiyor, listedeki canları doğrudan gezebilirsin. Canı tam 20 olan kaçmaz.',
      ],
    ],
  });

  YENIDEN('while', {
    b: {
      s: 'Oyuncu zehirlendi, canı bitene kadar yanacak. [[while]] "şart doğru oldukça tekrarla" demek. Oyunu açtın ve ekran dondu! Neden?',
      o: [
        'Can hiç azalmadığı için döngü bitmiyor',
        'Can 10 olduğu için döngü hiç başlamıyor',
        'Yazılar çok hızlı çıktığı için görünmüyor',
      ],
      n: [
        "10, 0'dan büyük olduğu için şart tutuyor ve döngü başlıyor. Hiç başlamasaydı oyun donmazdı.",
        'Yazılar hızlı çıksa da döngü biter, oyun devam ederdi. Bu döngüyü bitirecek bir şey var mı?',
      ],
      a: 'Döngü her turda "can 0\'dan büyük mü?" diye soruyor. Can hep 10, o yüzden döngü hiç bitmiyor. Godot da ekranı çizmeye sıra bulamıyor. Döngünün içinde canı azaltan bir satır olmalı.',
    },
    k: `[[while]], şart doğru olduğu sürece dönen bir döngüdür. Kaç tur döneceğini baştan bilmiyorsan bunu kullanırsın.

Mesela silahta 7 mermi var ve her atış 2 mermi harcıyor. Kaç kez ateş edebilirsin?

~~~
var bullet = 7
var shots = 0
while bullet >= 2:
    bullet -= 2
    shots += 1
print(shots)  # 3
~~~

Mermi sırayla 5, 3 ve 1 olur. 1 mermi bir atışa yetmediği için şart tutmaz ve döngü durur. Üç tur döndüğü için sonuç 3.

### Şarta ne zaman bakılıyor?

[[while]] şarta her turun başında bakar, ilk turdan önce de. Silahta baştan hiç mermi yoksa döngünün içine girilmez ve sonuç 0 kalır.

### Turu ya da döngüyü kesmek

- [[break]] döngüden hemen çıkar.
- [[continue]] o turu bırakıp sıradakine geçer.

### Sık yapılan hata

Döngünün içinde şartı değiştiren bir satır olmalı. Yukarıdaki örnekte bu satır [[bullet -= 2]]. Onu silersen mermi hep 7 kalır, döngü bitmez ve oyun donar.

### Döngü beklemez

Bütün turlar aynı karede, bir anda döner. Bu örnek üç atışı arka arkaya sayar, aralarında zaman geçmez. Atışların arasında süre geçsin istiyorsan bir sayaç gerekir.`,
    d: `**[[for]] mu, [[while]] mı?** Tur sayısı belliyse [[for]], bir şey **olana kadar** sürecekse [[while]] kullan.

**Oyunda [[while]] ile bekleme.** [[while not door_open: pass]] yazarsan Godot o kareyi bitiremez ve oyun donar. Beklemek için ya [[_process]] içinde her karede sorarsın ya da ileride göreceğin [[await]] komutunu kullanırsın.

**Deneme sınırı koy.** Haritada rastgele boş bir yer aradığını düşün. "Bulana kadar dene" dersen, harita doluysa döngü hiç bitmez. Aşağıdaki kod aradığını bulunca duruyor, bulamazsa da en fazla 100 kez deniyor. Döngüden sonra [[found]] değerine bakarsan hangi sebeple durduğunu anlarsın.`,
    c: [
      [
        '20 → 10 → 5 → 2 → 1. İki tam sayı bölündüğü için 5 / 2 = 2 olur. Döngü 4 kez döner.',
        [
          'Beş sayı görüyorsun ama ilki başlangıç. Aradaki bölmeleri say.',
          '`x` 2 olunca şart hâlâ tutuyor, bir bölme daha yapılıyor.',
        ],
      ],
      [
        'Asansör 4. kata gelince `break` döngüyü o anda keser. Altındaki `print` satırına sıra gelmez.',
        [
          '`break`, "Kat 4" yazılmadan önce çalışıyor.',
          'Kat numarası her turda yazdırılmadan önce 1 artıyor, ilk yazılan 1.',
        ],
      ],
      [
        '`while` şarta daha ilk turdan önce bakar. Depo boşsa içeri hiç girmez ve araba yerinden kıpırdamaz.',
        [
          "Bir tur dönmesi için yakıtın 0'dan büyük olması gerekirdi. Şarta tur başlamadan bakılıyor.",
          'Kodda yolu azaltan bir satır yok, `path` ya artar ya da aynı kalır.',
        ],
      ],
    ],
    h: [
      [
        'Döngünün bitmesi için canın düşmesi gerek. Bir tur sonra `health` kaç oluyor?',
        '`health - 3` hesaplanıyor ama sonuç hiçbir yere yazılmıyordu. Can hiç azalmadığı için döngü sonsuza kadar sürüyordu.',
        'HATA:Çok fazla adım (3.000.000) — sonsuz döngü ya da çok yavaş bir algoritma olabilir.',
      ],
      [
        'Yürüyüş 2. adımda bitmiş. Tuzağa gelince bütün döngü mü durmalı, sadece o tur mu atlanmalı?',
        '`break` bütün yürüyüşü bitirir. Tek bir turu atlayıp devam etmek istiyorsan `continue` yaz.',
        'Adım 1\nAdım 2',
      ],
      [
        '60 mana üç büyüye yeter. İki büyüden sonra kaç mana kalıyor ve o sayı şarta uyuyor mu?',
        'Elinde tam 20 mana kalınca bir büyü daha yapabilirsin. `>` bu durumu dışarıda bırakıyordu, `>=` onu da sayar.',
        '2',
      ],
    ],
    g: [
      [
        'Yeni kılıç için para biriktiriyorsun. `days_needed`: elinde `coins` para var, her gün `earnings` kadar ekleniyor. `target` paraya kaç günde ulaşılır? `while` kullan.',
        'Para hedeften az olduğu sürece bir gün daha geçiyor. Hedefe baştan ulaşmışsan cevap 0.',
      ],
      [
        'Tüfek her atışta 3 mermi yakıyor ama kod 1 mermi düşüyor. `shots_needed(9)` 3 olmalı.',
        'Döngünün şartı doğru. Bir turda mermiyi kaç azaltıyor?',
      ],
      [
        'Yarış başlıyor: `countdown(3)` → `[3, 2, 1]`. `while` ile `n` 0 olana kadar listeye ekle.',
        'Her turda iki iş var: `n` listeye giriyor, sonra bir azalıyor. Sırayı ters kurarsan 3 kaybolur.',
      ],
      [
        'Eski ekran kartları resimleri 1, 2, 4, 8, 16… boyutlarında ister. `texture_size(n)`, `n` piksellik resmin sığdığı en küçük boyutu döndürsün.',
        "1'den başlayıp resim sığana kadar ikiye katla. `n` tam 8 ise cevap da 8 olmalı.",
      ],
      [
        'Kuyuya düştün. Her tur 5 metre tırmanıyorsun, tepeye varamadıysan 2 metre geri kayıyorsun. `turns_needed(depth)` kaç turda çıkacağını döndürsün.',
        "Kaymadan önce tepeye varıp varmadığına bak. 8 metrelik kuyuda ikinci turda 3 metreden 8'e çıkarsın ve biter.",
      ],
    ],
  });

  YENIDEN('intfloat', {
    b: {
      s: "Oyuncunun 60 canı vardı, 45'i kaldı. Can çubuğu yüzde kaç dolu? Ekranda ne yazar?",
      o: ['0', '75', '0.75'],
      n: [
        'Hesap makinesi 75 der. Ama burada iki tam sayı bölünüyor ve virgülden sonrası gidiyor.',
        '0.75, bölmenin gerçek sonucu. Kod onu tutmuyor, üstelik sonra bir de 100 ile çarpıyor.',
      ],
      a: 'İki tam sayıyı bölersen GDScript virgülden sonrasını atar. 45 / 60 aslında 0.75, ama burada 0 oldu. 0 çarpı 100 de 0. Hata mesajı da çıkmaz, o yüzden bulması zordur.',
    },
    k: `GDScript'te iki tür sayı var. [[int]] tam sayıdır: 5, -2. [[float]] ondalıklı sayıdır: 5.0, 0.25.

Çantadaki iksirleri saymak için tam sayı yeter. Can çubuğunun ne kadar dolu olduğunu bulmak için ise ondalıklı sayı gerekir.

**İki int'i bölersen sonuç da int olur** ve virgülden sonrası atılır:

~~~
print(7 / 2)         # 3
print(7 / 2.0)       # 3.5
print(float(7) / 2)  # 3.5
print(1 / 4 * 100)   # 0
~~~

- İlk satırda iki taraf da int olduğu için 3.5'in yarımı gitti.
- İkinci ve üçüncü satırda taraflardan biri float, sonuç tam çıktı.
- Son satırda [[1 / 4]] daha baştan 0 oldu. 100 ile çarpmak bunu değiştirmedi.

### Bölmeden önce çevir

Hız, süre ya da yüzde hesaplarken bir tarafı bölmeden önce float yap. Sayıyı kendin yazıyorsan [[2]] yerine [[2.0]] yaz. Değişkense [[float(x)]] kullan.

### Sık yapılan hata

[[float(7 / 2)]] işe yaramaz. Önce parantezin içi hesaplanır ve 3 çıkar, sonra bu 3.0 olur. Atılan yarım geri gelmez. [[float(7) / 2]] ise 3.5 verir, çünkü çevirme bölmeden önce yapılır.`,
    d: `**Float'ları [[==]] ile karşılaştırma.** Bilgisayar 0.1 gibi bazı ondalıklı sayıları tam tutamaz, çok yakın bir sayı saklar. Bu yüzden eşit görünen iki float için "eşit değil" cevabı alabilirsin. Yerine [[is_equal_approx(a, b)]] kullan, küçük farkları görmezden gelir.

Parayı ve adetleri de int tut. Altını 0.1'er 0.1'er biriktirirsen bir gün ekranda 9.999999 görebilirsin.

**[[%]] bölmeden kalanı verir** ve oyunlarda çok işe yarar:

- [[i % 2]] sayının tek mi çift mi olduğunu söyler.
- [[i % width]] haritada kaçıncı sütunda olduğunu verir.
- [[(i + 1) % n]] listenin sonuna gelince başa döner.

Aşağıdaki son satır 13 eşyayı beşerli gruplara ayırıyor. 2 grup oluyor, 3 eşya artıyor.`,
    c: [
      [
        'İki int bölününce küsurat atılır. Taraflardan biri float olunca sonuç da float olur.',
        [
          'İlk satırda iki sayı da tam sayı, yarım atılıyor.',
          'Tam sayı bölmesi yukarı yuvarlamaz, virgülden sonrasını atar.',
        ],
      ],
      [
        '4 slot var: 0, 1, 2, 3. Son slottan ilerleyince 4 % 4 = 0 olur ve silah seçimi başa döner.',
        [
          "4, sadece parantezin sonucu. Sonra 4'e bölümden kalan alınıyor.",
          "Slotlar 0'dan sayılıyor, başa dönünce ilk numara 0.",
        ],
      ],
      [
        '0.5 float olduğu için sonuç da float çıkar. `int()` yuvarlamaz, virgülden sonrasını atar.',
        ["`int()` 4.5'i 5'e yuvarlamaz, 4 bırakır.", "İlk satırda `damage` daha int'e çevrilmedi, 4.5 yazılır."],
      ],
    ],
    h: [
      [
        "4 canın 1'i duruyor ama çubuk bomboş. Bölünen iki sayının türü ne?",
        '1 ve 4 int olduğu için bölme 0 veriyor, can çubuğu da boş görünüyordu. Birini float yapınca 0.25 çıkar.',
        '0',
      ],
      [
        'Kritik vuruş normal vuruşla aynı çıkmış. Hasar gerçekte hangi sayıyla çarpılıyor?',
        '`int(1.5)` 1 eder, yani kritik vuruş normal vuruşla aynı kalır. Önce çarp, tam sayıya en son çevir.',
        '20',
      ],
      [
        '135 saniyede 15 dakika olamaz. `/` ile `%` ayrı ayrı neyi buluyordu?',
        '`/` kaç tam dakika sığdığını, `%` geriye kaç saniye kaldığını verir. Dakika için de `%` kullanılmıştı.',
        '15 dk 15 sn',
      ],
    ],
    g: [
      [
        'Ekrana can çubuğu çizeceksin. `bar_width`: çubuk tam canda `pixels` genişliğinde, can azaldıkça aynı oranda kısalıyor. Kaç pikselin dolu olacağını hesapla, `int()` ile tam sayıya çevir.',
        'Önce canın `max_value` değerine oranını bul. Bu oran 0 ile 1 arasında bir sayı, küsuratı kaybolmasın.',
      ],
      [
        'Kalkan kalkınca hasarın yarısı geçiyor. `block` 7 hasar için 3.5 vermeli ama kod 3.0 veriyor. Bölmeyi düzelt.',
        'Şu an iki tam sayı bölünüyor. Birini ondalıklı yazman yeter.',
      ],
      [
        "Çantada her satırda 5 kutu var, kutular 0'dan sayılıyor. `column(i)`, `i` numaralı kutunun satırda kaçıncı olduğunu döndürsün. 5. kutu yeni satırın başı, yani 0.",
        "7 numaralı kutunun sırası 2. 7'yi 5'e bölünce 2 neye denk geliyor?",
      ],
      [
        'Bir şarjör 12 mermi alıyor. `magazine(bullet)` kaç şarjörü ağzına kadar doldurabileceğini döndürsün.',
        'Yarım kalan şarjör sayılmıyor. İki tam sayıyı bölünce olan şey bu kez işine yarar.',
      ],
      [
        'Dükkânda indirim var. `discounted(price, percent)` yeni fiyatı döndürsün: 50 altınlık eşya yüzde 20 indirimle 40 altın. Şu anki kod hiç indirim yapmıyor.',
        'Parantezin içi 20 için kaç çıkıyor? Bölmeyi çarpmadan sonraya bırakmayı dene.',
      ],
    ],
  });

  YENIDEN('metin', {
    b: {
      s: 'Oyuncunun canını ekrana yazmak istiyorsun. Bu iki satır çalışınca ne olur?',
      o: ['Hata verir, hiçbir şey yazmaz', 'Can: 5 yazar', 'Can: health yazar'],
      n: [
        'İstediğin bu ama [[+]] sayıyı kendiliğinden yazıya çevirmez.',
        "[[health]] tırnaksız olduğu için adı yerine içindeki 5 kullanılır. Sorun o 5'in sayı olması.",
      ],
      a: '[[+]] iki sayıyı toplar, iki yazıyı da birleştirir. Ama biri yazı biri sayı olunca hata verir. Önce sayıyı yazıya çevir: [[str(5)]] sana [["5"]] verir.',
    },
    k: `Yazıların tipi [[String]]'dir ve tırnak içinde yazılır. İki yazıyı [[+]] ile birleştirebilirsin. Yazıyla sayıyı ise birleştiremezsin, [["Can: " + 5]] **hata verir**.

Can göstergesini düşün. "Can" yazısı hep aynı kalıyor, yanındaki sayı değişiyor. İkisini bir araya getirmenin iki yolu var:

~~~
var health = 45
print("Can: " + str(health))     # Can: 45
print("Dalga %d / %d" % [3, 8])  # Dalga 3 / 8
print("Hız: %.1f" % 3.456)       # Hız: 3.5
~~~

İlk satırda [[str()]] sayıyı yazıya çeviriyor, [[+]] da iki yazıyı birleştiriyor. Diğer satırlarda [[%]], sayıları yazının içindeki yerlerine koyuyor.

### Yazının içindeki işaretler

Bu işaretler oraya ne geleceğini söyler:

- [[%d]] tam sayı.
- [[%s]] herhangi bir değer, çoğunlukla yazı.
- [[%.1f]] virgülden sonra tek basamaklı sayı.

### Birden çok değer

Birden çok değer vereceksen hepsini köşeli parantezin içine yaz. Değerler yazıda görünecekleri sırayla yerleşir. Örnekte 3 ilk [[%d]] yerine, 8 ikincisinin yerine geldi.

### Sık yapılan hata

Yazıdaki işaret sayısı ile verdiğin değer sayısı aynı olmalı. İki [[%d]] yazıp tek değer verirsen Godot hata verir.`,
    d: `**Yazının kendisi değişmez.** [[name.to_upper()]] elindeki yazıya dokunmaz, büyük harfli **yeni bir yazı** verir. Onu bir yere koymazsan kaybolur. Aşağıdaki kodda [["orc"]] bu yüzden küçük kaldı.

**Sayıları hizalamak:** [[%03d]] 7'yi 007 yapar, yani eksik haneleri baştan sıfırla doldurur. Süre sayaçları ve skor tabloları böyle yazılır. Aşağıda [[%02d]] sayesinde 125 saniye 02:05 olarak görünüyor.

**Oyuncunun gördüğü adla kodun kullandığı adı ayır.** Kodda [[if name == "Kılıç"]] yazarsan, oyunu İngilizceye çevirince çalışmaz. Kod hep [["sword"]] adına baksın, ekranda çevirisi görünsün.`,
    c: [
      [
        '`%s` ve `%d` köşeli parantezdeki değerlerle sırayla dolar: önce "Slime", sonra 3.',
        [
          'Bu işaretler ekrana yazılmaz, yerlerine değerler gelir.',
          '`name` tırnaksız, bu yüzden adı yerine içindeki "Slime" kullanılır.',
        ],
      ],
      [
        'Yazılarda `+` yan yana yapıştırır, sayılarda toplar. `str(5)` artık yazı olduğu için o da yapışır.',
        [
          'Tırnak içindeki "5" ve "3" yazı sayılır, toplanmaz.',
          '`str(5)` sayıyı yazıya çevirdi. Son satırda da iki yazı birleşiyor.',
        ],
      ],
      [
        '`%04d` sayıyı baştan sıfırla dört haneye tamamlar, atari skorları gibi. `%.1f` virgülden sonra tek hane bırakır.',
        [
          'Yazının içindeki 04 ve .1 bir işe yarıyor: biri haneleri doldurur, öteki virgülden sonrasını kısaltır.',
          'Sıfırlar başa eklenir. Sona eklenseydi skor değişirdi.',
          'Virgülden sonrası tamamen atılmaz, `.1` bir hane bırakır.',
        ],
      ],
    ],
    h: [
      [
        'Hata mesajını oku: yazıyla sayı birleştirilmek isteniyor. Hangi değişken yazı, hangisi sayı?',
        'Yazıyla sayı `+` ile birleşmez. Puanı önce `str()` ile yazıya çevirmek gerekir.',
        'HATA:Geçersiz işlem: String + int — metni sayıyla birleştirmek için str(sayı) kullan.',
      ],
      [
        'Yazının içinde kaç tane boş yer var, kaç değer verilmiş?',
        'İki tane `%d` iki değer ister. Birden fazla değeri köşeli parantez içinde sırayla verirsin, burada 30 unutulmuş.',
        'HATA:Biçim metninde değerden fazla % yer tutucusu var',
      ],
      [
        'Hız 4.5 iken ekranda 4 görünüyor. `%d` hangi tür sayılar içindi?',
        '`%d` tam sayı içindir, küsuratı sessizce atar. Ondalıklı sayılar için `%.1f` kullan.',
        'Hız: 4',
      ],
    ],
    g: [
      [
        'Yarış oyununda süre göstereceksin. `duration` saniyeyi `"2:05"` biçiminde döndürsün. `%02d` sayıyı iki haneye tamamlar.',
        '`"2:05"` 125 saniye eder. Dakikayı bölme, kalan saniyeyi `%` işlemi bulur.',
      ],
      [
        'Köylü oyuncuyu adıyla karşılasın: `greeting("Ece")` → `"Selam, Ece!"`. Şu an herkese "ad" diyor.',
        'Tırnak içindeki `ad` sadece bir yazı. Onun yerine fonksiyona gelen adı koy, virgül ve ünlem kalsın.',
      ],
      [
        'Ganimet yazısı: `loot(340)` → `"+340 altın"`.',
        '`n` bir sayı, yazıya öyle eklenmez. Sonucun başındaki `+` ise yazının bir parçası.',
      ],
      [
        'Kayıt dosyaları listede düzgün sıralansın diye numara hep üç hane olsun: `save_name(7)` → `"kayit_007"`.',
        'Sayının başına kendin sıfır eklersen 42 için de eklemen gerekir. Haneleri dolduran işaret bunu senin yerine yapar.',
      ],
      [
        'Altyazıda konuşanın adı büyük harf: `subtitle("kral", "Kaç!")` → `"KRAL: Kaç!"`. Büyük harf için `who.to_upper()` işini görür.',
        'Araya iki nokta ve bir boşluk gelmeli. Sadece konuşanın adı büyüyor, sözü aynı kalıyor.',
      ],
    ],
  });

  YENIDEN('match', {
    b: {
      s: "Karakteri 10 piksel yukarı almak istedin ve y'ye 10 ekledin. Karakter aşağı indi! Neden?",
      o: ['Ekranda y aşağı doğru büyüyor', 'y sağa sola gitmek için kullanılıyor', 'Yerçekimi 10 pikseli hemen yuttu'],
      n: [
        'Sağa sola gitmek için x kullanılır. y ile oynadığın için karakter dikey hareket etti.',
        'Bu satır konumu doğrudan değiştiriyor. Yerçekimi olmasa da karakter 10 piksel aşağı inerdi.',
      ],
      a: "Godot'da ölçüm ekranın sol üst köşesinden başlar. Sağa gittikçe x, aşağı indikçe y büyür. Yukarı çıkmak için y'den çıkarman lazım. Zıplarken eksi sayı kullanman da bundandı.",
    },
    k: `[[match]], bir değere bakar ve ona uyan bölümü çalıştırır. Aynı değişken için alt alta çok [[elif]] yazacaksan [[match]] daha kolay okunur.

Mesela hasar silaha göre değişsin:

~~~
match weapon:
    "sword":
        damage = 10
    "bow", "slingshot":
        damage = 6
    _:
        damage = 1
~~~

Silah [["sword"]] ise hasar 10 olur. Yay ya da sapan ise 6. Virgülle ayırdığın değerler aynı bölümü paylaşır. [[_]] ise "başka ne gelirse" demek.

### Hangi bölüm çalışır?

Godot yukarıdan aşağıya bakar ve uyan ilk bölümü çalıştırıp çıkar. [[_]] her şeye uyduğu için onu en sona yaz. Üste koyarsan altındakilere hiç sıra gelmez.

### Vector2 ile yönler

[[Vector2]] bir yönü ya da konumu tutar, içinde x ve y vardır. Sık kullanılan yönler hazır gelir:

- [[Vector2.LEFT]] (-1, 0), [[Vector2.RIGHT]] (1, 0)
- [[Vector2.UP]] (0, -1), [[Vector2.DOWN]] (0, 1)
- [[Vector2.ZERO]] (0, 0)

Godot'da **y aşağı doğru artar**. Yukarının eksi olması bundan.

### Sık yapılan hata

[[match]] yazıyla sayıyı eşit saymaz. [["2"]] geldiğinde [[2]] bölümü çalışmaz. Büyük ve küçük harf de fark eder: [["Sword"]] ile [["sword"]] iki ayrı yazıdır.`,
    d: `**Hangisini ne zaman kullanırsın?**

- Bir aralık soruyorsan [[if]]: [[health < 30]].
- Belli değerlere göre farklı işler yapacaksan [[match]].
- Sadece farklı bir sayı lazımsa Dictionary: [[PRICE[kind]]].

**[[_]] bölümünü hep yaz.** Yarın yeni bir silah ekleyip burayı unutabilirsin. [[_: push_warning("bilinmeyen silah")]] yazarsan Godot seni uyarır.

**Çapraz hız:** Sağ ile yukarıyı toplarsan [[(1, -1)]] çıkar. Bunun uzunluğu yaklaşık 1.41'dir, yani aynı hızla çarparsan karakter çaprazda %41 daha hızlı gider. [[normalized()]] yönü koruyup uzunluğu 1 yapar. Sadece [[Vector2.ZERO]] olduğu gibi kalır, çünkü onun bir yönü yok.`,
    c: [
      [
        '`match` uyan ilk bölümü çalıştırır ve çıkar. Alt çizgi sadece hiçbiri uymazsa çalışır.',
        [
          '`_` her seferinde çalışmaz. Yay için bir bölüm bulununca ona sıra gelmez.',
          'İlk bölüm kılıç ve balta için, elimizde yay var.',
        ],
      ],
      [
        '"E" ile "e" farklı yazılar, hiçbir bölüm uymaz. `_` bölümü de olmadığı için `match` sessizce geçilir.',
        [
          'Gelen harf büyük "E", bölümde ise küçük "e" yazıyor.',
          'Eşya alınmadı, harfler uymuyor. Son `print` ise `match` dışında olduğu için hep çalışır.',
          '"q" bölümü sadece "q" gelince çalışır, "E" ona da uymuyor.',
        ],
      ],
      [
        "Godot'da y aşağı doğru büyür, `Vector2.UP` ise (0, -1). Yukarı çıkınca y azalır.",
        [
          "60 aşağı inince çıkardı. `Vector2.UP` y'yi azaltır.",
          '"up" bölümü çalışıyor ve konumu 10 piksel değiştiriyor.',
        ],
      ],
    ],
    h: [
      [
        '`match` yukarıdan aşağıya bakıyor. "potion" geldiğinde uyan ilk bölüm hangisi?',
        '`_` her şeye uyar. En üstte durursa alttaki bölümlere hiç sıra gelmez. Ya en sona al ya da yerine belirli bir değer yaz.',
        '0',
      ],
      [
        'Klavyeden "2" geldi ama ona uyan bölüm bulunamadı. İki bölümün yazılışını karşılaştır.',
        'Klavyeden gelen tuş yazıdır: `"2"`. Bölümde ise sayı olan 2 duruyordu. `match` türe de bakar, bu ikisini eşit saymaz.',
        '?',
      ],
      [
        'Yukarı ile aşağı aynı yönü döndürüyor. Ekranda y hangi yöne doğru büyüyordu?',
        'Yukarı çıkmak için y eksi olmalı. Matematik dersindeki eksenin tersi olduğu için bunu karıştırmak kolaydır.',
        '(0.0, 1.0)',
      ],
    ],
    g: [
      [
        'Oyuncu sersemledi, bastığı yönün tersine gidiyor. `opposite`: `"left"` ↔ `"right"`, `"up"` ↔ `"down"`. Bilinmeyen yönde `""` döndür.',
        'Dört yön için dört bölüm gerekiyor. Hiçbiri uymazsa alttaki `return ""` zaten çalışır.',
      ],
      [
        '`bullet(weapon)` tabancayı biliyor, pompalıyı bilmiyor. `"shotgun"` için 6 döndüren bir bölüm ekle.',
        '`"pistol"` bölümünü örnek al. Yeni bölüm onunla aynı hizada başlamalı.',
      ],
      [
        'Eşyanın rengi kaç yıldız ettiğini söylesin. `stars`: `"gray"` ve `"white"` 1, `"blue"` 3, `"gold"` 5, başka renk 0.',
        'Gri ve beyaz aynı sonucu veriyor. İkisini tek bölümde virgülle yazabilirsin.',
      ],
      [
        'Zemin hızı değiştirsin. `ground_speed`: `"ice"` üstünde hız 1.5 katı, `"mud"` içinde yarısı, diğer zeminlerde aynı.',
        'Diğer zeminler için `return speed` hazır. Ondan önce iki zemine bakman yeterli.',
      ],
      [
        'Merdivendesin: `"w"` 16 piksel yukarı, `"s"` 16 piksel aşağı götürsün. Başka tuşta yerinde kal. `climb` yeni konumu döndürsün.',
        '`Vector2.UP` tek piksellik bir yön, sana 16 piksel lazım. Bulduğun hareketi şimdiki konuma ekle.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
