/* lessons_feel.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('ziphis', {
    yazi: {
      '# tepeye ne kadar ve kaç saniyede?': '# how high, and how many seconds to the top?',
      '# yerçekimi = 2 × yükseklik / süre²': '# gravity        = 2 × height / duration²',
      '# ilk hız   = 2 × yükseklik / süre': '# starting speed = 2 × height / duration',
      '# bir tile 32 piksel': '# a tile is 32 pixels',
    },
    b: {
      s: 'The jump feels too floaty. You double the gravity and leave the jump speed alone. What happens to the jump?',
      o: ['It gets lower and shorter', "Same height, but it's over sooner", 'It gets lower but takes just as long'],
      n: [
        'The character leaves the ground at the same speed, but gravity now stops it sooner. It starts to fall before it reaches the old height.',
        'Gravity uses up the speed twice as fast. The character reaches the top in half the time.',
      ],
      a: "Double the gravity and both the height and the time are cut in half. If you raise the speed to fix the height, the time gets longer again. In this lesson you'll work the other way round: you choose the height and the time, and the code works out the numbers.",
    },
    k: `Two things define a jump: how high the character rises, and how long it takes to reach the top. In this lesson you'll choose both, and the code will calculate the gravity and the jump speed.

Until now, you typed the numbers for [[GRAVITY]] and [[JUMP_VELOCITY]] by hand. Changing either one affected both the height and the time, so it was hard to get the jump you wanted. Now you'll start from these two constants:

- [[HEIGHT]]: How many pixels does the character rise?
- [[DURATION]]: How many seconds does it take to reach the top? This is only the way up. The fall isn't included.

Two formulas give you the rest:

~~~
gravity        = 2 × height / duration²
starting speed = 2 × height / duration
~~~

Say the height is 100 pixels and the duration is 0.5 seconds. Gravity is 200 / 0.25 = 800, and the starting speed is 200 / 0.5 = 400. With these numbers the character stops at exactly 100 pixels and starts to fall.

In code, write duration² as the duration multiplied by itself, and put that multiplication in parentheses. The formula only gives you the size of the starting speed. The direction is up to you.

### Tune the rise and the fall separately

Gravity doesn't have to stay the same for the whole jump. The code has a [[multiplier]] ready for this. At 1, gravity is normal. At 2, the character speeds up twice as fast as it falls. It's useful in two places:

- **On the way down**, more gravity brings the character down quickly, so the player can get on with the next move. [[MAX_FALL_SPEED]] limits the speed on long falls.
- **At the top**, a short moment of less gravity lets the player see where they'll land and correct it.

Near the top, the vertical speed gets close to 0. It's negative on the way up and positive on the way down, so you need to measure its size and ignore the sign. That's what [[abs()]] does: [[abs(-30.0)]] and [[abs(30.0)]] both give 30.

### Compare

Tap "Try the finished version" in the scene and play with the sliders. Then use the **Plain / Heavy fall** button to compare the two landings. The height stays the same, but which one makes it easier to land on the same platform?`,
    steps: [
      {
        baslik: 'Let the code find the gravity',
        gorev:
          "You have [[HEIGHT]] and [[DURATION]], but no line uses them yet. Delete the 980 on the [[GRAVITY]] line and write the formula from the Notes in its place (you'll find them under Help). You won't have to type the gravity by hand anymore.",
        hints: [
          "A [[const]] can be calculated from other constants, as long as they're written above it.",
          'To square it, write [[DURATION * DURATION]] and put it in parentheses.',
          '[[const GRAVITY = 2.0 * HEIGHT / (DURATION * DURATION)]]',
        ],
      },
      {
        baslik: 'Let the code find the jump speed',
        gorev: `Do the same for [[JUMP_VELOCITY]]. The formula gives you the speed but not its direction. What do you need to do to go up?

When you're done, the character should rise to the height you pick with the slider.`,
        hints: [
          'In Godot, y grows downward. What should the speed of a rising character look like?',
          "This formula doesn't square [[DURATION]]. You divide by it once.",
          '[[const JUMP_VELOCITY = -2.0 * HEIGHT / DURATION]]',
        ],
      },
      {
        baslik: 'Your call',
        gorev: `Now fit the jump to this level:

- The character should easily get onto a wall 3 tiles high (96 px).
- It shouldn't be able to reach a spot 4 tiles up (128 px).
- It should reach the top in 0.28 to 0.42 seconds.

Try it with the sliders, then write the two numbers you like on the [[HEIGHT]] and [[DURATION]] lines.`,
        hints: [
          "Players don't always press the key at the perfect moment. Pick a height a bit above 96.",
          'The measured height and time are at the bottom left of the scene. Try something between 105 and 120.',
          'For example, [[HEIGHT = 115.0]] and [[DURATION = 0.35]].',
        ],
      },
      {
        baslik: 'Make the fall heavier',
        gorev: `[[multiplier]] is there, but it's always 1.0. Add a constant called [[FALL_MULTIPLIER]] at the top and try values from 1.8 to 2.6. [[multiplier]] should take this value while the character is **falling**.

Leave the way up alone, so the height doesn't change.`,
        hints: [
          'Which variable tells you that the character is falling?',
          'If [[velocity.y]] is greater than 0, the character is moving down. Check it right below the [[multiplier]] line.',
          'Under [[if velocity.y > 0:]], write [[multiplier = FALL_MULTIPLIER]].',
        ],
      },
      {
        baslik: 'A breath at the top',
        gorev: `Add two more constants: [[APEX_MULTIPLIER = 0.5]] and [[APEX_SPEED = 40.0]].

When the vertical speed is smaller than [[APEX_SPEED]], [[multiplier]] should take the apex value. It doesn't matter whether the character is going up or down.

Watch out: a character that has just passed the top meets both conditions. The order of the lines decides which one wins.`,
        hints: [
          'Both -30 and 30 should count as slow. Which function drops the sign of a number?',
          '[[abs(velocity.y)]] drops the sign. Put this condition below the falling one, so it runs last.',
          'Under [[if abs(velocity.y) < APEX_SPEED:]], write [[multiplier = APEX_MULTIPLIER]].',
        ],
      },
      {
        baslik: 'Leave the top to the player',
        gorev: `A player who lets go of the key wants to come down right away. The lightness at the top should only work while the jump key is **held**.

That gives you two different jumps on the same key.`,
        hints: [
          '[[just_pressed]] is only true on the first frame. You need to know whether the key is still down.',
          '[[Input.is_action_pressed("jump")]] stays true as long as the key is held. Add it to the apex condition with [[and]].',
          '[[if abs(velocity.y) < APEX_SPEED and Input.is_action_pressed("jump"):]]',
        ],
      },
    ],
    testler: {
      'Yerçekimi HEIGHT ve DURATION sayılarına uyuyor': 'Gravity matches HEIGHT and DURATION',
      'Karakter HEIGHT kadar çıkıyor, tepeye DURATION kadar sürede varıyor':
        'The character rises by HEIGHT and reaches the top in DURATION',
      "3 tile'a çıkar, 4 tile'a yetişmez": "Gets up 3 tiles, can't reach 4",
      'Tepeye 0.28 ile 0.42 sn arasında varır': 'Reaches the top in 0.28 to 0.42 s',
      'Düşerken yerçekimi belirgin şekilde büyük': 'Gravity is clearly stronger on the way down',
      'Zıplama yüksekliği değişmedi': "The jump height hasn't changed",
      'Tepede hız daha yavaş değişiyor': 'The speed changes more slowly at the top',
      'Karakter havada asılı kalmıyor': "The character doesn't hang in the air",
      'Tuş basılıyken tepe hafif, bırakınca normal': 'Light at the top while the key is held, normal when released',
      'Art arda zıplamalar 1, 1,3 ve 1,6 kat': 'Jumps in a row reach 1, 1.3 and 1.6 times the height',
      'Dördüncü zıplama baştan başlar': 'The fourth jump starts over',
      'Yerde bekleyince seri biter': 'Waiting on the ground ends the chain',
      '0,15 saniyede basmak yetişir': 'Pressing after 0.15 seconds is in time',
      'Seri ortasında bekleyince de biter': 'Waiting mid-chain ends it too',
      'HEIGHT ve DURATION değişince de tutuyor': 'It still works when HEIGHT and DURATION change',
    },
    mesaj: {
      'Yerdeyken "jump" karakteri zıplatmalı': '"jump" should make the character jump when it\'s on the ground',
      '{0} tanımlı değil': "{0} isn't defined",
      "{0} script'in en üstünde tanımlı olmalı": '{0} must be defined at the top of the script',
      'HEIGHT 150, DURATION 0.4 yapınca yerçekimi {0} olmalı; ölçülen {1}':
        'With HEIGHT 150 and DURATION 0.4, gravity should be {0}. It measured {1}',
      'Şu anki sayılarınla yerçekimi {0} olmalı; ölçülen {1}':
        'With your current numbers, gravity should be {0}. It measured {1}',
      'yaklaşık {0} px çıkmalı; çıktığı {1} px': 'It should rise about {0} px. It rose {1} px',
      "tepeye {0} sn'de varmalı; ölçülen {1} sn": 'It should reach the top in {0} s. It took {1} s',
      'HEIGHT {0}, DURATION {1} iken yaklaşık {2} px çıkmalı; çıktığı {3} px':
        'With HEIGHT {0} and DURATION {1}, it should rise about {2} px. It rose {3} px',
      "HEIGHT {0}, DURATION {1} iken tepeye {2} sn'de varmalı; ölçülen {3} sn":
        'With HEIGHT {0} and DURATION {1}, it should reach the top in {2} s. It took {3} s',
      'Ölçülen {0} px. 96 piksele rahat çıkmak için en az 101 olsun':
        'It measured {0} px. To get up 96 pixels easily, make it at least 101',
      "Ölçülen {0} px; bununla 4 tile'a da çıkılıyor": "It measured {0} px. That's enough to get up 4 tiles too",
      'Ölçülen süre {0} sn': 'It took {0} s',
      'Düşüş çıkışın {0} katı hızlanıyor; en az 1.2 kat olsun':
        'The fall speeds up {0} times as fast as the rise. Make it at least 1.2 times',
      "Düşüş {0} kat ağır. Bu taş gibi düşer, 4'ün altında kal":
        'The fall is {0} times heavier, so it drops like a rock. Stay below 4',
      'Yaklaşık {0} px çıkmalıydı; çıktığı {1}. Çarpan çıkışta da mı çalışıyor?':
        'It should rise about {0} px, but it rose {1}. Does the multiplier also run on the way up?',
      'Tepeye varırken yerçekimi hâlâ tam güçte': 'Gravity is still at full strength as it reaches the top',
      'Tepeyi geçer geçmez düşüş ağırlaşıyor. Tepe kontrolü sonra gelmeli':
        'The fall gets heavy right after the top. The apex check should come after',
      'Zıplama 1.2 saniyeden uzun sürüyor; APEX_MULTIPLIER çok küçük ya da APEX_SPEED çok büyük':
        'The jump takes longer than 1.2 seconds. Gravity at the top is too weak, or APEX_SPEED is too high',
      'Tuş basılıyken tepe hâlâ hafif olmalı': 'The top should still feel light while the key is held',
      'Tuş bırakılınca tepedeki hafiflik kalkmalı': 'The lightness at the top should go away when the key is released',
      'Yükseklikler {0} piksel oldu. {1} olmalıydı.': 'The heights were {0} pixels. They should be {1}.',
      'Beş zıplama: {0} piksel. Dördüncüsü ilki kadar, beşincisi ikincisi kadar olmalıydı.':
        'Five jumps: {0} pixels. The fourth should match the first, and the fifth should match the second.',
      'Her inişten sonra 0,35 saniye bekledim. Yükseklikler {0} piksel oldu, hepsi aynı olmalıydı.':
        'I waited 0.35 seconds after each landing. The heights were {0} pixels, but they should all be the same.',
      'İnişten 0,15 saniye sonra bastım. İkinci zıplama {0} piksel çıktı, {1} olmalıydı.':
        'I pressed 0.15 seconds after landing. The second jump rose {0} pixels. It should be {1}.',
      'İki zıplamadan sonra bekledim. Sonraki zıplama {0} piksel çıktı, {1} olmalıydı.':
        'I waited after two jumps. The next jump rose {0} pixels. It should be {1}.',
      'HEIGHT 80 yaptım, ilk zıplama {0} piksel çıktı.': 'I set HEIGHT to 80, and the first jump rose {0} pixels.',
      'HEIGHT 80, DURATION 0.3 yaptım. Yükseklikler {0} oldu, 80, 104, 128 civarı olmalıydı.':
        'I set HEIGHT to 80 and DURATION to 0.3. The heights were {0}. They should be around 80, 104, 128.',
      'Yerdeyken zıplaya bastım, karakter zıplamadı.': "I pressed jump on the ground, and the character didn't jump.",
    },
    ozet: 'This helps when you draw levels too. If the character jumps 3 tiles, you make the wall 3 tiles high. Give an armored enemy a bigger <code>FALL_MULTIPLIER</code> and it looks much heavier.',
    ayar: ['Height', 'Time to the top', 'Fall multiplier', 'Apex multiplier'],
    yan: ['Plain', 'Heavy fall'],
    c: [
      [
        '200 / 0.25 = 800. The duration is multiplied by itself, so it affects the result a lot.',
        [
          'You divided by the duration once. The bottom part is `t * t`, which is 0.25.',
          '200 is only the top part, `2.0 * h`. You still have to divide it by 0.25.',
        ],
      ],
      [
        'Cut the duration in half and gravity becomes 4 times stronger, because the formula squares the duration.',
        [
          'It would double if you divided by the duration once. Here you divide by it twice.',
          'A shorter duration means more gravity, not less. The character has to reach the same height sooner.',
        ],
      ],
      [
        "The speed goes up by 50 every frame and reaches 0 on the sixth. That's when the character is at the top.",
        [
          'After five frames the speed is still -50, so the character is rising.',
          "The speed is 0 on the sixth frame. `v < 0` is no longer true, so there's no seventh.",
        ],
      ],
      [
        '1 on the way up, 0.5 near the top, 2 on the way down. 20 meets the first condition, so it never gets to the falling check.',
        [
          "20 is a falling speed, but it's smaller than 50. The apex condition is checked first.",
          'You mixed up the rise and the fall. A negative speed goes up.',
        ],
      ],
      [
        "The speed becomes 850, then stops at 900. `min` doesn't let it go past the limit.",
        [
          'Adding 150 three times makes 1150. But `min` brings the result down to 900 on every round.',
          "1000 is what you'd get on the second round if there were no limit.",
        ],
      ],
      [
        "The first condition is true, so `elif` isn't checked. If you want the apex multiplier, that condition has to come first.",
        [
          '20 meets the apex condition too, but the first one was true, so its turn never came.',
          '1.0 is the starting value. It changed because `vy > 0` was true.',
        ],
      ],
    ],
    hg: [
      'A jump should take the character up, and in Godot, up is negative. This one shoots toward the ground.',
      'To rise 100 pixels and reach the top in half a second, gravity should be 800. The code gets 200.',
      'The game draws 60 frames per second. 21 frames should be 0.35 seconds, but the code says 0.',
      'Gravity should double while falling and stay the same while rising. Right now the character gets heavier on the way up.',
      "Falling speed should never go over 900. A slow fall is pushed up to 900, and a fast one isn't limited.",
      "The character counts as being at the top when it's moving slower than 50, up or down. The code says so even when it's rising at 300.",
    ],
    h: [
      [
        'The character should go up. What sign does an upward speed have in Godot?',
        'In Godot, y grows downward. To go up, the speed has to be negative.',
      ],
      [
        'Work through `2.0 * h / t * t` from left to right, one step at a time. Is `t` still in the result?',
        'Without parentheses, you divide by `t` first and then multiply by `t`. The duration drops out of the calculation completely.',
      ],
      [
        '21 and 60 are whole numbers. What does GDScript do with the fraction when you divide two of them?',
        'Dividing two whole numbers throws the fraction away, so 21 / 60 becomes zero. Writing one of them as a decimal is enough.',
      ],
      [
        'The multiplier should be 2 while the character falls. Is `vy` positive or negative then?',
        'The vertical speed is positive while falling. With the condition reversed, the rise gets heavy and the character jumps low.',
      ],
      [
        '300 is below the limit and should have stayed as it was. Why did it become 900?',
        "An upper limit needs `min`. With `max`, even a character that's falling slowly shoots up to 900.",
      ],
      [
        'A character rising fast at -300 counts as being at the top. Compare -300 with 50. Which one is smaller?',
        '-300 is smaller than 50 too, but the character is rising fast. Use `abs` to look at the size of the speed.',
      ],
    ],
    g: [
      [
        'If gravity is `g` and the starting speed is `v`, how many pixels does the character rise? `height` should return that. The formula: the speed squared, divided by (2 × `g`).',
        'To square the speed, multiply it by itself. Put the part you divide by in parentheses.',
      ],
      [
        "The character jumps `height` pixels. `tiles_needed` should return the most tiles it can get up with that height. A tile is 32 pixels, and half a tile doesn't count.",
        "There are 3 full tiles in 100 pixels, and the 4 left over don't count. How do you drop the fraction after dividing?",
      ],
      [
        'How many seconds in total does a character that jumps `h` pixels stay in the air? `in_air` should return that. Falling from the top takes `sqrt(2 * h / g)`, and going up takes just as long.',
        'The formula only gives you half of the trip. You need to count the way up too.',
      ],
      [
        '`multiplier` should pick the gravity multiplier. If the size of the speed is less than 50 and the key is pressed, return `0.5`. Otherwise return `2.0` on the way down and `1.0` on the way up.',
        'A character that has just passed the top is both at the top and falling. Which condition should you check first?',
      ],
      [
        'How many seconds does it take to fall `h` pixels? `fall_time` should return that. Gravity is `g * multiplier`, and the time is `sqrt(2 * h / gravity)`.',
        'Find the multiplied gravity first, then put it into the formula.',
      ],
      [
        "`step` should add one frame of gravity to the speed: `acceleration * delta`. The result shouldn't go above `max_value`.",
        'Work out the new speed first. Which function gives you the smaller of the new speed and the limit?',
      ],
    ],
    zor: {
      title: 'Triple jump',
      gorev: `If the character jumps again right after landing, it should jump higher.

- The first jump rises by [[HEIGHT]]. The second one right after it should reach **1.3 times** that height, and the third **1.6 times**. On the fourth, the chain starts over.
- If the character stays on the ground for more than **0.2 seconds**, the chain ends and the next jump is a first jump.
- The heights should keep these ratios when [[HEIGHT]] or [[DURATION]] changes. Gravity stays the same.

[[sqrt(x)]] gives you the square root of a number. [[sqrt(9.0)]] is 3.`,
      hints: [
        "Try making the speed 1.3 times bigger and measure the height. It's at the bottom left of the scene. Is it the number you expected?",
        'With the same gravity, the height grows with the square of the starting speed. Double the speed and the height is 4 times bigger.',
        'You need to remember two things: which jump of the chain are you on, and how long have you been on the ground?',
      ],
      ozet: 'In Super Mario 64, if you jump three times in a row while running, the third jump is the highest. Players start watching for the moment they land.',
    },
  });

  D('esneme', {
    yazi: {
      '# x eni, y boyu': '# x is width, y is height',
      '# normal, çarpım 1': '# normal, product 1',
      '# ince uzun, çarpım 1': '# tall and thin, product 1',
      '# basık, çarpım 1': '# flat, product 1',
    },
    b: {
      s: 'You wanted the character to stretch like rubber when it jumps, so you made it 1.3 times taller. Players say "it grows when it jumps." What\'s missing?',
      o: [
        'It should get narrower as it gets taller',
        'It should get 1.3 times wider too',
        'It should stretch less, only 1.1 times',
      ],
      n: [
        "Then it grows in every direction. That's exactly what the players are complaining about.",
        "It grows less, but it still grows. The width hasn't changed.",
      ],
      a: 'Pull on a rubber band and it gets longer, but it also gets thinner. If only the height changes, the character looks bigger. When width times height always makes 1, it looks stretched.',
    },
    k: `**Squash and stretch** means that a character flattens and stretches as it moves. Cartoons use it a lot: a rubber ball goes flat when it hits the ground and gets longer when it bounces.

In a game, it makes the start and the end of a jump easier to see. The character stretches for a moment as it leaves the ground and squashes for a moment when it lands.

The scene reads a [[Vector2]] called [[stretch]] for this. [[x]] changes the character's width and [[y]] changes its height. [[(1, 1)]] is the normal shape, and you can also write it as [[Vector2.ONE]].

### Width and height change together

If the character gets taller, it has to get narrower, or it just looks bigger. To make sure of that, keep the two multiplied together at 1:

~~~
var wide = Vector2(2.0, 0.5)
print(wide.x * wide.y)    # 1.0
~~~

This character is twice as wide and half as tall, so it looks squashed flat. For a lighter squash, you could make the width 1.25 and the height 0.8. Their product is still 1.

### Recover quickly

The stretch should be short. If the character isn't back to [[(1, 1)]] within half a second, it always looks out of shape. So you'll move it a little closer to normal every frame. [[lerp]] gives you the new value but doesn't change [[stretch]] itself, so remember to assign the result back.

### Catch the landing speed

The faster the character lands, the more it should squash. But [[move_and_slide()]] resets the vertical speed when the character touches the ground. If you check [[velocity.y]] after that line, you'll find 0, so save the speed beforehand.

The hitbox doesn't change, only the picture stretches. Before you start, try both sides of the **No effects / With effects** button, and watch the moment the feet touch the ground.`,
    steps: [
      {
        baslik: 'Stretch on the jump',
        gorev: `Add a constant called [[STRETCH]], between 1.2 and 1.5. When the character jumps, the height in [[stretch]] should become [[STRETCH]]. What should the width be so that width times height stays 1?

For now the character will stay tall. You'll fix that in the next step.`,
        hints: [
          'Width × height should always be 1.',
          'If the height is [[STRETCH]], the width is [[1.0 / STRETCH]].',
          'Inside the jump part, write [[stretch = Vector2(1.0 / STRETCH, STRETCH)]].',
        ],
      },
      {
        baslik: 'Recover',
        gorev: `Every frame, [[stretch]] should move a little closer to [[Vector2.ONE]], which is [[(1, 1)]]. A constant called [[RECOVERY]] should set how fast. Use the line with [[exp]] from the camera lesson here too.

The character should be fully recovered in half a second.`,
        hints: [
          '[[Vector2]] has a [[lerp]] too: [[a.lerp(b, ratio)]]. Remember to write the result back to [[stretch]].',
          'Use the ratio [[1.0 - exp(-RECOVERY * delta)]]. For [[RECOVERY]], try something between 10 and 20.',
          '[[stretch = stretch.lerp(Vector2.ONE, 1.0 - exp(-RECOVERY * delta))]]. Write it above the jump part.',
        ],
      },
      {
        baslik: 'Squash on landing',
        gorev: `The character should squash **the moment it touches the ground**. It gets wider and shorter, and the product is still 1. The higher it falls from, the more it squashes.

You choose the biggest squash with a constant called [[SQUASH]]. You need to know two things: did the character touch the ground on this frame, and how fast was it going?`,
        hints: [
          '[[move_and_slide()]] sets [[velocity.y]] to 0 on landing. Save the speed in a variable before that. At the very start, also save whether the character is on the ground.',
          "If it's on the ground now but wasn't at the start of the frame, it has just landed. For the squash, you can write [[1.0 + SQUASH * min(fall_speed / 900.0, 1.0)]].",
          'After [[move_and_slide()]], under [[if is_on_floor() and not was_on_floor:]], write [[stretch = Vector2(squash, 1.0 / squash)]].',
        ],
      },
    ],
    testler: {
      'Zıplayınca boyu uzar, eni daralır': 'Gets taller and narrower on a jump',
      'Hacim korunur': 'The volume stays the same',
      '0.05 sn sonra hâlâ esnek, 0.5 sn sonra normal': 'Still stretched after 0.05 s, normal after 0.5 s',
      '30 ve 120 karede aynı hızda toparlanır': 'Recovers at the same speed at 30 and 120 frames',
      'Yüksekten düşünce daha çok ezilir, hacim korunur': 'A higher fall squashes more, and the volume stays the same',
      'Yerde yürürken esneme yok': 'No stretching while walking',
      'Yavaş düşerken uzama yok': 'No stretch in a slow fall',
      'İki duvarda da çarpınca ezilir': 'Squashes against both walls',
      'Havada çarpınca da ezilir': 'Squashes against a wall in the air too',
      'Duvarı itince yeniden ezilmez': "Pushing the wall doesn't squash it again",
      'Hızlı düşerken uzar': 'Stretches in a fast fall',
      'Hızlandıkça daha çok uzar': 'Stretches more as it speeds up',
      'Tepede uzama yok': 'No stretch at the top of the jump',
    },
    mesaj: {
      'Efektsiz': 'No effects',
      'Efektli': 'With effects',
      '{0} bir Vector2 olmalı': '{0} must be a Vector2',
      '{0} bir Vector2 olmalı.': '{0} must be a Vector2.',
      'Kodda "{0}" yok.': 'Your code has no "{0}".',
      'Boy {0}. İki katından uzun, sakız gibi görünür':
        "The height is {0}. That's more than double, so it looks like chewing gum",
      "Zıplayınca stretch {0}; boy 1'den büyük, en 1'den küçük olmalı":
        'After the jump, stretch is {0}. The height should be greater than 1 and the width less than 1',
      "en × boy = {0}; 1'e yakın olmalı": 'width × height = {0}. It should be close to 1',
      'Esneme görülmeden bitiyor; RECOVERY fazla büyük':
        'The stretch is over before anyone sees it. RECOVERY is too big',
      'Yarım saniye sonra stretch hâlâ {0}': 'After half a second, stretch is still {0}',
      'stretch hiç toparlanmıyor': 'stretch never recovers',
      '0.1 sn sonra boy 30 karede {0}, 120 karede {1}. Oranı exp ile hesapla':
        'After 0.1 s, the height is {0} at 30 frames and {1} at 120 frames. Calculate the ratio with exp',
      'Yüksekten inince en büyük en {0}; belirgin biçimde açılmalı':
        'After a high fall, the biggest width is {0}. It should get clearly wider',
      'En {0} oluyor, krep gibi. SQUASH değerini küçült': 'The width gets to {0}, like a pancake. Make SQUASH smaller',
      'Alçaktan da yüksekten de aynı eziliyor ({0} ve {1})': 'Low and high falls squash the same ({0} and {1})',
      "İnişte en × boy = {0}; 1'e yakın olmalı": 'On landing, width × height = {0}. It should be close to 1',
      'Yürürken de eziliyor. Sadece yere değdiği karede olmalı':
        'It squashes while walking too. It should only happen on the frame it lands',
      "Karakter daha 400 hıza ulaşmadan boyu 1'den {0} uzaklaştı.":
        'The height moved {0} away from 1 before the character even reached a speed of 400.',
      'Sağ duvara çarptı, eni {0}, boyu {1} oldu. Eni 0,5 ile 0,85 arasında olmalıydı.':
        'It hit the right wall and became {0} wide and {1} tall. The width should be between 0.5 and 0.85.',
      'Sol duvara çarptı, eni {0}, boyu {1} oldu. Eni 0,5 ile 0,85 arasında olmalıydı.':
        'It hit the left wall and became {0} wide and {1} tall. The width should be between 0.5 and 0.85.',
      '{0} duvara çarptı, {1} oldu. Eni 0,5 ile 0,85 arasında olmalıydı.':
        'It hit the {0} wall and became {1}. The width should be between 0.5 and 0.85.',
      "Duvarda en × boy {0} oldu, 1'e yakın olmalıydı.":
        'At the wall, width × height was {0}. It should be close to 1.',
      'Karakter havada duvara ulaşamadı.': "The character couldn't reach the wall in the air.",
      'Karakter duvara kadar yürüyemedi.': "The character couldn't walk to the wall.",
      'Havada duvara çarptı, eni en az {0} oldu.': 'It hit the wall in the air, and its width never went below {0}.',
      'Duvarı yarım saniyedir itiyor, eni hâlâ {0}.':
        'It has been pushing the wall for half a second, and its width is still {0}.',
      'Karakter 900 hıza ulaşmadan durdu.': 'The character stopped before it reached a speed of 900.',
      '900 hızla düşerken boyu {0} oldu, en az 1,15 olmalıydı.':
        'Falling at 900, its height was {0}. It should be at least 1.15.',
      "900 hızla düşerken boyu {0} oldu, 1,6'yı geçti.": "Falling at 900, its height was {0}. That's above 1.6.",
      "Düşerken en × boy {0} oldu, 1'e yakın olmalıydı.":
        'While falling, width × height was {0}. It should be close to 1.',
      '300 hızda boyu {0}, 950 hızda {1}. Hızlanınca artmalıydı.':
        'Its height is {0} at a speed of 300 and {1} at 950. It should grow with the speed.',
      "Zıplamanın tepesinde boyu 1'den {0} uzakta.": 'At the top of the jump, its height is {0} away from 1.',
    },
    ozet: 'The same effect looks good on buttons and coins. Let a button squash a little when you press it, and a coin puff up a little when you collect it.',
    ayar: ['Stretch on jump', 'Squash on landing', 'Recovery speed'],
    c: [
      [
        "The width is 1 divided by the height, so their product is always 1. The character stretches but doesn't grow.",
        [
          '1.25 is only the height. The code prints the width times the height.',
          '0.80 is only the width. You still need to multiply it by the height.',
        ],
      ],
      [
        "One long frame and two frames half as long end up in the same place. That's why you use `exp`.",
        [
          "The second step takes its share of what's left of the way. Work out both steps together and the total is the same.",
          "`is_equal_approx` doesn't give you a number. It checks whether two numbers are equal.",
        ],
      ],
      [
        '`min` holds the ratio at 1. However fast you fall, the width never goes above 1.4.',
        [
          '1800 / 900 is 2, but `min` brings it down to 1.',
          "0.4 is how much wider it can get. It's added to the normal width, which is 1.",
        ],
      ],
    ],
    hg: [
      'After landing, a squashed character should slowly go back to its normal shape. This one stays squashed.',
      'When the character gets wider, it should get shorter, so its area stays the same. This one grows when squashed.',
      'The character landed once. The landing effect should play once, but it plays three times.',
    ],
    h: [
      [
        'After the `lerp` line runs, where is the new value?',
        "`lerp` returns a new vector. If you don't assign it to anything, the character never recovers.",
      ],
      [
        "The character's width becomes 1.25. What should its height be to make the product 1?",
        "When both get bigger, the character grows and doesn't squash. The height should be 1 divided by the width.",
      ],
      [
        'The character landed once, then stood on the ground for two frames. What is `was_on_floor` for?',
        "Not every frame on the ground is a landing. You've landed if you're on the ground on this frame and were in the air on the one before.",
      ],
    ],
    g: [
      [
        'The character should squash when it lands. `squashed` should return the squashed scale: the width is `1 + amount`, and the height shrinks just enough to keep the product at 1.',
        'Put the width in a variable first. What do you get if you divide 1 by it?',
      ],
      [
        "Each element of `frames` says whether the character was on the ground on that frame. `landing_count` should return how many times it went from the air to the ground. If it's already on the ground on the first frame, don't count that.",
        "To spot a landing, you need two frames: this one and the one before. There's nothing before the first frame.",
      ],
      [
        "`recover` should move the character's scale toward `(1, 1)`. Use the smoothing with `exp` from the camera lesson, with `speed` as the speed.",
        'The ratio is `1.0 - exp(-speed * delta)`. Where should `lerp` go from and to with this ratio?',
      ],
    ],
    zor: {
      title: 'Hits the wall too',
      gorev: `So far, the character only changes shape when it jumps and lands. Add two more moments.

- **The moment it hits a wall**, it should squash sideways: a width between 0.5 and 0.85, and a taller body. It should happen on the right wall, on the left wall, and in the air too.
- If it keeps pushing the wall, it shouldn't squash again. It should be back to normal in half a second.
- **It should stretch as it falls faster.** Above a speed of 900, the height should be at least 1.15 but never more than 1.6. Below a fall speed of 400, no stretch should show.
- Width times height should always stay close to 1. The landing squash should work as before.`,
      hints: [
        'For the landing, you asked "did it touch on this frame?" It\'s the same question for the wall. [[is_on_wall()]] tells you that the character is touching one.',
        "During the fall, stretch is pulled toward [[Vector2.ONE]] every frame. Maybe the place it's pulled toward shouldn't always be the same.",
        'Make the stretch a number that depends on the fall speed, and give it a limit. What should that number be at a speed of 400?',
      ],
      ozet: 'In Celeste, Madeline stretches when she jumps, squashes when she lands, and gets thinner in a fast fall. All of these are small changes that last a few frames.',
    },
  });

  D('vurus', {
    yazi: {
      '# mermin hedefe değince sahne bunu çağırır': '# the scene calls this when your bullet hits a target',
      '# aşağısı bu kare çalışmaz': '# nothing below runs on this frame',
      '# hedef kırılınca sahne bunu çağırır': '# the scene calls this when a target breaks',
    },
    b: {
      s: 'Same sword, same damage. In A, the sword connects and the game keeps going. In B, everything freezes for 0.06 seconds when the sword connects. Which one do players call "stronger"?',
      o: [
        'B, the short pause makes you feel the hit',
        'A, it feels harder because nothing stops',
        "They can't tell, 0.06 seconds is too short",
      ],
      n: [
        'In A, the sword passes through the enemy as if nothing happened. Nothing marks the moment of the hit.',
        'They might not be able to say that it paused, but you can feel four frames. The hit comes across differently.',
      ],
      a: "0.06 seconds is about four frames. Players usually don't notice the pause, but the hit feels stronger to them. This is called hit stop. Just make sure a key pressed during the freeze isn't lost.",
    },
    k: `**Hit stop** means that the game freezes for a very short time at the moment of a hit. Fighting games use it a lot, and it tells the player that the hit landed.

You'll add a flash next to it. The freeze shows when the hit happened, and the flash shows who got hit.

The scene reads two numbers for this:

- [[freeze_left]]: While it's greater than 0, enemies, particles and the camera stop.
- [[flash_left]]: While it's greater than 0, the last thing you hit is drawn in white.

### Both are timers

They count seconds, like the one in the dash lesson. An event fills the timer, and the time that passes empties it. You could write a door that stays open for two seconds the same way:

~~~
var open_left = 0.0

func open_door():
    open_left = 2.0

func _physics_process(delta):
    open_left -= delta
~~~

When [[open_door()]] is called, the timer becomes 2. The time passed is subtracted every frame, and after two seconds the timer runs out. The door is open while the timer is greater than 0.

Keep the freeze and the flash short. **0.04 to 0.1 seconds** is enough for most hits.

### A common mistake

You'll skip the movement code during the freeze. If you also skip the line that counts the timer down, the timer never goes down. The time never runs out and the game stays frozen.`,
    steps: [
      {
        baslik: 'Stop time',
        gorev: `Add the constant [[FREEZE_TIME]] and the timer [[freeze_left]]. You choose how long it lasts. When a bullet hits ([[bullet_hit]]), the timer should fill up. Until it runs out, [[_physics_process]] shouldn't move the character or the bullets.

Don't reset the character's speed. It should carry on at the same speed after the freeze.`,
        hints: [
          "It's the same timer as in the dash. Fill it, count it down every frame, and do something else until it ends.",
          "Check the timer at the start of [[_physics_process]]. If there's time left, subtract [[delta]] and leave with [[return]].",
          'Under [[if freeze_left > 0:]], write [[freeze_left -= delta]] and [[return]]. Inside [[bullet_hit]], write [[freeze_left = FREEZE_TIME]].',
        ],
      },
      {
        baslik: "Don't lose the key press",
        gorev: `If you press jump while the game is frozen, nothing happens. The lines that fill the buffer are inside [[movement]], and they don't run during the freeze.

Move that code. A jump pressed during the freeze should happen as soon as the freeze ends.`,
        hints: [
          "You won't write new code, you'll move lines you already have. Which line checks the key?",
          'Move the [[if]] that checks the key to the very top of [[_physics_process]]. It should come before the freeze condition.',
          'At the very top, put [[if Input.is_action_just_pressed("jump"):]] with [[buffer = BUFFER]] below it. Leave [[buffer -= delta]] after the freeze condition.',
        ],
      },
      {
        baslik: 'White flash',
        gorev: `Add the constant [[FLASH]] and the timer [[flash_left]]. It should fill up when a bullet hits, then count down.

The flash should last **a little longer** than the freeze. When the game carries on, the player should still see what they hit. You can count the timer down before or after the freeze condition, so choose the time to match.`,
        hints: [
          "It's like the freeze, but this timer doesn't stop anything.",
          'If you count the timer down after the freeze condition, the flash waits until the freeze is over.',
          'Inside [[bullet_hit]], write [[flash_left = FLASH]]. Below the freeze condition, write [[flash_left -= delta]].',
        ],
      },
    ],
    testler: {
      'İsabetten sonra karakter kısa bir an durur, sonra aynı hızla devam eder':
        'After a hit, the character pauses briefly, then carries on at the same speed',
      'Havada donunca düşüş kaldığı yerden sürer': 'After a freeze in the air, the fall picks up where it left off',
      'Üst üste vuruşlar donmayı uzatmaz': "Several hits at once don't make the freeze longer",
      'Donarken basılan zıplama donma bitince olur': 'A jump pressed during the freeze happens when it ends',
      'Normal zıplama çalışıyor, eski basışlar unutuluyor': 'The normal jump works, and old presses are forgotten',
      'Parlama donmadan sonra da sürer, sonra söner': 'The flash outlasts the freeze, then goes out',
      'Art arda isabetler tam, yarım, çeyrek dondurur': 'Hits in a row freeze for the full time, half, a quarter',
      '0,6 saniye geçince yine tam dondurur': 'After 0.6 seconds, the freeze is full again',
      'Bekleyince uzun seri de sıfırlanır': 'Waiting resets a long chain too',
      'Donmada geçen süre de sayılır': 'Time spent frozen counts too',
      'Hedef kırılınca iki kat dondurur': 'Breaking a target freezes for twice as long',
      'Süren donma kısalmaz': "A running freeze doesn't get shorter",
    },
    mesaj: {
      'Vuruş anında karakter durmadı': "The character didn't stop at the moment of the hit",
      'Karakter bir daha hareket etmedi; sayaç azalıyor mu?':
        'The character never moved again. Does the timer go down?',
      'Donma {0} sn sürdü; 0.03 ile 0.15 arası iyi': 'The freeze lasted {0} s. Between 0.03 and 0.15 is good',
      'Donmadan sonra hız 220 olmalı': 'The speed should be 220 after the freeze',
      'Donarken velocity.y değişti; yerçekimi de beklemeli':
        'velocity.y changed during the freeze. Gravity should wait too',
      '6 vuruş {0} sn dondurdu. Süreyi ekleme, baştan ver':
        "6 hits froze the game for {0} s. Set the time from scratch, don't add to it",
      'Donma sırasında "jump" basıldı ama karakter zıplamadı':
        '"jump" was pressed during the freeze, but the character didn\'t jump',
      'Çok önce basılmış zıplama yere inince çalıştı; tampon azalmıyor':
        "A jump pressed long ago happened on landing. The buffer isn't going down",
      "Vuruş yokken parlama 0'dan büyük olmamalı": "Without a hit, the flash shouldn't be above 0",
      'Karakter yeniden hareket ettiğinde parlama çoktan bitmiş; süreyi uzat':
        'The flash was already over when the character moved again. Make it longer',
      'Yarım saniye sonra hâlâ parlıyor': "It's still flashing after half a second",
      '0,4 saniye arayla dört isabet geldi. Donmalar FREEZE_TIME sayısının {0} katı oldu. 1, 0,5, 0,25, 0,13 olmalıydı.':
        'Four hits came 0.4 seconds apart. The freezes were {0} times FREEZE_TIME. They should be 1, 0.5, 0.25, 0.13.',
      '0,4 saniye arayla dört isabet geldi. Donmalar FREEZE_TIME sayısının {0}, {1}, {2}, {3} katı oldu. 1, 0,5, 0,25, 0,13 olmalıydı.':
        'Four hits came 0.4 seconds apart. The freezes were {0}, {1}, {2}, {3} times FREEZE_TIME. They should be 1, 0.5, 0.25, 0.13.',
      '0,75 saniye arayla üç isabet geldi. Donmalar {0} kat oldu, hepsi 1 olmalıydı.':
        'Three hits came 0.75 seconds apart. The freezes were {0} times FREEZE_TIME. All of them should be 1.',
      '0,75 saniye arayla üç isabet geldi. Donmalar {0}, {1}, {2} kat oldu, hepsi 1 olmalıydı.':
        'Three hits came 0.75 seconds apart. The freezes were {0}, {1}, {2} times FREEZE_TIME. All of them should be 1.',
      'Üç isabetten sonra bekledim. Yeni isabet FREEZE_TIME sayısının {0} katı dondurdu.':
        'I waited after three hits. The next hit froze the game for {0} times FREEZE_TIME.',
      'Oyun donmuşken 0,6 saniye geçti ama yeni isabet hâlâ eski seriden sayıldı.':
        '0.6 seconds passed while the game was frozen, but the next hit still counted as part of the old chain.',
      'Kodda target_broken fonksiyonu yok.': 'Your code has no target_broken function.',
      'Dördüncü isabet hedefi kırdı. Donma FREEZE_TIME sayısının {0} katı oldu, 2 olmalıydı.':
        'The fourth hit broke the target. The freeze was {0} times FREEZE_TIME. It should be 2.',
      'Aynı karede iki isabet geldi, ikincisi donmayı kısalttı.':
        'Two hits came on the same frame, and the second one made the freeze shorter.',
      'Hedef kırıldı, hemen ardından bir isabet daha geldi. Donma {0} kata düştü.':
        'The target broke, and another hit came right after. The freeze dropped to {0} times FREEZE_TIME.',
    },
    ozet: 'You can freeze for 0.03 seconds on a light hit and 0.1 on a heavy one. Players recognize the strong weapon right away.',
    ayar: ['Freeze time', 'Flash time'],
    c: [
      [
        'The timer goes to 0.03, then 0.01, then below 0. It ends on the third frame.',
        [
          "After two frames there's still 0.01 seconds left, so the loop runs once more.",
          'It goes down by 0.02 every frame, not 0.01.',
        ],
      ],
      [
        "`=` sets the time from scratch and doesn't add to it. Even after four hits, the game stops for 0.06 seconds.",
        [
          "You'd need `+=` to get 0.24.",
          'No line in this code lowers the timer, so the last time it was given is still there.',
        ],
      ],
      [
        "While there's time on the timer, the function returns early. Once it's 0, the movement code runs again.",
        [
          "On the second call the timer is 0. The condition `> 0` isn't true for 0.",
          'On the first call there are 0.03 seconds left, so the freeze is still on.',
        ],
      ],
    ],
    hg: [
      'Each hit should freeze the game for 0.06 seconds. With five quick hits, the time adds up and the game looks stuck.',
      'The game should freeze for a moment on a hit, and then the character walks on. This one never freezes.',
      'If you press a little early, the game should remember it for 0.12 seconds. Right now it forgets right away.',
    ],
    h: [
      [
        'Five hits came one after another. What does each one do to the timer?',
        'If you add up the time, five hits freeze the game for 0.3 seconds. Setting the timer to 0.06 on every hit is enough.',
      ],
      [
        '`x` went up on all five steps, so the character never stopped. Which lines run when the timer is 0.05?',
        'You have to wait while the timer is greater than 0. With the condition reversed, the game never freezes.',
      ],
      [
        'Which values does `buffer` take, in order, on the frame the key is pressed?',
        'If the buffer is reset every frame, the press is forgotten on that same frame. It should go down little by little, so it still counts when the freeze ends.',
      ],
    ],
    g: [
      [
        "The character should stand still at the moment of a hit. `move_forward`: while the freeze is on, `x` stays the same. Once it's over, move forward one frame at `speed`.",
        'During the freeze, `freeze_left` is greater than 0. What do you multiply the speed by to get the distance for one frame?',
      ],
      [
        'A heavy hit should freeze the game for longer. `freeze_time_for` should give 0.01 seconds per point of damage, but never less than 0.02 or more than 0.12.',
        'Multiply first, then keep the result between the two limits. `clampf` does both limits at once.',
      ],
      [
        "`decrease` should lower the timer by `delta` and return the new value. The timer shouldn't go below 0.",
        'If the subtraction gives a negative number, you want 0 in its place. Which function gives you the larger of two numbers?',
      ],
    ],
    zor: {
      title: 'Not every hit is the same',
      gorev: `When you shoot fast, the game keeps stuttering. Make ordinary hits lighter and keep the hit that breaks the target heavy.

- The first hit should freeze for [[FREEZE_TIME]]. If a new hit comes less than **0.6 seconds** after the last one, its freeze should be **half** of the one before: full, half, a quarter... The time the game spends frozen counts toward those 0.6 seconds too.
- If no hit comes for 0.6 seconds, the next one freezes for the full time again.
- When a target breaks, the scene calls the function [[target_broken()]]. Whatever the chain is, freeze for **twice** [[FREEZE_TIME]].
- A new, short freeze shouldn't cut a long one short.`,
      hints: [
        'You need two new pieces of information: how long ago was the last hit, and how long will the next freeze be?',
        'During the freeze, [[_physics_process]] leaves early. Your new timer has to keep running then too, so its place matters.',
        'When a bullet hits a target that breaks, [[bullet_hit]] runs first and [[target_broken]] after it. Which one should have the last word?',
      ],
      ozet: 'In fighting games, light punches barely stop the game, while heavy hits stop it for quite a while. The length of the freeze tells you how much the hit matters.',
    },
  });

  D('travma', {
    yazi: {
      '# dikene değince sahne bunu çağırır': '# the scene calls this when you touch a spike',
      '# yüksekten inince aşağıdan çağrılıyor': '# called from below after a high fall',
      '# 1.0, üst sınır': '# 1.0, the upper limit',
      '# arada rastgele': '# random in between',
    },
    b: {
      s: 'Every impact has a strength between 0 and 1, and the screen shakes by the square of that strength. A bomb with strength 1 moves the screen 25 pixels. How many pixels does a bump with strength 0.2 move it?',
      o: ['1 pixel', '5 pixels', '12 pixels', '25 pixels'],
      n: [
        '25 × 0.2 is 5, but you skipped squaring the strength.',
        'Even a strength of 0.5 would only move it about 6 pixels. Work out the square of 0.2.',
        '25 pixels is the bomb. The bump is much weaker.',
      ],
      a: '0.2 × 0.2 = 0.04, and 0.04 of 25 pixels is 1 pixel. With the square, small impacts barely move the screen, while the bomb gives it a real shake.',
    },
    k: `**Trauma** is a number that holds how much the screen should shake. It goes from 0 to 1. In the camera lesson the scene shook the screen, and in this lesson you'll write the shaking yourself.

When the character steps on a spike, trauma goes up and the screen shakes. If no new impact comes, trauma goes down on its own and the screen settles.

### Keeping the number within limits

Trauma shouldn't go above 1 when impacts pile up, and it shouldn't go below 0 as it fades. You use [[min]] for the first and [[max]] for the second. Health points work the same way:

~~~
print(min(90 + 20, 100))    # 100
print(max(10 - 20, 0))      # 0
~~~

[[min]] gives the smaller of two numbers, so the result can't go above 100. [[max]] gives the larger one, so the result can't go below 0.

### Why square it?

The screen moves by the **square** of trauma:

- At 1, the screen shakes at full strength.
- At 0.5, a quarter of the strength is left.
- At 0.2, only 4 percent is left, and the screen barely moves.

That way small bumps don't bother anyone. The shake also ends smoothly and doesn't cut off all at once.

### A random direction

Every time you call [[randf_range(-5.0, 5.0)]], it gives you a different number between -5 and 5. The number can be negative or positive, so the screen can move either way.

### A setting for the shake

A shaking screen makes some players feel sick. So in the last step you'll add a setting that lets the player turn the shake down or off. The setting should only change the picture. The damage stays the same.`,
    steps: [
      {
        baslik: 'Build up trauma',
        gorev: `Write the variable [[trauma]] and the function [[func shake(amount: float)]]. [[shake]] should raise trauma but never above 1. Trauma should go down every frame but never below 0. It should take between half a second and 1.5 seconds to go from 1 to 0.

Then call [[shake]] from [[take_damage]] and [[landed_hard]]. Stepping on a spike should shake the screen much more than landing does.`,
        hints: [
          'Use [[min]] for the upper limit and [[max]] for the lower one.',
          'Put the fading speed in a constant. With [[FADE = 1.5]], it drops 1.5 per second and goes from 1 to 0 in 0.67 seconds.',
          'Inside [[shake]], write [[trauma = min(trauma + amount, 1.0)]]. Inside [[_physics_process]], write [[trauma = max(trauma - FADE * delta, 0.0)]].',
        ],
      },
      {
        baslik: 'Move the screen',
        gorev: `The scene reads a Vector2 called [[camera_shake_offset]] and moves the screen by that many pixels. Move it in a random direction every frame. Both x and y can be positive or negative.

Choose the most pixels it can move with a constant called [[SLIDE]], between 8 and 30. The **square** of trauma should set the strength.`,
        hints: [
          '[[randf_range(-1.0, 1.0)]] gives you a random number between -1 and 1. Call it separately for x and y.',
          'To square it, [[trauma * trauma]] is enough.',
          '[[camera_shake_offset = Vector2(x, y) * SLIDE * trauma * trauma]]. Here, [[x]] and [[y]] are your random numbers.',
        ],
      },
      {
        baslik: 'A way to turn it off',
        gorev: `Add [[var shake_setting = 1.0]]. The player will pick it in the settings, from 0 to 1. At 0 the screen shouldn't shake at all, and at 0.5 it should shake half as much.

Trauma should still go up and down the same way. Only the movement of the screen should change.`,
        hints: [
          "You don't need an [[if]], one multiplication is enough.",
          'If you multiply inside [[shake]], trauma changes too. Do it on the line where you move the screen.',
          'Write [[var power = trauma * trauma * shake_setting]] and multiply the movement by [[power]].',
        ],
      },
    ],
    testler: {
      "shake travmayı artırır ama 1'i geçmez": 'shake raises trauma but never above 1',
      "Kendi kendine söner, 0'da durur": 'It fades on its own and stops at 0',
      'Hasar, sert inişten daha çok sarsar': 'Damage shakes more than a hard landing',
      'Travma 1 iken ekran her yöne kayar, 0 iken durur':
        'At trauma 1 the screen moves in every direction, at 0 it stays still',
      'Yarım trauma dörtte bir sarsar': 'Half the trauma gives a quarter of the shake',
      '0 iken ekran kıpırdamaz ama trauma sayılır': 'At 0 the screen stays still, but trauma still counts',
      '0.5 iken yarısı kadar kayar': 'At 0.5 it moves half as much',
      'Kaynaktan uzağa iter, her yönde aynı güçle': 'Kicks away from the source, equally strong in every direction',
      'Kaynak tam üstündeyse yukarı': 'Kicks up if the source is right on the character',
      'İtme azalarak 0,3 saniyede biter': 'The kick fades out within 0.3 seconds',
      'Ayar itmeyi de kısar': 'The setting turns the kick down too',
      'Dokunulmazken itmez': 'No kick while invincible',
      'Rastgele sarsıntı da sürüyor': 'The random shake still works',
    },
    mesaj: {
      'travma': 'trauma',
      'shake(0.4) peş peşe: {0}; beklenen 0.40, 0.80, 1.00':
        'shake(0.4) several times in a row gave {0}. Expected 0.40, 0.80, 1.00',
      'Travma 4 saniyede sönmedi': "Trauma didn't fade within 4 seconds",
      'Travma {0} saniyede söndü, göz yetişemez': 'Trauma faded in {0} seconds, too fast to see',
      'Sönmesi {0} saniye sürüyor, fazla uzun': 'It takes {0} seconds to fade, which is too long',
      "Travma 0'ın altına indi": 'Trauma went below 0',
      'landed_hard hiç sarsmıyor': "landed_hard doesn't shake at all",
      'Hasar {0}, iniş {1}. Hasar belirgin şekilde büyük olsun':
        'Damage gives {0}, landing gives {1}. Damage should be clearly bigger',
      'Travma 0 iken ekran hâlâ kayıyor': 'The screen still moves when trauma is 0',
      'En büyük kayma ({0}, {1}) px; iki eksende de hissedilmeli':
        'The biggest movement is ({0}, {1}) px. You should feel it on both axes',
      'Ekran {0} px kayıyor, oyuncu karakterini kaybeder':
        'The screen moves {0} px, so players lose sight of their character',
      'Kayma hep aynı yöne; rastgele sayı eksi de olabilmeli':
        'It always moves the same way. The random number should be able to go negative too',
      'Travma 0.5 iken kayma tam gücün {0} katı; karesiyle 0.25 olmalı':
        'At trauma 0.5, the movement is {0} times full strength. With the square, it should be 0.25',
      'Ayar 0 iken ekran hâlâ kayıyor': 'The screen still moves when the setting is 0',
      'Ayar 0 iken trauma da artmadı; onu ellememelisin':
        "With the setting at 0, trauma didn't go up either. Leave trauma alone",
      'Ayar 0.5 iken kayma {0} katı; 0.5 olmalı':
        'With the setting at 0.5, the movement is {0} times as big. It should be 0.5',
      ...Object.fromEntries(
        [
          ['solda', 'on the left'],
          ['sağda', 'on the right'],
          ['altta', 'below'],
          ['sol altta', 'at the bottom left'],
        ].flatMap(([a, b]) => [
          [
            'Kaynak ' + a + '. İtme {0} piksel oldu, 12 civarı olmalıydı.',
            'The source is ' + b + '. The kick was {0} pixels. It should be around 12.',
          ],
          [
            'Kaynak ' + a + ' ama ekran ({0}, {1}) yönüne kaydı.',
            'The source is ' + b + ', but the screen moved toward ({0}, {1}).',
          ],
        ]),
      ),
      'Kaynak {0}. İtme {1} piksel oldu, 12 civarı olmalıydı.':
        'The source is {0}. The kick was {1} pixels. It should be around 12.',
      'Kaynak {0} ama ekran {1} yönüne kaydı.': 'The source is {0}, but the screen moved toward {1}.',
      'Kaynak karakterle aynı yerdeydi, kayma {0} oldu.':
        'The source was in the same place as the character, and the screen moved {0}.',
      'Kaynak karakterle aynı yerdeydi, kayma ({0}, {1}) oldu.':
        'The source was in the same place as the character, and the screen moved ({0}, {1}).',
      'İtme azalmıyor. İlk karede {0}, dokuzuncu karede {1} piksel.':
        "The kick isn't fading. It's {0} pixels on the first frame and {1} on the ninth.",
      'İtme birkaç karede bitti, göz yetişemez.': 'The kick was over in a few frames, too fast to see.',
      '0,3 saniye geçti, ekran hâlâ {0} piksel kayık.': 'After 0.3 seconds, the screen is still {0} pixels off.',
      'shake_setting 0 iken ekran {0} piksel kaydı.': 'With shake_setting at 0, the screen moved {0} pixels.',
      'shake_setting 0.5 iken itme {0} katına indi, yarısı olmalıydı.':
        'With shake_setting at 0.5, the kick was {0} times as strong. It should be half.',
      'Karakter dokunulmazdı, ekran yine de {0} kaydı.':
        'The character was invincible, but the screen still moved {0}.',
      'Karakter dokunulmazdı, ekran yine de ({0}, {1}) kaydı.':
        'The character was invincible, but the screen still moved ({0}, {1}).',
      'Yatay bir darbede ekran dikeyde hiç titremedi. Rastgele sarsıntı kaybolmuş.':
        "On a sideways hit, the screen didn't shake up and down at all. The random shake is gone.",
    },
    ozet: 'If you want a distant explosion to shake the screen less, write <code>shake(1.0 - distance / 400.0)</code>.',
    ayar: ['Biggest movement', 'Fading speed', "Player's setting"],
    c: [
      [
        "At half trauma, the screen shakes at a quarter of the strength. That's why small impacts don't bother anyone.",
        [
          '0.5 is trauma itself. It still gets multiplied by itself.',
          "You'd have to add to get 1.0. The sign here multiplies.",
        ],
      ],
      [
        "It reaches 0 in two rounds. On the third, `max` doesn't let it go negative.",
        [
          'The subtraction gives a negative number, but `max` picks 0.0 over it.',
          '0.25 is the value after the first round. The loop runs three times.',
        ],
      ],
      [
        'The total would be 1.25, but `min` holds it at 1.',
        [
          "That's all three impacts added up. `min` doesn't let it go above 1.0.",
          '0.5 is only the last impact. Each one is added to the ones before.',
        ],
      ],
    ],
    hg: [
      "Shake should stop at 1, even with several explosions in a row. After five, it's at 2.5.",
      'Small hits should barely shake the screen, so the power should be the trauma squared. Half trauma shakes it at full power.',
      'Shake should fade over time and stop at 0. Right now it ends at once, and sometimes drops below zero.',
    ],
    h: [
      [
        'After five impacts trauma is 2.5, but it can be 1 at most. Is that limit written anywhere in the code?',
        'Without a limit, five explosions take trauma to 2.5. Square that and the screen shakes 6 times as hard.',
      ],
      [
        "Half the trauma should give a quarter of the strength. What's twice 0.5, and what's 0.5 squared?",
        'The code doubled the number where it should have squared it. Squaring makes numbers between 0 and 1 smaller.',
      ],
      [
        'On the first call, the subtraction gives 0.5. Then which one is picked, 0.5 or 0.0?',
        'To keep it from going below 0, you need `max`. `min` picks the smaller one, so trauma disappeared right away.',
      ],
    ],
    g: [
      [
        "`power` should return how many pixels the screen moves: trauma squared × the biggest movement × the player's setting.",
        "To square trauma, multiply it by itself. The biggest movement is in `slide`, and the player's setting is in `setting`.",
      ],
      [
        'A distant explosion should shake the screen less. `explosion` should return the trauma: 1 if the explosion is right next to you, 0 at 400 pixels and beyond, and an even drop in between.',
        "At 200 pixels, trauma should be 0.5. What fraction of 400 is the distance? Also make sure it doesn't go negative past 400.",
      ],
      [
        '`accumulate` should add up the impacts in the list in order and return the final trauma. Trauma should never go above 1 at any point.',
        'Trauma starts at 0. After you add each impact, check whether the result is above 1.',
      ],
    ],
    zor: {
      title: 'Where did that hit come from?',
      gorev: `The screen shakes when the character gets hit, but you can't tell where the hit came from. The screen should also move **in the direction the hit pushes**.

- When the character takes damage, add a kick to [[camera_shake_offset]]. It should point from the source of the damage toward the character: right if the source is on the left, up if it's below, diagonally if it's diagonal.
- The kick should start at **12 pixels**, the same length in every direction. It should fade evenly and be over within **0.3 seconds**.
- If the source is exactly where the character is, kick up.
- The random shake should work as before, with the kick added on top.
- [[shake_setting]] should turn the kick down by the same amount. A hit that comes while the character is invincible shouldn't kick.

[[_source]] in [[take_damage]] is where the damage came from. The underscore at the start means "I'm not using this", so you can delete it now.`,
      hints: [
        'The random shake is picked again every frame. The direction of the kick is set once and stays. Where do you keep it?',
        'In the vector lesson, you found the direction from one point to another. What does that direction come out as when the two points are the same?',
        'Move the kick closer to zero every frame. Should you multiply the setting into trauma, or at the point where the screen moves?',
      ],
      ozet: 'In shooters, a marker on the screen shows which way a hit came from. Players know where the shots are coming from without looking around.',
    },
  });

  /* the original test looks for Turkish words in the sentence */
  const REASON_TEST = T => {
    const s = T.sim({ level: root.MECH_LEVELS.TL.flat, x: 400, y: 336 });
    if (!s.has('REASON')) return 'Add the line const REASON = "..."';
    const k = String(root.GD.gstr(s.get('REASON'))).trim();
    return k.length < 20 || k.split(/\s+/).length < 4
      ? 'Be a bit clearer: what changed, and why?'
      : /coin|\bhit|bullet|land|target|break|broke|shak|shook|trauma|freez|froze|flash|squash|stretch|effect|screen/i.test(
            k,
          )
        ? true
        : 'Also say which effect you turned down: coin, hit or landing.';
  };
  D('butce', {
    yazi: {
      '"İnişte sarsıntıyı kaldırdım, çünkü çok sık oluyor"':
        '"I removed the shake on landing because it happens too often"',
      '# geçen derslerden: sahne bunları okuyor': '# from earlier lessons: the scene reads these',
      '# --- olaylar: sahne çağırır ---': '# --- events: the scene calls these ---',
      '# --- buradan sonrası hazır ---': '# --- everything below is ready ---',
      '"sarsıntı"': '"shake"',
      'orta': 'medium',
      'büyük': 'big',
      'küçük': 'small',
    },
    b: {
      s: 'You hooked up your favorite effect to everything. The screen shakes for every coin and every broken crate. Twenty minutes later, the player beats the boss and gets the same effect. What do they feel?',
      o: [
        "Not much, they've seen it a hundred times",
        "Real excitement, it's the strongest effect",
        'Comfort, they know that effect',
      ],
      n: [
        'The effect is strong, but coins gave the same one. Nothing sets the boss apart.',
        'It does feel familiar, but then beating the boss feels like breaking a crate.',
      ],
      a: "The player has seen that effect maybe a hundred times, and it no longer excites them. Save the big effect for the big moments. In this lesson you'll give your effects a budget: things that happen often spend a little, important ones spend a lot.",
    },
    k: `An **effect budget** is a number that limits how much effect can appear in a short time.

You have four effects: stretch, freeze, flash and shake. If you run all four at full strength for a coin and for a broken target alike, the player can't tell which one matters.

You spend the budget like money:

- Frequent events, like collecting a coin, spend a little.
- Important events, like breaking a target, spend a lot.
- As the budget runs low, the effects get smaller. It refills over time.

With a budget of 1.0, an event that asks for 0.7 gets all of it and leaves 0.3. If the next event right after it asks for 0.5, it gets 0.3, because that's all there is.

### A single function

You'll put all the effects into the function [[effect(power)]]. Events only say how important they are, and this function picks which effects appear. If the game had a door too, you'd write it like this:

~~~
func door_opened():
    effect(0.3)
~~~

The door's code knows nothing about shaking or freezing. If you want to change the effects tomorrow, you only touch the [[effect]] function.

The code may look long, but the bottom half is the same as in earlier lessons. You'll work in the top part. The one exception is refilling the budget: it fills a little every second, so that line belongs in [[_physics_process]].

### Try it

Once the budget works, collect a few coins in a row and break the target right after. Then wait a bit and break another one. What difference do you see between the two?`,
    steps: [
      {
        baslik: 'One way in: effect(power)',
        gorev: `Write [[func effect(power: float)]]. [[power]] will be between 0 and 1. The bigger it is, the more effects should appear:

- Always: [[stretch]] squashes a little.
- At medium power: [[trauma]] goes up too, but never above 1.
- At high power: [[freeze_left]] and [[flash_left]] fill up as well.

You choose the limits and the amounts. [[effect(0.1)]] shouldn't freeze the game, and [[effect(1.0)]] should.`,
        hints: [
          'Multiply the amounts by [[power]], so they all grow with it. Write two separate [[if]] lines for the limits.',
          'For the squash, use [[var width = 1.0 + power * 0.5]] and [[Vector2(width, 1.0 / width)]]. Keep the freeze at 0.1 seconds or less.',
          'Under [[if power > 0.2:]], write [[trauma = min(trauma + power * 0.7, 1.0)]]. Under [[if power > 0.4:]], write [[freeze_left = power * 0.1]] and [[flash_left = 0.12]].',
        ],
      },
      {
        baslik: 'Put a value on events',
        gorev: `There are four events: [[coin_collected]], [[bullet_hit]], [[target_broken]] and [[landed(speed)]]. Call [[effect]] from each one and choose its power.

- The coin should be the lightest, the hit in the middle, and the broken target the strongest.
- A landing should get stronger with speed but never freeze the game.`,
        hints: [
          'For example, 0.1 for the coin, 0.35 for the hit and 0.9 for the broken target. Then play and adjust them.',
          'On landing, [[speed]] is a big number like 600 or 800. Divide it by something and limit it with [[min]], so it stays between 0 and 0.4.',
          '[[effect(min(speed / 3000.0, 0.35))]]',
        ],
      },
      {
        baslik: 'Set up the budget',
        gorev: `If ten hits come in a row, the effects shouldn't pile up. Add a variable called [[budget]]:

- It should be 1.0 at most and refill a little every second.
- When [[effect]] is called, the power **can't go above** what's left in the budget. What you spend comes out of the budget.

An empty budget should be full again within 3 seconds.`,
        hints: [
          'Two lines at the very start of [[effect]] are enough: limit the power, then take it out of the budget.',
          '[[power = min(power, budget)]] and [[budget -= power]]. The line that refills the budget goes in [[_physics_process]], before the freeze condition.',
          '[[budget = min(budget + RELOAD_TIME * delta, BUDGET)]]. With [[RELOAD_TIME = 1.0]], it refills in one second.',
        ],
      },
      {
        baslik: 'Take something out',
        gorev: `This step has no single right answer. Play for two minutes, then think about these:

- Which effect did you see most often? Did it tire you out?
- If you turn one off, does the player lose any **information**?
- Which one makes the game wait the most?

Coins, hits and landings happen very often. **At least two** of these three shouldn't shake the screen or freeze the game. You choose which ones. The broken target should still be the strongest.

Write what you did and **why** in one sentence, on the line [[const REASON = "..."]]. When you look at the code months later, you'll remember the reason.`,
        hints: [
          "If you can't decide, start with the coin. It happens the most.",
          'Put two things in your sentence: what did you change, and why? For example, "No shake on coins, because they happen so often".',
          '[[const REASON = "Lowered the landing effect from 0.35 to 0.2, it was tiring while running"]]',
        ],
        js: { 2: REASON_TEST },
      },
    ],
    testler: {
      'Küçük güç sadece küçük efekt verir': 'Low power only gives a small effect',
      'Vuruşta eziliyor, uzamıyor': "It squashes on a hit and doesn't stretch",
      'Büyük güç hepsini birden çalıştırır': 'High power runs all of them',
      "Travma 1'i geçmez": "Trauma doesn't go above 1",
      'Para < isabet < kırılma': 'Coin < hit < broken target',
      'İniş hıza göre artar, dondurmaz': "Landing grows with speed and doesn't freeze",
      'Peş peşe vuruşta efekt kısılır': 'Hits in a row get smaller effects',
      'Bütçe bir anda dolmuyor': "The budget doesn't refill all at once",
      'Bütçe zamanla dolar, taşmaz': "The budget refills over time and doesn't overflow",
      'Sık olayların en az ikisi sakin': 'At least two of the frequent events are calm',
      'Hedefin kırılması yine en güçlü': 'The broken target is still the strongest',
      'REASON ne yaptığını ve nedenini anlatıyor': 'REASON says what you did and why',
      "Küçük olaylar 0,5'in altına indiremez": "Small events can't take it below 0.5",
      'Bütçe azken küçük olaylar onu değiştirmez': "Small events don't change a low budget",
      'Para ve isabet yağmurundan sonra kırılma hissedilir': 'You feel a target break after a rain of coins and hits',
      'Bütçe 0 iken kırılma yine parlar': 'A broken target still flashes with a budget of 0',
      'effect tek sayıyla bütün bütçeyi kullanır': 'effect with one number can use the whole budget',
    },
    mesaj: {
      'effect(0.1) hiç görünmüyor; stretch biraz değişmeli':
        "effect(0.1) doesn't show at all. stretch should change a little",
      'effect(0.1) oyunu dondurmamalı': "effect(0.1) shouldn't freeze the game",
      'effect(0.1) travmayı {0} yaptı, çok fazla': 'effect(0.1) took trauma to {0}, which is too much',
      "effect(0.5) sonrası stretch {0}. Ezilince genişlik 1'den büyük, boy 1'den küçük olur.":
        'After effect(0.5), stretch is {0}. A squash makes the width greater than 1 and the height less than 1.',
      'effect(1.0) parlama da vermeli': 'effect(1.0) should flash too',
      'effect(1.0) kısa bir donma vermeli': 'effect(1.0) should freeze the game briefly',
      "Donma {0} sn; 0.2'nin altında kalsın": 'The freeze is {0} s. Keep it below 0.2',
      'effect(1.0) ekranı belirgin sarsmalı': 'effect(1.0) should clearly shake the screen',
      'Güç artınca esneme de artmalı': 'More power should mean more squash',
      'Travma {0} oldu': 'Trauma became {0}',
      'Para toplayınca hiçbir şey olmuyor': 'Nothing happens when you collect a coin',
      'Para oyunu dondurmasın; saniyede üç tane toplanabiliyor':
        "Coins shouldn't freeze the game. You can collect three per second",
      'İsabet, paradan belirgin şekilde güçlü olmalı': 'A hit should be clearly stronger than a coin',
      'Hedefin kırılması, sıradan isabetten belirgin şekilde güçlü olmalı':
        'A broken target should be clearly stronger than an ordinary hit',
      'Hedef kırılınca kısa bir donma da olsun': 'Breaking a target should freeze the game briefly too',
      'İniş oyunu dondurmamalı; oyuncu koşmaya devam etmek ister':
        "Landing shouldn't freeze the game. Players want to keep running",
      'Hızlı iniş yavaştan daha güçlü olmalı': 'A fast landing should be stronger than a slow one',
      'Bütçe doluyken effect(0.6) hissedilmeli': 'With a full budget, you should feel effect(0.6)',
      '9. vuruş ilkinin {0} katı; bütçe bitmiş olmalıydı':
        'The 9th hit is {0} times the first. The budget should be used up by then',
      'Bütçeyi bitirdim, 0,1 saniye sonra efekt yine tam güçteydi. Yavaş yavaş dolsun.':
        'I used up the budget, and 0.1 seconds later the effect was back at full strength. Refill it little by little.',
      '3 saniye sonra bütçe hâlâ dolmadı': "The budget still isn't full after 3 seconds",
      '20 saniye bekleyince bütçe birikip taşıyor; üst sınır koy':
        'After a 20-second wait, the budget piles up past its limit. Add an upper limit',
      ...Object.fromEntries(
        [
          ['Para', 'Coins still shake the screen or freeze'],
          ['İsabet', 'Hits still shake the screen or freeze'],
          ['İniş', 'Landings still shake the screen or freeze'],
          ['Para ve İsabet', 'Coins and hits still shake the screen or freeze'],
          ['Para ve İniş', 'Coins and landings still shake the screen or freeze'],
          ['İsabet ve İniş', 'Hits and landings still shake the screen or freeze'],
          ['Para ve İsabet ve İniş', 'Coins, hits and landings still shake the screen or freeze'],
        ].map(([a, b]) => [
          a + ' ekranı hâlâ sallıyor ya da donduruyor. Birini daha kıs.',
          b + ' the game. Turn one more of them down.',
        ]),
      ),
      'Hedef kırılınca çıkan efekt öbürlerinden belirgin şekilde güçlü olmalı.':
        'The effect of a broken target should be clearly stronger than the others.',
      ...Object.fromEntries(
        [
          ['Para', 'coin', 'Coins'],
          ['İsabet', 'hit', 'Hits'],
          ['İniş', 'landing', 'Landings'],
        ].flatMap(([a, b, c]) => [
          [
            a + ' 40 kez üst üste geldi, bütçe {0} kaldı.',
            'After 40 ' + c.toLowerCase() + ' in a row, the budget was at {0}.',
          ],
          [a + ' bütçeden hiç harcamıyor.', c + " don't spend any of the budget."],
          [
            'Bütçe {0} iken ' + a.toLocaleLowerCase('tr') + ' geldi, bütçe {1} oldu.',
            'The budget was {0}, then a ' + b + ' came and it became {1}.',
          ],
        ]),
      ),
      'Bütçe {0} kalmıştı, hedef kırıldı ama oyun donmadı.':
        "With {0} left in the budget, the target broke but the game didn't freeze.",
      'Bütçe {0} kalmıştı, hedef kırıldı ama trauma artmadı.':
        "With {0} left in the budget, the target broke but trauma didn't go up.",
      'Hedefin kırılması ayrılan bütçeyi kullanmadı.': "The broken target didn't use the reserved budget.",
      'Bütçe 0 iken hedef kırıldı, flash_left dolmadı.':
        "With a budget of 0, the target broke but flash_left didn't fill up.",
      'Bütçe 0 iken oyun yine de dondu.': 'The game froze even though the budget was 0.',
      'Bütçe 0 iken hedef kırıldı, bütçe {0} oldu.': 'With a budget of 0, the target broke and the budget became {0}.',
      'effect(1.0) çağırdım, bütçe {0} kaldı.': 'I called effect(1.0), and the budget was at {0} afterward.',
    },
    ozet: 'If you add a chest or a boss to your game, you pick a power for it too, and <code>effect</code> does the rest.',
    ayar: ['Full budget', 'Refill speed'],
    olcer: [undefined, 'budget'],
    c: [
      [
        "The first request spends 0.5 and leaves 0.5. The second asks for 0.75 but gets the 0.5 that's left.",
        [
          "0.75 is the power it asked for. The budget didn't have that much left.",
          "0.25 is the part of the request that couldn't be paid. The power it got is 0.5.",
        ],
      ],
      [
        'The `if` lines are separate. As the power grows, new effects are added on top of the earlier ones.',
        [
          'The list doesn\'t start empty. `"squish"` is in it from the beginning.',
          '0.9 is greater than both 0.2 and 0.4. Both conditions are true, and both add something.',
        ],
      ],
      [
        "The budget is full after two frames. From then on, `min` doesn't let it go above 1.0.",
        [
          'Adding 0.25 ten times makes 3.0. But `min` applies the limit every frame.',
          '0.75 is the value on the first frame. The loop runs ten times.',
        ],
      ],
    ],
    hg: [
      'Effects in the same frame should share a budget of 1. The first one took 0.75, so the second should get 0.25.',
      'Shake should grow with speed but never go over 0.5. A slow crash gives too much, and a fast one has no limit.',
      'Effects over 0.2 should be medium, and over 0.6 big. An explosion of 0.9 comes out as medium.',
    ],
    h: [
      [
        'How much should be left in `budget` after the first request? Check whether the variable really changes.',
        "The subtraction ran, but its result wasn't stored anywhere. The budget never ran out, so every effect played at full strength.",
      ],
      [
        'The slow landing should get 0.25. Which one was picked, 0.25 or 0.5?',
        'If you want 0.5 at most, you need `min`. With `max`, even the softest landing gets 0.5.',
      ],
      [
        'Try the conditions for 0.9 from top to bottom. Which one is true first?',
        '0.9 is greater than 0.2 too, so it stopped at the first condition. Swapping the conditions so 0.6 comes first would also work.',
      ],
    ],
    g: [
      [
        "Effects ask for power one after another. `given`: each request should take as much as it can from what's left of the budget, and 0.0 once the budget runs out. Return the powers in a list, in the same order.",
        'For each request, the loop has two jobs: find how much you can give, then take it out of the budget.',
      ],
      [
        'Several events happened on the same frame, but only the strongest one should play. The dictionary `events` holds the names of the events and their powers. `most_important` should return the name of the strongest event, or `""` if the dictionary is empty.',
        'Keep the biggest power so far and its name in two separate variables.',
      ],
      [
        'The same effect should get weaker as it repeats. `repeat_power` should return the power of this repeat: the 1st at full power, the 2nd at half, the 3rd at a third.',
        'Half means dividing by two, a third means dividing by three. `index_of` tells you which repeat it is.',
      ],
    ],
    zor: {
      title: 'Save some for the big moment',
      js: { 11: REASON_TEST },
      gorev: `While the player collects coins and shoots, [[budget]] runs out. If a target breaks right then, nothing happens on the screen. Reserve half of the budget for the important moment.

- Coins, hits and landings can't take the budget **below 0.5**. They should only spend the part above 0.5.
- If the budget is already 0.5 or less, these three events shouldn't change it at all.
- A broken target can use everything that's left. If a target breaks with a budget of 0.5, it should freeze the game and raise [[trauma]].
- Even with a budget of 0, [[flash_left]] should fill up when a target breaks. The player should still see it break.
- When [[effect(power)]] is called with one number, it should be able to use the whole budget, as before.`,
      hints: [
        "The [[effect]] function doesn't know which event called it. How can you tell it?",
        'If you give a parameter a default value, the old calls keep working.',
        'With a budget of 0.2, how much can you spend after you subtract the reserved part? What happens when you take that out of the budget?',
      ],
      ozet: 'Audio programmers do the same thing. If only so many sounds can play at once, a few slots are kept free for the important ones.',
    },
  });

  D('okunur', {
    yazi: { '# 0.7, büyük olan': '# 0.7, the larger one', '# 0.2, küçük olan': '# 0.2, the smaller one' },
    b: {
      s: "Players keep running into the same slime. It's slow, and it's always in the same place. It's dark green, and so are the trees behind it. What do you change first?",
      o: [
        'The brightness of the slime or the trees',
        "The slime's speed, make it a bit slower",
        "The character's health, give it a bit more",
      ],
      n: [
        "The slime is already slow. Slowing it down more won't make it stand out against the trees.",
        'The player takes longer to die, but they still run into the slime.',
      ],
      a: "The slime blends into the trees, and players only notice it when they hit it. Widen the gap in brightness and they'll see it in time. In this lesson you'll measure that gap.",
    },
    k: `**Contrast** is a number that tells you how far apart two colors are in brightness. With low contrast, shapes blend into each other.

In this lesson, each layer has a single brightness value. 0 is black and 1 is white:

- [[SKY]]: the sky
- [[DECOR]]: the trees and the ground
- [[HERO]], [[SLIME]], [[COIN]]: the character, the slime and the coin

### How do you calculate contrast?

Add 0.05 to the lighter value, add 0.05 to the darker one, then divide the first by the second.

At the start, [[SLIME]] is 0.12 and [[DECOR]] is 0.1. That gives 0.17 / 0.15, or about 1.13. If the result were 1, both would be equally bright, so the slime almost disappears in front of the trees. Between black and white, you get 21.

The lighter value always goes on top. Two functions help you find out which one it is:

~~~
print(max(3, 8))    # 8, the larger one
print(min(3, 8))    # 3, the smaller one
~~~

### Use the eye test

The eye test shows the scene for half a second, then hides it. Find the thing you couldn't spot, and change its value or the value behind it first. Change one number at a time and repeat the test, and you'll see what helps.

### Color alone isn't enough

Some players can't tell colors like red and green apart. In the last step you'll give everything a shape on top of its color, so the danger is clear in the **No color** view too.`,
    gorev: `Do the **Eye test** first. The scene appears for half a second and closes, and you find where the slime was.

Then write the function [[contrast(a, b)]]. It should take two brightness values and return the contrast between them. The result should be the same whichever one comes first.`,
    hints: [
      'First, you need to know which number is larger.',
      'Add 0.05 to the larger one and 0.05 to the smaller one, then divide. Put the additions in parentheses.',
      'Write this: [[return (max(a, b) + 0.05) / (min(a, b) + 0.05)]]',
    ],
    steps: [
      {
        baslik: 'Measure the gap',
        gorev: `Do the **Eye test** first. The scene appears for half a second and closes, and you find where the slime was.

Then write the function [[contrast(a, b)]]. It should take two brightness values and return the contrast between them. The result should be the same whichever one comes first.`,
        hints: [
          'First, you need to know which number is larger.',
          'Add 0.05 to the larger one and 0.05 to the smaller one, then divide. Put the additions in parentheses.',
          'Write this: [[return (max(a, b) + 0.05) / (min(a, b) + 0.05)]]',
        ],
      },
      {
        baslik: 'Choose what stands out',
        gorev: `Now set the five numbers. The scene changes as soon as you move a slider.

- The character and the slime should have a contrast of at least **4.5** with whatever is behind them.
- The coin should have at least **3**.
- The decorations should stay in the background: at most **1.5** against the sky.
- The character, the slime and the coin shouldn't blend together: at least **1.25** between any two of them.
- The character or the slime should stand out the most. You choose which one.

The scene can be dark or light. When you're done, do the Eye test again.`,
        hints: [
          "Sometimes there's sky behind the character, sometimes a tree. Bring the two closer together so they look like one background.",
          'Push the sky and the decorations to one end and the character to the other. Leave the slime and the coin in between.',
          'Give the character the most extreme value. Then find the pair that blends together the most and move them apart.',
        ],
      },
      {
        baslik: 'Turn off the color',
        gorev: `Tap the **No color** button. About 1 in 12 men can't tell some colors apart. If red is the only sign of danger, they might miss it.

Give everything a shape. [[mark(kind)]] should return one of these three: [["triangle"]], [["circle"]], [["square"]].

- [["spike"]] and [["slime"]] are dangerous, so both should have the same shape.
- [["coin"]] and [["potion"]] are rewards, so they should match too.
- [["door"]] should have its own shape.
- Danger, reward and door shouldn't look alike.`,
        hints: [
          'There are five things but only three meanings. Give the shape to the meaning.',
          'You can write it with [[match kind:]]. One line can hold two values: [["spike", "slime":]]',
          "Danger, reward and everything else. Pick one shape for each meaning, and don't use the same one twice.",
        ],
      },
    ],
    testler: {
      'Şekiller listeden': 'The shapes are from the list',
      'İki tehlike aynı şekilde': 'Both dangers have the same shape',
      'İki ödül aynı şekilde': 'Both rewards have the same shape',
      'Tehlike, ödül ve kapı ayrı': 'Danger, reward and door are different',
      'Beyazla siyah arası 21': 'White against black gives 21',
      'Aynı ışıkta 1 çıkıyor': 'Equal brightness gives 1',
      'Sıra değişince sonuç değişmiyor': "The order doesn't change the result",
      'Karakter en az 4,5': 'Character at least 4.5',
      'Slime en az 4,5': 'Slime at least 4.5',
      'Para en az 3': 'Coin at least 3',
      'Süsler geri planda': 'Decorations stay in the background',
      'Üçü birbirinden ayrılıyor': 'All three can be told apart',
      'En çok göze çarpan para değil': "The coin doesn't stand out the most",
      'Gökyüzü gündüz ışığında': 'The sky is in daylight',
      'Zaten görünen şeye çizgi yok': 'No outline on something you can already see',
      'Koyu sahnede beyaz çizgi': 'White outline in a dark scene',
      'Açık sahnede siyah çizgi': 'Black outline in a light scene',
      'Sadece süslerde kaybolan da çizgi alıyor':
        'Something that only gets lost in the decorations gets an outline too',
      'Her arka planda doğru çizgi': 'The right outline on every background',
    },
    mesaj: {
      'Renksiz': 'No color',
      '{0} fonksiyonu duruyor olmalı.': 'The {0} function should still be there.',
      'outline fonksiyonu yok.': "There's no outline function.",
      '"{0}" için "{1}" geldi.': 'For "{0}", it returned "{1}".',
      'Diken ile slime farklı şekiller taşıyor.': 'The spike and the slime have different shapes.',
      'Para ile iksir farklı şekiller taşıyor.': 'The coin and the potion have different shapes.',
      'Diken ile para aynı şekilde.': 'The spike and the coin have the same shape.',
      'Diken ile kapı aynı şekilde.': 'The spike and the door have the same shape.',
      'Para ile kapı aynı şekilde.': 'The coin and the door have the same shape.',
      '{0} çıktı.': 'It came out as {0}.',
      'contrast({0}, {1}) {2} verdi, {3} olmalıydı.': 'contrast({0}, {1}) gave {2}. It should be {3}.',
      'En kötü yerde {0} çıkıyor.': "In the worst spot, it's {0}.",
      'Gökyüzüyle aralarında {0} var, süsler de göze çarpıyor.':
        'The contrast with the sky is {0}, so the decorations stand out too.',
      'Karakter ile slime arasında {0} var, ikisi neredeyse aynı ışıkta.':
        "The contrast between the character and the slime is {0}, so they're almost equally bright.",
      'Slime ile para arasında {0} var, ikisi neredeyse aynı ışıkta.':
        "The contrast between the slime and the coin is {0}, so they're almost equally bright.",
      'Karakter ile para arasında {0} var, ikisi neredeyse aynı ışıkta.':
        "The contrast between the character and the coin is {0}, so they're almost equally bright.",
      '{0} ile {1} arasında {2} var, ikisi neredeyse aynı ışıkta.':
        "The contrast between {0} and {1} is {2}, so they're almost equally bright.",
      'Oyuncunun gözü önce paraya gidiyor. Karakter ya da slime ondan daha çok ayrılsın.':
        "The player's eye goes to the coin first. Make the character or the slime stand out more than the coin.",
      'SKY {0}, en az 0,6 olmalıydı.': 'SKY is {0}. It should be at least 0.6.',
      'outline({0}) {1} verdi, {2} olmalıydı.': 'outline({0}) gave {1}. It should be {2}.',
    },
    ozet: "Limbo is almost entirely black, white and gray. The character's eyes are two small white dots, so you can find them even in the dark.",
    ayar: ['Sky', 'Decorations and ground', 'Character', 'Slime', 'Coin'],
    c: [
      [
        'The first one is 1.0 / 0.1, which is 10. The second is a little above 1.',
        [
          "The pair that's far apart is the first one: 0.95 is almost white, 0.05 is almost black.",
          '0.5 and 0.4 are very close. Their contrast is about 1.2.',
        ],
      ],
    ],
    hg: [
      "A slime stands out from the background when the contrast is at least 4.5. Here it's 7, but the code says you can't see it.",
    ],
    h: [
      [
        "The contrast is 7, so it's above the limit. Why does the code say you can't see it?",
        'The higher the contrast, the easier it is to see. The comparison was the wrong way round.',
      ],
    ],
    g: [
      [
        'Every kind of thing on the map should have a color. `color_of(kind)`: if `kind` is `"spike"`, return `"red"`. If it\'s `"coin"`, return `"yellow"`. For anything else, return `"white"`.',
        'Write the two kinds separately. Where should the line go that runs when neither of them matches?',
      ],
    ],
    kav: {
      ne: "Choosing what catches the player's eye first and what comes next. The gap in brightness does most of the work.",
      ara: "Squint at a screenshot of a game. What's the first thing you can still make out?",
    },
    s: {
      s: 'The ground has a brightness of 0.20, the coins 0.90, and the decorative flowers 0.85. Players run to the flowers and miss the coins. You can change one thing. Which one do you pick?',
      o: ['Set the flowers to 0.30', 'Set the coins to 1.00', 'Set the ground to 0.05', 'Make the coin sound louder'],
      n: [
        "That's only 0.15 away from the flowers. From a distance, you still can't tell them apart.",
        'Both the coins and the flowers stand out more from the ground, but they look just as similar to each other.',
        "The sound plays when you collect a coin. The player hasn't found the coin yet.",
      ],
      a: 'The eye goes to the brightest thing first. Once the flowers step back, the coins are the only bright thing left on the screen.',
    },
    bedel: {
      kim: [
        [
          'Your friend who draws the backgrounds',
          'The trees they worked hard on are now in the background. You could bring the scenery forward in calm places with no danger.',
        ],
        [
          'The one who loves dark, mysterious games',
          'Spotting the slime right away takes away some of the mystery. Think of what Limbo does: most of the screen is dark, but you can make out the thing that matters.',
        ],
        [
          'The one who plays on a phone in the sun',
          'A dark scene is hard to see outdoors. Add a brightness setting, and try your game outside once.',
        ],
      ],
      feda: "You gave up scenery that's detailed and bright everywhere.",
    },
    tasarim: {
      fikir: `The slime's code and position stayed the same. The gap in brightness is what let you see it.

In your own game, take a screenshot and turn it black and white. If you can't find the character right away, make the background simpler. Making everything bright doesn't work, because then nothing stands out.

The numbers 4.5 and 3 come from accessibility guidelines. We chose 1.5 and 1.25 for this lesson.`,
      kaynak: [
        [
          'Peter Angstadt, "How to Reduce Visual Confusion in Your Game"',
          'https://www.gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game',
        ],
        [
          'Xbox Accessibility Guideline 102, "Contrast"',
          'https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102',
        ],
        ['W3C, "Non-text Contrast"', 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html'],
      ],
    },
    zor: {
      title: 'Daylight and outlines',
      gorev: `The game is getting a daytime scene. The same character should be visible both at night and by day.

**First, turn the scene into day.** [[SKY]] should be at least **0.6**. All the contrast rules from the lesson still apply:

- [[HERO]] and [[SLIME]] need at least 4.5 against the sky and the decorations, and [[COIN]] needs at least 3.
- At most 1.5 between [[DECOR]] and [[SKY]].
- At least 1.25 between any two of [[HERO]], [[SLIME]] and [[COIN]]. The coin shouldn't stand out the most.

**Then write the function [[outline(light, sky, decor)]].** It should return the brightness of the line drawn around something:

- If [[light]] has a contrast of at least 4.5 with both [[sky]] and [[decor]], it doesn't need an outline, so return [[light]] itself.
- If it doesn't, return black (0.0) or white (1.0). Pick the one with more contrast **in its worst spot**.`,
      hints: [
        "With a bright sky, there isn't much room at the dark end. Because you add 0.05, the gap between 0 and 0.1 is bigger than you might think.",
        'You already have the [[contrast]] function. How do you find the worst case of one brightness against two backgrounds?',
        'You do the same calculation three times: for the brightness itself, for black and for white. You could move it into its own function.',
      ],
      ozet: "Many subtitles have a black line around white letters. You can read them whether there's snow or night behind them.",
    },
  });

  D('sesler', {
    yazi: {},
    b: {
      s: "The boss plays a warning sound before it attacks. At that exact moment, four coins, two hits and footsteps are playing too. The player doesn't hear the warning. What do you do?",
      o: [
        'Play fewer sounds at that moment',
        'Turn every sound up along with the warning',
        'Play the warning sound twice',
      ],
      n: [
        'They all get louder together. The warning is still buried under the other sounds.',
        'The second one lands in the same crowd. And a warning heard late leaves the player no time to escape.',
      ],
      a: "The warning does play, but the other sounds drown it out. If you turn them all up, the difference between them stays the same. In this lesson you'll teach the game which sound matters.",
    },
    k: `A game can ask for ten sounds at once. If you play them all, the important one gets lost. So the game chooses which sounds to play and how loud to play them.

There are two functions in this lesson:

- [[choose(sounds)]]: Takes the list of sounds that want to play at that moment, and returns the ones that really will.
- [[volume(sound, playing)]]: Tells you how loud a sound should play. 1.0 is normal and 0.0 is silent. [[playing]] is the list of sounds playing at that moment.

### Three reminders about lists

~~~
var bag = ["key", "potion", "potion"]
print(bag.has("key"))    # true
bag.erase("potion")      # removes the first potion
print(bag.size())        # 2
~~~

- [[has(x)]]: Gives [[true]] if [[x]] is in the list.
- [[erase(x)]]: Removes the first [[x]] from the list. If there's another one, it stays.
- [[size()]]: Tells you how many elements the list has.

### When there's no room left

[[MAX_SOUNDS]] says how many sounds can play at once, and [[PRIORITY]] says how important each sound is. When you go over the limit, the least important sound should leave the list. If the code throws out whatever comes first or last, it'll sometimes throw out the warning.

### While an important sound plays

Turning the other sounds down for a moment while an important one plays is called **ducking**. The quieter sounds don't stop, they stay in the background. Players still hear that they got the coin, but they don't miss the warning.

Listen to the scene again after each step. Is it getting easier to tell which beat the warning comes on? The lesson works with your sound off too: when the scene ends, a table shows you which sounds played.`,
    gorev: `Listen to the scene. Somewhere in it, the boss plays a warning sound. Try to work out which beat it's on!

When you collect four coins at once, the coin sound plays four times on top of itself. Change the [[choose]] function so that it returns **each sound at most once**. No kind of sound should get lost.`,
    hints: [
      'Start an empty list and move the sounds into it one by one.',
      'Before you move one, check: is this sound already in the new list?',
      'Under [[if not result.has(sound):]], write [[result.append(sound)]]. Return [[result]] at the very end.',
    ],
    steps: [
      {
        baslik: 'Play each one once',
        gorev: `Listen to the scene. Somewhere in it, the boss plays a warning sound. Try to work out which beat it's on!

When you collect four coins at once, the coin sound plays four times on top of itself. Change the [[choose]] function so that it returns **each sound at most once**. No kind of sound should get lost.`,
        hints: [
          'Start an empty list and move the sounds into it one by one.',
          'Before you move one, check: is this sound already in the new list?',
          'Under [[if not result.has(sound):]], write [[result.append(sound)]]. Return [[result]] at the very end.',
        ],
      },
      {
        baslik: 'Keep what matters',
        gorev: `The scene is still crowded. At most [[MAX_SOUNDS]] sounds should play at once.

You choose who stays. Change the numbers in [[PRIORITY]], where a bigger number means more important:

- The boss warning should matter more than anything else.
- The hit should matter more than the coin, the jump and the step.
- The step should come last.

Then add this to the [[choose]] function: if there are too many sounds, **the least important one** leaves.`,
        hints: [
          'Split the job in two. One function finds the least important sound, the other removes it from the list.',
          'With [[while result.size() > MAX_SOUNDS:]], keep removing until the list is short enough.',
          'Write [[least_important(sounds)]]: start with the first sound, and when you see one with a smaller [[PRIORITY]], take that one.',
        ],
      },
      {
        baslik: 'Turn the others down',
        gorev: `The warning always plays now, but there are two more sounds next to it. While the warning plays, less important sounds should get quieter.

[[volume(sound, playing)]] should work like this:

- If [["warning"]] is in [[playing]], the coin, the jump and the step play between **0.1 and 0.5**. They shouldn't go silent.
- Turning the hit down is up to you. But it shouldn't go silent either, so keep it at [[0.1]] or more.
- The warning itself always stays at [[1.0]].
- Without a warning, every sound plays at [[1.0]].`,
        hints: [
          'Check two things at once: is the warning playing, and is this sound the warning?',
          'If [[playing.has("warning")]] and [[sound != "warning"]] are both true, turn it down.',
          'Under [[if playing.has("warning") and sound != "warning":]], write [[return 0.3]].',
        ],
      },
    ],
    testler: {
      'Uyarı varken öbürleri kısılıyor': 'The others get quieter during a warning',
      'Uyarı kısılmıyor': 'The warning stays loud',
      'Uyarı yokken herkes normal': 'Without a warning, everything is normal',
      'Dört para, tek para sesi': 'Four coins, one coin sound',
      'Kısa listede hiçbir ses kaybolmuyor': 'No sound gets lost from a short list',
      'Ses yoksa liste boş': 'No sounds, empty list',
      'Öncelikler sırada': 'The priorities are in order',
      'En çok MAX_SOUNDS ses çalıyor': 'At most MAX_SOUNDS sounds play',
      'Kalabalıkta uyarı ve vuruş kalıyor': 'The warning and the hit stay in a crowd',
      'Yer varsa adım da çalıyor': "The step plays too if there's room",
      'Uyarı varsa iki ses kalıyor': 'With a warning, two sounds stay',
      'Uyarı yoksa sınır MAX_SOUNDS': 'Without a warning, the limit is MAX_SOUNDS',
      'Yer varsa ekleniyor, aynı ses iki kez çalmıyor': "Added if there's room, and the same sound never plays twice",
      'Yer yoksa en önemsiz çıkıyor': 'With no room, the least important one leaves',
      'Eşit önemdeki yeni ses çalanı kesmiyor': "A new sound of equal importance doesn't cut one off",
      'Uyarı gelince iki ses kalıyor': 'When a warning comes, two sounds stay',
    },
    mesaj: {
      'choose, listede olmayan "{0}" sesini döndürdü.': 'choose returned "{0}", which isn\'t in the list.',
      'choose bir liste döndürmeli.': 'choose must return a list.',
      'Uyarı çalarken {0} {1} çaldı.': 'During the warning, {0} played at {1}.',
      'Uyarı {0} çaldı.': 'The warning played at {0}.',
      ...Object.fromEntries(['hit', 'coin', 'jump', 'step'].map(a => [a + ' {0} çaldı.', a + ' played at {0}.'])),
      '{0} {1} çaldı.': '{0} played at {1}.',
      '{0} ses çaldı.': '{0} sounds played.',
      'Aynı ses iki kez çaldı.': 'The same sound played twice.',
      'step, coin ve warning çalmalıydı, {0} çaldı.': 'step, coin and warning should play, but this played: {0}.',
      'step, coin ve warning çalmalıydı, hiçbiri çaldı.': 'step, coin and warning should play, but nothing did.',
      'hiçbiri': 'none',
      'Boş listeden ses çıktı.': 'A sound came out of an empty list.',
      'PRIORITY sözlüğü duruyor olmalı.': 'The PRIORITY dictionary should still be there.',
      'PRIORITY içinde "{0}" yok.': 'There\'s no "{0}" in PRIORITY.',
      'Uyarı en büyük sayıyı almalı.': 'The warning should have the biggest number.',
      'Vuruş; para, zıplama ve adımdan büyük olmalı.': 'The hit should be bigger than the coin, the jump and the step.',
      'Adım en küçük sayıyı almalı.': 'The step should have the smallest number.',
      'MAX_SOUNDS {0} iken {1} ses çaldı.': 'With MAX_SOUNDS at {0}, {1} sounds played.',
      'Uyarı çalmadı. Çalanlar: {0}': "The warning didn't play. These did: {0}",
      'Vuruş çalmadı. Çalanlar: {0}': "The hit didn't play. These did: {0}",
      'Adım çaldı, yerine daha önemli bir ses vardı.':
        'The step played, but there was a more important sound for its place.',
      'İki ses vardı, ikisi de sığıyordu.': 'There were two sounds, and both of them fit.',
      '{0} istendi, {1} çaldı. Uyarı ve bir ses daha kalmalıydı.':
        'Asked for: {0}. Played: {1}. The warning and one more sound should stay.',
      '{0} istendi, {1} çaldı. Uyarının yanında daha önemli bir ses kalmalıydı.':
        'Asked for: {0}. Played: {1}. A more important sound should stay next to the warning.',
      'Uyarı ve adım istendi, ikisi de çalmalıydı.': 'The warning and the step were asked for, and both should play.',
      'Sınır dolmuştu, adım çaldı.': 'The limit was full, but the step played.',
      'step, coin ve hit çalmalıydı, {0} çaldı.': 'step, coin and hit should play, but this played: {0}.',
      ...Object.fromEntries(
        [
          ['', ''],
          ['coin ile jump eşit önemdeyken: ', 'With coin and jump equally important: '],
        ].flatMap(([t, e]) =>
          [
            [
              '{0} çalarken {1} istendi. Sonuç: {2}. Olması gereken: {3}.',
              'Playing: {0}. Asked for: {1}. Result: {2}. It should be: {3}.',
            ],
            [
              '{0} çalarken {1} istendi. Sonuç: boş. Olması gereken: {2}.',
              'Playing: {0}. Asked for: {1}. The result was empty. It should be: {2}.',
            ],
          ].map(([a, b]) => [t + a, e + b]),
        ),
      ),
      'çalarken {0} istendi. Sonuç: {1}. Olması gereken: {2}.':
        'Nothing was playing. Asked for: {0}. Result: {1}. It should be: {2}.',
      'çalarken {0} istendi. Sonuç: boş. Olması gereken: {1}.':
        'Nothing was playing. Asked for: {0}. The result was empty. It should be: {1}.',
      'add_sound fonksiyonu yok.': "There's no add_sound function.",
      'add_sound bir liste döndürmeli.': 'add_sound must return a list.',
      'add_sound kendisine verilen playing listesini değiştirdi. Yeni bir liste döndürmeli.':
        'add_sound changed the playing list it was given. It should return a new list.',
      'PRIORITY içinde "coin" ve "jump" birer sayı olmalı.': 'In PRIORITY, "coin" and "jump" must both be numbers.',
    },
    ozet: 'In Godot, <code>AudioStreamPlayer</code> uses <code>max_polyphony</code> to limit how many copies play at once. When the limit is full, the oldest copy is cut off.',
    c: [
      [
        'The only sound that wasn\'t in the list was `"step"`, so only that one was added.',
        [
          'To get five, all of them would have to be added. `"coin"` and `"hit"` were already in the list.',
          'It started with two sounds, but `"step"` wasn\'t in the list, so it was added.',
        ],
      ],
    ],
    hg: [
      "Other sounds should get quieter while the boss sound plays. There's no boss here, but the coin sound is quiet.",
    ],
    h: [
      [
        "The boss isn't playing, there's only a coin. Which of the two conditions is true?",
        "With `or`, the coin got quieter even when the boss wasn't playing. Both conditions have to be true together to turn it down.",
      ],
    ],
    g: [
      [
        "Two sounds were asked for at once, so find the louder one. `loudest(a, b)`: `a` and `b` are dictionaries. Return the `name` of the one with the larger `volume`. If they're equal, `a` wins.",
        "`b` only wins if it's louder than `a`. Watch what happens when they're equal.",
      ],
    ],
    kav: {
      ne: 'When many sounds are asked for at once, choosing which ones play by how important they are. Turning the others down while an important one plays is called ducking.',
      ara: 'Close your eyes during a crowded fight. Which sound do you still hear?',
    },
    s: {
      s: 'Your game can play four sounds at once. Right now it\'s playing the music, a distant explosion, an explosion right next to you, and the "low health" warning. An enemy is coming up behind you. Which one do you cut to make room for its footsteps?',
      o: ['The distant explosion', 'The music', 'The "low health" warning', 'None of them, the footsteps can wait'],
      n: [
        "Players notice right away when the music cuts out. It's much harder to hear that a distant explosion is missing.",
        'Players use that sound to decide whether to run.',
        "The player needs to turn around right now. That's the most urgent sound.",
      ],
      a: "Ask this about every sound: what does the player lose if they don't hear it? The distant explosion doesn't make them do anything.",
    },
    bedel: {
      kim: [
        [
          'The one who plays with headphones',
          'They notice when footsteps cut out and come back. You could fade the sound out and not cut it off at once.',
        ],
        [
          'The one who loves the coin sound',
          'When four coins make one sound, the reward feels small. You could raise the pitch by how many coins they got at once.',
        ],
        [
          'The one who plays with the sound off',
          'They know nothing about any of this. The warning needs a sign on the screen too.',
        ],
      ],
      feda: 'You gave up having every event make its own sound. In a crowd, some sounds never play.',
    },
    tasarim: {
      fikir: `You didn't change any of the sounds. You chose which ones play, then turned down the ones next to them. That's called **ducking**.

When you add sounds to your game, give each one a priority. The sound that needs a quick reaction from the player should be at the top.

Some people play with the sound off, and some don't hear well. Don't give important news through sound alone, put a sign on the screen too. The exclamation mark in the "Warning" lesson does that job.`,
      kaynak: [
        ['Splice, "How to Design a Dynamic Game Audio Mix"', 'https://splice.com/blog/dynamic-game-audio-mix/'],
        [
          'Xbox Accessibility Guideline 103, visual and audio cues',
          'https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103',
        ],
        [
          'Godot docs, AudioStreamPlayer',
          'https://docs.godotengine.org/en/stable/classes/class_audiostreamplayer.html',
        ],
      ],
    },
    zor: {
      title: 'Cutting off a sound',
      gorev: `Sounds aren't always asked for at the same moment. What happens when three are playing and a fourth one comes?

**Make room for the warning.** In [[choose]], if there's a [["warning"]], at most **two** sounds should stay: the warning and the next most important one. Without a warning, the limit is still [[MAX_SOUNDS]].

**Add a sound that comes later.** Write the function [[add_sound(sound, playing)]]. [[playing]] is the list of sounds playing right now. It should return the list that plays after the new sound arrives:

- If the same sound is already playing, don't add it a second time.
- If there's room, add it.
- If there's no room, the least important sound leaves. That can be the new one too.
- If the new sound is **just as important** as one that's playing, it can't cut that one off.
- When a [["warning"]] arrives or is already playing, the limit is two sounds here too.
- The [[playing]] list itself shouldn't change. Return a new list.

The order of the sounds in the list doesn't matter. [[playing.duplicate()]] gives you a copy of the list.`,
      hints: [
        'The limit is no longer a fixed number, you decide it by looking at the list. Both functions will need that decision.',
        'You already have a function that finds the least important sound in a list. It still works after you put the new sound in.',
        'Of two equally important sounds, which one does [[least_important]] give you, the earlier one or the later one? Where in the list is the new sound?',
      ],
      ozet: "Game audio engines have a limit on how many sounds play at once. When it's full, an unimportant sound is cut off and an important one takes its place. This is called voice stealing.",
    },
  });

  D('agirlik', {
    yazi: {},
    b: {
      s: 'You\'re making a giant warrior. It takes 0.1 seconds to reach full speed. Testers say "huge, but light as a feather." Which change makes it feel heavier?',
      o: [
        'Reaching full speed in 0.5 seconds',
        'Cutting its top speed in half',
        'Making it one and a half times as tall',
      ],
      n: [
        "It would still reach that speed in an instant. It wouldn't look heavy, just slow.",
        'The testers already say "huge." What feels like a feather is the way it moves.',
      ],
      a: 'Someone heavy starts slowly, stops slowly and comes down fast. When it takes longer to reach full speed, the player feels that weight in every step. Lowering the top speed only makes the giant slower.',
    },
    k: `**Sense of weight** is how heavy or light a character feels to the player. It depends most on how long the character takes to speed up, stop and fall.

Two characters can have the same top speed. One reaches it on the first step and seems light. The other needs a long run-up and seems heavy.

In this lesson, the picture and the code stay the same. You'll only change five numbers:

- [[SPEED]]: The top speed.
- [[ACCELERATION]]: How quickly the character reaches that speed, and how quickly it stops when you let go of the key.
- [[HEIGHT]]: How many pixels it jumps. A tile is 32 pixels.
- [[DURATION]]: How many seconds it takes to reach the top.
- [[FALL_MULTIPLIER]]: How many times stronger gravity gets on the way down. It doesn't affect the way up.

### Work out the times

The tasks give you times. To find how long it takes to reach full speed, divide the speed by the acceleration:

~~~
print(230.0 / 1800.0)    # about 0.13
~~~

The character you start with reaches full speed in 0.13 seconds. If you raise the speed and leave the acceleration alone, this time gets longer too.

The time in the air is the way up plus the way down. When [[FALL_MULTIPLIER]] is 1, both take equally long, so with a [[DURATION]] of 0.38 the character is in the air for 0.76 seconds. The time of the fall is divided by the square root of the multiplier: with a multiplier of 4, the fall takes half as long.

### Compare

First keep [[SPEED]] the same, change only [[ACCELERATION]], and watch how the character starts and stops. The "Old" button brings back the character from the start of the lesson. Run the same course with that one and with yours, and try to land on the same platform.`,
    gorev: `The picture stays the same, and you only change five numbers. Your first character is a warrior in armor.

- Its speed should be between 100 and 400, and it should take 0.2 to 1 second to reach it.
- It should jump between 40 and 130 pixels but stay in the air for 0.8 seconds at most.
- It should come down at least 1.4 times as fast as it goes up.`,
    hints: [
      'How does someone heavy move? They speed up slowly, stop slowly and come down fast.',
      'Change [[ACCELERATION]] to make it speed up slowly, and [[FALL_MULTIPLIER]] to make it come down fast.',
      'Change one number and play. Once it feels right, move on to the next. Someone heavy runs slowly and jumps low.',
    ],
    steps: [
      {
        baslik: 'Heavy warrior',
        gorev: `The picture stays the same, and you only change five numbers. Your first character is a warrior in armor.

- Its speed should be between 100 and 400, and it should take 0.2 to 1 second to reach it.
- It should jump between 40 and 130 pixels but stay in the air for 0.8 seconds at most.
- It should come down at least 1.4 times as fast as it goes up.`,
        hints: [
          'How does someone heavy move? They speed up slowly, stop slowly and come down fast.',
          'Change [[ACCELERATION]] to make it speed up slowly, and [[FALL_MULTIPLIER]] to make it come down fast.',
          'Change one number and play. Once it feels right, move on to the next. Someone heavy runs slowly and jumps low.',
        ],
      },
      {
        baslik: 'Nimble assassin',
        gorev: `The code is the same, but this time you're making an assassin:

- Its speed should be between 290 and 600, and it should reach it within 0.1 seconds.
- It should jump between 90 and 260 pixels.
- It should stay in the air for 0.6 seconds at most.`,
        hints: [
          'Think of the opposite of what you did for the warrior.',
          'To rise high in a short time, [[HEIGHT]] should be big and [[DURATION]] small.',
          "[[SPEED]] alone isn't enough. If you want it to speed up as soon as you press the key, [[ACCELERATION]] should be big too.",
        ],
      },
      {
        baslik: 'Space explorer',
        gorev: `The last character is an explorer walking on the Moon:

- It should stay in the air for 1.3 to 2.5 seconds.
- It should rise between 130 and 260 pixels.
- It shouldn't come down faster than it goes up.
- It should take 0.2 to 1.5 seconds to stop.`,
        hints: [
          'Gravity is weak on the Moon, so everything is slower and takes longer.',
          '[[DURATION]] affects the time in the air the most. With a [[FALL_MULTIPLIER]] of 1, the way down takes as long as the way up.',
          'It should jump high and also stay in the air for long. Make it speed up slowly when it walks, too.',
        ],
      },
    ],
    testler: {
      'Havada uzun kalıyor': 'Stays in the air for long',
      'Yükseğe çıkıyor': 'Rises high',
      'Süzülerek iniyor': 'Floats down',
      'Kayarak duruyor': 'Slides to a stop',
      'Ağır kalkıyor': 'Starts slowly',
      'Havada az kalıyor': 'Spends little time in the air',
      'Küt diye iniyor': 'Comes down with a thud',
      'Hızlı koşuyor': 'Runs fast',
      'Anında hızlanıyor': 'Speeds up instantly',
      'Yükseğe zıplıyor': 'Jumps high',
      'Çabuk iniyor': 'Comes down quickly',
      'Hızı 250 ile 350 arasında': 'Speed between 250 and 350',
      'Bırakınca hemen duruyor': 'Stops right after you let go',
      'Ters yöne basınca hemen duruyor, ağır kalkıyor':
        'Pressing the other way stops it quickly, then it starts slowly',
      'Hızlı iniyor': 'Comes down fast',
    },
    mesaj: {
      'Karakter yürümüyor.': "The character isn't walking.",
      'Karakter zıplamıyor.': "The character isn't jumping.",
      'Karakter yürümüyor ya da duvara çok çabuk varıyor.':
        "The character isn't walking, or it reaches the wall too quickly.",
      'En yüksek hızı {0}.': 'Its top speed is {0}.',
      'En yüksek hızı {0}. Bu hızla parkur bitmez.':
        "Its top speed is {0}. You'd never finish the course at that speed.",
      'En yüksek hızı {0}. Zırhlı biri bu kadar hızlı koşmaz.':
        "Its top speed is {0}. Someone in armor doesn't run that fast.",
      'En yüksek hızı {0}. Oyuncu bu hızda duramaz.': "Its top speed is {0}. Players can't stop in time at that speed.",
      'Tam hıza {0} saniyede varıyor.': 'It takes {0} seconds to reach full speed.',
      'Tam hıza {0} saniyede varıyor. Bu kadar yavaş olunca bozuk gibi hissettirir.':
        "It takes {0} seconds to reach full speed. That's so slow that it feels broken.",
      'Zıplaması {0} piksel.': 'It jumps {0} pixels.',
      'Zıplaması {0} piksel, engelleri aşamaz.': "It jumps {0} pixels, so it can't get over the obstacles.",
      'Zıplaması {0} piksel. Zırhlı biri bu kadar yükselmez.':
        "It jumps {0} pixels. Someone in armor doesn't get that high.",
      'Zıplaması {0} piksel. Ekrandan çıkıyor.': 'It jumps {0} pixels and leaves the screen.',
      'Havada {0} saniye kalıyor.': 'It stays in the air for {0} seconds.',
      'Havada {0} saniye kalıyor, balon gibi süzülüyor.':
        'It stays in the air for {0} seconds and floats like a balloon.',
      'Havada {0} saniye kalıyor. Oyuncu inişi beklerken sıkılır.':
        'It stays in the air for {0} seconds. Players get bored waiting for it to land.',
      'Çıkışı {0}, inişi {1} saniye.': 'It takes {0} seconds to go up and {1} to come down.',
      '{0} saniyede duruyor.': 'It takes {0} seconds to stop.',
      'Tuşu bıraktım, {0} saniyede durdu.': 'I let go of the key, and it took {0} seconds to stop.',
      'Ters yöne bastım, {0} saniye daha eski yöne kaydı.':
        'I pressed the other way, and it kept sliding the old way for {0} seconds.',
      'Dönüşte durdu ama öbür yöne {0} saniyede 100 hıza çıktı. Orada yine ağır kalkmalıydı.':
        'It stopped on the turn, but reached a speed of 100 the other way in {0} seconds. It should start slowly there too.',
    },
    ozet: 'In Overwatch, you walk with the same keys as Reinhardt and as Tracer, but one feels very heavy and the other very light.',
    ayar: ['Speed', 'Acceleration', 'Jump height', 'Time to the top', 'Fall multiplier'],
    yan: ['Old', 'Yours'],
    c: [
      [
        'The speed is divided by the acceleration. The first character needs half a second to speed up and feels heavy, the second is much more nimble.',
        [
          'You divided the wrong way round. The speed goes on top and the acceleration below.',
          'The second character, with an acceleration of 3000, speeds up in less time.',
        ],
      ],
    ],
    hg: [
      'For a jump that rises 100 pixels in half a second, gravity should be 800. The code gives 400, so the character gets to the top late.',
    ],
    h: [
      [
        'The duration is half a second. The result should be 800, not 400. So what should 200 be divided by?',
        "The gravity formula squares the duration. If you forget the square, the character doesn't reach the height you chose.",
      ],
    ],
    g: [
      [
        'Let the code say whether a character feels heavy. `feels_heavy(speed_up_time, fall_multiplier)`: return `true` if speeding up takes at least 0.3 seconds and the fall multiplier is at least 1.5. Otherwise return `false`.',
        '"At least" includes the limit itself, so 0.3 and 1.5 are heavy too. Both conditions have to be true together.',
      ],
    ],
    kav: {
      ne: 'How heavy or light a character seems to the player. It depends most on how long the character takes to speed up, stop and fall.',
      ara: 'Pick two characters and only watch how they stop. Which one takes longer?',
    },
    s: {
      s: 'A giant robot moves at 300 pixels per second, with an acceleration of 3000. Testers say it\'s "like a toy." You want its top speed to stay the same. What do you change?',
      o: [
        'Set the acceleration to 500',
        'Set the acceleration to 6000',
        'Cut gravity in half',
        'Make it jump twice as high',
      ],
      n: [
        'It would reach full speed in 0.05 seconds. That looks even lighter.',
        'It would float in the air like a balloon.',
        "Something that rises easily doesn't look heavy.",
      ],
      a: 'Right now it reaches full speed in 0.1 seconds. With an acceleration of 500, that takes 0.6 seconds. In that time, the player feels how hard it is to get something big moving.',
    },
    bedel: {
      kim: [
        [
          'The one who wants an instant response',
          'The warrior might feel broken to them. Even if the character speeds up slowly, start its animation right away, so they know the key worked.',
        ],
        [
          'The one who picks a character by its looks',
          'They find out late that their favorite is hard to handle. You could let them try it before they choose.',
        ],
        [
          'You, designing the levels',
          'You have to measure every pit against three different jumps. Fewer characters means less work.',
        ],
      ],
      feda: 'You gave up having all three characters be equally comfortable to play.',
    },
    tasarim: {
      fikir: `All three characters have the same picture and the same code. Only the **times** make them different: how slowly does each one speed up, how slowly does it stop, and how long does it take to come down?

When you make your own character, describe it in one sentence first, like "someone in armor, and stubborn." Then choose the numbers to fit that sentence.`,
      kaynak: [
        [
          'Steve Swink, "Game Feel: The Secret Ingredient"',
          'https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient',
        ],
      ],
    },
    zor: {
      title: 'Rhino',
      gorev: `Your new character is a rhino. It's slow to get going, but it can stop on the spot when it wants to. The **five numbers you have aren't enough** for that, so you'll need to touch the movement code too.

- Its speed should be between 250 and 350. It should take **0.5 to 0.9 seconds** to reach it.
- When you let go of the key, it should stop within **0.15 seconds**.
- When you press the other way while it's running, it should also stop within 0.15 seconds. Then it should start slowly in the other direction, as usual.
- It should jump between 150 and 190 pixels but stay in the air for **0.75 seconds** at most.
- Going up should take at least 1.5 times as long as coming down.

We measure all the times on a character running at full speed.`,
      hints: [
        'Right now, starting and stopping depend on the same number. When you make one faster, the other gets faster too.',
        'When is the character speeding up, and when is it slowing down? Look at the signs of the speed and of the direction you press.',
        'For the jump, choose the fall multiplier first. What fraction of the rise does the fall take? Then set the total time with [[DURATION]].',
      ],
      ozet: 'Many platformers have separate numbers for speeding up, stopping and turning. That way a character can look heavy and still respond quickly to the keys.',
    },
  });

  /* the two blank pages test walking, falling and jumping in the same way */
  const WALK_TESTS = {
    'Sağa sola yürür, bırakınca durur': 'Walks left and right, stops when you let go',
    'Havadan bırakınca yere iner': 'Lands when dropped from the air',
    'Yerdeyken zıplar ve geri iner': 'Jumps from the ground and comes back down',
    'Yerdeyken aşağı tuşu işe yaramaz': 'The down key does nothing on the ground',
  };
  const WALK_MESSAGES = {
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
  };

  D('ara-asili', {
    yazi: {},
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    ara: "Practice task. Walking and jumping are ready, and you'll only add stopping in midair.",
    gorev: `The character walks, falls and jumps. Give it a new move:

- When you press the down key **once** in the air, it should hang right where it is.
- It shouldn't be able to move left or right while it hangs.
- When the time runs out, it should start falling again on its own. You choose the time, between 0.25 and 1 second.
- On the ground, the down key should do nothing.`,
    hints: [
      'The character keeps hanging after the key is released. Your code has to remember how much longer it should hang.',
      'Keep a timer like the one in the dash lesson. Fill it when the key is pressed, and take away [[delta]] every frame.',
      "While there's time on the timer, the character doesn't move. Should [[walk]] run on those frames?",
    ],
    testler: {
      ...WALK_TESTS,
      'Aşağı tuşuna basınca asılı kalır': 'Hangs in the air when you press down',
      'Süre dolunca düşer': 'Falls when the time runs out',
    },
    mesaj: {
      ...WALK_MESSAGES,
      'Havada aşağı tuşuna bastım, {0} piksel düştü.': 'I pressed down in the air, and it fell {0} pixels.',
      'Havada aşağı tuşuna bastım, {0} piksel yükseldi.': 'I pressed down in the air, and it rose {0} pixels.',
      'Asılıyken sağa bastım, sağa kaydı.': 'I pressed right while it was hanging, and it moved right.',
      'Bir saniyeden uzun süre geçti, hâlâ havada asılı.':
        "More than a second has passed, and it's still hanging in the air.",
      'Yerdeyken aşağı tuşuna bastım, sonra yürüyemedi.': "I pressed down on the ground, and then it couldn't walk.",
    },
    ozet: 'Mario stops in the air for a moment before he slams into the ground. That moment gives the player time to aim, and it also makes the hit look stronger.',
  });

  D('bos-h', {
    yazi: {},
    k: "There's no code to start from. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `Mario can slam himself into the ground from the air. Now you're the one who builds it.

- The character should walk, fall and jump.
- When you press the down key in the air, it should **hang there** for a brief moment.
- Then it should drop straight down, much faster than a normal fall.
- When it hits the ground, it shouldn't be able to move for a moment. Then everything goes back to normal.
- On the ground, the down key should do nothing.

You choose how long it hangs and how long it waits. Set one of them to zero and see the difference.`,
    hints: [
      'There are four states: normal, hanging, slamming, locked. Write them on paper and draw arrows to show which one leads to which.',
      'One state variable and a single timer are enough. While it hangs, [[velocity]] should be 0. While it slams, only [[velocity.y]] should be a big number.',
      "When the timer runs out while it hangs, start the slam. When [[is_on_floor()]] is true during the slam, lock it. When the timer runs out while it's locked, go back to normal. The walking code should only run in the normal state.",
    ],
    plan: [
      'Walking, falling, jumping.',
      'A state variable: normal, hanging, slamming, locked.',
      'Write which speed applies in each state.',
      'Write the changes from one state to the next, and keep the times with a single timer.',
    ],
    testler: {
      ...WALK_TESTS,
      'Havada bir an asılı kalır': 'Hangs in the air for a moment',
      'Normalden hızlı iner': 'Comes down faster than normal',
      'Dümdüz aşağı iner': 'Goes straight down',
      'Yere vurunca kısa bir an kilitlenir': 'Locks for a moment when it hits the ground',
    },
    mesaj: {
      ...WALK_MESSAGES,
      'Aşağı tuşuna bastım, asılı kaldığını göremedim.': "I pressed down, but I couldn't see it hang.",
      'Yarım saniyeden uzun asılı kaldı. Oyuncu o sırada bekliyor.':
        'It hung for more than half a second. The player is just waiting during that time.',
      'Tuşla {0} hızla indi, tuşsuz {1}. Arada belirgin bir fark olsun.':
        'It came down at a speed of {0} with the key and {1} without it. Make the difference clear.',
      'İnerken sağ tuşu basılıydı, {0} piksel yana kaydı.':
        'Right was held during the slam, and it moved {0} pixels sideways.',
      'Çakıldıktan sonra yere varmadı.': 'It never reached the ground after the slam started.',
      'Yere vurur vurmaz yürüyebildi.': 'It could walk as soon as it hit the ground.',
      'Yere vurduktan sonra bir daha yürüyemedi.': 'After it hit the ground, it could never walk again.',
      'Kilit {0} saniye sürdü. Bu kadar uzunu sinir bozar.': 'It was locked for {0} seconds. That long gets annoying.',
      'Yerdeyken aşağı tuşuna bastım, karakter takıldı.': 'I pressed down on the ground, and the character got stuck.',
    },
    ozet: 'Punches in fighting games have three parts too: the wind-up, the hit and the recovery.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
