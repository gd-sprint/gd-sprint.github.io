/* lessons_basics.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('paralar', {
    nasil: [
      'This makes a variable called [[arrows]]. You start with 3 arrows.',
      'When the game starts, the lines inside [[_ready]] run in order. On the first line you find a bundle of arrows, so the [[arrow_found]] function below runs.',
      '[[+=]] adds to the number you already have. You had 3 arrows, now you have 5.',
      'The second bundle. The same function runs again, and 5 arrows become 7.',
      'It prints 7. The arrows from both bundles were counted.',
    ],
    yazi: { '# var: sonradan değişebilir': '# var: can change later', '# üstüne 5 ekle': '# add 5 to it' },
    b: {
      s: "You picked up three coins worth 10 points each. But the screen still says 10! The game runs this line for every coin. What's wrong?",
      o: ['Every coin sets the score to 10 again', 'The game only counts the first coin', 'Three coins count as one'],
      n: [
        'The line runs for all three coins. Look at what happens to the old score on the second one.',
        'The game runs the line separately for each coin. The same thing happens all three times.',
      ],
      a: "[[score = 10]] doesn't add to the score, it sets the score to 10. However many coins you take, the result is 10. To add, use [[+=]].",
    },
    k: `A variable is a value the game remembers. It can change while you play. Score, health and the number of bullets are all variables.

In this lesson, [[score]] holds the score. The line [[var score = 0]] creates it and starts it at 0. The [[const]] you used in an earlier lesson is for values that stay the same for the whole game.

A function is a piece of code with a name. When you pick up a coin, the game calls the function [[coin_collected]], which means it runs the lines inside. That's where you'll raise the score. To raise it, use [[+=]]:

~~~
score += 5    # raise the score by 5
~~~

If the score is 20, it's 25 after this line. Anything after [[#]] is a note, and the computer doesn't read it.

### Try it

[[score = 5]] and [[score += 5]] give the same result on the first coin: the score is 5 either way. The difference shows on the second coin. The first one stays at 5, the second one goes to 10. So don't stop testing after a single coin.`,
    gorev: `You're picking up coins, but the score stays at 0. That's because the function [[coin_collected]] is empty. [[pass]] means "nothing here yet". Delete it and write your own line there.

Make each coin worth 10 points. Then pick up all three coins. If the top left says 30, you've got it.`,
    hints: [
      "Which function runs when you pick up a coin? That's the only one you'll change.",
      'Delete the [[pass]] line. In its place, write the line that raises the score. Keep the tab at the start.',
      'Write this: [[score += 10]]',
    ],
    testler: {
      'Bir para 10 puan': 'One coin gives 10 points',
      'Üç para 30 puan': 'Three coins give 30 points',
      '2 para 30 puan': '2 coins give 30 points',
      '3 para 60 puan': '3 coins give 60 points',
      '5 para 150 puan': '5 coins give 150 points',
      'Bir düşman 50 puan': 'One enemy gives 50 points',
      'İki düşman 100 puan': 'Two enemies give 100 points',
      'Bir diken: 2 can': 'One spike: 2 health',
      'İki diken: 1 can': 'Two spikes: 1 health',
      'Altın 25': 'Gold is 25',
      'Anahtar 1': 'Keys: 1',
    },
    mesaj: {
      'Bir paradan sonra puan 10 olmalı, şu an {0}': "After one coin the score should be 10. It's {0}",
      'Üç paradan sonra puan 30 olmalı, şu an {0}. = yerine += yazdığından emin ol.':
        "After three coins the score should be 30. It's {0}. Make sure you wrote += and not =.",
      '{0} para topladım, puan {1} oldu. {2} olmalıydı.':
        'I picked up {0} coins and the score was {1}. It should be {2}.',
    },
    ozet: "Health, bullets, gold and time are all variables. When you see a number change on the screen, there's a variable behind it.",
    c: [
      [
        '10 is added to 5 twice: 15, then 25.',
        ['The score starts at 5, not 0.', "`+=` doesn't erase the old score, it adds to it."],
      ],
      [
        "`print` only shows the value, it doesn't change it. The line that subtracts runs once, so both lines say 7.",
        [
          'Nothing is subtracted again before the second `print` line.',
          'The subtraction happens before the first `print` line.',
        ],
      ],
    ],
    hg: [
      'Each coin is worth 10 points. You collected two, but your score is still 10.',
      'Stepping on a spike should cost you one health. In this game, it gives you one instead.',
    ],
    h: [
      [
        '`coins` runs twice. What happens to the old score the second time?',
        '`=` erased the old score and wrote 10 in its place. `+=` adds to the old score.',
      ],
      [
        'Which line changes the health? Look at the sign there.',
        'The spike raised the health by 1. To lower it you write `-=`, and the health goes from 3 to 2.',
      ],
    ],
    g: [
      [
        'When an enemy dies, `score` should go up by 50.',
        'After two enemies the score should be 100. Which sign keeps the old score?',
      ],
      [
        'When the player steps on a spike, `health` should go down by 1.',
        'Health starts at 3. After two spikes, 1 should be left.',
      ],
      ['The chest should give both 25 gold and 1 key.', 'The gold line is ready. Add a similar line for the key.'],
    ],
    zor: {
      title: 'Coins that grow in value',
      gorev: `Make each coin worth **10 points more** than the one before it. The first coin gives 10, the second 20, the third 30.

After all three coins, the top left should say **60**.`,
      hints: [
        'The game has to remember one more thing. How does it remember the score?',
        'Create a new variable: how many points is the next coin worth? This number should grow with every coin too.',
        'If you raise the number first and add it to the score after that, how much does the first coin give? Pick the starting number with that in mind.',
      ],
      ozet: "In Subway Surfers, your score multiplier grows as you complete missions. When the same action keeps paying more, players don't want to stop.",
    },
  });

  D('yerde', {
    nasil: [
      'The player has 3 health and a potion in the bag. [[true]] means "yes".',
      'First question: is health below 5? Yes. So the code moves on to the line below, one tab in.',
      'The second question sits inside the first: is there a potion? The code only gets here if the first answer is yes.',
      "This line is two tabs in, so it's inside both questions. Without the potion, it would be skipped.",
      'This line is outside both [[if]] lines. It runs whatever the answers are.',
    ],
    yazi: {
      'oyun bitti': 'game over',
      "# if'in içinde": '# inside the if',
      '# yere basıyorsa doğru': '# true when on the ground',
      '"devam"': '"still playing"',
      'kapı açıldı': 'door opened',
      'kılıç al': 'buy sword',
      'devam': 'still playing',
    },
    b: {
      s: 'You tapped the jump key over and over. The character went all the way up to the ceiling without ever landing! What should the code have asked before the jump?',
      o: ['Is the character on the ground?', 'Was the key really pressed?', 'How far away is the ceiling?'],
      n: [
        "It already asks that. It's exactly what [[is_action_just_pressed]] does, and the answer is yes every time you press.",
        'With a higher ceiling, the character would just go higher. It would still jump in the air.',
      ],
      a: '[[if]] works like the word "if" in English. This code only asks whether the key was pressed. You can press it in the air too, and then the character jumps again.',
    },
    k: `[[if]] runs the lines below it only when the condition is true. A condition is a question with a yes or no answer.

Say you want the game to end when health reaches 0. The code looks at the health first, then decides:

~~~
if health == 0:
    print("game over")
~~~

If health is 0, "game over" appears on the screen. If health is 3, the [[print]] line is skipped and the code carries on below.

### Watch out for these

- [[==]] asks whether two values are equal.
- An [[if]] line ends with [[:]].
- The line that depends on the condition is **indented by one more tab**. That space is how Godot knows which lines belong to the condition.

### A ready-made question

Godot has ready-made functions that answer yes or no. [[is_on_floor()]] is one of them. It's true when the character is on the ground and false in the air. You can check it with [[if]].

### Try it

When your code is done, try the key once on the ground and once in the air. If you only try it on the ground, you won't notice a jump in the air.`,
    gorev: `The character should only jump from the ground. Pressing the key in the air should do nothing.

To try it, jump and keep tapping the key. If there's no second jump, you've got it. To indent a line, use the ⇥ key above the editor.`,
    hints: [
      'The code already checks the key. It needs to ask one more thing before the jump. What is it?',
      'The question is [[if is_on_floor():]]. The jump line goes below it, one tab further in.',
      'Below the key line, write [[if is_on_floor():]] indented by two tabs. Below that, put [[velocity.y = -560]] indented by three tabs.',
    ],
    testler: {
      'Yerdeyken zıplıyor': 'Jumps from the ground',
      'Havadayken bir daha zıplamıyor': "Doesn't jump again in the air",
      'Zıpladıktan sonra havada basınca çakılıyor': 'Pressing in the air after a jump slams down',
      'Düşerken basınca da çakılıyor': 'Pressing while falling slams down too',
      'Tuşa basmadan çakılmıyor': 'No slam without a key press',
      'İlk atış mermiyi 0 yapar': 'The first shot takes the bullets to 0',
      'Mermi eksiye düşmez': "Bullets don't go below 0",
      'Anahtar yokken kapalı': 'Closed without a key',
      'Anahtar varken açık': 'Open with a key',
      'İlk iksir 100 yapar': 'The first potion takes health to 100',
      'İkinci iksir boşa gider': 'The second potion does nothing',
    },
    mesaj: {
      "Zıpla'ya basınca karakter yükselmedi.": "I pressed jump and the character didn't go up.",
      'Havadayken de zıplıyor. Tuşa basılınca önce is_on_floor() sorulmalı.':
        'It jumps in the air too. When the key is pressed, check is_on_floor() first.',
      'Havada zıplaya bastım, velocity.y {0} oldu. 900 olmalıydı.':
        'I pressed jump in the air and velocity.y became {0}. It should be 900.',
      'Zıplamadan düşerken bastım, velocity.y {0} oldu. 900 olmalıydı.':
        'I pressed it while falling, without a jump first, and velocity.y became {0}. It should be 900.',
      'Zıpladım, havada bir daha basmadım. Yine de aşağı iniyor.':
        "I jumped and didn't press again in the air. It slammed down anyway.",
    },
    ozet: 'If you have the key, the door opens. If you have enough mana, the spell works. Rules like these are always written with <code>if</code>.',
    c: [
      [
        "Health is 3, so the condition isn't true and the line inside is skipped. The last line is outside the `if`, so it always runs.",
        [
          "For the first message to appear, health would have to be 0. Here it's 3.",
          "If the condition were true, the first message would appear, but even then the last line wouldn't be skipped.",
        ],
      ],
      [
        '30 is greater than 20, so both lines inside ran: you bought the sword and your gold went down to 10.',
        [
          'The line that lowers the gold is inside the `if` too. If you got the sword, you also paid for it.',
          '30 gold is more than 20, so the condition is true and you buy the sword.',
        ],
      ],
    ],
    hg: [
      "You have a key, so the door should open. You're standing in front of it, but nothing happens.",
      'The game should end when your health reaches zero. You have none left, but the game goes on.',
    ],
    h: [
      [
        'How many keys does the player have? Is the condition true for that number?',
        "The door should open when there's a key, but the condition was waiting for the keys to be 0.",
      ],
      [
        'Read the condition to yourself with health at 0. Is the answer yes or no?',
        'The game ends when health runs out, but the condition wanted health above 0. To ask "are they equal?" you write two `=` signs.',
      ],
    ],
    g: [
      [
        'Firing should lower `bullet` by 1, but only if `bullet > 0`.',
        "If you fire with 0 bullets, the number shouldn't become -1. When should the line that subtracts run?",
      ],
      [
        'The door should only open if `key` is greater than 0.',
        'The line that opens the door is ready, but it runs without asking anything. Make it check the number of keys first.',
      ],
      [
        'The potion should give 10 health, but do nothing if health is 100 or more.',
        'At which health values is the potion useful? Write the condition for those, and try exactly 100 too.',
      ],
    ],
    zor: {
      title: 'Ground slam',
      gorev: `Give the character a new move. Pressing the jump key in the air should slam it **down at a speed of 900**.

- Pressing it on the ground should still jump as before.
- It should also slam down if you press while falling off a platform, without a jump first.`,
      hints: [
        'When the key is pressed, the character is either on the ground or in the air. Right now your code only handles one of those.',
        "Lines that run when the [[if]] isn't true go under [[else]].",
        'Jumping up was a negative number. Which sign is down?',
      ],
      ozet: "In Super Mario 64, the crouch button makes Mario crouch on the ground and ground-pound in the air. That's how a few buttons turn into a lot of moves.",
    },
  });

  D('firlat', {
    nasil: [
      "Write a function's name with parentheses and it does its job. Here, a chest opens.",
      'The code goes into [[open_chest]] and prints "chest opened".',
      'One function is calling another. The 50 in the parentheses goes along with it.',
      'The 50 arrives here under the name [[amount]]. It prints "gold: 50".',
    ],
    yazi: {
      '# az zıpla': '# a small jump',
      '# çok zıpla': '# a big jump',
      '"Selam "': '"Hi "',
      'Selam ': 'Hi ',
      'BUM': 'BOOM',
    },
    b: {
      s: "In another project, you wrote jump code and there's no error. But when you press the key, the character doesn't jump. This is all the code there is. What's wrong?",
      o: [
        'The code is there, but nobody runs it',
        'The minus sign pushes the character into the ground',
        "There's no key called [[power]]",
      ],
      n: [
        'In Godot, up is the negative direction, so the minus sign sends the character up.',
        "[[power]] isn't the name of a key. It's the name of the number the function receives. There's no line about keys here at all.",
      ],
      a: '[[func]] only describes how to do a job. To get the job done, you have to call the function, which means writing its name with parentheses: [[jump(560)]]. No line in this code calls it.',
    },
    k: `A function is a job with a name. Write its name with parentheses and the job gets done. This is known as **calling** the function.

This script has a ready-made function called [[jump(power)]] that makes the character jump. You write how strong the jump should be inside the parentheses:

~~~
jump(300)    # a small jump
jump(900)    # a big jump
~~~

The number in the parentheses goes to the function under the name [[power]]. On the first line [[power]] is 300, on the second it's 900. Call the same function with different numbers and you get different heights.

### Who calls it?

When you press the jump key, the code runs the line [[jump(560)]]. When the character picks up a coin, the game calls [[coin_collected()]]. For now, all it has inside is [[pass]]. [[pass]] means "do nothing", and you write it in a function that's still empty.

You can call one function from inside another. If [[coin_collected()]] calls [[jump]], the character takes off without a key press.

### Try it

Start with a small number and pick up the coin. How close does the character get to the platform? Raise the number and watch where it lands.`,
    gorev: `You can't reach the platform above with a normal jump. Let the coin launch you up there.

- When the character picks up a coin, it should go up with a power of 700.
- The jump key should still work as before.`,
    hints: [
      "Which function ran when you picked up a coin? That's where your code goes.",
      "The function that makes the character jump is ready. Near the end of the code, it's called as [[jump(560)]]. Do the same with a different number.",
      'Delete the [[pass]] line inside [[coin_collected]]. Write this in its place: [[jump(700)]]',
    ],
    testler: {
      'Para alınca karakter 700 güçle fırlıyor': 'A coin launches the character with a power of 700',
      'Normal zıplama bozulmadı': 'The normal jump still works',
      'Havadaki paralar 700, 800, 900 güçle fırlatıyor': 'Coins in the air launch with 700, 800, 900',
      "Yere inince güç 700'e dönüyor": 'Landing resets the power to 700',
      'Görev 50 puan verir': 'The quest gives 50 points',
      'Bombadan sonra 7 can': '7 health after the bomb',
      '50 yavaşla: 150': 'Slow down by 50: 150',
      '20 ve 30 yavaşla: 150': 'Slow down by 20 and 30: 150',
    },
    mesaj: {
      'Para alınca velocity.y -700 olmalı, şu an {0}': "After a coin, velocity.y should be -700. It's {0}",
      'Zıpla tuşu eskisi gibi çalışmalı.': 'The jump key should work as before.',
      'Havada üç para aldım. Güçler {0} oldu.': 'I picked up three coins in the air. The powers were {0}.',
      'Yere indim, zıpladım, para aldım. Güç {0} oldu, 700 olmalıydı.':
        'I landed, jumped and picked up a coin. The power was {0}. It should be 700.',
    },
    ozet: 'A trampoline and an explosion can both call the same <code>jump</code> function. Only the power is different.',
    c: [
      [
        'The function was called twice. Each time, the text in the parentheses took the place of `name`.',
        [
          '`name` is just the name for the text that comes in. What gets printed is the "Orc" and "Elf" inside it.',
          'The function is called a second time, with "Elf".',
        ],
      ],
      [
        'Each call added its own number: 10 + 5 + 1.',
        [
          'After the first call, health is 15. The second call adds 1 more.',
          'The 5 health from the first call is still there. The 1 goes on top of it.',
        ],
      ],
    ],
    hg: [
      'The enemy hits with a power of 4, so you should lose 4 health. You only lost 1.',
      'The bomb should go off after the countdown. Instead, a word shows up on the screen.',
    ],
    h: [
      [
        'The orc hits with a power of 4. Once that number reaches the function, where is it used?',
        'The function never used the power it was given. It took 1 health on every hit.',
      ],
      [
        'The countdown is right, but the function that says BOOM never ran. Is there a line that calls it?',
        '`"explode"` in quotes is just text. To call the function, write its name without quotes and with parentheses.',
      ],
    ],
    g: [
      [
        'When the quest is finished, call the `add_score` function with 50.',
        "`quest_finished` only has `pass` inside right now. Replace it with the function's name, and put the points in the parentheses.",
      ],
      [
        'When the bomb goes off, it should deal 3 damage to the player. Use the ready-made `hit` function.',
        "You don't need to lower the health yourself inside `bomb`. `hit` does that, just tell it the damage.",
      ],
      [
        "The function `slow_down(n)` should lower `speed` by the number it's given.",
        'Right now the speed drops by 1 whatever number you give. What is that number called inside the function?',
      ],
    ],
    zor: {
      title: 'Launch chain',
      gorev: `Coins picked up one after another in the air should launch the character harder and harder.

- The first coin should launch with a power of 700. Every coin picked up before landing should be **100 stronger** than the last: 800, 900...
- When the character **lands**, the power should go back to 700.
- The jump key should still work as before.`,
      hints: [
        'The launch power changes now. Where do you keep a number that changes?',
        'You asked whether the character was on the ground for the jump. You can ask the same question for another job.',
        'When does the power grow, and when does it go back to 700? Those are jobs for two different functions.',
      ],
      ozet: 'In Doodle Jump, landing on a spring sends the character much higher than a normal jump. Players start looking for the next spring.',
    },
  });

  D('kutu', {
    yazi: { '# artık 70': '# now 70' },
    b: {
      s: 'The player has 100 health. They took 30 damage, then picked up 10 health. What appears on the screen?',
      o: ['80', '100', '110', 'health'],
      n: [
        'Both lines change the health. [[=]] puts the result on the right into [[health]].',
        'You only added the 10 health they picked up. Before that, they lost 30.',
        "[[health]] isn't in quotes, so you see the number inside it and not its name.",
      ],
      a: 'The [[=]] here doesn\'t mean "equals" the way it does in math. It works out the right side first, then puts the result into the variable on the left. 100 becomes 70, then 80.',
    },
    nasil: [
      '[[var]] makes a variable. Its name is [[health]], and the value in it is 100.',
      "The right side is worked out first: 100 minus 30. The result goes into [[health]], so it's now 70.",
      '[[-=]] is a shorter way to write the same thing. It takes away 30 more, which leaves 40.',
      "[[+=]] adds. The screen shows the variable's latest value.",
    ],
    k: `A variable is a name you give to a value the game remembers. [[var]] creates a new variable. You choose the name, and you give it a first value with [[=]].

Picture a player who takes damage, then drinks a potion and heals a little:

~~~
func _ready():
    var health = 100
    health -= 30           # 70
    health = health + 5    # 75
    print(health)
~~~

Lines run from top to bottom, and each one carries on with the value the last one left. By the time the code reaches the healing line, health is already down to 70, and 5 is added to that.

### What does = do?

[[=]] works out the right side first, then puts the result into the variable on the left. [[health + 5]] makes 75, so [[health]] becomes 75.

[[-=]] and [[+=]] are a shorter way to write the same thing. [[health -= 30]] and [[health = health - 30]] give the same result.

You can also write another name on the right side in place of a number. Then the value inside that name is used.

### Values that don't change

Use [[const]] for values that stay the same for the whole game. Write the name in capital letters so it's clear that it's a constant. [[POTION]] is a constant like that in this lesson, and it holds the price of the potion. If you write [[POTION]] in the calculation and not 30, you won't have to touch the calculation when the price changes.

### Where do you create a variable?

A variable you create inside a function is deleted when the function ends. If you want it to keep its value, create it at the top of the script, outside the functions.

### A common mistake

If [[health + 5]] is on a line by itself, the result is worked out but doesn't go anywhere, and the health doesn't change. To keep the result, you need [[=]] or [[+=]].`,
    gorev: `The player has 50 gold, kept in the variable [[gold]]. Two things happen, in this order:

- They buy a potion. It costs [[POTION]].
- They find a chest. It has 15 gold inside.

Print the gold that's left after each one. You should see 20 on the screen, then 35 below it.

Let the code do the math, don't type the results yourself. It should still be right if the price of the potion changes.`,
    hints: [
      'Does [[gold]] go up or down when they buy a potion? Change it first, then print it.',
      'You need two lines for each event: change [[gold]], then [[print(gold)]]. Use [[-=]] to lower it and [[+=]] to raise it.',
      'Write these four lines, one below the other: [[gold -= POTION]], [[print(gold)]], [[gold += 15]], [[print(gold)]]',
    ],
    testler: {
      'Önce 20, sonra 35 yazıyor': 'It prints 20, then 35',
      'İksir zamlanınca da doğru hesaplıyor': "Still right when the potion's price changes",
      'Önce 20, 35, 10, sonra 55 yazıyor': 'It prints 20, 35, 10, then 55',
      'İksirin fiyatı değişince de doğru': "Still right when the potion's price changes",
      'Bir çizme: 200': 'One use: 200',
      'İki çizme: 400': 'Two uses: 400',
      'Sağ elde kalkan': 'Shield in the right hand',
      'Sol elde kılıç': 'Sword in the left hand',
      'Gün 2': 'Day 2',
      'İki günde altın 30': '30 gold after two days',
    },
    mesaj: {
      'const POTION = 30 satırı yerinde dursun.': 'Keep the line const POTION = 30 as it is.',
      'İksir 5 altın olsaydı önce 45, sonra 60 yazmalıydı, {0} yazdı. Sayıyı elle yazma, gold değişkenini değiştir.':
        "If the potion cost 5 gold, it should print 45, then 60, but it printed {0}. Don't type the number yourself, change the variable gold.",
      'İksir 5 altın olsaydı önce 45, sonra 60 yazmalıydı, hiçbir şey yazdı. Sayıyı elle yazma, gold değişkenini değiştir.':
        "If the potion cost 5 gold, it should print 45, then 60, but it printed nothing. Don't type the number yourself, change the variable gold.",
      'İksir 5 altın olsaydı önce 45, sonra 60 yazmalıydı, {0} ve {1} yazdı. Sayıyı elle yazma, gold değişkenini değiştir.':
        "If the potion cost 5 gold, it should print 45, then 60, but it printed {0} and {1}. Don't type the number yourself, change the variable gold.",
      'İksir 5 altın olsaydı önce 45, sonra 60 yazmalıydı, {0} ve {1} ve {2} yazdı. Sayıyı elle yazma, gold değişkenini değiştir.':
        "If the potion cost 5 gold, it should print 45, then 60, but it printed {0}, {1} and {2}. Don't type the number yourself, change the variable gold.",
      'POTION {0} olunca {1} yazdı. {2} olmalıydı.': 'With POTION at {0}, it printed {1}. It should be {2}.',
    },
    ozet: "It's the same order in a shop and in a health bar: first the variable changes, then the new value shows up on the screen.",
    c: [
      [
        '`b` took the value `a` had at that moment. When `a` changed later, `b` stayed at 3.',
        [
          "`b = a` doesn't tie the two together. It copies the 3 that's there at that moment. Only `a` goes up.",
          'The line `a += 1` runs before the `print` line, so `a` is 4.',
        ],
      ],
      [
        "`armor` was 2 at the moment of the addition. Setting it to 0 later doesn't change the sword back.",
        [
          'The addition happened before the armor became 0. The sword got 2 power from it.',
          'The line after the addition sets the armor to 0.',
        ],
      ],
    ],
    hg: [
      'You had 40 health and drank a potion that gives 25. Your health still shows 40.',
      'Running should be twice as fast as walking. The character still runs at walking speed.',
    ],
    h: [
      [
        'The healing is worked out, but the health on the screen is still 40. Where does the result go?',
        "`health + 25` was worked out, but the result didn't go anywhere. `+=` puts it back into `health`.",
      ],
      [
        "The running speed is the same as the walking speed. Once it's doubled, who keeps the result?",
        "The multiplication happened, but the result didn't go anywhere. You need to put it back into `running`.",
      ],
    ],
    g: [
      [
        'You put on speed boots. When `speed_boots()` runs, `speed` should double.',
        "Remember to put the result back into `speed`. If it's called twice, the speed should go from 100 to 400.",
      ],
      [
        "The function `swap()` should trade the items in `right` and `left`. You'll need a helper variable.",
        'When the first line runs, the sword in the right hand is lost. Where could you keep it before that?',
      ],
      [
        'The player eats something at the end of each day. When `day_ended()` runs, `day` should go up by 1 and `gold` should go down by 10.',
        'Write two separate lines. One adds, the other subtracts.',
      ],
    ],
    zor: {
      title: 'Second potion',
      gorev: `After the chest, the player buys **one more potion**. This one is **5 gold cheaper** than the first.

Print four numbers, each on its own line:

- Gold left after the first potion: 20
- After the chest: 35
- After the second potion: 10
- Total gold the player spent on potions: 55

All four should still be right when you change the [[POTION]] number.`,
      hints: [
        "Don't type the price of the second potion yourself. How do you get it from the first one?",
        "Create a separate variable that remembers the gold spent. The chest shouldn't affect it.",
        'Two things change with every purchase: the gold left goes down, and the gold spent goes up.',
      ],
      ozet: 'This is how games keep stats like "Total gold spent" for the end screen: next to the main number, there\'s a second one that only goes up.',
    },
  });

  D('ziplasec', {
    yazi: {
      '# küçük sayı: alçak zıplama': '# small number: low jump',
      '# büyük sayı: yüksek ve uzun zıplama': '# big number: high, long jump',
    },
    b: {
      s: "Three people played the same game. One finished without dying at all. One died a few times but finished. One couldn't finish. Who do you think liked the game most?",
      o: [
        'The one who died a few times and finished',
        'The one who finished without dying',
        "The one who couldn't finish, because they're curious",
      ],
      n: [
        'Finishing without any trouble sounds nice, but the game may have felt too easy.',
        "Some people do come back out of curiosity. But most players who can't finish a game lose interest in it.",
      ],
      a: 'In one small study, the highest ratings came from people who lost a few lives and finished. It may not be true for everyone, so watch your own players too.',
    },
    k: `There's no new code to write in this lesson. You'll pick a number and see how hard it makes the level.

[[JUMP_SPEED]] says how fast the character leaves the ground:

~~~
const JUMP_SPEED = 600
~~~

With the same gravity, a bigger number means the character goes higher and stays in the air longer. A smaller number makes the jump lower, and pressing the key at the right moment matters more.

### What are the 24 players doing?

When you tap "Run", 24 players try the same course. The computer plays all of them. They all press jump a little early, and they correct their timing a bit on every try.

### Reading the result

- **Passed on the first try** shows how many mistakes the course forgives at the start.
- **Passed within three tries** shows whether a player who corrects their timing can get through.

If the first number is low and the second is high, the course trips players up at first, then lets them through. If both are low, better timing isn't enough.

### Play it yourself

This table can't tell you whether the game is fun. Once you've picked a number, play the course yourself. When you fell, could you tell what to do differently on the next try?`,
    gorev: `This course is too easy, and all 24 players pass on the first try. Change the [[JUMP_SPEED]] number:

- **At least 5 and at most 15** players should pass on the first try.
- **At least 22** players should pass within three tries.
- The character should jump **lower** than before, so the number must be less than 600.

Play it yourself first. You can also change the number with the slider below the scene.`,
    hints: [
      'Make the number a little smaller, tap Run, and see how many players pass.',
      'At 300, nobody makes it over the second gap. Look somewhere between 600 and 300.',
      '[[const JUMP_SPEED = 450]]',
    ],
    testler: {
      'Eskisinden alçak zıplıyor': 'Jumps lower than before',
      'Yol geçilebiliyor': 'The course can be passed',
      'İlk denemede 5 ile 15 arası oyuncu geçiyor': 'Between 5 and 15 players pass on the first try',
      'Üç denemede en az 22 oyuncu geçiyor': 'At least 22 players pass within three tries',
      'Yerçekimi 2000, hız 180': 'Gravity 2000, speed 180',
      'Bir ölüm: 1': 'One death: 1',
      'İki ölüm: 2': 'Two deaths: 2',
    },
    mesaj: {
      'JUMP_SPEED {0}. Bu yolu zıplamayı küçülterek zorlaştır.':
        'JUMP_SPEED is {0}. Make this course harder with a lower jump.',
      'Oyuncular duvarın önünde kaldı, bu zıplama ona yetmiyor.':
        "The players got stuck at the wall. This jump isn't high enough for it.",
      'Kimse geçemedi, herkes boşluğa düştü.': 'Nobody passed. They all fell into the gap.',
      'İlk denemede {0} oyuncu geçti. Fazla kolay.': 'Players who passed on the first try: {0}. Too easy.',
      'İlk denemede {0} oyuncu geçti. Fazla zor.': 'Players who passed on the first try: {0}. Too hard.',
      'İlk denemede hiçbir oyuncu geçemedi. Fazla zor.': 'Nobody passed on the first try. Too hard.',
      'Üç denemede {0} oyuncu geçti. Bu yol için hedefimiz 22.':
        'Players who passed within three tries: {0}. The goal for this course is 22.',
      'GRAVITY {0}, SPEED {1}. İkisi de yerinde kalsın.': 'GRAVITY is {0} and SPEED is {1}. Leave both as they were.',
    },
    ozet: "In Celeste's settings, you can slow the game down. The game stays the same, and the player picks how hard it is.",
    ayar: ['Jump'],
    c: [
      [
        "`JUMP_SPEED - 50` works out a new number. The constant itself doesn't change.",
        [
          "The result of the subtraction was only printed. It wasn't put into `JUMP_SPEED`.",
          'The subtraction is on the first `print` line, so 400 comes first.',
        ],
      ],
    ],
    hg: ['You get three tries. You fell once, but the counter still shows 0.'],
    h: [
      [
        'The player died once, but the counter still says 0. Once the death is added, where does the result go?',
        "`deaths + 1` was worked out, but the result didn't go anywhere. `+=` writes it back into the counter.",
      ],
    ],
    g: [
      [
        "You're counting how many times the player dies. Each time `fail()` is called, `deaths` should go up by one.",
        'After three calls the counter should be 3. Keep the old number and add to it.',
      ],
    ],
    s: {
      s: '20 people played your level. 12 passed on the first try, and 5 took two or three tries. The other 3 died 15 times and quit. The average is 3.5 tries. What do you do?',
      o: [
        'Look at where the three who quit died',
        'Leave it alone, 3.5 tries is just right',
        'Make it harder, most passed on the first try',
        'Make the whole level easier, because people quit',
      ],
      n: [
        'Nobody took around 3.5 tries. The average squeezed the people who breezed through and the ones who got stuck into one number.',
        'Those three would quit even sooner.',
        '17 people passed in three tries or fewer. Maybe a single spot is stopping the other three.',
      ],
      a: "An average hides who's struggling. If all three died in the same spot, you only fix that spot, and the level stays the same for the other 17.",
    },
    kav: {
      ne: 'The numbers that decide how many mistakes a game forgives. Many players enjoy dying a few times and then making it.',
      ara: 'Think of a spot in a game that was hard to get past. How many tries did it take you?',
    },
    bedel: {
      kim: [
        [
          'Someone new to the game',
          "If they can't pass in three tries, they may quit here. You could add a checkpoint nearby without making it easier.",
        ],
        [
          "Someone who's played lots of platformers",
          "It may still be easy for them. Put a coin in a hard-to-reach spot in the same level and they'll have something to work for too.",
        ],
        [
          "Someone who can't press keys quickly",
          'Timing is harder for them than what we measured. You could add a setting that gives jumps a wider margin.',
        ],
      ],
      feda: 'You gave up a level that everyone can finish on the first try.',
    },
    tasarim: {
      fikir: `With a single number, you could make the same course boring or impossible.

In a small study, Jesper Juul had 85 people play a game. The highest ratings came from those who lost a few lives and finished. Those who lost no lives and those who couldn't finish rated it lower. Most of the participants already played a lot of games, and the difference was small. So take it as a clue, not a rule.

We picked 5, 15 and 22 for this lesson. In your own game, you pick the numbers. If you're making a hard game, it's fine if nobody passes on the first try.`,
      kaynak: [
        ['Jesper Juul, "Fear of Failing?"', 'https://www.jesperjuul.net/text/fearoffailing/'],
        ['Jenova Chen, "Flow Theory"', 'https://www.jenovachen.com/flowingames/flowtheory.htm'],
      ],
    },
    zor: {
      title: 'Heavy character',
      gorev: `The character got heavier. [[GRAVITY]] is now **2000** and stays that way. Keep [[SPEED]] at 180 too.

Find the [[JUMP_SPEED]] number again:

- At least 5 and at most 15 players should pass on the first try.
- At least 22 players should pass within three tries.

The height of a jump is the speed squared, divided by twice the gravity. The time in the air is twice the speed, divided by the gravity. Do the math before you try, and you'll find the number in fewer tries.`,
      hints: [
        'What matters for crossing the gap: how high you go, or how long you stay in the air?',
        'The walking speed is the same, so a character that stays in the air for the same time goes the same distance.',
        'In your old code, how long were you in the air with a gravity of 1200? What speed gives the same time with a gravity of 2000?',
      ],
      ozet: "With more gravity the character feels heavier, and if the jump speed doesn't grow with it, the jump falls short. In platformers, these two numbers are picked together.",
    },
  });

  D('degisken', {
    yazi: {
      '# heal(90, 20) yazan yere 100 gelir': '# heal(90, 20) turns into 100',
      '# min iki sayıdan küçük olanı seçer': '# min picks the smaller of two numbers',
    },
    b: {
      s: 'The player had 20 health and took 50 damage. But they didn\'t die! And the health bar spilled out the wrong side. To check for death, the game asks "is health exactly 0?" What could have happened?',
      o: [
        'Health became -30 and skipped past 0',
        "The hit didn't count because it was bigger than the health",
        'Health became 0, but the game noticed late',
      ],
      n: [
        'No line in the code checks whether the damage is bigger than the health. The subtraction always happens.',
        "Do the subtraction: what's 20 minus 50? Health is never 0 at any point.",
      ],
      a: '20 minus 50 is -30. Health went past 0 into the negatives, and the game missed the death. [[return]] hands back the result: where you wrote [[hit(20, 50)]], you get -30.',
    },
    nasil: [
      'The [[heal]] function is called with 90 and 20.',
      'The values go to the names in the parentheses, in order: [[health]] is 90 and [[amount]] is 20.',
      'The sum is 110. [[min]] picks the smaller of two numbers, here 100. To pick the larger one, use [[max]].',
      '[[return]] sends the result back to where the function was called. [[result]] is now 100.',
    ],
    k: `A parameter is a value you give to a function from outside. You write its name inside the parentheses. The function hands back its result with [[return]].

Say a potion should raise health but never above 100. The function needs two things, the current health and the strength of the potion:

~~~
func heal(health: int, amount: int) -> int:
    var new_value = health + amount
    return min(new_value, 100)
~~~

This function works in two steps. It adds the two numbers, then [[min]] compares the total with 100 and gives back the smaller one.

Where you write [[heal(60, 20)]], you get 80. [[heal(90, 20)]] gives 100, not 110. [[max]] does the opposite and gives the larger of two numbers.

### Why parameters?

You can use the same function for every player and every potion. It gets the health and the amount from outside, so each call can work with different numbers.

### int and the arrow

[[health: int]] means "health is a whole number". [[-> int]] says that the function gives back a whole number. You don't have to write these, but if you do, Godot warns you when you give it the wrong kind of value.

### When return runs

[[return]] ends the function right there. Lines you write below it in the same block don't run.

### A common mistake

Writing [[heal(60, 20)]] doesn't change the player's health by itself, it only gives you the result. If you want the health to change, put the result somewhere: [[health = heal(health, 20)]].`,
    d: `You can write types for variables too: [[var health: int = 100]]. If you put text in there by mistake, Godot tells you before the game even opens. It also gives you better suggestions while you type.

**When should you split a function?** If you need the word "and" to name it, it's probably doing two jobs. Write two separate functions and not one [[deal_damage_and_play_sound]].

**Give a parameter a starting value.** With [[func heal(health, amount = 10)]], [[amount]] is 10 when you call [[heal(50)]] and 20 when you call [[heal(50, 20)]]. Parameters with a starting value go last.

**What's a method?** A function that belongs to something is called a method, and you call it after a dot. [[Input.get_axis()]] calls a method of [[Input]]. [[move_and_slide()]] is a method of the character. The script is attached to the character itself, so you don't write anything in front of it.

**How long does a variable live?** Below, [[doubled]] is created inside the function. It's deleted when the function ends and worked out again on every call. [[total]] is at the very top, so it keeps its value between calls. The first call adds 6 to it, the second adds 8. If [[total]] were created inside the function too, it would start from 0 on every call.`,
    gorev: `The player takes damage. [[take_damage(health, damage)]] should give back the health that's left.

- Health should never go below 0. With 20 health and 50 damage, 0 should be left.

[[: int]] means "this is a whole number". [[-> int]] says that the function gives back a whole number.`,
    hints: [
      'Subtract the damage from the health first. If the result is negative, what should you give back?',
      "[[min]] picked the smaller number, and [[max]] picks the larger one. Compare the health that's left with 0.",
      'Write this: [[return max(health - damage, 0)]]',
    ],
    testler: {
      'take_damage(20, 50) → 0 (negatif olmamalı)': 'take_damage(20, 50) → 0 (not negative)',
      'Zırh hasarı azaltıyor': 'Armor lowers the damage',
      'Kalın zırh bile 1 can kaybettiriyor': 'Even thick armor loses 1 health',
      'Hasar zırha eşitse 1 can gidiyor': 'Damage equal to armor takes 1 health',
      '0 hasar can götürmüyor': '0 damage takes no health',
      'Can yine eksiye düşmüyor': "Health still doesn't go negative",
      '10 puan ekle': 'Add 10 points',
      'Önce 10, sonra 5 puan ekle': 'Add 10 points, then 5',
    },
    ozet: "You'll write the same line for mana, bullets and money. Work out the new value first, then check whether it goes past the limit.",
    c: [
      [
        '100 - 30 = 70, then 70 + 5 = 75. `-=` and `+=` put the result back into the same variable.',
        [
          'The sign on the last calculation is `+=`, so the player gains 5 health.',
          'The health changed twice. `-=` and `+=` write the result back into `health`.',
        ],
      ],
      [
        "`old` copies the value `gold` has at that moment and stays there. When `gold` goes up later, `old` isn't affected.",
        [
          '`old` was saved before the increase, so it stayed at 20.',
          '15 is only the amount added. `gold` builds on the old 20.',
        ],
      ],
      [
        'The function gets a copy of the number. To make the sword stronger, you need to hand back the new value with `return` and write it back into `sword`.',
        [
          'The one that became 15 is `power` inside the function, and it was deleted when the function ended.',
          "5 is only the amount added. The sword's power has been 10 all along.",
        ],
      ],
    ],
    hg: [
      "You had 50 health and got 20 more, so it should be 70. Your health hasn't changed.",
      'You have 100 health and take 30 damage. You should have 70 left, but the game says minus 70.',
      'You started with 10 gold, then found 5, then 20. You should have 35, but some of it is gone.',
    ],
    h: [
      [
        'Does the function work out the healing? Is the number it works out the same as the one it gives back?',
        'The healed value is in `new_value`. The function returned the old health, so the healing was lost.',
      ],
      [
        'Someone with 100 health was supposed to take 30 damage, but the result is negative. Which number goes into the function first?',
        'The function expects the health first, then the damage. The other way round, you hit someone with 30 health for 100 and got -70.',
      ],
      [
        'The pouch had 10 gold, and 5 more came in. When 20 gold comes out of the chest, what happens to those 15?',
        'The 20 gold from the chest should have been added on top. A single `=` erases the old value, and the 15 gold in the pouch is gone.',
      ],
    ],
    g: [
      [
        "The healer is healing the player. `heal` should raise the health by `amount`, but the result shouldn't go above `max_value`.",
        'If the total is past the limit you want the limit, and if not you want the total. Which function always gives the smaller of two numbers?',
      ],
      [
        'The health potion should give 25 health. Right now `drink_potion` returns the health as it is, so fix the `return` line.',
        'You can write a calculation on the `return` line too. If health is 50, it should return 75.',
      ],
      [
        "You're buying `amount` arrows in a shop, and each one costs `price` gold. `total_cost` should return how much gold you'll pay in total.",
        "Say it's 3 arrows at 10 gold each. The code says 13 right now. What's the right answer, and which operation gives it?",
      ],
      [
        'Each time `add_score(n)` is called, the `score` variable at the top should go up by `n`.',
        "`-> void` says that the function doesn't return anything. You don't need `return` here, changing the `score` variable is enough.",
      ],
      [
        'Armor should lower the incoming damage by `armor`. However thick the armor is, a hit should deal at least 1 damage. `last_damage` works this out.',
        'With a hit of 5 and an armor of 20, the subtraction gives -15, but the result should be 1. Picking the larger of two numbers helps here.',
      ],
    ],
    zor: {
      title: 'Armor',
      gorev: `Add a third parameter to the [[take_damage]] function: [[armor]]. The incoming damage should go down by that much.

- However thick the armor is, a hit that lands should take **at least 1** health.
- If the damage is already 0, the health shouldn't change.
- Old calls like [[take_damage(100, 30)]] should still work. To make that happen, give the parameter a default value: [[armor: int = 0]].
- Health still shouldn't go below 0.`,
      hints: [
        "First find the damage that's left after the armor, then lower the health.",
        'If the armor is bigger than the damage, the subtraction gives a negative number. Then the health goes up.',
        'Does the line that makes the damage at least 1 also turn 0 damage into 1? Handle that case separately.',
      ],
      ozet: 'In Pokémon, a creature that gets hit loses at least 1 HP, however high its defense is. Without that, a fight between two tough ones would never end.',
    },
  });

  D('ara-satir', {
    yazi: {
      '# 1) yürüsün': '# 1) walk',
      '# 2) düşsün': '# 2) fall',
      '# 3) yerdeyse zıplasın': '# 3) jump if on the ground',
    },
    ara: "Practice task. The outline is ready, and you'll write three lines.",
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    gorev: `The character does nothing. Three lines are missing from the code. Fill in the spots marked with notes:

- It should walk left and right, and stop when you let go of the key.
- It shouldn't hang in the air, it should fall.
- It should jump when you press the jump key, but only from the ground.

The speed and the jump power are up to you.`,
    hints: [
      'Go in order. Write only line 1 first, tap Play and walk around.',
      'To walk, set [[velocity.x]] to the direction times [[SPEED]]. To fall, [[velocity.y]] should grow every frame. Multiply the amount it grows by [[delta]].',
      'Before the jump, ask [[is_on_floor()]]. If the character is on the ground, set [[velocity.y]] to a negative number, because up is the negative direction.',
    ],
    testler: {
      'Sağa sola yürür, bırakınca durur': 'Walks left and right, stops when you let go',
      'Havadan bırakınca yere iner': 'Lands when dropped from the air',
      'Yerdeyken zıplar ve geri iner': 'Jumps from the ground and comes back down',
      'Havadayken bir daha zıplamaz': "Doesn't jump again in the air",
    },
    mesaj: {
      'Sağa basınca sola gitti.': 'I pressed right and it went left.',
      'Sağa basılı tuttum, yarım saniyede {0} piksel gitti. Yürüdüğü belli olmuyor.':
        "I held right for half a second and it moved {0} pixels. You can hardly tell it's walking.",
      'Yarım saniyede {0} piksel gitti. Ekrandan fırlıyor, biraz yavaşlat.':
        'It moved {0} pixels in half a second. It shoots off the screen, so slow it down a bit.',
      'Tuşu bıraktım, karakter hâlâ gidiyor.': 'I let go of the key and the character is still moving.',
      'Sola basınca sola gitmedi.': "I pressed left and it didn't go left.",
      'Havadan bıraktım, 2,5 saniye geçti, hâlâ yere inmedi.':
        "I dropped it from the air. After 2.5 seconds it still hasn't landed.",
      'Yerdeyken zıpla tuşuna bastım, karakter yerinden kalkmadı.':
        "I pressed jump on the ground and the character didn't leave it.",
      'Yerdeyken zıpla tuşuna bastım, karakter {0} piksel kalktı, zıpladığı belli olmuyor.':
        "I pressed jump on the ground and the character rose {0} pixels. You can hardly tell it's a jump.",
      'Tavana çarpacak kadar zıpladı.': 'It jumped high enough to hit the ceiling.',
      'Zıpladı ama 2,5 saniyede yere dönmedi.': "It jumped but didn't come back down within 2.5 seconds.",
      'Önce yerden zıplayabilmeli.': 'It has to be able to jump from the ground first.',
      'Havadayken tuşa bastım, bir daha zıpladı.': 'I pressed the key in the air and it jumped again.',
    },
    ozet: 'In most platformers, the character moves with code much like these three lines. The numbers change from game to game.',
  });

  D('ara-ay', {
    ara: "Practice task. The functions have names, but they're empty.",
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    gorev: `Your character landed on the Moon! Everything falls slowly here. Fill in the three functions:

- [[walk]]: walk left and right, and stop when you let go of the key.
- [[fall]]: fall, but slowly.
- [[jump]]: only jump from the ground. A jump should last at least one and a half seconds in the air.

Tap Play and try things out to find the numbers.`,
    hints: [
      'Go one at a time. Write [[walk]] first and tap Play. If it works, move on to [[fall]].',
      'Inside [[walk]], get the direction with [[Input.get_axis("ui_left", "ui_right")]]. Inside [[jump]], ask two things: was the key just pressed, and is the character on the ground?',
      'If the jump is too short, make the number inside [[fall]] smaller. In earlier lessons it was 1500. Try something around 500 here.',
    ],
    testler: {
      'Sağa sola yürür, bırakınca durur': 'Walks left and right, stops when you let go',
      'Havadan bırakınca yere iner': 'Lands when dropped from the air',
      'Yerdeyken zıplar ve geri iner': 'Jumps from the ground and comes back down',
      'Havadayken bir daha zıplamaz': "Doesn't jump again in the air",
      'Zıplayınca en az 1,5 saniye havada kalır': 'A jump lasts at least 1.5 seconds',
    },
    mesaj: {
      'Tuşa bastım, zıplamadı.': "I pressed the key and it didn't jump.",
      '{0} saniye havada kaldı.': 'It stayed in the air for {0} seconds.',
    },
    ozet: 'The fall speed and the jump power change how a character feels. With the same two numbers you can make a heavy robot or a light ghost.',
  });

  D('bos-t', {
    k: "There's no starter code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `This time you write the code from scratch. Only the first line is there. Your character should do these things:

- Walk left and right, and stop when you let go of the key.
- Fall, and not hang in the air.
- Jump from the ground. The key should do nothing in the air.
- Jump only once while the jump key is held down.

The speed, the jump power and the names are up to you. The tests look at what the character does, so you can write your code any way you like.`,
    hints: [
      "Don't write it all at once. Get the character walking first and run it. If that works, add the fall.",
      'Write your code inside [[_physics_process(delta)]], which runs every frame. Work out the speed first, and put [[move_and_slide()]] at the very end.',
      'To fall, [[velocity.y]] should grow a little every frame. To jump, check whether the key was just pressed and whether [[is_on_floor()]] is true. If both are, set [[velocity.y]] to a negative number.',
    ],
    testler: {
      'Sağa sola yürür, bırakınca durur': 'Walks left and right, stops when you let go',
      'Havadan bırakınca yere iner': 'Lands when dropped from the air',
      'Yerdeyken zıplar ve geri iner': 'Jumps from the ground and comes back down',
      'Havadayken bir daha zıplamaz': "Doesn't jump again in the air",
      'Basılı tutunca bir kez zıplar': 'Jumps once while the key is held',
    },
    mesaj: {
      'Tuşu 3 saniye basılı tuttum, {0} kez zıpladı.': 'I held the key for 3 seconds and it jumped {0} times.',
      'Tuşa bastım, hiç zıplamadı.': 'I pressed the key and it never jumped.',
    },
    ozet: 'This is the first thing you write when you start a new platformer. Now you can start from an empty file.',
    plan: [
      'Make the character walk: turn the arrow keys into a speed and move the character.',
      'Make it fall: the downward speed grows a little every frame.',
      'Make it jump: if the key was just pressed, give it an upward speed.',
      'Only let it jump from the ground.',
    ],
  });

  D('kosul', {
    yazi: {
      'dikkat': 'careful',
      'ölüyorsun': "you're dying",
      '# 0 ya da daha az': '# 0 or less',
      '"öldün"': '"dead"',
      '# hiçbiri tutmadıysa': '# if none were true',
      '"iyi"': '"good"',
      'yaralı': 'hurt',
      'koş': 'run',
      'yürü': 'walk',
      'dinlen': 'rest',
      'zıpladı': 'jumped',
      'uçtu': 'flew',
      'indi': 'landed',
      '"kolay"': '"easy"',
      'ölü': 'dead',
      'mana yetmez': 'not enough mana',
      'ateş!': 'fire!',
    },
    b: {
      s: 'You have 5 health left. Which warning appears on the screen?',
      o: ['careful', "you're dying", 'Both, one below the other'],
      n: [
        "5 is less than 10, that's right. But the code looks at the condition above it first, and that one is true too.",
        "With two separate [[if]] lines, you'd get both. An [[elif]] is skipped when the one above it is true.",
      ],
      a: '5 fits both conditions. But the code goes from top to bottom and stops at the first one that\'s true. [[elif]] means "if the one above wasn\'t true, check this". The first condition was true, so the code never got to "you\'re dying".',
    },
    nasil: [
      "Health is 20. [[true]] means there's a potion in the bag. [[advice]] will decide what to do.",
      'The [[if]] line is checked first. 20 is greater than 0, so the condition is false and the line below it is skipped.',
      "Next is the [[elif]] line. [[and]] needs both conditions to be true. 20 is less than 30, and there's a potion.",
      'Both are true, so the result is "heal".',
      '[[else]] runs when nothing above it is true. Without a potion, the result would be "fight".',
    ],
    k: `With [[if]], [[elif]] and [[else]], the code picks one of several options. [[if]] is checked first. If it isn't true, the next [[elif]] is tried. If none of them are true, [[else]] runs.

Say you want to show a warning based on health:

~~~
func warning(health: int) -> String:
    if health <= 0:
        return "dead"
    elif health < 30:
        return "critical"
    else:
        return "good"
~~~

If health is 20, the first condition isn't true, the second one is, and the result is "critical". If health is 80, neither is true and [[else]] runs. Whatever number comes in, only one of these three parts runs.

### Why does the order matter?

A player with 0 health also has less than 30 health, so they fit both conditions. If [[health < 30]] were at the top, a dead player would get "critical" too.

### Writing conditions

- [[==]] asks whether two values are equal, [[!=]] whether they're different.
- [[<]], [[>]], [[<=]] and [[>=]] compare sizes.
- [[and]] needs both conditions. For [[or]], one is enough. [[not]] flips the answer.

A single [[=]] sets a value, [[==]] compares.

### Try the edges

The difference between [[<]] and [[<=]] only shows right at the limit. [[warning(30)]] gives "good", because 30 isn't less than 30. In your own code too, try the exact limit and the number just below it.`,
    d: `**The narrowest condition goes first.** If [[health < 50]] comes first, the code never gets to [[health < 10]]. Every number below 10 is also below 50.

**Early return:** Instead of nesting three [[if]] lines, rule out the cases that can't work at the start. [[return]] ends the function, so the lines after it don't run. The code below rules out the dead first, then anyone without enough mana. If it gets to the fire line, both checks have passed.

**[[and]] stops at the first false.** It checks conditions from left to right. That's why [[target != null and target.health > 0]] is safe: if there's no target, it never looks at the second part. Write it the other way round and you get an error when there's no target. [[null]] here means "nothing there". 0 is a number, but [[null]] says there's no value at all.`,
    gorev: `The end of the level should show a letter based on the score, but two letters are missing. And the weapon fires even when it's out of bullets. Fix both.

- [[grade(score)]]: [["A"]] for 90 and up, [["B"]] for 70 and up, [["C"]] for 50 and up, [["F"]] for the rest.
- [[can_attack(distance, reach, bullet)]]: [[true]] (yes) if the enemy is within reach and there are bullets, [[false]] (no) if not. An enemy exactly at the edge of your reach should be hit too.

[[float]] means a number with a decimal point, and [[bool]] means yes or no.`,
    hints: [
      'Which letter should 89 points get? Read the conditions in order and see where it stops.',
      'Below A, add an [[elif]] each for B and C. Go from the biggest number to the smallest. If you need two conditions at once, put [[and]] between them.',
      'For B: [[elif score >= 70: return "B"]]. Do the same for C with 50. For the weapon: [[return distance <= reach and bullet > 0]]',
    ],
    testler: {
      'Mermi yoksa saldıramaz': "Can't attack without bullets",
      'Tam menzil sınırında saldırabilir': 'Can attack at the very edge of its reach',
      'Hiç ölmeden 90': '90 with no deaths',
      'Hiç ölmeden 89': '89 with no deaths',
      'Bir kez ölen S alamıyor': 'One death means no S',
      '3 kez ölen bir harf düşüyor': '3 deaths drop one letter',
      '2 kez ölen harf kaybetmiyor': "2 deaths don't lose a letter",
    },
    ozet: 'When does the enemy fire, will the door open, which reward drops? You write all of these with a few conditions.',
    c: [
      [
        "In an `if` and `elif` chain, only the first part that's true runs. The code doesn't look at the rest.",
        [
          '30 is greater than 10 too, but after "hurt" is printed, the remaining `elif` is skipped.',
          'The limit of 20 is checked first, and 30 is above it.',
        ],
      ],
      [
        'The two `if` lines are separate questions, and 80 passes both. If the second one were `elif`, it would only print "run".',
        [
          'That would happen if the second one were `elif`. A separate `if` is always checked.',
          "`else` runs when the `if` right above it isn't true. 80 is greater than 20, so that one was true.",
        ],
      ],
      [
        'For `or`, one true condition is enough, and `and` needs both. The last `print` is outside the conditions, so it always runs.',
        [
          'For `and`, the character would have to be on the ground at the same time.',
          'The character isn\'t on the ground, but it has a wing. That\'s enough for `or`, so "jumped" is printed too.',
        ],
      ],
    ],
    denetim:
      "When you tap Run, the app calls your functions with different values and compares each result with the right one. Each of these tries is called a test. If the result is right, the test passes. One test isn't enough, because [[grade(95)]] can come out right while [[grade(75)]] is wrong.",
    sorular: [
      [
        'Say [[grade]] gives "A" for every score. Which test catches this bug?',
        ['grade(89), should be "B"', 'grade(90), should be "A"', 'grade(95), should be "A"'],
        '89 should have given "B", but it gave "A". A test only catches a bug if it tries a number the code gets wrong.',
        [
          'The function gives "A" for 90 too. That\'s also the right answer, so the test passes.',
          'The function gives "A" for 95 too. That\'s also the right answer, so the test passes.',
        ],
      ],
      [
        '90 and up should get "A", but the code says [[score > 90]]. Which test catches this?',
        ['grade(90), should be "A"', 'grade(91), should be "A"', 'grade(89), should be "B"'],
        '[[>]] and [[>=]] only give different results at exactly 90. If a rule has a limit, one of the tests should try that exact number.',
        [
          '91 is greater than 90, so the broken code gives "A" too.',
          '89 isn\'t greater than 90, so the broken code gives "B" too. The test passes and the bug stays hidden.',
        ],
      ],
    ],
    hg: [
      'An unlocked door should open for anyone. A locked one should open only if you have the key. Right now, neither opens.',
      "The sword costs 50 gold, and you have exactly 50. The shop won't sell it to you.",
      'Only the left and right keys should count as horizontal. The game counts the up key too.',
    ],
    h: [
      [
        'Someone with a key is stuck at a locked door. Do both conditions have to be true for the door to open?',
        "The door opens if you have a key or if it isn't locked in the first place. `and` needs both conditions, for `or` one is enough.",
      ],
      [
        'You have 50 gold, and the item costs 50 gold. What does the comparison say when the two numbers are equal?',
        'You should be able to buy it with exactly the right amount of money too. `>` left out the equal case, `>=` includes it.',
      ],
      [
        "The up key counted as horizontal. What's standing alone to the right of `or`?",
        '`or` looks at each side separately. `"right"` on its own is text that isn\'t empty, so it always counts as true. Write the comparison on both sides.',
      ],
    ],
    g: [
      [
        'The dungeon door should tell the player why it won\'t open. `door` should return `"locked"` if there\'s no key, `"low level"` if the level is below 5, and `"open"` otherwise.',
        'Ask about the key first. A player without a key should get `"locked"`, even at level 2.',
      ],
      [
        'An enemy with exactly 0 health is still standing. `is_dead` should return `true` when health is 0 too.',
        'The sign there now only catches negative health. Which sign includes 0?',
      ],
      [
        'Help the player out if they\'ve died more than 10 times: `difficulty` should return `"easy"` then, and `"normal"` otherwise.',
        'At exactly 10 deaths the result should still be `"normal"`, and at 11 it should be `"easy"`.',
      ],
      [
        "It's a stealth game: the guard notices you if you're in the light or running. But never if you drank an invisibility potion. `is_noticeable` should return whether you're noticed.",
        'The potion overrides the other two. Rule it out first, and a single "or" question is left.',
      ],
      [
        "It's a survival game: below 0 degrees you take 5 damage per second, and above 40 degrees you take 3. In between, the damage is 0. `weather_damage` should return this damage.",
        'Exactly 0 and exactly 40 degrees do no damage. Try these two numbers when you pick your signs.',
      ],
    ],
    zor: {
      title: 'Die and drop a letter',
      gorev: `Add the function [[final_grade(score, deaths)]]. It gives the real letter at the end of the level. The score is between 0 and 100.

- A player who died 3 or more times should get **one letter lower** than their score earned: B for A, C for B, F for C.
- Someone who never died and has at least 90 points should get "S".
- Everyone else gets whatever [[grade]] gives.`,
      hints: [
        'You already have the [[grade]] function. Call it instead of writing the letters again.',
        'To drop a letter, you could give [[grade]] a different score.',
        'The limits for the letters are 90, 70 and 50. How many points are between them?',
      ],
      ozet: 'Devil May Cry gives you a letter like S, A, B or C at the end of a level. Dying lowers the letter, so players come back to play the same level cleanly.',
    },
  });

  D('dongu', {
    yazi: {
      '# boş liste': '# empty list',
      '# liste artık [5]': '# the list is now [5]',
      'Düşman: ': 'Enemy: ',
      '# 5 bölüm, her birinde 3 yıldız': '# 5 levels, 3 stars in each',
    },
    b: {
      s: "Three enemies are about to spawn, and each one's number is printed on the screen. Which numbers do you see?",
      o: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3'],
      n: [
        'People count from 1, but [[range(3)]] starts counting at 0.',
        "That's four numbers. [[range(3)]] stops before it gets to 3.",
      ],
      a: "[[range(3)]] starts at 0 and stops before 3. That's still three numbers: 0, 1, 2. If you want to start at 1, write [[range(1, 4)]]. The last number is always left out.",
    },
    nasil: [
      'Square brackets make an empty list.',
      "[[range(1, 4)]] gives 1, 2 and 3. The last number isn't included. On each turn, [[i]] is the next number.",
      'The indented line runs once per turn. [[append]] adds the value to the end of the list.',
      "This line isn't indented under the loop, so it runs once, after the loop ends.",
    ],
    k: `A loop runs the same lines more than once. With a [[for]] loop, you know from the start how many times it will go round.

To create five enemies, you don't write the same line five times. You write it once and put it in a loop. On each turn, [[i]] takes the next value:

~~~
for i in range(3):         # 0, 1, 2
    print(i)
for i in range(1, 4):      # 1, 2, 3
    print(i)
for i in range(10, 0, -2): # 10, 8, 6, 4, 2
    print(i)
for enemy in ["spider", "bat"]:
    print(enemy)
~~~

- [[range(3)]] starts at 0 and stops before 3.
- [[range(1, 4)]] starts at 1 and stops before 4.
- The third number is the step. With [[-2]], it counts down by twos.
- The last loop goes through the values in the list, one by one.

### If you want the last number too

The end number is never part of the loop. To count from 1 to 3 with the 3 included, write one more as the end: 4.

### Collecting a result

If you're finding a total with a loop, create the variable before the loop and update it inside:

~~~
var gold = 0
for coin in [5, 10, 20]:
    gold += coin
print(gold)    # 35
~~~

### A common mistake

If you write [[var gold = 0]] inside the loop, the total is reset on every turn. At the end, all you have is the last coin.`,
    d: `Mistakes in loops usually show up at the start or the end: one turn too few or one too many. Once you've written a loop, check two things. What is [[i]] on the first turn, and what is it on the last?

**Don't delete items while you go through a list.** When you delete one, everything to its right moves one place to the left, and one item gets skipped. That's why the code below goes from the end to the start. The items that move have already been checked, so none are skipped.

Here's what the three numbers in [[range]] are: [[a.size() - 1]] is the number of the last item. The [[-1]] in the middle is the end, one below 0 so that 0 is included. The last [[-1]] is the step, so it goes back one on each turn.

**Value or number?** If you only need the value, write [[for d in enemies]]. If you also need to know which one it is, use [[for i in enemies.size()]].`,
    gorev: `Both functions will go through numbers one by one.

- [[total(n)]]: add up all the numbers from 1 to n, with n included. For 10 it should give 55, but right now it gives 45.
- [[squares(n)]]: multiply each number from 1 to n by itself and put the results in a list, in order. For 4 that's [[[1, 4, 9, 16]]], and for 0 it's an empty list.

In Godot, a list is called an [[Array]]. It holds several values in order. [[append]] adds a new value to the end.`,
    hints: [
      "It should be 55, but it's 45. Which number did the loop skip?",
      '[[range(n)]] stops before n. If you want n to count too, write [[range(1, n + 1)]].',
      'Set up the same loop in the second function. Inside it, write [[list.append(i * i)]].',
    ],
    testler: {
      '3 katlı piramit': 'Pyramid with 3 levels',
      '1 katlı piramit tek taş': 'With 1 level, a single stone',
      '5 katlı piramit': 'Pyramid with 5 levels',
      '0 kat boş liste': '0 levels, empty list',
    },
    ozet: 'You write a <code>for</code> loop to create ten enemies, to draw the 24 slots of an inventory, or to move all the bullets forward.',
    c: [
      [
        '`range(1, 4)` leaves out the last value: 1 + 2 + 3 = 6.',
        [
          'It would be 10 if 4 were added too. `range` stops before the end number.',
          "3 is how many times the loop runs. This code doesn't count the turns, it adds up the values of `i`.",
        ],
      ],
      [
        "For each turn of the outer loop, the inner one runs all 4 of its turns. 3 rows × 4 columns makes 12 boxes. You'd use the same structure to fill a map with tiles.",
        [
          'You added 3 and 4. The inner loop starts over for every row.',
          "For 4 × 4 you'd need four rows. `range(3)` gives three.",
          "That's only the boxes in one row. There are three rows.",
        ],
      ],
      [
        "It starts at 0, goes up by 5, and stops when it reaches 20. The end number isn't part of the loop.",
        [
          '20 is the end number, and the loop stops before it.',
          'The first number is 0. The step is only added after the first turn.',
        ],
      ],
    ],
    hg: [
      'Four power-ups multiply your damage by 1, 2, 3 and 4. Together they should make it 24 times stronger, but the result is 0.',
      'You landed three hits: 5, 8 and 2. The total should be 15, but the game says 5.',
      'There are five levels with 3 stars each, which makes 15. The game counts 12.',
    ],
    h: [
      [
        '1, 2, 3 and 4 are multiplied, but the result is 0. Which number does the multiplication start with?',
        'Whatever you multiply by 0, you get 0. Start at 0 when you add, and at 1 when you multiply.',
      ],
      [
        'Only the first hit was counted. What ends the loop before the second turn?',
        'With `return` inside the loop, the function ends on the first turn and only returns 5. Move it back one tab and the loop runs to the end.',
      ],
      [
        "12 stars is four levels' worth. Which numbers does `level` take? Count them one by one.",
        '`range(1, 5)` gives 1, 2, 3, 4, so the fifth level is skipped. If you want the last number too, write one more as the end.',
      ],
    ],
    g: [
      [
        "There's a chest in every room with an even number. `count_even(n)` should use a loop to count how many even numbers there are from 1 to n (n included). For 10, that's 5.",
        'A number is even if the remainder is 0 when you divide it by 2. `%` gives you the remainder.',
      ],
      [
        '`health_bar(n)` should put down one `#` for each point of health: `health_bar(5)` → `"#####"`. Right now the loop always runs 3 times, so fix that.',
        'The number in the parentheses decides how many times the loop runs. It should run as many times as there is health.',
      ],
      [
        'Poison deals 1 damage on the first turn, then doubles every turn (1, 2, 4, 8...). `poison(turn_count)` should return the damage on that turn.',
        "On turn 1 it hasn't doubled at all, and on turn 4 it has doubled three times. How much smaller is the number of doublings than the turn number?",
      ],
      [
        'Line up `n` enemies side by side: the first at x = 100, each one after that 50 pixels further right. `places(3)` → `[100, 150, 200]`.',
        "`range(n)` starts at 0. Find the calculation that gives 100 when `i` is 0 and 150 when it's 1.",
      ],
      [
        'Enemies whose health drops below 20 get scared and run away. `escaping(healths)` should count how many run.',
        "You don't need `range` here, you can go through the healths in the list directly. An enemy with exactly 20 health doesn't run.",
      ],
    ],
    zor: {
      title: 'Pyramid',
      gorev: `Write a pyramid drawer for your level editor. [[pyramid(n)]] should give back a pyramid with n levels, as a list of rows. A stone is [[#]], and an empty space is a dot.

[[pyramid(3)]] should give this:

- [["..#.."]]
- [[".###."]]
- [["#####"]]

All rows should be the same length. [[pyramid(0)]] should give an empty list.`,
      hints: [
        'Draw a pyramid with 4 levels on paper. How many dots and how many stones are in each row?',
        "Going down, the dots drop by one and the stones grow by two. You can work out both from the row's number.",
        'One loop goes through the rows. The loops inside it add characters to that row.',
      ],
      ozet: 'The stone staircases in Super Mario Bros. all follow the same rule. Games like Spelunky use small rules like that to make countless levels.',
    },
  });

  D('while', {
    yazi: {
      '3.000.000': '3,000,000',
      'zehir yakıyor': 'the poison burns',
      '# 5, 3, 1, -1 ve durur': '# 5, 3, 1, -1, then it stops',
      'Kat ': 'Floor ',
      'Yol: ': 'Distance: ',
      '# tuzak, üstünden atla': '# a trap, jump over it',
      'Adım ': 'Step ',
      '# büyü 20 mana': '# a spell costs 20 mana',
    },
    b: {
      s: 'The player is poisoned and will burn until their health runs out. [[while]] means "repeat as long as the condition is true". You opened the game and the screen froze! Why?',
      o: [
        'The health never goes down, so the loop never ends',
        'The health is 10, so the loop never starts',
        'The text appears too fast to see',
      ],
      n: [
        "10 is greater than 0, so the condition is true and the loop starts. If it never started, the game wouldn't freeze.",
        'Even with fast text, the loop would end and the game would go on. Is there anything here that ends this loop?',
      ],
      a: 'On every turn, the loop asks "is health greater than 0?" The health is always 10, so the loop never ends, and Godot never gets a chance to draw the screen. There has to be a line inside the loop that lowers the health.',
    },
    nasil: [
      "There's 1 slime at the start.",
      '[[while]] checks the condition before every turn. 1 is less than 20, so the loop runs.',
      '[[*=]] multiplies. The number of slimes becomes 3, then 9 on the next turn, then 27.',
      "27 isn't less than 20. The condition is false, so the loop ends and the next line runs.",
    ],
    k: `[[while]] is a loop that keeps going as long as its condition is true. Use it when you don't know from the start how many turns it will take.

Say your weapon has 7 bullets, and each shot uses 2. How many times can you fire?

~~~
var bullet = 7
var shots = 0
while bullet >= 2:
    bullet -= 2
    shots += 1
print(shots)  # 3
~~~

The bullets go to 5, 3 and 1. One bullet isn't enough for a shot, so the condition isn't true and the loop stops. It went round three times, so the result is 3.

### When is the condition checked?

[[while]] checks its condition at the start of every turn, and before the first one too. If the weapon has no bullets to begin with, the code never enters the loop and the result stays at 0.

### Cutting a turn or the loop short

- [[break]] leaves the loop right away.
- [[continue]] drops the current turn and moves on to the next one.

### A common mistake

There has to be a line inside the loop that changes the condition. In the example above, it's [[bullet -= 2]]. Delete it and there are always 7 bullets, the loop never ends and the game freezes.

### A loop doesn't wait

All the turns happen at once, in the same frame. This example counts three shots back to back, with no time passing between them. If you want some time between shots, you need a timer.`,
    d: `**[[for]] or [[while]]?** If you know the number of turns, use [[for]]. If something should go on **until something happens**, use [[while]].

**Don't wait with [[while]] in a game.** If you write [[while not door_open: pass]], Godot can't finish that frame and the game freezes. To wait, either check on every frame inside [[_process]], or use the [[await]] command you'll see later.

**Set a limit on the tries.** Imagine you're looking for a random empty spot on the map. If you say "keep trying until you find one" and the map is full, the loop never ends. The code below stops when it finds what it's looking for, and gives up after 100 tries if it doesn't. After the loop, [[found]] tells you why it stopped.`,
    gorev: `You can't know the answers to these two questions from the start. Keep trying until it's done, and count.

- [[hits_needed(health, damage)]]: how many hits does it take to kill the enemy? 10 health and 10 damage is 1 hit, 100 health and 30 damage is 4 hits. If health is 0 to begin with, it's 0.
- [[xp_level(xp)]]: which level do you reach with this much XP? Everyone starts at level 1. The first level-up costs 100 XP, the next 200, and the one after that 400. It always doubles. 299 should give 2, 300 should give 3, and 700 should give 4.`,
    hints: [
      'If you did it on paper, which number would change on every turn? When would you stop?',
      'For [[hits_needed]]: as long as health is greater than 0, lower the health and add 1 to the hits. For [[xp_level]], create two variables: the level and the price of the next one.',
      'Inside [[while xp >= required:]], write [[xp -= required]], [[level += 1]] and [[required *= 2]]. When the loop ends, [[return level]].',
    ],
    testler: {
      '100 can, 30 hasar, 10 iyileşme': '100 health, 30 damage, 10 healing',
      'İyileşmeyen boss eskisi gibi': "A boss that doesn't heal works as before",
      'Çok iyileşen boss hiç ölmüyor': 'A boss that heals a lot never dies',
      'Vurduğun kadar iyileşen de ölmüyor': 'One that heals as much as you hit never dies either',
      'Tek vuruşta ölen iyileşemiyor': "One that dies in a single hit can't heal",
      'Canı 0 olan boss': 'A boss with 0 health',
      'Son vuruş tam yetiyor': 'The last hit is exactly enough',
    },
    ozet: 'The XP from a big boss can take a player up three levels at once. You find out how many with <code>while</code>.',
    c: [
      [
        '20 → 10 → 5 → 2 → 1. Both numbers are whole, so 5 / 2 is 2. The loop runs 4 times.',
        [
          'You see five numbers, but the first one is the start. Count the divisions in between.',
          "When `x` is 2 the condition is still true, so there's one more division.",
        ],
      ],
      [
        "When the elevator reaches floor 4, `break` cuts the loop right there. The `print` line below it doesn't get a turn.",
        [
          '`break` runs before "Floor 4" is printed.',
          "On each turn, the floor number goes up by 1 before it's printed, so the first one is 1.",
        ],
      ],
      [
        "`while` checks its condition before the very first turn. If the tank is empty, the code never goes inside and the car doesn't move.",
        [
          'For even one turn, the fuel would have to be greater than 0. The condition is checked before the turn starts.',
          'No line in the code lowers the distance. `path` either goes up or stays the same.',
        ],
      ],
    ],
    hg: [
      'The enemy has 10 health and loses 3 every turn. It should be beaten on turn four, but the fight never ends.',
      'There are five steps, and the third is a trap. The character should skip it and go on, but it stops there.',
      'You have 60 mana and a spell uses 20. You should get three spells, but the game stops you at two.',
    ],
    h: [
      [
        'For the loop to end, the health has to go down. What is `health` after one turn?',
        "`health - 3` was worked out, but the result wasn't stored anywhere. The health never went down, so the loop went on forever.",
      ],
      [
        'The walk ended at step 2. When you reach the trap, should the whole loop stop, or should only that turn be skipped?',
        '`break` ends the whole walk. To skip a single turn and carry on, write `continue`.',
      ],
      [
        '60 mana is enough for three spells. How much mana is left after two, and does that number fit the condition?',
        'With exactly 20 mana left, you can cast one more spell. `>` left that case out, `>=` includes it.',
      ],
    ],
    g: [
      [
        "You're saving up for a new sword. You have `coins`, and you earn `earnings` more every day. `days_needed` should find how many days it takes to reach `target`. Use `while`.",
        "As long as you have less than the target, another day goes by. If you're there from the start, the answer is 0.",
      ],
      [
        'The rifle uses 3 bullets per shot, but the code only takes away 1. `shots_needed(9)` should be 3.',
        "The loop's condition is right. How many bullets does one turn take away?",
      ],
      [
        'The race is about to start: `countdown(3)` → `[3, 2, 1]`. Use `while` to add to the list until `n` is 0.',
        'There are two jobs on each turn: `n` goes into the list, then it drops by one. In the other order, you lose the 3.',
      ],
      [
        'Old graphics cards want images in sizes like 1, 2, 4, 8, 16... `texture_size(n)` should return the smallest size that an image of `n` pixels fits into.',
        'Start at 1 and keep doubling until the image fits. If `n` is exactly 8, the answer should be 8 too.',
      ],
      [
        "You fell into a well. Each turn you climb 5 meters, and if you haven't reached the top, you slip back 2. `turns_needed(depth)` should return how many turns it takes to get out.",
        "Check whether you've reached the top before you slip. In an 8-meter well, the second turn takes you from 3 meters to 8 and you're out.",
      ],
    ],
    zor: {
      title: 'The boss that heals',
      gorev: `This boss gains [[heal]] health after every hit. [[boss_hits(health, damage, heal)]] should tell you how many hits it takes to kill it.

- A boss whose health drops to 0 or below is dead and doesn't heal again.
- If the boss will never die, give back **-1**. The game shouldn't freeze.
- If health is 0 to begin with, give back 0.

Example: 100 health, 30 damage and 10 healing takes 5 hits.`,
      hints: [
        'Play the example on paper: 100, then 70 after the hit, then 80 after healing. Keep going.',
        'When does the loop never end? Compare what a hit takes away with what healing gives back.',
        'Even with lots of healing, a boss can die in a single hit. Check for that before you give back -1.',
      ],
      ozet: "Some bosses in World of Warcraft heal. If the team's damage is lower than the healing, the fight never ends, so the designers work out that number in advance.",
    },
  });

  D('intfloat', {
    yazi: {
      '# 3, küsurat gitti': '# 3, the fraction is gone',
      '# 7.0, ondalıklıya çevirir': '# 7.0, turns it into a float',
      ' dk ': ' min ',
      ' sn': ' sec',
    },
    b: {
      s: 'The player had 60 health, and 45 is left. What percent of the health bar is full? What appears on the screen?',
      o: ['0', '75', '0.75'],
      n: [
        'A calculator says 75. But here two whole numbers are divided, and everything after the decimal point is lost.',
        "0.75 is the real result of the division. The code doesn't keep it, and it multiplies by 100 afterwards too.",
      ],
      a: "When you divide two whole numbers, GDScript throws away everything after the decimal point. 45 / 60 is really 0.75, but here it became 0. And 0 times 100 is 0. There's no error message, so this one is hard to find.",
    },
    nasil: [
      'Both numbers are whole numbers ([[int]]). The result is a whole number too, and the part after the decimal point is dropped.',
      'If one of the numbers is a decimal ([[float]]), so is the result. Writing 2.0 instead of 2 is enough.',
      'If the value is in a variable, convert it with [[float()]]. You have to do it before dividing.',
    ],
    k: `GDScript has two kinds of numbers. An [[int]] is a whole number: 5, -2. A [[float]] is a number with a decimal point: 5.0, 0.25.

Whole numbers are fine for counting the potions in a bag. To find out how full a health bar is, you need decimals.

**If you divide two ints, the result is an int too**, and everything after the decimal point is thrown away:

~~~
print(7 / 2)         # 3
print(7 / 2.0)       # 3.5
print(float(7) / 2)  # 3.5
print(1 / 4 * 100)   # 0
~~~

- On the first line both sides are ints, so the half in 3.5 is gone.
- On the second and third lines one side is a float, so the result is exact.
- On the last line, [[1 / 4]] is already 0 at the start. Multiplying by 100 doesn't change that.

### Convert before you divide

When you work out a speed, a time or a percentage, turn one side into a float before you divide. If you're typing the number yourself, write [[2.0]] and not [[2]]. If it's a variable, use [[float(x)]].

### A common mistake

[[float(7 / 2)]] doesn't help. The part inside the parentheses is worked out first and gives 3, then that becomes 3.0. The half that was thrown away doesn't come back. [[float(7) / 2]] gives 3.5, because it converts before it divides.`,
    d: `**Don't compare floats with [[==]].** The computer can't store some decimals exactly, 0.1 for example, so it keeps a number that's very close. That's why two floats that look equal can turn out "not equal". Use [[is_equal_approx(a, b)]], which ignores small differences.

Keep money and item counts as ints too. If you collect gold 0.1 at a time, one day you might see 9.999999 on the screen.

**[[%]] gives the remainder of a division**, and it's very useful in games:

- [[i % 2]] tells you whether a number is odd or even.
- [[i % width]] gives you the column you're in on a map.
- [[(i + 1) % n]] goes back to the start when you reach the end of a list.

The last line below splits 13 items into groups of five. That makes 2 groups, with 3 items left over.`,
    gorev: `Both functions give the wrong result, but there's no error. Find the problem and fix it.

- [[average(a, b)]]: the middle of two numbers. For 3 and 4 it should give 3.5.
- [[percent(value, total)]]: what percent of the total is the value? For 1 out of 4 it should give 25.0.`,
    hints: [
      'Run it and look at the result. Why does [[average(3, 4)]] give 3 and not 3.5?',
      'When you divide two whole numbers, everything after the decimal point is lost. Turn one of them into a float before the division.',
      'Inside [[average]], divide by [[2.0]] and not 2. For [[percent]]: [[float(value) / total * 100.0]]',
    ],
    testler: {
      'Yarım can, yarım bar': 'Half health, half a bar',
      'Yarım kalan kare boş': 'A partly filled square stays empty',
      '99 can tam dolu görünmüyor': "99 health doesn't look full",
      'Tam can': 'Full health',
      '3 can bile 1 kare': 'Even 3 health shows 1 square',
      'Ölünce bar boş': 'The bar is empty when dead',
      'Üçte iki': 'Two thirds',
    },
    ozet: 'Health bars, progress percentages, times and speeds need floats. If your health bar always looks empty, first check whether you divided two ints.',
    c: [
      [
        'Dividing two ints throws away the fraction. If one side is a float, the result is a float too.',
        [
          'On the first line both numbers are whole, so the half is thrown away.',
          "Dividing whole numbers doesn't round up, it drops everything after the decimal point.",
        ],
      ],
      [
        'There are 4 slots: 0, 1, 2, 3. Moving on from the last one gives 4 % 4 = 0, and the weapon selection goes back to the start.',
        [
          '4 is only the result in the parentheses. After that, the remainder of dividing by 4 is taken.',
          'Slots are counted from 0, so the first number after going round is 0.',
        ],
      ],
      [
        "0.5 is a float, so the result is a float too. `int()` doesn't round, it drops everything after the decimal point.",
        [
          "`int()` doesn't round 4.5 up to 5, it leaves 4.",
          "On the first line `damage` hasn't been turned into an int yet, so 4.5 is printed.",
        ],
      ],
    ],
    hg: [
      "You have one of your four health left. A quarter of the health bar should be full, but it's empty.",
      "A critical hit should do 1.5 times the damage. 20 should turn into 30, but it's still 20.",
      "You've played for 135 seconds. The clock should show 2 minutes 15 seconds, but it says 15 minutes.",
    ],
    h: [
      [
        '1 of the 4 health is still there, but the bar is completely empty. What type are the two numbers being divided?',
        '1 and 4 are ints, so the division gave 0 and the health bar looked empty. Turn one into a float and you get 0.25.',
      ],
      [
        'The critical hit came out the same as a normal hit. Which number is the damage really multiplied by?',
        '`int(1.5)` is 1, so a critical hit is the same as a normal one. Multiply first, and convert to a whole number last.',
      ],
      [
        "There can't be 15 minutes in 135 seconds. What do `/` and `%` each find?",
        '`/` gives how many full minutes fit, and `%` gives how many seconds are left over. The code used `%` for the minutes too.',
      ],
    ],
    g: [
      [
        "You're drawing a health bar on the screen. For `bar_width`, the bar is `pixels` wide at full health and gets shorter in proportion as health drops. Work out how many pixels should be filled, and turn that into a whole number with `int()`.",
        "First find the ratio of health to `max_value`. It's a number between 0 and 1, so don't lose the fraction.",
      ],
      [
        'With the shield up, half of the damage gets through. `block` should give 3.5 for 7 damage, but the code gives 3.0. Fix the division.',
        "Right now two whole numbers are divided. It's enough to write one of them with a decimal point.",
      ],
      [
        'The bag has 5 boxes in each row, and the boxes are counted from 0. `column(i)` should return the position of box number `i` in its row. Box 5 is the start of a new row, so it gives 0.',
        'Box number 7 is at position 2. What does that 2 have to do with dividing 7 by 5?',
      ],
      [
        'A magazine holds 12 bullets. `magazine(bullet)` should return how many magazines you can fill all the way.',
        "A partly filled magazine doesn't count. What happens when you divide two whole numbers is useful this time.",
      ],
      [
        "The shop has a sale. `discounted(price, percent)` should return the new price: an item for 50 gold costs 40 gold with 20 percent off. The code there now doesn't give any discount.",
        'What does the part in the parentheses give for 20? Try dividing after you multiply.',
      ],
    ],
    zor: {
      title: "A health bar that doesn't lie",
      gorev: `The health bar is made of [[size]] squares. [[filled(health, max_health, size)]] should tell you how many of them are full, as a whole number.

- The bar should fill in proportion to the health, and a partly filled square should look **empty**. 55 out of 100 health on 10 squares is 5 full squares.
- A player with more than 0 health should have **at least 1** full square. Otherwise they'd think they're dead.
- If health is 0, the bar should be empty.`,
      hints: [
        'What happened when you divided two whole numbers? This time that trap helps you in some places and hurts in others.',
        'If you divide first, the result can be 0 right away. In what order should you multiply and divide?',
        "The rule of at least 1 square shouldn't turn 0 health into 1.",
      ],
      ozet: "In Assassin's Creed, the last bit of the bar holds more health than it seems to. Players feel like they got away by a hair.",
    },
  });

  D('metin', {
    yazi: {
      ' (Sv. ': ' (Lv. ',
      'Can: ': 'Health: ',
      'Kılıç': 'Sword',
      'Yay': 'Bow',
      '# "5", artık yazı': '# "5", now a string',
      'Kat ': 'Floor ',
      '%d. kat %d. oda': 'Floor %d, room %d',
      '# iki sayı': '# two numbers',
      'Puan: ': 'Score: ',
      ' sn': ' sec',
      'Mermi: ': 'Bullets: ',
      'Hız: ': 'Speed: ',
      'Selam, ad!': 'Hi, name!',
      'Selam, Can!': 'Hi, Max!',
      'Selam, ': 'Hi, ',
      'Ece': 'Mia',
      '"Can"': '"Max"',
      ' altın': ' gold',
      'kayit_': 'save_',
      'kral': 'king',
      'KRAL: Kaç!': 'KING: Run!',
      'Kaç!': 'Run!',
    },
    b: {
      s: "You want to show the player's health on the screen. What happens when these two lines run?",
      o: ['You get an error and nothing is printed', 'It prints Health: 5', 'It prints Health: health'],
      n: [
        "That's what you want, but [[+]] doesn't turn a number into text by itself.",
        "[[health]] isn't in quotes, so the 5 inside it is used and not its name. The problem is that this 5 is a number.",
      ],
      a: '[[+]] adds two numbers, and it also joins two strings. But with one string and one number, you get an error. Turn the number into a string first: [[str(5)]] gives you [["5"]].',
    },
    nasil: [
      '[[str]] turns the number into text. Now [[+]] can join two pieces of text.',
      '[[%d]] marks where the number goes. The [[%]] after the text puts the number there.',
      'For two numbers, write two [[%d]] and give the numbers in order inside square brackets.',
    ],
    k: `The type for text is [[String]], and you write it in quotes. You can join two strings with [[+]]. You can't join a string and a number, so [["Health: " + 5]] **gives an error**.

Think of a health display. The word "Health" stays the same, and the number next to it changes. There are two ways to put them together:

~~~
var health = 45
print("Health: " + str(health))  # Health: 45
print("Wave %d / %d" % [3, 8])   # Wave 3 / 8
print("Speed: %.1f" % 3.456)     # Speed: 3.5
~~~

On the first line, [[str()]] turns the number into a string, and [[+]] joins the two strings. On the other lines, [[%]] puts the numbers into their places inside the string.

### The symbols inside the string

These symbols say what goes there:

- [[%d]] is a whole number.
- [[%s]] is any value, usually text.
- [[%.1f]] is a number with one digit after the decimal point.

### More than one value

If you're giving more than one value, write them all inside square brackets. They're placed in the order they appear in the string. In the example, 3 took the place of the first [[%d]] and 8 the second.

### A common mistake

The number of symbols in the string must match the number of values you give. If you write [[%d]] twice and give one value, Godot gives an error.`,
    d: `**The string itself doesn't change.** [[name.to_upper()]] doesn't touch the string you have, it gives you a **new string** in capital letters. If you don't put it somewhere, it's lost. That's why [["orc"]] stays lowercase in the code below.

**Lining up numbers:** [[%03d]] turns 7 into 007, filling the missing digits with zeros at the front. Timers and score tables are written this way. Below, [[%02d]] is what makes 125 seconds show up as 02:05.

**Keep the name the player sees apart from the name the code uses.** If your code says [[if name == "Iron Sword"]], it stops working once you translate the game into another language. Let the code always look for [["sword"]], and show the translation on the screen.`,
    gorev: `The inventory should show the names of the items, but the code gives an error. The health text is unfinished too.

- [[tag(name_text, level)]]: for [["Sword"]] and 3, it should give [["Sword (Lv. 3)"]].
- [[health_text(health, max_value)]]: for 45 and 100, it should give [["Health: 45/100"]].

Match the spaces, the period and the parentheses exactly. [[String]] means text.`,
    hints: [
      "Run it and read the error. Which two things can't it join?",
      'To turn the number into a string, use [[str(level)]]. Or put [[%d]] inside the string and give the number after it.',
      'For the first one: [[name_text + " (Lv. " + str(level) + ")"]]. For the second: [["Health: %d/%d" % [health, max_value]]]',
    ],
    testler: {
      '65 saniye': '65 seconds',
      '9 saniye': '9 seconds',
      '0 saniye': '0 seconds',
      'Bir saate 1 saniye kala': '1 second before an hour',
      'Tam bir saat': 'Exactly one hour',
      '3725 saniye': '3725 seconds',
      '12 saat': '12 hours',
    },
    ozet: "You'll need this to show the score, the health and the damage numbers that pop up above an enemy.",
    c: [
      [
        '`%s` and `%d` are filled in order with the values in the square brackets: first "Slime", then 3.',
        [
          "These symbols aren't printed. The values take their place.",
          '`name` isn\'t in quotes, so the "Slime" inside it is used and not its name.',
        ],
      ],
      [
        'With strings `+` sticks them together, with numbers it adds. `str(5)` is a string now, so it gets stuck on too.',
        [
          '"5" and "3" in quotes count as strings, so they aren\'t added.',
          '`str(5)` turned the number into a string. The last line joins two strings as well.',
        ],
      ],
      [
        '`%04d` fills the number up to four digits with zeros at the front, like an arcade score. `%.1f` leaves one digit after the decimal point.',
        [
          'The 04 and the .1 in the string do something: one fills in digits, the other shortens the part after the decimal point.',
          'The zeros go at the front. If they went at the end, the score would change.',
          "The part after the decimal point isn't dropped completely, `.1` leaves one digit.",
        ],
      ],
    ],
    hg: [
      'The corner of the screen should show the score: "Score: 40". The game gives an error while putting that text together.',
      'The screen should show the bullets you have left and the full magazine: 6/30. The text never shows up.',
      "The character's speed is 4.5. The screen doesn't show the part after the point.",
    ],
    h: [
      [
        'Read the error message: the code is trying to join a string and a number. Which variable is the string, and which is the number?',
        "You can't join a string and a number with `+`. The score has to be turned into a string with `str()` first.",
      ],
      [
        'How many empty places are there in the string, and how many values are given?',
        'Two `%d` need two values. You give more than one value inside square brackets, in order. The 30 was forgotten here.',
      ],
      [
        'The speed is 4.5, but the screen shows 4. What kind of number is `%d` for?',
        '`%d` is for whole numbers, and it drops the fraction without telling you. For decimals, use `%.1f`.',
      ],
    ],
    g: [
      [
        'You\'re showing a time in a racing game. `duration` should return the seconds in the form `"2:05"`. `%02d` fills a number up to two digits.',
        '`"2:05"` is 125 seconds. Division finds the minutes, and `%` finds the seconds left over.',
      ],
      [
        'The villager should greet the player by name: `greeting("Mia")` → `"Hi, Mia!"`. Right now they call everyone "name".',
        'The `name` inside the quotes is just text. Put the name that the function receives in its place, and keep the comma and the exclamation mark.',
      ],
      [
        'This is the loot text: `loot(340)` → `"+340 gold"`.',
        "`n` is a number, so you can't join it to a string as it is. The `+` at the start of the result is part of the string.",
      ],
      [
        'To keep save files in order in a list, the number should always have three digits: `save_name(7)` → `"save_007"`.',
        "If you add zeros yourself, you'd have to do it for 42 too. The symbol that fills in digits does it for you.",
      ],
      [
        'In subtitles, the speaker\'s name is in capital letters: `subtitle("king", "Run!")` → `"KING: Run!"`. `who.to_upper()` takes care of the capitals.',
        "There should be a colon and a space in between. Only the speaker's name gets bigger, what they say stays the same.",
      ],
    ],
    zor: {
      title: 'Level time',
      gorev: `[[time_text(seconds)]] should turn seconds into a clock.

- 65 seconds should be [["01:05"]], and 9 seconds [["00:09"]]. Minutes and seconds always have two digits.
- Past one hour, the hours go in front, and they can have a single digit: 3725 seconds is [["1:02:05"]].

[[%02d]] writes a number with two digits, adding a 0 in front if it needs to.`,
      hints: [
        "With numbers, the [[%]] sign gives the remainder of a division. When you take the minutes out of 65 seconds, what's left?",
        'An hour is 3600 seconds. Take out the hours, then use the seconds that are left to find the minutes.',
        "3725 seconds is 62 minutes. But the screen shouldn't say 62.",
      ],
      ozet: "Speedrunners look at the time on the screen and change their route. If it said 1:2:5, they couldn't read it at a glance.",
    },
  });

  D('match', {
    yazi: {
      'kritik ıska': 'critical miss',
      'kritik vuruş': 'critical hit',
      '# silah ne?': '# which weapon?',
      '# ikisinden biri': '# either one',
      '# başka ne gelirse': '# anything else',
      'eşyayı aldın': 'you took the item',
      'eşyayı attın': 'you dropped the item',
      'tur bitti': 'turn over',
      '"Oyna"': '"Play"',
      'Çıkış': 'Quit',
      '"cim"': '"grass"',
    },
    b: {
      s: 'You wanted to move the character up 10 pixels, so you added 10 to y. The character went down! Why?',
      o: [
        'On the screen, y grows downward',
        'y is for moving left and right',
        'Gravity swallowed the 10 pixels right away',
      ],
      n: [
        'Moving left and right uses x. You changed y, so the character moved vertically.',
        'This line changes the position directly. Even without gravity, the character would go down 10 pixels.',
      ],
      a: "Godot measures from the top left corner of the screen. x grows as you go right, and y grows as you go down. To go up, you have to subtract from y. That's also why you used a negative number for the jump.",
    },
    nasil: [
      '[[match]] compares the value of [[item]] with the options below, in order.',
      '"bow" isn\'t the same as "sword". This part is skipped.',
      'You can list several options with commas. "bow" is here, so the result is 6.',
      '[[_]] runs when none of the options above match.',
    ],
    k: `[[match]] looks at a value and runs the part that fits it. If you're about to write a long row of [[elif]] lines for the same variable, [[match]] is easier to read.

Say the damage depends on the weapon:

~~~
match weapon:
    "sword":
        damage = 10
    "bow", "slingshot":
        damage = 6
    _:
        damage = 1
~~~

If the weapon is [["sword"]], the damage is 10. For a bow or a slingshot, it's 6. Values separated by a comma share the same part. [[_]] means "anything else".

### Which part runs?

Godot looks from top to bottom, runs the first part that fits, and leaves. [[_]] fits everything, so write it last. If you put it higher up, the parts below it never get a turn.

### Directions with Vector2

A [[Vector2]] holds a direction or a position, with an x and a y inside. The directions you'll use often are ready-made:

- [[Vector2.LEFT]] (-1, 0), [[Vector2.RIGHT]] (1, 0)
- [[Vector2.UP]] (0, -1), [[Vector2.DOWN]] (0, 1)
- [[Vector2.ZERO]] (0, 0)

In Godot, **y grows downward**. That's why up is negative.

### A common mistake

[[match]] doesn't treat a string and a number as equal. When it gets [["2"]], the part for [[2]] doesn't run. Capital letters matter too: [["Sword"]] and [["sword"]] are two different strings.`,
    d: `**Which one do you use, and when?**

- If you're asking about a range, [[if]]: [[health < 30]].
- If you'll do different things for certain values, [[match]].
- If all you need is a different number, a Dictionary: [[PRICE[kind]]].

**Always write the [[_]] part.** Tomorrow you might add a new weapon and forget about this spot. If you write [[_: push_warning("unknown weapon")]], Godot warns you.

**Diagonal speed:** Add right and up, and you get [[(1, -1)]]. Its length is about 1.41, so with the same speed the character moves 41% faster on a diagonal. [[normalized()]] keeps the direction and makes the length 1. Only [[Vector2.ZERO]] stays as it is, because it has no direction.`,
    gorev: `The player presses a key, and the game gives you the name of the key. You say which direction it is. There's also a die.

- [[direction_vector(key)]]: for [["left"]], [["right"]], [["up"]] and [["down"]], give one step in that direction. For anything else, give [[Vector2.ZERO]], so the character stops.
- [[dice_result(number)]]: [["critical miss"]] for a 1, [["critical hit"]] for a 6, and [["normal"]] for the ones in between.

A [[Vector2]] holds x and y together. [[Vector2.LEFT]] and [[Vector2(-1, 0)]] are the same thing: one step to the left.`,
    hints: [
      'When you go up, does y grow or shrink?',
      'Add the other three keys below the [["left"]] part. The directions are ready-made: [[Vector2.RIGHT]], [[Vector2.UP]], [[Vector2.DOWN]]. Keep [[_]] at the very end.',
      'Inside [[dice_result]], write [[match number:]]. Below it, add [[1:]], [[6:]] and [[_:]]. Each one should [[return]] its own text.',
    ],
    testler: {
      'up → (0, -1): y yukarı doğru azalır': 'up → (0, -1): y gets smaller going up',
      'Tek tuş eskisi gibi': 'A single key works as before',
      'Çapraz gidiyor': 'Moves diagonally',
      'Çapraz daha hızlı değil': "Diagonal isn't faster",
      'Karşılıklı tuşlar birbirini götürüyor': 'Opposite keys cancel out',
      'Üç tuş: sol, sağ, yukarı': 'Three keys: left, right, up',
      'Bilinmeyen tuş etkisiz': 'An unknown key does nothing',
      'Tuş yoksa duruyor': 'Stops when there are no keys',
    },
    ozet: "With <code>match</code>, you pick what an enemy does based on its type, or the next line of dialogue based on the player's answer.",
    c: [
      [
        '`match` runs the first part that fits and leaves. The underscore only runs if none of them fit.',
        [
          "`_` doesn't run every time. Once a part for the bow is found, it doesn't get a turn.",
          'The first part is for the sword and the axe, and you have a bow.',
        ],
      ],
      [
        '"E" and "e" are different strings, so none of the parts fit. There\'s no `_` part either, so `match` is passed over without a message.',
        [
          'The letter that came in is a capital "E", but the part says lowercase "e".',
          "You didn't take the item, because the letters don't match. The last `print` is outside `match`, so it always runs.",
          'The "q" part only runs for "q", and "E" doesn\'t fit that one either.',
        ],
      ],
      [
        'In Godot y grows downward, and `Vector2.UP` is (0, -1). Going up makes y smaller.',
        [
          "You'd get 60 by going down. `Vector2.UP` makes y smaller.",
          'The "up" part does run, and it changes the position by 10 pixels.',
        ],
      ],
    ],
    hg: [
      'A potion costs 25 gold in the shop. The shopkeeper says it costs 0.',
      "In the menu, 1 starts the game and 2 quits. You pressed 2, but the menu didn't recognize it.",
      'Pressing up should move the character up. This one goes down.',
    ],
    h: [
      [
        '`match` looks from top to bottom. When "potion" comes in, which part is the first that fits?',
        "`_` fits everything. If it's at the top, the parts below it never get a turn. Move it to the end, or write a specific value in its place.",
      ],
      [
        'A "2" came from the keyboard, but no part was found for it. Compare how the two parts are written.',
        'A key from the keyboard is a string: `"2"`. The part had the number 2. `match` looks at the type too, and it doesn\'t treat these two as equal.',
      ],
      [
        'Up and down return the same direction. Which way does y grow on the screen?',
        "To go up, y has to be negative. It's the opposite of the axis from math class, so it's easy to mix up.",
      ],
    ],
    g: [
      [
        'The player is dizzy and moves in the opposite direction of the key they press. `opposite`: `"left"` ↔ `"right"`, `"up"` ↔ `"down"`. For an unknown direction, return `""`.',
        'You need four parts for four directions. If none of them fit, the `return ""` at the bottom runs anyway.',
      ],
      [
        '`bullet(weapon)` knows the pistol, but not the shotgun. Add a part that returns 6 for `"shotgun"`.',
        'Use the `"pistol"` part as an example. The new part should start at the same indent.',
      ],
      [
        'The color of an item should tell you how many stars it\'s worth. `stars`: 1 for `"gray"` and `"white"`, 3 for `"blue"`, 5 for `"gold"`, and 0 for any other color.',
        'Gray and white give the same result. You can write them in a single part, with a comma.',
      ],
      [
        'The ground should change the speed. `ground_speed`: 1.5 times the speed on `"ice"`, half of it in `"mud"`, and the same on any other ground.',
        'The `return speed` for other kinds of ground is ready. You only need to check for two kinds before it.',
      ],
      [
        'You\'re on a ladder: `"w"` should take you 16 pixels up, and `"s"` 16 pixels down. With any other key, you stay where you are. `climb` should return the new position.',
        '`Vector2.UP` is a direction one pixel long, and you need 16 pixels. Add the movement to the current position.',
      ],
    ],
    zor: {
      title: 'Two keys at once',
      gorev: `The player can now press several keys at once. [[move(keys)]] should take the list of keys that are pressed and give back a single direction.

- When [["up"]] and [["right"]] are pressed together, the character should go diagonally, but **no faster than when it goes straight**. The length of the result should be at most 1.
- [["left"]] and [["right"]] pressed together should cancel out.
- Unknown keys shouldn't change anything. If the list is empty, give back [[Vector2.ZERO]].`,
      hints: [
        'You already have the [[direction_vector]] function. You can call it for each key.',
        'You can add Vector2 values. What do you get when you add up and right?',
        "The length of the diagonal sum is more than 1. There's a ready-made function that brings the length down to 1, and its name comes from the word normal.",
      ],
      ozet: 'In the original GoldenEye, running diagonally was faster than running straight. Speedrunners finished levels running sideways.',
    },
  });

  D('bos-u', {
    k: "There's no starter code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `When the game starts, draw this tower on the screen:

~~~
  /\\
 /  \\
|    |
|    |
| [] |
|    |
|    |
| [] |
|    |
|    |
| [] |
|    |
|    |
| [] |
======
~~~

There's only one rule: use [[print]] at most **5 times** in your code. Look at which floors have windows.

When you're done, try making the tower 30 floors high. How many places in the code did you have to change?`,
    hints: [
      "The tower has three parts: the roof, the floors and the ground. You'll draw the roof and the ground once each.",
      'Let a [[for]] loop draw the floors. Which ones have windows? 3, 6, 9, 12.',
      'If a number divides evenly by 3, the remainder you get with [[%]] is 0. [[range(1, 13)]] counts from 1 to 12.',
    ],
    testler: {
      'Kule aynen çiziliyor': 'The tower is drawn exactly',
      'En fazla 5 print var': 'There are at most 5 prints',
    },
    mesaj: {
      'Kodunda {0} print var. Birbirine benzeyen satırları bir döngüye çizdir.':
        'Your code has {0} print calls. Let a loop draw the lines that look alike.',
      'Kodunda hiç print yok.': "There's no print in your code.",
    },
    ozet: 'If you want code to build a level, a loop builds the parts that repeat, and a condition picks the ones that are different.',
    plan: [
      'Print the roof.',
      'Print the twelve floors with a loop.',
      'If the floor number divides evenly by 3, pick the one with a window.',
      'Print the ground.',
    ],
  });

  D('ara-duvar', {
    ara: 'Practice task. One function, one loop.',
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    gorev: `Your character is climbing an icy wall. Each move takes it up [[climb]] meters. If it still hasn't reached the top, it slips back [[slip]] meters.

[[moves_to_top(height, climb, slip)]] should tell you how many moves it takes to get there. Once it reaches the top or goes past it, it doesn't slip anymore. [[climb]] is always greater than [[slip]].

Example: the wall is 10 meters, and it climbs 4 and slips 1. It gets there in three moves: up to 4, then from 3 to 7, then from 6 to 10.`,
    hints: [
      'Write the example down on paper. Which two numbers change on every move?',
      "One is how many meters up you are, and the other is how many moves you've made. You don't know from the start how many turns it will take, so use [[while]].",
      'Right after the climb and before the slip, you need to check something. What?',
    ],
    ozet: 'In Celeste, your stamina drops while you hold on to a wall. Designers do the same kind of math when they draw the walls: can the player get up here before their stamina runs out?',
  });

  D('boss-t', {
    yazi: { '(%%%d)': '(%d%%)', '(%25)': '(25%)', '(%33)': '(33%)' },
    boss: 'Giant Slime',
    k: `The Giant Slime is blocking the exit! It has as much health as there are tests, and **every test you pass hits it**. You can run your code as many times as you like. When its health runs out, it falls.

There's nothing new here. You'll use variables, conditions, loops, strings and [[match]].`,
    gorev: `Before a fight, the player asks "can I beat this one?" Write the code that works out the answer.

- [[hit(power, armor, element)]] should give the damage of a single hit. [["fire"]] doubles the power, [["ice"]] halves it, and other elements don't change it. The armor is subtracted after that. The result should be a whole number, so drop the fraction. Every hit takes at least 1 health.
- [[turns_to_win(health, power, armor, element)]] should give the number of hits it takes to kill the slime. If the slime is still alive after a hit, it **gets 2 health back**. If it can never be beaten, give back [[-1]].
- [[report(title, health, max_value)]] should give text like [["Slime: 30/120 (25%)"]]. The percentage should be a whole number.`,
    hints: [
      "Play the fight on paper. The slime has 10 health, and your hit is 4. What's its health after each turn?",
      "Your hit takes 2 health, and the slime gets 2 back. When does the loop end then? Check for this before the loop. But a slime that dies on the first hit can't get any health back.",
      'If you divide two whole numbers to find the percentage, the fraction is lost. Put one of them inside [[float()]]. To show a [[%]] sign in the text, write [[%%]].',
    ],
    ozet: 'In an RPG, a screen that answers "how many hits to kill this dragon?" uses functions like these. If an enemy heals and your damage is low, the fight never ends, and it\'s good to show the player that in advance.',
    plan: [
      '<code>hit</code> first. The math of the fight depends on it, and it has four tests.',
      "Then <code>turns_to_win</code>, but write it as if the slime didn't get health back.",
      'Once that works, add the 2 health. Leave the case where the fight never ends for last.',
      "<code>report</code> doesn't depend on anything, so you can switch to it when you get stuck.",
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
