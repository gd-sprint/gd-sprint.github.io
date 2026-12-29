/* expected_value.js — "Riskli sandık": beklenen değer. Öğrenci bir şansın ortalamasını hesaplar, sonra sandığın ödülünü ona göre seçer.
   Sahnesi ui/scenes/chance_view.js'te, aynı fonksiyonları çağırır. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    v1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const sabitler = src => {
    const G = root.MADEN.oyun(src),
      s = k => G.sabit(k);
    return { safe: s('SAFE'), chance: s('RISK_CHANCE'), win: s('RISK_WIN'), lose: s('RISK_LOSE') };
  };
  const ortalama = s => s.chance * s.win + (1 - s.chance) * s.lose;
  root.SANS = { sabitler, ortalama };

  const KOD = (win, a, b, c) => `
const SAFE = 20.0
const RISK_CHANCE = 0.25
const RISK_WIN = ${win}
const RISK_LOSE = -20.0

func expected(chance, win, lose):
${a}

func should_risk(chance, win, lose, safe):
${b}

func fair_win(chance, lose, safe):
${c}
`;
  root.TASARIM('beklenen', 'Riskli sandık', {
    k: `Mağarada iki sandık var. Sağlam sandık her zaman 20 altın veriyor. Riskli sandık bazen çok veriyor, bazen altınını alıyor. Hangisini açmak daha iyi?

Tek bir denemeye bakıp bunu bilemezsin. Aynı sandığı çok kez açtığını düşün ve **deneme başına** eline ne geçtiğine bak. Bu ortalamaya **beklenen değer** (expected value) denir.

Mesela bir sandık on seferin üçünde 50 altın versin, yedisinde 10 altın alsın:

- On denemede 3 × 50 = 150 altın kazanırsın.
- 7 × 10 = 70 altın kaybedersin.
- Elinde 80 altın kalır, yani deneme başına **8 altın**.

Kodda ihtimal 0 ile 1 arasında yazılır. %30 yerine 0.3 yazarsın. Tutmama ihtimali de [[1.0 - 0.3]], yani 0.7 olur.

Oyuncu bu hesabı kafasından yapmaz ama birkaç denemede sezer. Riskli yol ortalamada kötüyse bir süre sonra oraya kimse gitmez.`,
    g: `Riskli sandık on denemenin iki üçünde tutuyor ama oyuncular onu açmayı bıraktı. Önce hesabı yaz, sonra sandığı düzelt.

- [[expected(chance, win, lose)]]: bir denemenin ortalaması. [[win]] tutunca, [[lose]] tutmayınca altının ne kadar değiştiği. Kayıp eksi sayı olarak gelir, mesela -20.
- [[should_risk(chance, win, lose, safe)]]: riskli sandığın ortalaması [[safe]] sayısından büyükse [[true]].
- [[fair_win(chance, lose, safe)]]: riskli sandığın ortalaması tam [[safe]] olsun diye [[win]] kaç olmalı?
- Son olarak [[RISK_WIN]] sayısını seç. Riskli sandığın ortalaması [[SAFE]] sayısından **en az %10, en çok %50** fazla olsun. Öbür sabitlere dokunma.`,
    b: KOD('60.0', '\treturn 0.0', '\treturn false', '\treturn 0.0'),
    z: KOD(
      '160.0',
      '\treturn chance * win + (1.0 - chance) * lose',
      '\treturn expected(chance, win, lose) > safe',
      '\treturn (safe - (1.0 - chance) * lose) / chance',
    ),
    i: [
      "100 deneme yaptığını düşün. Kaçı tutar, kaçı tutmaz? Toplam altını bulup 100'e böl.",
      'Tutan kısım [[chance * win]]. Tutmayanların payı [[1.0 - chance]]. [[lose]] zaten eksi olduğu için ikisini topla.',
      '[[fair_win]] aynı hesabın tersi. [[safe]] sayısından tutmayan kısmı çıkar, kalanı [[chance]] ile böl. [[RISK_WIN]] için önce bu sayıyı bul, sonra biraz üstüne çık.',
    ],
    t: [
      ['expected(0.5, 40.0, 0.0)', '20.0', 'Yarı ihtimalle 40, yarı ihtimalle 0'],
      ['is_equal_approx(expected(0.3, 50.0, -10.0), 8.0)', 'true', 'Konudaki örnek 8 veriyor'],
      ['is_equal_approx(expected(0.25, 60.0, -20.0), 0.0)', 'true', 'Şimdiki riskli sandığın ortalaması 0'],
      [
        '[should_risk(0.5, 60.0, 0.0, 20.0), should_risk(0.5, 40.0, 0.0, 20.0), should_risk(0.1, 100.0, 0.0, 20.0)]',
        '[true, false, false]',
        'Ortalama büyükse riske değer, eşitse değmez',
      ],
      [
        '[is_equal_approx(fair_win(0.5, 0.0, 20.0), 40.0), is_equal_approx(fair_win(0.25, -20.0, 20.0), 140.0), is_equal_approx(fair_win(0.1, -5.0, 10.0), 145.0)]',
        '[true, true, true]',
        'fair_win iki sandığı eşitliyor',
      ],
      [
        'Öbür sabitler aynı',
        T => {
          const s = sabitler(T.src);
          return s.safe === 20 && Math.abs(s.chance - 0.25) < 1e-9 && s.lose === -20
            ? true
            : 'SAFE 20, RISK_CHANCE 0.25, RISK_LOSE -20 kalmalıydı. Sadece RISK_WIN değişsin.';
        },
      ],
      [
        'Riskli sandık %10 ile %50 arası daha iyi',
        T => {
          const s = sabitler(T.src),
            o = ortalama(s);
          return o < s.safe * 1.1 - 1e-6
            ? 'RISK_WIN ' +
                v1(s.win) +
                ' iken riskli sandığın ortalaması ' +
                v1(o) +
                ' altın. En az ' +
                v1(s.safe * 1.1) +
                ' olmalı, yoksa kimse açmaz.'
            : o > s.safe * 1.5 + 1e-6
              ? 'RISK_WIN ' +
                v1(s.win) +
                ' iken ortalama ' +
                v1(o) +
                ' altın. En çok ' +
                v1(s.safe * 1.5) +
                ' olmalı, yoksa sağlam sandığa kimse bakmaz.'
              : true;
        },
      ],
    ],
    oyun: 'Rol yapma oyunlarında bir silahın saniyede kaç hasar verdiği de böyle bulunur: vuruşun ortalaması, kritik vuruş ihtimaliyle birlikte hesaplanır.',
    fikir: `Riskli yolun oynanması için ortalamada biraz önde olması gerekti. Çok öne geçseydi sağlam sandığın bir anlamı kalmazdı.

Ortalama her şeyi anlatmaz. Oyuncu bir şansı sadece bir kez deneyebiliyorsa ya da kaybedince oyun bitiyorsa, ortalaması iyi olsa bile sağlam yolu seçebilir. Oyununda şans olan her yere şunu sor: Oyuncu bunu kaç kez deneyecek, kaybedince elinde ne kalacak?`,
    kaynak: [
      ['Ian Schreiber, Game Balance Concepts (ücretsiz ders, İngilizce)', 'https://gamebalanceconcepts.wordpress.com/'],
    ],
    vis: { kind: 'sans' },
    q: {
      c: [
        `
func _ready():
	var chance = 0.2
	var win = 50.0
	var lose = -10.0
	print(chance * win + (1.0 - chance) * lose)`,
        ['2.0', '40.0', '10.0'],
        'Tutan kısım 10, tutmayan kısım eksi 8. Toplamı 2.',
      ],
      h: [
        `
func expected(chance, win, lose):
	return chance * win + chance * lose

func _ready():
	print(expected(0.25, 40.0, -20.0))`,
        2,
        '\treturn chance * win + (1.0 - chance) * lose',
        '-5.0',
        'Kayıp, tutmayan denemelerin payıyla çarpılmalı. Hatalı hali 5 veriyor ve kötü bir sandığı iyi gösteriyor.',
      ],
      k: [
        '`average_damage(damage, crit_chance)`: vuruş `damage` kadar vuruyor. Kritik olursa iki katı vuruyor. `crit_chance` 0 ile 1 arasında. Vuruş başına ortalama hasar kaç?',
        `
func average_damage(damage, crit_chance):
	return damage`,
        `
func average_damage(damage, crit_chance):
	return damage * (1.0 + crit_chance)`,
        [
          ['average_damage(10.0, 0.5)', '15.0'],
          ['average_damage(20.0, 0.0)', '20.0'],
          ['average_damage(8.0, 1.0)', '16.0'],
        ],
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
