/* break_quiz.js — iki soru türünün içeriği. "Biraz daha pratik" bölümünden açılır (views.js pratik).
   BOZ[ders]: "Kodu boz". Kod çoğu girdide doğru, birinde yanlış. Oyuncu yanlış sonuç veren girdiyi arar.
     f: çağrılan fonksiyon, s: hatalı kod, z: doğrusu, p: girdiler { ad, d: ilk değer, en, cok, adim } (d true/false ise düğme olur),
     tr/en: { g: kural, hint, a: açıklama }. İlk değerlerde iki kod aynı sonucu verir.
   DUZELT[ders]: "Bul ve düzelt". i: dersin kaçıncı hata avı sorusu, v: sabit sayı yazan çözümü yakalayan denemeler
     [koddaki parça, yerine geçecek parça, o zamanki çıktı]. Çıktıda {0} sorunun kendi çıktısıdır (çevrilmiş metin için);
     dizi yazılırsa o çıktıda sırayla değiştirilecek parçalar: [eski, yeni, eski, yeni]. tests/questions/test_break_quiz.js ikisini de çalıştırır. */
(function (root) {
  'use strict';
  root.BOZ = {
    kosul: {
      f: 'can_enter',
      p: [
        { ad: 'has_key', d: false },
        { ad: 'level', d: 1, en: 1, cok: 20 },
      ],
      s: 'func can_enter(has_key, level):\n\treturn has_key and level > 5\n',
      z: 'func can_enter(has_key, level):\n\treturn has_key and level >= 5\n',
      tr: {
        g: 'Bu kapıdan anahtarı olan ve seviyesi en az 5 olan geçer.',
        hint: 'Anahtarı ver, sonra seviyeyi kuralda geçen sayının çevresinde dene.',
        a: "Seviyen tam 5 iken kapı açılmalıydı. `level > 5` tam 5'i dışarıda bırakıyor, `level >= 5` onu da sayar.",
      },
      en: {
        g: "You can enter this door if you have the key and you're at least level 5.",
        hint: 'Turn the key on, then try levels close to the number in the rule.',
        a: 'The door should open at exactly level 5. `level > 5` leaves 5 out, and `level >= 5` includes it.',
      },
    },
    while: {
      f: 'hits_needed',
      p: [{ ad: 'health', d: 100, en: 0, cok: 200, adim: 10 }],
      s: 'func hits_needed(health):\n\tvar hits = 0\n\twhile health >= 0:\n\t\thealth -= 30\n\t\thits += 1\n\treturn hits\n',
      z: 'func hits_needed(health):\n\tvar hits = 0\n\twhile health > 0:\n\t\thealth -= 30\n\t\thits += 1\n\treturn hits\n',
      tr: {
        g: 'Her vuruş 30 can götürür. Fonksiyon, düşmanın kaç vuruşta öleceğini söylüyor. Canı 0 olan düşman ölmüştür.',
        hint: "100 canda son vuruştan sonra can -20 oluyor. Son vuruşta tam 0'a inen bir can seç.",
        a: 'Can tam 0 olunca düşman ölür ama `health >= 0` bir tur daha döner ve fazladan bir vuruş sayar. `health > 0` yazınca döngü zamanında biter.',
      },
      en: {
        g: 'Each hit takes 30 health. The function tells you how many hits it takes to defeat the enemy. An enemy with 0 health is defeated.',
        hint: 'Starting at 100, the last hit takes health to -20. Pick a number that lands on exactly 0.',
        a: 'The enemy is defeated at exactly 0, but `health >= 0` runs the loop once more and counts an extra hit. With `health > 0`, the loop ends on time.',
      },
    },
    intfloat: {
      f: 'filled',
      p: [{ ad: 'health', d: 50, en: 0, cok: 100, adim: 5 }],
      s: 'func filled(health):\n\treturn health / 10\n',
      z: 'func filled(health):\n\tif health > 0 and health < 10:\n\t\treturn 1\n\treturn health / 10\n',
      tr: {
        g: 'Can çubuğunda 10 kare var. Her tam 10 can bir kare doldurur, artan can sayılmaz. Oyuncu yaşıyorsa en az bir kare dolu görünür.',
        hint: 'Oyuncunun ölmek üzere olduğu bir can dene. Çubukta kaç kare görünüyor?',
        a: "İki int bölününce küsurat atılır, 10'dan az canda sonuç 0 çıkar. Oyuncu yaşıyor ama çubuk bomboş görünüyor. Can 0'dan büyükse en az 1 kare göster.",
      },
      en: {
        g: "The health bar has 10 squares. Every full 10 health fills one, and anything left over doesn't count. While the player is alive, at least one square is filled.",
        hint: 'Try a health value where the player is almost out. How many squares do you see?',
        a: 'Dividing two ints drops the fraction, so any health below 10 gives 0. The player is alive, but the bar looks empty. If health is above 0, show at least 1 square.',
      },
    },
    dash: {
      f: 'dash_end',
      p: [
        { ad: 'x', d: 100, en: 0, cok: 800, adim: 50 },
        { ad: 'wall_x', d: 400, en: 0, cok: 800, adim: 50 },
      ],
      s: 'func dash_end(x, wall_x):\n\treturn min(x + 120, wall_x)\n',
      z: 'func dash_end(x, wall_x):\n\tif wall_x < x:\n\t\treturn x + 120\n\treturn min(x + 120, wall_x)\n',
      tr: {
        g: 'Karakter sağa doğru 120 piksel dash atar. Önünde duvar varsa duvarda durur. `x` karakterin, `wall_x` duvarın yeri.',
        hint: "Hangi duvar dash'i durdurmamalı? Kod o duvarı ötekilerden ayırabiliyor mu?",
        a: "Duvar karakterin solunda kalınca dash'i durdurmaması gerekirdi. `min` küçük olanı seçtiği için karakter geriye, duvarın yanına ışınlanıyor.",
      },
      en: {
        g: "The character dashes 120 pixels to the right. If there's a wall ahead, the dash stops at the wall. `x` is where the character is, and `wall_x` is where the wall is.",
        hint: "Which walls shouldn't stop the dash? Can the code tell them apart from the others?",
        a: "A wall on the left shouldn't stop the dash. `min` picks the smaller number, so the character jumps back to the wall.",
      },
    },
    hasar: {
      f: 'health_left',
      p: [
        { ad: 'health', d: 50, en: 40, cok: 100, adim: 5 },
        { ad: 'damage', d: 20, en: 0, cok: 40, adim: 5 },
        { ad: 'armor', d: 5, en: 0, cok: 40, adim: 5 },
      ],
      s: 'func health_left(health, damage, armor):\n\treturn health - (damage - armor)\n',
      z: 'func health_left(health, damage, armor):\n\treturn health - max(damage - armor, 0)\n',
      tr: {
        g: 'Zırh, gelen hasarı kendi değeri kadar azaltır. Vurulan oyuncunun canı hiçbir zaman artmaz.',
        hint: 'Oyuncunun canını artıran bir vuruş bulabilir misin?',
        a: "Zırh hasardan büyükse `damage - armor` eksi çıkar. Eksi bir sayıyı çıkarmak canı artırır. `max(damage - armor, 0)` hasarı en az 0'da tutar.",
      },
      en: {
        g: "Armor takes its own value off the damage. Getting hit never raises the player's health.",
        hint: "Can you find a hit that raises the player's health?",
        a: 'When armor is bigger than damage, `damage - armor` is negative, and subtracting a negative number adds health. `max(damage - armor, 0)` keeps the damage at 0 or more.',
      },
    },
    dusman: {
      f: 'keeps_chasing',
      p: [
        { ad: 'chasing', d: false },
        { ad: 'distance', d: 100, en: 0, cok: 300, adim: 10 },
      ],
      s: 'func keeps_chasing(chasing, distance):\n\treturn distance < 160\n',
      z: 'func keeps_chasing(chasing, distance):\n\tif chasing:\n\t\treturn distance <= 220\n\treturn distance < 160\n',
      tr: {
        g: 'Düşman, oyuncu 160 pikselden yakına gelince kovalamaya başlar. Kovalıyorsa, oyuncu 220 pikselden uzaklaşana kadar bırakmaz.',
        hint: 'Kovalamaya başlamak ile kovalamayı sürdürmek aynı kurala mı bağlı?',
        a: 'Kod, düşmanın zaten kovalayıp kovalamadığına bakmıyor. Oyuncu 160 sınırında gidip gelirse düşman bir kovalar bir bırakır.',
      },
      en: {
        g: "The enemy starts chasing when the player gets closer than 160 pixels. Once it's chasing, it doesn't stop until the player is more than 220 pixels away.",
        hint: 'Do starting a chase and keeping it going follow the same rule?',
        a: 'The code never checks whether the enemy is already chasing. If the player moves back and forth around 160, the enemy keeps starting and stopping.',
      },
    },
    girdi: {
      f: 'speed_x',
      p: [
        { ad: 'left', d: false },
        { ad: 'right', d: false },
        { ad: 'dash', d: false },
      ],
      s: 'func speed_x(left, right, dash):\n\tvar speed = 160\n\tif dash:\n\t\tspeed = 320\n\tif left:\n\t\treturn -speed\n\tif right:\n\t\treturn speed\n\treturn 0\n',
      z: 'func speed_x(left, right, dash):\n\tvar speed = 160\n\tif dash:\n\t\tspeed = 320\n\treturn (int(right) - int(left)) * speed\n',
      tr: {
        g: 'Karakter basılan yöne gider, dash basılıysa iki kat hızlı. İki yön tuşu birden basılıysa ya da ikisi de boşsa durur.',
        hint: '`return` çalışınca fonksiyon biter. Kod o yüzden hangi tuşa hiç bakmamış olabilir?',
        a: 'Kod önce sola bakıyor ve orada bitiyor, sağın da basılı olduğunu hiç görmüyor. `Input.get_axis` iki tuşu birlikte hesaplar, ikisi basılıyken 0 verir.',
      },
      en: {
        g: 'The character moves the way you press, twice as fast with dash. If both direction keys are down, or neither is, it stands still.',
        hint: '`return` ends the function. Which key might the code never check because of that?',
        a: 'The code checks left first and stops there, so it never sees that right is down too. `Input.get_axis` looks at both keys together and gives 0 when both are down.',
      },
    },
    kare: {
      f: 'distance',
      p: [
        { ad: 'frames', d: 60, en: 0, cok: 120, adim: 30 },
        { ad: 'fps', d: 60, en: 30, cok: 60, adim: 30 },
      ],
      s: 'func distance(frames, fps):\n\treturn frames * 3\n',
      z: 'func distance(frames, fps):\n\treturn frames * 180 / fps\n',
      tr: {
        g: 'Karakter saniyede 180 piksel yürür. Oyun saniyede `fps` kare çizer. Fonksiyon, karakterin `frames` kare sonra kaç piksel yürüdüğünü söyler.',
        hint: 'Karakter ne zaman bir karede tam 3 piksel yürür?',
        a: 'Kod saniyede hep 60 kare olduğunu varsayıyor. Saniyede 30 kare çizilirken bir kareye 6 piksel düşmeli, kod 3 verdiği için karakter yarı hızda yürüyor. `delta` bu farkı hesaba katar.',
      },
      en: {
        g: 'The character walks 180 pixels per second. The game draws `fps` frames per second. The function tells you how many pixels the character has walked after `frames` frames.',
        hint: 'When does the character walk exactly 3 pixels in one frame?',
        a: 'The code assumes there are always 60 frames per second. At 30 frames per second, each frame should cover 6 pixels, but the code gives 3, so the character walks at half speed. `delta` accounts for this.',
      },
    },
    zipla: {
      f: 'can_jump',
      p: [
        { ad: 'air_frames', d: 10, en: 1, cok: 20 },
        { ad: 'jumped', d: false },
      ],
      s: 'func can_jump(air_frames, jumped):\n\treturn air_frames <= 6\n',
      z: 'func can_jump(air_frames, jumped):\n\treturn air_frames <= 6 and not jumped\n',
      tr: {
        g: 'Kenardan düşen karakter ilk 6 karede hâlâ zıplayabilir. Zıplayarak havalandıysa havada bir daha zıplayamaz.',
        hint: 'Karakter iki yoldan havalanabilir. Kod hangisi olduğuna bakıyor mu?',
        a: 'Coyote time, kenardan düşen oyuncuya yardım içindir. Kod zıplayanla düşeni ayırmazsa oyuncu tuşa hızlıca iki kez basıp havada yeniden zıplar.',
      },
      en: {
        g: "A character that falls off a ledge can still jump during the first 6 frames. If it left the ground by jumping, it can't jump again in the air.",
        hint: 'There are two ways the character can end up in the air. Does the code check which one it was?',
        a: "Coyote time is there to help a player who falls off a ledge. If the code doesn't tell falling from jumping, pressing the key twice quickly gives a second jump in the air.",
      },
    },
    dizi: {
      f: 'next_weapon',
      p: [
        { ad: 'index', d: 1, en: 0, cok: 3 },
        { ad: 'presses', d: 2, en: 0, cok: 8 },
      ],
      s: 'func next_weapon(index, presses):\n\tvar next = index + presses\n\tif next > 3:\n\t\tnext -= 4\n\treturn next\n',
      z: 'func next_weapon(index, presses):\n\treturn (index + presses) % 4\n',
      tr: {
        g: "Dizide 4 silah var, sıraları 0'dan 3'e. Düğmeye her basışta sıradaki silaha geçilir, sonuncudan sonra ilk silah gelir. `index` eldeki silahın sırasıdır. Fonksiyon, düğmeye `presses` kez basınca hangi sıradaki silahın geleceğini söyler.",
        hint: 'Oyuncu düğmeye art arda çok kez basarsa bütün silahları kaç kez dolaşır?',
        a: 'Kod en fazla bir kez başa dönüyor. İki tur atılınca 4 ya da daha büyük bir sayı çıkar, dizide öyle bir sıra yoktur. `% 4` kaç tur atılırsa atılsın 0 ile 3 arasında kalır.',
      },
      en: {
        g: "The array has 4 weapons, at indexes 0 to 3. Each press of the button moves to the next weapon, and after the last one comes the first. `index` is the current weapon's place. The function gives the index you end up at after pressing the button `presses` times.",
        hint: 'If the player keeps pressing the button, how many times do they go through all the weapons?',
        a: 'The code goes back to the start only once. After two rounds, you get 4 or more, and the array has no such index. `% 4` stays between 0 and 3 no matter how many rounds there are.',
      },
    },
    ates: {
      f: 'can_shoot',
      p: [
        { ad: 'ammo', d: 3, en: 0, cok: 6 },
        { ad: 'wait', d: 0, en: 0, cok: 3 },
        { ad: 'rapid', d: false },
      ],
      s: 'func can_shoot(ammo, wait, rapid):\n\treturn (ammo > 0 and wait == 0\n\t\tor rapid)\n',
      z: 'func can_shoot(ammo, wait, rapid):\n\treturn ammo > 0 and (wait == 0 or rapid)\n',
      tr: {
        g: 'Ateş etmek için mermi gerekir ve bekleme süresi (`wait`) 0 olmalıdır. Hızlı ateş (`rapid`) açıkken bekleme süresine bakılmaz ama mermi yine gerekir.',
        hint: 'Hızlı ateş açıkken kod başka neye bakmayı bırakıyor?',
        a: '`and`, `or`dan önce hesaplanır. Bu yüzden `rapid` tek başına yetiyor ve silah mermisiz ateş ediyor. Parantez, `or` kısmını önce hesaplatır.',
      },
      en: {
        g: 'To shoot, you need ammo and the cooldown (`wait`) has to be 0. With rapid fire (`rapid`) on, the cooldown is ignored, but you still need ammo.',
        hint: 'With rapid fire on, what else does the code stop checking?',
        a: '`and` is worked out before `or`, so `rapid` alone is enough and the gun fires without ammo. The parentheses make the `or` part go first.',
      },
    },
    canta: {
      f: 'left_behind',
      p: [
        { ad: 'in_bag', d: 2, en: 0, cok: 10 },
        { ad: 'found', d: 3, en: 0, cok: 10 },
      ],
      s: 'func left_behind(in_bag, found):\n\tif in_bag >= 10:\n\t\treturn found\n\treturn 0\n',
      z: 'func left_behind(in_bag, found):\n\treturn max(in_bag + found - 10, 0)\n',
      tr: {
        g: 'Çantaya en fazla 10 iksir sığar. Oyuncu bulduğu iksirlerden sığanları alır. Fonksiyon kaç iksirin yerde kaldığını söyler.',
        hint: 'Çanta boş ya da tam dolu değilken ne oluyor?',
        a: "Çantada 8 iksir varken 5 iksir bulursan 2'si sığar, 3'ü yerde kalır. Kod ise 0 diyor ve oyuncu 3 iksiri kaybediyor. Toplamın 10'u ne kadar aştığına bakmalı.",
      },
      en: {
        g: 'The bag holds up to 10 potions. The player takes as many of the found potions as will fit. The function tells you how many are left on the ground.',
        hint: 'What happens when the bag is neither empty nor completely full?',
        a: 'If you have 8 potions and find 5, 2 fit and 3 stay on the ground. The code says 0, and the player loses 3 potions. It should check how far the total goes over 10.',
      },
    },
    tekrar: {
      f: 'respawn_x',
      p: [{ ad: 'death_x', d: 100, en: 0, cok: 1200, adim: 50 }],
      s: 'func respawn_x(death_x):\n\tif death_x < 300:\n\t\treturn 0\n\tvar to_300 = abs(300 - death_x)\n\tvar to_700 = abs(700 - death_x)\n\tif to_700 < to_300:\n\t\treturn 700\n\treturn 300\n',
      z: 'func respawn_x(death_x):\n\tif death_x < 300:\n\t\treturn 0\n\tif death_x >= 700:\n\t\treturn 700\n\treturn 300\n',
      tr: {
        g: "Kayıt noktaları 300 ve 700'de. Oyuncu soldan sağa ilerler ve ölünce, geçtiği son kayıt noktasında doğar. Hiçbirini geçmediyse 0'da doğar.",
        hint: 'Oyuncu öldüğü yerin ilerisinde doğabiliyor mu?',
        a: "Kod geçilen son noktayı değil, en yakın noktayı seçiyor. 600'de ölen oyuncu daha ulaşmadığı 700'de doğuyor ve aradaki yolu atlıyor.",
      },
      en: {
        g: "The checkpoints are at 300 and 700. The player moves from left to right and, after dying, respawns at the last checkpoint they passed. If they haven't passed any, they respawn at 0.",
        hint: 'Can the player respawn ahead of where they died?',
        a: 'The code picks the closest checkpoint, when it should pick the last one passed. A player who dies at 600 respawns at 700, which they never reached, and skips the part in between.',
      },
    },
    halka: {
      f: 'can_dive_again',
      p: [
        { ad: 'rope', d: 1, en: 0, cok: 3 },
        { ad: 'gold', d: 5, en: 0, cok: 20 },
      ],
      s: 'func can_dive_again(rope, gold):\n\treturn rope > 0\n',
      z: 'func can_dive_again(rope, gold):\n\treturn rope > 0 or gold >= 8\n',
      tr: {
        g: 'Her dalış bir ip harcar. Oyuncu dalmadan önce 8 altına ip alabilir. Fonksiyon, oyuncunun bir kez daha dalıp dalamayacağını söyler.',
        hint: 'İpi biten oyuncu ne yapabilir?',
        a: 'İp 0, altın 8 iken oyuncu ip alıp dalabilir. Kod altına bakmadığı için döngünün durduğunu sanıyor.',
      },
      en: {
        g: 'Each dive uses one rope. Before diving, the player can buy a rope for 8 gold. The function tells you whether the player can dive one more time.',
        hint: 'What can a player with no rope do?',
        a: 'With 0 rope and 8 gold, the player can buy a rope and dive. The code never checks the gold, so it thinks the loop has stopped.',
      },
    },
  };
  root.DUZELT = {
    kosul: { i: 0, v: [['door_opens(false, true)', 'door_opens(true, false)', 'true\ntrue\ntrue']] },
    while: {
      i: 2,
      v: [
        ['var mana = 60', 'var mana = 50', '2'],
        ['var mana = 60', 'var mana = 20', '1'],
      ],
    },
    intfloat: {
      i: 1,
      v: [
        ['critical(20)', 'critical(10)', '15'],
        ['critical(20)', 'critical(30)', '45'],
      ],
    },
    dash: {
      i: 1,
      v: [
        ['var facing = -1', 'var facing = 1', '(600.0, 0.0)'],
        ['var direction = 0', 'var direction = -1', '(-600.0, 0.0)'],
      ],
    },
    hasar: {
      i: 0,
      v: [
        ['damage(2)', 'damage(9)', '0'],
        ['damage(2)', 'damage(4)', '1'],
      ],
    },
    dusman: {
      i: 2,
      v: [
        ['nearby(100, 200)', 'nearby(100, 260)', 'false\nfalse'],
        ['nearby(100, 200)', 'nearby(200, 100)', 'false\ntrue'],
        ['nearby(100, 200)', 'nearby(100, 255)', 'false\ntrue'],
      ],
    },
    girdi: {
      i: 0,
      v: [
        ['frame(true, false)', 'frame(true, true)', '1'],
        ['frame(true, true)', 'frame(false, false)', '3'],
      ],
    },
    kare: { i: 1, v: [['SPEED = 180.0', 'SPEED = 600.0', '20.0']] },
    zipla: {
      i: 2,
      v: [
        ['release_key(-400.0)', 'release_key(-100.0)', '-50.0\n300.0'],
        ['release_key(300.0)', 'release_key(0.0)', '-200.0\n0.0'],
        ['release_key(300.0)', 'release_key(50.0)', '-200.0\n50.0'],
      ],
    },
    dizi: {
      i: 0,
      v: [
        ['[7, 3, 9]', '[8, 6, 7]', '6'],
        ['[7, 3, 9]', '[4, 6, -2]', '-2'],
        ['[7, 3, 9]', '[1200, 1500, 1300]', '1200'],
      ],
    },
    sozluk: { i: 0, v: [['3}', '3, "potion": 4}', '7']] },
    ates: {
      i: 0,
      v: [
        ['500.0}', '200.0}', '200'],
        ['"x": 0.0', '"x": 50.0', '550'],
        ['frame(0.5)', 'frame(0.1)', '300'],
      ],
    },
    durum: {
      i: 1,
      v: [
        ['change_state(D.DEAD)', 'change_state(D.RIGHT)', 'STUNNED'],
        ['change_state(D.STUNNED)', 'change_state(D.RIGHT)', 'DEAD'],
        [
          'change_state(D.DEAD)\n\tchange_state(D.STUNNED)',
          'change_state(D.STUNNED)\n\tchange_state(D.RIGHT)',
          'RIGHT',
        ],
      ],
    },
    tekrar: {
      i: 0,
      v: [
        ['900))', '200))', '0'],
        ['900))', '700))', '700'],
        ['900))', '1500))', '1200'],
      ],
    },
    sandikbedel: {
      i: 0,
      v: [
        ['mana = 5', 'mana = 6', '{0}\n{0}'],
        ['mana = 5', 'mana = 3', '{0}'],
        ['cast(3)', 'cast(1)', '{0}\n{0}'],
      ],
    },
    sinif: { i: 0, v: [['Enemy.new(50)', 'Enemy.new(5)', '5']] },
    canta: {
      i: 0,
      v: [
        ['for i in 4', 'for i in 1', '1'],
        ['for i in 4', 'for i in 9', '2'],
      ],
    },
    animasyon: {
      i: 1,
      v: [
        ['pick(3, false)', 'pick(3, true)', 'idle\ndead'],
        ['pick(3, false)', 'pick(1, false)', 'jump\ndead'],
        ['pick(0, false)', 'pick(-2, false)', 'jump\ndead'],
      ],
    },
    akis: {
      i: 0,
      v: [
        ['add_score(10)', 'add_score(30)', ['10', '30']],
        ['screen = "lost"', 'screen = "menu"', '{0}'],
        ['screen = "lost"', 'screen = "won"', '{0}'],
      ],
    },
    herkes: { i: 0, v: [['rebind("dash", "L")', 'rebind("jump", "M")', 'jump: M\ndash: K']] },
    halka: { i: 0, v: [['rope = 5', 'rope = 7', ['5', '7', '10', '12']]] },
  };
  /* iki kodu aynı girdiyle çalıştırır: [hatalı kodun cevabı, doğru cevap] */
  root.BOZ_DENE = (q, d) =>
    [q.s, q.z].map(k => {
      const r = root.GDEngine.runTests(
        { tests: [{ ex: q.f + '(' + d.map(String).join(', ') + ')', eq: 'null' }] },
        'extends Node\n\n' + k,
      );
      if (r.compileError || r.results[0].err) throw new Error((r.compileError || {}).msg || r.results[0].err);
      return r.results[0].got;
    });
  /* "Cevabı göster": ilk değerlere en yakın bozan girdi */
  root.BOZ_CEVAP = q => {
    let l = [[]];
    for (const p of q.p) {
      const s =
        typeof p.d === 'boolean'
          ? [p.d, !p.d]
          : Array.from({ length: Math.floor((p.cok - p.en) / (p.adim || 1)) + 1 }, (_, i) => p.en + i * (p.adim || 1));
      l = l.flatMap(x => s.map(v => [...x, v]));
    }
    const uz = x =>
      x.reduce(
        (t, v, i) => t + (typeof v === 'boolean' ? +(v !== q.p[i].d) : Math.abs(v - q.p[i].d) / (q.p[i].adim || 1)),
        0,
      );
    return l
      .sort((a, b) => uz(a) - uz(b))
      .find(x => {
        const [a, b] = root.BOZ_DENE(q, x);
        return a !== b;
      });
  };
  /* düzeltilen kodu dener: null doğru, yoksa { cikti, beklenen, yerine, hata, bozuk } */
  root.DUZELT_DENE = (q, v, kod) => {
    const kos = s => {
      const r = root.GDEngine.runFree(root.GD.duzelt(s));
      return r.err ? { hata: r.err, line: r.line } : { cikti: r.out.join('\n') };
    };
    const r = kos(kod);
    if (r.hata) return r;
    if (r.cikti !== q.out) return Object.assign(r, { beklenen: q.out });
    const cik = o => {
      if (!Array.isArray(o)) return o.replaceAll('{0}', q.out);
      let s = q.out;
      for (let i = 0; i < o.length; i += 2) s = s.replace(o[i], o[i + 1]);
      return s;
    };
    for (const [a, b, c] of v) {
      const out = cik(c);
      if (!kod.includes(a)) return { bozuk: a };
      const y = kos(kod.replace(a, b));
      if (y.hata || y.cikti !== out) return Object.assign(y, { beklenen: out, yerine: b });
    }
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
