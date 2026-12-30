/* game.js — ilerleme mantığı (XP, yıldız, seri, tekrar, koleksiyon), sesler, konfeti ve "Kendi oyunun" birleştiricisi.
   Mantık fonksiyonları saf: ilerleme nesnesi P'yi alır, P.g üzerinde çalışır. test_game.js bunları Node'da dener. */
(function (root) {
  'use strict';
  const GD = root.GD;

  /* ---------- gün ---------- */
  const pad2 = n => String(n).padStart(2, '0');
  const dstr = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const dnum = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
  const nstr = n => new Date(n * 864e5).toISOString().slice(0, 10);
  let fixed = null;
  const today = () => fixed || dstr(new Date());

  /* ---------- durum ---------- */
  const LS = () => root.LESSONS;
  const BASE = {
    t: 20,
    u: 25,
    e: 45,
    k: 30,
    s: 35,
    a: 45,
    b: 45,
    m: 30,
    n: 35,
    l: 35,
    d: 35,
    h: 30,
    g: 40,
    r: 45,
    o: 60,
  };
  const base = L => (L.boss ? 80 : L.bos ? (L.bos.ara ? 40 : 60) : L.extra ? 15 : BASE[L.ch] || 20);
  function hintsUsed(P, L) {
    const h = P.hints || {};
    if (h[L.id] > 0) return true;
    return (L.steps || []).some((_, i) => h[L.id + ':' + i] > 0);
  }
  /* P.g'yi hazırlar; eski sürümden gelen ilerlemeyi XP'ye çevirir. Kaydetmez. */
  function G(P) {
    if (!P.g) {
      const g = (P.g = {
        xp: 0,
        days: {},
        st: {},
        tries: {},
        sol: {},
        srs: {},
        zor: {},
        seen: {},
        ok: {},
        best: {},
        skin: {},
        daily: null,
        mute: false,
        tour: 0,
      });
      const t = dnum(today());
      LS().forEach((L, i) => {
        if (!P.done || !P.done[L.id]) return;
        const clean = !hintsUsed(P, L);
        g.st[L.id] = clean ? 3 : 1;
        g.xp += base(L) + (L.steps ? L.steps.length * 15 : 0) + (clean ? Math.round(base(L) / 2) : 0);
        if (!L.boss && root.QUIZ[L.id]) g.srs[L.id] = { b: 0, t: t + (i % 5) };
        const day = dstr(new Date(P.done[L.id]));
        if (/^\d{4}/.test(day)) g.days[day] = (g.days[day] || 0) + base(L);
      });
    }
    if (!P.g.v2) {
      /* yürüme adımı artık hazır geliyor: yarım kalmış derslerde adım numaraları bir kayar */
      P.g.v2 = 1;
      for (const id of ['zipla', 'duvar', 'hasar', 'ates', 'kamera', 'dusman', 'toplama']) {
        for (const k of ['step', 'xs']) if (P[k] && P[k][id]) P[k][id]--;
        for (let i = 0, h = P.hints || {}; i < 7; i++) {
          const a = h[id + ':' + (i + 1)];
          if (a) h[id + ':' + i] = a;
          else delete h[id + ':' + i];
        }
      }
    }
    return P.g;
  }
  const need = l => 40 * (l - 1) * l;
  function level(xp) {
    let l = 1;
    while (xp >= need(l + 1)) l++;
    return { l, from: need(l), to: need(l + 1), p: (xp - need(l)) / (need(l + 1) - need(l)) };
  }
  const RANKS = [
    [1, 'Çırak'],
    [3, 'Betikçi'],
    [5, 'Hata Avcısı'],
    [7, 'Mekanik Ustası'],
    [9, 'Bölüm Tasarımcısı'],
    [12, 'Oyun Mimarı'],
  ];
  const rank = l => RANKS.filter(r => r[0] <= l).pop()[1];
  function addXp(P, n) {
    const g = G(P),
      a = level(g.xp).l;
    g.xp += n;
    const d = today();
    g.days[d] = (g.days[d] || 0) + n;
    const b = level(g.xp).l;
    return { n, up: b > a ? b : 0 };
  }

  /* Seri: üst üste çalışılan günler. 7 günde bir kez tek günlük boşluk affedilir. Bugün henüz çalışılmadıysa seri bozulmaz. */
  function streak(days, now) {
    const t = dnum(now || today()),
      on = n => (days[nstr(n)] || 0) > 0;
    let n = 0,
      d = t,
      lastSkip = Infinity,
      pending = 0;
    if (!on(d)) d--;
    for (;;) {
      if (on(d)) {
        n++;
        pending = 0;
        d--;
        continue;
      }
      if (!n && d < t - 2) break;
      if (!pending && lastSkip - d >= 7 && on(d - 1)) {
        pending = 1;
        lastSkip = d;
        d--;
        continue;
      }
      break;
    }
    return { n, today: on(t), hak: !(lastSkip <= t && t - lastSkip < 7) };
  }

  /* ---------- ders bitirme ---------- */
  const BOX = [1, 3, 7, 21, 60];
  function finish(P, L) {
    const g = G(P),
      first = !P.done[L.id],
      items0 = unlocked(P).map(i => i.id),
      clean = !hintsUsed(P, L) && !g.sol[L.id],
      tries = g.tries[L.id] || 1;
    let xp = 0;
    const why = [];
    if (!L.extra && (first || LS().every(l => P.done[l.id]))) g.bitir = today();
    const add = (n, t) => {
      if (n > 0) {
        xp += n;
        why.push([t, n]);
      }
    };
    const old = g.st[L.id] || 0;
    let st = old | 1;
    if (clean) st |= 2;
    /* üçüncü yıldız: boss ve boş sayfada plan yazmak, ara görevde ipucusuz çözmek. Çalıştırma sayısına bakılmaz, çok denemek iyidir. */
    const planli = ((P.plan || {})[L.id] || '').split('\n').filter(x => x.trim()).length > 1;
    if (L.bos && L.bos.ara ? clean : (L.boss || L.bos) && planli) st |= 4;
    if (first) {
      add(
        g.sol[L.id] ? Math.round(base(L) / 2) : base(L),
        L.boss ? 'Boss yenildi' : L.zor ? 'Zor hâl tamam' : 'Ders tamam',
      );
      if (tries === 1 && clean && !L.steps) add(Math.round(base(L) / 4), 'İlk denemede');
    }
    if (!L.extra) {
      if (st & 2 && !(old & 2)) add(Math.round(base(L) / 2), 'İpucusuz');
      if (L.plan && st & 4 && !(old & 4)) add(L.boss ? 20 : 15, 'Planını yazdın');
      g.st[L.id] = st;
    }
    P.done[L.id] = P.done[L.id] || Date.now();
    if (first && !L.boss && !L.extra && root.QUIZ[L.id]) {
      const n = (L.steps || [0]).length,
        b = clean && tries <= n + 2 ? 1 : 0;
      g.srs[L.id] = { b, t: dnum(today()) + BOX[b] };
      if (!clean || tries > n * 2 + 3) g.zor[L.id] = (g.zor[L.id] || 0) + 1;
    }
    const r = xp ? addXp(P, xp) : { n: 0, up: 0 };
    return {
      first,
      xp,
      why,
      up: r.up,
      st: g.st[L.id] || 0,
      yeni: L.extra ? [] : unlocked(P).filter(i => !items0.includes(i.id)),
    };
  }
  const stars = (P, id) => {
    const m = G(P).st[id] || 0;
    return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
  };
  /* Bir konunun sorusu: ilk soru dersin kendisinde, gerisi QUIZEK'te. Her cevaptan sonra sıradakine geçilir, hepsi bitince başa döner. */
  /* s: kavram sorusu, concepts.js'ten */
  const cesit = (id, tp) =>
    tp === 's' ? [root.KAVRAM[id].soru] : [root.QUIZ[id][tp], ...(((root.QUIZEK || {})[id] || {})[tp] || [])];
  const soru = (P, id, tp) => {
    const c = cesit(id, tp),
      i = (((G(P).cs || {})[id + tp] || 0) + (tp === 'k' && c.length > 1 ? 1 : 0)) % c.length;
    /* k: ilki bonus görevin sorusu */ return { q: c[i], i, n: c.length };
  };
  const ilerlet = (P, id, tp) => {
    const g = G(P);
    g.cs = g.cs || {};
    g.cs[id + tp] = (g.cs[id + tp] || 0) + 1;
  };
  function bonus(P, id) {
    const g = G(P),
      n = (g.st[id] || 0) & 4 ? 0 : 15;
    g.st[id] = (g.st[id] || 0) | 4;
    return n ? Object.assign(addXp(P, n), { first: true }) : { n: 0, up: 0 };
  }

  /* ---------- tekrar ve günlük görev ---------- */
  const pool = P => LS().filter(l => !l.boss && P.done[l.id] && root.QUIZ[l.id]);
  const due = P => {
    const g = G(P),
      t = dnum(today());
    return pool(P)
      .filter(l => g.srs[l.id] && g.srs[l.id].t <= t)
      .sort((a, b) => g.srs[a.id].t - g.srs[b.id].t);
  };
  /* Bir konu sorusu cevaplandı. first: ilk denemede doğru mu, zorla: üç ya da daha çok yanlış denemeden sonra çözüldü (puan kesilmez).
   srs[konu] = { b: kaçıncı aralık, t: sıradaki gün, c: cevap anı, e: konu ne kadar zorladı (0-3, aralığı kısaltır),
     n: üst üste temiz cevap, z: e'nin, y: b'nin yanlış yüzünden en son değiştiği gün (günde bir kez), m: yanlış yapılan soru türü }
   Yanlışta konu ertesi gün gelir ve iki aralık geri gider ("Yeni durum" sorusunda bir). Zamanı gelmeden verilen doğru cevap bir şeyi değiştirmez. */
  const ara = s => Math.max(1, Math.round(BOX[Math.min(s.b, 4)] * [1, 0.8, 0.6, 0.45][s.e || 0]));
  function answer(P, id, type, first, zorla) {
    const g = G(P),
      s = g.srs[id],
      t = dnum(today()),
      geldi = s && s.t <= t;
    g.seen[id + type] = t;
    ilerlet(P, id, type);
    if (!first) g.zor[id] = (g.zor[id] || 0) + 1;
    if (!s || (first && !geldi)) return;
    s.c = Date.now();
    if (first && !zorla) {
      s.b = Math.min(4, s.b + 1);
      s.n = (s.n || 0) + 1;
      delete s.m;
      if (g.zor[id]) g.zor[id]--;
      if (s.n >= 2) {
        s.n = 0;
        if (s.e) s.e--;
      }
      s.t = t + ara(s);
      return;
    }
    s.n = 0;
    if (s.z !== t) {
      s.z = t;
      s.e = Math.min(3, (s.e || 0) + 1);
    }
    if (first) {
      s.t = t + Math.min(3, ara(s));
      return;
    }
    if (s.y !== t) {
      s.y = t;
      s.b = Math.max(0, s.b - (type === 'y' ? 1 : 2));
    }
    s.m = type;
    s.t = t + 1;
  }
  /* Tekrarda sıradaki soru türü: yanlış yapılan tür başka bir sorusu varsa yine gelir, yoksa soruları en az görülmüş tür.
   Konu bir haftadır biliniyorsa yeni türler de sırayla katılır: y (Yeni durum), b (Kodu boz), d (Bul ve düzelt). d telefonda uzun sürer, duzeltYok ile atlanır. */
  function tur(P, id, duzeltYok) {
    const g = G(P),
      cs = g.cs || {},
      s = g.srs[id] || {},
      YENI = { y: 'YENIDURUM', b: 'BOZ', d: 'DUZELT' },
      soruSay = x => (YENI[x] || x === 's' ? 1 : cesit(id, x).length);
    if (s.m && !YENI[s.m] && soruSay(s.m) > 1) return s.m;
    const T = [...(s.b >= 2 ? 'ybd' : ''), ...((root.KAVRAM || {})[id] ? 'schk' : 'chk')].filter(
      x => !YENI[x] || ((root[YENI[x]] || {})[id] && !(x === 'd' && duzeltYok)),
    );
    const kac = x => (cs[id + x] || 0) / soruSay(x);
    return T.sort((a, b) => kac(a) - kac(b))[0];
  }
  function daily(P) {
    const g = G(P),
      d = today();
    if (g.daily && g.daily.d === d) return g.daily;
    const ls = pool(P);
    if (!ls.length) return null;
    const dd = due(P).map(l => l.id),
      used = new Set();
    const h = s => {
      let x = 7;
      for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
      return x % 997;
    };
    const q = ['h', 'c', 'k'].map(tp => {
      const r = ls
        .slice()
        .sort(
          (a, b) =>
            used.has(a.id) - used.has(b.id) ||
            dd.includes(b.id) - dd.includes(a.id) ||
            (g.seen[a.id + tp] || 0) - (g.seen[b.id + tp] || 0) ||
            h(d + a.id) - h(d + b.id),
        )[0];
      used.add(r.id);
      return [tp, r.id];
    });
    return (g.daily = { d, q, ok: [] });
  }
  function dailyDone(P, i) {
    const g = G(P),
      D = g.daily;
    if (!D || D.ok.includes(i)) return null;
    D.ok.push(i);
    return D.ok.length === 3 ? addXp(P, 20) : null;
  }

  /* ---------- koleksiyon ---------- */
  const D = id => P => !!P.done[id];
  const ITEMS = [
    { id: 'kirmizi', slot: 'renk', ad: 'Yeşil', nasil: 'Başlangıç', c: ['#2fb183', '#1c7a56'], k: ['c', 0, 1] },
    {
      id: 'mavi',
      slot: 'renk',
      ad: 'Mavi',
      nasil: "Koca Slime'ı yen",
      ok: D('boss-t'),
      c: ['#3fc0f0', '#1987b8'],
      k: ['c', 2, 1],
    },
    {
      id: 'yesil',
      slot: 'renk',
      ad: 'Pembe',
      nasil: "Sandık Canavarı'nı yen",
      ok: D('boss-k'),
      c: ['#ffb3c4', '#e0728c'],
      k: ['c', 4, 1],
    },
    {
      id: 'efsane',
      slot: 'renk',
      ad: 'Sarı',
      nasil: "Oyunum'daki bir sandıktan efsane çıkar",
      ok: P => G(P).efsane > 0,
      c: ['#ffc93c', '#d99a0b'],
      k: ['c', 6, 1],
    },
    {
      id: 'mor',
      slot: 'renk',
      ad: 'Bej',
      nasil: "Labirent Golemi'ni yen",
      ok: D('boss-a'),
      c: ['#eac9a0', '#b98a58'],
      k: ['c', 9, 1],
    },
    {
      id: 'kanat',
      slot: 'renk',
      ad: 'Hayalet',
      nasil: 'Zıplama dersini bitir',
      ok: D('zipla'),
      c: ['#dfe5f0', '#a9b2c8'],
      k: ['d', 121, 0, 1],
    },
    {
      id: 'pelerin',
      slot: 'renk',
      ad: 'Büyücü',
      nasil: 'Duvar zıplaması dersini bitir',
      ok: D('duvar'),
      c: ['#a85bb8', '#73357f'],
      k: ['d', 84, 0, 1],
    },
    {
      id: 'migfer',
      slot: 'renk',
      ad: 'Şövalye',
      nasil: 'Hasar dersini bitir',
      ok: D('hasar'),
      c: ['#a9b2c8', '#6d7896'],
      k: ['d', 96, 0, 1],
    },
    {
      id: 'boynuz',
      slot: 'renk',
      ad: 'Viking',
      nasil: "Çelik Muhafız'ı yen",
      ok: D('boss-m'),
      c: ['#d8dbe6', '#c77b4a'],
      k: ['d', 87, 0, 1],
    },
    {
      id: 'tac',
      slot: 'renk',
      ad: 'Prenses',
      nasil: "Mağara Kaçışı'nı bitir",
      ok: D('final'),
      c: ['#c77b4a', '#a85bb8'],
      k: ['d', 99, 0, 1],
    },
    { id: 'izyok', slot: 'iz', ad: 'İz yok', nasil: 'Başlangıç' },
    { id: 'toz', slot: 'iz', ad: 'Yıldız tozu', nasil: 'Yürüme dersini bitir', ok: D('yuru') },
    { id: 'simsek', slot: 'iz', ad: 'Şimşek izi', nasil: 'Dash dersini bitir', ok: D('dash') },
    { id: 'isik', slot: 'mermi', ad: 'Çark', nasil: 'Başlangıç' },
    { id: 'alev', slot: 'mermi', ad: 'Testere', nasil: 'Mermi dersini bitir', ok: D('ates') },
    { id: 'altin', slot: 'para', ad: 'Altın', nasil: 'Başlangıç' },
    { id: 'elmas', slot: 'para', ad: 'Elmas', nasil: 'Toplama dersini bitir', ok: D('toplama') },
    { id: 'slime', slot: 'dusman', ad: 'Slime', nasil: 'Başlangıç' },
    { id: 'yarasa', slot: 'dusman', ad: 'Yarasa', nasil: 'Düşman dersini bitir', ok: D('dusman') },
    { id: 'gunduz', slot: 'tema', ad: 'Gündüz', nasil: 'Başlangıç' },
    { id: 'gece', slot: 'tema', ad: 'Gece', nasil: 'Kamera dersini bitir', ok: D('kamera') },
    { id: 'magara', slot: 'tema', ad: 'Mağara', nasil: 'Zindan dersini bitir', ok: D('zindan') },
    { id: 'col', slot: 'tema', ad: 'Çöl', nasil: '7 günlük seri yap', ok: P => !!G(P).seri7 },
  ];
  const SLOTS = { renk: 'Karakter', iz: 'İz', mermi: 'Mermi', para: 'Para', dusman: 'Düşman', tema: 'Tema' };
  function unlocked(P) {
    const g = G(P);
    if (!g.seri7 && streak(g.days).n >= 7) g.seri7 = 1;
    return ITEMS.filter(i => !i.ok || i.ok(P));
  }
  function skin(P) {
    const g = G(P),
      un = unlocked(P),
      o = {};
    for (const s in SLOTS) o[s] = un.find(i => i.slot === s && i.id === g.skin[s]) || ITEMS.find(i => i.slot === s);
    return o;
  }

  /* ---------- bulut ile birleştirme: yeni olan temel alınır, kazanılmış hiçbir şey kaybolmaz ---------- */
  /* A/B denemeleri. acik[ders]: saklanan A ({ s: kod ya da null, t }), kayit: biten denemeler. XP vermez, yıldızı ve tekrarı etkilemez. */
  const DENEY_TAVAN = 60;
  const deney = P => {
    const d = (P.deney = P.deney || {});
    d.acik = d.acik || {};
    d.kayit = d.kayit || [];
    return d;
  };
  const deneyA = (P, id, s) => {
    const d = deney(P);
    if (s !== undefined) d.acik[id] = { s, t: Date.now() };
    return (d.acik[id] || {}).s || null;
  };
  function deneyYaz(P, k) {
    const d = deney(P),
      t = Date.now(),
      r = Object.assign({ id: t.toString(36) + Math.random().toString(36).slice(2, 6), t, u: t }, k);
    d.kayit.push(r);
    d.kayit = d.kayit.slice(-DENEY_TAVAN);
    return r;
  }
  function deneyNot(P, id, not) {
    const r = deney(P).kayit.find(x => x.id === id);
    if (r) {
      r.not = not;
      r.u = Date.now();
    }
  }
  function deneyBirles(a, b) {
    a = a || {};
    b = b || {};
    const acik = Object.assign({}, a.acik),
      m = new Map();
    for (const k in b.acik || {}) if (!acik[k] || b.acik[k].t > acik[k].t) acik[k] = b.acik[k];
    for (const r of [...(a.kayit || []), ...(b.kayit || [])]) if (!m.has(r.id) || r.u > m.get(r.id).u) m.set(r.id, r);
    return { acik, kayit: [...m.values()].sort((x, y) => x.t - y.t).slice(-DENEY_TAVAN) };
  }
  /* Dışarıdan gelen kaydı (yedek, bulut, bu cihaz) alan alan süzer: biçimi bozuk olan atılır, kalanı durur. Bilinmeyen alana dokunulmaz ama metni HTML'e girmez. */
  const sayi = x => typeof x === 'number' && Math.abs(x) <= 8.64e15,
    /* tarih olarak da geçerli en büyük sayı */ tam = (x, en) => Number.isInteger(x) && x >= 0 && x <= en,
    metin = x => typeof x === 'string',
    nesne = x => !!x && typeof x === 'object' && !Array.isArray(x),
    sayili = x => nesne(x) && Object.values(x).every(v => v === null || typeof v === 'boolean' || sayi(v));
  const EKSTRA = x =>
    nesne(x) &&
    /^[\w-]+$/.test(x.id) &&
    /^[\w-]+$/.test(x.parent) &&
    ['title', 'gorevText', 'starter', 'cozum'].every(k => metin(x[k])) &&
    Array.isArray(x.tests) &&
    x.tests.length > 0 &&
    x.tests.every(t => nesne(t) && metin(t.eq) && (metin(t.ex) || metin(t.run))) &&
    Array.isArray(x.hints) &&
    x.hints.every(metin) &&
    LS().some(l => l.id === x.parent);
  /* Yedekteki alıştırma yalnızca bilinen alanlarıyla alınır. Geri kalanı (zor, gorev, steps, konu...) derslerde HTML olarak basılıyor, dışarıdan gelmemeli. */
  const ekstraAl = x => ({
    id: x.id,
    parent: x.parent,
    ch: LS().find(l => l.id === x.parent).ch,
    extra: true,
    title: x.title,
    gorevText: x.gorevText,
    starter: x.starter,
    cozum: x.cozum,
    tests: x.tests.map(t => (metin(t.run) ? { run: t.run, eq: t.eq } : { ex: t.ex, eq: t.eq })),
    hints: x.hints.slice(),
    ozetText: String(x.ozetText || ''),
  });
  const ALAN = {
    done: sayi,
    code: metin,
    hints: x => tam(x, 50),
    step: x => tam(x, 50),
    xs: x => tam(x, 50),
    yine: sayi,
    bil: sayi,
    nas: x => tam(x, 50) && x > 0,
    bas: sayi,
    geri: x => nesne(x) && tam(x.a, 50) && tam(x.s, 50) && tam(x.y, 1),
    eski: metin,
    plan: metin,
    kiyas: sayili,
    bedel: sayili,
    dosya: sayili,
    proje: x => Array.isArray(x) && x.length === 2 && x.every(sayi),
    extra: a => Array.isArray(a) && a.every(EKSTRA),
  };
  const ALANG = {
    days: x => sayi(x) && x >= 0 && x <= 1e6,
    st: sayi,
    tries: sayi,
    sol: sayi,
    zor: sayi,
    seen: sayi,
    best: sayi,
    cs: sayi,
    pr: sayi,
    rek: sayi,
    kapali: sayi,
    ok: metin,
    skin: metin,
    srs: x => nesne(x) && tam(x.b, 4) && tam(x.t, 1e5) && (x.c === undefined || sayi(x.c)),
    iz: x => nesne(x) && sayi(x.t) && metin(x.s),
  };
  function suz(o, alan, sart) {
    for (const k in alan) {
      if (o[k] === undefined) continue;
      if (!nesne(o[k])) {
        delete o[k];
        continue;
      }
      for (const id of Object.keys(o[k])) if (!/^[^<>"'&]*$/.test(id) || !alan[k](o[k][id])) delete o[k][id];
    }
    for (const k of sart) if (!o[k]) o[k] = {};
  }
  function temizle(P) {
    if (!nesne(P)) return null;
    if (root.dersTasi) root.dersTasi(P);
    for (const id of Object.keys(nesne(P.extra) ? P.extra : {}))
      if (Array.isArray(P.extra[id])) P.extra[id] = P.extra[id].filter(EKSTRA).map(ekstraAl);
    suz(P, ALAN, ['done', 'code', 'hints', 'extra', 'step']);
    if (!sayi(P.t)) P.t = 0;
    if (!metin(P.last)) P.last = null;
    if (P.sifir !== undefined && !(sayi(P.sifir) && P.sifir > 0)) delete P.sifir;
    if (P.oda && !(nesne(P.oda) && metin(P.oda.s) && sayi(P.oda.t))) delete P.oda;
    if (P.soz && !(nesne(P.soz) && metin(P.soz.s) && sayi(P.soz.t))) delete P.soz;
    if (P.deney !== undefined) {
      if (!nesne(P.deney)) delete P.deney;
      else {
        const d = P.deney;
        if (!nesne(d.acik)) d.acik = {};
        for (const k of Object.keys(d.acik))
          if (!nesne(d.acik[k]) || !sayi(d.acik[k].t) || !(d.acik[k].s === null || metin(d.acik[k].s)))
            delete d.acik[k];
        d.kayit = (Array.isArray(d.kayit) ? d.kayit : []).filter(
          r =>
            nesne(r) &&
            /^[\w-]+$/.test(r.id) &&
            metin(r.ders) &&
            sayi(r.t) &&
            sayi(r.u) &&
            ['tuttu', 'kac'].every(k => r[k] === undefined || sayi(r[k])) &&
            ['ne', 'not'].every(k => r[k] === undefined || metin(r[k])),
        );
      }
    }
    if (P.g !== undefined) {
      if (!nesne(P.g)) delete P.g;
      else {
        const g = P.g;
        suz(g, ALANG, ['days', 'st', 'tries', 'sol', 'srs', 'zor', 'seen', 'ok', 'best', 'skin']);
        for (const s of Object.values(g.srs))
          for (const [k, ok] of [
            ['e', x => tam(x, 3)],
            ['n', x => tam(x, 1)],
            ['z', x => tam(x, 1e5)],
            ['y', x => tam(x, 1e5)],
            ['m', x => 'schkybd'.includes(x) && x.length === 1],
          ])
            if (s[k] !== undefined && !((k !== 'm' || metin(s[k])) && ok(s[k]))) delete s[k];
        /* 27 Aralık 2026'ya kadar 60 günlük aralığa geçen konunun kaydı açılışta siliniyordu. Kaydı olmayan biten konu, dersin bitişinden 91 gün sonra (1 + 3 + 7 + 21 + 60 günde bir) sorulur. */
        for (const l of pool(P))
          if (!g.srs[l.id]) {
            const t = dnum(dstr(new Date(P.done[l.id]))) + 91;
            g.srs[l.id] = { b: 3, t: tam(t, 1e5) ? t : dnum(today()) };
          }
        for (const d of Object.keys(g.days)) if (!/^\d{4}-\d\d-\d\d$/.test(d)) delete g.days[d];
        if (!sayi(g.xp) || g.xp < 0 || g.xp > 1e7) g.xp = Object.values(g.days).reduce((a, b) => a + b, 0);
        const D = g.daily;
        if (
          D &&
          !(
            nesne(D) &&
            metin(D.d) &&
            Array.isArray(D.ok) &&
            D.ok.every(sayi) &&
            Array.isArray(D.q) &&
            D.q.length === 3 &&
            D.q.every(q => Array.isArray(q) && ['h', 'c', 'k'].includes(q[0]) && root.QUIZ[q[1]])
          )
        )
          g.daily = null;
        for (const k of ['efsane', 'sandik', 'tour', 'zorSoz']) if (g[k] !== undefined && !sayi(g[k])) delete g[k];
        for (const k of ['ses', 'efekt', 'sandikac', 'tek']) if (g[k] !== undefined && !metin(g[k])) delete g[k];
        if (g.titre !== undefined && g.titre !== 0) delete g.titre;
      }
    }
    return P;
  }
  /* yalnız ötekinde biten derslerin XP'si: iki cihazda ayrı dersler bittiyse toplam eksik kalmasın */
  function eksikXp(P, o) {
    return LS().reduce((n, L) => {
      if (!o.done[L.id] || P.done[L.id]) return n;
      const s = (o.g && o.g.st[L.id]) || 0,
        c = !!(o.g && o.g.sol[L.id]);
      return (
        n +
        (c ? Math.round(base(L) / 2) : base(L)) +
        (L.steps ? (L.steps.length - 1) * 15 : 0) +
        (s & 2 ? Math.round(base(L) / 2) + (!L.steps && (o.g.tries[L.id] || 1) === 1 ? Math.round(base(L) / 4) : 0) : 0)
      );
    }, 0);
  }
  /* sekme: aynı cihazdaki iki sekme birleşiyor, kod farkı "Önceki kodum"a yazılmaz */
  function merge(a, b, aNewer, sekme) {
    const x = JSON.parse(JSON.stringify(aNewer ? a : b)),
      y = JSON.parse(JSON.stringify(aNewer ? b : a));
    const ek = a.g && b.g ? [eksikXp(a, b), eksikXp(b, a)] : [0, 0],
      xp = !a.g || !b.g ? 0 : ek[0] && ek[1] ? Math.max(a.g.xp + ek[0], b.g.xp + ek[1]) : Math.max(a.g.xp, b.g.xp);
    /* bas: dersin en son sıfırlandığı an (':i' ipuçlarıyla birlikte). Sıfırlamadan habersiz kayıt eski adımı ve ipuçlarını geri getirmesin. */
    for (const [yeni, eski] of [
      [x, y],
      [y, x],
    ])
      for (const k in yeni.bas || {})
        if (yeni.bas[k] > ((eski.bas || {})[k] || 0)) {
          const id = k.replace(/:i$/, '');
          if (id === k) {
            delete (eski.step || {})[id];
            continue;
          }
          for (const i of Object.keys(eski.hints || {})) if (i === id || i.startsWith(id + ':')) delete eski.hints[i];
          if (eski.g) for (const o of [eski.g.tries, eski.g.sol]) if (o) delete o[id];
        }
    if (x.bas || y.bas) {
      x.bas = Object.assign({}, x.bas);
      for (const k in y.bas || {}) x.bas[k] = Math.max(x.bas[k] || 0, y.bas[k]);
    }
    for (const k of ['done', 'code', 'hints', 'extra', 'step', 'plan', 'bil', 'kiyas', 'bedel', 'dosya', 'eski'])
      if (x[k] || y[k]) x[k] = Object.assign({}, y[k], x[k]);
    /* aynı dersin iki farklı kodu: yenisi editöre, ötekisi "Önceki kodum"a */
    if (!sekme)
      for (const id in y.code || {})
        if (x.code[id] !== y.code[id] && !(x.eski || {})[id]) {
          const L = LS().find(l => l.id === id);
          if (L && y.code[id].trim() !== (L.starter || '').trim()) (x.eski = x.eski || {})[id] = y.code[id];
        }
    for (const id in y.extra || {}) {
      const v = new Set(x.extra[id].map(e => e.id));
      x.extra[id] = y.extra[id]
        .filter(e => !v.has(e.id))
        .concat(x.extra[id])
        .sort((p, q) => (parseInt(p.id.slice(1), 36) || 0) - (parseInt(q.id.slice(1), 36) || 0))
        .slice(-8);
    }
    for (const id in y.step || {}) x.step[id] = Math.max(x.step[id] || 0, y.step[id]);
    if (x.proje || y.proje) {
      x.proje = Object.assign({}, x.proje);
      for (const k in y.proje || {}) if (!x.proje[k] || y.proje[k][1] > x.proje[k][1]) x.proje[k] = y.proje[k];
    }
    x.xs = Object.assign({}, y.xs, x.xs);
    for (const id in y.xs || {}) x.xs[id] = Math.max(x.xs[id] || 0, y.xs[id]);
    if (y.oda && (!x.oda || y.oda.t > x.oda.t)) x.oda = y.oda;
    if (y.soz && (!x.soz || y.soz.t > x.soz.t)) x.soz = y.soz;
    if (x.deney || y.deney) x.deney = deneyBirles(x.deney, y.deney);
    if (y.g && !x.g) x.g = y.g;
    else if (y.g && x.g) {
      const g = x.g,
        h = y.g;
      g.xp = xp;
      for (const d in h.days) g.days[d] = Math.max(g.days[d] || 0, h.days[d]);
      for (const id in h.st) g.st[id] = (g.st[id] || 0) | h.st[id];
      for (const k in h.pr || {}) {
        g.pr = g.pr || {};
        g.pr[k] = (g.pr[k] || 0) | h.pr[k];
      }
      for (const k in h.cs || {}) {
        g.cs = g.cs || {};
        g.cs[k] = Math.max(g.cs[k] || 0, h.cs[k]);
      }
      for (const k of ['tries', 'sol', 'zor', 'seen', 'ok', 'skin']) g[k] = Object.assign({}, h[k], g[k]);
      /* tekrar zamanı: son cevaplanan kazanır (c: cevap anı) */
      for (const id in h.srs)
        if (
          !g.srs[id] ||
          (h.srs[id].c || 0) - (g.srs[id].c || 0) > 0 ||
          ((h.srs[id].c || 0) === (g.srs[id].c || 0) && h.srs[id].t > g.srs[id].t)
        )
          g.srs[id] = h.srs[id];
      for (const k in h.best) g.best[k] = g.best[k] ? Math.min(g.best[k], h.best[k]) : h.best[k];
      /* Oyunum: açık/kapalı seçimleri yeni olandan, rekorlar iyi olandan */
      if (g.kapali || h.kapali) g.kapali = Object.assign({}, h.kapali, g.kapali);
      for (const k in h.iz || {}) {
        g.iz = g.iz || {};
        if (!g.iz[k] || h.iz[k].t < g.iz[k].t) g.iz[k] = h.iz[k];
      }
      for (const k in h.rek || {}) {
        g.rek = g.rek || {};
        g.rek[k] = Math.max(g.rek[k] || 0, h.rek[k]);
      }
      for (const k of ['efsane', 'sandik']) if (h[k]) g[k] = Math.max(g[k] || 0, h[k]);
      g.tour = g.tour || h.tour;
      if (h.zorSoz) g.zorSoz = 1;
      g.seri7 = g.seri7 || h.seri7;
      if (
        h.daily &&
        (!g.daily || h.daily.d > g.daily.d || (h.daily.d === g.daily.d && h.daily.ok.length > g.daily.ok.length))
      )
        g.daily = h.daily;
    }
    x.t = Math.max(a.t || 0, b.t || 0);
    if (a.sifir || b.sifir) x.sifir = Math.max(a.sifir || 0, b.sifir || 0);
    return x;
  }
  /* Ayarlar'daki "İlerlemeyi sıfırla": boş bir kayıt verir, yalnızca ayarlar kalır.
     sifir: sıfırlama anı. Sıfırlamadan habersiz bir sekme eski ilerlemeyi geri getirmesin. */
  function sifirla(P, simdi) {
    const y = { v: 1, done: {}, code: {}, hints: {}, extra: {}, step: {}, last: null, t: simdi, sifir: simdi },
      g = G(P),
      h = G(y);
    if (P.ad) y.ad = P.ad;
    for (const k of ['mute', 'ses', 'efekt', 'titre', 'tour']) if (g[k] !== undefined) h[k] = g[k];
    return y;
  }
  /* Kendiliğinden birleşen iki kayıttan biri daha sonra sıfırlandıysa yalnızca o geçerlidir, değilse null */
  const sifirli = (a, b) => ((a.sifir || 0) === (b.sifir || 0) ? null : (a.sifir || 0) > (b.sifir || 0) ? a : b);

  /* ---------- Kendi oyunun: ayrı derslerde yazılmış betikleri tek karakterde çalıştırır ----------
   Her betik kendi Sim'inde aynı durumdan bir kare ilerler; o karede kontrol kimdeyse (geri tepme > dash > duvar > zıplama)
   onun sonucu karaktere yazılır. */
  const val = (s, n) => {
    const v = s && s.has(n) ? s.get(n) : null;
    return typeof v === 'number' || v instanceof GD.F ? GD.num(v) : 0;
  };
  const OWN = {
    health: 'hasar',
    MAX_HEALTH: 'hasar',
    invincible: 'hasar',
    take_damage: 'hasar',
    bullets: 'ates',
    bullet_hit: 'ates',
    facing: 'ates',
    update_enemy: 'dusman',
    coin_collected: 'toplama',
    score: 'toplama',
    combo: 'toplama',
    update_camera: 'kamera',
    SPEED: 'zipla',
  };
  const CEKIRDEK = ['zipla', 'dash', 'duvar', 'toplama', 'hasar', 'ates', 'dusman', 'kamera'];
  /* Oyuna bir şey ekleyen her ders ve eklediği şey. Anahtar sırası ders sırasıdır; listeler ve kazanma ekranı buradan okur. */
  const EKLER = {
    zipla: 'Oyunum: Çayır bölümü artık senin kodunla çalışıyor.',
    dash: 'Oyunum: dash ve Uçurum bölümü.',
    duvar: 'Oyunum: duvar zıplaması ve Kule bölümü.',
    toplama: 'Oyunum: puan ve kombo.',
    hasar: 'Oyunum: can ve Dikenli Geçit bölümü.',
    ates: 'Oyunum: ateş etme.',
    dusman: 'Oyunum: devriye gezip kovalayan düşmanlar ve Av bölümü.',
    kamera: 'Oyunum: takip kamerası. Bütün mekanikler tamamsa Büyük Kaçış da açılır.',
    ziphis: 'Zıplama, seçtiğin yükseklik ve süreyle hesaplanır.',
    esneme: 'Karakter zıplarken uzar, inince ezilir.',
    vurus: 'Mermi isabet edince oyun kısacık donar.',
    travma: 'Hasarda ve sert inişte ekran sarsılır.',
    butce: 'Efektler bir bütçeden dağıtılır, üst üste binmez.',
    kaynak: 'Yeni düşmanlar: üç canlı Taş ve Elit Slime.',
    'boss-s': 'Hız iksirleri.',
    sahneuret: 'Av ve Büyük Kaçış bölümlerinde slime yuvası.',
    arayuz: 'Can çubuğu ve duraklatma menüsü.',
    'boss-g': 'Altın Koşusu bölümü: süre bitmeden bütün altınları topla.',
    bfs: 'Av ve Büyük Kaçış bölümlerinde yol bulup kovalayan bir gölge.',
    astar: 'Fenerler. Gölge ışığın çevresinden dolaşır.',
    zindan: 'Mağara bölümü. Harita her seferinde yeniden üretilir.',
    koni: 'Düşmanlar sadece baktıkları yeri görür.',
    ganimet: 'Bölümlerde sandıklar.',
    komut: '"Geri al" düğmesi: son güvenli yere dönersin, deneme başına üç hak.',
    kayit: 'En iyi turunla yarışan bir hayalet.',
    dalga: 'Arena bölümü: dalga dalga düşman.',
    'boss-r': 'Zor mod ve süre tablosu: tek can, hızlı düşmanlar.',
    final: "Çizdiğin seviye Oyunum'da bir bölüm olur.",
  };
  const MODS = Object.keys(EKLER);
  /* Zıplama dersine kadar Oyunum'da oynanan sahne: karakter bu derslerden en son bitirilenin koduyla oynar */
  const ILK = {
    uyandir: 'Oyunum: karakterin ilk sahnede yürüyor.',
    paralar: 'Oyunum: paralar puan veriyor.',
    yerde: 'Oyunum: karakterin zıplıyor.',
    firlat: 'Oyunum: para alınca havaya fırlıyorsun.',
  };
  /* Oyun hissi dersleri; bölüm açmayan, listeden kapatılabilen her şey KAPANIR'da */
  const HIS = ['ziphis', 'esneme', 'vurus', 'travma', 'butce'];
  const KAPANIR = [
    ...HIS,
    'kaynak',
    'boss-s',
    'sahneuret',
    'arayuz',
    'bfs',
    'astar',
    'koni',
    'ganimet',
    'komut',
    'kayit',
  ];
  class Koca {
    /* o: { bolum: LEVELS'teki kayıt, zor, bos, kat }. o yoksa yalnızca karakter kurulur, bölüm ekleri kurulmaz. */
    constructor(src, rows, o) {
      this.m = {};
      for (const k of CEKIRDEK)
        if (src[k]) {
          try {
            this.m[k] = new GD.Sim(src[k], { level: rows });
          } catch (e) {
            e.message = '[' + k + '] ' + e.message;
            throw e;
          }
        }
      this.main = this.m.zipla;
      this.body = this.main.body;
      this.level = this.main.level;
      if (this.m.kamera) this.m.kamera.cls.consts.set('LEVEL_SIZE', new GD.V2(this.level.W, this.level.H));
      if (this.m.dusman) this.cls = this.m.dusman.cls;
      else this.cls = this.main.cls;
      const Ek = root.OyunEk; /* game_extras.js */
      this.his = Ek ? new Ek.His(this, src) : null;
      this.oy = Ek && o ? new Ek.Bolum(this, src, o) : null;
    }
    static put(a, b) {
      a.pos = new GD.V2(b.pos.x, b.pos.y);
      a.vel = new GD.V2(b.vel.x, b.vel.y);
      a.floor = b.floor;
      a.wall = b.wall;
      a.ceil = b.ceil;
      a.wallN = b.wallN;
    }
    step(held) {
      const m = this.m,
        B = this.body,
        his = this.his;
      if (his && his.donuk(held)) return;
      const once = { floor: B.floor, vy: B.vel.y };
      if (his) his.once(held);
      for (const k in m) if (m[k] !== this.main && k !== 'dusman') Koca.put(m[k].body, B);
      for (const k in m)
        if (k !== 'dusman') {
          try {
            m[k].step(held);
          } catch (e) {
            e.message = '[' + k + '] ' + e.message;
            throw e;
          }
        }
      let d = this.main;
      if (
        m.duvar &&
        (val(m.duvar, 'lock_left') > 0 || (m.duvar.body.wall && !m.duvar.body.floor && m.duvar.body.vel.y > 0))
      )
        d = m.duvar;
      if (m.dash && val(m.dash, 'dash_time_left') > 0) d = m.dash;
      if (m.hasar && val(m.hasar, 'lock_left') > 0) d = m.hasar;
      if (d !== this.main) Koca.put(B, d.body);
      if (his) his.sonra(once, held);
    }
    own(n) {
      const s = this.m[OWN[n]];
      return s && (s.has(n) || s.hasFn(n)) ? s : null;
    }
    has(n) {
      if (this.his && this.his.var(n)) return true;
      if (n === 'shake') return !!(this.m.hasar || this.m.kamera);
      return !!this.own(n);
    }
    hasFn(n) {
      if (this.his && this.his.olayVar(n)) return true;
      const s = this.own(n);
      return !!s && s.hasFn(n);
    }
    get(n) {
      if (this.his && this.his.var(n)) return this.his.al(n);
      if (n === 'shake') return new GD.F(Math.max(val(this.m.hasar, n), val(this.m.kamera, n)));
      return this.own(n).get(n);
    }
    call(n, a) {
      const s = this.own(n);
      if (this.his) this.his.olay(n, a);
      if (!s) return null;
      if (s.body && s !== this.main) Koca.put(s.body, this.body);
      const r = s.call(n, a);
      if (n === 'take_damage') {
        this.body.vel = new GD.V2(s.body.vel.x, s.body.vel.y);
        if (this.m.dash && this.m.dash.has('dash_time_left')) this.m.dash.set('dash_time_left', new GD.F(0));
      }
      return r;
    }
  }
  function lv(w, h, put) {
    const g = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => (y === 0 || y === h - 1 || x === 0 || x === w - 1 ? '#' : '.')),
    );
    for (const [x, y, s, hh] of put)
      for (let j = 0; j < (hh || 1); j++)
        [...s].forEach((c, i) => {
          if (c !== ' ') g[y + j][x + i] = c;
        });
    return g.map(r => r.join(''));
  }
  const LEVELS = [
    {
      id: 'cayir',
      ad: 'Çayır',
      ders: ['zipla'],
      ek: { iksir: [[16, 10]], sandik: [44, 10] },
      rows: lv(50, 12, [
        [2, 10, 'P'],
        [6, 10, 'C.C'],
        [13, 10, '##'],
        [13, 8, 'CC'],
        [18, 8, '===='],
        [18, 7, 'CC.C'],
        [27, 9, '###', 2],
        [28, 7, 'C'],
        [34, 8, '==='],
        [35, 5, 'C'],
        [39, 10, 'C.C'],
        [47, 10, 'X'],
      ]),
    },
    {
      id: 'ucurum',
      ad: 'Uçurum',
      ders: ['dash'],
      ek: { iksir: [[34, 10]], sandik: [53, 10] },
      rows: lv(62, 12, [
        [2, 10, 'P'],
        [9, 10, '^^^^^^'],
        [12, 7, 'C'],
        [21, 10, 'C'],
        [25, 10, '^^^^^^'],
        [28, 7, 'C'],
        [37, 9, '##', 2],
        [45, 10, '^^^^^^'],
        [47, 6, 'C.C'],
        [54, 10, 'C.C'],
        [59, 10, 'X'],
      ]),
    },
    {
      id: 'kule',
      ad: 'Kule',
      ders: ['duvar'],
      ek: { iksir: [[4, 22]], sandik: [20, 2] },
      rows: lv(26, 24, [
        [2, 22, 'P'],
        [6, 22, 'C'],
        [9, 4, '#', 16],
        [14, 3, '#', 20],
        [14, 3, '###########'],
        [12, 5, '=='],
        [11, 18, 'C'],
        [12, 14, 'C'],
        [11, 10, 'C'],
        [12, 6, 'C'],
        [18, 2, 'C'],
        [23, 2, 'X'],
      ]),
    },
    {
      id: 'diken',
      ad: 'Dikenli Geçit',
      ders: ['hasar'],
      ek: { iksir: [[20, 10]], sandik: [38, 10] },
      rows: lv(60, 12, [
        [2, 10, 'P'],
        [9, 10, '^^'],
        [10, 7, 'C'],
        [16, 10, '^^^'],
        [23, 10, '##'],
        [23, 8, 'C'],
        [28, 10, '^^'],
        [34, 10, '^^^'],
        [35, 7, 'C'],
        [41, 9, '##', 2],
        [46, 10, '^^'],
        [47, 7, 'C'],
        [57, 10, 'X'],
      ]),
    },
    {
      id: 'av',
      ad: 'Av',
      ders: ['ates', 'dusman'],
      ek: {
        iksir: [[26, 10]],
        sandik: [58, 10],
        yuva: [52, 10],
        avci: [44, 3],
        fener: [
          [35, 4],
          [47, 5],
        ],
      },
      rows: lv(66, 12, [
        [2, 10, 'P'],
        [8, 10, 'T'],
        [15, 10, 'E'],
        [22, 10, '##'],
        [22, 8, 'C'],
        [29, 10, 'E'],
        [34, 8, '===='],
        [35, 7, 'T.C'],
        [41, 10, 'E'],
        [47, 9, '##', 2],
        [47, 7, 'C'],
        [55, 10, 'E'],
        [59, 10, 'C'],
        [63, 10, 'X'],
      ]),
    },
    {
      id: 'kacis',
      ad: 'Büyük Kaçış',
      ders: ['dash', 'duvar', 'hasar', 'ates', 'kamera', 'dusman', 'toplama'],
      ek: {
        iksir: [
          [25, 12],
          [70, 12],
        ],
        sandik: [64, 12],
        yuva: [84, 12],
        avci: [66, 4],
        fener: [
          [61, 5],
          [72, 6],
        ],
      },
      rows: lv(112, 14, [
        [2, 12, 'P'],
        [6, 12, 'CCCC'],
        [13, 12, '^^^'],
        [20, 11, '##', 2],
        [20, 9, 'CC'],
        [28, 12, 'E'],
        [35, 12, '^^^^^^'],
        [37, 9, 'C.C'],
        [46, 12, 'T'],
        [50, 12, '##'],
        [52, 11, '##', 2],
        [54, 10, '##', 3],
        [56, 9, '####', 4],
        [57, 7, 'CC'],
        [68, 12, 'E'],
        [75, 12, '^^^^^^'],
        [77, 9, 'CCC'],
        [87, 12, '##'],
        [93, 12, 'E'],
        [98, 12, 'CCCC'],
        [103, 12, '^^'],
        [109, 12, 'X'],
      ]),
    },
    {
      id: 'altin',
      ad: 'Altın Koşusu',
      ders: ['boss-g'],
      tur: 'altin',
      sure: 32,
      rows: lv(40, 14, [
        [19, 12, 'P'],
        [4, 12, 'C'],
        [6, 10, '==='],
        [7, 9, 'C'],
        [2, 7, '==='],
        [3, 6, 'C'],
        [7, 5, '===='],
        [8, 4, 'C'],
        [14, 12, '^^'],
        [15, 8, '==='],
        [16, 7, 'C'],
        [21, 8, '==='],
        [22, 7, 'C'],
        [24, 12, '^^'],
        [27, 5, '===='],
        [28, 4, 'C'],
        [34, 7, '==='],
        [35, 6, 'C'],
        [30, 10, '==='],
        [31, 9, 'C'],
        [36, 12, 'C'],
      ]),
    },
    {
      id: 'magara',
      ad: 'Mağara',
      ders: ['zindan'],
      tur: 'magara',
      rows: lv(20, 12, [
        [2, 10, 'P'],
        [17, 10, 'X'],
      ]),
    },
    {
      id: 'arena',
      ad: 'Arena',
      ders: ['dalga', 'ates', 'dusman', 'hasar'],
      tur: 'arena',
      ek: { iksir: [[15, 6]] },
      rows: lv(30, 12, [
        [14, 10, 'P'],
        [4, 7, '===='],
        [22, 7, '===='],
        [13, 7, '===='],
      ]),
    },
    {
      id: 'benim',
      ad: 'Kendi bölümün',
      ders: ['final'],
      tur: 'benim',
      rows: lv(20, 12, [
        [2, 10, 'P'],
        [17, 10, 'X'],
      ]),
    },
  ];

  const ILK_SAHNE = lv(34, 10, [
    [2, 8, 'P'],
    [6, 8, 'C'],
    [10, 8, 'C'],
    [14, 6, '===='],
    [15, 5, 'CC'],
    [19, 8, 'C'],
    [22, 5, '===='],
    [23, 4, 'CC'],
    [28, 8, 'C'],
    [31, 8, 'C'],
  ]);

  /* ---------- ses ---------- */
  let AC = null,
    muted = () => false;
  function ac() {
    const A = root.AudioContext || root.webkitAudioContext;
    if (!A) return null;
    if (!AC) AC = new A();
    if (AC.state !== 'running') AC.resume();
    return AC;
  }
  function tone(f, at, dur, type, vol, to) {
    const c = AC,
      t = c.currentTime + at,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  /* K.snd: sesler sounds.js'te, takımı oyuncu seçer. K.nota tek düz notadır, ses derslerinin sahneleri kullanır. */
  let takimlar = null,
    takim = () => 'atari';
  const nota = (...a) => {
    if (muted()) return;
    try {
      if (ac()) tone(...a);
    } catch (e) {
      /* ses yok */
    }
  };
  function snd(n, i, k) {
    if (muted()) return;
    try {
      if (!ac()) return;
      takimlar = takimlar || root.Sesler.kur(AC, root.Sesler.masa(AC));
      (takimlar[takim()] || takimlar.atari)[n](i, k);
    } catch (e) {
      /* ses yoksa sessiz devam */
    }
  }

  /* ---------- konfeti ---------- */
  const calm = () => {
    try {
      return matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };
  function confetti(n) {
    if (calm()) return;
    const cv = document.createElement('canvas');
    cv.className = 'konfeti';
    document.body.appendChild(cv);
    const W = (cv.width = innerWidth),
      H = (cv.height = innerHeight),
      c = cv.getContext('2d'),
      col = ['#ffc22e', '#3fc0f0', '#ef5b41', '#2fb183', '#ff8fb0', '#8f7be0'];
    const ps = Array.from({ length: n || 90 }, (_, i) => ({
      x: i % 2 ? 0 : W,
      y: H * 0.65,
      vx: (i % 2 ? 1 : -1) * (2 + Math.random() * 8) * Math.min(1.4, W / 500),
      vy: -7 - Math.random() * 10,
      r: Math.random() * 6,
      s: 5 + Math.random() * 6,
      k: col[i % col.length],
    }));
    let t = 0,
      last = 0;
    const son = performance.now() + 2600,
      sil = () => {
        cv.remove();
        removeEventListener('hashchange', sil);
      };
    addEventListener('hashchange', sil);
    const f = now => {
      const k = last ? Math.min(3, (now - last) / 16.7) : 1;
      last = now;
      t += k;
      c.clearRect(0, 0, W, H);
      c.globalAlpha = Math.max(0, Math.min(1, (130 - t) / 30));
      for (const p of ps) {
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.vy += 0.32 * k;
        p.vx *= Math.pow(0.985, k);
        p.r += 0.14 * k;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.r);
        c.scale(1, Math.cos(p.r * 2));
        c.fillStyle = p.k;
        c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
        c.restore();
      }
      if (t < 130 && now < son && cv.isConnected) requestAnimationFrame(f);
      else sil();
    };
    requestAnimationFrame(f);
  }

  root.KOC = {
    today,
    dnum,
    nstr,
    dstr,
    setToday: s => {
      fixed = s;
    },
    G,
    base,
    level,
    rank,
    RANKS,
    addXp,
    streak,
    finish,
    stars,
    soru,
    ilerlet,
    cesit,
    bonus,
    due,
    answer,
    tur,
    daily,
    dailyDone,
    pool,
    ITEMS,
    SLOTS,
    unlocked,
    skin,
    merge,
    temizle,
    sifirla,
    sifirli,
    deney,
    deneyA,
    deneyYaz,
    deneyNot,
    hintsUsed,
    Koca,
    ILK,
    ILK_SAHNE,
    nota,
    sessiz: () => muted(),
    MODS,
    CEKIRDEK,
    HIS,
    KAPANIR,
    EKLER,
    ekVar: id => !!EKLER[id],
    LEVELS,
    snd,
    setMuted: f => {
      muted = f;
    },
    setSes: f => {
      takim = f;
    },
    unlockAudio: ac,
    confetti,
    calm,
    skinOf: null,
  };
})(typeof window !== 'undefined' ? window : globalThis);
