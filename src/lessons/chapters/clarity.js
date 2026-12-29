/* clarity.js — "Düşman ve his" kısmının okunaklılık dersleri: okunur (ekran), sesler (ses).
   OKUNUR ve SESLER hesapları hem testler hem clarity_view.js kullanır. Kabul edilen ve edilmeyen yazımlar tests/lessons/test_clarity.js'te. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    F = x => new GD.F(x),
    oyun = src => root.MADEN.oyun(src),
    v1 = x => x.toFixed(1).replace('.', ',');
  const cagir = (G, f, a) => {
    if (!G.cls.funcs.has(f)) throw new GD.GDError(f + ' fonksiyonu duruyor olmalı.');
    return G.cal(G.yeni(), f, a);
  };

  /* ================= 1) EKRAN ================= */
  const oran = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    KAT = ['SKY', 'DECOR', 'HERO', 'SLIME', 'COIN'];
  const SEY = ['spike', 'slime', 'coin', 'potion', 'door'],
    ISARET = ['triangle', 'circle', 'square'];
  function isik(src) {
    const G = oyun(src),
      r = {};
    for (const k of KAT) {
      r[k] = G.sabit(k);
      if (r[k] < 0 || r[k] > 1) throw new GD.GDError(k + ' 0 ile 1 arasında olmalı, şimdi ' + r[k] + '.');
    }
    return r;
  }
  /* bir şeyin önünde durabileceği iki yer var: gök ve süsler. Kötü olanı sayılır */
  const enAz = (I, k) => Math.min(oran(I[k], I.SKY), oran(I[k], I.DECOR));
  const isaret = (src, k) => {
    const v = cagir(oyun(src), 'mark', [k]);
    return typeof v === 'string' ? v : GD.gstr(v);
  };
  root.OKUNUR = { oran, isik, enAz, isaret, KAT, SEY, ISARET };

  const okuKod = (s, a, b) => `extends Node

const SKY = ${s[0]}
const DECOR = ${s[1]}
const HERO = ${s[2]}
const SLIME = ${s[3]}
const COIN = ${s[4]}

func contrast(a, b):
	${a ? 'return (max(a, b) + 0.05) / (min(a, b) + 0.05)' : 'return 1.0'}

func mark(kind):
	${b ? 'match kind:\n\t\t"spike", "slime":\n\t\t\treturn "triangle"\n\t\t"coin", "potion":\n\t\t\treturn "circle"\n\treturn "square"' : 'return "circle"'}
`;
  const ESKI = ['0.45', '0.1', '0.5', '0.12', '0.55'],
    YENI = ['0.05', '0.08', '0.9', '0.65', '0.45'];
  const K_ANG = [
    'Peter Angstadt, "How to Reduce Visual Confusion in Your Game" (İngilizce)',
    'https://www.gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game',
  ];
  const K_X102 = [
    'Xbox Accessibility Guideline 102, "Contrast" (İngilizce)',
    'https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102',
  ];
  const K_WCAG = [
    'W3C, "Non-text Contrast" (İngilizce)',
    'https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html',
  ];
  const K_X103 = [
    'Xbox Accessibility Guideline 103, görsel ve sesli işaretler (İngilizce)',
    'https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103',
  ];

  root.TASARIM('okunur', 'Slime nerede?', {
    ch: 'h',
    k: `**Kontrast**, iki rengin parlaklıkları arasındaki farktır. Fark küçükse şekiller birbirine karışır.

Bu derste her katmanın tek bir ışık değeri var. 0 siyah, 1 beyaz:

- [[SKY]]: gökyüzü
- [[DECOR]]: ağaçlar ve zemin
- [[HERO]], [[SLIME]], [[COIN]]: karakter, slime ve para

Kontrast şöyle hesaplanır: açık olana 0.05 eklersin, koyu olana da 0.05 eklersin, birinciyi ikinciye bölersin. Sonuç 1 ise iki renk aynı parlaklıktadır. Siyahla beyaz arasında 21 çıkar.

[[max(a, b)]] iki sayıdan büyüğünü, [[min(a, b)]] küçüğünü verir.`,
    b: okuKod(ESKI, 0, 0),
    adim: [
      {
        b: 'Farkı ölç',
        g: `Önce **Göz testi**'ni yap. Sahne yarım saniye görünüp kapanacak, slime'ın yerini bulacaksın.

Sonra [[contrast(a, b)]] fonksiyonunu yaz. İki ışık değeri alıp aralarındaki kontrastı versin. Hangisi önce yazılırsa yazılsın sonuç aynı çıksın.`,
        i: [
          'Önce hangi sayının büyük olduğunu bilmen lazım.',
          'Büyüğe 0.05 ekle, küçüğe 0.05 ekle, sonra böl. Toplamaları paranteze al.',
          'Şunu yaz: [[return (max(a, b) + 0.05) / (min(a, b) + 0.05)]]',
        ],
        z: okuKod(ESKI, 1, 0),
        t: [
          [
            'Beyazla siyah arası 21',
            T => {
              const v = N(cagir(oyun(T.src), 'contrast', [F(1), F(0)]));
              return Math.abs(v - 21) < 0.01 ? true : v1(v) + ' çıktı.';
            },
          ],
          [
            'Aynı ışıkta 1 çıkıyor',
            T => {
              const v = N(cagir(oyun(T.src), 'contrast', [F(0.4), F(0.4)]));
              return Math.abs(v - 1) < 0.01 ? true : v1(v) + ' çıktı.';
            },
          ],
          [
            'Sıra değişince sonuç değişmiyor',
            T => {
              const G = oyun(T.src);
              for (const [a, b] of [
                [0.1, 0.7],
                [0.3, 0.35],
                [0, 0.45],
              ])
                for (const [x, y] of [
                  [a, b],
                  [b, a],
                ]) {
                  const v = N(cagir(G, 'contrast', [F(x), F(y)]));
                  if (Math.abs(v - oran(a, b)) > 0.01)
                    return `contrast(${x}, ${y}) ${v1(v)} verdi, ${v1(oran(a, b))} olmalıydı.`;
                }
              return true;
            },
          ],
        ],
      },
      {
        b: 'Göze çarpanı seç',
        g: `Şimdi beş sayıyı ayarla. Sürgüyü oynatınca sahne hemen değişir.

- Karakter ve slime, arkalarında ne olursa olsun en az **4,5** kontrast versin.
- Para en az **3** versin.
- Süsler geri planda kalsın: gökyüzüyle aralarında en çok **1,5** olsun.
- Karakter, slime ve para birbirine karışmasın: her ikisinin arasında en az **1,25** olsun.
- En çok göze çarpan karakter ya da slime olsun. Hangisi olacağını sen seç.

Sahne koyu da olabilir açık da. Bitince Göz testi'ni bir daha yap.`,
        i: [
          'Karakterin arkasında bazen gök var, bazen ağaç. İkisini birbirine yaklaştır ki tek bir arka plan gibi dursun.',
          'Göğü ve süsleri bir uca it, karakteri öbür uca. Slime ile para arada kalsın.',
          'Karaktere en uç değeri ver. Sonra en çok karışan ikiliye bak ve onları birbirinden uzaklaştır.',
        ],
        z: okuKod(YENI, 1, 0),
        t: [
          [
            'Karakter en az 4,5',
            T => {
              const v = enAz(isik(T.src), 'HERO');
              return v >= 4.5 ? true : 'En kötü yerde ' + v1(v) + ' çıkıyor.';
            },
          ],
          [
            'Slime en az 4,5',
            T => {
              const v = enAz(isik(T.src), 'SLIME');
              return v >= 4.5 ? true : 'En kötü yerde ' + v1(v) + ' çıkıyor.';
            },
          ],
          [
            'Para en az 3',
            T => {
              const v = enAz(isik(T.src), 'COIN');
              return v >= 3 ? true : 'En kötü yerde ' + v1(v) + ' çıkıyor.';
            },
          ],
          [
            'Süsler geri planda',
            T => {
              const I = isik(T.src),
                v = oran(I.DECOR, I.SKY);
              return v <= 1.5 ? true : 'Gökyüzüyle aralarında ' + v1(v) + ' var, süsler de göze çarpıyor.';
            },
          ],
          [
            'Üçü birbirinden ayrılıyor',
            T => {
              const I = isik(T.src);
              for (const [a, b, x, y] of [
                ['HERO', 'SLIME', 'Karakter', 'slime'],
                ['SLIME', 'COIN', 'Slime', 'para'],
                ['HERO', 'COIN', 'Karakter', 'para'],
              ]) {
                const v = oran(I[a], I[b]);
                if (v < 1.25 - 1e-9)
                  return (
                    x +
                    ' ile ' +
                    y +
                    ' arasında ' +
                    v.toFixed(2).replace('.', ',') +
                    ' var, ikisi neredeyse aynı ışıkta.'
                  );
              }
              return true;
            },
          ],
          [
            'En çok göze çarpan para değil',
            T => {
              const I = isik(T.src),
                c = enAz(I, 'COIN');
              return c < Math.max(enAz(I, 'HERO'), enAz(I, 'SLIME'))
                ? true
                : 'Oyuncunun gözü önce paraya gidiyor. Karakter ya da slime ondan daha çok ayrılsın.';
            },
          ],
        ],
      },
      {
        b: 'Rengi kapat',
        g: `**Renksiz** düğmesine bas. Yaklaşık her 12 erkekten biri bazı renkleri ayırt edemez, tehlikeyi sadece kırmızıyla anlatırsan kaçırabilir.

Her şeye bir şekil ver. [[mark(kind)]] şu üçünden birini döndürsün: [["triangle"]], [["circle"]], [["square"]].

- [["spike"]] ve [["slime"]] tehlikeli, ikisi aynı şekli taşısın.
- [["coin"]] ve [["potion"]] ödül, ikisi de aynı olsun.
- [["door"]] kendi şeklini taşısın.
- Tehlike, ödül ve kapı birbirine benzemesin.`,
        i: [
          'Beş şey var ama üç anlam var. Şekli anlama ver.',
          '[[match kind:]] ile yazabilirsin. Bir satıra iki değer yazılır: [["spike", "slime":]]',
          'Tehlike, ödül ve geri kalanlar. Her anlama tek bir şekil seç, ikisi aynı olmasın.',
        ],
        z: okuKod(YENI, 1, 1),
        t: [
          [
            'Şekiller listeden',
            T => {
              for (const k of SEY) {
                const v = isaret(T.src, k);
                if (!ISARET.includes(v)) return `"${k}" için "${v}" geldi.`;
              }
              return true;
            },
          ],
          [
            'İki tehlike aynı şekilde',
            T =>
              isaret(T.src, 'spike') === isaret(T.src, 'slime') ? true : 'Diken ile slime farklı şekiller taşıyor.',
          ],
          [
            'İki ödül aynı şekilde',
            T => (isaret(T.src, 'coin') === isaret(T.src, 'potion') ? true : 'Para ile iksir farklı şekiller taşıyor.'),
          ],
          [
            'Tehlike, ödül ve kapı ayrı',
            T => {
              const [a, b, c] = ['spike', 'coin', 'door'].map(k => isaret(T.src, k));
              return a === b
                ? 'Diken ile para aynı şekilde.'
                : a === c
                  ? 'Diken ile kapı aynı şekilde.'
                  : b === c
                    ? 'Para ile kapı aynı şekilde.'
                    : true;
            },
          ],
        ],
      },
    ],
    oyun: 'Limbo neredeyse tamamen siyah, beyaz ve gri. Karakterin gözleri küçük iki beyaz nokta olduğu için onu karanlıkta da bulursun.',
    fikir: `Slime'ın kodu ve yeri aynıydı. Onu görmeni ışık farkı sağladı.

Kendi oyununda bir ekran görüntüsü al ve siyah beyaza çevir. Karakteri hemen bulamıyorsan arka planı sadeleştir. Her şeyi parlatmak işe yaramaz, o zaman hiçbiri öne çıkmaz.

4,5 ve 3 sayıları erişilebilirlik kılavuzlarından geliyor. 1,5 ile 1,25'i bu ders için biz seçtik.`,
    kaynak: [K_ANG, K_X102, K_WCAG],
    vis: {
      kind: 'okunur',
      ayar: KAT.map(k => ({
        ad: k,
        etiket: { SKY: 'Gökyüzü', DECOR: 'Süsler ve zemin', HERO: 'Karakter', SLIME: 'Slime', COIN: 'Para' }[k],
        min: 0,
        max: 1,
        adim: 0.01,
      })),
    },
    q: {
      c: [
        `func contrast(a, b):
	return (max(a, b) + 0.05) / (min(a, b) + 0.05)

func _ready():
	print(contrast(0.95, 0.05) > 4.5)
	print(contrast(0.5, 0.4) > 4.5)`,
        ['true\nfalse', 'false\ntrue', 'true\ntrue'],
        "İlkinde 1.0 / 0.1 çıkıyor, yani 10. İkincisi 1'i biraz geçiyor.",
      ],
      h: [
        `func can_see(contrast):
	return contrast <= 4.5

func _ready():
	print(can_see(7.0))`,
        2,
        '\treturn contrast >= 4.5',
        'true',
        'Kontrast büyüdükçe görmek kolaylaşır. Karşılaştırma ters yazılmış.',
      ],
      k: [
        '`color_of(kind)`: `kind`, `"spike"` ise `"red"`, `"coin"` ise `"yellow"`, başka bir şeyse `"white"` döndür.',
        `func color_of(kind):
	return ""`,
        `func color_of(kind):
	match kind:
		"spike":
			return "red"
		"coin":
			return "yellow"
	return "white"`,
        [
          ['color_of("spike")', '"red"'],
          ['color_of("coin")', '"yellow"'],
          ['color_of("door")', '"white"'],
        ],
      ],
    },
  });

  /* ================= 2) SES ================= */
  const SES = ['warning', 'hit', 'coin', 'jump', 'step'];
  const dizi = v => {
    if (!Array.isArray(v)) throw new GD.GDError('choose bir liste döndürmeli.');
    return v.map(x => (typeof x === 'string' ? x : GD.gstr(x)));
  };
  const sec = (G, l) => {
    const v = dizi(cagir(G, 'choose', [l.slice()]));
    for (const x of v) if (!l.includes(x)) throw new GD.GDError(`choose, listede olmayan "${x}" sesini döndürdü.`);
    return v;
  };
  const kis = (G, s, l) => N(cagir(G, 'volume', [s, l.slice()]));
  /* sekiz vuruşluk kalabalık bir sahne: uyarı bir kez, son dört vuruştan birinde gelir */
  function sahne(tohum) {
    let t = (tohum % 2147483646) + 1;
    const r = n => (t = (t * 16807) % 2147483647) % n,
      u = 3 + r(5);
    return {
      uyari: u,
      vurus: Array.from({ length: 8 }, (_, i) => {
        const l = ['step', 'step'];
        for (let k = r(4) + 1; k--;) l.push('coin');
        if (r(2)) l.push('jump');
        for (let k = r(3); k--;) l.push('hit');
        if (i === u) {
          l.push('jump', 'hit', 'hit', 'warning', 'coin');
        }
        return l;
      }),
    };
  }
  root.SESLER = { SES, sahne, sec: (src, l) => sec(oyun(src), l), kis: (src, s, l) => kis(oyun(src), s, l) };
  const sesKod = (p, a, b, c) => `extends Node

const MAX_SOUNDS = 3
const PRIORITY = {
${SES.map((s, i) => `	"${s}": ${p[i]},`).join('\n')}
}

func choose(sounds):
${
  a
    ? `	var result = []
	for sound in sounds:
		if not result.has(sound):
			result.append(sound)
${b ? '	while result.size() > MAX_SOUNDS:\n		result.erase(least_important(result))\n' : ''}	return result`
    : '	return sounds'
}
${
  b
    ? `
func least_important(sounds):
	var least = sounds[0]
	for sound in sounds:
		if PRIORITY[sound] < PRIORITY[least]:
			least = sound
	return least
`
    : ''
}
func volume(sound, playing):
${c ? '	if playing.has("warning") and sound != "warning":\n		return 0.3\n' : ''}	return 1.0
`;
  const KALABALIK = ['step', 'coin', 'jump', 'hit', 'step', 'warning', 'coin'];
  root.TASARIM('sesler', 'Herkes aynı anda', {
    ch: 'h',
    k: `Oyunda bir anda on ses birden istenebilir. Hepsini çalarsan önemli olan arada kaybolur. O yüzden oyun hangilerini çalacağını seçer.

Bu derste iki fonksiyon var:

- [[choose(sounds)]]: o anda çalınmak istenen seslerin listesini alır, gerçekten çalınacakları döndürür.
- [[volume(sound, playing)]]: bir sesin ne kadar yüksek çalacağını verir. 1.0 normal, 0.0 sessiz. [[playing]], o anda çalan seslerin listesidir.

Listelerle ilgili üç hatırlatma:

- [[list.has(x)]]: x listede varsa [[true]] verir.
- [[list.erase(x)]]: listedeki ilk x'i siler.
- [[list.size()]]: listede kaç şey olduğunu verir.

Sesin kapalıysa ders yine çalışır. Sahne bitince çalan sesleri tabloda görürsün.`,
    b: sesKod([1, 1, 1, 1, 1], 0, 0, 0),
    adim: [
      {
        b: 'Aynısını bir kez çal',
        g: `Sahneyi dinle. Bir yerde boss uyarı sesi veriyor. Kaçıncı vuruşta olduğunu bulmaya çalış!

Aynı anda dört para alınca para sesi dört kez üst üste biniyor. [[choose]] fonksiyonunu değiştir, **her sesi en çok bir kez** döndürsün. Hiçbir ses türü kaybolmasın.`,
        i: [
          'Boş bir liste aç, sesleri oraya tek tek taşı.',
          'Taşımadan önce bak: bu ses yeni listede zaten var mı?',
          '[[if not result.has(sound):]] altına [[result.append(sound)]] yaz. En sonda [[result]] döndür.',
        ],
        z: sesKod([1, 1, 1, 1, 1], 1, 0, 0),
        t: [
          [
            'Dört para, tek para sesi',
            T => {
              const v = sec(oyun(T.src), ['coin', 'coin', 'coin', 'coin']);
              return v.length === 1 ? true : v.length + ' ses çaldı.';
            },
          ],
          [
            'Kısa listede hiçbir ses kaybolmuyor',
            T => {
              const v = sec(oyun(T.src), ['step', 'coin', 'step', 'warning']);
              return new Set(v).size === 3
                ? v.length === 3
                  ? true
                  : 'Aynı ses iki kez çaldı.'
                : 'step, coin ve warning çalmalıydı, ' + (v.join(', ') || 'hiçbiri') + ' çaldı.';
            },
          ],
          ['Ses yoksa liste boş', T => (sec(oyun(T.src), []).length ? 'Boş listeden ses çıktı.' : true)],
        ],
      },
      {
        b: 'Önemli olan kalsın',
        g: `Sahne hâlâ kalabalık. Aynı anda en çok [[MAX_SOUNDS]] ses çalsın.

Kimin kalacağını sen seçiyorsun. [[PRIORITY]] sayılarını değiştir, büyük sayı daha önemli demek:

- Boss uyarısı herkesten önemli olsun.
- Vuruş; para, zıplama ve adımdan önemli olsun.
- Adım sesi en sonda kalsın.

Sonra [[choose]] fonksiyonuna ekle: ses sayısı fazlaysa **en önemsiz olan** çıksın.`,
        i: [
          'İşi ikiye böl. Bir fonksiyon en önemsiz sesi bulsun, öbürü onu listeden silsin.',
          '[[while result.size() > MAX_SOUNDS:]] ile liste kısalana kadar silmeye devam et.',
          '[[least_important(sounds)]] yaz: ilk sesle başla, [[PRIORITY]] değeri daha küçük bir ses görürsen onu al.',
        ],
        z: sesKod([5, 4, 2, 2, 1], 1, 1, 0),
        t: [
          [
            'Öncelikler sırada',
            T => {
              const d = oyun(T.src).cls.consts.get('PRIORITY');
              if (!d || !d.get) return 'PRIORITY sözlüğü duruyor olmalı.';
              const p = {};
              for (const s of SES) {
                const v = d.get(s);
                if (v == null) return 'PRIORITY içinde "' + s + '" yok.';
                p[s] = N(v);
              }
              return SES.slice(1).some(s => p[s] >= p.warning)
                ? 'Uyarı en büyük sayıyı almalı.'
                : ['coin', 'jump', 'step'].some(s => p[s] >= p.hit)
                  ? 'Vuruş; para, zıplama ve adımdan büyük olmalı.'
                  : p.step >= p.coin || p.step >= p.jump
                    ? 'Adım en küçük sayıyı almalı.'
                    : true;
            },
          ],
          [
            'En çok MAX_SOUNDS ses çalıyor',
            T => {
              for (const m of [3, 2]) {
                const v = sec(oyun(root.sabitYaz(T.src, { MAX_SOUNDS: m }).src), KALABALIK);
                if (v.length !== m) return `MAX_SOUNDS ${m} iken ${v.length} ses çaldı.`;
              }
              return true;
            },
          ],
          [
            'Kalabalıkta uyarı ve vuruş kalıyor',
            T => {
              for (const l of [KALABALIK, KALABALIK.slice().reverse(), ['warning', 'step', 'jump', 'coin', 'hit']]) {
                const v = sec(oyun(T.src), l);
                if (!v.includes('warning')) return 'Uyarı çalmadı. Çalanlar: ' + v.join(', ');
                if (!v.includes('hit')) return 'Vuruş çalmadı. Çalanlar: ' + v.join(', ');
                if (v.includes('step')) return 'Adım çaldı, yerine daha önemli bir ses vardı.';
              }
              return true;
            },
          ],
          [
            'Yer varsa adım da çalıyor',
            T => (sec(oyun(T.src), ['step', 'coin']).includes('step') ? true : 'İki ses vardı, ikisi de sığıyordu.'),
          ],
        ],
      },
      {
        b: 'Ötekileri kıs',
        g: `Uyarı artık hep çalıyor ama yanında iki ses daha var. Uyarı çalarken daha önemsiz sesler kısılsın.

[[volume(sound, playing)]] şöyle çalışsın:

- [[playing]] içinde [["warning"]] varsa para, zıplama ve adım **0.1 ile 0.5** arasında çalsın. Tamamen susmasınlar.
- Vuruşu kısıp kısmamak sana kalmış. Ama o da susmasın, en az [[0.1]] olsun.
- Uyarının kendisi hep [[1.0]] kalsın.
- Uyarı yoksa her ses [[1.0]] çalsın.`,
        i: [
          'İki şeyi birden kontrol et: uyarı çalıyor mu, bu ses uyarı mı?',
          '[[playing.has("warning")]] ve [[sound != "warning"]] aynı anda doğruysa kıs.',
          '[[if playing.has("warning") and sound != "warning":]] altına [[return 0.3]] yaz.',
        ],
        z: sesKod([5, 4, 2, 2, 1], 1, 1, 1),
        t: [
          [
            'Uyarı varken öbürleri kısılıyor',
            T => {
              const G = oyun(T.src);
              for (const s of SES.slice(1)) {
                const v = kis(G, s, ['warning', s]);
                const ust = s === 'hit' ? 1 : 0.5;
                /* vuruşu kısmamak da geçerli bir seçim */ if (v < 0.1 - 1e-6 || v > ust + 1e-6)
                  return `Uyarı çalarken ${s} ${v} çaldı.`;
              }
              return true;
            },
          ],
          [
            'Uyarı kısılmıyor',
            T => {
              const v = kis(oyun(T.src), 'warning', ['hit', 'warning', 'coin']);
              return Math.abs(v - 1) < 1e-6 ? true : 'Uyarı ' + v + ' çaldı.';
            },
          ],
          [
            'Uyarı yokken herkes normal',
            T => {
              const G = oyun(T.src);
              for (const s of SES.slice(1)) {
                const v = kis(G, s, ['step', 'coin', s]);
                if (Math.abs(v - 1) > 1e-6) return `${s} ${v} çaldı.`;
              }
              return true;
            },
          ],
        ],
      },
    ],
    oyun: "Godot'da [[AudioStreamPlayer]] aynı anda kaç kopya çalacağını [[max_polyphony]] ile sınırlar. Sınır dolunca en eski kopya kesilir.",
    fikir: `Hiçbir sesi değiştirmedin. Hangisinin çalacağını seçtin, sonra yanındakileri kıstın. Kısmaya **ducking** denir.

Oyununa ses eklerken her sese bir önem sırası ver. Oyuncunun hemen tepki vermesi gereken ses en üstte olsun.

Sesi kapalı oynayan ve iyi duymayan oyuncular da var. Önemli bir haberi sadece sesle verme, yanına ekranda da bir işaret koy. "Uyarı" dersindeki ünlem bu işe yarıyor.`,
    kaynak: [
      [
        'Splice, "How to Design a Dynamic Game Audio Mix" (İngilizce)',
        'https://splice.com/blog/dynamic-game-audio-mix/',
      ],
      K_X103,
      [
        'Godot belgeleri, AudioStreamPlayer (İngilizce)',
        'https://docs.godotengine.org/en/stable/classes/class_audiostreamplayer.html',
      ],
    ],
    vis: { kind: 'sesler' },
    q: {
      c: [
        `func _ready():
	var playing = ["hit", "coin"]
	for sound in ["coin", "step", "hit"]:
		if not playing.has(sound):
			playing.append(sound)
	print(playing.size())`,
        ['3', '5', '2'],
        'Sadece `"step"` listede yoktu, bir tek o eklendi.',
      ],
      h: [
        `func duck(sound, playing):
	if playing.has("boss") or sound != "boss":
		return 0.3
	return 1.0

func _ready():
	print(duck("coin", ["coin"]))`,
        2,
        '\tif playing.has("boss") and sound != "boss":',
        '1.0',
        '[[or]] olunca boss çalmasa da para kısılıyor. İki şart birlikte doğru olmalı.',
      ],
      k: [
        '`loudest(a, b)`: `volume` değeri büyük olan sözlüğün `name` değerini döndür. Eşitse `a` kazansın.',
        `func loudest(a, b):
	return ""`,
        `func loudest(a, b):
	if b["volume"] > a["volume"]:
		return b["name"]
	return a["name"]`,
        [
          ['loudest({"name": "hit", "volume": 0.9}, {"name": "coin", "volume": 0.4})', '"hit"'],
          ['loudest({"name": "step", "volume": 0.2}, {"name": "jump", "volume": 0.5})', '"jump"'],
          ['loudest({"name": "hit", "volume": 0.5}, {"name": "coin", "volume": 0.5})', '"hit"'],
        ],
      ],
    },
  });
  root.SESKOD = sesKod;
  root.OKUKOD = okuKod;
})(typeof window !== 'undefined' ? window : globalThis);
