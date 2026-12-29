/* lessons_enemies.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  /* an engine error shown as the output of a "find the bug" question, needed before the lessons are applied */
  root.DIL.ekle({
    '{0} ile {1} karşılaştırılamaz; ikisi aynı tipte olmalı. int(...) ya da str(...) ile çevir.':
      "You can't compare {0} with {1}. Both must be the same type. Convert one with int(...) or str(...).",
  });

  D('durum', {
    yazi: {
      '# içinde sadece metin olabilen dizi': '# an array that can only hold strings',
      '# seçenekler': '# the options',
      '# "RED", adı': '# "RED", its name',
      'uyandı': 'woke up',
      'vurdu': 'attacked',
    },
    b: {
      s: 'A player sent you a screenshot. The character is jumping, dashing and stunned, all at the same time. How did the code let that happen?',
      o: [
        "The three don't know about each other, so all can be true",
        "Once a variable is true, it can't become false again",
        'The game gets confused when you press three keys at once',
      ],
      n: [
        'A variable made with [[var]] can change as often as you like. The problem is that all three can be true at the same time.',
        "Keys alone can't do this, and there isn't even a key for being stunned. Look at how the three variables are kept.",
      ],
      a: "There are three separate variables and none of them checks the others, so all three can be true at once. Keep a single variable for this: what is the character doing right now? One variable can't hold two things. This is called a state machine.",
    },
    nasil: [
      '[[enum]] is the list of possible states. The light is either red or green.',
      "The current state is kept in a single variable. It can't hold two states at once.",
      '[[match]] looks at the current state. If the light is red, it turns green.',
      'Each state has its own part, and only one of them runs at a time.',
      '[[light]] is really a number. To print its name, read it from the [[keys()]] list.',
    ],
    k: `A state machine keeps what the character is doing right now in a single variable. At any moment, the character is in exactly one state.

Think of a guard who is either patrolling, chasing or attacking. Each state needs different code:

~~~
enum State { PATROL, CHASE, ATTACK }
var state := State.PATROL

func update(delta):
    match state:
        State.PATROL: patrol(delta)
        State.CHASE: chase(delta)
~~~

### enum and match

[[enum]] gives the states names. Behind the scenes each name is a number, and counting starts at 0: [[PATROL]] is 0, [[CHASE]] is 1, [[ATTACK]] is 2. That's why [[print(state)]] prints 0. To see the name, use [[State.keys()[state]]].

[[match]] looks at the current state and only runs the code under it. Even if the state changes along the way, the new state's code doesn't run until the next frame.

### Change the state in one place

Some things need to be done when you enter or leave a state, like starting an animation or resetting a timer. You can gather them in one function:

~~~
func change_state(new_state: State) -> void:
    if new_state == state:
        return
    _exit(state)
    state = new_state
    _enter(new_state)
~~~

The function first checks whether you're already in that state. If not, it does the exit work of the old state, changes the state and does the entry work of the new one. [[_exit]] and [[_enter]] are functions you'd write yourself.

### A common mistake

If you write [[state = State.CHASE]] directly somewhere else, the exit and entry work is skipped that time. The timer carries on from its old value, and the attack ends sooner than expected.

### Before you write code

Answer two questions for every state: which states can you go to from here, and on what condition? For the guard in this lesson, every transition is listed in the task. There's no way out of the dead state.`,
    gorev: `There's a guard at the gate. At any moment it's in one of these four states: [[PATROL]], [[CHASE]], [[ATTACK]], [[DEAD]].

- [[update(distance, delta)]] runs every frame. [[distance]] is how far you are from the guard.
- While patrolling, it should start chasing if you come closer than 200.
- While chasing, it should attack if you come closer than 40, and go back to patrolling if you get farther than 300.
- An attack should last at least 0.5 seconds. When that time is up and you're at 40 or farther, it should chase again.
- [[change_state(new_state)]] should change the state. It adds two strings to the [[journal]] array, first one like [["exit:PATROL"]], then one like [["enter:CHASE"]]. If the guard is already in that state, it should do nothing.
- [[counter]] should hold how many seconds have passed in the current state.
- [[damage(true)]] should kill the guard, and [[damage(false)]] should do nothing. A dead guard can't move to any other state.`,
    hints: [
      'There are two cases where [[change_state]] should do nothing. Which ones? And what should [[counter]] be when a new state begins?',
      'Finish [[change_state]] first: write down the exit, change the state, write down the entry, reset the timer. In [[update]], increase the timer first, then use [[match state:]] to check the rules of that state.',
      '[[State.keys()]] gives you the state names as strings. To leave the attack, two conditions must both be true: the time is up and the player is far enough away.',
    ],
    testler: {
      'Yaklaşınca kovalar': 'Chases when you get close',
      'Çıkış ve giriş sırası': 'Exit comes first, then enter',
      "250'de hâlâ kovalar (histerezis)": 'Still chasing at 250 (hysteresis)',
      "300'ü geçince bırakır": 'Gives up beyond 300',
      'Saldırı en az 0.5 sn sürer': 'An attack lasts at least 0.5 s',
      'Ölümden dönüş yok': 'No coming back from death',
      'Aynı duruma geçiş sessiz': 'Changing to the same state does nothing',
      'Öldürücü olmayan hasar durumu değiştirmez': "Damage that isn't lethal doesn't change the state",
      "200'de daha kovalamaz": "Doesn't chase yet at 200",
      "40'ta saldırmaz, 300'de bırakmaz": "Doesn't attack at 40, doesn't give up at 300",
      "40'tan yakında saldırır, geçişte sayaç sıfırlanır": 'Attacks closer than 40, and the timer resets on the change',
      'Saldırırken savuşturulunca sersemler': 'A parried attack stuns the guard',
      'Kovalarken savuşturma işe yaramaz': 'Parrying does nothing during a chase',
      '1 saniye dolmadan durum değişmez': "The state doesn't change before 1 second is up",
      'Süre dolunca yakındaki oyuncuyu kovalar': 'Chases a nearby player when the time is up',
      '250 uzaktaki oyuncuyu da kovalar': 'Chases a player at 250 too',
      'Süre dolunca oyuncu uzaktaysa devriyeye döner':
        'Goes back to patrolling if the player is far away when the time is up',
      'Sersemken ölebilir': 'Can die while stunned',
      'Üçüncü savuşturma işe yaramaz': 'The third parry does nothing',
      'Kovalarken kaçırınca hak geri gelir': 'Losing the player in a chase resets the count',
      'Sersemlikten devriyeye dönünce de hak geri gelir': 'Going from stunned to patrolling resets the count too',
      'Kırmızıdan yeşile': 'From red to green',
      'Yeşilden sarıya': 'From green to yellow',
      'Başa döner': 'Goes back to the start',
      '0.5 sn: hâlâ açılıyor': '0.5 s: still opening',
      '1 sn: açık': '1 s: open',
      'Kapalı kapı kendi kendine açılmaz': "A closed door doesn't open by itself",
    },
    ozet: 'Walking, jumping and being stunned are each a state. In a turn-based game, whose turn it is is a state too.',
    c: [
      [
        "`enum` values are numbers that start at 0. `B` is second, so it's 1. `D.keys()` gives you its name.",
        [
          '`print(d)` prints the number behind the name, not the name.',
          'Counting starts at 0, so number 1 is `B`, not `A`.',
        ],
      ],
      [
        'On the second call the character is in the air, so the function returns right away. `AIRBORNE` is second in the list, so the last line prints 1.',
        [
          'The first jump set the state to `AIRBORNE`. The second call returns at the first condition.',
          "The jump part is right, but `print(d)` prints the state's number, not its name.",
          '0 means on the ground. The state changed when the character jumped.',
        ],
      ],
      [
        "`match` runs one branch and leaves. Even though the state changes inside it, the new branch wouldn't run until the next frame.",
        [
          "`match` doesn't start over because the state changed. The attack branch doesn't run in this call.",
          'The last line of the first branch sets the state to `ATTACK`, and its number is 1.',
          'The state starts as `SLEEP`, so `match` goes into that branch.',
        ],
      ],
    ],
    hg: [
      "Switching to running should count as one entry, and none if it's already running. Right now it doesn't count at all.",
      'A dead enemy should stay dead. This one took the final hit and only ended up stunned.',
      "The character is running, so its speed should be 300. The code gives an error when it checks the character's state.",
    ],
    h: [
      [
        'The code asks for the `RUN` state, but the entry count stays at 0. When does the function return early?',
        "The condition was backwards. You should return if you're already in that state, and make the change if a different one is asked for.",
      ],
      [
        'The enemy should die, but it ends up stunned. Does the function check the state being asked for, or the current one?',
        'The rule should be "a dead enemy can\'t change state", so you check the current state. The old code made dying forbidden, and the enemy was immortal.',
      ],
      [
        'Does `d` hold a string or a number?',
        "An `enum` value is a number, and `d` is 1 here. You can't compare it with a string, so write the state as `D.RUN`.",
      ],
    ],
    g: [
      [
        'Get the traffic light working. Each call to `move_forward()` should switch to the next light: red → green → yellow → red.',
        'Look at the current color and pick the next one from that. There should only be one change per call.',
      ],
      [
        'The door takes 1 second to open. In `update(delta)`, if the state is `OPENING`, `counter` should go up, and when it reaches 1.0 or more the state should become `OPEN`. In the other states it should do nothing.',
        "The timer shouldn't go up for a closed door either. Check the state first.",
      ],
      [
        "The keys shouldn't work while the character is stunned (`STUNNED`) or dead (`DEAD`). In every other state, `input_enabled(d)` should return `true`.",
        'There are two states where the keys are off. To get `true`, you must be in neither of them.',
      ],
    ],
    zor: {
      title: 'Parry',
      gorev: `The player can now parry the guard's sword. A parried guard gets stunned.

- Add [[STUNNED]] to the [[State]] list. When the player parries, the game calls your [[parry()]] function.
- A parry should only work in the [[ATTACK]] state. The guard then goes into the [[STUNNED]] state.
- The guard should stay stunned for **1 second**. Whatever the player does during that time, its state shouldn't change. Lethal damage should still kill it.
- When the time is up, it should chase if the player is closer than 300, and go back to patrolling if not.
- The player shouldn't be able to keep the guard stunned forever. After **two** stuns, parrying should stop working. When the guard goes back to patrolling, the count resets.`,
      hints: [
        "You don't need a new timer for how long the guard stays stunned. What measures the length of the attack?",
        "Count the stuns in a separate variable. Every state change goes through one function, so that's a good place to reset it.",
        'The guard can go back to patrolling from two different states. Does the count reset in both cases?',
      ],
      ozet: "In Sekiro, blocking a sword at just the right moment breaks the enemy's posture. Many games limit how often you can stun the same enemy in a row, or one move would win every fight.",
    },
  });

  D('dusman', {
    yazi: {
      '# ters dön': '# turn around',
      '# d: düşmanın bilgileri, bir sözlük': "# d: the enemy's data, a dictionary",
      '# nerede': '# where it is',
      '# evi nerede': '# where its home is',
      '# sağa yürü': '# walk right',
      '# -1, yani sol taraf': '# -1, so the left side',
      '"hazirlik"': '"windup"',
      '"dinlen"': '"rest"',
    },
    b: {
      s: "The enemy was walking between 96 px right and 96 px left of its home. It chased you a long way, then lost you. Now it's jittering left and right on the spot. Why?",
      o: [
        "It's still out of bounds, so it turns every frame",
        'It keeps seeing you and losing you again',
        '96 px is too small an area to walk in',
      ],
      n: [
        'That can cause jitter too, but this enemy lost you a while ago. And this code never looks at the player.',
        "It walked in the same area just fine a moment ago. What changed is that it's now outside that area.",
      ],
      a: "After turning, it takes one step toward home. But it's still out of bounds, so it turns again on the next frame. Don't flip the direction, check which side it's on. If it went out on the right, it should go left, and if it went out on the left, it should go right.",
    },
    k: `In this lesson you'll run an enemy with a state machine. The enemy is always in exactly one state, and that state's code decides what it does.

The enemy has four states:

- **PATROL:** It walks between 96 px right and 96 px left of where it started.
- **CHASE:** It runs at you when it sees you. To be seen, you have to be closer than 160 px and on the same floor. It gives up if you get farther than 220 px or move to another floor.
- **ATTACK:** When it gets very close, it stops and attacks.
- **RETURN:** After losing you, it walks back to where it started and then patrols again.

### The code for one state

The example below has a different enemy, a sleeping bat. When the player comes near, it wakes up and flies upward.

~~~
match d["state"]:
    State.SLEEP:
        if player_near:
            d["state"] = State.FLY
    State.FLY:
        d["velocity"] = Vector2(0, -40)
~~~

While the bat sleeps, it only checks whether the player is near. If so, its state changes, and the flying code starts running on the next frame. [[match]] runs a single branch per frame, so the two states never mess up each other's speed.

### The enemy's data

The scene keeps a dictionary called [[d]] for each enemy. It holds [["position"]], [["velocity"]], [["state"]], [["start"]], [["time"]] and [["direction"]]. [["start"]] is the place where the enemy started.

Every frame, the scene calls [[update_enemy(d, player, delta)]]. You change the velocity and the state, and the scene moves the enemy. You'll see the name of its state above its head.

### Which side?

Subtract the enemy's position from the target's position, and the sign of the difference tells you the direction. If it's positive, the target is on the right. If it's negative, it's on the left. [[sign()]] gives you that sign. When you check the distance, you need to drop the sign with [[abs()]]. Otherwise a player on the left counts as close, no matter how far away they are.

### A common mistake

Reset [["time"]] every time the enemy starts an attack. If the old time is still there, the second attack ends immediately.

In Godot, an enemy usually has its own scene and its own code. You'll see that later on. The states work the same way there.`,
    d: `**A sign before the attack:** If you want the player to be able to tell what the enemy is about to do, put a windup state before the attack. Its eyes could flash, or it could pull back a little.

**Why does an enemy jitter?** Say it sees as far as 100 and the player stands right on that line. The enemy starts chasing, stops, and starts again. Let it start the chase closer than 100 and give up at 140. This is called hysteresis. In the code below, the player is at a distance of 120 three times. The enemy isn't chasing the first and the last time. The time in between it's already chasing, so it keeps going.

**Change the state in one place:** If every state change goes through one function like [[change_state(new_state)]], you can put a [[print]] in it and follow what the enemy does step by step.`,
    steps: [
      {
        baslik: 'Patrol',
        gorev: `Walking and jumping are ready, so leave them alone.

The enemy should walk back and forth between 96 px right and 96 px left of where it started. In [[update_enemy]], set up [[match d["state"]:]] and write only the [[PATROL]] part for now.

When it goes past a limit, [[d["direction"]]] should flip, and [[d["velocity"]]] should follow it.

The tests look for these names: [[enum State { PATROL, CHASE, ATTACK, RETURN }]], [[const PATROL_DISTANCE = 96.0]], [[const PATROL_SPEED = 60.0]], [[func update_enemy(d: Dictionary, player: Vector2, delta: float)]].`,
        hints: [
          'The enemy\'s position is [[d["position"].x]], and the place it started is [[d["start"].x]].',
          'For the right limit: [[if d["position"].x > d["start"].x + PATROL_DISTANCE: d["direction"] = -1]]. For the left limit: [[elif ... < d["start"].x - PATROL_DISTANCE: d["direction"] = 1]].',
          'Check the limits first, then set the velocity. That way the enemy turns right away.',
        ],
      },
      {
        baslik: 'Sight and chase',
        gorev: `The enemy should chase you when it sees you. To be seen, you have to be closer than [[SIGHT_RANGE]] horizontally and closer than 48 px vertically.

When it sees you, it should switch to [[CHASE]] and run toward you. If you get farther than [[LOSE_RANGE]] horizontally or move to another floor, it should give up and go back to patrolling for now.

If the two distances were the same, the enemy would keep starting and stopping right at the limit.

The tests look for these names: [[const SIGHT_RANGE = 160.0]], [[const LOSE_RANGE = 220.0]], [[const CHASE_SPEED = 130.0]].`,
        hints: [
          "[[abs(difference.y) < 48]] tells you that you're both on the same floor. The enemy shouldn't see a player on the floor above.",
          'In the PATROL part: [[if can_see: d["state"] = State.CHASE]]. Keep the old patrol code under [[else:]].',
          'In the CHASE part, the condition for giving up is different: [[var is_lost = abs(difference.x) > LOSE_RANGE or abs(difference.y) >= 48]]. Then [[if is_lost: ... else: d["velocity"] = Vector2(sign(difference.x) * CHASE_SPEED, 0)]]',
        ],
      },
      {
        baslik: 'Attack',
        gorev: `If the enemy gets closer than 28 px horizontally during a chase, it should switch to [[ATTACK]] and stop. It should wait 0.6 seconds, then chase again.

Count the time in [[d["time"]]]. Remember to reset it at the start of every attack.

The tests look for these names: [[const ATTACK_RANGE = 28.0]], [[const ATTACK_TIME = 0.6]].`,
        hints: [
          'Add one more condition between the [[if/else]] in the CHASE part: [[elif abs(difference.x) < ATTACK_RANGE:]]',
          'Add a new part to the [[match]]: [[State.ATTACK:]]',
          'Set the velocity to 0 there and increase the time. When it reaches [[ATTACK_TIME]], go back to [[CHASE]].',
        ],
      },
      {
        baslik: 'Going back',
        gorev: `When the enemy loses you, it shouldn't start patrolling on the spot. It should first walk back to where it started, in the [[RETURN]] state. When it's closer than 4 px, it should switch to patrolling.

If it sees you again on the way back, it should chase you again.

The tests look for these names: [[const RETURN_SPEED = 80.0]].`,
        hints: [
          'The direction home: [[sign(d["start"].x - d["position"].x)]].',
          'Has it reached home? [[abs(d["position"].x - d["start"].x) < 4]].',
          "The RETURN part has three pieces: chase if it sees you, patrol if it's home, walk otherwise. [[if / elif / else]] is enough.",
        ],
      },
    ],
    testler: {
      'Devriyede direction yönünde 60 hızla gider': 'On patrol, moves at speed 60 in the direction it faces',
      'Sola giderken yarı yolda dönmez': "Doesn't turn halfway while going left",
      'Sağ sınırı geçince geri döner': 'Turns back past the right limit',
      'Sol sınırı geçince sağa döner': 'Turns right past the left limit',
      'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur':
        'Walking: moves at SPEED when you press left or right, stops when you let go',
      'Yerçekimi: havadan bırakılınca yere iner': 'Gravity: lands when dropped from the air',
      'Zıplama: yerdeyken "jump" ile zıplar ve geri iner':
        'Jumping: jumps from the ground with "jump" and comes back down',
      'Oyuncu 100 px sağdaysa kovalar': 'Chases a player 100 px to the right',
      'Farklı kattaki oyuncuyu görmez': "Doesn't see a player on another floor",
      'Oyuncu uzaklaşınca kovalamayı bırakır': 'Gives up when the player gets far away',
      '200 px uzaktayken hâlâ kovalar, 225 px olunca bırakır': 'Still chasing at 200 px, gives up at 225 px',
      'Başka kata geçince kovalamayı bırakır': 'Gives up when you move to another floor',
      'Yakında saldırır, süre dolunca tekrar kovalar': 'Attacks up close, chases again when the time is up',
      'Saldırıya her girişte 0,6 saniyeyi baştan sayar': 'Counts the 0.6 seconds from the start for every attack',
      'Dönerken seni görürse yine kovalar': 'Chases again if it sees you on the way back',
      'Oyuncu kaçınca başlangıca döner': 'Goes back to its start when the player escapes',
      'Başlangıca varınca devriyeye başlar': 'Starts patrolling when it reaches its start',
      'Seni kaybedince aramaya başlar': 'Starts searching when it loses you',
      'Son gördüğü yere gider, orada durur': 'Goes to where it last saw you and stops there',
      'Sol tarafta kaybedince sola gider': 'Goes left if it lost you on the left',
      'Vardıktan sonra 1 saniye bekler': 'Waits 1 second after it gets there',
      'Ararken görürse yeniden kovalar': 'Chases again if it sees you while searching',
      'İkinci aramada da baştan bekler': 'Waits the full time in the second search too',
      'Aramadan sonra evine varır': 'Gets home after the search',
    },
    ozet: 'Phases 1, 2 and 3 of a boss fight are states too.',
    c: [
      [
        'This code makes one change per call at most. `CHASE` is second, so its number is 1.',
        [
          '`elif` is skipped when the first condition is true. It takes one more frame to get to the attack.',
          '20 is less than 100, so the enemy leaves the patrol.',
        ],
      ],
      [
        'It reaches 100 on the first frame and its direction flips. Then it goes to 90 and 80. A patrol that turns around at a cliff edge walks like this too.',
        [
          "At 100 the direction becomes -1, so the enemy doesn't keep going right.",
          "100 is where it turns around. It doesn't stop there, it walks back.",
          '90 is its position on the second frame. The loop runs three times.',
        ],
      ],
      [
        "`sign` only gives you the sign. If the player is on the left it's -1. If the enemy is right on top of the player it's 0, and the enemy stands still.",
        [
          "-20 is the difference. `sign` only keeps the fact that it's negative.",
          '30 is less than 50. The target is on the left, so the sign is negative.',
          'When the two positions are the same, the difference is 0. `sign(0)` is 0 too.',
        ],
      ],
    ],
    hg: [
      "The enemy should chase you. You're on its right, but it goes left.",
      "The enemy should only see you if you're close both horizontally and vertically. You're far below, but it still sees you.",
      "The enemy should notice you within 160 pixels. You're 800 pixels to its left, and it noticed you.",
    ],
    h: [
      [
        'The player is at 300 and the enemy is at 100. Which way should the enemy go, and in what order is the difference taken?',
        'To find a direction, you subtract your own position from the target. 300 - 100 is positive, so the enemy goes right.',
      ],
      [
        'The first player is 300 pixels down, on the floor below, and the enemy still sees them. How many of the conditions have to be true?',
        'With `or`, being close horizontally was enough, so the enemy saw a player on the floor below. `and` needs both: close by and on the same floor.',
      ],
      [
        'On the first line, the player is 800 pixels to the left. What does the subtraction give you?',
        'If the player is on the left, the difference is negative, and -800 is less than 160 too. `abs` drops the sign and leaves the distance.',
      ],
    ],
    g: [
      [
        'The enemy should pick its next state. In `next_state(state, distance)`: from `"patrol"`, a distance below 160 gives `"chase"`. From `"chase"`, a distance below 28 gives `"attack"`, and 160 or more gives `"patrol"`. If none of these apply, the state stays the same.',
        'The same distance can give a different result in each state. Check the state first, then the distance.',
      ],
      [
        "The enemy shouldn't see behind itself. `direction` is the way it faces, 1 for right and -1 for left. `is_in_front(direction, my_x, player_x)` should return `true` if the player is on that side.",
        'The code is right for an enemy that always faces right. When it faces left, what should the sign of the difference be?',
      ],
      [
        'A fair enemy warns you before it strikes. `phase(duration)` should look at the time since the attack began: `"windup"` before 0.4, `"strike"` before 0.6, `"rest"` before 1.0, and `"finished"` after that.',
        'Start with the smallest limit and work your way up. At exactly 0.4, the windup should be over.',
      ],
    ],
    zor: {
      title: 'Last seen here',
      gorev: `When the enemy loses sight of you, it heads home right away. Turning one corner is enough to get rid of it. Make it search for you.

- Add [[SEARCH]] to the [[State]] list. An enemy that loses you during a chase should switch to this state.
- It should run to the place where it **last saw you**, at [[CHASE_SPEED]]. When it's closer than 4 px horizontally, it should stop.
- It should wait there for **1 second**, then switch to [[RETURN]]. The time starts when it gets there.
- If it sees you while searching or waiting, it should chase you again.

You can add your own keys to the [[d]] dictionary. Each enemy has its own.`,
      hints: [
        'On the frame where the enemy loses you, it no longer knows where you are. When should it write that down?',
        "Searching has two parts: run first, then wait. The distance to that place tells you which part it's in.",
        '[[d["time"]]] holds the time. If it also goes up while running, when does the enemy give up?',
      ],
      ozet: "In Metal Gear Solid, guards who lose you don't go straight back to work. They search for a while, then return to their posts. You stay in your hiding place and wait for that time to run out.",
    },
  });

  const LUNGE = `This enemy lunges at you the moment it sees you. Play a few rounds first.

Then add a state in between:

- When it sees the player in the [[WAIT]] state, it should go to [[WARN]] instead of [[LUNGE]], and [[d["warning"]]] should become [[true]].
- In the [[WARN]] state, it should wait for [[WARN_TIME]] seconds. When the time is up, [[LUNGE]] should start and the warning should turn off.`;
  D('uyari', {
    b: {
      s: 'A wolf pauses for 0.2 seconds before it lunges. A player reacts to what they see in about 0.25 seconds. What do players say about this wolf?',
      o: [
        "It's unfair, there's no time to dodge",
        "It's hard but fair, it warns you first",
        "It's too easy, I always dodge",
      ],
      n: [
        "There is a warning, but 0.2 seconds is shorter than a 0.25 second reaction. It's over before the player can move.",
        'To dodge, they have to react first. By then, the wolf has already lunged.',
      ],
      a: "There's a warning, but it ends before the player can move a finger. To them, the wolf lunged out of nowhere. In this lesson you'll choose the length of the warning to fit the player's reaction.",
    },
    k: `A warning, or telegraph, is how an enemy shows that it's about to attack. The player sees it and tries to dodge.

The enemy in this lesson lunges at you the moment it sees you. You'll add a warning state in between. In this state the enemy waits before it lunges, and an exclamation mark appears above it.

### Turning the warning on and off

The enemy's dictionary has a new key for this. Set [[d["warning"]]] to [[true]] and the exclamation mark appears. Set it to [[false]] and it disappears. If you forget to turn it off, the mark stays there during the lunge and the rest too, and it tells the player nothing.

### How long has it been in this state?

[[d["time"]]] goes up every frame. If you reset it when a state begins, it measures the time spent in that state. The enemy's rest state works like this:

~~~
State.REST:
    if d["time"] >= 0.8:
        d["state"] = State.WAIT
~~~

The time is reset when the lunge ends, and after 0.8 seconds the enemy goes back to waiting.

### How long should the warning be?

The player has to notice the warning first, then reach a safe spot. The lunging enemy also needs a moment to arrive, so the player has a little more time than the warning itself. If the warning is too short, they can't get away. If it's too long, the enemy looks frozen.

### Try it

Use the "No warning" and "Warning" buttons to play the same enemy both ways. Its damage, speed and range are the same, and you only have one health. When you got hit, had you seen what was coming?`,
    gorev: LUNGE,
    steps: [
      {
        baslik: 'Give a sign',
        gorev: LUNGE,
        hints: [
          '[[WARN]] is already in the [[State]] list, but no line uses it.',
          'Add [[State.WARN:]] to the [[match]]. Look at how the [[LUNGE]] part handles time. Yours will look similar.',
          'Write three lines under [[if d["time"] >= WARN_TIME:]]: [[d["time"] = 0.0]], [[d["state"] = State.LUNGE]], [[d["warning"] = false]].',
        ],
      },
      {
        baslik: 'Set its length',
        gorev: `A 0.2 second warning is too short. The player sees it but can't get away. Find a good [[WARN_TIME]] with the slider, then write it in your code.

- A player who sees the warning and jumps **0.5 seconds** later should escape.
- A player who doesn't move should still get hit.
- The warning shouldn't be longer than 1.2 seconds, so the enemy doesn't look frozen.
- Keep the character's numbers and the enemy's lunge speed the same. After a lunge, the enemy should still rest for at least half a second.

We picked these two times for this lesson. In your own game, you'd find them by playing.`,
        hints: [
          'Drag the slider to both ends and play. At which end did you get annoyed, and at which end did you get bored?',
          'The enemy reaches you 0.25 seconds after it lunges. How long must the warning be at least to make up 0.5 seconds?',
          "If the warning is too short, the player can't escape. If it's too long, they get bored. Move from both ends toward the middle in small steps.",
        ],
      },
    ],
    testler: {
      '0,5 saniyede tepki veren kurtuluyor': 'A player who reacts in 0.5 seconds escapes',
      'Kıpırdamayan vuruluyor': "A player who doesn't move gets hit",
      'Menzilin ucundan atılınca da yetişiyor': 'It still reaches you from the edge of its range',
      'Atılma hızı aynı': 'The lunge speed is the same',
      'Karakter aynı': 'The character is the same',
      'Atıldıktan sonra dinleniyor': 'It rests after a lunge',
      'Uyarı en çok 1,2 saniye': 'The warning lasts 1.2 seconds at most',
      'Atılmadan önce uyarıyor': 'It warns before it lunges',
      'Uyarı WARN_TIME kadar sürüyor': 'The warning lasts as long as WARN_TIME',
      'Atılınca uyarı kapanıyor': 'The warning turns off when it lunges',
      'Kıpırdamayan oyuncu yine vuruluyor': "A player who doesn't move still gets hit",
      'Yakındaki oyuncuya iki kez uyarıp iki kez atılıyor': 'Warns twice and lunges twice at a nearby player',
      'Uzaklaşana ikinci kez atılmıyor': "Doesn't lunge again at a player who moved away",
      'Arkaya geçen oyuncuya dönüyor': 'Turns toward a player who got behind it',
      'İkinci uyarı daha kısa': 'The second warning is shorter',
      'İkinciden sonra dinleniyor, sonra baştan başlıyor': 'Rests after the second one, then starts over',
      'İkisinden de kurtulmak mümkün': "It's possible to escape both",
      'İlkinden sonra duran oyuncu vuruluyor': 'A player who stops after the first one gets hit',
    },
    mesaj: {
      'Uyarı {0} saniye sürdü, oyuncu zıplayamadan vuruldu.':
        'The warning lasted {0} seconds, and the player got hit before they could jump.',
      'Duran oyuncuya bir şey olmuyor.': 'Nothing happens to a player who stands still.',
      'LUNGE_RANGE {0} olunca düşman çok uzaktan atılıyor ve oyuncuya yetişemiyor.':
        "With LUNGE_RANGE at {0}, the enemy lunges from too far away and can't reach the player.",
      'LUNGE_SPEED {0} olmuş. Bu adımda sadece uyarının süresini değiştir, hız 480 kalsın.':
        'LUNGE_SPEED is now {0}. In this step, only change the length of the warning and keep the speed at 480.',
      '{0} olmuş. Karakteri değiştirme, {1} kalsın. Oyuncuya zamanı uyarı versin.':
        'This changed: {0}. Leave the character alone and keep it at {1}. The warning is what should give the player time.',
      'Düşman {0} saniye sonra yeniden saldırıyor. Oyuncuya karşılık verecek zaman kalmıyor.':
        'The enemy attacks again after {0} seconds. The player has no time to strike back.',
      'Uyarı {0} saniye sürüyor.': 'The warning lasts {0} seconds.',
      'Ünlem hiç çıkmadı: d["warning"] true olmadı.':
        'The exclamation mark never appeared: d["warning"] didn\'t become true.',
      'Düşman uyardı ama hiç atılmadı.': 'The enemy gave a warning but never lunged.',
      'Düşman uyarırken üstüne yürüyor. Dursun ya da geri çekilsin.':
        'The enemy walks toward you during the warning. It should stand still or pull back.',
      'Uyarı ile atılma arasında hiç süre yok.': "There's no time between the warning and the lunge.",
      'WARN_TIME {0} iken uyarı {1} saniye sürdü.': 'With WARN_TIME at {0}, the warning lasted {1} seconds.',
      'Düşman atıldıktan sonra da ünlem duruyor.': 'The exclamation mark is still there after the enemy lunges.',
      'Düşman artık duran oyuncuya bile vuramıyor.': "The enemy can't even hit a player who stands still anymore.",
      'Oyuncu yakındaydı ama düşman tek kez atılıp dinlendi.':
        'The player was close, but the enemy lunged once and then rested.',
      'İkinci atılmadan önce ünlem çıkmadı.': 'No exclamation mark appeared before the second lunge.',
      'Düşman atılırken ünlem hâlâ duruyor.': 'The exclamation mark is still there during the lunge.',
      'İkinci uyarı iki atılmanın arasında olmalı.': 'The second warning should come between the two lunges.',
      'Oyuncu 400 pikselden uzağa kaçtı, düşman yine de saldırıya devam etti.':
        'The player got more than 400 pixels away, but the enemy kept attacking.',
      'Oyuncu arkaya geçti, ikinci atılma gelmedi.':
        'The player got behind the enemy, and the second lunge never came.',
      'Oyuncu düşmanın soluna geçti ama ikinci atılma yine sağa oldu.':
        "The player moved to the enemy's left, but the second lunge still went right.",
      'İkinci uyarı yok.': "There's no second warning.",
      'İlk uyarı {0}, ikincisi {1} saniye sürdü.': 'The first warning lasted {0} seconds and the second one {1}.',
      'Dinlendikten sonra düşman yine iki kez uyarmalıydı. 7 saniyede {0} uyarı geldi.':
        'After resting, the enemy should warn twice again. There were {0} warnings in 7 seconds.',
      'İkinci atılmadan {0} saniye sonra yeniden uyardı.': 'It gave a new warning {0} seconds after the second lunge.',
      'Yeni saldırının ilk uyarısı yine kısa sürdü.': 'The first warning of the new attack was short again.',
      'Oyuncu ilkinden kurtuldu ama ikincide 0,3 ile 0,6 saniye arasında ne zaman zıplarsa zıplasın kurtulması çok zor. İkinci uyarı kısa kalıyor.':
        "The player escaped the first lunge. But on the second one, whenever they jump between 0.3 and 0.6 seconds, it's very hard to escape. The second warning is too short.",
      'İlk uyarıdan 0,5 saniye sonra zıplayan oyuncu ilk atılmada vuruldu.':
        'A player who jumped 0.5 seconds after the first warning got hit by the first lunge.',
      'Oyuncu ilk atılmanın üstünden zıpladı, sonra durdu. İkinci atılma ona hiç değmedi.':
        'The player jumped over the first lunge, then stopped. The second lunge never touched them.',
      'update_enemy fonksiyonu duruyor olmalı.': 'The function update_enemy must still be there.',
    },
    ozet: 'In Dark Souls, a boss raises its sword and holds it for a moment. Players beat bosses by learning those moments.',
    ayar: ['Warning time'],
    yan: ['No warning', 'Warning'],
    c: [
      [
        "The first one adds up to 0.45 seconds, which isn't enough for a 0.5 second reaction. The second one has 0.65 seconds, and that's enough.",
        [
          "Even with 0.25 added, 0.2 only makes 0.45. That's less than half a second.",
          'If you only look at the warning, 0.4 seems too short. The code adds another 0.25 to it.',
        ],
      ],
    ],
    hg: ["The enemy should warn you for half a second, then strike. Time's up, but the warning never ends."],
    h: [
      [
        '`warn` is called six times. What is `time` after each call?',
        'The time has to add up. With `=` it was set to 0.1 again each time. With `+=` the times are added together.',
      ],
    ],
    g: [
      [
        'The enemy should warn first, then lunge. `enemy_action(time, warn)` should return `"warn"` if `time` is less than `warn`, and `"lunge"` if not.',
        'When the time is exactly `warn`, the warning is over. What does your comparison say at that moment?',
      ],
    ],
    s: {
      s: 'A boss\'s eye flashes for 0.3 seconds before it strikes. The player needs 0.25 seconds to notice and 0.2 seconds to dodge. Testers say "I see it, but I can\'t dodge in time." What do you do?',
      o: [
        'Make the warning 0.5 seconds',
        'Make the eye brighter',
        'Cut the damage of the strike in half',
        'Make the boss wait 2 seconds after the strike',
      ],
      n: [
        "They already see it. What they don't have is time.",
        "It hurts less, but they still can't dodge.",
        "That gives them a chance to strike back. There's still not enough time to dodge.",
      ],
      a: "Noticing and dodging take 0.45 seconds in total. A 0.3 second warning isn't enough for that, while 0.5 seconds leaves a little room.",
    },
    kav: {
      ne: "Showing what's coming before an attack. That way, a player who gets hit knows what they missed.",
      ara: 'When you lose to a boss, ask yourself: what did I see before the attack? If there was a sign, did it last long enough to dodge?',
    },
    bedel: {
      kim: [
        [
          'The one with fast reactions',
          'Half a second feels long to them. You could put the same enemy with a shorter warning near the end of the game.',
        ],
        [
          'The one who loves horror games',
          'The exclamation mark kills the tension. In a horror game, the warning can be a shadow or a sound.',
        ],
        [
          'The one with a small screen',
          "They might not see the exclamation mark. If the enemy's pose changes too, they won't miss the warning.",
        ],
      ],
      feda: 'You gave up the scare of an enemy that attacks out of nowhere.',
    },
    tasarim: {
      fikir: `The enemy is just as strong, but now it's fairer. Without a warning, a player who gets hit mostly blames the game. With one, they can say "I jumped too early" and try again.

This is called a **telegraph**. If you want a harder enemy, try making the warning a little shorter first. If you remove it completely, the player has nothing to react to.`,
      kaynak: [
        [
          'Mike Stout, "Enemy Attacks and Telegraphing"',
          'https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing',
        ],
        ['The Level Design Book, "Enemy design"', 'https://book.leveldesignbook.com/process/combat/enemy'],
      ],
    },
    zor: {
      title: 'The enemy that lunges twice',
      gorev: `Players jump over the first lunge and relax. Make the enemy lunge **twice**.

- When the first lunge ends and the player is within [[LUNGE_RANGE]], the enemy shouldn't rest. It should warn again right away and lunge again. If the player is farther away, it should rest.
- The second lunge should go toward the player's new position. If the player got behind the enemy, it should turn around.
- The second warning should be at least **0.1 seconds** shorter than the first. The exclamation mark should be off during a lunge.
- After the second lunge, the enemy should rest for at least half a second. Then it all starts over.
- A player who jumps 0.5 seconds after the first warning should escape the first lunge. If they stop there, the second one should hit them. If they jump again at some point between 0.3 and 0.6 seconds after the second warning, they should be able to escape that one too.

Keep the speed, the range and the character's numbers the same. You choose the length of both warnings. The first one should still be stored in [[WARN_TIME]] and last 1.2 seconds at most.`,
      hints: [
        "The enemy has to know which lunge it's on. You can add your own key to the [[d]] dictionary.",
        'When a lunge ends, there are two ways to go: another warning or a rest. Check both the count and the distance to decide.',
        'If the second warning is too short, nobody can escape. Landing after the first jump takes time too. Make it a bit longer, then adjust the first one to match.',
      ],
      ozet: 'In Dark Souls, many bosses do their second swing at a slightly different speed. A player who dodges the first one and attacks right away gets hit by the second.',
    },
  });

  const HARDER = `In this room, 20 out of 24 bots make it through. Without touching the slime's code, **make the same slime harder** by placing only blocks and platforms.

- At most 12 bots should make it.
- But at least 4 bots should make it.`;
  D('aynidusman', {
    b: {
      s: 'Can you make a slime twice as hard without touching its code, just by placing blocks in the room?',
      o: ['Yes, lowering the ceiling is enough', 'No, you have to make it faster', 'No, you need a second slime'],
      n: [
        "Speed makes it harder too, but it's not the only way. How does the player get past this slime?",
        'One slime is enough. Think about what the player needs to get past it.',
      ],
      a: "The player gets past the slime by jumping. Lower the ceiling and they can't jump high enough, so the same slime becomes harder to pass.",
    },
    k: `How hard an enemy is also depends on where it stands. An enemy in a narrow passage leaves the player few options, while the same enemy is easier to pass in an open area.

In this lesson the slime's code never changes. You'll only change the room. The slime runs on the code from the Enemy AI lesson.

### The bots

While you build the room, 24 bots play it. They all run right, and they jump when they reach a wall, a gap or the slime. Some jump early and some jump late. They also hold the key for different lengths of time, some short and some long.

The number of bots that make it shows how much the room forgives bad timing. Bots don't think like real players, so this number can't tell you whether the room is fun. You find that out by playing it yourself.

### What to look at

Change one piece in the room, then check the number again. If you change two things at once, you can't tell which one made the difference.

When you play it yourself, look for answers to these questions too:

- How early do you see the slime?
- Is there enough room to jump?
- Can you choose where you land?`,
    gorev: HARDER,
    steps: [
      {
        baslik: 'Make it harder',
        gorev: HARDER,
        hints: [
          'How do the bots get past the slime? What would make that harder?',
          'A low ceiling cuts a jump short.',
          'Put the blocks that shorten the jump above the slime. The lower you place them, the harder it gets, but a few bots should still make it.',
        ],
      },
      {
        baslik: 'Make it easier',
        gorev: `Now do the opposite. It's the same slime with the same code, but the room should **help the player**.

- At least 23 bots should make it.
- The slime should still be in the way. Someone who runs without looking should get hit.`,
        hints: [
          "Removing the ceiling isn't enough, because only 20 bots made it through the empty room. What else can you give the player?",
          "The slime can't reach a player who's up high.",
          'Build a path that goes over the slime. Someone who runs without looking should still stay on the ground.',
        ],
      },
    ],
    testler: {
      'Odada tek slime var, başka tehlike yok': "There's one slime in the room and no other danger",
      'En az 23 bot geçiyor': 'At least 23 bots make it',
      "Slime'a aldırmadan koşan vuruluyor": 'Someone who ignores the slime gets hit',
      'En çok 12 bot geçiyor': 'At most 12 bots make it',
      'En az 4 bot geçiyor': 'At least 4 bots make it',
      'Botları slime zorluyor, duvar değil': 'The slime is what stops the bots, not a wall',
      'Isınma: en az 23 bot geçiyor': 'Warm-up: at least 23 bots make it',
      'Orta: 13 ile 16 bot geçiyor': 'Medium: 13 to 16 bots make it',
      'Zor: 4 ile 7 bot geçiyor': 'Hard: 4 to 7 bots make it',
      'Orta, Isınma odasından tek parça farklı': 'Medium is one piece different from Warm-up',
      'Zor, Orta odasından tek parça farklı': 'Hard is one piece different from Medium',
      'Slime, başlangıç ve çıkış aynı yerde': 'The slime, the start and the exit are in the same place',
      'Tek slime, başka tehlike yok': 'One slime, no other danger',
      'Botlar yolda takılmıyor': "The bots don't get stuck on the way",
    },
    mesaj: {
      'Isınma': 'Warm-up',
      'Orta': 'Medium',
      'Zor': 'Hard',
      'Başlangıç': 'Start',
      'Çıkış': 'Exit',
      'Odada {0} slime var.': 'Number of slimes in the room: {0}. There should be one.',
      'Bu derste diken yok. Zorluğu odanın şekli versin.':
        'There are no spikes in this lesson. Let the shape of the room make it hard.',
      '{0} bot geçti, {1} bot vuruldu.': 'Bots that made it: {0}. Bots that got hit: {1}.',
      '{0} bot geçti, {1} bot vuruldu, {2} bot yolda takıldı.':
        'Bots that made it: {0}. Bots that got hit: {1}. Bots that got stuck: {2}.',
      'Slime yolun üstünde değil, hiç bakmadan koşan bile geçiyor.':
        "The slime isn't in the way. Even someone who runs without looking gets through.",
      '{0} bot geçti.': 'Bots that made it: {0}.',
      'Sadece {0} bot geçti.': 'Bots that made it: only {0}.',
      'Botlar çıkışa varamadı, yol kapalı olabilir.': "The bots couldn't reach the exit. The path may be blocked.",
      'Hiçbir bot geçemedi.': 'No bots made it.',
      "{0} bot slime'a varmadan yolda takıldı. Slime'ı zorlaştır, yolu kapatma.":
        "{0} bots got stuck before they reached the slime. Make the slime harder, don't block the path.",
      '{0} odasında {1} bot geçti. Fazla kolay.': '{0} room, bots that made it: {1}. Too easy.',
      '{0} odasında {1} bot geçti. Fazla zor.': '{0} room, bots that made it: {1}. Too hard.',
      '{0} odasında {1} bot geçti, {2} bot yolda takıldı. Fazla kolay.':
        '{0} room, bots that made it: {1}, stuck on the way: {2}. Too easy.',
      '{0} odasında {1} bot geçti, {2} bot yolda takıldı. Fazla zor.':
        '{0} room, bots that made it: {1}, stuck on the way: {2}. Too hard.',
      '{0} ile {1} arasında birden çok parça değişmiş.': 'More than one piece changed between {0} and {1}.',
      '{0} ile {1} aynı oda.': '{0} and {1} are the same room.',
      '{0} odalar arasında yer değiştirmiş.': 'This moved between the rooms: {0}.',
      '{0} odasında diken var.': 'There are spikes in the {0} room.',
      '{0} odasında {1} slime var.': 'Number of slimes in the {0} room: {1}. There should be one.',
      '{0} odasında {1} bot yolda takıldı.': '{0} room, bots that got stuck on the way: {1}.',
      '{0} odasında slime yolun üstünde değil.': "In the {0} room, the slime isn't in the way.",
      'Kodda LEVEL yok. Yardım\'daki "Baştan" ile ilk haline dönebilirsin.':
        'There\'s no LEVEL in the code. "Start over" under Help brings the original back.',
      'LEVEL bozulmuş: 11 satır, her satırda 16 karakter olmalı, kenarları # olmalı.':
        'LEVEL is broken: it needs 11 rows of 16 characters, with # along the edges.',
      'Kodda {0} oda yok. "Baştan" ile ilk haline dönebilirsin.':
        'The code doesn\'t have {0} rooms. "Start over" brings the original back.',
      '{0} bozulmuş: 11 satır, her satırda 16 karakter olmalı, kenarları # olmalı, bir P ve bir X bulunmalı.':
        '{0} is broken: it needs 11 rows of 16 characters, with # along the edges, one P and one X.',
    },
    ozet: 'In Resident Evil 4, the same villagers are terrifying in a cramped house and easier to handle in a wide square.',
    c: [
      [
        'The code counts the empty tiles between the ceiling and the floor. Each tile the ceiling comes down leaves one less tile to jump in.',
        [
          "Subtracting the row numbers isn't enough. The `- 1` at the end also takes off the ceiling's own tile.",
          '12 and 13 are the two numbers added together. For the gap between them, you subtract one from the other.',
        ],
      ],
    ],
    hg: ['12 of 24 bots got past this enemy, so half of them. The table says 200 percent.'],
    h: [
      [
        "12 out of 24 bots made it, and that's half. In what order is the division done?",
        'To get a percentage, you divide the ones who made it by the total. Divided the wrong way round, 12 out of 24 came out as 200 percent.',
      ],
    ],
    g: [
      [
        '`difficulty(passed, total)` should say how hard the room is. If fewer than half made it, return `"hard"`. If not, return `"easy"`.',
        'If exactly half made it, the room counts as easy. When the total is an odd number, be careful not to lose the fraction when you halve it.',
      ],
    ],
    s: {
      s: 'An enemy has a shield in front, so you can only hit it from behind. It turns slowly. Without touching its code, which place makes it hardest?',
      o: [
        'A narrow dead end with its back to the wall',
        'A wide, empty hall',
        'A room with two floors',
        'A long corridor with a high ceiling',
      ],
      n: [
        'You walk around it. It turns slowly, so getting behind it is easy.',
        'You jump down behind it from the upper floor.',
        'The ceiling is high, so you jump over it and land behind it.',
      ],
      a: "The only way to beat it is to get behind it. If there's no space there, the player has to lure it out first. The enemy is the same, but the fight gets harder.",
    },
    kav: {
      ne: 'How hard an enemy is comes from its code and the place it stands in, together.',
      ara: 'In a game you play, lure an enemy that gives you trouble into the open. Is it still hard, or was it the place that made it hard?',
    },
    bedel: {
      kim: [
        [
          'The one who bumps into the low ceiling',
          "Their jump got cut short and they didn't understand why. Give them enough time to see the ceiling.",
        ],
        [
          'The one who wants new enemies',
          'All three rooms have the same slime. However much the place changes, after a while they want a new face.',
        ],
        [
          'The one who likes to fight',
          'In the room with the platform, they just walk over the slime. You could leave a small reward for those who choose to fight.',
        ],
      ],
      feda: 'You gave up an enemy that behaves the same everywhere and can be learned by heart.',
    },
    tasarim: {
      fikir: `You never changed the slime's code. But at most 12 bots made it through your first room, and at least 23 through the second. Difficulty comes from **the enemy and the place** together.

Before you write a new enemy, try the one you have in three places: a narrow one, an open one and a high one. It plays differently in each.`,
      kaynak: [
        ['The Level Design Book, "Encounter"', 'https://book.leveldesignbook.com/process/combat/encounter'],
        [
          'Steve Swink, "Game Feel: The Secret Ingredient"',
          'https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient',
        ],
      ],
    },
    zor: {
      title: 'One enemy, three rooms',
      gorev: `Build a level of three rooms with a single slime. The slime's code still never changes. The shape of the room should raise the difficulty.

- **Warm-up:** at least **23** bots should make it.
- **Medium:** **13 to 16** bots should make it.
- **Hard:** **4 to 7** bots should make it.
- The Medium room should be **one piece** different from the Warm-up room, and the Hard room **one piece** different from the Medium room. You can add, remove or move a piece. A piece is at most three tiles long.
- The slime, the start and the exit should be **in the same place** in all three rooms. There should be no other danger.
- No more than 4 bots should get stuck on the way in any room. Someone who runs without looking at the slime should always get hit.

Use the buttons at the top to switch between rooms.`,
      hints: [
        'Think back to the two steps of the lesson. What made the slime easier, and what made it harder?',
        'Build the Warm-up room first. Then build the same room in Medium and add one piece to it. Do the same for the Hard room.',
        "The ceiling doesn't have to be right above the slime. Where do the bots jump, and where do they land? How does the number change when you move the piece one tile sideways?",
      ],
      ozet: 'Goomba, the first enemy in Super Mario Bros., shows up in later levels too. Most of the time, what makes it harder is where it stands.',
      adlar: ['Warm-up', 'Medium', 'Hard'],
    },
  });

  D('yumusat', {
    yazi: {
      '# her karede, kalan yolun onda biri': '# every frame, a tenth of the distance left',
      '# 1.0, sınırda': '# 1.0, stops at the limit',
      '# geçen süreye uyan oran': '# a ratio that fits the time passed',
    },
    b: {
      s: 'A menu slides onto the screen. Your friend opened the same game, but their menu arrived much faster. Their screen draws 144 frames per second, and yours draws 60. The code is the same, so where does the difference come from?',
      o: [
        'This line runs more often per second for them',
        'The menu has a shorter way to go on their screen',
        '0.1 gets bigger on a fast computer',
      ],
      n: [
        'The distance is the same for both of you. What differs is how many steps per second it takes to cover it.',
        '0.1 is 0.1 everywhere. But one of you applies it 60 times per second, and the other 144 times.',
      ],
      a: "[[lerp(a, b, ratio)]] goes from a toward b by the ratio you give it. It runs 60 times per second for you and 144 times for them. If you work out the ratio from the time passed, the menu arrives at the same moment on both. The formula is below, and you don't need to memorize it.",
    },
    nasil: [
      '[[lerpf]] goes from the first number toward the second by the ratio you give. 0.25 is a quarter of the way.',
      '[[clampf]] keeps a number between two limits. 7 can be 1 at most.',
      'Colors have their own [[lerp]]. Halfway from black to white is gray. The screen shows the numbers for gray.',
      'This formula gives a ratio based on the time that passed. 5 is the speed, [[delta]] is the time.',
      'In 0.1 seconds, you cover about 39 percent of the remaining distance. This ratio is used in [[lerpf]].',
    ],
    k: `[[lerp(a, b, t)]] gives you a value between [[a]] and [[b]]. If [[t]] is 0 you get [[a]], if it's 1 you get [[b]], and 0.5 is exactly halfway.

You use it to slide a menu or to change a color slowly. Colors have their own [[lerp]] function:

~~~
print(lerp(0.0, 100.0, 0.1))    # 10.0

var gray = Color.WHITE.lerp(Color.BLACK, 0.5)
~~~

The second one gives you the color halfway between white and black, which is gray.

### Following something

You want the camera to follow the player smoothly. The first line that comes to mind is this:

~~~
# every frame
position = lerp(position, target, 0.1)
~~~

Each frame covers a tenth of the distance that's left. Going from 0 to 100, the first step is 10. The next one is a tenth of the remaining 90, so 9. That's why the movement slows down as it gets closer to the target.

The trouble is that the line runs every frame. A screen that draws 144 frames per second takes more steps than one that draws 60, so the follow looks faster. If you work out the ratio from the time passed, the difference goes away:

~~~
var ratio = 1.0 - exp(-speed * delta)
position = lerp(position, target, ratio)
~~~

Now one big step and two half steps end up in the same place. The higher [[speed]] is, the faster it follows. For a camera, try something between 5 and 10.

### Movement that ends on time

If you want the menu to settle in exactly 0.3 seconds, you need another way. Store where the menu started and always calculate from there. The ratio is the time passed divided by the total time. Once the time is up, that ratio goes above 1. [[lerp]] doesn't stop by itself, so the menu would go past its target. That's why you keep the ratio between 0 and 1.

### Easing

Easing slows down the start or the end of a movement. To do that, you change the ratio before you give it to [[lerp]]:

- [[t * t]] starts slowly and speeds up at the end.
- [[1 - (1 - t) * (1 - t)]] starts fast and ends slowly.

Menus usually use the second one, because the movement starts as soon as you press the button.

### Two more helpers

[[remap]] converts one range into another. Say a car's speed goes from 0 to 400, and you want the pitch of the engine sound to go from 0.8 to 1.4:

~~~
var pitch = remap(speed, 0, 400, 0.8, 1.4)
~~~

If the speed is 200, which is right in the middle, you get the middle value, 1.1.

[[sin]] is for movements that keep going back and forth. If [[t]] counts seconds, [[sin(t * TAU)]] goes back and forth once per second, and its value stays between -1 and 1.`,
    gorev: `Write four small functions to make your game's menus smooth.

- [[follow(current, target, speed, delta)]]: return the new value, closer to the target. One step of 0.1 seconds and two steps of 0.05 seconds should end up in the same place.
- [[ease_out(t)]]: start fast and end slowly. The formula is [[1 - (1 - t) * (1 - t)]]. Treat [[t]] as 0 if it's below 0, and as 1 if it's above 1.
- [[panel_x(elapsed, duration, start, end)]]: the panel should slide from [[start]] to [[end]] in [[duration]] seconds, slowing down toward the end. Once the time is up, it should stay at [[end]].
- [[health_color(ratio)]]: [[Color.RED]] at 0, [[Color.GREEN]] at 1, and a mix of the two in between.`,
    hints: [
      'How much of the way has the panel gone? What do you get when you divide the time passed by the total time?',
      'For [[follow]], use [[lerpf]] and the ratio that fits the time passed. For [[panel_x]], use [[elapsed / duration]] first, then [[ease_out]], then [[lerpf]]. Colors have their own [[lerp]] function too.',
      '[[lerpf(start, end, ease_out(elapsed / duration))]] and [[Color.RED.lerp(Color.GREEN, ratio)]]',
    ],
    testler: {
      "Frame rate'ten bağımsız": "Doesn't depend on the frame rate",
      'Ara renk': 'A color in between',
      'ease_in yavaş başlıyor': 'ease_in starts slowly',
      'ease_in sınırda kalıyor': 'ease_in stays within its limits',
      'Girerken sona doğru yavaşlıyor': 'Slows down toward the end as it enters',
      'Ekranda duruyor': 'Stays on the screen',
      'Çıkarken yavaş başlıyor': 'Starts slowly when it leaves',
      'Çıkışın dörtte birinde hâlâ yakın': 'Still close a quarter of the way through leaving',
      'Tek bildirim bitince gizli': 'Hidden after a single notification',
      'İkinci ve üçüncü bildirim de aynı': 'The second and third notifications work the same',
      'Hepsi bitince gizli': "Hidden when they're all done",
      'Başlamadan önce ve bildirim yokken gizli': 'Hidden before the start and when there are none',
    },
    ozet: 'The same line is all you need for a health bar that drains slowly or a coin that floats toward the player.',
    c: [
      [
        '`lerp` finds the value from a ratio, and `inverse_lerp` finds the ratio from a value. `remap` converts 50 from the range 0-100 to the range 0-1.',
        [
          '50 is halfway between 0 and 100. The new range goes from 0 to 1, so you get its middle, 0.5.',
          '3.0 is only the distance covered. `lerp` starts at 10, so the result is 13.0.',
        ],
      ],
      [
        'Halfway through the time, only a quarter of the distance is covered, because 0.5 × 0.5 = 0.25. The movement starts slowly and speeds up at the end.',
        [
          "To get 40 in the middle, the ratio would have to be plain `t`. Here it's `t * t`.",
          '60 would be the middle of a movement that starts fast and ends slowly. `t * t` is slow at the start.',
        ],
      ],
      [
        "`lerp` doesn't stop by itself. If `t` goes above 1, the result goes past the target too. Limit `t` with `clampf` so the panel doesn't slide off the screen when the time is up.",
        [
          'Nothing sets a limit on the first line, so 1.5 is used as it is.',
          'On the second line, `clampf` brings 1.5 down to 1.0.',
        ],
      ],
    ],
    hg: [
      'The waterfall should be loudest up close and silent 200 pixels away. This one gets louder as you leave.',
      "The panel should slide 300 pixels in 2 seconds. After one second it should be halfway, but it's off the screen.",
      'Each step, the camera should cover a quarter of the way left to the target. It covers three quarters on the first step.',
    ],
    h: [
      [
        'What should the volume be at a distance of 0? What number does `remap` turn 0 into?',
        'The sound got louder as you moved away. Write the new range from 1.0 to 0.0, and a nearby sound is at full volume while a distant one is silent.',
      ],
      [
        "You're one second into a two-second movement. What should the ratio be, and what does the code get?",
        'The ratio is the time passed divided by the total time, which is 0.5 here. Divided the wrong way round it gave 2, and the panel shot off the screen.',
      ],
      [
        'Going from 0 to 100, the first step should cover a quarter of the way. Where does `lerp` start?',
        '`lerp` asks where to start first, then where to go. Written backwards, it calculated from the target back and reached 75 on the first frame.',
      ],
    ],
    g: [
      [
        'Make a heart pickup beat like a pulse. `pulse(t)` should use `sin` to return a scale that goes back and forth between 0.9 and 1.1. It should be 1.0 when `t` is 0 and make one full turn (`TAU`) per second.',
        '`sin` goes from -1 to 1, but you need 0.1 below and 0.1 above 1.0. Make it smaller first, then shift it.',
      ],
      [
        'The damage text should stay solid for 1 second, then fade out over the next 0.5 seconds. `opacity(elapsed)` should go from 1.0 down to 0.0 and never leave that range.',
        'The fade happens between 1.0 and 1.5 seconds. Convert that range to 1.0 down to 0.0, then limit what comes before and after.',
      ],
      [
        'The elevator should start slowly and stop slowly. `smooth(t)` should return `2 * t * t` if `t` is less than 0.5, and `1 - 2 * (1 - t) * (1 - t)` if not.',
        "The first half and the second half of the trip use different formulas. `t` tells you which half you're in.",
      ],
    ],
    zor: {
      title: 'Achievement notification',
      gorev: `When the player unlocks an achievement, a small notification should come in from the left of the screen, stay for a while, then leave. If several are unlocked at once, they should be shown one after another.

- [[ease_in(t)]]: the opposite of [[ease_out]]. It should start slowly and end fast. It should give 0 at 0, 1 at 1, and **0.25 at 0.5**. If [[t]] is out of range, treat it as 0 or 1.
- [[toast_x(time, count)]]: the horizontal position of the notification. [[time]] is the seconds since the first achievement, and [[count]] is how many notifications there are.
- A notification should come in from -200 to 20 in 0.4 seconds, slowing down toward the end.
- It should stay at 20 for 2 seconds. Then it should leave to -200 in 0.4 seconds, this time starting slowly and speeding up.
- When one leaves, the next should come in right away. When they're all done, and before the first one starts, it should stay at -200.

[[fmod(a, b)]] gives the remainder of a division with decimal numbers. [[fmod(7.5, 2.0)]] is 1.5.`,
      hints: [
        'Think about a single notification first: how many seconds do coming in, staying and leaving take in total?',
        "The next notification makes the same movement from the start. From the total time, find that notification's own time.",
        'You already have a function for coming in. For leaving, start counting the time from the moment it begins to leave.',
      ],
      ozet: "Even when achievements unlock at the same moment, their notifications usually wait in line. If they were stacked on top of each other, you couldn't read any of them.",
    },
  });

  D('kamera', {
    yazi: {
      '# tam oyuncunun yeri': '# exactly where the player is',
      '# (50, 20), yolun yarısı': '# (50, 20), halfway there',
      '# 500, sınırda tutar': '# 500, keeps it at the limit',
      '# ekran 640 px, kamera ortada': '# the screen is 640 px, camera in the middle',
    },
    b: {
      s: 'You glued the camera to the player, so the player is always in the middle of the screen. What do you see when you jump?',
      o: [
        'The player stays put and the whole level bounces',
        'The player goes up and the level stays put',
        'Both stay put and nothing moves',
      ],
      n: [
        "That's what you'd see if the camera stayed still. Here it goes up along with the player.",
        'The player does stay put on the screen, right. But when the camera goes up, the level slides down on the screen.',
      ],
      a: "The camera goes up and down with the player. The player stays in place on the screen, and the whole level bounces up and down. If the camera trails a little behind, it's easier on the eyes.",
    },
    k: `The camera decides which part of the level you see on the screen. In this lesson, you control it.

Every frame, the scene calls [[update_camera(target, delta)]]. [[target]] is the character's position. The function returns a position, and the scene centers the screen on it.

You'll add four things:

- **Smooth follow:** The camera moves toward its target little by little.
- **Look-ahead:** When you run, the camera shifts forward a bit, so the player sees what's ahead sooner.
- **Limits:** The camera doesn't show the empty space outside the level.
- **Shake:** The screen shakes briefly after a hard landing.

### Smooth follow

Every frame, the camera covers part of the distance that's left. The time passed decides how big that part is:

~~~
var ratio = 1.0 - exp(-CAMERA_FOLLOW * delta)
~~~

You used this ratio in the smoothing lesson too. It keeps the follow speed the same on every screen. [[camera]] is a [[Vector2]], so [[camera.lerp(...)]] works out the horizontal and vertical positions together.

### Look-ahead

For this, you change the camera's target. The camera moves toward where the character will be a moment from now, not where it is now. A character running at 260 pixels per second covers 91 pixels in 0.35 seconds, so that's the farthest the camera looks ahead. When you turn around, the target jumps to the other side right away, but the camera still slides there little by little.

### Limits

[[camera]] is the center of the screen. The screen is 640 pixels wide and the level is 3200, which makes 5 screens side by side. To find how close the camera can get to an edge, think about the space between the center of the screen and its edge.

### Shake

[[shake]] holds the strength of the shake, a number between 0 and 1. The scene moves the screen by at most [[14 × shake²]] pixels. At a [[shake]] of 0.6 that's about 5 pixels, and it gets smaller quickly as the number drops.

The shake shouldn't mix with the position you're following. The scene only adds it while drawing and doesn't touch the [[camera]] variable. That way, the camera is where it should be when the shake ends.`,
    d: `**If the screen jitters, check the order:** The character should move first, then the camera. Do it the other way round and the camera is always one frame behind.

**Work out the ratio from the time:** Use [[1.0 - exp(-speed * delta)]] and don't write [[lerp(a, b, 0.1)]] on every frame. The code below splits one second into 30 frames, then into 120. Both give 99.33, because the ratio of each step is worked out from the length of one frame.

**Add a setting to turn off the shake:** Some players feel sick when the screen shakes. Let them turn it off in the settings.`,
    steps: [
      {
        baslik: 'Smooth follow',
        gorev: `Walking and jumping are ready, so leave them alone.

Write the function [[update_camera(target, delta)]]. On each call, [[camera]] should move a little closer to the target, and the function should return its new position. You can find the ratio in the Notes, under Help.

The tests look for these names: [[const CAMERA_FOLLOW = 5.0]], [[var camera = Vector2(320, 180)]], [[func update_camera(target: Vector2, delta: float) -> Vector2]].`,
        hints: [
          "[[a.lerp(b, t)]] gives a position between a and b. If [[t]] is 0 you get a, if it's 1 you get b.",
          'Use this ratio: [[1.0 - exp(-CAMERA_FOLLOW * delta)]].',
          'Remember to put [[return camera]] on the last line.',
        ],
      },
      {
        baslik: 'Look-ahead',
        gorev: `The camera should show what's ahead when you run. Make it move toward where the character will be 0.35 seconds from now, not toward the character itself. Only do this horizontally. If you do it vertically too, the screen bounces a lot.

The tests look for these names: [[const LOOK_AHEAD = 0.35]].`,
        hints: [
          "The character's speed is in [[velocity]]. You can use it inside [[update_camera]] too.",
          'Speed times time gives the distance the character will cover. You only need x.',
          '[[var forward = target + Vector2(velocity.x * LOOK_AHEAD, 0)]]',
        ],
      },
      {
        baslik: 'Level limits',
        gorev: `You can see empty space at the edge of the level. After the camera moves toward its target, keep it inside the level.

[[camera]] is the exact center of the screen. How close can it get to the left edge?

The tests look for these names: [[const SCREEN = Vector2(640, 360)]], [[const LEVEL_SIZE = Vector2(3200, 448)]].`,
        hints: [
          'The camera must stay at least half a screen away from the left edge.',
          '[[camera.x = clamp(camera.x, SCREEN.x / 2, LEVEL_SIZE.x - SCREEN.x / 2)]]',
          'Do the same for y. It should stay between 180 and 268.',
        ],
      },
      {
        baslik: 'Shake on a hard landing',
        gorev: `When the character hits the ground faster than 600, [[shake]] should become 0.6. Then it should drop to 0 at a rate of [[SHAKE_DECAY]] per second. A normal jump shouldn't shake the screen.

Watch out: [[move_and_slide()]] sets the vertical speed to 0 on landing. Save the impact speed before that.

The tests look for these names: [[var shake = 0.0]], [[const SHAKE_DECAY = 1.5]].`,
        hints: [
          'Put [[velocity.y]] in a variable before [[move_and_slide()]].',
          'Then check: [[if is_on_floor() and fall_speed > 600: shake = 0.6]]',
          'Lower [[shake]] every frame. Use [[max]] to keep it from going below 0.',
        ],
      },
    ],
    testler: {
      'kamera (1000,200) → hedef (1100,200), delta 0.1 → (1039.3, 200)':
        'camera (1000,200) → target (1100,200), delta 0.1 → (1039.3, 200)',
      'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur':
        'Walking: moves at SPEED when you press left or right, stops when you let go',
      'Yerçekimi: havadan bırakılınca yere iner': 'Gravity: lands when dropped from the air',
      'Zıplama: yerdeyken "jump" ile zıplar ve geri iner':
        'Jumping: jumps from the ground with "jump" and comes back down',
      'Düşerken kamera dikeyde ileri bakmaz': "The camera doesn't look ahead vertically during a fall",
      'velocity.x = 200 iken kamera 70 px ileriye bakar (0,1 sn sonra 1027.5)':
        'With velocity.x = 200 the camera looks 70 px ahead (1027.5 after 0.1 s)',
      'Dört kenarda da kamera seviye dışına taşmaz': 'The camera stays inside the level at all four edges',
      'Sarsıntı yere çarpınca başlar, havada değil': 'The shake starts on impact, not in the air',
      'shake saniyede 1,5 hızla söner': 'shake fades at a rate of 1.5 per second',
      'Yüksekten düşünce sarsıntı oluşur, normal zıplamanın inişinde (~560) oluşmaz':
        "A long fall shakes the screen, landing from a normal jump (~560) doesn't",
      'Geri yürüyünce kamera yerinde kalır': 'The camera stays put when you walk back',
      'Geri yürürken dikeyde takip sürer': 'It still follows vertically when you walk back',
      'Karakter ekranın solundan çıkamaz': "The character can't leave the screen on the left",
      'Kenardan yeniden sağa yürüyebilir': 'It can walk right again from the edge',
      'Başa dönen karaktere hemen gider': 'Goes straight to a character sent back to the start',
      'Başa dönünce bölümün dışını göstermez': "Doesn't show the outside of the level after going back to the start",
    },
    mesaj: {
      '(1039.3, 200) bekleniyordu; gelen {0}': 'Expected (1039.3, 200), but got {0}',
      '(1027.5, 200) bekleniyordu; gelen {0}': 'Expected (1027.5, 200), but got {0}',
      'Hız sadece dikeydeyken kamera yerinde kalmalı, {0} oldu.':
        'The camera should stay put when the speed is only vertical. It went to {0}.',
      'Sol sınır: (320, 200) bekleniyordu; gelen {0}': 'Left limit: expected (320, 200), but got {0}',
      'Sağ sınır: (2880, 200) bekleniyordu; gelen {0}': 'Right limit: expected (2880, 200), but got {0}',
      'Üst sınır: (1000, 180) bekleniyordu; gelen {0}': 'Top limit: expected (1000, 180), but got {0}',
      'Alt sınır: (1000, 268) bekleniyordu; gelen {0}': 'Bottom limit: expected (1000, 268), but got {0}',
      'Karakter daha yere değmeden ekran sallanmaya başladı.':
        'The screen started to shake before the character touched the ground.',
      '0,2 sn sonra ~0,7 bekleniyordu; şu an {0}': "Expected about 0.7 after 0.2 s. It's {0}",
      "Sarsıntı 0'da durmalı (negatife inmemeli)": "The shake should stop at 0 (it shouldn't become negative)",
      'Yüksekten düşünce shake 0.6 olmalı': 'shake should be 0.6 after a long fall',
      'Normal zıplamanın inişi (hız ~560) bile sarsıyor; eşik 600 değil mi?':
        'Even landing from a normal jump (speed ~560) shakes the screen. Is your limit 600?',
      "Karakter ekranın içinde sola yürüdü. Kamera 1500'den {0} noktasına kaydı.":
        'The character walked left inside the screen, and the camera slid from 1500 to {0}.',
      'Karakter hem geride hem aşağıda. Kameranın y değeri {0} oldu, 224 civarı olmalıydı.':
        "The character is behind the camera and below it. The camera's y is {0}. It should be around 224.",
      "Sol kenar 680'deydi. Karakter {0} noktasında durdu, 692'de durmalıydı.":
        'The left edge was at 680. The character stopped at {0}. It should stop at 692.',
      'Kenara dayandıktan sonra sağa bastım, karakter yarım saniyede {0} piksel gitti.':
        'I pressed right after reaching the edge, and the character moved {0} pixels in half a second.',
      'Karakter ekranın 780 piksel soluna ışınlandı. Kamera (900, 250) yerine ({0}, {1}) noktasında.':
        'The character teleported 780 pixels to the left of the screen. The camera is at ({0}, {1}). It should be at (900, 250).',
      'Karakter başa döndü, kameranın x değeri {0} oldu. 320 olmalıydı.':
        "The character went back to the start, and the camera's x is {0}. It should be 320.",
      'update_camera bir Vector2 döndürmeli.': 'update_camera must return a Vector2.',
    },
    ozet: "Godot's Camera2D node comes with smooth follow and limits built in. You usually write the look-ahead yourself.",
    c: [
      [
        "Each turn covers half of the distance that's left: first 50, then 75. That's why the camera slows down as it gets close to its target.",
        [
          'The second step is 25, not 50, because the distance left has been cut in half.',
          '50 is the position after the first step. The loop runs twice.',
        ],
      ],
      [
        'The left edge of the screen is at 180 in the level, and the player is 440 pixels to the right of it. You do this calculation when you draw a health bar above an enemy.',
        [
          "120 is the player's distance from the center of the screen. The code measures from the left edge.",
          '300 comes from subtracting 320 from the player. To find the left edge, you subtract 320 from the camera.',
          "620 is the player's position in the level. The position on the screen depends on the camera.",
        ],
      ],
      [
        'Squaring the shake cuts half strength down to a quarter. Small hits stay light, and big ones really shake the screen.',
        [
          "You'd get 7 by multiplying by half the strength once. The code multiplies by it twice.",
          'The second strength is 0.5. The result should be smaller than the first.',
        ],
      ],
    ],
    hg: [
      'The camera should stop at the right edge of the level so you never see past it. Half the screen is 320 pixels. Right now you can see outside.',
      "The camera should show a bit ahead of where you're going. You're running right, but it lags behind.",
      'Screen shake should never go over 1. If the screen is already shaking, a new explosion takes it past that.',
    ],
    h: [
      [
        'The level is 1600 pixels wide, and the camera stops at exactly 1600. What shows up on the right half of the screen?',
        "There's half a screen to the right of the camera, so 320 more pixels. The camera can go to width - 320 at most, or you'd see outside the level.",
      ],
      [
        "The player is at 100 with a speed of 200, so they're running right. Which way did the camera shift?",
        "The camera shifted behind the player, and they couldn't see what was ahead. Add half the speed, and the camera shifts the way they're running.",
      ],
      [
        'The shake should be 1.0 at most. What is it after the second explosion?',
        "With one explosion after another, the shake kept growing without a limit. `min` stops it at 1.0, so you can still see what's going on.",
      ],
    ],
    g: [
      [
        "The screen is 640 pixels wide, and the outside of the level shouldn't show. `camera_x(player_x, width)` should return the center of the camera. It should follow the player but stay between 320 and `width - 320`.",
        'When the player is in the middle of the level, the result should be their position. The limits only matter near the edges.',
      ],
      [
        "The camera shouldn't move when the player takes small steps. In `dead_zone(cam, x)`, if the player gets more than 40 pixels away from the camera, the camera should shift until the gap is exactly 40. Return the camera's new position.",
        'There are three cases: the player is too far right, too far left, or close enough. In which one does the camera stay put?',
      ],
      [
        "Don't waste time running an enemy that isn't on the screen. The screen is 640 pixels wide, with the camera in the middle. `is_on_screen(x, cam_x)` should return `true` if the enemy is visible. An enemy right on the edge counts as visible too.",
        'The code only checks the right edge. What does it say about an enemy far to the left of the camera?',
      ],
    ],
    kiyas: {
      soru: 'Run, turn around, run again. In one of them, the camera is glued to the character.',
      etiket: ['Glued', 'Yours'],
      a: "A glued camera passes every little jitter on to the screen. A smooth camera is easier on the eyes, and look-ahead shows you where you're going. If it's too smooth, the character runs off the screen.",
    },
    zor: {
      title: 'No way back',
      gorev: `In this level, the player should always move forward. The screen should scroll right but **never scroll left**. Whatever you leave behind is closed off.

- If the character walks back, the camera should wait where it is. It should still follow to the right and vertically like before.
- The character shouldn't be able to leave the screen on the left. Its horizontal position shouldn't get closer than **12 pixels** to the left edge of the screen.
- A character that touches a spike teleports to the start of the level. The camera shouldn't leave it behind. If the target is even farther left than the left edge of the screen, the camera should go straight to it, without smoothing.
- The camera still shouldn't show the outside of the level.`,
      hints: [
        '[[camera]] is the center of the screen. How far behind it is the left edge? That number is already in your code.',
        'There are two separate jobs. [[update_camera]] holds the camera, and [[_physics_process]] moves the character.',
        "A walking character can't get past the left edge. So if the target is to the left of it, what must have happened?",
      ],
      ozet: "In the first Super Mario Bros., the screen doesn't scroll left. Once a block has gone off the screen you can't go back for it, so you decide and move on.",
    },
  });

  const RESPAWN = `If you touch a spike, you go all the way back to the start. Try to reach the end once.

Then write the [[respawn_x()]] function. It should return the farthest checkpoint the player has **passed**. If they haven't passed any, or [[CHECKPOINTS_ON]] is 0, it should return [[START_X]].`;
  D('tekrar', {
    b: {
      s: 'It takes 10 tries on average to beat a level. Each try lasts 20 seconds, and dying shows a screen for 10 seconds. How long does the player wait without playing?',
      o: [
        'A minute and a half, a third of the time',
        '10 seconds, too short to matter',
        'Five minutes, all of the time',
      ],
      n: [
        '10 seconds is the wait for a single death. How many times does the player die before they make it?',
        'Almost five minutes is playing and waiting together. The waiting is only part of it.',
      ],
      a: "They make it on the tenth try, so they die 9 times. That's 90 seconds of waiting and 200 seconds of playing. Cut the screen down to 1 second and the level is just as hard, but the player gets four more tries in the time they save.",
    },
    k: `A checkpoint is the place where the player starts again after dying. Put it in the right spot and they can go straight back to the part that stopped them.

A checkpoint doesn't make the obstacle easier, because the spikes stay the same. What changes is how many seconds you walk between two tries. At the start of this lesson, touching a spike sends you all the way back. If you die at the last spikes, you have to redo everything up to that point.

### What's already there

- [[farthest]]: the farthest horizontal position the character has reached so far. It tells you whether a checkpoint has been passed.
- [[CHECKPOINTS]]: the horizontal positions of the flags, in pixels.
- [[START_X]]: where the level starts.

[[farthest]] never gets smaller. If the player passes a flag, walks back and then dies, that flag still counts as passed.

### Turning distance into seconds

A tile is 32 pixels, and the character walks 220 pixels per second. Divide the distance by the speed to find how many seconds it takes:

~~~
var distance = 660.0
print(distance / SPEED)   # 3.0
~~~

A player who respawns 660 pixels back needs 3 seconds to return to where they got stuck. If they die 20 times in the same level, that's a full minute of just walking.

### Where the spikes are

The spikes come in four groups. They start at 320, 1408, 2432 and 3392. When you place the flags, check where the player would respawn for each of these numbers. If a flag is too close to the spikes, the player can die again before they're ready.`,
    gorev: RESPAWN,
    steps: [
      {
        baslik: 'Checkpoint',
        gorev: RESPAWN,
        hints: [
          '[[c <= farthest]] tells you whether a checkpoint has been passed.',
          'Start with [[var x = START_X]]. Go through the list and change [[x]] for each checkpoint that was passed.',
          'Write [[x = max(x, c)]] under [[if c <= farthest:]]. All of it goes inside [[if CHECKPOINTS_ON == 1:]].',
        ],
      },
      {
        baslik: 'Placing the flags',
        gorev: `The checkpoints work, but they're in bad places. A player who dies has to run down an empty path to get back to the spikes.

Change the three numbers in the list:

- The player should walk for **1 second** at most to get back to where they got stuck.
- They shouldn't respawn right next to the spikes. Give them at least 0.3 seconds.
- Use three checkpoints at most.`,
        hints: [
          'Play with both buttons. When you start from the very beginning, what does the empty path teach you?',
          'The character covers 220 pixels per second. How far before the spikes can a flag be at most?',
          'Subtract about 150 pixels from where each group starts. The first group is already close to the start.',
        ],
      },
    ],
    testler: {
      "Geçilen son checkpoint'ten başlıyor": 'Starts from the last checkpoint passed',
      "Geçilmemiş checkpoint'e ışınlamıyor": "Doesn't teleport to a checkpoint that wasn't passed",
      'Kapalıyken baştan başlıyor': 'Starts from the beginning when turned off',
      'En çok üç checkpoint var': 'There are three checkpoints at most',
      'Her grupta tekrar yürüyüşü en çok 1 saniye': 'The walk back takes 1 second at most for each group',
      'Kimse dikenin dibinde doğmuyor': 'Nobody respawns right next to the spikes',
      'Bayrak geçmeden ölünce START_X': 'START_X if you die before passing a flag',
      'En çok dört bayrak': 'Four flags at most',
      'Son geçilen bayrakta doğuyor': 'Respawns at the last flag passed',
      'Havadan geçilen bayrak da sayılıyor': 'A flag passed in the air counts too',
      'Kapalıyken START_X': 'START_X when turned off',
      'Dikene iki yönden de çabuk dönülüyor': "It's quick to get back to the spikes from both sides",
    },
    mesaj: {
      'Listede {0} checkpoint var.': 'Number of checkpoints in the list: {0}. It should be 1 to 3.',
      '{0}. grupta ölen oyuncu {1} saniye boş yol koşuyor.':
        'A player who dies at spike group {0} runs down an empty path for {1} seconds.',
      '{0}. grubun hemen dibinde doğuyor, tuşa basmaya vakti yok.':
        'The player respawns right next to spike group {0}, with no time to press a key.',
      '{0} noktasındaki checkpoint dikenlerin arasında.': 'The checkpoint at {0} is among the spikes.',
      'Karakter {0} noktasına varmıştı, {1} yerine {2} noktasında doğdu.':
        'The character had reached {0}. It respawned at {2}, but it should be {1}.',
      'Listede checkpoint yok.': 'There are no checkpoints in the list.',
      "Karakter ilk checkpoint'e varmadan öldü ama {0} noktasında doğdu.":
        'The character died before the first checkpoint, but it respawned at {0}.',
      'CHECKPOINTS_ON 0 iken {0} noktasında doğdu.': 'With CHECKPOINTS_ON at 0, it respawned at {0}.',
      'Karakter hiç yürümeden öldü, {0} noktasında doğdu.':
        'The character died without walking anywhere and respawned at {0}.',
      'Listede {0} bayrak var.': 'Number of flags in the list: {0}. It should be 1 to 4.',
      'Listede en az iki bayrak olmalı.': 'The list needs at least two flags.',
      'sağa': 'right',
      'sola': 'left',
      'soldan sağa': 'from left to right',
      'sağdan': 'from the right',
      'soldan': 'from the left',
      'Karakter {0} yürüyüp en son {1} noktasındaki bayrağı geçti ama {2} noktasında doğdu.':
        'The character walked {0} and passed the flag at {1} last, but it respawned at {2}.',
      'Karakter son bayrağın üstünden zıpladı, {0} yerine {1} noktasında doğdu.':
        'The character jumped over the last flag and respawned at {1}. It should be {0}.',
      '{0} noktasındaki bayrak dikenlerin içinde.': 'The flag at {0} is inside the spikes.',
      '{0} dikenine {1} gelen oyuncu dikenin öbür tarafında doğdu.':
        'A player who came to the spikes at {0} {1} respawned on the other side of them.',
      '{0} dikenine {1} gelen oyuncu ölünce {2} saniye yürüyor.':
        'A player who comes to the spikes at {0} {1} walks for {2} seconds after dying.',
      '{0} dikenine {1} gelen oyuncu dikenin dibinde doğuyor.':
        'A player who comes to the spikes at {0} {1} respawns right next to them.',
      'respawn_x fonksiyonu ve farthest değişkeni duruyor olmalı.':
        'The function respawn_x and the variable farthest must still be there.',
      'respawn_x bir sayı döndürmeli.': 'respawn_x must return a number.',
      'CHECKPOINTS bir liste olmalı.': 'CHECKPOINTS must be a list.',
    },
    ozet: 'In Super Meat Boy, you start again the moment you die. The levels are very hard, but you never wait.',
    yan: ['Always from the start', 'Checkpoint'],
    c: [
      [
        'A player who got to 900 has passed 300 and 700. The loop keeps the last one, so it prints 700.',
        [
          'After 300, 700 meets the condition too and changes `x`.',
          'The player stopped at 900 and never reached 1200.',
        ],
      ],
    ],
    hg: [
      "When you die, you should start from the last checkpoint you reached. You got to 900, but the game puts you at 1200, where you've never been.",
    ],
    h: [
      [
        'The player got to 900 at most, but they respawn at 1200. Which checkpoints does the condition pick?',
        "The comparison was backwards, so it picked the checkpoints the player hadn't reached. `c <= farthest` only takes the ones they passed, and the farthest of those is 700.",
      ],
    ],
    g: [
      [
        'A player who dies walks from the checkpoint back to where they died. `walk_back(death_x, checkpoint_x, speed)` should return how many seconds that takes.',
        'First find how many pixels are in between. The speed tells you how many pixels are covered in one second.',
      ],
    ],
    s: {
      s: 'A boss fight takes 40 seconds, and walking to its door takes 60. Players win in 8 tries on average. Which of these cuts the most wasted time and leaves the fight as it is?',
      o: [
        'A checkpoint at the boss door',
        'Making the walk half as long',
        "Cutting the boss's health in half",
        'Putting coins along the path',
      ],
      n: [
        "The 480 seconds of walking over 8 tries become 240. You're still walking for four minutes.",
        'The fight changes, and the 60-second walk is still there.',
        "It's nice the first time, but the walk doesn't get any shorter. By the eighth walk, the coins are long gone.",
      ],
      a: "8 tries take 800 seconds, and 480 of those are walking. A checkpoint brings that down to a single 60 seconds and doesn't touch the fight.",
    },
    kav: {
      ne: 'The part you have to play again after you die. You can set it separately from how hard the obstacle is.',
      ara: 'In a game you play, time it when you die. How many seconds does it take to get back to where you got stuck?',
    },
    bedel: {
      kim: [
        [
          'The one who wants every death to matter',
          "For them, checkpoints take away the tension. That's why this lesson has a setting to turn them off.",
        ],
        [
          'The one who dies ten times in the same spot',
          'Respawning right in front of it gives them no time to breathe. Leave a few safe steps between the checkpoint and the spikes.',
        ],
        [
          'The one who wants to finish fast',
          "They might try dying on purpose to respawn farther ahead. A checkpoint only works once it's been passed, so that trick doesn't work.",
        ],
      ],
      feda: 'You gave up some of the fear of dying. With little to lose, players take more risks.',
    },
    tasarim: {
      fikir: `The spikes stayed the same. The only thing that changed is **how much you replay** after dying. Running down an empty path again teaches the player nothing.

You can keep the spikes hard and make the way back short. Then the player gets more tries in the same time. If you want a long way back, put it there on purpose.`,
      kaynak: [['Jesper Juul, "Fear of Failing?"', 'https://www.jesperjuul.net/text/fearoffailing/']],
    },
    zor: {
      title: 'There and back',
      gorev: `In this level, the player starts in the middle. They collect the coins on the left first, then come back and go to the door on the right. The old code only looks at the farthest point, so it doesn't work here.

- A player who dies should respawn at the flag they **passed last**. It doesn't matter which way they were going, and passing it in the air counts too. If they haven't passed any flag yet, they should respawn at [[START_X]].
- If [[CHECKPOINTS_ON]] is 0, they should always respawn at [[START_X]].
- Put **four flags at most** in the [[CHECKPOINTS]] list.
- Whichever side they come to the spikes from, a player who dies should walk for **1.2 seconds** at most to reach the same spikes. They should also have at least 0.3 seconds.

The character's speed is 220. The spike groups start and end at 512-576, 1024-1088, 1536-1600 and 2048-2112. Don't worry about a player who turns back at the door.`,
      hints: [
        'A single "farthest" number isn\'t enough. What should the game remember, and when should it change that?',
        'Check all the flags on every frame. If the character is close enough to one, remember it.',
        'The same flag can help a player going right and a player going left. Where would you put it between two groups of spikes?',
      ],
      ozet: 'In Hollow Knight, you respawn at the last bench you sat on. The map is open in every direction, so the only place the game remembers is that last bench.',
    },
  });

  D('bos-d', {
    k: "There's no code to start from. If you get stuck, look back at the code you wrote in these lessons.",
    gorev: `This time you're making a guard. Nobody will press any keys, and the guard will patrol by itself.

- When the game starts, it should walk in one direction.
- When it reaches a wall, it should stop for about **half a second**.
- Then it should turn around, walk to the other wall and do the same there. This should go on forever.
- If it's dropped from the air, it should fall.

If the guard jitters next to the wall, your turning code is running again on every frame.`,
    hints: [
      'The guard has two states: walking or waiting. Keep the current one in a variable.',
      "After [[move_and_slide()]], [[is_on_wall()]] tells you whether it's touching a wall. If it is, switch to waiting and flip the direction.",
      "While it waits, lower the timer by [[delta]]. When it runs out, start walking again. Only check for walls while it's walking.",
    ],
    testler: {
      'Havadan bırakınca yere iner': 'Lands when dropped from the air',
      'Kendi başına yürür': 'Walks by itself',
      'İki duvara da gider': 'Goes to both walls',
      'Duvarda yarım saniye bekler': 'Waits half a second at the wall',
      'Duvarda titremez': "Doesn't jitter at the wall",
    },
    mesaj: {
      'Havadan bıraktım, 2,5 saniye geçti, hâlâ yere inmedi.':
        "I dropped it from the air 2.5 seconds ago, and it still hasn't landed.",
      'Bir buçuk saniye bekledim, bekçi yerinden kıpırdamadı.':
        "I waited a second and a half, and the guard didn't move.",
      'Çok hızlı, göz takip edemez.': "It's too fast for the eye to follow.",
      'İki duvara da ulaşamadı. Daha hızlı yürüsün.': "It didn't reach either wall. Make it walk faster.",
      'Sağdaki duvara gitti, soldakine hiç gitmedi.': 'It went to the right wall but never to the left one.',
      'Soldaki duvara gitti, sağdakine hiç gitmedi.': 'It went to the left wall but never to the right one.',
      'Duvara gelince hiç beklemedi.': "It didn't wait at all when it reached the wall.",
      'Bir kez bekledi. İkinci duvarda beklediğini görmedim.':
        "It waited once. I didn't see it wait at the second wall.",
      'Bir duvarda {0} saniye bekledi. Yarım saniye kadar olmalı.':
        'It waited {0} seconds at one wall. It should be about half a second.',
      'Duvarın dibinde ileri geri titriyor.': 'It jitters back and forth next to the wall.',
    },
    ozet: 'The Goomba in Mario walks back and forth too. You can add a third state to your guard, one where it sees the player.',
    plan: [
      'Make it walk in one direction, and fall.',
      'Flip the direction when it touches a wall.',
      'Make it wait before it turns: a second state and a timer.',
      "Don't check for the wall again while it waits.",
    ],
  });

  D('boss-m', {
    k: `This time **you're writing the boss**! The guard fires faster as its health drops. As your code gets things right, its armor breaks.

You'll need what you learned in the lessons on state machines, timers, bullet lists and signals.`,
    gorev: `This is how the guard should behave:

- It has 30 health. Every time it loses **10 health**, it moves to a new stage. There are three stages in total.
- In the first stage, it fires once per second. Each new stage cuts the wait in half. It doesn't wait before the first shot.
- A bullet flies toward the player at 300 pixels per second.
- In the **last stage**, it fires three bullets at once: one at the player, and the other two 15 degrees to either side.
- When the stage changes, [[stage_changed]] is emitted once with the number of the new stage. If a single hit skips a stage, only the last one is announced.
- Its health never goes below 0. Once its health runs out, it doesn't fire.

The tests use [[health]], [[bullets]], [[take_damage(n)]] and [[update(my_pos, player, delta)]]. [[update]] is called every frame. Each bullet should look like [[{"position": ..., "velocity": ...}]]. You decide which other variables and functions you need.`,
    hints: [
      "You don't need to store which stage the guard is in. Can you tell by looking at its health?",
      'To know that the stage changed, compare two things: the stage before the hit and the stage after it. For firing, keep a timer like the one in the bullet lesson.',
      "To turn a direction, there's [[rotated()]]. It takes the angle in radians, and [[deg_to_rad()]] converts degrees. The same angle with a minus sign turns it the other way.",
    ],
    testler: {
      'İlk mermi hemen çıkar, oyuncuya 300 hızla gider':
        'The first bullet fires right away and flies at the player at 300',
      'İlk evrede saniyede bir mermi': 'One bullet per second in the first stage',
      'İkinci evrede iki kat hızlı': 'Twice as fast in the second stage',
      'Haber sadece evre değişince gider': 'The signal is only sent when the stage changes',
      'İki evre birden atlanınca tek haber': 'One signal when a hit skips a stage',
      'Son evrede üç mermi, aralarında 15 derece': 'Three bullets in the last stage, 15 degrees apart',
      'Son evrede dört kat hızlı': 'Four times as fast in the last stage',
      'Canı bitince ateş etmez': "Doesn't fire once its health runs out",
    },
    ozet: 'Connect a node that speeds up the music to the <code>stage_changed</code> signal, and the last stage of the fight gets more exciting.',
    plan: [
      'Start with the first stage only: get the timer running and one bullet out.',
      'Then the health and the stages. The wait should depend on the stage.',
      'Add the signal for the stage.',
      'Leave the three bullets and running out of health for last.',
    ],
    boss: 'Steel Guard',
  });
})(typeof window !== 'undefined' ? window : globalThis);
