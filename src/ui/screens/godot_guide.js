/* godot_guide.js — bilgisayar projelerinin resimli rehberi: numaralı görüntüler, büyütme, "Takıldım" kutusu, paket indirme ve "Godot'da ilk 5 dakika" sayfası. İçerik src/projects/guides.js'te. */
(function (root) {
  'use strict';
  const T = root.T,
    R = root.REHBER || {},
    O = root.REHBERORTAK,
    F = root.GodotFiles;
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  /* seçili dilde görüntü yoksa Türkçesi gösterilir */
  const bul = ad => {
    const d = root.DIL.kod,
      H = root.GORSEL,
      k = H[d] && H[d][ad] ? d : 'tr';
    return H[k][ad] && [...H[k][ad], `src/projects/img/${k}/${ad}.webp`];
  };
  const md = s => root.DERSMD(s);
  const isaret = ls =>
    ls
      .map(
        (n, i) => `<span class="gno" style="left:${n[0]}%;top:max(14px,${n[1]}%)" aria-hidden="true">${i + 1}</span>`,
      )
      .join('');
  /* [ad, açıklama, [numaraların anlamı]] */
  function sekil([ad, yazi, nolar], ilk) {
    const g = bul(ad);
    if (!g) return '';
    return `<figure class="gor${g[0] < 600 ? ' dar' : ''}"><button type="button" class="gbuyut" data-gor="${ad}" aria-label="${esc(T('Görüntüyü büyüt') + ': ' + yazi)}"><img src="${g[3]}" width="${g[0]}" height="${g[1]}" alt="${esc(yazi)}" ${ilk ? '' : 'loading="lazy"'} decoding="async">${isaret(g[2])}</button>
    <figcaption>${esc(yazi)}${nolar.length ? `<ol>${nolar.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : ''}</figcaption></figure>`;
  }
  const sekiller = ls => (ls && ls.length ? `<div class="gorler">${ls.map(x => sekil(x)).join('')}</div>` : '');
  const dis = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;

  function kapak(p) {
    const r = R[p.id];
    return r && r.bas ? sekil([r.bas, T('Bitince böyle görünecek.'), []], true) : '';
  }
  function indirHtml(p) {
    const r = R[p.id];
    if (!r) return '';
    const gorsel = p.sahne && Object.keys(F.resimler(p)).length;
    return `<section class="band indir"><h2>${T('Dosyalar')}</h2>
    <p><a href="#godot">${T("Godot'u ilk kez açıyorsan önce şu 5 dakikalık sayfaya bak.")}</a></p>
    ${
      p.sahne
        ? `<div class="paketler">
      <button type="button" class="btn" data-paket="baslangic">${T('Başlangıç dosyası')}</button><p>${p.id === 'g-hata' ? T("Sahneler ve bozuk script'ler hazır, hataları sen bulacaksın.") : T("Sahneler ve görseller hazır, script'lerin içi boş. Kodu sen yazıyorsun.")}</p>
      <button type="button" class="btn ghost" data-paket="bitmis">${T('Bitmiş hali')}</button><p>${T('Takılınca açıp karşılaştırmak için.')}</p>
      ${gorsel ? `<button type="button" class="btn ghost" data-paket="gorsel">${Object.keys(F.sesler(p)).length ? T('Görseller ve sesler') : T('Sadece görseller')}</button><p>${T('Her şeyi sıfırdan kendin kuracaksan.')}</p>` : ''}</div>
      <p class="pson muted" role="status"></p>
      <p class="muted">${T("Zip'i bir klasöre ayıkla. Godot'nun proje listesinde İçe Aktar (Import) de, klasördeki project.godot dosyasını seç.")}</p><p class="muted">${T('Başlangıç dosyasıyla gidiyorsan sahne kurma adımları yapılmış gelir. Onları okuyup geçebilirsin.')}</p>
      <details class="sahne"><summary>${T('Klasörlerde ne var?')}</summary><dl class="klas">${F.klasorler(
        F.dosyalar(p, true),
      )
        .map(k => `<dt><code>${k}</code></dt><dd>${esc(T(F.KLASOR[k]))}</dd>`)
        .join('')}</dl></details>`
        : ''
    }
    ${
      r.varlik.length
        ? `<h3>${T('Görsel ve sesler nereden')}</h3><ul class="kaynaklar">${r.varlik
            .map(k => {
              const v = O.VARLIK[k];
              return `<li>${dis(v[2], v[0])}<span>${esc(v[1])}</span></li>`;
            })
            .join(
              '',
            )}</ul><p class="muted">${T("Hepsi Kenney'nin, lisansı CC0. Kendi oyununda da ücretsiz kullanabilirsin.")}</p>`
        : ''
    }
    ${r.belge.length ? `<h3>${T("Godot'nun kendi belgeleri")}</h3><ul class="kaynaklar">${r.belge.map(k => `<li>${dis(O.BELGE[k][1], O.BELGE[k][0])}</li>`).join('')}</ul><p class="muted">${T('Belgeler İngilizce.')}</p>` : ''}</section>`;
  }
  const adimHtml = (p, j) => sekiller(((R[p.id] || {}).adim || {})[j]);
  const takilHtml = p => {
    const t = (R[p.id] || {}).takil || [];
    return t.length
      ? `<section class="band takil"><h2>${T('Takıldım')}</h2>${t.map(x => `<details class="sahne"><summary>${esc(x[0])}</summary><p>${esc(x[1])}</p></details>`).join('')}</section>`
      : '';
  };

  async function kaydet(ad, veri) {
    const dl = root.claude && root.claude.use ? await root.claude.use('downloads') : null;
    if (dl) {
      await dl.save({ filename: ad, data: veri });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([veri], { type: 'application/zip' }));
    a.download = ad;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function buyut(ad, yazi) {
    const g = bul(ad),
      d = document.createElement('dialog');
    d.className = 'gbak';
    d.setAttribute('aria-label', yazi);
    d.innerHTML = `<div class="gkay" tabindex="0"><div class="gic" style="width:max(100%,${Math.round(g[0] / 1.6)}px)"><img src="${g[3]}" width="${g[0]}" height="${g[1]}" alt="${esc(yazi)}">${isaret(g[2])}</div></div><button type="button" class="btn">${T('Kapat')}</button>`;
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('.btn')) d.close();
    });
    d.addEventListener('close', () => d.remove());
    document.body.appendChild(d);
    d.showModal();
  }
  function bagla(el, p) {
    el.addEventListener('click', async e => {
      const g = e.target.closest('[data-gor]');
      if (g) return buyut(g.dataset.gor, g.querySelector('img').alt);
      const b = e.target.closest('[data-paket]');
      if (!b || !p) return;
      const so = el.querySelector('.pson'),
        tur = b.dataset.paket,
        ad = tur === 'gorsel' ? F.gorselAdi(p) : F.paketAdi(p, tur === 'bitmis');
      b.disabled = true;
      try {
        await kaydet(ad + '.zip', tur === 'gorsel' ? F.gorselPaketi(p) : F.paket(p, tur === 'bitmis'));
        so.textContent = T('Kaydettiysen hazırsın:') + ' ' + ad + '.zip';
      } catch (er) {
        so.textContent = T('Dosya kaydedilmedi. İstersen yeniden dene.');
      }
      b.disabled = false;
    });
  }
  function sayfa(x) {
    const { main, V } = x;
    x.updateTop();
    V.chrome(null, 'projeler');
    main.innerHTML = `<div class="lesson rehber" style="--cc:var(--c-t);--cb:var(--b-t)">${root.YeniGorunum.ust(T('Bilgisayarda'), root.PX.genis.matches ? 'projeler' : 'harita')}
    <header class="lh band"><h1>${T("Godot'da ilk 5 dakika")}</h1></header>
    <section class="band prose"><p>${T("Bütün Godot'yu öğrenmen gerekmiyor. Projelerimizi yapmak için bunlar yetiyor.")}</p><p class="muted">${T("Görüntüler Godot 4.7.2'nin Türkçe editöründen. Editör sende İngilizceyse parantez içindeki adlara bak.")}</p></section>
    ${O.ILK5.map((a, i) => `<section class="band adim"><h2><span>${i + 1}</span>${esc(a[0])}</h2><div class="prose">${md(a[1])}</div>${sekiller(a[2])}</section>`).join('')}
    <section class="band"><a class="btn big" href="#proje-g-ilk">${T('İlk projeye geç')}</a></section></div>`;
    bagla(main.firstElementChild);
  }
  const resim = p => {
    const r = R[p.id],
      g = r && r.bas && bul(r.bas);
    return g ? `<img src="${g[3]}" width="${g[0]}" height="${g[1]}" alt="" loading="lazy" decoding="async">` : '';
  };
  root.GodotRehber = { resim, kapak, indirHtml, adimHtml, takilHtml, bagla, sayfa };
})(window);
