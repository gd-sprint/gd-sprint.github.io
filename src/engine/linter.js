/* linter.js — öğrencinin kodunu çalıştırmadan önce denetler; Godot'un derleme hatası vereceği yerleri bulur.
   GD.parse'ın ağacını gezer. Kural: emin olunmayan yerde susulur, geçerli kod asla reddedilmez.
   Üye tablosu Godot 4.7.2'nin extension_api.json dosyasından üretildi (en altta). */
(function (root) {
  'use strict';
  const GD = root.GD,
    { GDError, F, KW } = GD;

  /* ---------- Godot'un kendi isimleri ---------- */
  const KOD = {
    '': 'void',
    V: 'Variant',
    i: 'int',
    f: 'float',
    s: 'String',
    b: 'bool',
    v: 'Vector2',
    n: 'StringName',
    a: 'Array',
    d: 'Dictionary',
    N: 'Node',
    c: 'Color',
  };
  const tablolar = {},
    coz = s => (s in KOD ? KOD[s] : s);
  let API = null;
  function api() {
    if (API) return API;
    const bol = s => (s ? s.split(' ') : []),
      sinif = new Map(),
      tip = new Map();
    const metot = x => {
      const [ad, r] = x.split('/'),
        st = r.endsWith('!'),
        q = st ? r.slice(0, -1) : r;
      let n = 1;
      if (q.length > 1 && /\d/.test(q[1]) && +q[1] > +q[0]) n = 2;
      return [ad, { min: +q[0], max: +q[n - 1], ret: coz(q.slice(n)), st }];
    };
    for (const [veri, m] of [
      [SINIF, sinif],
      [TIP, tip],
    ])
      for (const l of veri.trim().split('\n')) {
        const [ad, ust, p, f, s, k] = l.split('|');
        m.set(ad, {
          ad,
          ust: ust || null,
          p: new Map(
            bol(p).map(x => {
              const [n, t] = x.split('/');
              return [n, coz(t)];
            }),
          ),
          f: new Map(bol(f).map(metot)),
          s: new Set(bol(s)),
          k: new Set(bol(k)),
        });
      }
    return (API = {
      sinif,
      tip,
      islev: new Map(bol(ISLEV).map(metot)),
      yerlesik: new Set(bol(YERLESIK)),
      diger: new Set(bol(DIGER)),
      tekil: new Set(bol(TEKIL)),
      enumlar: new Set(bol(ENUMLAR)),
    });
  }
  const sinifMi = n => api().sinif.has(n) || api().diger.has(n) || (AILE.test(n) && /[a-z]/.test(n));
  const SABIT =
    /^(SIDE|CORNER|VERTICAL|HORIZONTAL|CLOCKWISE|COUNTERCLOCKWISE|INLINE|EULER|KEY|MOUSE|JOY|MIDI|ERR|PROPERTY|METHOD|TYPE|OP|CONNECT)_|^(OK|FAILED|PI|TAU|INF|NAN)$/;
  /* yerleşik sınıfın üyesi: {p: tip} | {f: metot} | {s: 1} | {k: 1}; 'bilinmiyor' ya da undefined */
  function uye(nat, ad) {
    for (let n = nat; n;) {
      const c = api().sinif.get(n);
      if (!c || c.p.has('~')) return 'bilinmiyor';
      if (c.p.has(ad)) return { p: c.p.get(ad) };
      if (c.f.has(ad)) return { f: c.f.get(ad) };
      if (c.s.has(ad)) return { s: 1 };
      if (c.k.has(ad) || (/^[A-Z]+_/.test(ad) && c.k.has(ad.split('_')[0] + '_'))) return { k: 1 };
      const m = /^(set|get|is)_(.+)$/.exec(ad);
      if (m && c.p.has(m[2]))
        return {
          f: { min: m[1] === 'set' ? 1 : 0, max: m[1] === 'set' ? 1 : 0, ret: m[1] === 'set' ? 'void' : c.p.get(m[2]) },
        };
      n = c.ust;
    }
  }
  const atasi = (n, u) => {
    for (; n; n = (api().sinif.get(n) || {}).ust) if (n === u) return true;
    return false;
  };
  /* İsim gerçek Godot'ta var mı? Çalışma anındaki "yok" mesajları bunu sorar. */
  let hepsi = null;
  function gercek(ad) {
    const A = api();
    if (A.islev.has(ad) || A.yerlesik.has(ad) || sinifMi(ad) || A.tekil.has(ad) || A.enumlar.has(ad) || SABIT.test(ad))
      return true;
    if (!hepsi) {
      hepsi = new Set();
      for (const m of [A.sinif, A.tip])
        for (const c of m.values()) for (const x of [c.p, c.f, c.s]) for (const k of x.keys()) hepsi.add(k);
    }
    return hepsi.has(ad);
  }

  /* ---------- yakın isim önerisi ---------- */
  function uzaklik(a, b) {
    const n = a.length,
      m = b.length;
    if (Math.abs(n - m) > 2) return 9;
    let p2 = null,
      p = Array.from({ length: m + 1 }, (_, i) => i);
    for (let i = 1; i <= n; i++) {
      const c = [i];
      for (let j = 1; j <= m; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      }
      p2 = p;
      p = c;
    }
    return p[m];
  }
  const kucult = s => s.toLowerCase().replace(/i̇|ı/g, 'i');
  function yakin(ad, adaylar) {
    let en = null,
      d = 9;
    const k = kucult(ad),
      sinir = ad.length <= 3 ? 1 : 2;
    for (const x of adaylar) {
      if (x === ad) continue;
      const kx = kucult(x),
        u = kx === k ? 0 : uzaklik(k, kx) - (kx[0] === k[0] ? 0.5 : 0);
      if (u < d && u <= sinir && (u < 1 || k.length > 3)) {
        d = u;
        en = x;
      }
    }
    return en;
  }
  /* "print mi demek istedin?" ünlü uyumuyla */
  const mi = s => {
    const u = (s.toLowerCase().match(/[aıoueiöü]/g) || ['i']).pop();
    return (
      s +
      { a: ' mı', 'ı': ' mı', o: ' mu', u: ' mu', e: ' mi', i: ' mi', 'ö': ' mü', 'ü': ' mü' }[u] +
      ' demek istedin?'
    );
  };
  const BASKA = {
    True: 'true',
    TRUE: 'true',
    False: 'false',
    FALSE: 'false',
    None: 'null',
    NULL: 'null',
    Null: 'null',
    nil: 'null',
    this: 'self',
    Self: 'self',
  };
  const ISLEV_BASKA = {
    printf: 'print',
    echo: 'print',
    console: 'print',
    println: 'print',
    input: null,
    length: 'len',
    count: 'len',
    sizeof: 'len',
    random: 'randf',
    rand: 'randi',
    parseInt: 'int',
    toString: 'str',
    string: 'str',
    Str: 'str',
  };
  const TIP_BASKA = {
    string: 'String',
    str: 'String',
    Str: 'String',
    integer: 'int',
    Integer: 'int',
    Int: 'int',
    number: 'int',
    double: 'float',
    Float: 'float',
    real: 'float',
    boolean: 'bool',
    Boolean: 'bool',
    Bool: 'bool',
    list: 'Array',
    List: 'Array',
    array: 'Array',
    dict: 'Dictionary',
    Dict: 'Dictionary',
    dictionary: 'Dictionary',
    vector2: 'Vector2',
    None: 'void',
    Void: 'void',
  };

  /* tipte olmayan metot: başka dillerdeki adından ya da yazım yanlışından öneri çıkarır */
  const METOT_BASKA = {
    Array: {
      length: 'size',
      len: 'size',
      count: 'size',
      push: 'append',
      add: 'append',
      remove: 'erase',
      pop: 'pop_back',
      contains: 'has',
      includes: 'has',
      join: null,
      indexOf: 'find',
    },
    String: {
      size: 'length',
      len: 'length',
      has: 'contains',
      lower: 'to_lower',
      upper: 'to_upper',
      trim: 'strip_edges',
    },
    Dictionary: { length: 'size', contains: 'has', has_key: 'has', items: 'keys', remove: 'erase' },
  };
  for (const t of [BASKA, ISLEV_BASKA, TIP_BASKA, METOT_BASKA, ...Object.values(METOT_BASKA)])
    Object.setPrototypeOf(t, null); /* constructor gibi JS adları öneri sayılmasın */
  function metotMesaj(ad, tip, adaylar) {
    const o =
      (METOT_BASKA[tip] || {})[ad] || yakin(ad, adaylar || (api().tip.has(tip) ? api().tip.get(tip).f.keys() : []));
    return (
      (tip === 'Array'
        ? 'Dizilerde'
        : tip === 'String'
          ? 'Metinlerde'
          : tip === 'Dictionary'
            ? 'Sözlüklerde'
            : tip + ' içinde') +
      ' "' +
      ad +
      '()" yok.' +
      (o ? ' ' + mi(o + '()') : '')
    );
  }

  /* ---------- tipler ----------
   {n: ad, h: kesin mi}. n: yerleşik tip, Godot sınıfı, 'Variant', 'null', 'void' ya da
   '#' öğrencinin sınıfından nesne (c), '@' sınıfın kendisi (c), '@n' yerleşik tip/sınıf adı (ad), '@e' enum. null: bilinmiyor, denetlenmez. */
  const T = (n, h) => ({ n, h: h !== false });
  const VAR = T('Variant', false),
    VARH = T('Variant'),
    INT = T('int'),
    FLO = T('float'),
    STR = T('String'),
    BOOL = T('bool'),
    CALL = T('Callable'),
    SIG = T('Signal'),
    NUL = T('null'),
    VOID = T('void'),
    DIZI = T('Array'),
    SOZLUK = T('Dictionary');
  const SAYI = new Set(['int', 'float']),
    METIN = new Set(['String', 'StringName']);
  const DUZ = new Set([
    'int',
    'float',
    'bool',
    'String',
    'StringName',
    'Vector2',
    'Vector2i',
    'Array',
    'Dictionary',
    'Color',
    'Rect2',
    'Callable',
    'Signal',
  ]);
  const taban = n => (n.startsWith('Array[') ? 'Array' : n.startsWith('Dictionary[') ? 'Dictionary' : n);
  const eleman = n => {
    const m = /^Array\[(.+)\]$/.exec(n);
    return m && m[1];
  };
  const nesne = t => t.n === '#' || api().sinif.has(t.n);
  const gorunen = t => (t.n === '#' ? t.c.ad : t.n === 'null' ? 'null' : t.n);

  /* a op b sonucu: tip | null (bilinmiyor) | false (Godot kabul etmez) */
  function islem(op, a, b) {
    const x = taban(a.n),
      y = taban(b.n);
    if (x === 'Variant' || y === 'Variant') return VAR;
    if (op === '==' || op === '!=') {
      if (x === 'null' || y === 'null') return BOOL;
      if (DUZ.has(x) && DUZ.has(y))
        return x === y || (SAYI.has(x) && SAYI.has(y)) || (METIN.has(x) && METIN.has(y)) ? BOOL : false;
      if ((DUZ.has(x) && nesne(b)) || (DUZ.has(y) && nesne(a))) return false;
      return nesne(a) && nesne(b) ? BOOL : null;
    }
    if (op === 'in' || op === 'not in')
      return DUZ.has(x) && DUZ.has(y)
        ? y === 'Array' || y === 'Dictionary' || (METIN.has(x) && METIN.has(y))
          ? BOOL
          : false
        : null;
    if (op === '%' && METIN.has(x)) return STR;
    if (!DUZ.has(x) || !DUZ.has(y))
      return (nesne(a) && (DUZ.has(y) || nesne(b))) ||
        (nesne(b) && DUZ.has(x)) ||
        ((x === 'null' || y === 'null') && (DUZ.has(x) || DUZ.has(y)))
        ? false
        : null;
    const kars = ['<', '>', '<=', '>='].includes(op);
    if (SAYI.has(x) && SAYI.has(y)) {
      if (kars) return BOOL;
      if (['+', '-', '*', '/', '**'].includes(op)) return x === 'int' && y === 'int' ? INT : FLO;
      return x === 'int' && y === 'int' ? INT : false;
    }
    if (kars) {
      if (x === 'StringName' || y === 'StringName') return x === y ? BOOL : false;
      return (x === y && ['String', 'Vector2', 'Vector2i', 'Array'].includes(x)) ||
        (x === 'bool' && y === 'bool' && op.length === 1)
        ? BOOL
        : false;
    }
    if (METIN.has(x) && METIN.has(y)) return op === '+' ? STR : false;
    if (x === 'Array' && y === 'Array') return op === '+' ? (a.n === b.n ? a : DIZI) : false;
    if (x === 'Vector2' || x === 'Vector2i') {
      if (y === x) return ['+', '-', '*', '/'].includes(op) || (op === '%' && x === 'Vector2i') ? T(x) : false;
      if (SAYI.has(y))
        return op === '*' || op === '/'
          ? T(y === 'float' ? 'Vector2' : x)
          : op === '%' && x === 'Vector2i' && y === 'int'
            ? T(x)
            : false;
      return false;
    }
    if (SAYI.has(x) && (y === 'Vector2' || y === 'Vector2i'))
      return op === '*' ? T(x === 'float' ? 'Vector2' : y) : false;
    if (x === 'Color' || y === 'Color') return null;
    return false;
  }
  /* src tipi hedef tipe verilebilir mi? false: Godot kesinlikle reddeder */
  function uyar(h, s) {
    if (!h || !s || !h.h || !s.h || h.n === 'Variant' || s.n === 'Variant') return true;
    const x = taban(h.n),
      y = taban(s.n);
    if (y === 'null') return !DUZ.has(x);
    if (h.n === '#' || api().sinif.has(h.n)) {
      if (DUZ.has(y)) return false;
      if (h.n === '#' && s.n === '#') return !(h.c.tam && s.c.tam) || h.c.altta(s.c) || s.c.altta(h.c);
      const n = t => (t.n === '#' ? t.c.nat : t.n);
      if ((h.n === '#' && !h.c.tam) || (s.n === '#' && !s.c.tam) || !api().sinif.has(n(h)) || !api().sinif.has(n(s)))
        return true;
      return h.n === '#' ? atasi(h.c.nat, s.n) : atasi(n(s), n(h)) || atasi(n(h), n(s));
    }
    if (!DUZ.has(x)) return true;
    if (nesne(s)) return false;
    if (!DUZ.has(y)) return true;
    const eh = eleman(h.n),
      es = eleman(s.n);
    if (eh && es) return eh === es || !DUZ.has(eh) || !DUZ.has(es);
    const say = z => SAYI.has(z) || z === 'bool';
    return (
      x === y ||
      (say(x) && say(y)) ||
      (METIN.has(x) && METIN.has(y)) ||
      (x.startsWith('Vector2') && y.startsWith('Vector2')) ||
      (x === 'Color' && (METIN.has(y) || y === 'int'))
    );
  }

  /* ---------- sınıf bilgisi ---------- */
  const TUR = {
    var: 'değişken',
    const: 'sabit',
    func: 'fonksiyon',
    signal: 'sinyal',
    enum: 'enum',
    enumv: 'enum değeri',
    class: 'sınıf',
  };
  class Bilgi {
    constructor(D, node, dis) {
      this.node = node;
      this.dis = dis;
      this.ad = node.className || node.name;
      this.uye = new Map();
      this.ust = null;
      this.nat = null;
      this.tam = true;
      this.ic = new Map();
      for (const d of node.decl) if (!this.uye.has(d.ad)) this.uye.set(d.ad, d);
      for (const [n, c] of node.inner) this.ic.set(n, new Bilgi(D, c, this));
    }
    /* ata sınıfı bulur; bulunamazsa hata döndürür */
    bagla(D) {
      const e = this.node.extendsName;
      let h = null;
      if (!e) {
        this.nat = this.dis ? 'RefCounted' : 'Node';
        this.varsayilan = !this.dis;
      } else {
        const c = D.sinifBul(e, this.dis || this, this);
        if (c) this.ust = c;
        else if (api().sinif.has(e)) this.nat = e;
        else {
          this.tam = false;
          if (/^[A-Za-z_]\w*$/.test(e) && !sinifMi(e) && !D.belirsiz) {
            const y = yakin(e, [...D.genel.keys(), ...api().sinif.keys()]);
            h = [
              '"' + e + '" diye bir sınıf yok.' + (y ? ' ' + mi(y) : ' extends satırındaki adı kontrol et.'),
              this.node.extLine || this.node.line,
            ];
          }
        }
      }
      for (const c of this.ic.values()) h = c.bagla(D) || h;
      return h;
    }
    tamamla(g) {
      if (this.bitti) return;
      this.bitti = true;
      if (this.ust) {
        if (g > 40) {
          this.tam = false;
          return;
        }
        this.ust.tamamla(g + 1);
        this.nat = this.ust.nat;
        this.tam = this.tam && this.ust.tam;
      }
      for (const c of this.ic.values()) c.tamamla(0);
    }
    bul(ad) {
      let i = 0;
      for (let c = this; c && i < 40; c = c.ust, i++) if (c.uye.has(ad)) return { c, d: c.uye.get(ad) };
      return null;
    }
    altta(b) {
      let i = 0;
      for (let c = this; c && i < 40; c = c.ust, i++) if (c === b) return true;
      return false;
    }
  }
  const donus = (b, i) =>
    (b || []).some(
      s =>
        s.k === 'Return' ||
        (s.k === 'If' && s.els && s.conds.every(c => donus(c.b)) && donus(s.els)) ||
        (s.k === 'Match' &&
          s.cases.some(c => !c.guard && c.pats.some(p => p.k === 'Wild' || p.k === 'Bind')) &&
          s.cases.every(c => donus(c.b))),
    );
  const degerDoner = b => {
    let v = false;
    const g = x => {
      if (v || !x || typeof x !== 'object' || x instanceof F || x.k === 'Lambda') return;
      if (x.k === 'Return' && x.e) {
        v = true;
        return;
      }
      if (Array.isArray(x)) {
        x.forEach(g);
        return;
      }
      for (const k of ['conds', 'els', 'body', 'cases', 'b']) if (x[k]) g(x[k]);
    };
    g(b);
    return v;
  };

  class Denetci {
    constructor(prog, L) {
      this.h = [];
      this.prog = prog;
      this.genel = new Map();
      this.oto = new Map();
      this.belirsiz = false;
      const S = (L && L.sahne) || {};
      this.ben = new Bilgi(this, prog, null);
      if (prog.className) this.genel.set(prog.className, this.ben);
      const dis = [];
      for (const [ad, s] of Object.entries(S.siniflar || {})) {
        const b = dis[dis.push(this.oku(s)) - 1];
        if (b) this.genel.set(b.node.className || ad, b);
      }
      for (const [ad, s] of Object.entries(S.autoload || {})) {
        const b = s === '@' ? this.ben : dis[dis.push(this.oku(s)) - 1];
        this.oto.set(ad, b);
      }
      for (const b of dis)
        if (b) {
          b.bagla(this);
        }
      const e = this.ben.bagla(this);
      if (e) this.hata(e[0], e[1]);
      this.ben.tamamla(0);
      for (const b of dis) if (b) b.tamamla(0);
      this.atanan = new Set();
      const g = x => {
        if (!x || typeof x !== 'object' || x instanceof F) return;
        if (x instanceof Map) x = [...x.values()];
        if (Array.isArray(x)) {
          for (const y of x) g(y);
          return;
        }
        if (x.k === 'Assign') {
          if (x.target.k === 'Id') this.atanan.add(x.target.name);
          else if (x.target.k === 'Attr') this.atanan.add(x.target.name);
        }
        for (const k in x) if (typeof x[k] === 'object') g(x[k]);
      };
      g([prog.vars, prog.funcs, prog.inner]);
      this.tipler = new Map();
    }
    oku(s) {
      try {
        return new Bilgi(this, GD.parse(s), null);
      } catch (e) {
        return null;
      }
    }
    hata(m, line) {
      this.h.push(new GDError(m, line));
    }
    sinifBul(ad, c, haric) {
      const [bas, ...r] = ad.split('.');
      let b = null;
      for (let k = c; k && !b; k = k.dis)
        for (let u = k, i = 0; u && !b && i < 40; u = u.ust, i++)
          if (u.ic.has(bas) && u.ic.get(bas) !== haric) b = u.ic.get(bas);
      b = b || this.genel.get(bas) || null;
      for (const x of r) b = b && b.ic.get(x);
      return b || null;
    }

    /* yazılı tip adı -> tip; bilinmeyen isimse hata */
    tip(ad, c, line) {
      if (!ad) return VAR;
      const m = /^(Array|Dictionary)\[(.+)\]$/.exec(ad);
      if (m) {
        for (const x of m[2].split(/, (?![^[]*\])/)) this.tip(x, c, line);
        return T(ad === 'Array[Variant]' ? 'Array' : ad);
      }
      if (ad === 'void') return VOID;
      if (ad === 'Variant') return VARH;
      if (DUZ.has(ad)) return T(ad);
      if (api().yerlesik.has(ad)) return null;
      const s = this.sinifBul(ad, c);
      if (s) return { n: '#', c: s, h: true };
      if (api().sinif.has(ad)) return T(ad);
      if (sinifMi(ad) || api().enumlar.has(ad) || ad.includes('.')) return null;
      for (let k = c; k; k = k.dis) {
        const b = k.bul(ad);
        if (b) {
          if (b.d.tur === 'enum' || b.d.tur === 'const') return null;
          this.hata('"' + ad + '" bir ' + TUR[b.d.tur] + ', tip olarak kullanılamaz.', line);
          return null;
        }
        if (!k.tam) return null;
        const u = uye(k.nat, ad);
        if (u) return null;
      }
      const y =
        TIP_BASKA[ad] || yakin(ad, [...DUZ, 'void', ...this.genel.keys(), ...this.icAdlar(c), ...api().sinif.keys()]);
      this.hata('"' + ad + '" diye bir tip yok.' + (y ? ' ' + mi(y) : ''), line);
      return null;
    }
    icAdlar(c) {
      const r = [];
      for (let k = c; k; k = k.dis) r.push(...k.ic.keys());
      return r;
    }

    /* ---------- sınıf ---------- */
    sinif(c) {
      const N = c.node,
        ilk = new Map();
      for (const d of N.decl) {
        const o = ilk.get(d.ad);
        if (o)
          this.hata(
            o.tur === d.tur
              ? '"' +
                  d.ad +
                  '" ' +
                  (d.tur === 'func' ? 'fonksiyonu' : d.tur === 'var' ? 'değişkeni' : 'adı') +
                  ' iki kez tanımlanmış (ilki ' +
                  o.line +
                  '. satırda). Birini sil ya da adını değiştir.'
              : '"' + d.ad + '" adı ' + o.line + '. satırda bir ' + TUR[o.tur] + ' için kullanılmış. Başka bir ad seç.',
            d.line,
          );
        else ilk.set(d.ad, d);
        if (d.tur !== 'func') {
          if (d.tur !== 'enumv' && api().yerlesik.has(d.ad))
            this.hata('"' + d.ad + '" Godot\'un hazır tiplerinden birinin adı. Başka bir ad seç.', d.line);
          else if (d.tur !== 'enumv' && api().sinif.has(d.ad))
            this.hata('"' + d.ad + '" Godot\'un hazır sınıflarından birinin adı. Başka bir ad seç.', d.line);
          else if (d.tur !== 'class' && !c.varsayilan && c.tam) {
            const u = uye(c.nat, d.ad);
            if (u && (u.p || u.s))
              this.hata(
                '"' +
                  d.ad +
                  '" zaten ' +
                  c.nat +
                  ' içinde hazır var. ' +
                  (u.p && d.tur === 'var'
                    ? 'Yeniden tanımlama; doğrudan ' + d.ad + ' = ... diye kullan ya da başka bir ad seç.'
                    : 'Başka bir ad seç.'),
                d.line,
              );
          }
        }
        const b = c.ust && c.ust.bul(d.ad);
        if (b && !(d.tur === 'func' && b.d.tur === 'func') && d.tur !== 'enumv')
          this.hata(
            '"' + d.ad + '" zaten üst sınıf ' + b.c.ad + ' içinde var. Yeniden tanımlamadan kullanabilirsin.',
            d.line,
          );
        if (d.tur === 'enum' || d.tur === 'enumv') {
          const it = d.tur === 'enum' ? d.x.items : [d.x],
            g = new Set();
          for (const i of it) {
            if (g.has(i.name)) this.hata('"' + i.name + '" bu enum içinde iki kez var.', d.line);
            g.add(i.name);
            if (i.e && i.e.k === 'Lit' && typeof i.e.v !== 'number')
              this.hata('enum değerleri sadece tam sayı olabilir.', d.line);
          }
        }
      }
      this.c = c;
      this.fn = null;
      this.st = false;
      this.sc = null;
      this.dongu = false;
      for (const d of N.decl)
        if (d.tur === 'signal') {
          const g = new Set();
          for (const p of d.x) {
            if (p.def) this.hata('Signal parametrelerinin varsayılan değeri olamaz.', d.line);
            if (g.has(p.name)) this.hata('"' + p.name + '" parametresi iki kez yazılmış.', d.line);
            g.add(p.name);
            if (p.type) this.tip(p.tam || p.type, c, d.line);
          }
        }
      for (const k of N.consts) this.sabit(k, c);
      for (const v of N.vars) {
        this.st = !!v.static;
        const t = v.type ? this.tip(v.tam || v.type, c, v.line) : null;
        if (v.exp && !v.type && !v.expr)
          this.hata(
            '@export hangi tipte bir değer bekleyeceğini bilmeli. Tip yaz (@export var ' +
              v.name +
              ': int) ya da başlangıç değeri ver.',
            v.line,
          );
        const dugum = !c.tam || atasi(c.nat, 'Node');
        if (v.onready && !dugum) this.hata("@onready sadece Node'dan türeyen sınıflarda çalışır.", v.line);
        if (v.expr) {
          const e = this.ata(v, t, v.name);
          void e;
          let k = v.expr;
          while (k.k === 'As') k = k.e;
          if (!v.onready && !v.static && dugum && (k.k === 'Node' || (k.k === 'CallN' && k.name === 'get_node')))
            this.hata(
              "Node'lar oyun başlarken henüz hazır değil. Başına @onready koy: @onready var " + v.name + ' = ...',
              v.line,
            );
        }
        for (const w of ['set', 'get']) {
          const f = v[w];
          if (!f) continue;
          if (typeof f === 'string') {
            const b = c.bul(f);
            if (!b || b.d.tur !== 'func') {
              if (c.tam && !uye(c.nat, f))
                this.hata(
                  '"' +
                    f +
                    '" fonksiyonu bulunamadı. ' +
                    (w === 'set' ? 'func ' + f + '(deger):' : 'func ' + f + '():') +
                    ' diye tanımla.',
                  v.line,
                );
            } else if (w === 'set' && b.d.x.params.length !== 1)
              this.hata('set için kullanılan "' + f + '" tek parametre almalı.', v.line);
            continue;
          }
          this.islev(
            Object.assign(
              Object.create(f),
              w === 'get'
                ? { ret: v.type, tam: v.tam }
                : {
                    params: f.params.map(p => (p.type ? p : Object.assign({}, p, { type: v.type, tam: v.tam }))),
                    serbest: true,
                  },
            ),
            c,
            !!v.static,
          );
        }
      }
      this.st = false;
      /* var a = a */
      const kendi = (e, ad) =>
        !!e &&
        (e.k === 'Id'
          ? e.name === ad
          : e.k === 'Bin' || e.k === 'And' || e.k === 'Or'
            ? kendi(e.l, ad) || kendi(e.r, ad)
            : e.k === 'Neg' || e.k === 'Not'
              ? kendi(e.e, ad)
              : e.k === 'Arr' && e.items.some(x => kendi(x, ad)));
      for (const x of [...N.consts, ...N.vars])
        if (kendi(x.expr, x.name))
          this.hata(
            '"' + x.name + '" kendi değerini tanımlarken kullanılıyor. Henüz bir değeri yok; başka bir değer ver.',
            x.line,
          );
      for (const f of N.funcs.values()) {
        this.imza(f, c);
        this.islev(f, c, !!f.static);
      }
      for (const k of c.ic.values()) this.sinif(k);
    }
    /* üst sınıftaki fonksiyonun imzasıyla uyum */
    imza(f, c) {
      const n = f.params.length,
        min = f.params.filter(p => !p.def).length,
        b = c.ust && c.ust.bul(f.name);
      if (f.name === '_init') {
        if (f.ret && f.ret !== 'void') this.hata('_init değer döndüremez; "-> ' + f.ret + '" kısmını sil.', f.line);
        return;
      }
      if (b) {
        if (b.d.tur !== 'func' || !b.d.x) return;
        const u = b.d.x,
          um = u.params.filter(p => !p.def).length;
        if (n < u.params.length || min > um || !!u.static !== !!f.static) {
          this.hata(
            '"' +
              f.name +
              '" üst sınıf ' +
              b.c.ad +
              ' içinde ' +
              (u.static && !f.static
                ? 'static tanımlı; burada da static olmalı.'
                : u.params.length +
                  ' parametre alıyor; burada da aynı parametreleri yaz: func ' +
                  f.name +
                  '(' +
                  u.params.map(p => p.name).join(', ') +
                  ')'),
            f.line,
          );
          return;
        }
        u.params.forEach((p, i) => {
          const q = f.params[i];
          if (p.type && q.type && DUZ.has(taban(p.type)) && DUZ.has(taban(q.type)) && taban(p.type) !== taban(q.type))
            this.hata('"' + q.name + '" üst sınıfta ' + p.type + ' tipinde; burada ' + q.type + ' olamaz.', f.line);
        });
        if (
          u.ret &&
          f.ret &&
          u.ret !== f.ret &&
          (u.ret === 'void' ||
            f.ret === 'void' ||
            (DUZ.has(taban(u.ret)) && DUZ.has(taban(f.ret)) && taban(u.ret) !== taban(f.ret)))
        )
          this.hata('"' + f.name + '" üst sınıfta ' + u.ret + ' döndürüyor; burada ' + f.ret + ' olamaz.', f.line);
        return;
      }
      if (!c.tam) return;
      const u = uye(c.nat, f.name);
      if (!u || u === 'bilinmiyor' || !u.f || (c.varsayilan && f.name[0] !== '_')) return;
      if (f.name[0] !== '_') {
        this.hata(
          '"' + f.name + '" zaten ' + c.nat + ' içinde hazır bir fonksiyon. Kendi fonksiyonuna başka bir ad ver.',
          f.line,
        );
        return;
      }
      const PAR = {
        _process: 'delta',
        _physics_process: 'delta',
        _input: 'event',
        _unhandled_input: 'event',
        _unhandled_key_input: 'event',
        _gui_input: 'event',
      }[f.name];
      if (n < u.f.max || min > u.f.max) {
        this.hata(
          'Godot ' +
            f.name +
            ' fonksiyonunu ' +
            (PAR
              ? 'tek parametreyle çağırır. func ' + f.name + '(' + PAR + '): yaz.'
              : 'parametresiz çağırır. func ' + f.name + '(): yaz.'),
          f.line,
        );
        return;
      }
      if (PAR === 'delta' && f.params[0].type && DUZ.has(f.params[0].type) && f.params[0].type !== 'float')
        this.hata("delta bir float'tır: func " + f.name + '(delta: float):', f.line);
      if (PAR === 'event' && f.params[0].type && !['InputEvent', 'Variant'].includes(f.params[0].type))
        this.hata(
          'Buraya her tür olay gelir: func ' +
            f.name +
            '(event: InputEvent): yaz, içeride "if event is ' +
            f.params[0].type +
            ':" ile ayır.',
          f.line,
        );
      if (f.ret && f.ret !== 'void')
        this.hata(f.name + ' değer döndürmez; "-> ' + f.ret + '" yerine "-> void" yaz.', f.line);
    }
    /* fonksiyonun etkin dönüş tipi: yazılmamışsa üst sınıftakini alır */
    donusTipi(f, c) {
      if (f.ret) return [f.tam || f.ret, c];
      if (!c || f.name === 'lambda') return [null, c];
      const b = c.ust && c.ust.bul(f.name);
      if (b && b.d.tur === 'func' && b.d.x) return this.donusTipi(b.d.x, b.c);
      if (!b && c.tam && f.name && f.name[0] === '_' && c.node.funcs.get(f.name) === f) {
        const u = uye(c.nat, f.name);
        if (u && u.f && u.f.ret === 'void') return ['void', c];
      }
      return [null, c];
    }

    /* ---------- fonksiyon ve bloklar ---------- */
    islev(f, c, st, lambda) {
      const eski = [this.fn, this.st, this.sc, this.dongu, this.c];
      this.c = c;
      this.st = st;
      const [ra, rc] = lambda ? [f.tam || f.ret, c] : this.donusTipi(f, c),
        D = { f, ret: ra ? this.tip(ra, rc, f.line) : VAR, yazili: ra };
      this.fn = D;
      this.dongu = false;
      this.sc = { m: new Map(), p: lambda ? eski[2] : null };
      const g = new Set();
      let ops = false;
      for (const p of f.params) {
        if (g.has(p.name)) this.hata('"' + p.name + '" parametresi iki kez yazılmış.', p.line);
        g.add(p.name);
        if (p.type === 'void')
          this.hata(
            'Parametre void olamaz; void sadece "değer döndürmez" demektir. Tipi sil ya da gerçek tipini yaz.',
            p.line,
          );
        if (p.def) ops = true;
        else if (ops)
          this.hata(
            'Varsayılan değeri olan parametreler en sonda olmalı; "' + p.name + '" onlardan önce gelmeli.',
            p.line,
          );
        let t = p.type ? this.tip(p.tam || p.type, c, p.line) : VAR;
        if (p.def) {
          const e = this.ata(
            { expr: p.def, infer: p.infer, line: p.line, name: p.name, par: true },
            p.type ? t : null,
            p.name,
          );
          if (!p.type) t = p.infer ? e : e && T(e.n, false);
          if (t && t.n === '#') t = null;
        }
        this.sc.m.set(p.name, { k: 'par', t: t || null });
      }
      this.sonra = null;
      if (!lambda) this.fnGovde = f.body;
      this.blok(f.body);
      if (D.yazili && ra !== 'void' && !f.soyut && !donus(f.body) && f.name !== '_init') {
        const v = degerDoner(f.body);
        this.hata(
          v
            ? '"' +
                f.name +
                '" ' +
                ra +
                " döndürmeli ama bazı yollarda return'e ulaşılmıyor. Fonksiyonun sonuna da bir return ekle."
            : '"' + f.name + '" ' + ra + ' döndüreceğini söylüyor ama içinde return ile verilen bir değer yok.',
          f.line,
        );
      }
      [this.fn, this.st, this.sc, this.dongu, this.c] = eski;
    }
    blok(b, sc) {
      const e = this.sc;
      this.sc = sc || { m: new Map(), p: e };
      for (const s of b) this.cumle(s);
      this.sc = e;
    }
    yerel(ad) {
      for (let s = this.sc; s; s = s.p) {
        const v = s.m.get(ad);
        if (v) return v;
      }
      return null;
    }
    tanimla(ad, k, t, line, sc) {
      const o = this.yerel(ad);
      if (o && !(sc && sc.m.has(ad)))
        this.hata(
          '"' +
            ad +
            '" bu fonksiyonda zaten var' +
            (o.k === 'par' ? ' (parametre)' : o.k === 'for' ? ' (for döngüsünün değişkeni)' : '') +
            '. ' +
            (k === 'var'
              ? "Yeni değer vermek için başındaki var'ı sil; ayrı bir değişken istiyorsan başka ad seç."
              : 'Başka bir ad seç.'),
          line,
        );
      (sc || this.sc).m.set(ad, { k, t, line });
    }
    cumle(s) {
      switch (s.k) {
        case 'Expr':
          this.ifade(s.e, false);
          return;
        case 'Var': {
          const t = s.type ? this.tip(s.tam || s.type, this.c, s.line) : null;
          const e = s.expr ? this.ata(s, t, s.name) : null;
          this.tanimla(s.name, 'var', s.type ? t : s.expr ? (s.infer ? e : e && this.zayif(e, s.name)) : VAR, s.line);
          return;
        }
        case 'Const':
          this.tanimla(s.name, 'const', this.sabit(s, this.c), s.line);
          return;
        case 'Assign':
          this.atama(s);
          return;
        case 'If':
          for (const c of s.conds) {
            this.ifade(c.c);
            this.blok(c.b);
          }
          if (s.els) this.blok(s.els);
          return;
        case 'While': {
          this.ifade(s.c);
          const d = this.dongu;
          this.dongu = true;
          this.blok(s.body);
          this.dongu = d;
          return;
        }
        case 'For': {
          const it = this.ifade(s.it);
          let t = null;
          if (it) {
            const n = taban(it.n);
            if (it.h && n === 'bool')
              this.hata('for ile bool üzerinde dönülemez; bir sayı, dizi ya da metin ver.', s.line);
            t =
              it.n === 'Variant' || !it.h
                ? VAR
                : eleman(it.n)
                  ? this.tipSessiz(eleman(it.n))
                  : n === 'Array'
                    ? VAR
                    : it.n === 'Dictionary'
                      ? VAR
                      : n === 'int'
                        ? INT
                        : n === 'String'
                          ? STR
                          : null;
            if (s.it.k === 'CallN' && s.it.name === 'range') t = INT;
          }
          if (s.tam) t = this.tip(s.tam, this.c, s.line);
          const sc = { m: new Map(), p: this.sc };
          this.tanimla(s.name, 'for', t, s.line);
          this.sc.m.delete(s.name);
          sc.m.set(s.name, { k: 'for', t });
          const d = this.dongu;
          this.dongu = true;
          this.blok(s.body, sc);
          this.dongu = d;
          return;
        }
        case 'Match': {
          this.ifade(s.e);
          for (const c of s.cases) {
            const sc = { m: new Map(), p: this.sc },
              ad = new Set(),
              e = this.sc;
            this.cok = c.pats.length > 1;
            for (const p of c.pats) this.kalip(p, sc, ad);
            this.sc = sc;
            if (c.guard) this.ifade(c.guard);
            this.sc = e;
            this.blok(c.b, sc);
          }
          return;
        }
        case 'Return': {
          const D = this.fn,
            r = D.ret,
            v = D.yazili === 'void' || (D.f.name === '_init' && !D.f.acc);
          if (s.e) {
            const cagri = v && ['CallN', 'CallM'].includes(s.e.k),
              e = this.ifade(s.e, !cagri);
            if (v && !D.f.serbest && !(cagri && D.f.name !== '_init'))
              this.hata(
                D.f.name === '_init'
                  ? '_init değer döndüremez; sadece "return" yaz ya da satırı sil.'
                  : D.f.ret
                    ? '"' +
                      D.f.name +
                      '" void yazıyor, yani değer döndürmez. "-> void" yerine döndürdüğün tipi yaz ya da return\'ün yanındaki değeri sil.'
                    : D.f.name + " değer döndürmez; return'ün yanındaki değeri sil.",
                s.line,
              );
            else if (!v && D.yazili && r) this.uygun(r, e, s.e, s.line, 'return', D);
          } else if (D.yazili && !v && r && DUZ.has(taban(r.n)))
            this.hata('"' + D.f.name + '" ' + gorunen(r) + " döndürmeli; return'ün yanına bir değer yaz.", s.line);
          return;
        }
        case 'Break':
        case 'Continue':
          if (!this.dongu)
            this.hata(s.k.toLowerCase() + ' sadece bir for ya da while döngüsünün içinde kullanılabilir.', s.line);
      }
    }
    tipSessiz(ad) {
      const h = this.h;
      this.h = [];
      const t = this.tip(ad, this.c, 0);
      this.h = h;
      return t;
    }
    /* var x = 5: tip bilinir ama kesin değildir; değişken yeniden atanıyorsa hiçbir şey bilinmez */
    zayif(e, ad) {
      return this.atanan.has(ad) || !e || e.n === 'null' || e.n[0] === '@' ? VAR : Object.assign({}, e, { h: false });
    }
    kalip(p, sc, ad) {
      switch (p.k) {
        case 'Bind':
          if (this.cok) this.hata('Aynı satırda birden çok kalıp varken var kullanılamaz.', p.line);
          if (ad.has(p.name)) this.hata('"' + p.name + '" bu kalıpta iki kez kullanılmış.', p.line);
          else {
            this.tanimla(p.name, 'bind', VAR, p.line);
            this.sc.m.delete(p.name);
          }
          ad.add(p.name);
          sc.m.set(p.name, { k: 'bind', t: VAR });
          return;
        case 'Val':
          this.ifade(p.e);
          return;
        case 'ArrPat':
          p.items.forEach(x => this.kalip(x, sc, ad));
          return;
        case 'DictPat':
          for (const [k, v] of p.ents) {
            this.ifade(k);
            if (v) this.kalip(v, sc, ad);
          }
      }
    }
    /* and/or için: tip biliniyor mu? v == 2 ve not v içindeki değişkene bakılır */
    belli(e, t) {
      return (
        t.n !== 'Variant' ||
        (e.k === 'Bin'
          ? this.belli(e.l, this.ifade(e.l)) && this.belli(e.r, this.ifade(e.r))
          : e.k === 'Not' && this.belli(e.e, this.ifade(e.e)))
      );
    }
    /* var/parametre başlangıç değeri: denetler, değerin tipini döndürür */
    ata(s, t, ad) {
      const e = this.ifade(s.expr);
      if (s.infer) {
        if (e && e.n === 'null') {
          this.hata(
            'null bir tip belirtmez, ":=" burada çalışmaz. "' +
              ad +
              ': Tip = null" diye tipini yaz ya da sadece "=" kullan.',
            s.line,
          );
          return null;
        }
        if (e && (e.n === 'Variant' || !e.h)) {
          this.hata(
            '":=" sağ taraftaki değerin tipini anlayamıyor. Tipi kendin yaz (' +
              (s.par ? '' : 'var ') +
              ad +
              ': int = ...) ya da sadece "=" kullan.',
            s.line,
          );
          return null;
        }
        return e;
      }
      if (t) this.uygun(t, e, s.expr, s.line, 'var', ad);
      return e;
    }
    sabit(k, c) {
      const t = k.type ? this.tip(k.tam || k.type, c, k.line) : null,
        n = this.h.length,
        e = this.ifade(k.expr);
      if (t) this.uygun(t, e, k.expr, k.line, 'var', k.name);
      if (this.h.length === n && this.degisken(k.expr))
        this.hata(
          'const değeri kod çalışmadan önce belli olmalı; burada çalışınca hesaplanan bir şey var. const yerine var kullan.',
          k.line,
        );
      return t || (e && e.n !== 'null' ? e : null);
    }
    /* const olamayacağı kesin olan ifade */
    degisken(e) {
      if (!e) return false;
      const d = x => this.degisken(x);
      switch (e.k) {
        case 'Id': {
          const y = this.yerel(e.name);
          if (y) return y.k !== 'const';
          const b = this.c.bul(e.name);
          return !!b && (b.d.tur === 'var' || b.d.tur === 'signal');
        }
        case 'Arr':
          return e.items.some(d);
        case 'Dict':
          return e.ents.some(([k, v]) => d(k) || d(v));
        case 'Bin':
        case 'And':
        case 'Or':
          return d(e.l) || d(e.r);
        case 'Not':
        case 'Neg':
        case 'BNot':
        case 'As':
          return d(e.e);
        case 'Tern':
          return d(e.a) || d(e.b) || d(e.c);
        case 'Lambda':
        case 'Node':
        case 'Await':
        case 'Self':
          return true;
        case 'CallN':
          return (
            !!this.c.bul(e.name) ||
            /^(rand|str$|len$|range$|load$|get_|var_to|type_exists)/.test(e.name) ||
            e.args.some(d)
          );
        case 'CallM':
          return (
            e.name === 'new' ||
            (e.obj.k !== 'Id' && e.obj.k !== 'Attr') ||
            !!(e.obj.k === 'Id' && this.c.bul(e.obj.name) && this.c.bul(e.obj.name).d.tur === 'const')
          );
      }
      return false;
    }
    /* hedef tip ile değerin tipi uyuşuyor mu */
    uygun(t, e, x, line, tur, ek) {
      if (!t || !e) return;
      const el = eleman(t.n);
      if (el && x.k === 'Arr') {
        const et = this.tipSessiz(el);
        for (const i of x.items) {
          const it = this.tipi.get(i);
          if (it && !uyar(et, it)) {
            this.hata('Bu dizi sadece ' + el + ' alır; içinde ' + gorunen(it) + ' var.', i.line || line);
            return;
          }
        }
        return;
      }
      if (uyar(t, e)) return;
      const a = gorunen(t),
        b = gorunen(e),
        nasil =
          e.n === 'null'
            ? ''
            : a === 'String'
              ? ' Metne çevirmek için str(...) kullan.'
              : a === 'int' && b === 'String'
                ? x.k === 'Lit' && /^-?\d+$/.test(x.v)
                  ? ' Tırnakları kaldır.'
                  : ' Sayıya çevirmek için int(...) kullan.'
                : a === 'float' && b === 'String'
                  ? ' Sayıya çevirmek için float(...) kullan.'
                  : '';
      this.hata(
        tur === 'return'
          ? '"' + ek.f.name + '" ' + a + ' döndüreceğini söylüyor ama burada ' + b + ' dönüyor.' + nasil
          : tur === 'arg'
            ? ek + ' ' + a + ' olmalı, sen ' + b + ' verdin.' + nasil
            : '"' + ek + '" ' + a + ' tipinde; ona ' + b + ' verilemez.' + nasil,
        line,
      );
    }
    atama(s) {
      const t = s.target;
      let h = null;
      if (t.k === 'Id') {
        const y = this.yerel(t.name);
        if (y) {
          if (y.k === 'const') this.sabitHata(t.name, s.line);
          h = y.t;
        } else {
          const b = this.c.bul(t.name);
          if (b && b.d.tur !== 'var') {
            if (b.d.tur === 'const' || b.d.tur === 'enumv') this.sabitHata(t.name, s.line);
            else this.hata('"' + t.name + '" bir ' + TUR[b.d.tur] + '; ona değer atanamaz.', s.line);
          } else h = this.kimlik(t, true);
        }
      } else {
        h = this.ifade(t);
        let k = t;
        while (k.k === 'Attr' || k.k === 'Idx') k = k.obj;
        if (k.k === 'Id') {
          const y = this.yerel(k.name),
            b = !y && this.c.bul(k.name),
            c = y ? y.k === 'const' && y.t : b && b.d.tur === 'const' && this.uyeTipi(b);
          if (c && DUZ.has(taban(c.n)))
            this.hata(
              '"' + k.name + '" bir sabit (const); içindeki değerler de değiştirilemez. Değişecekse var ile tanımla.',
              s.line,
            );
          else if (b && b.d.tur === 'enum') this.hata('enum değerleri değiştirilemez.', s.line);
        }
        if (k.k === 'Self' && t.k === 'Attr' && t.obj === k) {
          const b = this.c.bul(t.name);
          if (b && (b.d.tur === 'const' || b.d.tur === 'enumv')) this.sabitHata(t.name, s.line);
        }
      }
      const e = this.ifade(s.e);
      if (!h || !e) return;
      if (s.op !== '=') {
        if (h.h && e.h) this.ikili(s.op.slice(0, -1), h, e, s.line, s.e);
        return;
      }
      if (h.h) this.uygun(h, e, s.e, s.line, 'var', t.k === 'Idx' ? 'Dizinin elemanı' : t.name);
    }
    sabitHata(ad, line) {
      this.hata('"' + ad + '" bir sabit (const), değeri değiştirilemez. Değişecekse var ile tanımla.', line);
    }

    /* ---------- ifadeler: tipi döndürür ---------- */
    ifade(e, deger) {
      const t = this.ifade_(e, deger !== false);
      this.tipi.set(e, t);
      return t;
    }
    ifade_(e, deger) {
      switch (e.k) {
        case 'Lit':
          return e.v === null
            ? NUL
            : typeof e.v === 'boolean'
              ? BOOL
              : typeof e.v === 'number'
                ? INT
                : typeof e.v === 'string'
                  ? STR
                  : e.v instanceof F
                    ? FLO
                    : null;
        case 'Id': {
          const s = this.sahip;
          this.sahip = false;
          const t = this.kimlik(e);
          if (t && t.n === '@n' && !s && api().yerlesik.has(t.ad)) {
            this.hata(
              '"' +
                t.ad +
                '" bir tip adı, tek başına değer olamaz. ' +
                (t.ad === 'Vector2'
                  ? 'Vector2(x, y) gibi yaz.'
                  : t.ad + '(...) ile çevirebilir ya da bir değer yazabilirsin.'),
              e.line,
            );
            return null;
          }
          return t;
        }
        case 'Self':
          if (this.st) {
            this.hata('static fonksiyonda self yoktur; static bir nesneye ait değildir.', e.line);
            return null;
          }
          return { n: '#', c: this.c, h: true };
        case 'Node':
          if (this.st) this.hata('static fonksiyonda $ kullanılamaz.', e.line);
          else if (this.c.tam && !atasi(this.c.nat, 'Node'))
            this.hata("$ sadece Node'dan türeyen sınıflarda çalışır.", e.line);
          return T('Node');
        case 'Arr':
          e.items.forEach(x => this.ifade(x));
          return DIZI;
        case 'Dict': {
          const g = new Set();
          for (const [k, v] of e.ents) {
            this.ifade(k);
            this.ifade(v);
            if (k.k === 'Lit') {
              const a = typeof k.v + (k.v instanceof F ? k.v.v : k.v);
              if (g.has(a)) this.hata('Sözlükte ' + GD.gstr(k.v, true) + ' anahtarı iki kez var.', k.line || e.line);
              g.add(a);
            }
          }
          return SOZLUK;
        }
        case 'Bin': {
          const a = this.ifade(e.l),
            b = this.ifade(e.r);
          return a && b ? this.ikili(e.op, a, b, e.line, e.r, e.l) : null;
        }
        case 'And':
        case 'Or': {
          const a = this.ifade(e.l),
            b = this.ifade(e.r);
          return a && b ? (this.belli(e.l, a) && this.belli(e.r, b) ? BOOL : VAR) : null;
        } /* başlangıç değerinden bilinen tip yeter, parametre yetmez */
        case 'Not': {
          const a = this.ifade(e.e);
          return a ? (a.h && a.n !== 'Variant' ? BOOL : VAR) : null;
        }
        case 'Neg':
        case 'BNot': {
          const a = this.ifade(e.e);
          if (!a) return null;
          if (!a.h || a.n === 'Variant') return VAR;
          if (
            ['String', 'bool', 'Array', 'Dictionary', 'null'].includes(taban(a.n)) ||
            (e.k === 'BNot' && a.n === 'float')
          ) {
            this.hata(gorunen(a) + ' önüne "' + (e.k === 'Neg' ? '-' : '~') + '" konamaz.', e.line);
            return null;
          }
          return SAYI.has(a.n) ? a : null;
        }
        case 'Tern': {
          this.ifade(e.c);
          const a = this.ifade(e.a),
            b = this.ifade(e.b);
          if (!a || !b) return null;
          if (!a.h || !b.h) return VAR;
          if (a.n === b.n && a.c === b.c) return a.n[0] === '@' ? null : a;
          return (a.n === 'null' && !DUZ.has(taban(b.n))) ||
            (b.n === 'null' && !DUZ.has(taban(a.n))) ||
            (!DUZ.has(taban(a.n)) && a.n !== 'null') ||
            (!DUZ.has(taban(b.n)) && b.n !== 'null') ||
            taban(a.n) === taban(b.n)
            ? null
            : VARH;
        }
        case 'Lambda':
          this.islev(e.fn, this.c, this.st, true);
          return CALL;
        case 'Is':
          this.ifade(e.e);
          this.tip(e.tam || e.ty, this.c, e.line);
          return BOOL;
        case 'As':
          {
            const a = this.ifade(e.e),
              y = e.tam || e.ty;
            if (a && a.h && a.n === 'String' && ['int', 'float', 'bool', 'Vector2', 'Vector2i'].includes(y))
              this.hata(a.n + ' tipi as ile ' + y + ' yapılamaz. ' + y + '(...) ile çevir.', e.line);
          }
          return this.tip(e.tam || e.ty, this.c, e.line);
        case 'Await': {
          this.bekle = true;
          const t = this.ifade(e.e, false);
          this.bekle = false;
          return t && (t.n === 'Signal' || t.n === 'void') ? VAR : t;
        }
        case 'Attr':
          return this.ozellik(e);
        case 'Idx': {
          const o = this.ifade(e.obj),
            i = this.ifade(e.i);
          if (!o) return null;
          if (!o.h || o.n === 'Variant') return VAR;
          const n = taban(o.n);
          if (['int', 'float', 'bool'].includes(n)) {
            this.hata(n + ' tipinde bir değerin [ ] ile elemanı alınamaz.', e.line);
            return null;
          }
          if (i && i.h && i.n === 'String' && (n === 'Array' || n === 'String')) {
            this.hata((n === 'Array' ? 'Dizinin' : 'Metnin') + ' sıra numarası sayı olmalı, metin olamaz.', e.line);
            return null;
          }
          const el = eleman(o.n);
          return el
            ? this.tipSessiz(el)
            : this.sabitKok(e.obj)
              ? null
              : n === 'Array' || o.n === 'Dictionary'
                ? VAR
                : n === 'String'
                  ? STR
                  : null;
        }
        case 'CallN':
          return this.cagriN(e, deger);
        case 'CallM':
          return this.cagriM(e, deger);
        case 'CallV':
          this.ifade(e.f);
          this.degerler(e.args);
          this.hata(
            'Bir değişkende ya da dizide duran fonksiyon .call() ile çağrılır: ' +
              (e.f.k === 'Idx' ? 'liste[i].call(...)' : 'fonksiyon.call(...)'),
            e.line,
          );
          return null;
      }
      return null;
    }
    /* const dizinin/sözlüğün elemanının tipini Godot bilir, biz bilmiyoruz: sus */
    sabitKok(e) {
      while (e.k === 'Attr' || e.k === 'Idx') e = e.obj;
      if (e.k === 'Arr' || e.k === 'Dict' || e.k === 'CallN') return true;
      if (e.k !== 'Id') return false;
      const y = this.yerel(e.name);
      if (y) return y.k === 'const';
      for (let c = this.c; c; c = c.dis) {
        const b = c.bul(e.name);
        if (b) return b.d.tur !== 'var';
      }
      return false;
    }
    ikili(op, a, b, line, r, l) {
      if (!a.h || !b.h) return VAR;
      const s = islem(op, a, b);
      if (s !== false) return s;
      const yaz = e => (e && e.k === 'Id' ? e.name : e && e.k === 'Lit' ? GD.gstr(e.v) : 'deger'),
        x = gorunen(a),
        y = gorunen(b),
        m = METIN.has(taban(a.n)),
        k = METIN.has(taban(b.n));
      this.hata(
        op === '+' && (m || k)
          ? 'Metin ile ' +
              (m ? y : x) +
              ' "+" işaretiyle birleştirilemez. str(...) ile metne çevir: ' +
              (m ? '"..." + str(' + yaz(r) + ')' : 'str(' + yaz(l) + ') + "..."')
          : op === '%' && (x === 'float' || y === 'float')
            ? '% sadece tam sayılarla çalışır. Ondalıklı sayılar için fmod(a, b) kullan.'
            : op === '==' || op === '!='
              ? x + ' ile ' + y + ' karşılaştırılamaz; ikisi aynı tipte olmalı.'
              : x + ' ile ' + y + ' arasında "' + op + '" kullanılamaz.',
        line,
      );
      return null;
    }
    uyeTipi(b) {
      const d = b.d;
      if (d.t !== undefined) return d.t;
      d.t = null;
      const e = [this.c, this.fn, this.st, this.sc, this.dongu, this.h];
      this.c = b.c;
      this.fn = null;
      this.st = false;
      this.sc = null;
      this.h = [];
      let t = null;
      if (d.tur === 'var') {
        t = d.x.type ? this.tip(d.x.tam || d.x.type, b.c, 0) : d.x.expr ? this.ifade(d.x.expr) : VAR;
        if (!d.x.type && t) t = d.x.infer ? (t.h && t.n !== 'Variant' ? t : null) : this.zayif(t, d.ad);
      } else if (d.tur === 'const') {
        t = d.x.type ? this.tip(d.x.tam || d.x.type, b.c, 0) : this.ifade(d.x.expr);
      }
      [this.c, this.fn, this.st, this.sc, this.dongu, this.h] = e;
      return (d.t = t);
    }
    uyeDeger(b, line, nesneden) {
      const d = b.d;
      if (this.st && !nesneden) {
        if (d.tur === 'var' && !d.x.static) {
          this.hata(
            'static fonksiyon "' +
              d.ad +
              '" değişkenini göremez, çünkü o nesneye ait. Parametre olarak ver ya da static var yap.',
            line,
          );
          return null;
        }
        if (d.tur === 'signal') {
          this.hata('static fonksiyonda "' + d.ad + '" signal\'i kullanılamaz.', line);
          return null;
        }
      }
      switch (d.tur) {
        case 'var':
        case 'const':
          return this.uyeTipi(b);
        case 'func':
          return CALL;
        case 'signal':
          return SIG;
        case 'enum':
          return { n: '@e', h: true, x: d.x };
        case 'enumv':
          return INT;
        case 'class':
          return { n: '@', c: b.c.ic.get(d.ad), h: true };
      }
      return null;
    }
    yerlesikUye(u) {
      return u === 'bilinmiyor' || !u ? null : u.p ? this.api(u.p) : u.f ? CALL : u.s ? SIG : INT;
    }
    api(n) {
      return n === '?'
        ? null
        : n === 'void'
          ? VOID
          : n === 'Variant'
            ? VARH
            : DUZ.has(n) || api().sinif.has(n)
              ? T(n)
              : null;
    }
    kimlik(e, atama) {
      const ad = e.name,
        y = this.yerel(ad);
      if (y) return y.t;
      let b = this.c.bul(ad);
      if (b) return this.uyeDeger(b, e.line);
      if (!this.c.tam) return null;
      const u = uye(this.c.nat, ad);
      if (u) {
        if (this.st && (u.p || u.s)) {
          this.hata('static fonksiyon "' + ad + '" özelliğini göremez, çünkü o nesneye ait.', e.line);
          return null;
        }
        if (!this.dis_(e, u)) return this.yerlesikUye(u);
      }
      for (let k = this.c.dis; k; k = k.dis) {
        b = k.bul(ad);
        if (b && ['const', 'enum', 'enumv', 'class'].includes(b.d.tur)) return this.uyeDeger(b, e.line, true);
        if (b) {
          this.hata(
            'İçteki sınıf, dışarıdaki "' +
              ad +
              '" ' +
              (b.d.tur === 'func' ? 'fonksiyonunu' : 'değişkenini') +
              ' göremez. Parametre olarak ver ya da bu sınıfın içinde tanımla.',
            e.line,
          );
          return null;
        }
        if (!k.tam) return null;
      }
      if (this.genel.has(ad)) return { n: '@', c: this.genel.get(ad), h: true };
      if (this.oto.has(ad)) {
        const c = this.oto.get(ad);
        return c && { n: '#', c, h: true };
      }
      const A = api();
      if (/^(PI|TAU|INF|NAN)$/.test(ad)) return FLO;
      if (A.tekil.has(ad)) return A.sinif.has(ad) ? { n: ad, h: true, tek: true } : null;
      if (A.yerlesik.has(ad) || A.sinif.has(ad)) return { n: '@n', ad, h: true };
      if (SABIT.test(ad) || A.enumlar.has(ad) || sinifMi(ad)) return null;
      if (A.islev.has(ad) && !['assert', 'preload'].includes(ad)) return CALL;
      if (this.belirsiz) return null;
      this.yok(ad, e.line, atama);
      return null;
    }
    dis_() {
      return false;
    }
    /* bilinmeyen isim: en olası nedeni söyle */
    yok(ad, line, atama) {
      const son = x => {
        for (const s of x || []) {
          if ((s.k === 'Var' || s.k === 'Const') && s.name === ad && s.line >= line) return s.line;
          for (const a of [s.body, s.els, ...(s.conds || []).map(c => c.b), ...(s.cases || []).map(c => c.b)]) {
            const r = a && son(a);
            if (r) return r;
          }
        }
        return 0;
      };
      const l = this.fn && son(this.fnGovde);
      if (ad === 'default') return this.hata('match içinde "geri kalan her şey" için default değil _ yaz.', line);
      if (BASKA[ad])
        return this.hata(
          '"' +
            ad +
            '" değil ' +
            BASKA[ad] +
            ' yaz' +
            (kucult(ad) === BASKA[ad] ? "; GDScript'te büyük küçük harf önemli." : '.'),
          line,
        );
      if (l)
        return this.hata(
          '"' + ad + '" burada henüz yok; ' + l + '. satırda tanımlanıyor. Önce tanımla, sonra kullan.',
          line,
        );
      const ic = x => {
        for (const s of x || []) {
          if ((s.k === 'Var' || s.k === 'Const' || s.k === 'For') && s.name === ad) return s.line;
          for (const a of [s.body, s.els, ...(s.conds || []).map(c => c.b), ...(s.cases || []).map(c => c.b)]) {
            const r = a && ic(a);
            if (r) return r;
          }
        }
        return 0;
      };
      const i = this.fn && ic(this.fnGovde);
      if (i)
        return this.hata(
          '"' +
            ad +
            '" ' +
            i +
            '. satırdaki bloğun içinde tanımlı ve o blok bitince yok oluyor. Bloktan önce, dışarıda tanımla.',
          line,
        );
      for (const f of this.c.node.funcs.values()) {
        if (f.params.some(p => p.name === ad) || ic(f.body)) {
          if (f.name && !(this.fn && this.fn.f === f))
            return this.hata(
              '"' +
                ad +
                '" burada yok; "' +
                f.name +
                '" fonksiyonunun içinde tanımlı ve sadece orada geçerli. Parametre olarak ver ya da en üstte tanımla.',
              line,
            );
        }
      }
      const y = yakin(ad, this.adaylar()),
        yy = y || (KW.has(kucult(ad)) ? kucult(ad) : null);
      this.hata(
        '"' +
          ad +
          '" diye bir şey tanımlı değil.' +
          (yy
            ? ' ' + mi(yy)
            : atama
              ? ' Yeni bir değişkense başına var koy: var ' + ad + ' = ...'
              : ' Metin yazmak istediysen tırnak içine al; değişkense önce var ' + ad + ' = ... ile tanımla.'),
        line,
      );
    }
    adaylar(islev) {
      const r = [];
      for (let s = this.sc; s; s = s.p) r.push(...s.m.keys());
      for (let c = this.c, i = 0; c && i < 40; c = c.ust, i++) r.push(...c.uye.keys());
      r.push(...this.genel.keys(), ...this.oto.keys());
      if (islev) r.push(...Object.keys(GD.BUILTINS));
      else r.push('true', 'false', 'null', 'self', 'Input', 'Vector2', 'Vector2i', 'Color', 'PI', 'print');
      for (let n = this.c.nat; n; n = (api().sinif.get(n) || {}).ust) {
        const c = api().sinif.get(n);
        if (c) r.push(...(islev ? c.f : c.p).keys());
      }
      return r;
    }
    degerler(a) {
      return a.map(x => this.ifade(x));
    }
    sayi(ad, n, min, max, line, ek) {
      if (n < min)
        this.hata(
          ad +
            '() ' +
            (min === max ? min : 'en az ' + min) +
            ' değer ister, ' +
            (n ? 'sen ' + n + ' verdin.' : 'parantezin içi boş.') +
            (ek || ''),
          line,
        );
      else if (n > max)
        this.hata(
          ad +
            '() ' +
            (max
              ? 'en fazla ' + max + ' değer alır, sen ' + n + ' verdin.'
              : 'değer almaz; parantezin içini boş bırak.') +
            (ek || ''),
          line,
        );
      else return true;
      return false;
    }
    /* öğrencinin fonksiyonu */
    cagriF(f, c, e, args, deger, bekle, ad) {
      const ps = f.params,
        min = ps.filter(p => !p.def).length;
      if (
        this.sayi(
          ad || f.name,
          args.length,
          min,
          ps.length,
          e.line,
          ps.length ? ' Sırası: ' + ps.map(p => p.name).join(', ') + '.' : '',
        )
      )
        args.forEach((t, i) => {
          const p = ps[i];
          if (p.type) {
            const pt = this.dista(c, () => this.tipSessiz(p.tam || p.type));
            this.uygun(
              pt,
              t,
              e.args[i],
              e.args[i].line || e.line,
              'arg',
              (ad || f.name) + '() içindeki "' + p.name + '"',
            );
          }
        });
      if (deger && f.co && !bekle) {
        this.hata(
          '"' + f.name + '" içinde await var; sonucunu almak için başına await yaz: await ' + f.name + '(...)',
          e.line,
        );
        return null;
      }
      const [ra, rc] = this.donusTipi(f, c);
      if (ra === 'void') return this.bos(f.name, deger, e.line, bekle);
      return ra ? this.dista(rc, () => this.tipSessiz(ra)) : VAR;
    }
    dista(c, f) {
      const e = this.c;
      this.c = c;
      const r = f();
      this.c = e;
      return r;
    }
    bos(ad, deger, line, bekle) {
      if (deger && !bekle) {
        this.hata(
          '"' +
            ad +
            '" bir değer döndürmez (void), bu yüzden sonucu kullanılamaz. ' +
            (/^print/.test(ad)
              ? 'print sadece ekrana yazar.'
              : ['append', 'push_back', 'sort', 'reverse', 'shuffle', 'clear', 'insert', 'fill'].includes(ad)
                ? 'Diziyi yerinde değiştirir; ayrı satırda çağır, sonra diziyi kullan.'
                : 'Ayrı bir satırda çağır.'),
          line,
        );
        return null;
      }
      return VOID;
    }
    hazir(ad, m, e, n, deger, bekle) {
      if (n || !/^(str|print\w*|push_error|push_warning)$/.test(ad))
        this.sayi(ad, n, n === 1 && /^(min|max)$/.test(ad) ? 1 : m.min, m.max === 9 ? 1e9 : m.max, e.line);
      return m.ret === 'void' ? this.bos(ad, deger, e.line, bekle) : this.api(m.ret);
    }
    cagriN(e, deger) {
      const bekle = this.bekle;
      this.bekle = false;
      const ad = e.name,
        a = this.degerler(e.args),
        n = a.length,
        A = api(),
        y = this.yerel(ad);
      if (A.yerlesik.has(ad) || ad === 'String') {
        const m = a.some(t => t && t.h && METIN.has(t.n));
        if (
          (ad === 'Vector2' || ad === 'Vector2i') &&
          (n > 2 || m || (n === 1 && a[0] && a[0].h && SAYI.has(a[0].n)))
        ) {
          this.hata(ad + ' iki sayı ister: ' + ad + '(x, y)', e.line);
          return null;
        }
        if (SAYI.has(ad) || ad === 'bool') {
          if (n > 1) this.sayi(ad, n, 0, 1, e.line);
          else if (n && a[0] && a[0].h && ['Array', 'Dictionary', 'Vector2', 'null'].includes(taban(a[0].n)))
            this.hata(gorunen(a[0]) + ' ' + ad + ' tipine çevrilemez.', e.line);
        }
        return DUZ.has(ad) ? T(ad) : null;
      }
      const b = this.c.bul(ad),
        F_ = A.islev.get(ad);
      if (b && b.d.tur === 'func') {
        if (F_ || !b.d.x) return null;
        if (this.st && !b.d.x.static) {
          this.hata('static fonksiyondan static olmayan "' + ad + '" çağrılamaz.', e.line);
          return null;
        }
        return this.cagriF(b.d.x, b.c, e, a, deger, bekle);
      }
      const N = this.c.tam ? uye(this.c.nat, ad) : 'bilinmiyor';
      if (!b && N && N.f && !F_) {
        if (this.st && !N.f.st) {
          this.hata('static fonksiyondan "' + ad + '" çağrılamaz; o bir nesneye ait.', e.line);
          return null;
        }
        return this.hazir(ad, N.f, e, n, deger, bekle);
      }
      if (F_) {
        if (
          ad === 'preload' &&
          e.args[0] &&
          (e.args[0].k !== 'Lit' || typeof e.args[0].v !== 'string') &&
          e.args[0].k === 'Id' &&
          this.degisken(e.args[0])
        ) {
          this.hata(
            'preload yolu tırnak içinde doğrudan ister: preload("res://..."). Değişkenle yüklemek için load kullan.',
            e.line,
          );
          return null;
        }
        if (ad === 'len' && n === 1 && a[0] && a[0].h && ['int', 'float', 'bool', 'null', 'Vector2'].includes(a[0].n)) {
          this.hata('len() dizi, sözlük ya da metin uzunluğu verir; ' + gorunen(a[0]) + ' için kullanılamaz.', e.line);
          return INT;
        }
        const t = this.hazir(ad, F_, e, n, deger, bekle);
        if (
          /^(sqrt|sin|cos|tan|pow|abs[fi]|floor[fi]|ceil[fi]|round[fi]|rand[fi]_range|clamp[fi]|m(in|ax)[fi]|move_toward|fmod|posmod|lerpf|deg_to_rad|rad_to_deg)$/.test(
            ad,
          )
        )
          a.forEach((x, i) => {
            if (x && x.h && ['String', 'Array', 'Dictionary', 'null', 'Vector2'].includes(taban(x.n)))
              this.hata(ad + '() sayı ister, sen ' + gorunen(x) + ' verdin.', e.args[i].line || e.line);
          });
        return t;
      }
      if (y || (b && b.d.tur === 'var')) {
        const t = y ? y.t : this.uyeTipi(b);
        this.hata(
          '"' +
            ad +
            '" bir ' +
            (y && y.k === 'par' ? 'parametre' : 'değişken') +
            ', doğrudan çağrılamaz.' +
            (!t || ['Callable', 'Variant'].includes(t.n)
              ? ' İçinde fonksiyon varsa ' + ad + '.call(...) yaz.'
              : ' Parantezleri sil.'),
          e.line,
        );
        return null;
      }
      if (b) {
        this.hata(
          '"' +
            ad +
            '" bir ' +
            TUR[b.d.tur] +
            '. ' +
            (b.d.tur === 'signal'
              ? "Signal'i yaymak için " + ad + '.emit(...) yaz.'
              : b.d.tur === 'class'
                ? 'Nesne oluşturmak için ' + ad + '.new(...) yaz.'
                : 'Fonksiyon gibi çağrılamaz.'),
          e.line,
        );
        return null;
      }
      if (N === 'bilinmiyor') return null;
      if (N && N.s) {
        this.hata('"' + ad + '" bir signal. Yaymak için ' + ad + '.emit(...) yaz.', e.line);
        return null;
      }
      if (N && N.p) {
        this.hata('"' + ad + '" bir özellik, fonksiyon değil. Parantezleri sil.', e.line);
        return null;
      }
      for (let k = this.c.dis; k; k = k.dis) {
        const d = k.bul(ad);
        if (d) {
          this.hata(
            d.d.tur === 'class'
              ? 'Nesne oluşturmak için ' + ad + '.new(...) yaz.'
              : 'İçteki sınıf, dışarıdaki "' + ad + '" fonksiyonunu göremez. Bu sınıfın içinde tanımla.',
            e.line,
          );
          return null;
        }
        if (!k.tam) return null;
      }
      if (this.genel.has(ad) || sinifMi(ad)) {
        this.hata('Nesne oluşturmak için ' + ad + '.new() yaz.', e.line);
        return null;
      }
      if (ad === 'new') return null;
      if (ad === 'yield') {
        this.hata("yield Godot 3'te kaldı; Godot 4'te await kullan.", e.line);
        return null;
      }
      if (ad === 'input') {
        this.hata("GDScript'te input() yok. Tuşları Input.is_action_pressed(...) ile okuyabilirsin.", e.line);
        return null;
      }
      const o = ISLEV_BASKA[ad] || yakin(ad, this.adaylar(true)),
        kw = ['if', 'while', 'for', 'return', 'elif', 'match'].find(k => k === kucult(ad));
      if (this.c.dis && uye('Node', ad))
        this.hata('Bu sınıfta "' + ad + '" yok; onu sadece Node\'dan türeyen sınıflar bilir.', e.line);
      else
        this.hata(
          kw
            ? '"' + ad + '" değil ' + kw + " yaz; GDScript'te büyük küçük harf önemli."
            : '"' +
                ad +
                '" adında bir fonksiyon yok.' +
                (o ? ' ' + mi(o) : ' Yazımını kontrol et ya da func ' + ad + '(...): ile tanımla.'),
          e.line,
        );
      return null;
    }
    metotYok(ad, tip, line, adaylar) {
      this.hata(metotMesaj(ad, tip, adaylar), line);
    }
    cagriM(e, deger) {
      const bekle = this.bekle;
      this.bekle = false;
      const ad = e.name,
        n = e.args.length;
      if (e.obj.k === 'Super') {
        const a = this.degerler(e.args),
          b = this.c.ust && this.c.ust.bul(ad);
        if (b && b.d.tur === 'func')
          return this.cagriF(b.d.x, b.c, e, a, deger, bekle, 'super' + (e.yalin ? '' : '.' + ad));
        if (!this.c.tam) return null;
        const u = uye(this.c.nat, ad);
        if (u && u.f && ad[0] !== '_') return this.hazir(ad, u.f, e, n, deger, bekle);
        if (u !== 'bilinmiyor')
          this.hata(
            'Üst sınıfta yazılmış bir "' + ad + '" yok; super burada bir şey çağıramaz. Bu satırı sil.',
            e.line,
          );
        return null;
      }
      this.sahip = e.obj.k === 'Id';
      const o = this.ifade(e.obj),
        a = this.degerler(e.args);
      if (!o) return null;
      if (o.n === 'Variant') return VAR;
      if (o.n === 'null') return null;
      if (o.n === 'void') return null;
      if (o.n === '@') {
        if (ad === 'new') {
          const b = o.c.bul('_init');
          if (b && b.d.x) this.cagriF(b.d.x, b.c, e, a, false, true, o.c.ad + '.new');
          else if (o.c.tam && n)
            this.sayi(o.c.ad + '.new', n, 0, 0, e.line, ' Değer almasını istiyorsan sınıfa func _init(...) ekle.');
          return { n: '#', c: o.c, h: true };
        }
        const b = o.c.bul(ad);
        if (!b) {
          if (o.c.tam && !uye(o.c.nat, ad) && !uye('Resource', ad) && !/^(get|set|has|is)_/.test(ad))
            this.metotYok(ad, o.c.ad, e.line, o.c.uye.keys());
          return null;
        }
        if (b.d.tur !== 'func') return null;
        if (!b.d.x.static) {
          this.hata(
            '"' +
              ad +
              '" bir nesneye ait. Önce var nesne = ' +
              o.c.ad +
              '.new() ile nesne oluştur, sonra nesne.' +
              ad +
              '(...) yaz.',
            e.line,
          );
          return null;
        }
        return this.cagriF(b.d.x, b.c, e, a, deger, bekle);
      }
      if (o.n === '@n') {
        const C = api().sinif.get(o.ad);
        if (ad === 'new') {
          if (C && n) this.sayi(o.ad + '.new', n, 0, 0, e.line);
          return C ? T(o.ad) : null;
        }
        if (C) {
          const u = uye(o.ad, ad);
          if (u && u.f) {
            if (u.f.st) return this.hazir(ad, u.f, e, n, deger, bekle);
            this.hata(
              '"' +
                ad +
                '" bir nesneye ait; ' +
                o.ad +
                " sınıfının üzerinden çağrılamaz. Sahnedeki node'u kullan: $" +
                o.ad +
                '.' +
                ad +
                '(...)',
              e.line,
            );
          } else if (!u && !/^(new|get_|set_|has_|is_|call|connect|emit)/.test(ad)) {
            const s = C.f.keys();
            this.metotYok(ad, o.ad, e.line, s);
          }
          return null;
        }
        const t = api().tip.get(o.ad),
          m = t && t.f.get(ad);
        return m && m.st ? this.hazir(ad, m, e, n, deger, bekle) : null;
      }
      if (o.n === '@e') {
        if (!api().tip.get('Dictionary').f.has(ad))
          this.metotYok(ad, o.x.name || 'enum', e.line, ['keys', 'values', 'size', 'find_key', 'has', 'get']);
        return null;
      }
      if (o.n === '#') {
        const b = o.c.bul(ad);
        if (b && b.d.tur === 'func') return this.cagriF(b.d.x, b.c, e, a, deger, bekle);
        if (b) {
          if (e.obj.k === 'Self' && b.d.tur === 'var')
            this.hata('"' + ad + '" bir değişken; içinde fonksiyon varsa ' + ad + '.call(...) yaz.', e.line);
          return null;
        }
        if (!o.c.tam) return null;
        const u = uye(o.c.nat, ad);
        if (u && u.f) return this.hazir(ad, u.f, e, n, deger, bekle);
        if (e.obj.k === 'Self' && !u) {
          const y = yakin(ad, this.adaylar(true));
          this.hata('"' + ad + '" adında bir fonksiyon yok.' + (y ? ' ' + mi(y) : ''), e.line);
          return null;
        }
        return u ? null : VAR;
      }
      const tb = taban(o.n),
        tt = api().tip.get(tb === 'StringName' ? 'String' : tb);
      if (tt) {
        const m = tt.f.get(ad);
        if (!m) {
          if (o.h && tb !== 'Callable') {
            if (!tt.p.has(ad)) this.metotYok(ad, tb, e.line, tt.f.keys());
            return null;
          }
          return VAR;
        }
        const r = this.hazir(ad, m, e, n, deger, bekle);
        return r && r.n === 'Array' && /^(filter|slice|duplicate)$/.test(ad) ? null : r;
      }
      if (SAYI.has(tb) || tb === 'bool') {
        if (o.h) {
          this.hata(
            tb +
              ' tipinde "' +
              ad +
              '()" diye bir şey yok.' +
              (/str/i.test(ad) ? ' Metne çevirmek için str(...) kullan.' : ''),
            e.line,
          );
          return null;
        }
        return VAR;
      }
      if (api().sinif.has(o.n)) {
        const u = uye(o.n, ad);
        if (u && u.f) return this.hazir(ad, u.f, e, n, deger, bekle);
        if (o.tek && !u) {
          const s = api().sinif.get(o.n);
          this.metotYok(ad, o.n, e.line, s.f.keys());
          return null;
        }
        return u ? null : VAR;
      }
      return null;
    }
    ozellik(e) {
      this.sahip = e.obj.k === 'Id';
      const o = this.ifade(e.obj),
        ad = e.name;
      if (!o) return null;
      if (o.n === 'Variant') return VAR;
      if (o.n === '@') {
        const b = o.c.bul(ad);
        if (b) {
          if (b.d.tur === 'var' && !b.d.x.static) {
            this.hata('"' + ad + '" nesnelere ait. Önce ' + o.c.ad + '.new() ile bir nesne oluştur.', e.line);
            return null;
          }
          return this.uyeDeger(b, e.line, true);
        }
        if (o.c.tam && !uye(o.c.nat, ad) && !uye('Resource', ad)) {
          const y = yakin(ad, o.c.uye.keys());
          this.hata(o.c.ad + ' içinde "' + ad + '" yok.' + (y ? ' ' + mi(y) : ''), e.line);
        }
        return null;
      }
      if (o.n === '@e') {
        if (o.x.items.some(i => i.name === ad)) return INT;
        if (!api().tip.get('Dictionary').f.has(ad)) {
          const y = yakin(
            ad,
            o.x.items.map(i => i.name),
          );
          this.hata((o.x.name || 'enum') + ' içinde "' + ad + '" yok.' + (y ? ' ' + mi(y) : ''), e.line);
        }
        return null;
      }
      if (o.n === '@n') {
        const t = api().tip.get(o.ad);
        if (t && !t.k.has('~') && !t.k.has(ad) && !t.f.has(ad)) {
          const y = yakin(ad, t.k);
          this.hata(o.ad + ' içinde "' + ad + '" yok.' + (y ? ' ' + mi(y) : ''), e.line);
          return null;
        }
        return t && t.k.has(ad) && !t.f.has(ad) && /^Vector2i?$/.test(o.ad) ? T(o.ad) : null;
      }
      if (o.n === '#') {
        const b = o.c.bul(ad);
        if (b) {
          const t = this.dista(o.c, () => this.uyeDeger(b, e.line, true));
          return o.h || !t ? t : VAR;
        }
        if (!o.c.tam) return null;
        const u = uye(o.c.nat, ad);
        return u ? (o.h ? this.yerlesikUye(u) : VAR) : VAR;
      }
      if (!o.h) return VAR;
      const tb = taban(o.n);
      if (tb === 'Dictionary') return this.sabitKok(e.obj) ? null : VAR;
      const t = api().tip.get(tb === 'StringName' ? 'String' : tb);
      if (t) {
        if (t.p.has(ad)) return this.api(t.p.get(ad));
        if (t.f.has(ad)) return CALL;
        const y = yakin(ad, [...t.p.keys(), ...t.f.keys()]);
        this.hata(
          (tb === 'Array' ? 'Dizilerde' : tb === 'String' ? 'Metinlerde' : tb + ' içinde') +
            ' "' +
            ad +
            '" yok.' +
            (y ? ' ' + mi(t.f.has(y) ? y + '()' : y) : ''),
          e.line,
        );
        return null;
      }
      if (SAYI.has(tb) || tb === 'bool') {
        this.hata(tb + ' tipinde "' + ad + '" diye bir özellik yok.', e.line);
        return null;
      }
      if (api().sinif.has(o.n)) {
        const u = uye(o.n, ad);
        return u ? this.yerlesikUye(u) : VAR;
      }
      return null;
    }
    calis() {
      this.tipi = new Map();
      this.sinif(this.ben);
      return this.h;
    }
  }
  /* prog: GD.parse sonucu, L: ders (L.sahne varsa sınıfları ve autoload'ları tanınır). İlk hatayı (GDError) ya da null döndürür. */
  function denetle(prog, L, hepsini) {
    let h;
    try {
      h = new Denetci(prog, L).calis();
    } catch (e) {
      if (root.GDDenetle.hataAyikla) throw e;
      return hepsini ? [] : null;
    } // denetçinin kendi hatası öğrenciyi durdurmasın
    h = h
      .map((e, i) => [e, i])
      .sort((a, b) => a[0].line - b[0].line || a[1] - b[1])
      .map(x => x[0]);
    return hepsini ? h : h[0] || null;
  }
  /* çalışınca null dönen test için ipucu: hangi fonksiyonda return unutulmuş? */
  function returnIpucu(prog, kod) {
    for (const m of kod.matchAll(/(\.?)\b([A-Za-z_]\w*)\s*\(/g)) {
      const f = prog.funcs.get(m[2]) || [...prog.inner.values()].map(c => c.funcs.get(m[2])).find(Boolean);
      if (!f || f.ret === 'void' || f.name === '_init') continue;
      if (!degerDoner(f.body)) {
        const yaz = JSON.stringify(f.body, (k, v) => (v instanceof Map ? undefined : v)).includes('"name":"print"');
        return (
          '"' +
          f.name +
          '" bir sonuç vermedi: return yazmayı unutmuş olabilirsin.' +
          (yaz
            ? ' print sadece ekrana yazar, return ise değeri geri verir.'
            : ' Hesapladığın değeri return ile geri ver.')
        );
      }
      if (!donus(f.body))
        return (
          '"' + f.name + '" bu değerlerle hiçbir return\'e ulaşmadı. Bütün durumlar için bir return olduğundan emin ol.'
        );
    }
    return null;
  }
  const AILE =
    /^(VisualShader|Editor[A-Z]|OpenXR|Physics(Server|Direct|Shape|Ray|Point|Test)|Rendering[A-Z]|RD[A-Z]|XR[A-Z]|WebRTC|GLTF|CSG|Animation(Node|Track)|Audio(Effect|Stream)|Navigation[A-Z]|ScriptE|ScriptC|ScriptL|TextServer|JointL|Skeleton[A-Z]|GDExt|Resource(Format|Import)|WebSocket|ENet|StreamPeer|PacketP|Multiplayer|JavaC|LookAtM|FoldableC|CryptoK|HTTP|GPUP|CPUP|Occluder[A-Z]|VirtualJ)/;
  const SINIF = `
AnimatedSprite2D|Node2D|sprite_frames/SpriteFrames animation/n autoplay/n frame/i frame_progress/f speed_scale/f centered/b offset/v flip_h/b flip_v/b|get_autoplay/0s is_playing/0b play/03 play_backwards/01 pause/0 stop/0 is_flipped_h/0b is_flipped_v/0b set_frame_and_progress/2 get_playing_speed/0f|sprite_frames_changed animation_changed frame_changed animation_looped animation_finished|
AnimationMixer|Node|active/b deterministic/b reset_on_save/b root_node/NodePath root_motion_track/NodePath root_motion_local/b audio_max_polyphony/i callback_mode_process/i callback_mode_method/i callback_mode_discrete/i|add_animation_library/2? remove_animation_library/1 rename_animation_library/2 has_animation_library/1b get_animation_library/1AnimationLibrary get_animation_library_list/0? has_animation/1b get_animation/1Animation get_animation_list/0PackedStringArray get_callback_mode_process/0? get_callback_mode_method/0? get_callback_mode_discrete/0? get_root_motion_position/0Vector3 get_root_motion_rotation/0Quaternion get_root_motion_scale/0Vector3 get_root_motion_position_accumulator/0Vector3 get_root_motion_rotation_accumulator/0Quaternion get_root_motion_scale_accumulator/0Vector3 clear_caches/0 advance/1 capture/24 set_reset_on_save_enabled/1 is_reset_on_save_enabled/0b find_animation/1n find_animation_library/1n|animation_list_changed animation_libraries_updated animation_finished animation_started caches_cleared mixer_applied mixer_updated|AnimationCallbackModeProcess ANIMATION_ AnimationCallbackModeMethod AnimationCallbackModeDiscrete
AnimationPlayer|AnimationMixer|current_animation/n assigned_animation/n autoplay/n current_animation_length/f current_animation_position/f playback_auto_capture/b playback_auto_capture_duration/f playback_auto_capture_transition_type/i playback_auto_capture_ease_type/i playback_default_blend_time/f speed_scale/f movie_quit_on_finish/b|animation_set_next/2 animation_get_next/1n set_blend_time/3 get_blend_time/2f set_default_blend_time/1 get_default_blend_time/0f set_auto_capture/1 is_auto_capture/0b set_auto_capture_duration/1 get_auto_capture_duration/0f set_auto_capture_transition_type/1 get_auto_capture_transition_type/0? set_auto_capture_ease_type/1 get_auto_capture_ease_type/0? play/04 play_section_with_markers/06 play_section/06 play_backwards/02 play_section_with_markers_backwards/04 play_section_backwards/04 play_with_capture/07 pause/0 stop/01 is_playing/0b is_animation_active/0b queue/1 get_queue/0? clear_queue/0 get_playing_speed/0f set_movie_quit_on_finish_enabled/1 is_movie_quit_on_finish_enabled/0b set_section_with_markers/02 set_section/02 reset_section/0 get_section_start_time/0f get_section_end_time/0f has_section/0b seek/13 set_process_callback/1 get_process_callback/0? set_method_call_mode/1 get_method_call_mode/0? set_root/1 get_root/0NodePath|current_animation_changed animation_changed|AnimationProcessCallback ANIMATION_ AnimationMethodCallMode
Area2D|CollisionObject2D|monitoring/b monitorable/b priority/i gravity_space_override/i gravity_point/b gravity_point_unit_distance/f gravity_point_center/v gravity_direction/v gravity/f linear_damp_space_override/i linear_damp/f angular_damp_space_override/i angular_damp/f audio_bus_override/b audio_bus_name/n|set_gravity_space_override_mode/1 get_gravity_space_override_mode/0? set_gravity_is_point/1 is_gravity_a_point/0b set_linear_damp_space_override_mode/1 get_linear_damp_space_override_mode/0? set_angular_damp_space_override_mode/1 get_angular_damp_space_override_mode/0? get_overlapping_bodies/0? get_overlapping_areas/0? has_overlapping_bodies/0b has_overlapping_areas/0b overlaps_body/1b overlaps_area/1b is_overriding_audio_bus/0b|body_shape_entered body_shape_exited body_entered body_exited area_shape_entered area_shape_exited area_entered area_exited|SpaceOverride SPACE_
AudioStream|Resource||get_length/0f is_monophonic/0b instantiate_playback/0AudioStreamPlayback can_be_sampled/0b generate_sample/0AudioSample is_meta_stream/0b|parameter_list_changed|
AudioStreamPlayer|Node|stream/AudioStream volume_db/f volume_linear/f pitch_scale/f playing/b autoplay/b stream_paused/b mix_target/i max_polyphony/i bus/n playback_type/i|play/01 seek/1 stop/0 get_playback_position/0f is_autoplay_enabled/0b get_mix_target/0? has_stream_playback/0b get_stream_playback/0AudioStreamPlayback get_playback_type/0?|finished|MixTarget MIX_
BaseButton|Control|disabled/b toggle_mode/b button_pressed/b action_mode/i button_mask/i keep_pressed_outside/b button_group/ButtonGroup shortcut/Shortcut shortcut_feedback/b shortcut_in_tooltip/b|set_pressed/1 is_pressed/0b set_pressed_no_signal/1 is_hovered/0b is_shortcut_in_tooltip_enabled/0b get_action_mode/0? get_button_mask/0? get_draw_mode/0?|pressed button_up button_down toggled|DrawMode DRAW_ ActionMode ACTION_
BoxContainer|Container|alignment/i vertical/b|add_spacer/1Control get_alignment/0?||AlignmentMode ALIGNMENT_
Button|BaseButton|text/s icon/Texture2D flat/b alignment/i text_overrun_behavior/i autowrap_mode/i autowrap_trim_flags/i clip_text/b icon_alignment/i vertical_icon_alignment/i expand_icon/b text_direction/i language/s|get_text_overrun_behavior/0? get_autowrap_mode/0? get_autowrap_trim_flags/0? get_text_direction/0? set_button_icon/1 get_button_icon/0Texture2D set_text_alignment/1 get_text_alignment/0? get_icon_alignment/0? get_vertical_icon_alignment/0?||
Camera2D|Node2D|offset/v anchor_mode/i ignore_rotation/b enabled/b zoom/v custom_viewport/Viewport process_callback/i limit_enabled/b limit_left/i limit_top/i limit_right/i limit_bottom/i limit_smoothed/b position_smoothing_enabled/b position_smoothing_speed/f rotation_smoothing_enabled/b rotation_smoothing_speed/f drag_horizontal_enabled/b drag_vertical_enabled/b drag_horizontal_offset/f drag_vertical_offset/f drag_left_margin/f drag_top_margin/f drag_right_margin/f drag_bottom_margin/f editor_draw_screen/b editor_draw_limits/b editor_draw_drag_margin/b|get_anchor_mode/0? is_ignoring_rotation/0b get_process_callback/0? make_current/0 is_current/0b set_limit/2 get_limit/1i set_limit_smoothing_enabled/1 is_limit_smoothing_enabled/0b set_drag_margin/2 get_drag_margin/1f get_target_position/0v get_screen_center_position/0v get_screen_rotation/0f get_custom_viewport/0N force_update_scroll/0 reset_smoothing/0 align/0 set_screen_drawing_enabled/1 is_screen_drawing_enabled/0b set_limit_drawing_enabled/1 is_limit_drawing_enabled/0b set_margin_drawing_enabled/1 is_margin_drawing_enabled/0b||AnchorMode ANCHOR_ Camera2DProcessCallback CAMERA2D_
CanvasItem|Node|visible/b modulate/c self_modulate/c show_behind_parent/b top_level/b clip_children/i oversampling_with_scale/i light_mask/i visibility_layer/i z_index/i z_as_relative/b y_sort_enabled/b texture_filter/i texture_repeat/i material/? use_parent_material/b|_draw/0 get_canvas_item/0RID is_visible_in_tree/0b show/0 hide/0 queue_redraw/0 move_to_front/0 set_as_top_level/1 is_set_as_top_level/0b is_z_relative/0b set_draw_behind_parent/1 is_draw_behind_parent_enabled/0b draw_line/35 draw_dashed_line/37 draw_polyline/24 draw_polyline_colors/24 draw_ellipse_arc/79 draw_arc/68 draw_multiline/24 draw_multiline_colors/24 draw_rect/25 draw_circle/36 draw_ellipse/47 draw_texture/23 draw_texture_rect/35 draw_texture_rect_region/36 draw_msdf_texture_rect_region/37 draw_lcd_texture_rect_region/34 draw_style_box/2 draw_primitive/34 draw_polygon/24 draw_colored_polygon/24 draw_string/311 draw_multiline_string/313 draw_string_outline/312 draw_multiline_string_outline/314 draw_char/36 draw_char_outline/37 draw_mesh/24 draw_multimesh/2 draw_set_transform/13 draw_set_transform_matrix/1 draw_animation_slice/34 draw_end_animation/0 get_transform/0Transform2D get_global_transform/0Transform2D get_global_transform_with_canvas/0Transform2D get_viewport_transform/0Transform2D get_viewport_rect/0Rect2 get_canvas_transform/0Transform2D get_screen_transform/0Transform2D get_local_mouse_position/0v get_global_mouse_position/0v get_canvas/0RID get_canvas_layer_node/0CanvasLayer get_world_2d/0World2D get_material/0Material set_instance_shader_parameter/2 get_instance_shader_parameter/1V set_notify_local_transform/1 is_local_transform_notification_enabled/0b set_notify_transform/1 is_transform_notification_enabled/0b force_update_transform/0 make_canvas_position_local/1v make_input_local/1InputEvent set_visibility_layer_bit/2 get_visibility_layer_bit/1b get_texture_filter/0? get_texture_repeat/0? set_clip_children_mode/1 get_clip_children_mode/0? get_oversampling_with_scale/0?|draw visibility_changed hidden item_rect_changed|TextureFilter TEXTURE_ TextureRepeat ClipChildrenMode CLIP_ OversamplingWithScale OVERSAMPLING_ NOTIFICATION_
CanvasLayer|Node|layer/i visible/b offset/v rotation/f scale/v transform/Transform2D custom_viewport/Viewport follow_viewport_enabled/b follow_viewport_scale/f|show/0 hide/0 get_final_transform/0Transform2D set_follow_viewport/1 is_following_viewport/0b get_custom_viewport/0N get_canvas/0RID|visibility_changed|
CenterContainer|Container|use_top_left/b|is_using_top_left/0b||
CharacterBody2D|PhysicsBody2D|motion_mode/i up_direction/v velocity/v slide_on_ceiling/b max_slides/i wall_min_slide_angle/f floor_stop_on_slope/b floor_constant_speed/b floor_block_on_wall/b floor_max_angle/f floor_snap_length/f platform_on_leave/i platform_floor_layers/i platform_wall_layers/i safe_margin/f|move_and_slide/0b apply_floor_snap/0 is_floor_stop_on_slope_enabled/0b set_floor_stop_on_slope_enabled/1 set_floor_constant_speed_enabled/1 is_floor_constant_speed_enabled/0b set_floor_block_on_wall_enabled/1 is_floor_block_on_wall_enabled/0b set_slide_on_ceiling_enabled/1 is_slide_on_ceiling_enabled/0b get_motion_mode/0? get_platform_on_leave/0? is_on_floor/0b is_on_floor_only/0b is_on_ceiling/0b is_on_ceiling_only/0b is_on_wall/0b is_on_wall_only/0b get_floor_normal/0v get_wall_normal/0v get_last_motion/0v get_position_delta/0v get_real_velocity/0v get_floor_angle/01f get_platform_velocity/0v get_slide_collision_count/0i get_slide_collision/1KinematicCollision2D get_last_slide_collision/0KinematicCollision2D||MotionMode MOTION_ PlatformOnLeave PLATFORM_
CollisionObject2D|Node2D|disable_mode/i collision_layer/i collision_mask/i collision_priority/f input_pickable/b|get_rid/0RID set_collision_layer_value/2 get_collision_layer_value/1b set_collision_mask_value/2 get_collision_mask_value/1b get_disable_mode/0? set_pickable/1 is_pickable/0b create_shape_owner/1i remove_shape_owner/1 get_shape_owners/0PackedInt32Array shape_owner_set_transform/2 shape_owner_get_transform/1Transform2D shape_owner_get_owner/1Object shape_owner_set_disabled/2 is_shape_owner_disabled/1b shape_owner_set_one_way_collision/2 is_shape_owner_one_way_collision_enabled/1b shape_owner_set_one_way_collision_margin/2 get_shape_owner_one_way_collision_margin/1f get_shape_owner_one_way_collision_direction/1v shape_owner_set_one_way_collision_direction/2 shape_owner_add_shape/2 shape_owner_get_shape_count/1i shape_owner_get_shape/2Shape2D shape_owner_get_shape_index/2i shape_owner_remove_shape/2 shape_owner_clear_shapes/1 shape_find_owner/1i|input_event mouse_entered mouse_exited mouse_shape_entered mouse_shape_exited|DisableMode DISABLE_
CollisionShape2D|Node2D|shape/Shape2D disabled/b one_way_collision/b one_way_collision_margin/f one_way_collision_direction/v debug_color/c|is_one_way_collision_enabled/0b||
ColorRect|Control|color/c|||
Container|Control|accessibility_region/b|queue_sort/0 fit_child_in_rect/2|pre_sort_children sort_children|NOTIFICATION_
Control|CanvasItem|custom_minimum_size/v custom_maximum_size/v propagate_maximum_size/b clip_contents/b layout_mode/i anchors_preset/i anchor_left/f anchor_top/f anchor_right/f anchor_bottom/f offset_left/f offset_top/f offset_right/f offset_bottom/f grow_horizontal/i grow_vertical/i size/v position/v global_position/v rotation/f rotation_degrees/f scale/v pivot_offset/v pivot_offset_ratio/v size_flags_horizontal/i size_flags_vertical/i size_flags_stretch_ratio/f offset_transform_enabled/b offset_transform_position/v offset_transform_position_ratio/v offset_transform_scale/v offset_transform_rotation/f offset_transform_pivot/v offset_transform_pivot_ratio/v offset_transform_visual_only/b localize_numeral_system/b layout_direction/i translation_context/n auto_translate/b tooltip_text/s tooltip_auto_translate_mode/i focus_neighbor_left/NodePath focus_neighbor_top/NodePath focus_neighbor_right/NodePath focus_neighbor_bottom/NodePath focus_next/NodePath focus_previous/NodePath focus_mode/i focus_behavior_recursive/i mouse_filter/i mouse_behavior_recursive/i mouse_force_pass_scroll_events/b mouse_default_cursor_shape/i shortcut_context/Object accessibility_name/s accessibility_description/s accessibility_live/i accessibility_controls_nodes/? accessibility_described_by_nodes/? accessibility_labeled_by_nodes/? accessibility_flow_to_nodes/? theme/Theme theme_type_variation/s|_gui_input/1 accept_event/0 get_maximum_size/0v get_combined_maximum_size/0v get_minimum_size/0v get_combined_minimum_size/0v is_propagating_maximum_size/0b get_bound_minimum_size/0v set_anchors_preset/12 set_offsets_preset/13 set_anchors_and_offsets_preset/13 set_anchor/24 get_anchor/1f set_offset/2 get_offset/1f set_anchor_and_offset/34 set_begin/1 set_end/1 set_position/12 set_size/12 reset_size/0 set_global_position/12 get_begin/0v get_end/0v get_combined_pivot_offset/0v get_parent_area_size/0v get_screen_position/0v get_rect/0Rect2 get_global_rect/0Rect2 get_focus_mode/0? get_focus_mode_with_override/0? get_focus_behavior_recursive/0? has_focus/01b grab_focus/01 release_focus/0 find_prev_valid_focus/0Control find_next_valid_focus/0Control find_valid_focus_neighbor/1Control set_h_size_flags/1 get_h_size_flags/0? set_stretch_ratio/1 get_stretch_ratio/0f set_v_size_flags/1 get_v_size_flags/0? get_theme_type_variation/0n begin_bulk_theme_override/0 end_bulk_theme_override/0 add_theme_icon_override/2 add_theme_stylebox_override/2 add_theme_font_override/2 add_theme_font_size_override/2 add_theme_color_override/2 add_theme_constant_override/2 remove_theme_icon_override/1 remove_theme_stylebox_override/1 remove_theme_font_override/1 remove_theme_font_size_override/1 remove_theme_color_override/1 remove_theme_constant_override/1 get_theme_icon/12Texture2D get_theme_stylebox/12StyleBox get_theme_font/12Font get_theme_font_size/12i get_theme_color/12c get_theme_constant/12i has_theme_icon_override/1b has_theme_stylebox_override/1b has_theme_font_override/1b has_theme_font_size_override/1b has_theme_color_override/1b has_theme_constant_override/1b has_theme_icon/12b has_theme_stylebox/12b has_theme_font/12b has_theme_font_size/12b has_theme_color/12b has_theme_constant/12b get_theme_default_base_scale/0f get_theme_default_font/0Font get_theme_default_font_size/0i get_parent_control/0Control set_h_grow_direction/1 get_h_grow_direction/0? set_v_grow_direction/1 get_v_grow_direction/0? get_tooltip_auto_translate_mode/0? get_tooltip/01s set_default_cursor_shape/1 get_default_cursor_shape/0? get_cursor_shape/01? set_focus_neighbor/2 get_focus_neighbor/1NodePath force_drag/2 accessibility_drag/0 accessibility_drop/0 get_accessibility_live/0? get_mouse_filter/0? get_mouse_filter_with_override/0? get_mouse_behavior_recursive/0? set_force_pass_scroll_events/1 is_force_pass_scroll_events/0b is_clipping_contents/0b grab_click_focus/0 set_drag_forwarding/3 set_drag_preview/1 is_drag_successful/0b warp_mouse/1 get_shortcut_context/0N update_maximum_size/0 update_minimum_size/0 get_layout_direction/0? is_layout_rtl/0b is_auto_translating/0b is_localizing_numeral_system/0b|resized gui_input mouse_entered mouse_exited focus_entered focus_exited size_flags_changed maximum_size_changed minimum_size_changed theme_changed|FocusMode FOCUS_ FocusBehaviorRecursive MouseBehaviorRecursive MOUSE_ CursorShape CURSOR_ LayoutPreset PRESET_ LayoutPresetMode SizeFlags SIZE_ MouseFilter GrowDirection GROW_ Anchor ANCHOR_ LayoutDirection LAYOUT_ TextDirection TEXT_ NOTIFICATION_
Engine|Object|print_error_messages/b print_to_stdout/b physics_ticks_per_second/i max_physics_steps_per_frame/i max_fps/i time_scale/f physics_jitter_fix/f|get_physics_interpolation_fraction/0f get_frames_drawn/0i get_frames_per_second/0f get_physics_frames/0i get_process_frames/0i get_main_loop/0MainLoop get_version_info/0d get_author_info/0d get_copyright_info/0? get_donor_info/0d get_license_info/0d get_license_text/0s get_architecture_name/0s is_in_physics_frame/0b has_singleton/1b get_singleton/1Object register_singleton/2 unregister_singleton/1 get_singleton_list/0PackedStringArray register_script_language/1? unregister_script_language/1? get_script_language_count/0i get_script_language/1ScriptLanguage capture_script_backtraces/01? is_editor_hint/0b is_embedded_in_editor/0b get_write_movie_path/0s is_printing_to_stdout/0b is_printing_error_messages/0b||
FileAccess|RefCounted|big_endian/b|open/2FileAccess! open_encrypted/34FileAccess! open_encrypted_with_pass/3FileAccess! open_compressed/23FileAccess! get_open_error/0?! create_temp/14FileAccess! get_file_as_bytes/1PackedByteArray! get_file_as_string/1s! resize/1? flush/0 get_path/0s get_path_absolute/0s is_open/0b seek/1 seek_end/01 get_position/0i get_length/0i eof_reached/0b get_8/0i get_16/0i get_32/0i get_64/0i get_half/0f get_float/0f get_double/0f get_real/0f get_buffer/1PackedByteArray get_line/0s get_csv_line/01PackedStringArray get_as_text/0s get_md5/1s! get_sha256/1s! get_error/0? get_var/01V store_8/1b store_16/1b store_32/1b store_64/1b store_half/1b store_float/1b store_double/1b store_real/1b store_buffer/1b store_line/1b store_csv_line/12b store_string/1b store_var/12b store_pascal_string/1b get_pascal_string/0s close/0 file_exists/1b! get_modified_time/1i! get_access_time/1i! get_size/1i! get_unix_permissions/1?! set_unix_permissions/2?! get_hidden_attribute/1b! set_hidden_attribute/2?! set_read_only_attribute/2?! get_read_only_attribute/1b! get_extended_attribute/2PackedByteArray! get_extended_attribute_string/2s! set_extended_attribute/3?! set_extended_attribute_string/3?! remove_extended_attribute/2?! get_extended_attributes_list/1PackedStringArray!||ModeFlags READ_ WRITE_ CompressionMode COMPRESSION_ UnixPermissionFlags UNIX_
GridContainer|Container|columns/i|||
HBoxContainer|BoxContainer||||
HSlider|Slider||||
Input|Object|mouse_mode/i use_accumulated_input/b emulate_mouse_from_touch/b emulate_touch_from_mouse/b ignore_joypad_on_unfocused_application/b|is_anything_pressed/0b is_key_pressed/1b is_physical_key_pressed/1b is_key_label_pressed/1b is_mouse_button_pressed/1b is_joy_button_pressed/2b is_action_pressed/12b is_action_just_pressed/12b is_action_just_released/12b is_action_just_pressed_by_event/23b is_action_just_released_by_event/23b get_action_strength/12f get_action_raw_strength/12f get_axis/2f get_vector/45v add_joy_mapping/12 remove_joy_mapping/1 is_joy_known/1b get_joy_axis/2f get_joy_name/1s get_joy_guid/1s get_joy_info/1d should_ignore_device/2b get_connected_joypads/0? get_joy_vibration_strength/1v get_joy_vibration_duration/1f get_joy_vibration_remaining_duration/1f is_joy_vibrating/1b has_joy_vibration/1b start_joy_vibration/34 stop_joy_vibration/1 vibrate_handheld/02 is_ignoring_joypad_on_unfocused_application/0b get_gravity/0Vector3 get_accelerometer/0Vector3 get_magnetometer/0Vector3 get_gyroscope/0Vector3 get_joy_accelerometer/1Vector3 get_joy_gravity/1Vector3 get_joy_gyroscope/1Vector3 get_joy_motion_sensors_rate/1f is_joy_motion_sensors_enabled/1b set_joy_motion_sensors_enabled/2 has_joy_motion_sensors/1b start_joy_motion_sensors_calibration/1 stop_joy_motion_sensors_calibration/1 clear_joy_motion_sensors_calibration/1 get_joy_motion_sensors_calibration/1d set_joy_motion_sensors_calibration/2 is_joy_motion_sensors_calibrated/1b is_joy_motion_sensors_calibrating/1b set_gravity/1 set_accelerometer/1 set_magnetometer/1 set_gyroscope/1 set_joy_light/2 has_joy_light/1b get_last_mouse_velocity/0v get_last_mouse_screen_velocity/0v get_mouse_button_mask/0? get_mouse_mode/0? warp_mouse/1 action_press/12 action_release/1 set_default_cursor_shape/01 get_current_cursor_shape/0? set_custom_mouse_cursor/13 parse_input_event/1 is_using_accumulated_input/0b flush_buffered_events/0 is_emulating_mouse_from_touch/0b is_emulating_touch_from_mouse/0b|joy_connection_changed|MouseMode MOUSE_ CursorShape CURSOR_
InputEvent|Resource|device/i|is_action/12b is_action_pressed/13b is_action_released/12b get_action_strength/12f is_canceled/0b is_pressed/0b is_released/0b is_echo/0b as_text/0s is_match/12b is_action_type/0b accumulate/1b xformed_by/12InputEvent||DEVICE_
InputEventAction|InputEvent|action/n pressed/b strength/f event_index/i|||
JSON|Resource|data/V|stringify/14s! parse_string/1V! parse/12? get_parsed_text/0s get_error_line/0i get_error_message/0s from_native/12V! to_native/12V!||
Label|Control|text/s label_settings/LabelSettings horizontal_alignment/i vertical_alignment/i autowrap_mode/i autowrap_trim_flags/i justification_flags/i paragraph_separator/s clip_text/b text_overrun_behavior/i ellipsis_char/s uppercase/b tab_stops/PackedFloat32Array lines_skipped/i max_lines_visible/i visible_characters/i visible_characters_behavior/i visible_ratio/f text_direction/i language/s structured_text_bidi_override/i structured_text_bidi_override_options/a|get_horizontal_alignment/0? get_vertical_alignment/0? get_text_direction/0? get_autowrap_mode/0? get_autowrap_trim_flags/0? get_justification_flags/0? is_clipping_text/0b get_text_overrun_behavior/0? get_line_height/01i get_line_count/0i get_visible_line_count/0i get_total_character_count/0i get_visible_characters_behavior/0? get_structured_text_bidi_override/0? get_character_bounds/1Rect2||
LineEdit|Control|text/s placeholder_text/s alignment/i max_length/i editable/b keep_editing_on_text_submit/b expand_to_text_length/b context_menu_enabled/b emoji_menu_enabled/b backspace_deletes_composite_character_enabled/b clear_button_enabled/b shortcut_keys_enabled/b middle_mouse_paste_enabled/b selecting_enabled/b deselect_on_focus_loss_enabled/b drag_and_drop_selection_enabled/b flat/b draw_control_chars/b select_all_on_focus/b virtual_keyboard_enabled/b virtual_keyboard_show_on_focus/b virtual_keyboard_type/i caret_blink/b caret_blink_interval/f caret_column/i caret_force_displayed/b caret_mid_grapheme/b secret/b secret_character/s text_direction/i language/s structured_text_bidi_override/i structured_text_bidi_override_options/a right_icon/Texture2D icon_expand_mode/i right_icon_scale/f|has_ime_text/0b cancel_ime/0 apply_ime/0 set_horizontal_alignment/1 get_horizontal_alignment/0? edit/01 unedit/0 is_editing/0b is_editing_kept_on_text_submit/0b clear/0 select/02 select_all/0 deselect/0 has_undo/0b has_redo/0b has_selection/0b get_selected_text/0s get_selection_from_column/0i get_selection_to_column/0i get_text_direction/0? get_structured_text_bidi_override/0? set_placeholder/1 get_placeholder/0s get_next_composite_character_column/1i get_previous_composite_character_column/1i get_scroll_offset/0f set_expand_to_text_length_enabled/1 is_expand_to_text_length_enabled/0b set_caret_blink_enabled/1 is_caret_blink_enabled/0b set_caret_mid_grapheme_enabled/1 is_caret_mid_grapheme_enabled/0b insert_text_at_caret/1 delete_char_at_caret/0 delete_text/2 menu_option/1 get_menu/0PopupMenu is_menu_visible/0b get_virtual_keyboard_type/0? get_icon_expand_mode/0?|text_changed text_change_rejected text_submitted editing_toggled|MenuItems MENU_ VirtualKeyboardType KEYBOARD_ ExpandMode EXPAND_
MainLoop|Object||_physics_process/1b _process/1b|on_request_permissions_result|NOTIFICATION_
MarginContainer|Container||||
Marker2D|Node2D|gizmo_extents/f|||
Node|Object|name/n unique_name_in_owner/b scene_file_path/s owner/N multiplayer/MultiplayerAPI process_mode/i process_priority/i process_physics_priority/i process_thread_group/i process_thread_group_order/i process_thread_messages/i physics_interpolation_mode/i auto_translate_mode/i editor_description/s|_process/1 _physics_process/1 _enter_tree/0 _exit_tree/0 _ready/0 _input/1 _unhandled_input/1 _unhandled_key_input/1 print_orphan_nodes/0! get_orphan_node_ids/0?! add_sibling/12 add_child/13 remove_child/1 reparent/12 get_child_count/01i get_children/01? get_child/12N has_node/1b get_node/1N get_node_or_null/1N get_parent/0N find_child/13N find_children/14? find_parent/1N has_node_and_resource/1b get_node_and_resource/1a is_inside_tree/0b is_part_of_edited_scene/0b is_ancestor_of/1b is_greater_than/1b get_path/0NodePath get_path_to/12NodePath add_to_group/12 remove_from_group/1 is_in_group/1b move_child/2 get_groups/0? get_index/01i print_tree/0 print_tree_pretty/0 get_tree_string/0s get_tree_string_pretty/0s propagate_notification/1 propagate_call/13 set_physics_process/1 get_physics_process_delta_time/0f is_physics_processing/0b get_process_delta_time/0f set_process/1 set_physics_process_priority/1 get_physics_process_priority/0i is_processing/0b set_process_input/1 is_processing_input/0b set_process_shortcut_input/1 is_processing_shortcut_input/0b set_process_unhandled_input/1 is_processing_unhandled_input/0b set_process_unhandled_key_input/1 is_processing_unhandled_key_input/0b get_process_mode/0? can_process/0b get_process_thread_group/0? get_process_thread_messages/0? queue_accessibility_update/0 get_accessibility_element/0RID set_display_folded/1 is_displayed_folded/0b set_process_internal/1 is_processing_internal/0b set_physics_process_internal/1 is_physics_processing_internal/0b get_physics_interpolation_mode/0? is_physics_interpolated/0b is_physics_interpolated_and_enabled/0b reset_physics_interpolation/0 get_auto_translate_mode/0? can_auto_translate/0b set_translation_domain_inherited/0 get_window/0Window get_last_exclusive_window/0Window get_tree/0SceneTree create_tween/0Tween duplicate/01N replace_by/12 set_scene_instance_load_placeholder/1 get_scene_instance_load_placeholder/0b set_editable_instance/2 is_editable_instance/1b get_viewport/0Viewport queue_free/0 request_ready/0 is_node_ready/0b set_multiplayer_authority/12 get_multiplayer_authority/0i is_multiplayer_authority/0b rpc_config/2 get_node_rpc_config/0V atr/12s atr_n/34s rpc/19? rpc_id/29? update_configuration_warnings/0 call_deferred_thread_group/19V set_deferred_thread_group/2 notify_deferred_thread_group/1 call_thread_safe/19V set_thread_safe/2 notify_thread_safe/1|ready renamed tree_entered tree_exiting tree_exited child_entered_tree child_exiting_tree child_order_changed replacing_by editor_description_changed editor_state_changed|ProcessMode PROCESS_ ProcessThreadGroup ProcessThreadMessages FLAG_ PhysicsInterpolationMode PHYSICS_ DuplicateFlags DUPLICATE_ InternalMode INTERNAL_ AutoTranslateMode AUTO_ NOTIFICATION_
Node2D|CanvasItem|position/v rotation/f rotation_degrees/f scale/v skew/f transform/Transform2D global_position/v global_rotation/f global_rotation_degrees/f global_scale/v global_skew/f global_transform/Transform2D|rotate/1 move_local_x/12 move_local_y/12 translate/1 global_translate/1 apply_scale/1 look_at/1 get_angle_to/1f to_local/1v to_global/1v get_relative_transform_to_parent/1Transform2D||
OS|Object|low_processor_usage_mode/b low_processor_usage_mode_sleep_usec/i delta_smoothing/b|get_entropy/1PackedByteArray get_system_ca_certificates/0s get_connected_midi_inputs/0PackedStringArray open_midi_inputs/0 close_midi_inputs/0 alert/12 crash/1 is_in_low_processor_usage_mode/0b is_delta_smoothing_enabled/0b get_processor_count/0i get_processor_name/0s get_system_fonts/0PackedStringArray get_system_font_path/14s get_system_font_path_for_text/27PackedStringArray get_executable_path/0s read_string_from_stdin/01s read_buffer_from_stdin/01PackedByteArray get_stdin_type/0? get_stdout_type/0? get_stderr_type/0? execute/25i execute_with_pipe/23d create_process/23i create_instance/1i open_with_program/2? kill/1? shell_open/1? shell_show_in_file_manager/12? is_process_running/1b get_process_exit_code/1i get_process_id/0i has_environment/1b get_environment/1s set_environment/2 unset_environment/1 get_name/0s get_distribution_name/0s get_version/0s get_version_alias/0s get_cmdline_args/0PackedStringArray get_cmdline_user_args/0PackedStringArray get_video_adapter_driver_info/0PackedStringArray set_restart_on_exit/12 is_restart_on_exit_set/0b get_restart_on_exit_arguments/0PackedStringArray delay_usec/1 delay_msec/1 get_locale/0s get_locale_language/0s get_model_name/0s is_userfs_persistent/0b is_stdout_verbose/0b is_debug_build/0b get_static_memory_usage/0i get_static_memory_peak_usage/0i get_memory_info/0d move_to_trash/1? get_user_data_dir/0s get_system_dir/12s get_config_dir/0s get_data_dir/0s get_cache_dir/0s get_temp_dir/0s get_unique_id/0s get_keycode_string/1s is_keycode_unicode/1b find_keycode_from_string/1? set_use_file_access_save_and_swap/1 set_thread_name/1? get_thread_caller_id/0i get_main_thread_id/0i has_feature/1b is_sandboxed/0b request_permission/1b request_permissions/0b get_granted_permissions/0PackedStringArray revoke_granted_permissions/0 add_logger/1 remove_logger/1||RenderingDriver RENDERING_ SystemDir SYSTEM_ StdHandleType STD_
Object|||get_class/0s is_class/1b set/2 get/1V set_indexed/2 get_indexed/1V get_property_list/0? get_method_list/0? property_can_revert/1b property_get_revert/1V notification/12 to_string/0s get_instance_id/0i set_script/1 get_script/0V set_meta/2 remove_meta/1 get_meta/12V has_meta/1b get_meta_list/0? add_user_signal/12 has_user_signal/1b remove_user_signal/1 emit_signal/19? call/19V call_deferred/19V set_deferred/2 callv/2V has_method/1b get_method_argument_count/1i has_signal/1b get_signal_list/0? get_signal_connection_list/1? get_incoming_connections/0? connect/23? disconnect/2 is_connected/2b has_connections/1b set_block_signals/1 is_blocking_signals/0b notify_property_list_changed/0 set_message_translation/1 can_translate_messages/0b tr/12s tr_n/34s get_translation_domain/0n set_translation_domain/1 is_queued_for_deletion/0b cancel_free/0|script_changed property_list_changed|ConnectFlags CONNECT_ NOTIFICATION_
PackedScene|Resource||pack/1? instantiate/01N can_instantiate/0b get_state/0SceneState||GenEditState GEN_
Panel|Control||||
PanelContainer|Container||||
PhysicsBody2D|CollisionObject2D||move_and_collide/14KinematicCollision2D test_move/25b get_gravity/0v get_collision_exceptions/0? add_collision_exception_with/1 remove_collision_exception_with/1||
ProgressBar|Range|fill_mode/i show_percentage/b indeterminate/b editor_preview_indeterminate/b|is_percentage_shown/0b is_editor_preview_indeterminate_enabled/0b||FillMode FILL_
PropertyTweener|Tweener||from/1PropertyTweener from_current/0PropertyTweener as_relative/0PropertyTweener set_trans/1PropertyTweener set_ease/1PropertyTweener set_custom_interpolator/1PropertyTweener set_delay/1PropertyTweener||
RandomNumberGenerator|RefCounted|seed/i state/i|randi/0i randf/0f randfn/02f randf_range/2f randi_range/2i rand_weighted/1i randomize/0||
Range|Control|min_value/f max_value/f step/f page/f value/f ratio/f exp_edit/b rounded/b allow_greater/b allow_lesser/b|get_min/0f get_max/0f get_as_ratio/0f set_value_no_signal/1 set_min/1 set_max/1 set_as_ratio/1 set_use_rounded_values/1 is_using_rounded_values/0b set_exp_ratio/1 is_ratio_exp/0b is_greater_allowed/0b is_lesser_allowed/0b share/1 unshare/0|value_changed changed|
RefCounted|Object||init_ref/0b reference/0b unreference/0b get_reference_count/0i||
Resource|RefCounted|resource_local_to_scene/b resource_path/s resource_name/s resource_scene_unique_id/s|set_path/1 take_over_path/1 get_path/0s set_path_cache/1 set_name/1 get_name/0s get_rid/0RID set_local_to_scene/1 is_local_to_scene/0b get_local_scene/0N setup_local_to_scene/0 reset_state/0 set_id_for_path/2 get_id_for_path/1s is_built_in/0b generate_scene_unique_id/0s! set_scene_unique_id/1 get_scene_unique_id/0s emit_changed/0 duplicate/01Resource duplicate_deep/01Resource copy_from_resource/1?|changed setup_local_to_scene_requested|DeepDuplicateMode DEEP_
RigidBody2D|PhysicsBody2D|mass/f physics_material_override/PhysicsMaterial gravity_scale/f center_of_mass_mode/i center_of_mass/v inertia/f sleeping/b can_sleep/b lock_rotation/b freeze/b freeze_mode/i custom_integrator/b continuous_cd/i contact_monitor/b max_contacts_reported/i linear_velocity/v linear_damp_mode/i linear_damp/f angular_velocity/f angular_damp_mode/i angular_damp/f constant_force/v constant_torque/f|get_center_of_mass_mode/0? get_linear_damp_mode/0? get_angular_damp_mode/0? get_contact_count/0i set_use_custom_integrator/1 is_using_custom_integrator/0b is_contact_monitor_enabled/0b set_continuous_collision_detection_mode/1 get_continuous_collision_detection_mode/0? set_axis_velocity/1 apply_central_impulse/01 apply_impulse/12 apply_torque_impulse/1 apply_central_force/1 apply_force/12 apply_torque/1 add_constant_central_force/1 add_constant_force/12 add_constant_torque/1 is_able_to_sleep/0b set_lock_rotation_enabled/1 is_lock_rotation_enabled/0b set_freeze_enabled/1 is_freeze_enabled/0b get_freeze_mode/0? get_colliding_bodies/0?|body_shape_entered body_shape_exited body_entered body_exited sleeping_state_changed|FreezeMode FREEZE_ CenterOfMassMode CENTER_ DampMode DAMP_ CCDMode CCD_
SceneTree|MainLoop|auto_accept_quit/b quit_on_go_back/b debug_collisions_hint/b debug_paths_hint/b debug_navigation_hint/b paused/b edited_scene_root/N current_scene/N root/N multiplayer_poll/b physics_interpolation/b|get_root/0Window has_group/1b is_accessibility_enabled/0b is_accessibility_supported/0b is_debugging_collisions_hint/0b is_debugging_paths_hint/0b is_debugging_navigation_hint/0b set_pause/1 create_timer/14SceneTreeTimer create_tween/0Tween get_processed_tweens/0? get_node_count/0i get_frame/0i quit/01 set_physics_interpolation_enabled/1 is_physics_interpolation_enabled/0b queue_delete/1 call_group_flags/39 notify_group_flags/3 set_group_flags/4 call_group/29 notify_group/2 set_group/3 get_nodes_in_group/1? get_first_node_in_group/1N get_node_count_in_group/1i change_scene_to_file/1? change_scene_to_packed/1? change_scene_to_node/1? reload_current_scene/0? unload_current_scene/0 set_multiplayer/12 get_multiplayer/01MultiplayerAPI set_multiplayer_poll_enabled/1 is_multiplayer_poll_enabled/0b|tree_changed scene_changed tree_process_mode_changed node_added node_removed node_renamed node_configuration_warning_changed process_frame physics_frame|GroupCallFlags GROUP_
SceneTreeTimer|RefCounted|time_left/f||timeout|
ScrollContainer|Container|follow_focus/b draw_focus_border/b scroll_horizontal/i scroll_vertical/i scroll_horizontal_custom_step/f scroll_vertical_custom_step/f horizontal_scroll_mode/i vertical_scroll_mode/i scroll_horizontal_by_default/b scroll_deadzone/i scroll_hint_mode/i tile_scroll_hint/b|set_h_scroll/1 get_h_scroll/0i set_v_scroll/1 get_v_scroll/0i set_horizontal_custom_step/1 get_horizontal_custom_step/0f set_vertical_custom_step/1 get_vertical_custom_step/0f get_horizontal_scroll_mode/0? get_vertical_scroll_mode/0? set_deadzone/1 get_deadzone/0i get_scroll_hint_mode/0? is_scroll_hint_tiled/0b is_following_focus/0b get_h_scroll_bar/0HScrollBar get_v_scroll_bar/0VScrollBar ensure_control_visible/1|scroll_started scroll_ended|ScrollMode SCROLL_ ScrollHintMode
Slider|Range|editable/b scrollable/b tick_count/i ticks_on_borders/b ticks_position/i|set_ticks/1 get_ticks/0i get_ticks_position/0?|drag_started drag_ended|TickPosition TICK_
Sprite2D|Node2D|texture/Texture2D centered/b offset/v flip_h/b flip_v/b hframes/i vframes/i frame/i frame_coords/Vector2i region_enabled/b region_rect/Rect2 region_filter_clip_enabled/b|is_flipped_h/0b is_flipped_v/0b is_pixel_opaque/1b get_rect/0Rect2|frame_changed texture_changed|
StaticBody2D|PhysicsBody2D|physics_material_override/PhysicsMaterial constant_linear_velocity/v constant_angular_velocity/f|||
Texture|Resource||||
Texture2D|Texture||_draw/4 get_format/0? get_mipmap_count/0i get_width/0i get_height/0i get_size/0v has_alpha/0b has_mipmaps/0b draw/24 draw_rect/35 draw_rect_region/36 get_image/0Image create_placeholder/0Resource||
TextureProgressBar|Range|fill_mode/i radial_initial_angle/f radial_fill_degrees/f radial_center_offset/v nine_patch_stretch/b stretch_margin_left/i stretch_margin_top/i stretch_margin_right/i stretch_margin_bottom/i texture_under/Texture2D texture_over/Texture2D texture_progress/Texture2D texture_progress_offset/v tint_under/c tint_over/c tint_progress/c|set_under_texture/1 get_under_texture/0Texture2D set_progress_texture/1 get_progress_texture/0Texture2D set_over_texture/1 get_over_texture/0Texture2D set_fill_degrees/1 get_fill_degrees/0f set_stretch_margin/2 get_stretch_margin/1i||FillMode FILL_
TextureRect|Control|texture/Texture2D expand_mode/i stretch_mode/i flip_h/b flip_v/b|get_expand_mode/0? is_flipped_h/0b is_flipped_v/0b get_stretch_mode/0?||ExpandMode EXPAND_ StretchMode STRETCH_
Time|Object||get_datetime_dict_from_unix_time/1d get_date_dict_from_unix_time/1d get_time_dict_from_unix_time/1d get_datetime_string_from_unix_time/12s get_date_string_from_unix_time/1s get_time_string_from_unix_time/1s get_datetime_dict_from_datetime_string/2d get_datetime_string_from_datetime_dict/2s get_unix_time_from_datetime_dict/1i get_unix_time_from_datetime_string/1i get_offset_string_from_offset_minutes/1s get_datetime_dict_from_system/01d get_date_dict_from_system/01d get_time_dict_from_system/01d get_datetime_string_from_system/02s get_date_string_from_system/01s get_time_string_from_system/01s get_time_zone_from_system/0d get_unix_time_from_system/0f get_ticks_msec/0i get_ticks_usec/0i||Month MONTH_ Weekday WEEKDAY_
Timer|Node|process_callback/i wait_time/f one_shot/b autostart/b paused/b ignore_time_scale/b time_left/f|has_autostart/0b start/01 stop/0 is_ignoring_time_scale/0b is_stopped/0b set_timer_process_callback/1 get_timer_process_callback/0?|timeout|TimerProcessCallback TIMER_
Tween|RefCounted||tween_property/4PropertyTweener tween_interval/1IntervalTweener tween_callback/1CallbackTweener tween_method/4MethodTweener tween_subtween/1SubtweenTweener tween_await/1AwaitTweener custom_step/1b stop/0 pause/0 play/0 kill/0 get_total_elapsed_time/0f has_tweeners/0b is_running/0b is_valid/0b bind_node/1Tween set_process_mode/1Tween set_pause_mode/1Tween set_ignore_time_scale/01Tween set_parallel/01Tween set_loops/01Tween get_loops_left/0i set_speed_scale/1Tween set_trans/1Tween set_ease/1Tween parallel/0Tween chain/0Tween interpolate_value/6V!|step_finished loop_finished finished|TweenProcessMode TWEEN_ TweenPauseMode TransitionType TRANS_ EaseType EASE_
Tweener|RefCounted|||finished|
VBoxContainer|BoxContainer||||
Viewport|Node|~/V||size_changed gui_focus_changed|PositionalShadowAtlasQuadrantSubdiv SHADOW_ Scaling3DMode SCALING_ MSAA MSAA_ AnisotropicFiltering ANISOTROPY_ ScreenSpaceAA SCREEN_ RenderInfo RENDER_ RenderInfoType DebugDraw DEBUG_ DefaultCanvasItemTextureFilter DEFAULT_ DefaultCanvasItemTextureRepeat SDFOversize SDF_ SDFScale VRSMode VRS_ VRSUpdateMode
Window|Viewport|~/V||window_input nonclient_window_input files_dropped mouse_entered mouse_exited focus_entered focus_exited close_requested go_back_requested visibility_changed about_to_popup theme_changed dpi_changed titlebar_changed title_changed output_max_linear_value_changed|Mode MODE_ Flags FLAG_ ContentScaleMode CONTENT_ ContentScaleAspect ContentScaleStretch LayoutDirection LAYOUT_ WindowInitialPosition WINDOW_ NOTIFICATION_
`;
  const TIP = `
String|||casecmp_to/1i nocasecmp_to/1i naturalcasecmp_to/1i naturalnocasecmp_to/1i filecasecmp_to/1i filenocasecmp_to/1i length/0i substr/12s get_slice/2s get_slicec/2s get_slice_count/1i find/12i findn/12i count/13i countn/13i rfind/12i rfindn/12i match/1b matchn/1b begins_with/1b ends_with/1b is_subsequence_of/1b is_subsequence_ofn/1b bigrams/0PackedStringArray similarity/1f format/12s replace/2s replacen/2s replace_char/2s replace_chars/2s remove_char/1s remove_chars/1s repeat/1s reverse/0s insert/2s erase/12s capitalize/0s to_camel_case/0s to_pascal_case/0s to_snake_case/0s to_kebab_case/0s split/03PackedStringArray rsplit/03PackedStringArray split_floats/12PackedFloat64Array join/1s to_upper/0s to_lower/0s left/1s right/1s strip_edges/02s strip_escapes/0s lstrip/1s rstrip/1s get_extension/0s get_basename/0s path_join/1s unicode_at/1i indent/1s dedent/0s hash/0i md5_text/0s sha1_text/0s sha256_text/0s md5_buffer/0PackedByteArray sha1_buffer/0PackedByteArray sha256_buffer/0PackedByteArray is_empty/0b contains/1b containsn/1b is_absolute_path/0b is_relative_path/0b simplify_path/0s get_base_dir/0s get_file/0s xml_escape/01s xml_unescape/0s uri_encode/0s uri_decode/0s uri_file_decode/0s c_escape/0s c_unescape/0s json_escape/0s validate_node_name/0s validate_filename/0s is_valid_ascii_identifier/0b is_valid_unicode_identifier/0b is_valid_identifier/0b is_valid_int/0b is_valid_float/0b is_valid_hex_number/01b is_valid_html_color/0b is_valid_ip_address/0b is_valid_filename/0b to_int/0i to_float/0f hex_to_int/0i bin_to_int/0i lpad/12s rpad/12s pad_decimals/1s pad_zeros/1s trim_prefix/1s trim_suffix/1s to_ascii_buffer/0PackedByteArray to_utf8_buffer/0PackedByteArray to_utf16_buffer/0PackedByteArray to_utf32_buffer/0PackedByteArray to_wchar_buffer/0PackedByteArray to_multibyte_char_buffer/01PackedByteArray hex_decode/0PackedByteArray num_scientific/1s! num/12s! num_int64/13s! num_uint64/13s! chr/1s! humanize_size/1s!||
Array|||size/0i is_empty/0b clear/0 hash/0i assign/1 get/1V set/2 push_back/1 push_front/1 append/1 append_array/1 resize/1i insert/2i remove_at/1 fill/1 erase/1 front/0V back/0V pick_random/0V find/12i find_custom/12i rfind/12i rfind_custom/12i count/1i has/1b pop_back/0V pop_front/0V pop_at/1V sort/0 sort_custom/1 shuffle/0 bsearch/12i bsearch_custom/23i reverse/0 duplicate/01a duplicate_deep/01a slice/14a filter/1a map/1a reduce/12V any/1b all/1b max/0V min/0V is_typed/0b is_same_typed/1b get_typed_builtin/0i get_typed_class_name/0n get_typed_script/0V make_read_only/0 is_read_only/0b||
Dictionary|||size/0i is_empty/0b clear/0 assign/1 sort/0 merge/12 merged/12d has/1b has_all/1b find_key/1V erase/1b hash/0i keys/0a values/0a duplicate/01d duplicate_deep/01d get/12V get_or_add/12V set/2b is_typed/0b is_typed_key/0b is_typed_value/0b is_same_typed/1b is_same_typed_key/1b is_same_typed_value/1b get_typed_key_builtin/0i get_typed_value_builtin/0i get_typed_key_class_name/0n get_typed_value_class_name/0n get_typed_key_script/0V get_typed_value_script/0V make_read_only/0 is_read_only/0b recursive_equal/2b||
Vector2||x/f y/f|angle/0f angle_to/1f angle_to_point/1f direction_to/1v distance_to/1f distance_squared_to/1f length/0f length_squared/0f limit_length/01v normalized/0v is_normalized/0b is_equal_approx/1b is_zero_approx/0b is_finite/0b posmod/1v posmodv/1v project/1v lerp/2v slerp/2v cubic_interpolate/4v cubic_interpolate_in_time/7v bezier_interpolate/4v bezier_derivative/4v max_axis_index/0i min_axis_index/0i move_toward/2v rotated/1v orthogonal/0v floor/0v ceil/0v round/0v aspect/0f dot/1f slide/1v bounce/1v reflect/1v cross/1f abs/0v sign/0v clamp/2v clampf/2v snapped/1v snappedf/1v min/1v minf/1v max/1v maxf/1v from_angle/1v!||ZERO ONE INF LEFT RIGHT UP DOWN
Vector2i||x/i y/i|aspect/0f max_axis_index/0i min_axis_index/0i distance_to/1f distance_squared_to/1i length/0f length_squared/0i sign/0Vector2i abs/0Vector2i clamp/2Vector2i clampi/2Vector2i snapped/1Vector2i snappedi/1Vector2i min/1Vector2i mini/1Vector2i max/1Vector2i maxi/1Vector2i||ZERO ONE MIN MAX LEFT RIGHT UP DOWN
Rect2||position/v size/v end/v|get_center/0v get_area/0f has_area/0b has_point/1b is_equal_approx/1b is_finite/0b intersects/12b encloses/1b intersection/1Rect2 merge/1Rect2 expand/1Rect2 get_support/1v grow/1Rect2 grow_side/2Rect2 grow_individual/4Rect2 abs/0Rect2||
Color||r/f g/f b/f a/f r8/i g8/i b8/i a8/i h/f s/f v/f ok_hsl_h/f ok_hsl_s/f ok_hsl_l/f|to_argb32/0i to_abgr32/0i to_rgba32/0i to_argb64/0i to_abgr64/0i to_rgba64/0i to_html/01s clamp/02c inverted/0c lerp/2c lightened/1c darkened/1c blend/1c get_luminance/0f srgb_to_linear/0c linear_to_srgb/0c is_equal_approx/1b hex/1c! hex64/1c! html/1c! html_is_valid/1b! from_string/2c! from_hsv/34c! from_ok_hsl/34c! from_rgbe9995/1c! from_rgba8/34c!||~
Callable|||create/2Callable! callv/1V is_null/0b is_custom/0b is_standard/0b is_valid/0b get_object/0Object get_object_id/0i get_method/0n get_argument_count/0i get_bound_arguments_count/0i get_bound_arguments/0a get_unbound_arguments_count/0i hash/0i bindv/1Callable unbind/1Callable call/09V call_deferred/09 rpc/09 rpc_id/19 bind/09Callable||
Signal|||is_null/0b get_object/0Object get_object_id/0i get_name/0n connect/12i disconnect/1 is_connected/1b get_connections/0a has_connections/0b emit/09||
`;
  const ISLEV =
    'sin/1f cos/1f tan/1f sinh/1f cosh/1f tanh/1f asin/1f acos/1f atan/1f atan2/2f asinh/1f acosh/1f atanh/1f sqrt/1f fmod/2f fposmod/2f posmod/2i floor/1V floorf/1f floori/1i ceil/1V ceilf/1f ceili/1i round/1V roundf/1f roundi/1i abs/1V absf/1f absi/1i sign/1V signf/1f signi/1i snapped/2V snappedf/2f snappedi/2i pow/2f log/1f exp/1f is_nan/1b is_inf/1b is_equal_approx/2b is_zero_approx/1b is_finite/1b ease/2f step_decimals/1i lerp/3V lerpf/3f cubic_interpolate/5f cubic_interpolate_angle/5f cubic_interpolate_in_time/8f cubic_interpolate_angle_in_time/8f bezier_interpolate/5f bezier_derivative/5f angle_difference/2f lerp_angle/3f inverse_lerp/3f remap/5f smoothstep/3f move_toward/3f rotate_toward/3f deg_to_rad/1f rad_to_deg/1f linear_to_db/1f db_to_linear/1f wrap/3V wrapi/3i wrapf/3f max/29V maxi/2i maxf/2f min/29V mini/2i minf/2f clamp/3V clampi/3i clampf/3f nearest_po2/1i pingpong/2f randomize/0 randi/0i randf/0f randi_range/2i randf_range/2f randfn/2f seed/1 rand_from_seed/1PackedInt64Array weakref/1V typeof/1i type_convert/2V str/19s error_string/1s type_string/1s print/19 print_rich/19 printerr/19 printt/19 prints/19 printraw/19 print_verbose/19 push_error/19 push_warning/19 var_to_str/1s str_to_var/1V var_to_bytes/1PackedByteArray bytes_to_var/1V var_to_bytes_with_objects/1PackedByteArray bytes_to_var_with_objects/1V hash/1i instance_from_id/1Object is_instance_id_valid/1b is_instance_valid/1b rid_allocate_id/0i rid_from_int64/1RID is_same/2b convert/2V type_exists/1b char/1s ord/1i range/09a load/1Resource preload/1Resource inst_to_dict/1d dict_to_inst/1V Color8/34c print_debug/09 print_stack/0 get_stack/0a len/1i is_instance_of/2b assert/12';
  const YERLESIK =
    'bool int float String Vector2 Vector2i Rect2 Rect2i Vector3 Vector3i Transform2D Vector4 Vector4i Plane Quaternion AABB Basis Transform3D Projection Color StringName NodePath RID Callable Signal Dictionary Array PackedByteArray PackedInt32Array PackedInt64Array PackedFloat32Array PackedFloat64Array PackedStringArray PackedVector2Array PackedVector3Array PackedColorArray PackedVector4Array';
  const DIGER =
    'AESContext AStar2D AStar3D AStarGrid2D AcceptDialog AccessibilityServer AimModifier3D AnimatableBody2D AnimatableBody3D AnimatedSprite3D AnimatedTexture Animation AnimationLibrary AnimationRootNode AnimationTree Area3D AreaLight3D ArrayMesh ArrayOccluder3D AspectRatioContainer AtlasTexture AudioBusLayout AudioListener2D AudioListener3D AudioSample AudioSamplePlayback AudioServer AwaitTweener BackBufferCopy BaseMaterial3D BitMap BlitMaterial Bone2D BoneAttachment3D BoneConstraint3D BoneMap BoneTwistDisperser3D BoxMesh BoxOccluder3D BoxShape3D ButtonGroup CCDIK3D CallbackTweener Camera3D CameraAttributes CameraAttributesPhysical CameraAttributesPractical CameraFeed CameraServer CameraTexture CanvasGroup CanvasItemMaterial CanvasModulate CanvasTexture CapsuleMesh CapsuleShape2D CapsuleShape3D ChainIK3D CharFXTransform CharacterBody3D CheckBox CheckButton CircleShape2D ClassDB CodeEdit CodeHighlighter CollisionObject3D CollisionPolygon2D CollisionPolygon3D CollisionShape3D ColorPalette ColorPicker ColorPickerButton Compositor CompositorEffect CompressedCubemap CompressedCubemapArray CompressedTexture2D CompressedTexture2DArray CompressedTexture3D CompressedTextureLayered ConcavePolygonShape2D ConcavePolygonShape3D ConeTwistJoint3D ConfigFile ConfirmationDialog ConvertTransformModifier3D ConvexPolygonShape2D ConvexPolygonShape3D CopyTransformModifier3D Crypto Cubemap CubemapArray Curve Curve2D Curve3D CurveTexture CurveXYZTexture CylinderMesh CylinderShape3D DPITexture DTLSServer DampedSpringJoint2D Decal DirAccess DirectionalLight2D DirectionalLight3D DisplayServer DrawableTexture2D EncodedObjectAsID EngineDebugger EngineProfiler Environment Expression ExternalTexture FABRIK3D FBXDocument FBXState FastNoiseLite FileDialog FileSystemDock FlowContainer FogMaterial FogVolume FoldableGroup Font FontFile FontVariation FramebufferCacheRD GDScript GDScriptLanguageProtocol GDScriptSyntaxHighlighter GDScriptTextDocument GDScriptWorkspace Generic6DOFJoint3D Geometry2D Geometry3D GeometryInstance3D GodotInstance Gradient GradientTexture1D GradientTexture2D GraphEdit GraphElement GraphFrame GraphNode GridMap GridMapEditorPlugin GrooveJoint2D HFlowContainer HMACContext HScrollBar HSeparator HSplitContainer HashingContext HeightMapShape3D HingeJoint3D IKModifier3D IP Image ImageFormatLoader ImageFormatLoaderExtension ImageTexture ImageTexture3D ImageTextureLayered ImmediateMesh ImporterMesh ImporterMeshInstance3D InputEventFromWindow InputEventGesture InputEventJoypadButton InputEventJoypadMotion InputEventKey InputEventMIDI InputEventMagnifyGesture InputEventMouse InputEventMouseButton InputEventMouseMotion InputEventPanGesture InputEventScreenDrag InputEventScreenTouch InputEventShortcut InputEventWithModifiers InputMap InstancePlaceholder IntervalTweener ItemList IterateIK3D JNISingleton JSONRPC JacobianIK3D JavaObject JavaScriptBridge JavaScriptObject Joint2D Joint3D KinematicCollision2D KinematicCollision3D Label3D LabelSettings Light2D Light3D LightOccluder2D LightmapGI LightmapGIData LightmapProbe Lightmapper LightmapperRD LimitAngularVelocityModifier3D Line2D LinkButton Logger Marker3D Marshalls Material MenuBar MenuButton Mesh MeshConvexDecompositionSettings MeshDataTool MeshInstance2D MeshInstance3D MeshLibrary MeshTexture MethodTweener MissingNode MissingResource MobileVRInterface ModifierBoneTarget3D MovieWriter MultiMesh MultiMeshInstance2D MultiMeshInstance3D Mutex NativeMenu NinePatchRect Node3D Node3DGizmo Noise NoiseTexture2D NoiseTexture3D ORMMaterial3D Occluder3D OfflineMultiplayerPeer OggPacketSequence OggPacketSequencePlayback OmniLight3D OptimizedTranslation OptionButton PCKPacker PackedDataContainer PackedDataContainerRef PanoramaSkyMaterial Parallax2D ParallaxBackground ParallaxLayer ParticleProcessMaterial Path2D Path3D PathFollow2D PathFollow3D Performance PhysicalBone2D PhysicalBone3D PhysicalBoneSimulator3D PhysicalSkyMaterial PhysicsBody3D PhysicsMaterial PinJoint2D PinJoint3D PlaceholderCubemap PlaceholderCubemapArray PlaceholderMaterial PlaceholderMesh PlaceholderTexture2D PlaceholderTexture2DArray PlaceholderTexture3D PlaceholderTextureLayered PlaneMesh PointLight2D PointMesh Polygon2D PolygonOccluder3D PolygonPathFinder Popup PopupMenu PopupPanel PortableCompressedTexture2D PrimitiveMesh PrismMesh ProceduralSkyMaterial ProjectSettings QuadMesh QuadOccluder3D RayCast2D RayCast3D RectangleShape2D ReferenceRect ReflectionProbe RegEx RegExMatch RemoteTransform2D RemoteTransform3D RenderData RenderDataExtension RenderDataRD RenderSceneBuffers RenderSceneBuffersConfiguration RenderSceneBuffersExtension RenderSceneBuffersRD RenderSceneData RenderSceneDataExtension RenderSceneDataRD ResourceLoader ResourcePreloader ResourceSaver ResourceUID RetargetModifier3D RibbonTrailMesh RichTextEffect RichTextLabel RigidBody3D RootMotionView SceneMultiplayer SceneReplicationConfig SceneState Script ScriptBacktrace ScrollBar SegmentShape2D Semaphore SeparationRayShape2D SeparationRayShape3D Separator Shader ShaderGlobalsOverride ShaderInclude ShaderIncludeDB ShaderMaterial Shape2D Shape3D ShapeCast2D ShapeCast3D Shortcut Skeleton2D Skeleton3D Skin SkinReference Sky SliderJoint3D SocketServer SoftBody3D SphereMesh SphereOccluder3D SphereShape3D SpinBox SplineIK3D SplitContainer SpotLight3D SpringArm3D SpringBoneCollision3D SpringBoneCollisionCapsule3D SpringBoneCollisionPlane3D SpringBoneCollisionSphere3D SpringBoneSimulator3D Sprite3D SpriteBase3D SpriteFrames StandardMaterial3D StaticBody3D StatusIndicator StyleBox StyleBoxEmpty StyleBoxFlat StyleBoxLine StyleBoxTexture SubViewport SubViewportContainer SubtweenTweener SurfaceTool SyntaxHighlighter SystemFont TCPServer TLSOptions TabBar TabContainer TextEdit TextLine TextMesh TextParagraph Texture2DArray Texture2DArrayRD Texture2DRD Texture3D Texture3DRD TextureButton TextureCubemapArrayRD TextureCubemapRD TextureLayered TextureLayeredRD Theme ThemeDB Thread TileData TileMap TileMapLayer TileMapPattern TileSet TileSetAtlasSource TileSetScenesCollectionSource TileSetSource TorusMesh TouchScreenButton Translation TranslationDomain TranslationServer Tree TreeItem TriangleMesh TubeTrailMesh TwoBoneIK3D UDPServer UDSServer UPNP UPNPDevice UndoRedo UniformSetCacheRD VFlowContainer VScrollBar VSeparator VSlider VSplitContainer VehicleBody3D VehicleWheel3D VideoStream VideoStreamPlayback VideoStreamPlayer VideoStreamTheora ViewportTexture VisibleOnScreenEnabler2D VisibleOnScreenEnabler3D VisibleOnScreenNotifier2D VisibleOnScreenNotifier3D VisualInstance3D VoxelGI VoxelGIData WeakRef WebXRInterface WorkerThreadPool World2D World3D WorldBoundaryShape2D WorldBoundaryShape3D WorldEnvironment X509Certificate XMLParser ZIPPacker ZIPReader';
  const TEKIL =
    'Performance Engine ProjectSettings OS Time ClassDB TextServerManager NavigationServer2DManager PhysicsServer2DManager NavigationServer3DManager PhysicsServer3DManager NavigationMeshGenerator IP Geometry2D Geometry3D ResourceLoader ResourceSaver Marshalls TranslationServer Input InputMap EngineDebugger GDExtensionManager ResourceUID WorkerThreadPool ThemeDB EditorInterface GDScriptLanguageProtocol JavaClassWrapper JavaScriptBridge AccessibilityServer AudioServer CameraServer DisplayServer NativeMenu RenderingServer NavigationServer2D NavigationServer3D PhysicsServer2D PhysicsServer3D XRServer';
  const ENUMLAR =
    'Side Corner Orientation ClockDirection HorizontalAlignment VerticalAlignment InlineAlignment EulerOrder Key KeyModifierMask KeyLocation MouseButton MouseButtonMask JoyButton JoyAxis MIDIMessage Error PropertyHint PropertyUsageFlags MethodFlags Variant';
  /* bu metot gerçek Godot'ta o tipte var mı? */
  const tipte = (t, ad) => {
    const c = api().tip.get(t);
    return !!c && c.f.has(ad);
  };
  root.GDDenetle = { metotMesaj, tipte, denetle, returnIpucu, gercek, yakin, islem, uyar, T };
})(typeof window !== 'undefined' ? window : globalThis);
