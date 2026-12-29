/* lessons_essentials_scenes.js — English for src/lessons/chapters/essentials_scenes.js. Fields are described above DIL.ders in i18n.js. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('animasyon', {
    yazi: { 'yükselirken: ': 'going up: ', 'düşerken: ': 'falling: ' },
    b: {
      s: "You wanted the jump animation to play when the jump key is pressed. The character is in the air, but on the screen it's running! Why?",
      o: [
        'The lines below start another animation in the same frame',
        'The jump animation is too short and ends right away',
        "[[play]] doesn't work in the air",
      ],
      n: [
        "You wouldn't see it even if it were longer. Which [[play]] runs last in that frame?",
        "[[play]] doesn't care about the ground, it works anywhere. Look at the lines that come after it.",
      ],
      a: "When several [[play]] calls run in one frame, the last one wins. So don't pick the animation by key. Look at what the character is doing right now, pick **a single name**, and play it once at the end of the frame.",
    },
    k: `AnimatedSprite2D is the node that brings a character to life by showing pictures one after another. Each animation has a name, and [[play("run")]] plays the one with that name.

Let a single function pick the name. A swimming fish does it like this:

~~~
func pick_animation(in_water, speed):
    if not in_water:
        return "flop"
    if speed.x != 0:
        return "swim"
    return "float"
~~~

The conditions are checked from top to bottom, and the first true one wins. A fish on land flops no matter how fast it's moving, so that question goes at the top.

### Going up or falling?

In Godot, [[y]] grows downward. If [[velocity.y]] is negative, the character is going up. If it's positive, the character is falling.

### When should you pick?

Pick after the [[move_and_slide()]] line. That's the line that updates the answer of [[is_on_floor()]]. If you ask earlier, you get the previous frame's answer.

### Is it a problem to call play in every frame?

No. If you call [[play]] on the animation that's already playing, it doesn't start over. It carries on from where it was.

### A common mistake

Animations that loop, like running, never end, so they never send the [[animation_finished]] signal. For an animation that should play once, like an attack, turn off Loop in the editor.

Calling [[play]] on an animation that has finished starts it over. If it should play once, check first: [[if sprite.animation != next:]]`,
    gorev: `The character keeps running even in the air. The animation name you see in the scene is the one [[pick_animation]] picks.

Finish the function:

- In the air, return [["jump"]] on the way up and [["fall"]] on the way down.
- On the ground, return [["run"]] when moving and [["idle"]] when standing still.

The keys and the movement are ready, so leave them as they are.`,
    hints: [
      'The character can be in the air and moving right at the same time. Which question should come first then?',
      'Write [[if not on_floor:]] at the very top. Inside it, check whether [[speed.y]] is negative.',
      'The part for the air: if [[if speed.y < 0:]] is true, return [["jump"]], otherwise return [["fall"]]. Leave the lines below as they are.',
    ],
    testler: {
      'Sağa giderken zıplıyor: jump': 'Jumping while moving right: jump',
      'Sola giderken düşüyor: fall': 'Falling while moving left: fall',
      'Yerinde zıplıyor: jump': 'Jumping in place: jump',
      'Dümdüz düşüyor: fall': 'Falling straight down: fall',
      'Yerde sola yürüyor: run': 'Moving left on the ground: run',
      'Yerde koşuyor, hızı biraz aşağı: run': 'Running on the ground with a little downward speed: run',
      'Yerde duruyor: idle': 'Standing on the ground: idle',
      'Koşarken zıplayınca sırayla run, jump, fall, run': 'Jumping while running gives run, jump, fall, run',
      'Sola yürüyüp durdu: true': 'Walked left, then stopped: true',
      'Sola, sonra sağa yürüdü: false': 'Walked left, then right: false',
    },
    mesaj: {
      'pick_animation({0}, Vector2({1}, {2})) "{3}" vermeliydi, "{4}" verdi.':
        'pick_animation({0}, Vector2({1}, {2})) should return "{3}", but it returned "{4}".',
      'Sıra böyle olmalıydı: run, jump, fall, run. Seninki: {0}':
        'The order should be run, jump, fall, run. Yours: {0}',
    },
    ozet: "With separate jump and fall animations, players can sense when they'll land without looking at the ground. That's why most platformers draw the two separately.",
    c: [
      [
        "Setting the speed doesn't lift the character. Whether it's on the floor is updated when `move()` runs.",
        [
          "`move()` hasn't run yet at the first `print`.",
          '`move()` sees a negative speed. What does `on_floor` become?',
        ],
      ],
      [
        "When the same animation was requested again, it carried on from the same picture. When the name changed, it started over. Godot's `play` works this way too.",
        [
          'When the second `play("run")` came, `current` was already `"run"`. What does the function do there?',
          '`"jump"` is a new name, so `picture` went back to 0.',
        ],
      ],
    ],
    hg: [
      "The character should play the jump animation going up and the fall animation coming down. They're swapped.",
      'A character with no health should play the death animation, even in the air. This one stays on the jump animation.',
    ],
    h: [
      [
        'The two animations are swapped. On the way up, is `speed_y` negative or positive?',
        '`y` grows downward, so a character going up has a negative `y` speed.',
      ],
      [
        "The character was hit in the air and its health is 0, but it still looks like it's jumping. Does the first condition check its health?",
        'A character with no health left should play the death animation, even in the air. The jump is now only for a character that has health.',
      ],
    ],
    g: [
      [
        'The character should face the way it walks. When it stops, it should keep facing the way it last walked.',
        "The direction it faces shouldn't change while `direction` is 0.",
      ],
      [
        '`attack_left` is the time left until the attack ends. If it\'s above 0, return `"attack"`, even while running. Otherwise return `"run"` when moving and `"idle"` when standing still.',
        'An attack comes before both running and standing still. Which one should you check first?',
      ],
    ],
  });

  D('govde', {
    yazi: {
      '# top': '# ball',
      '# yükselen lav': '# rising lava',
      '# girdi': '# entered',
      '# çıktı': '# left',
      '# yine girdi': '# entered again',
      'altın: ': 'gold: ',
      'fıçının hızı: ': 'barrel speed: ',
    },
    b: {
      s: 'You put a coin in the level and gave it the same node type as the walls: StaticBody2D. The player runs toward the coin. What happens?',
      o: [
        'The player bumps into the coin and stops',
        'The player passes through the coin and picks it up',
        'The coin gets pushed and rolls away',
      ],
      n: [
        'You picked the same type as the wall. Can the player walk through a wall?',
        'The type that gets pushed and rolls is RigidBody2D. A StaticBody2D stays where it is.',
      ],
      a: 'StaticBody2D blocks the way. A coin shouldn\'t block anything, it should only say "someone touched me". The node that does that is **Area2D**.',
    },
    nasil: [
      "[[Area2D]] doesn't block the way. It notices what enters it.",
      'Three nodes block the way. In a game, a rock is a [[StaticBody2D]], the player is a [[CharacterBody2D]], and a ball you kick is a [[RigidBody2D]].',
      'A node made in code joins the game when you add it to the scene with [[add_child]].',
      'When something touches the bell, [[_on_bell_touched]] will run.',
      "[[body]] is the node that touched the bell. If it isn't the player, the function ends here.",
      '[[queue_free()]] removes a node at the end of the frame. Here, the rope goes away.',
    ],
    k: `Godot has four main types of nodes that things can bump into or touch. Two questions tell you which one you need.

### 1. Should it block the way?

If not, pick **Area2D**. It sends the [[body_entered]] signal when something goes in, and [[body_exited]] when it comes out. Use it for coins, spikes, lava and checkpoints.

### 2. If it blocks, who moves it?

- Nobody: **StaticBody2D**. Walls, floors, a locked door.
- Your code: **CharacterBody2D**. The player and enemies. You set the speed, and [[move_and_slide()]] moves them. For a platform moved by code, there's AnimatableBody2D, which carries whatever stands on it.
- Physics: **RigidBody2D**. Barrels, balls, boxes that topple over. It falls on its own and rolls when pushed.

### Connecting to the signal

Say you want a hot spring to heal whoever steps in:

~~~
func _ready():
    $Spring.body_entered.connect(_on_spring_entered)

func _on_spring_entered(body):
    if body == $Player:
        health = 100
~~~

[[body]] is the node that went in. A barrel can roll into the spring too, so check who it was.

### Common mistakes

- These nodes don't have a shape of their own. If you don't add a CollisionShape2D inside, nothing will bump into them or touch them. The editor shows a yellow warning next to the node.
- A CharacterBody2D doesn't push a crate just by walking into it. It stops in front of it. If you want it to push, call [[apply_impulse()]] on the crate it hit.
- Don't set the [[position]] of a RigidBody2D yourself in every frame, or you'll be fighting the physics. Push it with [[apply_impulse()]].`,
    gorev: `Everything in this level is like a wall: all of it is StaticBody2D. Fix the types.

- [[make("wall")]] makes a wall, and that one is right.
- [["coin"]]: The player can pass through it, and it lets you know when it's touched.
- [["guard"]]: A guard. It blocks the way, and your code moves it.
- [["crate"]]: A crate. It blocks the way, and physics slides it when it's pushed.

Then make the coin work. [[place_coin()]] should connect the coin's signal to [[_on_coin_touched]]. If the **player** touches the coin, [[gold]] goes up by 1 and the coin is removed with [[queue_free()]]. If the barrel touches it, nothing should happen.`,
    hints: [
      'Ask the two questions for each one: should it block the way, and if so, who moves it?',
      'Connect the signal after adding the coin. Inside the function, check whether it was the player.',
      'At the end of [[place_coin()]], write [[coin.body_entered.connect(_on_coin_touched)]]. In [[_on_coin_touched]], check [[if body == $Player:]] first. Under it, write [[gold += 1]] and [[coin.queue_free()]].',
    ],
    testler: {
      'Duvar yerinde duruyor': 'The wall stays in place',
      'Paranın içinden geçiliyor': 'You can pass through the coin',
      'Muhafızı kodun yürütüyor': 'Your code moves the guard',
      'Sandığı fizik kaydırıyor': 'Physics slides the crate',
      'Oyuncu değince altın 1 olur': 'Gold becomes 1 when the player touches it',
      'Fıçı değince altın artmaz': 'Gold stays the same when the barrel touches it',
      'Alınan para silinir, oyuncu kalır': 'The coin is removed and the player stays',
      'Muhafız değince altın artmaz': 'Gold stays the same when the guard touches it',
      'Dışarıda: 50': 'Outside: 50',
      'İçeride iki tick: 60': 'Two ticks inside: 60',
      'Bir tick sonra çıktı: 55': 'Left after one tick: 55',
      'İkisi bastı, biri indi: açık': 'Two on it, one stepped off: open',
      'İkisi de indi: kapalı': 'Both stepped off: closed',
    },
    ozet: "In Angry Birds, physics moves the birds and the boxes. In Super Mario Bros., the game's code works out every step Mario takes.",
    c: [
      [
        "Code raises the lava, but it doesn't block the way, so the player can fall in. That's why that question comes first.",
        ["Lava doesn't block the way. The function answers at the very first condition.", 'Physics moves the ball.'],
      ],
      [
        '`body_entered` comes once for each time something enters. The player entered twice, so health went from 3 to 1.',
        [
          'When something leaves, `body_exited` comes. No function is connected to it.',
          'The player left and came back in, so the signal came a second time.',
        ],
      ],
    ],
    hg: [
      'Only the player should be able to pick up gold. A rolling barrel picks it up too.',
      'You pushed the barrel with 50, then 30, so its speed should be 80. It only remembers the last push.',
    ],
    h: [
      [
        "The enemy didn't get the coin, but the rolling barrel did. Who should be able to pick up the coin?",
        "Instead of listing who can't take the coin, ask who can. Then the code won't break when you add something new.",
      ],
      [
        'You pushed the rolling barrel from behind once more, and it slowed down. Where did the speed from the first push go?',
        'Each push adds to the speed the barrel already has. `apply_impulse()` on a RigidBody2D works this way too.',
      ],
    ],
    g: [
      [
        "The hot spring is an Area2D. While the player is inside, each `tick()` should give 5 health. Outside, it shouldn't give any.",
        'Change `inside` when the player enters and leaves. `tick` should check it before giving health.',
      ],
      [
        'The door should stay open as long as something is on the floor button. Right now, the player and a crate are both on it, and the door closes when the player steps off. Fix it.',
        "`true` or `false` can't tell you how many things are on the button. What could you store instead?",
      ],
    ],
  });

  D('katman', {
    yazi: {
      '# 3. katmana bakma': "# don't look at layer 3",
      'sana değer: ': 'hits you: ',
      'düşmana değer: ': 'hits the enemy: ',
      'duvar 1. katmanda: ': 'wall is on layer 1: ',
      'hayalet 1. katmana bakıyor: ': 'ghost looks at layer 1: ',
    },
    b: {
      s: 'The enemy shoots at you, but the bullet hits the enemy itself as soon as it leaves the gun! Here are the settings. Why does this happen?',
      o: [
        'The bullet looks at layer 1, and the enemy is on it too',
        "The bullet is slow and can't get away from the enemy",
        "Every bullet hits the first thing it touches, and you can't change that",
      ],
      n: [
        'A fast bullet touches the enemy too as it leaves the gun. Look at the numbers in the settings.',
        "A bullet only sees what's on the layers it looks at. Which layer does it look at?",
      ],
      a: 'In Godot, every node answers two separate questions. **collision_layer**: "Which layer am I on?" **collision_mask**: "Which layers do I look at?" If you put the enemy on a different layer from the player, the bullet can ignore it.',
    },
    nasil: [
      'Layers have numbers. You decide what each number stands for.',
      '[[layer]] says which layer the node is on. The ghost is on layer 3.',
      '[[mask]] says which layers the node looks at. The arrow looks at walls, so it hits them.',
      '[[false]] turns that off. The arrow now goes through ghosts.',
    ],
    k: `Godot has 32 collision layers. Every node has two lists about them:

- **collision_layer**: Where am I?
- **collision_mask**: Who am I looking at?

In the editor, both are in the Inspector as checkboxes, under Collision.

Picture a ghost that goes through walls but can touch the player. Walls are on layer 1, and the player is on layer 2:

~~~
$Ghost.set_collision_mask_value(1, false)
$Ghost.set_collision_mask_value(2, true)
~~~

The first number is the layer, and the second value says whether to look at it. To change the layer the node itself is on, there's [[set_collision_layer_value]].

### One side looking is enough

If the coin looks at the player's layer, it tells you when the player touches it. The player doesn't have to look at the coin's layer. The coin doesn't even need to be on a layer.

### Name your layers

Project Settings has a section called Layer Names. Type "world", "player" and "enemy" there, and you'll see those names on the checkboxes. In code, use a [[const]] instead of a bare number.

### How is this different from a group?

Layers decide whether two nodes notice each other at all. A group tells you what the other one is once you've noticed it.

### A common mistake

[[collision_mask = 3]] doesn't look at layer 3. It looks at layers 1 and 2. In this number, each layer has its own value: the first layer is 1, the second is 2, and the third is 4. To use the layer's number, call [[set_collision_mask_value]].`,
    gorev: `In this level, the enemy, its bullet and the coin look at every layer. The table in the scene shows who looks where. The layers are right, but what they look at is wrong. Fix it in [[_ready()]]:

- [[$EnemyBullet]] shouldn't hit enemies. It should hit the wall and the player.
- [[$Enemy]] should pass through other enemies. The wall and the player should stop it.
- [[$Coin]] should only notice the player.

The layer numbers are ready: [[WORLD]], [[PLAYER]] and [[ENEMY]].`,
    hints: [
      "All three look at every layer. Ask for each one: which layer shouldn't it look at?",
      'How did the ghost in the notes stop looking at a layer? Do the same here.',
      'For the bullet: [[$EnemyBullet.set_collision_mask_value(ENEMY, false)]]. [[$Enemy]] needs the same line. [[$Coin]] needs two lines: one for [[WORLD]] and one for [[ENEMY]].',
    ],
    testler: {
      'Mermi düşmanı vurmuyor': "The bullet doesn't hit the enemy",
      'Mermi oyuncuyu vuruyor': 'The bullet hits the player',
      'Mermi duvara çarpıyor': 'The bullet hits the wall',
      'Düşmanlar birbirinin içinden geçiyor': 'Enemies pass through each other',
      'Duvar düşmanı durduruyor': 'The wall stops the enemy',
      'Oyuncu düşmanı durduruyor': 'The player stops the enemy',
      'Para oyuncuyu fark ediyor': 'The coin notices the player',
      'Para düşmanı fark etmiyor': "The coin doesn't notice the enemy",
      'Para duvarı fark etmiyor': "The coin doesn't notice the wall",
      'Düşman hâlâ kendi katmanında': 'The enemy is still on its own layer',
      'İksir varken düşmana bakmaz': "Doesn't look at enemies with the potion",
      'İksir bitince yine bakar': 'Looks again when the potion wears off',
      'Duvarlardan geçemez': "Can't pass through walls",
      'Duvara bakıyor': 'Looks at the wall',
      'Oyuncuya bakmıyor': "Doesn't look at the player",
      'Düşmana bakıyor': 'Looks at the enemy',
    },
    ozet: "In many games, enemies aren't hurt by each other's bullets. In Doom, some monsters can hit each other, and then they start fighting among themselves!",
    c: [
      [
        "The coin looks at layer 2, and the player is on it. The player doesn't look at the coin, but that isn't needed to pick it up.",
        [
          'The player only looks at layer 1. Which layer is the coin on?',
          "The first line asks whether the coin sees the player. Look at the coin's `mask` list.",
        ],
      ],
      [
        'Layer 1 has the value 1, and layer 2 has the value 2. Together they make 3. Layer 3 has the value 4.',
        [
          "The layers' values go 1, 2, 4. Which of them add up to 3?",
          'If layer 3 were on too, the number would be 1 + 2 + 4 = 7.',
        ],
      ],
    ],
    hg: [
      "The enemy's bullets should hit you, and yours should hit the enemy. Theirs pass right through you.",
      'The ghost should pass through the wall, but it should stay a wall for everyone else. This code takes the wall away for everyone, and the ghost still looks for walls.',
    ],
    h: [
      [
        'Enemy bullets go right through you. Which list should have the player in it?',
        "An enemy's bullet should look at the player, and it was looking at enemies. Your own bullet was already looking at the right place.",
      ],
      [
        'You wanted the ghost to go through walls. Now the player goes through them too. Whose setting should have changed?',
        'If you take the wall off its layer, nobody bumps into it. If only the ghost should pass, change the layers the ghost looks at.',
      ],
    ],
    g: [
      [
        'When the player drinks the ghost potion, they should pass through enemies. When it wears off, they should bump into them again. Enemies are on layer 3, and walls are on layer 1.',
        "It shouldn't look at layer 3 while `on` is true. What does `not on` give you?",
      ],
      [
        'Your bullet should look at walls (layer 1) and enemies (layer 3). Right now, it hits the player on layer 2, which is you.',
        '`collision_mask = 3` turns on two layers: 1 and 2. Use the function that turns on a layer by its number.',
      ],
    ],
  });

  D('akis', {
    yazi: {
      '# düğmeler dünya dururken de çalışsın': '# buttons work while the world is stopped too',
      'puan: ': 'score: ',
      ', rekor: ': ', best: ',
    },
    b: {
      s: 'When the player lost, you paused the game. The "Retry" button works during the pause. The player pressed it and the level opened from the start, but nothing moves! Why?',
      o: [
        "The game is still paused, and reopening the scene doesn't change that",
        "The scene hasn't loaded yet, you need to wait a little",
        "[[reload_current_scene()]] doesn't bring the character back",
      ],
      n: [
        'The level is on the screen, so it has loaded. Which setting did you change when the player lost?',
        'All the nodes are created again, and that includes the character. But something was left on.',
      ],
      a: "[[paused]] doesn't belong to the scene, it belongs to the whole game's tree. Even if you reopen the scene, it stays [[true]]. When you restart, undo **everything** you changed when the player lost.",
    },
    k: `A game is always on some screen: in the menu, in play, or on the lost screen. Before you write any code, draw which one can lead to which:

~~~
MENU → PLAY → LOST
         ↑       │
         └───────┘
~~~

Each arrow is something that happens. The Start button takes you from the menu to the game, running out of health takes you to the lost screen, and the Retry button takes you back to the game.

### Switch in one place

Keep it all in one function: which screen is visible and whether the world is stopped. If a shop had two screens, it would look like this:

~~~
func change_screen(new_screen):
    screen = new_screen
    $Shelf.visible = screen == Screen.SHELF
    $Basket.visible = screen == Screen.BASKET
~~~

[[screen == Screen.SHELF]] is either [[true]] or [[false]], so you can put it straight into [[visible]]. This way, two screens never show at the same time.

### Two ways to restart

- Reset the values yourself: health, score, position. It's fast, but if you forget one, it carries over from the last game.
- [[get_tree().reload_current_scene()]] creates every node in the scene again.

The second one doesn't reset everything either. These stay as they were:

- [[get_tree().paused]].
- Variables in an Autoload. An Autoload is a node that isn't removed when the scene changes. It's where you keep things that should stay, like the best score.
- Anything you saved to a file.

### A common mistake

One more bullet can hit the player after health reaches 0. Ignore damage when the game isn't in play, or the lost screen will open a second time.`,
    gorev: `The game has three screens, but the buttons don't work and nothing happens when you lose. Set up the flow:

- The Start and Retry buttons should start the game. Every time it starts, [[health]] should be 3 and [[score]] should be 0.
- [[$Menu]] should only be visible in the menu, and [[$Lost]] only when you've lost.
- The world should only run during play and stop on the other two screens.
- [[hurt()]] should take one health. When health runs out, the lost screen should come up. It should do nothing outside of play.`,
    hints: [
      'Every switch goes through [[change_screen]]. What should change when you enter a screen?',
      'Visibility and pausing depend on the current screen. Health and score also reset when play starts.',
      'Visibility: [[$Menu.visible = screen == Screen.MENU]]. Pausing: [[get_tree().paused = screen != Screen.PLAY]]. Connect the button in [[_ready()]]: [[$Menu/Start.pressed.connect(change_screen.bind(Screen.PLAY))]]. At the start of [[hurt()]], check whether the game is in play.',
    ],
    testler: {
      'Açılışta menü görünür, dünya durur': 'The menu shows at the start and the world is stopped',
      'Başla düğmesi oyunu başlatır': 'The Start button starts the game',
      'İki vuruşta oyun sürer': 'The game goes on after two hits',
      'Can bitince kaybettin ekranı gelir, dünya durur':
        'When health runs out, the lost screen comes up and the world stops',
      'Yeniden düğmesi her şeyi sıfırlar': 'The Retry button resets everything',
      'Kaybettikten sonra gelen hasar sayılmaz': "Damage after losing doesn't count",
      'Menüdeyken hasar alınmaz': 'No damage in the menu',
      'İki parada oyun sürer': 'The game goes on at two coins',
      'Üçüncü parada kazanırsın': 'You win at the third coin',
      'Dördüncü sayılmaz': "The fourth doesn't count",
    },
    ozet: "In Super Meat Boy, the level restarts in less than a second when you die. There's no waiting, so you try once more.",
    c: [
      [
        "The second game started with the first game's score. `start` only resets health.",
        ['Is there a line that resets the score?', '`start` ran a second time and set health to 3.'],
      ],
      [
        "You can't lose in the menu, so the first switch didn't happen. The same switch worked during play.",
        [
          'On the first call, `screen` is still `"menu"`. The condition stops that switch.',
          'By the last `go("lost")`, the screen was `"play"`, so the condition was false.',
        ],
      ],
    ],
    hg: [
      "Your score should only go up while you're playing. You're still earning points on the game over screen.",
      'Starting over should reset your score and keep your best. Your best is gone, and the score is still there.',
    ],
    h: [
      [
        'You lost, but your score keeps going up. On which screen should it go up?',
        'The score should only go up during play. This condition stays right even if you add a new screen.',
      ],
      [
        'You restarted, and your best score is gone, but the old score is still there. Which one should have stayed?',
        'In a new game, the score goes back to 0 and the best score stays.',
      ],
    ],
    g: [
      [
        'There are 3 coins in the level. When the third one is picked up, `screen` should become `"won"`. After that, coins shouldn\'t count.',
        'First, check whether the game is in play. After counting the coin, ask whether there are 3.',
      ],
      [
        '`next_screen(screen, event)` should follow the arrows: `"start"` takes `"menu"` to `"play"`, `"died"` takes `"play"` to `"lost"`, and `"retry"` takes `"lost"` to `"play"`. Otherwise the screen stays the same.',
        'For each arrow, check both the screen and the event.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
