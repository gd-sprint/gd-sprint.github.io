/* level_editor.js — Oda kur ekranı: tepsiden sürükle, odaya bırak, kendi karakterinle oyna. Kurallar game/room_builder.js'de. */
(function (root) {
  'use strict';
  const T = 32,
    O = () => root.ODA,
    GERI = 60;
  const YOL = {
    rahat: ['iyi', "Dash'siz rahat geçiliyor."],
    sinir: ['orta', "Dash'siz geçiliyor ama zor: kenarın ucundan ya da koşarak zıplamak gerekiyor."],
    dash: ['iyi', "Dash'siz geçilmiyor, dash'le geçiliyor."],
    yok: ['kotu', 'Çıkışa giden bir yol bulamadım.'],
    bas: ['kotu', 'Başlangıç dikenin üstünde.'],
    ust: ['kotu', 'Başlangıçla çıkış iç içe.'],
  };
  /* d: { sk görünüm, kaydet(rows), rows, src: karakterin betikleri, make(rows): oynanacak Koca, eksik: ödünç alınan mekaniklerin adı }
   dash: false: karakterde dash yok, cümleler ona göre kurulur. bot: odayı 24 bot da oynar (game/room_bots.js)
   Derslerde ayrıca: parca: tepsideki parçalar, J: hazır ölçü, tempo: gerilim şeridi, iki: güvenli ve hızlı yol ayrı gösterilir, sonraki(): oynarken sıradaki oda | null, ders: true
   Dönen: { stop, ac(rows): başka oda açar } */
  const sn = x => x.toFixed(1).replace('.', DIL.virgul) + ' sn';
  function LevelEditor(host, d) {
    const $ = q => host.querySelector(q),
      PX = root.PX,
      SD = root.StageDraw,
      { G, Y } = O(),
      PARCA = d.parca ? O().PARCA.filter(p => d.parca.includes(p.id)) : O().PARCA,
      W = G * T,
      H = Y * T;
    let rows = O().oku(d.rows) || O().bos(),
      gecmis = [],
      secili = null,
      elde = null,
      imlec = null,
      rapor = null,
      yolAcik = false,
      oyun = null,
      J = d.J || null,
      sayac = 0,
      oynandi = null,
      hay = null,
      isr = 0;
    SD.stil();
    host.innerHTML = `<div class="kur"><div class="oda" id="oda"><canvas aria-label="Oda"></canvas></div>${d.tempo ? '<div class="tempo" id="tempo" role="img" aria-label="Tempo"></div>' : ''}<p class="hukum" id="hukum" role="status"></p>${d.kayit ? '<div id="kayit"></div>' : ''}
    <div class="tepsi" role="group" aria-label="Parçalar">${PARCA.map(p => `<button type="button" data-p="${p.id}" aria-pressed="false"><canvas width="96" height="96" aria-hidden="true"></canvas>${p.ad}</button>`).join('')}</div>
    <div class="pad"><button type="button" class="btn big" data-e="oyna">Oyna</button><button type="button" class="btn ghost" data-e="geri">Geri al</button><button type="button" class="btn ghost" data-e="yol" aria-pressed="false">Yolu göster</button><button type="button" class="btn ghost" data-e="temiz">Temizle</button></div>
    <ul class="rapor" id="rapor"></ul>${d.ders ? '' : '<details class="kalan"><summary>Odanın kodu</summary><pre id="odakod"></pre></details>'}</div><div class="oyna" hidden><div class="pad"><button type="button" class="btn ghost" data-e="don">Odaya dön</button></div><div id="odasahne"></div></div>`;
    const kut = $('#oda'),
      cv = kut.querySelector('canvas'),
      c = cv.getContext('2d');
    let TM, KO;
    const tema = () => {
      TM = PX.tema(d.sk.tema.id);
      KO = TM.karo ? { carp: TM.karo } : undefined;
    };
    tema(); /* açık/koyu görünüm sayfa açıkken değişebilir */
    const olcu = () => {
      const r = kut.getBoundingClientRect(),
        k = root.devicePixelRatio || 1;
      cv.width = Math.max(1, Math.round(r.width * k));
      cv.height = Math.max(1, Math.round(r.height * k));
      ciz();
    };

    /* ---------- çizim ---------- */
    const karo = (g, R, x, y, ko) => {
      const h = R[y][x],
        X = x * T,
        Z = y * T,
        dolu = (a, b) => (b < 0 || b >= Y || a < 0 || a >= G ? true : R[b][a] === '#');
      if (h === '#')
        PX.zemin(g, TM.zemin, X, Z, T + 0.5, dolu(x, y - 1), dolu(x, y + 1), dolu(x - 1, y), dolu(x + 1, y), ko);
      else if (h === '=') PX.ciz(g, 't', 146, X, Z, T + 0.5, T, ko);
      else if (h === '^') PX.ciz(g, 't', 68, X, Z, T, T);
      else if (h === 'C') SD.coin(g, X + 16, Z + 16, 1, d.sk);
      else if (h === 'E') SD.foe(g, X + 16, Z + T, 0, -1, 0, d.sk);
      else if (h === 'X') {
        PX.ciz(g, 't', 130, X - 2, Z - 40, 36, 36.5);
        PX.ciz(g, 't', 150, X - 2, Z - 4, 36, 36);
      } else if ('YKAD'.includes(h)) SD.parca(g, h, X, Z, h !== 'Y');
      else if (h === 'P')
        SD.hero(g, { x: X + 16, by: Z + T, w: 24, h: 32, face: 1, vx: 0, vy: 0, floor: true, ph: 0, t: 0 }, d.sk);
    };
    function ciz() {
      tema();
      c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      c.imageSmoothingEnabled = false;
      PX.gok(c, W, H, TM.gok, 150, 120, 0, TM.carp);
      c.fillStyle = TM.koyu ? 'rgba(255,255,255,.13)' : 'rgba(47,53,76,.13)';
      for (let x = 2; x < G - 1; x++) c.fillRect(x * T - 0.75, T, 1.5, H - 2 * T);
      for (let y = 2; y < Y - 1; y++) c.fillRect(T, y * T - 0.75, W - 2 * T, 1.5);
      for (let y = 0; y < Y; y++) for (let x = 0; x < G; x++) if (!hay || rows[y][x] !== 'P') karo(c, rows, x, y, KO);
      if (isr > 0) {
        c.fillStyle = 'rgba(255,194,46,.35)';
        c.fillRect((isr - 1) * T, T, 3 * T, H - 2 * T);
        c.fillStyle = '#ffc22e';
        c.fillRect((isr - 1) * T, T, 3, H - 2 * T);
        c.fillRect((isr + 2) * T - 3, T, 3, H - 2 * T);
      }
      if (hay) {
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (const [x, y] of hay.iz) c.fillRect(x - 2.5, y - 2.5, 5, 5);
        SD.hero(
          c,
          { x: hay.x, by: hay.y + 16, w: 24, h: 32, face: hay.yuz, vx: hay.vx, vy: 0, floor: true, ph: hay.ph, t: 0 },
          d.sk,
        );
      }
      const boya = (k, r) => {
        c.fillStyle = r;
        for (const [x, y] of k) c.fillRect(x * T, y * T, T, T);
      };
      if (rapor && !elde) {
        boya(rapor.kapan, 'rgba(220,60,40,.45)');
        if (yolAcik && rapor.varilan) boya(rapor.varilan, 'rgba(47,177,131,.45)');
        const nokta = (iz, r) => {
          for (const y of iz)
            for (const [a, b] of y) {
              c.fillStyle = '#2f354c';
              c.fillRect(a - 4, b - 4, 8, 8);
              c.fillStyle = r;
              c.fillRect(a - 2.5, b - 2.5, 5, 5);
            }
        };
        if (yolAcik && d.iki && rapor.guvenli) nokta(rapor.guvenli.iz, '#5fe0a4');
        if (yolAcik) nokta(d.iki && rapor.hizli ? rapor.hizli.iz : rapor.iz, '#ffc22e');
      }
      if (elde && imlec) {
        const k = elde.p.id === 'sil' ? null : O().yerler(rows, elde.p, imlec[0], imlec[1]);
        if (k) {
          c.globalAlpha = 0.8;
          let g = rows;
          g = O().koy(rows, elde.p, imlec[0], imlec[1]) || rows;
          for (const [x, y] of k) karo(c, g, x, y, KO);
          c.globalAlpha = 1;
          c.strokeStyle = '#ffc22e';
        } else c.strokeStyle = '#e2452f';
        c.lineWidth = 3;
        for (const [x, y] of k || [imlec]) c.strokeRect(x * T + 1.5, y * T + 1.5, T - 3, T - 3);
      }
    }
    function simge(b, p) {
      const g = b.querySelector('canvas').getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 96, 96);
      g.imageSmoothingEnabled = false;
      if (p.id === 'sil') {
        PX.ciz(g, 't', 26, 12, 12, 72, 72);
        g.strokeStyle = '#e2452f';
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(22, 22);
        g.lineTo(74, 74);
        g.moveTo(74, 22);
        g.lineTo(22, 74);
        g.stroke();
        return;
      }
      const R = Array.from({ length: Y }, () => '.'.repeat(G)),
        n = p.h.length,
        s = n > 1 ? 0.9 : p.c === 'X' ? 1.2 : 1.9,
        q = R.map((r, y) =>
          [...r].map((z, x) => (p.h.some(([a, b2]) => x === 5 + a && y === 5 + b2) ? p.c : '.')).join(''),
        );
      g.setTransform(s, 0, 0, s, 48 - (5 * T + 16) * s, 48 - (5 * T + (p.c === 'X' ? 0 : 16)) * s);
      for (const [a, b2] of p.h) karo(g, q, 5 + a, 5 + b2);
    }

    /* ---------- değişiklik, geri alma, kontrol ---------- */
    function degis(yeni, eski) {
      if (!yeni || yeni.join() === (eski || rows).join()) {
        rows = yeni || rows;
        ciz();
        return false;
      }
      gecmis.push(eski || rows);
      if (gecmis.length > GERI) gecmis.shift();
      rows = yeni;
      oynandi = null;
      d.kaydet(rows);
      bak();
      return true;
    }
    function bak() {
      if (!d.ders) $('#odakod').textContent = O().kod(rows);
      $('[data-e=geri]').disabled = !gecmis.length;
      rapor = null;
      ciz();
      clearTimeout(sayac);
      sayac = setTimeout(() => {
        try {
          J = J || O().olc(d.src);
          rapor = O().kontrol(rows, J);
        } catch (e) {
          $('#hukum').className = 'hukum kotu';
          $('#hukum').textContent = 'Karakterini ölçemedim: ' + e.message;
          return;
        }
        yazRapor();
        ciz();
      }, 220);
    }
    function yazRapor() {
      const r = rapor,
        [s, y0] = YOL[r.yol],
        y = d.dash === false ? y0.replace("Dash'siz rahat", 'Rahat').replace("Dash'siz geçiliyor", 'Geçiliyor') : y0,
        a = [],
        h = $('#hukum');
      h.className = 'hukum ' + s;
      h.textContent = oynandi && s === 'kotu' ? 'Yolu ben bulamadım ama sen geçtin.' : y;
      if (d.tempo) {
        const t = r.tempo ? O().dalga(r.tempo) : [];
        $('#tempo').innerHTML = t.map(([g, n]) => `<i class="${g ? 'ger' : ''}" style="flex-grow:${n}"></i>`).join('');
        $('#tempo').setAttribute(
          'aria-label',
          'Tempo: ' + (t.map(([g, n]) => n + ' kare ' + (g ? 'gergin' : 'sakin')).join(', ') || 'yol yok'),
        );
      }
      if (d.iki && r.hizli) {
        a.push('<b>Hızlı yol:</b> ' + sn(r.hizli.sure) + (r.hizli.diken ? ', altında diken var.' : ', tehlikesiz.'));
        a.push(r.guvenli ? '<b>Güvenli yol:</b> ' + sn(r.guvenli.sure) + '.' : '<b>Güvenli yol:</b> yok.');
      }
      if (d.bot && s !== 'kotu') {
        const b = O().oynat(rows, d.src);
        h.textContent = `${b.n} bottan ${b.gecen} tanesi geçti${b.vurulan ? `, ${b.vurulan} tanesi vuruldu` : ''}${b.takilan ? `, ${b.takilan} tanesi yolda takıldı` : ''}.`;
      }
      const n = r.para,
        say = (k, tek, hep, az) => a.push(n === 1 ? tek : k === n ? hep : `${n} paranın ${k} tanesi${az}`);
      if (n && r.paraYok.length)
        say(r.paraYok.length, 'Paraya ulaşılamıyor.', 'Paraların hiçbirine ulaşılamıyor.', 'ne ulaşılamıyor.');
      if (r.paraDash.length)
        say(
          r.paraDash.length,
          'Parayı almak için dash gerekiyor.',
          'Bütün paralar için dash gerekiyor.',
          ' için dash gerekiyor.',
        );
      if (n && !r.paraYok.length && !r.paraDash.length)
        a.push(n === 1 ? "Para dash'siz alınabiliyor." : "Bütün paralar dash'siz alınabiliyor.");
      if (r.kapan.length) a.push('Kırmızı karelere düşen çıkışa dönemiyor.');
      if (!d.bot && rows.join('').includes('E')) a.push("Slime'ları hesaba katmadım, onları oynayarak dene.");
      if (oynandi)
        a.push(
          `Sen ${oynandi.t.toFixed(1)} saniyede geçtin${oynandi.dash ? ', dash kullandın' : ', dash kullanmadın'}.`,
        );
      if (d.eksik) a.push(d.eksik);
      $('#rapor').innerHTML = a.map(x => '<li>' + x + '</li>').join('');
    }
    function sec(id) {
      secili = id;
      host.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === id)));
    }

    /* ---------- dokunma ----------
     Tepsiden sürüklenen ve odadan tutulan parça parmağın üstünde durur, böylece nereye düşeceği görünür. Seçili parçayla odada parmak gezdirmek boyar. */
    const kare = (e, yuk) => {
      const r = kut.getBoundingClientRect();
      return [Math.floor(((e.clientX - r.left) / r.width) * G), Math.floor(((e.clientY - yuk - r.top) / r.height) * Y)];
    };
    const icinde = k => k[0] >= 0 && k[0] < G && k[1] >= 0 && k[1] < Y,
      yukari = e => (e.pointerType === 'mouse' ? 0 : 52);
    /* büyüteç: parmakla boyarken parmağın altındaki kareler yukarıda büyük görünür */
    let lupa = null;
    function buyut(e) {
      if (e.pointerType === 'mouse') return;
      if (!lupa) {
        lupa = document.createElement('canvas');
        lupa.className = 'lupa';
        lupa.width = lupa.height = 260;
        host.appendChild(lupa);
      }
      const r = kut.getBoundingClientRect(),
        g = lupa.getContext('2d'),
        o = cv.width / r.width,
        n = (r.width / G) * 3 * o,
        x = (e.clientX - r.left) * o,
        y = (e.clientY - r.top) * o;
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#2f354c';
      g.fillRect(0, 0, 260, 260);
      g.drawImage(cv, x - n / 2, y - n / 2, n, n, 0, 0, 260, 260);
      const k = kare(e, 0),
        kx = ((((k[0] * r.width) / G) * o - (x - n / 2)) / n) * 260,
        ky = ((((k[1] * r.height) / Y) * o - (y - n / 2)) / n) * 260;
      g.strokeStyle = '#ffc22e';
      g.lineWidth = 6;
      g.strokeRect(kx, ky, 260 / 3, 260 / 3);
      lupa.style.left = Math.max(8, Math.min(innerWidth - 118, e.clientX - 55)) + 'px';
      lupa.style.top = (e.clientY - 165 < 60 ? e.clientY + 60 : e.clientY - 165) + 'px';
    }
    document.addEventListener(
      'pointerdown',
      function f(e) {
        if (!host.isConnected) return document.removeEventListener('pointerdown', f);
        if (par && par.tur === 'boya' && e.pointerId !== par.id) birak({ pointerId: par.id, type: 'pointerup' });
      },
      true,
    );
    const lupaKapat = () => {
      if (lupa) {
        lupa.remove();
        lupa = null;
      }
    };
    let par = null; /* { id, tur: 'tepsi' | 'tut' | 'boya', x, y, p, eski, basladi } */
    function boya(e) {
      const son = par.son,
        k = kare(e, 0),
        p = PARCA.find(q => q.id === secili),
        n = son ? Math.max(Math.abs(k[0] - son[0]), Math.abs(k[1] - son[1]), 1) : 1;
      if (son && k[0] === son[0] && k[1] === son[1]) return;
      for (let i = 1; i <= n; i++) {
        const a = son ? Math.round(son[0] + ((k[0] - son[0]) * i) / n) : k[0],
          b = son ? Math.round(son[1] + ((k[1] - son[1]) * i) / n) : k[1];
        rows = O().koy(rows, p, a, b) || rows;
      }
      par.son = k;
      rapor = null;
      ciz();
    }
    function bas(e, hedef, tur, p) {
      if (par) return;
      par = { id: e.pointerId, tur, x: e.clientX, y: e.clientY, p, eski: rows };
      try {
        hedef.setPointerCapture(e.pointerId);
      } catch (er) {
        /* yok */
      }
    }
    $('.tepsi').addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-p]');
      if (b)
        bas(
          e,
          b,
          'tepsi',
          PARCA.find(p => p.id === b.dataset.p),
        );
    });
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (par) return;
      const k = kare(e, 0);
      if (secili) {
        bas(e, cv, 'boya');
        boya(e);
        buyut(e);
        return;
      }
      const t = O().kaldir(rows, k[0], k[1]);
      if (t) (bas(e, cv, 'tut', t.p), (par.kalan = t.rows));
    });
    function surukle(e) {
      if (!par || e.pointerId !== par.id) return;
      if (par.tur === 'boya') {
        boya(e);
        buyut(e);
        return;
      }
      if (!par.basladi) {
        if (Math.hypot(e.clientX - par.x, e.clientY - par.y) < 7) return;
        par.basladi = true;
        if (par.tur === 'tut') rows = par.kalan;
        elde = { p: par.p };
        host.classList.add('suruk');
      }
      imlec = kare(e, yukari(e));
      if (!icinde(imlec)) imlec = null;
      $('#hukum').className = 'hukum';
      $('#hukum').textContent = imlec
        ? par.p.id === 'sil' || O().yerler(rows, par.p, imlec[0], imlec[1])
          ? par.p.ad
          : 'Buraya konmuyor.'
        : par.tur === 'tut'
          ? par.p.tek
            ? 'Bu parça odada kalmak zorunda.'
            : 'Bırakırsan silinir.'
          : 'Odaya sürükle.';
      ciz();
    }
    function birak(e) {
      if (!par || e.pointerId !== par.id) return;
      lupaKapat();
      const q = par,
        iptal = e.type === 'pointercancel',
        k = imlec;
      par = null;
      elde = imlec = null;
      host.classList.remove('suruk');
      if (q.tur === 'boya') {
        const y = rows;
        rows = q.eski;
        if (!degis(y, q.eski)) bak();
        return;
      }
      if (!q.basladi) {
        if (q.tur === 'tepsi' && !iptal) {
          sec(secili === q.p.id ? null : q.p.id);
          ipucu();
        }
        return;
      }
      let y = rows;
      if (iptal) y = q.eski;
      else if (k) y = O().koy(rows, q.p, k[0], k[1]) || q.eski;
      else if (q.tur === 'tut' && q.p.tek) y = q.eski;
      rows = q.eski;
      if (!degis(y, q.eski)) bak();
    }
    host.addEventListener('pointermove', surukle);
    host.addEventListener('pointerup', birak);
    host.addEventListener('pointercancel', birak);
    host.addEventListener('contextmenu', e => {
      if (e.target.closest('.tepsi,.oda')) e.preventDefault();
    });
    /* klavye: parçaya Enter ile basınca seçilir */
    $('.tepsi').addEventListener('click', e => {
      const b = e.target.closest('[data-p]');
      if (b && e.detail === 0) {
        sec(secili === b.dataset.p ? null : b.dataset.p);
        ipucu();
      }
    });
    function ipucu() {
      const p = PARCA.find(q => q.id === secili),
        h = $('#hukum');
      if (p) {
        h.className = 'hukum';
        h.textContent = p.id === 'sil' ? 'Silmek için karelere dokun.' : p.ad + ' seçili. Koymak için odaya dokun.';
      } else if (rapor) yazRapor();
    }

    /* ---------- oynama ---------- */
    function don() {
      if (oyun) {
        oyun.stop();
        oyun = null;
      }
      $('#odasahne').innerHTML = '';
      $('.oyna').hidden = true;
      $('.kur').hidden = false;
      olcu();
      if (rapor) yazRapor();
    }
    function oyna() {
      $('.kur').hidden = true;
      $('.oyna').hidden = false;
      let dash = false,
        sira = null,
        no = 0;
      const ses = root.KOC.snd,
        make = () => {
          dash = false;
          const R = sira || rows,
            k = O().canli(d.make(R), R, o => ses(o === 'yay' ? 'zipla' : o === 'anahtar' ? 'para' : 'ok', 2)),
            as = k.step.bind(k);
          k.step = h => {
            as(h);
            const m = k.m.dash;
            if (m && m.has('dash_time_left') && root.GD.num(m.get('dash_time_left')) > 0) dash = true;
          };
          return k;
        };
      oyun = root.Stage(
        {
          vis: {
            kind: 'stage',
            startText: 'Baştan',
            sade: true,
            buttons: d.tuslar,
            enumName: 'State',
            make,
            kur: d.kur,
            onWin: t => {
              if (!no) oynandi = { t, dash };
              const s = d.sonraki ? d.sonraki(no) : null;
              if (s) {
                no++;
                sira = s;
                return { baslik: 'Oda geçildi', alt: 'Sıradaki oda açılıyor', devam: true };
              }
              if (no) {
                no = 0;
                sira = null;
                return { baslik: 'Hepsi bitti' };
              }
            },
          },
        },
        $('#odasahne'),
        () => '',
      );
      $('#odasahne [data-k=start]').click();
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-e]');
      if (!b) return;
      const k = b.dataset.e;
      if (k === 'oyna') oyna();
      else if (k === 'don') don();
      else if (k === 'geri') {
        if (gecmis.length) {
          rows = gecmis.pop();
          oynandi = null;
          d.kaydet(rows);
          bak();
        }
      } else if (k === 'temiz') {
        degis(O().bos());
      } else if (k === 'yol') {
        yolAcik = !yolAcik;
        b.setAttribute('aria-pressed', String(yolAcik));
        b.textContent = yolAcik ? 'Yolu gizle' : 'Yolu göster';
        ciz();
      }
    });
    const ro = new ResizeObserver(() => {
      if (!$('.kur').hidden) olcu();
    });
    ro.observe(kut);
    PX.hazir(() => {
      host.querySelectorAll('[data-p]').forEach(b =>
        simge(
          b,
          PARCA.find(p => p.id === b.dataset.p),
        ),
      );
      olcu();
    });
    bak();
    function ac(r) {
      don();
      par = elde = imlec = null;
      rows = r;
      gecmis = [];
      oynandi = null;
      bak();
    }
    /* hayalet: { x, y, yuz, vx, ph, iz } kayıttaki oyuncu, null: yok. isaret: takılınan sütun, 0: yok */
    return {
      ac,
      hayalet: o => {
        hay = o;
        ciz();
      },
      isaret: x => {
        isr = x;
        ciz();
      },
      goster: () => {
        const r = kut.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight) kut.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      stop: () => {
        clearTimeout(sayac);
        ro.disconnect();
        if (oyun) oyun.stop();
      },
    };
  }
  root.LevelEditor = LevelEditor;

  /* ---------- derslerdeki editör: oda ile kod aynı metni gösterir ----------
   L.kur: { parca, tempo, iki, adlar, bot, izle: { ilk: ilk oda } oyuncu kayıtları (playtest_view.js), src(): odada oynanan karakter, yoksa standart }, L.kur.yaz(src): kodu değiştirir. Dönen: { stop, oku(src): kod elle değişince } */
  function visKur(L, host, getSrc) {
    const D = L.kur,
      S = D.src ? { src: D.src() } : O().standart(),
      K = root.KOC;
    let sec = 0,
      son = getSrc(),
      kayit = null;
    const al = () =>
      O()
        .odalar(son)
        .map(q => q[1]);
    let l = al();
    host.innerHTML = `${D.adlar ? `<div class="skiyas odasec" role="group" aria-label="Odalar">${D.adlar.map((x, i) => `<button type="button" data-o="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>` : ''}<p class="hukum kotu" id="odabozuk" hidden>Koddaki oda bozuk. Kodda düzelt ya da odada bir parça oynat, yeniden yazılır.</p><div></div>`;
    const uyar = () => {
      host.querySelector('#odabozuk').hidden = !!l[sec];
    };
    const api = LevelEditor(host.lastElementChild, {
      sk: K.skinOf(),
      rows: l[sec],
      src: S.src,
      J: S.J,
      ders: true,
      parca: D.parca.split(' '),
      tempo: D.tempo,
      iki: D.iki,
      bot: D.bot,
      kayit: !!D.izle,
      dash: !D.src,
      tuslar: ['ui_left', 'ui_right', 'jump', ...(D.src ? [] : ['dash'])],
      kaydet: r => {
        l[sec] = r;
        son = O().kodaYaz(son, sec, r);
        if (D.izle) son = root.SABIT.koy(son, 'GUESS', -1);
        uyar();
        D.yaz(son);
        if (kayit) kayit.yenile();
      },
      sonraki: n => l[sec + n + 1] || null,
      make: r =>
        new K.Koca(S.src, r, {
          bolum: { id: 'oda', ad: 'Oda', ders: [], tur: 'benim', rows: r, ek: {} },
          zor: false,
          kat: 1,
          g: {},
          kaydet: () => {},
        }),
    });
    const ac = () => {
      uyar();
      if (l[sec]) api.ac(l[sec]);
    };
    if (D.adlar)
      host.firstChild.onclick = e => {
        const b = e.target.closest('[data-o]');
        if (!b) return;
        sec = +b.dataset.o;
        host.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        ac();
      };
    uyar();
    if (D.izle)
      kayit = root.Kayit({
        host: host.querySelector('#kayit'),
        ed: api,
        ilk: D.izle.ilk,
        rows: () => l[0],
        src: () => son,
        yaz: s => {
          son = s;
          D.yaz(s);
        },
      });
    return {
      stop: () => {
        if (kayit) kayit.stop();
        api.stop();
      },
      oku: s => {
        if (s === son) return;
        son = s;
        const y = al();
        if (y.join() !== l.join() || !y[sec]) {
          l = y;
          ac();
        }
        if (kayit) kayit.yenile();
      },
    };
  }
  root.visKur = visKur;
})(window);
