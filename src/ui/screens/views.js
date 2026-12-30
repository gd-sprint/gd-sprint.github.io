/* views.js — harita, günlük görev, tekrar, bonus, kendi oyunun, koleksiyon, istatistik, boss sahnesi, kutlama ve tur.
   app.js bunu Views(ctx) ile kurar; ctx.P() güncel ilerlemeyi verir. */
(function (root) {
  'use strict';
  const PX = root.PX,
    K = root.KOC,
    GD = root.GD,
    EN = root.GDEngine,
    Q = root.QUIZ;
  const I = (d, f) =>
    `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    cark: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M19.1 10.0L22.4 10.0L22.4 14.0L19.1 14.0L18.4 15.6L20.8 17.9L17.9 20.8L15.6 18.4L14.0 19.1L14.0 22.4L10.0 22.4L10.0 19.1L8.4 18.4L6.1 20.8L3.2 17.9L5.6 15.6L4.9 14.0L1.6 14.0L1.6 10.0L4.9 10.0L5.6 8.4L3.2 6.1L6.1 3.2L8.4 5.6L10.0 4.9L10.0 1.6L14.0 1.6L14.0 4.9L15.6 5.6L17.9 3.2L20.8 6.1L18.4 8.4ZM12 8.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 0 0 0-7.2Z"/></svg>',
    star: I(
      '<path d="M12 2.800l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8L12 2.800z"/>',
      1,
    ),
    kilit: I('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>'),
    ara: I('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>'),
    tik: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    ses: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>'),
  };
  const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
    AY = [
      'Ocak',
      'Şubat',
      'Mart',
      'Nisan',
      'Mayıs',
      'Haziran',
      'Temmuz',
      'Ağustos',
      'Eylül',
      'Ekim',
      'Kasım',
      'Aralık',
    ];
  const tarih = n => {
    const s = K.nstr(n);
    return +s.slice(8) + ' ' + AY[+s.slice(5, 7) - 1];
  };
  const TIP = {
    h: 'Hata avı',
    c: 'Çıktıyı tahmin et',
    k: 'Kısa kod',
    s: 'Kavram',
    b: 'Kodu boz',
    d: 'Bul ve düzelt',
    y: 'Yeni durum',
  };

  function Views(ctx) {
    const { main, esc, codeify, CH_COL } = ctx,
      P = ctx.P,
      L_ = root.LESSONS,
      CH = root.CHAPTERS;
    const $ = (s, r) => (r || document).querySelector(s),
      g = () => K.G(P());
    const yildiz = id =>
      `<span class="stars" aria-label="${K.stars(P(), id)} yıldız">${[0, 1, 2].map(i => `<i class="${((g().st[id] || 0) >> i) & 1 ? 'on' : ''}">${IC.star}</i>`).join('')}</span>`;
    K.skinOf = () => K.skin(P());

    /* ---------- kutlama ---------- */
    const queue = [];
    function cele(list) {
      queue.push(...list);
      if (!$('#cele')) next();
    }
    function celeKapat() {
      queue.length = 0;
      const d = $('#cele');
      if (d) d.close();
    }
    function next() {
      const it = queue.shift();
      if (!it) return;
      const d = document.createElement('dialog');
      d.id = 'cele';
      d.className = 'cele';
      d.innerHTML = `${it.item ? '<canvas width="480" height="300"></canvas>' : `<div class="big" aria-hidden="true">${it.big}</div>`}<h2>${esc(it.t)}</h2><p>${esc(it.p)}</p><div class="acts">${it.item ? '<button class="btn" data-a="tak">Şimdi kullan</button>' : ''}<button class="btn ${it.item ? 'ghost' : ''}" data-a="ok">${it.item ? 'Sonra' : 'Devam'}</button></div>`;
      document.body.appendChild(d);
      d.showModal();
      if (it.item) itemCanvas($('canvas', d), it.item);
      K.snd('seviye');
      K.confetti(60);
      d.addEventListener('close', () => {
        d.remove();
        next();
      });
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        if (b.dataset.a === 'tak') {
          g().skin[it.item.slot] = it.item.id;
          ctx.save();
          K.snd('ok', 5);
        }
        d.close();
      });
    }
    /* üçüncü yıldızın nasıl alındığı bir kez, ilk zor hâl açılınca anlatılır */
    function zorSoz() {
      const G = g();
      if (G.zorSoz) return;
      G.zorSoz = 1;
      ctx.save();
      const d = document.createElement('dialog');
      d.id = 'zorsoz';
      d.className = 'cele';
      d.innerHTML = `<div class="stars" style="margin-top:22px" aria-hidden="true"><i class="on">${IC.star}</i><i class="on">${IC.star}</i><i class="on">${IC.star}</i></div><h2>${root.T('Üçüncü yıldız zor')}</h2><p>${root.T('Üçüncü yıldızı almak için dersin daha zor bir problemini çözmen gerekiyor.')}</p><div class="acts"><button class="btn" autofocus>${root.T('Başla')}</button></div>`;
      document.body.appendChild(d);
      d.showModal();
      d.addEventListener('close', () => d.remove());
      $('button', d).onclick = () => d.close();
    }
    const celeOf = (up, yeni) => [
      ...(up
        ? [
            {
              big: up,
              t: 'Seviye atladın',
              p:
                K.rank(up) !== K.rank(up - 1)
                  ? 'Yeni unvanın ' + K.rank(up) + '.'
                  : up +
                    '. seviyedesin.' +
                    (r => (r ? ' ' + r[0] + '. seviyede unvanın ' + r[1] + ' olacak.' : ''))(
                      K.RANKS && K.RANKS.find(r => r[0] > up),
                    ),
            },
          ]
        : []),
      ...(yeni || []).map(i => ({ item: i, t: i.ad, p: 'Koleksiyona eklendi.' })),
    ];
    function xpFly(n) {
      if (!n || root.Efekt.puan(n)) return;
      const e = document.createElement('div');
      e.className = 'xpfly';
      e.textContent = '+' + n + ' XP';
      document.body.appendChild(e);
      setTimeout(() => e.remove(), 1500);
    }
    /* XP veren her küçük işten sonra: seviye ve seri ödülünü de denetler */
    function reward(f) {
      const a = K.unlocked(P()).map(i => i.id),
        r = f() || { n: 0, up: 0 };
      const y = K.unlocked(P()).filter(i => !a.includes(i.id));
      ctx.save();
      ctx.updateTop();
      xpFly(r.n);
      cele(celeOf(r.up, y));
      return r;
    }

    /* ---------- çizim ---------- */
    const thumbSk = it => {
      const o = K.skin(P());
      return Object.assign(o, { [it.slot]: it });
    };
    const backdrop = (c, W, H, tema, gy) => root.StageDraw.arka(c, W, H, tema, gy, H / 6);
    function drawHero(c, x, by, z, sk, t, run) {
      c.save();
      c.translate(x, by);
      c.scale(z, z);
      if (sk.iz.id !== 'izyok')
        for (let i = 0; i < 9; i++) {
          const u = (i * 37 + t) % 60;
          c.globalAlpha = 1 - u / 60;
          c.fillStyle = sk.iz.id === 'toz' ? '#ffc22e' : '#7fd6ff';
          c.fillRect(-16 - u * 0.5, -8 - ((i * 13) % 24), 4, 4);
        }
      c.globalAlpha = 1;
      root.StageDraw.hero(
        c,
        { x: 0, by: 0, w: 24, h: 32, face: 1, vx: run ? 200 : 0, vy: 0, floor: true, t, ph: t / 18 },
        sk,
      );
      c.restore();
    }
    function itemCanvas(cv, it) {
      PX.hazir(() => {
        const c = cv.getContext('2d'),
          W = cv.width,
          H = cv.height,
          gy = H * 0.8,
          sk = thumbSk(it),
          S = root.StageDraw,
          z = H / 58;
        c.imageSmoothingEnabled = false;
        root.StageDraw.arka(c, W, H, it.slot === 'tema' ? it.id : 'gunduz', gy, H / 5);
        c.save();
        c.translate(W / 2, it.slot === 'dusman' ? gy : H * 0.45);
        c.scale(z, z);
        if (it.slot === 'mermi') S.bullet(c, 0, 0, 1, 0, 0, sk);
        else if (it.slot === 'para') S.coin(c, 0, 0, 1, sk);
        else if (it.slot === 'dusman') S.foe(c, 0, 0, 0, -1, 10, sk);
        c.restore();
        if (['renk', 'iz', 'tema'].includes(it.slot))
          drawHero(c, W / 2, gy, it.slot === 'tema' ? z * 0.6 : z, sk, 20, false);
      });
    }

    /* ---------- üst çubuk ve sekmeler ---------- */
    const TABS = [
      ['', 'c0', 'Ana sayfa'],
      ['harita', 't88', 'Harita'],
      ['oyunum', 't65', 'Oyunum'],
      ['koleksiyon', 't67', 'Koleksiyon'],
      ['istatistik', 't111', 'Gelişim'],
    ];
    /* gtab: bilgisayarda sol menüde yeri olan ama telefonda sekmesiz açılan sayfa */
    const GTAB = [
      ['projeler', 'i85', 'Godot'],
      ['ayarlar', '', 'Ayarlar'],
    ];
    let sonTab = null;
    /* bilgisayarda iki sütun: solda sayfanın asıl işi, sağda yanında duran bilgi. Telefon aynı parçaları kendi sırasıyla alt alta basar. */
    const sut = (ad, sol, yan, alt) =>
      `<div class="sut ${ad}"><div class="s1">${sol}</div><aside class="s2">${yan}</aside>${alt ? `<div class="s3">${alt}</div>` : ''}</div>`;
    PX.genis.addEventListener('change', () => {
      if (sonTab) chrome(...sonTab);
    });
    function chrome(tab, gtab) {
      sonTab = [tab, gtab];
      const genis = PX.genis.matches;
      if (genis && gtab) tab = gtab;
      document.body.classList.toggle('ders', tab === null);
      document.body.classList.toggle('ev', tab === '' || tab === 'harita');
      let n = $('#tabs');
      if (!n) {
        n = document.createElement('nav');
        n.id = 'tabs';
        n.setAttribute('aria-label', 'Bölümler');
        document.body.appendChild(n);
      }
      n.innerHTML = (genis ? [...TABS, ...GTAB] : TABS)
        .map(
          t =>
            `<a href="#${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}>${t[1] ? PX.simge(t[1]) : IC.cark}<span>${t[2]}</span></a>`,
        )
        .join('');
      PX.simgeler(n);
      if (!n.izle) {
        n.izle = true;
        new ResizeObserver(sekmeSigdir).observe(n);
        if (document.fonts) document.fonts.ready.then(sekmeSigdir);
      }
      sekmeSigdir();
    }
    /* Yazılar sığmıyorsa (telefonun yazı boyutu çok büyükse) yalnızca açık sekmenin adı görünür, o da sığmıyorsa hepsi simge olur. Adları ekran okuyucu yine okur. */
    function sekmeSigdir() {
      const n = $('#tabs');
      if (!n) return;
      n.classList.remove('dar', 'simge');
      if (PX.genis.matches || !n.clientWidth) return;
      const tasan = () =>
        [...n.children].some(a => a.lastElementChild.offsetWidth > a.clientWidth - 2) || n.scrollWidth > n.clientWidth;
      if (tasan()) {
        n.classList.add('dar');
        if (tasan()) n.classList.add('simge');
      }
      document.documentElement.style.setProperty(
        '--mek',
        Math.max(0, n.firstElementChild.offsetHeight - 56) + 'px',
      ); /* menü uzadıysa üstündeki çubuk da yukarı çıkar */
    }

    /* ---------- harita ----------
     Her bölüm tek canvas: 1 birim = 1 sprite pikseli, CSS 3 kat büyütür. Ders başına 35 birim (105 px) yükseklik. */
    const ADIM = 35,
      BAS = 20,
      SON = 34,
      BOSS = { slime: ['d', 108], sandik: ['d', 92], golem: ['d', 109], robot: ['c', 21] };
    const koyu = PX.koyu,
      ana = id => L_.filter(l => l.ch === id && !l.secmeli),
      yan = id => L_.filter(l => l.ch === id && l.secmeli),
      bitenler = ls => ls.filter(l => P().done[l.id]).length;
    const kisimlar = root.KISIMLAR.map((k, i) => ({
      no: i + 1,
      ad: k.ad,
      soru: k.soru,
      bos: k.bos,
      ch: [...k.ch].map(id => CH.find(c => c.id === id)),
    }));
    function haritaCiz(cv) {
      if (!cv.parentNode.clientWidth) return; /* kapalı kısım, açılınca çizilir */
      const ch = CH.find(x => x.id === cv.dataset.ch),
        ls = ana(ch.id),
        p = P(),
        [z, gok, sus] = PX.BOLUM[ch.id],
        n = PX.GOK[gok],
        c = cv.getContext('2d');
      const W = Math.ceil(cv.parentNode.clientWidth / 3),
        H = BAS + ls.length * ADIM + SON;
      cv.width = W;
      cv.height = H;
      cv.style.width = W * 3 + 'px';
      cv.style.height = H * 3 + 'px';
      c.imageSmoothingEnabled = false;
      c.fillStyle = n[1];
      c.fillRect(0, 0, W, H);
      PX.gok(c, W, H, gok, H - 18 - 24, 24, 0);
      c.fillStyle = n[1];
      c.fillRect(0, 0, W, H - 42);
      if (koyu()) {
        c.save();
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = PX.KOYU[gok];
        c.fillRect(0, 0, W, H);
        c.restore();
      }
      const o = koyu() ? { carp: PX.KARO } : undefined;
      for (let x = 0; x < W; x += 18) PX.zemin(c, z, x, H - 18, 18, false, true, true, true, o);
      const next = sirada();
      ls.forEach((l, i) => {
        const sag = i % 2,
          y = BAS + i * ADIM,
          k = x => (sag ? W - x - 18 : x),
          ok = p.done[l.id],
          simdi = l === next;
        for (let j = 0; j < 4; j++)
          PX.zemin(c, z, k(-10 + j * 18), y + 18, 18, false, false, sag ? j < 3 : true, sag ? true : j < 3, o);
        PX.ciz(c, 't', ok ? 11 : simdi ? 10 : 28, k(8), y, 18, 18);
        const koy = (q, no, b, ek) => PX.ciz(c, q, no, sag ? W - 30 - b : 30, y + 18 - b, b, b, ek);
        if (simdi) {
          const s = K.skin(p).renk.k;
          koy(s[0], s[1], s[0] === 'd' ? 16 : 24, { ters: s[3] ? !!sag : !sag });
        } else if (l.boss) {
          const b = BOSS[l.boss.tip];
          koy(b[0], b[1], b[0] === 'd' ? 16 : 24, {
            renk: b[1] === 92 ? undefined : l.boss.renk,
            ters: b[0] === 'c' && !sag,
          });
        } else if (l.oda) koy('c', l.oda.ariza ? 15 : 18, 24, { ters: !sag });
        else if (i % 3 === 1) {
          const s = sus[((i / 3) | 0) % 4];
          koy(s[0], +s.slice(1), 18);
        }
      });
    }
    const sirada = () => L_.find(l => !P().done[l.id] && !l.secmeli) || L_.find(l => !P().done[l.id]);
    /* Bir şey doğru çözülünce gidilecek yer: o dersten sonraki ilk bitmemiş ders. Sonrası bittiyse geride kalan. Bitmiş derse geri dönülmez. */
    const ileri = id => {
      const y = L_.filter(l => !l.secmeli),
        i = y.findIndex(l => l.id === id),
        acik = l => !P().done[l.id] && l.id !== id;
      return (i >= 0 && y.slice(i + 1).find(acik)) || y.find(acik) || L_.find(acik) || null;
    };
    const ileriDugme = (f, id) => {
      const n = ileri(id);
      btn(f, n ? 'Sonraki ders' : 'Ana sayfa', () => {
        location.hash = n ? 'ders-' + n.id : '';
      });
    };
    const hepsiniCiz = () => document.querySelectorAll('.yolw>canvas').forEach(haritaCiz);
    addEventListener('resize', hepsiniCiz);
    try {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(hepsiniCiz, 60));
    } catch (e) {
      /* yok */
    }
    /* bölüm başlığına ya da büyütece dokununca açılır: bölümler, arama ve süzgeç */
    const sade = t =>
      t
        .toLocaleLowerCase('tr')
        .replace(/[ıçğöşü]/g, c => 'icgosu'['ıçğöşü'.indexOf(c)])
        .replace(/signal/g, 'sinyal');
    const duz = h =>
        String(h || '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&\w+;/g, ' '),
      DIZIN = {},
      dizin = l =>
        DIZIN[l.id + (l.dil || '')] ||
        (DIZIN[l.id + (l.dil || '')] = sade(
          duz(l.konu) + ' ' + duz(l.gorev) + ' ' + (l.steps || []).map(s => s.baslik + ' ' + duz(s.gorev)).join(' '),
        ));
    const SUZ = [
      ['', 'Bölümler'],
      ['bitmemis', 'Bitmemiş'],
      ['tasarim', 'Tasarım'],
      ['yan', 'Yan yol'],
    ];
    function bolumSec(ara) {
      const n = sirada(),
        d = document.createElement('dialog');
      let suz = '';
      d.className = 'cele bolsec';
      d.setAttribute('aria-label', 'Ders bul');
      d.innerHTML = `<div class="bsust"><input type="search" id="dersara" placeholder="Ders ara" aria-label="Ders ara" autocomplete="off"><button type="button" class="btn ghost small" data-k="1">Kapat</button></div>
      <div class="suz" role="group" aria-label="Süzgeç">${SUZ.map(x => `<button type="button" data-s="${x[0]}" aria-pressed="${!x[0]}">${x[1]}</button>`).join('')}</div><div id="bsliste"></div>`;
      const satir = l =>
        `<li><a href="#ders-${l.id}" style="--cc:${CH_COL[l.ch]}"><span></span><b>${esc(l.title)}${l === n ? '<small>Sıra bunda</small>' : ''}</b><em>${P().done[l.id] ? '✓' : ''}</em></a></li>`;
      const yaz = () => {
        const q = sade($('#dersara', d).value.trim()),
          h = $('#bsliste', d);
        if (!q && !suz) {
          h.innerHTML = kisimlar
            .filter(k => k.ch.length)
            .map(
              k =>
                `<h3>${k.no}. ${esc(k.ad)}</h3><ul>${k.ch
                  .map(ch => {
                    const i = CH.indexOf(ch),
                      ls = ana(ch.id).length ? ana(ch.id) : yan(ch.id),
                      dn = bitenler(ls);
                    return `<li><button type="button" data-i="${i}" style="--cc:${CH_COL[ch.id]}"><span>${i + 1}</span><b>${esc(ch.title)}${n && n.ch === ch.id ? '<small>Sıra bunda</small>' : ''}</b><em>${dn === ls.length ? '✓' : dn + '/' + ls.length}</em></button></li>`;
                  })
                  .join('')}</ul>`,
            )
            .join('');
          return;
        }
        const uyar = l =>
            (suz === 'bitmemis'
              ? !P().done[l.id]
              : suz === 'tasarim'
                ? !!l.tasarim
                : suz === 'yan'
                  ? !!l.secmeli
                  : true) &&
            (!q || ad(l) || dizin(l).includes(q)),
          ad = l => {
            const b = [
              l.title,
              CH.find(c => c.id === l.ch).title,
              root.KAVRAM[l.id] ? root.KAVRAM[l.id].ad : '',
              root.ZOR[l.id] ? root.ZOR[l.id].title : '',
            ];
            return sade([l.id, ...b, ...(DIL.kod === 'tr' ? [] : b.map(DIL.cev))].join(' ')).includes(q);
          };
        if (q) {
          const ls = L_.filter(uyar),
            a = ls.filter(ad),
            b = ls.filter(l => !ad(l)),
            kume = (t, x) => (x.length ? `<h3>${t}</h3><ul>${x.map(satir).join('')}</ul>` : '');
          h.innerHTML =
            kume('Adında geçenler', a) + kume('İçinde geçenler', b) || '<p class="muted">Böyle bir ders yok.</p>';
          return;
        }
        h.innerHTML =
          kisimlar
            .map(k => {
              const ls = k.ch.flatMap(ch => L_.filter(l => l.ch === ch.id && uyar(l)));
              return ls.length ? `<h3>${k.no}. ${esc(k.ad)}</h3><ul>${ls.map(satir).join('')}</ul>` : '';
            })
            .join('') || '<p class="muted">Böyle bir ders yok.</p>';
      };
      document.body.appendChild(d);
      yaz();
      d.showModal();
      if (ara !== true) $('[data-k]', d).focus();
      $('#dersara', d).oninput = yaz;
      d.onclick = e => {
        if (e.target === d || e.target.closest('a') || e.target.closest('[data-k]')) {
          d.close();
          return;
        }
        const f = e.target.closest('[data-s]');
        if (f) {
          suz = f.dataset.s;
          d.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(x === f)));
          yaz();
          return;
        }
        const b = e.target.closest('[data-i]');
        if (!b) return;
        d.close();
        const c = main.querySelectorAll('.chap')[+b.dataset.i];
        ac(c);
        c.scrollIntoView({ block: 'start' });
      };
      d.onclose = () => d.remove();
    }
    /* kapalı kısmı ya da bitmiş bölümü açar */
    function ac(c) {
      const k = c.closest('details.kis');
      if (k) k.open = true;
      if (c.classList.contains('kapali')) {
        c.classList.remove('kapali');
      }
      hepsiniCiz();
    }
    /* yarım kalanlar: bitmemiş dersteki son deneme, başlanıp bırakılan ders ve kendi oyunun */
    function surenler(cont) {
      const p = P(),
        r = [],
        sat = (h, b, k) => r.push(`<a href="#${h}"><b>${b}</b><small>${k}</small></a>`);
      const dn = K.deney(p).kayit,
        son = [...dn].reverse().find(x => !p.done[x.ders] && L_.some(l => l.id === x.ders)),
        dl = son && L_.find(l => l.id === son.ders);
      if (dl)
        sat(
          'ders-' + dl.id,
          'Deneyine dön',
          esc(dl.title) + ', ' + dn.filter(x => x.ders === dl.id).length + ' deneme',
        );
      const yl = L_.find(
        l =>
          l !== cont &&
          l !== dl &&
          !p.done[l.id] &&
          ((p.step || {})[l.id] > 0 || (p.code[l.id] && p.code[l.id].trim() !== l.starter.trim())),
      );
      if (yl) sat('ders-' + yl.id, 'Yarım kalan ders', esc(yl.title));
      const m = K.MODS.filter(id => p.done[id]).length;
      if (m) sat('oyunum', 'Oyununa devam et', m + '/' + K.MODS.length + ' mekanik eklendi');
      else if (p.done.uyandir) sat('oyunum', 'Oyunum', 'karakterinle dolaş');
      return r.length ? `<nav class="band suren" aria-label="Kaldığın yerler">${r.join('')}</nav>` : '';
    }
    /* yan yol: haritanın altında açılan düz liste */
    const yanHtml = (ls, next, acik) =>
      ls.length
        ? `<details class="yan" ${acik || ls.includes(next) ? 'open' : ''}><summary>Yan yol <small>${bitenler(ls)}/${ls.length}, istersen</small></summary><ul class="konular">${ls.map(l => `<li><a href="#ders-${l.id}"><span>${esc(l.title)}</span>${P().done[l.id] ? yildiz(l.id) : ''}</a></li>`).join('')}</ul></details>`
        : '';
    function home() {
      ctx.updateTop(1);
      const p = P(),
        G = g();
      const next = sirada(),
        last = L_.find(l => l.id === p.last && !p.done[l.id]),
        cont = last || next || L_[L_.length - 1],
        done = L_.filter(l => p.done[l.id]).length,
        gor = last ? null : root.Atolye.oneri(p);
      const genis = PX.genis.matches,
        bolumler = () =>
          `<nav class="hbol" aria-label="${T('Dersin bölümleri')}">${kisimlar
            .filter(k => k.ch.length)
            .map(
              k =>
                `<h3>${k.no}. ${esc(T(k.ad))}</h3>${k.ch
                  .map(ch => {
                    const ls = ana(ch.id).length ? ana(ch.id) : yan(ch.id),
                      dn = bitenler(ls);
                    return `<button type="button" data-i="${CH.indexOf(ch)}" style="--cc:${CH_COL[ch.id]}" ${ch.id === cont.ch ? 'class="sira-bu"' : ''}><span></span><b>${esc(ch.title)}</b><em>${dn === ls.length ? '✓' : dn + '/' + ls.length}</em></button>`;
                  })
                  .join('')}`,
            )
            .join('')}</nav>`;
      main.innerHTML = `<h1 class="sr">Harita</h1>${genis ? '<div class="sut harita"><div class="s1">' : ''}
    ${kisimlar
      .map(k => {
        const kl = L_.filter(l => !l.secmeli && k.ch.some(c => c.id === l.ch)),
          kb = bitenler(kl),
          acik = k.ch.some(c => c.id === cont.ch);
        return (
          `<details class="kis" ${acik ? 'open' : ''}><summary class="kisim"><p>${k.no}. kısım: ${esc(k.ad)}</p><h2>${esc(k.soru)}</h2>${k.bos ? `<p>${esc(k.bos)}</p>` : ''}${kl.length ? `<span class="kareler"><b style="width:${(kb / kl.length) * 100}%"></b></span><p>${kb === kl.length ? 'Hepsi bitti' : kb + '/' + kl.length + ' ders bitti'}</p>` : ''}</summary>` +
          k.ch
            .map(ch => {
              const no = CH.indexOf(ch),
                ls = ana(ch.id),
                yl = yan(ch.id),
                say = ls.length ? ls : yl,
                dn = bitenler(say),
                m = ls.concat(yl).filter(l => K.MODS.includes(l.id));
              const kapali = dn === say.length && cont.ch !== ch.id;
              return `<section class="chap ${kapali ? 'kapali' : ''}" style="--cc:${CH_COL[ch.id]}"><header class="chap-h"><button type="button" class="sec" aria-haspopup="dialog" aria-label="Bölüm seç"></button><div><small>${no + 1}. bölüm <span aria-hidden="true">▾</span></small><h2>${esc(ch.title)}</h2></div><span class="chap-n" aria-label="${say.length} dersten ${dn} tanesi bitti">${dn}/${say.length}</span></header>
      <p class="chap-d">${esc(ch.desc || '')}${m.length ? ` <b>Oyununa eklenen: ${m.filter(l => p.done[l.id]).length}/${m.length} mekanik</b>` : ''}</p>
      ${
        ls.length
          ? `<div class="yolw"><canvas class="px" data-ch="${ch.id}" aria-hidden="true"></canvas><ol class="yol" style="padding-bottom:${SON * 3}px">${ls
              .map((l, i) => {
                const ok = p.done[l.id],
                  st = ok ? 'done' : l === next ? 'now' : '',
                  ex = (p.extra[l.id] || []).length,
                  tur = l.boss
                    ? 'Boss'
                    : l.bos
                      ? l.bos.ara
                        ? 'Ara görev'
                        : 'Boş sayfa'
                      : l.oda
                        ? l.oda.ariza
                          ? 'Bozuk kod'
                          : 'Robot odası'
                        : '';
                return `<li class="${st} ${i % 2 ? 'sagda' : ''}"><a href="#ders-${l.id}"><span class="nt"><b>${esc(l.title)}</b>${ok ? yildiz(l.id) : ''}${st === 'now' ? `<em>Sıra bunda${tur ? ' · ' + tur : ''}</em>` : !ok && tur ? `<em>${tur}</em>` : ''}${ex ? '<em>+' + ex + ' pratik</em>' : ''}</span></a></li>`;
              })
              .join('')}</ol></div>`
          : ''
      }${yanHtml(yl, next, !ls.length)}${root.Dosyalar.bolumHtml(p, ch.id)}${root.Atolye.bolumHtml(p, ch.id)}${kapali ? '<button type="button" class="btn ghost acil">Dersleri göster</button>' : ''}</section>`;
            })
            .join('') +
          '</details>'
        );
      })
      .join('')}
    <footer class="band foot"><p id="sync"></p>Kodlar tarayıcıda, sadeleştirilmiş bir GDScript ile çalışır. Çözümler gerçek Godot 4.7'de denendi. Piksel görseller: Kenney (kenney.nl), CC0. Bu uygulamanın Godot Foundation ile bağı yoktur ve onun onayını taşımaz.<br>© 2026 Umut Yıldız · <a href="#lisans">Lisans</a> · <a href="#gizlilik">Gizlilik</a> · <a href="#bildir">Hata bildir</a></footer>${genis ? '</div><aside class="s2">' : ''}
    <div class="devam${gor ? ' gor' : ''}">${gor ? `<p>${T('Bilgisayarın yanında mı? Sırada yarım saatlik bir Godot görevi var:')} <b>${esc(gor.ad)}</b></p>` : ''}<button type="button" class="btn ghost" id="arac" aria-label="Ders ara">${IC.ara}</button>${gor ? `<button type="button" class="btn ghost" id="sonra">${T('Şimdi değil')}</button><a class="btn big go" href="#proje-${gor.id}">${T('Göreve git')}</a>` : `<a class="btn big go" href="#ders-${cont.id}">${done ? (next ? 'Devam et' : 'Dönüp bak') : 'Başla'}</a>`}</div>${genis ? bolumler() + '</aside></div>' : ''}`;
      if (gor)
        $('#sonra').onclick = () => {
          root.Atolye.ertele(P(), gor.id);
          ctx.save();
          const y = scrollY;
          home();
          scrollTo(0, y);
        };
      main.querySelectorAll('.sec').forEach(b => {
        b.onclick = () => bolumSec();
      });
      $('#arac').onclick = () => bolumSec(true);
      main.querySelectorAll('.acil').forEach(b => {
        b.onclick = () => ac(b.closest('.chap'));
      });
      main.querySelectorAll('details.kis').forEach(k => k.addEventListener('toggle', hepsiniCiz));
      ctx.sync();
      chrome('harita');
      PX.hazir(hepsiniCiz);
      if (genis) {
        /* listeden bölüme gidilir, kaydırdıkça hangi bölümde olduğun listede görünür */
        const n = $('.hbol'),
          cl = [...main.querySelectorAll('.chap')],
          dg = [...n.querySelectorAll('[data-i]')];
        n.onclick = e => {
          const b = e.target.closest('[data-i]');
          if (!b) return;
          const c = cl[+b.dataset.i];
          ac(c);
          c.scrollIntoView({ block: 'start' });
        };
        const io = new IntersectionObserver(
          es =>
            es.forEach(x => {
              if (x.isIntersecting)
                dg.forEach(b => {
                  const bu = cl[+b.dataset.i] === x.target;
                  b.toggleAttribute('aria-current', bu);
                  if (bu) n.scrollTop = Math.max(0, b.offsetTop - n.offsetTop - n.clientHeight / 2);
                });
            }),
          { rootMargin: '-15% 0px -80% 0px' },
        );
        cl.forEach(c => io.observe(c));
      }
      if (done && next)
        requestAnimationFrame(() => {
          const e = $('.yol .now');
          if (e && e.getBoundingClientRect().bottom > innerHeight - 160) e.scrollIntoView({ block: 'center' });
        });
    }

    function yedekBagla() {
      const Y = ctx.yedek,
        so = $('#ysonuc'),
        de = (t, k) => {
          so.innerHTML = '';
          const p = document.createElement('p');
          p.className = k || '';
          p.textContent = t;
          so.appendChild(p);
        };
      const metin = m => {
        const t = document.createElement('textarea');
        t.className = 'ymet';
        t.readOnly = true;
        t.rows = 3;
        t.value = m;
        so.appendChild(t);
        t.focus();
        t.select();
      };
      $('#yindir').onclick = async () => {
        const m = Y.al(),
          ad = 'gdsprint-' + K.nstr(K.dnum(K.today())) + '.json';
        try {
          const dl = root.claude && root.claude.use ? await root.claude.use('downloads') : null;
          if (dl) await dl.save({ filename: ad, data: m });
          else {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([m], { type: 'application/json' }));
            a.download = ad;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          }
          de('Yedek dosyasını kaydettiysen hazırsın: ' + ad);
        } catch (e) {
          de('Dosya kaydedilmedi. "Kopyala"ya basıp yedeği notlarına yapıştırabilirsin.', 'hata');
        }
      };
      $('#ykopya').onclick = async () => {
        const m = Y.al();
        try {
          await navigator.clipboard.writeText(m);
          de('Yedek kopyalandı. Notlarına ya da kendine attığın bir mesaja yapıştır.');
        } catch (e) {
          de('Buradan kopyalayamadım. Aşağıdaki metnin hepsini seçip kopyala.');
          metin(m);
        }
      };
      $('#yyukle').onclick = () => {
        $('#ykutu').hidden = !$('#ykutu').hidden;
      };
      const bak = m => {
        let y;
        try {
          y = Y.oku(m);
        } catch (e) {
          de(e.message, 'hata');
          return;
        }
        de(
          (y.t ? tarih(K.dnum(K.dstr(new Date(y.t)))) + ' tarihli yedek, ' : 'Yedekte ') +
            y.ders +
            ' ders bitmiş. Şimdiki ilerlemen silinmez, ikisi birleşir. Aynı dersin iki farklı kodu varsa yeni tarihli olan kalır.',
        );
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.textContent = 'Geri yükle';
        so.appendChild(b);
        b.onclick = () => {
          try {
            Y.koy(y);
          } catch (e) {
            de('Yedek bozuk, geri yüklenemedi. İlerlemen aynı duruyor.', 'hata');
            return;
          }
          ctx.reroute();
          const s2 = $('#ysonuc');
          if (s2) s2.innerHTML = '<p>Yedek geri yüklendi.</p>';
        };
      };
      $('#ybak').onclick = () => bak($('#ymetin').value.trim());
      $('#ydosya').onchange = async e => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > 8e6) {
          de('Bu dosya bir yedek için fazla büyük.', 'hata');
          return;
        }
        bak(await f.text());
        e.target.value = '';
      };
    }

    /* ---------- soru kartı ---------- */
    let seri = 0; /* üst üste ilk denemede bilinen soru */
    let odakla = false; /* cevaptan sonra klavye ve ekran okuyucu yerini kaybetmesin */
    const odak = e => {
      e.tabIndex = -1;
      e.style.outline = 'none';
      e.focus({ preventScroll: true });
    };
    function card(host, id, tp, onDone, no) {
      if (odakla) {
        odakla = false;
        setTimeout(() => {
          const q = $('.qh', host);
          if (q && document.activeElement === document.body) odak(q);
        }, 0);
      }
      const L = L_.find(l => l.id === id),
        S =
          tp === 'y'
            ? { q: root.YENIDURUM[id][DIL.kod] || root.YENIDURUM[id].tr }
            : tp === 'b'
              ? { q: root.BOZ[id] }
              : tp === 'd'
                ? { q: K.cesit(id, 'h')[root.DUZELT[id].i] }
                : no === undefined
                  ? K.soru(P(), id, tp)
                  : { q: K.cesit(id, tp)[no], i: no },
        q = S.q;
      let wrong = 0,
        over = false,
        deneme = 0,
        sonKod = '';
      const head = `<p class="qh" style="--cc:${CH_COL[L.ch]}"><b>${TIP[tp]}</b> ${tp === 'y' ? '' : `<a href="#ders-${id}">${esc(L.title)}</a>`}</p>`;
      const finish = (txt, bulamadi) => {
        over = true;
        const first = !wrong;
        const f = document.createElement('div');
        f.className = 'aciklama';
        f.innerHTML = `<b>${first ? 'Doğru.' : bulamadi ? (tp === 'b' ? 'Cevap buydu.' : 'Suçlu bu satırdı.') : 'Buldun.'}</b> ${txt}${tp === 'y' ? `<p class="muted">${T('Bunu şu derste öğrendin:')} <a href="#ders-${id}">${esc(L.title)}</a></p>` : ''}`;
        host.appendChild(f);
        if (bulamadi) {
          seri = 0;
          K.snd('ok', 4);
        } else {
          seri = first ? seri + 1 : 0;
          if (seri > 1) f.insertAdjacentHTML('beforeend', `<p class="seri">${T`Üst üste ${seri} doğru`}</p>`);
          root.Efekt.dogru($('.siklar .ok', host) || f, Math.max(0, seri - 1), host);
        }
        onDone(first, f, first && deneme >= 3);
        odakla = true;
        odak(f);
        f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      if (tp === 'c' || tp === 's' || tp === 'y') {
        const op = q.o.map((o, i) => [o, i]);
        const r = K.dnum(K.today()) + id.length;
        for (let i = 0; i < r % op.length; i++) op.push(op.shift());
        host.innerHTML =
          tp === 'y'
            ? `${head}<p>${codeify(q.s)}</p><div class="siklar metin">${op.map(([o, i]) => `<button type="button" data-i="${i}">${codeify(o)}</button>`).join('')}</div>`
            : tp === 's'
              ? `${head}<p>${esc(q.s)}</p><div class="siklar metin">${op.map(([o, i]) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('')}</div>`
              : `${head}<p>${q.g ? codeify(q.g) : 'Bu kod çalışınca ekrana ne yazar?'}</p><pre class="kod">${root.Editor.hl(q.s)}</pre><div class="siklar">${op.map(([o, i]) => `<button type="button" data-i="${i}"><pre>${esc(o)}</pre></button>`).join('')}</div>`;
        $('.siklar', host).onclick = e => {
          const b = e.target.closest('button');
          if (!b || over || b.disabled) return;
          if (b.dataset.i === '0') {
            b.classList.add('ok');
            finish(codeify(q.a));
          } else {
            wrong++;
            b.classList.add('no');
            b.disabled = true;
            K.snd('no');
            const n = q.n && q.n[b.dataset.i - 1];
            if (n) {
              const p = document.createElement('p');
              p.className = 'neden';
              p.setAttribute('role', 'status');
              p.innerHTML = codeify(n);
              b.after(p);
            }
          }
        };
      } else if (tp === 'b') {
        /* bozan girdiyi bul: aynı girdi hatalı koda ve doğrusuna verilir */
        const y = q[DIL.kod] || q.tr,
          V = q.p.map(p => p.d),
          gor = new Set(),
          cagri = () => q.f + '(' + V.join(', ') + ')';
        host.innerHTML = `${head}<p>${codeify(y.g)}</p><p>${T("Kod çoğu zaman bu kurala uyuyor ama bir yerde yanılıyor. Aşağıdaki değerleri değiştirip Dene'ye bas. Kodun yanlış cevap verdiği değerleri bul.")}</p><pre class="kod">${root.Editor.hl(q.s.trimEnd())}</pre>
        <div class="girdi">${q.p.map((p, i) => `<div><code>${p.ad}</code>${typeof p.d === 'boolean' ? `<button type="button" class="btn ghost" data-g="${i}" aria-pressed="${p.d}" aria-label="${p.ad}"></button>` : `<span><button type="button" class="btn ghost" data-g="${i}" data-y="-1" aria-label="${T`${p.ad} azalt`}">−</button><output></output><button type="button" class="btn ghost" data-g="${i}" data-y="1" aria-label="${T`${p.ad} artır`}">+</button></span>`}</div>`).join('')}</div>
        <div class="acts"><button class="btn big bdene" type="button"></button><button class="btn ghost bgos" type="button" hidden>${T('Cevabı göster')}</button></div><div class="bres" role="status"></div>`;
        const ciz = () => {
          $('.bdene', host).innerHTML = `${T('Dene')}: <code>${cagri()}</code>`;
          host.querySelectorAll('.girdi>div').forEach((d, i) => {
            const p = q.p[i],
              v = V[i],
              o = $('output', d);
            if (o) {
              o.textContent = v;
              d.querySelectorAll('button').forEach(b => {
                b.disabled = over || (b.dataset.y < 0 ? v <= p.en : v >= p.cok);
              });
            } else {
              const b = $('button', d);
              b.textContent = v;
              b.setAttribute('aria-pressed', v);
              b.disabled = over;
            }
          });
        };
        const degis = (b, kat) => {
          const i = +b.dataset.g,
            p = q.p[i];
          if (over) return;
          V[i] = b.dataset.y ? Math.max(p.en, Math.min(p.cok, V[i] + b.dataset.y * (p.adim || 1) * kat)) : !V[i];
          ciz();
        };
        /* basılı tutunca hızlı değişir */
        let say = 0;
        const dur = () => {
          clearTimeout(say);
          say = 0;
        };
        const g = $('.girdi', host);
        g.onclick = e => {
          const b = e.target.closest('button');
          if (b && !b.disabled) degis(b, 1);
        };
        g.onpointerdown = e => {
          const b = e.target.closest('[data-y]');
          dur();
          if (!b) return;
          const git = () => {
            if (!b.isConnected || b.disabled) return dur();
            degis(b, 1);
            say = setTimeout(git, 110);
          };
          say = setTimeout(git, 450);
        };
        g.onpointerup = g.onpointerleave = g.onpointercancel = dur;
        g.oncontextmenu = e => e.preventDefault();
        const kutu = r =>
          `<div class="kiyas"><div><b>${T('Kodun cevabı')}</b><pre>${esc(r[0])}</pre></div><div><b>${T('Kurala göre')}</b><pre>${esc(r[1])}</pre></div></div>`;
        const bozdu = (r, bakti) => {
          over = true;
          ciz();
          $('.bres', host).innerHTML = `<p><code>${cagri()}</code></p>${kutu(r)}`;
          $('.acts', host).hidden = true;
          finish(codeify(y.a), bakti);
        };
        $('.bdene', host).onclick = () => {
          if (over) return;
          K.unlockAudio();
          const r = root.BOZ_DENE(q, V);
          if (r[0] !== r[1]) return bozdu(r);
          const c = cagri();
          if (!gor.has(c)) {
            gor.add(c);
            deneme++;
          }
          K.snd('no');
          if (deneme >= 5) $('.bgos', host).hidden = false;
          $('.bres', host).innerHTML =
            `<p><code>${c}</code> → <code>${esc(r[0])}</code>. ${T('Kurala göre de cevap bu, kod burada yanılmıyor. Değerleri değiştirip yine dene.')}</p>${deneme >= 2 ? `<p class="neden">${codeify(y.hint)}</p>` : ''}`;
        };
        $('.bgos', host).onclick = () => {
          const b = root.BOZ_CEVAP(q);
          wrong++;
          V.splice(0, V.length, ...b);
          bozdu(root.BOZ_DENE(q, V), 1);
        };
        ciz();
      } else if (tp === 'h' || tp === 'd') {
        /* hatalı satır belli olunca: hata avında doğrusu görünür, "bul ve düzelt"te kod düzenlenir */
        const bulundu = bulamadi => {
          const t = $(`[data-l="${q.l}"]`, host);
          t.classList.add('ok');
          if (tp === 'h') {
            $('code', t).innerHTML = `<s>${$('code', t).innerHTML}</s>\n${root.Editor.hl(q.d).trimEnd()}`;
            finish(codeify(q.a), bulamadi);
            return;
          }
          const n = $('.ipuc', host);
          if (n) n.remove();
          $('.satirlar', host).remove();
          $('.bulsoz', host).textContent = bulamadi
            ? T`Hatalı satır ${q.l}. satırdı. Şimdi onu düzelt.`
            : T`Buldun, hata ${q.l}. satırda. Şimdi onu düzelt.`;
          const k = document.createElement('div');
          host.append(k);
          k.innerHTML = `<div class="ked"></div><div class="acts"><button class="btn big krun" type="button">Çalıştır</button><button class="btn ghost ksol" type="button" hidden>Çözümü göster</button></div><div class="kres" role="status"></div>`;
          const ed = root.Editor(
              $('.ked', k),
              q.s,
              () => {},
              () => $('.krun', k).click(),
            ),
            ta = $('textarea', k),
            son = q.s.split('\n').slice(0, q.l).join('\n').length;
          ed.sifirKur({
            bas: q.s,
            bitti: () => {
              $('.kres', k).innerHTML = '';
            },
          });
          ta.focus({ preventScroll: true });
          ta.setSelectionRange(son, son);
          k.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          $('.krun', k).onclick = () => {
            if (over) return;
            K.unlockAudio();
            const kod = ed.get(),
              r = root.DUZELT_DENE(q, root.DUZELT[id].v, kod),
              R = $('.kres', k);
            if (!r) {
              R.innerHTML = '';
              $('.acts', k).hidden = true;
              return finish(codeify(q.a));
            }
            K.snd('no');
            if (kod !== sonKod) {
              deneme++;
              sonKod = kod;
            }
            ed.mark(r.line || 0);
            if (deneme >= 3) $('.ksol', k).hidden = false;
            const ik = (a, b) =>
              `<div class="kiyas"><div><b>${T('Şu an')}</b><pre>${esc(a) || '<i>boş</i>'}</pre></div><div><b>${T('Olması gereken')}</b><pre>${esc(b)}</pre></div></div>`;
            R.innerHTML = r.bozuk
              ? `<p class="neden">${T('Yalnızca hatalı satırı değiştir. Şu parça kodda aynen kalmalı:')} <code>${esc(r.bozuk)}</code></p>`
              : r.hata
                ? `<div class="errbox"><b>${r.line ? T`Satır ${r.line}` : T('Hata')}</b><p>${esc(r.hata)}</p></div>`
                : `${r.yerine ? `<p>${T('Bu çıktı doğru. Ama kodda şu parça böyle olunca yanlış çıkıyor:')} <code>${esc(r.yerine)}</code></p>` : ''}${ik(r.cikti, r.beklenen)}`;
            if (q.hint) R.insertAdjacentHTML('beforeend', `<p class="neden">${codeify(q.hint)}</p>`);
          };
          $('.ksol', k).onclick = () => {
            wrong++;
            $('.kres', k).innerHTML =
              `<pre class="kod">${root.Editor.hl(q.d.trim())}</pre><p class="muted">Çözüme baktığın için daha az puan alırsın. Şimdi kendin yazıp çalıştır.</p>`;
          };
        };
        host.innerHTML = `${head}${q.actual === undefined ? `<p>${q.g ? esc(q.g) : 'Satırlardan birinde hata var, <b>bul ve dokun.</b>'} Çıktı şu olmalıydı:</p><pre class="bek">${esc(q.out)}</pre>` : `<p>${q.g ? codeify(q.g) : 'Bu kod yanlış çalışıyor.'}</p><div class="kiyas"><div><b>${/^HATA:/.test(q.actual) ? 'Şu an hata veriyor' : 'Şu an'}</b><pre>${esc(q.actual.replace(/^HATA:/, '')) || '<i>boş</i>'}</pre></div><div><b>Olması gereken</b><pre>${esc(q.out)}</pre></div></div><p class="bulsoz">${tp === 'd' ? T('Önce hatalı satırı bul ve dokun, sonra düzelteceksin.') : 'Hatalı satırı bul ve dokun.'}</p>`}<ol class="satirlar">${q.s
          .split('\n')
          .map(
            (l, i) =>
              `<li><button type="button" data-l="${i + 1}" ${l.trim() ? '' : 'disabled'}><span>${i + 1}</span><code>${root.Editor.hl(l).trimEnd() || ' '}</code></button></li>`,
          )
          .join('')}</ol>`;
        $('.satirlar', host).onclick = e => {
          const b = e.target.closest('button');
          if (!b || over || b.disabled) return;
          const l = +b.dataset.l;
          if (l === q.l || l === q.l2) {
            bulundu();
          } else {
            wrong++;
            b.classList.add('no');
            b.disabled = true;
            K.snd('no');
            if (wrong > 1) {
              bulundu(1);
            } else {
              const n =
                $('.ipuc', host) ||
                host.appendChild(Object.assign(document.createElement('p'), { className: 'muted ipuc' }));
              n.innerHTML = q.hint
                ? T('Bu satır sağlam.') + ' ' + codeify(q.hint) + ' ' + T('Bir hakkın daha var.')
                : 'Bu satır sağlam. Kodu baştan, satır satır kafanda çalıştır. Bir hakkın daha var.';
            }
          }
        };
      } else {
        const key = '__k:' + id + (S.i ? ':' + S.i : '');
        host.innerHTML = `${head}<p>${codeify(q.g)}</p><div class="ked"></div><div class="acts"><button class="btn big krun" type="button">Çalıştır</button><button class="btn ghost ksol" type="button" hidden>Çözümü göster</button></div><div class="kres"></div>`;
        const ed = root.Editor(
          $('.ked', host),
          P().code[key] || q.s,
          v => {
            P().code[key] = v;
            ctx.save();
          },
          () => $('.krun', host).click(),
        );
        ed.sifirKur({
          bas: q.s,
          bitti: () => {
            $('.kres', host).innerHTML = '';
          },
        });
        let runs = 0,
          peek = false;
        $('.krun', host).onclick = () => {
          K.unlockAudio();
          const r = EN.runTests({ tests: q.t }, GD.duzelt(ed.get()));
          runs++;
          if (!r.passed && !r.compileError && ed.get() !== sonKod) {
            deneme++;
            sonKod = ed.get();
          }
          ed.mark(r.compileError ? r.compileError.line : (r.results.find(x => x.line) || {}).line);
          $('.kres', host).innerHTML = r.compileError
            ? `<div class="errbox"><b>Satır ${r.compileError.line}</b><p>${esc(r.compileError.msg)}</p></div>`
            : `<ul class="tests">${r.results.map(x => `<li class="${x.ok ? 'ok' : 'no'}"><span class="mk">${x.ok ? '✓' : '✗'}</span><div><code>${esc(x.label)}</code>${x.ok ? '' : `<p class="e">${esc(x.err || x.ipucu || x.msg || x.exp + ' olmalıydı, ' + x.got + ' çıktı')}</p>`}</div></li>`).join('')}</ul>`;
          if (!r.passed && q.hint)
            $('.kres', host).insertAdjacentHTML('afterbegin', `<p class="neden" role="status">${codeify(q.hint)}</p>`);
          if (r.passed && !over) {
            delete P().code[key];
            if (peek) wrong++;
            finish('Testlerin hepsi geçti.');
          } else if (!r.passed) {
            K.snd('no');
            if (runs >= 3) $('.ksol', host).hidden = false;
          }
        };
        $('.ksol', host).onclick = () => {
          peek = true;
          $('.kres', host).innerHTML =
            `<pre class="kod">${root.Editor.hl(q.z)}</pre><p class="muted">Çözüme baktığın için daha az puan alırsın. Şimdi kendin yazıp çalıştır.</p>`;
        };
      }
    }
    /* üç yanlış denemeden sonra çözülen konu yakında yine gelir (game.js answer), nedeni burada yazar */
    const yakinda = (f, id, zorla) => {
      const s = g().srs[id];
      if (!zorla || !s || s.t - K.dnum(K.today()) > 3) return;
      const p = document.createElement('p');
      p.className = 'muted';
      p.textContent = T('Uğraştırdı, o yüzden bu konu birkaç gün içinde yine gelecek.');
      f.append(p);
    };
    const xpFor = (tp, first) => (first ? (tp === 'k' ? 10 : 5) : 2);

    /* ---------- günlük ve tekrar ---------- */
    const YG = root.YeniGorunum;
    const bitti = (h, bas, metin, dug, ch) => {
      h.innerHTML = `<div class="yd-sahne"><canvas aria-hidden="true"></canvas></div><div class="yd-odul"><h2>${bas}</h2><p>${metin}</p>${dug}</div>`;
      YG.kutla($('canvas', h), ch, { P: P() });
    };
    function daily() {
      ctx.updateTop();
      chrome(null);
      const p = P(),
        D = K.daily(p),
        du = K.due(p).length;
      if (!D) {
        main.innerHTML = `${YG.ust('Günün 3 sorusu', '')}<section class="band"><h1>Önce bir ders</h1><p>Her gün, bitirdiğin derslerden üç kısa soru gelir: birinde hatayı bulursun, birinde çıktıyı tahmin edersin, birinde kısa bir kod yazarsın. Önce ilk dersi bitirmen gerek.</p><a class="btn big" href="#ders-${L_[0].id}">İlk derse git</a></section>`;
        return;
      }
      ctx.save();
      const i = [0, 1, 2].find(x => !D.ok.includes(x));
      main.innerHTML = `${YG.ust('', '', { oran: (D.ok.length / 3) * 100 })}<section class="${i === undefined ? '' : 'band'}"><h1 class="sr">Günün 3 sorusu</h1><div id="kart"></div></section>`;
      const h = $('#kart'),
        sch = L_.find(l => l.id === D.q[0][1]).ch;
      if (i === undefined)
        return bitti(
          h,
          'Üçü de tamam',
          'Yarın yenileri gelir.',
          `<a class="btn big" href="#${du ? 'tekrar' : ''}">${du ? du + ' konuyu tekrar et' : 'Ana sayfa'}</a>${du ? '<a class="btn ghost" href="#">Ana sayfa</a>' : ''}`,
          sch,
        );
      const [tp, id] = D.q[i];
      card(h, id, tp, (first, f, zorla) => {
        let son = null;
        reward(() => {
          K.answer(P(), id, tp, first, zorla);
          const a = K.addXp(P(), xpFor(tp, first));
          son = K.dailyDone(P(), i);
          return son ? { n: a.n + son.n, up: son.up || a.up } : a;
        });
        yakinda(f, id, zorla);
        {
          const y = $('#ydyol');
          if (y) y.style.width = (K.daily(P()).ok.length / 3) * 100 + '%';
        }
        if (son) K.confetti(120);
        btn(f, son ? 'Bitir' : 'Sonraki soru', daily);
      });
    }
    function btn(f, t, fn) {
      const b = document.createElement('button');
      b.className = 'btn big';
      b.type = 'button';
      b.textContent = t;
      b.onclick = () => {
        fn();
        scrollTo(0, 0);
      };
      f.appendChild(b);
    }
    let tur = 0,
      duzeltti = false; /* bir oturumda en fazla bir "Bul ve düzelt" */
    function review() {
      ctx.updateTop();
      chrome(null);
      const p = P(),
        G = g(),
        du = K.due(p);
      if (!du.length) {
        const n = K.pool(p)
          .map(l => G.srs[l.id])
          .filter(Boolean)
          .map(s => s.t)
          .sort((a, b) => a - b)[0];
        const m = `<span>${n ? 'Sıradaki tekrar ' + tarih(n) + '.' : 'Bitirdiğin dersler buraya düşer.'}</span> <span>Bildiğin konuyu gittikçe daha seyrek sorarız: 1, 3, 7, 21, sonra 60 gün arayla. Takıldığın konu ertesi gün yine gelir, sonra da ötekilerden daha sık sorulur.</span>`;
        if (tur) {
          G.tek = K.today();
          ctx.save();
          main.innerHTML =
            YG.ust('', '', { oran: 100 }) + '<section><h1 class="sr">Tekrar</h1><div id="kart"></div></section>';
          bitti($('#kart'), tur + ' konuyu tazeledin', m, '<a class="btn big" href="#">Ana sayfa</a>', 't');
          K.confetti(70);
        } else
          main.innerHTML = `${YG.ust('Tekrar', '')}<section class="band"><h1>Bekleyen tekrar yok</h1><p>${m}</p><a class="btn big" href="#">Ana sayfa</a></section>`;
        tur = 0;
        duzeltti = false;
        return;
      }
      const id = du[0].id,
        tp = K.tur(p, id, duzeltti);
      main.innerHTML = `${YG.ust('', '', { oran: (tur / Math.max(1, tur + du.length)) * 100 })}<section class="band"><h1 class="sr">Tekrar</h1><p class="muted">${du.length} konu kaldı</p><div id="kart"></div></section>`;
      card($('#kart'), id, tp, (first, f, zorla) => {
        tur++;
        if (tp === 'd') duzeltti = true;
        if (tp === 'b') zorla = false;
        /* değer denemek bu sorunun kendisi */ reward(() => {
          K.answer(P(), id, tp, first, zorla);
          return K.addXp(P(), xpFor(tp, first));
        });
        yakinda(f, id, zorla);
        btn(f, 'Devam', review);
      });
    }
    function bonus(id) {
      const L = L_.find(l => l.id === id);
      ctx.updateTop();
      chrome(null);
      main.innerHTML = `${YG.ust('Bonus görev', ctx.geri())}<section class="band"><h1>Üçüncü yıldız</h1><div id="kart"></div></section>`;
      card(
        $('#kart'),
        id,
        'k',
        (first, f) => {
          const r = reward(() => K.bonus(P(), id));
          if (r.first) {
            K.confetti(70);
            K.snd('win');
          }
          const y = document.createElement('p');
          y.innerHTML = yildiz(id);
          f.appendChild(y);
          ileriDugme(f, id);
        },
        0,
      );
    }
    /* ---------- konuya özel kısa alıştırmalar ---------- */
    const prn = id => K.cesit(id, 'k').length - 1,
      prok = (id, i) => (((g().pr || {})[id] || 0) >> i) & 1;
    function pratikHtml(id) {
      const n = Q[id] ? prn(id) : 0;
      if (!n) return '';
      return `<p class="muted">Bu konudan ${n} kısa alıştırma. Her biri birkaç dakika sürer.</p><p class="pratikler">${Array.from({ length: n }, (_, i) => `<a class="btn ghost small ${prok(id, i + 1) ? 'tamam' : ''}" href="#pratik-${id}-${i + 1}" aria-label="${i + 1}. alıştırma${prok(id, i + 1) ? ', çözüldü' : ''}">${prok(id, i + 1) ? IC.tik : ''}${i + 1}</a>`).join('')}</p>${ekHtml(id)}`;
    }
    /* yeni soru türleri: pratik-kosul-break, pratik-kosul-fix. Çözülenler pr sayısının 28. ve 29. bitinde durur. */
    const EKTUR = { break: ['b', 28, 'BOZ'], fix: ['d', 29, 'DUZELT'] },
      ekTur = id => Object.entries(EKTUR).filter(([, t]) => (root[t[2]] || {})[id]);
    const ekHtml = id => {
      const l = ekTur(id);
      return l.length
        ? `<p class="pratikler">${l.map(([ad, [tp, bit]]) => `<a class="btn ghost small ${prok(id, bit) ? 'tamam' : ''}" href="#pratik-${id}-${ad}">${prok(id, bit) ? IC.tik : ''}${T(TIP[tp])}</a>`).join('')}</p>`
        : '';
    };
    const pratikXp = (id, i, first) =>
      reward(() => {
        const yeni = !prok(id, i),
          G = g();
        G.pr = G.pr || {};
        G.pr[id] = (G.pr[id] || 0) | (1 << i);
        return yeni ? K.addXp(P(), first ? 10 : 3) : { n: 0, up: 0 };
      });
    function pratik(h) {
      const e = /^([\w-]+)-(break|fix)$/.exec(h),
        E = e && EKTUR[e[2]];
      if (e) {
        const id = e[1];
        if (!ekTur(id).some(([ad]) => ad === e[2])) return false;
        ctx.updateTop();
        chrome(null);
        main.innerHTML = `${YG.ust('', ctx.geri())}<section class="band"><h1 class="sr">Kısa alıştırma</h1><div id="kart"></div></section>`;
        card($('#kart'), id, E[0], (first, f) => {
          pratikXp(id, E[1], first);
          const s = ekTur(id).find(([, t]) => !prok(id, t[1]));
          if (s)
            btn(f, 'Sıradaki alıştırma', () => {
              location.hash = 'pratik-' + id + '-' + s[0];
            });
          else ileriDugme(f, id);
        });
        return true;
      }
      const m = /^([\w-]+?)-(\d+)$/.exec(h),
        L = m && L_.find(l => l.id === m[1]),
        i = m && +m[2];
      if (!L || !Q[L.id] || i < 1 || i > prn(L.id)) return false;
      ctx.updateTop();
      chrome(null);
      const n = prn(L.id);
      main.innerHTML = `${YG.ust(`Alıştırma ${i}/${n}`, ctx.geri())}<section class="band"><h1 class="sr">Kısa alıştırma</h1><div id="kart"></div></section>`;
      card(
        $('#kart'),
        L.id,
        'k',
        (first, f) => {
          pratikXp(L.id, i, first);
          const s = Array.from({ length: n }, (_, j) => ((i + j) % n) + 1).find(j => !prok(L.id, j));
          if (s)
            btn(f, 'Sıradaki alıştırma', () => {
              location.hash = 'pratik-' + L.id + '-' + s;
            });
          else ileriDugme(f, L.id);
        },
        i,
      );
      return true;
    }

    /* ---------- kendi oyunun ---------- */
    const MAD = {
      zipla: 'Zıplama',
      dash: 'Dash',
      duvar: 'Duvar zıplaması',
      hasar: 'Can ve hasar',
      ates: 'Ateş',
      kamera: 'Kamera',
      dusman: 'Düşman zekâsı',
      toplama: 'Puan ve kombo',
      ziphis: 'Zıplama hesabı ve ağır düşüş',
      esneme: 'Ezilme ve uzama',
      vurus: 'Vuruşta donma',
      travma: 'Screen shake',
      butce: 'Efekt bütçesi',
      kaynak: 'Düşman türleri',
      'boss-s': 'Hız iksirleri',
      sahneuret: 'Slime yuvası',
      arayuz: 'Can çubuğu ve duraklatma',
      'boss-g': 'Altın Koşusu',
      bfs: 'Gölge',
      astar: 'Fenerler',
      zindan: 'Mağara',
      koni: 'Düşmanların görüşü',
      ganimet: 'Sandıklar',
      komut: 'Geri al',
      kayit: 'Hayalet',
      dalga: 'Arena',
      'boss-r': 'Zor mod',
      final: 'Kendi bölümün',
    };
    /* Kullanıcının dersi geçen kodu. Eski sürümde bitirilen dersler için editördeki kod testleri geçiyorsa o alınır. */
    const kaldi = new Map();
    function mods() {
      const p = P(),
        G = g(),
        o = {};
      let ch = 0;
      for (const k of K.MODS) {
        if (!p.done[k]) continue;
        if (!G.ok[k] && p.code[k] && kaldi.get(k) !== p.code[k]) {
          if (
            EN.runTests(
              L_.find(l => l.id === k),
              p.code[k],
            ).passed
          ) {
            G.ok[k] = p.code[k];
            ch = 1;
          } else kaldi.set(k, p.code[k]);
        }
        if (G.ok[k]) o[k] = G.ok[k];
      }
      if (ch) ctx.save();
      return o;
    }
    let sel = null,
      zor = false;
    /* Zıplama dersinden önce: kendi karakterinle ilk sahne, hazır kodla Çayır, gerisi kilitli */
    let onsel = null;
    function ilkOyun() {
      const p = P(),
        bitmis = Object.keys(K.ILK)
          .filter(k => p.done[k])
          .reverse(),
        ders = id => L_.find(l => l.id === id);
      const k = bitmis.find(id => p.code[id] && EN.runTests(ders(id), p.code[id]).passed) || bitmis[0],
        hazir = onsel === 'cayir' || !k; /* bozulmuş kod yerine dersin çözümü */
      const src = hazir
          ? ders('zipla').cozum
          : p.code[k] && EN.runTests(ders(k), p.code[k]).passed
            ? p.code[k]
            : ders(k).cozum,
        C = K.LEVELS[0];
      const tas = (id, no, ad, alt, on) =>
        `<button type="button" data-b="${id}" ${no ? '' : 'disabled'} class="${on ? 'on' : ''}"><b>${no || IC.kilit}</b>${ad}<small>${alt}</small></button>`;
      const bas = `<h1>${T('Oyunum')}</h1>${root.sozHtml(p)}`,
        bol = `<div class="bolumler">${tas('ilk', k ? 1 : 0, T('İlk sahne'), k ? T('senin kodun') : T('ilk dersle açılır'), !hazir)}${tas('cayir', 2, C.ad, T('hazır kodla'), hazir)}${K.LEVELS.slice(
          1,
        )
          .map(l =>
            tas(
              l.id,
              0,
              l.ad,
              l.ders
                .map(d => root.T(MAD[d]))
                .slice(0, 2)
                .join(', ') + (l.ders.length > 2 ? '…' : ''),
            ),
          )
          .join('')}</div>`,
        acik = `<p>${hazir ? T('Bu bölüm şimdilik hazır kodla çalışıyor. Zıplama dersinde aynı kodu sen yazacaksın.') : T`Karakterin "${esc(T(ders(k).title))}" dersindeki kodunla oynuyor.`}</p>`,
        dug = `<p class="pad"><a class="btn ghost" href="#ders-${sirada().id}">${k ? T('Sıradaki derse geç') : T('İlk derse başla')}</a> <a class="btn ghost" href="#oda">${T('Kendi odanı kur')}</a></p>`;
      main.innerHTML = PX.genis.matches
        ? sut('oyunum', bas + acik + '<div id="vis"></div>', `<h2>${T('Oyunun bölümleri')}</h2>` + bol + dug)
        : `<section class="band">${bas}${bol}
      ${acik}<div id="vis"></div>
      ${dug}</section>`;
      const tus = ['ui_left', 'ui_right', ...(hazir || k === 'yerde' || k === 'firlat' ? ['jump'] : [])],
        vis = { kind: 'stage', startText: T('Başlat'), buttons: tus };
      if (hazir)
        Object.assign(vis, {
          sade: true,
          enumName: 'State',
          make: () =>
            new K.Koca({ zipla: src }, C.rows, {
              bolum: Object.assign({}, C, { ek: {} }),
              zor: false,
              kat: 1,
              g: {},
              kaydet: () => {},
            }),
        });
      else vis.level = K.ILK_SAHNE;
      const api = root.Stage({ vis }, $('#vis'), () => src);
      ctx.setStop(api.stop);
      $('.bolumler').onclick = e => {
        const b = e.target.closest('[data-b]');
        if (!b || b.disabled) return;
        onsel = b.dataset.b;
        ctx.reroute();
      };
    }
    function game() {
      ctx.updateTop();
      chrome('oyunum');
      const p = P(),
        G = g(),
        M = mods();
      G.kapali = G.kapali || {};
      G.rek = G.rek || {};
      G.iz = G.iz || {};
      const row = k =>
        `<li class="${M[k] ? 'on' : ''}"><i>${M[k] ? IC.tik : IC.kilit}</i><a href="#ders-${k}">${MAD[k]}</a>${M[k] && K.KAPANIR.includes(k) ? `<button type="button" class="ac" data-ac="${k}" aria-label="${MAD[k]}" aria-pressed="${!G.kapali[k]}">${G.kapali[k] ? 'Kapalı' : 'Açık'}</button>` : ''}${p.done[k] && !M[k] ? '<small>Kodun şu an testlerden geçmiyor. Derse dönüp yeniden çalıştır.</small>' : K.CEKIRDEK.includes(k) ? '' : `<small class="bilgi">${M[k] ? K.EKLER[k] : T`"${esc(T(L_.find(l => l.id === k).title))}" dersiyle gelir.`}</small>`}</li>`;
      if (!M.zipla && !p.done.zipla) return ilkOyun();
      if (!M.zipla) {
        main.innerHTML = `<section class="band"><h1>Oyunum</h1>${root.sozHtml(P())}<p>Zıplama dersindeki kodun şu an testlerden geçmiyor. Derse dönüp yeniden çalıştır.</p><a class="btn big" href="#ders-zipla">Zıplama dersine git</a></section>`;
        return;
      }
      if (!M['boss-r']) zor = false;
      const open = l => l.ders.every(d => M[d]),
        key = l => l.id + (zor ? '!' : ''),
        sn = t => t.toFixed(1) + ' sn';
      const puan = l =>
        l.tur === 'magara'
          ? G.rek[key(l)]
            ? 'Kat ' + G.rek[key(l)]
            : 'Yeni'
          : l.tur === 'arena'
            ? G.rek[key(l)]
              ? G.rek[key(l)] + ' düşman'
              : 'Yeni'
            : G.best[key(l)]
              ? sn(G.best[key(l)])
              : 'Yeni';
      if (!sel || !open(K.LEVELS.find(l => l.id === sel)))
        sel = (K.LEVELS.find(l => open(l) && puan(l) === 'Yeni') || K.LEVELS[0]).id;
      const ekler = K.MODS.filter(k => !K.CEKIRDEK.includes(k)),
        acik = ekler.filter(k => p.done[k]),
        kapa = ekler.filter(k => !p.done[k]),
        ul = a => `<ul class="modlar">${a.map(row).join('')}</ul>`,
        sureli = K.LEVELS.filter(l => open(l) && l.tur !== 'magara' && l.tur !== 'arena'),
        his = K.HIS.some(k => M[k]);
      const bas = `<h1>Oyunum</h1>${root.sozHtml(P())}`,
        bol = `<div class="bolumler">${K.LEVELS.map(
          (l, i) =>
            `<button type="button" data-b="${l.id}" ${open(l) ? '' : 'disabled'} class="${l.id === sel ? 'on' : ''}"><b>${open(l) ? i + 1 : IC.kilit}</b>${l.ad}<small>${
              open(l)
                ? puan(l)
                : l.ders
                    .filter(d => !M[d])
                    .map(d => root.T(MAD[d]))
                    .slice(0, 2)
                    .join(', ') + (l.ders.filter(d => !M[d]).length > 2 ? '…' : '')
            }</small></button>`,
        ).join('')}</div>`,
        zorb = `${M['boss-r'] ? `<div class="pad"><button type="button" class="btn ghost" id="zor" aria-pressed="${zor}">Zor mod: ${zor ? 'açık' : 'kapalı'}</button></div>` : ''}`,
        sah = '<div id="vis"></div><p id="rekor" class="rekor" role="status"></p>',
        odal = '<p class="pad"><a class="btn ghost" href="#oda">Kendi odanı kur</a></p>',
        sur = `${M['boss-r'] ? `<h2>Sürelerin</h2><table class="sureler"><thead><tr><th>Bölüm</th><th>Normal</th><th>Zor</th></tr></thead><tbody>${sureli.map(l => `<tr><th scope="row">${l.ad}</th><td>${G.best[l.id] ? sn(G.best[l.id]) : '-'}</td><td>${G.best[l.id + '!'] ? sn(G.best[l.id + '!']) : '-'}</td></tr>`).join('')}</tbody></table>` : ''}`,
        yap = `<h2>Karakterinin yapabildikleri</h2>${ul(K.CEKIRDEK)}`,
        ekl = `<h2>Oyununa eklenenler</h2>${acik.length ? ul(acik) : ''}${kapa.length ? `<p class="muted">Sıradakiler</p>${ul(kapa.slice(0, 3))}` : ''}${kapa.length > 3 ? `<details class="kalan"><summary>${kapa.length - 3} ek daha var</summary>${ul(kapa.slice(3))}</details>` : ''}`;
      main.innerHTML = PX.genis.matches
        ? sut(
            'oyunum',
            bas + sah,
            `<h2>${T('Oyunun bölümleri')}</h2>` + bol + zorb + odal,
            `<div>${yap}${sur}</div><div>${ekl}</div>`,
          )
        : `<section class="band">${bas}
      ${bol}
      ${zorb}
      ${sah}
      ${odal}
      ${sur}
      ${yap}
      ${ekl}</section>`;
      const lv = K.LEVELS.find(l => l.id === sel),
        bk = key(lv),
        E = root.OyunEk;
      let kat = 1,
        surer = false,
        mesaj = '';
      const yaz = t => {
          const r = $('#rekor');
          if (r) r.textContent = t;
        },
        kart = () => {
          const b = $(`[data-b="${lv.id}"] small`);
          if (b) b.textContent = puan(lv);
        };
      const rekor = n => {
        const eski = G.rek[bk] || 0;
        if (n > eski) {
          G.rek[bk] = n;
          ctx.save();
          kart();
        }
        return n > eski;
      };
      const make = () => {
        if (!surer) kat = 1;
        surer = false;
        const h = E ? E.hazirla(lv, M, { kat }) : { rows: lv.rows, ek: {} };
        mesaj = h.mesaj || '';
        return new K.Koca(M, h.rows, {
          bolum: Object.assign({}, lv, { ek: h.ek }),
          zor,
          kat,
          g: G,
          iz: G.iz[bk] && G.iz[bk].s,
          kaydet: ctx.save,
        });
      };
      const dugme = [
        ...(M.komut ? [{ k: 'geri', t: 'Geri al' }] : []),
        ...(M.arayuz ? [{ k: 'dur', t: 'Duraklat' }] : []),
        ...(his
          ? [
              {
                k: 'his',
                t: 'Hissi kapat',
                f: (b, s) => {
                  if (!s || !s.his) return;
                  s.his.hepsi = hissiz = !hissiz;
                  b.textContent = hissiz ? 'Hissi aç' : 'Hissi kapat';
                },
              },
            ]
          : []),
      ];
      let hissiz = false;
      const vis = {
        kind: 'stage',
        startText: 'Başlat',
        sade: true,
        tema: lv.tur === 'magara' ? 'magara' : undefined,
        dugme: dugme.length ? dugme : undefined,
        buttons: ['ui_left', 'ui_right', 'jump', ...(M.dash ? ['dash'] : []), ...(M.ates ? ['attack'] : [])],
        enumName: 'State',
        make,
        kur: s => {
          s.oy.ayarla(G.kapali);
          s.his.hepsi = hissiz;
          if (mesaj) s.oy.soz = mesaj;
        },
        onLose: s => {
          if (lv.tur === 'arena') {
            const n = s.oy.vurulan,
              y = rekor(n);
            yaz(n + ' düşman indirdin.' + (y ? ' Yeni rekorun.' : ' Rekorun ' + G.rek[bk] + '.'));
            return { baslik: n + ' düşman', alt: y ? 'Yeni rekorun' : 'Rekorun ' + (G.rek[bk] || 0), bekle: 160 };
          }
          if (lv.tur === 'magara') {
            rekor(kat);
            return {
              baslik: kat + '. katta kaldın',
              alt: 'Rekorun kat ' + G.rek[bk] + ', baştan başlıyor',
              bekle: 150,
            };
          }
        },
        onWin: (time, c, n, s) => {
          if (lv.tur === 'magara') {
            const ilk = !G.rek[bk];
            kat++;
            surer = true;
            rekor(kat);
            if (ilk) reward(() => K.addXp(P(), 25));
            yaz('Kat ' + kat + '. Bu haritayı da zindan kodun çizdi.');
            return { baslik: kat - 1 + '. kat bitti', alt: 'Sıradaki mağara çiziliyor', devam: true, bekle: 75 };
          }
          const old = G.best[bk],
            yeni = !old || time < old,
            t = Math.round(time * 10) / 10;
          if (yeni) G.best[bk] = t;
          if (yeni || !G.iz[bk]) {
            const m = s.oy && s.oy.izMetni(c);
            if (m) G.iz[bk] = { t: time, s: m };
          }
          if (!old) reward(() => K.addXp(P(), 25));
          else ctx.save();
          if (yeni) K.confetti(old ? 60 : 120);
          yaz(
            (!old
              ? 'Bölümü ' + t + ' saniyede geçtin.'
              : yeni
                ? 'Yeni rekor: ' + t + ' sn (eskisi ' + old + ').'
                : t + ' sn. Rekorun ' + old + ' sn.') +
              ' Para: ' +
              c +
              '/' +
              n,
          );
          kart();
        },
      };
      const api = root.Stage({ vis }, $('#vis'), () => '');
      ctx.setStop(api.stop);
      const on = $('.bolumler .on');
      $('.bolumler').scrollLeft = on.offsetLeft - $('.bolumler').offsetLeft - 110;
      $('.bolumler').onclick = e => {
        const b = e.target.closest('[data-b]');
        if (!b || b.disabled) return;
        sel = b.dataset.b;
        ctx.reroute();
      };
      if ($('#zor'))
        $('#zor').onclick = () => {
          zor = !zor;
          ctx.reroute();
        };
      main.querySelectorAll('[data-ac]').forEach(b => {
        b.onclick = () => {
          const k = b.dataset.ac;
          if (G.kapali[k]) G.kapali[k] = 0;
          else G.kapali[k] = 1;
          ctx.save();
          b.setAttribute('aria-pressed', String(!G.kapali[k]));
          b.textContent = G.kapali[k] ? 'Kapalı' : 'Açık';
        };
      });
    }

    /* ---------- oda kur ---------- */
    /* Bitmemiş zıplama ya da dash dersinin yerine dersin kendi çözümü geçer; oda herkeste oynanabilsin. */
    function oda() {
      ctx.updateTop();
      chrome('oyunum');
      const M = mods(),
        G = g(),
        eksik = ['zipla', 'dash'].filter(k => !M[k]),
        kapali = G.kapali || {},
        src = {};
      for (const k in M) if (!(K.HIS.includes(k) && kapali[k])) src[k] = M[k];
      for (const k of eksik) src[k] = L_.find(l => l.id === k).cozum;
      main.innerHTML = `<section class="band"><h1>Oda kur</h1><p>Parçaları odaya sürükle. İlk deneme: dash'siz geçilemeyen, dash'le geçilen bir oda kur.</p><div id="odakur"></div></section>`;
      const api = root.LevelEditor($('#odakur'), {
        sk: K.skin(P()),
        rows: (P().oda || {}).s,
        src,
        kaydet: r => {
          P().oda = { s: r.join('\n'), t: Date.now() };
          ctx.save();
        },
        kur: s => {
          if (s.oy) s.oy.ayarla(kapali);
        },
        eksik: eksik.length
          ? (eksik.length > 1
              ? 'Zıplama ve dash derslerini'
              : eksik[0] === 'dash'
                ? 'Dash dersini'
                : 'Zıplama dersini') + ' henüz bitirmedin, burada hazır kodla oynuyorsun.'
          : '',
        tuslar: ['ui_left', 'ui_right', 'jump', 'dash', ...(M.ates ? ['attack'] : [])],
        make: r =>
          new K.Koca(src, r, {
            bolum: { id: 'oda', ad: 'Oda', ders: [], tur: 'benim', rows: r, ek: {} },
            zor: false,
            kat: 1,
            g: Object.assign({}, G),
            kaydet: () => {},
          }),
      });
      ctx.setStop(api.stop);
    }

    /* ---------- koleksiyon ---------- */
    function coll() {
      ctx.updateTop();
      chrome('koleksiyon');
      const un = new Set(K.unlocked(P()).map(i => i.id));
      const bas = `<h1>Koleksiyon</h1><p class="muted">${un.size}/${K.ITEMS.length} parça</p><div class="fig onizle"><canvas id="onz"></canvas></div>`;
      main.innerHTML = PX.genis.matches
        ? sut('kolek', bas, '<div id="slots"></div>')
        : `<section class="band">${bas}<div id="slots"></div></section>`;
      const paint = () => {
        const sk = K.skin(P());
        $('#slots').innerHTML = Object.entries(K.SLOTS)
          .map(
            ([s, ad]) =>
              `<h2>${ad}</h2><div class="parca">${K.ITEMS.filter(i => i.slot === s)
                .map(
                  i =>
                    `<button type="button" data-it="${i.id}" class="${sk[s].id === i.id ? 'on' : ''}" ${un.has(i.id) ? `aria-pressed="${sk[s].id === i.id}"` : 'disabled'}><canvas width="200" height="140"></canvas><b>${i.ad}</b>${un.has(i.id) ? '' : `<small>${i.nasil}</small>`}</button>`,
                )
                .join('')}</div>`,
          )
          .join('');
        document.querySelectorAll('[data-it]').forEach(b =>
          itemCanvas(
            $('canvas', b),
            K.ITEMS.find(i => i.id === b.dataset.it),
          ),
        );
      };
      paint();
      $('#slots').onclick = e => {
        const b = e.target.closest('[data-it]');
        if (!b || b.disabled) return;
        const it = K.ITEMS.find(i => i.id === b.dataset.it);
        g().skin[it.slot] = it.id;
        ctx.save();
        K.snd('ok', 3);
        const y = scrollY;
        paint();
        scrollTo(0, y);
      };
      const cv = $('#onz'),
        c = cv.getContext('2d');
      let t = 0;
      const fit = () => {
        const r = cv.getBoundingClientRect(),
          d = devicePixelRatio || 1;
        cv.width = r.width * d;
        cv.height = r.height * d;
      };
      const draw = () => {
        const W = 320,
          H = 180,
          sk = K.skin(P()),
          S = root.StageDraw;
        t++;
        c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
        root.StageDraw.arka(c, W, H, sk.tema.id, 146, 34);
        S.coin(c, 210, 100 + Math.sin(t * 0.05) * 3, Math.abs(Math.cos(t * 0.05)), sk);
        S.foe(c, 268, 146, Math.sin(t * 0.15) * 0.1, -1, t, sk);
        const m = (t * 3) % 220;
        if (m < 130) S.bullet(c, 132 + m * 0.9, 124, 1, 0, t, sk);
        drawHero(c, 95, 146, 1.7, sk, t, true);
      };
      fit();
      const stop = root.AppVis.loop(() => {}, draw);
      addEventListener('resize', fit);
      ctx.setStop(() => {
        stop();
        removeEventListener('resize', fit);
      });
    }

    /* ---------- gelişim ---------- */
    /* ---------- kavram kartları ---------- */
    const acikKavram = () => L_.filter(l => root.KAVRAM[l.id] && P().done[l.id]);
    const kavramHtml = (id, h) => {
      const k = root.KAVRAM[id];
      return `<div class="kavram"><${h}>${esc(k.ad)}</${h}><p>${esc(k.ne)}</p><p><b>Oynarken bak:</b> ${esc(k.ara)}</p></div>`;
    };
    function kavramlar() {
      ctx.updateTop();
      chrome('istatistik');
      const genis = PX.genis.matches,
        a = acikKavram(),
        kalan = Object.keys(root.KAVRAM).length - a.length;
      main.innerHTML = `${YG.ust('Kavramlar', 'istatistik', { alt: 1 })}<section class="band"><h1 class="sr">Kavramlar</h1>${genis ? '<div class="kk">' : ''}${a.map(l => (genis ? '<div>' : '') + kavramHtml(l.id, 'h2') + `<p class="muted"><a href="#ders-${l.id}">${esc(l.title)}</a> dersinden</p>` + (genis ? '</div>' : '')).join('')}${genis ? '</div>' : ''}${kalan ? `<p class="muted">${a.length ? `${kalan} kavram daha var.` : `Burada ${kalan} kavram birikecek.`} Dersini bitirdikçe açılır.</p>` : ''}</section>`;
    }

    /* bu haftanın günleri ve serinin durumu: Gelişim'de ve bilgisayarda Bugün sayfasında */
    function hafta() {
      const G = g(),
        s = K.streak(G.days),
        t = K.dnum(K.today()),
        wd = (t + 3) % 7;
      return `<div class="week"><span class="fl"><b>${s.n}</b>gün seri</span><ol>${GUN.map((n, i) => {
        const dn = t - wd + i,
          on = G.days[K.nstr(dn)] > 0;
        return `<li class="${on ? 'on' : ''} ${i === wd ? 'bu' : ''}"><i>${on ? PX.simge('y80') : ''}</i>${n}</li>`;
      }).join('')}</ol></div>
      <p class="muted">${s.n ? (s.today ? 'Bugün tamam.' : 'Seri bozulmasın, bugün bir şey bitir.') + (s.hak ? ' Bu hafta bir gün kaçırabilirsin.' : ' Bu haftaki boş gününü kullandın.') : 'Bir ders ya da günlük görev bitir, serin başlasın.'}</p>`;
    }
    function stats() {
      ctx.updateTop();
      chrome('istatistik');
      const p = P(),
        G = g(),
        lv = K.level(G.xp),
        s = K.streak(G.days),
        t = K.dnum(K.today()),
        wd = (t + 3) % 7;
      const st = L_.reduce((n, l) => n + K.stars(p, l.id), 0),
        start = t - wd - 77,
        dn = L_.filter(l => p.done[l.id]);
      const lvl = v => (!v ? 0 : v < 20 ? 1 : v < 50 ? 2 : v < 100 ? 3 : 4);
      const zor = dn
          .filter(l => !l.boss && (G.zor[l.id] || 0) > 0)
          .sort((a, b) => G.zor[b.id] - G.zor[a.id])
          .slice(0, 4),
        guc = dn
          .filter(l => G.srs[l.id] && G.srs[l.id].b >= 2)
          .sort((a, b) => G.srs[b.id].b - G.srs[a.id].b)
          .slice(0, 4);
      const li = (a, bos) =>
        a.length
          ? `<ul class="konular">${a.map(l => `<li style="--cc:${CH_COL[l.ch]}"><a href="#ders-${l.id}">${esc(l.title)}</a></li>`).join('')}</ul>`
          : `<p class="muted">${bos}</p>`;
      const bas = `<h1>Gelişim</h1>
      <div class="me"><p><strong>${K.rank(lv.l)}</strong><span>Seviye ${lv.l}</span></p><span class="kareler"><b style="width:${lv.p * 100}%"></b></span><p class="muted"><span>Sonraki seviyeye ${lv.to - G.xp} XP kaldı</span></p></div>`,
        say = `<dl class="sayi"><div><dt>Ana yol</dt><dd>${dn.filter(l => !l.secmeli).length}/${L_.filter(l => !l.secmeli).length}</dd></div><div><dt>Yan yol</dt><dd>${dn.filter(l => l.secmeli).length}/${L_.filter(l => l.secmeli).length}</dd></div><div><dt>Toplam XP</dt><dd>${G.xp}</dd></div><div><dt>Yıldız</dt><dd>${st}/${L_.length * 3}</dd></div></dl>
      <h2>Becerilerin</h2><ul class="bars">${root.BECERILER.map(([b, ad], i) => {
        const ls = L_.filter(l => l.beceri === b && !l.secmeli),
          n = bitenler(ls);
        return `<li style="--cc:${CH_COL['nhtsk'[i]]}"><span>${ad}</span><i class="kareler"><b style="width:${(n / ls.length) * 100}%"></b></i><small>${n}/${ls.length}</small></li>`;
      }).join('')}</ul>`,
        kav = `<a class="btn" href="#kavramlar">Kavramlar ${acikKavram().length}/${Object.keys(root.KAVRAM).length}</a> <a class="btn" href="#dosyalar">Oyun dosyaları ${root.Dosyalar.biten(p)}/${root.DOSYA.length}</a>`,
        tak = `<h2>Son 12 hafta</h2><div class="takvim" role="img" aria-label="Son 12 haftada ${Array.from({ length: 84 }, (_, i) => G.days[K.nstr(start + i)]).filter(v => v > 0).length} gün çalışıldı">${Array.from(
          { length: 84 },
          (_, i) => {
            const n = start + i,
              v = G.days[K.nstr(n)] || 0;
            return `<i class="k${n > t ? 'x' : lvl(v)} ${n === t ? 'bu' : ''}" title="${tarih(n)}: ${v} XP"></i>`;
          },
        ).join('')}</div><p class="muted">Kare ne kadar koyuysa o gün o kadar çok XP kazandın.</p>`,
        kis = `<h2>Kısımlar</h2><ul class="bars">${kisimlar
          .filter(k => k.ch.length)
          .map(k => {
            const ls = k.ch.flatMap(ch => ana(ch.id)),
              n = bitenler(ls);
            return `<li style="--cc:${CH_COL[k.ch[0].id]}"><span>${esc(k.ad)}</span><i class="kareler"><b style="width:${(n / ls.length) * 100}%"></b></i><small>${n}/${ls.length}</small></li>`;
          })
          .join('')}</ul>
      <div class="wcols"><div><h2>Biraz daha çalış</h2>${li(zor, 'Şimdilik zorlandığın bir konu görünmüyor.')}</div><div><h2>Oturan konular</h2>${li(guc, 'Tekrarlarda bildiğin konular burada birikir.')}</div></div>`;
      main.innerHTML = PX.genis.matches
        ? sut(
            'gelisim',
            bas + say + kis,
            `<div class="kutu"><h2>${T('Bu hafta')}</h2>${hafta()}</div><div class="kutu">${tak}</div><p class="acts">${kav}</p>`,
          )
        : `<section class="band">${bas}
      ${hafta()}
      ${say}
      ${kav}
      ${tak}
      ${kis}</section>`;
      PX.simgeler(main);
    }

    /* ---------- ayarlar ---------- */
    /* Her kutu bir ayar. Dokununca sıradaki seçeneğe geçer, alttaki noktalar kaç seçenek olduğunu gösterir.
     [anahtar, ad, simge, [değer, yazı] listesi, şimdiki değer, seçince] */
    const kutular = () => {
      const G = g(),
        D = root.DIL,
        koy = k => v => {
          G[k] = v;
        };
      return [
        [
          'acik',
          T('Sesler'),
          't66',
          [
            [1, T('Açık')],
            [0, T('Kapalı')],
          ],
          G.mute ? 0 : 1,
          v => {
            G.mute = !v;
          },
        ],
        [
          'ses',
          T('Ses türü'),
          't10',
          [
            ['atari', T('Atari')],
            ['tok', T('Tok')],
            ['parlak', T('Parlak')],
            ['sade', T('Sade')],
          ],
          G.ses,
          koy('ses'),
        ],
        [
          'efekt',
          T('Efekt'),
          't151',
          [
            ['guclu', T('Güçlü')],
            ['kivilcim', T('Kıvılcım')],
            ['sade', T('Sade')],
          ],
          G.efekt,
          koy('efekt'),
        ],
        navigator.vibrate && [
          'titre',
          T('Titreşim'),
          'i41',
          [
            [1, T('Açık')],
            [0, T('Kapalı')],
          ],
          G.titre === 0 ? 0 : 1,
          v => {
            if (v) delete G.titre;
            else G.titre = 0;
          },
        ],
        [
          'tema',
          T('Görünüm'),
          'd125',
          [
            ['', T('Cihazdaki gibi')],
            ['light', T('Açık renk')],
            ['dark', T('Koyu renk')],
          ],
          root.Tema.al(),
          v => root.Tema.sec(v),
        ],
        D.diller().length > 1 && [
          'dil',
          T('Dil'),
          't88',
          D.diller().map(k => [k, D.ad[k]]),
          D.kod,
          v => {
            if (D.sec(v)) {
              ctx.save();
              location.reload();
            }
          },
        ],
      ].filter(Boolean);
    };
    const kutuIc = ([k, ad, ic, L, v]) => {
      const i = Math.max(
        0,
        L.findIndex(x => x[0] === v),
      );
      return `${PX.simge(ic)}<span><small>${ad}</small> <b${k === 'dil' ? ' data-dil="yok"' : ''}>${L[i][1]}</b></span><i class="nokta" aria-hidden="true">${L.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</i>`;
    };
    function ayarlar(yedek) {
      ctx.updateTop();
      chrome('ayarlar');
      const link = (h, ic, ad) => `<a class="ayk en" href="#${h}">${PX.simge(ic)}<b>${ad}</b></a>`;
      main.innerHTML = `${YG.ust(T('Ayarlar'), ctx.geri(), { alt: 1 })}<section class="band ayar"><h1 class="sr">${T('Ayarlar')}</h1>
      <div class="ayg">${kutular()
        .map(k => `<button type="button" class="ayk" data-ayar="${k[0]}">${kutuIc(k)}</button>`)
        .join('')}</div>
      <p class="muted">${T('iPhone sessizdeyse sesi duymayabilirsin.')}</p>
      <div class="ayg"><button type="button" class="ayk en tam" id="yac" aria-expanded="false" aria-controls="ypan">${PX.simge('d89')}<b>${T('Yedek al, geri yükle')}</b></button></div>
      <div id="ypan" hidden><p class="muted" id="sync"></p><p>Yedekte bitirdiğin dersler, kodların ve oyunun var. Dosyayı saklarsan başka bir cihazda ya da ilerlemen silinirse geri yükleyebilirsin.</p>
        <div class="acts"><button class="btn" id="yindir" type="button">Yedeği indir</button><button class="btn ghost" id="ykopya" type="button">Kopyala</button><button class="btn ghost" id="yyukle" type="button">Geri yükle</button></div>
        <div id="ykutu" hidden><label class="btn ghost" id="ydosyal">Dosya seç<input type="file" id="ydosya" class="sr" accept=".json,application/json,text/plain"></label><textarea id="ymetin" rows="3" aria-label="Yedek metni" placeholder="Ya da kopyaladığın yedeği buraya yapıştır"></textarea><button class="btn" id="ybak" type="button">Yedeğe bak</button></div>
        <div id="ysonuc" role="status"></div></div>
      <div class="ayg"><button type="button" class="ayk en tam" id="turac">${PX.simge('t111')}<b>${T('Tanıtımı yeniden göster')}</b></button>${link('bildir', 'd120', T('Hata bildir')).replace('en"', 'en tam"')}${link('gizlilik', 'd74', T('Gizlilik'))}${link('lisans', 't87', T('Lisans'))}</div>
      <div class="ayg"><button type="button" class="ayk en tam" id="sifac" aria-expanded="false" aria-controls="sifpan">${PX.simge('d121')}<b>${T('İlerlemeyi sıfırla')}</b></button></div>
      <div id="sifpan" class="confirm" role="group" aria-labelledby="sifac" hidden><p>${T('Bitirdiğin dersler, yazdığın kodlar, XP ve karakterlerin, Oyunum ve kurduğun odalar silinir. Ses ve görünüm ayarların kalır.')}</p><p>${T('Bunu geri alamazsın. Sonra lazım olabilir diyorsan önce yedek al.')}</p>
        <div class="acts"><button type="button" class="btn ghost" id="sifyok">${T('Vazgeç')}</button><button type="button" class="btn ghost" id="sifyedek">${T('Önce yedek al')}</button><button type="button" class="btn" id="sifevet">${T('Evet, hepsini sil')}</button></div></div>
      <div id="kurulum"></div></section>`;
      if (root.Kurulum) root.Kurulum.koy($('#kurulum'));
      PX.simgeler(main);
      ctx.sync();
      yedekBagla();
      $('#turac').onclick = tour;
      const ac = v => {
        $('#ypan').hidden = !v;
        $('#yac').setAttribute('aria-expanded', v);
      };
      $('#yac').onclick = () => ac($('#ypan').hidden);
      const sifAc = v => {
        $('#sifpan').hidden = !v;
        $('#sifac').setAttribute('aria-expanded', v);
        if (v) $('#sifpan').scrollIntoView({ block: 'nearest' });
      };
      $('#sifac').onclick = () => sifAc($('#sifpan').hidden);
      $('#sifyok').onclick = () => {
        sifAc(false);
        $('#sifac').focus();
      };
      $('#sifyedek').onclick = () => {
        ac(true);
        $('#yac').scrollIntoView({ block: 'start' });
        $('#yindir').focus({ preventScroll: true });
      };
      $('#sifevet').onclick = ctx.sifirla;
      if (yedek) {
        ac(true);
        $('#yac').scrollIntoView({ block: 'center' });
      }
      main.querySelectorAll('[data-ayar]').forEach(b => {
        b.onclick = () => {
          const bul = () => kutular().find(x => x[0] === b.dataset.ayar),
            [k, , , L, v, koy] = bul(),
            i = Math.max(
              0,
              L.findIndex(x => x[0] === v),
            ),
            y = L[(i + 1) % L.length][0];
          K.unlockAudio();
          koy(y);
          ctx.save();
          b.innerHTML = kutuIc(bul());
          PX.simgeler(b);
          if (k === 'ses' || k === 'efekt') root.Efekt.dogru(b, 0, b);
          else {
            K.snd(k === 'acik' ? 'ok' : 'tik', 4);
            if (k === 'titre' && y) root.Efekt.titre(60);
          }
        };
      });
    }
    /* ---------- tur ---------- */
    function tour() {
      if ($('#turd')) return;
      const A = [
        ['Dersler', 'Her ders bir soruyla başlar. Sonra kodu yazar, sahnede denersin.', 'kirmizi'],
        ['Robot odaları', 'Robotu kod yazarak kapıya götür.', 'mavi'],
        ['Takılırsan', 'İpucu al ya da kod parçalarını iste. İpucusuz çözmek ikinci yıldızı verir.', 'yesil'],
        ['Oyunum', 'Mekanik derslerindeki kodların bu sekmede tek oyunda birleşir.', 'efsane'],
      ];
      const d = document.createElement('dialog');
      d.id = 'turd';
      d.className = 'cele';
      document.body.appendChild(d);
      let i = 0,
        t = 0;
      const show = () => {
        d.innerHTML = `<canvas width="480" height="240"></canvas><h2>${A[i][0]}</h2><p>${A[i][1]}</p><div class="noktalar">${A.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div><div class="acts">${i < 3 ? '<button class="btn ghost" data-a="kapat">Geç</button>' : ''}<button class="btn" data-a="ileri">${i < 3 ? 'İleri' : 'Başla'}</button></div>`;
      };
      show();
      d.showModal();
      const sk = () =>
          Object.assign(K.skin({ done: {}, g: { days: {}, skin: {}, st: {} } }), {
            renk: K.ITEMS.find(x => x.id === A[i][2]),
          }),
        TE = ['gunduz', 'magara', 'col', 'gece'];
      const stop = root.AppVis.loop(
        () => {},
        () => {
          const cv = $('canvas', d);
          if (!cv) return;
          t++;
          const c = cv.getContext('2d'),
            s = sk();
          backdrop(c, 480, 240, TE[i], 200);
          if (i === 1) PX.ciz(c, 'c', 18 + (Math.floor(t / 12) % 2), 280, 200 - 96, 96, 96);
          drawHero(c, i === 1 ? 180 : 240, 200, 3, s, t, true);
        },
      );
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        K.unlockAudio();
        K.snd('tik');
        if (b.dataset.a === 'kapat' || i === 3) d.close();
        else {
          i++;
          show();
        }
      });
      d.addEventListener('close', () => {
        stop();
        d.remove();
        g().tour = 1;
        ctx.save();
      });
    }

    /* ---------- boss sahnesi ---------- */
    function boss(L, host) {
      const A = root.AppVis,
        C = A.canvasIn(host),
        say = A.note(host),
        N = L.tests.length,
        B = L.boss,
        W = 640,
        H = 360,
        gy = 296;
      C.fig.classList.add('stage');
      let hp = N,
        shown = N,
        t = 0,
        shots = [],
        parts = [],
        shake = 0,
        flash = 0,
        ofke = 0,
        dead = 0,
        hurt = 0;
      say('Canı ' + N + '. Geçen her test ona bir vuruş.');
      const boom = (x, y, n, col) => {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * 7,
            s = 1 + Math.random() * 5;
          parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, l: 1, col, r: 2 + Math.random() * 4 });
        }
      };
      /* boss, paketteki tek karenin büyütülmüş hali */
      function body(c) {
        const [q, no] = BOSS[B.tip],
          k = Math.sin(t * 0.06),
          b = 176,
          en = b * (1 + k * 0.03),
          uz = b * (1 - k * 0.04) * (dead ? Math.max(0.1, 1 - dead / 90) : 1);
        if (dead) c.globalAlpha = Math.max(0, 1 - dead / 70);
        PX.ciz(
          c,
          q,
          no,
          460 - en / 2,
          gy - uz + 4,
          en,
          uz,
          flash > 0
            ? { beyaz: 1 }
            : { renk: no === 92 ? undefined : B.renk, carp: ofke > 0 && ofke % 20 > 9 ? '#ff9d8c' : undefined },
        );
        c.globalAlpha = 1;
      }
      const tick = () => {
        t++;
        if (shake > 0) shake -= 0.06;
        if (flash > 0) flash--;
        if (ofke > 0) ofke--;
        if (hurt > 0) hurt -= 0.05;
        if (dead) {
          dead++;
          if (dead < 60 && dead % 9 === 0)
            boom(400 + Math.random() * 110, gy - Math.random() * 130, 14, ['#ffc93c', B.renk, '#fff'][dead % 3]);
        }
        shown += (hp - shown) * 0.15;
        for (const s of shots) {
          s.x += s.d * 13;
          if (s.d > 0 && s.x > 385) {
            s.z = 1;
            hp = Math.max(0, hp - 1);
            flash = 5;
            shake = 0.7;
            boom(395, s.y, 14, '#ffc93c');
            K.snd('ok', N - hp);
            if (!hp && !dead) {
              dead = 1;
              K.snd('win');
            }
          }
          if (s.d < 0 && s.x < 130) {
            s.z = 1;
            hurt = 1;
            shake = 0.8;
            K.snd('vur');
          }
        }
        shots = shots.filter(s => !s.z);
        for (const p of parts) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.18;
          p.l -= 0.025;
        }
        parts = parts.filter(p => p.l > 0);
      };
      const draw = () => {
        const c = C.ctx,
          sk = K.skin(P());
        c.setTransform(C.cv.width / W, 0, 0, C.cv.height / H, 0, 0);
        c.save();
        if (shake > 0 && !K.calm()) c.translate((Math.random() - 0.5) * 14 * shake, (Math.random() - 0.5) * 14 * shake);
        root.StageDraw.arka(c, W, H, BT[L.ch] || 'gunduz', gy, 40);
        body(c);
        drawHero(c, 110, gy, 1.9, sk, t, shots.length > 0);
        if (hurt > 0) {
          c.fillStyle = `rgba(255,40,50,${hurt * 0.3})`;
          c.fillRect(-20, -20, W + 40, H + 40);
        }
        for (const s of shots) {
          c.save();
          c.translate(s.x, s.y);
          c.scale(2, 2);
          if (s.d > 0) root.StageDraw.bullet(c, 0, 0, 1, 0, t, sk);
          else {
            c.rotate(-t * 0.3);
            PX.ciz(c, 'c', 8, -15, -15, 30, 30, { carp: '#ff8f7d' });
          }
          c.restore();
        }
        for (const p of parts) {
          c.globalAlpha = p.l;
          c.fillStyle = p.col;
          c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        c.globalAlpha = 1;
        c.restore();
        const kutu = (x, y, w, h, r, f) => {
          c.fillStyle = f;
          A.rrect(c, x, y, w, h, r);
          c.fill();
        };
        kutu(106, 12, 428, 74, 16, '#fff');
        c.fillStyle = '#2f354c';
        c.font = '650 25px Rubik, sans-serif';
        c.textAlign = 'left';
        c.fillText(B.ad, 124, 43);
        c.textAlign = 'right';
        c.fillText(Math.round(hp) + '/' + N, 516, 43);
        kutu(124, 55, 392, 18, 9, '#dbe2e8');
        if (shown > 0.05) kutu(124, 55, Math.max(18, (392 * shown) / N), 18, 9, '#ef5b41');
        c.fillStyle = '#fff';
        for (let i = 1; i < N; i++) c.fillRect(122.5 + (392 * i) / N, 55, 3, 18);
        if (dead > 40) {
          c.textAlign = 'center';
          c.font = '700 46px Rubik, sans-serif';
          const w = c.measureText('Yenildi').width + 48;
          kutu(W / 2 - w / 2, 146, w, 70, 18, '#ffc22e');
          c.fillStyle = '#2f354c';
          c.fillText('Yenildi', W / 2, 197);
        }
      };
      const BT = { c: 'gunduz', k: 'magara', a: 'col', m: 'gece', n: 'magara', l: 'gunduz', s: 'magara', r: 'gece' };
      C.redraw = draw;
      const stop = A.loop(tick, draw);
      return {
        stop,
        reset: () => {
          hp = N;
          dead = 0;
          shots = [];
        },
        hit: ok => {
          if (ok) shots.push({ x: 140, y: gy - 50 - Math.random() * 30, d: 1 });
        },
        end: res => {
          const n = res.results ? res.results.filter(r => !r.ok).length : N;
          if (n) {
            ofke = 60;
            shots.push({ x: 380, y: gy - 40, d: -1 });
            say(
              res.compileError ? B.ad + ': kodda hata var, çalışmadı.' : B.ad + ' hâlâ ayakta, ' + n + ' canı kaldı.',
            );
          } else say(B.ad + ' yenildi!');
        },
      };
    }
    return {
      zorSoz,
      hafta,
      sirada,
      ileri,
      surenler,
      tur: tour,
      celeKapat,
      pratik,
      pratikHtml,
      home,
      daily,
      review: () => {
        tur = 0;
        duzeltti = false;
        review();
      },
      bonus,
      game,
      bolumSec: id => {
        sel = id;
      },
      oda,
      coll,
      stats,
      ayarlar,
      kavramlar,
      kavramHtml,
      chrome,
      boss,
      cele,
      celeOf,
      xpFly,
      yildiz,
      reward,
      IC,
    };
  }
  root.Views = Views;
})(window);
