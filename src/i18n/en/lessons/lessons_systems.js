/* lessons_systems.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  /* idea and feeling names: the lesson's list lives in finish.js, so they go through the dictionary */
  const FEEL = { 'kaçış': 'escape', 'karanlık': 'dark', 'keşif': 'explore', 'savaş': 'fight', 'köy kurma': 'build' },
    F = Object.keys(FEEL),
    feels = {};
  for (const a of F) for (const b of F) if (a !== b) feels[a + ', ' + b] = FEEL[a] + ', ' + FEEL[b];
  feels[F.join(', ')] = Object.values(FEEL).join(', ');
  const sentenceFits = T => {
    const p = root.SOZ.sozVer(T.src);
    return !/^#[^\n]*escape the collapsing cave/m.test(T.src) || p.includes('escape') || p.includes('dark')
      ? true
      : 'The game\'s sentence is about escaping a dark cave, but PROMISE has neither "escape" nor "dark" in it. Change your feelings, or write a new sentence on the "# Game:" line.';
  };

  const STEP1 = `Right now the game wants to make the player feel everything at once. Pick a promise for it.

- Leave **at most two** feelings in the [[PROMISE]] list. Which ones is up to you.
- The sentence on the **# Game:** line at the top should match the feelings you picked. If you picked different ones, change the sentence too.
- [[serves(idea)]] should return [[true]] if the idea's feeling is in [[PROMISE]], and [[false]] if it isn't.

You can also write the sentence for your own game in the scene. It's saved, and you'll see it on the My game page.`,
    HINT1 = [
      'When you tell a friend about the game, which two words do you always say?',
      '[[idea["feel"]]] gives you a single feeling. Is that feeling in the list?',
      'Put those two words in the list. Then make the function say whether the feeling it gets is in the list.',
    ];

  D('soz', {
    yazi: {
      '# Oyun: ışığın bitmeden çöken mağaradan kaç.': '# Game: escape the collapsing cave before your light runs out.',
      '# Hisler: ': '# Feelings: ',
      '"Kılıç"': '"Sword"',
      '"Eşya üretme"': '"Crafting"',
      '"Kamp kurma"': '"Building a camp"',
      '"Peşinden gelen lav"': '"Lava that chases you"',
      '"Çöken zemin"': '"Collapsing floor"',
      '"Karanlıkta parlayan gözler"': '"Eyes glowing in the dark"',
      '"Sönen fener"': '"Dying lantern"',
      '"Gizli odalar"': '"Secret rooms"',
      '"Harita"': '"Map"',
    },
    b: {
      s: 'Your game\'s promise is "Escape the cave before your light runs out". A friend gives you three ideas, but there\'s only room for one. Which one do you pick?',
      o: [
        'Eyes appear in the dark as your light fades',
        'You can set up a farm in the cave',
        'The hero has 30 different hats',
      ],
      n: [
        'You have to wait for crops to grow. The promise tells the player to run.',
        "Putting on a hat doesn't change the escape. But drawing 30 of them takes days.",
      ],
      a: "Eyes in the dark make the player run faster, so they're a good fit for this game. A farm makes the player stop. Hats don't change the game, they only take up your time.",
    },
    k: `A game's promise is a single sentence that says what the player will experience. When a new idea comes along, you check whether it fits that sentence.

The promise of the game in this lesson is "Escape the collapsing cave before your light runs out". It tells you both the player's goal and the pressure they'll feel. The cave has collected 14 ideas so far. They're all good, but if you try to make every one of them, the game will take years and may never be finished. You don't have to delete an idea that doesn't fit the promise. You can use it in another game.

### What does an idea look like in code?
Each idea is a dictionary:

- [[idea["name"]]]: the name of the idea.
- [[idea["days"]]]: how many days you think it will take.
- [[idea["feel"]]]: what it makes the player feel, for example [["dark"]].
- [[idea["must"]]]: if this is [[true]], the game isn't finished without it. The start screen and restarting are like that.

### Is it in the list?
You ask whether something is in a list with [[in]]. The answer is [[true]] or [[false]]:

~~~
var bag = ["torch", "potion"]
print("potion" in bag)    # true
print("sword" in bag)     # false
~~~

### Filling the days
The required jobs get done no matter what, so set their days aside first. Ideas that fit the promise share the days that are left. Work usually takes longer than you guess, so every estimate is multiplied by [[SLACK]]. When [[SLACK]] is 1.5, a job you called 4 days goes into the plan as 6.

If only one of two ideas fits in the days you have left, imagine the game without each of them. Which one, when it's missing, takes an important decision away from the player?`,
    gorev: STEP1,
    hints: HINT1,
    steps: [
      { baslik: 'Pick your promise', gorev: STEP1, hints: HINT1, js: { 1: sentenceFits } },
      {
        baslik: 'Fit it in the calendar',
        gorev: `Now fit the ideas into the days. [[plan(ideas, days)]] should return the list of ideas that go into the first version:

- **All** the [[must]] ideas go in, even if there aren't enough days.
- Only ideas that fit the promise go into the remaining days. Don't leave out one that there's still room for.
- Work always takes longer than you guess. Count each idea as [[days * SLACK]] days.

Lower the number of days in the scene and watch which ideas drop out first.`,
        hints: [
          'Go through the list twice. First the ones that must be there, then the ones that fit the promise.',
          'Keep a [[total]]. Before you take an idea, check: is [[total + cost <= days]]?',
          'On the second pass, check three things: have you already taken the idea, does it fit the promise, and is there room in the days? Every idea you take leaves fewer days.',
        ],
      },
    ],
    testler: {
      '30 günlük plan': 'The 30-day plan',
      'Takvim kısalınca bitiş ekranı değil süs gidiyor': 'With fewer days, the extras go and the end screen stays',
      'Bambaşka oyunların listeleri': 'Lists from completely different games',
      'Söz en fazla iki his': 'The promise is at most two feelings',
      'Cümle ile hisler uyuşuyor': 'The sentence matches the feelings',
      'serves sadece söze uyanı geçiriyor': 'serves only lets through what fits the promise',
      'Kendi sözünle dört takvim': 'Four calendars with your own promise',
      'Gereken fikir sığmıyorsa ona dayanan da girmiyor':
        "If the needed idea doesn't fit, the one that depends on it stays out",
      'Gereken fikir listede sonra geliyor': 'The needed idea comes later in the list',
      'Şart olan fikir gerekeni olmadan da giriyor': 'A required idea goes in even without what it needs',
      'Bambaşka listeler': 'Completely different lists',
    },
    mesaj: Object.assign(feels, FEEL, {
      'Çöken zemin': 'Collapsing floor',
      'Kamp kurma': 'Building a camp',
      'Başlangıç ekranı': 'Start screen',
      'Sönen fener': 'Dying lantern',
      'Ölünce yeniden başlama': 'Restarting after death',
      'Gizli odalar': 'Secret rooms',
      'Peşinden gelen lav': 'Lava that chases you',
      'Eşya üretme': 'Crafting',
      'Bitiş ekranı': 'End screen',
      'Karanlıkta parlayan gözler': 'Eyes glowing in the dark',
      'Kılıç': 'Sword',
      'Harita': 'Map',
      'Ses': 'Sound',
      'Bitiş': 'Ending',
      'Büyük harita': 'Big map',
      'Gizli geçit': 'Secret passage',
      'Son boss': 'Final boss',
      'Zindan': 'Dungeon',
      'Pusula': 'Compass',
      'fikir {0}': 'idea {0}',
      '"{0}" listedeki hislerden biri değil.': '"{0}" isn\'t one of the feelings in the list.',
      'PROMISE boş kaldı. Oyun bir şey vadetsin.': 'PROMISE is empty. The game should promise something.',
      'Oyun {0} şey birden vadediyor. İkisini bırak.': 'The game promises {0} things at once. Keep two.',
      'PROMISE köşeli parantezli bir liste olmalı.': 'PROMISE should be a list in square brackets.',
      'Söz [{0}] iken "{1}" ({2}) için true ya da false gelmedi.':
        'With the promise [{0}], "{1}" ({2}) didn\'t give true or false.',
      'Söz [{0}] iken "{1}" ({2}) için {3} geldi.': 'With the promise [{0}], "{1}" ({2}) gave {3}.',
      '{0} günlük planda aynı fikir iki kez var.': 'The {0}-day plan has the same idea twice.',
      '{0} günlük planda "{1}" yok. O olmadan oyun bitmiş sayılmaz.':
        'The {0}-day plan is missing "{1}". The game isn\'t finished without it.',
      '{0} günlük planda "{1}" var ama söze hizmet etmiyor.':
        'The {0}-day plan has "{1}" in it, but that doesn\'t fit the promise.',
      '{0} günlük planda "{1}" var ama söze uymuyor.':
        'The {0}-day plan has "{1}" in it, but that doesn\'t fit the promise.',
      'Plan {0} güne sığmalıydı, seçtiklerin {1} gün sürüyor.':
        'The plan should fit in {0} days, but what you picked takes {1}.',
      '{0} günlük planda "{1}" dışarıda kalmış. Söze hizmet ediyor, yeri de vardı.':
        'The {0}-day plan leaves out "{1}". It fits the promise and there was room for it.',
      '{0} günlük planda "{1}" var ama ona gereken "{2}" yok.':
        'The {0}-day plan has "{1}" but not "{2}", which it needs.',
      '{0} günlük planda "{1}" dışarıda kalmış. Söze uyuyor, gerekeni planda, yeri de vardı.':
        'The {0}-day plan leaves out "{1}". It fits the promise, what it needs is in the plan, and there was room for it.',
      'const {0} yerinde dursun.': 'Keep the const {0} line.',
    }),
    c: [
      [
        '`feel` is "fight" first, then "dark". Only "dark" is in the promise list. The sword idea will wait for your next game.',
        [
          '"fight" isn\'t in `PROMISE`, so the first line can\'t be true.',
          'The answers are swapped. The loop asks about "fight" first.',
        ],
      ],
    ],
    hg: [
      "You have 10 days to finish the game. The work so far takes 8, so another 5 won't fit. The code says it will.",
    ],
    h: [
      [
        'The plan has 10 days, and 8 are taken. Does the code look at how many days the new job takes?',
        "8 days were taken and the new job needs 5. The check never counted the new job's days, so the plan would have reached 13.",
      ],
    ],
    g: [
      [
        'Put a realistic number on the calendar. In `real_days`, `days` is a list of your estimates. Multiply each one by `slack` and return the total.',
        "`days.size()` tells you how many jobs are in the list. It doesn't tell you how long they take. You need to go through the list one by one.",
      ],
    ],
    kav: {
      ne: "What goes into the first version, and what doesn't.",
      ara: "Find something that's missing from a small game you love. If it were added, would the game get better, or would it turn into a different game?",
    },
    s: {
      s: 'Your game\'s promise is "sneak around, don\'t be seen". There are four jobs left, and each takes a week. But you only have three weeks. Which one do you drop?',
      o: [
        'A silenced gun that knocks out enemies from far away',
        'A sign that shows an enemy has heard you',
        "Restarting within a second when you're caught",
        'Closets you can hide in',
      ],
      n: [
        "Without it, players won't know why they got caught.",
        "You get caught a lot in a stealth game. If there's a long wait every time, people stop trying things.",
        'A closet is just what the promise asks for: staying out of sight.',
      ],
      a: 'The gun seems right for a stealth game. But a player who can knock out every enemy has no need to hide.',
    },
    ozet: "Behind every game you can describe in one sentence, there's a pile of ideas that were cut because they didn't fit it.",
    bedel: {
      kim: [
        [
          'The one looking for the feeling you cut',
          "Your game isn't for them. State your promise clearly on the game's page and they won't download it for nothing.",
        ],
        [
          'The one who wants a long, packed game',
          "Yours will feel short to them. They'll mind less if they know it's short from the start.",
        ],
        [
          'The friend who came up with the idea',
          "They might be sad to see it cut. Show them that it's saved on a separate list.",
        ],
      ],
      feda: "You gave up good ideas that didn't fit your promise.",
    },
    tasarim: {
      fikir: `Derek Yu, who made Spelunky, says finishing a game is a skill of its own. When time gets short, you look at the game's promise to decide what to cut.

Don't delete an idea you cut. Put it on a separate list. And don't leave the start screen, the ending and restarting until last. Players notice right away when those are missing.`,
      kaynak: [
        ['Derek Yu, "Finishing a Game"', 'https://makegames.tumblr.com/post/1136623767/finishing-a-game'],
        ['Max Pears, "Design Pillars"', 'https://www.gamedeveloper.com/design/design-pillars-the-core-of-your-game'],
      ],
    },
    zor: {
      title: 'One needs the other',
      gorev: `"Secret rooms" made it into the calendar, but "Map" didn't. How will the player find those rooms?

Some ideas depend on another idea. The [[NEEDS]] dictionary lists them: the idea's name is on the left, and the name of the idea it needs is on the right. An idea that isn't in the dictionary needs nothing else.

Change [[plan(ideas, days)]] to follow this:

- If the idea it needs isn't in the plan, an idea doesn't go in either.
- The idea it needs may come **later** in the list, and that one may need something too.
- Don't leave out any idea that fits the promise, has what it needs in the plan, and fits in the remaining days.
- [[must]] ideas still always go in. Don't check [[NEEDS]] for them.
- An idea that doesn't fit the promise stays out, even if another idea needs it.

The dictionary is ready in the starter code. The tests will also try other lists and a different [[NEEDS]].`,
      hints: [
        '"Secret rooms" comes before "Map" in the list. If you go through the list once, what\'s in the plan when its turn comes?',
        'When a new idea goes into the plan, it may open the way for one you just skipped. Look at the skipped ones again.',
        "You don't know in advance how many times to go through the list. What happens on the last pass that tells you to stop?",
      ],
      js: { 1: sentenceFits },
      ozet: 'Tech trees in strategy games work this way too: to unlock something, you first need to have unlocked what it depends on. Your own to-do list for a game looks a lot like that tree.',
    },
  });

  D('erken', {
    yazi: {
      '"ateş"': '"fire"',
      'mermi yok': 'no ammo',
      '"bitti"': '"done"',
      '# engel var, hemen çık': "# something's in the way, leave now",
      'kapı açıldı': 'door opened',
      '"eksi"': '"negative"',
      '"az"': '"low"',
      '"çok"': '"high"',
      'az eksi çok': 'low negative high',
      'eksi az çok': 'negative low high',
      'az eksi az': 'low negative low',
      '"tehlike"': '"danger"',
      'canın dolu': 'health is full',
      'gluk gluk': 'glug glug',
      'devam': 'moving on',
      '"ok"': '"arrow"',
      'mana yetmiyor': 'not enough mana',
      'yaralı': 'wounded',
      'öldü': 'dead',
      '"iyi"': '"fine"',
    },
    b: {
      s: 'Your health is 80 and you have 0 bullets. You pull the trigger. What shows up on the screen?',
      o: ['Only "done"', '"no ammo", then "done"', '"fire", then "done"'],
      n: [
        "That's how it should be. But check which [[if]] the [[else]] lines up with.",
        'To fire, [[bullet > 0]] has to be true, and you have no bullets.',
      ],
      a: 'The [[else]] lines up with the outer [[if]], so it checks your health and ignores the bullets. Only dead players see "no ammo"! If you ask about each problem one by one and leave early, you won\'t get mix-ups like this.',
    },
    k: `An early return means leaving a function as soon as something is in the way. These checks at the top are also called guard clauses.

Say a player needs three things to fish: they must be near water, have a rod, and have room in their bag. If you nest the conditions, the real work ends up in the innermost block:

~~~
func fish(o):
    if o.near_water:
        if o.has_rod:
            if o.free_slots > 0:
                throw_line()
~~~
When you add an [[else]] here, you have to check the indent to find out which [[if]] it belongs to. Put it at the wrong level and the player sees the wrong message.

### Flipping the conditions
Ask about each obstacle separately, and leave with [[return]] if it's there:

~~~
func fish(o):
    if not o.near_water:
        return
    if not o.has_rod:
        return
    if o.free_slots <= 0:
        return
    throw_line()
~~~
If the code reaches the last line, nothing is in the way. [[return]] ends the function right there, so you don't need [[else]] either.

### What does the order change?
If the player has no rod and no room in the bag, the code leaves at the first obstacle. If you show messages, the player sees the one for that first obstacle too. So put the thing you want to tell the player first at the top.

Watch the edge when you flip a condition. The opposite of [[> 0]] is [[<= 0]]. If you write [[< 0]], a value of exactly 0 slips through.

### Naming functions
- A function should do one job. If its name has "and" in it, try splitting it in two.
- Give functions that return [[true]] or [[false]] a name that sounds like a question: [[is_alive()]], [[can_shoot()]].`,
    gorev: `Players say "sometimes it won't shoot". When the gun doesn't fire, it should say why.

The player is a dictionary: [[{"health": 80, "stunned": false, "bullet": 5, "cooldown": 0.0}]]

- [[is_alive(o)]]: [[true]] if health is greater than 0.
- [[fire_state(o)]]: [["fire"]] if they can shoot. If they can't, the name of the first obstacle: [["dead"]], [["stunned"]], [["no_ammo"]], [["wait"]]. If there's more than one, return the one that comes first in this order. When [[cooldown]] is greater than 0, the gun isn't ready yet.

One more rule: don't use [[else]] or [[elif]] in [[fire_state]]. No line should be more than 2 tabs deep.`,
    hints: [
      'Say the player is both dead and out of ammo. What do you need to check first to get the right answer?',
      "[[return]] leaves the function. If you found an obstacle and left, the lines below don't run.",
      'Give each obstacle two lines: the condition and the [[return]]. The last line should only run when everything is fine.',
    ],
    testler: {
      'Son mermiyi de atabilir': 'Can fire the last bullet too',
      'Biçim: iç içe if yok, else yok': 'Style: no nested ifs, no else',
      'Elindeki hazırsa değişmiyor': "Keeps the current weapon if it's ready",
      'Elindeki boşsa ilk hazır silah': 'Current one empty: the first ready weapon',
      'Elindeki bekliyorsa ilk hazır silah': 'Current one on cooldown: the first ready weapon',
      'Hazır yoksa en az beklenecek': 'None ready: the shortest wait',
      'Beklemede eşitlik: önce gelen': 'Equal waits: the first in the list',
      'Hiçbirinde mermi yok': 'No ammo in any of them',
      'Ölü oyuncu silah seçemez': "A dead player can't pick a weapon",
      'Sersem oyuncu silah seçemez': "A stunned player can't pick a weapon",
      'Biçim: else yok, derin satır yok': 'Style: no else, no deep lines',
    },
    mesaj: {
      "else ya da elif kullanmadan, early return'le yaz": 'Write it with early returns, without else or elif',
      "Bazı satırlar 2 tab'dan derinde; şartı ters çevirip hemen dön":
        'Some lines are more than 2 tabs deep. Flip the condition and return right away',
      'Kodda else ya da elif var.': "There's an else or elif in the code.",
      "Bazı satırlar 3 tab'dan içeride.": 'Some lines are more than 3 tabs deep.',
    },
    c: [
      [
        'In each call, the first `return` that\'s reached ends the function and the lines below don\'t run. You get "low" for 5, "negative" for -5 and "high" for 50.',
        [
          'The first call is `f(5)`. The negative number comes second.',
          "50 isn't less than 10. Neither condition is true, so it falls to the last line.",
        ],
      ],
      [
        "`return` only ends the function it's in. `_ready` carries on from where it was, and the second potion gets drunk.",
        [
          "`return` doesn't end `_ready`. There are two more lines there.",
          'At full health `return` runs, so that call never reaches the "glug glug" line.',
          'Health is 60 in the second call, so the potion gets drunk.',
        ],
      ],
      [
        "A `return` inside a loop ends both the loop and the function, so you get the index of the first empty slot. If there isn't one, the code falls through to -1 at the bottom.",
        [
          'Slot 2 is empty too, but the code leaves the moment it finds 1.',
          'The second bag has no empty slot. Slot 1 has a bow in it.',
          'One call returns one value. It stops looking once it finds 1.',
        ],
      ],
    ],
    hg: [
      "Players aged 12 and under get 50 percent off. A player who is exactly 12 doesn't get it.",
      "If you don't have enough mana, the spell shouldn't happen and your mana should stay the same. The game says it's not enough, but takes it anyway.",
      'A character under 50 health should be hurt, and one with none left dead. The game calls a character with 0 health hurt too.',
    ],
    h: [
      [
        'Which of the two `if` lines does a 12-year-old match?',
        '12-year-olds were meant to get the discount too, but `<` left them out. Always try the number right at the edge.',
      ],
      [
        'Does the function stop after it prints "not enough mana", or does the next line run too?',
        '`pass` does nothing. The code went on and took the mana anyway. You need `return` to leave the function when something is in the way.',
      ],
      [
        'When health is 0, which condition is true first?',
        '0 is less than 50 too, so a dead player left at the first check as "wounded". Either narrow the first condition or move the death check up.',
      ],
    ],
    g: [
      [
        'The player is at a door. `door` should return `"danger"` if there are enemies, `"locked"` if the door is locked and they have no key, and `"opened"` otherwise. Use early returns.',
        "With enemies around, there's no need to look at the lock, so check them first. A locked door is only a problem without a key.",
      ],
      [
        "The jump key was pressed. `will_jump` should follow these rules: a stunned player can't jump, and a player on the ground can. In the air, they can only jump if `pay` is greater than 0, because that means they just walked off an edge.",
        'Being stunned stops you on the ground too, so check it first. Once only players in the air are left, what do you need to look at?',
      ],
      [
        'Is the level over? `all_dead` should return `false` the moment it sees someone with health above 0. If nobody is left alive, the result should be `true`.',
        'To say `true`, you need to have looked at the whole list. Should that line be inside the loop or outside?',
      ],
    ],
    ozet: 'Shooting, opening a door, casting a spell: each one starts by asking "can they do it?" Those functions usually begin with early returns.',
    zor: {
      title: 'Let the game pick the weapon',
      gorev: `When the ammo runs out, the player is left holding an empty gun. Let the game pick a weapon that can fire.

[[pick_weapon(o, weapons)]] should return the name of the chosen weapon. [[weapons]] is a list, and each weapon is a dictionary like this: [[{"name": "bow", "bullet": 5, "cooldown": 0.0}]]. The player's dictionary now also has the name of the weapon in their hand: [[o["weapon"]]].

- If the player is dead or stunned, [["none"]].
- A weapon is **ready** if it has ammo and its [[cooldown]] isn't greater than 0.
- If the weapon in hand is ready, don't switch. Return its name.
- If it isn't, return the first ready weapon in the list.
- If none are ready, return the one with the shortest wait among those that have ammo. If it's a tie, the one that comes first in the list.
- If none have ammo, [["none"]].

Don't use [[else]] or [[elif]] anywhere in the code. No line should be more than 3 tabs deep. The old limit of 2 tabs still applies to [[fire_state]].`,
      hints: [
        'The rules are listed in order. Each one can be a place where you leave the function.',
        'You can leave early inside a loop too. [[continue]] drops that weapon and moves on to the next one.',
        "While you look for the shortest wait, which two pieces of information do you keep? Weapons without ammo shouldn't be part of that search.",
      ],
      ozet: "Many shooters switch weapons for you when the ammo runs out. If the rules aren't clear, the player ends up with the wrong weapon at the worst moment.",
    },
  });

  D('tipler', {
    yazi: { '"on"': '"ten"', '"ejderha"': '"dragon"', '"ok"': '"arrow"' },
    b: {
      s: 'Someone typed "ten" where a number should go. That line only runs at the boss, three hours into the game. Who finds the bug first?',
      o: [
        'A player who reaches the boss at hour three',
        "Godot, while you're typing the line",
        'Godot, when the game starts',
      ],
      n: [
        "There's no type on [[amount]]. Godot has no way to know that text is wrong there.",
        "[[boss_fight()]] doesn't run when the game starts. The subtraction only happens when the code reaches that line.",
      ],
      a: "Godot doesn't know that [[amount]] has to be a number, so it can't warn you. If you'd written [[amount: int]], the line would have turned red while you were still typing.",
    },
    nasil: [
      '[[Array[String]]] is an array that only takes text.',
      '[[name: String]] says this function must be given text.',
      "[[-> void]] says the function doesn't give back a value. If it did, its type would go here: [[-> int]].",
      'If you wrote [[add(5)]], Godot would point at this line before the game starts.',
    ],
    k: `A type says what can go into a variable: a number, a string or a list. You don't have to write types in GDScript, but if you do, Godot shows you many mistakes before the game runs.

Say a string has slipped in among the prices in your shop. Without types, you only notice when someone buys that item. With types, the editor marks the line as an error.

~~~
var health: int = 100
var speed := 220.0
var names: Array[String] = []
var price: Dictionary[String, int] = {}

func hit(amount: int) -> void:
    health -= amount
~~~
- [[health]] only takes whole numbers.
- [[:=]] works out the type from the value. 220.0 has a decimal point, so [[speed]] becomes a [[float]].
- Only strings go into the [[names]] array.
- In the [[price]] dictionary, keys are strings and values are whole numbers.
- [[amount: int]] says what the function should be given, and [[-> void]] says it doesn't return a value.

Now if you write [[hit("ten")]], Godot gives an error right away. When it knows the types, the editor also makes better suggestions, and the code runs a bit faster.

### Are = and := the same?
If you write [[var x = 5]], [[x]] can become [["five"]] later. If you write [[var x := 5]], [[x]] is always a whole number.

### Dividing whole numbers
When you divide two [[int]] values, the fraction is dropped, so [[7 / 2]] is 3. If you want the fraction, convert one of the numbers: [[float(7) / 2]] gives 3.5.

### map() forgets the type
[[map()]] always gives you an untyped array. Even if every element in it is a number, this assignment is an error:

~~~
var sizes: Array[int] = names.map(
    func(n): return n.length())   # ERROR
~~~
First create an empty typed array, then copy the elements into it with [[assign()]]:

~~~
var sizes: Array[int] = []
sizes.assign(names.map(
    func(n): return n.length()))
~~~
[[filter()]], [[slice()]] and [[duplicate()]] do keep the array's type.`,
    gorev: `Write a score book. Only numbers can go in, and the lists it gives back contain only numbers too.

- [[scores]]: an array that only takes [[int]], empty at the start.
- [[add_score(s)]]: adds the score to the book.
- [[passed(threshold)]]: the scores that are equal to or greater than this number.
- [[double_it()]]: twice each score. The array it returns should be an [[Array[int]]] too.
- [[average()]]: the average, with its fraction. If the book is empty, [[0.0]].

If you use [[map()]], Godot will give you an error. Read the message. It tells you which two types don't match.`,
    hints: [
      'What type of array does [[map]] give you? What happens when you divide two [[int]] values?',
      "[[filter]] keeps the array's type, [[map]] doesn't. You can create an empty [[Array[int]]] and copy the elements into it.",
      'Copy the elements into the new array with [[assign]]. For the average, handle the empty array first, and make one of the numbers a [[float]] when you divide.',
    ],
    testler: {
      'add_score çalışıyor': 'add_score works',
      'skorlar tipli bir dizi': 'scores is a typed array',
      'Sonuç Array[int]': 'The result is an Array[int]',
      'Ortalama küsuratlı': 'The average keeps its fraction',
      'Boşken 0.0': '0.0 when empty',
      'Küsuratı sıfır olan sayı ve metin giriyor': 'Numbers like 12.0 and number strings go in',
      'Deftere giren her şey int': 'Everything in the book is an int',
      '12.5 ve "12a" atlanıyor': '12.5 and "12a" are skipped',
      'null, true ve liste atlanıyor': 'null, true and lists are skipped',
      'Eksi skorlar atlanıyor': 'Negative scores are skipped',
      'Eski skorlar siliniyor': 'The old scores are cleared',
      'Üst üste eklenir': 'Amounts add up',
    },
    c: [
      [
        'When you divide two `int` values, the fraction is dropped, so 7 / 2 is 3. Make one of them a `float` and the fraction stays.',
        [
          'In the first division both numbers are `int`, so the fraction is dropped.',
          'In the second division `b` becomes a `float` first, so the fraction stays.',
        ],
      ],
      [
        "The value is converted to the variable's type. As a `float`, 10 is printed as 10.0. When 7.9 goes into an `int`, the fraction is dropped. It isn't rounded.",
        [
          'The two types are swapped. `speed` is the `float` and `amount` is the `int`.',
          "`int` doesn't round. It drops everything after the point.",
          "`speed` is a `float`, so it's printed as 10.0.",
        ],
      ],
      [
        'If you write `var box = 5` without a type, anything can go in the box later. With `:=`, Godot would have stopped you on the second line.',
        [
          '5 was the first value. The second line replaced it with "key".',
          '"key" is text in quotes, so it\'s a `String`.',
          "5 isn't in the box anymore. The true also shows that there's a string inside.",
        ],
      ],
    ],
    hg: [
      'Every value should go up by 1. The game gives an error when it puts the result into a list of `int`s.',
      'Four frames of 0.25 seconds should add up to 1 second. The timer stays at 0.',
      "The game should read 12 from the save and add 1. It gives an error while it's still reading the number.",
    ],
    h: [
      [
        'The error message mentions two array types. Which one does `map` give, and which one does `b` expect?',
        "`map` returns an untyped array, so you can't assign it straight to a typed variable. `assign` copies the elements into the typed array.",
      ],
      [
        'Adding 0.25 four times should make 1. Can `duration` hold a number with a fraction?',
        "`:= 0` makes the type `int`. The fraction of the 0.25 added on each frame was dropped, so the time stayed at 0. If you're tracking time, start with 0.0.",
      ],
      [
        'Does `split` give you numbers or strings?',
        '`split()` gives strings, even when they contain digits. Convert with `int()` before you put one in an `int` variable.',
      ],
    ],
    g: [
      [
        "Long names don't fit above the health bar. `long_ones` should return the names that are longer than `n`.",
        "A name with exactly `n` letters doesn't go in the list. The function that picks elements from a list also keeps the array's type.",
      ],
      [
        'The scores came from the save file as strings. `numbers` should turn them into numbers and return them as a typed array.',
        'Collect the result in an empty `Array[int]`. Which function turns a string into a number?',
      ],
      [
        "`bag` is a typed dictionary that goes from item name to count. `add` should raise the item's count by `n`. `amount` should say how many of that item there are, and return 0 if it isn't in the bag.",
        'You get an error if you try to read an item that was never in the bag. `get` can take a second value.',
      ],
    ],
    ozet: 'A misspelled name or a value of the wrong kind gets caught before the game runs. Types don\'t catch "null instance" errors, though. You still have to look out for those yourself.',
    zor: {
      title: 'Broken save',
      gorev: `The player's old scores come from a save file. Everything in it is mixed up: some numbers have a fraction, some have turned into text, some are broken.

Add the function [[load_scores(saved: Array) -> int]]. It should clear the old scores in [[scores]] and put in the good ones from [[saved]], in order. It should return how many it **skipped**.

- A whole number goes in as it is.
- A number with a zero fraction, like [[12.0]], goes in as 12. [[12.5]] is skipped.
- Text that contains only a whole number, like [["12"]], goes in as 12. Any other text is skipped.
- A negative score is skipped, whatever form it comes in.
- Everything else is skipped: [[null]], [[true]], lists.

You can check a value's type with [[x is int]], [[x is float]] and [[x is String]]. [[is_valid_int()]] tells you whether a string is a whole number.`,
      hints: [
        'There are two questions for each value: is it good, and if so, which number is it? Give that job to a separate function and the loop gets shorter.',
        "Check the type first, then the value. Don't compare something to a number if you don't know its type.",
        "Scores can't be negative. Is there a number you could reserve for broken values?",
      ],
      ozet: 'When Godot reads back numbers saved as JSON, they always come back as float. A game that saves 12 reads 12.0.',
    },
  });

  D('referans', {
    yazi: {
      '# dıştaki artık ayrı bir sözlük': '# the outer one is a separate dictionary now',
      '# ya onun içindeki liste?': '# but what about the list inside it?',
      '"Can"': '"Max"',
      '"ok"': '"arrow"',
    },
    b: {
      s: "You put two orcs on the map, but you only hit the one called [[a]]. What does the other one's health say?",
      o: ['20', '30', '10'],
      n: [
        'It would stay at 30 if there were two separate orcs. How many times was [[recipe]] created?',
        "10 is the damage of the hit. That's how much the health drops from 30.",
      ],
      a: "There aren't two orcs on the map. There's one orc with two names. [[=]] doesn't copy a dictionary, and arrays and objects work the same way. Numbers and strings really are copied.",
    },
    nasil: [
      "[[=]] doesn't make a copy. [[a]] and [[b]] are two names for the same dictionary.",
      '[[duplicate()]] gives a new dictionary, but the [[bag]] array inside is still shared.',
      "[[duplicate(true)]] copies what's inside too.",
      'A key is added to the bag in [[a]].',
      "The key shows up in the bags of [[b]] and [[c]] too. [[d]] has its own bag, so it didn't change.",
    ],
    k: `A reference is a name that points to a value and doesn't hold the value itself. When you assign an array to another variable, no new array is created. Both names point to the same one.

Think of a scoreboard. You sort the player list to show it on the board, but both names point to the same array, so the real order of the players changes too.

~~~
var a = [1, 2]
var b = a
b.append(3)
print(a)    # [1, 2, 3]
~~~
The 3 was added through the name [[b]], but [[a]] is the same array, so you see it there too.

- [[Array]], [[Dictionary]] and objects are passed by reference.
- Numbers, [[String]], [[bool]] and [[Vector2]] are copied.

The same goes for values you pass to a function. If the function adds an element to the array it's given, the array outside changes too.

### Making a copy

~~~
var b = a.duplicate()
var c = a.duplicate(true)
~~~
[[duplicate()]] only makes a new outer array or dictionary. What's inside is still shared. [[duplicate(true)]] copies the arrays and dictionaries inside as well.

You see the difference with nested lists. If you copy [[[{"name": "potion", "amount": 1}]]] with [[duplicate()]], both arrays point to the same potion dictionary. Set [[amount]] to 5 in the copy, and the original bag says 5 too. If there are other arrays or dictionaries inside, use [[duplicate(true)]].

### Let the name say what the function does
If your function changes the array it's given, say so in its name: [[shuffle]], [[sort_list]]. If it doesn't, have it return a new array.

### Try it
Change the amount of a single item in the copy, then print the original bag. If the two numbers change together, the copy isn't deep enough.`,
    gorev: `Players sent in three complaints:

- "The players get out of order when I look at the scoreboard." [[sorted_list(list)]] should return a sorted array without changing the one it's given.
- "Ada picked up a sword, and it showed up in Max's bag too!" [[new_player(name)]] should make a new player from [[TEMPLATE]] every time. It should set the name, and no items should be shared with anyone.
- "I give an item, but it doesn't go in the bag." [[give_item(player, item)]] should add the item to the given player's own bag.`,
    hints: [
      'For each complaint, ask: should there be one thing here, or two separate things?',
      "There's a list inside [[TEMPLATE]] too. [[duplicate()]] separates the dictionary, but that list is still shared.",
      'Copy first, then sort the copy. For a new player, use [[TEMPLATE.duplicate(true)]]. Don\'t copy when you give an item: [[player["bag"].append(item)]].',
    ],
    testler: {
      'Verilen dizi değişmedi': "The given array didn't change",
      'give_item oyuncuyu değiştiriyor': 'give_item changes the player',
      'Çantalar birbirinden bağımsız': 'The bags are independent',
      'Can ve çanta geri geliyor': 'Health and bag come back',
      'İkinci yüklemede de aynı hâl': 'Loading again gives the same state',
      'Ekrandaki sözlük de değişiyor': 'The dictionary on the screen changes too',
      'Sonradan eklenen bilgi kalkıyor': 'Values added later are removed',
      'Yeni kayıt eskisinin yerine geçiyor': 'A new save replaces the old one',
      'Kayıt yoksa oyuncu aynı kalıyor': 'Without a save, the player stays the same',
      'Verilen dizi aynı kaldı': 'The given array stayed the same',
      'Gerçek oyuncu değişmez': "The real player doesn't change",
      'Kopyalar bağımsız': 'The copies are independent',
    },
    c: [
      [
        '`b` is a second name for the same dictionary, while `c` is a separate copy. The 5 you set through `b` shows up when you read it through `a` too.',
        [
          "`b` isn't a new dictionary. A change you make through it shows up in `a` too.",
          '`c` was copied before the health became 5, so it stayed at 10.',
        ],
      ],
      [
        'An array is passed by reference, so the potion added inside shows up outside too. A number is copied. The function only raised its own copy.',
        [
          "Gold is a number. Adding 50 inside doesn't reach the outside.",
          'The bag is an array. The potion added inside goes into the bag outside too.',
          "It's the other way round: the array is shared, the number is a copy.",
        ],
      ],
      [
        '`d = []` only points the inner name at a new array, so the bullets outside stay. `clear()` empties the shared array itself.',
        [
          "`new_list` doesn't delete the bullets. It gives the name `d` to another array.",
          "`clear()` doesn't create a new array. It empties the one it has.",
        ],
      ],
    ],
    hg: [
      'You made a new map from a template and changed one tile. The template changed too.',
      'The character should leave a trail as it walks, with a point for each step. All the points are in the same place.',
      'The player should move 10 pixels to the right. The code runs, but the player stays put.',
    ],
    h: [
      [
        'Changing one cell in the copy changes the template too. Were the inner rows copied as well?',
        'Plain `duplicate()` only makes a new outer array, so the inner rows are still shared. `duplicate(true)` copies them too.',
      ],
      [
        'All three positions in the trail are the same. Were three separate arrays added to the list, or the same array three times?',
        'The same array went into the trail three times, so every entry showed the last position. To keep the position at that moment, add a copy.',
      ],
      [
        'When you assign a `Vector2` to a variable, is it copied or shared?',
        "`Vector2` is copied. `pos` was a separate value, so moving it didn't move the player. Change the position in the dictionary directly.",
      ],
    ],
    g: [
      [
        "Only odd-numbered rooms will open. `odd_one` should return a new array without the even numbers, and the given array shouldn't change.",
        "Don't delete elements from the given array. Do you remember the function that collects the elements matching a condition into a new array?",
      ],
      [
        "The player wants to see the result before they attack. `preview` should return a copy with `health` lowered by `damage`. It's only a preview, so the real player stays the same.",
        'Look at where you write the damage: to the given `player`, or to its copy?',
      ],
      [
        "The same wave will come several times. `wave` is an array of enemy dictionaries. `duplicate_items` should return an array with `n` copies of the wave. Hitting an enemy in one copy shouldn't affect the others.",
        'The wave is an array, and each enemy in it is a dictionary. Both need to be new.',
      ],
    ],
    ozet: "If hitting one enemy lowers everyone's health, they're probably all using the same dictionary.",
    zor: {
      title: 'Checkpoint',
      gorev: `The player touches a checkpoint, then dies. They should go back to how they were when they saved. But the second time they die, their bag also has items they picked up **after** the save!

- [[save_point(player)]]: store the player's current state. When it's called again, the new save replaces the old one.
- [[load_point(player) -> bool]]: put the player back to the saved state and return [[true]]. If there's no save, leave the player alone and return [[false]].
- The health bar and the bag screen look at the same player dictionary. When you load, change **what's inside that dictionary**.
- Anything added to the dictionary after the save, such as [["poisoned"]], should be gone after loading.
- However many times the same save is loaded, it should always give the same state.`,
      hints: [
        'One copy when you save seems like enough. What do you give the player when you load: the save itself?',
        "If you put a new dictionary in the [[player]] variable, the player outside doesn't change. You can empty the dictionary you have and fill it again.",
        'Say a sword goes into the bag after loading. Which bags does that sword show up in?',
      ],
      ozet: 'Players call bugs that multiply an item when you load a save "dupes". One cause is the save and the player sharing the same list.',
    },
  });

  D('ozellik', {
    b: {
      s: 'Ten places in the code change the health, and here are two of them. The screen showed -10. Where would you put the rule "health never goes below 0" so that this can\'t happen again?',
      o: [
        'On the variable itself, so everyone goes through it',
        'In each of the ten functions, one by one',
        "In the health bar, as long as it doesn't show a negative number",
      ],
      n: [
        'The spike has the rule, but the poison forgot it. When you add an eleventh place, you could forget again.',
        'The bar shows 0, but the health behind it is still -10. A potion that gives 20 health leaves you with 10.',
      ],
      a: "If you write it in ten places, you'll forget one, which is what happened with the poison. If you hide it in the bar, the health is still -10. In Godot you can write the rule on the variable itself. Then it works no matter who changes the health.",
    },
    nasil: [
      'Here, -3 is assigned to [[sound]].',
      'Assigning a value runs [[set]], and the new number arrives as [[value]]. [[clampi]] keeps it between 0 and 10.',
      'Reading [[silent]] runs [[get]], which works out the answer at that moment.',
      '[[sound]] is now 0, so [[silent]] is [[true]].',
    ],
    k: `A setter is code that runs when a variable is given a value. A getter runs when the variable is read.

Think of an ammo count. Shooting lowers it, and picking up a box raises it. You want the number to stay between 0 and 6, and the text on the screen to update on every change. Write the rule once in the setter and it works no matter who changes the ammo:

~~~
signal ammo_changed(new_value: int)

var ammo := 6:
    set(value):
        ammo = clampi(value, 0, 6)
        ammo_changed.emit(ammo)
~~~
- When someone writes [[player.ammo -= 1]], this code runs by itself. [[value]] is the new number they're trying to set.
- [[clampi]] keeps the number between 0 and 6.
- The signal sends the new number, after the limit is applied.

The line [[ammo = ...]] inside the setter doesn't run the setter again. It just writes the value. If you forget this line, the variable never changes.

### Calculating on read

~~~
var is_empty: bool:
    get:
        return ammo == 0
~~~
Every time [[is_empty]] is read, it checks the ammo again. If it were a plain variable, you'd have to update it by hand whenever the ammo changed. Don't store something you can work out from another value. Calculate it with a getter.

### Things to watch
- The starting value ([[:= 6]]) doesn't go through the setter.
- [[+=]] and [[-=]] do go through it.
- If the value stayed the same, don't send the signal, or menus will redraw for nothing. The example above doesn't check this: picking up a box with 6 bullets still sends the signal.
- For a message you send only once, like "out of ammo", the old value matters too. If the number was already 0, the message has been sent before.
- Don't do slow work in a setter. Whoever writes [[x = 5]] doesn't expect that.`,
    gorev: `Spikes, potions, poison: they all change [[health]]. These rules should work no matter who changes it:

- [[health]] always stays between 0 and [[MAX]].
- When the health **really** changes, emit [[health_changed(old, new_value)]]. Drinking a potion at full health shouldn't send it.
- When health drops to 0, emit [[died]] after that. Hitting a dead character shouldn't send it again.
- Reading [[ratio]] should give the health as a fraction of [[MAX]], between 0.0 and 1.0. Nobody should have to update it by hand.`,
    hints: [
      'You need to send the old health too. When should you save it?',
      "Inside [[set(value)]], in order: save the old health, limit the new one and write it, leave if it's the same, otherwise send the signal.",
      "If the health didn't change, no signal goes out. Don't store [[ratio]] anywhere. Calculate it in [[get]] each time it's read.",
    ],
    testler: {
      "Can MAX'ı geçmez": "Health doesn't go above MAX",
      "Can 0'ın altına inmez": "Health doesn't go below 0",
      'oran hesaplanıyor': 'The ratio is calculated',
      'Signal eski ve yeni değeri taşır': 'The signal carries the old and new values',
      'Değişmediyse signal yok': 'No signal if nothing changed',
      'died sadece can 0 olunca, bir kez': 'died is sent once, only when health reaches 0',
      'Önce health_changed, sonra died': 'health_changed first, then died',
      'Sınır büyüyünce can aynı miktarda artıyor': 'When the limit grows, health goes up by the same amount',
      'Can yeni sınırı geçemiyor': "Health can't go above the new limit",
      'Küçülünce sığmayan can azalıyor': "When the limit shrinks, health that doesn't fit goes down",
      'Küçülünce sığan can aynı kalıyor': 'When the limit shrinks, health that fits stays the same',
      'Ölü oyuncunun canı artmıyor': "A dead player doesn't gain health",
      'Oran yeni sınıra göre': 'The ratio uses the new limit',
      'Sınır en az 1': 'The limit is at least 1',
      'Can değişmezse haber yok': 'No signal if the health stays the same',
      'Haber bir kez gidiyor, oran o anda doğru': 'One signal, and the ratio is right at that moment',
      'Yaralıyken büyüyünce de oran doğru': "The ratio is also right when a wounded player's limit grows",
      'Üst sınır': 'Upper limit',
      'Sessiz': 'Silent',
      '99 xp yetmez': "99 xp isn't enough",
      'Bir kez patlar, ısı 0 olur': 'Explodes once and heat goes to 0',
      'Eksiye inmez': "Doesn't go negative",
      'Arada dokunmaz': 'Leaves values in range alone',
    },
    c: [
      [
        "The starting value doesn't go through the setter, so it stays 1. The next assignment does, and 5 is multiplied by two.",
        [
          "`:= 1` is the starting value. The setter doesn't run there.",
          "`x = 5` goes through the setter, where it's multiplied by two.",
        ],
      ],
      [
        "A getter doesn't store the value. It checks again on every read. When health drops to 25, `wounded` becomes true by itself.",
        [
          "`wounded` doesn't remember the first answer. On the second read, health is 25.",
          "On the first read health is 40, which isn't less than 30.",
          "It's the other way round: you're wounded when health gets low. It's false at 40 and true at 25.",
        ],
      ],
      [
        '`+=` goes through the setter too. The tank would reach 120 but stops at 100, then loses 5.',
        [
          "You subtracted 5 from 120. The tank couldn't go above 100.",
          'The last change used up another 5 fuel.',
          '90 is the fuel at the start. The tank filled up in between, then lost 5.',
        ],
      ],
    ],
    hg: [
      'When you have 50 gold, the screen should say 50. It shows the old amount.',
      "Speed can't go over 300. Setting it to 450 should give 300, but it stayed at 0.",
      "The level text should only update when the level changes. Setting it to 1 when it's already 1 sends a signal too.",
    ],
    h: [
      [
        'At the moment the signal is sent, does `gold` have its new value yet?',
        "The signal went out with the old gold, before the new value was assigned. Sending `v`, the new value, fixes it. It's tidier to assign first and send the signal after.",
      ],
      [
        '450 gets limited to 300. But where is that 300 written?',
        "The limited number stayed in `v`, and nothing wrote it to `speed`. If you don't assign to the variable itself inside the setter, its value never changes.",
      ],
      [
        'The level is 1 and gets set to 1 again. Does the setter leave early in that case?',
        "The signal went out even though the level didn't change. If the new value is the same as the old one, leave the setter.",
      ],
    ],
    g: [
      [
        'Write the sound setting. The setter for `sound` should keep the value between 0.0 and 1.0. The getter for `silent` should return `true` if the sound is 0.',
        "The function that limits numbers with a fraction is `clampf`. `silent` doesn't store anything. When it's read, it looks at `sound`.",
      ],
      [
        'The level should go up with experience. Write a getter for `level`: every 100 xp is one level, and you start at level 1.',
        "From 0 to 99 xp the level is 1, and at 100 xp it's 2. Remember that dividing whole numbers drops the fraction.",
      ],
      [
        "The gun heats up as it fires. Write a setter for `heat`: it shouldn't go below 0. When it reaches 100, the gun explodes, so `exploded` is sent and the heat goes back to 0.",
        "The gun should explode at 130 heat too. Don't write the condition as exactly equal to 100.",
      ],
    ],
    ozet: 'A gold counter follows the same order. The value changes, the signal arrives, the text updates.',
    zor: {
      title: 'Health that grows with level',
      gorev: `When the player levels up, their maximum health should grow too. When they're cursed, it should shrink. Add a [[max_health]] variable for this. It starts at [[MAX]] and never goes below 1.

- [[health]] can't go above [[max_health]] now. [[ratio]] should be calculated from it too.
- When [[max_health]] grows, [[health]] goes up **by the same amount**: if you're at 40/100 and it becomes 120, you get 60/120. A dead player's health stays 0.
- When [[max_health]] shrinks, health only goes down if it doesn't fit under the new limit.
- [[health_changed]] is still only sent when the health really changes, and only once.
- If [[ratio]] is read at the moment [[health_changed]] is sent, it should already be right for the new state.`,
      hints: [
        '[[max_health]] needs a setter too. Think about what happens when you change [[health]] inside that setter.',
        'You need the old limit to find how much it grew. Save it before you write the new one.',
        'The signal goes out the moment you write [[health]]. If a listener reads [[ratio]] right then, which limit does it see?',
      ],
      ozet: 'In many role-playing games, leveling up raises both the maximum health and the current health. If only the maximum grew, the bar would suddenly look emptier.',
    },
  });

  D('kalitim', {
    yazi: {
      '"cik"': '"squeak"',
      '"gıcırt"': '"creak"',
      '" GÜM"': '" THUD"',
      '"ben "': '"I\'m "',
      'ben B': "I'm B",
      'ben A': "I'm A",
    },
    b: {
      s: '[[shout()]] is only written in Enemy. You call it on a Boss. What do you hear?',
      o: ['GRAAA', 'squeak', 'Error: Boss has no shout()'],
      n: [
        '"squeak" is Enemy\'s sound. But the one shouting is a Boss, and it has its own [[sound()]].',
        'It says [[extends Enemy]], so Boss gets [[shout()]] ready-made.',
      ],
      a: "Boss gets everything in Enemy, and that includes [[shout()]]. It only changed [[sound()]] for itself. When [[shout()]] runs, it uses the Boss's sound.",
    },
    nasil: [
      "[[Door]] is a plain door. It gets its sound when it's made, and [[open]] returns that sound.",
      '[[extends Door]] says the iron door gets everything the door has.',
      'In [[_init]], [[super("creak")]] calls the door\'s [[_init]] with this sound.',
      "The iron door changes [[open]]. Here, [[super()]] calls the door's [[open]].",
      'The same line works for both doors. Each door gives its own sound.',
    ],
    k: `Inheritance means a class gets everything from another class. You were already doing this when you wrote [[extends Node]]: your script got all the features of Node.

A boss is an enemy too. Only its health and its attack are different. You don't have to write the health and attack code again. You take it from Enemy and change what's different:

~~~
class Enemy:
    var health := 10
    func attack() -> int:
        return 5

class Boss extends Enemy:
    func _init():
        health = 100
    func attack() -> int:
        return super() * 3
~~~
- With the line [[Boss extends Enemy]], Boss gets the variables and functions in Enemy.
- [[health]] comes from Enemy. Boss sets it to 100 when it's created.
- Both have [[attack]]. On a Boss, the one Boss wrote runs.
- [[super()]] calls the function with the same name in Enemy. The result is 5 × 3 = 15.

If the function expects a value, you put it in the parentheses of [[super]]. To call a different function from the parent class, use [[super.other_func()]].

### super in _init
If you write an [[_init]] in the child class, the parent's [[_init]] doesn't run by itself, and Godot doesn't give an error either. If the parent expects a value when it's created, write [[super(value)]] on the first line.

### All in one list

~~~
for d in enemies:
    print(d.attack())
~~~
The list can hold both orcs and bosses. The loop doesn't ask what they are. Each enemy runs its own [[attack]]. This is called polymorphism. When you add a new kind of enemy, this loop stays the same.

### Asking what it is
[[if d is Boss:]] checks whether the object is a Boss. It's also [[true]] for classes that extend Boss. If you find yourself writing many [[is]] checks in a row, think about moving that behavior into the classes as a function.

### A common mistake
A child class should be able to do everything its parent does. If you put [[fly()]] in a bird class and make a penguin extend it, someone will try to fly the penguin one day.`,
    gorev: `The blacksmith wants three weapons. [[Weapon]] is ready, and it lowers the damage based on armor.

- [[Sword]]: its name is [["Sword"]] and its power is 10. An ordinary weapon.
- [[FireSword]]: also a sword, named [["Fire Sword"]]. It should hit as hard as a sword, plus 5 damage that armor can't lower.
- [[Bow]]: its name is [["Bow"]] and its power is 6. Armor shouldn't lower the arrow's damage.

[[total_damage(weapons, armor)]] should add up the damage of all of them. If the blacksmith adds an axe tomorrow, you shouldn't have to change this function.`,
    hints: [
      "How is each weapon different from its parent class? Only write what's different.",
      "FireSword shouldn't calculate its damage from scratch. It should get it from the parent. Bow doesn't use the parent's calculation at all.",
      "[[super]] calls the parent's function. When you add them up, don't check the kind of weapon. Each one calculates its own damage.",
    ],
    testler: {
      'Kılıcın 3. ve 6. vuruşu iki kat': "The sword's 3rd and 6th hits are doubled",
      'Ateş hasarı iki katına çıkmıyor': "Fire damage isn't doubled",
      'Kalın zırhta da doğru': 'Right against thick armor too',
      'Yayda zırh yine etkisiz': "Armor still doesn't affect the bow",
      'Hammer her ikinci vuruşta': 'Hammer on every second hit',
      'Düz silah da vurabiliyor': 'A plain weapon can attack too',
      'Hammer bir silah, adı doğru': 'Hammer is a weapon with the right name',
      'Her silah kendi vuruşunu sayıyor': 'Each weapon counts its own hits',
      'Hasara bakmak vuruş sayılmıyor': "Checking the damage doesn't count as a hit",
      '8 hasar, 4 can': '8 damage, 4 health',
      'Zırhsız aynı kalır': 'Without armor it stays the same',
    },
    c: [
      [
        "`greeting()` is written in the parent class, but the object is a B. The call to `name()` goes to the version in the object's own class.",
        [
          '`greeting()` is written in A, but the object calling it is a B. The name comes from B too.',
          "Once B writes its own `name()`, the one in A doesn't run. The two don't get joined.",
        ],
      ],
      [
        "A plain enemy gives 10. The golden one gets 10 from `super()`, adds 25 and gives 35. That's 45 in total.",
        [
          "35 is only the golden enemy's reward. There's a plain enemy in the list too.",
          'You left out the extra 25 that the golden enemy gives.',
          'You added 25 to both enemies. A plain one only gives 10.',
        ],
      ],
      [
        'Every Boss is an Enemy, but not every Enemy is a Boss. `is` is true for the parent class too.',
        [
          'Boss extends Enemy, and `is` counts that.',
          'It only goes one way. `d` was created as a plain Enemy.',
          'You have the questions the wrong way round. The first one asks whether the Boss is an Enemy.',
        ],
      ],
    ],
    hg: [
      'An orc chief should have 5 more power than a normal orc. This one has half as much.',
      'The axe should have a power of 12. The one in the game hits with 1.',
      'A trap chest should give you a bomb. This one gives you gold.',
    ],
    h: [
      [
        "The chief's power should be 10 + 5. Which class has the 10, and does the chief use it?",
        "The chief should have 5 more power than a normal orc. When you write a new function with the same name, the parent's doesn't run by itself. You call it with `super()`.",
      ],
      [
        "`Weapon` gets its power when it's created. Does the axe give it a number when it's created?",
        "When a child class has its own `_init`, you have to call the parent's yourself. Nobody did, so the power stayed at 1, and Godot didn't give an error either.",
      ],
      [
        'Compare the function names in the two classes letter by letter.',
        "To replace a function from the parent class, the name has to match exactly. `rewarded` counted as a brand new function, so `reward()` ran the parent's version.",
      ],
    ],
    g: [
      [
        "Calculate the area that spells cover. `area()` in `Shape` is ready and returns 0.0. `Square` takes `k` when it's created, and its area is `k * k`. `Circle` takes `r` when it's created, and its area is `PI * r * r`.",
        'The number passed to `_init` is gone when the function ends. If `area()` needs it later, where should you keep it?',
      ],
      [
        'We need an armored creature. `Armored` should take half of the incoming damage (int division, the fraction is dropped). Let `super` do the job of lowering the health.',
        "Write `take_damage` again with the same name, and pass a smaller number to the parent's version.",
      ],
      [
        'Should the boss music play? `count_bosses` should return how many bosses are in the list, including classes that extend Boss.',
        "`is` is `true` for classes that extend it too. Plain orcs shouldn't be counted.",
      ],
    ],
    ozet: "When you want a new kind of enemy, you don't write the shared code again. In Godot, a Button is a Control, and a Control is a Node.",
    zor: {
      title: 'Critical hit',
      gorev: `The blacksmith is adding critical hits to the weapons. Every weapon should have an [[attack(armor)]] function that returns the damage of that hit.

- Every **third** hit of a weapon is critical: the 3rd, 6th, 9th. A critical hit does double damage.
- Each weapon counts its own hits.
- The 5 fire damage of [[FireSword]] **isn't doubled** on a critical hit. Only the sword's damage is.
- There's a new weapon, [[Hammer]]: its name is [["Hammer"]] and its power is 14. Every **second** hit it makes is critical.
- [[damage(armor)]] should stay as it was. When a player checks the damage in the shop, it shouldn't count as a hit.`,
      hints: [
        'Every weapon needs to count hits. So which class should that go in?',
        "Don't write the whole [[attack]] function again for [[Hammer]]. What's the only thing that changes from weapon to weapon?",
        "Part of the [[FireSword]] damage is doubled and part of it isn't. Can you ask for those two parts separately?",
      ],
      ozet: 'You often see "every third hit is stronger" in action games. Players count their hits and save the strong one for a crowd.',
    },
  });

  D('bilesen', {
    yazi: {
      '"karanlık"': '"darkness"',
      '"dur"': '"stop"',
      'dur\nbitti': 'stop\ndone',
      'bitti\ndur': 'done\nstop',
      'bitti': 'done',
      'ork öldü': 'orc died',
      'öldü': 'died',
      'fıçı patladı': 'barrel exploded',
    },
    b: {
      s: 'Your enemy has health. Now you want a breakable chest, and it needs health too. Way A: [[class Chest extends Enemy]], and the health comes ready-made. Way B: health becomes a separate class, and the enemy and the chest each use one. A month from now, which one do you regret?',
      o: [
        'A: the bite you add to the enemy goes to the chest too',
        "B: I'd end up writing the health code twice",
        "B: the enemy's health and the chest's health get mixed up",
      ],
      n: [
        'In B the health code is in one class, written once. Both of them use it.',
        "Each has its own health object. Hitting one doesn't affect the other.",
      ],
      a: 'In A, the chest is an enemy too. It chases, it bites, it even counts for the "defeat 10 enemies" quest! In B you write the health code once and both use it. Ask yourself: is a chest an enemy, or does it just have health?',
    },
    nasil: [
      "[[Cell]] is a battery. It doesn't know about the lamp, it just sends a signal when it's empty.",
      'The lamp carries the cell inside it. A flashlight could use the same class.',
      "The lamp listens for the cell's signal. [[bind(number)]] also passes the lamp's number to [[off]].",
      'The cell in lamp number 3 runs out. When the signal arrives, [[off]] runs.',
    ],
    k: `A component is a small part that does one job. One only keeps track of health, another only shoots. You build an enemy or a chest by putting these parts together.

If you try to do it all with inheritance, things get tangled after a while. Say you've written a flying enemy and a shooting enemy. Which one does an enemy that both flies and shoots extend? In GDScript a class can only extend one class. Components don't have this problem: you add both parts to the enemy.

~~~
class Health:                  # its only job is keeping health
    signal finished
    var value: int
    func _init(d): value = d
    func decrease(n):
        value = maxi(value - n, 0)
        if value == 0: finished.emit()

class Chest:
    var health := Health.new(1)   # a chest HAS health
~~~
[[Health]] keeps the health and sends a signal when it runs out. [[Chest]] has a [[Health]] inside it. [[Health.new(1)]] creates a new object for each chest, so when one chest breaks, the others are fine.

### Which one should you use?
If you can't decide, put it in a sentence:

- A boss **is** an enemy: use inheritance.
- A chest **has** health: use a component.

### Parts shouldn't know about each other
[[Health]] doesn't know what happens when the health runs out. It only sends the [[finished]] signal. An enemy uses that signal to give points, and a chest uses it to drop gold. The short rule for this in Godot is: call down, signal up. The enemy calls a function on its own component, and the component tells the enemy with a signal.

The same idea is in Godot scenes. You add nodes called [[HealthComponent]] and [[HitBox]] under the player, and use the same ones on the enemy.

### A common mistake
If you give two enemies the same [[Health]] object, they share their health. If hitting one also lowers the other's health, check this first.`,
    gorev: `When an enemy or a chest breaks, gold should go into the safe. But the parts shouldn't know about each other: [[Health]] knows nothing about gold, and [[Loot]] knows nothing about health.

- [[Health]]: stays between 0 and [[max_value]]. Once it's dead, it can't heal. [[finished]] is only sent the **first** time the health reaches 0.
- [[Enemy]]: 30 health, 12 loot. When its health runs out, [[safe["gold"]]] goes up by that much.
- [[Chest]]: the same parts, with 1 health and 50 loot.

Both are given the [[safe]] when they're created.`,
    hints: [
      'Who says that the health has run out? Who knows how much gold there is? Who will connect the two?',
      'Give Loot a function that adds the gold to the safe. When an enemy is created, connect the [[finished]] signal of its health to that function. You can pass the safe with [[bind]].',
      '[[health.finished.connect(loot.give.bind(safe))]]. Start [[decrease]] and [[heal]] with [[if value == 0: return]].',
    ],
    testler: {
      "İyileşme max_value'ı geçmez": "Healing doesn't go above max_value",
      'Ölü can iyileşmez': "Dead health can't heal",
      'finished bir kez yayılır': 'finished is sent once',
      'Düşman ölünce altın verir': 'An enemy gives gold when it dies',
      'Sandık aynı parçalarla çalışır': 'A chest works with the same parts',
      'Blast listedeki herkese vuruyor': 'Blast hits everyone in the list',
      'Fıçı kırılınca altın ve hasar': 'A broken barrel gives gold and damage',
      'Yanındakiler listesi değişebiliyor': 'The list of neighbors can change',
      'İki fıçı birbirini patlatıyor, birer kez': 'Two barrels set each other off, once each',
      'Zincirin ucundaki sandık da kırılıyor': 'The chest at the end of the chain breaks too',
      'Yanı boş fıçı da altın veriyor': 'A barrel with nothing near it gives gold too',
      '7 artışta 2 kez dolar': 'Fills up twice in 7 steps',
      'Sayaç başa döner': 'The counter starts over',
      '1.5 saniye sonra hazır olmaz': 'Not ready after 1.5 seconds',
      '3 saniye sonra hazır': 'Ready after 3 seconds',
      'Çözülünce açılır': 'Opens when the lock is solved',
    },
    c: [
      [
        '`emit` runs the connected functions right away. First "stop" is printed, then the code carries on from where it was and prints "done".',
        [
          "A connected function isn't saved for the end. It runs on the `emit` line.",
          'The function was connected when the signal was sent, so "stop" is printed too.',
        ],
      ],
      [
        "Each enemy creates its own `Health` object. The first one's health drops to 6, and the second one's stays at 10.",
        [
          "That's what you'd get if they shared their health. Here each enemy creates its own `Health.new()` object.",
          'The first enemy lost 4 health.',
          'The damage went to `a`, and its health is printed first.',
        ],
      ],
      [
        "`Safe.new()` was called once, and both players use that safe. That's right if you want a shared safe. If you wanted separate ones, you'd give each player a new one.",
        [
          "Ece's gold went into the same safe.",
          "That's only the gold Ece put in.",
          'Both players put gold in the safe.',
        ],
      ],
    ],
    hg: [
      'A character with no health should die once. It dies again with every extra hit.',
      'When the barrel runs out of health, it should explode. You broke it, but nothing happened.',
      "You dealt 3 damage to one of two orcs. The one you didn't touch lost health too.",
    ],
    h: [
      [
        'What is `d` after four hits? For which of those hits is the condition that sends the signal true?',
        'After 0, `d` becomes -1 and -2, and `<= 0` was true for all of them. `== 0` is only true once.',
      ],
      [
        "`barrel` sends the signal. Whose signal is the barrel's message connected to?",
        "The barrel's message was connected to the orc's signal too. Nobody was listening to the barrel.",
      ],
      [
        'How many times is `Health.new()` called?',
        'A single `Health` was created before the loop, and the two orcs shared it. Give each orc a new one inside the loop.',
      ],
    ],
    g: [
      [
        '`Counter` counts things. `_init(h: int)` takes the target, and `increase()` adds 1. Each time it reaches the target, it should send the `filled` signal and start again from 0.',
        "Keep the `h` you get in `_init` in a variable, or `increase()` won't be able to see it.",
      ],
      [
        "`Cooldown` is a component you attach to abilities. `use()` starts the timer, `update(delta)` counts it down, and `ready_items()` returns `true` if the time is up. It's ready at the start.",
        '`remaining` holds the time left. `use()` should set it to `duration`.',
      ],
      [
        '`Lock` is ready. `Door` keeps its own lock in `lock_left`. When the lock is solved, `is_open` should become true.',
        "`Lock` sends the `solved` signal when it's solved. Connect to it when the door is created, in `_init`.",
      ],
    ],
    ozet: 'You write a health component once. Then you attach the same one to the player, the enemies and the exploding barrels.',
    zor: {
      title: 'Exploding barrel',
      gorev: `Exploding barrels are coming to the game. When one breaks, it drops gold and damages whatever is near it. If there's another barrel nearby, that one explodes too.

**[[Blast]]** is a new component:

- It's created with [[Blast.new(damage)]].
- [[explode(targets)]]: every [[Health]] in the list takes that much damage.

**[[Barrel]]** should be built from ready-made parts:

- [[Barrel.new(safe)]]: 5 health in [[health]], 3 gold as loot, and a blast of 20 damage.
- It has a list called [[near]], empty at the start. The [[Health]] objects of the things nearby go in it. This list **can change** during the game, and it can even be replaced with another list.
- When its health runs out, its gold goes into the safe, and whoever is in [[near]] at that moment takes damage.

Two barrels can be next to each other. The chain shouldn't go on forever: each barrel explodes once and gives its gold once.`,
      hints: [
        'What did [[Enemy]] and [[Chest]] do when their health ran out? The barrel connects two jobs to the same signal.',
        'If you give the list to the signal when the barrel is created, it gets the list from that moment. What happens when another list replaces it later?',
        'The first barrel hits the second, and the second hits the first. Which rule in [[Health]] stops this?',
      ],
      ozet: 'Exploding barrels go back to Doom in 1993. There too, one barrel sets off the next, and the player clears a whole room with a single bullet.',
    },
  });

  D('kaynak', {
    yazi: { '"Elit ': '"Elite ' },
    b: {
      s: 'Three slimes all read the same file, [[slime.tres]]. It holds things like the name and the speed. Which of these would make all three die when you hit one, if you kept it in that file?',
      o: ["The slime's current health", "The slime's maximum health", "The slime's walking speed"],
      n: [
        "A hit doesn't change the maximum health. It stays the same number for all three.",
        "Hitting doesn't change the walking speed. All three can read the same speed.",
      ],
      a: 'Maximum health and speed are the same for all three, so they can live in the file. But each slime has its own current health. If you write it in the shared file, hitting one lowers the health of all three.',
    },
    nasil: [
      'A [[Resource]] holds the data of something, here an item.',
      '[[@export]] also lets you change this value in the Inspector.',
      '[[a]] is a new data object. [[b]] is a second name for it, not a separate object.',
      'The price was changed through [[b]], but [[a]] shows 25 too.',
      'One made with [[new()]] is a separate object, and its price is still 10.',
    ],
    k: `A Resource is an object that holds the data for something in your game. It's usually saved in a file ending in [[.tres]], and several scenes can use the same file.

If your game has 40 items, you don't need to write 40 classes. You write once what data an item has, then fill in 40 files:

~~~
class_name Item
extends Resource

@export var name: String
@export var price: int = 10
@export var icon: Texture2D
~~~
Variables marked with [[@export]] show up in Godot's Inspector panel, and you enter their values there.

### Adding a new item
- Right-click in the FileSystem panel and choose Create New → Resource…
- Find Item in the list.
- Fill in the data and save it as [[potion.tres]].

You don't need any new code for the 41st item.

### Creating one in code
[[Item.new()]] gives you a new, separate Item. Any field you don't fill in keeps the starting value written in the class. [[price]], for example, will be 10.

### What's shared and what isn't
Everyone who uses the same [[.tres]] file shares the same object. If three slimes use one [[slime.tres]] and you change a number in it, all three read the new number. So split the data in two:

- In the **Resource**, put what doesn't change: name, maximum health, speed.
- In the **node or object**, put its state right now: current health.

When you want to make a single enemy stronger, leave the shared data alone and give that enemy its own Resource.

### When you copy
[[data.duplicate()]] gives you a separate copy, but it only carries over the variables marked with [[@export]]. Plain [[var]] variables go back to their starting value in the copy.

In this lesson we write the classes as [[class ... extends Resource]] to keep it all in one script. In your own project, you'd put each one in its own file.`,
    gorev: `Hit one and the whole pack dies! And making one elite orc makes all the orcs stronger. Two places in the code change shared data. Find them, and fill in what's missing.

- [[Enemy]]: takes an [[EnemyData]] when it's created and starts at full health. [[take_damage(n)]] should only lower that enemy's health, and never below 0. [[health_ratio()]] should return the remaining health as a fraction of the maximum.
- [[make_data(name, health, speed)]]: creates new data from these three values. [[health]] becomes [[max_health]].
- [[elite(v)]]: returns **separate** data. The name should start with [["Elite "]], the health is doubled and the speed stays the same. The original shouldn't change.`,
    hints: [
      'Look at every line that says [[data]]. Are you reading the data there, or changing it?',
      "The enemy has its own [[health]] variable, but nobody fills it in. For [[elite]], don't change the data you're given. Call the function that creates new data.",
      '[[health = v.max_health]], [[health = maxi(health - n, 0)]], [[float(health) / data.max_health]]. For the elite, [[make_data("Elite " + v.name, v.max_health * 2, v.speed)]].',
    ],
    testler: {
      'Aynı veriyi paylaşan düşmanlar bağımsız': 'Enemies that share data are independent',
      'elit ayrı bir veri': 'The elite has separate data',
      'Can eksiye inmez': "Health doesn't go negative",
      'Can azaldıkça hız değişiyor': 'Speed changes as health drops',
      'Tam sınırda evre açılıyor': 'A phase starts right at its limit',
      'Evresi olmayan düşman hep aynı hızda': 'An enemy without phases keeps the same speed',
      'Elit evreleri 20 hızlı': 'Elite phases are 20 faster',
      "Eski boss'un evreleri aynı kalıyor": "The original boss's phases stay the same",
      'Her verinin listesi ayrı': 'Each data has its own list',
      'Orijinal aynı kaldı': 'The original stayed the same',
      'Varsayılanlar': 'Default values',
      'Kopyaya geçer': 'Carries over to the copy',
      'Canlar ayrı': 'Separate health',
      'Tarif ortak': 'Shared data',
    },
    c: [
      [
        '`b` is a second name for the same Resource as `a`, so it prints 3. `duplicate()` gave you a separate object, and its health stayed at 10.',
        [
          "`b = a` doesn't make a copy. Both point to the same object.",
          '`c` was copied as a separate object before the health became 3.',
        ],
      ],
      [
        "Each `new()` creates a separate Resource. Fields you don't fill in keep the starting value written in the class.",
        [
          "That's what you'd get if the name and price were shared. Here `new()` was called twice.",
          'The name was never set for `b`, so it\'s still the starting value "?".',
          '`a.name` was changed, so the first line says "potion".',
        ],
      ],
      [
        '`health` is a number copied when the slime was created, so it stays at 30. `data` points to the shared object and reads the 50 there.',
        [
          "`health` is a number. A later change to `max_value` doesn't affect it.",
          "`data` isn't a copy. When `v` becomes 50, you read 50 there too.",
          "The slime's own health is printed first, then the shared data.",
        ],
      ],
    ],
    hg: [
      "You fired your weapon once. The bullet count in the weapon's recipe went down too, so the next weapons will come out short.",
      'You hit a 40-health orc for 15, so it should be at 25/40. Its health is the same, but its maximum went down.',
      "The boss's data file says 500 health. It enters the scene with 10.",
    ],
    h: [
      [
        'Are the gun that uses up bullets and the template two separate objects?',
        'Your gun was the same object as the template. Take your own copy with `duplicate()` and the template keeps its 6 bullets. Keeping the bullet count in a separate variable would work too.',
      ],
      [
        'The health bar shows 40/25. Which of the two numbers did the hit change?',
        'The damage was written to the shared data, on the maximum health. That number should stay fixed, and the orc should keep its changing health in its own `health` variable.',
      ],
      [
        'The data says 500, but the boss shows up with 10 health. Is `v` ever read when the boss is created?',
        'The health was typed into the code by hand, so writing 500 in the Inspector changed nothing. Read the number from the data and you can tune the balance in one place.',
      ],
    ],
    g: [
      [
        "There's a sale at the shop. The fields of `Item` are ready. `total` should add up the prices of the items. `discounted` should return a separate item at half the price, and the original item should stay the same.",
        "If you write the half price on the `x` you're given, the item on the shelf gets cheaper too. Don't forget the name of the discounted item.",
      ],
      [
        'You want to set the bullet data in the Inspector. `BulletData` should have two fields that show up there and carry over with `duplicate()`: `damage`, a whole number that starts at 5, and `speed`, a number with a fraction that starts at 300.0.',
        "`damage` is already there, but it doesn't show up in the Inspector. Which annotation makes a variable show up there?",
      ],
      [
        "Send in a herd of slimes. `spawn` should create `n` `Slime` objects that share the same data `v` and return them in an array. Hitting one shouldn't lower the health of the others.",
        'The data can be shared, but the slimes have to be separate. How many times should `Slime.new(v)` be called?',
      ],
    ],
    ozet: 'In Godot projects, weapons and enemy types are usually Resource files. For a new sword, you create a new <code>.tres</code>.',
    zor: {
      title: 'Boss phases',
      gorev: `The boss should get faster as its health drops. How fast, and at what health, should be in the data too, so that each boss has its own phases.

- [[class Phase extends Resource]]: [[below]] (a health ratio) and [[speed]]. Both are [[float]] and [[@export]].
- Add a [[phases]] list to [[EnemyData]]. It's also [[@export]], and empty at the start.
- Add [[current_speed()]] to [[Enemy]]. If the health ratio is equal to or less than a phase's [[below]], that phase is **active**. Return the speed of the active phase with the smallest [[below]]. If no phase is active, return the normal speed from the data.
- [[phases]] can come in any order.
- [[elite(v)]] should take the phases too, with each phase's speed **20 higher**. The original data's list and phases shouldn't change at all.`,
      hints: [
        'Say there are phases at 0.5 and 0.25. When health drops to a fifth, both are active. Which one should count?',
        "While you look for the smallest, remember the phase you've found so far. What if you haven't found one yet?",
        'Is copying the list enough? Whose are the [[Phase]] objects inside the copied list?',
      ],
      ozet: 'Many bosses speed up or switch to a new attack when their health drops below a certain line. If the ratios are in the data, you can tune the boss without touching the code.',
    },
  });

  D('ara-harita', {
    yazi: { '"Köy"': '"Village"', '"Orman"': '"Forest"', '"Mağara"': '"Cave"', '"Göl"': '"Lake"' },
    ara: "Practice task. The map is ready, and you'll write the code that walks around it.",
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    gorev: `The map is a dictionary: each place knows where you end up in each direction. The player starts in the Village.

- [[go(direction)]]: if there's a path that way, the player moves there and it returns [[true]]. If there isn't, they stay where they are and it returns [[false]].
- [[follow(directions)]]: tries the directions in order. It stops at the first one with no path and ignores the rest. At the end, it returns the name of the place where the player is.

The tests also add a new place to the map. If you write the place names one by one with [[if]], your code won't find it.`,
    hints: [
      "How do you get to the paths of the place you're in? There's another dictionary inside the dictionary.",
      "First ask with [[has]] whether there's a path in that direction. If there isn't, leave right away.",
      "Inside [[follow]], you don't need to look at the map again. [[go]] already tells you whether the player could move.",
    ],
    testler: {
      'Kuzeye gidince Orman': 'Going north leads to the Forest',
      'Yol yoksa yerinde kalır': 'With no path, the player stays put',
      'Yol olmayan ilk yönde durur': 'Stops at the first direction with no path',
      'Haritaya eklenen yeni yer de çalışır': 'A new place added to the map works too',
    },
    ozet: 'In Zelda dungeons too, each room knows where its doors lead. To add a new room, you change the map and leave the code alone.',
  });

  D('bos-s', {
    yazi: {
      '"Hol"': '"Hall"',
      '"Kütüphane"': '"Library"',
      '"Hazine odası"': '"Treasure room"',
      '"Anlamadım"': '"I don\'t understand"',
      '"Oradan geçilmiyor"': '"You can\'t go that way"',
      '"Kapı kilitli"': '"The door is locked"',
      '"Burada bir şey yok"': '"There\'s nothing here"',
      '"Anahtarı aldın"': '"You took the key"',
    },
    k: "There's no starter code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `This time you're making a game played only with text. The command the player types goes into the function [[send(command)]], and the game's answer comes out of it. How you write the rest is up to you.

**The map:** The game starts in the Hall. The Library is to the north, and the Treasure room is to the east. The door to the Treasure room is locked, and the key is in the Library.

- [[look]]: the name of the place you're in. [[Hall]], [[Library]] or [[Treasure room]].
- [[north]], [[south]], [[east]], [[west]]: moves that way and returns the name of the new place. If there's no path, [[You can't go that way]].
- If you go east without the key, it says [[The door is locked]] and you stay where you are.
- [[take]]: in the Library, [[You took the key]]. Anywhere else, or the second time, [[There's nothing here]].
- For anything else, [[I don't understand]].

If you add ten more rooms tomorrow, what will you have to change in your code? Keep that in mind as you write.`,
    hints: [
      'The game has to remember two things: which room are you in, and do you have the key?',
      'Write the map in a dictionary. It says which room each room leads to in each direction.',
      '[[send]] should first check whether the command is a direction. If it is, find the new room in the dictionary. If not, check the other commands.',
    ],
    testler: {
      "Hol'den south": 'south from the Hall',
      'Olmayan yöne gidince yerinde kalır': 'With no path, you stay where you are',
      'Anahtarsız east': 'east without the key',
      'Kapı kilitliyse yerinde kalır': 'At a locked door, you stay where you are',
      "Hol'de take": 'take in the Hall',
      'İkinci take': 'A second take',
      'Anahtarla hazineye': 'To the treasure with the key',
      'Hazineden geri': 'Back from the treasure',
      'Tanımadığı komut': 'An unknown command',
    },
    ozet: 'If you ever want a command console in your game, this is where you start. A command goes in, an answer comes out.',
    plan: [
      'State: which room am I in, and do I have the key?',
      'Make the map a dictionary. To add a new room, you write a line of data and no new code.',
      '<code>send</code> should only sort out the command and pass it to the right function.',
      'Make moving and taking the key two small, separate functions. Keep the lock rule in one place.',
    ],
  });

  D('boss-s', {
    k: `The Hydra feeds on tangled code. You fix one spot and two others break! To beat it, you'll need what you learned in this chapter: types, getters, signals, components, data and early returns.

You'll write an **effect (buff) system**. When it's done, you can use it in your own game too.`,
    gorev: `When the character drinks a potion, it should speed up for a while. When it's poisoned, it should slow down. The rules:

- [[Effect]] only holds data: [[name]], [[duration]], [[multiplier]]. It gets the values in [[_init]].
- The character's [[speed]] is [[base_speed]] multiplied by every multiplier active at that moment. It should be right every time it's read.
- [[add_effect(e)]] starts an effect. If one with the same name is already active, it isn't added again. Its time just starts over.
- [[update(delta)]] moves time forward. An effect whose time is up is removed.
- When an effect starts, send [[effect_started]] once with its name. When it ends, send [[effect_ended]] once with its name.
- [[active_items()]] returns the names of the active effects, in the order they were added.

The same [[Effect]] object will be given to another character too. When one drinks it, the other's time shouldn't change.`,
    hints: [
      'Don\'t write the remaining time inside Effect. Keep it in the character\'s own list: [[{"effect": e, "remaining": e.duration}]].',
      "Don't delete elements while you go through the list. First count them all down. Use [[filter]] to put the finished ones in a separate list, and [[filter]] again to keep the rest. Send the signals last.",
      'Write a getter for [[speed]]. Start with [[base_speed]] and multiply it by the [[multiplier]] of each effect.',
    ],
    testler: {
      'Etki hızı değiştirir': 'An effect changes the speed',
      'Çarpanlar birikir': 'Multipliers stack',
      'Süresi dolunca biter': 'Ends when its time is up',
      "Signal'ler birer kez": 'Each signal is sent once',
      'Yeniden alınca süre tazelenir': 'Taking it again refreshes the time',
      'Paylaşılan etki bozulmaz': "A shared effect isn't changed",
      'Süre eklenmez, tazelenir': 'Time is refreshed, not added',
    },
    ozet: 'Both a speed potion and mud that slows you down work with this system. Only their multipliers are different.',
    plan: [
      'Fill in <code>Effect</code> first. It should hold three values and do nothing else.',
      "Don't write the remaining time in <code>Effect</code>. Keep it in the character's own list, because another character will take the same effect.",
      '<code>add_effect</code>: if the name is already in the list, refresh its time and leave. If not, add it and send the signal. Stop here and try it.',
      '<code>update</code>: count down the times, separate the finished ones, update the list. Leave the signals for last.',
      "<code>speed</code> and <code>active_items</code> shouldn't store anything. Work both out from that list.",
    ],
    boss: 'Spaghetti Hydra',
  });
})(typeof window !== 'undefined' ? window : globalThis);
