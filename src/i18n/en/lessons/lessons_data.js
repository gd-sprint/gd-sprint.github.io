/* lessons_data.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('dizi', {
    yazi: {
      "# 30, sayım 0'dan başlar": '# 30, counting starts at 0',
      '# 3, kaç eleman var': '# 3, how many elements there are',
      '# sırayla hepsi': '# all of them, in order',
      '"ok"': '"arrow"',
    },
    b: {
      s: 'The three rooms in the ice level are at -5, -2 and -9 degrees. This code looks for the warmest one. What does it find?',
      o: ['0', '-2', '-9', '-5'],
      n: [
        'That really is the warmest room. But the code compares -2 with 0, and -2 is smaller.',
        '-9 is the coldest room. The code looks for the largest number, not the smallest.',
        '-5 is the first number in the list. The code starts its search from 0.',
      ],
      a: "The code found 0, but no room is at 0 degrees. The search started from 0, so none of the negative numbers could beat it. A list in square brackets is called an array, and Godot's name for it is [[Array]].",
    },
    nasil: [
      'This array holds the health of three characters.',
      'Counting starts at 0. The first item is [[health[0]]], the second is [[health[1]]].',
      '[[size()]] gives the number of items.',
      '[[for]] goes through the items in order. On each turn, [[h]] is the next health value, and [[if]] checks each one.',
    ],
    k: `An array ([[Array]]) is a list that holds several values in order.

Think of a high score table. If you make a separate variable for each player's score, you have to change the code every time a new player shows up. Keep the scores in an array and the same code works no matter how many there are:

~~~
var scores = [40, 75, 12]
var passed = 0
for s in scores:
    if s >= 30:
        passed += 1
print(passed)          # 2
print(scores.size())   # 3
~~~
On each pass, the loop puts the next score into [[s]]. This example counts the scores of 30 and above. [[size()]] tells you how many elements the array has.

### Getting a single element
You read elements by their number, called the index. Counting starts at 0:

- [[scores[0]]] is the first element, 40.
- [[scores[-1]]] is the last element, 12.
- [[scores.append(5)]] adds a new element to the end.

In an array of three elements, the last index is 2. If you write [[scores[3]]], the game gives an error.

### Where should a search start?
When you add things up, 0 is a good place to start because it doesn't change the result. When you look for the largest number, 0 can mislead you. If every number is negative, none of them beats 0, and you end up with a number that isn't in the array. So take the first element and compare the rest with it.

If the array might be empty, check that before you read the first element. In this lesson, the [[largest]] function never gets an empty array, but [[total_damage]] can.`,
    d: `**Copying an array:** [[var b = a]] doesn't create a new array. Both names point to the same one, so [[b.append(3)]] changes [[a]] too. If you want a separate array, use [[a.duplicate()]]. In the code below [[c]] is a copy like that, and the 3 added later doesn't show up in it.

**Empty arrays:** Wherever you write [[list[0]]], ask yourself whether the array could be empty. When the last enemy dies, for example, the enemy list is empty and that line gives an error.

**The speed of adding:** Adding to the end is fast. [[pop_front()]] and [[insert(0, x)]] shift every element over. You won't notice with ten elements, but with thousands the game slows down.`,
    gorev: `The score screen needs two numbers.

- [[largest(list)]]: the largest number in the array. The array is never empty, but every number in it might be negative. No [[max()]] here, do the search yourself.
- [[total_damage(strikes)]]: all the hits added together. If there are no hits, 0.`,
    hints: [
      'If someone showed you cards one at a time, how would you find the highest? What number would you have in mind after the first card?',
      'Keep the largest number so far in a variable. Start with the first element of the array: [[list[0]]].',
      "Go through the list from start to end. If a number is larger than the one you're keeping, keep that one instead. The total goes through the list the same way, but starts from 0.",
    ],
    testler: {
      'Hepsi negatif: largest([-5, -2, -9]) → -2': 'All negative: largest([-5, -2, -9]) → -2',
      'Hazır max() ya da sort() olmadan, döngüyle': 'With a loop, without the built-in max() or sort()',
      'Aradaki küçük kayıp seriyi bozmuyor': "A small loss in between doesn't break the run",
      'Büyük kayıp seriyi bölüyor': 'A big loss splits the run',
      'Hepsi artı': 'All positive',
      'Hepsi eksi': 'All negative',
      'Tek tur': 'A single round',
      'En iyi seri başta': 'The best run is at the start',
      'Eski listeye dokunmuyor': 'Leaves the original list alone',
    },
    mesaj: {
      'Bu derste max() kullanma, döngüyle bul.': "Don't use max() in this lesson. Find it with a loop.",
      'Bu sefer hazır sort ya da reduce yok, diziyi döngüyle gez.':
        'No built-in sort or reduce this time. Go through the array with a loop.',
      'Diziyi bir döngüyle gez.': 'Go through the array with a loop.',
    },
    ozet: 'To find the nearest enemy, you keep the nearest one so far and swap it when a nearer one turns up.',
    c: [
      [
        '`append` adds 16 to the end, so the array has 4 elements. `-1` gives you the last element, which is now 16.',
        [
          "That's how it was before 16 was added. `print` runs after that.",
          'The last element is right, but adding 16 brought the count up to 4.',
        ],
      ],
      [
        'When the first element goes, the others move up one place. A turn-based game answers "whose turn is it?" this way.',
        [
          'The orc was at index 0, and `remove_at(0)` removed it.',
          'The slime did move to the front. But the orc is gone, so there are 2 enemies left.',
          "The ogre moved up one, but it's still behind the slime, at index 1.",
        ],
      ],
      [
        "`c` is a copy of the number, so changing it doesn't touch the array. To change the array, you'd write `healths[i] -= 5`.",
        [
          '`c` is what goes down. The new value is never written back to the array.',
          'The loop treats both elements the same way. Nothing is written to the array for the first one either.',
        ],
      ],
    ],
    hg: [
      'Three enemies have 7, 3 and 9 health. The weakest should come out as 3, but the code says 0.',
      "You saved at levels 3, 6 and 9. The game should continue from the last one, but that save won't load.",
      'You saved your bag, then put a bomb in it. The save should only have the rope, but the bomb is in there too.',
    ],
    h: [
      [
        'Is any of 3, 7 and 9 less than 0? Where does `best` get its first value?',
        'All the numbers are greater than 0, so `best` never changed. Start the search with the first element of the array and it finds 3.',
      ],
      [
        "There are three saves, and the first one has index 0. What's the index of the last one?",
        "An array of three elements has the indexes 0, 1 and 2. There's no `d[3]`, so the game gave an error. `d[-1]` is a shorter way to write it.",
      ],
      [
        'The bomb was only added to the bag, but it shows up in the record too. Are the record and the bag really two separate arrays?',
        '`record` was a second name for the same bag, so the record changed along with it. `duplicate()` gives you a separate copy.',
      ],
    ],
    g: [
      [
        'The score screen should show the average score too. `average(d)` should return the average of the array, or `0.0` if the array is empty.',
        'The average is the total divided by the number of elements. What would you be dividing by if the array is empty?',
      ],
      [
        "Where in the bag is the item? `find_place(d, name)` should return its position, counting the first one as 0. If the item isn't there, return -1.",
        "The element alone isn't enough, you need its index too. Try looping over the indexes.",
      ],
      [
        'In a rhythm game, `true` is a hit and `false` is a miss. `longest_streak(d)` should return the largest number of hits in a row with no miss in between.',
        '`streak` holds the current streak and `best` holds the longest one. Which of them goes back to zero on a miss?',
      ],
    ],
    zor: {
      title: 'Best run',
      gorev: `A list holds the points a player got in each round. In some rounds they lost points, and those are negative.

[[best_run(list)]] should find the rounds **in a row** that earned the most and return their total.

- For [[[-2, 3, -1, 4, -5]]], it's 6: the third round is negative, but 3, -1 and 4 together make 6.
- Pick at least one round. If they're all negative, the round that lost the least wins.
- The list is never empty.`,
      hints: [
        'You can simply try every run. One loop picks where the run starts, and a loop inside it picks where it ends.',
        "There's a shorter way too. As you go from start to end, is it better to continue the current run or to start a new one?",
        'If the best total starts at 0, what do you get for a list where everything is negative? How did [[largest]] start?',
      ],
      ozet: 'Guitar Hero shows your longest streak on the screen. Even after finishing the song, players go again to make that number bigger.',
    },
  });

  D('sozluk', {
    yazi: {
      '"ok"': '"arrow"',
      '# değiştir ya da ekle': '# change it or add it',
      '# var mı? true': '# is it there? true',
      '# yoksa 0 say': '# count it as 0 if missing',
      '# kaydı sil': '# delete the entry',
    },
    b: {
      s: 'Your bag has potions and arrows but no key. The door asks the bag, "How many keys do you have?" What happens?',
      o: [
        'It gives an error and the game stops there',
        'It prints 0, because there are none',
        'It prints an empty line and the game goes on',
      ],
      n: [
        'You\'re thinking "there are none, so it must be 0." But the bag has no entry for keys at all, not even a 0.',
        "When square brackets can't find the entry, they don't quietly move on. They give an error.",
      ],
      a: "This is a dictionary, and Godot's name for it is [[Dictionary]]. It keeps values under names, and it gives an error if the name you look for isn't there. You can ask whether it's there first with [[has]], or use [[get]] to say \"give me 0 if it's missing.\"",
    },
    nasil: [
      'In a dictionary, every value has a name. Here the name is "potion" and the value is 2. This name is called a key.',
      'You use the name to get to the value. There are now 3 potions.',
      'There was no "arrow" in the bag, so this line adds it. If it had been there, its number would change to 5.',
      "[[has]] checks whether the name is in the bag. When the name is in a variable, you don't use quotes. There's no sword, so it prints [[false]].",
      "[[get]] gives you the value. If the name isn't in the bag, you get the number after the comma, here 0.",
      '[[erase]] removes "arrow". Now [[has]] gives [[false]] for it too.',
    ],
    k: `A dictionary ([[Dictionary]]) stores each value together with a name. That name is called the key.

Say you want to know how many potions are in the bag. If the bag were an array, you'd look through every item until you found the potions. With a dictionary, you ask for them by name. The item's name is the key, and how many you have is the value:

~~~
var env = {"potion": 2, "arrow": 10}
env["potion"] += 1            # 3
env["key"] = 1                # a new item
print(env.has("sword"))       # false
print(env.get("sword", 0))    # 0
env.erase("arrow")            # delete the arrows
~~~

### Line by line
- [[env["potion"]]] gives you the number of potions. You can change the number the same way.
- [[env["key"] = 1]] creates a new entry, because there wasn't one with that name.
- [[has]] checks whether the name is in the dictionary.
- [[get]] gives you the value. If the name isn't there, you get the second value you wrote, 0 here.
- [[erase]] deletes the entry, name and all.

[[get]] only reads. Asking for the sword gives you 0, but it doesn't add a sword to the bag.

### A common mistake
If you read a missing name with [[env["sword"]]], the game gives an error. [[env["sword"] += 1]] gives the same error, because it has to read the old value first. When you're not sure the name is in the dictionary, use [[has()]] or [[get()]].`,
    d: `**Array or dictionary?** If you're asking "which position?", use an array. If you're asking "which one?", use a dictionary. A dictionary finds a name right away, while an array searches from start to end.

**Typos:** A dictionary doesn't catch a misspelled name. [[env["potoin"] = 1]] gives no error, it creates a new entry. That's why things with a fixed set of fields, like an enemy or a weapon, are usually written as a class. There, Godot tells you when a name is wrong.

**Typed dictionaries:** Since Godot 4.4 you can write [[Dictionary[String, int]]]. The keys in this dictionary are strings and the values are whole numbers, and putting in the wrong type gives an error.

The [[for]] loop below gives you one key on each pass. To read the number, we look that key up in the dictionary.`,
    gorev: `The player's bag is a dictionary. The item's name is on the left, and how many there are is on the right.

- [[add_item(env, name, amount)]]: if the bag has 2 potions and 1 more comes in, it should have 3. You should also be able to add an item that isn't in the bag yet. Return the bag.
- [[use_item(env, name)]]: use up one of the item and return [[true]]. If the item isn't there, return [[false]]. When the last one is used, the item's name should be removed from the bag.`,
    hints: [
      "If the item isn't in the bag, how many would you say there were before?",
      "[[env.get(name, 0)]] gives you the old number, or 0 if there isn't one. When you use an item, ask with [[has]] first. After lowering the number, check how many are left.",
      'To add, get the old number, add to it and write it back. After using one, if the number is down to 0, delete the item with [[erase]]. Also return whether the item could be used.',
    ],
    testler: {
      'Aynı eşya iki kez eklenince adetler toplanır': 'Adding the same item twice adds up the amounts',
      'Kullanınca 1 azalır': 'Using one lowers the number by 1',
      'Son eşya kullanılınca anahtar silinir': 'Using the last one deletes the key',
      'Malzeme yetince eşya yapılıyor': 'With enough materials, the item is made',
      'İkinci malzeme eksikse hiçbir şey harcanmıyor': 'If the second material is missing, nothing is spent',
      'Miktar yetmeyince de olmuyor': "Having too little doesn't work either",
      'Tükenen malzeme siliniyor': 'A material that runs out is removed',
      'Aynı eşyadan ikincisi üstüne ekleniyor': 'A second copy of an item is added to the first',
    },
    ozet: 'Shop prices, item stats and save files are usually kept in dictionaries too.',
    c: [
      [
        'The potion was already there, so its number became 3. `"arrow"` is a new entry, so the dictionary has 2 keys.',
        [
          '1 was added to the potions, and `print` runs after that.',
          '`"arrow"` got a new entry of its own. `size()` counts that one too.',
        ],
      ],
      [
        "`get` only looks. It can't find the arrows, so it gives you 5, but it doesn't add anything to the dictionary.",
        [
          '5 is only the answer you were given. The dictionary still has one entry, the rope.',
          "The second value says what to give when the name is missing. Here that's 5, not 0.",
          "You'd get null if there were no second value. Here it's 5.",
        ],
      ],
      [
        'The loop goes through the keys. The same name is looked up in both the bag and the prices: 2 × 20 + 3 × 5 = 55.',
        [
          '25 would be right if you had one of each item. The bag has 2 potions and 3 arrows.',
          "The 5 items don't all cost the same. Each item's count is multiplied by its own price.",
          '5 is the number of items in the bag. The code multiplies by the prices too.',
        ],
      ],
    ],
    hg: [
      'You have 3 arrows in your bag and no potions. The total should be 3, but the game gives an error while looking for potions.',
      'You have 4 potions and 6 arrows in your bag. That makes 10 items, but the count fails right at the start.',
      'You turned the sound down from 80 to 30. The game still plays at 80.',
    ],
    h: [
      [
        'Does the bag have an entry for potions? How is the number of potions being read?',
        'Reading a missing key with square brackets gives an error. `get("potion", 0)` gives 0 when there\'s no entry, and the game goes on.',
      ],
      [
        'What is `name` on the first pass of the loop, a number or a string?',
        'On a dictionary, `for` gives you the key, which is the string "potion". To get how many there are, write `env[name]`.',
      ],
      [
        'The sound was turned down to 30, but the screen says 80. Compare the keys on the two lines letter by letter.',
        'A name with a capital S counts as a different key. Godot made a new entry without a warning, and the volume the player turned down stayed the same.',
      ],
    ],
    g: [
      [
        'Two players are putting their items in one chest. `merge_lists(a, b)` should combine the two inventories and add up the counts of matching items.',
        "Add every item in `b` to `a`. If `a` doesn't have the item at all, what should its old count be?",
      ],
      [
        'A crafting table: `is_enough(bag, recipe)` should return `true` if the bag has enough of every material in the recipe.',
        "One missing material is enough for `false`. Don't forget materials that aren't in the bag at all.",
      ],
      [
        "A shop: `buy(gold, prices, name)` should return the gold left after the purchase. If the shop doesn't have that item or you can't afford it, the gold stays the same.",
        'There are two cases where nothing is bought. Which one should you check before you read the price?',
      ],
    ],
    zor: {
      title: 'Blacksmith',
      gorev: `The player gives materials to a blacksmith, who makes an item. Write [[craft(env, recipe, name)]]. [[recipe]] is a dictionary that says how much of each material is needed, like [[{"wood": 2, "iron": 1}]].

- If there's enough of **all** the materials, use them up, add [[name]] to the bag and return true.
- If even one is short, **nothing in the bag should change**, and it returns false.
- The name of a material that runs out should be removed from the bag.`,
      hints: [
        'If the blacksmith takes the wood and then notices the iron is missing, the player has lost their wood.',
        'Split the job in two. Only look on the first pass, and spend on the second.',
        'You already have [[add_item]] and [[use_item]]. How many times should [[use_item]] be called when you spend?',
      ],
      ozet: "In Minecraft, if you don't put enough materials on the table, the result slot stays empty and you lose nothing.",
    },
  });

  D('filtre', {
    yazi: {
      '"Kapıyı bul"': '"Find the door"',
      '"- Kapıyı bul"': '"- Find the door"',
      '"Kaç"': '"Run"',
      '"- Kaç"': '"- Run"',
      '"Saklan"': '"Hide"',
      '"- Saklan"': '"- Hide"',
      '"ok"': '"arrow"',
    },
    b: {
      s: 'You filtered the enemy with 0 health out of the list, then printed the list. What do you see?',
      o: ['[30, 0, 12]', '[30, 12]', '[0]'],
      n: [
        "That's what the filtered list looks like. But the code doesn't store it anywhere, and it prints the old list.",
        'The condition keeps health above 0, not the 0 itself. And the list that gets printed is still the old one.',
      ],
      a: "[[filter]] doesn't change the old list, it gives you a new one. You didn't store the new list, so it was lost. The [[func(c): return c > 0]] in the parentheses is a small function with no name. It asks \"does this one stay?\" for each element. It's called a lambda.",
    },
    nasil: [
      '[[func(x): return x > 5]] is a small function with no name. [[x]] is each item in turn.',
      '[[filter]] keeps an item if the function gives [[true]]. 4 is left out.',
      '[[map]] replaces each item with the value the function gives.',
      "Both give a new array. [[a]] hasn't changed.",
    ],
    k: `A lambda is a small function with no name. You use it to tell the built-in list functions what to do.

Say you want to show only certain enemies at the end of a level. The lambda says which ones stay, and the built-in function goes through the list:

~~~
var n = [4, 12, 7]
print(n.filter(func(x): return x < 10))
# [4, 7]
print(n.map(func(x): return x * 3))
# [12, 36, 21]
~~~
Godot calls the lambda once for each element and passes the element in as [[x]].

- [[filter]] keeps the elements the lambda says [[true]] to.
- [[map]] replaces each element with the lambda's result.

Neither of them changes the old array. They give you a new one, so remember to store the result in a variable or [[return]] it. The [[return]] inside the lambda matters too. Without it, the result is null.

### Sorting
[[sort_custom]] sorts the array itself. It gives the lambda two elements and asks, "should [[a]] come first?"

~~~
# smallest to largest
list.sort_custom(func(a, b): return a < b)
~~~
If two elements tie on one thing, you can compare [[a]] and [[b]] by a second one. If the lambda gets long, go to the next line and indent it by one tab.

Don't use [[<=]] here. If two equal elements both get [[true]], each of them wants to come before the other and the sorting breaks. If you want the original array to keep its order, make a copy first.

### Keeping a function in a variable
If you write a function's name without parentheses, it doesn't run. You get the function itself, and that's called a [[Callable]]. You can keep it in a variable or an array, or pass it to another function. To run it, you write [[call]]:

~~~
func twice(x):
    return x * 2

func _ready():
    var f = twice
    print(f.call(5))   # 10
~~~
When you apply several functions one after another, the order changes the result. Start with 10 damage, add 5 and then multiply by 2, and you get 30. Multiply first and then add, and you get 25.

### Giving a value ahead of time
[[bind]] attaches a value to a function before it's called. It's handy for buttons:

~~~
var choose = choose_item.bind(3)
button.pressed.connect(choose)
~~~
When the button is pressed, [[choose_item(3)]] runs.`,
    d: `[[filter]] and [[map]] give you an array, so you can put a dot after them and keep going. The first [[print]] below picks the ones that are alive, then adds up their health.

- [[reduce]] boils an array down to a single value, such as its total. The 0 at the end is the number the addition starts from.
- [[any]] asks "is at least one like this?"
- [[all]] asks "are they all like this?"

Only one element in the array is 0, so [[any]] gives true and [[all]] gives false.

If a lambda grows past two lines, consider a plain [[for]] loop. It's often easier to read.`,
    steps: [
      {
        baslik: 'Filter and change',
        gorev: `The level is over, so tidy up the lists.

- [[living_enemies(healths)]]: keep only the health values above 0, in the same order.
- [[double_value(list)]]: twice each number, in the same order.

Don't change the array you're given. Return the result as a new array. You can write it with a loop or with a built-in function.`,
        hints: [
          'In the first one, some elements go away. In the second, they all stay but change. Which is a job for [[filter]], and which for [[map]]?',
          'With a loop, make an empty array and add the right ones with [[append]]. With built-in functions, use [[filter]] and [[map]].',
          "The lambda in [[filter]] returns a condition: does this element stay? The lambda in [[map]] returns the element's new value.",
        ],
      },
      {
        baslik: 'Who should the tower shoot?',
        gorev: `Enemies reach the tower like this: [[{"name": "orc", "health": 30, "distance": 120.0}]]

[[target_order(d)]] should return the enemies' **names** in the order they'll be shot. Lower health goes first. If the health is equal, the closer one goes first.

The order of the array you're given shouldn't change.`,
        hints: [
          "Put two enemies side by side. What do you compare first, and what if that's equal?",
          '[[sort_custom]] sorts the array itself. Make a copy with [[duplicate()]] first, then sort the copy. Finally, pull out the names with [[map]].',
          'The lambda takes two enemies and answers "does the first one go ahead?" If their health is different, compare health. If it\'s the same, compare distance.',
        ],
      },
      {
        baslik: 'Chain the effects',
        gorev: `The sword's damage goes through a few effects: poison adds 5, rage multiplies by 2. More are coming tomorrow.

[[apply(value, effects)]] should pass the damage through all of them in order. [[effects]] holds functions. The result of one goes into the next, and with no effects the number stays the same.`,
        hints: [
          'Go through the effects in order with a loop. What do you give each one, and where do you put the result?',
          'Run the function you get from the list with [[call]].',
          'The result of one effect should go into the next. For that, [[value]] has to be updated on every pass.',
        ],
      },
    ],
    testler: {
      'Verilen dizi aynı kaldı': 'The given array stayed the same',
      'Az canlı önce, eşitlikte yakın önce': 'Lower health first, closer first on a tie',
      'Etkiler sırayla: (10 + 5) * 2': 'Effects in order: (10 + 5) * 2',
      'Sıra değişince: 10 * 2 + 5': 'In the other order: 10 * 2 + 5',
      'Toplanıyor ve değerine göre diziliyor': 'Items are grouped and sorted by rarity',
      'Sıra order listesinden geliyor': 'The order comes from the order list',
      'Aynı değerde alfabetik': 'Alphabetical within the same rarity',
      'Gelen çanta değişmiyor': "The given bag doesn't change",
      'Boş çanta': 'An empty bag',
    },
    ozet: 'Clearing dead enemies out of a list is a job for <code>filter</code>. Putting every price in the shop on sale is a job for <code>map</code>. And a lambda decides how the inventory is sorted.',
    c: [
      [
        '`filter` puts the even numbers in a new array. The original array still has 4 elements.',
        [
          '2 is the size of the new array. The code prints the size of `d`.',
          'The condition keeps numbers that leave 0 when divided by 2. 1 and 3 are filtered out, not kept.',
        ],
      ],
      [
        "`map` replaces each element with the lambda's answer, which is true or false here. `filter` looks at that answer and keeps or drops the element.",
        [
          "`map` doesn't drop elements. Three elements go in, three answers come out.",
          'The two lines are swapped. `map` is printed first.',
        ],
      ],
      [
        'If no enemy is alive, `right` is empty and the wave ends. In the second list, one with 3 health is still standing.',
        [
          '`is_empty()` asks "is nobody left?", not "is anybody left?"',
          'Both health values in the first list are 0. With both filtered out, an empty array is left.',
        ],
      ],
      [
        "The lambda takes a copy of `n` as it is at that moment, so the `n` outside doesn't change. If you want to share the number, keep it in an array, a dictionary or a class variable.",
        [
          'The lambda ran twice, but it increased its own copy.',
          "The first call doesn't touch the `n` outside either.",
        ],
      ],
      [
        '`bind(7)` adds the value at the end, so `power` is always 7. You give the target on each call.',
        [
          'The value from `bind` comes after the one you give, not before it.',
          '`attack` is called twice, and the second target is the slime.',
          '"slime" is the target of a separate call. In the first call, `power` is 7.',
        ],
      ],
      [
        'First 5 is filtered out, leaving 12 and 8. `reduce` starts adding from the 100 you gave it: 100 + 12 + 8.',
        [
          '12 + 8 is right, but the addition starts from 100, not from 0.',
          "5 isn't greater than 6, so it never gets added.",
          '100 is only the start. The two remaining hits are added on top.',
        ],
      ],
    ],
    hg: [
      'Enemies with no health left should leave the list. The middle one is dead but still on it.',
      'The power-up should double every damage value. 5 and 10 should become 10 and 20, but there are no numbers left at all.',
      "Swords with no durability left should be thrown away. You're left with only the broken one.",
      "The list should go from smallest to largest. After sorting, it's still mixed up.",
      "The power-up should double damage values of 4 and 5. Right now there's an error, and neither one changes.",
      'Every price in the shop should triple. After the raise, the prices are gone.',
    ],
    h: [
      [
        '`filter` found the ones that are alive, but where did the result go?',
        "`filter` doesn't touch the array you have, it gives you a new one. Store that in `healths` and the printed list changes too.",
      ],
      [
        'The array has null where the numbers should be. Does the lambda give back the result it calculates?',
        'A lambda is a function too. Without `return` it gives back null, so both elements of the array became null.',
      ],
      [
        'Does `filter` throw away the ones that match the condition, or keep them?',
        'The condition in `filter` describes what stays. This one described what to throw away, so you were left with only the broken item.',
      ],
      [
        '`sort_custom` asks the lambda "should a come first?" What kind of answer does the lambda give?',
        '`sort_custom` expects true or false, not a number. `a < b` puts the smaller one first.',
      ],
      [
        "`map` will call the function for each element itself. Are you giving it the function, or the function's result?",
        'With the parentheses, the function was called right there, and without a value. `map` wants the function itself, so you only write its name.',
      ],
      [
        '10 and 20 are multiplied by three, but null is printed. Does the result make it out of the lambda?',
        'A lambda is a function, so it has to give its result back with `return`. Without it, the calculation is thrown away and the array fills with null.',
      ],
    ],
    g: [
      [
        'Armor lowers incoming damage. `armored(damages, armor)` should subtract the armor from each hit without going below 0. Then it should drop the hits that are 0.',
        'There are two jobs here: change every number, then filter some out. The order matters.',
      ],
      [
        'The turret only shoots targets within reach. `near_ones(d, reach)` should return the distances that are shorter than the reach or equal to it.',
        'An enemy standing exactly at the limit gets shot too. Which comparison lets that one in?',
      ],
      [
        'The quest list should show up as bullet points. `bullet_points(d)` should add `"- "` to the start of each element: `["Find the door"]` → `["- Find the door"]`.',
        "The number of elements doesn't change, but each one turns into a different string. Which built-in function did that?",
      ],
      [
        'You need a function that picks the best weapon, but "best" is different for every player. `best(d, score)` should return the element with the highest `score.call(x)`. The array is never empty.',
        'Compare the scores, but return the element itself at the end, not its score.',
      ],
      [
        '`repeat_text(n, f)` should call the function `f` with every number from 0 to n - 1 and put the results in an array, in order.',
        'If `n` is 3, `f` gets 0, 1 and 2 in turn. How did you run a function kept in a variable?',
      ],
      [
        '`count_items(d, condition)`: how many elements does `condition` say `true` to? Return that number.',
        "You don't write the condition, it comes ready-made in `condition`. Ask it about each element.",
      ],
    ],
    zor: {
      title: 'A tidy bag',
      gorev: `[[bag_lines(items, order)]] should turn a messy bag into lines ready for the screen. The items come like this: [[{"name": "sword", "rarity": "common"}]]

- Items with the same name go on one line: [["sword x2"]]. A single one is written like [["bow x1"]].
- [[order]] is a list that starts with the rarest, like [[["legend", "rare", "common"]]]. The lines should follow that order.
- Items of the same rarity go in alphabetical order by name.
- The bag you're given shouldn't change.`,
      hints: [
        'You need three things to write a line: the name, the count and the rarity. Start by grouping items with the same name.',
        '[[order.find("rare")]] gives you something\'s position in the list. That\'s a number you can compare when you sort.',
        "The sorting condition has the same shape as in [[target_order]]. Which number do you compare first, and what if it's equal?",
      ],
      ozet: "Many role-playing games have a sort button in the bag. Press it and the valuable items move to the front, with duplicates stacked on one line. Behind it, there's a sort like this one.",
    },
  });

  D('sayma', {
    yazi: {
      '# aradaki boşlukları atar': '# drops the gaps in between',
      '"ok  yay"': '"arrow  bow"',
      '# [ok, yay]': '# [arrow, bow]',
      '# isimleri gezer': '# goes through the names',
      '# ismin değeri': '# the value for that name',
      '"ok  ok"': '"arrow  arrow"',
      '"ok"': '"arrow"',
      '"vur  vur kaç"': '"hit  hit run"',
    },
    b: {
      s: 'You beat two slimes and an orc. The quest screen will show how many slimes you beat. What number do you see?',
      o: ['1', '2', '3'],
      n: [
        "You beat two slimes, but the code doesn't increase the old number at the second one. What does that line do?",
        '3 is every enemy you beat. The code only prints the number for the slime.',
      ],
      a: "When the second slime came, the value was set to 1 again without checking the old number. It's the same mistake as in the lesson on coins. You need to take the old number and add 1 to it.",
    },
    nasil: [
      '[[split]] cuts the text at the spaces. [[false]] drops the empty pieces in between.',
      'This dictionary has the number of each item.',
      'When you go through a dictionary with [[for]], you get the keys in order: first "potion", then "arrow".',
      'To read the value, use the key in square brackets.',
    ],
    k: `You can use a dictionary to count how many there are of something. The thing you count is the key, and its value goes up by 1 each time you see it.

In a puzzle game, for example, how many gems of each color are there?

~~~
var tally = {}
for color in ["red", "blue", "red"]:
    if tally.has(color):
        tally[color] += 1
    else:
        tally[color] = 1
# {"red": 2, "blue": 1}
~~~
When the first [["red"]] comes, the dictionary has no entry for it, so one is created with 1. When the second [["red"]] comes, the entry is there and the number becomes 2.

You can shrink those four lines to one with [[get]]. [[tally.get(color, 0)]] gives you the old number, or 0 if there's no entry. Either way, you add 1 to it and write it back.

### Splitting text into words
[[split(" ", false)]] cuts a string at the spaces and gives you the words in order. Two spaces side by side leave an empty piece between them. The [[false]] at the end drops those empty pieces.

### Finding the most common one
When the counting is done, go through the names in the dictionary with [[for key in tally:]]. [[tally[key]]] gives you the number for each name. As you go, you need to remember two things: the largest number so far, and which name it belongs to.

### Try it
If two words appear the same number of times, which one wins? Run your code with a dictionary like that, then change the comparison sign and look again.`,
    d: `**Count first, then search:** Asking "which one appears most?" takes two steps. First you count everything, then you find the largest. The code is easier to read if each step has its own loop.

**Ties:** If two words appear the same number of times, [[>]] picks the first one and [[>=]] picks the last. Decide which you want based on your game's rules.

**Grouping:** A value in a dictionary can be an array too. The code below groups names by their first letter. A new letter gets an empty array, and when the same letter comes again, the name is added to the end of that array.`,
    gorev: `Which word was typed most in the game's chat?

- [[count_words(text)]]: how many times does each word appear? Return a dictionary with the word on the left and its count on the right. Players sometimes leave two spaces, so don't count the gaps as words. For empty text, return an empty dictionary.
- [[most_common(tally)]]: the word with the largest count in that dictionary.`,
    hints: [
      'What do you write when you see a word for the first time? And the second time?',
      'Get the old number with [[tally.get(word, 0)]], add 1 and put it back. For [[most_common]], keep both the best word and its count in variables.',
      'To find the most common one, go through the dictionary once more. When you see a larger number, update both the number and the word.',
    ],
    testler: {
      'Çift boşluk boş kelime saymamalı': "A double space shouldn't count as an empty word",
      'Çoktan aza ilk 2': 'The top 2, most common first',
      'Büyük küçük harf aynı': 'Upper and lower case count as the same',
      'Eşitse alfabetik': 'Alphabetical on a tie',
      'Az kelime varsa hepsi': "All of them if there aren't enough words",
      'Boş metin': 'Empty text',
    },
    ozet: 'For a "kill 10 spiders" quest, you count each kind of enemy separately.',
    c: [
      [
        'Each letter is counted twice. `print` writes the two values with no space in between, so you see 22 on the screen.',
        [
          "A comma doesn't add the numbers, it prints them side by side.",
          '`print` doesn\'t add a space by itself. If you want one, put in `" "`.',
        ],
      ],
      [
        'The double space creates an empty piece as well. The `false` at the end drops it, which is what you want when you count words.',
        [
          'The line with `false` drops the empty piece. The smaller number comes from that line.',
          "There's no `false` on the second line, so the empty piece is counted too.",
          '`split` doesn\'t merge identical words. The two "hit"s are counted separately.',
        ],
      ],
      [
        "On a tie, `>` keeps the first one it found. The rope also has 7, so it can't beat the bomb. With `>=`, the last one would win.",
        [
          "The rope has 7 too, but for `>` equal isn't enough. It has to be larger.",
          '7 is the number in `many`. The code prints the name in `best`.',
          'The arrow led on the first pass, but then the bomb beat it with 7.',
        ],
      ],
    ],
    hg: [
      'You beat two slimes. The game counted three.',
      'You beat two orcs. The game counted one.',
      'You beat 4 slimes and 2 orcs, which makes 6. You get an error instead of the total.',
    ],
    h: [
      [
        'When a slime is seen for the first time, what does the code take as its old count?',
        "Something you haven't seen yet has a count of 0. With 1 as the default, every count came out one too high.",
      ],
      [
        'When the second orc comes, what happens to the old number in the dictionary?',
        'Every orc set the number back to 1. Get the old number with `get`, add 1 to it, and you get 2.',
      ],
      [
        'What is `name` on the first pass of the loop? Does the dictionary have a key like that?',
        'Looping over `s.size()` made `name` 0 and 1, but the dictionary has no key 0. Loop over the dictionary itself and you get its keys.',
      ],
    ],
    g: [
      [
        "Two players shouldn't join with the same name. `duplicated(d)` should return `true` if any value appears more than once in the array.",
        "As you go through the array, note down what you've seen. If the next value is already in your notes, what does that mean?",
      ],
      [
        'The players are voting for a map. The counting part is ready. `winner(votes)` should return the map with the most votes. On a tie, the one that got a vote first wins.',
        '`best` starts with the map that got the first vote. When does another map count as having beaten it?',
      ],
      [
        "In a hunting quest, `target` says how many of each kind to hunt, and `cut` says how many you've hunted. `remaining(target, cut)` should return how many are left in total. Extra kills of one kind shouldn't make up for another kind.",
        "Work out what's missing for each kind separately. If you needed 5 slimes and got 8, how many are missing? There may also be a kind you haven't hunted at all.",
      ],
    ],
    zor: {
      title: 'Talk of the chat',
      gorev: `List the most common words in the chat. [[top_words(text, n)]] should return the **n** most common words, from most to least.

- Upper and lower case shouldn't matter: [["Boss boss BOSS"]] is all one word, and it shows up in the list as [["boss"]].
- Words with the same count go in alphabetical order.
- If the text has fewer than n words, return all of them.`,
      hints: [
        '[[count_words]] already does the counting. What should you do to the text before you give it to [[count_words]]?',
        "[[to_lower()]] turns a string into lower case. Then put the dictionary's words in an array and sort it.",
        'Two rules matter when you sort: the count first, and if the counts are equal, the word itself.',
      ],
      ozet: 'In Twitch Plays Pokémon, the chat controlled the game. For a while, the most typed command was picked and the character followed it.',
    },
  });

  D('ates', {
    yazi: {
      '# i. sıradakini siler': '# removes the element at i',
      '"açı: "': '"angle: "',
      'açı: -15': 'angle: -15',
      'açı: 0': 'angle: 0',
      'açı: 15': 'angle: 15',
      'açı: 30': 'angle: 30',
    },
    b: {
      s: 'A list holds the time three bullets have left. The ones at 0 should be removed, leaving only 5. Is that really what the code prints?',
      o: ['It prints [0, 5]', 'It prints [5]', 'It prints [0, 0, 5]'],
      n: [
        "That's what we want, but after the first removal, where did the second 0 move to? The loop doesn't look there again.",
        '[[erase]] changes the array itself. The first 0 really is removed.',
      ],
      a: "When the first 0 was removed, the ones behind it moved up one place. The loop went on to the second position and never looked at the 0 that had moved up. In a game, that's a bullet left hanging in the air. Go from the end to the start and none of them get skipped.",
    },
    k: `In this lesson you'll keep three facts about each bullet: where it is, its velocity, and how many seconds it has left. You write all three in a dictionary, and you collect the bullets in an array called [[bullets]].

### Moving them
Velocity says how many pixels to travel per second. The distance covered in one frame is the velocity times [[delta]]. In this example, a stone falls from the ceiling:

~~~
var stone = {
    "position": Vector2(80, 0),
    "velocity": Vector2(0, 90),
}

func _physics_process(delta):
    var step = stone["velocity"] * delta
    stone["position"] += step
~~~
On every frame the stone moves a little below its old position, and it falls 90 pixels in a second. For bullets, you do the same for each bullet in the array. Their lifetime also goes down every frame by the time that has passed, which is [[delta]].

### Removing the ones that are done
If you remove elements while going from start to end, the ones behind move up and one gets skipped. So you go from the end to the start:

~~~
var list = [0, 0, 5]
for i in range(list.size() - 1, -1, -1):
    if list[i] == 0:
        list.remove_at(i)
# [5]
~~~
The first number in [[range]] is the index of the last element. The -1 in the middle says where to stop, and the loop doesn't include it. The last -1 means going back one step on each pass.

### How often, and how many at most?
While the key is held, the weapon fires by itself. Two separate settings limit it:

- **Cooldown:** the least number of seconds between two shots.
- **Maximum:** the most bullets that can be on the screen at once.

If the cooldown has its own timer, how often you fire doesn't depend on the number of bullets on the screen.

### What the scene does
The scene draws the bullets. When a bullet hits a target, the scene sets its [["lifetime"]] to 0, and your code does the removing. In Godot each bullet is usually a scene of its own, and you'll see that later. The logic here works there too.

### Try it
When your code is done, set [[SHOOT_COOLDOWN]] to 0.1 and hold the key. When does the limit of 5 bullets kick in?`,
    d: `**Bullets that go through walls:** A fast bullet that moves 40 pixels in one frame can jump over a 16-pixel wall. If you only check where it ends up, you miss the hit. You have to check the path it took as well. In Godot, you do this with [[RayCast2D]] or [[intersect_ray]]. In the code below, the bullet goes from 0 to 160 and the wall is at 100. The first comparison misses the hit. The second one looks between the old and new positions and catches it.

**Reusing bullets:** If you create and delete hundreds of bullets per second, you can put the finished ones aside and use them again. This is called an object pool. You don't need it for a few dozen bullets.

**Who fired it:** You also need to know who a bullet came from, or enemies will die to their own shots. In Godot, you separate them with collision layers.`,
    hints: [
      'The scene reads the names [["position"]], [["velocity"]] and [["lifetime"]] from the dictionary. Write them exactly like that.',
      "The bullet should come out in front of the character. Add 16 px to [[position]] in the direction it's facing.",
      'Add it to the array with [[bullets.append({...})]].',
    ],
    steps: [
      {
        baslik: 'Fire',
        gorev: `Walking and jumping are ready, so leave them alone.

While [["attack"]] is held, add a new bullet to the [[bullets]] array. The bullet should be a dictionary:

- [["position"]]: 16 px in front of the character and 4 px up.
- [["velocity"]]: [[BULLET_SPEED]] in the direction the character is facing.
- [["lifetime"]]: [[BULLET_LIFETIME]] seconds.

Do this after [[move_and_slide()]], so the character's position is up to date.

The tests look for these names: [[const BULLET_SPEED = 520.0]], [[const BULLET_LIFETIME = 0.8]], [[var bullets = []]].`,
        hints: [
          'The scene reads the names [["position"]], [["velocity"]] and [["lifetime"]] from the dictionary. Write them exactly like that.',
          "The bullet should come out in front of the character. Add 16 px to [[position]] in the direction it's facing.",
          'Add it to the array with [[bullets.append({...})]].',
        ],
      },
      {
        baslik: 'Move and clean up the bullets',
        gorev: `The bullets stay where they appeared. On every frame, move each one by its velocity and lower its lifetime. Remove the ones that run out from the array.

Go from the end to the start when you remove, or you'll skip a bullet. The loop is in the Notes, under Help.`,
        hints: [
          'Take each bullet with [[for m in bullets:]] and change its position and lifetime. The bullet in the array changes too.',
          'To remove them: [[for i in range(bullets.size() - 1, -1, -1):]]',
          'When a bullet hits a target, the scene sets its lifetime to 0. The same loop removes that one too.',
        ],
      },
      {
        baslik: 'Fire rate and bullet limit',
        gorev: `While the key is held, 4 bullets should come out per second. There should be at most 5 bullets on the screen at once. Remember the cooldown timer from the dash? You need the same thing here.

The tests look for these names: [[const SHOOT_COOLDOWN = 0.25]], [[const MAX_BULLETS = 5]], [[var shot_cooldown_left = 0.0]].`,
        hints: [
          "Right now a bullet comes out every frame, so that's 60 per second. Put a 0.25 second wait in between.",
          'The line that lowers the timer should come before the line that fires.',
          'The condition has three parts: [[Input.is_action_pressed("attack") and shot_cooldown_left <= 0 and bullets.size() < MAX_BULLETS]]',
        ],
      },
    ],
    testler: {
      'attack ile bakış yönünde bir mermi oluşur': 'attack creates a bullet in the facing direction',
      'Mermi karakterin 16 px önünden, 4 px yukarısından çıkar':
        'The bullet comes out 16 px in front of the character and 4 px up',
      'Sola bakarken mermi sola gider': 'Facing left, the bullet goes left',
      'Yürüme: sağa/sola basınca SPEED ile gider, bırakınca durur':
        'Walking: moves at SPEED when you press left or right, stops when you let go',
      'Yerçekimi: havadan bırakılınca yere iner': 'Gravity: lands on the ground when dropped from the air',
      'Zıplama: yerdeyken "jump" ile zıplar ve geri iner':
        'Jumping: "jump" makes it jump from the ground and come back down',
      'facing son yönü tutar': 'facing keeps the last direction',
      "Mermi 0,2 sn'de ~104 px ilerler, 0,8 sn sonra silinir":
        'The bullet moves ~104 px in 0.2 s and is removed after 0.8 s',
      'Ömrü dışarıdan 0 yapılan mermi bir sonraki karede silinir':
        'A bullet whose lifetime is set to 0 from outside is removed on the next frame',
      '0,6 sn basılı tutunca 3 mermi': 'Holding for 0.6 s fires 3 bullets',
      'Dizide 5 mermi varken yenisi eklenmez': 'No new bullet while the array has 5',
      'Altı mermiden sonra 1 saniye susuyor': 'Stops for 1 second after six bullets',
      'Dolan şarjörde yine altı mermi var': 'The refilled magazine has six bullets again',
      '1 saniye ateş etmeyince şarjör doluyor': 'The magazine refills after 1 second without firing',
      'Kısa ara vermek şarjörü doldurmuyor': "A short break doesn't refill the magazine",
    },
    mesaj: {
      '1 mermi bekleniyordu; {0}': 'Expected 1 bullet, got: {0}',
      'dizi yok': 'no array',
      'mermiler bir Array olmalı': 'bullets must be an Array',
      'Sağa bakarken speed (520, 0) olmalı': 'Facing right, the velocity should be (520, 0)',
      'Mermi karakterin önünde başlamalı': 'The bullet should start in front of the character',
      'Sağa bakarken mermi 16 px önde başlamalı. Baktığın yöne göre {0} px ileride çıktı.':
        'Facing right, the bullet should start 16 px in front. It came out {0} px ahead in the facing direction.',
      'Sola bakarken mermi 16 px önde başlamalı. Baktığın yöne göre {0} px ileride çıktı.':
        'Facing left, the bullet should start 16 px in front. It came out {0} px ahead in the facing direction.',
      'Mermi karakterin 4 px yukarısından çıkmalı.': "The bullet should come out 4 px above the character's position.",
      'Sola bakarken speed (-520, 0) olmalı': 'Facing left, the velocity should be (-520, 0)',
      'Sola yürüdükten sonra facing -1 olmalı (tuş bırakılınca da korunmalı)':
        'After walking left, facing should be -1 (and stay that way when the key is released)',
      'Sağa yürürken facing 1 olmalı': 'While walking right, facing should be 1',
      "0,2 sn'de ~104 px gitmeli; gitti: {0}": 'It should move ~104 px in 0.2 s. It moved: {0}',
      'Ömrü biten mermi diziden silinmeli': 'A bullet whose time is up should be removed from the array',
      'İsabet eden mermi (lifetime 0) silinmeli': 'A bullet that hit something (lifetime 0) should be removed',
      "0,6 sn'de 3 mermi olmalı (0, 0,25, 0,5 sn); oldu: {0}":
        'There should be 3 bullets in 0.6 s (at 0, 0.25 and 0.5 s). There were: {0}',
      'En fazla 5 mermi olmalı; oldu: {0}': 'There should be at most 5 bullets. There were: {0}',
      '4 saniye tuşa basılı tuttum, {0} mermi çıktı. Şarjör dolunca atış sürmeliydi.':
        'I held the key for 4 seconds and {0} bullets came out. Firing should have continued once the magazine refilled.',
      'İlk altı mermi saniyede 4 tane çıkmadı.': "The first six bullets didn't come out at 4 per second.",
      '6. ile 7. mermi arasında {0} saniye geçti, 1 saniye olmalıydı.':
        'There were {0} seconds between bullets 6 and 7. It should be 1 second.',
      '6 saniyede {0} mermi çıktı. En az 13 olmalıydı.':
        '{0} bullets came out in 6 seconds. There should be at least 13.',
      'İkinci şarjörden 6 mermi çıkıp 1 saniye beklemedi.':
        "The second magazine didn't fire 6 bullets and then wait 1 second.",
      '3 mermi attım, 1,2 saniye bekledim. Sonra art arda {0} mermi çıktı, 6 olmalıydı.':
        'I fired 3 bullets and waited 1.2 seconds. Then {0} bullets came out in a row. It should be 6.',
      '3 mermi attım, yarım saniye bekledim, yine bastım. Toplam {0} mermi çıktı, 6 olmalıydı.':
        'I fired 3 bullets, waited half a second and pressed again. {0} bullets came out in total. It should be 6.',
    },
    ozet: 'Sparks, dust and floating damage numbers are a lot like bullets. They all have a position, a velocity and some time left.',
    c: [
      [
        "When you remove from the end, the elements that move are ones you've already looked at. None get skipped, and both even numbers are removed.",
        [
          "4 is the first element checked, because the loop starts at the end. It's even, so it's removed too.",
          "The condition picks what gets removed. The even numbers go, they don't stay.",
        ],
      ],
      [
        'The key is held for six frames, but the weapon fires once every three: on frames 0 and 3. `wait` sets the speed of an automatic weapon.',
        [
          "After each shot, `wait` becomes 3. The weapon stays silent until it's down to 0.",
          'The third shot would be on frame 6, but the loop ends at 5.',
          'On frame 3, `wait` is 0 again and the weapon fires once more.',
        ],
      ],
      [
        '`i` is -1, 0 and 1 in turn. A shotgun spreads its pellets like this: one goes straight, the other two go to the sides.',
        ['`range(-1, 2)` starts at -1, not at 0.', "`range` stops before the second number, so there's no 2."],
      ],
    ],
    hg: [
      "The bullet should travel 500 pixels per second. A second has passed, but it's only halfway there.",
      'Bullets that run out of time should be removed. Two of the three have, but the game gives an error halfway through.',
      'You have two bullets and only moved one. They both moved.',
    ],
    h: [
      [
        'The bullet moved 250 pixels twice. What happens to its old position on the second frame?',
        "`=` set the bullet's position to 250 on every frame. `+=` adds the distance covered to the old position.",
      ],
      [
        'When the first bullet is removed, which position does the second one move to? Does the loop look there again?',
        "Removing from the start made the second bullet move up and get skipped. The array also got shorter, so at the end the loop looked at an index that wasn't there and gave an error. Going from the end to the start avoids both.",
      ],
      [
        'The first bullet moved and the second went with it. Are there really two separate dictionaries in the list?',
        'The same dictionary was put in the list twice, so moving one moved the other. `duplicate()` gives each bullet its own copy.',
      ],
    ],
    g: [
      [
        'Finished bullets shouldn\'t hang in the air. `clean(bullets)` should drop the bullets whose `"lifetime"` is 0 or less and return the rest.',
        'Describe the ones that stay, not the ones that go. What kind of number is the lifetime of a bullet that stays?',
      ],
      [
        'There should be at most 5 bullets on the screen. If there\'s room, `shoot(d, x, direction)` should add `{"x": x, "direction": direction}` to the list. Return the list either way.',
        "When the list has 5 bullets, a sixth shouldn't be added. Check the size of the list before you add.",
      ],
      [
        "`target_hit(bullet, targets)` should return the index of the first target closer than 12 pixels to the bullet. If the bullet isn't touching anyone, return -1.",
        "The bullet and the targets are all positions. `distance_to` measures how far apart two positions are. Remember, you need the target's index, not the target itself.",
      ],
    ],
    zor: {
      title: 'Magazine',
      gorev: `Give the weapon a magazine.

- The magazine holds [[MAGAZINE]] = 6 bullets. After the sixth, the weapon shouldn't fire for **1 second**, and then the magazine refills. Keep the time in a constant called [[RELOAD_TIME]].
- If the player doesn't fire for 1 second, the magazine should refill by itself.
- Keep the rules of 4 bullets per second and at most 5 bullets on the screen.`,
      hints: [
        "You need two new facts: how many bullets are left, and how long it's been since the last shot.",
        'The two rules really say the same thing: the magazine refills 1 second after the last shot.',
        'Restart the timer on every shot. Reloading should work whether or not the key is held.',
      ],
      ozet: "In Counter-Strike, a player with an empty magazine is defenseless for a few seconds. That's why it pays to count your opponent's bullets.",
    },
  });

  D('sinif', {
    yazi: {
      '# new çağırır': '# called by new',
      '# Enemy.new(50) → canı 50 olan düşman': '# Enemy.new(50) → an enemy with 50 health',
      '"ok"': '"arrow"',
    },
    b: {
      s: "There's a blueprint for a bat. You made two bats from it and hit one of them for 30. How much health does the other one have?",
      o: ['100', '70', '30'],
      n: [
        "70 is the health of the bat you hit. The code prints the other one's.",
        "30 is how hard the hit was. It isn't anyone's health.",
      ],
      a: "[[class]] is the blueprint, and [[new()]] makes a new bat from it. Each bat has its own health, so hitting one doesn't affect the other.",
    },
    nasil: [
      '[[class]] describes what a bat has. Here, every bat has health.',
      '[[Bat.new(5)]] makes a new bat from that description.',
      "[[new]] calls [[_init]]. The 5 in the parentheses comes here and becomes the bat's health.",
      'This is a second bat, with 9 health.',
      'You can write functions inside a class too. [[hit]] lowers the health of the bat you call it on.',
      "Use a dot to get to a bat's functions and variables. [[a]] took damage, [[b]] didn't change.",
    ],
    k: `A class ([[class]]) is a blueprint for something. It holds that thing's variables and functions. Each copy you make from the blueprint is called an object.

If your game has ten bats, you don't need to make health and name variables ten times. You write one class and create ten objects from it:

~~~
class Enemy:
    var name: String
    var health = 100

    func _init(a: String):
        name = a

    func hit(h: int):
        health -= h

func _ready():
    var d = Enemy.new("Bat")
    d.hit(30)
    print(d.health)   # 70
~~~

### Line by line
- [[class Enemy:]] starts the blueprint. The indented lines below it belong to this class.
- [[Enemy.new("Bat")]] makes a new enemy. As it does, [[_init]] runs by itself, takes the name in the parentheses and puts it in [[name]].
- [[d.hit(30)]] only lowers the health of the enemy called [[d]].
- [[d.health]] reads that enemy's health.

Functions inside a class, like [[hit]], are called methods. Building code out of classes and objects like this is called object-oriented programming, or OOP for short. Search for that name and you'll find the same topic.

Each object has its own variables. If you make a second bat, its health is still 100.

### A common mistake
If you write [[var name = a]] inside [[_init]], you make a new, temporary variable. It disappears when the function ends, and the object's name stays empty. To change the object's own variable, leave out the [[var]].

### Try your bag
Make two separate bags, one for the player and one for the merchant, and put a potion only in the player's. Then check the total weight in the merchant's bag. If that changed too, the two bags are using the same data.`,
    d: `**Let the class guard the rule:** If a bag has a weight limit, its own functions check it. If code outside writes straight to the item list, it skips that check. That's why variables meant to stay inside get a name that starts with an underscore, like [[_items]]. Godot doesn't stop anyone from using them. The underscore is a sign that says "don't touch this from outside."

**Change health with a function:** Write [[d.hit(10)]] instead of [[d.health -= 10]]. If you add armor tomorrow, you only have to change the [[hit]] function.

**Two names, one object:** [[var b = a]] doesn't make a new enemy. Both names point to the same one. The enemy below has 10 health. Hit it for 6 through [[a]] and for 4 through [[b]], and its health drops to 0. [[hit]] also returns whether the enemy died, so true is printed.`,
    gorev: `Your game will have lots of bags: the player's, the merchant's, the chests'. Make them all from a single class called [[Inventory]].

- [[Inventory.new(10)]] should give you an empty bag. [[capacity]] says how much weight it can carry, 10 here.
- [[total()]]: the total weight of what's inside.
- [[add(name, weight)]]: if the item fits, put it in and return [[true]]. If it doesn't, leave the bag alone and return [[false]]. A bag can be filled exactly to the limit.

An item you put in one bag shouldn't show up in another. How you store the items inside is up to you.`,
    hints: [
      'What does a bag need to know to answer "does it fit?" Each of those will be a variable in the class.',
      'Put an empty array in the class. Add each item as a small dictionary: [[{"name": name, "weight": weight}]]. [[total]] can go through that array.',
      "[[add]] should first check the limit with the new weight included. If it doesn't fit, nothing should change. Save the limit in [[_init]].",
    ],
    testler: {
      'Yeni envanter: kapasite ayarlı, toplam 0': 'A new inventory: capacity is set, total is 0',
      'Kapasiteyi aşan eşya eklenmez': "An item that goes over the capacity isn't added",
      'Tam kapasiteye kadar doldurulabilir': 'It can be filled exactly to capacity',
      'Her nesnenin kendi eşyaları var': 'Each object has its own items',
      'Eşya öbür çantaya geçiyor': 'The item moves to the other bag',
      'İki kılıçtan biri gidiyor': 'One of the two swords goes',
      'Sığmayınca iki çanta da aynı': "If it doesn't fit, both bags stay the same",
      'Olmayan eşya taşınmıyor': "A missing item isn't moved",
      'Geri de taşınıyor': 'It can be moved back too',
      '1 hasar: can 2': '1 damage: 2 health',
      '5 hasar: can 0': '5 damage: 0 health',
      '3 hasar: öldü': '3 damage: dead',
      'Yeni kalp ölü sayılmaz': "A new heart doesn't count as dead",
      '6 mermi, 1 atış: 5 kalır': '6 bullets, 1 shot: 5 left',
      'Tek mermiyle iki atış': 'Two shots with one bullet',
      'Doldurunca yine 3': 'Back to 3 after a refill',
    },
    ozet: "The player's bag and the chest on the floor can both come from the same class. Every script you write in Godot is really a class too.",
    c: [
      [
        'Each object has its own variables. `increase()` was called twice on `a`, and `b` stayed where it was.',
        [
          "`b` was made with a separate `Box.new()`. It doesn't share a counter with `a`.",
          "The two calls aren't split between the boxes. Both were made on `a`.",
        ],
      ],
      [
        'With numbers, the loop variable is a copy. With objects, `s` points to the slime itself, so its health really goes down.',
        [
          "That's how it would be with the numbers from the array lesson. Here `s` is the slime itself, not a copy.",
          "The two hits don't go to the same slime. The loop moves to the next one on each pass.",
          'The loop gets to the second slime too, and its health also goes down by 2.',
        ],
      ],
      [
        'A door toggled twice is closed again. The third `toggle()` opens it and returns its new state.',
        [
          "The door starts closed: toggle it once and it's open, twice and it's closed.",
          'The `toggle()` inside `print` runs too, and flips the door once more.',
          "The second `toggle()` closed the door again. That's the state printed first.",
        ],
      ],
    ],
    hg: [
      'You made an enemy with 50 health. It came out with 10.',
      "A new chest should hold 25 gold. The game can't find any gold in it and gives an error.",
      'You beat one of two enemies. The other one ran out of health too.',
    ],
    h: [
      [
        'The value 50 does reach `_init`. Which `health` changes there?',
        "With `var` in front, a new `health` was made inside the function. The object's own health stayed at 10.",
      ],
      [
        'The blueprint for the chest is ready. Was a chest ever made from it?',
        '`Chest` is only the name of the blueprint. To have a real chest, write `Chest.new()`.',
      ],
      [
        'You expect two enemies. How many times does the code say `Enemy.new()`?',
        "`b = a` doesn't make a second enemy, it gives the same enemy a second name. That's why hitting one killed both.",
      ],
    ],
    g: [
      [
        'A game needs lots of counters. Add two functions to the `Counter` class: `increase()` should raise `n` by 1, and `reset()` should set it to 0.',
        'The functions go inside the class, with the same indent as `var n`. Both change the same `n`.',
      ],
      [
        'Finish the `Heart` class. `hit(n)` should lower the health by `n`, but never below 0. `died()` should return `true` if the health is 0.',
        'If something with 3 health takes 5 damage, what should its health be? Keep that case in mind when you subtract.',
      ],
      [
        "In the `Weapon` class, the magazine starts full, with `capacity` bullets. `fire()` should use up a bullet and return `true` if there is one, or return `false` if there isn't. `fill()` should refill the magazine.",
        '`bullet` holds the bullets left, and `capacity` says how many the magazine takes. Handle the case with no bullets first.',
      ],
    ],
    zor: {
      title: 'From bag to bag',
      gorev: `The player wants to move items into a chest. Add [[move_to(other, name)]] to the [[Inventory]] class: it should move **one** of the named item to the other bag and return true.

- If the item isn't in this bag or doesn't fit in the other one, **neither bag should change**, and it returns false.
- If there are two items with the same name, only one should go.
- Keep the weights right, so [[total()]] is correct in both bags.`,
      hints: [
        '[[add]] already tells you whether the item fits. Check its answer.',
        'Find the item first, then try to put it in the other bag. When should you remove it from your own?',
        "Leave the function as soon as you've removed it. Otherwise the loop moves the second sword too.",
      ],
      ozet: "In the early days of Diablo II, bugs in moving items let players duplicate swords. The copies wrecked the game's economy.",
    },
  });

  D('bos-k', {
    k: "There's no starting code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `You fell on the spikes! If only you could turn time back two seconds.

- The character should walk, fall and jump.
- While the dash key is held, time should run backward. The character should go back the way it came, playing its jumps in reverse too.
- When you let go of the key, the game should continue from there.
- Only the last **5 seconds** can be rewound. When the path runs out, the character should wait there.

What do you need to record ahead of time to be able to go back?`,
    hints: [
      'You need to know where the character has been. Write it in a list on every frame.',
      "Put [[position]] in the list. While the key is held, the walking code shouldn't run, and the character should go to the last place in the list. [[pop_back()]] gives you the last one and removes it.",
      "There are 60 frames in a second, so 5 seconds makes 300 entries. If the list gets longer, drop the oldest with [[pop_front()]]. If the list is empty, don't try to take anything from it.",
    ],
    testler: {
      'Sağa sola yürür, bırakınca durur': 'Walks left and right, stops when you let go',
      'Havadan bırakınca yere iner': 'Lands on the ground when dropped from the air',
      'Yerdeyken zıplar ve geri iner': 'Jumps from the ground and comes back down',
      'Geldiği yoldan geri gider': 'Goes back the way it came',
      'Bırakınca oradan devam eder': 'Continues from there when you let go',
      'En fazla 5 saniye geri gider': 'Goes back 5 seconds at most',
      'Yol bitince hata vermez': 'No error when the path runs out',
    },
    mesaj: {
      'Sağa basınca sola gitti.': 'It went left when I pressed right.',
      'Sağa basılı tuttum, yarım saniyede {0} piksel gitti. Yürüdüğü belli olmuyor.':
        "I held right, and it moved {0} pixels in half a second. You can hardly tell it's walking.",
      'Yarım saniyede {0} piksel gitti. Ekrandan fırlıyor, biraz yavaşlat.':
        'It moved {0} pixels in half a second. It shoots off the screen, so slow it down a bit.',
      'Tuşu bıraktım, karakter hâlâ gidiyor.': 'I let go of the key and the character is still moving.',
      'Sola basınca sola gitmedi.': "It didn't go left when I pressed left.",
      'Havadan bıraktım, 2,5 saniye geçti, hâlâ yere inmedi.':
        "I dropped it from the air, and after 2.5 seconds it still hasn't landed.",
      'Yerdeyken zıpla tuşuna bastım, karakter yerinden kalkmadı.':
        "I pressed jump on the ground, and the character didn't leave it.",
      'Yerdeyken zıpla tuşuna bastım, karakter {0} piksel kalktı, zıpladığı belli olmuyor.':
        'I pressed jump on the ground, and the character rose {0} pixels. You can hardly tell it jumped.',
      'Tavana çarpacak kadar zıpladı.': 'It jumped high enough to hit the ceiling.',
      'Zıpladı ama 2,5 saniyede yere dönmedi.': "It jumped but didn't come back down within 2.5 seconds.",
      'Sağa yürüyüp zıpladım, sonra dash tuşunu 0,6 saniye tuttum. Karakter geri gitmedi.':
        "I walked right and jumped, then held the dash key for 0.6 seconds. The character didn't go back.",
      'Geri gidiyor ama geldiği yoldan değil. Yoldan {0} piksel saptı.':
        'It goes back, but not the way it came. It strayed {0} pixels from the path.',
      'Geri sarmayı bıraktım, karakter bir daha yürümedi.': "I stopped rewinding, and the character didn't walk again.",
      '9 saniye yürüdüm, tuşu basılı tuttum. {0} saniye geri gitti.':
        'I walked for 9 seconds and held the key. It went back {0} seconds.',
      'Sadece {0} saniye geri gidebildi.': 'It could only go back {0} seconds.',
      'Boş yolda geri sardıktan sonra karakter yürüyemedi.':
        "After rewinding with an empty path, the character couldn't walk.",
    },
    ozet: 'If you want to show a replay of the match instead of rewinding, read the list from the start.',
    plan: [
      'Walking, falling, jumping.',
      'On every frame, write where you are in a list.',
      'While the key is held, go back from the end of the list instead of walking.',
      "Limit the list to 5 seconds, and wait if it's empty.",
    ],
  });

  D('ara-podyum', {
    yazi: { '"Can"': '"Ben"', '"Ece"': '"Eve"', '"Efe"': '"Leo"' },
    k: 'If you get stuck, look at the code you wrote in these lessons.',
    gorev: `The game is over, and the screen will show the best players. The players come like this: [[{"name": "Ada", "score": 40}]]

[[top_names(players, n)]] should return the names of the [[n]] players with the highest scores.

- The highest score goes first.
- Players with a score of 0 don't make the table.
- If there aren't enough players, the list stays short.
- Don't change the order of the [[players]] array. Other parts of the game use it too.`,
    hints: [
      'Split the job up: sort, skip the scores of 0, collect the names, stop when you have enough.',
      'Make a copy of the array first, then sort the copy with [[sort_custom]]. The lambda answers "does the first one go ahead?"',
      'Make an empty array for the names. Before you add one, ask two things: does this player have any points, and is there room left in the list?',
    ],
    testler: {
      'En iyi iki oyuncu': 'The two best players',
      '9 kişilik yer var, 0 puanlı girmez': "There's room for 9, but a score of 0 doesn't get in",
      'Hiç oyuncu yoksa boş liste': 'An empty list if there are no players',
      '0 kişilik tablo boş kalır': 'A table for 0 stays empty',
      'Gelen dizinin sırası bozulmaz': 'The given array keeps its order',
    },
    ozet: "The top ten lists in old arcades worked like this. Keeping the list short is a decision too: if it's easy to get in, nobody is happy about it.",
    ara: 'A side task. One function, with some sorting inside.',
  });

  D('boss-k', {
    yazi: {
      '"Kılıç"': '"Sword"',
      '"İksir"': '"Potion"',
      '"Yay"': '"Bow"',
      '"Balta"': '"Axe"',
      '"Yüzük"': '"Ring"',
      '"Taş"': '"Stone"',
      '"Ok"': '"Arrow"',
      '"Elmas"': '"Diamond"',
    },
    k: `It looks like a chest, but it bites! You'll beat this boss with arrays, dictionaries, counting and sorting.

The items come as dictionaries: [[{"name": "Sword", "kind": "weapon", "value": 50}]]`,
    gorev: `The mimic's belly is full of items. Answer three questions before you get out:

- **What should I take?** [[pick(items, slots)]] should return the names of the items to put in your bag. You have room for [[slots]] items. Take the most valuable ones, but **at most two of the same kind**. The most valuable goes first. If the values are equal, the one that comes first in the list goes ahead.
- **How do I get through the door?** The doorkeeper wants items worth [[price]] gold and gives no change. [[fewest_to_pay(items, price)]] should return the smallest number of items you can pay with. If even all of them aren't enough, [[-1]].
- **What's missing for the recipe?** A recipe looks like [[{"weapon": 2, "key": 1}]]. [[missing(items, recipe)]] should return the kinds you're short of and how many of each you need. Kinds you have enough of shouldn't be in it.

The [[items]] array is used in other places too, so don't change its order.`,
    hints: [
      'The first two questions start from the same list. What order of items would make both easier? Write that once and use it in both.',
      "As you pick, you also need to keep track of how many of each kind you've taken. In which lesson did you do that? You need the same thing to find what's missing, but this time you'll count what you have.",
      "Don't sort the array you're given. Make a copy first with [[duplicate()]]. To pay with few items, start from the most expensive and stop when it's enough.",
    ],
    testler: {
      '2 yer varsa en değerli iki eşya': 'With 2 slots, the two most valuable items',
      'Üçüncü silah alınmaz, sıradaki eşya alınır': "A third weapon isn't taken, the next item is",
      'Eşit değerde listede önce gelen önde': 'With equal values, the one first in the list goes ahead',
      '120 altın → 2 eşya': '120 gold → 2 items',
      '230 altın için hepsi, 231 için yetmiyor, 0 için hiçbiri':
        'All of them for 230 gold, not enough for 231, none for 0',
      'Eksikler: 2 consumable, 1 key': 'Missing: 2 consumable, 1 key',
      'Gelen dizinin sırası bozulmaz': 'The given array keeps its order',
    },
    ozet: "The recipe screen in Zelda works like <code>missing</code>: it counts what you have and shows what you're short of. You can also use <code>pick</code> to suggest what to drop when a player's bag is full.",
    plan: [
      "<code>missing</code> doesn't depend on the others and is a lot like the counting lesson. Start with it to warm up.",
      'Write a helper function that sorts the items by value.',
      '<code>fewest_to_pay</code> goes through that list from the start and adds up the values.',
      '<code>pick</code> goes through the same list. Add the limit per kind last.',
    ],
    boss: 'Mimic',
  });
})(typeof window !== 'undefined' ? window : globalThis);
