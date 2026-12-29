/* bosses.js — bölüm sonu boss dersleri. Geçen her test boss'a hasar verir. */
(function (root) {
  'use strict';
  const B = [
    {
      id: 'boss-t',
      ch: 't',
      title: 'Boss: Koca Slime',
      boss: { ad: 'Koca Slime', tip: 'slime', renk: '#8e5bd6' },
      konu: '<p>Koca Slime çıkışı kapatmış! Canı test sayısı kadar ve <b>geçen her test ona vuruyor</b>. Kodunu istediğin kadar çalıştırabilirsin. Canı bitince düşer.</p><p>Yeni bir konu yok. Değişken, şart, döngü, yazı ve <code>match</code> kullanacaksın.</p>',
      gorev:
        '<p>Oyuncu dövüşe girmeden önce "bunu yenebilir miyim?" diye soruyor. Cevabı hesaplayan kodu yaz.</p><ul><li><code>hit(power, armor, element)</code> tek vuruşun hasarını versin. <code>"fire"</code> gücü ikiye katlar, <code>"ice"</code> yarıya indirir, başka elementler değiştirmez. Zırh bundan sonra çıkarılır. Sonuç tam sayı olsun, küsuratı at. Her vuruş en az 1 can götürür.</li><li><code>turns_to_win(health, power, armor, element)</code> slime\'ın kaç vuruşta öldüğünü versin. Slime her vuruştan sonra hâlâ yaşıyorsa <b>2 can geri kazanır</b>. Hiçbir zaman yenilemiyorsa <code>-1</code> versin.</li><li><code>report(title, health, max_value)</code> <code>"Slime: 30/120 (%25)"</code> gibi bir yazı versin. Yüzde tam sayı olsun.</li></ul>',
      starter:
        'extends Node\n\nfunc hit(power: int, armor: int, element: String) -> int:\n\treturn 0\n\nfunc turns_to_win(health: int, power: int, armor: int, element: String) -> int:\n\treturn 0\n\nfunc report(title: String, health: int, max_value: int) -> String:\n\treturn ""\n',
      cozum:
        'extends Node\n\nfunc hit(power: int, armor: int, element: String) -> int:\n\tvar strength = power * 1.0\n\tmatch element:\n\t\t"fire":\n\t\t\tstrength = power * 2.0\n\t\t"ice":\n\t\t\tstrength = power * 0.5\n\treturn max(int(strength) - armor, 1)\n\nfunc turns_to_win(health: int, power: int, armor: int, element: String) -> int:\n\tvar damage = hit(power, armor, element)\n\tif health > damage and damage <= 2:\n\t\treturn -1\n\tvar turn_no = 0\n\twhile health > 0:\n\t\thealth -= damage\n\t\tturn_no += 1\n\t\tif health > 0:\n\t\t\thealth += 2\n\treturn turn_no\n\nfunc report(title: String, health: int, max_value: int) -> String:\n\tvar percent = int(float(health) / max_value * 100)\n\treturn "%s: %d/%d (%%%d)" % [title, health, max_value, percent]\n',
      hints: [
        "Dövüşü kâğıtta oyna. Slime'ın 10 canı var, vuruşun 4. Her turdan sonra canı kaç oluyor?",
        'Vuruş 2 can götürüyor, slime 2 can topluyor. Döngü bu durumda ne zaman biter? Buna döngüden önce bak. Ama ilk vuruşta ölen slime can toplayamaz.',
        'Yüzdeyi bulurken iki tam sayıyı bölersen küsurat kaybolur. Birini <code>float()</code> içine al. Yazıda <code>%</code> işareti görünsün istiyorsan <code>%%</code> yaz.',
      ],
      tests: [
        { ex: 'hit(20, 5, "earth")', eq: '15' },
        { ex: 'hit(20, 5, "fire")', eq: '35' },
        { ex: 'hit(15, 5, "ice")', eq: '2' },
        { ex: 'hit(3, 10, "earth")', eq: '1' },
        { ex: 'turns_to_win(100, 30, 5, "earth")', eq: '5' },
        { ex: 'turns_to_win(50, 15, 5, "ice")', eq: '-1' },
        { ex: 'turns_to_win(2, 15, 5, "ice")', eq: '1' },
        { ex: 'report("Slime", 30, 120)', eq: '"Slime: 30/120 (%25)"' },
        { ex: 'report("Bat", 1, 3)', eq: '"Bat: 1/3 (%33)"' },
      ],
      ozet: {
        oyun: 'Bir RPG\'de "bu ejderhayı kaç vuruşta keserim?" sorusunu cevaplayan ekran bu fonksiyonları kullanır. Can yenileyen bir düşmanda hasarın düşükse dövüş hiç bitmez, bunu oyuncuya önceden göstermek iyi olur.',
      },
    },
    {
      id: 'boss-k',
      ch: 'k',
      title: 'Boss: Sandık Canavarı',
      boss: { ad: 'Sandık Canavarı', tip: 'sandik', renk: '#b8752c' },
      konu: '<p>Sandığa benziyor ama ısırıyor! Bu boss\'u dizi, sözlük, sayma ve sıralama ile yeneceksin.</p><p>Eşyalar sözlük olarak geliyor: <code>{"name": "Kılıç", "kind": "weapon", "value": 50}</code></p>',
      gorev:
        '<p>Canavarın karnı eşya dolu. Çıkmadan önce üç soruya cevap ver:</p><ul><li><b>Ne alayım?</b> <code>pick(items, slots)</code> çantana alacağın eşyaların adlarını versin. <code>slots</code> kadar yerin var. En değerlileri al, ama <b>aynı türden en çok iki tane</b>. En değerli olan başta dursun. Değerler eşitse listede önce gelen önde olsun.</li><li><b>Kapıdan nasıl geçeyim?</b> Kapıcı <code>price</code> altınlık eşya istiyor, para üstü vermiyor. <code>fewest_to_pay(items, price)</code> en az kaç eşya vereceğini söylesin. Hepsi bile yetmiyorsa <code>-1</code>.</li><li><b>Tarif için ne eksik?</b> Tarif <code>{"weapon": 2, "key": 1}</code> gibi geliyor. <code>missing(items, recipe)</code> eksik türleri ve kaçar tane lazım olduğunu versin. Tamam olan türler listede olmasın.</li></ul><p><code>items</code> dizisi başka yerlerde de kullanılıyor, sırası bozulmasın.</p>',
      starter:
        'extends Node\n\nfunc pick(items: Array, slots: int) -> Array:\n\treturn ["?"]\n\nfunc fewest_to_pay(items: Array, price: int) -> int:\n\treturn -2\n\nfunc missing(items: Array, recipe: Dictionary) -> Dictionary:\n\treturn {"?": 0}\n',
      cozum:
        'extends Node\n\nfunc by_value(items: Array) -> Array:\n\tvar rest = items.duplicate()\n\tvar result = []\n\twhile not rest.is_empty():\n\t\tvar best = 0\n\t\tfor i in rest.size():\n\t\t\tif rest[i]["value"] > rest[best]["value"]:\n\t\t\t\tbest = i\n\t\tresult.append(rest.pop_at(best))\n\treturn result\n\nfunc pick(items: Array, slots: int) -> Array:\n\tvar names = []\n\tvar taken = {}\n\tfor e in by_value(items):\n\t\tvar kind = e["kind"]\n\t\tif names.size() < slots and taken.get(kind, 0) < 2:\n\t\t\tnames.append(e["name"])\n\t\t\ttaken[kind] = taken.get(kind, 0) + 1\n\treturn names\n\nfunc fewest_to_pay(items: Array, price: int) -> int:\n\tvar paid = 0\n\tvar count = 0\n\tfor e in by_value(items):\n\t\tif paid >= price:\n\t\t\tbreak\n\t\tpaid += e["value"]\n\t\tcount += 1\n\treturn count if paid >= price else -1\n\nfunc missing(items: Array, recipe: Dictionary) -> Dictionary:\n\tvar have = {}\n\tfor e in items:\n\t\thave[e["kind"]] = have.get(e["kind"], 0) + 1\n\tvar result = {}\n\tfor kind in recipe:\n\t\tvar need = recipe[kind] - have.get(kind, 0)\n\t\tif need > 0:\n\t\t\tresult[kind] = need\n\treturn result\n',
      hints: [
        'İlk iki soru aynı listeyle başlıyor. Eşyalar hangi sırada dursa ikisi de kolaylaşır? Bunu bir kez yaz, ikisinde de kullan.',
        'Seçerken her türden kaç tane aldığını da tutman lazım. Bunu hangi derste yaptın? Eksikleri bulurken de aynısı lazım, ama bu sefer elindekileri sayacaksın.',
        'Gelen diziyi sıralama, önce <code>duplicate()</code> ile kopyasını al. Az eşyayla ödemek için en pahalıdan başla, para yetince dur.',
      ],
      tests: (() => {
        const E =
            '[{"name": "Kılıç", "kind": "weapon", "value": 50}, {"name": "İksir", "kind": "consumable", "value": 10}, {"name": "Yay", "kind": "weapon", "value": 70}, {"name": "Balta", "kind": "weapon", "value": 60}, {"name": "Yüzük", "kind": "ring", "value": 40}]',
          B =
            '[{"name": "Taş", "kind": "a", "value": 5}, {"name": "Ok", "kind": "b", "value": 5}, {"name": "Elmas", "kind": "c", "value": 9}]';
        return [
          { ex: 'pick(' + E + ', 2)', eq: '["Yay", "Balta"]', label: '2 yer varsa en değerli iki eşya' },
          {
            ex: 'pick(' + E + ', 3)',
            eq: '["Yay", "Balta", "Yüzük"]',
            label: 'Üçüncü silah alınmaz, sıradaki eşya alınır',
          },
          { ex: 'pick(' + B + ', 3)', eq: '["Elmas", "Taş", "Ok"]', label: 'Eşit değerde listede önce gelen önde' },
          { ex: 'fewest_to_pay(' + E + ', 120)', eq: '2', label: '120 altın → 2 eşya' },
          {
            ex: '[fewest_to_pay(' + E + ', 230), fewest_to_pay(' + E + ', 231), fewest_to_pay(' + E + ', 0)]',
            eq: '[5, -1, 0]',
            label: '230 altın için hepsi, 231 için yetmiyor, 0 için hiçbiri',
          },
          {
            ex: 'missing(' + E + ', {"weapon": 2, "consumable": 3, "key": 1})',
            eq: '{"consumable": 2, "key": 1}',
            label: 'Eksikler: 2 consumable, 1 key',
          },
          {
            run:
              'var e = ' +
              E +
              '\npick(e, 2)\nfewest_to_pay(e, 100)\nreturn [e.size(), e[0]["name"], e[1]["name"], e[2]["name"]]',
            eq: '[5, "Kılıç", "İksir", "Yay"]',
            label: 'Gelen dizinin sırası bozulmaz',
          },
        ];
      })(),
      ozet: {
        oyun: 'Zelda\'daki yemek tarifi ekranı <code>missing</code> gibi çalışır: elindekileri sayar, eksik olanı gösterir. Çantası dolan oyuncuya "neyi bırakayım?" önerisi vermek için de <code>pick</code> kullanabilirsin.',
      },
    },
    {
      id: 'boss-a',
      ch: 'a',
      title: 'Boss: Labirent Golemi',
      boss: { ad: 'Labirent Golemi', tip: 'golem', renk: '#6f8791' },
      konu: "<p>Golem seni bir labirentin ortasına bıraktı! Çıkmak için yol bulmayı ve flood fill'i kullanacaksın.</p><p>Haritada <code>0</code> boş kare, <code>1</code> duvar. Dört yöne yürüyebilirsin.</p>",
      gorev:
        '<ul><li><code>func distance(grid: Array, start: Vector2i, target: Vector2i) -&gt; int</code>: en kısa yol <b>kaç adım</b>? Yol yoksa <code>-1</code>.</li><li><code>func region_count(grid: Array) -&gt; int</code>: birbirine bağlı olmayan kaç boş bölge var?</li><li><code>func nearest_chest(grid: Array, start: Vector2i, chests: Array) -&gt; int</code>: yürüyerek en yakın sandık dizide kaçıncı sırada? Hiçbirine ulaşılamıyorsa <code>-1</code>. İkisi aynı uzaklıktaysa ilki.</li></ul>',
      starter:
        'extends Node\nconst DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]\n\nfunc distance(grid: Array, start: Vector2i, target: Vector2i) -> int:\n\treturn -2\n\nfunc region_count(grid: Array) -> int:\n\treturn -2\n\nfunc nearest_chest(grid: Array, start: Vector2i, chests: Array) -> int:\n\treturn -2\n',
      cozum:
        'extends Node\nconst DIRECTIONS = [Vector2i.RIGHT, Vector2i.LEFT, Vector2i.DOWN, Vector2i.UP]\n\nfunc is_empty_slot(grid: Array, h: Vector2i) -> bool:\n\treturn h.y >= 0 and h.y < grid.size() and h.x >= 0 and h.x < grid[0].size() and grid[h.y][h.x] == 0\n\nfunc distances(grid: Array, start: Vector2i) -> Dictionary:\n\tvar far = {start: 0}\n\tvar queue = [start]\n\twhile not queue.is_empty():\n\t\tvar h = queue.pop_front()\n\t\tfor direction in DIRECTIONS:\n\t\t\tvar k = h + direction\n\t\t\tif is_empty_slot(grid, k) and not far.has(k):\n\t\t\t\tfar[k] = far[h] + 1\n\t\t\t\tqueue.append(k)\n\treturn far\n\nfunc distance(grid: Array, start: Vector2i, target: Vector2i) -> int:\n\treturn distances(grid, start).get(target, -1)\n\nfunc region_count(grid: Array) -> int:\n\tvar seen = {}\n\tvar n = 0\n\tfor y in grid.size():\n\t\tfor x in grid[0].size():\n\t\t\tvar h = Vector2i(x, y)\n\t\t\tif is_empty_slot(grid, h) and not seen.has(h):\n\t\t\t\tn += 1\n\t\t\t\tfor k in distances(grid, h):\n\t\t\t\t\tseen[k] = true\n\treturn n\n\nfunc nearest_chest(grid: Array, start: Vector2i, chests: Array) -> int:\n\tvar far = distances(grid, start)\n\tvar best = -1\n\tfor i in chests.size():\n\t\tvar s = chests[i]\n\t\tif far.has(s) and (best == -1 or far[s] < far[chests[best]]):\n\t\t\tbest = i\n\treturn best\n',
      hints: [
        'Üçü için de tek bir yardımcı fonksiyon yeter. Bir kareden BFS ile yayılsın, ulaştığı her karenin kaç adım uzakta olduğunu bir sözlükte versin.',
        'Yeni bir kare bulunca <code>far[k] = far[h] + 1</code>. <code>distance</code> için bu sözlükten <code>.get(target, -1)</code> oku.',
        'Bölgeleri saymak için görülmemiş her boş kareden yayıl ve sayacı artır. Ulaştığın kareleri görüldü say.',
      ],
      tests: (() => {
        const G = '[[0, 1, 0], [0, 1, 0], [0, 0, 0]]',
          D = '[[0, 1, 0], [1, 1, 0], [0, 1, 0]]';
        return [
          { ex: 'distance(' + G + ', Vector2i(0, 0), Vector2i(2, 0))', eq: '6', label: 'Duvarın etrafından 6 adım' },
          { ex: 'distance(' + G + ', Vector2i(1, 2), Vector2i(1, 2))', eq: '0', label: 'Aynı kare → 0' },
          { ex: 'distance(' + D + ', Vector2i(0, 0), Vector2i(2, 0))', eq: '-1', label: 'Yol yoksa -1' },
          { ex: 'region_count(' + D + ')', eq: '3', label: '3 kopuk bölge' },
          { ex: 'region_count([[1, 1]])', eq: '0' },
          {
            ex: 'nearest_chest(' + G + ', Vector2i(0, 0), [Vector2i(2, 0), Vector2i(0, 2)])',
            eq: '1',
            label: 'Kuş uçuşu değil, yürüyerek en yakın',
          },
          {
            ex: 'nearest_chest(' + D + ', Vector2i(0, 0), [Vector2i(2, 0)])',
            eq: '-1',
            label: 'Ulaşılamayan sandık → -1',
          },
        ];
      })(),
      ozet: { oyun: "Ürettiğin haritada region_count 1'den büyükse oyuncunun gidemediği bir yer var demektir." },
    },
    {
      id: 'boss-m',
      ch: 'm',
      title: 'Boss: Çelik Muhafız',
      boss: { ad: 'Çelik Muhafız', tip: 'robot', renk: '#c2434f' },
      konu: "<p>Bu sefer <b>boss'u sen yazıyorsun</b>! Muhafızın canı azaldıkça daha hızlı ateş ediyor. Kodun doğru çalıştıkça zırhı kırılıyor.</p><p>State machine, sayaç, mermi listesi ve signal derslerinde öğrendiklerin lazım olacak.</p>",
      gorev:
        '<p>Muhafız şöyle davransın:</p><ul><li>30 canı var. Her <b>10 can</b> kaybettiğinde yeni bir evreye geçer. Toplam üç evre var.</li><li>İlk evrede saniyede bir ateş eder. Her yeni evrede bekleme yarıya iner. İlk atışta beklemez.</li><li>Mermi oyuncuya doğru, saniyede 300 piksel hızla gider.</li><li><b>Son evrede</b> aynı anda üç mermi atar: biri oyuncuya, öbür ikisi onun 15 derece sağına ve soluna.</li><li>Evre değişince <code>stage_changed</code> yeni evrenin numarasıyla bir kez gönderilir. Tek vuruş iki evre atlatırsa sadece son evre haber verilir.</li><li>Canı 0\'ın altına inmez. Canı bitince ateş etmez.</li></ul><p>Testler <code>health</code>, <code>bullets</code>, <code>take_damage(n)</code> ve <code>update(my_pos, player, delta)</code> kullanıyor. <code>update</code> her karede çağrılır. Her mermi <code>{"position": ..., "velocity": ...}</code> şeklinde olsun. Başka hangi değişken ve fonksiyonlar lazım, sen karar ver.</p>',
      starter:
        'extends Node\n\nsignal stage_changed(new_value)\n\nvar health = 30\nvar bullets = []\n\nfunc take_damage(n: int):\n\tpass\n\nfunc update(my_pos: Vector2, player: Vector2, delta: float):\n\tpass\n',
      cozum:
        'extends Node\n\nsignal stage_changed(new_value)\n\nvar health = 30\nvar bullets = []\nvar counter = 0.0\n\nfunc stage() -> int:\n\tif health > 20:\n\t\treturn 1\n\telif health > 10:\n\t\treturn 2\n\treturn 3\n\nfunc take_damage(n: int):\n\tvar previous = stage()\n\thealth = max(health - n, 0)\n\tif stage() != previous:\n\t\tstage_changed.emit(stage())\n\nfunc shoot(my_pos: Vector2, direction: Vector2):\n\tbullets.append({"position": my_pos, "velocity": direction * 300.0})\n\nfunc update(my_pos: Vector2, player: Vector2, delta: float):\n\tif health <= 0:\n\t\treturn\n\tcounter -= delta\n\tif counter > 0:\n\t\treturn\n\tcounter = [1.0, 0.5, 0.25][stage() - 1]\n\tvar direction = my_pos.direction_to(player)\n\tshoot(my_pos, direction)\n\tif stage() == 3:\n\t\tshoot(my_pos, direction.rotated(deg_to_rad(15)))\n\t\tshoot(my_pos, direction.rotated(deg_to_rad(-15)))\n',
      hints: [
        'Muhafızın hangi evrede olduğunu ayrıca saklaman gerekmiyor. Canına bakıp söyleyebilir misin?',
        'Evrenin değiştiğini anlamak için iki şeyi karşılaştır: vuruştan önceki evre ve sonraki evre. Ateş için mermi dersindeki gibi bir sayaç tut.',
        'Bir yönü döndürmek için <code>rotated()</code> var. Açıyı radyan ister, dereceyi <code>deg_to_rad()</code> çevirir. Aynı açının eksisi öbür tarafa döndürür.',
      ],
      tests: [
        {
          run: 'update(Vector2(10, 0), Vector2(110, 0), 0.1)\nreturn [bullets[0]["position"], bullets[0]["velocity"]]',
          eq: '[Vector2(10, 0), Vector2(300, 0)]',
          label: 'İlk mermi hemen çıkar, oyuncuya 300 hızla gider',
        },
        {
          run: 'for i in 9:\n\tupdate(Vector2(0, 0), Vector2(0, 50), 0.125)\nreturn bullets.size()',
          eq: '2',
          label: 'İlk evrede saniyede bir mermi',
        },
        {
          run: 'take_damage(10)\nfor i in 9:\n\tupdate(Vector2(0, 0), Vector2(0, 50), 0.125)\nreturn bullets.size()',
          eq: '3',
          label: 'İkinci evrede iki kat hızlı',
        },
        {
          run: 'var g = []\nstage_changed.connect(func(e): g.append([e, health]))\ntake_damage(9)\ntake_damage(1)\ntake_damage(9)\ntake_damage(1)\ntake_damage(5)\nreturn g',
          eq: '[[2, 20], [3, 10]]',
          label: 'Haber sadece evre değişince gider',
        },
        {
          run: 'var g = []\nstage_changed.connect(func(e): g.append(e))\ntake_damage(25)\nreturn g',
          eq: '[3]',
          label: 'İki evre birden atlanınca tek haber',
        },
        {
          run: 'take_damage(20)\nupdate(Vector2(0, 0), Vector2(100, 0), 0.1)\nvar a = []\nfor b in bullets:\n\ta.append(int(round(rad_to_deg(b["velocity"].angle()))))\na.sort()\nreturn a',
          eq: '[-15, 0, 15]',
          label: 'Son evrede üç mermi, aralarında 15 derece',
        },
        {
          run: 'take_damage(20)\nfor i in 9:\n\tupdate(Vector2(0, 0), Vector2(0, 50), 0.125)\nreturn bullets.size()',
          eq: '15',
          label: 'Son evrede dört kat hızlı',
        },
        {
          run: 'take_damage(99)\nupdate(Vector2(0, 0), Vector2(100, 0), 0.1)\nreturn [health, bullets.size()]',
          eq: '[0, 0]',
          label: 'Canı bitince ateş etmez',
        },
      ],
      ozet: {
        oyun: '<code>stage_changed</code> haberine müziği hızlandıran bir node bağlarsan dövüş son evrede daha heyecanlı olur.',
      },
    },
  ];
  for (const b of B) {
    let i = -1;
    root.LESSONS.forEach((l, j) => {
      if (l.ch === b.ch) i = j;
    });
    root.LESSONS.splice(i + 1, 0, Object.assign(b, { vis: { kind: 'boss' } }));
  }
})(typeof window !== 'undefined' ? window : globalThis);
