/* chance_view.js — "Riskli sandık" sahnesi: sandığı aç, deneme başına ortalamanın yerine oturmasını izle. Sayılar ve expected() öğrencinin kodundan. */
(function (root) {
  'use strict';
  const S = root.SANS,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    GD = root.GD,
    v1 = x => M.vir(Math.round(x * 10) / 10 || 0),
    EN = 400;
  function visSans(L, host, getSrc) {
    M.stil();
    const T = M.tuval(host, 230, 'Üstte iki sandık, altta riskli sandığın deneme başına ortalaması'),
      say = document.createElement('p'),
      pad = document.createElement('div');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    pad.className = 'pad';
    pad.innerHTML =
      '<button type="button" class="btn">Riskliyi aç</button><button type="button" class="btn">100 kez aç</button><button type="button" class="btn ghost">Baştan</button>';
    host.append(say, pad);
    let s = null,
      bek = null,
      iz = [],
      top = 0,
      son = null,
      err = '';
    const oku = () => {
      err = '';
      bek = null;
      try {
        const src = getSrc(),
          G = root.MADEN.oyun(src),
          f = x => new GD.F(x);
        s = S.sabitler(src);
        const r = G.cal(G.yeni(), 'expected', [f(s.chance), f(s.win), f(s.lose)]);
        bek = r === null || r === undefined ? null : GD.num(r);
        if (!Number.isFinite(bek)) bek = null;
      } catch (e) {
        s = null;
        err = M.hata(e);
      }
    };
    const yaz = () => {
      say.className = 'msoz' + (err ? ' no' : '');
      say.textContent =
        err ||
        (iz.length
          ? iz.length +
            ' deneme. Son sandık ' +
            (son > 0 ? '+' : '') +
            v1(son) +
            ' altın. Deneme başına ' +
            v1(iz[iz.length - 1]) +
            ' altın.'
          : 'Riskli sandık %' +
            v1(s.chance * 100) +
            ' ihtimalle ' +
            v1(s.win) +
            ' altın veriyor, tutmazsa ' +
            v1(Math.abs(s.lose)) +
            (s.lose < 0 ? ' altın alıyor.' : ' altın veriyor.') +
            ' Birkaç kez aç.');
    };
    function ciz() {
      const c = T.c,
        W = T.W,
        ko = PX.koyu(),
        yz = ko ? '#eef0ff' : '#2b2118',
        Y = 78,
        H = 230 - Y - 12;
      c.fillStyle = ko ? '#171a2b' : '#fffaf0';
      c.fillRect(0, 0, W, 230);
      c.fillStyle = ko ? '#24304a' : '#e9dfc8';
      c.fillRect(0, 0, W, Y - 10);
      if (!s) return;
      const o = ko ? { carp: PX.KARO } : undefined,
        f = '15px ' + getComputedStyle(host).fontFamily;
      c.font = '600 ' + f;
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      PX.ciz(c, 'd', 89, 12, 16, 36, 36, o);
      PX.ciz(c, 'd', son > 0 ? 91 : son === null ? 89 : 92, W / 2 + 6, 16, 36, 36, o);
      c.fillStyle = yz;
      c.fillText('Sağlam', 56, 24);
      c.fillText(v1(s.safe) + ' altın', 56, 44);
      c.fillText('Riskli', W / 2 + 50, 24);
      c.fillText(son === null ? '?' : (son > 0 ? '+' : '') + v1(son), W / 2 + 50, 44);
      const de = [s.safe, 0, bek === null ? 0 : bek, ...iz.slice(4)],
        ust = Math.max(...de) + 12,
        alt = Math.min(...de) - 12,
        y = v => Y + H - ((Math.max(alt, Math.min(ust, v)) - alt) / (ust - alt)) * H;
      const cizgi = (v, r, ad, sag) => {
        c.strokeStyle = r;
        c.lineWidth = 2;
        c.setLineDash([6, 4]);
        c.beginPath();
        c.moveTo(0, y(v));
        c.lineTo(W, y(v));
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = r;
        c.font = '600 ' + f;
        c.textAlign = sag ? 'right' : 'left';
        c.fillText(ad, sag ? W - 8 : 8, y(v) - 11 < Y ? y(v) + 12 : y(v) - 11);
      };
      cizgi(s.safe, ko ? '#7fd6c4' : '#1f7a6d', 'sağlam ' + v1(s.safe));
      if (bek !== null) cizgi(bek, ko ? '#ffb27a' : '#b4501a', 'expected() ' + v1(bek), true);
      if (iz.length) {
        const n = Math.max(20, iz.length);
        c.strokeStyle = yz;
        c.lineWidth = 2.5;
        c.beginPath();
        iz.forEach((v, i) => {
          const x = ((i + 1) / n) * W;
          i ? c.lineTo(x, y(v)) : c.moveTo(x, y(v));
        });
        c.stroke();
      }
    }
    T.ciz = ciz;
    const ac = n => {
      if (!s) return;
      for (let i = 0; i < n && iz.length < EN; i++) {
        son = Math.random() < s.chance ? s.win : s.lose;
        top += son;
        iz.push(top / (iz.length + 1));
      }
      K.snd(n > 1 ? 'tik' : son > 0 ? 'para' : 'no');
      yaz();
      if (iz.length >= EN) say.textContent += ' Ortalama artık pek oynamıyor.';
      ciz();
    };
    const bas = () => {
        iz = [];
        top = 0;
        son = null;
        oku();
        yaz();
        ciz();
      },
      [b1, b2, b3] = pad.children;
    b1.onclick = () => ac(1);
    b2.onclick = () => ac(100);
    b3.onclick = bas;
    bas();
    return { stop: () => {}, onRun: bas };
  }
  root.visSans = visSans;
})(window);
