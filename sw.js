/* sw.js — uygulamayı internetsiz açar. SURUM ve DOSYALAR'ı tools/build_site.js doldurur.
   Yeni sürüm arkada iner, sayfa yenilenince ya da uygulama kapanıp açılınca geçer. */
const SURUM = 'gdkoc-28b8703b1746',
  DOSYALAR = {"./":"a947ec0f7ece0bc3461f9e84de0d385543c11fda4d8e9551c5f6e1a97146d95d","app.js":"f3e9bd66e856976ff9c2f9e22c4271ba008cd8180e51e3910d715f9e34cd2592","english.js":"920faf591da7590aa22298c2f32c3a8397b819cc55da7f3bc436a8670035e21b","icons/icon-180.png":"cda0d589634281216546deaeb6e10f28fe6ee59cb1e98581069af49614217d79","icons/icon-192.png":"726ddb40c24204bc1b8e1435008ea44a4e0849bb81011d5f1f26ab052260d965","icons/icon-512.png":"37b4cbc7c6b144f3543e247fdce6295c8daf3573edd15b86e9f7ad5213831893","icons/icon-maskable-512.png":"28ca7ae7f06540e3056d13eec99c37b6bc2869bd060fa05920e72716d396153c","install.js":"4664a7792dec305be5d04a913e5abe4f211df64fb8226de15a8c56fab941b056","lessons.js":"d81974e6d7e0da82fd248b7fc74ad2fdcd5cb770293f92747ef2309e5dda572b","manifest.en.webmanifest":"c8db9944934e52137bdb73068ea491000b31c57699a8982b90c277a6ff85db22","manifest.webmanifest":"1244ec43c3d3bc4047707d719bfbe9dd050b13461ab95d14eeb824905228db41","src/fonts/recursive-latin-ext.woff2":"cd205d4117e741dffcdb3a00f276db1d65c6b4ad1b0b838c73bd2e0da26159f1","src/fonts/recursive-latin.woff2":"27e8037d3ed4da6f744c27c538edcd9b010c9b3845510e845852abfea88fe5b6","src/fonts/rubik-latin-ext.woff2":"09472f217ad1ebb61a7669cf532f9f2f80685e07652ee862fde9a79665aef479","src/fonts/rubik-latin.woff2":"691cd1d9b4c0cdf31a1dcf04259c86f92c85e69f6622abab7964d81e36890691","src/i18n/i18n.js":"795982893920a6ae65b75f1a5ba65116938936833e67d1c68d1b8966acf7d9e6","src/projects/img/en/arena-editor.webp":"f751d1b4b4ca614f44623d468f38bc2e39fbe516b7416fa0eca7969a0c7b3c3d","src/projects/img/en/arena-oyun.webp":"9636128058098248cb5db438de6808c148cd2d263b9180148981ea20e70e675e","src/projects/img/en/arena-pencere.webp":"ced46dbaecbb62a7773c624365b6d8f2c3bcc6293d1b08d2beb03e03a784154f","src/projects/img/en/arena-secim-oyun.webp":"72985a998765b44bc4546d57edb8b37393543cd841d42c04aca15e192241edf5","src/projects/img/en/arena-tur.webp":"7524bff687955df65b7220b47fa7ddc6b35fb828d738bdd9f3f6796dd80ca7fd","src/projects/img/en/arena-uretici.webp":"53c416eacdb205e13a7dff444f0671fd19b24d480aad7bd37064c21958d3dfe1","src/projects/img/en/bitir-agac.webp":"b53081e76d06b893201651f13ed4c3c34fe8f7706f0a276455c56954557e2610","src/projects/img/en/bitir-editor.webp":"6d16d8709629a47deefefb7e02d04fbd497d411ba639d2792de212cf97d4cef6","src/projects/img/en/bitir-oyun.webp":"3f97f1959cda8659ba40c502d350436e6bc607f5a4f4b702358074ac3845627d","src/projects/img/en/cikis-disa.webp":"09aeaccd14d258eeee44527dd5b007781bdcb12b5bf3187d4696a3f78c88e08c","src/projects/img/en/cikis-oyun.webp":"d6f0fe76195c760161c6aec3d65c112eecff0b37ccef51c66c5b1cf84f964a3d","src/projects/img/en/cikis-surum.webp":"6e058caacff78ac648ae83d5d20b3909422085aac0d2719e85d79903fa4475ca","src/projects/img/en/hata-editor.webp":"b512474cff2400dc4912a8d487e8e69b43ae51ba7eb93981c84f60db6dd65e2f","src/projects/img/en/hata-kesme.webp":"6ae81d1415ce37d7aa491e608d8e2c41c14a49dba2088f381d8fd6c9f8cd2a37","src/projects/img/en/hata-kirmizi.webp":"427bffd25877c84d57404145947a45bc6f9e4ef7f82687dc9bfa742aee1e9a21","src/projects/img/en/hata-oyun.webp":"4a503d96fbee96289dd9350c2b80d8e0cdf48276c10ccdab74390541876d0da8","src/projects/img/en/hata-uzak.webp":"aa1c36f675085da95052c0a6c21df453e4a059255e77ed64e302a3b2a129f424","src/projects/img/en/his-agac.webp":"8e33046e5e2c121e5c02a9e2255d8e9e064d044becc6fdb4c65a8fbdbb1d3e7c","src/projects/img/en/his-editor.webp":"57de981e963681194be6072392d6811c30e753c502120cacef4938db921e9807","src/projects/img/en/his-malzeme.webp":"5eeb3a423d98f2f132549cadbe51229f3ceeac32b523cdd85eb9d444bd9d3d23","src/projects/img/en/his-oyun.webp":"76b4451489a5be478335503f7b1af6c384d4b334f94fd06bdfee217ec94aa13c","src/projects/img/en/his-toz.webp":"8ba5066f5cdaca05a0bfeefcd74d576fefc1913b2a26596744d607928348b29e","src/projects/img/en/ilk-agac.webp":"b913eac7a6fcc4a146f239054ba91fbf45fc33c5001e577c3a875716dda58cc8","src/projects/img/en/ilk-bos.webp":"2c408d2bf84fb3fa8081f7547fc05d98ec804ed32588772330d0952ef9c63cea","src/projects/img/en/ilk-cerceve.webp":"c545c62374198d6f3508eecbadb6d5c2b07e059ce18c295b4cdda62b14e9c6c9","src/projects/img/en/ilk-dugum.webp":"81b9cb0b8ca0ee714ce3c53fd9a458bc966dc6756d035a4cc96a005eef878287","src/projects/img/en/ilk-editor.webp":"39c0261a454be2efec9ac12257d1a3f62f929ccc96d1231fd1e9948f888cce7e","src/projects/img/en/ilk-hiz.webp":"f7d4f2998b21ba075923be7843e436da2481c9f22ed7bbaee77b827d8395e9d9","src/projects/img/en/ilk-konum.webp":"134af0e11375b93890ad87b4f3f81396471f7efdff84e741da1520e5a96baeb0","src/projects/img/en/ilk-liste.webp":"781f97db301752cb9b9841707c3b6ed56eb483b8f12c88df9d4e58e666301862","src/projects/img/en/ilk-oyun.webp":"c974e8942496966f476ec2ace9b585f90d7f83fca1bc63629af3744d58ee62da","src/projects/img/en/ilk-resim.webp":"6f506bbc34ba79677b722c0907900764c04ed1fb1568bb961d2a247f905329b6","src/projects/img/en/ilk-script.webp":"eac25cf3872ee5d3a023cc747432d0bb8f159b191ac57b3840b4f62bc1c21161","src/projects/img/en/ilk-sekil.webp":"10c30bcb556c783b6da6e2695d862e2b9d130a8bb0ccb1116689525de5543782","src/projects/img/en/ilk-uyari.webp":"5b0a7cdf359f35504e54716e90366155cd59bf55e7179bbaaf2367724421eeef","src/projects/img/en/karakter-boya.webp":"a4742747db2d81cb4212438a3b0c00b44b5d962912c9ea415534a0e4c6275bac","src/projects/img/en/karakter-editor.webp":"056b10a7a565b6241d1f8aa4c7e46c805ee8dfa2bb22dbdd5aed8d0c260436c4","src/projects/img/en/karakter-girdi.webp":"86f566e112c0b3aeeb3504edcf15903c7d93099c163be3e7756a429b5fc85be3","src/projects/img/en/karakter-kamera.webp":"cc07b14ba0457cf82cb2988c200419274b72b32cf9ed77d6bb4bb4fef620c69b","src/projects/img/en/karakter-oyun.webp":"ec3903ecc10b36fcbdf145f530f91be8ca331b4870d0626168b0da70c40a3039","src/projects/img/en/karakter-tileset.webp":"6dcdf7b84239596c120c756aa15eeafd56f1334db9a44a2097a381beb0e68433","src/projects/img/en/platform-ana.webp":"72bae93941d07bfa2b8790ddd76f400bd6f079ccc56dfab44f9c6db212e9b51e","src/projects/img/en/platform-dusman.webp":"00baeeb93d489d436cb2654fd9ab65c6c6efdf7062d7828c2037d9e720d8d88d","src/projects/img/en/platform-editor.webp":"497720a682cb563785c49bdde2ff42ed938e10b84c2fbf66dfe21152357324f9","src/projects/img/en/platform-oyun.webp":"9d8fd1307a06a632217dcfa1ee25b5b5c8478576a6bc8d6dc57da4b595fa00be","src/projects/img/en/ses-editor.webp":"ce37788db869421a280e54c24249c019af542db6a1c6abadc1f4e8db91f045f0","src/projects/img/en/ses-kareler.webp":"a380ad104d9540e670197f73add54f942749bd7a006791b12cef526cfdbc60d4","src/projects/img/en/ses-oyun.webp":"1b234601c728fa36402fa03b4717c584f3a0526bb4a7be188060acbc1e2f8f82","src/projects/img/en/ses-zipla.webp":"eadf9d962a943f2688d761b7086d1645120e1ab37a1a14d22eb0803786219fb0","src/projects/img/en/zindan-editor.webp":"9014bf716b43aa2e5d9c70b2b244176677fdd72bd016d0310d8c74155ef28158","src/projects/img/en/zindan-oyun.webp":"2a051877ffb98e371a6b44ed67f657d7516f0cc47cbae54871057a8b2fe97f56","src/projects/img/en/zindan-tur.webp":"a27b406d586c7b0764f417fc0cdf5e1c64be20cd19ed1cec38a09833e2a32bc0","src/projects/img/tr/arena-editor.webp":"0dd5cafb45af16c5e84f60d07b4c282c6a1d5de7dd3d947a48ac81f3a02bb159","src/projects/img/tr/arena-oyun.webp":"f3be12c293bb02281d75c58eb6c1095c68fa34d76ce3c8083873ba1224dd8b67","src/projects/img/tr/arena-pencere.webp":"408435ffe94d808f316d829edce10897fb6aa6e2b8d8c3ea3d0349fcbdf51c0f","src/projects/img/tr/arena-secim-oyun.webp":"543f077e03bae112d2f1fc09c230a1ed72d07a41e006d83f25ab302e53da679d","src/projects/img/tr/arena-tur.webp":"bae0a2b181e67904343445a85698d838591512e1550d2758a4d06dfab7803847","src/projects/img/tr/arena-uretici.webp":"e036531b10b67c84bb4496dccd4697ce18c69e847c3096083ce11d42bc91689e","src/projects/img/tr/bitir-agac.webp":"cd56d608c1d79f9bd7ff79317afe890bcfa2930b1c15e9279954825bdadc5495","src/projects/img/tr/bitir-editor.webp":"76da3c6962491ba22e92377f17c0c67d1ab77aef9ccd912e4a27a7ced2851adc","src/projects/img/tr/bitir-oyun.webp":"0e72fb8de66adf5a797c4c5de48b77e86c6e3484d2a14b89a8277420d66d7400","src/projects/img/tr/cikis-disa.webp":"01a6226da46d9a86621d7c8d50eda9215b58729de406ac92ed8a499f4950d98a","src/projects/img/tr/cikis-oyun.webp":"d0d47e65b672e059e3cb0f962c60b7925348371e9d6829e8a1017716ca2fb028","src/projects/img/tr/cikis-surum.webp":"56ad5ac69cfc8fbc8cfae8f4c99b2d34c46ff3d2e973af895e3b38e01a138dab","src/projects/img/tr/hata-editor.webp":"58ec264eb010c7d76a47d655254dba896c236f2e7db53463ca5b4c5738ebf589","src/projects/img/tr/hata-kesme.webp":"313170b9fe423e2051fdcf735f1bb56b2325f10b85fb7d91016b8c846c0c2283","src/projects/img/tr/hata-kirmizi.webp":"d32c7373015ce3e832cb076e142157efc598c33d184444cfb5c8a714db286ae5","src/projects/img/tr/hata-oyun.webp":"1e1cafc4763b2efc32da1f25b8bed860f9a6fe8e14af866b7ba3128988af578b","src/projects/img/tr/hata-uzak.webp":"ba317ed926acf1190a2d9b9cbf9c43ea48e15984a3d4044fa6b971741ccf9789","src/projects/img/tr/his-agac.webp":"1f0aa29fc355db60c60cc4ba76600c44ce6b79c24fa263f63361658a3490b086","src/projects/img/tr/his-editor.webp":"d4ac3738aa67635e39f4e959c9541692e4b6a53c34f45973d6430f7b5a22487e","src/projects/img/tr/his-malzeme.webp":"cfe191e73269317b3fe69fce143394a4f1398d935a37bb65ad533f1e4ea46f69","src/projects/img/tr/his-oyun.webp":"f86933f4fe2a7c9478b39745909377861342097ab7d315d90ebce4b7d6cd41a5","src/projects/img/tr/his-toz.webp":"341340ffc9e8ee159244bd0f2b054f589aba7dd192f74ff182eaf9550c1fd97c","src/projects/img/tr/ilk-agac.webp":"aa3c45e9d7b5b978b446909b011c8d0371ab70e39604068441c6312c8c46997b","src/projects/img/tr/ilk-bos.webp":"aa1dc23bfd312db8cd5d6e054ac33e612222325e4138c38b6deb6588630d72f5","src/projects/img/tr/ilk-cerceve.webp":"c545c62374198d6f3508eecbadb6d5c2b07e059ce18c295b4cdda62b14e9c6c9","src/projects/img/tr/ilk-dugum.webp":"5641273df829eac0b72d5a959da6566ecb1dbe76f28d1249dd31840c0c654284","src/projects/img/tr/ilk-editor.webp":"87a39b0d1fa0339af06f5de5e6870574f1aa6b3f623ae70f5166f12ebe3b9ead","src/projects/img/tr/ilk-hiz.webp":"8737b445df703f7533f99400700f86afa0edb92038f11ab28d9d0300060ee89b","src/projects/img/tr/ilk-konum.webp":"39a96892f14239a7acc1514a15286fb8ed21eefd6b549d140aa10a4a6c355951","src/projects/img/tr/ilk-liste.webp":"2ca6c38b13a3163144feed7456bbc82c6886cc712ed84c194d9eb5adcff35f19","src/projects/img/tr/ilk-oyun.webp":"5bf31efe33812a1602f97f9844f43f56848305934d0226bdb71b06d30924d72f","src/projects/img/tr/ilk-resim.webp":"f69c7307d97b8df2fdafdf5dbeb1920859dea53b8380a7ab98d17e182de8fffb","src/projects/img/tr/ilk-script.webp":"ba4b6891dc47ac4ebe209f43f2bee0ee18ac65730e09356cb4f64bf8d768127a","src/projects/img/tr/ilk-sekil.webp":"134e6e6e25259bde2412cb973f067bd8e4c07ba7bf04d66601fee97684b499f1","src/projects/img/tr/ilk-uyari.webp":"68630e193c66955c8ebe34bb69373dcec158638e07eff9774220e0ff4ff291de","src/projects/img/tr/karakter-boya.webp":"f59686dedfe2b480c32d46354cbe99134d237681f5dd5afdd45d7cb92f878774","src/projects/img/tr/karakter-editor.webp":"5d65cc555b97665c6107477217582a6b85b2baa372599cb68f722e2f6486c57a","src/projects/img/tr/karakter-girdi.webp":"8d8f773a20b951840c3049799557063fefbb55b15d4e9e093ebc1d2806b381f1","src/projects/img/tr/karakter-kamera.webp":"b50740a733fe5b3ba555d4903401c16530c9a658a089dae30fba5e5941659a3e","src/projects/img/tr/karakter-oyun.webp":"c0ca74ea558592833d759870d76b65b4c3b0a93e5740a137b918691016c23e00","src/projects/img/tr/karakter-tileset.webp":"24b5e1fc902b1185aa08e889ca0189fd842ecde19fe9feb6e2268ba8115d4a40","src/projects/img/tr/platform-ana.webp":"c8bf73d4f4f82812ffccbf1796a2a4619b53805c6ddce7496a966e5fb0e19fe0","src/projects/img/tr/platform-dusman.webp":"295c707cceedcd89cb40aa1852496b531742c8388cda16488f100913b9ffd588","src/projects/img/tr/platform-editor.webp":"20c40f5cf668b421cc2aba43a7e64c1541b6e302565c7be1cbaac6dbc71a6893","src/projects/img/tr/platform-oyun.webp":"bc946bcd4931cfc3ecbc17bd778d67cd233a869c0d3a33415058b852bf958111","src/projects/img/tr/ses-editor.webp":"eecf8aa4b9c045a9262d2f7c55343823e87a051f3fef08760fdefa0d8a7e3c28","src/projects/img/tr/ses-kareler.webp":"54a9cf80b8e6a292c818db2ecb07fbd363987a09b1bbe95ef9ee304aa181eb55","src/projects/img/tr/ses-oyun.webp":"1b234601c728fa36402fa03b4717c584f3a0526bb4a7be188060acbc1e2f8f82","src/projects/img/tr/ses-zipla.webp":"25e25fe7bc82ad634845b7ccf7c7ab16143c942b3c31c70c06c3b6a014ba6d97","src/projects/img/tr/zindan-editor.webp":"2fefdf77782b9f763cbff530f30de6b4b1533d2785368ff6ecea7225f69da5f5","src/projects/img/tr/zindan-oyun.webp":"7e916df82a512435cf25efa0548c8c729e7b3754fcf8e7eea3dfba2b058be3ed","src/projects/img/tr/zindan-tur.webp":"53a60c375ebb04d9ceedb3e32be4722bcaef5a9d3570243717c9431d163a9429","src/ui/styles/fonts.css":"ecb834ca4f521fd80c107a5ab6f7de31499a3cf4e618df8d298cfd291060e08a","src/ui/styles/style.css":"7c60e838b0d2742a3f8c94920bcd8fd465c366c0a8e8e5bc1047e515a1a7d35a","src/ui/styles/wide.css":"3fa6bb7a05de4ea4230859a39c2e6b3dea37535df9aac0a220780e324272232e"};
let depo = null;
/* DOSYALAR: { yol: sha256 }. Değişmeyen dosya eski sürümün deposundan alınır, yalnızca değişen iner.
   İnen dosya imzasıyla karşılaştırılır: sunucu eski kopyayı verirse kurulum durur, sonraki açılışta yeniden denenir. */
const OZET = './_ozet';
async function kur() {
  const yeni = await caches.open(SURUM),
    eskiler = [];
  for (const k of await caches.keys())
    if (k.startsWith('gdkoc-') && k !== SURUM) {
      const c = await caches.open(k),
        o = await c.match(OZET);
      if (o) eskiler.push([c, await o.json()]);
    }
  const imza = async r =>
    [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))]
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  /* dörder dörder: hepsi birden inerse telefon o sırada takılıyor */
  const sira = Object.entries(DOSYALAR),
    al = async ([f, h]) => {
      for (const [c, o] of eskiler)
        if (o[f] === h) {
          const r = await c.match(f);
          if (r) return yeni.put(f, r);
        }
      const r = await fetch(new Request(f, { cache: 'no-cache' }));
      if (!r.ok || (await imza(r.clone())) !== h) throw new Error('Eski ya da eksik dosya: ' + f);
      return yeni.put(f, r);
    };
  await Promise.all(
    [1, 2, 3, 4].map(async () => {
      while (sira.length) await al(sira.shift());
    }),
  );
  await yeni.put(OZET, new Response(JSON.stringify(DOSYALAR)));
}
/* Yeni sürüm inmiş ama bu sw.js hâlâ görevdeyse dosyalar yeni sürümün deposundan verilir. Yalnızca sayfa açılırken bakılır, açık sayfanın dosyaları ortada değişmez. */
let guncel = false;
async function sec() {
  if (self.registration && self.registration.waiting)
    for (const k of (await caches.keys()).reverse())
      if (k.startsWith('gdkoc-') && k !== SURUM) {
        const c = await caches.open(k);
        if (await c.match(OZET)) {
          guncel = true;
          return c;
        }
      }
  guncel = false;
  return caches.open(SURUM);
}
self.addEventListener('install', e => e.waitUntil(kur()));
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('gdkoc-') && k !== SURUM).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('message', e => {
  if (e.data === 'gec') e.waitUntil(self.skipWaiting());
  if (e.data === 'hangi') e.ports[0].postMessage(guncel);
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) return;
  /* adres sorgusuz hâliyle aranır: ignoreSearch her dosyada bütün önbelleği taratıyor, açılış saniyeler sürüyordu */
  if (!depo || e.request.mode === 'navigate') depo = sec();
  e.respondWith(
    depo.then(
      async c => (await c.match(e.request.mode === 'navigate' ? './' : u.origin + u.pathname)) || fetch(e.request),
    ),
  );
});
