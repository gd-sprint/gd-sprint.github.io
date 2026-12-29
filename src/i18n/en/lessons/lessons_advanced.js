/* lessons_advanced.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('buyuko', {
    yazi: {
      '# dizi değil, sözlük': '# a dictionary, not an array',
      '# aramaz, tek adım': '# no searching, one step',
      ' açıldı': ' opened',
    },
    b: {
      s: 'There are 1000 different enemies in the list. You can see a single loop in the code. Roughly how many comparisons does this code make in total?',
      o: ['500,000', '2,000', '1,000'],
      n: [
        '[[has()]] looks like a single comparison. How many elements does it check in the list before it finds what it wants?',
        'The loop runs a thousand times. But on every pass, [[has()]] goes through the list too.',
      ],
      a: 'On an array, [[has()]] goes through the list from the start every time. It makes 0 comparisons for the first enemy and 999 for the last, about 500,000 in total. If the number of enemies doubles, the work grows about four times.',
    },
    k: `Big O tells you how much the work grows as the data grows. If your game runs smoothly with 10 enemies and stutters with 500, the question to ask is this: when the number of enemies doubles, how many times bigger does the work get?

- **O(1)**: The work stays the same. [[list[5]]], [[dictionary.has(x)]]
- **O(log n)**: Each step leaves half of the data. Binary search works this way.
- **O(n)**: You go through the data once, from start to end. [[for x in list]], [[list.has(x)]], [[list.find(x)]]
- **O(n log n)**: A good sort. [[sort()]]
- **O(n²)**: Everyone checks everyone. Two nested loops work this way.

With n = 1000, O(n) takes about a thousand steps and O(n²) takes about a million. If the game does that 60 times a second, it stutters.

### The hidden second loop

O(n²) doesn't always look like two nested [[for]] loops. This code has only one:

~~~
for a in list:
    if a in others:
        print(a)
~~~

If [[others]] is an array, [[in]] checks it from the start until it finds a match. If the match is at the very end, or isn't there at all, it goes through the whole array. That happens again for every element in [[list]].

### Searching with a dictionary

If [[others]] is a dictionary, the same question is answered in about one step, no matter how many elements are inside. You store the elements as keys, and it doesn't matter what the values are:

~~~
var others = {"orc": true, "bat": true}
print(others.has("bat"))    # true
~~~

Building the dictionary also means going through the array once. Do it once, before the loop. If you do it inside the loop, you lose everything you gained.

### Measure first

You don't need this everywhere. In a list of 20 elements you won't feel the difference. First find the slowest spot in Godot with Debugger → Profiler, then fix that spot. When you measure, count the time it takes to build the dictionary too.`,
    gorev: `The game runs smoothly with 10 enemies and stutters with 400. The problem is in these two functions. Both give the right answer, but they're very slow.

- [[has_duplicate(d)]]: does any element appear twice? It should take no more than 5,000 steps for 400 elements.
- [[common_items(a, b)]]: the elements that are in both lists, in the order they have in a, each one once. It should take no more than 6,000 steps for 300 elements each.

Don't use [[has]], [[count]], [[find]] or [[if x in list]] on arrays. They all go through the list from the start.`,
    hints: [
      'The code asks "have I seen this before?" and checks the whole list every time. Where could you keep what you\'ve seen so there\'s nothing to search?',
      "You can use [[has]] on a dictionary, it takes one step. In the second function, don't nest the loops. Let one finish before the other starts.",
      "When you find a common element, erase it from the dictionary. That way it can't get into the result twice.",
    ],
    testler: {
      'has_duplicate: 400 elemanda 5000 adımdan az': 'has_duplicate: under 5000 steps for 400 elements',
      'ortaklar: 300 elemanda 6000 adımdan az': 'common_items: under 6000 steps for 300 elements',
      'Dizide gizli arama yok': 'No hidden search in an array',
      'Örnekteki seri': 'The streak from the example',
      'Hiç tekrar yoksa hepsi, hep aynıysa 1': "All of them with no repeats, 1 if they're all the same",
      'Seri tekrar edenden sonra sürer': 'The streak goes on after the repeated trick',
      'Serinin başı geri gitmez': 'The start of the streak never moves back',
      'En uzun seri ortada da olabilir': 'The longest streak can be in the middle',
      '1000 numarada 20.000 adımdan az': 'Under 20,000 steps for 1000 tricks',
      'Yeni fonksiyonda dizide arama yok': 'No array search in the new function',
    },
    mesaj: {
      '{0} adım sürdü; iç içe döngü yerine sözlük kullan':
        'It took {0} steps. Use a dictionary instead of nested loops',
      '{0} adım sürdü': 'It took {0} steps',
      'Dizide has, count, find ya da in gizli bir döngüdür; sözlük kullan':
        'On an array, has, count, find and in are hidden loops. Use a dictionary',
      '1000 numaralık listede cevap 500 olmalıydı, {0} geldi.':
        'For the list of 1000 tricks the answer should be 500, but it was {0}.',
      '{0} adım sürdü. Listeyi bir kez gezmek yeter.': 'It took {0} steps. Going through the list once is enough.',
      '{0} içinde arama yapıyorsun. O arama da listeyi baştan sona geziyor.':
        "You're searching in {0}. That search goes through the list from the start too.",
    },
    ozet: 'Always think about this in loops that run every frame, like collisions and finding targets.',
    c: [
      [
        'Nested loops multiply (10 × 10), and loops one after the other add up (+ 10).',
        [
          "There's one more loop after the nested ones, and it adds 10.",
          "The inner loop starts over on every pass of the outer one. You multiply 10 by 10, you don't add them.",
        ],
      ],
      [
        "You check every pair of the 6 enemies once: 5 + 4 + 3 + 2 + 1. The work dropped to less than half, but it's still O(n²). When the enemies double, the work grows about four times.",
        [
          'It would be 36 if the inner loop started at 0. It starts at `i + 1`.',
          "You get 30 by counting every pair twice. Here, once A has checked B, B doesn't check A again.",
          'You get 21 by also pairing each enemy with itself. `i + 1` skips that.',
        ],
      ],
      [
        "When everyone checks everyone, doubling the size makes the work 4 times bigger, and tripling it makes it 9 times bigger. That's why a game suddenly stutters when enemies pile up.",
        [
          'That would be right for a single loop. Here two loops grow at once.',
          'The first number is right. When the size triples, both loops triple: 3 × 3.',
          'These are the differences between the sizes. The code divides one amount of work by the other.',
        ],
      ],
    ],
    hg: [
      'There are two "a"s in the list. The code counts one.',
      "Two of three objects are in the same place, so there's one collision. The code counts five.",
      "You only have the red key. The blue door should stay shut and the red one should open. There's an error at the blue door, so you never get to the red one.",
    ],
    h: [
      [
        'When "a" shows up a second time, what happens to its count in the dictionary?',
        'It wrote 1 every time. To count, you add to the previous number. `get` gives 0 the first time something shows up.',
      ],
      [
        "There's one collision, but it counts 5. Who does the first enemy get compared with?",
        'Everyone collided with themselves too, and every pair was counted twice. Starting from `i + 1` fixes both, and cuts the work to less than half.',
      ],
      [
        'The dictionary only has `"red"`. What gets read from it when the blue door comes up?',
        'Looking things up in a dictionary is a good idea, but reading a key that isn\'t there stops the game. Ask "is it there?" with `has()`.',
      ],
    ],
    g: [
      [
        'Are there two of the same item in the bag? `first_duplicate` should return the first element that shows up a second time, or `null` if nothing repeats. Use a single loop. For `[3, 5, 5, 3]` the answer is 5, because the second 5 comes before the second 3.',
        "Write what you've seen into a dictionary. When you get to a new element, what do you need to ask first?",
      ],
      [
        "A door opens with two separate stones whose weights add up to exactly `target`. `two_stones` should return `true` if there are two stones like that. Don't nest loops, write what you've seen into a dictionary.",
        'How heavy does the other stone have to be to go with the one in your hand? Have you seen it before?',
      ],
      [
        'Enemies arrive as `{"id": 7, "name": "orc"}`. `guide` should build a dictionary that goes from id to name. That way every lookup takes one step.',
        'Add one entry to the dictionary for each enemy. Which part is the key, and which is the value?',
      ],
    ],
    zor: {
      title: 'Longest streak without repeats',
      gorev: `In a skateboarding game, repeating a trick breaks your streak. Write [[longest_streak(moves: Array) -> int]]: how many tricks are in the longest run of tricks in a row where **no trick appears twice**?

- For [["flip", "spin", "flip", "grab"]] the answer is 3: [["spin", "flip", "grab"]].
- For an empty list the answer is 0.
- It should take no more than **20,000 steps** for 1000 tricks.

[[has]], [[count]], [[find]] and [[if x in moves]] are still off limits on arrays.`,
      hints: [
        "A repeat doesn't reset the streak completely. Everything after the earlier copy of that trick still counts.",
        'Go through the list once and keep two things in mind: where did the current streak start, and where did you last see each trick?',
        'Try the list "a", "b", "b", "a" on paper. When the last "a" comes, does the start of the streak move back?',
      ],
      ozet: "In Tony Hawk's Pro Skater, you get fewer points each time you repeat a trick. That pushes players to try new ones.",
    },
  });

  D('bellek', {
    yazi: {
      '# paralar 1, 3, 4. n altına en az kaç para?': '# coins 1, 3, 4. fewest coins for n gold?',
      '# n = 4 için son verdiğin para neydi?': '# for n = 4, what was the last coin you gave?',
      '# geriye ne kaldı? cevabı tabloda.': '# what was left? its answer is in the table.',
      '# yan yana iki sandık açılmaz': "# you can't open two chests side by side",
    },
    b: {
      s: 'The vending machine in the shop has coins worth 1, 3 and 4. It always gives change with the largest coin that fits. What happens when the change is 6 gold?',
      o: [
        'It gives 3 coins, but 2 would do',
        "It gives 3 coins, and fewer isn't possible",
        "It gives 2 coins, and that's the fewest",
      ],
      n: [
        'It does give three coins. Try making 6 with two equal coins.',
        "3 + 3 is the fewest, but the machine can't find it. When it picks the first coin, 4 fits too.",
      ],
      a: "The machine gives 4 first, then makes the remaining 2 with 1 + 1. That's three coins, when 3 + 3 would have been enough. Taking the largest at every step isn't always best. If you write down the answers for small amounts, you can work out the bigger ones from them.",
    },
    k: `Dynamic programming means saving the answers to small questions and using them to solve a big one. That way you never do the same work twice. It helps when both of these are true:

- The answer to the big question comes from the answers to smaller ones.
- The same small questions keep coming up.

### Writing down what you find

With plain recursion, [[fib(30)]] makes more than a million calls, because it works out the same numbers over and over. If you write each answer into a dictionary, you work out each number once:

~~~
var notebook = {}
func fib(n):
    if n < 2:
        return n
    if notebook.has(n):
        return notebook[n]
    notebook[n] = fib(n - 1) + fib(n - 2)
    return notebook[n]
~~~

This is called memoization. The function checks the notebook first, and if the answer is there, it doesn't start a new calculation.

### Filling a table from small to large

You can also start from the smallest answer and work your way up. Then you don't need recursion. Say you have coins worth 3 and 4, and you need to pay 6 gold. Write the fewest coins needed for each amount, in order:

- 0 gold: 0 coins
- 1 and 2 gold: can't be paid
- 3 gold: 1 coin
- 4 gold: 1 coin
- 5 gold: can't be paid
- 6 gold: ?

For 6, think about the last coin you gave. If it was a 4, that leaves 2, which can't be paid. If it was a 3, that leaves 3, and its answer is 1 coin. Add the last coin and you get 2. For every amount, you try all the coins like this and write down the smallest result. If you always started with the largest coin, you couldn't pay 6 at all.

You also need to mark the amounts that can't be paid. If you write 0 for them, they look free.

### Filling a bag

There's one of each item. For each item you compare two results: the value you get if you leave it, and the value you get if you take it and fill the remaining space with other items. You keep the larger one.

Say the bag can carry a weight of 5. One item weighs 4 and is worth 50, one weighs 3 and is worth 40, and one weighs 2 and is worth 25. If you take the most valuable one, you're stuck at 50. The other two together are worth 65.

### A common mistake

It's easy to take the same item twice in the bag table. Test it with a list of just one item. However large the bag is, the result should stay at that item's value.`,
    gorev: `There are three puzzles. In each one, you find the big answer from smaller ones.

- [[stairs(n)]]: the character climbs 1 or 2 steps at a time. How many different ways are there to climb n steps? For 0 steps the answer is 1. The code you have is correct, but [[stairs(50)]] takes far too long.
- [[min_coins(coin_list, amount)]]: what's the fewest coins you need to pay the exact amount? You have as many of each coin as you like. If it can't be paid, [[-1]].
- [[best_bag(items, capacity)]]: items look like [[{"weight": 3, "value": 40}]], and there's **one** of each. What's the highest total value that fits in the bag?`,
    hints: [
      "Think about the final step. Where did you come from to reach the top stair? What was the last coin you gave? What's left is a smaller question.",
      "For the stairs, the last two answers are all you need to keep. For the coins, fill a table from 0 up to the amount, and write a very large number where it can't be paid. For the bag, the table should hold the best value for each capacity.",
      "You already know the answer for 0 in the table, so start there. For the bag, go through the capacity from large to small, or you'll put the same item in twice.",
    ],
    testler: {
      'En iyi ikili': 'The best pair',
      'Hepsi sığıyorsa hepsi': 'All of them if they all fit',
      'Hiçbiri sığmıyorsa boş liste': 'An empty list if nothing fits',
      'Tek pahalı eşya iki ucuzdan iyi olabilir': 'One expensive item can beat two cheap ones',
      'En iyi oranlı eşya her zaman doğru seçim değil': "The item with the best ratio isn't always the right pick",
      'Karışık çantalar': 'Mixed bags',
      '40 eşya da hemen bitiyor': '40 items finish right away too',
    },
    ozet: 'Suggesting the best items in a game with a weight limit is the same problem as the bag.',
    c: [
      [
        'Without `notes` it would take 15 calls. Thanks to the dictionary, each value is worked out only once.',
        [
          '15 is how many calls it would make if no results were saved.',
          '8 is the next number, `f(6)`. The sequence goes 0, 1, 1, 2, 3, 5.',
        ],
      ],
      [
        "The array `t` becomes `[0, 3, 4, 8, 9, 14]`. Now the sum of the last three numbers is a single subtraction: 14 - 4. That's what you gain by working out the sums once and saving them.",
        [
          '14 is the sum of all the numbers. The first two, which add up to 4, get subtracted.',
          '5 is only the last number. The 4 and the 1 before it are part of the sum too.',
          'You get 6 by subtracting 8 from 14. But 8 is `t[3]`, and the code uses `t[2]`.',
        ],
      ],
      [
        "Always taking the largest gives 5 + 1 + 1 + 1. 4 + 4 would do it with two coins, but this method (greedy) can't see that. Filling a table finds it.",
        [
          '4 + 4 is the best, but the code tries 5 first, and 5 fits.',
          'Three 1s come after the 5. The 5 at the start is a coin too.',
          'It would be 8 if they were all 1s. The code starts with the largest coin.',
        ],
      ],
    ],
    hg: [
      "You're packing one item, with a weight of 2 and a value of 10, into a bag that holds 6. The value should be 10, but the code packs the same item three times.",
      "You can't open two chests next to each other. The best total should be 10 gold, but the code opens them all.",
      "You're paying 9 gold with coins of 2 and 5. It takes at least 3 coins, but the code says 0.",
    ],
    h: [
      [
        "There's one item in the bag and it's worth 10. How many times was it taken to get 30?",
        "Going through the capacity from small to large took the same item three times. When there's one of each item, go from large to small.",
      ],
      [
        '20 is the total of all four chests. If you open this chest, which total are you allowed to add it to?',
        '`last` may already include the previous chest. If you open this one, you have to add it to the answer from two chests back, which is `before`. The right answer is 5 + 5.',
      ],
      [
        "You're looking for the smallest number. Can any answer be smaller than the values the table starts with?",
        'If you start with 0 when looking for the smallest, no answer can beat it. First fill the table with a number larger than any real answer.',
      ],
    ],
    g: [
      [
        "Every step of a tower's stairs has a price for standing on it. You start on step 0 or step 1, climb 1 or 2 steps at a time, and pay for each step you stand on. `cheapest` should return the lowest price for reaching the top, which is just past the end of the array. For `[10, 15, 20]` the answer is 15.",
        'You reach any place from either one or two steps back. If you knew the total price of both, which would you pick?',
      ],
      [
        'The character can only move right or down on the map. `count_paths` should count the different paths from the top left to the bottom right. `width` is the width of the map and `height` is its height, both in cells. A map 3 wide and 2 high has 3 paths.',
        'You can only enter a cell from the left or from above. How do the path counts of those two cells help you?',
      ],
      [
        'The array holds the points you won or lost each round. `best_streak` should return the highest total you can get from rounds in a row. The array is never empty. For `[3, -5, 4, 2]` the answer is 6.',
        'Each round you have two choices: carry on the streak, or start a new one from this round.',
      ],
    ],
    zor: {
      title: 'Which ones went in the bag?',
      gorev: `[[best_bag]] tells you the highest total value, but the player asks, "So which ones do I take?"

Write [[pick_items(items: Array, capacity: int) -> Array]]. It should give the **index numbers** of the items in the most valuable bag, from smallest to largest. The first item is 0.

- The total weight should not go over [[capacity]].
- The total value should be the same as [[best_bag]].
- There's still only one of each item, so the same number shouldn't appear twice.
- If there's more than one best bag, it doesn't matter which one you give.
- If nothing fits, return an empty list.
- It should answer right away for 40 items too. If you try every possible bag, it will never finish.`,
      hints: [
        "The [[best_bag]] table knows the best value for each weight. It doesn't record how it got there.",
        "When an item improves a spot, two things change: the value and what's in the bag. Keep them side by side.",
        "Remember that [[=]] doesn't copy an array. If two weights share the same list, where else does an item go when you add it to one of them?",
      ],
      ozet: 'Skyrim limits how much weight you can carry. On the way out of a cave, players work out what to leave behind, and this function does the same math.',
    },
  });

  D('oncelik', {
    yazi: {
      "i'nin altındakiler:": 'below i:',
      '1  ve  2': '1  and  2',
      "# i'nin üstündeki:": '# above i:',
      '# 1 en acil iş': '# 1 is the most urgent job',
      '"ateş et"': '"shoot"',
      '"kaç"': '"flee"',
      '"ye"': '"eat"',
      'ye ateş et': 'eat shoot',
      'kaç ateş et': 'flee shoot',
      '"yavaş"': '"slow"',
      '"acil"': '"urgent"',
    },
    b: {
      s: "You arranged your jobs like a tree. There's one rule: a box is always more urgent than the two boxes below it. You finished the job at the top. Where's the most urgent of the rest?",
      o: [
        'In one of the two boxes right below the top',
        'In the last box of the bottom row',
        'It could be anywhere, you have to check them all',
      ],
      n: [
        "There are more urgent boxes above the one at the bottom, so it can't be the most urgent.",
        "You don't need to look further down. Every box there has a more urgent one above it.",
      ],
      a: 'If it were further down, the box above it would be more urgent. So even with a thousand jobs, you only check two boxes. Now the question is this: when the top is empty, how do you fix the tree?',
    },
    k: `A priority queue is a structure that gives you the most urgent job in line. It doesn't matter who came first, the most urgent one comes out. In this lesson, a smaller number means more urgent.

Finding whose turn it is in a battle is one example. Dijkstra and A* also ask "which one waiting is the cheapest?" at every step. If you check the whole list each time, that's O(n), and the game slows down on a large map.

### Binary heap

A binary heap makes this fast. You think of it as a tree, but you keep it in a plain array:

~~~
        2            d = [2, 5, 3, 9, 6]
      5   3
     9 6
~~~

It has one rule: a parent must be smaller than its children or equal to them. That's why the smallest element is always [[d[0]]], and reading it is O(1). The array as a whole doesn't have to be sorted. Notice how 5 comes before 3 above.

You find an element's parent and children from its index:

~~~
var parent = (i - 1) / 2
var left = 2 * i + 1
var right = 2 * i + 2
~~~

### Adding an element

Put the new element at the end of the array. As long as it's smaller than its parent, swap the two. If you add 1 to the heap above, it swaps with 3, then with 2, and reaches the top: [[[1, 5, 2, 9, 6, 3]]].

### Taking out the smallest

Take the top element and put the last element of the array in its place. As long as that element is larger than one of its children, swap it with the smaller child and let it sink. If you take 2 out of the first heap, 6 goes to the top and then swaps with 3: [[[3, 5, 6, 9]]].

Both operations take at most as many steps as the tree is high, which is O(log n). For 1,000,000 elements that's about 20 steps.

### A common mistake

If you swap with the larger child on the way down, that child becomes the parent of its smaller sibling and breaks the rule. Test a heap with one element and an empty heap too. Once the last element is out, there's nothing left to put at the top.`,
    gorev: `Whose turn is it in the battle? The [[Queue]] class should answer that quickly.

- [[add(value, priority)]]: adds someone to the queue.
- [[take()]]: takes the one with the **smallest** priority out of the queue and gives its value. If nobody's there, [[null]].
- [[count_left()]]: how many are waiting?

An empty queue should be able to fill up again. When 300 people go in and 300 come out, don't go over 65,000 steps. If you check the whole list every time, you will.`,
    hints: [
      "The newcomer sat down at the very end. What should it do if it's smaller than the one above? When should it stop?",
      "Keep [[[priority, value]]] pairs in an array. A new one moves up as long as it's smaller than the one above. When the top one is taken, the last element goes there and sinks by swapping with its smaller child.",
      "The one above an element is at index [[(i - 1) / 2]]. On the way down, check both children, but don't go past the end of the array.",
    ],
    testler: {
      'Küçükten büyüğe çıkıyor': 'They come out from smallest to largest',
      'Değer ve öncelik ayrı': 'Value and priority are separate',
      'Boşalıp yeniden dolabiliyor': 'It can empty and fill up again',
      'Yığın gibi hızlı: 300 ekle + 300 al, 65000 adımdan az':
        'As fast as a heap: add 300 + take 300, under 65000 steps',
      'Eşit öncelikte ilk gelen önce çıkar': 'With equal priority, first in is first out',
      'Karışık öncelikte de geliş sırası korunur': 'Arrival order holds with mixed priorities too',
      'Hızlanan öne geçer': 'A faster one moves ahead',
      'Yavaşlayan arkaya düşer': 'A slower one falls back',
      'Önceliği değişen, eşit olanların arkasında kalır': 'One whose priority changes goes behind its equals',
      'Aynı önceliği yeniden almak da yeni gelmek sayılır':
        'Getting the same priority again also counts as just arriving',
      'Sırada olmayan bir şeyi değiştirmez': "Someone who isn't in the queue changes nothing",
      'Kişi sayısı değişmez': "The number of people doesn't change",
      '60 kişinin yeri değişince de sıra doğru': 'The order is right even after 60 people move',
      'Dizi aynı kaldı': 'The array stayed the same',
    },
    mesaj: {
      'Sıra yanlış': 'The order is wrong',
      '{0} adım sürdü; bütün listeyi tarama': "It took {0} steps. Don't scan the whole list",
    },
    ozet: 'If all you need is pathfinding, Godot already has AStar2D and AStarGrid2D.',
    c: [
      [
        "The parent of index 4 is at (4 - 1) / 2 = 1, and that's 5. The left child of index 1 is at index 3, and that's 9.",
        [
          '3 is the value at index 2. (4 - 1) / 2 is 1 once the decimals are dropped.',
          'The 3 you get from the second calculation is an index. The code prints the value at that index.',
        ],
      ],
      [
        "The 1 added at the end first passes its parent 7, then the 4 at the top. That's how the most urgent job reaches the top in two swaps.",
        [
          "After the first swap, the 1 is at index 1. The 4 above it is still larger, so there's one more swap.",
          "The 1 doesn't jump straight to the top. It swaps with 7 first, so 7 is the one that ends up at the bottom.",
          "The 1 added at the end doesn't stay there. It's smaller than its parent, so it moves up.",
        ],
      ],
      [
        "100 → 49 → 24 → 11 → 5 → 2 → 0. In a heap of 101 elements, it's 6 steps from the very bottom to the top. Compare that with scanning the whole list.",
        [
          "A step doesn't take away two. It cuts the remaining number in half.",
          "You'd get a number like that by going back one element at a time. The code jumps to the parent at each step.",
          'For 10 steps, the heap would need more than a thousand elements.',
        ],
      ],
    ],
    hg: [
      "In a heap, no number should be smaller than the one above it. The first list follows this rule, but the code says it doesn't.",
      'The code should give the position of the smaller number, out of 4 and 2. Right now it gives the position of the larger one.',
      'Jobs with a lower number are more urgent, so the enemy should run first. This one eats first.',
    ],
    h: [
      [
        'The first heap follows the rule, but it prints false. At which index is the parent of element 2?',
        'In an array that starts at 0, the parent is at `(i - 1) / 2`. `i / 2` is for arrays that start at 1.',
      ],
      [
        "The children's values are 4 and 2. Whose index does the function give?",
        'On the way down, you swap with the smaller child. If you move the larger one up, the parent is larger than its smaller sibling and the rule breaks.',
      ],
      [
        'In this list, 1 is the most urgent job. Which number does the sort put first?',
        'In this queue, the small number should come out first. The order was reversed, so an enemy low on health sat down to eat instead of fleeing.',
      ],
    ],
    g: [
      [
        "You need to pick the k most urgent jobs. `smallest_items` should return the smallest k elements, sorted from smallest to largest. The array you're given shouldn't change.",
        '`sort()` changes the array itself. Use it on a copy.',
      ],
      [
        "A new number was added to the end of a heap. `up` should move the last element to its place by swapping it with its parent as long as it's smaller, then return the array.",
        "When you swap, the element's index changes too. Stop when you reach the top, index 0.",
      ],
      [
        "`children` should return the values of the children of element i in the heap, left first, then right. If an index goes past the end of the array, that child doesn't exist, so leave it out.",
        "Find the indexes of both children with the math from the Notes. Before you read one, check that it's in the array.",
      ],
    ],
    zor: {
      title: 'Haste spell',
      gorev: `Two problems came up in the battle. When two people have the same speed, sometimes the one who arrived later goes first. And a haste spell should change the place of someone who's waiting in the queue.

- People with equal priority should come out in **the order they arrived**.
- [[change_priority(value, priority)]] should change the priority of someone waiting in the queue. The priority can go down or up.
- Someone whose priority changes counts as having just arrived. If their new priority equals someone else's, they go behind them.
- If that person isn't in the queue, nothing should happen.
- [[count_left()]] should always give the right number.

The same [[value]] is in the queue at most once. [[take]] and [[add]] should stay as fast as before: when 300 people go in and 300 come out, still don't go over 65,000 steps.`,
      hints: [
        "A heap doesn't keep equal elements in order by itself. You need to write down who came first.",
        "When you compare two people, check the priority first. If it's equal, let the arrival number decide. In how many places does your code compare?",
        "If someone's priority gets smaller, which way do they move in the heap? What if it gets larger? You already have code for both directions.",
      ],
      ozet: 'In Final Fantasy X, the upcoming turns are listed at the edge of the screen. When you speed someone up, their name moves up that list.',
    },
  });

  D('izgara', {
    b: {
      s: 'There are 1000 bullets and 1000 enemies. Comparing them all takes a million checks per frame. You split the map into 20 × 20 regions. A bullet only checks its own region and the 8 around it. If the enemies are spread out evenly, roughly how many checks are left?',
      o: ['22,000', '110,000', '500,000'],
      n: [
        'Then each bullet would check 110 enemies, which means 12 enemies per region. The 1000 enemies are spread over 400 regions.',
        'That would mean each bullet checks half of the map. It checks only 9 of the 400 regions.',
      ],
      a: "There are 400 regions with 2 or 3 enemies in each. Nine regions hold about 22 enemies, and with 1000 bullets that's 22,000 checks. That's far less than a million. To do this, you need to know who's in which region.",
    },
    k: `A spatial grid splits the world into equal cells and keeps track of which cell each object is in. It's also known as a spatial hash. When you ask "who's near me?", you only check the ones in nearby cells and not every enemy.

A bullet can't hit an enemy at the other end of the map. You don't need the distance to all 800 enemies, a few cells around the bullet are enough.

### Finding the cell from a position

~~~
var cell_width = 50.0
var p = Vector2(60, -10)
var h = Vector2i((p / cell_width).floor())
print(h)          # (1, -1)

var tiles = {}    # cell → the ids in it
~~~

Divide the position by the cell size and round down, and you get the cell's number. In the [[tiles]] dictionary, that number is the key and the list of enemies in that cell is the value. Because it's a dictionary, empty cells take up no space and negative numbers aren't a problem.

Don't use plain [[int()]] in place of [[floor()]]. [[int()]] drops the decimals, so both -0.5 and 0.5 land in cell 0.

### Searching

- Collect the enemies in every cell the radius touches. If you're looking 30 away from a point whose x is 100, you need the cells between 70 and 130.
- Check the real distance of the ones you collected and leave out those that are too far. Being in the same cell doesn't mean being close.

First you make a fast, rough selection, then you look closely at the few objects that are left. Physics engines call these two steps the broad phase and the narrow phase.

### How big should a cell be?

You can make the side about as long as the radius you search with most often. Then you usually check 9 cells. If the cells are too small, you go through a lot of them. If they're too big, too many enemies pile up in each one. If you're looking for collisions, add the size of the objects to the radius.

### A common mistake

When an enemy moves to another cell, you have to delete its entry in the old one. If you don't, the same enemy shows up in two places at once. Put an enemy right on the border of two cells and search from somewhere close to it. That's the best test for your code.`,
    gorev: `With hundreds of enemies on the screen, the game slows down. The Profiler points to a single spot: the question "who's near me?"

The [[Grid]] class should answer it quickly:

- [[add(id, p)]] adds an enemy at its position, and [[move_to(id, p)]] changes its position. An enemy that moved shouldn't be found in its old place.
- [[nearby_items(p, r)]]: the ids of everyone at a distance of r or less from p, from smallest to largest. r can be larger than a region, and positions can be negative.

[[Grid.new(cell_width)]] takes the side length of a region. With 800 enemies, one search should take no more than 400 steps. The [[nearby_items]] you have checks everyone one by one.`,
    hints: [
      "How do you work out which region a position is in? Where do you keep who's in a region?",
      'Use a dictionary: the key is the region, the value is the ids in it. When an enemy moves, take it out of its old region. When you search, go through the regions the radius touches, then check the real distance.',
      'Think of the square that the circle fits in. Which region is its top left corner in? And its bottom right? Go through the regions in between with two loops.',
    ],
    testler: {
      'Yakındakiler': 'The nearby ones',
      'Kare sınırının iki yanı ve eksi konumlar': 'Both sides of a cell border, and negative positions',
      'Taşınan nesne eski yerinde kalmaz': "An object that moved isn't left in its old place",
      'Yandaki kareye taşınan nesne iki kez çıkmaz': "An object that moved one cell over doesn't show up twice",
      'Büyük yarıçap birden çok kareye bakar': 'A large radius checks more than one cell',
      '800 nesnede arama 400 adımdan az': 'A search among 800 objects takes under 400 steps',
      'Sıralı sonuç; aynı karede taşınınca konum güncellenir':
        'Sorted result, and moving within a cell updates the position',
      'En yakındaki seçilir': 'Picks the closest one',
      'Yan karedeki daha yakın olabilir': 'The one in the next cell can be closer',
      'Çaprazdaki, düz gidilenden uzak olabilir': 'A diagonal one can be farther than a straight one',
      'Uzaktaki tek düşman bulunur': 'Finds a single enemy far away',
      'Menzil sınırı dahil, dışı değil': "The edge of the range counts, beyond it doesn't",
      'Boş bölgede -1': "-1 when it's empty",
      'Eşit uzaklıkta küçük id': 'The smaller id at equal distance',
      'Taşınan düşman yeni yerinde aranır': 'An enemy that moved is found in its new place',
      'Kalabalıkta herkese bakan aramayla aynı cevap': 'In a crowd, the same answer as checking everyone',
      '800 düşmanda geniş menzil 800 adımdan az': 'A long range among 800 enemies takes under 800 steps',
    },
    mesaj: {
      'Yakındakiler boş döndü': 'nearby_items came back empty',
      '{0} adım sürdü; bütün nesneleri gezme, sadece yakın karelere bak':
        "It took {0} steps. Don't go through every object, only check nearby cells",
      'En yakını 410 numaraydı, {0} geldi.': 'The closest one was number 410, but it gave {0}.',
      '{0} adım sürdü. Yakında biri varken uzak karelere de bakıyorsun.':
        "It took {0} steps. You're checking far cells even though someone is close.",
    },
    ozet: "You need this in games where hundreds of enemies come at you. With only a few objects, Godot's Area2D is enough.",
    c: [
      [
        '`floor` rounds down and turns -0.2 into -1. `int` drops the decimals and turns -0.2 into 0.',
        [
          '-10 is to the left of zero. `floor` takes -0.2 down to -1, not up to 0.',
          "`int` doesn't round down, it only drops the decimals. That leaves 0.",
        ],
      ],
      [
        'The circle reaches from 70 to 130, so it touches cells 1 and 2. Both ends count, so you need the + 1.',
        [
          '130 / 50 = 2.6. `floor` rounds that to 2, not 3.',
          '2 - 1 is 1, but there are two cells. That leaves out the + 1 at the end.',
          "The center is where cell 2 begins, but the left end of the circle is at 70, and that's in cell 1.",
        ],
      ],
      [
        "For an empty cell, `get` returns the empty array you gave it but doesn't add it to the dictionary. Searching the map doesn't make the dictionary grow.",
        [
          '`get` only reads. The function that adds a new entry is `get_or_add`.',
          "The orc is in cell (0, 0). The code checks cell (1, 0), and nobody's there.",
          'The cell it checks is empty, and nothing gets added to the dictionary.',
        ],
      ],
    ],
    hg: [
      'There are two enemies on tile 0. The code finds one.',
      'Each tile is 32 pixels. An enemy left of zero should be on tile -1, but the code puts it on 0.',
      'The orc moved from one tile to another. It still shows up on the old one.',
    ],
    h: [
      [
        'First "a" and then "b" arrive in cell 0. What happens to "a" when "b" arrives?',
        "Every add wrote the cell's list from scratch. `get_or_add` gives you the list if there is one, and a new one if there isn't.",
      ],
      [
        "-10 and 10 are on opposite sides of zero, but they landed in the same cell. What's -10 / 32, and what happens to it next?",
        '`int` drops the decimals, so both sides of zero landed in the same cell. `floor` always rounds down, so the left side becomes -1.',
      ],
      [
        "The orc shows up in two cells at once. Which cell's entry should have been deleted?",
        "The orc moved to the new cell, but its ghost stayed in the old one. A bullet fired there would hit an orc that isn't there.",
      ],
    ],
    g: [
      [
        'How many enemies are in each cell? `group_by` should find the cell of each position and return a dictionary: the key is the cell (`Vector2i`), the value is the number of positions in it. The side of a cell is `cell_width`.',
        "Round down for negative positions. If the cell isn't in the dictionary, start counting from 0.",
      ],
      [
        "A bullet checks its own cell and the ones around it. `nine_cells` should return the cell itself and its 8 neighbors, 9 `Vector2i` values in total. The order doesn't matter.",
        'You add -1, 0 and 1 to x, and the same to y. How do you go through every combination?',
      ],
      [
        "You're placing a tower, and it should sit in the middle of the cell the mouse is in. `snap` should return the exact center of that cell. With cells 50 wide, (60, -10) gives (75, -25). It should work for negative positions too.",
        'First find which cell the mouse is in. The center is half a cell further than where the cell starts.',
      ],
    ],
    zor: {
      title: 'The nearest enemy',
      gorev: `Your tower looks for the nearest enemy on every shot. With a long range, the game slows down again.

Add [[nearest(p, reach)]] to the [[Grid]] class. It should give the id of the enemy **closest** to the point [[p]].

- Only count enemies at a distance of [[reach]] or less. If there's nobody, return -1.
- If two are at the same distance, pick the one with the smaller id.
- When someone is close, it shouldn't look far away: with 800 enemies and a [[reach]] of 1500, one search should take no more than **800 steps**.
- If nobody is close, it should still find the one far away.`,
      hints: [
        "[[nearby_items(p, r)]] is fast with a small [[r]] and slow with a large one. What's the smallest [[r]] you could start with?",
        'If the first search finds nobody, look wider. Think about when you need to stop, too.',
        'The first enemy you find in a nearby cell may not be the closest. Could someone closer be in the next cell over?',
      ],
      ozet: 'In Vampire Survivors, some weapons fire at the nearest enemy by themselves. With hundreds of enemies on the screen, the game asks this question again on every shot.',
    },
  });

  D('final', {
    yazi: {
      '# her karede:': '# every frame:',
      '# sadece dash hızı': '# only the dash speed',
      '# yürüme, yerçekimi, zıplama': '# walking, gravity, jumping',
      '# en sonda, bir kez': '# at the very end, once',
    },
    b: {
      s: 'You hit a spike in the middle of a dash. The damage code gave you a speed that should knock you back. But the dash still has a few frames to go. What do you see?',
      o: [
        'The dash goes on and you plunge into the spike',
        'You get knocked back, the damage ends the dash',
        'The two speeds add up and you hang in the air',
      ],
      n: [
        'The damage code never touches [[dash_time_left]]. The dash is still going.',
        "[[=]] doesn't add speeds. It throws out the old one and writes the new one.",
      ],
      a: "The damage code set the speed once, and on the next frame the dash wrote over it. That's why you went into the spike. Code that works fine on its own can clash like this when you put it together. It's what you'll deal with most in this project.",
    },
    k: `In this project you'll make your own platformer. An explorer is escaping from a cave. They'll collect coins, avoid spikes, shoot creatures and make it to the exit.

You choose the speeds, the times, the names of your own variables and how the code is organized. The tests only look at what the character does.

### Names that stay the same

The scene uses these names, so you need to write them exactly like this:

- **Coins:** [[coin_collected()]], [[score]], [[score_changed]]
- **Damage:** [[take_damage(source)]], [[health]], [[died]]
- **Bullets:** [[bullets]]
- **Creatures:** [[update_enemy(d, player, delta)]]
- **Camera and level:** [[update_camera(target, delta)]], [[LEVEL]]

### Building it step by step

You build the game in 13 small steps. First you get the character walking and jumping from one platform to the next. Then come the dash, coins, spikes, bullets and creatures. The code you wrote in earlier lessons is below each step, and you can take pieces from it.

When a new feature works, try the old moves once more too. For example, after you add spikes, jump over them, then try to dash through them.

### When the pieces run on the same frame

The hardest part is getting pieces that work alone to work together. Walking, the dash and the knockback all write to the same [[velocity]], and whichever writes last wins. When you add a new rule, find a case where it could run at the same time as the old ones, and decide which one comes first before you write the code.`,
    steps: [
      {
        baslik: 'Walk and jump',
        gorev: `You start with an empty file. First, get the explorer moving around the cave:

- They should walk left and right, and stop when you let go of the key.
- They should fall to the ground, and jump at least 2 tiles high with the [["jump"]] key.

Play with the numbers until you like them. You'll be playing the whole game with these.`,
        hints: [
          'Everything goes inside [[_physics_process(delta)]]: work out the speed first, then call [[move_and_slide()]] at the very end.',
          "[[Input.get_axis]] gives you the horizontal speed. The vertical speed increases every frame while you're off the ground, and becomes a negative number when you jump.",
          'You wrote this code in the jumping lesson. You can look at your old code below the step.',
        ],
      },
      {
        baslik: 'Tune the jump',
        gorev: `The jump works. Now make it feel good in the player's hands:

- A short press should give a short jump, and a long press a long one.
- A jump pressed right after falling off an edge should count too. But there shouldn't be a second jump in the air.
- The fall speed should have a limit.`,
        hints: [
          'For the short jump: if the character is still going up when the key is released, make [[velocity.y]] smaller.',
          "Keep a timer for the edge. It's full on the ground and counts down in the air. The jump should check this timer, not the ground.",
          "Right after a jump, there's still time left on the timer. What happens if the player presses again at that moment?",
        ],
      },
      {
        baslik: 'Dash',
        gorev: `Give the explorer a short, fast dash. The key is called [["dash"]].

- It should be much faster than walking, and end quickly.
- If no direction key is held, it should go the way the character last faced.

The code is starting to get long. If you move walking and jumping into their own function, like [[walk(direction, delta)]], [[_physics_process]] stays short. You don't have to, but it will help a lot in the next steps.`,
        hints: [
          'Keep two things: the direction the character is facing, and the time left in the dash.',
          "While there's time left, only the dash speed should run. Keep walking, gravity and jumping under [[else]].",
          "[[move_and_slide()]] should run once at the very end in both cases. If you leave with [[return]], you won't be able to shoot during a dash later on.",
        ],
      },
      {
        baslik: 'Limit the dash',
        gorev: `Right now the player can fly through the whole level by pressing the key over and over. Stop that:

- There should be a short wait between two dashes.
- There should be only one dash in the air, and touching the ground should give it back.
- The character shouldn't fall during a dash.`,
        hints: [
          'You need a cooldown timer, and a variable that says "do I have a dash left?"',
          'The cooldown should keep counting down during a dash too. Do it outside the [[if / else]] part.',
          'When does the dash come back? Check the ground before the condition that starts a dash.',
        ],
      },
      {
        baslik: 'Coins and score',
        gorev: `When you touch a coin, the scene calls [[coin_collected()]]. Keep the score in [[score]] and raise it with every coin. You decide how many points a coin is worth, and you can add a combo if you like.

When the score changes, emit the [[score_changed]] signal with the new score.`,
        hints: [
          'You need a variable, a signal and a function.',
          'Raise the score first, then emit the signal. The other way around, whoever is listening sees the old score.',
          '[[score_changed.emit(score)]]',
        ],
      },
      {
        baslik: 'Health',
        gorev: `When you touch a spike or a creature, the scene calls [[take_damage(source)]]. [[source]] is where the damage came from, a [[Vector2]]. You'll use it in the next step.

- [[health]] should go down. You choose how much health to start with, but make it at least 2.
- After a hit, the character shouldn't take damage again for a short time.
- When the health runs out, the [[died]] signal should be emitted once.`,
        hints: [
          'Keep the time without damage in a timer, and count it down every frame.',
          "Check two things at the very start of the function: is there time on the timer, and is there any health left? If the character can't take damage, [[return]].",
          "If a dead character gets hit again, [[died]] shouldn't be emitted again.",
        ],
      },
      {
        baslik: 'Knockback',
        gorev: `You can't feel the hits yet. The explorer should get knocked back:

- They should go away from where the damage came from.
- Even if the player is pushing toward the spike, they should fly back for a brief moment, and then get control back.
- If they're hit during a dash, the dash should end.

If you like, keep a number called [[shake]] and set it to 1 on a hit. The scene shakes the screen by that much.`,
        hints: [
          'To find the direction, compare [[source.x]] with your own [[position.x]].',
          "[[take_damage]] sets the speed once. If walking doesn't stop, it writes over that speed on the next frame.",
          'Keep a separate timer that stops walking for a short time. Set the time left in the dash to zero too.',
        ],
      },
      {
        baslik: 'Shoot',
        gorev: `Time for the explorer to shoot. The scene draws the bullets in the [[bullets]] list. Each bullet is a dictionary with a [[position]], a [[velocity]] and the time it has left, [[lifetime]].

- Pressing the [["attack"]] key should add a bullet to the list.
- The bullet should go the way the character is facing. You're the one who moves it every frame.`,
        hints: [
          'There are two separate jobs: adding a new bullet, and moving the ones in the list. You can write two functions.',
          "You get a bullet's new position by adding [[velocity * delta]] to its old one.",
          'Call both after [[move_and_slide()]], outside the [[if / else]] part of the dash. Then they run during a dash too.',
        ],
      },
      {
        baslik: 'Manage the bullets',
        gorev: `Bullets go into the list but never leave, so the list grows as the game goes on. Bring some order to the gun and the list:

- Holding the key down should fire with a gap between shots.
- There should be at most 10 bullets on the screen at once.
- A bullet whose time is up should leave the list. When a bullet hits something, the scene sets its [[lifetime]] to 0, and that one should leave too.`,
        hints: [
          "Keep a cooldown timer. Shoot if the timer is done and the list isn't full.",
          "Count down a bullet's time in the same place where you move it.",
          'If you delete an element while going through the list, you skip the next one. Pick the ones that stay with [[filter]], or go from the end to the start.',
        ],
      },
      {
        baslik: 'Creature on patrol',
        gorev: `The scene calls [[update_enemy(d, player, delta)]] on every frame for each creature. [[player]] is the player's position, and [[d]] is that creature's dictionary. It already has these inside:

- [[position]], [[velocity]] and [[start]], the place where it started
- [[state]] and [[time]], which start at 0
- [[direction]], which starts at 1

You choose the value of [[d["velocity"]]], and the scene moves the creature at that speed. For now, it should walk back and forth around the place where it started.`,
        hints: [
          'How far from [[start]] should the creature go before it turns around? Pick a number.',
          'If it\'s past the right limit, the direction should be -1. If it\'s past the left limit, 1. Keep the direction in [[d["direction"]]].',
          'Check the limit first, then write the speed.',
        ],
      },
      {
        baslik: 'Creature gives chase',
        gorev: `Now the creature should notice the player:

- When the player comes within about 100 pixels, it should chase them. Once it reaches them, it shouldn't run past.
- When the player gets away, it should go back to its place and then patrol again.`,
        hints: [
          'This is a state machine: patrol, chase, return. Keep the state in [[d["state"]]].',
          "Each state should answer two things: what's its speed, and when does it change to another state? Use [[distance_to]] for the distance.",
          'If the distance where it starts chasing is the same as the one where it gives up, it jitters at the border. Make the giving-up distance a bit larger.',
        ],
      },
      {
        baslik: 'Draw your own level',
        gorev: `Draw your game's own cave. Write it in the [[LEVEL]] constant and the scene will open it:

~~~
const LEVEL = [
    "##########",
    "#P..C...X#",
    "##########",
]
~~~

- [[#]] is a block, [[=]] a platform you can pass through from below, [[C]] a coin, [[^]] a spike.
- [[E]] is a creature, [[T]] a target, [[P]] the start, [[X]] the exit.
- It should be at least 20×6 tiles. The rows should be the same length, and the edges should be walls.
- It should have at least 3 coins and 1 creature.

When you're done, let a friend play it. See where they get stuck, and fix the level.`,
        hints: [
          'Draw it on paper first: the start on the left, the exit on the right, with an obstacle and a reward in between.',
          'Measure how high the explorer jumps, and place the platforms to match.',
          'What does the player learn in the first 10 seconds? Show the danger in an easy spot first, then put in the harder version.',
        ],
      },
      {
        baslik: 'Camera',
        gorev: `The last piece. The scene calls [[update_camera(target, delta)]] every frame and centers the screen on the [[Vector2]] point you return. [[target]] is the player's position.

- The camera should follow the player smoothly.
- It shouldn't show anything outside the level. The screen is 640×360, and a tile is 32 pixels.`,
        hints: [
          "Keep the camera's position in a variable. Move it a bit closer to the target every frame. The [[1.0 - exp(...)]] from the [[lerp]] lesson helps here too.",
          "The camera is the center of the screen. It can go as far left as 320, and as far right as the level's width minus 320. Limit it with [[clamp]].",
          'If the level is smaller than the screen, the upper limit ends up below the lower one. Fix that with [[max]].',
        ],
      },
    ],
    testler: {
      'Yürür ve durur': 'Walks and stops',
      'En az 2 tile zıplar': 'Jumps at least 2 tiles',
      'Kısa ve uzun zıplama farklı': 'Short and long jumps are different',
      'Kenardan düşünce kısa bir hoşgörü var': "There's a short forgiveness window after falling off an edge",
      'Düşme hızının bir sınırı var': 'The fall speed has a limit',
      'Hızlı ve kısa': 'Fast and short',
      'Bakılan yöne gider': 'Goes the way the character faces',
      'Art arda basınca araya bekleme girer': 'Pressing over and over has a wait in between',
      'Havada bir kez, düşmeden': 'Once in the air, without falling',
      'Her para puanı artırır, signal yeni puanı taşır':
        'Every coin raises the score, and the signal carries the new score',
      'Can azalır, hemen ardından gelen sayılmaz': "Health goes down, and a hit right after doesn't count",
      'Can bitince died bir kez yayılır': 'died is emitted once when the health runs out',
      'Hasarın tersine savrulur, sonra kontrol döner': 'Flies away from the damage, then control comes back',
      "Hasar dash'i keser": 'Damage ends the dash',
      'Mermi bakılan yöne gider': 'The bullet goes the way the character faces',
      'Aralıklı ateş, sonra hepsi silinir': 'Fires with gaps, then all bullets are removed',
      'Çarpan mermi listeden çıkar': 'A bullet that hits leaves the list',
      'Oyuncu uzaktayken gidip gelir': 'Walks back and forth while the player is far away',
      'Yaklaşan oyuncunun yanına gelir': 'Comes to a player who gets close',
      'Oyuncu kaçınca yerine döner': 'Goes back to its place when the player gets away',
      'LEVEL geçerli ve oynanabilir': 'LEVEL is valid and playable',
      'Kamera seviyenin dışını göstermez': "The camera doesn't show anything outside the level",
      'Kamera yumuşak takip eder': 'The camera follows smoothly',
      'Her mermi 20 ısı ekler, basılıyken soğumaz': 'Each bullet adds 20 heat, no cooling while the key is held',
      '100 olunca silah kilitlenir': 'The gun locks at 100',
      'Kilitliyken tuş basılı olsa da soğur': 'A locked gun cools even with the key held',
      'Isı 0 olunca yeniden ateş eder': 'Shoots again when the heat reaches 0',
      'Yarı soğumuş silah hâlâ kilitli': "A gun that's half cooled is still locked",
      "Tuş bırakılınca soğur, 0'ın altına inmez": 'Cools when the key is released, never below 0',
      'Dash sırasında da soğur': 'Cools during a dash too',
      'Para almak kilidi açar': 'Picking up a coin unlocks the gun',
    },
    mesaj: {
      'Sağa basınca saniyede {0} piksel gidiyor. Bu seviyede en az 100 olsun.':
        'It moves {0} pixels per second when you press right. Make it at least 100 in this level.',
      'Saniyede {0} piksel gidiyor, platformlara tutunmak imkânsız olur.':
        'It moves {0} pixels per second. Landing on platforms would be impossible.',
      'Tuşu bıraktım, yarım saniye sonra hâlâ kayıyor.':
        "I let go of the key, and half a second later it's still sliding.",
      'Sola basınca sola yürümedi.': "It didn't walk left when I pressed left.",
      'Zıpladı ama yere dönmedi.': 'It jumped but never came back down.',
      'Tuşu basılı tutunca {0} piksel yükseldi. En az 2 tile (64) olsun.':
        'With the key held, it rose {0} pixels. Make it at least 2 tiles (64).',
      '{0} piksel yükseldi, tavana çarpıyor.': 'It rose {0} pixels, so it hits the ceiling.',
      'Tuşa dokunup bırakınca {0}, basılı tutunca {1} piksel yükseldi. Arada belirgin fark olsun.':
        'A tap rose {0} pixels, holding the key rose {1}. Make the difference clear.',
      'Karakter kenardan yürüyerek düşemedi.': "The character couldn't walk off the edge.",
      'Kenardan düştükten 0,03 saniye sonra bastım, zıplamadı.':
        "I pressed 0.03 seconds after falling off the edge, and it didn't jump.",
      'Kenardan düşeli 0,35 saniye olmuştu, havada yine zıpladı.':
        'It had been 0.35 seconds since it fell off the edge, and it still jumped in the air.',
      'Karakter düşmüyor.': "The character doesn't fall.",
      'İki saniye düştü, hızı hâlâ artıyor.': "It fell for two seconds, and it's still speeding up.",
      'Dash hızı {0}, yürüme hızı {1}. Dash belirgin biçimde hızlı olsun.':
        'The dash speed is {0} and the walking speed is {1}. Make the dash clearly faster.',
      'Dash {0} kare sürdü, göz görmeden bitiyor.': "The dash lasted {0} frames. It's over before you can see it.",
      'Dash {0} saniye sürdü. Kısa bir hamle olsun.': 'The dash lasted {0} seconds. Make it a short move.',
      'Sola yürüyüp durdum, dash sola gitmedi.': "I walked left and stopped, and the dash didn't go left.",
      'Üç saniye boyunca tuşa bastım, ikinci dash hiç gelmedi.':
        'I pressed the key for three seconds, and a second dash never came.',
      'Tuşa art arda basınca karakter neredeyse hep dash atıyor. Araya bekleme koy.':
        'When I press the key over and over, the character is dashing almost all the time. Add a wait in between.',
      'Havadayken dash atamadı.': "It couldn't dash in the air.",
      'Yere değmeden {0} kez dash attı. Havada bir hak olsun.':
        'It dashed {0} times without touching the ground. Allow one in the air.',
      'Dash sırasında {0} piksel düştü. O an yerçekimi sussun.':
        'It fell {0} pixels during the dash. Turn gravity off for that moment.',
      'Oyun en az 2 canla başlasın.': 'Start the game with at least 2 health.',
      'take_damage çağırdım, health azalmadı.': "I called take_damage, and health didn't go down.",
      'Aynı anda iki kez çarptı, ikisinde de can gitti.':
        'It got hit twice at the same moment, and lost health both times.',
      'Üç saniye geçti, karakter hâlâ hasar almıyor.':
        "Three seconds have passed, and the character still doesn't take damage.",
      'Otuz kez vurdum, can bitmedi.': "I hit it thirty times, and the health didn't run out.",
      'died {0} kez yayıldı.': 'died was emitted {0} times.',
      'Can bitti, died yayılmadı.': "The health ran out, and died wasn't emitted.",
      'Diken sağdaydı, oyuncu da ona doğru basıyordu. Karakter dikenin içine yürüdü.':
        'The spike was on the right, and the player was pushing toward it. The character walked into the spike.',
      'Diken soldaydı, oyuncu da ona doğru basıyordu. Karakter dikenin içine yürüdü.':
        'The spike was on the left, and the player was pushing toward it. The character walked into the spike.',
      'Diken sağdaydı, oyuncu da ona doğru basıyordu. Karakter yerinden oynamadı.':
        "The spike was on the right, and the player was pushing toward it. The character didn't move.",
      'Diken soldaydı, oyuncu da ona doğru basıyordu. Karakter yerinden oynamadı.':
        "The spike was on the left, and the player was pushing toward it. The character didn't move.",
      'Savrulduktan sonra kontrol oyuncuya geri dönmedi.': "After the knockback, the player didn't get control back.",
      'Dash atarken dikene çarptı, geri savrulmak yerine dash sürdü.':
        'It hit a spike during a dash, and the dash went on when it should have been knocked back.',
      'Ateşe bastım, bullets boş kaldı.': 'I pressed the attack key, and bullets stayed empty.',
      'Mermi 0,1 saniyede yok oldu.': 'The bullet was gone after 0.1 seconds.',
      'Sağa bakarken ateş ettim, mermi ters yöne gitti.':
        'I fired while facing right, and the bullet went the wrong way.',
      'Sola bakarken ateş ettim, mermi ters yöne gitti.':
        'I fired while facing left, and the bullet went the wrong way.',
      'Sağa bakarken ateş ettim, mermi yerinde durdu.': "I fired while facing right, and the bullet didn't move.",
      'Sola bakarken ateş ettim, mermi yerinde durdu.': "I fired while facing left, and the bullet didn't move.",
      'Tuşu 2 saniye basılı tuttum, {0} mermi çıktı.': 'I held the key for 2 seconds. Bullets fired: {0}.',
      'Ekranda aynı anda {0} mermi vardı, en fazla 10 olsun.':
        'There were {0} bullets on the screen at once. Make it 10 at most.',
      'Ateşi bıraktım, 5 saniye sonra listede hâlâ mermi var.':
        'I stopped firing, and 5 seconds later there are still bullets in the list.',
      'Mermi hedefe çarptı, sahne lifetime değerini 0 yaptı, mermi listede kaldı.':
        'The bullet hit the target and the scene set its lifetime to 0, but the bullet stayed in the list.',
      'bullets bir Array olmalı': 'bullets must be an Array',
      'Her mermi position, velocity ve lifetime anahtarları olan bir Dictionary olmalı':
        'Each bullet must be a Dictionary with the keys position, velocity and lifetime',
      'd["position"] ve d["velocity"] Vector2 kalmalı': 'd["position"] and d["velocity"] must stay Vector2',
      'update_camera bir Vector2 döndürmeli': 'update_camera must return a Vector2',
      'Oyuncu uzaktayken yaratık yerinde duruyor. Hızını d["velocity"] ile vermelisin.':
        'The creature stands still while the player is far away. Set its speed with d["velocity"].',
      'Oyuncu uzakta, yaratık hep aynı yöne gidiyor. Bir yerde dönmeli.':
        'The player is far away, and the creature keeps going the same way. It should turn around somewhere.',
      'Yaratık olduğu yerde titriyor.': 'The creature jitters in place.',
      'Oyuncu yaratığın sağında, 100 piksel ötede durdu. Yaratık yanına gelmedi.':
        "The player stood 100 pixels to the right of the creature. It didn't come over.",
      'Oyuncu yaratığın solunda, 100 piksel ötede durdu. Yaratık yanına gelmedi.':
        "The player stood 100 pixels to the left of the creature. It didn't come over.",
      'Yaratık oyuncunun yanına vardı ama orada durmadı, geçip gitti.':
        "The creature reached the player but didn't stop there. It ran past.",
      'Oyuncu kaçarken yaratık peşinden gitmedi.': "The creature didn't go after the player who was running away.",
      'Oyuncu uzaklaşalı 14 saniye oldu, yaratık yerine dönmedi.':
        "The player left 14 seconds ago, and the creature hasn't gone back to its place.",
      '"const LEVEL = [...]" tanımlı değil': '"const LEVEL = [...]" isn\'t defined',
      'LEVEL bir String dizisi olmalı': 'LEVEL must be an array of Strings',
      "LEVEL'in bütün satırları aynı uzunlukta olmalı": 'All rows of LEVEL must be the same length',
      'LEVEL en az 20 sütun × 6 satır olmalı': 'LEVEL must be at least 20 columns × 6 rows',
      'En alt satır tamamen zemin (#) olmalı': 'The bottom row must be all ground (#)',
      'Sol ve sağ kenarlar duvar (#) olmalı': 'The left and right edges must be walls (#)',
      'Bir başlangıç noktası (P) olmalı': 'There must be a start point (P)',
      'En az 3 para (C) olmalı': 'There must be at least 3 coins (C)',
      'En az 1 düşman (E) olmalı': 'There must be at least 1 enemy (E)',
      'Bir çıkış (X) olmalı': 'There must be an exit (X)',
      'Çıkışa giden yol yok, X duvarların arkasında kalmış': "There's no way to the exit, X is stuck behind walls",
      "Oyuncu başlangıçta bir zeminin üstüne inebilmeli (P'nin altında # olsun)":
        'The player must be able to land on ground at the start (put # below P)',
      'Oyuncu sol üst köşede, kamera {0}. Seviyenin dışı görünüyor.':
        'The player is in the top left corner and the camera is at {0}. You can see outside the level.',
      'Oyuncu sağ alt köşede, kamera {0}. Seviyenin dışı görünüyor.':
        'The player is in the bottom right corner and the camera is at {0}. You can see outside the level.',
      'Oyuncu sağ alt köşeye gitti, kamera ({0}, {1}) yerine {2} noktasında kaldı.':
        'The player went to the bottom right corner. The camera should be at ({0}, {1}), but it stayed at {2}.',
      'Oyuncu birden uzaklaştı, kamera tek karede oraya sıçradı. Yumuşak gitsin.':
        'The player suddenly moved far away, and the camera jumped there in one frame. Make it move smoothly.',
      'Kamera oyuncunun peşinden çok yavaş gidiyor.': 'The camera follows the player too slowly.',
      'heat adında bir sayı lazım.': 'You need a number called heat.',
      "Tuşu uzun süre basılı tuttum, heat {0} oldu. 100'e çıkmalıydı.":
        'I held the key for a long time, and heat was {0}. It should reach 100.',
      'Oyun başında heat {0}, 0 olmalıydı.': 'heat is {0} at the start of the game. It should be 0.',
      'Tuşu 8 saniye basılı tuttum, {0} mermi çıktı.': 'I held the key for 8 seconds. Bullets fired: {0}.',
      'Tuşu basılı tutarken {0} mermi çıktı, heat {1} oldu. {2} olmalıydı.':
        'Bullets fired while holding the key: {0}. heat was {1}. It should be {2}.',
      'Isı 100 oldu ama tuş basılıyken {0} mermi daha çıktı.':
        'The heat reached 100, but holding the key still fired more bullets: {0}.',
      'Kilitli silah 1 saniyede {0} soğudu. 50 olmalıydı.':
        'The locked gun cooled by {0} in 1 second. It should be 50.',
      'Silah soğudu ama tuş basılıyken yeniden ateş etmedi.':
        "The gun cooled down but didn't fire again while the key was held.",
      "Isı {0}'e indi, 0 olmadan silah ateş etti.": 'The heat dropped to {0}, and the gun fired before it reached 0.',
      'Ateşe bastım, iki mermi çıkmadı.': "I held the attack key and didn't get two bullets.",
      'Tuşu bıraktım, 0,4 saniyede {0} soğudu. 20 olmalıydı.':
        'I let go of the key, and it cooled by {0} in 0.4 seconds. It should be 20.',
      'Uzun süre ateş etmedim, heat {0}. 0 olmalıydı.':
        "I didn't fire for a long time, and heat is {0}. It should be 0.",
      'Kilitli silahla dash attım, dash sırasında ısı {0} azaldı. Yaklaşık 3,3 olmalıydı.':
        'I dashed with a locked gun, and the heat dropped by {0} during the dash. It should be about 3.3.',
      'Para aldım, heat {0} oldu. 0 olmalıydı.': 'I picked up a coin, and heat was {0}. It should be 0.',
      'Para alınca heat 0 oldu ama silah hâlâ ateş etmiyor.':
        "heat went to 0 with the coin, but the gun still doesn't fire.",
    },
    ozet: 'In Godot, you split this code into separate scenes: Player, Enemy, Bullet, Camera2D, TileMap. The next job is to build the game in the editor.',
    c: [
      [
        'The level has 5 columns and 3 rows, and each tile is 32 pixels: 160 × 96. `find` starts counting at 0, so X is at 3.',
        [
          'The first calculation uses the length of a row, which is the width. The height comes second.',
          'It would be 4 if counting started at 1. The first character is number 0.',
        ],
      ],
    ],
    hg: [
      "After a wall jump, the arrow keys should do nothing for a moment. Time isn't up yet, but the character turns back to the wall.",
    ],
    h: [
      [
        'The lock starts at 0.25 seconds. Is the condition true for that value?',
        "The lock is less than 0.5, so it never worked, and the direction key wiped out the knockback. For it to last until the time runs out, you check whether it's greater than 0.",
      ],
    ],
    g: [
      [
        'How many coins are in your level? `level` is made of rows. `count_items` should find how many times the character `tile` appears in it. For example, in `["#C#", "CC."]`, `"C"` appears 3 times.',
        'Go through the rows first, then the characters of each row. You need two nested loops.',
      ],
    ],
    zor: {
      title: 'Overheating gun',
      gorev: `The explorer can shoot without ever letting go of the key, so there's nothing to think about in a fight. Now the gun should heat up.

- [[var heat = 0.0]] should hold the gun's heat. **Every bullet** fired adds **20**.
- When the heat **reaches 100, the gun locks**. No bullets come out while it's locked.
- While it's locked, the heat should drop by **50 per second**, even if the attack key is held. The gun should unlock when the heat reaches 0, not before.
- When it isn't locked and the attack key isn't held, the heat should also drop by 50 per second. It shouldn't drop while the key is held.
- The heat should never go below 0.
- The gun should keep cooling during a dash too.
- Picking up a coin should cool the gun right away: [[heat]] becomes 0 and the gun unlocks.

The bar at the top right of the scene shows the heat. All the old rules of the lesson should still work.`,
      hints: [
        "You can't tell from the heat whether the gun is locked: at 40 it could be either. You need to keep track of that separately.",
        'Find the line that fires the bullet and the condition for shooting. The heat goes up there, and the lock goes into that condition.',
        'Where do you put the cooling line so it also runs during a dash? Look at how the bullets keep moving during one.',
      ],
      olcer: ['heat'],
      ozet: 'In Halo, plasma weapons overheat after firing for a while and stop working for a moment. The player has to think about when to let go of the trigger.',
    },
  });

  D('bitir', {
    b: {
      s: 'Your game draws 60 frames per second on average. But a player says "it stutters on every wave." Who\'s right?',
      o: [
        'The player, a single frame could be taking too long',
        'The number, 60 frames is enough',
        "Both, the player's screen is broken",
      ],
      n: [
        "60 is an average. It doesn't show how long a single frame took.",
        "The stutter comes every time a wave arrives. A broken screen wouldn't wait for the wave.",
      ],
      a: 'If 59 frames are fast and one is very slow, the average still looks good. But the screen freezes on that one frame, and the player sees it.',
    },
    k: `The frame budget is the longest time a frame can take. If the game draws 60 frames per second, each frame gets 1000 / 60, which is about 16.7 milliseconds. Movement, collisions and drawing all have to finish in that time.

If a frame is late, the screen freezes for a moment and players say the game stutters. If the one frame where a wave arrives takes 80 milliseconds, the average can still look good, but the player sees the freeze on that frame. That's why you check the longest frame along with the average.

### What you'll use in this lesson

- [[frames]]: An array with how many milliseconds each frame took.
- [[BUDGET]]: The longest time a frame can take, 16.7.
- [[spawn_wave(count)]]: Adds this many enemies to the queue.
- [[waiting]]: The number of enemies waiting in the queue.
- [[tick()]]: Runs once per frame and gives the number of enemies that arrived on that frame.

### Finding the slow frame

Compare the frames right before and right after the wave. Which one takes longer now: creating enemies, movement or collisions? Change a single thing, then measure again with the same wave.

### Spreading work over frames

If a job doesn't fit in one frame, you can split it over several. If the rest of the game takes 6 ms, about 10.7 ms of the budget is left. If each enemy takes 2 ms, how many enemies fit in a frame at most?

Picking a number that's too small causes trouble too, because the last enemy arrives late. At 60 frames per second, half a second is 30 frames. Work out how many frames 40 enemies take with your number, and compare the two.`,
    gorev: `The game seems to run smoothly, but it freezes for a moment on every wave. The average doesn't show a problem.

- [[worst(frames)]] should give the time of the longest frame.
- [[hitches(frames)]] should give how many frames went **over** [[BUDGET]].

Then send the wave in the scene and look at the results.`,
    steps: [
      {
        baslik: 'Measure the freeze',
        gorev: `The game seems to run smoothly, but it freezes for a moment on every wave. The average doesn't show a problem.

- [[worst(frames)]] should give the time of the longest frame.
- [[hitches(frames)]] should give how many frames went **over** [[BUDGET]].

Then send the wave in the scene and look at the results.`,
        hints: [
          'Both go through the list from start to end. One finds the largest, the other counts.',
          'To find the largest: [[longest = max(longest, ms)]].',
          'To count, write [[if ms > BUDGET:]] and [[count += 1]] inside the loop.',
        ],
      },
      {
        baslik: 'Split the work over frames',
        gorev: `The problem is clear: 40 enemies arrive on the same frame. Each one takes 2 ms, and the rest of the game takes 6 ms.

- Write [[const PER_FRAME]]: how many enemies can arrive on one frame at most?
- [[tick()]] should bring in only that many and leave the rest for the next frames.
- No frame should go over 16.7 ms. No enemy should be missing, and the last one should arrive within half a second.`,
        hints: [
          'How many enemies fit in a frame? 6 ms are already taken, and each enemy takes 2 ms.',
          'The number that arrives on a frame is the smaller of two: the ones waiting, or [[PER_FRAME]].',
          'Lower [[waiting]] by as many enemies as you brought in. For [[PER_FRAME]], work out how many enemies fit in the time left in the frame.',
        ],
      },
    ],
    testler: {
      '40 kişilik dalga donmadan geliyor': 'A wave of 40 arrives without a freeze',
      'Küçük dalga ve boş kareler': 'A small wave and empty frames',
      'Dalga bitmeden yenisi gelirse': 'A new wave before the last one is done',
      'En kötü kare bulunuyor': 'Finds the worst frame',
      'Geç kalan kareler sayılıyor': 'Counts the late frames',
      'Kareye sığan en çok düşman gelir': 'As many enemies as fit in the frame arrive',
      'Bütçe dolmuşsa kimse gelmez': 'Nobody arrives when the budget is used up',
      'Sayı verilmezse base 6 sayılır': "base counts as 6 when you don't give a number",
      '10 boş kareden sonra 1 düşman gelir': '1 enemy arrives after 10 empty frames',
      'Araya bir düşman girince sayma baştan başlar': 'An enemy arriving in between restarts the count',
      'Bekleyen yokken geçen kareler sayılmaz': "Frames with nobody waiting don't count",
      'Biten bekleyiş yeni dalgaya geçmez': "A finished wait doesn't carry over to a new wave",
    },
    mesaj: {
      '40 kişilik dalga': 'Wave of 40',
      'Tek düşman': 'A single enemy',
      '7 kişilik dalga': 'Wave of 7',
      'Üst üste üç dalga': 'Three waves in a row',
      '{0}: bir karede {1} düşman doğdu, o kare {2} ms sürdü. Sınır 16,7.':
        '{0}: {1} enemies spawned on one frame, and it took {2} ms. The limit is 16.7.',
      '{0}: {1} düşman gelecekti, {2} tanesi doğdu.': '{0}: {1} should arrive, but {2} spawned.',
      '{0}: son düşman {1} kare sonra geldi. Yarım saniyeyi, yani 30 kareyi geçmesin.':
        '{0}: the last enemy arrived after {1} frames. Keep it within half a second, which is 30 frames.',
      'tick() o karede doğan düşman sayısını döndürmeli.':
        'tick() must return the number of enemies that spawned on that frame.',
      '[{0}] içinde en uzunu {1}, worst bir şey döndürmedi.':
        'The longest in [{0}] is {1}, but worst returned nothing.',
      '[{0}] içinde en uzunu {1}, worst {2} dedi.': 'The longest in [{0}] is {1}, but worst said {2}.',
      '[{0}] içinde {1} kare geç kaldı, hitches bir şey döndürmedi.':
        'Late frames in [{0}]: {1}. hitches returned nothing.',
      '[{0}] içinde {1} kare geç kaldı, hitches {2} dedi.': 'Late frames in [{0}]: {1}. hitches said {2}.',
      '[16,7, 16,6] içinde 0 kare geç kaldı, hitches bir şey döndürmedi.':
        'Late frames in [16.7, 16.6]: 0. hitches returned nothing.',
      '[16,7, 16,6] içinde 0 kare geç kaldı, hitches 1 dedi.': 'Late frames in [16.7, 16.6]: 0. hitches said 1.',
      '[16,7, 16,6] içinde 0 kare geç kaldı, hitches 2 dedi.': 'Late frames in [16.7, 16.6]: 0. hitches said 2.',
      'tick(base) o karede gelen düşman sayısını döndürmeli.':
        'tick(base) must return the number of enemies that arrived on that frame.',
      '{0}. karede oyunun geri kalanı {1} ms sürdü. {2} düşman geldi, {3} olmalıydı.':
        'On frame {0}, the rest of the game took {1} ms. Enemies that arrived: {2}. It should be {3}.',
      '8 düşmanı tick() ile getirdim, {0} ve {1} geldi. 5 ve 3 olmalıydı.':
        'I brought in 8 enemies with tick(), and got {0} and {1}. It should be 5 and 3.',
    },
    ozet: 'Split over 10 frames, all 40 enemies arrive in a sixth of a second. To the player, it still looks like they all came at once.',
    c: [
      [
        'The average is 26 ms, but what the player sees is the 80 ms freeze. `max` gives the longest frame.',
        [
          '8 is the most common time. The average counts the 80 too: 104 / 4 = 26.',
          "`max` doesn't give the average. It finds the largest number in the array.",
        ],
      ],
    ],
    hg: ['10 enemies are waiting, and up to 4 should appear each frame. After the first 4, the rest never come.'],
    h: [
      [
        '10 enemies are waiting, and 4 of them spawn on the first frame. What should `waiting` be after that?',
        'When four enemies spawned, the other six were wiped out too. If you only subtract the ones that spawned, the rest wait for the next frames.',
      ],
    ],
    g: [
      [
        '`frames_needed` should find how many frames a job is spread over. There are `count` jobs, and at most `per_frame` of them get done in a frame. 41 jobs, four at a time, take 11 frames.',
        'Even if only one job is left for the last frame, that frame counts too. The division you have now drops the decimals.',
      ],
    ],
    kav: {
      ne: "The time in which everything in a frame has to be done. For 60 frames per second, that's 16.7 ms.",
      ara: 'Find a spot in a game where the screen freezes for a moment. What could be loading or spawning right then?',
    },
    s: {
      s: 'Your game takes 12 ms per frame, and the limit is 16.7 ms. When a wave comes, 5 enemies spawn on the same frame, 2 ms each. The game stutters at that moment. Which one ends the stutter?',
      o: [
        'Spread the enemies over five frames',
        'Cut the wave down to 3 enemies',
        'Make the background 1 ms lighter',
        'Measure the average frame time',
      ],
      n: [
        "12 plus 6 is 18 ms. That's still over the limit.",
        '11 plus 10 is 21 ms.',
        "The average looks good, because only one frame stutters. And measuring doesn't fix anything by itself.",
      ],
      a: "With one enemy per frame, a frame takes 14 ms. Five frames are less than a tenth of a second, so the player most likely won't notice.",
    },
    tasarim: {
      fikir: `The game still does the same amount of work, but now it splits it over frames, so it doesn't freeze.

When your game slows down, always go in this order: measure first, find what takes the most time, fix it, measure again. If you start by guessing, you'll usually fix the wrong spot. In Godot, the **Profiler** does the measuring. Click the frame that froze and it shows you what took how long.

Now it's time to finish your own game. Move to a computer and start with the "Finish it" project below!`,
      kaynak: [
        [
          'Godot docs, "General optimization tips"',
          'https://docs.godotengine.org/en/stable/tutorials/performance/general_optimization.html',
        ],
        [
          'Godot docs, "The Profiler"',
          'https://docs.godotengine.org/en/stable/tutorials/scripting/debug/the_profiler.html',
        ],
        ['Derek Yu, "Finishing a Game"', 'https://makegames.tumblr.com/post/1136623767/finishing-a-game'],
      ],
    },
    zor: {
      title: 'Every frame is different',
      gorev: `The rest of the game doesn't take 6 ms on every frame. It goes up to 13 ms during an explosion and down to 4 ms on a quiet frame. A fixed [[PER_FRAME]] stutters on one and makes enemies wait for nothing on the other.

- [[tick(base = 6.0)]] should take how many ms the rest of the game takes on that frame.
- Each enemy is still 2 ms. **As many enemies as fit** in that frame should arrive: the time shouldn't go over [[BUDGET]], and there should be no room left for one more. If nobody fits, 0 arrive.
- Enemies shouldn't wait forever. If some are waiting and nobody could arrive for **10 frames in a row**, **1 enemy** should arrive on the next frame even if it doesn't fit. Then the count starts over.
- Frames that pass with nobody waiting shouldn't count toward those 10.
- [[tick]] should still give the number of enemies that arrived on that frame, and [[worst]] and [[hitches]] should stay the same.`,
      hints: [
        'How many enemies fit in the time left in the frame? What does that calculation give if the rest of the game takes longer than the budget?',
        'Keep a counter for how many frames have passed with nobody arriving. When does it go up, and when does it become 0?',
        'If the counter goes up while nobody is waiting, what happens to a new wave that comes at a heavy moment?',
      ],
      ozet: 'Big games split up level loading like this too: each frame does as much work as fits in the time left, and the rest waits for the next frame.',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
