/* hard_mode_scenes.js — Temiz kod ve tasarım, Godot sahneleri bölümlerinin zor hâlleri (hard_mode.js'teki ZOR ile). */
(function (root) {
  'use strict';
  const { ZOR, D } = root.ZORYAZ;

  /* ================= TEMİZ KOD VE TASARIM ================= */
  /* ihtiyaçlı plan: NEEDS kaynağın içinde değiştirilir, sonuç plandan okunur */
  const vir = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const IHTIYAC = {
    'Boss': 'Kılıç',
    'Eşya üretme': 'Kamp kurma',
    'Peşinden gelen lav': 'Çöken zemin',
    'Karanlıkta parlayan gözler': 'Sönen fener',
    'Gizli odalar': 'Harita',
  };
  const koy = (src, ad, re, v) => {
    if (!re.test(src)) throw new root.GD.GDError('const ' + ad + ' yerinde dursun.');
    return src.replace(re, () => 'const ' + ad + ' = ' + v);
  };
  const kur = (src, soz, need) => {
    let s = koy(src, 'NEEDS', /^const[ \t]+NEEDS\b[^{\n]*\{[^}]*\}/m, JSON.stringify(need));
    if (soz) s = koy(s, 'PROMISE', /^const[ \t]+PROMISE\b[^[\n]*\[[^\]]*\]/m, JSON.stringify(soz));
    return s;
  };
  function planBak(src, l, gun, soz, need) {
    const p = soz || root.SOZ.sozVer(src),
      s = root.SOZ.planla(kur(src, soz, need), l, gun),
      al = l.filter(f => s.includes(f.name)),
      top = al.reduce((t, f) => t + f.days * 1.5, 0),
      ad = x => '"' + x + '"',
      yer = gun + ' günlük planda ';
    if (new Set(s).size !== s.length) return yer + 'aynı fikir iki kez var.';
    for (const f of l)
      if (f.must && !s.includes(f.name)) return yer + ad(f.name) + ' yok. O olmadan oyun bitmiş sayılmaz.';
    for (const f of al) if (!f.must && !p.includes(f.feel)) return yer + ad(f.name) + ' var ama söze uymuyor.';
    for (const f of al)
      if (!f.must && need[f.name] && !s.includes(need[f.name]))
        return yer + ad(f.name) + ' var ama ona gereken ' + ad(need[f.name]) + ' yok.';
    if (top > gun && al.some(f => !f.must))
      return 'Plan ' + gun + ' güne sığmalıydı, seçtiklerin ' + vir(top) + ' gün sürüyor.';
    for (const f of l)
      if (
        !f.must &&
        p.includes(f.feel) &&
        !s.includes(f.name) &&
        (!need[f.name] || s.includes(need[f.name])) &&
        top + f.days * 1.5 <= gun
      )
        return yer + ad(f.name) + ' dışarıda kalmış. Söze uyuyor, gerekeni planda, yeri de vardı.';
    return true;
  }
  const fikir = (name, days, feel) => ({ name, days, feel: feel || '', must: !feel });
  const karisik = t => {
    let z = t * 7919;
    const r = k => {
        z = (z * 48271) % 2147483647;
        return z % k;
      },
      h = Object.keys(root.SOZ.HIS),
      l = Array.from({ length: 7 + r(6) }, (_, i) =>
        r(5) ? fikir('fikir ' + (i + 1), 1 + r(6), h[r(5)]) : fikir('fikir ' + (i + 1), 1 + r(2)),
      ),
      need = {},
      sira = l.map((_, i) => i).sort((a, b) => ((a * 7 + t) % l.length) - ((b * 7 + t) % l.length) || a - b);
    sira.forEach((x, k) => {
      if (k && !l[x].must && r(3)) need[l[x].name] = l[sira[r(k)]].name;
    });
    return [l, need];
  };
  const SOZ_KOD = son => `
extends Node

# Oyun: ışığın bitmeden çöken mağaradan kaç.
# Hisler: "escape", "dark", "explore", "fight", "build"
const PROMISE = ["escape", "dark"]
const SLACK = 1.5
const NEEDS = {
	"Boss": "Kılıç",
	"Eşya üretme": "Kamp kurma",
	"Peşinden gelen lav": "Çöken zemin",
	"Karanlıkta parlayan gözler": "Sönen fener",
	"Gizli odalar": "Harita",
}

func serves(idea):
	return idea["feel"] in PROMISE
${son}`;
  ZOR('soz', {
    ad: 'Biri olmadan öbürü olmaz',
    g: `Takvime "Gizli odalar" girmiş ama "Harita" girmemiş. Oyuncu o odaları nasıl bulacak?

Bazı fikirler başka bir fikre dayanıyor. [[NEEDS]] sözlüğü bunu söylüyor: solda fikrin adı, sağda ona gereken fikrin adı var. Sözlükte adı olmayan fikre başka bir şey gerekmez.

[[plan(ideas, days)]] fonksiyonunu buna göre değiştir:

- Gereken fikir planda yoksa ona dayanan fikir de girmesin.
- Gereken fikir listede daha **sonra** gelebilir. Ona da bir şey gerekebilir.
- Söze uyan, gerekeni planda olan ve kalan günlere sığan hiçbir fikir dışarıda kalmasın.
- [[must]] olanlar yine her durumda girsin. Onlar için [[NEEDS]] sözlüğüne bakma.
- Söze uymayan fikir, başkasına gerekse bile girmesin.

Başlangıç kodunda sözlük hazır. Testler başka listeler ve başka bir [[NEEDS]] ile de deneyecek.`,
    i: [
      '"Gizli odalar" listede "Harita"dan önce geliyor. Listeyi bir kez gezersen ona sıra geldiğinde planda ne var?',
      'Plana yeni bir fikir girince, az önce elediğin bir fikrin yolu açılmış olabilir. Elediklerine yeniden bak.',
      'Listeyi kaç kez gezmen gerektiğini baştan bilmiyorsun. Durman gerektiğini son gezişte olan neyden anlarsın?',
    ],
    b: SOZ_KOD(`
func plan(ideas, days):
	var picked = []
	var total = 0.0
	for idea in ideas:
		if idea["must"]:
			picked.append(idea)
			total += idea["days"] * SLACK
	for idea in ideas:
		var cost = idea["days"] * SLACK
		if not idea["must"] and serves(idea) and total + cost <= days:
			picked.append(idea)
			total += cost
	return picked`),
    z: SOZ_KOD(`
func is_ready(idea, names):
	return not idea["name"] in NEEDS or NEEDS[idea["name"]] in names

func plan(ideas, days):
	var picked = []
	var names = []
	var total = 0.0
	for idea in ideas:
		if idea["must"]:
			picked.append(idea)
			names.append(idea["name"])
			total += idea["days"] * SLACK
	var changed = true
	while changed:
		changed = false
		for idea in ideas:
			var cost = idea["days"] * SLACK
			if idea["name"] in names or not serves(idea):
				continue
			if is_ready(idea, names) and total + cost <= days:
				picked.append(idea)
				names.append(idea["name"])
				total += cost
				changed = true
	return picked`),
    eski: l => !/günlük plan|Takvim kısalınca/.test(l),
    t: [
      [
        'Kendi sözünle dört takvim',
        T => {
          for (const g of [60, 30, 16, 9]) {
            const r = planBak(T.src, root.SOZ.FIKIR, g, null, IHTIYAC);
            if (r !== true) return r;
          }
          return true;
        },
      ],
      [
        'Gereken fikir sığmıyorsa ona dayanan da girmiyor',
        T =>
          planBak(
            T.src,
            [fikir('Bitiş', 1), fikir('Büyük harita', 9, 'explore'), fikir('Gizli geçit', 1, 'explore')],
            10,
            ['explore'],
            { 'Gizli geçit': 'Büyük harita' },
          ),
      ],
      [
        'Gereken fikir listede sonra geliyor',
        T =>
          planBak(
            T.src,
            [
              fikir('Gizli geçit', 1, 'explore'),
              fikir('Pusula', 1, 'explore'),
              fikir('Bitiş', 1),
              fikir('Harita', 2, 'explore'),
            ],
            20,
            ['explore'],
            { 'Gizli geçit': 'Pusula', 'Pusula': 'Harita' },
          ),
      ],
      [
        'Şart olan fikir gerekeni olmadan da giriyor',
        T =>
          planBak(T.src, [fikir('Son boss', 2), fikir('Kılıç', 4, 'fight'), fikir('Zindan', 2, 'dark')], 20, ['dark'], {
            'Son boss': 'Kılıç',
            'Zindan': 'Son boss',
          }),
      ],
      [
        'Bambaşka listeler',
        T => {
          for (let i = 1; i <= 30; i++) {
            const [l, need] = karisik(i),
              r = planBak(T.src, l, 8 + i, [['build'], ['dark', 'fight'], ['explore', 'escape']][i % 3], need);
            if (r !== true) return r;
          }
          return true;
        },
      ],
    ],
    oyun: 'Strateji oyunlarındaki teknoloji ağaçları da böyle çalışır: bir şeyi açmak için önce ona gereken açılmış olmalı. Oyun yaparken senin iş listen de aynı ağaca benzer.',
  });

  ZOR('erken', {
    ad: 'Silahı oyun seçsin',
    g: `Mermi bitince oyuncu boş silahla kalıyor. Oyun, ateş edebilecek silahı kendisi seçsin.

[[pick_weapon(o, weapons)]] seçilen silahın adını versin. [[weapons]] bir liste, her silah böyle bir sözlük: [[{"name": "bow", "bullet": 5, "cooldown": 0.0}]]. Oyuncunun sözlüğünde de artık elindeki silahın adı var: [[o["weapon"]]].

- Oyuncu ölü ya da sersemse [["none"]].
- Mermisi olan ve [[cooldown]] değeri 0'dan büyük olmayan silah **hazırdır**.
- Elindeki silah hazırsa değişmesin, onun adı gelsin.
- Değilse listedeki ilk hazır silah gelsin.
- Hiçbiri hazır değilse, mermisi olanlardan en az beklenecek olan gelsin. Eşitlikte listede önce olan.
- Hiçbirinde mermi yoksa [["none"]].

Kodun hiçbir yerinde [[else]] ve [[elif]] kullanma. Hiçbir satır 3 tab'dan içeride olmasın. [[fire_state]] için eski sınır, yani 2 tab, geçerli.`,
    i: [
      'Kurallar sırayla yazılmış. Her biri fonksiyondan çıkılan bir yer olabilir.',
      'Döngünün içinde de erken çıkılır. [[continue]] o silahı bırakıp sıradakine geçer.',
      'Beklenecek en kısa süreyi ararken elinde hangi iki bilgiyi tutarsın? Mermisi olmayan silah bu aramaya girmesin.',
    ],
    z: `
extends Node

func is_alive(o: Dictionary) -> bool:
	return o["health"] > 0

func fire_state(o: Dictionary) -> String:
	if not is_alive(o):
		return "dead"
	if o["stunned"]:
		return "stunned"
	if o["bullet"] <= 0:
		return "no_ammo"
	if o["cooldown"] > 0:
		return "wait"
	return "fire"

func is_ready(w: Dictionary) -> bool:
	return w["bullet"] > 0 and w["cooldown"] <= 0

func pick_weapon(o: Dictionary, weapons: Array) -> String:
	if not is_alive(o) or o["stunned"]:
		return "none"
	for w in weapons:
		if w["name"] == o["weapon"] and is_ready(w):
			return w["name"]
	for w in weapons:
		if is_ready(w):
			return w["name"]
	return soonest(weapons)

func soonest(weapons: Array) -> String:
	var best = "none"
	var shortest = INF
	for w in weapons:
		if w["bullet"] <= 0 or w["cooldown"] >= shortest:
			continue
		best = w["name"]
		shortest = w["cooldown"]
	return best`,
    t: (() => {
      const O = (w, h, s) => `{"health": ${h === undefined ? 50 : h}, "stunned": ${!!s}, "weapon": "${w}"}`,
        S = (...l) =>
          '[' + l.map(([n, b, c]) => `{"name": "${n}", "bullet": ${b}, "cooldown": ${c.toFixed(1)}}`).join(', ') + ']',
        P = (ad, o, l, b) => D(ad, `pick_weapon(${o}, ${S(...l)})`, `"${b}"`),
        iki = [
          ['bow', 5, 0],
          ['gun', 5, 0],
        ];
      return [
        P('Elindeki hazırsa değişmiyor', O('gun'), iki, 'gun'),
        P(
          'Elindeki boşsa ilk hazır silah',
          O('gun'),
          [
            ['axe', 0, 0],
            ['bow', 1, 0],
            ['gun', 0, 0],
            ['wand', 9, 0],
          ],
          'bow',
        ),
        P(
          'Elindeki bekliyorsa ilk hazır silah',
          O('gun'),
          [
            ['gun', 5, 0.2],
            ['bow', 1, 0],
            ['wand', 3, -0.5],
          ],
          'bow',
        ),
        P(
          'Hazır yoksa en az beklenecek',
          O('gun'),
          [
            ['axe', 0, 0.1],
            ['gun', 5, 0.9],
            ['bow', 2, 0.4],
            ['wand', 2, 0.6],
          ],
          'bow',
        ),
        P(
          'Beklemede eşitlik: önce gelen',
          O('gun'),
          [
            ['bow', 2, 0.4],
            ['gun', 5, 0.4],
          ],
          'bow',
        ),
        P(
          'Hiçbirinde mermi yok',
          O('gun'),
          [
            ['bow', 0, 0],
            ['gun', 0, 0.3],
          ],
          'none',
        ),
        P('Ölü oyuncu silah seçemez', O('gun', 0), iki, 'none'),
        P('Sersem oyuncu silah seçemez', O('gun', 50, 1), iki, 'none'),
        [
          'Biçim: else yok, derin satır yok',
          T => {
            const s = T.src.replace(/#.*/g, '');
            return /\b(else|elif)\b/.test(s)
              ? 'Kodda else ya da elif var.'
              : /^(\t{4}|\t* {16})/m.test(s)
                ? "Bazı satırlar 3 tab'dan içeride."
                : true;
          },
        ],
      ];
    })(),
    oyun: 'Birçok nişancı oyununda mermi bitince silah kendiliğinden değişir. Kurallar açık değilse oyuncu en kötü anda yanlış silahla kalır.',
  });

  ZOR('tipler', {
    ad: 'Bozuk kayıt',
    g: `Oyuncunun eski skorları kayıt dosyasından geliyor. Dosyada her şey karışık: kimi sayı küsuratlı gelmiş, kimi yazı olmuş, kimi bozulmuş.

[[load_scores(saved: Array) -> int]] fonksiyonunu ekle. [[scores]] içindeki eski skorları silsin, yerine [[saved]] içindeki sağlam skorları sırasıyla koysun. Kaç tanesini **atladığını** versin.

- Tam sayı olduğu gibi girer.
- [[12.0]] gibi küsuratı sıfır olan sayı 12 olarak girer. [[12.5]] atlanır.
- [["12"]] gibi içinde sadece tam sayı yazan metin 12 olarak girer. Öbür metinler atlanır.
- Eksi skor hangi biçimde gelirse gelsin atlanır.
- Başka her şey atlanır: [[null]], [[true]], liste.

Bir değerin tipini [[x is int]], [[x is float]] ve [[x is String]] ile sorarsın. [[is_valid_int()]] bir metnin tam sayı olup olmadığını söyler.`,
    i: [
      'Her değer için iki soru var: sağlam mı, sağlamsa hangi sayı? Bunu ayrı bir fonksiyona verirsen döngü kısalır.',
      'Önce tipe bak, sonra değere. Tipini bilmediğin bir şeyi sayıyla karşılaştırma.',
      'Skorlar eksi olamıyor. Bozuk değerler için ayırabileceğin bir sayı var mı?',
    ],
    z: `
extends Node

var scores: Array[int] = []

func add_score(s: int) -> void:
	scores.append(s)

func passed(threshold: int) -> Array[int]:
	return scores.filter(func(s): return s >= threshold)

func double_it() -> Array[int]:
	var result: Array[int] = []
	result.assign(scores.map(func(s): return s * 2))
	return result

func average() -> float:
	if scores.is_empty():
		return 0.0
	var total := 0
	for s in scores:
		total += s
	return float(total) / scores.size()

func to_score(x) -> int:
	if x is int:
		return x
	if x is float and x == floor(x):
		return int(x)
	if x is String and x.is_valid_int():
		return int(x)
	return -1

func load_scores(saved: Array) -> int:
	var skipped := 0
	scores.clear()
	for x in saved:
		var s := to_score(x)
		if s < 0:
			skipped += 1
		else:
			add_score(s)
	return skipped`,
    t: [
      D(
        'Küsuratı sıfır olan sayı ve metin giriyor',
        'var n = load_scores([5, 12.0, "30"])\nreturn [n, scores]',
        '[0, [5, 12, 30]]',
      ),
      D(
        'Deftere giren her şey int',
        'load_scores([12.0, "7", 3])\nreturn scores.map(func(s): return s is int)',
        '[true, true, true]',
      ),
      D('12.5 ve "12a" atlanıyor', 'var n = load_scores([12.5, "12a", "", "4.5", 8])\nreturn [n, scores]', '[4, [8]]'),
      D('null, true ve liste atlanıyor', 'var n = load_scores([null, true, [3], 9])\nreturn [n, scores]', '[3, [9]]'),
      D('Eksi skorlar atlanıyor', 'var n = load_scores([-1, -2.0, "-3", 0])\nreturn [n, scores]', '[3, [0]]'),
      D('Eski skorlar siliniyor', 'scores.assign([1, 2])\nload_scores([7])\nload_scores([8])\nreturn scores', '[8]'),
    ],
    oyun: "JSON biçiminde kaydedilen sayılar Godot'da geri okununca hep float olur. 12 yazıp kaydeden oyun 12.0 okur.",
  });

  ZOR('referans', {
    ad: 'Kayıt noktası',
    g: `Oyuncu kayıt noktasına değiyor, sonra ölüyor. Ölünce kayıttaki hâline dönmeli. Ama ikinci ölüşünde çantasında kayıttan **sonra** aldığı eşyalar da çıkıyor!

- [[save_point(player)]]: oyuncunun şu anki hâlini saklasın. Yeniden çağrılınca eski kaydın yerine geçsin.
- [[load_point(player) -> bool]]: oyuncuyu kayıttaki hâline döndürsün ve [[true]] versin. Hiç kayıt yoksa oyuncuya dokunmasın, [[false]] versin.
- Can çubuğu ve çanta ekranı aynı oyuncu sözlüğüne bakıyor. Yükleyince **o sözlüğün içi** değişsin.
- Kayıttan sonra sözlüğe eklenen yeni bilgiler, mesela [["poisoned"]], yükleyince kalkmış olsun.
- Aynı kayıt kaç kez yüklenirse yüklensin hep aynı hâli versin.`,
    i: [
      'Kaydı alırken bir kopya yeter gibi görünüyor. Yüklerken oyuncuya ne veriyorsun: kaydın kendisini mi?',
      '[[player]] değişkenine yeni bir sözlük koyarsan dışarıdaki oyuncu değişmez. Eldeki sözlüğün içini boşaltıp yeniden doldurabilirsin.',
      'Yükledikten sonra çantaya bir kılıç girsin. O kılıç hangi çantalarda görünür?',
    ],
    z: `
extends Node

const TEMPLATE = {"name": "", "health": 100, "bag": ["torch"]}

var saved = {}

func sorted_list(list: Array) -> Array:
	var copy = list.duplicate()
	copy.sort()
	return copy

func new_player(name: String) -> Dictionary:
	var o = TEMPLATE.duplicate(true)
	o["name"] = name
	return o

func give_item(player: Dictionary, item: String) -> void:
	player["bag"].append(item)

func save_point(player: Dictionary) -> void:
	saved = player.duplicate(true)

func load_point(player: Dictionary) -> bool:
	if saved.is_empty():
		return false
	var copy = saved.duplicate(true)
	player.clear()
	for key in copy:
		player[key] = copy[key]
	return true`,
    t: [
      D(
        'Can ve çanta geri geliyor',
        'var a = new_player("Ada")\ngive_item(a, "sword")\nsave_point(a)\na["health"] = 5\ngive_item(a, "key")\nvar ok = load_point(a)\nreturn [ok, a["health"], a["bag"]]',
        '[true, 100, ["torch", "sword"]]',
      ),
      D(
        'İkinci yüklemede de aynı hâl',
        'var a = new_player("Ada")\nsave_point(a)\nfor i in 3:\n\tload_point(a)\n\tgive_item(a, "sword")\n\ta["health"] -= 40\nload_point(a)\nreturn [a["health"], a["bag"]]',
        '[100, ["torch"]]',
      ),
      D(
        'Ekrandaki sözlük de değişiyor',
        'var a = new_player("Ada")\nvar screen = a\nsave_point(a)\na["health"] = 1\nload_point(a)\nscreen["name"] = "Can"\nreturn [screen["health"], a["name"]]',
        '[100, "Can"]',
      ),
      D(
        'Sonradan eklenen bilgi kalkıyor',
        'var a = new_player("Ada")\nsave_point(a)\na["poisoned"] = true\nload_point(a)\nreturn a.has("poisoned")',
        'false',
      ),
      D(
        'Yeni kayıt eskisinin yerine geçiyor',
        'var a = new_player("Ada")\nsave_point(a)\na["health"] = 60\nsave_point(a)\na["health"] = 10\nload_point(a)\nreturn a["health"]',
        '60',
      ),
      D(
        'Kayıt yoksa oyuncu aynı kalıyor',
        'var a = new_player("Ada")\na["health"] = 30\nreturn [load_point(a), a["health"], a["bag"]]',
        '[false, 30, ["torch"]]',
      ),
    ],
    oyun: 'Kayıttan yükleyince eşyanın çoğaldığı hatalara oyuncular "dupe" der. Kayıtla oyuncunun aynı listeyi paylaşması bunun sebeplerinden biridir.',
  });

  ZOR('ozellik', {
    ad: 'Seviye atlayınca büyüyen can',
    g: `Oyuncu seviye atlayınca en fazla canı da büyüsün. Lanetlenince küçülsün. Bunun için [[max_health]] değişkenini ekle. Başta [[MAX]] kadar olsun, 1'in altına hiç inmesin.

- [[health]] artık [[max_health]] değerini geçemesin. [[ratio]] da ona göre hesaplansın.
- [[max_health]] büyüyünce [[health]] de **aynı miktarda** artsın: 40/100 iken 120 olursa 60/120 olur. Ölü oyuncunun canı 0 kalsın.
- [[max_health]] küçülünce can ancak yeni sınıra sığmıyorsa azalsın.
- [[health_changed]] yine sadece can gerçekten değişince, bir kez gönderilsin.
- [[health_changed]] gönderildiği anda [[ratio]] okunursa yeni duruma göre doğru çıksın.`,
    i: [
      '[[max_health]] için de bir setter gerekiyor. O setter içinde [[health]] değiştirince ne olduğunu düşün.',
      'Büyüme miktarını bulmak için eski sınır lazım. Yenisini yazmadan önce sakla.',
      'Signal, sen [[health]] değerini yazdığın an gidiyor. Dinleyen o anda [[ratio]] okursa hangi sınırı görür?',
    ],
    z: `
extends Node

signal health_changed(old: int, new_value: int)
signal died

const MAX := 100

var max_health := MAX:
	set(value):
		var growth := maxi(value, 1) - max_health
		max_health = maxi(value, 1)
		if growth > 0 and health > 0:
			health += growth
		else:
			health = health

var health := MAX:
	set(value):
		var old := health
		health = clampi(value, 0, max_health)
		if health == old:
			return
		health_changed.emit(old, health)
		if health == 0:
			died.emit()

var ratio: float:
	get:
		return float(health) / max_health`,
    t: [
      D(
        'Sınır büyüyünce can aynı miktarda artıyor',
        'health = 40\nmax_health = 120\nreturn [health, max_health]',
        '[60, 120]',
      ),
      D('Can yeni sınırı geçemiyor', 'max_health = 150\nhealth = 999\nreturn health', '150'),
      D('Küçülünce sığmayan can azalıyor', 'health = 80\nmax_health = 50\nreturn health', '50'),
      D('Küçülünce sığan can aynı kalıyor', 'health = 30\nmax_health = 50\nreturn health', '30'),
      D('Ölü oyuncunun canı artmıyor', 'health = 0\nmax_health = 200\nreturn health', '0'),
      D('Oran yeni sınıra göre', 'max_health = 200\nhealth = 50\nreturn ratio', '0.25'),
      D('Sınır en az 1', 'max_health = -5\nreturn [max_health, health]', '[1, 1]'),
      D(
        'Can değişmezse haber yok',
        'var g = []\nhealth = 30\nhealth_changed.connect(func(e, y): g.append([e, y]))\nmax_health = 60\nhealth = 0\nmax_health = 90\nreturn g',
        '[[30, 0]]',
      ),
      D(
        'Haber bir kez gidiyor, oran o anda doğru',
        'var g = []\nhealth_changed.connect(func(e, y): g.append([e, y, ratio]))\nmax_health = 50\nmax_health = 80\nreturn g',
        '[[100, 50, 1.0], [50, 80, 1.0]]',
      ),
      D(
        'Yaralıyken büyüyünce de oran doğru',
        'var g = []\nhealth = 20\nhealth_changed.connect(func(e, y): g.append([e, y, ratio]))\nmax_health = 180\nreturn g',
        '[[20, 100, 0.55555]]',
      ),
    ],
    oyun: 'Birçok rol yapma oyununda seviye atlayınca hem can sınırı hem o anki can büyür. Sadece sınır büyüseydi çubuk birden boşalmış görünürdü.',
  });

  ZOR('kalitim', {
    ad: 'Kritik vuruş',
    g: `Demirci silahlarına kritik vuruş ekliyor. Her silahta [[attack(armor)]] fonksiyonu olsun, o vuruşun hasarını versin.

- Bir silahın her **üçüncü** vuruşu kritiktir: 3., 6., 9. vuruş. Kritik vuruş iki kat hasar verir.
- Her silah kendi vuruşlarını saysın.
- [[FireSword]] silahının 5 ateş hasarı kritikte **iki katına çıkmaz**. Sadece kılıcın hasarı iki kat olur.
- Yeni silah [[Hammer]]: adı [["Hammer"]], gücü 14. Onun her **ikinci** vuruşu kritiktir.
- [[damage(armor)]] eskisi gibi kalsın. Oyuncu dükkânda hasara bakınca vuruş sayılmasın.`,
    i: [
      'Vuruş saymak bütün silahların işi. O zaman hangi sınıfa yazılmalı?',
      '[[Hammer]] için bütün [[attack]] fonksiyonunu yeniden yazma. Silahtan silaha değişen tek şey ne?',
      '[[FireSword]] hasarının bir kısmı iki kat oluyor, bir kısmı olmuyor. Bu iki kısmı ayrı ayrı sorabilir misin?',
    ],
    z: `
extends Node

class Weapon:
	var name: String
	var power: int
	var crit_every := 3
	var hits := 0
	func _init(a: String, g: int):
		name = a
		power = g
	func bonus() -> int:
		return 0
	func damage(armor: int) -> int:
		return maxi(power - armor, 1) + bonus()
	func attack(armor: int) -> int:
		hits += 1
		if hits % crit_every == 0:
			return (damage(armor) - bonus()) * 2 + bonus()
		return damage(armor)

class Sword extends Weapon:
	func _init():
		super("Sword", 10)

class FireSword extends Sword:
	func _init():
		super()
		name = "Fire Sword"
	func bonus() -> int:
		return 5

class Bow extends Weapon:
	func _init():
		super("Bow", 6)
	func damage(_armor: int) -> int:
		return power

class Hammer extends Weapon:
	func _init():
		super("Hammer", 14)
		crit_every = 2

func total_damage(weapons: Array, armor: int) -> int:
	var t := 0
	for s in weapons:
		t += s.damage(armor)
	return t`,
    t: (() => {
      const vur = (ad, s, n, z, b) =>
        D(
          ad,
          `var w = ${s}\nvar l = []\nfor i in ${n}:\n\tl.append(w.attack(${z}))\nreturn l`,
          '[' + b.join(', ') + ']',
        );
      return [
        vur('Kılıcın 3. ve 6. vuruşu iki kat', 'Sword.new()', 6, 4, [6, 6, 12, 6, 6, 12]),
        vur('Ateş hasarı iki katına çıkmıyor', 'FireSword.new()', 3, 4, [11, 11, 17]),
        vur('Kalın zırhta da doğru', 'FireSword.new()', 3, 99, [6, 6, 7]),
        vur('Yayda zırh yine etkisiz', 'Bow.new()', 3, 100, [6, 6, 12]),
        vur('Hammer her ikinci vuruşta', 'Hammer.new()', 4, 4, [10, 20, 10, 20]),
        vur('Düz silah da vurabiliyor', 'Weapon.new("Axe", 9)', 3, 2, [7, 7, 14]),
        D(
          'Hammer bir silah, adı doğru',
          'var w = Hammer.new()\nreturn [w.name, w is Weapon, w.damage(0)]',
          '["Hammer", true, 14]',
        ),
        D(
          'Her silah kendi vuruşunu sayıyor',
          'var a = Sword.new()\nvar b = Sword.new()\na.attack(0)\na.attack(0)\nreturn [b.attack(0), a.attack(0)]',
          '[10, 20]',
        ),
        D(
          'Hasara bakmak vuruş sayılmıyor',
          'var a = FireSword.new()\nfor i in 5:\n\ta.damage(0)\ntotal_damage([a], 0)\nreturn [a.attack(0), a.attack(0), a.attack(0)]',
          '[15, 15, 25]',
        ),
      ];
    })(),
    oyun: 'Aksiyon oyunlarında "her üçüncü vuruş daha güçlü" kuralı sık görülür. Oyuncu vuruşlarını sayar, güçlü olanı kalabalığa saklar.',
  });

  ZOR('bilesen', {
    ad: 'Patlayan fıçı',
    g: `Oyuna patlayan fıçı geliyor. Kırılınca altın bırakıyor, yanındakilere de hasar veriyor. Yanında başka bir fıçı varsa o da patlıyor.

**[[Blast]]** yeni bir component:
- [[Blast.new(damage)]] ile kurulur.
- [[explode(targets)]]: listedeki her [[Health]] o kadar hasar alsın.

**[[Barrel]]** hazır parçalardan kurulsun:
- [[Barrel.new(safe)]]: canı [[health]] içinde 5, ganimeti 3 altın, patlaması 20 hasar.
- [[near]] adlı listesi başta boş. İçine yakındakilerin [[Health]] nesneleri konur. Bu liste oyun sırasında **değişebilir**, yerine başka bir liste de konabilir.
- Canı bitince altını kasaya eklensin, o an [[near]] içinde kim varsa hasar alsın.

İki fıçı birbirinin yanında olabilir. Zincir sonsuza gitmesin, her fıçı bir kez patlasın ve altını bir kez versin.`,
    i: [
      '[[Enemy]] ile [[Chest]] canı bitince ne yapıyordu? Fıçı aynı habere iki iş bağlıyor.',
      "Listeyi kurulurken signal'e verirsen o anki liste gider. Sonradan yerine başka liste konunca ne olur?",
      'İlk fıçı ikincisini, o da ilkini vuruyor. [[Health]] içindeki hangi kural bunu durduruyor?',
    ],
    z: `
extends Node

class Health:
	signal finished
	var max_value: int
	var value: int
	func _init(m: int):
		max_value = m
		value = m
	func decrease(n: int):
		if value == 0:
			return
		value = maxi(value - n, 0)
		if value == 0:
			finished.emit()
	func heal(n: int):
		if value == 0:
			return
		value = mini(value + n, max_value)

class Loot:
	var gold: int
	func _init(a: int):
		gold = a
	func give(safe: Dictionary):
		safe["gold"] += gold

class Blast:
	var damage: int
	func _init(d: int):
		damage = d
	func explode(targets: Array):
		for h in targets:
			h.decrease(damage)

class Enemy:
	var health := Health.new(30)
	var loot := Loot.new(12)
	func _init(safe: Dictionary):
		health.finished.connect(loot.give.bind(safe))

class Chest:
	var health := Health.new(1)
	var loot := Loot.new(50)
	func _init(safe: Dictionary):
		health.finished.connect(loot.give.bind(safe))

class Barrel:
	var health := Health.new(5)
	var loot := Loot.new(3)
	var blast := Blast.new(20)
	var near: Array = []
	func _init(safe: Dictionary):
		health.finished.connect(loot.give.bind(safe))
		health.finished.connect(_on_finished)
	func _on_finished():
		blast.explode(near)`,
    t: [
      D(
        'Blast listedeki herkese vuruyor',
        'var a = Health.new(10)\nvar b = Health.new(4)\nBlast.new(7).explode([a, b])\nreturn [a.value, b.value]',
        '[3, 0]',
      ),
      D(
        'Fıçı kırılınca altın ve hasar',
        'var k = {"gold": 0}\nvar f = Barrel.new(k)\nvar d = Enemy.new(k)\nf.near.append(d.health)\nf.health.decrease(4)\nvar before = [k["gold"], d.health.value]\nf.health.decrease(1)\nreturn [before, k["gold"], d.health.value]',
        '[[0, 30], 3, 10]',
      ),
      D(
        'Yanındakiler listesi değişebiliyor',
        'var k = {"gold": 0}\nvar f = Barrel.new(k)\nvar a = Health.new(50)\nvar b = Health.new(50)\nf.near = [a]\nf.near = [b]\nf.health.decrease(9)\nreturn [a.value, b.value]',
        '[50, 30]',
      ),
      D(
        'İki fıçı birbirini patlatıyor, birer kez',
        'var k = {"gold": 0}\nvar a = Barrel.new(k)\nvar b = Barrel.new(k)\nvar d = Health.new(100)\na.near = [b.health, d]\nb.near = [a.health, d]\na.health.decrease(5)\na.health.decrease(5)\nreturn [k["gold"], b.health.value, d.value]',
        '[6, 0, 60]',
      ),
      D(
        'Zincirin ucundaki sandık da kırılıyor',
        'var k = {"gold": 0}\nvar a = Barrel.new(k)\nvar b = Barrel.new(k)\nvar c = Chest.new(k)\na.near = [b.health]\nb.near = [c.health]\na.health.decrease(5)\nreturn k["gold"]',
        '56',
      ),
      D(
        'Yanı boş fıçı da altın veriyor',
        'var k = {"gold": 1}\nvar f = Barrel.new(k)\nf.health.decrease(50)\nreturn k["gold"]',
        '4',
      ),
    ],
    oyun: "Patlayan fıçılar 1993'teki Doom'dan beri var. Orada da bir fıçı yanındakini patlatır, oyuncu bütün odayı tek mermiyle temizler.",
  });

  ZOR('kaynak', {
    ad: 'Boss evreleri',
    g: `Boss'un canı azaldıkça hızlansın. Hangi canda ne kadar hızlanacağı da veride dursun, her boss'un kendi evreleri olsun.

- [[class Phase extends Resource]]: [[below]] (can oranı) ve [[speed]]. İkisi de [[float]] ve [[@export]].
- [[EnemyData]] içine [[phases]] listesi ekle, o da [[@export]] ve başta boş.
- [[Enemy]] içine [[current_speed()]] ekle. Can oranı bir evrenin [[below]] değerine eşit ya da ondan küçükse o evre **açıktır**. Açık evrelerden [[below]] değeri en küçük olanın hızını versin. Açık evre yoksa verideki normal hızı.
- [[phases]] her sırada gelebilir.
- [[elite(v)]] evreleri de alsın, her evrenin hızı **20 fazla** olsun. Eski verinin listesi ve evreleri hiç değişmesin.`,
    i: [
      'Diyelim 0.5 ve 0.25 evreleri var. Can beşte bire inince ikisi de açık. Hangisi geçerli olmalı?',
      'En küçüğü ararken şimdiye kadar bulduğun evreyi aklında tut. Daha hiç bulmadıysan ne olacak?',
      'Listenin kopyasını almak yetiyor mu? Kopya listenin içindeki [[Phase]] nesneleri kimin?',
    ],
    z: `
extends Node

class Phase extends Resource:
	@export var below: float = 0.0
	@export var speed: float = 0.0

class EnemyData extends Resource:
	@export var name: String
	@export var max_health: int = 10
	@export var speed: float = 50.0
	@export var phases: Array = []

class Enemy:
	var data: EnemyData
	var health: int
	func _init(v: EnemyData):
		data = v
		health = v.max_health
	func take_damage(n: int) -> void:
		health = maxi(health - n, 0)
	func health_ratio() -> float:
		return float(health) / data.max_health
	func current_speed() -> float:
		var best = null
		for p in data.phases:
			if health_ratio() <= p.below and (best == null or p.below < best.below):
				best = p
		return data.speed if best == null else best.speed

func make_data(name: String, health: int, speed: float) -> EnemyData:
	var v := EnemyData.new()
	v.name = name
	v.max_health = health
	v.speed = speed
	return v

func elite(v: EnemyData) -> EnemyData:
	var e = make_data("Elit " + v.name, v.max_health * 2, v.speed)
	for p in v.phases:
		var copy = Phase.new()
		copy.below = p.below
		copy.speed = p.speed + 20.0
		e.phases.append(copy)
	return e`,
    t: (() => {
      const BOSS =
        'var v = make_data("Boss", 100, 40.0)\nfor x in [[0.5, 90.0], [0.25, 160.0], [0.75, 60.0]]:\n\tvar p = Phase.new()\n\tp.below = x[0]\n\tp.speed = x[1]\n\tv.phases.append(p)\n';
      return [
        D(
          'Can azaldıkça hız değişiyor',
          BOSS +
            'var d = Enemy.new(v)\nvar l = [d.current_speed()]\nfor i in 4:\n\td.take_damage(24)\n\tl.append(d.current_speed())\nreturn l',
          '[40.0, 40.0, 60.0, 90.0, 160.0]',
        ),
        D(
          'Tam sınırda evre açılıyor',
          BOSS +
            'var d = Enemy.new(v)\nd.take_damage(50)\nvar a = d.current_speed()\nd.take_damage(25)\nreturn [a, d.current_speed()]',
          '[90.0, 160.0]',
        ),
        D(
          'Evresi olmayan düşman hep aynı hızda',
          'var d = Enemy.new(make_data("Slime", 10, 30.0))\nd.take_damage(10)\nreturn d.current_speed()',
          '30.0',
        ),
        D(
          'Elit evreleri 20 hızlı',
          BOSS +
            'var d = Enemy.new(elite(v))\nd.take_damage(110)\nvar a = d.current_speed()\nd.take_damage(80)\nreturn [a, d.current_speed()]',
          '[110.0, 180.0]',
        ),
        D(
          "Eski boss'un evreleri aynı kalıyor",
          BOSS +
            'var e = elite(v)\ne.phases[0].speed = 1.0\ne.phases.append(Phase.new())\nreturn [v.phases.size(), v.phases[0].speed, v.phases[1].speed, v.phases[2].speed]',
          '[3, 90.0, 160.0, 60.0]',
        ),
        D(
          'Her verinin listesi ayrı',
          'var a = make_data("a", 1, 1.0)\nvar b = make_data("b", 1, 1.0)\na.phases.append(Phase.new())\nreturn [a.phases.size(), b.phases.size(), a.phases[0] is Resource]',
          '[1, 0, true]',
        ),
      ];
    })(),
    oyun: "Birçok boss, canı belli bir çizginin altına inince hızlanır ya da yeni bir saldırıya geçer. Oranlar veride durursa boss'u koda dokunmadan ayarlarsın.",
  });

  /* ================= GODOT SAHNELERİ ================= */
  ZOR('agac', {
    ad: 'Silahı yere bırak',
    g: `Oyuncu silahını yere bırakabilsin, sonra geri alabilsin. Yürüyünce silah peşinden gelmesin. Sahne biraz büyüdü, oyuncunun yanında bir de [[Ground]] var:

~~~
World
├ Player            ← script'in burada
│  ├ Weapon
│  │  └ Muzzle
│  └ UI
│     └ Box
│        └ HealthLabel  (benzersiz ad)
└ Ground
~~~

- [[drop_weapon()]]: silah [[Ground]] node'unun çocuğu olsun. Haritada **durduğu yerde** kalsın. Silah zaten yerdeyse hiçbir şey olmasın.
- [[pick_up() -> bool]]: silah yerdeyse ve oyuncuya en fazla 50 piksel uzaktaysa yeniden oyuncunun çocuğu olsun, [[true]] versin. Değilse hiçbir şey değişmesin, [[false]] versin.
- Geri alınan silah, oyuncuya göre baştaki yerine dönsün.
- Namlu silahla gidiyor. [[muzzle_point()]] silah yerdeyken de namlunun yerini versin.

Parent üzerinde çağrılan [[remove_child()]] verdiğin çocuğu ağaçtan ayırır, [[add_child()]] yeni parent'ına takar. İkisi de çocuğun [[position]] değerini değiştirmez.`,
    i: [
      "[[position]] parent'a göre yerdir. Parent değişince aynı sayılar haritada başka bir yeri gösterir.",
      'Silahı taşımadan önce hangi bilgiyi saklaman gerekiyor? Taşıdıktan sonra onu nereye yazacaksın?',
      'Silah yerdeyken [[$Weapon]] artık bir şey bulamaz. Silaha ulaşmanın yerinden bağımsız bir yolu ne olabilir?',
    ],
    sahne: {
      kok: [
        'World',
        'Node2D',
        {},
        [
          [
            'Player',
            'Node2D',
            { script: '@' },
            [
              ['Weapon', 'Node2D', { position: [20, 0] }, [['Muzzle', 'Marker2D', { position: [12, -4] }]]],
              [
                'UI',
                'CanvasLayer',
                {},
                [['Box', 'VBoxContainer', {}, [['HealthLabel', 'Label', { tek: true, text: '?' }]]]],
              ],
            ],
          ],
          ['Ground', 'Node2D', { position: [0, 40] }],
        ],
      ],
    },
    z: `
extends Node2D

@onready var weapon: Node2D = $Weapon
@onready var muzzle: Marker2D = $Weapon/Muzzle
@onready var health_label: Label = %HealthLabel
@onready var ground: Node2D = $"../Ground"
@onready var hand: Vector2 = $Weapon.position

func _ready() -> void:
	show_health(100)

func show_health(c: int) -> void:
	health_label.text = "Can: %d" % c

func muzzle_point() -> Vector2:
	return muzzle.global_position

func child_total() -> int:
	return get_child_count()

func drop_weapon() -> void:
	if weapon.get_parent() == ground:
		return
	var place := weapon.global_position
	remove_child(weapon)
	ground.add_child(weapon)
	weapon.global_position = place

func pick_up() -> bool:
	if weapon.get_parent() != ground:
		return false
	if weapon.global_position.distance_to(global_position) > 50.0:
		return false
	ground.remove_child(weapon)
	add_child(weapon)
	weapon.position = hand
	return true`,
    t: [
      D(
        'Bırakılan silah Ground altında',
        'drop_weapon()\nreturn [child_total(), $"../Ground".get_child_count(), has_node("Weapon")]',
        '[1, 1, false]',
      ),
      D(
        'Haritada durduğu yerde kalıyor',
        'position = Vector2(100, 50)\ndrop_weapon()\nreturn [$"../Ground/Weapon".global_position, muzzle_point()]',
        '[Vector2(120, 50), Vector2(132, 46)]',
      ),
      D(
        'Oyuncu yürüyünce silah peşinden gelmiyor',
        'drop_weapon()\nposition = Vector2(300, 0)\nreturn muzzle_point()',
        'Vector2(32, -4)',
      ),
      D(
        'İki kez bırakmak bir şeyi bozmuyor',
        'drop_weapon()\nposition = Vector2(30, 0)\ndrop_weapon()\nreturn [$"../Ground".get_child_count(), muzzle_point()]',
        '[1, Vector2(32, -4)]',
      ),
      D(
        'Geri alınan silah elindeki yerine dönüyor',
        'drop_weapon()\nposition = Vector2(0, 30)\nvar ok = pick_up()\nreturn [ok, $Weapon.position, muzzle_point(), $"../Ground".get_child_count()]',
        '[true, Vector2(20, 0), Vector2(32, 26), 0]',
      ),
      D(
        'Uzaktaki silah alınmıyor, tam 50 alınıyor',
        'drop_weapon()\nposition = Vector2(71, 0)\nvar a = pick_up()\nposition = Vector2(70, 0)\nreturn [a, pick_up()]',
        '[false, true]',
      ),
      D(
        'Elindeyken almak false veriyor',
        'return [pick_up(), child_total(), $Weapon.position]',
        '[false, 2, Vector2(20, 0)]',
      ),
      D(
        'Bırak, al, yine bırak',
        'drop_weapon()\nposition = Vector2(40, 0)\npick_up()\ndrop_weapon()\nposition = Vector2(0, 0)\nreturn $"../Ground/Weapon".global_position',
        'Vector2(60, 0)',
      ),
    ],
    oyun: 'Hayatta kalma oyunlarında yere attığın eşya sen uzaklaşsan da orada bekler. Elindeyken seninle gezer, yerdeyken dünyanın parçasıdır.',
  });

  ZOR('yasam', {
    ad: 'Hedefin üstünden atlayan mermi',
    g: `Hızlı mermi hedefe varınca duramıyor. Bir adımda üstünden atlıyor, dönüp bir daha atlıyor, etrafında titreyip duruyor. Artık hedefi vursun.

- [[signal hit(target)]] ekle.
- Merminin bir karede gideceği yol hedefe yetiyorsa (uzaklık bu yola eşit ya da ondan kısaysa) mermi **tam hedefin yerine** gelsin, [[hit]] hedefle birlikte gönderilsin, mermi kendini silsin.
- Mermi silinmeyi beklerken [[_physics_process]] bir kez daha çalışırsa hiçbir şey olmasın. Mermi kıpırdamasın, [[hit]] ikinci kez gitmesin.
- Ömrü o karede bitiyorsa hedefe yetişse bile vurmasın.
- Hedefi başka bir mermi öldürmüş olabilir. [[queue_free()]] çağrılmış ama daha silinmemiş hedef için [[is_target_valid()]] de [[false]] versin. Mermi o zaman düz gitsin.

Bir node'un silinmeyi bekleyip beklemediğini [[is_queued_for_deletion()]] söyler.`,
    i: [
      'Mermi her karede sorgusuz bir adım atıyor. Adımı atmadan önce hangi iki uzunluğu karşılaştırabilirsin?',
      "[[queue_free()]] node'u kare bitince siler. O ana kadar [[is_instance_valid()]] ne der?",
      'Fonksiyonun başında hangi durumlarda hiç devam etmemek gerekiyor? Silinmeyi bekleyen sadece hedef olmayabilir.',
    ],
    z: `
extends Area2D

signal hit(target)

@export var speed := 200.0
@export var lifetime := 1.0
var target: Node2D
var direction := Vector2.RIGHT

func is_target_valid() -> bool:
	return is_instance_valid(target) and not target.is_queued_for_deletion()

func _physics_process(delta: float) -> void:
	if is_queued_for_deletion():
		return
	lifetime -= delta
	if lifetime <= 0.0:
		queue_free()
		return
	var step := speed * delta
	if is_target_valid():
		if global_position.distance_to(target.global_position) <= step:
			strike()
			return
		direction = global_position.direction_to(target.global_position)
	position += direction * step

func strike() -> void:
	global_position = target.global_position
	hit.emit(target)
	queue_free()

func _exit_tree() -> void:
	print("mermi gitti")`,
    t: (() => {
      const H =
          'var g = []\nhit.connect(func(t): g.append(t))\nvar d = Node2D.new()\nget_parent().add_child(d)\nd.position = Vector2(30, 0)\ntarget = d\n',
        S = '\nd.queue_free()\nreturn r';
      return [
        D(
          'Yolu yetince hedefin yerinde duruyor ve vuruyor',
          H +
            'speed = 400.0\n_physics_process(0.1)\nvar r = [position, g.size(), g.size() == 1 and g[0] == d, is_queued_for_deletion()]' +
            S,
          '[Vector2(30, 0), 1, true, true]',
        ),
        D(
          'Yolu yetmiyorsa sadece yaklaşıyor',
          H + 'speed = 200.0\n_physics_process(0.1)\nvar r = [position, g.size(), is_queued_for_deletion()]' + S,
          '[Vector2(20, 0), 0, false]',
        ),
        D(
          'Bir sonraki karede vuruyor',
          H + 'speed = 200.0\n_physics_process(0.1)\n_physics_process(0.1)\nvar r = [position, g.size()]' + S,
          '[Vector2(30, 0), 1]',
        ),
        D(
          'Yolu tam yetince de vuruyor',
          H + 'd.position = Vector2(64, 0)\nspeed = 128.0\n_physics_process(0.5)\nvar r = [position, g.size()]' + S,
          '[Vector2(64, 0), 1]',
        ),
        D(
          'Silinmeyi beklerken bir daha vurmuyor',
          H +
            'speed = 400.0\n_physics_process(0.1)\nd.position = Vector2(50, 0)\n_physics_process(0.1)\nvar r = [position, g.size()]' +
            S,
          '[Vector2(30, 0), 1]',
        ),
        D(
          'Ömrü biten mermi vurmuyor',
          H +
            'speed = 400.0\nlifetime = 0.1\n_physics_process(0.1)\nvar r = [position, g.size(), is_queued_for_deletion()]' +
            S,
          '[Vector2(0, 0), 0, true]',
        ),
        D(
          'Silinmeyi bekleyen hedefe vurmuyor',
          H +
            'd.position = Vector2(0, 30)\nspeed = 400.0\nd.queue_free()\n_physics_process(0.1)\nreturn [is_target_valid(), position, g.size()]',
          '[false, Vector2(40, 0), 0]',
        ),
      ];
    })(),
    oyun: 'Hızlı mermilerin bir karede hedefin ya da duvarın öbür yanına geçmesine "tunneling" denir. Mermi ne kadar hızlıysa ve kare sayısı ne kadar düşükse o kadar sık olur.',
  });

  ZOR('grup', {
    ad: 'Zincir şimşek',
    g: `Oyuncuya yeni bir büyü ver: şimşek bir düşmana çarpıyor, ondan yanındakine sıçrıyor, ondan da bir sonrakine.

[[chain(start, reach, max_hits, damage) -> int]] fonksiyonunu ekle. Kaç düşmanın vurulduğunu versin.

- İlk olarak [[start]] noktasına en yakın düşmana çarpsın.
- Sonra her seferinde **son vurduğu düşmana** en yakın olana sıçrasın.
- Her sıçrayış, ilk çarpma da dahil, en fazla [[reach]] piksel olsun. Tam [[reach]] uzaklık da olur. O kadar yakında kimse yoksa şimşek bitsin.
- Bir düşman aynı şimşekle iki kez vurulmasın.
- En fazla [[max_hits]] düşman vursun, her birine [[damage]] hasar versin.
- Az önce ölen düşman kare bitene kadar hâlâ grupta durur. Şimşek ona çarpmasın, onun üstünden de sıçramasın.

Bir node'un silinmeyi beklediğini [[is_queued_for_deletion()]] söyler.`,
    i: [
      '[[nearest]] fonksiyonun işin yarısını yapıyor. Ama bu sefer bazı düşmanları saymaması lazım.',
      'İki şeyi aklında tut: şimdi neredesin, kimleri vurdun? Her sıçrayışta ikisi de değişiyor.',
      'Şimşek üç sebeple bitebilir. Üçünü de say, döngün hepsinde duruyor mu?',
    ],
    z: `
extends Node2D

var score := 0

func _ready() -> void:
	for d in get_tree().get_nodes_in_group("enemy"):
		d.died.connect(_on_enemy_died)

func _on_enemy_died(points: int) -> void:
	score += points
	$Score.text = str(score)

func explosion(center: Vector2, radius: float, damage: int) -> int:
	var n := 0
	for d in get_tree().get_nodes_in_group("enemy"):
		if d.global_position.distance_to(center) <= radius:
			d.take_damage(damage)
			n += 1
	return n

func freeze_all(b: bool) -> void:
	get_tree().call_group("enemy", "freeze", b)

func nearest(p: Vector2) -> Node2D:
	return nearest_except(p, [])

func nearest_except(p: Vector2, skipped: Array) -> Node2D:
	var best: Node2D = null
	for d in get_tree().get_nodes_in_group("enemy"):
		if d in skipped or d.is_queued_for_deletion():
			continue
		if best == null or d.global_position.distance_to(p) < best.global_position.distance_to(p):
			best = d
	return best

func chain(start: Vector2, reach: float, max_hits: int, damage: int) -> int:
	var place := start
	var struck := []
	while struck.size() < max_hits:
		var d := nearest_except(place, struck)
		if d == null or d.global_position.distance_to(place) > reach:
			break
		struck.append(d)
		place = d.global_position
		d.take_damage(damage)
	return struck.size()`,
    t: (() => {
      const can = 'return [n, $Enemies/Slime.health, $Enemies/Orc.health, $Enemies/Bat.health]';
      return [
        D('Düşmandan düşmana sıçrıyor', 'var n = chain(Vector2(0, 0), 70.0, 9, 5)\n' + can, '[2, 15, 45, 20]'),
        D('Uzaktaki ilk düşmana çarpmıyor', 'var n = chain(Vector2(0, 0), 29.0, 9, 5)\n' + can, '[0, 20, 50, 20]'),
        D('Tam sınırdaki düşmana da sıçrıyor', 'var n = chain(Vector2(0, 0), 210.0, 9, 5)\n' + can, '[3, 15, 45, 15]'),
        D(
          'Başladığı yere en yakın olandan başlıyor',
          'var n = chain(Vector2(200, 0), 500.0, 1, 5)\n' + can,
          '[1, 20, 50, 15]',
        ),
        D(
          'Sıradaki, son vurduğuna en yakın olan',
          'var n = chain(Vector2(270, 0), 500.0, 2, 5)\n' + can,
          '[2, 20, 45, 15]',
        ),
        D('Sayı sınırında duruyor', 'var n = chain(Vector2(0, 0), 999.0, 2, 5)\n' + can, '[2, 15, 45, 20]'),
        D('Sıfır sıçrayışta kimse vurulmuyor', 'var n = chain(Vector2(0, 0), 999.0, 0, 5)\n' + can, '[0, 20, 50, 20]'),
        D(
          'Öldürdüğü düşmandan da sıçrıyor, puan geliyor',
          'var n = chain(Vector2(0, 0), 70.0, 9, 20)\nreturn [n, score, $Score.text, $Enemies/Orc.health]',
          '[2, 10, "10", 30]',
        ),
        D(
          'Az önce ölen düşmanın üstünden sıçramıyor',
          '$Enemies/Slime.take_damage(99)\nreturn [chain(Vector2(0, 0), 70.0, 9, 5), score, $Enemies/Orc.health]',
          '[0, 10, 50]',
        ),
      ];
    })(),
    oyun: 'Diablo serisinde ve Warcraft III\'te "Chain Lightning" büyüsü düşmandan düşmana sıçrar. Oyuncu, sürü sıkışana kadar bekleyip sonra atar.',
  });

  ZOR('bekle', {
    ad: 'Birbirine karışan sayaçlar',
    g: `Oyuncu geri sayım sürerken "yeniden başlat" düğmesine basıyor. Ekranda iki sayım birden çalışıyor: 9, 3, 8, 2...

- Sayım sürerken [[countdown(n)]] yeniden çağrılırsa eskisi dursun. Yazıyı bir daha değiştirmesin.
- [[stop_countdown()]] ekle. Sayım sürüyorsa dursun ve yazı [["İptal"]] olsun. Sayım yoksa ya da bitmişse hiçbir şey yapmasın.
- [[signal started]] ekle. Sayım sonuna varınca, [["Başla!"]] yazdığı anda bir kez gönderilsin. Durdurulan sayım göndermesin.
- Sayım sürerken [[open()]] çağrılırsa sayım dursun, sadece sandığın yazıları görünsün. "İptal" çıkmasın.`,
    i: [
      '[[await]] ile bekleyen bir fonksiyonu dışarıdan durduramazsın. Uyanınca devam edip etmeyeceğine kendisi karar vermeli.',
      'Her sayım, uyandığında "hâlâ geçerli olan ben miyim?" diye bakabilmeli. Sadece [[true]] ya da [[false]] tutarsan yeni sayım başlayınca eskisi de kendini geçerli sanar.',
      'Her yeni sayım ortak bir sayıyı bir artırsın. Eski sayım uyandığında bu sayıya bakınca ne anlar?',
    ],
    z: `
extends Node2D

signal opened(gold: int)
signal started

var busy := false
var counting := false
var ticket := 0

func open() -> void:
	if busy:
		return
	busy = true
	cancel()
	$Text.text = "Açılıyor…"
	await get_tree().create_timer(0.5).timeout
	var tw := create_tween()
	tw.tween_property($Lid, "position", Vector2(0, -20), 0.3)
	await tw.finished
	$Text.text = "+50"
	opened.emit(50)

func cancel() -> void:
	ticket += 1
	counting = false

func stop_countdown() -> void:
	if counting:
		cancel()
		$Text.text = "İptal"

func countdown(n: int) -> void:
	cancel()
	var mine := ticket
	counting = true
	for i in range(n, 0, -1):
		$Text.text = str(i)
		await get_tree().create_timer(0.2).timeout
		if mine != ticket:
			return
	counting = false
	$Text.text = "Başla!"
	started.emit()`,
    t: (() => {
      const G = 'var g = []\nstarted.connect(func(): g.append(1))\n';
      return [
        D(
          'Yeni sayım eskisini susturuyor',
          'countdown(5)\n_ilerle(0.3)\ncountdown(9)\nvar a = $Text.text\n_ilerle(0.15)\nvar b = $Text.text\n_ilerle(0.2)\nreturn [a, b, $Text.text]',
          '["9", "9", "8"]',
        ),
        D(
          'Üç kez basılsa da started bir kez',
          G +
            'countdown(3)\n_ilerle(0.1)\ncountdown(3)\n_ilerle(0.1)\ncountdown(2)\n_ilerle(0.3)\nvar before = g.size()\n_ilerle(1.0)\nreturn [before, g.size(), $Text.text]',
          '[0, 1, "Başla!"]',
        ),
        D(
          'stop_countdown sayımı durduruyor',
          G +
            'countdown(3)\n_ilerle(0.3)\nstop_countdown()\nvar a = $Text.text\n_ilerle(1.0)\nreturn [a, $Text.text, g.size()]',
          '["İptal", "İptal", 0]',
        ),
        D(
          'Durdurunca yeniden sayılabiliyor',
          G +
            'countdown(3)\n_ilerle(0.1)\nstop_countdown()\ncountdown(2)\n_ilerle(0.3)\nvar a = $Text.text\n_ilerle(0.3)\nreturn [a, $Text.text, g.size()]',
          '["1", "Başla!", 1]',
        ),
        D(
          'Sayım yokken durdurmak yazıyı değiştirmiyor',
          'stop_countdown()\nvar a = $Text.text\ncountdown(1)\n_ilerle(0.4)\nstop_countdown()\nreturn [a, $Text.text]',
          '["", "Başla!"]',
        ),
        D(
          'Sandık açılınca sayım duruyor',
          G +
            'countdown(9)\n_ilerle(0.1)\nopen()\n_ilerle(0.35)\nvar a = $Text.text\n_ilerle(1.0)\nreturn [a, $Text.text, g.size()]',
          '["Açılıyor…", "+50", 0]',
        ),
      ];
    })(),
    oyun: 'Çok oyunculu oyunların bekleme odasında herkes hazır olunca sayım başlar, biri vazgeçince durur. Eski sayım susturulmazsa maç kimse hazır değilken açılır.',
  });

  ZOR('sahneuret', {
    ad: 'Bölünen slime',
    g: `Slime ölünce ikiye bölünsün. Küçükler de ölünce bölünsün, ta ki 1 canlı kalana kadar.

- Ölen slime oyuna **2 ya da daha çok canla** girdiyse yerine iki slime gelsin. 1 canla giren bölünmesin.
- Küçüklerin her birinin canı, ölenin oyuna girerkenki canının yarısı olsun. Küsurat atılır: 5 canlıdan 2 canlı iki slime çıkar.
- Küçükler ölenin **öldüğü yerde** çıksın: biri 12 piksel solunda, öbürü 12 piksel sağında.
- Tek darbede çok hasar alan slime da aynı şekilde bölünsün.
- [[dead_count]] küçüklerin ölümünü de saysın.
- Bölünme sayıyı [[max_count]] üstüne çıkarabilir. O sırada zamanlayıcı yenisini getirmesin, sayı düşünce yine getirsin.`,
    i: [
      '[[died]] kimin öldüğünü söylemiyor. Bağlanırken bu bilgiyi de vermen gerekecek.',
      'Slime öldüğünde [[health]] 0 ya da eksi. Baştaki canı nereden öğrenirsin?',
      '[[spawn]] zaten doğru canla slime yapıyor, ölümünü de dinliyor. Küçükler için eksik kalan tek şey ne?',
    ],
    z: `
extends Node2D

const SLIME := preload("res://slime.tscn")
@export var max_count := 3
var dead_count := 0

func _ready() -> void:
	$TimerNode.timeout.connect(_on_timeout)

func spawn(health: int) -> Node2D:
	return spawn_at(health, $Point.position)

func spawn_at(health: int, place: Vector2) -> Node2D:
	var s = SLIME.instantiate()
	s.health = health
	s.position = place
	s.died.connect(_on_died.bind(s, health))
	$Enemies.add_child(s)
	return s

func _on_died(s: Node2D, full_health: int) -> void:
	dead_count += 1
	if full_health < 2:
		return
	for side in [-12, 12]:
		spawn_at(full_health / 2, s.position + Vector2(side, 0))

func start_game() -> void:
	$TimerNode.start()

func _on_timeout() -> void:
	if $Enemies.get_child_count() < max_count:
		spawn(3)`,
    eski: l => !/Ölenin yerine/.test(l),
    t: (() => {
      const L =
        '_ilerle(0.1)\nvar l = $Enemies.get_children().map(func(x): return [x.position.x, x.position.y, x.health, x.ready_health])\nl.sort_custom(func(a, b): return a[0] < b[0])\n';
      return [
        D(
          'Öldüğü yerde ikiye bölünüyor',
          'var s = spawn(4)\ns.position = Vector2(50, 70)\ns.hit(1)\ns.hit(3)\n' + L + 'return l',
          '[[38, 70, 2, 2], [62, 70, 2, 2]]',
        ),
        D(
          'Tek darbede ölen 5 canlı slime',
          'spawn(5).hit(99)\n' + L + 'return l',
          '[[188, 40, 2, 2], [212, 40, 2, 2]]',
        ),
        D(
          '1 canlı slime bölünmüyor',
          'spawn(1).hit(1)\n_ilerle(0.1)\nreturn [dead_count, $Enemies.get_child_count()]',
          '[1, 0]',
        ),
        D(
          'Yaralı slime bölünmüyor',
          'spawn(4).hit(3)\n_ilerle(0.1)\nreturn [dead_count, $Enemies.get_child_count()]',
          '[0, 1]',
        ),
        D(
          '4 canlı slime toplam 7 ölüm eder',
          'spawn(4)\nfor i in 5:\n\tfor s in $Enemies.get_children():\n\t\ts.hit(9)\n\t_ilerle(0.05)\nreturn [dead_count, $Enemies.get_child_count()]',
          '[7, 0]',
        ),
        D(
          'Sayı max_count üstündeyken yenisi gelmiyor, düşünce geliyor',
          'start_game()\n_ilerle(1.7)\n$Enemies.get_child(0).hit(9)\n_ilerle(0.6)\nvar a = $Enemies.get_child_count()\n$Enemies.get_child(3).hit(9)\n$Enemies.get_child(2).hit(9)\n_ilerle(0.6)\nreturn [a, dead_count, $Enemies.get_child_count()]',
          '[4, 3, 3]',
        ),
      ];
    })(),
    oyun: "Minecraft'ta büyük slime ölünce küçüklerine bölünür, en küçükleri bölünmez. Oyuncu büyüğe vurmadan önce etrafında yer açmayı öğrenir.",
  });

  ZOR('otoyol', {
    ad: 'Görev zinciri',
    g: `Bir görev bitince sıradaki kendiliğinden başlasın: önce slime'ları temizle, sonra ork şefini bul.

[[add_next(after, name, kind, amount)]] ekle. [[after]], bitmesi beklenen görevin adı. Öbürleri [[add_quest]] ile aynı. Görev adları hep farklı olacak.

- [[after]] görevi bitince yeni görev başlasın. O zamana kadar ilerlemesin, [[quest_count()]] onu saymasın.
- [[after]] görevi daha önce **bitmişse** yeni görev hemen başlasın.
- Aynı görevi bekleyen birden çok görev olabilir. Hepsi eklendikleri sırayla başlasın.
- Önceki görevi bitiren düşman, yeni başlayan göreve sayılmasın.
- [[signal quest_started(name)]] ekle. Her görev başlayınca bir kez gönderilsin, [[add_quest]] ile eklenenler de. Biri bitip öbürü başlarken önce [[quest_finished]], sonra [[quest_started]] gelsin.`,
    i: [
      'Artık üç tür görev var: süren, bekleyen, bitmiş. Şu an kodun sadece birini tutuyor.',
      'Biten görevin adını bir yere yazmazsan sonradan eklenen görev neyi bekleyeceğini bilemez.',
      '[[enemy_died]] içinde önce herkes ilerliyor, sonra bitenler ayrılıyor. Yeni görevi hangi anda başlatırsan aynı düşman ona sayılmaz?',
    ],
    z: `
extends Node

signal gold_changed(new_value: int)
signal quest_finished(name: String)
signal quest_started(name: String)

var gold := 0:
	set(v):
		v = maxi(v, 0)
		if v == gold:
			return
		gold = v
		gold_changed.emit(gold)

var _quests: Array[Dictionary] = []
var _waiting: Array[Dictionary] = []
var _done: Array[String] = []

func spend(n: int) -> bool:
	if gold < n:
		return false
	gold -= n
	return true

func add_quest(name: String, kind: String, amount: int) -> void:
	_quests.append({"name": name, "kind": kind, "remaining": amount})
	quest_started.emit(name)

func add_next(after: String, name: String, kind: String, amount: int) -> void:
	if after in _done:
		add_quest(name, kind, amount)
		return
	_waiting.append({"after": after, "name": name, "kind": kind, "amount": amount})

func enemy_died(kind: String) -> void:
	for g in _quests:
		if g["kind"] == kind:
			g["remaining"] -= 1
	var finished_ones := _quests.filter(func(g): return g["remaining"] <= 0)
	_quests = _quests.filter(func(g): return g["remaining"] > 0)
	for g in finished_ones:
		finish(g["name"])

func finish(name: String) -> void:
	_done.append(name)
	quest_finished.emit(name)
	var ready_ones := _waiting.filter(func(w): return w["after"] == name)
	_waiting = _waiting.filter(func(w): return w["after"] != name)
	for w in ready_ones:
		add_quest(w["name"], w["kind"], w["amount"])

func quest_count() -> int:
	return _quests.size()`,
    t: (() => {
      const G =
        'var g = []\nquest_started.connect(func(a): g.append("+" + a))\nquest_finished.connect(func(a): g.append("-" + a))\n';
      return [
        D(
          'Bekleyen görev ilerlemiyor, sayılmıyor',
          G + 'add_quest("a", "slime", 2)\nadd_next("a", "b", "orc", 1)\nenemy_died("orc")\nreturn [g, quest_count()]',
          '[["+a"], 1]',
        ),
        D(
          'Önceki bitince başlıyor',
          G +
            'add_quest("a", "slime", 1)\nadd_next("a", "b", "orc", 1)\nenemy_died("slime")\nvar n = quest_count()\nenemy_died("orc")\nreturn [n, g, quest_count()]',
          '[1, ["+a", "-a", "+b", "-b"], 0]',
        ),
        D(
          'Aynı düşman yeni göreve sayılmıyor',
          G +
            'add_quest("a", "slime", 1)\nadd_next("a", "b", "slime", 1)\nadd_next("b", "c", "slime", 1)\nenemy_died("slime")\nvar first = g.duplicate()\nenemy_died("slime")\nreturn [first, g, quest_count()]',
          '[["+a", "-a", "+b"], ["+a", "-a", "+b", "-b", "+c"], 1]',
        ),
        D(
          'Önceki çoktan bittiyse hemen başlıyor',
          G +
            'add_quest("a", "slime", 1)\nenemy_died("slime")\nadd_next("a", "b", "orc", 3)\nreturn [g, quest_count()]',
          '[["+a", "-a", "+b"], 1]',
        ),
        D(
          'Aynı görevi bekleyen iki görev, sırayla',
          G +
            'add_quest("a", "slime", 1)\nadd_next("a", "b", "orc", 1)\nadd_next("x", "y", "orc", 1)\nadd_next("a", "c", "bat", 1)\nenemy_died("slime")\nreturn [g, quest_count()]',
          '[["+a", "-a", "+b", "+c"], 2]',
        ),
        D(
          'Aynı anda biten iki görev',
          G +
            'add_quest("a", "slime", 1)\nadd_quest("b", "slime", 1)\nadd_next("b", "c", "slime", 2)\nenemy_died("slime")\nenemy_died("slime")\nvar n = quest_count()\nenemy_died("slime")\nreturn [n, quest_count(), g.count("+c"), g.count("-c")]',
          '[1, 0, 1, 1]',
        ),
      ];
    })(),
    oyun: 'The Witcher 3 ve Skyrim gibi oyunlarda bir görev bitince sıradaki kendiliğinden günlüğe düşer. Oyuncu bunu tek bir hikâye gibi yaşar, kodda ise birbirini bekleyen ayrı görevler vardır.',
  });

  ZOR('arayuz', {
    ad: 'İç içe menüler',
    g: `Menüye ayarlar sayfası geliyor. [[$Menu]] içinde artık [[Options]] düğmesi ve başta gizli olan [[Settings]] paneli var. Panelin içinde [[Back]] düğmesi duruyor.

- [[Options]] ayarları açsın. Ayarlar açıkken [[Resume]] ve [[Options]] gizlensin.
- Ayarlar açıkken Esc ya da [[Back]] sadece ayarları kapatsın. Düğmeler geri gelsin, menü açık kalsın, dünya dursun. Bir sonraki Esc menüyü kapatsın.
- Ayarlar açıkken başka bir kod [[menu(false)]] çağırabilir. Menü bir daha açılınca ayarlar kapalı olsun, iki düğme de görünsün.

Oyuncu ölünce de aynı menü kullanılacak. [[game_over()]] ekle:

- Menü açılsın, dünya dursun, başlıkta [["Öldün"]] yazsın, [[Resume]] görünmesin.
- Esc bu menüyü kapatmasın. Ayarlar açıksa yine sadece ayarları kapatsın, [[Resume]] yine gizli kalsın.
- [[menu(false)]] yeni oyun demek. Ondan sonra menü yine eskisi gibi çalışsın.`,
    i: [
      'Esc artık üç farklı durumda üç farklı iş yapıyor. En üstte hangisi açıksa önce ona bak.',
      'Bir düğmenin görünmesi iki bilgiye bağlı: ayarlar açık mı, oyuncu öldü mü? İkisini de bir yerde tutman gerekebilir.',
      'Düğmeleri her olayda ayrı ayrı açıp kapatırsan birini unutursun. Hepsine tek yerden karar veren bir fonksiyon neye bakardı?',
    ],
    sahne: {
      kok: [
        'Game',
        'Node',
        { script: '@' },
        [
          ['World', 'Node2D', { script: 'extends Node2D\nvar elapsed := 0.0\nfunc _process(d):\n\telapsed += d\n' }],
          [
            'Menu',
            'CanvasLayer',
            { visible: false, script: 'extends CanvasLayer\n' },
            [
              ['Resume', 'Button', { text: 'Devam' }],
              ['Title', 'Label', { text: '' }],
              ['Options', 'Button', { text: 'Ayarlar' }],
              ['Settings', 'Panel', { visible: false }, [['Back', 'Button', { text: 'Geri' }]]],
            ],
          ],
          ['HealthBar', 'ProgressBar', { value: 100 }],
        ],
      ],
    },
    z: `
extends Node

var is_dead := false

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	$World.process_mode = Node.PROCESS_MODE_PAUSABLE
	$Menu/Resume.pressed.connect(menu.bind(false))
	$Menu/Options.pressed.connect(settings.bind(true))
	$Menu/Settings/Back.pressed.connect(settings.bind(false))

func _unhandled_input(event: InputEvent) -> void:
	if not event.is_action_pressed("ui_cancel"):
		return
	if $Menu/Settings.visible:
		settings(false)
	elif not is_dead:
		menu(not $Menu.visible)

func settings(is_open: bool) -> void:
	$Menu/Settings.visible = is_open
	$Menu/Options.visible = not is_open
	$Menu/Resume.visible = not is_open and not is_dead

func menu(is_open: bool) -> void:
	if not is_open:
		is_dead = false
	$Menu.visible = is_open
	get_tree().paused = is_open
	settings(false)
	if is_open:
		$Menu/Title.text = "Duraklatıldı"

func game_over() -> void:
	is_dead = true
	menu(true)
	$Menu/Title.text = "Öldün"

func show_health(health: int, maximum: int) -> void:
	$HealthBar.max_value = maximum
	$HealthBar.value = health
	$HealthBar.modulate = Color.RED if float(health) / maximum <= 0.25 else Color.WHITE`,
    t: (() => {
      const M =
          '[$Menu.visible, $Menu/Settings.visible, $Menu/Resume.visible, $Menu/Options.visible, get_tree().paused]',
        S = '\nget_tree().paused = false\nreturn r',
        ac = '$Menu/Options.pressed.emit()\n';
      return [
        D(
          'Ayarlar açılınca düğmeler gizleniyor',
          'menu(true)\n' + ac + 'var r = ' + M + S,
          '[true, true, false, false, true]',
        ),
        D(
          'Esc önce ayarları, sonra menüyü kapatıyor',
          'menu(true)\n' +
            ac +
            '_tus("ui_cancel")\nvar a = ' +
            M +
            '\n_tus("ui_cancel")\nvar r = [a, $Menu.visible, get_tree().paused]' +
            S,
          '[[true, false, true, true, true], false, false]',
        ),
        D(
          'Back sadece ayarları kapatıyor',
          'menu(true)\n' + ac + '$Menu/Settings/Back.pressed.emit()\nvar r = ' + M + S,
          '[true, false, true, true, true]',
        ),
        D(
          'Menü yeniden açılınca ayarlar kapalı',
          'menu(true)\n' + ac + 'menu(false)\nvar a = get_tree().paused\nmenu(true)\nvar r = [a, ' + M + ']' + S,
          '[false, [true, false, true, true, true]]',
        ),
        D(
          'Ölünce Resume yok, dünya duruyor',
          'game_over()\nvar t = $World.elapsed\n_ilerle(0.2)\nvar r = [' +
            M +
            ', $Menu/Title.text, $World.elapsed == t]' +
            S,
          '[[true, false, false, true, true], "Öldün", true]',
        ),
        D(
          'Ölüyken Esc menüyü kapatmıyor',
          'game_over()\n_tus("ui_cancel")\nvar r = [' + M + ', $Menu/Title.text]' + S,
          '[[true, false, false, true, true], "Öldün"]',
        ),
        D(
          'Ölüyken ayarlardan dönünce Resume gizli',
          'game_over()\n' +
            ac +
            '_tus("ui_cancel")\nvar a = ' +
            M +
            '\n' +
            ac +
            '$Menu/Settings/Back.pressed.emit()\nvar r = [a, ' +
            M +
            ', $Menu/Title.text]' +
            S,
          '[[true, false, false, true, true], [true, false, false, true, true], "Öldün"]',
        ),
        D(
          'Yeni oyunda menü eskisi gibi',
          'game_over()\nmenu(false)\nvar a = [$Menu.visible, get_tree().paused]\n_tus("ui_cancel")\nvar b = [' +
            M +
            ', $Menu/Title.text]\n_tus("ui_cancel")\nvar r = [a, b, $Menu.visible]' +
            S,
          '[[false, false], [[true, false, true, true, true], "Duraklatıldı"], false]',
        ),
      ];
    })(),
    oyun: 'Çoğu oyunda Esc ya da geri tuşu hep en üstteki sayfayı kapatır. Ayarlardan çıkmak isterken oyunun kendisine dönmek oyuncuyu şaşırtır.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
