/* playtest.js — oyunu başkasına oynatıp ölçen üç ders: "Ne kadar zıplasın?" (ziplasec), "Sus ve izle" (izle), "On odanın sırası" (egri).
   Oyuncular game/watch_players.js ve game/level_curve.js'te. Kabul edilen ve edilmeyen yazımlar tests/lessons/test_playtest.js'te. */
(function (root) {
  'use strict';
  const O = root.ODADERS,
    E = () => root.EGRI,
    OD = () => root.ODA,
    hata = m => {
      throw new root.GD.GDError(m);
    };
  const K_JUUL = ['Jesper Juul, "Fear of Failing?" (İngilizce)', 'https://www.jesperjuul.net/text/fearoffailing/'];
  const K_AKIS = ['Jenova Chen, "Flow Theory" (İngilizce)', 'https://www.jenovachen.com/flowingames/flowtheory.htm'];
  const K_IZLE = [
    'The Level Design Book, "Playtesting" (İngilizce)',
    'https://book.leveldesignbook.com/process/blockout/playtesting',
  ];
  const K_BES = [
    'Vin St. John, "Five Tips for Better Playtesting" (İngilizce)',
    'https://www.gamedeveloper.com/design/best-practices-five-tips-for-better-playtesting',
  ];
  const K_TEPE = [
    'Jon Brown, "Difficulty Curves Start At Their Peak" (İngilizce)',
    'https://www.gamedeveloper.com/design/difficulty-curves-start-at-their-peak',
  ];
  const K_TEMPO = [
    'The Level Design Book, "Pacing" (İngilizce)',
    'https://book.leveldesignbook.com/process/preproduction/pacing',
  ];

  /* const AD = değer satırı: oku(src, 'AD') → sayı, metin, dizi | undefined ; yaz(src, 'AD', değer) */
  const satir = ad => new RegExp('^(const[ \\t]+' + ad + '\\b[^=\\n]*=[ \\t]*)([^#\\n]*?)([ \\t]*(?:#.*)?)$', 'm');
  const oku = (src, ad) => {
    const m = satir(ad).exec(src);
    if (!m) return undefined;
    try {
      return JSON.parse(m[2].replace(/'/g, '"').replace(/,\s*\]/, ']'));
    } catch (e) {
      /* 400 + 50 gibi hesap */ try {
        return root.MADEN.oyun('const ' + ad + ' = ' + m[2]).sabit(ad);
      } catch (e2) {
        return undefined;
      }
    }
  };
  const koy = (src, ad, v) => src.replace(satir(ad), (_, a, b, c) => a + JSON.stringify(v).replace(/,/g, ', ') + c);
  const al = (T, ad) => {
    const v = oku(T.src, ad);
    return v === undefined
      ? hata('const ' + ad + ' satırı bozulmuş. Yardım\'daki "Baştan" ile ilk haline dönebilirsin.')
      : v;
  };
  root.SABIT = { oku, koy };

  /* ================= 1) NE KADAR ZIPLASIN? ================= */
  const zipKod = j => `extends CharacterBody2D

const JUMP_SPEED = ${j}
const SPEED = 180
const GRAVITY = 1200

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump"):
		if is_on_floor():
			velocity.y = -JUMP_SPEED
	move_and_slide()`;
  const olc = T => {
    T.sim({ level: ['#####', '#.P.#', '#####'] });
    return E().parkur(root.GD.parse(T.src), T.src);
  };
  /* parkur level_curve.js'te, o dosya sonra yüklenir */
  const sahne = {
    kind: 'stage',
    buttons: ['ui_left', 'ui_right', 'jump'],
    get level() {
      return E().PARKUR;
    },
    ayar: [{ ad: 'JUMP_SPEED', min: 300, max: 700, adim: 10, etiket: 'Zıplama' }],
  };
  root.TASARIM('ziplasec', 'Ne kadar zıplasın?', {
    ch: 't',
    vis: sahne,
    k: `Bu derste yazacak yeni kod yok. Bir sayı seçeceksin.

[[JUMP_SPEED]] karakterin ne kadar hızlı yukarı fırladığını söyler. Büyük olursa daha yükseğe çıkar ve havada daha uzun kalır.

~~~
const JUMP_SPEED = 600
~~~

"Çalıştır"a basınca aynı yolu 24 oyuncu dener. Bu oyuncular bilgisayarın içinde. Hepsi zıplamaya biraz erken basar, her denemede biraz daha iyi basar.`,
    g: `Bu yol çok kolay, 24 oyuncunun hepsi ilk denemede geçiyor. [[JUMP_SPEED]] sayısını değiştir:

- İlk denemede **en az 5, en çok 15** oyuncu geçsin.
- Üç denemede **en az 22** oyuncu geçsin.
- Karakter eskisinden **alçak** zıplasın, yani sayı 600'den küçük olsun.

Önce kendin oyna. Sayıyı sahnenin altındaki çubukla da değiştirebilirsin.`,
    b: zipKod(600),
    z: zipKod(450),
    i: [
      "Sayıyı biraz küçült, Çalıştır'a bas, kaç oyuncu geçtiğine bak.",
      '300 olursa ikinci boşluğu kimse geçemez. 600 ile 300 arasında bir yer ara.',
      '[[const JUMP_SPEED = 450]]',
    ],
    t: [
      [
        'Eskisinden alçak zıplıyor',
        T => {
          const j = al(T, 'JUMP_SPEED');
          return j < 600 ? true : 'JUMP_SPEED ' + j + '. Bu yolu zıplamayı küçülterek zorlaştır.';
        },
      ],
      [
        'Yol geçilebiliyor',
        T => {
          const r = olc(T);
          return r.uc
            ? true
            : r.takilan
              ? 'Oyuncular duvarın önünde kaldı, bu zıplama ona yetmiyor.'
              : 'Kimse geçemedi, herkes boşluğa düştü.';
        },
      ],
      [
        'İlk denemede 5 ile 15 arası oyuncu geçiyor',
        T => {
          const r = olc(T);
          return r.ilk > 15
            ? 'İlk denemede ' + r.ilk + ' oyuncu geçti. Fazla kolay.'
            : r.ilk < 5
              ? 'İlk denemede ' + (r.ilk || 'hiç') + (r.ilk ? ' oyuncu geçti.' : 'bir oyuncu geçemedi.') + ' Fazla zor.'
              : true;
        },
      ],
      [
        'Üç denemede en az 22 oyuncu geçiyor',
        T => {
          const r = olc(T);
          return r.uc >= 22 ? true : 'Üç denemede ' + r.uc + ' oyuncu geçti. Bu yol için hedefimiz 22.';
        },
      ],
    ],
    oyun: "Celeste'in ayarlarında oyunu yavaşlatabilirsin. Oyun aynı kalır, zorluğu oyuncu seçer.",
    fikir: `Tek bir sayıyla aynı yolu hem sıkıcı hem imkânsız yapabildin.

Jesper Juul küçük bir denemede 85 kişiye bir oyun oynattı. En yüksek puanı, birkaç can kaybedip bitirenler verdi. Hiç can kaybetmeyenler ve bitiremeyenler daha düşük puan verdi. Katılanların çoğu zaten çok oyun oynuyordu, fark da küçüktü. Yani bu bir ipucu, kesin kural değil.

5, 15 ve 22 sayılarını bu ders için biz seçtik. Kendi oyununda sen seçersin. Zor bir oyun yapıyorsan ilk denemede kimse geçmeyebilir.`,
    kaynak: [K_JUUL, K_AKIS],
    q: {
      c: [
        `const JUMP_SPEED = 450

func _ready():
	print(JUMP_SPEED - 50)
	print(JUMP_SPEED)`,
        ['400\n450', '400\n400', '450\n400'],
        '[[JUMP_SPEED - 50]] yeni bir sayı hesaplar. Sabitin kendisi değişmez.',
      ],
      h: [
        `const TRIES = 3

func _ready():
	var deaths = 0
	deaths + 1
	print(deaths, "/", TRIES)`,
        5,
        '\tdeaths += 1',
        '1/3',
        '[[deaths + 1]] hesaplar ama sonucu hiçbir yere koymaz.',
      ],
      k: [
        '[[fail()]]: her çağrıda [[deaths]] bir artsın.',
        `var deaths = 0

func fail():
	pass`,
        `var deaths = 0

func fail():
	deaths += 1`,
        [
          ['fail()\nreturn deaths', '1', 'Bir ölüm: 1'],
          ['fail()\nfail()\nreturn deaths', '2', 'İki ölüm: 2'],
        ],
      ],
    },
  });

  /* ================= 2) SUS VE İZLE ================= */
  const I0 = O.cer(`
..............
..............
............X.
.........#####
....====.#####
.........#####
.........#####
.Y..P.^..#####
##############`),
    I1 = O.cer(`
..............
..............
............X.
.........#####
....====.#####
.........#####
.........#####
....P.^Y.#####
##############`);
  const izKod = (rows, x, saw, why, guess) =>
    O.yaz([rows]) +
    `
const STUCK_X = ${x}
const SAW = "${saw}"
const WHY = "${why}"
const GUESS = ${guess}
`;
  const ODASI = T => {
    const r = OD().odalar(T.src)[0];
    return r && r[1] ? r[1] : hata('LEVEL bozulmuş. "Baştan" ile ilk haline dönebilirsin.');
  };
  O.ODA('izle', 'Sus ve izle', {
    parca: 'blok zemin platform diken para yay sil',
    k: `**Playtest**, oyununu başkasına oynatıp izlemektir.

Bu odayı beş oyuncu oynadı. Hepsinin karakteri aynı, odayı ilk kez görüyorlar. Her biri başka bir yere dikkat ediyor.

Sayının üstüne bas, o oyuncuyu izle. Cevaplarını ekrandaki düğmelerle ver, onlar koda yazılır:

- [[STUCK_X]]: oyuncuların takıldığı sütun.
- [[SAW]]: ekranda gördüğün şey.
- [[WHY]]: sence sebebi.
- [[GUESS]]: odayı değiştirince kaç oyuncu geçer?`,
    b: izKod(I0, 0, '', '', -1),
    adim: [
      {
        b: 'Ne gördün?',
        g: `Bu oda rahat geçiliyor, kontrol de öyle diyor. Ama oyuncuların çoğu çıkamadı.

Beşini de izle. Odayı şimdilik değiştirme.

- Çoğunun **takıldığı yeri** işaretle.
- **Ne gördüğünü** seç.`,
        i: [
          'Her oyuncuyu sonuna kadar izle. Hangi köşede uzun süre kalıyorlar?',
          'Gördüğün şey, videoya bakan herkesin aynı şekilde söyleyeceği şeydir. "Beğenmediler" öyle değil, onu sen düşündün.',
          'Oyuncular aynı yerde kaç kez zıplıyor? İşareti oraya koy, sonra sadece gördüğünü anlatan cevabı seç.',
        ],
        z: izKod(I0, 9, 'jumped_at_wall', '', -1),
        t: [
          [
            'Takıldıkları yer işaretli',
            T => {
              const x = al(T, 'STUCK_X');
              return x >= 8 && x <= 9
                ? true
                : x
                  ? 'Oyuncular en uzun orada kalmıyor. 2. ve 4. oyuncuya bir daha bak.'
                  : 'Henüz bir yer işaretlemedin.';
            },
          ],
          [
            'Gördüğünü seçtin',
            T =>
              ({
                jumped_at_wall: true,
                '': 'Henüz bir cevap seçmedin.',
                too_hard: 'Zor olduğunu nereden biliyorsun? O bir yorum. Ekranda ne yaptıklarını seç.',
                hated_spring: 'Oyuncuların ne hissettiği ekranda görünmüyor. Ne yaptıklarını seç.',
              })[al(T, 'SAW')] || 'Cevabı ekrandaki düğmelerden seç.',
          ],
        ],
      },
      {
        b: 'Neden?',
        g: `Şimdi sebebi bul. Bir oyuncu üç yüzden takılabilir:

- **Göremedi:** yol var ama fark etmedi.
- **Anlamadı:** gördü ama ne işe yaradığını bilemedi.
- **Yapamadı:** ne yapacağını bildi ama eli yetişmedi.

3. oyuncu çıkabildi. Öbürlerinden farklı ne yaptı?`,
        i: [
          '3. oyuncuyu bir daha izle, sonra 1. oyuncuyu izle. Hangisi sola gidiyor?',
          'Öbür dört oyuncu yayın yanına hiç gitti mi?',
          'Yay başlangıcın hangi tarafında? Oyuncuların çoğu hangi tarafa gidiyor?',
        ],
        z: izKod(I0, 9, 'jumped_at_wall', 'not_seen', -1),
        t: [
          [
            'Sebep gördüklerine uyuyor',
            T =>
              ({
                not_seen: true,
                '': 'Henüz bir sebep seçmedin.',
                not_understood: 'Yayı görüp de basmasalardı öyle derdik. Dört oyuncu yaya hiç yaklaşmadı.',
                not_able: '3. oyuncunun karakteri de aynı ve o ilk denemede çıktı. Zor bir hareket yok.',
              })[al(T, 'WHY')] || 'Cevabı ekrandaki düğmelerden seç.',
          ],
        ],
      },
      {
        b: 'Tek şeyi değiştir',
        g: `Odada **sadece tek bir parçayı** değiştir: taşı, ekle ya da sil. Sonra aynı beş oyuncudan kaçının geçeceğini tahmin et ve izle.

- En az **4 oyuncu** geçsin.
- Başlangıç ve çıkış yerinde kalsın.

Tahminin tutmasa da olur.`,
        i: [
          'Oyuncu ne tarafa bakıyor? Yardım o tarafta olmalı.',
          'Yayı taşıyabilirsin, yayın yanına para koyabilirsin ya da basamak ekleyebilirsin.',
          'Oyuncu duvara takıldığı anda yayı görmeli. Duvarın yakınında buna uygun bir yer ara.',
        ],
        z: izKod(I1, 9, 'jumped_at_wall', 'not_seen', 5),
        t: [
          [
            'Tek bir parça değişti',
            T => {
              const d = OD().degisen(I0, ODASI(T));
              return !d.sabit
                ? 'Başlangıç ya da çıkış yer değiştirmiş.'
                : !d.kac
                  ? 'Oda hâlâ ilk halinde.'
                  : d.tek
                    ? true
                    : 'Birden çok şey değişti. Oyuncular geçerse hangisi sayesinde geçtiğini bilemezsin. "Geri al" ile dön.';
            },
          ],
          [
            'Önce tahmin ettin',
            T => {
              const g = al(T, 'GUESS');
              return g >= 0 && g <= 5 ? true : 'Oyuncuları izlemeden önce kaçının geçeceğini tahmin et.';
            },
          ],
          [
            'En az 4 oyuncu geçiyor',
            T => {
              const n = OD().izle(ODASI(T)).gecen;
              return n >= 4
                ? true
                : (n ? 'Beş oyuncudan ' + n + ' tanesi geçti.' : 'Kimse geçemedi.') +
                    ' Yeni kayıtları izle, bu sefer nerede kalıyorlar?';
            },
          ],
        ],
      },
    ],
    oyun: 'Valve, oyunlarını yaparken her hafta birilerine oynatıp izler. Sonra takıldıkları yeri değiştirir.',
    fikir: `Odanın geçilebilir olması yetmedi. Oyuncu yolu görmüyorsa onun için yol yok.

Bu beş oyuncuyu biz yazdık. Gerçek insanlar daha şaşırtıcı şeyler yapar. Şimdi sıra sende:

- Oyununu bir arkadaşına ver. "Oyunu deniyoruz, seni değil" de.
- **İki dakika sus.** Yardım etme, açıklama yapma.
- Ne yaptığını yaz. Sebebini sonra düşün.
- Birkaç kişi aynı yerde takılırsa orada tek bir şeyi değiştir, yeni birine oynat.

Her seferinde yeni birini bul. Odayı bir kez geçen kişi yolu artık biliyor.`,
    kaynak: [K_IZLE, K_BES],
    q: {
      c: [
        `func _ready():
	var stuck = [9, 9, 4, 9]
	print(stuck.count(9))`,
        ['3', '9', '4'],
        `[[count(9)]] listede kaç tane 9 olduğunu sayar. Üç oyuncu aynı yerde takılmış.`,
      ],
      h: [
        `func passed(times, limit):
	var total = 0
	for t in times:
		if t > limit:
			total += 1
	return total

func _ready():
	print(passed([4, 14, 3], 10))`,
        4,
        '\t\tif t < limit:',
        '2',
        `Süresi sınırdan kısa olanlar geçmiş sayılmalı. Karşılaştırma ters yazılmış.`,
      ],
      k: [
        '`needs_fix(stuck, players)`: oyuncuların yarısından fazlası takıldıysa `true` döndür.',
        `func needs_fix(stuck, players):
	return false`,
        `func needs_fix(stuck, players):
	return stuck * 2 > players`,
        [
          ['needs_fix(4, 5)', 'true'],
          ['needs_fix(1, 5)', 'false'],
          ['needs_fix(2, 4)', 'false'],
        ],
      ],
    },
  });
  {
    const L = root.LESSONS.find(l => l.id === 'izle');
    L.kur.izle = { ilk: I0 };
  }

  /* ================= 3) ON ODANIN SIRASI ================= */
  const egKod = (l, cut) => `extends Node

const ORDER = [${[...l].map(x => '"' + x + '"').join(', ')}]
const CUT = "${cut}"
`;
  const HEP = 'ABCDEFGHIJ';
  function siraAl(T, tam) {
    const l = al(T, 'ORDER'),
      c = al(T, 'CUT');
    if (!Array.isArray(l) || l.some(x => typeof x !== 'string' || !E().ODALAR[x]))
      hata('ORDER içinde A ile J arası harfler olmalı.');
    if (new Set(l).size !== l.length) hata('Bir oda iki kez yazılmış.');
    const ek = [...HEP].filter(x => !l.includes(x));
    if (ek.some(x => x !== c)) hata(ek.join(', ') + ' sırada yok.');
    return E().sirala(l);
  }
  const ort = o => (o.giren ? o.olum / o.giren : 0),
    ZOR = 1.2;
  root.TASARIM('egri', 'On odanın sırası', {
    ch: 'l',
    vis: { kind: 'egri' },
    k: `**Difficulty curve** (zorluk eğrisi), zorluğun oyun boyunca nasıl değiştiğidir.

Oyuncu oynadıkça ustalaşır. Başta zor gelen oda, beş oda sonra kolay gelir. Bu yüzden bir odanın zorluğu sırasına da bağlıdır.

Burada on oda ve 24 oyuncu var. Oyuncular odaları senin sıranla oynuyor. Her denemede biraz daha iyi zıplıyorlar. Aynı odada 6 kez ölen oyunu bırakıyor.

Çubuk, bir oyuncunun o odada ortalama kaç kez öldüğünü gösterir. İki odanın yerini değiştirmek için birine, sonra öbürüne dokun.`,
    b: egKod('HDFABICEGJ', ''),
    adim: [
      {
        b: 'Sırala',
        g: `Bu sırada kimse ilk odayı geçemiyor. Odaların yerini değiştir:

- En az **22 oyuncu** sona varsın.
- **En zor oda** ilk üç odanın içinde olmasın.
- İki zor oda **arka arkaya gelmesin**. Sadece en son iki oda birlikte zor olabilir.
- **Son üç odada** zor bir oda olsun.

Turuncu çubuk zor oda demek.`,
        i: [
          'Hangi odada boşluk yok ya da dar? Onları başa al.',
          'D, F ve H odaları zor. Aralarına kolay bir oda koy, oyuncu biraz dinlensin.',
          'Önce kolay odaları diz. Sonra zor odaları tek tek aralarına yerleştir, birini de son üçe sakla.',
        ],
        z: egKod('CEGBDJFIAH', ''),
        t: [
          [
            'En az 22 oyuncu bitiriyor',
            T => {
              const r = siraAl(T);
              if (r.biten >= 22) return true;
              const k = r.odalar.reduce((a, b) => (b.birakan > a.birakan ? b : a));
              return r.biten + ' oyuncu bitirdi. En çok ' + k.ad + ' odasında bıraktılar.';
            },
          ],
          [
            'En zor oda başta değil',
            T => {
              const l = siraAl(T).odalar,
                o = l.reduce((a, b) => (ort(b) > ort(a) ? b : a));
              return l.indexOf(o) < 3
                ? 'En zor oda ' + o.ad + ', ama ilk üç odanın içinde. Oyuncu daha yeni alışıyor.'
                : true;
            },
          ],
          [
            'Zor odalar arka arkaya gelmiyor',
            T => {
              const l = siraAl(T).odalar,
                i = l.findIndex((o, i) => i && i < l.length - 1 && ort(o) >= ZOR && ort(l[i - 1]) >= ZOR);
              return i < 0
                ? true
                : l[i - 1].ad + ' ile ' + l[i].ad + ' arka arkaya, ikisi de zor. Araya kolay bir oda koy.';
            },
          ],
          [
            'Son üç odada zor bir oda var',
            T =>
              siraAl(T)
                .odalar.slice(-3)
                .some(o => ort(o) >= ZOR)
                ? true
                : 'Oyuncu ustalaştı ama son odalar bunu hiç sınamıyor.',
          ],
        ],
      },
      {
        b: 'Haksız oda',
        g: `Odalardan biri zor görünüyor ama aslında **haksız**. Oyuncu ne kadar iyi olursa olsun ilk denemede ölüyor, çünkü onu öldüren şeyi göremiyor.

Bir odaya dokununca altta ilk denemede kaç kişinin geçtiği yazar. Haksız odayı bul ve **çıkar**. Çıkınca iki zor oda yan yana kalabilir, sırana bir daha bak.`,
        i: [
          'Oyuncular en sonda bile hangi odayı ilk denemede geçemiyor?',
          'Odaların yerini değiştir ve bak. Zor odalar sona gidince kolaylaşır. Haksız oda her yerde aynı kalır.',
          'Bir odayı önce başa, sonra sona koy ve yüzdesini karşılaştır. Sayı hiç değişmiyorsa oyuncunun ustalığı o odada işe yaramıyor.',
        ],
        z: egKod('CEGBDJFAH', 'I'),
        t: [
          [
            'Haksız oda çıktı',
            T => {
              const c = al(T, 'CUT'),
                l = al(T, 'ORDER');
              if (!c) return 'Henüz bir oda çıkarmadın.';
              if (c !== 'I') return c + ' odasını ilk denemede geçebilen oyuncular var. Zor olabilir ama haksız değil.';
              return l.includes('I') ? 'I hâlâ sırada duruyor.' : true;
            },
          ],
        ],
      },
    ],
    oyun: 'Super Mario oyunlarında kale bölümü dünyanın sonunda gelir. Sonraki dünyanın ilk bölümü yine kolaydır.',
    fikir: `Aynı odalarla hem kimsenin bitiremediği hem herkesin bitirdiği bir oyun kurdun. Sadece sırayı değiştirdin.

- Zorluğu dalga gibi kur: yüksel, biraz in, daha yükseğe çık.
- İlk odada oyuncu tuşları da öğreniyor. Sana kolay gelen yer ona zor gelir.
- Zor oda oyuncunun elini sınar, denedikçe geçilir. Haksız oda ise ezber ister. Onu çıkar ya da tehlikeyi görünür yap.

Buradaki oyuncular hep aynı hızda öğreniyor. Gerçekte öyle değil, o yüzden sıranı insanlarla da dene.`,
    kaynak: [K_TEPE, K_TEMPO, K_JUUL],
    q: {
      c: [
        `func _ready():
	var deaths = [0, 1, 0, 2]
	print(deaths.max())
	print(deaths.find(2))`,
        ['2\n3', '2\n4', '3\n2'],
        `En büyük sayı 2. [[find]] onun yerini verir, sayma 0'dan başlar.`,
      ],
      h: [
        `func average(deaths, players):
	return deaths / players

func _ready():
	print(average(36, 24))`,
        2,
        '\treturn float(deaths) / players',
        '1.5',
        `İki tam sayı bölününce küsurat atılır. Birini [[float]] yapınca 1.5 çıkar.`,
      ],
      k: [
        '`is_unfair(first_try)`: ilk denemede geçen oyuncu sayısı 0 ise `true` döndür.',
        `func is_unfair(first_try):
	return false`,
        `func is_unfair(first_try):
	return first_try == 0`,
        [
          ['is_unfair(0)', 'true'],
          ['is_unfair(6)', 'false'],
          ['is_unfair(24)', 'false'],
        ],
      ],
    },
  });
  root.EGRIDERS = { ort, ZOR };
})(typeof window !== 'undefined' ? window : globalThis);
