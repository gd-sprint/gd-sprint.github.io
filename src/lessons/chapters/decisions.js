/* decisions.js — "İlginç kararlar" bölümü: tasarım görevleri. Öğrenci oyunun kuralını değiştirir, testler yüzlerce maç oynatıp
   oyuncunun kararının değişip değişmediğine bakar.
   MADEN: Derin Maden'in taktiklerini oynatır (taktikler, sandik, dongu). DUELLO: boss'taki dövüşü çözer (coz).
   İkisini hem testler hem decisions_view.js'teki sahneler kullanır. Kabul edilen ve edilmeyen yazımlar test_decisions.js'te. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    md = root.DERSMD,
    sat = s => md(s).replace(/^<p>|<\/p>$/g, '');

  /* ---------- betiği oyun olarak çalıştır ---------- */
  function oyun(src) {
    const rt = new GD.Runtime({ stepLimit: 200000 }),
      cls = rt.load(GD.parse(src));
    const O = {
      rt,
      cls,
      tohum: s => rt.rng.seed(s),
      yeni: () => {
        rt.steps = 0;
        return rt.instantiate(cls, null);
      },
      al: (o, k) => {
        if (!o.f.has(k)) throw new GD.GDError('"' + k + '" değişkeni silinmiş, oyunun ona ihtiyacı var.');
        const v = o.f.get(k);
        return typeof v === 'boolean' ? +v : N(v);
      },
      koy: (o, k, v) => o.f.set(k, v),
      cal: (o, f, a) => {
        rt.steps = 0;
        return rt.call(o, f, a || []);
      },
      sabit: ad => {
        const v = cls.consts.get(ad);
        if (typeof v !== 'number' && !(v instanceof GD.F))
          throw new GD.GDError(ad + " script'in en üstünde duran bir const sayı olmalı.");
        return N(v);
      },
    };
    return O;
  }
  const KAC = 500;
  /* bir dalış: ister(o) doğru dedikçe iner. sandik(o) doğru derse sandığı açar */
  function dalis(G, o, ister, sandik) {
    const dip = G.sabit('FLOORS');
    let n = 0;
    while (G.al(o, 'depth') < dip && G.al(o, 'torch') > 0 && n++ < 60 && ister(o)) {
      G.cal(o, 'dig');
      if (sandik && G.al(o, 'torch') > 0 && G.al(o, 'chest') && sandik(o)) G.cal(o, 'open_chest');
    }
    return o;
  }
  function ort(G, ister, sandik) {
    G.tohum(11);
    let t = 0,
      kat = 0;
    for (let i = 0; i < KAC; i++) {
      const o = dalis(G, G.yeni(), ister, sandik);
      t += G.al(o, 'bag');
      kat += G.al(o, 'depth');
    }
    return { altin: t / KAC, kat: kat / KAC };
  }
  const dikkat = G => {
    const b = G.sabit('MAX_BURN');
    return o => G.al(o, 'torch') > b;
  };
  /* kara: hep iner. ezber: hep aynı katta dönenlerin en iyisi. dikkat: sönme ihtimali doğunca döner. benim: wants_to_dig */
  function taktikler(src) {
    const G = oyun(src),
      dip = G.sabit('FLOORS'),
      e = [];
    for (let k = 1; k <= dip; k++) e.push(ort(G, o => G.al(o, 'depth') < k).altin);
    const en = Math.max(...e),
      r = { kara: ort(G, () => true).altin, ezber: en, ezberKat: e.indexOf(en) + 1 },
      d = ort(G, dikkat(G));
    r.dikkat = d.altin;
    r.kat = d.kat;
    if (G.cls.funcs.has('wants_to_dig')) r.benim = ort(G, o => GD.truthy(G.cal(o, 'wants_to_dig'))).altin;
    return r;
  }
  /* hiç açmayan, hep açan ve meşalesi yetince açan oyuncular */
  function sandik(src) {
    const G = oyun(src),
      d = dikkat(G),
      T = G.sabit('TORCH'),
      p = x => ort(G, d, o => G.al(o, 'torch') > x).altin;
    const hep = p(0),
      hic = ort(G, d, () => false).altin;
    let en = 0,
      sinir = 0;
    for (let x = 1; x < T; x++) {
      const v = p(x);
      if (v > en) {
        en = v;
        sinir = x;
      }
    }
    return { hep, hic, secen: en, sinir };
  }
  /* 20 dalış: her dönüşte parası yettikçe meşale alır */
  function dongu(src, dalisSay) {
    const G = oyun(src),
      d = dikkat(G),
      kac = [0, 0, 0],
      ornek = [];
    let topAlis = 0,
      topAra = 0,
      enCok = 0,
      ilk = 0;
    const TUR = 25;
    G.tohum(11);
    for (let t = 0; t < TUR; t++) {
      const o = G.yeni();
      let son = 0,
        ara = 0,
        alis = 0,
        bir = 0;
      const iz = [];
      for (let i = 1; i <= (dalisSay || 20); i++) {
        dalis(G, o, d);
        G.cal(o, 'go_home');
        let n = 0;
        while (n < 9) {
          const once = G.al(o, 'torch_max');
          G.cal(o, 'buy_torch');
          if (G.al(o, 'torch_max') <= once) break;
          n++;
        }
        if (n) {
          ara = Math.max(ara, i - son);
          son = i;
          if (!bir) bir = i;
        }
        alis += n;
        enCok = Math.max(enCok, n);
        iz.push([n, G.al(o, 'gold')]);
      }
      ara = Math.max(ara, (dalisSay || 20) - son);
      topAlis += alis;
      topAra += ara;
      ilk += bir || 99;
      if (!t) ornek.push(...iz);
    }
    return { alis: topAlis / TUR, ara: topAra / TUR, enCok, ilk: ilk / TUR, ornek };
  }
  /* A/B denemesi: iki sürümde ne değişti, ölçüler ne yöne gitti. yon: 1 arttı, 0 aynı sayılır, -1 azaldı */
  const sabitler = src =>
    Object.fromEntries(
      [...oyun(src).cls.consts]
        .filter(([, v]) => typeof v === 'number' || v instanceof GD.F)
        .map(([k, v]) => [k, N(v)]),
    );
  const govde = src =>
    src
      .replace(/#[^\n]*/g, '')
      .replace(/^(const[ \t]+\w+[^=\n]*=[ \t]*)[-+*/(). \t\d]+$/gm, '$1')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{2,}/g, '\n')
      .trim();
  const OLCU = [
    ['kara', 'Hep inenin altını', 3],
    ['dikkat', 'Meşaleye bakanın altını', 3],
    ['kat', 'Meşaleye bakanın döndüğü kat', 0.3],
    ['benim', 'Senin kodunun altını', 3],
  ];
  function fark(a, b) {
    const x = sabitler(a),
      y = sabitler(b);
    return {
      sayi: [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => x[k] !== y[k]).map(k => [k, x[k], y[k]]),
      kod: govde(a) !== govde(b),
    };
  }
  function kiyas(a, b) {
    const x = taktikler(a),
      y = taktikler(b);
    return OLCU.filter(([k]) => x[k] !== undefined && y[k] !== undefined).map(([k, ad, esik]) => {
      const d = y[k] - x[k];
      return { k, ad, a: x[k], b: y[k], yon: Math.abs(d) <= Math.max(esik, Math.abs(x[k]) * 0.05) ? 0 : Math.sign(d) };
    });
  }
  root.MADEN = { oyun, dalis, dikkat, taktikler, sandik, dongu, fark, kiyas, KAC };

  /* ---------- düello: en iyi oyuncuyu geriye doğru hesapla ---------- */
  const HAMLE = ['attack', 'block', 'charge'],
    NIYET = ['hit', 'guard', 'rest'],
    TAVAN = 20;
  function duello(src) {
    if (/\b(randi|randf|randi_range|randf_range|pick_random|shuffle)\b/.test(src.replace(/#[^\n]*/g, '')))
      throw new GD.GDError(
        'Bu derste kurallarda rastgele sayı kullanma. Testler her hamlenin sonucunu tek tek hesaplıyor.',
      );
    const G = oyun(src),
      o = G.yeni(),
      alan = [...o.f.keys()],
      ii = alan.indexOf('intent');
    for (const k of ['hp', 'enemy_hp', 'intent'])
      if (!alan.includes(k)) throw new GD.GDError('"' + k + '" değişkeni silinmiş, oyunun ona ihtiyacı var.');
    const al = () => alan.map(k => o.f.get(k)),
      koy = s => alan.forEach((k, i) => o.f.set(k, s[i])),
      ilk = al();
    const ad = s => s.map(x => (x !== null && typeof x === 'object' ? G.rt.str(x) : x)).join('|'),
      gec = new Map(),
      hafiza = new Map();
    const adim = (s, m) => {
      const k = ad(s) + '#' + m;
      if (gec.has(k)) return gec.get(k);
      if (gec.size > 40000)
        throw new GD.GDError(
          'Dövüşte çok fazla farklı durum oluşuyor. Yeni eklediğin değişken sınırsız büyüyor olabilir.',
        );
      koy(s);
      G.cal(o, m);
      let r;
      if (G.al(o, 'enemy_hp') <= 0) r = 1;
      else {
        G.cal(o, 'enemy_turn');
        r = G.al(o, 'hp') <= 0 ? 0 : al();
      }
      gec.set(k, r);
      return r;
    };
    const deger = (s, m, t) => {
      const r = adim(s, m);
      if (r === 1) return 1 - t * 0.004;
      if (r === 0) return 0;
      let q = 0;
      for (const n of NIYET) {
        const y = r.slice();
        y[ii] = n;
        q += enIyi(y, t + 1)[0] / 3;
      }
      return q;
    };
    const enIyi = (s, t) => {
      if (t >= TAVAN) return [0, 'attack'];
      const k = t + '~' + ad(s);
      if (hafiza.has(k)) return hafiza.get(k);
      let b = [-1, null];
      for (const m of HAMLE) {
        const v = deger(s, m, t);
        if (v > b[0] + 1e-9) b = [v, m];
      }
      hafiza.set(k, b);
      return b;
    };
    return { ilk, ii, adim, enIyi, alan };
  }
  function coz(src) {
    const D = duello(src),
      oyna = sec => {
        let w = 0,
          tur = 0,
          x = 7,
          duz = 0;
        const c = { attack: 0, block: 0, charge: 0 },
          rnd = () => (x = (x * 16807) % 2147483647) / 2147483647,
          n = 400;
        for (let i = 0; i < n; i++) {
          let s = D.ilk.slice();
          s[D.ii] = NIYET[Math.floor(rnd() * 3)];
          let dolu = false;
          for (let t = 0; t < TAVAN; t++) {
            const m = sec(s, t),
              r = D.adim(s, m);
            c[m]++;
            tur++;
            if (m === 'attack' && !dolu) duz++;
            if (m !== 'block') dolu = m === 'charge';
            if (r === 1) {
              w++;
              break;
            }
            if (r === 0) break;
            s = r.slice();
            s[D.ii] = NIYET[Math.floor(rnd() * 3)];
          }
        }
        const T = c.attack + c.block + c.charge;
        return {
          w: w / n,
          tur: tur / n,
          pay: HAMLE.map(m => c[m] / T),
          duz: duz / T /* güç toplamadan yapılan saldırılar */,
        };
      };
    const saldir = oyna(() => 'attack'),
      kor = [
        saldir,
        oyna((s, t) => (t % 2 ? 'attack' : 'charge')),
        oyna((s, t) => HAMLE[(t + 1) % 3]),
        oyna((s, t) => (t % 2 ? 'attack' : 'block')),
      ];
    /* tepki: her niyete hep aynı hamleyle cevap verenlerin en iyisi. Cana ve güce bakmaz. */
    let tepki = 0;
    for (const a of HAMLE)
      for (const b of HAMLE)
        for (const c of HAMLE) {
          const m = { hit: a, guard: b, rest: c };
          tepki = Math.max(tepki, oyna(s => m[s[D.ii]]).w);
        }
    return { saldir, kor: Math.max(...kor.map(k => k.w)), tepki, iyi: oyna((s, t) => D.enIyi(s, t)[1]) };
  }
  root.DUELLO = { coz, HAMLE, NIYET };

  /* ---------- testlerin ortak parçaları ---------- */
  const yz = x => '%' + Math.round(x * 100),
    tam = Math.round;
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
  }; /* aynı kodu testler için bir kez ölç */
  const TK = bir(taktikler),
    SN = bir(sandik),
    DN = bir(dongu),
    DU = bir(coz);
  const kur = (T, m) => {
    const G = oyun(T.src),
      o = G.yeni();
    for (const k in m) G.koy(o, k, m[k]);
    return [G, o];
  };

  const BAS = (T, B, F) => `extends Node

const FLOORS = ${F || 10}
const TORCH = ${T}
const MAX_BURN = ${B}
const GOLD = 5`;
  const YAK = `
func burn(amount):
	torch -= amount
	if torch <= 0:
		torch = 0
		bag = 0
`;
  const INIS = `
func dig():
	depth += 1
	bag += depth * GOLD
	burn(randi_range(1, MAX_BURN))
`;
  const DEGIS = `

var depth = 0
var torch = TORCH
var bag = 0
`;
  const MADEN1 = (T, B, son) =>
    BAS(T, B) +
    DEGIS +
    YAK +
    INIS +
    `
func wants_to_dig():
	${son}
`;

  const K_MDA = ['MDA makalesi (İngilizce)', 'https://users.cs.northwestern.edu/~hunicke/MDA.pdf'];
  const K_MEIER = [
    'Sid Meier, "Interesting Decisions" konuşması (İngilizce)',
    'https://gdcvault.com/play/1015756/Interesting',
  ];
  const K_DENGE = [
    'Ian Schreiber, Game Balance Concepts (ücretsiz ders, İngilizce)',
    'https://gamebalanceconcepts.wordpress.com/',
  ];
  const K_DONGU = ['Daniel Cook, "Loops and Arcs" (İngilizce)', 'https://lostgarden.com/2012/04/30/loops-and-arcs/'];

  function TASARIM(id, title, o) {
    const son = o.adim ? o.adim[o.adim.length - 1] : o;
    root.DERS(id, o.ch || 'n', title, {
      k: o.k,
      g: o.adim ? o.adim[0].g : o.g,
      b: o.b,
      z: son.z,
      i: o.adim ? o.adim[0].i : o.i,
      t: son.t,
      oyun: o.oyun,
      q: o.q,
      boss: o.boss,
    });
    const L = root.LESSONS.find(l => l.id === id);
    if (o.adim)
      L.steps = o.adim.map(a => ({
        baslik: a.b,
        gorev: md(a.g),
        hints: a.i.map(sat),
        tests: a.t.map(([label, js]) => ({ label, js })),
        cozum: a.z,
      }));
    if (o.boss) L.vis2 = o.vis;
    else {
      L.vis = o.vis;
      L.ust = true;
    }
    L.tasarim = { fikir: md(o.fikir), kaynak: o.kaynak };
  }

  root.TASARIM = TASARIM; /* level_design.js de kullanır */

  /* ================= 1) TEK SATIRLIK ŞAMPİYON ================= */
  TASARIM('sampiyon', 'Tek satırlık şampiyon', {
    k: `**Strateji**, oyuncunun nasıl oynayacağına dair kuralıdır. Bu kuralı kodla yazabilirsin. O zaman kod senin yerine binlerce kez oynar, sen de hangi kuralın kazandığını görürsün.

Bu derste kuralı [[wants_to_dig]] fonksiyonuna yazıyorsun. Oyun onu her katta çağırır. [[true]] verirsen oyuncu bir kat daha iner, [[false]] verirsen eve döner.

Karar verirken şunlara bakabilirsin:

- [[depth]]: kaçıncı kattasın.
- [[torch]]: meşalende ne kadar ışık kaldı. 0'a inerse torbandaki altın gider.
- [[bag]]: torbandaki altın.

Her katta ne kadar ışık yanacağını [[randi_range(1, 6)]] gibi bir satır seçer. Bu örnek 1 ile 6 arasında rastgele bir tam sayı verir, 1 ve 6 da çıkabilir.`,
    g: `Önce madeni birkaç kez kendin oyna.

Sonra [[wants_to_dig]] fonksiyonunu yaz, senin yerine kodun oynasın. Tablodaki en iyi sonucu yakala. Kodunu ne kadar kısa yazabilirsin?`,
    b: MADEN1(20, 2, 'return depth < 3'),
    z: MADEN1(20, 2, 'return true'),
    i: [
      'Birkaç kez en dibe kadar in. Meşalen hiç söndü mü?',
      'Bir kat en fazla 2 ışık yakıyor. 10 kat için en çok ne kadar lazım? Sende ne kadar var?',
      'İki sayıyı karşılaştır. Meşale her dalışta yetiyorsa geri dönmek için bir sebep kalıyor mu?',
    ],
    t: [
      [
        'Kodun en iyi sonucu yakalıyor',
        T => {
          const r = TK(T),
            en = Math.max(r.ezber, r.kara, r.dikkat);
          return r.benim >= en * 0.99
            ? true
            : 'Dalış başına ortalama ' + tam(r.benim) + ' altın getirdi. Daha iyisi mümkün: ' + tam(en) + '.';
        },
      ],
      [
        'Oyunun kuralları aynı duruyor',
        T => {
          const G = oyun(T.src);
          return G.sabit('TORCH') === 20 &&
            G.sabit('MAX_BURN') === 2 &&
            G.sabit('FLOORS') === 10 &&
            G.sabit('GOLD') === 5
            ? true
            : 'Bu derste sayılara dokunma, sadece taktiği yaz. Sayılar sonraki derste senin.';
        },
      ],
    ],
    oyun: 'Bir savaş oyununda hep aynı saldırı kazandırıyorsa oyuncular öbür tuşlara hiç basmaz.',
    fikir: `En iyi kural [[return true]] çıktı. Oyuncu on kez düğmeye basıyor ama hiç düşünmesi gerekmiyor.

Kendi oyununda da dene. En iyi oyuncunun ne yaptığını tek satırda yazabiliyorsan, orada oyuncuya pek karar kalmamış olabilir.`,
    kaynak: [K_MEIER],
    vis: { kind: 'maden', tablo: 'tek', oto: true },
    q: {
      c: [
        `func _ready():
	var wins = 0
	for torch in [3, 5, 8]:
		if torch > 4:
			wins += 1
	print(wins)`,
        ['2', '1', '3'],
        `Şartı 5 ve 8 sağlıyor. 3 sağlamıyor.`,
      ],
      h: [
        `func wants_to_dig(torch):
	if torch > 3:
		return false
	return true

func _ready():
	print(wants_to_dig(10))
	print(wants_to_dig(2))`,
        2,
        '\tif torch <= 3:',
        'true\nfalse',
        `Meşale boldayken dönüyor, bitmek üzereyken iniyordu. Karşılaştırma ters yazılmış.`,
      ],
      k: [
        "`wants_to_dig(depth, torch)`: 8. kattan önceyse ve `torch` 2'den büyükse `true` döndür, değilse `false`.",
        `func wants_to_dig(depth, torch):
	return false`,
        `func wants_to_dig(depth, torch):
	return depth < 8 and torch > 2`,
        [
          ['wants_to_dig(3, 5)', 'true'],
          ['wants_to_dig(8, 5)', 'false'],
          ['wants_to_dig(3, 2)', 'false'],
        ],
      ],
    },
  });

  /* ================= 2) KARARI KUR ================= */
  const K2 = MADEN1(16, 3, 'return true'),
    K3 = MADEN1(16, 3, 'return torch > MAX_BURN');
  TASARIM('kararkur', 'Kararı kur', {
    k: `İyi bir kararda doğru cevap duruma göre değişir. Maden şu an böyle değil, hep inmek kazandırıyor. Bu derste sayıları değiştirip bunu düzelteceksin.

Tabloda aynı madeni dört oyuncu oynuyor:

- **Hep inen** hiç dönmez.
- **Ezberci** her seferinde aynı katta döner. Tablo, onun için en iyi katı gösterir.
- **Meşaleye bakan** bir sonraki katta meşale sönebilecekse döner.
- **Senin kodun** [[wants_to_dig]] ne derse onu yapar.

İlk ikisi hiçbir şeye bakmadan oynuyor. Üçüncüsü önce meşaleye bakıyor. Maden iyi ayarlanırsa üçüncü oyuncu daha çok kazanır.

[[const]] sayılarını sürgüyle ya da elle değiştirebilirsin. Sürgü, sayıyı koda da yazar.`,
    b: MADEN1(20, 2, 'return true'),
    adim: [
      {
        b: 'Tehlikeyi getir',
        g: `Geçen dersteki madende hep inen kazanıyordu. [[TORCH]] ve [[MAX_BURN]] sayılarını değiştir, bunu düzelt.

- Hep inen, en iyi ezbercinin yarısı kadar bile kazanamasın.
- Meşaleye bakan ortalama 4. katı geçsin ama en dibe her seferinde ulaşamasın.
- Meşaleye bakan, en iyi ezberciden en az %10 fazla kazansın.
- [[TORCH]] en çok 30, [[MAX_BURN]] en çok 6 olsun.`,
        i: [
          'Önce [[TORCH]] sayısını azalt, tabloya bak. Sonra geri al, [[MAX_BURN]] sayısını artır. Aynı şey mi oluyor?',
          '[[TORCH]] ne kadar derine inebileceğini belirler. [[MAX_BURN]] büyüdükçe bir katın ne kadar yakacağını tahmin etmek zorlaşır.',
          'İkisini birden değiştirme. Önce [[MAX_BURN]] ile katları tahmin etmesi zor yap, sonra [[TORCH]] sayısını azaltıp tabloya bak.',
        ],
        z: K2,
        t: [
          [
            'Sayılar sınırın içinde',
            T => {
              const G = oyun(T.src),
                t = G.sabit('TORCH'),
                m = G.sabit('MAX_BURN');
              return t <= 30 && m <= 6 ? true : 'TORCH ' + t + ', MAX_BURN ' + m + '. Sürgünün aralığında kal.';
            },
          ],
          [
            'Hep inen artık kazanmıyor',
            T => {
              const r = TK(T);
              return r.kara <= r.ezber * 0.5
                ? true
                : 'Hep inen ' + tam(r.kara) + ' altın topluyor, en iyi ezberci ' + tam(r.ezber) + '. Tehlike az.';
            },
          ],
          [
            'Maden boğucu değil',
            T => {
              const r = TK(T);
              return r.kat >= 4
                ? true
                : 'Dikkatli oyuncu ortalama ' +
                    r.kat.toFixed(1).replace('.', ',') +
                    '. katta dönüyor. Daha oyun başlamadan bitiyor.';
            },
          ],
          [
            'Dip her seferinde görünmüyor',
            T => {
              const r = TK(T);
              return r.kat <= 8.5
                ? true
                : 'Dikkatli oyuncu ortalama ' +
                    r.kat.toFixed(1).replace('.', ',') +
                    '. kata iniyor. Neredeyse hep dibe varıyor, dönmeyi düşünmüyor.';
            },
          ],
          [
            'Meşaleye bakmak işe yarıyor',
            T => {
              for (const e of [0, -2, 2]) {
                const r = e ? taktikler(root.sabitYaz(T.src, { TORCH: oyun(T.src).sabit('TORCH') + e }).src) : TK(T);
                if (r.dikkat < r.ezber * (e ? 1.05 : 1.1))
                  return (
                    (e ? 'TORCH ' + (oyun(T.src).sabit('TORCH') + e) + ' olunca meşaleye' : 'Meşaleye') +
                    ' bakan ' +
                    tam(r.dikkat) +
                    ', en iyi ezberci ' +
                    tam(r.ezber) +
                    ' altın topluyor. Duruma bakmanın faydası az, MAX_BURN sayısını artırmayı dene.'
                  );
              }
              return true;
            },
          ],
        ],
      },
      {
        b: 'Duruma bakan oyuncu',
        g: `Şimdi [[wants_to_dig]] fonksiyonunu yeniden yaz. Bu sefer kaçıncı katta olduğuna bakma, o anki duruma bak.

Kodun en iyi ezberciyi en az %10 geçsin. [[TORCH]] biraz değişince de işe yarasın.`,
        i: [
          'Aynı kattasın. Bir seferinde 9 ışığın var, öbüründe 2. İkisinde de aynı şeyi mi yaparsın?',
          'Bir sonraki kat en fazla [[MAX_BURN]] kadar yakar. Sende daha fazlası varsa inebilirsin.',
          'Elindeki ışık, bir katın yakabileceği en büyük sayıdan fazla mı? Bu soruyu tek satırda sorabilirsin.',
        ],
        z: K3,
        t: [
          [
            'Kodun en iyi ezberciyi en az %10 geçiyor',
            T => {
              const r = TK(T);
              return r.benim >= r.ezber * 1.1
                ? true
                : 'Kodun ' +
                    tam(r.benim) +
                    ', en iyi ezberci (' +
                    r.ezberKat +
                    '. katta dönen) ' +
                    tam(r.ezber) +
                    ' altın getirdi.';
            },
          ],
          [
            'Meşale 2 az ya da 2 çok olsa da geçiyor',
            T => {
              const t0 = oyun(T.src).sabit('TORCH');
              for (const e of [-2, 2]) {
                const r = taktikler(root.sabitYaz(T.src, { TORCH: t0 + e }).src);
                if (r.benim < r.ezber * 1.05)
                  return (
                    'TORCH ' +
                    (t0 + e) +
                    ' olunca kodun ' +
                    tam(r.benim) +
                    ', ezberci ' +
                    tam(r.ezber) +
                    ' altın getirdi.'
                  );
              }
              return true;
            },
          ],
        ],
      },
    ],
    oyun: 'Bazı kart oyunlarında "bir kart daha alayım mı?" diye düşünürsün. Orada da eline bakıp ne kadar risk alacağına karar verirsin.',
    fikir: `Artık aynı katta bazen inmek, bazen dönmek doğru. Karar **duruma göre** değişiyor. İnerken torbandaki altını da riske atıyorsun.

Oyununa bir seçim eklerken iki şeye bak. Doğru cevap duruma göre değişiyor mu? Oyuncu seçerken bir şeyden vazgeçiyor mu?`,
    kaynak: [K_MEIER, K_DENGE],
    vis: {
      kind: 'maden',
      tablo: 'taktik',
      ab: true,
      oto: true,
      ayar: [
        { ad: 'TORCH', etiket: 'Meşale', min: 6, max: 30, adim: 1 },
        { ad: 'MAX_BURN', etiket: 'Bir katta en çok yanan', min: 1, max: 6, adim: 1 },
      ],
    },
    q: {
      c: [
        `func _ready():
	var bag = 60
	var torch = 2
	torch -= 3
	if torch <= 0:
		bag = 0
	print(bag)`,
        ['0', '60', '57'],
        `Meşale -1'e düştü. Şart doğru çıkınca torba boşaldı.`,
      ],
      h: [
        `const MAX_BURN = 3

func is_safe(torch):
	return torch >= MAX_BURN

func _ready():
	print(is_safe(3))
	print(is_safe(4))`,
        4,
        '\treturn torch > MAX_BURN',
        'false\ntrue',
        `3 ışıkla inip 3 yakarsan meşale söner. Eşitlik güvenli sayılmamalı.`,
      ],
      k: [
        '`worth_it(chance, reward, bag)`: inmek ortalamada kazandırıyorsa `true` döndür. Kazanç `chance * reward`, kayıp `(1.0 - chance) * bag`. Kazanç kayıptan büyük olmalı.',
        `func worth_it(chance, reward, bag):
	return true`,
        `func worth_it(chance, reward, bag):
	var gain = chance * reward
	var loss = (1.0 - chance) * bag
	return gain > loss`,
        [
          ['worth_it(0.5, 40, 20)', 'true'],
          ['worth_it(0.5, 20, 40)', 'false'],
          ['worth_it(0.9, 10, 80)', 'true'],
        ],
      ],
    },
  });

  /* ================= 3) SANDIĞIN BEDELİ ================= */
  const SAN = (c, g, govde) =>
    BAS(16, 3) +
    `
const CHEST_TORCH = ${c}
const CHEST_GOLD = ${g}` +
    DEGIS +
    `var chest = false
` +
    YAK +
    INIS +
    `	chest = randf() < 0.4

func open_chest():
${govde}
`;
  const AC = '\tif chest:\n\t\tchest = false\n\t\tbag += CHEST_GOLD\n\t\tburn(CHEST_TORCH)';
  TASARIM('sandikbedel', 'Sandığın bedeli', {
    k: `[[burn(amount)]] meşaleden ışık harcar. Işık biterse torbayı da boşaltır. Bu yüzden ışığı [[torch]] değişkeninden elle düşürmek yerine hep bu fonksiyonu çağır.

Her katta sandık çıkmaz. Kod bunu [[randf()]] ile seçiyor. [[randf()]] 0 ile 1 arasında rastgele bir sayı verir. [[randf() < 0.4]] yaklaşık on seferin dördünde doğru olur, yani on katın dördünde sandık vardır.

Tabloda aynı madeni üç farklı oyuncu oynuyor:

- **Hiç açmayan** sandıklara dokunmaz.
- **Hep açan** gördüğü her sandığı açar.
- **Seçerek açan** önce ışığına bakar, yetiyorsa açar.`,
    b: SAN(1, 10, '\tpass'),
    adim: [
      {
        b: 'Sandığı aç',
        g: `Bir sandık buldun! Ama kilidi açmak ışık harcıyor. [[open_chest]] fonksiyonunu yaz:

- Sandık varsa [[bag]] [[CHEST_GOLD]] kadar artsın, meşale [[CHEST_TORCH]] kadar yansın.
- Aynı sandık bir daha açılmasın.
- Sandık yoksa hiçbir şey olmasın.`,
        i: [
          'Sandık var mı? Bunu [[chest]] söylüyor. Kodunu onun altına yaz.',
          'Sandığı açınca kapat: [[chest = false]].',
          'Önce altını ekle, sonra [[burn(CHEST_TORCH)]] çağır. Ters yazarsan meşale sönse bile altın torbada kalır.',
        ],
        z: SAN(1, 10, AC),
        t: [
          [
            'Sandık altın verir, ışık yakar',
            T => {
              const [G, o] = kur(T, { depth: 3, torch: 15, bag: 30, chest: true }),
                c = G.sabit('CHEST_TORCH'),
                g = G.sabit('CHEST_GOLD');
              G.cal(o, 'open_chest');
              const b = G.al(o, 'bag'),
                t = G.al(o, 'torch');
              return b !== 30 + g
                ? 'Torbada 30 altın vardı, sandıktan sonra ' + (30 + g) + ' olmalıydı, ' + b + ' oldu.'
                : t !== 15 - c
                  ? "Meşale 15'ti, " + (15 - c) + ' kalmalıydı, ' + t + ' kaldı.'
                  : true;
            },
          ],
          [
            'Aynı sandık iki kez açılmaz',
            T => {
              const [G, o] = kur(T, { depth: 3, torch: 15, bag: 30, chest: true });
              G.cal(o, 'open_chest');
              const b = G.al(o, 'bag');
              G.cal(o, 'open_chest');
              return b > 30 && G.al(o, 'bag') === b
                ? true
                : b > 30
                  ? 'İkinci kez açtım, yine altın verdi.'
                  : 'Sandık altın vermedi.';
            },
          ],
          [
            'Sandık yoksa bir şey olmaz',
            T => {
              const [G, o] = kur(T, { depth: 3, torch: 15, bag: 30, chest: false });
              G.cal(o, 'open_chest');
              return G.al(o, 'bag') === 30 && G.al(o, 'torch') === 15
                ? true
                : 'Sandık olmayan katta altın ya da ışık değişti.';
            },
          ],
          [
            'Meşale sandıkta sönerse torba boşalır',
            T => {
              const [G, o] = kur(T, { depth: 3, torch: 1, bag: 30, chest: true });
              G.cal(o, 'open_chest');
              return G.al(o, 'bag') === 0
                ? true
                : 'Son ışığını sandıkta harcadın ama torbada ' + G.al(o, 'bag') + ' altın kaldı.';
            },
          ],
        ],
      },
      {
        b: 'Bedelini ayarla',
        g: `Sandık çalışıyor. Ama açsam mı diye düşünen yok. [[CHEST_TORCH]] ve [[CHEST_GOLD]] sayılarını değiştir, seçerek açan oyuncu kazansın.

- Hiç açmayandan en az %10 fazla altın toplasın.
- Hep açandan da en az %10 fazla toplasın.
- Hiç açmayanın 3 katını geçmesin, madene inmenin de bir değeri kalsın.`,
        i: [
          'Sandığı önce çok ucuz, sonra çok pahalı yap. Tabloda kim kazanıyor?',
          'Hep açan kazanıyorsa [[CHEST_TORCH]] artsın. Hiç açmayan kazanıyorsa [[CHEST_GOLD]] artsın.',
          'İkisini birden değiştirme. Birini sabit tut, öbürünü azar azar değiştir. Tabloda iki oyuncunun yaklaştığı yeri ara.',
        ],
        z: SAN(4, 80, AC),
        t: [
          [
            'Sandığı görmezden gelmek kaybettiriyor',
            T => {
              const r = SN(T);
              return r.secen >= r.hic * 1.1
                ? true
                : 'Hiç açmayan ' +
                    tam(r.hic) +
                    ', seçerek açan ' +
                    tam(r.secen) +
                    ' altın topladı. Sandık açmaya değmiyor.';
            },
          ],
          [
            'Her sandığa atlamak kaybettiriyor',
            T => {
              const r = SN(T);
              return r.secen >= r.hep * 1.1
                ? true
                : 'Hep açan ' +
                    tam(r.hep) +
                    ', seçerek açan ' +
                    tam(r.secen) +
                    ' altın topladı. Sandığın bedeli hafif.';
            },
          ],
          [
            'Madenin de değeri var',
            T => {
              const r = SN(T);
              return r.secen <= r.hic * 3
                ? true
                : 'Sandık açan ' +
                    tam(r.secen) +
                    ', hiç açmayan ' +
                    tam(r.hic) +
                    ' altın topladı. Kattan çıkan altının önemi kalmadı.';
            },
          ],
        ],
      },
    ],
    oyun: 'Güçlü ama yavaş bir kılıç düşün. Oyuncu gücü alırken hızdan vazgeçer.',
    fikir: `Sandığın bedeli olunca oyuncu düşünmeye başladı. Bedava olsa herkes açardı, çok pahalı olsa kimse açmazdı.

Oyununa yeni bir şey eklediğinde iki oyuncu düşün: biri onu hiç kullanmıyor, öbürü hep kullanıyor. Biri hep kazanıyorsa sayıları biraz daha değiştir.`,
    kaynak: [K_DENGE],
    vis: {
      kind: 'maden',
      tablo: 'sandik',
      sandik: true,
      ayar: [
        { ad: 'CHEST_TORCH', etiket: 'Sandığın yaktığı ışık', min: 1, max: 10, adim: 1 },
        { ad: 'CHEST_GOLD', etiket: 'Sandıktaki altın', min: 10, max: 200, adim: 10 },
      ],
    },
    q: {
      c: [
        `func _ready():
	var chest = true
	var bag = 10
	for i in 3:
		if chest:
			chest = false
			bag += 20
	print(bag)`,
        ['30', '70', '10'],
        `Sandık ilk turda açıldı ve [[chest]] kapandı. Öbür iki turda şart tutmadı.`,
      ],
      h: [
        `var mana = 5

func cast(cost):
	if mana >= cost:
		mana = cost
		print("ateş")

func _ready():
	cast(3)
	cast(3)`,
        5,
        '\t\tmana -= cost',
        'ateş',
        `Büyü manayı azaltmıyor, bedelin kendisine eşitliyordu. Oyuncu 3 mana ile sonsuza kadar büyü yapardı.`,
      ],
      k: [
        '`heavy_attack(stamina)`: 30 dayanıklılık harcar. Yetiyorsa kalanı döndür, yetmiyorsa `stamina` olduğu gibi kalsın.',
        `func heavy_attack(stamina):
	return 0`,
        `func heavy_attack(stamina):
	if stamina >= 30:
		return stamina - 30
	return stamina`,
        [
          ['heavy_attack(100)', '70'],
          ['heavy_attack(30)', '0'],
          ['heavy_attack(20)', '20'],
        ],
      ],
    },
  });

  /* ================= 4) BİR DALIŞ DAHA ================= */
  const DON = (fiyat, al) =>
    BAS(12, 3, 40) +
    `

var gold = 0
var level = 1
var torch_max = TORCH
` +
    DEGIS.trimStart() +
    YAK +
    INIS +
    `
func go_home():
	gold += bag
	bag = 0
	depth = 0
	torch = torch_max

func price():
	${fiyat}

func buy_torch():
${al}
`;
  const ALIS =
    '\tvar cost = price()\n\tif gold >= cost:\n\t\tgold -= cost\n\t\tlevel += 1\n\t\ttorch_max += 2\n\t\ttorch = torch_max';
  TASARIM('birdalis', 'Bir dalış daha', {
    k: `**Döngü**, oyuncunun oyun boyunca tekrar ettiği işlerdir. Bir şey yapar, karşılığını alır, onunla güçlenir ve yeniden başlar.

Bu madende döngü şöyle: in, altın getir, meşaleni büyüt, daha derine in. Şu an meşale alınamadığı için döngü yarım.

Kodda hazır olanlar:

- [[go_home]] torbandaki altını kasaya ([[gold]]) koyar ve seni yeni dalışa hazırlar.
- [[level]] kaçıncı meşalede olduğunu tutar, 1'den başlar.

Fiyatı büyütmek için [[pow]] işine yarar. [[pow(1.5, 3)]], 1.5'i üç kez kendisiyle çarpar, sonuç 3.375 olur.`,
    b: DON('return 100', '\tpass'),
    adim: [
      {
        b: 'Dükkânı aç',
        g: `Kasada altın birikiyor ama harcayacak yer yok. [[buy_torch]] fonksiyonunu yaz:

- Kasada [[price()]] kadar altın varsa o kadar azalsın.
- [[level]] 1 artsın, [[torch_max]] 2 artsın. Yeni meşale hemen dolu gelsin.
- Para yetmiyorsa hiçbir şey değişmesin.`,
        i: [
          'Önce parayı sor: [[gold]] fiyata yetiyor mu?',
          'Fiyatı en başta bir değişkene al: [[var cost = price()]]. [[level]] değişince fiyat da değişecek.',
          'Sırayla yaz: [[gold -= cost]], [[level += 1]], [[torch_max += 2]], [[torch = torch_max]].',
        ],
        z: DON('return 100', ALIS),
        t: [
          [
            'Parası yeten meşaleyi alır',
            T => {
              const [G, o] = kur(T, { gold: 5000, level: 1 }),
                f = N(G.cal(o, 'price')),
                t = G.al(o, 'torch_max');
              G.cal(o, 'buy_torch');
              return G.al(o, 'torch_max') !== t + 2
                ? 'torch_max ' + t + ' idi, ' + (t + 2) + ' olmalıydı, ' + G.al(o, 'torch_max') + ' oldu.'
                : G.al(o, 'level') !== 2
                  ? 'level 2 olmalıydı, ' + G.al(o, 'level') + ' oldu.'
                  : Math.abs(5000 - f - G.al(o, 'gold')) > 0.01
                    ? 'Fiyat ' + tam(f) + ' altındı ama kasadan ' + tam(5000 - G.al(o, 'gold')) + ' altın düştü.'
                    : G.al(o, 'torch') !== t + 2
                      ? 'Yeni meşale dolu gelmedi.'
                      : true;
            },
          ],
          [
            'Parası tam yeten de alır',
            T => {
              const [G, o] = kur(T, { level: 1 }),
                f = N(G.cal(o, 'price')),
                t = G.al(o, 'torch_max');
              G.koy(o, 'gold', f);
              G.cal(o, 'buy_torch');
              return G.al(o, 'torch_max') === t + 2 && Math.abs(G.al(o, 'gold')) < 0.01
                ? true
                : 'Kasada tam ' + tam(f) + ' altın vardı, fiyat da ' + tam(f) + '. Meşale alınmalıydı.';
            },
          ],
          [
            'Parası yetmeyen alamaz',
            T => {
              const [G, o] = kur(T, { level: 1 }),
                f = N(G.cal(o, 'price')),
                t = G.al(o, 'torch_max');
              G.koy(o, 'gold', Math.max(0, Math.ceil(f) - 1));
              G.cal(o, 'buy_torch');
              return G.al(o, 'torch_max') === t && G.al(o, 'gold') === Math.max(0, Math.ceil(f) - 1)
                ? true
                : 'Para 1 altın eksikti, yine de bir şey değişti.';
            },
          ],
        ],
      },
      {
        b: 'Fiyatı büyüt',
        g: `Tabloda 20 dalış var. Fiyat hep 100 kalınca oyuncu bir süre sonra her dönüşte bir sürü meşale alıyor. Yeni meşale almanın tadı kaçıyor.

[[price]] fonksiyonunu değiştir, [[level]] büyüdükçe fiyat da artsın.

- İlk meşale en geç 3. dalışta alınabilsin.
- Bir dönüşte en çok 2 meşale alınabilsin.
- Hiç meşale almadan geçen en uzun süre 5 dalışı aşmasın. Tabloda bunun adı "En uzun bekleyiş", 25 oyuncunun ortalaması.
- 20 dalışta en az 5 meşale alınsın.
- Fiyat düzenli artsın, birden fırlamasın.
- Fiyat sadece [[level]] ile değişsin, kasadaki altına bakmasın.`,
        i: [
          'İki yol var. Fiyat her seferinde aynı miktarda artabilir ([[level * 100]]) ya da aynı oranda büyüyebilir ([[pow]]).',
          'Bir dönüşte çok meşale alınıyorsa fiyat yavaş artıyor. Uzun süre hiç alınmıyorsa hızlı artıyor.',
          'Önce [[level]] ile büyüyen basit bir fiyat yaz. Sonra tabloya bak ve sayıyı değiştirip yeniden dene.',
        ],
        z: DON('return 100 * level', ALIS),
        t: [
          [
            'İlk meşale en geç 3. dalışta',
            T => {
              const r = DN(T);
              return r.ilk <= 3
                ? true
                : r.ilk > 20
                  ? 'Bazı oyuncular ilk meşaleyi hiç alamadı.'
                  : 'İlk meşale ortalama ' +
                    r.ilk.toFixed(1).replace('.', ',') +
                    '. dalışta geldi. Oyuncu bu kadar beklemez.';
            },
          ],
          [
            'Bir dönüşte en çok 2 meşale',
            T => {
              const r = DN(T);
              return r.enCok <= 2
                ? true
                : 'Bir dönüşte ' +
                    (r.enCok > 8 ? '9 ve üstü' : r.enCok) +
                    ' meşale alındı. Fiyat kazancın gerisinde kalıyor.';
            },
          ],
          [
            'Uzun bekleyiş yok',
            T => {
              const r = DN(T);
              return r.ara <= 5
                ? true
                : 'En uzun bekleyiş ' + r.ara.toFixed(1).replace('.', ',') + ' dalış sürdü. Fiyat çok hızlı büyüyor.';
            },
          ],
          [
            'Fiyat meşale büyüdükçe artıyor',
            T => {
              let on = -1;
              for (let l = 1; l <= 6; l++) {
                const f = [0, 120, 90000].map(g => {
                  const [G, o] = kur(T, { gold: g, level: l });
                  return N(G.cal(o, 'price'));
                });
                if (f[0] !== f[1] || f[0] !== f[2])
                  return (
                    'Kasada 0 altın varken fiyat ' +
                    tam(f[0]) +
                    ', 90000 varken ' +
                    tam(f[2]) +
                    '. Biriktirdikçe fiyat da artarsa oyuncu para biriktirmez.'
                  );
                if (f[0] <= on)
                  return l - 1 + '. meşale ' + tam(on) + ', ' + l + '. meşale ' + tam(f[0]) + ' altın. Fiyat artmıyor.';
                on = f[0];
              }
              return true;
            },
          ],
          [
            'Fiyat düzenli artıyor',
            T => {
              const f = [];
              for (let l = 1; l <= 15; l++) {
                const [G, o] = kur(T, { level: l });
                f.push(N(G.cal(o, 'price')));
              }
              for (let i = 2; i < f.length; i++) {
                const a = f[i - 1] - f[i - 2],
                  b = f[i] - f[i - 1];
                if (b > a * 3 || b < a * 0.5)
                  return (
                    i -
                    1 +
                    ', ' +
                    i +
                    ' ve ' +
                    (i + 1) +
                    '. meşale ' +
                    [f[i - 2], f[i - 1], f[i]].map(tam).join(', ') +
                    ' altın. Oyuncu sıradaki fiyatı tahmin edemez.'
                  );
              }
              return true;
            },
          ],
          [
            '20 dalışta en az 5 meşale',
            T => {
              const r = DN(T);
              return r.alis >= 5
                ? true
                : '20 dalışta ortalama ' + r.alis.toFixed(1).replace('.', ',') + ' meşale alındı.';
            },
          ],
        ],
      },
    ],
    oyun: "RPG'lerde seviye atlamak gittikçe daha çok puan ister. Oyun, gereken puanı bir fonksiyonla hesaplar.",
    fikir: `Artık her dalış bir sonrakine yarıyor. Altınla meşale alıyorsun, meşaleyle daha derine iniyorsun, orada daha çok altın buluyorsun. Buna **döngü** denir.

Kazanç artarken fiyat aynı kalırsa oyuncu her şeyi kolayca alır. Fiyat çok hızlı artarsa da hiçbir şey alamaz. Tabloya bakıp ikisinin arasını bulursun.`,
    kaynak: [K_DONGU, K_DENGE],
    vis: { kind: 'maden', tablo: 'dongu', dukkan: true },
    q: {
      c: [
        `func price(level):
	return 50 * level

func _ready():
	var gold = 160
	var level = 1
	while gold >= price(level):
		gold -= price(level)
		level += 1
	print(level, " ", gold)`,
        ['3 10', '4 10', '2 110'],
        `Önce 50, sonra 100 altın gitti, 10 kaldı. Üçüncünün fiyatı 150, para yetmiyor.`,
      ],
      h: [
        `var gold = 40
var level = 1

func price():
	return 40 * level

func buy():
	if gold > price():
		gold -= price()
		level += 1

func _ready():
	buy()
	print(level)`,
        8,
        '\tif gold >= price():',
        '2',
        `Kasadaki altın fiyata tam eşitti ama [[>]] eşitliği saymadı. Oyuncu parası yettiği halde alamıyordu.`,
      ],
      k: [
        '`price(level)`: ilk seviyede 80 altın, sonraki her seviyede bir öncekinden 30 altın pahalı.',
        `func price(level):
	return 80`,
        `func price(level):
	return 80 + 30 * (level - 1)`,
        [
          ['price(1)', '80'],
          ['price(2)', '110'],
          ['price(5)', '200'],
        ],
      ],
    },
  });

  /* ================= BOSS ================= */
  const DUEL = (sal, sav, vur) => `extends Node

var hp = 30
var enemy_hp = 60
var power = false
var shield = false
var intent = "hit"

func attack():
${sal}

func block():
	shield = true

func charge():
	power = true

func enemy_turn():
	if intent == "hit":
		if shield:
			hp -= ${sav}
		else:
			hp -= ${vur}
	shield = false
`;
  TASARIM('boss-n', 'Boss: Tek Tuş Dev', {
    boss: { ad: 'Tek Tuş Dev', tip: 'golem', renk: '#8a6fc0' },
    k: `Her tur bir hamle seçiyorsun: [[attack]] saldırır, [[block]] kalkan kaldırır, [[charge]] güç toplar. Sonra sıra düşmana geçer ve [[enemy_turn]] çalışır.

Düşmanın o tur ne yapacağını önceden görürsün. Bunu [[intent]] tutar:

- [["hit"]]: sana vuracak.
- [["guard"]]: kendini koruyacak.
- [["rest"]]: dinlenecek.

[[power]] güç toplayıp toplamadığını, [[shield]] kalkanın açık olup olmadığını tutar.

Testler kurallarını alır, bu oyunu en iyi oynayan oyuncuyu hesaplar ve onun neler yaptığına bakar.`,
    g: `Bu oyunda üç düğme var ama hep [[attack]] basan kazanıyor. Önce aşağıda birkaç kez oyna, nedenini bul.

Sonra kuralları değiştir. Dev ancak şunlar olunca yıkılır:

- Hep saldıran, dövüşlerin en çok %40'ını kazansın.
- İyi oynayan, en az %80'ini kazansın.
- İyi oyuncu üç hamleyi de kullansın. Bazen güç toplamadan da saldırsın.
- Düşmanın ne yapacağına bakmadan, ezbere oynayan en çok %60 kazansın.
- Her [[intent]] için hep aynı cevabı veren oyuncu, iyi oyuncunun en az 7 puan gerisinde kalsın.
- Dövüş ortalama 5 ile 12 tur arasında sürsün.

Fonksiyonların adları ile [[hp]], [[enemy_hp]] ve [[intent]] aynı kalsın. Sayıları ve kuralları sen seç.`,
    b: DUEL('\tenemy_hp -= 12', 5, 6),
    z: DUEL(
      '\tvar damage = 8\n\tif power:\n\t\tdamage = 24\n\t\tpower = false\n\tif intent == "guard":\n\t\tdamage = 2\n\tenemy_hp -= damage',
      4,
      10,
    ).replace('var hp = 30', 'var hp = 24'),
    i: [
      'Her hamle için sor: bunu yapmak ne zaman öbür ikisinden iyi? Cevap bulamıyorsan o hamleyi düzelt.',
      '[[charge]] şu an [[power]] değişkenini açıyor ama [[attack]] ona hiç bakmıyor. [["guard"]] da hiçbir şeyi değiştirmiyor.',
      '[[attack]] içinde hasarı bir değişkene al. [[power]] varsa hasarı büyüt ve gücü harca. [[intent == "guard"]] ise hasarı küçült. Sonra [[enemy_turn]] içindeki vuruşu güçlendir ki kalkan işe yarasın.',
      'Kalkan her vuruşu durdurursa [["hit"]] görünce hep savunmak doğru olur. Kalkandan biraz hasar geçsin, canlar da çok yüksek olmasın. O zaman Dev\'in canı azalınca oyuncu "savunayım mı, vurayım mı?" diye düşünür.',
    ],
    t: [
      [
        'Hep saldıran en çok %40 kazanır',
        T => {
          const r = DU(T);
          return r.saldir.w <= 0.4 ? true : 'Hep saldıran dövüşlerin ' + yz(r.saldir.w) + ' kadarını kazandı.';
        },
      ],
      [
        'Ezberden oynayan en çok %60 kazanır',
        T => {
          const r = DU(T);
          return r.kor <= 0.6
            ? true
            : 'Niyete bakmadan, hep aynı sırayla oynayan biri dövüşlerin ' + yz(r.kor) + ' kadarını kazandı.';
        },
      ],
      [
        'Aynı niyete hep aynı cevap yetmiyor',
        T => {
          const r = DU(T);
          return r.iyi.w - r.tepki >= 0.07 - 1e-9
            ? true
            : 'Her niyete hep aynı cevabı veren biri ' +
                yz(r.tepki) +
                ' kazandı, iyi oyuncu ' +
                yz(r.iyi.w) +
                ". Kuralın iyi olabilir ama bu sayılarla düşünmeden de kazanılıyor. Dev'in canını ya da vuruşunu artırmayı dene.";
        },
      ],
      [
        'Güç toplamak işe yarıyor',
        T => {
          const r = DU(T);
          return r.iyi.pay[2] >= 0.1
            ? true
            : 'İyi oyuncu hamlelerinin ' +
                yz(r.iyi.pay[2]) +
                ' kadarında güç topladı. Bu düğmeye basmak için sebebi yok.';
        },
      ],
      [
        'Düz saldırı da işe yarıyor',
        T => {
          const r = DU(T);
          return r.iyi.duz >= 0.05
            ? true
            : 'İyi oyuncu güç toplamadan neredeyse hiç saldırmıyor. Düz saldırı o kadar zayıf ki hep önce güç toplamak daha iyi.';
        },
      ],
      [
        'Savunmak işe yarıyor',
        T => {
          const r = DU(T);
          return r.iyi.pay[1] >= 0.1
            ? true
            : 'İyi oyuncu hamlelerinin ' + yz(r.iyi.pay[1]) + ' kadarında savundu. Bu düğmeye basmak için sebebi yok.';
        },
      ],
      [
        'İyi oynayan en az %80 kazanır ve saldırır',
        T => {
          const r = DU(T);
          return r.iyi.w < 0.8
            ? 'En iyi oyuncu bile dövüşlerin ' + yz(r.iyi.w) + ' kadarını kazanabildi. Fazla acımasız.'
            : r.iyi.pay[0] < 0.1
              ? 'İyi oyuncu neredeyse hiç saldırmıyor.'
              : true;
        },
      ],
      [
        'Dövüş 5 ile 12 tur sürer',
        T => {
          const r = DU(T),
            t = r.iyi.tur;
          return t >= 5 && t <= 12
            ? true
            : 'İyi oyuncunun dövüşü ortalama ' + t.toFixed(1).replace('.', ',') + ' tur sürdü.';
        },
      ],
    ],
    oyun: 'Slay the Spire de düşmanın ne yapacağını önceden gösterir. Oyuncu buna bakıp kararını verir.',
    fikir: `Artık her düğmeyi kullanmak için bir sebep var. Düşmanın ne yapacağını görmek de tek başına yetmiyor. Dev'in canı azaldıysa, vuracağını görsen bile saldırmak doğru olabilir.

Bozuk bir oyun görünce sırayla şunları sor:

- En iyi oyuncu ne yapıyor?
- Hangi seçeneği hiç kullanmıyor?
- Onu kullanması için ne değişmeli?`,
    kaynak: [K_MEIER, K_MDA],
    vis: { kind: 'duello' },
  });
  const B = root.LESSONS.find(l => l.id === 'boss-n');
  B.plan = [
    'Önce bozuk olanı adlandır: güç toplamak ve savunmak hiçbir şey kazandırmıyor, o yüzden tek hamle var.',
    'Güce bir karşılık ver: güçlü saldırı üç normal saldırı kadar vursun.',
    'Düşman korunurken saldırmak boşa gitsin. O tur güç toplamanın tam zamanı olur.',
    'Düşmanın vuruşunu ağırlaştır, kalkan çoğunu kessin.',
    'En son canları ve kalkanı ayarla: dövüş ne hemen bitsin ne uzasın, kalkan da her derde deva olmasın.',
  ].map(sat);
  B.planSoru = [
    'Hangi kural yüzünden hep saldırmak en iyisi?',
    'Neyi değiştirirsen oyuncu başka bir düğmeye basmak ister?',
  ];
})(typeof window !== 'undefined' ? window : globalThis);
