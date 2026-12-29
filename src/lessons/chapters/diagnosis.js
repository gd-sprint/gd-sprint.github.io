/* diagnosis.js — "Oyunum neden sıkıcı?" dersi. Beş küçük oyunun her birinde tek bir kural bozuk, hangisi olduğu yazmaz.
   TESHIS: olc(src) 60 oyuncuyu oynatıp beş ölçümü verir, izle(src) tek bir oyuncunun olay listesini verir (diagnosis_view.js oynatır). */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    ODA = 8,
    KALP = 5,
    OYUNCU = 60,
    tam = Math.round,
    yz = x => '%' + tam(x * 100),
    vir = x => String(tam(x * 10) / 10).replace('.', ',');
  const zar = t => () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  /* kural: [sevilen oyundaki değeri, en az, en çok] */
  const KURAL = { WALK: [3, 0, 60], WARNING: [0.7, 0, 10], SWORD: [3, 1, 99], BOW: [3, 1, 99], POTION: [20, 1, 9999] };
  const IYI = Object.fromEntries(Object.entries(KURAL).map(([k, v]) => [k, v[0]])),
    ARTAN = 'return 1 + room / 2',
    IYIDUS = [1, 2, 2, 3, 3, 4, 4, 5];
  /* oyuncular ne dedi: sebebi değil, ne hissettiklerini söylerler */
  const OYUN = {
    1: {
      ne: 'long_walk',
      k: { WALK: 11 },
      laf: ['Dördüncü odada telefonu bıraktım.', 'Dövüşleri sevdim ama oyun bana yavaş geldi.'],
    },
    2: {
      ne: 'one_weapon',
      k: { SWORD: 8 },
      laf: ['Bütün dövüşler birbirine benziyor.', 'Bitirdim ama ne yaptığımı hatırlamıyorum.'],
    },
    3: {
      ne: 'useless_gold',
      k: { POTION: 500 },
      laf: ['Biraz amaçsız geldi.', 'Tek kalple yürüdüm, çok gerildim. Sonra da öldüm.'],
    },
    4: { ne: 'flat_rooms', f: 'return 3', laf: ['İlk iki oda çok iyiydi.', 'Sonlara doğru esnemeye başladım.'] },
    5: { ne: 'unfair_trap', k: { WARNING: 0.15 }, laf: ['Bu oyun çok zor.', 'Dikkat ettim ama yine öldüm.'] },
  };
  const SEBEP = {
    one_weapon: ['Hep aynı silah kazandırıyor', 'weapons'],
    unfair_trap: ['Tuzağı görüp kaçmaya vakit yok', 'traps'],
    long_walk: ['Bir şey olmadan geçen süre uzun', 'time'],
    useless_gold: ['Toplanan altın bir işe yaramıyor', 'shop'],
    flat_rooms: ['Oyun ilerledikçe değişmiyor', 'rooms'],
  };
  /* ad, sayının adı, değer → yazı, [en az, en çok], altta ve üstte kalınca ne demek */
  const OLCUM = {
    weapons: [
      'Hangi silah ne kadar kullanıldı?',
      'En çok kullanılan silahın payı',
      yz,
      0.4,
      0.75,
      '',
      'Bir silah öbürünü boşa çıkarıyor.',
    ],
    traps: [
      'Tuzak kaç kişiyi vurdu?',
      'Tuzağa yakalananlar',
      yz,
      0.02,
      0.55,
      'Tuzak artık kimseye değmiyor, tuzak olmaktan çıktı.',
      'Tuzak çok kişiyi vuruyor.',
    ],
    time: [
      'Süre neyle geçti?',
      'Boş yürüyerek geçen süre',
      yz,
      0.1,
      0.4,
      'Oyuncu iki oda arasında hiç dinlenemiyor.',
      'Oyuncu sürenin çoğunda sadece yürüyor.',
    ],
    shop: [
      'Altınla ne alındı?',
      'Oyuncu başına alınan iksir',
      vir,
      0.5,
      3.4,
      'Oyuncular altınla neredeyse hiçbir şey almıyor.',
      'Oyuncular durmadan iksir alıyor, ölmek zorlaşıyor.',
    ],
    rooms: [
      'Hangi oda ne kadar zor?',
      'Son iki odanın düşmanı, ilk iki odaya göre',
      x => vir(x) + ' kat',
      1.3,
      5.6,
      'Son odalar baştakilerden zor değil.',
      'Son odalar bir anda çok zorlaşıyor.',
    ],
  };
  function kurallar(src) {
    const G = root.MADEN.oyun(src),
      k = {};
    for (const ad in KURAL) {
      const v = G.sabit(ad),
        [, a, b] = KURAL[ad];
      if (v < a || v > b)
        throw new GD.GDError(ad + ' ' + String(a).replace('.', ',') + ' ile ' + b + ' arasında olsun.');
      k[ad] = v;
    }
    if (!G.cls.funcs.has('enemies')) throw new GD.GDError('enemies fonksiyonu silinmiş, oyun onu çağırıyor.');
    const o = G.yeni(),
      dus = [];
    for (let i = 1; i <= ODA; i++) {
      const v = G.cal(o, 'enemies', [i]);
      if (typeof v !== 'number' && !(v instanceof GD.F))
        throw new GD.GDError('enemies(' + i + ') bir sayı döndürmeli.');
      const n = Math.floor(N(v));
      if (n < 0 || n > 30)
        throw new GD.GDError('enemies(' + i + ') ' + n + ' verdi. Bir odada 0 ile 30 arası düşman olsun.');
      dus.push(n);
    }
    return { k, dus };
  }
  /* bir oyuncu, sekiz oda. olay: [tür, süre, oda, ...] */
  function kosu({ k, dus }, tohum, olay) {
    const r = zar(tohum),
      tepki = 0.3 + r() * 0.3,
      s = { kalp: KALP, altin: 0, iksir: 0, yuru: 0, sure: 0, silah: [0, 0], tuzak: 0, tuzakN: 0, oda: 0 },
      y = (t, d, ...x) => {
        s.sure += d;
        if (olay) olay.push([t, d, s.oda, s.kalp, s.altin, ...x]);
      };
    for (let i = 1; i <= ODA && s.kalp > 0; i++) {
      s.oda = i;
      s.yuru += k.WALK;
      y('yuru', k.WALK);
      s.tuzakN++;
      const vur = tepki + r() * 0.4 > k.WARNING;
      if (vur) {
        s.tuzak++;
        s.kalp--;
      }
      y('tuzak', 1.5, vur);
      if (s.kalp <= 0) break;
      for (let j = 0; j < dus[i - 1] && s.kalp > 0; j++) {
        const ucan = r() < 0.5,
          kl = ucan ? k.SWORD / 2 : k.SWORD,
          ya = ucan ? k.BOW : k.BOW / 2,
          w = kl > ya || (kl === ya && !ucan) ? 0 : 1;
        s.silah[w]++;
        const c = r() < 0.06 + 0.02 * (dus[i - 1] - 1);
        if (c) s.kalp--;
        s.altin += 3;
        y('dovus', 1 + Math.ceil(6 / Math.max(kl, ya)) * 0.6, ucan, w, c, dus[i - 1] - j);
      }
      while (s.kalp > 0 && s.kalp <= 3 && s.altin >= k.POTION) {
        s.altin -= k.POTION;
        s.kalp++;
        s.iksir++;
        y('iksir', 0.8);
      }
    }
    s.bitti = s.kalp > 0;
    y(s.bitti ? 'son' : 'oldu', 1.5);
    return s;
  }
  function olc(src) {
    const K = kurallar(src),
      t = { w: [0, 0], tu: 0, tn: 0, yu: 0, su: 0, ik: 0, bi: 0 };
    for (let i = 0; i < OYUNCU; i++) {
      const s = kosu(K, 31 + i * 7919);
      t.w[0] += s.silah[0];
      t.w[1] += s.silah[1];
      t.tu += s.tuzak;
      t.tn += s.tuzakN;
      t.yu += s.yuru;
      t.su += s.sure;
      t.ik += s.iksir;
      t.bi += s.bitti;
    }
    const d = K.dus,
      bas = d[0] + d[1],
      son = d[6] + d[7];
    return {
      weapons: Math.max(...t.w) / Math.max(1, t.w[0] + t.w[1]),
      traps: t.tu / t.tn,
      time: t.yu / t.su,
      shop: t.ik / OYUNCU,
      rooms: son / Math.max(1, bas),
      biten: t.bi / OYUNCU,
      silah: t.w,
      dus: d,
    };
  }
  const metin = (src, ad) => {
    const m = new RegExp('^const[ \\t]+' + ad + '\\b[^=\\n]*=[ \\t]*"([^"\\n]*)"', 'm').exec(src);
    if (!m) throw new GD.GDError('const ' + ad + ' satırı silinmiş ya da tırnak içinde değil.');
    return m[1];
  };
  const no = src => {
    const v = root.MADEN.oyun(src).sabit('GAME');
    if (!OYUN[v]) throw new GD.GDError('GAME 1 ile 5 arasında olsun.');
    return v;
  };
  const durum = (m, v) => (v < OLCUM[m][3] ? -1 : v > OLCUM[m][4] ? 1 : 0);
  const asil = n => ({ k: Object.assign({}, IYI, OYUN[n].k), dus: OYUN[n].f ? Array(ODA).fill(3) : IYIDUS });
  /* kural değişiklikleri: bozuk oyunun ilk haline göre */
  function degisen(src) {
    const a = asil(no(src)),
      b = kurallar(src),
      r = Object.keys(KURAL).filter(k => a.k[k] !== b.k[k]);
    if (a.dus.some((x, i) => x !== b.dus[i])) r.push('enemies');
    return r;
  }
  const NOT = {
    WALK: 'iki oda arası kaç saniye yürünüyor',
    WARNING: 'tuzak vurmadan kaç saniye önce parlıyor',
    SWORD: 'kılıcın hasarı, uçan düşmana yarısı işler',
    BOW: 'yayın hasarı, yerdeki düşmana yarısı işler',
    POTION: 'bir iksir kaç altın',
  };
  const yazi = (k, v) =>
    k === 'WALK' || k === 'WARNING' ? (String(v).includes('.') ? String(v) : v + '.0') : String(v);
  const KOD = (n, o) => {
    o = o || {};
    const g = OYUN[n],
      k = Object.assign({}, IYI, g.k, o.k);
    return `extends Node

const GAME = ${n}
const CAUSE = "${o.ne || ''}"
const MEASURE = "${o.ol || ''}"

# Oyunun kuralları
${Object.keys(KURAL)
  .map(a => `const ${a} = ${yazi(a, k[a])}  # ${NOT[a]}`)
  .join('\n')}

# kaçıncı odada kaç düşman var? room 1 ile 8 arası
func enemies(room):
	${o.f || g.f || ARTAN}
`;
  };
  root.TESHIS = {
    OYUN,
    SEBEP,
    OLCUM,
    KURAL,
    ODA,
    olc,
    kurallar,
    kosu,
    no,
    metin,
    degisen,
    durum,
    KOD,
    SEVILEN: olc(KOD(1, { k: { WALK: 3 } })),
  };

  /* ================= DERS ================= */
  const bir = f => {
      let s = null,
        v;
      return T => {
        if (s !== T.src) {
          v = f(T.src);
          s = T.src;
        }
        return v;
      };
    },
    OL = bir(olc),
    SEV = root.TESHIS.SEVILEN;
  const sozlu = (m, v) => OLCUM[m][1] + ': ' + OLCUM[m][2](v);
  const secim = [
    [
      'Ölçüm, tahminini sınıyor',
      T => {
        const s = metin(T.src, 'CAUSE'),
          m = metin(T.src, 'MEASURE');
        if (!s) return 'Henüz bir sebep tahmin etmedin.';
        if (!m) return 'Tahminin var, şimdi onu sınayacak ölçümü seç.';
        if (!SEBEP[s]) return '"' + s + '" sebeplerden biri değil. Sahnedeki düğmelerden seç.';
        if (!OLCUM[m]) return '"' + m + '" ölçümlerden biri değil. Sahnedeki düğmelerden seç.';
        return SEBEP[s][1] === m
          ? true
          : 'Tahminin şu: "' + SEBEP[s][0] + '". "' + OLCUM[m][0] + '" sorusunun cevabı bunu ne doğrular ne çürütür.';
      },
    ],
  ];
  const dogru = [
    'Ölçüm tahminini doğruluyor',
    T => {
      const s = metin(T.src, 'CAUSE'),
        m = (SEBEP[s] || [])[1];
      if (!m) return 'Önce bir sebep seç.';
      const v = root.TESHIS.ASIL(no(T.src))[m];
      return durum(m, v)
        ? true
        : sozlu(m, v) +
            '. Sevilen oyunda ' +
            OLCUM[m][2](SEV[m]) +
            '. Arada büyük bir fark yok, bu sebebi ele ve başka birini dene.';
    },
  ];
  const onarim = [
    [
      'Tek bir kural değişti',
      T => {
        const d = degisen(T.src);
        return d.length === 1
          ? true
          : d.length
            ? d.length + ' kural değişmiş: ' + d.join(', ') + '. Hangisinin işe yaradığını bilemezsin, birini bırak.'
            : 'Kurallar hâlâ ilk halinde.';
      },
    ],
    [
      'Seçtiğin ölçüm düzeldi',
      T => {
        const m = metin(T.src, 'MEASURE');
        if (!OLCUM[m]) return 'Önce bir ölçüm seç.';
        const v = OL(T)[m],
          d = durum(m, v);
        return !d ? true : sozlu(m, v) + '. ' + OLCUM[m][d < 0 ? 5 : 6];
      },
    ],
    [
      'Başka bir şey bozulmadı',
      T => {
        const r = OL(T),
          s = metin(T.src, 'MEASURE');
        for (const m in OLCUM)
          if (m !== s) {
            const d = durum(m, r[m]);
            if (d) return sozlu(m, r[m]) + '. ' + OLCUM[m][d < 0 ? 5 : 6];
          }
        return r.biten < 0.35
          ? 'Oyunu 100 kişiden sadece ' + tam(r.biten * 100) + ' tanesi bitirebildi.'
          : r.biten > 0.985
            ? 'Artık herkes bitiriyor, ölme ihtimali kalmadı.'
            : true;
      },
    ],
  ];
  const _a = {};
  root.TESHIS.ASIL = n => _a[n] || (_a[n] = olc(KOD(n)));

  root.TASARIM('teshis', 'Oyunum neden sıkıcı?', {
    ch: 'b',
    k: `**Teşhis**, bir sorunun belirtisinden sebebine gitmektir. Oyuncu sana belirtiyi söyler: "Sıkıldım." Sebebi çoğu zaman bilmez, onu sen ararsın.

Sırası şöyle:

- Bir sebep tahmin et.
- O tahmini yanlış çıkarabilecek bir ölçüm seç.
- Ölçüm tutmuyorsa sebebi ele, yenisini dene.
- Tutuyorsa **tek bir kuralı** değiştir ve yeniden ölç.

Bu derste sekiz odalı küçük bir zindan oyunu var. Her odada biraz yürünüyor, bir tuzak çıkıyor, düşmanlarla dövüşülüyor. Altınla iksir alınıyor.

Aynı türden, oyuncuların sevdiği bir oyunun sayıları da var. Ölçümlerini onunla karşılaştır.`,
    b: KOD(1),
    adim: [
      {
        b: 'Sebebi bul',
        g: `Oyun çalışıyor, hata vermiyor ama kimse ikinci kez açmıyor. Önce bir oyuncuyu izle.

- Bir sebep tahmin et.
- Tahminini sınayacak ölçümü seç ve sonucu sevilen oyunla karşılaştır.
- Tutmazsa sebebi ele, başka birini dene.

Kurallara henüz dokunma. Yanlış tahminin cezası yok.`,
        i: [
          'Oyuncuların sözüne değil, izlediğin oyuncunun ne yaptığına bak. En uzun süren şey neydi?',
          'Bir sebep doğruysa hangi sayı sevilen oyundan çok farklı çıkar? O sayıyı veren ölçümü seç.',
          'En uzun süren şeyi ölçen ölçümü seç. Sonuç sevilen oyununkinden çok farklıysa sebebi buldun.',
        ],
        z: KOD(1, { ne: 'long_walk', ol: 'time' }),
        t: [
          ...secim,
          dogru,
          [
            'Kurallar aynı duruyor',
            T =>
              degisen(T.src).length
                ? 'Kuralları değiştirmek sonraki adımın işi. ' + degisen(T.src).join(', ') + ' ilk haline dönsün.'
                : true,
          ],
        ],
      },
      {
        b: 'Tek kural değiştir',
        g: `Sebebi buldun. Şimdi oyunu düzelt.

- Kurallardan **sadece birini** değiştir.
- Seçtiğin ölçüm sevilen oyununkine yaklaşsın.
- Öbür ölçümler bozulmasın. Bir derdi çözerken yenisini çıkarmak kolaydır.`,
        i: [
          'Sürenin çoğu yürümeyle geçiyor. Bunu hangi kural belirliyor?',
          '[[WALK]] sayısını küçült. Sıfıra indirirsen ne olur?',
          'Sayıyı azar azar küçült, her seferinde ölçümü sevilen oyunla karşılaştır. Çok küçülürse oyuncu hiç dinlenemez.',
        ],
        z: KOD(1, { ne: 'long_walk', ol: 'time', k: { WALK: 4 } }),
        t: [...secim, dogru, ...onarim],
      },
      {
        b: 'Başka bir oyun, başka bir dert',
        g: `Sahnedeki **Yeni oyun**'a bas. Aynı zindan ama bu sefer bozuk olan başka bir kural.

Bütün işi baştan yap: izle, tahmin et, ölç, tek kural değiştir. Hangisinin bozuk olduğunu ben söylemeyeceğim.

Bitirince öbür oyunları da açabilirsin. Toplam beş tane var.`,
        i: [
          'Önce izle, sonra beş ölçümden seni en çok şüphelendirene bak.',
          'Bir ölçüm sevilen oyundan çok farklı çıktıysa sebebi buldun. O sayıyı hangi kural belirliyor?',
          'Kuralı değiştirdikten sonra beş ölçüme de bak. Biri düzelirken öbürü bozulduysa daha küçük bir değişiklik dene.',
        ],
        z: KOD(4, { ne: 'flat_rooms', ol: 'rooms', f: ARTAN }),
        t: [
          [
            'Yeni bir oyun açtın',
            T => (no(T.src) === 1 ? 'Bu hâlâ ilk oyun. Sahnedeki "Yeni oyun" düğmesine bas.' : true),
          ],
          ...secim,
          dogru,
          ...onarim,
        ],
      },
    ],
    oyun: 'Çıkmış oyunların güncelleme notlarında çoğu zaman tek tek kural değişiklikleri okursun. Hepsi birden değişseydi hangisinin işe yaradığı anlaşılmazdı.',
    fikir: `Beş oyunun beşinde de oyuncu aynı şeyi hissetti, sebep her seferinde başkaydı.

Kendi oyununda da aynı sırayla git. Biri "sıkıcı" dediğinde hemen yeni düşman ya da yeni silah ekleme. Önce izle, bir sebep tahmin et ve onu yanlış çıkarabilecek bir sayı bul.

Buradaki sayılar bu zindan için. Bir keşif oyununda uzun yürüyüş oyunun kendisi olabilir. Neyle karşılaştıracağını kendi oyununa bakarak seç.

Oyunum'da bir bölümün varsa şimdi onu bir arkadaşına oynat ve bu dört adımı orada dene.`,
    kaynak: [
      ['MDA makalesi (İngilizce)', 'https://users.cs.northwestern.edu/~hunicke/MDA.pdf'],
      ['Ian Schreiber, Game Balance Concepts (ücretsiz ders, İngilizce)', 'https://gamebalanceconcepts.wordpress.com/'],
    ],
    vis: { kind: 'teshis' },
    q: {
      c: [
        `func share(part, total):
	return part * 100 / total

func _ready():
	var walking = 60
	var fighting = 40
	print(share(walking, walking + fighting))`,
        ['60', '150', '40'],
        `Toplam 100 saniye, 60'ı yürüyüş. Payı bulurken bütün süreye bölersin, öbür kısma değil.`,
      ],
      h: [
        `func most_used(counts):
	var best = ""
	var top = 0
	for weapon in counts:
		if counts[weapon] > top:
			best = weapon
			top = 1
	return best

func _ready():
	print(most_used({"bow": 9, "sword": 4}))`,
        7,
        '\t\t\ttop = counts[weapon]',
        'bow',
        `Rekor hep 1 kalıyor, o yüzden 1'den büyük olan son silah kazanıyor. Yeni birinciyi bulunca sayısını da sakla.`,
      ],
      k: [
        '`idle_share(events)`: her olay `{"kind": "walk", "time": 4}` gibi. `"walk"` olanların toplam süresini bütün süreye böl. Hiç olay yoksa 0 döndür.',
        `func idle_share(events):
	return 0.0`,
        `func idle_share(events):
	var walk = 0.0
	var total = 0.0
	for e in events:
		total += e["time"]
		if e["kind"] == "walk":
			walk += e["time"]
	if total == 0:
		return 0.0
	return walk / total`,
        [
          ['idle_share([{"kind": "walk", "time": 3}, {"kind": "fight", "time": 1}])', '0.75'],
          ['idle_share([{"kind": "fight", "time": 5}])', '0.0'],
          ['idle_share([])', '0.0'],
        ],
      ],
    },
  });
  root.LESSONS.find(l => l.id === 'teshis').ayri = true; /* üçüncü adım başka bir oyunla çalışır */
})(typeof window !== 'undefined' ? window : globalThis);
