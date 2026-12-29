/* concept_quiz.js — kavram soruları: ders bittikten günler sonra Tekrar'da başka bir oyun üzerinden sorulur.
   S(ders, soru, [doğru, yanlış, yanlış, yanlış], [her yanlış neden olmaz], açıklama)
   Kural: her soruda bakılacak bir sayı, kayıt ya da kısıt olsun. Her yanlış şık ilk bakışta akla yatkın olsun. */
(function (root) {
  'use strict';
  const S = (id, s, o, n, a) => {
    if (!root.KAVRAM[id]) throw new Error('kavram sorusu: ' + id + ' kavramı yok');
    root.KAVRAM[id].soru = { s, o, n, a };
  };

  S(
    'zipla',
    'Coyote time 0,25 saniye. Karakter saniyede 200 piksel koşuyor. Testçiler "havada yürüyüp sonra zıplıyorum" diyor. Süreyi tamamen kaldırınca da "bastım, zıplamadı" diyorlar. Ne yaparsın?',
    [
      'Süreyi 0,1 saniyeye indiririm',
      'Süreyi kaldırırım, kural net olur',
      'Karakteri yavaşlatırım',
      'Süre kalsın, kenara bir işaret koyarım',
    ],
    [
      'Kaldırınca ne dediklerini biliyorsun: "bastım, zıplamadı".',
      'Bütün hareket değişir. Şikâyet edilen şey sadece süreydi.',
      'İşaret olsa da karakter 50 piksel boyunca havada yürüyor.',
    ],
    '0,25 saniyede 50 piksel gidiyor, bunu herkes görür. 0,1 saniyede 20 piksel gider. Göz yakalamaz ama geç basan parmak kurtulur.',
  );
  S(
    'sampiyon',
    'Kılıç her düşmana 10 vuruyor. Mızrak yerdekine 10, uçana 9, zırhlıya 8 vuruyor. Çekiç zırhlıya 18, öbürlerine 4 vuruyor. Oyuncular bir süre sonra hangi silahı bırakır?',
    ['Mızrağı', 'Çekici', 'Kılıcı', 'Hiçbirini, her birinin yeri var'],
    [
      'Ortalaması en düşük olan o, ama zırhlıya karşı en iyisi de o. Zırhlı görünce çıkarırlar.',
      'Zırhlı dışında herkese karşı en iyi ya da eşit. En çok kullanılan silah olur.',
      'Mızrağın öne geçtiği bir düşman bul. Yok.',
    ],
    'Mızrak hiçbir düşmana karşı kılıçtan iyi değil. Kılıcı olan için onu seçmenin sebebi kalmıyor.',
  );
  S(
    'kararkur',
    'İki kapı var. Soldaki kesin 20 altın veriyor. Sağdaki canının yarısını alıp 50 altın veriyor. Odadan sonra herkesin canı bedavaya doluyor. Testte herkes sağa giriyor. Seçimi nasıl canlandırırsın?',
    [
      'Odadan sonraki bedava canı kaldırırım',
      'Sol kapıyı 40 altın yaparım',
      'Kapılarda ne olduğunu gizlerim',
      'Sağ kapıyı 80 altın yaparım',
    ],
    [
      'Sağ hâlâ 10 altın fazla veriyor, can da yine bedava doluyor.',
      'Bilgi olmayınca seçim kalmaz, yazı tura kalır.',
      'Zaten herkes sağa giriyor. Bir sebep daha vermiş olursun.',
    ],
    'Can hemen dolduğu için sağ kapının bedeli yok. Can dolmazsa canı az olan sola, çok olan sağa gider.',
  );
  S(
    'sandikbedel',
    'İki tur kaldı, her turda tek iş yapabiliyorsun. Madende 30 altın var ama bu tur sonunda çöküyor. Sandıkta 40 altın var ve yerinde duruyor. Bu tur sandığı açmanın bedeli kaç altın?',
    ['30', '0', '10', '70'],
    [
      'Sandık daha değerli ama kaçmıyor. Maden kaçıyor.',
      '40 eksi 30 ikisinden birini alabilseydin doğru olurdu. Sırayı iyi kurarsan ikisini de alırsın.',
      '70 iki turda alabileceğinin hepsi. Vazgeçtiğin kısım daha az.',
    ],
    'Önce maden, sonra sandık dersen 70 altın alırsın. Önce sandığı açarsan maden çöker, 40 altında kalırsın. Aradaki 30 altın sandığı şimdi açmanın bedeli.',
  );
  S(
    'birdalis',
    'Çiftlikte her hasat 100 altın. İkinci tarla 500 altın, alınca hasat 200 altın oluyor. Üçüncü tarla 5.000 altın. Oyuncuların çoğu ikinci tarlayı alıp bırakıyor. Sebep ne olabilir?',
    [
      'Sıradaki ödül 5 yerine 25 hasat uzakta',
      'İkinci tarla geliri yeterince artırmıyor',
      'İlk büyüme fazla ucuz',
      'Hasat her seferinde aynı altını veriyor',
    ],
    [
      'Geliri iki katına çıkarıyor. Sorun, fiyatın on katına çıkması.',
      'O kısımda kimse bırakmıyor. Çalışan yeri bozma.',
      'İlk tarlada da hep 100 altındı ve oyuncular devam etti.',
    ],
    '500 altın 5 hasat ediyordu. 5.000 altın, hasat 200 olsa da 25 hasat eder. Döngü duruyor ama bir turu beş kat uzadı.',
  );
  S(
    'teshis',
    'Testçiler "boss çok zor" diyor. On kişiden sekizi boss\'a 5 canın 1\'iyle gelip ölmüş. Dört canla gelen iki kişi ilk denemede geçmiş. İlk iş ne yaparsın?',
    [
      'Canın hangi odalarda gittiğine bakarım',
      "Boss'un canını azaltırım",
      'Boss kapısına bir can iksiri koyarım',
      'Geçen iki kişiyi saymam, fazla iyi oynuyorlar',
    ],
    [
      'Canı olan ilk denemede geçmiş. Boss onlara zor gelmemiş.',
      'Belki işe yarar. Ama canın neden gittiğini bilmeden koyarsan asıl sorun yerinde kalır.',
      'En çok şeyi o ikisi söylüyor: canla gelince boss geçiliyor.',
    ],
    "Şikâyet boss'u gösteriyor, kayıt ise boss'tan öncesini. Önce canın gittiği odayı bul, sonra ne yapacağına karar ver.",
  );
  S(
    'sikiciarena',
    "Nişancı oyununda öldürmek 10 puan veriyor, ölmek 20 puan götürüyor. Oyuncular eşit güçte. Herkes köşede bekliyor. Ödülü 10'dan 15'e çıkarırsan ne olur?",
    [
      'Yine beklerler',
      'Ortaya çıkmaya başlarlar',
      'Yarısı çıkar, yarısı bekler',
      'Harita küçük olduğu için bir şey değişmez',
    ],
    [
      'Hesapla: iki dövüşte bir kazanıp bir kaybeden 15 alır, 20 verir.',
      'Hesap herkes için aynı, herkes eşit güçte. İki dövüşte 5 puan kaybedecekler.',
      'Haritanın boyu bilinmiyor. Puan hesabı ise ortada.',
    ],
    "Eşit güçte iki dövüşün birini kazanır, birini kaybedersin. 15 kazanıp 20 vermek hâlâ zarar. Ödül 20'yi geçince dövüşe girmek kâra döner.",
  );
  S(
    'kolonidoy',
    'Çevrimiçi oyunda herkes günde 100 altın kazanıp 60 altın harcıyor. Fiyatlar her hafta yükseliyor. Hangisi oyundaki altını gerçekten azaltır?',
    [
      'Oyunun sattığı 3.000 altınlık bir at',
      'Oyuncuların birbirine sattığı 3.000 altınlık bir at',
      'Altın saklanan bir banka',
      'Pazarda en yüksek fiyat sınırı',
    ],
    [
      'Altın bir oyuncudan öbürüne geçer. Toplam aynı kalır.',
      'Altın bankada bekler. Oyuncu çekince yine pazara gelir.',
      'Etiket sabit kalır ama altın birikmeye devam eder.',
    ],
    'Oyuna giren altın çıkandan fazla. Altın ancak oyunun kendisine ödenince yok olur. Oyuncular arasındaki alışveriş onu sadece gezdirir.',
  );
  S(
    'kolonidongu',
    "Strateji oyununda ilk savaşı kaybedenin geliri maç sonuna kadar %30 düşüyor. İlk savaşı kaybedenlerin %90'ı maçı da kaybediyor. Kaybetmek acıtsın ama maç orada bitmesin. Hangisi uyar?",
    [
      'Gelir iki tur düşsün, sonra geri gelsin',
      'Kaybın hiçbir bedeli olmasın',
      'Savaşı kazanana bir ödül de verilsin',
      'Maç iki kat uzun sürsün',
    ],
    [
      'Maç kopmaz ama savaşı kaybetmenin de anlamı kalmaz. Acıtsın demiştik.',
      'İki oyuncunun arası daha da açılır.',
      'Gelir geri gelmedikçe uzun maç, umutsuz geçen süreyi uzatır.',
    ],
    'Bedel iki tur boyunca duruyor, yani savaş önemli. Sonra gelir geri geliyor ve oyuncunun dönmek için bir şansı oluyor.',
  );
  S(
    'kolonikartopu',
    "İki şehir de 100 gelirle başlıyor. A'nın geliri her tur %10 artıyor, B'ninki her tur 15. Beş turluk testte B önde bitirdi: 175'e 161. Maçlar 15 tur sürüyor. Ne yaparsın?",
    [
      'Testi 15 tura uzatırım, A öne geçebilir',
      "A'yı güçlendiririm, geride kalıyor",
      "B'yi 10'a indiririm, fark kapanır",
      'Dokunmam, aradaki fark küçük',
    ],
    [
      "A geç açılıyor. Güçlendirirsen uzun maçta B'nin hiç şansı kalmaz.",
      'B zaten uzun maçta geride kalacak. Onu daha da zayıflatırsın.',
      'Beşinci turda küçük. 15. turda A 418, B 325 oluyor.',
    ],
    'Yüzdeyle büyüyen yavaş başlar, sonra uçar. Onuncu turda A 259, B 250. Kısa test bunu göstermez.',
  );
  S(
    'koloniotuz',
    "Üç ırkın kazanma oranı %52, %49 ve %51. Ama maçların %80'inde ilk ırk seçiliyor. Bundan ne anlarsın?",
    [
      'Güçleri yakın, öbür ikisini oynamak zor ya da sıkıcı olabilir',
      'İlk ırk çok güçlü, zayıflatmalıyım',
      'Oyun dengeli, yapacak bir şey yok',
      'Öbür iki ırkı güçlendirmeliyim',
    ],
    [
      '%52 ile %49 arası küçük bir fark. Herkesin onu seçmesini açıklamaz.',
      'Kazanma oranı dengeli. Ama oyuncular iki ırkı neredeyse hiç açmıyor.',
      'Oynayanlar zaten yarı yarıya kazanıyor. Sorun, kimsenin oynamak istememesi.',
    ],
    'Tek sayı oyunun tek yanını gösterir. Kazanma oranı gücü, seçilme oranı ilgiyi ölçer. Burada ikisi ayrı şey söylüyor.',
  );
  S(
    'beklenen',
    'Düşmanın 10 canı var ve sadece bir vuruş hakkın kaldı. A kılıcı hep 10 vuruyor. B kılıcı yarı ihtimalle 24, yarı ihtimalle 0 vuruyor. Hangisini seçersin?',
    ["A'yı", "B'yi, ortalaması daha yüksek", 'Fark etmez, ikisi de öldürebilir', "B'yi, en büyük vuruş onun"],
    [
      'Ortalaması 12, doğru. Ama sana tek vuruş lazım ve yarısında hiç vurmuyor.',
      'A kesin öldürüyor, B iki seferde bir.',
      "24'ün 14'ü boşa gider, düşmanın 10 canı var.",
    ],
    "Ortalama çok kez denediğinde işe yarar. Tek vuruşta önemli olan, 10'a ulaşma ihtimali: A'da %100, B'de %50.",
  );
  S(
    'canta',
    'Canı kalpten can çubuğuna çeviriyorsun. On dört düşmanın kodunda player.hearts -= 1 yazıyor. İlk ne yaparsın?',
    [
      'take_damage() yazar, on dört yeri ona çeviririm',
      'hearts adı kalsın, içine 100 koyarım',
      'On dört yerde hearts yerine health yazarım',
      'Eski düşmanlar kalbi, yeniler çubuğu kullansın',
    ],
    [
      "Kod çalışır ama her vuruş artık 100 canın 1'ini alır. Düşmanlar zararsız olur.",
      'Bugün çalışır. Can bir daha değişince yine on dört yeri gezersin.',
      'Oyuncunun iki ayrı canı olur, biri bitince öbürü dolu kalır.',
    ],
    'Düşmanlar canın nasıl tutulduğunu bilmesin, sadece vurduklarını söylesin. Sonra içini istediğin gibi değiştirirsin.',
  );
  S(
    'cantaistek',
    'Demirci 3 demir ve 50 altın istiyor. Kod önce demire bakıyor, yetiyorsa 3 demiri alıyor. Sonra altına bakıyor, yetmiyorsa false dönüyor. Hangi oyuncu sana şikâyet yazar?',
    [
      '3 demiri ve 40 altını olan',
      '2 demiri ve 80 altını olan',
      '3 demiri ve 50 altını olan',
      'Hiç demiri ve altını olmayan',
    ],
    [
      'Demir yetmiyor, kod ilk adımda duruyor. Hiçbir şeyi gitmez.',
      'İkisi de tam yetiyor, kılıcını alır.',
      'İlk adımda durur. Kaybedecek bir şeyi de yok.',
    ],
    'Demiri gitti, altını yetmedi, kılıç güçlenmedi. Önce ikisine birden bak, sonra ikisini birden al.',
  );
  S(
    'devral',
    'Kapı 10 ile 20 arasındaki seviyelere açık, 10 ve 20 de dahil. Kod şöyle: level > 10 and level <= 20. Hangi tek deneme hatayı yakalar?',
    ['10', '20', '9', '11'],
    [
      '20 açılmalı ve açılıyor. Hata o uçta yok.',
      '9 kapalı olmalı ve kapalı. Hata görünmez.',
      '11 açılmalı ve açılıyor.',
    ],
    '10 dahil olmalıydı ama > işareti onu dışarıda bırakıyor. Sınırın tam üstünü denemezsen fark etmezsin.',
  );
  S(
    'sessizhata',
    'Bir hatayı düzelttin, sonra ona bir test yazdın. Test ilk çalıştırmada geçti. Şimdi ne yaparsın?',
    [
      'Düzeltmeyi geçici olarak geri alır, testin kaldığını görürüm',
      'Testi birkaç kez daha çalıştırırım',
      'Kaydederim, test geçiyor',
      'Başka bir fonksiyona da test yazarım',
    ],
    [
      'Aynı kod aynı cevabı verir. Yeni bir şey öğrenmezsin.',
      'Belki test hatalı kodda da geçiyordu. Bunu daha görmedin.',
      'İyi fikir ama önce bu testin işe yaradığından emin ol.',
    ],
    'Hiç kalmamış bir test, hatayı yakalıyor mu bilemezsin. Düzeltmeyi geri al, test kalsın. Sonra düzeltmeyi yerine koy.',
  );
  S(
    'soz',
    'Oyununun sözü "gizlice gez, kimseye görünme". Dört iş var, her biri bir hafta. Üç haftan kaldı. Hangisini çıkarırsın?',
    [
      'Düşmanı uzaktan bayıltan susturuculu tabanca',
      'Düşmanın seni duyduğunu gösteren işaret',
      'Yakalanınca bir saniyede yeniden başlama',
      'İçine saklanılan dolaplar',
    ],
    [
      'O olmadan oyuncu neden yakalandığını anlamaz.',
      'Gizlilik oyununda çok yakalanırsın. Uzun bekleyiş denemeyi bıraktırır.',
      'Dolap tam sözün istediği şey: görünmeden durmak.',
    ],
    'Tabanca gizli oyunlara yakışır gibi durur. Ama bütün düşmanları bayıltan oyuncunun saklanması gerekmez.',
  );
  S(
    'bitir',
    'Oyunun her karede 12 ms sürüyor, sınır 16,7 ms. Dalga gelince aynı karede 5 düşman doğuyor, her biri 2 ms. O an oyun takılıyor. Hangisi takılmayı bitirir?',
    [
      'Düşmanları beş kareye yaymak',
      'Dalgayı 3 düşmana indirmek',
      'Arka planı 1 ms hafifletmek',
      'Ortalama kare süresini ölçmek',
    ],
    [
      '12 artı 6, 18 ms eder. Hâlâ sınırın üstünde.',
      '11 artı 10, 21 ms eder.',
      'Ortalama iyi çıkar, çünkü takılan sadece bir kare. Ölçmek de tek başına düzeltmez.',
    ],
    'Her kareye bir düşman düşünce kare 14 ms sürer. Beş kare saniyenin onda birinden kısa, oyuncu fark etmez.',
  );
  S(
    'olcu',
    'Karakter düz zeminde en çok 5 kare uzağa, en çok 3 kare yükseğe zıplıyor. Çukur 5 kare, karşı taraf da 2 kare yukarıda. Geçebilir mi?',
    [
      'Geçemez, 2 kare yukarıya inerken 4 kareye yakın gider',
      'Geçer, iki sayı da sınırın içinde',
      'Geçer ama tam kenardan zıplaması gerekir',
      'Geçemez, 2 kare onun için çok yüksek',
    ],
    [
      'İki sınır aynı anda tutmaz. 5 kare gittiğinde çoktan yere inmiş olur.',
      'Tam kenardan zıplasa bile 5. karede yüksekliği 0.',
      '3 kareye kadar çıkıyor. Tek başına 2 kare yükseklik sorun olmazdı.',
    ],
    '5 kareye başladığı yüksekliğe inerken varıyor. Karşı taraf yukarıdaysa yolun sonuna gelmeden ona çarpar. Ölçüyü alırken yükseklik farkını da dene.',
  );
  S(
    'yazisiz',
    'Yeni parça, üstüne basınca kırılan zemin. Üç odan var. A: kırılınca alt kata düşüyorsun, bir şey olmuyor. B: altında diken var. C: aşağı inmek için zemini bilerek kırman gerekiyor. Hangi sırayla?',
    ['A, B, C', 'B, A, C', 'C, A, B', 'A, C, B'],
    [
      'Oyuncu kırıldığını bilmeden dikene düşer. İlk karşılaşma ceza olur.',
      'Kırıldığını hiç görmemiş birinden onu kullanmasını istiyorsun.',
      'Kuralı tersine çevirdikten sonra düz halini sormak geri adım olur.',
    ],
    "A'da güvenle öğrenir, B'de sınanır, C'de aynı kural ters yönden işine yarar.",
  );
  S(
    'kestirme',
    'Ana yol 30 saniye. Kestirme 20 saniye ama düşen 20 saniye kaybediyor. İyi oyuncu on denemenin birinde, acemi on denemenin altısında düşüyor. Kestirme kimin işine yarar?',
    [
      'Sadece iyi oyuncunun',
      'İkisinin de, 10 saniye kısa',
      'Hiçbirinin, düşmenin bedeli ağır',
      'Sadece aceminin, daha çok zaman kazanır',
    ],
    [
      'Aceminin düşüşlerini de say: altı düşüş on turda 120 saniye.',
      'İyi oyuncu için on turda bir düşüş var, o da 20 saniye.',
      'Acemi daha çok düşüyor, yani daha çok zaman kaybediyor.',
    ],
    'İyi oyuncu ortalama 22 saniyede geçiyor, acemi 32 saniyede. Güzel bir kestirme böyle olur: ustalaştıkça açılır.',
  );
  S(
    'nefes',
    'Korku oyununda altı odanın gerilimi 10 üzerinden şöyle: 8, 8, 9, 9, 8, 9. Testçiler "bir süre sonra korkmadım" diyor. Tek odayı değiştirebilirsin. Hangisi?',
    ["Üçüncü odayı 2'ye indiririm", 'Son odayı 10 yaparım', 'Birinci odayı 10 yaparım', "Dördüncü odayı 8'e indiririm"],
    [
      'Oyuncu beş oda boyunca alıştı. 9 ile 10 arasındaki farkı duymaz.',
      'Baştan daha yükseğe alışır, sonrası daha da sönük kalır.',
      'Çizgi hâlâ dümdüz. Alıştıran şey de bu düzlük.',
    ],
    "Sakin bir oda, sonraki 9'u yeniden 9 gibi hissettirir. Gerilimi sayının kendisinden çok değişmesi verir.",
  );
  S(
    'ziplasec',
    "20 kişi bölümünü oynadı. 12'si ilk denemede geçti, 5'i iki üç denemede. 3'ü 15 kez ölüp bıraktı. Ortalama 3,5 deneme. Ne yaparsın?",
    [
      'Bırakan üç kişinin nerede öldüğüne bakarım',
      'Dokunmam, 3,5 deneme tam kararında',
      'Zorlaştırırım, çoğu ilk denemede geçti',
      'Bütün bölümü kolaylaştırırım, bırakan var',
    ],
    [
      '3,5 kez deneyen kimse yok. Ortalama iki ayrı grubu tek sayıya sıkıştırdı.',
      'O üç kişi daha da erken bırakır.',
      '17 kişi rahat geçti. Belki tek bir yer üç kişiyi takıyor.',
    ],
    'Ortalama kimin zorlandığını saklar. Üçü de aynı yerde ölmüşse sadece orayı düzeltirsin, kalan 17 kişi bir şey kaybetmez.',
  );
  S(
    'izle',
    'Beş arkadaşın oynadı, üçü anahtarı görmeden geçti. Oyundan sonra hepsi "güzeldi, zorlanmadım" dedi. Anahtarın yerini değiştirdin. Şimdi kime denetirsin?',
    [
      'Oyunu hiç görmemiş beş kişiye',
      'Aynı beş kişiye, farkı söylerler',
      'Anahtarı görmeyen üç kişiye',
      'Kimseye, zaten zorlanmamışlar',
    ],
    [
      'Artık bir anahtar olduğunu biliyorlar. Ararlar ve bulurlar.',
      'En çok onlar arar bu sefer. İlk kez oynayanın gözüyle bakamazlar.',
      'Söyledikleri kibarlık olabilir. Üç kişinin anahtarı kaçırdığını gördün.',
    ],
    'Oyuncunun yaptığı, söylediğinden daha çok şey anlatır. Ve bir odayı ilk kez görmek sadece bir kez olur.',
  );
  S(
    'egri',
    "Bölüm başına ortalama ölüm: 1, 2, 9, 3, 4, 5. Oyuncuların %40'ı 3. bölümde bırakıyor. O bölüm çift zıplamayı öğretiyor, sonrakiler de onu kullanıyor. Ne yaparsın?",
    [
      'Çift zıplamayı önce kolay bir odada öğretirim',
      '3. bölümü en sona alırım',
      '4, 5 ve 6. bölümleri zorlaştırırım',
      '3. bölümün ödülünü iki katına çıkarırım',
    ],
    [
      '4. bölüme gelen oyuncu çift zıplamayı bilmiyor olur ve orada takılır.',
      'Bırakanlar o bölümleri hiç görmüyor.',
      'Ödülü bölümü bitiren alır. Bırakan kişi onu görmez.',
    ],
    'Sıra değişmiyor, çünkü sonrası bu harekete dayanıyor. O zaman bölümü yumuşatırsın: önce rahat bir yerde öğret, zor kısmı arkasına koy.',
  );
  S(
    'uyari',
    'Boss vurmadan önce gözü 0,3 saniye parlıyor. Oyuncunun bunu fark etmesi 0,25, kaçması 0,2 saniye sürüyor. Testçiler "görüyorum ama yetişemiyorum" diyor. Ne yaparsın?',
    [
      'Uyarıyı 0,5 saniye yaparım',
      'Gözü daha parlak yaparım',
      'Vuruşun hasarını yarıya indiririm',
      "Vuruştan sonra boss'u 2 saniye bekletirim",
    ],
    [
      'Zaten görüyorlar. Süre yetmiyor.',
      'Daha az acır ama yine kaçamazlar.',
      'Karşılık vermeye yarar. İlk vuruştan kaçmaya yetişmez.',
    ],
    'Fark etmek ve kaçmak 0,45 saniye tutuyor. 0,3 saniyelik uyarı kimseye yetmez, 0,5 saniye az da olsa pay bırakır.',
  );
  S(
    'aynidusman',
    'Düşmanın önünde kalkan var, sadece arkasından vurulabiliyor. Yavaş dönüyor. Koduna dokunmadan onu en çok hangi yer zorlaştırır?',
    [
      'Sırtını duvara verdiği dar bir çıkmaz',
      'Geniş ve boş bir salon',
      'İki katlı bir oda',
      'Tavanı yüksek, uzun bir koridor',
    ],
    [
      'Etrafında dönersin. Yavaş döndüğü için arkasına geçmek kolay.',
      'Üst kattan arkasına atlarsın.',
      'Tavan yüksek, üstünden atlayıp arkasına geçersin.',
    ],
    'Onu yenmenin tek yolu arkasına geçmek. Arkasında yer yoksa düşman aynı kalsa da oyuncunun önce onu oradan çıkarması gerekir.',
  );
  S(
    'tekrar',
    'Boss dövüşü 40 saniye, kapısına yürümek 60 saniye. Oyuncular ortalama 8 denemede geçiyor. Hangisi boşa giden süreyi en çok azaltır ve dövüşü aynı bırakır?',
    ['Boss kapısına checkpoint', 'Yolu yarıya indirmek', "Boss'un canını yarıya indirmek", 'Yolun üstüne para koymak'],
    [
      '8 denemede 480 saniyelik yürüyüş 240 olur. Hâlâ dört dakika.',
      'Dövüş değişir. 60 saniyelik yürüyüş ise yerinde durur.',
      'İlk seferde hoş. Sekizinci yürüyüşte paralar çoktan bitmiştir.',
    ],
    "8 denemenin 800 saniyesinin 480'i yürüyüş. Checkpoint onu tek bir 60 saniyeye indirir, dövüşe de dokunmaz.",
  );
  S(
    'agirlik',
    'Dev robot saniyede 300 piksel hızla gidiyor, ivmesi 3000. Testçiler "oyuncak gibi" diyor. En yüksek hızı kalsın istiyorsun. Neyi değiştirirsin?',
    ['İvmeyi 500 yaparım', 'İvmeyi 6000 yaparım', 'Yerçekimini yarıya indiririm', 'Zıplamasını iki kat yükseltirim'],
    [
      'Tam hıza 0,05 saniyede çıkar. Daha da hafif durur.',
      'Havada süzülür, balona benzer.',
      'Kolayca yükselen bir şey ağır görünmez.',
    ],
    'Şimdi tam hıza 0,1 saniyede çıkıyor. İvme 500 olunca 0,6 saniye sürer. Büyük bir şeyin zor kalktığını oyuncu bu sürede hisseder.',
  );
  S(
    'okunur',
    'Zeminin parlaklığı 0,20, paranın 0,90, süs çiçeklerinin 0,85. Oyuncular süslere koşuyor, paraları kaçırıyor. Tek bir şeyi değiştir.',
    ['Süsleri 0,30 yaparım', 'Parayı 1,00 yaparım', 'Zemini 0,05 yaparım', 'Para alınca çıkan sesi yükseltirim'],
    [
      'Süsle arası 0,15 olur. Uzaktan yine ayırt edilmez.',
      'İkisi de zeminden daha çok ayrılır. Birbirlerinden ayrılmazlar.',
      'Ses para alınınca çalar. Oyuncu parayı daha bulamadı.',
    ],
    'Göz en çok parlayan şeye gider. Süsler geri çekilince ekranda parlayan tek şey para kalır.',
  );
  S(
    'sesler',
    'Oyunun aynı anda en çok dört ses çalabiliyor. Müzik, uzaktaki bir patlama, yanındaki bir patlama ve "canın az" uyarısı çalıyor. Arkandan bir düşman yaklaşıyor. Onun adımı için hangisini kesersin?',
    ['Uzaktaki patlamayı', 'Müziği', '"Canın az" uyarısını', 'Hiçbirini, adım beklesin'],
    [
      'Müzik birden kesilince herkes fark eder. Uzak patlamanın yokluğunu kimse duymaz.',
      'Oyuncu o sese göre kaçıp kaçmayacağına karar veriyor.',
      'Oyuncunun hemen dönmesi gerekiyor. En acil ses o.',
    ],
    'Her sese şunu sor: Oyuncu bunu duymazsa ne kaybeder? Uzaktaki patlama ona bir şey yaptırmıyor.',
  );

  for (const id in root.KAVRAM) if (!root.KAVRAM[id].soru) throw new Error('kavram: ' + id + ' sorusu yok');
})(typeof window !== 'undefined' ? window : globalThis);
