/* about.js — uygulamanın kendisiyle ilgili sayfalar: gizlilik (#gizlilik), lisans (#lisans) ve hata bildirme (#bildir).
   Hata notu bu cihazda hazırlanır, kendiliğinden hiçbir yere gitmez. views.js'ten önce yüklenir. */
(function (root) {
  'use strict';
  /* Boş bırakılırsa not GitHub'da açılmaz, yalnızca kopyalanır. */
  const ADRES = 'https://github.com/gd-sprint/gd-sprint.github.io/issues/new';
  const T = root.T,
    hatalar = [];
  let sonDers = '';
  const kisa = (s, n) => String(s).replace(/\s+/g, ' ').slice(0, n);
  const ekle = (m, y) => {
    const s = kisa(m, 200) + (y ? ' (' + y + ')' : '');
    if (!hatalar.includes(s)) hatalar.push(s);
    if (hatalar.length > 5) hatalar.shift();
  };
  addEventListener('error', e => {
    if (e.message)
      ekle(
        e.message,
        kisa(e.filename || '', 200)
          .split('/')
          .pop() +
          ':' +
          (e.lineno || 0),
      );
  });
  addEventListener('unhandledrejection', e => ekle((e.reason && e.reason.message) || e.reason, ''));
  const bak = () => {
    const m = root.YOL.simdi().match(
      /^((?:ders|zor|ekstra|bonus|pratik|proje|dosya)-[\w-]+|oyunum|oda|serbest|gunluk|tekrar)$/,
    );
    if (m) sonDers = m[1];
  };
  addEventListener('hashchange', bak);
  bak();
  const nerede = () =>
    root.claude && root.claude.use
      ? 'Claude'
      : matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
        ? 'ana ekran'
        : 'tarayıcı';
  /* öğrencinin kodu ve ilerlemesi nota girmez */
  const not_ = ne =>
    [
      ne.trim(),
      '',
      '---',
      T('Son açık sayfa') + ': ' + (sonDers ? '#' + root.YOL.dis(sonDers) : T('yok')),
      T('Açıldığı yer') + ': ' + T(nerede()),
      T('Ekran') + ': ' + innerWidth + 'x' + innerHeight,
      T('Tarayıcı') + ': ' + navigator.userAgent,
      ...hatalar.map(h => T('Hata') + ': ' + h),
    ].join('\n');

  root.Hakkinda = o => {
    const sayfa = (ad, geri, html) => {
      o.updateTop();
      o.chrome('ayarlar');
      o.main.innerHTML =
        root.YeniGorunum.ust(ad, geri, { alt: 1 }) +
        `<section class="band yazi"><h1 class="sr">${ad}</h1>${html}</section>`;
    };
    const Y = {
      gizlilik() {
        const ic = !!(root.claude && root.claude.use);
        sayfa(
          T('Gizlilik'),
          'ayarlar',
          `<p>${T('Bu uygulamada reklam ve takip kodu yok. Senden ad ya da e-posta istemez.')}</p>
        <h2>${T('İlerlemen')}</h2><p>${ic ? T('Bitirdiğin dersler ve kodların bu cihazda ve kendi Claude hesabında durur.') : T('Bitirdiğin dersler ve kodların sadece bu tarayıcıda durur. Tarayıcının site verilerini silersen ilerlemen de silinir.')}</p>
        <h2>${T('Yapay zeka')}</h2><p>${ic ? T("Bir şey sorduğunda sorun, o dersin görevi ve yazdığın kod Claude'a gider.") : T('Bu uygulama hiçbir yapay zekaya bağlanmaz. "Soruyu kopyala"ya basarsan sorun, dersin görevi ve kodun panoya kopyalanır. Nereye yapıştıracağına sen karar verirsin.')}</p>
        ${ic ? '' : `<h2>${T('Siteyi açarken')}</h2><p>${T('Uygulamanın dosyaları tek bir sunucudan gelir. Sunucuyu işleten şirket, her sitede olduğu gibi IP adresini görebilir.')}</p>`}
        <h2>${T('Hata notu')}</h2><p>${T('Hata bildirirken hazırlanan notta şunlar olur: yazdıkların, son açtığın sayfa, uygulamayı nereden açtığın, ekran ölçün, tarayıcının adı ve sürümü, varsa son teknik hatalar.')}</p><p>${T('Kodun ve ilerlemen nota eklenmez, yalnızca teknik hata metninde kodundan bir ad geçebilir. Göndermeden önce "Notun tamamı"na basıp hepsini okuyabilirsin.')}</p>${ADRES ? `<p>${T('"GitHub\'da aç"a basınca not GitHub\'a gider. Orada yayınlarsan herkes görebilir.')}</p>` : ''}`,
        );
      },
      lisans() {
        const git = (u, ad) => `<a href="${u}" target="_blank" rel="noopener">${ad}</a>`;
        sayfa(
          T('Lisans'),
          'ayarlar',
          `<p>Copyright © 2026 Umut Yıldız</p><p>${T('GDSprint, ticari olmayan amaçlarla ücretsiz olarak kullanılabilir, değiştirilebilir ve dağıtılabilir.')}</p>
        <h2>${T('Geçerli lisanslar')}</h2><p>${T('Yazılım:')} ${git('https://polyformproject.org/licenses/noncommercial/1.0.0', 'PolyForm Noncommercial 1.0.0')}</p><p>${T('Eğitim içeriği:')} ${git('https://creativecommons.org/licenses/by-nc/4.0/', 'CC BY-NC 4.0')}</p><p>${T('Kenney varlıkları, yazı tipleri ve Godot Engine materyalleri kendi lisanslarına tabidir.')}</p>
        <h2>${T('Kullanıcı projeleri')}</h2><p>${T('Kullanıcıların yazdığı kodun tüm hakları kendilerine aittir. Derslerdeki kod örnekleri ve indirilen Godot proje dosyaları, ticari oyunlar dâhil olmak üzere kullanıcıların kendi oyunlarında kullanılabilir. Bu izin, derslerin ve projelerin eğitim materyali olarak satılmasını kapsamaz.')}</p><h2>${T('Atıf')}</h2><p>${T('Dağıtımlarda telif hakkı bildirimi korunmalı, bu siteye ve geçerli lisanslara bağlantı verilmeli, yapılan değişiklikler belirtilmelidir.')}</p><h2>${T('Ticari kullanım')}</h2><p>${T('Diğer tüm ticari kullanımlar, hak sahibinin önceden vereceği yazılı izne tabidir.')} ${T('İzin talepleri herkese açık olarak şu sayfadan iletilebilir:')} ${git('https://github.com/gd-sprint/gd-sprint.github.io/issues', 'GitHub Issues')}</p>
        <p>${git('https://github.com/gd-sprint/gd-sprint.github.io/blob/main/LICENSE.md', T('Lisans metninin tamamı'))}</p>`,
        );
      },
      bildir() {
        sayfa(
          T('Hata bildir'),
          sonDers || 'ayarlar',
          `<p>${T('Ne yaptın, ne oldu? Birkaç cümle yeter.')}</p><textarea id="bne" rows="4" maxlength="1500" aria-label="${T('Ne oldu?')}" placeholder="${T("Mesela: Zıplama dersinde Çalıştır'a bastım, ekran boş kaldı.")}"></textarea>
        <details><summary>${T('Notun tamamı')}</summary><pre id="bnot" class="hnot"></pre></details>
        <div class="acts"><button type="button" class="btn" id="bgit">${ADRES ? T("GitHub'da aç") : T('Notu kopyala')}</button></div><p id="bson" role="status"></p>${ADRES ? `<p class="muted">${T('GitHub hesabı gerekir. Yazdıkların orada herkese görünür.')}</p>` : `<p class="muted">${T('Kopyaladığın notu, uygulamayı sana veren kişiye gönder.')}</p>`}`,
        );
        const $ = s => o.main.querySelector(s),
          ne = $('#bne'),
          yaz = () => {
            $('#bson').textContent = '';
            $('#bnot').textContent = not_(ne.value);
          };
        ne.oninput = yaz;
        yaz();
        $('#bgit').onclick = async () => {
          if (!ne.value.trim()) {
            $('#bson').textContent = T('Önce ne olduğunu yaz.');
            ne.focus();
            return;
          }
          const m = not_(ne.value);
          if (ADRES) {
            const a = document.createElement('a');
            a.href = ADRES + '?title=' + encodeURIComponent(kisa(ne.value, 70)) + '&body=' + encodeURIComponent(m);
            a.target = '_blank';
            a.rel = 'noopener';
            a.click();
            return;
          }
          try {
            await navigator.clipboard.writeText(m);
            $('#bson').textContent = T('Not kopyalandı.');
          } catch (e) {
            const d = $('details');
            d.open = true;
            getSelection().selectAllChildren($('#bnot'));
            $('#bson').textContent = T('Buradan kopyalayamadım. Seçili metni kendin kopyala.');
          }
        };
      },
    };
    return Y;
  };
})(window);
