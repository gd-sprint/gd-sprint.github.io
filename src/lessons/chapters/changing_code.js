/* changing_code.js — değişen istek ve devralınan kod: canta, cantaistek (oyun sistemleri), devral, sessizhata (kod okuma).
   CANTA: rastgele hamleleri hem öğrencinin koduyla hem doğru modelle oynar, ilk ayrıldıkları yeri söyler.
   AVCI: öğrencinin yazdığı check() fonksiyonunu doğru ve bozuk sürümlerin üstünde çalıştırır. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    TASARIM = root.TASARIM;
  const K_FOWLER = [
    'Martin Fowler, "Self Testing Code" (İngilizce)',
    'https://martinfowler.com/bliki/SelfTestingCode.html',
  ];
  const K_FEATHERS = [
    'Michael Feathers, "Characterization Testing" (İngilizce)',
    'https://michaelfeathers.silvrback.com/characterization-testing',
  ];
  const K_REVIEW = [
    'Google, "What to look for in a code review" (İngilizce)',
    'https://google.github.io/eng-practices/review/reviewer/looking-for.html',
  ];
  const K_WILLISON = [
    'Simon Willison, "Hallucinations in code" (İngilizce)',
    'https://simonwillison.net/2025/Mar/2/hallucinations-in-code/',
  ];
  const K_GODOT = [
    'Godot belgeleri, GDScript (İngilizce)',
    'https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html',
  ];

  /* ================= ÇANTA ================= */
  const ESYA = ['potion', 'sword', 'key', 'gem'],
    AD = { potion: 'iksir', sword: 'kılıç', key: 'anahtar', gem: 'elmas', shield: 'kalkan', hammer: 'çekiç' },
    FIYAT = { potion: 5, sword: 40, key: 0, gem: 25, shield: 30, hammer: 0 };
  const zar = t => k => {
    t = (t * 48271) % 2147483647;
    return t % k;
  };
  const yeni = src => {
    const G = root.MADEN.oyun(src),
      o = G.yeni();
    for (const f of ['add', 'remove', 'count', 'used'])
      if (!G.cls.funcs.has(f)) throw new GD.GDError(f + ' fonksiyonu silinmiş, oyun onu çağırıyor.');
    return {
      G,
      o,
      cal: (f, ...a) => G.cal(o, f, a),
      var_: f => G.cls.funcs.has(f),
      stack: /^const[ \t]+STACK\b/m.test(src) ? G.sabit('STACK') : 1,
      goz: G.sabit('SLOTS'),
    };
  };
  const say = (c, e) => N(c.cal('count', e)),
    dolu = c => N(c.cal('used'));
  /* doğru çanta */
  function model(goz, stack) {
    const b = {},
      s = {};
    let altin = 0;
    const n = e => b[e] || 0,
      used = () => Object.values(b).reduce((t, x) => t + Math.ceil(x / stack), 0);
    const M = {
      n,
      used,
      sandik: e => s[e] || 0,
      altin: () => altin,
      add: e => {
        b[e] = n(e) + 1;
        if (used() > goz) {
          b[e]--;
          return false;
        }
        return true;
      },
      remove: e => (n(e) ? (b[e]--, true) : false),
      store: e => {
        const k = n(e);
        s[e] = (s[e] || 0) + k;
        b[e] = 0;
        return k;
      },
      take: e => (s[e] && M.add(e) ? (s[e]--, true) : false),
      sell: e => (FIYAT[e] && n(e) ? (b[e]--, (altin += FIYAT[e]), true) : false),
      trade: (g, a) => {
        if (!M.remove(g)) return false;
        if (M.add(a)) return true;
        b[g]++;
        return false;
      },
    };
    return M;
  }
  /* hamleler: hangi fonksiyonlar oynansın. tekli: aynı eşyadan en fazla bir tane */
  function kiyasla(src, hamleler, tekli) {
    const esya = Object.keys(FIYAT);
    for (let t = 1; t <= 4; t++) {
      const c = yeni(src),
        m = model(c.goz, tekli ? 1 : c.stack),
        r = zar(t * 7919),
        son = [];
      for (let i = 0; i < 160; i++) {
        const h = hamleler[r(hamleler.length)],
          e = esya[r(esya.length)],
          f = esya[r(esya.length)];
        if (tekli && h === 'add' && m.n(e)) continue;
        const arg = h === 'trade' ? [e, f] : [e];
        const bek = m[h](...arg),
          ol = c.cal(h, ...arg),
          hx = h + '(' + arg.map(x => '"' + x + '"').join(', ') + ')';
        son.push(hx);
        if (son.length > 3) son.shift();
        const yer = i ? 'Şu hamlelerden sonra: ' + son.join(', ') + '. ' : hx + ' çağrıldı. ';
        if (h === 'store' ? N(ol) !== bek : GD.truthy(ol) !== bek)
          return (
            yer +
            'Son hamle ' +
            (h === 'store' ? bek : bek ? 'true' : 'false') +
            ' döndürmeliydi, ' +
            (ol === null ? 'hiçbir şey' : typeof ol === 'boolean' ? ol : N(ol)) +
            ' döndü.'
          );
        for (const x of esya) {
          const s = say(c, x);
          if (s !== m.n(x)) return yer + 'Çantada ' + m.n(x) + ' ' + AD[x] + ' olmalıydı, count ' + s + ' diyor.';
          if (c.var_('chest_count') && hamleler.includes('store')) {
            const q = N(c.cal('chest_count', x));
            if (q !== m.sandik(x)) return yer + 'Sandıkta ' + m.sandik(x) + ' ' + AD[x] + ' olmalıydı, ' + q + ' var.';
          }
        }
        if (dolu(c) !== m.used()) return yer + m.used() + ' göz dolu olmalıydı, used ' + dolu(c) + ' diyor.';
        if (hamleler.includes('sell') && c.G.al(c.o, 'gold') !== m.altin())
          return yer + 'Kesede ' + m.altin() + ' altın olmalıydı, ' + c.G.al(c.o, 'gold') + ' var.';
      }
    }
    return true;
  }
  const doldur = c => {
    for (const e of ESYA.slice(0, c.goz)) c.cal('add', e);
  };
  /* çantanın sözleri: [başlık, denetim, hangi fonksiyonlar varsa] */
  const SOZ = [
    [
      'Eklenen eşya çantada duruyor',
      c => {
        const r = c.cal('add', 'potion');
        return !GD.truthy(r)
          ? 'Boş çantaya iksir girmedi ya da add true döndürmedi.'
          : say(c, 'potion') !== 1
            ? 'Bir iksir ekledim, count ' + say(c, 'potion') + ' dedi.'
            : dolu(c) !== 1
              ? 'Bir göz dolu olmalıydı, used ' + dolu(c) + ' dedi.'
              : true;
      },
    ],
    [
      'Dolu çantaya yeni eşya girmiyor',
      c => {
        doldur(c);
        const r = c.cal('add', 'hammer');
        return r === null
          ? 'add bir şey döndürmedi, false demeliydi.'
          : GD.truthy(r) || say(c, 'hammer')
            ? 'Çanta doluydu, çekiç yine de girdi.'
            : dolu(c) === c.goz
              ? true
              : 'Dolu çantada used ' + dolu(c) + ' dedi.';
      },
    ],
    [
      'Olmayan eşya çıkarılamıyor',
      c => {
        c.cal('add', 'key');
        const r = c.cal('remove', 'gem');
        return r === null
          ? 'remove bir şey döndürmedi, false demeliydi.'
          : GD.truthy(r)
            ? 'Çantada elmas yoktu, remove yine de true dedi.'
            : say(c, 'key') === 1 && say(c, 'gem') === 0
              ? true
              : 'Elmas çıkarmaya çalışınca çanta değişti.';
      },
    ],
    [
      'Çıkarınca yer açılıyor',
      c => {
        doldur(c);
        const r = c.cal('remove', 'sword');
        return !GD.truthy(r) || say(c, 'sword')
          ? 'Kılıcı çıkardım ama hâlâ çantada ya da remove true demedi.'
          : GD.truthy(c.cal('add', 'hammer'))
            ? true
            : 'Kılıç gitti ama yerine çekiç sığmadı.';
      },
    ],
  ];
  const sozler = src =>
    SOZ.map(([ad, f]) => {
      let r;
      try {
        r = f(yeni(src));
      } catch (e) {
        r = e.message;
      }
      return [ad, r];
    });
  root.CANTA = { yeni, model, kiyasla, sozler, ESYA, AD, FIYAT, say, dolu };

  const BAS1 = `extends Node

const SLOTS = 4
`;
  const C0 =
    BAS1 +
    `
var bag = []

func count(item):
	return bag.count(item)

func used():
	return bag.size()

func add(item):
	pass

func remove(item):
	pass
`;
  const C1 = C0.replace(
    'func add(item):\n\tpass',
    'func add(item):\n\tif used() >= SLOTS:\n\t\treturn false\n\tbag.append(item)\n\treturn true',
  ).replace(
    'func remove(item):\n\tpass',
    'func remove(item):\n\tif not bag.has(item):\n\t\treturn false\n\tbag.erase(item)\n\treturn true',
  );
  const GOVDE = `
var bag = {}

func count(item):
	return bag.get(item, 0)

func used():
	var total = 0
	for item in bag:
		total += int(ceil(float(bag[item]) / STACK))
	return total

func add(item):
	bag[item] = count(item) + 1
	if used() > SLOTS:
		bag[item] -= 1
		return false
	return true

func remove(item):
	if count(item) == 0:
		return false
	bag[item] -= 1
	return true
`;
  const C2 = BAS1 + 'const STACK = 5\n' + GOVDE;
  const soz = i => [SOZ[i][0], T => SOZ[i][1](yeni(T.src))];
  TASARIM('canta', 'Çantanın sözü', {
    ch: 'b',
    k: `**Arayüz** (interface), bir kodun dışarıya verdiği fonksiyonlardır. Oyunun geri kalanı çantanın içini bilmez, sadece şu dört fonksiyonu çağırır:

- [[add(item)]]: eşya sığarsa ekler ve [[true]] verir, sığmazsa [[false]].
- [[remove(item)]]: bir tane çıkarır ve [[true]] verir. Eşya yoksa [[false]].
- [[count(item)]]: o eşyadan kaç tane var?
- [[used()]]: kaç göz dolu?

Bu dört fonksiyon aynı cevapları verdikçe çantanın içini istediğin gibi değiştirebilirsin. Sahnenin altındaki listede hangilerinin doğru çalıştığını görürsün.

İşine yarayacak birkaç şey:

- Dizide [[has(x)]] var mı diye bakar, [[erase(x)]] ilk bulduğunu siler.
- Sözlükte [[get(x, 0)]] değeri verir, yoksa 0.`,
    b: C0,
    adim: [
      {
        b: 'Dört gözlü çanta',
        g: `Oyuncu yerden eşya topluyor ama çantada hiçbir şey kalmıyor. [[add]] ve [[remove]] fonksiyonlarını yaz.

Her eşya bir göz kaplıyor. Çantada [[SLOTS]] göz var.`,
        i: [
          'Eklemeden önce boş göz var mı diye bak.',
          '[[used() >= SLOTS]] ise [[return false]]. Değilse ekle ve [[return true]].',
          '[[remove]] için önce [[bag.has(item)]] ile bak, sonra [[bag.erase(item)]].',
        ],
        z: C1,
        t: [
          soz(0),
          soz(1),
          soz(2),
          soz(3),
          ['Rastgele yağmacı da şaşırtamıyor', T => kiyasla(T.src, ['add', 'remove'], true)],
        ],
      },
      {
        b: 'İksirler üst üste',
        g: `Oyuncular şikâyet ediyor: "Dört iksir aldım, çanta doldu!"

- En üste [[const STACK = 5]] yaz. Aynı eşyadan 5 tanesi tek göze sığsın, altıncısı yeni göz açsın.
- Fazladan göz kaplanmasın. 7 iksirin 2'sini içen oyuncunun iksirleri tek gözde kalsın.

Çantanın içini baştan yazabilirsin. Ama ilk adımdaki kurallar yine çalışsın: dolu çantaya eşya girmesin, olmayan eşya çıkmasın.`,
        i: [
          'Her eşyayı ayrı ayrı saklamak zorunda mısın? Kaç tane olduğunu bilsen gözleri hesaplayabilirsin.',
          '[[bag]] bir sözlük olsun: [[{"potion": 7}]]. Bir eşyanın kaç göz kapladığını bulmak için sayısını [[STACK]]\'e böl, yukarı yuvarla.',
          '[[used]] için [[total += int(ceil(float(bag[item]) / STACK))]]. [[add]] içinde önce bir artır. [[used() > SLOTS]] olduysa geri al ve [[false]] ver.',
        ],
        z: C2,
        t: [
          [
            'Beş iksir tek göz',
            T => {
              const c = yeni(T.src);
              if (c.stack !== 5) return 'const STACK = 5 satırı lazım.';
              for (let i = 0; i < 5; i++) c.cal('add', 'potion');
              const a = dolu(c);
              c.cal('add', 'potion');
              return a !== 1
                ? '5 iksir ' + a + ' göz tuttu, 1 olmalıydı.'
                : dolu(c) !== 2
                  ? '6 iksir ' + dolu(c) + ' göz tuttu, 2 olmalıydı.'
                  : say(c, 'potion') === 6
                    ? true
                    : '6 iksir ekledim, count ' + say(c, 'potion') + ' dedi.';
            },
          ],
          [
            'Dolu çantada yarım yığına ekleniyor',
            T => {
              const c = yeni(T.src);
              doldur(c);
              return GD.truthy(c.cal('add', 'potion')) && say(c, 'potion') === 2
                ? true
                : 'Dört göz de doluydu ama iksir gözünde 4 kişilik yer vardı. İkinci iksir girmedi.';
            },
          ],
          [
            'İçilen iksir boş göz bırakmıyor',
            T => {
              const c = yeni(T.src);
              for (let i = 0; i < 7; i++) c.cal('add', 'potion');
              c.cal('remove', 'potion');
              c.cal('remove', 'potion');
              return dolu(c) === 1 ? true : "7 iksirden 2'si içildi, kalan 5 iksir " + dolu(c) + ' göz tutuyor.';
            },
          ],
          ['600 hamlelik yağmacı', T => kiyasla(T.src, ['add', 'add', 'remove'])],
        ],
      },
    ],
    oyun: "Minecraft'ta 64 taş tek göze sığar ama her kılıç ayrı bir göz ister.",
    fikir: `Çantanın içini baştan yazdın ama oyunun geri kalanında tek satır değişmedi. Çünkü hepsi sadece bu dört fonksiyonu çağırıyordu.

Oyun yaparken istekler hep değişir. Yeni bir şey eklerken eskisini bozarsan bunu sana ilk eski testler gösterir. O yüzden onları silme.`,
    kaynak: [K_FOWLER, K_FEATHERS],
    vis: { kind: 'canta' },
    q: {
      c: [
        `func used(count, stack):
	return int(ceil(float(count) / stack))

func _ready():
	print(used(5, 5), " ", used(6, 5), " ", used(0, 5))`,
        ['1 2 0', '1 1 0', '1 2 1'],
        `Altıncı eşya yeni bir göz açar. Hiç eşya yoksa göz de tutulmaz.`,
      ],
      h: [
        `var bag = []

func add(item):
	if bag.size() > 2:
		return false
	bag.append(item)
	return true

func _ready():
	for i in 4:
		add("key")
	print(bag.size())`,
        4,
        '\tif bag.size() >= 2:',
        '2',
        `İki gözlü çantaya üç anahtar girdi. Kontrol ancak sınır aşıldıktan sonra "dolu" diyordu.`,
      ],
      k: [
        '`slots_needed(counts, stack)`: `counts` her eşyanın sayısını tutan bir dizi. Toplam kaç göz gerektiğini döndür.',
        `func slots_needed(counts, stack):
	return counts.size()`,
        `func slots_needed(counts, stack):
	var total = 0
	for c in counts:
		total += int(ceil(float(c) / stack))
	return total`,
        [
          ['slots_needed([5, 1], 5)', '2'],
          ['slots_needed([11, 0, 3], 5)', '4'],
          ['slots_needed([], 5)', '0'],
        ],
      ],
    },
  });

  /* ================= 2) BİR İSTEK DAHA ================= */
  const EK = o =>
    BAS1 +
    `const STACK = 5
const PRICES = {"potion": 5, "sword": 40, "gem": 25, "shield": 30}
` +
    GOVDE.replace('var bag = {}\n', 'var bag = {}\nvar chest = {}\nvar gold = 0\n') +
    `
func chest_count(item):
	return chest.get(item, 0)

func store(item):
${o.store || '\tpass'}

func take(item):
${o.take || '\tpass'}

func sell(item):
${o.sell || '\tpass'}

func trade(give, get):
${o.trade || '\tpass'}
`;
  const ST = '\tvar moved = count(item)\n\tchest[item] = chest_count(item) + moved\n\tbag[item] = 0\n\treturn moved',
    TK =
      '\tif chest_count(item) == 0:\n\t\treturn false\n\tif not add(item):\n\t\treturn false\n\tchest[item] -= 1\n\treturn true';
  const SL =
      '\tif not PRICES.has(item):\n\t\treturn false\n\tif not remove(item):\n\t\treturn false\n\tgold += PRICES[item]\n\treturn true',
    TR = '\tif not remove(give):\n\t\treturn false\n\tif not add(get):\n\t\tadd(give)\n\t\treturn false\n\treturn true';
  TASARIM('cantaistek', 'Bir istek daha', {
    ch: 'b',
    k: `Bir işin iki parçası varsa **ya ikisi de olmalı ya hiçbiri**. Yarısı olup yarısı olmazsa eşya kaybolur ya da çoğalır.

Bu derste oyuncular üç yeni şey istiyor: sandık, tezgâh ve takas. Üçü de aynı çantayı kullanacak.

[[add]], [[remove]], [[count]] ve [[used]] hazır, çantanın kurallarını onlar biliyor. Yeni fonksiyonlarında [[bag]]'i doğrudan değiştirme, bu fonksiyonları çağır.`,
    b: EK({}),
    adim: [
      {
        b: 'Sandık',
        g: `Evdeki sandığa istediğin kadar eşya sığıyor. İki fonksiyon yaz:

- [[store(item)]]: çantadaki o eşyanın **hepsini** sandığa taşısın ve kaç tane taşıdığını versin.
- [[take(item)]]: sandıktan çantaya **bir tane** alsın ve [[true]] versin. Sandıkta yoksa ya da çanta doluysa hiçbir şey değişmesin, [[false]] versin.`,
        i: [
          'Sandık da bir sözlük. [[chest_count(item)]] orada kaç tane olduğunu söylüyor.',
          '[[take]] için önce çantaya eklemeyi dene. Sığmadıysa sandığa dokunma.',
          '[[if not add(item):]] altına [[return false]] yaz. Sonra [[chest[item] -= 1]].',
        ],
        z: EK({ store: ST, take: TK }),
        t: [
          [
            'Sandığa taşıma',
            T => {
              const c = yeni(T.src);
              for (let i = 0; i < 7; i++) c.cal('add', 'potion');
              const r = c.cal('store', 'potion');
              return say(c, 'potion') !== 0
                ? 'Taşıdıktan sonra çantada ' + say(c, 'potion') + ' iksir kaldı.'
                : N(c.cal('chest_count', 'potion')) !== 7
                  ? '7 iksir taşınmalıydı, sandıkta ' + N(c.cal('chest_count', 'potion')) + ' var.'
                  : r !== null && N(r) === 7
                    ? true
                    : 'store taşınan sayıyı, yani 7 döndürmeliydi.';
            },
          ],
          [
            'Dolu çanta sandıktakini yutmuyor',
            T => {
              const c = yeni(T.src);
              c.cal('add', 'hammer');
              c.cal('store', 'hammer');
              doldur(c);
              const r = c.cal('take', 'hammer'),
                s = N(c.cal('chest_count', 'hammer'));
              return s !== 1
                ? 'Çanta doluydu, çekiç çantaya girmedi ama sandıktan da gitti. Oyuncu az önce çekicini kaybetti.'
                : r === null || GD.truthy(r)
                  ? 'take false döndürmeliydi.'
                  : true;
            },
          ],
          [
            'Eski sözler duruyor',
            T => {
              const k = sozler(T.src).find(x => x[1] !== true);
              return k ? k[0] + ': ' + k[1] : true;
            },
          ],
          ['Sandıklı yağmacı', T => kiyasla(T.src, ['add', 'add', 'remove', 'store', 'take', 'take'])],
        ],
      },
      {
        b: 'Tezgâh',
        g: `Köye bir tüccar geldi! [[sell(item)]] fonksiyonunu yaz:

- Çantadan bir tane çıkarsın, [[gold]] fiyatı kadar artsın, [[true]] versin.
- [[PRICES]] içinde olmayan eşya satılmasın. Yoksa oyuncu tek anahtarını satar ve kapıyı açamaz.
- Satış olmadıysa hiçbir şey değişmesin, [[false]] versin.`,
        i: [
          'İki şeye bak: bu eşya satılıyor mu, oyuncuda var mı?',
          '[[PRICES.has(item)]] ilkini söyler. İkincisi için [[remove(item)]] yeter, eşya yoksa [[false]] verir.',
          'Altını en son ekle: [[gold += PRICES[item]]].',
        ],
        z: EK({ store: ST, take: TK, sell: SL }),
        t: [
          [
            'Satınca altın geliyor',
            T => {
              const c = yeni(T.src);
              c.cal('add', 'gem');
              const r = c.cal('sell', 'gem');
              return c.G.al(c.o, 'gold') !== 25
                ? 'Elmas 25 altın eder, kesede ' + c.G.al(c.o, 'gold') + ' var.'
                : say(c, 'gem')
                  ? 'Elmas satıldı ama hâlâ çantada.'
                  : GD.truthy(r)
                    ? true
                    : 'sell true döndürmeliydi.';
            },
          ],
          [
            'Anahtar satılmıyor',
            T => {
              const c = yeni(T.src);
              c.cal('add', 'key');
              const r = c.cal('sell', 'key');
              return say(c, 'key') === 1 && c.G.al(c.o, 'gold') === 0 && !GD.truthy(r)
                ? true
                : 'Anahtar tezgâhta gitti. Oyuncu artık kapıyı açamaz.';
            },
          ],
          [
            'Olmayan eşya satılmıyor',
            T => {
              const c = yeni(T.src);
              c.cal('sell', 'sword');
              return c.G.al(c.o, 'gold') === 0
                ? true
                : 'Çantada kılıç yoktu, yine de ' + c.G.al(c.o, 'gold') + ' altın geldi.';
            },
          ],
          ['Satan yağmacı', T => kiyasla(T.src, ['add', 'add', 'add', 'remove', 'store', 'take', 'sell'])],
        ],
      },
      {
        b: 'Takas',
        g: `Tüccar takas da yapıyor. [[trade(give, get)]] fonksiyonunu yaz:

- [[give]] çantadan çıksın, [[get]] girsin, [[true]] versin.
- Oyuncuda verecek eşya yoksa ya da yeni eşya sığmıyorsa **hiçbir şey** değişmesin, [[false]] versin.

Dikkat: Çanta doluyken takas bazen olur, bazen olmaz.`,
        i: [
          'Çanta doluyken tek kılıcını verirsen bir göz açılır. İki iksirinden birini verirsen açılmaz.',
          'Önce eşyayı çıkar, sonra yenisini eklemeyi dene. Sığmadıysa verdiğini geri koyman lazım.',
          '[[if not add(get):]] altına önce [[add(give)]], sonra [[return false]] yaz.',
        ],
        z: EK({ store: ST, take: TK, sell: SL, trade: TR }),
        t: [
          [
            'Dolu çantada tek eşya değişiyor',
            T => {
              const c = yeni(T.src);
              doldur(c);
              const r = c.cal('trade', 'sword', 'hammer');
              return say(c, 'hammer') === 1 && say(c, 'sword') === 0 && GD.truthy(r)
                ? true
                : 'Kılıç gidince bir göz açılıyordu. Çekiç ona sığmalıydı.';
            },
          ],
          [
            'Sığmayan takas geri alınıyor',
            T => {
              const c = yeni(T.src);
              doldur(c);
              c.cal('add', 'potion');
              const r = c.cal('trade', 'potion', 'hammer');
              return say(c, 'potion') !== 2
                ? '2 iksirden biri verildi, çekiç sığmadı. Oyuncunun elinde ' +
                    say(c, 'potion') +
                    ' iksir kaldı, tüccar kaçtı.'
                : say(c, 'hammer') || GD.truthy(r)
                  ? 'Çekiç sığmazdı ama takas oldu denildi.'
                  : true;
            },
          ],
          [
            'Verecek şeyi olmayan alamıyor',
            T => {
              const c = yeni(T.src);
              const r = c.cal('trade', 'sword', 'gem');
              return say(c, 'gem') === 0 && !GD.truthy(r) ? true : 'Oyuncunun kılıcı yoktu ama elması kaptı.';
            },
          ],
          [
            'Her şeyi deneyen yağmacı',
            T => kiyasla(T.src, ['add', 'add', 'add', 'remove', 'store', 'take', 'sell', 'trade', 'trade']),
          ],
        ],
      },
    ],
    oyun: 'Çevrimiçi oyunlardaki eşya kopyalama hilelerinin çoğu yarım kalan bir takastan çıkar.',
    fikir: `Üç yeni şey ekledin ama çantanın kuralları hiç değişmedi. "Çanta dolu mu?" sorusuna hâlâ tek bir fonksiyon cevap veriyor.

Yağmacı testi yüzlerce rastgele hamle yapıyor ve her seferinde eşyaları sayıyor. Kendi oyununda da toplamı say. Eşya ya da para kendiliğinden artıyorsa bir iş yarım kalmıştır.`,
    kaynak: [K_FOWLER, K_REVIEW],
    vis: { kind: 'canta' },
    q: {
      c: [
        `var chest = 1
var room = 0

func take():
	if room == 0:
		return false
	chest -= 1
	return true

func _ready():
	print(take(), " ", chest)`,
        ['false 1', 'true 0', 'false 0'],
        `Yer yoktu, fonksiyon sandığa dokunmadan döndü. Eşya yerinde duruyor.`,
      ],
      h: [
        `var gold = 10
var potions = 0

func buy(price):
	if gold < 0:
		return false
	gold -= price
	potions += 1
	return true

func _ready():
	print(buy(30), " ", gold)`,
        5,
        '\tif gold < price:',
        'false 10',
        `Fiyata değil, sadece kesenin eksi olup olmadığına bakıyordu. 10 altını olan 30'luk iksiri veresiye aldı.`,
      ],
      k: [
        '`transfer(from, to, amount)`: iki kasanın yeni halini `[from, to]` olarak döndür. `from` yetmiyorsa ikisi de aynı kalsın.',
        `func transfer(from, to, amount):
	return [from - amount, to + amount]`,
        `func transfer(from, to, amount):
	if from < amount:
		return [from, to]
	return [from - amount, to + amount]`,
        [
          ['transfer(10, 0, 4)', '[6, 4]'],
          ['transfer(10, 5, 10)', '[0, 15]'],
          ['transfer(3, 5, 4)', '[3, 5]'],
        ],
      ],
    },
  });
  root.CANTA.kod = { C0, C1, C2, EK, ST, TK, SL, TR };

  /* ================= DEVRALINAN KOD ================= */
  /* öğrencinin check() fonksiyonunu alıp başka bir modülün yanına koyar */
  function check(src) {
    const l = src.split('\n'),
      i = l.findIndex(x => /^func[ \t]+check[ \t]*\(/.test(x));
    if (i < 0) throw new GD.GDError('check() fonksiyonu silinmiş. Testini onun içine yaz.');
    let j = i + 1;
    while (j < l.length && (!l[j].trim() || /^[ \t]/.test(l[j]) || /^#/.test(l[j]))) j++;
    return l.slice(i, j).join('\n').trimEnd() + '\n';
  }
  const kosCheck = src => {
    const G = root.MADEN.oyun(src);
    return G.cal(G.yeni(), 'check');
  };
  /* döner: [[ad, 'yakaladi'|'kacti'|'gecti'|'yanlis', ipucu]] ; ilk satır doğru kod */
  function av(src, D) {
    const c = check(src),
      r = [];
    const d = kosCheck(D.dogru + '\n' + c);
    if (typeof d !== 'boolean') throw new GD.GDError('check() true ya da false döndürmeli.');
    r.push([
      'Doğru yazılmış sürüm',
      d ? 'gecti' : 'yanlis',
      'Testin sağlam kodu da bozuk sanıyor. Beklediğin sayıları sözlerle karşılaştır.',
    ]);
    for (const [ad, kod, ip] of D.bozuk) {
      let y;
      try {
        y = kosCheck(kod + '\n' + c) !== true;
      } catch (e) {
        y = true;
      }
      r.push([ad, y ? 'yakaladi' : 'kacti', ip]);
    }
    return r;
  }
  const avTest = (D, kac) => [
    [
      'Testin doğru kodu geçiriyor',
      T => {
        const r = av(T.src, D)[0];
        return r[1] === 'gecti' ? true : r[2];
      },
    ],
    kac === 1
      ? [
          'Testin devraldığın kodu yakalıyor',
          T => {
            const r = av(T.src, D)[1];
            return r[1] === 'yakaladi' ? true : 'check() bozuk koda da true dedi. Hata hâlâ saklanıyor.';
          },
        ]
      : [
          'Testin bütün hayaletleri yakalıyor',
          T => {
            const r = av(T.src, D).filter(x => x[1] === 'kacti');
            return r.length ? r.length + ' hayalet kaçtı. İlki için ipucu: ' + r[0][2] : true;
          },
        ],
  ];

  /* ---- 3) çalışıyor gibi ---- */
  const D1 = (olu, son, ekle) => `extends Node

const MAX_HP = 100

## İksir içen oyuncunun yeni canını döndürür.
## Can MAX_HP sayısını geçmez.
## Ölü oyuncu (canı 0) iksirle dirilmez.
func drink(hp, amount):
	if ${olu}:
		return 0
${ekle || ''}	return ${son}
`;
  const DO1 = D1('hp <= 0', 'min(hp + amount, MAX_HP)'),
    BZ1 = D1('hp < 0', 'min(hp + amount, MAX_HP)');
  const AV1 = {
    dogru: DO1,
    bozuk: [
      ['Devraldığın kod', BZ1, 'Üç sözden biri testinde hiç yok.'],
      ['1. hayalet', D1('hp <= 0', 'hp + amount'), "Canı 90 olan oyuncu 20'lik iksir içerse ne olmalı?"],
      [
        '2. hayalet',
        D1('hp <= 1', 'min(hp + amount, MAX_HP)'),
        'Tam sınırda duran oyuncuya bak. Son canıyla yaşayan ölü sayılır mı?',
      ],
      ['3. hayalet', D1('hp <= 0', 'min(hp + amount, MAX_HP - 1)'), 'Can çubuğu gerçekten ağzına kadar doluyor mu?'],
      ['4. hayalet', D1('hp <= 0', 'min(hp + 20, MAX_HP)'), 'Hep aynı boy iksirle deniyorsun. Büyük iksir ne yapıyor?'],
    ],
  };
  const CH1 = '\nfunc check():\n\treturn drink(50, 20) == 70\n',
    CH1a = '\nfunc check():\n\tif drink(50, 20) != 70:\n\t\treturn false\n\treturn drink(0, 20) == 0\n';
  const CH1b =
    '\nfunc check():\n\tif drink(50, 20) != 70:\n\t\treturn false\n\tif drink(0, 20) != 0:\n\t\treturn false\n\tif drink(1, 50) != 51:\n\t\treturn false\n\treturn drink(90, 20) == 100\n';
  TASARIM('devral', 'Çalışıyor gibi', {
    ch: 'r',
    k: `**Test**, kodun doğru çalışıp çalışmadığını kontrol eden koddur. Bu dersteki kodu yapay zekâ yazdı. Adlar güzel, hata mesajı da yok ama bir yeri yanlış!

[[##]] ile başlayan satırlar fonksiyonun ne yapması gerektiğini söylüyor. Kodu onlarla karşılaştırarak oku.

[[check()]] ise senin testin. İçinde [[drink]] fonksiyonunu dene. Sonuçlar doğruysa [[true]], biri yanlışsa [[false]] versin.

Uygulama senin testini birkaç farklı kodda çalıştıracak. Biri doğru, öbürleri bozuk. Testin doğru olana [[true]], bozuklara [[false]] demeli.`,
    b: BZ1 + CH1,
    adim: [
      {
        b: 'Hayaleti gör',
        g: `Şu anki test bu kod için "sorun yok" diyor. Ama var. Kodu **çalıştırmadan** önce üç kuralla karşılaştır. Hangisine uymuyor?

Sonra [[check()]] içine bu hatayı yakalayan bir satır ekle. [[drink]] fonksiyonunu **henüz düzeltme**.`,
        i: [
          'Üç kuraldan hangisi testte hiç denenmemiş?',
          '[["Ölü oyuncu (canı 0)"]] yazıyor. Can 0 iken kod ne yapıyor? [[<]] işaretine dikkat et.',
          'Canı 0 olan biri iksir içince canı kaç olmalı? Testte bunu dene ve sonucu karşılaştır.',
        ],
        z: BZ1 + CH1a,
        t: avTest(AV1, 1),
      },
      {
        b: 'Hepsini yakala',
        g: `Şimdi [[drink]] fonksiyonunu düzelt.

Sonra testini güçlendir. Bu kodun dört bozuk kopyası daha var ve nelerinin bozuk olduğunu söylemiyoruz. Testin yakalayamadığı olursa sahnede ipucunu görürsün. Hepsini yakala.`,
        i: [
          'Hatalar sınırlarda olur: 0, 1, tam dolu, dolmaya az kalmış.',
          'Bir kural için tek deneme yetmeyebilir. İksirin boyunu da değiştir.',
          'Canı 1 olanı, canı neredeyse dolu olanı ve küçük bir iksiri dene. Cevabın kaç olacağını önce kendin hesapla.',
        ],
        z: DO1 + CH1b,
        t: [
          [
            'drink sözlerini tutuyor',
            T => {
              const c = root.MADEN.oyun(T.src),
                o = c.yeni();
              for (const [h, a, b] of [
                [50, 20, 70],
                [0, 20, 0],
                [1, 50, 51],
                [90, 20, 100],
                [100, 5, 100],
                [80, 20, 100],
                [-5, 20, 0],
              ]) {
                const r = N(c.cal(o, 'drink', [h, a]));
                if (r !== b) return 'drink(' + h + ', ' + a + ') ' + b + ' vermeliydi, ' + r + ' verdi.';
              }
              return true;
            },
          ],
          ...avTest(AV1, 5),
        ],
      },
    ],
    oyun: '"Canım 0 ama hâlâ yürüyorum" hatası genelde tek bir eşittir işaretinden çıkar.',
    fikir: `Simon Willison bunu şöyle anlatıyor: yapay zekânın uydurduğu bir fonksiyon hemen hata verir, onu kolayca görürsün. Asıl tehlikelisi, hata vermeden yanlış çalışan koddur.

Testinde hep sınırları dene: sıfır, bir, tam dolu. Testin işe yarıyor mu diye merak ediyorsan onu bozuk bir kodda çalıştır. Hatayı yakalamıyorsa test eksiktir.`,
    kaynak: [K_WILLISON, K_REVIEW, K_FOWLER],
    vis: { kind: 'avci', av: 'devral' },
    q: {
      c: [
        `func is_dead(hp):
	return hp < 0

func _ready():
	print(is_dead(-5), " ", is_dead(0), " ", is_dead(5))`,
        ['true false false', 'true true false', 'false false true'],
        `Canı 0 olan "ölü değil" çıkıyor. -5 ve 5 ile deneyen biri bunu hiç görmez.`,
      ],
      h: [
        `func grade(score):
	if score > 90:
		return "A"
	return "B"

func _ready():
	print(grade(90), grade(89))`,
        2,
        '\tif score >= 90:',
        'AB',
        `"90 ve üstü A" sözü verilmişti. Tam 90 alan oyuncu bir harf aşağıda kalıyordu.`,
      ],
      k: [
        '`in_range(distance)`: 0 ile 100 arası `true`, ikisi de dahil. Dışarısı `false`. Testler sınırlara bakacak.',
        `func in_range(distance):
	return distance > 0 and distance < 100`,
        `func in_range(distance):
	return distance >= 0 and distance <= 100`,
        [
          ['in_range(0)', 'true'],
          ['in_range(100)', 'true'],
          ['in_range(101)', 'false'],
          ['in_range(-1)', 'false'],
        ],
      ],
    },
  });

  /* ---- 4) sessiz hata ---- */
  const D2 = (s, l) => `extends Node

var bag = ["potion"]
var saved = []

func pick(item):
	bag.append(item)

## Çantanın şu anki halini saklar.
func save_game():
	${s}

## Çantayı son saklanan haline döndürür.
## Aynı kayıt istendiği kadar yüklenebilir.
func load_game():
	${l}
`;
  const DO2 = D2('saved = bag.duplicate()', 'bag = saved.duplicate()'),
    BZ2 = D2('saved = bag', 'bag = saved'),
    YR2 = D2('saved = bag.duplicate()', 'bag = saved');
  const AV2 = {
    dogru: DO2,
    bozuk: [
      ['Devraldığın kod', BZ2, 'Oyuncunun anlattığını testte baştan sona oynat.'],
      ['1. hayalet', YR2, 'İlk yükleme doğru. Yükle, eşya al, yeniden yükle.'],
      [
        '2. hayalet',
        D2('saved = bag.duplicate()', 'pass'),
        'Yükleme gerçekten bir şey yapıyor mu? Kayıttan sonra çantayı değiştir.',
      ],
      [
        '3. hayalet',
        D2('saved = ["potion"]', 'bag = saved.duplicate()'),
        'Kaydetmeden önce çantaya bir şey koy. Yükleyince o eşya geri geliyor mu?',
      ],
      [
        '4. hayalet',
        D2('if saved.is_empty(): saved = bag.duplicate()', 'bag = saved.duplicate()'),
        'Oyuncu iki kez kaydederse hangisi yüklenmeli?',
      ],
    ],
  };
  const CH2 = '\nfunc check():\n\tsave_game()\n\tload_game()\n\treturn bag == ["potion"]\n',
    CH2a = '\nfunc check():\n\tsave_game()\n\tpick("key")\n\tload_game()\n\treturn bag == ["potion"]\n';
  const CH2b =
    '\nfunc check():\n\tpick("key")\n\tsave_game()\n\tpick("gem")\n\tload_game()\n\tif bag != ["potion", "key"]:\n\t\treturn false\n\tpick("hammer")\n\tload_game()\n\tif bag != ["potion", "key"]:\n\t\treturn false\n\tpick("gem")\n\tsave_game()\n\tload_game()\n\treturn bag.size() == 3\n';
  TASARIM('sessizhata', 'Sessiz hata', {
    ch: 'r',
    k: `**Sessiz hata**, mesaj vermeyen ama yanlış çalışan koddur. Bir oyuncu yazmış: "Kaydettim, mağaraya girdim, öldüm, yükledim. Mağarada aldığım kılıç hâlâ bendeydi. Şikâyetçi değilim ama haberiniz olsun."

Dizide ve sözlükte [[a = b]] kopya yapmaz, iki ad da aynı çantayı gösterir. Kopya için [[b.duplicate()]] yaz.

Bu hatayı tek bir fonksiyon çağırarak göremezsin. Testin sırayla birkaç şey yapmalı: kaydet, bir eşya al, yükle, çantaya bak.

İki diziyi [[==]] ile karşılaştırabilirsin: [[bag == ["potion", "key"]]].`,
    b: BZ2 + CH2,
    adim: [
      {
        b: 'Oyuncunun hikâyesi',
        g: `Oyuncunun yaptıklarını teste yaz. [[check()]] şu an kaydedip hemen yüklüyor, arada hiçbir şey olmuyor.

Eksik adımı ekle ki test hatayı yakalasın. [[save_game]] ve [[load_game]] şimdilik aynı kalsın.`,
        i: [
          'Oyuncu kaydettikten sonra ne yaptı? Testte o satır yok.',
          'Kaydetme ile yükleme arasına [[pick("key")]] yaz.',
          'Yükleyince çantada sadece kayıttaki eşya olmalı. Testin son satırı bunu sorsun.',
        ],
        z: BZ2 + CH2a,
        t: avTest(AV2, 1),
      },
      {
        b: 'Altındaki ikinci hata',
        g: `Kaydetmeyi düzelt. Test geçecek ama iş bitmedi. Oyuncu ikinci kez yükleyince ne oluyor?

- [[save_game]] ve [[load_game]] doğru çalışsın.
- Testin dört bozuk kodu da yakalasın. Her biri başka bir sırayla ortaya çıkıyor.`,
        i: [
          'Bir hatayı düzeltince arkasındaki ortaya çıkar. [[load_game]] içindeki [[=]] de kopya yapmıyor.',
          'Teste devam et: yükle, bir eşya al, **yeniden** yükle. Kayıt hâlâ aynı mı?',
          'Kaydetmeden önce de bir eşya al. En sonda ikinci kez kaydet ve yükle. Son kayıt mı geliyor?',
        ],
        z: DO2 + CH2b,
        t: [
          [
            'Kayıt kaç kez yüklenirse yüklensin aynı',
            T => {
              const G = root.MADEN.oyun(T.src),
                o = G.yeni(),
                c = (f, ...a) => G.cal(o, f, a),
                k = () => G.rt.str(o.f.get('bag')).replace(/["\s]/g, '');
              c('pick', 'key');
              c('save_game');
              const ilk = k();
              for (const n of ['ilk', 'ikinci', 'üçüncü']) {
                c('pick', 'gem');
                c('load_game');
                if (k() !== ilk) return n + ' yüklemede çanta ' + k() + ' oldu, kayıtta ' + ilk + ' vardı.';
              }
              c('pick', 'hammer');
              c('save_game');
              const son = k();
              c('pick', 'gem');
              c('load_game');
              return k() === son ? true : 'İkinci kayıttan sonra çanta ' + k() + ' geldi, ' + son + ' olmalıydı.';
            },
          ],
          ...avTest(AV2, 5),
        ],
      },
    ],
    oyun: 'Oyuncuları en çok kayıt hataları kızdırır, çünkü oynadıkları saatler gider.',
    fikir: `Kod hata vermedi, uyarı da göstermedi. Böyle hataları satırlara bakarak bulmak zor. Oyuncunun yaptıklarını sırayla yapınca ortaya çıkarlar.

Bir oyuncu hata bildirince önce onun yaptıklarını teste yaz ve testin kaldığını gör. Sonra kodu düzelt. Hata ileride geri gelirse test sana haber verir.`,
    kaynak: [K_FOWLER, K_FEATHERS, K_GODOT],
    vis: { kind: 'avci', av: 'sessizhata' },
    q: {
      c: [
        `func _ready():
	var a = [1, 2]
	var b = a
	var c = a.duplicate()
	a.append(3)
	print(b.size(), " ", c.size())`,
        ['3 2', '2 2', '3 3'],
        `[[b]] aynı dizinin ikinci adı. [[c]] ayrı bir dizi, o büyümedi.`,
      ],
      h: [
        `const START = {"hp": 10}

var player = {}

func reset():
	player = START.duplicate()

func _ready():
	reset()
	var backup = player
	player["hp"] -= 4
	print(backup["hp"])`,
        10,
        '\tvar backup = player.duplicate()',
        '10',
        `Yedek sandığın şey oyuncunun kendisiydi. Oyuncu hasar alınca yedek de aldı.`,
      ],
      k: [
        '`with_item(bag, item)`: eşyanın eklendiği **yeni** bir dizi döndür. Verilen dizi değişmesin.',
        `func with_item(bag, item):
	bag.append(item)
	return bag`,
        `func with_item(bag, item):
	var copy = bag.duplicate()
	copy.append(item)
	return copy`,
        [
          ['with_item([1], 2)', '[1, 2]'],
          ['var a = [1]\nwith_item(a, 2)\nreturn a.size()', '1', 'Verilen dizi aynı kalıyor'],
        ],
      ],
    },
  });
  root.AVCI = {
    av,
    check,
    liste: { devral: AV1, sessizhata: AV2 },
    kod: { BZ1, DO1, CH1, CH1a, CH1b, BZ2, DO2, YR2, CH2, CH2a, CH2b },
  };
})(typeof window !== 'undefined' ? window : globalThis);
