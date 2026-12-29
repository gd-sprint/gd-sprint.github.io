/* tradeoffs.js — tasarım dersi bitince sorulan "Bunu kim sevmez?" sorusu.
   BEDEL[ders] = { kim: [[oyuncu, seçince görünen cevap], ...3], feda: 'bu kararın bedeli' }. Doğru cevabı yoktur, seçim P.bedel'de durur. */
(function (root) {
  'use strict';
  const b = (feda, ...kim) => ({ kim, feda });
  root.BEDEL = {
    ziplasec: b(
      'Herkesin ilk denemede bitirebildiği bir bölümden vazgeçtin.',
      [
        'Oyunu yeni öğrenen biri',
        'Üç denemede geçemeyenler burada bırakabilir. Zorluğu düşürmeden, yanına bir checkpoint koyabilirsin.',
      ],
      [
        'Çok platform oyunu oynamış biri',
        'Ona hâlâ kolay gelebilir. Aynı bölüme zor yerde duran bir para eklersen o da uğraşacak bir şey bulur.',
      ],
      [
        'Tuşlara yavaş basabilen biri',
        'Zamanlama onun için bizim ölçtüğümüzden zor. Zıplama payını artıran bir ayar koyabilirsin.',
      ],
    ),
    kararkur: b(
      'Hep inerek rahatça kazanma imkânını kaldırdın. Oyun artık her katta bir karar istiyor.',
      ['Kafa dinlemek için oynayan', 'Her adımda düşünmek onu yorabilir. Otobüste oynanan bir oyunsa bu önemli.'],
      [
        'Şansını denemeyi seven',
        'Hep inmek artık çok az kazandırıyor. Arada bir büyük kazanç kalırsa o da denemeye devam eder.',
      ],
      [
        'Emin olmak isteyen',
        'Doğru karar verip yine de altını kaybedebilir. Şansın payını ekranda gösterirsen kayıp ona daha az haksız gelir.',
      ],
    ),
    sandikbedel: b(
      'Sandık bulmanın saf sevincinden biraz verdin. Artık her sandık bir hesap.',
      [
        'Her şeyi toplamak isteyen',
        'Kapalı bıraktığı sandık aklında kalır. Belki sonraki dalışta geri dönebileceği bir yol koyarsın.',
      ],
      [
        'Çabuk oynayan',
        'Her sandıkta durup düşünmek onu yavaşlatır. Bedeli sandığın üstüne yazarsan bir bakışta karar verir.',
      ],
      ['Oyuna yeni başlayan', 'Işığın ne kadar değerli olduğunu daha bilmiyor. İlk sandık bedava olabilir.'],
    ),
    beklenen: b(
      'Sandığı açarken ne çıkacağını hiç bilmemenin heyecanından biraz verdin. Artık risk hesaplanabilir bir şey.',
      [
        'Şanssız bir gününde olan',
        'Dört seferde bir tutan sandık arka arkaya on kez boş çıkabilir. Üst üste kaybedene küçük bir ödül verebilirsin.',
      ],
      [
        'Altını az olan',
        'Ortalaması iyi olsa da ilk kayıp onu bitirebilir. Kaybın elindekinden fazla olamayacağını yazarsan rahatlar.',
      ],
      ['Hesap yapmayı sevmeyen', 'Sayıları görünce sıkılabilir. İhtimali sandığın rengiyle anlatırsan o da sezer.'],
    ),
    birdalis: b(
      'Eli boş dönen bir dalışın bile eğlenceli olabileceği bir oyundan uzaklaştın. Dalışın değeri biraz da kazandırdığı altın oldu.',
      ['Günde beş dakikası olan', 'Meşale biriktirmek çok dalış istiyor. O geride kaldığını hisseder.'],
      [
        'Sadece becerisiyle kazanmak isteyen',
        'Büyük meşale işi kolaylaştırınca kazancı kendine yazamaz. Meşale almadan oynanan bir mod onun hoşuna gider.',
      ],
      [
        'Uzun süredir oynayan',
        'Fiyat artınca iki alım arası uzar. Bir yerden sonra alınacak yeni bir şey görmek ister.',
      ],
    ),
    teshis: b(
      'Her derde birden el atmaktan vazgeçtin. Tek tek denemek daha uzun sürer ama neyin işe yaradığını bilirsin.',
      [
        'Oyunu eski haliyle sevmiş olan',
        'Uzun yürüyüşlerde etrafa bakmayı seviyordu belki. Değiştirmeden önce sevenlere de sor.',
      ],
      [
        'Hemen büyük bir yenilik bekleyen',
        'Tek bir sayının değişmesi ona az gelir. Güncelleme notunda neyi neden değiştirdiğini anlat.',
      ],
      [
        'Oyunu senden farklı oynayan',
        'Ölçtüğün 60 oyuncu ona benzemiyor olabilir. Bir de onun gibi oynayan birini izle.',
      ],
    ),
    sikiciarena: b(
      'Güvenli yerden, acele etmeden oynamayı seçenlerin puanından vazgeçtin.',
      [
        'Yakına girmekten çekinen',
        'Puanı düşük kalır ve kendini kötü oynuyor sanabilir. Ona da yavaş ama gerçek bir yol bırak.',
      ],
      [
        'Eski kurala alışmış olan',
        'Dünkü taktiği bugün işe yaramıyor. Çıkmış bir oyunda böyle bir değişikliği önceden duyurmak gerekir.',
      ],
      [
        'Puana hiç bakmayan',
        'Onun için bir şey değişmedi. O, puan yerine yeni bir yer ya da yeni bir düşman bekliyor.',
      ],
    ),
    'boss-n': b(
      'Tek tuşa basıp güçlü hissetmekten vazgeçtin.',
      ['Tek elle oynayan', 'Üç düğme arasında gidip gelmesi gerekiyor. Sıra tabanlı olduğu için acelesi yok, bu iyi.'],
      [
        'Düşmanı ezip geçmek isteyen',
        'Dev onu durduruyor. Ondan önce ezip geçebileceği birkaç küçük düşman koyarsan Dev daha iyi karşılanır.',
      ],
      ['Şansa kızan', 'Niyeti görse de sonuç bazen kötü çıkıyor. Neden kaybettiğini dövüş sonunda gösterebilirsin.'],
    ),
    olcu: b(
      'Son pikselden zıplayıp geçmenin heyecanını bu odadan çıkardın.',
      [
        'Bölümü en hızlı bitirmeye çalışan',
        'Rahat çukur onu zorlamaz. Yanına daha kısa ama sınırda bir yol koyabilirsin.',
      ],
      ['Zor oyun arayan', 'Oda ona boş gelebilir. Sınırdaki zıplayışı oyunun sonlarına sakla.'],
      [
        'Küçük ekranda oynayan',
        'Çukurun kenarını seçmek zor olduğu için rahat ölçü bile ona dar gelebilir. Kendi telefonunda dene.',
      ],
    ),
    yazisiz: b(
      'Oyuncunun ne yapacağını hemen bilmesinden vazgeçtin. Bulana kadar biraz bekliyor.',
      [
        'Acelesi olan',
        'Denemek yerine tek satır yazı okumayı isterdi. Uzun süre takılana küçük bir ipucu gösterebilirsin.',
      ],
      [
        'Oyuna üç ay ara vermiş olan',
        'Dash tuşunu unuttu ve ona öğreten oda geride kaldı. Tuş listesi duraklatma menüsünde dursun.',
      ],
      [
        'Hiç platform oyunu oynamamış olan',
        'Paraların yol gösterdiğini bilmiyor olabilir. Bu odayı önce böyle birine oynat.',
      ],
    ),
    kestirme: b(
      'Bütün oyuncuların aynı şeyi yaşamasından vazgeçtin. İki yol yaptın, çoğu kişi birini görecek.',
      [
        'Hiçbir şeyi kaçırmak istemeyen',
        'Güvenli yoldan gidince geri dönüp öbürüne de bakmak ister. Geri dönüş açık mı?',
      ],
      [
        'Riski göze alıp ölen',
        'Kestirme ona zaman kazandırmadı, kaybettirdi. Dikenden sonra dönüş kısaysa bir daha dener.',
      ],
      ['Oyunu yapan sen', 'İki yolu da çizmek ve denemek gerekiyor. Küçük bir oyunda bunu birkaç özel yere sakla.'],
    ),
    nefes: b(
      'Baştan sona soluksuz bir odadan vazgeçtin. Ortada kısa bir süre hiçbir şey olmuyor.',
      [
        'Hep hareket isteyen',
        'Dinlenme yeri ona boşluk gibi gelir. Oraya bakacak bir şey koy: bir para, uzaktan görünen bir kapı.',
      ],
      [
        'Süre tutarak oynayan',
        'Boş kareleri koşarak geçer. Dinlenmek isteyen durur, istemeyen koşar, kapı kapatıp bekletme yeter.',
      ],
      [
        'Tehlikeden korkan',
        'İkinci gergin yeri görünce geri dönebilir. Sakin yere checkpoint koyarsan devam etmesi kolaylaşır.',
      ],
    ),
    izle: b(
      'Kendi kafandaki odadan vazgeçtin. Zamanının bir kısmı da izlemeye gitti.',
      [
        'Yolu zaten görmüş olan',
        'Yeni işaret ona fazla gelebilir. İşareti büyütmek yerine yolun kendisini açmayı da dene.',
      ],
      ['Keşfetmeyi seven', 'Her şey gösterilirse bulacak bir şey kalmaz. Ana yolu göster, gizli yeri gizli bırak.'],
      [
        'Odayı kuran sen',
        'Sevdiğin bir ayrıntı oyuncuyu şaşırtıyorsa onu çıkarmak zor gelir. Başka bir odada kullanmak için sakla.',
      ],
    ),
    egri: b(
      'En etkileyici odanı öne koymaktan vazgeçtin. Oyunu yarıda bırakan onu hiç görmeyecek.',
      ['Türün ustası', 'İlk odalar onu uyutabilir. Kolay odalara isteğe bağlı zor bir para koyabilirsin.'],
      [
        'Yavaş öğrenen',
        'Bizim yazdığımız oyuncular hep aynı hızda öğreniyordu, o öğrenmiyor. Zor odadan önce bir tane daha kolay oda isteyebilir.',
      ],
      [
        'Oyunun ilk beş dakikasına bakıp karar veren',
        'Kolay başlangıç ona sıradan gelebilir. İlk odalar kolay kalsın ama ilginç bir şey de göstersin.',
      ],
    ),
    'boss-l': b(
      'Üç ayrı fikirden vazgeçip hepsini tek harekete harcadın.',
      ["Dash'i sevmeyen", 'Üç oda boyunca başka bir şey yapmıyor. Arka arkaya gelen odalarda ağırlığı biraz değiştir.'],
      [
        'Hep yeni bir şey bekleyen',
        'Yeni bir mekanik görmeyince ilerlemediğini sanabilir. Üçüncü odadaki yay ya da anahtar burada işe yarıyor.',
      ],
      [
        'İlk odada takılan',
        'Öbür ikisini hiç göremez. Öğreten odanın gerçekten ceza vermediğini birine oynatarak kontrol et.',
      ],
    ),
    uyari: b(
      'Düşmanın ani saldırıp korkutmasından vazgeçtin.',
      [
        'Tepkisi hızlı olan',
        'Yarım saniye ona uzun gelir. Aynı düşmanın kısa uyarılı halini oyunun sonlarına koyabilirsin.',
      ],
      ['Korku oyunu seven', 'Ünlem gerginliği bozuyor. Korku oyununda uyarı bir gölge ya da ses olabilir.'],
      ['Ekranı küçük olan', 'Ünlemi görmeyebilir. Düşmanın duruşu da değişirse uyarıyı kaçırmaz.'],
    ),
    aynidusman: b(
      'Her yerde aynı davranan, ezberlenen bir düşmandan vazgeçtin.',
      ['Alçak tavanda takılan', 'Zıplaması yarıda kesildi ve sebebini anlamadı. Tavanı görecek kadar zamanı olsun.'],
      [
        'Yeni düşman görmek isteyen',
        'Üç odada da aynı slime var. Yer ne kadar değişse de bir süre sonra yeni bir yüz ister.',
      ],
      [
        'Dövüşmeyi seven',
        "Platformlu odada slime'ın üstünden geçip gidiyor. Dövüşmeyi seçene küçük bir ödül koyabilirsin.",
      ],
    ),
    tekrar: b(
      'Ölmenin korkusundan biraz vazgeçtin. Kaybedecek az şey olunca oyuncu daha rahat atılıyor.',
      [
        'Her ölümün önemli olmasını isteyen',
        'Checkpoint onun için gerginliği bozuyor. Bu yüzden derste bir kapatma ayarı var.',
      ],
      [
        'Aynı yerde on kez ölen',
        'Hemen önünde doğmak ona nefes aldırmıyor. Checkpoint ile diken arasında birkaç güvenli adım bırak.',
      ],
      [
        'Oyunu hızlı bitirmek isteyen',
        'Bilerek ölüp ileride doğmayı deneyebilir. Checkpoint sadece geçilmişse çalışıyor, bu açığı kapatıyor.',
      ],
    ),
    agirlik: b(
      'Üç karakterin de aynı derecede rahat oynanmasından vazgeçtin.',
      [
        'Tuşa basınca hemen cevap isteyen',
        'Savaşçı ona bozuk gelebilir. Karakter geç hızlansa da animasyonu hemen başlarsa oyuncu tuşun çalıştığını anlar.',
      ],
      [
        'Karakteri görünüşüne göre seçen',
        'Sevdiği karakterin elinde zor olduğunu geç fark eder. Seçmeden önce denetebilirsin.',
      ],
      ['Bölümü tasarlayan sen', 'Her çukuru üç ayrı zıplamaya göre ölçmen gerekiyor. Az karakter, az iş demek.'],
    ),
    okunur: b(
      'Ayrıntılı, her yeri parlak bir manzaradan vazgeçtin.',
      [
        'Arka planı çizen arkadaşın',
        'Emek verdiği ağaçlar geri planda kaldı. Tehlikesiz, sakin yerlerde manzarayı öne çıkarabilirsin.',
      ],
      [
        'Karanlık, gizemli oyun seven',
        "Slime'ı hemen görmek gizemi azaltır. Limbo'nun yaptığını düşün: çoğu yer karanlık ama önemli olan şey seçiliyor.",
      ],
      [
        'Güneşte telefondan oynayan',
        'Koyu sahne dışarıda zor görünür. Bir parlaklık ayarı koy ve oyununu bir kez dışarıda dene.',
      ],
    ),
    sesler: b(
      'Her olayın kendi sesini duyurmasından vazgeçtin. Kalabalıkta bazı sesler hiç çalmıyor.',
      [
        'Kulaklıkla oynayan',
        'Ayak sesleri kesilip geri gelince fark eder. Sesi birden kesmek yerine kısarak kapatabilirsin.',
      ],
      [
        'Para sesini duymayı seven',
        'Dört para tek ses çıkarınca kazanç küçük gelir. Aynı anda kaç para aldıysan sesi o kadar tizleştirebilirsin.',
      ],
      ['Sesi kapalı oynayan', 'Bütün bu ayardan haberi yok. Uyarının ekranda da bir işareti olmalı.'],
    ),
    kolonidoy: b(
      'Ambarın dolduğunu rahatça seyretmekten vazgeçtin.',
      [
        'Köyünü huzurla süslemek isteyen',
        'Her gün karın doyurmak onu yorar. Yemek derdi olmayan bir mod onun için iyi olur.',
      ],
      [
        'Sayılarla arası iyi olmayan',
        'Kaç kişinin tarlada olması gerektiğini hesaplayamaz. "Bu gidişle 3 gün yeter" gibi bir yazı işini kolaylaştırır.',
      ],
      [
        'En iyi düzeni bulmuş olan',
        'Dağılımı bir kez bulunca hep onu kullanır. Onu yeniden düşündürecek bir olay lazım, mesela kötü hava.',
      ],
    ),
    kolonidongu: b(
      'Hatanın bedelinden biraz vazgeçtin. Köy artık zor batıyor.',
      ['Acımasız oyunları seven', 'Köyün hep toparlanması ona tehlikesiz gelir. Alt sınırı zor modda düşürebilirsin.'],
      ['Uzun süre dipte kalan', 'Köy ölmüyor ama büyümüyor da. Çıkış yolunu göremezse bu ona daha sıkıcı gelir.'],
      ['İyi oynayan', 'Kötü oynayanla arasındaki fark azaldı. İyi oyunun ödülü büyümede görünmeli.'],
    ),
    kolonikartopu: b(
      'İyi başlayanın sınırsız büyüyüp ezip geçmesinden vazgeçtin.',
      [
        'Kocaman bir köy kurmak isteyen',
        'Pahalanan evler onu frenliyor. Büyümenin yavaşladığı yerde ona başka bir hedef ver.',
      ],
      [
        'Planını en baştan yapan',
        'İyi başlangıcının farkı zamanla azalıyor. Az da olsa bir farkın kalması onu mutlu eder.',
      ],
      [
        'Oyunun sonunu seven',
        'Evler çok pahalanınca son günlerde alacak bir şey kalmaz. Son günlere özel bir şey düşün.',
      ],
    ),
    koloniotuz: b(
      'Tek bir "kazandın" cevabından vazgeçtin. Oyuncu iyi oynayıp oynamadığını tek sayıdan göremiyor.',
      ['Hep aynı düzenle oynayan', 'Artık köylerinin çoğu batıyor. Neden battığını görmezse oyunu suçlar.'],
      ['Birinci olmak isteyen', 'Büyük köy mü, az kayıp mı? İkisini karşılaştıramaz. İki ayrı sıralama tutabilirsin.'],
      ['Havaya güvenmeyen', 'Havaya bakan oyuncu kadar büyüyemiyor. Kaybı az olduğu için bu ona yetebilir.'],
    ),
    soz: b(
      'Sözüne uymayan iyi fikirlerden vazgeçtin.',
      ['Çıkardığın hissi arayan', 'Oyunun ona göre değil. Oyunun tanıtımında sözünü açık yazarsan boşuna indirmez.'],
      [
        'Uzun, dolu dolu oyun isteyen',
        'Senin oyunun ona kısa gelir. Kısa olduğunu baştan bilirse buna daha az takılır.',
      ],
      ['Fikri bulan arkadaşın', 'Fikrinin çıkması onu üzebilir. Ayrı listede durduğunu ona da göster.'],
    ),
  };
  for (const id in root.BEDEL) if (!root.LESSONS.some(l => l.id === id)) throw new Error('bedel: ' + id + ' dersi yok');
})(typeof window !== 'undefined' ? window : globalThis);
