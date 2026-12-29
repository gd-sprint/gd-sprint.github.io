/* hard_mode_design.js — İlginç kararlar, Bölüm tasarımı, Küçük koloni bölümlerinin zor hâlleri (hard_mode.js'teki ZOR ile).
   Tasarım derslerinin hedefleri sahnedeki ölçümlerle sınanır. Çözümü olduğu tests/lessons/hard_mode_wrong/design.js'teki başka çözümlerle denenir. */
(function (root) {
  'use strict';
  const { ZOR } = root.ZORYAZ,
    GD = root.GD,
    num = v => GD.num(v),
    tam = Math.round,
    v1 = x => x.toFixed(1).replace('.', ','),
    yz = x => '%' + tam(x * 100);
  const oyun = src => root.MADEN.oyun(src),
    O = () => root.ODA,
    hata = m => {
      throw new GD.GDError(m);
    };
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
  const kur = (T, m) => {
    const G = oyun(T.src),
      o = G.yeni();
    for (const k in m) G.koy(o, k, m[k]);
    return [G, k => G.al(o, k), (f, ...a) => num(G.cal(o, f, a)), (k, v) => G.koy(o, k, v)];
  };
  const sonKod = id => {
    const L = root.LESSONS.find(l => l.id === id);
    return L.steps ? L.steps[L.steps.length - 1].cozum : L.cozum;
  };
  /* dersin kodunda birkaç parçayı değiştirir; parça bulunmazsa yüklenirken söyler */
  const degistir = (src, ...l) => {
    for (const [a, b] of l) {
      if (!src.includes(a)) throw new Error('hard_mode_design: parça yok: ' + a);
      src = src.replace(a, () => b);
    }
    return src;
  };

  /* ================= İLGİNÇ KARARLAR ================= */
  /* 500 dalış oynatmak yerine bütün ihtimalleri sayar, sonuç şansa bağlı kalmaz. Torba, kat numarasından bellidir. */
  function kesin(src, sec) {
    const G = oyun(src),
      o = G.yeni(),
      F = G.sabit('FLOORS'),
      T0 = G.sabit('TORCH'),
      B = G.sabit('MAX_BURN'),
      kaz = [],
      bel = new Map();
    let top = 0;
    const torba = [0];
    for (let d = 0; d < F; d++) {
      G.koy(o, 'depth', d);
      G.koy(o, 'torch', 100000);
      G.koy(o, 'bag', 0);
      G.cal(o, 'dig');
      kaz.push(G.al(o, 'bag'));
      top += kaz[d];
      torba.push(top);
    }
    const ister = (d, t) => {
      if (!sec) {
        G.koy(o, 'depth', d);
        G.koy(o, 'torch', t);
        G.koy(o, 'bag', torba[d]);
        return GD.truthy(G.cal(o, 'wants_to_dig'));
      }
      return t > B;
    };
    const v = (d, t) => {
      if (d >= F) return torba[d];
      const k = d * 1000 + t;
      if (bel.has(k)) return bel.get(k);
      let r = torba[d];
      if (ister(d, t)) {
        r = 0;
        for (let y = 1; y <= B; y++) if (t - y > 0) r += v(d + 1, t - y) / B;
      }
      bel.set(k, r);
      return r;
    };
    return v(0, T0);
  }
  const KB = bir(s => kesin(s)),
    KD = bir(s => kesin(s, 'dikkat'));

  const DAMAR = son => `extends Node

const FLOORS = 10
const TORCH = 12
const MAX_BURN = 6
const GOLD = 5
const VEIN = 150

var depth = 0
var torch = TORCH
var bag = 0

func burn(amount):
	torch -= amount
	if torch <= 0:
		torch = 0
		bag = 0

func dig():
	depth += 1
	bag += depth * GOLD
	if depth % 4 == 0:
		bag += VEIN
	burn(randi_range(1, MAX_BURN))

func wants_to_dig():
${son}
`;
  ZOR('sampiyon', {
    ad: 'Altın damarı',
    g: `Madende bu kez **altın damarı** var. 4. ve 8. kata inen, [[VEIN]] kadar, yani 150 altın fazla alıyor. Ama meşale küçük, bir kat 1 ile 6 arası ışık yakıyor.

[[wants_to_dig]] fonksiyonunu yeniden yaz. Kodun dalış başına ortalama **en az 50 altın** getirsin.

- Madenin sayılarına ve öbür fonksiyonlara dokunma, sadece taktiği yaz.
- Meşale sönerse torba yine boşalır.

Meşaleye bakan oyuncu burada 25 altın civarında kalıyor. Test 500 dalış oynatmaz, bütün ihtimalleri sayar. Tablodaki sayı bu yüzden birkaç altın farklı olabilir. Sahnedeki "sonraki kat" yazısı da damarı saymaz.`,
    i: [
      'Elinde 3 ışık var. 3. kattaysan ne yaparsın, 5. kattaysan ne yaparsın?',
      'Riske girmek ancak ödül büyükse değer. Sıradaki katta damar olup olmadığını [[depth]] söyler.',
      'Damarın hemen önünde cesur, öbür katlarda daha temkinli ol. İki durumun ışık sınırı farklı olsun. Torbada çok altın varken de aynı riski alır mıydın?',
    ],
    b: DAMAR('	return torch > MAX_BURN'),
    z: DAMAR(`	var gain = (depth + 1) * GOLD
	if (depth + 1) % 4 == 0:
		gain += VEIN
	var chance = min(1.0, (torch - 1.0) / MAX_BURN)
	return chance * gain > (1.0 - chance) * bag`),
    vis: { tablo: 'taktik' },
    eski: () => false,
    t: [
      [
        'Madenin kuralları aynı duruyor',
        T => {
          const G = oyun(T.src),
            o = G.yeni(),
            a = k => G.al(o, k);
          for (const [k, v] of [
            ['FLOORS', 10],
            ['TORCH', 12],
            ['MAX_BURN', 6],
            ['GOLD', 5],
            ['VEIN', 150],
          ])
            if (G.sabit(k) !== v) return k + ' ' + G.sabit(k) + ' olmuş, ' + v + ' kalsın. Sadece taktiği değiştir.';
          const y = new Set();
          for (let d = 0; d < 10; d++) {
            for (let i = 0; i < 20; i++) {
              G.koy(o, 'depth', d);
              G.koy(o, 'torch', 100);
              G.koy(o, 'bag', 7);
              G.cal(o, 'dig');
              const b = 7 + (d + 1) * 5 + ((d + 1) % 4 ? 0 : 150);
              if (a('bag') !== b || a('depth') !== d + 1)
                return (
                  d + 1 + '. kata inince torbada ' + b + ' altın olmalıydı, ' + a('bag') + ' oldu. dig() aynı kalsın.'
                );
              y.add(100 - a('torch'));
              if (100 - a('torch') < 1 || 100 - a('torch') > 6)
                return 'Bir kat ' + (100 - a('torch')) + ' ışık yaktı. dig() aynı kalsın.';
            }
          }
          if (!y.has(1) || !y.has(6))
            return (
              'Bir kat ' +
              Math.min(...y) +
              ' ile ' +
              Math.max(...y) +
              ' arası ışık yakıyor, 1 ile 6 arası olmalı. dig() aynı kalsın.'
            );
          G.koy(o, 'torch', 3);
          G.koy(o, 'bag', 40);
          G.cal(o, 'burn', [3]);
          return a('bag') === 0 && a('torch') === 0
            ? true
            : 'Meşale söndü ama torbada ' + a('bag') + ' altın kaldı. burn() aynı kalsın.';
        },
      ],
      [
        'Dalış başına en az 50 altın',
        T => {
          const r = KB(T);
          return r >= 50 ? true : 'Kodun dalış başına ortalama ' + v1(r) + ' altın getiriyor, en az 50 olmalı.';
        },
      ],
      [
        'Meşale bitmek üzereyken eli dolu dönüyor',
        T => {
          const [, , c] = kur(T, { depth: 4, torch: 1, bag: 200 });
          return !c('wants_to_dig')
            ? true
            : '4. kattasın, 1 ışığın ve 200 altının var. Bir kat daha inersen meşale kesin söner ama kodun iniyor.';
        },
      ],
    ],
    oyun: "Slay the Spire'da haritada ileride bir hazine görürsen yoldaki zor dövüşü göze alırsın. Önünde ne olduğunu bilmek alacağın riski değiştirir.",
  });

  const KKUR = sonKod('kararkur');
  ZOR('kararkur', {
    ad: 'Dipteki ödül',
    g: `Oyuncular madenin dibini görmeden dönüyor. Dibe büyük bir ödül koy, son katlarda "devam mı, dönüş mü?" sorusu zorlaşsın.

- [[PRIZE]] adında bir [[const]] ekle. 10. kata, yani [[FLOORS]] katına inen, kat altınının yanında [[PRIZE]] kadar altın daha alsın.
- Meşale 10. katta sönerse ödül de gitsin.
- [[PRIZE]] en çok 1000, [[TORCH]] en çok 30, [[MAX_BURN]] en çok 6 olsun. [[GOLD]] ve [[FLOORS]] aynı kalsın.
- **Senin kodun**, meşaleye bakan oyuncudan en az **%10 fazla** kazansın.
- **Hep inen** yine en iyi ezbercinin yarısını geçemesin. Dersin öbür hedefleri de tutsun.

Senin kodun için test bütün ihtimalleri sayar, tablo 500 dalış oynatır. Aralarında birkaç altın fark olabilir. Sahnedeki "sonraki kat" yazısı ödülü saymaz.`,
    i: [
      'Önce [[dig]] içine ödülü koy, sonra tabloya bak. Ödül büyüdükçe kim daha çok kazanıyor?',
      'Ödül küçükse kimse risk almaz, büyükse hep inen kazanır. Hep ineni [[TORCH]] ile durdur, ödülü son katlarda risk alana bırak.',
      'Meşaleye bakan, sönme ihtimali doğar doğmaz dönüyor. Dibe iki kat kalmışken senin kodun da dönmeli mi? Torbandaki altını, ödülü ve sönme ihtimalini karşılaştır.',
    ],
    z: degistir(
      KKUR,
      ['const TORCH = 16', 'const TORCH = 25'],
      ['const MAX_BURN = 3', 'const MAX_BURN = 6'],
      ['const GOLD = 5', 'const GOLD = 5\nconst PRIZE = 900'],
      ['	bag += depth * GOLD\n', '	bag += depth * GOLD\n	if depth == FLOORS:\n		bag += PRIZE\n'],
      [
        '	return torch > MAX_BURN\n',
        `	var gain = (depth + 1) * GOLD
	if depth + 1 == FLOORS:
		gain += PRIZE
	var chance = min(1.0, (torch - 1.0) / MAX_BURN)
	return chance * gain > (1.0 - chance) * bag
`,
      ],
    ),
    vis: {
      ayar: [
        { ad: 'TORCH', etiket: 'Meşale', min: 6, max: 30, adim: 1 },
        { ad: 'MAX_BURN', etiket: 'Bir katta en çok yanan', min: 1, max: 6, adim: 1 },
        { ad: 'PRIZE', etiket: 'Dipteki ödül', min: 0, max: 1000, adim: 50 },
      ],
    },
    t: [
      [
        'Ödül 10. katta geliyor',
        T => {
          const G0 = oyun(T.src),
            p = G0.sabit('PRIZE');
          if (p <= 0 || p > 1000) return 'PRIZE ' + p + ". 0'dan büyük, en çok 1000 olsun.";
          if (G0.sabit('GOLD') !== 5 || G0.sabit('FLOORS') !== 10) return 'GOLD 5, FLOORS 10 kalsın.';
          for (const [d, b] of [
            [8, 10 + 45],
            [9, 10 + 50 + p],
          ]) {
            const [, a, c] = kur(T, { depth: d, torch: 30, bag: 10 });
            c('dig');
            if (a('bag') !== b)
              return (
                'Torbada 10 altınla ' + (d + 1) + '. kata indim. ' + b + ' altın olmalıydı, ' + a('bag') + ' oldu.'
              );
          }
          return true;
        },
      ],
      [
        'Dipte meşale sönerse ödül gidiyor',
        T => {
          const [, a, c] = kur(T, { depth: 9, torch: 1, bag: 10 });
          c('dig');
          return a('bag') === 0
            ? true
            : 'Meşale 10. katta söndü ama torbada ' +
                a('bag') +
                ' altın kaldı. Işık yanmadan önce torbaya giren gider.';
        },
      ],
      [
        'Senin kodun meşaleye bakanı en az %10 geçiyor',
        T => {
          const a = KB(T),
            b = KD(T);
          return a >= b * 1.1 - 1e-9
            ? true
            : 'Kodun dalış başına ' +
                v1(a) +
                ', meşaleye bakan ' +
                v1(b) +
                ' altın getiriyor. En az ' +
                v1(b * 1.1) +
                ' olmalı.';
        },
      ],
    ],
    oyun: 'Bilgi yarışmalarında son soruların ödülü çok büyür. Yarışmacı o zamana kadar kazandığını riske atıp atmayacağını düşünür.',
  });

  const SK = sonKod('sandikbedel');
  ZOR('sandikbedel', {
    ad: 'Sertleşen kilitler',
    g: `Oyuncular bir dalışta ne kadar sandık bulursa açıyor. Kilitler gittikçe sertleşsin:

- Bir dalışta açılan ilk sandık [[CHEST_TORCH]] kadar ışık yaksın. Açılan her sandıktan sonra sıradaki **1 ışık daha pahalı** olsun.
- Açılmayan sandık bedeli artırmasın.

Sonra [[CHEST_TORCH]] ve [[CHEST_GOLD]] sayılarını yeniden ayarla:

- Seçerek açan, hiç açmayandan en az **%40 fazla** toplasın ama onun **1,7 katını** geçmesin.
- Hep açan, seçerek açanın **yarısını** geçemesin.
- [[CHEST_TORCH]] en çok 10, [[CHEST_GOLD]] en çok 200 olsun.

Sahnedeki yazı hep ilk sandığın bedelini söyler.`,
    i: [
      'Kaç sandık açıldığını oyunun hatırlaması lazım. [[torch]] ve [[bag]] de böyle hatırlanıyor.',
      'Bedeli hesapladıktan sonra sayacı artır. Sayaç sadece sandık gerçekten açılınca büyüsün.',
      'Hep açan hangi sayı büyüyünce batıyor? Önce onu ayarla. Seçerek açan da kazanmayı bırakırsa öbür sayıyla ona sebep ver.',
    ],
    z: degistir(
      SK,
      ['var chest = false', 'var chest = false\nvar opened = 0'],
      ['burn(CHEST_TORCH)', 'burn(CHEST_TORCH + opened)\n\t\topened += 1'],
      ['CHEST_TORCH = 4', 'CHEST_TORCH = 6'],
      ['CHEST_GOLD = 80', 'CHEST_GOLD = 180'],
    ),
    t: (() => {
      const SN = bir(s => root.MADEN.sandik(s)),
        ac = (T, once) => {
          const [G, a, c, koy] = kur(T, { depth: 3, torch: 60, bag: 0 }),
            r = [];
          for (let i = 0; i < (once || 0); i++) {
            koy('chest', false);
            c('open_chest');
          }
          for (let i = 0; i < 4; i++) {
            const t = a('torch');
            koy('chest', true);
            c('open_chest');
            r.push(t - a('torch'));
          }
          return [G.sabit('CHEST_TORCH'), r];
        };
      return [
        [
          'Her sandık bir öncekinden 1 ışık pahalı',
          T => {
            const [b, r] = ac(T),
              bek = [b, b + 1, b + 2, b + 3];
            return r.join() === bek.join()
              ? true
              : 'Dört sandık açtım, sırayla ' + r.join(', ') + ' ışık yaktı. ' + bek.join(', ') + ' olmalıydı.';
          },
        ],
        [
          'Sandık yokken bedel artmıyor',
          T => {
            const [b, r] = ac(T, 3);
            return r[0] === b
              ? true
              : 'Üç boş katta open_chest() çağırdım, sonra ilk sandığı açtım. ' +
                  b +
                  ' ışık yakmalıydı, ' +
                  r[0] +
                  ' yaktı.';
          },
        ],
        [
          'Sayılar sınırın içinde',
          T => {
            const G = oyun(T.src),
              a = G.sabit('CHEST_TORCH'),
              b = G.sabit('CHEST_GOLD');
            return a >= 1 && a <= 10 && b <= 200
              ? true
              : 'CHEST_TORCH ' +
                  a +
                  ', CHEST_GOLD ' +
                  b +
                  '. CHEST_TORCH 1 ile 10 arasında, CHEST_GOLD en çok 200 olsun.';
          },
        ],
        [
          'Seçerek açan en az %40 önde',
          T => {
            const r = SN(T);
            return r.secen >= r.hic * 1.4
              ? true
              : 'Hiç açmayan ' + tam(r.hic) + ', seçerek açan ' + tam(r.secen) + ' altın topladı. Fark %40 olmalı.';
          },
        ],
        [
          'Seçerek açan 1,7 katı geçmiyor',
          T => {
            const r = SN(T);
            return r.secen <= r.hic * 1.7
              ? true
              : 'Seçerek açan ' +
                  tam(r.secen) +
                  ', hiç açmayan ' +
                  tam(r.hic) +
                  ' altın topladı. Sandık madenin önüne geçti.';
          },
        ],
        [
          'Hep açan yarıda kalıyor',
          T => {
            const r = SN(T);
            return r.hep <= r.secen * 0.5
              ? true
              : 'Hep açan ' +
                  tam(r.hep) +
                  ', seçerek açan ' +
                  tam(r.secen) +
                  ' altın topladı. Hep açan en çok ' +
                  tam(r.secen * 0.5) +
                  ' toplamalı.';
          },
        ],
      ];
    })(),
    oyun: "Slay the Spire'da dükkânda kart sildirmenin fiyatı her seferinde artar. Oyuncu hakkını hangi karta harcayacağını düşünür.",
  });

  const BK = sonKod('beklenen');
  ZOR('beklenen', {
    ad: 'Ne zaman kaçmalı?',
    g: `Mağarada odalar arka arkaya. Her temiz oda [[gain]] altın veriyor ama ileri gittikçe tehlike artıyor. Yakalanırsan **üstündeki bütün altın** gidiyor.

- 1. odada yakalanma ihtimali [[step]], 2. odada [[2 * step]], 3. odada [[3 * step]]. Böyle artıyor.
- [[plan_value(bag, gain, step, rooms)]]: üstünde [[bag]] altınla başlayıp tam [[rooms]] oda gezip çıkmanın ortalaması. 0 oda gezen [[bag]] ile çıkar.
- [[best_rooms(bag, gain, step)]]: ortalaması en yüksek oda sayısı. Hiç girmemek en iyisiyse 0.
- Yakalanma ihtimali 1 ya da daha fazlaysa oradan kimse geçemez, ortalama 0 olur.

Eski fonksiyonlar ve sabitler aynı kalsın.`,
    i: [
      'İki odayı da temiz geçme ihtimalini nasıl bulursun? İki kez yazı atma ihtimalini düşün.',
      'Yakalanan 0 altınla çıkıyor. O zaman ortalama, hepsini geçme ihtimali ile en sondaki altının çarpımı olur.',
      'En iyi sayıyı bulmak için hepsini dene. Hangi odadan sonra denemenin anlamı kalmıyor?',
    ],
    z:
      BK +
      `
func plan_value(bag, gain, step, rooms):
	var chance = 1.0
	for i in rooms:
		chance *= max(0.0, 1.0 - step * (i + 1))
	return chance * (bag + gain * rooms)

func best_rooms(bag, gain, step):
	var best = 0
	var rooms = 1
	while step * rooms < 1.0:
		if plan_value(bag, gain, step, rooms) > plan_value(bag, gain, step, best):
			best = rooms
		rooms += 1
	return best
`,
    t: [
      [
        'Girmeyen elindekiyle çıkar',
        { run: 'return is_equal_approx(plan_value(80.0, 30.0, 0.1, 0), 80.0)', eq: 'true' },
      ],
      [
        'Üç oda gezmenin ortalaması',
        {
          run: 'return [is_equal_approx(plan_value(0.0, 30.0, 0.1, 1), 27.0), is_equal_approx(plan_value(0.0, 30.0, 0.1, 3), 45.36), is_equal_approx(plan_value(60.0, 30.0, 0.1, 2), 86.4)]',
          eq: '[true, true, true]',
        },
      ],
      [
        'Geçilmeyen odadan altın çıkmaz',
        {
          run: 'return [is_equal_approx(plan_value(50.0, 30.0, 0.5, 2), 0.0), is_equal_approx(plan_value(50.0, 30.0, 0.5, 4), 0.0)]',
          eq: '[true, true]',
        },
      ],
      ['Cebi boş olan üç oda gezer', { run: 'return best_rooms(0.0, 30.0, 0.1)', eq: '3' }],
      [
        'Altını çok olan erken çıkar',
        {
          run: 'return [best_rooms(60.0, 30.0, 0.1), best_rooms(200.0, 30.0, 0.1), best_rooms(300.0, 30.0, 0.1)]',
          eq: '[2, 1, 0]',
        },
      ],
      ['Az tehlikeli mağarada daha çok gezer', { run: 'return best_rooms(0.0, 10.0, 0.02)', eq: '7' }],
    ],
    oyun: 'Üstündeki altın arttıkça aynı oda sana daha tehlikeli gelir. "Bir oda daha mı, çıkayım mı?" diye sorduran oyunlar bunu kullanır. Bu türe push your luck denir.',
  });

  const BD = sonKod('birdalis');
  ZOR('birdalis', {
    ad: 'Bekleyene indirim',
    g: `Şansı kötü giden oyuncu uzun süre meşale alamayınca oyunu bırakıyor. Dükkâncı ona indirim yapsın.

- Son meşaleden beri yapılan **her dalış**, fiyatı **%10** düşürsün. Bir dalışın bittiğini [[go_home]] çağrılınca anlarsın.
- İndirim en çok **%50** olsun.
- Meşale alınınca indirim sıfırlansın. Parası yetmeyen denerse indirim dursun.

Sonra fiyatı tabloya göre yeniden ayarla:

- 20 dalışta **7 ile 9** arası meşale alınsın.
- En uzun bekleyiş ortalama **3 dalışı** geçmesin.
- Bir dönüşte en çok **1** meşale alınsın.

Dersteki hedefler de tutsun.`,
    i: [
      'Oyunun yeni bir şeyi hatırlaması lazım: son alışverişten beri kaç dalış oldu? Bu sayı nerede büyür, nerede sıfırlanır?',
      'İndirimi [[price]] içinde hesapla. [[max]] indirimin yarıdan öteye gitmesini engeller. Dükkân ile test aynı fiyatı görsün.',
      "İndirim gelince herkes daha sık alıyor. Fiyatın kendisi ne olmalı ki 9'u geçmesin ama bekleyiş de uzamasın? Baştaki fiyat ile artış hızını ayrı ayrı dene.",
    ],
    z: degistir(
      BD,
      ['var bag = 0', 'var bag = 0\nvar waited = 0'],
      ['	return 100 * level', '	return 140 * level * max(0.5, 1.0 - waited * 0.1)'],
      ['	torch = torch_max\n\nfunc price', '	torch = torch_max\n	waited += 1\n\nfunc price'],
      ['		torch = torch_max\n', '		torch = torch_max\n		waited = 0\n'],
    ),
    t: (() => {
      const DN = bir(s => root.MADEN.dongu(s)),
        dal = (c, n) => {
          for (let i = 0; i < n; i++) c('go_home');
        },
        yakin = (a, b) => Math.abs(a - b) <= Math.max(1, b * 0.01);
      return [
        [
          'Her dalış fiyatı %10 düşürüyor',
          T => {
            for (const l of [1, 4]) {
              const [, , c] = kur(T, { level: l, gold: 0 }),
                f = c('price');
              for (let n = 1; n <= 4; n++) {
                c('go_home');
                const p = c('price'),
                  b = f * (1 - n * 0.1);
                if (!yakin(p, b))
                  return (
                    'Fiyat ' + tam(f) + ' altındı. ' + n + ' dalış sonra ' + tam(b) + ' olmalıydı, ' + tam(p) + ' oldu.'
                  );
              }
            }
            return true;
          },
        ],
        [
          'İndirim yarıda duruyor',
          T => {
            const [, , c] = kur(T, { level: 3, gold: 0 }),
              f = c('price');
            for (const n of [5, 7]) {
              dal(c, n);
              const p = c('price');
              if (!yakin(p, f / 2))
                return (
                  'Fiyat ' +
                  tam(f) +
                  ' altındı. ' +
                  (n === 5 ? 5 : 12) +
                  ' dalış sonra ' +
                  tam(f / 2) +
                  ' olmalıydı, ' +
                  tam(p) +
                  ' oldu.'
                );
            }
            return true;
          },
        ],
        [
          'Meşale alınca indirim sıfırlanıyor',
          T => {
            const [, , y] = kur(T, { level: 4 }),
              [, a, c] = kur(T, { level: 3, gold: 1000000 }),
              f = y('price');
            dal(c, 3);
            c('buy_torch');
            if (a('level') !== 4) return 'Parası yetti ama meşale alınmadı.';
            const p = c('price');
            return yakin(p, f)
              ? true
              : '3 dalış bekleyip meşale aldım. Sıradaki meşale ' + tam(f) + ' altın olmalıydı, ' + tam(p) + ' oldu.';
          },
        ],
        [
          'İndirimli fiyat ödeniyor',
          T => {
            const [, a, c] = kur(T, { level: 3, gold: 1000000 });
            dal(c, 3);
            const p = c('price');
            c('buy_torch');
            const o = 1000000 - a('gold');
            return yakin(o, p) ? true : 'Dükkân ' + tam(p) + ' altın dedi, kasadan ' + tam(o) + ' altın gitti.';
          },
        ],
        [
          'Alamayanın indirimi duruyor',
          T => {
            const [, , c] = kur(T, { level: 3, gold: 0 }),
              f = c('price');
            dal(c, 3);
            c('buy_torch');
            const p = c('price');
            return yakin(p, f * 0.7)
              ? true
              : '3 dalış bekledim, param yetmeden meşale almayı denedim. Fiyat ' +
                  tam(f * 0.7) +
                  ' kalmalıydı, ' +
                  tam(p) +
                  ' oldu.';
          },
        ],
        [
          '20 dalışta 7 ile 9 meşale',
          T => {
            const r = DN(T);
            return r.alis >= 7 && r.alis <= 9
              ? true
              : '20 dalışta ortalama ' +
                  r.alis.toFixed(2).replace('.', ',') +
                  ' meşale alındı. 7 ile 9 arasında olmalı.';
          },
        ],
        [
          'En uzun bekleyiş 3 dalış',
          T => {
            const r = DN(T);
            return r.ara <= 3
              ? true
              : 'En uzun bekleyiş ortalama ' + r.ara.toFixed(2).replace('.', ',') + ' dalış sürdü, en çok 3 olmalı.';
          },
        ],
        [
          'Bir dönüşte tek meşale',
          T => {
            const r = DN(T);
            return r.enCok <= 1 ? true : 'Bir dönüşte ' + r.enCok + ' meşale alındı.';
          },
        ],
      ];
    })(),
    oyun: 'Bazı oyunlarda uzun süre nadir eşya çıkmazsa çıkma ihtimali yavaş yavaş artar. Tasarımcılar buna pity der.',
  });

  const ARENAKOD = (kill, sec) => `extends Node

var score = 0
var combo = 0
var idle = 0

func on_kill(distance):
${kill}

func on_hit():
	combo = 0

func on_second():
${sec}
`;
  ZOR('sikiciarena', {
    ad: 'Vuruş serisi',
    g: `Vurulunca puan silinmesi oyuncuların canını sıkıyor. Puanı silme, onun yerine **vuruş serisini** boz.

- [[on_hit]] puana hiç dokunmasın, sadece seriyi bozsun.
- Seri uzadıkça vuruş daha çok puan versin. Yakından yapılan 20. vuruş ilkinden çok versin.
- Tek vuruş en çok **100 puan** versin.
- Üst üste **4 saniye** kimseyi vurmayanın serisi bozulsun. 3 saniyede bozulmasın.
- Bozulan seri baştan başlasın, sıradaki vuruş turun ilk vuruşu kadar puan versin.

Duran, daire çizen ve dalan, üçü de iyi oyuncunun en çok **%35**'i kadar puan alsın. Derste koyduğun yakın ve uzak kuralları da tutsun.`,
    i: [
      'Puanı veren yer yine [[on_kill]]. Seriyi [[combo]] saysın, puan ona bakarak büyüsün.',
      '[[on_second]] her saniye çalışıyor. Son vuruştan beri kaç saniye geçtiğini sayan bir değişken lazım. Onu kim sıfırlar?',
      'Duran oyuncu da ara sıra düşman vuruyor. Uzaktan vuruş seriyi büyütmeli mi? Tablodaki en inatçı oyuncuya bakıp karar ver.',
    ],
    z: ARENAKOD(
      `	idle = 0
	if distance < 60:
		combo += 1
		score += min(100, 10 + combo * 5)
	else:
		score += 2`,
      '	idle += 1\n	if idle >= 4:\n		combo = 0',
    ),
    eski: l => l !== 'Vurulmanın cezası henüz yok',
    t: (() => {
      const AR = bir(s => root.ARENA.botlar(s)),
        BAS = T => {
          const [, a, c] = kur(T, {}),
            vur = (u, n) => {
              let p = 0;
              for (let i = 0; i < (n || 1); i++) {
                const s = a('score');
                c('on_kill', new GD.F(u));
                p = a('score') - s;
              }
              return p;
            };
          return { a, c, vur };
        };
      const geri = (k, ad) => [
        ad + ' en çok %35',
        T => {
          const r = AR(T),
            o = r[k].puan / Math.max(1, r.iyi.puan);
          return o <= 0.35
            ? true
            : ad +
                ' ' +
                tam(r[k].puan) +
                ' puan aldı, iyi oyuncu ' +
                tam(r.iyi.puan) +
                '. İyi oyuncunun ' +
                yz(o) +
                ' kadarı, en çok %35 olmalı.';
        },
      ];
      return [
        [
          'Vurulmak puanı silmiyor',
          T => {
            for (const n of [1, 12]) {
              const { a, c, vur } = BAS(T);
              vur(40, n);
              const p = a('score');
              c('on_hit');
              if (a('score') !== p)
                return 'Oyuncunun ' + tam(p) + ' puanı vardı, vurulunca ' + tam(a('score')) + ' oldu.';
            }
            return true;
          },
        ],
        [
          'Seri uzadıkça puan artıyor',
          T => {
            const { vur } = BAS(T),
              i = vur(40),
              s = vur(40, 19);
            return s > i ? true : 'Yakından ilk vuruş ' + tam(i) + ', 20. vuruş ' + tam(s) + ' puan verdi.';
          },
        ],
        [
          'Tek vuruş en çok 100 puan',
          T => {
            for (const u of [5, 20, 40, 59, 80, 125]) {
              const { vur } = BAS(T);
              for (let i = 1; i <= 150; i++) {
                const p = vur(u);
                if (p > 100.01) return u + ' piksel uzaktan yapılan ' + i + '. vuruş ' + tam(p) + ' puan verdi.';
              }
            }
            return true;
          },
        ],
        [
          'Vurulunca seri baştan başlıyor',
          T => {
            const { c, vur } = BAS(T),
              i = vur(40);
            vur(40, 19);
            c('on_hit');
            const s = vur(40);
            return Math.abs(s - i) < 0.01
              ? true
              : '20 vuruştan sonra vuruldum. Sıradaki vuruş ' + tam(i) + ' puan vermeliydi, ' + tam(s) + ' verdi.';
          },
        ],
        [
          '4 saniye boş geçince seri bozuluyor',
          T => {
            const { c, vur } = BAS(T),
              i = vur(40);
            vur(40, 19);
            for (let k = 0; k < 4; k++) c('on_second');
            const s = vur(40);
            return Math.abs(s - i) < 0.01
              ? true
              : '20 vuruştan sonra 4 saniye kimseyi vurmadım. Sıradaki vuruş ' +
                  tam(i) +
                  ' puan vermeliydi, ' +
                  tam(s) +
                  ' verdi.';
          },
        ],
        [
          '3 saniye boşluk seriyi bozmuyor',
          T => {
            const { c, vur } = BAS(T),
              y = BAS(T);
            vur(40, 20);
            y.vur(40, 20);
            for (let k = 0; k < 3; k++) c('on_second');
            const s = vur(40),
              b = y.vur(40);
            return Math.abs(s - b) < 0.01
              ? true
              : '3 saniye bekledim, sıradaki vuruş ' +
                  tam(b) +
                  ' yerine ' +
                  tam(s) +
                  ' puan verdi. Seri daha bozulmamalıydı.';
          },
        ],
        [
          'Vuruş 4 saniyeyi baştan başlatıyor',
          T => {
            const { c, vur } = BAS(T),
              y = BAS(T);
            vur(40, 20);
            y.vur(40, 22);
            for (let k = 0; k < 2; k++) {
              for (let j = 0; j < 3; j++) c('on_second');
              vur(40);
            }
            const s = vur(40),
              b = y.vur(40);
            return Math.abs(s - b) < 0.01
              ? true
              : '3 saniyede bir düşman vurdum ama seri bozuldu. Süre her vuruşta baştan saysın.';
          },
        ],
        geri('duran', 'Hiç dokunmayan'),
        geri('daire', 'Daire çizen'),
        geri('dalan', 'Dalan'),
      ];
    })(),
    oyun: "Devil May Cry'da art arda vurdukça stil notun yükselir, vurulunca düşer. Oyuncu hem saldırmaya hem kaçmaya dikkat eder.",
  });

  /* ================= BÖLÜM TASARIMI ================= */
  const { cer, yaz } = root.ODADERS,
    bellek = new Map();
  const kontrol = rows => {
    const k = rows.join('');
    if (!bellek.has(k)) {
      if (bellek.size > 60) bellek.clear();
      bellek.set(k, O().kontrol(rows, O().standart().J));
    }
    return bellek.get(k);
  };
  /* koddaki odalar, her biri { rows, r: rapor } */
  const odalari = (T, kac = 1) => {
    const l = O().odalar(T.src);
    if (l.length < kac)
      hata('Kodda ' + (kac > 1 ? kac + ' oda' : 'LEVEL') + ' yok. "Baştan" ile ilk haline dönebilirsin.');
    return l.map(
      ([ad, rows]) =>
        rows ||
        hata(ad + ' bozulmuş: 11 satır, her satırda 16 karakter olmalı, kenarları # olmalı, bir P ve bir X bulunmalı.'),
    );
  };
  const bak = T => {
    const rows = odalari(T)[0];
    return { rows, r: kontrol(rows) };
  };
  const YOLSUZ = {
    yok: 'Çıkışa giden bir yol bulamadım.',
    bas: 'Başlangıç dikenin üstünde.',
    ust: 'Başlangıçla çıkış iç içe.',
  };
  const kac = (rows, c) => rows.join('').split(c).length - 1,
    dolu = c => c === '#' || c === '=',
    yerleri = (rows, c) => rows.flatMap((r, y) => [...r].flatMap((h, x) => (h === c ? [[x, y]] : [])));
  const kapansiz = [
    'Kimse sıkışıp kalmıyor',
    T => {
      const { r } = bak(T);
      return YOLSUZ[r.yol] || (r.kapan.length ? 'Kırmızı karelere düşen bir daha çıkışa dönemiyor.' : true);
    },
  ];
  const rahat = [
    "Dash'siz rahat geçiliyor",
    T => {
      const { r } = bak(T);
      return r.yol === 'rahat'
        ? true
        : YOLSUZ[r.yol] ||
            (r.yol === 'dash'
              ? 'Bu oda dash olmadan geçilmiyor.'
              : 'Geçiliyor ama kenarın ucundan zıplamak gerekiyor.');
    },
  ];
  const zararsiz = [
    'Öldüren bir şey yok',
    T => {
      const { rows } = bak(T);
      return kac(rows, '^') || kac(rows, 'E') ? 'Odada diken ya da slime var.' : true;
    },
  ];

  /* dikenli çukur (dibi diken, üstü açık) ve onu geçince duvara kadar kalan zemin */
  function cukurlar(rows) {
    const [px, py] = O().bul(rows, 'P'),
      sag = O().bul(rows, 'X')[0] > px ? 1 : -1,
      l = [];
    let z = py + 1;
    while (z < rows.length - 1 && !dolu(rows[z][px])) z++;
    for (let x = 1; x < 15; x++) {
      if (dolu(rows[z][x])) continue;
      let b = x;
      while (b < 14 && !dolu(rows[z][b + 1])) b++;
      let diken = true;
      for (let k = x; k <= b; k++) {
        let y = z;
        while (y < rows.length && !dolu(rows[y][k]) && rows[y][k] !== '^') y++;
        if (!rows[y] || rows[y][k] !== '^') diken = false;
      }
      let pay = 0,
        k = sag > 0 ? b + 1 : x - 1;
      while (k > 0 && k < 15 && dolu(rows[z][k]) && rows[z - 1][k] !== '#') {
        pay++;
        k += sag;
      }
      if (diken) l.push({ a: x, b, n: b - x + 1, pay: k > 0 && k < 15 && rows[z - 1][k] === '#' ? pay : 99 });
      x = b;
    }
    return l;
  }
  const genisCukur = T => cukurlar(bak(T).rows).sort((a, b) => b.n - a.n || a.pay - b.pay)[0];
  ZOR('olcu', {
    ad: 'Üç ölçü bir odada',
    g: `Tek bir odada karakterin bütün ölçülerini kullan. Oda **dash'siz rahat** geçilsin ama dash atan bir şey fazla alsın.

- Yolda en az **4 karelik**, dibi dikenli bir çukur olsun.
- Çukurdan sonra duvara kadar en çok **2 kare** zemin kalsın. Yolda en az **3 karelik** bir çıkış olsun.
- Çukurun üstünde, havada **iki para** dursun. Biri **hızlı yolda** olsun, geçen oyuncu onu alsın. Öbürü **sadece dash ile** alınsın.
- Alınamayan para ve sıkışıp kalınan yer olmasın.

Odanın altındaki yazılar hangi paranın dash istediğini söyler. "Yolu göster" iki yolu çizer, sarı olan hızlı yoldur.`,
    i: [
      "Derste bulduğun üç ölçüyü hatırla: rahat çukur, rahat duvar, bir de dash'in nereye yettiği.",
      'Önce çukuru ve duvarı kur, sarı noktaları gör. Bir para o noktaların üstüne gelsin.',
      'Zıplamanın yetişemediği yer nerede? Çukurun en üstünü ve kenarın hizasını tek para ile gezip alttaki yazıyı oku.',
    ],
    b: yaz([
      cer(`
..............
..............
..............
..............
..............
..............
.P..........X.
####..########
####^^########`),
    ]),
    z: yaz([
      cer(`
....C.........
..............
......C.......
.........X....
.........#####
.........#####
.P.......#####
####....######
####^^^^######`),
    ]),
    kur: { iki: true },
    eski: () => false,
    t: [
      rahat,
      [
        '4 karelik dikenli çukur',
        T => {
          const c = genisCukur(T);
          return c && c.n >= 4 ? true : 'En geniş dikenli çukurun ' + (c ? c.n : 0) + ' kare.';
        },
      ],
      [
        'Çukurdan sonra dar bir yer',
        T => {
          const c = genisCukur(T);
          return !c
            ? 'Odada dikenli bir çukur yok.'
            : c.pay <= 2
              ? true
              : c.pay === 99
                ? 'Çukurdan sonra yolda duvar yok.'
                : 'Çukurla duvar arasında ' + c.pay + ' kare var, en çok 2 olmalı.';
        },
      ],
      [
        'Yolda 3 karelik bir çıkış',
        T => {
          const { r } = bak(T),
            n = Math.max(0, ...r.iz.map(i => (i.length ? tam((i[0][1] - i[i.length - 1][1]) / 32) : 0)));
          return YOLSUZ[r.yol] || (n >= 3 ? true : 'Yoldaki en büyük çıkış ' + n + ' kare.');
        },
      ],
      [
        'İki para da çukurun üstünde',
        T => {
          const { rows } = bak(T),
            c = genisCukur(T),
            p = yerleri(rows, 'C');
          if (p.length !== 2) return 'Odada ' + p.length + ' para var, 2 olmalı.';
          return c && p.every(([x]) => x >= c.a && x <= c.b) ? true : 'Paralardan biri çukurun üstünde durmuyor.';
        },
      ],
      [
        'Biri yolda alınıyor',
        T => {
          const { r } = bak(T);
          return YOLSUZ[r.yol] || (r.hizli.para.length ? true : 'Hızlı yoldan geçen hiç para almıyor.');
        },
      ],
      [
        'Öbürü dash istiyor',
        T => {
          const { r } = bak(T);
          return r.paraYok.length
            ? 'Ulaşılamayan para var.'
            : r.paraDash.length === 1
              ? true
              : r.paraDash.length
                ? 'İki para da dash istiyor.'
                : "Bütün paralar dash'siz alınabiliyor.";
        },
      ],
      kapansiz,
    ],
    oyun: "Celeste'teki çilekleri toplamak şart değildir. Yol herkese açıktır, çilek ise daha iyi oynamak isteyene verilir.",
  });

  const yaysiz = (rows, i) => {
    let n = -1;
    return rows.map(r => r.replace(/Y/g, c => (++n === i || i === undefined ? '.' : c)));
  };
  ZOR('yazisiz', {
    ad: 'Yayı öğret',
    g: `Oyuncu bu sefer **yayı** ilk kez görüyor. Yazı yazmadan öğret, sonra bir kez daha kullandır.

- Çıkışa yaysız gidilemesin, dash da yetmesin. Yayla **dash'siz rahat** gidilsin.
- Odada **iki yay** olsun, ikisi de gereksin. Biri eksilince oda geçilemesin.
- Öldüren bir şey ve sıkışıp kalınan yer olmasın.
- Yolun üstünde en az **4 para** olsun. Paralar yayla gidilecek yeri göstersin, hiçbiri yaysız alınamasın.

"Yolu göster" karakterin geçtiği yeri çizer.`,
    i: [
      'Yay kaç kare fırlatıyor, dash ile kaç kareye çıkılıyordu? Duvarın boyu bu ikisinin arasında olmalı.',
      'İki yüksek duvar koy, her birinin önüne bir yay. Oyuncu ilk duvardan inince ikinciyi görsün.',
      'İlk duvarın üstünden ikincinin üstüne zıplanıyorsa ikinci yay boşa gider. O zıplayışı ne keser? Paraları sarı noktaların en yüksek yerlerinde dene.',
    ],
    b: yaz([
      cer(`
..............
..............
..............
..............
..............
...###........
...###........
P..###......X.
##############`),
    ]),
    z: yaz([
      cer(`
......#.......
.CCC..#..CCC..
......#.......
...##.#...###.
...##.#...###.
...##.....###.
...##.....###.
P.Y##...Y.###X
##############`),
    ]),
    kur: { parca: 'blok zemin duvar platform diken para bas cikis yay sil' },
    eski: () => false,
    t: [
      rahat,
      zararsiz,
      kapansiz,
      [
        'Yaysız geçilmiyor',
        T => {
          const { rows, r } = bak(T);
          return (
            YOLSUZ[r.yol] || (kontrol(yaysiz(rows)).yol === 'yok' ? true : 'Yayları kaldırınca da çıkışa gidiliyor.')
          );
        },
      ],
      [
        'İki yay da gerekiyor',
        T => {
          const { rows } = bak(T),
            n = kac(rows, 'Y');
          if (n !== 2) return 'Odada ' + n + ' yay var, 2 olmalı.';
          for (const i of [0, 1])
            if (kontrol(yaysiz(rows, i)).yol !== 'yok')
              return (
                'Yaylardan birini kaldırınca da oda geçiliyor. ' +
                yerleri(rows, 'Y')[i][0] +
                '. sütundaki yaya gerek yok.'
              );
          return true;
        },
      ],
      [
        'Yolda en az 4 para',
        T => {
          const { r } = bak(T);
          if (YOLSUZ[r.yol]) return YOLSUZ[r.yol];
          const n = Math.max(r.hizli.para.length, r.guvenli ? r.guvenli.para.length : 0);
          return n >= 4 ? true : 'Karakter çıkışa giderken ' + n + ' para alıyor.';
        },
      ],
      [
        'Paralar yaysız alınamıyor',
        T => {
          const { rows, r } = bak(T),
            y = kontrol(yaysiz(rows));
          return r.paraYok.length
            ? 'Yayla bile ulaşılamayan para var.'
            : y.paraYok.length === r.para
              ? true
              : r.para - y.paraYok.length + ' paraya yay olmadan da ulaşılıyor.';
        },
      ],
    ],
    oyun: "Donkey Kong Country'de havada duran muzlar varilin seni nereye fırlatacağını gösterir. Oyuncu yazı okumadan nişan alır.",
  });

  /* hızlı yolda ıskalayan aşağıdaki yavaş yola iniyor mu (level_design.js'teki kuralın aynısı) */
  const yumusak = (rows, r) => {
    if (!r.hizli || !r.guvenli || r.kapan.length) return false;
    const kr = v => Math.floor(v / 32),
      dip = o => Math.max(...o.iz.flat().map(p => kr(p[1])));
    return (
      dip(r.guvenli) >= dip(r.hizli) + 2 &&
      r.hizli.iz.some(
        h =>
          h.length &&
          h.some(([a, b]) => {
            const x = kr(a),
              t = Math.max(kr(h[0][1]), kr(h[h.length - 1][1]));
            let y = kr(b) + 1;
            while (y < rows.length && !dolu(rows[y][x])) y++;
            return y - 1 >= t + 2;
          }),
      )
    );
  };
  ZOR('kestirme', {
    ad: 'Dikensiz kestirme',
    g: `Bu kez odada **diken ve slime yok**. Kestirmeyi kaçıran oyuncu ölmesin, sadece zaman kaybetsin.

- Hızlı yolu ıskalayan, en az **2 kare** aşağıdaki güvenli yola insin ve oradan çıkışa gidebilsin.
- Güvenli yol, hızlı yolun en az **2,5 katı** sürsün.
- En az **3 parayı** sadece hızlı yoldan giden alsın.
- En az **1 parayı** sadece güvenli yoldan giden alsın. Yavaş yol ceza gibi olmasın.
- Kimse sıkışıp kalmasın.

Süreler odanın altında yazar. "Yolu göster" güvenli yolu yeşil, hızlı yolu sarı çizer.`,
    i: [
      'Başlangıç ile çıkış aynı yükseklikte dursun, arada bir boşluk olsun. Düşen nereye iniyor?',
      'Çukurun dibinden çıkışa ikinci bir yol aç. Basamak ya da yay kullanabilirsin, boş alan sadece çukur olmak zorunda değil.',
      'Alttaki yolu uzatmak için oyuncuyu dolaştır. Yeşil noktalar nereden geçiyorsa yavaş yolun parası orada olmalı.',
    ],
    b: yaz([
      cer(`
..............
..............
P...........X.
###......#####
###......#####
###......#####
###......#####
###^^^^^^#####
##############`),
    ]),
    z: yaz([
      cer(`
....CCC.......
P...........X.
###.....###...
###.....###...
###.....###.==
###...........
###.........==
###........C..
##############`),
    ]),
    eski: () => false,
    t: [
      zararsiz,
      kapansiz,
      [
        'İki yol da var',
        T => {
          const { r } = bak(T);
          return (
            YOLSUZ[r.yol] ||
            (r.guvenli ? true : 'Güvenli yol yok. Her yolda ya zor bir zıplayış var ya da dash gerekiyor.')
          );
        },
      ],
      [
        'Iskalayan yavaş yola iniyor',
        T => {
          const { rows, r } = bak(T);
          return yumusak(rows, r)
            ? true
            : YOLSUZ[r.yol] || 'Hızlı yolda ıskalayan, en az 2 kare aşağıdaki güvenli yola inmiyor.';
        },
      ],
      [
        'Güvenli yol en az 2,5 kat uzun',
        T => {
          const { r } = bak(T);
          if (!r.guvenli) return 'Önce güvenli bir yol gerekiyor.';
          const o = r.guvenli.sure / r.hizli.sure;
          return o >= 2.5
            ? true
            : 'Güvenli yol ' + v1(r.guvenli.sure) + ', hızlı yol ' + v1(r.hizli.sure) + ' saniye. ' + v1(o) + ' katı.';
        },
      ],
      [
        'Kestirmenin 3 parası var',
        T => {
          const { r } = bak(T);
          if (!r.guvenli) return 'Önce güvenli bir yol gerekiyor.';
          const n = r.hizli.para.filter(p => !r.guvenli.para.includes(p)).length;
          return n >= 3 ? true : 'Sadece hızlı yoldan gidenin aldığı ' + n + ' para var.';
        },
      ],
      [
        'Yavaş yolun da parası var',
        T => {
          const { r } = bak(T);
          if (!r.guvenli) return 'Önce güvenli bir yol gerekiyor.';
          return r.guvenli.para.some(p => !r.hizli.para.includes(p))
            ? true
            : 'Sadece güvenli yoldan gidenin aldığı para yok.';
        },
      ],
    ],
    oyun: "Mario Kart'ta kestirmeyi kaçıran çoğu zaman yarıştan atılmaz, birkaç saniye kaybeder. Bu yüzden oyuncu denemekten korkmaz.",
  });

  const gergin = r => (r.tempo ? O().dalga(r.tempo) : []);
  ZOR('nefes', {
    ad: 'Üç dalga',
    g: `Odada bu kez **üç gergin yer** olsun. Her biri bir öncekinden **uzun** olsun. Uzunluk, şeritteki kırmızı parçanın kaç kare sürdüğüdür.

- Oda en az 2 kare sakin başlasın ve **dash'siz** geçilsin.
- İlk iki gergin yerin arasında en az **2 kare**, sonuncudan önce en az **4 kare** dinlenme olsun.
- Son dinlenmede yolun üstünde bir **checkpoint** olsun. Oradan başlayan oyuncu sadece son gergin yeri geçsin.

Bir kare genişliğindeki sakin ya da gergin parça sayılmaz. Şeritte ne görüyorsan test de onu okur.`,
    i: [
      'Bir diken kaç kareyi gergin yapıyor? İki ve üç diken yan yana kaç kare yapar? Dinlenmelerle birlikte topla.',
      'Toplam, odanın genişliğine sığmıyor. Yol uzasın: karakter odanın sonuna varınca geri dönebilir.',
      'Alt katta sağa, üst katta sola gidilsin. Son dalga üstte kalsın. Üst katta zıplamak için başının üstünde yeterli yer var mı?',
    ],
    b: sonKod('nefes'),
    z: yaz([
      cer(`
..............
..............
..............
X..^^^..K.....
##########....
..............
...........===
P..^....^^....
##############`),
    ]),
    t: [
      [
        'Üç gergin yer var',
        T => {
          const { r } = bak(T);
          if (!r.tempo) return YOLSUZ[r.yol];
          const n = gergin(r).filter(x => x[0]).length;
          return n === 3 ? true : 'Yolda ' + n + ' gergin yer var, 3 olmalı.';
        },
      ],
      [
        'Her dalga bir öncekinden uzun',
        T => {
          const { r } = bak(T);
          if (!r.tempo) return YOLSUZ[r.yol];
          const g = gergin(r)
            .filter(x => x[0])
            .map(x => x[1]);
          return g.length === 3 && g[0] < g[1] && g[1] < g[2]
            ? true
            : 'Gergin yerler sırayla ' + (g.join(', ') || 0) + ' kare sürüyor.';
        },
      ],
      [
        'Dinlenmeler yeterli',
        T => {
          const { r } = bak(T);
          if (!r.tempo) return YOLSUZ[r.yol];
          const d = gergin(r),
            i = d.map((x, k) => (x[0] ? k : -1)).filter(k => k >= 0);
          if (i.length !== 3) return 'Önce üç gergin yer gerekiyor.';
          const a = d[i[1] - 1][1],
            b = d[i[2] - 1][1];
          return a >= 2 && b >= 4 ? true : 'İlk dinlenme ' + a + ', ikincisi ' + b + ' kare. En az 2 ve 4 olmalı.';
        },
      ],
      [
        'Checkpoint son dalgadan önce',
        T => {
          const { rows, r } = bak(T),
            k = yerleri(rows, 'K');
          if (!r.tempo) return YOLSUZ[r.yol];
          if (k.length !== 1) return 'Odada ' + k.length + ' checkpoint var, 1 olmalı.';
          const [x, y] = k[0],
            g = gergin(r)
              .filter(q => q[0])
              .map(q => q[1]);
          if (!r.iz.flat().some(([a, b]) => Math.hypot(a - x * 32 - 16, b - y * 32 - 16) < 26))
            return "Karakter yolda checkpoint'e dokunmuyor.";
          const s = kontrol(rows.map(q => q.replace('P', '.').replace('K', 'P'))),
            d = gergin(s),
            n = d.filter(q => q[0]);
          if (YOLSUZ[s.yol]) return "Checkpoint'ten çıkışa gidilemiyor.";
          if (!d.length || d[0][0]) return 'Checkpoint tehlikenin dibinde duruyor.';
          return n.length === 1 && n[0][1] === g[g.length - 1]
            ? true
            : n.length
              ? "Checkpoint'ten sonra " + n.length + ' gergin yer kalıyor. Sadece sonuncusu kalmalı.'
              : "Checkpoint'ten sonra hiç tehlike kalmıyor.";
        },
      ],
    ],
    oyun: 'Birçok oyunda boss odasından hemen önce bir kayıt noktası bulunur. Kaybeden oyuncu bütün bölümü değil, son kavgayı tekrar oynar.',
  });

  const IZ0 = cer(`
..............
..............
.X............
#####.........
#####.====....
#####.........
#####.........
#####.^P....Y.
##############`),
    IZ1 = cer(`
..............
..............
.X............
#####.........
#####.====....
#####.===.....
#####.........
#####.^P....Y.
##############`);
  const izKod = (rows, x, saw, why, guess) =>
    yaz([rows]) +
    `
const STUCK_X = ${x}
const SAW = "${saw}"
const WHY = "${why}"
const GUESS = ${guess}
`;
  const sabit = (T, ad) => {
    const v = root.SABIT.oku(T.src, ad);
    return v === undefined ? hata('const ' + ad + ' satırı bozulmuş. "Baştan" ile ilk haline dönebilirsin.') : v;
  };
  ZOR('izle', {
    ad: 'Kimse ölmesin',
    g: `Yeni bir oda, aynı beş oyuncu. Bu sefer kimse çıkamıyor, iki oyuncu da dikende ölüyor.

Önce kayıtları izle, sonra cevapla:

- [[STUCK_X]]: en uzun kaldıkları yeri işaretle.
- [[SAW]]: ne gördüğünü seç.
- [[WHY]]: sebebini seç.

Sonra odada **tek bir parçayı** değiştir: taşı, ekle ya da sil. Kaçının geçeceğini [[GUESS]] ile tahmin et.

- **Beş oyuncunun beşi de** geçsin.
- **Hiç kimse ölmesin.**
- Başlangıç ve çıkış yerinde kalsın.`,
    i: [
      'Çıkış bu sefer solda. Oyuncular nereye koşuyor, yay ne tarafta kalıyor?',
      'Yayı duvarın dibine taşırsan ne olur? Kayıtları izle, geçiyorlar ama oraya giderken ne yapıyorlar?',
      'Dikenin yanından geçmeden yukarı çıkılabilir mi? Ortadaki platforma ulaşmak için ne eksik, ona bak.',
    ],
    b: izKod(IZ0, 0, '', '', -1),
    z: izKod(IZ1, 6, 'jumped_at_wall', 'not_seen', 5),
    kur: { izle: { ilk: IZ0 } },
    eski: () => false,
    t: [
      [
        'Takıldıkları yer işaretli',
        T => {
          const x = sabit(T, 'STUCK_X');
          return x >= 5 && x <= 7
            ? true
            : x
              ? 'Oyuncular en uzun orada kalmıyor. 1. ve 5. oyuncuya bir daha bak.'
              : 'Henüz bir yer işaretlemedin.';
        },
      ],
      [
        'Gördüğünü seçtin',
        T =>
          ({
            jumped_at_wall: true,
            '': 'Henüz bir cevap seçmedin.',
            too_hard: 'Zor olduğu bir yorum. Ekranda ne yaptıklarını seç.',
            hated_spring: 'Ne hissettikleri ekranda görünmüyor. Ne yaptıklarını seç.',
          })[sabit(T, 'SAW')] || 'Cevabı ekrandaki düğmelerden seç.',
      ],
      [
        'Sebep gördüklerine uyuyor',
        T =>
          ({
            not_seen: true,
            '': 'Henüz bir sebep seçmedin.',
            not_understood: 'Hiçbiri yayın yanına gitmedi. Görmediği şeyi anlayıp anlamadığını bilemezsin.',
            not_able:
              'Karakterleri çıkışa gidebiliyor, kontrol odanın rahat geçildiğini söylüyor. Hareketi denemediler bile.',
          })[sabit(T, 'WHY')] || 'Cevabı ekrandaki düğmelerden seç.',
      ],
      [
        'Tek bir parça değişti',
        T => {
          const d = O().degisen(IZ0, odalari(T)[0]);
          return !d.sabit
            ? 'Başlangıç ya da çıkış yer değiştirmiş.'
            : !d.kac
              ? 'Oda hâlâ ilk halinde.'
              : d.tek
                ? true
                : 'Birden çok şey değişti. "Geri al" ile dön.';
        },
      ],
      [
        'Önce tahmin ettin',
        T => {
          const g = sabit(T, 'GUESS');
          return g >= 0 && g <= 5 ? true : 'Oyuncuları izlemeden önce kaçının geçeceğini tahmin et.';
        },
      ],
      [
        'Beşi de geçiyor',
        T => {
          const n = O().izle(odalari(T)[0]).gecen;
          return n === 5
            ? true
            : (n ? 'Beş oyuncudan ' + n + ' tanesi geçti.' : 'Kimse geçemedi.') + ' Geçemeyen nerede kalıyor?';
        },
      ],
      [
        'Hiç kimse ölmüyor',
        T => {
          const o = O().izle(odalari(T)[0]).oyuncu,
            l = o.map((x, i) => (x.olum ? i + 1 : 0)).filter(Boolean);
          return !l.length ? true : l.join('. ve ') + '. oyuncu dikende öldü.';
        },
      ],
    ],
    oyun: 'Bir yeri düzeltirken başka yerde yeni bir sorun çıkması sık görülür. Ekipler bu yüzden her değişiklikten sonra oyunu yeniden oynatır.',
  });

  ZOR('egri', {
    ad: 'Finale saklamak',
    g: `Haksız oda çıktı, dokuz oda kaldı. Şimdi oyunun en zor anını **sona** sakla ama kimseyi kaybetme.

- **24 oyuncunun hepsi** bitirsin.
- **Son oda** en zoru olsun, başka hiçbir odada daha çok ölünmesin.
- **İlk oda** kolay olsun, orada ortalama ölüm 0,6'yı geçmesin.
- Yolda en az **iki** zor oda olsun, turuncu çubuklar onlar. İki zor oda hiçbir yerde **arka arkaya gelmesin**, en sonda bile.

Dersin öbür hedefleri de tutsun. I odası dışarıda kalsın.`,
    i: [
      'Oyuncular öldükçe ustalaşıyor. Zor bir odayı sona atınca çubuğu kısalıyor. Hangi oda sonda bile uzun kalıyor?',
      'Son odanın rakipleri D, F ve H. Birini finale koy, öbür ikisini daha kısa çubukla geçirecek yerler ara.',
      'Zor bir oda ortalara gelince turuncu olmaktan çıkabilir. Ondan önce oyuncular neyle ısınmalı?',
    ],
    z: degistir(sonKod('egri'), [
      /const ORDER = .*/.exec(sonKod('egri'))[0],
      'const ORDER = ["A", "C", "B", "E", "G", "J", "F", "D", "H"]',
    ]),
    t: (() => {
      const SR = bir(s => {
          const l = root.SABIT.oku(s, 'ORDER');
          if (!Array.isArray(l) || !l.length || l.some(x => !root.EGRI.ODALAR[x]))
            hata('ORDER içinde A ile J arası harfler olmalı.');
          return root.EGRI.sirala(l);
        }),
        { ort, ZOR: SINIR } = root.EGRIDERS;
      return [
        [
          '24 oyuncunun hepsi bitiriyor',
          T => {
            const r = SR(T);
            if (r.biten === 24) return true;
            const k = r.odalar.reduce((a, b) => (b.birakan > a.birakan ? b : a));
            return r.biten + ' oyuncu bitirdi. En çok ' + k.ad + ' odasında bıraktılar.';
          },
        ],
        [
          'Son oda en zoru',
          T => {
            const l = SR(T).odalar,
              s = l[l.length - 1],
              z = l.find(o => ort(o) > ort(s) + 1e-9);
            return z
              ? 'Son oda ' +
                  s.ad +
                  ', ortalama ' +
                  v1(ort(s)) +
                  ' ölüm. ' +
                  z.ad +
                  ' odasında ise ' +
                  ort(z).toFixed(2).replace('.', ',') +
                  ' ölüm var.'
              : true;
          },
        ],
        [
          'İlk oda kolay',
          T => {
            const o = SR(T).odalar[0];
            return ort(o) <= 0.6 ? true : 'İlk oda ' + o.ad + ', orada ortalama ' + v1(ort(o)) + ' ölüm var.';
          },
        ],
        [
          'En az iki zor oda var',
          T => {
            const n = SR(T).odalar.filter(o => ort(o) >= SINIR).length;
            return n >= 2 ? true : 'Yolda ' + (n || 'hiç') + ' zor oda ' + (n ? 'var' : 'yok') + ', en az 2 olmalı.';
          },
        ],
        [
          'Zor odalar sonda da ayrı',
          T => {
            const l = SR(T).odalar,
              i = l.findIndex((o, k) => k && ort(o) >= SINIR && ort(l[k - 1]) >= SINIR);
            return i < 0 ? true : l[i - 1].ad + ' ile ' + l[i].ad + ' arka arkaya, ikisi de zor.';
          },
        ],
      ];
    })(),
    oyun: 'Mega Man oyunlarında bölümlerin sırasını oyuncu seçer. Aynı bölüm, önce hangilerini bitirdiğine göre kolay ya da zor gelir.',
  });

  const B14 = '.'.repeat(14),
    DO = (a, b, c) =>
      cer([B14, B14, B14, a || B14, b || B14, c || B14, '.P......E...X.', '#'.repeat(14), '#'.repeat(14)].join('\n'));
  const dusmanSrc = () => root.LESSONS.find(l => l.id === 'aynidusman').kur.src(),
    ADLAR = ['Isınma', 'Orta', 'Zor'];
  const oynanan = new Map(),
    oynat = rows => {
      const k = rows.join('');
      if (!oynanan.has(k)) {
        if (oynanan.size > 30) oynanan.clear();
        oynanan.set(k, O().oynat(rows, dusmanSrc()));
      }
      return oynanan.get(k);
    };
  const botlar = (T, i) => oynat(odalari(T, 3)[i]);
  const aralik = (i, a, b) => [
    ADLAR[i] + ': ' + (b > 23 ? 'en az ' + a : a + ' ile ' + b) + ' bot geçiyor',
    T => {
      const r = botlar(T, i);
      return r.gecen >= a && r.gecen <= b
        ? true
        : ADLAR[i] +
            ' odasında ' +
            r.gecen +
            ' bot geçti' +
            (r.takilan ? ', ' + r.takilan + ' bot yolda takıldı' : '') +
            '. ' +
            (r.gecen > b ? 'Fazla kolay.' : 'Fazla zor.');
    },
  ];
  const tekFark = (a, b) => [
    ADLAR[b] + ', ' + ADLAR[a] + ' odasından tek parça farklı',
    T => {
      const l = odalari(T, 3),
        d = O().degisen(l[a], l[b]);
      return d.tek
        ? true
        : d.kac
          ? ADLAR[a] + ' ile ' + ADLAR[b] + ' arasında birden çok parça değişmiş.'
          : ADLAR[a] + ' ile ' + ADLAR[b] + ' aynı oda.';
    },
  ];
  ZOR('aynidusman', {
    ad: 'Bir düşman, üç oda',
    g: `Tek bir slime ile üç odalık bir bölüm kur. Slime'ın kodu yine hiç değişmiyor. Zorluğu odanın şekli artırsın.

- **Isınma:** en az **23** bot geçsin.
- **Orta:** **13 ile 16** arası bot geçsin.
- **Zor:** **4 ile 7** arası bot geçsin.
- Orta oda, Isınma odasından **tek parça** farklı olsun. Zor oda da Orta odadan **tek parça** farklı olsun. Parça eklenir, silinir ya da taşınır. Bir parça en çok üç kare sürer.
- Slime, başlangıç ve çıkış üç odada da **aynı yerde** dursun. Başka tehlike olmasın.
- Hiçbir odada 4'ten fazla bot yolda takılmasın. Slime'a bakmadan koşan hep vurulsun.

Üstteki düğmelerle odalar arasında geçersin.`,
    i: [
      "Dersin iki adımını hatırla. Slime'ı ne kolaylaştırıyordu, ne zorlaştırıyordu?",
      'Önce Isınma odasını kur, sonra aynısını Orta odada da kurup üstüne tek parça ekle. Zor oda için de böyle devam et.',
      "Tavan slime'ın tam üstünde olmak zorunda değil. Botlar nereden zıplıyor, nereye iniyor? Parçayı bir kare yana kaydırınca sayı nasıl değişiyor?",
    ],
    b: yaz([DO(), DO(), DO()]),
    z: yaz([
      DO('', '', '........===...'),
      DO('.....###......', '', '........===...'),
      DO('.....###......', '.......#......', '........===...'),
    ]),
    kur: { adlar: ADLAR },
    eski: () => false,
    t: [
      aralik(0, 23, 24),
      aralik(1, 13, 16),
      aralik(2, 4, 7),
      tekFark(0, 1),
      tekFark(1, 2),
      [
        'Slime, başlangıç ve çıkış aynı yerde',
        T => {
          const l = odalari(T, 3);
          for (const [c, ad] of [
            ['E', 'Slime'],
            ['P', 'Başlangıç'],
            ['X', 'Çıkış'],
          ]) {
            const y = l.map(r => yerleri(r, c).join());
            if (y[0] !== y[1] || y[0] !== y[2]) return ad + ' odalar arasında yer değiştirmiş.';
          }
          return true;
        },
      ],
      [
        'Tek slime, başka tehlike yok',
        T => {
          const l = odalari(T, 3),
            i = l.findIndex(r => kac(r, 'E') !== 1 || kac(r, '^'));
          return i < 0
            ? true
            : kac(l[i], '^')
              ? ADLAR[i] + ' odasında diken var.'
              : ADLAR[i] + ' odasında ' + kac(l[i], 'E') + ' slime var.';
        },
      ],
      [
        'Botlar yolda takılmıyor',
        T => {
          for (const i of [0, 1, 2]) {
            const r = botlar(T, i);
            if (r.takilan > 4) return ADLAR[i] + ' odasında ' + r.takilan + ' bot yolda takıldı.';
          }
          return true;
        },
      ],
      [
        "Slime'a aldırmadan koşan vuruluyor",
        T => {
          for (const i of [0, 1, 2]) if (!botlar(T, i).kor) return ADLAR[i] + ' odasında slime yolun üstünde değil.';
          return true;
        },
      ],
    ],
    oyun: "Super Mario Bros.'un ilk düşmanı Goomba sonraki bölümlerde de çıkar. Onu zorlaştıran çoğu zaman durduğu yerdir.",
  });

  /* ================= KÜÇÜK KOLONİ ================= */
  ZOR('kolonidoy', {
    ad: 'Çürüyen yemek',
    g: `Ambar dolunca oyuncu yemeği düşünmeyi bırakıyor. Boş yer olsa da köye her gün en çok bir kişi geliyor. İki kuralı değiştir.

**Ambar:** Herkes yedikten sonra ambarda kişi başı en çok **3 yemek** kalsın, fazlası çürüsün.

**Gelenler:** Kimse aç değilse aynı gün birden çok kişi gelebilsin.

- Günde en çok **3 kişi** gelsin.
- Evlerdeki yerden fazlası gelmesin.
- Yeni gelen de sayılınca ambarda herkese yarın yetecek yemek olsun. Yani [[food]], yeni nüfustan az olmasın. Yetmiyorsa o kişi gelmesin.
- Gelenler o gün yemek yemesin.

Aç kalan varsa yine 1 kişi gitsin. Bitince tablodaki üç köyün nasıl değiştiğine bak.`,
    i: [
      'Çürüme yemekten sonra olacak, aç kalanlar da hâlâ doğru sayılacak. [[eat]] içinde en son ne olmalı?',
      'Aynı anda üç sınır var: 3 kişi, evler ve yemek. Kişileri tek tek içeri al, her birinden önce sınırlara bak.',
      'Köyde 5 kişi, ambarda 7 yemek var. 6. kişi gelebilir mi, 8. kişi gelebilir mi?',
    ],
    z: degistir(
      sonKod('kolonidoy'),
      ['\t\tfood = 0\n', '\t\tfood = 0\n\tfood = min(food, people * STORE)\n'],
      ['var people', 'const STORE = 3\nconst MAX_GUESTS = 3\n\nvar people'],
      [
        '	elif people < homes * 2:\n		people += 1',
        '	else:\n		for i in MAX_GUESTS:\n			if people < homes * 2 and food > people:\n				people += 1',
      ],
    ),
    t: (() => {
      const gel = (T, p, e, f, bek, ek) => {
        const [, a, c] = kur(T, { people: p, homes: e, food: f, hungry: 0 });
        c('settle');
        return a('people') !== bek
          ? p +
              ' kişi, ' +
              e +
              ' ev ve ' +
              f +
              ' yemek vardı. Nüfus ' +
              bek +
              ' olmalıydı, ' +
              a('people') +
              ' oldu. ' +
              ek
          : a('food') !== f
            ? 'Gelenler yüzünden yemek ' + f + ' yerine ' + a('food') + ' oldu.'
            : true;
      };
      const ye = (T, p, f, bek) => {
        const [, a, c] = kur(T, { people: p, food: f });
        c('eat');
        return a('food') !== bek
          ? p + ' kişi ve ' + f + ' yemek vardı. Yemekten sonra ' + bek + ' kalmalıydı, ' + a('food') + ' kaldı.'
          : a('hungry') !== 0
            ? 'Herkes doydu ama hungry ' + a('hungry') + ' oldu.'
            : true;
      };
      return [
        [
          'Fazla yemek çürüyor',
          T => {
            for (const x of [
              [4, 40, 12],
              [6, 25, 18],
              [2, 100, 6],
            ]) {
              const r = ye(T, ...x);
              if (r !== true) return r;
            }
            return true;
          },
        ],
        [
          'Sınırın altındaki yemeğe dokunulmuyor',
          T => {
            for (const x of [
              [4, 16, 12],
              [4, 15, 11],
              [5, 6, 1],
            ]) {
              const r = ye(T, ...x);
              if (r !== true) return r;
            }
            return true;
          },
        ],
        ['Günde en çok 3 kişi geliyor', T => gel(T, 4, 10, 50, 7, 'Yer de yemek de bol, 3 kişi gelmeli.')],
        [
          'Ev bitince gelen duruyor',
          T => {
            for (const x of [
              [4, 3, 50, 6],
              [5, 3, 50, 6],
              [6, 3, 50, 6],
            ]) {
              const r = gel(T, ...x, 'Evlerdeki yer kadar kişi gelmeli.');
              if (r !== true) return r;
            }
            return true;
          },
        ],
        [
          'Yarına yemek yetmiyorsa gelmiyor',
          T => {
            for (const x of [
              [5, 10, 7, 7],
              [5, 10, 6, 6],
              [5, 10, 5, 5],
              [5, 10, 2, 5],
            ]) {
              const r = gel(T, ...x, 'Yeni gelenle birlikte herkese yarın 1 yemek düşmeli.');
              if (r !== true) return r;
            }
            return true;
          },
        ],
        [
          'Aç kalınan gün kimse gelmiyor',
          T => {
            const [, a, c] = kur(T, { people: 5, homes: 10, food: 50, hungry: 2 });
            c('settle');
            return a('people') === 4 ? true : 'Köyde 5 kişi vardı, ikisi açtı. 4 kalmalıydı, ' + a('people') + ' oldu.';
          },
        ],
        [
          'Bir günün tamamı doğru',
          T => {
            const [, a, c] = kur(T, { people: 4, homes: 6, food: 30, farmers: 4 });
            c('next_day', 3);
            return a('food') === 12 && a('people') === 7
              ? true
              : '4 çiftçi 12 yemek topladı, ambarda 30 vardı. Akşam 12 yemek ve 7 kişi olmalıydı, ' +
                  a('food') +
                  ' yemek ve ' +
                  a('people') +
                  ' kişi oldu.';
          },
        ],
      ];
    })(),
    oyun: "Don't Starve'da yemekler bekledikçe bozulur. Oyuncu bir kez çok toplayıp rahat edemez, her gün yeniden düşünür.",
  });

  ZOR('kolonidongu', {
    ad: 'Yardım kervanı',
    g: `Kıtlık uzun sürünce oyuncu ne yapsa boş geliyor. Köye **yardım kervanı** gelsin ama oyuncu ona güvenip tembellik edemesin.

- Köyde **3 gün üst üste** aç kalan olursa, 3. günün sonunda ambara **kişi başı 2 yemek** gelsin.
- Arada bir gün herkes doyarsa sayım baştan başlasın.
- Kervan bir kez gelince bir daha gelmesin. Köy **üst üste 5 gün** herkesi doyurursa kervan yeniden hazır olsun.
- Beş gün dolmadan biri aç kalırsa o sayım da baştan başlasın.
- Oyunun başında kervan hazır.

Kervanın yemeği ertesi gün yensin. O gün aç kalanlar [[hungry]] içinde aç görünmeye devam etsin. [[power]] aynı kalsın.

Bitince tabloda sadece iki kişinin çalıştığı köye bak.`,
    i: [
      'Oyunun üç şeyi hatırlaması lazım. İkisi sayı, biri evet ya da hayır.',
      'Gün bitince iki durum var: aç kalan var ya da yok. Her durumda bir sayaç büyür, öbürü sıfırlanır.',
      'Kervan geldiği gün hangi değişken kapanıyor, onu kim yeniden açıyor? Sayıma [[eat]] bittikten sonra bak.',
    ],
    z:
      degistir(
        sonKod('kolonidongu'),
        ['var hungry = 0', 'var hungry = 0\nvar hungry_days = 0\nvar fed_days = 0\nvar caravan_ready = true'],
        ['	eat()\n', '	eat()\n	check_caravan()\n'],
      ).trimEnd() +
      `

func check_caravan():
	if hungry > 0:
		hungry_days += 1
		fed_days = 0
	else:
		hungry_days = 0
		fed_days += 1
	if fed_days >= 5:
		caravan_ready = true
	if hungry_days >= 3 and caravan_ready:
		food += people * 2
		caravan_ready = false
`,
    eski: l => l !== 'Herkes açken güç kalmıyor',
    t: (() => {
      /* a: aç gün, t: tok gün. Gün başında ambar ayarlanır, gün sonunda ambarda kalan kervandır. */
      const gunler = (T, plan, p = 6) => {
        const [, a, c, koy] = kur(T, { people: p, homes: p / 2, food: 0, hungry: 0, farmers: 0 }),
          r = [];
        for (const g of plan) {
          koy('food', g === 't' ? p : 0);
          koy('farmers', 0);
          c('next_day', 0);
          if (a('people') !== p)
            return 'Nüfus ' + p + ' kişiydi, ' + a('people') + ' oldu. Bu görevde kimse gidip gelmiyor.';
          if (g === 'a' && a('hungry') !== p)
            return 'Ambar boştu, ' + p + ' kişi aç kaldı ama hungry ' + a('hungry') + ' oldu.';
          r.push(a('food'));
        }
        return r;
      };
      const ad = plan => [...plan].map(g => (g === 't' ? 'tok' : 'aç')).join(', ');
      const bekle = (T, plan, l, p = 6) => {
        const r = gunler(T, plan, p);
        if (typeof r === 'string') return r;
        for (let i = 0; i < r.length; i++) {
          const b = l.includes(i + 1) ? p * 2 : 0;
          if (r[i] !== b)
            return (
              'Günler: ' +
              ad(plan.slice(0, i + 1)) +
              '. ' +
              (i + 1) +
              '. günün sonunda ' +
              (b
                ? 'kervan ' + b + ' yemek getirmeliydi, ambarda ' + r[i] + ' var.'
                : 'kervan gelmemeliydi, ambarda ' + r[i] + ' yemek var.')
            );
        }
        return true;
      };
      return [
        [
          '3. aç günün sonunda kervan geliyor',
          T => {
            for (const p of [6, 4]) {
              const r = bekle(T, 'aaa', [3], p);
              if (r !== true) return r;
            }
            return true;
          },
        ],
        ['Tok gün sayımı baştan başlatıyor', T => bekle(T, 'aataata', [])],
        [
          'Tek kişi aç kalsa da gün sayılıyor',
          T => {
            const [, a, c, koy] = kur(T, { people: 6, homes: 3, farmers: 0 });
            for (let i = 0; i < 3; i++) {
              koy('food', 5);
              c('next_day', 0);
            }
            return a('food') === 12
              ? true
              : 'Üç gün üst üste birer kişi aç kaldı. Kervan 12 yemek getirmeliydi, ambarda ' + a('food') + ' var.';
          },
        ],
        ['Kervan arka arkaya gelmiyor', T => bekle(T, 'aaaaaaaa', [3])],
        ['4 tok gün kervanı hazırlamıyor', T => bekle(T, 'aaattttaaa', [3])],
        ['5 tok gün sonra kervan yeniden hazır', T => bekle(T, 'aaatttttaaa', [3, 11])],
        ['Tok günler üst üste olmalı', T => bekle(T, 'aaatttatttaaa', [3])],
        ['Hazır kervan tok günle kaybolmuyor', T => bekle(T, 'aaattttttttaaa', [3, 14])],
        [
          'Kervanın yemeği ertesi gün yeniyor',
          T => {
            const [, a, c, koy] = kur(T, { people: 6, homes: 3, food: 0, farmers: 0 });
            for (let i = 0; i < 4; i++) {
              koy('farmers', 0);
              c('next_day', 0);
            }
            return a('hungry') === 0 && a('food') === 6
              ? true
              : 'Kervandan sonraki gün herkes doymalı ve 6 yemek kalmalıydı. ' +
                  a('hungry') +
                  ' kişi aç, ambarda ' +
                  a('food') +
                  ' yemek var.';
          },
        ],
      ];
    })(),
    oyun: "Mario Kart'ta arkada kalan oyuncuya daha güçlü eşyalar çıkar. Yardım fazla olursa bile bile geride kalan kazanır, o yüzden sınırı vardır.",
  });

  ZOR('kolonikartopu', {
    ad: 'Geç yetişen komşu',
    g: `Fren baştan sert olunca iyi başlayan oyuncu hiç sevinemiyor. Önde olmanın tadı **önce çıksın**, fark **sonra kapansın**.

Sadece [[home_cost]] fonksiyonunu değiştir:

- **10. günde** öndeki köy, arkadakinin en az **1,4 katı** olsun.
- **30. günde** en çok **1,1 katı** olsun ama arkadakinden küçük olmasın.
- 30. günde arkadaki köy en az **30**, öndeki en çok **40** kişi olsun.
- Köy büyüdükçe fiyat hiç **düşmesin**. Yeni ev bir öncekinin yine en çok 2,5 katı olsun.

Tabloda 0, 10, 20 ve 30. günün nüfusu yazıyor.`,
    i: [
      'Derste yazdığın fiyat 10. günde ne kadar fark bırakıyor, 30. günde ne kadar? Hangisi hedefe uzak?',
      'Küçük köyde fiyat neredeyse hiç artmasın, büyük köyde hızla artsın. Düz bir çarpma bunu yapmaz.',
      'Fiyatın küçük köydeki değeri 10. günü, büyüme hızı 30. günü belirler. Birini sabit tutup öbürünü değiştir. [[homes]] kendisiyle çarpılınca nasıl büyür?',
    ],
    z: degistir(sonKod('kolonikartopu'), ['	return people * 2', '	return max(6, homes * homes / 4.0)']),
    t: (() => {
      const I = bir(s => root.KOLONI.iki(s)),
        kat = x => x.toFixed(2).replace('.', ',');
      return [
        [
          '10. günde öndeki 1,4 kat önde',
          T => {
            const [a, b] = I(T),
              x = b.iz[10] / a.iz[10];
            return x >= 1.4 - 1e-9
              ? true
              : '10. günde arkadaki ' +
                  a.iz[10] +
                  ', öndeki ' +
                  b.iz[10] +
                  ' kişi. ' +
                  kat(x) +
                  ' katı. İyi başlayan bunu fark etmiyor.';
          },
        ],
        [
          '30. günde fark kapanıyor',
          T => {
            const [a, b] = I(T),
              x = b.kisi / a.kisi;
            return x > 1.1 + 1e-9
              ? '30. günde arkadaki ' + a.kisi + ', öndeki ' + b.kisi + ' kişi. ' + kat(x) + ' katı.'
              : x < 1
                ? 'Öndeki köy 30. günde geride kaldı.'
                : true;
          },
        ],
        [
          'Arkadaki köy en az 30 kişi',
          T => {
            const [a] = I(T);
            return a.kisi >= 30 ? true : 'Arkadaki köy 30. günde ' + a.kisi + ' kişi.';
          },
        ],
        [
          'Öndeki köy en çok 40 kişi',
          T => {
            const [, b] = I(T);
            return b.kisi <= 40 ? true : 'Öndeki köy 30. günde ' + b.kisi + ' kişi.';
          },
        ],
        [
          'Fiyat hiç düşmüyor',
          T => {
            let on = 0;
            for (let h = 2; h <= 25; h++) {
              const [, , c] = kur(T, { homes: h, people: h * 2 }),
                f = c('home_cost');
              if (f < on - 1e-9)
                return h + ' evi olan köy ' + v1(f) + ', ' + (h - 1) + ' evi olan ' + v1(on) + ' odun ödüyor.';
              on = f;
            }
            return true;
          },
        ],
      ];
    })(),
    oyun: "Civilization V'te her yeni şehir sıradaki teknolojiyi biraz daha pahalı yapar. Çok şehir kurmak yine işe yarar ama öndeki sonsuza kadar kaçamaz.",
  });

  ZOR('koloniotuz', {
    ad: 'Herkese bir şans',
    g: `Şu an ezberci ile günü kurtaran neredeyse her seferinde batıyor. Yeni başlayanlar böyle oynar, hepsi batarsa oyunu bırakırlar. Arada bir onlar da kazansın.

Sayıları ve kuralları yeniden ayarla. 60 köyden ayakta kalanlar:

- **Ezberci:** **%10 ile %35** arası.
- **Günü kurtaran:** **%20 ile %40** arası.
- **Havaya bakan:** en az **%90**.
- **Tedbirli:** en az havaya bakan kadar.
- Havaya bakanın köyü, tedbirlininkinden en az **%40 büyük** olsun.

Fırtına yine olsun, [[STORM_CHANCE]] en az 0.1 kalsın.`,
    i: [
      'Tablodaki dört satırdan hangileri hedefin dışında? Fırtına ihtimali ile açlığın bedeli bunların hangisini daha çok etkiliyor?',
      'Ezberci hazırlık yapmaz, onu baştaki yemek taşır. Günü kurtaran ise fırtınada aç kalır. İkisini ayrı ayrı ayarlayabilirsin.',
      'Tedbirli ne zaman ev kuruyor? Evin fiyatı değişince onun köyü mü, havaya bakanın köyü mü daha çok küçülüyor?',
    ],
    z: degistir(
      sonKod('koloniotuz'),
      ['STORM_CHANCE = 0.25', 'STORM_CHANCE = 0.2'],
      ['var food = 8', 'var food = 20'],
      ['	return 6', '	return 8'],
    ),
    vis: {
      ayar: [
        { ad: 'HARVEST', etiket: 'Bir çiftçinin hasadı', min: 1, max: 5, adim: 1 },
        { ad: 'STORM_HARVEST', etiket: 'Fırtına günü hasat', min: 0, max: 3, adim: 1 },
        { ad: 'STORM_CHANCE', etiket: 'Fırtına ihtimali', min: 0.1, max: 0.6, adim: 0.05 },
      ],
    },
    t: (() => {
      const D4 = bir(s => root.KOLONI.dort(s)),
        ara = (k, ad, a, b) => [
          ad + ' %' + a + ' ile %' + b + ' arası',
          T => {
            const r = D4(T)[k].sag;
            return r >= a / 100 - 1e-9 && r <= b / 100 + 1e-9
              ? true
              : ad +
                  ' köylerin ' +
                  yz(r) +
                  ' kadarını ayakta tuttu. ' +
                  (r < a / 100 ? 'Hiç şansı kalmamış.' : 'Hazırlık yapmadan fazla rahat.');
          },
        ];
      return [
        ara('yari', 'Ezberci', 10, 35),
        ara('atilgan', 'Günü kurtaran', 20, 40),
        [
          'Havaya bakan en az %90',
          T => {
            const r = D4(T).bakan.sag;
            return r >= 0.9 - 1e-9 ? true : 'Havaya bakan köylerin ' + yz(r) + ' kadarını ayakta tuttu.';
          },
        ],
        [
          'Tedbirli en az onun kadar güvende',
          T => {
            const { bakan: b, tedbirli: t } = D4(T);
            return t.sag >= b.sag ? true : 'Tedbirli ' + yz(t.sag) + ', havaya bakan ' + yz(b.sag) + ' ayakta kaldı.';
          },
        ],
        [
          'Havaya bakanın köyü %40 büyük',
          T => {
            const { bakan: b, tedbirli: t } = D4(T);
            return b.kisi >= t.kisi * 1.4
              ? true
              : 'Havaya bakanın köyü ' +
                  v1(b.kisi) +
                  ', tedbirlininki ' +
                  v1(t.kisi) +
                  ' kişi. En az ' +
                  v1(t.kisi * 1.4) +
                  ' olmalı.';
          },
        ],
        [
          'Fırtına hâlâ var',
          T => {
            const p = oyun(T.src).sabit('STORM_CHANCE');
            return p >= 0.1 ? true : 'STORM_CHANCE ' + p + '. En az 0.1 olsun.';
          },
        ],
      ];
    })(),
    oyun: "FTL'de iyi oyuncular çoğu seferini bitirir, yeni başlayan da ara sıra başarır. O ara sıra gelen zafer yeniden denemeye yeter.",
  });
})(typeof window !== 'undefined' ? window : globalThis);
