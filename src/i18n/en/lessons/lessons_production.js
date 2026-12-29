/* lessons_production.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('koni', {
    yazi: {
      '# boyu 1': '# length 1',
      '# -1 ile 1': '# from -1 to 1',
      '# iki yön arası 60 dereceyse dot 0.5 verir': '# dot gives 0.5 when the directions are 60 degrees apart',
    },
    b: {
      s: "The guard is looking right, and you're directly above him. There's a calculation that tells you how closely his direction matches the direction to you: 1 if they're the same, -1 if they're opposite. What does it give for you?",
      o: ['0', '0.5', '-0.5', '90'],
      n: [
        "A positive number would mean you're a little in front of him. Directly above doesn't count as in front.",
        "A negative number would mean you're partly behind him. Directly above is right on the line.",
        "The angle between them is 90 degrees, that's right. But this calculation doesn't give an angle. The result is always between 1 and -1.",
      ],
      a: "You're neither in front of him nor behind him, so the result is 0. Positive means you're in front, negative means you're behind. If you want the guard to see a narrower area, use a limit closer to 1 instead of 0.",
    },
    nasil: [
      'The guard is at (0, 0) and looks right. [[dir]] is the direction from the guard to you.',
      "[[dot]] tells you how alike two directions are. Straight ahead is 1, the side is 0, behind is -1. Here it's 0.6, so you're in front.",
      "[[cos]] turns an angle into its [[dot]] value. For someone 60 degrees away from where the guard looks, it's 0.5.",
      "0.6 is above the limit, so you're within 60 degrees.",
    ],
    k: `A vision cone is the area an enemy can see in front of it. A player who sneaks past behind the guard shouldn't be seen. So being close isn't enough. The player also has to be in front of the guard.

You use the dot product to find out what's in front. For two directions with a length of 1, [[a.dot(b)]] gives you:

- Same direction: 1
- At a right angle: 0
- Opposite direction: -1

If all you're asking is "in front of me or behind me?", the sign is enough. Positive means in front, negative means behind.

### Turning an angle into a limit

The values in between are the cosine of the angle between the two directions. The target below is exactly 45 degrees to the side of someone looking right:

~~~
var facing = Vector2.RIGHT
var direction = Vector2(1, 1).normalized()
print(facing.dot(direction))  # ~0.707
print(cos(deg_to_rad(45.0)))  # ~0.707
~~~

[[cos]] expects the angle in radians, and [[deg_to_rad]] turns degrees into radians. Both lines give the same value, so you can compare the result with an angle.

- If the whole cone is 90 degrees wide, half of it is on the right and half on the left. That's why you compare with 45.
- The bigger the angle, the smaller the cosine. When the target is inside the cone, the dot product is greater than the limit.

### The length of a direction

Directions that don't have a length of 1 throw off the result. [[a.direction_to(b)]] gives you the direction from a to b with a length of 1. If a direction comes from somewhere else and you're not sure about it, write [[facing.normalized()]].

### A target right on the edge

Decimal numbers aren't exact. One of the two values above could come out as 0.70710 and the other as 0.70709, and then a player standing right on the edge isn't seen. Subtract a small margin like [[0.0001]] from the limit and the difference stops mattering.

### In what order?

To see a single target, check the distance first and then the direction. With several targets, drop the ones that can't be seen, then sort the rest by distance. When you check for a backstab, ask the question from the target's position: which way is the target looking, and in which direction is the attacker?`,
    gorev: `You're making a stealth game. The people who tried it want three things:

- "He shouldn't see me when I sneak past behind him." [[can_see(position, facing, target, reach, angle)]] should return [[true]] if the target is close enough and inside the guard's vision cone. [[angle]] is the full angle of the cone, in degrees. A target right on the edge should be seen too. Decimal numbers may not be exact, so leave a small margin. [[facing]] can have any length, and that shouldn't change the result.
- "I want a bonus for hitting from behind." [[is_behind(attacker, target, target_facing)]]: is the attacker behind the target?
- "He should run to the closest one first." [[seen_items(position, facing, targets, reach, angle)]]: everything he can see, from nearest to farthest.`,
    hints: [
      'The guard sees 90 degrees and looks straight down the middle. How many degrees does he see to his right, and how many to his left?',
      'Find the cosine of half the angle. Use `normalized` on his facing direction, take its `dot` with the direction to the target, and compare. The bigger the angle, the smaller the cosine, so watch which way the comparison goes.',
      'The dot product also tells you whether something is behind. This time, compare the direction the target is facing with the direction from the target to the attacker, and look at the sign.',
    ],
    testler: {
      'Tam sınırdaki görünüyor': 'A target right on the edge is seen',
      'Uzun bakış vektörü sonucu bozmuyor': "A long facing vector doesn't change the result",
      'Aradaki sütun gizliyor': 'A pillar in between hides the target',
      'Kenarından kesen sütun da gizliyor': 'A pillar the line cuts off-center hides it too',
      'Yandaki sütun gizlemiyor': "A pillar off to the side doesn't hide it",
      'Hedefin ötesindeki sütun gizlemiyor': "A pillar beyond the target doesn't hide it",
      'Muhafızın arkasındaki sütun gizlemiyor': "A pillar behind the guard doesn't hide it",
      'Çapraz çizgide de çalışıyor': 'It works on a diagonal line too',
      'İkinci sütun gizliyor': 'The second pillar hides it',
      'Sütun yoksa eskisi gibi': 'Without pillars, it works as before',
      'Sütun olsa da arkadaki görünmüyor': "A target behind the guard still isn't seen when there are pillars",
      'seen_items sütunun arkasını atlıyor': "seen_items skips what's behind a pillar",
    },
    c: [
      [
        'Opposite directions give -1, and directions at a right angle give 0.',
        [
          'You get 1 when both arrows point the same way. Right and left are opposites.',
          'You swapped the two. The opposite directions are printed first, then the ones at a right angle.',
        ],
      ],
      [
        "3 × 2 + 0 × 5 = 6. When the directions don't have a length of 1, the result can go past 1 and you can't compare it with a cosine. Normalize both first.",
        [
          '1 is only the upper limit for directions with a length of 1. These are longer.',
          "x is multiplied by x, and y by y. 3 and 5 don't get multiplied.",
          "You'd get 0 if the directions were at a right angle. Both of these point partly to the right.",
        ],
      ],
      [
        "In Godot 2D, up is negative y. (3, -9) is up, so it's in front. (3, 9) is down, so it's behind.",
        [
          'You took positive y as up. On the screen, y grows as you go down.',
          "The second target's y is positive, so it's below. That's behind someone looking up.",
          "The first target's y is negative, so it's above. That's exactly where they're looking.",
        ],
      ],
    ],
    hg: [
      "The enemy is facing right, and you're on its left. It thinks you're in front of it.",
      "The guard should see up to 60 degrees to each side of where it's facing. You're straight above it, but it sees you.",
      "The victim is facing right and you're on the left, so you're behind them. The game doesn't count it as a backstab.",
    ],
    h: [
      [
        "The target is at 50 and you're at 100. Does the code take your position into account?",
        "The code used the target's position, but it needs the direction from you to the target. `direction_to` gives you that.",
      ],
      [
        'What unit does `cos` expect? Is 60 in degrees here, or in radians?',
        '`cos` expects radians. The cosine of 60 radians is about -0.95, and with that limit the guard can see almost everything behind him. Convert the degrees with `deg_to_rad`.',
      ],
      [
        "The victim is looking right and you're on their left. Who does the arrow in `difference` start from, and who does it point to?",
        'The question is "where am I, seen from the victim?", so the arrow has to go from the victim to you. With the subtraction the wrong way around, a backstab counted as a hit from the front.',
      ],
    ],
    g: [
      [
        'The shield should stop bullets that fly at it. Make `blocked` return `true` when the bullet is coming against the direction the shield faces. To do that, normalize both directions. If the dot product is -0.5 or less, the bullet is stopped.',
        'A shield facing right is hit by a bullet flying left. Is the dot product of those two directions positive or negative?',
      ],
      [
        "Things in front of the flashlight should look brighter. Make `light` return 1 when the target is straight ahead, less as the target moves to the side, and 0 at the side and behind. You need to normalize both directions you're given.",
        'The dot product already fades like that. What will you do with the negative number you get for a target behind you?',
      ],
      [
        "A hit on the shield should hurt less, and a hit from behind should hurt a lot. Make `multiplier` return the damage multiplier. Both directions have a length of 1, and `incoming` points from the victim to the attacker. If the dot product is greater than 0.5, return 0.5. If it's less than -0.5, return 2.0. In between, return 1.0.",
        'Put the dot product in a variable, then check the two limits one after the other.',
      ],
    ],
    ozet: "You'd also use dot for a shield that only stops arrows from the front.",
    zor: {
      title: 'Behind the pillar',
      gorev: `The player hid behind a pillar, but the guard saw them anyway. Make pillars block the view.

Add one parameter at the end of [[can_see]] and [[seen_items]]: [[pillars]]. Each pillar is round: [[{"center": Vector2(50, 0), "radius": 10.0}]].

- If the straight line from the guard to the target passes through a pillar, the target isn't seen.
- If the pillar is behind the guard, beyond the target or off to the side, nothing changes.
- The line doesn't have to go through the pillar's center. Passing through any part of it is enough.
- [[seen_items]] should leave out whatever is behind a pillar too.
- Old calls should still work. Give the parameter a default value for that: [[pillars: Array = []]].

The tests don't check a line that just touches the edge of a pillar. The guard and the target are never inside one.`,
      hints: [
        "Here's the question: how far is the pillar's center from the closest point on the line? If that's less than the radius, the line passes through.",
        'The dot product tells you one more thing. If the direction has a length of 1, its dot product with the arrow from the guard to the pillar is how many pixels **ahead** the pillar is.',
        "Where's the pillar if that number is negative? Where is it if the number is greater than the distance to the target? `clamp(x, a, b)` keeps a number between two limits.",
      ],
      ozet: "In stealth games like Metal Gear Solid, slipping behind a wall cuts off the guard's view. In Godot you'd usually do this with RayCast2D, which asks the same question.",
    },
  });

  D('ganimet', {
    yazi: {
      '=ok': 'arrow',
      'Yaklaşık 5': 'About 5',
      'Hiçbiri, 20 sandıkta bir çıkar': 'None, it drops once every 20 chests',
      'Yaklaşık 40': 'About 40',
      '# 0 .... altın .... 70 . iksir . 95 kılıç 100': '# 0 .... gold .... 70 . potion . 95 sword 100',
      '# altın bölgesini geç, geriye ne kaldı?': "# skip the gold zone. what's left?",
      '"ok"': '"arrow"',
      'boş': 'empty',
    },
    b: {
      s: "Every chest has a 5% chance to drop the legendary sword. 100 players each opened 60 chests. How many of them still haven't seen the sword?",
      o: ['About 5', 'None, it drops once every 20 chests', 'About 40'],
      n: [
        'Once every 20 chests is only the average. No chest ever says "it\'s my turn". The chance is 5% every time.',
        'After 20 chests, about 36 players would have nothing. These players opened 60.',
      ],
      a: "Chests don't remember the ones before them, so the chance is always 5%. The chance of coming up empty 60 times is about 4.6%, so 4 or 5 of the 100 players never see the sword. They'll think the game is broken. That's why some games count the empty chests and hand over the sword at some point.",
    },
    k: `Weighted chance makes some items drop more often than others. You give every item a weight, and the ones with a bigger weight drop more often.

Say a chest can hold gold, a potion or a legendary sword, with weights of 70, 25 and 5. You line them up so that each item takes up as much room as its weight:

~~~
|--------- gold 70 --------|-- potion 25 -|5|
0                          70          95 100
~~~

Then you pick a random spot on the line. Whatever item is there is the one that drops.

### Which item is at that spot?

Go along the line from the start and ask the same question for each item: is the number less than this item's weight? If it is, you've found the item. If not, subtract the weight from the number and move on to the next item with what's left.

Say the number is 80:

- Gold: 80 isn't less than 70. Subtract 70, and 10 is left.
- Potion: 10 is less than 25. It's a potion.

### Picking the number

The weights don't have to add up to 100. With two items that weigh 3 and 1, the total is 4 and the first one takes up three quarters of the line. That's why you pick a number between 0 and the total:

~~~
var roll = randf() * total_weight(table)
print(pick(table, roll))
~~~

[[randf()]] gives a number between 0 and 1. [[pick]] doesn't choose the number itself, it gets it from outside. If it called [[randf()]] inside, you'd get a different result every time and you couldn't test whether it works.

Very rarely, [[randf()]] can return exactly 1. Then the number equals the total. The "return the last item" rule in the task is there for that case.

### Chance doesn't always feel fair

With a 5% chance, there's about a 4.6% chance of opening 60 chests and never seeing a sword. Out of a thousand players, that's 46 people. Games can use a pity counter for this. It keeps track of how many chests in a row came up empty. As that number grows, the chance goes up, or the prize is guaranteed at a certain chest.

### Try it

The prize should come by the fourth chest at the latest. The player found the sword in the second chest and the counter was reset. Which chest is the next guaranteed one?`,
    gorev: `A loot table is an array with rows like [[{"name": "gold", "weight": 70}]]. An item with a weight of 3 should drop three times as often as an item with a weight of 1. The total doesn't have to be 100.

- [[total_weight(table)]]: the sum of the weights.
- [[pick(table, roll)]]: the name of the item that drops. [[roll]] is a number from 0 to the total, both included. A number right on a border belongs to the next item. For example, if gold is 70 and a potion comes next, exactly 70.0 gives the potion. If the roll is exactly the total, return the last item.

For unlucky players, also write [[Chest.new(chance, guaranteed)]]:

- [[open(dice)]]: if the dice is less than the chance, the legendary drops and it returns [[true]].
- If [[guaranteed]] is 4, then after three empty chests in a row the fourth is always legendary.
- When a legendary drops, reset the counter.`,
    hints: [
      "The roll is 72 and the first item weighs 70. You're past the first item. How far into the second one are you?",
      "Go through the table. If the roll is less than this item's weight, you've found it. If not, subtract the weight from the roll and move on to the next one. The chest should count its empty openings itself.",
      'The legendary drops in two cases: when the chance hits, or when there have been enough empty ones. Reset the counter in both. If the table ends without a match, return the last item.',
    ],
    testler: {
      'Sınırlar doğru': 'The borders are correct',
      'Oran 1:3': 'The ratio is 1:3',
      '4. açılış garanti': 'The 4th opening is guaranteed',
      'Şanslı çıkış sayacı sıfırlar': 'A lucky drop resets the counter',
      'Örnekteki sandık': 'The chest from the example',
      'Aynı eşya iki kez çıkmıyor': "The same item doesn't drop twice",
      'Şans kalan ağırlıklara göre': 'The chances follow the remaining weights',
      'Tam 1.0 son eşyayı veriyor': 'Exactly 1.0 gives the last item',
      'Eşya bitince duruyor': 'It stops when the items run out',
      'Tablo değişmiyor': "The table doesn't change",
      'Çekiliş yoksa boş liste': 'No rolls, empty list',
      'Boşalınca yeniden dolar': "It refills when it's empty",
      'Verilen dizi aynı kaldı': 'The array you were given stays the same',
    },
    c: [
      [
        "12 isn't less than 10. Subtract 10 and 2 is left. 2 < 5, so b is picked.",
        [
          "a's share goes from 0 to 10. 12 is past it.",
          'To get "?", the number would have to reach the total, which is 15.',
        ],
      ],
      [
        "Gold's share starts at 0 and ends when it gets to 70. With 70, the weight is subtracted and the 0 that's left falls in the potion's share.",
        [
          "`<` doesn't include 70 in gold's share. 70 isn't less than 70.",
          '69.9 is still less than 70, so you get gold.',
          "The 0 left after 70 is less than the potion's 30. The potion is found.",
        ],
      ],
      [
        'Every empty chest raises the chance by 0.1. At the third chest the chance is 0.3 and the dice is 0.25, so the sword dropped. If the chance had stayed at 0.1, all four chests would have been empty.',
        [
          'The sword dropped at the third chest and `break` ended the loop. The fourth chest was never opened.',
          "The first dice is 0.5 and the chance is 0.1. The dice isn't less than the chance.",
          'At the second chest the chance is 0.2 and the dice is 0.35. Close, but not enough.',
        ],
      ],
    ],
    hg: [
      '0 to 49 should give a, 50 to 89 should give b, and 90 and up should give c. You rolled 60, but the code gives c, not b.',
      'The chest has 30 shares of arrows and 10 of bows, so it can never be empty. This one is.',
      'After two empty chests, the third should always have a sword, and then the count starts over. Six chests should give 2 swords, but gave 4.',
    ],
    h: [
      [
        "60 is past a's share. When the code gets to b, what should `roll` be?",
        "The weight of the item you passed was added to the number instead of subtracted. 60 went up to 110, which isn't less than any of the weights, so you got the last item.",
      ],
      [
        'What do the weights in the table add up to? How big can the roll get?',
        'The weights add up to 40, but the roll went up to 100. More than half of the rolls landed outside the table. Multiply the dice by the total.',
      ],
      [
        'What should `misses` be after the sword drops? Follow its value over six chests.',
        "The counter wasn't reset after the prize, so every chest from the third one on gave a sword.",
      ],
    ],
    g: [
      [
        "You're pulling items out of a bag. `Bag` starts with the array it's given, and `pull()` takes an element off the end and returns it. When the bag is empty, it fills up again with what it had at the start. You don't need to shuffle, and the array you were given must not change.",
        "Keep the starting contents and what's left in the bag separate. If changing one changes the other, you haven't made a copy.",
      ],
      [
        'The player wonders, "What are my chances of getting gold?" Make `percent` return the item\'s drop chance as a percentage. Rows look like `["gold", 30]`. With weights of 30 and 10, gold is 75.0. If the item isn\'t in the table, return 0.0.',
        "You need two numbers for a percentage: the sum of all the weights, and the weight of the item you're looking for.",
      ],
      [
        "The same song shouldn't play twice in a row. Make `next_item` pick one of the songs other than `last`. Divide `dice` by the number of songs left, and the remainder (`%`) tells you which one to return. For example, with a, b and c, if b played last and `dice` is 1, c plays.",
        "First put everything except `last` into a separate array. Then use that array's size for the remainder.",
      ],
    ],
    ozet: "You can pick which enemy appears from a table too. In the game, you'd make the roll with <code>randf() * total_weight(table)</code>.",
    zor: {
      title: 'Boss chest',
      gorev: `The chest that opens when the boss dies gives several items at once. Players get annoyed when the same chest drops two swords, so all of them should be different.

[[pick_many(table, rolls)]] should return the names of the items that drop, in order, in a list.

- Each number in [[rolls]] is one draw. The numbers go from 0 to 1: 0.5 means half of the total weight of the items **still left** in the table at that moment.
- The result of a draw follows the same rules as [[pick]].
- An item that has dropped is out of the later draws. The rest share the chances according to their own weights.
- If you run out of items, stop. The remaining draws are wasted.
- The [[table]] you're given must not change, because the chest will be opened again tomorrow.
- Every name appears once in the table.

Example: the table has gold 70, potion 25 and sword 5. [[[0.0, 0.5, 0.5]]] gives gold, potion and sword, in that order. Once gold drops, the total left is 30. Half of that is 15, which lands on the potion.`,
      hints: [
        "`pick` wants a number up to the total, but you're given one between 0 and 1. Which function do you already have for converting it?",
        'After each draw, you should have a new table with one item fewer. Work out the next total from that one.',
        'If you delete from the table, whose table are you deleting from? When you call the function twice, the second call should start with a full chest too.',
      ],
      ozet: "After a fight, Slay the Spire shows you three cards, and all three are different. A card that's been drawn can't come up again in the same offer.",
    },
  });

  D('komut', {
    yazi: {
      'Hiçbir şey, yinelenecek hamle kalmadı': "Nothing, there's no move left to redo",
      'Duvar geri gelir, son geri alınan oydu': 'The wall comes back, it was the last thing undone',
      'Bir kapı daha konur, son hamle oydu': 'Another door is placed, it was the last move',
      '# yoksa null': "# null if it's not there",
      '# anahtarı siler': '# deletes the key',
      '"mer"': '"hel"',
      '"haba"': '"lo"',
    },
    b: {
      s: 'In a map editor, you placed a wall and then undid it. You placed a door somewhere else. Now you press "redo". What should happen?',
      o: [
        "Nothing, there's no move left to redo",
        'The wall comes back, it was the last thing undone',
        'Another door is placed, it was the last move',
      ],
      n: [
        "The wall was the last thing you undid, that's right. But then you made a new move, and the old sequence ended there.",
        "Redo doesn't repeat your last move. It brings back a move you undid. You didn't undo the door.",
      ],
      a: 'Placing the door was a new move, so the wall you undid no longer counts. That leaves nothing to redo. Most editors work this way.',
    },
    k: `The command pattern stores each of the player's moves as an object. The object knows how to make the move and how to undo it.

In a map editor, this is how you get Ctrl+Z. You could also copy the whole map on every move, but that takes up a lot of space when the map is big. A move object only remembers the tile that changed.

~~~
class Command:
    func execute() -> void: pass
    func revert() -> void: pass

class MoveCommand extends Command:
    var _hero: Dictionary
    var _step: int

    func _init(hero: Dictionary, step: int):
        _hero = hero
        _step = step

    func execute() -> void:
        _hero["x"] += _step

    func revert() -> void:
        _hero["x"] -= _step
~~~

[[execute()]] makes the move and [[revert()]] undoes it. If [[MoveCommand]] moved the character 3 steps forward, it subtracts 3 steps to undo it.

### What do you need to store to go back?

For walking, you can calculate the opposite. But when you put a wall on a tile, the old value is gone, and later you can't tell whether there was water or nothing at all. A move like this has to store the old value when it runs, before writing over it. If the tile was empty before, it should be empty again after the undo.

### Two lists

The moves you've made go in one array, and the ones you've undone go in another. Let's call them [[history]] and [[upcoming]]:

- **Do:** Run the move, add it to the end of [[history]] and empty [[upcoming]].
- **Undo:** Take the last move out of [[history]], call [[revert()]] and add it to the end of [[upcoming]].
- **Redo:** Take the last move out of [[upcoming]], call [[execute()]] and add it to the end of [[history]].

### A common mistake

If a new move doesn't empty [[upcoming]], the player can redo moves that no longer make sense.

When your code is done, change the same tile twice in a row, then undo twice. Does the tile go back to how it was at the start?`,
    gorev: `Add Ctrl+Z to the map editor. The map is a dictionary: [[map[Vector2i(1, 1)] = "wall"]].

- [[PlaceCommand.new(map, cell, kind)]] is one move. [[execute()]] puts the new thing on the tile, and [[revert()]] returns the tile to how it was before the move. If there was water, the water comes back. If there was nothing, the tile is deleted from the dictionary.
- [[History]] keeps the moves. [[run_command(k)]] makes the move and records it. [[undo()]] undoes the last move, and [[redo()]] makes the last undone move again. Both return [[true]] if they did something and [[false]] if there was nothing to do.

Remember, after a new move there should be nothing left to redo.`,
    hints: [
      'The move has to know what was on the tile before. When should it save that?',
      'Keep two lists: moves made and moves undone. An undone move leaves one and goes into the other.',
      'If the tile had nothing on it before, clear it when you undo. If it did, write the old value back. When a new move is made, the undone ones should be deleted.',
    ],
    testler: {
      'Komut çalışıyor': 'The command works',
      'Geri alınca hücre tamamen boş': 'After undo, the cell is completely empty',
      'Eski hal geri geliyor': 'The old state comes back',
      '3 yap, 2 geri, 1 yinele': '3 moves, 2 undos, 1 redo',
      'Yeni hamle geleceği siler': 'A new move clears what could be redone',
      'Boşken sorun yok': "No trouble when there's nothing to undo",
      'İş yapınca true döner': 'It returns true when it does something',
      'Darbe sürerken kareler hemen boyanıyor': 'Tiles are painted right away during a stroke',
      'Tek undo bütün darbeyi geri alıyor': 'One undo takes back the whole stroke',
      'Tek redo bütün darbeyi geri getiriyor': 'One redo brings back the whole stroke',
      'Aynı kare iki kez boyanınca eski haline dönüyor': 'A tile painted twice goes back to how it was',
      'Yineleyince son boya üstte kalıyor': 'After redo, the last paint is on top',
      'Tek hamleler ve darbeler karışık': 'Single moves and strokes mixed',
      'Arka arkaya iki darbe ayrı ayrı': 'Two strokes in a row stay separate',
      'Boş darbeyi undo görmüyor': 'undo ignores an empty stroke',
      'Boş darbe yinelenecekleri silmiyor': "An empty stroke doesn't clear the redo list",
      'Dolu darbe yinelenecekleri siliyor': 'A stroke with moves clears the redo list',
      'Son parça silinir': 'The last piece is deleted',
      'b geçmişe döner': 'b goes back to the history',
    },
    c: [
      [
        'c was undone first, then b. `pop_back` gives you the last one added, so the first one to redo is b.',
        [
          'c was the first one undone, but then b was added after it. `pop_back` takes the last one.',
          "`pop_back` also removes the element from the array. b isn't in `history` anymore.",
        ],
      ],
      [
        '"right" was undone, then a new move came in and `upcoming` was emptied. That leaves "left" and "stop".',
        [
          'The new move calls `upcoming.clear()`, so "right" doesn\'t stay there.',
          '`revert` took "right" out of `history`.',
          '"right" was first taken out of `history`, then cleared from `upcoming`. It\'s in neither of them.',
        ],
      ],
      [
        '`history` holds the old colors: blue, red, green. The first undo brings back green, the second one red.',
        [
          "That's the color after the first undo. There's one more.",
          "You'd need one more undo to get back to the blue you started with.",
          'Yellow is the color before the undos.',
        ],
      ],
    ],
    hg: [
      "You moved 5 steps, then 3, and undid the last move. You should be at 5, but you're back at the start.",
      'You moved 4 steps, then 1. Undo should take back the last move, but this code takes back the first.',
      'You painted a blue wall red, then undid it. The wall is still red.',
    ],
    h: [
      [
        'Which numbers are in `history` after two moves? Can the undo subtract 3?',
        'The code wrote the place you arrived at into `history`, not the step. It stored 5 and 8 instead of 5 and 3, so the undo subtracted 8.',
      ],
      [
        'The last move was 1 step. How many steps did the undo take off?',
        '`pop_front` takes the oldest move. Ctrl+Z undoes the last thing you did, so you need `pop_back`.',
      ],
      [
        'When `execute` is done, which color is in `old`?',
        "The command stored the new color instead of the old one, so the wall stayed red after the undo. Save the wall's color before you write over it.",
      ],
    ],
    g: [
      [
        'Here\'s a pen that writes text: `write(s)` adds to the end. Each call to `revert()` should delete the last piece that was written. If you write "hel" and "lo" and then undo, "hel" should be left. If there\'s nothing to delete, it should do nothing.',
        'You need to know how many letters the last piece had. When can you make a note of that?',
      ],
      [
        '`history` and `upcoming` are ready. Make `redo()` move the last item of `upcoming` to the end of `history` and return `true`. If `upcoming` is empty, return `false`.',
        '`pop_back` takes the element out of the array and also hands it to you.',
      ],
      [
        'You\'re replaying a recorded fight. `play` gets the starting health and the commands. Commands look like `["damage", 5]` or `["heal", 3]`. Apply them all in order and return the final health.',
        'The first element of each command says what it is, the second says how much.',
      ],
    ],
    ozet: 'If you keep the moves, you can play a whole match from the start and show a replay.',
    zor: {
      title: 'One brush stroke',
      gorev: `In the editor, the player holds down the mouse and draws ten tiles of wall. Ctrl+Z only removes the last tile, so they have to press it ten times. Make one brush stroke undo in one go.

Add two functions to the [[History]] class:

- [[begin_stroke()]]: the mouse was pressed, the stroke has started.
- [[end_stroke()]]: the mouse was released, the stroke is over.

The rules:

- During a stroke, [[run_command]] still makes every move **right away**, so the player sees what they're drawing.
- After the stroke, one [[undo()]] takes back every move in it, and one [[redo()]] makes them all again.
- The same tile can be painted twice in one stroke. After the undo, it should go back to how it was before the stroke.
- Moves outside a stroke are undone one by one, as before.
- A stroke with no moves in it doesn't count: [[undo()]] shouldn't see it, and the moves waiting to be redone shouldn't be cleared.
- [[undo()]] and [[redo()]] are never called during a stroke.`,
      hints: [
        '`History` needs two things from whatever is in its list: `execute()` and `revert()`. Could a stroke do both of those?',
        'Write a new `Command` that holds a list of moves. During the stroke, moves go into it. When the stroke ends, it goes into the history as one piece.',
        'On a tile with water, a wall was drawn first, then a door. Which one do you have to undo first to get the water back?',
      ],
      ozet: "In Godot's own editor, a long line you draw on a TileMap with the mouse is gone with a single Ctrl+Z. Drawing programs work this way too.",
    },
  });

  D('kayit', {
    yazi: {
      'hic_yok_boyle': 'no_such_file',
      'deneme_kayit': 'test_save',
      '{bozuk': '{broken',
      '# bozuksa null': "# null if it's broken",
      '"ok"': '"arrow"',
      '# alan yoksa 0': '# 0 if the field is missing',
      'Seviye ': 'Level ',
      '"tr"': '"en"',
      '\\"para\\"': '\\"coins\\"',
      'sürüm ': 'version ',
      'müzik çalıyor': 'music is playing',
      'sessiz': 'silent',
    },
    b: {
      s: 'The player saved with 5 gold, closed the game and opened it again. How does the gold read from the save look on the screen?',
      o: ['5.0', '5', 'null'],
      n: [
        "You saved it as 5, but the save was turned into text. When it's read back from the text, the type of the number changes.",
        'null would come from text that can\'t be read. This text is fine, and it has [["gold"]] in it.',
      ],
      a: "JSON has only one kind of number, and Godot turns them all into [[float]] when it reads them. You write 5 and read 5.0. As for [[Vector2]], JSON doesn't know it at all. It's up to you to turn the values back into what they were.",
    },
    nasil: [
      '[[JSON.stringify]] turns the dictionary into text. Text is what goes into the file.',
      "The file is opened for writing, the text goes in, and the file is closed. [[user://]] is the game's save folder.",
      "[[file_exists]] checks whether the file is there. We just wrote it, so it's [[true]].",
      "This time it's opened for reading. [[parse_string]] turns the text back into a dictionary, or gives [[null]] if the text is broken.",
      '[[is]] checks whether what you got is really a dictionary.',
      'Numbers come back from JSON as decimals, and [[int()]] makes them whole. The file has no "gold", so you get 0.',
    ],
    k: `A save system writes the state of the game to a file and reads it back later. In this lesson you'll write JSON to the file. JSON is a way to write dictionaries and arrays as plain text.

The example below saves the music volume:

~~~
var state = {"music": 0.5}
var text := JSON.stringify(state)

var f := FileAccess.open(
    "user://settings.json", FileAccess.WRITE)
f.store_string(text)
f.close()
~~~

- [[JSON.stringify]] turns the dictionary into text.
- [[FileAccess.open]] opens the file. You give it [[WRITE]] to write and [[READ]] to read.
- [[store_string]] writes the text to the file, and [[close]] closes the file.

[[user://]] is the folder on the player's device that you're allowed to write to. [[res://]] holds the game's own files, and you can't write there once the game is released.

### Reading the text back

~~~
var data = JSON.parse_string(text)
if data is Dictionary:
    print(data.get("music", 1.0))
~~~

[[JSON.parse_string]] turns the text back into a dictionary. If the text is broken, it returns [[null]]. It prints an error to the console, but the game doesn't crash.

Even when the text is fine, it could hold an array and not a dictionary. So look at what you've read before you touch the player's gold or items. If you check first, a broken file can't wipe out what the player has.

### What does JSON change?

- Every number comes back as a [[float]]. You save 5 and read 5.0. Convert it with [[int(...)]].
- JSON has no [[Vector2]]. Write a position as an [[[x, y]]] array, and make a [[Vector2]] from the two numbers when you read it.
- Dictionary keys turn into text. Something you saved with the key 1 is found under [["1"]].

### Old saves

When you update the game, old saves won't have the new information. If you read a missing key as [[data["gold"]]], you get an error. [[data.get("gold", 0)]] gives you 0 when the key isn't there.

The name of something can change too. If you put a version number like [["version": 2]] in the save, you can recognize an old one and update it. If the first version had no such number, the missing number itself tells you the save is old.

### What should you test with?

Load a new save, an old save and a text with half of it deleted. After each one, check the gold, the position and the items.`,
    gorev: `Players shouldn't lose their saves. These get saved: [[gold]], [[position]] and [[items]].

- [[to_text()]]: turns them into JSON text. It should contain [["version"]] (with the value 2), [["gold"]], [["position"]] (an [[[x, y]]] array) and [["items"]].
- [[from_text(m)]]: loads everything back from the text and returns [[true]]. If the text is broken or doesn't hold a dictionary, it returns [[false]] and what the player has **doesn't change at all**. For anything missing, use 0, [[Vector2.ZERO]] or an empty array.
- In the first version of the game, gold was called [["coins"]] and there was no version number. Those saves should load too.
- [[save(path)]] writes to a file. [[load_game(path)]] reads from the file and returns [[false]] if there's no such file.`,
    hints: [
      "If a broken save comes in, the player's gold mustn't change. Where should the check go?",
      'Read first, and check whether the result is a `Dictionary`. If it\'s the old version, move `"coins"` over to its new name. The rest is the same for both versions. Read the values with `get`.',
      'Before you open the file, check that it exists. If there\'s no `"version"`, the save is old. Only change the player\'s values once all the checks are done.',
    ],
    testler: {
      'metne doğru JSON üretir': 'to_text gives correct JSON',
      'Yaz ve geri oku': 'Write it and read it back',
      'Sözlük olmayan veri durumu bozmaz': "Data that isn't a dictionary changes nothing",
      'Sürüm 1 kaydı yükseltilir': 'A version 1 save is updated',
      'Eksik alan varsayılan alır': 'A missing field gets its default',
      'Dosyaya yaz, dosyadan oku': 'Write to a file, read from the file',
      'Bozuk JSON durumu bozmaz': 'Broken JSON changes nothing',
      'Kayıt bozulunca yedek açılıyor': 'The backup loads when the save is broken',
      'Kayıt sağlamsa yedek karışmıyor': 'The backup stays out of it when the save is fine',
      'Kayıt dosyası hiç yoksa yedek açılıyor': "The backup loads when there's no save file",
      'Yedekte bir önceki kayıt duruyor': 'The backup holds the previous save',
      'Bozuk kayıt sağlam yedeği silmiyor': "A broken save doesn't overwrite a good backup",
      'Kaydederken oyuncunun elindekiler değişmiyor': "Saving doesn't change what the player has",
      'İkisi de bozuksa false, altın yerinde': 'Both broken: returns false, gold stays',
      'Eski sürüm kayıt da yedekleniyor': 'An old-version save is backed up too',
      'Rekor kırıldı': 'The record is broken',
      'Rekor durur': 'The record stands',
      'Kayıt yoksa sıfırdan': 'No save, start from zero',
    },
    c: [
      [
        'A number that comes from JSON becomes a float, so it prints 10.0. "mana" isn\'t in the save, so you get the 3 you gave it, and that one stays an int.',
        [
          '`health` was read from text. Numbers from JSON become floats.',
          "`get` returns its second value when the key isn't there. That value is 3.",
        ],
      ],
      [
        'Every number from JSON becomes a float, even the ones inside an array. To avoid showing "7.0 gold" on the screen, convert it with `int()`.',
        [
          "The text says 3 and 4, but once they're read they become 3.0 and 4.0.",
          "These are numbers, not text. `+` adds them, it doesn't put them side by side.",
          'When you add two floats, the result is a float too.',
        ],
      ],
      [
        'In JSON, a key is always text. You save it as 1 and it comes back as "1". That\'s why a save that uses level numbers as keys can look like it lost its data.',
        [
          'The key in the first dictionary was 1. It changed when it was turned into text and read back.',
          '1 and "1" don\'t count as the same key, and only one of them is in the dictionary.',
          "The data isn't lost. Its key is there, as text.",
        ],
      ],
    ],
    hg: [
      'When the save opens, it should say "Level 4". There\'s an extra ".0" after it.',
      "Old saves have no version in them, so the game should treat them as version 1. Right now an old save won't open.",
      'You turned the music off and saved. When you open the game, the music is playing again.',
    ],
    h: [
      [
        "`level` was saved as 4. What type does it have once it's read from text?",
        "JSON gives you numbers as floats. Convert it with `int()` before you print it, and you'll see 4.",
      ],
      [
        'Which keys does this old save have? Which one is the code looking for?',
        'The old save has no "version", so reading it with square brackets stopped the game at startup. Use `get` and give it a value for when the key isn\'t found.',
      ],
      [
        'Does `false` go into the save, or a piece of text that says "false"?',
        '`str(false)` gives you text that says "false", and any text that isn\'t empty counts as true. JSON already knows true and false, so pass the value as it is.',
      ],
    ],
    g: [
      [
        'You\'re reading a settings file. Make `read_setting` start with the default settings: `{"sound": 0.8, "lang": "en"}`. If the text is a valid JSON dictionary, its contents are written over them. If the text is broken or doesn\'t hold a dictionary, return the defaults.',
        'Put the default settings in a dictionary first. `merge` combines two dictionaries, and with `true` as its second parameter it writes over the old values.',
      ],
      [
        "Bring old saves up to the new version. In version 1 there's no `version`, and `health` is between 0 and 1. In version 2, `health` is a whole number from 0 to 100. Make `raise_level` convert an old save and set its `version` to 2. A version 2 save should be returned as it is.",
        "If there's no `version`, the save is old. You can find that out with `get` without causing an error.",
      ],
      [
        'Make `write_record` update the high score. `m` is JSON text like `{"record_score": 50}`, but it may be broken. Return the bigger of the old record and `score`, as JSON text in the same form. If the text is broken, count the old record as 0.',
        "The record comes out of JSON as a float. If you don't convert it, the text may say 80.0 where you want 80.",
      ],
    ],
    ozet: "You'd write the settings and the high score to a file too.",
    zor: {
      title: 'Backup save',
      gorev: `The power went out while the game was writing a save, and the file was left half finished. The player lost ten hours of progress. Keep a backup for this.

The backup's path is the save path with [[".bak"]] added at the end: for [[save.json]], it's [[save.json.bak]].

[[save(path)]]:

- Before writing the new save, copy the one that's there to the backup.
- If the save that's there is broken, **don't touch** the backup. Otherwise the broken file would be written over a good backup.
- The save should hold the player's current gold, position and items, with nothing mixed in from the previous file.

[[load_game(path)]]:

- If the save is fine, load it.
- If the save is missing or broken, load the backup and return [[true]].
- If neither one loads, return [[false]] and leave what the player has unchanged.

"Broken" means the same as in the lesson: the text doesn't hold a dictionary.`,
      hints: [
        '`from_text` already tells you whether the text is broken. `load_game` can ask it about the two files, one after the other.',
        "Before saving, you need to check whether the old file is fine. If you do that with `from_text`, what happens to the player's gold?",
        "Move the file reading into a short function that returns empty text when there's no file. Does empty text hold a dictionary?",
      ],
      ozet: 'Next to every save, Stardew Valley also keeps the save from the day before. If the latest one breaks, the player loses one day at most.',
    },
  });

  D('canta', {
    yazi: {
      'Çantaya sordukları soruların cevaplarını': 'The answers the bag gives to their questions',
      'Çantanın içindeki dizinin adını': 'The name of the array inside the bag',
      'Çantanın bütün satırlarını': "Every line of the bag's code",
    },
    b: {
      s: "You're rewriting the bag's code from scratch. The shop, the chests and the quest system use the bag too. What's enough to keep the same so that none of them break?",
      o: [
        'The answers the bag gives to their questions',
        'The name of the array inside the bag',
        "Every line of the bag's code",
      ],
      n: [
        "The shop never sees the array's name. It only calls the functions.",
        "Then you could never change the bag. Changes inside the functions can't be seen from outside.",
      ],
      a: "The shop doesn't know what's inside the bag. It only asks: \"Is there room? How many are there?\" As long as the answers are right, it doesn't matter whether there's an array or a dictionary inside.",
    },
    k: `An interface is the set of functions a piece of code offers to the outside. The rest of the game doesn't know what's inside the bag. It only calls these four functions:

- [[add(item)]]: If the item fits, adds it and returns [[true]]. If it doesn't, leaves the bag alone and returns [[false]].
- [[remove(item)]]: Takes out one of the item and returns [[true]]. If there isn't one, returns [[false]].
- [[count(item)]]: Tells you how many of that item there are.
- [[used()]]: Tells you how many slots are full.

When you buy a potion, the shop's code looks something like this:

~~~
if add("potion"):
    print("the potion is in the bag")
else:
    print("the bag is full")
~~~

This code never sees the [[bag]] variable. It works whether the bag holds an array or a dictionary. As long as the four functions give the same answers, you can change the inside of the bag however you like. The list below the scene shows you which ones work correctly.

### Arrays and dictionaries

In an array, every item is a separate element. [[has(x)]] checks whether the item is there, and [[erase(x)]] deletes the first one it finds.

In a dictionary, you can keep an item's name together with how many there are. [[get(x, 0)]] gives you the number, or 0 if the item isn't there.

### Try it

Fill the bag completely and try to add one more item. [[add]] should give you [[false]]. Then look at [[count]] and [[used]]. Neither should have changed.`,
    gorev: `The player picks up items from the ground, but nothing stays in the bag. Write the [[add]] and [[remove]] functions.

Each item takes up one slot. The bag has [[SLOTS]] slots.`,
    steps: [
      {
        baslik: 'A bag with four slots',
        gorev: `The player picks up items from the ground, but nothing stays in the bag. Write the [[add]] and [[remove]] functions.

Each item takes up one slot. The bag has [[SLOTS]] slots.`,
        hints: [
          "Before you add an item, check whether there's an empty slot.",
          'If [[used() >= SLOTS]], then [[return false]]. If not, add the item and [[return true]].',
          'For [[remove]], check with [[bag.has(item)]] first, then use [[bag.erase(item)]].',
        ],
      },
      {
        baslik: 'Stacking potions',
        gorev: `The players are complaining: "I picked up four potions and the bag is full!"

- Write [[const STACK = 5]] at the top. 5 of the same item should fit in one slot, and the sixth should open a new slot.
- Don't use more slots than needed. If a player with 7 potions drinks 2, the rest should be in a single slot.

You can rewrite the inside of the bag from scratch. But the rules from the first step still apply: nothing goes into a full bag, and an item that isn't there can't come out.`,
        hints: [
          'Do you have to store every item separately? If you know how many there are, you can work out the slots.',
          'Make [[bag]] a dictionary: [[{"potion": 7}]]. To find how many slots an item takes, divide its count by [[STACK]] and round up.',
          'For [[used]], write [[total += int(ceil(float(bag[item]) / STACK))]]. In [[add]], add one first. If [[used() > SLOTS]], undo it and return [[false]].',
        ],
      },
    ],
    testler: {
      'Beş iksir tek göz': 'Five potions, one slot',
      'Dolu çantada yarım yığına ekleniyor': 'A half-full stack takes more, even in a full bag',
      'İçilen iksir boş göz bırakmıyor': "Drinking potions doesn't waste a slot",
      '600 hamlelik yağmacı': 'A looter with 600 moves',
      'Eklenen eşya çantada duruyor': 'An added item stays in the bag',
      'Dolu çantaya yeni eşya girmiyor': 'A full bag takes no new item',
      'Olmayan eşya çıkarılamıyor': "You can't take out an item that isn't there",
      'Çıkarınca yer açılıyor': 'Taking something out makes room',
      'Rastgele yağmacı da şaşırtamıyor': "Even a random looter can't confuse it",
      'Boş çantaya 20 iksir sığar': '20 potions fit in an empty bag',
      'Yarım gözdeki yer de sayılıyor': 'Room in a half-full slot counts too',
      'Tam dolu gözde yer yok': 'A full slot has no room',
      'Göz bitince sadece yarım göz kalıyor': 'With no slots left, only the half-full one has room',
      'room_for çantayı değiştirmiyor': "room_for doesn't change the bag",
      'Hepsi sığınca yığın boşalıyor': 'The pile is empty when everything fits',
      'Sığmayan yerde kalıyor': "What doesn't fit stays on the ground",
      'Biri sığmasa da sonraki deneniyor': "If one item doesn't fit, the next is still tried",
      'Sıradaki ilk eşya son gözü alıyor': 'The first item in order gets the last slot',
      'Yerde bir şey yoksa 0': 'Nothing on the ground gives 0',
      'Rastgele yığınlar': 'Random piles',
    },
    mesaj: {
      'iksir': 'potion',
      'kılıç': 'sword',
      'anahtar': 'key',
      'elmas': 'gem',
      'kalkan': 'shield',
      'çekiç': 'hammer',
      'hiçbir şey': 'nothing',
      'const STACK = 5 satırı lazım.': 'The line const STACK = 5 is needed.',
      '5 iksir {0} göz tuttu, 1 olmalıydı.': '5 potions took up {0} slots. It should be 1.',
      '6 iksir {0} göz tuttu, 2 olmalıydı.': '6 potions took up {0} slots. It should be 2.',
      '6 iksir ekledim, count {0} dedi.': 'I added 6 potions, and count said {0}.',
      'Dört göz de doluydu ama iksir gözünde 4 kişilik yer vardı. İkinci iksir girmedi.':
        "All four slots were in use, but the potion slot had room for 4 more. The second potion didn't go in.",
      "7 iksirden 2'si içildi, kalan 5 iksir {0} göz tutuyor.":
        '2 of the 7 potions were drunk. The 5 that are left take up {0} slots.',
      'Çantaya sırayla {0}, sonra pick_up({1}). {2} tane alınıp yerde {3} kalmalıydı. Alınan {4}, kalan {5}.':
        'I ran these on the bag in order: {0}. Then I called pick_up({1}). It should take {2} items and leave {3} on the ground. It took {4} and left {5}.',
      'Boş çantaya iksir girmedi ya da add true döndürmedi.':
        "The potion didn't go into the empty bag, or add didn't return true.",
      'Bir iksir ekledim, count {0} dedi.': 'I added one potion, and count said {0}.',
      'Bir göz dolu olmalıydı, used {0} dedi.': 'One slot should be full, but used said {0}.',
      'add bir şey döndürmedi, false demeliydi.': "add didn't return anything. It should return false.",
      'Çanta doluydu, çekiç yine de girdi.': 'The bag was full, but the hammer went in anyway.',
      'Dolu çantada used {0} dedi.': 'With a full bag, used said {0}.',
      'remove bir şey döndürmedi, false demeliydi.': "remove didn't return anything. It should return false.",
      'Çantada elmas yoktu, remove yine de true dedi.': 'There was no gem in the bag, but remove still said true.',
      'Elmas çıkarmaya çalışınca çanta değişti.': 'The bag changed when I tried to take out a gem.',
      'Kılıcı çıkardım ama hâlâ çantada ya da remove true demedi.':
        "I took out the sword, but it's still in the bag, or remove didn't say true.",
      'Kılıç gitti ama yerine çekiç sığmadı.': "The sword is gone, but the hammer didn't fit in its place.",
      'Şu hamlelerden sonra: {0}.': 'After these moves: {0}.',
      '{0} çağrıldı.': '{0} was called.',
      'Son hamle {0} döndürmeliydi, {1} döndü.': 'The last move should return {0}, but it returned {1}.',
      'Çantada {0} {1} olmalıydı, count {2} diyor.': "The bag's {1} count should be {0}, but count says {2}.",
      'Sandıkta {0} {1} olmalıydı, {2} var.': "The chest's {1} count should be {0}, but it's {2}.",
      '{0} göz dolu olmalıydı, used {1} diyor.': 'The number of full slots should be {0}, but used says {1}.',
      'Kesede {0} altın olmalıydı, {1} var.': 'The purse should have {0} gold, but it has {1}.',
    },
    c: [
      [
        '5 items fit in one slot, and the sixth opens a new one. With no items, no slot is used.',
        [
          '6 / 5 = 1.2. `ceil` rounds that up to 2, because the one item left over needs a slot too.',
          "With 0 items the division gives 0, and `ceil` doesn't turn that into 1.",
        ],
      ],
    ],
    hg: ['The bag should hold 2 items at most. This one took 3.'],
    h: [
      [
        'There are 2 keys in the bag and a third one comes in. Is the condition true at that moment?',
        'Three keys went into a bag with two slots. The check only said "full" after the limit had already been passed.',
      ],
    ],
    g: [
      [
        "How many slots do the player's items take up? Make `slots_needed` find the total. `counts` is an array with how many of each item there are, and `stack` is how many fit in one slot. Different items don't share a slot. For example, with counts of 11, 0 and 3 and a slot that holds 5 items, the result is 4.",
        "Work out each item on its own. How many slots do 11 potions need, even if the last one doesn't fill up?",
      ],
    ],
    kav: {
      ne: 'The functions a system offers to the outside, and the answers they give. The code inside can change, but these stay the same.',
      ara: 'Pick a system in your own game. What questions do you ask it from outside?',
    },
    s: {
      s: "You're changing health from hearts to a health bar. The code of fourteen enemies says player.hearts -= 1. What do you do first?",
      o: [
        'Write take_damage() and switch the fourteen places to it',
        'Keep the name hearts and put 100 in it',
        'Write health in place of hearts in the fourteen places',
        'Let old enemies use hearts and new ones use the bar',
      ],
      n: [
        'The code runs, but every hit now takes 1 out of 100 health. The enemies become harmless.',
        "It works today. The next time health changes, you'll go through all fourteen places again.",
        'The player would have two separate healths. One runs out while the other is still full.',
      ],
      a: "The enemies shouldn't know how health is stored. They should only say that they hit. Then you can change the inside however you like.",
    },
    ozet: 'In Minecraft, 64 blocks of stone fit in one slot, but every sword needs a slot of its own.',
    tasarim: {
      fikir: `You rewrote the inside of the bag, and not a single line changed in the rest of the game. That's because everything else only called these four functions.

When you make a game, the requests keep changing. If you break something old while adding something new, the old tests are the first to show you. So don't delete them.`,
      kaynak: [
        ['Martin Fowler, "Self Testing Code"', 'https://martinfowler.com/bliki/SelfTestingCode.html'],
        [
          'Michael Feathers, "Characterization Testing"',
          'https://michaelfeathers.silvrback.com/characterization-testing',
        ],
      ],
    },
    zor: {
      title: 'The pile on the ground',
      gorev: `A chest burst open and scattered piles of items on the ground. The player doesn't want to pick them up one by one. Write two functions.

[[room_for(item)]]: returns **how many more** of this item fit in the bag.

- Count the room in a half-full slot as well as the empty slots.
- The bag must not change. This number will be shown on the screen every frame.

[[pick_up(pile)]]: puts whatever fits from the pile into the bag.

- [[pile]] is a dictionary: [[{"potion": 7, "gem": 3}]]. Take the items in the dictionary's order.
- Take as many of each item as will fit. If not all of them fit, the rest stay in the pile. Don't stop because one item didn't fit, try the next one too.
- If all of an item was taken, delete its name from the pile.
- Return how many you took in total.

The numbers in the pile are at least 1. The earlier functions should work as before.`,
      hints: [
        '7 potions take up two slots. How many more fit in the second slot? You can work that out with `count(item)` and `STACK`.',
        '`room_for` has two parts: the room left in the open slot, and the empty slots. With 5 potions, is there any room left in the open slot?',
        'Deleting elements from a dictionary while you loop over it causes an error. `pile.keys()` gives you a separate list of the names that you can loop over.',
      ],
      ozet: 'In Minecraft, you can pick up some of the stone on the ground even with a full bag, because one of your slots has a half-full stack of stone. The rest stays on the ground.',
    },
  });

  D('cantaistek', {
    yazi: {
      'Hiçbir yerde': 'Nowhere',
      'Hem sandıkta hem çantada': 'In the chest and in the bag',
      'Sandıkta': 'In the chest',
      '# yer yoksa': "# if there's no seat",
      '# bilet yanmasın': "# don't waste the ticket",
    },
    b: {
      s: "The player took a sword from a chest, but their bag was full. The code deleted the sword from the chest first, then couldn't add it to the bag. Where's the sword?",
      o: ['Nowhere', 'In the chest', 'In the chest and in the bag'],
      n: [
        'The sword was already deleted from the chest. When the bag turned out to be full, no code put it back.',
        'That would happen if the code added it to the bag first and then forgot to delete it from the chest.',
      ],
      a: 'The sword was deleted from the chest but never got into the bag. The player lost their sword without even seeing an error message.',
    },
    k: `Some jobs are made of several parts, and either all of them should happen or none of them. This is called an atomic operation.

Moving a sword from the bag to a chest is a job like that: there's one less sword in one place and one more in the other. If only the first part happens, the sword is lost. If only the second part happens, the sword is duplicated.

The gate below needs both a key and mana:

~~~
func open_gate():
    if keys < 1 or mana < 10:
        return false
    keys -= 1
    mana -= 10
    return true
~~~

The function checks both conditions first. If even one of them fails, it returns [[false]] without touching anything. It only takes the two after the check is done, so there's no point where it could stop halfway.

### When you can't know in advance

Sometimes it's hard to know whether a step will work without trying it. Then you try the step, and if it fails you undo the ones before it. In the end, everything should be back to how it was at the start.

### Use the functions you already have

In this lesson the players want three new things: a chest, selling and trading. All three use the same bag. [[add]], [[remove]], [[count]] and [[used]] are ready, and they know the bag's rules. When you add or take out an item, call these functions and don't write to the [[bag]] variable directly. [[add]] and [[remove]] also tell you whether it worked by returning [[true]] or [[false]].

### Try it

Once something works, try it with a full bag too. If you got [[false]], the bag, the chest and the gold should be just as they were.`,
    gorev: `The chest at home holds as many items as you like. Write two functions:

- [[store(item)]]: moves **all** of that item from the bag to the chest and returns how many it moved.
- [[take(item)]]: moves **one** from the chest to the bag and returns [[true]]. If the chest doesn't have it or the bag is full, nothing changes and it returns [[false]].`,
    steps: [
      {
        baslik: 'The chest',
        gorev: `The chest at home holds as many items as you like. Write two functions:

- [[store(item)]]: moves **all** of that item from the bag to the chest and returns how many it moved.
- [[take(item)]]: moves **one** from the chest to the bag and returns [[true]]. If the chest doesn't have it or the bag is full, nothing changes and it returns [[false]].`,
        hints: [
          'The chest is a dictionary too. [[chest_count(item)]] tells you how many it has.',
          "For [[take]], try adding it to the bag first. If it didn't fit, don't touch the chest.",
          'Under [[if not add(item):]], write [[return false]]. Then write [[chest[item] -= 1]].',
        ],
      },
      {
        baslik: 'The market stall',
        gorev: `A merchant has come to the village! Write the [[sell(item)]] function:

- Take one out of the bag, raise [[gold]] by its price and return [[true]].
- An item that isn't in [[PRICES]] can't be sold. Otherwise the player could sell their only key and never open the door.
- If there was no sale, nothing changes and it returns [[false]].`,
        hints: [
          'Check two things: can this item be sold, and does the player have it?',
          "[[PRICES.has(item)]] tells you the first. For the second, [[remove(item)]] is enough, because it returns [[false]] when the item isn't there.",
          'Add the gold last: [[gold += PRICES[item]]].',
        ],
      },
      {
        baslik: 'Trading',
        gorev: `The merchant trades items too. Write the [[trade(give, get)]] function:

- [[give]] leaves the bag, [[get]] goes in, and it returns [[true]].
- If the player doesn't have the item to give, or the new one doesn't fit, **nothing** changes and it returns [[false]].

Watch out: with a full bag, a trade sometimes works and sometimes doesn't.`,
        hints: [
          "With a full bag, giving away your only sword frees up a slot. Giving away one of your two potions doesn't.",
          "Take out the item first, then try to add the new one. If it doesn't fit, you have to put back the one you gave.",
          'Under [[if not add(get):]], write [[add(give)]] first, then [[return false]].',
        ],
      },
    ],
    testler: {
      'Dolu çantada tek eşya değişiyor': 'With a full bag, a single item can be swapped',
      'Sığmayan takas geri alınıyor': "A trade that doesn't fit is undone",
      'Verecek şeyi olmayan alamıyor': 'With nothing to give, you get nothing',
      'Her şeyi deneyen yağmacı': 'A looter who tries everything',
      'Sandığa taşıma': 'Moving items to the chest',
      'Dolu çanta sandıktakini yutmuyor': "A full bag doesn't swallow what's in the chest",
      'Eski sözler duruyor': 'The old promises still hold',
      'Sandıklı yağmacı': 'A looter with a chest',
      'Satınca altın geliyor': 'Selling brings gold',
      'Anahtar satılmıyor': "The key can't be sold",
      'Olmayan eşya satılmıyor': "You can't sell an item you don't have",
      'Satan yağmacı': 'A looter who sells',
      'Görev teslim ediliyor': 'The quest is turned in',
      'Biri eksikse hiçbir şey çıkmıyor': 'If one item is missing, nothing is taken',
      'Sayı bir eksikse de olmuyor': "One short isn't enough either",
      'Dolu çantada açılan yer kullanılıyor': 'With a full bag, the freed room is used',
      'İkinci ödül sığmazsa hepsi geri dönüyor': "If the second reward doesn't fit, everything goes back",
      'Ödülün yarısı sığmıyorsa da geri dönüyor': 'If only part of a reward fits, everything goes back too',
      'Aynı eşya iki tarafta': 'The same item on both sides',
      'Karşılıksız hediye ve karşılıksız bağış': 'A gift for nothing and a donation for nothing',
      'Sandık, altın ve sözlükler aynı kalıyor': 'The chest, the gold and the dictionaries stay the same',
      'Olmayan teslimden sonra çanta çalışmaya devam ediyor': 'The bag still works after a failed delivery',
    },
    mesaj: {
      'Kılıç gidince bir göz açılıyordu. Çekiç ona sığmalıydı.':
        'Giving away the sword freed up a slot. The hammer should fit there.',
      '2 iksirden biri verildi, çekiç sığmadı. Oyuncunun elinde {0} iksir kaldı, tüccar kaçtı.':
        "One of the 2 potions was given away and the hammer didn't fit. The player's potion count is now {0}, and the merchant ran off.",
      'Çekiç sığmazdı ama takas oldu denildi.': "The hammer couldn't fit, but your code said the trade worked.",
      'Oyuncunun kılıcı yoktu ama elması kaptı.': 'The player had no sword but got the gem anyway.',
      'Taşıdıktan sonra çantada {0} iksir kaldı.': "After the move, the bag's potion count was still {0}.",
      '7 iksir taşınmalıydı, sandıkta {0} var.': '7 potions should be moved, but the chest has {0}.',
      'store taşınan sayıyı, yani 7 döndürmeliydi.': 'store should return the number it moved, which is 7.',
      'Çanta doluydu, çekiç çantaya girmedi ama sandıktan da gitti. Oyuncu az önce çekicini kaybetti.':
        "The bag was full, so the hammer didn't go in, but it left the chest too. The player just lost their hammer.",
      'take false döndürmeliydi.': 'take should return false.',
      'Elmas 25 altın eder, kesede {0} var.': 'A gem is worth 25 gold, but the purse has {0}.',
      'Elmas satıldı ama hâlâ çantada.': "The gem was sold, but it's still in the bag.",
      'sell true döndürmeliydi.': 'sell should return true.',
      'Anahtar tezgâhta gitti. Oyuncu artık kapıyı açamaz.':
        "The key went to the merchant. Now the player can't open the door.",
      'Çantada kılıç yoktu, yine de {0} altın geldi.': 'There was no sword in the bag, but {0} gold came in anyway.',
      'Eklenen eşya çantada duruyor: {0}': 'An added item stays in the bag: {0}',
      'Dolu çantaya yeni eşya girmiyor: {0}': 'A full bag takes no new item: {0}',
      'Olmayan eşya çıkarılamıyor: {0}': "You can't take out an item that isn't there: {0}",
      'Çıkarınca yer açılıyor: {0}': 'Taking something out makes room: {0}',
    },
    c: [
      [
        'There was no room, so the function returned without touching the chest. The item is still where it was.',
        [
          '`room` is 0, so the first condition was true and the function ended there.',
          'Once `return false` runs, the code never gets to the `chest -= 1` line below.',
        ],
      ],
    ],
    hg: ['The potion costs 30 gold, and you have 10. The shop sells it anyway, and your gold drops below zero.'],
    h: [
      [
        'A player with 10 gold is trying to buy a potion that costs 30. Does the condition that should stop them look at the price?',
        "The condition didn't look at the price. It only asked whether the gold was below zero. A player with 10 gold bought a 30-gold potion on credit.",
      ],
    ],
    g: [
      [
        "Gold is being moved between two vaults. Make `transfer` return the new state of the vaults as `[from, to]`. If `from` doesn't have `amount` gold in it, both stay the same.",
        'If the first vault has exactly `amount` gold, the transfer goes through and 0 is left.',
      ],
    ],
    kav: {
      ne: 'A job with several parts never stops halfway: either every part happens or none of them do (an atomic operation).',
      ara: "If your connection ever drops while you're buying an item in a game, check your bag and your money afterward. Is the money gone? Did the item arrive?",
    },
    s: {
      s: "The blacksmith wants 3 iron and 50 gold to upgrade your sword. The code checks the iron first, and if there's enough it takes the 3 iron. Then it checks the gold, and if there isn't enough it returns false. Which player will write to you to complain?",
      o: [
        'The one with 3 iron and 40 gold',
        'The one with 2 iron and 80 gold',
        'The one with 3 iron and 50 gold',
        'The one with no iron and no gold',
      ],
      n: [
        "There isn't enough iron, so the code stops at the first step. They lose nothing.",
        'They have exactly enough of both, so the sword is upgraded.',
        'It stops at the first step. They have nothing to lose anyway.',
      ],
      a: "Their iron is gone, they didn't have enough gold, and the sword wasn't upgraded. Check both first, then take both.",
    },
    ozet: 'Many of the item duplication cheats in online games come from a trade that stopped halfway.',
    tasarim: {
      fikir: `You added three new things, and the bag's rules never changed. There's still only one function that answers "is the bag full?"

The looter test makes hundreds of random moves and counts the items after each one. Count the totals in your own game too. If items or money grow by themselves, some job was left half done.`,
      kaynak: [
        ['Martin Fowler, "Self Testing Code"', 'https://martinfowler.com/bliki/SelfTestingCode.html'],
        [
          'Google, "What to look for in a code review"',
          'https://google.github.io/eng-practices/review/reviewer/looking-for.html',
        ],
      ],
    },
    zor: {
      title: 'Turning in a quest',
      gorev: `A villager wants three potions and a gem from you, and will give you a sword and a shield in return. Write [[deliver(wanted, rewards)]] to do the exchange.

- Both are dictionaries: [[{"potion": 3, "gem": 1}]] is what's wanted, [[{"sword": 1, "shield": 1}]] is the rewards. The numbers are at least 1.
- **All** of the wanted items leave the bag, **all** of the rewards go in, and it returns [[true]].
- If even one wanted item is missing, or even one reward doesn't fit, nothing happens and it returns [[false]]. The bag stays exactly as it was.
- It should work with a full bag too. The room freed by the wanted items can be used by the rewards.
- The same item can be both wanted and a reward.
- The wanted items or the rewards can be empty.
- The chest and [[gold]] don't change.

Don't change the [[wanted]] and [[rewards]] dictionaries either. The villager will give the same quest again tomorrow.`,
      hints: [
        'What can you know in advance, before you take anything? Whether all the wanted items are there.',
        "It's hard to know whether the rewards fit without trying. If you try, you need to be able to put everything back when it doesn't work.",
        "The second reward didn't fit. What has changed in the bag up to that point? One way to undo all of it is to keep a copy of the bag from before.",
      ],
      ozet: "In games that don't tell you in advance that a reward won't fit, items fall to the ground or disappear. That's why many RPGs say \"Make room in your bag\" and won't let you turn in the quest.",
    },
  });

  D('ara-uretici', {
    ara: 'Practice task. One class, one timer.',
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    gorev: `Slimes come out of a nest at regular intervals. You set one up with [[Nest.new(interval, amount)]]. For example, [[Nest.new(1.0, 3)]] is one slime per second, 3 slimes in total.

[[update(delta)]] is called every frame:

- Emit [[spawned]] every [[interval]] seconds. The first slime waits for one interval too.
- If the game stutters and a long frame comes in, no slime should go missing. Several can come out in the same frame.
- Leftover time isn't lost. It carries over to the next frame.
- Once [[amount]] slimes have come out in total, the nest stops.`,
    hints: [
      'What does the nest need to remember from one frame to the next?',
      "Add up the time. When a slime comes out, don't reset the time, only take [[interval]] off it.",
      "More than one slime can come out in a single frame. Can a single [[if]] do that? While you repeat, make sure you don't go past [[amount]] either.",
    ],
    testler: {
      'İlk slime hemen çıkmaz': "The first slime doesn't come out right away",
      '2 saniyede 2 slime': '2 slimes in 2 seconds',
      'Uzun bir karede üç slime birden': 'Three slimes at once in a long frame',
      'Artan süre kaybolmaz': "Leftover time isn't lost",
      'Toplam 3 slime, sonra durur': '3 slimes in total, then it stops',
      'Çok uzun karede de sayı aşılmaz': "Even a very long frame doesn't go past the amount",
    },
    ozet: 'The monster spawners in Minecraft also release monsters at intervals. Make the interval shorter and the same room suddenly gets much harder.',
  });

  D('dalga', {
    yazi: {
      '# harcanan düşer, artan kalır': '# the used time goes, the rest stays',
      "# artan hâlâ 0.3'ten büyükse ne olmalı?": '# what if more than 0.3 is still left?',
      'boss geldi': 'boss arrived',
    },
    b: {
      s: 'The gun should fire every 0.3 seconds, which makes 12 bullets in 3.75 seconds. But the phone is slow, and every frame takes 0.25 seconds. How many bullets come out?',
      o: ['7', '12', '15'],
      n: [
        "That's how many there should be. When the code sets the timer to 0, it throws away the leftover time as well.",
        "There are 15 frames, but on the first one the timer is 0.25, which isn't 0.3 yet. It can't fire on every frame.",
      ],
      a: 'The timer never lands exactly on 0.3. It fires when it gets to 0.5. Setting it to 0 loses the extra 0.2 seconds, so only 7 bullets come out. If you subtract 0.3 instead of resetting the timer, the leftover time counts toward the next bullet.',
    },
    k: `A wave manager keeps track of which enemies come, in what order, and when.

If you write the waves into the code with lines like [[if score > 500:]], you have to hunt for those lines every time you change something. You can write the waves as a list instead, and the code plays through the list in order:

~~~
const WAVES = [
    {"kind": "slime", "amount": 3,
        "interval": 1.0},
    {"kind": "orc", "amount": 2,
        "interval": 2.0},
]
~~~

The first wave sends 3 slimes, 1 second apart. The second sends 2 orcs, 2 seconds apart. For a new wave, you add a row to the list and leave the timing code alone.

### Keeping time

You add up the time that passes in a timer. The timer usually doesn't land exactly on the interval, it goes a little past it. If you set the timer to 0, that extra time is lost every time. If you subtract the interval, it stays. This is the code for a gun that fires every 0.3 seconds:

~~~
counter += delta
while counter >= 0.3:
    counter -= 0.3
    shoot()
~~~

If the timer is at 0.5, one bullet comes out and 0.2 stays on the timer. If the game stutters for a moment and the timer gets to 0.7, two bullets should come out at once. An [[if]] would only fire one of them, while [[while]] keeps going as long as there's enough time.

### Reusing finished objects

An object pool keeps objects you're done with on the side and doesn't delete them. When you need a new one, you look there first. Creating and deleting hundreds of bullets a second can slow the game down, and a pool reduces that.

Watch out for two things:

- Reset an object that comes back. If its old health, position or timer is still there, a new enemy could appear with half its health.
- Don't put the same object on the side twice. If you do, the next two requests get the same object, and two enemies act as one.

To try the second one, release an object twice, then ask for two objects. When you change a value on one, does the other change too?

In Godot, most games don't need a pool. Before you add one, measure whether your game is really slowing down.`,
    gorev: `You'll write the waves as a list, and the code will play them in order: [[{"kind": "slime", "amount": 3, "interval": 1.0}]]

[[Manager.new(waves)]] takes this list. [[update(delta)]] is called every frame.

- Every [[interval]] seconds, one enemy from the current wave arrives and [[spawned(kind)]] is emitted. When the amount is reached, the next wave starts.
- If the game stutters, no enemy should go missing. Several can arrive in one long frame. Leftover time isn't lost between waves either.
- After the last enemy, [[finished]] is emitted once.

Don't throw away finished objects, reuse them. For [[Pool.new(create)]]:

- [[take()]] returns an object that's waiting on the side if there is one, and makes a new one with [[create]] if not. The [["alive"]] value of the object it returns is [[true]].
- [[release(n)]] sets that value to [[false]] and puts the object on the side. If the same object is released twice, there's still only one of it on the side.`,
    hints: [
      'Which three things does the manager need to remember from one frame to the next?',
      "Which wave is it on, how many enemies from that wave have arrived, and how much time has added up? Write `while` where you'd write `if`, so that several enemies can arrive in one frame. When the last wave is over, leave the loop.",
      "Don't reset the time, only take the interval off it. Otherwise the leftover time is lost. If `release` is called a second time for the same enemy, it should do nothing.",
    ],
    testler: {
      'Dalgalar sırayla': 'The waves come in order',
      'Her dalga kendi sayısı kadar': 'Each wave sends its own amount',
      'Takılan karede birden çok doğar': 'Several spawn in a frame that stutters',
      'Zaman kaybolmaz (3.75 sn / 0.3)': 'No time is lost (3.75 s / 0.3)',
      'bitti bir kez': 'finished only once',
      'Bırakılan nesne yeniden kullanılır': 'A released object is reused',
      'İki kez bırakmak zarar vermez': 'Releasing twice does no harm',
      'Birikim dalgalar arasında korunur': 'Leftover time carries over between waves',
      'Düşmanlar yaşarken boss gelmiyor': "The boss doesn't come while enemies are alive",
      'Biri ölünce yetmiyor': "One death isn't enough",
      'Hepsi ölünce süre sıfırdan başlıyor': "When they're all dead, the time starts from zero",
      'Uzun karede artan süre geçmiyor': "Leftover time from a long frame doesn't carry over",
      'Düşmanlar dalga bitmeden ölürse bekleme yok': 'No waiting if the enemies die before the wave ends',
      'Başlayan dalga kendi düşmanını beklemiyor': "A wave that has started doesn't wait for its own enemies",
      'İlk dalga beklemeden başlıyor': 'The first wave starts without waiting',
      'wait yazmayan dalga ve wait: false beklemiyor': "A wave without wait, or with wait: false, doesn't wait",
      "0.8 sn'de bir vuruş": 'One hit in 0.8 s',
      'Uzun karede üç vuruş': 'Three hits in a long frame',
      'Eksiye inmez': "It doesn't go below zero",
    },
    c: [
      [
        'In total, 4 × 0.3 = 1.2 seconds add up. That holds two full 0.5s, with 0.2 left over.',
        [
          '0.1 seconds are left over from the first time. Add 0.3 twice more and the timer passes 0.5 again.',
          "Each step adds 0.3, and that alone isn't enough for 0.5.",
        ],
      ],
      [
        "Each bullet goes back to the pool when it's done, and the next shot takes it. One bullet was enough for three shots.",
        [
          'The pool was only empty on the first shot. The later ones took the bullet that was there.',
          'The pool was empty on the first shot, so one bullet had to be made.',
          'The first bullet was back in the pool before the second shot, so no new one was made.',
        ],
      ],
      [
        '3 × 1.0 + 2 × 2.5 = 8.0. When the waves are a list, you can work out how many seconds the level takes without playing it.',
        [
          'You only added the intervals. Each interval repeats as many times as there are enemies.',
          "That's only the length of the second wave. The first one takes another 3 seconds.",
          'You added up the enemies and the intervals separately, then multiplied. Multiply each wave by its own interval.',
        ],
      ],
    ],
    hg: [
      '0.4 of an enemy builds up each frame, and one should appear at every 1. Ten frames should give 4 enemies, but gave 3.',
      'The boss should come after the slime and orc waves. The waves end, but you get an error instead of the boss.',
      'An enemy should appear every 0.4 seconds. 90 frames is 1.5 seconds, but you got 90 enemies instead of 3.',
    ],
    h: [
      [
        '10 steps take 4 seconds. When the timer gets to 1.2, what happens to the extra 0.2 seconds?',
        'It should happen 4 times in 4 seconds. Resetting the timer wiped out the 0.2 seconds left over each time.',
      ],
      [
        'What are the index numbers of the two waves? How high does `order` get?',
        'There are two waves, at index 0 and 1. `<=` tried to read a third one, and the game stopped before the boss came.',
      ],
      [
        'In a game that runs at 60 frames per second, 90 frames is 1.5 seconds. What does the timer count up to in that time?',
        'The code treated frames as seconds, so an enemy appeared on every frame. One frame lasts 1/60 of a second. In the game, `delta` gives you that time.',
      ],
    ],
    g: [
      [
        "A poisoned player slowly loses health. Make `update` in `Poison` lower `health` by 2 for every full 0.5 seconds. Health shouldn't go below 0. In a long frame it may have to drop several times: in 1.5 seconds, health goes from 20 to 14.",
        "You need a variable that adds up the time coming in. If 0.4 seconds come in, health doesn't drop, but that time isn't lost either.",
      ],
      [
        'The waves should get harder and harder. Make `make_wave(n)` return a wave as `{"amount": ..., "interval": ...}`. The number of enemies is 3 + 2n. The interval starts at 1.0, gets 0.1 shorter with each wave and never goes below 0.3. For the first wave, n is 0.',
        'By wave 20, the calculation goes negative. Which function gives you the bigger of two numbers?',
      ],
      [
        'You want to show "slime x5, orc x2" on the screen. Make `roster` return a dictionary with the total number of enemies of each kind, like `{"slime": 5, "orc": 2}`. The same kind can appear in several waves.',
        "The first time you see a kind, it isn't in the dictionary yet. With `get` you can start it from 0.",
      ],
    ],
    ozet: "You can use the same timer for a gun's fire rate and for the damage poison deals every second.",
    zor: {
      title: 'The boss waits',
      gorev: `The player was busy with the second wave when a boss landed on top of them. Some waves shouldn't start until the earlier enemies are dead.

A wave like that has [["wait": true]] in its row: [[{"kind": "boss", "amount": 1, "interval": 2.0, "wait": true}]]. When an enemy dies, the game calls [[enemy_died()]] on the [[Manager]].

- A wave with [["wait": true]] doesn't start until every enemy that has arrived so far is dead.
- Time spent waiting doesn't count. When the last enemy dies, the time starts **from zero**, and the first enemy arrives [[interval]] seconds later.
- If the previous wave ends during a long frame, the leftover time doesn't carry over to a waiting wave either.
- Once a wave has started, its enemies keep coming even while its own enemies are alive.
- If no enemies are alive in the scene, there's no waiting. The first wave in the list is like that too.
- Waves without [["wait"]] and the [[finished]] signal work as before.`,
      hints: [
        'You need to know how many enemies are alive. When does that number go up, and when does it go down?',
        'Waiting only happens before the first enemy of a wave. In `update`, you need to ask "am I waiting right now?" in two places.',
        'In the middle of the loop, the wave changed and the next one is waiting. What should happen to the time that has added up so far?',
      ],
      ozet: "In Plants vs. Zombies, if you beat most of the zombies early, the next wave comes sooner. Games that don't tie waves to the clock alone also count how many enemies are left in the scene.",
    },
  });

  D('teshis', {
    yazi: {
      'Yeni bir düşman eklerim': 'Add a new enemy',
      'Müziği daha hareketli yaparım': 'Make the music livelier',
      'Birini oynarken izlerim': 'Watch someone play',
      '# saniye': '# seconds',
      '# Oyunun kuralları': '# The rules of the game',
      '# iki oda arası kaç saniye yürünüyor': '# seconds of walking between two rooms',
      '# tuzak vurmadan kaç saniye önce parlıyor': '# seconds the trap glows before it hits',
      '# kılıcın hasarı, uçan düşmana yarısı işler': '# sword damage, half against flying enemies',
      '# yayın hasarı, yerdeki düşmana yarısı işler': '# bow damage, half against enemies on the ground',
      '# bir iksir kaç altın': '# price of one potion in gold',
      '# kaçıncı odada kaç düşman var? room 1 ile 8 arası':
        '# how many enemies are in each room? room goes from 1 to 8',
    },
    b: {
      s: 'Five of your friends tried your game, and all five said "it\'s a bit boring". What\'s the first thing you do tomorrow?',
      o: ['Watch someone play', 'Add a new enemy', 'Make the music livelier'],
      n: [
        "Maybe there were no enemies at all in the part where they got bored. You don't know where they got bored yet.",
        'Nobody mentioned the music. Any change you pick without knowing the cause is a guess.',
      ],
      a: "You don't know where they got bored. A new enemy might hide the problem, or it might make it bigger. First find out where they get bored, and what they're doing at that moment.",
    },
    k: `Diagnosis means going from a symptom to its cause. The player tells you the symptom: "I got bored." Most of the time they don't know the cause. Finding it is your job.

Think of a racing game. Players quit on the second lap. Your guess is that the corners are so wide that nobody brakes. You can measure that: how many times do players brake in one lap? If the number is the same in a racing game people love, this may not be the cause, and you move on to another guess. If yours is much lower, you can start with the corners.

### In what order?

- Watch the player. Look at what they repeat the most and where they slow down.
- Guess a cause.
- Pick a measurement that could show your guess is wrong.
- Compare the result with the game people love. If the two numbers are close, rule out that cause and try a new one.
- If the gap is big, change a single rule and take the same measurement again.

If you change two rules at once, you can't tell which one helped.

### The game in this lesson

There's a small dungeon game with eight rooms. In each room there's a bit of walking, a trap and some enemies to fight. Gold buys potions. Next to it are the numbers of a game of the same kind that people love. Compare your measurements with those.

In this lesson the players are a simulation too, so the numbers don't come from real people. In your own game, once you've measured, ask the player how it felt as well.`,
    gorev: `The game runs and gives no errors, but nobody opens it a second time. Watch a player first.

- Guess a cause.
- Pick the measurement that tests your guess, and compare the result with the game people love.
- If it doesn't hold up, rule out that cause and try another one.

Don't touch the rules yet. There's no penalty for a wrong guess.`,
    steps: [
      {
        baslik: 'Find the cause',
        gorev: `The game runs and gives no errors, but nobody opens it a second time. Watch a player first.

- Guess a cause.
- Pick the measurement that tests your guess, and compare the result with the game people love.
- If it doesn't hold up, rule out that cause and try another one.

Don't touch the rules yet. There's no penalty for a wrong guess.`,
        hints: [
          "Look at what the player you're watching does, not at what players say. What took the longest?",
          'If a cause is right, which number would be very different from the game people love? Pick the measurement that gives you that number.',
          "Pick the measurement for the thing that takes the longest. If the result is very different from the game people love, you've found the cause.",
        ],
      },
      {
        baslik: 'Change one rule',
        gorev: `You've found the cause. Now fix the game.

- Change **only one** of the rules.
- The measurement you picked should get close to the game people love.
- The other measurements shouldn't get worse. It's easy to create a new problem while you solve another one.`,
        hints: [
          'Most of the time goes into walking. Which rule decides that?',
          'Make the number for [[WALK]] smaller. What happens if you take it down to zero?',
          'Lower the number little by little, and compare the measurement with the game people love each time. If it gets too small, the player never gets a rest.',
        ],
      },
      {
        baslik: 'Another game, another problem',
        gorev: `Tap **New game** in the scene. It's the same dungeon, but this time a different rule is broken.

Do the whole job again from the start: watch, guess, measure, change one rule. I won't tell you which one is broken.

When you're done, you can open the other games too. There are five in total.`,
        hints: [
          'Watch first, then look at whichever of the five measurements makes you most suspicious.',
          "If a measurement is very different from the game people love, you've found the cause. Which rule decides that number?",
          'After you change the rule, look at all five measurements. If one got better but another got worse, try a smaller change.',
        ],
      },
    ],
    testler: {
      'Yeni bir oyun açtın': 'You opened a new game',
      'Ölçüm, tahminini sınıyor': 'The measurement tests your guess',
      'Ölçüm tahminini doğruluyor': 'The measurement confirms your guess',
      'Tek bir kural değişti': 'Only one rule changed',
      'Seçtiğin ölçüm düzeldi': 'The measurement you picked got better',
      'Başka bir şey bozulmadı': 'Nothing else got worse',
      'Kurallar aynı duruyor': 'The rules are unchanged',
      'Harita aynı, en fazla üç kural değişti': 'Same map, at most three rules changed',
      'Boş yürüyüş payı': 'Share of empty walking',
      'Silahların payı': 'Share of the weapons',
      'Tuzak': 'Trap',
      'İksir': 'Potions',
      'Son odalar daha kalabalık': 'The last rooms are more crowded',
      '100 oyuncudan 70 ile 95 arası bitiriyor': '70 to 95 out of 100 players finish',
    },
    mesaj: {
      'Bu hâlâ ilk oyun. Sahnedeki "Yeni oyun" düğmesine bas.':
        'This is still the first game. Tap the "New game" button in the scene.',
      'Henüz bir sebep tahmin etmedin.': "You haven't guessed a cause yet.",
      'Tahminin var, şimdi onu sınayacak ölçümü seç.': 'You have a guess. Now pick the measurement that tests it.',
      '"{0}" sebeplerden biri değil. Sahnedeki düğmelerden seç.':
        '"{0}" isn\'t one of the causes. Pick one with the buttons in the scene.',
      '"{0}" ölçümlerden biri değil. Sahnedeki düğmelerden seç.':
        '"{0}" isn\'t one of the measurements. Pick one with the buttons in the scene.',
      'Tahminin şu: "{0}". "{1}" sorusunun cevabı bunu ne doğrular ne çürütür.':
        'Your guess is: "{0}". The answer to "{1}" can\'t prove it right or wrong.',
      'Önce bir sebep seç.': 'Pick a cause first.',
      'Önce bir ölçüm seç.': 'Pick a measurement first.',
      '{0}: {1}. Sevilen oyunda {2}. Arada büyük bir fark yok, bu sebebi ele ve başka birini dene.':
        "{0}: {1}. In the game people love it's {2}. There's no big gap, so rule out this cause and try another one.",
      '{0} kural değişmiş: {1}. Hangisinin işe yaradığını bilemezsin, birini bırak.':
        "{0} rules have changed: {1}. You can't tell which one helped, so keep only one.",
      'Kurallar hâlâ ilk halinde.': 'The rules are still the way they were.',
      'Oyunu 100 kişiden sadece {0} tanesi bitirebildi.': 'Only {0} out of 100 players could finish the game.',
      'Artık herkes bitiriyor, ölme ihtimali kalmadı.':
        "Now everyone finishes, and there's no chance of dying anymore.",
      'Kuralları değiştirmek sonraki adımın işi. {0} ilk haline dönsün.':
        'Changing the rules is for the next step. Put this back the way it was: {0}.',
      'GAME {0} olmuş, 1 kalsın.': 'GAME is now {0}. Keep it at 1.',
      'WALK {0} olmuş. Harita çizildi, 8 kalsın.': 'WALK is now {0}. The map is already drawn, so keep it at 8.',
      '{0} kural değişmiş: {1}. En fazla üç olmalıydı.': '{0} rules have changed: {1}. It should be three at most.',
      '{0}: {1}. {2} ile {3} arasında olmalıydı.': '{0}: {1}. It should be between {2} and {3}.',
      '100 oyuncudan {0} tanesi bitirdi. En az 70 olmalıydı.':
        '{0} out of 100 players finished. It should be at least 70.',
      '100 oyuncudan {0} tanesi bitirdi. En çok 95 olmalıydı, oyun fazla kolaylaştı.':
        '{0} out of 100 players finished. It should be 95 at most, so the game got too easy.',
      'const {0} satırı silinmiş ya da tırnak içinde değil.':
        "The const {0} line is gone, or its value isn't in quotes.",
      'GAME 1 ile 5 arasında olsun.': 'Keep GAME between 1 and 5.',
      'WALK 0 ile 60 arasında olsun.': 'Keep WALK between 0 and 60.',
      'WARNING 0 ile 10 arasında olsun.': 'Keep WARNING between 0 and 10.',
      'SWORD 1 ile 99 arasında olsun.': 'Keep SWORD between 1 and 99.',
      'BOW 1 ile 99 arasında olsun.': 'Keep BOW between 1 and 99.',
      'POTION 1 ile 9999 arasında olsun.': 'Keep POTION between 1 and 9999.',
      'enemies({0}) bir sayı döndürmeli.': 'enemies({0}) must return a number.',
      'enemies({0}) {1} verdi. Bir odada 0 ile 30 arası düşman olsun.':
        'enemies({0}) returned {1}. Keep each room between 0 and 30 enemies.',
      'Hep aynı silah kazandırıyor': 'The same weapon always wins',
      'Tuzağı görüp kaçmaya vakit yok': "There's no time to see the trap and dodge",
      'Bir şey olmadan geçen süre uzun': 'Too much time passes with nothing happening',
      'Toplanan altın bir işe yaramıyor': 'The gold you collect is useless',
      'Oyun ilerledikçe değişmiyor': "The game doesn't change as it goes on",
      'Hangi silah ne kadar kullanıldı?': 'How much was each weapon used?',
      'En çok kullanılan silahın payı': 'Share of the most used weapon',
      '{0}: {1}. Bir silah öbürünü boşa çıkarıyor.': '{0}: {1}. One weapon makes the other one pointless.',
      'Tuzak kaç kişiyi vurdu?': 'How many people did the trap hit?',
      'Tuzağa yakalananlar': 'Players hit by a trap',
      '{0}: {1}. Tuzak artık kimseye değmiyor, tuzak olmaktan çıktı.':
        "{0}: {1}. The trap never hits anyone now, so it isn't a trap anymore.",
      '{0}: {1}. Tuzak çok kişiyi vuruyor.': '{0}: {1}. The trap hits too many people.',
      'Süre neyle geçti?': 'Where did the time go?',
      'Boş yürüyerek geçen süre': 'Time spent just walking',
      '{0}: {1}. Oyuncu iki oda arasında hiç dinlenemiyor.':
        '{0}: {1}. The player never gets a rest between two rooms.',
      '{0}: {1}. Oyuncu sürenin çoğunda sadece yürüyor.': '{0}: {1}. The player spends most of the time just walking.',
      'Altınla ne alındı?': 'What did the gold buy?',
      'Oyuncu başına alınan iksir': 'Potions bought per player',
      '{0}: {1}. Oyuncular altınla neredeyse hiçbir şey almıyor.':
        '{0}: {1}. Players buy almost nothing with their gold.',
      '{0}: {1}. Oyuncular durmadan iksir alıyor, ölmek zorlaşıyor.':
        '{0}: {1}. Players keep buying potions, and it gets hard to die.',
      'Hangi oda ne kadar zor?': 'How hard is each room?',
      'Son iki odanın düşmanı, ilk iki odaya göre': 'Enemies in the last two rooms, compared with the first two',
      '{0} kat': '{0}x',
      '{0}: {1}. Son odalar baştakilerden zor değil.': '{0}: {1}. The last rooms are no harder than the first ones.',
      '{0}: {1}. Son odalar bir anda çok zorlaşıyor.': '{0}: {1}. The last rooms suddenly get very hard.',
      'Oyuncular ne dedi': 'What the players said',
      'Oyuncuyu izle': 'Watch the player',
      'Bu oyun': 'This game',
      'Sevilen': 'Loved game',
      'Sence sebep ne?': 'What do you think the cause is?',
      '{0}. oda': 'Room {0}',
      'Kalp {0} Altın {1}': 'Hearts {0} Gold {1}',
      '{0} sn': '{0} s',
      '"Dördüncü odada telefonu bıraktım."': '"I put my phone down in the fourth room."',
      '"Dövüşleri sevdim ama oyun bana yavaş geldi."': '"I liked the fights, but the game felt slow to me."',
      '"Bütün dövüşler birbirine benziyor."': '"All the fights feel the same."',
      '"Bitirdim ama ne yaptığımı hatırlamıyorum."': '"I finished it, but I don\'t remember what I did."',
      '"Biraz amaçsız geldi."': '"It felt a bit pointless."',
      '"Tek kalple yürüdüm, çok gerildim. Sonra da öldüm."':
        '"I walked around with one heart and got really tense. Then I died."',
      '"İlk iki oda çok iyiydi."': '"The first two rooms were great."',
      '"Sonlara doğru esnemeye başladım."': '"I started yawning toward the end."',
      '"Bu oyun çok zor."': '"This game is too hard."',
      '"Dikkat ettim ama yine öldüm."': '"I was careful and still died."',
    },
    c: [
      [
        'The total is 100 seconds, and 60 of them are walking. To find a share, you divide by the whole time.',
        [
          'You get 150 by dividing the walking time by the fighting time. The number to divide by is the sum of the two.',
          '40 is the share of fighting. The function was given the walking time.',
        ],
      ],
    ],
    hg: ['Players used the bow 9 times and the sword 4 times. The code says the sword was used most.'],
    h: [
      [
        "The bow was used 9 times. When it's the sword's turn, what is `top`?",
        'The record always stayed at 1, so the last weapon with more than 1 won. When you find a new leader, save its count too.',
      ],
    ],
    g: [
      [
        'How much of their time does the player spend walking? Make `idle_share` find out. Each event looks like `{"kind": "walk", "time": 4}`. Divide the total time of the `"walk"` events by the time of all events. If the player walked for 3 seconds and fought for 1, the result is 0.75. If there are no events, return 0.',
        'Keep two totals. One grows with every event, the other only with walking. If there are no events, what would you be dividing by?',
      ],
    ],
    kav: {
      ne: 'A symptom is what the player notices and tells you. A cause is the rule that creates it.',
      ara: 'Catch the moment you get bored in a game. What was happening on the screen, and how many seconds had it been like that?',
    },
    s: {
      s: 'Your testers say "the boss is too hard". Eight out of ten people got to the boss with 1 of their 5 health left, and died. The two who arrived with four health beat it on the first try. What do you do first?',
      o: [
        'Look at which rooms take the health away',
        "Lower the boss's health",
        'Put a health potion at the boss door',
        "Ignore the two who won, they're too good",
      ],
      n: [
        "The ones with health left beat it on the first try. The boss wasn't hard for them.",
        'It might help. But if you add it without knowing why the health was lost, the real problem stays where it is.',
        'Those two tell you the most: with enough health, the boss can be beaten.',
      ],
      a: 'The complaint points at the boss, but the data points at what comes before it. Find the room where the health is lost first, then decide what to do.',
    },
    ozet: "In the patch notes of released games, you'll often read about rules changed one at a time. If they all changed at once, nobody could tell which one helped.",
    bedel: {
      kim: [
        [
          'Someone who loved the game as it was',
          'Maybe they liked looking around on the long walks. Ask the people who love it before you change it.',
        ],
        [
          'Someone waiting for something big and new',
          "One changed number won't feel like much to them. Explain what you changed and why in the patch notes.",
        ],
        [
          'Someone who plays differently from you',
          'The 60 players you measured may not be like them. Watch someone who plays their way too.',
        ],
      ],
      feda: 'You gave up fixing every problem at once. Trying one thing at a time takes longer, but you know what worked.',
    },
    tasarim: {
      fikir: `In all five games the player felt the same thing, and the cause was different every time.

Follow the same order in your own game. When someone says "boring", don't add a new enemy or a new weapon right away. Watch first, guess a cause, and find a number that could prove it wrong.

The numbers here are for this dungeon. In an exploration game, a long walk can be the game itself. Look at your own game to choose what to compare it with.

If you have a level in My game, have a friend play it now and try these four steps there.`,
      kaynak: [
        ['The MDA paper', 'https://users.cs.northwestern.edu/~hunicke/MDA.pdf'],
        ['Ian Schreiber, Game Balance Concepts (free course)', 'https://gamebalanceconcepts.wordpress.com/'],
      ],
    },
    zor: {
      title: "The map won't change",
      gorev: `The first game's map got bigger, and it's now 8 seconds between two rooms. There's too much empty walking again. This time the easy way is closed: the map is already drawn, so [[WALK]] won't change.

The cause and the measurement are already picked. Fix the game with the other rules.

- Keep [[WALK]] at 8 and [[GAME]] at 1.
- Change **at most three** of the other rules: [[WARNING]], [[SWORD]], [[BOW]], [[POTION]] and [[enemies]].
- Empty walking should be at least 10% and at most 40% of the time.
- The share of the most used weapon should stay between 40% and 75%.
- Players hit by a trap should stay between 2% and 55%.
- Potions bought per player should stay between 0.5 and 3.4.
- The last two rooms should have between 1.3 and 5.6 times as many enemies as the first two.
- Out of 100 players, **at least 70 and at most 95** should finish the game.

You can check each of the five numbers with the measurement buttons in the scene. The tests tell you how many players finish.`,
      hints: [
        'The share of walking is one number divided by another. The top one is fixed, so which one can you make bigger?',
        "When the player isn't walking, what do they do the most? Find the rules that make that take longer.",
        'Once the share is right, look at how many players finish. Use your third change to help the player live longer. A small step may be enough.',
      ],
      ozet: 'During development, the map or the animations may already be finished and expensive to change. Then you try to solve the problem with the numbers that are cheap to change.',
    },
  });

  D('bos-b', {
    k: "There's no starter code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `Add a secret move, like the ones in fighting games.

- The character can walk and fall.
- Pressing **down, right, fire** in order makes it leap to the right. The leap should be much faster than walking, but short.
- **Down, left, fire** does the same move to the left.
- If there's more than half a second between keys, the move doesn't happen.
- It doesn't happen if the order is wrong either. Other keys pressed before the sequence shouldn't cause a problem.

Before you write a separate [[if]] for every key, think: could you write down the last keys the player pressed somewhere?`,
    hints: [
      'Keep the last keys pressed in a list. Also count how many seconds have passed since the last press.',
      'Every frame, check the four keys with `is_action_just_pressed`. Add the pressed one to the list and reset the time. When half a second passes, empty the list.',
      'When fire is pressed, look at the last three elements of the list. `slice(-3)` gives you the last three, and you can compare two lists with `==`.',
    ],
    testler: {
      'Sağa sola yürür, bırakınca durur': 'It walks left and right, and stops when you let go',
      'Havadan bırakınca yere iner': 'It lands when dropped from the air',
      'Aşağı, sağ, ateş: sağa atılır': 'Down, right, fire: it leaps right',
      'Aşağı, sol, ateş: sola atılır': 'Down, left, fire: it leaps left',
      'Kısa sürer': "It's short",
      'Biraz yavaş basınca da çıkar': 'It works when you press a bit slowly too',
      'Çok yavaş basınca çıkmaz': "It doesn't work when you press too slowly",
      'Yanlış sırada çıkmaz': "It doesn't work in the wrong order",
      'Öncesinde başka tuş olsa da çıkar': 'It works even if other keys came before',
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
      'Sola atıldı.': 'It leaped left.',
      'Üç tuşa sırayla bastım, atılma çıkmadı.': 'I pressed the three keys in order and there was no leap.',
      'Atılma yürümekten pek hızlı değil.': "The leap isn't much faster than walking.",
      'Sola atılması gerekirken sağa gitti.': 'It should leap left, but it went right.',
      'Bir saniye geçti, atılma hâlâ sürüyor.': 'A second has passed and the leap is still going.',
      'Tuşların arasında 0,3 saniye bıraktım, atılma çıkmadı.':
        'I left 0.3 seconds between the keys and there was no leap.',
      'Tuşların arasında 0,7 saniye bekledim, atılma yine de çıktı.':
        'I waited 0.7 seconds between the keys and it leaped anyway.',
      '{0} bastım, yine de atıldı.': 'I pressed {0}, and it leaped anyway.',
      'sağ, aşağı, ateş': 'right, down, fire',
      'sağ, ateş': 'right, fire',
      'aşağı, ateş, sağ': 'down, fire, right',
      'Önce sağa ve aşağıya bastım, sonra doğru sırayı girdim. Atılma çıkmadı.':
        'I pressed right and down first, then entered the right sequence. There was no leap.',
    },
    ozet: 'For the special moves in Street Fighter, the game looks at the last keys you pressed. The same function can catch a cheat code too.',
    plan: [
      'Collect the last keys pressed in a list.',
      'If nothing is pressed for a while, forget the list.',
      'If the end of the list matches the recipe, start the leap.',
      'Walking stays quiet during the leap and comes back when it ends.',
    ],
  });

  D('ara-zehir', {
    ara: "Practice task. The enemy class is ready, you'll write the swamp.",
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    gorev: `Enemies are walking to the right along a straight path. From 40 to 60, the path is a poison swamp. Both ends belong to the swamp.

[[update(delta)]] in [[Swamp]] is called every frame:

- First, every enemy walks: [[speed]] per second.
- Then the ones standing in the swamp lose 10 health per second.
- An enemy that runs out of health leaves the [[enemies]] list, and [[gold]] goes up by 5.

Several enemies can die in the same frame.`,
    hints: [
      'Write the three jobs separately: move them, poison them, take out the dead. Run the tests after each one.',
      'If you delete an element while looping over an array, you skip the next one. What happens if two enemies side by side die?',
      "Instead of deleting, make a new list of the ones still alive. Give gold for the ones that don't make it into the list.",
    ],
    testler: {
      'Düşman yürür, bataklık dışında can kaybetmez': 'An enemy walks and loses no health outside the swamp',
      'Bataklıkta yarım saniyede 5 can': '5 health in half a second in the swamp',
      'Önce yürür, sonra zehirlenir': 'It walks first, then gets poisoned',
      'Canı biten çıkar, 5 altın gelir': 'An enemy out of health is removed and gives 5 gold',
      'Yan yana üç düşman aynı anda ölür': 'Three enemies side by side die at once',
    },
    ozet: 'In tower defense games, a slow enemy loses more health in a swamp. The same swamp does very little to a fast one, so the player has to find another answer for it.',
  });

  D('boss-b', {
    k: `This time you're writing the code of a small **tower defense** game! Enemies will walk, towers will shoot, and dead enemies will drop gold.

The enemy is ready. The tower and the game are empty. Don't write them all at once, run the tests after each part.`,
    gorev: `The path is a straight line. Enemies walk from 0 to [[PATH]] = 100. These are all the rules:

- A tower hits the living enemy in its range that's **farthest ahead**. After a shot it waits [[interval]] seconds. It doesn't wait before the first shot.
- A dead enemy leaves the path and drops 10 gold.
- An enemy that reaches [[PATH]] leaves the path and takes 1 health from the player.
- In each frame, the enemies walk first, then the towers shoot. An enemy that's shot dead at the end of the path doesn't take any health.

In the [[Tower]] class, [[target(d)]] returns the enemy to hit, or [[null]] if there isn't one. [[Tower.update]] and [[Game.update]] are called every frame. You decide which variables to keep inside them.`,
    hints: [
      'In `target`, skip the dead ones and the ones too far away (`absf(e.x - _pos_x) > _range`) with `continue`. Out of the rest, keep the one with the biggest x.',
      "`Tower.update` should check two things first: is it still waiting, and is there no target? In both cases, leave the function. Otherwise, hit the target and start the wait again. If you write `_wait += _interval`, the time left over in the frame isn't lost.",
      "In `Game.update`, don't delete elements while you loop over the list. Put the ones still alive into a new `remaining` array and write `enemies = remaining` at the end.",
    ],
    testler: {
      'En ilerideki hedeflenir': 'The enemy farthest ahead is targeted',
      'Menzil dışı hedeflenmez': "Enemies out of range aren't targeted",
      'Ateş hızı': 'Fire rate',
      'Kaçan düşman can götürür': 'An enemy that gets away takes health',
      'Vurulanlar altın kazandırır': 'Enemies shot down give gold',
      'Aynı karede iki kaçak': 'Two get away in the same frame',
      'Canı bitmiş düşman hedeflenmez': "A dead enemy isn't targeted",
    },
    ozet: 'Add graphics to this code and you have a tower defense game you can play.',
    boss: 'Clock Tower',
    plan: [
      'The enemy is ready. Start with the tower: only <code>target</code> at first. Skip enemies that are out of range or dead, and keep the one farthest ahead. Three tests pass with this.',
      "The tower's shooting: lower the wait. If it's still waiting, leave. If there's no target, leave. Then shoot and set the wait again.",
      'In the game, write only the walking and the enemies that get away first, and try it without towers.',
      'Then add the towers and the gold for dead enemies. The order matters: walk, shoot, the dead, the ones that got away.',
      "Don't delete from the enemy list while you loop over it. Make a new list out of the ones that are left.",
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
