/* robot.js — robot odaları: kapısı kodla açılan bulmacalar.
   Robotun komutları GDScript ile yazılı (EK). Öğrencinin kodunun ALTINA eklenir; böylece satır numaraları bozulmaz
   ve aynı oda gerçek Godot'da da çalışır (test_rooms.js).
   Harita: # duvar, . boş, > v < ^ robot (baktığı yön), K kapı, o vida, D kilitli kapı, a-z üstünde değer yazan kare. */
(function (root) {
  'use strict';
  const EK = `# --- robotun kendi kodu, dokunma ---
const _R_YON = [Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0), Vector2i(0, -1)]
var _r_h: Array = []
var _r_v: Dictionary = {}
var _r_k = null
var _r_n: Array = []
var _r_p := Vector2i(0, 0)
var _r_d := 0
var _r_iz: Array = []
var _r_son := ""
var _r_soz: Array = []
var _r_vida := 0

func _r_kur(rows: Array, values: Dictionary, password, guards: Array) -> void:
	_r_k = password
	for n in guards:
		_r_n.append([Vector2i(n[0], n[1]), Vector2i(n[2], n[3])])
	for y in rows.size():
		var s := []
		for x in rows[y].length():
			var c = rows[y][x]
			if c == ">" or c == "v" or c == "<" or c == "^":
				_r_p = Vector2i(x, y)
				_r_d = [">", "v", "<", "^"].find(c)
				c = "."
			elif c == "o":
				_r_vida += 1
			elif values.has(c):
				_r_v[Vector2i(x, y)] = values[c]
				c = "."
			s.append(c)
		_r_h.append(s)

func _r_yaz(event: String, x = null) -> void:
	var nn := []
	for n in _r_n:
		nn.append(n[0])
	_r_iz.append([_r_p, _r_d, event, x, nn])
	if _r_iz.size() > 1500 and _r_son == "":
		_r_son = "uzun"

func _r_kapali(p: Vector2i) -> bool:
	if p.y < 0 or p.y >= _r_h.size() or p.x < 0 or p.x >= _r_h[p.y].size():
		return true
	return _r_h[p.y][p.x] == "#" or _r_h[p.y][p.x] == "D"

func _r_zaman(old: Vector2i) -> void:
	for n in _r_n:
		var before = n[0]
		if _r_kapali(n[0] + n[1]):
			n[1] = -n[1]
		if not _r_kapali(n[0] + n[1]):
			n[0] += n[1]
		if n[0] == _r_p or (before == _r_p and n[0] == old):
			_r_son = "yakalandi"

func move_forward() -> void:
	if _r_son != "":
		return
	var old := _r_p
	var new_item: Vector2i = _r_p + _R_YON[_r_d]
	if _r_kapali(new_item):
		_r_son = "wall"
		_r_yaz("wall")
		return
	_r_p = new_item
	_r_zaman(old)
	_r_yaz("yakalandi" if _r_son == "yakalandi" else "walk")

func turn_left() -> void:
	if _r_son == "":
		_r_d = (_r_d + 3) % 4
		_r_zaman(_r_p)
		_r_yaz("turn")

func turn_right() -> void:
	if _r_son == "":
		_r_d = (_r_d + 1) % 4
		_r_zaman(_r_p)
		_r_yaz("turn")

func wait() -> void:
	if _r_son == "":
		_r_zaman(_r_p)
		_r_yaz("wait")

func go(direction: Vector2i) -> void:
	if _r_son == "" and _R_YON.has(direction):
		_r_d = _R_YON.find(direction)
		move_forward()

func front_clear() -> bool:
	return not _r_kapali(_r_p + _R_YON[_r_d])

func left_clear() -> bool:
	return not _r_kapali(_r_p + _R_YON[(_r_d + 3) % 4])

func right_clear() -> bool:
	return not _r_kapali(_r_p + _R_YON[(_r_d + 1) % 4])

func front_safe() -> bool:
	var p: Vector2i = _r_p + _R_YON[_r_d]
	for n in _r_n:
		var y: Vector2i = n[1]
		if _r_kapali(n[0] + y):
			y = -y
		if n[0] == p or n[0] + y == p:
			return false
	return not _r_kapali(p)

func at_door() -> bool:
	return _r_h[_r_p.y][_r_p.x] == "K"

func has_screw() -> bool:
	return _r_h[_r_p.y][_r_p.x] == "o"

func pick_up() -> void:
	if _r_son != "":
		return
	if has_screw():
		_r_h[_r_p.y][_r_p.x] = "."
		_r_vida -= 1
		_r_yaz("vida")
	else:
		_r_yaz("bosal")

func read():
	return _r_v.get(_r_p)

func write(value) -> void:
	if _r_son == "":
		if value == null:
			_r_v.erase(_r_p)
		else:
			_r_v[_r_p] = value
		_r_yaz("write", value)

func say(answer) -> void:
	if _r_son == "":
		_r_soz.append(answer)
		_r_yaz("say", answer)

func open_door(password) -> void:
	if _r_son != "":
		return
	var p: Vector2i = _r_p + _R_YON[_r_d]
	if p.y >= 0 and p.y < _r_h.size() and p.x >= 0 and p.x < _r_h[p.y].size() and _r_h[p.y][p.x] == "D":
		if typeof(password) == typeof(_r_k) and password == _r_k:
			_r_h[p.y][p.x] = "."
			_r_yaz("open", p)
		else:
			_r_son = "password"
			_r_yaz("password", password)
	else:
		_r_yaz("bosal")

func position() -> Vector2i:
	return _r_p

func map() -> Array:
	var c := []
	for s in _r_h:
		c.append(s.duplicate())
	return c
`;
  /* Editörün üstündeki komut düğmeleri ve defterdeki açıklamaları */
  const KOMUT = {
    'move_forward()': 'baktığı yöne bir kare yürür',
    'turn_left()': 'olduğu yerde sola döner',
    'turn_right()': 'olduğu yerde sağa döner',
    'wait()': 'bir hamle bekler',
    'go(direction)': 'verdiğin Vector2i yönünde bir kare gider, örneğin go(Vector2i.UP)',
    'front_clear()': 'önünde duvar yoksa true',
    'left_clear()': 'solu boşsa true',
    'right_clear()': 'sağı boşsa true',
    'front_safe()': 'önü boşsa ve nöbetçi oraya gelmiyorsa true',
    'at_door()': 'kapının üstündeyse true',
    'has_screw()': 'bastığı karede vida varsa true',
    'pick_up()': 'bastığı karedeki vidayı alır',
    'read()': 'bastığı karede yazan değer, yazı yoksa null',
    'write(x)': 'bastığı kareye x yazar',
    'say(x)': 'cevabı söyler',
    'open_door(x)': 'önündeki kilitli kapıyı x şifresiyle açar',
    'position()': 'bulunduğu kare, Vector2i',
    'map()': 'bütün kareler: map()[y][x], "#" duvar, "K" kapı, "o" vida',
  };
  const SEBEP = {
    wall: 'Robot duvara çarptı.',
    yakalandi: 'Nöbetçi robotu yakaladı.',
    password: 'Şifre yanlış, alarm çaldı.',
    uzun: 'Robot 1500 hamle yaptı ve hâlâ bitiremedi. Aynı yerde dönüp duruyor olabilir.',
  };
  const jsDeger = v =>
    v === null || v === undefined
      ? 'null'
      : typeof v === 'string'
        ? JSON.stringify(v)
        : Array.isArray(v)
          ? '[' + v.map(jsDeger).join(', ') + ']'
          : typeof v === 'object'
            ? '{' +
              Object.keys(v)
                .map(k => JSON.stringify(k) + ': ' + jsDeger(v[k]))
                .join(', ') +
              '}'
            : String(v);
  const kurKodu = m => `_r_kur(${jsDeger(m.r)}, ${jsDeger(m.v || {})}, ${jsDeger(m.k)}, ${jsDeger(m.n || [])})`;
  const tam = src => root.GDEngine.ekle(src, EK);

  /* Kodu bir haritada çalıştırır: { ok, msg, line, iz: [{x, y, d, olay, deger, n, line}], out } */
  function kos(src, m) {
    const GD = root.GD,
      n = src.replace(/\s+$/, '').split('\n').length,
      out = [],
      iz = [];
    let rt,
      inst,
      ham = [],
      son = 0;
    const topla = () => {
      while (iz.length < ham.length) {
        const a = ham[iz.length];
        iz.push({
          x: a[0].x,
          y: a[0].y,
          d: a[1],
          olay: a[2],
          deger: a[3] === null ? null : a[3],
          n: a[4].map(p => [p.x, p.y]),
          line: son,
          out: out.length,
        });
      }
    };
    const bitir = (ok, msg, line) => {
      topla();
      return { ok, msg, line: line > 0 && line <= n ? line : 0, iz, out };
    };
    try {
      const prog = GD.parse(tam(src));
      rt = new GD.Runtime({
        out: l => {
          out.push(l);
          if (out.length > 300) throw new GD.GDError('Çok fazla print var (300 satır), durdurdum.', 0);
        },
        stepLimit: 300000,
      });
      inst = rt.instantiate(rt.load(prog), null);
      GD.runIn(rt, inst, kurKodu(m));
      ham = GD.runIn(rt, inst, '_r_iz');
      const eski = rt.tick.bind(rt);
      rt.tick = l => {
        if (l > 0 && l <= n) {
          topla();
          son = l;
        }
        eski(l);
      };
      if (!rt.hasMethod(inst, '_ready')) return bitir(false, 'Kodun _ready() içinde başlamalı.', 0);
      rt.steps = 0;
      rt.call(inst, '_ready', []);
    } catch (e) {
      if (!(e instanceof GD.GDError)) throw e;
      if (inst && /^Çok fazla adım/.test(e.message)) {
        const s = GD.runIn(((rt.steps = 0), rt), inst, '_r_son');
        topla();
        return bitir(
          false,
          (SEBEP[s] || 'Döngü hiç bitmiyor ya da çok uzun sürüyor, durdurdum.') +
            (s && s !== 'uzun' ? '' : ' Döngünün şartı ne zaman false olacak?'),
          s && iz.length ? iz[iz.length - 1].line : son,
        );
      }
      return bitir(false, e.message, e.line);
    }
    rt.steps = 0;
    const al = a => GD.runIn(rt, inst, a),
      s = al('_r_son');
    topla();
    if (s) return bitir(false, SEBEP[s], iz.length ? iz[iz.length - 1].line : 0);
    const kapi = m.r.some(r => r.includes('K')),
      vida = al('_r_vida'),
      soz = al('_r_soz');
    if (m.s !== undefined) {
      if (!soz.length) return bitir(false, 'Robot cevabı söylemedi. say(...) ile bitir.', 0);
      if (soz.length > 1) return bitir(false, 'Robot ' + soz.length + ' ayrı cevap verdi. Sadece bir kez söylesin.', 0);
      const b = al(jsDeger(m.s));
      if (!GD.eq(soz[0], b, 1e-4)) return bitir(false, 'Robot ' + rt.str(soz[0], true) + ' dedi, cevap bu değil.', 0);
    }
    if (m.yazi)
      for (const [x, y, v] of m.yazi)
        if (!al(`_r_v.get(Vector2i(${x}, ${y})) == ${jsDeger(v)}`))
          return bitir(false, 'Karelerdeki sayılar istenen düzende değil.', 0);
    if (m.son && !al(`_r_p == Vector2i(${m.son})`)) return bitir(false, 'Robot durması gereken karede değil.', 0);
    if (vida > 0) return bitir(false, vida + ' vida geride kaldı.', 0);
    if (kapi && !al('at_door()'))
      return bitir(false, iz.length ? 'Robot kapıya varmadan durdu.' : 'Robot hiç kıpırdamadı.', 0);
    return bitir(true, '', 0);
  }
  const satirSay = src => src.split('\n').filter(l => l.trim() && !/^\s*#/.test(l) && !/^extends\b/.test(l)).length;

  /* ODA(id, bölüm, başlık, { g: hedef, b: başlangıç kodu, z: çözüm, i: 3 ipucu, m: haritalar, kom: komutlar, kisa: üçüncü yıldız için satır sınırı, ariza: 1, ne, oyun })
   harita: { r: satırlar, v: {harf: değer}, k: kapı şifresi, n: [[x, y, dx, dy]] nöbetçiler, s: söylenecek cevap, son: [x, y] durması gereken kare, yazi: [[x, y, değer]] sonunda karelerde yazması gereken } */
  function ODA(id, ch, title, o) {
    const md = root.DERSMD,
      sat = s => md(s).replace(/^<p>|<\/p>$/g, ''),
      son = s => s.replace(/^\n+|\s+$/g, '') + '\n',
      kod = s => (/^extends/.test(s.trim()) ? son(s) : 'extends Node\n\n' + son(s));
    root.LESSONS.push({
      id,
      ch,
      title,
      ust: true,
      ek: EK,
      konu: '',
      gorev: md(o.g),
      starter: kod(o.b || 'func _ready():\n\tpass'),
      cozum: kod(o.z),
      hints: o.i.map(sat),
      oda: { m: o.m, kom: o.kom, kisa: o.kisa || satirSay(kod(o.z)), ariza: !!o.ariza },
      vis: { kind: 'oda' },
      tests: o.m.map((m, i) => ({
        label: o.m.length > 1 ? 'Harita ' + (i + 1) : 'Oda',
        js: T => {
          const r = kos(T.src, m);
          return r.ok || r.msg + (r.line ? ' (satır ' + r.line + ')' : '');
        },
      })),
      ozet: { oyun: sat(o.oyun) },
    });
  }
  root.Robot = { EK, KOMUT, kos, tam, kurKodu, satirSay, jsDeger };
  root.ODA = ODA;
})(typeof window !== 'undefined' ? window : globalThis);
