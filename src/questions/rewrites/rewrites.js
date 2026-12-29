/* rewrites.js — yeni dille yazılmış ders metinleri. Diğer bütün ders ve soru dosyalarından sonra yüklenir.
   YENIDEN(ders id, {
     b: açılış bilmecesi { s: soru, o: [şıklar, ilki doğru], n: [yanlış şıkların açıklaması, aynı sırayla], a: cevap },
     k: Defter, d: "Derine in" anlatımı (örnek kodu ve çıktısı deep_dive.js içinden gelir),
     c: çıktı tahmini  [[açıklama, [yanlış şıkların açıklaması]]],
     h: hata avı       [[ilk yanlışta ipucu, açıklama, şu anki çıktı]],
     g: kod görevi     [[görev, testler geçmeyince ipucu]],
     s: kavram sorusu  { s, o, n, a }, kav: { ne, ara } })
   Sorular derste durdukları sırayla yazılır, kod ve testler değişmez. Yazılmayan alan eski haliyle kalır.
   Defter'de "### " ile başlayan satır ara başlıktır. */
(function (root) {
  'use strict';
  const bt = s => s.replace(/\[\[(.+?)\]\](?!\])/g, '`$1`');
  const md = s =>
    s
      .trim()
      .split(/^### (.+)$/m)
      .map((p, i) => (i % 2 ? '<h4>' + p + '</h4>' : p.trim() ? root.DERSMD(p) : ''))
      .join('');
  function YENIDEN(id, o) {
    const L = root.LESSONS.find(l => l.id === id);
    if (!L) throw new Error('yeniden: ' + id + ' yok');
    const sat = s => root.DERSMD(s).replace(/^<p>|<\/p>$/g, '');
    if (o.b) Object.assign(L.bilmece, { s: md(o.b.s), o: o.b.o.map(sat), n: o.b.n.map(sat), a: md(o.b.a) });
    if (o.k) {
      const D = (root.DERIN || {})[id];
      if (D && !o.d) throw new Error('yeniden: ' + id + ' Derine in yazısı eksik');
      L.konu =
        md(o.k) +
        (D
          ? '<div class="derin"><h3>Derine in</h3>' +
            md(o.d + '\n\n~~~\n' + D[1] + '\n~~~\n\n**Çıktı:**\n\n~~~\n' + D[2] + '\n~~~') +
            '</div>'
          : '');
      if ((root.ZOR || {})[id]) root.ZOR[id].konu = md(o.k);
    }
    for (const [tp, alan] of [
      ['c', 'c'],
      ['h', 'h'],
      ['k', 'g'],
    ])
      if (o[alan]) {
        const q = [root.QUIZ[id][tp], ...((root.QUIZEK[id] || {})[tp] || [])];
        if (q.length !== o[alan].length)
          throw new Error(`yeniden: ${id} ${alan} için ${q.length} soru var, ${o[alan].length} yazılmış`);
        o[alan].forEach((x, i) => {
          if (tp === 'c') Object.assign(q[i], { a: bt(x[0]), n: x[1].map(bt) });
          else if (tp === 'h') Object.assign(q[i], { hint: bt(x[0]), a: bt(x[1]), actual: x[2] });
          else Object.assign(q[i], { g: bt(x[0]), hint: bt(x[1]) });
        });
      }
    if (o.s) Object.assign(root.KAVRAM[id].soru, o.s);
    if (o.kav) Object.assign(root.KAVRAM[id], o.kav);
    L.yeniden = true;
  }
  root.YENIDEN = YENIDEN;

  YENIDEN('uyandir', {
    b: {
      s: 'Tuşa basıyorsun ama karakter yerinden kıpırdamıyor. Oysa onu yürüten kod çalışıyor. Sence neden?',
      o: ['[[SPEED]] 0 olduğu için', '[[direction]] yanlış yazıldığı için', 'Tuşlar bozuk olduğu için'],
      n: [
        'Yanlış yazılsaydı hata mesajı görürdün. Kod ise çalışıyor.',
        'Tuşlar çalışıyor. Sağa basınca [[direction]] 1 oluyor. Bu sayı neyle çarpılıyor?',
      ],
      a: 'Karakterin hızı [[direction * SPEED]]. [[SPEED]] 0 olunca sonuç da hep 0 çıkıyor. Hangi yöne basarsan bas, hız yok.',
    },
    k: `Sabit, bir değere verdiğin isimdir. [[const]] ile yazılır ve oyun çalışırken değişmez.

Karakterin yatay hızı iki sayının çarpımı. [[direction]] hangi yöne gideceğini, [[SPEED]] ise saniyede kaç piksel ilerleyeceğini söylüyor:

~~~
const SPEED = 0.0
~~~

Karakteri yürüten kod hazır ve hızı bu satırdan alıyor. Buradaki sayıyı değiştirince karakterin hızı da değişir. Görevde başka satırlar da göreceksin. Onları şimdilik geç, sonraki derslerde bakacaksın.

### Dene

Önce 100 yazıp yürü, sonra 200 yaz. Aynı platformu kaç saniyede geçiyorsun?`,
    c: [
      [
        '`SPEED` yazan yere 200 gelir. İkinci satır buna 50 ekler ve 250 yazar.',
        [
          '`SPEED` tırnak içinde yazılmamış. Bu yüzden adı yerine değeri yazılır.',
          'İkisi de sayı olduğu için `+` onları yan yana koymaz, toplar.',
        ],
      ],
      [
        'İsimlerin yerine değerleri gelir ve 3 × 20 hesaplanır.',
        [
          "320 çıkması için 3 ile 20'nin yan yana yazılması gerekirdi. `*` ise çarpma yapar.",
          'Tırnak olmadığı için işlemin kendisi değil, sonucu yazılır.',
        ],
      ],
    ],
    h: [
      [
        'Ekrana yazılan değer `SPEED`. Bu değer hangi satırda veriliyor?',
        '`print` satırı sağlam, `SPEED` ne ise onu yazıyor. 0 olan değeri 300 yapınca çıktı da düzelir.',
        'Hız: 0',
      ],
      [
        'Yürüme hızı doğru, sadece koşu hızı yanlış. O sayı hangi sabitte duruyor?',
        '`SPEED` yürüme hızı, `RUN` koşu hızı. İkisi de 100 olduğu için koşu tuşu bir şey değiştirmiyordu.',
        'Yürüme 100\nKoşu 100',
      ],
    ],
    g: [
      [
        'Karakter çok az zıplıyor. `JUMP_VELOCITY` değerini 500 yap.',
        'Sadece eşittir işaretinin sağındaki sayıyı değiştir, isim aynı kalsın.',
      ],
      [
        'Oyuncu tek vuruşta ölüyor. `MAX_HEALTH` 100 olsun.',
        'Oyuncunun canı `MAX_HEALTH` sabitinden geliyor. Şu an yanında hangi sayı var?',
      ],
      [
        "Düşman senden hızlı, kaçamıyorsun. `SPEED` 200 olarak kalsın, `ENEMY_SPEED` 120'ye insin.",
        'İki sabit var. Düşmanın hızını tutanı değiştir.',
      ],
    ],
  });

  YENIDEN('paralar', {
    b: {
      s: 'Üç para topladın, her biri 10 puan. Ama ekranda hâlâ 10 yazıyor! Oyun her parada bu satırı çalıştırıyor. Sorun ne?',
      o: ['Her para puanı baştan 10 yapıyor', 'Oyun sadece ilk parayı sayıyor', 'Üç para tek para sayılıyor'],
      n: [
        'Satır üç parada da çalışıyor. İkinci parada eski puana ne olduğuna bak.',
        'Oyun satırı her para için ayrı çalıştırıyor. Üçünde de aynı şey oluyor.',
      ],
      a: '[[score = 10]] puana ekleme yapmaz, puanı 10 yapar. Kaç para alırsan al, sonuç 10. Eklemek için [[+=]] kullan.',
    },
    k: `Değişken, oyunun aklında tuttuğu bir değerdir. Oyun sırasında değişebilir. Puan, can ve mermi sayısı birer değişkendir.

Bu derste puanı [[score]] tutuyor. [[var score = 0]] satırı onu oluşturur ve başta 0 yapar. Önceki derste kullandığın [[const]] ise oyun boyunca aynı kalan değerler içindir.

Fonksiyon, adı olan bir kod parçasıdır. Bir para topladığında oyun [[coin_collected]] fonksiyonunu çağırır, yani içindeki satırları çalıştırır. Puanı burada artıracaksın. Artırmak için [[+=]] kullanılır:

~~~
score += 5    # puanı 5 artır
~~~

Puan 20 ise bu satırdan sonra 25 olur. [[#]] işaretinden sonrası nottur, bilgisayar orayı okumaz.

### Dene

[[score = 5]] ve [[score += 5]] ilk parada aynı sonucu verir, ikisinde de puan 5 olur. Fark ikinci parada çıkar: birincisi 5'te kalır, ikincisi 10 olur. Bu yüzden kodunu tek parayla deneyip bırakma.`,
    c: [
      [
        "5'e iki kez 10 eklenir: 15, sonra 25.",
        ["Puan 0'dan değil, 5'ten başlıyor.", '`+=` eski puanı silmez, üstüne ekler.'],
      ],
      [
        '`print` değeri sadece gösterir, değiştirmez. Azaltan satır bir kez çalıştığı için iki satırda da 7 yazar.',
        ['İkinci `print` satırından önce yeni bir azaltma yok.', 'Azaltma, ilk `print` satırından önce yapılıyor.'],
      ],
    ],
    h: [
      [
        '`coins` iki kez çalışıyor. İkinci seferde eski puana ne oluyor?',
        '`=` eski puanı silip yerine 10 yazıyordu. `+=` eski puanın üstüne ekler.',
        '10',
      ],
      [
        'Can hangi satırda değişiyor? Oradaki işarete bak.',
        "Diken canı 1 artırıyordu. Azaltmak için `-=` yazılır, can 3'ten 2'ye iner.",
        '4',
      ],
    ],
    g: [
      ['Düşman ölünce `score` 50 artsın.', 'İki düşman ölünce puan 100 olmalı. Eski puanı koruyan işaret hangisiydi?'],
      ['Oyuncu dikene basınca `health` 1 azalsın.', 'Can 3 ile başlıyor. İki kez basınca 1 kalmalı.'],
      ['Sandık hem 25 altın hem 1 anahtar versin.', 'Altın satırı hazır. Anahtar için altına benzer bir satır ekle.'],
    ],
  });

  YENIDEN('yuru', {
    b: {
      s: "Karakter artık yavaş yavaş hızlanıyor. Hızı her karede 100'e doğru 30 yaklaşıyor. Dört kare sonra hızı kaç olur?",
      o: ['100.0', '120.0', '90.0', '30.0'],
      n: [
        'Dört kez 30 eklersen 120 eder. Ama [[move_toward]] hedefi geçmez.',
        '90 üçüncü karedeki hız. Bir kare daha var.',
        '30 ilk karedeki hız. Döngü dört kez çalışıyor.',
      ],
      a: "Hız sırayla 30, 60, 90 ve 100 olur. [[move_toward]] hedefi geçmez, 100'e gelince durur. Hız birkaç karede arttığı için karakter ağırlığı varmış gibi hızlanır.",
    },
    k: `İvme, hızın ne kadar çabuk değiştiğidir. İvme yoksa karakter tuşa bastığın karede tam hıza çıkar, tuşu bıraktığın karede de durur.

Bu derste yürüyüşe üç ayar ekleyeceksin:

- **İvme:** Hız her karede hedefe biraz yaklaşır.
- **Sürtünme:** Tuşu bırakınca karakter kayarak durur.
- **Hava kontrolü:** Havadayken yön değiştirmek daha uzun sürer.

Üçünü de aynı fonksiyonla yazacaksın:

~~~
velocity.x = move_toward(velocity.x, target, ACCELERATION * delta)
~~~

[[move_toward(a, b, step)]] fonksiyonu [[a]] değerini [[b]] değerine yaklaştırır. [[step]] bir seferde en fazla ne kadar değişebileceğini söyler. Hedefe daha az kaldıysa tam hedefte durur.

### Adım neden delta ile çarpılıyor?

[[delta]], önceki kareden bu yana geçen süredir. İvme 600 ise hız bir saniyede 600 artar. Oyun saniyede 60 kare çalışıyorsa bir kareye 600 / 60, yani 10 düşer. [[ACCELERATION * delta]] bu payı hesaplar. Böylece ivmeyi hep saniyelik düşünürsün. Saniyedeki kare sayısı değişse de karakter aynı sürede hızlanır.

### Sayılarla oyna

Kodun çalışınca ivmeyi azalt ve tam hıza çıkana kadar ne kadar yol gittiğine bak. Sonra sürtünmeyi artırıp tuşu bırak. Karakter nerede duruyor?

Yerçekimi bu derste yok, sadece sağa sola gideceksin.`,
    d: `**[[move_toward]] mu, [[lerp]] mü?** [[move_toward]] her seferinde aynı adımı atar ve hedefe tam varır. [[lerp]] ise kalan yolun bir kısmını alır, bu yüzden adımları gittikçe küçülür. İvme için [[move_toward]] kullan.

**[[delta]] ile ne zaman çarparsın?** Kendin saniyelik bir değişim hesaplıyorsan çarp. İvme hızı değiştirir, o yüzden çarpılır. [[velocity]] ise çarpılmaz, çünkü [[move_and_slide()]] geçen süreyi kendisi hesaba katar. İkinci kez çarparsan karakter neredeyse yerinden kıpırdamaz.

**Sayıları nasıl seçersin?** Önce tam hızı belirle, sonra oraya kaç saniyede çıkılacağına karar ver. İvme = hız / süre. Hız 200, süre 0,2 saniye ise ivme 1000 olur. Aşağıdaki kod bunu 0,05 saniyelik adımlarla deniyor. Dört adım 0,2 saniye eder.`,
    c: [
      [
        'Hız 40, 80 ve 100 olur. Son adımda 20 kaldığı için `move_toward` hedefte durur.',
        ["Üç kez 40, 120 eder. Ama `move_toward` hedefi geçmez, 100'de durur."],
      ],
      [
        "Hız 100'den 50'ye, sonra 0'a iner. Karakter dönmeden önce durur, dönüşteki kısa kayma buradan gelir.",
        ['-100 hedef hız. Oraya varması için iki adım daha gerekiyor.', '50 ilk adımdan sonraki hız.'],
      ],
      [
        '`1.0 / fps` bir karenin süresi, yani delta. Kare sayısı iki katına çıkınca süre yarıya iner. Bir saniyede gidilen yol aynı kalır.',
        [
          'Her adım 120 değil, 120 ile bir karenin süresinin çarpımı kadar.',
          'Bunlar tek bir karede gidilen yol. Döngü bütün kareleri topluyor.',
          'Kare sayısı artınca her adım kısalıyor.',
        ],
      ],
    ],
    h: [
      [
        'İvme bir saniyedeki değişimi söylüyor. Bu karede ne kadar süre geçti?',
        'Bir karede bütün saniyenin ivmesi kullanılıyordu. `delta` ile çarpınca 600 × 0,1, yani 60 olur.',
        '200',
      ],
      [
        "20'den 30 çıkarınca kaç kalıyor? Hesabın yapıldığı satırı bul.",
        "Düz çıkarma 20'yi -10 yapıyordu. `move_toward` 0'a gelince durur.",
        '70.0\n-10.0',
      ],
      [
        '`delta` kaç yerde çarpılmış? Birini kaldırman gerekiyor.',
        '`delta` iki kez çarpılmıştı. Hız zaten saniyede kaç piksel olduğunu söyler. Süreyle sadece konumu değiştirirken çarpılır.',
        '50.0',
      ],
    ],
    g: [
      [
        "Tuşu bırakınca karakter yavaşlasın. `slow_down(speed, friction, delta)`: hızı `friction * delta` kadar 0'a yaklaştır, 0'ı geçme.",
        "Sola giderken hız eksidir, o da 0'a yaklaşmalı. `move_toward` iki yönde de çalışır.",
      ],
      [
        'Yürüyüş hızı 180, koşu tuşu basılıyken 320. `target_speed` yönü de hesaba katsın: sola koşarken -320.',
        'Yürüme satırı hazır. Koşarken aynı hesabı 320 ile yap.',
      ],
      [
        'Karakter ters yöne basınca daha çabuk dönsün. `pick_acceleration` normalde 800, gittiğin yönün tersine basıyorsan 1600 döndürsün.',
        'Sağa giderken hız artı, sola basınca yön eksidir. İkisini çarparsan işaret ne olur?',
      ],
    ],
  });

  YENIDEN('zipla', {
    b: {
      s: 'Tam kenarda zıplaya bastın ama karakter aşağı düştü. "Bastım ya!" Meğer iki kare geç kalmışsın. Bu zıplamanın da sayılması için oyunda neyi değiştirirsin?',
      o: [
        'Kenardan düşünce kısa bir süre daha zıplatırım',
        'Havadayken her zaman zıplatırım',
        'Tuşa basılan kareyi ekranda gösteririm',
      ],
      n: [
        'O zaman karakter havada tekrar tekrar zıplar, çukurların bir anlamı kalmaz.',
        'Oyuncu geç kaldığını görür ama yine düşer.',
      ],
      a: 'Yerden ayrılalı 0,1 saniye bile olmadıysa zıplamayı yine kabul edersin. Buna coyote time denir, platform oyunlarında çok kullanılır.',
    },
    k: `Godot'da yukarı eksi yöndür. Zıplayınca dikey hız eksi bir sayı olur. Yerçekimi bu sayıyı her karede artırır. Hız 0 olduğunda karakter en tepededir, artıya geçince düşmeye başlar.

Yerçekimi ve zıplamadan sonra dört ayar ekleyeceksin:

- **Değişken yükseklik:** Tuşu erken bırakınca karakter daha alçak zıplar.
- **En yüksek düşme hızı:** Karakter düşerken sonsuza kadar hızlanmaz.
- **Coyote time:** Kenardan düştükten hemen sonra hâlâ zıplayabilirsin.
- **Jump buffer:** Yere inmeden hemen önce basarsan oyun bunu hatırlar, inince zıplatır.

### Geç ve erken basışlar

Son iki ayar birbirine benzer ama ayrı durumlar içindir. Coyote time geç basan oyuncuya, jump buffer erken basan oyuncuya yardım eder. İkisi de birer sayaçla yazılır:

~~~
if is_on_floor():
    coyote = COYOTE      # yerdeyken doldur
else:
    coyote -= delta      # havada azalt
~~~

Karakter yerdeyken sayaç dolu durur, yerden ayrılınca azalır. Sayaçta süre varsa zıplamaya izin verirsin.

### Sık yapılan hata

Zıpladıktan sonra sayaçları sıfırlamayı unutma. Sayaçta süre kalırsa oyuncu havada ikinci kez zıplayabilir.

Yürüme kodu hazır, her adımda bir ayar ekleyeceksin.`,
    d: `Zıplama sayılarını deneyerek bulmak yerine hesaplayabilirsin. Karakterin kaç piksel yükseleceğine ve tepeye kaç saniyede çıkacağına karar ver:

- Yerçekimi = [[2 * height / duration²]]
- İlk hız = [[gravity * duration]]

Aşağıdaki kod 48 piksel yüksekliği ve 0,4 saniyeyi deniyor. Hızı oyunda kullanırken başına eksi koy, çünkü yukarı eksi yön.

**Düşüşü ağırlaştırmak:** Tepeden sonra yerçekimini 1.5 ile çarpmayı dene. Karakter aynı yüksekliğe çıkar ama daha çabuk iner.

**Neden [[bool]] yerine sayaç?** [[bool]] sadece "oldu mu?" sorusuna cevap verir. Burada "ne kadar önce oldu?" diye soruyorsun. Azalan sayaç bunu da bilir.`,
    c: [
      [
        'Hız -400, -300, -200, -100 ve 0 olur. Bu beş kare eder.',
        [
          'Hız beşinci karede 0 olunca döngü durur, altıncısı çalışmaz.',
          'Dört kare sonra hız hâlâ -100, karakter yükseliyor.',
        ],
      ],
      [
        'İlk iki basış iki hakkı bitirir. Üçüncüde hak 0 olduğu için hiçbir şey olmaz. Çift zıplama böyle bir sayaçla yazılır.',
        ['Hak 0 olunca `if` tutmaz, sayaç da eksiye inmez.', 'Üçüncü zıplama için hak kalmadı.'],
      ],
      [
        'Hız 650, 700 ve yine 700 olur. `min` iki sayıdan küçüğünü verir, bu yüzden 700 sınır olur.',
        [
          "Üç kez 50 eklersen 750 eder ama `min` 700'den büyüğünü almaz.",
          '650 ilk karedeki hız. Döngü üç kez çalışıyor.',
        ],
      ],
    ],
    h: [
      [
        'Karakter havadayken `coyote` nasıl değişiyor?',
        'Sayaç havada artıyordu, bu yüzden süre hiç bitmiyordu. Geçen süreyi çıkarınca 0,1 saniye sonra biter.',
        'true',
      ],
      [
        '`buffer` 0 iken sonuç neden true çıkıyor? İki şartın arasındaki sözcüğe bak.',
        '`or` için şartlardan birinin tutması yeter. `and` ikisini birden ister, böylece karakter kendi kendine zıplamaz.',
        'true\ntrue',
      ],
      [
        'Yükselirken `vy` eksi mi, artı mı?',
        "Yukarı eksi yön olduğu için yükselirken `vy` 0'dan küçüktür. Şart düşen karakteri seçiyordu.",
        '-400.0\n150.0',
      ],
    ],
    g: [
      [
        '`height(speed, gravity)` karakterin kaç piksel yükseleceğini bulsun. Formül: `speed² / (2 × gravity)`.',
        'Karesini almak için hızı kendisiyle çarp. Bölünen `2.0 * gravity` parantez içinde olsun.',
      ],
      [
        'Düşüş ağır gelsin: yükselirken yerçekimi 1000, düşerken (`vy > 0`) 1500. `new_vy` bu karenin sonundaki hızı döndürsün.',
        'Yükselme satırı hazır. Karakter düşüyorsa aynı hesabı 1500 ile yap.',
      ],
      [
        "Jump buffer sayacı: tuşa bu kare basıldıysa `new_buffer` 0.1 döndürsün. Basılmadıysa `t` değeri `delta` kadar azalsın ama 0'ın altına inmesin.",
        "Önce tuşa basılma durumunu yaz. Diğer durumda 0'ın altına inmemek için `max` kullanabilirsin.",
      ],
    ],
    s: {
      s: 'Coyote time 0,25 saniye, karakter saniyede 200 piksel koşuyor. Testçiler "havada yürüyüp sonra zıplıyorum" diyor. Süreyi tamamen kaldırıyorsun, bu kez de "bastım, zıplamadı" diyorlar. Ne yaparsın?',
      o: [
        'Süreyi 0,1 saniyeye indiririm',
        'Süreyi kaldırırım, kural net olur',
        'Karakteri yavaşlatırım',
        'Süre kalsın, kenara bir işaret koyarım',
      ],
      n: [
        'Kaldırınca ne dediklerini biliyorsun: "bastım, zıplamadı".',
        'Bütün hareket değişir. Şikâyet edilen şey sadece süreydi.',
        'İşaret olsa da karakter 50 piksel boyunca havada yürüyor.',
      ],
      a: '0,25 saniyede 50 piksel gidiyor, bunu herkes görür. 0,1 saniyede 20 piksel gider. Onu görmek zor ama geç basan parmak kurtulur.',
    },
    kav: {
      ne: 'Oyuncu tuşa biraz geç ya da erken bassa da oyunun bunu kabul etmesi. Coyote time ve jump buffer bunun iki örneği.',
      ara: 'Oynadığın bir platform oyununda kenardan düştükten hemen sonra zıplamayı dene. Sonra yere inmeden hemen önce bas. Oyun hangisini kabul ediyor?',
    },
  });

  YENIDEN('sinyal', {
    b: {
      s: 'İksir içtin, canın doldu. Ama can çubuğu hiç kıpırdamadı. Oysa hasar alınca düzgün kısalıyordu. Sorun ne?',
      o: [
        'İyileşince çubuğu çizen kimse yok',
        'Çubuk kısalıyor ama geri uzayamıyor',
        'İksir içince can aslında artmıyor',
      ],
      n: [
        '[[draw_bar()]] çubuğu can kaçsa o kadar çizer, uzatabilir de. Ama onu çağıran var mı?',
        '[[health += amount]] canı artırıyor. Eski kalan, ekrandaki çubuk.',
      ],
      a: "Çubuğu sadece [[take_damage]] çiziyor. Aynı satırı [[heal]] içine de koyabilirsin. Ama sonra ses gelir, titreme gelir, birini unutursun. Daha kolayı: can değişince haber ver, çubuk kendi çizilsin. Bu habere Godot'da signal deniyor.",
    },
    k: `Signal, bir şey olduğunda gönderilen haberdir. Haberi almak isteyen fonksiyonlar signal'e bağlanır ve haber gelince çalışır.

Can çubuğunu düşün. Oyuncu hasar aldığında da iksir içtiğinde de çubuk değişmeli. Karakter her can değişiminde haber gönderirse çubuk kendini yeniler. Karakterin kodunda çubukla ilgili tek satır olmaz.

Aşağıdaki örnek çubuğu çizmek yerine yeni canı ekrana yazıyor:

~~~
signal health_changed(new_health)

func _ready():
    health_changed.connect(draw_bar)

func draw_bar(c):
    print("çubuk: ", c)

func get_hit():
    health_changed.emit(70)    # çubuk: 70
~~~

### Üç adım

- **Tanımla:** [[signal health_changed(new_health)]] haberin adını verir. Parantezdeki değer haberle birlikte gider.
- **Bağla:** [[health_changed.connect(draw_bar)]] satırından sonra her haberde [[draw_bar]] çalışır.
- **Gönder:** [[health_changed.emit(70)]] haberi gönderir. [[draw_bar]] çalışır ve [[c]] 70 olur.

### Sık yapılan iki hata

**Parantez koymak.** [[connect]] içinde [[draw_bar]] parantezsiz yazılır. [[draw_bar()]] yazarsan fonksiyonu bağlamak yerine o anda çağırmış olursun.

**Geç bağlanmak.** Signal eski haberleri saklamaz. Bağlanmadan önce gönderilen haber kaçar. Bu yüzden bağlantı genelde [[_ready()]] içinde kurulur.

### Neden işe yarıyor?

Bir signal'e birden çok fonksiyon bağlayabilirsin. Hasar sesi eklemek istediğinde sesi de aynı signal'e bağlarsın, karakterin koduna dokunman gerekmez.`,
    c: [
      [
        'İlk haber gönderildiğinde `bell` daha bağlı değildi. Signal eski haberleri saklamadığı için sadece ikincisi gelir.',
        ['1 numaralı haber gittiğinde dinleyen yoktu.', '`bell` ikinci haberden önce bağlandı, onu duyar.'],
      ],
      [
        'Her `emit` bağlı fonksiyonu bir kez çalıştırır: 10 - 3 - 4 = 3.',
        [
          "`decrease` signal'e bağlı, haber gelince can azalıyor.",
          'Sadece ikinci hasarı çıkarmışsın. İlk haberde de 3 can gitti.',
        ],
      ],
    ],
    h: [
      [
        '`write` kendisine gönderilen sayıyı yazıyor. O sayı nereden geliyor?',
        'Haberle hep 10 gönderiliyordu. Toplam puan `score` içinde, haberle onu göndermek gerekir.',
        '10\n10',
      ],
      [
        'İkinci vuruştan sonra can kaç oluyor? Ölüm haberini gönderen şart bu sayıda da tutuyor mu?',
        'İkinci vuruşta can -10 oluyor ve `<= 0` yine tutuyordu. `== 0` sadece canın bittiği vuruşta tutar.',
        '+100 puan\n+100 puan',
      ],
    ],
    g: [
      [
        "`open()` kapıyı açsın ve `opened` signal'ini göndersin. Kapı zaten açıksa haber verme.",
        'İki kez açmayı denersen tek haber gitmeli. Fonksiyonun başında kapının açık olup olmadığına bak.',
      ],
      [
        "`fill()` mermiyi 6 yapsın ve `ammo_changed` signal'ini yeni sayıyla göndersin.",
        'Haberi mermi sayısı değiştikten sonra gönder, parantezin içine de sayıyı koy.',
      ],
      [
        "`_ready` içinde `finished` signal'ine `count_items` fonksiyonunu bağla, sonra signal'i iki kez gönder.",
        'Önce bağla, sonra gönder. `connect` içinde fonksiyonun adını parantezsiz yaz.',
      ],
    ],
  });

  YENIDEN('sandikbedel', {
    b: {
      s: "Üç can iksirin var ve canın yarıda. Boss'a üç oda kaldı, her odadan sonra canın biraz doluyor. İksirlerden birini şimdi içersen neyden vazgeçmiş olursun?",
      o: ["Boss'ta içebileceğin bir iksirden", 'Hiçbir şeyden, üç tane var', 'Odaların vereceği candan'],
      n: [
        "Şimdi içersen boss'a üç yerine iki iksirle girersin.",
        'Odalar canını yine doldurur. En fazla birazı boşa gider, iksirin kendisi ise biter.',
      ],
      a: "Şimdi içersen iyileşirsin ama boss'a iki iksirle girersin. Bir şeyi kullanmanın bedeli, onu ileride kullanamamaktır. Bu derste sandıklara böyle bir bedel koyacaksın.",
    },
    k: `Bu dersteki sandık altın verir ama ışık harcatır. Başta her sandık 10 altın veriyor ve 1 ışık yakıyor.

Aynı sandığın bedeli duruma göre değişir. 2 ışığın varsa sandığı açtıktan sonra 1 ışığın kalır ve devam edebilirsin. 1 ışığın varsa sandığı açınca torbandaki bütün altını kaybedersin. Oyuncunun düşünmesini sağlayan şey bu fark.

### Işığı harcamak

[[burn(amount)]] meşaleden ışık harcar. Işık biterse torbayı da boşaltır. Bu yüzden ışığı [[torch]] değişkeninden elle düşürme, hep bu fonksiyonu çağır.

Sıra da önemli. Önce altını torbaya ekle, sonra ışığı harca. Ters yaparsan ışık bittikten sonra boş torbaya altın eklenir ve oyuncu ölse bile altını kalır.

### Sandık ne zaman çıkar?

Her katta sandık olmaz. [[randf()]] 0 ile 1 arasında rastgele bir sayı verir. Kod [[randf() < 0.4]] diye bakıyor. Bu şart yaklaşık on seferin dördünde tutar. On kat inersen ortalama 4 sandık görürsün ama bir oyunda 2, başka birinde 6 çıkabilir.

### Tabloyu okumak

Tabloda aynı madeni üç farklı oyuncu çok kez oynuyor:

- **Hiç açmayan** sandıklara dokunmaz.
- **Hep açan** gördüğü her sandığı açar.
- **Seçerek açan** önce ışığına bakar, yetiyorsa açar.

Hep açan kazanıyorsa sandık fazla ucuz, hiç açmayan kazanıyorsa fazla pahalı demektir. Seçerek açan öndeyse oyuncunun kararı bir işe yarıyor.`,
    c: [
      [
        'Sandık ilk denemede açılır ve `chest` false olur. Diğer iki denemede şart tutmaz.',
        [
          '70 için sandığın üç kez açılması gerekirdi. İlk seferde `chest` false oluyor.',
          'İlk denemede sandık hâlâ kapalıydı, 20 altın alındı.',
        ],
      ],
    ],
    h: [
      [
        'İlk büyüden sonra kaç mana kalmalıydı? Manayı değiştiren satıra bak.',
        "Kod manayı azaltmıyor, büyünün bedeline eşitliyordu. Mana 3'te kaldığı için büyü sonsuza kadar yapılabilirdi.",
        'ateş\nateş',
      ],
    ],
    g: [
      [
        'Ağır saldırı 30 dayanıklılık harcar. `heavy_attack(stamina)` kalanı döndürsün. Dayanıklılık yetmiyorsa saldırı olmaz, `stamina` olduğu gibi kalır.',
        'Tam 30 dayanıklılık saldırıya yeter ve geriye 0 kalır.',
      ],
    ],
    s: {
      s: 'İki turun kaldı, her turda tek iş yapabiliyorsun. Madende 30 altın var ama bu turun sonunda çöküyor. Sandıkta 40 altın var, o bekler. Bu tur sandığı açmanın bedeli kaç altın?',
      o: ['30', '0', '10', '70'],
      n: [
        'Sandık daha değerli ama kaçmıyor. Maden kaçıyor.',
        'İkisinden sadece birini alabilseydin 40 eksi 30 doğru olurdu. Sırayı iyi kurarsan ikisini de alırsın.',
        '70, iki turda alabileceğinin hepsi. Vazgeçtiğin kısım daha az.',
      ],
      a: 'Önce maden, sonra sandık dersen 70 altın alırsın. Önce sandığı açarsan maden çöker, 40 altında kalırsın. Aradaki 30 altın, sandığı şimdi açmanın bedeli.',
    },
    kav: {
      ne: 'Bir şeyi seçince vazgeçtiğin en iyi seçeneğin değeri.',
      ara: 'Oynadığın bir oyunda çantan dolunca yeni eşya için neyi attığına bak. Yeni eşyanın bedeli odur.',
    },
  });

  YENIDEN('beklenen', {
    b: {
      s: 'Hancı sana bir zar oyunu öneriyor. Her atış 10 altın, 6 gelirse 50 altın senin. Sabaha kadar 60 kez attın. Büyük ihtimalle ne durumdasın?',
      o: ['Yaklaşık 100 altın zarardayım', 'Aşağı yukarı başladığım yerdeyim', 'Yaklaşık 100 altın kârdayım'],
      n: [
        'Başladığın yerde kalman için 12 kez 6 gelmeli. 60 atışta ortalama kaç kez gelir?',
        'Yaklaşık 500 altın aldın ama 600 altın ödedin.',
      ],
      a: '60 atışta 10 kez kadar 6 gelir, 500 altın alırsın. 60 atışa da 600 altın verdin. Kazandığın anlar aklında kalır ama hancı her atışta ortalama 1,7 altın kazanır.',
    },
    k: `Mağarada iki sandık var. Sağlam sandık her zaman 20 altın veriyor. Riskli sandık bazen çok veriyor, bazen altınını alıyor. Hangisini açmak daha iyi?

Tek denemeye bakıp bunu bilemezsin. Aynı sandığı çok kez açtığını düşün ve deneme başına eline ne geçtiğine bak. Bu ortalamaya beklenen değer (expected value) denir.

### On denemeyle hesap

Bir sandık on denemenin üçünde 50 altın versin, yedisinde 10 altın alsın:

- 3 × 50 = 150 altın kazanırsın.
- 7 × 10 = 70 altın kaybedersin.
- Elinde 80 altın kalır. Bunu ona bölersen deneme başına 8 altın eder.

### Aynı hesap ihtimalle

Kodda ihtimal 0 ile 1 arasında yazılır, %30 için [[0.3]] yazarsın. Sandık %30 ihtimalle tutuyorsa %70 ihtimalle tutmaz. Bu da [[1.0 - 0.3]], yani 0.7 olur.

Her sonucu kendi ihtimaliyle çarp ve topla: 0,3 × 50 = 15 ve 0,7 × (-10) = -7. Toplamı yine 8.

Görevde kayıp, [[lose]] içinde zaten eksi sayı olarak geliyor. Başına bir eksi daha koyarsan kayıp kazanca döner.

### 8 altın ne demek?

Bu sandıktan hiçbir zaman tam 8 altın çıkmaz. Ya 50 kazanırsın ya da 10 kaybedersin. 8, çok kez açtığında ortalamanın yaklaştığı sayı.

Oyun tasarlarken bu sayı iki yolu karşılaştırmanı sağlar. Riskli sandığın ortalaması sağlam sandıktan düşükse, hesabı bilen bir oyuncunun onu açması için altın dışında bir sebep gerekir.`,
    c: [
      [
        'Tutan kısım 0,2 × 50 = 10. Tutmayan kısım 0,8 × (-10) = -8. Toplamı 2.',
        [
          "50'den 10 çıkarmak ihtimalleri hesaba katmaz. Sandık on denemenin sadece ikisinde tutuyor.",
          '10 sadece kazancın payı. Kaybın payını da eklemen gerekiyor.',
        ],
      ],
    ],
    h: [
      [
        '`lose` hangi ihtimalle çarpılıyor? Sandık %25 tutuyorsa yüzde kaç tutmaz?',
        'Kayıp da %25 ile çarpılıyordu. Sandık %75 ihtimalle tutmadığı için `1.0 - chance` ile çarpılmalı.',
        '5.0',
      ],
    ],
    g: [
      [
        'Vuruş `damage` kadar vuruyor, kritik olursa iki katı. `crit_chance` 0 ile 1 arasında. `average_damage(damage, crit_chance)` vuruş başına ortalama hasarı bulsun. Mesela hasar 10, ihtimal 0.5 ise 15.',
        'Kritik vuruşun getirdiği fazladan hasar da `damage` kadar. Bu fazlalık vuruşların ne kadarında geliyor?',
      ],
    ],
    s: {
      s: 'Düşmanın 10 canı var ve sadece bir vuruş hakkın kaldı. A kılıcı hep 10 vuruyor. B kılıcı yarı ihtimalle 24, yarı ihtimalle 0 vuruyor. Hangisini seçersin?',
      o: ["A'yı", "B'yi, ortalaması daha yüksek", 'Fark etmez, ikisi de öldürebilir', "B'yi, en büyük vuruş onda"],
      n: [
        'Ortalaması 12, doğru. Ama tek vuruşun var ve yarısında hiç vurmuyor.',
        'A kesin öldürüyor, B iki seferde bir.',
        "24'ün 14'ü boşa gider, düşmanın 10 canı var.",
      ],
      a: "Ortalama, çok kez denediğinde işe yarar. Tek vuruşta önemli olan 10'a ulaşma ihtimali: A'da %100, B'de %50.",
    },
    kav: {
      ne: 'Aynı şansı çok kez denersen deneme başına eline geçen ortalama (expected value). Her sonucu kendi ihtimaliyle çarpıp toplayarak bulursun.',
      ara: 'Oynadığın bir oyunda şansa bağlı bir ödülü on kez dene, kazandığını ve harcadığını yaz. Deneme başına ne kaldı? On kez daha denersen sonuç aynı mı çıkıyor?',
    },
  });

  YENIDEN('yazisiz', {
    b: {
      s: "Oyuncuya dash'i yeni verdin. İlk odadaki çukurun dibi diken dolu. Oyuncu dash'i bilmeden zıpladı ve öldü. Büyük ihtimalle şimdi ne yapar?",
      o: ['Bir daha zıplar, bu kez daha iyi', 'Dash atması gerektiğini anlar', 'Geri dönüp başka bir çıkış arar'],
      n: [
        "Ölünce sadece bir şeyin yanlış gittiğini anlar. Dash'i ona hatırlatan bir şey yok.",
        'Belki sonra. Ama çıkış karşısında duruyor, önce bildiği hareketi yeniden dener.',
      ],
      a: 'Oyuncu ölünce neyin yanlış gittiğini bilmez, bildiği hareketi bir daha dener. Yeni hareketi, yanlış yapınca ölmediği bir yerde ver.',
    },
    k: `Oyuncu yeni bir hareketi okuyarak değil, deneyerek öğrensin istiyorsan ilk oda iki şey yapmalı. Hareketi gerekli kılmalı ve hata yapanı hemen yeniden denetmeli.

Şu anki odada oyuncu bildiği hareketi, yani normal zıplamayı dener ve düşer. Düştüğü yerden geri çıkabiliyorsa bir şeyin eksik olduğunu görür ve aynı yerde dash'i dener. Çıkamıyorsa ölür ve baştan başlar.

### Odayı düzenlemek

- Parçayı odaya sürükle ya da önce parçaya, sonra odaya dokun.
- Odadaki bir parçayı tutup taşıyabilirsin. Dışarı bırakırsan silinir.
- Kırmızı karelere düşen oyuncu çıkışa bir daha dönemez.

### Odanı sınamak

Önce sadece zıplayarak geçmeyi dene. Geçebiliyorsan oyuncunun dash'e ihtiyacı yok demektir. Geçemiyorsan düştüğün yerden başlangıca geri çık, sonra dash ile geç.

Karakter, Zıplama ve Dash derslerinde yazdığın gibi hareket ediyor. Sayıları herkeste aynı.`,
    c: [
      [
        'Dizide ilk eleman 0 numaradır. `-1` ise sondan ilk elemanı, yani `"twist"` değerini verir.',
        ['`"test"` ortadaki eleman, onun numarası 1.', 'Önce `steps[0]` yazdırılıyor, o da ilk eleman.'],
      ],
    ],
    h: [
      ['Kod haritada hangi işareti arıyor?', 'Kod dikenleri değil, çıkışı sayıyordu. Diken `^` ile gösteriliyor.', '1'],
    ],
    g: [
      [
        'Bu odada ölebilir misin? `is_safe(rows)`: satırların hiçbirinde diken, yani `^` yoksa `true` döndür.',
        'Tek bir dikenli satır yeter. `true` demeden önce bütün satırlara bakmış olmalısın.',
      ],
    ],
    s: {
      s: 'Yeni parça, üstüne basınca kırılan zemin. Üç odan var. A: zemin kırılınca alt kata düşüyorsun, bir şey olmuyor. B: altında diken var. C: aşağı inmek için zemini bilerek kırman gerekiyor. Hangi sırayla koyarsın?',
      o: ['A, B, C', 'B, A, C', 'C, A, B', 'A, C, B'],
      n: [
        'Oyuncu kırıldığını bilmeden dikene düşer. İlk karşılaşma ceza olur.',
        'Kırıldığını hiç görmemiş birinden onu kullanmasını istiyorsun.',
        'Kuralı tersine çevirdikten sonra düz halini sormak geri adım olur.',
      ],
      a: "A'da güvenle öğrenir, B'de sınanır, C'de aynı kural ters yönden işine yarar.",
    },
    kav: {
      ne: 'Yeni bir şeyi önce güvenli bir yerde öğretmek (teach), sonra sınamak (test), en son farklı bir şekilde kullandırmak (twist).',
      ara: 'Yeni bir güç aldığın ilk odaya bak. Orada hata yaparsan ne oluyor? Aynı güç sonraki odalarda nasıl zorlaşıyor?',
    },
  });

  YENIDEN('bilesen', {
    b: {
      s: 'Düşmanın canı var. Şimdi kırılabilen bir sandık istiyorsun, onun da canı olacak. A yolu: [[class Chest extends Enemy]], can hazır gelir. B yolu: can ayrı bir sınıf olur, düşman da sandık da ondan birer tane kullanır. Bir ay sonra hangisine pişman olursun?',
      o: [
        "A'ya: düşmana eklenen ısırma sandığa da geçer",
        "B'ye: can kodunu iki kez yazmış olurum",
        "B'ye: düşmanla sandığın canı birbirine karışır",
      ],
      n: [
        "B'de can kodu tek bir sınıfta, bir kez yazılı. İkisi de onu kullanıyor.",
        'Her birinin kendi can nesnesi var. Birine vurunca öteki etkilenmez.',
      ],
      a: 'A\'da sandık da bir düşman olur. Kovalar, ısırır, "10 düşman öldür" görevine bile sayılır! B\'de can kodunu bir kez yazarsın, ikisi de kullanır. Kendine şunu sor: sandık bir düşman mı, yoksa sadece canı mı var?',
    },
    k: `Component, tek bir iş yapan küçük bir parçadır. Biri sadece canı tutar, biri sadece ateş eder. Düşmanı ya da sandığı bu parçaları birleştirerek yaparsın.

Hepsini inheritance ile yapmaya çalışırsan bir süre sonra karışır. Uçan düşman ve ateş eden düşman yazdığını düşün. Hem uçan hem ateş eden düşman hangisinden türeyecek? GDScript'te bir sınıf sadece tek bir sınıftan türeyebilir. Component'lerde bu sorun olmaz, düşmana iki parçayı da eklersin.

~~~
class Health:                  # tek işi canı tutmak
    signal finished
    var value: int
    func _init(d): value = d
    func decrease(n):
        value = maxi(value - n, 0)
        if value == 0: finished.emit()

class Chest:
    var health := Health.new(1)   # sandığın bir canı VAR
~~~

[[Health]] canı tutuyor ve can bitince haber gönderiyor. [[Chest]] ise içinde bir [[Health]] taşıyor. [[Health.new(1)]] her sandık için yeni bir nesne oluşturur, bu yüzden bir sandık kırılınca diğerleri sağlam kalır.

### Hangisini kullanmalı?

Karar veremezsen cümle kur:

- Boss bir düşman**dır**: inheritance kullan.
- Sandığın canı **var**: component kullan.

### Parçalar birbirini bilmesin

[[Health]] can bitince ne olacağını bilmez, sadece [[finished]] haberini gönderir. Düşman bu haberle puan verir, sandık altın bırakır. Godot'da bunun kısa kuralı şöyle: aşağıya fonksiyon çağır, yukarıya signal gönder. Yani düşman kendi component'inin fonksiyonunu çağırır, component ise düşmana signal ile haber verir.

Godot sahnesinde de aynı fikir var. Oyuncunun altına [[HealthComponent]] ve [[HitBox]] adında node'lar eklersin, aynılarını düşmanda da kullanırsın.

### Sık yapılan hata

İki düşmana da aynı [[Health]] nesnesini verirsen canları ortak olur. Birine vurunca diğerinin canı da azalıyorsa önce buna bak.`,
    c: [
      [
        '`emit` bağlı fonksiyonları hemen çalıştırır. Önce "dur", sonra kaldığı yerden devam edip "bitti" yazılır.',
        [
          'Bağlı fonksiyon sona bırakılmaz, `emit` satırında çalışır.',
          'Haber gönderildiğinde fonksiyon bağlıydı, "dur" da yazılır.',
        ],
      ],
      [
        "Her düşman kendi `Health` nesnesini oluşturur. İlkinin canı 6'ya iner, ikincisi 10'da kalır.",
        [
          'Canları ortak olsaydı böyle olurdu. Burada her düşman kendi `Health.new()` nesnesini oluşturuyor.',
          'İlk düşmanın canı 4 azaldı.',
          'Hasar `a` düşmanına verildi, önce onun canı yazılıyor.',
        ],
      ],
      [
        '`Safe.new()` bir kez çağrıldı, iki oyuncu da o kasayı kullanıyor. Ortak kasa isteniyorsa bu doğru, ayrı olsun istenseydi her birine yeni bir kasa verilirdi.',
        [
          "Ece'nin altını da aynı kasaya girdi.",
          "Bu sadece Ece'nin koyduğu altın.",
          'İki oyuncu da kasaya altın koydu.',
        ],
      ],
    ],
    h: [
      [
        'Dört vuruştan sonra `d` kaç oluyor? Haberi gönderen şart hangilerinde tutuyor?',
        "`d` 0'dan sonra -1 ve -2 oluyor, `<= 0` hepsinde tutuyordu. `== 0` sadece bir kez tutar.",
        'öldü\nöldü\nöldü',
      ],
      [
        'Haberi `barrel` gönderiyor. Fıçının mesajı kimin haberine bağlanmış?',
        "Fıçının mesajı da orkun signal'ine bağlanmıştı. Fıçının haberini dinleyen yoktu.",
        '',
      ],
      [
        '`Health.new()` kaç kez çağrılıyor?',
        'Döngüden önce tek bir `Health` oluşturulmuştu, iki ork onu paylaşıyordu. Döngünün içinde her orka yenisi verilmeli.',
        '7',
      ],
    ],
    g: [
      [
        "`Counter` bir şeyleri sayıyor. `_init(h: int)` hedefi alsın, `increase()` 1 saysın. Hedefe her ulaşınca `filled` signal'i gitsin ve sayaç 0'dan başlasın.",
        '`_init` içinde gelen `h` değerini bir değişkende sakla, yoksa `increase()` onu göremez.',
      ],
      [
        '`Cooldown`, yeteneklere takılacak bir component. `use()` süreyi başlatır, `update(delta)` azaltır, `ready_items()` süre bittiyse `true` der. İlk başta hazır.',
        '`remaining` kalan süreyi tutuyor. `use()` onu `duration` yapmalı.',
      ],
      [
        '`Lock` hazır. `Door` kendi kilidini `lock_left` içinde tutuyor. Kilit çözülünce `is_open` true olsun.',
        '`Lock` çözülünce `solved` haberini gönderiyor. Kapı kurulurken, yani `_init` içinde bu habere bağlan.',
      ],
    ],
  });

  YENIDEN('devral', {
    b: {
      s: 'Yapay zekâ sana bir fonksiyon yazdı. Bir kez denedin, doğru çalıştı. Yine de bir hata varsa en çok nerede çıkar?',
      o: ['Denemediğin sınırlarda, mesela can tam 0 iken', 'Hiçbir yerde, denedim ve çalıştı', 'Fonksiyonun adında'],
      n: [
        'Tek deneme sadece o sayılar için bir şey söyler. Başka sayılarla ne olacağını görmedin.',
        'Ad yanlış olsaydı ilk denemede hata alırdın.',
      ],
      a: 'Kolay örnek genelde doğru çalışır. Hatalar çoğunlukla sınırlarda olur: can tam 0 iken, can doluyken, liste boşken.',
    },
    k: `Test, başka bir kodun doğru çalışıp çalışmadığını kontrol eden koddur. Bu dersteki [[drink]] fonksiyonunu yapay zekâ yazdı. Adları düzgün, hata mesajı da yok ama bir kurala uymuyor.

### Önce kuralları oku

[[##]] ile başlayan satırlar fonksiyonun ne yapması gerektiğini söylüyor. Kodu bu satırlarla tek tek karşılaştır. Her kural için kendine "bu kuralı hangi satır sağlıyor?" diye sor.

### Sonra test yaz

Her kural için bir örnek seç ve doğru sonucu kodu çalıştırmadan kendin bul. Önce çalıştırırsan yanlış sonucu doğru sanabilirsin.

Mesela bir dükkânda iki kural olsun: alışverişten sonra kalan altın döner, para yetmiyorsa altın değişmez. Testi şöyle yazılır:

~~~
func check():
    if buy(50, 20) != 30:     # para yetiyor
        return false
    if buy(10, 20) != 10:     # para yetmiyor
        return false
    return buy(20, 20) == 0   # tam yetiyor
~~~

Bir örnek bile yanlış çıkarsa [[check()]] [[false]] döndürür. Hepsi doğruysa sonuç [[true]] olur. Son örnek sınırın tam üstünde. [[>=]] yerine [[>]] yazılmışsa bunu sadece o yakalar.

### Testin nasıl deneniyor?

Uygulama senin [[check()]] fonksiyonunu birkaç farklı kodda çalıştırır. Biri doğru, diğerleri bozuk. Testin doğru olana [[true]], bozukların hepsine [[false]] demeli.`,
    c: [
      [
        "Sadece -5, 0'dan küçük. Canı tam 0 olan oyuncu ölü sayılmıyor. Sadece -5 ve 5 ile deneseydin bu hatayı görmezdin.",
        ['Kodda `<=` değil `<` var, 0 bu şarta uymaz.', "-5, 0'dan küçük olduğu için ilk sonuç true."],
      ],
    ],
    h: [
      [
        'Yanlış olan ilk harf, yani tam 90. Bu puan hangi satırda eleniyor?',
        '`>` tam 90\'ı dışarıda bırakıyordu. "90 ve üstü" demek için `>=` yazılır.',
        'BB',
      ],
    ],
    g: [
      [
        '`in_range(distance)`: 0 ile 100 arası `true`, ikisi de dahil. Dışarısı `false`. Testler sınırlara bakacak.',
        '0, 100, -1 ve 101 için sonucu önce kafandan bul, sonra kodun hangisinde ayrıldığına bak.',
      ],
    ],
    s: {
      s: 'Kapı 10 ile 20 arasındaki seviyelere açık, 10 ve 20 de dahil. Kod şöyle: level > 10 and level <= 20. Hangi tek deneme hatayı yakalar?',
      o: ['10', '20', '9', '11'],
      n: [
        '20 açılmalı ve açılıyor. Hata o uçta yok.',
        '9 kapalı olmalı ve kapalı. Hata görünmez.',
        '11 açılmalı ve açılıyor.',
      ],
      a: '10 dahil olmalıydı ama > işareti onu dışarıda bırakıyor. Sınırın tam üstünü denemezsen fark etmezsin.',
    },
    kav: {
      ne: 'Bir kuralın değiştiği nokta. Test ederken o sayıyı, bir altını ve bir üstünü denersin.',
      ara: 'Bir oyunda en fazla 99 tane taşıyabildiğin bir eşya bul. 98 ve 99 taneyken birer tane daha alınca ne oluyor?',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
