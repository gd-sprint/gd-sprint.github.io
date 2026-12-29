/* arena_view.js — "Sıkıcı arena" sahnesi: parmağı sürükleyerek yürünen 60 saniyelik tur, botları izleme ve puan tablosu.
   Oyunun hesabı arena.js'te, puan kuralı öğrencinin kodunda. */
(function (root) {
  'use strict';
  const A = root.ARENA,
    K = root.KOC,
    M = root.MadenSahne,
    PX = root.PX;
  const AD = { duran: 'Duran, telefonu masada', daire: 'Daire çizen', dalan: 'Dalan', iyi: 'İyi oyuncu' };
  M.TABLO.arena = src => {
    const r = A.botlar(src),
      en = Math.max(1, ...Object.values(r).map(x => x.puan));
    return [
      '12 turun ortalaması',
      M.satirlar(
        ['duran', 'daire', 'dalan', 'iyi'].map(k => [AD[k], r[k].puan, Math.round(r[k].puan) + ' puan', k === 'iyi']),
        en,
      ) +
        `<p>Dalan bir turda ${Math.round(r.dalan.vuruldu)} kez vuruluyor, iyi oyuncu ${Math.max(1, Math.round(r.iyi.vuruldu))}.</p>`,
    ];
  };
  function visArena(L, host, getSrc) {
    M.stil();
    host.innerHTML = '<dl class="mdurum"></dl>';
    const dl = host.firstChild,
      T = M.tuval(host, 300, 'Arena. Yürümek için parmağını sürükle.'),
      cv = T.c.canvas;
    cv.style.touchAction = 'none';
    const say = document.createElement('p');
    say.className = 'msoz';
    say.setAttribute('aria-live', 'polite');
    host.appendChild(say);
    const pad = document.createElement('div');
    pad.className = 'pad';
    host.appendChild(pad);
    let s = null,
      bot = '',
      raf = 0,
      once = 0,
      birikim = 0,
      ef = [],
      yon = null,
      dokundu = false,
      bitti = true,
      son = 0;
    const tus = new Set();
    const soz = (t, no) => {
      say.textContent = t;
      say.className = 'msoz' + (no ? ' no' : '');
    };
    const guvenli = f => {
      try {
        return f();
      } catch (e) {
        dur();
        s = null;
        soz(M.hata(e), 1);
        goster();
        return null;
      }
    };
    const dur = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      bitti = true;
    };
    function durum() {
      dl.innerHTML = `<div><dt>Puan</dt><dd>${s ? Math.round(A.puan(s)) : 0}</dd></div><div><dt>Süre</dt><dd class="misik"><i style="width:${s ? Math.max(0, 100 - (s.t / A.SURE) * 100) : 100}%"></i></dd></div><div><dt>Vuruldun</dt><dd>${s ? s.vuruldu : 0}</dd></div>`;
      if (bot) dl.lastChild.firstChild.textContent = 'Vuruldu';
    }
    function goster() {
      durum();
      pad.innerHTML = bitti
        ? '<button type="button" class="btn" data-k="ben">' +
          (son ? 'Yeni tur' : 'Oyna') +
          '</button>' +
          ['duran', 'dalan', 'iyi']
            .map(
              (k, i) =>
                `<button type="button" class="btn ghost" data-k="${k}">${['Duranı izle', 'Dalanı izle', 'İyi oyuncuyu izle'][i]}</button>`,
            )
            .join('')
        : '<button type="button" class="btn ghost" data-k="dur">Bitir</button>';
      ciz();
    }
    function ciz() {
      const c = T.c,
        W = T.W,
        H = T.H,
        o = Math.min(W / A.W, H / A.H),
        kx = (W - A.W * o) / 2,
        ky = (H - A.H * o) / 2,
        ko = PX.koyu();
      c.fillStyle = ko ? '#3a3247' : '#d9a066';
      c.fillRect(0, 0, W, H);
      for (let y = 0; y * 32 < H; y++)
        for (let x = 0; x * 32 < W; x++)
          PX.ciz(
            c,
            'd',
            (x * 7 + y * 5) % 11 === 0 ? 49 : 48,
            x * 32,
            y * 32,
            32.5,
            32.5,
            ko ? { carp: '#6f6a92' } : undefined,
          );
      if (!s) return;
      c.save();
      c.translate(kx, ky);
      c.scale(o, o);
      c.strokeStyle = ko ? 'rgba(255,255,255,.16)' : 'rgba(70,35,10,.2)';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(s.x, s.y, A.MENZIL, 0, 7);
      c.stroke();
      for (const e of s.d.slice().sort((a, b) => a.y - b.y))
        PX.ciz(c, 'd', e.h > 60 ? 121 : 108, e.x - 14, e.y - 16, 28, 28, { ters: e.x > s.x, beyaz: e.pat > 0 });
      for (const f of ef)
        if (f.t === 'ates') {
          c.strokeStyle = `rgba(255,255,255,${f.k / 0.12})`;
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(s.x, s.y);
          c.lineTo(f.x, f.y);
          c.stroke();
        }
      const k = K.skinOf().renk.k;
      if (s.koru <= 0 || Math.floor(s.t * 12) % 2) PX.kahraman(c, k, s.x, s.y + 15, k[0] === 'd' ? 30 : 38, {});
      c.textAlign = 'center';
      c.font = '700 15px Rubik, sans-serif';
      for (const f of ef)
        if (f.t === 'puan') {
          c.fillStyle = ko ? `rgba(255,225,120,${Math.min(1, f.k * 3)})` : `rgba(74,32,8,${Math.min(1, f.k * 3)})`;
          c.fillText(f.y2, f.x, f.y - 14 - (0.7 - f.k) * 26);
        }
      c.restore();
      if (yon) {
        c.strokeStyle = ko ? 'rgba(255,255,255,.4)' : 'rgba(50,25,10,.35)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(yon.x0, yon.y0, 30, 0, 7);
        c.stroke();
        c.fillStyle = c.strokeStyle;
        const m = Math.hypot(yon.x - yon.x0, yon.y - yon.y0) || 1,
          q = Math.min(30, m) / m;
        c.beginPath();
        c.arc(yon.x0 + (yon.x - yon.x0) * q, yon.y0 + (yon.y - yon.y0) * q, 12, 0, 7);
        c.fill();
      }
    }
    const olay = (ad, v) => {
      if (ad === 'ates') {
        ef.push({ t: 'ates', x: v.x, y: v.y, k: 0.12 });
        v.pat = 0.08;
      } else if (ad === 'oldu') {
        ef.push({ t: 'puan', x: v.x, y: v.y, y2: (v.p > 0 ? '+' : '') + Math.round(v.p), k: 0.7 });
        K.snd(v.p > 10 ? 'para' : 'tik');
      } else K.snd('vur');
    };
    function basla(k) {
      dur();
      bot = k;
      ef = [];
      yon = null;
      dokundu = false;
      once = 0;
      birikim = 0;
      if (
        !guvenli(() => {
          s = A.yeni(getSrc(), 1 + Math.floor(Math.random() * 1e9), olay);
          return s;
        })
      )
        return;
      bitti = false;
      soz(
        bot
          ? 'İzle. Bu oyuncu senin kurallarınla oynuyor.'
          : 'Parmağını sürükle, karakter o yöne yürür. Ateş etmek senin işin değil.',
      );
      goster();
      raf = requestAnimationFrame(kare);
    }
    function kare(t) {
      if (!host.isConnected) {
        dur();
        return;
      }
      const gec = once ? Math.min(0.1, (t - once) / 1000) : 0;
      once = t;
      birikim += gec;
      for (const f of ef) f.k -= gec;
      ef = ef.filter(f => f.k > 0);
      for (const e of s.d) if (e.pat > 0) e.pat -= gec;
      const tamam = guvenli(() => {
        while (birikim >= 1 / 40 && s.t < A.SURE) {
          birikim -= 1 / 40;
          let d = [0, 0];
          if (bot) d = (bot === 'iyi' ? A.IYI[1] : A.BOT[bot])(s);
          else if (yon) {
            const a = (yon.x - yon.x0) / 30,
              b = (yon.y - yon.y0) / 30;
            d = Math.hypot(a, b) < 0.25 ? [0, 0] : [a, b];
          } else
            d = [
              (tus.has('ArrowRight') || tus.has('d')) - (tus.has('ArrowLeft') || tus.has('a')),
              (tus.has('ArrowDown') || tus.has('s')) - (tus.has('ArrowUp') || tus.has('w')),
            ];
          if (d[0] || d[1]) dokundu = true;
          A.adim(s, d[0], d[1], 1 / 40);
        }
        return true;
      });
      if (!tamam) return;
      if (s.t >= A.SURE) {
        bit();
        return;
      }
      durum();
      ciz();
      raf = requestAnimationFrame(kare);
    }
    function bit() {
      dur();
      yon = null;
      const p = Math.round(A.puan(s));
      if (!bot) son = p;
      K.snd('win');
      soz(
        bot
          ? AD[bot] + ': ' + p + ' puan.' + (son ? ' Sen son turunda ' + son + ' almıştın.' : '')
          : !dokundu
            ? 'Hiç kıpırdamadın ve ' + p + ' puan aldın. Bu oyunun sana ihtiyacı var mı?'
            : p + ' puan, ' + s.vuruldu + ' kez vuruldun. Şimdi bir tur hiç dokunmadan bitir.',
      );
      goster();
    }
    const yer = e => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    cv.onpointerdown = e => {
      if (bitti || bot) return;
      const [x, y] = yer(e);
      yon = { x0: x, y0: y, x, y };
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (h) {
        /* sahte olayda yakalama olmaz */
      }
      e.preventDefault();
    };
    cv.onpointermove = e => {
      if (yon) [yon.x, yon.y] = yer(e);
    };
    cv.onpointerup = cv.onpointercancel = () => {
      yon = null;
    };
    const tusla = e => {
      if (bitti || bot || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const t = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (!/^(Arrow|[wasd]$)/.test(t)) return;
      if (e.type !== 'keydown') {
        tus.delete(t);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      tus.add(t);
      e.preventDefault();
    };
    addEventListener('keydown', tusla);
    addEventListener('keyup', tusla);
    pad.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.unlockAudio && K.unlockAudio();
      const k = b.dataset.k;
      if (k === 'dur') {
        dur();
        yon = null;
        soz('Turu yarıda bıraktın.');
        goster();
      } else basla(k === 'ben' ? '' : k);
    };
    T.ciz = ciz;
    const ILK = 'Bir tur 60 saniye. Önce oyna, sonra hiç dokunmadan bir tur daha dene.';
    soz(ILK);
    goster();
    PX.hazir(ciz);
    const olc = M.tablo(host, 'arena', getSrc);
    olc();
    return {
      stop: () => {
        dur();
        T.kapat();
        removeEventListener('keydown', tusla);
        removeEventListener('keyup', tusla);
      },
      onRun: () => {
        if (!bitti) {
          dur();
          yon = null;
          soz('Kodun değişti, tur durdu. Yeni kurallarla başla.');
          goster();
        }
        olc();
      },
    };
  }
  root.visArena = visArena;
})(window);
