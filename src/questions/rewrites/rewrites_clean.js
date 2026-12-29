/* rewrites_clean.js — yeni dille yazılmış ders metinleri, biçimi rewrites.js başında. */
(function (root) {
  'use strict';
  const YENIDEN = root.YENIDEN;

  YENIDEN('soz', {
    b: {
      s: 'Oyununun sözü "Işığın bitmeden mağaradan kaç". Bir arkadaşın üç fikir verdi ama sadece birine yer var. Hangisini seçersin?',
      o: [
        'Işık azaldıkça karanlıkta gözler belirsin',
        'Mağarada çiftlik kurulabilsin',
        'Kahramanın 30 farklı şapkası olsun',
      ],
      n: [
        'Ekin büyüsün diye beklemek gerekir. Söz ise oyuncuya kaçmasını söylüyor.',
        'Şapka takınca kaçış değişmez. Ama 30 şapkayı çizmek günlerini alır.',
      ],
      a: 'Karanlıkta beliren gözler oyuncuyu daha hızlı kaçırır, tam bu oyuna göre. Çiftlik oyuncuyu durdurur. Şapkalar ise oyunu değiştirmez, sadece senin zamanını alır.',
    },
    k: `Oyunun sözü, oyuncuya ne yaşatacağını anlatan tek bir cümledir. Yeni bir fikir geldiğinde bu cümleye uyup uymadığına bakarsın.

Bu dersteki oyunun sözü "Işığın bitmeden çöken mağaradan kaç". Cümle oyuncunun amacını da hissedeceği baskıyı da söylüyor. Mağara için 14 fikir birikti. Hepsi güzel ama hepsini yapmaya kalkarsan oyun yıllar sürer, belki de hiç bitmez. Söze uymayan fikri silmek zorunda değilsin, onu başka bir oyunda kullanabilirsin.

### Bir fikir kodda nasıl duruyor?

Her fikir bir sözlük:

- [[idea["name"]]]: fikrin adı.
- [[idea["days"]]]: tahminen kaç gün süreceği.
- [[idea["feel"]]]: oyuncuya ne hissettireceği, mesela [["dark"]].
- [[idea["must"]]]: [[true]] ise bu olmadan oyun bitmiş sayılmaz. Başlangıç ekranı ve yeniden başlama böyledir.

### Listede var mı?

Bir şeyin listede olup olmadığını [[in]] ile sorarsın. Sonuç [[true]] ya da [[false]] olur:

~~~
var bag = ["torch", "potion"]
print("potion" in bag)    # true
print("sword" in bag)     # false
~~~

### Günleri doldurmak

Zorunlu işler ne olursa olsun yapılacak, bu yüzden önce onların günlerini ayır. Söze uyan fikirler kalan günleri paylaşır. İşler çoğu zaman tahminden uzun sürdüğü için her tahmin [[SLACK]] ile çarpılıyor. [[SLACK]] 1.5 iken 4 gün dediğin iş plana 6 gün olarak girer.

Kalan günlere iki fikirden sadece biri sığıyorsa her birini oyundan çıkarılmış düşün. Hangisi yokken oyuncu önemli bir kararı artık veremiyor?`,
    c: [
      [
        '`feel` önce "fight", sonra "dark" oluyor. Söz listesinde sadece "dark" var. Kılıç fikri bir sonraki oyunu bekleyecek.',
        [
          '"fight" `PROMISE` içinde yok, ilk satır true olamaz.',
          'Cevapların yeri karışmış. Döngü önce "fight" için soruyor.',
        ],
      ],
    ],
    h: [
      [
        'Plan 10 günlük ve 8 günü dolu. Kod, yeni işin kaç gün sürdüğüne bakıyor mu?',
        '8 gün doluydu, yeni iş 5 gün. Kontrol yeni işin süresini hiç hesaba katmıyordu, plan 13 güne çıkıyordu.',
        'true',
      ],
    ],
    g: [
      [
        'Takvime gerçekçi bir süre yazacaksın. `real_days` içindeki `days` tahminlerin listesi. Her birini `slack` ile çarp ve toplamı döndür.',
        '`days.size()` listede kaç iş olduğunu söyler, işlerin kaç gün sürdüğünü söylemez. Listeyi tek tek gezmen gerekiyor.',
      ],
    ],
    s: {
      s: 'Oyununun sözü "gizlice gez, kimseye görünme". Dört iş var, her biri bir hafta sürüyor. Ama sadece üç haftan kaldı. Hangisini çıkarırsın?',
      o: [
        'Düşmanı uzaktan bayıltan susturuculu tabanca',
        'Düşmanın seni duyduğunu gösteren işaret',
        'Yakalanınca bir saniyede yeniden başlama',
        'İçine saklanılan dolaplar',
      ],
      n: [
        'O olmadan oyuncu neden yakalandığını anlamaz.',
        'Gizlilik oyununda çok yakalanırsın. Her seferinde uzun uzun beklemek denemeyi bıraktırır.',
        'Dolap tam sözün istediği şey: görünmeden durmak.',
      ],
      a: 'Tabanca gizlilik oyunlarına yakışır gibi durur. Ama bütün düşmanları bayıltabilen oyuncunun saklanması gerekmez.',
    },
    kav: {
      ne: 'İlk sürüme neyin girip neyin girmeyeceği (scope).',
      ara: 'Sevdiğin küçük bir oyunda olmayan bir şey bul. Eklenseydi oyun daha iyi mi olurdu, yoksa başka bir oyuna mı dönüşürdü?',
    },
  });

  YENIDEN('erken', {
    b: {
      s: 'Canın 80, mermin 0. Tetiğe basıyorsun. Ekranda ne yazar?',
      o: ['Sadece "bitti"', '"mermi yok", sonra "bitti"', '"ateş", sonra "bitti"'],
      n: [
        'Öyle olmalıydı. Ama [[else]] hangi [[if]] ile aynı hizada, bir bak.',
        'Ateş için [[bullet > 0]] olmalı, sende hiç mermi yok.',
      ],
      a: '[[else]] dıştaki [[if]] ile aynı hizada, yani mermiye değil cana bakıyor. "mermi yok" yazısını sadece ölüler görüyor! Önce sorunları tek tek sorup çıkarsan böyle bir karışıklık olmaz.',
    },
    k: `Early return, bir engel görünce fonksiyondan hemen çıkmaktır. Baştaki bu kontrollere guard clause da denir.

Oyuncunun balık tutması için üç şart olsun: su kenarında olmalı, oltası olmalı ve çantasında yer olmalı. Şartları iç içe yazarsan asıl iş en içeride kalır:

~~~
func fish(o):
    if o.near_water:
        if o.has_rod:
            if o.free_slots > 0:
                throw_line()
~~~

Buraya bir [[else]] eklediğinde hangi [[if]] için olduğunu girintiye bakıp bulman gerekir. Yanlış hizaya yazarsan oyuncu yanlış mesajı görür.

### Şartları ters çevirmek

Her engeli ayrı sor ve engel varsa [[return]] ile çık:

~~~
func fish(o):
    if not o.near_water:
        return
    if not o.has_rod:
        return
    if o.free_slots <= 0:
        return
    throw_line()
~~~

Kod son satıra geldiyse hiçbir engel kalmamıştır. [[return]] fonksiyonu o anda bitirdiği için [[else]] yazman da gerekmez.

### Sıra neyi değiştirir?

Oyuncunun hem oltası hem çantasında yeri yoksa kod ilk engelde çıkar. Mesaj gösteriyorsan ekrana da ilk engelin mesajı gelir. Bu yüzden oyuncuya önce hangisini söylemek istiyorsan onu üste yaz.

Şartı çevirirken sınıra dikkat et. [[> 0]] şartının tersi [[<= 0]] olur. [[< 0]] yazarsan tam 0 kontrolden kaçar.

### Fonksiyonlara ad verirken

- Bir fonksiyon tek iş yapsın. Adında "ve" geçiyorsa ikiye bölmeyi dene.
- [[true]] ya da [[false]] veren fonksiyona soru gibi bir ad ver: [[is_alive()]], [[can_shoot()]].`,
    c: [
      [
        'Her çağrıda ilk tutan `return` fonksiyonu bitirir, alttaki satırlar çalışmaz. 5 için "az", -5 için "eksi", 50 için "çok" döner.',
        [
          'İlk çağrı `f(5)`. Eksi olan sayı ikinci sırada.',
          "50, 10'dan küçük değil. İki şart da tutmayınca son satıra iner.",
        ],
      ],
      [
        '`return` sadece içinde durduğu fonksiyonu bitirir. `_ready` kaldığı yerden sürer ve ikinci iksir içilir.',
        [
          '`return` `_ready` fonksiyonunu bitirmez. Orada daha iki satır var.',
          'Can doluyken `return` çalışıyor, o çağrı "gluk gluk" satırına varmıyor.',
          'İkinci çağrıda can 60, iksir içiliyor.',
        ],
      ],
      [
        "Döngünün içindeki `return` hem döngüyü hem fonksiyonu bitirir, o yüzden ilk boş yuvanın numarası döner. Boş yuva yoksa kod en alttaki -1'e iner.",
        [
          "2 de boş ama kod 1'i bulduğu anda çıkıyor.",
          "İkinci çantada boş yuva yok. Yuva 1'de yay duruyor.",
          "Bir çağrı tek değer döndürür. 1'i bulunca aramayı bırakıyor.",
        ],
      ],
    ],
    h: [
      [
        '12 yaşındaki çocuk iki `if` satırından hangisine giriyor?',
        '12 yaşın da indirimli olması isteniyordu ama `<` onu dışarıda bırakıyordu. Sınırdaki sayıyı her zaman ayrıca dene.',
        '0',
      ],
      [
        '"mana yetmiyor" yazdıktan sonra fonksiyon duruyor mu, yoksa alttaki satır da çalışıyor mu?',
        '`pass` hiçbir şey yapmaz. Kod alta inip manayı yine düşüyordu. Engelde fonksiyondan çıkmak için `return` gerekir.',
        'mana yetmiyor\n-3',
      ],
      [
        'Can 0 iken hangi şart ilk önce tutuyor?',
        '0 da 50\'den küçük olduğu için ölü oyuncu ilk satırdan "yaralı" diye çıkıyordu. Ya ilk şartı daralt ya da ölüm kontrolünü öne al.',
        'yaralı\nyaralı',
      ],
    ],
    g: [
      [
        'Oyuncu kapıya geldi. `door` düşman varsa `"tehlike"`, kapı kilitli ve anahtar yoksa `"locked"`, yoksa `"opened"` döndürsün. Early return kullan.',
        'Düşman varken kilide bakmana gerek yok, önce onu sor. Kilitli kapı da ancak anahtar yoksa engel olur.',
      ],
      [
        "Zıplama tuşuna basıldı. `will_jump` şunlara baksın: oyuncu sersemse zıplayamaz, yerdeyse zıplar. Havadaysa ancak `pay` 0'dan büyükse zıplar, çünkü kenardan yeni düşmüştür.",
        'Sersemlik yerdeyken de engel, onu en önce sor. Geriye sadece havadaki oyuncu kalınca neye bakman gerekir?',
      ],
      [
        "Bölüm bitti mi? `all_dead` canı 0'dan büyük birini gördüğü an `false` döndürsün. Kimse sağ kalmadıysa sonuç `true` olsun.",
        '`true` demek için bütün listeye bakmış olman gerekir. O satır döngünün içinde mi durmalı, dışında mı?',
      ],
    ],
  });

  YENIDEN('tipler', {
    b: {
      s: 'Birisi yanlışlıkla sayı yerine "on" yazmış. O satır sadece oyunun üçüncü saatindeki boss\'ta çalışıyor. Hatayı ilk kim bulur?',
      o: ["Üçüncü saatte boss'a varan oyuncu", 'Godot, sen satırı yazarken', 'Godot, oyun açılırken'],
      n: [
        '[[amount]] için tip yazılmamış. Godot oraya metin gelmesinin yanlış olduğunu bilemez.',
        'Oyun açılırken [[boss_fight()]] çalışmıyor. Çıkarma işlemi de ancak o satıra gelince yapılıyor.',
      ],
      a: 'Godot [[amount]] değerinin sayı olması gerektiğini bilmiyor, o yüzden seni uyaramıyor. [[amount: int]] yazsaydın satır daha sen yazarken kızarırdı.',
    },
    k: `Tip, bir değişkenin içine ne koyabileceğini söyler: sayı, metin ya da liste. GDScript'te yazmak zorunda değilsin ama yazarsan Godot birçok hatayı oyun açılmadan gösterir.

Mesela dükkânda fiyatların arasına yanlışlıkla bir metin karışmış olsun. Tip yazmadıysan bunu ancak o eşya satılırken fark edersin. Tip yazdıysan satır editörde hata verir.

~~~
var health: int = 100
var speed := 220.0
var names: Array[String] = []
var price: Dictionary[String, int] = {}

func hit(amount: int) -> void:
    health -= amount
~~~

- [[health]] sadece tam sayı alır.
- [[:=]] tipi değerden bulur. 220.0 küsuratlı yazıldığı için [[speed]] bir [[float]] olur.
- [[names]] dizisine sadece metin girer.
- [[price]] sözlüğünde anahtar metin, değer tam sayıdır.
- [[amount: int]] fonksiyona ne verileceğini, [[-> void]] ise fonksiyonun değer döndürmediğini söyler.

Artık [[hit("on")]] yazarsan Godot hemen hata verir. Tipleri bilince editör daha doğru öneriler gösterir, kod da biraz daha hızlı çalışır.

### = ile := aynı şey mi?

[[var x = 5]] yazarsan [[x]] sonradan [["beş"]] olabilir. [[var x := 5]] yazarsan [[x]] hep tam sayı kalır.

### Tam sayılarla bölme

İki [[int]] bölününce küsurat atılır, [[7 / 2]] sonucu 3 olur. Küsuratı istiyorsan sayılardan birini çevir: [[float(7) / 2]] 3.5 verir.

### map() tipi unutur

[[map()]] sana hep tipsiz bir dizi verir. İçindeki her eleman sayı olsa bile bu atama hata verir:

~~~
var sizes: Array[int] = names.map(
    func(n): return n.length())   # HATA
~~~

Önce tipli boş bir dizi aç, sonra elemanları [[assign()]] ile içine kopyala:

~~~
var sizes: Array[int] = []
sizes.assign(names.map(
    func(n): return n.length()))
~~~

[[filter()]], [[slice()]] ve [[duplicate()]] ise dizinin tipini korur.`,
    c: [
      [
        'İki `int` bölününce küsurat atılır, 7 / 2 sonucu 3 olur. Birini `float` yapınca küsurat kalır.',
        [
          'İlk bölmede iki sayı da `int`, küsurat atılıyor.',
          'İkinci bölmede `b` önce `float` oluyor, küsurat kalıyor.',
        ],
      ],
      [
        'Değer, değişkenin tipine çevrilir. 10 `float` olunca 10.0 yazılır. 7.9 `int` içine girince küsuratı atılır, yuvarlanmaz.',
        [
          'İki tip yer değiştirmiş. `speed` `float`, `amount` `int`.',
          '`int` yuvarlamaz, noktadan sonrasını atar.',
          '`speed` bir `float`, ekrana 10.0 diye yazılır.',
        ],
      ],
      [
        'Tip yazmadan `var box = 5` dersen kutuya sonradan her şey girer. `:=` kullansaydın Godot ikinci satırda seni durdururdu.',
        [
          '5 ilk değerdi, ikinci satır onu "key" ile değiştirdi.',
          '"key" tırnak içinde bir metin, yani `String`.',
          '5 artık kutuda yok. true çıkması da içeride metin olduğunu gösteriyor.',
        ],
      ],
    ],
    h: [
      [
        'Hata mesajında iki dizi tipi geçiyor. `map` hangisini veriyor, `b` hangisini bekliyor?',
        '`map` tipsiz bir dizi döndürür, tipli değişkene doğrudan atanamaz. `assign` elemanları tipli dizinin içine kopyalar.',
        'HATA:Array[int] bekleniyordu ama tipsiz bir Array verildi. Elemanları kopyalamak için hedef.assign(kaynak) kullan',
      ],
      [
        'Dört kez 0.25 eklenince 1 etmeliydi. `duration` küsuratlı bir sayıyı tutabiliyor mu?',
        "`:= 0` tipi `int` yapar. Her karede eklenen 0.25'in küsuratı atılıyor, süre hep 0'da kalıyordu. Zaman tutacaksan 0.0 ile başla.",
        '0',
      ],
      [
        '`split` sana sayı mı veriyor, metin mi?',
        '`split()` metin verir, içinde rakam yazsa bile. `int` bir değişkene koymadan önce `int()` ile çevir.',
        'HATA:int bekleniyordu, String verildi',
      ],
    ],
    g: [
      [
        'Uzun adlar can çubuğunun üstüne sığmıyor. `long_ones` uzunluğu `n` değerinden büyük adları döndürsün.',
        'Uzunluğu tam `n` olan ad listeye girmez. Listeden eleman seçen fonksiyon dizinin tipini de koruyor.',
      ],
      [
        'Kayıt dosyasından skorlar metin olarak geldi. `numbers` bu metinleri sayıya çevirip tipli dizi olarak döndürsün.',
        'Sonucu `Array[int]` tipinde boş bir dizide biriktir. Metni sayıya çeviren fonksiyon neydi?',
      ],
      [
        '`bag`, eşya adından adede giden tipli bir sözlük. `add` eşyanın adedini `n` kadar artırsın. `amount` o eşyadan kaç tane olduğunu söylesin, çantada yoksa 0 döndürsün.',
        'Çantada hiç olmayan eşyayı okumaya çalışırsan hata alırsın. `get` ikinci bir değer daha alabiliyor.',
      ],
    ],
  });

  YENIDEN('referans', {
    b: {
      s: 'Haritaya iki ork koydun ama sadece [[a]] adlı orka vuruyorsun. Öbürünün canı kaç yazar?',
      o: ['20', '30', '10'],
      n: [
        'İki ayrı ork olsaydı 30 kalırdı. [[recipe]] kaç kez oluşturuldu?',
        "10, vuruşun hasarı. Can 30'dan bu kadar azalıyor.",
      ],
      a: 'Haritada iki ork yok, iki adı olan tek bir ork var. [[=]] sözlüğü kopyalamaz. Diziler ve nesneler de böyledir. Sayılar ve metinler ise gerçekten kopyalanır.',
    },
    k: `Referans, bir değerin kendisi yerine onu gösteren addır. Bir diziyi başka bir değişkene verdiğinde yeni dizi oluşmaz, iki ad da aynı diziyi gösterir.

Skor tablosunu düşün. Oyuncu listesini tablo için sıralıyorsun ama iki ad aynı diziyi gösterdiği için oyuncuların asıl sırası da değişiyor.

~~~
var a = [1, 2]
var b = a
b.append(3)
print(a)    # [1, 2, 3]
~~~

3 sayısı [[b]] adıyla eklendi ama [[a]] da aynı dizi olduğu için onu da görüyorsun.

- [[Array]], [[Dictionary]] ve nesneler referansla taşınır.
- Sayılar, [[String]], [[bool]] ve [[Vector2]] kopyalanır.

Fonksiyona verdiğin değerler için de aynısı geçerli. Fonksiyon kendisine verilen diziye eleman eklerse dışarıdaki dizi de değişir.

### Kopya almak

~~~
var b = a.duplicate()
var c = a.duplicate(true)
~~~

[[duplicate()]] sadece dıştaki diziyi ya da sözlüğü yeniler, içindekiler ortak kalır. [[duplicate(true)]] içerideki dizileri ve sözlükleri de kopyalar.

Fark, iç içe bir listede ortaya çıkar. [[[{"name": "potion", "amount": 1}]]] dizisini [[duplicate()]] ile kopyalarsan iki dizi de aynı iksir sözlüğünü gösterir. Kopyada [[amount]] değerini 5 yapınca asıl çantada da 5 yazar. İçeride başka dizi ya da sözlük varsa [[duplicate(true)]] kullan.

### Fonksiyonun ne yaptığı adından belli olsun

Kendi fonksiyonun verilen diziyi değiştiriyorsa bunu adıyla söyle: [[shuffle]], [[sort_list]]. Değiştirmiyorsa yeni bir dizi döndürsün.

### Dene

Kopyadaki tek bir eşyanın adedini değiştir, sonra asıl çantayı yazdır. İki sayı birlikte değişiyorsa kopya yeterince derin alınmamış demektir.`,
    c: [
      [
        '`b` aynı sözlüğün ikinci adı, `c` ise ayrı bir kopya. `b` ile verilen 5, `a` adıyla okununca da görünür.',
        [
          '`b` yeni bir sözlük değil. Onunla yaptığın değişiklik `a` ile de okunur.',
          "`c`, can 5 olmadan önce kopyalandı ve 10'da kaldı.",
        ],
      ],
      [
        'Dizi referansla gider, içeride eklenen iksir dışarıda da görünür. Sayı ise kopyalanır. Fonksiyon sadece kendi kopyasını artırdı.',
        [
          'Altın bir sayı. İçerideki 50 artış dışarıya geçmez.',
          'Çanta bir dizi. İçeride eklenen iksir dışarıdaki çantaya da girer.',
          'Tam tersi oldu: dizi ortak, sayı kopya.',
        ],
      ],
      [
        '`d = []` sadece içerideki adı yeni bir diziye bağlar, dışarıdaki mermiler durur. `clear()` ise ortak dizinin kendisini boşaltır.',
        [
          '`new_list` mermileri silmez, `d` adını başka bir diziye verir.',
          '`clear()` yeni dizi açmaz, elindeki dizinin içini siler.',
        ],
      ],
    ],
    h: [
      [
        'Kopyada bir kare değişince şablon da değişiyor. İçteki satırlar da kopyalanmış mı?',
        'Düz `duplicate()` sadece dıştaki diziyi yeniler, içteki satırlar ortak kalır. `duplicate(true)` onları da kopyalar.',
        '[[9, 0], [0, 0]]',
      ],
      [
        'İzdeki üç konum da aynı çıkıyor. Listeye üç ayrı dizi mi eklendi, aynı dizi üç kez mi?',
        'İze üç kez aynı diziyi koymuştun, hepsi son konumu gösteriyordu. O anki yeri saklamak için kopyasını ekle.',
        '[[3, 0], [3, 0], [3, 0]]',
      ],
      [
        '`Vector2` bir değişkene verilince kopyalanır mı, ortak mı kalır?',
        '`Vector2` kopyalanır. `pos` ayrı bir değer olduğu için onu kaydırınca oyuncu kıpırdamıyordu. Sözlükteki konumu doğrudan değiştir.',
        '(5.0, 0.0)',
      ],
    ],
    g: [
      [
        'Sadece tek numaralı odalar açılacak. `odd_one` çift sayıları atılmış yeni bir dizi döndürsün, verilen dizi değişmesin.',
        'Verilen diziden eleman silme. Şarta uyanları yeni bir diziye toplayan fonksiyonu hatırlıyor musun?',
      ],
      [
        'Oyuncu vurmadan önce sonucu görmek istiyor. `preview`, `health` değeri `damage` kadar azalmış bir kopya döndürsün. Bu sadece önizleme, gerçek oyuncu aynı kalsın.',
        'Hasarı neye yazdığına dikkat et: verilen `player` mı, kopyası mı?',
      ],
      [
        'Aynı dalga birkaç kez gelecek. `wave`, düşman sözlüklerinden oluşan bir dizi. `duplicate_items` bu dalganın `n` kopyasını bir dizide döndürsün. Bir kopyadaki düşmana vurunca ötekiler etkilenmesin.',
        'Dalga bir dizi, içindeki her düşman da bir sözlük. İkisi de yenilenmeli.',
      ],
    ],
  });

  YENIDEN('ozellik', {
    b: {
      s: 'Canı değiştiren on yer var, ikisi burada. Ekranda -10 yazdı. "Can 0\'ın altına inmez" kuralını nereye koyarsan bu bir daha olmaz?',
      o: [
        'Değişkenin kendisine, herkes oradan geçsin',
        'On fonksiyonun her birine, tek tek',
        'Can çubuğuna, eksi sayı görünmesin yeter',
      ],
      n: [
        'Dikende kural var, zehirde unutulmuş. On birinci yeri eklerken yine unutabilirsin.',
        'Çubuk 0 gösterir ama can arkada -10 kalır. İksir 20 can verince 10 canın olur.',
      ],
      a: "On yere yazarsan birini unutursun, zehirde olan da bu. Çubukta gizlersen can hâlâ -10'dur. Godot'da kuralı değişkenin kendisine yazabilirsin. O zaman canı kim değiştirirse değiştirsin kural çalışır.",
    },
    k: `Setter, bir değişkene değer verildiğinde çalışan koddur. Getter ise değişken okunduğunda çalışır.

Mermi sayısını düşün. Ateş etmek azaltır, yerden alınan kutu artırır. Sayı 0 ile 6 arasında kalsın ve her değişimde ekrandaki yazı yenilensin istiyorsun. Kuralı setter'a bir kez yazarsan mermiyi kim değiştirirse değiştirsin çalışır:

~~~
signal ammo_changed(new_value: int)

var ammo := 6:
    set(value):
        ammo = clampi(value, 0, 6)
        ammo_changed.emit(ammo)
~~~

- Biri [[player.ammo -= 1]] yazınca bu kod kendiliğinden çalışır. [[value]] verilmek istenen yeni sayıdır.
- [[clampi]] sayıyı 0 ile 6 arasında tutar.
- Signal, sınırlanmış yeni sayıyı gönderir.

Setter'ın içindeki [[ammo = ...]] satırı setter'ı bir daha çalıştırmaz, sadece değeri yazar. Bu satırı unutursan değişken hiç değişmez.

### Okurken hesaplamak

~~~
var is_empty: bool:
    get:
        return ammo == 0
~~~

[[is_empty]] her okunduğunda mermiye yeniden bakar. Düz bir değişken olsaydı mermi her değiştiğinde onu da elle değiştirmen gerekirdi. Başka bir değerden hesaplayabildiğin bilgiyi ayrıca saklama, getter ile hesapla.

### Dikkat edilecekler

- Başlangıç değeri ([[:= 6]]) setter'dan geçmez.
- [[+=]] ve [[-=]] setter'dan geçer.
- Değer aynı kaldıysa signal gönderme, yoksa menüler boş yere yenilenir. Yukarıdaki örnek bunu kontrol etmiyor: mermi 6 iken kutu alınca da haber gidiyor.
- "Mermi bitti" gibi bir kez verilecek haberlerde eski değer de önemlidir. Sayı zaten 0'sa bu haber daha önce verilmiştir.
- Setter'da uzun süren bir iş yapma. [[x = 5]] yazan kişi bunu beklemez.`,
    c: [
      [
        "Başlangıç değeri setter'dan geçmez, 1 olarak kalır. Sonraki atama geçer ve 5 ikiyle çarpılır.",
        ['`:= 1` başlangıç değeri. Setter orada çalışmaz.', "`x = 5` setter'dan geçiyor, orada ikiyle çarpılıyor."],
      ],
      [
        "Getter değeri saklamaz, her okuyuşta yeniden bakar. Can 25'e inince `wounded` kendiliğinden true olur.",
        [
          '`wounded` ilk cevabı saklamıyor. İkinci okumada can 25.',
          "İlk okumada can 40, yani 30'dan küçük değil.",
          'Ters: can azaldıkça yaralı olursun. 40 iken false, 25 iken true.',
        ],
      ],
      [
        "`+=` de setter'dan geçer. Depo 120 olacakken 100'de kalır, sonra 5 düşer.",
        [
          "120'den 5 çıkarmışsın. Depo 100'ü geçemedi.",
          'Son satırda 5 yakıt daha harcandı.',
          '90 başlangıçtaki yakıt. Arada depo doldu, sonra 5 azaldı.',
        ],
      ],
    ],
    h: [
      [
        'Haber gönderildiği anda `gold` yeni değerini almış mı?',
        'Haber, değer atanmadan önce eski altınla gidiyordu. Yeni değer olan `v` gönderilince düzelir. Daha düzenlisi önce atamak, sonra haber vermektir.',
        '0',
      ],
      [
        '450 sınırlanıp 300 oluyor. Peki bu 300 nereye yazılıyor?',
        "Sınırlanan sayı `v` içinde kalıyor, `speed` değişkenine yazan olmuyordu. Setter'ın içinde değişkenin kendisine atama yapmazsan değer hiç değişmez.",
        '0',
      ],
      [
        'Seviye 1 iken yine 1 yazılıyor. Setter bu durumda erken çıkıyor mu?',
        "Seviye değişmediği hâlde haber gidiyordu. Yeni değer eskisiyle aynıysa setter'dan çık.",
        'lv 1\nlv 2',
      ],
    ],
    g: [
      [
        'Ses ayarını yaz. `sound` için setter değeri 0.0 ile 1.0 arasında tutsun. `silent` için getter, ses 0 ise `true` versin.',
        'Küsuratlı sayıları sınırlayan fonksiyon `clampf`. `silent` bir şey saklamaz, okununca `sound` değerine bakar.',
      ],
      [
        'Deneyim puanı arttıkça seviye de artsın. `level` için getter yaz: her 100 xp bir seviye, başlangıç seviyesi 1.',
        '0 ile 99 xp arasında seviye 1, 100 xp olunca 2. Tam sayı bölmesinin küsuratı attığını hatırla.',
      ],
      [
        "Silah ateş ettikçe ısınıyor. `heat` için setter yaz: ısı 0'ın altına inmesin. 100'e ulaşınca silah patlasın, yani `exploded` gönderilsin ve ısı 0'a dönsün.",
        "Isı 130 olursa da silah patlamalı. Şartı tam 100'e eşitlik olarak yazma.",
      ],
    ],
  });

  YENIDEN('kalitim', {
    b: {
      s: "[[shout()]] sadece Enemy'nin içinde yazılı. Onu bir Boss'tan çağırıyorsun. Ne duyulur?",
      o: ['GRAAA', 'cik', "Hata: Boss'ta shout() yok"],
      n: [
        '"cik" Enemy\'nin sesi. Bağıran ise bir Boss ve onun kendi [[sound()]] fonksiyonu var.',
        '[[extends Enemy]] yazdığı için Boss, [[shout()]] fonksiyonunu hazır alıyor.',
      ],
      a: "Boss, Enemy'deki her şeyi alır, [[shout()]] da buna dahil. Sadece [[sound()]] fonksiyonunu kendisi için değiştirdi. [[shout()]] çalışınca Boss'un sesini kullanır.",
    },
    k: `Inheritance, bir sınıfın başka bir sınıftaki her şeyi almasıdır. [[extends Node]] yazarken de bunu yapıyordun, script'in Node'un bütün özelliklerini alıyordu.

Boss da bir düşmandır, sadece canı ve saldırısı farklıdır. Can ve saldırı kodunu baştan yazmak yerine Enemy'den alıp farklı olan yeri değiştirirsin:

~~~
class Enemy:
    var health := 10
    func attack() -> int:
        return 5

class Boss extends Enemy:
    func _init():
        health = 100
    func attack() -> int:
        return super() * 3
~~~

- [[Boss extends Enemy]] satırıyla Boss, Enemy'deki değişkenleri ve fonksiyonları alır.
- [[health]] Enemy'den geliyor, Boss onu kurulurken 100 yapıyor.
- [[attack]] ikisinde de var. Boss'ta Boss'un yazdığı çalışır.
- [[super()]] Enemy'deki aynı adlı fonksiyonu çağırır. Sonuç 5 × 3 = 15 olur.

Fonksiyon bir değer bekliyorsa onu [[super]] parantezine yazarsın. Üst sınıftaki başka bir fonksiyonu çağırmak için [[super.other_func()]] kullanılır.

### _init için super

Alt sınıfa kendi [[_init]] fonksiyonunu yazarsan üst sınıfınki kendiliğinden çalışmaz ve Godot hata da vermez. Üst sınıf kurulurken bir değer bekliyorsa ilk satıra [[super(value)]] yaz.

### Hepsi tek listede

~~~
for d in enemies:
    print(d.attack())
~~~

Listede ork da boss da olabilir. Döngü türlerini sormaz, her düşman kendi [[attack]] fonksiyonunu çalıştırır. Buna polymorphism (çok biçimlilik) denir. Yeni bir düşman türü eklediğinde bu döngü aynı kalır.

### Türünü sormak

[[if d is Boss:]] nesnenin Boss olup olmadığına bakar. Boss'tan türeyenler için de [[true]] verir. Arka arkaya çok sayıda [[is]] kontrolü yazıyorsan o davranışı sınıfların içine bir fonksiyon olarak koymayı düşün.

### Sık yapılan hata

Alt sınıf, üst sınıfın yaptığı her şeyi yapabilmeli. Kuş sınıfına [[fly()]] koyup pengueni ondan türetirsen bir gün biri pengueni uçurmaya çalışır.`,
    c: [
      [
        '`greeting()` üst sınıfta yazılı ama nesne bir B. `name()` çağrısı nesnenin kendi sınıfındaki sürüme gider.',
        [
          "`greeting()` A'da yazılı olsa da onu çağıran nesne B. Ad da B'den gelir.",
          "B kendi `name()` fonksiyonunu yazınca A'daki çalışmaz. İkisi birleşmez.",
        ],
      ],
      [
        "Düz düşman 10 verir. Altınlı düşman önce `super()` ile 10'u alır, üstüne 25 koyar ve 35 verir. Toplam 45.",
        [
          '35 sadece altınlı düşmanın ödülü. Listede bir de düz düşman var.',
          "Altınlı düşmanın fazladan verdiği 25'i saymamışsın.",
          '25 iki düşmana da eklenmiş. Düz düşman sadece 10 verir.',
        ],
      ],
      [
        "Her Boss bir Enemy'dir ama her Enemy Boss olmaz. `is` üst sınıf için de true verir.",
        [
          "Boss, Enemy'den türüyor. `is` bunu da sayar.",
          'İlişki tek yönlü. `d` düz bir Enemy olarak oluşturuldu.',
          "Soruların yönü karışmış. Önce Boss'un bir Enemy olup olmadığı soruluyor.",
        ],
      ],
    ],
    h: [
      [
        'Şefin gücü 10 + 5 olmalı. 10 hangi sınıfta duruyor ve şef onu kullanıyor mu?',
        'Şefin gücü normal orkun 5 fazlası olmalıydı. Aynı adla yeni bir fonksiyon yazınca üst sınıftaki kendiliğinden çalışmaz, onu `super()` ile çağırırsın.',
        '5',
      ],
      [
        '`Weapon` gücü kurulurken alıyor. Balta kurulurken ona bir sayı veriyor mu?',
        "Alt sınıfın kendi `_init` fonksiyonu olunca üsttekini senin çağırman gerekir. Çağrılmadığı için güç 1'de kalıyordu, Godot da hata vermiyordu.",
        '1',
      ],
      [
        'İki sınıftaki fonksiyon adlarını harf harf karşılaştır.',
        'Üst sınıftaki fonksiyonu değiştirmek için ad harfi harfine aynı olmalı. `rewarded` yepyeni bir fonksiyon sayılıyor, `reward()` da üst sınıftakini çalıştırıyordu.',
        'gold',
      ],
    ],
    g: [
      [
        'Büyülerin kapladığı alanı hesapla. `Shape` içindeki `area()` hazır ve 0.0 döndürüyor. `Square` kurulurken `k` alsın, alanı `k * k` olsun. `Circle` kurulurken `r` alsın, alanı `PI * r * r` olsun.',
        '`_init` içinde gelen sayı fonksiyon bitince kaybolur. `area()` onu sonra kullanacaksa nerede saklamalısın?',
      ],
      [
        'Zırhlı bir yaratık istiyoruz. `Armored`, gelen hasarın yarısını alsın (int bölme, küsurat atılır). Canı azaltma işini `super` yapsın.',
        '`take_damage` fonksiyonunu aynı adla yeniden yaz ve üst sınıftakine daha küçük bir sayı gönder.',
      ],
      [
        "Boss müziği çalacak mı? `count_bosses` listede kaç Boss olduğunu döndürsün, Boss'tan türeyenler de sayılsın.",
        '`is` türeyen sınıflar için de `true` veriyor. Düz orklar sayıya girmemeli.',
      ],
    ],
  });

  YENIDEN('kaynak', {
    b: {
      s: "Üç slime da [[slime.tres]] adlı aynı dosyayı okuyor. Dosyada ad ve hız gibi bilgiler var. Bunlardan hangisini oraya yazarsan bir slime'a vurunca üçü birden ölür?",
      o: ["Slime'ın şu anki canı", "Slime'ın en fazla canı", "Slime'ın yürüme hızı"],
      n: [
        'En fazla can vuruşla değişmez, üçünde de aynı sayı olarak kalır.',
        'Vurmak yürüme hızını değiştirmiyor. Üçü aynı hızı okuyabilir.',
      ],
      a: "En fazla can ve hız üçünde de aynı, onlar dosyada durabilir. Ama şu anki can her slime'da farklı. Onu ortak dosyaya yazarsan birine vurunca üçünün de canı azalır.",
    },
    k: `Resource, oyundaki bir şeyin bilgilerini tutan nesnedir. Genelde [[.tres]] uzantılı bir dosyaya kaydedilir ve birden çok sahne aynı dosyayı kullanabilir.

Oyununda 40 eşya varsa 40 sınıf yazman gerekmez. Bir eşyanın hangi bilgileri olduğunu bir kez yazar, sonra 40 dosya doldurursun:

~~~
class_name Item
extends Resource

@export var name: String
@export var price: int = 10
@export var icon: Texture2D
~~~

[[@export]] yazdığın değişkenler Godot'un Inspector panelinde görünür, değerlerini oradan girersin.

### Yeni eşya eklemek

- Dosya Sistemi panelinde sağ tıkla, Yeni Oluştur → Kaynak… (Create New → Resource…) seç.
- Listeden Item'ı bul.
- Bilgileri doldur ve [[potion.tres]] adıyla kaydet.

41. eşya için yeni kod yazman gerekmez.

### Kodla oluşturmak

[[Item.new()]] yeni ve ayrı bir Item verir. Doldurmadığın alanlar sınıfta yazan başlangıç değeriyle kalır, mesela [[price]] 10 olur.

### Ortak olan ve olmayan bilgiler

Aynı [[.tres]] dosyasını kullanan herkes aynı nesneyi paylaşır. Üç slime tek bir [[slime.tres]] kullanıyorsa oradaki bir sayıyı değiştirdiğinde üçü de yeni sayıyı okur. Bu yüzden bilgiyi ikiye ayır:

- **Resource'a** değişmeyen bilgileri koy: ad, en fazla can, hız.
- **Node'a ya da nesneye** o anki durumu koy: şu anki can.

Tek bir düşmanı güçlendirmek istediğinde de ortak veriye dokunma, ona ayrı bir Resource ver.

### Kopya alırken

[[data.duplicate()]] ayrı bir kopya verir ama sadece [[@export]] yazdığın değişkenleri taşır. Düz [[var]] değişkenler kopyada başlangıç değerine döner.

Bu derste her şey tek script'te dursun diye sınıfları [[class ... extends Resource]] biçiminde yazıyoruz. Kendi projende her birini ayrı bir dosyaya koyarsın.`,
    c: [
      [
        "`b`, `a` ile aynı Resource'un ikinci adı, bu yüzden 3 yazar. `duplicate()` ise ayrı bir nesne verdi, onun canı 10'da kaldı.",
        [
          '`b = a` kopya oluşturmaz, ikisi aynı nesneyi gösterir.',
          '`c`, can 3 olmadan önce ayrı bir nesne olarak kopyalandı.',
        ],
      ],
      [
        'Her `new()` ayrı bir Resource oluşturur. Doldurmadığın alanlar sınıfta yazan başlangıç değeriyle kalır.',
        [
          'Ad da fiyat da ortak olsaydı böyle olurdu. Burada `new()` iki kez çağrıldı.',
          '`b` için ad hiç yazılmadı, başlangıç değeri "?" olarak duruyor.',
          '`a.name` değişti, ilk satırda "potion" yazar.',
        ],
      ],
      [
        "`health` slime kurulurken kopyalanan bir sayı, 30'da kalır. `data` ise ortak nesneyi gösterir ve oradaki 50'yi okur.",
        [
          '`health` bir sayı. Sonradan değişen `max_value` onu etkilemez.',
          '`data` kopya değil. `v` 50 olunca oradan da 50 okunur.',
          "Önce slime'ın kendi canı yazılıyor, sonra ortak veri.",
        ],
      ],
    ],
    h: [
      [
        'Mermi harcayan silah ile şablon iki ayrı nesne mi?',
        'Silahın, şablonla aynı nesneydi. `duplicate()` ile kendi kopyanı alırsan şablonda 6 mermi kalır. Mermi sayısını ayrı bir değişkende tutmak da olurdu.',
        '5',
      ],
      [
        'Can çubuğu 40/25 gösteriyor. Vuruş iki sayıdan hangisini değiştirmiş?',
        'Hasar ortak veriye, yani en fazla cana yazılıyordu. O sayı sabit kalsın, değişen canı ork kendi `health` değişkeninde tutsun.',
        '40/25',
      ],
      [
        'Veride 500 yazıyor ama boss 10 canla geliyor. Boss kurulurken `v` hiç okunuyor mu?',
        "Can kodun içine elle yazılmıştı, Inspector'da 500 yazman bir şey değiştirmiyordu. Sayıyı veriden okuyunca dengeyi tek yerden ayarlarsın.",
        '10',
      ],
    ],
    g: [
      [
        'Dükkânda indirim var. `Item` alanları hazır. `total` eşyaların fiyatlarını toplasın. `discounted` fiyatı yarı olan ayrı bir eşya döndürsün, eski eşya aynı kalsın.',
        'Yarı fiyatı verilen `x` üstüne yazarsan raftaki eşya da ucuzlar. İndirimli eşyanın adını da unutma.',
      ],
      [
        "Mermi bilgisini Inspector'dan ayarlamak istiyorsun. `BulletData` içinde orada görünen ve `duplicate()` ile taşınan iki alan olsun: `damage` tam sayı, başta 5; `speed` küsuratlı, başta 300.0.",
        "`damage` zaten var ama Inspector'da görünmüyor. Bir değişkeni orada gösteren işaret hangisiydi?",
      ],
      [
        'Bir sürü slime gelsin. `spawn`, aynı `v` verisini paylaşan `n` tane `Slime` oluşturup dizide döndürsün. Birine vurunca ötekilerin canı düşmesin.',
        "Veri ortak olabilir ama slime'lar ayrı olmalı. `Slime.new(v)` kaç kez çağrılmalı?",
      ],
    ],
  });

  YENIDEN('agac', {
    b: {
      s: 'Silah oyuncunun çocuğu. Oyuncu elinde silahla 100 piksel sağa yürüyor. Silahın [[position]] değeri ne yazar?',
      o: ['(12.0, -4.0)', '(112.0, -4.0)', '(100.0, 0.0)'],
      n: [
        'Bu, silahın haritadaki yeri. Onu [[global_position]] verir.',
        'Bu, oyuncunun yeri. Silah ondan 12 piksel sağda ve 4 piksel yukarıda duruyor.',
      ],
      a: "Silah ekranda 112'de görünüyor ama [[position]] onun oyuncuya göre yerini söyler. Oyuncunun elinde yeri hiç değişmedi. Haritadaki yerini [[global_position]] söyler. Mermiyi silahtan çıkarırken bunu kullan.",
    },
    k: `Scene tree, çalışan oyundaki bütün node'ların bağlı olduğu ağaçtır. Her node'un bir türü ve bir adı vardır. En üstteki dışında hepsinin bir parent'ı olur, altlarında da çocukları olabilir.

Silahı oyuncunun altına eklersen oyuncuyla birlikte hareket eder. Bu derste şu sahneyle çalışacaksın:

~~~
Player (Node2D)     ← script'in burada
├ Weapon (Node2D)
│  └ Muzzle (Marker2D)
└ UI (CanvasLayer)
   └ Box (VBoxContainer)
      └ HealthLabel (Label)
~~~

### Bir node'a ulaşmak

- **Yolunu yazarak:** [[$UI/Box]]. Yol, script'in bulunduğu node'dan başlar. [[get_node("UI/Box")]] ile aynı şeydir.
- **Benzersiz adıyla:** [[%HealthLabel]]. Editörde node'a sağ tıkla, "Benzersiz İsim olarak Erişim" (Access as Unique Name) seç. Node'u sonra aynı sahnede başka yere taşısan da çalışır. Bu sahnede [[HealthLabel]] böyle ayarlandı.

### @onready

Değişkenler oluşurken çocuklar daha hazır değildir. [[@onready]] yazarsan Godot o satırı [[_ready()]] fonksiyonundan hemen öncesine bırakır:

~~~
@onready var box: VBoxContainer = $UI/Box
~~~

Yolu en üste bir kez yaz, sonra kodun geri kalanında hep [[box]] kullan. Node'un yeri değişirse sadece bu satırı düzeltirsin.

### position ve global_position

[[position]] node'un parent'ına göre yeri, [[global_position]] ise haritadaki yeridir. Oyuncu yürüyünce silahın [[position]] değeri aynı kalır, [[global_position]] değeri değişir.

### Çocukları saymak

[[get_child_count()]] doğrudan çocukların sayısını verir. Çocukların kendi çocukları bu sayıya girmez. Çocukları tek tek gezmek için [[get_children()]] kullanılır.

### Sık yapılan hata

Yolu yanlış yazarsan [[$Yok]] sana [[null]] verir, yani "orada bir şey yok" der. Onu kullanan satırda da "null instance" hatası çıkar. Bu hatayı görünce önce yola bak.`,
    c: [
      [
        "`position` parent'a göre, `global_position` haritaya göre ölçülür. Parent 10'da, çocuk ondan 5 sağda olduğu için haritada 15 eder.",
        [
          'İkisi yer değiştirmiş. Önce `position` yazdırılıyor.',
          'Parent 10 piksel sağda duruyor. Haritadaki yer bunu da içerir.',
        ],
      ],
      [
        '`get_child_count()` sadece doğrudan çocukları sayar. Senin tek çocuğun silah, silahın ise iki çocuğu var.',
        [
          'Silahın altındaki iki node senin doğrudan çocuğun değil.',
          'Sayılar ters. Önce senin çocukların, sonra silahınkiler sayılıyor.',
          'Silahın altına iki node eklendi, onun sayısı 0 değil.',
        ],
      ],
      [
        "Hand'in parent'ı Arm. Yol senin node'undan başlar, aradaki Arm'ı atlayınca Hand bulunmaz.",
        [
          'Hand senin doğrudan çocuğun değil. Yolu `Arm/Hand` olmalıydı.',
          "`get_parent()` bir üstteki node'u verir, Hand'in kendisini değil.",
          "Yazılan ad parent'ın adı. Hand'e de Arm'dan geçmeden ulaşılmaz.",
        ],
      ],
    ],
    h: [
      [
        "`tag` hangi node'un altına eklendi? Yol oradan geçiyor mu?",
        "Text doğrudan senin çocuğun değil, Box'ın içinde. Yol script'in bulunduğu node'dan başladığı için Box'tan geçmeli.",
        'HATA:Node bulunamadı: "Text" ("Main" node\'una göre). Adı ve yolu kontrol et; _ready() öncesinde erişiyorsan @onready kullan.',
      ],
      [
        "Oyuncu haritada 100'de, namlu ondan 20 ileride. Kodun okuduğu değer neye göre ölçülüyor?",
        "`position` parent'a göre ölçülür. Mermi (20, 0) noktasına konsaydı oyuncudan çok uzakta, haritanın başında çıkardı.",
        '(20.0, 0.0)',
      ],
      [
        '`$Text` hangi anda aranıyor? O sırada çocuk eklenmiş mi?',
        'Değişkenler oluşurken daha çocuk yok, `$Text` boşa bakıyor. Godot bu satırı baştan hatayla işaretler. `@onready` onu `_ready` fonksiyonundan hemen önceye bırakır.',
        "HATA:Node'lar oyun başlarken henüz hazır değil. Başına @onready koy: @onready var label_text = ...",
      ],
    ],
    g: [
      [
        "Sahnende ne olduğunu listele. `names`, verilen node'un doğrudan çocuklarının adlarını String olarak döndürsün.",
        'Node adı tam olarak String değildir, `str()` ile çevir.',
      ],
      [
        "Koca bir sahnede kaç node var? `count_descendants`, `n` node'unun altındaki herkesi saysın: çocuklar, onların çocukları, hepsi. `n` kendisi sayılmaz.",
        'Her çocuk için hem kendisini hem altındakileri saymalısın. Altındakileri sayan bir fonksiyonun zaten var.',
      ],
      [
        "Menüde sekmeler var. `open_tab`, `n` node'unun çocuklarından sadece adı `name` olanı görünür bıraksın. Görünürlük `visible` ile ayarlanır.",
        'Ötekileri gizlemek yetmez. Açılan sekme daha önce gizlenmiş olabilir.',
      ],
    ],
  });

  YENIDEN('yasam', {
    b: {
      s: 'Mermiyi sildin. Hemen alt satırda "hâlâ duruyor mu?" diye soruyorsun. Ne yazar?',
      o: ['true', 'false', 'Hiçbir şey, hata verir'],
      n: [
        'Silme isteği verildi ama daha yerine getirilmedi. Kare henüz bitmedi.',
        '[[is_instance_valid]] silinmiş bir node için de hata vermez, sadece false der.',
      ],
      a: '[[queue_free()]] mermiyi hemen silmez, kare bitince siler. Alttaki satırlar çalışırken mermi hâlâ oradadır. Sonraki karede ise yoktur, o yüzden kullanmadan önce kontrol et.',
    },
    k: `Lifecycle, bir node'un oluşmasından silinmesine kadar geçen süredir. Bu sürede Godot senin için belli fonksiyonları belli anlarda çağırır.

Mermiyi düşün. Oluşur, sahneye girer, her karede ilerler ve sonunda silinir. Hangi kodu hangi fonksiyona yazacağın, o kodun ne zaman çalışması gerektiğine bağlıdır:

- [[_init()]]: node oluştu ama daha ağaçta değil.
- [[_enter_tree()]]: ağaca girdi. Önce parent, sonra çocuklar için çalışır.
- [[_ready()]]: node hazır. Önce çocuklar, sonra parent için çalışır.
- [[_process(delta)]]: her çizim karesinde çalışır. Görüntü ve menüler için uygundur.
- [[_physics_process(delta)]]: ayarı değiştirmediysen saniyede 60 kez çalışır. Hareket ve çarpışma için kullanılır.
- [[_exit_tree()]]: node ağaçtan çıkarken çalışır.

Parent'ın [[_ready()]] fonksiyonu çalıştığında bütün çocukları hazırdır. Çocuklara ulaşan kodu bu yüzden genelde oraya yazarsın.

### Silmek

[[queue_free()]] node'u silinecekler sırasına koyar. Silme karenin sonunda olur, o yüzden alttaki satırlar yine çalışır. Çalışmalarını istemiyorsan hemen ardından [[return]] yaz:

~~~
func hit():
    health -= 1
    if health <= 0:
        queue_free()
        return
    print("sandık çatladı")
~~~

Sandığın canı bittiğinde "sandık çatladı" yazmaz, çünkü [[return]] fonksiyonu bitirdi.

### Silinmiş hedef

Bir mermi düşmanı kovalarken düşman ölebilir. O zaman [[target]] kendiliğinden [[null]] olmaz, silinmiş nesneyi göstermeye devam eder. Onu kullanırsan "previously freed" hatası alırsın. Konumunu okumadan önce [[is_instance_valid(target)]] ile kontrol et.

### Eklemeden önce ayarla

[[add_child()]] yazdığın anda yeni node'un [[_ready()]] fonksiyonu çalışır. Can ya da konum gibi değerleri bu satırdan önce ver.`,
    c: [
      [
        "`_init` ilk çalışır. `_ready` ise önce çocuklarda, sonra parent'ta çalışır.",
        [
          'Parent, çocukları hazır olana kadar bekler.',
          'Çocuk zaten `_init` içinde oluşturuluyor ve "init" ondan önce yazılıyor.',
        ],
      ],
      [
        'Fonksiyonları dosyada hangi sırayla yazdığın fark etmez. Godot önce `_init`, sonra `_enter_tree`, en son `_ready` çağırır.',
        [
          'Bu, dosyadaki yazılış sırası. Godot ona bakmaz.',
          'Node hazır olmadan önce ağaca girmesi gerekir.',
          "Ağaca girecek node'un önce oluşması gerekir.",
        ],
      ],
      [
        "`queue_free()` node'u silinecekler sırasına koyar, silme karenin sonunda olur. O ana kadar ork hâlâ ortada.",
        [
          'Ork daha silinmedi, karenin sonunu bekliyor.',
          'Silme isteği hemen kaydedilir, sadece silmenin kendisi bekler.',
          'İki cevap da ters. Ork hâlâ var ve silinmeyi bekliyor.',
        ],
      ],
    ],
    h: [
      [
        '`queue_free()` çalıştıktan sonra fonksiyonun kalan satırlarına ne oluyor?',
        '`queue_free()` fonksiyonu bitirmez. Ardından `return` gelmeyince ölü düşman mesajını yine yazıyordu.',
        'canı kaldı: 0\nson',
      ],
      [
        '`target` silindi ama değişken duruyor. Kod hedefin hâlâ var olduğunu kontrol ediyor mu?',
        'Hedef silinince değişken geçersiz bir nesneyi göstermeye devam ediyor. Kullanmadan önce `is_instance_valid` ile sor.',
        'HATA:Silinmiş bir nesneye erişildi (previously freed). queue_free() sonrası is_instance_valid(nesne) ile kontrol et.',
      ],
      [
        'On adımın her biri 0.1 saniye, yani toplam 1 saniye geçiyor. Her adımda ne kadar yol ekleniyor?',
        'Hız saniyede 120 ama her karede 120 ekleniyordu. `delta` ile çarpınca bir saniyede tam 120 piksel gider.',
        '1200.0',
      ],
    ],
    g: [
      [
        "Bir geri sayım yaz. `_process` her karede `remaining` değerini geçen süre kadar azaltsın. Süre 0'a inince `remaining` 0.0 olsun, `finished` bir kez gönderilsin ve sayaç `set_process(false)` ile dursun.",
        "Son karede süre 0'ın altına inebilir. Haberi göndermeden önce onu 0.0'da tut.",
      ],
      [
        "Patlama efekti ekranda kalmasın. `_physics_process` ömrü azaltıyor. `lifetime` 0'a ya da altına inince node `queue_free()` ile silinsin.",
        "Ömür tam 0'a denk gelmeyebilir. Şartın bunu da yakalamalı.",
      ],
      [
        "Taret hedef arıyor. `choose_target` listede hâlâ geçerli olan ilk node'u döndürsün. Hepsi silinmişse `null` döndürsün.",
        'Silinmiş node listede durmaya devam eder. Her birini kullanmadan önce neyle kontrol edersin?',
      ],
    ],
  });

  YENIDEN('grup', {
    b: {
      s: 'Mermi, çarptığı şeyin düşman olduğunu adından anlıyor. Bir orkla denedin, çalıştı. Şimdi sahneye ikinci bir ork koydun. Ne olur?',
      o: [
        'İkinci ork ölümsüz olur, adı Ork2',
        'İkisi birden hasar alır, adları aynı',
        'Godot aynı adla ikinci orku eklemez',
      ],
      n: [
        "Yan yana duran iki node'un adı aynı olamaz, Godot ikincinin adını değiştirir.",
        'Ekler, sadece adını değiştirir. Sorun da o yeni adda çıkıyor.',
      ],
      a: "Aynı parent'ın altında iki node aynı adı alamaz, Godot ikinciye Ork2 der. Mermi de onu düşman saymaz. Bunun için node'lara etiket verirsin. Godot'da bunun adı **grup**.",
    },
    k: `Grup, node'lara verdiğin bir etikettir. Aynı etiketi taşıyan bütün node'lara, ağacın neresinde olurlarsa olsunlar birlikte ulaşırsın.

Bölümde otuz lamba olsun ve elektrik kesilince hepsi sönsün. Lambaları tek tek bulmak yerine hepsini [["lamp"]] grubuna koyarsın:

~~~
get_tree().get_nodes_in_group("lamp")
get_tree().call_group("lamp", "turn", false)
node.is_in_group("lamp")
~~~

- İlk satır gruptaki bütün node'ları bir dizide verir.
- İkinci satır hepsinde [[turn(false)]] çağırır.
- Üçüncü satır bu node'un grupta olup olmadığına bakar.

Bir node'u gruba editördeki Gruplar (Groups) panelinden ya da [[add_to_group("lamp")]] ile eklersin. Aynı node birden çok grupta olabilir.

Grup adını yanlış yazarsan Godot hata vermez, boş bir liste döndürür. Bir şey çalışmıyorsa önce grubun adını kontrol et.

### Adla tanımak neden bozulur?

[[if body.name == "Orc"]] sadece tek ork varken çalışır, çünkü ikinci orkun adı farklı olur. Bunun yerine gruba bak. Hasar alıp alamadığını öğrenmek istiyorsan [[has_method("take_damage")]] ile sorabilirsin.

### Aşağı çağır, yukarı signal gönder

Düşmanın içinden puan yazısına ulaşan şu satıra bak:

~~~
get_parent().get_parent().get_node(
    "UI/Score").text = "10"
~~~

Düşman yukarı doğru iki kez çıkıp yazıyı arıyor. Onu başka bir bölüme koyduğunda bu yol bozulabilir.

Godot'da işe yarayan bir düzen şöyle: parent çocuğunu bilir ve onun fonksiyonunu çağırır, çocuk ise parent'ına signal ile haber verir. Mesela sandık açıldığını haber versin, bölüm de altındaki sandıkları dinlesin:

~~~
for c in $Chests.get_children():
    c.opened.connect(_on_chest_opened)
~~~

Sandığın kodunda altın yazısıyla ilgili tek satır yok. Onu her bölüme koyabilirsin.`,
    c: [
      [
        'Grup sadece etiketi taşıyanları sayar, `get_child_count()` ise bütün çocukları. `i` 1 iken etiket verilmedi.',
        [
          "Ortadaki node'a etiket verilmedi, grupta iki node var.",
          'Üç node da ağaca eklendi. Etiketi olmayan da çocuk sayılır.',
        ],
      ],
      [
        '`call_group` sadece o etiketi taşıyanlara ulaşır. İlk ork grupta olmadığı için hiç hasar almadı.',
        [
          'İlk orkun etiketi yok, vuruş ona gitmedi.',
          "İkinci orkun sırası 1, yani 0'dan büyük. O da grupta.",
          'Tam tersi. Grupta olmayan ilk ork.',
        ],
      ],
      [
        'Bir node birçok grupta olabilir, birinden çıkarmak ötekine dokunmaz. Ork artık düşman sayılmaz ama uçmaya devam eder.',
        [
          'Sadece "enemy" etiketi kaldırıldı, "flying" duruyor.',
          '"enemy" etiketi `remove_from_group` ile kaldırıldı.',
          'Kaldırılan grup "enemy" idi, "flying" değil.',
        ],
      ],
    ],
    h: [
      [
        '`connect` parantezinin içindeki fonksiyon orada çağrılıyor mu, yoksa sadece adı mı veriliyor?',
        'Parantez yazınca fonksiyon o anda çalışır ve onun sonucu bağlanmaya çalışılır. Bağlarken sadece adını yaz.',
        'HATA:connect() bir fonksiyon bekler: signal.connect(fonksiyon_adi) — parantezsiz',
      ],
      [
        'İkinci ork eklenince adı hâlâ "Orc" mu kalıyor?',
        'Aynı parent\'ın altında iki "Orc" olamaz, Godot ikincinin adını değiştirir. Ork olup olmadığını adına bakarak sorma, gruba bak.',
        '1',
      ],
      [
        'Düşmanlar hangi gruba eklendi, kod hangi grubu arıyor? Harf harf karşılaştır.',
        'Grup adında bir harf bile farklıysa Godot hata vermez, boş liste döndürür. Bölüm, içinde düşman varken "temizlendi" sayılırdı.',
        'kalan: 0',
      ],
    ],
    g: [
      [
        'Odada kaç eşya kaldı? `count_items` çocukların arasından bu grupta olup silinmeyi beklemeyenleri saysın. `get_children()`, `is_in_group` ve `is_queued_for_deletion()` kullan.',
        'Çocuk hem grupta olmalı hem de silinme sırasında olmamalı. İki şartı tek `if` içinde sorabilirsin.',
      ],
      [
        "Bütün düşmanlar ölünce kapı açılacak. `watch_enemy` her düşmanın `died` signal'ine bağlansın. Düşman öldükçe `remaining` azalsın, sonuncusu ölünce `cleared` gönderilsin.",
        'Azaltma işi için ayrı bir fonksiyon yaz ve her düşmanın haberine onu bağla. Sonuncunun öldüğünü hangi sayıdan anlarsın?',
      ],
      [
        'Mermi neye çarptığını bilmiyor. `hit`, hedefin `take_damage` fonksiyonu varsa onu `n` ile çağırsın ve `true` döndürsün. Yoksa sadece `false` döndürsün.',
        'Hedefin sınıfını sormana gerek yok. Bir nesnede belli bir fonksiyonun olup olmadığını soran `has_method` işini görür.',
      ],
    ],
  });

  YENIDEN('bekle', {
    b: {
      s: 'Sandık kısa bir süre bekleyip 50 altın veriyor. Oyuncu heyecanlandı, süre dolmadan düğmeye üç kez bastı. Sonunda kaç altını olur?',
      o: ['150', '50', '100'],
      n: [
        'Sandığın bir kez açılması için bunu kontrol eden bir satır gerekirdi. Kodda öyle bir satır yok.',
        'Üç basışın üçü de [[open()]] fonksiyonunu başlattı, hiçbiri kaybolmadı.',
      ],
      a: '[[await]] oyunu durdurmaz, sadece o fonksiyonu bekletir. Üç basış, [[open()]] fonksiyonunu üç kez başlattı. Üçü de bekleyip 50 altın verdi! Sandık açılmaya başladığında bunu bir değişkene yazarsan sonraki basışları geri çevirebilirsin.',
    },
    k: `[[await]], fonksiyonu bir signal gelene kadar bekletir. O sırada oyun devam eder ve yeni basışları almayı sürdürür. Signal gelince fonksiyon kaldığı satırdan devam eder.

Oyuncu ölünce "Kaybettin" yazısı bir saniye görünsün, sonra bölüm yeniden başlasın:

~~~
func game_over() -> void:
    $Text.text = "Kaybettin"
    await get_tree().create_timer(1.0).timeout
    get_tree().reload_current_scene()
~~~

- [[create_timer(1.0)]] bir saniyelik bir sayaç oluşturur.
- [[timeout]] süre dolunca gönderilen signal. [[await]] onu bekler. İkisinden birini unutursan kod hiç beklemeden geçer.
- Bir saniye sonra son satır çalışır ve bölüm yeniden yüklenir.

İçinde [[await]] olan başka bir fonksiyonun bitmesini de bekleyebilirsin: [[await open_door()]]. Başına [[await]] koymazsan kapı açılırken alttaki satırlar çalışmaya devam eder.

### Tween

Tween, bir değeri zaman içinde yavaş yavaş değiştirir. Mesela bir kapı 0.4 saniyede yukarı kaysın, ardından görünmez olsun:

~~~
var tw := create_tween()
tw.tween_property($Door,
    "position", Vector2(0, -60), 0.4)
tw.tween_property($Door,
    "modulate:a", 0.0, 0.2)
await tw.finished
~~~

[[tween_property]] sırayla şunları ister: node, değişecek özellik, varacağı değer ve süre. [[modulate:a]] node'un saydamlığıdır, 0 olunca görünmez. [[finished]] signal'i bütün adımlar bitince gelir.

- Adımlar sırayla çalışır. Aynı anda çalışmalarını istersen [[tw.set_parallel()]] yaz.
- Hareket sona doğru yavaşlasın istersen satırın sonuna [[.set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)]] ekle. Sadece [[set_ease]] yazarsan bir şey değişmez.

### Beklerken neler olabilir?

- **Hedef ölebilir.** Bekleyişten sonra onu kullanacaksan önce [[is_instance_valid]] ile bak.
- **Oyuncu bir daha basabilir.** Fonksiyon her basışta yeniden başlar. Meşgul olduğunu bir [[bool]] değişkende tut ve bunu beklemeye başlamadan önce yaz.
- **Her karede yeni bir bekleyiş başlayabilir.** Bu yüzden [[_process]] içinde [[await]] kullanma.

### Dene

Sandığın çalışınca süre dolmadan düğmeye birkaç kez bas. Kaç ödül geldi?`,
    c: [
      [
        "`await` sadece kendi fonksiyonunu bekletir. `_ready` beklemeden devam ettiği için 2, 3'ten önce yazılır.",
        [
          '`work()` beklerken `_ready` durmuyor, "2" satırına geçiyor.',
          '`print("1")` bekleyişten önce, hemen çalışıyor.',
        ],
      ],
      [
        '`_ready` ikisini de başlatıp beklemeden devam eder. Sonra süresi önce dolan önce yazar.',
        [
          'İki yemek de bekliyor. "ocak yandı" ise hemen yazılıyor.',
          'Çorba önce kondu ama 0.3 saniye sürüyor, yumurta 0.1 saniye.',
          '`_ready` yemekleri beklemiyor, ocak mesajı en başta geliyor.',
        ],
      ],
      [
        'İlk çağrı `busy` değerini true yapıp beklemeye geçti. İkincisi bunu görüp hemen çıktı. Sandık iki kez açılamaz.',
        [
          'İkinci çağrıda `busy` true, o çağrı "açıldı" satırına varmıyor.',
          '"açıldı" 0.1 saniye sonra geliyor. "meşgul" ise beklemeden yazılıyor.',
          'İlk çağrı geldiğinde `busy` daha false idi, o geçti.',
        ],
      ],
    ],
    h: [
      [
        '`load_game` içinde bir bekleyiş var. `_ready` onun bitmesini bekliyor mu?',
        'Harita yüklenmeden oyun başlıyordu. Bekleyen bir fonksiyonun bitmesini istiyorsan çağrının önüne de `await` yaz.',
        'oyun başladı\nyüklendi',
      ],
      [
        'Konum yazdırıldığında hareket bitmiş mi? Kodda gerçekten bekleyen bir satır ara.',
        "Signal'in adını yazmak onu beklemek için yetmez. `await` olmayınca kod hemen devam ediyor ve konumu hareket başlamadan okuyordu.",
        '(0.0, 0.0)',
      ],
      [
        '0.3 saniye beklenmesi gerekiyordu. `await` burada bir signal mi bekliyor, sayacın kendisini mi?',
        "`create_timer` sana sayacın kendisini verir. Beklenecek şey onun `timeout` signal'i. Onu yazmayınca `await` hiç durmadan geçiyordu.",
        'başla\nharita hazır',
      ],
    ],
    g: [
      [
        'Konuşma kutusuna daktilo efekti yap. `write` önce yazıyı boşaltsın, sonra harfleri 0.05 saniye arayla tek tek `label_text` değişkenine eklesin. Sonunda `done` gönderilsin.',
        'Bir metni `for` ile gezersen her turda bir harf gelir. Bekleyiş döngünün içinde mi olmalı, dışında mı?',
      ],
      [
        'Hasar alınca karakter yanıp sönsün. `blink` şunu `n` kez yapsın: `is_shown` false olsun, 0.1 saniye beklesin, true olsun, yine 0.1 saniye beklesin.',
        'Bir yanıp sönmede iki bekleyiş var. Biri gizliyken, biri görünürken.',
      ],
      [
        "Yetenek yavaş yavaş dolsun. `fill`, `energy` değerini 1'er artırarak 3'e çıkarsın ve her artıştan önce 0.1 saniye beklesin. Sonunda `filled` gönderilsin. Dolum sürerken gelen ikinci çağrı bir şey yapmasın.",
        '`filling` ne zaman true, ne zaman yeniden false olmalı? İkinci çağrı ilk bekleyiş sırasında gelebilir.',
      ],
    ],
  });

  YENIDEN('sahneuret', {
    b: {
      s: 'Canı 10 olan bir slime yaptın. Slime oyuna girerken can çubuğunu kuruyor. Çubukta kaç yazar?',
      o: ['3', '10', '0'],
      n: [
        '10 en sonda yazılıyor. Çubuk o satırdan önce kurulmuş oluyor.',
        '[[health]] boş değil, slime 3 canla oluşuyor.',
      ],
      a: "[[add_child]] yazdığın anda slime ağaca girer ve [[_ready()]] çalışır. Çubuk orada 3 ile kuruldu, sen 10'u sonra yazdın. Bu iki satırın yerini değiştirince düzelir.",
    },
    k: `PackedScene, kaydettiğin bir sahnedir. Sahneyi bir kez hazırlarsın, sonra [[instantiate()]] ile ondan istediğin kadar kopya çıkarırsın. Her kopyanın kendi node'ları ve kendi değerleri olur.

Ateş eden bir taret düşün. Mermiyi [[bullet.tscn]] olarak bir kez kaydedersin, taret her atışta yeni bir tane oluşturur:

~~~
const BULLET := preload("res://bullet.tscn")

func shoot(place: Vector2) -> void:
    var b = BULLET.instantiate()
    b.position = place
    b.damage = 4
    add_child(b)
~~~

- [[instantiate()]] yeni mermiyi oluşturur ama mermi daha oyunda değildir.
- Sonraki iki satır yerini ve hasarını ayarlar.
- [[add_child()]] mermiyi oyuna ekler.

### Sıra neden önemli?

[[add_child()]] çalıştığı anda yeni node'un [[_ready()]] fonksiyonu da çalışır. Can çubuğu orada kuruluyorsa o andaki canı okur. Can, konum gibi başlangıç değerlerini bu yüzden eklemeden önce yaz.

### Sahneyi almanın üç yolu

- [[preload]] sahneyi script yüklenirken alır. Yolun sabit olması gerekir.
- [[load]] o satıra gelince alır. Sahne büyükse oyun bir an takılabilir.
- [[@export var scene: PackedScene]] yazarsan sahneyi editörde sürükleyip bırakırsın. Kodu değiştirmeden slime yerine ork koyabildiğin için çoğu zaman en rahatı budur.

### Nereye eklemeli?

Mermiyi oyuncunun çocuğu yaparsan oyuncu yürüyünce mermi de onunla kayar, dönünce o da döner. Oluşturduklarını ayrı bir node'un altına ekle. Bu derste slime'lar [[$Enemies]] altında duracak. Kaç tane olduklarını da oradan [[get_child_count()]] ile sayarsın.

### Belli aralıklarla oluşturmak

Sahneye bir Timer node'u koy. Süresi her dolduğunda [[timeout]] signal'ini gönderir, [[start()]] ile başlar. Bu sahnedeki sayacın adı [[$TimerNode]].`,
    c: [
      [
        '`add_child` yazıldığı anda `_ready` çalıştı ve eski değeri kaydetti. 9 sonradan geldi. Ayarları eklemeden önce yap.',
        [
          '`first` değeri `_ready` içinde kaydedildi, o sırada `d` hâlâ 1 idi.',
          '`d` sondan bir önceki satırda 9 oldu, ikinci sayı onu okuyor.',
        ],
      ],
      [
        "Mermi senin çocuğun olduğu için sen yürüyünce o da haritada 30'a kaydı. Mermileri oyuncunun dışında ayrı bir node'a koymanın sebebi bu.",
        [
          '`position` sana göre ölçülür. Mermi sana göre yerinden oynamadı.',
          'Parent 30 piksel kaydı, çocuğun haritadaki yeri de onunla kayar.',
          'İkisi yer değiştirmiş. İlk satır sana göre olan yeri yazıyor.',
        ],
      ],
      [
        'Sınır dolunca yenisi eklenmez. Biri silinince yer açılır, sonraki çağrı onu doldurur ve sayı yine 2 olur.',
        [
          'Beş çağrının üçü sınıra takıldı.',
          'Silmeden sonra `spawn()` bir kez daha çağrıldı.',
          "`>= max_count` kontrolü sayının 2'yi geçmesine izin vermiyor.",
        ],
      ],
    ],
    h: [
      [
        'Döngü üç kez dönüyor. `add_child` satırına her turda ayrı bir node mu geliyor?',
        "Aynı node iki kez eklenemez, bir node'un tek parent'ı olur. `duplicate()` her turda yeni bir kopya verir.",
        'HATA:"@Label" node\'unun zaten bir parent\'ı var. Önce remove_child() ile ayır.',
      ],
      [
        "Üç slime'ın konumu nasıl hesaplanıyor? Döngünün sayacı hesaba giriyor mu?",
        'Üç slime üst üste duruyordu, ekranda tek slime varmış gibi görünüyordu. Konumu döngü sayacıyla çarpınca yan yana dizilirler.',
        '40.0\n40.0\n40.0',
      ],
      [
        'Sayım `Bullets` içinde yapılıyor. Mermiler gerçekten onun altına mı ekleniyor?',
        'Başında node yazmayan `add_child`, script\'in olduğu node\'a ekler. `Bullets` boş kalırdı, "en çok 10 mermi" gibi bir sınır da hiç işe yaramazdı.',
        'ekranda 0',
      ],
    ],
    g: [
      [
        'Envanter kutularını yeniden çiz. `boxes` önce eski çocukları `queue_free` ile silsin, sonra `n` tane `Label` eklesin. Yazıları sırayla "1", "2", "3" diye gitsin.',
        '`for i in n` 0\'dan başlar, ilk yazı ise "1" olmalı. `text` alanı metin ister.',
      ],
      [
        'Boss mermileri halka halinde saçıyor. `ring`, `n` tane `Node2D` oluşturup `r` yarıçaplı çembere eşit aralıkla dizsin ve çocuk yapsın. İlki sağda olsun, `Vector2.RIGHT.rotated(angle)` işini görür.',
        'Tam tur `TAU` kadardır. Bunu mermi sayısına bölersen iki mermi arasındaki açıyı bulursun.',
      ],
      [
        'Yerde kan lekesi birikmesin. `clean`, çocuk sayısı `max_count` değerini aşıyorsa en eskilerden başlayıp `free()` ile silsin.',
        'En eski çocuk listenin başındadır. Her silmeden sonra sayıya yeniden bakman gerekir.',
      ],
    ],
  });

  YENIDEN('otoyol', {
    b: {
      s: "Köyde 50 altın topladın. [[gold]] değişkeni Oyuncu'nun script'inde. Mağaraya girince Godot köy sahnesini kapatıp mağara sahnesini açtı. Orada da bir Oyuncu var. Kaç altının var?",
      o: [
        "0, 50 altın köydeki Oyuncu'yla silindi",
        '50, değişkenler oyun açıkken silinmez',
        '50, yeni Oyuncu eskisinin kopyasıdır',
      ],
      n: [
        'Değişken, içinde durduğu node ile birlikte silinir. Oyunun açık kalması onu korumaz.',
        'Yeni Oyuncu sahne dosyasından oluşturulur. Eskisinin o anki altınını bilmez.',
      ],
      a: "Sahne değişince eski sahnedeki her şey silinir, köydeki Oyuncu da. Mağaradaki Oyuncu yeni biridir, altını 0'dan başlar. Kaybolmaması gereken şeyler için sahnelerin dışında duran bir node lazım. Godot'da buna **Autoload** denir.",
    },
    k: `Autoload, oyun açılınca yüklenen ve sahne değişse de silinmeyen bir node'dur. Altın ve ayarlar gibi sonraki sahnede de gereken bilgileri burada tutarsın.

Bir script'i Proje Ayarları → Globals → Autoload bölümünden eklersin. Godot onu [[/root]] altına koyar. Sen de her yerden adıyla ulaşırsın: [[Events.gold]].

### Ne için kullanılır?

- **Oyunun durumu:** altın, açılan bölümler, ayarlar.
- **Ortak signal'ler** (event bus): birbirinden uzak parçalar bunlarla haberleşir.

Mesela mağarada bir anahtar bulunduğunda ekranın köşesindeki yazı değişsin. Anahtar ile yazı ayrı sahnelerde duruyor:

~~~
# Events.gd
extends Node
signal key_found(color: String)

# anahtar
Events.key_found.emit("red")

# yazı (başka bir sahnede)
Events.key_found.connect(_show_key)
~~~

Anahtar haberi [[Events]] üzerinden gönderiyor, yazı da oradan dinliyor. İkisi birbirinin nerede olduğunu bilmiyor. Sonra bir de ses eklemek istersen sesi aynı signal'e bağlarsın, anahtarın kodu değişmez.

### Bu derste

Autoload'ın kendisini yazacaksın. Sahnedeki [[Scoreboard]], [[Events.gold_changed]] signal'ini dinliyor ve gönderdiğin sayıyı gösteriyor.

### Ne kadar süre saklanır?

Autoload, oyun kapanana kadar yaşar. Oyuncu ana menüye dönüp yeni oyuna başladığında eski altın hâlâ oradadır, hangi değerleri sıfırlayacağını senin yazman gerekir. Oyunu kapatıp açınca da kalmasını istediğin bilgileri ayrıca dosyaya kaydedersin.

### Sık yapılan hata

Her şeyi Autoload'a koyarsan oyunun her yeri aynı değişkenleri değiştirebilir ve altını kimin azalttığını bulmak zorlaşır. Parent ile çocuğu arasında normal bir signal yeter.`,
    c: [
      [
        "Bir signal'e birden çok dinleyici bağlanabilir. Bağlandıkları sırayla çalışırlar.",
        ['Önce ses bağlandı, haberi de önce o alır.', 'İkinci bağlantı birincinin yerini almaz, ikisi de çalışır.'],
      ],
      [
        '`disconnect` tek dinleyiciyi çıkarır, ötekiler dinlemeye devam eder. Yazı artık bağlı olmadığı için sadece ses çalışır.',
        [
          'Haber gönderilmeden önce yazının bağlantısı kaldırıldı.',
          'Bağlantısı kaldırılan yazıydı, ses hâlâ dinliyor.',
          'Kaldırılan yazı sona atılmaz, haberi hiç almaz.',
        ],
      ],
      [
        'Signal eski haberleri saklamaz. İlk gönderimde dinleyen yoktu, sadece ikincisi duyuldu.',
        [
          'İlk haber gittiğinde bağlantı daha kurulmamıştı.',
          'Haber gönderilince bağlı fonksiyon hemen çalışır, "son" satırını beklemez.',
          'İkinci haberden önce bağlantı kuruldu, o duyuldu.',
        ],
      ],
    ],
    h: [
      [
        'Döngü listeyi gezerken aynı listeden eleman siliyor. "a" silinince "b" kaçıncı sıraya geçer?',
        'Gezdiğin listeden silince sıradaki eleman öne kayıyor ve atlanıyordu. Listenin kopyasını gez ya da `filter` ile yeni bir liste oluştur.',
        '["b"]',
      ],
      [
        "30 altınla 50'lik kılıç alınabiliyor. Kontrol fiyata bakıyor mu?",
        'Kod "borcum var mı?" diye soruyordu. "Param yetiyor mu?" diye sorması gerekirdi. Oyuncu 30 altınla 50\'lik kılıcı alıp -20\'ye düşüyordu.',
        'true -20',
      ],
      [
        '2 slime gerekiyordu, tek seferde 3 slime öldü. `remaining` kaç oldu?',
        "Tek seferde 3 slime ölünce sayaç 2'den -1'e atlıyor, 0'a hiç uğramıyordu. Görev sonsuza kadar açık kalırdı.",
        '',
      ],
    ],
    g: [
      [
        "Oyunun ayarlarını tutan `Settings` sınıfını yaz. `write` bir ayarı adıyla kaydetsin ve `changed` signal'ini ad ve değerle göndersin. Aynı değer yeniden yazılırsa haber gitmesin. `take` ayarı okusun, ayar yoksa `default_value` döndürsün.",
        'Ayarları bir sözlükte tutabilirsin. Haberi göndermeden önce o ad kayıtlı mı ve değeri aynı mı, ikisine de bak.',
      ],
      [
        'Olayları adıyla dinleten küçük bir sistem yaz. `listen(event, f)` fonksiyonu o olaya kaydetsin. `send(event, data)` o olaya kayıtlı bütün fonksiyonları `data` ile çağırsın. Dinleyen yoksa bir şey olmasın.',
        'Sözlükte her olayın karşısında bir fonksiyon listesi dursun. Bir olay ilk kez geldiğinde o liste daha yok. Fonksiyonu `f.call(data)` ile çağırırsın.',
      ],
      [
        "Oyun bitti, rekor kırıldı mı? `report_score` içindeki `p`, `record_score` değerinden büyükse rekoru güncelle ve `new_record` signal'ini `p` ile gönder. Değilse hiçbir şey yapma.",
        'Rekora eşit skor yeni rekor sayılmaz. Haberi göndermeden önce rekoru değiştir.',
      ],
    ],
  });

  YENIDEN('arayuz', {
    b: {
      s: "Esc'e basınca menü açılıyor ve [[get_tree().paused = true]] çalışıyor. Oyun durdu, güzel. Oyuncu şimdi menüdeki Devam düğmesine basıyor. Ne olur?",
      o: ['Hiçbir şey, düğme de dondu', 'Oyun sürer, düğmeler donmaz', 'Menü kapanır, oyun donuk kalır'],
      n: [
        "Düğmeler de sahnedeki öbür node'lar gibi durur. Onlar için ayrı bir kural yok.",
        'Menüyü kapatacak olan düğmenin kendisi. O da durduğu için basışı almıyor.',
      ],
      a: "[[paused]] bütün ağacı durdurur, menü de ağacın içinde. Oyuncu kendi menüsünden çıkamaz. Her node'a oyun durunca ne yapacağını ayrıca söyleyebilirsin. Çocuklar da parent'larına uyar.",
    },
    k: `Menüler ve yazılar Control node'larıyla yapılır. [[Label]] yazı gösterir, [[Button]] basılır, [[ProgressBar]] çubuk çizer.

Yerlerini elle vermek yerine onları [[VBoxContainer]] gibi bir Container içine koy. Ekran boyutu değişince kendileri dizilir. Hepsini bir [[CanvasLayer]] altına koyarsan kamera hareket ettiğinde ekrandaki yerlerinde kalırlar.

### Düğmeler

Düğmeye basılınca [[pressed]] signal'i gönderilir. Bu signal yanında bir değer taşımaz. Fonksiyonun bir değer bekliyorsa onu [[bind]] ile verirsin:

~~~
$Shop/Buy.pressed.connect(buy.bind("potion"))
~~~

Düğmeye her basıldığında [[buy("potion")]] çalışır.

### Can çubuğu

[[ProgressBar]] en fazla [[max_value]] kadar dolar, bu değer başta 100'dür. Çubuğun sınırı 100 iken [[value]] için 250 yazarsan 100'de kalır. Bu yüzden önce sınırı, sonra değeri ver.

### Tuşları okumak

Yürümek gibi tuş basılı kaldıkça süren işlerde her karede [[Input.is_action_pressed("right")]] diye sorarsın. Harita açmak gibi tek basış gereken işler için [[_unhandled_input(event)]] yazarsın:

~~~
func _unhandled_input(event: InputEvent):
    if event.is_action_pressed("map"):
        toggle_map()
~~~

[[_unhandled_input]] sadece arayüzün kullanmadığı basışları alır. Böylece oyuncu bir düğmeye tıkladığında arkadaki karakter ateş etmez.

[["map"]] bir tuşun değil, aksiyonun adıdır. Aksiyonları Proje Ayarları → Girdi Haritası (Input Map) bölümünde tuşlara bağlarsın. Tuşu sonradan değiştirirsen kod aynı kalır.

### Duraklatma

[[get_tree().paused = true]] ağaçtaki node'ları durdurur, menü de buna dahildir. Bir node'un o sırada ne yapacağını [[process_mode]] belirler:

- [[Node.PROCESS_MODE_PAUSABLE]]: oyun durunca bu da durur.
- [[Node.PROCESS_MODE_ALWAYS]]: oyun dursa da çalışır.

Mesela müzik duraklatınca kesilmesin istiyorsan:

~~~
$Music.process_mode = Node.PROCESS_MODE_ALWAYS
~~~

Sen ayarlamadıysan çocuklar parent'larına uyar. En üstteki node'u ALWAYS yaparsan altındaki dünya da durmaz. O zaman dünyaya ayrıca PAUSABLE vermen gerekir.

### Sık yapılan hata

Menüyü açan tuş çalışıyor ama kapatmıyorsa basışı okuyan node da durmuş olabilir. Oyunu durduran ve yeniden başlatan kod, oyun dururken de çalışmalı.`,
    c: [
      [
        "250 yazıldığı anda üst sınır 100 idi, çubuk 100'de kaldı. Önce `max_value`, sonra `value` yazılmalı.",
        [
          'Sınır o anda 100 idi. 300 bir satır sonra geldi.',
          'Sınırı büyütmek çubuğu doldurmaz, sadece dolabileceği yeri artırır.',
        ],
      ],
      [
        'Her düğmeye `bind` ile kendi numarası verildi. `get_child(1)` ikinci düğmedir, onun numarası da 2.',
        [
          "Çocuklar 0'dan sayılır. 1 numaralı çocuk ikinci düğme.",
          'Üçüncü düğme `get_child(2)` olurdu.',
          'Döngü düğmeleri sadece bağladı. Basılan tek düğme var.',
        ],
      ],
      [
        'Menüyü gizleyince içindekiler ekrandan kalkar ama kendi `visible` ayarları değişmez. Menü açılınca eski hallerine dönerler.',
        [
          'Gizlenen menü. Düğmenin kendi `visible` ayarına kimse dokunmadı.',
          "Parent'ı gizli olan düğme ekranda da görünmez.",
          'Cevaplar yer değiştirmiş. Önce düğmenin kendi ayarı yazılıyor.',
        ],
      ],
    ],
    h: [
      [
        '`pick` bir değer bekliyor. Düğmeye basılınca ona bir şey gönderiliyor mu?',
        '`pressed` yanında bir değer göndermez, `pick` ise bir tane bekliyor. Değeri `bind(2)` ile bağlarken verirsin.',
        'HATA:"pick" 1 argüman bekliyor, 0 verildi',
      ],
      [
        '`text` ne tür bir değer ister, `score` ne tür?',
        '`text` metin ister, sayı verince Godot atamayı reddeder. `str()` sayıyı metne çevirir.',
        'HATA:String bekleniyordu, int verildi (str() ile çevirebilirsin)',
      ],
      [
        '60 / 100 işleminin sonucu bu kodda kaç çıkıyor? İki sayı da tam sayı.',
        'İki `int` bölününce 60 / 100 sıfır eder, can çubuğu hep kırmızı yanardı. Sayılardan birini `float()` yapınca küsurat kalır.',
        'red\nred',
      ],
    ],
    g: [
      [
        'Bölüm seçme menüsünü kur. `build_menu` her ad için, üstünde o ad yazan bir `Button` eklesin. Düğmeye basılınca `pick` o adla çağrılsın.',
        '`pressed` hangi düğmeye basıldığını söylemez. Adı bağlarken vermen gerekiyor.',
      ],
      [
        'Düşmanın üstünde canı yazsın. `write_health` yazıyı `"30/100"` biçiminde göstersin. Can tam doluysa etiketi gizlesin, yoksa göstersin.',
        'Can azalınca etiket geri gelmeli. Sadece gizlemeyi yazarsan bir daha görünmez.',
      ],
      [
        '"Ödülü al" düğmesi bir kez çalışsın. `single_press` düğmeyi hazırlasın: basılınca `disabled` değeri true olsun ve `f` çağrılsın.',
        'Düğmeyi hemen kapatırsan hiç basılamaz. İki iş de basıldığı anda yapılmalı.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
