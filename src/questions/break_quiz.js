/* break_quiz.js — iki soru türünün içeriği. "Biraz daha pratik" bölümünden açılır (views.js pratik).
   BOZ[ders]: "Kodu boz". Kod çoğu girdide doğru, birinde yanlış. Oyuncu yanlış sonuç veren girdiyi arar.
     f: çağrılan fonksiyon, s: hatalı kod, z: doğrusu, p: girdiler { ad, d: ilk değer, en, cok, adim } (d true/false ise düğme olur),
     tr/en: { g: kural, hint, a: açıklama }. İlk değerlerde iki kod aynı sonucu verir.
   DUZELT[ders]: "Bul ve düzelt". i: dersin kaçıncı hata avı sorusu, v: sabit sayı yazan çözümü yakalayan denemeler
     [koddaki parça, yerine geçecek parça, o zamanki çıktı]. tests/test_break_quiz.js ikisini de çalıştırır. */
(function (root) {
'use strict';
root.BOZ = {
  kosul: { f: 'can_enter', p: [{ ad: 'has_key', d: false }, { ad: 'level', d: 1, en: 1, cok: 20 }],
    s: 'func can_enter(has_key, level):\n\treturn has_key and level > 5\n', z: 'func can_enter(has_key, level):\n\treturn has_key and level >= 5\n',
    tr: { g: 'Bu kapıdan anahtarı olan ve seviyesi en az 5 olan geçer.', hint: 'Anahtarı ver, sonra seviyeyi kuralda geçen sayının çevresinde dene.', a: 'Seviyen tam 5 iken kapı açılmalıydı. `level > 5` tam 5\'i dışarıda bırakıyor, `level >= 5` onu da sayar.' },
    en: { g: 'You can enter this door if you have the key and you\'re at least level 5.', hint: 'Turn the key on, then try levels close to the number in the rule.', a: 'The door should open at exactly level 5. `level > 5` leaves 5 out, and `level >= 5` includes it.' } },
  while: { f: 'hits_needed', p: [{ ad: 'health', d: 100, en: 0, cok: 200, adim: 10 }],
    s: 'func hits_needed(health):\n\tvar hits = 0\n\twhile health >= 0:\n\t\thealth -= 30\n\t\thits += 1\n\treturn hits\n', z: 'func hits_needed(health):\n\tvar hits = 0\n\twhile health > 0:\n\t\thealth -= 30\n\t\thits += 1\n\treturn hits\n',
    tr: { g: 'Her vuruş 30 can götürür. Fonksiyon, düşmanın kaç vuruşta öleceğini söylüyor. Canı 0 olan düşman ölmüştür.', hint: '100 canda son vuruştan sonra can -20 oluyor. Son vuruşta tam 0\'a inen bir can seç.', a: 'Can tam 0 olunca düşman ölür ama `health >= 0` bir tur daha döner ve fazladan bir vuruş sayar. `health > 0` yazınca döngü zamanında biter.' },
    en: { g: 'Each hit takes 30 health. The function tells you how many hits it takes to defeat the enemy. An enemy with 0 health is defeated.', hint: 'Starting at 100, the last hit takes health to -20. Pick a number that lands on exactly 0.', a: 'The enemy is defeated at exactly 0, but `health >= 0` runs the loop once more and counts an extra hit. With `health > 0`, the loop ends on time.' } },
  intfloat: { f: 'filled', p: [{ ad: 'health', d: 50, en: 0, cok: 100, adim: 5 }],
    s: 'func filled(health):\n\treturn health / 10\n', z: 'func filled(health):\n\tif health > 0 and health < 10:\n\t\treturn 1\n\treturn health / 10\n',
    tr: { g: 'Can çubuğunda 10 kare var. Her tam 10 can bir kare doldurur, artan can sayılmaz. Oyuncu yaşıyorsa en az bir kare dolu görünür.', hint: 'Oyuncunun ölmek üzere olduğu bir can dene. Çubukta kaç kare görünüyor?', a: 'İki int bölününce küsurat atılır, 10\'dan az canda sonuç 0 çıkar. Oyuncu yaşıyor ama çubuk bomboş görünüyor. Can 0\'dan büyükse en az 1 kare göster.' },
    en: { g: 'The health bar has 10 squares. Every full 10 health fills one, and anything left over doesn\'t count. While the player is alive, at least one square is filled.', hint: 'Try a health value where the player is almost out. How many squares do you see?', a: 'Dividing two ints drops the fraction, so any health below 10 gives 0. The player is alive, but the bar looks empty. If health is above 0, show at least 1 square.' } },
  dash: { f: 'dash_end', p: [{ ad: 'x', d: 100, en: 0, cok: 800, adim: 50 }, { ad: 'wall_x', d: 400, en: 0, cok: 800, adim: 50 }],
    s: 'func dash_end(x, wall_x):\n\treturn min(x + 120, wall_x)\n', z: 'func dash_end(x, wall_x):\n\tif wall_x < x:\n\t\treturn x + 120\n\treturn min(x + 120, wall_x)\n',
    tr: { g: 'Karakter sağa doğru 120 piksel dash atar. Önünde duvar varsa duvarda durur. `x` karakterin, `wall_x` duvarın yeri.', hint: 'Hangi duvar dash\'i durdurmamalı? Kod o duvarı ötekilerden ayırabiliyor mu?', a: 'Duvar karakterin solunda kalınca dash\'i durdurmaması gerekirdi. `min` küçük olanı seçtiği için karakter geriye, duvarın yanına ışınlanıyor.' },
    en: { g: 'The character dashes 120 pixels to the right. If there\'s a wall ahead, the dash stops at the wall. `x` is where the character is, and `wall_x` is where the wall is.', hint: 'Which walls shouldn\'t stop the dash? Can the code tell them apart from the others?', a: 'A wall on the left shouldn\'t stop the dash. `min` picks the smaller number, so the character jumps back to the wall.' } },
  hasar: { f: 'health_left', p: [{ ad: 'health', d: 50, en: 40, cok: 100, adim: 5 }, { ad: 'damage', d: 20, en: 0, cok: 40, adim: 5 }, { ad: 'armor', d: 5, en: 0, cok: 40, adim: 5 }],
    s: 'func health_left(health, damage, armor):\n\treturn health - (damage - armor)\n', z: 'func health_left(health, damage, armor):\n\treturn health - max(damage - armor, 0)\n',
    tr: { g: 'Zırh, gelen hasarı kendi değeri kadar azaltır. Vurulan oyuncunun canı hiçbir zaman artmaz.', hint: 'Oyuncunun canını artıran bir vuruş bulabilir misin?', a: 'Zırh hasardan büyükse `damage - armor` eksi çıkar. Eksi bir sayıyı çıkarmak canı artırır. `max(damage - armor, 0)` hasarı en az 0\'da tutar.' },
    en: { g: 'Armor takes its own value off the damage. Getting hit never raises the player\'s health.', hint: 'Can you find a hit that raises the player\'s health?', a: 'When armor is bigger than damage, `damage - armor` is negative, and subtracting a negative number adds health. `max(damage - armor, 0)` keeps the damage at 0 or more.' } },
  dusman: { f: 'keeps_chasing', p: [{ ad: 'chasing', d: false }, { ad: 'distance', d: 100, en: 0, cok: 300, adim: 10 }],
    s: 'func keeps_chasing(chasing, distance):\n\treturn distance < 160\n', z: 'func keeps_chasing(chasing, distance):\n\tif chasing:\n\t\treturn distance <= 220\n\treturn distance < 160\n',
    tr: { g: 'Düşman, oyuncu 160 pikselden yakına gelince kovalamaya başlar. Kovalıyorsa, oyuncu 220 pikselden uzaklaşana kadar bırakmaz.', hint: 'Kovalamaya başlamak ile kovalamayı sürdürmek aynı kurala mı bağlı?', a: 'Kod, düşmanın zaten kovalayıp kovalamadığına bakmıyor. Oyuncu 160 sınırında gidip gelirse düşman bir kovalar bir bırakır.' },
    en: { g: 'The enemy starts chasing when the player gets closer than 160 pixels. Once it\'s chasing, it doesn\'t stop until the player is more than 220 pixels away.', hint: 'Do starting a chase and keeping it going follow the same rule?', a: 'The code never checks whether the enemy is already chasing. If the player moves back and forth around 160, the enemy keeps starting and stopping.' } },
};
root.DUZELT = {
  kosul: { i: 0, v: [['door_opens(false, true)', 'door_opens(true, false)', 'true\ntrue\ntrue']] },
  while: { i: 2, v: [['var mana = 60', 'var mana = 50', '2'], ['var mana = 60', 'var mana = 20', '1']] },
  intfloat: { i: 1, v: [['critical(20)', 'critical(10)', '15'], ['critical(20)', 'critical(30)', '45']] },
  dash: { i: 1, v: [['var facing = -1', 'var facing = 1', '(600.0, 0.0)'], ['var direction = 0', 'var direction = -1', '(-600.0, 0.0)']] },
  hasar: { i: 0, v: [['damage(2)', 'damage(9)', '0'], ['damage(2)', 'damage(4)', '1']] },
  dusman: { i: 2, v: [['nearby(100, 200)', 'nearby(100, 260)', 'false\nfalse'], ['nearby(100, 200)', 'nearby(200, 100)', 'false\ntrue'], ['nearby(100, 200)', 'nearby(100, 255)', 'false\ntrue']] },
};
/* iki kodu aynı girdiyle çalıştırır: [hatalı kodun cevabı, doğru cevap] */
root.BOZ_DENE = (q, d) => [q.s, q.z].map(k => { const r = root.GDEngine.runTests({ tests: [{ ex: q.f + '(' + d.map(String).join(', ') + ')', eq: 'null' }] }, 'extends Node\n\n' + k); if (r.compileError || r.results[0].err) throw new Error((r.compileError || {}).msg || r.results[0].err); return r.results[0].got; });
/* "Cevabı göster": ilk değerlere en yakın bozan girdi */
root.BOZ_CEVAP = q => {
  let l = [[]]; for (const p of q.p) { const s = typeof p.d === 'boolean' ? [p.d, !p.d] : Array.from({ length: Math.floor((p.cok - p.en) / (p.adim || 1)) + 1 }, (_, i) => p.en + i * (p.adim || 1)); l = l.flatMap(x => s.map(v => [...x, v])); }
  const uz = x => x.reduce((t, v, i) => t + (typeof v === 'boolean' ? +(v !== q.p[i].d) : Math.abs(v - q.p[i].d) / (q.p[i].adim || 1)), 0);
  return l.sort((a, b) => uz(a) - uz(b)).find(x => { const [a, b] = root.BOZ_DENE(q, x); return a !== b; });
};
/* düzeltilen kodu dener: null doğru, yoksa { cikti, beklenen, yerine, hata, bozuk } */
root.DUZELT_DENE = (q, v, kod) => {
  const kos = s => { const r = root.GDEngine.runFree(root.GD.duzelt(s)); return r.err ? { hata: r.err, line: r.line } : { cikti: r.out.join('\n') }; };
  const r = kos(kod); if (r.hata) return r; if (r.cikti !== q.out) return Object.assign(r, { beklenen: q.out });
  for (const [a, b, out] of v) { if (!kod.includes(a)) return { bozuk: a }; const y = kos(kod.replace(a, b)); if (y.hata || y.cikti !== out) return Object.assign(y, { beklenen: out, yerine: b }); }
  return null;
};
})(typeof window !== 'undefined' ? window : globalThis);
