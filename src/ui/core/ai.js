/* ai.js — yapay zekaya soru. Uygulama Claude içinde açıldıysa oradaki Claude cevaplar.
   Kendi sitesinde bağlantı yoktur: soru ders bilgisiyle birlikte kopyalanır, kullanıcı istediği yere yapıştırır. */
(function (root) {
  'use strict';
  const T = root.T;
  let ic = null;
  const AI = {};
  const hata = code => Object.assign(new Error(code), { code });
  try {
    localStorage.removeItem('gdkoc.ai');
  } catch (e) {
    /* kayıt kapalı */
  } /* eski sürümde bağlanmış anahtar cihazda kalmasın */
  AI.bagli = () => (ic ? 'Claude' : '');
  AI.basla = async () => {
    try {
      ic = await root.claude.use('sample');
    } catch (e) {
      ic = null;
    }
    document.body.classList.toggle('noai', !ic);
  };
  AI.mesaj = e => {
    const c = e && e.code;
    return c === 'rate_limited'
      ? T('Çok sık sordun ya da kotan doldu. Biraz sonra yine dene.')
      : c === 'not_granted'
        ? T("Claude'u kullanmak için izin vermedin.")
        : T('Cevap gelmedi, bir daha dene.');
  };
  /* girdi: metin ya da [{role, content}]. Söz { text } döndürür, hata olursa code taşır. */
  AI.sor = async (girdi, o) => {
    if (!ic) throw hata('yok');
    return ic(girdi, { onText: (o || {}).onText, modelTier: (o || {}).hizli ? 'quick' : 'default', cache: false });
  };
  AI.json = async p => {
    if (!ic) throw hata('yok');
    return ic.json(p, { modelTier: 'default', cache: false });
  };

  /* Metni panoya koyar. Olmazsa seçilebilsin diye gösterir. */
  AI.kopyala = async (metin, el) => {
    el.hidden = false;
    el.textContent = '';
    try {
      await navigator.clipboard.writeText(metin);
      el.textContent = T('Kopyalandı. ChatGPT, Gemini, Claude ya da başka birine yapıştır.');
    } catch (e) {
      el.textContent = T('Buradan kopyalayamadım. Aşağıdaki metnin hepsini seçip kopyala.');
      const t = document.createElement('textarea');
      t.className = 'ymet';
      t.readOnly = true;
      t.rows = 4;
      t.value = metin;
      el.append(t);
      t.focus();
      t.select();
    }
  };
  root.AI = AI;
})(window);
