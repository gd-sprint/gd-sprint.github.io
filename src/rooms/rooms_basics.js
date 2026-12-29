/* rooms_basics.js — ilk robot odaları (Temeller ve Karar ve döngü). Biçim: robot.js içindeki ODA. */
(function (root) {
  'use strict';
  const O = root.ODA,
    R = String.raw,
    HAR = ['move_forward()', 'turn_left()', 'turn_right()'];

  O('oda-kapi', 't', 'Oda 1: Paslı robot', {
    g: R`
Atölyenin altında kapalı odalar ve eski bir robot var. Robot sadece kodla çalışıyor.

Onu kapıya götür. Komutları yukarıdan aşağıya, sırayla yapar.`,
    b: 'func _ready():\n\tmove_forward()\n\tmove_forward()',
    kom: HAR,
    z: 'func _ready():\n\tmove_forward()\n\tmove_forward()\n\tmove_forward()\n\tturn_right()\n\tmove_forward()\n\tmove_forward()',
    i: [
      'Önce hazır kodu çalıştır. Robot nerede kaldı?',
      'Dönüşleri robotun gözünden düşün. Sağa bakarken [[turn_right()]] dersen aşağı döner.',
      'Üç kare ilerle, sağa dön, iki kare daha ilerle.',
    ],
    m: [{ r: ['#######', '#>...##', '####.##', '####K##', '#######'] }],
    ne: 'Robotu komut komut yürüttün. Bilgisayar yazdığın sırayı izledi, bir satır fazla da bir satır eksik de fark etti.',
    oyun: 'Ara sahne yaparken karaktere sırayla komut verirsin: yürü, dön, dur, konuş.',
  });

  O('oda-vida', 't', 'Oda 2: Yerdeki vidalar', {
    g: R`
Bu kapı, robot bütün vidaları toplayınca açılıyor. Üstünden geçmek yetmez. Vidanın olduğu karede [[pick_up()]] çağır.`,
    b: 'func _ready():\n\tmove_forward()',
    kom: HAR.concat('pick_up()'),
    z: 'func _ready():\n\tmove_forward()\n\tmove_forward()\n\tpick_up()\n\tturn_left()\n\tmove_forward()\n\tmove_forward()\n\tpick_up()\n\tturn_right()\n\tmove_forward()\n\tmove_forward()',
    i: [
      'Önce yolu parmağınla çiz. Robot nerede duracak, nerede dönecek?',
      '[[pick_up()]] robotun durduğu kareden alır. Önce vidanın üstüne gel, sonra çağır.',
      'İki ilerle, vidayı al, sola dön. İki ilerle, vidayı al, sağa dön. İki ilerle.',
    ],
    m: [{ r: ['#######', '###o.K#', '###.###', '#>.o###', '#######'] }],
    ne: 'Yürümeyle almayı doğru sıraya koydun.',
    oyun: 'Bir görev tasarlarken de sıraya bakarsın. Oyuncu önce anahtarı alsın, sonra kapıya gitsin.',
  });

  O('oda-ters', 't', 'Arıza: Yanlış dönüş', {
    ariza: 1,
    g: R`
Bu kodu senden önceki usta yazmış. Robot duvara çarpıyor.

Sadece **bir satır** yanlış. Sahnenin altındaki **Adım** düğmesiyle kodu satır satır yürüt. Robot hangi satırda yanlış yere dönüyor? O satırı düzelt.`,
    b: 'func _ready():\n\tmove_forward()\n\tmove_forward()\n\tturn_right()\n\tmove_forward()\n\tmove_forward()\n\tturn_right()\n\tmove_forward()\n\tmove_forward()',
    kom: HAR,
    z: 'func _ready():\n\tmove_forward()\n\tmove_forward()\n\tturn_right()\n\tmove_forward()\n\tmove_forward()\n\tturn_left()\n\tmove_forward()\n\tmove_forward()',
    i: [
      'Hata, robotun çarptığı satırda olmayabilir. Daha önceki satırlara da bak.',
      'İlk dönüşten sonra robot aşağı gidiyor. İkinci dönüşte nereye bakması lazımdı?',
      'Robot aşağı bakarken sola dönerse haritada sağa bakar. İkinci dönüş [[turn_left()]] olmalı.',
    ],
    m: [{ r: ['#######', '#>..###', '###.###', '###..K#', '#######'] }],
    ne: 'Kodu adım adım izledin, beklediğinle gördüğünün ayrıldığı ilk yeri buldun.',
    oyun: 'Oyununda bir hata çıkınca adım adım ilerle ve ilk yanlış yeri bul.',
  });

  O('oda-sifre', 't', 'Oda 3: Aklında tut', {
    g: R`
Kapının şifresi, yerdeki **iki sayının toplamı**. Robot bir sayıyı ancak üstündeyken okuyabiliyor. Bir yere kaydetmezsen de unutuyor.

Kodun iki odada da çalışacak ve sayılar farklı olacak. O yüzden sayıları koda elle yazma.`,
    b: 'func _ready():\n\tmove_forward()\n\tprint(read())',
    kom: HAR.concat('read()', 'open_door(x)'),
    z: 'func _ready():\n\tmove_forward()\n\tvar a = read()\n\tmove_forward()\n\tvar b = read()\n\topen_door(a + b)\n\tmove_forward()\n\tmove_forward()',
    i: [
      'Hazır kodu çalıştır. [[read()]] ne veriyor? Onu bir değişkene koyman lazım.',
      '[[var a = read()]] ilk sayıyı saklar. İkinci sayı için de [[b]] adında bir değişken aç.',
      'Kapının önünde [[open_door(a + b)]] çağır, sonra iki kare ilerle.',
    ],
    m: [
      { r: ['#######', '#>abDK#', '#######'], v: { a: 4, b: 3 }, k: 7 },
      { r: ['#######', '#>abDK#', '#######'], v: { a: 12, b: 30 }, k: 42 },
    ],
    ne: 'Okuduğunu bir değişkende sakladın ve ileride kullandın. Kod sayıları bilmeden de çalıştı.',
    oyun: 'Oyunun hatırlaması gereken her şey bir değişkende durur: puan, can, mermi sayısı.',
  });

  O('oda-merdiven', 't', 'Oda 4: Merdiven', {
    g: R`
Merdiveni çık, kapıya ulaş.

Komutları tek tek yazarsan 16 satır tutar. Ama hep aynı hareketi yapıyorsun. O hareketi **bir fonksiyona koy**, sonra her basamakta onu çağır.

~~~
func hop_twice():
    move_forward()
    move_forward()
~~~

Mesela bu fonksiyonla [[hop_twice()]] yazınca robot iki kare yürür.`,
    b: 'func _ready():\n\tpass\n\nfunc climb_step():\n\tpass',
    kom: HAR.concat('climb_step()'),
    z: 'func _ready():\n\tclimb_step()\n\tclimb_step()\n\tclimb_step()\n\tclimb_step()\n\nfunc climb_step():\n\tmove_forward()\n\tturn_left()\n\tmove_forward()\n\tturn_right()',
    i: [
      'Robot bir basamağı nasıl çıkıyor? Sonunda yine sağa bakması lazım, yoksa aynı hareketi tekrar yapamaz.',
      'Bir basamak: ilerle, sola dön, ilerle, sağa dön.',
      'Bu dört satırı [[climb_step()]] içine yaz. Sonra [[_ready()]] içinde [[climb_step()]] fonksiyonunu dört kez çağır.',
    ],
    m: [{ r: ['#######', '#####K#', '####..#', '###..##', '##..###', '#>.####', '#######'] }],
    ne: 'Robota yeni bir komut öğrettin. Uzun bir işi, adı olan küçük bir parçaya böldün.',
    oyun: 'Oyununda aynı satırları tekrar tekrar yazdığını görürsen onları bir fonksiyona koy. Değiştirmen gerekince tek yeri değiştirirsin.',
  });

  /* ---------------- Karar ve döngü ---------------- */
  O('oda-catal', 'u', 'Oda 5: Çatal', {
    g: `İki oda var ama robot hangisinde olduğunu bilmiyor. Birinde yol düz gidiyor. Öbüründe duvar var, yandan dolaşman lazım.

Aynı kod ikisinde de çalışsın. Robot önünün açık olup olmadığını [[front_clear()]] ile öğrenir.`,
    b: 'func _ready():\n\tmove_forward()\n\tprint(front_clear())',
    kom: HAR.concat('front_clear()'),
    z: 'func _ready():\n\tmove_forward()\n\tif front_clear():\n\t\tmove_forward()\n\t\tmove_forward()\n\telse:\n\t\tturn_right()\n\t\tmove_forward()\n\t\tmove_forward()',
    i: [
      'İki haritayı yan yana düşün. Baştaki kaç hareket ikisinde de aynı?',
      'Yolların ayrıldığı yerde sor: [[if front_clear():]]. Öbür yol için [[else:]] kullan.',
      'Bir ilerle. Önün açıksa iki ilerle. Değilse sağa dön, iki ilerle.',
    ],
    m: [{ r: ['######', '#>..K#', '######'] }, { r: ['######', '#>.###', '##.###', '##K###', '######'] }],
    ne: 'Kod kendi başına karar verdi: aynı satırlar iki farklı odada iki farklı yol seçti.',
    oyun: 'Devriye gezen bir düşman yazarken önü açık mı diye bakarsın, değilse geri döndürürsün.',
  });

  O('oda-koridor', 'u', 'Oda 6: Köşe köşe', {
    g: `Robot odanın kenarlarından dolaşıp köşelerdeki üç vidayı toplasın. Bu odada kapı yok, vidalar bitince iş de bitiyor.

Üçüncü yıldızı istiyorsan kodun en fazla 6 satır olsun.`,
    b: 'func _ready():\n\tfor i in 2:\n\t\tmove_forward()',
    kom: HAR.concat('pick_up()', 'for i in 3:'),
    kisa: 6,
    z: 'func _ready():\n\tfor edge in 3:\n\t\tfor i in 4:\n\t\t\tmove_forward()\n\t\tpick_up()\n\t\tturn_right()',
    i: [
      'Robot bir kenarı bitirince ne yapıyor? Sonraki kenar da aynı mı?',
      'Bir kenar şöyle: dört ilerle, vidayı al, sağa dön. Bunu üç kez yapacaksın.',
      'Döngünün içine bir döngü daha koyabilirsin. İçteki bir tab daha içeride durur.',
    ],
    m: [{ r: ['#######', '#>...o#', '#.###.#', '#.###.#', '#.###.#', '#o...o#', '#######'] }],
    ne: 'Döngünün içine döngü koydun. 18 komutluk iş altı satıra sığdı.',
    oyun: 'Bir haritayı ekrana çizerken iki döngü kullanırsın. Dıştaki satırları, içteki o satırın karelerini dolaşır.',
  });

  O('oda-karanlik', 'u', 'Oda 7: Boyu belli olmayan koridor', {
    g: 'Üç koridor var, üçünün de boyu farklı. Kareleri saymak bir işe yaramaz. Aynı kod üçünde de çalışsın.',
    b: 'func _ready():\n\tfor i in 3:\n\t\tmove_forward()',
    kom: HAR.concat('at_door()', 'front_clear()', 'while not at_door():'),
    z: 'func _ready():\n\twhile front_clear():\n\t\tmove_forward()\n\tturn_right()\n\twhile not at_door():\n\t\tmove_forward()',
    i: [
      'Robot kaç adım atacağını bilmiyor. Peki ne zaman duracağını nereden anlar?',
      '[[while]] şart doğru oldukça tekrar eder. İlk koridor için şart şu: önü açık mı?',
      'Önün açıkken ilerle. Sağa dön. Sonra kapıya gelene kadar ilerle.',
    ],
    m: [
      { r: ['#####', '#>..#', '###.#', '###K#', '#####'] },
      { r: ['########', '#>.....#', '######.#', '######.#', '######.#', '######K#', '########'] },
      { r: ['####', '#>.#', '##K#', '####'] },
    ],
    ne: '"Kaç kez" yerine "ne zamana kadar" diye sordun. Kod görmediği koridorda da çalıştı.',
    oyun: '"Yere değene kadar düş" ya da "hedefe varana kadar yürü" demek için [[while]] kullanırsın.',
  });

  O('oda-sayim', 'u', 'Oda 8: Depo sayımı', {
    g: 'Koridorda bazı karelerde vida var, bazılarında yok. Hepsini topla! Sonra **kaç tane bulduğunu** söyle: [[say(...)]].',
    b: 'func _ready():\n\twhile front_clear():\n\t\tmove_forward()',
    kom: HAR.concat('front_clear()', 'has_screw()', 'pick_up()', 'say(x)'),
    z: 'func _ready():\n\tvar count = 0\n\twhile front_clear():\n\t\tmove_forward()\n\t\tif has_screw():\n\t\t\tpick_up()\n\t\t\tcount += 1\n\tsay(count)',
    i: [
      'Robot her karede ne yapacak? En sonda sadece bir kez ne yapacak?',
      'Sayacı döngüden önce 0 ile aç. İçeride açarsan her turda sıfırlanır.',
      'Her karede ilerle. Vida varsa al ve sayacı 1 artır. Döngü bitince [[say(count)]] çağır.',
    ],
    m: [
      { r: ['#########', '#>o.oo.o#', '#########'], s: 4 },
      { r: ['######', '#>..o#', '######'], s: 1 },
      { r: ['#####', '#>..#', '#####'], s: 0 },
    ],
    ne: 'Gezerken bir sayacı büyüttün. Döngünün öncesi, içi ve sonrası üç ayrı iş yaptı.',
    oyun: 'Kaç düşman kaldığını göstermek istersen bir sayaç aç, buldukça artır.',
  });

  O('oda-oklar', 'u', "Oda 9: Ok tile'ları", {
    g: `Bazı karelerde yazı var: [["right"]], [["left"]] ya da [["stop"]]. Robot yazıya göre dönsün, yazı yoksa düz gitsin. [["stop"]] karesinde dursun.

Üç harita da farklı. Yolu ezberleme, karelerdeki yazıyı oku.`,
    b: 'func _ready():\n\tprint(read())\n\tmove_forward()\n\tprint(read())',
    kom: HAR.concat('read()', 'match read():'),
    z: 'func _ready():\n\twhile read() != "stop":\n\t\tmatch read():\n\t\t\t"right":\n\t\t\t\tturn_right()\n\t\t\t"left":\n\t\t\t\tturn_left()\n\t\tmove_forward()',
    i: [
      'Yazı olmayan karede [[read()]] ne veriyor? Hazır kodu çalıştır, gör.',
      'Dıştaki döngü, yazı [["stop"]] olmadığı sürece dönsün. İçeride önce yazıya bak, sonra ilerle.',
      '[[match read():]] altına iki durum yeter: sağ ve sol. Yazı yoksa ikisi de çalışmaz, robot düz gider.',
    ],
    m: [
      {
        r: ['#######', '#>.a###', '###.###', '###b.d#', '#######'],
        v: { a: 'right', b: 'left', d: 'stop' },
        son: [5, 3],
      },
      {
        r: ['#######', '###a.d#', '###.###', '#>.b###', '#######'],
        v: { a: 'right', b: 'left', d: 'stop' },
        son: [5, 1],
      },
    ],
    ne: 'Robotun davranışını haritadaki veriye bağladın. Yeni harita çizmek için artık koda dokunmak gerekmiyor.',
    oyun: 'Yürüyen bant ya da zıplatan mantar yapmak istersen ne olacağını kare söyler, karakter sadece basar.',
  });

  O('oda-atla', 'u', 'Arıza: Sayım tutmuyor', {
    ariza: 1,
    g: `Usta ilk odada denemiş, çalışınca bırakmış. Ama kod ikinci odada yanlış sayıyor.

Kodda **bir** hata var. Robot ikinci odada kaç demeliydi, kaç dedi? Hangi vidayı atladığını bul.`,
    b: 'func _ready():\n\tvar count = 0\n\twhile front_clear():\n\t\tif has_screw():\n\t\t\tpick_up()\n\t\t\tcount += 1\n\t\tmove_forward()\n\tsay(count)',
    kom: HAR.concat('has_screw()', 'pick_up()'),
    z: 'func _ready():\n\tvar count = 0\n\twhile front_clear():\n\t\tmove_forward()\n\t\tif has_screw():\n\t\t\tpick_up()\n\t\t\tcount += 1\n\tsay(count)',
    i: [
      'İki odanın farkı ne? Vidaların yerine bak.',
      'Robot son kareye gelince önü kapanıyor. O zaman döngünün içi bir daha çalışır mı?',
      '[[move_forward()]] satırını döngünün başına al. Robot önce ilerlesin, sonra vidaya baksın.',
    ],
    m: [
      { r: ['#######', '#>oo..#', '#######'], s: 2 },
      { r: ['#######', '#>.o.o#', '#######'], s: 2 },
    ],
    ne: 'Kodun çalıştığı odayla bozulduğu odayı karşılaştırdın. Hata, ikisi arasındaki farkta saklıydı.',
    oyun: 'Bir hata sadece bazen çıkıyorsa, çalıştığı durumla çalışmadığı durumu yan yana koy. Farkları sana nereye bakacağını gösterir.',
  });

  O('oda-labirent', 'u', 'Oda 10: Labirent', {
    g: `Üç labirent var, kodun hepsinden çıkmalı. Yolu elle yazma, her labirent farklı.

Yeni komut yok, bildiklerin yetiyor. Kâğıda bir labirent çiz. Gözlerin kapalı olsa çıkışı nasıl bulurdun?`,
    kom: HAR.concat('front_clear()', 'right_clear()', 'left_clear()', 'at_door()'),
    z: 'func _ready():\n\twhile not at_door():\n\t\tif right_clear():\n\t\t\tturn_right()\n\t\t\tmove_forward()\n\t\telif front_clear():\n\t\t\tmove_forward()\n\t\telse:\n\t\t\tturn_left()',
    i: [
      'Gözlerin kapalıyken bir elini duvara koy ve hiç çekmeden yürü. Ne olur?',
      'Sağ elin hep duvarda olsun. Sağın açıksa oraya dön. Değilse önüne bak. Orası da kapalıysa sola dön.',
      'Kapıya gelene kadar tekrarla: sağın açıksa sağa dön ve ilerle. Değilse önün açıksa ilerle. O da kapalıysa sola dön.',
    ],
    m: [
      { r: ['#######', '#>..#K#', '###.#.#', '#...#.#', '#.###.#', '#.....#', '#######'] },
      { r: ['#########', '#>....#.#', '#.###.#.#', '#.#...#.#', '#.#.###.#', '#.#.....#', '#K#######', '#########'] },
      { r: ['#######', '#...#.#', '#.#.#.#', '#v#...#', '#.###.#', '#...#K#', '#######'] },
    ],
    ne: 'Hiç görmediğin labirentlerden çıkan bir kural buldun. Tek tek yolları değil, yol bulmanın kendisini yazdın.',
    oyun: 'Bir işi adım adım çözen böyle yöntemlere algoritma denir. İleride haritaya bakıp en kısa yolu bulan bir tane yazacaksın.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
