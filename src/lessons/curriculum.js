/* curriculum.js — bölüm sırası ve yeni derslerin kısa yazım biçimi.
   Metinlerde [[kod]], **kalın**, ~~~ kod bloğu ~~~ ve "- " liste kullanılır.
   DERS(id, bölüm, başlık, { k: konu, g: görev, b: başlangıç kodu, z: çözüm, i: ipuçları, t: testler, ne, oyun, q: {c, h, k}, sahne, oku, s: sorular, boss }) */
(function (root) {
  'use strict';
  const C = root.CHAPTERS,
    yeni = [
      { id: 'u', title: 'Karar ve döngü', desc: 'if, for, while ve match. Robot odaları labirentle biter.' },
      {
        id: 'n',
        title: 'İlginç kararlar',
        desc: "Oyun tasarımı: Derin Maden'i oyna, neden sıktığını bul, kurallarını düzelt.",
      },
      {
        id: 'l',
        title: 'Bölüm tasarımı',
        desc: 'Hazır parçaları sürükleyip oda kur. Yazı yazmadan öğret, riskli yollar ve dinlenme yerleri koy.',
      },
      {
        id: 'c',
        title: 'Küçük koloni',
        desc: 'Bir köy kur. Yemek, açlık ve büyüme birbirini nasıl iter, 30 gün nasıl dayanılır?',
      },
      {
        id: 's',
        title: 'Temiz kod ve tasarım',
        desc: 'Önce oyununa bir söz ver. Sonra kodunu, oyun büyüyünce dağılmayacak şekilde yaz.',
      },
      { id: 'd', title: 'Düşman ve kamera', desc: 'State machine, enemy AI ve takip kamerası.' },
      { id: 'h', title: 'Game feel', desc: 'Zıplama hissi, squash and stretch, hit stop ve screen shake.' },
      {
        id: 'b',
        title: 'Oyun sistemleri',
        desc: 'Ganimet, kayıt, çanta ve dalgalar. Sonunda sıkıcı bir oyunun derdini bulursun.',
      },
      {
        id: 'g',
        title: 'Godot sahneleri',
        desc: "Node'lar, lifecycle, gruplar, await, PackedScene, Autoload ve arayüz.",
      },
      { id: 'r', title: 'Profesyonel kod okuma', desc: 'Başkasının kodunu okuma, debug ve refactor.' },
    ];
  const SIRA = ['t', 'u', 'm', 'n', 'l', 'k', 'd', 'h', 's', 'g', 'c', 'a', 'b', 'r', 'e', 'o'];
  const hepsi = C.concat(yeni);
  C.length = 0;
  for (const id of SIRA) C.push(hepsi.find(c => c.id === id));
  Object.assign(
    C.find(c => c.id === 't'),
    { desc: 'Hareket, değişkenler ve fonksiyonlar. İlk robot odaları.' },
  );
  Object.assign(
    C.find(c => c.id === 'm'),
    { title: 'Karakterin', desc: 'Yürüme, zıplama, dash, duvar zıplaması, para ve hasar.' },
  );
  Object.assign(
    C.find(c => c.id === 'k'),
    { title: 'Veri ve mermi', desc: 'Array, Dictionary, sınıflar ve mermi sistemi.' },
  );
  const yer = l => SIRA.indexOf(l.ch);
  root.LESSONS = root.LESSONS.map((l, i) => [l, i])
    .sort((a, b) => yer(a[0]) - yer(b[0]) || a[1] - b[1])
    .map(x => x[0]);

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sat = s =>
    esc(s)
      .replace(/\[\[(.+?)\]\](?!\])/g, '<code>$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const md = s =>
    s
      .trim()
      .split(/^~~~\n?/m)
      .map((p, i) =>
        i % 2
          ? '<pre>' + esc(p.replace(/\n$/, '')).replace(/\t/g, '    ') + '</pre>'
          : p
              .trim()
              .split(/\n\s*\n/)
              .filter(x => x.trim())
              .map(b => {
                const L = b.trim().split('\n'),
                  out = [];
                let li = [];
                const bitir = () => {
                  if (li.length) out.push('<ul>' + li.map(x => '<li>' + sat(x) + '</li>').join('') + '</ul>');
                  li = [];
                };
                let par = [];
                const pbit = () => {
                  if (par.length) out.push('<p>' + sat(par.join(' ')) + '</p>');
                  par = [];
                };
                for (const l of L)
                  if (l.startsWith('### ')) {
                    pbit();
                    bitir();
                    out.push('<h4>' + sat(l.slice(4)) + '</h4>');
                  } else if (l.startsWith('- ')) {
                    pbit();
                    li.push(l.slice(2));
                  } else {
                    bitir();
                    par.push(l);
                  }
                pbit();
                bitir();
                return out.join('');
              })
              .join(''),
      )
      .join('');
  const kod = s => {
    s = s.replace(/^\n+|\s+$/g, '') + '\n';
    return /^(extends|class_name|@|##)/.test(s) ? s : 'extends Node\n\n' + s;
  };
  const tst = t =>
    typeof t === 'function'
      ? { js: t }
      : Array.isArray(t)
        ? typeof t[1] === 'function'
          ? { label: t[0], js: t[1] }
          : t[2] || t[0].includes('\n')
            ? { run: t[0], eq: t[1], label: t[2] || t[0] }
            : { ex: t[0], eq: t[1] }
        : t;
  const bt = s => s.replace(/\[\[(.+?)\]\](?!\])/g, '`$1`');
  function DERS(id, ch, title, o) {
    const L = {
      id,
      ch,
      title,
      konu: md(o.k),
      gorev: md(o.g),
      starter: kod(o.b),
      cozum: kod(o.z),
      hints: o.i.map(sat),
      tests: o.t.map(tst),
      ozet: { oyun: sat(o.oyun) },
    };
    if (o.boss) {
      L.boss = o.boss;
      L.vis = { kind: 'boss' };
    }
    if (o.sahne) {
      L.sahne = o.sahne;
      if (!o.boss) L.vis = { kind: 'agac' };
    }
    if (o.oku) L.oku = o.oku === true ? L.starter : o.oku.replace(/^\n+|\s+$/g, '');
    if (o.s) L.sorular = o.s.map(([s, ops, a]) => ({ s: sat(s), o: ops, a: sat(a) }));
    let i = root.LESSONS.length;
    while (i > 0 && yer(root.LESSONS[i - 1]) > yer(L)) i--;
    if (!L.boss && i > 0 && root.LESSONS[i - 1].boss && root.LESSONS[i - 1].ch === ch) i--;
    root.LESSONS.splice(i, 0, L);
    if (o.q) {
      const { c, h, k } = o.q;
      root.QUIZ[id] = {
        c: { s: c[0].trim(), o: c[1], a: bt(c[2]) },
        h: { s: h[0].trim(), l: h[1], d: h[2], out: h[3], a: bt(h[4]), l2: h[5] },
        k: { g: bt(k[0]), s: kod(k[1]), z: kod(k[2]), t: k[3].map(tst) },
      };
    }
  }
  /* Bir konuya ek sorular: { c: [[kod, [şıklar; ilki doğru], açıklama]], h: [[kod, hatalı satır, düzeltilmiş satır, doğru çıktı, açıklama, (varsa eş hatalı satır)]], k: [[görev, başlangıç, çözüm, testler]] } */
  root.QUIZEK = root.QUIZEK || {};
  function EKSORU(id, o) {
    const q = root.QUIZEK[id] || (root.QUIZEK[id] = { c: [], h: [], k: [] });
    /* soru kartı kısa kalsın diye baştaki "extends Node" gösterilmez, satır numarası da ona göre kayar */
    const kis = x => {
      const t = x.trim(),
        m = /^extends Node\n+/.exec(t);
      return [m ? t.slice(m[0].length) : t, m ? m[0].length - 'extends Node'.length : 0];
    };
    for (const x of o.c || []) q.c.push({ s: kis(x[0])[0], o: x[1], a: bt(x[2]) });
    for (const x of o.h || []) {
      const [s, n] = kis(x[0]);
      q.h.push({ s, l: x[1] - n, d: x[2], out: x[3], a: bt(x[4]), l2: x[5] && x[5] - n });
    }
    for (const x of o.k || []) q.k.push({ g: bt(x[0]), s: kod(x[1]), z: kod(x[2]), t: x[3].map(tst) });
  }
  root.DERS = DERS;
  root.DERSMD = md;
  root.EKSORU = EKSORU;
})(typeof window !== 'undefined' ? window : globalThis);
