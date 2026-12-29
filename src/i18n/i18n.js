/* i18n.js — dil altyapısı. Türkçe metin anahtardır; çevirisi olmayan metin Türkçe kalır.
   Arayüz: T`${n}. adım tamam` ya da T('Devam et'). Sözlükte anahtar "{0}. adım tamam" diye durur.
   İçerik: DIL.icerik('LESSONS', { uyandir: { title: '...', steps: { 0: { gorev: '...' } } } }).
   Bir dersin tamamı: DIL.ders('uyandir', { ... }), alanları aşağıda.
   Ekran: T() içine alınmamış yazılar DOM'a eklenirken aynı sözlükten çevrilir (DIL.cev). Kod, sohbet ve yazı kutularına dokunulmaz.
   Dil dosyaları index.html'de değil DIL.dosyalar'da yazılır, yalnızca seçilen dil yüklenir. */
(function (root) {
  'use strict';
  const YER = 'gdkoc.dil',
    AD = { tr: 'Türkçe', en: 'English' };
  const DIL = {
    kod: 'tr',
    ad: AD,
    dosyalar: {
      en: [
        'ui',
        'messages',
        'titles',
        'scenes',
        'lessons/lessons_starter',
        'lessons/lessons_basics',
        'lessons/lessons_essentials',
        'lessons/lessons_essentials_scenes',
        'lessons/lessons_essentials_design',
        'lessons/lessons_character',
        'lessons/lessons_design',
        'lessons/lessons_data',
        'lessons/lessons_enemies',
        'lessons/lessons_feel',
        'lessons/lessons_systems',
        'lessons/lessons_scenes',
        'lessons/lessons_rooms',
        'lessons/lessons_algorithms',
        'lessons/lessons_production',
        'lessons/lessons_reading',
        'lessons/lessons_advanced',
        'cases',
        'projects',
        'mini_tasks',
        'godot_guide',
      ].map(f => 'src/i18n/en/' + f + '.js'),
    },
    sozluk: {},
    bekleyen: [],
    dersler: [],
    projeler: [],
    eksik: new Set(),
  };
  const nesne = x => !!x && typeof x === 'object';
  DIL.diller = () => ['tr'].concat(Object.keys(DIL.dosyalar).filter(k => DIL.dosyalar[k].length));
  /* Tarayıcı kayıt tutmaya izin vermiyorsa seçim sekmenin adında (window.name) durur: sayfa yenilenince kalır, sekme kapanınca silinir. */
  const sekme = () => {
    const m = /^gdkoc\.dil=(\w*)(?:\n([^]*))?$/.exec(root.name || '');
    return m ? [m[1], m[2] || ''] : ['', ''];
  };
  const adYaz = (d, k) => {
    root.name = d || k ? YER + '=' + d + (k ? '\n' + k : '') : '';
  };
  /* İlerleme localStorage'a yazılamazsa (yer dolu ya da kapalı) sekmede durur: önce sessionStorage, o da kapalıysa sekmenin adı. app.js kullanır.
     Sekmenin adını başka bir site de koyabilir, o yüzden kayıt oradan yalnızca depo kapalıyken okunur. */
  const SK = 'gdkoc.sekme';
  DIL.kayitAl = () => {
    try {
      const s = root.sessionStorage.getItem(SK);
      if (s) return s;
    } catch (e) {
      /* kapalı */
    }
    try {
      root.localStorage.setItem('gdkoc.dene', '1');
      root.localStorage.removeItem('gdkoc.dene');
      return '';
    } catch (e) {
      return sekme()[1];
    }
  };
  DIL.kayitKoy = k => {
    try {
      if (k) {
        root.sessionStorage.setItem(SK, k);
        return true;
      }
      root.sessionStorage.removeItem(SK);
    } catch (e) {
      /* kapalı */
    }
    try {
      const s = sekme();
      if (k || s[1]) adYaz(s[0], k);
      return true;
    } catch (e) {
      return false;
    }
  };
  const secili = () => {
    const s = sekme()[0];
    if (s) return s;
    try {
      return root.localStorage ? root.localStorage.getItem(YER) : null;
    } catch (e) {
      return null; /* kayıt kapalı */
    }
  };
  const ilkSecim = secili();
  if (ilkSecim && DIL.diller().includes(ilkSecim)) DIL.kod = ilkSecim;
  /* Kendi sitesinde ilk açılış: tarayıcının dili Türkçe değilse İngilizce açılır, sonra kullanıcının seçtiği kalır. data-site'ı tools/build_site.js koyar. */
  DIL.ilk = diller => (/^tr\b/i.test((diller || [])[0] || 'tr') ? 'tr' : 'en');
  try {
    const e = root.document.documentElement;
    if (e.dataset.site && !ilkSecim) {
      const k = DIL.ilk(root.navigator.languages);
      if (DIL.diller().includes(k)) DIL.kod = k;
    }
  } catch (e) {
    /* tarayıcı değil */
  }
  DIL.virgul = DIL.kod === 'tr' ? ',' : '.';
  DIL.yerel = () => (DIL.kod === 'en' ? 'en-US' : 'tr-TR');
  DIL.sec = k => {
    if (!DIL.diller().includes(k)) return false;
    try {
      root.localStorage.setItem(YER, k);
      if (sekme()[0]) adYaz('', sekme()[1]);
    } catch (e) {
      try {
        adYaz(k, sekme()[1]);
      } catch (e2) {
        return false;
      }
    }
    return true;
  };
  DIL.ekle = s => {
    Object.assign(DIL.sozluk, s);
    if (DIL.temizle) DIL.temizle();
  };
  DIL.icerik = (ad, ek) => {
    DIL.bekleyen.push([ad, ek]);
  };
  function T(m, ...d) {
    const k = Array.isArray(m) ? m.reduce((a, s, i) => a + '{' + (i - 1) + '}' + s) : m;
    let s = k;
    if (DIL.kod !== 'tr' && d.length) {
      const dolu = k.replace(/\{(\d+)\}/g, (x, i) => d[i]);
      if (Object.prototype.hasOwnProperty.call(DIL.sozluk, dolu)) return DIL.sozluk[dolu];
    } /* "1 yıldız" gibi tekiller */
    if (DIL.kod !== 'tr') {
      if (Object.prototype.hasOwnProperty.call(DIL.sozluk, k)) s = DIL.sozluk[k];
      else DIL.eksik.add(k);
    }
    return d.length ? s.replace(/\{(\d+)\}/g, (x, i) => (+i < d.length ? String(d[i]) : x)) : s;
  }
  /* Çeviriyi asıl içeriğin üstüne yazar. Kimlikli listelerde anahtar kimliktir, ötekilerde sıra. Yalnızca var olan metinler değişir. */
  DIL.kat = (hedef, ek, yol) => {
    for (const k of Object.keys(ek)) {
      let a = k;
      if (Array.isArray(hedef) && !/^\d+$/.test(k)) {
        a = hedef.findIndex(x => nesne(x) && x.id === k);
      }
      const e = ek[k],
        h = a === -1 ? undefined : hedef[a],
        y = (yol ? yol + '.' : '') + k;
      if (nesne(e) && nesne(h)) DIL.kat(h, e, y);
      else if (typeof e === 'string' && typeof h === 'string') hedef[a] = e;
      else throw new Error('Çevirinin karşılığı yok: ' + y);
    }
    return hedef;
  };
  /* Testte hata durdurur. Tarayıcıda bozuk tek çeviri uygulamayı açılmaz yapmasın, o ders Türkçe kalsın. */
  const dene = (f, ad) => {
    try {
      f();
    } catch (e) {
      if (!(root.document && root.document.body)) throw e;
      console.error('Çeviri uygulanamadı: ' + ad, e);
    }
  };
  /* Bütün dersleri çevirmek telefonda bir saniyeyi geçiyor. DIL.uygula(true) yalnızca adları koyar; ötekiler boş zamanda
     tek tek, ya da ana sayfadan çıkılınca DIL.tamamla() ile toptan uygulanır. DIL.tamamla([kimlikler]) yalnızca o dersleri uygular. */
  DIL.tamamla = ids => {
    if (!ids) DIL.dersler.splice(0).forEach(([id, o]) => dene(() => dersKoy(id, o), id));
    else
      for (const id of ids) {
        const i = DIL.dersler.findIndex(x => x[0] === id);
        if (i >= 0) {
          const o = DIL.dersler.splice(i, 1)[0][1];
          dene(() => dersKoy(id, o), id);
        }
      }
    if (!ids) DIL.projeler.splice(0).forEach(([id, o]) => dene(() => projeKoy(id, o), id));
  };
  const bosta = () => {
    const f = s => {
      do {
        if (DIL.dersler.length) DIL.tamamla([DIL.dersler[0][0]]);
        else if (DIL.projeler.length) {
          const [id, o] = DIL.projeler.shift();
          dene(() => projeKoy(id, o), id);
        } else return;
      } while (s && s.timeRemaining() > 12);
      bosta();
    };
    if (root.requestIdleCallback) root.requestIdleCallback(f);
    else setTimeout(f, 40);
  };
  DIL.uygula = hafif => {
    for (const [ad, ek] of DIL.bekleyen.splice(0)) dene(() => DIL.kat(root[ad], ek, ad), ad);
    const m = {};
    for (const [, o] of DIL.dersler)
      for (const k of Object.keys(o.mesaj || {}))
        if (!Object.hasOwn(DIL.sozluk, k) && !Object.hasOwn(m, k)) m[k] = o.mesaj[k];
    if (Object.keys(m).length) DIL.ekle(m);
    if (!hafif) DIL.tamamla();
    else {
      for (const [id, o] of DIL.dersler) {
        const L = o.title && root.LESSONS.find(l => l.id === id);
        if (L) L.title = o.title;
      }
      for (const [id, o] of DIL.projeler) {
        const p = o.ad && root.PROJELER.find(x => x.id === id);
        if (p) p.ad = o.ad;
      }
      if (DIL.dersler.length || DIL.projeler.length) bosta();
    }
    if (DIL.kod !== 'tr' && root.document && root.document.body && root.MutationObserver)
      DIL.ekran(root.document.documentElement);
  };

  /* ---------- bir dersin çevirisi ----------
     yazi: { 'Merhaba, Godot!': 'Hello, Godot!' }  koddaki yazılar ve notlar. Kod, çıktı, şık ve test beklentisine birlikte uygulanır.
     title, gorev, hints, steps: [{ baslik, gorev, hints }], testler: { 'Türkçe ad': 'English' }, ozet, js: { sıra: test fonksiyonu }
     b k d c h g s kav: rewrites.js'teki YENIDEN ile aynı; h satırında "şu anki çıktı" yazılmaz, yazi'dan gelir.
     hg: [hata avı sorularının girişi, sırayla]
     zor: { title, gorev, hints, ozet, js }, kiyas: { soru, etiket, a }, bedel: { kim, feda }, tasarim: { fikir, kaynak }, ayar: [etiket]
     mesaj: { 'Hep saldıran {0} kazandı.': '...' }  test fonksiyonlarının mesajları, sözlüğe eklenir
     plan: [], planSoru: [], sorular: [[soru, [şıklar], açıklama, (varsa yanlışların açıklaması)]], denetim: "Testler neye bakıyor?" notu, boss: ad, ara: üst yazı, adlar: [], olcer: [etiket], yan: [iki etiket]  yalnızca derste varsa. zor içinde ayar, adlar, olcer de olabilir */
  DIL.dersKod = {}; /* derste sonradan üretilen kodu çevirmek için: DIL.dersKod[id](kod) */
  DIL.ders = (id, o) => {
    DIL.dersler.push([id, o]);
  };
  const KODLU = new Set([
    'starter',
    'cozum',
    's',
    'd',
    'z',
    'out',
    'actual',
    'eq',
    'run',
    'ex',
    'kod',
    'cikti',
    'parca',
    'o',
    'v',
    'oku',
    'ornek',
  ]);
  function dersKoy(id, o) {
    const L = root.LESSONS.find(l => l.id === id),
      Z = (root.ZOR || {})[id],
      md = root.DERSMD,
      sat = s => md(s).replace(/^<p>|<\/p>$/g, '');
    if (!L) throw new Error('Çevirinin karşılığı yok: ' + id);
    const cift = Object.entries(o.yazi || {}).sort((a, b) => b[0].length - a[0].length),
      kul = new Set();
    /* tek geçiş: çevrilmiş parça ikinci kez çevrilmez. '=ok' gibi yazılan anahtar yalnızca metnin tamamı buysa uygulanır. */
    const re = cift.length
        ? new RegExp(cift.map(([a]) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g')
        : null,
      harita = new Map(cift);
    const kod = s =>
        harita.has('=' + s)
          ? (kul.add('=' + s), harita.get('=' + s))
          : re
            ? s.replace(re, m => {
                kul.add(m);
                return harita.get(m);
              })
            : s,
      gor = new Set();
    DIL.dersKod[id] = kod;
    const gez = (x, acik) => {
      if (!nesne(x) || gor.has(x)) return;
      gor.add(x);
      for (const k of Object.keys(x)) {
        const a = acik || KODLU.has(k),
          v = x[k];
        if (typeof v === 'string') {
          if (a)
            x[k] =
              k === 'actual' && /^HATA:/.test(v)
                ? 'HATA:' + DIL.cev(kod(v.slice(5)))
                : k === 'actual'
                  ? DIL.cev(kod(v))
                  : kod(v);
        } else if (nesne(v)) gez(v, a);
      }
    };
    const bilO = L.bilmece && L.bilmece.o,
      kavO = (root.KAVRAM || {})[id] && root.KAVRAM[id].soru;
    const N = (root.NASIL || {})[id];
    for (const x of [L, Z, root.QUIZ[id], root.QUIZEK[id], N]) gez(x);
    if (N && o.nasil) {
      if (N.adim.length !== o.nasil.length) throw new Error(id + ': nasıl çalışıyor adım sayısı');
      N.adim.forEach((x, i) => {
        x[2] = sat(o.nasil[i]);
      });
    }
    const D = (root.DERIN || {})[id];
    if (D) {
      D[1] = kod(D[1]);
      D[2] = kod(D[2]);
    }
    const bos = Object.keys(o.yazi || {}).filter(k => !kul.has(k));
    if (bos.length) throw new Error(id + ': koddaki karşılığı bulunamadı: ' + bos.join(' | '));
    const q = [(root.QUIZ[id] || {}).h, ...((root.QUIZEK[id] || {}).h || [])];
    const y = {};
    for (const k of ['b', 'k', 'd', 'c', 'g', 's', 'kav']) if (o[k]) y[k] = o[k];
    if (o.h) y.h = o.h.map((x, i) => [x[0], x[1], q[i] && q[i].actual]);
    if (bilO && o.b && o.b.o.length !== bilO.length) throw new Error(id + ': bilmece şık sayısı');
    if (kavO && o.s && o.s.o.length !== kavO.o.length) throw new Error(id + ': kavram şık sayısı');
    if (o.hg) {
      const h = q.filter(Boolean);
      if (h.length !== o.hg.length) throw new Error(id + ': hata avı girişi sayısı');
      h.forEach((x, i) => {
        x.g = o.hg[i];
      });
    }
    if (o.k || o.b) root.YENIDEN(id, y);
    const ad = t => {
      if (t.label && o.testler && o.testler[t.label]) t.label = o.testler[t.label];
    };
    const koy = (H, x) => {
      if (x.title) H.title = x.title;
      if (x.baslik) H.baslik = x.baslik;
      if (x.gorev) {
        H.gorev = md(x.gorev).replace('<p>The tests look for', '<p class="adlar">The tests look for');
        if (H.gorevText !== undefined) H.gorevText = x.gorev.trim().replace(/\[\[(.+?)\]\](?!\])/g, '`$1`');
      }
      if (x.hints) {
        if (x.hints.length !== H.hints.length) throw new Error(id + ': ipucu sayısı');
        H.hints = x.hints.map(sat);
      }
      if (x.ozet) {
        H.ozet = Object.assign({}, H.ozet, { oyun: x.ozet });
        if (H.ozetText !== undefined) H.ozetText = x.ozet;
      }
      for (const i of Object.keys(x.js || {})) H.tests[i].js = x.js[i];
      (H.tests || []).forEach(ad);
    };
    koy(L, o);
    if (o.steps && !o.hints && L.hints && L.hints.length === o.steps[0].hints.length)
      L.hints = o.steps[0].hints.map(sat);
    if (o.steps) {
      if (o.steps.length !== L.steps.length) throw new Error(id + ': adım sayısı');
      o.steps.forEach((x, i) => koy(L.steps[i], x));
    }
    if (o.zor) koy(Z, o.zor);
    for (const K of [root.QUIZ[id], root.QUIZEK[id]]) for (const x of [].concat((K || {}).k || [])) x.t.forEach(ad);
    const dizi = (ad, eski, yeni) => {
      if (!eski || eski.length !== yeni.length)
        throw new Error(id + ': ' + ad + ' sayısı ' + (eski || []).length + ' olmalı');
      return yeni;
    };
    const etiketle = (H, x) => {
      const T0 = Object.getOwnPropertyDescriptor(H, 'vis');
      if (T0 && T0.get && (x.ayar || x.olcer || x.yan)) {
        /* her okunuşta yeniden üretilen sahne: etiketler de her seferinde konur */
        const y = {};
        for (const a of ['ayar', 'olcer', 'yan']) if (x[a]) y[a] = x[a];
        Object.defineProperty(H, 'vis', {
          configurable: true,
          enumerable: true,
          get() {
            const V = Object.assign({}, T0.get.call(this));
            etiketle({ vis: V }, y);
            return V;
          },
        });
        void H.vis;
        x = Object.assign({}, x, { ayar: 0, olcer: 0, yan: 0 });
      }
      const V = H.vis || {};
      for (const a of ['ayar', 'olcer'])
        if (x[a]) {
          dizi(a, V[a], x[a]);
          V[a] = V[a].map((e, i) => Object.assign({}, e, { etiket: x[a][i] }));
        }
      if (x.yan) V.kiyas = Object.assign({}, V.kiyas, { etiket: dizi('yan', V.kiyas.etiket, x.yan) });
      if (x.adlar) H.kur = Object.assign({}, H.kur, { adlar: dizi('adlar', H.kur.adlar, x.adlar) });
    };
    if (
      Z &&
      Z.vis &&
      L.vis &&
      Z.vis !== L.vis &&
      !(o.zor || {}).ayar &&
      o.ayar &&
      Z.vis.ayar &&
      Z.vis.ayar.length === o.ayar.length
    )
      etiketle(Z, { ayar: o.ayar });
    etiketle(L, o);
    if (o.zor) etiketle(Z, o.zor);
    if (o.plan) L.plan = dizi('plan', L.plan, o.plan);
    if (o.planSoru) L.planSoru = dizi('planSoru', L.planSoru, o.planSoru);
    if (o.sorular)
      L.sorular = dizi('sorular', L.sorular, o.sorular).map(([s, k, a, n], i) =>
        Object.assign(
          {},
          L.sorular[i],
          { s: sat(s), o: dizi('sorular şık', L.sorular[i].o, k).map(sat), a: sat(a) },
          n && { n: dizi('sorular yanlış', L.sorular[i].n, n).map(sat) },
        ),
      );
    if (o.denetim) L.denetim = sat(o.denetim);
    if (o.boss) L.boss = Object.assign({}, L.boss, { ad: o.boss });
    if (o.ara) L.bos = Object.assign({}, L.bos, { ara: o.ara });
    if (o.kiyas) Object.assign(root.KIYAS[id], o.kiyas);
    if (o.bedel) Object.assign(root.BEDEL[id], o.bedel);
    if (o.tasarim) L.tasarim = Object.assign({}, L.tasarim, o.tasarim, { fikir: md(o.tasarim.fikir) });
    L.dil = DIL.kod;
    if (Z) Z.dil = DIL.kod;
  }

  /* ---------- bir bilgisayar projesinin çevirisi ----------
     ogren: [], adim: [{ ad, m, k: [] }], ek: []: sıra asıl metinle aynı. ad ve ozet verilmezse sözlükten gelir (titles.js).
     yazi: { 'Skor %d': 'Score %d' }  koddaki, sahnelerdeki ve kaynak dosyalarındaki yazılar. Satır sonu kodda göründüğü gibi \\n yazılır.
     Sahne ağacındaki notlar DIL.notlar listesindeki kalıplarla çevrilir: [[Türkçe düzenli ifade, English], ...] */
  DIL.notlar = [];
  DIL.proje = (id, o) => {
    DIL.projeler.push([id, o]);
  };
  function projeKoy(id, o) {
    const p = root.PROJELER.find(x => x.id === id);
    if (!p) throw new Error('Çevirinin karşılığı yok: ' + id);
    const say = (ad, a, b) => {
      if (a.length !== b.length) throw new Error(id + ': ' + ad + ' sayısı ' + a.length + ' olmalı');
    };
    say('ogren', p.ogren, o.ogren);
    say('adim', p.adim, o.adim);
    say('ek', p.ek, o.ek);
    p.adim.forEach((a, i) => say('adım ' + (i + 1) + ' hedef', a.k, o.adim[i].k));
    const yazi = o.yazi || {},
      kul = new Set(),
      acik = k => k.replace(/\\n/g, '\n'),
      al = k => {
        kul.add(k);
        return yazi[k];
      },
      sahnede = new Map(Object.keys(yazi).map(k => [acik(k), k]));
    const kod = s =>
        s.replace(/"((?:[^"\\\n]|\\.)*)"/g, (m, x) =>
          Object.prototype.hasOwnProperty.call(yazi, x) ? '"' + al(x) + '"' : m,
        ),
      gor = new Set();
    const gez = x => {
      if (!nesne(x) || gor.has(x)) return;
      gor.add(x);
      for (const k of Object.keys(x)) {
        const v = x[k];
        if (typeof v === 'string')
          x[k] =
            k === 'not'
              ? DIL.notlar.reduce((t, [a, b]) => t.replace(a, b), v)
              : sahnede.has(v)
                ? acik(al(sahnede.get(v)))
                : v;
        else gez(v);
      }
    };
    for (const f of Object.keys(p.kod || {})) p.kod[f] = kod(p.kod[f]);
    gez(p.sahne);
    gez(p.kaynak);
    const bos = Object.keys(yazi).filter(k => !kul.has(k));
    if (bos.length) throw new Error(id + ': koddaki karşılığı bulunamadı: ' + bos.join(' | '));
    p.ad = o.ad || T(p.ad);
    p.ozet = o.ozet || T(p.ozet);
    DIL.kat(p, { ogren: o.ogren, adim: o.adim, ek: o.ek }, id);
  }

  /* ---------- ekran çevirisi ---------- */
  let kalip = null;
  const onbellek = new Map(),
    HARF = /[a-zçğıöşüÇĞİÖŞÜ]{2}/i;
  DIL.temizle = () => {
    kalip = null;
    onbellek.clear();
  };
  /* Tam metin yoksa "{0}. adım" gibi kalıplara bakar. Kalıptaki parça da sözlükteyse o da çevrilir. */
  /* Kalıba uyan parça da sözlükte aranır; bulunamazsa olduğu gibi kalır ve eksik sayılmaz. İçinde çevrilmemiş cümle kalan kalıp kabul edilmez. */
  const ic = (x, kat) => {
    x = x.replace(/^%(\d+(?:,\d+)?)$/, '$1%').replace(/^(-?\d+),(\d+)(%?)$/, '$1.$2$3');
    if (kat > 2 || !HARF.test(x)) return x;
    const c = bak(x.trim(), kat + 1);
    return c === null ? x : x.replace(x.trim(), () => c);
  };
  function bak(k, kat) {
    if (Object.prototype.hasOwnProperty.call(DIL.sozluk, k)) return DIL.sozluk[k];
    /* 'can {0}' yalnızca sayıyla: İngilizce "can come" metnindeki can da ona uyuyordu */
    if (!kalip)
      kalip = Object.keys(DIL.sozluk)
        .filter(x => /\{\d\}/.test(x))
        .sort((a, b) => b.replace(/\{\d\}/g, '').length - a.replace(/\{\d\}/g, '').length)
        .map(x => [
          new RegExp(
            '^' +
              x
                .replace(/[.*+?^$()|[\]\\]/g, '\\$&')
                .replace(/\{(\d)\}/g, x === 'can {0}' ? '(-?\\d[^ ]*)' : '([^]+?)') +
              '$',
          ),
          [...x.matchAll(/\{(\d)\}/g)].map(y => +y[1]),
          DIL.sozluk[x],
        ]);
    for (const [r, sira, e] of kalip) {
      const b = r.exec(k);
      if (!b) continue;
      const d = [];
      let ok = 1;
      sira.forEach((n, i) => {
        const y = b[i + 1];
        d[n] = ic(y, kat);
        if (d[n] === y && /[.!?] \S/.test(y)) ok = 0;
      });
      if (ok) return e.replace(/\{(\d)\}/g, (x, n) => d[n]);
    }
    /* arka arkaya yazılmış cümleler: hepsinin çevirisi varsa birleştirilir */
    if (kat < 2) {
      const c = k.split(/(?<=[.!?:]) (?=[A-ZÇĞİÖŞÜ"\d(]|\S+ m[ıiuü] demek)/);
      if (c.length > 1) {
        const y = c.map(x => bak(x, kat + 1));
        if (y.every(x => x !== null)) return y.join(' ');
      }
    }
    return null;
  }
  DIL.cev = s => {
    if (DIL.kod === 'tr' && !DIL.zorla) return s;
    const m = /^(\s*)([^]*?)(\s*)$/.exec(s),
      k = m[2].replace(/\s+/g, ' ');
    if (!HARF.test(k))
      return /^(%\d+([.,]\d+)?|\d+,\d{1,2})$/.test(k)
        ? m[1] + k.replace(',', '.').replace(/^%(.+)$/, '$1%') + m[3]
        : s; /* %40, 7,5 */
    if (onbellek.has(k)) {
      const c = onbellek.get(k);
      return c === null ? s : m[1] + c + m[3];
    }
    const c = bak(k, 0);
    if (onbellek.size > 5000) onbellek.clear();
    onbellek.set(k, c);
    if (c === null) {
      if (!ceviriler.has(k)) DIL.eksik.add(k);
      return s;
    }
    ceviriler.add(c);
    return m[1] + c + m[3];
  };
  const ceviriler = new Set(),
    ATLA = 'pre,code,textarea,script,style,.chat,.ed,[contenteditable],[data-dil="yok"]',
    NIT = ['aria-label', 'placeholder', 'title', 'alt'],
    SATIR = /^(B|CODE|BR|I|EM|SMALL|SPAN)$/;
  /* çözüm kutusu bir <pre>, içindeki düğme ve küçük not ise arayüzdür */
  const atla = e => {
    const a = e.closest(ATLA),
      b = a && a.tagName === 'PRE' && e.closest('button,small');
    return !!a && !(b && a.contains(b));
  };
  DIL.ekran = kok => {
    const yazi = n => {
      const p = n.parentElement;
      if (!p || atla(p)) return;
      const y = DIL.cev(n.data);
      if (y !== n.data) n.data = y;
    };
    /* içinde <b>, <code> olan cümle bütün olarak aranır */
    const oge = e => {
      for (const a of NIT) {
        const v = e.getAttribute(a);
        if (v) {
          const y = DIL.cev(v);
          if (y !== v) e.setAttribute(a, y);
        }
      }
      if (
        e.children.length &&
        /<(b|code|br|i|small)\b/.test(e.innerHTML) &&
        e.innerHTML.length < 900 &&
        !atla(e) &&
        [...e.querySelectorAll('*')].every(c => SATIR.test(c.tagName) && !c.id)
      ) {
        const h = e.innerHTML.replace(/\s+/g, ' ').trim();
        if (Object.prototype.hasOwnProperty.call(DIL.sozluk, h)) e.innerHTML = DIL.sozluk[h];
      }
    };
    if (kok.nodeType === 3) return yazi(kok);
    if (kok.nodeType !== 1) return;
    oge(kok);
    kok.querySelectorAll('*').forEach(oge);
    const w = document.createTreeWalker(kok, 4),
      l = [];
    while (w.nextNode()) l.push(w.currentNode);
    l.forEach(yazi);
  };
  const izle = () => {
    const ayar = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: NIT };
    const g = new root.MutationObserver(kay => {
      for (const m of kay) {
        if (m.type === 'childList') m.addedNodes.forEach(DIL.ekran);
        else if (m.type === 'characterData') DIL.ekran(m.target);
        else {
          const v = m.target.getAttribute(m.attributeName),
            y = v && DIL.cev(v);
          if (v && y !== v) m.target.setAttribute(m.attributeName, y);
        }
      }
      g.takeRecords();
    });
    g.observe(document.documentElement, ayar);
    const C = root.CanvasRenderingContext2D && root.CanvasRenderingContext2D.prototype;
    if (C)
      for (const f of ['fillText', 'strokeText', 'measureText']) {
        const e = C[f];
        C[f] = function (s, ...a) {
          return e.call(this, typeof s === 'string' ? DIL.cev(s) : s, ...a);
        };
      }
  };
  root.DIL = DIL;
  root.T = T;
  if (DIL.kod !== 'tr' && root.document) {
    if (root.IlkDil) DIL.dosyalar[DIL.kod] = root.IlkDil[DIL.kod]; /* ilk açılış paketi: tools/first_pack.js */
    document.documentElement.lang = DIL.kod;
    /* ayrı sitede dil dosyaları sırayla değil birlikte insin (neden: tools/build_site.js) */
    if ((document.documentElement.dataset || {}).site)
      for (const f of DIL.dosyalar[DIL.kod])
        document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', as: 'script', href: f }));
    for (const f of DIL.dosyalar[DIL.kod]) document.write('<script src="' + f + '"><\/script>');
    if (root.MutationObserver) izle();
  }
})(typeof window !== 'undefined' ? window : globalThis);
