/* level_design.js — "Bölüm tasarımı" dersleri. Öğrenci odayı parçalarla kurar, editör odayı koddaki LEVEL metnine yazar;
   testler o metni okuyup game/room_builder.js'e kontrol ettirir. Tek doğru oda yok, hedefi tutan her oda geçer.
   ODA(id, başlık, { ...TASARIM alanları, parca: tepsideki parçalar, tempo: gerilim şeridi görünsün mü, ilk/cozum: oda listesi })
   Kabul edilen ve edilmeyen odalar tests/lessons/test_level_design.js'te. */
(function (root) {
  'use strict';
  const OD = () => root.ODA,
    md = root.DERSMD,
    sat = s => md(s).replace(/^<p>|<\/p>$/g, '');
  const oda = s =>
      s
        .trim()
        .split('\n')
        .map(r => '#' + r.trim() + '#'),
    KAPAK = '#'.repeat(16),
    cer = s => [KAPAK, ...oda(s), KAPAK];
  const yaz = l =>
    'extends Node\n\n' + l.map((r, i) => OD_KOD(r, l.length > 1 ? 'LEVEL_' + (i + 1) : 'LEVEL')).join('\n\n') + '\n';
  /* room_builder.js bu dosyadan sonra yüklenir, o yüzden metin burada da kurulur */
  const OD_KOD = (rows, ad) => 'const ' + ad + ' = [\n' + rows.map(r => '\t"' + r + '",').join('\n') + '\n]';

  const bellek = new Map();
  /* Koddaki odaları bir kez kontrol eder: [{ rows, r: rapor }] */
  function bak(T, kac) {
    if (bellek.has(T.src)) return bellek.get(T.src);
    const l = OD().odalar(T.src);
    if (l.length < (kac || 1))
      throw new root.GD.GDError(
        'Kodda ' + (kac > 1 ? kac + ' oda' : 'LEVEL') + ' yok. "Baştan" ile ilk haline dönebilirsin.',
      );
    const s = l.map(([ad, rows]) => {
      if (!rows)
        throw new root.GD.GDError(
          ad + ' bozulmuş: 11 satır, her satırda 16 karakter olmalı, kenarları # olmalı, bir P ve bir X bulunmalı.',
        );
      return { rows, r: OD().kontrol(rows, OD().standart().J) };
    });
    if (bellek.size > 60) bellek.clear();
    bellek.set(T.src, s);
    return s;
  }
  const YOLSUZ = {
    yok: 'Çıkışa giden bir yol bulamadım.',
    bas: 'Başlangıç dikenin üstünde.',
    ust: 'Başlangıçla çıkış iç içe.',
  };
  const rahat = r =>
    r.yol === 'rahat'
      ? true
      : YOLSUZ[r.yol] ||
        (r.yol === 'dash'
          ? 'Bu oda dash olmadan geçilmiyor.'
          : 'Geçiliyor ama kenarın ucundan zıplamak gerekiyor. Biraz kolaylaştır.');
  const dashli = r => (r.yol === 'dash' ? true : YOLSUZ[r.yol] || 'Bu oda dash atmadan da geçiliyor.');
  const var_ = (rows, c) => rows.join('').split(c).length - 1;
  /* zemindeki en geniş dikenli çukur: üstü açık, yan yana diken */
  const cukur = rows => Math.max(0, ...rows.map(r => Math.max(0, ...(r.match(/\^+/g) || []).map(x => x.length))));
  /* altında başlangıçla aynı hizada zemin olmayan paralar */
  const havada = rows => {
    const y = rows.findIndex(r => r.includes('P')),
      x = rows[y].indexOf('P');
    let z = y + 1;
    while (z < rows.length && !'#='.includes(rows[z][x])) z++;
    let n = 0;
    rows.forEach((r, b) =>
      [...r].forEach((c, a) => {
        if (c !== 'C') return;
        for (let k = b + 1; k <= z; k++) if ('#='.includes(rows[k][a])) return;
        n++;
      }),
    );
    return n;
  };
  /* başlangıç hizasındaki boşluğun iki kıyısında da para var mı: yerin son iki karesinden birinde ve karşının ilk iki karesinden birinde */
  const kiyida = rows => {
    const y = rows.findIndex(r => r.includes('P'));
    let z = y + 1,
      x = rows[y].indexOf('P');
    while (z < rows.length && !'#='.includes(rows[z][x])) z++;
    if (z >= rows.length) return false;
    const yer = a => '#='.includes(rows[z][a]),
      para = a => a > 0 && a < 15 && yer(a) && rows.slice(0, z).some(r => r[a] === 'C'),
      s = rows[y].indexOf('X') > x ? 1 : -1;
    while (x + s > 0 && x + s < 15 && yer(x + s)) x += s;
    const sol = para(x) || para(x - s);
    x += s;
    while (x > 0 && x < 15 && !yer(x)) x += s;
    return sol && (para(x) || para(x + s));
  };
  /* hızlı yolda ıskalayan aşağıdaki güvenli yola iniyor mu: hızlı yol bir boşluğun üstünden, güvenli yol en az iki kare altından geçer, hiçbir yer kapan değildir */
  const yumusakDusus = (rows, r) => {
    if (!r.hizli || !r.guvenli || r.kapan.length) return false;
    const kare = v => Math.floor(v / 32),
      dip = o => Math.max(...o.iz.flat().map(p => kare(p[1])));
    return (
      dip(r.guvenli) >= dip(r.hizli) + 2 &&
      r.hizli.iz.some(
        h =>
          h.length &&
          h.some(([px, py]) => {
            const x = kare(px),
              t = Math.max(kare(h[0][1]), kare(h[h.length - 1][1]));
            let b = kare(py) + 1;
            while (b < rows.length && !'#='.includes(rows[b][x])) b++;
            return b - 1 >= t + 2;
          }),
      )
    );
  };
  const enYuksek = r => Math.max(0, ...r.iz.map(i => i.length && Math.round((i[0][1] - i[i.length - 1][1]) / 32)));

  const K_OLCU = [
    'The Level Design Book, "Metrics" (İngilizce)',
    'https://book.leveldesignbook.com/process/blockout/metrics',
  ];
  const K_TEMPO = [
    'The Level Design Book, "Pacing" (İngilizce)',
    'https://book.leveldesignbook.com/process/preproduction/pacing',
  ];
  const K_YOL = [
    'The Level Design Book, "Critical path" (İngilizce)',
    'https://book.leveldesignbook.com/process/layout/criticalpath',
  ];
  const K_HAYASHIDA = [
    "Super Mario 3D Land'in yönetmeniyle söyleşi (İngilizce)",
    'https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director',
  ];

  function ODA(id, title, o) {
    root.TASARIM(id, title, Object.assign({ ch: 'l', vis: { kind: 'kur' } }, o));
    const L = root.LESSONS.find(l => l.id === id);
    L.kur = { parca: o.parca, tempo: !!o.tempo, iki: !!o.iki, bot: !!o.bot, src: o.src, adlar: o.adlar };
    L.ayri = !!o.ayri;
    L.ust = false;
    if (o.boss) L.vis2 = { kind: 'kur' };
  }
  const DEFTER = `Parçayı odaya sürükle ya da parçaya dokunup sonra odaya dokun. Odadaki bir parçayı tutup taşıyabilirsin, dışarı bırakırsan silinir.

Bu bölümde herkesin karakteri aynı: Zıplama ve dash derslerinde yazdığın gibi hareket ediyor, sayıları da aynı.`;
  root.ODADERS = { ODA, cer, yaz }; /* enemy_design.js de kullanır */
  const TEMEL = 'blok zemin duvar platform diken para bas cikis sil';

  /* ================= 1) ÖLÇÜNÜ BİL ================= */
  const O1 = cer(`
..............
..............
..............
..............
..............
..............
.P..........X.
####..########
####^^########`),
    O2 = cer(`
..............
..............
..............
..............
..............
..............
.P..........X.
####....######
####^^^^######`),
    O3 = cer(`
..............
..............
..............
..............
..............
..............
.P..........X.
####.....#####
####^^^^^#####`),
    O4 = cer(`
..............
..............
..............
..........X...
......########
......########
.P....########
##############
##############`);
  ODA('olcu', 'Ölçünü bil', {
    ayri: true /* her adımın odası başka */,
    parca: TEMEL,
    k:
      DEFTER +
      `

Kareleri saymak için ızgaraya bak. Karakterin boyu bir kare.`,
    b: yaz([O1]),
    oyun: 'Platform oyunlarında boşluklar karakterin zıplamasına göre çizilir. Zıplamayı sonradan değiştirirsen bölümleri de düzeltmen gerekir.',
    adim: [
      {
        b: 'Rahat zıplama',
        g: `Çukur şimdi 2 kare. Onu genişlet ama karakter hâlâ **rahat** geçsin, tam kenardan zıplaması gerekmesin.

Rahat geçilen en geniş çukuru bul! Dibini dikenle doldur ki yürüyerek geçilmesin.`,
        i: [
          'Önce oyna. Karakter çukurun ne kadar ötesine iniyor?',
          '"Sil"i seç, çukurun yanındaki blokları kaldır. Sonra dibine diken koy. Her seferinde odanın altındaki yazıya bak.',
          'Yazı "zor" deyince bir kare geri gel.',
        ],
        z: yaz([O2]),
        t: [
          ["Dash'siz rahat geçiliyor", T => rahat(bak(T)[0].r)],
          [
            'Çukur olabileceği kadar geniş',
            T => {
              const n = cukur(bak(T)[0].rows);
              return n === 4
                ? true
                : n < 4
                  ? 'En geniş dikenli çukurun ' + n + ' kare. Daha genişi de rahat geçiliyor.'
                  : 'Yan yana ' +
                    n +
                    ' diken var. Bu genişlik zıplayarak rahat geçilmez, karakter başka yoldan gidiyor olmalı.';
            },
          ],
        ],
      },
      {
        b: 'Sınır',
        g: `Şimdi çukuru **dash'siz geçilebilen** en geniş haline getir. Bu sefer zor olması normal.

Sonra oyna. Kaç denemede geçtin?`,
        i: [
          'Az önce rahat geçtiğin çukurdan ne kadar geniş olabilir?',
          'Çukuru bir kare daha genişlet.',
          'Yan yana 5 diken olmalı. 6 kareyi sadece dash ile geçersin.',
        ],
        z: yaz([O3]),
        t: [
          [
            "Dash'siz geçiliyor ama zor",
            T => {
              const r = bak(T)[0].r;
              return r.yol === 'sinir'
                ? true
                : r.yol === 'rahat'
                  ? 'Hâlâ rahat geçiliyor.'
                  : YOLSUZ[r.yol] || "Artık sadece dash'le geçiliyor.";
            },
          ],
          [
            'Çukur olabileceği kadar geniş',
            T => {
              const n = cukur(bak(T)[0].rows);
              return n === 5 ? true : 'En geniş dikenli çukurun ' + n + ' kare.';
            },
          ],
        ],
      },
      {
        b: 'En yüksek duvar',
        g: `Sıra yükseklikte. Karakterin **tek zıplayışta** çıkabildiği en yüksek duvarı kur ve çıkışı üstüne koy.

İstersen çukuru doldurabilirsin.`,
        i: [
          'Yan yana iki sütun blok koy, birer kare yükselt.',
          'Çıkışı duvarın üstüne taşı. Yoksa karakterin duvara çıkması gerekmez.',
          'Duvar 3 kare olsun. 4 kareye dash ile bile çıkamıyor.',
        ],
        z: yaz([O4]),
        t: [
          ["Çıkışa dash'siz rahat gidiliyor", T => rahat(bak(T)[0].r)],
          [
            'Yolda 3 karelik bir duvar var',
            T => {
              const n = enYuksek(bak(T)[0].r);
              return n >= 3 ? true : 'Karakterin en büyük çıkışı ' + n + ' kare. Daha yükseğe de çıkabiliyor.';
            },
          ],
        ],
      },
    ],
    fikir: `Karakterinin iki ölçüsü var: **yapabildiği** ve **rahat yaptığı**. Bu karakter 5 kareyi geçebiliyor ama her seferinde değil. 4 kareyi ise rahat geçiyor.

Bölümün çoğunu rahat ölçüyle kur. Sınırdaki zıplayışı az kullan ve bilerek koy. Yoksa oyuncu düşünce suçu kendinde mi, oyunda mı arayacağını bilemez.`,
    kaynak: [K_OLCU],
    q: {
      c: [
        `const ROW = "####....####"

func _ready():
	print(ROW.count("."))`,
        ['4', '8', '12'],
        `[[count]] metinde o karakterin kaç kez geçtiğini sayar. Çukur 4 kare.`,
      ],
      h: [
        `func can_cross(gap):
	return gap > 5

func _ready():
	print(can_cross(4))
	print(can_cross(7))`,
        2,
        '\treturn gap <= 5',
        'true\nfalse',
        `En çok 5 kare geçiliyor. Karşılaştırma ters yazılmış.`,
      ],
      k: [
        '`gap_width(row)`: satırdaki `.` sayısını döndür.',
        `func gap_width(row):
	return 0`,
        `func gap_width(row):
	return row.count(".")`,
        [
          ['gap_width("##...##")', '3'],
          ['gap_width("####")', '0'],
          ['gap_width(".#.")', '2'],
        ],
      ],
    },
  });

  /* ================= 2) YAZISIZ ÖĞRET ================= */
  const Y0 = cer(`
..............
P...........X.
###......#####
###......#####
###......#####
###......#####
###......#####
###......#####
###^^^^^^#####`),
    Y1 = cer(`
..............
P...........X.
###......#####
###......#####
####.....#####
####.....#####
####.....#####
#####....#####
####.....#####`),
    Y2 = cer(`
....C.C.......
P...........X.
###......#####
###......#####
####.....#####
####.....#####
####.....#####
#####....#####
####.....#####`);
  ODA('yazisiz', 'Yazısız öğret', {
    parca: TEMEL,
    k:
      DEFTER +
      `

Kırmızı karelere düşen oyuncu çıkışa bir daha dönemez.`,
    b: yaz([Y0]),
    oyun: "Portal'ın ilk odalarına bak. Her oda tek bir şey öğretir ve yanlış yapınca ölmezsin.",
    adim: [
      {
        b: 'Ölmeden denesin',
        g: `Oyuncu dash'i yeni aldı, ne işe yaradığını bilmiyor. Bu odadan geçmek için dash lazım ama ilk hatada ölüyor.

Odayı değiştir. Yine **sadece dash ile** geçilsin ama düşen oyuncu ölmesin, geri çıkıp yeniden denesin.`,
        i: [
          'Önce dikenleri sil. Şimdi düşen oyuncuya ne oluyor?',
          'Sol duvara basamak koy, düşen oradan geri çıksın. Bir basamak en çok 3 kare olabilir.',
          "Basamaklar sadece solda olsun. Sağdan da çıkabilirse dash'e gerek kalmaz.",
        ],
        z: yaz([Y1]),
        t: [
          ["Sadece dash'le geçiliyor", T => dashli(bak(T)[0].r)],
          [
            'Öldüren bir şey yok',
            T => {
              const { rows } = bak(T)[0];
              return var_(rows, '^') || var_(rows, 'E') ? 'Odada hâlâ diken ya da slime var.' : true;
            },
          ],
          [
            'Düşen geri çıkabiliyor',
            T => (bak(T)[0].r.kapan.length ? 'Kırmızı karelere düşen bir daha çıkamıyor.' : true),
          ],
        ],
      },
      {
        b: 'Yolu göster',
        g: `Oyuncu boşluğun başında duruyor ama nereye gideceğini bilmiyor. Yazı yazmadan göster. Dash ile geçtiği yola **en az iki para** koy.

"Yolu göster" karakterin nereden geçtiğini çizer.`,
        i: [
          'Havada duran paraları görünce oyuncu ne yapmak ister?',
          '"Yolu göster"e bas, sarı noktaların üstüne para koy.',
          'Dash dümdüz gider. Paraları zıplamanın tepesine, yan yana koy.',
        ],
        z: yaz([Y2]),
        t: [
          [
            'Paralar boşluğu gösteriyor',
            T => {
              const { rows, r } = bak(T)[0],
                n = var_(rows, 'C');
              if (!r.hizli) return YOLSUZ[r.yol];
              const h = havada(rows);
              if (h < 2 && !kiyida(rows))
                return n < 2
                  ? 'Odada ' + n + ' para var.'
                  : 'Boşluğun üstünde ' +
                      h +
                      ' para var. Paralar ya boşluğun üstünde ya da iki kıyısında dursun ki karşıya geçileceği belli olsun.';
              return r.hizli.para.length >= 2
                ? true
                : n < 2
                  ? 'Odada ' + n + ' para var.'
                  : 'Paraların sadece ' + r.hizli.para.length + ' tanesi karakterin geçtiği yolda.';
            },
          ],
          ['Bütün paralara ulaşılıyor', T => (bak(T)[0].r.paraYok.length ? 'Ulaşılamayan para var.' : true)],
        ],
      },
    ],
    fikir: `Tek kelime yazmadan dash'i öğrettin. Çünkü odadan başka türlü çıkılmıyor, denerken ölünmüyor ve paralar yolu gösteriyor.

Yeni bir hareketi önce böyle bir yerde ver. Oyuncu öğrenince diken koy. Tasarımcılar buna **teach, test, twist** diyor: öğret, sına, şaşırt.`,
    kaynak: [K_TEMPO, K_HAYASHIDA],
    q: {
      c: [
        `var steps = ["teach", "test", "twist"]

func _ready():
	print(steps[0])
	print(steps[-1])`,
        ['teach\ntwist', 'teach\ntest', 'twist\nteach'],
        `[[-1]] sondan ilk elemandır.`,
      ],
      h: [
        `const ROW = "#P.^^..X#"

func _ready():
	var deadly = 0
	for tile in ROW:
		if tile == "X":
			deadly += 1
	print(deadly)`,
        6,
        '\t\tif tile == "^":',
        '2',
        `Öldüren kare [[^]]. Kod dikeni değil çıkışı sayıyordu.`,
      ],
      k: [
        '`is_safe(rows)`: satırların hiçbirinde `^` yoksa `true` döndür.',
        `func is_safe(rows):
	return false`,
        `func is_safe(rows):
	for row in rows:
		if "^" in row:
			return false
	return true`,
        [
          ['is_safe(["#..#", "####"])', 'true'],
          ['is_safe(["#..#", "#^^#"])', 'false'],
          ['is_safe([])', 'true'],
        ],
      ],
    },
  });

  /* ================= 3) RİSKLİ KESTİRME ================= */
  const R0 = cer(`
..............
..............
..............
..............
..............
..............
.P..........X.
###.....######
###^^^^^######`),
    R1 = cer(`
..............
..............
..=========...
..............
===...........
..............
.P..........X.
###.....######
###^^^^^######`),
    R2 = cer(`
..............
..............
..=========...
..............
===...........
....CCC.......
.P..........X.
###.....######
###^^^^^######`);
  ODA('kestirme', 'Riskli kestirme', {
    iki: true,
    parca: TEMEL.replace(' sil', ' yay sil'),
    k:
      DEFTER +
      `

- **Güvenli yol:** bütün zıplayışları rahat, altında hiç diken yok.
- **Hızlı yol:** çıkışa en çabuk varan yol. Zor zıplayışlar ve dash olabilir.

"Yolu göster" güvenli yolu yeşil, hızlı yolu sarı çizer.

Yay karakteri 6 kare yukarı fırlatır.`,
    b: yaz([R0]),
    oyun: "Sonic'te üst yol daha hızlıdır. Ama düşersen alttaki yavaş yola inersin.",
    adim: [
      {
        b: 'İkinci yol',
        g: `Bu odada tek yol var, o da dikenlerin üstünden geçiyor. Yeni oyuncu burada takılır.

Odaya dikensiz, **güvenli bir yol** ekle. Daha uzun sürsün, yoksa kimse kestirmeyi seçmez.

Hızlı yol riskli kalsın. Altında dikenler dursun ya da ıskalayan oyuncu aşağıdaki yavaş yola düşsün.`,
        i: [
          'Dikenlerin üstüne bir köprü koyabilirsin. Karakter düşünce köprüye iner.',
          'Köprüye çıkmak için sola bir platform koy. Bir çıkış en çok 3 kare olsun.',
          'Köprü dikenlerin iki yanından da biraz uzun olsun. Yukarıdan gitmek zaten daha uzun sürer.',
        ],
        z: yaz([R1]),
        t: [
          [
            'Güvenli yol var',
            T => {
              const r = bak(T)[0].r;
              return r.guvenli ? true : YOLSUZ[r.yol] || 'Her yolda ya zor bir zıplayış var ya da altında diken.';
            },
          ],
          [
            'Hızlı yolun bir riski var',
            T => {
              const { rows, r } = bak(T)[0];
              return r.hizli && (r.hizli.diken || yumusakDusus(rows, r))
                ? true
                : 'Hızlı yolda ıskalamanın bir bedeli yok. Altında diken olsun ya da düşen oyuncu yavaş yola insin.';
            },
          ],
          [
            'Güvenli yol en az 1,5 kat uzun sürüyor',
            T => {
              const r = bak(T)[0].r,
                v = x => x.toFixed(1).replace('.', ',');
              if (!r.guvenli) return 'Önce güvenli bir yol gerekiyor.';
              return r.guvenli.sure >= r.hizli.sure * 1.5
                ? true
                : 'Güvenli yol ' + v(r.guvenli.sure) + ', hızlı yol ' + v(r.hizli.sure) + ' saniye. Fark az.';
            },
          ],
        ],
      },
      {
        b: 'Riskin karşılığı',
        g: 'Acelesi olmayan oyuncu hep güvenli yoldan gider. Kestirmeyi seçmesi için bir sebep ver. **Sadece hızlı yoldan geçenin alabildiği** en az iki para koy. Hızlı yolda toplanan para, güvenli yoldakinden çok olsun.',
        i: [
          'Güvenli yoldan giden hangi paraları alıyor?',
          'Paraları köprüye değil, dikenlerin üstündeki boşluğa koy.',
          'Paralar köprüden iki kare aşağıda, karakterin havada geçtiği yerde olsun.',
        ],
        z: yaz([R2]),
        t: [
          [
            'Sadece kestirmede alınan iki para var',
            T => {
              const r = bak(T)[0].r;
              if (!r.guvenli) return 'Güvenli yol kayboldu.';
              const n = r.hizli.para.filter(p => !r.guvenli.para.includes(p)).length;
              return n >= 2 ? true : 'Sadece hızlı yoldan geçenin aldığı ' + n + ' para var.';
            },
          ],
          [
            'Kestirme daha çok para veriyor',
            T => {
              const r = bak(T)[0].r;
              if (!r.guvenli) return 'Güvenli yol kayboldu.';
              const h = r.hizli.para.length,
                g = r.guvenli.para.length;
              return h > g
                ? true
                : 'Hızlı yolda ' + h + ', güvenli yolda ' + g + ' para var. Güvenli yol hem kolay hem zengin.';
            },
          ],
        ],
      },
    ],
    fikir: `İki yol da çıkışa gidiyor ama biri zaman ve para kazandırıyor, öbürü canını koruyor. Oyuncu hangisini istediğini kendi seçiyor.

Kestirme koyarken üç şeye dikkat et:

- İki yol da baştan görünsün.
- Tehlike, ödülden önce belli olsun.
- Güvenli yoldan gitmek ceza gibi olmasın.

Bazı oyuncular kestirmeyi hiç görmez. Oyunu bitirmek için şart olan bir şeyi oraya koyma.`,
    kaynak: [
      K_YOL,
      ['Sid Meier, "Interesting Decisions" konuşması (İngilizce)', 'https://gdcvault.com/play/1015756/Interesting'],
    ],
    q: {
      c: [
        `func _ready():
	var safe = 3.0
	var fast = 1.5
	print(safe / fast)`,
        ['2.0', '1.5', '4.5'],
        `Güvenli yol iki kat uzun sürüyor. İkisi de [[float]] olduğu için sonuç da öyle.`,
      ],
      h: [
        `func pick_path(lives):
	if lives > 1:
		return "safe"
	return "risky"

func _ready():
	print(pick_path(1))
	print(pick_path(3))`,
        2,
        '\tif lives <= 1:',
        'safe\nrisky',
        `Tek canı kalan güvenli yolu seçmeli. Karşılaştırma ters yazılmış.`,
      ],
      k: [
        '`is_worth_it(risky_coins, safe_coins)`: riskli yolda en az 2 para fazlaysa `true` döndür.',
        `func is_worth_it(risky_coins, safe_coins):
	return false`,
        `func is_worth_it(risky_coins, safe_coins):
	return risky_coins - safe_coins >= 2`,
        [
          ['is_worth_it(3, 1)', 'true'],
          ['is_worth_it(3, 2)', 'false'],
          ['is_worth_it(0, 4)', 'false'],
        ],
      ],
    },
  });

  /* ================= 4) NEFES ================= */
  const N0 = cer(`
..............
..............
..............
..............
..............
..............
P..^.^E.^.^.X.
##############
##############`),
    N1 = cer(`
..............
..............
..............
..............
..............
..............
P..^..K..^^.X.
##############
##############`);
  ODA('nefes', 'Nefes', {
    parca: TEMEL.replace(' para', ' slime para').replace(' sil', ' yay bayrak sil'),
    tempo: true,
    k:
      DEFTER +
      `

Odanın altındaki şerit yolun **temposunu** gösterir. Soldan sağa oku:

- Kırmızı: hemen yanında ya da altında diken veya slime var.
- Yeşil: rahat bir yer.`,
    g: `Bu odada baştan sona tehlike var. Oyuncu hiç duramıyor, bir süre sonra dikenlere alışıyor.

Parçaların yerini değiştir. Oda sakin başlasın ve dash'siz geçilsin. Sonra şu iki ritimden birini kur:

- **Sakin, gergin, sakin, gergin.** Ortadaki dinlenme en az 3 kare sürsün. Gergin yerlerden biri öbüründen zor olsun, orada en az iki tehlike yan yana dursun.
- **Uzun sakinlik, tek büyük zirve.** En az 5 kare sakin geçsin, sonra en az üç tehlike yan yana gelsin.`,
    b: yaz([N0]),
    z: yaz([N1]),
    i: [
      'Şeride bak. Hangi dikeni kaldırırsan ortada yeşil bir yer açılır?',
      'Tehlikeleri iki gruba topla. İlkinde tek diken, ikincisinde yan yana iki diken olsun.',
      'Bir dikenin iki yanındaki kareler de gergin sayılır. İki grup arasında 5 boş kare bırak.',
    ],
    t: [
      [
        "Dash'siz geçiliyor",
        T => {
          const r = bak(T)[0].r;
          return ['rahat', 'sinir'].includes(r.yol) ? true : YOLSUZ[r.yol] || 'Bu oda dash olmadan geçilmiyor.';
        },
      ],
      [
        'Oda sakin başlıyor',
        T => {
          const r = bak(T)[0].r;
          if (!r.tempo) return YOLSUZ[r.yol];
          const d = OD().dalga(r.tempo);
          return d.length && d[0][0] === 0 && d[0][1] >= 2 ? true : 'Başlangıcın dibinde tehlike var.';
        },
      ],
      [
        'Gerilim yükselip alçalıyor',
        T => {
          const r = bak(T)[0].r;
          if (!r.tempo) return YOLSUZ[r.yol];
          const d = OD().dalga(r.tempo),
            g = d.filter(x => x[0]).map(x => x[1]);
          if (!g.length) return 'Yolda hiç tehlike yok.';
          if (g.length === 1)
            return d[0][0] === 0 && d[0][1] >= 5 && g[0] >= 5
              ? true
              : d[0][0] || d[0][1] < 5
                ? 'Yolun gergin kısmı tek parça. Ya araya bir dinlenme koy ya da zirveden önce en az 5 kare sakin bırak.'
                : 'Tek zirve var ama küçük. En az üç tehlikeyi yan yana koy.';
          const n = Math.max(0, ...d.filter((x, i) => !x[0] && i && i < d.length - 1).map(x => x[1]));
          return n >= 3 ? true : 'Dinlenme sadece ' + n + ' kare.';
        },
      ],
      [
        'Zorluk hep aynı değil',
        T => {
          const r = bak(T)[0].r;
          if (!r.tempo) return YOLSUZ[r.yol];
          const g = OD()
            .dalga(r.tempo)
            .filter(x => x[0])
            .map(x => x[1]);
          return Math.max(0, ...g) >= 4
            ? true
            : g.length
              ? 'Gergin yerlerin hepsinde tek tehlike var, oda sönük kalıyor. Birinde en az iki tehlike yan yana dursun.'
              : 'Yolda hiç tehlike yok.';
        },
      ],
    ],
    oyun: "Resident Evil'da kayıt odasında sakin bir müzik çalar. Oyuncu orada dinlenir, dışarı çıkınca yine gerilir.",
    fikir: `Sakin yerler olunca gergin yerler daha çok hissedilir. Hep tehlike varsa çoğu oyuncu bir süre sonra alışır.

Bölüme sakin başla, sonra gerilimi artır, biraz dinlendir, yine artır. Checkpoint'i, parayı ve yeni şeyleri sakin yerlere koy.`,
    kaynak: [K_TEMPO],
    q: {
      c: [
        `func _ready():
	var tempo = [0, 1, 0, 1]
	var tense = 0
	for t in tempo:
		tense += t
	print(tense)`,
        ['2', '4', '1'],
        `Listede iki tane 1 var. İki gergin yer.`,
      ],
      h: [
        `func longest_rest(tempo):
	var best = 0
	var now = 0
	for t in tempo:
		if t == 0:
			now += 1
			best = max(best, now)
		else:
			best = 0
	return best

func _ready():
	print(longest_rest([0, 0, 0, 1, 0]))`,
        9,
        '\t\t\tnow = 0',
        '3',
        `Tehlike gelince o anki sayaç sıfırlanmalı, en iyi sonuç değil.`,
      ],
      k: [
        '`count_tense(tempo)`: listedeki `1` sayısını döndür.',
        `func count_tense(tempo):
	return 0`,
        `func count_tense(tempo):
	return tempo.count(1)`,
        [
          ['count_tense([0, 1, 1])', '2'],
          ['count_tense([])', '0'],
          ['count_tense([0, 0])', '0'],
        ],
      ],
    },
  });

  /* ================= BOSS ================= */
  const B0 = cer(`
..............
..............
..............
..............
..............
..............
.P..........X.
##############
##############`),
    B2 = cer(`
..............
..............
..............
..............
..............
..............
.P..........X.
###......#####
###^^^^^^#####`),
    B3 = cer(`
..............
..............
...........X..
..........####
..........####
..........####
.P.......Y####
###......#####
###^^^^^^#####`);
  ODA('boss-l', 'Boss: Bölüm Bekçisi', {
    boss: { ad: 'Bölüm Bekçisi', tip: 'golem', renk: '#3f8f86' },
    parca: TEMEL.replace(' para', ' slime para').replace(' sil', ' yay bayrak anahtar kapi sil'),
    tempo: true,
    adlar: ['Öğret', 'Sına', 'Şaşırt'],
    k:
      DEFTER +
      `

Üstteki düğmelerle odalar arasında geçersin. "Oyna" seçili odadan başlar, geçince sıradaki oda açılır.

Kapı, anahtar alınınca açılır. Checkpoint'e dokunan oyuncu düşünce oradan başlar.`,
    g: `Üç boş odan var. Üçünü de **dash** üzerine kur, her oda biraz daha zor olsun.

- **Öğret:** sadece dash ile geçilsin. Düşen ölmesin ve geri çıkabilsin.
- **Sına:** yine dash gereksin ama yolun altında diken olsun.
- **Şaşırt:** dash tek başına yetmesin. Yayla ya da anahtarla birlikte kullanılsın.

Hiçbir odada oyuncunun sıkışıp kalacağı bir yer olmasın.`,
    b: yaz([B0, B0, B0]),
    z: yaz([Y2, B2, B3]),
    i: [
      'İlk oda için "Yazısız öğret" dersinde kurduğun odayı hatırla.',
      'İkinci odaya 6 kare genişliğinde dikenli bir çukur koy.',
      'Üçüncü odada çıkışı 4 kareden yükseğe koy, yay olmadan çıkılamasın. Yayı da çukurun öbür yanına koy.',
    ],
    t: [
      ["Öğret: sadece dash'le geçiliyor", T => dashli(bak(T, 3)[0].r)],
      [
        'Öğret: düşen ölmüyor',
        T => {
          const { rows, r } = bak(T, 3)[0];
          return var_(rows, '^') || var_(rows, 'E') ? 'İlk odada öldüren bir şey var.' : YOLSUZ[r.yol] || true;
        },
      ],
      ['Sına: dash gerekiyor', T => dashli(bak(T, 3)[1].r)],
      [
        'Sına: yolun altında diken var',
        T => {
          const r = bak(T, 3)[1].r;
          return r.hizli && r.hizli.diken ? true : 'İkinci odada yanlış yapmanın bedeli yok.';
        },
      ],
      ['Şaşırt: dash gerekiyor', T => dashli(bak(T, 3)[2].r)],
      [
        'Şaşırt: dash tek başına yetmiyor',
        T => {
          const { rows, r } = bak(T, 3)[2];
          if (YOLSUZ[r.yol]) return YOLSUZ[r.yol];
          if (!var_(rows, 'Y') && !var_(rows, 'A')) return 'Üçüncü odada yay da anahtar da yok.';
          return OD().kontrol(
            rows.map(x => x.replace(/[YA]/g, '.')),
            OD().standart().J,
          ).yol === 'yok'
            ? true
            : 'Yayı ve anahtarı kaldırınca da geçiliyor. Demek ki onlara gerek yok.';
        },
      ],
      [
        "Şaşırt: anahtar dash'le alınıyor",
        T => {
          const { rows } = bak(T, 3)[2];
          if (!var_(rows, 'A') || var_(rows, 'Y')) return true;
          const y = OD().kontrol(
            rows.map(x => x.replace('X', '.').replace(/A/g, 'X').replace(/D/g, '#')),
            OD().standart().J,
          ).yol;
          return y === 'dash'
            ? true
            : 'Anahtara dash atmadan ulaşılıyor. Anahtarı dash gereken bir yere koy ki ikisi birlikte kullanılsın.';
        },
      ],
      [
        'Hiçbir odada kapana kısılınmıyor',
        T => {
          const i = bak(T, 3).findIndex(o => o.r.kapan.length);
          return i < 0 ? true : i + 1 + '. odada kırmızı karelere düşen çıkışa dönemiyor.';
        },
      ],
    ],
    oyun: "Super Mario 3D Land'in bölümleri tek bir fikri alır: önce tanıtır, geliştirir, şaşırtır, sonunda bir kez daha kullandırır.",
    fikir: `Üç odada da aynı hareket var ama her odada başka bir şey yapıyorsun. Oyuncu bu yüzden sıkılmıyor.

Oyununa yeni bir mekanik eklemeden önce elindekine bak. Onu öğrettin mi, sınadın mı, şaşırttın mı? Eksik varsa önce onu tamamla.`,
    kaynak: [K_HAYASHIDA, K_TEMPO],
  });
  const B = root.LESSONS.find(l => l.id === 'boss-l');
  B.planSoru = ["Şaşırt odasında dash'i neyle birleştireceksin?", 'Oyuncu o odada ilk olarak neyi yanlış yapar?'].map(
    sat,
  );
  B.plan = [
    'Dash ve yay: önce çukuru geç, sonra yayla yukarı çık. Oyuncu yayı görmeden dash atarsa çukura düşer.',
    "Dash ve anahtar: anahtar çukurun öbür yanında, kapı başlangıcın arkasında. Oyuncu dash'i dönüşte de kullanır.",
    "Yay ve havada dash: yayla yüksel, tepede yana dash at. İlk denemede dash'i erken atar.",
  ].map(sat);
})(typeof window !== 'undefined' ? window : globalThis);
