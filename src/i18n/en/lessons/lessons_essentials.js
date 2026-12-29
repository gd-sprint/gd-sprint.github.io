/* lessons_essentials.js — English for src/lessons/chapters/essentials.js. Fields are described above DIL.ders in i18n.js. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('kare', {
    nasil: [
      'A rocket speeding up to the right. Godot calls this function 60 times a second, once per frame.',
      '[[300 * delta]] is 5. [[+=]] adds it to the old speed, so the speed goes up by 5 every frame.',
      'It prints 5.0, 10.0, 15.0 and so on. The rocket is a little faster in every frame.',
      "So far the rocket hasn't moved. [[move_and_slide()]] is the line that moves it at this speed.",
    ],
    yazi: {
      '# yatay yeri': '# across',
      '# saniyelik hız': '# speed per second',
      '# 3 piksel yürüt': '# move it 3 pixels',
      '# saniyede 180 piksel': '# 180 pixels per second',
      'balon: ': 'balloon: ',
    },
    b: {
      s: 'This code slides the box to the right. How many pixels has the box moved after one second?',
      o: ['180', '3', '60'],
      n: [
        '3 pixels is how far it moves in a single frame. How many frames are in a second?',
        '60 is the number of frames in a second. The box moves 3 pixels in each one.',
      ],
      a: 'Godot calls [[_physics_process]] 60 times a second. Each call moves the box 3 pixels, so 60 frames make 180. You wrote the line once, but the box keeps moving.',
    },
    k: `A game moves forward in small steps. Each step is called a **frame**. Unless you change the setting, Godot calls [[_physics_process]] 60 times a second. Every time, the lines inside run again from top to bottom.

Here's a box that slides to the right on its own:

~~~
func _physics_process(delta):
    velocity.x = 120
    move_and_slide()
~~~

- [[velocity.x = 120]] sets the box's speed. The box hasn't moved yet on this line.
- [[move_and_slide()]] moves the box at that speed, for one frame's worth of distance. If there's a wall in the way, it stops the box.

120 pixels per second over 60 frames is 2 pixels per frame.

### velocity holds two numbers

[[velocity.x]] is the speed left and right, and [[velocity.y]] is the speed up and down. The dot means "inside": the [[x]] inside [[velocity]].

In Godot, [[y]] grows downward. A positive [[velocity.y]] makes the character fall, and a negative one takes it up. That's why you write [[-560]] for a jump.

### Why do falling things speed up?

Gravity adds a little to the falling speed in every frame. In this lesson it adds [[1500 * delta]] in every frame, which is 25. [[delta]] is the time between two calls, which is 1/60 of a second.

- In frame 1, [[velocity.y]] becomes 25.
- In frame 2, it becomes 50.
- In frame 3, it becomes 75.

For the speed to build up like this, you have to add to the old value.

### A common mistake

Don't multiply [[velocity.x]] by [[delta]]. [[velocity]] is already a speed per second, and [[move_and_slide()]] works out each frame's share. If you multiply it too, the character barely moves.`,
    gorev: `The character is stuck in midair and doesn't react to the keys. There are two problems in the code:

- The speed gets set, but the line that moves the character is missing. Add it at the **very end** of the function.
- Gravity doesn't build up. The character floats down like a feather, but it should fall a little faster in every frame.

Fix the first one and press Play. Below the scene, you'll see the falling speed in each frame. That's where the second problem shows up too.`,
    hints: [
      'Look at the last line of the code in earlier lessons. Which line is missing here?',
      'At the bottom, one tab in, write [[move_and_slide()]]. Then look at the gravity line: [[=]] throws away the old speed in every frame and writes 25 again.',
      'The gravity line should be [[velocity.y += 1500 * delta]].',
    ],
    testler: {
      'Tuşa basınca her karede 3 piksel yürüyor': 'Walks 3 pixels per frame when you press a key',
      'Tuşlar yönü belirliyor': 'The keys set the direction',
      'Düşme hızı her karede artıyor': 'Falls faster in every frame',
      'Yere iniyor ve orada duruyor': 'Lands and stays on the ground',
      'Bir kare sonra 20': '20 after one frame',
      'Beş kare sonra 0': '0 after five frames',
      'İlk karede 2 piksel gider': 'Moves 2 pixels in the first frame',
      'Üç karede 2 + 4 + 6 = 12 piksel gider': 'Moves 2 + 4 + 6 = 12 pixels in three frames',
    },
    mesaj: {
      'Karakter yerinden kıpırdamıyor. Hızı yazdın, onu yürüten satır da lazım.':
        "The character doesn't move. The speed is set, but you also need the line that moves it.",
      'Bir karede 3 piksel yürümeliydi, {0} piksel yürüdü.': 'It should walk 3 pixels per frame, but it walked {0}.',
      'Tuş boşken karakter durmalı, sola basınca sola gitmeli.':
        'The character should stand still with no key pressed and go left when you press left.',
      'İlk üç karede velocity.y 25, 50, 75 olmalı. Seninki: {0}':
        'In the first three frames, velocity.y should be 25, 50, 75. Yours: {0}',
      'Karakter üç saniyede yere inmedi.': "The character didn't reach the ground in three seconds.",
    },
    ozet: 'Everything that moves in a game works in this order: work out the speed, then move. Bullets, enemies and sliding platforms all take a small step in every frame too.',
    c: [
      [
        'Each frame added 25 to the speed the last frame left.',
        [
          "`+=` doesn't throw away the old value. In the second frame, `fall` was already 25.",
          '`print` is inside the function too, so it writes a line in every frame.',
        ],
      ],
      [
        "Setting the speed doesn't move the box. It only moves 3 pixels when a frame runs.",
        [
          'No frame has run yet at the first `print`.',
          'On the first line, the box is still where it started. `frame()` is what moves it.',
        ],
      ],
    ],
    hg: [
      'The balloon should rise 5 pixels every frame. This one is sinking to the ground.',
      'The box should move 180 pixels per second, and the game draws 60 frames per second. After just two frames, it has moved 360 pixels.',
    ],
    h: [
      [
        'The balloon should have gone up, but it came down. When something goes up on the screen, does its `y` get bigger or smaller?',
        'In Godot, `y` grows downward. For the balloon to rise, `y` has to get smaller.',
      ],
      [
        'The box crossed half the screen in two frames. How long should 180 pixels take?',
        '`SPEED` is a speed per second. With 60 frames in a second, one frame gets 180 / 60 = 3 pixels.',
      ],
    ],
    g: [
      [
        "The car is braking. Its speed should drop by 10 in every frame, but it shouldn't roll backward once it stops.",
        'What happens if this line runs again after the speed reaches 0?',
      ],
      [
        'In every frame, the rocket should speed up by 2 first, then move right by its speed.',
        'You need two lines. The speed builds up, and the position changes by whatever the speed is at that moment.',
      ],
    ],
  });

  D('girdi', {
    nasil: [
      'This function runs every frame. So the three questions below are asked 60 times a second.',
      '[[is_action_just_pressed]]: was the key pressed just now? Even if you hold it, the door opens once.',
      '[[is_action_pressed]]: is the key down right now? The bow pulls back by 1 more on every frame you hold it.',
      '[[is_action_just_released]]: was the key let go just now? The arrow flies and the power goes back to 0.',
    ],
    yazi: {
      '# sadece bastığın karede doğru': '# true only in the frame you press it',
      '# basılı tuttuğun her karede doğru': '# true in every frame you hold it',
      'ok fırladı: ': 'arrow fired: ',
    },
    b: {
      s: "You have 10 bombs. You pressed the attack key once, and your finger stayed on it for half a second. All 10 bombs are gone! Here's the code that checks the key. Why did this happen?",
      o: [
        'The code asks again in every frame, and the key is still down',
        'The key is stuck and keeps pressing itself',
        '[[bombs -= 1]] removes all the bombs at once',
      ],
      n: [
        'You pressed the key once. How many times a second does the code run this function?',
        'That line takes away a single bomb. Look at how many times it runs.',
      ],
      a: 'Half a second is 30 frames. [[is_action_pressed]] asks "is the key down right now?" and gets a yes in all 30. To ask "was the key pressed **just now**?", use [[is_action_just_pressed]]. It only says yes in the first frame.',
    },
    k: `Input knows which keys the player is pressing at any moment. You can ask it three kinds of questions. Picture a button that opens a door and a bow you can draw:

~~~
if Input.is_action_just_pressed("ui_accept"):
    print("door opened")

if Input.is_action_pressed("attack"):
    power += 1
~~~

- [[is_action_just_pressed]] is true only in the frame you press the key. One press opens the door once.
- [[is_action_pressed]] is true in every frame while the key is down. The bow keeps drawing until you let go.
- [[is_action_just_released]] is true in the frame you let go of the key. It's what you use to fire the arrow.

To pick the right one, ask yourself: if the player holds the key, should this happen over and over?

### The name in quotes

[["attack"]] isn't the name of a key. It's the name of what the player wants to do, and it's called an **action**. You can connect both a keyboard key and a gamepad button to the same action, and your code stays the same. [[ui_left]] and [[ui_right]] come with Godot. You add names like [[jump]] and [[attack]] to your own project yourself.

### Left or right?

[[Input.get_axis("ui_left", "ui_right")]] looks at two keys at once and gives you a single number:

- -1 if only left is down.
- 1 if only right is down.
- 0 if both are down, or neither.

Multiply that number by the speed and you get the character's direction: [[-1 * 160]] goes left, [[1 * 160]] goes right, and [[0 * 160]] stands still. If you push a gamepad stick halfway, you also get numbers in between, like 0.5.

### A common mistake

If you misspell an action, Godot can't find it. If you write [["jmup"]] and nothing happens when you press the key, check the name in quotes first. Godot's Debugger panel also tells you that there's no such action.`,
    gorev: `Both keys ask the wrong question:

- **Jump:** If you hold the key, the character jumps again as soon as it lands. One press should give one jump.
- **Running (the Dash button):** The character should stay fast while you hold it, but it only speeds up for a moment.

Once you've fixed them, get past the spikes on the right. You can't clear that gap without running.`,
    hints: [
      'Ask this for both keys: if the player holds it, should this happen over and over?',
      'Running should last as long as you hold the key. A jump should happen once per press. Which question does each key need?',
      'Running: [[if Input.is_action_pressed("dash"):]] Jumping: [[if Input.is_action_just_pressed("jump"):]]',
    ],
    testler: {
      'Tuşlar yönü belirliyor': 'The keys set the direction',
      'Dash basılıyken hep hızlı koşuyor': 'Keeps running while Dash is held',
      'Dash bırakılınca normal hızına dönüyor': 'Goes back to normal speed when Dash is released',
      'Zıpla basılı kalınca bir kez zıplıyor': 'Jumps once while Jump is held',
      'Havada zıplamıyor': "Doesn't jump in the air",
      'Her yeni basışta yine zıplıyor': 'Jumps again with each new press',
      'Üç kare basılı: 6': 'Held for three frames: 6',
      'Tuş boşta: 0': 'Key not pressed: 0',
      'Güç 5 iken bir kare daha: 7': 'One more frame at power 5: 7',
      'Basılı tutunca bir kez': 'Once while held',
      'İki basışta iki kez': 'Twice for two presses',
    },
    mesaj: {
      'Dash basılıyken bir saniyede {0} piksel gitti. 320 olmalı.':
        'With Dash held, it moved {0} pixels in a second. It should be 320.',
      'Dash bırakılınca yarım saniyede 80 piksel gitmeliydi, {0} piksel gitti.':
        'After letting go of Dash, it should move 80 pixels in half a second, but it moved {0}.',
      "Zıpla'ya basınca karakter zıplamadı.": "I pressed Jump and the character didn't jump.",
      'Tuşu bir kez bastım ve basılı tuttum. Karakter {0} kez zıpladı.':
        'I pressed the key once and held it. The character jumped {0} times.',
      'Havadayken basınca yine zıpladı. is_on_floor() sorusu kalsın.':
        'It jumped again when I pressed in the air. Keep the is_on_floor() check.',
      'Tuşu bırakıp yeniden basınca karakter yine zıplamalı.':
        'If I let go and press again, the character should jump again.',
      'Tuş boşken karakter durmalı, sola basınca sola gitmeli.':
        'The character should stand still with no key pressed and go left when you press left.',
    },
    ozet: 'Opening a door, switching weapons and opening a menu take a single press. Running, aiming and drawing a bow are held.',
    c: [
      [
        'You get -1 when only left is down and 1 when only right is down. When both are down, they cancel out and the character stands still. `Input.get_axis` works the same way.',
        [
          "The function doesn't add the two keys. It subtracts left from right.",
          'On the last line, both keys are down: 1 - 1.',
        ],
      ],
      [
        'The key stayed down for three frames, so the bow was drawn three times. By the fourth frame, the key was released.',
        [
          'It was a single press, but the key stayed down for three frames. The code asks again in every frame.',
          "The key wasn't down in the last frame, so the power didn't go up.",
        ],
      ],
    ],
    hg: [
      'Each press should throw one bomb. You held the key a little longer and all three are gone.',
      "Holding the key should draw the bow, and letting go should shoot one arrow. Right now it shoots three while you're still holding.",
    ],
    h: [
      [
        'The player pressed the key once and three bombs were gone. Which of the two values is `true` only in the first frame?',
        'The key stayed down for three frames, but it was a single press. For one bomb per press, ask whether it was pressed just now.',
      ],
      [
        'Three arrows came out while the bow was being drawn. What should the player do to fire the arrow?',
        'The arrow should fire when the key is released. The code fired in every frame while the key was down.',
      ],
    ],
    g: [
      [
        'Draw the bow by 2 in every frame while the key is held.',
        'Right now, the bow is only drawn in the first frame. Which value stays `true` while the key is held?',
      ],
      [
        "The doorbell should ring once for each new press. It shouldn't ring again while the key is held.",
        'Check the right value first, then add to `rings`.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
