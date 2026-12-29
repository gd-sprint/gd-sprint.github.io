/* game_extras.js — "Oyunum"a sonraki derslerden eklenenler. game.js'teki Koca ve stage.js'teki sahne buradakileri çağırır.
   His:     "Oyun hissi" derslerindeki kodları karakterin üstünde çalıştırır.
   Bolum:   iksir, sandık, yuva, gölge, hayalet, arena gibi bölüm ekleri. Her biri o dersin geçmiş kodunu çağırır.
   hazirla: Mağara'nın haritasını ve finalde çizilen seviyeyi kurar.
   Bir ekin kodu hata verirse o ek kapanır, "soz" ile haber verilir, oyun sürer. */
(function (root) {
  'use strict';
  const GD = root.GD,
    T = 32,
    DT = 1 / 60;
  const F = x => new GD.F(x),
    V = (x, y) => new GD.V2(x, y),
    Vi = (x, y) => new GD.V2(x, y, true),
    N = v => (v == null ? 0 : GD.num(v));
  const sayi = v => typeof v === 'number' || v instanceof GD.F,
    kis = (v, a, b) => Math.max(a, Math.min(b, v));
  const ders = id => root.LESSONS.find(l => l.id === id);
  const progs = new Map();
  function ayris(src) {
    let p = progs.get(src);
    if (!p) {
      if (progs.size > 80) progs.clear();
      progs.set(src, (p = GD.parse(src)));
    }
    return p;
  }
  const sozluk = o => {
    const d = new GD.GDict();
    for (const k in o) d.set(k, o[k]);
    return d;
  };
  const durdu = (id, e) => '"' + ders(id).title + '" kodun oyunda durdu, onsuz devam ediyorum. ' + e.message;

  /* Öğrencinin betiği + altına eklenen küçük köprü fonksiyonları */
  class Betik {
    constructor(src, ek, L) {
      const f = root.GDEngine.fresh(ayris(src.replace(/\s+$/, '') + '\n\n\n' + (ek || '')), 400000, L);
      this.rt = f.rt;
      this.inst = f.inst;
      this.out = f.out;
    }
    cal(n, ...a) {
      this.rt.steps = 0;
      if (this.out.length > 200) this.out.length = 0;
      return this.rt.callMethod(this.inst, n, a, 0);
    }
    kare() {
      this.rt.steps = 0;
      this.rt.frame();
    }
  }
  function oku(sim, n) {
    const c = sim.cls.consts,
      v = c.has(n) ? c.get(n) : sim.inst.f.has(n) ? sim.inst.f.get(n) : null;
    return sayi(v) ? N(v) : null;
  }
  function yaz(sim, n, v) {
    if (sim.cls.consts.has(n)) sim.cls.consts.set(n, F(v));
    else sim.inst.f.set(n, F(v));
  }

  /* ---------- oyun hissi ----------
   Her his betiği kendi boş odasında durur. Karaktere ne olduysa (zıpladı, indi, havada, yerde) aynısı ona da yaşatılır,
   sonra ürettiği olcek, ekran_kayma, donma ve parlama okunur. */
  const ODA = Array.from({ length: 14 }, (_, y) => (y === 0 || y === 13 ? '#'.repeat(14) : '#' + '.'.repeat(12) + '#')),
    YER = 13 * T - 16,
    ORTA = 7 * T;
  const CANLI = ['esneme', 'vurus', 'travma', 'butce'];
  class His {
    constructor(koca, src) {
      this.k = koca;
      this.s = {};
      this.kapali = {};
      this.hepsi = false;
      this.sorun = [];
      this.buz = 0;
      const m = koca.main;
      this.ana = { g: oku(m, 'GRAVITY'), z: oku(m, 'JUMP_VELOCITY') };
      for (const id of root.KOC.HIS)
        if (src[id])
          this.dene(id, () => {
            this.s[id] = new GD.Sim(ayris(src[id]), { level: ODA });
          });
      if (this.s.ziphis && (this.ana.g == null || this.ana.z == null)) {
        this.sorun.push(
          'Zıplama kodunda YERCEKIMI ve ZIPLAMA adlı sayılar yok, bu yüzden yeni zıplama hesabını oyuna takamadım.',
        );
        delete this.s.ziphis;
      }
      if (this.s.ziphis)
        this.dene('ziphis', () => {
          /* sayıları adından değil, kodu zıplatarak okur */
          const s = this.s.ziphis;
          this.koy(s, 'yer', 0, 0);
          s.step(['jump']);
          const z = s.body.vel.y;
          s.step(['jump']);
          const g = (s.body.vel.y - z) * 60,
            h = (z * z) / 2 / g;
          if (!(z < -200 && g > 300 && h > 90 && h < 150)) throw new Error('Zıplama yüksekliği bölümlere uymuyor.');
          this.zip = { g, z };
          this.koy(s, 'hava', 0, -300);
          s.step([]);
          this.agirG = (s.body.vel.y + 300) * 60;
          if (!(this.agirG > 100))
            throw new Error('Yükselirken yerçekimi yok.'); /* düşüş ve tepe çarpanı buna bölünerek bulunur */
        });
    }
    dene(id, f) {
      try {
        return f();
      } catch (e) {
        delete this.s[id];
        this.sorun.push(durdu(id, e));
      }
    }
    on(id) {
      return !!this.s[id] && !this.kapali[id] && !this.hepsi;
    }
    koy(s, ev, vx, vy) {
      const b = s.body,
        h = ev === 'hava',
        i = ev === 'indi';
      b.pos = V(ORTA, h ? YER - 160 : i ? YER - 0.5 : YER);
      b.vel = V(vx, h ? vy : i ? Math.max(vy, 60) : 0);
      b.floor = !h && !i;
      b.wall = b.ceil = false;
    }
    /* karakterin kodu çalışmadan önce: zıplama hızı ve o karedeki yerçekimi */
    once(held) {
      const m = this.k.main,
        B = this.k.body;
      if (this.ana.g == null || this.ana.z == null) return;
      const z = this.on('ziphis') ? this.zip : this.ana;
      let g = z.g;
      if (this.on('ziphis') && !B.floor)
        this.dene('ziphis', () => {
          const s = this.s.ziphis;
          this.koy(s, 'hava', 0, B.vel.y);
          const v = s.body.vel.y;
          s.step(held);
          g *= kis(((s.body.vel.y - v) * 60) / this.agirG, 0, 6);
        });
      if (this.sonG !== g) {
        yaz(m, 'GRAVITY', g);
        this.sonG = g;
      }
      if (this.sonZ !== z.z) {
        yaz(m, 'JUMP_VELOCITY', z.z);
        this.sonZ = z.z;
        const d = this.k.m.duvar;
        if (d) {
          if (this.duvarZ === undefined) this.duvarZ = oku(d, 'JUMP_VELOCITY');
          if (this.duvarZ != null) yaz(d, 'JUMP_VELOCITY', (this.duvarZ * z.z) / this.ana.z);
        }
      } /* duvar zıplaması da aynı oranda değişir */
    }
    adim(ev, vy, held) {
      const B = this.k.body,
        h = new Set([...held].filter(a => a === 'ui_left' || a === 'ui_right'));
      if (ev === 'zipla') h.add('jump');
      for (const id of CANLI)
        if (this.on(id))
          this.dene(id, () => {
            this.koy(this.s[id], ev, B.vel.x, vy);
            this.s[id].step(h);
          });
    }
    sonra(once, held) {
      const B = this.k.body,
        zip = !B.floor && B.vel.y < -150 && once.vy > B.vel.y + 100;
      this.adim(
        zip ? 'zipla' : B.floor && !once.floor ? 'indi' : B.floor ? 'yer' : 'hava',
        B.floor && !once.floor ? once.vy : B.vel.y,
        held,
      );
    }
    donuk(held) {
      if (!this.var('freeze_left') || N(this.al('freeze_left')) <= 0) {
        this.buz = 0;
        return false;
      }
      const B = this.k.body;
      this.adim(B.floor ? 'yer' : 'hava', B.vel.y, held);
      if (++this.buz > 45) {
        const id = this.on('butce') ? 'butce' : 'vurus';
        delete this.s[id];
        this.sorun.push(durdu(id, { message: 'donma hiç bitmedi.' }));
        this.buz = 0;
      }
      return true;
    }
    var(n) {
      if (n === 'stretch') return this.on('esneme') || this.on('butce');
      if (n === 'camera_shake_offset') return this.on('travma') || this.on('butce');
      if (n === 'freeze_left' || n === 'flash_left') return this.on('vurus') || this.on('butce');
      return false;
    }
    al(n) {
      const v = id => (this.on(id) && this.s[id].has(n) ? this.s[id].get(n) : null);
      if (n === 'freeze_left' || n === 'flash_left') {
        const x = v(this.on('butce') ? 'butce' : 'vurus');
        return F(sayi(x) ? N(x) : 0);
      }
      const o = n === 'stretch' ? 1 : 0;
      let en = V(o, o),
        u = -1; /* iki ders de veriyorsa büyük olan */
      for (const x of n === 'stretch' ? [v('esneme'), v('butce')] : [v('travma'), v('butce')])
        if (x instanceof GD.V2) {
          const f = Math.hypot(x.x - o, x.y - o);
          if (f > u) {
            u = f;
            en = x;
          }
        }
      return en;
    }
    olayVar(n) {
      return n === 'bullet_hit'
        ? this.on('vurus') || this.on('butce')
        : (n === 'target_broken' || n === 'coin_collected') && this.on('butce');
    }
    olay(n, a) {
      const id = n === 'take_damage' ? 'travma' : this.on('butce') ? 'butce' : n === 'bullet_hit' ? 'vurus' : null;
      if (id && this.on(id) && ['take_damage', 'bullet_hit', 'target_broken', 'coin_collected'].includes(n))
        this.dene(id, () => {
          if (this.s[id].hasFn(n)) this.s[id].call(n, a);
        });
    }
  }

  /* ---------- köprüler: dersin kodunun altına eklenir ---------- */
  const KOPRU = {
    kaynak: `func _oy_yap(name, health, speed, seckin):
	var v = make_data(name, health, speed)
	if seckin:
		v = elite(v)
	return Enemy.new(v)
func _oy_vur(d, n):
	d.take_damage(n)
	return d.health
func _oy_bilgi(d):
	return [d.health, d.data.speed, d.data.name]`,
    'boss-s': `var _oy_k = Character.new()
func _oy_ic(name, duration, multiplier):
	_oy_k.add_effect(Effect.new(name, duration, multiplier))
func _oy_kare(delta):
	_oy_k.update(delta)
	return [_oy_k.speed / _oy_k.base_speed, _oy_k.active_items()]`,
    sahneuret: `func _oy_kur(p, duration):
	$Point.position = p
	$TimerNode.wait_time = duration
	start_game()
func _oy_liste():
	return $Enemies.get_children()
func _oy_vur(s, n):
	s.hit(n)
	return s.health`,
    arayuz: `func _oy_can(c, m):
	show_health(c, m)
	return [$HealthBar.value, $HealthBar.max_value, $HealthBar.modulate == Color.RED]
func _oy_menu(is_open):
	menu(is_open)
	return [get_tree().paused, $Menu/Title.text]`,
    'boss-g': `var _oy_dizi = []
func _oy_kur(k, d, s):
	$Duration.wait_time = s
	start_game(k, d)
	_oy_dizi = $Coins.get_children()
func _oy_topla(i):
	_oy_dizi[i].collect()
func _oy_durum():
	return [%Score.text, %Result.text, is_finished, $Duration.time_left]`,
    ganimet: `var _oy_s
func _oy_kur(chance, guaranteed):
	_oy_s = Chest.new(chance, guaranteed)
func _oy_zar(dice):
	return _oy_s.open(dice)
func _oy_sec(table, ratio):
	return pick(table, ratio * total_weight(table))`,
    komut: `var _oy_h = {}
var _oy_t = History.new()
func _oy_yaz(s):
	_oy_t.run_command(PlaceCommand.new(_oy_h, Vector2i(0, 0), s))
func _oy_geri():
	var died = _oy_t.undo()
	return [died, _oy_h.get(Vector2i(0, 0), "")]`,
    kayit: `func _oy_yaz(a, k, e):
	gold = a
	position = k
	items = e
	return to_text()
func _oy_oku(m):
	return [from_text(m), items]`,
    dalga: `var _oy_kutu = []
var _oy_son = false
var _oy_y
var _oy_h
func _oy_kur(d):
	_oy_son = false
	_oy_y = Manager.new(d)
	_oy_y.spawned.connect(func(t): _oy_kutu.append(t))
	_oy_y.finished.connect(func(): _oy_son = true)
	if _oy_h == null:
		_oy_h = Pool.new(func(): return {"alive": true})
func _oy_kare(delta):
	_oy_y.update(delta)
	var k = _oy_kutu
	_oy_kutu = []
	return [k, _oy_son]
func _oy_al():
	return _oy_h.take()
func _oy_birak(n):
	_oy_h.release(n)`,
  };
  const TURLER = [
    ['Slime', 1, 50, false],
    ['Taş', 3, 32, false],
    ['Slime', 1, 50, true],
  ];
  const TABLO = [
    ['para', 55],
    ['iksir', 25],
    ['can', 20],
  ];
  const KONI = 60,
    IZ_ARA = 12,
    HAK = 3,
    SANS = 0.06,
    GARANTI = 12;

  class Bolum {
    /* o: { bolum, zor, bos, kat, g (P.g: sandık sayacı, efsane), iz (saklı en iyi tur), kaydet() } */
    constructor(koca, src, o) {
      this.k = koca;
      this.o = o;
      this.b = o.bolum;
      this.ek = this.b.ek || {};
      this.kapali = {};
      this.n = 0;
      this.soz = koca.his.sorun.join(' ');
      koca.his.sorun = [];
      this.s = {};
      this.durdu = false;
      this.son = null;
      this.yazi = [];
      this.hiz0 = oku(koca.main, 'SPEED');
      this.oran = 1;
      this.etki = [];
      this.hak = HAK;
      this.kayit = [];
      this.vurulan = 0;
      this.dalga = 0;
      const b = this.b,
        e = this.ek,
        gerek = {
          kaynak: 1,
          'boss-s': e.iksir,
          sahneuret: e.yuva && src.dusman,
          arayuz: src.hasar,
          'boss-g': b.tur === 'altin',
          bfs: e.avci,
          astar: e.avci,
          koni: src.dusman,
          ganimet: e.sandik,
          komut: b.tur !== 'arena',
          kayit: !b.tur || b.tur === 'altin' || b.tur === 'benim',
          dalga: b.tur === 'arena',
        };
      for (const id in gerek)
        if (gerek[id] && src[id])
          this.dene(id, () => {
            const L = ders(id);
            this.s[id] = new Betik(src[id], KOPRU[id], L.sahne ? L : null);
          });
      if (o.zor && koca.m.hasar) {
        const h = koca.m.hasar;
        if (h.cls.consts.has('MAX_HEALTH')) h.cls.consts.set('MAX_HEALTH', 1);
        h.set('health', 1);
      }
      if (this.s.kayit && o.iz)
        this.dene('kayit', () => {
          const [ok, a] = this.s.kayit.cal('_oy_oku', o.iz);
          if (ok && Array.isArray(a) && a.length > 3 && a.every(sayi)) this.hayalet = a.map(N);
        });
      if (this.s.ganimet)
        this.dene('ganimet', () => {
          const q = this.s.ganimet;
          q.cal('_oy_kur', F(SANS), GARANTI);
          for (let i = Math.min((o.g && o.g.sandik) || 0, GARANTI - 1); i > 0; i--) q.cal('_oy_zar', F(1));
        });
    }
    dene(id, f) {
      try {
        return f();
      } catch (e) {
        delete this.s[id];
        this.soz = durdu(id, e);
        if (id === 'boss-g' || id === 'dalga')
          this.son = { kind: 'lose', baslik: 'Bölüm durdu', alt: 'Nedeni aşağıda', bekle: 1e9 };
      }
    }
    on(id) {
      return !!this.s[id] && !this.kapali[id];
    }
    ayarla(kapali) {
      this.kapali = this.k.his.kapali = kapali || {};
    }
    yazdir(s, x, y) {
      this.yazi.push({ s, x, y, t: 80 });
    }

    bagla(S) {
      this.S = S;
      const e = this.ek,
        p = ([x, y]) => ({ x: x * T + T / 2, y: y * T + T / 2 });
      this.iksir = (e.iksir || []).map(p).map(q => Object.assign(q, { yok: 0 }));
      this.sandik = e.sandik ? Object.assign(p(e.sandik), { acik: false }) : null;
      this.yuva = e.yuva ? p(e.yuva) : null;
      this.fener = (e.fener || []).map(p);
      this.avci = e.avci ? Object.assign(p(e.avci), { yol: [], bay: 0, uyan: false }) : null;
      S.enemies.forEach((en, i) => this.turVer(en, i));
      S.coins.forEach((c, i) => {
        c.no = i;
      });
      if (this.s.sahneuret)
        this.dene('sahneuret', () =>
          this.s.sahneuret.cal('_oy_kur', V(this.yuva.x, this.yuva.y + 2), F(this.o.zor ? 1.6 : 2.4)),
        );
      if (this.b.tur === 'altin') {
        if (this.s['boss-g'])
          this.dene('boss-g', () => {
            this.s['boss-g'].cal(
              '_oy_kur',
              S.coins.map(c => V(c.x, c.y)),
              S.coins.map(() => 1),
              F(this.b.sure * (this.o.zor ? 0.75 : 1)),
            );
            this.altin = this.s['boss-g'].cal('_oy_durum');
          });
      }
      if (this.b.tur === 'arena') this.yeniDalga();
    }
    turVer(en, i) {
      en.kat = this.o.zor ? 1.4 : 1;
      const t = TURLER[i % 3];
      if (this.s.kaynak)
        this.dene('kaynak', () => {
          en.veri = this.s.kaynak.cal('_oy_yap', t[0], t[1], F(t[2]), t[3]);
          const [can, hiz, ad] = this.s.kaynak.cal('_oy_bilgi', en.veri);
          en.can = en.mc = N(can);
          en.vk = N(hiz) / 50;
          en.ad = GD.gstr(ad);
          en.tur = i % 3;
        });
    }
    /* sahne sorar: bu düşmanın görünüşü */
    gorunus(en) {
      if (en.dugum) return { boy: 0.85 };
      return en.veri && this.on('kaynak')
        ? [null, { renk: ['#8b929c', '#646b75'], boy: 1.15 }, { renk: ['#e08a2e', '#ad641a'], boy: 1.3 }][en.tur]
        : null;
    }
    hizKat(en) {
      return en.kat * (en.veri && this.on('kaynak') ? kis(en.vk, 0.2, 3) : 1);
    }

    /* koni: düşman yalnızca baktığı yeri görür. Görmüyorsa beynine çok uzak bir oyuncu verilir. */
    gordu(en, pv) {
      if (!this.on('koni')) return pv;
      const h = en.d.get('velocity'),
        k = en.d.get('position'),
        y = en.d.get('direction');
      if (h instanceof GD.V2 && Math.abs(h.x) > 1) en.bak = Math.sign(h.x);
      else if (!en.bak) en.bak = sayi(y) && N(y) < 0 ? -1 : 1;
      const g = this.dene('koni', () => this.s.koni.cal('can_see', k, V(en.bak, 0), pv, F(this.gorus(en, k)), F(KONI)));
      en.gor = g === true;
      return g === false ? V(pv.x + 6000, pv.y + 6000) : pv;
    }
    /* görüş duvarda biter */
    gorus(en, k) {
      let r = 16;
      while (r < 170 && this.dolu(k.x + en.bak * r, k.y - 4) !== '#') r += 16;
      return (en.gr = Math.min(r, 170));
    }
    dolu(x, y) {
      const r = this.k.level.rows[Math.floor(y / T)];
      return r ? r[Math.floor(x / T)] : '#';
    }
    /* düşman duvara girmesin, kenardan yürüyüp boşluğa çıkmasın */
    yuru(en, eski) {
      const k = en.d.get('position'),
        s = Math.sign(k.x - eski.x);
      if (!s) return;
      const on = this.dolu(k.x + s * 13, k.y),
        alt = this.dolu(k.x + s * 8, k.y + 20),
        altta = this.dolu(eski.x, eski.y + 20);
      if (on === '#' || (altta && '#='.includes(altta) && !(alt && '#='.includes(alt)))) {
        en.d.set('position', V(eski.x, k.y));
        if (sayi(en.d.get('direction'))) en.d.set('direction', -s);
      }
    }
    /* mermi değdi; true dönerse düşman ölür */
    vur(en) {
      let g = 1;
      const k = en.d.get('position'),
        B = this.k.body;
      if (this.on('koni'))
        this.dene('koni', () => {
          if (this.s.koni.cal('is_behind', V(B.pos.x, B.pos.y), k, V(en.bak || 1, 0)) === true) g = 2;
        });
      let ol = true;
      if (en.dugum)
        this.dene('sahneuret', () => {
          ol = N(this.s.sahneuret.cal('_oy_vur', en.dugum, g)) <= 0;
        });
      else if (en.veri && this.on('kaynak'))
        this.dene('kaynak', () => {
          en.can = N(this.s.kaynak.cal('_oy_vur', en.veri, g));
          ol = en.can <= 0;
        });
      if (g === 2 && en.mc > 1) this.yazdir('Arkadan: 2', k.x, k.y - 34);
      if (ol) {
        this.vurulan++;
        if (en.havuz) this.dene('dalga', () => this.s.dalga.cal('_oy_birak', en.d));
      }
      return ol;
    }
    para(c) {
      if (this.b.tur === 'altin' && this.s['boss-g'])
        this.dene('boss-g', () => this.s['boss-g'].cal('_oy_topla', c.no));
    }

    /* her fizik karesinde, karakter yürüdükten sonra */
    kare() {
      const B = this.k.body,
        S = this.S,
        yakin = (o, r) => Math.hypot(o.x - B.pos.x, o.y - B.pos.y) < r;
      this.n++;
      if (this.k.his.sorun.length) {
        this.soz = this.k.his.sorun.join(' ');
        this.k.his.sorun = [];
      }
      for (const y of this.yazi) {
        y.t--;
        y.y -= 0.4;
      }
      if (this.yazi.length && this.yazi[0].t <= 0) this.yazi.shift();
      for (let i = S.enemies.length - 1; i >= 0; i--)
        if (!S.enemies[i].alive && (S.enemies[i].dugum || S.enemies[i].havuz)) S.enemies.splice(i, 1);
      this.iksirler(yakin);
      if (this.sandik && !this.sandik.acik && this.on('ganimet') && yakin(this.sandik, 30)) this.ac();
      if (this.yuva && this.on('sahneuret') && yakin(this.yuva, 480)) this.yuvala();
      if (this.avci && (this.on('bfs') || this.on('astar'))) this.golge(B);
      if (this.s.kayit && this.n % IZ_ARA === 1 && this.kayit.length < 900)
        this.kayit.push(Math.round(B.pos.x), Math.round(B.pos.y));
      if (this.on('komut') && this.n % 40 === 1 && B.floor && this.guvenli(B)) {
        const x = Math.round(B.pos.x),
          y = Math.round(B.pos.y);
        if (!this.isaret || Math.hypot(this.isaret[0] - x, this.isaret[1] - y) > 48)
          this.dene('komut', () => {
            this.s.komut.cal('_oy_yaz', x + ',' + y);
            this.isaret = [x, y];
          });
      }
      if (this.b.tur === 'altin' && this.s['boss-g'] && !this.son)
        this.dene('boss-g', () => {
          const q = this.s['boss-g'];
          q.kare();
          const d = (this.altin = q.cal('_oy_durum'));
          if (d[2] === true) {
            const yazi = GD.gstr(d[1]),
              kaz = !S.coins.length;
            this.son = {
              kind: kaz ? 'win' : 'lose',
              baslik: yazi || (kaz ? 'Bitti' : 'Süre doldu'),
              alt: GD.gstr(d[0]) + ' altın',
            };
          }
        });
      if (this.b.tur === 'arena' && this.s.dalga) this.arena(B);
      if (this.on('arayuz')) {
        const h = this.k.m.hasar,
          c = Math.round(N(h.get('health'))),
          m = Math.max(1, Math.round(h.has('MAX_HEALTH') ? N(h.get('MAX_HEALTH')) : 3));
        if (c !== this.sonCan) {
          this.sonCan = c;
          this.dene('arayuz', () => {
            const r = this.s.arayuz.cal('_oy_can', c, m);
            this.bar = [N(r[0]), Math.max(1, N(r[1])), r[2] === true];
          });
        }
      }
    }
    guvenli(B) {
      return !this.k.level.spikes.some(s => Math.abs(s.x + s.w / 2 - B.pos.x) < 46 && Math.abs(s.y - B.pos.y) < 60);
    }
    ic(i) {
      const t = i % 2 ? ['Rüzgâr', 8, 1.25] : ['Hız', 5, 1.45];
      this.dene('boss-s', () => this.s['boss-s'].cal('_oy_ic', t[0], F(t[1]), F(t[2])));
      this.yazdir(t[0], this.k.body.pos.x, this.k.body.pos.y - 30);
      this.S.ses('ok', 4);
    }
    iksirler(yakin) {
      const m = this.k.main;
      let r = 1;
      if (this.on('boss-s') && this.hiz0 != null) {
        this.iksir.forEach((q, i) => {
          if (q.yok > 0) q.yok--;
          else if (yakin(q, 26)) {
            q.yok = 900;
            this.ic(i);
          }
        });
        this.dene('boss-s', () => {
          const [o, a] = this.s['boss-s'].cal('_oy_kare', F(DT));
          r = kis(N(o) || 1, 0.3, 2.5);
          this.etki = (a || []).map(x => GD.gstr(x));
        });
      } else this.etki = [];
      if (r !== this.oran) {
        this.oran = r;
        yaz(m, 'SPEED', this.hiz0 * r);
      }
    }
    ac() {
      const q = this.s.ganimet,
        k = this.k,
        s = this.sandik;
      s.acik = true;
      this.dene('ganimet', () => {
        const g = this.o.g || {},
          ef = q.cal('_oy_zar', F(Math.random())) === true;
        g.sandik = ef ? 0 : (g.sandik || 0) + 1;
        let ne = ef
          ? 'efsane'
          : GD.gstr(
              q.cal(
                '_oy_sec',
                TABLO.map(([ad, agirlik]) => sozluk({ name: ad, weight: agirlik })),
                F(Math.random()),
              ),
            );
        if (ne === 'can' && (!k.m.hasar || this.o.zor)) ne = 'para';
        if (ne === 'iksir' && !this.on('boss-s')) ne = 'para';
        if (ef) {
          g.efsane = (g.efsane || 0) + 1;
          this.yazdir('Efsane altın', s.x, s.y - 26);
          this.soz = "Sandıktan efsane çıktı. Yeni renk Koleksiyon'da seni bekliyor.";
          this.S.burst(s.x, s.y, 40, '#ffd23f', 220, 120);
          this.S.ses('win');
        } else if (ne === 'can') {
          const h = k.m.hasar;
          h.set(
            'health',
            Math.min(Math.round(N(h.get('health'))) + 1, h.has('MAX_HEALTH') ? Math.round(N(h.get('MAX_HEALTH'))) : 3),
          );
          this.yazdir('+1 can', s.x, s.y - 26);
          this.S.ses('ok', 6);
        } else if (ne === 'iksir') this.ic(0);
        else {
          this.S.topla(3);
          this.yazdir('+3 para', s.x, s.y - 26);
          this.S.burst(s.x, s.y, 16, '#ffd23f', 150, 80);
          this.S.ses('para');
        }
        if (this.o.kaydet) this.o.kaydet();
      });
    }
    yuvala() {
      this.dene('sahneuret', () => {
        const q = this.s.sahneuret,
          S = this.S;
        q.kare();
        for (const d of q.cal('_oy_liste'))
          if (!S.enemies.some(e => e.dugum === d)) {
            if (S.enemies.length > 24) break;
            const p = q.rt.getAttr(d, 'position'),
              en = S.yeni(p.x, p.y);
            en.dugum = d;
            en.kat = this.o.zor ? 1.4 : 1;
            S.enemies.push(en);
            S.burst(p.x, p.y, 8, '#8e5bd6', 90, 40);
          }
      });
    }
    /* gölge: bfs ya da astar dersindeki fonksiyon, ikisinin arasındaki kare parçada yolu bulur */
    golge(B) {
      const a = this.avci,
        L = this.k.level,
        uz = Math.hypot(a.x - B.pos.x, a.y - B.pos.y);
      if (a.bay > 0) {
        a.bay--;
        return;
      }
      if (!a.uyan) {
        if (uz < 330) {
          a.uyan = true;
          this.S.ses('no');
        } else return;
      }
      const ax = Math.floor(a.x / T),
        ay = Math.floor(a.y / T),
        bx = Math.floor(B.pos.x / T),
        by = Math.floor(B.pos.y / T);
      if (this.n % 30 === 0 || (!a.yol.length && this.n % 10 === 0)) {
        a.yol = [];
        if (Math.abs(ax - bx) < 15 && Math.abs(ay - by) < 10) {
          const W = L.rows[0].length,
            H = L.rows.length,
            x0 = kis(Math.min(ax, bx) - 3, 0, W),
            x1 = Math.min(W - 1, Math.max(ax, bx) + 3, x0 + 18),
            y0 = kis(Math.min(ay, by) - 3, 0, H),
            y1 = Math.min(H - 1, Math.max(ay, by) + 3, y0 + 13),
            agir = this.on('astar'),
            g = [];
          for (let y = y0; y <= y1; y++) {
            const r = [];
            for (let x = x0; x <= x1; x++) {
              const d = L.rows[y][x] === '#';
              r.push(agir ? (d ? 0 : this.isikli(x, y) ? 6 : 1) : d ? 1 : 0);
            }
            g.push(r);
          }
          const id = agir ? 'astar' : 'bfs',
            y = this.dene(id, () =>
              this.s[id].cal(agir ? 'cheapest_path' : 'find_path', g, Vi(ax - x0, ay - y0), Vi(bx - x0, by - y0)),
            );
          if (Array.isArray(y) && y.every(q => q instanceof GD.V2))
            a.yol = y.slice(1).map(q => ({ x: (q.x + x0) * T + T / 2, y: (q.y + y0) * T + T / 2 }));
        }
      }
      const h = a.yol[0] || (uz < 60 ? { x: B.pos.x, y: B.pos.y } : null),
        v = this.o.zor ? 1.7 : 1.2;
      if (h) {
        const d = Math.hypot(h.x - a.x, h.y - a.y);
        if (d <= v) {
          a.x = h.x;
          a.y = h.y;
          a.yol.shift();
        } else {
          a.x += ((h.x - a.x) / d) * v;
          a.y += ((h.y - a.y) / d) * v;
        }
      }
      const ms = this.k.has('bullets') ? this.k.get('bullets') : null;
      if (Array.isArray(ms))
        for (const m of ms) {
          const p = m instanceof GD.GDict && m.get('position');
          if (p instanceof GD.V2 && N(m.get('lifetime')) > 0 && Math.hypot(p.x - a.x, p.y - a.y) < 20) {
            m.set('lifetime', F(0));
            a.bay = 240;
            a.yol = [];
            this.S.burst(a.x, a.y, 16, '#bfa8ff', 150, 20);
            this.S.ses('vur');
            if (this.k.hasFn('bullet_hit')) this.k.call('bullet_hit', []);
            return;
          }
        }
      if (Math.hypot(a.x - B.pos.x, a.y - B.pos.y) < 24) {
        a.bay = 90;
        a.yol = [];
        this.S.hasar({ x: a.x, y: a.y });
      }
    }
    isikli(x, y) {
      return this.fener.some(f => Math.hypot(f.x / T - 0.5 - x, f.y / T - 0.5 - y) < 2.6);
    }
    yeniDalga() {
      this.dalga++;
      const n = this.dalga,
        h = Math.max(0.45, 2 - n * 0.2) * (this.o.zor ? 0.7 : 1);
      this.bosta = 0;
      this.dene('dalga', () =>
        this.s.dalga.cal('_oy_kur', [
          sozluk({ kind: 'slime', amount: 2 + n, interval: F(h) }),
          ...(n > 1 ? [sozluk({ kind: 'tas', amount: n - 1, interval: F(h * 1.4) })] : []),
        ]),
      );
    }
    arena(B) {
      this.dene('dalga', () => {
        const S = this.S,
          q = this.s.dalga,
          [dog, son] = q.cal('_oy_kare', F(DT)),
          W = this.k.level.W,
          H = this.k.level.H;
        for (const t of dog) {
          this.yon = this.yon === 1 ? -1 : 1;
          let x = this.yon > 0 ? W - 60 : 60;
          if (Math.abs(x - B.pos.x) < 130) x = W - x;
          const en = S.yeni(x, H - T - 14, q.cal('_oy_al'));
          en.havuz = true;
          this.turVer(en, GD.gstr(t) === 'tas' ? 1 : 0);
          en.kat *= 1 + Math.min(this.dalga, 8) * 0.06;
          S.enemies.push(en);
          S.burst(x, H - T - 14, 10, '#8e5bd6', 110, 40);
        }
        if (this.n % 20 === 0)
          for (const en of S.enemies)
            if (en.alive) {
              const k = en.d.get('position');
              en.d.set('start', V(B.pos.x, k.y));
            } /* devriye oyuncunun çevresine kaysın */
        if (son === true && !S.enemies.some(e => e.alive) && ++this.bosta > 90) {
          this.yazdir(this.dalga + 1 + '. dalga', B.pos.x, B.pos.y - 40);
          this.yeniDalga();
        }
      });
    }

    /* ---------- düğmeler ---------- */
    duraklat() {
      if (!this.on('arayuz')) return;
      this.dene('arayuz', () => {
        const r = this.s.arayuz.cal('_oy_menu', !this.durdu);
        this.durdu = r[0] === true;
        this.baslik = GD.gstr(r[1]);
      });
      if (!this.s.arayuz) this.durdu = false;
    }
    geri() {
      if (!this.on('komut') || this.durdu) return;
      if (!this.hak) {
        this.soz = 'Bu denemede geri alma hakkın kalmadı.';
        return;
      }
      this.dene('komut', () => {
        const [ok, s] = this.s.komut.cal('_oy_geri'),
          p = GD.gstr(s).split(',').map(Number);
        if (ok !== true || p.length !== 2 || !p.every(Number.isFinite)) {
          this.soz = 'Geri alınacak bir yer yok. Önce biraz ilerle.';
          return;
        }
        const B = this.k.body;
        this.S.burst(B.pos.x, B.pos.y, 12, '#8fe3ff', 120, 0, 0);
        this.hak--;
        this.isaret = p;
        B.pos = V(p[0], p[1]);
        B.vel = V(0, 0);
        this.S.burst(p[0], p[1], 12, '#8fe3ff', 120, 0, 0);
        this.S.ses('tik');
        this.soz = 'Geri alındı. ' + this.hak + ' hakkın kaldı.';
      });
    }
    /* bitirilen turu öğrencinin kayıt koduyla metne çevirir */
    izMetni(para) {
      if (!this.s.kayit) return null;
      const B = this.k.body;
      return (
        this.dene('kayit', () => {
          const m = this.s.kayit.cal(
            '_oy_yaz',
            para,
            V(Math.round(B.pos.x), Math.round(B.pos.y)),
            this.kayit.concat([Math.round(B.pos.x), Math.round(B.pos.y)]),
          );
          return typeof m === 'string' && m.length < 12000 ? m : null;
        }) || null
      );
    }

    /* ---------- çizim (sahne koordinatında); kat 0 karakterin arkası, 1 önü ---------- */
    ciz(c, kat, A) {
      const t = this.n,
        top = (x, y, r, f) => {
          c.fillStyle = f;
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        };
      if (kat === 0) {
        if (this.on('koni'))
          for (const en of this.S.enemies)
            if (en.alive && en.bak) {
              const k = en.d.get('position'),
                a = en.bak > 0 ? 0 : Math.PI;
              c.fillStyle = en.gor ? 'rgba(255,70,60,.28)' : 'rgba(255,240,150,.24)';
              c.beginPath();
              c.moveTo(k.x, k.y - 4);
              c.arc(k.x, k.y - 4, en.gr || 170, a - (KONI * Math.PI) / 360, a + (KONI * Math.PI) / 360);
              c.fill();
            }
        const PX = root.PX;
        if (this.avci && this.on('astar'))
          for (const f of this.fener) {
            top(f.x, f.y, 2.6 * T, 'rgba(255,214,110,.17)');
            top(f.x, f.y, 1.4 * T, 'rgba(255,214,110,.2)');
            PX.ciz(c, 'y', 80, f.x - 16, f.y - 16, 32, 32);
          }
        if (this.yuva && this.on('sahneuret')) PX.ciz(c, 'i', 59, this.yuva.x - 20, this.yuva.y - 24, 40, 40);
        if (this.sandik && this.on('ganimet'))
          PX.ciz(c, 'd', this.sandik.acik ? 91 : 89, this.sandik.x - 18, this.sandik.y - 20, 36, 36);
        if (this.on('boss-s'))
          this.iksir.forEach((q, i) => {
            if (!(q.yok > 0))
              PX.ciz(c, 'd', i % 2 ? 114 : 116, q.x - 17, q.y - 17 + Math.sin(t * 0.07 + i) * 3, 34, 34);
          });
        if (this.hayalet && this.on('kayit')) {
          const h = this.hayalet,
            i = Math.min(Math.floor(t / IZ_ARA), h.length / 2 - 1),
            j = Math.min(i + 1, h.length / 2 - 1),
            k = (t % IZ_ARA) / IZ_ARA,
            x = h[i * 2] + (h[j * 2] - h[i * 2]) * k,
            y = h[i * 2 + 1] + (h[j * 2 + 1] - h[i * 2 + 1]) * k;
          c.globalAlpha = 0.5;
          PX.kahraman(c, root.KOC.skinOf().renk.k, x, y + 17, 40, {
            yon: h[j * 2] < h[i * 2] ? -1 : 1,
            carp: '#b9c8ff',
          });
          c.globalAlpha = 1;
        }
        return;
      }
      const a = this.avci;
      if (a && (this.on('bfs') || this.on('astar'))) {
        c.fillStyle = 'rgba(190,160,255,.75)';
        if (a.uyan)
          for (const q of a.yol) {
            c.beginPath();
            c.arc(q.x, q.y, 3, 0, 7);
            c.fill();
          }
        const y = a.y + Math.sin(t * 0.1) * 2;
        c.globalAlpha = a.bay > 0 ? 0.35 : a.uyan ? 0.95 : 0.6;
        root.PX.ciz(c, 'd', 121, a.x - 21, y - 21, 42, 42, {
          carp: a.uyan && !(a.bay > 0) ? '#c08cff' : '#8f86b8',
          ters: this.k.body.pos.x < a.x,
        });
        c.globalAlpha = 1;
      }
      c.font = '800 24px Rubik, sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 5;
      c.lineJoin = 'round';
      for (const y of this.yazi) {
        c.globalAlpha = Math.min(1, y.t / 25);
        c.strokeStyle = 'rgba(16,20,36,.85)';
        c.strokeText(y.s, y.x, y.y);
        c.fillStyle = '#ffc22e';
        c.fillText(y.s, y.x, y.y);
      }
      c.globalAlpha = 1;
    }
    /* sağ üstteki satırlar */
    satirlar() {
      const r = [];
      if (this.b.tur === 'altin' && this.altin)
        r.push(GD.gstr(this.altin[0]) + '  ' + Math.max(0, N(this.altin[3])).toFixed(1) + ' sn');
      if (this.b.tur === 'arena') r.push(this.dalga + '. dalga · ' + this.vurulan);
      if (this.b.tur === 'magara') r.push('Kat ' + (this.o.kat || 1));
      if (this.etki.length) r.push(this.etki.join(' + '));
      return r;
    }
  }

  /* ---------- ulaşılabilirlik: gerçek zıplama sayılarıyla ---------- */
  /* Karakterin kendisini düz bir odada zıplatıp kare kare hızlarını yazar */
  function olc(src) {
    const W = 60,
      rows = Array.from({ length: 16 }, (_, y) =>
        y === 0 || y === 15 ? '#'.repeat(W) : '#' + '.'.repeat(W - 2) + '#',
      );
    rows[14] = '#P' + '.'.repeat(W - 3) + '#';
    const kur = () => {
        const k = new root.KOC.Koca(src, rows);
        for (let i = 0; i < 4; i++) k.step([]);
        return k;
      },
      zip = [],
      yat = [],
      dus = [],
      dusB = [];
    let k = kur();
    for (let i = 0; i < 90; i++) {
      k.step(['jump', 'ui_right']);
      if (k.body.floor && i > 3) break;
      zip.push(k.body.vel.y);
      yat.push(k.body.vel.x);
    }
    k = kur();
    for (let i = 0; i < 40; i++) k.step(['ui_right']);
    const v0 = k.body.vel.x;
    k.step([]);
    const fren = Math.max(120, (v0 - k.body.vel.x) * 60);
    const birak = (h, d) => {
      k = kur();
      k.step(h);
      k.body.pos = V(400, 60);
      k.body.vel = V(0, 0);
      k.body.floor = false;
      for (let i = 0; i < 90; i++) {
        k.step(h);
        if (k.body.floor) break;
        d.push(k.body.vel.y);
      }
    };
    birak([], dus);
    birak(['jump'], dusB); /* basılı tutarken tepedeki yerçekimi farklı olabilir */
    return { zip, dus, dusB, hiz: Math.max(...yat), ivme: Math.max(120, yat[0] * 60), fren };
  }
  /* yön, kaçıncı karede basıldığı, kaç kare basılı tutulduğu */
  const ACI = [[0, 0, 0], ...[-1, 1].flatMap(d => [0, 10, 20].flatMap(g => [99, 9, 17].map(s => [d, g, s])))];
  /* Her durulabilir kareden yürüyüş ve zıplayışları dener. Dönen: kenarlar[kare] = [[varılan kare, hamle]] */
  function gez(rows, J) {
    const H = rows.length,
      W = rows[0].length,
      at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '#' : rows[y][x]);
    const alt = (x, y) => at(x, y) === '#' || at(x, y) === '=',
      dur = (x, y) => at(x, y) !== '#' && at(x, y) !== '^' && alt(x, y + 1),
      no = (x, y) => y * W + x;
    /* Body.slide'ın karo haritası üzerindeki eşi. Konunca yön bırakılmış sayılır; frenlerken kenardan düşüyorsa o hamle sayılmaz. */
    function uc(sx, sy, yon, gec, sure, zipla, kay) {
      let x = sx * T + 16 + (kay || 0),
        y = sy * T + 16,
        vyD = zipla ? J.zip : J.dus,
        vi = 0,
        vx = 0,
        yer = !zipla,
        kondu = false;
      for (let i = 0; i < 260; i++) {
        const bas = !kondu && yon && i >= gec && i < gec + sure,
          py = y;
        if (bas) vx = kis(vx + yon * J.ivme * DT, -J.hiz, J.hiz);
        else vx = Math.sign(vx) * Math.max(0, Math.abs(vx) - J.fren * DT);
        if (kondu && !vx) {
          const c = Math.floor(x / T),
            ty = Math.floor(y / T);
          for (const q of [c, Math.floor((x - 11) / T), Math.floor((x + 11) / T)]) if (dur(q, ty)) return no(q, ty);
          return null;
        }
        x += vx * DT;
        if (vx) {
          const s = Math.sign(vx),
            kx = Math.floor((x + s * 12 - s * 1e-6) / T);
          for (let q = Math.floor((y - 16 + 1e-6) / T); q <= Math.floor((y + 16 - 1e-6) / T); q++)
            if (at(kx, q) === '#') {
              x = s > 0 ? kx * T - 12 : (kx + 1) * T + 12;
              vx = 0;
              if (yer && !kondu) return null;
              break;
            }
        }
        const x0 = Math.floor((x - 12 + 1e-6) / T),
          x1 = Math.floor((x + 12 - 1e-6) / T);
        if (!yer) {
          const vy = vyD[Math.min(vi++, vyD.length - 1)];
          y += vy * DT;
          if (vy < 0) {
            const q = Math.floor((y - 16 + 1e-6) / T);
            for (let c = x0; c <= x1; c++)
              if (at(c, q) === '#') {
                y = (q + 1) * T + 16;
                vyD = J.dusB;
                vi = 0;
                break;
              }
          } else {
            const q = Math.floor((y + 16 - 1e-6) / T);
            for (let c = x0; c <= x1; c++)
              if (at(c, q) === '#' || (at(c, q) === '=' && py + 16 <= q * T + 0.5)) {
                y = q * T - 16;
                yer = kondu = true;
                break;
              }
          }
        }
        const ty = Math.floor(y / T);
        for (let c = x0; c <= x1; c++)
          if (at(c, ty) === '^' && y + 16 > (ty + 1) * T - 15 && x - 13 < (c + 1) * T - 4 && x + 13 > c * T + 4)
            return null;
        if (y > H * T) return null;
        if (yer) {
          const q = Math.floor((y + 17) / T);
          let d = false;
          for (let c = x0; c <= x1; c++) if (alt(c, q)) d = true;
          if (!d) {
            if (kondu) return null;
            yer = false;
            vyD = J.dus;
            vi = 0;
          } else if (!kondu && Math.abs(x - sx * T - 16) >= T) return dur(sx + yon, sy) ? no(sx + yon, sy) : null;
        }
      }
      return null;
    }
    const kenar = new Map();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (dur(x, y)) {
          const k = [],
            v = new Set([no(x, y)]),
            ekle = (d, h) => {
              if (d != null && !v.has(d)) {
                v.add(d);
                k.push([d, h]);
              }
            };
          const dene = (s, g, u, z) => {
            const d = uc(x, y, s, g, u, z);
            if (
              d != null &&
              !v.has(d) &&
              [-6, -3, 3, 6].every(q => {
                const e = uc(x, y, s, g, u, z, q);
                return e != null && Math.abs(e - d) < 2;
              })
            )
              ekle(d, [s, g, z ? 1 : 0, u]);
          }; /* birkaç piksel kaymakla bozulan hamle sayılmaz */
          for (const s of [-1, 1]) dene(s, 0, 999, false);
          for (const [s, g, u] of ACI) dene(s, g, u, true);
          kenar.set(no(x, y), k);
        }
    return { kenar, no, W, dur };
  }
  function yayil(kenar, bas) {
    const g = new Set([bas]),
      q = [bas];
    while (q.length)
      for (const [d] of kenar.get(q.pop()) || [])
        if (!g.has(d)) {
          g.add(d);
          q.push(d);
        }
    return g;
  }
  function donenler(kenar, son) {
    const ters = new Map();
    for (const [a, k] of kenar)
      for (const [b] of k) {
        if (!ters.has(b)) ters.set(b, []);
        ters.get(b).push([a]);
      }
    return yayil(ters, son);
  }
  /* Baştan çıkışa giden hamleler; testte gerçek karaktere oynatılır */
  function plan(rows, J, bas, son) {
    const { kenar, no, W } = gez(rows, J),
      a = no(...bas),
      z = no(...son),
      geri = new Map([[a, null]]),
      q = [a];
    for (let i = 0; i < q.length && !geri.has(z); i++)
      for (const [d, h] of kenar.get(q[i]) || [])
        if (!geri.has(d)) {
          geri.set(d, [q[i], h]);
          q.push(d);
        }
    if (!geri.has(z)) return null;
    const r = [];
    for (let k = z; geri.get(k); k = geri.get(k)[0]) {
      const [n, h] = geri.get(k);
      r.unshift({ x: n % W, y: Math.floor(n / W), h });
    }
    return r;
  }

  /* ---------- Mağara ---------- */
  function zar(s) {
    return () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* Öğrencinin kodu harita vermezse kullanılan basit üretici */
  function yedekHarita(G, Y, r) {
    const m = Array.from({ length: Y }, () => Array(G).fill(1)),
      ri = (a, b) => a + Math.floor(r() * (b - a + 1));
    let on = null;
    for (let i = 0; i < 5; i++) {
      const w = ri(3, 5),
        h = ri(3, 5),
        x = ri(1 + Math.floor((i * (G - 6)) / 5), 1 + Math.floor(((i + 0.6) * (G - 6)) / 5)),
        y = ri(1, Y - h - 1);
      for (let b = y; b < y + h; b++) for (let a = x; a < Math.min(G - 1, x + w); a++) m[b][a] = 0;
      const o = [Math.min(G - 2, x + 1), y + 1];
      if (on) {
        for (let a = Math.min(on[0], o[0]); a <= Math.max(on[0], o[0]); a++) m[on[1]][a] = 0;
        for (let b = Math.min(on[1], o[1]); b <= Math.max(on[1], o[1]); b++) m[b][o[0]] = 0;
      }
      on = o;
    }
    return m;
  }
  const YON = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  function suz(m, bas, dur) {
    /* hücre haritasında BFS; dur(x,y) ilk doğru olana kadar */
    const G = m[0].length,
      ge = new Map([[bas[1] * G + bas[0], null]]),
      q = [bas];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (dur && dur(x, y)) {
        const r = [];
        for (let k = y * G + x; k != null; k = ge.get(k)) r.unshift([k % G, (k - (k % G)) / G]);
        return r;
      }
      for (const [a, b] of YON) {
        const X = x + a,
          Y = y + b,
          k = Y * G + X;
        if (m[Y] && m[Y][X] === 0 && !ge.has(k)) {
          ge.set(k, y * G + x);
          q.push([X, Y]);
        }
      }
    }
    return dur ? null : q;
  }
  /* 0/1 haritasını oynanır bölüme çevirir: her hücre 2x2 karo, yukarı gereken yerlere tahta. Çıkmaz yer kalırsa null. */
  function bolumle(ham, J, r, kat, src) {
    if (!Array.isArray(ham) || ham.length < 6 || !Array.isArray(ham[0]) || ham[0].length < 10) return null;
    const Y = ham.length,
      G = ham[0].length,
      m = ham.map((s, y) =>
        Array.from({ length: G }, (_, x) =>
          y && x && y < Y - 1 && x < G - 1 && Array.isArray(s) && N(s[x]) === 0 && s[x] != null ? 0 : 1,
        ),
      );
    let en = [];
    const gor = new Set();
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < G; x++)
        if (!m[y][x] && !gor.has(y * G + x)) {
          const b = suz(m, [x, y]);
          b.forEach(c => gor.add(c[1] * G + c[0]));
          if (b.length > en.length) en = b;
        }
    if (en.length < 35) return null;
    const uz = a => suz(m, a).pop(),
      in_ = ([x, y]) => {
        while (!m[y + 1][x]) y++;
        return [x, y];
      };
    const bh = in_(uz(en[Math.floor(r() * en.length)])),
      sh = in_(uz(bh));
    if (Math.abs(bh[0] - sh[0]) + Math.abs(bh[1] - sh[1]) < 8) return null;
    const R = Array.from({ length: Y * 2 }, (_, y) =>
        Array.from({ length: G * 2 }, (_, x) => (m[y >> 1][x >> 1] ? '#' : '.')),
      ),
      bas = [bh[0] * 2, bh[1] * 2 + 1],
      son = [sh[0] * 2 + 1, sh[1] * 2 + 1];
    let g,
      ileri,
      geri,
      tamam = false;
    const bak = () => {
      g = gez(R, J);
      const a = g.no(...bas),
        z = g.no(...son);
      ileri = yayil(g.kenar, a);
      geri = donenler(g.kenar, z);
      const tut = geri.has(a) ? [...ileri].find(k => !geri.has(k)) : a;
      return tut == null ? null : [tut % (G * 2), Math.floor(tut / (G * 2))];
    };
    for (let i = 0; i < 24; i++) {
      const k = bak();
      if (!k) {
        tamam = true;
        break;
      }
      const iyi = (x, y) =>
        (x === sh[0] && y === sh[1]) || [0, 1].some(a => [0, 1].some(b => geri.has(g.no(x * 2 + a, y * 2 + b))));
      const yol = suz(m, [k[0] >> 1, k[1] >> 1], (x, y) => (x !== k[0] >> 1 || y !== k[1] >> 1) && iyi(x, y));
      if (!yol) return null;
      let ek = 0;
      yol.forEach(([x, y], j) => {
        const s = yol[j + 1];
        if (m[y + 1][x] || (s && s[1] > y)) return;
        const ty = y * 2 + 2,
          tx = x * 2 + (y & 1);
        if (R[ty][tx] === '.') {
          R[ty][tx] = '=';
          ek++;
        }
      });
      if (!ek) {
        /* ince basamak yetmedi: aynı yola ikinci tahtaları da koy */ yol.forEach(([x, y]) => {
          if (!m[y + 1][x] && R[y * 2 + 2][x * 2 + 1 - (y & 1)] === '.' && R[y * 2 + 2][x * 2 + (y & 1)] === '=') {
            R[y * 2 + 2][x * 2 + 1 - (y & 1)] = '=';
            ek++;
          }
        });
        if (!ek) return null;
      }
    }
    if (!tamam) return null;
    /* süs: yalnızca karakterin gerçekten ulaştığı yerlere */
    const W = G * 2,
      yer = [...ileri].map(k => [k % W, Math.floor(k / W)]).filter(([x, y]) => R[y][x] === '.'),
      kul = new Set(),
      uzak = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    const kar = yer.slice();
    for (let i = kar.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [kar[i], kar[j]] = [kar[j], kar[i]];
    }
    const duz = ([x, y], n, h) => {
      for (let a = -n; a <= n; a++) {
        if (R[y + 1][x + a] !== '#') return false;
        for (let b = 0; b < h; b++) if (!R[y - b] || R[y - b][x + a] !== '.') return false;
      }
      return true;
    };
    const sec = (n, ok, ara) => {
      const s = [];
      for (const p of kar) {
        if (s.length >= n) break;
        if (!kul.has(p + '') && uzak(p, bas) > 2 && uzak(p, son) > 2 && ok(p) && s.every(q => uzak(p, q) > ara)) {
          s.push(p);
          kul.add(p + '');
        }
      }
      return s;
    };
    const ek = {},
      dusman = src.ates ? sec(Math.min(1 + kat, 7), p => uzak(p, bas) > 10 && duz(p, 2, 4), 8) : [],
      yok = p => dusman.every(q => uzak(p, q) > 2);
    ek.sandik = sec(1, p => uzak(p, bas) > 12 && duz(p, 1, 2), 0)[0];
    ek.iksir = sec(1, p => yok(p) && uzak(p, bas) > 5, 0);
    const para = sec(10 + Math.min(kat, 6) * 2, () => true, 3);
    ek.fener = sec(3, p => R[p[1] - 1][p[0]] === '.' && uzak(p, bas) > 6, 9).map(([x, y]) => [x, y - 1]);
    if (kat > 1) ek.avci = sec(1, p => uzak(p, bas) > 14, 0)[0];
    const diken = sec(Math.min(kat, 8), p => duz(p, 2, 4) && yok(p) && uzak(p, bas) > 5 && uzak(p, son) > 4, 6);
    for (const [x, y] of diken) R[y][x] = '^';
    if (diken.length) {
      const k = bak();
      if (k || para.some(p => !ileri.has(g.no(...p)))) for (const [x, y] of diken) R[y][x] = '.';
    }
    for (const [x, y] of para) R[y][x] = 'C';
    for (const [x, y] of dusman) R[y][x] = 'E';
    R[bas[1]][bas[0]] = 'P';
    R[son[1]][son[0]] = 'X';
    for (const k in ek) if (!ek[k]) delete ek[k];
    return { rows: R.map(s => s.join('')), ek, bas, son };
  }
  function magara(src, kat, tohum) {
    const J = olc(src),
      G = 24 + Math.min(kat, 6),
      Y = 13;
    let mesaj = '';
    const r = zar(tohum),
      dene = f => {
        for (let i = 0; i < 10; i++) {
          const b = bolumle(f(i), J, r, kat, src);
          if (b) return b;
        }
        return null;
      };
    let b = null;
    if (src.zindan)
      try {
        const q = new Betik(src.zindan);
        b = dene(i => {
          q.rt.rng.seed(tohum + i * 7919);
          return q.cal('dungeon', G, Y, 60);
        });
        if (!b) mesaj = 'Zindan kodunun haritaları buraya sığmadı, bu katı yedek üreticiyle çizdim.';
      } catch (e) {
        mesaj = durdu('zindan', e);
      }
    if (!b) b = dene(() => yedekHarita(G, Y, r)) || { rows: root.KOC.LEVELS.find(l => l.id === 'magara').rows, ek: {} };
    return Object.assign(b, { mesaj, J });
  }

  /* Seçilen bölümün satırları ve ekleri */
  function hazirla(lv, src, d) {
    if (lv.tur === 'magara')
      return magara(src, d.kat || 1, d.tohum == null ? Math.floor(Math.random() * 1e9) : d.tohum);
    if (lv.tur === 'benim') {
      try {
        const s = new Betik(src.final).inst.cls.consts.get('LEVEL');
        if (!Array.isArray(s) || !s.join('').includes('P')) throw new Error('LEVEL içinde P (başlangıç) yok.');
        const w = Math.max(...s.map(x => x.length)),
          rows = s.map(x => x.padEnd(w, '.'));
        GD.level(rows);
        return { rows, ek: {}, mesaj: '' };
      } catch (e) {
        return { rows: lv.rows, ek: {}, mesaj: 'Final kodundaki LEVEL okunamadı, boş bir bölüm açtım. ' + e.message };
      }
    }
    return { rows: lv.rows, ek: lv.ek || {}, mesaj: '' };
  }

  root.OyunEk = { His, Bolum, hazirla, magara, bolumle, yedekHarita, olc, gez, plan, zar };
})(typeof window !== 'undefined' ? window : globalThis);
