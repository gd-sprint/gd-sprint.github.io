/* bug_intros.js — hata avı sorularının girişi: oyunda ne olmalı, şimdi ne oluyor. Hatalı satırı söylemez.
   Dersin soruları quiz.js ve extra_quiz dosyalarındaki sırayla yazılır. İngilizcesi src/i18n/en içinde dersin "hg" listesinde.
   tests/questions/test_bug_intros.js eksik, uzun ya da çevrilmemiş giriş bırakmaz. */
(function (root) {
  'use strict';
  const GIRIS = {
    uyandir: [
      'Karakter saniyede 300 piksel hızla yürümeli. Şu an yerinden kıpırdamıyor.',
      'Karakter yürürken 100, koşarken 250 hızla gitmeli. Şu an koşunca da aynı hızda gidiyor.',
    ],
    paralar: [
      "Her para 10 puan. İki para topladın ama puanın 10'da kaldı.",
      'Dikene basınca bir canın gitmeli. Bu oyunda ise dikene bastıkça canın artıyor.',
    ],
    yerde: [
      'Bir anahtarın var, kapı açılmalı. Kapının önünde duruyorsun ama hiçbir şey olmuyor.',
      'Can sıfıra inince oyun bitmeli. Canın bitti ama oyun sürüyor.',
    ],
    firlat: [
      'Düşmanın vuruşu 4 gücünde, canın 4 azalmalı. Vuruştan sonra yalnızca 1 azaldı.',
      'Geri sayım bitince bomba patlamalı. Patlama yerine ekranda bir kelime çıkıyor.',
    ],
    kare: [
      'Balon her karede 5 piksel yükselmeli. Bu balon ise yere doğru iniyor.',
      'Kutu saniyede 180 piksel gitmeli, oyun da saniyede 60 kare çiziyor. Kutu daha iki karede 360 piksel gitti.',
    ],
    merhaba: [
      'Oyun açılınca önce "Hazır", sonra "Başla" yazmalı. İkinci yazıya gelince oyun hata verip duruyor.',
      'Oyun açılınca ekrana "Oyun hazır" yazmalı. Oyun açılıyor ama ekran boş.',
      'Kritik vuruş 8 hasarı üçe katlıyor. Ekranda sonuç yerine işlemin kendisi yazıyor.',
    ],
    kutu: [
      "Canın 40'tı, 25 can veren bir iksir içtin. Canın hâlâ 40 görünüyor.",
      'Koşu hızı, yürüme hızının iki katı olmalı. Karakter koşarken de yürüme hızında gidiyor.',
    ],
    ziplasec: ['Üç deneme hakkın var. Bir kere düştün ama sayaç hâlâ 0 gösteriyor.'],
    degisken: [
      '50 canın varken 20 can aldın, 70 olmalıydı. Canın hiç değişmemiş.',
      '100 canın var, 30 hasar aldın. Geriye 70 kalmalı, oyun ise eksi 70 diyor.',
      '10 altınla başladın, önce 5, sonra 20 altın buldun. Toplam 35 olmalı ama bir kısmı kayboldu.',
    ],
    girdi: [
      'Tuşa her basışta bir bomba atılmalı. Tuşu biraz basılı tuttun, üç bombanın hepsi gitti.',
      'Tuşu basılı tutunca yay gerilmeli, bırakınca tek ok çıkmalı. Şu an tuş basılıyken üç ok çıkıyor.',
    ],
    kosul: [
      'Kapı kilitli değilse açılmalı. Kilitliyse sadece anahtarı olana açılmalı. Şu an kimseye açılmıyor.',
      'Kılıç 50 altın, senin de tam 50 altının var. Satıcı kılıcı vermiyor.',
      'Yalnızca sol ve sağ tuşları yatay sayılmalı. Oyun yukarı tuşunu da yatay sayıyor.',
    ],
    dongu: [
      'Dört güçlendirme hasarını 1, 2, 3 ve 4 katına çıkarıyor. Hepsi çarpılınca 24 kat etmeli, 0 çıkıyor.',
      'Üç vuruş yaptın: 5, 8 ve 2. Toplam hasar 15 olmalı, oyun 5 yazıyor.',
      'Beş bölümün her birinde 3 yıldız var, toplam 15 etmeli. Oyun 12 sayıyor.',
    ],
    while: [
      'Düşmanın 10 canı var, her tur 3 can kaybediyor. Dördüncü turda yenilmeli ama savaş hiç bitmiyor.',
      'Beş basamaktan üçüncüsü tuzak. Karakter tuzağın üstünden atlayıp devam etmeli, ama orada duruyor.',
      '60 manan var, büyü 20 mana harcıyor. Üç büyü yapabilmelisin, oyun ikide durduruyor.',
    ],
    intfloat: [
      'Dört canından biri kaldı. Can çubuğunun dörtte biri dolu görünmeli, ama çubuk bomboş.',
      'Kritik vuruş hasarı 1,5 katına çıkarmalı. 20 hasar 30 olacaktı, hâlâ 20.',
      'Oyunda 135 saniye geçti. Saat 2 dakika 15 saniye göstermeli, 15 dakika diyor.',
    ],
    metin: [
      'Ekranın köşesinde puan yazmalı: "Puan: 40". Oyun bu yazıyı hazırlarken hata veriyor.',
      'Ekranda kalan mermi ve şarjörün tamamı yazmalı: 6/30. Yazı hiç çıkmıyor.',
      'Karakterin hızı 4,5. Ekranda virgülden sonrası görünmüyor.',
    ],
    match: [
      'Dükkânda iksir 25 altın. Satıcı iksirin fiyatına 0 diyor.',
      "Menüde 1 tuşu oyunu başlatır, 2 tuşu çıkar. 2'ye bastın ama menü tuşu tanımadı.",
      'Yukarı tuşuna basınca karakter yukarı gitmeli. Bu karakter aşağı iniyor.',
    ],
    yuru: [
      'Karakter yavaş yavaş hızlanmalı, 0,1 saniyede ancak 60 hıza ulaşmalı. Bu karakter bir anda en yüksek hıza çıkıyor.',
      'Tuşu bırakınca karakter yavaşlayıp durmalı. Şu an durmak yerine geri kayıyor.',
      'Karakter saniyede 200 piksel gidiyor. Yarım saniyede 100 piksel ilerlemeliydi, ancak 50 ilerledi.',
    ],
    zipla: [
      'Platformdan ayrıldıktan sonra 0,1 saniye daha zıplayabilmelisin. O süre doldu ama oyun hâlâ zıplatıyor.',
      'Zıplamak için hem tuşa yeni basmış, hem yerden yeni ayrılmış olmalısın. Şu an tuşa basmadan da zıplıyorsun.',
      'Tuşu erken bırakınca yükseliş yarı yarıya yavaşlamalı, düşüş aynı kalmalı. Şu an tam tersi oluyor.',
    ],
    vektor: [
      'Hedef düşmanın sağında, düşman sağa yürümeli. Bu düşman hedeften uzaklaşıyor.',
      'Karakter her yöne 100 hızla gitmeli. Çapraz giderken daha hızlı gidiyor.',
      'Düşman senden 40 piksel uzakta. Oyun 50 piksel diyor.',
    ],
    dash: [
      "Dash'ten sonra 0,4 saniye beklemen gerekiyor. O süre daha dolmadı ama karakter yine atılıyor.",
      'Karakter dururken dash atınca baktığı yöne atılmalı. Sola bakıyor ama yerinden oynamıyor.',
      'Havada dash hakkı yere basınca yenilenmeli. Şu an havadayken yenileniyor.',
    ],
    duvar: [
      'Duvar solunda. Duvardan zıplayınca karakter sağa gitmeli, bu karakter duvara doğru gidiyor.',
      'Yerdeyken normal, havada duvara değerken duvardan zıplamalısın. Yerde duvarın dibindeyken de duvardan zıplıyorsun.',
      'Duvardan zıplayınca yön tuşu 0,2 saniye işe yaramamalı. Şu an karakter hemen duvara dönüyor.',
    ],
    sinyal: [
      "Her para 10 puan, ekranda toplam puan yazmalı. İkinci parayı da aldın ama yazı 10'da kaldı.",
      'Düşman ölünce bir kez 100 puan almalısın. Ölen düşmana bir daha vurunca yine puan geliyor.',
    ],
    toplama: [
      'İlk parayı aldın, ekranda 10 yazmalı. Yazı bir adım geriden geliyor ve 0 gösteriyor.',
      'Her para kombo süresini baştan 1,5 saniye yapmalı. Peş peşe para alınca süre uzayıp gidiyor.',
      'Bir para yalnızca bir kez toplanabilmeli. Aynı paraya iki kez değince iki kez puan geliyor.',
    ],
    hasar: [
      '5 canın vardı, 2 hasar aldın. 3 canla devam etmeliydin, tek vuruşta öldün.',
      'Kritik vuruşta önce zırh düşülmeli, kalan hasar ikiye katlanmalı. 12 olması gereken hasar 2 çıkıyor.',
      "Zırh hasarın yüzde 25'ini kesmeli. Zırhı giydin ama hasar hiç azalmadı.",
    ],
    sampiyon: ['Meşalen bolsa kazmaya devam etmelisin, 3 ya da daha az kaldıysa dönmelisin. Kod tam tersini söylüyor.'],
    kararkur: [
      'Bir kat en fazla 3 meşale yakıyor. Güvende sayılman için elinde bundan fazlası olmalı. Kod 3 meşaleyi de güvenli sayıyor.',
    ],
    sandikbedel: ['5 manan var, ateş büyüsü 3 mana harcıyor. Bir kez yapabilmelisin, oyun ikinciye de izin veriyor.'],
    beklenen: [
      'Sandıktan yüzde 25 ihtimalle 40 altın çıkıyor, yoksa 20 altın kaybediyorsun. Bu sandık uzun vadede zarar ettiriyor, kod kârlı diyor.',
    ],
    birdalis: ['Geliştirme 40 altın, senin de 40 altının var. Almayı denedin ama seviyen değişmedi.'],
    sikiciarena: ['Hasar alınca kombon sıfırlanmalı, puanın kalmalı. Şu an puanın siliniyor, kombon sürüyor.'],
    olcu: ['Karakter en fazla 5 karelik boşluğu geçebiliyor. Kod 4 kareye "geçemez", 7 kareye "geçer" diyor.'],
    yazisiz: ['Haritada `^` diken, `X` çıkış. Odada iki diken var ama oyun bir tane sayıyor.'],
    kestirme: ['Son canındaki oyuncu güvenli yolu, canı bol olan riskli yolu seçmeli. Kod ikisini ters söylüyor.'],
    nefes: ['Odada 0 rahat, 1 tehlikeli kare demek. En uzun rahat bölüm 3 kare olmalı, oyun 4 diyor.'],
    izle: ['Süre sınırı 10 saniye. Üç oyuncudan ikisi bu süreden önce bitirdi, kod ise bir kişi sayıyor.'],
    egri: ['24 oyuncu bu odada toplam 36 kez öldü. Kişi başı 1,5 ölüm düşüyor, tabloda 1 yazıyor.'],
    dizi: [
      'Üç düşmanın canı 7, 3 ve 9. En zayıfının canı 3 çıkmalı, kod 0 diyor.',
      '3, 6 ve 9. bölümlerde kayıt aldın. Oyun sonuncudan devam etmeli ama son kayıt açılmıyor.',
      'Çantanın kaydını aldın, sonra çantaya bomba koydun. Kayıtta yalnızca ip olmalıydı, bomba oraya da girmiş.',
    ],
    sozluk: [
      'Çantanda 3 ok var, iksir hiç yok. Toplam 3 çıkmalı, oyun iksiri ararken hata veriyor.',
      'Çantanda 4 iksir ve 6 ok var. Toplam 10 eşya olmalı, sayım daha başında hata veriyor.',
      "Ses ayarını 80'den 30'a indirdin. Oyun hâlâ 80 sesle çalıyor.",
    ],
    filtre: [
      'Canı biten düşman listeden çıkmalı. Ortadaki öldü ama listede duruyor.',
      'Güçlendirme bütün hasarları ikiye katlamalı. 5 ve 10 yerine 10 ve 20 olacaktı, ortada hiç sayı kalmadı.',
      'Dayanıklılığı biten kılıçlar atılmalı, sağlamlar kalmalı. Elinde yalnızca kırık kılıç kaldı.',
      'Liste küçükten büyüğe dizilmeli. Sıralamadan sonra da karışık duruyor.',
      'Güçlendirme 4 ve 5 hasarı ikiye katlamalı. Şu an hata çıkıyor, ikisi de değişmiyor.',
      'Dükkândaki bütün fiyatlar üç katına çıkmalı. Zamdan sonra fiyatlar yok oldu.',
    ],
    sayma: [
      'İki slime yendin. Oyun üç tane saymış.',
      'İki ork yendin. Oyun bir tane saymış.',
      '4 slime ve 2 ork yendin, toplam 6 etmeli. Sonuç yerine hata çıkıyor.',
    ],
    ates: [
      'Mermi saniyede 500 piksel gitmeli. Bir saniye geçti ama yarı yolda kaldı.',
      'Süresi biten mermiler silinmeli. Üç mermiden ikisinin süresi doldu ama silme işi hata verip yarıda kalıyor.',
      'İki mermin var, sadece birini ilerlettin. İkisi birden ilerledi.',
    ],
    sinif: [
      '50 canlı bir düşman yaptın. Sahneye 10 canla çıktı.',
      'Yeni bir sandıkta 25 altın olmalı. Oyun sandıkta altın bulamıyor ve hata veriyor.',
      'İki düşmandan birini yendin. Öbürünün de canı bitti.',
    ],
    durum: [
      'Karakter koşmaya geçince giriş bir kez sayılmalı, zaten koşuyorsa yeniden sayılmamalı. Şu an hiç sayılmıyor.',
      'Ölen düşman ölü kalmalı. Bu düşman öldükten sonra sersemleyip ayakta kaldı.',
      'Karakter koşuyor, hızı 300 olmalı. Kod, karakterin durumuna bakarken hata veriyor.',
    ],
    animasyon: [
      'Karakter yükselirken zıplama, inerken düşme animasyonu oynamalı. İkisi yer değiştirmiş.',
      'Canı biten karakter havada bile olsa ölüm animasyonu oynamalı. Bu karakter zıplama animasyonunda kalıyor.',
    ],
    dusman: [
      'Düşman seni kovalamalı. Sen sağındasın, o sola gidiyor.',
      'Düşman seni ancak hem yatayda hem dikeyde yakınsan görmeli. Çok aşağıdasın ama yine görüyor.',
      'Düşman seni 160 pikselden yakındaysan fark etmeli. 800 piksel solundasın ama seni fark etti.',
    ],
    uyari: ['Düşman yarım saniye uyarı verip sonra vurmalı. Süre doldu ama uyarı bir türlü bitmiyor.'],
    aynidusman: ["Bu düşmanı 24 bottan 12'si geçti, yani yarısı. Tabloda yüzde 200 yazıyor."],
    yumusat: [
      'Şelale dibindeyken en yüksek, 200 piksel uzaktayken sessiz olmalı. Bu şelalenin sesi uzaklaştıkça yükseliyor.',
      'Panel 2 saniyede 300 piksel kaymalı. Bir saniye sonra yarı yolda olacaktı, ekranın dışına çıkmış.',
      'Kamera her adımda hedefe kalan yolun dörtte birini gitmeli. İlk adımda yolun dörtte üçünü gidiyor.',
    ],
    kamera: [
      'Kamera bölümün sağ kenarında durmalı, dışarısı görünmemeli. Ekranın yarısı 320 piksel. Şu an kenarın ötesi görünüyor.',
      'Kamera gittiğin yönün biraz ilerisini göstermeli. Sağa koşuyorsun, kamera geride kalıyor.',
      'Ekran sarsıntısı en fazla 1 olmalı. Ekran zaten sallanırken yeni bir patlama olunca bu sınırı aşıyor.',
    ],
    tekrar: [
      "Ölünce, ulaştığın son kayıt noktasından başlamalısın. 900'e kadar geldin, oyun seni daha görmediğin 1200'e koyuyor.",
    ],
    ziphis: [
      "Zıplayınca karakter yukarı çıkmalı. Godot'da yukarı eksi yöndür. Bu karakter yere doğru fırlıyor.",
      '100 piksel yükselip yarım saniyede tepeye varmak için yerçekimi 800 olmalı. Kod 200 buluyor.',
      'Oyun saniyede 60 kare çiziyor. 21 kare 0,35 saniye etmeli, kod 0 diyor.',
      'Karakter düşerken yerçekimi iki kat olmalı, yükselirken aynı kalmalı. Şu an yükselirken ağırlaşıyor.',
      "Düşme hızı 900'ü geçmemeli. Yavaş düşen karakter 900'e çıkıyor, hızlı düşen hiç yavaşlamıyor.",
      "Yukarı ya da aşağı hızı 50'den azsa karakter tepede sayılmalı. Kod, 300 hızla yükselen karakteri de tepede sanıyor.",
    ],
    esneme: [
      'Yere inince ezilen karakter yavaş yavaş eski biçimine dönmeli. Bu karakter ezik kalıyor.',
      'Karakter enine genişleyince boyu kısalmalı, kapladığı alan aynı kalmalı. Bu karakter ezilince büyüyor.',
      'Karakter havadan bir kez yere indi. İniş efekti bir kez çıkmalı, üç kez çıkıyor.',
    ],
    vurus: [
      'Her vuruşta oyun 0,06 saniye donmalı. Beş hızlı vuruşta süreler birikiyor ve oyun takılmış gibi duruyor.',
      'Vuruş anında oyun kısa bir süre donmalı, sonra karakter yürümeli. Bu karakter hiç donmuyor.',
      'Tuşa biraz erken basarsan oyun bunu 0,12 saniye hatırlamalı. Şu an bastığın anda unutuyor.',
    ],
    travma: [
      "Peş peşe patlamalarda sarsıntı en fazla 1 olmalı. Beş patlamadan sonra 2,5'e çıkıyor.",
      'Küçük darbeler ekranı çok az sarsmalı, bu yüzden güç travmanın karesi olmalı. Yarım travma ekranı en yüksek güçle sallıyor.',
      "Sarsıntı zamanla azalıp 0'da durmalı. Şu an bir anda bitiyor, bazen de eksiye düşüyor.",
    ],
    butce: [
      "Aynı karedeki efektler 1'lik bir bütçeyi paylaşmalı. İlki 0,75 aldı, ikincisine 0,25 kalmalıydı.",
      "Çarpma hızlandıkça sarsıntı artmalı ama 0,5'i geçmemeli. Yavaş çarpmada fazla, hızlı çarpmada sınırsız çıkıyor.",
      "0,2'yi geçen efekt orta, 0,6'yı geçen büyük sayılmalı. 0,9 gücündeki patlama orta çıkıyor.",
    ],
    okunur: ['Kontrast en az 4,5 olunca slime zeminden ayrılıyor. Kontrast 7 ama kod "görünmez" diyor.'],
    sesler: ["Boss'un sesi çalarken öbür sesler kısılmalı. Boss ortada yok ama para sesi kısık çıkıyor."],
    agirlik: [
      '100 piksele yarım saniyede çıkan bir zıplama için yerçekimi 800 olmalı. Kod 400 veriyor, karakter tepeye geç varıyor.',
    ],
    soz: ['Oyunu bitirmek için 10 günün var. İşler 8 gün tutuyor, 5 günlük bir iş daha sığmaz. Kod sığar diyor.'],
    halka: [
      'Daha uzun ip alınca daha derine inebilmelisin. İpi aldın ama yine 5 metreye indin.',
      "Yeni kılıç hasarını 10'dan 20'ye çıkardı, düşman daha az vuruşta ölmeli. Ama yine 3 vuruş gerekiyor.",
    ],
    erken: [
      '12 yaş ve altına yüzde 50 indirim var. Tam 12 yaşındaki oyuncu indirimi alamıyor.',
      'Manan yetmezse büyü yapılmamalı ve manan aynı kalmalı. Oyun "yetmiyor" diyor ama manayı yine alıyor.',
      "Canı 50'nin altındaki karakter yaralı, canı biten karakter ölü sayılmalı. Canı 0 olan karaktere de yaralı diyor.",
    ],
    tipler: [
      'Her değer 1 artmalı. Oyun, sonucu `int` listesine koyarken hata veriyor.',
      "Dört karenin her biri 0,25 saniye, toplam 1 saniye etmeli. Sayaç hep 0'da kalıyor.",
      'Kayıttan okunan 12 sayısına 1 eklenmeli. Oyun daha sayıyı okurken hata veriyor.',
    ],
    referans: [
      'Şablondan yeni bir harita çıkardın ve bir karesini değiştirdin. Şablon da değişti.',
      'Karakter yürüdükçe arkasında iz kalmalı, her adımın yeri ayrı olmalı. İzdeki bütün noktalar aynı yerde.',
      'Oyuncu 10 piksel sağa gitmeli. Kod çalışıyor ama oyuncu yerinde duruyor.',
    ],
    ozellik: [
      'Altın 50 olunca ekrana 50 yazılmalı. Ekranda eski altın görünüyor.',
      "Hız en fazla 300 olabilir. 450 verince 300'de durmalıydı, 0'da kaldı.",
      'Ekrandaki seviye yazısı ancak seviye değişince yenilenmeli. Seviye 1 iken yeniden 1 yapılınca da haber gidiyor.',
    ],
    kalitim: [
      'Ork şefi, sıradan bir orktan 5 fazla güçlü olmalı. Bu şef orkun yarısı kadar güçlü.',
      'Baltanın gücü 12 olmalı. Oyundaki balta 1 güçle vuruyor.',
      'Tuzak sandık açılınca bomba çıkmalı. Bu sandıktan altın çıkıyor.',
    ],
    bilesen: [
      'Canı biten karakter bir kez ölmeli. Vurmaya devam ettikçe yine ölüyor.',
      'Fıçının canı bitince fıçı patlamalı. Fıçıyı kırdın ama hiçbir şey olmadı.',
      'İki orktan birine 3 hasar verdin. Dokunmadığın orkun da canı azaldı.',
    ],
    kaynak: [
      'Elindeki silahla bir kez ateş ettin. Silahın tarifindeki mermi sayısı da azaldı, sonraki silahlar eksik çıkacak.',
      '40 canlı orka 15 vurdun, canı 25/40 olmalı. Canı duruyor, en yüksek canı düşmüş.',
      "Boss'un veri dosyasında 500 can yazıyor. Sahneye 10 canla çıkıyor.",
    ],
    agac: [
      'Yazı, kutunun içinde duruyor. Kod yazıyı arıyor ama bulamıyor.',
      "Karakter 100'de duruyor, silahının ucu 20 piksel önünde. Mermi 120'den çıkmalı, 20'den çıkıyor.",
      'Oyun açılınca can yazısı ekranda olmalı. Oyun açılırken hata veriyor ve yazı gelmiyor.',
    ],
    govde: [
      'Altını yalnızca oyuncu toplayabilmeli. Yuvarlanan fıçı da altını topluyor.',
      'Fıçıyı 50, sonra 30 güçle ittin, hızı 80 olmalı. Fıçı yalnızca son itişi hatırlıyor.',
    ],
    yasam: [
      'Canı biten düşman silinmeli, artık bir şey yazmamalı. Bu düşman silinirken kalan canını yazıyor.',
      'Hedefteki ork silindi, oyun "hedef yok" demeli. Oyun silinen orka bakarken hata veriyor.',
      'Karakter saniyede 120 piksel gitmeli. Bir saniyede 1200 piksel gitti.',
    ],
    grup: [
      'Düşman ölünce 10 puan yazılmalı. Düşman daha ölmeden hata çıkıyor.',
      'Sahnede iki ork var. Oyun birini görmüyor.',
      'Üç düşman hâlâ ayakta. Oyun hiç düşman kalmadığını söylüyor.',
    ],
    katman: [
      'Düşmanın mermisi sana, senin mermin düşmana değmeli. Düşman mermisi içinden geçip gidiyor.',
      'Hayalet duvardan geçebilmeli ama duvar herkes için duvar kalmalı. Bu kod duvarı herkes için kaldırıyor, hayalet de hâlâ duvarlara bakıyor.',
    ],
    bekle: [
      'Oyun, yükleme bitince başlamalı. Bu oyun yüklemeyi beklemeden başlıyor.',
      'Platform 50 piksel kayıp durunca yeri yazılmalı. Daha yola çıkmadan yazılıyor.',
      'Harita hazır olunca oyun başlamalı. Oyun harita hazır olmadan başlıyor.',
    ],
    sahneuret: [
      'Kalıptan üç kopya çıkıp sahneye eklenmeli. İlki ekleniyor, ikincisinde hata çıkıyor.',
      'Üç slime 40 piksel arayla dizilmeli. Üçü üst üste duruyor.',
      "Bütün mermiler `Bullets` node'unun altında durmalı. Dört mermi çıktı ama orada hiç mermi yok.",
    ],
    otoyol: [
      'Bölüm değişince liste tamamen boşalmalı. Bir eleman geride kalıyor.',
      '30 altınla 50 altınlık eşyayı alamamalısın. Oyun satışı yaptı, altının eksiye düştü.',
      'Görev için iki slime yenmen gerekiyor. Tek vuruşta üç tane yendin ama görev tamamlanmadı.',
    ],
    arayuz: [
      'Düğmeye basınca 2 numaralı eşya seçilmeli. Şu an basınca eşya seçilmiyor, hata çıkıyor.',
      'Puan ekrandaki yazıya geçmeli. Yazı değişmiyor, hata çıkıyor.',
      "Can yüzde 25'e inince çubuk kırmızı olmalı. 100 canın 60'ı dururken de kırmızı.",
    ],
    akis: [
      'Puan yalnızca oyun sürerken artmalı. Kaybetme ekranında da puan kazanıyorsun.',
      'Yeniden başlayınca puan sıfırlanmalı, rekor kalmalı. Rekorun silindi, puanın duruyor.',
    ],
    herkes: [
      "Dash tuşunu L yaptın, zıplama J'de kalmalı. Değişen zıplama tuşu oldu.",
      'Ses kapalı, altyazı açık. Arkandaki ayak sesi ekranda yazı olarak çıkmalı ama hiçbir uyarı gelmiyor.',
    ],
    kolonidoy: ['3 yemek, 5 kişi var. Aç kalan sayısı 2 olmalı, tabloda eksi 2 yazıyor.'],
    kolonidongu: ['Dört kişiden ikisi açsa koloni yarı güçle çalışmalı. Açlık şu an işi hiç yavaşlatmıyor.'],
    kolonikartopu: ['Her yeni ev bir öncekinden 1 odun pahalı. 30 odunla 5 eve çıkınca odun bitmeli, 6 odun artıyor.'],
    koloniotuz: [
      "Fırtına gelirken kişi başı 2'den az yemek varsa tarlaya, yoksa oduna gidilmeli. Koloni tersini yapıyor.",
    ],
    kabarcik: [
      'İki sayı yer değiştirmeli: 5 ve 8, 8 ve 5 olmalı. 5 kayboldu, iki yerde de 8 var.',
      'Kod listeyi baştan sona bir kez gezip yan yana duranları sıraya koymalı. Listenin sonuna gelince hata veriyor.',
      'Liste sıralanana kadar turlar sürmeli. İlk turdan sonra bırakıyor, liste karışık kalıyor.',
    ],
    ikili: [
      '6, listenin 2 numaralı yerinde. Arama onu bulamadan bitiyor.',
      'Listede 8 yok, arama -1 vermeli. Şu an sonuç yerine hata çıkıyor.',
      'Liste küçükten büyüğe sıralı, 40 en sonda. Arama onu bulamıyor ve -1 diyor.',
    ],
    ozyineleme: [
      'Beş tane 2 çarpılınca 32 çıkmalı. Kod 0 veriyor.',
      'Kutunun içinde kutular var, dıştakiyle birlikte dört tane. Kod yalnızca en dıştakini sayıyor.',
      'Sadece sağa ve aşağı giderek köşeye 10 farklı yoldan ulaşılıyor. Kod 12 buluyor.',
    ],
    komsu: [
      "Harita iki kare genişliğinde, kareler 0'dan sayılıyor. 2 numaralı kare haritanın dışında ama kod içeride diyor.",
      "Haritanın tek satırı var. Kareler 0'dan sayılıyor, taş 2 numaralı karede. Kod o kareye bakarken hata veriyor.",
      'Haritada 1 duvar demek. Karakter duvarın önünde durmalı, içine giriyor.',
    ],
    flood: [
      'Üç oda birbirine bağlı, hepsi gezilmeli. Kod ilk odadan çıkmıyor.',
      'İki oda var, her biri bir kez sayılmalı. Kod üç oda sayıyor.',
      'En yakın sandık, hemen yandaki 2 numaralı odada. Kod daha uzaktaki 4 numaraya gidiyor.',
    ],
    bfs: [
      'Kod hedeften başlayıp geri geri giderek yolu bulmalı. Bir yerde takılıyor ve hiç bitmiyor.',
      "A'dan C'ye giderken ilk adım B olmalı. Kod başladığın yeri, A'yı söylüyor.",
      "3 numaralı odaya 1'den doğrudan geçiliyor. Kod, 2'den dolaşılan uzun yolu yazıyor.",
    ],
    astar: [
      'Bir kareye gitmek 5 enerji tutuyordu, sonra 3 enerjilik bir yol bulundu. Kod eski, pahalı yolda kalıyor.',
      'Çimen 1, çamur 5 enerji harcatıyor. Çimen, çamur, çimen yolu 7 enerji etmeli, kod 1 diyor.',
      '0 duvar demek, oradan geçilmez. En ucuz yön yukarı olmalı, kod duvarı seçiyor.',
    ],
    zindan: [
      'Zindanda yalnızca bir kare kazıldı. Alttaki satırda da aynı kare açılmış.',
      "Koridor sağdan sola, 3'ten 1'e kazılmalı. Kod hiçbir yeri kazmıyor.",
      'Oda 3 numaralı kareden başlıyor ve 2 kare geniş. Kod odayı hiç açmıyor.',
    ],
    koni: [
      'Düşman sağa bakıyor, sen solundasın. Seni önünde sanmamalı ama sanıyor.',
      'Bekçi baktığı yönün en fazla 60 derece yanını görmeli. Tam yukarısındasın ama seni görüyor.',
      'Kurban sağa bakıyor, sen solundasın, yani arkasındasın. Oyun bunu arkadan vuruş saymıyor.',
    ],
    ganimet: [
      "0'dan 49'a kadar a, 50'den 89'a kadar b, 90'dan sonra c çıkmalı. 60 geldi, b çıkacaktı ama kod c'yi veriyor.",
      'Sandıkta ok 30, yay 10 paylı ve boş çıkma ihtimali yok. Bu sandık boş çıktı.',
      'İki boş sandıktan sonra üçüncüden kesin kılıç çıkmalı, sonra sayım baştan başlamalı. Altı sandıkta 2 kılıç olacaktı, 4 çıktı.',
    ],
    komut: [
      "5, sonra 3 adım gittin ve son hareketi geri aldın. 5'te olmalıydın, başa döndün.",
      '4, sonra 1 adım gittin. Geri alınca son hareket silinmeli, bu kod ilkini siliyor.',
      'Mavi duvarı kırmızıya boyadın, sonra geri aldın. Duvar kırmızı kaldı.',
    ],
    kayit: [
      'Kayıt açılınca "Seviye 4" yazmalı. Yanında fazladan bir ".0" çıkıyor.',
      'Eski kayıtlarda sürüm yazmıyor, oyun bunları 1. sürüm saymalı. Şu an eski kayıt açılmıyor.',
      'Müziği kapatıp oyunu kaydettin. Oyunu açınca müzik yine çalıyor.',
    ],
    canta: ['Çantaya en fazla 2 eşya sığmalı. Bu çantaya 3 eşya girdi.'],
    cantaistek: ['İksir 30 altın, senin 10 altının var. Satıcı yine de satıyor, altının eksiye düşüyor.'],
    dalga: [
      'Her karede 0,4 düşman birikiyor, 1 olunca bir düşman çıkmalı. On karede 4 düşman çıkacaktı, 3 çıktı.',
      'Slime ve ork dalgaları bitince boss gelmeli. Dalgalar bitiyor ama boss yerine hata geliyor.',
      'Her 0,4 saniyede bir düşman çıkmalı. 90 kare 1,5 saniye ediyor, 3 yerine 90 düşman çıktı.',
    ],
    teshis: ['Oyuncular yayı 9, kılıcı 4 kez kullandı. Kod en çok kılıcın kullanıldığını söylüyor.'],
    stil: [
      'Çantada anahtar var, kılıç yok. Kod ikisi için de doğru cevabı vermeli, onun yerine hata veriyor.',
      "Canın 50'den 30'a indi. Ekranda 30'dan 50'ye çıkmış gibi yazıyor.",
      'Karakterin hızı 250 olmalı. Hızı verdin ama hâlâ 100.',
    ],
    envanter: [
      'Çantada boş yer yoksa kod -1 vermeli. Çanta dolu ama kod 0 numaralı yeri boş gösteriyor.',
      'Bir yere en fazla 10 iksir sığmalı. 7 iksirin üstüne 6 tane ekleyince 13 oldu.',
      'Üç yerden yalnızca ortadaki dolu, içinde 3 iksir var. Toplam 3 olmalı ama kod hata veriyor.',
    ],
    fsm: [
      'Dash 0,2 saniye sürmeli. İkinci dash daha başlar başlamaz bitiyor.',
      "Koşu hızı ikiye katlıyor, koşu bitince hız 150'ye dönmeli. Karakter koştuktan sonra daha hızlı kalıyor.",
      'Tuşa basınca karakter 200 hızla koşmalı. Kod hızı bulamıyor ve hata veriyor.',
    ],
    ayikla: [
      "25 zırh, 50 hasarı 40'a indirmeli. Oyunda hasar 0'a iniyor.",
      'Patlama üç düşmandan da 10 can almalı. Sonuncuya hiçbir şey olmadı.',
      'Kırmızı ve turuncu sıcak renk, mavi değil. Kod maviye de sıcak diyor.',
    ],
    devral: ['90 puan ve üstü A almalı. Tam 90 puan B alıyor.'],
    duzenle: [
      "Halının metrekaresi 3 altın. 4'e 5 metrelik halı 60 altın tutmalı, kod 19 diyor.",
      'Kılıç 50, yay 40, iksir 5 altın. Çantanın tamamı 110 altın etmeli, kod 95 buluyor.',
      'Mermi yoksa silahtan yalnızca "tık" sesi gelmeli. Mermin bitti ama silah hâlâ ateş ediyor.',
    ],
    sessizhata: ['Oyuncunun yedeğini aldın, sonra oyuncu 4 hasar aldı. Yedekteki can da azaldı.'],
    buyuko: [
      'Listede iki tane "a" var. Kod bir tane sayıyor.',
      'Üç nesneden ikisi aynı yerde, yani tek çarpışma var. Kod beş çarpışma sayıyor.',
      'Sende yalnızca kırmızı anahtar var. Mavi kapı kapalı kalmalı, kırmızı açılmalı. Mavi kapıda hata çıkıyor, kırmızıya sıra gelmiyor.',
    ],
    bellek: [
      '6 ağırlık taşıyan çantaya, ağırlığı 2 ve değeri 10 olan tek bir eşya konacak. Toplam 10 olmalı, kod aynı eşyayı üç kez koyuyor.',
      'Yan yana iki sandık açılamaz. En iyi toplam 10 altın olmalı, kod bütün sandıkları açıyor.',
      "2 ve 5'lik paralarla 9 altın ödenecek. En az 3 para gerekiyor, kod 0 diyor.",
    ],
    oncelik: [
      "Heap'te hiçbir sayı kendi üstündekinden küçük olmamalı. İlk liste bu kurala uyuyor ama kod uymuyor diyor.",
      "Kod, 4 ile 2'den küçük olanın yerini vermeli. Şu an büyük olanın yerini veriyor.",
      'Numarası küçük olan iş daha acil, düşman önce kaçmalı. Bu düşman önce yemek yiyor.',
    ],
    izgara: [
      '0 numaralı karede iki düşman var. Kod bir tane buluyor.',
      "Her kare 32 piksel. Sıfırın solundaki düşman -1 numaralı karede olmalı, kod onu 0'a koyuyor.",
      'Ork bir kareden öbürüne geçti. Eski karede de hâlâ görünüyor.',
    ],
    final: ['Duvardan zıplayınca kısa bir süre yön tuşu işe yaramamalı. Süre dolmadı ama karakter duvara dönüyor.'],
    bitir: ["10 düşman sırada, her karede en fazla 4 tanesi çıkmalı. İlk 4'ten sonra kalanlar hiç gelmiyor."],
  };
  for (const id of Object.keys(GIRIS)) {
    const h = [(root.QUIZ[id] || {}).h, ...((root.QUIZEK[id] || {}).h || [])].filter(Boolean);
    if (h.length !== GIRIS[id].length)
      throw new Error(`hata avı girişi: ${id} için ${h.length} soru var, ${GIRIS[id].length} yazılmış`);
    h.forEach((x, i) => {
      x.g = GIRIS[id][i];
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
