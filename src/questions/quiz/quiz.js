/* quiz.js — günlük görev, akıllı tekrar ve bonus yıldız soruları.
   Her ders için: c = çıktıyı tahmin et (o[0] doğru), h = hata avı (l: hatalı satır, d: düzeltilmiş satır), k = kısa kod (bonus görev).
   Hepsi test_quiz.js ile çalıştırılarak doğrulanır. */
(function (root) {
  'use strict';
  const R = b =>
    'func _ready():\n' +
    b
      .split('\n')
      .map(l => '\t' + l)
      .join('\n');
  const Q = {
    merhaba: {
      c: {
        s: R('print("Can: ", 3)\nprint(2 + 3)'),
        o: ['Can: 3\n5', 'Can: 3\n2 + 3', 'Can: , 3\n5'],
        a: 'print virgülle ayrılan değerleri arada boşluk bırakmadan yan yana yazar; 2 + 3 tırnak içinde olmadığı için hesaplanır.',
      },
      h: {
        s: 'func _ready():\n\tprint("Hazır")\n\tprint(Başla)',
        l: 3,
        d: '\tprint("Başla")',
        out: 'Hazır\nBaşla',
        a: 'Metinler tırnak içinde yazılır. Tırnaksız Başla, tanımlanmamış bir değişken adı sayılır.',
      },
      k: {
        g: '`_ready()` içinde 3, 2, 1 sayılarını ayrı satırlara, ardından `Başla!` yazdır.',
        s: 'extends Node\n\nfunc _ready():\n\tpass',
        z: 'extends Node\n\nfunc _ready():\n\tprint(3)\n\tprint(2)\n\tprint(1)\n\tprint("Başla!")',
        t: [{ out: ['3', '2', '1', 'Başla!'], label: 'Geri sayım ve Başla!' }],
      },
    },
    degisken: {
      c: {
        s: R('var health = 100\nhealth -= 30\nhealth += 5\nprint(health)'),
        o: ['75', '65', '100'],
        a: '100 - 30 = 70, sonra 70 + 5 = 75. -= ve += değişkeni yerinde günceller.',
      },
      h: {
        s: 'func heal(health, amount):\n\tvar new_value = health + amount\n\treturn health\n\nfunc _ready():\n\tprint(heal(50, 20))',
        l: 3,
        d: '\treturn new_value',
        out: '70',
        a: 'İyileşmiş can yeni değişkeninde duruyor. can döndürürsen iyileşme kaybolur.',
      },
      k: {
        g: '`func heal(health: int, amount: int, max_value: int) -> int`: canı artır ama `max_value` değerini geçmesin.',
        s: 'extends Node\n\nfunc heal(health: int, amount: int, max_value: int) -> int:\n\treturn health',
        z: 'extends Node\n\nfunc heal(health: int, amount: int, max_value: int) -> int:\n\treturn min(health + amount, max_value)',
        t: [
          { ex: 'heal(50, 20, 100)', eq: '70' },
          { ex: 'heal(90, 20, 100)', eq: '100' },
        ],
      },
    },
    intfloat: {
      c: {
        s: R('print(7 / 2)\nprint(7 / 2.0)'),
        o: ['3\n3.5', '3.5\n3.5', '4\n3.5'],
        a: 'int / int tam bölme yapar ve küsuratı atar. Taraflardan biri float olunca sonuç float olur.',
      },
      h: {
        s: 'func ratio(health, max_value):\n\treturn health / max_value\n\nfunc _ready():\n\tprint(ratio(1, 4))',
        l: 2,
        d: '\treturn float(health) / max_value',
        out: '0.25',
        a: '1 / 4 iki int olduğu için 0 çıkar ve can barı hep boş görünür. Birini float yap.',
      },
      k: {
        g: '`func bar_width(health: int, max_value: int, pixels: int) -> int`: can oranına göre barın kaç piksel dolu olacağını hesapla, `int()` ile tam sayıya çevir.',
        s: 'extends Node\n\nfunc bar_width(health: int, max_value: int, pixels: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc bar_width(health: int, max_value: int, pixels: int) -> int:\n\treturn int(float(health) / max_value * pixels)',
        t: [
          { ex: 'bar_width(50, 100, 200)', eq: '100' },
          { ex: 'bar_width(1, 4, 100)', eq: '25' },
        ],
      },
    },
    kosul: {
      c: {
        s: R(
          'var health = 30\nif health > 50:\n\tprint("iyi")\nelif health > 20:\n\tprint("yaralı")\nelif health > 10:\n\tprint("critical")',
        ),
        o: ['yaralı', 'yaralı\ncritical', 'critical'],
        a: 'if/elif içinde sadece ilk doğru olan çalışır. Sonrakilere bakılmaz.',
      },
      h: {
        s: 'func door_opens(key, locked):\n\treturn key and not locked\n\nfunc _ready():\n\tprint(door_opens(true, true))\n\tprint(door_opens(false, false))\n\tprint(door_opens(false, true))',
        l: 2,
        d: '\treturn key or not locked',
        out: 'true\ntrue\nfalse',
        a: 'Kapı, anahtar varsa ya da zaten kilitli değilse açılır. and iki şartı birden ister, or birini yeterli sayar.',
      },
      k: {
        g: '`func door(key: bool, level: int) -> String`: anahtar yoksa `"locked"`, seviye 5\'ten küçükse `"low level"`, yoksa `"open"` döndür.',
        s: 'extends Node\n\nfunc door(key: bool, level: int) -> String:\n\treturn ""',
        z: 'extends Node\n\nfunc door(key: bool, level: int) -> String:\n\tif not key:\n\t\treturn "locked"\n\telif level < 5:\n\t\treturn "low level"\n\treturn "open"',
        t: [
          { ex: 'door(false, 9)', eq: '"locked"' },
          { ex: 'door(true, 4)', eq: '"low level"' },
          { ex: 'door(true, 5)', eq: '"open"' },
        ],
      },
    },
    metin: {
      c: {
        s: R('var name = "Slime"\nprint("%s x%d" % [name, 3])'),
        o: ['Slime x3', '%s x%d', 'name x3'],
        a: '%s metinle, %d tam sayıyla sırayla doldurulur.',
      },
      h: {
        s: 'func _ready():\n\tvar score = 40\n\tvar label_text = "Puan: "\n\tlabel_text += score\n\tprint(label_text)',
        l: 4,
        d: '\tlabel_text += str(score)',
        out: 'Puan: 40',
        a: 'String ile int toplanmaz. Sayıyı önce str() ile metne çevir.',
      },
      k: {
        g: '`func duration(sec: int) -> String`: saniyeyi `"2:05"` biçiminde döndür. İpucu: `%02d` iki haneye tamamlar.',
        s: 'extends Node\n\nfunc duration(sec: int) -> String:\n\treturn ""',
        z: 'extends Node\n\nfunc duration(sec: int) -> String:\n\treturn "%d:%02d" % [sec / 60, sec % 60]',
        t: [
          { ex: 'duration(125)', eq: '"2:05"' },
          { ex: 'duration(59)', eq: '"0:59"' },
        ],
      },
    },
    dongu: {
      c: {
        s: R('var t = 0\nfor i in range(1, 4):\n\tt += i\nprint(t)'),
        o: ['6', '10', '3'],
        a: 'range(1, 4) son değeri içermez: 1 + 2 + 3 = 6.',
      },
      h: {
        s: 'func _ready():\n\tvar product = 0\n\tfor i in range(1, 5):\n\t\tproduct *= i\n\tprint(product)',
        l: 2,
        d: '\tvar product = 1',
        out: '24',
        a: "0 ile neyi çarparsan çarp 0 kalır. Toplarken 0'dan, çarparken 1'den başla.",
      },
      k: {
        g: "`func count_even(n: int) -> int`: 1'den n'e kadar (n dahil) kaç çift sayı var? Döngüyle say.",
        s: 'extends Node\n\nfunc count_even(n: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc count_even(n: int) -> int:\n\tvar s = 0\n\tfor i in range(1, n + 1):\n\t\tif i % 2 == 0:\n\t\t\ts += 1\n\treturn s',
        t: [
          { ex: 'count_even(10)', eq: '5' },
          { ex: 'count_even(1)', eq: '0' },
          { ex: 'count_even(7)', eq: '3' },
        ],
      },
    },
    while: {
      c: {
        s: R('var x = 20\nvar n = 0\nwhile x > 1:\n\tx /= 2\n\tn += 1\nprint(n)'),
        o: ['4', '5', '3'],
        a: '20 → 10 → 5 → 2 → 1. Tam bölme yüzünden 5 / 2 = 2. Döngü 4 kez döner.',
      },
      h: {
        s: 'func _ready():\n\tvar health = 10\n\tvar turn_no = 0\n\twhile health > 0:\n\t\thealth - 3\n\t\tturn_no += 1\n\tprint(turn_no)',
        l: 5,
        d: '\t\thealth -= 3',
        out: '4',
        a: 'health - 3 hesaplar ama sonucu bir yere yazmaz. can hiç azalmadığı için döngü sonsuza kadar sürer.',
      },
      k: {
        g: '`func days_needed(coins: int, target: int, earnings: int) -> int`: her gün `earnings` kadar para ekleniyor; hedefe kaç günde ulaşılır? `while` kullan.',
        s: 'extends Node\n\nfunc days_needed(coins: int, target: int, earnings: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc days_needed(coins: int, target: int, earnings: int) -> int:\n\tvar day = 0\n\twhile coins < target:\n\t\tcoins += earnings\n\t\tday += 1\n\treturn day',
        t: [
          { ex: 'days_needed(0, 100, 30)', eq: '4' },
          { ex: 'days_needed(50, 50, 5)', eq: '0' },
        ],
      },
    },
    match: {
      c: {
        s: R(
          'var weapon = "bow"\nmatch weapon:\n\t"sword", "axe":\n\t\tprint("near")\n\t"bow":\n\t\tprint("far")\n\t_:\n\t\tprint("punch")',
        ),
        o: ['far', 'far\npunch', 'near'],
        a: 'match ilk uyan dalı çalıştırır ve çıkar. Alt çizgi ise sadece hiçbiri uymazsa çalışır.',
      },
      h: {
        s: 'func price(item):\n\tmatch item:\n\t\t_:\n\t\t\treturn 0\n\t\t"potion":\n\t\t\treturn 25\n\nfunc _ready():\n\tprint(price("potion"))',
        l: 3,
        d: '\t\t"shield":',
        out: '25',
        a: '_ her şeye uyar. En üstte durursa alttaki dallara hiç sıra gelmez. Ya en sona al ya da belirli bir değer yaz.',
      },
      k: {
        g: '`func opposite(direction: String) -> String`: `"left"` ↔ `"right"`, `"up"` ↔ `"down"`; bilinmeyen yönde `""` döndür.',
        s: 'extends Node\n\nfunc opposite(direction: String) -> String:\n\treturn ""',
        z: 'extends Node\n\nfunc opposite(direction: String) -> String:\n\tmatch direction:\n\t\t"left": return "right"\n\t\t"right": return "left"\n\t\t"up": return "down"\n\t\t"down": return "up"\n\treturn ""',
        t: [
          { ex: 'opposite("left")', eq: '"right"' },
          { ex: 'opposite("down")', eq: '"up"' },
          { ex: 'opposite("forward")', eq: '""' },
        ],
      },
    },
    dizi: {
      c: {
        s: R('var d = [4, 8, 15]\nd.append(16)\nprint(d[-1], " ", d.size())'),
        o: ['16 4', '15 3', '16 3'],
        a: 'append sona ekler, boyut 4 olur. -1 son elemandır.',
      },
      h: {
        s: 'func smallest(d):\n\tvar best = 0\n\tfor x in d:\n\t\tif x < best:\n\t\t\tbest = x\n\treturn best\n\nfunc _ready():\n\tprint(smallest([7, 3, 9]))',
        l: 2,
        d: '\tvar best = d[0]',
        out: '3',
        a: "Hepsi 0'dan büyükse en hiç güncellenmez. Başlangıç değeri dizinin ilk elemanı olmalı.",
      },
      k: {
        g: '`func average(d: Array) -> float`: dizinin ortalaması; dizi boşsa `0.0`.',
        s: 'extends Node\n\nfunc average(d: Array) -> float:\n\treturn 0.0',
        z: 'extends Node\n\nfunc average(d: Array) -> float:\n\tif d.is_empty():\n\t\treturn 0.0\n\tvar t = 0.0\n\tfor x in d:\n\t\tt += x\n\treturn t / d.size()',
        t: [
          { ex: 'average([1, 2])', eq: '1.5' },
          { ex: 'average([])', eq: '0.0' },
        ],
      },
    },
    filtre: {
      c: {
        s: R('var d = [1, 2, 3, 4]\nvar s = d.filter(func(x): return x % 2 == 0)\nprint(s, " ", d.size())'),
        o: ['[2, 4] 4', '[2, 4] 2', '[1, 3] 4'],
        a: 'filter yeni bir dizi döndürür. Asıl dizi değişmez.',
      },
      h: {
        s: 'func _ready():\n\tvar healths = [10, 0, 30]\n\thealths.filter(func(c): return c > 0)\n\tprint(healths)',
        l: 3,
        d: '\thealths = healths.filter(func(c): return c > 0)',
        out: '[10, 30]',
        a: 'filter eldeki diziye dokunmaz, yeni bir dizi döndürür. Onu bir yere atamazsan süzme boşa gider.',
      },
      k: {
        g: '`func armored(damages: Array, armor: int) -> Array`: her hasardan zırhı çıkar (en az 0), sonra 0 olanları at.',
        s: 'extends Node\n\nfunc armored(damages: Array, armor: int) -> Array:\n\treturn damages',
        z: 'extends Node\n\nfunc armored(damages: Array, armor: int) -> Array:\n\treturn damages.map(func(h): return max(h - armor, 0)).filter(func(h): return h > 0)',
        t: [
          { ex: 'armored([10, 3, 7], 5)', eq: '[5, 2]' },
          { ex: 'armored([1, 2], 5)', eq: '[]' },
        ],
      },
    },
    sozluk: {
      c: {
        s: R('var e = {"potion": 2}\ne["ok"] = 5\ne["potion"] += 1\nprint(e["potion"], " ", e.size())'),
        o: ['3 2', '2 2', '3 1'],
        a: 'Yeni anahtar eklenir, var olan güncellenir: iksir 3, toplam 2 anahtar.',
      },
      h: {
        s: 'func _ready():\n\tvar env = {"ok": 3}\n\tvar potion = env["potion"]\n\tprint(potion + env["ok"])',
        l: 3,
        d: '\tvar potion = env.get("potion", 0)',
        out: '3',
        a: 'Olmayan anahtarı [] ile okursan hata alırsın. get(anahtar, varsayılan) hata vermez, varsayılanı döndürür.',
      },
      k: {
        g: '`func merge_lists(a: Dictionary, b: Dictionary) -> Dictionary`: iki envanteri birleştir; aynı eşyaların adetlerini topla.',
        s: 'extends Node\n\nfunc merge_lists(a: Dictionary, b: Dictionary) -> Dictionary:\n\treturn a',
        z: 'extends Node\n\nfunc merge_lists(a: Dictionary, b: Dictionary) -> Dictionary:\n\tfor k in b:\n\t\ta[k] = a.get(k, 0) + b[k]\n\treturn a',
        t: [
          { ex: 'merge_lists({"ok": 2}, {"ok": 3, "stone": 1})', eq: '{"ok": 5, "stone": 1}' },
          { ex: 'merge_lists({}, {"a": 1})', eq: '{"a": 1}' },
        ],
      },
    },
    sayma: {
      c: {
        s: R('var s = {}\nfor h in "abab":\n\ts[h] = s.get(h, 0) + 1\nprint(s["a"], s["b"])'),
        o: ['22', '4', '2 2'],
        a: 'Her harf ikişer kez sayılır. Ekrana yazarken print iki değeri arada boşluk olmadan yazar.',
      },
      h: {
        s: 'func _ready():\n\tvar s = {}\n\tfor d in ["slime", "bat", "slime"]:\n\t\ts[d] = s.get(d, 1) + 1\n\tprint(s["slime"])',
        l: 4,
        d: '\t\ts[d] = s.get(d, 0) + 1',
        out: '2',
        a: "Henüz görülmemiş bir şeyin sayısı 0'dır. Varsayılan 1 olursa her sayı bir fazla çıkar.",
      },
      k: {
        g: '`func duplicated(d: Array) -> bool`: dizide aynı değer birden fazla geçiyorsa `true`.',
        s: 'extends Node\n\nfunc duplicated(d: Array) -> bool:\n\treturn false',
        z: 'extends Node\n\nfunc duplicated(d: Array) -> bool:\n\tvar seen = {}\n\tfor x in d:\n\t\tif seen.has(x):\n\t\t\treturn true\n\t\tseen[x] = true\n\treturn false',
        t: [
          { ex: 'duplicated([1, 2, 1])', eq: 'true' },
          { ex: 'duplicated([1, 2, 3])', eq: 'false' },
          { ex: 'duplicated([])', eq: 'false' },
        ],
      },
    },
    vektor: {
      c: {
        s: R('var a = Vector2(3, 4)\nprint(a.length() == 5.0)\nprint(a.x * 2 == 6.0)'),
        o: ['true\ntrue', 'false\ntrue', 'true\nfalse'],
        a: "3-4-5 üçgeni: kök(9 + 16) = 5. Component'ler x ve y ile okunur.",
      },
      h: {
        s: 'func direction(my_pos, target):\n\tvar difference = my_pos - target\n\treturn difference.normalized()\n\nfunc _ready():\n\tprint(direction(Vector2(0, 0), Vector2(10, 0)) == Vector2.RIGHT)',
        l: 2,
        d: '\tvar difference = target - my_pos',
        out: 'true',
        a: 'Hedefe giden yön "hedef eksi ben"dir. Ters yazılırsa düşman oyuncudan kaçar.',
      },
      k: {
        g: '`func go(my_pos: Vector2, target: Vector2, step: float) -> Vector2`: `my_pos` noktasından `target` yönüne `step` kadar ilerleyince nereye varırsın?',
        s: 'extends Node\n\nfunc go(my_pos: Vector2, target: Vector2, step: float) -> Vector2:\n\treturn target',
        z: 'extends Node\n\nfunc go(my_pos: Vector2, target: Vector2, step: float) -> Vector2:\n\treturn my_pos + my_pos.direction_to(target) * step',
        t: [
          { ex: 'go(Vector2(0, 0), Vector2(100, 0), 10.0)', eq: 'Vector2(10, 0)' },
          { ex: 'go(Vector2(5, 5), Vector2(5, 50), 3.0)', eq: 'Vector2(5, 8)' },
        ],
      },
    },
    sinif: {
      c: {
        s: 'class Box:\n\tvar n = 0\n\tfunc increase():\n\t\tn += 1\n\nfunc _ready():\n\tvar a = Box.new()\n\tvar b = Box.new()\n\ta.increase()\n\ta.increase()\n\tprint(a.n, " ", b.n)',
        o: ['2 0', '2 2', '1 1'],
        a: 'Her nesnenin kendi değişkenleri var. O yüzden a değişince b etkilenmez.',
      },
      h: {
        s: 'class Enemy:\n\tvar health = 10\n\tfunc _init(c):\n\t\tvar health = c\n\nfunc _ready():\n\tprint(Enemy.new(50).health)',
        l: 4,
        d: '\t\thealth = c',
        out: '50',
        a: 'Başına var koyunca fonksiyon içinde yeni bir can oluşur ve nesnenin canı değişmez.',
      },
      k: {
        g: "`class Counter` yaz: `var n = 0`, `func increase()` n'i 1 artırsın, `func reset()` 0 yapsın.",
        s: 'extends Node\n\nclass Counter:\n\tvar n = 0',
        z: 'extends Node\n\nclass Counter:\n\tvar n = 0\n\tfunc increase():\n\t\tn += 1\n\tfunc reset():\n\t\tn = 0',
        t: [
          { run: 'var s = Counter.new()\ns.increase()\ns.increase()\nreturn s.n', eq: '2' },
          { run: 'var s = Counter.new()\ns.increase()\ns.reset()\nreturn s.n', eq: '0' },
        ],
      },
    },
    kabarcik: {
      c: {
        s: R(
          'var d = [3, 1, 2]\nfor i in range(2):\n\tif d[i] > d[i + 1]:\n\t\tvar g = d[i]\n\t\td[i] = d[i + 1]\n\t\td[i + 1] = g\nprint(d)',
        ),
        o: ['[1, 2, 3]', '[1, 3, 2]', '[3, 1, 2]'],
        a: 'Tek tur, en büyük elemanı sona taşır: 3 önce 1 ile, sonra 2 ile yer değiştirir.',
      },
      h: {
        s: 'func swap(d, i, j):\n\tvar g = d[i]\n\td[i] = d[j]\n\td[j] = d[i]\n\treturn d\n\nfunc _ready():\n\tprint(swap([5, 8], 0, 1))',
        l: 4,
        d: '\td[j] = g',
        out: '[8, 5]',
        a: 'd[i] çoktan üzerine yazıldı. Eski değer geçici değişken g içinde duruyor.',
      },
      k: {
        g: '`func is_sorted(d: Array) -> bool`: dizi küçükten büyüğe sıralıysa `true`.',
        s: 'extends Node\n\nfunc is_sorted(d: Array) -> bool:\n\treturn false',
        z: 'extends Node\n\nfunc is_sorted(d: Array) -> bool:\n\tfor i in range(d.size() - 1):\n\t\tif d[i] > d[i + 1]:\n\t\t\treturn false\n\treturn true',
        t: [
          { ex: 'is_sorted([1, 2, 2, 5])', eq: 'true' },
          { ex: 'is_sorted([1, 3, 2])', eq: 'false' },
          { ex: 'is_sorted([])', eq: 'true' },
        ],
      },
    },
    ikili: {
      c: {
        s: R(
          'var left = 0\nvar right = 100\nvar n = 0\nwhile right - left > 1:\n\tright = (left + right) / 2\n\tn += 1\nprint(n)',
        ),
        o: ['6', '50', '99'],
        a: "Aralık her turda yarıya iner: 50, 25, 12, 6, 3, 1. Binary search'ün hızı buradan gelir.",
      },
      h: {
        s: 'func search(d, h):\n\tvar left = 0\n\tvar right = d.size() - 1\n\twhile left < right:\n\t\tvar o = (left + right) / 2\n\t\tif d[o] == h: return o\n\t\tif d[o] < h: left = o + 1\n\t\telse: right = o - 1\n\treturn -1\n\nfunc _ready():\n\tprint(search([2, 4, 6], 6))',
        l: 4,
        d: '\twhile left <= right:',
        out: '2',
        a: 'left == right olduğunda bakılacak bir eleman daha vardır. < kullanınca o eleman atlanır.',
      },
      k: {
        g: "`func first_greater(d: Array, x: int) -> int`: sıralı dizide x'ten büyük ilk elemanın sırası; yoksa `d.size()`.",
        s: 'extends Node\n\nfunc first_greater(d: Array, x: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc first_greater(d: Array, x: int) -> int:\n\tvar left = 0\n\tvar right = d.size()\n\twhile left < right:\n\t\tvar o = (left + right) / 2\n\t\tif d[o] > x:\n\t\t\tright = o\n\t\telse:\n\t\t\tleft = o + 1\n\treturn left',
        t: [
          { ex: 'first_greater([1, 3, 5, 7], 4)', eq: '2' },
          { ex: 'first_greater([1, 3, 5], 9)', eq: '3' },
          { ex: 'first_greater([5, 6], 1)', eq: '0' },
        ],
      },
    },
    ozyineleme: {
      c: {
        s: 'func f(n):\n\tif n == 0:\n\t\treturn 0\n\treturn n + f(n - 1)\n\nfunc _ready():\n\tprint(f(4))',
        o: ['10', '4', '24'],
        a: '4 + 3 + 2 + 1 + 0 = 10. Her çağrı bir küçüğünü bekler.',
      },
      h: {
        s: 'func exponent(t, n):\n\tif n == 0:\n\t\treturn 0\n\treturn t * exponent(t, n - 1)\n\nfunc _ready():\n\tprint(exponent(2, 5))',
        l: 3,
        d: '\t\treturn 1',
        out: '32',
        a: 'En dipteki çağrı 0 döndürürse yukarıdaki bütün çarpımlar 0 olur. Burada 1 dönmeli.',
      },
      k: {
        g: "`func sum_digits(n: int) -> int`: sayının rakamlarını recursion'la topla (`n % 10` son rakam, `n / 10` kalan sayı).",
        s: 'extends Node\n\nfunc sum_digits(n: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc sum_digits(n: int) -> int:\n\tif n < 10:\n\t\treturn n\n\treturn n % 10 + sum_digits(n / 10)',
        t: [
          { ex: 'sum_digits(1234)', eq: '10' },
          { ex: 'sum_digits(7)', eq: '7' },
        ],
      },
    },
    komsu: {
      c: {
        s: R('var g = [[0, 1], [2, 3], [4, 5]]\nprint(g[2][0], " ", g.size(), " ", g[0].size())'),
        o: ['4 3 2', '1 3 2', '4 2 3'],
        a: 'g[satır][sütun]: 2. satırın 0. sütunu 4. Satır sayısı 3, sütun sayısı 2.',
      },
      h: {
        s: 'func inside(g, h):\n\tif h.x < 0 or h.y < 0:\n\t\treturn false\n\treturn h.x <= g[0].size() and h.y < g.size()\n\nfunc _ready():\n\tprint(inside([[0, 0]], Vector2i(2, 0)))',
        l: 4,
        d: '\treturn h.x < g[0].size() and h.y < g.size()',
        out: 'false',
        a: "2 sütun varsa geçerli x değerleri 0 ve 1'dir. <= bir fazlasına izin verir.",
      },
      k: {
        g: "`func count_walls(grid: Array) -> int`: grid'de kaç tane `1` var?",
        s: 'extends Node\n\nfunc count_walls(grid: Array) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc count_walls(grid: Array) -> int:\n\tvar n = 0\n\tfor row in grid:\n\t\tn += row.count(1)\n\treturn n',
        t: [
          { ex: 'count_walls([[1, 0], [1, 1]])', eq: '3' },
          { ex: 'count_walls([[0]])', eq: '0' },
        ],
      },
    },
    flood: {
      c: {
        s: R('var k = [1, 2, 3]\nvar a = k.pop_front()\nk.append(4)\nprint(a, " ", k)'),
        o: ['1 [2, 3, 4]', '3 [1, 2, 4]', '1 [1, 2, 3, 4]'],
        a: 'Kuyrukta ilk giren ilk çıkar: baştan alınır, sona eklenir.',
      },
      h: {
        s: 'func walk(connections, start):\n\tvar queue = [start]\n\tvar seen = {start: true}\n\tvar n = 0\n\twhile queue.size() > 0:\n\t\tvar h = queue.pop_front()\n\t\tn += 1\n\t\tfor k in connections[h]:\n\t\t\tif seen.has(k):\n\t\t\t\tseen[k] = true\n\t\t\t\tqueue.append(k)\n\treturn n\n\nfunc _ready():\n\tprint(walk({1: [2], 2: [1, 3], 3: [2]}, 1))',
        l: 9,
        d: '\t\t\tif not seen.has(k):',
        out: '3',
        a: 'Kuyruğa sadece daha önce görülmeyen kareler eklenir. not eksik olduğu için hiçbir yere yayılmıyor.',
      },
      k: {
        g: '`func reached(connections: Dictionary, start: int) -> int`: `start`tan başlayıp bağlantıları izleyerek kaç odaya ulaşılır (kendisi dahil)? `connections[room]` komşu odaların dizisidir.',
        s: 'extends Node\n\nfunc reached(connections: Dictionary, start: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc reached(connections: Dictionary, start: int) -> int:\n\tvar queue = [start]\n\tvar seen = {start: true}\n\twhile not queue.is_empty():\n\t\tvar h = queue.pop_front()\n\t\tfor k in connections[h]:\n\t\t\tif not seen.has(k):\n\t\t\t\tseen[k] = true\n\t\t\t\tqueue.append(k)\n\treturn seen.size()',
        t: [
          { ex: 'reached({1: [2], 2: [1, 3], 3: [2], 4: []}, 1)', eq: '3' },
          { ex: 'reached({4: []}, 4)', eq: '1' },
        ],
      },
    },
    bfs: {
      c: {
        s: R(
          'var came_from = {"C": "B", "B": "A", "A": null}\nvar path = []\nvar a = "C"\nwhile a != null:\n\tpath.append(a)\n\ta = came_from[a]\nprint(path)',
        ),
        o: ['["C", "B", "A"]', '["A", "B", "C"]', '["C", "B"]'],
        a: 'nereden zinciri hedeften geriye yürür. Doğru sıra için sonunda reverse() gerekir.',
      },
      h: {
        s: 'func path(came_from, target):\n\tvar y = []\n\tvar a = target\n\twhile a != null:\n\t\ty.append(a)\n\t\ta = came_from[target]\n\ty.reverse()\n\treturn y\n\nfunc _ready():\n\tprint(path({1: null, 2: 1, 3: 2}, 3))',
        l: 6,
        d: '\t\ta = came_from[a]',
        out: '[1, 2, 3]',
        a: 'Geriye yürürken her seferinde bulunduğun adımın nereden geldiğine bakmalısın. hedef kullanılırsa hep aynı yere dönülür.',
      },
      k: {
        g: '`func step_count(came_from: Dictionary, target: int) -> int`: `came_from` zincirinden başlangıca kaç adım var? Hedef sözlükte yoksa `-1`; başlangıcın değeri `null`.',
        s: 'extends Node\n\nfunc step_count(came_from: Dictionary, target: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc step_count(came_from: Dictionary, target: int) -> int:\n\tif not came_from.has(target):\n\t\treturn -1\n\tvar n = 0\n\tvar a = target\n\twhile came_from[a] != null:\n\t\ta = came_from[a]\n\t\tn += 1\n\treturn n',
        t: [
          { ex: 'step_count({1: null, 2: 1, 3: 2}, 3)', eq: '2' },
          { ex: 'step_count({1: null}, 1)', eq: '0' },
          { ex: 'step_count({1: null}, 9)', eq: '-1' },
        ],
      },
    },
    astar: {
      c: {
        s: R(
          'var open_list = {"grass": 1, "swamp": 5, "path": 2}\nvar best = null\nfor k in open_list:\n\tif best == null or open_list[k] < open_list[best]:\n\t\tbest = k\nprint(best)',
        ),
        o: ['grass', 'path', 'swamp'],
        a: 'Dijkstra her turda maliyeti en düşük olanı seçer.',
      },
      h: {
        s: 'func update(cost, k, new_value):\n\tif not cost.has(k) or new_value > cost[k]:\n\t\tcost[k] = new_value\n\treturn cost\n\nfunc _ready():\n\tprint(update({"a": 5}, "a", 3)["a"])',
        l: 2,
        d: '\tif not cost.has(k) or new_value < cost[k]:',
        out: '3',
        a: 'Daha ucuz bir yol bulunduğunda güncellenir; > pahalı yolu tutar.',
      },
      k: {
        g: "`func manhattan(a: Vector2i, b: Vector2i) -> int`: A*'ın tahmini olarak kullanılan yatay + dikey uzaklık.",
        s: 'extends Node\n\nfunc manhattan(a: Vector2i, b: Vector2i) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc manhattan(a: Vector2i, b: Vector2i) -> int:\n\treturn abs(a.x - b.x) + abs(a.y - b.y)',
        t: [
          { ex: 'manhattan(Vector2i(0, 0), Vector2i(3, 4))', eq: '7' },
          { ex: 'manhattan(Vector2i(5, 1), Vector2i(2, 1))', eq: '3' },
        ],
      },
    },
    yuru: {
      c: {
        s: R('var speed = 0.0\nfor i in 3:\n\tspeed = move_toward(speed, 100.0, 40.0)\nprint(speed == 100.0)'),
        o: ['true', 'false'],
        a: '0 → 40 → 80 → 100. move_toward hedefi asla aşmaz.',
      },
      h: {
        s: 'const ACCELERATION = 600.0\nvar speed = 0.0\n\nfunc frame(delta):\n\tspeed = move_toward(speed, 200.0, ACCELERATION)\n\nfunc _ready():\n\tframe(0.1)\n\tprint(int(speed))',
        l: 5,
        d: '\tspeed = move_toward(speed, 200.0, ACCELERATION * delta)',
        out: '60',
        a: 'İvme saniyeliktir. Bu yüzden delta ile çarpılmazsa karakter tek karede tam hıza çıkar.',
      },
      k: {
        g: "`func slow_down(speed: float, friction: float, delta: float) -> float`: hızı `friction * delta` kadar 0'a yaklaştır, 0'ı geçme.",
        s: 'extends Node\n\nfunc slow_down(speed: float, friction: float, delta: float) -> float:\n\treturn speed',
        z: 'extends Node\n\nfunc slow_down(speed: float, friction: float, delta: float) -> float:\n\treturn move_toward(speed, 0.0, friction * delta)',
        t: [
          { ex: 'slow_down(100.0, 500.0, 0.1)', eq: '50.0' },
          { ex: 'slow_down(-20.0, 500.0, 0.1)', eq: '0.0' },
        ],
      },
    },
    zipla: {
      c: {
        s: R('var vy = -500.0\nvar frame = 0\nwhile vy < 0:\n\tvy += 100.0\n\tframe += 1\nprint(frame)'),
        o: ['5', '6', '4'],
        a: 'Yerçekimi hızı her karede 100 artırır; -500 beş karede 0 olur ve karakter tepe noktasına varır.',
      },
      h: {
        s: 'const COYOTE = 0.1\nvar coyote = 0.0\n\nfunc step(on_ground, delta):\n\tif on_ground:\n\t\tcoyote = COYOTE\n\telse:\n\t\tcoyote += delta\n\nfunc _ready():\n\tstep(true, 0.05)\n\tstep(false, 0.05)\n\tstep(false, 0.05)\n\tprint(coyote > 0.01)',
        l: 8,
        d: '\t\tcoyote -= delta',
        out: 'false',
        a: 'Havadayken süre azalmalı. Artarsa oyuncu havada sonsuza kadar zıplayabilir.',
      },
      k: {
        g: '`func height(speed: float, gravity: float) -> float`: zıplama yüksekliği `speed² / (2 × gravity)`.',
        s: 'extends Node\n\nfunc height(speed: float, gravity: float) -> float:\n\treturn 0.0',
        z: 'extends Node\n\nfunc height(speed: float, gravity: float) -> float:\n\treturn speed * speed / (2.0 * gravity)',
        t: [
          { ex: 'height(-500.0, 1250.0)', eq: '100.0' },
          { ex: 'height(-200.0, 1000.0)', eq: '20.0' },
        ],
      },
    },
    dash: {
      c: {
        s: R(
          'var remaining = 0.25\nvar frame = 0\nwhile remaining > 0:\n\tremaining -= 0.125\n\tframe += 1\nprint(frame)',
        ),
        o: ['2', '3', '1'],
        a: 'Süre sayacı her karede delta kadar azalır; 0.25 / 0.125 = 2 kare sürer.',
      },
      h: {
        s: 'var cooldown = 0.4\nvar dash_time_left = 0.0\n\nfunc press():\n\tif cooldown >= 0:\n\t\tdash_time_left = 0.15\n\nfunc _ready():\n\tpress()\n\tprint(dash_time_left > 0)',
        l: 5,
        d: '\tif cooldown <= 0:',
        out: 'false',
        a: "Dash'i bekleme bitince yapabilmelisin. >= yazınca tam tersi olur, sadece beklerken dash atarsın.",
      },
      k: {
        g: '`func dash_distance(speed: float, duration: float) -> float` hızla süreyi çarpsın; `func can_pass(speed: float, duration: float, gap: float) -> bool` dash boşluğu geçiyor mu söylesin.',
        s: 'extends Node\n\nfunc dash_distance(speed: float, duration: float) -> float:\n\treturn 0.0\n\nfunc can_pass(speed: float, duration: float, gap: float) -> bool:\n\treturn false',
        z: 'extends Node\n\nfunc dash_distance(speed: float, duration: float) -> float:\n\treturn speed * duration\n\nfunc can_pass(speed: float, duration: float, gap: float) -> bool:\n\treturn dash_distance(speed, duration) >= gap',
        t: [
          { ex: 'dash_distance(600.0, 0.5)', eq: '300.0' },
          { ex: 'can_pass(600.0, 0.5, 200.0)', eq: 'true' },
          { ex: 'can_pass(100.0, 0.5, 200.0)', eq: 'false' },
        ],
      },
    },
    duvar: {
      c: {
        s: R(
          'var fall_speed = 400.0\nvar slide = 90.0\nprint(int(min(fall_speed, slide)))\nprint(int(min(50.0, slide)))',
        ),
        o: ['90\n50', '400\n90', '90\n90'],
        a: "min düşüş hızını tavanda tutar: hızlıysa 90'a iner, zaten yavaşsa değişmez.",
      },
      h: {
        s: 'func wall_jump(normal_x):\n\treturn Vector2(-normal_x * 260, -520)\n\nfunc _ready():\n\tprint(wall_jump(1).x > 0)',
        l: 2,
        d: '\treturn Vector2(normal_x * 260, -520)',
        out: 'true',
        a: 'Duvar normali zaten duvardan dışarı bakar. Eksi koyarsan oyuncu duvara doğru itilir.',
      },
      k: {
        g: '`func slide_speed(vy: float, on_wall: bool, limit: float) -> float`: duvardayken ve düşerken (`vy > 0`) hızı sınırla; diğer durumlarda aynen döndür.',
        s: 'extends Node\n\nfunc slide_speed(vy: float, on_wall: bool, limit: float) -> float:\n\treturn vy',
        z: 'extends Node\n\nfunc slide_speed(vy: float, on_wall: bool, limit: float) -> float:\n\tif on_wall and vy > 0:\n\t\treturn min(vy, limit)\n\treturn vy',
        t: [
          { ex: 'slide_speed(300.0, true, 90.0)', eq: '90.0' },
          { ex: 'slide_speed(-300.0, true, 90.0)', eq: '-300.0' },
          { ex: 'slide_speed(300.0, false, 90.0)', eq: '300.0' },
        ],
      },
    },
    hasar: {
      c: {
        s: 'var health = 3\nvar invincible = 0.0\n\nfunc damage():\n\tif invincible > 0:\n\t\treturn\n\thealth -= 1\n\tinvincible = 1.0\n\nfunc _ready():\n\tdamage()\n\tdamage()\n\tdamage()\n\tprint(health)',
        o: ['2', '0', '3'],
        a: 'İlk hasardan sonra i-frame başlar. Sonraki iki çağrı erken döner.',
      },
      h: {
        s: 'var health = 1\n\nfunc damage(n):\n\thealth = min(health - n, 0)\n\nfunc _ready():\n\thealth = 5\n\tdamage(2)\n\tprint(health)',
        l: 4,
        d: '\thealth = max(health - n, 0)',
        out: '3',
        a: "min küçüğü seçer, yani daha ilk vuruşta can 0 olur. 0'ın altına inmesin diye max kullan.",
      },
      k: {
        g: '`func knockback(my_x: float, source_x: float, power: float) -> float`: kaynaktan uzağa yatay hız. Kaynak sağdaysa eksi, soldaysa ya da aynı yerdeyse artı.',
        s: 'extends Node\n\nfunc knockback(my_x: float, source_x: float, power: float) -> float:\n\treturn 0.0',
        z: 'extends Node\n\nfunc knockback(my_x: float, source_x: float, power: float) -> float:\n\treturn power if my_x >= source_x else -power',
        t: [
          { ex: 'knockback(100.0, 130.0, 260.0)', eq: '-260.0' },
          { ex: 'knockback(100.0, 80.0, 260.0)', eq: '260.0' },
        ],
      },
    },
    ates: {
      c: {
        s: R(
          'var m = [1, 2, 3, 4]\nfor i in range(m.size() - 1, -1, -1):\n\tif m[i] % 2 == 0:\n\t\tm.remove_at(i)\nprint(m)',
        ),
        o: ['[1, 3]', '[1, 3, 4]', '[2, 4]'],
        a: 'Sondan başa silmek güvenlidir: silinen elemandan sonrakiler kaysa da henüz bakılmamış sıralar değişmez.',
      },
      h: {
        s: 'var bullets = [{"x": 0.0, "velocity": 500.0}]\n\nfunc frame(delta):\n\tfor m in bullets:\n\t\tm["x"] = m["velocity"] * delta\n\nfunc _ready():\n\tframe(0.5)\n\tframe(0.5)\n\tprint(int(bullets[0]["x"]))',
        l: 5,
        d: '\t\tm["x"] += m["velocity"] * delta',
        out: '500',
        a: 'Yeni konum eskisinin üstüne eklenmeli. = kullanınca mermi hep aynı yerde kalır.',
      },
      k: {
        g: '`func clean(bullets: Array) -> Array`: `"lifetime"` değeri 0 ya da altında olan mermileri at, kalanları döndür.',
        s: 'extends Node\n\nfunc clean(bullets: Array) -> Array:\n\treturn bullets',
        z: 'extends Node\n\nfunc clean(bullets: Array) -> Array:\n\treturn bullets.filter(func(m): return m["lifetime"] > 0)',
        t: [
          { ex: 'clean([{"lifetime": 1}, {"lifetime": 0}, {"lifetime": -2}]).size()', eq: '1' },
          { ex: 'clean([])', eq: '[]' },
        ],
      },
    },
    kamera: {
      c: {
        s: R('var k = 0.0\nfor i in 2:\n\tk = lerp(k, 100.0, 0.5)\nprint(int(k))'),
        o: ['75', '100', '50'],
        a: 'Her turda kalan yolun yarısı gidilir: 0 → 50 → 75. Kamera bu yüzden yumuşakça yavaşlar.',
      },
      h: {
        s: 'func limit_speed(x, width):\n\treturn clamp(x, 320, width)\n\nfunc _ready():\n\tprint(limit_speed(5000, 1600))',
        l: 2,
        d: '\treturn clamp(x, 320, width - 320)',
        out: '1280',
        a: 'Kamera merkezinden sağa yarım ekran (320) daha görünür. Sınır genişlik - 320 olmazsa seviye dışı görünür.',
      },
      k: {
        g: "`func camera_x(player_x: float, width: float) -> float`: 640 px'lik ekran için kamera merkezi; seviye dışını göstermesin (320 ile `width - 320` arası).",
        s: 'extends Node\n\nfunc camera_x(player_x: float, width: float) -> float:\n\treturn player_x',
        z: 'extends Node\n\nfunc camera_x(player_x: float, width: float) -> float:\n\treturn clamp(player_x, 320.0, width - 320.0)',
        t: [
          { ex: 'camera_x(10.0, 2000.0)', eq: '320.0' },
          { ex: 'camera_x(900.0, 2000.0)', eq: '900.0' },
          { ex: 'camera_x(1990.0, 2000.0)', eq: '1680.0' },
        ],
      },
    },
    dusman: {
      c: {
        s: 'enum State { PATROL, CHASE, ATTACK }\n\nfunc _ready():\n\tvar d = State.PATROL\n\tvar distance = 20\n\tif d == State.PATROL and distance < 100:\n\t\td = State.CHASE\n\telif d == State.CHASE and distance < 30:\n\t\td = State.ATTACK\n\tprint(d)',
        o: ['1', '2', '0'],
        a: "State machine her karede en fazla bir geçiş yapar. Enum değerleri 0'dan başlar: CHASE = 1.",
      },
      h: {
        s: 'func direction(enemy_x, player_x):\n\treturn sign(enemy_x - player_x)\n\nfunc _ready():\n\tprint(direction(100, 300))',
        l: 2,
        d: '\treturn sign(player_x - enemy_x)',
        out: '1',
        a: 'Oyuncu sağdaysa düşman sağa (+1) gitmeli: hedef eksi kendi konumu.',
      },
      k: {
        g: '`func next_state(state: String, distance: float) -> String`: `"patrol"` iken mesafe 160\'tan küçükse `"chase"`; `"chase"` iken 28\'den küçükse `"attack"`, 160 ve üstüyse `"patrol"`; yoksa aynı durum.',
        s: 'extends Node\n\nfunc next_state(state: String, distance: float) -> String:\n\treturn state',
        z: 'extends Node\n\nfunc next_state(state: String, distance: float) -> String:\n\tmatch state:\n\t\t"patrol":\n\t\t\tif distance < 160: return "chase"\n\t\t"chase":\n\t\t\tif distance < 28: return "attack"\n\t\t\tif distance >= 160: return "patrol"\n\treturn state',
        t: [
          { ex: 'next_state("patrol", 100.0)', eq: '"chase"' },
          { ex: 'next_state("chase", 10.0)', eq: '"attack"' },
          { ex: 'next_state("chase", 200.0)', eq: '"patrol"' },
          { ex: 'next_state("chase", 90.0)', eq: '"chase"' },
        ],
      },
    },
    toplama: {
      c: {
        s: R('var score = 0\nvar combo = 0\nfor i in 3:\n\tcombo += 1\n\tscore += 10 * combo\nprint(score)'),
        o: ['60', '30', '90'],
        a: '10 + 20 + 30 = 60. Kombo büyüdükçe her para daha çok kazandırır.',
      },
      h: {
        s: 'signal score_changed(p)\nvar score = 0\n\nfunc collect():\n\tscore_changed.emit(score)\n\tscore += 10\n\nfunc write(p):\n\tprint(p)\n\nfunc _ready():\n\tscore_changed.connect(write)\n\tcollect()',
        l: 5,
        l2: 6,
        d: '\tscore_changed.emit(score + 10)',
        out: '10',
        a: 'Signal puan artmadan önce gönderiliyor. Ekranda eski puan görünür. Önce puanı güncelle, sonra yay.',
      },
      k: {
        g: '`func combo_score(amount: int) -> int`: arka arkaya toplanan `amount` para için toplam puan (1. para 10, 2. para 20, 3. para 30…).',
        s: 'extends Node\n\nfunc combo_score(amount: int) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc combo_score(amount: int) -> int:\n\tvar p = 0\n\tfor i in range(1, amount + 1):\n\t\tp += 10 * i\n\treturn p',
        t: [
          { ex: 'combo_score(3)', eq: '60' },
          { ex: 'combo_score(0)', eq: '0' },
          { ex: 'combo_score(5)', eq: '150' },
        ],
      },
    },
    zindan: {
      c: {
        s: R(
          'var h = []\nfor y in 2:\n\tvar s = []\n\tfor x in 3:\n\t\ts.append(1)\n\th.append(s)\nh[1][2] = 0\nprint(h)',
        ),
        o: ['[[1, 1, 1], [1, 1, 0]]', '[[1, 1, 0], [1, 1, 0]]', '[[1, 1, 1], [0, 1, 1]]'],
        a: 'Her satır ayrı bir dizi olduğu için sadece 1. satırın 2. sütunu değişir.',
      },
      h: {
        s: 'func _ready():\n\tvar row = [1, 1]\n\tvar h = []\n\tfor y in 2:\n\t\th.append(row)\n\th[0][0] = 0\n\tprint(h)',
        l: 5,
        d: '\t\th.append(row.duplicate())',
        out: '[[0, 1], [1, 1]]',
        a: 'Aynı dizi iki kez eklenirse satırlar birbirinin kendisidir ve biri değişince hepsi değişir.',
      },
      k: {
        g: '`func overlaps(a: Array, b: Array) -> bool`: odalar `[x, y, width, height]`. İki dikdörtgen üst üste biniyorsa `true` (sadece kenar değmesi sayılmaz).',
        s: 'extends Node\n\nfunc overlaps(a: Array, b: Array) -> bool:\n\treturn false',
        z: 'extends Node\n\nfunc overlaps(a: Array, b: Array) -> bool:\n\treturn a[0] < b[0] + b[2] and a[0] + a[2] > b[0] and a[1] < b[1] + b[3] and a[1] + a[3] > b[1]',
        t: [
          { ex: 'overlaps([0, 0, 4, 4], [2, 2, 4, 4])', eq: 'true' },
          { ex: 'overlaps([0, 0, 4, 4], [4, 0, 4, 4])', eq: 'false' },
          { ex: 'overlaps([0, 0, 9, 9], [3, 3, 1, 1])', eq: 'true' },
        ],
      },
    },
    final: {
      c: {
        s: R(
          'var sv = ["#####", "#P.X#", "#####"]\nprint(sv[0].length() * 32, " ", sv.size() * 32)\nprint(sv[1].find("X"))',
        ),
        o: ['160 96\n3', '96 160\n3', '160 96\n4'],
        a: "5 sütun ve 3 satır, her tile 32 px. find ilk eşleşmenin sırasını 0'dan sayar.",
      },
      h: {
        s: 'var lock_left = 0.25\nvar speed = -260.0\n\nfunc frame(direction):\n\tif lock_left >= 0.5:\n\t\tpass\n\telse:\n\t\tspeed = direction * 200.0\n\nfunc _ready():\n\tframe(1)\n\tprint(int(speed))',
        l: 5,
        d: '\tif lock_left > 0:',
        out: '-260',
        a: "Kilit süresi bitmeden girdi knockback'i ezmemeli. Doğru şart lock_left > 0 olmalı.",
      },
      k: {
        g: "`func count_items(level: Array, tile: String) -> int`: seviye satırlarında verilen tile'dan kaç tane var?",
        s: 'extends Node\n\nfunc count_items(level: Array, tile: String) -> int:\n\treturn 0',
        z: 'extends Node\n\nfunc count_items(level: Array, tile: String) -> int:\n\tvar n = 0\n\tfor row in level:\n\t\tfor h in row:\n\t\t\tif h == tile:\n\t\t\t\tn += 1\n\treturn n',
        t: [
          { ex: 'count_items(["#C#", "CC."], "C")', eq: '3' },
          { ex: 'count_items(["###"], "E")', eq: '0' },
        ],
      },
    },
  };
  root.QUIZ = Q;
})(typeof window !== 'undefined' ? window : globalThis);
