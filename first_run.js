/* first_run.js — yalnızca ilk açılış paketiyle (tools/first_pack.js) açılınca yüklenir. İlk dersler hemen açılır, kalan dosyalar arkadan iner.
   Pakette olmayan bir sayfa istenince inmenin bitmesi beklenir, sonra sayfa yenilenip uygulamanın tamamı açılır. Kayıt cihazda durduğu için bir şey kaybolmaz. */
(function (root) {
  'use strict';
  const T = root.T,
    H = (root.IlkPaket = {});
  let bitti = false,
    bekleyen = false,
    koptu = false,
    son = null;
  /* internetsiz kullanım daha hazır değilken bağlantı koptuysa yenilemek tarayıcının hata sayfasını açar: önce sayfaya ulaşılıyor mu diye bakılır */
  const yenile = () => {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) return location.reload();
    fetch(location.pathname, { cache: 'no-store' })
      .then(r => {
        if (!r.ok) throw 0;
        if (bekleyen) location.reload();
      })
      .catch(() => {
        if (bekleyen) goster(true);
      });
  };
  const indir = () => {
    koptu = false;
    const sira = root.IlkKalan.slice(),
      ic = async () => {
        while (sira.length) {
          const f = sira.shift(),
            r = await fetch(f);
          if (!r.ok) throw new Error(f);
          await r.arrayBuffer();
        }
      };
    son = Promise.all([ic(), ic(), ic(), ic(), ic(), ic()]).then(
      () => {
        bitti = true;
        if (bekleyen) yenile();
      },
      () => {
        koptu = true;
        if (bekleyen) goster(true);
        throw new Error('inmedi');
      },
    );
    son.catch(() => {});
    return son;
  };
  /* install.js internetsiz kullanım için her şeyi indirmeye bundan sonra başlar */
  H.inince = () => son.catch(() => {});
  const goster = hata => {
    const m = document.getElementById('main');
    document.body.className = '';
    m.innerHTML = '<section class="band" role="status"><p></p></section>';
    m.querySelector('p').textContent = hata
      ? T('Kalan dersler inemedi. Bağlantını kontrol et.')
      : T('Kalan dersler iniyor, birkaç saniye sürebilir…');
    if (hata) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.textContent = T('Yeniden dene');
      b.onclick = () => {
        goster();
        indir().catch(() => {});
      };
      m.querySelector('section').append(b);
    }
  };
  /* true dönerse uygulama bu sayfayı çizmez */
  H.gec = (h, P) => {
    /* ayarlar ve yanındaki sayfalar ders istemez */
    if (/^(ayarlar|yedek|gizlilik|lisans|bildir)$/.test(h)) {
      bekleyen = false;
      return false;
    }
    if (h === '' ? !Object.keys(P.done).length : root.IlkDersler.some(id => h === 'ders-' + id)) {
      bekleyen = false;
      return false;
    }
    bekleyen = true;
    if (bitti) yenile();
    else goster(koptu);
    return true;
  };
  if (document.readyState === 'complete') indir();
  else {
    son = new Promise(r => addEventListener('load', () => r(indir())));
    son.catch(() => {});
  }
})(window);
