/* guides.js — bilgisayar projelerinin resimli rehberi.
   REHBER[proje] = { bas: oyunun görüntüsü, adim: { adım no: [[görüntü, açıklama, [numaraların anlamı]]] }, takil: [[belirti, çözüm]], varlik: [ad], belge: [ad] }
   Görüntüler tools/godot/capture_godot.js ile gerçek Godot'dan çekilir. Boyutları ve numaraların yeri shots.js'tedir. */
(function (root) {
  'use strict';
  /* paketlerin kaynağı: ad, kim için, adres */
  const VARLIK = {
    platformer: ['Pixel Platformer', 'Karakter, zemin, altın, ağaçlar', 'https://kenney.nl/assets/pixel-platformer'],
    dungeon: ['Tiny Dungeon', 'Canavarlar, eşyalar, zindan duvarları', 'https://kenney.nl/assets/tiny-dungeon'],
    arayuzses: ['Interface Sounds', 'Düğme, onay ve para sesleri', 'https://kenney.nl/assets/interface-sounds'],
    vurus: ['Impact Sounds', 'Çarpma, adım ve iniş sesleri', 'https://kenney.nl/assets/impact-sounds'],
  };
  const B = 'https://docs.godotengine.org/en/4.7/';
  const BELGE = {
    editor: ['Editöre ilk bakış', B + 'getting_started/introduction/first_look_at_the_editor.html'],
    sahne: ['Node ve sahneler', B + 'getting_started/step_by_step/nodes_and_scenes.html'],
    tile: ['TileMap kullanımı', B + 'tutorials/2d/using_tilemaps.html'],
    sekil: ['2B çarpışma şekilleri', B + 'tutorials/physics/collision_shapes_2d.html'],
    hata: ['Hata ayıklama araçları', B + 'tutorials/scripting/debug/overview_of_debugging_tools.html'],
    sprite: ['2B sprite animasyonu', B + 'tutorials/2d/2d_sprite_animation.html'],
  };

  /* "Godot'da ilk 5 dakika" sayfası: [başlık, metin, görüntüler] */
  const ILK5 = [
    [
      'Projeyi aç',
      `Godot'yu ilk açtığında proje listesi gelir. Buradan indirdiğin bir projeyi açacaksan zip'i önce bir klasöre ayıkla. Sonra **İçe Aktar (Import)** de ve klasörün içindeki [[project.godot]] dosyasını seç.

İlk açılış biraz sürebilir, Godot resimleri içeri alıyor.`,
      [
        [
          'ilk-liste',
          'Proje listesi.',
          ['Oluştur: boş bir proje başlatır.', 'İçe Aktar: indirdiğin projeyi listeye ekler.'],
        ],
      ],
    ],
    [
      'Beş yeri tanı',
      `Editörde çok düğme var ama bizim projelerde çoğu zaman şu beş yere bakacaksın.`,
      [
        [
          'ilk-editor',
          'Editör, ilk projemiz açıkken.',
          [
            "Sahne (Scene): oyundaki node'ların listesi. Bir şeyi değiştirmek için önce buradan seçersin.",
            'Ortadaki alan: sahnenin kendisi. Fare tekerleği yakınlaştırır, tekerleğe basılı tutup sürüklersen gezersin.',
            "Denetleyici (Inspector): seçtiğin node'un ayarları.",
            'DosyaSistemi (FileSystem): projedeki dosyalar. Sahneyi açmak için çift tıkla.',
            'Çalıştır düğmesi, kısayolu F5.',
          ],
        ],
      ],
    ],
    [
      'Çalıştır ve durdur',
      `**F5** oyunu ana sahneden başlatır. **F6** sadece açık olan sahneyi çalıştırır, tek bir parçayı denerken işine yarar. **F8** durdurur.

[[print]] ile yazdıkların alttaki **Çıktı (Output)** panelinde görünür.`,
      [['ilk-oyun', "F5'e basınca açılan pencere.", []]],
    ],
    [
      'Bir sayıyı değiştir',
      `Bunu hareketi yazılmış bir projede dene: "Godot'yu aç, karakteri yürüt" görevinin **Bitmiş hali** olur. Başlangıç dosyasında kod boş, karakter yürümez.

Sahne panelinde [[Player]]'a tıkla. Sağda, en üstte **Speed** var. 200 yerine 500 yaz, F5'e bas. Karakter hızlandı.

Script'te başında [[@export]] olan her değişken burada görünür. Beğenmediysen sayının yanındaki dönen oka bas, script'teki değere geri döner.`,
      [['ilk-hiz', 'Player seçiliyken Denetleyici.', ['Speed: walker.gd içindeki @export değişkeni.']]],
    ],
    [
      'Bir şey ters giderse',
      `- **Yaptığını geri almak için:** Ctrl+Z.
- **Panel kaybolduysa:** Düzenleyici → Düzenleyici Yerleşimi → Varsayılan (Editor → Editor Layout → Default).
- **Kırmızı yazı çıktıysa:** En üsttekinden başla. Dosyanın adı ve satır numarası yazar, üstüne çift tıklayınca oraya gider.
- **Bir node'un yanında sarı üçgen varsa:** Fareyi üstünde beklet, neyin eksik olduğunu söyler.
- **Ortada 3B görünüyorsa:** Üstten 2B'ye bas.`,
      [['ilk-uyari', 'Şekli silinmiş bir zemin.', ["Shape'in içi boş, o yüzden uyarı veriyor."]]],
    ],
  ];

  const REHBER = {
    'g-ilk': {
      bas: 'ilk-oyun',
      varlik: ['platformer'],
      belge: ['editor', 'sahne', 'sekil'],
      adim: {
        0: [
          [
            'ilk-liste',
            'Godot açılınca gelen pencere.',
            ['Oluştur düğmesi.', 'İçe Aktar: bu sayfadan indirdiğin projeyi açar.'],
          ],
        ],
        1: [
          ['ilk-bos', 'Yeni projede Sahne paneli böyle gelir.', ['2B Sahne düğmesi.']],
          ['ilk-dugum', 'Node ekleme penceresi.', ['Adını buraya yaz.', "Doğru olan seçiliyken Oluştur'a bas."]],
          [
            'ilk-resim',
            'Body seçiliyken Denetleyici.',
            ['Resmi buraya sürükle.', 'Resimde yan yana kaç karakter var.', 'Kaçıncı karakter görünsün.'],
          ],
          ['ilk-sekil', 'Shape alanına tıklayınca açılan liste.', []],
          ['ilk-konum', "Player'ın konumu.", ['Position: x ve y.']],
          ['ilk-agac', 'Bitince ağaç böyle duruyor.', []],
        ],
        2: [['ilk-script', 'Script İliştir penceresi. Şablonu Boş yapmayı unutma.', []]],
        3: [['ilk-hiz', 'Player seçiliyken Denetleyici.', ["Speed'i buradan değiştir."]]],
        4: [
          ['ilk-uyari', "Floor'un şekli silinince.", ['Uyarı işareti. Fareyi üstünde beklet, sebebini söyler.']],
          ['ilk-cerceve', 'Görünür Çarpışma Şekilleri açıkken oyun. Renkli kutular çarpışan yerler.', []],
        ],
      },
      takil: [
        [
          'Karakter bulanık görünüyor',
          "Proje Ayarları → İşleme → Dokular altında Default Texture Filter'ı Nearest yap.",
        ],
        ['Bütün karakterler aynı anda görünüyor', "Body'de Hframes 9, Vframes 3 olmalı."],
        [
          'Karakter zeminin içinden geçiyor',
          "Player'ın ve Floor'un içinde birer Shape olmalı, ikisinin de şekli seçilmiş olmalı.",
        ],
        ['Ok tuşları çalışmıyor', "Script Player'a mı bağlı, ağaçta script simgesine bak. Sonra Speed 0 mı, ona bak."],
      ],
    },
    'g-karakter': {
      bas: 'karakter-oyun',
      varlik: ['platformer'],
      belge: ['tile'],
      adim: {
        0: [
          [
            'karakter-girdi',
            'Girdi Haritası, beş aksiyon eklenmiş.',
            ['Yeni aksiyonun adını buraya yaz.', 'Bu + aksiyona tuş ekler.'],
          ],
        ],
        2: [
          ['karakter-tileset', 'TileSet paneli. Doku Bölgesi 18×18 olmalı.', []],
          ['karakter-boya', 'TileMap paneli. Buradan bir tile seç, sonra sahneye boya.', []],
          ['karakter-editor', 'Bölümümüz böyle duruyor. Birebir aynısını boyaman gerekmiyor.', []],
        ],
        3: [['karakter-kamera', 'Camera seçiliyken Denetleyici.', ['Zoom (3, 3).']]],
      },
      takil: [
        [
          "Tile'lar kayık ya da yarım",
          "Tile Size resmi ekledikten sonra değişmiş olabilir. TileSet'te 18×18 yap, resmi silip yeniden ekle.",
        ],
        ['Karakter boyadığım zeminden düşüyor', "TileSet'te Fizik Katmanı eklenmemiş ya da o tile'a şekil boyanmamış."],
        ['"The InputMap action doesn\'t exist" hatası', 'Aksiyon adı koddakiyle aynı değil. Harf harf karşılaştır.'],
        ['Oyun açılır açılmaz "Bitti!" yazıyor', "Flag, Player'ın solunda kalmış. Bölümün sonuna taşı."],
        ['F6 yanlış sahneyi açıyor', 'F6 o an açık olan sekmeyi çalıştırır. level.tscn sekmesine geç.'],
      ],
    },
    'g-ses': {
      bas: 'ses-oyun',
      varlik: ['platformer', 'arayuzses', 'vurus'],
      belge: ['sprite'],
      adim: {
        0: [['ses-editor', 'Bölümün bitmiş hali. Paralar üçerli gruplar halinde.', []]],
        1: [['ses-kareler', 'SpriteFrames paneli. Solda üç animasyon, sağda seçili olanın kareleri.', []]],
        2: [
          [
            'ses-zipla',
            'JumpSound seçiliyken Denetleyici.',
            ['Ses dosyasını buraya sürükle.', 'Ses fazlaysa bunu düşür.'],
          ],
        ],
      },
      takil: [
        ['"There is no animation with name" hatası', 'Animasyon adları idle, run ve jump olmalı, hepsi küçük harf.'],
        ['Ses hiç çıkmıyor', "Stream alanı boş mu, ona bak. Doluysa node'un adı koddakiyle aynı mı?"],
        ['Koşarken resim hiç değişmiyor', 'run animasyonunda tek kare kalmış ya da döngüsü kapalı.'],
        ['Para sesi çalmadan kesiliyor', "Ses node'u paranın içindeyse onunla birlikte silinir. Player'ın içine taşı."],
      ],
    },
    'g-his': {
      bas: 'his-oyun',
      varlik: ['platformer'],
      belge: ['editor'],
      adim: {
        0: [['his-agac', "Player'ın yeni ağacı.", ["Visual, Player'ın içinde.", "Body artık Visual'ın içinde."]]],
        2: [['his-toz', 'Dust seçiliyken Denetleyici.', ['Emitting kapalı.', 'One Shot açık.', 'Explosiveness 1.']]],
        3: [
          ['his-editor', 'Dikenli deneme bölümü.', []],
          ['his-malzeme', 'Body seçiliyken, Material bölümü açık.', ['ShaderMaterial buraya geliyor.']],
        ],
      },
      takil: [
        ['Karakter zeminin içinde ya da havada duruyor', 'Visual (0, 10), Body (0, -12) olmalı.'],
        ['Toz bir kez çıkıyor, sonra çıkmıyor', 'Kodda emitting yerine restart() çağır.'],
        ['Vurulunca parlamıyor', "Shader Body'nin malzemesinde olmalı, parametrenin adı da flash_amount."],
        [
          'Oyun vuruştan sonra ağır çekimde kalıyor',
          '_freeze içindeki create_timer satırının sonundaki true eksik. O olmadan zamanlayıcı da yavaşlıyor.',
        ],
        ['Ezilince çarpışma kutusu da eziliyor', "Ölçek Player'a verilmiş. Visual'a ver."],
      ],
    },
    'g-hata': {
      bas: 'hata-oyun',
      varlik: ['platformer', 'dungeon'],
      belge: ['hata'],
      adim: {
        0: [['hata-editor', 'game.tscn açıkken editör.', []]],
        1: [['hata-kirmizi', 'Oyun durdu. Ortada sarı oklu satır, altta kırmızı mesaj ve yığın.', []]],
        2: [['hata-kesme', 'Kesme noktasında duran oyun. Altta coins ve i değişkenleri görünüyor.', []]],
        3: [['hata-uzak', 'Oyun çalışırken Sahne paneli.', ['Uzak düğmesi.']]],
      },
      takil: [
        [
          'Oyun kesme noktasında durmuyor',
          'İşaret boş bir satıra konmuş olabilir. Kod olan satıra koy, sonra oyunu yeniden başlat.',
        ],
        ['Uzak düğmesi görünmüyor', "Sadece oyun çalışırken çıkar. F5'e bas, kapatmadan editöre dön."],
        ['Değişkenleri göremiyorum', 'Yığında en üstteki satıra tıkla, sağındaki liste ona göre dolar.'],
      ],
    },
    'g-cikis': {
      bas: 'cikis-oyun',
      varlik: ['platformer', 'vurus'],
      belge: ['editor'],
      adim: {
        0: [['cikis-surum', "Proje Ayarları. Sürüm alanı Yapılandırma'nın içinde.", []]],
        1: [['cikis-disa', "Dışa Aktar penceresi ilk açılışta boş gelir. Üstteki Ekle'den Windows Desktop seç.", []]],
      },
      takil: [
        [
          'Pencerede kırmızı şablon uyarısı var',
          "Dışa aktarma şablonları inmemiş ya da başka sürümün. Düzenleyici → Dışa Aktarım Şablonlarını Yönet'ten indir.",
        ],
        [
          'exe açılıyor, hemen kapanıyor',
          "Yanındaki .pck dosyası eksik olabilir. Olmazsa console.exe'yi aç, sebebi orada yazar.",
        ],
        [
          'Web sürümü boş sayfa açıyor',
          "index.html çift tıklayınca çalışmaz. Editördeki Tarayıcıda Çalıştır'ı kullan.",
        ],
      ],
    },
    platform: {
      bas: 'platform-oyun',
      varlik: ['platformer', 'dungeon', 'arayuzses'],
      belge: ['tile', 'sprite'],
      adim: {
        0: [
          [
            'karakter-girdi',
            'Girdi Haritası. Burada beş aksiyon var, bu projeye ilk üçü yetiyor.',
            ['Aksiyonun adı.', 'Tuş ekleme.'],
          ],
        ],
        2: [
          [
            'platform-dusman',
            'EdgeCheck seçiliyken Denetleyici.',
            ['Işın buraya kadar uzanıyor. Zemine değmezse düşman geri dönüyor.'],
          ],
        ],
        3: [
          ['platform-ana', "Ana sahneyi Proje Ayarları'ndan da seçebilirsin.", []],
          ['platform-editor', 'Bölümün bitmiş hali.', []],
        ],
      },
      takil: [
        ['Düşman olduğu yerde titriyor', "EdgeCheck zemine yetişmiyor. Target Position'ın y değerini büyüt."],
        [
          'Üstüne basınca ben ölüyorum',
          "Oyuncunun düşüyor olması ve düşmandan yukarıda olması gerekiyor. enemy.gd'deki is_stomp satırına bak.",
        ],
        ['Altın sayacı 0 / 0 yazıyor', "Altınlar Coins node'unun içinde olmalı."],
        ['Kapı bitirmiyor', 'Önce bütün altınları topla, kapı ondan sonra çalışıyor.'],
      ],
    },
    arena: {
      bas: 'arena-oyun',
      varlik: ['platformer', 'dungeon', 'vurus'],
      belge: ['sahne'],
      adim: {
        0: [['arena-pencere', 'Proje Ayarları → Görüntüle → Pencere.', []]],
        2: [
          [
            'arena-tur',
            'crab.tres seçiliyken Denetleyici. Yeni bir tür için bu dosyayı çoğaltıp sayıları değiştir.',
            [],
          ],
        ],
        3: [
          ['arena-uretici', 'Spawner seçiliyken Denetleyici.', ['enemy.tscn buraya.', 'Düşman türleri bu listeye.']],
          ['arena-editor', 'Arenanın ağacı.', []],
        ],
        6: [['arena-secim-oyun', 'Dalga bitti, oyun durdu. Üçünden birini seçince yeni dalga geliyor.', []]],
      },
      takil: [
        ['Düşman çıkmıyor', "Spawner'da Enemy Scene ya da Kinds boş kalmış."],
        ['Mermi ben dönünce savruluyor', "Mermi Player'ın içine ekleniyor. Bullets node'una eklenmeli."],
        [
          'Düşman taşın arkasında kalıyor',
          "enemy.gd'deki _go_around çağrılmıyor. Bir de taşı iki kapının tam arasına koyma.",
        ],
        [
          'Dalga hiç bitmiyor',
          "Bir düşman duvarın dışına itilmiş olabilir. İki düşman aynı anda aynı noktada doğunca birbirini itiyor, wave_spawner.gd'deki _last_gate bunu önlüyor.",
        ],
        ['Panel açılınca düğmeler çalışmıyor', "UpgradePanel'in Process Mode ayarı Always olmalı."],
        ['EnemyKind listede yok', 'enemy_kind.gd kaydedilmemiş ya da başında class_name EnemyKind yok.'],
        ['Karakter fareye dönünce ters duruyor', "look_at'i Player'a değil Aim'e ver."],
      ],
    },
    zindan: {
      bas: 'zindan-oyun',
      varlik: ['dungeon', 'platformer'],
      belge: ['hata'],
      adim: {
        3: [['zindan-editor', 'Sahne editörde boş görünür. Haritayı board.gd oyun açılınca çiziyor.', []]],
        4: [
          ['zindan-tur', 'demon.tres seçiliyken Denetleyici. Turns Per Step 2 olduğu için iki turda bir oynuyor.', []],
        ],
      },
      takil: [
        [
          'Testte "Identifier not declared" hatası',
          'Projeyi editörde bir kez aç, Godot class_name adlarını o zaman öğreniyor.',
        ],
        ['Ekran bomboş', "Board, modeli almadan çizmez. game.gd'de modelin verildiği satıra bak."],
        [
          'Tuşa basıyorum, bir şey olmuyor',
          "game.gd ana sahnenin köküne bağlı mı, ona bak. Can 0 ise oyun Enter'ı bekliyordur.",
        ],
        [
          'İksir ya da parşömen çalışmıyor',
          'Canın doluysa iksir, etrafta canavar yoksa parşömen harcanmıyor. Bilerek böyle, boşa gitmesinler diye.',
        ],
        [
          'Oyun hep aynı kattan açılıyor',
          'Kayıttan devam ediyordur. Baştan başlamak için dungeon.json dosyasını sil: Proje → Kullanıcı Veri Klasörünü Aç (Project → Open User Data Folder).',
        ],
      ],
    },
    bitir: {
      bas: 'bitir-oyun',
      varlik: ['platformer', 'dungeon', 'arayuzses'],
      belge: ['hata'],
      adim: {
        3: [
          ['bitir-agac', 'Başlangıç ve oyun ekranı aynı sahnede.', ['Menu: başlangıç ekranı.', 'Play: oyun ekranı.']],
          ['bitir-editor', 'Editörde iki ekran üst üste görünür. Oyunda _show sadece birini açıyor.', []],
        ],
      },
      takil: [
        [
          '"%StatsLabel" bulunamadı hatası',
          "Node'a sağ tıkla, Benzersiz İsim Olarak Eriş'i (Access as Unique Name) işaretle.",
        ],
        [
          'Düğmelere basınca bir şey olmuyor',
          "Üstlerinde başka bir Control duruyor olabilir. Onun Mouse Filter'ını Ignore yap.",
        ],
        [
          'Düğmeler gri ve düz görünüyor',
          "Renkler kökteki Colony node'unun Theme'inde. Boşsa oyun yine çalışır, sadece varsayılan düğmeleri görürsün.",
        ],
        ['Ölçüm yazısı hep 0', "perf_meter.gd bir Label'a bağlı olmalı."],
      ],
    },
    kendi: {
      varlik: ['platformer', 'dungeon', 'arayuzses', 'vurus'],
      belge: ['editor', 'tile', 'hata'],
      adim: {},
      takil: [],
    },
  };
  Object.assign(root, { REHBER, REHBERORTAK: { VARLIK, BELGE, ILK5 } });
})(typeof window === 'undefined' ? globalThis : window);
