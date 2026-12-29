/* art.js — bilgisayar projelerinin görselleri ve sahne tariflerinde kullanılan kısaltmalar. projects.js'ten önce yüklenir.
   Çizimler uygulamadakilerle aynı: Kenney'nin (www.kenney.nl) CC0 lisanslı Pixel Platformer ve Tiny Dungeon paketleri.
   Üç tablo src/ui/core/pixel.js içinde duruyor. sky.png ve floor.png aynı paketin parçaları yan yana dizilip büyütülerek hazırlandı. */
(function (root) {
  'use strict';
  /* tablo: [dosya, sütun, satır, uygulamadaki harfi] */
  const TABLO = {
    t: ['tilemap_packed.png', 20, 9],
    c: ['tilemap-characters_packed.png', 9, 3],
    d: ['dungeon_packed.png', 12, 11],
  };
  const VERI = {
    'sky.png':
      'iVBORw0KGgoAAAANSUhEUgAABRAAAAKIAgMAAAB1YD63AAAACVBMVEX////f9vXC4+iiXMyEAAAEu0lEQVR42u3dMVLbQBiA0V8MNO65hE6RI1CAhpKj+CiUmYUiR8gpfAl6N5khFIBGiLW8DmgJ8vuqxMk6sy+7M2JHtpqr0Ec7QQARIkRBhAgRoiBChAhRECFChCiIECFCFESIECEKIkSIgggRIkRBhAgRoiBChAhRECFChCiIECFCFESIECEKIkSIgggRIkRBhAgRoiBChAhRECFChCiIECFCFESIECEKIkSIgggRIkRBhAgRoiBChAhRECFChCiIECFCFESIEAURIkSIgggRIkRBhAgRoiBChAhRECFChCiIECFCFESIEAURIkSIgggRIkRBhAgRoiBChAhRECFChCiIECFCFESIEAURIkSIgggRIkRBhAgRoiBChAhRECFChCiIECEKIkSIEAURIkSIgggRIkRBhAgRoiBChAhRECFChCiIECEKIkSIEAURIsRldrrrD/7ev/yiuTzg7Y5zlJVoO0OEKIgQIUJUruYq8+LD7/Er5z/2v9XxjrISbWeIEAURIkSIKrzYvsv+xbOL6Tc65lFWou0MEaIgQoQIUbHrNpI/vyJi7zHvy60U/XWmUa+jrETbGSJEQYQIEaIif7I9uE3i7KK/OXlqzGWEUYNRVqLtDBGiIEKECFGSJEmSKtZ8wnusboe/6xZjUzwvP/b52RkiREGECBGi5rnYbtfjVzbrJcgcMC8r0XaGCFEQIUKEKIgQIUIURIgQIQoiRIgQBREiRIiCCDGW+wTJj/7n/IyaN5akiNje1Fh0uXlZibYzRIiCCBEiRNW72H770cKINlW5Eo66H5ns52Ul2s4QIQoiRIgQVfNku+pCeD5tXqXHayvRdoYoiBAhCiLEJV1sb7plfvXfAfOyEm1niBAFESJEiJrrZHvbRcW7putVPC8r0XaGCFEQIUKEqAXdRtKu+wvgwfnzSfqac3UrESJEiIIIESJEQYQIEaIgQoQIURDju59sb7tZv/ovxRd9HHLHvKxE2xkiREGECBGiat5G8tjF8xPPZ74kHj9UPc38nd7ZeVmJtjNEiIIIESJETVxsvz2wLf2o43jUf/utgDPPy0q0nSFCFESIECEqV/P+cDiKvsSvZNQsJ9vDK+Fu6gmS9eZlJdrOECEKIkSIEJXrNMXBz0CfPvgtG1V2s8f4iY2bdX8jx8QZ9XjU7POyEm1niBAFESJEiPqXe7ZXKd4d6hZcJO8d1aaJWzt2Xi23ad8/WtqnzstKtJ0hQhREiBAhKleTGFiJECEKIkSIEAURIkSIgggRIkRBhAgRoiBChAhRECFCFESIECEKIkSIEAURIkSIgggRIkRBhAgRoiBChAhRECFCFESIECEKIkSIEAURIkSIgggRIkRBhAgRoiBChAhRECFCFESIECEKIkSIEAURIkSIgggRIkRBhAgRoiBChCiIECFCFESIECEKIkSIEAURIkSIgggRIkRBhAgRoiBChCiIECFCFESIECEKIkSIEAURIkSIgggRIkRBhAgRoiBChCiIECFCFESIECEKIkSIEAURIkSIgggRIkRBhAgRIgKIECEKIkSIEAURIkSIgggRIkRBhAgRoiBChAhRECFCFESIECEKIkSIEAURIkSIgggRIkRBrNoTqdK4y7DtrZ8AAAAASUVORK5CYII=',
    'floor.png':
      'iVBORw0KGgoAAAANSUhEUgAAA8wAAABsCAMAAACIAssvAAAAwFBMVEXLgV5DSl8usIKfWlI243f0rGYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABoDPESAAAAQHRSTlP///////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYBSmeAAAAmhJREFUeNrt3eFugkAQAOFrae/9H7nEJg2hclxPsbvwzc+Ng2aTsdoAllrrG4DkzCEXMQNiBhApZlsAzoGYATEDCBjzB4C0iBkQMwAxAxAzADED14n5HUBaxAyIGYCYAYgZgJgBMQMQMwAxA3g85unG8nEmJibBJ2I2MRGziYlJ8JinBSYmJlkmYjYxEbOJiUnYmCcAaREzIGYAYWMuANIiZkDMAC4V8/xRnsViHWSJmcUSsyWyWLli/v5Pty8hQAQ+b+z2L2ZAzAByxbwSto774BsBi8XqiblhiZnFErPVs1jxYx74+L71EjtfMYvF2rJWf1zFzGKJWcws1plibgfsCw+LdYS1293yAWJmscRs9SxWxpidAc9ilTDXVBx+1ZTVs1hiZrFYbhsEQMyAmAGIGYCYAYgZEDMAMQMQM4B/inn3ImcWizVsbV1xsTqamFksMVs9ixU/5ruXVjbODrd6FuvQmHuOJmYWS8xWz2Iljbm4ZxCLFckqr/xJV6tnscTMYrEinQFm9SyWmFkslphZLDEPPNkTT2dhsVhiZrHELGYW69wx3z3960+f6d2+nMU6wmo8XswslpitnsWKHzOAIPTXLmZAzAAuFbOvOixWecnvvIqZxRKz1bNYuWJ+7o1OABx02ZKYATEDSBHzT8D9Ma+ebCk2jsBisQas3xMxs1hitnoWK0XMA/9Db7zEsbcAFovVfxwxs1hitnoWK3vMbqTIYpVgt+YUM4slZqtnsc4XsxPfWazykkspxMxiidnqWaxLxQwgAmIGxAwgbMwAsiNmQMwAQsVca7UFIDtzyGIGxAwgUsxfqe10XpoT/ZgAAAAASUVORK5CYII=',
  };
  /* tablodan tek kare gösteren Sprite2D */
  const kare = (h, no, ek = {}, not = '') => {
    const [f, s, r] = TABLO[h];
    return {
      texture: { dosya: f },
      hframes: s,
      vframes: r,
      frame: no,
      ...ek,
      not: `${f}, Hframes ${s}, Vframes ${r}, Frame ${no}${not ? ', ' + not : ''}`,
    };
  };
  const sekil = (w, h, ek = {}, not = '') => ({
    shape: { yeni: 'RectangleShape2D', size: [w, h] },
    ...ek,
    not: `RectangleShape2D ${w}×${h}${not ? ', ' + not : ''}`,
  });
  const daire = r => ({ shape: { yeni: 'CircleShape2D', radius: r }, not: `CircleShape2D, yarıçap ${r}` });
  const gok = () => [
    'Background',
    'CanvasLayer',
    { layer: -1, not: 'Layer -1, herkesin arkasında' },
    [['Sky', 'Sprite2D', { texture: { dosya: 'sky.png' }, position: [576, 324], not: 'sky.png, konum (576, 324)' }]],
  ];
  /* açık renk zeminde de okunan yazı */
  const yazi = (ek = {}, not = 'Benzersiz ad') => ({
    tek: true,
    ...ek,
    label_settings: {
      yeni: 'LabelSettings',
      font_size: 22,
      outline_size: 8,
      outline_color: { ham: 'Color(0.12, 0.14, 0.22, 1)' },
    },
    not: [not, 'LabelSettings: 22 punto, koyu dış çizgi 8'].filter(Boolean).join(', '),
  });
  const EKIM = { a: 124, b: 125, c: 126, m: 128, '=': 146 };
  /* yazıyla çizilmiş bölümü tile numaralarına çevirir. # zemin, = ince platform, harfler süs */
  function boya(rows) {
    const en = Math.max(...rows.map(r => r.length)),
      dolu = (x, y) => (y >= rows.length ? 1 : (rows[y] || '')[x] === '#'),
      out = [];
    rows.forEach((r, y) =>
      [...r].forEach((h, x) => {
        if (h === '#') {
          const u = dolu(x, y - 1),
            a = dolu(x, y + 1),
            s = x === 0 || dolu(x - 1, y),
            g = x === en - 1 || dolu(x + 1, y);
          out.push([x, y, (u ? (a ? 120 : 140) : a ? 20 : 0) + (s ? (g ? 2 : 3) : g ? 1 : 0)]);
        } else if (EKIM[h]) out.push([x, y, EKIM[h]]);
      }),
    );
    return out;
  }
  const bolum = (ad, rows, not) => [
    ad,
    'TileMapLayer',
    {
      tile_set: { dosya: 'ground_tiles.tres' },
      tile_map_data: { hucre: boya(rows), sutun: 20 },
      not: not || 'TileSet: 18×18 tile, bir fizik katmanı',
    },
  ];
  const tasZemin = (en, boy, olcek) => [
    'Floor',
    'TileMapLayer',
    {
      scale: [olcek, olcek],
      tile_set: { dosya: 'dungeon_tiles.tres' },
      tile_map_data: {
        hucre: Array.from({ length: en * boy }, (_, i) => [
          i % en,
          (i / en) | 0,
          ((i % en) * 7 + ((i / en) | 0) * 5) % 11 ? 48 : 49,
        ]),
        sutun: 12,
      },
      not: `TileSet: dungeon_packed.png, 16×16 tile. Scale (${olcek}, ${olcek})`,
    },
  ];
  const KATI = [0, 1, 2, 3, 20, 21, 22, 23, 120, 121, 122, 123, 140, 141, 142, 143, 146];
  root.CIZIM = { TABLO, VERI, KATI, kare, sekil, daire, gok, yazi, bolum, tasZemin };
})(typeof window === 'undefined' ? globalThis : window);
