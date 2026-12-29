/* lessons_algorithms.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('kabarcik', {
    yazi: {
      '# kaybolmasın diye': "# so it isn't lost",
      '"Health"': '"Leo"',
      '"Can"': '"Max"',
      '"Ayla"': '"Amy"',
      '"Ece"': '"Eve"',
    },
    b: {
      s: 'People of different heights are standing in a row. You walk from one end to the other, once. Whenever the person on the left is taller than their neighbor on the right, you swap the two. The pass is over. Who do you know for sure is in the right place?',
      o: ['The tallest one, at the very end', 'The shortest one, at the very start', "Nobody, one pass isn't enough"],
      n: [
        'It happened here, but only by luck. If the shortest person had been at the end, one pass would have moved them just one step to the left.',
        'Once you reach the tallest person, nobody can get past them. They keep moving right until the pass ends.',
      ],
      a: "Once you find the tallest person, you carry them to the right all the way, so they're last when the pass ends: [[[1, 4, 2, 5]]]. The shortest one moves at most one step to the left per pass. So every pass puts at least one person in the right place.",
    },
    k: `Bubble sort puts an array in order by comparing elements that are next to each other. If the one on the left is bigger than the one on the right, they swap. You go through the array from start to end again and again until it's sorted.

Say your scoreboard is [[[5, 1, 4, 2]]]. On the first pass, 5 swaps with 1, then with 4 and 2, and ends up last. The array becomes [[[1, 4, 2, 5]]]. On the second pass, 4 settles next to it: [[[1, 2, 4, 5]]].

### Swapping two elements

~~~
var temp = list[i]
list[i] = list[i + 1]
list[i + 1] = temp
~~~
[[temp]] keeps the value on the left. Without it, the second line writes over that value and you're left with two copies of the same number.

### How many passes does it take?
At the end of each pass, one more element has reached its place. So an array with n elements needs at most n - 1 passes. That gives you two shortcuts:

- The elements at the end are already in place, so later passes can skip them.
- If nothing was swapped during a pass, the array is sorted and you can stop there.

### A common mistake
There's nothing to the right of the last element. If the loop goes that far, [[list[i + 1]]] reaches outside the array and the game gives an error.

In your own game you'll use the built-in [[sort()]]. Writing this once by hand gets you used to nested loops and indexes.`,
    d: `Don't memorize an algorithm. Ask what you know for certain at the end of each pass. Here, after i passes, the last i elements are in place. A fact like this, which stays true for the whole loop, is called a loop invariant.

In your own game you'll use [[sort()]] and [[sort_custom()]]. [[sort_custom()]] asks you for a comparison function, which answers the question "should a come before b?" If the two are equal, it must return [[false]]. If you write [[<=]] and not [[<]], Godot may give the error "bad comparison function".

To compare scores first and names only when the scores are equal, put both in the same function. In the code below, Ada takes first place with 9 points. Max and Amy have the same score, so the alphabet decides between them.`,
    gorev: `[[sort_list(list)]] should sort numbers from smallest to largest. You can't use [[sort()]], write it yourself.

Don't make a new array. Sort the array you're given and return it at the end. It should also work for an empty array and for an array with one element.`,
    hints: [
      'Each pass puts one number in its place. How many passes do you need for all of them?',
      'Write two nested loops. The outer one counts the passes, the inner one looks at two neighbors. The last element has nothing to its right, so where should the inner loop stop?',
      'Write [[for pass_no in range(n - 1):]] and inside it [[for i in range(n - 1 - pass_no):]]. If [[list[i] > list[i + 1]]], swap the two. At the very end, [[return list]].',
    ],
    testler: {
      'Yerinde sıralar (orijinal dizi sıralanır)': 'Sorts in place (the original array gets sorted)',
      'sort() kullanılmadan yazılmış': 'Written without sort()',
      'Kilitli göz yerinde kalıyor': 'A locked slot stays put',
      'İki kilit yan yana': 'Two locks side by side',
      'Kilitler karışık sırada ve iki uçta': 'Locks in mixed order, at both ends',
      'Bütün gözler kilitli': 'Every slot is locked',
      'Kilit listesi boşken hepsi sıralanıyor': 'With no locks, everything gets sorted',
      'Boş dizi': 'Empty array',
      'Verilen dizinin kendisi değişiyor': 'The array you were given is the one that changes',
    },
    mesaj: {
      'sort() kullanılmamalı: karşılaştırıp yer değiştirerek kendin sırala.':
        "Don't use sort(). Sort it yourself by comparing and swapping.",
    },
    ozet: 'Sorting is behind scoreboards, and it decides who goes first in a turn-based game.',
    c: [
      [
        'One pass carries the largest element to the end: 3 swaps with 1 first, then with 2.',
        [
          'The loop runs twice. After the first swap, 3 is compared with 2 as well.',
          '3 is greater than 1, so they swap on the very first step.',
        ],
      ],
      [
        'On the first pass, 3 moves right twice: `[2, 1, 3]`. On the second pass, only 2 and 1 swap. An array in reverse order like this one needs the most swaps.',
        [
          "That's only the swaps of the first pass. When the second pass starts, 2 is still ahead of 1.",
          'There are 4 comparisons, but in the last one 2 and 3 are already in order, so nothing swaps.',
          '3 alone needs two swaps to get to the end.',
        ],
      ],
      [
        "After each pass, one more element at the end is in place, so the next pass checks one fewer: 3 + 2 + 1. For an array of 4 elements, that's all the work there is.",
        [
          "You'd get 9 if the inner loop ran 3 times on every pass. It gets shorter as `pass_no` grows.",
          'Those are only the comparisons of the first pass.',
          'Elements already in place are skipped, and even the longest pass has only 3 comparisons.',
        ],
      ],
    ],
    hg: [
      "The two numbers should swap: 5 and 8 should become 8 and 5. The 5 is gone, and there's an 8 in both places.",
      'The code should go through the list once and put neighbors in order. It gives an error at the end of the list.',
      'The passes should go on until the list is sorted. It quits after the first one, and the list is still mixed up.',
    ],
    h: [
      [
        '8 shows up twice and 5 is gone. Before the old spot of 5 was changed, where was 5 saved?',
        "`d[i]` had already been overwritten. The old value is in the temporary variable `g`, and that's the one to put back.",
      ],
      [
        "The error message names element 3, which isn't in the array. When does `i + 1` become 3?",
        "There's nothing to the right of the last element, so `d[i + 1]` went outside the array. A loop that looks at the neighbor on the right runs one time fewer.",
      ],
      [
        'The sorting was abandoned after the first pass. When should the loop stop early?',
        'The early exit was backwards, so it gave up after the first pass with a swap. The array is sorted when a pass has no swaps at all, and only then can you stop.',
      ],
    ],
    g: [
      [
        "Is the scoreboard in order? `is_sorted` should return `true` if the array goes from smallest to largest, and `false` if it doesn't. Two equal numbers side by side are still in order.",
        'A single pair of neighbors in the wrong order settles the answer. To say `true`, you must have checked them all.',
      ],
      [
        'The fighters are waiting for their turns. `bring_to_front` should swap fighter i with the one on its left and return the array. If `i` is 0, that fighter is already in front, so leave the array alone.',
        'While swapping, keep one of the values in a temporary variable. Which index holds the element on the left?',
      ],
      [
        'Build a scoreboard. The elements look like `["Ada", 50]`. `leaders` should use bubble sort to put the highest score first, then return the array. Don\'t use `sort`.',
        'The score is element 1 of each entry. This time the bigger one should move left.',
      ],
    ],
    zor: {
      title: 'Locked slots',
      gorev: `The "sort" button on your bag arranges items by price. But the player has locked some slots, and the items in those shouldn't move.

Add a second parameter to [[sort_list]]: [[locked]]. It holds the positions of the locked slots. The first slot is 0.

- The number in a locked slot stays where it is.
- The other numbers fill the other slots from smallest to largest. If a locked slot is in the way, the order continues on the other side of it.
- [[locked]] can come in any order. If it's empty, everything gets sorted as before.
- The old call [[sort_list(list)]] should still work. For that, give the parameter a default value: [[locked: Array = []]].
- Again, sort the array you're given, and don't use the built-in [[sort()]].

Example: [[sort_list([5, 9, 1, 4], [1])]] should give [[[1, 9, 4, 5]]].`,
      hints: [
        'Right now you compare each number with the one just to its right. If that one is locked, which one should you compare with?',
        'First write the positions of the unlocked slots into a list. Then walk through that list.',
        'In the example, the unlocked slots are 0, 2 and 3. If you think of these three as neighbors, how much do your two old loops have to change?',
      ],
      ozet: "Many games with an inventory let you lock an item. The sort button leaves it alone, so the key you're used to always uses the same item.",
    },
  });

  D('ikili', {
    yazi: { '# cevap "daha büyük" ise:': '# if the answer is "higher":' },
    b: {
      s: 'I\'m thinking of a number between 1 and 1000. After each guess I say "higher", "lower" or "you got it". In the worst case, how many guesses do you need?',
      o: ['10', '100', '500', '1000'],
      n: [
        'Going up in tens could take about this long. One guess can rule out far more numbers than that.',
        '500 is a good first guess. How many numbers are left after it?',
        'That\'s how long it takes to try the numbers one by one. But the answer "higher" rules out a whole lot of numbers at once.',
      ],
      a: "Always ask for the number in the middle. You say 500, and half the numbers are gone. Then 250, then 125... You'll have it by the tenth guess at the latest. Even for a million numbers, 20 guesses are enough. The only condition is that the numbers are in order.",
    },
    k: `Binary search finds what you're looking for in a sorted array by always checking the middle. Each time, the value in the middle rules out about half of the elements that are left.

Say you're looking for 700 in a scoreboard sorted from smallest to largest. If the score in the middle is 400, 700 can't be to the left of it. One look rules out 400 and every score to its left. If the middle score were 900, you'd rule out that one and everything to its right.

~~~
var left = 0
var right = list.size() - 1
while left <= right:
    var mid = (left + right) / 2
    # compare list[mid] with target
    # then change left or right
~~~
- [[left]] and [[right]] are the two ends of the range you're searching.
- [[mid]] is the middle of that range. Dividing two [[int]] values drops the fraction, so [[mid]] is always a valid index.
- When there's one element left in the range, [[left]] and [[right]] are equal. The condition uses [[<=]] so that this one gets checked too.

### How fast is it?
Checking 1,000,000 elements one by one can take 1,000,000 steps. Binary search is done in 20 at most. For the 200,000 rows in this lesson, 18 steps are enough.

### The array must be sorted
In an array that isn't sorted, the middle number tells you nothing about the left and the right. You could throw away the wrong half and miss a number that's in the array.

### A common mistake
If the middle element isn't the one you want, the new boundary has to leave it out. Otherwise the range doesn't shrink and the loop never ends. Test this by looking for a missing number in an array with one element. Your code should return [[-1]] and stop.`,
    d: `Every guess cuts the options in half. That's why 20 guesses cover a million options, and 30 cover a billion.

**Why might the loop never end?** If you write [[left = mid]], then with two elements left in the range, [[mid]] comes out equal to [[left]] again. The range doesn't shrink and the loop runs forever. That's why the left boundary gets [[mid + 1]].

**What do you write for [[right]]?** It depends on what you're looking for. If you want one particular element, the middle is ruled out, so you write [[mid - 1]]. If you want the first number that meets a condition, the middle could still be the answer, so you write [[mid]] and use [[left < right]] for the loop.

**It works without an array too.** Take the question "is this speed enough to clear the wall?" Up to some speed the answer is always no, and after that it's always yes. The code below looks for a boundary like that: the first number whose square is 2000 or more. The square of 44 is 1936 and the square of 45 is 2025, so the result is 45.

For arrays, Godot has a built-in [[bsearch()]]. If the value isn't in the array, it doesn't return [[-1]]. It returns the index where the value would go.`,
    gorev: `Your game has a table with 200,000 rows, **sorted** from smallest to largest. [[binary_search(list, target)]] should find the index of the number you're looking for. If it isn't there, return [[-1]].

The starter code gives the right answer, but it checks every row one by one. The last test stops it at 3,000 steps.`,
    hints: [
      "You checked the middle row, and it's smaller than your target. Which rows don't you have to look at anymore?",
      "Keep track of the two ends of the range: [[left]] and [[right]]. Each time, move one of them right next to the middle. If they pass each other, the number isn't there.",
      "If the middle number is too small, [[left]] moves to one past the middle. If it's too big, [[right]] moves to one before it. Stop when the two pass each other.",
    ],
    testler: {
      '200.000 elemanda 3.000 adımdan az': 'Under 3,000 steps for 200,000 elements',
      'Canlar 10 ve 4, 4 vuruş hakkı': 'Health 10 and 4, 4 hits allowed',
      'Her düşmana tek vuruş düşüyorsa en büyük can': 'With one hit per enemy, the highest health',
      'Vuruş hakkı çoksa 1 hasar yeter': 'With plenty of hits, 1 damage is enough',
      'Bir vuruş eksilince 2 gerekir': 'With one hit fewer, it takes 2',
      'Artan can için bir vuruş daha gider': 'Leftover health costs one more hit',
      'Düşmandan az vuruş varsa -1': '-1 if there are fewer hits than enemies',
      'Farklı canlar ve haklar': 'Different healths and hits',
      'Bir milyar canlı düşman': 'An enemy with a billion health',
      'Milyarlık can en çok 20.000 adım': 'A billion health in at most 20,000 steps',
    },
    mesaj: {
      'Yanlış indeks: {0} (beklenen 172839)': 'Wrong index: {0} (expected 172839)',
      '{0} adım sürdü; binary search 3.000 adımdan azında bulmalı.':
        'It took {0} steps. Binary search should find it in under 3,000.',
      'Canlar {0}, hak {1}. Cevap {2} oldu, {3} olmalıydı.':
        'Health {0}, hits {1}. The answer was {2}. It should be {3}.',
      '{0} adım sürdü, en çok 20.000 olmalıydı.': 'It took {0} steps. It should take 20,000 at most.',
    },
    ozet: "To find the player's level in an XP table, you don't have to look at every row.",
    c: [
      [
        'The range halves on every pass: 50, 25, 12, 6, 3, 1. This is where binary search gets its speed.',
        [
          '50 is the value of `right` after the first pass. The question is how many passes there are.',
          "You'd get 99 if `right` went down by one each time. Here it's cut in half.",
        ],
      ],
      [
        'The middle value, 11, is too small, so the left half is gone. The middle of the right half, 17, is too big, and 14 is the only one left.',
        [
          "After 11, the numbers left are 14, 17 and 20. The middle one isn't 14.",
          "That's what you'd see if it went through the array from the start. This search begins in the middle.",
          '17 is bigger than 14, the target. The next place to look is to the left of 17, not the right.',
        ],
      ],
      [
        'The boss has 70 health and each arrow does 15 damage. The code asks how many arrows are enough. 4 arrows do 60 and 5 arrows do 75. The range closes right at that boundary.',
        [
          '4 arrows do 60 damage, and the boss is still standing with 10 health.',
          '10 is the upper limit where the search starts. Fewer arrows are enough.',
          "7 arrows do 105 damage, which is enough. But you want the smallest number that's enough.",
        ],
      ],
    ],
    hg: [
      '6 is at position 2 in the list. The search ends without finding it.',
      "There's no 8 in the list, so the search should give -1. Right now you get an error instead.",
      "The list goes from smallest to largest, and 40 is at the end. The search can't find it and says -1.",
    ],
    h: [
      [
        "6 is in the array but it isn't found. When there's one element left in the range, what are `left` and `right`?",
        "When `left == right`, there's still one element to check. With `<`, the loop ended without looking at it.",
      ],
      [
        'The array has 3 elements, but the code looked at element 3. How did `o` get to that value?',
        "The last index is `size() - 1`. When you searched for a large number, `o` went outside the array and the game gave an error. With small numbers you'd never notice.",
      ],
      [
        'The first number it checks is 20. Which side of it is 40 on, and which way does the code go?',
        "If the middle number is too small, the target is on the right, but the code was throwing away the right half. With the direction flipped, it can't even find an element that's in the array.",
      ],
    ],
    g: [
      [
        "In a sorted array, find the index of the first element greater than x. If there isn't one, `first_greater` should return `d.size()`. For example, in `[1, 3, 3, 7]` the first element greater than 3 is at index 3.",
        'If the middle one is greater than x, it could be the answer, so keep it. If not, the answer is to the right of it.',
      ],
      [
        "Someone picked a number from 1 to 100. You always guess the middle of the range that's left, and if there's no exact middle, the smaller of the two. `guesses_needed` should return which guess finds the number. The first guess is 50, so the answer is 1 for 50 and 2 for 75.",
        'Play the game in code: keep the lower and upper limits, narrow the range after each wrong guess, and count.',
      ],
      [
        "This time the scoreboard goes from largest to smallest. `find_rank` should use binary search to find the index of the score, and return -1 if the score isn't in the table.",
        'The order is reversed. If the middle score is bigger than your target, which side is the target on now?',
      ],
    ],
    zor: {
      title: 'The weakest sword that works',
      gorev: `You're giving the player a sword at the start of a level. If it's too strong, the level is boring. If it's too weak, they can't finish. [[weakest_sword(enemies, hits)]] should find the smallest damage that's enough.

- [[enemies]] holds the health of each enemy, and [[hits]] is how many hits the player gets in total.
- Each hit lands on one enemy and takes away exactly the damage. A sword with 4 damage kills an enemy with 10 health in 3 hits.
- Return the **smallest whole number** of damage that can kill every enemy within [[hits]] hits.
- If there are fewer hits than enemies, no sword is good enough. Return [[-1]] then.
- There's always at least one enemy, and its health is at least 1. Health can be as high as **a billion**. You can't try every damage value one by one: the last test stops you at 20,000 steps.

Example: with health [[[10, 4]]] and 4 hits, the answer is 4. With 3 damage it would take 6 hits.`,
      hints: [
        'Split the job first: if you knew the damage, could you work out how many hits it takes?',
        "If 4 damage is enough, so is 5. If 3 isn't enough, neither is 2. That's a lot like searching a sorted table.",
        "This time, don't stop when the middle damage is enough, because a smaller one might be too. And what's the most damage you could ever need?",
      ],
      ozet: 'Game makers sometimes tune the difficulty of a level this way. The computer tries a number, checks whether the level can be finished, and narrows the range.',
    },
  });

  D('ozyineleme', {
    yazi: {
      '# duracağı yer': '# where it stops',
      '"hazine"': '"treasure"',
      '# biraz küçüğü': '# a bit smaller',
      'zemin': 'ground',
      'çık ': 'out ',
      '"kök"': '"root"',
    },
    b: {
      s: 'This function calls itself halfway through its work. In what order do the numbers appear on the screen?',
      o: ['1, 2, 3', '3, 2, 1', 'Only 3'],
      n: [
        "That's what you'd get if `print` came before the call. Here, each call waits for the one inside it first.",
        'The inner calls have a `print` line too, and those run as well.',
      ],
      a: 'Before it prints, [[back(3)]] waits for [[back(2)]] to finish, and that one waits for [[back(1)]]. The innermost call finishes first, so 1 is printed first. Without the [[n == 0]] line, none of them would ever stop.',
    },
    nasil: [
      'There are two boxes, one inside the other. [[boxes(2)]] will count them.',
      'This box counts as 1. To count the ones inside, the function calls itself as [[boxes(1)]] and waits for the answer.',
      '[[boxes(1)]] calls [[boxes(0)]]. There are no boxes left, so it stops here and gives 0.',
      'The waiting calls finish in order: 1 + 0, then 1 + 1. The result is 2.',
    ],
    k: `Recursion is when a function calls itself. Each time, it asks for a slightly smaller version of the same job, and at some point it stops. The point where it stops is called the **base case**.

Say you want a countdown before a wave starts:

~~~
func countdown(n):
    if n == 0:      # base case
        return
    print(n)
    countdown(n - 1)
~~~
[[countdown(3)]] prints 3 and calls [[countdown(2)]]. That one prints 2 and goes on with 1. When [[n]] is 0, the function returns without printing anything. Every call has its own [[n]], and they don't change each other's.

### Check two things when you write one
- At which value does the function stop?
- Does every call bring it closer to that value?

If either one is missing, the calls never end and the game gives an error.

### Calls that return a result
The function can also return a value. For the factorial of 4, you need the factorial of 3 first. The inner call finds it and returns it, and you use that result to finish your own step.

### Not doing the same work twice
The line [[fib(n - 1) + fib(n - 2)]] makes two calls at once, and they work out the same numbers over and over. Even [[fib(30)]] takes more than a million calls. If you write every result you find into a dictionary, you never have to work it out a second time. This is called memoization.

~~~
if memo.has(n):
    return memo[n]
~~~
This check has to come before the new calculation. And remember to write the result into the dictionary when you find it, or [[memo]] stays empty.`,
    d: `Don't try to follow every call in your head. Trust that the function works for the smaller job, and write just one step.

Recursion is most useful for things nested inside each other: folders, branching dialogue, Godot's scene tree. For a flat list, a loop is a better fit.

**Don't go too deep.** Every call takes up memory until it finishes. If calls are nested thousands deep, you get a "stack overflow" error. Write a job like that with a loop and an array.

The code below counts the pieces in a tree. The function starts at 1 for itself, then uses the same function to find the count under each child and adds it. For a piece with no children, the loop never runs and the result is 1. Here the base case comes for free.`,
    gorev: `Both functions should call themselves.

- [[factorial(n)]]: all the whole numbers from n down to 1, multiplied together. For 5, that's 5 × 4 × 3 × 2 × 1 = 120. [[factorial(0)]] is 1.
- [[fib(n)]]: 0, 1, 1, 2, 3, 5, 8... Each number is the sum of the two before it. [[fib(0)]] is 0 and [[fib(1)]] is 1.

The [[fib]] you're given is correct, but [[fib(60)]] never finishes. Look at how many times it works out the same number, and fix that.`,
    hints: [
      'If you know the factorial of 4, what do you have to do to get the one for 5? Also, draw the calls of [[fib(5)]] on paper. How many [[fib(2)]]s are there?',
      "Write each answer you find into a dictionary, and take it from there the next time. Keep the dictionary outside the function, or it's reset on every call.",
      "In both functions, stop at the smallest numbers and don't call yourself. [[fib]] should check the dictionary first, and write the result there before it returns.",
    ],
    testler: {
      'fib(60) hızlıca hesaplanır (hafıza şart)': 'fib(60) is fast (needs memoization)',
      'Yapmak ucuzsa parçalar': 'Parts, if crafting is cheaper',
      'Dükkân ucuzsa dükkân': 'The shop, if the shop is cheaper',
      'Tarifi olmayan eşya': 'An item with no recipe',
      'Dükkânda olmayan eşya': "An item the shop doesn't have",
      'Parçanın da ucuz yolu': 'The cheapest way for the parts too',
      'Fiyat değişince yeni cevap': 'A new answer when prices change',
      'Aynı sözlükte fiyat değişince de yeni cevap': 'A new answer when a price changes in the same dictionary',
      '40 kat iç içe tarif': 'Recipes nested 40 deep',
    },
    ozet: 'You use recursion when you walk through a skill tree. Chess programs use it too, to search for moves.',
    c: [
      [
        '4 + 3 + 2 + 1 + 0 = 10. Each call waits for the result of the next smaller one and adds its own number.',
        [
          '4 is only what the first call adds. The results of the inner calls come back too.',
          "You'd get 24 if the numbers were multiplied. The code has a `+`.",
        ],
      ],
      [
        'The line after a call runs when the inner call has finished. The last one in is the first one out, so the way back is in reverse order.',
        [
          'On the way back up from the ground, the call for floor 1 finishes first, because it started last.',
          'Right after `in 2` is printed, it goes down. "out 2" waits for the whole descent to finish.',
          '`return` only ends the call at the ground. The ones waiting above pick up where they left off.',
        ],
      ],
      [
        "When there's an array inside the array, the function asks itself for that one's total too. It doesn't matter how deep it goes: 1 + 5 + 4.",
        [
          "The inner arrays aren't skipped, `sum_all(x)` adds their totals.",
          "The innermost 4 is missing. It's two arrays deep, but the function gets there too.",
          '3 is the number of elements in the outer array. The code adds up the numbers themselves.',
        ],
      ],
    ],
    hg: [
      'Multiplying five 2s together should give 32. The code gives 0.',
      'There are boxes inside the box, four in total with the outer one. The code only counts the outer one.',
      'Moving only right and down, there are 10 ways to reach the corner. The code finds 12.',
    ],
    h: [
      [
        'Why is the result exactly 0? The deepest call returns a value. What does that value get multiplied by on the way up?',
        "The deepest call returned 0, so every multiplication above it became 0 too. Any number to the power of 0 is 1, so that's what it should return.",
      ],
      [
        'The inner boxes do get counted. But where do those counts go?',
        "The code found the number of inner boxes but never added it to anything. If you don't use the value a function returns, it's lost.",
      ],
      [
        '(3, 1) and (2, 2) are different places. Can `memo` tell them apart?',
        "(3, 1) and (2, 2) have the same sum, so one was reading the other's answer. The dictionary key has to tell all the parameters apart.",
      ],
    ],
    g: [
      [
        '`sum_digits` should add up the digits of a number with recursion. `n % 10` gives the last digit, and `n / 10` gives the rest of the number. For 253, the result is 10.',
        "What's the digit sum of a one-digit number? You can stop there.",
      ],
      [
        "Chain bombs: when a bomb of power g explodes, it throws out two bombs of power g - 1. A bomb of power 0 doesn't explode. `explosion` should return the total number of explosions. A bomb of power 2 makes 3.",
        'One explosion is the bomb itself, the rest come from the two bombs it throws out. How many explosions does each of those make?',
      ],
      [
        "You're looking for the largest square tile that covers the screen with no gaps. `tile` gets the screen's width and height. If b is 0, the answer is a. If not, ask the same question with b and `a % b`. For a 12 by 8 screen, the answer is 4.",
        "The base case is in the task. In the other case, return the function's own answer.",
      ],
    ],
    zor: {
      title: 'Buy it or make it?',
      gorev: `The player can buy an item from the shop or make it from parts. [[cheapest(item, prices, recipes)]] should find how much gold the cheapest way to get that item costs.

- [[prices]] holds the shop's prices: [[{"iron": 5, "wood": 2, "sword": 30}]].
- [[recipes]] holds the recipes: [[{"sword": ["iron", "iron", "wood"]}]]. The same part can appear more than once, and you pay for each one.
- If an item is in both, pick the cheaper way. The sword above costs 12 gold.
- Parts can have recipes too. Find the cheapest way for those as well.
- Every item is in at least one of the two. No recipe ever leads back to itself.
- Recipes can be nested 40 deep, and you should still answer right away.
- The shop changes its prices every day. When the function is called with new prices, it shouldn't return the old answer.`,
      hints: [
        'To find the price of the sword, you first need the cheapest way to get iron. Which function answers that question?',
        'The answer for an item is the smaller of two numbers: the shop price and the total of the parts. One of them may not exist.',
        "The memory you used for [[fib]] helps here too, but what's in it goes out of date when prices change. When can you empty it? If the function that calls itself does the emptying, you lose the speed.",
      ],
      ozet: 'In crafting games, players build spreadsheets for this. With this function, a box in the game itself can say "make it for 12, buy it for 30".',
    },
  });

  D('komsu', {
    yazi: {
      '# grid[y][x]: 0 = boş, 1 = duvar': '# grid[y][x]: 0 = empty, 1 = wall',
      '# önce satır, y': '# the row first, y',
      '# kaç satır var': '# how many rows',
    },
    b: {
      s: "You're at the left edge of the map, and the map ends to your left. You look at the tile on your left anyway. What gets printed?",
      o: ['castle', 'null', 'Nothing, it gives an error'],
      n: [
        "There's no tile there, but GDScript doesn't give you an empty value either. What does number -1 point to in an array?",
        "If you'd gone past the right edge, you'd get an error. Negative numbers, though, count from the end of the array.",
      ],
      a: "In an array, -1 gives you the last element. The character looked left and saw the castle on the far side of the map! There's no error, so this is hard to notice. At the right edge, the game does give an error. Before you look at a tile, ask whether it's on the map.",
    },
    nasil: [
      'The map is an array of rows. Each row is an array too.',
      '[[grid.size()]] is the number of rows. [[grid[0].size()]] is the number of cells in the first row.',
      "[[Vector2i]] is a position with whole numbers. To read a cell, the row comes first, and that's y.",
      'Add a direction and you move to the cell next to it. The cell below has a 1.',
    ],
    k: `A grid is a map made of tiles. In code it's an array that holds rows, and each row is an array too. In this lesson, [[0]] is an empty tile and [[1]] is a wall.

The robot is on tile (2, 1) and wants to go right. First it has to work out where that tile is, then look at what's there:

~~~
var h = Vector2i(2, 1)
var right = h + Vector2i.RIGHT   # (3, 1)

print(grid[h.y][h.x])
print(grid.size())       # number of rows
print(grid[0].size())    # number of columns
~~~
[[Vector2i]] holds the position of a tile, and it only takes whole numbers. x is the column number and y is the row number. Add a direction to a tile and you get its neighbor on that side. The number of rows is the height of the map, and the number of columns is its width.

### y first, then x
In the array, you pick the row first, then the tile inside that row. That's why a position is written [[Vector2i(x, y)]] but the map is read as [[grid[y][x]]].

### Looking outside the map
Check that a neighbor is on the map before you read it. The edges don't all behave the same way:

- If you go past the right or the bottom, the game gives an error.
- If you go past the left or the top, there's no error. Number -1 gives the last element, and the robot sees the far side of the map.

The second one is more dangerous, because the wrong result comes silently. For both x and y, check that it isn't below 0 and that it doesn't go past the size.

### Try it in a corner
In the top left corner, with no walls around, you can only go in two of the four directions. If your code gives more than two neighbors there, go back to the boundary check.`,
    d: `[[Vector2i(x, y)]] when you write a position, [[grid[y][x]]] when you look in the array. Most grid bugs come from this flipped order. If you always read tiles through one function, like [[take(h)]], there's only one place where you can mix it up.

**Don't test with a square map.** On a 5×5 map, the code runs without an error even if you swap x and y. Try a 5×3 map and the bug shows up right away.

**From a world position to a tile:** Divide the position by the tile size and round down: [[Vector2i((position / tile).floor())]]. In the code below, tiles are 16 pixels. -5 pixels is before zero, so it falls on tile -1. Without [[floor()]], you'd get 0.

**From a tile back to a world position:** Add a half to the tile's number and multiply by the tile size, and you get its center. TileMapLayer has both built in: [[local_to_map]] and [[map_to_local]].`,
    gorev: `The robot is standing on a tile and asks which tiles it can go to.

- [[is_inside(grid, h)]]: is tile h on the map?
- [[neighbors(grid, h)]]: out of the tiles to the right, left, below and above, the ones it can go to. Leave out walls and anything outside the map.

If [[grid[y][x]]] is 0 the tile is empty, if it's 1 it's a wall. The map's width and height can be different. The four directions are ready in [[DIRECTIONS]].`,
    hints: [
      'The map has four edges. How do you ask whether a tile is past each of them?',
      'Neither x nor y can be below 0. Their upper limits are different: the number of rows for y, and the length of a row for x. To find the tile next to it, add the direction.',
      '[[var k = h + direction]]. First [[is_inside(grid, k)]], then [[grid[k.y][k.x] == 0]]. Join them with [[and]] in this order. If the first one is false, the second is never checked.',
    ],
    testler: {
      'is_inside: (0, 0) içeride': 'is_inside: (0, 0) is inside',
      'is_inside: (3, 2) köşe içeride': 'is_inside: (3, 2), the corner, is inside',
      'is_inside: (-1, 0) dışarıda': 'is_inside: (-1, 0) is outside',
      'is_inside: (4, 0) dışarıda (genişlik 4)': 'is_inside: (4, 0) is outside (width 4)',
      'is_inside: (0, 3) dışarıda (yükseklik 3)': 'is_inside: (0, 3) is outside (height 3)',
      'neighbors (1, 1): yukarı ve aşağı boş, sağ-sol duvar':
        'neighbors (1, 1): empty above and below, walls left and right',
      'neighbors (0, 0): köşede, harita dışına taşmaz': "neighbors (0, 0): in the corner, doesn't leave the map",
      'neighbors (3, 2): sağ alt köşe': 'neighbors (3, 2): bottom right corner',
      'Boş alanda sekiz kare': 'Eight tiles in an open area',
      'Haritanın köşesinde üç kare': 'Three tiles in a corner of the map',
      'Çapraz kare duvarsa yok': 'No diagonal if that tile is a wall',
      'Yandaki tek duvar çaprazı kapatıyor': 'One wall at the side blocks the diagonal',
      'Alttaki tek duvar da kapatıyor': 'One wall below blocks it too',
      'İki duvarın arasından geçilmiyor': "Can't slip between two walls",
      'Bir duvar iki çaprazı birden kapatıyor': 'One wall blocks two diagonals',
      'neighbors dört yönlü kaldı': 'neighbors still has four directions',
    },
    ozet: "Minesweeper and match-3 games keep looking at neighboring tiles too. You'll also use this function to find paths.",
    c: [
      [
        '`g[row][column]`: column 0 of row 2 holds 4. There are 3 rows and 2 columns.',
        [
          '1 is in the first row. The `[2]` at the front picks the last row, which is the array `[4, 5]`.',
          '`g.size()` counts the rows, `g[0].size()` counts the tiles in one row. These two are swapped.',
        ],
      ],
      [
        "At the left edge, `x - 1` becomes -1, and GDScript gives the last element of the same row. There's no error, and an enemy would see the far side of the map.",
        [
          "-1 doesn't go to the previous row. It goes to the end of the same row.",
          'x and y are swapped here. The first brackets hold `h.y`, which is the row.',
          '`e` is the neighbor on the right. The code subtracts 1 from x.',
        ],
      ],
      [
        "In the corner, 5 of the 9 tiles fall outside the map. One of the 4 that are left is the tile itself, so skip that one too if you're counting neighbors.",
        [
          "You'd get 9 without the boundary check. Tiles with a negative x or y aren't counted.",
          '3 is the number of neighbors. The code counts tile (0, 0) itself as well.',
          "8 is how many neighbors a tile in the middle of the map has. You're in a corner here.",
        ],
      ],
    ],
    hg: [
      "The map is two tiles wide, and tiles are counted from 0. Tile 2 is outside the map, but the code says it's inside.",
      'The map has one row. Tiles are counted from 0, and the stone is on tile 2. The code gives an error when it looks there.',
      'On the map, 1 means a wall. The character should stop in front of it, but it walks in.',
    ],
    h: [
      [
        "The map has 2 columns. What's the number of the last one?",
        'With 2 columns, the valid x values are 0 and 1. `<=` let one extra through.',
      ],
      [
        'The map has a single row, and the robot is in column 2. Which one does the code pick first?',
        "In the array, the row comes first, and that's y. On a square map this bug can stay hidden, but on a map with one row it shows up right away.",
      ],
      [
        'The player walked into a wall. The code has two tiles, `h` and `k`. Which one is it checking for a wall?',
        "The wall check looked at the tile the player was standing on, and that one is always empty. If you don't check the tile they're going to, the player walks into the wall.",
      ],
    ],
    g: [
      [
        '`count_walls` should count the walls on the map, meaning how many `1`s there are.',
        'The map is made of rows. How would you count the walls in just one row?',
      ],
      [
        "You stepped on a tile in Minesweeper. What number should it show? `count_mines` should count the mines (1) in the 8 neighbors of h, diagonals included. Don't go outside the map, and don't count h itself.",
        'Go from one before to one after, in both rows and columns. For each tile there are two questions: is it on the map, and is it h itself?',
      ],
      [
        "The exit door on the map is marked with a 2. `find_index` should return the position of the first tile that holds the given value. Search from top to bottom, and left to right in each row. If the value isn't there, return `Vector2i(-1, -1)`.",
        'You can return as soon as you find it. When you write the position, remember that x is the column and y is the row.',
      ],
    ],
    zor: {
      title: 'No squeezing past corners',
      gorev: `Now the robot walks diagonally too. But it shouldn't squeeze through the corner where two walls meet. A player who sees that says "it went through the wall".

Write the function [[neighbors_8(grid, h)]]. It should give the tiles the robot can reach in one step, in any order.

- The four straight directions work as before: no walls, and nothing outside the map.
- The four diagonal tiles count too, but only if the tile is on the map and empty.
- For a diagonal step, the tiles on both sides of the corner must also be **empty**. To go down and to the right, both right and down have to be empty. If even one of them is a wall, that diagonal is out.
- [[neighbors(grid, h)]] should still give only the four straight directions.`,
      hints: [
        'You already have a function that finds the straight neighbors. The new one can start with the list it gives you.',
        'Every diagonal is the sum of two straight directions. Which three tiles do you have to check to go down and to the right?',
        'If the diagonal is [[d]], what do [[Vector2i(d.x, 0)]] and [[Vector2i(0, d.y)]] stand for?',
      ],
      ozet: "AStarGrid2D, Godot's built-in pathfinder, has this choice too. You can allow diagonal steps always, never, or only when nothing is in the way.",
    },
  });

  D('flood', {
    yazi: { '# baştaki çıkar': '# the first one leaves', '# sona girer': '# joins at the end' },
    b: {
      s: 'In Minesweeper you tapped an empty tile, and the empty tiles next to it should open too. The rule is simple: every tile that opens also opens the empty tiles next to it. You tried it and the game froze. Why?',
      o: [
        'Two neighbors keep opening each other',
        'The tiles at the edge go off the map',
        'The map is big, you just need to wait a bit longer',
      ],
      n: [
        "If it went off the map, you'd get an error message, or the wrong tile would open. But the game just keeps running without stopping.",
        "It would freeze on a map with two tiles as well. The work isn't slow, it never ends.",
      ],
      a: "You opened the tile next to you, it opened you, you opened it again... Even two tiles never finish. If you write down the tiles you've opened, you never go to the same one twice.",
    },
    k: `Flood fill starts at one tile and finds every tile you can reach from there. When you spill water on the floor, it spreads to the tiles next to it, then to the ones next to those, and stops at walls. This is also how empty areas open up in Minesweeper, and how the paint bucket works in a drawing program.

Visiting tiles in this order, from near to far, is called BFS. You keep the tiles that are waiting in an array, take from the front and add to the end:

~~~
var queue = [start]
var visited = {start: true}
while not queue.is_empty():
    var h = queue.pop_front()
    # look at h, add the tiles next to it
    # to the queue if they're new
~~~
- [[queue]] holds the tiles waiting for their turn. [[pop_front()]] takes the first one out of the queue and gives it to you.
- [[visited]] holds the tiles you've already seen. Without it, two neighbors keep adding each other and the loop never ends.
- When the queue is empty, you've found every tile you can reach, and that's where the loop stops.

### When should you mark a tile?
Mark a tile the moment you add it to the queue. If you wait until you take it out, another neighbor may add it a second time before then. The start tile goes into the queue as well, so it's marked at the very beginning.

### Try it
Split the map with a wall from one side to the other. Your code should only give the tiles on the side where the water is. The empty tiles behind the wall shouldn't be in the list.`,
    d: `If you take from the front of the array, you go to the nearby tiles first. That's BFS. If you take from the end, you go in one direction as far as you can. That's called DFS. Both can answer "which tiles are connected?" If you're asking "which one is nearest?", you need BFS.

**What if you mark too late?** If you mark a tile when you take it out of the queue, the same tile can get in more than once, and your result has duplicates. Even if you filter them out afterward, the code has done work it didn't need to.

You can use the same method to find rooms on a map that nobody can reach, or to work out how far a sound travels.

In the code below, every number has two children: the children of 0 are 1 and 2, and the children of 1 are 3 and 4. 1 got into the queue first, so its children come before the children of 2. That's why [[order]] goes from 0 to 6 in order.`,
    gorev: `You're pouring a bucket of water on the map. [[fill(grid, start)]] should return every tile the water reaches.

- The water starts at [[start]], spreads in four directions through empty tiles, and doesn't go through walls.
- [[start]] comes first in the list. Then come the tiles one step away, then the ones two steps away.
- Each tile is in the list once.

[[neighbors]], which you wrote in the last lesson, is ready.`,
    hints: [
      "You've reached a tile. Do you go to the tiles next to it right away, or do you write them in a queue? Which one visits the nearby tiles first?",
      'Keep three things: the ones waiting, the ones seen, and the result. Until the queue runs out, take the first one and add its unseen neighbors to the end.',
      'Count a tile as seen the moment you add it to the queue. If you mark it when you take it out, the same tile can get into the list twice.',
    ],
    testler: {
      'İlk eleman başlangıç hücresi': 'The first element is the start tile',
      'Her hücre sadece bir kez': 'Every tile only once',
      'Sol üst bölge: 5 hücre': 'Top left area: 5 tiles',
      'Sağ bölge: 11 hücre': 'Right area: 11 tiles',
      'Kapalı alt bölge: 3 hücre': 'Closed area at the bottom: 3 tiles',
      'Ziyaret sırası BFS (yakından uzağa)': 'Visits in BFS order (near to far)',
      'Tek karelik boşluk kapanıyor': 'A gap of one tile gets closed',
      'Sınırdaki mağara kalıyor': 'A cave right at the limit stays',
      'Hepsi küçükse hepsi kapanıyor': 'If all are small, all get closed',
      'Çapraz değen kareler ayrı mağara': 'Tiles that touch diagonally are separate caves',
      'Kapatacak bir şey yoksa harita aynı': 'With nothing to close, the map stays the same',
      'Hiç boş kare yok': 'No empty tiles at all',
      'Görülen 1 atlanır': '1 was seen, so it gets skipped',
      'Aynı komşu iki kez girmez': "The same neighbor doesn't get in twice",
    },
    mesaj: {
      'Boş dizi döndü': 'It returned an empty array',
      'İlk eleman başlangıç hücresi (0, 0) olmalı': 'The first element should be the start tile, (0, 0)',
      'Bazı hücreler birden fazla kez var ({0} eleman, {1} farklı)':
        'Some tiles are in there more than once ({0} elements, {1} different)',
      '{0} hücre bekleniyordu, {1} bulundu': 'Expected {0} tiles, found {1}',
      '({0}) hücresine ulaşılabilir ama listede yok': "Tile ({0}) can be reached but isn't in the list",
      '({0},{1}) hücresine ulaşılabilir ama listede yok': "Tile ({0}, {1}) can be reached but isn't in the list",
      '({0},{1}) eksik': '({0}, {1}) is missing',
      '({0}) eksik': '({0}) is missing',
      'Sıra BFS değil: uzak hücre ({0}, {1}) yakın olandan önce geldi. Kuyruk mu kullanıyorsun (pop_front)?':
        "This isn't BFS order: the far tile ({0}, {1}) came before a nearer one. Are you using a queue (pop_front)?",
    },
    ozet: 'Tap an empty tile in Minesweeper and the whole empty area opens. The paint bucket in drawing programs does the same job.',
    c: [
      [
        'In a queue, the first one in is the first one out: you take from the front and add to the end.',
        [
          "3 is at the end of the array. To take that one, you'd write `pop_back()`.",
          "`pop_front()` doesn't just show you the element, it also takes it out of the array.",
        ],
      ],
      [
        "You take from the front, so 1's neighbors, 2 and 3, are finished first, and 4 comes after them. If you took from the end, you'd go to the bottom of one corridor first.",
        [
          'When 4 got into the queue, 3 was already waiting, so 3 goes first.',
          '2 got into the queue before 3.',
          "4 isn't a neighbor of 1. You only see it when you enter 2.",
        ],
      ],
      [
        'The water starts at 0, flows to 1 and 2, and stops at the wall at 3. Tile 4 behind it is empty, but nothing reaches it.',
        [
          'There are four empty tiles on the map, but the last one is behind the wall.',
          "Water can't go through the wall, so neither the wall nor what's behind it counts.",
          'Tile 0, where the water starts, is in `seen` too.',
        ],
      ],
    ],
    hg: [
      'Three rooms are connected, and all of them should be visited. The code never leaves the first one.',
      'There are two rooms, and each should be counted once. The code counts three.',
      'The nearest chest is right next door, in room 2. The code goes to room 4, which is farther away.',
    ],
    h: [
      [
        'The search never leaves the place it started. When it looks from 1 to 2, has 2 been seen before?',
        "Only places you haven't seen go into the queue. The `not` was missing, so the search never spread anywhere.",
      ],
      [
        'There are two rooms, but it counts three. Which room gets into the queue a second time?',
        "The start room wasn't marked, so its neighbor put it back in the queue and it was counted twice. Every room that goes into the queue must be marked, the first one included.",
      ],
      [
        'If it had looked at 2 first, it would have found the chest right away. Which end of the queue is the room taken from?',
        'Taking from the end made the search dive into 3 first and find the chest in 4. If you want the one next door, take from the front so the search spreads from near to far.',
      ],
    ],
    g: [
      [
        'How many rooms can the player get to from this one? `reached` should start in the room `start`, follow the connections, and count the rooms it reaches. The start room counts too. `connections[room]` is the array of neighboring rooms.',
        'The queue and the dictionary of seen tiles from the lesson work here too. How many rooms are in the dictionary at the end?',
      ],
      [
        'This is a paint bucket with just one row. `paint` should set tile i, and every tile connected to it in an unbroken run of the same color, to `new_value`, then return the array. If you paint tile 0 of `[1, 1, 2, 1]` with 5, you get `[5, 5, 2, 1]`. `new_value` is always a different color.',
        'Save the old color before you paint. Spread both left and right, and stop when the color changes or the array ends.',
      ],
      [
        "Write the inner step of BFS. `add_neighbors` should mark every neighbor that hasn't been seen before in `seen`, and add it to the end of `queue`.",
        'The starter code adds every neighbor. What should you check before adding one, and what should you write down when you do?',
      ],
    ],
    zor: {
      title: 'Close the small caves',
      gorev: `The cave you drew at random has tiny gaps left in it that don't lead anywhere. The player sees them on the map but can't get there.

[[close_small(grid, smallest)]] should fill them with walls.

- Empty tiles that are connected count as one cave. Connections go in four directions. Tiles that only touch diagonally aren't connected.
- If a cave has **fewer** than [[smallest]] tiles, all of its tiles become 1. A cave with exactly [[smallest]] tiles stays.
- Change the map you're given, and return how many caves you closed.
- Leave the other caves and the walls alone.
- [[fill]] should still work as before.`,
      hints: [
        'Starting from one tile, [[fill]] gives you every tile of that cave. That also tells you how many there are.',
        'Go through every tile on the map and start [[fill]] from the empty ones. If the cave is small, turn its tiles into walls.',
        "Do you need to start [[fill]] again from every tile of a big cave? You could write down the tiles you've already seen.",
      ],
      ozet: 'Games that generate random caves do a cleanup like this after drawing the map. Small gaps get closed, and the big ones stay or get connected with tunnels.',
    },
  });

  D('bfs', {
    yazi: {
      '# null: iz burada başlamış': '# null: the trail started here',
      '# diziyi ters çevirir': '# reverses the array',
      '(3.000.000)': '(3,000,000)',
    },
    b: {
      s: "The enemy looks for the player by spreading out like the water in the last lesson. The water has just reached the player's tile. Does the enemy know which way to walk now?",
      o: [
        "No, it only knows that there's a path",
        'Yes, all the wet tiles are the path',
        'Yes, the last tiles that got wet are the path',
      ],
      n: [
        "The water went into dead ends too. Those tiles are wet, but they don't lead to the player.",
        'The last ones to get wet are the farthest from the start. They might not even be next to each other.',
      ],
      a: "The water spread everywhere, dead ends included. All the enemy knows is that there's a way to the player. But if every tile remembers where the water came from, you can walk back from the player. And the path you get is the shortest one.",
    },
    k: `To find the shortest path with BFS, you write down one more thing for each tile: which tile did the water come from? When the enemy reaches the target, you use this to trace the path backward.

~~~
var came_from = {start: null}
# when you see the next tile k for the first time:
came_from[k] = h
~~~
[[came_from]] is a dictionary. The key is a tile, and the value is the tile you came from. Nothing comes before the start, so its value is [[null]].

You don't need a separate [[visited]] dictionary. If [[came_from.has(k)]] is true, you've already seen that tile.

### Rebuilding the path
Start at the target and at each step move to the previous tile in [[came_from]]. When you see [[null]], you're at the start. The tiles you've collected go from the target to the start, and [[reverse()]] puts them in walking order.

### Why is it the shortest?
BFS looks at the tiles one step away first, then the ones two steps away. If there were a shorter path to the target, it would have gotten there sooner. If several paths have the same length, you find one of them. This is true as long as every step costs the same.

### Two common mistakes
**Writing over a record.** Whoever finds a tile first got there by the shortest path. If the tile is in the dictionary, don't change its record.

**Assuming the target was reached.** If the target is behind walls, it's never in the dictionary. Check that it's there before you start walking back.`,
    d: `**If 100 enemies are looking for the same player**, don't run 100 separate searches. Start from the player, spread out once, and write on each tile how many steps away the player is. Every enemy walks to the neighboring tile with the smallest number. This is called a flow field.

**If they can walk diagonally too**, the steps aren't all the same length, because a diagonal one is longer. Then you need Dijkstra, which is in the next lesson.

The code below rebuilds a path. It starts at the target, d, and goes to c, b and a. The value of a is [[null]], so it stops there. At that point the array is in reverse order, and [[reverse()]] fixes it.`,
    gorev: `[[find_path(grid, start, target)]] should return the tiles the enemy will walk on.

- The path starts with [[start]] and ends with [[target]]. Every step goes to an empty tile next to the last one.
- Return the shortest path.
- If the target can't be reached, return [[[]]].
- If the enemy is already at the target, the path has a single tile: [[start]].`,
    hints: [
      'First you spread out until you reach the target, then you come back. What do you have to write down on the way out so that you can come back?',
      'Don\'t just mark a tile as "seen". Write down where you came from. A tile that\'s in the dictionary has already been seen.',
      "If the target isn't in the dictionary, there's no path. If it is, start there and go back by looking at where each tile came from. The path comes out backward, so reverse it at the end.",
    ],
    testler: {
      'Geçerli bir yol: komşu adımlar, duvarsız': 'A valid path: neighboring steps, no walls',
      'En kısa yol': 'The shortest path',
      'Dolambaçlı yol (duvarın etrafından)': 'A winding path (around the wall)',
      'Ulaşılamayan hedef → []': "Target can't be reached → []",
      'start == target → [bas]': 'start == target → [start]',
      'Önce anahtar, sonra kapı': 'Key first, then the door',
      'Aynı kareden dönülebiliyor': 'It can go back over the same tile',
      'Anahtarsız yol daha kısaysa o': 'The path without the key, if shorter',
      'Anahtarla kestirme daha kısa': 'The shortcut with the key is shorter',
      'Anahtar kapının arkasındaysa yol yok': 'No path if the key is behind the door',
      'Anahtar yoksa kapı açılmaz': "Without a key, the door doesn't open",
      'Anahtar yoksa düz yol yine bulunuyor': 'Without a key, the open path is still found',
      'Bir anahtar iki kapı': 'One key, two doors',
      'Oyuncu anahtarın üstünde başlıyor': 'The player starts on the key',
      'Hedef anahtarın kendisi': 'The target is the key itself',
      'Rastgele haritalar': 'Random maps',
      'Kaç kare sürüyor': 'How many tiles it takes',
    },
    mesaj: {
      'Yol {0} adım, en kısası {1} adım': 'The path is {0} steps, the shortest is {1} steps',
      'Yol {0} adım, en kısası {1}': 'The path is {0} steps, the shortest is {1}',
      'Fonksiyon bir Array döndürmeli': 'The function must return an Array',
      'Boş dizi döndü ama hedefe bir yol var': "It returned an empty array, but there's a path to the target",
      'Yol başlangıç hücresiyle ({0}) başlamalı': 'The path should begin with the start tile ({0})',
      'Yol başlangıç hücresiyle ({0},{1}) başlamalı': 'The path should begin with the start tile ({0}, {1})',
      'Yol hedef hücresiyle ({0},{1}) bitmeli': 'The path should end with the target tile ({0}, {1})',
      'Yol hedef hücresiyle ({0}) bitmeli': 'The path should end with the target tile ({0})',
      'Yolda haritanın dışında bir hücre var: ({0}, {1})': 'The path has a tile outside the map: ({0}, {1})',
      'Yol bir duvarın içinden geçiyor: ({0}, {1})': 'The path goes through a wall: ({0}, {1})',
      'Yolda ardışık iki hücre komşu değil: ({0}, {1}) → ({2}, {3})':
        "Two tiles in a row on the path aren't neighbors: ({0}, {1}) → ({2}, {3})",
      'Bir liste dönmeliydi.': 'It should have returned a list.',
      'Hedefe gidilemiyordu, boş liste dönmeliydi. Gelen: {0}':
        "The target can't be reached, so it should have returned an empty list. It returned: {0}",
      'Hedefe gidilemiyordu, boş liste dönmeliydi. Gelen: {0} Harita: {1}':
        "The target can't be reached, so it should have returned an empty list. It returned: {0} Map: {1}",
      'Yol vardı, boş liste döndü.': 'There was a path, but it returned an empty list.',
      'Listede sadece Vector2i kareler olmalı.': 'The list should only hold Vector2i tiles.',
      'Yol start ile başlamıyor.': "The path doesn't begin with start.",
      'Yol target ile bitmiyor.': "The path doesn't end with target.",
      'Yolda yan yana olmayan ya da iki kez yazılmış kareler var: {0}':
        "The path has tiles that aren't next to each other or are written twice: {0}",
      'Yolda yan yana olmayan ya da iki kez yazılmış kareler var: {0} Harita: {1}':
        "The path has tiles that aren't next to each other or are written twice: {0} Map: {1}",
      'Yol duvardan geçiyor: {0}': 'The path goes through a wall: {0}',
      'Yol duvardan geçiyor: {0} Harita: {1}': 'The path goes through a wall: {0} Map: {1}',
      'Anahtar alınmadan kapıdan geçildi: {0}': 'It went through a door without the key: {0}',
      'Anahtar alınmadan kapıdan geçildi: {0} Harita: {1}': 'It went through a door without the key: {0} Map: {1}',
      '{0} karelik yol geldi, {1} karelik bir yol var.': "Your path has {0} tiles, but there's one with {1}.",
      'Harita: {0}': 'Map: {0}',
    },
    ozet: 'A character that walks to the tile you tap, or an enemy that chases you through a maze, can find its path with this search.',
    c: [
      [
        'The `came_from` chain walks back from the target. For the right order, you need `reverse()` at the end.',
        [
          'This is the walking order. No line in the code reverses the array.',
          "The value of A is `null`, but A itself isn't. So it gets added to the array too.",
        ],
      ],
      [
        "You can get to 4 from both 2 and 3. 2 came up first, so it saw 4 first. By the time it was 3's turn, 4 was already written down.",
        [
          "3 looks at 4 too, but `has` finds it in the dictionary, so the record doesn't change.",
          "There's no door straight from 1 to 4. You go through another room.",
          'Only the start, which is 1, has the value `null`.',
        ],
      ],
      [
        'If you can jump one or three tiles per move, it takes at least 3 moves to get to 7: 3 + 3 + 1. The first time BFS reaches a tile, it writes the smallest number of moves.',
        [
          "You'd get 7 by always going one tile. You can jump three as well.",
          'Two jumps of three tiles get you to 6. How many moves are left?',
          "Two moves cover 6 tiles at most, which isn't enough for 7.",
        ],
      ],
    ],
    hg: [
      'The code should start at the target and trace the path back. It gets stuck and never ends.',
      'On the way from A to C, the first step should be B. The code gives A, where you started.',
      'You can get to room 3 straight from room 1. The code writes down the longer way through 2.',
    ],
    h: [
      [
        'The loop never ends. What value does `a` get on each pass?',
        "When you walk back, look each time at where the tile you're on came from. With `target` there, it kept going back to the same place.",
      ],
      [
        'A is where the enemy is already standing. What should the loop check to stop one tile earlier?',
        'The loop went back all the way to the start and told the enemy to stay where it was. The first step is the tile right after the start.',
      ],
      [
        'Who got to 3 first? What happened to that record later?',
        'You could go straight from 1 to 3, but then 2 wrote over the record and the path got longer. The first one to write came by the shortest path, so leave it alone after that.',
      ],
    ],
    g: [
      [
        "How many steps is the enemy from the target? `step_count` should start at the target, follow the `came_from` chain to the start, and count the steps. The value of the start is `null`. If the target isn't in the dictionary, return `-1`.",
        'Before you follow the chain, check whether the target is in the dictionary. If the target is the start, the answer is 0.',
      ],
      [
        'How many doors is each room from the start? `distances` should write this number into a dictionary for every room it reaches. The start is 0. `door[h]` is the array of rooms you can go to from that room.',
        'A room you just found is one door farther than the room that led you to it.',
      ],
      [
        'Show the route on the map as text. `route` should follow the chain back from the target and return the route from start to finish, like `"village > forest > castle"`. The value of the start is `null`.',
        "You're going backward, so each new place has to be added to the front of the text.",
      ],
    ],
    zor: {
      title: 'A key and a locked door',
      gorev: `Now the map has a locked door and a key. The player looks for the way on their own, but when they tap the hint button, you'll show it. [[find_path_with_key(grid, start, target)]] should return the shortest path.

- In [[grid]], 0 is empty, 1 is a wall, **2 is a locked door** and **3 is a key**.
- You can walk on the key tile. Stepping on it picks up the key.
- You can only go through a door after you've picked up the key. The key isn't used up, it opens every door on the map.
- There's at most one key on the map, and there may be none.
- If there's a shorter path that skips the key, return that one.
- The path can use the same tile twice if it has to.
- The path starts with [[start]] and ends with [[target]], and every step goes to a neighboring tile. If there's no path, return [[[]]].
- [[start]] and [[target]] are never a wall or a door. [[start]] can be the key tile.
- [[find_path]] should still work as before.`,
      hints: [
        'Split the path with the key into two parts. Where does the player go first, and where after that?',
        'The tiles you can walk on are different in the two parts. The door is closed in the first and open in the second. How will [[neighbors]] know?',
        'When you join the two parts, is the key tile written twice? Also compare the length with the path that goes straight there.',
      ],
      ozet: 'In Zelda dungeons, you find a small key and go back to the locked door. With a search like this, level designers can check that you can reach the key to every door without going through that door.',
    },
  });

  D('astar', {
    yazi: {
      '# grid[y][x]: 0 = duvar, diğer sayılar = o kareye girme bedeli':
        '# grid[y][x]: 0 = wall, other numbers = the cost of entering that tile',
      '# grid[y][x]: 0 = duvar, diğer sayılar = o kareye girme maliyeti':
        '# grid[y][x]: 0 = wall, other numbers = the cost of entering that tile',
      '# sırada en ucuzu olmalı: "b", indeksi 1': '# the cheapest goes next: "b", index 1',
      '# 1. indeks': '# index 1',
      '# [ad, buraya kadar maliyet, hedefe tahmin]': '# [name, cost so far, estimate to the target]',
      '"çamur"': '"mud"',
      '# 0 = duvar': '# 0 = wall',
    },
    b: {
      s: 'Stepping on mud costs 5 energy, stepping on grass costs 1. Straight ahead there are 3 tiles of mud. The way around is 7 tiles of grass. Which one does the code from the last lesson pick?',
      o: [
        'The mud, and it spends 15 energy',
        'The grass, and it spends 7 energy',
        "They're equal to it, so it picks at random",
      ],
      n: [
        'That would be the best choice. But the code from the last lesson never looks at what a tile costs.',
        "That code counts steps, and to it 3 steps and 7 steps aren't equal.",
      ],
      a: 'That code counts tiles and knows nothing about energy. 3 tiles is less than 7, so it picks the mud and spends 15 energy. Now you need to ask of every tile: "how much energy have I spent to get here?"',
    },
    k: `Dijkstra is an algorithm that finds the cheapest path between two points. BFS counts the steps, while Dijkstra adds up the cost. You use it when some places on the map are hard to walk on, like mud.

Say entering mud costs 5 and entering grass costs 1. A path with three mud tiles comes to 15, and one with seven grass tiles comes to 7. Dijkstra picks the grass, even though that path is longer.

~~~
var cost = {start: 0}
var open_list = [start]
# On every pass:
# pick the tile with the lowest cost, take it out
# the new cost for the next tile k:
#   cost[h] + grid[k.y][k.x]
# if k is new or this cost is lower, save it
~~~
- [[cost]] holds the energy spent to get to each tile.
- [[open_list]] holds the tiles that are waiting. BFS took the first one. Here you take the one with the lowest cost so far.

### What if a cheaper path turns up?
You might reach a tile by an expensive path first and by a cheap one later. So don't skip a tile just because you've seen it before. Compare the new cost with the old one. If the new one is lower, change both [[cost]] and [[came_from]]. If you forget one of them, the cost and the path won't match.

### When should you stop?
Don't stop the first time you see the target, because a cheaper way to it could still turn up. Its path is final when its turn comes as the cheapest tile. For that to be true, no cost can be negative.

### What does A* add?
A* works the same way, but it picks a tile by the sum [[cost + estimate]]. The estimate is the horizontal distance to the target plus the vertical distance: [[abs(dx) + abs(dy)]]. That pulls the search toward the target, and it usually checks fewer tiles. In this lesson you'll use Dijkstra. When you're done, you can try adding the estimate too.`,
    d: `**The estimate shouldn't be higher than the real cost.** If it is, A* gets faster but can miss the cheapest path. When you can only move in four directions, you use [[abs(dx) + abs(dy)]], which is called the Manhattan distance. If the cheapest tile doesn't cost 1, multiply by what it does cost. The result is the lowest possible cost, as if nothing were in the way.

**Godot has these built in.** You can use [[AStarGrid2D]] for grids and [[NavigationAgent2D]] for open spaces. Once you've written it yourself, you know where to look when an enemy takes a strange route.

**Don't recalculate the path every frame.** In most games, it's enough to do it every half a second, or when the target moves.

The first line the code below prints compares the cost of three grass tiles with a single mud tile. The second is the estimate between (1, 1) and (4, 3): 3 across and 2 down, 5 in total.`,
    gorev: `Your soldiers should reach their target with as little effort as possible. [[cheapest_path(grid, start, target)]] should return the path with the **lowest** total cost. The first and last tiles are part of the path.

- The numbers mean something different on this map. [[0]] is a wall. Any other number is the cost of **entering** that tile: 1 for grass, 5 for mud.
- If the short path is expensive, it should pick the long one.
- If the target can't be reached, return [[[]]].

[[neighbors]] is already set up for the new map.`,
    hints: [
      'Start with the code from the last lesson. Which line picks the next tile? And what should you do if you find a cheaper way to a tile?',
      "Keep what you've spent to get to each tile in a dictionary. Take the cheapest of the ones waiting. If you got to a neighbor for less, change its old number.",
      "If the new way costs less than the tile's old number, change both the number and the [[came_from]] dictionary. Don't add the same tile to the waiting list twice.",
    ],
    testler: {
      'Çamur yerine çimden dolaşır': 'Goes around on grass and avoids the mud',
      'Karışık harita: optimal maliyet': 'Mixed map: lowest cost',
      'Kısa ama pahalı yolu seçmez': "Doesn't pick the short but expensive path",
      'Ulaşılamayan hedef → []': "Target can't be reached → []",
      'Büyük harita: optimal maliyet': 'Big map: lowest cost',
      'Çimende iki adım': 'Two steps on grass',
      'Çamura enerji yetmiyor': 'Not enough energy for the mud',
      'Enerji tam yetince kare listede': 'With exactly enough energy, the tile is in the list',
      'Uzun ama ucuz yol da sayılıyor': 'A long but cheap path counts too',
      'Arkadaşın üstünden geçiliyor, üstünde durulmuyor': 'You can pass a friend but not stop there',
      'Arkadaş çamurdaysa bedeli ödeniyor': 'If a friend is on mud, you still pay for it',
      'Duvar geçirmiyor': "Walls don't let you through",
      'Enerji 0 iken sadece start': 'With 0 energy, only start',
      'Rastgele haritalar': 'Random maps',
      'y seçilir ve listeden çıkar': 'y is picked and leaves the list',
    },
    mesaj: {
      'Yolun maliyeti {0}, en ucuzu {1} (çamurdan kaçınmalısın)':
        'Your path costs {0}, the cheapest costs {1} (stay out of the mud)',
      'Maliyet {0}, en ucuzu {1}': 'The cost is {0}, the cheapest is {1}',
      'Maliyet {0}, en ucuzu {1} (kısa yol her zaman ucuz değil)':
        "The cost is {0}, the cheapest is {1} (the short path isn't always the cheap one)",
      'Bir liste dönmeliydi.': 'It should have returned a list.',
      'Enerji {0}, harita {1}. Gelen kareler: {2}. Beklenen: {3}':
        'Energy {0}, map {1}. Your tiles: {2}. Expected: {3}',
      'Enerji {0}, harita {1}. Gelen kareler: {2},{3}. Beklenen: {4},{5}':
        'Energy {0}, map {1}. Your tiles: {2},{3}. Expected: {4},{5}',
    },
    ozet: 'This is why soldiers in strategy games walk around the swamp.',
    c: [
      [
        'On every pass, Dijkstra picks the one with the lowest cost. Here that\'s `"grass"`, which costs 1.',
        [
          '`"path"` costs 2 energy, and there\'s something cheaper.',
          '`"swamp"` is the most expensive. The comparison uses `<`, so it\'s looking for the smallest.',
        ],
      ],
      [
        "There were three different ways to B. The record only changes when a cheaper one comes: 7 is written, 4 replaces it, and 6 can't.",
        [
          "6 came last, but it costs more than 4, so it isn't written.",
          '7 was the first record. A cheaper way came after it.',
          "These are separate paths, so their costs aren't added together.",
        ],
      ],
      [
        "A* looks at the sums: x is 11, y is 8, z is 10. Dijkstra only looks at what's been spent, so it would open x and waste time on the tile that seems farthest from the target.",
        [
          'Getting to x is the cheapest, but its estimate to the target is another 9, for a total of 11.',
          'The total for z is 10. Is there a lower one?',
        ],
      ],
    ],
    hg: [
      'Getting to a tile cost 5 energy, then a path that costs 3 turned up. The code sticks with the old, more expensive one.',
      'Grass costs 1 energy and mud costs 5. A path of grass, mud, grass should cost 7, but the code says 1.',
      "0 means a wall you can't go through. The cheapest way should be up, but the code picks the wall.",
    ],
    h: [
      [
        '`a` had 5 written down, and a path with 3 energy was found. When does the code change the record?',
        'The record should change when a cheaper path is found. `>` only accepted more expensive ones.',
      ],
      [
        "The path has grass, mud and grass. Which tile's cost is the 1 in the output?",
        'Only the cost of the last tile was kept, so a path through mud looked like it cost 1 energy. The cost has to add up along the path.',
      ],
      [
        "Why did `right` come out as the cheapest? What does it mean that it's 0?",
        'Walls are marked with 0, so a wall looked like the cheapest tile and the enemy walked into it. Skip the walls before you compare.',
      ],
    ],
    g: [
      [
        "A* wants to estimate how far the target is. `manhattan` should return the horizontal distance between two tiles plus the vertical distance. Between (1, 1) and (4, 3) it's 5.",
        "A distance can't be negative. The result should be the same even if `b` is to the left of `a` or above it.",
      ],
      [
        "How much energy does this path cost the soldier? `path_cost` should return the total cost of entering the tiles on the path. The costs are in the map `g`. You're already standing on the first tile, so don't pay for it.",
        "Start with the second tile on the path. When you read from the map, the row comes first, and that's y.",
      ],
      [
        'Write the part of Dijkstra that picks the next tile. `take_cheapest` should take the one with the lowest `cost` out of `open_list` and return it. The list is never empty.',
        'The starter code always takes the first one. Find the cheapest first, then remove it from the list.',
      ],
    ],
    zor: {
      title: 'Movement range',
      gorev: `In a turn-based game, when you tap a soldier, the tiles they can go to turn blue. [[reachable(grid, start, energy, friends)]] should return those tiles.

- The map works like the one in the lesson: 0 is a wall, and any other number is the cost of entering that tile. The soldier walks in the four straight directions.
- A tile is in the list if the **cheapest** path to it costs [[energy]] or less. You don't pay for [[start]].
- [[friends]] holds the tiles where the soldier's friends are standing. You can **pass through** them, and you pay the normal cost. But you can't **stop** on them, so they shouldn't be in the list.
- [[start]] is always in the list, even with 0 energy. [[start]] is never in [[friends]].
- Each tile is in the list once, in any order.
- [[cheapest_path]] should still work.`,
      hints: [
        "[[cheapest_path]] already collects the costs of the tiles in a dictionary. This time there's no single target, you need them all.",
        "If the new cost is more than the energy, don't add that tile to the open list at all. If it isn't, go on as before.",
        "If you leave a friend's tile out of the search, what happens to the tiles behind it? At what point should you remove it?",
      ],
      ozet: 'In Fire Emblem and Advance Wars, you see an area like this when you select a soldier. Entering a forest or mountain tile takes more movement points.',
    },
  });

  D('zindan', {
    yazi: {
      '# 1: duvar': '# 1: wall',
      '# harita[y][x]': '# map[y][x]',
      '# oda = [x, genişlik]': '# room = [x, width]',
    },
    b: {
      s: "You put 12 rooms on the map at random. You connect each new room to the one before it with a corridor. Could there be a room you can't get to?",
      o: [
        'No, the rooms are links in a chain',
        'Yes, rooms that are far away get cut off',
        'It depends on luck, their places are random',
      ],
      n: [
        'A room far away gets connected to the one before it too. Its corridor is just longer.',
        "The places are random, but the corridor is dug every time. There's no luck in that part.",
      ],
      a: 'Room 2 is connected to room 1, and room 3 to room 2. Follow the corridors and you can get to every room. The places of the rooms are random, but each one is always connected to the one before it.',
    },
    k: `A procedural map is one that the game makes by itself. You don't draw the map by hand, you describe in code how to draw it. In Rogue, Diablo and The Binding of Isaac, every new game has a different map.

In this lesson you'll write a common method, where you place rooms and connect them:

- Fill the whole map with walls.
- Try a room of random size in a random place. If it touches another room, give up on it. If it doesn't, carve it out.
- Connect the new room to the one before it with an L-shaped corridor: horizontal first, then vertical.

### Storing a room in code
Each room is an array of four numbers: the position of its top left corner, its width and its height.

~~~
# [x, y, width, height]
var room = [10, 4, 6, 4]
var center = Vector2i(
    room[0] + room[2] / 2,
    room[1] + room[3] / 2)
print(center)    # (13, 6)
~~~
A corridor joins the centers of two rooms. To find the center, you add half the width and half the height to the corner.

### Why can you reach them all?
Every room is connected to the one before it, so you can start in the first room and get to all of them. There's always at least one wall between two rooms, so they don't stick together.

### Why is there a number of attempts?
As the map fills up, it gets harder to find space for a new room. If you say "keep trying until there are 12 rooms", the loop never ends once the space runs out. [[attempts]] limits how many times you try, so some maps end up with fewer than 12 rooms.

### Write it piece by piece
First you'll write four small functions, and at the end you'll put them together in [[dungeon()]]. You test each one separately, so if there's a bug, it's easier to find. When the map is ready, you can use flood fill to check that every room can really be reached.`,
    d: `Random maps come from a number called a seed. The same code with the same seed always makes the same map. If you print the seed on the screen, you can open the same map again when a player reports a bug.

**Keep the map's randomness separate from combat.** Create a separate generator for the map with [[RandomNumberGenerator.new()]]. If both use the same one, one extra attack by the player changes the next floor too.

**Check the map before you give it to the player.** Can every room be reached? Flood fill tells you that. Is the exit far enough from the entrance? BFS tells you that. If something's wrong, throw the map away and make a new one.

The [[create]] function below makes five numbers from the seed you give it. Call it twice with 7 and you get the same numbers. With 8 you get different ones.`,
    gorev: `[[func empty_map(width: int, height: int) -> Array]] should return a map full of walls. It has [[height]] rows, and each row has [[width]] [[1]]s.

You'll get to a tile with [[map[y][x]]].`,
    hints: [
      'Write two nested loops. The outer one goes through the rows (y), the inner one through the columns (x).',
      'Make a new array for every row: [[var row = []]].',
      'Inside [[for y in height:]], make the row, fill it with [[for x in width: row.append(1)]], then [[map.append(row)]].',
    ],
    steps: [
      {
        baslik: 'Solid map',
        gorev: `[[func empty_map(width: int, height: int) -> Array]] should return a map full of walls. It has [[height]] rows, and each row has [[width]] [[1]]s.

You'll get to a tile with [[map[y][x]]].`,
        hints: [
          'Write two nested loops. The outer one goes through the rows (y), the inner one through the columns (x).',
          'Make a new array for every row: [[var row = []]].',
          'Inside [[for y in height:]], make the row, fill it with [[for x in width: row.append(1)]], then [[map.append(row)]].',
        ],
      },
      {
        baslik: 'Carve a room',
        gorev: `[[func carve_room(map: Array, room: Array)]] should open up a room on the map. The room comes as [[room = [x, y, width, height]]]. Set every tile inside it to [[0]].`,
        hints: [
          '[[range(start, end)]] leaves out the last number. [[range(room[0], room[0] + room[2])]] runs exactly as many times as the room is wide.',
          'The outer loop is y, the inner one is x.',
          '[[map[y][x] = 0]]',
        ],
      },
      {
        baslik: 'Check for overlaps',
        gorev: `[[func overlaps(a: Array, b: Array) -> bool]] should return [[true]] if two rooms overlap or touch. If there's at least one wall between them, it returns [[false]].

The formula for x is [[a[0] <= b[0] + b[2]]] and [[a[0] + a[2] >= b[0]]]. Write the same thing for y.`,
        hints: [
          "Two rooms overlap if they overlap in both x and y. Overlapping in just one of them isn't enough.",
          "With [[<=]] and [[>=]], rooms that touch side by side count as overlapping too. That way there's always a wall between them.",
          'One line is enough: [[return ... and ... and ... and ...]]',
        ],
      },
      {
        baslik: 'L-shaped corridor',
        gorev: `[[func corridor(map: Array, a: Vector2i, b: Vector2i)]] should open an L-shaped corridor between two points:

- First, in row [[a.y]], set the tiles from [[a.x]] to [[b.x]] to [[0]].
- Then, in column [[b.x]], do the same from [[a.y]] to [[b.y]].

Both ends should be opened too. b can be to the left of a or above it.`,
        hints: [
          'Use [[range(min(a.x, b.x), max(a.x, b.x) + 1)]] so that it works whichever one is on the left.',
          "In the horizontal part it's [[map[a.y][x] = 0]], in the vertical part [[map[y][b.x] = 0]].",
          'The two parts meet at the corner, on tile (b.x, a.y).',
        ],
      },
      {
        baslik: 'Generate the dungeon',
        gorev: `Now put it all together! First write [[const MAX_ROOMS = 12]], then the function [[func dungeon(width: int, height: int, attempts: int) -> Array]].

- Start with [[empty_map]].
- Try a random room [[attempts]] times. Its width is [[randi_range(4, 9)]] and its height is [[randi_range(3, 6)]]. The room should stay inside the map and not touch the edges.
- Check the room against all the others with [[overlaps]]. If it's clear of them, carve it out. If it isn't the first one, connect it with a corridor to the center of the room before it.
- Stop when you reach [[MAX_ROOMS]] rooms.`,
        hints: [
          "For the room's position, use [[randi_range(1, width - w - 1)]]. That keeps it off the right edge too.",
          'Write one more function that finds the center of a room: [[func center(room) -> Vector2i: return Vector2i(room[0] + room[2] / 2, room[1] + room[3] / 2)]]',
          'Start with [[empty = true]] and check every room with [[for o in rooms:]]. If one overlaps, skip this attempt with [[continue]].',
        ],
      },
    ],
    testler: {
      'Satırlar birbirinden bağımsız (aynı dizi paylaşılmıyor)': "Rows are independent (they don't share one array)",
      'Üst üste binen odalar çakışır': 'Rooms on top of each other overlap',
      'Yan yana değen odalar çakışır (arada duvar yok)': 'Rooms that touch side by side overlap (no wall between)',
      'Arada bir duvar varsa çakışmaz': 'With a wall in between, no overlap',
      'Dikeyde ayrık odalar çakışmaz': "Rooms that are apart vertically don't overlap",
      'Soldan, alttan ve üstten değen odalar da çakışır': 'Rooms that touch from the left, below and above overlap too',
      'Sağ-aşağı koridor': 'Corridor right and down',
      'Sol-yukarı koridor': 'Corridor left and up',
      '48×27 zindan: kenarlar duvar, yeterli zemin, hepsi bağlı':
        '48×27 dungeon: walls at the edges, enough floor, all connected',
      'İkinci oda da birinciye bağlı': 'The second room is connected to the first',
      "Oda sayısı MAX_ROOMS'u geçmez": 'Never more than MAX_ROOMS rooms',
      'Çakışan oda açılmıyor': "A room that overlaps isn't carved",
      'Aynı tohum aynı zindanı, farklı tohum farklı zindanı verir':
        'The same seed gives the same dungeon, a different seed a different one',
      'Koridorun öbür ucu': 'The other end of the corridor',
      'Yakın görünen ama yolu uzun kare': 'A tile that looks near but is a long walk',
      'Gidilemeyen kare sayılmıyor': "A tile you can't get to doesn't count",
      'Tek kare kaldıysa start': 'With a single tile, start',
      'Harita değişmiyor': "The map doesn't change",
      'Büyük zindanda merdiven en uzakta': 'In a big dungeon, the stairs are farthest away',
      'Küçük zindanda da en az 25 adım': 'At least 25 steps in a small dungeon too',
    },
    mesaj: {
      '27 satır × 48 sütun bekleniyordu': 'Expected 27 rows × 48 columns',
      'Üst ve alt kenar hep duvar olmalı': 'The top and bottom edges should be all walls',
      'Sol ve sağ kenar hep duvar olmalı': 'The left and right edges should be all walls',
      'Çok az zemin ({0}); en az birkaç oda bekleniyordu':
        'Too little floor ({0}). There should be at least a few rooms',
      'Bütün zemin birbirine bağlı olmalı; {0} kare ulaşılamaz':
        "All the floor should be connected. {0} tiles can't be reached",
      'İki odalı bir haritada ikinci odaya yol yok. İlk oda dışında her oda bir öncekine bağlanmalı.':
        "On a map with two rooms, there's no way to the second one. Every room except the first should be connected to the one before it.",
      'const MAX_ROOMS = 12 bekleniyordu': 'Expected const MAX_ROOMS = 12',
      'MAX_ROOMS 1 olunca bir oda açılmalıydı, hiç açılmadı':
        'With MAX_ROOMS at 1, there should be one room, but there were none',
      'MAX_ROOMS 1 olunca birden fazla oda açıldı. Oda sayısı MAX_ROOMS olunca dur.':
        'With MAX_ROOMS at 1, there was more than one room. Stop when the number of rooms reaches MAX_ROOMS.',
      'İlk odanın çakışacağı bir oda yok, o hep açılmalı':
        'The first room has nothing to overlap with, so it should always be carved',
      'Çakışan odalar da açılıyor. Yeni odayı açmadan önce bütün odalarla overlaps ile karşılaştır.':
        'Overlapping rooms are being carved too. Before you carve a new room, compare it with every other room using overlaps.',
      'Sözlükte "{0}" yok.': 'The dictionary has no "{0}".',
      'Harita {0} x {1} olmalıydı.': 'The map should be {0} x {1}.',
      'start boş bir karede değil: ({0}, {1}).': "start isn't on an empty tile: ({0}, {1}).",
      'exit karesine yürünemiyor.': "You can't walk to the exit tile.",
      'exit {0} adım uzakta, {1} adımlık bir kare vardı.':
        'exit is {0} steps away, but there was a tile {1} steps away.',
      'start ile exit arası sadece {0} adım.': 'start and exit are only {0} steps apart.',
    },
    ozet: 'If you want to make a roguelike, you can start here. Then add treasure and a boss room.',
    c: [
      [
        'Each row is a separate array, so only column 2 of row 1 changes.',
        [
          'Both rows would change only if they were the same array. `var s = []` makes a new array on every pass.',
          'Columns are counted from 0 too, so number 2 is the third column.',
        ],
      ],
      [
        "The room starts at x = 2 and is 5 tiles wide. 5 / 2 divides two `int` values, so it's 2, and the center falls exactly on a tile.",
        [
          "2.5 isn't rounded up. Dividing `int` values drops the fraction.",
          "You'd get (3, 3) if you added first and divided after. Division comes before addition.",
          'Dividing two `int` values never gives a fraction, and `Vector2i` only holds whole numbers.',
        ],
      ],
      [
        "`range` leaves out the last number, so tile 4 is still a wall. The corridor stops one tile short of the room, and that's why you add `+ 1`.",
        [
          "`range(1, 4)` gives 1, 2 and 3. 4 isn't included.",
          '`a` is bigger, but `min` and `max` put the two in order, so the loop does run.',
          "The digging doesn't start at 0. It starts at the smaller of the two numbers, which is 1.",
        ],
      ],
    ],
    hg: [
      'Only one tile was dug in the dungeon. The same tile is open in the row below too.',
      'The corridor should be dug from right to left, from 3 to 1. The code digs nothing.',
      'The room starts at tile 3 and is 2 tiles wide. The code never opens it.',
    ],
    h: [
      [
        'One tile was changed, but it shows up in both rows. How many times is `row` created?',
        'The same array had been added twice, so the two rows were really one array. `duplicate()` gives each row its own copy.',
      ],
      [
        'The corridor goes from 3 to 1. Which tiles does `range` give with these two numbers?',
        'When the second room is on the left, the range was empty and the corridor was never dug. If your map is sometimes split in two, look here first.',
      ],
      [
        'The room starts at tile 3 and is 2 tiles wide. Where should it end?',
        "The code took the width for the end point. The end is the start plus the width. You can't see the bug in a room that starts at 0. The farther right the room is, the narrower it gets, until it disappears.",
      ],
    ],
    g: [
      [
        "Do two rooms overlap? `overlaps` should return `true` if they do. Rooms look like `[x, y, width, height]`. This isn't quite the task from the lesson: here, rooms that only touch at the edges don't count.",
        'To overlap, they have to cross both horizontally and vertically. When only the edges touch, two of the numbers are equal.',
      ],
      [
        'You want to see the map in the console. `drawing` should turn the map into text: write `"#"` for 1 and `"."` for 0. Put `"\\n"` between the rows, but not at the very end.',
        'Turn each row into its own string first. Then `join` helps you put those strings together.',
      ],
      [
        'Does the room fit on the map? `fits` should return `true` if at least one tile of wall is left on all four sides of the map. The room looks like `[x, y, width, height]`.',
        "For the left and the top, look at the room's corner. For the right and the bottom, you need the place where the room ends.",
      ],
    ],
    zor: {
      title: 'Where do the stairs go?',
      gorev: `Your dungeon is ready, but where does the player start, and where are the stairs to the floor below? If the stairs are right next to them, the player goes down without seeing any of the floor.

Write two functions:

- [[farthest_cell(map, start)]]: returns the empty tile that's farthest from [[start]] **on foot**. You walk in four directions and can't go through walls. If several tiles are equally far, any of them is fine. If there's nowhere to go, return [[start]]. Don't change the map.
- [[make_level(width, height, attempts)]]: returns the dictionary [[{"map": ..., "start": ..., "exit": ...}]].

The rules for [[make_level]]:

- [[map]] comes from the [[dungeon]] function.
- [[start]] is an empty tile on the map, and [[exit]] is the tile farthest from it on foot.
- The two are **at least 25 steps** apart. If the dungeon turned out too small for that, generate a new one from scratch. With the sizes in the tests, a 25-step dungeon turns up sooner or later.`,
      hints: [
        'To find the farthest tile, the search from the shortest path lesson is enough: a BFS that spreads in four directions from start.',
        'BFS visits tiles from near to far. What does the last tile you visited tell you? For the 25 steps, you also have to write down how many steps it took to get there.',
        'When something random breaks a rule, you don\'t have to patch it. You can generate it again from scratch. Which loop runs "until it works"?',
      ],
      ozet: 'In games like Spelunky and Rogue, every floor is generated from scratch. Before the player gets the map, the code checks the entrance and the exit and throws the bad ones away.',
    },
  });

  D('bos-a', {
    k: "There's no starter code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `The dungeon is on fire! [[escape(map)]] should find a path that gets the player out. The map is a list of strings: [[#]] is a wall, [[.]] is empty, [[~]] is water, [[K]] is the explorer, [[F]] is fire and [[X]] is the exit.

~~~
######
#K.#X#
#..~##
#...F#
######
~~~

- You move one tile first, then the fire spreads to the four tiles next to it. Fire can't cross walls or water, but it does burn the exit.
- You can walk through water, but not through walls.
- You can't enter a burning tile. If the fire reaches the tile you're on, you burn. The moment you get to the exit, you're safe.
- If there's a way out, return the tiles you go through in order, as a list of [[Vector2i]]. It doesn't have to be the shortest path.
- If there's no way out, return an empty list. The map above has none, because the exit is surrounded by walls.`,
    hints: [
      'This would be easier if you knew on which turn the fire reaches each tile. Work that out first.',
      'The spreading fire is a BFS. Your walk is a second BFS. But only enter a tile if you get there before the fire.',
      "The rule is a little different at the exit. You're safe even if you get there on the same turn as the fire, because you move first.",
    ],
    plan: [
      'Find the explorer, the exit and the fires on the map.',
      'Work out on which turn the fire reaches each tile.',
      'Run a BFS for the explorer, and never enter tiles where the fire gets there first.',
      'When you reach the exit, collect the path backward.',
    ],
    testler: {
      'Birinci harita': 'First map',
      'İkinci harita': 'Second map',
      'Üçüncü harita': 'Third map',
      'Su seni korur': 'Water protects you',
      'Ateş yoksa da yol bulur': 'Finds a path even without fire',
      'Çıkışa ateşle aynı turda varır': 'Reaches the exit on the same turn as the fire',
      'Kaçış yoksa boş liste': "An empty list if there's no way out",
      'Birden çok ateş': 'More than one fire',
    },
    mesaj: {
      'Boş liste döndü ama bu haritada kaçış var.': 'It returned an empty list, but this map has a way out.',
      'Kaçışı olmayan bir haritada yol verdin: {0}.': 'You gave a path on a map with no way out: {0}.',
      'escape bir Array döndürmeli': 'escape must return an Array',
      'Yolun her elemanı bir Vector2i olmalı': 'Every element of the path must be a Vector2i',
      '({0},{1}) karesinden ({2}, {3}) karesine tek adımda geçilmez':
        "you can't get from tile ({0}, {1}) to tile ({2}, {3}) in one step",
      '({0},{1}) karesinden ({2}, {3}) karesine tek adımda geçilmez.':
        "You can't get from tile ({0}, {1}) to tile ({2}, {3}) in one step.",
      '({0}) karesinden ({1}, {2}) karesine tek adımda geçilmez':
        "you can't get from tile ({0}) to tile ({1}, {2}) in one step",
      '({0}) karesinden ({1}, {2}) karesine tek adımda geçilmez.':
        "You can't get from tile ({0}) to tile ({1}, {2}) in one step.",
      '({0}, {1}) duvar': '({0}, {1}) is a wall',
      '({0}, {1}) duvar.': '({0}, {1}) is a wall.',
      '({0}, {1}) karesine girdiğinde orası yanıyordu': 'tile ({0}, {1}) was already burning when you entered it',
      '({0}, {1}) karesine girdiğinde orası yanıyordu.': 'Tile ({0}, {1}) was already burning when you entered it.',
      '({0}, {1}) karesinde ateş yetişti': 'the fire caught you on tile ({0}, {1})',
      '({0}, {1}) karesinde ateş yetişti.': 'The fire caught you on tile ({0}, {1}).',
      'Yol çıkışta bitmiyor': "the path doesn't end at the exit",
      'Yol çıkışta bitmiyor.': "The path doesn't end at the exit.",
    },
    ozet: "With the same idea you could write a thief who stays out of a guard's sight.",
  });

  D('boss-a', {
    boss: 'Maze Golem',
    k: `The Golem dropped you in the middle of a maze! To get out, you'll use pathfinding and flood fill.

On the map, [[0]] is an empty tile and [[1]] is a wall. You can walk in four directions.`,
    gorev: `- [[func distance(grid: Array, start: Vector2i, target: Vector2i) -> int]]: **how many steps** is the shortest path? If there's no path, [[-1]].
- [[func region_count(grid: Array) -> int]]: how many empty areas are there that aren't connected to each other?
- [[func nearest_chest(grid: Array, start: Vector2i, chests: Array) -> int]]: what's the index in the array of the chest that's nearest on foot? If none of them can be reached, [[-1]]. If two are equally far, the first one.`,
    hints: [
      'One helper function is enough for all three. It should spread out from a tile with BFS and return a dictionary with how many steps away each tile it reached is.',
      'When you find a new tile, [[far[k] = far[h] + 1]]. For [[distance]], read [[.get(target, -1)]] from this dictionary.',
      "To count the areas, spread out from every empty tile you haven't seen and add one to the counter. Mark the tiles you reach as seen.",
    ],
    plan: [
      'All three questions come down to "where can I get to from here, and in how many steps?" Write one helper that answers that first.',
      'The helper should spread like water and return a dictionary with the number of steps to each tile it reaches.',
      "<code>distance</code> reads a single value from that dictionary. If it isn't there, -1. Run the tests at this point.",
      "<code>nearest_chest</code> compares the chests in the same dictionary. A chest you can't reach isn't in it.",
      "<code>region_count</code>: spread out from every empty tile you haven't seen yet. Each time you do is one area.",
    ],
    testler: {
      'Duvarın etrafından 6 adım': '6 steps around the wall',
      'Aynı kare → 0': 'Same tile → 0',
      'Yol yoksa -1': "-1 if there's no path",
      '3 kopuk bölge': '3 separate areas',
      'Kuş uçuşu değil, yürüyerek en yakın': 'Nearest on foot, not in a straight line',
      'Ulaşılamayan sandık → -1': "A chest you can't reach → -1",
    },
    ozet: "If region_count is more than 1 on a map you generated, there's a place the player can't get to.",
  });
})(typeof window !== 'undefined' ? window : globalThis);
