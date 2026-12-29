/* shell.js — ekranların ortak kabuğu: ana sayfa, ders ekranı, sonuç kartı ve bitiş ekranları.
   FİKİR: çalışırken ekran sakin, tek iş ve tek büyük düğme. Hareket, ses ve renk başarıya saklanır.
   Ders mantığı app.js'te, öbür sayfalar views.js'te. */
(function (root) {
  'use strict';
  const T = root.T,
    PX = root.PX,
    K = root.KOC;
  const $ = (s, r) => (r || document).querySelector(s),
    bekle = ms => new Promise(f => setTimeout(f, K.calm() ? 0 : ms));
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const Y = {};
  try {
    localStorage.removeItem('gdkoc.yeni');
  } catch (e) {
    /* kayıt kapalı */
  }

  /* Canlı sahne: 1 birim = o CSS pikseli. Sayfadan çıkınca kendisi durur. */
  function sahne(cv, H, ciz, o = 3) {
    const c = cv.getContext('2d');
    let W = 0,
      t = 0;
    const boy = () => {
      const w = Math.ceil((cv.parentNode.clientWidth || 300) / o);
      if (w === W) return;
      W = w;
      cv.width = W * o;
      cv.height = H * o;
      c.imageSmoothingEnabled = false;
    };
    const dur = root.AppVis.loop(
      () => {
        t++;
      },
      () => {
        if (!cv.isConnected) return dur();
        boy();
        c.setTransform(o, 0, 0, o, 0, 0);
        ciz(c, W, H, t);
      },
    );
  }
  function yer(c, ch, W, H) {
    const [z, gok, sus] = PX.BOLUM[ch],
      koyu = PX.koyu();
    PX.gok(c, W, H, gok, H - 18 - 48, 48, 0, koyu ? PX.KOYU[gok] : undefined);
    for (let x = 0; x < W; x += 18)
      PX.zemin(c, z, x, H - 18, 18, false, true, true, true, koyu ? { carp: PX.KARO } : undefined);
    return sus;
  }
  const kisi = (c, k, x, y, t, yuru) =>
    PX.kahraman(c, k, x, y, k[0] === 'd' ? 16 : 24, { yon: 1, adim: yuru && t % 16 < 8 });

  /* Sahnedeki şeylere dokunma. yerler(): [{ x, y, w, h, vur, uze }] sahne biriminde. Düğme ve kartların üstünde çalışmaz, klavyenin durduğu düğme de odağını kaybetmez.
     Hareketi azaltmak isteyen cihazda kapalıdır. */
  function dokun(el, cv, o, yerler) {
    if (K.calm()) return;
    let ust = null;
    const bul = e => {
      if (
        !cv.isConnected ||
        (e.target !== cv && e.target.closest('a,button,input,summary,.bil,h1,.yd-ust,.yd-sayfa,.yd-son,#gerisi'))
      )
        return null;
      const r = cv.getBoundingClientRect(),
        k = cv.width / o / r.width,
        x = (e.clientX - r.left) * k,
        y = (e.clientY - r.top) * k;
      dokun.x = x;
      return yerler().find(q => x > q.x - 4 && x < q.x + q.w + 4 && y > q.y - 4 && y < q.y + q.h + 4) || null;
    };
    const L = [
      [
        'pointermove',
        e => {
          if (e.pointerType !== 'mouse') return;
          const q = bul(e);
          el.style.cursor = q ? 'pointer' : '';
          if (q && q.ad !== ust && q.uze) q.uze();
          ust = q && q.ad;
        },
      ],
      [
        'mousedown',
        e => {
          if (bul(e)) e.preventDefault();
        },
      ],
      [
        'click',
        e => {
          const q = bul(e);
          if (q) {
            K.unlockAudio();
            q.vur();
          }
        },
      ],
    ];
    const sil = () => {
      L.forEach(([a, f]) => el.removeEventListener(a, f));
      el.style.cursor = '';
    };
    L.forEach(([a, f]) => el.addEventListener(a, f));
    return sil;
  }
  /* esneyen süs: dokununca ezilip toparlanır, hafifçe yana sallanır */
  const yay = () => ({
    s: 0,
    v: 0,
    yon: 1,
    it(g) {
      this.v += g;
      this.yon = -this.yon;
    },
    adim() {
      this.v += -0.1 * this.s - 0.13 * this.v;
      this.s = Math.max(-0.3, Math.min(0.32, this.s + this.v));
      if (Math.abs(this.s) + Math.abs(this.v) < 0.002) this.s = this.v = 0;
    },
  });
  function esnek(c, q, x, g, y) {
    /* x, g: tabanın sol köşesi */
    if (!y.s) return PX.ciz(c, q[0], +q.slice(1), x, g - 18, 18, 18);
    c.save();
    c.translate(x + 9, g);
    c.transform(1 + y.s, 0, y.s * 0.6 * y.yon, 1 - y.s, 0, 0);
    PX.ciz(c, q[0], +q.slice(1), -9, -18, 18, 18);
    c.restore();
  }

  /* Kutlama sahnesi: karakter zıplar, paralar saçılır. bayrak: bölüm sonu */
  Y.kutla = (cv, ch, o) =>
    PX.hazir(() => {
      const k = K.skin(o.P).renk.k,
        para = [];
      let t0 = 0;
      sahne(cv, 84, (c, W, H, t) => {
        if (!t0) t0 = t;
        yer(c, ch, W, H);
        const g = H - 18,
          d = K.calm(),
          z = d ? 0 : Math.abs(Math.sin((t - t0) / 13)) * (o.zip || 14),
          en = o.para || 9;
        if (o.bayrak)
          [0.16, 0.84].forEach(u => {
            const x = (u * W - 9) | 0;
            PX.ciz(c, 't', 131, x, g - 18, 18, 18);
            PX.ciz(c, 't', 111 + (d ? 0 : ((t / 12) | 0) % 2), x, g - 36, 18, 18);
          });
        if (!d && o.para !== 0 && para.length < en && (t - t0) % (en > 9 ? 4 : 7) === 0)
          para.push({ x: W / 2, y: g - 20, vx: ((para.length % 9) - 4) * 0.42, vy: -2.7 - (para.length % 3) * 0.35 });
        for (const p of para) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.11;
          if (p.y > g - 10) {
            p.y = g - 10;
            p.vy *= -0.45;
            p.vx *= 0.8;
          }
          PX.ciz(c, 't', t % 30 < 15 ? 151 : 152, p.x - 9, p.y - 9, 18, 18);
        }
        kisi(c, k, W / 2, g - z, t, false);
      });
    });
  /* Oyuna bir şey ekleyen ders bitince: oyuncunun oyunu, yeni gelen şey en başta (my_game_scene.js) */
  Y.oyunum = (cv, ch, id, P) =>
    PX.hazir(() => {
      const sk = K.skin(P),
        O = root.OyunSahne,
        dur = K.calm();
      let s = null,
        t0 = 0;
      sahne(cv, 84, (c, W, H, t) => {
        if (!s || s.W !== W) {
          s = O.kur(P.done, id, W);
          s.zemin = PX.BOLUM[ch][0];
          t0 = t;
        }
        while (t0 < t) {
          t0++;
          if (!dur) O.adim(s);
        }
        yer(c, ch, W, H);
        O.ciz(c, s, H - 18, sk.renk.k, sk);
      });
    });
  const CARPI =
      '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    GERI = CARPI.replace(/<path.*\/>/, '<path d="M15 5l-7 7 7 7"/>');
  /* Üst çubuk. oran verilirse ortada ilerleme, verilmezse başlık. alt: sekmeli bir sayfanın alt sayfası, geri oku çizilir. */
  Y.ust = (ad, geri, o) => {
    o = o || {};
    return `<header class="yd-ust"><a href="#${esc(geri || '')}" aria-label="${o.alt ? T('Geri') : T('Kapat')}">${o.alt ? GERI : CARPI}</a>${o.sol || ''}${o.oran === undefined ? `<b>${ad}</b>` : `<span class="kareler" role="img" aria-label="${T('İlerleyiş')}"><b id="ydyol" style="width:${o.oran}%"></b></span>`}${o.sag || ''}</header>`;
  };

  const OK = CARPI.replace(/<path.*\/>/, '<path d="M9 5l7 7-7 7"/>');

  /* ---------- ana sayfa ---------- */
  const bugunBitti = (P, L_) =>
    K.G(P).bitir === K.today() || L_.some(l => P.done[l.id] > 1e6 && K.dstr(new Date(P.done[l.id])) === K.today());
  Y.hedef = P => {
    const L_ = root.LESSONS,
      d = K.daily(P),
      du = K.due(P).length,
      h = [
        {
          k: 'ders',
          ad: L_.every(l => P.done[l.id]) ? T('Bir dersi yeniden çöz') : T('Bir ders bitir'),
          ok: bugunBitti(P, L_),
        },
      ];
    if (d)
      h.push({
        k: 'gunluk',
        ad: T('Günün 3 sorusu'),
        not: d.ok.length && d.ok.length < 3 ? d.ok.length + '/3' : '',
        ok: d.ok.length === 3,
        git: 'gunluk',
      });
    if (du) h.push({ k: 'tekrar', ad: T('Eskilere dön'), not: T`${du} konu`, ok: false, git: 'tekrar' });
    else if (K.G(P).tek === K.today()) h.push({ k: 'tekrar', ad: T('Eskilere dön'), ok: true, git: 'tekrar' });
    return h;
  };
  /* günün bütün işleri ilk kez bitince bir kerelik kutlama */
  const kutlaGun = tamam => {
    if (tamam) {
      const gun = K.today();
      let e = '';
      try {
        e = localStorage.getItem('gdkoc.hedef');
        localStorage.setItem('gdkoc.hedef', gun);
      } catch (x) {
        e = gun;
      }
      if (e !== gun) {
        K.confetti(110);
        K.snd('seviye');
      }
    }
  };
  /* Ana sayfa: seçili karakter ortada durur, oklarla değişir. Günün işleri birer sandıktır, iş bitince açılır. */
  const acilan = P => {
    const a = (K.G(P).sandikac || '').split(' ');
    return a[0] === K.today() ? a.slice(1) : [];
  };
  const KAR = K.ITEMS.filter(i => i.slot === 'renk');
  let bakilan = null;
  const sandikHtml = (x, acik) => {
    const ic = PX.simge(acik ? 'd91' : 'd89'),
      y = `${ic}<b>${x.ad}</b>`;
    return x.ok
      ? acik
        ? `<li class="ok"><div>${y}<small>${T('bitti')}</small></div></li>`
        : `<li class="hazir"><button type="button" data-sandik="${x.k}">${y}<small>${T('Sandığı aç')}</small></button></li>`
      : `<li><a href="#${x.git}">${y}${x.not ? `<small>${x.not}</small>` : ''}</a></li>`;
  };
  /* Hiç ders bitirmemiş kişi sayılar yerine uygulamanın ne olduğunu okur. Aynı ekranın hazır kopyası sayfanın içinde durur: tools/build_site.js karsila */
  const tanis =
    L => `<h1>${PX.genis.matches ? T('Oyun yapmayı öğren') : T('Telefonda oyun yapmayı öğren')}</h1><p>${T('Kısa derslerde bir platform oyununun kodunu yazar, karakteri hemen oynatırsın. Hiç kod yazmamış olabilirsin, sıfırdan başlıyoruz.')}</p>
      <a class="btn big ye-git" href="#ders-${L.id}">${T('İlk derse başla')}</a><a class="btn ghost" href="#oyunum">${T('Önce oyunu dene')}</a>${root.DIL.diller()
        .filter(x => x !== root.DIL.kod)
        .map(
          x =>
            `<button type="button" class="btn ghost" data-dil="yok" data-kod="${x}" lang="${x}">${root.DIL.ad[x]}</button>`,
        )
        .join(
          '',
        )}<p class="muted">${T("Dilin adı GDScript. Yazdığın kod gerçek oyun motoru Godot'da da çalışır.")}</p>`;
  const sandiklar = (h, a, tamam) =>
    `<section class="band ye-san"><h2>${tamam ? T('Bugünlük tamam') : T('Bugünün sandıkları')}</h2><ul>${h.map(x => sandikHtml(x, a.includes(x.k))).join('')}</ul></section>`;
  function karakterHtml(o, { P, L, ch, ls, h, ileri, tamam, yeni }) {
    const L_ = root.LESSONS,
      ana = L_.filter(l => !l.secmeli),
      biten = ls.filter(l => P.done[l.id]).length,
      a = acilan(P);
    const say = [
      [ana.filter(l => P.done[l.id]).length + '/' + ana.length, T('ders')],
      [L_.reduce((n, l) => n + K.stars(P, l.id), 0), T('yıldız')],
      [K.unlocked(P).length + '/' + K.ITEMS.length, T('parça')],
    ];
    return `<section class="ye-ilk ye-kar${yeni ? ' ye-yeni' : ''}" style="--cc:${o.CH_COL[L.ch]}">${yeni ? '' : `<h1 class="sr">${T('Ana sayfa')}</h1>`}<div class="ye-sahne"><canvas aria-hidden="true"></canvas><button type="button" data-kar="-1" aria-label="${T('Önceki karakter')}">${OK}</button><button type="button" data-kar="1" aria-label="${T('Sonraki karakter')}">${OK}</button><p class="ye-ad" role="status"></p></div>
      <div class="ye-kart">${
        yeni
          ? tanis(L)
          : `<p class="ye-bol"><span>${esc(ch.title)}</span> <span>${biten}/${ls.length}</span></p><span class="sira" role="img" aria-label="${T`Bölümde ${ls.length} dersten ${biten} tanesi bitti`}">${ls.map(l => `<i class="${P.done[l.id] ? 'done' : ''} ${l === L ? 'bu' : ''}"></i>`).join('')}</span>
      <a class="btn big ye-git" href="#ders-${L.id}"><span>${ileri}<small>${esc(L.title)}</small></span></a>
      <dl class="ye-say">${say.map(([n, ad]) => `<div><dd>${n}</dd><dt>${ad}</dt></div>`).join('')}</dl>`
      }</div></section>${sandiklar(h, a, tamam)}`;
  }
  function karakterBagla(o, L) {
    const P = o.P(),
      ad = $('.ye-ad'),
      genis = PX.genis.matches;
    bakilan = K.skin(P).renk;
    let zip = 0,
      simdi = 0;
    const al = [-999, -999, -999, -999]; /* al: paranın alındığı an, biraz sonra geri gelir */
    const acik = () => K.unlocked(P).includes(bakilan),
      yaz = ilk => {
        ad.classList.toggle('kilit', !acik());
        ad.innerHTML = acik()
          ? ilk
            ? ''
            : esc(T(bakilan.ad))
          : `${o.V.IC.kilit}<span><b>${esc(T(bakilan.ad))}:</b> ${esc(T(bakilan.nasil))}</span>`;
      };
    yaz(1);
    o.main.querySelectorAll('[data-kar]').forEach(b => {
      b.onclick = () => {
        bakilan = KAR[(KAR.indexOf(bakilan) + +b.dataset.kar + KAR.length) % KAR.length];
        zip = 30;
        K.unlockAudio();
        if (acik()) {
          K.G(P).skin.renk = bakilan.id;
          o.save();
          K.snd('dokun', bakilan.id);
        } else K.snd('tik');
        yaz();
      };
    });
    o.main.querySelectorAll('[data-sandik]').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.sandik,
          a = acilan(P);
        if (a.includes(k)) return;
        b.disabled = true;
        K.unlockAudio();
        K.G(P).sandikac = [K.today(), ...a, k].join(' ');
        root.Efekt.dogru(b, 0, b);
        o.V.reward(() => K.addXp(P, 5));
        o.updateTop(2);
        const li = b.closest('li'),
          x = Y.hedef(P).find(q => q.k === k);
        li.outerHTML = sandikHtml(x, true);
        PX.simgeler(o.main);
        const s = $('.ye-san h2');
        s.tabIndex = -1;
        s.style.outline = 'none';
        s.focus({ preventScroll: true });
      };
    });
    const PARA = [
      [-46, 24],
      [46, 28],
      [-28, 13],
      [29, 15],
    ];
    PX.hazir(() => {
      const cv = $('.ye-sahne canvas'),
        buyuk = genis ? (innerHeight > 820 ? 5 : 4) : 3;
      let W0 = 0,
        kisa0 = 0;
      if (cv)
        sahne(
          cv,
          82,
          (c, W, H, t) => {
            const [z, gok] = PX.BOLUM[L.ch],
              koyu = PX.koyu(),
              g = H - 20,
              dur = K.calm(),
              boya = koyu ? { carp: PX.KARO } : undefined,
              k = bakilan.k,
              kisa = !genis && innerHeight <= 680 ? 10 : 0;
            /* kısa ekranda sahnenin üstü kesilir (style.css) */ if (zip) zip--;
            W0 = W;
            kisa0 = kisa;
            simdi = t;
            PX.gok(c, W, H, gok, H - 52, 48, -Math.round(W / 2), koyu ? PX.KOYU[gok] : undefined);
            for (let i = 0; i < 3; i++) PX.zemin(c, z, W / 2 - 27 + i * 18, g, 18, false, false, i > 0, i < 2, boya);
            const u = t % 170,
              y = dur ? 0 : zip ? Math.sin((zip / 30) * Math.PI) * 9 : u < 34 ? Math.sin((u / 34) * Math.PI) * 6 : 0;
            if (acik())
              PARA.forEach(([x, q], i) => {
                const a = t - al[i];
                if (a > 18 && a < 200) return;
                c.globalAlpha = a <= 18 ? 1 - a / 19 : Math.min(1, (a - 199) / 20);
                PX.ciz(
                  c,
                  't',
                  (t + i * 9) % 40 < 26 || dur ? 151 : 152,
                  W / 2 + x - 9,
                  q + kisa - 9 + (dur ? 0 : Math.sin(t / 22 + i) * 2) - (a <= 18 ? a * 0.8 : 0),
                  18,
                  18,
                );
                c.globalAlpha = 1;
              });
            PX.kahraman(c, k, W / 2, g - y, k[0] === 'd' ? 30 : 40, { yon: 1, carp: acik() ? undefined : '#20263d' });
          },
          buyuk,
        );
      /* karaktere dokununca zıplar, paralar toplanır. Dördü birden toplanınca sevinir. Yalnızca oyuncak, puan vermez. */
      if (cv)
        dokun(cv, cv, buyuk, () => [
          ...(acik()
            ? PARA.map(([x, q], i) => ({
                ad: i,
                x: W0 / 2 + x - 8,
                y: q + kisa0 - 8,
                w: 16,
                h: 16,
                yok: simdi - al[i] < 200,
                vur: () => {
                  al[i] = simdi;
                  const n = al.filter(a => simdi - a < 200).length;
                  K.snd('dokun', n === 4 ? 'elmas' : 'sikke', n - 1);
                  if (n === 4) zip = 30;
                },
              })).filter(p => !p.yok)
            : []),
          {
            ad: 'k',
            x: W0 / 2 - 16,
            y: 62 - 34,
            w: 32,
            h: 34,
            vur: () => {
              if (zip) return;
              zip = 30;
              K.snd('dokun', bakilan.id);
            },
          },
        ]);
    });
  }
  Y.ev = o => {
    const P = o.P(),
      L_ = root.LESSONS,
      next = o.V.sirada(),
      son = L_.find(l => l.id === P.last && !P.done[l.id]),
      L = son || next || L_[L_.length - 1],
      biten = L_.some(l => P.done[l.id]);
    const ch = root.CHAPTERS.find(x => x.id === L.ch),
      ls = L_.filter(l => l.ch === L.ch && !l.secmeli === !L.secmeli),
      h = Y.hedef(P),
      hn = h.filter(x => x.ok).length,
      genis = PX.genis.matches,
      tamam = hn === h.length,
      gor = son ? null : root.Atolye.oneri(P);
    h[0].git = 'ders-' + L.id;
    o.updateTop(biten ? 2 : 1);
    const ileri = next ? T('Devam et') : T('Dönüp bak');
    o.main.innerHTML =
      karakterHtml(o, { P, L, ch, ls, h, ileri, tamam, yeni: !biten }) +
      `${gor ? `<section class="band ye-gor"><p>${genis ? T('Sırada yarım saatlik bir Godot görevi var:') : T('Bilgisayarın yanında mı? Sırada yarım saatlik bir Godot görevi var:')} <b>${esc(gor.ad)}</b></p><div class="pad"><a class="btn" href="#proje-${gor.id}">${T('Göreve git')}</a><button type="button" class="btn ghost" id="sonra">${T('Şimdi değil')}</button></div></section>` : ''}
      ${genis ? `<section class="band ye-seri"><h2>${T('Bu hafta')}</h2>${o.V.hafta()}</section>` : ''}${root.Kurulum ? root.Kurulum.uyari(Object.keys(P.done).length) : ''}${o.V.surenler(L)}<p class="band ye-ser"><a href="#serbest">${T('Serbest alan')}</a> <span class="muted">${T('aklındakini boş sayfada dene')}</span></p>`;
    if (gor)
      $('#sonra').onclick = () => {
        root.Atolye.ertele(P, gor.id);
        o.save();
        Y.ev(o);
      };
    o.main.querySelectorAll('.ye-kart [data-kod]').forEach(b => {
      b.onclick = () => {
        if (root.DIL.sec(b.dataset.kod)) location.reload();
      };
    });
    o.V.chrome('');
    PX.simgeler(o.main);
    if (root.Kurulum) root.Kurulum.uyariBagla(o.main);
    karakterBagla(o, L);
    kutlaGun(tamam);
  };

  /* ---------- ders ---------- */
  /* p: app.js'in hazırladığı parçalar. Kimlikler eski ekranla aynıdır, düğmeleri app.js bağlar. */
  Y.dersHtml = p => `<div class="lesson yd-ders" style="--cc:${p.renk}">
    ${Y.ust('', p.geri, { oran: p.soru ? 6 : 38, sol: p.bil ? `<button type="button" id="ydgeri" aria-label="${T('Önceki bölüme dön')}" title="${T('Önceki bölüme dön')}" style="visibility:hidden">${GERI}</button>` : '', sag: `<button type="button" id="ydac" aria-expanded="false" aria-controls="ydmenu">${T('Yardım')}</button>` })}
    <h1 id="ydbas">${esc(p.baslik)}</h1>${p.not ? `<div class="band yd-not">${p.not}</div>` : ''}${p.ustte}
    ${p.bil ? `<section class="band bil" id="bil" ${p.soru ? '' : 'hidden'}>${p.soru}</section>` : ''}
    <div id="gerisi" ${p.soru ? 'hidden' : ''}>${p.govde}
      <div id="ydson" ${p.bitti ? '' : 'hidden'}>${p.son}</div>
      <div class="yd-alt"><button class="btn ghost" id="hint" type="button"></button><button class="btn ghost" id="ydsonra" type="button" hidden></button><button class="btn big" id="run" type="button">${p.calis}</button></div>
    </div>
    <section class="yd-sayfa" id="hintsec" hidden><header><h2 id="hinth"></h2><button type="button" class="btn ghost small" data-kapat>${T('Kapat')}</button></header>${p.ipucu}</section>
    <section class="yd-sayfa ust" id="ressec" role="status" hidden><div id="res"></div></section>
    <section class="yd-sayfa ust" id="ydmenu" hidden><header><h2>${T('Yardım')}</h2><button type="button" class="btn ghost small" data-kapat>${T('Kapat')}</button></header>${p.menu}${
      PX.genis.matches
        ? `<h3>${T('Klavye')}</h3><dl class="kisayol">${[
            ['Ctrl + Enter', T('Kodu çalıştır')],
            ['Ctrl + Z', T('Geri al')],
            ['1, 2, 3', T('Sorunun cevabını seç')],
            ['Esc', T('Açık kartı kapat')],
          ]
            .map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`)
            .join('')}</dl>`
        : ''
    }</section>
    <section class="yd-son" id="win" hidden></section>
  </div>`;
  const yol = n => {
    const e = $('#ydyol');
    if (e) e.style.width = n + '%';
  };
  let taban = 38;
  Y.ilerle = (cur, N) => {
    taban = 38 + (cur / N) * 62;
    if (!$('#gerisi').hidden) yol(taban);
  };
  Y.menu = () => {
    Y.kapat();
    $('#ydmenu').hidden = false;
    $('#ydac').setAttribute('aria-expanded', 'true');
  };
  /* kart kapatılınca alttaki çubukta kalan ikinci düğme: sonraki adım ya da ders */
  Y.sonra = (ad, git) => {
    const b = $('#ydsonra');
    b.hidden = !ad;
    $('#hint').hidden = !!ad;
    b.textContent = ad || '';
    b.onclick = git;
    b.className = 'btn ghost';
    $('#run').className = 'btn big';
  };
  Y.dersKur = () => {
    const kok = $('.yd-ders'),
      menu = $('#ydmenu'),
      ac = $('#ydac');
    const kapat = () => {
      kok.querySelectorAll('.yd-sayfa').forEach(s => {
        s.hidden = true;
      });
      ac.setAttribute('aria-expanded', 'false');
    };
    {
      const da = $('#defterac');
      if (da)
        da.onclick = () => {
          const d = $('#defter');
          Y.menu();
          d.open = true;
          $('summary', d).focus({ preventScroll: true });
          requestAnimationFrame(() => d.scrollIntoView({ block: 'start' }));
        };
    }
    ac.onclick = () => {
      const a = menu.hidden;
      kapat();
      menu.hidden = !a;
      if (a) $('[data-kapat]', menu).focus({ preventScroll: true });
      ac.classList.remove('bak');
      ac.setAttribute('aria-expanded', String(a));
    };
    kok.addEventListener('click', e => {
      if (e.target.closest('[data-kapat]')) kapat();
    });
    $('#cf').addEventListener('click', e => {
      if (e.target === $('#cf button')) {
        kapat();
      }
    });
    $('#onceki').addEventListener('click', kapat);
    $('#run').addEventListener(
      'click',
      () => {
        kapat();
      },
      true,
    );
    kok.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || $('#win').hidden === false) return;
      const a = kok.querySelector('.yd-sayfa:not([hidden])');
      if (!a) return;
      e.preventDefault();
      kapat();
      (a.id === 'ydmenu' ? ac : a.id === 'hintsec' ? $('#hint') : $('#run')).focus({ preventScroll: true });
    });
    /* bitiş ekranı açıkken arkadaki ders sekme tuşuyla gezilmez */
    const win = $('#win'),
      arka = $('#gerisi');
    new MutationObserver(() => {
      arka.inert = !win.hidden;
      ac.parentElement.inert = !win.hidden;
    }).observe(win, { attributes: true, attributeFilter: ['hidden'] });
    Y.kapat = kapat;
  };
  /* bilgisayarda tahmin sorusunun arkasındaki sahne */
  Y.fon = (ch, P) => {
    const f = document.createElement('div'),
      kok = $('.yd-ders');
    f.className = 'yd-fon';
    f.innerHTML = '<canvas aria-hidden="true"></canvas>';
    kok.prepend(f);
    PX.hazir(() => {
      const cv = $('canvas', f),
        k = K.skin(P).renk.k;
      if (!cv.isConnected) return;
      /* karakter zıplar (havada bir kez daha), kutudan para çıkar, süsler esner */
      const kis = { h: 0, v: 0, hak: 2, e: yay() },
        kutu = { h: 0, v: 0, n: 0 },
        sus = [0, 1, 2, 3].map(yay),
        para = [];
      let W = 0,
        H = 0,
        t0 = 0;
      const YER = [0.03, 0.27, 0.69, 0.93],
        kx = () => (W * 0.12) | 0,
        bx = () => (W * 0.84) | 0,
        g = () => H - 18;
      const ziplat = () => {
        if (!kis.hak) return;
        kis.hak--;
        kis.v = 3.1;
        K.snd('dokun', K.skin(P).renk.id, 1 - kis.hak);
      };
      const kutuVur = () => {
        const p = para[para.length - 1];
        if (p && p.t < 9) return;
        kutu.v = 1.7;
        kutu.n++;
        const tas = kutu.n % 5 === 0;
        para.push({ x: bx(), y: g() - 58, v: -2.6, t: 0, no: tas ? 67 : 0 });
        K.snd('dokun', tas ? 'elmas' : 'kutu', (kutu.n - 1) % 5);
        if (tas && kis.hak === 2) {
          kis.hak--;
          kis.v = 3.1;
        }
      };
      const adim = () => {
        kis.e.adim();
        sus.forEach(y => y.adim());
        if (kis.v || kis.h) {
          kis.h += kis.v;
          kis.v -= 0.17;
          if (kis.h <= 0) {
            kis.h = kis.v = 0;
            kis.hak = 2;
            kis.e.it(0.09);
          }
        }
        if (kutu.v || kutu.h) {
          kutu.h += kutu.v;
          kutu.v -= 0.28;
          if (kutu.h <= 0) kutu.h = kutu.v = 0;
        }
        for (const p of para) {
          p.t++;
          p.y += p.v;
          p.v += 0.13;
        }
        while (para.length && para[0].t > 38) para.shift();
      };
      sahne(
        cv,
        Math.ceil(Math.max(innerHeight, screen.height) / 4),
        (c, w, h, t) => {
          W = w;
          H = h;
          if (!t0) t0 = t;
          while (t0 < t) {
            t0++;
            adim();
          }
          const s = yer(c, ch, W, H),
            z = K.calm() ? 0 : Math.max(0, Math.sin(t / 22)) * 2;
          YER.forEach((u, i) => esnek(c, s[i % 2], (u * W) | 0, g(), sus[i]));
          PX.kahraman(c, k, kx(), g() - kis.h, k[0] === 'd' ? 16 : 24, {
            yon: dokun.x < kx() - 6 ? -1 : 1,
            en: 1 + kis.e.s,
            uz: 1 - kis.e.s,
          });
          for (const p of para) {
            c.globalAlpha = Math.min(1, (39 - p.t) / 10);
            PX.ciz(c, 't', p.no || (p.t % 12 < 6 ? 151 : 152), p.x, p.y, 18, 18);
            c.globalAlpha = 1;
          }
          PX.ciz(c, 't', 10, bx(), g() - 46 - z - kutu.h, 18, 18);
        },
        4,
      );
      dokun.x = 1e9;
      const birak = dokun(kok, cv, 4, () => [
        {
          ad: 'k',
          x: kx() - 11,
          y: g() - 24 - kis.h,
          w: 22,
          h: 24,
          vur: ziplat,
          uze: () => {
            if (!kis.h) kis.e.it(0.03);
          },
        },
        {
          ad: 'b',
          x: bx(),
          y: g() - 48,
          w: 18,
          h: 18,
          vur: kutuVur,
          uze: () => {
            if (!kutu.h) kutu.v = 0.7;
          },
        },
        ...YER.map((u, i) => ({
          ad: i,
          x: (u * W) | 0,
          y: g() - 18,
          w: 18,
          h: 18,
          vur: () => {
            sus[i].it(0.13);
            K.snd('dokun', PX.BOLUM[ch][2][i % 2]);
          },
          uze: () => sus[i].it(0.05),
        })),
      ]);
      f.birak = birak;
    });
  };
  /* Ekran değişince düğmelerin yeri aynı kalır. Çift dokunmanın ikincisi yeni düğmeye gitmesin diye kısa süre dokunuş alınmaz. */
  let durak = 0;
  const dokunma = ms => {
    durak = performance.now() + ms;
  };
  document.addEventListener(
    'click',
    e => {
      if (e.isTrusted && performance.now() < durak) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  /* basılı tutulan Enter tanıtımı baştan sona geçmesin */
  document.addEventListener(
    'keydown',
    e => {
      if (
        e.repeat &&
        (e.key === 'Enter' || e.key === ' ') &&
        e.target.closest &&
        e.target.closest('.yd-ders>#bil button')
      )
        e.preventDefault();
    },
    true,
  );
  /* Dersin bölümleri: konu > soru > "Nasıl çalışıyor?" > görev. Üst çubuktaki ok bir önceki bölüme ya da sayfaya döner. f yoksa ok görünmez. */
  Y.geri = f => {
    const b = $('#ydgeri');
    if (!b) return;
    b.style.visibility = f ? '' : 'hidden';
    b.onclick = f
      ? () => {
          dokunma(250);
          K.snd('tik');
          f();
        }
      : null;
  };
  let kay = 0,
    basS = 'sr'; /* görevden geriye bakılınca kaldığı yer */
  Y.soruda = h => {
    yol(20);
    scrollTo(0, 0);
    const b = $('h2', h);
    b.tabIndex = -1;
    b.focus({ preventScroll: true });
  };
  Y.goreve = h => {
    dokunma(450);
    h.hidden = true;
    h.innerHTML = '';
    h.classList.remove('konusu');
    const f = $('.yd-fon');
    if (f) {
      if (f.birak) f.birak();
      f.remove();
    }
    const bas = $('#ydbas');
    bas.className = basS;
    $('#gerisi').hidden = false;
    yol(taban);
    scrollTo(0, kay);
    bas.tabIndex = -1;
    bas.focus({ preventScroll: true });
    K.snd('tik');
  };
  Y.gorevKur = ilk => {
    kay = 0;
    basS = ilk ? 'sr' : '';
  };
  Y.gorevden = h => {
    kay = scrollY;
    const bas = $('#ydbas');
    basS = bas.className;
    if (document.activeElement) document.activeElement.blur();
    Y.kapat();
    bas.className = '';
    $('#gerisi').hidden = true;
    h.hidden = false;
  };
  const donBtn = `<button type="button" class="btn ghost" data-don></button>`,
    donBagla = (h, don) => {
      const b = $('[data-don]', h);
      if (b) {
        b.textContent = T('Göreve dön');
        b.onclick = don;
      }
    };
  /* tahmin sorusu cevaplandı: açıklama altta, altında Devam. don: görev daha önce açıldıysa oraya kestirme. yeni: az önce cevaplandı */
  Y.bildi = (h, ileri, don, yeni) => {
    h.classList.remove('konusu');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn big yd-devam';
    b.textContent = T('Devam');
    h.append(b);
    yol(24);
    b.onclick = ileri;
    if (don) {
      b.insertAdjacentHTML('afterend', donBtn);
      donBagla(h, don);
    }
    if (yeni) {
      b.focus({ preventScroll: true });
      b.scrollIntoView({ behavior: K.calm() ? 'auto' : 'smooth', block: 'end' });
    } else {
      scrollTo(0, 0);
      const t = $('h2', h);
      t.tabIndex = -1;
      t.focus({ preventScroll: true });
    }
  };

  /* Tahmin sorusundan önce konu: Defter'deki anlatım en çok iki sayfada. Alıştırma önerileri kod yazılmadan işe yaramaz, burada geçmez; hepsi Defter'de durur. */
  const SONRA =
    /^(Dene|Karşılaştır|Sayılarla oyna|Kendin oyna|Çantanı dene|Köşede dene|Try your bag|Try it in a corner|Sık yapılan .*|Try it|Compare|Play with the numbers|Play it yourself|(A|Two) common mistakes?)$/;
  Y.konuSayfa = L => {
    const t = document.createElement('template');
    t.innerHTML = L.konu.replace(/<div class="derin">[^]*$/, '');
    let at = false;
    const e = [...t.content.children].filter(x => {
      if (x.tagName === 'H4') at = SONRA.test(x.textContent.trim());
      return !at;
    });
    const n = x => x.textContent.length + (x.tagName === 'PRE' ? 80 : 30),
      top = e.reduce((a, x) => a + n(x), 0),
      html = a => a.map(x => x.outerHTML).join('');
    if (top < 720) return [html(e)];
    let iyi = 0,
      puan = 1e9,
      bas = 0;
    e.forEach((x, i) => {
      /* kod ve liste, kendisini anlatan paragraftan kopmaz */
      if (i && x.tagName !== 'PRE' && x.tagName !== 'UL' && e[i - 1].tagName !== 'H4') {
        const p = Math.abs(top - 2 * bas) + (x.tagName === 'H4' ? 0 : 350);
        if (p < puan) {
          puan = p;
          iyi = i;
        }
      }
      bas += n(x);
    });
    return iyi ? [html(e.slice(0, iyi)), html(e.slice(iyi))] : [html(e)];
  };
  let konuda = ['', 0]; /* pencere değişip ekran yeniden çizilirse aynı sayfada kalır */
  Y.konu = (h, L, { bit, don, sondan, ilk }) => {
    const S = Y.konuSayfa(L),
      son = S.length - 1;
    let i = sondan ? son : konuda[0] === L.id ? Math.min(konuda[1], son) : 0;
    const git = () => {
      h.classList.remove('konusu');
      konuda = ['', 0];
      dokunma(450);
      K.snd('tik');
      bit();
    };
    const ciz = sessiz => {
      konuda = [L.id, i];
      h.classList.add('konusu');
      h.innerHTML = `<h2 tabindex="-1">${T('Önce konu')}${son ? ` <small>${i + 1}/${son + 1}</small>` : ''}</h2><div class="prose">${S[i]}</div>${i === son ? `<p class="muted">${T("Bu anlatım Yardım'daki Defter'de de var. Takılınca dönüp bakabilirsin.")}</p>` : ''}<div class="ndug">${don ? donBtn : `<button type="button" class="btn ghost" data-gec>${T('Geç')}</button>`}<button type="button" class="btn big">${i === son ? T('Soruya geç') : T('Devam')}</button></div>`;
      h.querySelectorAll('.prose pre').forEach(p => {
        p.className = 'kod';
        p.innerHTML = root.Editor.hl(p.textContent);
      });
      if (don)
        donBagla(h, () => {
          konuda = ['', 0];
          don();
        });
      else $('[data-gec]', h).onclick = git;
      $('.ndug .big', h).onclick = () => {
        if (i === son) return git();
        i++;
        ciz();
        K.snd('tik');
      };
      Y.geri(
        i
          ? () => {
              i--;
              ciz();
            }
          : null,
      );
      yol(6 + i * 7);
      if (sessiz) return;
      dokunma(250);
      scrollTo(0, 0);
      $('h2', h).focus({ preventScroll: true });
    };
    ciz(ilk);
  };

  /* "Nasıl çalışıyor?": örnek kodun satırları sırayla yanar, altında ne yaptıkları yazar. Sonra göreve geçilir. */
  const nasilCik = N =>
    N.cikti === null ? '' : `<p class="muted">${T('Çıktı')}</p><pre class="console">${esc(N.cikti)}</pre>`;
  const nasilKod = N =>
    `<pre class="kod nkod">${N.kod
      .split('\n')
      .map(l => {
        const k = l.replace(/^\t+/, '');
        return `<span style="--g:${l.length - k.length}">${root.Editor.hl(k) || ' '}</span>`;
      })
      .join('')}</pre>`;
  Y.nasil = (h, N, { bit, adimda, ilk, geri, don }) => {
    const n = N.adim.length;
    let i = Math.min(ilk, n) - 1;
    h.classList.remove('konusu');
    h.innerHTML = `<h2 tabindex="-1">${T('Nasıl çalışıyor?')}</h2>${nasilKod(N)}<div class="nmetin prose" aria-live="polite">${N.adim.map((a, j) => `<div id="nas${j}"><p><span class="sr">${a[0] === a[1] ? T`${a[0]}. satır:` : T`${a[0]}-${a[1]}. satırlar:`} </span>${a[2]}</p>${j === n - 1 ? nasilCik(N) : ''}</div>`).join('')}</div><div class="ndug"><button type="button" class="btn ghost">${don ? T('Göreve dön') : T('Geç')}</button><button type="button" class="btn big"></button></div>`;
    const sat = [...h.querySelectorAll('.nkod span')],
      p = [...h.querySelectorAll('.nmetin>div')],
      [gec, ileri] = h.querySelectorAll('.ndug button');
    const ciz = sessiz => {
      const [a, b] = N.adim[i];
      sat.forEach((s, j) => {
        s.className = j >= a - 1 && j < b ? 'on' : '';
      });
      p.forEach((x, j) => {
        x.className = j === i ? 'on' : '';
        x.setAttribute('aria-hidden', String(j !== i));
      });
      if (adimda) adimda(i + 1);
      ileri.setAttribute('aria-describedby', 'nas' + i);
      if (!sessiz) dokunma(250);
      Y.geri(
        i
          ? () => {
              i--;
              ciz();
            }
          : geri,
      );
      ileri.textContent = i === n - 1 ? T('Göreve geç') : T('Devam');
      gec.hidden = i === n - 1;
      yol(24 + ((i + 1) / n) * 12);
      requestAnimationFrame(() => {
        const d = $('.ndug', h),
          m = p[i] && p[i].lastElementChild;
        if (!m) return;
        const y = sat.filter(s => s.className),
          sabit = getComputedStyle(d).position === 'fixed',
          yan = getComputedStyle($('.nmetin', h)).position === 'sticky',
          alt = (yan ? y[y.length - 1] : m).getBoundingClientRect().bottom,
          ust = y[0].getBoundingClientRect().top;
        scrollTo(
          0,
          Math.max(
            0,
            scrollY +
              Math.min(
                sabit ? alt - d.getBoundingClientRect().top + 10 : d.getBoundingClientRect().bottom + 28 - innerHeight,
                ust - 64,
              ),
          ),
        );
      }); /* küçük ekranda metin çubuğun, yanan satır üst çubuğun arkasında kalmasın */
    };
    ileri.onclick = () => {
      if (i === n - 1) return bit();
      i++;
      ciz();
      K.snd('tik');
    };
    gec.onclick = bit;
    dokunma(450);
    ciz(true);
    scrollTo(0, 0);
    ileri.focus({ preventScroll: true });
  };
  /* cevaplanmış soruya yeniden bakınca: aynı örnek, bütün adımlar alt alta */
  Y.nasilHtml = N =>
    `<div class="nasil"><h3>${T('Nasıl çalışıyor?')}</h3>${nasilKod(N)}<ol>${N.adim.map(a => `<li>${a[2]}</li>`).join('')}</ol>${nasilCik(N)}</div>`;

  /* Klavye: Ctrl + Enter kodu her yerden çalıştırır, 1-9 tahmin sorusunun şıkkını seçer. Yazı alanlarında karışmaz. */
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing || e.repeat || e.altKey || document.querySelector('dialog[open]')) return;
    const win = $('#win');
    if ((win && !win.hidden) || (e.target.closest && e.target.closest('input,textarea,select'))) return;
    if (e.ctrlKey || e.metaKey) {
      const b = $('#run'),
        g = $('#gerisi');
      if (e.key === 'Enter' && b && !b.disabled && !(g && g.hidden)) {
        e.preventDefault();
        b.click();
      }
      return;
    }
    if (/^[1-9]$/.test(e.key)) {
      const b = document.querySelectorAll('.yd-ders>#bil .siklar button')[e.key - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
    }
  });

  /* ---------- sonuç: testler sırayla yanar, karakter her birinde zıplar ---------- */
  Y.sonuc = async (res, src, ed, P, o) => {
    const box = $('#res'),
      kart = $('#ressec'),
      ce = res.compileError,
      hepsi = res.results || [],
      son = hepsi.some(x => x.step),
      eski = x => son && x.step < o.cur,
      r = hepsi.filter(x => !eski(x) || !x.ok),
      kotu = r.find(x => !x.ok),
      k = K.skin(P).renk.k;
    let zip = 99;
    kart.className = 'yd-sayfa ust';
    kart.hidden = false;
    const satir = ce ? ce.line : (r.find(x => x.line > 0) || {}).line || 0,
      git = satir && !(o.kur && !ce);
    ed.mark(satir);
    const duzelt = (bas, metin, kod) => {
      kart.classList.add('kotu');
      const n = r.filter(x => x.ok).length;
      box.querySelector('.yd-metin').innerHTML =
        `<h2>${bas}</h2><p>${metin}</p>${kod ? `<pre>${kod}</pre>` : ''}${r.length > 1 ? `<details><summary>${T`Bütün testler ${n}/${r.length}`}</summary><ul>${r.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : '✗'} ${esc(x.label)}</li>`).join('')}</ul></details>` : ''}${res.out && res.out.length ? `<details><summary>${T('Çıktı')}</summary><pre class="console">${esc(res.out.slice(0, 200).join('\n'))}</pre></details>` : ''}<button type="button" class="btn big">${git ? T`${satir}. satıra git` : o.kur ? T('Odaya dön') : T('Koda dön')}</button>`;
      $('.btn', box).onclick = () => {
        kart.hidden = true;
        if (git) {
          const d = $('#kurkod');
          if (d) d.open = true;
          ed.goto(satir);
        } else if (!o.kur) ed.odak();
      };
    };
    box.innerHTML = `<div class="yd-isik"><canvas aria-hidden="true"></canvas><ol>${r.map(() => '<li></li>').join('')}</ol></div><div class="yd-metin"></div>`;
    const cv = $('canvas', box);
    cv.style.width = '84px';
    cv.style.height = '84px';
    cv.width = cv.height = 84;
    PX.hazir(() => {
      const c = cv.getContext('2d'),
        dur = root.AppVis.loop(
          () => {
            zip++;
          },
          () => {
            if (!cv.isConnected) return dur();
            c.imageSmoothingEnabled = false;
            c.setTransform(3, 0, 0, 3, 0, 0);
            c.clearRect(0, 0, 28, 28);
            kisi(c, k, 14, 28 - (zip < 14 ? Math.sin((zip / 14) * Math.PI) * 5 : 0), zip, false);
          },
        );
    });
    if (ce) {
      K.snd('no');
      $('.yd-isik', box).hidden = true;
      return duzelt(
        satir ? T`${satir}. satırda bir sorun var` : T('Kodda bir sorun var'),
        esc(ce.msg),
        satir ? root.Editor.hl(src.split('\n')[satir - 1] || '') : '',
      );
    }
    const li = [...box.querySelectorAll('ol li')],
      m = $('.yd-metin', box),
      hiz = Math.min(420, 2200 / li.length);
    for (let i = 0; i < li.length; i++) {
      if (!r[i].ok && r[i] !== kotu) continue; /* yalnızca ilk takılan işaretlenir, gerisi boş kare kalır */
      m.innerHTML = `<h2>${esc(r[i].label)}</h2>`;
      await bekle(hiz * 0.6);
      if (o.bosa()) return;
      li[i].className = r[i].ok ? 'ok' : 'no';
      if (r[i].ok) {
        zip = 0;
        if (o.hit) o.hit(true);
        else K.snd('ok', Math.round((i * 12) / Math.max(4, li.length)));
      }
      await bekle(hiz * 0.4);
      if (o.bosa()) return;
    }
    if (kart.hidden) {
      Y.kapat();
      kart.hidden = false;
    } /* bu arada Yardım açıldıysa sonuç onun yerine gelir */
    if (kotu) {
      K.snd('no');
      const n = r.filter(x => x.ok).length;
      return duzelt(
        n ? T`${n} test tamam, ${r.length - n} kaldı` : T('Henüz olmadı'),
        `<b>${eski(kotu) ? T`${kotu.step + 1}. adımdan:` + ' ' : ''}${esc(kotu.label)}</b><br>` +
          (kotu.err
            ? esc(kotu.err)
            : kotu.ipucu
              ? esc(kotu.ipucu)
              : kotu.msg
                ? esc(kotu.msg)
                : kotu.exp !== undefined
                  ? T`${'<code>' + esc(kotu.exp) + '</code>'} olmalıydı, ${'<code>' + esc(kotu.got) + '</code>'} çıktı`
                  : ''),
      );
    }
    kart.classList.add('iyi');
    m.innerHTML = `<h2>${T('Hepsi geçti')}</h2>`;
    await bekle(650);
  };
  /* Bir adım bitti: aynı kartta sıradaki adım */
  Y.adim = o => {
    Y.kapat();
    const kart = $('#ressec'),
      ileri = T`${o.no + 1}. adıma geç`,
      git = () => {
        kart.hidden = true;
        o.git();
      };
    kart.className = 'yd-sayfa ust iyi';
    kart.hidden = false;
    $('#res .yd-metin').innerHTML =
      `<h2>${T`${o.no}. adım tamam`}${o.xp ? ` <span class="yd-art">+${o.xp} XP</span>` : ''}</h2><p>${o.metin}</p><button type="button" class="btn big" data-ileri>${ileri}</button>${o.dene ? `<button type="button" class="btn ghost" data-bak>${T('Önce sahnede dene')}</button>` : ''}`;
    $('#res [data-ileri]').onclick = git;
    const b = $('#res [data-bak]');
    if (b)
      b.onclick = () => {
        kart.hidden = true;
        Y.sonra(ileri, git);
        o.bak();
      };
  };

  /* ---------- bitiş ekranı ---------- */
  Y.kazan = async (L, r, o) => {
    const w = $('#win'),
      P = o.P,
      st = r.st,
      h = Y.hedef(P),
      hn = h.filter(x => x.ok).length,
      B = o.bolum;
    $('#ressec').hidden = true;
    yol(100);
    const git = o.nx ? 'ders-' + o.nx.id : '',
      gitAd = o.nx ? (B ? T('Sonraki bölüm') : T('Sonraki ders')) : T('Ana sayfa');
    w.hidden = false;
    w.scrollTop = 0;
    document.body.classList.add('yd-bitti');
    w.innerHTML = `<div class="yd-sahne"><canvas aria-hidden="true"></canvas></div><div class="yd-odul"><h2 tabindex="-1">${B ? T`${esc(B.ad)} bitti` : r.first ? (L.boss ? T`${esc(L.boss.ad)} yenildi` : L.zor ? T('Zor hâli de tamam') : o.isX ? T('Alıştırma tamam') : T('Ders tamam')) : r.xp ? T('Bir yıldız daha') : T('Yine oldu')}</h2>
      ${B ? `<p class="yd-bolum">${T`${B.ders} ders, ${B.yildiz} yıldız`}</p>` : ''}
      ${o.isX && !L.zor ? '' : `<div class="yd-yildiz" role="img" aria-label="${T`${K.stars(P, L.zor ? L.parent : L.id)} yıldız`}">${[0, 1, 2].map(i => `<i>${o.V.IC.star}</i>`).join('')}</div>`}
      ${r.xp ? `<p class="yd-xp">+<b>0</b> XP</p><p class="muted yd-neden">${r.why.map(([t, n]) => `${esc(T(t))} +${n}`).join(' · ')}</p>` : ''}
      ${o.eklendi ? `<p class="yd-ek">${o.eklendi}</p>` : ''}${o.isX ? '' : `<p class="yd-gun">${hn === h.length ? T('Bugünlük tamam') : T`Bugün ${hn}/${h.length}`}</p>`}
      ${o.nx ? `<p class="yd-ek">${T('Sırada')} <b>${esc(o.nx.title)}</b></p>` : ''}<a class="btn big" href="#${git}">${gitAd}</a>${o.dug.join('')}${o.son.map(([t], i) => `<button type="button" class="btn ghost" data-son="${i}">${T(t)}</button>`).join('')}
      <details><summary>${T('Bu derste')}</summary>${o.ek}</details></div>`;
    {
      const b = $('[data-bolum]', w);
      if (b) b.onclick = () => o.V.bolumSec(b.dataset.bolum);
    }
    w.querySelectorAll('[data-son]').forEach(b => {
      b.onclick = () => {
        w.hidden = true;
        document.body.classList.remove('yd-bitti');
        Y.sonra(gitAd, () => {
          location.hash = git;
        });
        o.git(o.son[+b.dataset.son][1]);
      };
    });
    const buyuk = B || (L.boss && r.first);
    if (o.oyunda) Y.oyunum($('.yd-sahne canvas', w), L.ch, L.id, P);
    else
      Y.kutla($('.yd-sahne canvas', w), L.ch, {
        P,
        zip: r.first ? 14 : 7,
        para: r.xp ? (buyuk ? 22 : 9) : 0,
        bayrak: !!B,
      });
    if (buyuk || r.xp) {
      K.snd(buyuk ? 'seviye' : 'win');
      root.Efekt.kutla(w, buyuk);
    }
    $('h2', w).focus({ preventScroll: true });
    const ys = [...w.querySelectorAll('.yd-yildiz i')];
    await bekle(!r.xp ? 350 : buyuk ? 1900 : 1000); /* yıldızlar melodinin bitişine denk gelsin */
    for (let i = 0; i < ys.length; i++)
      if ((st >> i) & 1) {
        if (!w.isConnected) return;
        ys[i].className = 'on';
        K.snd('yildiz', i);
        root.Efekt.yildiz(ys[i]);
        await bekle(260);
      }
    const x = $('.yd-xp b', w);
    if (x)
      for (let i = 1; i <= 14; i++) {
        x.textContent = Math.round((r.xp * i) / 14);
        if (i % 3 === 0) K.snd('tik');
        await bekle(32);
      }
  };
  root.YeniGorunum = Y;
})(window);
