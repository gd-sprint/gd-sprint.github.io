/* lessons_starter.js — the first five English lessons. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('uyandir', {
    yazi: {
      'Hız: ': 'Speed: ',
      'Yürüme ': 'Walk ',
      'Koşu ': 'Run ',
      '# bir sayıya isim verir': '# gives a number a name',
    },
    b: {
      s: "You press the keys, but the character doesn't move. The code that moves it is running, though. What do you think is wrong?",
      o: ['[[SPEED]] is 0', '[[direction]] is misspelled', 'The keys are broken'],
      n: [
        'A misspelled name would give you an error message. This code runs.',
        'The keys work. Press right and [[direction]] becomes 1. What does that number get multiplied by?',
      ],
      a: "The character's speed is [[direction * SPEED]]. When [[SPEED]] is 0, the result is always 0 too. Whichever way you press, there's no speed.",
    },
    k: `A constant is a name you give to a value. You write it with [[const]], and it doesn't change while the game runs.

The character's horizontal speed is two numbers multiplied together. [[direction]] says which way to go, and [[SPEED]] says how many pixels to move per second:

~~~
const SPEED = 0.0
~~~

The code that moves the character is already written, and it gets the speed from this line. Change the number here and the character's speed changes too. You'll see other lines in the task too. Skip them for now. You'll get to them in later lessons.

### Try it

Type 100 and walk, then type 200. How many seconds does it take to cross the same platform?`,
    gorev: `Wake up the character! It should walk right when you press right, and left when you press left. You only need to change one number.

Tap **Run**. Once the tests pass, you get to walk the character yourself.`,
    hints: [
      "Where do you see a 0 in the code? That's the only thing you'll touch.",
      'Delete [[0.0]]. Type a number greater than 0 instead, like 200.',
      'Write this: [[const SPEED = 200.0]]',
    ],
    testler: {
      'Sağa basınca karakter yürüyor': 'The character walks when you press right',
      'Sola da yürüyor': 'It walks left too',
    },
    ozet: "You'll do this a lot when you make games: change a number, run it, try it, change it again.",
    c: [
      [
        '200 goes where it says `SPEED`. The second line adds 50 to it and prints 250.',
        [
          "`SPEED` isn't in quotes, so its value gets printed, not its name.",
          "Both are numbers, so `+` adds them. It doesn't put them side by side.",
        ],
      ],
      [
        'The names are replaced by their values, which gives 3 × 20.',
        [
          "You'd get 320 by writing 3 and 20 next to each other. `*` multiplies.",
          'There are no quotes, so you get the result, not the calculation itself.',
        ],
      ],
    ],
    hg: [
      "The character should walk at 300 pixels per second. Right now it doesn't move at all.",
      'The character should walk at 100 and run at 250. Right now running is no faster than walking.',
    ],
    h: [
      [
        'The value on the screen is `SPEED`. Which line gives it that value?',
        'The `print` line is fine. It prints whatever `SPEED` is. Change the 0 to 300 and the output is right too.',
      ],
      [
        'The walking speed is correct, only the running speed is wrong. Which constant holds that number?',
        "`SPEED` is the walking speed and `RUN` is the running speed. Both were 100, so the run key didn't change anything.",
      ],
    ],
    g: [
      [
        'The character barely jumps. Set `JUMP_VELOCITY` to 500.',
        'Only change the number to the right of the equals sign. The name stays the same.',
      ],
      [
        'The player dies in one hit. Set `MAX_HEALTH` to 100.',
        "The player's health comes from the constant `MAX_HEALTH`. What number is next to it now?",
      ],
      [
        "The enemy is faster than you, so you can't get away. Keep `SPEED` at 200 and bring `ENEMY_SPEED` down to 120.",
        "There are two constants. Change the one that holds the enemy's speed.",
      ],
    ],
    zor: {
      title: 'Upside-down world',
      gorev: `The character is under a spell! Now **pressing right moves it left**, and pressing left moves it right. It's also **twice as fast**.

Don't touch the [[SPEED]] line. Make the character move at twice that number.`,
      hints: [
        '[[SPEED]] stays the same. So on which line can you change the speed?',
        '[[direction]] is 1 for right and -1 for left. What could you multiply it by to flip its sign?',
        'One number can both flip the direction and double the speed.',
      ],
      ozet: 'Many games have a "confusion" spell that reverses your controls. This is what it does in code: it multiplies the direction by a negative number.',
    },
  });

  D('merhaba', {
    nasil: [
      'When the game starts, Godot runs [[_ready]] once. The lines inside start one tab in.',
      'Text inside quotes shows up exactly as you wrote it.',
      'Now the next line. Every [[print]] writes on a new line.',
      'No quotes here. Godot does the math first, then prints the result.',
    ],
    yazi: {
      'Merhaba, Godot!': 'Hello, Godot!',
      'Oyun başlıyor': 'Game starting',
      'Oyunun adı': 'This game is',
      'Kule': 'Tower',
      '"Selam"': '"Hi"',
      '# yazı tırnak içinde': '# text goes in quotes',
      'Can: ': 'Health: ',
      'Hazır': 'Ready',
      'Başla': 'Go',
      'Kapı açıldı': 'Door opened',
      'Tuzak!': 'Trap!',
      'Altın: ': 'Gold: ',
      'Dalga': 'Wave',
      'Oyun hazır': 'Game ready',
      'Kritik vuruş!': 'Critical hit!',
      'Hasar: ': 'Damage: ',
      'Devam ediyor': 'Still playing',
      'Oyun bitti': 'Game over',
      'Boss geldi': 'Boss arrived',
      'Kapı kapandı': 'Door closed',
      'Müzik başladı': 'Music started',
      'Puan: ': 'Score: ',
    },
    b: {
      s: 'The only difference between these two lines is the quotes. What do you think shows up on the screen?',
      o: ['First 2 + 3, then 5', '5 both times', '2 + 3 both times'],
      n: [
        "On the first line, the calculation is inside quotes. Godot treats it as text and doesn't work it out.",
        'The second line has no quotes, so Godot adds the numbers first.',
      ],
      a: "Text inside quotes is printed exactly as it is. Without quotes, Godot works it out first and prints the result. You've seen [[_ready]] in earlier questions too. It runs once, when the game starts.",
    },
    k: `A script is a code file that tells a node what to do. A node is one piece of the game, such as a character, a sound or a button.

Some things happen once, when the game starts. Filling the player's health is one of them. You write these inside [[_ready()]]:

~~~
extends Node

func _ready():
    print("Hi!")
    print(7 * 2)   # prints 14
~~~

### Line by line

- [[extends Node]] says what kind of node the script is written for.
- [[func _ready():]] starts a function. Godot calls it once, when the node has entered the scene and is ready. The line ends with [[:]].
- [[print()]] writes whatever is in the parentheses to the output panel. The first line shows the text Hi!, the second shows the result of the calculation.
- Anything after [[#]] is a note. Godot doesn't run it.

The lines inside the function are **indented by one tab** and run in order, from top to bottom. Each [[print]] writes on a new line.

### A common mistake

Don't forget the underscore at the start of [[_ready]]. If you write [[ready]], you won't get an error message, but Godot won't call the function and the screen stays empty.`,
    d: `While the game is open, Godot keeps repeating the same jobs: it checks the keys, moves the characters and draws the screen. Each repeat is called a **frame**. It also calls some functions by itself at the right moment:

- [[_ready]] when the node is ready,
- [[_process]] on every frame,
- [[_input]] when there's input, like a key, the mouse or a touch.

These names start with an underscore. You write what's inside them, and Godot does the calling.

**Tabs or spaces?** Don't mix them when you indent. They look the same on the screen, but Godot gives an error.

**Print the name of the value too.** If all you see is [[5]], you can't tell whether it's the health or the score. The code below puts a name before the value. [[prints]] adds a space between the values you give it.`,
    gorev: `When the game starts, print two lines. First [[Hello, Godot!]], then [[Game starting]] below it.

Copy the comma, the exclamation mark and the capital letters exactly.`,
    hints: [
      'Which command did you use to write on the screen? How many times do you need it for two lines?',
      'Delete the [[pass]] line. Write two [[print]] lines in its place, one below the other, both indented by one tab.',
      'The first line is [[print("Hello, Godot!")]]. On the second line, only the part inside the quotes changes.',
    ],
    testler: {
      'Çıktı iki satır: "Merhaba, Godot!" ve "Oyun başlıyor"':
        'The output is two lines: "Hello, Godot!" and "Game starting"',
      'Geri sayım ve Başla!': 'The countdown, then Go!',
      'Oyun bitti yazıyor': 'It prints Game over',
      'Altın: 45 yazıyor': 'It prints Gold: 45',
      'Sahne doğru sırada': 'The scene is in the right order',
      'İki satır da doğru': 'Both lines are correct',
    },
    ozet: "Filling the player's health and starting the music go inside _ready. And when something goes wrong, the first thing you do is check the values with print.",
    c: [
      [
        '`print` writes the values between the commas side by side, with no space in between. The space here comes from inside the text `"Health: "`. `2 + 3` has no quotes, so it gets worked out.',
        [
          "`2 + 3` isn't in quotes, so it gets worked out.",
          "The comma is there to separate the two values. It isn't printed.",
        ],
      ],
      [
        'A line that starts with `#` is a note, so Godot skips it. The multiplication is outside the quotes, so it gets worked out.',
        [
          "The trap line starts with `#`, so it doesn't run.",
          '`4 * 5` is outside the quotes, so its result is printed.',
        ],
      ],
      [
        '`print` writes values side by side with no space. `prints`, with an s at the end, puts a space between them.',
        [
          'Only `prints` adds the space. The first line uses `print`, and there\'s no space at the end of the text "Wave".',
          "Commas separate the values. They don't show up on the screen.",
        ],
      ],
    ],
    hg: [
      'When the game opens, it should say "Ready" and then "Go". It stops with an error at the second one.',
      'When the game opens, the screen should say "Game ready". The game opens, but the screen stays empty.',
      'A critical hit triples 8 damage. The screen shows the calculation instead of the result.',
    ],
    h: [
      [
        "Compare the two `print` lines. In which one can't Godot tell that the word is text?",
        "Text goes in quotes. Without them, Godot took the word `Go` for a variable name and couldn't find a variable called that.",
      ],
      [
        'There\'s no error message, but "Game ready" wasn\'t printed either. So nobody is calling the function. What name does Godot look for at the start?',
        'Godot looks for the name `_ready`, underscore included. If you write `ready`, Godot shows no error, but nobody calls the function.',
      ],
      [
        'The screen shows the calculation where the damage should be. When does Godot leave a calculation alone?',
        "Everything inside quotes is plain text, and Godot doesn't work it out. Take the calculation out of the quotes and you get 24.",
      ],
    ],
    g: [
      [
        'Inside `_ready()`, print the numbers 3, 2, 1 on separate lines, then `Go!`.',
        "Each `print` starts a new line. Numbers don't need quotes. What about `Go!`?",
      ],
      [
        'The player is dead, but the screen still says `Still playing`. Change the text to `Game over`.',
        "Only change what's between the quotes. Match the capital letters in the task.",
      ],
      [
        'The chest has 3 pouches with 15 gold in each. Let the code do the multiplying, and make the output `Gold: 45`.',
        'The number of pouches is already in the code. The multiplication sign is `*`, and the calculation goes outside the quotes.',
      ],
      [
        'The boss scene is out of order. Sort the lines: first `Door closed`, then `Music started`, and `Boss arrived` last.',
        'Code runs from top to bottom. If the boss comes last, where should its line go?',
      ],
      [
        "It's the end-of-level screen. You beat 3 waves of 8 slimes. The first line is `Slime: 24`. Each slime is worth 10 points and there's a bonus of 50 on top, so the second line is `Score: 290`. Leave the math to the code.",
        'Put the text in quotes, then the calculation after a comma, without quotes. Do you get the bonus for every slime, or just once?',
      ],
    ],
    zor: {
      title: 'One print, three lines',
      gorev: `Print these three lines. But use **only one** [[print]] in your code.

- Hello, Godot!
- This game is "Tower"
- Game starting

Inside text, [[\\n]] means "go to the next line". [[\\"]] puts a quote mark in the text without ending it.`,
      hints: [
        'Everything you write between the quotes counts as one piece of text. Going to the next line can be part of it.',
        'Put all three lines into one piece of text. What goes between them?',
        "There's a quote mark on both sides of Tower. Both need the same symbol.",
      ],
      js: {
        0: T => {
          const r = root.GDEngine.runFree(T.src);
          if (r.err) return r.err;
          const l = r.out.map(String).join('\n').split('\n'),
            b = ['Hello, Godot!', 'This game is "Tower"', 'Game starting'];
          for (let i = 0; i < 3; i++)
            if (l[i] !== b[i]) return `Line ${i + 1} was "${l[i] === undefined ? '' : l[i]}". It should be "${b[i]}".`;
          return l.length === 3 ? true : `Your code printed ${l.length} lines. It should print 3.`;
        },
      },
      ozet: 'Games often store a long line of dialogue as one piece of text. Symbols inside it say where the box should go to the next line.',
    },
  });

  D('zipla', {
    yazi: {
      '# sayacı doldur': '# fill the timer',
      '# geçen süreyi düş': '# subtract the time passed',
      'kapı hâlâ açık': 'the door is still open',
    },
    b: {
      s: 'You pressed jump right at the edge, but the character fell. "I pressed it!" It turns out you were two frames late. What would you change in the game so that this jump counts too?',
      o: [
        'Allow a jump for a short time after leaving the edge',
        'Always allow a jump in the air',
        'Show on the screen which frame the key was pressed',
      ],
      n: [
        "Then the character could jump again and again in the air, and pits wouldn't mean anything.",
        "The player would see that they were late, but they'd still fall.",
      ],
      a: 'If the character left the ground less than 0.1 seconds ago, you still accept the jump. This is called coyote time, and platformers use it a lot.',
    },
    k: `In Godot, up is the negative direction. When you jump, the vertical speed becomes a negative number. Gravity increases it every frame. At 0 the character is at the top of the jump, and once it turns positive the character starts to fall.

After gravity and the jump itself, you'll add four things:

- **Variable height:** Let go of the key early and the character jumps lower.
- **Maximum fall speed:** The character doesn't keep speeding up forever while falling.
- **Coyote time:** You can still jump right after you walk off an edge.
- **Jump buffer:** If you press just before landing, the game remembers it and jumps when you land.

### Late and early presses

The last two look alike, but they cover different cases. Coyote time helps a player who presses late, and the jump buffer helps one who presses early. Both are written with a timer:

~~~
if is_on_floor():
    coyote = COYOTE      # fill it on the ground
else:
    coyote -= delta      # count down in the air
~~~

While the character is on the ground, the timer stays full. Once it leaves the ground, the timer counts down. You allow a jump as long as there's time left.

### A common mistake

Remember to reset the timers after a jump. If there's time left on them, the player can jump a second time in the air.

The walking code is ready. You'll add one thing in each step.`,
    d: `You can calculate the numbers for a jump instead of finding them by trial and error. Decide how many pixels the character rises and how many seconds it takes to reach the top:

- Gravity = [[2 * height / duration²]]
- Starting speed = [[gravity * duration]]

The code below tries a height of 48 pixels and a time of 0.4 seconds. When you use the speed in your game, put a minus sign in front, because up is negative.

**Making the fall heavier:** Try multiplying gravity by 1.5 after the top of the jump. The character reaches the same height but comes down faster.

**Why a timer and not a [[bool]]?** A [[bool]] only answers "did it happen?" Here you're asking "how long ago did it happen?" A timer that counts down knows that too.`,
    hints: [
      '[[is_on_floor()]] tells you whether the character is on the ground.',
      'Write [[if not is_on_floor():]] and increase [[velocity.y]] below it. Multiply the increase by [[delta]].',
      'Put these lines before [[move_and_slide()]].',
    ],
    steps: [
      {
        baslik: 'Gravity',
        gorev: `Your walking code is ready, and you'll build on it.

The character hangs in the air. On every frame that it isn't on the ground, it should speed up downward. [[GRAVITY]] says how much speed it gains per second.

This is an acceleration too. What did you multiply [[ACCELERATION]] by in the walking lesson?

The tests look for these names: [[const GRAVITY = 1500.0]].`,
        hints: [
          '[[is_on_floor()]] tells you whether the character is on the ground.',
          'Write [[if not is_on_floor():]] and increase [[velocity.y]] below it. Multiply the increase by [[delta]].',
          'Put these lines before [[move_and_slide()]].',
        ],
      },
      {
        baslik: 'Jump',
        gorev: `When you press the [[jump]] key, the character should jump if it's on the ground. Holding the key down shouldn't make it jump over and over.

In Godot, up is negative, and that's why [[JUMP_VELOCITY]] is negative. With these numbers the character rises about 3 tiles.

The tests look for these names: [[const JUMP_VELOCITY = -560.0]].`,
        hints: [
          "[[just_pressed]] is only true on the first frame you press the key. Holding it doesn't count.",
          'The condition is [[Input.is_action_just_pressed("jump") and is_on_floor()]].',
          'When the condition is true, write [[velocity.y = JUMP_VELOCITY]].',
        ],
      },
      {
        baslik: 'Variable height and fall limit',
        gorev: `Add two more things to the jump:

- If the key is released early, the jump should stay short. If the character is still going up, cut its vertical speed to 0.4 times what it was.
- The fall speed should never go above [[MAX_FALL_SPEED]].

The tests look for these names: [[const MAX_FALL_SPEED = 700.0]].`,
        hints: [
          'If [[velocity.y]] is negative when the key is released, the character is going up. Multiply the speed by 0.4 then.',
          'For the fall limit, write [[velocity.y = min(velocity.y, MAX_FALL_SPEED)]]. It changes nothing on the way up.',
          'Put both right before [[move_and_slide()]].',
        ],
      },
      {
        baslik: 'Coyote time',
        gorev: `The character should still be able to jump within 0.1 seconds of walking off an edge. Keep a timer: full on the ground, counting down in the air. From now on, the jump should check this timer and not the ground.

Watch out: right after a jump, there's still time left on the timer. What happens if you don't reset it?

The tests look for these names: [[const COYOTE = 0.1]], [[var coyote = 0.0]].`,
        hints: [
          'Split the [[if not is_on_floor()]] part of your gravity code in two: [[if is_on_floor(): ... else: ...]]. Fill the timer on the ground, count it down in the air.',
          'Make the jump condition [[if Input.is_action_just_pressed("jump") and coyote > 0:]]',
          'Write [[coyote = 0.0]] when you jump. Otherwise the character can jump once more in the air.',
        ],
      },
      {
        baslik: 'Jump buffer',
        gorev: `A jump pressed just before landing should count too. Pressing the key fills a second timer, and it counts down every frame.

If there's time left on both timers, the character jumps and both are reset.

The tests look for these names: [[const BUFFER = 0.1]], [[var buffer = 0.0]].`,
        hints: [
          'Now you\'ll ask "was it pressed in the last 0.1 seconds?" and not "was it pressed right now?"',
          'Split the old condition ([[just_pressed and coyote > 0]]) in two. First fill the timer or count it down, then ask [[if buffer > 0 and coyote > 0:]].',
          'Reset both when you jump: [[buffer = 0.0]] and [[coyote = 0.0]].',
        ],
      },
    ],
    testler: {
      'Havadan düşer ve zemine iner': 'Falls from the air and lands on the ground',
      'Sağa/sola yürür, bırakınca durur': 'Walks left and right, stops when you let go',
      'Zıplar, ~105 px yükselir, geri iner': 'Jumps, rises about 105 px, comes back down',
      'Havada ikinci kez zıplamaz': "Doesn't jump a second time in the air",
      'Kısa basış belirgin şekilde daha alçak zıplar': 'A short press gives a clearly lower jump',
      "Düşerken hız 700'ü geçmez": 'Fall speed never goes above 700',
      'Çıkıntıdan düştükten 0,05 sn sonra zıplanabilir, 0,25 sn sonra zıplanamaz':
        'You can jump 0.05 s after leaving the ledge, but not after 0.25 s',
      'Zıpladıktan sonra havada ikinci kez zıplanamaz': "After a jump, you can't jump again in the air",
      'Hâlâ çift zıplama yok': 'Still no double jump',
      'İnişten 4 kare önce basılan zıplama iner inmez gerçekleşir; çok erken basış gerçekleşmez':
        "A jump pressed 4 frames before landing happens on landing, a press that's far too early doesn't",
      'Havada bir kez daha zıplar, aynı güçle': 'Jumps once more in the air, just as strong',
      'Havada üçüncü zıplama yok': 'No third jump in the air',
      'Kenardan düşünce havada tek zıplama': 'One jump in the air after walking off an edge',
      'Coyote zıplaması havadaki hakkı harcamaz': "A coyote jump doesn't use up the air jump",
      'Yere değince hak geri gelir': 'Touching the ground gives the air jump back',
      'Hak bitince inişten hemen önce basmak yine çalışır':
        'With the air jump used up, pressing just before landing still works',
    },
    ozet: 'If someone testing your game says "I pressed it but it didn\'t jump", check COYOTE and BUFFER first.',
    c: [
      [
        "The speed becomes -400, -300, -200, -100 and 0. That's five frames.",
        [
          'The loop stops when the speed reaches 0 on the fifth frame. The sixth never runs.',
          'After four frames the speed is still -100, so the character is going up.',
        ],
      ],
      [
        'The first two presses use up both jumps. On the third there are 0 left, so nothing happens. A double jump is written with a counter like this.',
        [
          "With 0 jumps left, the `if` isn't true, and the counter doesn't go below zero.",
          "There's no jump left for a third one.",
        ],
      ],
      [
        'The speed becomes 650, 700 and 700 again. `min` gives the smaller of two numbers, so 700 becomes the limit.',
        [
          "Adding 50 three times would make 750, but `min` doesn't let it go above 700.",
          '650 is the speed on the first frame. The loop runs three times.',
        ],
      ],
    ],
    hg: [
      'You should be able to jump for 0.1 seconds after leaving a platform. That time is up, but the game still lets you.',
      'To jump, you need to have just pressed the key and just left the ground. Right now you jump without pressing anything.',
      "Letting go early should halve your speed on the way up and leave falling alone. Right now it's the other way around.",
    ],
    h: [
      [
        'How does `coyote` change while the character is in the air?',
        'The timer was going up in the air, so it never ran out. Subtract the time passed and it ends after 0.1 seconds.',
      ],
      [
        'Why is the result true when `buffer` is 0? Look at the word between the two conditions.',
        "With `or`, one true condition is enough. `and` needs both, so the character doesn't jump by itself.",
      ],
      [
        'While the character is going up, is `vy` negative or positive?',
        'Up is negative, so `vy` is below 0 on the way up. The condition was picking the falling character.',
      ],
    ],
    g: [
      [
        '`height(speed, gravity)` should find how many pixels the character rises. The formula is `speed² / (2 × gravity)`.',
        'Multiply the speed by itself to square it. Keep `2.0 * gravity` in parentheses.',
      ],
      [
        'Make the fall feel heavy: gravity is 1000 on the way up and 1500 on the way down (`vy > 0`). `new_vy` should return the speed at the end of this frame.',
        'The line for going up is ready. If the character is falling, do the same calculation with 1500.',
      ],
      [
        'This is a jump buffer timer. If the key was pressed on this frame, `new_buffer` should return 0.1. If not, `t` goes down by `delta` but never below 0.',
        'Write the pressed case first. For the other one, `max` can keep it from going below 0.',
      ],
    ],
    s: {
      s: 'Coyote time is 0.25 seconds, and the character runs 200 pixels per second. Testers say "I walk on air and then jump." You remove the time completely, and now they say "I pressed it, it didn\'t jump." What do you do?',
      o: [
        'Lower the time to 0.1 seconds',
        'Leave it out, so the rule is clear',
        'Slow the character down',
        'Keep the time and put a marker at the edge',
      ],
      n: [
        'You already know what they say when it\'s gone: "I pressed it, it didn\'t jump."',
        'That changes all of the movement. They only complained about the time.',
        'Even with a marker, the character walks on air for 50 pixels.',
      ],
      a: "In 0.25 seconds it covers 50 pixels, and everyone notices that. In 0.1 seconds it covers 20. That's hard to see, but it still saves a late thumb.",
    },
    kav: {
      ne: 'The game accepts a key press even when it comes a little late or early. Coyote time and jump buffer are two examples.',
      ara: 'In a platformer you play, try to jump right after walking off an edge. Then press just before you land. Which one does the game accept?',
    },
    kiyas: {
      soru: 'Try jumping from the very edge of the platforms. One of them has no coyote time and no jump buffer.',
      etiket: ['No forgiveness', 'Yours'],
      a: "If you noticed a difference, it comes from a few frames of forgiveness. If you didn't, that's normal too. A forgiveness window is invisible, it just makes \"I pressed it but it didn't jump\" happen less often.",
    },
    zor: {
      title: 'Double jump',
      gorev: `The character should be able to jump **once more** in the air.

- The air jump should be as strong as the one from the ground. Touching the ground gives it back.
- A coyote jump counts as a ground jump, so it shouldn't use up the air jump.
- A player who walks off an edge without jumping also gets only one jump in the air.
- After the air jump is used up, a jump pressed just before landing should still work.`,
      hints: [
        "There's something new the character has to remember. You kept the coyote timer in a variable like that.",
        "One press shouldn't trigger two jumps. Check the ground jump first, and the air jump only if that one didn't happen.",
        "When does the air jump come back, and when is it used up? Make sure a coyote jump doesn't use it.",
      ],
      ozet: "In Hollow Knight, you get the double jump partway through the game. Lots of places you couldn't reach before open up at once, and you have a reason to go back.",
    },
  });

  D('sinyal', {
    yazi: {
      '# haberin adı': "# the signal's name",
      '# dinle': '# listen',
      'lamba ': 'lamp ',
      '"zil ': '"bell ',
      'zil 1': 'bell 1',
      'zil 2': 'bell 2',
      '+100 puan': '+100 points',
      '"tur "': '"round "',
      'tur 1': 'round 1',
      'tur 2': 'round 2',
    },
    b: {
      s: "You drank a potion and your health filled up. But the health bar didn't move at all. It went down just fine when you took damage. What's the problem?",
      o: [
        'Nobody draws the bar when you heal',
        "The bar can shrink but it can't grow back",
        "The potion doesn't really add health",
      ],
      n: [
        '[[draw_bar()]] draws the bar for whatever the health is, so it can make it longer too. But is anyone calling it?',
        "[[health += amount]] does increase the health. What's out of date is the bar on the screen.",
      ],
      a: "Only [[take_damage]] draws the bar. You could put the same line in [[heal]] too. But then you add a sound, then a shake, and one day you forget one of them. It's easier to announce that the health changed and let the bar redraw itself. In Godot, that announcement is called a signal.",
    },
    nasil: [
      'First, you define the signal. Its name is [[door_opened]]. [[number]] in the parentheses is the value sent with it.',
      "[[connect]] connects the [[turn_on_lamp]] function to the signal. It doesn't run yet, it waits for the signal. That's why there are no parentheses after its name.",
      'Door number 3 opens.',
      "[[emit]] sends the signal, and the door number goes with it. If there's no value to send, leave the parentheses empty: [[emit()]].",
      'When the signal arrives, [[turn_on_lamp]] runs and prints "lamp 3".',
    ],
    k: `A signal is a message that's sent when something happens. Functions that want the message connect to the signal, and they run when it arrives.

Think of a health bar. It has to change both when the player takes damage and when they drink a potion. If the character sends a signal every time its health changes, the bar can update itself. The character's code doesn't need a single line about the bar.

The example below prints the new health and leaves out the drawing:

~~~
signal health_changed(new_health)

func _ready():
    health_changed.connect(draw_bar)

func draw_bar(c):
    print("bar: ", c)

func get_hit():
    health_changed.emit(70)    # bar: 70
~~~

### Three steps

- **Define it:** [[signal health_changed(new_health)]] gives the signal its name. The value in parentheses travels with it.
- **Connect it:** After the line [[health_changed.connect(draw_bar)]], [[draw_bar]] runs every time the signal is sent.
- **Emit it:** [[health_changed.emit(70)]] sends the signal. [[draw_bar]] runs, and [[c]] is 70.

### Two common mistakes

**Adding parentheses.** Inside [[connect]], you write [[draw_bar]] without parentheses. If you write [[draw_bar()]], you call the function right there and don't connect it.

**Connecting too late.** A signal doesn't keep old messages. Anything sent before you connect is missed. That's why connections are usually made inside [[_ready()]].

### Why is this useful?

You can connect more than one function to a signal. When you want to add a hit sound, you connect the sound to the same signal and leave the character's code alone.`,
    gorev: `The health bar and the "you died" text are waiting to hear from you. Two signals are ready: [[health_changed]] and [[died]].

- [[take_damage(amount)]]: lower the health, but never below 0. Emit the new health. If the health is now 0, emit [[died]] too.
- [[heal(amount)]]: raise the health, but never above [[MAX_HEALTH]]. Emit the new health.
- If the health is already 0, a hit should do nothing and send no signal. Otherwise you'd score twice for the same enemy.`,
    hints: [
      'Change the health first, then send the signal. And what should happen if the health is already 0?',
      "Start with [[if health == 0:]] and put [[return]] below it. Use [[max]] to stay at 0 or above, and [[min]] so it doesn't overfill.",
      'In this order: [[health = max(health - amount, 0)]], [[health_changed.emit(health)]], then [[died.emit()]] under [[if health == 0:]].',
    ],
    testler: {
      'Her vuruşta yeni can haber veriliyor: 70, 40': 'Every hit sends the new health: 70, 40',
      "Can 0'ın altına inmiyor": "Health doesn't go below 0",
      'died sadece can 0 olunca, bir kez': 'died is sent once, only when health reaches 0',
      "İyileşme 100'ü geçmiyor ve haber veriliyor": 'Healing stops at 100 and sends the signal',
      'Kapı açılınca haber geliyor': 'Opening the door sends the signal',
      'Açık kapı ikinci kez haber vermiyor': "An open door doesn't send it again",
      'Haber 6 ile geliyor': 'The signal arrives with 6',
      'tur 1, sonra tur 2 yazıyor': 'It prints round 1, then round 2',
      "30'a inince bir kez haber gider": 'Dropping to 30 sends the signal once',
      '31 canda haber gitmez': 'No signal at 31 health',
      'Yeniden üstüne çıkınca false gider': 'Going back above sends false',
      'Tek vuruşta ölünce de gider': "It's also sent when one hit kills",
      'Can değişmediyse haber gitmez': "No signal if the health didn't change",
      'Ölü karakter iyileşmez': "A dead character can't heal",
    },
    ozet: 'A button is pressed, something enters an area, a timer runs out. Godot tells you about all of these with signals.',
    c: [
      [
        "When the first signal was sent, `bell` wasn't connected yet. Signals don't keep old messages, so only the second one arrives.",
        [
          'Nobody was listening when message 1 was sent.',
          '`bell` was connected before the second message, so it hears that one.',
        ],
      ],
      [
        'Each `emit` runs the connected function once: 10 - 3 - 4 = 3.',
        [
          "`decrease` is connected to the signal, so the health goes down when it's sent.",
          'You only subtracted the second hit. The first one took 3 health too.',
        ],
      ],
    ],
    hg: [
      'Each coin is worth 10 points, and the screen should show the total. You took a second coin, but it still says 10.',
      'You should get 100 points once when the enemy dies. Hit it again after that, and you get them again.',
    ],
    h: [
      [
        "`write` prints the number it's sent. Where does that number come from?",
        "The signal always carried 10. The total is in `score`, and that's what it should send.",
      ],
      [
        "What's the health after the second hit? Is the condition that sends the death signal true for that number too?",
        'After the second hit the health is -10, so `<= 0` was true again. `== 0` is only true for the hit that ends the health.',
      ],
    ],
    g: [
      [
        "`open()` should open the door and send the `opened` signal. If the door is already open, don't send anything.",
        'If you try to open it twice, only one signal should go out. Check whether the door is open at the start of the function.',
      ],
      [
        '`fill()` should set the bullets to 6 and send the `ammo_changed` signal with the new number.',
        'Send the signal after the number of bullets has changed, and put that number in the parentheses.',
      ],
      [
        'Inside `_ready`, connect the `count_items` function to the `finished` signal, then send the signal twice.',
        "Connect first, then emit. Inside `connect`, write the function's name without parentheses.",
      ],
    ],
    zor: {
      title: 'Danger music',
      gorev: `Tense music should play when health is low. The music code is waiting for a new signal from you: [[signal critical(is_low)]].

- When health drops from above 30 to 30 or less, send [[critical(true)]]. Do it when a single hit kills, too.
- When health goes back above 30, send [[critical(false)]].
- Don't repeat the signal while health stays on the same side, or the music starts over with every hit.
- If the health didn't change, don't send [[health_changed]] either. Healing at full health is one example.
- A dead character can't heal.`,
      hints: [
        'The signal is sent when the health crosses the line. To know whether it crossed, you need to compare two things.',
        'Save the old health before you change it. Which side was the old one on, and which side is the new one on?',
        "Both functions change the health and send the signal. Move that into one function and you won't write the rules twice.",
      ],
      ozet: "In Zelda games, a warning sound starts when you're low on hearts and stops when you heal. The code that plays it doesn't have to ask for the health every frame. It can wait for these two signals.",
    },
  });

  D('sandikbedel', {
    yazi: { 'ateş': 'fire', '# bedel': '# price', '# ödül': '# reward' },
    b: {
      s: 'You have three health potions, and your health is at half. The boss is three rooms away, and you get a little health back after each room. If you drink one of the potions now, what are you giving up?',
      o: [
        'A potion you could drink during the boss fight',
        'Nothing, you have three',
        'The health the rooms will give you',
      ],
      n: [
        'If you drink now, you reach the boss with two potions, not three.',
        'The rooms still fill your health. A little might go to waste at most, but the potion itself is gone.',
      ],
      a: "Drink now and you heal, but you face the boss with two potions. The price of using something is not being able to use it later. In this lesson you'll put a price like that on chests.",
    },
    k: `The chest in this lesson gives you gold but costs you light. At first, every chest gives 10 gold and burns 1 light.

The price of the same chest depends on the situation. If you have 2 light, you open it, have 1 left and can go on. If you have 1 light, opening it costs you all the gold in your bag. That difference is what makes the player think.

### Spending light

[[burn(amount)]] uses up light from the torch. If the light runs out, it empties the bag as well. So don't lower [[torch]] by hand, always call this function.

The order matters too. Add the gold to the bag first, then spend the light. Do it the other way round and the gold goes into the empty bag after the light runs out, so the player keeps it even after dying.

### When does a chest appear?

Not every floor has a chest. [[randf()]] gives a random number between 0 and 1. The code checks [[randf() < 0.4]], which is true about four times out of ten. Go down ten floors and you'll see 4 chests on average, but one game might have 2 and another 6.

### Reading the table

In the table, three different players play the same mine many times:

- **Never opens** leaves the chests alone.
- **Always opens** opens every chest it sees.
- **Picks and chooses** checks its light first and opens the chest if there's enough.

If the one who always opens wins, the chest is too cheap. If the one who never opens wins, it's too expensive. When the one who picks and chooses is ahead, the player's decision matters.`,
    gorev: `You found a chest! But opening the lock takes light. Write the [[open_chest]] function:

- If there's a chest, [[bag]] goes up by [[CHEST_GOLD]] and the torch burns [[CHEST_TORCH]].
- The same chest can't be opened again.
- If there's no chest, nothing happens.`,
    hints: [
      'Is there a chest? [[chest]] tells you. Write your code under that check.',
      "Close the chest once it's opened: [[chest = false]].",
      'Add the gold first, then call [[burn(CHEST_TORCH)]]. The other way round, the gold stays in the bag even if the torch goes out.',
    ],
    steps: [
      {
        baslik: 'Open the chest',
        gorev: `You found a chest! But opening the lock takes light. Write the [[open_chest]] function:

- If there's a chest, [[bag]] goes up by [[CHEST_GOLD]] and the torch burns [[CHEST_TORCH]].
- The same chest can't be opened again.
- If there's no chest, nothing happens.`,
        hints: [
          'Is there a chest? [[chest]] tells you. Write your code under that check.',
          "Close the chest once it's opened: [[chest = false]].",
          'Add the gold first, then call [[burn(CHEST_TORCH)]]. The other way round, the gold stays in the bag even if the torch goes out.',
        ],
      },
      {
        baslik: 'Set the price',
        gorev: `The chest works. But nobody stops to wonder whether to open it. Change [[CHEST_TORCH]] and [[CHEST_GOLD]] so that the player who picks and chooses wins.

- They should collect at least 10% more gold than the one who never opens.
- And at least 10% more than the one who always opens.
- But no more than 3 times the one who never opens, so that going down the mine is still worth something.`,
        hints: [
          'Make the chest very cheap first, then very expensive. Who wins in the table?',
          'If the one who always opens wins, raise [[CHEST_TORCH]]. If the one who never opens wins, raise [[CHEST_GOLD]].',
          "Don't change both at once. Keep one fixed and change the other little by little. Look for the point where two players get close in the table.",
        ],
      },
    ],
    testler: {
      'Sandığı görmezden gelmek kaybettiriyor': 'Ignoring chests loses',
      'Her sandığa atlamak kaybettiriyor': 'Grabbing every chest loses',
      'Madenin de değeri var': 'The mine is worth something too',
      'Sandık altın verir, ışık yakar': 'The chest gives gold and burns light',
      'Aynı sandık iki kez açılmaz': "The same chest can't be opened twice",
      'Sandık yoksa bir şey olmaz': 'Nothing happens without a chest',
      'Meşale sandıkta sönerse torba boşalır': 'If the torch goes out at a chest, the bag is emptied',
      'Her sandık bir öncekinden 1 ışık pahalı': 'Each chest costs 1 more light than the last',
      'Sandık yokken bedel artmıyor': "The price doesn't rise without a chest",
      'Sayılar sınırın içinde': 'The numbers are within the limits',
      'Seçerek açan en az %40 önde': 'Picking and choosing is at least 40% ahead',
      'Seçerek açan 1,7 katı geçmiyor': 'Picking and choosing stays under 1.7 times',
      'Hep açan yarıda kalıyor': 'Always opening gets half at most',
    },
    ozet: "Think of a sword that's strong but slow. The player gains power and gives up speed.",
    ayar: ['Light the chest burns', 'Gold in the chest'],
    c: [
      [
        "The chest opens on the first try and `chest` becomes false. On the other two tries the condition isn't true.",
        [
          'To get 70, the chest would have to open three times. `chest` becomes false after the first.',
          'On the first try the chest was still closed, so you got 20 gold.',
        ],
      ],
    ],
    hg: [
      'You have 5 mana, and the fire spell uses 3. You should get to cast it once, but the game lets you do it twice.',
    ],
    h: [
      [
        'How much mana should be left after the first spell? Look at the line that changes the mana.',
        "The code didn't lower the mana, it set it to the price of the spell. The mana stayed at 3, so you could cast forever.",
      ],
    ],
    g: [
      [
        "A heavy attack uses 30 stamina. `heavy_attack(stamina)` should return what's left. If there isn't enough, there's no attack and `stamina` stays as it is.",
        'Exactly 30 stamina is enough for the attack and leaves 0.',
      ],
    ],
    s: {
      s: 'You have two turns left and can do one thing per turn. The mine holds 30 gold, but it collapses at the end of this turn. The chest holds 40 gold, and it will wait. How much gold does it cost you to open the chest this turn?',
      o: ['30', '0', '10', '70'],
      n: [
        "The chest is worth more, but it isn't going anywhere. The mine is.",
        'If you could only take one of them, 40 minus 30 would be right. With the right order, you get both.',
        '70 is everything you can get in two turns. What you give up is less.',
      ],
      a: 'Mine first, then the chest, and you get 70 gold. Open the chest first and the mine collapses, so you end up with 40. The 30 gold in between is the price of opening the chest now.',
    },
    kav: {
      ne: 'The value of the best option you gave up when you chose something else.',
      ara: "In a game you play, look at what you throw away to make room for a new item when your bag is full. That's the price of the new item.",
    },
    bedel: {
      kim: [
        [
          'The one who wants to collect everything',
          'The chest they left closed stays on their mind. You could add a way to come back to it on the next dive.',
        ],
        [
          'The one who plays fast',
          'Stopping to think at every chest slows them down. Write the price on the chest and they can decide at a glance.',
        ],
        ["The one who's new to the game", "They don't know yet how valuable light is. The first chest could be free."],
      ],
      feda: 'You gave up some of the simple joy of finding a chest. Now every chest is a calculation.',
    },
    tasarim: {
      fikir: `Once the chest had a price, the player started to think. If it were free everyone would open it, and if it were very expensive nobody would.

When you add something new to your game, picture two players: one never uses it, the other always does. If one of them always wins, adjust the numbers a bit more.`,
      kaynak: [['Ian Schreiber, Game Balance Concepts (free course)', 'https://gamebalanceconcepts.wordpress.com/']],
    },
    zor: {
      title: 'Locks that get tougher',
      gorev: `Players open every chest they find on a dive. Make the locks get tougher:

- The first chest opened on a dive should burn [[CHEST_TORCH]] light. After each opened chest, the next one costs **1 more light**.
- A chest that isn't opened shouldn't raise the price.

Then set [[CHEST_TORCH]] and [[CHEST_GOLD]] again:

- The one who picks and chooses should collect at least **40% more** than the one who never opens, but no more than **1.7 times** as much.
- The one who always opens shouldn't get more than **half** of what the one who picks and chooses gets.
- [[CHEST_TORCH]] can be at most 10, and [[CHEST_GOLD]] at most 200.

The text in the scene always shows the price of the first chest.`,
      hints: [
        'The game needs to remember how many chests were opened. It remembers [[torch]] and [[bag]] the same way.',
        'Raise the counter after you work out the price. It should only grow when a chest is really opened.',
        'Which number sinks the one who always opens when it grows? Set that one first. If the one who picks and chooses stops winning too, use the other number to give them a reason.',
      ],
      ozet: 'In Slay the Spire, removing a card at the shop costs more each time. The player has to think about which card is worth it.',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
