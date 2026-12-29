/* lessons_design.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('sampiyon', {
    yazi: { '# torba dolunca dön': '# go home when the bag is full' },
    b: {
      s: 'The sword costs 10 gold and deals 8 damage per second. The axe costs 25 gold and deals 12. The staff costs 40 gold and deals 11. The player has plenty of money. Which weapon is there no reason to buy?',
      o: [
        "The staff, it costs more than the axe and it's weaker",
        'The sword, it deals the least damage',
        "The axe, it's stuck in the middle",
      ],
      n: [
        "It's the weakest, but it's also the cheapest. Players who are short on gold early in the game will buy it.",
        'Its price is in the middle, but its damage is the highest. Anyone with the money buys the axe.',
      ],
      a: "The staff costs more than the axe and hits for less. The sword is weak but cheap, so players with little gold buy it. An option that's the best one in every situation is called a dominant strategy. In this lesson you'll hunt for one in the mine game.",
    },
    k: `A strategy is the rule that decides how a player plays. If you write that rule as code, the code can play thousands of times for you, and you can see which rule earns more.

In this lesson you write the rule in the [[wants_to_dig]] function. The game calls it on every floor. Return [[true]] and the player goes down one more floor. Return [[false]] and they go home.

Here's what you can look at when you decide:

- [[depth]]: the floor you're on.
- [[torch]]: how much light your torch has left. If it reaches 0, you lose the gold in your bag.
- [[bag]]: the gold in your bag.

For example, the rule "I go down if my torch has at least 5 light" looks like this:

~~~
func wants_to_dig():
    return torch >= 5
~~~

The rule in the starting code never looks at the light. The player goes home on reaching floor 3.

### What a floor gives and what it takes

When you reach a new floor, you get 5 times its number in gold. Floor 1 gives 5 gold, floor 2 gives 10. In return, the torch burns some light.

[[randi_range(1, MAX_BURN)]] picks how much. This function gives you a random whole number between two numbers, and both ends can come up. [[MAX_BURN]] is 2 right now, so each floor burns 1 or 2 light.

### Try it

Change one thing at a time and look at the table. Luck plays a part here, so don't judge from a single game.`,
    gorev: `First, play the mine yourself a few times.

Then write the [[wants_to_dig]] function and let your code play for you. Match the best result in the table. How short can you make your code?`,
    hints: [
      'Go all the way to the bottom a few times. Did your torch ever go out?',
      "A floor burns at most 2 light. What's the most you'd need for 10 floors? How much do you have?",
      'Compare the two numbers. If the torch lasts on every dive, is there any reason left to turn back?',
    ],
    testler: {
      'Kodun en iyi sonucu yakalıyor': 'Your code matches the best result',
      'Oyunun kuralları aynı duruyor': 'The rules of the game are unchanged',
      'Madenin kuralları aynı duruyor': 'The rules of the mine are unchanged',
      'Dalış başına en az 50 altın': 'At least 50 gold per dive',
      'Meşale bitmek üzereyken eli dolu dönüyor': 'Goes home with a full bag when the torch is almost out',
    },
    mesaj: {
      'Dalış başına ortalama {0} altın getirdi. Daha iyisi mümkün: {1}.':
        'It brought home {0} gold per dive on average. You can do better: {1}.',
      'Bu derste sayılara dokunma, sadece taktiği yaz. Sayılar sonraki derste senin.':
        'Leave the numbers alone in this lesson and only write the strategy. You get the numbers in the next one.',
      '{0} {1} olmuş, {2} kalsın. Sadece taktiği değiştir.':
        '{0} is {1} now. Keep it at {2} and only change the strategy.',
      '{0}. kata inince torbada {1} altın olmalıydı, {2} oldu. dig() aynı kalsın.':
        'On reaching floor {0}, the bag should hold {1} gold, but it had {2}. Leave dig() as it was.',
      'Bir kat {0} ışık yaktı. dig() aynı kalsın.': 'One floor burned {0} light. Leave dig() as it was.',
      'Bir kat {0} ile {1} arası ışık yakıyor, 1 ile 6 arası olmalı. dig() aynı kalsın.':
        'A floor burns {0} to {1} light. It should burn 1 to 6. Leave dig() as it was.',
      'Meşale söndü ama torbada {0} altın kaldı. burn() aynı kalsın.':
        "The torch went out, but there's still {0} gold in the bag. Leave burn() as it was.",
      'Kodun dalış başına ortalama {0} altın getiriyor, en az 50 olmalı.':
        'Your code brings home {0} gold per dive on average. It should be at least 50.',
      '4. kattasın, 1 ışığın ve 200 altının var. Bir kat daha inersen meşale kesin söner ama kodun iniyor.':
        "You're on floor 4 with 1 light and 200 gold. One more floor is sure to put the torch out, but your code goes down.",
    },
    ozet: 'If the same attack always wins in a fighting game, players never touch the other buttons.',
    c: [
      [
        "5 and 8 are greater than 4, so they pass the condition. 3 doesn't.",
        [
          'You only counted one of them. 5 is greater than 4 too.',
          "3 light isn't greater than 4, so the counter doesn't go up on that try.",
        ],
      ],
    ],
    hg: [
      'With plenty of torch left, you should keep digging. At 3 or less, you should turn back. The code says the opposite.',
    ],
    h: [
      [
        'With 10 light in the torch, the player should go down. Is the `if` true for that number?',
        'The comparison was the wrong way round. The player went home with plenty of light and went one floor deeper when it was about to run out.',
      ],
    ],
    g: [
      [
        "This player looks at both the floor and the light. `wants_to_dig(depth, torch)` should return `true` if it's before floor 8 and `torch` is greater than 2, and `false` otherwise.",
        'Both conditions have to be true. At exactly floor 8, or with exactly 2 light, the player stops going down.',
      ],
    ],
    s: {
      s: 'The sword hits every enemy for 10. The spear hits enemies on the ground for 10, flying ones for 9 and armored ones for 8. The hammer hits armored enemies for 18 and the rest for 4. Which weapon will players stop using after a while?',
      o: ['The spear', 'The hammer', 'The sword', 'None of them, each has its place'],
      n: [
        "Its average is the lowest, but it's also the best against armor. They'll pull it out when they see an armored enemy.",
        "It's the best or tied for best against everyone but armored enemies. It ends up being the most used weapon.",
        "Look for an enemy where the spear beats the sword. They're equal on the ground, and the spear is behind everywhere else.",
      ],
      a: "The spear isn't better than the sword against any enemy. With these numbers, someone who has the sword has no reason to pick the spear.",
    },
    kav: {
      ne: "A tactic that always gives the best result, whatever the situation. When there is one, there's no reason to use the other options.",
      ara: 'Is there a tactic in a game you play that you could sum up as "just always do this"? Can you find a situation where it doesn\'t work?',
    },
    tasarim: {
      fikir: `The best rule turned out to be [[return true]]. The player presses the button ten times and never has to think.

Try this on your own game. If you can write down what the best player does in a single line, there may not be many decisions left there for the player.`,
      kaynak: [['Sid Meier, "Interesting Decisions" talk', 'https://gdcvault.com/play/1015756/Interesting']],
    },
    zor: {
      title: 'Gold vein',
      gorev: `This time the mine has a **gold vein**. Whoever reaches floor 4 or floor 8 gets [[VEIN]], which is 150, extra gold. But the torch is small, and each floor burns 1 to 6 light.

Rewrite the [[wants_to_dig]] function. Your code should bring home **at least 50 gold** per dive on average.

- Leave the mine's numbers and the other functions alone. Only write the strategy.
- If the torch goes out, the bag is still emptied.

A player who watches the torch only gets about 25 gold here. The test doesn't play 500 dives, it counts every possible outcome. That's why the number in the table can be a few gold off. The "next floor" text in the scene doesn't count the vein either.`,
      hints: [
        'You have 3 light. What do you do on floor 3, and what do you do on floor 5?',
        "A risk is only worth it when the reward is big. [[depth]] tells you whether there's a vein on the next floor.",
        'Be brave right before a vein and more careful on the other floors. Use a different light limit for each. And would you take the same risk with a lot of gold in your bag?',
      ],
      ozet: "In Slay the Spire, you'll take on a hard fight if you see treasure further along the map. Knowing what's ahead changes how much risk you take.",
    },
  });

  D('kararkur', {
    yazi: { '# iki şeye birden bakan bir karar': '# a decision that looks at two things' },
    b: {
      s: "The path splits in two. There's a glint of gold on the left and nothing to see on the right. In testing, 20 out of 20 players went left. What would you change to make the player think?",
      o: ['Add a growl coming from the left', 'Make the glint on the left brighter', 'Make both paths completely dark'],
      n: [
        "Everyone goes left already. You'd be giving them one more reason to.",
        'The player has no information at all. With nothing to think about, they pick at random.',
      ],
      a: "Right now there's a reward on the left and nothing on the right. Put a danger next to the glint and the player checks their health and thinks: with plenty they go in, with little they go right. If both paths are dark, they flip a coin.",
    },
    k: `In an interesting decision, the right answer depends on the situation. The mine isn't like that yet: going down pays off no matter what. In this lesson you'll change the numbers to fix that.

### Why does going down always pay off?

The torch has 20 light and each floor burns at most 2. The mine has 10 floors, so even in the worst case the light only runs out on the last one. And that almost never happens. The player has no reason to look at the torch along the way.

You can change two numbers:

- [[TORCH]]: the light the player starts with.
- [[MAX_BURN]]: the most light one floor can burn.

Use the slider or type the numbers yourself. The slider also writes the number into your code. Keep one fixed and play with the other first, so you can see where a change in the table comes from.

### The four players in the table

- **Always digs** never turns back.
- **Memorizer** turns back on the same floor every time. The table shows the best floor for them.
- **Torch watcher** turns back when the torch could go out on the next floor.
- **Your code** does whatever [[wants_to_dig]] says.

The first two never look at the situation. If the torch watcher beats them, the player's attention is paying off.

### Testing your rule

You're on the same floor in two different games, with 12 light in one and 2 in the other. If your rule gives the same answer both times, it isn't looking at the situation. Try your rule with a few different [[TORCH]] values. It should still work when the numbers change.`,
    gorev: `In the mine from the last lesson, always digging won. Change [[TORCH]] and [[MAX_BURN]] to fix that.

- The one who always digs shouldn't earn even half as much as the best memorizer.
- The torch watcher should get past floor 4 on average, but not reach the bottom every time.
- The torch watcher should earn at least 10% more than the best memorizer.
- [[TORCH]] can be at most 30, and [[MAX_BURN]] at most 6.`,
    hints: [
      'Lower [[TORCH]] first and look at the table. Then put it back and raise [[MAX_BURN]]. Does the same thing happen?',
      '[[TORCH]] sets how deep you can go. As [[MAX_BURN]] grows, it gets harder to guess how much a floor will burn.',
      "Don't change both at once. First use [[MAX_BURN]] to make the floors hard to guess, then lower [[TORCH]] and watch the table.",
    ],
    steps: [
      {
        baslik: 'Bring in the danger',
        gorev: `In the mine from the last lesson, always digging won. Change [[TORCH]] and [[MAX_BURN]] to fix that.

- The one who always digs shouldn't earn even half as much as the best memorizer.
- The torch watcher should get past floor 4 on average, but not reach the bottom every time.
- The torch watcher should earn at least 10% more than the best memorizer.
- [[TORCH]] can be at most 30, and [[MAX_BURN]] at most 6.`,
        hints: [
          'Lower [[TORCH]] first and look at the table. Then put it back and raise [[MAX_BURN]]. Does the same thing happen?',
          '[[TORCH]] sets how deep you can go. As [[MAX_BURN]] grows, it gets harder to guess how much a floor will burn.',
          "Don't change both at once. First use [[MAX_BURN]] to make the floors hard to guess, then lower [[TORCH]] and watch the table.",
        ],
      },
      {
        baslik: 'A player who looks around',
        gorev: `Now rewrite the [[wants_to_dig]] function. This time, don't look at which floor you're on. Look at the situation you're in.

Your code should beat the best memorizer by at least 10%. It should also keep working when [[TORCH]] changes a little.`,
        hints: [
          "You're on the same floor twice. You have 9 light one time and 2 the other. Would you do the same thing both times?",
          'The next floor burns at most [[MAX_BURN]]. If you have more than that, you can go down.',
          'Do you have more light than the most a floor can burn? You can ask that in one line.',
        ],
      },
    ],
    testler: {
      'Kodun en iyi ezberciyi en az %10 geçiyor': 'Your code beats the best memorizer by at least 10%',
      'Meşale 2 az ya da 2 çok olsa da geçiyor': 'It still wins with 2 light more or less',
      'Sayılar sınırın içinde': 'The numbers are within the limits',
      'Hep inen artık kazanmıyor': "Always digging doesn't win anymore",
      'Maden boğucu değil': "The mine isn't too harsh",
      'Dip her seferinde görünmüyor': "The bottom isn't reached every time",
      'Meşaleye bakmak işe yarıyor': 'Watching the torch pays off',
      'Ödül 10. katta geliyor': 'The prize comes on floor 10',
      'Dipte meşale sönerse ödül gidiyor': 'If the torch goes out at the bottom, the prize is lost',
      'Senin kodun meşaleye bakanı en az %10 geçiyor': 'Your code beats the torch watcher by at least 10%',
    },
    mesaj: {
      'Kodun {0}, en iyi ezberci ({1}. katta dönen) {2} altın getirdi.':
        'Your code brought home {0} gold. The best memorizer, who turns back on floor {1}, got {2}.',
      'TORCH {0} olunca kodun {1}, ezberci {2} altın getirdi.':
        'With TORCH at {0}, your code got {1} gold and the memorizer got {2}.',
      'TORCH {0}, MAX_BURN {1}. Sürgünün aralığında kal.':
        "TORCH is {0}, MAX_BURN is {1}. Stay within the slider's range.",
      'Hep inen {0} altın topluyor, en iyi ezberci {1}. Tehlike az.':
        "Always digging gets {0} gold, the best memorizer gets {1}. There isn't enough danger.",
      'Dikkatli oyuncu ortalama {0}. katta dönüyor. Daha oyun başlamadan bitiyor.':
        'The careful player turns back around floor {0} on average. The game is over before it gets going.',
      'Dikkatli oyuncu ortalama {0}. kata iniyor. Neredeyse hep dibe varıyor, dönmeyi düşünmüyor.':
        'The careful player gets to floor {0} on average. They almost always reach the bottom and never think about turning back.',
      'Meşaleye bakan {0}, en iyi ezberci {1} altın topluyor. Duruma bakmanın faydası az, MAX_BURN sayısını artırmayı dene.':
        'The torch watcher gets {0} gold, the best memorizer gets {1}. Looking at the situation barely helps. Try raising MAX_BURN.',
      'TORCH {0} olunca meşaleye bakan {1}, en iyi ezberci {2} altın topluyor. Duruma bakmanın faydası az, MAX_BURN sayısını artırmayı dene.':
        'With TORCH at {0}, the torch watcher gets {1} gold and the best memorizer gets {2}. Looking at the situation barely helps. Try raising MAX_BURN.',
      "PRIZE {0}. 0'dan büyük, en çok 1000 olsun.": 'PRIZE is {0}. It should be greater than 0 and at most 1000.',
      'GOLD 5, FLOORS 10 kalsın.': 'Keep GOLD at 5 and FLOORS at 10.',
      'Torbada 10 altınla {0}. kata indim. {1} altın olmalıydı, {2} oldu.':
        'I went down to floor {0} with 10 gold in the bag. It should hold {1} gold now, but it had {2}.',
      'Meşale 10. katta söndü ama torbada {0} altın kaldı. Işık yanmadan önce torbaya giren gider.':
        "The torch went out on floor 10, but there's still {0} gold in the bag. Only what goes in before the light burns is lost.",
      'Bir katta en çok yanan': 'Most light one floor burns',
      'Dipteki ödül': 'Prize at the bottom',
      'Hep inen': 'Always digs',
      'Ezberci, hep {0}. katta dönen': 'Memorizer, always turns back on floor {0}',
      'Meşaleye bakan': 'Torch watcher',
      'Kodun dalış başına {0}, meşaleye bakan {1} altın getiriyor. En az {2} olmalı.':
        'Your code brings home {0} gold per dive, the torch watcher {1}. Yours should be at least {2}.',
    },
    ozet: 'In some card games you stop and think, "Should I take one more card?" There too, you look at your hand and decide how much risk to take.',
    ayar: ['Torch', 'Most light one floor burns'],
    c: [
      [
        'The torch goes from 2 to -1. The condition is true and the bag is emptied.',
        [
          "The torch is at -1, so `<= 0` is true. The bag doesn't stay as it was.",
          'The 3 came off the light, not the gold. The only line that changes the bag is inside the `if`.',
        ],
      ],
    ],
    hg: ["A floor burns up to 3 torch. You're only safe with more than that. The code says 3 is safe too."],
    h: [
      [
        'You went down with 3 light and, in the worst case, 3 burned. How much is left?',
        'If you go down with 3 light and burn 3, the torch goes out. To be safe, you need more light than `MAX_BURN`.',
      ],
    ],
    g: [
      [
        'Is one more floor worth it? `worth_it(chance, reward, bag)` should return `true` if going down pays off on average. The gain is `chance * reward` and the loss is `(1.0 - chance) * bag`. The gain has to be greater than the loss.',
        "Put the two results in separate variables and compare them. If they're equal, the answer is `false`.",
      ],
    ],
    s: {
      s: "There are two doors. The left one always gives 20 gold. The right one takes half your health and gives 50 gold. After the room, everyone's health is refilled for free. In testing, everyone picks the right door. Which change makes the player think?",
      o: [
        'Remove the free health after the room',
        'Make the left door give 40 gold',
        "Hide what's behind the doors",
        'Make the right door give 80 gold',
      ],
      n: [
        'The right door still gives 10 more gold, and health still refills for free.',
        "With no information, the player can't think. They flip a coin.",
        "Everyone picks the right door already. You'd be giving them one more reason to.",
      ],
      a: "Health refills right away, so the right door has no price. If it didn't refill, players low on health would consider the left door, and players with plenty would consider the right.",
    },
    kav: {
      ne: 'A choice where the right answer depends on the situation and you have to give something up.',
      ara: 'In a game, face the same choice twice. Did you decide differently the second time? If so, what did you look at?',
    },
    bedel: {
      kim: [
        [
          'The one who plays to unwind',
          'Thinking at every step can wear them out. That matters if your game is played on the bus.',
        ],
        [
          'The one who likes to try their luck',
          "Always digging earns very little now. If a big win still comes up once in a while, they'll keep trying.",
        ],
        [
          'The one who wants to be sure',
          'They can decide correctly and still lose the gold. If you show the odds on the screen, the loss will feel less unfair.',
        ],
      ],
      feda: 'You took away the easy win of always digging. The game now asks for a decision on every floor.',
    },
    tasarim: {
      fikir: `Now, on the same floor, it's sometimes right to go down and sometimes right to go home. The decision **depends on the situation**. Going down also puts the gold in your bag at risk.

When you add a choice to your game, check two things. Does the right answer change with the situation? Does the player give something up when they choose?`,
      kaynak: [
        ['Sid Meier, "Interesting Decisions" talk', 'https://gdcvault.com/play/1015756/Interesting'],
        ['Ian Schreiber, Game Balance Concepts (free course)', 'https://gamebalanceconcepts.wordpress.com/'],
      ],
    },
    zor: {
      title: 'The prize at the bottom',
      gorev: `Players go home without ever seeing the bottom of the mine. Put a big prize there, so that "keep going or turn back?" gets harder on the last floors.

- Add a [[const]] called [[PRIZE]]. Whoever reaches floor 10, the [[FLOORS]] floor, should get [[PRIZE]] extra gold on top of that floor's gold.
- If the torch goes out on floor 10, the prize should be lost too.
- [[PRIZE]] can be at most 1000, [[TORCH]] at most 30, and [[MAX_BURN]] at most 6. Keep [[GOLD]] and [[FLOORS]] as they are.
- **Your code** should earn at least **10% more** than the torch watcher.
- The one who **always digs** still shouldn't get past half of the best memorizer. The lesson's other goals should hold too.

For your code, the test counts every possible outcome, while the table plays 500 dives. They can differ by a few gold. The "next floor" text in the scene doesn't count the prize.`,
      hints: [
        'Put the prize into [[dig]] first, then look at the table. Who earns more as the prize grows?',
        "If the prize is small, nobody takes the risk. If it's big, always digging wins. Stop the one who always digs with [[TORCH]], and leave the prize to whoever takes a risk on the last floors.",
        "The torch watcher turns back as soon as there's any chance of the torch going out. With two floors left to the bottom, should your code turn back too? Compare the gold in your bag, the prize and the chance of the torch going out.",
      ],
      ayar: ['Torch', 'Most light one floor burns', 'Prize at the bottom'],
      ozet: "On quiz shows, the last questions are worth far more. The contestant has to decide whether to risk everything they've won so far.",
    },
  });

  D('beklenen', {
    b: {
      s: "An innkeeper offers you a dice game. Each roll costs 10 gold, and if it's a 6 you get 50 gold. By morning you've rolled 60 times. Where do you most likely stand?",
      o: ['About 100 gold down', 'More or less where I started', 'About 100 gold up'],
      n: [
        "To end up where you started, you'd need 12 sixes. How many come up in 60 rolls on average?",
        'You got about 500 gold, but you paid 600.',
      ],
      a: 'In 60 rolls, a 6 comes up about 10 times, so you get 500 gold. You also paid 600 gold for those rolls. The wins are what you remember, but the innkeeper makes about 1.7 gold on every roll.',
    },
    k: `There are two chests in the cave. The safe chest always gives 20 gold. The risky chest sometimes gives a lot and sometimes takes your gold. Which one is better to open?

You can't tell from one try. Imagine opening the same chest many times, and look at how much you get per try. That average is called the expected value.

### Working it out with ten tries

Say a chest gives 50 gold on three tries out of ten and takes 10 gold on the other seven:

- 3 × 50 = 150 gold won.
- 7 × 10 = 70 gold lost.
- You're left with 80 gold. Divide that by ten and you get 8 gold per try.

### The same thing with chances

In code, a chance is written as a number between 0 and 1. For 30% you write [[0.3]]. If the chest pays out 30% of the time, it doesn't pay out 70% of the time. That's [[1.0 - 0.3]], which is 0.7.

Multiply each result by its own chance and add them up: 0.3 × 50 = 15 and 0.7 × (-10) = -7. The total is 8 again.

In the task, the loss in [[lose]] is already a negative number. If you put another minus in front of it, the loss turns into a gain.

### What does 8 gold mean?

This chest never gives you exactly 8 gold. You either win 50 or lose 10. 8 is the number the average gets close to when you open it many times.

When you design a game, this number lets you compare two paths. If the risky chest's average is lower than the safe chest, a player who does the math needs a reason other than gold to open it.`,
    gorev: `The risky chest pays out two or three times in ten, but players have stopped opening it. Write the math first, then fix the chest.

- [[expected(chance, win, lose)]]: the average of one try. [[win]] is how much your gold changes when it pays out, and [[lose]] is how much it changes when it doesn't. The loss comes as a negative number, like -20.
- [[should_risk(chance, win, lose, safe)]]: [[true]] if the risky chest's average is greater than [[safe]].
- [[fair_win(chance, lose, safe)]]: what should [[win]] be so that the risky chest's average is exactly [[safe]]?
- Last, pick a number for [[RISK_WIN]]. The risky chest's average should be **at least 10% and at most 50%** above [[SAFE]]. Leave the other constants alone.`,
    hints: [
      "Imagine 100 tries. How many pay out and how many don't? Find the total gold and divide it by 100.",
      "The part that pays out is [[chance * win]]. The share that doesn't is [[1.0 - chance]]. [[lose]] is already negative, so add the two together.",
      "[[fair_win]] is the same calculation backwards. Subtract the part that doesn't pay out from [[safe]], then divide the rest by [[chance]]. For [[RISK_WIN]], find that number first, then go a little above it.",
    ],
    testler: {
      'Yarı ihtimalle 40, yarı ihtimalle 0': '40 half the time, 0 half the time',
      'Konudaki örnek 8 veriyor': 'The example from the lesson gives 8',
      'Şimdiki riskli sandığın ortalaması 0': 'The current risky chest averages 0',
      'Ortalama büyükse riske değer, eşitse değmez': "Worth the risk if the average is higher, but not if it's equal",
      'fair_win iki sandığı eşitliyor': 'fair_win makes the two chests equal',
      'Öbür sabitler aynı': 'The other constants are unchanged',
      'Riskli sandık %10 ile %50 arası daha iyi': 'The risky chest is 10% to 50% better',
      'Girmeyen elindekiyle çıkar': "If you don't go in, you keep what you have",
      'Üç oda gezmenin ortalaması': 'The average of going through three rooms',
      'Geçilmeyen odadan altın çıkmaz': 'No gold from a room nobody can pass',
      'Cebi boş olan üç oda gezer': 'With empty pockets, you go through three rooms',
      'Altını çok olan erken çıkar': 'With a lot of gold, you leave early',
      'Az tehlikeli mağarada daha çok gezer': 'In a safer cave, you go further',
    },
    mesaj: {
      'SAFE 20, RISK_CHANCE 0.25, RISK_LOSE -20 kalmalıydı. Sadece RISK_WIN değişsin.':
        'SAFE should stay 20, RISK_CHANCE 0.25 and RISK_LOSE -20. Only change RISK_WIN.',
      'RISK_WIN {0} iken riskli sandığın ortalaması {1} altın. En az {2} olmalı, yoksa kimse açmaz.':
        'With RISK_WIN at {0}, the risky chest averages {1} gold. It should be at least {2}, or nobody will open it.',
      'RISK_WIN {0} iken ortalama {1} altın. En çok {2} olmalı, yoksa sağlam sandığa kimse bakmaz.':
        'With RISK_WIN at {0}, the average is {1} gold. It should be at most {2}, or nobody will look at the safe chest.',
    },
    ozet: "In role-playing games, a weapon's damage per second is found the same way: you work out the average hit with the chance of a critical hit included.",
    c: [
      [
        "The part that pays out is 0.2 × 50 = 10. The part that doesn't is 0.8 × (-10) = -8. The total is 2.",
        [
          'Taking 10 away from 50 ignores the chances. The chest only pays out on two tries out of ten.',
          '10 is only the winning part. You need to add the losing part too.',
        ],
      ],
    ],
    hg: [
      'The chest has a 25 percent chance of 40 gold. Otherwise you lose 20. It costs you gold in the long run, but the code says it pays off.',
    ],
    h: [
      [
        "Which chance is `lose` multiplied by? If the chest pays out 25% of the time, how often doesn't it?",
        "The loss was multiplied by 25% too. The chest doesn't pay out 75% of the time, so it should be multiplied by `1.0 - chance`.",
      ],
    ],
    g: [
      [
        "A hit deals `damage`, and a critical hit deals double. `crit_chance` is between 0 and 1. `average_damage(damage, crit_chance)` should find the average damage per hit. For example, with 10 damage and a chance of 0.5, it's 15.",
        'The extra damage from a critical hit is also `damage`. How often does a hit get that extra?',
      ],
    ],
    s: {
      s: 'The enemy has 10 health and you have a single hit left. Sword A always deals 10. Sword B deals 24 half the time and 0 the other half. Which one do you pick?',
      o: ['A', 'B, its average is higher', "It doesn't matter, either one can kill", 'B, it has the biggest hit'],
      n: [
        "Its average is 12, that's right. But you only have one hit, and half the time it does nothing.",
        'A is sure to kill, B only does it one time in two.',
        '14 of the 24 goes to waste. The enemy has 10 health.',
      ],
      a: 'An average is useful when you try many times. With a single hit, what matters is the chance of reaching 10: 100% for A, 50% for B.',
    },
    kav: {
      ne: 'What you get per try on average if you take the same chance many times. You find it by multiplying each result by its own chance and adding them up.',
      ara: 'In a game you play, try a reward that depends on luck ten times, and write down what you won and what you spent. How much was left per try? Try ten more times. Is the result the same?',
    },
    bedel: {
      kim: [
        [
          'The one having an unlucky day',
          'A chest that pays out one time in four can come up empty ten times in a row. You could give a small reward to someone who keeps losing.',
        ],
        [
          'The one with little gold',
          "Even with a good average, the first loss could wipe them out. Tell them they can't lose more than they have, and they'll relax.",
        ],
        [
          "The one who doesn't like math",
          "Seeing numbers might bore them. Show the odds with the color of the chest and they'll get a feel for it too.",
        ],
      ],
      feda: "You gave up some of the thrill of having no idea what's in the chest. The risk can be worked out now.",
    },
    tasarim: {
      fikir: `For anyone to take the risky path, it had to be slightly ahead on average. If it were far ahead, there'd be no point in the safe chest.

The average doesn't tell you everything. If the player only gets one try, or if losing ends the game, they may pick the safe path even when the risky one has a good average. Wherever there's luck in your game, ask: how many times will the player try this, and what do they have left when they lose?`,
      kaynak: [['Ian Schreiber, Game Balance Concepts (free course)', 'https://gamebalanceconcepts.wordpress.com/']],
    },
    zor: {
      title: 'When to get out?',
      gorev: `The cave is a row of rooms. Every room you clear gives [[gain]] gold, but it gets more dangerous as you go. If you're caught, you lose **all the gold you're carrying**.

- The chance of being caught is [[step]] in room 1, [[2 * step]] in room 2 and [[3 * step]] in room 3. It keeps growing like that.
- [[plan_value(bag, gain, step, rooms)]]: the average result of starting with [[bag]] gold, going through exactly [[rooms]] rooms and leaving. Someone who goes through 0 rooms leaves with [[bag]].
- [[best_rooms(bag, gain, step)]]: the number of rooms with the highest average. If it's best not to go in at all, return 0.
- If the chance of being caught is 1 or more, nobody gets past that room, and the average is 0.

Keep the old functions and constants as they are.`,
      hints: [
        'How do you find the chance of clearing both of two rooms? Think of the chance of flipping heads twice.',
        "If you're caught, you leave with 0 gold. So the average is the chance of clearing them all times the gold you have at the end.",
        'To find the best number, try them all. After which room is there no point in trying?',
      ],
      ozet: 'The more gold you\'re carrying, the more dangerous the same room feels. Games that make you ask "One more room, or do I get out?" are built on this. The genre is called push your luck.',
    },
  });

  D('birdalis', {
    b: {
      s: 'You come back from the dungeon with 50 gold on every dive. The first sword costs 200 gold, so it takes 4 trips. With it you bring back 60 gold, but the next sword costs 900. Where is the player most likely to get bored?',
      o: [
        'Waiting for the second sword, it takes 15 trips',
        "Waiting for the first sword, they're weaker then",
        'After getting the second sword, things get easier',
      ],
      n: [
        'They earn less at that point, but they get the sword after 4 trips.',
        'To get there, they first have to save up 900 gold. How many trips is that?',
      ],
      a: "At 60 gold per trip, 900 gold takes 15 trips. The first one took 4. The price grew much faster than the earnings. In this lesson you'll balance the two together.",
    },
    k: `The core loop is what the player does over and over throughout the game. They do something, get rewarded for it, grow stronger with the reward and start again.

In this mine, the loop goes like this: go into the mine, bring back gold, get a bigger torch, go deeper. Right now you can't buy a torch, so the loop is cut in half and the gold piles up in the vault.

### Already in the code

- [[go_home()]] puts the gold from your bag into the vault, which is the [[gold]] variable, and gets you ready for a new dive.
- [[torch_max]] is a full torch. Every dive starts with this much light.
- [[level]] keeps track of which torch you're on. It starts at 1.
- [[price()]] gives the price of the next torch.

### Making the price grow

The price can go up by the same amount at each level, say 40 gold every time. It can also go up by the same ratio at each level. For that you use [[pow]]:

~~~
print(pow(1.5, 1))   # 1.5
print(pow(1.5, 3))   # 3.375
~~~

[[pow(1.5, 3)]] multiplies three 1.5s together. A price of 80 gold that goes up like this three times becomes 270 gold. Even with a fixed ratio, each increase is bigger than the last, so the price can suddenly feel very high at later levels.

### How to read the table

Look at how many dives the next torch takes, more than at the price itself. A new torch takes the player deeper, and they earn more too. Even if the price is 200 gold, at 100 gold per dive it only takes two dives.

### A common mistake

If the result of [[price()]] depends on [[level]], calling it after [[level]] has gone up gives you the price of the next torch. When you buy one, check with an example that you're taking off the right price.`,
    gorev: `Gold is piling up in the vault, but there's nowhere to spend it. Write the [[buy_torch]] function:

- If the vault has at least [[price()]] gold, take that much out.
- [[level]] goes up by 1 and [[torch_max]] by 2. The new torch comes full right away.
- If there isn't enough money, nothing changes.`,
    hints: [
      'Check the money first: is [[gold]] enough for the price?',
      'Store the price in a variable at the very start: [[var cost = price()]]. When [[level]] changes, the price will change too.',
      'In this order: [[gold -= cost]], [[level += 1]], [[torch_max += 2]], [[torch = torch_max]].',
    ],
    steps: [
      {
        baslik: 'Open the shop',
        gorev: `Gold is piling up in the vault, but there's nowhere to spend it. Write the [[buy_torch]] function:

- If the vault has at least [[price()]] gold, take that much out.
- [[level]] goes up by 1 and [[torch_max]] by 2. The new torch comes full right away.
- If there isn't enough money, nothing changes.`,
        hints: [
          'Check the money first: is [[gold]] enough for the price?',
          'Store the price in a variable at the very start: [[var cost = price()]]. When [[level]] changes, the price will change too.',
          'In this order: [[gold -= cost]], [[level += 1]], [[torch_max += 2]], [[torch = torch_max]].',
        ],
      },
      {
        baslik: 'Raise the price',
        gorev: `The table shows 20 dives. With the price stuck at 100, after a while the player buys a pile of torches on every trip. Getting a new one stops being fun.

Change the [[price]] function so that the price goes up as [[level]] grows.

- The first torch should be affordable by dive 3.
- The player should be able to buy at most 2 torches per trip.
- The longest stretch without buying a torch shouldn't be more than 5 dives. The table calls this "Longest wait", and it's the average of 25 players.
- They should buy at least 5 torches in 20 dives.
- The price should rise steadily, with no sudden jumps.
- The price should only depend on [[level]], not on the gold in the vault.`,
        hints: [
          'There are two ways. The price can go up by the same amount each time ([[level * 100]]) or grow by the same ratio ([[pow]]).',
          "If players buy many torches in one trip, the price is growing too slowly. If they go a long time without buying one, it's growing too fast.",
          'Start with a simple price that grows with [[level]]. Then look at the table, change the number and try again.',
        ],
      },
    ],
    testler: {
      'İlk meşale en geç 3. dalışta': 'First torch by dive 3',
      'Bir dönüşte en çok 2 meşale': 'At most 2 torches per trip',
      'Uzun bekleyiş yok': 'No long waits',
      'Fiyat meşale büyüdükçe artıyor': 'The price goes up as the torch grows',
      'Fiyat düzenli artıyor': 'The price rises steadily',
      '20 dalışta en az 5 meşale': 'At least 5 torches in 20 dives',
      'Parası yeten meşaleyi alır': 'With enough gold, you get the torch',
      'Parası tam yeten de alır': 'Having exactly enough works too',
      'Parası yetmeyen alamaz': "Without enough gold, you can't buy it",
      'Her dalış fiyatı %10 düşürüyor': 'Each dive lowers the price by 10%',
      'İndirim yarıda duruyor': 'The discount stops at half',
      'Meşale alınca indirim sıfırlanıyor': 'Buying a torch resets the discount',
      'İndirimli fiyat ödeniyor': 'You pay the discounted price',
      'Alamayanın indirimi duruyor': "The discount stays if you can't afford it",
      '20 dalışta 7 ile 9 meşale': '7 to 9 torches in 20 dives',
      'En uzun bekleyiş 3 dalış': 'The longest wait is 3 dives',
      'Bir dönüşte tek meşale': 'One torch per trip',
    },
    mesaj: {
      'Bazı oyuncular ilk meşaleyi hiç alamadı.': 'Some players never got their first torch.',
      'İlk meşale ortalama {0}. dalışta geldi. Oyuncu bu kadar beklemez.':
        "The first torch came on dive {0} on average. Players won't wait that long.",
      'Bir dönüşte {0} meşale alındı. Fiyat kazancın gerisinde kalıyor.':
        'One trip bought {0} torches. The price is falling behind the earnings.',
      '9 ve üstü': '9 or more',
      'En uzun bekleyiş {0} dalış sürdü. Fiyat çok hızlı büyüyor.':
        'The longest wait was {0} dives. The price is growing too fast.',
      'Kasada 0 altın varken fiyat {0}, 90000 varken {1}. Biriktirdikçe fiyat da artarsa oyuncu para biriktirmez.':
        "The price is {0} with 0 gold in the vault and {1} with 90000. If saving up raises the price, players won't save.",
      '{0}. meşale {1}, {2}. meşale {3} altın. Fiyat artmıyor.':
        "Torch {0} costs {1} gold and torch {2} costs {3}. The price isn't going up.",
      '{0}, {1} ve {2}. meşale {3} altın. Oyuncu sıradaki fiyatı tahmin edemez.':
        "Torches {0}, {1} and {2} cost {3} gold. The player can't guess the next price.",
      '20 dalışta ortalama {0} meşale alındı.': 'Players bought {0} torches in 20 dives on average.',
      'torch_max {0} idi, {1} olmalıydı, {2} oldu.': 'torch_max was {0}. It should be {1} now, but it was {2}.',
      'level 2 olmalıydı, {0} oldu.': 'level should be 2, but it was {0}.',
      'Fiyat {0} altındı ama kasadan {1} altın düştü.': 'The price was {0} gold, but {1} gold left the vault.',
      'Yeni meşale dolu gelmedi.': "The new torch didn't come full.",
      'Kasada tam {0} altın vardı, fiyat da {1}. Meşale alınmalıydı.':
        'The vault had exactly {0} gold and the price was {1}. You should have gotten the torch.',
      'Para 1 altın eksikti, yine de bir şey değişti.': 'You were 1 gold short, but something still changed.',
      'Fiyat {0} altındı. {1} dalış sonra {2} olmalıydı, {3} oldu.':
        'The price was {0} gold. {1} dives later it should be {2}, but it was {3}.',
      'Parası yetti ama meşale alınmadı.': 'There was enough gold, but no torch was bought.',
      '3 dalış bekleyip meşale aldım. Sıradaki meşale {0} altın olmalıydı, {1} oldu.':
        'I waited 3 dives and bought a torch. The next one should cost {0} gold, but it cost {1}.',
      'Dükkân {0} altın dedi, kasadan {1} altın gitti.': 'The shop said {0} gold, but {1} gold left the vault.',
      '3 dalış bekledim, param yetmeden meşale almayı denedim. Fiyat {0} kalmalıydı, {1} oldu.':
        'I waited 3 dives and tried to buy a torch without enough gold. The price should stay {0}, but it was {1}.',
      '20 dalışta ortalama {0} meşale alındı. 7 ile 9 arasında olmalı.':
        'Players bought {0} torches in 20 dives on average. It should be between 7 and 9.',
      'En uzun bekleyiş ortalama {0} dalış sürdü, en çok 3 olmalı.':
        'The longest wait was {0} dives on average. It should be 3 at most.',
      'Bir dönüşte {0} meşale alındı.': 'One trip bought {0} torches.',
    },
    ozet: 'In RPGs, leveling up takes more and more points. The game uses a function to work out how many you need.',
    c: [
      [
        'First 50 gold goes, then 100, and 10 is left. The next price is 150, so the loop stops.',
        [
          'The third purchase needs 150 gold. The vault has 10.',
          "After the first purchase there's 110 gold left. The next price is 100, so it's enough for that too.",
        ],
      ],
    ],
    hg: ["The upgrade costs 40 gold, and you have 40. You tried to buy it, but your level didn't change."],
    h: [
      [
        "How much gold is in the vault, and what's the price? Is the condition true for those two numbers?",
        "The gold in the vault was exactly equal to the price, but `>` doesn't count equal. The player had enough and still couldn't get the torch.",
      ],
    ],
    g: [
      [
        'Each upgrade should cost more than the last. `price(level)`: 80 gold at the first level, then 30 more gold than the previous one at each level.',
        "At level 1 there's no increase, at level 2 there's one. How many increases have there been by level 5?",
      ],
    ],
    s: {
      s: "On a farm, each harvest gives 100 gold. The second field costs 500 gold and raises the harvest to 200. The third field costs 5,000 gold. Most players buy the second field and quit. What's the most likely reason?",
      o: [
        'The next reward is 25 harvests away, up from 5',
        "The second field doesn't raise the income enough",
        'The first upgrade is too cheap',
        'The harvest gives the same gold every time',
      ],
      n: [
        'It doubles the income. The price went up tenfold.',
        'Players get past that part. The ones who quit do it afterwards.',
        'With the first field it was always 100 gold too, and players kept going.',
      ],
      a: '500 gold was 5 harvests. 5,000 gold is 25 harvests, even at 200 each. The loop is the same, but one round takes five times as long.',
    },
    kav: {
      ne: 'The short cycle the player repeats from start to finish: do, earn, grow, do it again.',
      ara: 'Describe the last five minutes of a game you play with three verbs. Five minutes later, are you still doing the same three?',
    },
    bedel: {
      kim: [
        ['The one with five minutes a day', "Saving up for torches takes a lot of dives. They'll feel left behind."],
        [
          'The one who wants to win on skill alone',
          "When a big torch makes things easier, they can't take credit for the win. They'd enjoy a mode without buying torches.",
        ],
        [
          "The one who's been playing for a long time",
          "As the price rises, there's more time between purchases. At some point they'll want something new to buy.",
        ],
      ],
      feda: "You moved away from a game where even a dive that brings back nothing can be fun. Part of a dive's value is now the gold it earns.",
    },
    tasarim: {
      fikir: `Now every dive helps the next one. You buy a torch with your gold, go deeper with the torch, and find more gold down there. This is called a **loop**.

If the price stays the same while earnings grow, the player buys everything easily. If the price grows too fast, they can't buy anything. You use the table to find the spot in between.`,
      kaynak: [
        ['Daniel Cook, "Loops and Arcs"', 'https://lostgarden.com/2012/04/30/loops-and-arcs/'],
        ['Ian Schreiber, Game Balance Concepts (free course)', 'https://gamebalanceconcepts.wordpress.com/'],
      ],
    },
    zor: {
      title: 'A discount for waiting',
      gorev: `Players who have bad luck and can't buy a torch for a long time quit the game. Have the shopkeeper give them a discount.

- **Every dive** since the last torch should lower the price by **10%**. You know a dive is over when [[go_home]] is called.
- The discount can be **50%** at most.
- Buying a torch resets the discount. Trying to buy one without enough gold doesn't.

Then use the table to set the price again:

- Players should buy **7 to 9** torches in 20 dives.
- The longest wait should be **3 dives** at most, on average.
- They should buy at most **1** torch per trip.

The goals from the lesson should hold too.`,
      hints: [
        'The game needs to remember something new: how many dives since the last purchase? Where does that number grow, and where does it reset?',
        'Work out the discount inside [[price]]. [[max]] keeps it from going past half. That way the shop and the test see the same price.',
        "With the discount, everyone buys more often. What should the price itself be so that they stay at 9 or below but the wait doesn't get longer? Try the starting price and how fast it grows separately.",
      ],
      ozet: 'In some games, if you go a long time without a rare item, the chance of getting one slowly rises. Designers call this pity.',
    },
  });

  D('sikiciarena', {
    yazi: { '# hızlıya bonus': '# bonus for speed' },
    b: {
      s: 'Every enemy is worth 10 points. A player who shoots from far away hits 12 enemies in a round. A player who fights up close is fast enough to hit 20 if they lived the whole round, but they die halfway through. Who scores more?',
      o: [
        'The one who shoots from far away, 120 points',
        'The one who fights up close, 200 points',
        "It's a tie, 100 points each",
      ],
      n: [
        "To get 200 points, they'd have to survive the whole round. They died halfway through.",
        "100 points is only the close fighter's score. The other one hit 12 enemies.",
      ],
      a: "The close fighter dies halfway through, so they stop at 10 enemies, or 100 points. Keeping your distance is both safer and more profitable, so that's how most players will play. In this lesson you'll change the scoring to reward the fun way to play.",
    },
    k: `Most players do whatever earns them points. So what you give points for also changes how your game gets played.

In this arena you have 60 seconds. You do the walking, and the weapon shoots nearby enemies by itself. Right now every enemy is worth 10 points, no matter how it dies. That's why someone who never moves gets almost the same score.

### The functions that give points

The game calls all three. You write what's inside them:

- [[on_kill(distance)]]: an enemy died. [[distance]] tells you how many pixels away it was, 130 at most.
- [[on_hit()]]: an enemy touched you.
- [[on_second()]]: one second has passed.

The total is in [[score]]. [[combo]] is unused for now, and you can use it if you want to count something.

### The four players in the table

- **Stands still** has left the phone on the table.
- **Runs in circles** keeps doing the same lap.
- **Charges in** runs straight at the nearest enemy.
- **Good player** watches the enemies, moves closer or further away depending on the points, and tries not to get touched.

These aren't real people. They're code that plays by a rule. They let you see quickly which behavior the points go to.

### Try it

Play one round without touching the screen, and one round moving in close to the enemies. Then change a single rule and look at the table. If you change two rules at once, you can't tell which one changed the result.`,
    gorev: `Play a round. Then start another one, but don't touch the screen at all. The two scores are almost the same.

Change **a single rule** inside [[on_kill]] so that the one who plays earns more:

- The one who stands still and the one who runs in circles should get at most 90% of the good player's score.
- Both close and long-range kills should give points. One can be worth at most 10 times the other.
- Don't add a penalty. Leave [[on_hit]] empty and solve this step with a reward.`,
    hints: [
      "What does the good player do that the one standing still doesn't? Give points for that.",
      "[[distance]] isn't used at all right now. Kills up close are more dangerous, so they could be worth more.",
      'Make [[score]] go up more when [[distance]] is small. Use the table to find the limit and the points.',
    ],
    steps: [
      {
        baslik: 'Pick the phone up off the table',
        gorev: `Play a round. Then start another one, but don't touch the screen at all. The two scores are almost the same.

Change **a single rule** inside [[on_kill]] so that the one who plays earns more:

- The one who stands still and the one who runs in circles should get at most 90% of the good player's score.
- Both close and long-range kills should give points. One can be worth at most 10 times the other.
- Don't add a penalty. Leave [[on_hit]] empty and solve this step with a reward.`,
        hints: [
          "What does the good player do that the one standing still doesn't? Give points for that.",
          "[[distance]] isn't used at all right now. Kills up close are more dangerous, so they could be worth more.",
          'Make [[score]] go up more when [[distance]] is small. Use the table to find the limit and the points.',
        ],
      },
      {
        baslik: 'Stop the new trick',
        gorev: `Look at the table again. Now the one who **charges in** is winning! They keep running at the enemies because getting hit costs them nothing.

Put a penalty in the [[on_hit]] function. The one who stands still, the one who runs in circles and the one who charges in should each get at most 60% of the good player's score.

Keep your reward rule from the first step. The penalty should be reasonable:

- A player with 1000 points should lose at most 500 from a single touch.
- The score should never go below 0.`,
        hints: [
          'The one who charges in gets hit about 40 times a round, the good player once or twice. What could a hit cost?',
          'A hit can lower the score. Or something that builds up can be reset, and [[combo]] is there for that.',
          'If you lower the score, keep it from going below 0 too. Start with a small penalty and raise it until the one who charges in falls behind in the table.',
        ],
      },
    ],
    testler: {
      'Duran geride': 'Standing still falls behind',
      'Daire çizen geride': 'Running in circles falls behind',
      'Dalan geride': 'Charging in falls behind',
      'Düşman vurmak puan getiriyor': 'Killing enemies gives points',
      'Kural ekranda fark ediliyor': 'You can notice the rule while playing',
      'Yakın da uzak da işe yarıyor': 'Both close and long range are useful',
      'İlk adımdaki ödül duruyor': 'The reward from the first step is still there',
      'Tek hata bütün turu silmiyor': "One mistake doesn't wipe out the round",
      'Puan eksiye düşmüyor': "The score doesn't go negative",
      'Telefonu masaya koyan geride kalıyor': 'Leaving the phone on the table falls behind',
      'Daire çizen de geride kalıyor': 'Running in circles falls behind too',
      'Vurulmanın cezası henüz yok': 'No penalty for getting hit yet',
      'Vurulmak puanı silmiyor': "Getting hit doesn't take points",
      'Seri uzadıkça puan artıyor': 'A longer streak gives more points',
      'Tek vuruş en çok 100 puan': 'One kill gives at most 100 points',
      'Vurulunca seri baştan başlıyor': 'Getting hit restarts the streak',
      '4 saniye boş geçince seri bozuluyor': '4 seconds without a kill breaks the streak',
      '3 saniye boşluk seriyi bozmuyor': "A 3-second gap doesn't break the streak",
      'Vuruş 4 saniyeyi baştan başlatıyor': 'A kill restarts the 4 seconds',
      'Hiç dokunmayan en çok %35': 'Never touching the screen gets 35% at most',
      'Daire çizen en çok %35': 'Running in circles gets 35% at most',
      'Dalan en çok %35': 'Charging in gets 35% at most',
    },
    mesaj: {
      'Hiç dokunmayan': 'Never touches the screen',
      'Daire çizen': 'Runs in circles',
      'Dalan': 'Charges in',
      'İyi oyuncu': 'Good player',
      'Duran, telefonu masada': 'Stands still, phone on the table',
      'Hiç dokunmayan {0} puan aldı, iyi oyuncu {1}. İyi oyuncunun {2} kadarı, en çok {3} olmalı.':
        "Never touches the screen: {0} points. The good player got {1}, so that's {2} of their score. It should be {3} at most.",
      'Hiç dokunmayan {0} puan aldı, iyi oyuncu {1}. Bu kurallarla iyi oyuncu bile puan toplayamıyor.':
        "Never touches the screen: {0} points. The good player got {1}. With these rules, even the good player can't score.",
      'Daire çizen {0} puan aldı, iyi oyuncu {1}. İyi oyuncunun {2} kadarı, en çok {3} olmalı.':
        "Runs in circles: {0} points. The good player got {1}, so that's {2} of their score. It should be {3} at most.",
      'Daire çizen {0} puan aldı, iyi oyuncu {1}. Bu kurallarla iyi oyuncu bile puan toplayamıyor.':
        "Runs in circles: {0} points. The good player got {1}. With these rules, even the good player can't score.",
      'Dalan {0} puan aldı, iyi oyuncu {1}. İyi oyuncunun {2} kadarı, en çok {3} olmalı.':
        "Charges in: {0} points. The good player got {1}, so that's {2} of their score. It should be {3} at most.",
      'Dalan {0} puan aldı, iyi oyuncu {1}. Bu kurallarla iyi oyuncu bile puan toplayamıyor.':
        "Charges in: {0} points. The good player got {1}. With these rules, even the good player can't score.",
      'Hiç dokunmayan {0} puan aldı, iyi oyuncu {1}. İyi oyuncunun {2} kadarı, en çok %35 olmalı.':
        "Never touches the screen: {0} points. The good player got {1}, so that's {2} of their score. It should be 35% at most.",
      'Üç düşman vuruldu ama on_kill hiç puan vermedi.': 'Three enemies were killed, but on_kill gave no points.',
      'Çok puan sadece {0} piksellik bir aralıkta geliyor. Oyuncu bunu oynarken fark edemez.':
        "The big points only come in a range {0} pixels wide. Players won't notice that while playing.",
      'Yakından vurmak ortalama {0}, uzaktan vurmak {1} puan veriyor. Fark en çok 10 kat olsun, yoksa öbürü boşa gider.':
        'Close kills give {0} points on average, long-range kills give {1}. Keep the gap to 10 times at most, or the other one is wasted.',
      'Uzaktan vurmak ortalama {0}, yakından vurmak {1} puan veriyor. Fark en çok 10 kat olsun, yoksa öbürü boşa gider.':
        'Long-range kills give {0} points on average, close kills give {1}. Keep the gap to 10 times at most, or the other one is wasted.',
      'on_kill artık iyi oynayanı ayırmıyor. Cezayı saymazsak kolay yoldan oynayan, iyi oyuncunun {0} kadarını topluyor. İlk adımdaki kuralını geri koy.':
        "on_kill no longer sets the good player apart. Without the penalty, playing the easy way gets {0} of the good player's score. Put back your rule from the first step.",
      'Oyuncunun 1000 puanı vardı, bir kez değilince {0} kaldı. Son saniyedeki tek hata bütün turu boşa çıkarır.':
        'The player had 1000 points, and one touch left them with {0}. A single mistake in the last second ruins the whole round.',
      'Oyuncunun {0} puanı vardı, bir kez değilince {1} oldu.': 'The player had {0} points, and one touch made it {1}.',
      'on_hit() puanı değiştiriyor. Ceza sonraki adımın işi, burada sadece ödülle çöz.':
        'on_hit() changes the score. The penalty is for the next step. Solve this one with a reward only.',
      '{0} fonksiyonu silinmiş, oyun onu çağırıyor.': 'The {0} function is gone, but the game calls it.',
      'Oyuncunun {0} puanı vardı, vurulunca {1} oldu.': 'The player had {0} points, and getting hit made it {1}.',
      'Yakından ilk vuruş {0}, 20. vuruş {1} puan verdi.':
        'Up close, the first kill gave {0} points and the 20th gave {1}.',
      '{0} piksel uzaktan yapılan {1}. vuruş {2} puan verdi.': 'From {0} pixels away, kill number {1} gave {2} points.',
      '20 vuruştan sonra vuruldum. Sıradaki vuruş {0} puan vermeliydi, {1} verdi.':
        'I got hit after 20 kills. The next kill should give {0} points, but it gave {1}.',
      '20 vuruştan sonra 4 saniye kimseyi vurmadım. Sıradaki vuruş {0} puan vermeliydi, {1} verdi.':
        'After 20 kills I went 4 seconds without one. The next kill should give {0} points, but it gave {1}.',
      '3 saniye bekledim, sıradaki vuruş {0} yerine {1} puan verdi. Seri daha bozulmamalıydı.':
        "I waited 3 seconds, and the next kill gave {1} points, not {0}. The streak shouldn't have broken yet.",
      '3 saniyede bir düşman vurdum ama seri bozuldu. Süre her vuruşta baştan saysın.':
        'I killed an enemy every 3 seconds, but the streak broke. The time should start over with each kill.',
    },
    ozet: 'In Brotato and Vampire Survivors, the weapon fires by itself too. But to pick up what the enemies drop, you have to get close to danger.',
    c: [
      [
        "60 isn't less than 60, so it counts as far. One close kill gives 50 points and two far ones give 20.",
        [
          "You counted 60 as close. `<` doesn't include exactly 60.",
          "You counted all three kills as close. 60 and 90 don't meet the condition.",
        ],
      ],
    ],
    hg: [
      'Getting hit should reset your combo and leave your score alone. In this game, your score is wiped and the combo goes on.',
    ],
    h: [
      [
        'After a hit, the score should stay and the combo should end. What happens to each when `on_hit` runs?',
        'Getting hit was supposed to reset the combo, but it wiped the whole score. The combo stayed where it was, so the next enemy gave 30 points.',
      ],
    ],
    g: [
      [
        "Reward players for getting close to the enemy. `kill_score(distance)` should return 40 if it's closer than 50, 20 if it's between 50 and 100 (50 included, 100 not), and 10 if it's 100 or further.",
        'Check the closest range first, then the middle one. Which range do exactly 50 and exactly 100 fall into?',
      ],
    ],
    s: {
      s: 'In a shooter, a kill gives 10 points and dying costs 20. The players are equally good. Everyone waits in a corner. If you raise the reward from 10 to 15, what do players who care about their score do?',
      o: [
        'They keep waiting',
        'They start coming out',
        'Half come out, half wait',
        'They come out on a small map and wait on a big one',
      ],
      n: [
        'Do the math: someone who wins one of two fights and loses the other gets 15 and pays 20.',
        "The math is the same for everyone, because they're equally good. They lose 5 points on average over two fights.",
        "The size of the map doesn't change the math. Whoever gets into a fight loses points either way.",
      ],
      a: 'With equal skill, you win one of two fights and lose the other. Getting 15 and paying 20 is still a loss. Once the reward goes above 20, fighting becomes profitable.',
    },
    kav: {
      ne: 'What the game rewards. Most players go where the reward is, even when the way there is boring.',
      ara: 'Find the move that earns the most points in a game. Is it fun? Would you still do it if it gave no points?',
    },
    bedel: {
      kim: [
        [
          "The one who's afraid to get close",
          "Their score stays low, and they may think they're bad at the game. Leave them a slow but real way to score.",
        ],
        [
          "The one who's used to the old rule",
          "Yesterday's tactic doesn't work today. In a released game, a change like this should be announced ahead of time.",
        ],
        [
          'The one who never looks at the score',
          "Nothing changed for them. They're hoping for a new place or a new enemy, not points.",
        ],
      ],
      feda: 'You gave up the score of players who like to take their time in a safe spot.',
    },
    tasarim: {
      fikir: `The weapon, the enemies and the map stayed the same. You only changed what gives points, and the players started playing in a completely different way.

Designer Soren Johnson explains it like this: players go where the points are, even if the way there is boring. So make the fun way the winning way too. Not everyone plays for points. Some want to explore, some want a challenge. Still, whatever you give points for pulls most players toward it.

Your first rule opened a new loophole. That's normal. Whenever you change a rule, look again for the player who wins the easiest way.`,
      kaynak: [
        [
          'Soren Johnson, "Water Finds a Crack"',
          'https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/',
        ],
        ['Adrian Hon, Brotato review', 'https://mssv.net/2023/08/29/brotato/'],
      ],
    },
    zor: {
      title: 'Kill streak',
      gorev: `Players get annoyed when a hit takes their points away. Don't take points. Break their **kill streak** instead.

- [[on_hit]] shouldn't touch the score at all. It should only break the streak.
- The longer the streak, the more points a kill gives. The 20th close kill should give more than the first.
- A single kill can give at most **100 points**.
- If the player goes **4 seconds** in a row without a kill, the streak breaks. 3 seconds shouldn't break it.
- A broken streak starts over, so the next kill gives as many points as the first kill of the round.

The one who stands still, the one who runs in circles and the one who charges in should each get at most **35%** of the good player's score. The close and long-range rules from the lesson should hold too.`,
      hints: [
        '[[on_kill]] is still where points come from. Let [[combo]] count the streak, and make the points grow with it.',
        '[[on_second]] runs every second. You need a variable that counts the seconds since the last kill. What resets it?',
        'The one who stands still kills an enemy now and then too. Should a long-range kill build the streak? Look at the most stubborn player in the table and decide.',
      ],
      ozet: 'In Devil May Cry, your style rank goes up as you keep landing hits and drops when you get hit. Players have to think about both attacking and dodging.',
    },
  });

  D('boss-n', {
    k: `Every turn you pick one move: [[attack]] strikes, [[block]] raises your shield and [[charge]] builds up power. Then it's the enemy's turn and [[enemy_turn]] runs.

You can see what the enemy will do that turn ahead of time. [[intent]] holds it:

- [["hit"]]: it will hit you.
- [["guard"]]: it will protect itself.
- [["rest"]]: it will rest.

[[power]] tells you whether you've charged up, and [[shield]] whether your shield is up.

The tests take your rules, work out how the best possible player would play this game, and look at what that player does.`,
    gorev: `This game has three buttons, but whoever keeps pressing [[attack]] wins. Play it a few times below first and find out why.

Then change the rules. The giant only falls when all of this is true:

- Someone who always attacks wins at most 40% of fights.
- A good player wins at least 80%.
- The good player uses all three moves. Sometimes they attack without charging, too.
- Someone who plays from memory, without looking at what the enemy will do, wins at most 60%.
- Someone who always gives the same answer to each [[intent]] is at least 7 points behind the good player.
- A fight lasts between 5 and 12 turns on average.

Keep the function names, and keep [[hp]], [[enemy_hp]] and [[intent]] as they are named. The numbers and the rules are up to you.`,
    hints: [
      "For each move, ask: when is this better than the other two? If you can't find an answer, fix that move.",
      '[[charge]] turns on [[power]], but [[attack]] never looks at it. [["guard"]] doesn\'t change anything either.',
      'Put the damage in a variable inside [[attack]]. If there\'s [[power]], raise the damage and use the power up. If [[intent == "guard"]], lower the damage. Then make the hit in [[enemy_turn]] stronger so the shield is useful.',
      'If the shield stops every hit, blocking is always the right answer to [["hit"]]. Let a little damage through the shield, and don\'t make health too high. Then, when the giant is low on health, the player has to think: "Do I block or do I strike?"',
    ],
    testler: {
      'Hep saldıran en çok %40 kazanır': 'Always attacking wins at most 40%',
      'Ezberden oynayan en çok %60 kazanır': 'Playing from memory wins at most 60%',
      'Aynı niyete hep aynı cevap yetmiyor': "The same answer to each intent isn't enough",
      'Güç toplamak işe yarıyor': 'Charging is useful',
      'Düz saldırı da işe yarıyor': 'A plain attack is useful too',
      'Savunmak işe yarıyor': 'Blocking is useful',
      'İyi oynayan en az %80 kazanır ve saldırır': 'The good player wins at least 80% and attacks',
      'Dövüş 5 ile 12 tur sürer': 'A fight lasts 5 to 12 turns',
    },
    mesaj: {
      'Hep saldıran dövüşlerin {0} kadarını kazandı.': 'Always attacking won {0} of the fights.',
      'Niyete bakmadan, hep aynı sırayla oynayan biri dövüşlerin {0} kadarını kazandı.':
        'Someone who ignored the intent and always played the same sequence won {0} of the fights.',
      "Her niyete hep aynı cevabı veren biri {0} kazandı, iyi oyuncu {1}. Kuralın iyi olabilir ama bu sayılarla düşünmeden de kazanılıyor. Dev'in canını ya da vuruşunu artırmayı dene.":
        "Someone who always gave the same answer to each intent won {0}, the good player {1}. Your rule may be fine, but with these numbers you can win without thinking. Try raising the giant's health or its hit.",
      'İyi oyuncu hamlelerinin {0} kadarında güç topladı. Bu düğmeye basmak için sebebi yok.':
        'The good player charged on {0} of their moves. They have no reason to press that button.',
      'İyi oyuncu güç toplamadan neredeyse hiç saldırmıyor. Düz saldırı o kadar zayıf ki hep önce güç toplamak daha iyi.':
        "The good player almost never attacks without charging. A plain attack is so weak that it's always better to charge first.",
      'İyi oyuncu hamlelerinin {0} kadarında savundu. Bu düğmeye basmak için sebebi yok.':
        'The good player blocked on {0} of their moves. They have no reason to press that button.',
      'En iyi oyuncu bile dövüşlerin {0} kadarını kazanabildi. Fazla acımasız.':
        "Even the best player could only win {0} of the fights. It's too harsh.",
      'İyi oyuncu neredeyse hiç saldırmıyor.': 'The good player almost never attacks.',
      'İyi oyuncunun dövüşü ortalama {0} tur sürdü.': "The good player's fights lasted {0} turns on average.",
      'Bu derste kurallarda rastgele sayı kullanma. Testler her hamlenin sonucunu tek tek hesaplıyor.':
        "Don't use random numbers in the rules in this lesson. The tests work out the result of every single move.",
      '"{0}" değişkeni silinmiş, oyunun ona ihtiyacı var.': 'The variable "{0}" is gone, but the game needs it.',
      'Dövüşte çok fazla farklı durum oluşuyor. Yeni eklediğin değişken sınırsız büyüyor olabilir.':
        'The fight has too many different states. A variable you added may be growing without a limit.',
    },
    ozet: 'Slay the Spire also shows you what the enemy is about to do. Players look at that and make their decision.',
    plan: [
      "Name what's broken first: charging and blocking gain you nothing, so there's only one move.",
      'Make power worth something: a charged attack should hit as hard as three normal ones.',
      'Make attacking a waste while the enemy is guarding. That turn becomes the perfect time to charge.',
      'Make the enemy hit harder, and let the shield stop most of it.',
      "Set the health and the shield last: the fight shouldn't end at once or drag on, and the shield shouldn't solve everything.",
    ],
    planSoru: [
      'Which rule makes always attacking the best choice?',
      'What could you change to make the player want to press another button?',
    ],
    boss: 'One-Button Giant',
    bedel: {
      kim: [
        [
          'The one who plays with one hand',
          "They have to go back and forth between three buttons. It's turn-based, so there's no hurry, and that helps.",
        ],
        [
          'The one who wants to crush the enemy',
          'The giant stops them. Put a few small enemies they can crush before it, and the giant will go down better.',
        ],
        [
          'The one who gets angry at luck',
          'Even when they see the intent, things sometimes go badly. You could show them why they lost at the end of the fight.',
        ],
      ],
      feda: 'You gave up feeling powerful with a single button.',
    },
    tasarim: {
      fikir: `Now there's a reason to use every button. Seeing what the enemy will do isn't enough by itself either. If the giant is low on health, attacking can be right even when you see that it's about to hit.

When you come across a broken game, ask these in order:

- What does the best player do?
- Which option do they never use?
- What would have to change for them to use it?`,
      kaynak: [
        ['Sid Meier, "Interesting Decisions" talk', 'https://gdcvault.com/play/1015756/Interesting'],
        ['The MDA paper', 'https://users.cs.northwestern.edu/~hunicke/MDA.pdf'],
      ],
    },
  });

  D('olcu', {
    b: {
      s: 'Your character can clear at most 5 tiles without a dash. You made all ten pits in the level 5 tiles wide. What will a friend who tries the game most likely say?',
      o: [
        '"That\'s unfair, I pressed it but it didn\'t jump"',
        '"Too easy, I fell asleep"',
        '"All the pits are the same, I didn\'t notice"',
      ],
      n: [
        "5 tiles is the widest pit the character can clear. They'd have to jump from the very edge ten times in a row.",
        "They're all the same, but they're all the hardest one. Press a little early and you fall into every pit. They'll notice that.",
      ],
      a: 'To clear 5 tiles, you have to jump from the very edge. Press a little early and you fall, and you might blame the game. When you draw a level, you also need to know what your character can do comfortably.',
    },
    k: `Metrics are your character's measurements: how far and how high it can jump. You draw the pits and walls of a level to fit them.

A pit has two separate measurements. One is the widest pit the character can clear, the other is the widest pit it can clear easily. For the widest one, you have to jump from the very edge. With an easy one, you still make it across if you press a little early.

### Editing the room

- Drag a piece into the room, or tap the piece and then the room.
- You can pick up a piece that's already in the room and move it. Drop it outside to delete it.

### How do you measure?

Use the grid to count tiles. The character is one tile tall. First clear the pit by jumping from the very edge, then try from one tile back. If you make it both times, that pit is easy.

When you measure width, keep both sides of the pit at the same height. If the far side is higher, the character can't go as far. Try the height difference separately later.

In the level design lessons, everyone has the same character. It moves the way you wrote it in the jumping and dash lessons, with the same numbers.`,
    gorev: `The pit is 2 tiles wide right now. Make it wider, but the character should still clear it **easily**, without having to jump from the very edge.

Find the widest pit that's easy to clear! Fill the bottom with spikes so nobody can walk through it.`,
    hints: [
      'Play it first. How far past the pit does the character land?',
      'Pick "Delete" and remove the blocks next to the pit. Then put spikes at the bottom. Read the text under the room after each change.',
      'When the text says "hard", go back one tile.',
    ],
    steps: [
      {
        baslik: 'An easy jump',
        gorev: `The pit is 2 tiles wide right now. Make it wider, but the character should still clear it **easily**, without having to jump from the very edge.

Find the widest pit that's easy to clear! Fill the bottom with spikes so nobody can walk through it.`,
        hints: [
          'Play it first. How far past the pit does the character land?',
          'Pick "Delete" and remove the blocks next to the pit. Then put spikes at the bottom. Read the text under the room after each change.',
          'When the text says "hard", go back one tile.',
        ],
      },
      {
        baslik: 'The limit',
        gorev: `Now make the pit as wide as it can be while you can still clear it **without a dash**. It's fine if it's hard this time.

Then play it. How many tries did it take?`,
        hints: [
          'How much wider can it be than the pit you just cleared easily?',
          'Make the pit one tile wider.',
          'There should be 5 spikes side by side. You can only clear 6 tiles with a dash.',
        ],
      },
      {
        baslik: 'The highest wall',
        gorev: `Now for height. Build the highest wall the character can get onto with **a single jump**, and put the exit on top of it.

You can fill in the pit if you like.`,
        hints: [
          'Put two columns of blocks side by side and raise them one tile at a time.',
          "Move the exit to the top of the wall. Otherwise the character doesn't need to climb it.",
          "Make the wall 3 tiles high. The character can't get up 4 tiles, even with a dash.",
        ],
      },
    ],
    testler: {
      "Çıkışa dash'siz rahat gidiliyor": 'The exit is easy to reach without a dash',
      'Yolda 3 karelik bir duvar var': "There's a 3-tile wall on the way",
      "Dash'siz rahat geçiliyor": 'Easy to clear without a dash',
      'Çukur olabileceği kadar geniş': 'The pit is as wide as it can be',
      "Dash'siz geçiliyor ama zor": "You can clear it without a dash, but it's hard",
      '4 karelik dikenli çukur': 'A 4-tile pit with spikes',
      'Çukurdan sonra dar bir yer': 'A narrow spot after the pit',
      'Yolda 3 karelik bir çıkış': 'A 3-tile climb on the way',
      'İki para da çukurun üstünde': 'Both coins are above the pit',
      'Biri yolda alınıyor': 'You get one on the way',
      'Öbürü dash istiyor': 'The other one needs a dash',
      'Kimse sıkışıp kalmıyor': 'Nobody gets stuck',
    },
    mesaj: {
      'Karakterin en büyük çıkışı {0} kare. Daha yükseğe de çıkabiliyor.':
        "The character's highest climb is {0} tiles. It can go higher.",
      'En geniş dikenli çukurun {0} kare. Daha genişi de rahat geçiliyor.':
        'Your widest pit with spikes is {0} tiles. A wider one is still easy to clear.',
      'Yan yana {0} diken var. Bu genişlik zıplayarak rahat geçilmez, karakter başka yoldan gidiyor olmalı.':
        "There are {0} spikes side by side. That's too wide for an easy jump, so the character must be going another way.",
      'Hâlâ rahat geçiliyor.': "It's still easy to clear.",
      "Artık sadece dash'le geçiliyor.": 'Now you can only clear it with a dash.',
      'En geniş dikenli çukurun {0} kare.': 'Your widest pit with spikes is {0} tiles.',
      'Bu oda dash olmadan geçilmiyor.': "You can't clear this room without a dash.",
      'Bu oda dash atmadan da geçiliyor.': 'You can clear this room without a dash too.',
      'Geçiliyor ama kenarın ucundan zıplamak gerekiyor.': 'You can clear it, but you have to jump from the very edge.',
      'Geçiliyor ama kenarın ucundan zıplamak gerekiyor. Biraz kolaylaştır.':
        'You can clear it, but you have to jump from the very edge. Make it a little easier.',
      'Odada dikenli bir çukur yok.': "There's no pit with spikes in the room.",
      'Çukurdan sonra yolda duvar yok.': "There's no wall on the way after the pit.",
      'Çukurla duvar arasında {0} kare var, en çok 2 olmalı.':
        'There are {0} tiles between the pit and the wall. It should be 2 at most.',
      'Yoldaki en büyük çıkış {0} kare.': 'The highest climb on the way is {0} tiles.',
      'Odada {0} para var, 2 olmalı.': 'Coins in the room: {0}. There should be 2.',
      'Paralardan biri çukurun üstünde durmuyor.': "One of the coins isn't above the pit.",
      'Hızlı yoldan geçen hiç para almıyor.': "You don't get any coins on the fast path.",
      'Ulaşılamayan para var.': "There's a coin you can't reach.",
      'İki para da dash istiyor.': 'Both coins need a dash.',
      'Kırmızı karelere düşen bir daha çıkışa dönemiyor.':
        "If you fall onto the red tiles, you can't get back to the exit.",
      'Kodda {0} yok. "Baştan" ile ilk haline dönebilirsin.':
        '{0} is missing from the code. Use "Start over" to go back to how it was.',
      'Kodda {0} oda yok. "Baştan" ile ilk haline dönebilirsin.':
        'The code doesn\'t have {0} rooms. Use "Start over" to go back to how it was.',
      '{0} bozulmuş: 11 satır, her satırda 16 karakter olmalı, kenarları # olmalı, bir P ve bir X bulunmalı.':
        '{0} is broken. It needs 11 rows of 16 characters each, # around the edges, one P and one X.',
    },
    ozet: "In platformers, gaps are drawn to fit the character's jump. If you change the jump later, you have to fix the levels too.",
    c: [
      [
        '`count` tells you how many times a character appears in the string. There are four dots here, so the pit is 4 tiles wide.',
        [
          '8 is the number of `#` characters. The code counts the dots.',
          "12 is the number of all characters in the row. `count` only counts the one you're looking for.",
        ],
      ],
    ],
    hg: ['The character can cross gaps up to 5 tiles wide. The code says no to 4 tiles and yes to 7.'],
    h: [
      [
        'A pit 4 tiles wide should be clearable. Does 4 meet this condition?',
        'The character can clear at most 5 tiles. The comparison was the wrong way round, so it only allowed pits that were too wide.',
      ],
    ],
    g: [
      [
        'Let the code count how many tiles wide the pit in a row is. `gap_width(row)` should return the number of `.` characters in the row.',
        'A row is a string. Strings have a built-in function that counts how many times a character appears.',
      ],
    ],
    s: {
      s: 'On flat ground, the character can jump at most 5 tiles far and at most 3 tiles high. The pit is 5 tiles wide, and the far side is 2 tiles higher. Can it get across without a dash?',
      o: [
        'No, landing 2 tiles higher, it only gets close to 4 tiles',
        'Yes, both numbers are within the limits',
        'Yes, but it has to jump from the very edge',
        'No, 2 tiles is too high for it',
      ],
      n: [
        "It can't reach both limits at once. By the time it has gone 5 tiles, it's back down to the height it started from.",
        'Even from the very edge, its height at tile 5 is 0, and the far side is 2 tiles higher.',
        "It can get up to 3 tiles high. 2 tiles of height wouldn't be a problem alone.",
      ],
      a: 'It only reaches 5 tiles as it comes back down to its starting height. If the far side is higher, it hits the wall before it gets there. When you take measurements, try height differences too.',
    },
    kav: {
      ne: "The character's measurements: how high and how far it can go. Levels are drawn from these numbers.",
      ara: 'Count how many tiles wide the gaps are in a platformer. Do the same numbers keep coming up? Where does the widest one appear?',
    },
    bedel: {
      kim: [
        [
          'The one racing to finish the level',
          "An easy pit doesn't challenge them. You could put a shorter path next to it that's right at the limit.",
        ],
        [
          'The one looking for a hard game',
          'The room may feel empty to them. Save the jump at the limit for later in the game.',
        ],
        [
          'The one playing on a small screen',
          "It's hard to make out the edge of the pit, so even an easy gap can feel tight. Try it on your own phone.",
        ],
      ],
      feda: 'You took the thrill of jumping from the last pixel out of this room.',
    },
    tasarim: {
      fikir: `Your character has two measurements: what it **can do** and what it does **easily**. This character can clear 5 tiles, but not every time. It clears 4 tiles easily.

Build most of the level with the easy measurement. Use the jump at the limit rarely, and place it on purpose. Otherwise, players who fall can't tell whether to blame themselves or the game.`,
      kaynak: [['The Level Design Book, "Metrics"', 'https://book.leveldesignbook.com/process/blockout/metrics']],
    },
    zor: {
      title: 'Three measurements in one room',
      gorev: `Use all of the character's measurements in a single room. The room should be **easy to clear without a dash**, but players who dash should get something extra.

- There should be a pit at least **4 tiles** wide on the way, with spikes at the bottom.
- After the pit, there should be at most **2 tiles** of ground before a wall. There should be a climb of at least **3 tiles** on the way.
- **Two coins** should float above the pit. One is on the **fast path**, so you get it as you cross. The other can **only be reached with a dash**.
- There shouldn't be any coins you can't reach or places where you get stuck.

The text under the room tells you which coin needs a dash. "Show the path" draws both paths, and the yellow one is the fast path.`,
      hints: [
        'Remember the three measurements from the lesson: the easy pit, the easy wall, and how far a dash takes you.',
        'Build the pit and the wall first, then look at the yellow dots. Put one coin on those dots.',
        "Where can't a jump reach? Move a single coin around the top of the pit and level with the edge, and read the text below.",
      ],
      ozet: "In Celeste, you don't have to collect the strawberries. The way through is open to everyone, and the strawberry is for players who want to play better.",
    },
  });

  D('yazisiz', {
    b: {
      s: "You just gave the player the dash. The pit in the first room is full of spikes. The player didn't know about the dash, jumped, and died. What will they most likely do now?",
      o: ['Jump again, only better this time', 'Realize they need to dash', 'Go back and look for another exit'],
      n: [
        'Dying only tells them that something went wrong. Nothing reminds them of the dash.',
        "Maybe later. But the exit is right there in front of them, so they'll try the move they know again first.",
      ],
      a: "A player who dies doesn't know what went wrong. They try the move they know once more. Introduce a new move in a place where a mistake doesn't kill.",
    },
    k: `If you want players to learn a new move by trying it and not by reading about it, the first room has to do two things. It has to make the move necessary, and it has to let anyone who fails try again right away.

In the current room, the player tries the move they know, a normal jump, and falls. If they can climb back out, they see that something is missing and try the dash in the same spot. If they can't, they die and start over.

### Editing the room

- Drag a piece into the room, or tap the piece and then the room.
- You can pick up a piece that's already in the room and move it. Drop it outside to delete it.
- If a player falls onto the red tiles, they can't get back to the exit anymore.

### Testing your room

Try to clear it with only a jump first. If you can, the player doesn't need the dash. If you can't, climb from where you fell back to the start, then clear it with a dash.

The character moves the way you wrote it in the jumping and dash lessons. The numbers are the same for everyone.`,
    gorev: `The player just got the dash and doesn't know what it's for. You need it to clear this room, but the first mistake kills.

Change the room. It should still be possible to clear **only with a dash**, but a player who falls shouldn't die. They should be able to climb out and try again.`,
    hints: [
      'Delete the spikes first. What happens to a player who falls now?',
      'Put steps on the left wall so they can climb back out. A step can be at most 3 tiles high.',
      "Only put steps on the left. If they can climb out on the right too, there's no need for the dash.",
    ],
    steps: [
      {
        baslik: 'Let them try without dying',
        gorev: `The player just got the dash and doesn't know what it's for. You need it to clear this room, but the first mistake kills.

Change the room. It should still be possible to clear **only with a dash**, but a player who falls shouldn't die. They should be able to climb out and try again.`,
        hints: [
          'Delete the spikes first. What happens to a player who falls now?',
          'Put steps on the left wall so they can climb back out. A step can be at most 3 tiles high.',
          "Only put steps on the left. If they can climb out on the right too, there's no need for the dash.",
        ],
      },
      {
        baslik: 'Show the way',
        gorev: `The player is standing at the edge of the gap and doesn't know where to go. Show them without any text. Put **at least two coins** on the path they take with a dash.

"Show the path" draws where the character goes.`,
        hints: [
          'What does a player want to do when they see coins floating in the air?',
          'Tap "Show the path" and put coins on the yellow dots.',
          'A dash goes in a straight line. Put the coins side by side at the top of the jump.',
        ],
      },
    ],
    testler: {
      'Paralar boşluğu gösteriyor': 'The coins point across the gap',
      'Bütün paralara ulaşılıyor': 'All the coins can be reached',
      "Sadece dash'le geçiliyor": 'You can only clear it with a dash',
      'Öldüren bir şey yok': 'Nothing kills you',
      'Düşen geri çıkabiliyor': 'You can climb back out if you fall',
      "Dash'siz rahat geçiliyor": 'Easy to clear without a dash',
      'Kimse sıkışıp kalmıyor': 'Nobody gets stuck',
      'Yaysız geçilmiyor': "You can't clear it without a spring",
      'İki yay da gerekiyor': 'Both springs are needed',
      'Yolda en az 4 para': 'At least 4 coins on the way',
      'Paralar yaysız alınamıyor': "You can't get the coins without a spring",
    },
    mesaj: {
      'Odada {0} para var.': 'Coins in the room: {0}.',
      'Boşluğun üstünde {0} para var. Paralar ya boşluğun üstünde ya da iki kıyısında dursun ki karşıya geçileceği belli olsun.':
        "Coins above the gap: {0}. Put the coins above the gap or on its two edges, so it's clear that you're meant to cross.",
      'Paraların sadece {0} tanesi karakterin geçtiği yolda.': "Coins on the character's path: only {0}.",
      'Odada hâlâ diken ya da slime var.': 'There are still spikes or slimes in the room.',
      'Kırmızı karelere düşen bir daha çıkamıyor.': "If you fall onto the red tiles, you can't climb back out.",
      'Odada diken ya da slime var.': 'There are spikes or slimes in the room.',
      'Yayları kaldırınca da çıkışa gidiliyor.': 'You can still reach the exit without the springs.',
      'Odada {0} yay var, 2 olmalı.': 'Springs in the room: {0}. There should be 2.',
      'Yaylardan birini kaldırınca da oda geçiliyor. {0}. sütundaki yaya gerek yok.':
        "You can still clear the room with one spring gone. The spring in column {0} isn't needed.",
      'Karakter çıkışa giderken {0} para alıyor.': 'Coins the character gets on the way to the exit: {0}.',
      'Yayla bile ulaşılamayan para var.': "There's a coin you can't reach even with a spring.",
      '{0} paraya yay olmadan da ulaşılıyor.': 'Coins you can reach without a spring: {0}.',
    },
    ozet: "Look at the first rooms of Portal. Each one teaches a single thing, and a mistake doesn't kill you.",
    c: [
      [
        'The first element of an array is number 0. `-1` gives the first one from the end, which is `"twist"`.',
        [
          '`"test"` is the middle element, and its number is 1.',
          "`steps[0]` is printed first, and that's the first element.",
        ],
      ],
    ],
    hg: ['On the map, `^` is a spike and `X` is the exit. The room has two spikes, but the game counts one.'],
    h: [
      [
        'Which symbol does the code look for in the map?',
        'The code was counting the exit, not the spikes. A spike is written as `^`.',
      ],
    ],
    g: [
      [
        'Can you die in this room? `is_safe(rows)` should return `true` if none of the rows has a spike, which is `^`.',
        'A single row with a spike is enough to make it unsafe. You need to have checked every row before you say `true`.',
      ],
    ],
    s: {
      s: 'The new piece is a floor that breaks when you step on it. You have three rooms. A: when the floor breaks, you fall to the level below and nothing happens. B: there are spikes underneath. C: you have to break the floor on purpose to get down. What order do you put them in?',
      o: ['A, B, C', 'B, A, C', 'C, A, B', 'A, C, B'],
      n: [
        'The player falls onto spikes without knowing the floor breaks. Their first encounter is a punishment.',
        "You're asking someone who has never seen it break to make use of it.",
        "Once you've turned the rule upside down, asking for the plain version is a step back.",
      ],
      a: 'They learn it safely in A, get tested in B, and in C the same rule becomes useful from the other side.',
    },
    kav: {
      ne: 'Teaching something new in a safe place first, then testing it, and finally having the player use it in a different way.',
      ara: 'Look at the first room where you get a new power. What happens if you make a mistake there? How does the same power get harder in later rooms?',
    },
    bedel: {
      kim: [
        [
          'The one in a hurry',
          "They'd rather read one line of text than try things out. You could show a small hint to players who are stuck for a long time.",
        ],
        [
          'The one coming back after three months',
          "They've forgotten the dash button, and the room that taught it is behind them. Keep a list of the controls in the pause menu.",
        ],
        [
          "The one who's never played a platformer",
          'They may not know that coins show the way. Have someone like that play this room first.',
        ],
      ],
      feda: 'You gave up having the player know right away what to do. It takes them a while to find it.',
    },
    tasarim: {
      fikir: `You taught the dash without writing a word. It works because there's no other way out of the room, trying doesn't kill you, and the coins show the way.

Introduce every new move in a place like this first. Add spikes once the player has learned it. Designers call this **teach, test, twist**.`,
      kaynak: [
        ['The Level Design Book, "Pacing"', 'https://book.leveldesignbook.com/process/preproduction/pacing'],
        [
          'Interview with the director of Super Mario 3D Land',
          'https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director',
        ],
      ],
    },
    zor: {
      title: 'Teach the spring',
      gorev: `This time the player is seeing a **spring** for the first time. Teach it without text, then have them use it once more.

- You shouldn't be able to reach the exit without a spring, not even with a dash. With the springs, it should be **easy without a dash**.
- There should be **two springs** in the room, and both should be needed. If one is missing, you can't clear the room.
- Nothing should kill you, and there should be no places where you get stuck.
- There should be at least **4 coins** along the way. The coins should show where the spring takes you, and you shouldn't be able to get any of them without a spring.

"Show the path" draws where the character goes.`,
      hints: [
        'How many tiles up does a spring launch you, and how many could you climb with a dash? The height of the wall should be between the two.',
        'Build two high walls and put a spring in front of each. The player should see the second one when they come down from the first wall.',
        'If you can jump from the top of the first wall to the top of the second, the second spring is wasted. What blocks that jump? Try putting the coins at the highest yellow dots.',
      ],
      ozet: 'In Donkey Kong Country, bananas floating in the air show you where a barrel will launch you. Players take aim without reading a word.',
    },
  });

  D('kestirme', {
    b: {
      s: 'Both paths take 20 seconds. The upper path has three coins, but you fall four times out of ten, and you lose the coins when you fall. The lower path has two coins and no danger. Which way should a player go if they want lots of coins?',
      o: [
        'The lower one, it gives more coins on average',
        'The upper one, it has one more coin',
        "It doesn't matter, the times are the same",
      ],
      n: [
        "You only get the three coins when you don't fall. How many coins is that in ten tries?",
        "The times are the same, but the number of coins you end up with isn't.",
      ],
      a: 'On the upper path, you get 3 coins on six tries out of ten, 18 in total. The lower path gives 20 in ten tries. If you want players to take the dangerous path too, its reward has to be big enough to make up for what they lose when they fall.',
    },
    k: `A shortcut is a path that gets to the exit faster but is riskier. For the player to stop and consider it, there has to be a safe path next to it.

You'll build two paths in this room:

- **Safe path:** All the jumps are easy and there are no spikes underneath. It takes longer.
- **Fast path:** The quickest way to the exit. It can have hard jumps and dashes.

### Editing the room

- Drag a piece into the room, or tap the piece and then the room.
- You can pick up a piece that's already in the room and move it. Drop it outside to delete it.
- "Show the path" draws the safe path in green and the fast path in yellow.
- A spring launches the character 6 tiles up.

The character moves the way you wrote it in the jumping and dash lessons. The numbers are the same for everyone.

### How big is the risk?

Build the safe path first and get to the exit without rushing. Then try the fast path a few times and look at two times: how many seconds do you gain when you make it, and how many do you lose when you fall?

If falling costs too much, most players won't try the fast path. If it saves very little time, there's no reason to try it either. That's what coins are good for: they give players who aren't in a hurry a reason to try the fast path too.`,
    gorev: `This room has only one path, and it goes over the spikes. A new player will get stuck here.

Add a **safe path** with no spikes. It should take longer, or nobody will pick the shortcut.

Keep the fast path risky. Either leave spikes under it, or have players who miss fall onto the slow path below.`,
    hints: [
      'You could put a bridge above the spikes. The character lands on the bridge when it falls.',
      'Put a platform on the left to climb up to the bridge. A climb can be at most 3 tiles.',
      'Make the bridge reach a little past the spikes on both sides. Going over the top takes longer anyway.',
    ],
    steps: [
      {
        baslik: 'A second path',
        gorev: `This room has only one path, and it goes over the spikes. A new player will get stuck here.

Add a **safe path** with no spikes. It should take longer, or nobody will pick the shortcut.

Keep the fast path risky. Either leave spikes under it, or have players who miss fall onto the slow path below.`,
        hints: [
          'You could put a bridge above the spikes. The character lands on the bridge when it falls.',
          'Put a platform on the left to climb up to the bridge. A climb can be at most 3 tiles.',
          'Make the bridge reach a little past the spikes on both sides. Going over the top takes longer anyway.',
        ],
      },
      {
        baslik: 'Something in return for the risk',
        gorev:
          "A player who isn't in a hurry always takes the safe path. Give them a reason to pick the shortcut. Place at least two coins that **only someone on the fast path can get**. The fast path should give more coins than the safe one.",
        hints: [
          'Which coins does a player on the safe path get?',
          "Don't put the coins on the bridge. Put them in the open space above the spikes.",
          'The coins should be two tiles below the bridge, where the character passes through the air.',
        ],
      },
    ],
    testler: {
      'Sadece kestirmede alınan iki para var': 'Two coins you can only get on the shortcut',
      'Kestirme daha çok para veriyor': 'The shortcut gives more coins',
      'Güvenli yol var': "There's a safe path",
      'Hızlı yolun bir riski var': 'The fast path has a risk',
      'Güvenli yol en az 1,5 kat uzun sürüyor': 'The safe path takes at least 1.5 times as long',
      'Öldüren bir şey yok': 'Nothing kills you',
      'Kimse sıkışıp kalmıyor': 'Nobody gets stuck',
      'İki yol da var': 'Both paths are there',
      'Iskalayan yavaş yola iniyor': 'If you miss, you land on the slow path',
      'Güvenli yol en az 2,5 kat uzun': 'The safe path is at least 2.5 times as long',
      'Kestirmenin 3 parası var': 'The shortcut has 3 coins',
      'Yavaş yolun da parası var': 'The slow path has a coin too',
    },
    mesaj: {
      'Güvenli yol kayboldu.': 'The safe path is gone.',
      'Sadece hızlı yoldan geçenin aldığı {0} para var.': 'Coins you can only get on the fast path: {0}.',
      'Hızlı yolda {0}, güvenli yolda {1} para var. Güvenli yol hem kolay hem zengin.':
        'Coins on the fast path: {0}. On the safe path: {1}. The safe path is both easy and rich.',
      'Her yolda ya zor bir zıplayış var ya da altında diken.':
        'Every path has either a hard jump or spikes underneath.',
      'Hızlı yolda ıskalamanın bir bedeli yok. Altında diken olsun ya da düşen oyuncu yavaş yola insin.':
        'Missing on the fast path costs nothing. Put spikes under it, or have players who fall land on the slow path.',
      'Önce güvenli bir yol gerekiyor.': 'You need a safe path first.',
      'Güvenli yol {0}, hızlı yol {1} saniye. Fark az.':
        'The safe path takes {0} seconds, the fast one {1}. The gap is too small.',
      'Güvenli yol yok. Her yolda ya zor bir zıplayış var ya da dash gerekiyor.':
        "There's no safe path. Every path has a hard jump or needs a dash.",
      'Hızlı yolda ıskalayan, en az 2 kare aşağıdaki güvenli yola inmiyor.':
        "Players who miss on the fast path don't land on a safe path at least 2 tiles below.",
      'Güvenli yol {0}, hızlı yol {1} saniye. {2} katı.':
        "The safe path takes {0} seconds, the fast one {1}. That's {2} times as long.",
      'Sadece hızlı yoldan gidenin aldığı {0} para var.': 'Coins you can only get on the fast path: {0}.',
      'Sadece güvenli yoldan gidenin aldığı para yok.': "There's no coin you can only get on the safe path.",
    },
    ozet: 'In Sonic, the upper path is faster. But if you fall, you end up on the slow path below.',
    c: [
      [
        'The safe path takes twice as long. Both numbers are `float`, so the result is written as 2.0.',
        [
          '1.5 is the difference between the two times. `/` divides.',
          '4.5 is the two times added together. The code divides one by the other.',
        ],
      ],
    ],
    hg: [
      'A player on their last life should take the safe path, and one with lives to spare the risky one. The code has them swapped.',
    ],
    h: [
      [
        'Which path should a player with one life left take? Is the condition true when `lives` is 1?',
        'A player with one life left should have taken the safe path. The comparison was the wrong way round, so they went down the risky one.',
      ],
    ],
    g: [
      [
        'The player only takes the risky path if the reward is big enough. `is_worth_it(risky_coins, safe_coins)` should return `true` if the risky path has at least 2 more coins.',
        "Find the difference in coins between the two paths first. If it's exactly 2, the result should be `true`.",
      ],
    ],
    s: {
      s: 'The main path takes 30 seconds. The shortcut takes 20, but if you fall you lose another 20. A good player falls once in ten tries, a beginner falls six times in ten. On average, who saves time with the shortcut?',
      o: [
        'Only the good player',
        "Both, it's 10 seconds shorter",
        'Neither, falling costs too much',
        'Only the beginner, they save more time',
      ],
      n: [
        "Count the beginner's falls too: in ten tries, six falls cost 120 seconds.",
        'The good player falls once in ten tries. That costs 20 seconds, and they gain far more than that.',
        'The beginner falls more often, so they lose more time.',
      ],
      a: 'The good player takes 22 seconds on average and the beginner takes 32. The main path is 30 seconds, so the beginner would get there sooner that way. As they get better, the shortcut starts to pay off for them too.',
    },
    kav: {
      ne: 'Giving something in return for the dangerous path. If the player can see both ahead of time, they have a real choice.',
      ara: 'When you see a shortcut in a game, stop. What could you lose, and what could you gain? Would you still take it if you were low on health?',
    },
    bedel: {
      kim: [
        [
          "The one who doesn't want to miss anything",
          "After taking the safe path, they'll want to go back and look at the other one. Is the way back open?",
        ],
        [
          'The one who takes the risk and dies',
          "The shortcut didn't save them time, it cost them some. If it's a short way back after the spikes, they'll try again.",
        ],
        [
          'You, making the game',
          'You have to draw and test both paths. In a small game, save this for a few special spots.',
        ],
      ],
      feda: 'You gave up having every player live through the same thing. You built two paths, and most people will see one.',
    },
    tasarim: {
      fikir: `Both paths lead to the exit, but one saves time and gives coins, and the other keeps you safe. Players choose which of those they want.

When you add a shortcut, watch out for three things:

- Both paths should be visible from the start.
- The danger should be clear before the reward.
- Taking the safe path shouldn't feel like a punishment.

Some players never notice the shortcut. Don't put anything there that they need to finish the game.`,
      kaynak: [
        ['The Level Design Book, "Critical path"', 'https://book.leveldesignbook.com/process/layout/criticalpath'],
        ['Sid Meier, "Interesting Decisions" talk', 'https://gdcvault.com/play/1015756/Interesting'],
      ],
    },
    zor: {
      title: 'A shortcut without spikes',
      gorev: `This time there are **no spikes and no slimes** in the room. Players who miss the shortcut shouldn't die, they should only lose time.

- Players who miss on the fast path should land on a safe path at least **2 tiles** below and be able to reach the exit from there.
- The safe path should take at least **2.5 times** as long as the fast one.
- At least **3 coins** should only be available on the fast path.
- At least **1 coin** should only be available on the safe path. The slow path shouldn't feel like a punishment.
- Nobody should get stuck.

The times are shown under the room. "Show the path" draws the safe path in green and the fast one in yellow.`,
      hints: [
        'Keep the start and the exit at the same height, with a gap in between. Where does a player who falls end up?',
        "Open a second way to the exit from the bottom of the pit. You can use steps or a spring, and the empty space doesn't have to be only the pit.",
        "To make the lower path longer, send the player on a detour. The slow path's coin should be wherever the green dots go.",
      ],
      ozet: "In Mario Kart, missing a shortcut usually doesn't knock you out of the race. You lose a few seconds. That's why players aren't afraid to try.",
    },
  });

  D('nefes', {
    b: {
      s: 'You have four rooms: two hard fights, a calm one and a boss. You want the boss to be the biggest moment. Where do you put the calm room?',
      o: [
        'Right before the boss',
        'At the very start, so the player can warm up',
        'After the boss, so the player can rest',
      ],
      n: [
        'Then the boss comes right after two hard fights. The player gets there tired and low on health.',
        'A rest is nice, but the boss is already over. It does nothing to make the boss feel bigger.',
      ],
      a: 'Tension drops in the calm room, so the boss that comes after it feels bigger. The player gets their health back too. If the calm room comes first, the boss is the third hard fight in a row.',
    },
    k: `Pacing is the order in which the tense and calm parts of a level come.

This room is dangerous from start to finish. As soon as the player gets past one obstacle, they have to jump over the next one, and there's no time to stop and look ahead. If you put a safe spot in between, they can rest, and they can see the next obstacle and get ready for it.

### Reading the strip

The strip under the room shows the pacing of the path. Read it from left to right:

- **Red:** There's a spike or a slime right next to the character or below it.
- **Green:** No danger nearby.

The tiles on both sides of a spike also count as red. That's why a single spike makes a red part that's longer than one tile. Leave enough room for that when you build a resting spot.

### Editing the room

- Drag a piece into the room, or tap the piece and then the room.
- You can pick up a piece that's already in the room and move it. Drop it outside to delete it.

The character moves the way you wrote it in the jumping and dash lessons. The numbers are the same for everyone.

### Try it

Play the room once before you change it. Then open up a resting spot in the middle of the long red part and play again. In which one did you have time to look at the next danger?`,
    gorev: `This room is dangerous from start to finish. The player can never stop, and after a while they get used to the spikes.

Move the pieces around. The room should start calm, and you should be able to clear it without a dash. Then build one of these two rhythms:

- **Calm, tense, calm, tense.** The rest in the middle should last at least 3 tiles. One of the tense parts should be harder than the other, with at least two dangers side by side.
- **A long calm, then one big peak.** At least 5 calm tiles, then at least three dangers side by side.`,
    hints: [
      'Look at the strip. Which spike could you remove to open up a green part in the middle?',
      'Gather the dangers into two groups. Put one spike in the first and two spikes side by side in the second.',
      'The tiles on both sides of a spike count as tense too. Leave 5 empty tiles between the two groups.',
    ],
    testler: {
      "Dash'siz geçiliyor": 'You can clear it without a dash',
      'Oda sakin başlıyor': 'The room starts calm',
      'Gerilim yükselip alçalıyor': 'The tension rises and falls',
      'Zorluk hep aynı değil': "The difficulty isn't always the same",
      'Üç gergin yer var': 'There are three tense parts',
      'Her dalga bir öncekinden uzun': 'Each wave is longer than the last',
      'Dinlenmeler yeterli': 'The rests are long enough',
      'Checkpoint son dalgadan önce': 'The checkpoint is before the last wave',
    },
    mesaj: {
      'Başlangıcın dibinde tehlike var.': "There's danger right next to the start.",
      'Yolda hiç tehlike yok.': "There's no danger on the way at all.",
      'Yolun gergin kısmı tek parça. Ya araya bir dinlenme koy ya da zirveden önce en az 5 kare sakin bırak.':
        'The tense part of the path is one piece. Put a rest in the middle, or leave at least 5 calm tiles before the peak.',
      'Tek zirve var ama küçük. En az üç tehlikeyi yan yana koy.':
        "There's a single peak, but it's small. Put at least three dangers side by side.",
      'Dinlenme sadece {0} kare.': 'Tiles in the rest: only {0}.',
      'Gergin yerlerin hepsinde tek tehlike var, oda sönük kalıyor. Birinde en az iki tehlike yan yana dursun.':
        'Every tense part has a single danger, so the room feels flat. Put at least two dangers side by side in one of them.',
      'Yolda {0} gergin yer var, 3 olmalı.': 'Tense parts on the way: {0}. There should be 3.',
      'Gergin yerler sırayla {0} kare sürüyor.': 'The tense parts last this many tiles, in order: {0}.',
      'Önce üç gergin yer gerekiyor.': 'You need three tense parts first.',
      'İlk dinlenme {0}, ikincisi {1} kare. En az 2 ve 4 olmalı.':
        'Tiles in the first rest: {0}. In the second: {1}. They should be at least 2 and 4.',
      'Odada {0} checkpoint var, 1 olmalı.': 'Checkpoints in the room: {0}. There should be 1.',
      "Karakter yolda checkpoint'e dokunmuyor.": "The character doesn't touch the checkpoint on the way.",
      "Checkpoint'ten çıkışa gidilemiyor.": "You can't reach the exit from the checkpoint.",
      'Checkpoint tehlikenin dibinde duruyor.': 'The checkpoint is right next to danger.',
      "Checkpoint'ten sonra {0} gergin yer kalıyor. Sadece sonuncusu kalmalı.":
        'Tense parts left after the checkpoint: {0}. Only the last one should be left.',
      "Checkpoint'ten sonra hiç tehlike kalmıyor.": "There's no danger left after the checkpoint.",
    },
    ozet: 'In Resident Evil, calm music plays in the save room. The player rests there, and the tension is back the moment they step outside.',
    c: [
      [
        'The loop adds up the numbers in the list. There are two 1s, so the result is 2, which means there are two tense parts.',
        [
          '4 is the number of all the parts in the list. The calm ones add 0.',
          "You only counted the first 1. There's another one at the end of the list.",
        ],
      ],
    ],
    hg: [
      'In this room, 0 is a calm tile and 1 is a dangerous one. The longest calm stretch should be 3 tiles, but the game says 4.',
    ],
    h: [
      [
        'When danger comes, what should be reset: the current counter or the best result?',
        'The `now` counter was the one that should reset when danger came. The best result was wiped, so two separate rests got added together.',
      ],
    ],
    g: [
      [
        'How many tense parts does a level have? In the list, tense parts are `1` and calm parts are `0`. `count_tense(tempo)` should return the number of `1`s in the list.',
        'You can go through the list and count. Lists also have a built-in function that counts a value.',
      ],
    ],
    s: {
      s: 'In a horror game, the tension of six rooms out of 10 goes like this: 8, 8, 9, 9, 8, 9. Testers say, "After a while I stopped being scared." You can change a single room. Which change do you try?',
      o: [
        'Lower the third room to 2',
        'Raise the last room to 10',
        'Raise the first room to 10',
        'Lower the fourth room to 8',
      ],
      n: [
        "The player has had five rooms to get used to it. They most likely won't notice the difference between 9 and 10.",
        'They get used to a higher level from the start, and the rest feels even flatter.',
        'The rooms still stay between 8 and 9. What makes the player used to it is that the tension never drops.',
      ],
      a: 'One calm room can make the next 9 feel like a 9 again. When the tension is always high, players get used to it. When it changes, they notice it again.',
    },
    kav: {
      ne: 'The order of tense and calm parts. Each one makes you feel the other more.',
      ara: 'Count how many seconds a game gives you between two fights. What do you do during that time?',
    },
    bedel: {
      kim: [
        [
          'The one who always wants action',
          'A resting spot feels empty to them. Put something to look at there: a coin, or a door in the distance.',
        ],
        [
          'The one playing against the clock',
          "They run through the empty tiles. Those who want to rest can stop and those who don't can run, as long as you don't lock a door and make them wait.",
        ],
        [
          "The one who's afraid of danger",
          'They may turn back when they see the second tense part. A checkpoint in the calm spot makes it easier to go on.',
        ],
      ],
      feda: "You gave up a room that's breathless from start to finish. For a short while in the middle, nothing happens.",
    },
    tasarim: {
      fikir: `Calm parts make the tense parts feel stronger. If there's danger all the time, most players get used to it after a while.

Start a level calm, then raise the tension, give a little rest, and raise it again. Put checkpoints, coins and new things in the calm parts.`,
      kaynak: [['The Level Design Book, "Pacing"', 'https://book.leveldesignbook.com/process/preproduction/pacing']],
    },
    zor: {
      title: 'Three waves',
      gorev: `This time the room should have **three tense parts**. Each one should be **longer** than the one before. Length means how many tiles the red piece on the strip lasts.

- The room should start with at least 2 calm tiles, and you should be able to clear it **without a dash**.
- There should be a rest of at least **2 tiles** between the first two tense parts, and at least **4 tiles** before the last one.
- There should be a **checkpoint** on the path in the last rest. A player who starts from there should only have to get past the last tense part.

Calm or tense pieces that are one tile wide don't count. The test reads the same strip you see.`,
      hints: [
        'How many tiles does one spike make tense? What about two or three spikes side by side? Add them up together with the rests.',
        "The total doesn't fit in the width of the room. Make the path longer: when the character reaches the end of the room, it can turn back.",
        'Go right on the lower floor and left on the upper one. Keep the last wave upstairs. Is there enough room above your head to jump on the upper floor?',
      ],
      ozet: 'Many games have a save point right before the boss room. If you lose, you replay the last fight and not the whole level.',
    },
  });

  D('izle', {
    b: {
      s: "A friend is stuck in a room you made. They've been jumping at the same wall for two minutes. You know the way. What do you do to find out why they're stuck?",
      o: ['Stay quiet and watch', 'Give them a small hint', 'Tell them the room is easy'],
      n: [
        "With the hint, they'll get past it. But you won't be there with someone who downloads the game, and now you don't know what they'd have done.",
        "They'll feel bad and stop playing naturally. You still won't find out why they got stuck.",
      ],
      a: "If you help, they clear the room, but you don't find out why they were stuck. If they get too frustrated, end the test, but write down where they stopped first.",
    },
    k: `A playtest is having someone else play your game while you watch. You made the room, so you know where the path is. Watching is the only way to see where someone looks when they see it for the first time.

Five players tried this room. They all have the same character and they're all seeing the room for the first time, but each one pays attention to something different. They aren't real people. They're players written for this lesson.

### Watching and answering

Tap a number to watch that player. Give your answers with the buttons on the screen, and they're written into the code:

- [[STUCK_X]]: the column where players get stuck.
- [[SAW]]: what you saw on the screen.
- [[WHY]]: what you think the reason is.
- [[GUESS]]: how many players will make it after you change the room.

### What you saw and what you guessed

You can see on the screen that a player jumped twice in the same place. You can't see why they jumped there. That part is your guess. If you write the two down separately, you still have what you saw when your guess turns out wrong.

When you look for the reason, compare the ones who got stuck with the one who made it. In the same room, with the same character, what did they do differently?

### Changing one thing

Change one piece at a time, then watch the same players again. If you change two pieces at once, you can't know which one changed the result.`,
    gorev: `This room is easy to clear, and the check says so too. But most of the players couldn't get out.

Watch all five. Don't change the room yet.

- Mark **the place where most of them get stuck**.
- Pick **what you saw**.`,
    hints: [
      'Watch every player to the end. Which corner do they spend a long time in?',
      "What you saw is something anyone watching the video would describe the same way. \"They didn't like it\" isn't like that, that's what you thought.",
      'How many times do the players jump in the same place? Put the mark there, then pick the answer that only describes what you saw.',
    ],
    steps: [
      {
        baslik: 'What did you see?',
        gorev: `This room is easy to clear, and the check says so too. But most of the players couldn't get out.

Watch all five. Don't change the room yet.

- Mark **the place where most of them get stuck**.
- Pick **what you saw**.`,
        hints: [
          'Watch every player to the end. Which corner do they spend a long time in?',
          "What you saw is something anyone watching the video would describe the same way. \"They didn't like it\" isn't like that, that's what you thought.",
          'How many times do the players jump in the same place? Put the mark there, then pick the answer that only describes what you saw.',
        ],
      },
      {
        baslik: 'Why?',
        gorev: `Now find the reason. A player can get stuck for three reasons:

- **They didn't see it:** there's a way, but they didn't notice it.
- **They didn't understand it:** they saw it, but couldn't tell what it was for.
- **They couldn't do it:** they knew what to do, but couldn't pull it off.

Player 3 got out. What did they do differently from the others?`,
        hints: [
          'Watch player 3 again, then watch player 1. Which one goes left?',
          'Did the other four players ever go near the spring?',
          'Which side of the start is the spring on? Which way do most of the players go?',
        ],
      },
      {
        baslik: 'Change one thing',
        gorev: `Change **only one piece** in the room: move it, add it or delete it. Then guess how many of the same five players will make it, and watch.

- At least **4 players** should make it.
- The start and the exit should stay where they are.

It's fine if your guess is wrong.`,
        hints: [
          'Which way is the player looking? The help should be on that side.',
          'You can move the spring, put a coin next to the spring, or add a step.',
          'The player should see the spring the moment they get stuck at the wall. Look for a good spot for that near the wall.',
        ],
      },
    ],
    testler: {
      'Tek bir parça değişti': 'Only one piece changed',
      'Önce tahmin ettin': 'You guessed first',
      'En az 4 oyuncu geçiyor': 'At least 4 players make it',
      'Takıldıkları yer işaretli': 'The place they get stuck is marked',
      'Gördüğünü seçtin': 'You picked what you saw',
      'Sebep gördüklerine uyuyor': 'The reason fits what you saw',
      'Beşi de geçiyor': 'All five make it',
      'Hiç kimse ölmüyor': 'Nobody dies',
    },
    mesaj: {
      'Başlangıç ya da çıkış yer değiştirmiş.': 'The start or the exit has moved.',
      'Oda hâlâ ilk halinde.': 'The room is still the way it was.',
      'Birden çok şey değişti. Oyuncular geçerse hangisi sayesinde geçtiğini bilemezsin. "Geri al" ile dön.':
        'More than one thing changed. If the players make it, you won\'t know which change did it. Go back with "Undo".',
      'Oyuncuları izlemeden önce kaçının geçeceğini tahmin et.':
        'Guess how many players will make it before you watch them.',
      'Beş oyuncudan {0} tanesi geçti.': 'Out of five players, {0} made it.',
      'Kimse geçemedi.': 'Nobody made it.',
      'Yeni kayıtları izle, bu sefer nerede kalıyorlar?':
        'Watch the new recordings. Where do they get stuck this time?',
      'Beş oyuncudan {0} tanesi geçti. Yeni kayıtları izle, bu sefer nerede kalıyorlar?':
        'Out of five players, {0} made it. Watch the new recordings. Where do they get stuck this time?',
      'Kimse geçemedi. Yeni kayıtları izle, bu sefer nerede kalıyorlar?':
        'Nobody made it. Watch the new recordings. Where do they get stuck this time?',
      'Oyuncular en uzun orada kalmıyor. 2. ve 4. oyuncuya bir daha bak.':
        "That's not where the players spend the most time. Look at players 2 and 4 again.",
      'Henüz bir yer işaretlemedin.': "You haven't marked a place yet.",
      'Henüz bir cevap seçmedin.': "You haven't picked an answer yet.",
      'Zor olduğunu nereden biliyorsun? O bir yorum. Ekranda ne yaptıklarını seç.':
        "How do you know it was hard? That's an opinion. Pick what they did on the screen.",
      'Oyuncuların ne hissettiği ekranda görünmüyor. Ne yaptıklarını seç.':
        "You can't see on the screen what the players feel. Pick what they did.",
      'Cevabı ekrandaki düğmelerden seç.': 'Pick your answer with the buttons on the screen.',
      'Henüz bir sebep seçmedin.': "You haven't picked a reason yet.",
      'Yayı görüp de basmasalardı öyle derdik. Dört oyuncu yaya hiç yaklaşmadı.':
        "We'd say that if they'd seen the spring and hadn't stepped on it. Four of the players never went near it.",
      '3. oyuncunun karakteri de aynı ve o ilk denemede çıktı. Zor bir hareket yok.':
        "Player 3 has the same character and got out on the first try. There's no hard move here.",
      'Oyuncular en uzun orada kalmıyor. 1. ve 5. oyuncuya bir daha bak.':
        "That's not where the players spend the most time. Look at players 1 and 5 again.",
      'Zor olduğu bir yorum. Ekranda ne yaptıklarını seç.':
        'That it was hard is an opinion. Pick what they did on the screen.',
      'Ne hissettikleri ekranda görünmüyor. Ne yaptıklarını seç.':
        "You can't see on the screen what they feel. Pick what they did.",
      'Hiçbiri yayın yanına gitmedi. Görmediği şeyi anlayıp anlamadığını bilemezsin.':
        "None of them went near the spring. You can't know whether they'd understand something they never saw.",
      'Karakterleri çıkışa gidebiliyor, kontrol odanın rahat geçildiğini söylüyor. Hareketi denemediler bile.':
        'Their character can reach the exit, and the check says the room is easy to clear. They never even tried the move.',
      'Birden çok şey değişti. "Geri al" ile dön.': 'More than one thing changed. Go back with "Undo".',
      'Beş oyuncudan {0} tanesi geçti. Geçemeyen nerede kalıyor?':
        'Out of five players, {0} made it. Where do the others get stuck?',
      'Kimse geçemedi. Geçemeyen nerede kalıyor?': 'Nobody made it. Where do they get stuck?',
      '{0}. oyuncu dikende öldü.': 'Killed by the spikes: player {0}.',
      '{0}. ve {1}. oyuncu dikende öldü.': 'Killed by the spikes: players {0} and {1}.',
      '{0}. ve {1}. ve {2}. oyuncu dikende öldü.': 'Killed by the spikes: players {0}, {1} and {2}.',
      '{0}. ve {1}. ve {2}. ve {3}. oyuncu dikende öldü.': 'Killed by the spikes: players {0}, {1}, {2} and {3}.',
      '{0}. ve {1}. ve {2}. ve {3}. ve {4}. oyuncu dikende öldü.':
        'Killed by the spikes: players {0}, {1}, {2}, {3} and {4}.',
      'LEVEL bozulmuş. "Baştan" ile ilk haline dönebilirsin.':
        'LEVEL is broken. Use "Start over" to go back to how it was.',
      'const {0} satırı bozulmuş. "Baştan" ile ilk haline dönebilirsin.':
        'The const {0} line is broken. Use "Start over" to go back to how it was.',
      'const {0} satırı bozulmuş. Yardım\'daki "Baştan" ile ilk haline dönebilirsin.':
        'The const {0} line is broken. Use "Start over" under Help to go back to how it was.',
      'Duvarın dibinde zıplayıp durdular': 'They kept jumping at the wall',
      'Oda onlara zor geldi': 'The room was hard for them',
      'Yayı beğenmediler': "They didn't like the spring",
      'Göremediler': "They didn't see it",
      'Anlamadılar': "They didn't understand it",
      'Yapamadılar': "They couldn't do it",
    },
    ozet: 'While making its games, Valve has people play them every week and watches. Then it changes the spots where they get stuck.',
    c: [
      [
        '`count(9)` counts how many 9s are in the list. Three players got stuck in the same place.',
        [
          "9 is the number you're looking for. `count` gives how many times it appears.",
          'There are 4 players, but one got stuck somewhere else, in column 4.',
        ],
      ],
    ],
    hg: ['The time limit is 10 seconds. Two of the three players finished before that, but the code counts one.'],
    h: [
      [
        'The limit is 10 seconds. Does a player who finishes in 4 seconds count as having made it?',
        'Players whose time is under the limit should have counted. The comparison was the wrong way round, so only the one who took 14 seconds did.',
      ],
    ],
    g: [
      [
        'If most of the players get stuck in the same place, the room needs fixing. `needs_fix(stuck, players)` should return `true` if more than half of the players got stuck.',
        "Exactly half isn't enough. Dividing whole numbers drops the fraction, so watch out for that when you work out half of 5 players.",
      ],
    ],
    s: {
      s: 'Five friends played your game, and three of them walked past the key without seeing it. Afterward they all said, "It was nice, I had no trouble." You moved the key. Who do you test with to find out whether a first-time player notices it now?',
      o: [
        "Five people who've never seen the game",
        "The same five people, they'll tell you the difference",
        'The three people who missed the key',
        'Nobody, they had no trouble anyway',
      ],
      n: [
        'They know the room now. They already know what to look for.',
        "They've played the room once, so they can't see it through a first-time player's eyes.",
        'They may just be polite. You saw three people miss the key.',
      ],
      a: 'A person can only see a room for the first time once, so you need new players. Listen to what they say, but look at what they do too: three people who said they had no trouble had missed the key.',
    },
    kav: {
      ne: 'Having someone else play your game while you watch quietly. First you write down what you saw, then you think about why.',
      ara: 'When a friend is playing a game, stay quiet for two minutes. Where do they stop and look around?',
    },
    bedel: {
      kim: [
        [
          'The one who already saw the way',
          'The new sign may feel like too much to them. Before making the sign bigger, try opening up the path itself.',
        ],
        [
          'The one who loves to explore',
          "If everything is pointed out, there's nothing left to find. Show the main path and keep the secret place secret.",
        ],
        [
          'You, who built the room',
          "If a detail you love confuses players, it's hard to take it out. Save it for another room.",
        ],
      ],
      feda: 'You gave up the room you had in your head. Some of your time went into watching, too.',
    },
    tasarim: {
      fikir: `It wasn't enough that the room could be cleared. If the player doesn't see the way, there is no way for them.

We wrote these five players. Real people do more surprising things. Now it's your turn:

- Give your game to a friend. Tell them, "We're testing the game, not you."
- **Stay quiet for two minutes.** Don't help and don't explain.
- Write down what they do. Think about why later.
- If a few people get stuck in the same place, change one thing there and have someone new play it.

Find someone new each time. A person who has cleared the room once already knows the way.`,
      kaynak: [
        ['The Level Design Book, "Playtesting"', 'https://book.leveldesignbook.com/process/blockout/playtesting'],
        [
          'Vin St. John, "Five Tips for Better Playtesting"',
          'https://www.gamedeveloper.com/design/best-practices-five-tips-for-better-playtesting',
        ],
      ],
    },
    zor: {
      title: 'Nobody dies',
      gorev: `A new room, the same five players. This time nobody gets out, and two of them die on the spikes.

Watch the recordings first, then answer:

- [[STUCK_X]]: mark the place where they spend the most time.
- [[SAW]]: pick what you saw.
- [[WHY]]: pick the reason.

Then change **a single piece** in the room: move it, add it or delete it. Use [[GUESS]] to guess how many will make it.

- **All five players** should make it.
- **Nobody should die.**
- The start and the exit should stay where they are.`,
      hints: [
        'The exit is on the left this time. Where do the players run, and which side is the spring on?',
        'What happens if you move the spring to the foot of the wall? Watch the recordings. They make it, but what do they do on the way there?',
        "Can you get up without passing the spikes? Look at what's missing to reach the platform in the middle.",
      ],
      ozet: "It's common for a new problem to show up in one place while you're fixing another. That's why teams have the game played again after every change.",
    },
  });

  D('egri', {
    yazi: { '# ORDER[0] ilk oda': '# ORDER[0] is the first room' },
    b: {
      s: 'You have three levels. Players die 2 times on average in A, 7 in B and 4 in C. The dash is taught in B, and you need the dash to clear C too. What order do you put them in?',
      o: [
        'A, B, C, and I make the start of B easier',
        'A, C, B, so the numbers go up smoothly',
        'B, A, C, so the hard part is over early',
      ],
      n: [
        "The numbers go up 2, 4, 7, but players who get to C haven't learned the dash yet.",
        'Players start with a level where they die 7 times on average. They may quit before they get used to the game.',
      ],
      a: "Going by the numbers, A, C, B looks right. But players who got to C wouldn't know the dash. The order depends on the difficulty and also on what the player has learned so far.",
    },
    k: `A difficulty curve is how the difficulty changes over the course of a game.

Players get better as they play. A room that's hard at the start feels easier five rooms later. So how hard a room feels also depends on where it is in the order.

### The players in this lesson

There are ten rooms and 24 virtual players here. The players go through the rooms in your order and jump a little better with every try. Anyone who dies 6 times in the same room quits and never sees the rooms after it.

These numbers don't come from real people. They're for comparing one order with another.

### Reading the bars

Each bar shows how many times a player dies in that room on average. An orange bar means a hard room. To swap two rooms, tap one and then the other.

After a change, look at two things: how many players got to the end, and how did the bars change? When you move a room later, players get there with more tries behind them, so its bar can get shorter too.

### In your own game

When you move a hard room in your own game, also check whether the move it needs has been taught before it.`,
    gorev: `In this order, nobody gets past the first room. Move the rooms around:

- At least **22 players** should get to the end.
- The **hardest room** shouldn't be one of the first three.
- Two hard rooms **shouldn't come back to back**. Only the very last two rooms can both be hard.
- There should be a hard room among the **last three**.

An orange bar means a hard room.`,
    hints: [
      'Which rooms have no gap, or a narrow one? Put those at the start.',
      'Rooms D, F and H are hard. Put an easy room between them so the player can rest a little.',
      'Line up the easy rooms first. Then place the hard ones between them one at a time, and save one for the last three.',
    ],
    steps: [
      {
        baslik: 'Put them in order',
        gorev: `In this order, nobody gets past the first room. Move the rooms around:

- At least **22 players** should get to the end.
- The **hardest room** shouldn't be one of the first three.
- Two hard rooms **shouldn't come back to back**. Only the very last two rooms can both be hard.
- There should be a hard room among the **last three**.

An orange bar means a hard room.`,
        hints: [
          'Which rooms have no gap, or a narrow one? Put those at the start.',
          'Rooms D, F and H are hard. Put an easy room between them so the player can rest a little.',
          'Line up the easy rooms first. Then place the hard ones between them one at a time, and save one for the last three.',
        ],
      },
      {
        baslik: 'The unfair room',
        gorev: `One of the rooms looks hard but is actually **unfair**. No matter how good players are, they die on the first try, because they can't see what kills them.

When you tap a room, the text below shows how many people cleared it on the first try. Find the unfair room and **take it out**. That can leave two hard rooms side by side, so check your order again.`,
        hints: [
          "Which room can't players clear on the first try, even at the very end?",
          'Move the rooms around and watch. Hard rooms get easier when they go to the end. The unfair room is the same everywhere.',
          "Put a room at the start, then at the end, and compare its percentage. If the number never changes, the player's skill is no use in that room.",
        ],
      },
    ],
    testler: {
      'Haksız oda çıktı': 'The unfair room is out',
      'En az 22 oyuncu bitiriyor': 'At least 22 players finish',
      'En zor oda başta değil': "The hardest room isn't at the start",
      'Zor odalar arka arkaya gelmiyor': "Hard rooms don't come back to back",
      'Son üç odada zor bir oda var': "There's a hard room in the last three",
      '24 oyuncunun hepsi bitiriyor': 'All 24 players finish',
      'Son oda en zoru': 'The last room is the hardest',
      'İlk oda kolay': 'The first room is easy',
      'En az iki zor oda var': 'There are at least two hard rooms',
      'Zor odalar sonda da ayrı': 'Hard rooms are apart at the end too',
    },
    mesaj: {
      'Henüz bir oda çıkarmadın.': "You haven't taken a room out yet.",
      '{0} odasını ilk denemede geçebilen oyuncular var. Zor olabilir ama haksız değil.':
        "Some players can clear room {0} on the first try. It may be hard, but it isn't unfair.",
      'I hâlâ sırada duruyor.': 'I is still in the order.',
      '{0} oyuncu bitirdi. En çok {1} odasında bıraktılar.':
        'Players who finished: {0}. Most of the others quit in room {1}.',
      'En zor oda {0}, ama ilk üç odanın içinde. Oyuncu daha yeni alışıyor.':
        "The hardest room is {0}, but it's one of the first three. The player is still getting used to the game.",
      '{0} ile {1} arka arkaya, ikisi de zor. Araya kolay bir oda koy.':
        '{0} and {1} come back to back, and both are hard. Put an easy room between them.',
      'Oyuncu ustalaştı ama son odalar bunu hiç sınamıyor.':
        'The player has gotten good, but the last rooms never test that.',
      'Son oda {0}, ortalama {1} ölüm. {2} odasında ise {3} ölüm var.':
        'The last room is {0}, with {1} deaths on average. Room {2} has {3}.',
      'İlk oda {0}, orada ortalama {1} ölüm var.': 'The first room is {0}, with {1} deaths on average.',
      'Yolda {0} zor oda var, en az 2 olmalı.': 'Hard rooms on the way: {0}. There should be at least 2.',
      'Yolda hiç zor oda yok, en az 2 olmalı.': 'There are no hard rooms on the way. There should be at least 2.',
      '{0} ile {1} arka arkaya, ikisi de zor.': '{0} and {1} come back to back, and both are hard.',
      'ORDER içinde A ile J arası harfler olmalı.': 'ORDER should contain letters from A to J.',
    },
    ozet: 'In Super Mario games, the castle level comes at the end of the world. The first level of the next world is easy again.',
    c: [
      [
        "The biggest number is 2. `find` gives its position, and since counting starts at 0, that's 3.",
        [
          "It's fourth in line, but the first element is number 0.",
          'The two lines are swapped. The biggest value is printed first, then its position.',
        ],
      ],
    ],
    hg: ["24 players died 36 times in this room. That's 1.5 deaths each, but the table says 1."],
    h: [
      [
        'What is 36 / 24 really? Look at the type of the two numbers being divided.',
        'Dividing two whole numbers drops the fraction. Turn one of them into a `float` and you get 1.5.',
      ],
    ],
    g: [
      [
        'If nobody can clear a room on the first try, it may be unfair. `is_unfair(first_try)` should return `true` if the number of players who cleared it on the first try is 0.',
        'If even one player cleared it, the result is `false`. A comparison already gives you `true` or `false`.',
      ],
    ],
    s: {
      s: 'Average deaths per level: 1, 2, 9, 3, 4, 5. 40% of players quit at level 3. That level teaches the double jump, and the ones after it use it too. What do you try first?',
      o: [
        'Teach the double jump in an easy room first',
        'Move level 3 to the very end',
        'Make levels 4, 5 and 6 harder',
        'Double the reward for level 3',
      ],
      n: [
        "Players who get to level 4 wouldn't know the double jump, and they'd get stuck there.",
        'The ones who quit at level 3 never see those levels.',
        'The reward goes to those who finish the level. Someone who quits never gets to it.',
      ],
      a: "Level 3 can't move, because everything after it depends on that jump. So you soften the level: teach the jump in a comfortable spot first and put the hard part after it.",
    },
    kav: {
      ne: 'How the difficulty changes over the course of a game. In most games it rises in waves, with dips in between.',
      ara: 'Look at the level after a boss. Is it easier than the boss? How many levels later does the difficulty rise again?',
    },
    bedel: {
      kim: [
        [
          "The one who's mastered the genre",
          "The first rooms may put them to sleep. You could add an optional coin that's hard to get to the easy rooms.",
        ],
        [
          'The one who learns slowly',
          "The players we wrote all learn at the same speed, and this one doesn't. They may want one more easy room before the hard one.",
        ],
        [
          'The one who judges the game by its first five minutes',
          'An easy start can seem ordinary to them. Keep the first rooms easy, but show something interesting too.',
        ],
      ],
      feda: 'You gave up putting your most impressive room up front. Players who quit partway will never see it.',
    },
    tasarim: {
      fikir: `With the same rooms, you made a game nobody could finish and a game everybody could. All you changed was the order.

- Build the difficulty in waves: go up, come down a little, then go higher.
- In the first room, the player is also learning the buttons. A spot that's easy for you is hard for them.
- A hard room tests the player's hands, and they get through it with practice. An unfair room has to be memorized. Take it out, or make the danger visible.

The players here all learn at the same speed. Real people don't, so try your order with them too.`,
      kaynak: [
        [
          'Jon Brown, "Difficulty Curves Start At Their Peak"',
          'https://www.gamedeveloper.com/design/difficulty-curves-start-at-their-peak',
        ],
        ['The Level Design Book, "Pacing"', 'https://book.leveldesignbook.com/process/preproduction/pacing'],
        ['Jesper Juul, "Fear of Failing?"', 'https://www.jesperjuul.net/text/fearoffailing/'],
      ],
    },
    zor: {
      title: 'Saving it for the finale',
      gorev: `The unfair room is out, and nine rooms are left. Now save the game's hardest moment for **the end**, but don't lose anyone.

- **All 24 players** should finish.
- The **last room** should be the hardest. No other room should have more deaths.
- The **first room** should be easy, with no more than 0.6 deaths on average.
- There should be at least **two** hard rooms on the way. Those are the orange bars. Two hard rooms should **never come back to back**, not even at the very end.

The lesson's other goals should hold too. Keep room I out.`,
      hints: [
        'Players get better as they die. When you move a hard room to the end, its bar gets shorter. Which room stays tall even at the end?',
        'The candidates for the last room are D, F and H. Put one in the finale, and look for spots where the other two get shorter bars.',
        'When a hard room moves toward the middle, it may stop being orange. What should players warm up with before it?',
      ],
      ozet: 'In Mega Man games, the player picks the order of the levels. The same level feels easy or hard depending on which ones you beat first.',
    },
  });

  D('boss-l', {
    k: `Drag a piece into the room, or tap the piece and then the room. You can pick up a piece that's already in the room and move it. Drop it outside to delete it.

Everyone has the same character in this chapter. It moves the way you wrote it in the jumping and dash lessons, with the same numbers.

The buttons at the top switch between rooms. "Play" starts from the selected room, and clearing it opens the next one.

A door opens when you pick up the key. If you touch a checkpoint, you start from there when you fall.`,
    gorev: `You have three empty rooms. Build all three around the **dash**, each a little harder than the last.

- **Teach:** you can only clear it with a dash. A player who falls doesn't die and can climb back out.
- **Test:** it still needs a dash, but there are spikes under the path.
- **Twist:** a dash isn't enough by itself. It has to be used together with a spring or a key.

No room should have a place where the player gets stuck.`,
    hints: [
      'For the first room, remember the one you built in "Teach without text".',
      'Put a pit 6 tiles wide with spikes in the second room.',
      "In the third room, put the exit more than 4 tiles up so you can't get there without a spring. Put the spring on the other side of the pit.",
    ],
    testler: {
      "Öğret: sadece dash'le geçiliyor": 'Teach: you can only clear it with a dash',
      'Öğret: düşen ölmüyor': "Teach: falling doesn't kill you",
      'Sına: dash gerekiyor': 'Test: it needs a dash',
      'Sına: yolun altında diken var': 'Test: there are spikes under the path',
      'Şaşırt: dash gerekiyor': 'Twist: it needs a dash',
      'Şaşırt: dash tek başına yetmiyor': "Twist: a dash isn't enough by itself",
      "Şaşırt: anahtar dash'le alınıyor": 'Twist: you need a dash to get the key',
      'Hiçbir odada kapana kısılınmıyor': "You can't get trapped in any room",
    },
    mesaj: {
      'İlk odada öldüren bir şey var.': 'Something in the first room kills you.',
      'İkinci odada yanlış yapmanın bedeli yok.': 'A mistake in the second room costs nothing.',
      'Üçüncü odada yay da anahtar da yok.': 'The third room has no spring and no key.',
      'Yayı ve anahtarı kaldırınca da geçiliyor. Demek ki onlara gerek yok.':
        "You can still clear it without the spring and the key, so they aren't needed.",
      'Anahtara dash atmadan ulaşılıyor. Anahtarı dash gereken bir yere koy ki ikisi birlikte kullanılsın.':
        'You can reach the key without a dash. Put it somewhere that needs one, so the two are used together.',
      '{0}. odada kırmızı karelere düşen çıkışa dönemiyor.':
        "In room {0}, if you fall onto the red tiles, you can't get back to the exit.",
    },
    ozet: 'Levels in Super Mario 3D Land take a single idea: they introduce it, develop it, add a twist, and have you use it one last time at the end.',
    plan: [
      'Dash and spring: cross the pit first, then go up with the spring. A player who dashes before seeing the spring falls into the pit.',
      'Dash and key: the key is across the pit and the door is behind the start. The player uses the dash on the way back too.',
      'Spring and air dash: go up with the spring, then dash sideways at the top. On the first try, players dash too early.',
    ],
    planSoru: [
      'What will you combine the dash with in the twist room?',
      "What's the first thing a player will get wrong in that room?",
    ],
    boss: 'Level Keeper',
    adlar: ['Teach', 'Test', 'Twist'],
    bedel: {
      kim: [
        [
          "The one who doesn't like the dash",
          'They do nothing else for three rooms. When rooms come back to back, shift the focus a little.',
        ],
        [
          'The one who always wants something new',
          "If they don't see a new mechanic, they may think they aren't getting anywhere. That's where the spring or the key in the third room helps.",
        ],
        [
          'The one who gets stuck in the first room',
          "They never see the other two. Have someone play the teaching room to check that it really doesn't punish mistakes.",
        ],
      ],
      feda: 'You gave up three separate ideas and spent all three rooms on a single move.',
    },
    tasarim: {
      fikir: `All three rooms use the same move, but you do something different with it in each one. That's why the player doesn't get bored.

Before you add a new mechanic to your game, look at the one you have. Did you teach it, test it and give it a twist? If something is missing, finish that first.`,
      kaynak: [
        [
          'Interview with the director of Super Mario 3D Land',
          'https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director',
        ],
        ['The Level Design Book, "Pacing"', 'https://book.leveldesignbook.com/process/preproduction/pacing'],
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
