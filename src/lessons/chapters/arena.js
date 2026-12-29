/* arena.js — "Sıkıcı arena" dersi: yalnızca yürünen, silahın kendi kendine ateş ettiği 60 saniyelik oyun.
   Hareket, düşman ve ateş burada; puan kuralı öğrencinin kodunda (on_kill, on_hit, on_second).
   ARENA: yeni/adim oyunu yürütür (botlar da arena_view.js'teki sahne de aynısını kullanır), botlar(src) sonuç tablosunu verir. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    W = 340,
    H = 300,
    DT = 1 / 20,
    SURE = 60,
    MENZIL = 130,
    HIZ = 125,
    ATES = 0.32;
  const zar = t => () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  /* bir tur. olay(ad, veri): sahne ses ve efekt için dinler */
  function yeni(src, tohum, olay) {
    const G = root.MADEN.oyun(src),
      o = G.yeni();
    G.al(o, 'score');
    for (const f of ['on_kill', 'on_hit', 'on_second'])
      if (!G.cls.funcs.has(f)) throw new GD.GDError(f + ' fonksiyonu silinmiş, oyun onu çağırıyor.');
    return {
      G,
      o,
      r: zar(tohum),
      t: 0,
      x: W / 2,
      y: H / 2,
      d: [],
      ates: 0,
      dogum: 0,
      koru: 0,
      sn: 0,
      vuruldu: 0,
      oldu: 0,
      yakin: 0,
      kazanc: 0,
      olay: olay || (() => {}),
    };
  }
  const puan = s => s.G.al(s.o, 'score');
  function adim(s, dx, dy, dt) {
    const u = Math.hypot(dx, dy);
    if (u > 0.01) {
      const k = (Math.min(1, u) / u) * HIZ * dt;
      s.x = Math.max(12, Math.min(W - 12, s.x + dx * k));
      s.y = Math.max(24, Math.min(H - 16, s.y + dy * k));
    }
    s.t += dt;
    s.koru -= dt;
    s.ates -= dt;
    s.dogum -= dt;
    s.sn += dt;
    if (s.dogum <= 0) {
      s.dogum += 0.85 - (0.35 * s.t) / SURE;
      const k = Math.floor(s.r() * 4),
        p = s.r();
      s.d.push({
        x: k < 2 ? p * W : k === 2 ? -10 : W + 10,
        y: k > 1 ? p * H : k ? H + 10 : -10,
        h: 42 + s.r() * 26,
        can: 2,
      });
    }
    let en = null,
      ed = MENZIL;
    for (const e of s.d) {
      const a = s.x - e.x,
        b = s.y - e.y,
        m = Math.hypot(a, b) || 1;
      e.x += (a / m) * e.h * dt;
      e.y += (b / m) * e.h * dt;
      for (const q of s.d)
        if (q !== e) {
          const c = e.x - q.x,
            f = e.y - q.y,
            g = Math.hypot(c, f);
          if (g > 0 && g < 20) {
            e.x += (c / g) * 30 * dt;
            e.y += (f / g) * 30 * dt;
          }
        }
      if (m < ed) {
        ed = m;
        en = e;
      }
      if (m < 19 && s.koru <= 0) {
        s.koru = 1;
        s.vuruldu++;
        s.G.cal(s.o, 'on_hit');
        e.x -= (a / m) * 45;
        e.y -= (b / m) * 45;
        s.olay('vur', e);
      }
    }
    if (en && s.ates <= 0) {
      s.ates = ATES;
      en.can--;
      s.olay('ates', en);
      if (en.can <= 0) {
        s.d.splice(s.d.indexOf(en), 1);
        s.oldu++;
        if (ed < 70) s.yakin++;
        const p0 = puan(s);
        s.G.cal(s.o, 'on_kill', [new GD.F(ed)]);
        s.kazanc += Math.max(0, puan(s) - p0);
        s.olay('oldu', { x: en.x, y: en.y, p: puan(s) - p0 });
      }
    }
    if (s.sn >= 1) {
      s.sn -= 1;
      const p0 = puan(s);
      s.G.cal(s.o, 'on_second');
      s.kazanc += Math.max(0, puan(s) - p0);
    }
  }
  /* ---------- botlar: her biri s'ye bakıp yön verir ---------- */
  const enYakin = s => {
    let en = null,
      ed = 1e9;
    for (const e of s.d) {
      const m = Math.hypot(e.x - s.x, e.y - s.y);
      if (m < ed) {
        ed = m;
        en = e;
      }
    }
    return [en, ed];
  };
  const git = (s, x, y) => {
    const a = x - s.x,
      b = y - s.y,
      m = Math.hypot(a, b);
    return m < 5 ? [0, 0] : [a / m, b / m];
  };
  const daire = s => {
    const a = Math.atan2(s.y - H / 2, s.x - W / 2) + 0.35;
    return git(s, W / 2 + Math.cos(a) * 118, H / 2 + Math.sin(a) * 108);
  };
  const dalan = s => {
    const [e] = enYakin(s);
    return e ? git(s, e.x, e.y) : [0, 0];
  };
  /* bakan: yakin mesafede tutar, sıkışınca boş yere çekilir */
  const bakan = (uzak, kalabalik) => s => {
    const [e, m] = enYakin(s);
    if (!e) return git(s, W / 2, H / 2);
    let a = 0,
      b = 0,
      n = 0;
    for (const q of s.d) {
      const c = s.x - q.x,
        d = s.y - q.y,
        g = Math.hypot(c, d) || 1;
      if (g < uzak + 45) {
        a += (c / g) * (uzak + 45 - g);
        b += (d / g) * (uzak + 45 - g);
        n++;
      }
    }
    if (m < uzak || n > kalabalik) {
      a += (W / 2 - s.x) * 0.25;
      b += (H / 2 - s.y) * 0.25;
      const g = Math.hypot(a, b) || 1;
      return [a / g, b / g];
    }
    return m > uzak + 14 ? git(s, e.x, e.y) : [0, 0];
  };
  const BOT = { duran: () => [0, 0], daire, dalan };
  const IYI = [bakan(36, 3), bakan(46, 3), bakan(46, 5), bakan(58, 4), bakan(75, 4)];
  const TUR = 12;
  function kos(src, bot) {
    let p = 0,
      v = 0,
      y = 0,
      o = 0,
      k = 0;
    for (let i = 0; i < TUR; i++) {
      const s = yeni(src, 101 + i * 977);
      while (s.t < SURE) {
        const [a, b] = bot(s);
        adim(s, a, b, DT);
      }
      p += puan(s);
      v += s.vuruldu;
      y += s.yakin;
      o += s.oldu;
      k += s.kazanc;
    }
    return {
      puan: p / TUR,
      kazanc: k / TUR /* cezalar düşülmeden toplanan puan */,
      vuruldu: v / TUR,
      yakin: y / TUR,
      oldu: o / TUR,
    };
  }
  function botlar(src) {
    const r = {};
    for (const k in BOT) r[k] = kos(src, BOT[k]);
    const l = IYI.map(b => kos(src, b));
    r.iyi = l.reduce((a, b) => (b.puan > a.puan ? b : a));
    r.enKazanc = Math.max(...l.map(x => x.kazanc));
    return r;
  }
  root.ARENA = { yeni, adim, puan, botlar, BOT, IYI, W, H, SURE, MENZIL };

  /* ================= DERS ================= */
  const KOD = (kill, hit) => `extends Node

var score = 0
var combo = 0

func on_kill(distance):
${kill}

func on_hit():
${hit}

func on_second():
	pass
`;
  const DUZ = '\tscore += 10',
    YAKIN = '\tif distance < 60:\n\t\tscore += 50\n\telse:\n\t\tscore += 10';
  const tam = Math.round,
    yz = x => '%' + tam(x * 100),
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
    },
    AR = bir(botlar);
  const geri = (T, k, ad, sinir) => {
    const r = AR(T),
      o = r[k].puan / Math.max(1, r.iyi.puan);
    return r.iyi.puan > 0 && o <= sinir
      ? true
      : ad +
          ' ' +
          tam(r[k].puan) +
          ' puan aldı, iyi oyuncu ' +
          tam(r.iyi.puan) +
          '. ' +
          (r.iyi.puan > 0
            ? 'İyi oyuncunun ' + yz(Math.max(0, o)) + ' kadarı, en çok ' + yz(sinir) + ' olmalı.'
            : 'Bu kurallarla iyi oyuncu bile puan toplayamıyor.');
  };
  const cezasiz = T => {
    const G = root.MADEN.oyun(T.src),
      o = G.yeni();
    G.koy(o, 'score', 1000);
    G.cal(o, 'on_hit');
    return G.al(o, 'score') === 1000
      ? true
      : 'on_hit() puanı değiştiriyor. Ceza sonraki adımın işi, burada sadece ödülle çöz.';
  };
  const KN = (src, us) => {
    const G = root.MADEN.oyun(src),
      o = G.yeni();
    us.forEach(u => G.cal(o, 'on_kill', [new GD.F(u)]));
    return G.al(o, 'score');
  };
  const oldurme = [
    'Düşman vurmak puan getiriyor',
    T => (KN(T.src, [40, 40, 40]) > 0 ? true : 'Üç düşman vuruldu ama on_kill hiç puan vermedi.'),
  ];
  /* puanın yarısından çoğunu veren mesafeler en az 20 piksel tutmalı, yoksa oyuncu kuralı göremez */
  const genis = [
    'Kural ekranda fark ediliyor',
    T => {
      const p = [];
      for (let u = 5; u <= 130; u++) p.push(KN(T.src, [u]));
      const en = Math.max(...p),
        n = p.filter(x => x >= en / 2).length;
      return en <= 0 || n >= 20
        ? true
        : 'Çok puan sadece ' + n + ' piksellik bir aralıkta geliyor. Oyuncu bunu oynarken fark edemez.';
    },
  ];
  /* 1. adımın ödülü 2. adımda da dursun: cezalar düşülmeden de duran ve daire çizen geride kalmalı */
  const odul = [
    'İlk adımdaki ödül duruyor',
    T => {
      const r = AR(T),
        k = Math.max(r.duran.kazanc, r.daire.kazanc) / Math.max(1, r.enKazanc);
      return k <= 0.9
        ? true
        : 'on_kill artık iyi oynayanı ayırmıyor. Cezayı saymazsak kolay yoldan oynayan, iyi oyuncunun ' +
            yz(k) +
            ' kadarını topluyor. İlk adımdaki kuralını geri koy.';
    },
  ];
  /* yakın (20-60) ve uzak (80-120) vuruşun ortalaması: biri öbürünü tamamen boşa çıkarmasın */
  const olculu = [
    'Yakın da uzak da işe yarıyor',
    T => {
      const o = (a, b) => {
          let t = 0,
            n = 0;
          for (let u = a; u <= b; u += 5) {
            t += KN(T.src, [u]);
            n++;
          }
          return t / n;
        },
        y = o(20, 60),
        z = o(80, 120),
        az = Math.min(y, z),
        cok = Math.max(y, z);
      return cok <= 0 || cok <= az * 10
        ? true
        : (y > z ? 'Yakından' : 'Uzaktan') +
            ' vurmak ortalama ' +
            tam(cok) +
            ', ' +
            (y > z ? 'uzaktan' : 'yakından') +
            ' vurmak ' +
            tam(az) +
            ' puan veriyor. Fark en çok 10 kat olsun, yoksa öbürü boşa gider.';
    },
  ];
  root.TASARIM('sikiciarena', 'Sıkıcı arena', {
    k: `Oyuncuların çoğu puanı nereden kazanıyorsa onu yapar. Bu yüzden puanı neye verdiğin, oyunun nasıl oynanacağını değiştirir.

Bu arenada 60 saniyen var. Sen yürüyorsun, silah yaklaşan düşmanı kendisi vuruyor. Puanı üç fonksiyon veriyor ve onları oyun çağırıyor:

- [[on_kill(distance)]]: bir düşman öldü. [[distance]] düşmanın sana kaç piksel uzakta olduğunu söyler, en fazla 130 olur.
- [[on_hit()]]: bir düşman sana değdi.
- [[on_second()]]: bir saniye geçti.

Tabloda dört oyuncu var:

- **Duran** telefonu masaya bırakmış.
- **Daire çizen** hep aynı turu atıyor.
- **Dalan** en yakın düşmanın üstüne koşuyor.
- **İyi oyuncu** düşmanlara bakıyor, puana göre yaklaşıyor ya da uzaklaşıyor ve kendine değdirmiyor.`,
    b: KOD(DUZ, '\tpass'),
    adim: [
      {
        b: 'Telefonu masadan kaldır',
        g: `Bir tur oyna. Sonra bir tur daha başlat ama ekrana hiç dokunma. İki puan neredeyse aynı.

[[on_kill]] içinde **tek bir kural** değiştir ki oynayan daha çok kazansın:

- Duran ve daire çizen, iyi oyuncunun en çok %90'ı kadar puan alsın.
- Yakından da uzaktan da vurmak puan versin. Biri öbürünün en çok 10 katı olsun.
- Ceza koyma. [[on_hit]] boş kalsın, bu adımı ödülle çöz.`,
        i: [
          'İyi oyuncu neyi yapıyor da duran yapmıyor? Puanı ona ver.',
          '[[distance]] şu an hiç kullanılmıyor. Yakından vurmak daha tehlikeli, o zaman daha çok puan verebilir.',
          '[[distance]] küçükken [[score]] daha çok artsın. Sınırı ve puanı tabloya bakarak bul.',
        ],
        z: KOD(YAKIN, '\tpass'),
        t: [
          ['Telefonu masaya koyan geride kalıyor', T => geri(T, 'duran', 'Hiç dokunmayan', 0.9)],
          ['Daire çizen de geride kalıyor', T => geri(T, 'daire', 'Daire çizen', 0.9)],
          oldurme,
          genis,
          olculu,
          ['Vurulmanın cezası henüz yok', cezasiz],
        ],
      },
      {
        b: 'Yeni kurnazı durdur',
        g: `Tabloya bir daha bak. Şimdi de **dalan** kazanıyor! Hep düşmanın üstüne koşuyor, çünkü vurulunca bir şey kaybetmiyor.

[[on_hit]] fonksiyonuna bir ceza koy. Duran, daire çizen ve dalan, üçü de iyi oyuncunun en çok %60'ı kadar puan alsın.

İlk adımdaki ödül kuralın dursun. Ceza ölçülü olsun:

- 1000 puanı olan oyuncu tek değmede en fazla 500 puan kaybetsin.
- Puan 0'ın altına inmesin.`,
        i: [
          'Dalan bir turda yaklaşık 40 kez vuruluyor, iyi oyuncu bir iki kez. Vurulunca ne kaybedebilir?',
          'Vurulunca puan düşebilir. Ya da biriken bir şey sıfırlanabilir, [[combo]] bunun için hazır duruyor.',
          "Puan düşürüyorsan 0'ın altına inmesini de engelle. Cezayı küçük başlat, tabloda dalan geride kalana kadar büyüt.",
        ],
        z: KOD(YAKIN, '\tscore = max(0, score - 50)'),
        t: [
          ['Duran geride', T => geri(T, 'duran', 'Hiç dokunmayan', 0.6)],
          ['Daire çizen geride', T => geri(T, 'daire', 'Daire çizen', 0.6)],
          ['Dalan geride', T => geri(T, 'dalan', 'Dalan', 0.6)],
          oldurme,
          genis,
          olculu,
          odul,
          [
            'Tek hata bütün turu silmiyor',
            T => {
              const G = root.MADEN.oyun(T.src),
                o = G.yeni();
              G.koy(o, 'score', 1000);
              G.cal(o, 'on_hit');
              const p = G.al(o, 'score');
              return p >= 500
                ? true
                : 'Oyuncunun 1000 puanı vardı, bir kez değilince ' +
                    tam(p) +
                    ' kaldı. Son saniyedeki tek hata bütün turu boşa çıkarır.';
            },
          ],
          [
            'Puan eksiye düşmüyor',
            T => {
              for (const p0 of [0, 10, 60]) {
                const G = root.MADEN.oyun(T.src),
                  o = G.yeni();
                G.koy(o, 'score', p0);
                G.cal(o, 'on_hit');
                const p = G.al(o, 'score');
                if (p < 0) return 'Oyuncunun ' + p0 + ' puanı vardı, bir kez değilince ' + tam(p) + ' oldu.';
              }
              return true;
            },
          ],
        ],
      },
    ],
    oyun: "Brotato ve Vampire Survivors'ta da silah kendi ateş eder. Ama düşmanlardan düşenleri toplamak için tehlikeye yaklaşman gerekir.",
    fikir: `Silah, düşman ve harita aynı kaldı. Sadece puanı neyin verdiğini değiştirdin ve oyuncular bambaşka oynamaya başladı.

Tasarımcı Soren Johnson bunu şöyle anlatıyor: oyuncu, yolu sıkıcı olsa bile puanın olduğu yere gider. O yüzden eğlenceli olan yol aynı zamanda kazandıran yol olsun. Herkes puan için oynamaz, kimi gezmek kimi kendini zorlamak ister. Puan verdiğin yer yine de çoğu oyuncuyu çeker.

İlk kuralın yeni bir açık çıkardı. Bu normal. Bir kuralı değiştirince en kolay yoldan kazanan oyuncuyu yeniden ara.`,
    kaynak: [
      [
        'Soren Johnson, "Water Finds a Crack" (İngilizce)',
        'https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/',
      ],
      ['Adrian Hon, Brotato incelemesi (İngilizce)', 'https://mssv.net/2023/08/29/brotato/'],
    ],
    vis: { kind: 'arena' },
    q: {
      c: [
        `var score = 0

func on_kill(distance):
	if distance < 60:
		score += 50
	else:
		score += 10

func _ready():
	for d in [30, 60, 90]:
		on_kill(d)
	print(score)`,
        ['70', '110', '150'],
        `60, 60'tan küçük değil. Bir yakın vuruş 50, iki uzak vuruş 20 verdi.`,
      ],
      h: [
        `var score = 0
var combo = 0

func on_kill():
	combo += 1
	score += 10 * combo

func on_hit():
	score = 0

func _ready():
	on_kill()
	on_kill()
	on_hit()
	on_kill()
	print(score)`,
        9,
        '\tcombo = 0',
        '40',
        `Vurulan oyuncunun kombosu sıfırlanacaktı ama bütün puanı silinmiş. Üstelik kombo da yerinde kalmış.`,
      ],
      k: [
        "`kill_score(distance)`: 50'den yakınsa 40, 50 ile 100 arasındaysa (50 dahil) 20, daha uzaksa 10 döndür.",
        `func kill_score(distance):
	return 10`,
        `func kill_score(distance):
	if distance < 50:
		return 40
	if distance < 100:
		return 20
	return 10`,
        [
          ['kill_score(20)', '40'],
          ['kill_score(50)', '20'],
          ['kill_score(100)', '10'],
        ],
      ],
    },
  });
  root.LESSONS.find(l => l.id === 'sikiciarena').ayri =
    true; /* ikinci adım birincinin 'ceza yok' sözünü bilerek bozuyor */
  root.ARENA.KOD = KOD;
})(typeof window !== 'undefined' ? window : globalThis);
