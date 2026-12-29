/* concepts.js — kavram kartları ve mekaniklerin karşılaştırması.
   KAVRAM[ders]: ders bitince açılır, birkaç gün sonra Tekrar'da başka bir oyun üzerinden sorulur. { ad, ne, ara: oynarken neye bak, soru: questions/quiz/concept_quiz.js }
   KIYAS[ders]: ders bitince açılan A/B denemesi. { soru, etiket: [eski hali, senin halin], sabit: eski haldeki sayılar, a: açıklama } Doğru cevabı yoktur. */
(function (root) {
  'use strict';
  const k = (ad, ne, ara) => ({ ad, ne, ara });
  root.KAVRAM = {
    zipla: k(
      'Affetme payı',
      'Oyuncu bir an geç ya da erken bassa da oyunun istediğini anlaması. Coyote time ve jump buffer bunun iki örneği.',
      'Platformun kenarından düştükten hemen sonra zıplamayı dene. İyi oyunların çoğu buna izin verir.',
    ),
    sampiyon: k(
      'Baskın strateji',
      'Durum ne olursa olsun hep en iyi olan taktik. Varsa öbür seçenekler süs kalır.',
      'Oyunda "hep şunu yap" diye anlatabildiğin bir taktik var mı?',
    ),
    kararkur: k(
      'Anlamlı seçim',
      'Doğru cevabı duruma göre değişen ve bir şeyden vazgeçmeni isteyen seçim.',
      'Aynı seçenekle iki kez karşılaş. İkincisinde farklı karar verdiysen seçim anlamlıdır.',
    ),
    sandikbedel: k(
      'Fırsat maliyeti',
      'Bir şeyi seçince vazgeçtiğin öbür şeyin değeri.',
      'Çantan dolduğunda neyi attığına bak. Bedel odur.',
    ),
    beklenen: k(
      'Beklenen değer',
      'Bir şansı çok kez denersen deneme başına eline geçen ortalama (expected value).',
      'Şans oyunu olan bir yerde on kez oyna, kazandığını ve kaybettiğini yaz. Deneme başına ne kaldı?',
    ),
    birdalis: k(
      'Core loop',
      'Oyuncunun baştan sona tekrarladığı kısa döngü: yap, kazan, geliş, yeniden yap.',
      'Oynadığın oyunun son beş dakikasını üç fiille anlat.',
    ),
    teshis: k(
      'Belirti ve sebep',
      'Oyuncunun söylediği şey belirtidir. Onu doğuran kural sebeptir.',
      'Bir oyunda sıkıldığın anı yakala. O sırada ekranda ne oluyordu, kaç saniyedir öyleydi?',
    ),
    sikiciarena: k(
      'Teşvik',
      'Oyunun neyi ödüllendirdiği (incentive). Çoğu oyuncu, yolu sıkıcı olsa da ödülün olduğu yere gider.',
      'Bir oyunda en çok puan getiren hareketi bul. O hareket eğlenceli mi?',
    ),
    kolonidoy: k(
      'Source ve sink',
      'Bir kaynağın oyuna girdiği ve oyundan çıktığı yerler.',
      'Bir oyunda para nereden geliyor, nereye gidiyor? İki listeyi yaz.',
    ),
    kolonidongu: k(
      'Kısır döngü',
      'Kaybın, bir sonraki kaybı kolaylaştırması (death spiral).',
      'Bir oyunda "artık kurtulamam" dediğin anı hatırla. Oyun ne kadar daha sürdü?',
    ),
    kolonikartopu: k(
      'Pozitif feedback',
      'Öne geçenin daha da öne geçmesi. Halk arasında kartopu (snowball).',
      'Son oynadığın maçta kazanan ne zaman belli oldu, maç ne zaman bitti?',
    ),
    koloniotuz: k(
      'Birden çok ölçü',
      'Bir oyunu tek puanla değil, ayrı ayrı birkaç sonuçla okumak.',
      'Bir strateji oyununda iki arkadaşının bitirdiği haritayı karşılaştır. Hangisi "daha iyi", neye göre?',
    ),
    canta: k(
      'Arayüz',
      'Bir sistemin dışarıya verdiği sözler (interface). İçi değişir, sözler kalır.',
      'Kendi oyununda bir sistemi seç. Dışarıdan ona hangi soruları soruyorsun?',
    ),
    cantaistek: k(
      'Ya hep ya hiç',
      'Birkaç parçalı bir işin yarım kalamaması (atomic işlem).',
      'Bir oyunda eşya satın alırken bağlantın koptu. Para gitti mi, eşya geldi mi?',
    ),
    devral: k(
      'Sınır değeri',
      'Kuralın değiştiği nokta ve iki yanı. Hatalar en çok orada durur.',
      'Bir oyunda "en fazla 99" yazan bir sayı bul. 99\'dan sonra bir tane daha alınca ne oluyor?',
    ),
    sessizhata: k(
      'Regresyon testi',
      'Bir kez görülen hatanın geri dönmediğini her seferinde yoklayan test.',
      'Güncelleme notlarında "yeniden düzeltildi" yazan bir satır ara. O hata neden geri gelmiş olabilir?',
    ),
    soz: k(
      'Kapsam',
      'İlk sürüme neyin girip neyin girmeyeceği (scope).',
      'Sevdiğin küçük bir oyunda olmayan bir şey bul. Eklenseydi oyun daha iyi mi olurdu, yoksa başka bir oyun mu?',
    ),
    bitir: k(
      'Kare bütçesi',
      'Bir karede her şeyin yetişmesi gereken süre (frame budget). Saniyede 60 kare için 16,7 ms.',
      'Bir oyunda ekranın bir an donduğu yeri yakala. O sırada ne yükleniyor ya da ne doğuyor olabilir?',
    ),
    olcu: k(
      'Metrics',
      'Karakterin ölçüleri: ne kadar yükseğe, ne kadar uzağa. Bölümler bu sayılara göre çizilir.',
      'Bir platform oyununda boşlukların kaç kare olduğunu say. Hep aynı birkaç sayı çıkar.',
    ),
    yazisiz: k(
      'Teach, test, twist',
      'Yeni bir şeyi önce güvenli yerde öğret, sonra sına, en son şaşırt.',
      'Yeni bir güç aldığın ilk odaya bak. Orada seni ne öldürebiliyor?',
    ),
    kestirme: k(
      'Risk ve ödül',
      'Tehlikeli yolun karşılığında bir şey vermek. Risk ödülden önce görünür.',
      'Kestirme gördüğünde dur: ne kaybedebilirsin, ne kazanırsın?',
    ),
    nefes: k(
      'Tempo',
      'Gerginlik ile sakinliğin sırası. Biri öbürünü hissettirir.',
      'Savaşlar arasında oyunun sana kaç saniye verdiğini say.',
    ),
    ziplasec: k(
      'Zorluk ayarı',
      'Oyunun ne kadar hata affettiğini belirleyen sayılar. Birkaç kez ölüp geçmek çoğu oyuncuya iyi gelir.',
      'Bir oyunda zor geçtiğin bir yeri hatırla. Kaçıncı denemede geçtin?',
    ),
    izle: k(
      'Playtest',
      'Oyunu başkasına oynatıp susarak izlemek. Önce ne gördüğünü yazarsın, sebebini sonra düşünürsün.',
      'Bir arkadaşın oyun oynarken iki dakika sus. Nerede durup etrafına bakıyor?',
    ),
    egri: k(
      'Difficulty curve',
      'Zorluğun oyun boyunca nasıl değiştiği. Dalga gibi yükselir, arada iner.',
      'Bir bosstan sonraki bölüme bak. Bosstan kolay mı?',
    ),
    uyari: k(
      'Telegraph',
      'Saldırıdan önce ne geleceğini belli etmek. Vurulan oyuncu neyi kaçırdığını bilir.',
      'Bir bossa yenildiğinde sor: saldırıdan önce ne gördüm?',
    ),
    aynidusman: k(
      'Düşman artı yer',
      'Bir düşmanın zorluğu kodundan ve durduğu yerden birlikte çıkar.',
      'Seni zorlayan bir düşmanı açık alana çek. Hâlâ zor mu?',
    ),
    tekrar: k(
      'Tekrar bedeli',
      'Ölünce yeniden oynadığın kısım. Zorluktan ayrı bir ayardır.',
      'Öldüğünde takıldığın yere dönmen kaç saniye sürüyor?',
    ),
    agirlik: k(
      'Ağırlık hissi',
      'Oyuncunun bir karakteri ağır ya da hafif algılaması. Çoğunu hızlanma, durma ve düşme süreleri kurar.',
      'İki karakter seç ve sadece duruşlarına bak. Hangisi daha geç duruyor?',
    ),
    okunur: k(
      'Görsel hiyerarşi',
      'Oyuncunun gözüne önce neyin, sonra neyin çarpacağını seçmek. Bunu en çok ışık farkıyla kurarsın.',
      'Bir oyunun ekran görüntüsüne gözünü kısıp bak. Hâlâ seçebildiğin ilk şey ne?',
    ),
    sesler: k(
      'Ses önceliği',
      'Aynı anda çok ses istenince hangisinin çalacağını önem sırasıyla seçmek. Önemli ses çalarken öbürlerini kısmaya ducking denir.',
      'Kalabalık bir dövüşte gözünü kapat. Hangi sesi hâlâ duyuyorsun?',
    ),
  };
  root.KIYAS = {
    yuru: {
      soru: 'Aynı parkuru iki kez koş. Biri tuşa basar basmaz tam hızda, öbürü senin ivmenle.',
      etiket: ['Anında', 'Seninki'],
      sabit: { ACCELERATION: 60000, FRICTION: 60000 },
      a: 'Anında hızlanan karakter keskin durur, küçük platformlarda kolaydır. İvmeli karakter bir gövdesi varmış gibi hissettirir ama durmayı planlamak gerekir. Hangisinin doğru olduğu oyununa bağlı.',
    },
    zipla: {
      soru: 'Platformların en ucundan zıplamayı dene. Birinde coyote time ve jump buffer yok.',
      etiket: ['Paysız', 'Seninki'],
      sabit: { COYOTE: 0, BUFFER: 0 },
      a: 'Fark ettiysen sebebi birkaç karelik pay. Fark etmediysen de normal: affetme payı görünmez, sadece "bastım ama zıplamadı" anlarını azaltır.',
    },
    dash: {
      soru: 'İki dash da aynı mesafeyi gidiyor. Biri uzun sürüyor, öbürü seninki.',
      etiket: ['Uzun süren', 'Seninki'],
      sabit: { DASH_SPEED: 300, DASH_TIME: 0.3 },
      a: 'Mesafe aynıyken kısa süren dash vuruş gibi, uzun süren kayma gibi gelir. Uzunu nişan almayı kolaylaştırır, kısası kaçmayı.',
    },
    duvar: {
      soru: 'Duvara yaslanıp kay, sonra zıpla. Birinde duvar neredeyse hiç tutmuyor.',
      etiket: ['Kaygan', 'Seninki'],
      sabit: { SLIDE_SPEED: 420 },
      a: 'Yavaş kayma düşünecek zaman verir. Hızlı kayma tırmanışı gergin yapar. Tırmanılacak yer çoksa yavaşı, kaçış sahnesiyse hızlısı işe yarar.',
    },
    hasar: {
      soru: 'Bilerek dikenlere gir. Birinde hasardan sonra dokunulmazlık yok.',
      etiket: ['Korumasız', 'Seninki'],
      sabit: { INVINCIBLE_TIME: 0 },
      a: 'Dokunulmazlık olmayınca tek hata bütün canını götürebilir. Süre, oyuncuya hatadan sonra toparlanacak an verir.',
    },
    kamera: {
      soru: 'Koş, dön, yeniden koş. Birinde kamera karaktere yapışık.',
      etiket: ['Yapışık', 'Seninki'],
      sabit: { CAMERA_FOLLOW: 80, LOOK_AHEAD: 0 },
      a: 'Yapışık kamera her titremeyi ekrana taşır. Yumuşak kamera gözü dinlendirir, ileri bakış da gideceğin yeri gösterir. Fazla yumuşak olursa karakter ekrandan kaçar.',
    },
  };
  for (const id of [...Object.keys(root.KAVRAM), ...Object.keys(root.KIYAS)])
    if (!root.LESSONS.some(l => l.id === id)) throw new Error('kavram: ' + id + ' dersi yok');
})(typeof window !== 'undefined' ? window : globalThis);
