/* install.js — yalnızca ayrı web sürümünde yüklenir: internetsiz çalışma, güncelleme ve ana ekrana ekleme */
(function (root) {
  'use strict';
  const T = root.T,
    ekranda = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  /* uygulamanın açıklaması da seçilen dilde olsun */
  if (root.DIL.kod === 'en') {
    const m = document.querySelector('link[rel=manifest]');
    if (m) m.href = 'manifest.en.webmanifest';
  }
  let istem = null,
    ciz = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    istem = e;
    if (ciz) ciz();
  });
  const HAFTA = 7 * 864e5,
    son = k => {
      try {
        return +localStorage.getItem(k) || 0;
      } catch (e) {
        return 0;
      }
    };
  root.Kurulum = {
    /* iPhone tarayıcısı uzun süre açılmayan sitenin kaydını silebilir. Üç dersten sonra, son yedek ya da "Sonra" bir haftadan eskiyse ana sayfada hatırlatılır */
    uyari(n) {
      if (ekranda || !ios || n < 3 || Date.now() - Math.max(son('gdkoc.yedek'), son('gdkoc.yedeksonra')) < HAFTA)
        return '';
      return `<section class="band ye-yedek"><h2>${T('İlerlemeni koru')}</h2><p>${T('Buraya 7 gün uğramazsan iPhone ilerlemeni silebilir. Yedeğini al, istersen uygulamayı ana ekranına ekle.')}</p><div class="acts"><a class="btn" href="#yedek">${T('Yedek al')}</a><button type="button" class="btn ghost" data-sonra>${T('Sonra')}</button></div></section>`;
    },
    uyariBagla(m) {
      const b = m.querySelector('[data-sonra]');
      if (b)
        b.onclick = () => {
          try {
            localStorage.setItem('gdkoc.yedeksonra', Date.now());
          } catch (e) {
            /* kayıt kapalı */
          }
          b.closest('section').remove();
        };
    },
    /* Ayarlar sayfasındaki bölüm */
    koy(h) {
      if (ekranda) {
        h.innerHTML = '';
        return;
      }
      const pc = !ios && matchMedia('(hover: hover) and (pointer: fine)').matches;
      h.innerHTML = `<h2>${pc ? T('Bilgisayarına ekle') : T('Telefonuna ekle')}</h2><p>${pc ? T('Eklersen kendi penceresinde açılır ve internetsiz de çalışır.') : T('Ana ekrana eklersen tam ekran açılır ve internetsiz de çalışır.')}</p>${ios ? `<ol><li>${T("Safari'de Paylaş düğmesine dokun.")}</li><li>${T('"Ana Ekrana Ekle"yi seç.')}</li></ol><p class="muted">${T("Ana ekrandaki uygulama ilerlemeni Safari'den ayrı tutar. Burada ders bitirdiysen önce yedeğini al, orada geri yükle.")}</p>` : '<button type="button" class="btn ghost" hidden></button>'}`;
      const b = h.querySelector('button');
      if (!b) return;
      ciz = () => {
        if (!istem || !b.isConnected) return;
        b.hidden = false;
        b.textContent = T('Ekle');
        b.onclick = () => {
          istem.prompt();
          istem = null;
          b.hidden = true;
        };
      };
      ciz();
    },
  };
  if (navigator.storage && navigator.storage.persist && ekranda) navigator.storage.persist().catch(() => {});
  if (!('serviceWorker' in navigator)) return;
  let yenile = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (yenile) location.reload();
  });
  /* Sayfa yenilendiyse eski sw.js zaten inmiş yeni sürümü vermiştir: o zaman şerit çıkmaz, yeni sw.js de sessizce geçer */
  const guncelMi = () =>
    new Promise(ok => {
      const k = new MessageChannel();
      k.port1.onmessage = e => ok(!!e.data);
      setTimeout(ok, 2000, false);
      navigator.serviceWorker.controller.postMessage('hangi', [k.port2]);
    });
  addEventListener('load', async () => {
    if (root.IlkPaket) await root.IlkPaket.inince();
    let r;
    try {
      r = await navigator.serviceWorker.register('sw.js');
    } catch (e) {
      return;
    }
    const haber = w => {
      if (document.getElementById('yenisurum')) return;
      const p = document.createElement('p');
      p.id = 'yenisurum';
      p.setAttribute('role', 'status');
      p.textContent = T('Yeni sürüm hazır.') + ' ';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn small';
      b.textContent = T('Yenile');
      b.onclick = () => {
        if (!r.waiting) return location.reload();
        /* öbür sekme yeni sürüme geçmiş */ yenile = true;
        r.waiting.postMessage('gec');
        /* eski sw.js yerini hemen bırakmazsa da yenilenen sayfa yeni sürümle açılır */
        setTimeout(() => location.reload(), 1500);
      };
      p.append(b);
      document.getElementById('top').after(p);
    };
    if (r.waiting) {
      if (navigator.serviceWorker.controller && (await guncelMi())) r.waiting && r.waiting.postMessage('gec');
      else haber(r.waiting);
    }
    r.addEventListener('updatefound', () => {
      const w = r.installing;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) haber(w);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) r.update().catch(() => {});
    });
  });
})(window);
