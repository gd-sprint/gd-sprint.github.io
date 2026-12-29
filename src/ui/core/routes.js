/* routes.js — adres çubuğunda görünen adlar. Uygulama içeride kendi kimliklerini kullanır (#ders-zipla), adreste İngilizcesi durur (#lesson-jumping).
   Kimlikler kayıtta da geçtiği için değişmez. Eski Türkçe adresler de açılır, açılınca İngilizcesine döner. İki dilde de adres aynıdır. */
(function (root) {
  'use strict';
  const oku = s =>
    Object.fromEntries(
      s
        .trim()
        .split(/\s+/)
        .map(x => x.split('=')),
    );
  const SAYFA = oku(
    'harita=map oyunum=my-game koleksiyon=collection istatistik=progress ayarlar=settings yedek=backup kavramlar=concepts dosyalar=game-files gunluk=daily tekrar=review serbest=sandbox oda=room-builder projeler=projects godot=godot-basics gizlilik=privacy lisans=license bildir=report',
  );
  const TUR = oku('ders=lesson zor=hard ekstra=extra bonus=bonus pratik=practice proje=project dosya=game-file');
  const DERS = oku(`
  kare=one-frame girdi=reading-keys animasyon=animations govde=which-node katman=collision-layers akis=game-flow halka=your-loop herkes=play-for-everyone
  uyandir=wake-up paralar=coins yerde=grounded firlat=launch oda-kapi=room-rusty-robot oda-vida=room-screws merhaba=first-script oda-ters=bug-wrong-turn kutu=variables oda-sifre=room-keep-in-mind
  ziplasec=jump-height degisken=functions oda-merdiven=room-stairs ara-satir=missing-lines ara-ay=moonwalk bos-t=first-character kosul=conditions oda-catal=room-fork dongu=for-loop oda-koridor=room-corners
  while=while-loop oda-karanlik=room-dark-corridor oda-sayim=room-stocktaking intfloat=int-and-float metin=strings oda-atla=bug-count-is-off match=match oda-oklar=room-arrows oda-labirent=room-maze bos-u=night-tower
  ara-duvar=slippery-wall boss-t=boss-giant-slime yuru=walking zipla=jumping vektor=vector2 oda-ev=room-way-back dash=dash duvar=wall-jump sinyal=signals oda-adres=room-address toplama=pickups hasar=damage bos-m=jetpack
  sampiyon=one-line-champion kararkur=build-a-decision sandikbedel=price-of-a-chest beklenen=risky-chest birdalis=one-more-dive sikiciarena=boring-arena boss-n=boss-one-button-giant
  olcu=measurements yazisiz=teach-without-text kestirme=risky-shortcut nefes=breathing-room izle=watch-players egri=ordering-rooms boss-l=boss-level-keeper
  dizi=arrays oda-iz=room-breadcrumbs oda-ortalama=room-average sozluk=dictionaries oda-fiyat=room-price-list filtre=filtering sayma=counting ates=bullets oda-bozukkutu=bug-bad-box sinif=classes bos-k=rewind-time
  ara-podyum=high-scores boss-k=boss-mimic durum=state-machine oda-emir=room-last-order dusman=enemy-ai uyari=enemy-warning aynidusman=same-enemy oda-devriye=room-past-the-guard yumusat=smoothing kamera=camera
  tekrar=try-again oda-gece=room-night-shift bos-d=your-own-guard boss-m=boss-steel-guard ziphis=jump-feel esneme=squash-and-stretch vurus=hit-weight travma=screen-shake butce=effect-budget okunur=where-is-the-slime
  sesler=everyone-at-once agirlik=three-weights ara-asili=stop-in-midair bos-h=ground-slam soz=one-sentence-promise erken=early-return oda-supurge=room-sweeping tipler=static-types referans=references oda-bant=room-conveyor
  ozellik=setters-getters kalitim=inheritance bilesen=components oda-ikirobot=room-two-robots kaynak=resources ara-harita=walk-on-the-map bos-s=text-dungeon boss-s=boss-spaghetti-hydra
  agac=scene-tree yasam=lifecycle grup=groups bekle=await-and-tweens sahneuret=instantiate otoyol=autoload arayuz=ui-and-pausing bos-g=gem-rain ara-kilitoda=locked-room boss-g=boss-tree-keeper
  kolonidoy=feed-the-colony kolonidongu=vicious-circle kolonikartopu=snowball koloniotuz=thirty-days oda-enagir=room-largest-number kabarcik=bubble-sort oda-raf=room-messy-bag ikili=binary-search oda-kat=room-which-level
  ozyineleme=recursion komsu=grids oda-magara=room-branching-cave flood=flood-fill bfs=shortest-path oda-kestirme=room-shortcut astar=cheapest-path zindan=procedural-dungeon oda-toplayici=room-collector bos-a=escape-the-fire
  boss-a=boss-maze-golem koni=vision-cone ganimet=fair-randomness komut=command-pattern oda-gerial=room-undo kayit=saving canta=bag-promise cantaistek=one-more-request oda-telgraf=room-telegraph ara-uretici=slime-nest
  dalga=wave-manager oda-kurye=room-courier teshis=why-is-it-boring bos-b=secret-move ara-zehir=poison-swamp boss-b=boss-clock-tower stil=reading-a-file oda-rekor=bug-lost-record envanter=stacking-inventory fsm=state-pattern
  ayikla=debugging devral=seems-to-work oda-uzunsalon=bug-only-on-this-map duzenle=refactoring sessizhata=silent-bug oda-kayitnoktasi=bug-coin-stays boss-r=boss-code-reviewer buyuko=big-o bellek=dynamic-programming
  oncelik=priority-queue izgara=spatial-grid final=cave-escape bitir=stuttering-frame`);
  const PROJE = oku(
    'platform=platformer arena=arena-shooter zindan=dungeon bitir=finish-it kendi=your-own-game g-ilk=first-project g-karakter=move-your-character g-ses=animation-and-sound g-his=hits-and-dust g-hata=catch-the-bug g-cikis=export-your-game',
  );
  const DOSYA = oku(
    'celeste=celeste rollerdrome=rollerdrome swindle=the-swindle hollow=hollow-knight spire=slay-the-spire',
  );
  const ters = o => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
  const LISTE = { ders: DERS, zor: DERS, bonus: DERS, pratik: DERS, proje: PROJE, dosya: DOSYA, ekstra: {} };
  const TL = new Map(Object.values(LISTE).map(o => [o, ters(o)])),
    TS = ters(SAYFA),
    TT = ters(TUR);
  const al = (o, k) => (Object.hasOwn(o, k) ? o[k] : null);
  /* pratik adresinin sonunda alıştırmanın sırası durur: pratik-zipla-2 */
  const cevir = (o, id, tur) => {
    const m = tur === 'pratik' && /^(.+)(-\d+|-break|-fix)$/.exec(id);
    return m ? (al(o, m[1]) || m[1]) + m[2] : al(o, id) || id;
  };
  const bol = (h, turler) => {
    const t = Object.keys(turler).find(t => h.startsWith(t + '-'));
    return t && [t, h.slice(t.length + 1)];
  };
  const Y = (root.YOL = {
    SAYFA,
    DERS,
    PROJE,
    DOSYA,
    /* uygulamanın adı → adreste görünen. Tanımadığını olduğu gibi bırakır. */
    dis(h) {
      const s = al(SAYFA, h);
      if (s) return s;
      const b = bol(h, TUR);
      return b ? TUR[b[0]] + '-' + cevir(LISTE[b[0]], b[1], b[0]) : h;
    },
    /* adreste görünen (ya da eski Türkçe adres) → uygulamanın adı */
    ic(h) {
      const s = al(TS, h);
      if (s) return s;
      const b = bol(h, TT);
      if (!b || Object.hasOwn(SAYFA, h)) return h;
      const t = TT[b[0]];
      return t + '-' + cevir(TL.get(LISTE[t]), b[1], t);
    },
    simdi: () => Y.ic(root.location.hash.slice(1)),
    /* adres çubuğunu İngilizceye çevirir, geçmişe yeni sayfa eklemez */
    duzelt() {
      const h = root.location.hash.slice(1),
        d = Y.dis(Y.ic(h));
      if (d !== h)
        try {
          root.history.replaceState(root.history.state, '', '#' + d);
        } catch (e) {
          /* gömülü sayfada adres değiştirilemeyebilir */
        }
    },
  });
  /* Bağlantının üstüne gelince ya da basınca adresi çevrilir, tarayıcının altta gösterdiği ve kopyaladığı da İngilizce olur. */
  if (root.document && root.document.addEventListener)
    for (const o of ['pointerover', 'pointerdown', 'focusin'])
      root.document.addEventListener(
        o,
        e => {
          const a = e.target.closest && e.target.closest('a[href^="#"]');
          if (!a) return;
          const h = a.getAttribute('href').slice(1),
            d = Y.dis(Y.ic(h));
          if (d !== h) a.setAttribute('href', '#' + d);
        },
        true,
      );
})(typeof window === 'undefined' ? globalThis : window);
