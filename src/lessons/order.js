/* order.js — derslerin son sırası. İçerik dosyalarından sonra yüklenir; bir dersi taşımak için yalnızca burayı değiştir.
   Sıra bir dersin neye dayandığına göre seçildi: ates → dizi, sozluk; dusman → durum; hasar → duvar, sinyal; kamera → yumusat; zindan → algoritmalar. */
(function (root) {
  'use strict';
  const SIRA = {
    t: 'uyandir paralar yerde firlat kare oda-kapi oda-vida merhaba oda-ters kutu oda-sifre ziplasec degisken oda-merdiven girdi ara-satir ara-ay bos-t',
    u: 'kosul oda-catal dongu oda-koridor while oda-karanlik oda-sayim intfloat metin oda-atla match oda-oklar oda-labirent bos-u ara-duvar boss-t',
    m: 'yuru zipla vektor oda-ev dash duvar sinyal oda-adres toplama hasar bos-m',
    n: 'sampiyon kararkur sandikbedel beklenen birdalis sikiciarena boss-n',
    l: 'olcu yazisiz kestirme nefes izle egri boss-l',
    k: 'dizi oda-iz oda-ortalama sozluk oda-fiyat filtre sayma ates oda-bozukkutu sinif bos-k ara-podyum boss-k',
    d: 'durum animasyon oda-emir dusman uyari aynidusman oda-devriye yumusat kamera tekrar oda-gece bos-d boss-m',
    h: 'ziphis esneme vurus travma butce okunur sesler agirlik ara-asili bos-h',
    s: 'soz halka erken oda-supurge tipler referans oda-bant ozellik kalitim bilesen oda-ikirobot kaynak ara-harita bos-s boss-s',
    g: 'agac govde yasam grup katman bekle sahneuret otoyol arayuz akis herkes bos-g ara-kilitoda boss-g',
    c: 'kolonidoy kolonidongu kolonikartopu koloniotuz',
    a: 'oda-enagir kabarcik oda-raf ikili oda-kat ozyineleme komsu oda-magara flood bfs oda-kestirme astar zindan oda-toplayici bos-a boss-a',
    b: 'koni ganimet komut oda-gerial kayit canta cantaistek oda-telgraf ara-uretici dalga oda-kurye teshis bos-b ara-zehir boss-b',
    r: 'stil oda-rekor envanter fsm ayikla devral oda-uzunsalon duzenle sessizhata oda-kayitnoktasi boss-r',
    e: 'buyuko bellek oncelik izgara',
    o: 'final bitir',
  };
  const hepsi = new Map(root.LESSONS.map(l => [l.id, l])),
    out = [];
  for (const ch in SIRA) {
    const ids = SIRA[ch] ? SIRA[ch].split(' ') : root.LESSONS.filter(l => l.ch === ch).map(l => l.id);
    for (const id of ids) {
      const L = hepsi.get(id);
      if (!L) throw new Error('sıra: ' + id + ' yok');
      L.ch = ch;
      hepsi.delete(id);
      out.push(L);
    }
  }
  if (hepsi.size) throw new Error('sırada yeri olmayan ders: ' + [...hepsi.keys()]);
  root.LESSONS = out;
  for (const l of out)
    if (!root.CHAPTERS.some(c => c.id === l.ch)) throw new Error('haritada bölümü olmayan ders: ' + l.id);
  for (let i = root.CHAPTERS.length - 1; i >= 0; i--)
    if (!out.some(l => l.ch === root.CHAPTERS[i].id)) root.CHAPTERS.splice(i, 1);
  /* Yan yol: haritada durur, XP verir, ama sıradaki derse geçmek için gerekmez. Ana yoldaki bir ders buradakine dayanamaz. */
  const YAN =
    'oda-iz oda-fiyat oda-ortalama oda-bozukkutu oda-emir oda-devriye oda-gece oda-supurge oda-bant oda-ikirobot ' +
    'oda-enagir kabarcik oda-raf ikili oda-kat ozyineleme oda-magara oda-kestirme astar oda-toplayici bos-a ' +
    'komut oda-gerial oda-telgraf oda-kurye fsm buyuko bellek oncelik izgara ' +
    'oda-karanlik oda-oklar ozellik kaynak boss-s otoyol kolonidongu koni cantaistek bos-b stil oda-rekor envanter oda-uzunsalon duzenle oda-kayitnoktasi';
  const bul = id => {
    const L = out.find(l => l.id === id);
    if (!L) throw new Error('order: ' + id + ' yok');
    return L;
  };
  for (const id of YAN.split(' ')) bul(id).secmeli = true;

  /* Haritanın kısımları: her biri bir oyun sorusu, içinde bir ya da birkaç bölüm. bos: bölümü daha yazılmadı. */
  root.KISIMLAR = [
    { ad: 'İlk hareket', soru: 'Karakter sözümü nasıl dinler?', ch: 'tu' },
    { ad: 'Karakterin', soru: 'Hareket ne zaman zevk verir?', ch: 'm' },
    { ad: 'Kararlar', soru: 'Oyuncu neden düşünmek zorunda kalsın?', ch: 'n' },
    { ad: 'Bölüm tasarımı', soru: 'Yazı yazmadan nasıl öğretirim?', ch: 'l' },
    { ad: 'Düşman ve his', soru: 'Oyuncu ölünce kime kızıyor?', ch: 'kdh' },
    { ad: 'Oyununun iskeleti', soru: 'Oyun büyüyünce nasıl dağılmaz?', ch: 'sg' },
    { ad: 'Yaşayan dünya', soru: 'Oyuncu neden bir tur daha oynasın?', ch: 'cabre' },
    { ad: 'Kendi oyunun', soru: 'Bunu bitirebilir miyim?', ch: 'o' },
  ];

  /* Beceriler: her ders tek bir beceriye yazılır, listede olmayan "kod" olur. */
  root.BECERILER = [
    ['tasarim', 'Oyun tasarımı'],
    ['his', 'Oyun hissi'],
    ['bolum', 'Bölüm tasarımı'],
    ['sistem', 'Sistem kurma'],
    ['kod', 'Kod yazma ve okuma'],
  ];
  const BEC = {
    his: 'yuru zipla dash duvar toplama bos-m yumusat kamera',
    bolum: 'aynidusman zindan final',
    sistem:
      'sinyal hasar ates sinif boss-k durum dusman bos-d boss-m kalitim bilesen kaynak bos-s boss-s grup sahneuret otoyol boss-g komut ganimet kayit dalga canta cantaistek bos-b boss-b envanter fsm ara-harita ara-kilitoda ara-uretici ara-zehir',
  };
  for (const L of out)
    L.beceri =
      L.ch === 'n' ||
      L.id === 'uyari' ||
      L.id === 'ziplasec' ||
      L.id === 'tekrar' ||
      L.id === 'soz' ||
      L.id === 'teshis'
        ? 'tasarim'
        : L.ch === 'l'
          ? 'bolum'
          : L.ch === 'h'
            ? 'his'
            : L.ch === 'c'
              ? 'sistem'
              : 'kod';
  for (const b in BEC) for (const id of BEC[b].split(' ')) bul(id).beceri = b;
  /* Çözümü 45 satırı geçen dersler telefonda uzun sürer */
  for (const L of out) L.uzun = (L.cozum || '').split('\n').length > 45;
})(typeof window !== 'undefined' ? window : globalThis);
