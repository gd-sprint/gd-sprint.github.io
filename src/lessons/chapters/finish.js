/* finish.js — "Kendi oyunun" bölümü: soz (tek cümlelik söz, kapsam) ve bitir (kare süresi, takılma).
   SOZ: fikir listesi ve plan denetimi. KARE: dalgayı kare kare oynatıp her karenin kaç milisaniye sürdüğünü hesaplar. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    TASARIM = root.TASARIM,
    vir = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const K_YU = [
    'Derek Yu, "Finishing a Game" (İngilizce)',
    'https://makegames.tumblr.com/post/1136623767/finishing-a-game',
  ];
  const K_PEARS = [
    'Max Pears, "Design Pillars" (İngilizce)',
    'https://www.gamedeveloper.com/design/design-pillars-the-core-of-your-game',
  ];
  const K_OPT = [
    'Godot belgeleri, "General optimization tips" (İngilizce)',
    'https://docs.godotengine.org/en/stable/tutorials/performance/general_optimization.html',
  ];
  const K_PROF = [
    'Godot belgeleri, "The Profiler" (İngilizce)',
    'https://docs.godotengine.org/en/stable/tutorials/scripting/debug/the_profiler.html',
  ];
  const zar = t => k => {
    t = (t * 48271) % 2147483647;
    return t % k;
  };
  const sozluk = m => {
    const d = new Map();
    for (const k in m) d.set(k, m[k]);
    return d;
  };

  /* ================= TEK CÜMLELİK SÖZ ================= */
  const HIS = { escape: 'kaçış', dark: 'karanlık', explore: 'keşif', fight: 'savaş', build: 'köy kurma' };
  const F = (name, days, feel) => ({ name, days, feel: feel || '', must: !feel });
  const FIKIR = [
    F('Kılıç', 5, 'fight'),
    F('Çöken zemin', 4, 'escape'),
    F('Kamp kurma', 9, 'build'),
    F('Başlangıç ekranı', 1),
    F('Sönen fener', 3, 'dark'),
    F('Boss', 8, 'fight'),
    F('Ölünce yeniden başlama', 1),
    F('Gizli odalar', 5, 'explore'),
    F('Peşinden gelen lav', 6, 'escape'),
    F('Eşya üretme', 10, 'build'),
    F('Bitiş ekranı', 1),
    F('Karanlıkta parlayan gözler', 4, 'dark'),
    F('Harita', 4, 'explore'),
    F('Ses', 2),
  ];
  const listeler = t => {
    const r = zar(t * 7919),
      h = Object.keys(HIS);
    return Array.from({ length: 6 + r(8) }, (_, i) =>
      r(4) ? F('fikir ' + (i + 1), 1 + r(8), h[r(5)]) : F('fikir ' + (i + 1), 1 + r(2)),
    );
  };
  /* öğrencinin koduna GDScript değeri olarak gir: kaynağın içine yazılır */
  const yaz = l =>
    '[' +
    l.map(f => `{"name": "${f.name}", "days": ${f.days}, "feel": "${f.feel}", "must": ${f.must}}`).join(', ') +
    ']';
  const sozVer = src => {
    const G = root.MADEN.oyun(src.trimEnd() + '\n\nfunc __promise():\n\treturn PROMISE\n'),
      p = G.cal(G.yeni(), '__promise');
    if (!Array.isArray(p)) throw new GD.GDError('PROMISE köşeli parantezli bir liste olmalı.');
    return p.map(String);
  };
  const calis = (src, l, ifade) => {
    const G = root.MADEN.oyun(
      src.trimEnd() + '\n\nfunc __ideas():\n\treturn ' + yaz(l) + '\n\nfunc __run():\n\t' + ifade + '\n',
    );
    return G.cal(G.yeni(), '__run');
  };
  const hizmet = (src, l) => {
    const r = calis(src, l, 'var out = []\n\tfor idea in __ideas():\n\t\tout.append(serves(idea))\n\treturn out');
    return r.map(x => (typeof x === 'boolean' ? x : null));
  };
  const planla = (src, l, gun) => {
    const r = calis(
      src,
      l,
      `var picked = plan(__ideas(), ${gun})\n\tvar out = []\n\tfor idea in picked:\n\t\tout.append(idea["name"])\n\treturn out`,
    );
    return r.map(String);
  };
  const sozle = (src, p) =>
    src.replace(/^const[ \t]+PROMISE\b.*$/m, 'const PROMISE = [' + p.map(x => '"' + x + '"').join(', ') + ']');
  function planDenet(src, l, gun, p, kat) {
    const s = planla(src, l, gun),
      al = l.filter(f => s.includes(f.name)),
      top = al.reduce((t, f) => t + f.days * kat, 0),
      ad = f => '"' + f.name + '"',
      yer = gun + ' günlük planda ';
    if (new Set(s).size !== s.length) return yer + 'aynı fikir iki kez var.';
    for (const f of l) if (f.must && !s.includes(f.name)) return yer + ad(f) + ' yok. O olmadan oyun bitmiş sayılmaz.';
    for (const f of al) if (!f.must && !p.includes(f.feel)) return yer + ad(f) + ' var ama söze hizmet etmiyor.';
    if (top > gun && al.some(f => !f.must))
      return 'Plan ' + gun + ' güne sığmalıydı, seçtiklerin ' + vir(top) + ' gün sürüyor.';
    for (const f of l)
      if (!f.must && p.includes(f.feel) && !s.includes(f.name) && top + f.days * kat <= gun)
        return yer + ad(f) + ' dışarıda kalmış. Söze hizmet ediyor, yeri de vardı.';
    return true;
  }
  root.SOZ = { HIS, FIKIR, sozVer, planla, hizmet };

  const SK = (p, s, pl) => `extends Node

# Oyun: ışığın bitmeden çöken mağaradan kaç.
# Hisler: "escape", "dark", "explore", "fight", "build"
const PROMISE = [${p}]
const SLACK = 1.5

func serves(idea):
	${s}

func plan(ideas, days):
${pl}
`;
  const HEPSI = '"escape", "dark", "explore", "fight", "build"',
    P0 = '\treturn ideas',
    SV = 'return idea["feel"] in PROMISE';
  const PL =
    '\tvar picked = []\n\tvar total = 0.0\n\tfor idea in ideas:\n\t\tif idea["must"]:\n\t\t\tpicked.append(idea)\n\t\t\ttotal += idea["days"] * SLACK\n\tfor idea in ideas:\n\t\tvar cost = idea["days"] * SLACK\n\t\tif not idea["must"] and serves(idea) and total + cost <= days:\n\t\t\tpicked.append(idea)\n\t\t\ttotal += cost\n\treturn picked';
  TASARIM('soz', 'Tek cümlelik söz', {
    ch: 'o',
    k: `**Oyunun sözü**, oyuncuya ne yaşatacağını anlatan tek bir cümledir. Mesela: "Işığın bitmeden çöken mağaradan kaç." Yeni bir fikir gelince bu cümleye uyuyor mu diye bakarsın.

Mağara oyunu için 14 fikir birikti. Hepsi güzel ama hepsini yaparsan oyun üç yıl sürer, belki de hiç bitmez. Cümleye uymayan bir fikri başka bir oyunda kullanabilirsin.

Her fikir bir sözlük:

- [[idea["name"]]]: adı.
- [[idea["days"]]]: tahminen kaç gün sürer?
- [[idea["feel"]]]: oyuncuya ne hissettiriyor? Mesela [["dark"]].
- [[idea["must"]]]: [[true]] ise bu olmadan oyun bitmiş sayılmaz. Mesela başlangıç ekranı ve yeniden başlama.

[[x in liste]] bir şeyin listede olup olmadığını söyler.`,
    b: SK(HEPSI, 'return true', P0),
    adim: [
      {
        b: 'Sözünü seç',
        g: `Şu an oyun oyuncuya her şeyi birden yaşatmak istiyor. Ona bir söz seç.

- [[PROMISE]] listesinde **en fazla iki** his bırak. Hangileri olacağını sen seç.
- Üstteki **# Oyun:** satırındaki cümle seçtiğin hislerle uyuşsun. Başka hisler seçtiysen cümleyi de değiştir.
- [[serves(idea)]] fikrin hissi [[PROMISE]] içindeyse [[true]], değilse [[false]] versin.

Sahnede kendi oyununun cümlesini de yazabilirsin. Saklanır, onu Oyunum sayfasında görürsün.`,
        i: [
          'Oyunu bir arkadaşına anlatırken hangi iki kelimeyi mutlaka söylersin?',
          '[[idea["feel"]]] sana tek bir his verir. O his listede var mı?',
          'Listeye o iki kelimeyi yaz. Fonksiyon da gelen hissin listede olup olmadığını söylesin.',
        ],
        z: SK('"escape", "dark"', SV, P0),
        t: [
          [
            'Söz en fazla iki his',
            T => {
              const p = sozVer(T.src),
                y = p.find(x => !HIS[x]);
              return y !== undefined
                ? '"' + y + '" listedeki hislerden biri değil.'
                : !p.length
                  ? 'PROMISE boş kaldı. Oyun bir şey vadetsin.'
                  : new Set(p).size > 2
                    ? 'Oyun ' + p.length + ' şey birden vadediyor. İkisini bırak.'
                    : true;
            },
          ],
          [
            'Cümle ile hisler uyuşuyor',
            T => {
              const p = sozVer(T.src);
              return !/^#[^\n]*çöken mağaradan kaç/m.test(T.src) || p.includes('escape') || p.includes('dark')
                ? true
                : 'Oyunun cümlesi karanlık bir mağaradan kaçmayı anlatıyor ama PROMISE içinde "escape" de "dark" da yok. Ya hislerini değiştir ya da "# Oyun:" satırına yeni bir cümle yaz.';
            },
          ],
          [
            'serves sadece söze uyanı geçiriyor',
            T => {
              for (const p of [null, ['build'], ['fight', 'explore']]) {
                const s = p ? sozle(T.src, p) : T.src,
                  q = p || sozVer(T.src),
                  l = FIKIR.filter(f => !f.must),
                  r = hizmet(s, l);
                for (let i = 0; i < l.length; i++)
                  if (r[i] !== q.includes(l[i].feel))
                    return (
                      'Söz [' +
                      q.map(x => '"' + x + '"').join(', ') +
                      '] iken "' +
                      l[i].name +
                      '" (' +
                      l[i].feel +
                      ') için ' +
                      (r[i] === null ? 'true ya da false gelmedi.' : r[i] + ' geldi.')
                    );
              }
              return true;
            },
          ],
        ],
      },
      {
        b: 'Takvime sığdır',
        g: `Şimdi fikirleri günlere sığdır. [[plan(ideas, days)]] ilk sürüme girecek fikirlerin listesini versin:

- [[must]] olanların **hepsi** girsin, günler yetmese bile.
- Kalan günlere sadece söze uyan fikirler girsin. Sığan bir fikri dışarıda bırakma.
- İşler hep tahminden uzun sürer. Her fikri [[days * SLACK]] gün say.

Sahnede günleri azalt ve önce hangi fikirlerin çıktığına bak.`,
        i: [
          'Listeyi iki kez gez. Önce mutlaka olması gerekenler, sonra söze uyanlar.',
          'Bir [[total]] tut. Fikri almadan önce bak: [[total + cost <= days]] mi?',
          'İkinci gezişte üç şeye bak: fikri zaten aldın mı, söze uyuyor mu, günlere sığıyor mu? Aldığın her fikir kalan günü azaltır.',
        ],
        z: SK('"escape", "dark"', SV, PL),
        t: [
          ['30 günlük plan', T => planDenet(T.src, FIKIR, 30, sozVer(T.src), 1.5)],
          [
            'Takvim kısalınca bitiş ekranı değil süs gidiyor',
            T => {
              for (const g of [16, 9, 3]) {
                const r = planDenet(T.src, FIKIR, g, sozVer(T.src), 1.5);
                if (r !== true) return r;
              }
              return true;
            },
          ],
          [
            'Bambaşka oyunların listeleri',
            T => {
              for (let i = 1; i <= 24; i++) {
                const p = [['build'], ['dark', 'fight'], ['explore']][i % 3],
                  r = planDenet(sozle(T.src, p), listeler(i), 8 + i, p, 1.5);
                if (r !== true) return r;
              }
              return true;
            },
          ],
        ],
      },
    ],
    oyun: 'Tek cümleyle anlatabildiğin oyunların arkasında, o cümleye uymadığı için çıkarılan bir sürü fikir vardır.',
    fikir: `Spelunky'yi yapan Derek Yu, bir oyunu bitirmenin ayrı bir beceri olduğunu söylüyor. Zaman azalınca neyi çıkaracağına oyunun sözüne bakarak karar verirsin.

Çıkardığın fikri silme, ayrı bir listeye yaz. Başlangıç ekranını, bitişi ve yeniden başlamayı da en sona bırakma. Bunlar eksikse oyuncu hemen fark eder.`,
    kaynak: [K_YU, K_PEARS],
    vis: { kind: 'soz' },
    q: {
      c: [
        `const PROMISE = ["dark"]

func _ready():
	for feel in ["fight", "dark"]:
		print(feel in PROMISE)`,
        ['false\ntrue', 'true\ntrue', 'true\nfalse'],
        `Savaş bu oyunun sözünde yok. Kılıç fikri bir sonraki oyunu bekleyecek.`,
      ],
      h: [
        `var total = 0

func fits(cost, days):
	return total < days

func _ready():
	total = 8
	print(fits(5, 10))`,
        4,
        '\treturn total + cost <= days',
        'false',
        `8 gün doluydu, yeni iş 5 gün. Kontrol yeni işin süresini hiç hesaba katmıyordu, plan 13 güne çıktı.`,
      ],
      k: [
        '`real_days(days, slack)`: `days` tahminlerin listesi. Her birini `slack` ile çarpıp toplamı döndür.',
        `func real_days(days, slack):
	return days.size() * slack`,
        `func real_days(days, slack):
	var total = 0
	for d in days:
		total += d * slack
	return total`,
        [
          ['real_days([2, 4], 2)', '12'],
          ['real_days([1, 1, 3], 1.5)', '7.5'],
          ['real_days([], 2)', '0'],
        ],
      ],
    },
  });

  /* ================= BİTİR: TAKILAN KARE ================= */
  const TABAN = 6,
    DOGUM = 2,
    SINIR = 16.7;
  /* dalgalar: { kare: kaç düşman }. Döner: her karede doğan ve o karenin süresi */
  function oynat(src, dalgalar, kare, taban) {
    /* taban(i): oyunun geri kalanı o karede kaç ms sürüyor. Verilmezse hep 6 */
    const G = root.MADEN.oyun(src),
      o = G.yeni(),
      dogan = [];
    for (let i = 0; i < kare; i++) {
      if (dalgalar[i]) G.cal(o, 'spawn_wave', [dalgalar[i]]);
      const b = G.cal(o, 'tick', taban ? [new GD.F(taban(i))] : []);
      if ((typeof b !== 'number' && !(b && typeof b === 'object' && 'v' in b)) || N(b) < 0 || N(b) !== Math.floor(N(b)))
        throw new GD.GDError('tick() o karede doğan düşman sayısını döndürmeli.');
      dogan.push(N(b));
    }
    return { dogan, sure: dogan.map((b, i) => (taban ? taban(i) : TABAN) + DOGUM * b) };
  }
  const olc = (src, l) => {
    const G = root.MADEN.oyun(src),
      o = G.yeni(),
      d = x => (x === null ? null : N(x));
    return { en: d(G.cal(o, 'worst', [G.rt ? kareler(l) : l])), tak: d(G.cal(o, 'hitches', [kareler(l)])) };
  };
  const kareler = l => l.map(x => (Number.isInteger(x) ? new GD.F(x) : x));
  root.KARE = { oynat, olc, TABAN, DOGUM, SINIR };
  const BK = (w, h, t, s) => `extends Node

const BUDGET = 16.7
${s || ''}
var waiting = 0

func worst(frames):
${w}

func hitches(frames):
${h}

func spawn_wave(count):
	waiting += count

func tick():
${t}
`;
  const T0 = '\tvar born = waiting\n\twaiting = 0\n\treturn born',
    W1 = '\tvar longest = 0.0\n\tfor ms in frames:\n\t\tlongest = max(longest, ms)\n\treturn longest',
    H1 = '\tvar count = 0\n\tfor ms in frames:\n\t\tif ms > BUDGET:\n\t\t\tcount += 1\n\treturn count',
    T1 = '\tvar born = min(waiting, PER_FRAME)\n\twaiting -= born\n\treturn born';
  const dalga = (T, d, ne) => {
    const r = oynat(T.src, d, 90),
      top = Object.values(d).reduce((a, b) => a + b, 0),
      cik = r.dogan.reduce((a, b) => a + b, 0),
      en = Math.max(...r.sure),
      i = r.sure.indexOf(en);
    if (en > SINIR)
      return ne + ': bir karede ' + r.dogan[i] + ' düşman doğdu, o kare ' + vir(en) + ' ms sürdü. Sınır 16,7.';
    if (cik !== top) return ne + ': ' + top + ' düşman gelecekti, ' + cik + ' tanesi doğdu.';
    const son = r.dogan.reduce((a, b, k) => (b ? k : a), 0),
      ilk = Math.max(...Object.keys(d).map(Number));
    return son - ilk > 30
      ? ne + ': son düşman ' + (son - ilk) + ' kare sonra geldi. Yarım saniyeyi, yani 30 kareyi geçmesin.'
      : true;
  };
  TASARIM('bitir', 'Takılan kare', {
    ch: 'o',
    k: `**Kare bütçesi**, bir karenin en fazla ne kadar sürebileceğidir. Oyun saniyede 60 kare çiziyorsa her kareye **16,7 milisaniye** düşer. Hareket, çarpışma ve çizim bu sürede bitmeli.

Bir kare geç kalırsa ekran bir an donar, oyuncu buna "kasıyor" der.

Bu derste şunlar var:

- [[frames]]: her karenin kaç milisaniye sürdüğü.
- [[BUDGET]]: bir karenin en uzun süresi, 16,7.
- [[spawn_wave(count)]]: bu kadar düşman gelsin.
- [[tick()]]: her karede bir kez çalışır, o karede gelen düşman sayısını verir.`,
    b: BK('\tpass', '\tpass', T0),
    adim: [
      {
        b: 'Donmayı ölç',
        g: `Oyun akıyor gibi ama her dalgada bir an donuyor. Ortalamaya bakınca sorun görünmüyor.

- [[worst(frames)]] en uzun karenin süresini versin.
- [[hitches(frames)]] kaç karenin [[BUDGET]]'ı **aştığını** versin.

Sonra sahnede dalgayı gönder ve sonuçlara bak.`,
        i: [
          'İkisi de listeyi baştan sona gezer. Biri en büyüğü bulur, öbürü sayar.',
          'En büyüğü bulmak için: [[longest = max(longest, ms)]].',
          'Saymak için döngünün içine [[if ms > BUDGET:]] ve [[count += 1]] yaz.',
        ],
        z: BK(W1, H1, T0),
        t: [
          [
            'En kötü kare bulunuyor',
            T => {
              for (const l of [
                [8, 8, 86, 8],
                [40, 6, 6],
                [6, 7, 9.5],
              ]) {
                const r = olc(T.src, l).en,
                  b = Math.max(...l);
                if (r !== b)
                  return (
                    '[' +
                    l.join(', ') +
                    '] içinde en uzunu ' +
                    vir(b) +
                    ', worst ' +
                    (r === null ? 'bir şey döndürmedi.' : vir(r) + ' dedi.')
                  );
              }
              return true;
            },
          ],
          [
            'Geç kalan kareler sayılıyor',
            T => {
              for (const [l, b] of [
                [[8, 8, 86, 8], 1],
                [[16.7, 16.6], 0],
                [[17, 30, 6, 17], 3],
              ]) {
                const r = olc(T.src, l).tak;
                if (r !== b)
                  return (
                    '[' +
                    l.join(', ').replace(/\./g, ',') +
                    '] içinde ' +
                    b +
                    ' kare geç kaldı, hitches ' +
                    (r === null ? 'bir şey döndürmedi.' : r + ' dedi.')
                  );
              }
              return true;
            },
          ],
        ],
      },
      {
        b: 'İşi karelere böl',
        g: `Sorun belli: 40 düşman aynı karede geliyor. Her biri 2 ms sürüyor, oyunun geri kalanı 6 ms.

- [[const PER_FRAME]] yaz: bir karede en fazla kaç düşman gelsin?
- [[tick()]] sadece o kadarını getirsin, kalanı sonraki karelere bıraksın.
- Hiçbir kare 16,7 ms'yi geçmesin. Hiçbir düşman eksik kalmasın, sonuncusu da en geç yarım saniyede gelsin.`,
        i: [
          'Bir kareye kaç düşman sığar? 6 ms zaten dolu, her düşman 2 ms.',
          'O karede gelecek sayı ikisinden küçük olanı: bekleyenler ya da [[PER_FRAME]].',
          'Kaç düşman getirdiysen [[waiting]] o kadar azalsın. [[PER_FRAME]] için kareden kalan süreye kaç düşman sığdığını hesapla.',
        ],
        z: BK(W1, H1, T1, 'const PER_FRAME = 4\n'),
        t: [
          ['40 kişilik dalga donmadan geliyor', T => dalga(T, { 5: 40 }, '40 kişilik dalga')],
          [
            'Küçük dalga ve boş kareler',
            T => {
              const r = dalga(T, { 3: 1 }, 'Tek düşman');
              return r !== true ? r : dalga(T, { 3: 7 }, '7 kişilik dalga');
            },
          ],
          ['Dalga bitmeden yenisi gelirse', T => dalga(T, { 2: 20, 5: 20, 40: 13 }, 'Üst üste üç dalga')],
        ],
      },
    ],
    oyun: '40 düşman 10 kareye bölününce hepsi saniyenin altıda birinde gelir. Oyuncu yine hepsi birden geldi sanır.',
    fikir: `Oyun yine aynı işi yapıyor ama artık karelere bölüyor, o yüzden donmuyor.

Oyunun yavaşlarsa hep bu sırayla git: önce ölç, en çok zaman alan yeri bul, orayı düzelt, yeniden ölç. Tahmin ederek başlarsan çoğu zaman yanlış yeri düzeltirsin. Godot'da bunu **Profiler** ölçer. Donan kareye tıklayınca neyin ne kadar sürdüğünü gösterir.

Şimdi sıra kendi oyununu bitirmekte. Bilgisayara geç ve aşağıdaki "Bitir" projesiyle başla!`,
    kaynak: [K_OPT, K_PROF, K_YU],
    vis: { kind: 'kare' },
    q: {
      c: [
        `func _ready():
	var frames = [8, 8, 80, 8]
	var total = 0
	for ms in frames:
		total += ms
	print(total / 4, " ", frames.max())`,
        ['26 80', '8 80', '26 26'],
        `Ortalama 26 ms, ama oyuncunun gördüğü 80 ms'lik donma. Tek sayıya bakacaksan en kötüsüne bak.`,
      ],
      h: [
        `var waiting = 10

func tick():
	var born = min(waiting, 4)
	waiting = 0
	return born

func _ready():
	print(tick(), tick(), tick())`,
        5,
        '\twaiting -= born',
        '442',
        `Dört düşman doğdu, kalan altısı silindi. Sıradakiler beklemeli, yok olmamalı.`,
      ],
      k: [
        '`frames_needed(count, per_frame)`: `count` iş, karede en fazla `per_frame` tane yapılırsa kaç kare sürer?',
        `func frames_needed(count, per_frame):
	return count / per_frame`,
        `func frames_needed(count, per_frame):
	return int(ceil(float(count) / per_frame))`,
        [
          ['frames_needed(40, 4)', '10'],
          ['frames_needed(41, 4)', '11'],
          ['frames_needed(0, 4)', '0'],
        ],
      ],
    },
  });
  Object.assign(root.SOZ, { kod: { SK, SV, PL, P0 } });
  root.KARE.kod = { BK, W1, H1, T0, T1 };
})(typeof window !== 'undefined' ? window : globalThis);
