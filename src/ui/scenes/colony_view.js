/* colony_view.js — "Küçük koloni" sahnesi: evler, tarla ve orman. Oyuncu her gün çiftçi sayısını seçer, ev kurar, günü bitirir.
   Hesap colony.js'te, kurallar öğrencinin kodunda.   L.vis: { kind:'koloni', tablo:'on5'|'kitlik'|'iki'|'dort', ayar } */
(function (root) {
  'use strict';
  const KO = root.KOLONI,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    GD = root.GD,
    GUN = 30;
  const yz = x => '%' + Math.round(x * 100),
    kutu = (l, f, ad) =>
      `<div class="mdal" role="img" aria-label="${ad}">${l.map(x => `<i class="${f(x) ? 'al' : ''}">${Math.round(x)}</i>`).join('')}</div>`;
  M.TABLO.on5 = src => {
    const r = KO.on5(src),
      ad = ['Herkes tarlada', 'Yarı yarıya', 'Herkes ormanda'];
    return [
      '15 gün sonra',
      '<ul>' +
        r
          .map(
            (x, i) =>
              `<li>${ad[i]}<b>${x.dustu ? x.gun + '. gün dağıldı' : x.kisi + ' kişi'}</b><small style="grid-column:1/-1;color:var(--muted);font-size:15px">${Math.round(x.yemek)} yemek, ${Math.round(x.odun)} odun, ${x.ev} ev</small></li>`,
          )
          .join('') +
        '</ul>',
    ];
  };
  M.TABLO.kitlik = src => {
    const a = KO.kitlik(src, 'tarla'),
      b = KO.kitlik(src, 'az');
    return [
      'Kıtlıktan sonraki 10 gün',
      `<p>Köyde 6 kişi var, ambar boş, dün herkes aç yattı. Kutular o gün aç kalanların sayısı.</p><p style="color:var(--ink)">Herkes tarlaya giderse</p>${kutu(a.ac, x => x > 0, 'Herkes tarlada: her gün aç kalan')}<p style="color:var(--ink)">Sadece 2 kişi giderse</p>${kutu(b.ac, x => x > 0, 'İki kişi tarlada: her gün aç kalan')}`,
    ];
  };
  M.TABLO.iki = src => {
    const r = KO.iki(src),
      en = Math.max(1, r[0].kisi, r[1].kisi);
    return [
      'Aynı oynayan iki komşu',
      ['Arkadaki, 4 kişiyle başladı', 'Öndeki, 8 kişiyle başladı']
        .map((ad, i) => {
          const g = [0, 10, 20, 30].map(n => r[i].iz[Math.min(n, r[i].iz.length - 1)]);
          return (
            M.satirlar([[ad, r[i].kisi, r[i].kisi + ' kişi', i]], en) +
            `<p>Başta ${g[0]}, 10. gün ${g[1]}, 20. gün ${g[2]}, 30. gün ${g[3]}.</p>`
          );
        })
        .join('') + `<p>Öndeki köy arkadakinin ${M.vir(r[1].kisi / Math.max(1, r[0].kisi), 1)} katı.</p>`,
    ];
  };
  M.TABLO.dort = src => {
    const r = KO.dort(src),
      ad = { yari: 'Ezberci', atilgan: 'Günü kurtaran', tedbirli: 'Tedbirli', bakan: 'Havaya bakan' };
    return [
      'Her reisin 60 köyü',
      M.satirlar(
        Object.keys(ad).map(k => [ad[k], r[k].sag, yz(r[k].sag) + ' ayakta', k === 'bakan']),
        1,
      ) +
        '<p>30. güne çıkan köylerin ortalaması:</p><ul>' +
        Object.keys(ad)
          .map(k => `<li>${ad[k]}<b>${r[k].sag ? M.vir(r[k].kisi, 0) + ' kişi' : 'çıkan yok'}</b></li>`)
          .join('') +
        '</ul>',
    ];
  };
  const CSS = `.kcif{display:flex;align-items:center;gap:12px;margin:0 0 12px;font:600 17px/1.3 var(--el)}.kcif span{flex:1}.kcif output{min-width:2ch;text-align:center;font:700 22px var(--el);font-variant-numeric:tabular-nums}.kcif button{display:grid;place-items:center;width:52px;min-height:48px;padding:0 0 4px;font-size:24px}.khava{margin:0 0 10px;font:550 16px/1.4 var(--el)}.kdur{grid-template-columns:repeat(4,auto)}`;
  function visKoloni(L, host, getSrc) {
    M.stil();
    if (!document.getElementById('kolonicss')) {
      const e = document.createElement('style');
      e.id = 'kolonicss';
      e.textContent = CSS;
      document.head.appendChild(e);
    }
    const V = L.vis;
    host.innerHTML = '<dl class="mdurum kdur"></dl><p class="khava"></p>';
    const dl = host.firstChild,
      hv = host.children[1];
    const T = M.tuval(host, 270, 'Köy: evler, tarla ve orman'),
      say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const cif = document.createElement('div');
    cif.className = 'kcif';
    host.appendChild(cif);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let s = null,
      f = 2,
      en = 0,
      raf = 0,
      yag = 0;
    const al = k => KO.al(s, k);
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const guvenli = g => {
      try {
        g();
      } catch (e) {
        s = null;
        soz(M.hata(e), 1);
        dl.innerHTML = hv.textContent = cif.innerHTML = '';
        pad.innerHTML = '<button type="button" class="btn" data-k="yeni">Yeniden dene</button>';
        ciz();
      }
    };
    const KISI = [84, 85, 86, 87, 88, 98, 99, 100, 112];
    function ciz() {
      const c = T.c,
        W = T.W,
        ko = PX.koyu(),
        kar = s && s.firtina(s.no),
        carp = kar ? '#7f8bb8' : ko ? PX.KARO : '',
        o = carp ? { carp } : undefined,
        B = 90;
      const zem = ['#9ad17b', '#dcae6c', '#5fae72'],
        koyu = ['#3f6b52', '#77583c', '#2c5a4a'],
        firt = ['#6f9a83', '#8f7f77', '#4c7f6d'];
      for (let i = 0; i < 3; i++) {
        c.fillStyle = (ko ? koyu : kar ? firt : zem)[i];
        c.fillRect(0, i * B, W, B);
      }
      if (!s) return;
      const p = Math.round(al('people')),
        e = Math.round(al('homes')),
        F = Math.max(0, Math.min(p, f)),
        kisi = (n, y, bas) => {
          const m = Math.min(n, 40),
            ad = Math.min(30, (W - 40) / Math.max(1, m - 1));
          for (let i = 0; i < m; i++) PX.ciz(c, 'd', KISI[(i + bas) % 9], 6 + i * ad, y + (i % 2) * 5, 28, 28, o);
        };
      const g = Math.min(e, 30),
        ea = Math.min(44, (W - 44) / Math.max(1, g - 1));
      for (let i = 0; i < g; i++) {
        const y = 8 + (i % 2) * 12;
        PX.ciz(c, 't', 47, 6 + i * ea, y, 32, 32, o);
        PX.ciz(c, 't', 150, 6 + i * ea, y + 30, 32, 32, o);
      }
      for (let x = 0; x * 30 < W; x++) PX.ciz(c, 'f', x < F * 2 ? 58 : 106, x * 30, B + 8, 30, 30, o);
      for (let x = 0; x * 30 < W; x++) PX.ciz(c, 't', 126, x * 30, 2 * B + (x % 2) * 6, 32, 32, o);
      kisi(F, B + 48, 0);
      kisi(p - F, 2 * B + 48, F);
      c.fillStyle = ko || kar ? '#fff' : '#2b2118';
      c.font = '700 15px Rubik, sans-serif';
      c.textAlign = 'right';
      for (const [t, y] of [
        [e + ' ev', B - 8],
        [F + ' çiftçi', 2 * B - 6],
        [p - F + ' oduncu', 3 * B - 6],
      ]) {
        const w = c.measureText(t).width;
        c.save();
        c.fillStyle = ko || kar ? 'rgba(20,18,34,.7)' : 'rgba(255,250,238,.85)';
        c.fillRect(W - w - 16, y - 16, w + 12, 22);
        c.restore();
        c.fillText(t, W - 10, y);
      }
      if (kar) {
        c.strokeStyle = 'rgba(225,235,255,.55)';
        c.lineWidth = 2;
        c.beginPath();
        for (let i = 0; i < 46; i++) {
          const x = (i * 71 + yag * 2) % (W + 30),
            y = (i * 47 + yag * 9) % 270;
          c.moveTo(x, y);
          c.lineTo(x - 5, y + 13);
        }
        c.stroke();
      }
    }
    T.ciz = ciz;
    const yagmur = () => {
      cancelAnimationFrame(raf);
      if (!s || !s.firtina(s.no) || (K.calm && K.calm())) return;
      const ad = () => {
        if (!host.isConnected || !s || !s.firtina(s.no)) return;
        yag++;
        ciz();
        raf = requestAnimationFrame(ad);
      };
      raf = requestAnimationFrame(ad);
    };
    function goster() {
      const p = al('people'),
        son = s.bitti || s.no > GUN;
      f = Math.max(0, Math.min(p, f));
      const fy = Math.ceil(KO.fiyat(s)),
        ha = /STORM_CHANCE/.test(getSrc());
      dl.innerHTML = [
        ['Gün', Math.min(s.no, GUN)],
        ['Kişi', Math.round(p)],
        ['Yemek', Math.floor(al('food'))],
        ['Odun', Math.floor(al('wood'))],
      ]
        .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
        .join('');
      hv.textContent = !ha
        ? ''
        : son
          ? ''
          : 'Bugün ' +
            (s.firtina(s.no) ? 'fırtına' : 'güneşli') +
            ', yarın ' +
            (s.firtina(s.no + 1) ? 'FIRTINA' : 'güneşli') +
            '.';
      hv.hidden = !hv.textContent;
      cif.innerHTML = son
        ? ''
        : `<span>Tarlaya giden</span><button type="button" class="btn ghost" data-k="az" aria-label="Bir çiftçi azalt" ${f <= 0 ? 'disabled' : ''}>−</button><output>${Math.round(f)}</output><button type="button" class="btn ghost" data-k="cok" aria-label="Bir çiftçi artır" ${f >= p ? 'disabled' : ''}>+</button>`;
      pad.innerHTML = son
        ? '<button type="button" class="btn" data-k="yeni">Yeni köy</button>'
        : `<button type="button" class="btn" data-k="gun">Günü bitir</button><button type="button" class="btn ghost" data-k="ev">Ev kur, ${fy} odun</button>`;
      ciz();
      yagmur();
    }
    const ILK = 'Kim tarlaya gidecek, sen seç. Kalanlar odun keser.';
    const kur = () => {
      s = KO.yeni(getSrc(), 1 + Math.floor(Math.random() * 1e9));
      f = Math.min(al('people'), al('farmers'));
      KO.fiyat(s);
      soz(ILK);
      goster();
    };
    function gun() {
      const p = al('people'),
        y = al('food'),
        h = s.hasat(s.no);
      KO.gun(s, f, false);
      const p2 = al('people'),
        ac = al('hungry'),
        d = p2 - p,
        fy = Math.round(al('food') - y);
      let t =
        ac > 0
          ? Math.round(ac) + ' kişi aç yattı.'
          : !h
            ? 'Fırtına tarlayı dövdü, ambardan yediniz.'
            : 'Herkes doydu, ' +
              (fy > 0
                ? 'ambara ' + fy + ' yemek girdi.'
                : fy < 0
                  ? 'ambardan ' + -fy + ' yemek gitti.'
                  : 'ambar aynı kaldı.');
      if (d < 0) t += ' ' + Math.round(-d) + ' kişi köyü terk etti.';
      else if (d > 0) t += ' Köye ' + Math.round(d) + ' kişi geldi.';
      if (s.bitti) {
        t += ' Köyde ' + Math.round(p2) + ' kişi kaldı, köy ' + (s.no - 1) + '. günde dağıldı.';
        K.snd('vur');
      } else if (s.no > GUN) {
        const n = Math.round(p2);
        t =
          '30 gün doldu. Köyünde ' +
          n +
          ' kişi yaşıyor.' +
          (en ? (n > en ? ' En kalabalık köyün bu.' : ' En kalabalığı ' + en + ' kişiydi.') : '');
        en = Math.max(en, n);
        K.snd('win');
      } else K.snd(ac > 0 ? 'vur' : d > 0 ? 'para' : 'tik');
      soz(t, ac > 0 || s.bitti);
      goster();
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]');
      if (!b || !(pad.contains(b) || cif.contains(b))) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      guvenli(() => {
        if (k === 'yeni') kur();
        else if (k === 'gun') gun();
        else if (k === 'az' || k === 'cok') {
          f += k === 'az' ? -1 : 1;
          K.snd('tik');
          goster();
          const y = cif.querySelector(`[data-k="${k}"]`);
          if (y && !y.disabled) y.focus({ preventScroll: true });
        } else if (k === 'ev') {
          const ev = al('homes'),
            w = al('wood'),
            fy = KO.fiyat(s);
          s.G.cal(s.o, 'build_home');
          if (al('homes') > ev) {
            K.snd('ok', 3);
            soz('Yeni ev hazır. İki kişilik yer açıldı.');
          } else
            soz(
              w >= fy
                ? 'Odunun yetiyor ama build_home() fonksiyonun bir şey yapmıyor.'
                : 'Ambarda ' + Math.floor(w) + ' odun var, ' + Math.ceil(fy - w) + ' odun daha lazım.',
              1,
            );
          goster();
        }
      });
    });
    guvenli(kur);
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
        g.previousElementSibling.textContent = v === null ? 'kodunda yok' : String(v).replace('.', DIL.virgul);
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
        g.previousElementSibling.textContent = g.value.replace('.', DIL.virgul);
        clearTimeout(zt);
        zt = setTimeout(() => {
          if (!host.isConnected) return;
          V.yaz({ [AY[+g.dataset.i].ad]: +g.value });
          guvenli(() => {
            kur();
            soz('Sayı koduna yazıldı, köy yeniden kuruldu.');
          });
          olc();
        }, 180);
      };
    }
    const olc = M.tablo(host, V.tablo, getSrc);
    olc();
    PX.hazir(ciz);
    return {
      stop: () => {
        cancelAnimationFrame(raf);
        clearTimeout(zt);
        T.kapat();
      },
      onRun: () => {
        surgu();
        guvenli(kur);
        olc();
      },
    };
  }
  root.visKoloni = visKoloni;
})(window);
