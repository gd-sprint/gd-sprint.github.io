/* room_bots.js — Düşmanlı odayı oynayan botlar ("Aynı düşman, başka yer" dersi).
   Her bot sağa koşar, duvarda ve boşlukta zıplar, düşman yaklaşınca zıplar. Botların tepki mesafesi, zıplama boyu ve bekleme süresi farklıdır.
   ODA.oynat(rows, src) → { n, gecen, vurulan, takilan, kor: düşmana hiç bakmayan bot vuruldu mu } */
(function (root) {
  'use strict';
  const T = 32,
    DT = 1 / 60,
    SURE = 60 * 9;
  const BOT = [];
  for (const d of [55, 75, 95, 120]) for (const u of [8, 16, 40]) for (const w of [0, 45]) BOT.push({ d, u, w });
  /* b.d: düşman kaç piksel kala zıplar (0: hiç bakmaz), b.u: tuşa kaç kare basar, b.w: başta kaç kare bekler */
  function tur(rows, src, b) {
    const GD = root.GD,
      K = root.KOC,
      oda = { id: 'oda', ad: 'Oda', ders: [], tur: 'benim', rows, ek: {} };
    const k = root.ODA.canli(new K.Koca(src, rows, { bolum: oda, zor: false, kat: 1, g: {}, kaydet: () => {} }), rows),
      B = k.body,
      lv = k.level,
      V = (x, y) => new GD.V2(x, y);
    const enemies = lv.enemies.map(e => {
      const d = new GD.GDict(),
        p = V(e.x, e.y);
      d.set('position', p);
      d.set('velocity', V(0, 0));
      d.set('state', 0);
      d.set('start', p);
      d.set('time', new GD.F(0));
      d.set('direction', 1);
      return { d, alive: true };
    });
    let vur = false;
    const bos = () => {};
    k.oy.bagla({
      coins: [],
      enemies,
      yeni: bos,
      burst: bos,
      ses: bos,
      hasar: () => {
        vur = true;
      },
      topla: bos,
    });
    const at = (x, y) => (rows[Math.floor(y / T)] || '')[Math.floor(x / T)] || '#',
      dolu = c => c === '#' || c === 'D';
    let bas = 0;
    for (let i = 0; i < SURE; i++) {
      const { x, y } = B.pos,
        tus = [];
      if (i >= b.w) {
        const geri = lv.exit && x > lv.exit.x + lv.exit.w + 6; /* çıkışın üstünden atladıysa geri döner */
        tus.push(geri ? 'ui_left' : 'ui_right');
        if (bas > 0) {
          bas--;
          tus.push('jump');
        } else if (B.floor && !geri) {
          const duvar = dolu(at(x + 22, y)),
            bosluk = !'#='.includes(at(x + 16, y + 20)) || at(x + 40, y + 4) === '^',
            yakin =
              b.d &&
              enemies.some(e => {
                const p = e.d.get('position');
                return Math.abs(p.y - y) < 40 && p.x - x > -10 && p.x - x < b.d;
              });
          if (duvar || bosluk) {
            bas = 40;
            tus.push('jump');
          } else if (yakin) {
            bas = b.u;
            tus.push('jump');
          }
        }
      }
      k.step(new Set(tus));
      if (k.oy.kare) k.oy.kare();
      for (const en of enemies) {
        const pv = V(B.pos.x, B.pos.y);
        if (k.hasFn('update_enemy')) k.call('update_enemy', [en.d, k.oy.gordu(en, pv), new GD.F(DT)]);
        const q = en.d.get('position'),
          h = en.d.get('velocity'),
          kat = k.oy.hizKat(en);
        en.d.set('position', V(q.x + h.x * kat * DT, q.y + h.y * kat * DT));
        k.oy.yuru(en, q);
        const p = en.d.get('position');
        if (Math.abs(p.x - B.pos.x) < 24 && Math.abs(p.y - B.pos.y) < 28) return 'vur';
      }
      if (
        vur ||
        lv.spikes.some(
          s =>
            Math.abs(B.pos.x - s.x - s.w / 2) < B.w / 2 + s.w / 2 &&
            Math.abs(B.pos.y - s.y - s.h / 2) < B.h / 2 + s.h / 2,
        )
      )
        return 'vur';
      const X = lv.exit;
      if (
        X &&
        Math.abs(B.pos.x - X.x - X.w / 2) < B.w / 2 + X.w / 2 &&
        Math.abs(B.pos.y - X.y - X.h / 2) < B.h / 2 + X.h / 2
      )
        return 'gec';
    }
    return 'tak';
  }
  const bellek = new Map();
  function oynat(rows, src) {
    const an = rows.join('');
    if (bellek.has(an)) return bellek.get(an);
    const s = BOT.map(b => tur(rows, src, b)),
      say = q => s.filter(x => x === q).length,
      r = {
        n: BOT.length,
        gecen: say('gec'),
        vurulan: say('vur'),
        takilan: say('tak'),
        kor: tur(rows, src, { d: 0, u: 0, w: 0 }) === 'vur',
      };
    if (bellek.size > 80) bellek.clear();
    bellek.set(an, r);
    return r;
  }
  Object.assign(root.ODA, { oynat, BOTLAR: BOT, botTur: tur });
})(typeof window !== 'undefined' ? window : globalThis);
