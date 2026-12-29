/* lessons_character.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('yuru', {
    yazi: { ' adım, ': ' steps, ', '# basılan yön: -1, 0 ya da 1': '# direction pressed: -1, 0 or 1' },
    b: {
      s: "The character now speeds up gradually. On every frame, its speed moves 30 closer to 100. What's the speed after four frames?",
      o: ['100.0', '120.0', '90.0', '30.0'],
      n: [
        "Adding 30 four times makes 120. But [[move_toward]] doesn't go past the target.",
        "90 is the speed on the third frame. There's one more to go.",
        '30 is the speed on the first frame. The loop runs four times.',
      ],
      a: "The speed becomes 30, 60, 90 and then 100. [[move_toward]] doesn't go past the target, so it stops at 100. Because the speed builds up over a few frames, the character feels like it has some weight.",
    },
    k: `Acceleration is how quickly speed changes. Without it, the character reaches full speed on the frame you press the key and stops on the frame you let go.

In this lesson you'll add three things to walking:

- **Acceleration:** On every frame, the speed gets a little closer to its target.
- **Friction:** When you let go of the key, the character slides to a stop.
- **Air control:** Changing direction takes longer in the air.

You'll write all three with the same function:

~~~
velocity.x = move_toward(velocity.x, target, ACCELERATION * delta)
~~~

[[move_toward(a, b, step)]] moves the value [[a]] closer to [[b]]. [[step]] is the most it can change in one go. If the target is closer than that, it stops exactly on the target.

### Why multiply the step by delta?

[[delta]] is the time that has passed since the previous frame. If the acceleration is 600, the speed grows by 600 in one second. When the game runs at 60 frames per second, each frame's share is 600 / 60, which is 10. [[ACCELERATION * delta]] works out that share. This way you can always think of acceleration per second. Even if the number of frames per second changes, the character takes the same time to speed up.

### Play with the numbers

Once your code works, lower the acceleration and see how far the character goes before it reaches full speed. Then raise the friction and let go of the key. Where does it stop?

There's no gravity in this lesson, so you'll only move left and right.`,
    d: `**[[move_toward]] or [[lerp]]?** [[move_toward]] takes the same step every time and lands exactly on the target. [[lerp]] covers a fraction of the distance that's left, so its steps keep getting smaller. Use [[move_toward]] for acceleration.

**When do you multiply by [[delta]]?** Multiply when you're working out a change per second yourself. Acceleration changes the speed, so it gets multiplied. [[velocity]] doesn't, because [[move_and_slide()]] already takes the time into account. Multiply it a second time and the character barely moves.

**How do you pick the numbers?** Choose the full speed first, then decide how many seconds it should take to get there. Acceleration = speed / time. For a speed of 200 and a time of 0.2 seconds, the acceleration is 1000. The code below tries this in steps of 0.05 seconds. Four steps make 0.2 seconds.`,
    hints: [
      'The line [[const SPEED = 200.0]] goes at the top, outside the functions, with no indent.',
      '[[_physics_process]] runs on every frame. Put the direction in a variable: [[var direction = Input.get_axis(...)]].',
      "First [[velocity.x = direction * SPEED]], then [[move_and_slide()]] right below it. You need both, or the character won't move.",
    ],
    steps: [
      {
        baslik: 'Walk at a constant speed',
        gorev: `Make the character walk at a constant speed.

- First, define [[const SPEED = 200.0]].
- Inside [[func _physics_process(delta):]], get the direction with [[Input.get_axis("ui_left", "ui_right")]]. The result is -1, 0 or 1.
- Write [[velocity.x = direction * SPEED]], then call [[move_and_slide()]].`,
        hints: [
          'The line [[const SPEED = 200.0]] goes at the top, outside the functions, with no indent.',
          '[[_physics_process]] runs on every frame. Put the direction in a variable: [[var direction = Input.get_axis(...)]].',
          "First [[velocity.x = direction * SPEED]], then [[move_and_slide()]] right below it. You need both, or the character won't move.",
        ],
      },
      {
        baslik: 'Add acceleration',
        gorev: `The character should build up speed gradually. Add [[const ACCELERATION = 1200.0]].

Move the speed toward the target, so it's no longer set directly: [[move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)]]. Put the result in [[velocity.x]].

It should go from 0 to 200 in about 0.17 seconds.`,
        hints: [
          'The target speed is the same: [[direction * SPEED]]. Only the way you get there changes.',
          '[[move_toward(current, target, step)]] needs three things. Give it [[ACCELERATION * delta]] as the step.',
          '[[velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)]]',
        ],
      },
      {
        baslik: 'Friction: slide to a stop',
        gorev: `The character should slide to a stop when you let go of the key. Add [[const FRICTION = 1600.0]].

- If a key is held ([[direction != 0]]), move toward the target with [[ACCELERATION]].
- If not, move [[velocity.x]] toward [[0]] in steps of [[FRICTION * delta]].`,
        hints: [
          "There are two cases: a key is held, or it isn't. Use [[if direction != 0:]] and [[else:]].",
          'In the [[else]] part, the target is 0: [[move_toward(velocity.x, 0, FRICTION * delta)]].',
          '[[FRICTION]] is the bigger number, so the character stops faster than it speeds up. If it slides too far for you, raise this number.',
        ],
      },
      {
        baslik: 'Less control in the air',
        gorev: `Changing direction should be harder in the air. Add [[const AIR_ACCELERATION = 400.0]].

When [[is_on_floor()]] is false, use [[AIR_ACCELERATION]] in place of both the acceleration and the friction. On the ground, everything should stay the same.`,
        hints: [
          'Create two variables: [[var acceleration = ACCELERATION]] and [[var friction = FRICTION]].',
          "If you're in the air, set both to [[AIR_ACCELERATION]]. Use these variables in the [[move_toward]] lines from now on.",
          'The [[if not is_on_floor():]] part should come before the [[move_toward]] lines.',
        ],
      },
    ],
    testler: {
      'Sağa basınca 200 hızla gider, bırakınca durur, sola da gider':
        'Moves at 200 when you press right, stops when you let go, goes left too',
      'Karakter gerçekten yer değiştirir': 'The character really changes position',
      '0,1 sn sonra hız ~120 (anında 200 değil)': "Speed is ~120 after 0.1 s (doesn't jump to 200)",
      'Bırakınca 3 karede ~80 hız kaybeder (FRICTION ile)':
        'Loses ~80 speed in 3 frames after letting go (with FRICTION)',
      'Havada tuşu bırakınca yavaş durur': 'Stops slowly when you let go in the air',
      'Havadayken 0,1 sn sonra hız ~40': 'In the air, speed is ~40 after 0.1 s',
      'Sağdan sola 0,25 saniyede döner': 'Turns from right to left in 0.25 seconds',
      'Soldan sağa da aynı sürede döner': 'Turns from left to right in the same time',
      'Bir anda dönmez, önce yavaşlar': "Slows down first, doesn't turn instantly",
      'Havada dönüş eskisi gibi yavaş': 'Turning in the air is as slow as before',
    },
    mesaj: {
      '0,4 sn sağa basınca en az 50 px gitmeli; gitti: {0}':
        'It should move at least 50 px when right is held for 0.4 s. It moved {0}',
      '0,1 sn sağa basınca velocity.x 100-140 arası olmalı; şu an {0}':
        "After holding right for 0.1 s, velocity.x should be between 100 and 140. It's {0}",
      'Tam hızdayken bırakılınca 3 kare sonra velocity.x ~120 olmalı; şu an {0}':
        "3 frames after letting go at full speed, velocity.x should be ~120. It's {0}",
      'Havada tuş bırakılınca da AIR_ACCELERATION kullanılmalı. 0,05 sn sonra velocity.x ~20 olmalı; şu an {0}':
        "AIR_ACCELERATION should be used when the key is released in the air, too. After 0.05 s, velocity.x should be ~20. It's {0}",
      'Havada 0,1 sn sağa basınca velocity.x ~40 olmalı (AIR_ACCELERATION); şu an {0}':
        "After holding right for 0.1 s in the air, velocity.x should be ~40 (AIR_ACCELERATION). It's {0}",
      'Sağa tam hızla koşarken sola bastım. 0,25 saniye sonra velocity.x {0}, -200 olmalıydı.':
        'I was running right at full speed and pressed left. After 0.25 seconds, velocity.x was {0}. It should be -200.',
      'Sola koşarken sağa bastım. 0,25 saniye sonra velocity.x {0}, 200 olmalıydı.':
        'I was running left and pressed right. After 0.25 seconds, velocity.x was {0}. It should be 200.',
      'Ters yöne bastım, daha ilk karede velocity.x {0} oldu. Yavaşladığı görünmüyor.':
        "I pressed the opposite direction, and velocity.x was {0} on the very first frame. You can't see it slow down.",
      'Havada ters yöne bastım, 0,1 saniyede hız {0} değişti. 40 civarı değişmeliydi.':
        'I pressed the opposite direction in the air, and the speed changed by {0} in 0.1 seconds. It should change by about 40.',
    },
    ozet: 'On ice you lower the friction, in mud the speed, in heavy armor the acceleration. The code stays the same and only the numbers change.',
    c: [
      [
        'The speed becomes 40, 80 and 100. Only 20 is left on the last step, so `move_toward` stops at the target.',
        ["40 three times makes 120. But `move_toward` doesn't go past the target, it stops at 100."],
      ],
      [
        "The speed drops from 100 to 50, then to 0. The character stops before it turns around, and that's where the short slide comes from.",
        ['-100 is the target speed. It needs two more steps to get there.', '50 is the speed after the first step.'],
      ],
      [
        "`1.0 / fps` is how long one frame lasts, so it's delta. Twice as many frames means each one is half as long. The distance covered in one second stays the same.",
        [
          "Each step isn't 120. It's 120 times the length of one frame.",
          'These are the distances covered in a single frame. The loop adds up all of them.',
          'With more frames, each step gets shorter.',
        ],
      ],
    ],
    hg: [
      'The character should speed up bit by bit and only reach a speed of 60 after 0.1 seconds. This one jumps straight to top speed.',
      'When you let go of the key, the character should slow down and stop. Right now it slides backwards instead.',
      'The character moves 200 pixels per second. It should cover 100 in half a second, but it only covered 50.',
    ],
    h: [
      [
        'The acceleration is the change over one second. How much time passed in this frame?',
        'A whole second of acceleration was being used in one frame. Multiply by `delta` and you get 600 × 0.1, which is 60.',
      ],
      [
        "What's left when you take 30 away from 20? Find the line that does the math.",
        'Plain subtraction turned 20 into -10. `move_toward` stops when it reaches 0.',
      ],
      [
        'How many times is something multiplied by `delta`? One of them has to go.',
        '`delta` was multiplied in twice. The speed already says how many pixels per second. You only multiply by time when you change the position.',
      ],
    ],
    g: [
      [
        'The character should slow down when the key is released. `slow_down(speed, friction, delta)` should move the speed toward 0 by `friction * delta`, without going past 0.',
        "When you're going left the speed is negative, and it should move toward 0 too. `move_toward` works in both directions.",
      ],
      [
        'Walking speed is 180, and 320 while the run key is held. `target_speed` should use the direction as well: running left gives -320.',
        'The line for walking is ready. For running, do the same calculation with 320.',
      ],
      [
        "The character should turn faster when you press the opposite way. `pick_acceleration` should return 800 normally, and 1600 if you're pressing against the way you're moving.",
        'Moving right, the speed is positive. Pressing left, the direction is negative. What sign do you get when you multiply them?',
      ],
    ],
    kiyas: {
      soru: 'Run the same course twice. One character hits full speed as soon as you press the key, the other uses your acceleration.',
      etiket: ['Instant', 'Yours'],
      a: 'A character with instant speed stops sharply and is easy to handle on small platforms. One with acceleration feels like it has a body, but you have to plan your stops. Which one is right depends on your game.',
    },
    zor: {
      title: 'Sharp turn',
      gorev: `When you press left while running right, the character turns sluggishly. To the player it feels like "my key didn't work."

- When the character is running at full speed on the ground and you press the opposite way, it should be running at full speed in the other direction within **0.25 seconds**.
- It shouldn't turn instantly. The few frames where it slows down should be visible.
- Speeding up from a standstill, slowing down after you let go, and moving in the air should all stay the same.`,
      hints: [
        'How long does it take now to go from full speed right to full speed left? The speed goes from 200 to -200, a change of 400.',
        "Two numbers tell you that the player is pressing the opposite way: the character's speed and the direction pressed. If their signs differ, it's turning.",
        "Keep a separate acceleration that's only used while turning. Once the speed passes zero, the normal acceleration takes over again. Allow for that when you pick the number.",
      ],
      ozet: 'In Super Mario games, Mario skids for a moment when you press the opposite way, then turns. The skid shows how fast he was going, and it also tells you that your key press worked.',
    },
  });

  D('vektor', {
    yazi: { '# 5.0, uzaklık': '# 5.0, the distance', '# (0.6, 0.8), yön': '# (0.6, 0.8), the direction' },
    b: {
      s: "A bomb went off at 0. The character standing at 10 should have been thrown to 15 but ended up at 5, closer to the bomb. Where's the mistake?",
      o: [
        'The direction goes from the character to the bomb',
        '5 is too small to push anything',
        'It should multiply instead of adding',
      ],
      n: [
        'The character moved exactly 5 pixels, so the distance is fine. A bigger number would bring it even closer to the bomb.',
        'The direction is already multiplied by 5. Adding is the right way to apply that movement to the position.',
      ],
      a: "[[a.direction_to(b)]] gives the direction from a to b. The code took the direction from the character to the bomb, so that's where the character went. A direction has a length of 1, so multiplying it by 5 moves you 5 pixels.",
    },
    nasil: [
      '[[Vector2]] holds the x and y of a position together.',
      '[[distance_to]] gives the distance between two points.',
      '[[direction_to]] gives the direction from the hero toward the coin. This direction has a length of 1.',
      'Multiply the direction by 10 and add it to the position, and you move 10 pixels toward the coin.',
    ],
    k: `A [[Vector2]] is a value that holds two numbers together, called x and y. You can use it for a place or for a direction.

In a game, you'll mostly ask two things: how far away is the enemy, and which way? When a bomb goes off, you also check whether the character is in range first, then which way to throw it. There's a ready-made function for each question:

~~~
var a = Vector2(0, 0)
var b = Vector2(3, 4)
a.distance_to(b)        # 5.0
a.direction_to(b)       # (0.6, 0.8)
(b - a).length()        # 5.0
b.normalized()          # (0.6, 0.8)
a + Vector2(2, 0) * 3   # (6.0, 0.0)
~~~

- [[distance_to]] gives the distance between two points.
- [[direction_to]] gives the direction from one point to another. This direction has a length of 1.
- [[length]] gives the length of a vector.
- [[normalized]] keeps the direction and makes the length 1.

### Turning a direction into movement

If you multiply a direction of length 1 by a number, you move that far in that direction. The last line of the example takes a 2-pixel step to the right three times. Add the result to a position and you get the new position.

### A common mistake

With [[a.direction_to(b)]], the direction starts at a and points to b. Swap them and the direction flips too. To push something away from a bomb, the direction has to start at the bomb.`,
    d: `**Keep direction and speed apart.** Let the direction have a length of 1 and keep the speed as a separate number. The movement for one frame is [[direction * speed * delta]]. When you want to change the speed, you don't have to touch the direction.

**When there are lots of enemies.** To find the closest of hundreds of enemies, you can use [[distance_squared_to]]. It gives the square of the distance. It's faster because it skips the square root, and the closest enemy is still the same one. When you check a range, compare the result with [[reach * reach]]: for a range of 5, the limit is 25.

**If the two points are the same**, there's no direction between them, and [[direction_to]] gives [[(0, 0)]]. If the character is right on top of the bomb, the game doesn't crash, but there's no push either. You decide what happens then. You could throw the character upward, for example.

The first line of the code below shows this case. On the second line, the horizontal difference is 3 and the vertical one is 4, so their squares add up to 25. The [[lerp]] on the last line finds the point halfway between the two.`,
    gorev: `The bomb went off! The game asks two things: who was hit, and where were they thrown?

- [[is_in_range(a, b, reach)]] should give [[true]] if the distance between the two points isn't greater than the range.
- [[push(position, source, power)]] should throw the position exactly [[power]] pixels away from the source. Return the new position.

For example, if the point (10, 0) is pushed from (0, 0) with a power of 5, it goes to (15, 0). A diagonal push should cover a distance of [[power]] too.`,
    hints: [
      'Draw the bomb and the character on paper. Which one does the arrow start from, and where does it point?',
      'For the distance, use [[a.distance_to(b)]]. For the push, find the direction, multiply it by [[power]] and add it to the position.',
      '[[position + source.direction_to(position) * power]]',
    ],
    testler: {
      'Yarı yolda yarı güç': 'Half the power halfway out',
      'Yakında daha güçlü': 'Stronger up close',
      'Çapraz da doğru': 'Diagonals are right too',
      'Menzilin tam ucunda güç 0': 'Power is 0 right at the edge of the range',
      'Menzil dışındaki yerinde kalır': 'Anyone out of range stays put',
      'Tam üstündeki yukarı savrulur': 'Anyone right on top is thrown upward',
    },
    ozet: 'Flip the direction and you get a magnet that pulls items toward you.',
    c: [
      [
        'The length is the square root of 9 + 16, which is 5. `a.x` is the first number of the vector, 3, and twice that is 6.',
        [
          "The length isn't 3 plus 4. Add their squares, then take the square root.",
          "`a.x` is 3. The one that's 4 is `a.y`.",
        ],
      ],
      [
        '`Vector2.RIGHT` means (1, 0). Multiply it by 5 and you get (5, 0), so only x changes.',
        [
          "The y of `RIGHT` is 0. Multiplied by 5, it's still 0.",
          'What gets multiplied by 5 is the direction, not the position. The result is then added to the position.',
          'The 5 was added to the wrong number. Going right increases x, and y is the vertical position.',
        ],
      ],
      [
        "`normalized()` keeps the direction and makes the length 1. A zero vector has no direction, so it stays zero. That's also why the character stands still when you press nothing.",
        [
          "The direction is kept, so the minus sign doesn't disappear.",
          "8 is the vector's old length. `normalized()` brings it down to 1.",
          "A zero vector has no direction, and `normalized()` doesn't make one up.",
        ],
      ],
    ],
    hg: [
      "The target is to the enemy's right, so the enemy should walk right. This one walks away from it.",
      'The character should move at 100 in every direction. It goes faster diagonally.',
      'The enemy is 40 pixels away from you. The game says 50.',
    ],
    h: [
      [
        'The player is on the right. Does the subtraction give a positive x or a negative one?',
        'The direction to a target is "target minus me." Written the other way round, it made the enemy run away from the player.',
      ],
      [
        'How long is the vector (1, 1)? How long would it be if you only went right?',
        'The vector (1, 1) is about 1.41 long, so the character ran diagonally at a speed of 141. Make the length of the direction 1 first, then multiply by the speed.',
      ],
      [
        'The function takes two points. Does the calculation use both?',
        "Here `length()` gave the target's distance from the point (0, 0). For the distance between two points, use `distance_to`.",
      ],
    ],
    g: [
      [
        'The enemy moves a little closer to its target with each step. `go` should return the place you reach by moving `step` from `my_pos` toward `target`.',
        'First find the direction with a length of 1. Multiply it by `step` to get the movement. What should you add that to?',
      ],
      [
        'In a two-player game, the camera should look at the point exactly between the players. `mid(a, b)` should return that point.',
        'How would you find the average of two numbers? You can add vectors and divide them by a number too.',
      ],
      [
        'A turret is shooting at the player. `bullet_speed` should return a vector that points from the barrel (`muzzle`) to the target and has a length of `speed`.',
        "Right now the bullet flies fast at a distant target and slowly at a close one. How long should the direction be so that distance doesn't affect the speed?",
      ],
    ],
    zor: {
      title: 'The closer, the stronger',
      gorev: `Right now the explosion pushes everyone with the same power. A real explosion gets weaker with distance.

Add the function [[blast(position, source, power, reach)]]. It should return the position after the blast:

- Someone very close to the center is thrown by [[power]]. The power drops evenly with distance and reaches 0 at exactly [[reach]]. Halfway out, half the power is left.
- Anyone beyond [[reach]] doesn't move.
- Someone standing right on the explosion is thrown upward, with full power.

[[is_in_range]] and [[push]] should stay as they are.`,
      hints: [
        'Divide the distance by the range and you get a number between 0 and 1. What is it at the center, and what is it at the edge of the range?',
        'If you work out the power for someone out of range, it comes out negative. Which way would they go then?',
        "If the two points are the same, there's no direction between them. Handle that case separately. Which sign was up in Godot?",
      ],
      ozet: 'In Worms, you can land a bomb a little to one side of a worm to throw it the way you want. Because the power drops with distance, aiming becomes a skill.',
    },
  });

  D('dash', {
    yazi: {
      '# elim boşsa eskisi aklımda kalsın': '# if my hand is empty, remember the old one',
      '# direction: solda -1, sağda 1': '# direction: -1 for left, 1 for right',
    },
    b: {
      s: "A dash is a short, fast burst forward. It works while running, but if you press it standing still, the character doesn't move. Why?",
      o: [
        'With no arrow key held, [[direction]] is 0',
        "A speed of 600 isn't enough from a standstill",
        'Gravity pins the character to the ground',
      ],
      n: [
        "600 is much faster than walking. But look at what it's multiplied by first.",
        'Gravity only changes the vertical speed. This line sets the horizontal one.',
      ],
      a: 'When you let go of the keys, the direction is 0, and 0 times 600 is 0. But the character is still facing one way. Keep the last direction it faced in a variable, and it can dash from a standstill too.',
    },
    k: `A dash is a move that gives the character a very high speed for a short time. You could use one to cross a pit full of spikes, for example.

The dash you'll write in this lesson works like this:

- It goes the way the character is facing. [[facing]] keeps the last direction, so it works from a standstill too.
- Its speed and duration are always the same. 600 pixels per second for 0.15 seconds comes to about 90 pixels.
- While it lasts, the character doesn't fall and doesn't listen to the arrow keys.
- A new dash can start 0.4 seconds after the last one started. In the air, you only get one.

### Writing a state that lasts a short time

When the character should behave differently for a while, you keep the time left in a timer. In the example below, the character is stunned and stays put until the timer runs out:

~~~
if stun_left > 0:
    stun_left -= delta
    velocity = Vector2.ZERO
    move_and_slide()
    return   # skip the rest
~~~

First, the time that passed in this frame is taken off the timer. Then the speed is set and the character is moved. [[return]] leaves the function, so the walking, gravity and jumping lines below it don't run on that frame. You can build the dash the same way. What changes is the character's speed.

### A common mistake

Code below the [[return]] line doesn't run at all while this state lasts. If the line that counts down the cooldown is down there too, the timer stops for the whole dash.

### Try it

When all the steps are done, try to dash twice without touching the ground. Then press it over and over on the ground. The single air dash should block the first, and the cooldown should block the second.`,
    d: `In this lesson you use three separate variables: the time left, the cooldown, and whether you can dash. The same three are useful for a spell, a dodge or a heavy attack. How long an ability lasts and when you can use it again are separate decisions, so their timers are separate too.

**Making a dash look powerful:** You can add a very short freeze at the start, a trail behind the character and a small push to the camera. The move looks stronger even at the same speed.

**What happens to the speed after a dash?** The walking line in this lesson sets the horizontal speed again on every frame, so the character goes back to normal right away. If your character walks with acceleration, the speed of 600 lingers and the character slides as if on ice. In that case, bring the speed down to running speed when the dash ends.

In the code below, the first call to [[use()]] starts the cooldown. The second call comes right after and returns [[false]]. Once the time is up, the same function works again.`,
    hints: [
      "When you let go of the key, [[direction]] becomes 0. [[facing]] shouldn't change then.",
      'Only update it while a direction is held: [[if direction != 0:]]',
      '[[if direction != 0: facing = 1 if direction > 0 else -1]]',
    ],
    steps: [
      {
        baslik: 'Facing direction',
        gorev: `Walking and jumping are ready, so leave them as they are.

Which way is the character facing? Keep that in the variable [[facing]]. It should be 1 when walking right and -1 when walking left. When the key is released, it should keep its last value.

This way of writing comes in handy: [[x = A if condition else B]]. If the condition is true you get A, otherwise B.

The tests look for these names: [[var facing = 1]].`,
        hints: [
          "When you let go of the key, [[direction]] becomes 0. [[facing]] shouldn't change then.",
          'Only update it while a direction is held: [[if direction != 0:]]',
          '[[if direction != 0: facing = 1 if direction > 0 else -1]]',
        ],
      },
      {
        baslik: 'The dash',
        gorev: `Time to dash. When the [[dash]] key is pressed, the character should move at a constant speed for 0.15 seconds, the way it's facing.

During that time it shouldn't fall, and it shouldn't listen to the arrow keys. Keep the time left in a timer.

The tests look for these names: [[const DASH_SPEED = 600.0]], [[const DASH_TIME = 0.15]], [[var dash_time_left = 0.0]].`,
        hints: [
          'Put the dash code before the walking code. That way [[return]] skips the rest.',
          "Give [[velocity]] a new vector. If its y is 0, the character doesn't fall.",
          'The part that checks the key ([[is_action_just_pressed("dash")]]) should come before the dash code.',
        ],
      },
      {
        baslik: 'Cooldown',
        gorev: `The player shouldn't be able to dash over and over. A new dash should only be possible 0.4 seconds after the last one started.

The cooldown timer should count down during the dash too. Where can you put that line so it's never skipped?

The tests look for these names: [[const DASH_COOLDOWN = 0.4]], [[var dash_cooldown_left = 0.0]].`,
        hints: [
          'Put the line that counts down at the very top of the function. Any lower and the [[return]] in the dash skips it.',
          'The condition has two parts now: [[is_action_just_pressed("dash") and dash_cooldown_left <= 0]].',
          'Fill the timer when the dash starts. The dash takes 0.15 seconds, so you wait another 0.25 after it ends.',
        ],
      },
      {
        baslik: 'One dash in the air',
        gorev: `The character should only be able to dash once in the air. Starting a dash uses it up, and touching the ground gives it back.

The tests look for these names: [[var can_dash = true]].`,
        hints: [
          'Give the dash back at the top of the function: [[if is_on_floor(): can_dash = true]].',
          'The condition has three parts now: the key was pressed, the cooldown is over, and a dash is available.',
          'Set [[can_dash = false]] when the dash starts. Some games also give the dash back when you pick up a crystal.',
        ],
      },
    ],
    testler: {
      'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur':
        'Walking: moves left and right at SPEED, stops when you let go',
      'Yerçekimi: havadan bırakılınca yere iner': 'Gravity: falls to the ground when dropped',
      'Zıplama: yerdeyken "jump" ile zıplar ve geri iner':
        'Jumping: jumps from the ground with "jump" and comes back down',
      'facing son yürünen yönü tutar': 'facing keeps the last direction walked',
      'Dash ~0,15 sn boyunca 600 hızla sürer, sonra normale döner':
        'The dash lasts ~0.15 s at a speed of 600, then back to normal',
      'Dash sırasında yerçekimi yok': 'No gravity during the dash',
      '0,2 sn sonra ikinci dash yok, 0,6 sn sonra var': 'No second dash after 0.2 s, but there is one after 0.6 s',
      'Havada bir kez dash; yere inince hak geri gelir': 'One dash in the air, landing gives it back',
      'Yukarı dash': 'Dash up',
      'Aşağı dash': 'Dash down',
      'Sağ yukarı çapraz, aynı hızda': 'Diagonal up and right, same speed',
      'Sol aşağı çapraz, aynı hızda': 'Diagonal down and left, same speed',
      'Dash sürerken yön değişmez': "Direction doesn't change during the dash",
      'Yukarı dash bitince fırlamaz': "Doesn't keep flying after an upward dash",
    },
    mesaj: {
      'Sola yürüdükten sonra facing -1 olmalı (tuş bırakılınca da korunmalı)':
        'After walking left, facing should be -1 (and stay that way when the key is released)',
      'Sağa yürürken facing 1 olmalı': 'facing should be 1 while walking right',
      'Dash yaklaşık 9 kare (0,15 sn) 600 hızla sürmeli; {0} kare sürdü':
        'The dash should last about 9 frames (0.15 s) at a speed of 600. It lasted {0} frames',
      'Dash bitince normal harekete dönmeli': 'It should go back to normal movement after the dash',
      'Karakter sola bakarken dash sola gitmeli; velocity.x = {0}':
        'The dash should go left when the character faces left. velocity.x is {0}',
      'Dash sırasında yerçekimi olmamalı; karakter {0} px düştü':
        'There should be no gravity during the dash. The character fell {0} px',
      'Cooldown (0,4 sn) dolmadan ikinci dash yapılmamalı':
        "There shouldn't be a second dash before the cooldown (0.4 s) is over",
      'Cooldown dolunca tekrar dash yapılabilmeli': 'It should be able to dash again once the cooldown is over',
      'Havada ilk dash yapılabilmeli': 'The first dash in the air should work',
      'Test için hâlâ havada olmalıydı': 'It should still have been in the air for this test',
      'Havada ikinci dash olmamalı; yere değince hak yenilenmeli':
        "There shouldn't be a second dash in the air. Touching the ground should give it back",
      'Yere indikten sonra dash hakkı geri gelmeli': 'The dash should come back after landing',
      'velocity ({0}, {1}) olmalıydı, ({2}, {3}) oldu.': 'velocity was ({2}, {3}). It should be ({0}, {1}).',
      'Sağa dash atarken sola ve yukarı bastım, velocity ({0}, {1}) oldu.':
        'I pressed left and up during a dash to the right, and velocity became ({0}, {1}).',
      'Yukarı dash bitti ama velocity.y hâlâ {0}. Karakter yükselmeye devam ediyor.':
        'The upward dash is over, but velocity.y is still {0}. The character keeps going up.',
    },
    ozet: 'A dodge roll and a lunging attack are both dashes. The cooldown of a spell uses the same timer too.',
    c: [
      [
        "The time goes down by 0.125 every frame. After two frames it's 0 and the loop stops.",
        [
          'After two frames the time is exactly 0, so the condition `> 0` is no longer true.',
          'After the first frame there are still 0.125 seconds left.',
        ],
      ],
      [
        'The dash lasts for the first two frames, 60 + 60. When the time runs out, the other two are normal running, 20 + 20. That makes 160.',
        [
          'You counted all four frames as dashing. The time runs out on the second one.',
          'You counted three frames as dashing. By the third, `remaining` is already 0.',
          'You counted all four frames as normal running. On the first two it moves 60.',
        ],
      ],
      [
        "When the key is released, `direction` becomes 0, but `facing` doesn't change. It keeps the last direction. If you dash while standing still, that's the way you go.",
        [
          "The one that's 0 is `direction`. The `if` keeps that value out of `facing`.",
          '1 was the direction at the start. The -1 in the middle changed it.',
        ],
      ],
    ],
    hg: [
      "You need to wait 0.4 seconds between dashes. The wait isn't over, but the character dashes anyway.",
      "If you dash while standing still, the character should dash the way it's facing. It's facing left, but it doesn't move.",
      'You should get your dash back when you land. Right now you get it back in the air.',
    ],
    h: [
      [
        "With 0.4 seconds left on the cooldown, the condition shouldn't be true. What if it were 0 and not 0.4?",
        'A dash should only start when the cooldown is over. `>=` did the exact opposite, so the character dashed during the cooldown.',
      ],
      [
        'No key is pressed right now. Which of the two variables still holds a direction?',
        'With no key pressed, `direction` is 0 and the dash goes nowhere. `facing` holds the last direction the character faced.',
      ],
      [
        '`step(false)` says the character is in the air. Should the dash come back then?',
        'If the dash comes back in the air, the player can fly by dashing again and again without landing. Give it back on the ground.',
      ],
    ],
    g: [
      [
        "There's a gap full of spikes ahead. Is the dash long enough? `dash_distance` should multiply speed by duration and return the distance. `can_pass` should return `true` if that distance is at least as long as the gap (`gap`).",
        "You've already worked out the distance, so you can call that function inside `can_pass`. If the distance is exactly the same as the gap, you still make it.",
      ],
      [
        '`can_start_dash` should return `true` when three conditions are all met: the cooldown is over (0 or below), you have a dash available (`chances`), and you have at least 20 energy.',
        "Right now it only checks `chances`. If even one condition isn't met, the result should be `false`. Exactly 20 energy is enough.",
      ],
      [
        "The character shouldn't go sliding off as if on ice when the dash ends. `dash_end` should bring the speed down to 200 at most, and to -200 when going left. If it's slower than that, leave it alone.",
        "There are three cases: too fast to the right, too fast to the left, and already slow. When it's too fast to the left, the number is less than -200.",
      ],
    ],
    kiyas: {
      soru: 'Both dashes cover the same distance. One takes longer, the other is yours.',
      etiket: ['Longer', 'Yours'],
      a: 'Over the same distance, a short dash feels like a strike and a long one feels like a slide. The long one makes aiming easier, the short one makes escaping easier.',
    },
    zor: {
      title: 'Dash in eight directions',
      gorev: `The dash only goes left and right. Now it should go up, down and diagonally too.

- The dash should go in whichever direction is held when it starts. The up and down keys are called [["ui_up"]] and [["ui_down"]].
- If no direction is held, it should go the way the character is facing, as before.
- A diagonal dash should also move at exactly [[DASH_SPEED]], no faster.
- Changing keys during the dash shouldn't change its direction.
- After an upward dash, the character shouldn't keep flying up.`,
      hints: [
        "The direction isn't a single number anymore. What can hold both axes together?",
        "Go 1 right and 1 up, and the total distance is longer than 1. There's a function that keeps a vector's direction and makes its length 1.",
        'Store the direction in a variable on the frame the dash starts, and read it from there after that. What should happen to the vertical speed on the last frame of the dash?',
      ],
      ozet: 'The dash in Celeste goes in eight directions too. The moves you can do with one key go from two to eight, and the level designer can suddenly build a lot more puzzles.',
    },
  });

  D('duvar', {
    yazi: {
      '# her karede çalışan yürüme satırı': '# the walking line, runs every frame',
      '# duvara değiyor ama yerde değil mi': '# touching a wall but not on the ground?',
      '# duvar hangi yana itiyor: 1 ya da -1': '# which way the wall pushes: 1 or -1',
      'duvar sağda': 'wall on the right',
      'duvar solda': 'wall on the left',
      'duvardan': 'off the wall',
    },
    b: {
      s: 'The character is against a wall on the right. You jumped while holding right, and the code threw it to the left. But it stuck to the wall again right away. Why?',
      o: [
        'The walking line turns the speed back to the right',
        'The push is too weak to get it off the wall',
        'The wall pulls in characters that are close',
      ],
      n: [
        'However strong the push is, a new number is written over the speed on the next frame.',
        "Walls don't pull. The character's own speed takes it there.",
      ],
      a: "The push runs only once, but the walking line runs every frame. One frame later it saw the right key and turned the speed to the right again. In this lesson you'll pause the walking line for a short time.",
    },
    k: `In a wall jump, the character pushes off a wall and launches itself the other way. You can climb between two walls by jumping back and forth.

The move has two parts:

- **Wall slide:** The character falls slowly while against a wall. The player gets time to think about where to jump.
- **Wall jump:** When you jump, the character goes up and away from the wall.

### Which side is the wall on?

You can ask Godot:

~~~
if is_on_wall_only():
    print(get_wall_normal().x)
    # -1 if the wall is on the right, 1 if it's on the left
~~~

[[is_on_wall_only()]] gives [[true]] if the character is on a wall but not on the ground. Standing in a corner, you touch both the ground and the wall. The result is [[false]] then, and the normal jump works.

[[get_wall_normal()]] gives the direction that points out of the wall. This is called the wall's normal. It's [[(-1, 0)]] for a wall on the right and [[(1, 0)]] for one on the left. It already points away from the wall, so you just multiply it by the strength of the push. You don't need a minus sign.

### Control lock

When players jump, they're usually still pressing toward the wall. The walking code runs every frame, so it overwrites the horizontal speed and the character goes back to the wall. To prevent that, the arrow keys don't change the horizontal speed for 0.18 seconds after the jump. This is called a control lock, and you write it with a timer like the one in the dash.

### Try it

Jump while holding the key toward the wall. Set the lock to 0.05 first, then to 0.5. Too short and the character goes straight back to the wall. Too long and it's slow to respond to the keys.`,
    d: `**Coyote time on walls:** Some players press away from the wall first and then jump. By the time they press jump, they've already left the wall. Add the coyote time from the jumping lesson to walls as well, and that jump works too.

**One piece of code is enough for both walls.** [[get_wall_normal()]] gives the right direction on either side, so you don't have to write the left and right walls separately.

In the example below, the wall is on the right and its normal is [[Vector2.LEFT]]. The x of that is -1, so the horizontal speed comes out as -200 and the character goes left. To try a wall on the left, write [[Vector2.RIGHT]]. The horizontal speed changes sign and the vertical speed stays at -300.`,
    hints: [
      'Ask first: is [[is_on_wall_only()]] true?',
      "Only slow it down while it's falling, when [[velocity.y > 0]].",
      '[[velocity.y = min(velocity.y, SLIDE_SPEED)]]',
    ],
    steps: [
      {
        baslik: 'Wall slide',
        gorev: `Walking and jumping are ready, so leave them as they are.

When the character is falling against a wall, its speed shouldn't go above [[SLIDE_SPEED]]. Don't slow it down on the way up.

[[is_on_wall_only()]] gives [[true]] if the character is on a wall but not on the ground.

The tests look for these names: [[const SLIDE_SPEED = 90.0]].`,
        hints: [
          'Ask first: is [[is_on_wall_only()]] true?',
          "Only slow it down while it's falling, when [[velocity.y > 0]].",
          '[[velocity.y = min(velocity.y, SLIDE_SPEED)]]',
        ],
      },
      {
        baslik: 'Wall jump',
        gorev: `When you jump on a wall, the character should launch up and away from it. The jump from the ground should stay the same.

[[get_wall_normal().x]] tells you which way to go.

The tests look for these names: [[const WALL_PUSH = 260.0]].`,
        hints: [
          'Check the key on the outside: [[if Input.is_action_just_pressed("jump"):]]. Check the ground and the wall inside it: [[if is_on_floor(): ... elif is_on_wall_only(): ...]]',
          '[[get_wall_normal()]] gives a Vector2. You only need its [[.x]].',
          'Multiply the direction by [[WALL_PUSH]]. On a right wall you get -260, and the character goes left.',
        ],
      },
      {
        baslik: 'Control lock',
        gorev: `Jump while pressing toward the wall. The character goes straight back to it.

For 0.18 seconds after a wall jump, the arrow keys shouldn't change the horizontal speed. When the time is up, everything should work as before.

The tests look for these names: [[const LOCK = 0.18]], [[var lock_left = 0.0]].`,
        hints: [
          'Put the line [[velocity.x = direction * SPEED]] inside [[if lock_left > 0: ... else: ...]]. It belongs in the [[else]] part.',
          "While the lock is on, only count down [[lock_left]] and don't touch [[velocity.x]]. The character keeps moving at -260.",
          'Fill the lock when you jump off the wall: [[lock_left = LOCK]].',
        ],
      },
    ],
    testler: {
      "Duvara doğru basarak düşerken hız 90'ı geçmez": 'Fall speed stays at 90 or less when pressing toward the wall',
      'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur':
        'Walking: moves left and right at SPEED, stops when you let go',
      'Yerçekimi: havadan bırakılınca yere iner': 'Gravity: falls to the ground when dropped',
      'Zıplama: yerdeyken "jump" ile zıplar ve geri iner':
        'Jumping: jumps from the ground with "jump" and comes back down',
      'Sağ duvarda kayarken zıplayınca yukarı ve sola fırlar':
        'Jumping while sliding on a right wall launches it up and left',
      'Sol duvarda zıplayınca sağa fırlar': 'Jumping on a left wall launches it right',
      'Duvardan uzakta, havadayken zıplamaz': "Doesn't jump in the air away from a wall",
      'Duvara doğru basmaya devam etse bile 0,1 sn uzaklaşır, sonra kontrol döner':
        'Moves away for 0.1 s even while pressing toward the wall, then control returns',
      'Dash basılıyken duvarda kalır': 'Stays on the wall while dash is held',
      '1,5 saniye sonra kayar': 'Slides after 1.5 seconds',
      'Bırakıp yeniden tutunmak süreyi doldurmaz': "Letting go and grabbing again doesn't refill the time",
      'Yere değince süre dolar': 'Touching the ground refills the time',
      'Tutunurken duvardan zıplar': 'Can wall jump while holding on',
      'Duvardan uzakta tutunamaz': "Can't hold on away from a wall",
    },
    mesaj: {
      'Duvarda kayarken velocity.y {0}; en fazla 90 olmalı':
        'velocity.y is {0} while sliding on the wall. It should be 90 at most',
      'Duvar zıplamasında velocity.y ≈ -520 olmalı; şu an {0}':
        "On a wall jump, velocity.y should be about -520. It's {0}",
      'Duvardan uzağa (sola) itilmeli; velocity.x = {0}':
        'It should be pushed away from the wall (left). velocity.x is {0}',
      'Sol duvardan yukarı ve sağa fırlamalı; velocity = ({0}, {1})':
        'It should launch up and right off a left wall. velocity is ({0}, {1})',
      'Yanında duvar yokken havada bir daha zıpladı': 'It jumped again in the air with no wall next to it',
      'Kilit sırasında sağa basmak hızı değiştirmemeli; 0,1 sn sonra velocity.x = {0}':
        "Pressing right shouldn't change the speed during the lock. After 0.1 s, velocity.x is {0}",
      'Kilit bitince kontrol geri gelmeli; velocity.x = {0}':
        'Control should return when the lock ends. velocity.x is {0}',
      'Duvarda bir saniye tutundum, karakter {0} piksel kaydı.':
        'I held on to the wall for a second, and the character slid {0} pixels.',
      'Süre doldu, 0,4 saniye daha bastım. Karakter {0} piksel indi, 36 civarı inmeliydi.':
        'The time ran out and I kept holding for 0.4 seconds. The character went down {0} pixels. It should be about 36.',
      'Yarım saniyem kalmıştı ama yeniden tutunamadı.':
        "I had half a second left, but it couldn't grab the wall again.",
      'Önce 1 saniye tutundum, bıraktım, yeniden tutundum. Toplam 1,5 saniye geçti, hâlâ duvarda.':
        "I held on for 1 second, let go and grabbed again. That's 1.5 seconds in total, and it's still on the wall.",
      'Yere indim, zıplayıp yeniden tutundum. Karakter {0} piksel kaydı.':
        'I landed, jumped and grabbed the wall again. The character slid {0} pixels.',
      'Tutunurken zıpla tuşuna bastım, velocity ({0}, {1}) oldu.':
        'I pressed jump while holding on, and velocity became ({0}, {1}).',
      'Yanında duvar yokken dash tuşuna bastım, karakter havada kaldı.':
        'I pressed dash with no wall nearby, and the character stayed in the air.',
    },
    ozet: "Some games give you the wall jump later on. Then the player can climb to places they couldn't reach before.",
    c: [
      [
        '`min` gives the smaller of two numbers. A character falling fast is brought down to 90, and one falling at 50 stays the same.',
        [
          '400 is the bigger number. `min` picks the smaller one.',
          "50 is already less than 90. The limit doesn't speed up a character that's falling slowly.",
        ],
      ],
      [
        'The normal points out of the wall. If it points left, the wall is on your right and you launch to the left.',
        [
          'The direction is right, but the wall is on the wrong side. If the normal points left, the wall is on the other side.',
          'The x of `Vector2.LEFT` is -1. Multiplied by 300, it comes out negative.',
        ],
      ],
      [
        "The lock lasts two frames, and the speed doesn't change during that time. On the third frame the lock is over and the key sets the speed to 200.",
        [
          'On the second frame the lock still has 0.25 seconds left.',
          "The lock starts out full. The key can't change the speed on the first frame.",
          'The lock ends after two frames. On the third, the `else` part runs.',
        ],
      ],
    ],
    hg: [
      'The wall is on your left. A wall jump should send the character right, but it goes into the wall.',
      'You should jump normally on the ground, and off the wall in the air. Standing next to a wall, you still jump off it.',
      'After a wall jump, the arrow keys should do nothing for 0.2 seconds. Right now the character turns back right away.',
    ],
    h: [
      [
        'If `normal_x` is 1, the wall is on the left. Which way should the character go?',
        "The wall's normal already points out of the wall. The minus sign pushed the player into the wall.",
      ],
      [
        'On the first try the character is in a corner, on the ground and on the wall. Which of the two does the condition check?',
        "In a corner you touch both the ground and the wall, and what you want is a normal jump. Godot's `is_on_wall_only()` checks for this too.",
      ],
      [
        'The lock has 0.2 seconds left. Which part runs now, the `if` or the `else`?',
        "The keys shouldn't change the speed during the lock. The condition was backwards, so a player who kept pressing toward the wall stuck to it again right away.",
      ],
    ],
    g: [
      [
        "The character should slide slowly down the wall. When it's on a wall and falling (`vy > 0`), `slide_speed` should keep the speed at `limit` or less. Otherwise it should return `vy` unchanged.",
        'You need two conditions at once. On the way up `vy` is negative, so leave it alone. For the limit, you can pick the smaller of two numbers.',
      ],
      [
        'Hanging on a wall is tiring. While holding on, `new_power` should lower the power by `delta` (never below 0). After letting go, it should raise it by `delta` (never above 2).',
        "There's a lower limit when it goes down and an upper limit when it goes up. Which one needs `max`, and which one needs `min`?",
      ],
      [
        "Let's have two kinds of wall jump. If the player is pressing away from the wall (`far_away`), the push is 300, otherwise it's 120. The vertical speed is always -500. `wall_speed` should return the velocity as a `Vector2`.",
        'The jump with 120 is ready. Pick the push based on `far_away` first, then use it in the same calculation.',
      ],
    ],
    kiyas: {
      soru: 'Slide down a wall, then jump. In one of them the wall has almost no grip.',
      etiket: ['Slippery', 'Yours'],
      a: "A slow slide gives you time to think. A fast one makes the climb tense. Use the slow one when there's a lot to climb, and the fast one for an escape scene.",
    },
    zor: {
      title: 'Hold on to the wall',
      gorev: `The character should be able to hold on to a wall without sliding, but not forever.

- In the air, if **the dash key is held** while pressing toward the wall, the character should stay where it is.
- It can hold on for **1.5 seconds** in total. When the time runs out, it should slide as before.
- Letting go and grabbing again shouldn't refill the time. Only touching the ground should.
- Wall jumps should work while holding on too.`,
      hints: [
        "Keep the grip that's left in a timer. When does it go down, and when does it fill up?",
        'What should the fall speed be while holding on? Set it after gravity, or the character slips down bit by bit.',
        "[[is_action_pressed]] gives [[true]] for as long as the key is held. What else belongs in the condition besides the key? The wall, the direction, the grip that's left.",
      ],
      ozet: 'You hold on to walls in Celeste too, and you fall when your stamina runs out. With limited stamina, a wall is no longer a safe place and the player has to decide in a hurry.',
    },
  });

  D('toplama', {
    yazi: {
      '# para alınınca': '# when a coin is picked up',
      '# sonraki parada': '# at the next coin',
      '# kombo 1 ise 10, 2 ise 20, 3 ise 30': '# combo 1 gives 10, 2 gives 20, 3 gives 30',
    },
    b: {
      s: 'A second coin picked up within 1.5 seconds counts as a combo. You took a coin, went to make tea, came back and took another. The game still said "combo!" What\'s missing from the code?',
      o: [
        'A line that counts the time down',
        'A shorter time, 1.5 seconds is too long',
        'A line that sets [[combo]] to 0 at the second coin',
      ],
      n: [
        'Make it 0.5 and it would still be 0.5 when you got back from your tea. Nothing changes that number.',
        "Then coins you grab quickly wouldn't make a combo either. The combo should only reset when the time runs out.",
      ],
      a: "To you, [[combo_time_left]] is a length of time. To the computer, it's a number that says 1.5. If nothing lowers it, it stays at 1.5 forever. You need to lower it on every frame, like the timer in the dash.",
    },
    k: `A combo gives extra points for doing something several times in a row. In this lesson the first coin gives 10 points, the one right after it gives 20 and the next one 30. That gives the player a reason to collect coins quickly.

When the character touches a coin, the scene calls your [[coin_collected()]] function. There, you first check whether there's time left from the previous combo:

~~~
if combo_time_left > 0:    # there's still time
    combo += 1
else:
    combo = 1
score += 10 * combo
~~~

If a new coin comes before the time runs out, [[combo]] goes up by 1. If the time has run out, this coin is the first of a new combo. Then 10 points are multiplied by the combo and added to [[score]].

This code is half the work. It only reads [[combo_time_left]]. The time also has to be refilled at every new coin and count down as the game runs.

### Announcing that the score changed

When the score changes, the text on the screen should update, and maybe a sound should play. You do this with a signal, which you saw in the previous lesson. The character announces that the score changed and sends the new score along with the signal. The text and the sound connect to it. When you want to add another sound, you don't touch the character's code.

### Try it

Pick up two coins in a row, then wait longer than 1.5 seconds and pick up one more. The first two should give 10 and 20 points, and the one you waited for should give 10 again.`,
    d: `**Letting the player hear the combo:** While a combo is running, you can raise the pitch of the coin sound a little each time. One line is enough: [[pitch_scale = 1.0 + combo * 0.05]]. The player hears the combo without looking at the screen.

**A coin doesn't need to know the score.** The coin's code knows nothing about the score text or the sound system. It only announces that it was picked up. If you want to add achievements later, you don't have to open the coin's code.

**Keep the number on the screen apart from the real score.** The real score can become 100 right away while the number on the screen climbs toward it: 30, 60, 90. The code below does this. If the player wants to spend 100 points in a shop, check the real score. Otherwise they'd have to wait for the number on the screen to catch up.`,
    hints: [
      "The function's parentheses stay empty.",
      "Don't call the function yourself, the scene does that. Just write what's inside.",
      'One line below [[func coin_collected():]] is enough: [[score += 10]].',
    ],
    steps: [
      {
        baslik: 'Score',
        gorev: `Walking and jumping are ready, so leave them as they are.

When the character touches a coin, the scene calls the function [[coin_collected()]]. Each coin should raise [[score]] by 10. You've done this before, and this time you write it from scratch.

The tests look for these names: [[var score = 0]], [[func coin_collected()]].`,
        hints: [
          "The function's parentheses stay empty.",
          "Don't call the function yourself, the scene does that. Just write what's inside.",
          'One line below [[func coin_collected():]] is enough: [[score += 10]].',
        ],
      },
      {
        baslik: 'Combo',
        gorev: `Coins picked up within 1.5 seconds of each other should make a combo. The first coin gives 10 points, the second 20 and the third 30. When the time runs out, the combo should go back to 0.

The code in the Notes, under Help, is half the work. Where will you refill the time, and where will you count it down?

The tests look for these names: [[const COMBO_TIME = 1.5]], [[var combo = 0]], [[var combo_time_left = 0.0]].`,
        hints: [
          'Three quick coins should add up to 60 points: 10 + 20 + 30.',
          'Refill the time at every coin. Otherwise the combo ends after 1.5 seconds.',
          'Count the time down at the very top of [[_physics_process]].',
        ],
      },
      {
        baslik: 'Signal',
        gorev: `Every time the score changes, emit the [[score_changed]] signal with the new score. Raise the score first, then emit. Otherwise the listeners get the old score.

The tests look for these names: [[signal score_changed(new_score)]].`,
        hints: [
          'Define the signal at the top, outside the functions.',
          "Put the new score in the parentheses of [[emit]]. That's what the listeners receive.",
          'The line [[score_changed.emit(score)]] goes below the line that raises the score.',
        ],
      },
    ],
    testler: {
      "Puan 0'dan başlar, bir para 10 puan": 'The score starts at 0, one coin gives 10 points',
      'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur':
        'Walking: moves left and right at SPEED, stops when you let go',
      'Yerçekimi: havadan bırakılınca yere iner': 'Gravity: falls to the ground when dropped',
      'Zıplama: yerdeyken "jump" ile zıplar ve geri iner':
        'Jumping: jumps from the ground with "jump" and comes back down',
      'Art arda 3 para: 10 + 20 + 30': '3 coins in a row: 10 + 20 + 30',
      'Arada 1,2 sn geçerse kombo sürer': 'The combo continues after a 1.2 s gap',
      'Arada 2 sn geçerse kombo sıfırlanır': 'The combo resets after a 2 s gap',
      'Dinleyici her yeni puanı alır': 'The listener gets every new score',
      '7 para: en çok 50 puanlık paralar': '7 coins: no coin gives more than 50',
      'Kombo bitince para başına 10': '10 per coin when the combo ends',
      'Ek puan bir kez gelir': 'The bonus comes only once',
      '2 paralık komboya ek puan yok': 'No bonus for a 2-coin combo',
      'Ek puan da haber verilir': 'The bonus sends the signal too',
      'Yeni kombo 10 puandan başlar': 'A new combo starts at 10 points',
    },
    mesaj: {
      '1,2 saniye sonra gelen ikinci para 20 puan vermeli, toplam 30. Şu an {0}':
        "A second coin after 1.2 seconds should give 20 points, 30 in total. It's {0}",
      'Art arda 7 para aldım. 10 + 20 + 30 + 40 + 50 + 50 + 50 = 250 olmalıydı, {0} oldu.':
        'I took 7 coins in a row. The score should be 10 + 20 + 30 + 40 + 50 + 50 + 50 = 250, but it was {0}.',
      '7 paralık kombo bitti. 250 + 70 = 320 olmalıydı, {0} oldu.':
        'A 7-coin combo ended. The score should be 250 + 70 = 320, but it was {0}.',
      '3 paralık kombonun üstünden 6 saniye geçti. Puan 90 olmalıydı, {0} oldu.':
        '6 seconds have passed since a 3-coin combo. The score should be 90, but it was {0}.',
      '2 para aldım, kombo bitti. Puan 30 kalmalıydı, {0} oldu.':
        'I took 2 coins and the combo ended. The score should stay at 30, but it was {0}.',
      '"signal score_changed" yok.': 'There\'s no "signal score_changed".',
      'Üç para ve bir ek puan için 10, 30, 60, 90 haberleri gelmeliydi. Gelen: {0}':
        'Three coins and a bonus should send the signals 10, 30, 60, 90. Received: {0}',
      'Kombo bittikten sonra bir para daha aldım. 90 + 10 = 100 olmalıydı, {0} oldu.':
        'I took another coin after the combo ended. The score should be 90 + 10 = 100, but it was {0}.',
    },
    ozet: 'Hit chains in fighting games use the same timer: every hit refills the time.',
    c: [
      [
        'The combo goes up by 1 with every coin: 10 + 20 + 30 = 60.',
        [
          'You counted every coin as 10 points. `combo` grows with each coin.',
          'You counted all three coins as 30 points. The first gives 10 and the second gives 20.',
        ],
      ],
      [
        'The combo goes 1, 2. Then 2 seconds pass before the third coin, so it resets and counts 1, 2 again.',
        [
          'You put all four coins in the same combo. One of the gaps is longer than 1.5 seconds.',
          "It's 1 at the third coin, and there's one more coin after that.",
          'You counted as if the combo never went back to 0. The last combo only has two coins.',
        ],
      ],
      [
        "Nobody is listening to the signal, but `emit` doesn't give an error and the code goes on. That's why the game works even before you add sound or UI.",
        [
          "The line that adds the coins doesn't depend on the signal. It runs by itself inside `collect`.",
          "The code doesn't stop when nobody is listening, so the second `collect` runs too.",
        ],
      ],
    ],
    hg: [
      'You took your first coin, so the screen should say 10. The text is one step behind and shows 0.',
      'Each coin should set the combo timer back to 1.5 seconds. Collecting coins in a row keeps making it longer.',
      'A coin should only count once. Touch the same one twice and you get points twice.',
    ],
    h: [
      [
        "What's `score` at the moment the signal is sent?",
        'The signal was sent before the score went up, so the screen would show the old score. Here the increased score is sent. Swapping the two lines works too.',
      ],
      [
        'When the second coin comes, the time should still be 1.5. What happens now?',
        'Every coin added more time on top. A player who picked up ten coins would have 15 seconds. A new coin should restart the time.',
      ],
      [
        "What should `taken` be after the first touch so that the second one doesn't count?",
        "The player touches a coin for several frames in a row. If it isn't marked as taken, a single coin gives points on every frame.",
      ],
    ],
    g: [
      [
        'The player picked up coins without a single break. `combo_score` should find the total points for `amount` coins in a row: 10 for the 1st, 20 for the 2nd, 30 for the 3rd, and so on.',
        'Three coins should give 60. You need to go from 1 up to `amount`, and `amount` is included.',
      ],
      [
        "Make a coin magnet: if the player is closer than 100 pixels, the coin should move toward them at 300 pixels per second. If they're farther away, it stays put. `pull` should return the coin's new position.",
        "Check the distance first. If it's close, take the direction from the coin to the player. At 300 pixels per second, how many pixels is that in this frame?",
      ],
      [
        'Every 100 coins give an extra life. The coins can jump straight from 95 to 105. `gained_health` should return `true` if a multiple of 100 was reached between the old and the new amount.',
        'How many full hundreds are there in 95, and how many in 105? When you divide two whole numbers, the fraction is dropped.',
      ],
    ],
    zor: {
      title: 'A reward when the combo ends',
      gorev: `Long combos should be more exciting, but they shouldn't give unlimited points.

- As the combo grows, a coin should give **50 points** at most. The sixth coin and later ones give 50 too.
- When the time runs out and the combo ends, a combo of at least **3 coins** should give a **bonus of 10 points** per coin. A 7-coin combo ends with 70.
- The bonus should come only once, and [[score_changed]] should be sent for it too.
- A new combo should start at 10 points again.`,
      hints: [
        'Think of two things separately: how many coins are in the combo, and how many points does a coin give? Which one does the limit belong to?',
        "There's a single moment when the combo ends. Where does your code reset [[combo]]?",
        'Work out the bonus before the combo is reset. What keeps it from coming again on the next frame?',
      ],
      ozet: 'In Tony Hawk games, the points of a combo only count once the combo ends. Every time, the player wonders: "Do I stop here or stretch it a bit more?"',
    },
  });

  D('hasar', {
    yazi: {
      '# daha yeni çaldı': '# it just rang',
      '# 2 saniye sussun': '# quiet for 2 seconds',
      'zırr': 'ding',
      'öldün': 'you died',
      '# armor: yüzde': '# armor: percent',
    },
    b: {
      s: 'The character has 3 health. Spikes take 1 health every time you touch them. You stepped on a spike once and died before you could get away! How did that happen?',
      o: [
        'The game counts the touch 60 times a second',
        'The spike takes all the health at once',
        'The spike has three points, and each one counts',
      ],
      n: [
        'The spike takes 1 health per touch. How many touches were counted while you stood on it?',
        "The game doesn't count the points. It only checks whether the character is touching the spike. You'd die on a spike with one point too.",
      ],
      a: 'The game asks "is it touching?" 60 times a second. At 1 health per frame, 3 health is gone in no time. That\'s why in many games a character that gets hit takes no damage for a short while. It\'s the time when the character blinks.',
    },
    k: `I-frames are a short time after a hit when the character can't take damage again. Without them, a player who steps on a spike once loses all three health right away.

The player also needs to notice that they were hit. In this lesson you'll build damage out of four parts:

- **Knockback:** The character is thrown away from whatever hit it, and a little upward.
- **I-frames:** The character takes no new damage for 1 second, and it blinks.
- **Screen shake:** The screen shakes for a short time.
- **Signal:** When the health runs out, [[died]] is sent.

### Where does the damage come from?

When the character touches a spike, the scene calls the function [[take_damage(source)]]. As long as it keeps touching, the scene keeps calling. Your code decides which hits don't count.

### Direction of the knockback

[[source]] is the position of whatever hit the character. Compare the x values to find out which side the character is on:

~~~
if position.x >= source.x:
    print("I'm to the right of the spike")
else:
    print("I'm to the left of the spike")
~~~

On the right it should be thrown right, and on the left it should be thrown left. Up is negative, so the y of the [[KNOCKBACK]] constant is -320.

### Two separate times

A character that's been thrown ignores the arrow keys for 0.25 seconds, but it's protected from damage for 1 second. So when control returns, the character is still protected and the player has time to get away from the spike. Keep a separate timer for each.

### Try it

Stand on the spikes and count when you lose health. Then try to escape before the protection ends.`,
    d: `**How do you calculate damage?** There are two common ways:

- **Subtraction:** [[power - armor]]. It's easy to understand, but if the armor is greater than the attack, the result is negative and the character gains health from being hit. You can prevent that with a minimum of 1 damage.
- **Ratio:** [[power * 100.0 / (100 + armor)]]. The damage shrinks as armor grows, but it never reaches 0. It can still become 0 when you turn it into a whole number, so a minimum of 1 is useful here too.

The code below uses the ratio. An attack of 30 does 20 damage to 50 armor. With 5000 armor the calculation gives 0, but [[maxi]] raises it to 1. Thanks to this limit, even a weak enemy can beat someone in heavy armor eventually. If you don't want that, make the limit 0.

**Lower the health in one place only.** If all damage goes through [[take_damage()]], then i-frames, armor, sound and death always work. If you lower the health somewhere else too, you might forget one of them there.`,
    hints: [
      'Write the function outside [[_physics_process]].',
      "You won't need [[source]] in this step, but keep it in the parentheses.",
      '[[health = max(health - 1, 0)]]',
    ],
    steps: [
      {
        baslik: 'Health and take_damage',
        gorev: `Walking and jumping are ready, so leave them as they are.

The character should have 3 health. When it touches a spike, the scene calls the function [[take_damage(source)]], and you'll write it. Each call should lower the health by 1, but never below 0.

The tests look for these names: [[const MAX_HEALTH = 3]], [[var health]], [[func take_damage(source: Vector2)]].`,
        hints: [
          'Write the function outside [[_physics_process]].',
          "You won't need [[source]] in this step, but keep it in the parentheses.",
          '[[health = max(health - 1, 0)]]',
        ],
      },
      {
        baslik: 'Knockback',
        gorev: `When the character is hit, it should be thrown away from the source and a little upward. [[source]] is the position of whatever hit it. Is the character to the right of it, or to the left?

Add a 0.25-second lock so the arrow keys don't spoil the knockback. It's the same lock as in the wall lesson.

The tests look for these names: [[const KNOCKBACK = Vector2(260, -320)]], [[const LOCK_TIME = 0.25]], [[var lock_left = 0.0]].`,
        hints: [
          "If the character is on the right ([[position.x >= source.x]]), the direction is 1. On the left, it's -1.",
          'The lock works as in the wall lesson: [[if lock_left > 0: lock_left -= delta else: velocity.x = direction * SPEED]].',
          "You can use the name [[direction]] inside [[take_damage]] too. It doesn't get mixed up with the [[direction]] in the other function.",
        ],
      },
      {
        baslik: 'I-frames',
        gorev: `Stand on a spike for a moment and all your health is gone. After taking damage, the character shouldn't take any more for 1 second. A hit during that time should change neither the health nor the velocity.

While [[invincible]] is greater than 0, the scene makes the character blink.

The tests look for these names: [[const INVINCIBLE_TIME = 1.0]], [[var invincible = 0.0]].`,
        hints: [
          'Make this the first line of the function: [[if invincible > 0: return]].',
          'Count the time down at the very top of [[_physics_process]].',
          "Don't take damage if the health is already 0, either: [[if invincible > 0 or health <= 0:]]",
        ],
      },
      {
        baslik: 'Shake and the death signal',
        gorev: `Two parts to go.

- When the character takes damage, [[shake]] should become 1.0 and drop to 0 at a rate of 2 per second. The scene shakes the screen, you just provide the number.
- When the health runs out, [[died]] should be sent once.

The tests look for these names: [[var shake = 0.0]], [[signal died]].`,
        hints: [
          'Define the signal at the top: [[signal died]].',
          'Write this right below the line that lowers the health: [[if health == 0: died.emit()]].',
          "You already have the condition [[health <= 0]]. A dead character can't be hit again, so the signal isn't sent a second time.",
        ],
      },
    ],
    testler: {
      'Bir hasar → can 2': 'One hit → health 2',
      "Can 0'ın altına inmez": "Health doesn't go below 0",
      'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur':
        'Walking: moves left and right at SPEED, stops when you let go',
      'Yerçekimi: havadan bırakılınca yere iner': 'Gravity: falls to the ground when dropped',
      'Zıplama: yerdeyken "jump" ile zıplar ve geri iner':
        'Jumping: jumps from the ground with "jump" and comes back down',
      'Sağdaki dikene değince sola ve yukarı fırlar; 0,1 sn sağa basmak bunu iptal etmez':
        "A spike on the right throws it up and left, and pressing right for 0.1 s doesn't cancel that",
      'Soldaki dikene değince sağa fırlar; kilit bitince kontrol geri gelir':
        'A spike on the left throws it right, and control returns when the lock ends',
      'Arka arkaya iki hasar sadece 1 can götürür': 'Two hits in a row take only 1 health',
      '1,1 sn sonra tekrar hasar alınabilir': 'It can take damage again after 1.1 s',
      "Hasarla shake 1.0 olur, 0,25 sn sonra ~0,5'e iner":
        "A hit sets shake to 1.0, and it's down to ~0.5 after 0.25 s",
      "3. hasarda died signal'i bir kez yayılır": 'The 3rd hit sends the died signal once',
      'İlk vuruş kalkanı kırar, can gitmez': 'The first hit breaks the shield, no health lost',
      'Kalkan kırılınca da savrulur ve sallanır': 'Knockback and shake happen when the shield breaks too',
      'Kalkan kırıldıktan hemen sonra can gitmez': 'No health lost right after the shield breaks',
      'Kalkansızken can gider': 'Without the shield, health goes down',
      '5 saniye sonra kalkan geri gelir': 'The shield comes back after 5 seconds',
      'Yeni vuruş süreyi baştan başlatır': 'A new hit restarts the time',
    },
    mesaj: {
      'can 2 olmalı; şu an {0}': "health should be 2. It's {0}",
      'can 0 olmalı; şu an {0}': "health should be 0. It's {0}",
      'velocity (-260, -320) olmalı; şu an ({0}, {1})': "velocity should be (-260, -320). It's ({0}, {1})",
      "Kilit sırasında girdi knockback'i bozmamalı; velocity.x = {0}":
        "Input shouldn't spoil the knockback during the lock. velocity.x is {0}",
      'Diken soldayken velocity.x 260 olmalı; şu an {0}':
        "With the spike on the left, velocity.x should be 260. It's {0}",
      '0,25 saniye geçti ama karakter hâlâ sola yürümüyor; velocity.x = {0}':
        "0.25 seconds have passed, but the character still isn't walking left. velocity.x is {0}",
      'Dokunulmazken hasar alınmamalı; can = {0}': "It shouldn't take damage while invincible. health is {0}",
      'Süre dolunca hasar alınmalı; can = {0}': 'It should take damage once the time is up. health is {0}',
      'Hasardan hemen sonra shake 1.0 olmalı; şu an {0}': "Right after a hit, shake should be 1.0. It's {0}",
      '0,25 sn sonra ~0,5 olmalı; şu an {0}': "After 0.25 s, it should be ~0.5. It's {0}",
      '"signal died" tanımlı değil': '"signal died" isn\'t defined',
      'Karakterin hâlâ 1 canı var ama died gönderildi': 'The character still has 1 health, but died was sent',
      'died {0} kez yayıldı; tam 1 kez olmalı': 'died was sent {0} times. It should be sent exactly once',
      'Kodda "{0}" adında bir değişken yok.': 'Your code has no variable called "{0}".',
      'Oyun kalkanla başlamıyor.': "The game doesn't start with a shield.",
      'Kalkan varken can {0} oldu, 3 kalmalıydı.': 'With the shield up, health became {0}. It should stay at 3.',
      'Vuruştan sonra kalkan hâlâ duruyor.': 'The shield is still up after the hit.',
      'Kalkan kırıldı ama velocity ({0}, {1}), shake {2}.':
        'The shield broke, but velocity is ({0}, {1}) and shake is {2}.',
      'Yarım saniye sonra gelen ikinci vuruş can götürdü.': 'A second hit half a second later took health.',
      'Kalkan kırıldıktan sonra gelen vuruşta can 2 olmalıydı, {0} oldu.':
        'After a hit with the shield broken, health should be 2, but it was {0}.',
      'Kalkan 5 saniye dolmadan geri geldi.': 'The shield came back before 5 seconds were up.',
      '5 saniye geçti, kalkan geri gelmedi.': "5 seconds passed, and the shield didn't come back.",
      'İkinci vuruştan 3 saniye sonra kalkan geldi, süre baştan başlamamış.':
        "The shield came back 3 seconds after the second hit, so the time didn't restart.",
      'Son vuruştan 5 saniye geçti, kalkan geri gelmedi.':
        "5 seconds have passed since the last hit, and the shield didn't come back.",
    },
    ozet: 'If you want to add an easy mode to your game, try making the i-frames longer first.',
    c: [
      [
        'The first hit brings the health to 2 and starts the protection. The next two calls end at the `return` line.',
        [
          'You counted all three hits. After the first one, `invincible` is greater than 0.',
          "When the first hit came, the protection hadn't started yet.",
        ],
      ],
      [
        'The shield absorbs 3 of the 5 damage and is used up. The other 2 go to the health, which drops to 8.',
        [
          'You took all of the damage from the health. The shield absorbed 3 of it.',
          "A shield can only absorb as much as it has, and it doesn't go negative. The rest of the damage goes to the health.",
          'This would be the result with no shield at all. Damage comes off the shield first.',
        ],
      ],
      [
        'The health runs out on the second hit and "you died" is printed. The hits after that are stopped by the check at the top. Without it, the health would keep going down below zero.',
        [
          'Hits that come after the health reaches 0 end before they get to the text.',
          'The text is printed the right number of times, but the health stays at 0. The `return` at the top blocks the later hits from lowering it.',
        ],
      ],
    ],
    hg: [
      'You had 5 health and took 2 damage. You should have 3 left, but one hit killed you.',
      "On a critical hit, armor comes off first and what's left is doubled. The damage should be 12, but it's 2.",
      'Armor should block 25 percent of the damage. You put it on, but you take just as much.',
    ],
    h: [
      [
        'Take 2 from 5 health and 3 is left. Which one gets picked, 3 or 0?',
        '`min` picks the smaller one, so the health became 0 on the first hit. To stay at 0 or above, use `max`.',
      ],
      [
        'The attack is 10 and the armor is 4. Which operation does the code do first?',
        "Multiplication happens before subtraction, so only the armor was doubled. With parentheses, the armor is subtracted first and what's left is multiplied by two.",
      ],
      [
        'What does 25 / 100 give? Both are whole numbers.',
        '`25 / 100` divides two whole numbers, so it gave 0 and the armor did nothing. With `100.0`, the result is 0.25.',
      ],
    ],
    g: [
      [
        "A character that's hit should be thrown away from the source. `knockback` should return the horizontal speed: `-power` if the source is on the right, `power` if it's on the left or in the same place.",
        "Compare `my_x` with `source_x`. If they're equal, the result should be positive.",
      ],
      [
        "The character should blink while it can't take damage. In `is_shown(duration)`, count how many full 0.1 seconds are left in the time. Return `true` if that number is even, `false` if it's odd. 0.25 seconds has 2 of them, so it's `true`.",
        'Multiply the time by 10 and drop the fraction. To see whether a number is even, look at the remainder when you divide it by 2.',
      ],
      [
        'Falling from high up should hurt. `fall_damage` should return 0 for landing speeds up to 500. Every full 100 above that adds 1 damage: 750 → 2.',
        "First find how far the speed is above 500. For 750 that's 250. How many full 100s are in it?",
      ],
    ],
    kiyas: {
      soru: "Walk into the spikes on purpose. In one of them there's no invincibility after a hit.",
      etiket: ['Unprotected', 'Yours'],
      a: 'Without invincibility, one mistake can cost you all your health. That short time gives the player a moment to recover.',
    },
    zor: {
      title: 'A shield that comes back',
      gorev: `Give the character a shield. Call it [[shield]], and start the game with it up: [[var shield = true]].

- A hit with the shield up should break the shield and not lower the health.
- When the shield breaks, the character should still be thrown back, the screen should shake, and the character should be invincible for 1 second.
- Without the shield, a hit should take health as before.
- The shield should come back **5 seconds** after the last hit. If another hit comes in the meantime, the time should start over.`,
      hints: [
        'Everything that happens on a hit stays the same except for one thing. Which one?',
        'You need a timer for the shield to come back. Both kinds of hit should refill it.',
        "The timer counts down every frame. The shield comes back the moment it runs out. Check that [[died]] isn't sent when the shield breaks, too.",
      ],
      ozet: 'In Halo, when your shield breaks you hide for a while and it fills up again. The player isn\'t hunting for health packs. They\'re wondering "is it safe to go out now?"',
    },
  });

  D('bos-m', {
    k: "There's no starting code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `Strap a jetpack to the character's back.

- It should walk left and right, and fall when there's nothing under it.
- It should rise while the jump key is held, and fall when you let go.
- The fuel should be limited. It should fly for about a second, then fall even if the key is held.
- If you let go and press again, it should go on with the fuel that's left.
- Touching the ground should refill the fuel.

To reach the coin at the top, use your fuel in short bursts.`,
    hints: [
      'The only new thing is the fuel. Keep the seconds of flight you have left in a variable.',
      '[[Input.is_action_pressed("jump")]] tells you whether the key is held. If it is and there\'s fuel, speed up upward and lower the fuel by [[delta]].',
      "The upward push should be stronger than gravity, or the character won't lift off. Refill the fuel when [[is_on_floor()]] is true.",
    ],
    plan: [
      'Walking and falling.',
      'Push up while the key is held.',
      'Count the fuel, stop pushing when it runs out.',
      'Refill it on the ground.',
    ],
    testler: {
      'Sağa sola yürür, bırakınca durur': 'Walks left and right, stops when you let go',
      'Havadan bırakınca yere iner': 'Falls to the ground when dropped',
      'Basılı tutunca yükselir, bırakınca iner': 'Rises while the key is held, comes down when you let go',
      'Yakıt bitince düşer': 'Falls when the fuel runs out',
      'Basış boşa gitmez, kalan yakıt durur': "Letting go keeps the fuel that's left",
      'Havada depo dolmaz': "The tank doesn't refill in the air",
      'Yere değince yeniden uçar': 'Flies again after touching the ground',
    },
    mesaj: {
      'Sağa basınca sola gitti.': 'It went left when I pressed right.',
      'Sağa basılı tuttum, yarım saniyede {0} piksel gitti. Yürüdüğü belli olmuyor.':
        "I held right, and it moved {0} pixels in half a second. You can hardly tell it's walking.",
      'Yarım saniyede {0} piksel gitti. Ekrandan fırlıyor, biraz yavaşlat.':
        "It moved {0} pixels in half a second. It's flying off the screen, so slow it down a bit.",
      'Tuşu bıraktım, karakter hâlâ gidiyor.': 'I let go of the key, and the character is still moving.',
      'Sola basınca sola gitmedi.': "It didn't go left when I pressed left.",
      'Havadan bıraktım, 2,5 saniye geçti, hâlâ yere inmedi.':
        "I dropped it from the air, and after 2.5 seconds it still hasn't landed.",
      'Tuşu yarım saniye basılı tuttum, {0} piksel yükseldi.':
        'I held the key for half a second, and it rose {0} pixels.',
      'Tuşu bıraktım, 6 saniye geçti, yere inmedi.': "I let go of the key, and after 6 seconds it hasn't landed.",
      'Tuşu 6 saniye basılı tuttum, hiç düşmeye başlamadı. Yakıt bitmiyor.':
        "I held the key for 6 seconds, and it never started to fall. The fuel doesn't run out.",
      'Tuşu basılı tuttum, ancak {0} saniye sonra düşmeye başladı. Yakıt bir saniye kadar yetsin.':
        'I held the key, and it only started to fall after {0} seconds. The fuel should last about a second.',
      'Yakıt 0,35 saniyede bitti. Bir saniye kadar yetsin.':
        'The fuel ran out in 0.35 seconds. It should last about a second.',
      'Tuşu bırakınca hemen yere indi. Biraz daha havada kalsın.':
        'It landed as soon as I let go of the key. It should stay in the air a bit longer.',
      'Havada bırakıp yeniden bastım, yakıt varken jetpack çalışmadı.':
        "I let go in the air and pressed again. There was fuel left, but the jetpack didn't work.",
      'Tuşa kesik kesik basarak 18 saniye havada kaldı. Yakıt yere değmeden doluyor.':
        'By tapping the key, it stayed in the air for 18 seconds. The fuel refills without touching the ground.',
      'Yakıt bittikten sonra yere inmedi.': "It didn't land after the fuel ran out.",
      'Yere indikten sonra jetpack bir daha çalışmadı.': "The jetpack didn't work again after landing.",
    },
    ozet: 'You can use the same code for running stamina, breath underwater and magic points. It goes down as you use it and fills up again at a certain moment.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
