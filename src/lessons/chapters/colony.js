/* colony.js — "Küçük koloni" bölümü: günlük kararla büyüyen bir köy. Kurallar öğrencinin kodunda, hava ve botlar burada.
   KOLONI: yeni/gun koloniyi yürütür (colony_view.js'teki sahne de aynısını kullanır), kos bir botu oynatır, tablolar sonuçları toplar. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    DAGILMA = 2;
  const zar = t => () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  /* hava: gün → true ise fırtına. Verilmezse STORM_CHANCE'e göre rastgele, o da yoksa hep güneşli */
  function yeni(src, tohum, hava, bas) {
    const G = root.MADEN.oyun(src),
      o = G.yeni(),
      r = zar(tohum || 1),
      s = { G, o, no: 1, bitti: false };
    for (const k of ['people', 'food', 'wood', 'homes', 'farmers', 'hungry']) G.al(o, k);
    for (const f of ['next_day', 'build_home', 'home_cost'])
      if (!G.cls.funcs.has(f)) throw new GD.GDError(f + ' fonksiyonu silinmiş, oyun onu çağırıyor.');
    const var_ = /^const[ \t]+STORM_CHANCE\b/m.test(src),
      p = var_ ? G.sabit('STORM_CHANCE') : 0;
    s.firtina =
      hava ||
      (() => {
        const l = [];
        return g => {
          while (l.length <= g) l.push(l.length > 2 && r() < p);
          return l[g];
        };
      })();
    s.hasat = g => (s.firtina(g) ? G.sabit('STORM_HARVEST') : G.sabit('HARVEST'));
    for (const k in bas || {}) G.koy(o, k, bas[k]);
    return s;
  }
  const al = (s, k) => s.G.al(s.o, k),
    fiyat = s => N(s.G.cal(s.o, 'home_cost'));
  /* odunu yettikçe ev kurar, kurduğu ev sayısını döner */
  function kurabildigi(s) {
    let n = 0;
    for (;;) {
      if (n >= 20000) throw new GD.GDError('Ev neredeyse bedava, bir günde sonu gelmeyen ev kuruldu.');
      const e = al(s, 'homes');
      s.G.cal(s.o, 'build_home');
      if (al(s, 'homes') <= e) break;
      n++;
    }
    return n;
  }
  /* bir günü bitir: ciftci tarlaya gider, kalan oduna. kur: önce ev kurmayı dene */
  function gun(s, ciftci, kur) {
    if (kur) kurabildigi(s);
    s.G.koy(s.o, 'farmers', Math.max(0, Math.min(al(s, 'people'), Math.round(ciftci))));
    s.G.cal(s.o, 'next_day', [s.hasat(s.no)]);
    s.no++;
    const p = al(s, 'people');
    if (!Number.isFinite(p) || p > 1e5) throw new GD.GDError('Nüfus sınırsız büyüdü: ' + p + '.');
    if (p <= DAGILMA) s.bitti = true;
  }
  /* yeterince çiftçi: günün sonunda elde kac günlük yemek kalsın */
  const yeter = (s, kac) => {
    const p = al(s, 'people'),
      g = s.G.cls.funcs.has('power') ? Math.max(0.01, N(s.G.cal(s.o, 'power'))) : 1;
    return Math.max(0, Math.min(p, Math.ceil((p * (1 + kac) - al(s, 'food')) / Math.max(0.01, s.hasat(s.no) * g))));
  };
  const BOT = {
    tarla: s => [al(s, 'people'), true],
    orman: () => [0, true],
    yari: s => [al(s, 'people') / 2, true],
    atilgan: s => [yeter(s, 0), true],
    tedbirli: s => [yeter(s, 5), al(s, 'food') >= al(s, 'people') * 4],
    bakan: s => {
      const f = s.firtina(s.no + 1);
      return [yeter(s, f ? 2 : 1), !f && al(s, 'food') >= al(s, 'people')];
    },
  };
  function kos(src, bot, gunSay, tohum, hava, bas) {
    const s = yeni(src, tohum, hava, bas),
      iz = [al(s, 'people')],
      ac = [];
    for (let g = 0; g < gunSay && !s.bitti; g++) {
      const [c, k] = bot(s);
      gun(s, c, k);
      iz.push(al(s, 'people'));
      ac.push(al(s, 'hungry'));
    }
    return {
      s,
      iz,
      ac,
      kisi: al(s, 'people'),
      yemek: al(s, 'food'),
      odun: al(s, 'wood'),
      ev: al(s, 'homes'),
      gun: iz.length - 1,
      dustu: s.bitti,
    };
  }
  const TUR = 60;
  function otuz(src, ad) {
    let sag = 0,
      kisi = 0,
      gun_ = 0,
      ac = 0;
    for (let i = 0; i < TUR; i++) {
      const r = kos(src, BOT[ad], 30, 31 + i * 613);
      gun_ += r.gun;
      ac += r.ac.filter(x => x > 0).length;
      if (!r.dustu) {
        sag++;
        kisi += r.kisi;
      }
    }
    return { sag: sag / TUR, kisi: sag ? kisi / sag : 0, gun: gun_ / TUR, ac: ac / TUR };
  }
  root.KOLONI = { yeni, gun, al, fiyat, kos, otuz, BOT, DAGILMA };

  /* ================= DERSLERİN KODU ================= */
  const KOD = o => `extends Node

const HARVEST = ${o.H || 3}${
    o.P === undefined
      ? ''
      : `
const STORM_HARVEST = ${o.S || 0}
const STORM_CHANCE = ${o.P}`
  }

var people = ${o.kisi || 4}
var homes = ${(o.kisi || 4) / 2}
var food = ${o.F || 8}
var wood = 0
var farmers = 2
var hungry = 0

${
  o.guc
    ? `func power():
${o.guc}

`
    : ''
}func home_cost():
	${o.fiyat || 'return 6'}

func build_home():
${o.ev || '\tif wood >= home_cost():\n\t\twood -= home_cost()\n\t\thomes += 1'}

func eat():
${o.ye || '\tfood -= people\n\thungry = 0\n\tif food < 0:\n\t\thungry = -food\n\t\tfood = 0'}

func settle():
${o.yerles || '\tif hungry > 0:\n\t\tpeople -= 1\n\telif people < homes * 2:\n\t\tpeople += 1'}

func next_day(harvest):
	food += ${o.guc ? 'int(farmers * harvest * power())' : 'farmers * harvest'}
	wood += people - farmers
	eat()
	settle()
`;
  const tam = Math.round,
    yz = x => '%' + tam(x * 100),
    v1 = x => x.toFixed(1).replace('.', ','),
    bir = f => {
      let s = null,
        v;
      return T => {
        if (s !== T.src) {
          v = f(T.src);
          s = T.src;
        }
        return v;
      };
    };
  const kur = (T, m) => {
    const G = root.MADEN.oyun(T.src),
      o = G.yeni();
    for (const k in m) G.koy(o, k, m[k]);
    return [G, k => G.al(o, k), (f, ...a) => N(G.cal(o, f, a))];
  };
  const K_DONGU = [
    'Chemeketa Community College, "Feedback Loops" (İngilizce, Ian Schreiber\'ın dersinden uyarlama)',
    'https://computerscience.chemeketa.edu/cis125greader/MechanicsDynamics/FeedbackLoops.html',
  ];
  const K_KARTOPU = [
    'Darran Jamieson, "The Snowball Effect" (İngilizce)',
    'https://code.tutsplus.com/the-snowball-effect-and-how-to-avoid-it-in-game-design--cms-21892a',
  ];
  const K_CATLAK = [
    'Soren Johnson, "Water Finds a Crack" (İngilizce)',
    'https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/',
  ];

  /* L1: üç alışkanlığın 15 günü */
  const on5 = src => ['tarla', 'yari', 'orman'].map(b => kos(src, BOT[b], 15, 1));
  /* L2: kıtlık. Altı kişi, ambar boş, herkes aç. Sonrasında oyuncu ne yaparsa yapsın günler */
  const KITLIK = { people: 6, homes: 3, food: 0, hungry: 6, wood: 0 };
  const kitlik = (src, bot) =>
    kos(
      src,
      s => [bot === 'tarla' ? al(s, 'people') : al(s, 'people') / 3, false],
      10,
      1,
      () => false,
      KITLIK,
    );
  /* L3: aynı oynayan iki köy, biri 4 biri 8 kişiyle başlıyor */
  const iki = src =>
    [4, 8].map(p =>
      kos(
        src,
        s => [yeter(s, 0), true],
        30,
        1,
        () => false,
        { people: p, homes: p / 2, food: p * 2 },
      ),
    );
  /* L4 */
  const dort = src => Object.fromEntries(['yari', 'atilgan', 'tedbirli', 'bakan'].map(b => [b, otuz(src, b)]));
  Object.assign(root.KOLONI, { KOD, on5, kitlik, iki, dort, kurabildigi });
  const TASARIM = root.TASARIM,
    I2 = bir(iki),
    D4 = bir(dort);

  /* ================= 1) KAÇ KİŞİ DOYAR? ================= */
  const Y0 = '\tpass',
    YE = '\tfood -= people\n\thungry = 0\n\tif food < 0:\n\t\thungry = -food\n\t\tfood = 0',
    YER = '\tif hungry > 0:\n\t\tpeople -= 1\n\telif people < homes * 2:\n\t\tpeople += 1';
  TASARIM('kolonidoy', 'Kaç kişi doyar?', {
    ch: 'c',
    k: `Oyun ekonomisi, bir sayıya ne girdiği ve ondan ne çıktığıyla kurulur. Girene **kaynak** (source), çıkana **gider** (sink) denir.

Bu derste küçük bir köyün var. Her sabah kaç kişinin tarlaya, kaç kişinin ormana gideceğini sen seçiyorsun. Gün bitince [[next_day]] çalışıyor.

- [[people]]: köyde kaç kişi var?
- [[homes]]: kaç ev var? Bir evde iki kişi yaşar.
- [[farmers]]: bugün tarlada olanlar. Kalanlar odun keser.
- [[food]] ve [[wood]]: ambardaki yemek ve odun.
- [[hungry]]: bugün kaç kişi aç kaldı?`,
    b: KOD({ ye: Y0, yerles: Y0 }),
    adim: [
      {
        b: 'Sofrayı kur',
        g: `Köyü birkaç gün oyna. Kimse yemek yemiyor, ambar doldukça doluyor.

[[eat]] fonksiyonunu yaz:

- Herkes günde 1 yemek yesin.
- Yemek yetmezse [[food]] 0'da kalsın, [[hungry]] aç kalanların sayısı olsun.
- Herkes doyduysa [[hungry]] 0 olsun. Dünkü sayı bugüne kalmasın.`,
        i: [
          'Önce herkesin yemeğini düş. Sonuç eksi çıkarsa ne demek?',
          '[[food]] -2 olduysa iki kişi aç kalmış.',
          '[[hungry = 0]] ile başla. [[if food < 0:]] ise önce [[hungry = -food]], sonra [[food = 0]].',
        ],
        z: KOD({ ye: YE, yerles: Y0 }),
        t: [
          [
            'Herkes doyunca yemek kişi kadar azalıyor',
            T => {
              const [, a, c] = kur(T, { people: 5, food: 12, hungry: 3 });
              c('eat');
              return a('food') !== 7
                ? 'Ambarda 12 yemek, köyde 5 kişi vardı. 7 kalmalıydı, ' + a('food') + ' kaldı.'
                : a('hungry') !== 0
                  ? 'Herkes doydu ama hungry hâlâ ' + a('hungry') + '.'
                  : true;
            },
          ],
          [
            'Yetmeyince aç kalan sayılıyor',
            T => {
              const [, a, c] = kur(T, { people: 6, food: 4 });
              c('eat');
              return a('hungry') !== 2
                ? '6 kişiye 4 yemek düştü. hungry 2 olmalıydı, ' + a('hungry') + ' oldu.'
                : a('food') !== 0
                  ? 'Ambar 0 olmalıydı, ' + a('food') + ' oldu.'
                  : true;
            },
          ],
          [
            'Tam yetince kimse aç değil',
            T => {
              const [, a, c] = kur(T, { people: 4, food: 4 });
              c('eat');
              return a('hungry') === 0 && a('food') === 0
                ? true
                : '4 kişiye 4 yemek tam yeter ama hungry ' + a('hungry') + ', food ' + a('food') + ' oldu.';
            },
          ],
        ],
      },
      {
        b: 'Gelen ve giden',
        g: `Şimdi köye insanlar gelip gitsin. [[settle]] her günün sonunda çalışıyor:

- Aç kalan varsa köyden 1 kişi gitsin.
- Kimse aç değilse ve evlerde boş yer varsa 1 kişi gelsin.
- İkisi de değilse sayı aynı kalsın.

Bitince tabloya bak. Üç farklı oynayış, üç farklı köy çıkaracak.`,
        i: [
          'Bir günde ya biri gider ya biri gelir. İkisi aynı gün olmasın.',
          "[[people]], [[homes * 2]]'den küçükse evlerde boş yer var.",
          '[[if hungry > 0:]] altında azalt, [[elif people < homes * 2:]] altında artır.',
        ],
        z: KOD({ ye: YE, yerles: YER }),
        t: [
          [
            'Aç kalınca biri gidiyor',
            T => {
              const [, a, c] = kur(T, { people: 5, homes: 4, hungry: 2 });
              c('settle');
              return a('people') === 4
                ? true
                : 'Köyde 5 kişi vardı, ikisi açtı. 4 kalmalıydı, ' + a('people') + ' oldu.';
            },
          ],
          [
            'Tek kişi aç kalsa da biri gidiyor',
            T => {
              const [, a, c] = kur(T, { people: 5, homes: 4, hungry: 1 });
              c('settle');
              return a('people') === 4
                ? true
                : 'Bir kişi açtı. Köyden biri gitmeliydi ama nüfus ' + a('people') + ' oldu.';
            },
          ],
          [
            'Tok köye yeni biri geliyor',
            T => {
              const [, a, c] = kur(T, { people: 5, homes: 3, hungry: 0 });
              c('settle');
              return a('people') === 6
                ? true
                : '3 evde 6 kişilik yer var, 5 kişi doluydu. 6 olmalıydı, ' + a('people') + ' oldu.';
            },
          ],
          [
            'Ev doluysa kimse gelmiyor',
            T => {
              const [, a, c] = kur(T, { people: 6, homes: 3, hungry: 0 });
              c('settle');
              return a('people') === 6 ? true : 'Evler doluydu, yine de nüfus ' + a('people') + ' oldu.';
            },
          ],
          [
            'Sofra hâlâ kurulu',
            T => {
              const [, a, c] = kur(T, { people: 6, food: 4 });
              c('eat');
              return a('hungry') === 2 && a('food') === 0 ? true : 'eat() artık doğru saymıyor.';
            },
          ],
        ],
      },
    ],
    oyun: 'Banished ve RimWorld gibi oyunlarda da oyuncu bu hesabı yapar: kaç kişi üretiyor, kaç kişi tüketiyor?',
    fikir: `Herkes tarladaysa köy doyuyor ama büyüyemiyor. Herkes odun kesiyorsa köy boşalıyor. Oyuncuya "dengeli oyna" demedin, bunu sayılardan kendi anlıyor.

Bir ekonomi kurarken her sayı için iki şey yaz: ne giriyor, ne çıkıyor? Giren var da çıkan yoksa o sayının önemi zamanla azalır. İlk adımdaki ambar da böyleydi.`,
    kaynak: [K_DONGU],
    vis: { kind: 'koloni', tablo: 'on5' },
    q: {
      c: [
        `func _ready():
	var food = 5
	var people = 4
	for day in 3:
		food += 3
		food -= people
	print(food)`,
        ['2', '5', '-4'],
        `Her gün 3 giriyor, 4 çıkıyor. Ambar günde 1 azalır.`,
      ],
      h: [
        `var food = 3
var hungry = 0

func eat(people):
	food -= people
	if food < 0:
		hungry = food
		food = 0

func _ready():
	eat(5)
	print(hungry)`,
        7,
        '\t\thungry = -food',
        '2',
        `Ambar -2'ye indi. Aç sayısı bunun artı hali, yoksa köyde "eksi iki aç" oluyor.`,
      ],
      k: [
        '`farmers_needed(people)`: bir çiftçi 3 kişi doyuruyor. Kimsenin aç kalmaması için en az kaç çiftçi gerektiğini döndür. `ceil()` yukarı yuvarlar.',
        `func farmers_needed(people):
	return people / 3`,
        `func farmers_needed(people):
	return int(ceil(people / 3.0))`,
        [
          ['farmers_needed(6)', '2'],
          ['farmers_needed(7)', '3'],
          ['farmers_needed(1)', '1'],
        ],
      ],
    },
  });

  /* ================= 2) KISIR DÖNGÜ ================= */
  const L2 = guc =>
    KOD({ kisi: 6, F: 6, P: 0.25, S: 0, guc, yerles: '\tif hungry == 0 and people < homes * 2:\n\t\tpeople += 1' });
  const uret = (T, h) => {
    const [, a, c] = kur(T, { people: 6, farmers: 6, food: 100, hungry: h });
    const y = a('food');
    c('next_day', 3);
    return a('food') + 6 - y;
  };
  TASARIM('kolonidongu', 'Kısır döngü', {
    ch: 'c',
    k: `**Kısır döngü**, kötü bir şeyin kendini büyütmesidir. Oyuncu bir kez geriye düşer, geride olduğu için daha da geriye düşer.

Bu köyde bir de fırtına var. Fırtına günü tarladan hiçbir şey çıkmaz. Yarının havası yukarıda yazıyor, ona göre hazırlan.

[[power()]] köyün bugün ne kadar güçlü çalıştığını söyler. [[1.0]] tam güç, [[0.5]] yarım güç, [[0.0]] hiç demek. [[next_day]] hasadı bu sayıyla çarpar. [[hungry]] ise dün aç kalanların sayısı.

İki şeye dikkat et:

- İki tam sayıyı bölersen GDScript kesri atar. [[3 / 6]] 0 eder, [[float(3) / 6]] ise [[0.5]].
- [[max(a, b)]] iki sayıdan büyüğünü verir.`,
    b: L2('\treturn 1.0'),
    adim: [
      {
        b: 'Aç insan çalışamaz',
        g: `Şu an herkes aç kalsa bile ertesi gün tam güçle çalışıyor. [[power]] fonksiyonunu yaz:

- Kimse aç değilse [[1.0]].
- Köyün yarısı açsa [[0.5]], hepsi açsa [[0.0]].

Bitince tablonun altındaki kıtlığa bak. Orada bir sorun göreceksin.`,
        i: [
          "Köyün ne kadarı aç? Bunu 1'den çıkar.",
          '[[hungry / people]] iki tam sayı. Herkes aç değilse sonuç 0 çıkar. Birini [[float()]] içine al.',
          '[[return 1.0 - float(hungry) / people]].',
        ],
        z: L2('\treturn 1.0 - float(hungry) / people'),
        t: [
          [
            'Tok köy tam güç',
            T => {
              const [, , c] = kur(T, { people: 6, hungry: 0 }),
                v = c('power');
              return Math.abs(v - 1) < 0.01 ? true : 'Kimse aç değilken power() ' + v + ' döndürdü.';
            },
          ],
          [
            'Yarısı aç köy yarım güç',
            T => {
              const [, , c] = kur(T, { people: 6, hungry: 3 }),
                v = c('power');
              return Math.abs(v - 0.5) < 0.01 ? true : "6 kişinin 3'ü açken 0.5 olmalıydı, " + v + ' döndü.';
            },
          ],
          [
            'Herkes açken güç kalmıyor',
            T => {
              const [, , c] = kur(T, { people: 6, hungry: 6 }),
                v = c('power');
              return Math.abs(v) < 0.01 ? true : 'Herkes açken 0.0 olmalıydı, ' + v + ' döndü.';
            },
          ],
        ],
      },
      {
        b: 'Çukurdan bir merdiven',
        g: `Kıtlıktaki köyde herkes aç. Aç oldukları için çalışamıyorlar, çalışamadıkları için yine aç kalıyorlar. Oyuncu herkesi tarlaya yollasa bile köy kurtulmuyor.

Kuralı değiştir:

- Kıtlıktaki köy, herkes tarlaya gidince **5 gün içinde** herkesi doyurabilsin.
- Açlığın yine bir bedeli olsun. Herkes açken hasat, tok köyün en çok %70'i olsun.`,
        i: [
          'Güç hangi sayıya inince köy bir daha toparlanamıyor?',
          'Güç o sayıya hiç inmesin. Herkes aç olsa bile biraz çalışabilsinler.',
          'İki sayıdan büyüğünü [[max]] seçer. Alt sınırı sen bul, sonra 30. güne bak.',
        ],
        z: L2('\treturn max(0.5, 1.0 - float(hungry) / people)'),
        t: [
          [
            'Herkes tarlaya gidince köy toparlanıyor',
            T => {
              const r = kitlik(T.src, 'tarla'),
                i = r.ac.findIndex(x => x === 0);
              return i >= 0 && i < 5 && r.ac.slice(i).every(x => x === 0)
                ? true
                : i < 0
                  ? 'Herkes tarlada çalıştı, on gün sonra hâlâ ' + r.ac[r.ac.length - 1] + ' kişi aç.'
                  : 'Köy ancak ' + (i + 1) + '. günde doydu.';
            },
          ],
          [
            'Açlık hâlâ acıtıyor',
            T => {
              const t = uret(T, 0),
                a = uret(T, 6);
              return t > 0 && a <= t * 0.7
                ? true
                : 'Tok köy ' + t + ', aç köy ' + a + ' yemek çıkardı. Açlığın bir bedeli kalmamış.';
            },
          ],
          [
            'Tok köy eskisi gibi çalışıyor',
            T => {
              const t = uret(T, 0);
              return t === 18 ? true : 'Tok 6 çiftçi 18 yemek çıkarmalı, ' + t + ' çıkardı.';
            },
          ],
        ],
      },
    ],
    oyun: 'Satrançta taş kaybeden daha da zorlanır. Ama istersen oyunu orada bırakabilirsin, köy oyunlarında bu genelde yok.',
    fikir: `Açlık gücü düşürdü, güç hasadı düşürdü, az hasat açlığı artırdı. Bir şey dönüp kendini büyütüyorsa ortada bir **döngü** var. Oyuncuyu hep aşağı çekenine kısır döngü (death spiral) denir.

Bunu iki yolla çözersin: oyuncuya toparlanma şansı ver ya da oyunu orada bitir. Sen birincisini yaptın.`,
    kaynak: [K_DONGU, K_KARTOPU],
    vis: { kind: 'koloni', tablo: 'kitlik' },
    q: {
      c: [
        `func _ready():
	var power = 8
	for day in 3:
		power = power / 2
	print(power)`,
        ['1', '2', '0'],
        `8, 4, 2, 1. Her gün bir öncekinin yarısı.`,
      ],
      h: [
        `func power(hungry, people):
	return 1.0 - hungry / people

func _ready():
	print(power(2, 4))`,
        2,
        '\treturn 1.0 - float(hungry) / people',
        '0.5',
        `İki tam sayı bölününce kesir atıldı, 2 / 4 sıfır oldu. Köyün yarısı açken kimse bunu fark etmedi.`,
      ],
      k: [
        "`enemy_damage(player_health)`: canı 30'un altındaki oyuncuya 5, ötekilere 10 vur. Zor durumdaki oyuncu toparlanacak zaman bulsun.",
        `func enemy_damage(player_health):
	return 10`,
        `func enemy_damage(player_health):
	if player_health < 30:
		return 5
	return 10`,
        [
          ['enemy_damage(80)', '10'],
          ['enemy_damage(30)', '10'],
          ['enemy_damage(12)', '5'],
        ],
      ],
    },
  });

  /* ================= 3) KARTOPU ================= */
  const L3 = (ev, fiyat) =>
    KOD({
      F: 8,
      ev,
      fiyat,
      yerles: '\tif hungry > 0:\n\t\tpeople -= 1\n\telif people < homes * 2:\n\t\tpeople = homes * 2',
    });
  const EV = '\tvar cost = home_cost()\n\tif wood >= cost:\n\t\twood -= cost\n\t\thomes += 1';
  TASARIM('kolonikartopu', 'Kartopu', {
    ch: 'c',
    k: `**Kartopu etkisi**, öndeki oyuncunun giderek daha hızlı büyümesidir. Çok ev, çok işçi demek. Çok işçi de yeni ev demek.

Bu köyde ev kurduğun an dolar, bir evle iki kişi birden gelir. Fırtına yok.

- [[home_cost()]]: bir ev kaç odun?
- [[build_home()]]: ev kurma düğmesine basınca çalışır.

Tabloda iki komşu köy var, ikisi de aynı şekilde oynuyor. Soldaki 4 kişiyle başlıyor, sağdaki 8.`,
    b: L3('\tpass', 'return 6'),
    adim: [
      {
        b: 'Kartopunu yuvarla',
        g: `[[build_home]] fonksiyonunu yaz:

- Ambarda [[home_cost()]] kadar odun varsa o kadar düşsün ve [[homes]] 1 artsın.
- Odun yetmiyorsa hiçbir şey olmasın.

Sonra 30. güne bak. Köyler ne kadar büyümüş?`,
        i: [
          'Önce odun yetiyor mu diye bak, sonra öde, sonra evi kur.',
          'Fiyatı en başta bir değişkene al: [[var cost = home_cost()]]. İkinci adımda fiyat değişecek.',
          '[[if wood >= cost:]] altına [[wood -= cost]] ve [[homes += 1]] yaz.',
        ],
        z: L3(EV, 'return 6'),
        t: [
          [
            'Odunu yeten ev kuruyor',
            T => {
              const [, a, c] = kur(T, { wood: 500, homes: 2 }),
                f = c('home_cost');
              c('build_home');
              return a('homes') !== 3
                ? 'homes 2 idi, 3 olmalıydı, ' + a('homes') + ' oldu.'
                : Math.abs(500 - f - a('wood')) > 0.01
                  ? 'Ev ' + f + ' odundu, ambardan ' + (500 - a('wood')) + ' odun gitti.'
                  : true;
            },
          ],
          [
            'Odun tam yetince de kuruyor',
            T => {
              const [, a, c] = kur(T, {}),
                f = Math.ceil(c('home_cost')),
                [, b, d] = kur(T, { wood: f });
              void a;
              d('build_home');
              return b('homes') === 3 ? true : 'Ambarda tam ' + f + ' odun vardı, ev kurulmadı.';
            },
          ],
          [
            'Yetmeyen kuramıyor',
            T => {
              const [, , c] = kur(T, {}),
                f = Math.ceil(c('home_cost')) - 1,
                [, b, d] = kur(T, { wood: f });
              d('build_home');
              return b('homes') === 2 && b('wood') === f ? true : '1 odun eksikti, yine de bir şey değişti.';
            },
          ],
        ],
      },
      {
        b: 'Kartopunu frenle',
        g: `Sağdaki köy sadece 4 kişi önde başladı ama 30. günde fark yüzleri geçti. Soldaki oyuncunun hiç şansı yok.

[[home_cost]] fonksiyonunu değiştir:

- 30. günde öndeki köy, arkadakinin **en çok 1,4 katı** olsun.
- İyi başlamanın bir faydası kalsın. Öndeki köy günlerin çoğunda önde olsun, 30. günde de geride kalmasın.
- Fiyat birden fırlamasın. Yeni bir ev, bir öncekinin en çok 2,5 katı olsun.
- Arkadaki köy de büyüsün, 30. günde en az 12 kişi olsun.`,
        i: [
          'Fiyat hep aynı kalırsa büyük köy her gün daha rahat ödüyor. Fiyat neye göre değişmeli?',
          'Büyük köy daha çok ödesin. Fiyatı [[homes]] ya da [[people]] ile büyüt.',
          '[[people]] ile büyüyen bir fiyatla başla. Fark hâlâ çoksa daha hızlı büyüt, arkadaki köy büyüyemiyorsa yavaşlat.',
        ],
        z: L3(EV, 'return people * 2'),
        t: [
          [
            'Önde başlayan fazla kaçmıyor',
            T => {
              const [a, b] = I2(T);
              return b.kisi <= a.kisi * 1.4
                ? true
                : '30. günde arkadaki köy ' +
                    a.kisi +
                    ', öndeki ' +
                    b.kisi +
                    ' kişi. Öndeki ' +
                    (b.kisi / a.kisi).toFixed(2).replace('.', ',') +
                    ' katı.';
            },
          ],
          [
            'Önde başlamanın değeri var',
            T => {
              const [a, b] = I2(T);
              const n = b.iz.filter((x, i) => i && x > a.iz[i]).length;
              return b.kisi < a.kisi
                ? '30. günde öndeki köy ' + b.kisi + ', arkadaki ' + a.kisi + ' kişi. İyi başlamak işe yaramamış.'
                : n > 15
                  ? true
                  : 'Öndeki köy 30 günün sadece ' + n + ' gününde öndeydi. İyi başlamak işe yaramamış.';
            },
          ],
          [
            'Fiyat birden fırlamıyor',
            T => {
              let on = 0;
              for (let h = 2; h <= 20; h++) {
                const [, , c] = kur(T, { homes: h, people: h * 2 }),
                  f = c('home_cost');
                if (h > 2 && f > Math.max(1, on) * 2.5 + 1e-9)
                  return (
                    h +
                    ' evi olan köye sıradaki ev ' +
                    tam(f) +
                    ' odun, bir önceki ' +
                    tam(on) +
                    ' odundu. Oyuncu birden duvara çarpar. Fiyat yavaş yavaş artsın.'
                  );
                on = f;
              }
              return true;
            },
          ],
          [
            'Köy büyümeye devam ediyor',
            T => {
              const [a] = I2(T);
              return a.kisi >= 12 ? true : 'Arkadaki köy 30 günde ancak ' + a.kisi + ' kişi oldu.';
            },
          ],
        ],
      },
    ],
    oyun: "Monopoly'de erken otel kuran oyuncu her turda daha çok kira toplar. Öbürlerinin işi gittikçe zorlaşır.",
    fikir: `Bu da bir döngü ama yukarı doğru. Öndeki daha da öne geçiyor. Oyuncuya kendini güçlü hissettirir, o yüzden tamamen kaldırma. Ama hiç sınır koymazsan kimin kazanacağı çok erken belli olabilir.

Kendini büyüten döngüye **pozitif**, dengeleyen döngüye **negatif** geri besleme denir. Buradaki "pozitif", iyi demek değil. Senin gittikçe pahalanan evin negatif geri besleme.`,
    kaynak: [K_KARTOPU, K_DONGU],
    vis: { kind: 'koloni', tablo: 'iki' },
    q: {
      c: [
        `func _ready():
	var a = 1
	var b = 10
	for day in 5:
		a *= 2
		b += 3
	print(a, " ", b)`,
        ['32 25', '10 25', '32 13'],
        `İki katına çıkan 1, beş günde sabit artan 10'u geçti. Kartopu küçük başlar.`,
      ],
      h: [
        `func cost(homes):
	return 5 + homes

func _ready():
	var wood = 30
	var homes = 1
	while wood >= cost(homes):
		wood -= cost(1)
		homes += 1
	print(homes, " ", wood)`,
        8,
        '\t\twood -= cost(homes)',
        '5 0',
        `Tabelada artan fiyat yazıyor ama kasadan hep ilk evin fiyatı çıkıyordu. Fren takılı görünüyor, tutmuyor.`,
      ],
      k: [
        "`item_chance(place)`: yarışta birinci 10, ikinci 20, üçüncü 30... diye artan şans alsın ama hiç kimse 60'ı geçmesin.",
        `func item_chance(place):
	return 10`,
        `func item_chance(place):
	return min(60, place * 10)`,
        [
          ['item_chance(1)', '10'],
          ['item_chance(4)', '40'],
          ['item_chance(9)', '60'],
        ],
      ],
    },
  });

  /* ================= 4) OTUZ GÜN ================= */
  const L4 = o =>
    KOD({
      H: o.H,
      F: o.F,
      P: o.P,
      S: o.S,
      fiyat: o.fiyat || 'return 6',
      guc: '\treturn max(0.5, 1.0 - float(hungry) / people)',
      yerles: `\tif hungry > 0:\n\t\t${o.git || 'people -= 1'}\n\telif people < homes * 2:\n\t\tpeople += 1`,
    });
  TASARIM('koloniotuz', 'Otuz gün', {
    ch: 'c',
    k: `Oyunun dengesini anlamak için onu farklı oyunculara oynatırsın. Hepsi aynı sonucu alıyorsa kararların önemi yoktur.

Üç dersin kuralları da bu köyde. 30 gün dayanan kazanır, nüfus 2'ye düşerse köy dağılır.

Tabloda dört oyuncu var. Her biri 60 ayrı havada oynuyor:

- **Ezberci:** ne olursa olsun yarısını tarlaya yollar.
- **Günü kurtaran:** sadece bugünü doyuracak kadar çiftçi yollar.
- **Tedbirli:** ambarda günlerce yetecek yemek olmadan ev kurmaz.
- **Havaya bakan:** yarın fırtına varsa bugünden hazırlanır.

[[ceil(x)]] sayıyı yukarı yuvarlar, [[ceil(3 / 2.0)]] 2 eder.`,
    b: L4({ H: 3, F: 30, P: 0.1, S: 1 }),
    g: `Şu an dördü de 30 günü kolayca çıkarıyor ve köyleri birbirine benziyor. Nasıl oynadıkları fark etmiyor.

Sayıları ve kuralları değiştir, dördü farklı sonuç alsın:

- **Ezberci** köylerinin en çok %45'ini ayakta tutsun.
- **Günü kurtaran** en çok %50'sini.
- **Havaya bakan** en az %75'ini tutsun, oyun adil kalsın.
- **Tedbirli** en az havaya bakan kadar güvende olsun ama köyü daha küçük kalsın. Havaya bakanın köyü en az %20 büyük olsun.

Tek bir doğru cevap yok. Hangi köyü yönetmek istersen onu kur.`,
    z: L4({ H: 2, F: 8, P: 0.25, S: 0, git: 'people -= ceil(hungry / 2.0)' }),
    i: [
      'Önce oyunu zorlaştır. Fırtına daha sık gelsin, fırtına günü hiç hasat çıkmasın. Her değişiklikten sonra tabloya bak.',
      'Ezberci hâlâ rahatsa tarla fazla yemek veriyor. [[HARVEST]] 2 olsun, köyün yarısı ancak köyü doyurabilsin.',
      'Günü kurtaran hâlâ rahatsa açlığın bedeli az. [[settle]] içinde aç kalınan gün köyden daha çok kişi gitsin.',
    ],
    t: [
      [
        'Ezberci çoğunlukla batıyor',
        T => {
          const r = D4(T).yari;
          return r.sag <= 0.45
            ? true
            : 'Ezberci köylerin ' + yz(r.sag) + ' kadarını ayakta tuttu. Havaya bakmadan da oluyormuş.';
        },
      ],
      [
        'Yarını düşünmeyen de batıyor',
        T => {
          const r = D4(T).atilgan;
          return r.sag <= 0.5
            ? true
            : 'Günü kurtaran köylerin ' + yz(r.sag) + ' kadarını ayakta tuttu. Hazırlıksız yakalanmak ucuza geliyor.';
        },
      ],
      [
        'Havaya bakan kurtuluyor',
        T => {
          const r = D4(T).bakan;
          return r.sag >= 0.75
            ? true
            : 'Havaya bakan bile köylerin sadece ' + yz(r.sag) + ' kadarını kurtarabildi. Fazla acımasız.';
        },
      ],
      [
        'Güven ile büyüme ayrı yerlerde',
        T => {
          const { bakan: b, tedbirli: t } = D4(T);
          return t.sag < b.sag
            ? 'Tedbirli ' + yz(t.sag) + ', havaya bakan ' + yz(b.sag) + ' ayakta kaldı. Tedbirin bir karşılığı olmalı.'
            : b.kisi < t.kisi * 1.2
              ? 'Havaya bakanın köyü ' +
                v1(b.kisi) +
                ', tedbirlininki ' +
                v1(t.kisi) +
                ' kişi. Risk alana bir şey kalmıyor.'
              : true;
        },
      ],
    ],
    oyun: "Frostpunk'ta kömür biriktirmek de keşfe adam yollamak da doğru olabilir. Yaklaşan soğuğa bakıp seçersin.",
    fikir: `Artık bu köyü oynamanın iki iyi yolu var. Tedbirli daha az kaybediyor, havaya bakan daha büyük bir köy kuruyor. Hangisini istediğine oyuncu karar veriyor.

Tek bir puan olsaydı yollardan biri hep daha iyi çıkardı. Kendi oyununda da birkaç şeyi ayrı ayrı ölç. Bütün botlar aynı sonucu alıyorsa oyuncunun kararları bir şey değiştirmiyordur.`,
    kaynak: [K_CATLAK, K_DONGU],
    vis: {
      kind: 'koloni',
      tablo: 'dort',
      ayar: [
        { ad: 'HARVEST', etiket: 'Bir çiftçinin hasadı', min: 1, max: 5, adim: 1 },
        { ad: 'STORM_HARVEST', etiket: 'Fırtına günü hasat', min: 0, max: 3, adim: 1 },
        { ad: 'STORM_CHANCE', etiket: 'Fırtına ihtimali', min: 0, max: 0.6, adim: 0.05 },
      ],
    },
    q: {
      c: [
        `func _ready():
	var food = 10
	for storm in [false, true, true]:
		if not storm:
			food += 6
		food -= 4
	print(food)`,
        ['4', '10', '-2'],
        `İlk gün 2 artar, 12 olur. İki fırtına günü 4'er götürür, 4 kalır.`,
      ],
      h: [
        `func plan(food, people, storm):
	if storm and food > people * 2:
		return "tarla"
	return "odun"

func _ready():
	print(plan(5, 6, true))
	print(plan(50, 6, true))`,
        2,
        '\tif storm and food < people * 2:',
        'tarla\nodun',
        `Fırtına gelirken ambarı dolu köy tarlaya koşuyor, boş köy odun kesiyordu. Karşılaştırma ters.`,
      ],
      k: [
        '`days_left(food, people)`: ambar kaç tam gün yeter? Köyde kimse yoksa 0 döndür.',
        `func days_left(food, people):
	return food`,
        `func days_left(food, people):
	if people <= 0:
		return 0
	return food / people`,
        [
          ['days_left(20, 6)', '3'],
          ['days_left(5, 6)', '0'],
          ['days_left(9, 0)', '0'],
        ],
      ],
    },
  });
  root.LESSONS.find(l => l.id === 'kolonidongu').ayri =
    true; /* ikinci adım birincinin 'hepsi açsa 0.0' kuralını değiştiriyor */
  Object.assign(root.KOLONI, { L4, L3, L2, EV });
})(typeof window !== 'undefined' ? window : globalThis);
