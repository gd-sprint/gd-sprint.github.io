/* decisions_view.js — "İlginç kararlar" bölümünün sahneleri: Derin Maden, düello ve altlarındaki sonuç tablosu.
   Oyun her zaman öğrencinin o anki koduyla oynanır, hesaplar decisions.js'te. app.js'ten önce yüklenir.
   L.vis: { kind:'maden', tablo:'tek'|'taktik'|'sandik'|'dongu', oto, sandik, dukkan, ayar }  ya da { kind:'duello' } */
(function (root) {
  'use strict';
  const GD = root.GD,
    K = root.KOC,
    esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const hata = e => 'Kodda hata var: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''),
    vir = (x, n) => x.toFixed(n).replace('.', DIL.virgul);
  const CSS = `.mdurum{display:grid;grid-template-columns:auto 1fr auto;gap:4px 18px;margin:0 0 10px;font:550 16px/1.3 var(--el)}.mdurum div{min-width:0}.mdurum dt{color:var(--muted);font-size:15px}.mdurum dd{margin:0;font:700 19px/1.3 var(--el);font-variant-numeric:tabular-nums}
.misik{height:12px;margin-top:7px;border-radius:6px;background:var(--line);overflow:hidden}.misik i{display:block;height:100%;border-radius:6px;background:var(--acc);transition:width .25s}.misik.az i{background:#ef5b41}
.mfig canvas{display:block;width:100%;border-radius:12px}.msoz{min-height:48px;margin:10px 0;font:550 17px/1.4 var(--el)}.msoz.no{color:var(--no,var(--ink))}
.mtablo{margin:22px 0 0}.mtablo h3{margin:0 0 4px}.mtablo p{margin:0 0 10px;font-size:16px;color:var(--muted)}.mtablo ul{list-style:none;margin:0 0 14px;padding:0}.mtablo li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:7px 0;font:550 16px/1.35 var(--el)}.mtablo li b{font-variant-numeric:tabular-nums}
.mtablo li span{grid-column:1/-1;height:12px;border-radius:6px;background:var(--line);overflow:hidden}.mtablo li span i{display:block;height:100%;min-width:3px;border-radius:6px;background:var(--cc)}.mtablo li.ben span i{background:var(--acc)}
.mdal{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:0 0 12px}.mdal i{display:grid;place-items:center;height:32px;border-radius:8px;background:var(--line);color:var(--muted);font:600 15px var(--el)}.mdal i.al{background:var(--acc);color:var(--aink)}
.mab{margin:22px 0 0}.mab h3{margin:0 0 4px}.mab p{margin:0 0 10px;font-size:16px}.mab .skiyas{grid-template-columns:repeat(3,1fr);margin:4px 0 14px}.mab table{width:100%;border-collapse:collapse;margin:0 0 12px;font:550 16px/1.35 var(--el)}.mab th{text-align:left;font-weight:550}.mab td,.mab thead th+th{text-align:right;font-variant-numeric:tabular-nums}.mab th,.mab td{padding:7px 0 7px 10px}.mab th:first-child{padding-left:0}.mab thead th{color:var(--muted);font-size:15px}
.mab label{display:block;font:600 16px/1.35 var(--el)}.mab textarea{width:100%;margin:6px 0 12px;font:17px/1.5 var(--metin);padding:10px 14px;border-radius:12px;border:2px solid var(--kenar);background:var(--bg);color:var(--ink);resize:vertical}.mab details{margin-top:14px}.mab summary{min-height:44px;padding:10px 0;font:600 16px/1.4 var(--el);cursor:pointer}.mab details ul{list-style:none;margin:0;padding:0}.mab details li{padding:10px 0;font-size:16px}.mab details li p{margin:0}`;
  function stil() {
    root.StageDraw.stil();
    /* sürgülerin biçimi orada */ if (document.getElementById('madencss')) return;
    const s = document.createElement('style');
    s.id = 'madencss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  /* ---------- A/B denemesi: A'yı sakla, bir şeyi değiştir, sonucu görmeden tahmin et, karşılaştır, birini seç ---------- */
  const SORU = {
    kara: ['Hep inen ne kazanır?', ['Daha az', 'Aynı', 'Daha çok']],
    kat: ['Meşaleye bakan nerede döner?', ['Daha erken', 'Aynı katta', 'Daha derinde']],
    benim: ['Senin kodun ne kazanır?', ['Daha az', 'Aynı', 'Daha çok']],
  };
  const sayiYaz = (k, v) => (k === 'kat' ? vir(v, 1) : String(Math.round(v)));
  function abKur(host, V, getSrc, tazele, tabloEl) {
    const d = document.createElement('div');
    d.className = 'mab';
    host.appendChild(d);
    const D = V.defter,
      AY = V.ayar || [],
      ad = k => (AY.find(a => a.ad === k) || { etiket: k }).etiket,
      dg = (k, t, c) => `<button type="button" class="btn small ${c || ''}" data-k="${k}">${t}</button>`;
    let B = null,
      tahmin = {},
      son = null;
    const degisti = f =>
      f.sayi
        .map(([k, a, b]) => ad(k) + ' ' + (a === undefined ? 'yoktu' : a) + ' yerine ' + (b === undefined ? 'yok' : b))
        .concat(f.kod ? ['fonksiyonların kodu'] : [])
        .join(', ');
    const gecmis = () => {
      const l = D.liste();
      return l.length
        ? `<details><summary>Eski denemelerin <small>${l.length}</small></summary><ul>${l.map(r => `<li><b>${esc(r.ne)}</b><p>${r.tuttu} / ${r.kac} tahminin tuttu. ${r.sec === 'B' ? 'Yeni hali tuttun.' : 'Eski hale döndün.'}</p>${r.not ? `<p>${esc(r.not)}</p>` : ''}</li>`).join('')}</ul></details>`
        : '';
    };
    const bitir = sec => {
      const f = root.MADEN.fark(D.a(), B),
        not = d.querySelector('textarea').value.trim(),
        a = D.a();
      D.yaz({
        ne: degisti(f),
        sayi: f.sayi,
        sonuc: son.map(o => [o.k, +o.a.toFixed(2), +o.b.toFixed(2)]),
        tahmin,
        tuttu: Object.keys(tahmin).filter(k => tahmin[k] === son.find(o => o.k === k).yon).length,
        kac: Object.keys(tahmin).length,
        sec,
        not,
      });
      D.a(null);
      B = son = null;
      tahmin = {};
      if (sec === 'A') D.koy(a);
      tazele();
    };
    /* döner: tablo görünsün mü */
    function yap() {
      const src = getSrc(),
        A = D.a();
      let h = '<h3>A mı B mi?</h3>',
        gor = true;
      try {
        if (!A)
          h += `<p>Şimdiki hali A olarak sakla. Sonra bir şeyi değiştir, ne olacağını sonucu görmeden tahmin et.</p>${dg('a', 'A olarak sakla')}`;
        else {
          const f = root.MADEN.fark(A, src);
          if (!f.sayi.length && !f.kod) {
            B = null;
            h += `<p>A saklandı. Şimdi bir sayıyı değiştir, o da B olsun.</p>${dg('vaz', "A'yı bırak", 'ghost')}`;
          } else {
            root.MADEN.taktikler(src); /* kod bozuksa burada durur, A yerinde kalır */
            if (B === null || root.MADEN.fark(B, src).sayi.length || root.MADEN.fark(B, src).kod) {
              tahmin = {};
              son = null;
            }
            B = src;
            const sor = f.sayi.length ? ['kara', 'kat'] : ['benim'],
              hazir = sor.every(k => k in tahmin);
            h += `<p>B'de değişen: <b>${esc(degisti(f))}</b>.${f.sayi.length + f.kod > 1 ? ' Birden çok şey değişti, sonucu hangisinin yaptığını ayıramazsın.' : ''}</p>`;
            if (!hazir) {
              gor = false;
              h +=
                sor
                  .map(
                    k =>
                      `<p id="ab-${k}">${SORU[k][0]}</p><div class="skiyas" role="group" aria-labelledby="ab-${k}">${SORU[k][1].map((t, i) => `<button type="button" data-t="${k}" data-y="${i - 1}" aria-pressed="${tahmin[k] === i - 1}">${t}</button>`).join('')}</div>`,
                  )
                  .join('') + dg('vaz', 'Vazgeç', 'ghost');
            } else {
              son = son || root.MADEN.kiyas(A, src);
              h +=
                `<table><thead><tr><th></th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>${son.map(o => `<tr><th scope="row">${o.ad}</th><td>${sayiYaz(o.k, o.a)}</td><td>${sayiYaz(o.k, o.b)}</td></tr>`).join('')}</tbody></table>` +
                sor
                  .map(k => {
                    const o = son.find(x => x.k === k);
                    return `<p>${SORU[k][0]} "${SORU[k][1][tahmin[k] + 1]}" dedin, ${o.yon === tahmin[k] ? '<b>tuttu</b>' : '<b>tutmadı</b>, doğrusu "' + SORU[k][1][o.yon + 1] + '"'}.</p>`;
                  })
                  .join('') +
                `<label>Oynarken hangisi daha gergindi? <small>İstersen yaz.</small><textarea rows="2"></textarea></label><div class="acts">${dg('B', "B'yi tut")}${dg('A', "A'ya dön", 'ghost')}</div>`;
            }
          }
        }
      } catch (e) {
        gor = true;
        h += `<p>${esc(hata(e))}</p><p>A yerinde duruyor. Kodu düzeltince devam edersin.</p>`;
      }
      const yazi = d.querySelector('textarea'),
        eski = yazi ? yazi.value : '';
      d.innerHTML = h + gecmis();
      const y = d.querySelector('textarea');
      if (y) y.value = eski;
      tabloEl().hidden = !gor;
      return gor;
    }
    d.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.t) {
        tahmin[b.dataset.t] = +b.dataset.y;
        const kac = Object.keys(tahmin).length;
        yap();
        if (son) K.snd('ok', kac);
        return;
      }
      const k = b.dataset.k;
      if (k === 'a') {
        try {
          root.MADEN.taktikler(getSrc());
          D.a(getSrc());
        } catch (h) {
          /* tablo hatayı zaten yazıyor */
        }
        yap();
      } else if (k === 'vaz') {
        D.a(null);
        B = son = null;
        tahmin = {};
        tazele();
      } else if (k === 'A' || k === 'B') bitir(k);
    };
    return yap;
  }
  const satirlar = (r, en) =>
    '<ul>' +
    r
      .map(
        ([ad, v, yazi, ben]) =>
          `<li class="${ben ? 'ben' : ''}">${ad}<b>${yazi}</b><span><i style="width:${Math.max(0, Math.min(100, (v / en) * 100))}%"></i></span></li>`,
      )
      .join('') +
    '</ul>';

  /* ---------- tablolar ---------- */
  const TABLO = {
    tek: src => {
      const r = root.MADEN.taktikler(src),
        en = Math.max(r.kara, r.ezber, r.dikkat, r.benim || 0);
      return [
        '500 dalışın ortalaması',
        satirlar(
          [
            ['Senin kodun', r.benim || 0, Math.round(r.benim || 0) + ' altın', 1],
            ['Bulunan en iyi sonuç', en, Math.round(en) + ' altın'],
          ],
          en,
        ),
      ];
    },
    taktik: src => {
      const r = root.MADEN.taktikler(src),
        en = Math.max(r.kara, r.ezber, r.dikkat, r.benim || 0, 1),
        s = v => Math.round(v) + ' altın';
      return [
        '500 dalışın ortalaması',
        satirlar(
          [
            ['Hep inen', r.kara, s(r.kara)],
            ['Ezberci, hep ' + r.ezberKat + '. katta dönen', r.ezber, s(r.ezber)],
            ['Meşaleye bakan', r.dikkat, s(r.dikkat)],
            ['Senin kodun', r.benim || 0, s(r.benim || 0), 1],
          ],
          en,
        ) + `<p>Meşaleye bakan ortalama ${vir(r.kat, 1)}. katta dönüyor.</p>`,
      ];
    },
    sandik: src => {
      const r = root.MADEN.sandik(src),
        en = Math.max(r.hep, r.hic, r.secen, 1),
        s = v => Math.round(v) + ' altın';
      return [
        '500 dalışın ortalaması',
        satirlar(
          [
            ['Hiç açmayan', r.hic, s(r.hic)],
            ['Hep açan', r.hep, s(r.hep)],
            ['Seçerek açan', r.secen, s(r.secen), 1],
          ],
          en,
        ),
      ];
    },
    dongu: src => {
      const r = root.MADEN.dongu(src);
      return [
        'Bir oyuncunun 20 dalışı',
        `<div class="mdal" role="img" aria-label="Dalış başına alınan meşale">${r.ornek.map(([n]) => `<i class="${n ? 'al' : ''}">${n > 8 ? '9+' : n || ''}</i>`).join('')}</div><p>Sarı kutu o dönüşte alınan meşale sayısı. Aşağıdakiler 25 oyuncunun ortalaması.</p><ul><li>İlk meşale<b>${r.ilk > 20 ? 'alamayan var' : vir(r.ilk, 1) + '. dalış'}</b></li><li>20 dalışta alınan<b>${vir(r.alis, 1)}</b></li><li>En uzun bekleyiş<b>${vir(r.ara, 1)} dalış</b></li><li>Bir dönüşte en çok<b>${r.enCok > 8 ? '9+' : r.enCok}</b></li></ul>`,
      ];
    },
    duello: src => {
      const r = root.DUELLO.coz(src),
        y = x => '%' + Math.round(x * 100);
      return [
        '400 dövüşün sonucu',
        satirlar(
          [
            ['Hep saldıran', r.saldir.w, y(r.saldir.w) + ' kazandı'],
            ['Ezberden oynayanların en iyisi', r.kor, y(r.kor) + ' kazandı'],
            ['Niyete hep aynı cevabı veren', r.tepki, y(r.tepki) + ' kazandı'],
            ['İyi oyuncu', r.iyi.w, y(r.iyi.w) + ' kazandı', 1],
          ],
          1,
        ) +
          `<p>İyi oyuncunun hamleleri: saldırı ${y(r.iyi.pay[0])}, savunma ${y(r.iyi.pay[1])}, güç toplama ${y(r.iyi.pay[2])}. Dövüş ortalama ${vir(r.iyi.tur, 1)} tur.</p>`,
      ];
    },
  };
  function tablo(host, tur, getSrc) {
    const d = document.createElement('div');
    d.className = 'mtablo';
    host.appendChild(d);
    const yap = () => {
      try {
        const [b, h] = TABLO[tur](getSrc());
        d.innerHTML = `<h3>${b}</h3>${h}`;
      } catch (e) {
        d.innerHTML = `<p>${esc(hata(e))}</p>`;
      }
      d.insertAdjacentHTML('beforeend', '<button type="button" class="btn ghost" data-k="olc">Yeniden ölç</button>');
      d.querySelector('button').onclick = yap;
    };
    yap.el = d;
    return yap;
  }
  /* canvas: genişliğe uyar, yükseklik sabit */
  function tuval(host, H, etiket) {
    const f = document.createElement('div');
    f.className = 'mfig';
    f.innerHTML = `<canvas role="img" aria-label="${etiket}"></canvas>`;
    host.appendChild(f);
    const cv = f.firstChild,
      c = cv.getContext('2d'),
      a = { c, W: 340, H, ciz: null };
    const uy = () => {
      const r = Math.min(3, root.devicePixelRatio || 1);
      a.W = f.clientWidth || 340;
      cv.width = a.W * r;
      cv.height = H * r;
      cv.style.height = H + 'px';
      c.setTransform(r, 0, 0, r, 0, 0);
      c.imageSmoothingEnabled = false;
      if (a.ciz) a.ciz();
    };
    uy();
    const ro = new ResizeObserver(uy);
    ro.observe(f);
    a.kapat = () => ro.disconnect();
    return a;
  }

  /* ================= DERİN MADEN ================= */
  function visMaden(L, host, getSrc) {
    stil();
    const V = L.vis,
      PX = root.PX,
      S = 40,
      KAT = 80;
    host.innerHTML = `<dl class="mdurum"${V.dukkan ? ' style="grid-template-columns:auto 1fr auto auto"' : ''}></dl>`;
    const dl = host.firstChild,
      T = tuval(host, 250, 'Madenin kesiti');
    const say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let G = null,
      o = null,
      durum = 'ev',
      en = 0,
      dalisNo = 0,
      y = 0,
      x = 0,
      hy = 0,
      hx = 0,
      raf = 0,
      oto = 0,
      sallan = 0,
      acik = new Set(),
      sandiklar = new Set();
    const al = k => G.al(o, k),
      dip = () => G.sabit('FLOORS'),
      enCok = () => (V.dukkan ? al('torch_max') : G.sabit('TORCH'));
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const yer = d => (d === 0 ? T.W * 0.5 : d % 2 ? T.W * 0.3 : T.W * 0.7);
    function ciz() {
      const c = T.c,
        W = T.W,
        H = T.H;
      if (!o) return;
      const kam = hy - 130,
        Y = d => d * KAT + 40 - kam,
        mer = d => (d % 2 ? W * 0.82 : W * 0.18) - S / 2; /* mer(d): d. kata inen merdiven */
      c.fillStyle = '#2a2233';
      c.fillRect(0, 0, W, H);
      const g0 = Y(0);
      if (g0 > 0) PX.gok(c, W, g0, 'mavi', Math.max(0, g0 - 60), 60, 0, PX.koyu() ? '#33406e' : undefined);
      for (let d = Math.max(1, Math.floor(kam / KAT) - 1); d <= dip() && Y(d) - KAT < H; d++)
        for (let i = 0; i * S < W; i++)
          for (let j = 0; j < 2; j++)
            PX.ciz(c, 't', 122, i * S, Y(d - 1) + j * S, S + 0.5, S + 0.5, {
              carp: '#6b5566',
              ters: (i * 7 + j * 3 + d * 5) % 3 === 0,
            });
      for (let d = 0; d <= dip() && Y(d) < H; d++) {
        if (Y(d) < -S) continue;
        for (let i = 0; i * S < W; i++)
          (PX.zemin(c, d ? 'metal' : 'cim', i * S, Y(d), S / 2, true, true, true, true),
            PX.zemin(c, d ? 'metal' : 'cim', i * S + S / 2, Y(d), S / 2, true, true, true, true));
      }
      for (let d = 1; d <= dip() && Y(d - 1) < H; d++)
        for (let j = 0; j < 2; j++) PX.ciz(c, 't', 71, mer(d), Y(d - 1) + j * S, S, S);
      for (const d of sandiklar)
        PX.ciz(c, 'd', acik.has(d) ? 91 : 89, (d % 2 ? W * 0.55 : W * 0.38) - S / 2, Y(d) - S, S, S);
      const k = K.skinOf().renk.k,
        cx = hx,
        cy = hy + 40 - kam;
      PX.kahraman(c, k, cx, cy, k[0] === 'd' ? 32 : 44, {});
      /* karanlık: meşale azaldıkça ışık daralır */
      if (hy > 4) {
        const oran = Math.max(0, al('torch') / Math.max(1, enCok())),
          r = al('torch') <= 0 ? 24 : 50 + 170 * oran,
          koyu = Math.min(1, hy / KAT) * (al('torch') <= 0 ? 0.97 : 0.88),
          q = c.createRadialGradient(cx, cy - 18, r * 0.35, cx, cy - 18, r);
        q.addColorStop(0, 'rgba(12,8,22,0)');
        q.addColorStop(1, `rgba(12,8,22,${koyu})`);
        c.fillStyle = q;
        c.fillRect(0, 0, W, H);
      }
    }
    T.ciz = ciz;
    const git = () => {
      cancelAnimationFrame(raf);
      y = al('depth') * KAT;
      x = yer(al('depth'));
      const ad = () => {
        if (!host.isConnected) return;
        hy += (y - hy) * 0.18;
        hx += (x - hx) * 0.18;
        if ((K.calm && K.calm()) || Math.abs(y - hy) + Math.abs(x - hx) < 0.6) {
          hy = y;
          hx = x;
          ciz();
          return;
        }
        ciz();
        raf = requestAnimationFrame(ad);
      };
      ad();
    };
    const dugme = (k, t, cls, kapali) =>
      `<button type="button" class="btn ${cls || ''}" data-k="${k}" ${kapali ? 'disabled' : ''}>${t}</button>`;
    function goster() {
      const t = al('torch'),
        m = Math.max(1, enCok());
      dl.innerHTML = `<div><dt>Kat</dt><dd>${al('depth')}</dd></div><div><dt>Meşale ${t}</dt><dd class="misik ${t <= G.sabit('MAX_BURN') ? 'az' : ''}"><i style="width:${Math.max(0, Math.min(100, (t / m) * 100))}%"></i></dd></div><div><dt>Torba</dt><dd>${al('bag')}</dd></div>${V.dukkan ? `<div><dt>Kasa</dt><dd>${Math.floor(al('gold'))}</dd></div>` : ''}`;
      let h = '';
      if (oto) h = dugme('dur', 'Durdur', 'ghost');
      else if (durum === 'ic')
        h =
          dugme('in', 'Bir kat in', '', al('depth') >= dip()) +
          (V.sandik && al('chest') ? dugme('ac', 'Sandığı aç', '') : '') +
          dugme('don', 'Eve dön', 'ghost', !al('depth'));
      else
        h =
          dugme('yeni', durum === 'ev' && !dalisNo ? 'Madene in' : 'Yeni dalış', '') +
          (V.dukkan ? dugme('al', 'Meşale al, ' + Math.ceil(GD.num(G.cal(o, 'price'))) + ' altın', '') : '');
      if (V.oto && !oto && durum !== 'ic') h += dugme('oto', 'Kodum oynasın', 'ghost');
      pad.innerHTML = h;
    }
    const guvenli = f => {
      try {
        f();
      } catch (e) {
        clearInterval(oto);
        oto = 0;
        soz(hata(e), 1);
        pad.innerHTML = dugme('kur', 'Yeniden dene', '');
      }
    };
    function kur() {
      clearInterval(oto);
      oto = 0;
      G = root.MADEN.oyun(getSrc());
      G.tohum(1 + Math.floor(Math.random() * 1e9));
      o = G.yeni();
      durum = 'ev';
      acik = new Set();
      sandiklar = new Set();
      enCok();
      hy = 0;
      hx = yer(0);
      git();
      goster();
    }
    function basla() {
      if (!V.dukkan) kur();
      acik = new Set();
      sandiklar = new Set();
      dalisNo++;
      durum = 'ic';
      in_();
    }
    function in_() {
      const t = al('torch');
      G.cal(o, 'dig');
      const y2 = t - al('torch');
      git();
      if (al('torch') <= 0) {
        bitti(false);
        return;
      }
      if (V.sandik && al('chest')) sandiklar.add(al('depth'));
      K.snd('zipla');
      soz(
        al('depth') >= dip()
          ? 'Madenin dibi burası. Torbanı eve götür.'
          : 'Bu kat ' +
              y2 +
              ' ışık yaktı. Sonraki ' +
              (al('depth') + 1) * G.sabit('GOLD') +
              ' altın verir, 1 ile ' +
              G.sabit('MAX_BURN') +
              ' arası ışık yakar.' +
              (V.sandik && al('chest')
                ? ' Burada bir sandık var: ' + G.sabit('CHEST_GOLD') + ' altın, ' + G.sabit('CHEST_TORCH') + ' ışık.'
                : ''),
      );
      goster();
    }
    function bitti(sag) {
      clearInterval(oto);
      oto = 0;
      durum = 'son';
      const b = al('bag');
      if (sag) {
        K.snd('para');
        const rekor = b > en;
        en = Math.max(en, b);
        soz(
          b +
            ' altınla eve döndün.' +
            (rekor && dalisNo > 1 ? ' Bu en iyisi.' : dalisNo > 1 ? ' En iyin ' + en + '.' : ''),
        );
      } else {
        K.snd('vur');
        soz('Meşale ' + al('depth') + '. katta söndü. Torbadaki altın orada kaldı.', 1);
      }
      if (V.dukkan) G.cal(o, 'go_home');
      if (sag) {
        if (!V.dukkan) {
          y = 0;
          const d = al('depth');
          G.koy(o, 'depth', 0);
          git();
          G.koy(o, 'depth', d);
        } else git();
      }
      goster();
    }
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      guvenli(() => {
        if (k === 'yeni') {
          if (V.dukkan) git();
          basla();
        } else if (k === 'in') in_();
        else if (k === 'don') bitti(true);
        else if (k === 'kur') {
          kur();
          soz(ILK);
        } else if (k === 'ac') {
          const g = al('bag'),
            t = al('torch'),
            d = al('depth');
          G.cal(o, 'open_chest');
          if (al('torch') <= 0) {
            acik.add(d);
            git();
            bitti(false);
            return;
          }
          if (al('bag') === g && al('torch') === t) {
            soz('Sandık açılmadı. open_chest() fonksiyonun bir şey değiştirmiyor.', 1);
            return;
          }
          acik.add(d);
          K.snd('para');
          soz('Sandıktan ' + (al('bag') - g) + ' altın çıktı, ' + (t - al('torch')) + ' ışık gitti.');
          git();
          goster();
        } else if (k === 'al') {
          const t = al('torch_max'),
            g = al('gold'),
            f = GD.num(G.cal(o, 'price'));
          G.cal(o, 'buy_torch');
          if (al('torch_max') > t) {
            K.snd('ok', 3);
            soz('Yeni meşale: ' + al('torch_max') + ' ışık. Artık daha derine inebilirsin.');
          } else
            soz(
              g >= f
                ? 'Paran yetiyor ama buy_torch() fonksiyonun bir şey yapmıyor.'
                : 'Kasada ' + Math.floor(g) + ' altın var, ' + Math.ceil(f - g) + ' altın daha lazım.',
              1,
            );
          goster();
        } else if (k === 'dur') {
          clearInterval(oto);
          oto = 0;
          goster();
        } else if (k === 'oto') {
          kur();
          dalisNo++;
          durum = 'ic';
          const adim = () =>
            guvenli(() => {
              if (!host.isConnected) {
                clearInterval(oto);
                return;
              }
              if (al('depth') < dip() && GD.truthy(G.cal(o, 'wants_to_dig'))) in_();
              else bitti(true);
            });
          oto = setInterval(adim, 520);
          goster();
        }
      });
    };
    const ILK = V.dukkan
      ? 'In, altın getir, dükkândan meşale al. Bakalım kaç dalış sonra sıkılacaksın.'
      : V.sandik
        ? 'Bazı katlarda sandık çıkar.'
        : 'Meşale sönerse torbadaki altın orada kalır.';
    guvenli(() => {
      kur();
      soz(ILK);
    });
    /* sürgüler koda yazar */
    const AY = V.ayar || [],
      sr = document.createElement('div');
    let zt = 0;
    const surgu = () =>
      sr.querySelectorAll('input').forEach((g, i) => {
        let v = null;
        try {
          v = root.MADEN.oyun(getSrc()).sabit(AY[i].ad);
        } catch (e) {
          /* kod bozuk, sürgü bekler */
        }
        g.disabled = v === null;
        if (v !== null) {
          g.max = Math.max(AY[i].max, v);
          g.value = v;
        }
        g.previousElementSibling.textContent = v === null ? 'kodunda yok' : v;
      });
    if (AY.length) {
      sr.className = 'sayar';
      sr.innerHTML = AY.map(
        (a, i) =>
          `<label><span>${a.etiket}</span><output></output><input type="range" aria-label="${a.etiket}" data-i="${i}" min="${a.min}" max="${a.max}" step="${a.adim}"></label>`,
      ).join('');
      host.appendChild(sr);
      surgu();
      sr.oninput = e => {
        const g = e.target;
        g.previousElementSibling.textContent = g.value;
        clearTimeout(zt);
        zt = setTimeout(() => {
          if (!host.isConnected) return;
          V.yaz({ [AY[+g.dataset.i].ad]: +g.value });
          guvenli(() => {
            kur();
            soz('Sayı koduna yazıldı, maden yeniden kuruldu.');
          });
          olc();
        }, 180);
      };
    }
    const tab = tablo(host, V.tablo, getSrc),
      ab =
        V.ab && V.defter
          ? abKur(
              host,
              V,
              getSrc,
              () => {
                surgu();
                guvenli(() => {
                  kur();
                  soz(ILK);
                });
                olc();
              },
              () => tab.el,
            )
          : null;
    const olc = () => {
      if (!ab || ab()) tab();
    };
    olc();
    PX.hazir(ciz);
    return {
      stop: () => {
        clearInterval(oto);
        clearTimeout(zt);
        cancelAnimationFrame(raf);
        T.kapat();
      },
      onRun: () => {
        surgu();
        guvenli(() => {
          kur();
          soz(ILK);
        });
        olc();
      },
    };
  }

  /* ================= DÜELLO ================= */
  const NIYET = { hit: 'Vuracak', guard: 'Korunacak', rest: 'Soluklanacak' };
  function visDuello(L, host, getSrc) {
    stil();
    const PX = root.PX,
      B = L.boss;
    host.innerHTML = '<dl class="mdurum"></dl>';
    const dl = host.firstChild,
      T = tuval(host, 190, 'Dövüş'),
      say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let G = null,
      o = null,
      tur = 0,
      bit = 0,
      ben = 0,
      sen = 0,
      raf = 0,
      ilk = [1, 1];
    const al = k => G.al(o, k),
      var_ = k => o.f.has(k) && GD.truthy(o.f.get(k)),
      niyet = () => G.rt.str(o.f.get('intent')),
      zar = () => G.koy(o, 'intent', root.DUELLO.NIYET[Math.floor(Math.random() * 3)]);
    const ciz = () => {
      const c = T.c,
        W = T.W,
        H = T.H,
        gy = H - 36;
      PX.gok(c, W, H, 'yesil', gy - 70, 70, 0, PX.koyu() ? '#3a4478' : undefined);
      for (let x = 0; x < W; x += 36)
        PX.zemin(c, 'metal', x, gy, 36, false, true, true, true, PX.koyu() ? { carp: PX.KARO } : undefined);
      if (!o) return;
      const k = K.skinOf().renk.k,
        hx = W * 0.24 + ben * 26,
        dx = W * 0.74 - sen * 26;
      PX.kahraman(c, k, hx, gy, k[0] === 'd' ? 52 : 72, {});
      if (var_('shield')) PX.ciz(c, 'd', 102, hx + 18, gy - 40, 34, 34);
      if (var_('power')) PX.ciz(c, 'd', 105, hx - 46, gy - 58, 40, 40);
      if (al('enemy_hp') > 0) {
        PX.ciz(c, 'd', 109, dx - 48, gy - 94, 96, 96, { renk: B.renk });
        if (!bit && niyet() === 'guard') PX.ciz(c, 'd', 101, dx - 66, gy - 46, 38, 38);
      }
    };
    T.ciz = ciz;
    const vur = kim => {
      cancelAnimationFrame(raf);
      const t0 = performance.now(),
        f = t => {
          const p = Math.min(1, (t - t0) / 240),
            v = K.calm && K.calm() ? 0 : Math.sin(p * Math.PI);
          ben = kim & 1 ? v : 0;
          sen = kim & 2 ? v : 0;
          ciz();
          if (p < 1 && host.isConnected) raf = requestAnimationFrame(f);
        };
      raf = requestAnimationFrame(f);
    };
    const goster = () => {
      dl.innerHTML = [
        ['Sen', 'hp', 0],
        [bit ? B.ad : B.ad + ': ' + (NIYET[niyet()] || niyet()), 'enemy_hp', 1],
      ]
        .map(
          ([a, k, i]) =>
            `<div style="grid-column:1/-1"><dt>${a}</dt><dd style="display:flex;gap:10px;align-items:center">${Math.max(0, al(k))}<span class="misik ${i ? 'az' : ''}" style="flex:1;margin:0"><i style="width:${Math.max(0, Math.min(100, (al(k) / ilk[i]) * 100))}%"></i></span></dd></div>`,
        )
        .join('');
      pad.innerHTML = bit
        ? '<button type="button" class="btn" data-k="yeni">Yeni dövüş</button>'
        : [
            ['attack', 'Saldır'],
            ['block', 'Savun'],
            ['charge', 'Güç topla'],
          ]
            .map(([k, t]) => `<button type="button" class="btn" data-k="${k}">${t}</button>`)
            .join('');
      ciz();
    };
    const guvenli = f => {
      try {
        f();
      } catch (e) {
        say.textContent = hata(e);
        pad.innerHTML = '<button type="button" class="btn" data-k="yeni">Yeniden dene</button>';
      }
    };
    const kur = () => {
      G = root.MADEN.oyun(getSrc());
      o = G.yeni();
      ilk = [Math.max(1, al('hp')), Math.max(1, al('enemy_hp'))];
      tur = bit = 0;
      zar();
      say.textContent = "Dev'in ne yapacağı yukarıda yazıyor. Hamleni ona göre seç.";
      goster();
    };
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      guvenli(() => {
        if (k === 'yeni') return kur();
        const e0 = al('enemy_hp'),
          h0 = al('hp'),
          n = niyet();
        G.cal(o, k);
        tur++;
        const v = e0 - al('enemy_hp');
        let s = k === 'attack' ? v + ' hasar verdin.' : k === 'block' ? 'Kalkanını kaldırdın.' : 'Güç topladın.';
        if (al('enemy_hp') <= 0) {
          bit = 1;
          s += ' ' + tur + ' turda kazandın.';
          K.snd('win');
          vur(1);
        } else {
          G.cal(o, 'enemy_turn');
          const y = h0 - al('hp');
          s += y > 0 ? ' Dev ' + y + ' hasar verdi.' : n === 'hit' ? ' Dev vurdu ama işlemedi.' : '';
          K.snd(y > 0 ? 'vur' : 'tik');
          vur((k === 'attack' ? 1 : 0) | (n === 'hit' ? 2 : 0));
          if (al('hp') <= 0) {
            bit = 1;
            s += ' ' + tur + '. turda yenildin.';
          } else zar();
        }
        say.textContent = s;
        goster();
      });
    };
    guvenli(kur);
    const olc = tablo(host, 'duello', getSrc);
    olc();
    PX.hazir(ciz);
    return {
      stop: () => {
        cancelAnimationFrame(raf);
        T.kapat();
      },
      onRun: () => {
        guvenli(kur);
        olc();
      },
    };
  }
  /* görev bitince: fikir kimin, nereden okunur */
  const fikirHtml = L =>
    `<h3>Ne öğrendin</h3><div class="prose">${L.tasarim.fikir}<p>Okumak istersen:</p><ul>${L.tasarim.kaynak.map(([a, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(a)}</a></li>`).join('')}</ul></div>`;
  root.MadenSahne = { visMaden, visDuello, fikirHtml, TABLO, tablo, tuval, satirlar, stil, hata, vir };
})(window);
