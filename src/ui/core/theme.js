/* theme.js — açık/koyu seçimi. Cihaza aittir, ilerleme kaydına girmez. Boşsa cihazın ayarı geçerlidir.
   Yayınlanan sitede aynı seçimi sayfanın başındaki küçük betik de okur (tools/build_site.js), yoksa sayfa bir an yanlış renkte görünür. */
(function (root) {
  'use strict';
  const YER = 'gdkoc.tema',
    RENK = { light: '#ffffff', dark: '#1b2032' },
    gecerli = x => (x === 'light' || x === 'dark' ? x : '');
  let secili = '';
  try {
    secili = gecerli(localStorage.getItem(YER));
  } catch (e) {
    /* kayıt kapalı */
  }
  function uygula() {
    const h = document.documentElement;
    if (secili) h.dataset.theme = secili;
    else delete h.dataset.theme;
    /* tarayıcının üst çubuğu da aynı renkte olsun */
    document.querySelectorAll('meta[name=theme-color]').forEach(m => {
      m.content = RENK[secili || (/dark/.test(m.media) ? 'dark' : 'light')];
    });
  }
  root.Tema = {
    al: () => secili,
    sec(x) {
      secili = gecerli(x);
      try {
        if (secili) localStorage.setItem(YER, secili);
        else localStorage.removeItem(YER);
      } catch (e) {
        /* bu sekmede geçerli kalır */
      }
      uygula();
    },
  };
  uygula();
})(window);
