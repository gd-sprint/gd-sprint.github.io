/* lessons_essentials_design.js — English for src/lessons/chapters/essentials_design.js. Fields are described above DIL.ders in i18n.js. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('halka', {
    yazi: {
      'mağaraya in': 'go into the cave',
      'kristali sat': 'sell the crystal',
      'dükkâna git': 'go to the shop',
      '"ip"': '"rope"',
      '"kristal"': '"crystal"',
      '"altın"': '"gold"',
      '"heykel"': '"statue"',
      '# yeni kılıç': '# new sword',
      'ip yok': 'no rope',
      '"inci"': '"pearl"',
      '"dal"': '"dive"',
      '"tamam"': '"done"',
      'derinlik: ': 'depth: ',
      'gereken vuruş: ': 'hits needed: ',
    },
    b: {
      s: 'In your game, you collect gold, buy a statue for your house with it, then collect gold again. Players quit after a few statues. What do you look at first?',
      o: [
        "The statue doesn't change anything the next time you collect",
        "There aren't enough statues in the game",
        'Gold comes in too slowly',
      ],
      n: [
        'Even with a hundred more statues, the next round would be the same.',
        'If gold came faster, the statues would run out faster too. What will the player do after buying one?',
      ],
      a: "In a core loop, every step gives something to the next one. If the gold bought a grappling hook, you could get to a new place and find other things there. A decoration is a nice reward too, but it won't make anyone want another round by itself.",
    },
    k: `In the mine lesson, you tuned a loop that was already there. Now you'll write the loop of your own game.

Ask two things about each step: what do I need to start it, and what do I have when it's done? In a fishing game, it goes like this:

- Go fishing: needs bait, gives fish.
- Sell the fish: needs fish, gives money.
- Go to the shop: needs money, gives bait.

What the last step gives is what the first step needs, so the loop is closed. If the shop sold paintings and no bait, the player would have no reason to go fishing again.

### Finding the broken link with code

If you keep the steps in an array, you can compare each step's [["gives"]] with the next one's [["needs"]]. To get back to the start after the last step, use [[%]]:

~~~
var days = ["Mon", "Tue", "Wed"]
for i in days.size():
    print(days[(i + 1) % days.size()])   # Tue, Wed, Mon
~~~

When [[i]] is 2, [[3 % 3]] is 0, and you get the first day.

### How long should a round be?

Short rounds make players say "just one more". But most games have a few loops inside each other: a fight takes seconds, a dungeon takes minutes, and opening a new area can take hours.

### A common mistake

If enemies grow at the same rate as the player, the player never feels any stronger. Let them beat an old enemy in one hit now and then.`,
    gorev: `This loop breaks somewhere. First, write the function that finds the broken link. Then turn the loop into your own game's.

- [[broken_link(steps)]] should return the index of the first broken step. A step is broken if what it gives isn't what the next one needs. After the last step comes the first one.
- If nothing is broken, return -1.
- Replace the [[loop]] array with steps from **your own game**. Use at least 3 steps and close the loop. Each step should give something different from what it takes.`,
    hints: [
      'What do you need to go into the cave? Does the player leave the shop with it?',
      'Compare each step with the next. Find the one after the last like the days in the notes.',
      'Go through them with [[for i in steps.size():]], where the next step is [[steps[(i + 1) % steps.size()]]]. The comparison is [[if steps[i]["gives"] != next["needs"]:]], and if they differ, [[return i]]. Keep [[return -1]] outside the loop, at the very end.',
    ],
    testler: {
      'Kapalı döngü: -1': 'Closed loop: -1',
      'İlk adım kopuk: 0': 'First step broken: 0',
      'Sondan başa dönüş kopuk: 2': 'Broken from the last step back to the first: 2',
      'İki kopuk varsa ilki: 0': 'Two broken steps, the first one: 0',
      'Döngünde en az 3 adım var': 'Your loop has at least 3 steps',
      'Senin döngün kapanıyor': 'Your own loop is closed',
      'Her adım yeni bir şey veriyor': 'Every step gives something new',
      'Sondan başa döner': 'Goes back to the start after the last one',
    },
    ozet: 'In Stardew Valley, you sell your crops and buy seeds and tools with the money. A better tool gets the same work done sooner, and you spend the rest of the day on something else.',
    c: [
      [
        'The first sword took two rounds, and the second took one. Getting stronger made the next round easier, so the loop sped up.',
        [
          "In the third round, damage is 2, so you get 20 gold. That's enough for another sword.",
          'At the end of the second round, you had 20 gold and spent it on a sword.',
        ],
      ],
      [
        "A dive gives 5 gold, and rope costs 8. The steps connect, but the numbers don't, so the player gets stuck.",
        ['Could the player buy rope before the second dive?', "Nothing was spent, because there wasn't enough gold."],
      ],
    ],
    hg: [
      'A longer rope should let you dive deeper. You bought one, but you still only got to 5 meters.',
      'Your new sword raised your damage from 10 to 20, so enemies should take fewer hits. It still takes 3.',
    ],
    h: [
      [
        'The player bought rope and went down to the same depth again. Does diving check the rope?',
        'The rope got longer, but diving never looked at it. A loop closes when what you buy changes the next round.',
      ],
      [
        'You got a new sword, and the enemy still takes 3 hits. What cancels out the sword?',
        'When the enemy grows at the same rate as the player, the new sword makes no difference. Make the enemy grow more slowly.',
      ],
    ],
    g: [
      [
        '`next_step` should return the step that comes after the given one in the loop. After the last step comes the first.',
        "`find` gives the step's index. The last step's index is 2. Adding 1 makes 3, but the array has no index 3.",
      ],
      [
        "Each pearl is worth 10 gold. A player who finds no pearls shouldn't come back with nothing, so give them 5 gold.",
        'What does it return when `pearls` is 0?',
      ],
    ],
  });

  D('herkes', {
    yazi: {
      'ses: ayak sesi': 'sound: footsteps',
      'ekranda: arkanda biri var': "on screen: someone's behind you",
      'düşman saldırdı': 'the enemy attacked',
    },
    b: {
      s: "In the settings, the player moved jump to the J key. They press J, and the character doesn't jump. Space still makes it jump! Why?",
      o: [
        'The code asks about the Space key, not the jump action',
        'The J key is used for something else',
        'A new key only works after the game is closed and opened again',
      ],
      n: [
        "Then something else would happen, and Space wouldn't jump anymore either.",
        'A key change works right away. Read which key the code looks at.',
      ],
      a: 'If you ask about the key itself, the player can\'t change it. Ask about the action: whichever key [["jump"]] is connected to will work. If a gamepad button is connected too, the same code works.',
    },
    k: `Someone will play your game with one hand, with a gamepad or with the sound off. Some people find it hard to press keys quickly. A few settings can let them finish the game too.

### Let players change the keys

In Godot, InputMap keeps the actions. This is how you connect the new key the player presses:

~~~
func _unhandled_input(event):
    if waiting and event is InputEventKey and event.pressed and not event.echo:
        for old in InputMap.action_get_events("dash"):
            if old is InputEventKey:
                InputMap.action_erase_event("dash", old)
        InputMap.action_add_event("dash", event)
        waiting = false
~~~

[[pressed]] rules out key releases, and [[echo]] rules out repeats from a held key. Only the old keyboard key is removed, so the gamepad button stays.

This change is lost when the game closes. You need to save the chosen keys and load them again at the start. You'll learn to save to a file in a later lesson.

### Don't force players to hold a key

Holding a key all the time to run is tiring for some hands. You can add a setting: press once to run, press again to stop.

### Let the player set the difficulty

- Game speed: [[Engine.time_scale = 0.7]] slows movement and timers, but not sounds. Code that doesn't use [[delta]] doesn't slow down either.
- Extra health.
- Less screen shake, or none. It makes some players dizzy.
- A sign on the screen for important sounds.

### How should you word it?

Let players turn these on and off in the middle of the game too. The names should say what they do: write "Game speed 70%", not "Beginner mode". Don't hide the ending or the rewards from players who use help.

### A common mistake

A player can put two actions on the same key. When that happens, warn them or swap the two keys. No action should be left without a key.`,
    gorev: `Build the settings screen. The [[keys]] dictionary holds the key for each action.

- [[action_for(key)]]: Return the name of the action the pressed key is connected to. If it isn't connected to any, return [[""]].
- [[rebind(action, key)]]: Change the action's key. If another action already has the new key, swap the two, so no two actions share a key.
- [[set_help(on)]]: When it's turned on, [[game_speed]] should be 0.7 and [[extra_health]] should be 2. When it's turned off, they go back to 1.0 and 0.`,
    hints: [
      'Look at each action in the dictionary. Whose key matches the pressed one?',
      'Before [[rebind]] writes the new key, use [[action_for(key)]] to find out who has it. If someone does, give them your old key.',
      'The swap: [[keys[other] = keys[action]]], then [[keys[action] = key]]. In the other order, the old key gets lost.',
    ],
    testler: {
      'Zıplama J tuşuna geçer, Boşluk boşta kalır': 'Jump moves to J and Space is left free',
      'Dolu tuş seçilince ikisi yer değiştirir': 'Picking a used key swaps the two',
      'Kendi tuşu yeniden seçilince bir şey bozulmaz': 'Picking its own key again breaks nothing',
      'Yardım açık': 'Help on',
      'Yardım kapanınca eski hâline döner': 'Goes back when help is turned off',
      'İki kez açılsa da bozulmaz': 'Turning it on twice breaks nothing',
      'Sarsıntı kapalı': 'Shake off',
      'Yarı sarsıntı': 'Half shake',
      'Tam sarsıntı': 'Full shake',
      'Yardım kapalı, 0.3 saniye: olmaz': 'Help off, 0.3 seconds: no',
      'Yardım açık, 0.3 saniye: olur': 'Help on, 0.3 seconds: yes',
      'Yardım açık, 0.5 saniye: yine olmaz': 'Help on, 0.5 seconds: still no',
      'Yardım kapalı, tam 0.2 saniye: olur': 'Help off, exactly 0.2 seconds: yes',
      'Yardım açık, tam 0.4 saniye: olur': 'Help on, exactly 0.4 seconds: yes',
    },
    ozet: 'Celeste is a hard game, but in Assist Mode you can lower the game speed or turn on infinite stamina. You still get to see the whole story.',
    c: [
      [
        "The first press turned running on, and it stayed on after the key was released. The second press turned it off. There's no need to hold the key.",
        [
          "When the key is released, `just_pressed` is false and `running` doesn't change.",
          '`not running` turns `true` into `false`.',
        ],
      ],
      [
        'The game runs at half speed, so the bullet covers half the distance in the same time. The player has more time to get away.',
        [
          'Does multiplying by 0.5 make a number bigger or smaller?',
          'On the second line, the game speed changed, and the distance is multiplied by it.',
        ],
      ],
    ],
    hg: [
      "You set dash to L, so jump should stay on J. It's the jump key that changed.",
      'Sound is off and captions are on. The footsteps behind you should show up as text, but you get no warning.',
    ],
    h: [
      [
        "The player changed the dash key, but the jump key changed instead. Which action's key does the function write?",
        'The key that changes should belong to the action `rebind` was called for. Its name is in the `action` parameter.',
      ],
      [
        'Someone playing with the sound off never noticed the enemy. When does the text that warns them appear?',
        "Captions need their own setting. They should appear with the sound off, and also for a player who has it on but can't hear it.",
      ],
    ],
    g: [
      [
        "Let the player set the screen shake. At `shake_scale` 1, the shake stays the same, at 0 there's none, and at 0.5 it's half.",
        'In which operation does 1 leave a number as it is, and 0 turn it into zero?',
      ],
      [
        'The player can parry a hit up to 0.2 seconds before it lands. When `help` is on, that time should be 0.4.',
        'First, check whether help is on. The limit is different in the two cases.',
      ],
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
