/* changing_view.js — "Çantanın sözü" ve "Bir istek daha" için tıklanan çanta, "Devraldığın kod" için hayalet avı.
   Hesaplar changing_code.js'te. Sahne çantanın içine bakmaz, sadece öğrencinin fonksiyonlarına sorar. */
(function (root) {
  'use strict';
  const C = root.CANTA,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX,
    GD = root.GD,
    N = v => GD.num(v),
    esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const SIM = { potion: 'd115', sword: 'd106', key: 't27', gem: 't67', shield: 'd102', hammer: 'd117' },
    HEP = Object.keys(SIM),
    buyuk = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
  const CSS = `.cgoz{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0 0 6px}.cgoz button{position:relative;aspect-ratio:1;display:grid;place-items:center;padding:0;border:2px solid var(--kenar);border-radius:14px;background:var(--soft);color:var(--ink);font:700 16px var(--el);touch-action:manipulation}.cgoz button:disabled{border-style:dashed;border-color:var(--line)}.cgoz button[aria-pressed=true]{border-color:var(--cb);box-shadow:0 0 0 2px var(--cb)}
.cgoz canvas{width:62%;height:62%}.cgoz b{position:absolute;right:7px;bottom:3px;font-variant-numeric:tabular-nums}.cust{display:flex;justify-content:space-between;gap:12px;margin:0 0 10px;font:600 17px/1.3 var(--el)}.cust span:last-child{color:var(--muted);font-weight:550}
.cyer{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:0 0 14px}.cyer button{aspect-ratio:1;min-height:46px;padding:0;display:grid;place-items:center;border:0;border-radius:12px;background:var(--soft);touch-action:manipulation}.cyer canvas{width:66%;height:66%}.cbas{margin:12px 0 6px;font:600 16px/1.3 var(--el)}
.ctut h3{margin:18px 0 4px}.csoz,.cavci{list-style:none;margin:0 0 8px;padding:0}.csoz li{display:grid;grid-template-columns:24px 1fr;gap:2px 8px;padding:7px 0;font:550 16px/1.35 var(--el)}.csoz li p,.cavci p{margin:0;font-size:15px;color:var(--muted)}.csoz li p{grid-column:2}.csoz i{font-style:normal;font-weight:700}
.cavci li{display:grid;grid-template-columns:52px 1fr;gap:0 12px;align-items:center;padding:10px 0;border-top:2px solid var(--line)}.cavci li:first-child{border-top:0}.cavci canvas{width:48px;height:48px;grid-row:span 2}.cavci li.tut canvas{opacity:.35;filter:grayscale(1)}.cavci b{font:650 17px/1.3 var(--el)}.cavci .kac b{color:var(--bad)}`;
  function stil() {
    M.stil();
    if (document.getElementById('cantacss')) return;
    const e = document.createElement('style');
    e.id = 'cantacss';
    e.textContent = CSS;
    document.head.appendChild(e);
  }

  /* ================= ÇANTA ================= */
  function visCanta(L, host, getSrc) {
    stil();
    host.innerHTML =
      '<div class="cust"><span></span><span></span></div><div class="cgoz"></div><p class="msoz" aria-live="polite"></p><div class="pad"></div><p class="cbas">Yerdeki eşyalar</p><div class="cyer"></div><div class="ctut"><h3>Çantanın sözleri</h3><ul class="csoz"></ul></div>';
    const [ust, goz, say, pad, , yer, tab] = host.children;
    let c = null,
      sec = null,
      tuccar = 'hammer';
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const guvenli = f => {
      try {
        f();
      } catch (e) {
        soz(M.hata(e), 1);
        goz.innerHTML = '';
        c = null;
        pad.innerHTML = '<button type="button" class="btn" data-k="yeni">Yeniden dene</button>';
      }
    };
    const sayi = e => C.say(c, e),
      var_ = f =>
        c.var_(f) && !new RegExp('^func[ \\t]+' + f + '\\b[^\\n]*\\n\\s*pass[ \\t]*(\\n|$)', 'm').test(getSrc());
    function goster() {
      const y = [];
      for (const e of HEP) for (let n = sayi(e); n > 0; n -= c.stack) y.push([e, Math.min(n, c.stack)]);
      if (sec && !sayi(sec)) sec = null;
      const d = C.dolu(c),
        bos = Math.max(0, c.goz - y.length);
      ust.children[0].textContent = 'Çanta: ' + d + '/' + c.goz + ' göz dolu';
      ust.children[1].textContent = c.o.f.has('gold') ? 'Kese: ' + Math.round(c.G.al(c.o, 'gold')) + ' altın' : '';
      goz.innerHTML =
        y
          .map(
            ([e, n]) =>
              `<button type="button" data-e="${e}" aria-pressed="${sec === e}" aria-label="${buyuk(C.AD[e])}, ${n} tane">${PX.simge(SIM[e])}${c.stack > 1 ? `<b>${n}</b>` : ''}</button>`,
          )
          .join('') + '<button type="button" disabled aria-label="Boş göz"></button>'.repeat(bos);
      const sd = c.var_('chest_count') ? HEP.map(e => [e, N(c.cal('chest_count', e))]).filter(x => x[1] > 0) : [];
      let h = '';
      if (sec)
        h =
          `<button type="button" class="btn ghost" data-k="remove">Bir tane at</button>` +
          (var_('store') ? '<button type="button" class="btn ghost" data-k="store">Hepsini sandığa koy</button>' : '') +
          (var_('sell') ? '<button type="button" class="btn ghost" data-k="sell">Sat</button>' : '') +
          (var_('trade')
            ? `<button type="button" class="btn ghost" data-k="trade">Ver, ${C.AD[tuccar]} al</button>`
            : '');
      h += sd
        .map(
          ([e, n]) =>
            `<button type="button" class="btn ghost" data-k="take" data-e="${e}">Sandıktan ${C.AD[e]} al (${n})</button>`,
        )
        .join('');
      pad.innerHTML = h;
      PX.simgeler(host);
    }
    const taban = () => {
      const u = tab.querySelector('ul');
      u.innerHTML = C.sozler(getSrc())
        .map(
          ([ad, r]) =>
            `<li><i aria-hidden="true" style="color:var(--${r === true ? 'ok' : 'bad'})">${r === true ? '✓' : '✗'}</i><span>${ad}${r === true ? '' : '<span class="sr">, tutulmuyor</span>'}</span>${r === true ? '' : `<p>${esc(r)}</p>`}</li>`,
        )
        .join('');
    };
    const kur = () => {
      c = C.yeni(getSrc());
      sec = null;
      soz('Yerdeki bir eşyaya dokun, çantana girsin. Çantadakine dokunursan ne yapacağını seçersin.');
      goster();
    };
    yer.innerHTML = HEP.map(
      e => `<button type="button" data-e="${e}" aria-label="${buyuk(C.AD[e])} topla">${PX.simge(SIM[e])}</button>`,
    ).join('');
    const olay = e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k,
        x = b.dataset.e;
      guvenli(() => {
        if (k === 'yeni' || !c) {
          kur();
          taban();
          return;
        }
        const ne = r => r !== null && GD.truthy(r),
          ad = C.AD[x || sec];
        if (yer.contains(b)) {
          const n = sayi(x),
            r = ne(c.cal('add', x)),
            y = sayi(x);
          if (y > n) {
            K.snd('para');
            soz(buyuk(ad) + ' çantada.' + (r ? '' : ' Ama add bunu söylemedi, true döndürmeliydi.'), !r);
          } else {
            K.snd('no');
            soz(
              r
                ? 'add "girdi" dedi ama çantada yok.'
                : C.dolu(c) >= c.goz
                  ? 'Çanta dolu, ' + ad + ' yerde kaldı.'
                  : buyuk(ad) + ' çantaya girmedi. add fonksiyonun bir şey yapmıyor.',
              1,
            );
          }
        } else if (goz.contains(b)) {
          sec = sec === x ? null : x;
          K.snd('tik');
        } else if (k === 'remove') {
          const n = sayi(sec);
          c.cal('remove', sec);
          if (sayi(sec) < n) {
            K.snd('tik');
            soz('Bir ' + ad + ' yere bırakıldı.');
          } else soz(buyuk(ad) + ' çıkmadı. remove fonksiyonun bir şey yapmıyor.', 1);
        } else if (k === 'store') {
          const n = sayi(sec);
          c.cal('store', sec);
          K.snd('ok', 3);
          soz(n + ' ' + ad + ' sandığa gitti.');
        } else if (k === 'take') {
          const n = sayi(x),
            s = N(c.cal('chest_count', x));
          c.cal('take', x);
          const y = sayi(x),
            z = N(c.cal('chest_count', x));
          if (y > n && z < s) {
            K.snd('para');
            soz(buyuk(ad) + ' sandıktan çantaya geçti.');
          } else if (y === n && z < s) {
            K.snd('no');
            soz(buyuk(ad) + ' sandıktan gitti ama çantaya girmedi. Kayboldu.', 1);
          } else soz(var_('take') ? 'Çanta dolu, ' + ad + ' sandıkta kaldı.' : 'take fonksiyonun bir şey yapmıyor.', 1);
        } else if (k === 'sell') {
          const g = c.G.al(c.o, 'gold'),
            n = sayi(sec);
          c.cal('sell', sec);
          const f = c.G.al(c.o, 'gold') - g;
          if (f > 0) {
            K.snd('para');
            soz(buyuk(ad) + ' ' + f + ' altına satıldı.');
          } else {
            K.snd('no');
            soz(sayi(sec) < n ? buyuk(ad) + ' gitti, altın gelmedi.' : 'Tüccar ' + ad + ' almıyor.', 1);
          }
        } else if (k === 'trade') {
          const al = tuccar,
            n = sayi(al),
            v = sayi(sec),
            ayni = al === sec,
            r = ne(c.cal('trade', sec, al));
          if (ayni ? r : sayi(al) > n) {
            K.snd('para');
            soz(buyuk(ad) + ' verdin, ' + C.AD[al] + ' aldın.');
            tuccar = HEP[(HEP.indexOf(al) + 1) % HEP.length];
          } else {
            K.snd('no');
            soz(
              sayi(sec) < v ? buyuk(ad) + ' gitti, yerine bir şey gelmedi.' : 'Alacağın eşyaya yer yok, takas olmadı.',
              1,
            );
          }
        }
        goster();
      });
    };
    host.addEventListener('click', olay);
    guvenli(() => {
      kur();
      taban();
    });
    return {
      stop: () => host.removeEventListener('click', olay),
      onRun: () =>
        guvenli(() => {
          kur();
          taban();
        }),
    };
  }

  /* ================= HAYALET AVI ================= */
  const RES = ['c4', 'd108', 'd121', 'd121', 'd121', 'd121'],
    SON = {
      gecti: 'Testin geçirdi, doğrusu bu.',
      yanlis: 'Testin buna da "bozuk" dedi.',
      yakaladi: 'Yakaladın.',
      kacti: 'Kaçtı.',
    };
  function visAvci(L, host, getSrc) {
    stil();
    const D = root.AVCI.liste[L.vis.av];
    host.innerHTML = '<p class="msoz" aria-live="polite"></p><ul class="cavci"></ul>';
    const [say, ul] = host.children;
    let once = -1;
    const yap = ses => {
      let r;
      try {
        r = root.AVCI.av(getSrc(), D);
      } catch (e) {
        say.textContent = M.hata(e);
        say.className = 'msoz no';
        ul.innerHTML = '';
        return;
      }
      const y = r.filter(x => x[1] === 'yakaladi').length;
      say.className = 'msoz';
      say.textContent =
        r[0][1] === 'yanlis'
          ? 'Testin doğru kodu da suçluyor. Önce onu temize çıkar.'
          : y === D.bozuk.length
            ? 'Beşi de yakalandı. Bu testten bozuk kod geçmez.'
            : y
              ? y + ' bozuk sürüm yakalandı, ' + (D.bozuk.length - y) + ' tanesi elini kolunu sallayarak geçti.'
              : 'Testin beş bozuk sürümün hepsine "sorun yok" dedi.';
      ul.innerHTML = r
        .map(
          ([ad, d, ip], i) =>
            `<li class="${d === 'yakaladi' ? 'tut' : d === 'kacti' || d === 'yanlis' ? 'kac' : ''}">${PX.simge(RES[i])}<b>${ad}</b><p>${SON[d]}${d === 'yanlis' || (d === 'kacti' && (i === 1 || r[1][1] === 'yakaladi')) ? ' ' + ip : ''}</p></li>`,
        )
        .join('');
      PX.simgeler(host);
      if (ses && y > once) K.snd('ok', y * 2);
      once = y;
    };
    yap(false);
    return { stop: () => {}, onRun: () => yap(true) };
  }
  Object.assign(root, { visCanta, visAvci });
})(window);
