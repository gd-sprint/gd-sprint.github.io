/* more_tests.js — sorulara ve derslere sonradan eklenen testler. Hepsi, testlerden geçen yanlış bir çözüm bulununca yazıldı:
   sınır değeri (>= yerine >), yalnızca tek sayıyla denenmiş işlem (hep aynı sonucu yazan kod geçiyordu), dalların sırası.
   tests/questions/test_strong_tests.js doğru çözümleri bilerek bozar ve bu testlerin yakaladığını denetler.
   EKTEST('ders', { soru: [...], ek: { sıra: [...] }, ders: [...], zor: [...], adim: { sıra: [...] } })   test: [ifade, beklenen] ya da { run, eq, label }
   Yazılar İngilizceye çevrilmeden önce yüklenir, o yüzden koddaki metinler sorudakiyle aynı yazılır. */
(function (root) {
  'use strict';
  const koy = (l, t) => {
      if (!l) throw new Error('EKTEST: yeri yok');
      for (const x of t) l.push(Array.isArray(x) ? { ex: x[0], eq: x[1] } : x);
    },
    dizi = x => [].concat(x || []);
  root.EKTEST = (id, o) => {
    if (o.soru) koy(dizi((root.QUIZ[id] || {}).k)[0].t, o.soru);
    for (const i in o.ek || {}) koy(dizi((root.QUIZEK[id] || {}).k)[i].t, o.ek[i]);
    const L = root.LESSONS.find(l => l.id === id);
    if (o.ders) koy(L.tests, o.ders);
    const Z = root.ZOR[id];
    if (o.zor) {
      koy(Z.tests, o.zor);
      if (Z.yeni) Z.yeni += o.zor.length;
    }
    if (o.eski) {
      const y = [];
      koy(y, o.eski);
      Z.tests.splice(Z.tests.length - (Z.yeni || 0), 0, ...y);
    }
    /* Z.yeni: sondaki kaç test yalnızca zor hâle ait */ for (const i in o.adim || {}) koy(L.steps[i].tests, o.adim[i]);
  };
  const E = root.EKTEST;
  /* ---------- sorular ---------- */
  E('yerde', {
    soru: [{ run: 'bullet = 5\nfire()\nreturn bullet', eq: '4', label: '5 mermi varken bir atış: 4 kalır' }],
  });
  E('firlat', { ek: { 1: [{ run: 'slow_down(20)\nreturn speed', eq: '180', label: '20 yavaşla: 180' }] } });
  E('while', { soru: [['days_needed(30, 100, 30)', '3']], ek: { 0: [['shots_needed(6)', '2']] } });
  E('zipla', { ek: { 0: [['new_vy(0.5, 0.1)', '150.5']] } });
  E('sampiyon', { soru: [['wants_to_dig(7, 3)', 'true']] });
  E('dusman', {
    soru: [
      ['next_state("patrol", 160.0)', '"patrol"'],
      ['next_state("chase", 28.0)', '"chase"'],
      ['next_state("chase", 160.0)', '"patrol"'],
    ],
    ek: {
      1: [
        ['phase(0.4)', '"strike"'],
        ['phase(0.6)', '"dinlen"'],
      ],
    },
  });
  E('aynidusman', { soru: [['difficulty(11, 24)', '"hard"']] });
  E('agirlik', { soru: [['feels_heavy(0.3, 1.5)', 'true']] });
  E('erken', { soru: [['door(true, true, 1)', '"tehlike"']], ek: { 1: [['all_dead([0, 1])', 'false']] } });
  E('ozellik', {
    ek: {
      1: [
        {
          run: 'var g = []\nexploded.connect(func(): g.append(1))\nheat = 100\nreturn [g.size(), heat]',
          eq: '[1, 0]',
          label: 'Isı tam 100: patlar',
        },
      ],
      0: [{ run: 'xp = 100\nreturn level', eq: '2', label: 'Tam 100 xp: 2. seviye' }],
    },
  });
  E('ikili', {
    soru: [['first_greater([1, 3, 3, 7], 3)', '3']],
    ek: {
      0: [
        ['guesses_needed(49)', '7'],
        ['guesses_needed(1)', '6'],
      ],
      1: [['find_rank([90, 70, 40, 10], 40)', '2']],
    },
  });
  E('komut', { ek: { 1: [['play(10, [["heal", 3], ["heal", 4]])', '17']] } });
  E('hasar', { soru: [['knockback(100.0, 100.0, 260.0)', '260.0']] });
  E('kararkur', { soru: [['worth_it(0.5, 20, 20)', 'false']] });
  E('yumusat', {
    soru: [
      ['pulse(0.5)', '1.0'],
      ['pulse(1.25)', '1.1'],
    ],
  });
  E('tipler', { soru: [['long_ones(["orc", "slime"], 3)', '["slime"]']] });
  E('grup', {
    soru: [
      {
        run: 'for i in 4:\n\tvar n = Node.new()\n\tn.add_to_group("a" if i > 0 else "b")\n\tadd_child(n)\nreturn [count_items("a"), count_items("b")]',
        eq: '[3, 1]',
        label: 'İki ayrı grup: 3 ve 1',
      },
    ],
  });
  E('kabarcik', { ek: { 0: [['bring_to_front(["orc", "island", "elf"], 1)', '["island", "orc", "elf"]']] } });
  E('flood', {
    ek: {
      0: [
        ['paint([1, 1, 2, 1], 1, 5)', '[5, 5, 2, 1]'],
        ['paint([1, 1, 1], 0, 5)', '[5, 5, 5]'],
      ],
    },
  });
  E('zindan', {
    soru: [
      ['overlaps([4, 0, 4, 4], [0, 0, 4, 4])', 'false'],
      ['overlaps([0, 0, 4, 4], [0, 4, 4, 4])', 'false'],
      ['overlaps([0, 4, 4, 4], [0, 0, 4, 4])', 'false'],
      ['overlaps([3, 3, 4, 4], [0, 0, 4, 4])', 'true'],
      ['overlaps([0, 0, 4, 4], [3, 3, 4, 4])', 'true'],
      ['overlaps([4, 0, 4, 4], [0, 0, 5, 9])', 'true'],
      ['overlaps([1, 0, 4, 9], [4, 0, 4, 4])', 'true'],
      ['overlaps([9, 5, 4, 4], [8, 1, 2, 9])', 'true'],
    ],
    ek: { 1: [['fits([1, 0, 4, 3], 6, 5)', 'false']] },
  });
  E('envanter', { soru: [['split(11, 5)', '[5, 5, 1]']] });
  E('izgara', {
    ek: {
      0: [
        ['nine_cells(Vector2i(2, 5)).has(Vector2i(2, 6))', 'true'],
        ['nine_cells(Vector2i(2, 5)).has(Vector2i(3, 5))', 'true'],
      ],
    },
  });
  E('kosul', {
    soru: [['door(false, 2)', '"locked"']],
    ek: {
      3: [
        ['weather_damage(41)', '3'],
        ['weather_damage(-1)', '5'],
      ],
    },
  });
  E('metin', {
    soru: [
      ['duration(60)', '"1:00"'],
      ['duration(600)', '"10:00"'],
    ],
  });
  E('yuru', { ek: { 1: [['pick_acceleration(-90.0, 0.0)', '800.0']] } });
  E('filtre', {
    soru: [['armored([6, 5, 9], 5)', '[1, 4]']],
    ek: { 4: [['count_items([0, 0, 9, 0], func(c): return c == 0)', '3']] },
  });
  E('kamera', { ek: { 1: [['is_on_screen(179.0, 500.0)', 'false']] } });
  E('ozyineleme', { soru: [['sum_digits(10)', '1']] });
  E('komsu', {
    ek: {
      0: [
        ['count_mines([[1, 1, 1], [0, 0, 0], [0, 0, 0], [1, 1, 1]], Vector2i(1, 2))', '3'],
        ['count_mines([[1, 0, 0, 1], [1, 0, 0, 1]], Vector2i(2, 0))', '2'],
        ['count_mines([[1, 0, 0, 1], [1, 0, 0, 1]], Vector2i(1, 1))', '2'],
        ['count_mines([[1, 0, 1], [0, 1, 0]], Vector2i(2, 1))', '2'],
        ['count_mines([[0, 0], [0, 0], [1, 1]], Vector2i(0, 0))', '0'],
      ],
    },
  });
  E('kayit', {
    ek: {
      0: [['raise_level({"health": 1.0})', '{"health": 100, "version": 2}']],
      1: [['write_record("null", 0)', '"{\\"record_score\\":0}"']],
    },
  });
  E('stil', {
    soru: [
      ['health_ratio(0, 0)', '0.0'],
      ['health_ratio(1, 1)', '1.0'],
    ],
    ek: { 0: [{ run: 'add_xp(100)\nreturn [level, xp]', eq: '[2, 0]', label: 'Tam 100 xp: 2. seviye, 0 xp kalır' }] },
  });
  E('oncelik', {
    ek: {
      0: [
        ['up([2, 5, 3, 1])', '[1, 2, 3, 5]'],
        ['up([2, 5, 3, 2])', '[2, 2, 3, 5]'],
      ],
      1: [['children([2, 5, 3, 9, 6], 0)', '[5, 3]']],
    },
  });
  E('toplama', { ek: { 0: [['pull(Vector2(0, 0), Vector2(100, 0), 0.1)', 'Vector2(0, 0)']] } });
  E('ziphis', {
    ek: {
      2: [
        ['multiplier(50.0, true)', '2.0'],
        ['multiplier(0.0, false)', '1.0'],
        ['multiplier(-20.0, true)', '0.5'],
      ],
    },
  });
  E('esneme', { ek: { 0: [['landing_count([true, true, false, true])', '1']] } });
  E('yasam', {
    ek: {
      0: [{ run: '_physics_process(1.0)\nreturn is_queued_for_deletion()', eq: 'true', label: 'Ömür tam 0: silinir' }],
    },
  });
  E('koloniotuz', { soru: [['days_left(9, 1)', '9']] });
  E('bfs', {
    soru: [
      ['step_count({1: null, 2: 1, 3: 2, 4: 3}, 4)', '3'],
      ['step_count({1: null, 2: 1}, 2)', '1'],
    ],
  });
  E('ayikla', { soru: [['safe_get([7, 2], 0, 0)', '7']] });
  E('dash', { soru: [['can_pass(100.0, 0.5, 50.0)', 'true']] });
  /* ---------- dersler. Zor hâl dersin testlerini de çalıştırır, ikisine birden eklenir ---------- */
  const iki = (id, t, adim) =>
    E(id, Object.assign({ eski: t }, adim === undefined ? { ders: t } : { adim: { [adim]: t } }));
  iki('while', [['hits_needed(1, 30)', '1']]);
  E('boss-a', {
    ders: [
      {
        ex: 'nearest_chest([[0, 0, 0], [0, 1, 0], [0, 0, 0]], Vector2i(0, 0), [Vector2i(2, 0), Vector2i(0, 2)])',
        eq: '0',
        label: 'Aynı uzaklıkta iki sandık: ilki',
      },
      ['region_count([[0, 1, 0]])', '2'],
    ],
  });
  iki('durum', [
    {
      run: 'change_state(State.ATTACK)\nupdate(40.0, 0.6)\nreturn State.keys()[state]',
      eq: '"CHASE"',
      label: 'Saldırı bitti, uzaklık tam 40: yeniden kovalar',
    },
  ]);
  E('degisken', { zor: [['take_damage(100, 1)', '99']] });
  E('metin', { zor: [['time_text(60)', '"01:00"']] });
  E('ozellik', {
    zor: [
      {
        run: 'health = 1\nmax_health = 120\nreturn health',
        eq: '21',
        label: '1 can kalmışken sınır 20 artınca can 21',
      },
    ],
  });
  E('intfloat', { zor: [['filled(1, 100, 10)', '1']] });
  iki('dizi', [['total_damage([4, 6])', '10']]);
  iki('kalitim', [['total_damage([Bow.new(), Bow.new()], 3)', '12']]);
  E('yasam', {
    ders: [
      {
        run: 'lifetime = 0.5\n_physics_process(0.5)\nreturn is_queued_for_deletion()',
        eq: 'true',
        label: 'Süre tam dolunca silinir',
      },
    ],
  });
  iki(
    'zindan',
    [
      ['overlaps([12, 1, 4, 3], [3, 2, 4, 3])', 'false'],
      ['overlaps([1, 9, 4, 3], [1, 1, 4, 3])', 'false'],
    ],
    2,
  );
  iki('kayit', [
    { run: 'gold = 9\nfrom_text("{\\"version\\": 1}")\nreturn gold', eq: '0', label: 'Eski kayıtta altın yoksa 0' },
  ]);
  iki('bellek', [['min_coins([1, 3, 4], 1)', '1']]);
  E('boss-t', {
    ders: [
      ['turns_to_win(1, 30, 5, "earth")', '1'],
      ['turns_to_win(100, 20, 5, "earth")', '8'],
    ],
  });
  iki('bfs', [
    [
      'find_path([[0,0,0],[0,1,0],[0,1,0]], Vector2i(0, 0), Vector2i(2, 0))',
      '[Vector2i(0, 0), Vector2i(1, 0), Vector2i(2, 0)]',
    ],
  ]);
  E('bfs', {
    zor: [
      {
        ex: 'find_path_with_key([[0, 3, 0]], Vector2i(0, 0), Vector2i(2, 0)).size()',
        eq: '3',
        label: 'Kapı yoksa anahtarın üstünden geçilir',
      },
    ],
  });
  iki('envanter', [
    {
      run: 'var p = ItemData.new()\np.max_stack = 5\nadd(p, 3)\nvar g = []\nslot_changed.connect(func(i): g.append(i))\nvar left = add(p, 4)\nreturn [left, get_slot(0).count, get_slot(1).count, g]',
      eq: '[0, 5, 2, [0, 1]]',
      label: 'Önce yarım yığın dolar, artan yeni yuvaya geçer',
    },
  ]);
  E('sinif', {
    ders: [
      {
        run: 'var e = Inventory.new(10)\ne.add("sword", 3)\ne.add("potion", 2)\nreturn [e.total(), e.add("shield", 5), e.total()]',
        eq: '[5, true, 10]',
        label: '3 ve 2 kiloluk eşya: toplam 5',
      },
    ],
  });
  E('bilesen', {
    ders: [
      {
        run: 'var k = {"gold": 0}\nEnemy.new(k).health.decrease(30)\nreturn k["gold"]',
        eq: '12',
        label: 'Düşmanın canı tam 30',
      },
    ],
  });
  E('ara-zehir', {
    ders: [
      {
        run: 'var b = Swamp.new()\nb.enemies.append(Enemy.new(60.0, 0.0, 30.0))\nb.update(0.5)\nreturn b.enemies[0].health',
        eq: '25.0',
        label: '60 noktası da bataklık',
      },
    ],
  });
  /* 1 canı kalan hâlâ yaşıyor, süre tam dolunca dolmuş sayılır */
  E('while', { zor: [['boss_hits(1, 30, 10)', '1']] });
  E('boss-m', {
    ders: [
      {
        run: 'take_damage(29)\nupdate(Vector2(0, 0), Vector2(100, 0), 0.1)\nreturn bullets.size()',
        eq: '3',
        label: '1 canı kalan muhafız hâlâ ateş eder',
      },
    ],
  });
  E('sinyal', {
    zor: [{ run: 'take_damage(99)\nheal(80)\nreturn health', eq: '81', label: '1 can kalmışken iyileşebilir' }],
  });
  E('boss-r', {
    ders: [
      {
        run: 'var g = []\nbattle_ended.connect(func(w): g.append(w))\nadd_unit(Unit.new("a", "x", 30, 29, 5))\nadd_unit(Unit.new("b", "y", 30, 10, 1))\nplay_round()\nreturn [is_over, g]',
        eq: '[false, []]',
        label: '1 canı kalan birim varken savaş bitmez',
      },
    ],
  });
  E('boss-b', {
    ders: [
      {
        run: 'var a = Enemy.new(5, 1.0)\nvar b = Enemy.new(1, 1.0)\na.x = 40.0\nb.x = 55.0\nreturn Tower.new(50.0, 20.0, 1, 1.0).target([a, b]) == b',
        eq: 'true',
        label: '1 canı kalan düşman da hedef olur',
      },
    ],
  });
  E('ara-zehir', {
    ders: [
      {
        run: 'var b = Swamp.new()\nb.enemies.append(Enemy.new(0.0, 20.0, 1.0))\nb.update(0.5)\nreturn b.enemies.size()',
        eq: '1',
        label: '1 canı kalan düşman yaşıyor',
      },
    ],
  });
  iki('durum', [
    {
      run: 'change_state(State.ATTACK)\nupdate(80.0, 0.5)\nreturn State.keys()[state]',
      eq: '"CHASE"',
      label: 'Tam 0.5 saniyede saldırı biter',
    },
  ]);
  iki(
    'zindan',
    [
      ['overlaps([1, 6, 4, 3], [3, 2, 4, 3])', 'false'],
      ['overlaps([0, 1, 4, 3], [5, 1, 3, 3])', 'false'],
      ['overlaps([6, 1, 4, 3], [5, 1, 3, 3])', 'true'],
    ],
    2,
  );
  iki('envanter', [
    {
      run: 'var p = ItemData.new()\np.max_stack = 5\nadd(p, 4)\nadd(p, 1)\nreturn [get_slot(0).count, get_slot(1) == null]',
      eq: '[5, true]',
      label: 'Yığında tek yer kalmışsa oraya girer',
    },
  ]);
  E('oncelik', {
    zor: [
      {
        run: 'var k = Queue.new()\nk.add("a", 1.0)\nk.add("b", 2.0)\nk.add("c", 2.0)\nk.add("d", 4.0)\nk.change_priority("a", 3.0)\nk.change_priority("d", 2.0)\nvar s = []\nwhile k.count_left() > 0:\n\ts.append(k.take())\nreturn s',
        eq: '["b", "c", "d", "a"]',
        label: 'Yeni önceliği eşit olan arkada kalır',
      },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
