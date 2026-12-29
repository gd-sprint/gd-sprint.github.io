/* finish_view.js — "Tek cümlelik söz": kendi oyununun cümlesi ve fikirlerin listesi. "Takılan kare": dalga ve kare süresi çizgisi. */
(function (root) {
  'use strict';
  const S = root.SOZ,
    KR = root.KARE,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
    vir = x => String(Math.round(x * 10) / 10).replace('.', DIL.virgul);
  const CSS = `.scum{display:grid;gap:8px;margin:0 0 20px}.scum select,.scum textarea{width:100%;min-height:48px;padding:10px 12px;border:2px solid var(--kenar);border-radius:12px;background:var(--soft);color:var(--ink);font:550 17px/1.35 var(--el)}.scum textarea{min-height:76px;resize:vertical}.scum label{font:600 16px/1.3 var(--el)}
.sgun{display:flex;align-items:center;gap:12px;margin:0 0 10px;font:600 17px/1.3 var(--el)}.sgun input{flex:1;min-height:44px;accent-color:var(--cb)}.sgun output{min-width:5ch;text-align:right;font-variant-numeric:tabular-nums}.slis h3{margin:14px 0 4px}.slis ul{list-style:none;margin:0;padding:0}.slis li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:2px solid var(--line);font:600 16px/1.3 var(--el)}.slis li:first-child{border-top:0}.slis small{color:var(--muted);font-size:15px;font-weight:550;text-align:right}.slis .yok li{color:var(--muted)}
.soyunum{margin:0 0 16px;font:650 19px/1.35 var(--el)}`;
  function stil() {
    M.stil();
    if (document.getElementById('sozcss')) return;
    const e = document.createElement('style');
    e.id = 'sozcss';
    e.textContent = CSS;
    document.head.appendChild(e);
  }

  /* ================= SÖZ ================= */
  const PAR = [
    [
      'Nerede?',
      [
        'Çöken bir mağarada',
        'Dar bir arenada',
        'Kışa hazırlanan bir köyde',
        'Terk edilmiş bir uzay gemisinde',
        'Her gece değişen bir evde',
      ],
    ],
    [
      'Oyuncu ne yapıyor?',
      [
        'zıplayarak kaçıyorsun',
        'sürüyü peşine takıp vuruyorsun',
        'herkesi doyurmaya çalışıyorsun',
        'kimseye görünmeden geziyorsun',
        'eşyaları doğru yere koyuyorsun',
      ],
    ],
    [
      'Ama?',
      [
        'ama ışığın azalıyor',
        'ama her vuruş seni yavaşlatıyor',
        'ama yarın fırtına var',
        'ama sadece üç hamlen kaldı',
        'ama bir şey seni taklit ediyor',
      ],
    ],
  ];
  function visSoz(L, host, getSrc, kayit) {
    stil();
    const P = kayit.P;
    host.innerHTML = `<div class="scum">${PAR.map(([ad, l], i) => `<label for="sp${i}">${ad}</label><select id="sp${i}"><option value="">Seç</option>${l.map(x => `<option>${x}</option>`).join('')}</select>`).join('')}<label for="scumle">Oyununun sözü</label><textarea id="scumle" maxlength="140" rows="2" placeholder="Üç parçayı seç ya da kendin yaz"></textarea></div><h3>Mağara oyununun ilk sürümü</h3><div class="sgun"><label for="sgun">Takvim</label><input type="range" id="sgun" min="5" max="90" step="5" value="30"><output></output></div><p class="msoz" aria-live="polite"></p><div class="slis"></div>`;
    const q = s => host.querySelector(s),
      alan = q('#scumle'),
      gun = q('#sgun'),
      say = q('.msoz'),
      lis = q('.slis');
    alan.value = (P().soz || {}).s || '';
    const sakla = () => {
      P().soz = { s: alan.value.trim(), t: Date.now() };
      kayit.save();
    };
    host.querySelectorAll('select').forEach(x => {
      x.onchange = () => {
        const v = PAR.map((_, i) => q('#sp' + i).value)
          .filter(Boolean)
          .join(' ');
        if (v.length) {
          alan.value = v[0].toLocaleUpperCase('tr') + v.slice(1).replace(/ ama /, ', ama ') + '.';
          sakla();
          K.snd('tik');
        }
      };
    });
    alan.onchange = sakla;
    const goster = () => {
      const g = +gun.value;
      q('output').textContent = g + ' gün';
      try {
        const s = getSrc(),
          soz = S.sozVer(s),
          pl = S.planla(s, S.FIKIR, g),
          hz = S.hizmet(s, S.FIKIR),
          al = S.FIKIR.filter(f => pl.includes(f.name)),
          yok = S.FIKIR.filter(f => !al.includes(f)),
          top = al.reduce((t, f) => t + f.days, 0) * 1.5;
        const li = (f, n) => `<li><span>${f.name}</span><small>${n}</small></li>`,
          his = f => (f.must ? 'şart' : S.HIS[f.feel]),
          sebep = f =>
            f.must
              ? 'şarttı, unutuldu'
              : !hz[S.FIKIR.indexOf(f)]
                ? S.HIS[f.feel] + ', söze uymuyor'
                : 'yetişmiyor, ' + vir(f.days * 1.5) + ' gün';
        say.className = 'msoz' + (top > g ? ' no' : '');
        say.textContent =
          'Söz: ' +
          (soz.map(x => S.HIS[x] || x).join(', ') || 'yok') +
          '. Seçilenler gerçekte ' +
          vir(top) +
          ' gün sürer' +
          (top > g ? ', takvime sığmıyor.' : '.');
        lis.innerHTML = `<h3>İlk sürümde</h3><ul>${al.map(f => li(f, his(f) + ', ' + f.days + ' gün')).join('')}</ul>${yok.length ? `<h3>Olmayacaklar</h3><ul class="yok">${yok.map(f => li(f, sebep(f))).join('')}</ul>` : ''}`;
      } catch (e) {
        say.textContent = M.hata(e);
        say.className = 'msoz no';
        lis.innerHTML = '';
      }
    };
    gun.oninput = goster;
    goster();
    return {
      stop: () => {
        if (alan.value.trim() !== ((P().soz || {}).s || '')) sakla();
      },
      onRun: goster,
    };
  }
  /* kaydedilen cümle: Oyunum ve proje sayfasında */
  const sozHtml = P => {
    const s = (P.soz || {}).s;
    if (!s) return '';
    stil();
    return `<p class="soyunum"><small class="muted">Oyununun sözü</small><br>${esc(s)}</p>`;
  };

  /* ================= KARE ================= */
  function visKare(L, host, getSrc) {
    stil();
    const T = M.tuval(host, 250, 'Koşan karakter, gelen düşmanlar ve altta her karenin süresi'),
      say = document.createElement('p'),
      pad = document.createElement('div');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    pad.className = 'pad';
    pad.innerHTML = '<button type="button" class="btn">Dalgayı gönder</button>';
    host.append(say, pad);
    const N = 150,
      BAS = 45,
      b = pad.firstChild;
    let r = null,
      kare = 0,
      raf = 0,
      bekle = 0,
      once = 0,
      dogan = 0;
    const ILK = 'Dalgayı gönder ve koşan karaktere bak. Çubuklar her karenin süresi, çizgi 16,7 ms sınırı.';
    say.textContent = ILK;
    function ciz() {
      const c = T.c,
        W = T.W,
        ko = PX.koyu(),
        Y = 150;
      c.fillStyle = ko ? '#24304a' : '#bfe3f2';
      c.fillRect(0, 0, W, Y);
      c.fillStyle = ko ? '#3f6b52' : '#8ccf74';
      c.fillRect(0, Y - 26, W, 26);
      c.fillStyle = ko ? '#171a2b' : '#fffaf0';
      c.fillRect(0, Y, W, 100);
      const o = ko ? { carp: PX.KARO } : undefined;
      for (let i = 0; i < Math.min(dogan, 40); i++)
        PX.ciz(
          c,
          'd',
          108,
          W - 34 - (i % 10) * 20,
          16 + Math.floor(i / 10) * 24 + Math.sin(kare / 6 + i) * 2,
          26,
          26,
          o,
        );
      PX.ciz(c, 'd', 98, ((kare * 2.6) % (W + 30)) - 30, Y - 54 + Math.abs(Math.sin(kare / 4)) * -5, 32, 32, o);
      if (r) {
        const en = Math.max(...r.sure),
          ol = Math.min(3.4, 88 / en),
          g = W / N;
        for (let i = 0; i < Math.min(kare, N); i++) {
          const h = r.sure[i] * ol;
          c.fillStyle = r.sure[i] > KR.SINIR ? '#d6456b' : '#2f9e8f';
          c.fillRect(i * g, 250 - h, Math.max(1, g - 0.6), h);
        }
        c.strokeStyle = ko ? '#fff' : '#2b2118';
        c.lineWidth = 1.5;
        c.setLineDash([5, 4]);
        c.beginPath();
        c.moveTo(0, 250 - KR.SINIR * ol);
        c.lineTo(W, 250 - KR.SINIR * ol);
        c.stroke();
        c.setLineDash([]);
      }
    }
    T.ciz = ciz;
    const bitti = () => {
      b.disabled = false;
      let t = 'Ortalama ' + vir(r.sure.reduce((a, x) => a + x, 0) / N) + ' ms. ';
      try {
        const o = KR.olc(getSrc(), r.sure);
        t +=
          o.en === null || o.tak === null
            ? 'Güzel görünüyor, değil mi? En kötü kareyi henüz ölçmüyorsun.'
            : 'Senin ölçümün: en uzun kare ' + vir(o.en) + ' ms, geç kalan ' + o.tak + ' kare.';
      } catch (e) {
        t = M.hata(e);
      }
      say.textContent = t;
    };
    /* bir kare 16,7 ms'yi aştığında sahne gerçekten o kadar bekler */
    const ad = z => {
      if (!host.isConnected) return;
      const dt = Math.min(100, z - once);
      once = z;
      bekle -= dt;
      let ilerle = 0;
      while (bekle <= 0 && kare < N && ilerle < 6) {
        dogan += r.dogan[kare];
        bekle += Math.max(KR.SINIR, r.sure[kare]);
        kare++;
        ilerle++;
      }
      ciz();
      if (kare < N) raf = requestAnimationFrame(ad);
      else bitti();
    };
    const basla = () => {
      cancelAnimationFrame(raf);
      try {
        r = KR.oynat(getSrc(), { [BAS]: 40 }, N, L.vis.degisen ? i => (i >= 50 && i < 62 ? 13 : i % 7 ? 6 : 4) : null);
      } catch (e) {
        r = null;
        say.textContent = M.hata(e);
        say.className = 'msoz no';
        b.disabled = false;
        return;
      }
      say.className = 'msoz';
      kare = dogan = bekle = 0;
      b.disabled = true;
      once = performance.now();
      say.textContent = '40 düşman yolda.';
      raf = requestAnimationFrame(ad);
    };
    b.onclick = () => {
      K.unlockAudio && K.unlockAudio();
      K.snd('tik');
      basla();
    };
    ciz();
    return { stop: () => cancelAnimationFrame(raf), onRun: basla };
  }
  Object.assign(root, { visSoz, visKare, sozHtml });
})(window);
