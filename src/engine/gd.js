/* gd.js — GDScript'in öğretim amaçlı bir alt kümesi için yorumlayıcı.
   Lexer -> Parser (AST) -> ağaç yürüten Runtime. Ayrıca basit 2D fizik (Body/World) ve Sim. */
(function (root) {
  'use strict';

  class GDError extends Error {
    constructor(msg, line) {
      super(msg);
      this.line = line || 0;
    }
  }
  const err = (m, l, takildi) => {
    const e = new GDError(m, l);
    if (takildi) e.takildi = true;
    throw e;
  };

  /* ---------------- değer tipleri ---------------- */
  class F {
    constructor(v) {
      this.v = v;
    }
  } // float
  class V2 {
    constructor(x, y, i) {
      this.x = x;
      this.y = y;
      this.i = !!i;
    } // Vector2 / Vector2i
    with(n, v) {
      const k = num(v);
      const val = this.i ? Math.trunc(k) : k;
      return n === 'x' ? new V2(val, this.y, this.i) : new V2(this.x, val, this.i);
    }
  }
  class GDict {
    constructor() {
      this.m = new Map();
    }
    static key(k) {
      if (typeof k === 'string') return 's' + k;
      if (typeof k === 'number') return 'n' + k;
      if (k instanceof F) return 'f' + (k.v + 0);
      if (k === null) return 'z';
      if (typeof k === 'boolean') return 'b' + k;
      if (k instanceof V2) return (k.i ? 'i' : 'v') + (k.x + 0) + ',' + (k.y + 0);
      if (k instanceof GObj) return 'o' + k.id;
      return 'x' + gstr(k);
    }
    get(k) {
      const e = this.m.get(GDict.key(k));
      return e ? e[1] : undefined;
    }
    has(k) {
      return this.m.has(GDict.key(k));
    }
    set(k, v) {
      const kk = GDict.key(k);
      const e = this.m.get(kk);
      if (e) e[1] = v;
      else this.m.set(kk, [k, v]);
    }
    del(k) {
      return this.m.delete(GDict.key(k));
    }
    keys() {
      return [...this.m.values()].map(e => e[0]);
    }
    values() {
      return [...this.m.values()].map(e => e[1]);
    }
    get size() {
      return this.m.size;
    }
  }
  class R2 {
    constructor(p, s) {
      this.p = p;
      this.s = s;
    }
  } // Rect2
  class Col {
    constructor(r, g, b, a) {
      this.c = [r, g, b, a === undefined ? 1 : a];
    }
  } // Color
  let OBJ_ID = 1;
  class GObj {
    constructor(cls, host) {
      this.cls = cls;
      this.host = host || null;
      this.f = new Map();
      this.sig = new Map();
      this.id = OBJ_ID++;
    }
  }
  class GClass {
    constructor(node, outer) {
      this.node = node;
      this.name = node.name;
      this.outer = outer;
      this.base = null;
      this.funcs = node.funcs;
      this.consts = new Map();
      this.inner = new Map();
      this.types = new Map();
      this.svars = new Map();
      this.acc = null;
      this.native = null;
    }
  }
  class GCallable {
    constructor(o) {
      Object.assign(this, o);
    }
  }
  class GSignal {
    constructor(name) {
      this.name = name;
      this.conns = [];
      this.once = [];
    }
  }
  class NS {
    constructor(name, o) {
      this.name = name;
      Object.assign(this, o);
      for (const k of ['props', 'methods']) if (this[k]) this[k] = Object.assign(Object.create(null), this[k]);
    }
  }

  const isF = x => x instanceof F;
  const num = x => (x instanceof F ? x.v : x);
  const isNum = x => typeof x === 'number' || x instanceof F;

  function typeName(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'boolean') return 'bool';
    if (typeof v === 'number') return 'int';
    if (v instanceof F) return 'float';
    if (typeof v === 'string') return 'String';
    if (Array.isArray(v)) return 'Array';
    if (v instanceof GDict) return 'Dictionary';
    if (v instanceof V2) return v.i ? 'Vector2i' : 'Vector2';
    if (v instanceof R2) return 'Rect2';
    if (v instanceof Col) return 'Color';
    if (v instanceof GObj) return v.cls.name || 'Object';
    if (v instanceof GClass) return 'GDScript';
    if (v instanceof GCallable || typeof v === 'function') return 'Callable';
    if (v instanceof GSignal) return 'Signal';
    if (v instanceof NS) return v.name;
    return 'Variant';
  }

  function fmtFloat(x) {
    if (Number.isNaN(x)) return 'nan';
    if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf';
    if (Object.is(x, -0)) x = 0;
    const a = Math.abs(x),
      d = a > 10 ? Math.max(0, 14 - Math.floor(Math.log10(a))) : 14;
    return nokta(a >= 1e21 ? BigInt(x).toString() : x.toFixed(d));
  }
  /* İsim gerçek Godot'ta varsa "yanlış" değil "burada yok" de */
  const burada = (ad, m) =>
    root.GDDenetle && root.GDDenetle.gercek(ad)
      ? '"' + ad + '" Godot\'ta var ama bu alıştırma alanında yok. Kodun yanlış değil; burada başka bir yol dene.'
      : m;
  /* özellik başka bir node türünde varsa (StaticBody2D üstünde body_entered) hangi türde olduğunu söyle */
  const baskaTur = (o, ad) => {
    const t = o.cls && o.cls.native;
    if (!t) return null;
    for (const n in NATIVE) {
      const d = NATIVE[n];
      if (d.signals.includes(ad) || ad in d.props || ad in d.methods)
        return '"' + ad + '" ' + t + ' içinde yok, ' + n + ' içinde var. Node türünü kontrol et.';
    }
    return null;
  };
  const nokta = t => (t.includes('.') ? t.replace(/0+$/, '').replace(/\.$/, '.0') : t + '.0').replace(/^-0\.0$/, '0.0');
  /* Vector2 ve Color sayıları 32 bittir, Godot onları daha kısa yazar */
  function fmtReal(x) {
    if (!Number.isFinite(x) || Math.abs(x) >= 1e6) return fmtFloat(x);
    x = Math.fround(x);
    const a = Math.abs(x);
    return nokta(x.toFixed(a > 10 ? Math.max(0, 6 - Math.floor(Math.log10(a))) : 6));
  }
  /* Kendini içeren dizi sonsuza kadar yazılmasın */
  const YAZILAN = [];
  /* Tek adımda çok iş yapan yerler (büyük dizide arama, iç içe veriyi yazma, kopyalama) işini buraya bildirir, süre sınırı orada da tutar.
   BASI: en dıştaki çağrının ilk ağır işi. Çağrı bitince ya da tarayıcıya sıra gelince sıfırlanır. */
  const PAY = 20000;
  let IS = 0,
    BASI = 0;
  const UZUN =
    'Kodun bitmesi çok uzun sürdü, durdurdum. Bir döngü hiç bitmiyor ya da aynı işi tekrar tekrar yapıyor olabilir.';
  function yuk(n) {
    if ((IS += n) < PAY) return;
    IS = 0;
    const t = Date.now();
    if (!BASI) {
      BASI = t;
      Promise.resolve().then(() => {
        BASI = 0;
      });
    }
    if (t > (BITIS || BASI + SURE)) err(UZUN, 0, true);
  }
  function icice(v, f) {
    if (YAZILAN.includes(v)) return Array.isArray(v) ? '[...]' : '{...}';
    YAZILAN.push(v);
    try {
      return f();
    } finally {
      YAZILAN.pop();
    }
  }
  function gstr(v, nested) {
    if (v === null || v === undefined) return '<null>';
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (typeof v === 'number') return String(v);
    if (v instanceof F) return fmtFloat(v.v);
    if (typeof v === 'string') return nested ? JSON.stringify(v) : v;
    if (Array.isArray(v)) {
      yuk(v.length + 1);
      return icice(v, () => '[' + v.map(x => gstr(x, true)).join(', ') + ']');
    }
    if (v instanceof GDict) yuk(v.size + 1);
    if (v instanceof GDict)
      return icice(v, () =>
        v.size
          ? '{ ' + [...v.m.values()].map(([k, x]) => gstr(k, true) + ': ' + gstr(x, true)).join(', ') + ' }'
          : '{  }',
      );
    if (v instanceof V2) return '(' + (v.i ? v.x : fmtReal(v.x)) + ', ' + (v.i ? v.y : fmtReal(v.y)) + ')';
    if (v instanceof R2) return '[P: ' + gstr(v.p) + ', S: ' + gstr(v.s) + ']';
    if (v instanceof Col) return '(' + v.c.map(fmtReal).join(', ') + ')';
    if (v instanceof GObj)
      return (
        (v.host && v.host.p && v.host.p.get('name') ? v.host.p.get('name') + ':' : '') +
        '<' +
        (v.cls.name || 'Object') +
        '#' +
        v.id +
        '>'
      );
    if (v instanceof GSignal) return 'Signal(' + v.name + ')';
    if (v instanceof GCallable) return 'Callable(' + (v.name || 'lambda') + ')';
    if (v instanceof GClass) return '<GDScript ' + (v.name || '') + '>';
    return String(v);
  }
  function truthy(v) {
    if (v === null || v === undefined || v === false) return false;
    if (v === true) return true;
    if (typeof v === 'number') return v !== 0;
    if (v instanceof F) return v.v !== 0;
    if (typeof v === 'string') return v !== '';
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof GDict) return v.size > 0;
    if (v instanceof V2) return v.x !== 0 || v.y !== 0;
    return true;
  }
  /* Dizi ve sözlük içinde Godot 1 ile 1.0'ı ayrı sayar. tol verilirse (ders testleri) bu ayrıma bakılmaz. */
  const ayni = (a, b, tol) =>
    (tol || !((isNum(a) && isNum(b) && isF(a) !== isF(b)) || (a instanceof V2 && b instanceof V2 && a.i !== b.i))) &&
    eq(a, b, tol);
  function eq(a, b, tol) {
    if (a === b) return true;
    if (isNum(a) && isNum(b)) {
      const x = num(a),
        y = num(b);
      if (x === y) return true;
      return !!tol && Math.abs(x - y) <= tol * Math.max(1, Math.abs(x), Math.abs(y));
    }
    if (a instanceof V2 && b instanceof V2) return eq(a.x, b.x, tol) && eq(a.y, b.y, tol);
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      yuk(a.length + 1);
      for (let i = 0; i < a.length; i++) if (!ayni(a[i], b[i], tol)) return false;
      return true;
    }
    if (a instanceof R2 && b instanceof R2) return eq(a.p, b.p, tol) && eq(a.s, b.s, tol);
    if (a instanceof Col && b instanceof Col) return a.c.every((x, i) => Math.abs(x - b.c[i]) < 1e-5);
    if (a instanceof GCallable && b instanceof GCallable)
      return a.kind === 'method' && b.kind === 'method' && a.obj === b.obj && a.name === b.name;
    if (a instanceof GDict && b instanceof GDict) {
      if (a.size !== b.size) return false;
      yuk(a.size + 1);
      for (const [k, [ok, v]] of a.m) {
        const e =
          b.m.get(k) ||
          (tol && (k[0] === 'n' || k[0] === 'f') ? b.m.get((k[0] === 'n' ? 'f' : 'n') + k.slice(1)) : undefined);
        if (!e || !ayni(v, e[1], tol)) return false;
      }
      return true;
    }
    return false;
  }
  /* == ile karşılaştırılabilir mi? Godot farklı tiplerde hata verir (null her şeyle karşılaştırılır) */
  const esTur = v => (isNum(v) ? 'n' : v instanceof GObj || v instanceof GClass || v instanceof NS ? 'o' : typeName(v));
  const esOlur = (a, b) => a === null || b === null || a === undefined || b === undefined || esTur(a) === esTur(b);
  function cmp(a, b) {
    // sort() için
    if (isNum(a) && isNum(b)) return num(a) - num(b);
    if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
    if (a instanceof V2 && b instanceof V2) return a.x - b.x || a.y - b.y;
    if (typeof a === 'boolean' && typeof b === 'boolean') return a - b;
    if (Array.isArray(a) && Array.isArray(b)) {
      for (let i = 0; i < a.length && i < b.length; i++) if (!eq(a[i], b[i])) return cmp(a[i], b[i]);
      return a.length - b.length;
    }
    if (typeName(a) === typeName(b)) return 0;
    return typeName(a) < typeName(b) ? -1 : 1;
  }

  /* ---------------- lexer ---------------- */
  const KW = new Set([
    'var',
    'const',
    'func',
    'return',
    'if',
    'elif',
    'else',
    'for',
    'in',
    'while',
    'break',
    'continue',
    'pass',
    'match',
    'true',
    'false',
    'null',
    'and',
    'or',
    'not',
    'class',
    'class_name',
    'extends',
    'signal',
    'enum',
    'self',
    'static',
    'is',
    'as',
    'when',
    'super',
    'await',
  ]);
  const OPS = [
    '**=',
    '<<=',
    '>>=',
    '==',
    '!=',
    '<=',
    '>=',
    '&&',
    '||',
    '+=',
    '-=',
    '*=',
    '/=',
    '%=',
    '&=',
    '|=',
    '^=',
    '**',
    '->',
    ':=',
    '<<',
    '>>',
    '+',
    '-',
    '*',
    '/',
    '%',
    '<',
    '>',
    '=',
    '!',
    '(',
    ')',
    '[',
    ']',
    '{',
    '}',
    ',',
    ':',
    '.',
    '&',
    '|',
    '^',
    '~',
    '@',
    '$',
    ';',
  ];
  const IDS = /[A-Za-z_À-ÖØ-öø-ɏ]/,
    IDC = /[A-Za-z0-9_À-ÖØ-öø-ɏ]/;
  /* Telefon klavyesinin eklediği karakterler: metni sınırlayan kıvrık tırnaklar, bölünmez boşluk ve kısa çizgi düz karşılığına çevrilir.
   Yorumlara ve metnin içindeki tırnaklara dokunulmaz; satır sayısı değişmez. */
  const CIFT = '"“”„‟«»',
    TEK = "'‘’‚‛",
    OZEL = /[“”„‟«»‘’‚‛\u00A0\u2000-\u200A\u202F\u205F\u3000\u200B-\u200E\u2060\uFEFF\u2010-\u2013\u2212]/;
  function duzelt(src) {
    if (!OZEL.test(src)) return src;
    let o = '',
      i = 0;
    const n = src.length;
    const bos = c => /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/.test(c),
      gizli = c => /[\u200B-\u200E\u2060\uFEFF]/.test(c);
    while (i < n) {
      const c = src[i];
      if (c === '#') {
        while (i < n && src[i] !== '\n') o += src[i++];
        continue;
      }
      if (gizli(c)) {
        i++;
        continue;
      }
      if (bos(c)) {
        o += ' ';
        i++;
        continue;
      }
      if (/[\u2010-\u2013\u2212]/.test(c)) {
        o += '-';
        i++;
        continue;
      }
      const S = CIFT.includes(c) ? CIFT : TEK.includes(c) ? TEK : null;
      if (!S) {
        o += c;
        i++;
        continue;
      }
      const q = S[0],
        uc = c === q && src.startsWith(q + q + q, i);
      if (uc) {
        const j = src.indexOf(q + q + q, i + 3),
          e = j < 0 ? n : j + 3;
        o += src.slice(i, e);
        i = e;
        continue;
      }
      /* kapanış: düz tırnakla açıldıysa düz tırnak, satırda yoksa kıvrık olan; kıvrıkla açıldıysa ilk uygun tırnak */
      const bul = f => {
        for (let j = i + 1; j < n && src[j] !== '\n'; j++) {
          if (src[j] === '\\') {
            j++;
            continue;
          }
          if (f(src[j])) return j;
        }
        return -1;
      };
      let k = -1;
      if (c === q) k = bul(x => x === q);
      if (k < 0) k = bul(x => S.includes(x));
      if (k < 0) {
        o += q;
        i++;
        while (i < n && src[i] !== '\n') o += src[i++];
        continue;
      }
      o += q;
      for (let j = i + 1; j < k; j++)
        if (!gizli(src[j])) o += bos(src[j]) ? ' ' : src[j] === q && c !== q ? '\\' + q : src[j];
      o += q;
      i = k + 1;
    }
    return o;
  }
  const KACIS = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v', '\\': '\\', '"': '"', "'": "'" };
  /* metindeki \n \t \u00e7 gibi kaçışları çözer */
  function kacis(m, L, ham) {
    if (ham || !m.includes('\\')) return m;
    let o = '';
    for (let i = 0; i < m.length; i++) {
      if (m[i] !== '\\') {
        o += m[i];
        if (m[i] === '\n') L++;
        continue;
      }
      const c = m[++i];
      if (c in KACIS) o += KACIS[c];
      else if (c === '\n') L++;
      else if (c === 'u' || c === 'U') {
        const k = c === 'u' ? 4 : 6,
          h = m.substr(i + 1, k);
        if (!/^[0-9a-fA-F]+$/.test(h) || h.length < k)
          err('\\' + c + ' sonrasında ' + k + ' haneli bir kod olmalı, örneğin \\u00e7.', L);
        o += String.fromCodePoint(parseInt(h, 16));
        i += k;
      } else err('Metnin içinde "\\' + (c || '') + '" diye bir kaçış yok. Ters bölü yazdırmak istiyorsan \\\\ yaz.', L);
    }
    return o;
  }
  const YANLIS = {
    '—': 'Uzun çizgi (—) yerine eksi işareti (-) yaz.',
    '×': 'Çarpma için × değil * yaz.',
    '÷': 'Bölme için ÷ değil / yaz.',
    '≠': '≠ yerine != yaz.',
    '≤': '≤ yerine <= yaz.',
    '≥': '≥ yerine >= yaz.',
    '→': '→ yerine -> yaz.',
    '…': 'Üç nokta (…) burada kullanılamaz.',
    '?': 'GDScript\'te ? işareti yok. Kısa seçim için "a if şart else b" yaz.',
  };
  const KAPA = { ')': '(', ']': '[', '}': '{' };

  const TIRNAK = 'Bu satırda açtığın tırnak kapanmamış. Metnin sonuna da aynı tırnağı koy.';
  function lex(src, base) {
    base = base || 0;
    const T = [];
    const lines = duzelt(src.replace(/\r\n?/g, '\n')).split('\n');
    const ind = [0],
      ac = [];
    let girinti = null; /* dosyada ilk kullanılan girinti karakteri */
    let depth = 0,
      cont = false,
      fnTok = null;
    const lam = [];
    const lamEnd = L => {
      const m = lam.pop();
      if (T[T.length - 1].t !== 'NL' && T[T.length - 1].t !== 'DEDENT') T.push({ t: 'NL', line: L });
      while (ind[ind.length - 1] > m.base) {
        ind.pop();
        T.push({ t: 'DEDENT', line: L });
      }
      ind.pop();
      depth = m.depth;
    };
    for (let ln = 0; ln < lines.length; ln++) {
      let s = lines[ln];
      const L = ln + 1 + base;
      let i = 0,
        lw = 0;
      for (const ch of s) {
        if (ch === ' ') lw++;
        else if (ch === '\t') lw += 4;
        else break;
      }
      if (lam.length && depth === 0 && !cont && s.trim() && s.trim()[0] !== '#' && lw <= lam[lam.length - 1].base)
        lamEnd(L);
      if (depth === 0 && !cont) {
        let w = 0;
        while (i < s.length && (s[i] === ' ' || s[i] === '\t')) {
          w += s[i] === '\t' ? 4 : 1;
          i++;
        }
        if (i >= s.length || s[i] === '#') continue;
        if (i) {
          /* Godot'taki kural: bir dosyada ya hep Tab ya hep boşluk (boş ve yorum satırları ile parantez içi hariç) */
          const g = s.slice(0, i);
          if (g.includes(' ') && g.includes('\t'))
            err('Bu satırın başında hem Tab hem boşluk var. Baştaki boşlukları silip sadece Tab kullan.', L);
          if (!girinti) girinti = g[0];
          else if (g[0] !== girinti)
            err(
              girinti === '\t'
                ? "Bu satır boşlukla girintilenmiş ama yukarıda Tab kullandın. Baştaki boşlukları silip Tab'a bas."
                : 'Bu satır Tab ile girintilenmiş ama yukarıda boşluk kullandın. İkisi karışamaz; hepsini aynı yap.',
              L,
            );
        }
        const top = ind[ind.length - 1];
        if (w > top) {
          ind.push(w);
          T.push({ t: 'INDENT', line: L });
        } else if (w < top) {
          while (w < ind[ind.length - 1]) {
            ind.pop();
            T.push({ t: 'DEDENT', line: L });
          }
          if (w !== ind[ind.length - 1])
            err(
              'Bu satırın girintisi üstteki hiçbir blokla aynı hizada değil. Ait olduğu blokla aynı hizaya getir.',
              L,
            );
        }
      }
      cont = false;
      let any = false;
      while (i < s.length) {
        const c = s[i];
        if (c === ' ' || c === '\t') {
          i++;
          continue;
        }
        if (c === '#') break;
        if (c === '\\' && s.slice(i + 1).trim() === '') {
          cont = true;
          break;
        }
        any = true;
        if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) {
          let j = i,
            fl = false,
            v;
          if (c === '0' && /[xXbB]/.test(s[i + 1] || '')) {
            const hex = /[xX]/.test(s[i + 1]);
            j = i + 2;
            while (j < s.length && (hex ? /[0-9a-fA-F_]/ : /[01_]/).test(s[j])) j++;
            v = parseInt(s.slice(i + 2, j).replace(/_/g, ''), hex ? 16 : 2);
          } else {
            while (j < s.length && /[0-9_]/.test(s[j])) j++;
            if (s[j] === '.' && !/[A-Za-z_]/.test(s[j + 1] || '')) {
              fl = true;
              j++;
              while (j < s.length && /[0-9_]/.test(s[j])) j++;
            }
            if (/[eE]/.test(s[j] || '') && /[-+0-9]/.test(s[j + 1] || '')) {
              fl = true;
              j++;
              if (/[-+]/.test(s[j])) j++;
              while (j < s.length && /[0-9]/.test(s[j])) j++;
            }
            v = Number(s.slice(i, j).replace(/_/g, ''));
          }
          if (/__/.test(s.slice(i, j))) err('Sayının içinde yan yana iki alt çizgi olamaz.', L);
          if (IDS.test(s[j] || '')) {
            let k = j;
            while (IDC.test(s[k] || '')) k++;
            err('"' + s.slice(i, k) + '" okunamadı: isimler rakamla başlayamaz, sayının içinde de harf olamaz.', L);
          }
          T.push({ t: 'NUM', v, f: fl, line: L });
          i = j;
          continue;
        }
        const ham = c === 'r' && (s[i + 1] === '"' || s[i + 1] === "'");
        if (ham) i++;
        const tr = s[i];
        if ((tr === '"' || tr === "'") && s.startsWith(tr + tr + tr, i)) {
          let rest = s.slice(i + 3),
            buf = '',
            k;
          const L0 = L;
          const son = r => {
            for (let j = 0; j < r.length; j++) {
              if (r[j] === '\\') j++;
              else if (r.startsWith(tr + tr + tr, j)) return j;
            }
            return -1;
          };
          while ((k = son(rest)) < 0) {
            buf += rest + '\n';
            if (++ln >= lines.length) err('Üç tırnakla açtığın metin hiç kapanmıyor.', L0);
            rest = lines[ln];
          }
          T.push({ t: 'STR', v: kacis(buf + rest.slice(0, k), L0, ham), line: L });
          s = rest;
          i = k + 3;
          continue;
        }
        if (c === '$') {
          const m =
            /^\$(?:"([^"]*)"|((?:%?[A-Za-z_À-ɏ][A-Za-z0-9_À-ɏ]*|\.\.)(?:\/(?:[A-Za-z_À-ɏ][A-Za-z0-9_À-ɏ]*|\.\.))*))/.exec(
              s.slice(i),
            );
          if (!m) err('$ işaretinden sonra node yolu gelmeli, örn. $Zamanlayici', L);
          T.push({ t: 'NODE', v: m[1] !== undefined ? m[1] : m[2], line: L });
          i += m[0].length;
          continue;
        }
        const yuzde = c === '%' && /^%\s*(?:"([^"]*)"|(?=[A-Za-z_À-ɏ]))/.exec(s.slice(i));
        if (yuzde) {
          const q = T[T.length - 1],
            deger =
              q &&
              (['NUM', 'STR', 'ID', 'NODE'].includes(q.t) ||
                (q.t === 'OP' && [')', ']', '}'].includes(q.v)) ||
                (q.t === 'KW' && ['self', 'true', 'false', 'null'].includes(q.v)));
          if (!deger) {
            if (yuzde[1] !== undefined) {
              T.push({ t: 'NODE', v: '%' + yuzde[1], line: L });
              i += yuzde[0].length;
              continue;
            }
            let j = (i = i + yuzde[0].length - 1);
            if (s[i] !== '%') s = s.slice(0, i) + '%' + s.slice(i + 1);
            j++;
            while (j < s.length && IDC.test(s[j])) j++;
            T.push({ t: 'NODE', v: s.slice(i, j), line: L });
            i = j;
            continue;
          }
        }
        if (tr === '"' || tr === "'") {
          const son = (r, j) => {
            for (; j < r.length; j++) {
              if (r[j] === '\\') j++;
              else if (r[j] === tr) return j;
            }
            return -1;
          };
          let k = son(s, i + 1),
            buf = '',
            bas = i + 1;
          if (k < 0 && T.acik == null)
            T.acik =
              L; /* Godot metnin alt satırda sürmesine izin verir; ama çoğunlukla unutulmuş tırnaktır (bkz. parse) */
          while (k < 0) {
            buf += s.slice(bas) + '\n';
            bas = 0;
            if (++ln >= lines.length) err(TIRNAK, T.acik);
            s = lines[ln];
            k = son(s, 0);
          }
          T.push({ t: 'STR', v: kacis(buf + s.slice(bas, k), L, ham), line: L });
          i = k + 1;
          continue;
        }
        if ((c === '&' || c === '^') && (s[i + 1] === '"' || s[i + 1] === "'")) {
          i++;
          continue;
        }
        if (IDS.test(c)) {
          let j = i + 1;
          while (j < s.length && IDC.test(s[j])) j++;
          const w = s.slice(i, j);
          T.push({ t: KW.has(w) ? 'KW' : 'ID', v: w, line: L });
          if (w === 'func' && depth > 0) fnTok = { depth, base: lw, line: L };
          i = j;
          continue;
        }
        let op = null;
        for (const o of OPS)
          if (s.startsWith(o, i)) {
            op = o;
            break;
          }
        if (!op) err(YANLIS[c] || '"' + c + '" karakteri burada kullanılamaz. Yanlışlıkla yazıldıysa sil.', L);
        if (op === '(' || op === '[' || op === '{') {
          depth++;
          ac.push([op, L]);
        } else if (KAPA[op]) {
          const a = ac.pop();
          if (!a)
            err(
              'Fazladan bir "' +
                op +
                '" var; açılmamış bir parantezi kapatıyor. Sil ya da eksik "' +
                KAPA[op] +
                '" işaretini ekle.',
              L,
            );
          if (a[0] !== KAPA[op])
            err(
              '"' +
                a[0] +
                '" ile açtığın yeri "' +
                op +
                '" ile kapatamazsın' +
                (a[1] !== L ? ' (açılan satır: ' + a[1] + ')' : '') +
                '.',
              L,
            );
        }
        if (lam.length && depth === 0 && [')', ']', '}', ','].includes(op)) lamEnd(L);
        if (op === ')' || op === ']' || op === '}') depth = Math.max(0, depth - 1);
        T.push({ t: 'OP', v: op, line: L });
        i += op.length;
      }
      const son = T[T.length - 1];
      if (any && depth > 0 && fnTok && fnTok.line === L && fnTok.depth === depth && son.t === 'OP' && son.v === ':') {
        T.push({ t: 'NL', line: L });
        lam.push({ depth, base: lw });
        ind.push(lw);
        depth = 0;
        fnTok = null;
        continue;
      }
      if (any && depth === 0 && !cont) T.push({ t: 'NL', line: L });
    }
    const L = lines.length + base;
    if (ac.length) {
      const a = ac[ac.length - 1];
      err(
        'Bu satırda açtığın "' +
          a[0] +
          '" hiç kapanmıyor. Sonuna "' +
          Object.keys(KAPA).find(k => KAPA[k] === a[0]) +
          '" ekle.',
        a[1],
      );
    }
    if (T.length && T[T.length - 1].t !== 'NL' && T[T.length - 1].t !== 'DEDENT') T.push({ t: 'NL', line: L });
    while (ind.length > 1) {
      ind.pop();
      T.push({ t: 'DEDENT', line: L });
    }
    T.push({ t: 'EOF', line: L });
    return T;
  }

  /* ---------------- parser ---------------- */
  const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '**=', '&=', '|=', '^=', '<<=', '>>=']);
  const BINLV = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  const AYRIK = new Set(['assert', 'yield', 'namespace', 'trait', 'void', 'breakpoint', 'preload']); // isim olarak kullanılamayan kelimeler
  const NOTLAR = new Set([
    'tool',
    'icon',
    'static_unload',
    'abstract',
    'onready',
    'rpc',
    'warning_ignore',
    'warning_ignore_start',
    'warning_ignore_restore',
    'export',
  ]);
  const TIPLER = {
    int: 'int',
    float: 'float',
    double: 'float',
    string: 'String',
    String: 'String',
    bool: 'bool',
    boolean: 'bool',
    char: 'String',
    let: '',
    auto: '',
    dim: '',
    local: '',
    Vector2: 'Vector2',
    Array: 'Array',
    Dictionary: 'Dictionary',
  };
  function desc(t) {
    if (!t) return '?';
    if (t.t === 'NL') return 'satır sonu';
    if (t.t === 'INDENT') return 'girinti';
    if (t.t === 'DEDENT') return 'girinti azalması';
    if (t.t === 'EOF') return 'dosya sonu';
    if (t.t === 'STR') return '"' + t.v + '"';
    return String(t.v);
  }
  function classNode(name, line) {
    return {
      k: 'Class',
      name,
      line,
      vars: [],
      consts: [],
      funcs: new Map(),
      signals: [],
      enums: [],
      inner: new Map(),
      extendsName: null,
      className: null,
      decl: [],
    };
  }

  class Parser {
    constructor(T) {
      this.T = T;
      this.p = 0;
      this.blockEnd = false;
    }
    get cur() {
      return this.T[this.p];
    }
    isOp(v, k) {
      const t = this.T[this.p + (k || 0)];
      return t && t.t === 'OP' && t.v === v;
    }
    isKw(v, k) {
      const t = this.T[this.p + (k || 0)];
      return t && t.t === 'KW' && t.v === v;
    }
    /* := ya da arada boşlukla ": =" (Godot ikisini de kabul eder) */
    eatInfer() {
      if (this.eatOp(':=')) return true;
      const b = this.T[this.p + 1];
      if (this.isOp(':') && b && b.t === 'OP' && b.v === '=') {
        this.p += 2;
        return true;
      }
      return false;
    }
    eatOp(v) {
      if (this.isOp(v)) {
        this.p++;
        return true;
      }
      return false;
    }
    eatKw(v) {
      if (this.isKw(v)) {
        this.p++;
        return true;
      }
      return false;
    }
    fail(msg) {
      const t = this.cur;
      err(this.ipucu() || msg + ' (bulunan: ' + desc(t) + ')', t.line);
    }
    /* sık yapılan yazım hataları için özel mesaj */
    ipucu() {
      const t = this.cur,
        T = this.T,
        a = T[this.p - 1] || {},
        b = T[this.p + 1] || {},
        op = (x, v) => x.t === 'OP' && x.v === v;
      let i = this.p;
      while (i > 0 && T[i - 1].t !== 'NL' && T[i - 1].t !== 'INDENT' && T[i - 1].t !== 'DEDENT') i--;
      const s = T[i],
        n = T[i + 1] || {};
      if (s.t === 'ID' && n.t === 'ID') {
        if (/^(function|def|fn|fun|fonksiyon|Func|void)$/.test(s.v))
          return 'Fonksiyon "func" kelimesiyle başlar: func ' + n.v + '():';
        if (s.v in TIPLER && !['if', 'in'].includes(n.v))
          return 'Değişken "var" ile tanımlanır: var ' + n.v + (TIPLER[s.v] ? ': ' + TIPLER[s.v] : '') + ' = ...';
        if (/^(elseif|elsif|elif)$/i.test(s.v)) return '"' + s.v + '" değil elif yaz.';
        const k = s.v.toLocaleLowerCase('tr');
        if (k !== s.v && KW.has(k)) return '"' + s.v + '" değil ' + k + " yaz; GDScript'te büyük küçük harf önemli.";
        if (s.v === 'Var' || s.v === 'Const') return '"' + s.v + '" değil ' + s.v.toLowerCase() + ' yaz.';
      }
      if (s.t === 'ID' && /^(If|İf|For|While|Else|Elif|Elıf|Match|Return)$/.test(s.v))
        return (
          '"' + s.v + '" değil ' + s.v.toLowerCase().replace(/i̇|ı/g, 'i') + " yaz; GDScript'te büyük küçük harf önemli."
        );
      if (s.t === 'ID' && /^(elseif|elsif)$/.test(s.v)) return '"' + s.v + '" değil elif yaz.';
      if (s.t === 'ID' && s.v === 'print' && !op(n, '(')) return 'print parantez ister: print("merhaba")';
      if (t.t === 'KW' && t.v === 'if' && a.t === 'KW' && a.v === 'else')
        return 'GDScript\'te "else if" yok; bitişik olarak elif yaz.';
      if ((op(a, '+') && op(T[this.p - 2] || {}, '+')) || (op(a, '-') && op(T[this.p - 2] || {}, '-')))
        return (
          "GDScript'te " +
          a.v +
          a.v +
          ' yok. 1 ' +
          (a.v === '+' ? 'artırmak' : 'azaltmak') +
          ' için ' +
          ((T[this.p - 3] || {}).t === 'ID' ? T[this.p - 3].v : 'sayi') +
          ' ' +
          a.v +
          '= 1 yaz.'
        );
      if (op(t, '=') && op(b, '>')) return '=> diye bir işaret yok. "Büyük ya da eşit" için >= yaz.';
      if (op(t, '=') && op(b, '<')) return '=< diye bir işaret yok. "Küçük ya da eşit" için <= yaz.';
      if ((op(t, '=') && op(a, '=')) || (op(a, '==') && op(t, '='))) return "GDScript'te === yok; == yeterli.";
      if (op(t, '=') && s.t === 'KW' && s.v === 'for')
        return "GDScript'te for bir listeyi dolaşır: for i in range(10): yaz.";
      if (op(t, '=') && !op(a, '='))
        return s.t === 'KW' && ['var', 'const'].includes(s.v)
          ? 'Bir satırda tek "=" olabilir. İkinci değeri ayrı satırda ver; karşılaştırıyorsan == yaz.'
          : 'Tek "=" değer atar ve burada kullanılamaz. Karşılaştırmak için == yaz.';
      if (op(t, '{') && s.t === 'KW' && ['if', 'elif', 'else', 'for', 'while', 'func'].includes(s.v))
        return 'GDScript\'te blok { } ile açılmaz. Satırın sonuna ":" koy, alt satırları bir Tab içeri al.';
      if (t.t === 'ID' && t.v === 'then') return 'GDScript\'te "then" yok; onun yerine ":" koy.';
      if (op(a, ':') && op(t, ':')) return 'İki tane ":" yazmışsın, biri yeter.';
      return null;
    }
    expectOp(v, msg) {
      if (!this.eatOp(v)) this.fail(msg || '"' + v + '" bekleniyordu');
    }
    ident() {
      const t = this.cur;
      if (t.t === 'KW' && (t.v === 'match' || t.v === 'when')) {
        this.p++;
        return t.v;
      }
      if (t.t === 'KW' || (t.t === 'ID' && AYRIK.has(t.v)))
        this.fail('"' + t.v + '" GDScript\'in kendi kelimesi, isim olarak kullanılamaz. Başka bir isim seç');
      if (t.t !== 'ID') this.fail('Burada bir isim bekleniyordu');
      this.p++;
      return t.v;
    }
    endStmt() {
      const t = this.cur;
      if (t.t === 'NL') {
        this.p++;
        this.blockEnd = false;
        return;
      }
      if (this.isOp(';')) {
        while (this.isOp(';')) this.p++;
        if (this.cur.t === 'NL') this.p++;
        this.blockEnd = false;
        return;
      }
      if (t.t === 'EOF' || t.t === 'DEDENT') return;
      if (this.blockEnd) {
        this.blockEnd = false;
        return;
      }
      if (this.tekLam && t.t === 'OP' && [')', ']', '}', ','].includes(t.v)) return;
      const a = this.T[this.p - 1],
        b = this.T[this.p + 1];
      if (t.t === 'OP' && t.v === ',' && a && a.t === 'NUM' && b && b.t === 'NUM')
        err('Kodda ondalık sayı virgülle değil noktayla yazılır: ' + desc(a) + '.' + desc(b), t.line);
      if (t.t === 'KW' || t.t === 'ID' || t.t === 'STR' || t.t === 'NUM')
        this.fail(
          'Satır "' +
            desc(a) +
            '" sonrasında bitmeliydi. Arada bir işaret (+ , . gibi) eksik ya da iki satır birleşmiş olabilir',
        );
      this.fail('Satır burada bitmeliydi');
    }
    typeName() {
      let n = this.cur.t === 'ID' || this.cur.t === 'KW' ? this.cur.v : null;
      if (!n) this.fail('Burada bir tip adı bekleniyordu (int, float, String gibi)');
      this.p++;
      while (this.isOp('.')) {
        this.p++;
        n += '.' + this.ident();
      }
      this.tam = n; /* linter.js için: Dictionary'nin iç tipleriyle birlikte tam ad */
      if (this.isOp('[')) {
        this.p++;
        const el = this.typeName();
        let t2 = this.tam;
        if (this.eatOp(',')) {
          this.typeName();
          t2 += ', ' + this.tam;
        }
        this.expectOp(']');
        this.tam = n + '[' + t2 + ']';
        if (n === 'Array' && el !== 'Variant') n = 'Array[' + el + ']';
        else if (n === 'Dictionary') n = this.tam;
      }
      return n;
    }
    skipParens() {
      let d = 0;
      do {
        if (this.isOp('(')) d++;
        else if (this.isOp(')')) d--;
        this.p++;
      } while (d > 0 && this.cur.t !== 'EOF');
    }

    program() {
      const c = classNode('Script', 1);
      this.on = [];
      this.classBody(c, false);
      return c;
    }
    classBody(cls, inner) {
      for (;;) {
        const t = this.cur;
        if (t.t === 'EOF') return;
        if (t.t === 'DEDENT') {
          this.p++;
          if (inner) return;
          continue;
        }
        if (t.t === 'NL') {
          this.p++;
          continue;
        }
        if (t.t === 'INDENT')
          err(
            'Bu satır içeride ama üstünde ":" ile biten bir satır (func, if, for…) yok. Baştaki girintiyi sil.',
            t.line,
          );
        if (this.eatOp('@')) {
          const an = this.ident();
          if (!NOTLAR.has(an) && !an.startsWith('export_'))
            err(
              '"@' +
                an +
                '" diye bir işaret yok.' +
                (/^exp|^exo|^epo/.test(an)
                  ? ' @export mu demek istedin?'
                  : /^on|^re/.test(an)
                    ? ' @onready mi demek istedin?'
                    : ''),
              t.line,
            );
          if (this.isOp('(')) this.skipParens();
          if (an === 'onready') this.onready = true;
          else if (an === 'abstract') this.soyut = true;
          else if (an === 'export') this.exp = this.sakli = true;
          else if (an.startsWith('export_')) this.sakli = true;
          if (this.cur.t === 'NL') this.p++;
          continue;
        }
        if (this.isKw('extends')) {
          if (cls.decl.length || cls.extendsName)
            this.fail('extends satırı dosyanın en başında, bütün tanımlardan önce olmalı');
          this.p++;
          cls.extLine = t.line;
          cls.extendsName = this.typeName();
          this.endStmt();
          continue;
        }
        if (this.isKw('class_name')) {
          if (cls.decl.length || inner || cls.className)
            this.fail('class_name dosyanın başında, bütün tanımlardan önce olmalı');
          this.p++;
          cls.className = this.ident();
          if (this.eatKw('extends')) {
            cls.extLine = t.line;
            cls.extendsName = this.typeName();
          }
          this.endStmt();
          continue;
        }
        if (this.eatKw('pass')) {
          this.endStmt();
          continue;
        }
        const kaydet = (tur, ad, x) => {
          cls.decl.push({ tur, ad, line: t.line, x });
        }; /* tanım sırası: aynı isim denetimi için */
        if (this.isKw('var')) {
          const o = this.onready;
          this.onready = false;
          const e = this.exp;
          this.exp = false;
          const v = this.varDecl(true, true);
          v.onready = o;
          v.exp = e;
          v.sakli = this.sakli;
          this.sakli = false;
          cls.vars.push(v);
          kaydet('var', v.name, v);
          continue;
        }
        if (this.isKw('const')) {
          const k = this.constDecl(true);
          cls.consts.push(k);
          kaydet('const', k.name, k);
          continue;
        }
        if (this.eatKw('static')) {
          if (this.isKw('var')) {
            const v = this.varDecl(true, true);
            v.static = true;
            cls.vars.push(v);
            kaydet('var', v.name, v);
            continue;
          }
          if (!this.isKw('func')) this.fail('static sonrası func ya da var bekleniyordu');
          const f = this.func();
          f.static = true;
          cls.funcs.set(f.name, f);
          kaydet('func', f.name, f);
          continue;
        }
        if (this.isKw('func')) {
          const f = this.func();
          if (!f.name) err('Sınıf seviyesindeki fonksiyonun bir adı olmalı', f.line);
          if (cls.funcs.has(f.name)) err('"' + f.name + '" fonksiyonu iki kez tanımlanmış', f.line);
          cls.funcs.set(f.name, f);
          kaydet('func', f.name, f);
          continue;
        }
        if (this.eatKw('signal')) {
          const n = this.ident(),
            ps = this.isOp('(') ? this.params() : [];
          cls.signals.push(n);
          this.endStmt();
          kaydet('signal', n, ps);
          continue;
        }
        if (this.eatKw('enum')) {
          const e = this.enumDecl();
          cls.enums.push(e);
          if (e.name) kaydet('enum', e.name, e);
          else for (const it of e.items) kaydet('enumv', it.name, it);
          continue;
        }
        if (this.isKw('class')) {
          const line = this.cur.line;
          this.p++;
          this.soyut = false;
          const ic = classNode(this.ident(), line);
          if (this.eatKw('extends')) {
            ic.extLine = line;
            ic.extendsName = this.typeName();
          }
          this.expectOp(':', 'class satırı ":" ile bitmeli');
          if (this.isKw('pass')) {
            this.p++;
            this.endStmt();
            cls.inner.set(ic.name, ic);
            kaydet('class', ic.name, ic);
            continue;
          }
          if (this.cur.t !== 'NL') this.fail('Sınıfın içi alt satırda, bir Tab içeride başlamalı');
          this.p++;
          if (this.cur.t !== 'INDENT')
            this.fail('Sınıfın içi boş kalmış. Altındaki satırları bir Tab içeri al; henüz yazmadıysan pass koy');
          this.p++;
          this.classBody(ic, true);
          cls.inner.set(ic.name, ic);
          kaydet('class', ic.name, ic);
          continue;
        }
        this.fail(
          'Bu satır hiçbir fonksiyonun içinde değil. func _ready(): gibi bir fonksiyonun altına, bir Tab içeri yaz',
        );
      }
    }
    varDecl(end, alan) {
      const line = this.cur.line;
      this.p++;
      const name = this.ident();
      let type = null,
        expr = null,
        infer = false,
        tam = null;
      if (this.eatInfer()) {
        expr = this.expr();
        infer = true;
      } else {
        if (
          this.isOp(':') &&
          !(alan && (this.T[this.p + 1].t === 'NL' || ['set', 'get'].includes(this.T[this.p + 1].v)))
        ) {
          this.p++;
          type = this.typeName();
          tam = this.tam;
        }
        if (this.eatOp('=')) expr = this.expr();
      }
      const v = { k: 'Var', name, type, expr, infer, line, tam };
      if (alan && this.isOp(':')) {
        this.accessors(v);
        return v;
      }
      if (end) this.endStmt();
      return v;
    }
    accessors(v) {
      this.p++;
      const blok = this.cur.t === 'NL';
      if (blok) {
        this.p++;
        if (this.cur.t !== 'INDENT') this.fail('set/get bloğu girintili olmalı');
        this.p++;
      }
      for (;;) {
        if (blok && this.cur.t === 'NL') {
          this.p++;
          continue;
        }
        if (blok && this.cur.t === 'DEDENT') {
          this.p++;
          break;
        }
        const line = this.cur.line,
          w = this.ident();
        if (w !== 'set' && w !== 'get') this.fail('Burada set ya da get bekleniyordu');
        if (this.eatOp('=')) {
          v[w] = this.ident();
          if (blok) this.endStmt();
        } else {
          const ps = this.isOp('(') ? this.params() : [];
          if (w === 'set' && ps.length !== 1) this.fail('set(yeni_deger): tek parametre alır');
          const eskiCo = this.co;
          this.co = false;
          const body = this.block();
          v[w] = { k: 'Func', name: v.name + '.' + w, params: ps, ret: null, body, line, acc: v.name, co: this.co };
          this.co = eskiCo;
        }
        if (!blok) {
          if (this.eatOp(',')) continue;
          if (typeof v[w] === 'string') this.endStmt();
          break;
        }
      }
    }
    constDecl(end) {
      const line = this.cur.line;
      this.p++;
      const name = this.ident();
      let type = null,
        tam = null;
      if (this.eatInfer()) {
        /* */
      } else {
        if (this.eatOp(':')) {
          type = this.typeName();
          tam = this.tam;
        }
        this.expectOp('=', 'const tanımlarken değerini de ver: const ' + name + ' = ...');
      }
      const expr = this.expr();
      if (end) this.endStmt();
      return { k: 'Const', name, type, expr, line, tam };
    }
    enumDecl() {
      const line = this.cur.line;
      const name = this.cur.t === 'ID' ? this.ident() : null;
      this.expectOp('{', 'enum değerleri { } içinde olmalı');
      const items = [];
      while (!this.isOp('}')) {
        const n = this.ident();
        let e = null;
        if (this.eatOp('=')) e = this.expr();
        items.push({ name: n, e });
        if (!this.eatOp(',')) break;
      }
      this.expectOp('}');
      this.endStmt();
      return { k: 'Enum', name, items, line };
    }
    params() {
      this.expectOp('(', 'fonksiyon adından sonra ( gelmeli');
      const ps = [];
      while (!this.isOp(')')) {
        const line = this.cur.line,
          name = this.ident();
        let type = null,
          def = null,
          tam = null,
          infer = false;
        if (this.eatInfer()) {
          def = this.expr();
          infer = true;
        } else {
          if (this.eatOp(':') && !this.isOp(',') && !this.isOp(')')) {
            type = this.typeName();
            tam = this.tam;
          }
          if (this.eatOp('=') && !this.isOp(',') && !this.isOp(')')) def = this.expr();
        }
        ps.push({ name, type, def, tam, infer, line });
        if (!this.eatOp(',')) break;
      }
      this.expectOp(')', 'parametre listesi ) ile kapanmalı');
      return ps;
    }
    func() {
      const line = this.cur.line;
      this.p++;
      const name = this.cur.t === 'ID' ? this.ident() : null;
      const params = this.params();
      let ret = null,
        tam = null;
      if (this.eatOp('->')) {
        ret = this.typeName();
        tam = this.tam;
      }
      this.fname = name;
      this.co = false;
      if (this.soyut) {
        this.soyut = false;
        if (!this.isOp(':')) {
          this.endStmt();
          return { k: 'Func', name, params, ret, tam, body: this.mark([]), line, soyut: true };
        }
      }
      const body = this.block();
      return { k: 'Func', name, params, ret, tam, body, line, co: this.co };
    }
    mark(b) {
      b.hv = b.some(s => s.k === 'Var' || s.k === 'Const');
      return b;
    }
    block(lambda) {
      if (!this.isOp(':')) {
        const o = this.T[this.p - 1],
          ip = this.ipucu();
        if (ip) err(ip, this.cur.line);
        if (o.t === 'KW' && o.v === 'else')
          err('else şart almaz. Şart yazacaksan elif kullan, yazmayacaksan else: yaz.', o.line);
        if (this.cur.t === 'NL' || this.cur.t === 'EOF')
          err(
            'Satırın sonuna ":" koymayı unuttun. func, if, elif, else, for ve while satırları ":" ile biter.',
            o.line,
          );
        this.fail('Burada ":" bekleniyordu');
      }
      const ust = this.cur.line;
      this.p++;
      if (this.cur.t === 'NL') {
        this.p++;
        if (this.cur.t !== 'INDENT') {
          const bos =
            (this.cur.t !== 'ID' && this.cur.t !== 'KW') ||
            ['func', 'var', 'const', 'signal', 'class', 'enum', 'elif', 'else'].includes(this.cur.v);
          err(
            bos
              ? ust +
                  '. satır ":" ile bitiyor ama altı boş. İçine bir Tab içeriden kod yaz; henüz hazır değilse pass koy.'
              : 'Bu satırı bir Tab içeri al: ' + ust + '. satırdaki ":" altındaki kodun içeride olmasını ister.',
            bos ? ust : this.cur.line,
          );
        }
        this.p++;
        const b = [];
        while (this.cur.t !== 'DEDENT' && this.cur.t !== 'EOF') {
          if (this.cur.t === 'NL') {
            this.p++;
            continue;
          }
          b.push(this.stmt());
        }
        if (this.cur.t === 'DEDENT') this.p++;
        if (lambda) this.blockEnd = true;
        return this.mark(b);
      }
      /* tek satırda blok: func f(): for i in 3: print(i) */
      const ic = () => this.cur.t === 'KW' && ['if', 'for', 'while', 'match'].includes(this.cur.v),
        eski = this.tekLam;
      if (lambda) this.tekLam = true;
      const b = [];
      let bitti = false;
      do {
        while (this.isOp(';')) this.p++;
        if (this.cur.t === 'NL') break;
        if (ic()) {
          b.push(this.stmt());
          bitti = true;
          break;
        }
        b.push(this.simple());
      } while (this.eatOp(';'));
      this.tekLam = eski;
      if (bitti) return this.mark(b);
      if (!lambda) this.endStmt();
      return this.mark(b);
    }
    stmt() {
      const t = this.cur;
      if (t.t === 'INDENT') err('Bu satır gereğinden fazla içeride. Üstündeki satırla aynı hizaya getir.', t.line);
      if (t.t === 'KW') {
        switch (t.v) {
          case 'if':
            return this.ifStmt();
          case 'while': {
            this.p++;
            const c = this.expr();
            const body = this.block();
            return { k: 'While', c, body, line: t.line };
          }
          case 'for': {
            this.p++;
            const name = this.ident();
            let tam = null;
            if (this.eatOp(':')) {
              this.typeName();
              tam = this.tam;
            }
            if (!this.eatKw('in')) this.fail('for satırı "for eleman in liste:" biçiminde olmalı');
            const it = this.expr();
            const body = this.block();
            return { k: 'For', name, it, body, line: t.line, tam };
          }
          case 'match':
            return this.matchStmt();
          case 'elif':
          case 'else':
            this.fail('"' + t.v + '" bir if bloğunun hemen ardından ve onunla aynı girintide gelmeli');
        }
      }
      if (this.isOp('@')) {
        this.p++;
        const n = this.ident();
        if (!/^warning_ignore/.test(n)) this.fail('@' + n + ' bir fonksiyonun içinde kullanılamaz');
        if (this.isOp('(')) this.skipParens();
        if (this.cur.t === 'NL') this.p++;
        return this.stmt();
      }
      const s = this.simple();
      this.endStmt();
      return s;
    }
    simple() {
      const t = this.cur;
      if (t.t === 'KW') {
        switch (t.v) {
          case 'var':
            return this.varDecl(false);
          case 'const':
            return this.constDecl(false);
          case 'pass':
            this.p++;
            return { k: 'Pass', line: t.line };
          case 'break':
            this.p++;
            return { k: 'Break', line: t.line };
          case 'continue':
            this.p++;
            return { k: 'Continue', line: t.line };
          case 'return': {
            this.p++;
            const c = this.cur;
            const empty =
              c.t === 'NL' ||
              c.t === 'EOF' ||
              c.t === 'DEDENT' ||
              (c.t === 'OP' && (c.v === ';' || c.v === ')' || c.v === ']' || c.v === ','));
            return { k: 'Return', e: empty ? null : this.expr(), line: t.line };
          }
          case 'func':
            if (this.T[this.p + 1] && this.T[this.p + 1].t === 'ID')
              this.fail('Fonksiyonlar iç içe tanımlanamaz: bu func satırı en dış seviyede (girintisiz) olmalı');
            break;
        }
      }
      const e = this.expr();
      const o = this.cur;
      if (o.t === 'OP' && ASSIGN.has(o.v)) {
        if (!['Id', 'Attr', 'Idx'].includes(e.k))
          err(
            '"=" işaretinin solunda değer atanabilecek bir şey olmalı: bir değişken, özellik ya da dizi elemanı.',
            o.line,
          );
        this.p++;
        const rhs = this.expr();
        return { k: 'Assign', target: e, op: o.v, e: rhs, line: o.line };
      }
      if (o.t === 'OP' && o.v === ':')
        this.fail('Burada ":" olmaz. Değişken tanımlıyorsan başına var, şart yazıyorsan başına if koy');
      return { k: 'Expr', e, line: t.line };
    }
    ifStmt() {
      const line = this.cur.line;
      this.p++;
      const conds = [{ c: this.expr(), b: this.block() }];
      let els = null;
      for (;;) {
        if (this.isKw('elif')) {
          this.p++;
          conds.push({ c: this.expr(), b: this.block() });
          continue;
        }
        if (this.isKw('else')) {
          this.p++;
          els = this.block();
          if (this.isKw('elif')) this.fail('elif, else bloğundan sonra gelemez; önce bütün elif satırlarını yaz');
        }
        break;
      }
      return { k: 'If', conds, els, line };
    }
    matchStmt() {
      const line = this.cur.line;
      this.p++;
      const e = this.expr();
      this.expectOp(':', 'match satırı ":" ile bitmeli');
      if (this.cur.t !== 'NL') this.fail('match kalıpları alt satırlarda olmalı');
      this.p++;
      if (this.cur.t !== 'INDENT') this.fail('match kalıpları girintili olmalı');
      this.p++;
      const cases = [];
      while (this.cur.t !== 'DEDENT' && this.cur.t !== 'EOF') {
        if (this.cur.t === 'NL') {
          this.p++;
          continue;
        }
        const pats = [];
        do {
          pats.push(this.pattern());
        } while (this.eatOp(','));
        let guard = null;
        if (this.eatKw('when')) guard = this.expr();
        cases.push({ pats, guard, b: this.block() });
      }
      if (this.cur.t === 'DEDENT') this.p++;
      return { k: 'Match', e, cases, line };
    }
    pattern() {
      if (this.cur.t === 'ID' && this.cur.v === '_') {
        this.p++;
        return { k: 'Wild' };
      }
      if (this.eatKw('var')) {
        const line = this.cur.line;
        return { k: 'Bind', name: this.ident(), line };
      }
      if (this.isOp('[')) {
        this.p++;
        const items = [];
        let rest = false;
        while (!this.isOp(']')) {
          if (this.isOp('.') && this.isOp('.', 1)) {
            this.p += 2;
            rest = true;
          } else items.push(this.pattern());
          if (!this.eatOp(',')) break;
        }
        this.expectOp(']');
        return { k: 'ArrPat', items, rest };
      }
      if (this.isOp('{')) {
        this.p++;
        const ents = [];
        let rest = false;
        while (!this.isOp('}')) {
          if (this.isOp('.') && this.isOp('.', 1)) {
            this.p += 2;
            rest = true;
          } else {
            const k = this.bor();
            ents.push([k, this.eatOp(':') ? this.pattern() : null]);
          }
          if (!this.eatOp(',')) break;
        }
        this.expectOp('}');
        return { k: 'DictPat', ents, rest };
      }
      return { k: 'Val', e: this.bor() };
    }
    /* ifadeler */
    expr() {
      const e = this.or();
      if (this.isKw('if')) {
        const line = this.cur.line;
        this.p++;
        const c = this.or();
        if (!this.eatKw('else')) this.fail('Tek satırlık seçimde else de gerekir: a if şart else b');
        return { k: 'Tern', c, a: e, b: this.expr(), line };
      }
      return e;
    }
    or() {
      let l = this.and();
      while (this.isKw('or') || this.isOp('||')) {
        const line = this.cur.line;
        this.p++;
        l = { k: 'Or', l, r: this.and(), line };
      }
      return l;
    }
    and() {
      let l = this.not();
      while (this.isKw('and') || this.isOp('&&')) {
        const line = this.cur.line;
        this.p++;
        l = { k: 'And', l, r: this.not(), line };
      }
      return l;
    }
    not() {
      if (this.isKw('not') || this.isOp('!')) {
        const line = this.cur.line;
        this.p++;
        return { k: 'Not', e: this.not(), line };
      }
      return this.cmp();
    }
    cmp() {
      let l = this.bor();
      for (;;) {
        const t = this.cur;
        let op = null;
        if (t.t === 'OP' && ['==', '!=', '<', '>', '<=', '>='].includes(t.v)) op = t.v;
        else if (this.isKw('in')) op = 'in';
        else if (this.isKw('not') && this.isKw('in', 1)) {
          this.p++;
          op = 'not in';
        } else if (this.isKw('is')) {
          this.p++;
          const neg = this.eatKw('not');
          l = { k: 'Is', e: l, ty: this.typeName(), neg, line: t.line, tam: this.tam };
          continue;
        }
        if (!op) return l;
        this.p++;
        l = { k: 'Bin', op, l, r: this.bor(), line: t.line };
      }
    }
    bor() {
      return this.bin(0);
    }
    bin(lv) {
      if (lv >= BINLV.length) return this.unary();
      let l = this.bin(lv + 1);
      while (this.cur.t === 'OP' && BINLV[lv].includes(this.cur.v)) {
        const t = this.cur;
        this.p++;
        l = { k: 'Bin', op: t.v, l, r: this.bin(lv + 1), line: t.line };
      }
      return l;
    }
    unary() {
      const t = this.cur;
      if (t.t === 'OP' && (t.v === '-' || t.v === '+' || t.v === '~')) {
        this.p++;
        if (t.v === '-' && this.cur.t === 'NUM') return this.pow(this.eksiSayi(t.line));
        const e = this.unary();
        if (t.v === '+') return e;
        if (t.v === '-' && e.k === 'Lit' && isNum(e.v))
          return { k: 'Lit', v: isF(e.v) ? new F(-e.v.v) : -e.v, line: t.line };
        return { k: t.v === '-' ? 'Neg' : 'BNot', e, line: t.line };
      }
      return this.pow();
    }
    /* Godot'ta -3 tek bir sayıdır, üs soldan sağa hesaplanır: -3 ** 2 = 9, 2 ** 3 ** 2 = 64 */
    eksiSayi(line) {
      const e = this.postfix();
      let k = e;
      while (k.obj) k = k.obj;
      if (k.k !== 'Lit' || !isNum(k.v)) return { k: 'Neg', e, line };
      k.v = isF(k.v) ? new F(-k.v.v) : -k.v;
      return e;
    }
    usSag() {
      const t = this.cur;
      if (!(t.t === 'OP' && '-+~'.includes(t.v))) return this.postfix();
      this.p++;
      if (t.v === '-' && this.cur.t === 'NUM') return this.eksiSayi(t.line);
      const e = this.usSag();
      return t.v === '+' ? e : { k: t.v === '-' ? 'Neg' : 'BNot', e, line: t.line };
    }
    pow(sol) {
      let l = sol || this.postfix();
      while (this.isOp('**')) {
        const line = this.cur.line;
        this.p++;
        l = { k: 'Bin', op: '**', l, r: this.usSag(), line };
      }
      return l;
    }
    args() {
      this.p++;
      const a = [];
      while (!this.isOp(')')) {
        a.push(this.expr());
        if (!this.eatOp(',')) break;
      }
      if (!this.isOp(')') && ['ID', 'STR', 'NUM', 'KW'].includes(this.cur.t))
        this.fail('Parantez içindeki değerlerin arasına virgül koymayı unutmuş olabilirsin');
      this.expectOp(')', 'Fonksiyon çağrısı ")" ile kapanmalı');
      return a;
    }
    postfix() {
      let e = this.primary();
      for (;;) {
        const t = this.cur;
        if (this.isOp('(')) {
          const args = this.args();
          if (e.k === 'Id') e = { k: 'CallN', name: e.name, args, line: t.line };
          else if (e.k === 'Attr') e = { k: 'CallM', obj: e.obj, name: e.name, args, line: t.line };
          else if (e.k === 'Super')
            e = { yalin: true, k: 'CallM', obj: e, name: this.fname || '_init', args, line: t.line };
          else e = { k: 'CallV', f: e, args, line: t.line };
          continue;
        }
        if (this.isOp('[')) {
          this.p++;
          const i = this.expr();
          this.expectOp(']');
          e = { k: 'Idx', obj: e, i, line: t.line };
          continue;
        }
        if (this.isOp('.')) {
          this.p++;
          const n = this.cur;
          if (n.t !== 'ID' && n.t !== 'KW') this.fail('Noktadan sonra bir isim bekleniyordu');
          this.p++;
          e = { k: 'Attr', obj: e, name: n.v, line: t.line };
          continue;
        }
        if (this.isKw('as')) {
          this.p++;
          e = { k: 'As', e, ty: this.typeName(), line: t.line, tam: this.tam };
          continue;
        }
        return e;
      }
    }
    primary() {
      const t = this.cur;
      switch (t.t) {
        case 'NUM':
          this.p++;
          return { k: 'Lit', v: t.f ? new F(t.v) : t.v, line: t.line };
        case 'STR':
          this.p++;
          return { k: 'Lit', v: t.v, line: t.line };
        case 'NODE':
          this.p++;
          return { k: 'Node', path: t.v, line: t.line };
        case 'ID':
          this.p++;
          return { k: 'Id', name: t.v, line: t.line };
        case 'KW':
          switch (t.v) {
            case 'true':
              this.p++;
              return { k: 'Lit', v: true, line: t.line };
            case 'false':
              this.p++;
              return { k: 'Lit', v: false, line: t.line };
            case 'null':
              this.p++;
              return { k: 'Lit', v: null, line: t.line };
            case 'self':
              this.p++;
              return { k: 'Self', line: t.line };
            case 'super':
              this.p++;
              return { k: 'Super', line: t.line };
            case 'await':
              this.p++;
              this.co = true;
              return { k: 'Await', e: this.postfix(), line: t.line };
            case 'match':
            case 'when':
              this.p++;
              return { k: 'Id', name: t.v, line: t.line };
            case 'func': {
              this.p++;
              const name = this.cur.t === 'ID' ? this.ident() : null;
              const params = this.params();
              let ret = null,
                tam = null;
              if (this.eatOp('->')) {
                ret = this.typeName();
                tam = this.tam;
              }
              const eskiCo = this.co;
              this.co = false;
              const body = this.block(true),
                co = this.co;
              this.co = eskiCo;
              return {
                k: 'Lambda',
                fn: { k: 'Func', name: name || 'lambda', params, ret, tam, body, line: t.line, co },
                line: t.line,
              };
            }
          }
          break;
        case 'OP':
          if (t.v === '(') {
            this.p++;
            const e = this.expr();
            this.expectOp(')', 'parantez kapanmadı');
            return e;
          }
          if (t.v === '[') {
            this.p++;
            const items = [];
            while (!this.isOp(']')) {
              items.push(this.expr());
              if (!this.eatOp(',')) break;
            }
            this.expectOp(']', 'dizi ] ile kapanmalı');
            return { k: 'Arr', items, line: t.line };
          }
          if (t.v === '{') {
            this.p++;
            const ents = [];
            let lua = null;
            while (!this.isOp('}')) {
              let k;
              const es = (this.cur.t === 'ID' || this.cur.t === 'STR') && this.isOp('=', 1);
              if (lua === null) lua = es;
              else if (es !== lua && (es || this.cur.t === 'ID' || this.cur.t === 'STR'))
                err('Sözlükte ya hep "anahtar": değer ya hep anahtar = değer yaz; ikisi karışamaz.', this.cur.line);
              if (es) {
                k = { k: 'Lit', v: this.cur.v, line: this.cur.line };
                this.p += 2;
              } else {
                k = this.expr();
                this.expectOp(':', 'Sözlükte her anahtardan sonra ":" ve değer gelmeli: {"can": 100}');
              }
              ents.push([k, this.expr()]);
              if (!this.eatOp(',')) break;
            }
            this.expectOp('}', 'sözlük } ile kapanmalı');
            return { k: 'Dict', ents, line: t.line };
          }
          break;
      }
      if (t.t === 'NL' || t.t === 'EOF' || t.t === 'DEDENT') {
        const ip = this.ipucu(),
          a = this.T[this.p - 1];
        err(ip || 'Satır yarım kalmış: "' + desc(a) + '" sonrasında bir değer gelmeli.', a ? a.line : t.line);
      }
      this.fail('Burada bir değer bekleniyordu');
    }
  }
  function parse(src, base) {
    const T = lex(src, base);
    try {
      return new Parser(T).program();
    } catch (e) {
      if (T.acik != null && e instanceof GDError) err(TIRNAK, T.acik);
      throw e;
    }
  }

  /* ---------------- runtime ---------------- */
  const BREAK = { b: 1 },
    CONTINUE = { c: 1 };
  class Ret {
    constructor(v) {
      this.v = v;
    }
  }
  class Scope {
    constructor(p, self, cls) {
      this.v = new Map();
      this.p = p;
      this.self = self;
      this.cls = cls;
      this.ty = null;
      this.acc = null;
    }
  }
  /* await ile bekleyen fonksiyon */
  class Co {
    constructor() {
      this.done = false;
      this.v = null;
      this.w = [];
    }
  }
  const TEMEL = new Set(['int', 'float', 'String', 'bool', 'Vector2', 'Vector2i', 'Array', 'Dictionary']);
  /* Bir ifadedeki await düğümleri (içteki önce); lambdaların içine girilmez */
  function awaits(e, out) {
    if (!e || typeof e !== 'object') return out;
    if (Array.isArray(e)) {
      for (const x of e) awaits(x, out);
      return out;
    }
    if (e.k === 'Lambda' || e instanceof F) return out;
    for (const k in e) if (k !== 'val' && k !== 'aw' && typeof e[k] === 'object') awaits(e[k], out);
    if (e.k === 'Await') out.push(e);
    return out;
  }
  /* Lambda, dışarıdaki yerel değişkenleri o anki değeriyle yakalar. Her çağrı yakalanan değerlerden yeniden başlar (Godot'taki gibi) */
  function yakala(sc) {
    const y = new Scope(null, sc.self, sc.cls);
    for (let s = sc; s; s = s.p) {
      for (const [k, v] of s.v)
        if (!y.v.has(k)) {
          y.v.set(k, v);
          if (s.ty && s.ty.has(k)) (y.ty || (y.ty = new Map())).set(k, s.ty.get(k));
        }
      if (s.acc) y.acc = s.acc;
    }
    return y;
  }
  const awOf = e =>
    e ? e.aw || (Object.defineProperty(e, 'aw', { value: awaits(e, []), enumerable: false }), e.aw) : [];
  const NATIVE = Object.create(null); // yerleşik düğüm ve nesne türleri (tree.js doldurur)

  class RNG {
    constructor(s) {
      this.seed(s);
    }
    seed(s) {
      this.s = (Math.floor(Math.abs(num(s))) % 4294967296) >>> 0 || 0x9e3779b9;
    }
    u32() {
      let t = (this.s += 0x6d2b79f5) >>> 0;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return (t ^ (t >>> 14)) >>> 0;
    }
    f() {
      return this.u32() / 4294967296;
    }
  }
  const ACTIONS = new Set([
    'ui_left',
    'ui_right',
    'ui_up',
    'ui_down',
    'ui_accept',
    'ui_cancel',
    'jump',
    'attack',
    'dash',
  ]);
  class InputState {
    constructor() {
      this.held = new Set();
      this.just = new Set();
      this.rel = new Set();
    }
    frame(set) {
      this.just = new Set([...set].filter(a => !this.held.has(a)));
      this.rel = new Set([...this.held].filter(a => !set.has(a)));
      this.held = new Set(set);
    }
  }
  function chkAct(a) {
    if (!ACTIONS.has(a)) err('Tanımsız aksiyon: "' + a + '". Kullanılabilenler: ' + [...ACTIONS].join(', '));
    return a;
  }

  const TYPE_IDS = {
    null: 0,
    bool: 1,
    int: 2,
    float: 3,
    String: 4,
    Vector2: 5,
    Vector2i: 6,
    Dictionary: 27,
    Array: 28,
    Callable: 25,
    Signal: 26,
  };

  function defaultFor(t) {
    if (typeof t === 'string' && t.startsWith('Dictionary[')) {
      const d = new GDict(),
        x = t
          .slice(11, -1)
          .split(',')
          .map(y => y.trim());
      if (x.length === 2) {
        d.tt = x;
        d.tam = t;
      }
      return d;
    }
    switch (t) {
      case 'int':
        return 0;
      case 'float':
        return new F(0);
      case 'bool':
        return false;
      case 'String':
        return '';
      case 'Array':
        return [];
      case 'Dictionary':
        return new GDict();
      case 'Vector2':
        return new V2(0, 0);
      case 'Vector2i':
        return new V2(0, 0, true);
    }
    return null;
  }
  function vecArgs(a, i) {
    if (a.length === 0) return new V2(0, 0, i);
    if (a.length === 1 && a[0] instanceof V2)
      return new V2(i ? Math.trunc(a[0].x) : a[0].x, i ? Math.trunc(a[0].y) : a[0].y, i);
    if (a.length !== 2 || !isNum(a[0]) || !isNum(a[1])) err((i ? 'Vector2i' : 'Vector2') + '(x, y) iki sayı almalı');
    const x = num(a[0]),
      y = num(a[1]);
    return new V2(i ? Math.trunc(x) : x, i ? Math.trunc(y) : y, i);
  }
  function needNum(v, fn) {
    if (!isNum(v)) err(fn + '() sayı bekliyor, ' + typeName(v) + ' verildi');
    return num(v);
  }
  /* for v in Vector2i(1, 4): x'ten y'ye kadar */
  function aralik(v) {
    if (!(v instanceof V2)) return v;
    const r = [];
    for (let i = v.x; i < v.y && r.length < 1e6; i++) r.push(v.i ? i : new F(i));
    return r;
  }
  function keepType(ref, x) {
    return isF(ref) ? new F(x) : x;
  }
  function anyF(a) {
    return a.some(isF);
  }
  const fl = x => new F(x);

  /* Süre sınırı: ağırlaşan bir döngü sayfayı kilitlemesin. runTests her test için BITIS koyar, onun dışında tek bir çağrı en çok SURE sürer. */
  const SURE = 4000;
  let BITIS = 0;
  const sureKoy = ms => {
    BITIS = ms ? Date.now() + ms : 0;
  };

  class Runtime {
    constructor(o) {
      o = o || {};
      this.out = o.out || (() => {});
      this.limit = o.stepLimit || 3000000;
      this.steps = 0;
      this.depth = 0;
      this.time = 0;
      this.input = new InputState();
      this.rng = new RNG(o.seed || 12345);
      this.trace = null;
      this.tree = null;
      this.classes = new Map();
      this.natives = new Map();
      this.fs = new Map();
      this.scenes = {};
      this.globals = this.makeGlobals();
    }
    tick(line) {
      if (++this.steps > this.limit)
        err(
          'Çok fazla adım (' +
            this.limit.toLocaleString(root.DIL ? root.DIL.yerel() : 'tr-TR') +
            ') — sonsuz döngü ya da çok yavaş bir algoritma olabilir.',
          line,
          true,
        );
      if (!(this.steps & 2047)) this.saat(line);
    }
    saat(line) {
      const t = Date.now();
      if (this.steps === 2048) this.basla = t;
      if (t > (BITIS || (this.basla || t) + SURE)) err(UZUN, line, true);
    }
    str(v, nested) {
      if (v instanceof GObj) {
        const m = this.findMethod(v.cls, '_to_string');
        if (m) return String(this.callFunc(m.fn, v, m.cls, [], 0));
      }
      if (Array.isArray(v)) {
        yuk(v.length + 1);
        return icice(v, () => '[' + v.map(x => this.str(x, true)).join(', ') + ']');
      }
      return gstr(v, nested);
    }

    /* sınıflar */
    load(node, outer) {
      const c = new GClass(node, outer || null);
      if (!outer && node.className) {
        c.name = node.className;
        this.classes.set(node.className, c);
      }
      for (const [n, inode] of node.inner) c.inner.set(n, this.load(inode, c));
      for (const v of node.vars) if (v.type) c.types.set(v.name, v.type);
      if (node.extendsName) {
        for (let o = c.outer || c; o; o = o.outer) {
          const b = o.inner.get(node.extendsName);
          if (b && b !== c) {
            c.base = b;
            break;
          }
        }
        if (!c.base) c.base = this.classes.get(node.extendsName) || null;
      }
      c.native = c.base ? c.base.native : node.extendsName && NATIVE[node.extendsName] ? node.extendsName : null;
      if (node.extendsName && !c.base && !c.native && outer)
        err('"' + node.extendsName + '" sınıfı bulunamadı', node.line);
      if (c.base && c.base.acc) c.acc = new Map(c.base.acc);
      for (const v of node.vars)
        if (v.set || v.get) {
          if (!c.acc) c.acc = new Map();
          const f = x => (typeof x === 'string' ? node.funcs.get(x) || err('"' + x + '" fonksiyonu yok', v.line) : x);
          for (const w of ['set', 'get']) if (typeof v[w] === 'string') f(v[w]).acc = v.name;
          c.acc.set(v.name, { set: v.set && f(v.set), get: v.get && f(v.get) });
        }
      const sc = new Scope(null, null, c);
      for (const en of node.enums) {
        let n = 0;
        const d = new GDict();
        for (const it of en.items) {
          if (it.e) n = num(this.eval(it.e, sc));
          if (en.name) d.set(it.name, n);
          else c.consts.set(it.name, n);
          n++;
        }
        if (en.name) c.consts.set(en.name, d);
      }
      for (const k of node.consts) c.consts.set(k.name, this.conv(k.type, this.eval(k.expr, sc), k.line, k.expr));
      for (const v of node.vars)
        if (v.static)
          c.svars.set(v.name, this.conv(v.type, v.expr ? this.eval(v.expr, sc) : defaultFor(v.type), v.line, v.expr));
      return c;
    }
    findMethod(cls, name) {
      for (let c = cls; c; c = c.base) {
        const f = c.funcs.get(name);
        if (f) return { fn: f, cls: c };
      }
      return null;
    }
    instantiate(cls, host, args) {
      if (!host && cls.native && this.mkHost) host = this.mkHost(cls.native);
      const o = new GObj(cls, host);
      if (host && host.bind) host.bind(o);
      const chain = [];
      for (let c = cls; c; c = c.base) chain.unshift(c);
      for (const c of chain) {
        const sc = new Scope(null, o, c);
        for (const s of c.node.signals) o.sig.set(s, new GSignal(s));
        for (const v of c.node.vars) {
          if (v.static) continue;
          if (host && host.has(v.name))
            err(
              '"' +
                v.name +
                '" zaten hazır bir özellik (' +
                (cls.native || 'CharacterBody2D') +
                ' içinde var); yeniden tanımlama.',
              v.line,
            );
          if (v.onready && this.tree) {
            o.f.set(v.name, null);
            (o.ready || (o.ready = [])).push([v, c]);
            continue;
          }
          const x = v.expr ? this.eval(v.expr, sc) : defaultFor(v.type);
          if (v.infer && !c.types.has(v.name) && TEMEL.has(typeName(x))) c.types.set(v.name, typeName(x));
          o.f.set(v.name, this.conv(v.type, x, v.line, v.expr));
        }
      }
      const init = this.findMethod(cls, '_init');
      if (init) this.callFunc(init.fn, o, init.cls, args || [], cls.node.line);
      else if (args && args.length) err(cls.name + '.new() argüman aldı ama sınıfta _init fonksiyonu yok');
      return o;
    }
    hasMethod(o, n) {
      return !!this.findMethod(o.cls, n);
    }
    call(o, n, args) {
      const m = this.findMethod(o.cls, n);
      if (!m) err('"' + n + '" fonksiyonu bulunamadı');
      return this.callFunc(m.fn, o, m.cls, args || [], 0);
    }

    sozKoy(o, k, v, line) {
      if (o.tt) {
        k = this.conv(o.tt[0], k, line);
        v = this.conv(o.tt[1], v, line);
      }
      o.set(k, v);
    }
    conv(t, v, line, src) {
      if (v instanceof Co) err('Bu fonksiyon await içeriyor; sonucunu almak için başına await yaz', line);
      if (Array.isArray(v) && v.el && src !== undefined && (!t || t === 'Array')) return v;
      if (!t || v === null) return v;
      if (t.startsWith('Array[')) {
        const el = t.slice(6, -1);
        if (!Array.isArray(v)) err(t + ' bekleniyordu, ' + typeName(v) + ' verildi', line);
        if (v.el === el) return v;
        if (v.el || (src && src.k !== 'Arr' && !(src.k === 'CallN' && src.name === 'range')))
          err(
            t +
              ' bekleniyordu ama ' +
              (v.el ? 'Array[' + v.el + ']' : 'tipsiz bir Array') +
              ' verildi. Elemanları kopyalamak için hedef.assign(kaynak) kullan',
            line,
          );
        for (let i = 0; i < v.length; i++) v[i] = this.conv(el, v[i], line);
        return tip(v, el);
      }
      if (t.startsWith('Dictionary[')) {
        if (!(v instanceof GDict)) err(t + ' bekleniyordu, ' + typeName(v) + ' verildi', line);
        if (v.tam === t) return v;
        const tt = t
          .slice(11, -1)
          .split(',')
          .map(x => x.trim());
        if (tt.length !== 2) return v;
        const l = [...v.m.values()];
        v.m.clear();
        v.tt = tt;
        v.tam = t;
        for (const [k, x] of l) this.sozKoy(v, k, x, line);
        return v;
      }
      switch (t) {
        case 'int':
          if (v instanceof F) return Math.trunc(v.v);
          if (typeof v === 'boolean') return v ? 1 : 0;
          if (typeof v !== 'number') err('int bekleniyordu, ' + typeName(v) + ' verildi', line);
          return v;
        case 'float':
          if (typeof v === 'number') return new F(v);
          if (!(v instanceof F)) err('float bekleniyordu, ' + typeName(v) + ' verildi', line);
          return v;
        case 'String':
          if (typeof v !== 'string')
            err('String bekleniyordu, ' + typeName(v) + ' verildi (str() ile çevirebilirsin)', line);
          return v;
        case 'bool':
          if (typeof v !== 'boolean') err('bool bekleniyordu, ' + typeName(v) + ' verildi', line);
          return v;
        case 'Vector2':
          if (v instanceof V2) return v.i ? new V2(v.x, v.y) : v;
          err('Vector2 bekleniyordu, ' + typeName(v) + ' verildi', line);
          break;
        case 'Vector2i':
          if (v instanceof V2) return v.i ? v : new V2(Math.trunc(v.x), Math.trunc(v.y), true);
          err('Vector2i bekleniyordu, ' + typeName(v) + ' verildi', line);
          break;
        case 'Array':
          if (!Array.isArray(v)) err('Array bekleniyordu, ' + typeName(v) + ' verildi', line);
          return v;
        case 'Dictionary':
          if (!(v instanceof GDict)) err('Dictionary bekleniyordu, ' + typeName(v) + ' verildi', line);
          return v;
      }
      return v;
    }

    callFunc(fn, self, cls, args, line, closure) {
      if (this.depth >= 400)
        err('Yığın taştı: fonksiyon kendini çok derin çağırıyor (bitiş şartı eksik olabilir).', line);
      const ps = fn.params;
      if (args.length > ps.length)
        err('"' + fn.name + '" en fazla ' + ps.length + ' argüman alır, ' + args.length + ' verildi', line);
      const sc = new Scope(closure || null, self, cls);
      for (let i = 0; i < ps.length; i++) {
        let v;
        if (i < args.length) v = args[i];
        else if (ps[i].def) v = this.eval(ps[i].def, sc);
        else
          err(
            '"' + fn.name + '" ' + ps.filter(p => !p.def).length + ' argüman bekliyor, ' + args.length + ' verildi',
            line,
          );
        sc.v.set(ps[i].name, this.conv(ps[i].type, v, fn.line));
        if (ps[i].type) (sc.ty || (sc.ty = new Map())).set(ps[i].name, ps[i].type);
      }
      if (fn.acc) sc.acc = fn.acc;
      if (fn.co) return this.startCo(fn, sc, self, line);
      if (!this.depth++) BASI = 0;
      let r;
      try {
        r = this.execBlock(fn.body, sc);
      } catch (e) {
        if (e instanceof RangeError)
          err(
            this.depth > 60
              ? 'Yığın taştı: fonksiyon kendini çok derin çağırıyor (bitiş şartı eksik olabilir).'
              : 'Bu veri çok büyük, tarayıcı yetişemedi. Daha küçük bir dizi ya da metinle dene.',
            line,
          );
        throw e;
      } finally {
        this.depth--;
      }
      const v = r instanceof Ret ? r.v : null;
      if (r === BREAK || r === CONTINUE) err('break/continue bir döngünün içinde olmalı', fn.line);
      if (fn.ret === 'void') return null;
      return fn.ret ? this.conv(fn.ret, v, fn.line) : v;
    }
    /* await: gövde bir üreteç olarak yürür, her await'te durup sinyali ya da diğer fonksiyonu bekler */
    startCo(fn, sc, self) {
      const co = new Co(),
        gen = this.execG(fn.body, sc),
        rt = this;
      const resume = val => {
        if (self && self.dead) return;
        const d = rt.depth;
        rt.depth = d + 1;
        if (rt.depth > 400) err('Yığın taştı: await içeren fonksiyon kendini durmadan çağırıyor.');
        try {
          for (;;) {
            const r = gen.next(val);
            if (r.done) {
              const x = r.value instanceof Ret ? r.value.v : null;
              co.done = true;
              co.v = fn.ret === 'void' ? null : rt.conv(fn.ret, x, fn.line);
              const w = co.w;
              co.w = [];
              for (const f of w) f(co.v);
              return;
            }
            const v = r.value;
            if (v instanceof Co) {
              if (v.done) {
                val = v.v;
                continue;
              }
              v.w.push(resume);
              return;
            }
            if (v instanceof GSignal) {
              v.once.push(resume);
              return;
            }
            val = v;
          }
        } finally {
          rt.depth = d;
        }
      };
      resume();
      return co.done ? co.v : co;
    }
    *pre(e, sc) {
      for (const a of awOf(e)) a.val = yield this.eval(a.e, sc);
    }
    *blockG(b, sc) {
      return yield* this.execG(b, b.hv ? new Scope(sc, sc.self, sc.cls) : sc);
    }
    *execG(b, sc) {
      for (const s of b) {
        let r;
        if (!awOf(s).length) r = this.exec(s, sc);
        else {
          this.tick(s.line);
          try {
            r = yield* this.stmtG(s, sc);
          } catch (e) {
            if (e instanceof GDError && !e.line) e.line = s.line;
            throw e;
          }
        }
        if (r !== undefined) return r;
      }
    }
    *stmtG(s, sc) {
      switch (s.k) {
        case 'If':
          for (const c of s.conds) {
            yield* this.pre(c.c, sc);
            if (truthy(this.eval(c.c, sc))) return yield* this.blockG(c.b, sc);
          }
          if (s.els) return yield* this.blockG(s.els, sc);
          return;
        case 'While':
          for (;;) {
            this.tick(s.line);
            yield* this.pre(s.c, sc);
            if (!truthy(this.eval(s.c, sc))) return;
            const r = yield* this.blockG(s.body, sc);
            if (r === BREAK) return;
            if (r !== undefined && r !== CONTINUE) return r;
          }
        case 'For': {
          yield* this.pre(s.it, sc);
          const v = aralik(this.eval(s.it, sc)),
            list = isNum(v)
              ? (function* () {
                  for (let i = 0; i < num(v); i++) yield isF(v) ? new F(i) : i;
                })()
              : v instanceof GDict
                ? v.keys()
                : typeof v === 'string'
                  ? [...v]
                  : v;
          if (!Array.isArray(list) && !isNum(v)) err(typeName(v) + ' üzerinde for ile dönülemez', s.line);
          for (const x of list) {
            this.tick(s.line);
            const isc = new Scope(sc, sc.self, sc.cls);
            isc.v.set(s.name, x);
            const r = yield* this.execG(s.body, isc);
            if (r === BREAK) break;
            if (r !== undefined && r !== CONTINUE) return r;
          }
          return;
        }
        case 'Match': {
          yield* this.pre(s.e, sc);
          const v = this.eval(s.e, sc);
          for (const c of s.cases)
            for (const p of c.pats) {
              const m = new Scope(sc, sc.self, sc.cls);
              if (this.matchPat(p, v, m) && (!c.guard || truthy(this.eval(c.guard, m))))
                return yield* this.execG(c.b, m);
            }
          return;
        }
      }
      yield* this.pre(s, sc);
      return this.exec(s, sc);
    }
    callValue(f, args, line) {
      if (typeof f === 'function') {
        const r = f(...args);
        return r === undefined ? null : r;
      }
      if (f instanceof GCallable) {
        const a = f.bound ? args.concat(f.bound) : args;
        if (f.kind === 'lambda') {
          const s = new Scope(null, f.scope.self, f.scope.cls);
          s.v = new Map(f.scope.v);
          s.ty = f.scope.ty;
          s.acc = f.scope.acc;
          return this.callFunc(f.fn, f.self, f.cls, a, line, s);
        }
        if (f.kind === 'method') {
          const m = this.findMethod(f.obj.cls, f.name);
          return m ? this.callFunc(m.fn, f.obj, m.cls, a, line) : this.callMethod(f.obj, f.name, a, line);
        }
        if (f.kind === 'static') return this.callFunc(f.fn, null, f.cls, a, line);
      }
      if (f instanceof NS && f.ctor) return f.ctor(args);
      err(typeName(f) + ' çağrılabilir bir şey değil', line);
    }

    block(b, sc) {
      return this.execBlock(b, b.hv ? new Scope(sc, sc.self, sc.cls) : sc);
    }
    execBlock(b, sc) {
      for (let i = 0; i < b.length; i++) {
        const r = this.exec(b[i], sc);
        if (r !== undefined) return r;
      }
      return undefined;
    }
    exec(s, sc) {
      this.tick(s.line);
      try {
        switch (s.k) {
          case 'Expr':
            this.eval(s.e, sc);
            return;
          case 'Var': {
            const x = this.conv(s.type, s.expr ? this.eval(s.expr, sc) : defaultFor(s.type), s.line, s.expr),
              t = s.type || (s.infer && TEMEL.has(typeName(x)) ? typeName(x) : null);
            sc.v.set(s.name, x);
            if (t) (sc.ty || (sc.ty = new Map())).set(s.name, t);
            else if (sc.ty) sc.ty.delete(s.name);
            return;
          }
          case 'Const':
            sc.v.set(s.name, this.eval(s.expr, sc));
            return;
          case 'Assign': {
            let v = this.eval(s.e, sc);
            if (s.op !== '=') v = this.binop(s.op.slice(0, -1), this.eval(s.target, sc), v, s.line);
            this.store(s.target, v, sc, s.line, s.op === '=' ? s.e : null);
            return;
          }
          case 'If':
            for (const c of s.conds) if (truthy(this.eval(c.c, sc))) return this.block(c.b, sc);
            if (s.els) return this.block(s.els, sc);
            return;
          case 'While':
            for (;;) {
              this.tick(s.line);
              if (!truthy(this.eval(s.c, sc))) return;
              const r = this.block(s.body, sc);
              if (r === BREAK) return;
              if (r !== undefined && r !== CONTINUE) return r;
            }
          case 'For':
            return this.forLoop(s, sc);
          case 'Match': {
            const v = this.eval(s.e, sc);
            for (const c of s.cases) {
              for (const p of c.pats) {
                const msc = new Scope(sc, sc.self, sc.cls);
                if (this.matchPat(p, v, msc) && (!c.guard || truthy(this.eval(c.guard, msc)))) {
                  const r = this.execBlock(c.b, msc);
                  return r;
                }
              }
            }
            return;
          }
          case 'Return':
            return new Ret(s.e ? this.eval(s.e, sc) : null);
          case 'Break':
            return BREAK;
          case 'Continue':
            return CONTINUE;
          case 'Pass':
            return;
        }
      } catch (e) {
        if (e instanceof GDError && !e.line) e.line = s.line;
        throw e;
      }
    }
    forLoop(s, sc) {
      const isc = new Scope(sc, sc.self, sc.cls);
      const body = s.body,
        name = s.name;
      const run = x => {
        this.tick(s.line);
        isc.v.set(name, x);
        const r = this.execBlock(body, isc);
        return r;
      };
      const it = s.it;
      if (it.k === 'CallN' && it.name === 'range' && !this.isLocal('range', sc)) {
        const a = it.args.map(x => needNum(this.eval(x, sc), 'range'));
        let st = 0,
          en = 0,
          step = 1;
        if (a.length === 1) en = a[0];
        else if (a.length === 2) {
          st = a[0];
          en = a[1];
        } else if (a.length === 3) {
          st = a[0];
          en = a[1];
          step = a[2];
        } else err('range() 1-3 argüman alır', s.line);
        if (step === 0) err('range adımı 0 olamaz', s.line);
        for (let i = st; step > 0 ? i < en : i > en; i += step) {
          const r = run(i);
          if (r === BREAK) break;
          if (r !== undefined && r !== CONTINUE) return r;
        }
        return;
      }
      const v = aralik(this.eval(it, sc));
      let list;
      if (typeof v === 'number') {
        for (let i = 0; i < v; i++) {
          const r = run(i);
          if (r === BREAK) break;
          if (r !== undefined && r !== CONTINUE) return r;
        }
        return;
      }
      if (v instanceof F) {
        for (let i = 0; i < v.v; i++) {
          const r = run(new F(i));
          if (r === BREAK) break;
          if (r !== undefined && r !== CONTINUE) return r;
        }
        return;
      } else if (Array.isArray(v)) {
        for (let i = 0; i < v.length; i++) {
          const r = run(v[i]);
          if (r === BREAK) break;
          if (r !== undefined && r !== CONTINUE) return r;
        }
        return;
      } else if (typeof v === 'string') list = [...v];
      else if (v instanceof GDict) list = v.keys();
      else err(typeName(v) + ' üzerinde for ile dönülemez', s.line);
      for (const x of list) {
        const r = run(x);
        if (r === BREAK) break;
        if (r !== undefined && r !== CONTINUE) return r;
      }
    }
    isLocal(n, sc) {
      for (let s = sc; s; s = s.p) if (s.v.has(n)) return true;
      return false;
    }
    matchPat(p, v, sc) {
      switch (p.k) {
        case 'Wild':
          return true;
        case 'Bind':
          sc.v.set(p.name, v);
          return true;
        case 'Val': {
          const x = this.eval(p.e, sc);
          return typeName(x) === typeName(v) && eq(x, v);
        }
        case 'ArrPat':
          if (!Array.isArray(v)) return false;
          if (p.rest ? v.length < p.items.length : v.length !== p.items.length) return false;
          return p.items.every((ip, i) => this.matchPat(ip, v[i], sc));
        case 'DictPat':
          if (!(v instanceof GDict) || (!p.rest && v.size !== p.ents.length)) return false;
          return p.ents.every(([k, q]) => {
            const x = v.get(this.eval(k, sc));
            return x !== undefined && (!q || this.matchPat(q, x, sc));
          });
      }
      return false;
    }

    /* isim çözümleme */
    classLookup(c, name, self) {
      for (let k = c; k; k = k.base) {
        if (k.consts.has(name)) return k.consts.get(name);
        if (k.svars.size && k.svars.has(name)) return k.svars.get(name);
        if (k.inner.has(name)) return k.inner.get(name);
        const f = k.funcs.get(name);
        if (f)
          return f.static || !self
            ? new GCallable({ kind: 'static', fn: f, cls: k, name })
            : new GCallable({ kind: 'method', obj: self, name });
      }
      if (c.name === name && (c.outer || c.node.className)) return c;
      return undefined;
    }
    /* Bir alanın set/get'i içindeysek alana doğrudan erişilir */
    inAcc(sc, name) {
      for (let s = sc; s; s = s.p) if (s.acc === name) return true;
      return false;
    }
    readF(o, name, sc) {
      const a = o.cls.acc && o.cls.acc.get(name);
      return a && a.get && !(sc && this.inAcc(sc, name)) ? this.callFunc(a.get, o, o.cls, [], 0) : o.f.get(name);
    }
    writeF(o, name, v, sc, line, src) {
      const c = this.conv(this.fieldType(o.cls, name), v, line, src),
        a = o.cls.acc && o.cls.acc.get(name);
      if (a && a.set && !(sc && this.inAcc(sc, name))) this.callFunc(a.set, o, o.cls, [c], line);
      else o.f.set(name, c);
    }
    lookup(name, sc, line) {
      for (let s = sc; s; s = s.p) {
        const v = s.v.get(name);
        if (v !== undefined) return v;
      }
      const o = sc.self;
      if (o) {
        if (o.cls.acc && o.cls.acc.has(name)) return this.readF(o, name, sc);
        const v = o.f.get(name);
        if (v !== undefined) return v;
        const sg = o.sig.get(name);
        if (sg) return sg;
        if (o.host && o.host.has(name)) return o.host.get(name);
      }
      for (let c = sc.cls; c; c = c.outer) {
        const r = this.classLookup(c, name, o);
        if (r !== undefined) return r;
      }
      for (let c = sc.cls; c; c = c.outer)
        for (let k = c; k; k = k.base)
          for (let n = k.native || k.node.extendsName; n && NATIVE[n]; n = NATIVE[n].base)
            if (NATIVE[n].consts && Object.hasOwn(NATIVE[n].consts, name)) return NATIVE[n].consts[name];
      const g = this.globals.get(name);
      if (g !== undefined) return g;
      if (this.classes.has(name)) return this.classes.get(name);
      if (NATIVE[name]) return this.nativeClass(name);
      if (BUILTINS[name]) return (...a) => BUILTINS[name](this, a, line);
      if (o && ((o.host && o.host.hasMethod(name)) || OBJ_METHODS[name]))
        return new GCallable({ kind: 'method', obj: o, name });
      err(
        burada(
          name,
          '"' + name + '" tanımlı değil. Önce var ' + name + ' = ... ile tanımla ya da yazımını kontrol et.',
        ),
        line,
      );
    }
    nativeClass(n) {
      let c = this.natives.get(n);
      if (!c) {
        c = new GClass(classNode(n, 0), null);
        c.native = n;
        this.natives.set(n, c);
      }
      return c;
    }
    store(t, v, sc, line, src) {
      if (t.k === 'Id') {
        const n = t.name;
        for (let s = sc; s; s = s.p)
          if (s.v.has(n)) {
            s.v.set(n, s.ty && s.ty.has(n) ? this.conv(s.ty.get(n), v, line, src || undefined) : v);
            return;
          }
        const o = sc.self;
        if (o) {
          if (o.f.has(n)) {
            this.writeF(o, n, v, sc, line, src || undefined);
            return;
          }
          if (o.host && o.host.has(n)) {
            o.host.set(n, v);
            return;
          }
        }
        for (let k = sc.cls; k; k = k.outer)
          for (let c = k; c; c = c.base)
            if (c.svars.has(n)) {
              c.svars.set(n, this.conv(c.types.get(n), v, line));
              return;
            }
        for (let c = sc.cls; c; c = c.outer)
          if (c.consts.has(n)) err('"' + n + '" bir sabit (const); değiştirilemez.', line);
        err('"' + n + '" tanımlı değil. Yeni bir değişken için "var ' + n + ' = ..." yaz.', line);
      }
      if (t.k === 'Attr') {
        const o = this.eval(t.obj, sc);
        if (o instanceof V2) {
          if (t.name !== 'x' && t.name !== 'y') err(typeName(o) + ' içinde "' + t.name + '" yok (x ya da y)', line);
          if (!['Id', 'Attr', 'Idx'].includes(t.obj.k)) err("Geçici bir vektörün component'i değiştirilemez", line);
          return this.store(t.obj, o.with(t.name, v), sc, line);
        }
        if (o instanceof GClass) {
          for (let c = o; c; c = c.base)
            if (c.svars.has(t.name)) {
              c.svars.set(t.name, this.conv(c.types.get(t.name), v, line));
              return;
            }
          err(o.name + ' içinde "' + t.name + '" diye bir static değişken yok', line);
        }
        if (o instanceof GObj) {
          this.alive(o, line);
          if (o.f.has(t.name)) {
            this.writeF(o, t.name, v, null, line, src || undefined);
            return;
          }
          if (o.host && o.host.has(t.name)) {
            o.host.set(t.name, v);
            return;
          }
          err((o.cls.name || 'Nesne') + ' içinde "' + t.name + '" diye bir özellik yok', line);
        }
        if (o instanceof GDict) {
          this.sozKoy(o, t.name, v, line);
          return;
        }
        if (o === null) err('null bir değerin "' + t.name + '" özelliği değiştirilemez (null instance).', line);
        err(typeName(o) + ' üzerinde "' + t.name + '" atanamaz', line);
      }
      if (t.k === 'Idx') {
        const o = this.eval(t.obj, sc),
          i = this.eval(t.i, sc);
        if (Array.isArray(o)) {
          if (typeof i !== 'number') err('Dizi indeksi int olmalı, ' + typeName(i) + ' verildi', line);
          const j = i < 0 ? o.length + i : i;
          if (j < 0 || j >= o.length) err('İndeks dizinin dışında: ' + i + ' (boyut ' + o.length + ')', line);
          o[j] = o.el ? this.conv(o.el, v, line) : v;
          if (this.trace && this.trace.arr === o) this.trace.on(o, j);
          return;
        }
        if (o instanceof GDict) {
          this.sozKoy(o, i, v, line);
          return;
        }
        if (o instanceof V2) {
          const n = num(i) === 0 ? 'x' : 'y';
          return this.store(t.obj, o.with(n, v), sc, line);
        }
        if (typeof o === 'string') {
          const m = [...o],
            j = i < 0 ? m.length + i : i;
          if (typeof i !== 'number') err('Metnin sıra numarası int olmalı, ' + typeName(i) + ' verildi', line);
          if (j < 0 || j >= m.length) err('İndeks metnin dışında: ' + i + ' (boyut ' + m.length + ')', line);
          if (typeof v !== 'string') err('Metnin bir harfine String atanır, ' + typeName(v) + ' verildi', line);
          m[j] = v;
          return this.store(t.obj, m.join(''), sc, line);
        }
        err(typeName(o) + ' indekslenemez', line);
      }
    }
    alive(o, line) {
      if (o.dead)
        err(
          'Silinmiş bir nesneye erişildi (previously freed). queue_free() sonrası is_instance_valid(nesne) ile kontrol et.',
          line,
        );
    }
    fieldType(cls, n) {
      for (let c = cls; c; c = c.base) {
        const t = c.types.get(n);
        if (t) return t;
      }
      return null;
    }

    eval(e, sc) {
      switch (e.k) {
        case 'Lit':
          return e.v;
        case 'Id':
          return this.lookup(e.name, sc, e.line);
        case 'Await':
          return e.val === undefined ? null : e.val;
        case 'Node':
          if (!sc.self || !this.tree) err('Burada scene tree yok; $' + e.path + ' kullanılamaz.', e.line);
          return this.getNode(sc.self, e.path, e.line);
        case 'Self':
          if (!sc.self) err('Burada self yok', e.line);
          return sc.self;
        case 'Arr':
          return e.items.map(x => this.eval(x, sc));
        case 'Dict': {
          const d = new GDict();
          for (const [k, v] of e.ents) d.set(this.eval(k, sc), this.eval(v, sc));
          return d;
        }
        case 'Bin':
          return this.binop(e.op, this.eval(e.l, sc), this.eval(e.r, sc), e.line);
        case 'And':
          return truthy(this.eval(e.l, sc)) && truthy(this.eval(e.r, sc));
        case 'Or':
          return truthy(this.eval(e.l, sc)) || truthy(this.eval(e.r, sc));
        case 'Not':
          return !truthy(this.eval(e.e, sc));
        case 'Neg': {
          const v = this.eval(e.e, sc);
          if (typeof v === 'number') return -v;
          if (v instanceof F) return new F(-v.v);
          if (v instanceof V2) return new V2(-v.x, -v.y, v.i);
          err(typeName(v) + ' negatif yapılamaz', e.line);
        }
        case 'BNot': {
          const v = this.eval(e.e, sc);
          if (typeof v !== 'number') err('~ sadece int ile', e.line);
          return ~v;
        }
        case 'Tern':
          return truthy(this.eval(e.c, sc)) ? this.eval(e.a, sc) : this.eval(e.b, sc);
        case 'Attr':
          return this.getAttr(this.eval(e.obj, sc), e.name, e.line);
        case 'Idx':
          return this.getIdx(this.eval(e.obj, sc), this.eval(e.i, sc), e.line);
        case 'CallN':
          return this.callName(e, sc);
        case 'CallM': {
          if (e.obj.k === 'Super') {
            const args = e.args.map(a => this.eval(a, sc));
            const base = sc.cls && sc.cls.base;
            const m = base && this.findMethod(base, e.name);
            if (!m) {
              if (
                [
                  '_init',
                  '_ready',
                  '_process',
                  '_physics_process',
                  '_enter_tree',
                  '_exit_tree',
                  '_unhandled_input',
                  '_input',
                ].includes(e.name)
              )
                return null;
              if (sc.self && sc.self.host && sc.self.host.hasMethod(e.name)) {
                const r = sc.self.host.call(e.name, args, this);
                return r === undefined ? null : r;
              }
              err('super.' + e.name + '() bulunamadı', e.line);
            }
            return this.callFunc(m.fn, sc.self, m.cls, args, e.line);
          }
          const o = this.eval(e.obj, sc);
          return this.callMethod(
            o,
            e.name,
            e.args.map(a => this.eval(a, sc)),
            e.line,
          );
        }
        case 'CallV':
          return this.callValue(
            this.eval(e.f, sc),
            e.args.map(a => this.eval(a, sc)),
            e.line,
          );
        case 'Lambda':
          return new GCallable({
            kind: 'lambda',
            fn: e.fn,
            scope: yakala(sc),
            self: sc.self,
            cls: sc.cls,
            name: e.fn.name,
          });
        case 'Is': {
          const v = this.eval(e.e, sc);
          const r = this.isType(v, e.ty, sc);
          return e.neg ? !r : r;
        }
        case 'As': {
          const v = this.eval(e.e, sc);
          if (['int', 'float', 'String', 'bool', 'Vector2', 'Vector2i', 'Array', 'Dictionary'].includes(e.ty)) {
            if (e.ty === 'int' && isNum(v)) return Math.trunc(num(v));
            if (e.ty === 'float' && isNum(v)) return new F(num(v));
            if (e.ty === 'String' && (isNum(v) || typeof v === 'boolean')) return this.str(v);
            return this.isType(v, e.ty, sc) ? v : null;
          }
          if (Array.isArray(v) && /^Array\[/.test(e.tam || e.ty)) return v;
          return v === null || this.isType(v, e.ty, sc) ? v : null;
        }
        case 'Super':
          err('super tek başına kullanılamaz; super.metot() yaz', e.line);
      }
      err('Bilinmeyen ifade', e.line);
    }
    isType(v, ty, sc) {
      if (TYPE_IDS[ty] !== undefined) return typeName(v) === ty;
      if (ty.startsWith('Dictionary[')) return v instanceof GDict && v.tam === ty;
      if (ty.startsWith('Array[')) return Array.isArray(v) && v.el === ty.slice(6, -1);
      if (ty === 'Rect2' || ty === 'Color' || ty === 'Callable' || ty === 'Signal') return typeName(v) === ty;
      if (ty === 'Object') return v instanceof GObj;
      if (NATIVE[ty]) {
        if (!(v instanceof GObj)) return false;
        for (let n = v.cls.native || 'RefCounted'; n; n = NATIVE[n].base) if (n === ty) return true;
        return false;
      }
      let c;
      try {
        c = this.lookup(ty, sc, 0);
      } catch (e) {
        err('Bilinmeyen tip: ' + ty);
      }
      if (!(c instanceof GClass)) err(ty + ' bir tip değil');
      if (!(v instanceof GObj)) return false;
      for (let k = v.cls; k; k = k.base) if (k === c) return true;
      return false;
    }
    callName(e, sc) {
      const name = e.name;
      const args = e.args.map(a => this.eval(a, sc));
      for (let s = sc; s; s = s.p) if (s.v.has(name)) return this.callValue(s.v.get(name), args, e.line);
      const o = sc.self;
      if (o) {
        const m = this.findMethod(o.cls, name);
        if (m) return this.callFunc(m.fn, o, m.cls, args, e.line);
        if (o.host && o.host.hasMethod(name)) {
          const r = o.host.call(name, args, this);
          return r === undefined ? null : r;
        }
        if (o.f.has(name)) return this.callValue(o.f.get(name), args, e.line);
        const om = OBJ_METHODS[name];
        if (om) return om(this, o, args, e.line);
      }
      for (let c = sc.cls; c; c = c.outer) {
        const m = this.findMethod(c, name);
        if (m && (m.fn.static || !o)) return this.callFunc(m.fn, null, m.cls, args, e.line);
      }
      const b = BUILTINS[name];
      if (b) {
        const r = b(this, args, e.line);
        return r === undefined ? null : r;
      }
      const g = this.globals.get(name);
      if (g instanceof NS && g.ctor) return g.ctor(args);
      if (BUILTINS_X[name]) return BUILTINS_X[name](this, args, e.line);
      if (['get_node', 'get_tree', 'add_child', 'get_parent', 'queue_free', 'get_children'].includes(name))
        err('Bu çalışma ortamında scene tree yok; ' + name + '() kullanılamaz.', e.line);
      err(
        burada(
          name,
          '"' + name + '" adında bir fonksiyon yok. Yazımını kontrol et ya da func ' + name + '(...): ile tanımla.',
        ),
        e.line,
      );
    }
    callMethod(o, name, args, line) {
      if (o === null || o === undefined)
        err(
          'null bir değer üzerinde "' + name + '()" çağrılamaz (null instance). Değişken henüz atanmamış olabilir.',
          line,
        );
      let tbl = null;
      if (Array.isArray(o)) tbl = ARRAY_M;
      else if (typeof o === 'string') tbl = STR_M;
      else if (o instanceof GDict) tbl = DICT_M;
      else if (o instanceof V2) tbl = VEC_M;
      else if (o instanceof R2) tbl = RECT_M;
      else if (o instanceof Col) tbl = COL_M;
      if (tbl) {
        yuk(
          Array.isArray(o)
            ? name.startsWith('sort')
              ? o.length * 20
              : o.length
            : typeof o === 'string'
              ? o.length >> 3
              : name === 'has' || name === 'get'
                ? 1
                : o instanceof GDict
                  ? o.size
                  : 1,
        );
        const f = tbl[name];
        if (!f) {
          const D = root.GDDenetle,
            t = typeName(o);
          err(
            D && !D.tipte(t, name)
              ? D.metotMesaj(name, t)
              : burada(name, t + ' tipinde "' + name + '()" diye bir metot yok'),
            line,
          );
        }
        const r = f(this, o, args, line);
        return r === undefined ? null : r;
      }
      if (o instanceof GObj) {
        this.alive(o, line);
        const m = this.findMethod(o.cls, name);
        if (m) return this.callFunc(m.fn, o, m.cls, args, line);
        if (o.host && o.host.hasMethod(name)) {
          const r = o.host.call(name, args, this);
          return r === undefined ? null : r;
        }
        if (o.f.has(name)) return this.callValue(o.f.get(name), args, line);
        const om = OBJ_METHODS[name];
        if (om) return om(this, o, args, line);
        err(
          baskaTur(o, name) ||
            burada(name, (o.cls.name || 'Nesne') + ' içinde "' + name + '()" diye bir fonksiyon yok'),
          line,
        );
      }
      if (o instanceof GClass) {
        if (name === 'new') return this.instantiate(o, null, args);
        const m = this.findMethod(o, name);
        if (m) return this.callFunc(m.fn, null, m.cls, args, line);
        err(o.name + ' sınıfında "' + name + '" yok', line);
      }
      if (o instanceof GSignal) {
        switch (name) {
          case 'connect':
            if (!(args[0] instanceof GCallable) && typeof args[0] !== 'function')
              err('connect() bir fonksiyon bekler: signal.connect(fonksiyon_adi) — parantezsiz', line);
            if (o.conns.some(c => eq(c, args[0]))) err("Bu fonksiyon signal'e zaten bağlı", line);
            o.conns.push(args[0]);
            if (args[1] & 4) args[0].tek = true;
            return 0;
          case 'disconnect':
            if (!o.conns.some(c => eq(c, args[0]))) err("Bu fonksiyon signal'e bağlı değil", line);
            o.conns = o.conns.filter(c => !eq(c, args[0]));
            return null;
          case 'is_connected':
            return o.conns.some(c => eq(c, args[0]));
          case 'emit': {
            for (const c of o.conns.slice()) {
              const h = c.obj || c.self;
              if (h && h.dead) {
                o.conns = o.conns.filter(x => x !== c);
                continue;
              }
              if (c.tek) o.conns = o.conns.filter(x => x !== c);
              this.callValue(c, args, line);
            }
            const w = o.once;
            o.once = [];
            for (const f of w) f(args.length === 0 ? null : args.length === 1 ? args[0] : args.slice());
            return null;
          }
          case 'get_connections':
            return o.conns.slice();
          case 'has_connections':
            return o.conns.length > 0;
        }
        err('Signal içinde "' + name + '" yok (connect / emit kullan)', line);
      }
      if (o instanceof GCallable || typeof o === 'function') {
        if (name === 'call') return this.callValue(o, args, line);
        if (name === 'callv') return this.callValue(o, args[0], line);
        if (name === 'bind') return new GCallable(Object.assign({}, o, { bound: (o.bound || []).concat(args) }));
        if (name === 'is_valid') return !(o.obj && o.obj.dead);
        if (name === 'is_null') return false;
        if (name === 'get_argument_count') {
          let f = o.fn;
          if (!f && o.obj) for (let c = o.obj.cls; c && !f; c = c.base) f = c.funcs.get(o.name);
          if (f && f.params) return Math.max(0, f.params.length - (o.bound || []).length);
        }
        if (name === 'call_deferred') {
          if (this.tree) this.tree.later.push(() => this.callValue(o, args, line));
          else this.callValue(o, args, line);
          return null;
        }
        if (name === 'unbind') return (...a) => this.callValue(o, a.slice(0, a.length - args[0]), line);
        if (name === 'get_object') return o.obj || o.self;
        if (name === 'get_method') return o.name;
        err('Callable içinde "' + name + '" yok', line);
      }
      if (o instanceof NS) {
        const f = o.methods && o.methods[name];
        if (f) {
          const r = f(args, line);
          return r === undefined ? null : r;
        }
        err(burada(name, o.name + '.' + name + '() yok'), line);
      }
      err(typeName(o) + ' üzerinde "' + name + '()" çağrılamaz', line);
    }
    getAttr(o, name, line) {
      if (o instanceof V2) {
        if (name === 'x') return o.i ? o.x : new F(o.x);
        if (name === 'y') return o.i ? o.y : new F(o.y);
        err(typeName(o) + ' içinde "' + name + '" yok', line);
      }
      if (o instanceof R2) {
        if (name === 'position') return o.p;
        if (name === 'size') return o.s;
        if (name === 'end') return new V2(o.p.x + o.s.x, o.p.y + o.s.y);
        err('Rect2 içinde "' + name + '" yok', line);
      }
      if (o instanceof Col) {
        const k = 'rgba'.indexOf(name);
        if (name.length === 1 && k >= 0) return new F(o.c[k]);
        err('Color içinde "' + name + '" yok', line);
      }
      if (o instanceof GObj) {
        this.alive(o, line);
        if (o.f.has(name)) return this.readF(o, name, null);
        const sg = o.sig.get(name);
        if (sg) return sg;
        if (o.host && o.host.has(name)) return o.host.get(name);
        if (this.findMethod(o.cls, name) || (o.host && o.host.hasMethod(name)))
          return new GCallable({ kind: 'method', obj: o, name });
        for (let c = o.cls; c; c = c.base) {
          if (c.consts.has(name)) return c.consts.get(name);
          if (c.svars.has(name)) return c.svars.get(name);
        }
        err(
          baskaTur(o, name) || burada(name, (o.cls.name || 'Nesne') + ' içinde "' + name + '" diye bir özellik yok'),
          line,
        );
      }
      if (o instanceof GDict) {
        const v = o.get(name);
        if (v === undefined) err('Sözlükte "' + name + '" anahtarı yok', line);
        return v;
      }
      if (o instanceof GClass) {
        let r = this.classLookup(o, name, null);
        if (r === undefined && o.native)
          for (let n = o.native; n; n = NATIVE[n].base)
            if (NATIVE[n].consts && name in NATIVE[n].consts) return NATIVE[n].consts[name];
        if (r === undefined) err(o.name + ' içinde "' + name + '" yok', line);
        return r;
      }
      if (o instanceof NS) {
        if (o.props && name in o.props) return o.props[name];
        err(burada(name, o.name + '.' + name + ' yok'), line);
      }
      if (o === null) err('null bir değerin "' + name + '" özelliğine erişilemez (null instance).', line);
      if (Array.isArray(o) || typeof o === 'string')
        err(typeName(o) + ' üzerinde "' + name + '" özelliği yok — metot ise sonuna () koy', line);
      err(typeName(o) + ' üzerinde "' + name + '" yok', line);
    }
    getIdx(o, i, line) {
      if (Array.isArray(o) || typeof o === 'string') {
        if (typeof i !== 'number') err('İndeks int olmalı, ' + typeName(i) + ' verildi', line);
        if (typeof o === 'string') o = harf(o);
        const j = i < 0 ? o.length + i : i;
        if (j < 0 || j >= o.length)
          err(
            'İndeks dışında: ' +
              i +
              ' (boyut ' +
              o.length +
              '). ' +
              (o.length ? 'Son eleman ' + (o.length - 1) + " numarada, saymaya 0'dan başlanır." : 'Dizi boş.'),
            line,
          );
        return o[j];
      }
      if (o instanceof GDict) {
        const v = o.get(i);
        if (v === undefined)
          err(
            'Sözlükte ' +
              gstr(i, true) +
              ' anahtarı yok. Emin değilsen .get(anahtar, varsayılan) ya da .has(anahtar) kullan.',
            line,
          );
        return v;
      }
      if (o instanceof V2) {
        const k = num(i);
        if (k === 0) return this.getAttr(o, 'x');
        if (k === 1) return this.getAttr(o, 'y');
        err('Vektör indeksi 0 ya da 1 olmalı', line);
      }
      if (o === null) err('null bir değer indekslenemez (null instance).', line);
      err(typeName(o) + ' indekslenemez', line);
    }
    binop(op, a, b, line) {
      if (typeof a === 'number' && typeof b === 'number') {
        switch (op) {
          case '+':
            return a + b;
          case '-':
            return a - b;
          case '*':
            return a * b;
          case '/':
            if (b === 0) err('Sıfıra bölme (int / 0)', line);
            return Math.trunc(a / b);
          case '%':
            if (b === 0) err('Sıfıra göre mod (int % 0)', line);
            return a % b;
          case '**': {
            const r = Math.trunc(a ** b);
            return Number.isFinite(r) ? r + 0 : 0;
          }
          case '==':
            return a === b;
          case '!=':
            return a !== b;
          case '<':
            return a < b;
          case '>':
            return a > b;
          case '<=':
            return a <= b;
          case '>=':
            return a >= b;
          case '&':
          case '|':
          case '^':
          case '<<':
          case '>>':
            return ikili(op, a, b, line);
        }
      }
      if (isNum(a) && isNum(b)) {
        const x = num(a),
          y = num(b);
        switch (op) {
          case '+':
            return new F(x + y);
          case '-':
            return new F(x - y);
          case '*':
            return new F(x * y);
          case '/':
            return new F(x / y);
          case '**':
            return new F(x ** y);
          case '%':
            err('float ile % kullanılamaz; fmod(a, b) kullan', line);
            break;
          case '==':
            return x === y;
          case '!=':
            return x !== y;
          case '<':
            return x < y;
          case '>':
            return x > y;
          case '<=':
            return x <= y;
          case '>=':
            return x >= y;
        }
      }
      switch (op) {
        case '==':
        case '!=':
          if (!esOlur(a, b))
            err(
              typeName(a) +
                ' ile ' +
                typeName(b) +
                ' karşılaştırılamaz; ikisi aynı tipte olmalı.' +
                ((typeof a === 'string' && isNum(b)) || (typeof b === 'string' && isNum(a))
                  ? ' int(...) ya da str(...) ile çevir.'
                  : ''),
              line,
            );
          return eq(a, b) === (op === '==');
        case 'in':
        case 'not in': {
          let r;
          if (Array.isArray(b)) {
            yuk(b.length);
            r = b.some(x => ayni(x, a));
          } else if (b instanceof GDict) r = b.has(a);
          else if (typeof b === 'string') {
            if (typeof a !== 'string') err('String içinde arama için sol taraf da String olmalı', line);
            r = b.includes(a);
          } else err('"in" için sağ taraf Array, Dictionary ya da String olmalı, ' + typeName(b) + ' verildi', line);
          return op === 'in' ? r : !r;
        }
      }
      if (a instanceof V2 && b instanceof V2 && ['<', '>', '<=', '>='].includes(op)) {
        const k = a.x - b.x || a.y - b.y;
        return op === '<' ? k < 0 : op === '>' ? k > 0 : op === '<=' ? k <= 0 : k >= 0;
      }
      if (typeof a === 'string' && typeof b === 'string') {
        switch (op) {
          case '+':
            boy(this, a.length + b.length, 'Metin');
            return a + b;
          case '<':
            return a < b;
          case '>':
            return a > b;
          case '<=':
            return a <= b;
          case '>=':
            return a >= b;
        }
      }
      if (typeof a === 'string' && op === '%') return this.format(a, b, line);
      if (Array.isArray(a) && Array.isArray(b) && ['<', '>', '<=', '>='].includes(op)) {
        const k = cmp(a, b);
        return op === '<' ? k < 0 : op === '>' ? k > 0 : op === '<=' ? k <= 0 : k >= 0;
      }
      if (typeof a === 'boolean' && typeof b === 'boolean' && (op === '<' || op === '>'))
        return op === '<' ? a < b : a > b;
      if (Array.isArray(a) && Array.isArray(b) && op === '+') {
        boy(this, a.length + b.length);
        return a.el && a.el === b.el ? tip(a.concat(b), a.el) : a.concat(b);
      }
      if (a instanceof V2 || b instanceof V2) {
        const r = vecOp(op, a, b, line);
        if (r !== undefined) return r;
      }
      let hint = '';
      if (op === '+' && (typeof a === 'string' || typeof b === 'string'))
        hint = ' — metni sayıyla birleştirmek için str(sayı) kullan.';
      if (a === null || b === null) hint = ' — değerlerden biri null (atanmamış olabilir).';
      err('Geçersiz işlem: ' + typeName(a) + ' ' + op + ' ' + typeName(b) + hint, line);
    }
    format(f, args, line) {
      const a = Array.isArray(args) ? args.slice() : [args];
      let k = 0;
      const r = f.replace(/%([-+0]*)(\*|\d*)(?:\.(\d+))?([sdifoxXcv%])/g, (m, flag, w, p, c) => {
        if (c === '%') return '%';
        if (w === '*') {
          if (k >= a.length) err('Biçim metninde değerden fazla % yer tutucusu var', line);
          w = needNum(a[k++], '%*d');
        }
        let art = '';
        if (k >= a.length) err('Biçim metninde değerden fazla % yer tutucusu var', line);
        const v = a[k++];
        let s;
        if (c === 's') s = this.str(v);
        else if (c === 'd' || c === 'i') s = String(Math.trunc(needNum(v, '%d')) + 0);
        else if (c === 'f') s = needNum(v, '%f').toFixed(p !== undefined ? +p : 6);
        else if (c === 'x' || c === 'X') {
          s = Math.trunc(needNum(v, '%x')).toString(16);
          if (c === 'X') s = s.toUpperCase();
        } else if (c === 'o') s = Math.trunc(needNum(v, '%o')).toString(8);
        else if (c === 'v') {
          if (!(v instanceof V2)) err('%v bir Vector2 bekler', line);
          const d = p !== undefined ? +p : 6;
          s = '(' + v.x.toFixed(d) + ', ' + v.y.toFixed(d) + ')';
        } else s = typeof v === 'number' ? String.fromCodePoint(v) : String(v);
        const width = +w || 0;
        if (width > 10000) err('Biçim genişliği çok büyük', line);
        if ('dif'.includes(c)) {
          if (s[0] === '-') {
            art = '-';
            s = s.slice(1);
          } else if (flag.includes('+')) art = '+';
        }
        if (flag.includes('-')) return (art + s).padEnd(width);
        if (flag.includes('0')) return art + s.padStart(width - art.length, '0');
        return (art + s).padStart(width);
      });
      if (k < a.length) err('Biçim metnine verilen değer sayısı % yer tutucularından fazla', line);
      return r;
    }
    makeGlobals() {
      const g = new Map();
      g.set('PI', fl(Math.PI));
      g.set('TAU', fl(Math.PI * 2));
      g.set('INF', fl(Infinity));
      g.set('NAN', fl(NaN));
      for (const [k, v] of Object.entries(TYPE_IDS)) g.set('TYPE_' + (k === 'null' ? 'NIL' : k.toUpperCase()), v);
      const dirs = i => ({
        ZERO: new V2(0, 0, i),
        ONE: new V2(1, 1, i),
        UP: new V2(0, -1, i),
        DOWN: new V2(0, 1, i),
        LEFT: new V2(-1, 0, i),
        RIGHT: new V2(1, 0, i),
      });
      g.set(
        'Vector2',
        new NS('Vector2', {
          ctor: a => vecArgs(a, false),
          props: Object.assign(dirs(false), { INF: new V2(Infinity, Infinity) }),
          methods: { from_angle: a => new V2(Math.cos(num(a[0])), Math.sin(num(a[0]))) },
        }),
      );
      g.set('Vector2i', new NS('Vector2i', { ctor: a => vecArgs(a, true), props: dirs(true) }));
      const inp = this.input;
      g.set(
        'Input',
        new NS('Input', {
          methods: {
            is_action_pressed: a => inp.held.has(chkAct(a[0])),
            is_action_just_pressed: a => inp.just.has(chkAct(a[0])),
            is_action_just_released: a => inp.rel.has(chkAct(a[0])),
            get_axis: a => fl((inp.held.has(chkAct(a[1])) ? 1 : 0) - (inp.held.has(chkAct(a[0])) ? 1 : 0)),
            get_action_strength: a => fl(inp.held.has(chkAct(a[0])) ? 1 : 0),
            get_vector: a => {
              let x = (inp.held.has(chkAct(a[1])) ? 1 : 0) - (inp.held.has(chkAct(a[0])) ? 1 : 0);
              let y = (inp.held.has(chkAct(a[3])) ? 1 : 0) - (inp.held.has(chkAct(a[2])) ? 1 : 0);
              const l = Math.hypot(x, y);
              if (l > 1) {
                x /= l;
                y /= l;
              }
              return new V2(x, y);
            },
          },
        }),
      );
      g.set(
        'Rect2',
        new NS('Rect2', {
          ctor: a => {
            const n = a.map(x => (x instanceof V2 ? x : needNum(x, 'Rect2')));
            return a.length === 0
              ? new R2(new V2(0, 0), new V2(0, 0))
              : a.length === 2
                ? new R2(new V2(n[0].x, n[0].y), new V2(n[1].x, n[1].y))
                : a.length === 4
                  ? new R2(new V2(n[0], n[1]), new V2(n[2], n[3]))
                  : err('Rect2(x, y, w, h) ya da Rect2(konum, boyut) yaz');
          },
        }),
      );
      const C = (...a) => new Col(...a);
      g.set(
        'Color',
        new NS('Color', {
          ctor: a =>
            typeof a[0] === 'string'
              ? (h => C(...[0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255)))(a[0].replace('#', ''))
              : a[0] instanceof Col
                ? C(...a[0].c.slice(0, 3), a[1] === undefined ? a[0].c[3] : num(a[1]))
                : C(...a.map(num)),
          props: {
            WHITE: C(1, 1, 1),
            BLACK: C(0, 0, 0),
            RED: C(1, 0, 0),
            GREEN: C(0, 1, 0),
            BLUE: C(0, 0, 1),
            YELLOW: C(1, 1, 0),
            ORANGE: C(1, 0.647059, 0),
            GRAY: C(0.745098, 0.745098, 0.745098),
            TRANSPARENT: C(1, 1, 1, 0),
          },
        }),
      );
      g.set('Callable', new NS('Callable', { ctor: a => new GCallable({ kind: 'method', obj: a[0], name: a[1] }) }));
      g.set('CONNECT_ONE_SHOT', 4);
      g.set('OK', 0);
      g.set('FAILED', 1);
      const json = (v, ind, d) => {
        yuk(1);
        const nl = ind ? '\n' + ind.repeat(d + 1) : '',
          son = ind ? '\n' + ind.repeat(d) : '';
        if (v === null) return 'null';
        if (isF(v) || typeof v === 'number' || typeof v === 'boolean') return gstr(v);
        if (Array.isArray(v)) return v.length ? '[' + v.map(x => nl + json(x, ind, d + 1)).join(',') + son + ']' : '[]';
        if (v instanceof GDict)
          return v.size
            ? '{' +
                [...v.m.values()]
                  .map(([k, x]) => [this.str(k), x])
                  .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
                  .map(([k, x]) => nl + JSON.stringify(k) + (ind ? ': ' : ':') + json(x, ind, d + 1))
                  .join(',') +
                son +
                '}'
            : '{}';
        return JSON.stringify(this.str(v));
      };
      const geri = x =>
        x === null || typeof x === 'string' || typeof x === 'boolean'
          ? x
          : typeof x === 'number'
            ? new F(x)
            : Array.isArray(x)
              ? x.map(geri)
              : (() => {
                  const d = new GDict();
                  for (const k in x) d.set(k, geri(x[k]));
                  return d;
                })();
      g.set(
        'JSON',
        new NS('JSON', {
          methods: {
            stringify: a => json(a[0], a[1] || '', 0),
            parse_string: a => {
              try {
                return geri(JSON.parse(a[0]));
              } catch (e) {
                return null;
              }
            },
          },
        }),
      );
      const self = this;
      g.set(
        'Time',
        new NS('Time', {
          methods: {
            get_ticks_msec: () => Math.floor(self.time * 1000),
            get_ticks_usec: () => Math.floor(self.time * 1e6),
          },
        }),
      );
      return g;
    }
  }

  /* bit işlemleri Godot'taki gibi 64 bit: JS'inkiler 32 bitte keser */
  function ikili(op, a, b, line) {
    if ((op === '<<' || op === '>>') && (a < 0 || b < 0)) err('Kaydırma işleminde sayılar eksi olamaz', line);
    const x = BigInt(a),
      y = BigInt(b),
      r = op === '&' ? x & y : op === '|' ? x | y : op === '^' ? x ^ y : b > 63 ? 0n : op === '<<' ? x << y : x >> y;
    return Number(BigInt.asIntN(64, r));
  }
  const harf = s => (/[\ud800-\udfff]/.test(s) ? [...s] : s),
    birles = x => (Array.isArray(x) ? x.join('') : x); /* emoji tek harf sayılır */
  function vecOp(op, a, b, line) {
    const A = a instanceof V2,
      B = b instanceof V2;
    const mk = (x, y, i) => new V2(i ? Math.trunc(x) : x, i ? Math.trunc(y) : y, i);
    if (A && B) {
      const i = a.i && b.i;
      switch (op) {
        case '+':
          return mk(a.x + b.x, a.y + b.y, i);
        case '-':
          return mk(a.x - b.x, a.y - b.y, i);
        case '*':
          return mk(a.x * b.x, a.y * b.y, i);
        case '/':
          if (i && (b.x === 0 || b.y === 0)) err('Sıfıra bölme', line);
          return mk(a.x / b.x, a.y / b.y, i);
        case '%':
          if (!i) return undefined;
          if (b.x === 0 || b.y === 0) err('Sıfıra göre mod', line);
          return mk((a.x % b.x) + 0, (a.y % b.y) + 0, i);
      }
      return undefined;
    }
    if (A && isNum(b)) {
      const i = a.i && typeof b === 'number',
        k = num(b);
      switch (op) {
        case '*':
          return mk(a.x * k, a.y * k, i);
        case '/':
          if (i && k === 0) err('Sıfıra bölme', line);
          return mk(a.x / k, a.y / k, i);
        case '%':
          if (!i) return undefined;
          if (k === 0) err('Sıfıra göre mod', line);
          return mk((a.x % k) + 0, (a.y % k) + 0, i);
      }
      return undefined;
    }
    if (B && isNum(a) && op === '*') {
      const i = b.i && typeof a === 'number',
        k = num(a);
      return mk(b.x * k, b.y * k, i);
    }
    return undefined;
  }

  /* ---------------- yerleşik fonksiyonlar ---------------- */
  /* abs, floor, ceil, round: Vector2 de alır */
  function vn(fn, name) {
    const g = n1(fn, name);
    return (rt, a) => (a.length === 1 && a[0] instanceof V2 ? VEC_M[name](rt, a[0]) : g(rt, a));
  }
  function n1(fn, name) {
    return (rt, a) => {
      if (a.length !== 1) err(name + '() 1 argüman alır');
      return fn(needNum(a[0], name), a[0]);
    };
  }
  /* Godot'taki gibi: noktaya kadar olan rakamları toplar, "a12b3" 123 eder */
  const metinSayi = s => {
    let n = 0,
      e = 1;
    for (const c of s.split('.')[0]) {
      if (c >= '0' && c <= '9') n = n * 10 + +c;
      else if (c === '-' && !n) e = -e;
    }
    return n * e + 0;
  };
  const BUILTINS = {
    print: (rt, a) => {
      rt.out(a.map(x => rt.str(x)).join(''));
    },
    push_error: (rt, a) => {
      rt.out('HATA: ' + a.map(x => rt.str(x)).join(''));
    },
    push_warning: (rt, a) => {
      rt.out('UYARI: ' + a.map(x => rt.str(x)).join(''));
    },
    bezier_interpolate: (rt, a) => {
      const [p, q, r, s, t] = a.map(num),
        u = 1 - t;
      return fl(u * u * u * p + 3 * u * u * t * q + 3 * u * t * t * r + t * t * t * s);
    },
    smoothstep: (rt, a) => {
      const [f, t, x] = a.map(num),
        s = Math.min(Math.max((x - f) / (t - f), 0), 1);
      return fl(s * s * (3 - 2 * s));
    },
    lerp_angle: (rt, a) => {
      const [f, t, w] = a.map(num),
        d = (t - f) % (2 * Math.PI);
      return fl(f + (((2 * d) % (2 * Math.PI)) - d) * w);
    },
    angle_difference: (rt, a) => {
      const d = (num(a[1]) - num(a[0])) % (2 * Math.PI);
      return fl(((2 * d) % (2 * Math.PI)) - d);
    },
    pingpong: (rt, a) => {
      const x = num(a[0]),
        l = num(a[1]);
      return fl(l === 0 ? 0 : Math.abs(((x - l) / (l * 2) - Math.floor((x - l) / (l * 2))) * l * 2 - l));
    },
    hash: (rt, a) => {
      let h = 5381;
      for (const c of gstr(a[0])) h = (Math.imul(h, 33) + c.charCodeAt(0)) >>> 0;
      return h;
    },
    is_same: (rt, a) => a[0] === a[1] || (!Array.isArray(a[0]) && !(a[0] instanceof GDict) && eq(a[0], a[1])),
    PackedInt32Array: (rt, a) => (a[0] || []).slice(),
    PackedFloat32Array: (rt, a) => (a[0] || []).map(x => fl(num(x))),
    PackedStringArray: (rt, a) => (a[0] || []).slice(),
    PackedVector2Array: (rt, a) => (a[0] || []).slice(),
    prints: (rt, a) => {
      rt.out(a.map(x => rt.str(x)).join(' '));
    },
    printt: (rt, a) => {
      rt.out(a.map(x => rt.str(x)).join('\t'));
    },
    printerr: (rt, a) => {
      rt.out('HATA: ' + a.map(x => rt.str(x)).join(''));
    },
    push_error: (rt, a) => {
      rt.out('HATA: ' + a.map(x => rt.str(x)).join(''));
    },
    push_warning: (rt, a) => {
      rt.out('UYARI: ' + a.map(x => rt.str(x)).join(''));
    },
    print_rich: (rt, a) => {
      rt.out(
        a
          .map(x => rt.str(x))
          .join('')
          .replace(/\[[^\]]*\]/g, ''),
      );
    },
    str: (rt, a) => a.map(x => rt.str(x)).join(''),
    String: (rt, a) => a.map(x => rt.str(x)).join(''),
    len: (rt, a) => {
      const v = a[0];
      if (Array.isArray(v) || typeof v === 'string') return v.length;
      if (v instanceof GDict) return v.size;
      err('len() Array, String ya da Dictionary bekler, ' + typeName(v) + ' verildi');
    },
    range: (rt, a) => {
      const x = a.map(v => needNum(v, 'range'));
      let s = 0,
        e = 0,
        st = 1;
      if (x.length === 1) e = x[0];
      else if (x.length === 2) {
        s = x[0];
        e = x[1];
      } else if (x.length === 3) {
        s = x[0];
        e = x[1];
        st = x[2];
      } else err('range() 1-3 argüman alır');
      if (st === 0) err('range adımı 0 olamaz');
      const r = [];
      for (let i = s; st > 0 ? i < e : i > e; i += st) {
        r.push(i);
        if (r.length > 2e6) err('range çok büyük');
      }
      boy(rt, r.length, null, 1);
      return r;
    },
    int: (rt, a) => {
      const v = a[0];
      if (typeof v === 'number') return v;
      if (v instanceof F) return Math.trunc(v.v);
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (typeof v === 'string') return metinSayi(v);
      err('int() ' + typeName(v) + ' çeviremez');
    },
    float: (rt, a) => {
      const v = a[0];
      if (isNum(v)) return new F(num(v));
      if (typeof v === 'boolean') return new F(v ? 1 : 0);
      if (typeof v === 'string') {
        const n = parseFloat(v);
        return new F(isNaN(n) ? 0 : n);
      }
      err('float() ' + typeName(v) + ' çeviremez');
    },
    bool: (rt, a) => truthy(a[0]),
    abs: vn((x, r) => keepType(r, Math.abs(x)), 'abs'),
    absf: n1(x => fl(Math.abs(x)), 'absf'),
    absi: n1(x => Math.abs(Math.trunc(x)), 'absi'),
    sign: n1((x, r) => keepType(r, Math.sign(x)), 'sign'),
    signf: n1(x => fl(Math.sign(x)), 'signf'),
    signi: n1(x => Math.sign(x), 'signi'),
    floor: vn((x, r) => keepType(r, Math.floor(x)), 'floor'),
    ceil: vn((x, r) => keepType(r, Math.ceil(x)), 'ceil'),
    round: vn((x, r) => keepType(r, Math.sign(x) * Math.round(Math.abs(x))), 'round'),
    floorf: n1(x => fl(Math.floor(x)), 'floorf'),
    ceilf: n1(x => fl(Math.ceil(x)), 'ceilf'),
    roundf: n1(x => fl(Math.sign(x) * Math.round(Math.abs(x))), 'roundf'),
    floori: n1(x => Math.floor(x), 'floori'),
    ceili: n1(x => Math.ceil(x), 'ceili'),
    roundi: n1(x => Math.sign(x) * Math.round(Math.abs(x)), 'roundi'),
    sqrt: n1(x => fl(Math.sqrt(x)), 'sqrt'),
    sin: n1(x => fl(Math.sin(x)), 'sin'),
    cos: n1(x => fl(Math.cos(x)), 'cos'),
    tan: n1(x => fl(Math.tan(x)), 'tan'),
    asin: n1(x => fl(Math.asin(x)), 'asin'),
    acos: n1(x => fl(Math.acos(x)), 'acos'),
    atan: n1(x => fl(Math.atan(x)), 'atan'),
    exp: n1(x => fl(Math.exp(x)), 'exp'),
    log: n1(x => fl(Math.log(x)), 'log'),
    is_nan: n1(x => Number.isNaN(x), 'is_nan'),
    is_inf: n1(x => !Number.isFinite(x) && !Number.isNaN(x), 'is_inf'),
    deg_to_rad: n1(x => fl((x * Math.PI) / 180), 'deg_to_rad'),
    rad_to_deg: n1(x => fl((x * 180) / Math.PI), 'rad_to_deg'),
    atan2: (rt, a) => fl(Math.atan2(needNum(a[0], 'atan2'), needNum(a[1], 'atan2'))),
    pow: (rt, a) => fl(needNum(a[0], 'pow') ** needNum(a[1], 'pow')),
    fmod: (rt, a) => fl(needNum(a[0], 'fmod') % needNum(a[1], 'fmod')),
    fposmod: (rt, a) => {
      const x = needNum(a[0], 'fposmod'),
        y = needNum(a[1], 'fposmod');
      return fl(((x % y) + y) % y);
    },
    posmod: (rt, a) => {
      const x = needNum(a[0], 'posmod'),
        y = needNum(a[1], 'posmod');
      if (y === 0) err('posmod: sıfıra göre mod');
      return ((x % y) + y) % y;
    },
    min: (rt, a) => {
      if (a.length < 2) err('min() en az 2 değer alır (dizi için dizi.min() kullan)');
      return a.reduce((m, x) => (needNum(x, 'min') < needNum(m, 'min') ? x : m));
    },
    max: (rt, a) => {
      if (a.length < 2) err('max() en az 2 değer alır (dizi için dizi.max() kullan)');
      return a.reduce((m, x) => (needNum(x, 'max') > needNum(m, 'max') ? x : m));
    },
    mini: (rt, a) => Math.min(...a.map(x => needNum(x, 'mini'))),
    maxi: (rt, a) => Math.max(...a.map(x => needNum(x, 'maxi'))),
    minf: (rt, a) => fl(Math.min(...a.map(x => needNum(x, 'minf')))),
    maxf: (rt, a) => fl(Math.max(...a.map(x => needNum(x, 'maxf')))),
    clamp: (rt, a) => {
      if (a.length !== 3) err('clamp(değer, min, max) 3 argüman alır');
      const [x, lo, hi] = a.map(v => needNum(v, 'clamp'));
      return x < lo ? a[1] : x > hi ? a[2] : a[0];
    },
    clampi: (rt, a) => {
      const [x, lo, hi] = a.map(v => needNum(v, 'clampi'));
      return Math.trunc(Math.min(Math.max(x, lo), hi));
    },
    clampf: (rt, a) => {
      const [x, lo, hi] = a.map(v => needNum(v, 'clampf'));
      return fl(Math.min(Math.max(x, lo), hi));
    },
    lerp: (rt, a) => {
      const t = needNum(a[2], 'lerp');
      if (a[0] instanceof V2 && a[1] instanceof V2)
        return new V2(a[0].x + (a[1].x - a[0].x) * t, a[0].y + (a[1].y - a[0].y) * t);
      const x = needNum(a[0], 'lerp'),
        y = needNum(a[1], 'lerp');
      return fl(x + (y - x) * t);
    },
    lerpf: (rt, a) => {
      const [x, y, t] = a.map(v => needNum(v, 'lerpf'));
      return fl(x + (y - x) * t);
    },
    inverse_lerp: (rt, a) => {
      const [x, y, v] = a.map(q => needNum(q, 'inverse_lerp'));
      return fl((v - x) / (y - x));
    },
    remap: (rt, a) => {
      const [v, i0, i1, o0, o1] = a.map(q => needNum(q, 'remap'));
      return fl(o0 + (o1 - o0) * ((v - i0) / (i1 - i0)));
    },
    move_toward: (rt, a) => {
      const [f, t, d] = a.map(q => needNum(q, 'move_toward'));
      return fl(Math.abs(t - f) <= d ? t : f + Math.sign(t - f) * d);
    },
    snapped: (rt, a) => {
      const x = needNum(a[0], 'snapped'),
        s = needNum(a[1], 'snapped');
      const v = s === 0 ? x : Math.floor(x / s + 0.5) * s;
      return anyF(a) ? fl(v) : v;
    },
    wrapi: (rt, a) => {
      const [v, lo, hi] = a.map(q => needNum(q, 'wrapi'));
      const r = hi - lo;
      return r === 0 ? lo : lo + ((((v - lo) % r) + r) % r);
    },
    wrapf: (rt, a) => {
      const [v, lo, hi] = a.map(q => needNum(q, 'wrapf'));
      const r = hi - lo;
      return fl(r === 0 ? lo : lo + ((((v - lo) % r) + r) % r));
    },
    is_equal_approx: (rt, a) => Math.abs(needNum(a[0], 'is_equal_approx') - needNum(a[1], 'is_equal_approx')) < 1e-5,
    is_zero_approx: (rt, a) => Math.abs(needNum(a[0], 'is_zero_approx')) < 1e-5,
    randi: rt => rt.rng.u32(),
    randf: rt => fl(rt.rng.f()),
    randi_range: (rt, a) => {
      let lo = Math.trunc(needNum(a[0], 'randi_range')),
        hi = Math.trunc(needNum(a[1], 'randi_range'));
      if (lo > hi) [lo, hi] = [hi, lo];
      return lo + Math.floor(rt.rng.f() * (hi - lo + 1));
    },
    randf_range: (rt, a) => {
      const lo = needNum(a[0], 'randf_range'),
        hi = needNum(a[1], 'randf_range');
      return fl(lo + rt.rng.f() * (hi - lo));
    },
    seed: (rt, a) => {
      rt.rng.seed(a[0]);
    },
    randomize: rt => {
      rt.rng.seed(Date.now() & 0x7fffffff);
    },
    typeof: (rt, a) => {
      const t = typeName(a[0]);
      return TYPE_IDS[t] !== undefined ? TYPE_IDS[t] : 24;
    },
    type_string: (rt, a) => {
      for (const [k, v] of Object.entries(TYPE_IDS)) if (v === a[0]) return k === 'null' ? 'Nil' : k;
      return 'Object';
    },
    is_instance_valid: (rt, a) => a[0] !== null && !(a[0] instanceof GObj && (a[0].dead || (a[0].freed && !rt.tree))),
    assert: (rt, a) => {
      if (!truthy(a[0])) err('assert başarısız' + (a[1] ? ': ' + rt.str(a[1]) : ''));
    },
    char: (rt, a) => String.fromCodePoint(needNum(a[0], 'char')),
    Array: (rt, a) => (a.length ? (Array.isArray(a[0]) ? a[0].slice() : err('Array() bir dizi bekler')) : []),
    Dictionary: (rt, a) => {
      const d = new GDict();
      if (a[0] instanceof GDict) for (const [k, v] of a[0].m.values()) d.set(k, v);
      return d;
    },
  };

  const OBJ_METHODS = {
    has_method: (rt, o, a) => !!rt.findMethod(o.cls, a[0]) || !!(o.host && o.host.hasMethod(a[0])),
    call: (rt, o, a, line) => rt.callMethod(o, a[0], a.slice(1), line),
    callv: (rt, o, a, line) => rt.callMethod(o, a[0], a[1], line),
    call_deferred: (rt, o, a, line) => {
      const f = () => {
        if (!o.dead) rt.callMethod(o, a[0], a.slice(1), line);
      };
      if (rt.tree) rt.tree.later.push(f);
      else f();
    },
    set_deferred: (rt, o, a, line) => {
      const f = () => OBJ_METHODS.set(rt, o, a, line);
      if (rt.tree) rt.tree.later.push(f);
      else f();
    },
    is_class: (rt, o, a) => {
      for (let n = o.cls.native; n; n = NATIVE[n].base) if (n === a[0]) return true;
      return false;
    },
    set_meta: (rt, o, a) => {
      (o.meta || (o.meta = new Map())).set(a[0], a[1]);
    },
    get_meta: (rt, o, a) => (o.meta && o.meta.has(a[0]) ? o.meta.get(a[0]) : a.length > 1 ? a[1] : null),
    has_meta: (rt, o, a) => !!(o.meta && o.meta.has(a[0])),
    get_instance_id: (rt, o) => o.id,
    disconnect: (rt, o, a, line) => rt.callMethod(o.sig.get(a[0]), 'disconnect', a.slice(1), line),
    is_connected: (rt, o, a, line) => rt.callMethod(o.sig.get(a[0]), 'is_connected', a.slice(1), line),
    get: (rt, o, a) => (o.f.has(a[0]) || (o.host && o.host.has(a[0])) ? rt.getAttr(o, a[0]) : null),
    set: (rt, o, a, line) => {
      if (o.f.has(a[0])) rt.writeF(o, a[0], a[1], null, line);
      else if (o.host && o.host.has(a[0])) o.host.set(a[0], a[1]);
      else err('"' + a[0] + '" özelliği yok', line);
    },
    has_signal: (rt, o, a) => o.sig.has(a[0]),
    emit_signal: (rt, o, a, line) => {
      const s = o.sig.get(a[0]);
      if (!s) err('"' + a[0] + '" signal\'i yok', line);
      return rt.callMethod(s, 'emit', a.slice(1), line);
    },
    connect: (rt, o, a, line) => {
      const s = o.sig.get(a[0]);
      if (!s) err('"' + a[0] + '" signal\'i yok', line);
      return rt.callMethod(s, 'connect', a.slice(1), line);
    },
    free: (rt, o) => {
      o.freed = true;
    },
    queue_free: (rt, o) => {
      o.freed = true;
    },
    get_class: (rt, o) => o.cls.native || 'RefCounted',
    is_queued_for_deletion: (rt, o) => !!o.freed,
  };

  /* Telefonu kilitleyecek kadar büyük veri üretilmesin. Büyük kopyaların toplamı da sınırlıdır. */
  const ENCOK = 1000000;
  function boy(rt, n, ne, serbest) {
    if (n > ENCOK && !serbest)
      err(
        (ne || 'Dizi') +
          ' çok büyüdü (en fazla ' +
          ENCOK.toLocaleString(root.DIL ? root.DIL.yerel() : 'tr-TR') +
          (ne ? ' harf' : ' eleman') +
          '). Döngü durmuyor olabilir.',
      );
    if (n <= 10000) return;
    if (!rt.yuk || rt.yukAdim > rt.steps) rt.yuk = 0;
    /* adım sayacı sıfırlandıysa bu da sıfırlanır */ rt.yukAdim = rt.steps;
    if ((rt.yuk += n) > 3e7) err('Çok fazla büyük dizi ya da metin üretildi. Döngü durmuyor olabilir.');
  }
  function callc(rt, c, args, line) {
    return rt.callValue(c, args, line);
  }
  function idxArg(a, len, line, nm) {
    if (typeof a !== 'number') err(nm + ' indeksi int olmalı', line);
    const j = a < 0 ? len + a : a;
    if (j < 0 || j >= len) err(nm + ': indeks dışında (' + a + ', boyut ' + len + ')', line);
    return j;
  }
  const ARRAY_M = {
    append: (rt, o, a) => {
      o.push(a[0]);
    },
    push_back: (rt, o, a) => {
      o.push(a[0]);
    },
    append_array: (rt, o, a) => {
      if (!Array.isArray(a[0])) err('append_array bir dizi bekler');
      const b = a[0].slice();
      boy(rt, o.length + b.length);
      for (const x of b) o.push(x);
    },
    push_front: (rt, o, a) => {
      o.unshift(a[0]);
    },
    insert: (rt, o, a, line) => {
      const i = a[0] < 0 ? o.length + a[0] : a[0];
      if (typeof i !== 'number' || i < 0 || i > o.length) err('insert: geçersiz konum ' + a[0], line);
      o.splice(i, 0, a[1]);
    },
    pop_back: (rt, o) => (o.length ? o.pop() : null),
    pop_front: (rt, o) => (o.length ? o.shift() : null),
    pop_at: (rt, o, a, line) => o.splice(idxArg(a[0], o.length, line, 'pop_at'), 1)[0],
    remove_at: (rt, o, a, line) => {
      o.splice(idxArg(a[0], o.length, line, 'remove_at'), 1);
    },
    erase: (rt, o, a) => {
      const i = o.findIndex(x => ayni(x, a[0]));
      if (i >= 0) o.splice(i, 1);
    },
    size: (rt, o) => o.length,
    is_empty: (rt, o) => o.length === 0,
    clear: (rt, o) => {
      o.length = 0;
    },
    has: (rt, o, a) => o.some(x => ayni(x, a[0])),
    find: (rt, o, a) => {
      for (let i = a[1] || 0; i < o.length; i++) if (ayni(o[i], a[0])) return i;
      return -1;
    },
    rfind: (rt, o, a) => {
      for (let i = o.length - 1; i >= 0; i--) if (ayni(o[i], a[0])) return i;
      return -1;
    },
    count: (rt, o, a) => o.filter(x => ayni(x, a[0])).length,
    get: (rt, o, a, line) => o[idxArg(a[0], o.length, line, 'get')],
    set: (rt, o, a, line) => {
      o[idxArg(a[0], o.length, line, 'set')] = a[1];
    },
    front: (rt, o, a, line) => {
      if (!o.length) err('Boş dizide front() kullanılamaz', line);
      return o[0];
    },
    back: (rt, o, a, line) => {
      if (!o.length) err('Boş dizide back() kullanılamaz', line);
      return o[o.length - 1];
    },
    sort: (rt, o) => {
      const s = o.slice().sort(cmp);
      s.forEach((v, i) => {
        o[i] = v;
      });
      if (rt.trace && rt.trace.arr === o) rt.trace.on(o, -1);
    },
    sort_custom: (rt, o, a, line) => {
      const c = a[0];
      const s = o
        .slice()
        .sort((x, y) => (truthy(callc(rt, c, [x, y], line)) ? -1 : truthy(callc(rt, c, [y, x], line)) ? 1 : 0));
      s.forEach((v, i) => {
        o[i] = v;
      });
    },
    reverse: (rt, o) => {
      o.reverse();
    },
    duplicate: (rt, o, a) => {
      boy(rt, o.length);
      return a[0] ? deepCopy(o) : o.slice();
    },
    slice: (rt, o, a) => {
      const len = o.length;
      boy(rt, len);
      let b = a[0] || 0,
        e = a.length > 1 ? a[1] : len,
        st = a[2] || 1;
      if (b < 0) b += len;
      if (e < 0) e += len;
      b = Math.max(0, Math.min(len, b));
      e = Math.max(0, Math.min(len, e));
      const r = [];
      for (let i = b; st > 0 ? i < e : i > e; i += st) r.push(o[i]);
      return r;
    },
    map: (rt, o, a, line) => o.map(x => callc(rt, a[0], [x], line)),
    filter: (rt, o, a, line) => o.filter(x => truthy(callc(rt, a[0], [x], line))),
    reduce: (rt, o, a, line) => {
      let i = 0,
        acc;
      if (a.length > 1) acc = a[1];
      else {
        if (!o.length) return null;
        acc = o[0];
        i = 1;
      }
      for (; i < o.length; i++) acc = callc(rt, a[0], [acc, o[i]], line);
      return acc;
    },
    any: (rt, o, a, line) => o.some(x => truthy(callc(rt, a[0], [x], line))),
    all: (rt, o, a, line) => o.every(x => truthy(callc(rt, a[0], [x], line))),
    max: (rt, o) => (o.length ? o.reduce((m, x) => (cmp(x, m) > 0 ? x : m)) : null),
    min: (rt, o) => (o.length ? o.reduce((m, x) => (cmp(x, m) < 0 ? x : m)) : null),
    pick_random: rt => null,
    shuffle: (rt, o) => {
      for (let i = o.length - 1; i > 0; i--) {
        const j = Math.floor(rt.rng.f() * (i + 1));
        [o[i], o[j]] = [o[j], o[i]];
      }
    },
    resize: (rt, o, a) => {
      const n = a[0];
      boy(rt, n);
      if (n < o.length) o.length = n;
      else while (o.length < n) o.push(null);
    },
    fill: (rt, o, a) => {
      o.fill(a[0]);
    },
    bsearch: (rt, o, a) => {
      let lo = 0,
        hi = o.length;
      const before = a.length < 2 || truthy(a[1]);
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        const c = cmp(o[m], a[0]);
        if (c < 0 || (!before && c === 0)) lo = m + 1;
        else hi = m;
      }
      return lo;
    },
    hash: (rt, o) => gstr(o).length,
  };
  {
    // tipli diziler: append tip denetler, filter/slice/duplicate tipi korur
    const M = ARRAY_M;
    for (const n of ['append', 'push_back', 'push_front']) {
      const f = M[n];
      M[n] = (rt, o, a, line) => f(rt, o, o.el ? [rt.conv(o.el, a[0], line)] : a, line);
    }
    for (const n of ['filter', 'slice', 'duplicate']) {
      const f = M[n];
      M[n] = (rt, o, a, line) => {
        const r = f(rt, o, a, line);
        return o.el ? tip(r, o.el) : r;
      };
    }
    M.is_typed = (rt, o) => !!o.el;
    M.assign = (rt, o, a, line) => {
      const v = a[0].map(x => (o.el ? rt.conv(o.el, x, line) : x));
      o.length = 0;
      for (const x of v) o.push(x);
    };
    M.find_custom = (rt, o, a, line) => o.findIndex(x => truthy(callc(rt, a[0], [x], line)));
  }
  ARRAY_M.pick_random = (rt, o) => (o.length ? o[Math.floor(rt.rng.f() * o.length)] : null);
  function tip(v, el) {
    Object.defineProperty(v, 'el', { value: el, writable: true, configurable: true, enumerable: false });
    return v;
  }
  let KOPYA = 0;
  const deepCopy = v => {
    KOPYA = 0;
    return kopyala(v);
  };
  function kopyala(v) {
    if (Array.isArray(v) || v instanceof GDict) {
      const n = Array.isArray(v) ? v.length : v.size;
      yuk(n + 1);
      if ((KOPYA += n) > ENCOK)
        err(
          'Dizi çok büyüdü (en fazla ' +
            ENCOK.toLocaleString(root.DIL ? root.DIL.yerel() : 'tr-TR') +
            ' eleman). Döngü durmuyor olabilir.',
        );
    }
    if (Array.isArray(v)) return v.el ? tip(v.map(kopyala), v.el) : v.map(kopyala);
    if (v instanceof GDict) {
      const d = new GDict();
      for (const [k, x] of v.m.values()) d.set(k, kopyala(x));
      return d;
    }
    return v;
  }
  const STR_M = {
    length: (rt, s) => harf(s).length,
    is_empty: (rt, s) => s.length === 0,
    to_upper: (rt, s) => s.toUpperCase(),
    to_lower: (rt, s) => s.replace(/İ/g, 'i').toLowerCase(),
    substr: (rt, s, a) => {
      const f = a[0],
        l = a.length > 1 ? a[1] : -1;
      s = harf(s);
      return birles(l < 0 ? s.slice(f) : s.slice(f, f + l));
    },
    left: (rt, s, a) => birles(harf(s).slice(0, a[0])),
    right: (rt, s, a) => {
      s = harf(s);
      return birles(a[0] < 0 ? s.slice(-a[0]) : s.slice(Math.max(0, s.length - a[0])));
    },
    find: (rt, s, a) => s.indexOf(a[0], a[1] || 0),
    rfind: (rt, s, a) => s.lastIndexOf(a[0]),
    contains: (rt, s, a) => s.includes(a[0]),
    count: (rt, s, a) => (a[0] ? s.split(a[0]).length - 1 : 0),
    begins_with: (rt, s, a) => s.startsWith(a[0]),
    ends_with: (rt, s, a) => s.endsWith(a[0]),
    split: (rt, s, a) => {
      const d = a.length ? a[0] : '';
      const allow = a.length > 1 ? truthy(a[1]) : true;
      let r = d === '' ? [...s] : s.split(d);
      if (!allow) r = r.filter(x => x !== '');
      const n = a[2] || 0;
      if (n > 0 && r.length > n + 1 && d !== '') r = r.slice(0, n).concat(r.slice(n).join(d));
      return r;
    },
    strip_edges: (rt, s) => s.trim(),
    replace: (rt, s, a) => s.split(a[0]).join(a[1]),
    repeat: (rt, s, a) => {
      const n = Math.max(0, a[0]);
      boy(rt, s.length * n, 'Metin');
      return s.repeat(n);
    },
    reverse: (rt, s) => [...s].reverse().join(''),
    to_int: (rt, s) => metinSayi(s),
    to_float: (rt, s) => {
      const n = parseFloat(s);
      return fl(isNaN(n) ? 0 : n);
    },
    is_valid_int: (rt, s) => /^[+-]?\d+$/.test(s),
    is_valid_float: (rt, s) => /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s),
    capitalize: (rt, s) =>
      s
        .replace(/_/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map(w => w[0].toUpperCase() + w.slice(1).toLowerCase())
        .join(' '),
    lpad: (rt, s, a) => {
      boy(rt, a[0], 'Metin');
      return s.padStart(a[0], a[1] || ' ');
    },
    rpad: (rt, s, a) => {
      boy(rt, a[0], 'Metin');
      return s.padEnd(a[0], a[1] || ' ');
    },
    pad_zeros: (rt, s, a) => {
      const m = /^([^\d]*)(\d*)([^]*)$/.exec(s);
      return m[1] + m[2].padStart(a[0], '0') + m[3];
    },
    join: (rt, s, a) => {
      if (!Array.isArray(a[0])) err('join bir dizi bekler');
      return a[0].map(x => rt.str(x)).join(s);
    },
    unicode_at: (rt, s, a) => s.codePointAt(a[0]),
    format: (rt, s, a) => {
      let r = s;
      const koy = (k, v) => {
        r = r.split('{' + k + '}').join(rt.str(v));
      };
      if (Array.isArray(a[0])) a[0].forEach((v, i) => koy(i, v));
      else if (a[0] instanceof GDict) for (const [k, v] of a[0].m.values()) koy(rt.str(k), v);
      else koy(0, a[0]);
      return r;
    },
    insert: (rt, s, a) => s.slice(0, a[0]) + a[1] + s.slice(a[0]),
    erase: (rt, s, a) => s.slice(0, a[0]) + s.slice(a[0] + (a.length > 1 ? a[1] : 1)),
    trim_prefix: (rt, s, a) => (s.startsWith(a[0]) ? s.slice(a[0].length) : s),
    trim_suffix: (rt, s, a) => (s.endsWith(a[0]) ? s.slice(0, s.length - a[0].length) : s),
    get_slice: (rt, s, a) => s.split(a[0])[a[1]] || '',
    get_file: (rt, s) => s.split('/').pop(),
    get_basename: (rt, s) => s.replace(/\.[^./]*$/, ''),
    get_extension: (rt, s) => {
      const m = /\.([^./]*)$/.exec(s);
      return m ? m[1] : '';
    },
    hash: (rt, s) => BUILTINS.hash(rt, [s]),
    to_snake_case: (rt, s) =>
      s
        .replace(/([a-z])([A-Z])/g, '$1_$2')
        .replace(/ /g, '_')
        .toLowerCase(),
  };
  const VEC_M = {
    length: (rt, v) => fl(Math.hypot(v.x, v.y)),
    length_squared: (rt, v) => (v.i ? v.x * v.x + v.y * v.y : fl(v.x * v.x + v.y * v.y)),
    normalized: (rt, v) => {
      const l = Math.hypot(v.x, v.y);
      return l === 0 ? new V2(0, 0) : new V2(v.x / l, v.y / l);
    },
    distance_to: (rt, v, a) => fl(Math.hypot(a[0].x - v.x, a[0].y - v.y)),
    distance_squared_to: (rt, v, a) => fl((a[0].x - v.x) ** 2 + (a[0].y - v.y) ** 2),
    direction_to: (rt, v, a) => {
      const dx = a[0].x - v.x,
        dy = a[0].y - v.y,
        l = Math.hypot(dx, dy);
      return l === 0 ? new V2(0, 0) : new V2(dx / l, dy / l);
    },
    dot: (rt, v, a) => fl(v.x * a[0].x + v.y * a[0].y),
    cross: (rt, v, a) => fl(v.x * a[0].y - v.y * a[0].x),
    angle: (rt, v) => fl(Math.atan2(v.y, v.x)),
    angle_to_point: (rt, v, a) => fl(Math.atan2(a[0].y - v.y, a[0].x - v.x)),
    rotated: (rt, v, a) => {
      const t = num(a[0]),
        c = Math.cos(t),
        s = Math.sin(t);
      return new V2(v.x * c - v.y * s, v.x * s + v.y * c);
    },
    lerp: (rt, v, a) => {
      const t = num(a[1]);
      return new V2(v.x + (a[0].x - v.x) * t, v.y + (a[0].y - v.y) * t);
    },
    move_toward: (rt, v, a) => {
      const d = num(a[1]),
        dx = a[0].x - v.x,
        dy = a[0].y - v.y,
        l = Math.hypot(dx, dy);
      return l <= d || l === 0 ? new V2(a[0].x, a[0].y) : new V2(v.x + (dx / l) * d, v.y + (dy / l) * d);
    },
    limit_length: (rt, v, a) => {
      const m = a.length ? num(a[0]) : 1,
        l = Math.hypot(v.x, v.y);
      return l > m && l > 0 ? new V2((v.x / l) * m, (v.y / l) * m) : new V2(v.x, v.y);
    },
    abs: (rt, v) => new V2(Math.abs(v.x), Math.abs(v.y), v.i),
    sign: (rt, v) => new V2(Math.sign(v.x), Math.sign(v.y), v.i),
    floor: (rt, v) => new V2(Math.floor(v.x), Math.floor(v.y), v.i),
    ceil: (rt, v) => new V2(Math.ceil(v.x), Math.ceil(v.y), v.i),
    round: (rt, v) => new V2(Math.round(v.x), Math.round(v.y), v.i),
    is_zero_approx: (rt, v) => Math.abs(v.x) < 1e-5 && Math.abs(v.y) < 1e-5,
    is_equal_approx: (rt, v, a) => Math.abs(v.x - a[0].x) < 1e-5 && Math.abs(v.y - a[0].y) < 1e-5,
    orthogonal: (rt, v) => new V2(v.y, -v.x, v.i),
    clamp: (rt, v, a) => new V2(Math.min(Math.max(v.x, a[0].x), a[1].x), Math.min(Math.max(v.y, a[0].y), a[1].y), v.i),
    snapped: (rt, v, a) => new V2(Math.round(v.x / a[0].x) * a[0].x, Math.round(v.y / a[0].y) * a[0].y, v.i),
    aspect: (rt, v) => fl(v.x / v.y),
    bounce: (rt, v, a) => {
      const d = 2 * (v.x * a[0].x + v.y * a[0].y);
      return new V2(v.x - d * a[0].x, v.y - d * a[0].y);
    },
    reflect: (rt, v, a) => {
      const d = 2 * (v.x * a[0].x + v.y * a[0].y);
      return new V2(d * a[0].x - v.x, d * a[0].y - v.y);
    },
    slide: (rt, v, a) => {
      const d = v.x * a[0].x + v.y * a[0].y;
      return new V2(v.x - d * a[0].x, v.y - d * a[0].y);
    },
    project: (rt, v, a) => {
      const b = a[0],
        k = (v.x * b.x + v.y * b.y) / (b.x * b.x + b.y * b.y);
      return new V2(b.x * k, b.y * k);
    },
    angle_to: (rt, v, a) => fl(Math.atan2(v.x * a[0].y - v.y * a[0].x, v.x * a[0].x + v.y * a[0].y)),
    min: (rt, v, a) => new V2(Math.min(v.x, a[0].x), Math.min(v.y, a[0].y), v.i),
    max: (rt, v, a) => new V2(Math.max(v.x, a[0].x), Math.max(v.y, a[0].y), v.i),
    is_normalized: (rt, v) => Math.abs(v.x * v.x + v.y * v.y - 1) < 1e-3,
  };
  const RECT_M = {
    has_point: (rt, r, a) => a[0].x >= r.p.x && a[0].y >= r.p.y && a[0].x < r.p.x + r.s.x && a[0].y < r.p.y + r.s.y,
    intersects: (rt, r, a) =>
      r.p.x < a[0].p.x + a[0].s.x &&
      r.p.x + r.s.x > a[0].p.x &&
      r.p.y < a[0].p.y + a[0].s.y &&
      r.p.y + r.s.y > a[0].p.y,
    get_center: (rt, r) => new V2(r.p.x + r.s.x / 2, r.p.y + r.s.y / 2),
    get_area: (rt, r) => fl(r.s.x * r.s.y),
    has_area: (rt, r) => r.s.x > 0 && r.s.y > 0,
    grow: (rt, r, a) => {
      const k = num(a[0]);
      return new R2(new V2(r.p.x - k, r.p.y - k), new V2(r.s.x + 2 * k, r.s.y + 2 * k));
    },
    encloses: (rt, r, a) =>
      a[0].p.x >= r.p.x &&
      a[0].p.y >= r.p.y &&
      a[0].p.x + a[0].s.x <= r.p.x + r.s.x &&
      a[0].p.y + a[0].s.y <= r.p.y + r.s.y,
    intersection: (rt, r, a) => {
      const b = a[0],
        x = Math.max(r.p.x, b.p.x),
        y = Math.max(r.p.y, b.p.y),
        w = Math.min(r.p.x + r.s.x, b.p.x + b.s.x) - x,
        h = Math.min(r.p.y + r.s.y, b.p.y + b.s.y) - y;
      return w > 0 && h > 0 ? new R2(new V2(x, y), new V2(w, h)) : new R2(new V2(0, 0), new V2(0, 0));
    },
  };
  const COL_M = {
    lerp: (rt, c, a) => new Col(...c.c.map((x, i) => x + (a[0].c[i] - x) * num(a[1]))),
    lightened: (rt, c, a) => new Col(...c.c.map((x, i) => (i < 3 ? x + (1 - x) * num(a[0]) : x))),
    darkened: (rt, c, a) => new Col(...c.c.map((x, i) => (i < 3 ? x * (1 - num(a[0])) : x))),
  };
  /* tree.js'nin ve testlerin eklediği fonksiyonlar */
  const BUILTINS_X = {};
  const DICT_M = {
    has: (rt, d, a) => d.has(a[0]),
    has_all: (rt, d, a) => a[0].every(k => d.has(k)),
    get: (rt, d, a) => {
      const v = d.get(a[0]);
      return v === undefined ? (a.length > 1 ? a[1] : null) : v;
    },
    get_or_add: (rt, d, a) => {
      if (!d.has(a[0])) d.set(a[0], a.length > 1 ? a[1] : null);
      return d.get(a[0]);
    },
    keys: (rt, d) => d.keys(),
    values: (rt, d) => d.values(),
    size: (rt, d) => d.size,
    is_empty: (rt, d) => d.size === 0,
    erase: (rt, d, a) => d.del(a[0]),
    clear: (rt, d) => {
      d.m.clear();
    },
    merge: (rt, d, a) => {
      for (const [k, v] of a[0].m.values()) if (truthy(a[1]) || !d.has(k)) d.set(k, v);
    },
    duplicate: (rt, d, a) => {
      if (a[0]) return deepCopy(d);
      const n = new GDict();
      for (const [k, v] of d.m.values()) n.set(k, v);
      return n;
    },
    find_key: (rt, d, a) => {
      for (const [k, v] of d.m.values()) if (ayni(v, a[0])) return k;
      return null;
    },
  };

  /* ---------------- basit 2D fizik ---------------- */
  class World {
    constructor(o) {
      o = o || {};
      this.W = o.W || 640;
      this.H = o.H || 360;
      this.dt = 1 / 60;
      this.solids = (o.solids || []).slice();
      if (o.walls !== false)
        this.solids.push(
          { x: -40, y: -4000, w: 40, h: 8000, wall: 1 },
          { x: this.W, y: -4000, w: 40, h: 8000, wall: 1 },
        );
    }
  }
  /* Metin seviye: '#' blok, '=' tek yönlü platform, 'C' para, '^' diken, 'E' düşman, 'T' hedef, 'P' başlangıç, 'X' çıkış, '.' ya da boşluk: boş */
  function level(rows, T) {
    T = T || 32;
    if (!Array.isArray(rows) || !rows.length || rows.some(r => typeof r !== 'string'))
      err('Seviye bir String dizisi olmalı');
    const H = rows.length * T,
      W = Math.max(...rows.map(r => r.length)) * T;
    const L = {
      T,
      W,
      H,
      rows,
      solids: [],
      coins: [],
      spikes: [],
      enemies: [],
      targets: [],
      start: { x: T * 1.5, y: H - T * 1.5 },
      exit: null,
    };
    rows.forEach((r, j) => {
      let run = -1;
      for (let i = 0; i <= r.length; i++) {
        const c = r[i];
        if (c === '#') {
          if (run < 0) run = i;
          continue;
        }
        if (run >= 0) {
          L.solids.push({ x: run * T, y: j * T, w: (i - run) * T, h: T });
          run = -1;
        }
        const cx = i * T + T / 2,
          by = (j + 1) * T;
        switch (c) {
          case '=':
            L.solids.push({ x: i * T, y: j * T, w: T, h: 10, oneway: 1 });
            break;
          case 'C':
            L.coins.push({ x: cx, y: j * T + T / 2 });
            break;
          case '^':
            L.spikes.push({ x: i * T + 4, y: by - 14, w: T - 8, h: 14 });
            break;
          case 'E':
            L.enemies.push({ x: cx, y: by - 14 });
            break;
          case 'T':
            L.targets.push({ x: cx, y: j * T + T / 2 });
            break;
          case 'P':
            L.start = { x: cx, y: by - 16 };
            break;
          case 'X':
            L.exit = { x: i * T + 4, y: by - 2 * T, w: T - 8, h: 2 * T };
            break;
        }
      }
    });
    return L;
  }
  class Body {
    constructor(world, x, y, w, h) {
      this.world = world;
      this.pos = new V2(x, y);
      this.vel = new V2(0, 0);
      this.w = w || 24;
      this.h = h || 32;
      this.floor = false;
      this.wall = false;
      this.ceil = false;
      this.wallN = 0;
      this.extra = new Map([['rotation', fl(0)]]);
    }
    over(x, y, s) {
      const hw = this.w / 2,
        hh = this.h / 2;
      return x - hw < s.x + s.w - 1e-6 && x + hw > s.x + 1e-6 && y - hh < s.y + s.h - 1e-6 && y + hh > s.y + 1e-6;
    }
    has(n) {
      return n === 'position' || n === 'velocity' || n === 'global_position' || this.extra.has(n);
    }
    get(n) {
      if (n === 'position' || n === 'global_position') return this.pos;
      if (n === 'velocity') return this.vel;
      return this.extra.get(n);
    }
    set(n, v) {
      if (n === 'position' || n === 'global_position' || n === 'velocity') {
        if (!(v instanceof V2)) err(n + ' bir Vector2 olmalı, ' + typeName(v) + ' verildi');
        const c = new V2(v.x, v.y);
        if (n === 'velocity') this.vel = c;
        else this.pos = c;
        return;
      }
      this.extra.set(n, v);
    }
    hasMethod(n) {
      return [
        'move_and_slide',
        'is_on_floor',
        'is_on_wall',
        'is_on_ceiling',
        'is_on_wall_only',
        'is_on_floor_only',
        'get_wall_normal',
        'get_floor_normal',
        'get_gravity',
      ].includes(n);
    }
    call(n) {
      switch (n) {
        case 'move_and_slide':
          this.slide();
          return this.floor || this.wall || this.ceil;
        case 'is_on_floor':
          return this.floor;
        case 'is_on_wall':
          return this.wall;
        case 'is_on_ceiling':
          return this.ceil;
        case 'is_on_wall_only':
          return this.wall && !this.floor && !this.ceil;
        case 'is_on_floor_only':
          return this.floor && !this.wall && !this.ceil;
        case 'get_wall_normal':
          return new V2(this.wall ? this.wallN : 0, 0);
        case 'get_floor_normal':
          return new V2(0, this.floor ? -1 : 0);
        case 'get_gravity':
          return new V2(0, 980);
      }
    }
    slide() {
      const dt = this.world.dt,
        S = this.world.solids;
      let x = this.pos.x,
        y = this.pos.y,
        vx = this.vel.x,
        vy = this.vel.y;
      if (!Number.isFinite(vx) || !Number.isFinite(vy)) err('velocity sonsuz ya da NaN oldu (sıfıra bölme olabilir)');
      const hw = this.w / 2,
        hh = this.h / 2,
        sx = Math.sign(vx),
        sy = Math.sign(vy),
        py = y;
      this.floor = this.wall = this.ceil = false;
      x += vx * dt;
      for (const s of S)
        if (!s.oneway && this.over(x, y, s)) {
          if (sx > 0) {
            x = s.x - hw;
            this.wallN = -1;
          } else {
            x = s.x + s.w + hw;
            this.wallN = 1;
          }
          vx = 0;
          this.wall = true;
        }
      y += vy * dt;
      for (const s of S) {
        if (!this.over(x, y, s)) continue;
        if (s.oneway) {
          if (sy > 0 && py + hh <= s.y + 0.5) {
            y = s.y - hh;
            this.floor = true;
            vy = 0;
          }
          continue;
        }
        if (sy > 0) {
          y = s.y - hh;
          this.floor = true;
        } else {
          y = s.y + s.h + hh;
          this.ceil = true;
        }
        vy = 0;
      }
      if (!this.floor && vy >= 0)
        for (const s of S)
          if (!s.wall && (!s.oneway || Math.abs(y + hh - s.y) < 0.6) && this.over(x, y + 1, s)) {
            this.floor = true;
            break;
          }
      this.pos = new V2(x, y);
      this.vel = new V2(vx, vy);
    }
  }

  /* Sim: bir betiği her karede çalıştırır (input + _physics_process / _process).
   o.level: metin seviye (String dizisi) ya da 'script' (betikteki const SEVIYE, yoksa o.fallback) */
  class Sim {
    constructor(src, o) {
      o = o || {};
      this.lines = [];
      this.rt = new Runtime({
        out: l => {
          this.lines.push(l);
          if (this.lines.length > 200) this.lines.shift();
        },
        stepLimit: 400000,
        seed: o.seed,
      });
      this.prog = typeof src === 'string' ? parse(src) : src;
      /* Öğrencinin kodu buraya testlerden önce de gelebilir. "Kendi oyunun" (seviye var, fallback yok) zaten geçmiş kodları yükler; onlar denetlenmez. */
      if (typeof src === 'string' && root.GDDenetle && !(Array.isArray(o.level) && !('fallback' in o))) {
        const h = root.GDDenetle.denetle(this.prog);
        if (h) throw h;
      }
      this.cls = this.rt.load(this.prog);
      let rows = o.level;
      if (rows === 'script') {
        const sv = this.cls.consts.get('LEVEL');
        rows = Array.isArray(sv) && sv.length ? sv : o.fallback;
      }
      this.level = rows ? level(rows, o.tile) : null;
      const world = this.level ? { W: this.level.W, H: this.level.H, solids: this.level.solids } : o.world;
      this.world = new World(world);
      const st = this.level ? this.level.start : { x: 100, y: 100 };
      this.body =
        o.body === false ? null : new Body(this.world, o.x == null ? st.x : o.x, o.y == null ? st.y : o.y, o.w, o.h);
      this.inst = this.rt.instantiate(this.cls, this.body);
      this.hasPhys = this.rt.hasMethod(this.inst, '_physics_process');
      this.hasProc = this.rt.hasMethod(this.inst, '_process');
      this.frames = 0;
      if (this.rt.hasMethod(this.inst, '_ready')) this.rt.call(this.inst, '_ready', []);
    }
    step(held) {
      this.rt.input.frame(held instanceof Set ? held : new Set(held || []));
      this.rt.steps = 0;
      this.rt.time += this.world.dt;
      this.frames++;
      if (this.hasPhys) this.rt.call(this.inst, '_physics_process', [fl(this.world.dt)]);
      if (this.hasProc) this.rt.call(this.inst, '_process', [fl(this.world.dt)]);
    }
    run(sec, held, each) {
      const n = Math.round(sec * 60);
      for (let i = 0; i < n; i++) {
        this.step(held);
        if (each && each(this, i) === false) break;
      }
    }
    get(n) {
      return this.rt.getAttr(this.inst, n);
    }
    has(n) {
      return this.inst.f.has(n) || (this.body && this.body.has(n)) || this.inst.cls.consts.has(n);
    }
    hasFn(n) {
      return this.rt.hasMethod(this.inst, n);
    }
    call(n, args) {
      this.rt.steps = 0;
      return this.rt.callMethod(this.inst, n, args || [], 0);
    }
    set(n, v) {
      if (this.inst.f.has(n)) this.inst.f.set(n, v);
      else if (this.body) this.body.set(n, v);
    }
  }

  /* Testler için: betik bağlamında GDScript ifadesi/gövdesi çalıştır */
  function snippet(code) {
    const lines = code.split('\n');
    const last = lines.length - 1;
    if (lines.length === 1 && !/^\s*(return|var|for|if|while|pass)\b/.test(lines[0])) lines[0] = 'return ' + lines[0];
    void last;
    const node = parse('func __t():\n' + lines.map(l => '\t' + l).join('\n'), -100000);
    return node.funcs.get('__t');
  }
  const evalIn = (rt, e, inst, cls) => rt.eval(e, new Scope(null, inst, cls));
  function runIn(rt, inst, code) {
    const fn = snippet(code);
    return rt.callFunc(fn, inst, inst.cls, [], 0);
  }

  for (const t of [ARRAY_M, STR_M, VEC_M, RECT_M, COL_M, DICT_M, BUILTINS, BUILTINS_X, OBJ_METHODS])
    Object.setPrototypeOf(t, null); /* öğrenci kodu 'constructor' gibi JS adlarına ulaşmasın */
  root.GD = {
    SURE,
    sureKoy,
    yuk,
    duzelt,
    KW,
    evalIn,
    NATIVE,
    BUILTINS_X,
    OBJ_METHODS,
    Co,
    R2,
    Col,
    classNode,
    level,
    GDError,
    F,
    V2,
    GDict,
    GObj,
    GClass,
    GCallable,
    GSignal,
    Runtime,
    World,
    Body,
    Sim,
    lex,
    parse,
    gstr,
    eq,
    truthy,
    typeName,
    num,
    isF,
    fl,
    runIn,
    snippet,
    BUILTINS,
    ARRAY_M,
    STR_M,
    DICT_M,
    VEC_M,
  };
})(typeof window !== 'undefined' ? window : globalThis);
