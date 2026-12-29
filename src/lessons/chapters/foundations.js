/* foundations.js — GDScript Koç: bölümler, dersler, testler */
(function (root) {
  'use strict';

  /* filtre dersinin adım adım çözümü */
  const LAM = n =>
    [
      'extends Node',
      '',
      'func living_enemies(healths: Array) -> Array:',
      '\treturn healths.filter(func(c): return c > 0)',
      '',
      'func double_value(list: Array) -> Array:',
      '\treturn list.map(func(x): return x * 2)',
      '',
      'func target_order(d: Array) -> Array:',
      ...(n > 1
        ? [
            '\tvar s = d.duplicate()',
            '\ts.sort_custom(func(a, b):',
            '\t\tif a["health"] != b["health"]:',
            '\t\t\treturn a["health"] < b["health"]',
            '\t\treturn a["distance"] < b["distance"])',
            '\treturn s.map(func(e): return e["name"])',
          ]
        : ['\treturn []']),
      '',
      'func apply(value: int, effects: Array) -> int:',
      ...(n > 2 ? ['\tfor effect in effects:', '\t\tvalue = effect.call(value)'] : []),
      '\treturn value',
      '',
    ].join('\n');
  const C = s => {
    let L = s.replace(/\r/g, '').split('\n');
    while (L.length && !L[0].trim()) L.shift();
    while (L.length && !L[L.length - 1].trim()) L.pop();
    const ind = Math.min(...L.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
    return L.map(l => l.slice(ind).replace(/^((?: {4})+)/, m => '\t'.repeat(m.length / 4))).join('\n');
  };

  /* ---------- JS yardımcıları (testler için) ---------- */
  const g = grid => JSON.stringify(grid);
  const vi = (x, y) => 'Vector2i(' + x + ', ' + y + ')';
  const DIRS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  function inside(grid, x, y) {
    return y >= 0 && y < grid.length && x >= 0 && x < grid[0].length;
  }
  function reachJS(grid, bas, open) {
    open = open || (v => v === 0);
    const seen = new Set([bas[0] + ',' + bas[1]]);
    const q = [bas];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of DIRS) {
        const nx = x + dx,
          ny = y + dy,
          k = nx + ',' + ny;
        if (inside(grid, nx, ny) && open(grid[ny][nx]) && !seen.has(k)) {
          seen.add(k);
          q.push([nx, ny]);
        }
      }
    }
    return seen;
  }
  function bfsJS(grid, bas, hedef) {
    const dist = new Map([[bas + '', 0]]);
    const q = [bas];
    while (q.length) {
      const [x, y] = q.shift();
      const d = dist.get(x + ',' + y);
      if (x === hedef[0] && y === hedef[1]) return d;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx,
          ny = y + dy,
          k = nx + ',' + ny;
        if (inside(grid, nx, ny) && grid[ny][nx] === 0 && !dist.has(k)) {
          dist.set(k, d + 1);
          q.push([nx, ny]);
        }
      }
    }
    return -1;
  }
  function dijkstraJS(grid, bas, hedef) {
    const cost = new Map([[bas + '', 0]]);
    const open = [[0, bas]];
    const done = new Set();
    while (open.length) {
      open.sort((a, b) => a[0] - b[0]);
      const [c, [x, y]] = open.shift();
      const key = x + ',' + y;
      if (done.has(key)) continue;
      done.add(key);
      if (x === hedef[0] && y === hedef[1]) return c;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx,
          ny = y + dy,
          k = nx + ',' + ny;
        if (!inside(grid, nx, ny) || grid[ny][nx] === 0) continue;
        const nc = c + grid[ny][nx];
        if (!cost.has(k) || nc < cost.get(k)) {
          cost.set(k, nc);
          open.push([nc, [nx, ny]]);
        }
      }
    }
    return -1;
  }
  /* yol geçerli mi? path: [{x,y}] */
  function pathOK(path, grid, bas, hedef, open) {
    open = open || (v => v === 0);
    if (!Array.isArray(path)) return 'Fonksiyon bir Array döndürmeli';
    if (!path.length) return 'Boş dizi döndü ama hedefe bir yol var';
    const p0 = path[0],
      pn = path[path.length - 1];
    if (!p0 || p0.x !== bas[0] || p0.y !== bas[1]) return 'Yol başlangıç hücresiyle (' + bas + ') başlamalı';
    if (pn.x !== hedef[0] || pn.y !== hedef[1]) return 'Yol hedef hücresiyle (' + hedef + ') bitmeli';
    for (let i = 0; i < path.length; i++) {
      const c = path[i];
      if (!inside(grid, c.x, c.y)) return 'Yolda haritanın dışında bir hücre var: (' + c.x + ', ' + c.y + ')';
      if (!open(grid[c.y][c.x])) return 'Yol bir duvarın içinden geçiyor: (' + c.x + ', ' + c.y + ')';
      if (i && Math.abs(c.x - path[i - 1].x) + Math.abs(c.y - path[i - 1].y) !== 1)
        return (
          'Yolda ardışık iki hücre komşu değil: (' +
          path[i - 1].x +
          ', ' +
          path[i - 1].y +
          ') → (' +
          c.x +
          ', ' +
          c.y +
          ')'
        );
    }
    return true;
  }
  function pathCost(path, grid) {
    let s = 0;
    for (let i = 1; i < path.length; i++) s += grid[path[i].y][path[i].x];
    return s;
  }

  /* ---------- ortak haritalar ---------- */
  const G_KOMSU = [
    [0, 0, 1, 0],
    [1, 0, 1, 0],
    [0, 0, 0, 0],
  ];
  const G_FLOOD = [
    [0, 0, 1, 0, 0, 0],
    [0, 1, 1, 0, 1, 0],
    [0, 0, 1, 0, 1, 0],
    [1, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0],
  ];
  const G_BFS = [
    [0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 1, 0],
    [1, 1, 1, 1, 0, 1, 0],
    [0, 0, 0, 0, 0, 0, 0],
  ];
  const G_KAPALI = [
    [0, 1, 0],
    [0, 1, 0],
    [0, 1, 0],
  ];
  const G_COST1 = [
    [1, 1, 1, 1, 1],
    [1, 5, 5, 5, 1],
    [1, 5, 0, 5, 1],
    [1, 5, 5, 5, 1],
    [1, 1, 1, 1, 1],
  ];
  const G_COST2 = [
    [1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 5, 1, 1, 1, 5, 1],
    [1, 0, 0, 5, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1],
  ];
  const G_COST3 = [
    [1, 9, 1, 1],
    [1, 9, 0, 1],
    [1, 1, 1, 1],
  ];
  const VG = [
    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
    [0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    [1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
    [0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0],
  ];
  const VCOST = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 5, 5, 5, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 5, 5, 5, 1, 1, 1, 1, 0, 1],
    [1, 5, 1, 0, 1, 5, 5, 5, 5, 5, 5, 1, 0, 1],
    [1, 5, 1, 1, 1, 1, 1, 0, 0, 0, 5, 1, 1, 1],
    [1, 5, 5, 5, 5, 5, 1, 1, 1, 0, 5, 5, 5, 1],
    [1, 0, 0, 0, 0, 5, 0, 0, 1, 0, 0, 0, 5, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1],
    [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1],
  ];

  const W_HAREKET = { world: { solids: [{ x: 0, y: 300, w: 640, h: 60 }] }, x: 320, y: 284 };
  const W_ZIPLA = {
    world: {
      solids: [
        { x: 0, y: 320, w: 640, h: 40 },
        { x: 0, y: 240, w: 200, h: 20 },
      ],
    },
  };

  /* ---------- bölümler ---------- */
  root.CHAPTERS = [
    {
      id: 't',
      title: 'Temeller',
      desc: "Değişken, tip, şart, döngü ve match. Bundan sonra yazacağın her script'te bunlar var.",
    },
    {
      id: 'k',
      title: 'Koleksiyonlar',
      desc: 'Envanteri, düşman listesini, konumları nerede tutacaksın? Array, Dictionary, Vector2 ve kendi sınıfların.',
    },
    { id: 'a', title: 'Algoritmalar', desc: "Sıralama, binary search, recursion ve pathfinding (BFS'ten A*'a)." },
    {
      id: 'm',
      title: 'Oyun mekanikleri',
      desc: "Hareket, zıplama, bekleme süreleri, state machine, enemy AI, procedural harita ve signal'ler.",
    },
  ];

  /* ---------- dersler ---------- */
  root.LESSONS = [
    /* ================= TEMELLER ================= */
    {
      id: 'merhaba',
      ch: 't',
      title: 'İlk script: print ve _ready',
      konu: `<p><b>Script</b>, bir node'a ne yapacağını söyleyen dosyadır. <b>Node</b> da oyunun bir parçasıdır: karakter, düşman, ses, düğme.</p>
<p>Oyun açılınca bir kez yapılacak işler vardır. Mesela oyuncunun canını doldurmak. Bunları <code>_ready()</code> içine yazarsın:</p>
<pre>extends Node

func _ready():
    print("Selam!")
    print(7 * 2)   # 14 yazar</pre>
<p>Satır satır bakalım:</p>
<ul><li><code>extends Node</code> script'in hangi tür node'a bağlandığını söyler.</li>
<li><code>func _ready():</code> node sahneye girince bir kez çalışır. Satır <code>:</code> ile biter.</li>
<li><code>print()</code> çıktı paneline yazar.</li></ul>
<p>İçerideki satırlar <b>bir tab içeriden</b> başlar. <code>#</code> işaretinden sonrası nottur, Godot orayı çalıştırmaz.</p>`,
      gorev: `<p><code>_ready()</code> içinde sırasıyla iki satır yazdır: <code>Merhaba, Godot!</code> ve <code>Oyun başlıyor</code>.</p>`,
      starter: C(`
    extends Node

    func _ready():
        pass  # bu satırı sil, yerine print(...) yaz
  `),
      cozum: C(`
    extends Node

    func _ready():
        print("Merhaba, Godot!")
        print("Oyun başlıyor")
  `),
      hints: [
        'print("metin") yazarken metni çift tırnak içine al ve parantezleri kapat.',
        'İki print satırı da func _ready(): satırından bir tab içeride olmalı. pass satırını silebilirsin.',
        'İlk satır print("Merhaba, Godot!"), alt satırda aynı girintiyle ikinci print.',
      ],
      tests: [
        { out: ['Merhaba, Godot!', 'Oyun başlıyor'], label: 'Çıktı iki satır: "Merhaba, Godot!" ve "Oyun başlıyor"' },
      ],
      ozet: {
        oyun: 'Oyuncunun canını doldurmak ve müziği başlatmak _ready içine yazılır. Bir şey ters giderse de ilk iş print ile değerlere bakarsın.',
      },
    },
    {
      id: 'degisken',
      ch: 't',
      title: 'Fonksiyonlar: parametre ve return',
      konu: `<p><b>Parametre</b>, fonksiyona dışarıdan verdiğin değerdir. Adını parantezin içine yazarsın. Fonksiyon sonucu <code>return</code> ile geri verir.</p>
<p>Mesela iksir içince can artsın ama 100'ü geçmesin. Fonksiyona iki şey lazım: şimdiki can ve iksirin gücü.</p>
<pre>func heal(health: int, amount: int) -> int:
    var new_value = health + amount
    return min(new_value, 100)</pre>
<p>Bu fonksiyon iki adımda çalışır:</p>
<ul><li>Önce ikisini toplar.</li>
<li>Sonra <code>min</code> ile 100'ü karşılaştırır, küçük olanı verir.</li></ul>
<p><code>heal(60, 20)</code> yazdığın yere 80 gelir. <code>heal(90, 20)</code> ise 110 değil 100 verir. <code>max</code> da bunun tersidir, büyük olanı verir.</p>
<p><code>health: int</code> "can bir tam sayı" demek. <code>-> int</code> de fonksiyonun tam sayı vereceğini söyler. Bunları yazmak zorunda değilsin ama yazarsan Godot yanlış değeri sana gösterir.</p>`,
      gorev: `<p><code>take_damage(health: int, damage: int) -> int</code> kalan canı döndürsün. Ama can <b>0'ın altına düşmesin</b>, sonuç negatifse 0 döndür.</p>`,
      starter: C(`
    extends Node

    func take_damage(health: int, damage: int) -> int:
        var remaining = health
        # remaining'den hasarı çıkar; sonuç 0'ın altına düşmesin
        return remaining
  `),
      cozum: C(`
    extends Node

    func take_damage(health: int, damage: int) -> int:
        var remaining = health - damage
        return max(remaining, 0)
  `),
      hints: [
        'Önce kalan canı hesapla: health - damage.',
        'Negatif olmaması için iki sayıdan büyüğünü veren max(a, b) fonksiyonunu kullanabilirsin.',
        'kalan = can - hasar yaz, sonra return max(remaining, 0).',
      ],
      tests: [
        { ex: 'take_damage(100, 30)', eq: '70' },
        { ex: 'take_damage(20, 50)', eq: '0', label: 'take_damage(20, 50) → 0 (negatif olmamalı)' },
        { ex: 'take_damage(5, 5)', eq: '0' },
        { ex: 'take_damage(100, 0)', eq: '100' },
      ],
      ozet: {
        oyun: 'Aynı satırı mana, mermi ve para için de yazarsın. Önce yeni değeri hesapla, sonra sınırı aşıyor mu bak.',
      },
    },
    {
      id: 'intfloat',
      ch: 't',
      title: 'int ve float: bölmenin tuzağı',
      konu: `<p>GDScript'te iki tür sayı var. <code>int</code> tam sayıdır: 5, -2. <code>float</code> ondalıklı sayıdır: 5.0, 0.25.</p><p><b>İki int'i bölersen sonuç da int olur</b>, virgülden sonrası atılır. Can çubuğu hesaplarken bu yüzden yanlış sonuç alabilirsin:</p><pre>print(7 / 2)         # 3
print(7 / 2.0)       # 3.5
print(float(7) / 2)  # 3.5
print(1 / 4 * 100)   # 0</pre><ul><li>İlk satırda iki taraf da int, 3.5'in yarımı gitti.</li><li>İkinci ve üçüncü satırda bir taraf float, sonuç doğru çıktı.</li><li>Son satırda <code>1 / 4</code> daha baştan 0 oldu. 100 ile çarpmak bir şeyi değiştirmedi.</li></ul><p>Hız, süre ya da yüzde hesaplarken bölmeden önce bir tarafı float yap. <code>2.0</code> yaz ya da <code>float(x)</code> kullan.</p>`,
      gorev: `<p><code>average(a: int, b: int) -> float</code> iki sayının ortalamasını, <code>percent(value: int, total: int) -> float</code> ise değerin toplamın yüzde kaçı olduğunu döndürsün (örn. 1 / 4 → 25.0). Başlangıç kodu yanlış sonuç veriyor, onu düzelt.</p>`,
      starter: C(`
    extends Node

    func average(a: int, b: int) -> float:
        return (a + b) / 2

    func percent(value: int, total: int) -> float:
        return value / total * 100
  `),
      cozum: C(`
    extends Node

    func average(a: int, b: int) -> float:
        return (a + b) / 2.0

    func percent(value: int, total: int) -> float:
        return float(value) / total * 100.0
  `),
      hints: [
        'Çalıştır ve sonuçlara bak: average(3, 4) neden 3.5 değil de 3?',
        'İki int bölünürken ondalık atılır. Bölmeden önce taraflardan birini float yapmalısın.',
        'average için 2 yerine 2.0 ile böl; percent için float(value) / total * 100.0 yaz.',
      ],
      tests: [
        { ex: 'average(3, 4)', eq: '3.5' },
        { ex: 'average(2, 4)', eq: '3.0' },
        { ex: 'percent(1, 4)', eq: '25.0' },
        { ex: 'percent(1, 3)', eq: '100.0 / 3.0', label: 'percent(1, 3) → 33.33…' },
        { ex: 'percent(3, 3)', eq: '100.0' },
      ],
      ozet: {
        oyun: "Can çubuğu, ilerleme yüzdesi, süre ve hız float ister. Can çubuğun hep boş görünüyorsa önce iki int'i bölmüş müsün diye bak.",
      },
    },
    {
      id: 'kosul',
      ch: 't',
      title: 'Şartlar: if, elif, else',
      konu: `<p><code>if</code>, <code>elif</code> ve <code>else</code> ile kod birkaç seçenekten birini seçer. Önce <code>if</code> sorulur. Tutmazsa sıradaki <code>elif</code> denenir. Hiçbiri tutmazsa <code>else</code> çalışır.</p><p>Mesela cana göre bir uyarı göstermek istiyorsun:</p><pre>func warning(health: int) -&gt; String:
    if health &lt;= 0:
        return "dead"
    elif health &lt; 30:
        return "critical"
    else:
        return "good"</pre><p>Can 20 ise ilk şart tutmaz, ikincisi tutar ve sonuç "critical" olur. Can 80 ise ikisi de tutmaz, <code>else</code> çalışır.</p><p>Şart yazarken şunları kullanırsın:</p><ul><li><code>==</code> eşit mi, <code>!=</code> farklı mı diye sorar.</li><li><code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code> ve <code>&gt;=</code> büyüklüğü karşılaştırır.</li><li><code>and</code> iki şartı birden ister. <code>or</code> için biri yeter. <code>not</code> cevabı tersine çevirir.</li></ul><p>Tek <code>=</code> değer verir, <code>==</code> karşılaştırır.</p>`,
      gorev: `<p><code>grade(score: int) -> String</code>: 90 ve üstü "A", 70 ve üstü "B", 50 ve üstü "C", diğerleri "F".<br><code>can_attack(distance: float, reach: float, bullet: int) -> bool</code>: mesafe menzil içindeyse (eşit dahil) <b>ve</b> mermi varsa true.</p>`,
      starter: C(`
    extends Node

    func grade(score: int) -> String:
        if score >= 90:
            return "A"
        return "F"

    func can_attack(distance: float, reach: float, bullet: int) -> bool:
        return distance <= reach
  `),
      cozum: C(`
    extends Node

    func grade(score: int) -> String:
        if score >= 90:
            return "A"
        elif score >= 70:
            return "B"
        elif score >= 50:
            return "C"
        else:
            return "F"

    func can_attack(distance: float, reach: float, bullet: int) -> bool:
        return distance <= reach and bullet > 0
  `),
      hints: [
        'rank için A kontrolünden sonra elif ile B ve C sınırlarını ekle. Sıra önemli: büyükten küçüğe git.',
        'can_attack iki şartı birden istiyor: menzil şartı ve mermi şartı. İkisini and ile bağla.',
        'elif score >= 70: return "B", elif score >= 50: return "C". Diğer fonksiyonda: return distance <= attack_range and ammo > 0.',
      ],
      tests: [
        { ex: 'grade(95)', eq: '"A"' },
        { ex: 'grade(90)', eq: '"A"' },
        { ex: 'grade(89)', eq: '"B"' },
        { ex: 'grade(70)', eq: '"B"' },
        { ex: 'grade(69)', eq: '"C"' },
        { ex: 'grade(50)', eq: '"C"' },
        { ex: 'grade(49)', eq: '"F"' },
        { ex: 'can_attack(5.0, 10.0, 3)', eq: 'true' },
        { ex: 'can_attack(15.0, 10.0, 3)', eq: 'false' },
        { ex: 'can_attack(5.0, 10.0, 0)', eq: 'false', label: 'Mermi yoksa saldıramaz' },
        { ex: 'can_attack(10.0, 10.0, 1)', eq: 'true', label: 'Tam menzil sınırında saldırabilir' },
      ],
      ozet: {
        oyun: 'Düşman ne zaman ateş edecek, kapı açılacak mı, hangi ödül düşecek? Bunların hepsini birkaç şartla yazarsın.',
      },
    },
    {
      id: 'metin',
      ch: 't',
      title: 'Metinler: str() ve biçimlendirme',
      konu: `<p>Yazıların tipi <code>String</code>'dir. İki yazıyı <code>+</code> ile birleştirirsin. Ama yazıyla sayıyı birleştiremezsin, <code>"Can: " + 5</code> <b>hata verir</b>.</p><p>Bunun iki yolu var. Ya sayıyı <code>str()</code> ile yazıya çevirirsin ya da <code>%</code> ile yazının içine koyarsın:</p><pre>var health = 45
print("Can: " + str(health))           # Can: 45
print("Can: %d / %d" % [health, 100])  # Can: 45 / 100
print("Hız: %.1f" % 3.456)             # Hız: 3.5</pre><p>Yazının içindeki işaretler, oraya ne geleceğini söyler:</p><ul><li><code>%d</code> tam sayı.</li><li><code>%s</code> herhangi bir değer.</li><li><code>%.1f</code> virgülden sonra tek basamaklı sayı.</li></ul><p>Birden çok değer vereceksen hepsini köşeli parantezin içine yaz.</p>`,
      gorev: `<p><code>tag(name_text: String, level: int) -> String</code> → <code>"Kılıç (Sv. 3)"</code> biçiminde metin döndürsün.<br><code>health_text(health: int, max_value: int) -> String</code> → <code>"Can: 45/100"</code>.</p>`,
      starter: C(`
    extends Node

    func tag(name_text: String, level: int) -> String:
        return name_text + " (Sv. " + level + ")"

    func health_text(health: int, max_value: int) -> String:
        return "Can: "
  `),
      cozum: C(`
    extends Node

    func tag(name_text: String, level: int) -> String:
        return name_text + " (Sv. " + str(level) + ")"

    func health_text(health: int, max_value: int) -> String:
        return "Can: %d/%d" % [health, max_value]
  `),
      hints: [
        'Çalıştırınca gelen hatayı oku: String ile int toplanamıyor.',
        'Sayıyı metne çevirmek için str(level) kullan. Ya da "%d" yer tutucusuyla biçimlendir.',
        'tag: name_text + " (Sv. " + str(level) + ")". health_text: "Can: %d/%d" % [health, max_value].',
      ],
      tests: [
        { ex: 'tag("Kılıç", 3)', eq: '"Kılıç (Sv. 3)"' },
        { ex: 'tag("Yay", 12)', eq: '"Yay (Sv. 12)"' },
        { ex: 'health_text(45, 100)', eq: '"Can: 45/100"' },
        { ex: 'health_text(0, 80)', eq: '"Can: 0/80"' },
      ],
      ozet: {
        oyun: 'Skoru, can yazısını ve düşmanın üstünde çıkan hasar sayısını ekrana yazarken lazım olur.',
      },
    },
    {
      id: 'dongu',
      ch: 't',
      title: 'for döngüsü ve range',
      konu: `<p><code>for</code>, aynı satırları birden çok kez çalıştırır. Kaç kez döneceği baştan bellidir.</p><p>Beş düşman yaratmak için aynı satırı beş kez yazmazsın, döngüye koyarsın. <code>i</code> her turda sıradaki sayı olur:</p><pre>for i in range(3):         # 0, 1, 2
    print(i)
for i in range(1, 4):      # 1, 2, 3
    print(i)
for i in range(10, 0, -2): # 10, 8, 6, 4, 2
    print(i)
for enemy in ["spider", "bat"]:
    print(enemy)</pre><ul><li><code>range(3)</code> 0'dan başlar, 3'ten önce durur.</li><li><code>range(1, 4)</code> 1'den başlar, 4'ten önce durur.</li><li>Üçüncü sayı adımdır. <code>-2</code> yazarsan ikişer ikişer geri sayar.</li><li>Son döngü listedeki değerleri sırayla gezer.</li></ul><p>1'den n'e kadar saymak için <code>range(1, n + 1)</code> yaz. Sonuç toplayacaksan değişkeni döngüden önce aç, içeride güncelle.</p>`,
      gorev: `<p><code>total(n: int) -> int</code>: 1'den n'e kadar (n dahil) sayıların toplamı.<br><code>squares(n: int) -> Array</code>: <code>[1, 4, 9, …, n²]</code>. n = 0 ise boş dizi.</p>`,
      starter: C(`
    extends Node

    func total(n: int) -> int:
        var result = 0
        for i in range(n):
            result += i
        return result

    func squares(n: int) -> Array:
        var list = []
        # her i için i * i değerini listeye ekle (append)
        return list
  `),
      cozum: C(`
    extends Node

    func total(n: int) -> int:
        var result = 0
        for i in range(1, n + 1):
            result += i
        return result

    func squares(n: int) -> Array:
        var list = []
        for i in range(1, n + 1):
            list.append(i * i)
        return list
  `),
      hints: [
        'total(10) 55 olmalı ama 45 çıkıyor. range(n) hangi sayıları üretiyor?',
        'range(n) 0..n-1 üretir. 1..n için range(1, n + 1) kullan.',
        'squares: for i in range(1, n + 1): list.append(i * i).',
      ],
      tests: [
        { ex: 'total(10)', eq: '55' },
        { ex: 'total(1)', eq: '1' },
        { ex: 'total(0)', eq: '0' },
        { ex: 'squares(4)', eq: '[1, 4, 9, 16]' },
        { ex: 'squares(1)', eq: '[1]' },
        { ex: 'squares(0)', eq: '[]' },
      ],
      ozet: {
        oyun: 'On düşman yaratmak, envanterin 24 yuvasını çizmek ya da bütün mermileri ilerletmek için <code>for</code> yazarsın.',
      },
    },
    {
      id: 'while',
      ch: 't',
      title: 'while döngüsü',
      konu: `<p><code>while</code>, şart doğru olduğu sürece döner. Kaç tur döneceğini baştan bilmiyorsan bunu kullan.</p><p>Mesela silahta 7 mermi var, her atış 2 mermi harcıyor. Kaç kez ateş edebilirsin?</p><pre>var bullet = 7
var shots = 0
while bullet &gt; 0:
    bullet -= 2
    shots += 1
print(shots)  # 4</pre><p>Mermi sırayla 5, 3, 1 ve -1 olur. -1'de şart tutmaz, döngü durur. Dört tur döndüğü için sonuç 4.</p><p>Döngünün içinde şartı değiştiren bir satır olmalı. Yoksa döngü hiç bitmez, oyun donar.</p><p><code>break</code> döngüden hemen çıkar. <code>continue</code> ise o turu bırakıp sıradakine geçer.</p>`,
      gorev: `<p><code>hits_needed(health: int, damage: int) -> int</code>: her vuruş <code>damage</code> kadar can götürür. Can 0 ya da altına inene kadar kaç vuruş gerekir? (can zaten 0 ise 0).<br><code>xp_level(xp: int) -> int</code>: oyuncu seviye 1'de başlar. Bir sonraki seviyeye geçmek için 100 XP gerekir, sonraki her seviye için gereken XP ikiye katlanır (100, 200, 400…). Toplam xp ile ulaşılan seviyeyi döndür. Örnek: 0→1, 100→2, 300→3, 700→4.</p>`,
      starter: C(`
    extends Node

    func hits_needed(health: int, damage: int) -> int:
        var strike = 0
        # health 0'dan büyük olduğu sürece: canı azalt, vuruşu say
        return strike

    func xp_level(xp: int) -> int:
        var level = 1
        var required = 100
        # xp yetiyorsa: xp'den required'ı düş, seviyeyi artır, required'ı ikiye katla
        return level
  `),
      cozum: C(`
    extends Node

    func hits_needed(health: int, damage: int) -> int:
        var strike = 0
        while health > 0:
            health -= damage
            strike += 1
        return strike

    func xp_level(xp: int) -> int:
        var level = 1
        var required = 100
        while xp >= required:
            xp -= required
            level += 1
            required *= 2
        return level
  `),
      hints: [
        'hits_needed için şart "health > 0". Her turda health -= damage ve strike += 1.',
        'xp_level için şart "xp >= required": XP yettiği sürece seviye atla.',
        'Döngünün içi: xp -= required, level += 1, required *= 2.',
      ],
      tests: [
        { ex: 'hits_needed(100, 30)', eq: '4' },
        { ex: 'hits_needed(10, 10)', eq: '1' },
        { ex: 'hits_needed(0, 5)', eq: '0' },
        { ex: 'xp_level(0)', eq: '1' },
        { ex: 'xp_level(99)', eq: '1' },
        { ex: 'xp_level(100)', eq: '2' },
        { ex: 'xp_level(299)', eq: '2' },
        { ex: 'xp_level(300)', eq: '3' },
        { ex: 'xp_level(700)', eq: '4' },
      ],
      ozet: {
        oyun: "Büyük bir boss'tan gelen XP oyuncuya üç seviye birden atlatabilir. Kaç seviye olacağını <code>while</code> ile bulursun.",
      },
    },
    {
      id: 'match',
      ch: 't',
      title: 'match ve Vector2 yönleri',
      konu: `<p><code>match</code>, bir değere bakar ve ona uyan bölümü çalıştırır. Aynı değişken için alt alta çok <code>elif</code> yazacaksan <code>match</code> daha kolay okunur.</p><p>Mesela hasar silaha göre değişsin:</p><pre>match weapon:
    "sword":
        damage = 10
    "bow", "slingshot":
        damage = 6
    _:
        damage = 1</pre><p>Silah <code>"sword"</code> ise hasar 10 olur. Yay ya da sapan ise 6. <code>_</code> "başka ne gelirse" demek, o yüzden en sona yazılır.</p><p><code>Vector2</code> bir yönü ya da konumu tutar, içinde x ve y vardır. Hazır yönler de var:</p><ul><li><code>Vector2.LEFT</code> (-1, 0), <code>Vector2.RIGHT</code> (1, 0)</li><li><code>Vector2.UP</code> (0, -1), <code>Vector2.DOWN</code> (0, 1)</li><li><code>Vector2.ZERO</code> (0, 0)</li></ul><p>Godot'da <b>y aşağı doğru artar</b>. Yukarının eksi olması bundan.</p>`,
      gorev: `<p><code>direction_vector(key: String) -> Vector2</code>: "left", "right", "up", "down" için ilgili yönü, diğer her şey için <code>Vector2.ZERO</code> döndür.<br><code>dice_result(number: int) -> String</code>: 1 → "kritik ıska", 2–5 → "normal", 6 → "kritik vuruş".</p>`,
      starter: C(`
    extends Node

    func direction_vector(key: String) -> Vector2:
        match key:
            "left":
                return Vector2.LEFT
            _:
                return Vector2.ZERO

    func dice_result(number: int) -> String:
        return "normal"
  `),
      cozum: C(`
    extends Node

    func direction_vector(key: String) -> Vector2:
        match key:
            "left":
                return Vector2.LEFT
            "right":
                return Vector2.RIGHT
            "up":
                return Vector2.UP
            "down":
                return Vector2.DOWN
            _:
                return Vector2.ZERO

    func dice_result(number: int) -> String:
        match number:
            1:
                return "kritik ıska"
            6:
                return "kritik vuruş"
            _:
                return "normal"
  `),
      hints: [
        'direction_vector için "right", "up", "down" kalıplarını da ekle. _ kalıbı en sonda kalmalı.',
        'Yukarı Vector2.UP, yani (0, -1). dice_result için de bir match yaz.',
        'dice_result: match number: 1 → "kritik ıska", 6 → "kritik vuruş", _ → "normal" (ya da 2, 3, 4, 5: virgüllü kalıp).',
      ],
      tests: [
        { ex: 'direction_vector("left")', eq: 'Vector2(-1, 0)' },
        { ex: 'direction_vector("right")', eq: 'Vector2(1, 0)' },
        { ex: 'direction_vector("up")', eq: 'Vector2(0, -1)', label: 'up → (0, -1): y yukarı doğru azalır' },
        { ex: 'direction_vector("down")', eq: 'Vector2(0, 1)' },
        { ex: 'direction_vector("jump")', eq: 'Vector2.ZERO' },
        { ex: 'dice_result(1)', eq: '"kritik ıska"' },
        { ex: 'dice_result(3)', eq: '"normal"' },
        { ex: 'dice_result(6)', eq: '"kritik vuruş"' },
      ],
      ozet: {
        oyun: 'Düşmanın türüne göre davranışını ya da diyalogda verilen cevaba göre sıradaki cümleyi <code>match</code> ile seçersin.',
      },
    },

    /* ================= KOLEKSİYONLAR ================= */
    {
      id: 'dizi',
      ch: 'k',
      title: 'Array: dizilerde gezinmek',
      konu: `<p><b>Dizi</b> (<code>Array</code>), birden çok değeri sırayla tutan listedir. Mesela oyundaki bütün düşmanların canını tek bir dizide tutabilirsin.</p><pre>var scores = [40, 75, 12]
var total = 0
for s in scores:
    total += s
print(total)           # 127
print(scores.size())   # 3</pre><p>Döngü her turda sıradaki puanı alıp toplama ekliyor. <code>size()</code> dizide kaç eleman olduğunu söylüyor.</p><p>Tek bir elemana sırasıyla ulaşırsın. Saymaya 0'dan başlanır:</p><ul><li><code>scores[0]</code> ilk eleman, 40.</li><li><code>scores[-1]</code> son eleman, 12.</li><li><code>scores.append(5)</code> sona yeni bir eleman ekler.</li></ul><p>En büyük sayıyı ararken 0'dan başlama. Hepsi eksiyse yanlış cevap alırsın. Dizinin ilk elemanıyla başla.</p>`,
      gorev: `<p><code>largest(list: Array) -> int</code>: dizideki en büyük sayıyı döndür. <b>max() kullanmadan</b>, döngüyle yaz.<br><code>total_damage(strikes: Array) -> int</code>: tüm vuruşların toplamı (boş dizi → 0).</p>`,
      starter: C(`
    extends Node

    func largest(list: Array) -> int:
        var best = 0
        for x in list:
            if x > best:
                best = x
        return best

    func total_damage(strikes: Array) -> int:
        return 0
  `),
      cozum: C(`
    extends Node

    func largest(list: Array) -> int:
        var best = list[0]
        for x in list:
            if x > best:
                best = x
        return best

    func total_damage(strikes: Array) -> int:
        var t = 0
        for v in strikes:
            t += v
        return t
  `),
      hints: [
        'largest([-5, -2, -9]) neden 0 döndürüyor? Başlangıç değerine bak.',
        'En büyüğü aramaya dizinin ilk elemanıyla başla: list[0].',
        'total_damage: var t = 0, for v in strikes: t += v, return t.',
      ],
      tests: [
        { ex: 'largest([3, 9, 2])', eq: '9' },
        { ex: 'largest([7])', eq: '7' },
        { ex: 'largest([-5, -2, -9])', eq: '-2', label: 'Hepsi negatif: largest([-5, -2, -9]) → -2' },
        { ex: 'total_damage([10, 20, 5])', eq: '35' },
        { ex: 'total_damage([])', eq: '0' },
        {
          js: ({ src }) =>
            ((src = (/func largest[^\n]*\n((?:[ \t][^\n]*\n?|\n)*)/.exec(src.replace(/#.*/g, '')) || ['', src])[1]),
            /(^|[^.\w])max\s*\(|\.max\s*\(/.test(src))
              ? 'Bu derste max() kullanma, döngüyle bul.'
              : /\.(sort|sort_custom|reduce)\s*\(/.test(src)
                ? 'Bu sefer hazır sort ya da reduce yok, diziyi döngüyle gez.'
                : /\b(for|while)\b/.test(src)
                  ? true
                  : 'Diziyi bir döngüyle gez.',
          label: 'Hazır max() ya da sort() olmadan, döngüyle',
        },
      ],
      ozet: {
        oyun: 'En yakın düşmanı ararken elindeki en yakını tutarsın, daha yakını çıkınca değiştirirsin.',
      },
    },
    {
      id: 'filtre',
      ch: 'k',
      title: 'Filtreleme, sıralama ve lambda',
      konu: `<p><b>Lambda</b>, adı olmayan küçük bir fonksiyondur. Listeyle çalışan hazır fonksiyonlara ne yapacaklarını onunla söylersin.</p><pre>var positive = [4, -1, 7].filter(func(x): return x &gt; 0)  # [4, 7]
var triples = [1, 2].map(func(x): return x * 3)          # [3, 6]</pre><p>Godot lambda'yı her eleman için bir kez çağırır.</p><ul><li><code>filter</code> lambda'nın true dediği elemanları tutar.</li><li><code>map</code> her elemanın yerine lambda'nın verdiği sonucu koyar.</li></ul><p>İkisi de eski diziyi değiştirmez. Sonucu bir değişkene koymayı unutma.</p><p><code>sort_custom</code> ise dizinin kendisini sıralar. Sana iki eleman verir ve "a, b'den <b>önce</b> mi gelsin?" diye sorar:</p><pre>list.sort_custom(func(a, b): return a &lt; b)   # küçükten büyüğe</pre><p>Lambda uzunsa alt satıra geç ve bir tab içeriden yaz. <code>&lt;=</code> kullanma. Eşitlikte true verirsen sıralama bozulur.</p><p>Fonksiyonu bir değişkende de saklayabilirsin. Buna <b>Callable</b> denir. Adını <b>parantezsiz</b> yazarsan çalışmaz, saklanır. <code>call</code> ile çalıştırırsın:</p><pre>func twice(x): return x * 2

var f = twice
print(f.call(5))   # 10</pre><p><code>bind</code> fonksiyona vereceğin değeri şimdiden ekler. Düğmelerde işine yarar: <code>button.pressed.connect(choose_item.bind(3))</code> basılınca <code>choose_item(3)</code> çalıştırır.</p>`,
      starter: C(`
    extends Node

    func living_enemies(healths: Array) -> Array:
        return []

    func double_value(list: Array) -> Array:
        return []

    func target_order(d: Array) -> Array:
        return []

    func apply(value: int, effects: Array) -> int:
        return value
  `),
      steps: [
        {
          baslik: 'Ele ve değiştir',
          gorev:
            "<p>Bölüm bitti, listeleri düzenle.</p><ul><li><code>living_enemies(healths)</code>: sadece canı 0'dan büyük olanlar kalsın, sıraları bozulmasın.</li><li><code>double_value(list)</code>: her sayının iki katı, aynı sırayla.</li></ul><p>Sana verilen diziyi değiştirme, sonucu yeni bir dizi olarak ver. Döngüyle de yazabilirsin, hazır fonksiyonla da.</p>",
          hints: [
            'İlkinde bazı elemanlar gidiyor. İkincisinde hepsi kalıyor ama değişiyor. Hangisi <code>filter</code>, hangisi <code>map</code> işi?',
            'Döngüyle yazacaksan boş bir dizi aç, uygun olanları <code>append</code> ile ekle. Hazır fonksiyonla yazacaksan <code>filter</code> ve <code>map</code> kullan.',
            '<code>filter</code> içindeki lambda bir şart döndürür: bu eleman kalsın mı? <code>map</code> içindeki lambda ise elemanın yeni hâlini döndürür.',
          ],
          tests: [
            { ex: 'living_enemies([30, 0, -5, 12])', eq: '[30, 12]' },
            { ex: 'living_enemies([])', eq: '[]' },
            { ex: 'living_enemies([1, 0, 2])', eq: '[1, 2]' },
            { ex: 'living_enemies([0, 0])', eq: '[]' },
            { ex: 'double_value([1, 2, 3])', eq: '[2, 4, 6]' },
            { ex: 'double_value([])', eq: '[]' },
            { run: 'var a = [5]\ndouble_value(a)\nreturn a', eq: '[5]', label: 'Verilen dizi aynı kaldı' },
          ],
          cozum: LAM(1),
        },
        {
          baslik: 'Kule kime ateş etsin?',
          gorev:
            '<p>Düşmanlar kuleye şöyle geliyor: <code>{"name": "orc", "health": 30, "distance": 120.0}</code></p><p><code>target_order(d)</code> düşmanların <b>adlarını</b> vurulma sırasıyla versin. Canı az olan önce gelsin. Canlar eşitse yakın olan önce gelsin.</p><p>Verilen dizinin sırası değişmesin.</p>',
          hints: [
            'İki düşmanı yan yana koy. Önce neye, o eşitse neye bakarsın?',
            '<code>sort_custom</code> dizinin kendisini sıralar. Önce <code>duplicate()</code> ile kopyasını al, sonra kopyayı sırala. En son <code>map</code> ile adları çek.',
            'Lambda iki düşman alır ve "ilki önde mi?" sorusuna cevap verir. Canlar farklıysa cana bak, aynıysa uzaklığa.',
          ],
          tests: [
            {
              run: 'target_order([{"name": "a", "health": 30, "distance": 1.0}, {"name": "b", "health": 10, "distance": 50.0}, {"name": "c", "health": 10, "distance": 20.0}])',
              eq: '["c", "b", "a"]',
              label: 'Az canlı önce, eşitlikte yakın önce',
            },
            {
              run: 'var d = [{"name": "a", "health": 9, "distance": 1.0}, {"name": "b", "health": 1, "distance": 5.0}]\ntarget_order(d)\nreturn d[0]["name"]',
              eq: '"a"',
              label: 'Verilen dizi aynı kaldı',
            },
            { ex: 'target_order([])', eq: '[]' },
          ],
          cozum: LAM(2),
        },
        {
          baslik: 'Etkileri sırala',
          gorev:
            '<p>Kılıcın hasarı birkaç etkiden geçiyor: zehir 5 ekliyor, öfke 2 ile çarpıyor. Yarın yenileri gelecek.</p><p><code>apply(value, effects)</code> hasarı hepsinden sırayla geçirsin. <code>effects</code> içinde fonksiyonlar var. Birinin sonucu öbürüne girsin, etki yoksa sayı aynı kalsın.</p>',
          hints: [
            'Etkileri bir döngüyle sırayla gez. Her birine ne vereceksin, sonucu nereye koyacaksın?',
            'Listeden gelen fonksiyonu <code>call</code> ile çalıştır.',
            'Bir etkinin sonucu sonraki etkiye girsin. Bunun için <code>value</code> her turda yenilenmeli.',
          ],
          tests: [
            {
              run: 'apply(10, [func(x): return x + 5, func(x): return x * 2])',
              eq: '30',
              label: 'Etkiler sırayla: (10 + 5) * 2',
            },
            {
              run: 'apply(10, [func(x): return x * 2, func(x): return x + 5])',
              eq: '25',
              label: 'Sıra değişince: 10 * 2 + 5',
            },
            { ex: 'apply(7, [])', eq: '7' },
          ],
          cozum: LAM(3),
        },
      ],
      cozum: LAM(3),
      ozet: {
        oyun: 'Ölen düşmanları listeden ayıklamak <code>filter</code> işi. Dükkândaki bütün fiyatlara indirim yapmak <code>map</code> işi. Envanterin neye göre sıralanacağını da lambda ile söylersin.',
      },
    },
    {
      id: 'sozluk',
      ch: 'k',
      title: 'Dictionary: envanter',
      konu: `<p><b>Sözlük</b> (<code>Dictionary</code>), her değeri bir adla tutar. Bu ada anahtar denir. Envanterde "kaç iksirim var?" diye adıyla sormak istediğin için sözlük kullanırsın.</p><pre>var env = {"potion": 2, "ok": 10}
env["potion"] += 1            # 3
env["key"] = 1                # yeni eşya
print(env.has("sword"))       # false
print(env.get("sword", 0))    # 0
env.erase("ok")               # oku sil</pre><ul><li><code>env["potion"]</code> iksir sayısını verir. Onu değiştirebilirsin de.</li><li>Olmayan bir ada değer verirsen yeni bir kayıt açılır.</li><li><code>has</code> o ad var mı diye bakar.</li><li><code>get</code> değeri verir. Ad yoksa ikinci yazdığın değeri verir.</li><li><code>erase</code> kaydı siler.</li></ul><p>Olmayan bir adı <code>env["x"]</code> ile okursan hata alırsın. Emin değilsen <code>has()</code> ya da <code>get()</code> kullan.</p>`,
      gorev: `<p><code>add_item(env: Dictionary, name: String, amount: int) -> Dictionary</code>: eşya varsa adedini artır, yoksa ekle. Sözlüğü döndür.<br><code>use_item(env: Dictionary, name: String) -> bool</code>: eşya yoksa false. Varsa 1 azalt ve true döndür. Adet 0 olursa anahtarı tamamen sil.</p>`,
      starter: C(`
    extends Node

    func add_item(env: Dictionary, name: String, amount: int) -> Dictionary:
        env[name] = amount
        return env

    func use_item(env: Dictionary, name: String) -> bool:
        return false
  `),
      cozum: C(`
    extends Node

    func add_item(env: Dictionary, name: String, amount: int) -> Dictionary:
        env[name] = env.get(name, 0) + amount
        return env

    func use_item(env: Dictionary, name: String) -> bool:
        if not env.has(name):
            return false
        env[name] -= 1
        if env[name] <= 0:
            env.erase(name)
        return true
  `),
      hints: [
        'add_item şu an var olan adedin üstüne yazıyor. Önceki adedi de hesaba katmalısın.',
        'env.get(name, 0) eşya yoksa 0 döndürür: env[name] = env.get(name, 0) + amount.',
        'use_item: has ile kontrol et, env[name] -= 1, 0 olduysa env.erase(name), true döndür.',
      ],
      tests: [
        {
          run: 'var e = {}\nadd_item(e, "potion", 2)\nadd_item(e, "potion", 1)\nadd_item(e, "ok", 10)\nreturn e',
          eq: '{"potion": 3, "ok": 10}',
          label: 'Aynı eşya iki kez eklenince adetler toplanır',
        },
        {
          run: 'var e = {"potion": 2}\nvar a = use_item(e, "potion")\nreturn [a, e]',
          eq: '[true, {"potion": 1}]',
          label: 'Kullanınca 1 azalır',
        },
        {
          run: 'var e = {"potion": 1}\nvar a = use_item(e, "potion")\nvar b = use_item(e, "potion")\nreturn [a, b, e]',
          eq: '[true, false, {}]',
          label: 'Son eşya kullanılınca anahtar silinir',
        },
        { ex: 'use_item({}, "sword")', eq: 'false' },
      ],
      ozet: {
        oyun: 'Dükkân fiyatları, eşya güçleri ve kayıt dosyası da genelde sözlükte tutulur.',
      },
    },
    {
      id: 'sayma',
      ch: 'k',
      title: 'Sözlükle sayma ve en çoğu bulma',
      konu: `<p>Bir şeyden kaç tane olduğunu sözlükle sayarsın. Saydığın şey anahtar olur, her gördüğünde değeri 1 artar.</p><p>Mesela hangi renkten kaç tane var?</p><pre>var tally = {}
for color in ["red", "blue", "red"]:
    tally[color] = tally.get(color, 0) + 1
# {"red": 2, "blue": 1}</pre><p><code>"red"</code> ilk gelince sözlükte yok, <code>get</code> 0 verir ve değer 1 olur. İkinci gelişinde <code>get</code> 1 verir ve değer 2 olur.</p><p>İki şey daha işine yarayacak:</p><ul><li><code>split(" ", false)</code> metni kelimelere ayırır. <code>false</code> yazınca çift boşluklardan boş kelime çıkmaz.</li><li><code>for key in tally:</code> sözlükteki adları gezer. Değeri <code>tally[key]</code> ile alırsın.</li></ul>`,
      gorev: `<p><code>count_words(text: String) -> Dictionary</code>: her kelimenin kaç kez geçtiğini say (boş metin → boş sözlük, çift boşlukları yok say).<br><code>most_common(tally: Dictionary) -> String</code>: değeri en büyük olan anahtarı döndür.</p>`,
      starter: C(`
    extends Node

    func count_words(text: String) -> Dictionary:
        var tally = {}
        for word in text.split(" "):
            tally[word] = 1
        return tally

    func most_common(tally: Dictionary) -> String:
        return ""
  `),
      cozum: C(`
    extends Node

    func count_words(text: String) -> Dictionary:
        var tally = {}
        for word in text.split(" ", false):
            tally[word] = tally.get(word, 0) + 1
        return tally

    func most_common(tally: Dictionary) -> String:
        var best = ""
        var at_most = -1
        for k in tally:
            if tally[k] > at_most:
                at_most = tally[k]
                best = k
        return best
  `),
      hints: [
        'Her kelime için sayacı 1 yapmak yerine artırmalısın: tally.get(word, 0) + 1.',
        'Boş parçalar için split(" ", false) kullan. most_common için "şimdiye kadarki en iyi" anahtarı ve değeri iki değişkende tut.',
        'for k in tally: eğer tally[k] > at_most ise at_most = tally[k], best = k.',
      ],
      tests: [
        { ex: 'count_words("sword shield sword potion")', eq: '{"sword": 2, "shield": 1, "potion": 1}' },
        { ex: 'count_words("ok  ok")', eq: '{"ok": 2}', label: 'Çift boşluk boş kelime saymamalı' },
        { ex: 'count_words("")', eq: '{}' },
        { ex: 'most_common({"a": 1, "b": 5, "c": 2})', eq: '"b"' },
        { ex: 'most_common(count_words("bat spider bat bat spider"))', eq: '"bat"' },
      ],
      ozet: {
        oyun: '"10 örümcek öldür" görevi için her düşman türünü ayrı sayarsın.',
      },
    },
    {
      id: 'vektor',
      ch: 'k',
      title: 'Vector2: mesafe ve yön',
      konu: `<p><code>Vector2</code> x ve y'yi bir arada tutar. Bununla hem bir yeri hem de bir yönü gösterebilirsin.</p><p>Oyunda en çok iki şey sorarsın: düşman ne kadar uzakta, hangi yönde?</p><pre>var a = Vector2(0, 0)
var b = Vector2(3, 4)
a.distance_to(b)        # 5.0
a.direction_to(b)       # (0.6, 0.8)
(b - a).length()        # 5.0
b.normalized()          # (0.6, 0.8)
a + Vector2(2, 0) * 3   # (6.0, 0.0)</pre><ul><li><code>distance_to</code> iki nokta arasındaki uzaklığı verir.</li><li><code>direction_to</code> yönü verir. Uzunluğu hep 1'dir.</li><li><code>length</code> bir vektörün uzunluğunu verir, <code>normalized</code> de uzunluğunu 1 yapar.</li></ul><p>Yönü bir sayıyla çarparsan o yönde o kadar gidersin. Karakteri bir şeyden <b>uzağa</b> itmek için yönü o şeyden karaktere doğru al: <code>source.direction_to(position)</code>.</p>`,
      gorev: `<p><code>is_in_range(a: Vector2, b: Vector2, reach: float) -> bool</code>: iki nokta arası mesafe menzile eşit ya da küçükse true.<br><code>push(position: Vector2, source: Vector2, power: float) -> Vector2</code>: konumu kaynaktan uzağa doğru <code>power</code> kadar itilmiş yeni konumu döndür.</p>`,
      starter: C(`
    extends Node

    func is_in_range(a: Vector2, b: Vector2, reach: float) -> bool:
        return false

    func push(position: Vector2, source: Vector2, power: float) -> Vector2:
        return position
  `),
      cozum: C(`
    extends Node

    func is_in_range(a: Vector2, b: Vector2, reach: float) -> bool:
        return a.distance_to(b) <= reach

    func push(position: Vector2, source: Vector2, power: float) -> Vector2:
        return position + source.direction_to(position) * power
  `),
      hints: [
        'Mesafe için a.distance_to(b) kullan ve menzille karşılaştır.',
        'İtme yönü kaynaktan konuma doğrudur: source.direction_to(position). Bu yönün uzunluğu 1.',
        'push: position + source.direction_to(position) * power.',
      ],
      tests: [
        { ex: 'is_in_range(Vector2(0, 0), Vector2(3, 4), 5.0)', eq: 'true' },
        { ex: 'is_in_range(Vector2(0, 0), Vector2(3, 4), 4.9)', eq: 'false' },
        { ex: 'push(Vector2(10, 0), Vector2(0, 0), 5.0)', eq: 'Vector2(15, 0)' },
        { ex: 'push(Vector2(0, 10), Vector2(0, 0), 2.0)', eq: 'Vector2(0, 12)' },
        { ex: 'push(Vector2(3, 4), Vector2(0, 0), 5.0)', eq: 'Vector2(6, 8)' },
        { ex: 'push(Vector2(10, 5), Vector2(20, 5), 4.0)', eq: 'Vector2(6, 5)' },
        { ex: 'is_in_range(Vector2(100, 0), Vector2(103, 0), 5.0)', eq: 'true' },
      ],
      ozet: {
        oyun: 'Yönü ters çevirirsen eşyaları kendine çeken bir mıknatıs olur.',
      },
    },
    {
      id: 'sinif',
      ch: 'k',
      title: 'Sınıflar: kendi Envanter tipin',
      konu: `<p><b>Sınıf</b>, bir şeyin tarifidir. İçinde değişkenler ve fonksiyonlar olur. Bu tariften istediğin kadar nesne yaparsın.</p><p>Oyunda on yarasa varsa on kez can ve ad değişkeni açmazsın. Bir sınıf yazıp ondan on tane çıkarırsın:</p><pre>class Enemy:
    var name: String
    var health = 100

    func _init(a: String):
        name = a

    func hit(h: int):
        health -= h

var d = Enemy.new("Bat")
d.hit(30)
print(d.health)   # 70</pre><ul><li><code>class Enemy:</code> tarifi açar.</li><li><code>Enemy.new("Bat")</code> yeni bir düşman yapar. O sırada <code>_init</code> çalışır ve adı kaydeder.</li><li><code>d.hit(30)</code> sadece bu düşmanın canını azaltır.</li></ul><p>Her nesnenin değişkenleri kendine aittir. Bir yarasaya vurunca öbürünün canı değişmez.</p>`,
      gorev: `<p>Script'e <code>class Inventory:</code> yaz. <code>capacity: int</code> ve eşyaları tutan <code>items</code> dizisi olsun.<br><code>_init(k: int)</code> kapasiteyi ayarlar. <code>total() -> int</code> eşyaların toplam ağırlığı. <code>add(name: String, weight: int) -> bool</code>: eklenince toplam kapasiteyi aşacaksa ekleme ve false döndür, yoksa ekle ve true döndür.</p>`,
      starter: C(`
    extends Node

    class Inventory:
        var capacity: int
        var items = []

        func _init(k: int):
            pass  # kapasiteyi ayarla

        func total() -> int:
            return 0

        func add(name: String, weight: int) -> bool:
            return false
  `),
      cozum: C(`
    extends Node

    class Inventory:
        var capacity: int
        var items = []

        func _init(k: int):
            capacity = k

        func total() -> int:
            var t = 0
            for e in items:
                t += e["weight"]
            return t

        func add(name: String, weight: int) -> bool:
            if total() + weight > capacity:
                return false
            items.append({"name": name, "weight": weight})
            return true
  `),
      hints: [
        '_init içinde capacity = k yaz. Eşyaları {"name": name, "weight": weight} sözlükleri olarak items dizisinde tutabilirsin.',
        'total(): items dizisinde dolaş, her eşyanın "weight" değerini topla.',
        'add_item: önce total() + weight > capacity mi kontrol et; aşıyorsa false, değilse append edip true.',
      ],
      tests: [
        {
          run: 'var e = Inventory.new(5)\nreturn [e.capacity, e.total()]',
          eq: '[5, 0]',
          label: 'Yeni envanter: kapasite ayarlı, toplam 0',
        },
        { run: 'var e = Inventory.new(10)\nreturn e.add("sword", 4)', eq: 'true' },
        {
          run: 'var e = Inventory.new(10)\ne.add("sword", 4)\nreturn e.add("shield", 7)',
          eq: 'false',
          label: 'Kapasiteyi aşan eşya eklenmez',
        },
        {
          run: 'var e = Inventory.new(10)\ne.add("sword", 4)\ne.add("shield", 7)\ne.add("potion", 6)\nreturn e.total()',
          eq: '10',
          label: 'Tam kapasiteye kadar doldurulabilir',
        },
        {
          run: 'var a = Inventory.new(10)\nvar b = Inventory.new(10)\na.add("ok", 3)\nreturn b.total()',
          eq: '0',
          label: 'Her nesnenin kendi eşyaları var',
        },
      ],
      ozet: {
        oyun: "Oyuncunun çantası da yerdeki sandık da aynı sınıftan yapılabilir. Godot'da yazdığın her script de aslında bir sınıftır.",
      },
    },

    /* ================= ALGORİTMALAR ================= */
    {
      id: 'kabarcik',
      ch: 'a',
      title: 'Bubble sort',
      konu: `<p><b>Bubble sort</b>, bir diziyi sıralamanın en basit yollarından biridir. Yan yana iki elemana bakarsın, sırası yanlışsa yerlerini değiştirirsin. Bunu dizi boyunca tekrar edersin.</p><p>Mesela <code>5, 1, 4, 2</code> dizisinde ilk turun sonunda 5 en sona gider. Sonraki turda 4 onun yanına gelir.</p><p>İki elemanın yerini böyle değiştirirsin:</p><pre>var temp = list[i]
list[i] = list[i + 1]
list[i + 1] = temp</pre><p><code>temp</code> ilk değeri saklıyor. Saklamazsan ikinci satır onun üstüne yazar.</p><p>n elemanlı bir dizi için en fazla n-1 tur yeter. Bir turda hiçbir şey yer değiştirmediyse dizi sıralanmıştır, durabilirsin.</p><p>Kendi oyununda hazır <code>sort()</code>'u kullanacaksın. Bunu bir kez elle yazınca iç içe döngülere ve indekslere alışırsın.</p>`,
      gorev: `<p><code>sort_list(list: Array) -> Array</code>: diziyi <b>yerinde</b> küçükten büyüğe sırala ve aynı diziyi döndür. <code>sort()</code> kullanma.</p>`,
      starter: C(`
    extends Node

    func sort_list(list: Array) -> Array:
        var n = list.size()
        # her tur için: i = 0 .. n-2 arasında list[i] > list[i + 1] ise yer değiştir
        return list
  `),
      cozum: C(`
    extends Node

    func sort_list(list: Array) -> Array:
        var n = list.size()
        for pass_no in range(n - 1):
            var changed = false
            for i in range(n - 1 - pass_no):
                if list[i] > list[i + 1]:
                    var temp = list[i]
                    list[i] = list[i + 1]
                    list[i + 1] = temp
                    changed = true
            if not changed:
                break
        return list
  `),
      hints: [
        'İki iç içe döngü gerekiyor: dıştaki turları, içteki yan yana çiftleri dolaşır.',
        'İç döngü range(n - 1) ile i ve i + 1 elemanlarını karşılaştırsın. Yanlış sıradaysa geçici bir değişkenle yer değiştir.',
        'for pass_no in range(n - 1): for i in range(n - 1 - pass_no): if list[i] > list[i + 1]: (swap). Sonunda return list.',
      ],
      tests: [
        { ex: 'sort_list([5, 2, 9, 1, 5, 6])', eq: '[1, 2, 5, 5, 6, 9]' },
        { ex: 'sort_list([9, 8, 7, 6, 5, 4, 3, 2, 1])', eq: '[1, 2, 3, 4, 5, 6, 7, 8, 9]' },
        { ex: 'sort_list([])', eq: '[]' },
        { ex: 'sort_list([3])', eq: '[3]' },
        {
          run: 'var a = [3, 1, 2]\nsort_list(a)\nreturn a',
          eq: '[1, 2, 3]',
          label: 'Yerinde sıralar (orijinal dizi sıralanır)',
        },
        {
          js: T =>
            /\.sort(_custom)?\s*\(/.test(T.src.replace(/#.*/g, ''))
              ? 'sort() kullanılmamalı: karşılaştırıp yer değiştirerek kendin sırala.'
              : true,
          label: 'sort() kullanılmadan yazılmış',
        },
      ],
      ozet: {
        oyun: 'Skor tablosu ve sıra tabanlı oyunda kimin önce oynayacağı da sıralamayla bulunur.',
      },
      vis: { kind: 'bars', fn: 'sort_list' },
    },
    {
      id: 'ikili',
      ch: 'a',
      title: 'Binary search',
      konu: `<p><b>Binary search</b>, sıralı bir dizide aradığını hep ortadan bakarak bulur. Kalın bir sözlükte kelime ararken sen de ortadan açarsın.</p><p>Ortadaki elemana bakarsın. Aradığın daha büyükse sol yarıyı, daha küçükse sağ yarıyı atarsın. Her seferinde geriye yarısı kalır.</p><pre>var left = 0
var right = list.size() - 1
while left &lt;= right:
    var mid = (left + right) / 2   # tam sayı bölmesi
    ...</pre><p><code>left</code> ve <code>right</code>, aradığın yerin iki ucudur. <code>mid</code> ise tam ortası.</p><p>1.000.000 elemana tek tek bakarsan 1.000.000 adım sürebilir. Binary search en fazla 20 adımda bulur. Ama dizi <b>sıralı</b> olmalı.</p>`,
      gorev: `<p><code>binary_search(list: Array, target: int) -> int</code>: sıralı dizide hedefin indeksini döndür, yoksa -1. Büyük dizilerde de hızlı olmalı: 200.000 elemanda 3.000 adımdan az.</p>`,
      starter: C(`
    extends Node

    func binary_search(list: Array, target: int) -> int:
        for i in list.size():
            if list[i] == target:
                return i
        return -1
  `),
      cozum: C(`
    extends Node

    func binary_search(list: Array, target: int) -> int:
        var left = 0
        var right = list.size() - 1
        while left <= right:
            var mid = (left + right) / 2
            if list[mid] == target:
                return mid
            elif list[mid] < target:
                left = mid + 1
            else:
                right = mid - 1
        return -1
  `),
      hints: [
        'Başlangıç kodu doğru ama yavaş: her elemana tek tek bakıyor. Hız testine bak.',
        'left ve right diye iki sınır tut. Ortadaki eleman hedeften küçükse hedef sağdadır: left = mid + 1.',
        'while left <= right: mid = (left + right) / 2. Eşitse mid döndür, küçükse left = mid + 1, büyükse right = mid - 1. Döngü biterse -1.',
      ],
      tests: [
        { ex: 'binary_search([1, 3, 5, 7, 9, 11], 7)', eq: '3' },
        { ex: 'binary_search([1, 3, 5, 7, 9, 11], 1)', eq: '0' },
        { ex: 'binary_search([1, 3, 5, 7, 9, 11], 11)', eq: '5' },
        { ex: 'binary_search([1, 3, 5, 7, 9, 11], 4)', eq: '-1' },
        { ex: 'binary_search([], 4)', eq: '-1' },
        {
          js: T => {
            const r = T.steps('binary_search(range(0, 400000, 2), 345678)');
            if (T.js(r.v) !== 172839) return 'Yanlış indeks: ' + T.js(r.v) + ' (beklenen 172839)';
            return r.steps < 3000
              ? true
              : r.steps.toLocaleString(typeof DIL === 'undefined' ? 'tr-TR' : DIL.yerel()) +
                  ' adım sürdü; binary search 3.000 adımdan azında bulmalı.';
          },
          label: '200.000 elemanda 3.000 adımdan az',
        },
      ],
      ozet: {
        oyun: 'XP tablosunda oyuncunun seviyesini ararken bütün satırlara bakman gerekmez.',
      },
    },
    {
      id: 'ozyineleme',
      ch: 'a',
      title: 'Recursion ve hafıza (memo)',
      konu: `<p><b>Recursion</b>, bir fonksiyonun kendini çağırmasıdır. Her seferinde biraz daha küçük bir iş için çağırır. Bir yerde durması gerekir, buna <b>bitiş şartı</b> denir.</p><pre>func countdown(n):
    if n == 0:      # bitiş şartı
        return
    print(n)
    countdown(n - 1)</pre><p><code>countdown(3)</code> önce 3 yazar, sonra <code>countdown(2)</code>'yi çağırır. Sıfıra gelince durur.</p><p>Bazen fonksiyon aynı işi defalarca yapar. Mesela <code>fib(n-1) + fib(n-2)</code> aynı sayıları milyonlarca kez hesaplar. Bulduğun sonucu bir sözlüğe yazarsan ikinci kez hesaplaman gerekmez. Buna <b>memoization</b> denir.</p><pre>if memo.has(n):
    return memo[n]</pre>`,
      gorev: `<p><code>factorial(n: int) -> int</code>: n! (0! = 1), recursion'lı yaz.<br><code>fib(n: int) -> int</code>: fib(0)=0, fib(1)=1. <code>fib(60)</code> anında hesaplanmalı, bunun için hafıza kullan.</p>`,
      starter: C(`
    extends Node

    var memo = {}

    func factorial(n: int) -> int:
        return 1

    func fib(n: int) -> int:
        if n < 2:
            return n
        return fib(n - 1) + fib(n - 2)
  `),
      cozum: C(`
    extends Node

    var memo = {}

    func factorial(n: int) -> int:
        if n <= 1:
            return 1
        return n * factorial(n - 1)

    func fib(n: int) -> int:
        if n < 2:
            return n
        if memo.has(n):
            return memo[n]
        var result = fib(n - 1) + fib(n - 2)
        memo[n] = result
        return result
  `),
      hints: [
        'factorial: n <= 1 ise 1, değilse n * factorial(n - 1).',
        'fib(60) "çok fazla adım" hatası veriyorsa sebebi aynı alt problemlerin defalarca çözülmesi. Sonuçları memo sözlüğünde sakla.',
        'fib içinde: memo.has(n) ise memo[n] döndür. Değilse sonucu hesapla, memo[n] = result yap, döndür.',
      ],
      tests: [
        { ex: 'factorial(0)', eq: '1' },
        { ex: 'factorial(5)', eq: '120' },
        { ex: 'factorial(10)', eq: '3628800' },
        { ex: 'fib(0)', eq: '0' },
        { ex: 'fib(1)', eq: '1' },
        { ex: 'fib(10)', eq: '55' },
        { ex: 'fib(60)', eq: '1548008755920', label: 'fib(60) hızlıca hesaplanır (hafıza şart)' },
      ],
      ozet: {
        oyun: 'Yetenek ağacını gezerken recursion kullanırsın. Satranç programları da hamleleri ararken kullanır.',
      },
    },
    {
      id: 'komsu',
      ch: 'a',
      title: 'Grid ve komşular',
      konu: `<p><b>Grid</b>, karelerden oluşan bir haritadır. Kodda satırları tutan bir dizidir, her satır da bir dizidir. Bu derste <code>0</code> boş kare, <code>1</code> duvar.</p><p>Bir kareye <code>grid[y][x]</code> ile ulaşırsın. Önce satır, yani y gelir.</p><p>Karelerin yeri için <code>Vector2i</code> kullanırsın, içinde sadece tam sayı olur:</p><pre>var h = Vector2i(2, 1)
var right = h + Vector2i.RIGHT   # (3, 1)

print(grid[h.y][h.x])
print(grid.size())       # yükseklik (satır sayısı)
print(grid[0].size())    # genişlik</pre><p><code>h</code>'ye bir yön ekleyince yandaki kareyi bulursun.</p><p>O kareye bakmadan önce haritanın içinde mi diye kontrol et. Sağ kenardan çıkarsan hata alırsın. Sol kenardan çıkarsan hata almazsın ama -1 sana son elemanı verir, o yüzden daha tehlikelidir.</p>`,
      gorev: `<p><code>is_inside(grid: Array, h: Vector2i) -> bool</code>: hücre haritanın sınırları içinde mi?<br><code>neighbors(grid: Array, h: Vector2i) -> Array</code>: <code>DIRECTIONS</code>'daki dört yöndeki, harita içinde olan <b>ve boş</b> hücreleri döndür.</p>`,
      starter: C(`
    extends Node
    # grid[y][x]: 0 = boş, 1 = duvar
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func is_inside(grid: Array, h: Vector2i) -> bool:
        return true

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        # DIRECTIONS'daki her yön için: h + direction içerdeyse ve boşsa result'a ekle
        return result
  `),
      cozum: C(`
    extends Node
    # grid[y][x]: 0 = boş, 1 = duvar
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func is_inside(grid: Array, h: Vector2i) -> bool:
        return h.y >= 0 and h.y < grid.size() and h.x >= 0 and h.x < grid[0].size()

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        for direction in DIRECTIONS:
            var k = h + direction
            if is_inside(grid, k) and grid[k.y][k.x] == 0:
                result.append(k)
        return result
  `),
      hints: [
        'İçinde olmak için dört şart: x ve y 0’dan küçük olmayacak, y < grid.size() ve x < grid[0].size().',
        'neighbors: for direction in DIRECTIONS: var k = h + direction. Sonra k içerde mi ve grid[k.y][k.x] == 0 mı bak.',
        'Sıra önemli: önce is_inside kontrolü, sonra grid erişimi. and kısa devre yapar, ilk şart yanlışsa ikinciye bakmaz.',
      ],
      tests: [
        { ex: 'is_inside(' + g(G_KOMSU) + ', Vector2i(0, 0))', eq: 'true', label: 'is_inside: (0, 0) içeride' },
        { ex: 'is_inside(' + g(G_KOMSU) + ', Vector2i(3, 2))', eq: 'true', label: 'is_inside: (3, 2) köşe içeride' },
        { ex: 'is_inside(' + g(G_KOMSU) + ', Vector2i(-1, 0))', eq: 'false', label: 'is_inside: (-1, 0) dışarıda' },
        {
          ex: 'is_inside(' + g(G_KOMSU) + ', Vector2i(4, 0))',
          eq: 'false',
          label: 'is_inside: (4, 0) dışarıda (genişlik 4)',
        },
        {
          ex: 'is_inside(' + g(G_KOMSU) + ', Vector2i(0, 3))',
          eq: 'false',
          label: 'is_inside: (0, 3) dışarıda (yükseklik 3)',
        },
        {
          ex: 'neighbors(' + g(G_KOMSU) + ', Vector2i(1, 1))',
          eq: '[Vector2i(1, 2), Vector2i(1, 0)]',
          unordered: true,
          label: 'neighbors (1, 1): yukarı ve aşağı boş, sağ-sol duvar',
        },
        {
          ex: 'neighbors(' + g(G_KOMSU) + ', Vector2i(0, 0))',
          eq: '[Vector2i(1, 0)]',
          unordered: true,
          label: 'neighbors (0, 0): köşede, harita dışına taşmaz',
        },
        {
          ex: 'neighbors(' + g(G_KOMSU) + ', Vector2i(3, 2))',
          eq: '[Vector2i(2, 2), Vector2i(3, 1)]',
          unordered: true,
          label: 'neighbors (3, 2): sağ alt köşe',
        },
      ],
      ozet: {
        oyun: 'Mayın tarlasında ve match-3 oyunlarında da hep yandaki karelere bakarsın. Yol bulurken de bu fonksiyonu kullanacaksın.',
      },
    },
    {
      id: 'flood',
      ch: 'a',
      title: 'Flood fill (BFS)',
      konu: `<p><b>Flood fill</b>, bir kareden başlayıp ulaşabildiği bütün kareleri gezer. Yere su döktüğünü düşün. Su önce yandaki karelere, sonra onların yanındakilere yayılır.</p><p>Haritayı bu sırayla gezmeye <b>BFS</b> denir. Sırasını bekleyen kareleri bir dizide tutarsın. Baştan alır, sona eklersin:</p><pre>var queue = [start]
var visited = {start: true}
while not queue.is_empty():
    var h = queue.pop_front()
    # h'ye bak, yanındaki kareleri sıraya ekle
    # (daha önce görülmediyse!)</pre><ul><li><code>queue</code> sırada bekleyen kareler.</li><li><code>visited</code> daha önce görülen kareler. Bu olmazsa iki kare birbirini durmadan ekler ve döngü bitmez.</li></ul><p>Kareyi sıraya <b>eklerken</b> işaretle, sıradan alırken değil.</p>`,
      gorev: `<p><code>fill(grid: Array, start: Vector2i) -> Array</code>: <code>start</code>'tan ulaşılabilen tüm boş hücreleri <b>BFS ziyaret sırasıyla</b> döndür (ilk eleman <code>start</code>, her hücre bir kez). <code>neighbors</code> fonksiyonu hazır.</p>`,
      starter: C(`
    extends Node
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        for direction in DIRECTIONS:
            var k = h + direction
            if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] == 0:
                result.append(k)
        return result

    func fill(grid: Array, start: Vector2i) -> Array:
        var queue = [start]
        var visited = {start: true}
        var result = []
        # kuyruk boşalana kadar: baştan al (pop_front), result'a ekle,
        # ziyaret edilmemiş komşuları işaretle ve kuyruğa ekle
        return result
  `),
      cozum: C(`
    extends Node
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        for direction in DIRECTIONS:
            var k = h + direction
            if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] == 0:
                result.append(k)
        return result

    func fill(grid: Array, start: Vector2i) -> Array:
        var queue = [start]
        var visited = {start: true}
        var result = []
        while not queue.is_empty():
            var h = queue.pop_front()
            result.append(h)
            for k in neighbors(grid, h):
                if not visited.has(k):
                    visited[k] = true
                    queue.append(k)
        return result
  `),
      hints: [
        'Bir while not queue.is_empty() döngüsü kur. Her turda var h = queue.pop_front() ile sıradakini al ve result’a ekle.',
        'Sonra neighbors(grid, h) içinde dolaş. visited’da olmayanları visited’a ekle ve kuyruğa append et.',
        'Ziyaret işaretini kuyruğa eklerken koy (visited[k] = true). O zaman bir hücre iki kez kuyruğa girmez.',
      ],
      tests: [
        {
          js: T => {
            const r = T.js(T.val('fill(' + g(G_FLOOD) + ', Vector2i(0, 0))'));
            if (!Array.isArray(r) || !r.length) return 'Boş dizi döndü';
            return r[0].x === 0 && r[0].y === 0 ? true : 'İlk eleman başlangıç hücresi (0, 0) olmalı';
          },
          label: 'İlk eleman başlangıç hücresi',
        },
        {
          js: T => {
            const r = T.js(T.val('fill(' + g(G_FLOOD) + ', Vector2i(0, 0))'));
            const s = new Set(r.map(c => c.x + ',' + c.y));
            return s.size === r.length
              ? true
              : 'Bazı hücreler birden fazla kez var (' + r.length + ' eleman, ' + s.size + ' farklı)';
          },
          label: 'Her hücre sadece bir kez',
        },
        {
          js: T => {
            const r = T.js(T.val('fill(' + g(G_FLOOD) + ', Vector2i(0, 0))'));
            const exp = reachJS(G_FLOOD, [0, 0]);
            const s = new Set(r.map(c => c.x + ',' + c.y));
            if (s.size !== exp.size) return exp.size + ' hücre bekleniyordu, ' + s.size + ' bulundu';
            for (const k of exp) if (!s.has(k)) return '(' + k + ') hücresine ulaşılabilir ama listede yok';
            return true;
          },
          label: 'Sol üst bölge: 5 hücre',
        },
        {
          js: T => {
            const r = T.js(T.val('fill(' + g(G_FLOOD) + ', Vector2i(3, 0))'));
            const exp = reachJS(G_FLOOD, [3, 0]);
            const s = new Set(r.map(c => c.x + ',' + c.y));
            if (s.size !== exp.size || r.length !== exp.size)
              return exp.size + ' hücre bekleniyordu, ' + r.length + ' bulundu';
            for (const k of exp) if (!s.has(k)) return '(' + k + ') eksik';
            return true;
          },
          label: 'Sağ bölge: 11 hücre',
        },
        {
          js: T => {
            const r = T.js(T.val('fill(' + g(G_FLOOD) + ', Vector2i(0, 4))'));
            return r.length === 3 ? true : '3 hücre bekleniyordu, ' + r.length + ' bulundu';
          },
          label: 'Kapalı alt bölge: 3 hücre',
        },
        {
          js: T => {
            const r = T.js(T.val('fill(' + g(G_FLOOD) + ', Vector2i(3, 0))'));
            const d = c => Math.abs(c.x - 3) + Math.abs(c.y);
            for (let i = 1; i < r.length; i++) {
              const a = bfsJS(G_FLOOD, [3, 0], [r[i - 1].x, r[i - 1].y]),
                b = bfsJS(G_FLOOD, [3, 0], [r[i].x, r[i].y]);
              if (b < a)
                return (
                  'Sıra BFS değil: uzak hücre (' +
                  r[i - 1].x +
                  ', ' +
                  r[i - 1].y +
                  ') yakın olandan önce geldi. Kuyruk mu kullanıyorsun (pop_front)?'
                );
            }
            void d;
            return true;
          },
          label: 'Ziyaret sırası BFS (yakından uzağa)',
        },
      ],
      ozet: {
        oyun: 'Mayın tarlasında boş bir kareye basınca bütün boş alan açılır. Çizim programlarındaki boya kovası da aynı işi yapar.',
      },
      vis: { kind: 'fill', fn: 'fill', grid: VG, bas: [0, 0] },
    },
    {
      id: 'bfs',
      ch: 'a',
      title: 'En kısa yol (BFS + came_from)',
      konu: `<p><b>En kısa yolu</b> bulmak için BFS'e küçük bir ek yaparsın: her kare, suyun ona hangi kareden geldiğini hatırlar.</p><pre>var came_from = {start: null}
# yandaki k karesini ilk kez görünce:
came_from[k] = h</pre><p><code>came_from</code> bir sözlük. Solda kare, sağda ona nereden gelindiği yazıyor. Başlangıcın öncesi olmadığı için onun değeri <code>null</code>.</p><p>Hedefe varınca geriye doğru gidersin: <code>target → came_from[target] → …</code>. <code>null</code> görünce başlangıca gelmişsindir. Yol tersten çıkar, <code>reverse()</code> ile düzeltirsin.</p><p>BFS hep yakından uzağa gider. O yüzden hedefe ilk vardığı yol <b>en kısa yoldur</b>.</p><p>Ayrı bir <code>visited</code> sözlüğüne gerek yok. <code>came_from.has(k)</code> true ise o kareyi zaten görmüşsün.</p>`,
      gorev: `<p><code>find_path(grid: Array, start: Vector2i, target: Vector2i) -> Array</code>: start'tan target'a <b>en kısa</b> yolu, iki uç dahil hücre dizisi olarak döndür. Ulaşılamıyorsa <code>[]</code>, start == target ise <code>[start]</code>.</p>`,
      starter: C(`
    extends Node
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        for direction in DIRECTIONS:
            var k = h + direction
            if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] == 0:
                result.append(k)
        return result

    func find_path(grid: Array, start: Vector2i, target: Vector2i) -> Array:
        var queue = [start]
        var came_from = {start: null}   # hücre -> geldiğimiz hücre
        # 1) BFS: hedefe varınca dur
        # 2) hedef came_from'da yoksa [] döndür
        # 3) hedeften geriye came_from ile yürüyüp yolu kur, ters çevir
        return []
  `),
      cozum: C(`
    extends Node
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        for direction in DIRECTIONS:
            var k = h + direction
            if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] == 0:
                result.append(k)
        return result

    func find_path(grid: Array, start: Vector2i, target: Vector2i) -> Array:
        var queue = [start]
        var came_from = {start: null}
        while not queue.is_empty():
            var h = queue.pop_front()
            if h == target:
                break
            for k in neighbors(grid, h):
                if not came_from.has(k):
                    came_from[k] = h
                    queue.append(k)
        if not came_from.has(target):
            return []
        var path = []
        var step = target
        while step != null:
            path.append(step)
            step = came_from[step]
        path.reverse()
        return path
  `),
      hints: [
        'Önceki dersteki BFS’i kur, ama visited yerine came_from sözlüğünü kullan: came_from[k] = h.',
        'Döngü bitince hedef came_from’da yoksa yol yok demektir: return []. Varsa var step = target ile başla.',
        'while step != null: path.append(step); step = came_from[step]. Sonra path.reverse() ve return path.',
      ],
      tests: [
        {
          js: T => {
            const p = T.js(T.val('find_path(' + g(G_BFS) + ', Vector2i(0, 0), Vector2i(6, 4))'));
            return pathOK(p, G_BFS, [0, 0], [6, 4]);
          },
          label: 'Geçerli bir yol: komşu adımlar, duvarsız',
        },
        {
          js: T => {
            const p = T.js(T.val('find_path(' + g(G_BFS) + ', Vector2i(0, 0), Vector2i(6, 4))'));
            const ok = pathOK(p, G_BFS, [0, 0], [6, 4]);
            if (ok !== true) return ok;
            const best = bfsJS(G_BFS, [0, 0], [6, 4]);
            return p.length - 1 === best ? true : 'Yol ' + (p.length - 1) + ' adım, en kısası ' + best + ' adım';
          },
          label: 'En kısa yol',
        },
        {
          js: T => {
            const p = T.js(T.val('find_path(' + g(G_BFS) + ', Vector2i(0, 2), Vector2i(0, 4))'));
            const ok = pathOK(p, G_BFS, [0, 2], [0, 4]);
            if (ok !== true) return ok;
            const best = bfsJS(G_BFS, [0, 2], [0, 4]);
            return p.length - 1 === best ? true : 'Yol ' + (p.length - 1) + ' adım, en kısası ' + best;
          },
          label: 'Dolambaçlı yol (duvarın etrafından)',
        },
        {
          ex: 'find_path(' + g(G_KAPALI) + ', Vector2i(0, 0), Vector2i(2, 0))',
          eq: '[]',
          label: 'Ulaşılamayan hedef → []',
        },
        {
          ex: 'find_path(' + g(G_BFS) + ', Vector2i(3, 2), Vector2i(3, 2))',
          eq: '[Vector2i(3, 2)]',
          label: 'start == target → [bas]',
        },
      ],
      ozet: {
        oyun: 'Tıkladığın kareye yürüyen karakter ve labirentte seni kovalayan düşman, yolunu bu aramayla bulabilir.',
      },
      vis: { kind: 'path', fn: 'find_path', grid: VG, bas: [0, 0], hedef: [13, 8] },
    },
    {
      id: 'astar',
      ch: 'a',
      title: 'En ucuz yol: Dijkstra',
      konu: `<p><b>Dijkstra</b>, en az adımlı yolu değil, en ucuz yolu bulur. Haritada çamur gibi zor yürünen yerler varsa bunu kullanırsın.</p><p>BFS sıradaki ilk kareyi alıyordu. Dijkstra ise her seferinde <b>şimdiye kadar en az harcanan</b> kareyi alır.</p><pre>var cost = {start: 0}
var open_list = [start]
# her turda: open_list içinden cost'u en küçük olanı seç ve çıkar
# yandaki k için: new_cost = cost[h] + grid[k.y][k.x]
# k hiç görülmediyse ya da new_cost daha küçükse değiştir</pre><ul><li><code>cost</code> her kareye kadar kaç enerji harcandığını tutar.</li><li><code>open_list</code> sırada bekleyen kareler.</li></ul><p>Hedefin sırası gelince en ucuz yol bulunmuş olur.</p><p><b>A</b>* da aynı şekilde çalışır ama seçerken <code>cost + estimate</code>'e bakar. Tahmin, hedefe kalan yatay ve dikey uzaklığın toplamı: <code>abs(dx) + abs(dy)</code>. Böylece arama hedefe doğru gider ve daha az kareye bakar. Bu ders Dijkstra ile çözülüyor, istersen sonra tahmini de eklemeyi dene.</p>`,
      gorev: `<p><code>cheapest_path(grid: Array, start: Vector2i, target: Vector2i) -> Array</code>: grid'de <code>0</code> duvar, diğer sayılar o kareye <b>girmenin</b> maliyeti (1 çim, 5 çamur). Toplam maliyeti en düşük yolu döndür (uçlar dahil). Ulaşılamıyorsa <code>[]</code>.</p>`,
      starter: C(`
    extends Node
    # grid[y][x]: 0 = duvar, diğer sayılar = o kareye girme maliyeti
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        for direction in DIRECTIONS:
            var k = h + direction
            if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] != 0:
                result.append(k)
        return result

    func cheapest_path(grid: Array, start: Vector2i, target: Vector2i) -> Array:
        var cost = {start: 0}
        var came_from = {start: null}
        var open_list = [start]
        # open_list boşalana kadar: maliyeti en düşük hücreyi seç (pop_at ile çıkar)
        # hedefse dur; komşuları için daha ucuz yol bulduysan cost/came_from güncelle
        # sonunda yolu nereden ile geri kur
        return []
  `),
      cozum: C(`
    extends Node
    # grid[y][x]: 0 = duvar, diğer sayılar = o kareye girme maliyeti
    const DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]

    func neighbors(grid: Array, h: Vector2i) -> Array:
        var result = []
        for direction in DIRECTIONS:
            var k = h + direction
            if k.y >= 0 and k.y < grid.size() and k.x >= 0 and k.x < grid[0].size() and grid[k.y][k.x] != 0:
                result.append(k)
        return result

    func cheapest_path(grid: Array, start: Vector2i, target: Vector2i) -> Array:
        var cost = {start: 0}
        var came_from = {start: null}
        var open_list = [start]
        while not open_list.is_empty():
            var best = 0
            for i in open_list.size():
                if cost[open_list[i]] < cost[open_list[best]]:
                    best = i
            var h = open_list.pop_at(best)
            if h == target:
                break
            for k in neighbors(grid, h):
                var new_cost = cost[h] + grid[k.y][k.x]
                if not cost.has(k) or new_cost < cost[k]:
                    cost[k] = new_cost
                    came_from[k] = h
                    if not k in open_list:
                        open_list.append(k)
        if not came_from.has(target):
            return []
        var path = []
        var step = target
        while step != null:
            path.append(step)
            step = came_from[step]
        path.reverse()
        return path
  `),
      hints: [
        'BFS’ten tek fark: kuyruğun başından değil, maliyeti en düşük hücreden devam ediyorsun. open_list’te dolaşıp en küçük cost[...] olan indeksi bul ve pop_at ile çıkar.',
        'Komşu için new_cost = cost[h] + grid[k.y][k.x]. k hiç görülmemişse ya da new_cost daha küçükse cost[k], came_from[k] güncelle ve open_list’te yoksa ekle.',
        'Yolu geri kurma kısmı önceki dersle birebir aynı. Hedeften came_from ile null’a kadar yürü, reverse et.',
      ],
      tests: [
        {
          js: T => {
            const p = T.js(T.val('cheapest_path(' + g(G_COST1) + ', Vector2i(0, 2), Vector2i(4, 2))'));
            const ok = pathOK(p, G_COST1, [0, 2], [4, 2], v => v !== 0);
            if (ok !== true) return ok;
            const c = pathCost(p, G_COST1),
              best = dijkstraJS(G_COST1, [0, 2], [4, 2]);
            return c === best ? true : 'Yolun maliyeti ' + c + ', en ucuzu ' + best + ' (çamurdan kaçınmalısın)';
          },
          label: 'Çamur yerine çimden dolaşır',
        },
        {
          js: T => {
            const p = T.js(T.val('cheapest_path(' + g(G_COST2) + ', Vector2i(0, 3), Vector2i(6, 3))'));
            const ok = pathOK(p, G_COST2, [0, 3], [6, 3], v => v !== 0);
            if (ok !== true) return ok;
            const c = pathCost(p, G_COST2),
              best = dijkstraJS(G_COST2, [0, 3], [6, 3]);
            return c === best ? true : 'Maliyet ' + c + ', en ucuzu ' + best;
          },
          label: 'Karışık harita: optimal maliyet',
        },
        {
          js: T => {
            const p = T.js(T.val('cheapest_path(' + g(G_COST3) + ', Vector2i(0, 0), Vector2i(3, 0))'));
            const ok = pathOK(p, G_COST3, [0, 0], [3, 0], v => v !== 0);
            if (ok !== true) return ok;
            const c = pathCost(p, G_COST3),
              best = dijkstraJS(G_COST3, [0, 0], [3, 0]);
            return c === best ? true : 'Maliyet ' + c + ', en ucuzu ' + best + ' (kısa yol her zaman ucuz değil)';
          },
          label: 'Kısa ama pahalı yolu seçmez',
        },
        {
          ex: 'cheapest_path([[1, 0, 1]], Vector2i(0, 0), Vector2i(2, 0))',
          eq: '[]',
          label: 'Ulaşılamayan hedef → []',
        },
        {
          js: T => {
            const p = T.js(T.val('cheapest_path(' + g(VCOST) + ', Vector2i(0, 0), Vector2i(13, 8))'));
            const ok = pathOK(p, VCOST, [0, 0], [13, 8], v => v !== 0);
            if (ok !== true) return ok;
            const c = pathCost(p, VCOST),
              best = dijkstraJS(VCOST, [0, 0], [13, 8]);
            return c === best ? true : 'Maliyet ' + c + ', en ucuzu ' + best;
          },
          label: 'Büyük harita: optimal maliyet',
        },
      ],
      ozet: {
        oyun: 'Strateji oyunlarında askerler bu yüzden bataklığın etrafından dolanır.',
      },
      vis: { kind: 'cost', fn: 'cheapest_path', grid: VCOST, bas: [0, 0], hedef: [13, 8] },
    },

    /* ================= MEKANİKLER ================= */
    {
      id: 'hareket',
      ch: 'm',
      title: 'Hareket: ivme ve sürtünme',
      konu: `<p><code>CharacterBody2D</code>'nin hazır bir <code>velocity</code> (hız, Vector2) özelliği vardır. Her fizik karesinde <code>_physics_process(delta)</code> çalışır. Hızı ayarlarsın, <code>move_and_slide()</code> karakteri hareket ettirip çarpışmaları çözer.</p>
<p><code>Input.get_axis("ui_left", "ui_right")</code> sola basılıysa -1, sağa 1, hiçbiri 0 verir.</p>
<p>Hızı anında maksimuma çekmek hareketi robotik gösterir. Daha iyi his için hızı hedefe kademeli yaklaştır:</p>
<pre># move_toward(şimdiki, hedef, en_fazla_değişim)
velocity.x = move_toward(velocity.x, target_speed, ACCELERATION * delta)</pre>
<p><code>delta</code> son kareden beri geçen süredir (≈ 0.016 sn). Değişimleri delta ile çarpmak hareketi frame rate'ten bağımsız yapar.</p>`,
      gorev: `<p>Yön tuşuna basılıyken <code>velocity.x</code>'i <code>direction * SPEED</code>'e doğru <code>ACCELERATION * delta</code> adımlarla yaklaştır. Bırakınca 0'a doğru <code>FRICTION * delta</code> ile yavaşla. Sonra <code>move_and_slide()</code>. Önizlemede ◀ ▶ ile dene.</p>`,
      starter: C(`
    extends CharacterBody2D

    const SPEED = 300.0
    const ACCELERATION = 1500.0
    const FRICTION = 1200.0

    func _physics_process(delta):
        var direction = Input.get_axis("ui_left", "ui_right")
        # şu an hız anında değişiyor; ivme ve sürtünme ekle (move_toward)
        velocity.x = direction * SPEED
        move_and_slide()
  `),
      cozum: C(`
    extends CharacterBody2D

    const SPEED = 300.0
    const ACCELERATION = 1500.0
    const FRICTION = 1200.0

    func _physics_process(delta):
        var direction = Input.get_axis("ui_left", "ui_right")
        if direction != 0:
            velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)
        else:
            velocity.x = move_toward(velocity.x, 0, FRICTION * delta)
        move_and_slide()
  `),
      hints: [
        'İki durum var: yön tuşuna basılı (direction != 0) ve basılı değil. Bir if/else kur.',
        'Basılıyken: velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta).',
        'Değilken hedef 0 ve adım FRICTION * delta: velocity.x = move_toward(velocity.x, 0, FRICTION * delta).',
      ],
      tests: [
        {
          js: T => {
            const s = T.sim(W_HAREKET);
            s.run(0.1, ['ui_right']);
            const vx = s.body.vel.x;
            if (vx >= 299)
              return 'Hız anında ' + vx.toFixed(0) + ' oldu. ACCELERATION ile kademeli artmalı (move_toward).';
            if (vx < 100) return '0.1 sn sonra hız ' + vx.toFixed(0) + ', ~150 bekleniyordu';
            return true;
          },
          label: 'Sağa basınca kademeli hızlanır (0.1 sn → ~150)',
        },
        {
          js: T => {
            const s = T.sim(W_HAREKET);
            s.run(0.5, ['ui_right']);
            const vx = s.body.vel.x;
            return Math.abs(vx - 300) < 1 ? true : '0.5 sn sonra hız ' + vx.toFixed(1) + ', 300 bekleniyordu';
          },
          label: '0.5 sn sonra SPEED’e (300) ulaşır',
        },
        {
          js: T => {
            const s = T.sim(W_HAREKET);
            s.run(0.5, ['ui_right']);
            s.run(0.1, []);
            const vx = s.body.vel.x;
            if (vx < 1) return 'Bırakınca hız anında 0 oldu; FRICTION ile yavaşlamalı.';
            return vx >= 150 && vx <= 250 ? true : 'Bırakıp 0.1 sn sonra hız ' + vx.toFixed(0) + ', ~180 bekleniyordu';
          },
          label: 'Bırakınca sürtünmeyle yavaşlar',
        },
        {
          js: T => {
            const s = T.sim(W_HAREKET);
            s.run(0.5, ['ui_right']);
            s.run(1, []);
            return Math.abs(s.body.vel.x) < 1e-6 ? true : '1 sn sonra hâlâ hız var: ' + s.body.vel.x.toFixed(2);
          },
          label: 'Sonunda tamamen durur',
        },
        {
          js: T => {
            const s = T.sim(W_HAREKET);
            s.run(0.5, ['ui_left']);
            return Math.abs(s.body.vel.x + 300) < 1
              ? true
              : 'Sola 0.5 sn sonra hız ' + s.body.vel.x.toFixed(1) + ', -300 bekleniyordu';
          },
          label: 'Sola da çalışır',
        },
      ],
      ozet: {
        oyun: 'Neredeyse her platform ve aksiyon oyununun hissi bu iki sayıyla ayarlanır: buz zemin (düşük sürtünme), ağır zırhlı karakter (düşük ivme), havada daha az kontrol (havadayken farklı ivme).',
      },
      vis: { kind: 'plat', world: W_HAREKET.world, x: 320, y: 284 },
    },
    {
      id: 'ziplama',
      ch: 'm',
      title: 'Zıplama, yerçekimi ve coyote time',
      konu: `<p>Yerçekimi, havadayken <code>velocity.y</code>'yi her karede artırmaktır (y aşağı pozitif): <code>velocity.y += GRAVITY * delta</code>. Zıplama ise <code>velocity.y</code>'ye negatif bir değer vermektir.</p>
<p>İyi hissettiren iki numara:</p>
<p><b>Değişken yükseklik:</b> tuş erken bırakılırsa yukarı hızı yarıya indir. Kısa basış kısa zıplar.</p>
<p><b>Coyote time:</b> oyuncu kenardan düştükten sonraki çok kısa bir süre (0.1 sn) hâlâ zıplayabilsin. Bunun için bir sayaç tut: yerdeyken doldur, havada azalt, zıplarken sıfırla.</p>
<pre>if Input.is_action_just_pressed("jump") and coyote_left > 0:
    velocity.y = JUMP_VELOCITY</pre>
<p><code>just_pressed</code> sadece basıldığı ilk karede true olur. <code>just_released</code> da bırakıldığı karede.</p>`,
      gorev: `<p><code>_physics_process</code>'e sırasıyla ekle: (1) yerde değilken yerçekimi; (2) coyote sayacı: yerdeyken <code>COYOTE</code>, havada <code>delta</code> kadar azalt; (3) "jump" basıldıysa ve sayaç &gt; 0 ise zıpla, sayacı sıfırla; (4) "jump" bırakıldıysa ve yukarı gidiyorsan <code>velocity.y *= 0.5</code>. Önizlemede çıkıntıdan koşup kenardan düştükten hemen sonra zıplamayı dene.</p>`,
      starter: C(`
    extends CharacterBody2D

    const SPEED = 260.0
    const GRAVITY = 1400.0
    const JUMP_VELOCITY = -520.0
    const COYOTE = 0.1

    var coyote_left = 0.0

    func _physics_process(delta):
        # 1) yerçekimi   2) coyote sayacı   3) zıplama   4) erken bırakma
        var direction = Input.get_axis("ui_left", "ui_right")
        velocity.x = direction * SPEED
        move_and_slide()
  `),
      cozum: C(`
    extends CharacterBody2D

    const SPEED = 260.0
    const GRAVITY = 1400.0
    const JUMP_VELOCITY = -520.0
    const COYOTE = 0.1

    var coyote_left = 0.0

    func _physics_process(delta):
        if is_on_floor():
            coyote_left = COYOTE
        else:
            velocity.y += GRAVITY * delta
            coyote_left -= delta

        if Input.is_action_just_pressed("jump") and coyote_left > 0:
            velocity.y = JUMP_VELOCITY
            coyote_left = 0.0

        if Input.is_action_just_released("jump") and velocity.y < 0:
            velocity.y *= 0.5

        var direction = Input.get_axis("ui_left", "ui_right")
        velocity.x = direction * SPEED
        move_and_slide()
  `),
      hints: [
        'Yerçekimi: if not is_on_floor(): velocity.y += GRAVITY * delta. Aynı if/else içinde coyote sayacını da yönetebilirsin.',
        'Yerdeyken coyote_left = COYOTE, havadayken coyote_left -= delta. Zıplama şartı is_on_floor() değil, coyote_left > 0.',
        'Zıplarken velocity.y = JUMP_VELOCITY ve coyote_left = 0.0 (çift zıplamayı önler). Bırakma: if Input.is_action_just_released("jump") and velocity.y < 0: velocity.y *= 0.5.',
      ],
      tests: [
        {
          js: T => {
            const s = T.sim(Object.assign({ x: 400, y: 100 }, W_ZIPLA));
            s.run(1.5, []);
            if (!s.body.floor) return 'Karakter 1.5 sn sonra hâlâ yerde değil (yerçekimi var mı?)';
            return Math.abs(s.body.pos.y - 304) < 1 ? true : 'Zemine inmesi gerekirdi, y = ' + s.body.pos.y.toFixed(1);
          },
          label: 'Havadan düşüp zemine iner',
        },
        {
          js: T => {
            const s = T.sim(Object.assign({ x: 400, y: 304 }, W_ZIPLA));
            s.run(0.1, []);
            const y0 = s.body.pos.y;
            let minY = y0;
            s.step(['jump']);
            if (s.body.vel.y > -300)
              return 'Zıplama tuşuna basınca yukarı hız almadı (velocity.y = ' + s.body.vel.y.toFixed(0) + ')';
            s.run(1, ['jump'], q => {
              minY = Math.min(minY, q.body.pos.y);
            });
            const h = y0 - minY;
            return h >= 70 && h <= 125 ? true : 'Zıplama yüksekliği ' + h.toFixed(0) + ' px, ~96 px bekleniyordu';
          },
          label: 'Yerdeyken zıplar (~96 px)',
        },
        {
          js: T => {
            const tepe = kisa => {
              const s = T.sim(Object.assign({ x: 400, y: 304 }, W_ZIPLA));
              s.run(0.1, []);
              const y0 = s.body.pos.y;
              let m = y0;
              s.step(['jump']);
              s.run(kisa ? 0.05 : 1, ['jump'], q => {
                m = Math.min(m, q.body.pos.y);
              });
              s.run(1, [], q => {
                m = Math.min(m, q.body.pos.y);
              });
              return y0 - m;
            };
            const u = tepe(false),
              k = tepe(true);
            return u - k > 20
              ? true
              : 'Kısa basış ' +
                  k.toFixed(0) +
                  ' px, uzun basış ' +
                  u.toFixed(0) +
                  ' px; kısa basış belirgin şekilde alçak olmalı (bırakınca velocity.y *= 0.5)';
          },
          label: 'Kısa basış daha alçak zıplar',
        },
        {
          js: T => {
            const s = T.sim(Object.assign({ x: 400, y: 304 }, W_ZIPLA));
            s.run(0.1, []);
            s.step(['jump']);
            s.run(0.2, ['jump']);
            s.step([]);
            const vb = s.body.vel.y;
            s.step(['jump']);
            const va = s.body.vel.y;
            return va < vb - 200 ? 'Havadayken ikinci kez zıpladı. Zıplayınca coyote_left’ı sıfırla.' : true;
          },
          label: 'Havada ikinci zıplama yok',
        },
        {
          js: T => {
            const s = T.sim(Object.assign({ x: 180, y: 224 }, W_ZIPLA));
            s.run(0.1, []);
            let n = 0;
            while (s.body.floor && n < 90) {
              s.step(['ui_right']);
              n++;
            }
            if (s.body.floor) return 'Karakter çıkıntıdan düşmedi';
            s.step(['ui_right']);
            s.step(['ui_right']);
            s.step(['ui_right', 'jump']);
            return s.body.vel.y < -300 ? true : 'Kenardan düştükten 0.05 sn sonra zıplayamadı (coyote time çalışmıyor)';
          },
          label: 'Coyote time: kenardan düştükten hemen sonra zıplayabilir',
        },
        {
          js: T => {
            const s = T.sim(Object.assign({ x: 180, y: 224 }, W_ZIPLA));
            s.run(0.1, []);
            let n = 0;
            while (s.body.floor && n < 90) {
              s.step(['ui_right']);
              n++;
            }
            s.run(0.25, ['ui_right']);
            if (s.body.floor) return 'Karakter beklenenden erken yere indi';
            s.step(['ui_right', 'jump']);
            return s.body.vel.y < 0 ? 'Düştükten 0.25 sn sonra hâlâ zıplayabiliyor; coyote süresi 0.1 sn olmalı' : true;
          },
          label: 'Coyote süresi dolunca zıplayamaz',
        },
      ],
      ozet: {
        oyun: 'Celeste, Hollow Knight gibi hassas platform oyunlarının hepsinde coyote time ve değişken zıplama vardır. Oyuncu farkına varmaz ama yokluğunu hemen hisseder. Sıradaki adım jump buffer: yere inmeden hemen önce basılan zıplamayı hatırlamak.',
      },
      vis: { kind: 'plat', world: W_ZIPLA.world, x: 100, y: 224 },
    },
    {
      id: 'bekleme',
      ch: 'm',
      title: 'Cooldown',
      konu: `<p>Saldırı, büyü ya da atılma (dash) gibi yeteneklerin çoğunun bir <b>cooldown</b> vardır. En basit yöntem kalan süreyi bir değişkende tutmak ve her karede <code>delta</code> kadar azaltmaktır.</p>
<pre>var remaining = 0.0

func _process(delta):
    remaining = max(remaining - delta, 0.0)</pre>
<p>Yetenek kullanılmak istendiğinde önce <code>remaining</code>'e bakılır: 0'dan büyükse reddedilir. Kullanılınca <code>remaining</code> tekrar cooldown'a kurulur.</p>
<p>Godot'da bunun için bir <code>Timer</code> node'u de var, ama sayaçla yazmak hem daha esnek (kısaltma, ilerleme çubuğu) hem de her yerde aynı mantıkla çalışır.</p>`,
      gorev: `<p><code>attack() -> bool</code>: bekleme sürüyorsa false döndür. Sürmüyorsa <code>remaining = COOLDOWN</code> yap ve true döndür.<br><code>_process(delta)</code>: <code>remaining</code>'i azalt, 0'ın altına inmesin. Önizlemede saldırı tuşuna art arda bas.</p>`,
      starter: C(`
    extends Node

    const COOLDOWN = 0.5
    var remaining = 0.0

    func attack() -> bool:
        # remaining > 0 ise saldıramazsın: false
        # değilse remaining'i COOLDOWN yap ve true döndür
        return true

    func _process(delta):
        # her karede kalan süreyi azalt (0'ın altına inmesin)
        pass
  `),
      cozum: C(`
    extends Node

    const COOLDOWN = 0.5
    var remaining = 0.0

    func attack() -> bool:
        if remaining > 0:
            return false
        remaining = COOLDOWN
        return true

    func _process(delta):
        remaining = max(remaining - delta, 0.0)
  `),
      hints: [
        'attack() önce remaining > 0 mı diye bakmalı. Öyleyse hemen false döndür.',
        'Saldırı olacaksa remaining = COOLDOWN yap, sonra true döndür.',
        '_process: remaining = max(remaining - delta, 0.0).',
      ],
      tests: [
        { ex: 'attack()', eq: 'true', label: 'İlk saldırı her zaman olur' },
        { run: 'attack()\nreturn attack()', eq: 'false', label: 'Hemen ikinci saldırı reddedilir' },
        { run: 'attack()\n_process(0.3)\nreturn attack()', eq: 'false', label: '0.3 sn sonra hâlâ bekleniyor' },
        {
          run: 'attack()\n_process(0.3)\n_process(0.25)\nreturn attack()',
          eq: 'true',
          label: '0.55 sn sonra yeniden saldırabilir',
        },
        {
          run: 'attack()\nfor i in 100:\n\t_process(0.1)\nreturn remaining',
          eq: '0.0',
          label: 'kalan 0’ın altına inmez',
        },
      ],
      ozet: {
        oyun: 'Silah atış hızı, büyü ve yetenek bekleme süreleri, dash, hasar sonrası kısa ölümsüzlük (i-frames), düşmanın saldırılar arası beklemesi. Kalan/COOLDOWN oranı da arayüzdeki dolan çubuğu çizer.',
      },
      vis: { kind: 'cooldown' },
    },
    {
      id: 'durum',
      ch: 'm',
      title: 'State machine',
      konu: `<p><b>State machine</b>, karakterin şu an ne yaptığını tek bir değişkende tutar. Karakter her an sadece bir durumda olur.</p><p>Bir muhafız düşün. Ya devriye geziyor, ya kovalıyor, ya da saldırıyor. Her durumda çalışacak kod da farklı:</p><pre>enum State { PATROL, CHASE, ATTACK }
var state := State.PATROL

func update(delta):
    match state:
        State.PATROL: patrol(delta)
        State.CHASE: chase(delta)</pre><p><code>enum</code> seçeneklere ad verir. Arkada her biri bir sayıdır: PATROL 0, CHASE 1, ATTACK 2. <code>print(state)</code> bu yüzden 0 yazar. Adını görmek için <code>State.keys()[state]</code> kullan.</p><p><code>match</code> o anki duruma bakar ve sadece onun kodunu çalıştırır.</p><p>Durumu tek bir fonksiyondan değiştir:</p><pre>func change_state(new_state: State) -&gt; void:
    if new_state == state:
        return
    _exit(state)
    state = new_state
    _enter(new_state)</pre><p>Animasyonu başlatmak ya da sayacı sıfırlamak gibi işleri burada yaparsın. Başka bir yerde <code>state = …</code> yazarsan bu işler o sefer yapılmaz.</p>`,
      gorev: `<p><code>durum_sec(on_ground: bool, speed: Vector2) -> int</code>: yerde ve <code>abs(speed.x) &lt; 10</code> → <code>BEKLE</code>; yerde ve hareket ediyorsa → <code>RUN</code>; havada ve <code>speed.y &lt; 0</code> → <code>ZIPLA</code>; havada diğer her durum → <code>DUS</code>. Hareket kodu hazır ve her karede durumu güncelliyor: önizlemede karakterin üstündeki etikete bak.</p>`,
      starter: C(`
    extends CharacterBody2D

    enum State { BEKLE, RUN, ZIPLA, DUS }
    var state = State.BEKLE

    const SPEED = 240.0
    const GRAVITY = 1400.0
    const JUMP_VELOCITY = -520.0

    func durum_sec(on_ground: bool, speed: Vector2) -> int:
        # yerde ve |speed.x| < 10  -> BEKLE
        # yerde ve hareket ediyor -> RUN
        # havada ve speed.y < 0     -> ZIPLA
        # havada diğer            -> DUS
        return State.BEKLE

    func _physics_process(delta):
        if not is_on_floor():
            velocity.y += GRAVITY * delta
        if Input.is_action_just_pressed("jump") and is_on_floor():
            velocity.y = JUMP_VELOCITY
        velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
        move_and_slide()
        state = durum_sec(is_on_floor(), velocity)
  `),
      cozum: C(`
    extends CharacterBody2D

    enum State { BEKLE, RUN, ZIPLA, DUS }
    var state = State.BEKLE

    const SPEED = 240.0
    const GRAVITY = 1400.0
    const JUMP_VELOCITY = -520.0

    func durum_sec(on_ground: bool, speed: Vector2) -> int:
        if on_ground:
            if abs(speed.x) < 10:
                return State.BEKLE
            return State.RUN
        if speed.y < 0:
            return State.ZIPLA
        return State.DUS

    func _physics_process(delta):
        if not is_on_floor():
            velocity.y += GRAVITY * delta
        if Input.is_action_just_pressed("jump") and is_on_floor():
            velocity.y = JUMP_VELOCITY
        velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
        move_and_slide()
        state = durum_sec(is_on_floor(), velocity)
  `),
      hints: [
        'İlk ayrım yerde olup olmamak. if yerde: bloğu içinde BEKLE/RUN, dışında ZIPLA/DUS kararını ver.',
        'Yerdeyken abs(speed.x) < 10 ise Durum.BEKLE, değilse Durum.KOS.',
        'Havadayken speed.y < 0 ise Durum.ZIPLA (yukarı gidiyor), yoksa Durum.DUS.',
      ],
      tests: [
        { ex: 'durum_sec(true, Vector2.ZERO)', eq: 'State.BEKLE' },
        { ex: 'durum_sec(true, Vector2(-5, 0))', eq: 'State.BEKLE', label: 'Çok küçük hız: hâlâ BEKLE' },
        { ex: 'durum_sec(true, Vector2(-120, 0))', eq: 'State.RUN' },
        { ex: 'durum_sec(false, Vector2(0, -300))', eq: 'State.ZIPLA' },
        { ex: 'durum_sec(false, Vector2(50, 10))', eq: 'State.DUS' },
        { ex: 'durum_sec(false, Vector2(0, 0))', eq: 'State.DUS', label: 'Havada tepe noktası (hız 0) → DUS' },
        {
          js: T => {
            const s = T.sim(Object.assign({ x: 320, y: 304 }, W_ZIPLA));
            s.run(0.1, []);
            if (T.js(s.get('state')) !== 0) return 'Yerde dururken durum BEKLE olmalı';
            s.step(['jump']);
            s.run(0.05, ['jump']);
            if (T.js(s.get('state')) !== 2)
              return 'Zıpladıktan hemen sonra durum ZIPLA olmalı, ' + T.js(s.get('state')) + ' bulundu';
            s.run(0.45, ['jump']);
            if (T.js(s.get('state')) !== 3) return 'Tepe noktasından sonra durum DUS olmalı';
            s.run(1.5, []);
            return T.js(s.get('state')) === 0 ? true : 'Yere indikten sonra durum BEKLE olmalı';
          },
          label: 'Oyunda: BEKLE → ZIPLA → DUS → BEKLE',
        },
      ],
      ozet: {
        oyun: 'Yürüme, zıplama ve sersemleme de birer durumdur. Sıra tabanlı oyunlarda turlar da böyle yazılır.',
      },
      vis: { kind: 'plat', world: W_ZIPLA.world, x: 320, y: 304, label: 'state', enumName: 'State' },
    },
    {
      id: 'kovalama',
      ch: 'm',
      title: 'Enemy AI: devriye ve kovalama',
      konu: `<p>Basit ama etkili bir düşman iki davranışı birleştirir. Oyuncu görüş mesafesindeyse <b>kovalar</b>, değilse iki nokta arasında <b>devriye</b> gezer.</p>
<pre>if enemy.distance_to(player) &lt;= SIGHT_RANGE:
    return enemy.direction_to(player) * SPEED</pre>
<p>Devriye için hedef noktaların bir listesini ve sıradaki noktanın indeksini tutarsın. Noktaya yeterince yaklaşınca (tam eşitlik float'larda neredeyse hiç olmaz, o yüzden "4 pikselden yakın") indeksi bir artırırsın. Listenin sonuna gelince <code>%</code> ile başa dön:</p>
<pre>target_index = (target_index + 1) % patrol.size()</pre>`,
      gorev: `<p><code>enemy_velocity(enemy: Vector2, player: Vector2) -> Vector2</code>: oyuncu <code>SIGHT_RANGE</code> içindeyse ona doğru <code>SPEED</code> büyüklüğünde hız döndür. Değilse önce <code>patrol[target_index]</code>'e 4 pikselden yakın mısın bak, yakınsan <code>target_index</code>'i sıradakine geçir. Sonra o noktaya doğru <code>SPEED</code> ile git. Önizlemede oyuncuyu yaklaştırıp uzaklaştır.</p>`,
      starter: C(`
    extends Node

    const SIGHT_RANGE = 160.0
    const SPEED = 90.0
    var patrol = [Vector2(120, 180), Vector2(520, 180)]
    var target_index = 0

    func enemy_velocity(enemy: Vector2, player: Vector2) -> Vector2:
        # 1) oyuncu SIGHT_RANGE içindeyse ona doğru SPEED ile git
        # 2) değilse: patrol[target_index]'e 4 pikselden yakınsan target_index'i ilerlet
        #    sonra patrol[target_index]'e doğru SPEED ile git
        return Vector2.ZERO
  `),
      cozum: C(`
    extends Node

    const SIGHT_RANGE = 160.0
    const SPEED = 90.0
    var patrol = [Vector2(120, 180), Vector2(520, 180)]
    var target_index = 0

    func enemy_velocity(enemy: Vector2, player: Vector2) -> Vector2:
        if enemy.distance_to(player) <= SIGHT_RANGE:
            return enemy.direction_to(player) * SPEED
        if enemy.distance_to(patrol[target_index]) < 4.0:
            target_index = (target_index + 1) % patrol.size()
        return enemy.direction_to(patrol[target_index]) * SPEED
  `),
      hints: [
        'Kovalama: if enemy.distance_to(player) <= SIGHT_RANGE: return enemy.direction_to(player) * SPEED.',
        'Devriye noktası: var point = patrol[target_index]. Ona 4 pikselden yakınsan target_index’i ilerlet. Hangi noktaya gideceğine ilerlettikten sonra karar ver.',
        'target_index = (target_index + 1) % patrol.size(), sonra return enemy.direction_to(patrol[target_index]) * SPEED.',
      ],
      tests: [
        {
          ex: 'enemy_velocity(Vector2(100, 100), Vector2(200, 100))',
          eq: 'Vector2(90, 0)',
          label: 'Yakındaki oyuncuyu kovalar',
        },
        {
          ex: 'enemy_velocity(Vector2(0, 0), Vector2(0, 150))',
          eq: 'Vector2(0, 90)',
          label: 'Görüş sınırına yakın oyuncuyu kovalar',
        },
        {
          ex: 'enemy_velocity(Vector2(320, 180), Vector2(600, 20))',
          eq: 'Vector2(-90, 0)',
          label: 'Uzak oyuncu: ilk devriye noktasına gider',
        },
        {
          run: 'var v = enemy_velocity(Vector2(121, 180), Vector2(600, 20))\nreturn [target_index, v]',
          eq: '[1, Vector2(90, 0)]',
          label: 'Noktaya varınca sıradakine döner',
        },
        {
          run: 'target_index = 1\nenemy_velocity(Vector2(518, 180), Vector2(0, 0))\nreturn target_index',
          eq: '0',
          label: 'Son noktadan sonra başa döner',
        },
      ],
      ozet: {
        oyun: 'Gizlilik oyunlarındaki nöbetçiler, platform oyunlarında yürüyüp dönen yaratıklar, kule savunmasında rota takip eden birimler. Sonraki adım görüş açısı (dot ile) ve duvar arkasını görmemek (ışın testi).',
      },
      vis: { kind: 'chase' },
    },
    {
      id: 'zindan',
      ch: 'm',
      title: 'Procedural zindan: sarhoş yürüyüşü',
      konu: `<p>Procedural üretimde harita elle değil kodla oluşturulur. En basit ve şaşırtıcı derecede iyi sonuç veren yöntemlerden biri <b>sarhoş yürüyüşüdür</b>: her yer duvarla başlar, ortadan bir "kazıcı" rastgele yönlere adım atar ve bastığı yeri zemin yapar.</p>
<pre>var DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]
var d = DIRECTIONS[randi() % 4]   # rastgele yön
x = clamp(x + d.x, 1, width - 2)  # kenara çıkma</pre>
<p>Kazıcı hep yürüdüğü için oluşan bütün zemin <b>birbirine bağlıdır</b>: ulaşılamayan oda olmaz. <code>seed(number)</code> rastgele üreticiyi sabitler. Aynı tohum her zaman aynı haritayı üretir (paylaşılabilir seviyeler, tekrar oynanabilir testler).</p>`,
      gorev: `<p><code>dungeon(width: int, height: int, step: int) -> Array</code>: <code>height</code> satır × <code>width</code> sütunluk, hepsi <code>1</code> (duvar) olan bir grid kur. Ortadan (<code>width / 2</code>, <code>height / 2</code>) başla, orayı <code>0</code> yap. <code>step</code> kez rastgele bir yöne yürü, kenar satır/sütunlara çıkma (1..gen-2, 1..yuk-2) ve bastığın yeri <code>0</code> yap.</p>`,
      starter: C(`
    extends Node

    func dungeon(width: int, height: int, step: int) -> Array:
        var map = []
        # 1) height satır, her satırda width tane 1 (duvar)
        # 2) ortadan başla: x = width / 2, y = height / 2 ; orayı 0 yap
        # 3) step kez: rastgele yön (randi() % 4), bir adım at,
        #    clamp ile kenarlardan uzak dur, bastığın yeri 0 yap
        return map
  `),
      cozum: C(`
    extends Node

    func dungeon(width: int, height: int, step: int) -> Array:
        var map = []
        for y in height:
            var row = []
            for x in width:
                row.append(1)
            map.append(row)
        var x = width / 2
        var y = height / 2
        map[y][x] = 0
        var DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]
        for i in step:
            var d = DIRECTIONS[randi() % 4]
            x = clamp(x + d.x, 1, width - 2)
            y = clamp(y + d.y, 1, height - 2)
            map[y][x] = 0
        return map
  `),
      hints: [
        "Önce iç içe iki for ile grid'i kur: her satır için yeni bir dizi oluştur, width kez 1 ekle, satırı haritaya ekle.",
        'Konumu iki int’te tut: var x = width / 2, var y = height / 2. Yön için Vector2i dizisinden DIRECTIONS[randi() % 4] seç.',
        'Her adımda x = clamp(x + d.x, 1, width - 2), y = clamp(y + d.y, 1, height - 2), sonra map[y][x] = 0.',
      ],
      tests: [
        {
          js: T => {
            const m = T.js(T.val('dungeon(40, 24, 600)'));
            if (!Array.isArray(m) || m.length !== 24)
              return 'Harita 24 satır olmalı, ' + (Array.isArray(m) ? m.length : '?') + ' bulundu';
            for (const r of m) if (!Array.isArray(r) || r.length !== 40) return 'Her satır 40 hücre olmalı';
            return true;
          },
          label: 'Boyutlar: 24 satır × 40 sütun',
        },
        {
          js: T => {
            const m = T.js(T.val('dungeon(40, 24, 600)'));
            if (m.length !== 24) return 'Boyut yanlış';
            for (let x = 0; x < 40; x++) if (m[0][x] !== 1 || m[23][x] !== 1) return 'Üst/alt kenar duvar (1) olmalı';
            for (let y = 0; y < 24; y++) if (m[y][0] !== 1 || m[y][39] !== 1) return 'Sol/sağ kenar duvar (1) olmalı';
            return true;
          },
          label: 'Kenarlar hep duvar',
        },
        {
          js: T => {
            const m = T.js(T.val('dungeon(40, 24, 600)'));
            if (m.length !== 24) return 'Boyut yanlış';
            if (m[12][20] !== 0) return 'Başlangıç noktası (20, 12) zemin (0) olmalı';
            const n = m.flat().filter(v => v === 0).length;
            return n >= 60 && n <= 601 ? true : 'Zemin sayısı ' + n + ', 600 adımda 60–600 arası bekleniyordu';
          },
          label: 'Ortadan kazılmış, makul miktarda zemin',
        },
        {
          js: T => {
            const m = T.js(T.val('dungeon(40, 24, 600)'));
            if (m.length !== 24) return 'Boyut yanlış';
            const floor = [];
            m.forEach((r, y) =>
              r.forEach((v, x) => {
                if (v === 0) floor.push(x + ',' + y);
              }),
            );
            const reach = reachJS(m, [20, 12]);
            return reach.size === floor.length
              ? true
              : 'Bazı zemin hücreleri birbirine bağlı değil (' +
                  floor.length +
                  ' zeminin ' +
                  reach.size +
                  ' tanesine ulaşılıyor)';
          },
          label: 'Bütün zemin birbirine bağlı',
        },
        {
          run: 'seed(1)\nvar a = dungeon(30, 20, 300)\nseed(2)\nvar b = dungeon(30, 20, 300)\nreturn a != b',
          eq: 'true',
          label: 'Farklı tohum → farklı harita',
        },
        {
          run: 'seed(9)\nvar a = dungeon(30, 20, 300)\nseed(9)\nvar b = dungeon(30, 20, 300)\nreturn a == b',
          eq: 'true',
          label: 'Aynı tohum → aynı harita',
        },
      ],
      ozet: {
        oyun: 'Roguelike zindanlar (Spelunky, Enter the Gungeon tarzı), mağara sistemleri, her oyunda farklı harita. Üstüne oda yerleştirme, düşman/sandık serpiştirme ve BFS ile en uzak noktaya çıkış koyma eklenir.',
      },
      vis: { kind: 'dungeon', fn: 'dungeon' },
    },
    {
      id: 'sinyal',
      ch: 'm',
      title: "Signal'ler: can sistemi",
      konu: `<p><b>Signal</b>, bir nesnenin "bir şey oldu" diye duyurmasıdır. Dinleyenler kim olduğunu bilmeden tepki verir. Bu sayede can sistemi, can barını ya da ses sistemini tanımak zorunda kalmaz.</p>
<pre>signal health_changed(new_health)
signal died

func _ready():
    health_changed.connect(func(c): print("can: ", c))

func get_hit():
    health -= 10
    health_changed.emit(health)   # bütün dinleyiciler çalışır</pre>
<p><code>connect</code> bir fonksiyonu signal'e bağlar, <code>emit</code> signal'i yayar ve parametreleri dinleyicilere iletir. Önemli bir ayrıntı: "öldü" gibi signal'ler <b>bir kez</b> yayılmalı. Ölmüş birine vurmak ikinci bir ölüm efekti tetiklememeli.</p>`,
      gorev: `<p><code>take_damage(amount: int)</code>: zaten ölüyse (can 0) hiçbir şey yapma. Değilse canı azalt (0'ın altına inmesin), <code>health_changed</code>'i yeni canla yay, can 0 olduysa <code>died</code>'i yay.<br><code>heal(amount: int)</code>: canı artır (<code>MAX_HEALTH</code>'i geçmesin) ve <code>health_changed</code> yay. Önizlemedeki can barı senin signal'lerini dinliyor.</p>`,
      starter: C(`
    extends Node

    signal health_changed(new_health)
    signal died

    const MAX_HEALTH = 100
    var health = MAX_HEALTH

    func take_damage(amount: int):
        # zaten öldüysen çık; canı azalt (min 0)
        # health_changed'i yay; can 0 olduysa died'i yay
        pass

    func heal(amount: int):
        # canı artır (MAX_HEALTH'i geçmesin) ve health_changed yay
        pass
  `),
      cozum: C(`
    extends Node

    signal health_changed(new_health)
    signal died

    const MAX_HEALTH = 100
    var health = MAX_HEALTH

    func take_damage(amount: int):
        if health <= 0:
            return
        health = max(health - amount, 0)
        health_changed.emit(health)
        if health == 0:
            died.emit()

    func heal(amount: int):
        health = min(health + amount, MAX_HEALTH)
        health_changed.emit(health)
  `),
      hints: [
        'take_damage’in ilk satırı: if health <= 0: return. Bu "ölüye vurma" durumunu baştan keser.',
        'can = max(can - miktar, 0), ardından health_changed.emit(health). Sonra health == 0 ise died.emit().',
        'heal: health = min(health + amount, MAX_HEALTH), sonra health_changed.emit(health).',
      ],
      tests: [
        {
          run: 'var log_entries = []\nhealth_changed.connect(func(c): log_entries.append(c))\ntake_damage(30)\ntake_damage(30)\nreturn log_entries',
          eq: '[70, 40]',
          label: 'Her hasarda health_changed yeni canla yayılır',
        },
        {
          run: 'var death = []\ndied.connect(func(): death.append(health))\ntake_damage(60)\ntake_damage(60)\ntake_damage(60)\nreturn [health, death]',
          eq: '[0, [0]]',
          label: 'Can 0’ın altına inmez, oldu sadece bir kez yayılır',
        },
        {
          run: 'var log_entries = []\nhealth_changed.connect(func(c): log_entries.append(c))\ntake_damage(100)\ntake_damage(5)\nreturn log_entries',
          eq: '[0]',
          label: 'Ölüyken hasar signal üretmez',
        },
        {
          run: 'var log_entries = []\nhealth_changed.connect(func(c): log_entries.append(c))\ntake_damage(50)\nheal(80)\nreturn [health, log_entries]',
          eq: '[100, [50, 100]]',
          label: 'İyileşme MAX_HEALTH’i geçmez ve signal yayar',
        },
      ],
      ozet: {
        oyun: "Can barı, hasar sayıları, screen shake, ses ve başarımlar aynı health_changed/died signal'lerine bağlanır. Godot’nun kendisi de böyle çalışır: düğmenin pressed’i, alanın body_entered’ı, Timer’ın timeout’u hep signal'dir.",
      },
      vis: { kind: 'signal' },
    },
  ];

  root.LESSON_HELPERS = { bfsJS, dijkstraJS, reachJS, pathOK, pathCost, g, vi };
})(typeof window !== 'undefined' ? window : globalThis);
