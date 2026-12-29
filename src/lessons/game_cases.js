/* game_cases.js — Oyun dosyaları: gerçek bir oyundan alınan tasarım soruları ve sahnelerinin hesapları. Ekranı ui/scenes/cases_view.js'te.
   DOSYA: { id, oyun, yil, ders: hangi ders bitince açılır, ad, durum, dene, sahne, soru: { s, o: [[seçenek, ne olur], ...] }, olan, tahmin: { s, o: [doğru, ...], a }, cep, kaynak: [[ad, adres], ...] }
   Kurallar: soru ve sahneler bize ait. Oyunla ilgili her bilgi, kaynakta yazan ve okunmuş bir geliştirici sözüne dayanır. Oyunlardan görsel, ses, logo ya da metin alınmaz. */
(function (root) {
  'use strict';
  const rasgele = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------- soygun: her odada kazanç da yakalanma ihtimali de büyür ---------- */
  const ODA = [
      [10, 0],
      [20, 0.15],
      [30, 0.25],
      [40, 0.35],
    ],
    HEDEF = 120,
    GECE = 4,
    MASRAF = 20,
    ODUL = 50,
    KASA = 40;
  const KURAL = { yok: {}, sure: { gece: GECE }, odul: { odul: ODUL }, masraf: { masraf: MASRAF } };
  /* Yalnızca kazanmaya oynayan oyuncu: hedefe varma ihtimalini en yükseğe çıkarır, eşitse az riskli olanı seçer.
   Dönen: { sans, oda: gece başına ortalama oda, gece: ortalama gece, karar(kasa, kalan gece, girilen oda, çanta) → devam mı } */
  function kazanan(kural) {
    const K = KURAL[kural],
      n = HEDEF / 10,
      us = K.gece || 1,
      e = 1e-9;
    let V = [];
    const son = (V, m) => (m >= n ? 1 : V[m]);
    const gece = (V, m) => {
      /* m: gece başındaki kasa (10'luk). Son odadan geriye doğru. */
      const b = m - (K.masraf || 0) / 10;
      if (b < 0) return { v: 0, dev: [] };
      let canta = ODA.reduce((t, o) => t + o[0], 0) / 10,
        v = son(V, b + canta + (K.odul || 0) / 10);
      const dev = [];
      for (let k = ODA.length - 1; k >= 0; k--) {
        const git = (1 - ODA[k][1]) * v + ODA[k][1] * son(V, b);
        canta -= ODA[k][0] / 10;
        const kac = k ? son(V, b + canta) : -1;
        dev[k] = git > kac + e;
        v = Math.max(git, kac);
      }
      return { v, dev };
    };
    const P = [];
    if (K.gece) {
      V = Array(n).fill(0);
      for (let g = 1; g <= us; g++) {
        const y = [],
          p = [];
        for (let m = 0; m < n; m++) {
          const r = gece(V, m);
          y[m] = r.v;
          p[m] = r.dev;
        }
        P[g] = p;
        V = y;
      }
    } else {
      V = Array(n).fill(0);
      for (let i = 0; i < 4000; i++) V = V.map((_, m) => gece(V, m).v);
      /* yakınsama payı yüzünden eşit görünen seçeneklerde az riskli olan seçilsin */
      V = V.map(v => Math.round(v * 1e6) / 1e6);
      P[0] = V.map((_, m) => gece(V, m).dev);
    }
    const bas = kural === 'masraf' ? KASA / 10 : 0;
    const karar = (kasa, kalan, k) => {
      const p = P[K.gece ? kalan : 0];
      const m = kasa / 10;
      return !!(p && p[m] && p[m][k]);
    };
    const r = rasgele(7);
    let oda = 0,
      geceler = 0,
      kaz = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) {
      const s = soygun(kural);
      while (!s.bitti) {
        while (s.icerde && karar(s.geceBasi, s.kalan, s.k)) s.gir(r());
        if (s.icerde) s.kac();
      }
      oda += s.toplamOda;
      geceler += s.geceNo;
      kaz += s.kazandi ? 1 : 0;
    }
    return { sans: kaz / N, oda: oda / geceler, gece: geceler / N, bas, karar };
  }
  /* Oynanan hali. gir(zar): bir oda daha, kac(): çantayı al git */
  function soygun(kural) {
    const K = KURAL[kural],
      s = {
        kasa: kural === 'masraf' ? KASA : 0,
        kalan: K.gece || 0,
        geceNo: 1,
        k: 0,
        canta: 0,
        toplamOda: 0,
        icerde: true,
        bitti: false,
        kazandi: false,
        odalar: [],
      };
    const basla = () => {
      if (K.masraf) s.kasa -= K.masraf;
      s.k = 0;
      s.canta = 0;
      s.icerde = true;
      s.geceBasi = s.kasa + (K.masraf || 0);
    };
    const kapat = () => {
      s.odalar.push(s.k);
      s.icerde = false;
      if (s.kasa >= HEDEF) {
        s.bitti = s.kazandi = true;
        return;
      }
      if ((K.gece && --s.kalan === 0) || (K.masraf && s.kasa < K.masraf)) {
        s.bitti = true;
        return;
      }
      s.geceNo++;
      basla();
    };
    s.gir = z => {
      const [kaz, risk] = ODA[s.k];
      s.toplamOda++;
      s.k++;
      if (z < risk) {
        s.canta = 0;
        kapat();
        return 'yakalandi';
      }
      s.canta += kaz;
      if (s.k === ODA.length) {
        s.kasa += s.canta + (K.odul || 0);
        kapat();
        return 'hepsi';
      }
      return 'aldi';
    };
    s.kac = () => {
      s.kasa += s.canta;
      kapat();
      return 'kacti';
    };
    basla();
    return s;
  }

  /* ---------- koşu: aynı anda kaç işe yetişilir? ---------- */
  const YER = 160,
    KX = 80;
  /* o: { nisan: iki ayrı ateş düğmesi, denge: inerken bir düğme daha, hedef: uçan düşman var mı, n: engel sayısı, ara: engeller arası }  bas('zipla'|'ust'|'alt'|'denge') */
  function kosu(o, tohum) {
    const r = rasgele(tohum || 1),
      s = {
        t: 0,
        y: YER,
        vy: 0,
        yerde: true,
        yol: 0,
        mermi: 2,
        sersem: 0,
        hazir: false,
        engel: [],
        hedef: [],
        carpma: 0,
        kacan: 0,
        vurulan: 0,
        dusme: 0,
        bitti: false,
        olay: [],
      };
    let x = 380;
    for (let i = 0; i < o.n; i++) {
      s.engel.push({ x });
      if (o.hedef) s.hedef.push({ x: x + 70 + r() * 90, ust: r() < 0.5 });
      x += o.ara + r() * 40;
    }
    s.uzun = x;
    s.bas = b => {
      if (s.sersem > 0 || s.bitti) return false;
      if (b === 'zipla') {
        if (!s.yerde) return false;
        s.vy = -7;
        s.yerde = false;
        s.hazir = false;
        s.olay.push('zipla');
        return true;
      }
      if (b === 'denge') {
        if (s.yerde || s.vy <= 0) return false;
        s.hazir = true;
        return true;
      }
      if (s.mermi < 1) {
        s.olay.push('bos');
        return false;
      }
      s.mermi--;
      const h = s.hedef
        .filter(h => !h.vur && !h.gec && h.x - s.yol > KX && h.x - s.yol < 350 && (!o.nisan || h.ust === (b === 'ust')))
        .sort((a, b) => a.x - b.x)[0];
      if (h) {
        h.vur = s.t;
        s.vurulan++;
        s.olay.push('vurdu');
      } else s.olay.push('iska');
      s.ates = { t: s.t, h, ust: h ? h.ust : b === 'ust' };
      return true;
    };
    s.step = () => {
      if (s.bitti) return;
      s.t++;
      s.yol += 3;
      if (s.sersem > 0) s.sersem--;
      if (!s.yerde) {
        s.y += s.vy;
        s.vy += 0.38;
        if (s.y >= YER) {
          s.y = YER;
          s.vy = 0;
          s.yerde = true;
          if (o.denge && !s.hazir) {
            s.sersem = 40;
            s.dusme++;
            s.olay.push('dustu');
          }
        }
      }
      for (const e of s.engel) {
        if (e.gec) continue;
        const d = e.x - s.yol - KX;
        if (d < -24) {
          e.gec = true;
          if (!e.vur) s.mermi = Math.min(4, s.mermi + 2);
        } else if (!e.vur && Math.abs(d) < 15 && s.y > YER - 14) {
          e.vur = true;
          s.carpma++;
          s.olay.push('carpti');
          if (o.tek) {
            s.bitti = true;
            s.oldu = true;
          }
        }
      }
      for (const h of s.hedef)
        if (!h.gec && !h.vur && h.x - s.yol < KX - 10) {
          h.gec = true;
          s.kacan++;
        }
      if (s.yol > s.uzun - 200) s.bitti = true;
    };
    return s;
  }

  /* ---------- harita: kaybolan oyuncu ne kadar boşa yürür? ---------- */
  const HG = 4,
    HY = 3,
    YOLLAR = ['0-1', '1-2', '2-3', '1-5', '5-4', '4-8', '5-6', '6-10', '10-9', '6-7'],
    HARITA = { G: HG, Y: HY, YOLLAR, giris: 0, anahtar: 8, kapi: 11, kapiYol: '7-11', EK: 2 };
  const komsuMu = (a, b) => {
    const x = a % HG,
      y = (a / HG) | 0,
      u = b % HG,
      v = (b / HG) | 0;
    return Math.abs(x - u) + Math.abs(y - v) === 1;
  };
  const yolAd = (a, b) => (a < b ? a + '-' + b : b + '-' + a);
  /* sonradan eklenebilecek geçitler: yan yana ama bağlı olmayan odalar. Kilitli odaya başka kapı açılmaz. */
  const ADAY = [];
  for (let a = 0; a < HG * HY; a++)
    for (let b = a + 1; b < HG * HY; b++)
      if (komsuMu(a, b) && !YOLLAR.includes(yolAd(a, b)) && b !== HARITA.kapi) ADAY.push(yolAd(a, b));
  /* N oyuncu haritayı bilmeden gezer: görmediği odayı seçer, hepsini gördüyse geldiği yere hemen dönmez. Dönen: { bos: zaten gördüğü odaya girme sayısı, oda: gördüğü farklı oda } */
  function gezdir(ek, N) {
    const yol = [...YOLLAR, ...ek],
      kom = Array.from({ length: HG * HY }, () => []);
    for (const y of yol) {
      const [a, b] = y.split('-').map(Number);
      kom[a].push(b);
      kom[b].push(a);
    }
    const r = rasgele(11);
    let bos = 0,
      oda = 0;
    N = N || 2000;
    for (let i = 0; i < N; i++) {
      let p = HARITA.giris,
        once = -1,
        an = false;
      const g = new Set([p]);
      for (let k = 0; k < 400; k++) {
        if (p === HARITA.anahtar) an = true;
        if (p === 7 && an) break;
        let c = kom[p].filter(q => !g.has(q));
        if (!c.length) {
          c = kom[p].filter(q => q !== once);
          if (!c.length) c = kom[p];
        }
        const q = c[(r() * c.length) | 0];
        once = p;
        p = q;
        if (g.has(p)) bos++;
        g.add(p);
      }
      oda += g.size;
    }
    return { bos: bos / N, oda: oda / N };
  }
  /* ok gösterilirse: en kısa yol, başka oda görülmez */
  function okla(ek) {
    const yol = [...YOLLAR, ...ek],
      kis = (a, b) => {
        const on = { [a]: -1 },
          q = [a];
        while (q.length) {
          const p = q.shift();
          if (p === b) break;
          for (const y of yol) {
            const [u, v] = y.split('-').map(Number),
              n = u === p ? v : v === p ? u : -1;
            if (n >= 0 && !(n in on)) {
              on[n] = p;
              q.push(n);
            }
          }
        }
        const l = [];
        for (let p = b; p !== -1; p = on[p]) l.unshift(p);
        return l;
      };
    const l = [...kis(HARITA.giris, HARITA.anahtar), ...kis(HARITA.anahtar, 7).slice(1)],
      g = new Set();
    let bos = 0;
    for (const p of l) {
      if (g.has(p)) bos++;
      g.add(p);
    }
    return { bos, oda: g.size };
  }

  /* ---------- düello: düşman bir sonraki hamlesini gösterir. Hamleler sabit sırada mı, rastgele mi? ---------- */
  const HAMLE = { hafif: ['Hafif vuruş', 5], agir: ['Ağır vuruş', 13], bekle: ['Bekliyor', 0] },
    SIRA = ['hafif', 'agir', 'bekle'],
    DU = { can: 30, dcan: 48, vur: 6, kalkan: 9 };
  /* Hamlen: 'vur' 6 hasar, 'koru' 9 hasar engeller, 'topla' sonraki vuruşun 3 katı */
  function duello(tur, zar) {
    const s = { can: DU.can, dcan: DU.dcan, guc: false, t: 0, bitti: false };
    const sec = () => (tur === 'sabit' ? SIRA[s.t % 3] : SIRA[(zar() * 3) | 0]);
    s.niyet = sec();
    s.oyna = h => {
      if (s.bitti) return null;
      const d = HAMLE[s.niyet][1];
      let v = 0,
        a = d;
      if (h === 'vur') {
        v = DU.vur * (s.guc ? 3 : 1);
        s.guc = false;
      } else if (h === 'koru') a = Math.max(0, d - DU.kalkan);
      else s.guc = true;
      s.dcan = Math.max(0, s.dcan - v);
      if (!s.dcan) a = 0;
      s.can = Math.max(0, s.can - a);
      s.t++;
      s.bitti = !s.dcan || !s.can;
      s.kazandi = !s.dcan;
      if (!s.bitti) s.niyet = sec();
      return { v, a };
    };
    return s;
  }
  /* İyi planlayan oyuncu: kalan canını en yükseğe çıkarır. Dönen: 1000 maçın kalan canları (küçükten büyüğe) */
  function planci(tur, N) {
    const M = new Map(),
      H = ['vur', 'koru', 'topla'];
    const deger = (can, dcan, guc, n, d) => {
      /* n: sabitte sıradaki yer, rastgelede görünen hamle */
      if (can <= 0) return -20;
      if (d > 24) return -20;
      const k = can + ',' + dcan + ',' + (guc ? 1 : 0) + ',' + n + ',' + d;
      if (M.has(k)) return M.get(k).v;
      let en = -99,
        h = 'koru';
      for (const x of H) {
        if (x === 'topla' && guc) continue;
        const ds = HAMLE[SIRA[n]][1],
          v = x === 'vur' ? DU.vur * (guc ? 3 : 1) : 0,
          dc = dcan - v,
          c = can - (x === 'koru' ? Math.max(0, ds - DU.kalkan) : ds),
          g = x === 'topla' || (guc && x !== 'vur');
        const w =
          dc <= 0
            ? can
            : tur === 'sabit'
              ? deger(c, dc, g, (n + 1) % 3, d + 1)
              : (deger(c, dc, g, 0, d + 1) + deger(c, dc, g, 1, d + 1) + deger(c, dc, g, 2, d + 1)) / 3;
        if (w > en + 1e-9) {
          en = w;
          h = x;
        }
      }
      M.set(k, { v: en, h });
      return en;
    };
    const r = rasgele(5),
      son = [];
    for (let i = 0; i < (N || 1000); i++) {
      const s = duello(tur, r);
      let d = 0;
      while (!s.bitti && d < 60) {
        const n = SIRA.indexOf(s.niyet);
        deger(s.can, s.dcan, s.guc, n, d);
        const m = M.get(s.can + ',' + s.dcan + ',' + (s.guc ? 1 : 0) + ',' + n + ',' + d);
        s.oyna(m ? m.h : 'koru');
        d++;
      }
      son.push(s.kazandi ? s.can : 0);
    }
    return son.sort((a, b) => a - b);
  }
  root.DOSYAHESAP = {
    rasgele,
    ODA,
    HEDEF,
    GECE,
    MASRAF,
    ODUL,
    KASA,
    KURAL,
    kazanan,
    soygun,
    kosu,
    YER,
    KX,
    HARITA,
    ADAY,
    gezdir,
    okla,
    HAMLE,
    SIRA,
    DU,
    duello,
    planci,
  };

  root.DOSYA = [
    {
      id: 'celeste',
      oyun: 'Celeste',
      yil: 2018,
      ders: 'zipla',
      ad: 'Çok zor diyenlere ne yapacaksın?',
      sahne: 'yardim',
      durum:
        'Bir dağa tırmanma oyunu yapıyorsun. Zor olması hikâyenin parçası: oyuncu düşe kalka başarınca kendine güvensin istiyorsun. Ama bazıları parmakları yetişmediği için ilk bölümü bile göremiyor.',
      dene: 'Önce olduğu gibi oyna. Sonra yardımları aç, oyunun ne kadar değiştiğine bak.',
      soru: {
        s: 'Yardım ayarlarını oyuna nasıl koyarsın?',
        o: [
          [
            'Kolay, orta, zor diye üç seçenek',
            'Kurması kolay. Ama oyuncu daha oynamadan kendine bir etiket seçiyor ve tek bir yerde takılan biri bütün oyunu kolaylaştırmak zorunda kalıyor.',
          ],
          [
            'Hız, can gibi ayarları tek tek açılır yaparım',
            'Herkes sadece takıldığı şeyi değiştirir. Bedeli, senin özenle ayarladığın zorluğun bazı oyuncularda hiç yaşanmaması.',
          ],
          [
            'Hiç koymam, oyun böyle',
            'Oyun herkeste aynı kalır. Parmakları yetişmeyen oyuncu ise anlatmak istediğin şeyi hiç göremez.',
          ],
        ],
      },
      olan: 'Celeste ayarları tek tek açılır yaptı: oyun hızı, dayanıklılık, ölümsüzlük, bölüm atlama. Tasarımcısı bunun oyunu bozduğunu kabul ediyor ama oyuncuya bırakmayı seçiyor. Menünün ilk adı "Hile Modu"ydu. Yargılayan bir ad olduğu için "Yardım Modu" yaptılar.',
      tahmin: {
        s: 'İlk sürümde yardım açan oyuncunun kaydına küçük bir işaret konuyordu. Sonra ne oldu?',
        o: ['İşareti kaldırdılar', 'İşareti büyüttüler', 'Yardım açınca başarımları kapattılar'],
        a: 'İşaret, yardım alanı ayrı bir yere koyuyordu. Sonraki yıl menünün yazısını da oyunculardan gelen eleştiriyle değiştirdiler.',
      },
      cep: 'Yardım ayarını yapınca adına da bak. "Hile Modu" yazan bir menüyü açmaya çekinen oyuncu olur.',
      kaynak: [
        [
          'Vice, 2018: tasarımcısıyla yardım modu üzerine',
          'https://www.vice.com/en/article/celeste-difficulty-assist-mode/',
        ],
        [
          'Vice, 2019: menünün yazısı neden değişti',
          'https://www.vice.com/en/article/celeste-assist-mode-change-and-accessibility/',
        ],
      ],
    },

    {
      id: 'rollerdrome',
      oyun: 'Rollerdrome',
      yil: 2022,
      ders: 'dash',
      ad: 'Aynı anda kaç iş?',
      sahne: 'kosu',
      durum:
        'Paten ile silahı aynı oyunda birleştirdin. Fikir güzel ama deneyenler dağılıyor: engelden atlayacak, inerken dengesini kuracak, bir yandan da nişan alacak.',
      dene: 'Üç işi birden dene. Sonra birini oyundan çıkar, bir daha oyna. Engelden her atlayışın iki mermi doldurur.',
      soru: {
        s: 'Bir iş çıkacak. Hangisi?',
        o: [
          [
            'Nişan almayı oyun yapsın',
            'Oyuncu ne zaman ateş edeceğini düşünür, nereye diye uğraşmaz. Nişancılığı sevenler bir ustalık alanını kaybeder.',
          ],
          [
            'Kötü inince düşme olmasın',
            'Akış hiç kesilmez. İnişi tutturmanın gerilimi ise gider, puanla geri getirmen gerekebilir.',
          ],
          ['Düşmanları azaltırım', 'Oyuncu nefes alır ama silahın önemi azalır. İki türü birleştirme fikri zayıflar.'],
        ],
      },
      olan: 'Geliştirme sırasında karakter kötü inince düşüyordu. Bunun oyuna az şey katıp işi gereksiz zorlaştırdığını gördüler ve çıkardılar. Amaçları, oyuncunun ustalaşabileceği az sayıda hamle bırakmaktı.',
      tahmin: {
        s: 'Paten ile silahı birbirine bağlayan kural neydi?',
        o: [
          'Hareket yapınca mermi doluyor',
          'Hızlı kayarken mermi daha çok hasar veriyor',
          'Silah değiştirmek için rampaya çıkman gerekiyor',
        ],
        a: 'Mermi istiyorsan kaymak zorundasın. Bu fikir "tek mekanik, iki iş" konulu bir game jam\'den çıkmış.',
      },
      cep: 'İki sistemi birleştirirken önce birini kullanmak için öbürü gereksin, sonra fazla gelen işleri çıkar.',
      kaynak: [
        ['Geek Culture, 2022: yaratıcı yönetmeniyle söyleşi', 'https://geekculture.co/geek-interview-rollerdrome/'],
      ],
    },

    {
      id: 'swindle',
      oyun: 'The Swindle',
      yil: 2015,
      ders: 'sampiyon',
      ad: 'Hırsızlar neden korkak?',
      sahne: 'soygun',
      durum:
        'Hırsızlık oyunu yaptın. İçeride ilerledikçe para da tehlike de artıyor. Oyuncular ise ilk çantayı kapıp kaçıyor, sonra aynısını tekrar yapıyor. Kazanıyorlar ama sıkılıyorlar.',
      dene: 'Bir kural seç ve kasayı 120 altına çıkar. Sonra kuralı değiştirip bir daha dene.',
      soru: {
        s: 'Oyuncuyu içeri çekmek için hangi kuralı koyarsın?',
        o: [
          [
            'Sınırlı sayıda gece',
            'Az alıp kaçmanın artık bedeli var. Geride kalan oyuncu kendini sıkışmış hissedebilir, bazıları bundan nefret eder.',
          ],
          [
            'Bütün odaları gezene ödül',
            'Cesur oyuncu sevinir. Ama sadece kazanmak isteyen biri ilk odadan kaçmaya devam eder, çünkü güvenli yol hâlâ açık.',
          ],
          [
            'Her gecenin bir masrafı',
            'İlk oda artık zarar ettirir, içeri girmek şart olur. Üst üste yakalanan oyuncunun ise parası biter.',
          ],
        ],
      },
      olan: 'The Swindle 100 günlük bir sınır koydu. Yapımcısı bunun, ilk tehlikede kaçıp gitmeyi engellediğini anlatıyor. Çok kişi sınırsız mod istedi. Denediğinde oyunda kalma isteğinin kaybolduğunu gördü ve çıkış sürümüne koymadı.',
      tahmin: {
        s: 'Eski bir sürümde bina, zorladığın girişi bir sonraki sefere koruyordu. Oyuncular ne yaptı?',
        o: [
          'Başka girişten girdiler',
          'Korumaları aşmanın yeni yollarını buldular',
          'Aynı girişi zorlamaya devam ettiler',
        ],
        a: 'Etrafından dolaşmak daha kolaydı, o yüzden akıllı korumanın hiçbir önemi kalmadı. Bu sistem sonunda oyundan çıktı.',
      },
      cep: 'Kural koyduktan sonra sor: sadece kazanmak isteyen biri şimdi ne yapar?',
      kaynak: [
        ['The Making Of The Swindle, 2016', 'https://geekfolk.blogspot.com/2016/04/the-making-of-swindle.html'],
        ['Geeks With Wives, 2015: yapımcısıyla söyleşi', 'https://thegww.com/qa-swindle-coderdesigner-dan-marshall/'],
      ],
    },

    {
      id: 'hollow',
      oyun: 'Hollow Knight',
      yil: 2017,
      ders: 'yazisiz',
      ad: 'Oyuncu kayboldu',
      sahne: 'harita',
      durum:
        'Büyük, birbirine bağlı bir yer altı dünyası yaptın. Oyuncu kilitli kapıyı buldu ama anahtarı bulamıyor. Aynı odalardan geçip duruyor. Ok koyarsan bulur, ama keşfetmiş olmaz.',
      dene: 'İki yeni geçit aç, oyuncular boşa daha az yürüsün. Anahtar solda aşağıda, kilitli kapı sağda aşağıda.',
      soru: {
        s: 'Oyuncu tıkanınca ne yaparsın?',
        o: [
          [
            'Haritaya ok koyarım',
            'Kimse kaybolmaz. Ama oyuncu haritaya değil oka bakar, yolun dışındaki odaları görmez.',
          ],
          [
            'Yolları birbirine bağlarım',
            'Oyuncu yine kaybolabilir ama aynı koridorda gidip gelmez. Bölgeleri birbirine uydurmak sana epey iş çıkarır.',
          ],
          [
            'Yanlış yola da görülecek bir şey koyarım',
            'Kaybolmak boşa gitmez. Her köşe için yeni bir şey üretmen gerekir.',
          ],
        ],
      },
      olan: 'Hollow Knight son ikisini birlikte yaptı. Bölgeler arasında olabildiğince çok bağlantı kurdular. Kaybolan oyuncu da eli boş dönmesin diye dünyayı küçük sırlarla ve az rastlanan düşmanlarla doldurdular.',
      tahmin: {
        s: 'Haritanın en büyük bölgelerinden birini, yapımı epey ilerlemişken çıkardılar. Neden?',
        o: [
          'Oyuncunun aklında tutması gereken yer çok artmıştı',
          'Oyuncular o bölgeyi çok zor buldu',
          'Hikâyeye uymuyordu',
        ],
        a: 'Yetiştirmek de zordu ama asıl dertlerinden biri, dünyanın bazı oyunculara şimdiden fazla gelmesiydi.',
      },
      cep: 'Kaybolan oyuncunun gidebileceği her köşeye görmeye değer bir şey koy.',
      kaynak: [
        [
          'PC Gamer, 2017: Team Cherry haritayı anlatıyor',
          'https://www.pcgamer.com/how-to-design-a-great-metroidvania-map/',
        ],
      ],
    },

    {
      id: 'spire',
      oyun: 'Slay the Spire',
      yil: 2019,
      ders: 'uyari',
      ad: 'Düşman ne kadar şaşırtsın?',
      sahne: 'duello',
      durum:
        'Sırayla oynanan bir dövüş oyunu yapıyorsun. Düşman bu tur ne yapacağını hep gösteriyor. Peki ondan sonraki hamle belli bir sırayla mı gelsin, zar mı atılsın?',
      dene: 'İki düşmanla da dövüş. Biri hep aynı sırayı izliyor, öbürü her tur zar atıyor.',
      soru: {
        s: 'Boss için hangisini seçersin?',
        o: [
          [
            'Sabit sıra',
            'Oyuncu birkaç tur sonrasını planlar, kaybedince kendi hatasını görür. Birkaç maç sonra da ezberler.',
          ],
          ['Her tur zar', 'Hiçbir maç aynı olmaz. İyi oynayan da bazen üst üste üç ağır vuruş yiyip kaybeder.'],
          [
            'Sabit sıra, ama canı yarıya inince değişsin',
            'Plan yapılır, ortada bir kez bozulur. Değişimi önceden belli etmezsen haksız gelir.',
          ],
        ],
      },
      olan: "İlk oyunda rastgelelik çoktu. Bir oyuncunun sayımına göre bossların %60'ı hamlesini rastgele seçiyordu. İkinci oyunda bu sayı sıfır. Yapımcısı nedenini açıkladı: birçok oyuncuya bu, savaşta fazla kargaşa ve haksızlık gibi geliyordu.",
      tahmin: {
        s: 'Düşmanlar daha tahmin edilir olunca, ikinci oyunda belirsizlik nereye taşındı?',
        o: ['Oyuncunun kartlarını bozan etkilere', 'Düşmanların canına', 'Haritadaki yollara'],
        a: 'Kartların o savaş için değişiyor. Şans yine var, ama sen onu elinde görüp ona göre oynuyorsun.',
      },
      cep: 'Zar, oyuncu karar vermeden önce atılırsa oyuncu sonuca göre plan yapar. Karardan sonra atılırsa yaptığı plan bozulabilir.',
      kaynak: [
        [
          'Mega Crit bülteni, Aralık 2026: soru cevap',
          'https://store.steampowered.com/news/app/2868840/view/737064457493022192',
        ],
      ],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
