/* cases_view.js — Oyun dosyaları: liste, dosya sayfası ve beş sahne. Metinler ve hesaplar lessons/game_cases.js'te.
   Kayıt: P.dosya[id] = { s: verilen karar, t: tahmin ilk seferde tuttu mu (1/0), z: zaman }
   Her sahne (host, ctx) alır, durdurma fonksiyonu döner. */
(function (root) {
  'use strict';
  const H = root.DOSYAHESAP,
    D = root.DOSYA,
    K = root.KOC,
    PX = root.PX,
    esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const ders = id => root.LESSONS.find(l => l.id === id),
    bitti = (P, d) => {
      const k = (P.dosya || {})[d.id];
      return !!(k && k.t !== undefined);
    },
    acik = (P, d) => !!(P.done || {})[d.ders] || !!(P.dosya || {})[d.id];
  const vir = (x, n) => x.toFixed(n === undefined ? 1 : n).replace('.', DIL.virgul);
  const CSS = `.dsec{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.dsec button{min-height:46px;padding:5px 14px 9px;border:0;border-radius:12px;background:var(--yuz);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line),inset 0 -4px 0 var(--line);font:550 16px/1.2 var(--el);cursor:pointer;touch-action:manipulation}.dsec button[aria-pressed=true]{background:var(--acc);color:var(--aink);box-shadow:inset 0 -4px 0 var(--accd)}.dsec button:disabled{opacity:.5}
.dsahne canvas{display:block;width:100%;border-radius:12px;touch-action:manipulation}.dsoz{min-height:50px;margin:10px 0;font:550 17px/1.45 var(--el)}.dpad{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin:10px 0}.dpad button{min-height:64px;border:0;border-radius:var(--r);background:var(--b-t);color:#fff;box-shadow:inset 0 -5px 0 #175c43;font:600 17px/1.2 var(--el);padding:6px 4px 11px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}.dpad button:active{transform:translateY(2px)}.dpad button:disabled{opacity:.45}
.dtab{width:100%;border-collapse:collapse;margin:14px 0;font:550 16px/1.35 var(--el)}.dtab th{text-align:left;font-weight:550}.dtab td,.dtab thead th+th{text-align:right;font-variant-numeric:tabular-nums}.dtab th,.dtab td{padding:8px 0 8px 10px;border-bottom:2px solid var(--soft)}.dtab th:first-child{padding-left:0}.dtab thead th{color:var(--muted);font-size:15px;vertical-align:bottom}
.dcan{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:0 0 10px;font:600 16px var(--el)}.dcan i{display:block;height:12px;margin-top:6px;border-radius:6px;background:var(--line);overflow:hidden}.dcan b{display:block;height:100%;border-radius:6px;background:#ef5b41;transition:width .2s}
.dsonuc p+p{margin-top:12px}.kaynaklar{padding-left:20px;font-size:16px}.kaynaklar li{margin:8px 0}.kaynaklar a{display:inline-block;padding:6px 0}.siklar .dsecili{background:var(--mark);box-shadow:inset 0 0 0 2px var(--accd),inset 0 -5px 0 var(--accd);font-weight:600}.dkilit{min-height:46px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 12px;padding:8px 0;color:var(--muted)}.konular a small{color:var(--muted);font-weight:500}.dlist a{flex-wrap:wrap;justify-content:space-between;gap:2px 12px;padding:8px 0}`;
  function stil() {
    if (document.getElementById('dosyacss')) return;
    const s = document.createElement('style');
    s.id = 'dosyacss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- ortak parçalar ---------- */
  const W = 360,
    BOY = 200;
  function tuval(host) {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const c = cv.getContext('2d');
    const fit = () => {
      const g = cv.clientWidth || 340,
        r = devicePixelRatio || 1;
      cv.width = Math.round(g * r);
      cv.height = Math.round((g * r * BOY) / W);
    };
    fit();
    return {
      cv,
      c,
      fit,
      bas: () => {
        c.setTransform(cv.width / W, 0, 0, cv.height / BOY, 0, 0);
        c.imageSmoothingEnabled = false;
      },
    };
  }
  const el = (host, tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    host.appendChild(e);
    return e;
  };
  /* yan yana seçenekler; sec(anahtar) çağrılır */
  function secenek(host, ad, l, ilk, sec) {
    const d = el(host, 'div', 'dsec');
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', ad);
    const yaz = k => {
      d.innerHTML = l
        .map(([a, t]) => `<button type="button" data-k="${a}" aria-pressed="${a === k}">${t}</button>`)
        .join('');
    };
    yaz(ilk);
    d.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.snd('tik');
      yaz(b.dataset.k);
      sec(b.dataset.k);
    };
    return d;
  }

  /* ---------- koşu sahnesi: Rollerdrome ve Celeste dosyaları kullanır ---------- */
  function kosuSahnesi(host, ctx, o) {
    const T = tuval(host),
      soz = el(host, 'p', 'dsoz', o.giris),
      pad = el(host, 'div', 'dpad'),
      git = el(host, 'button', 'btn', 'Başla');
    git.type = 'button';
    let s = null,
      t = 0,
      ay = o.ayar(),
      tohum = 1,
      dur = null,
      hata = 0;
    const sk = K.skin(ctx.P());
    const tuslar = () => {
      pad.innerHTML = o
        .tus(ay)
        .map(([k, ad]) => `<button type="button" data-k="${k}">${ad}</button>`)
        .join('');
    };
    const bas = k => {
      if (!s) return;
      s.bas(k);
    };
    pad.addEventListener('pointerdown', e => {
      const b = e.target.closest('button');
      if (b) {
        e.preventDefault();
        bas(b.dataset.k);
      }
    });
    pad.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b && !e.detail) bas(b.dataset.k);
    }); /* klavyeyle basılınca */
    function ciz() {
      T.bas();
      const c = T.c,
        yol = s ? s.yol : t * 0.6;
      root.StageDraw.arka(c, W, BOY, sk.tema.id, H.YER, 24);
      const y = s ? s.y : H.YER;
      if (s) {
        for (const e of s.engel) {
          const x = e.x - yol;
          if (x > -30 && x < W + 30)
            PX.ciz(c, 't', 68, x - 13, H.YER - 26, 26, 26, e.vur ? { carp: '#ff9d8c' } : undefined);
        }
        for (const h of s.hedef) {
          const x = h.x - yol;
          if (h.gec || x < -30 || x > W + 30 || (h.vur && s.t - h.vur > 8)) continue;
          PX.ciz(
            c,
            'c',
            [24, 25, 26, 25][(s.t >> 3) % 4],
            x - 15,
            (h.ust ? 34 : 92) + Math.sin(s.t * 0.1) * 3,
            30,
            30,
            h.vur ? { beyaz: 1 } : undefined,
          );
        }
        if (s.ates && s.t - s.ates.t < 6) {
          const h = s.ates.h,
            x2 = h ? h.x - yol : W,
            y2 = s.ates.ust ? 50 : 107;
          c.strokeStyle = '#ffc22e';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(H.KX + 14, y - 18);
          c.lineTo(x2, y2);
          c.stroke();
        }
        if (o.mermi)
          for (let i = 0; i < 4; i++) {
            c.fillStyle = i < s.mermi ? '#ffc22e' : 'rgba(20,26,45,.35)';
            c.fillRect(12 + i * 15, 12, 10, 16);
          }
      }
      c.save();
      if (s && s.sersem) {
        c.translate(H.KX, y);
        c.rotate(-1.2);
        c.translate(-H.KX, -y);
      }
      PX.kahraman(c, sk.renk.k, H.KX, y + 1, 40, {
        yon: 1,
        adim: s && s.yerde && !s.sersem && (s.t >> 3) % 2,
        beyaz: s && s.sersem > 32,
      });
      c.restore();
    }
    let bir = 0;
    function basla() {
      if (dur) dur();
      ay = o.ayar();
      tuslar();
      s = H.kosu(ay, ++tohum);
      git.textContent = 'Baştan';
      soz.innerHTML = '';
      bir = 0;
      host.scrollIntoView({
        block: 'center',
        behavior: K.calm() ? 'auto' : 'smooth',
      }); /* sahne ve düğmeler aynı anda görünsün */
      dur = root.AppVis.loop(() => {
        bir += ay.hiz || 1;
        while (bir >= 1) {
          bir--;
          s.step();
        }
        for (const x of s.olay.splice(0))
          K.snd({ zipla: 'zipla', vurdu: 'para', carpti: 'vur', dustu: 'vur' }[x] || 'tik');
        if (s.bitti) {
          if (s.oldu) {
            hata++;
            const n = hata;
            dur();
            dur = null;
            ciz();
            git.textContent = 'Yeniden dene';
            soz.textContent = o.oldu(n);
            return false;
          }
          git.textContent = 'Bir daha';
          soz.innerHTML = o.bitti(s, ay, hata);
          hata = 0;
          dur = null;
          return false;
        }
      }, ciz);
    }
    git.onclick = basla;
    tuslar();
    const rs = () => {
      T.fit();
      ciz();
    };
    addEventListener('resize', rs);
    PX.hazir(ciz);
    ciz();
    const tus = e => {
      if (e.code === 'Space' && s && !s.bitti && e.target === document.body) {
        e.preventDefault();
        bas('zipla');
      }
    };
    addEventListener('keydown', tus);
    return {
      dur: () => {
        if (dur) dur();
        removeEventListener('resize', rs);
        removeEventListener('keydown', tus);
      },
      yenile: () => {
        if (dur) dur();
        dur = null;
        s = null;
        hata = 0;
        ay = o.ayar();
        tuslar();
        git.textContent = 'Başla';
        soz.innerHTML = o.giris;
        ciz();
      },
    };
  }
  const SAHNE = {
    kosu(host, ctx) {
      let mod = 'uc';
      const M = {
          uc: ['Üç iş birden', { nisan: 1, denge: 1, hedef: 1 }],
          nisan: ['Nişan almak yok', { denge: 1, hedef: 1 }],
          denge: ['Düşmek yok', { nisan: 1, hedef: 1 }],
          hedef: ['Düşman yok', { denge: 1 }],
        },
        son = {};
      let S;
      secenek(
        host,
        'Kural',
        Object.keys(M).map(k => [k, M[k][0]]),
        mod,
        k => {
          mod = k;
          S.yenile();
        },
      );
      const oyun = el(host, 'div'),
        tab = el(host, 'div');
      S = kosuSahnesi(oyun, ctx, {
        mermi: true,
        giris: "Engelden atla, yarasaları vur. Denge açıksa inerken Denge'ye bas.",
        ayar: () => Object.assign({ n: 14, ara: 230 }, M[mod][1]),
        tus: a => [
          ['zipla', 'Zıpla'],
          ...(a.denge ? [['denge', 'Denge']] : []),
          ...(a.hedef
            ? a.nisan
              ? [
                  ['ust', 'Üste ateş'],
                  ['alt', 'Alta ateş'],
                ]
              : [['ust', 'Ateş']]
            : []),
        ],
        bitti: (s, a) => {
          son[mod] = s;
          tab.innerHTML = `<table class="dtab"><thead><tr><th></th><th scope="col">Çarpma</th><th scope="col">Düşme</th><th scope="col">Kaçan yarasa</th></tr></thead><tbody>${Object.keys(
            M,
          )
            .filter(k => son[k])
            .map(
              k =>
                `<tr><th scope="row">${M[k][0]}</th><td>${son[k].carpma}</td><td>${M[k][1].denge ? son[k].dusme : '–'}</td><td>${M[k][1].hedef ? son[k].kacan + '/14' : '–'}</td></tr>`,
            )
            .join('')}</tbody></table>`;
          return Object.keys(son).length < 2
            ? 'Şimdi bir işi çıkar, aynı parkuru bir daha oyna.'
            : 'Hangisinde elin rahatladı ama oyun hâlâ ilgini çekti?';
        },
      });
      return S.dur;
    },
    yardim(host, ctx) {
      let hiz = 1,
        can = 'tek',
        S;
      secenek(
        host,
        'Oyun hızı',
        [
          ['1', 'Hız %100'],
          ['0.8', '%80'],
          ['0.6', '%60'],
        ],
        '1',
        k => {
          hiz = +k;
          S.yenile();
        },
      );
      secenek(
        host,
        'Can',
        [
          ['tek', 'Çarpınca biter'],
          ['son', 'Çarpınca devam'],
        ],
        'tek',
        k => {
          can = k;
          S.yenile();
        },
      );
      S = kosuSahnesi(el(host, 'div'), ctx, {
        giris: '12 dikenin üstünden atla.',
        ayar: () => ({ n: 12, ara: 132, hiz, tek: can === 'tek' }),
        tus: () => [['zipla', 'Zıpla']],
        oldu: n => (n < 3 ? n + '. denemede bitti.' : n + '. denemede bitti. Yukarıdan hızı düşürüp bir daha dene.'),
        bitti: (s, a, h) =>
          a.tek
            ? `Bitirdin, ${h + 1}. denemede. ${hiz < 1 ? 'Yavaşlattın ama her zıplayışı yine kendin yaptın.' : 'Yardım almadan geçtin. Sence herkes geçebilir mi?'}`
            : `Sona vardın, yolda ${s.carpma} kez çarptın. Bu haliyle oyunun ne kadarı kaldı?`,
      });
      return S.dur;
    },
    soygun(host, ctx) {
      const AD = { yok: 'Kural yok', sure: H.GECE + ' gece', odul: 'Hepsine ödül', masraf: 'Gece masrafı' },
        AC = {
          yok: 'İstediğin kadar gece var.',
          sure: 'Sadece ' + H.GECE + ' gecen var.',
          odul: 'Dört odayı da gezersen ' + H.ODUL + ' altın ek gelir.',
          masraf: 'Her gece ' + H.MASRAF + ' altına mal oluyor. ' + H.KASA + ' altınla başlıyorsun.',
        },
        oynanan = {};
      let kural = 'yok',
        s;
      secenek(
        host,
        'Kural',
        Object.keys(AD).map(k => [k, AD[k]]),
        kural,
        k => {
          kural = k;
          bas();
        },
      );
      const T = tuval(host),
        soz = el(host, 'p', 'dsoz'),
        pad = el(
          host,
          'div',
          'dpad',
          '<button type="button" data-k="gir"></button><button type="button" data-k="kac"></button>',
        ),
        yeni = el(host, 'button', 'btn', 'Bir daha'),
        tab = el(host, 'div');
      yeni.type = 'button';
      const [gir, kac] = pad.children,
        sk = K.skin(ctx.P());
      function ciz() {
        T.bas();
        const c = T.c;
        root.StageDraw.arka(c, W, BOY, 'magara', 160, 24);
        for (let i = 0; i < 4; i++) {
          const x = 48 + i * 77,
            gor = s.bitti || i < s.k;
          c.fillStyle = gor ? 'rgba(255,226,150,.30)' : 'rgba(15,20,38,.55)';
          c.fillRect(x, 84, 72, 76);
          if (!gor) root.StageDraw.coin(c, x + 36, 138, 1, sk);
          c.fillStyle = '#fff';
          c.font = '650 15px Rubik, sans-serif';
          c.textAlign = 'center';
          c.fillText(H.ODA[i][0] + ' altın', x + 36, 104);
          c.font = '550 13px Rubik, sans-serif';
          c.fillText('risk %' + Math.round(H.ODA[i][1] * 100), x + 36, 120);
        }
        PX.kahraman(c, sk.renk.k, s.k ? 64 + (s.k - 1) * 77 : 24, 161, 40, { yon: 1 });
        c.fillStyle = 'rgba(15,20,38,.7)';
        c.fillRect(0, 0, W, 34);
        c.fillStyle = '#fff';
        c.font = '650 16px Rubik, sans-serif';
        c.textAlign = 'left';
        c.fillText(`Kasa ${s.kasa}/${H.HEDEF}`, 12, 23);
        c.textAlign = 'center';
        c.fillText(`Çanta ${s.canta}`, 190, 23);
        c.textAlign = 'right';
        c.fillText(kural === 'sure' ? `${s.kalan} gece kaldı` : `${s.geceNo}. gece`, W - 12, 23);
      }
      function yaz(m) {
        if (m) soz.textContent = m;
        gir.disabled = s.bitti;
        kac.disabled = s.bitti || !s.k;
        gir.textContent = s.bitti ? 'Bitti' : `Gir, +${H.ODA[s.k][0]}`;
        kac.textContent = 'Kaç';
        yeni.hidden = !s.bitti;
        ciz();
      }
      function tablo() {
        const l = Object.keys(AD).filter(k => oynanan[k]);
        tab.innerHTML = `<table class="dtab"><thead><tr><th scope="col">Kural</th><th scope="col">Sen, gecede</th><th scope="col">Hep kazanmak isteyen</th><th scope="col">Başarısı</th></tr></thead><tbody>${l
          .map(k => {
            const r = hes(k);
            return `<tr><th scope="row">${AD[k]}</th><td>${vir(oynanan[k])} oda</td><td>${vir(r.oda)} oda</td><td>%${Math.round(r.sans * 100)}</td></tr>`;
          })
          .join(
            '',
          )}</tbody></table><p class="muted">"Hep kazanmak isteyen" eğlenceye bakmaz, her adımda kazanma ihtimalini en yükseğe çıkarır. 4000 oyunun ortalaması.</p>`;
      }
      const bel = {},
        hes = k => bel[k] || (bel[k] = H.kazanan(k));
      function bas() {
        s = H.soygun(kural);
        yaz(AC[kural] + ' Yakalanırsan o geceki çanta gider.');
      }
      pad.onclick = e => {
        const b = e.target.closest('button');
        if (!b || s.bitti) return;
        const c = s.canta,
          r = b.dataset.k === 'gir' ? s.gir(Math.random()) : s.kac();
        K.snd(r === 'yakalandi' ? 'vur' : r === 'aldi' ? 'para' : 'ok', 3);
        let m =
          r === 'yakalandi'
            ? `Yakalandın, çantadaki ${c} altın gitti.`
            : r === 'aldi'
              ? 'Devam mı, kaçış mı?'
              : r === 'hepsi'
                ? 'Bütün odaları gezdin ve çıktın.'
                : `${c} altınla kaçtın.`;
        if (s.bitti) {
          oynanan[kural] = s.toplamOda / s.odalar.length;
          m += s.kazandi
            ? ` Kasa doldu, ${s.odalar.length} gece sürdü.`
            : kural === 'sure'
              ? ' Geceler bitti, kasa dolmadı.'
              : ' Masrafa yetecek para kalmadı.';
          tablo();
        }
        yaz(m);
      };
      yeni.onclick = bas;
      const rs = () => {
        T.fit();
        ciz();
      };
      addEventListener('resize', rs);
      bas();
      PX.hazir(ciz);
      return () => removeEventListener('resize', rs);
    },
    harita(host) {
      const HR = H.HARITA,
        ek = new Set(),
        soz = el(host, 'p', 'dsoz', 'Kesik çizgilere dokunarak iki geçit aç.'),
        kut = el(host, 'div', 'dsahne'),
        calis = el(host, 'button', 'btn', '2000 oyuncu gezsin'),
        tab = el(host, 'div');
      calis.type = 'button';
      const yer = i => [45 + (i % HR.G) * 90, 40 + ((i / HR.G) | 0) * 90],
        sat = [];
      let enIyi = null;
      const ciz = () => {
        const ciz1 = (y, a) => {
          const [p, q] = y.split('-').map(Number),
            [x1, y1] = yer(p),
            [x2, y2] = yer(q);
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${a}/>`;
        };
        kut.innerHTML = `<svg viewBox="0 0 360 260" width="100%" role="group" aria-label="Harita">${HR.YOLLAR.map(y => ciz1(y, 'stroke="var(--kenar)" stroke-width="12"')).join('')}${ciz1(HR.kapiYol, 'stroke="#ef5b41" stroke-width="12"')}
        ${H.ADAY.map(y => {
          const on = ek.has(y);
          return `<g data-y="${y}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${y
            .split('-')
            .map(n => +n + 1)
            .join(
              ' ile ',
            )} arası geçit" style="cursor:pointer">${ciz1(y, on ? 'stroke="var(--acc)" stroke-width="14"' : 'stroke="var(--kenar)" stroke-width="5" stroke-dasharray="6 8"')}${ciz1(y, 'stroke="transparent" stroke-width="44"')}</g>`;
        }).join('')}
        ${Array.from({ length: 12 }, (_, i) => {
          const [x, y] = yer(i),
            oz = { [HR.giris]: 'Giriş', [HR.anahtar]: 'Anahtar', [HR.kapi]: 'Çıkış' }[i];
          return `<rect x="${x - 25}" y="${y - 23}" width="50" height="46" rx="10" fill="${oz ? 'var(--b-t)' : 'var(--yuz)'}" stroke="${oz ? 'var(--b-t)' : 'var(--kenar)'}" stroke-width="3" pointer-events="none"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${oz ? 12.5 : 15}" font-weight="650" fill="${oz ? '#fff' : 'var(--ink)'}" pointer-events="none">${oz || i + 1}</text>`;
        }).join('')}</svg>`;
      };
      const tabloYaz = () => {
        tab.innerHTML = `<table class="dtab"><thead><tr><th></th><th scope="col">Boşa yürüme</th><th scope="col">Gördüğü oda</th></tr></thead><tbody>${sat.map(([a, r]) => `<tr><th scope="row">${a}</th><td>${vir(r.bos)}</td><td>${vir(r.oda)}</td></tr>`).join('')}</tbody></table><p class="muted">Boşa yürüme: daha önce gördüğü odaya yeniden girmesi. Oyuncular haritayı bilmez, görmediği odayı seçer.</p>`;
      };
      const sec = y => {
        if (ek.has(y)) ek.delete(y);
        else if (ek.size < HR.EK) ek.add(y);
        else {
          soz.textContent = 'İki geçit hakkın var. Birini kapat, sonra yenisini aç.';
          return;
        }
        K.snd('tik');
        ciz();
        calis.disabled = ek.size < HR.EK;
        soz.textContent = ek.size < HR.EK ? HR.EK - ek.size + ' geçit daha açabilirsin.' : 'Hazır, oyuncuları yolla.';
      };
      kut.onclick = e => {
        const g = e.target.closest('[data-y]');
        if (g) sec(g.dataset.y);
      };
      kut.onkeydown = e => {
        const g = e.target.closest('[data-y]');
        if (g && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          const y = g.dataset.y;
          sec(y);
          kut.querySelector(`[data-y="${y}"]`).focus();
        }
      };
      calis.onclick = () => {
        if (!sat.length) {
          sat.push(['Eski harita', H.gezdir([])], ['Ok gösterince', H.okla([])]);
        }
        const r = H.gezdir([...ek]),
          eski = sat[0][1].bos;
        if (sat.length > 2) sat.pop();
        if (!enIyi || r.bos < enIyi.bos) enIyi = r;
        sat.push(['Senin haritan', r]);
        tabloYaz();
        K.snd(r.bos < eski ? 'ok' : 'no', 4);
        soz.textContent =
          r.bos > eski
            ? 'Daha da çok dolaştılar. Yeni geçit onları aynı yere geri getiriyor.'
            : r.bos < 6
              ? 'Çok iyi. Yine de oku izleyenden daha çok oda görüyorlar.'
              : `Azaldı ama daha iyisi var. En iyin ${vir(enIyi.bos)}. Oyuncular en çok hangi köşeden geri dönüyor?`;
      };
      calis.disabled = true;
      ciz();
      return () => {};
    },
    duello(host, ctx) {
      let tur = 'sabit',
        s,
        t = 0,
        sars = 0,
        vur = 0;
      const son = { sabit: [], rastgele: [] };
      secenek(
        host,
        'Düşman',
        [
          ['sabit', 'Hep aynı sıra'],
          ['rastgele', 'Her tur zar'],
        ],
        tur,
        k => {
          tur = k;
          bas();
        },
      );
      const can = el(host, 'div', 'dcan'),
        T = tuval(host),
        soz = el(host, 'p', 'dsoz'),
        pad = el(
          host,
          'div',
          'dpad',
          '<button type="button" data-k="vur">Vur, 6</button><button type="button" data-k="koru">Koru, 9</button><button type="button" data-k="topla">Topla, x3</button>',
        ),
        yeni = el(host, 'button', 'btn', 'Bir daha'),
        tab = el(host, 'div'),
        sk = K.skin(ctx.P());
      yeni.type = 'button';
      const ciz = () => {
        T.bas();
        const c = T.c;
        root.StageDraw.arka(c, W, BOY, 'gece', 160, 24);
        PX.kahraman(c, sk.renk.k, 90 + (vur > 0 ? vur * 2 : 0), 161, 56, { yon: 1, beyaz: sars > 6 });
        PX.ciz(
          c,
          'd',
          109,
          224 - (sars > 0 ? sars * 2 : 0),
          78 + Math.sin(t * 0.06),
          84,
          84,
          vur > 6 ? { beyaz: 1 } : undefined,
        );
        if (!s.bitti) {
          const [ad, h] = H.HAMLE[s.niyet],
            y = h ? `${ad}: ${h}` : ad;
          c.font = '650 16px Rubik, sans-serif';
          c.textAlign = 'center';
          const g = c.measureText(y).width + 24;
          c.fillStyle = h > 9 ? '#c2331f' : '#fff';
          c.fillRect(266 - g / 2, 38, g, 30);
          c.fillStyle = h > 9 ? '#fff' : '#2f354c';
          c.fillText(y, 266, 59);
        }
        if (s.guc) {
          c.fillStyle = '#ffc22e';
          c.font = '700 18px Rubik, sans-serif';
          c.textAlign = 'center';
          c.fillText('x3', 90, 94);
        }
      };
      const yaz = m => {
        if (m) soz.textContent = m;
        can.innerHTML = `<div>Sen ${s.can}<i><b style="width:${(s.can / H.DU.can) * 100}%"></b></i></div><div>Düşman ${s.dcan}<i><b style="width:${(s.dcan / H.DU.dcan) * 100}%"></b></i></div>`;
        for (const b of pad.children) b.disabled = s.bitti || (b.dataset.k === 'topla' && s.guc);
        yeni.hidden = !s.bitti;
      };
      let pl = null;
      const tablo = () => {
        pl = pl || { sabit: H.planci('sabit'), rastgele: H.planci('rastgele') };
        const sat = k => {
          const a = pl[k],
            n = a.length;
          return `<tr><th scope="row">${k === 'sabit' ? 'Hep aynı sıra' : 'Her tur zar'}</th><td>${son[k].length ? son[k].slice(-3).join(', ') : '–'}</td><td>${a[0] === a[n - 1] ? a[0] : a[0] + ' ile ' + a[n - 1] + ' arası'}</td><td>%${Math.round((a.filter(x => !x).length / n) * 100)}</td></tr>`;
        };
        tab.innerHTML = `<table class="dtab"><thead><tr><th></th><th scope="col">Sana kalan can</th><th scope="col">İyi planlayana kalan</th><th scope="col">Kaybı</th></tr></thead><tbody>${sat('sabit')}${sat('rastgele')}</tbody></table><p class="muted">İyi planlayan oyuncu 1000 kez dövüştü. İki düşmanın canı da hamleleri de aynı, sadece sırası farklı.</p>`;
      };
      function bas() {
        s = H.duello(tur, Math.random);
        yaz(
          tur === 'sabit'
            ? 'Sırası: hafif, ağır, bekle. Sonra baştan.'
            : 'Bu turu görüyorsun, sonrakini kimse bilmiyor.',
        );
      }
      pad.onclick = e => {
        const b = e.target.closest('button');
        if (!b || s.bitti || b.disabled) return;
        const r = s.oyna(b.dataset.k);
        if (r.v) vur = 10;
        if (r.a) sars = 10;
        K.snd(r.v ? 'ok' : r.a ? 'vur' : 'tik', 3);
        let m =
          (r.v ? `${r.v} vurdun. ` : b.dataset.k === 'topla' ? 'Sonraki vuruşun üç katı. ' : 'Korundun. ').trim() +
          (s.kazandi ? '' : r.a ? ' ' + `${r.a} hasar aldın.` : ' Hasar almadın.');
        if (s.bitti) {
          son[tur].push(s.can);
          m += s.kazandi ? ` Kazandın, ${s.can} canın kaldı.` : ' Kaybettin.';
          tablo();
        }
        yaz(m);
      };
      yeni.onclick = bas;
      const rs = () => T.fit();
      addEventListener('resize', rs);
      bas();
      const dur = root.AppVis.loop(() => {
        t++;
        if (sars > 0) sars--;
        if (vur > 0) vur--;
      }, ciz);
      return () => {
        dur();
        removeEventListener('resize', rs);
      };
    },
  };

  /* ---------- sayfalar ---------- */
  const satir = (P, d) => {
    const L = ders(d.ders);
    return acik(P, d)
      ? `<li><a href="#dosya-${d.id}"><span>${esc(d.ad)}</span><small>${esc(d.oyun)}${bitti(P, d) ? ' ✓' : ''}</small></a></li>`
      : `<li class="dkilit"><span>${esc(d.oyun)}</span><small>${esc(L.title)} dersinden sonra</small></li>`;
  };
  function liste(ctx) {
    stil();
    const P = ctx.P();
    ctx.updateTop();
    ctx.V.chrome('istatistik');
    ctx.main.innerHTML = `${root.YeniGorunum.ust('Oyun dosyaları', 'istatistik', { alt: 1 })}<section class="band"><h1 class="sr">Oyun dosyaları</h1><p>Gerçek oyunların yapımcıları bir yerde tıkandı. Önce sen karar ver, sonra onların ne yaptığına bak.</p><ul class="konular dlist">${D.map(d => satir(P, d)).join('')}</ul><p class="muted">Oyun adları sahiplerine aittir. Bu uygulamanın o oyunlarla ya da yapımcılarıyla bir bağı yoktur. Buradaki sahneler o oyunlardan alınmadı, bu uygulama için yapıldı.</p></section>`;
  }
  function ac(id, ctx) {
    const d = D.find(x => x.id === id);
    if (!d || !acik(ctx.P(), d)) return false;
    stil();
    ctx.updateTop();
    ctx.V.chrome(null);
    const P = ctx.P();
    P.dosya = P.dosya || {};
    const eski = P.dosya[id] || {};
    ctx.main.innerHTML = `${root.YeniGorunum.ust(esc(d.oyun) + ', ' + d.yil, 'dosyalar', { alt: 1 })}<header class="band"><h1>${esc(d.ad)}</h1><p>${esc(d.durum)}</p></header>
    <section class="band"><h2>Dene</h2><p>${esc(d.dene)}</p><div id="dsahne" class="dsahne"></div></section>
    <section class="band"><h2>Karar senin</h2><p>${esc(d.soru.s)}</p><div class="siklar metin" id="dkarar"></div><div id="dne" class="dsonuc" aria-live="polite"></div></section><section class="band" id="dolan" hidden></section>`;
    const $ = q => ctx.main.querySelector(q),
      kar = $('#dkarar'),
      kayit = o => {
        const q = ctx.P();
        q.dosya = q.dosya || {};
        q.dosya[id] = Object.assign({}, q.dosya[id], o, { z: Date.now() });
        ctx.save();
      };
    let secili = eski.s;
    const kararYaz = () => {
      kar.innerHTML = d.soru.o
        .map(
          ([o], i) =>
            `<button type="button" data-i="${i}" aria-pressed="${secili === i}" class="${secili === i ? 'dsecili' : ''}">${esc(o)}</button>`,
        )
        .join('');
      $('#dne').innerHTML =
        secili === undefined ? '' : `<div class="aciklama"><b>Bunun bedeli</b> ${esc(d.soru.o[secili][1])}</div>`;
    };
    /* şıkların yeri dosyaya göre değişir, doğru cevap hep başta durmasın */
    const T = d.tahmin,
      op = T.o.map((o, i) => [o, i]);
    for (let i = 0; i < d.id.length % 3; i++) op.push(op.shift());
    function olan(tamam) {
      const o = $('#dolan');
      o.hidden = false;
      o.innerHTML = `<h2>${esc(d.oyun)} ne yaptı?</h2><p>${esc(d.olan)}</p><h3>Tahmin et</h3><p>${esc(T.s)}</p><div class="siklar metin" id="dtah">${op.map(([x, i]) => `<button type="button" data-i="${i}" ${tamam ? 'disabled' : ''} class="${tamam && !i ? 'ok' : ''}">${esc(x)}</button>`).join('')}</div><div id="dson"></div>`;
      let yanlis = 0;
      const son = () => {
        $('#dson').innerHTML =
          `<div class="aciklama"><b>${tamam ? '' : yanlis ? 'Buldun.' : 'Doğru.'}</b> ${esc(T.a)}</div><h3>Aklında kalsın</h3><p>${esc(d.cep)}</p><h3>Kaynaklar</h3><ul class="kaynaklar">${d.kaynak.map(([a, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(a)}</a></li>`).join('')}</ul><div class="acts"><a class="btn big" href="#dosyalar">Dosyalara dön</a><a class="btn ghost" href="#ders-${d.ders}">${esc(ders(d.ders).title)} dersi</a></div>`;
      };
      if (tamam) return son();
      $('#dtah').onclick = e => {
        const b = e.target.closest('button');
        if (!b || b.disabled) return;
        if (+b.dataset.i) {
          yanlis++;
          b.className = 'no';
          b.disabled = true;
          K.snd('no');
          return;
        }
        b.className = 'ok';
        $('#dtah')
          .querySelectorAll('button')
          .forEach(x => {
            x.disabled = true;
          });
        root.Efekt.dogru(b, 0, $('#dolan'));
        kayit({ t: yanlis ? 0 : 1 });
        ctx.V.reward(() => K.addXp(ctx.P(), yanlis ? 10 : 15));
        son();
      };
    }
    kar.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const ilk = secili === undefined;
      secili = +b.dataset.i;
      kayit({ s: secili });
      K.snd('tik');
      kararYaz();
      if (ilk) olan(false);
    };
    kararYaz();
    if (secili !== undefined) olan(eski.t !== undefined);
    ctx.setStop(SAHNE[d.sahne]($('#dsahne'), ctx));
    return true;
  }
  const bolumHtml = (P, ch) => {
    const l = D.filter(d => ders(d.ders).ch === ch && acik(P, d));
    if (!l.length) return '';
    stil();
    return `<div class="yan"><h3>Oyun dosyaları</h3><ul class="konular dlist">${l.map(d => satir(P, d)).join('')}</ul></div>`;
  };
  const dersHtml = (P, id) => {
    const d = D.find(x => x.ders === id);
    return d && !bitti(P, d)
      ? `<h3>Yeni oyun dosyası: ${esc(d.oyun)}</h3><p>${esc(d.ad)} <a href="#dosya-${d.id}">Aç</a></p>`
      : '';
  };
  root.Dosyalar = { liste, ac, bolumHtml, dersHtml, biten: P => D.filter(d => bitti(P, d)).length };
})(window);
