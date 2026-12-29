/* lessons_rooms.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;
  const HARITA = { 'Oda': 'Room', 'Harita 1': 'Map 1', 'Harita 2': 'Map 2', 'Harita 3': 'Map 3', 'Harita 4': 'Map 4' };

  /* The first room also holds the messages every room shares (src/rooms/robot.js). */
  D('oda-kapi', {
    testler: HARITA,
    gorev: `There are locked rooms under the workshop, and an old robot. The robot only does what code tells it to.

Get it to the door. It follows your commands in order, from top to bottom.`,
    hints: [
      'Run the starting code first. Where does the robot stop?',
      "Think about turns from the robot's point of view. If it's facing right and you write [[turn_right()]], it turns to face down.",
      'Go forward three tiles, turn right, then go forward two more.',
    ],
    ozet: 'In a cutscene, you give a character commands in order like this: walk, turn, stop, talk.',
    mesaj: {
      'Harita {0}': 'Map {0}',
      '(satır {0})': '(line {0})',
      '{0} (satır {1})': '{0} (line {1})',
      'Robot duvara çarptı.': 'The robot hit a wall.',
      'Nöbetçi robotu yakaladı.': 'The guard caught the robot.',
      'Şifre yanlış, alarm çaldı.': 'Wrong password. The alarm went off.',
      'Robot 1500 hamle yaptı ve hâlâ bitiremedi.': "The robot made 1500 moves and still isn't done.",
      'Aynı yerde dönüp duruyor olabilir.': 'It may be going around in circles.',
      'Robot 1500 hamle yaptı ve hâlâ bitiremedi. Aynı yerde dönüp duruyor olabilir.':
        "The robot made 1500 moves and still isn't done. It may be going around in circles.",
      'Döngü hiç bitmiyor ya da çok uzun sürüyor, durdurdum.':
        'The loop never ends or takes too long, so I stopped it.',
      'Döngünün şartı ne zaman false olacak?': "When will the loop's condition become false?",
      'Döngü hiç bitmiyor ya da çok uzun sürüyor, durdurdum. Döngünün şartı ne zaman false olacak?':
        "The loop never ends or takes too long, so I stopped it. When will the loop's condition become false?",
      'Robot 1500 hamle yaptı ve hâlâ bitiremedi. Aynı yerde dönüp duruyor olabilir. Döngünün şartı ne zaman false olacak?':
        "The robot made 1500 moves and still isn't done. It may be going around in circles. When will the loop's condition become false?",
      'Çok fazla print var (300 satır), durdurdum.': 'There are too many prints (300 lines), so I stopped it.',
      'Kodun _ready() içinde başlamalı.': 'Your code has to start inside _ready().',
      'Robot cevabı söylemedi. say(...) ile bitir.': "The robot didn't say the answer. Finish with say(...).",
      'Robot {0} ayrı cevap verdi. Sadece bir kez söylesin.': 'The robot gave {0} answers. It should only say one.',
      'Robot {0} dedi, cevap bu değil.': "The robot said {0}. That's not the answer.",
      'Karelerdeki sayılar istenen düzende değil.': "The numbers on the tiles aren't in the right order.",
      'Robot durması gereken karede değil.': "The robot isn't on the tile where it should stop.",
      '1 vida geride kaldı.': '1 screw was left behind.',
      '{0} vida geride kaldı.': '{0} screws were left behind.',
      'Robot kapıya varmadan durdu.': 'The robot stopped before it reached the door.',
      'Robot hiç kıpırdamadı.': "The robot didn't move at all.",
      /* what each command does, shown in the command list */
      'baktığı yöne bir kare yürür': "walks one tile the way it's facing",
      'olduğu yerde sola döner': 'turns left on the spot',
      'olduğu yerde sağa döner': 'turns right on the spot',
      'bir hamle bekler': 'waits for one move',
      'verdiğin Vector2i yönünde bir kare gider, örneğin go(Vector2i.UP)':
        'moves one tile in the Vector2i direction you give it, for example go(Vector2i.UP)',
      'önünde duvar yoksa true': "true if there's no wall ahead",
      'solu boşsa true': 'true if the left side is clear',
      'sağı boşsa true': 'true if the right side is clear',
      'önü boşsa ve nöbetçi oraya gelmiyorsa true':
        'true if the way ahead is clear and no guard is about to step there',
      'kapının üstündeyse true': "true if it's standing on the door",
      'bastığı karede vida varsa true': "true if there's a screw on its tile",
      'bastığı karedeki vidayı alır': 'picks up the screw on its tile',
      'bastığı karede yazan değer, yazı yoksa null': "the value written on its tile, or null if there's nothing",
      'bastığı kareye x yazar': 'writes x on its tile',
      'cevabı söyler': 'says the answer',
      'önündeki kilitli kapıyı x şifresiyle açar': 'opens the locked door ahead with the password x',
      'bulunduğu kare, Vector2i': "the tile it's on, a Vector2i",
      'bütün kareler: map()[y][x], "#" duvar, "K" kapı, "o" vida':
        'all the tiles: map()[y][x], "#" is a wall, "K" is the door, "o" is a screw',
    },
  });

  D('oda-vida', {
    testler: HARITA,
    gorev: `This door opens once the robot has picked up every screw. Walking over a screw isn't enough. Call [[pick_up()]] on the tile where it lies.`,
    hints: [
      'Trace the path with your finger first. Where will the robot stop, and where will it turn?',
      '[[pick_up()]] takes the screw from the tile the robot is standing on. Move onto the screw first, then call it.',
      'Go forward two, pick up the screw, turn left. Go forward two, pick up the screw, turn right. Go forward two.',
    ],
    ozet: 'You think about order when you design a quest too. The player gets the key first, then goes to the door.',
  });

  D('oda-ters', {
    testler: HARITA,
    gorev: `The builder who worked here before you wrote this code. The robot walks into a wall.

Only **one line** is wrong. Use the **Step** button below the scene to run the code line by line. On which line does the robot turn the wrong way? Fix that line.`,
    hints: [
      'The mistake may not be on the line where the robot crashes. Check the lines before it too.',
      'After the first turn the robot moves down. Which way should it face after the second one?',
      'When the robot faces down and turns left, it faces right on the map. The second turn should be [[turn_left()]].',
    ],
    ozet: 'When something breaks in your game, go one step at a time and find the first place where it goes wrong.',
  });

  D('oda-sifre', {
    testler: HARITA,
    gorev: `The door's password is the **sum of the two numbers** on the floor. The robot can only read a number while standing on it, and it forgets the number unless you save it somewhere.

Your code has to work in two rooms, and the numbers are different in each. So don't type the numbers into the code yourself.`,
    hints: [
      'Run the starting code. What does [[read()]] give you? You need to put that in a variable.',
      '[[var a = read()]] saves the first number. Make a variable called [[b]] for the second one.',
      'In front of the door, call [[open_door(a + b)]], then go forward two tiles.',
    ],
    ozet: 'Everything your game has to remember lives in a variable: the score, the health, the number of bullets.',
  });

  D('oda-merdiven', {
    testler: HARITA,
    gorev: `Climb the stairs and reach the door.

If you write every command one by one, you need 16 lines. But you're making the same movement again and again. **Put it in a function**, then call that function for each stair.

~~~
func hop_twice():
    move_forward()
    move_forward()
~~~

With this function, for example, writing [[hop_twice()]] makes the robot walk two tiles.`,
    hints: [
      "How does the robot climb one stair? It has to face right again at the end, or it can't repeat the movement.",
      'One stair is: go forward, turn left, go forward, turn right.',
      'Put those four lines inside [[climb_step()]]. Then call [[climb_step()]] four times inside [[_ready()]].',
    ],
    ozet: 'If you catch yourself writing the same lines over and over in your game, put them in a function. When you need to change them, you only change one place.',
  });

  D('oda-catal', {
    testler: HARITA,
    gorev: `There are two rooms, and the robot doesn't know which one it's in. In one of them the way goes straight ahead. In the other there's a wall, and you have to go around it.

The same code should work in both. The robot uses [[front_clear()]] to find out whether the way ahead is clear.`,
    hints: [
      'Picture the two maps side by side. How many moves at the start are the same in both?',
      'Ask where the paths split: [[if front_clear():]]. Use [[else:]] for the other path.',
      'Go forward one. If the way ahead is clear, go forward two. If not, turn right and go forward two.',
    ],
    ozet: "When you write an enemy on patrol, you check whether the way ahead is clear. If it isn't, you turn the enemy around.",
  });

  D('oda-koridor', {
    testler: HARITA,
    gorev: `Have the robot walk along the edges of the room and pick up the three screws in the corners. There's no door here. Once you have all the screws, you're done.

If you want the third star, use 6 lines of code at most.`,
    hints: [
      'What does the robot do at the end of an edge? Is the next edge the same?',
      "One edge goes like this: forward four, pick up the screw, turn right. You'll do that three times.",
      'You can put a loop inside the loop. The inner one is indented by one more tab.',
    ],
    ozet: 'You use two loops to draw a map on the screen. The outer one goes through the rows, and the inner one goes through the tiles in that row.',
  });

  D('oda-karanlik', {
    testler: HARITA,
    gorev: `There are three corridors, and each has a different length. Counting tiles won't help. The same code should work in all three.`,
    hints: [
      "The robot doesn't know how many steps to take. So how can it tell when to stop?",
      '[[while]] repeats as long as its condition is true. For the first stretch, the condition is: is the way ahead clear?',
      "While the way ahead is clear, go forward. Turn right. Then go forward until you're at the door.",
    ],
    ozet: 'You use <code>while</code> to say "fall until you touch the ground" or "walk until you reach the target".',
  });

  D('oda-sayim', {
    testler: HARITA,
    gorev: `Some tiles in the corridor have a screw and some don't. Pick them all up! Then say **how many you found**: [[say(...)]].`,
    hints: [
      'What does the robot do on every tile? What does it do only once, at the very end?',
      'Create the counter before the loop and set it to 0. If you create it inside, it resets on every pass.',
      "On each tile, go forward. If there's a screw, pick it up and add 1 to the counter. When the loop ends, call [[say(count)]].",
    ],
    ozet: 'If you want to show how many enemies are left, make a counter and add to it each time you find one.',
  });

  D('oda-atla', {
    testler: HARITA,
    gorev: `The builder tried this in the first room, saw it work and left it there. But in the second room the code counts wrong.

There's **one** mistake in the code. What should the robot have said in the second room, and what did it say? Find the screw it missed.`,
    hints: [
      "What's the difference between the two rooms? Look at where the screws are.",
      'When the robot reaches the last tile, the way ahead is blocked. Does the inside of the loop run again then?',
      'Move the [[move_forward()]] line to the top of the loop. The robot should go forward first, then look for a screw.',
    ],
    ozet: "When a bug only shows up sometimes, put a case that works next to one that doesn't. The difference tells you where to look.",
  });

  D('oda-oklar', {
    testler: HARITA,
    gorev: `Some tiles have a word on them: [["right"]], [["left"]] or [["stop"]]. The robot should turn the way the word says and go straight when there's no word. It should stop on the [["stop"]] tile.

The maps are all different. Don't memorize the path, read the words on the tiles.`,
    hints: [
      'What does [[read()]] give you on a tile with no word? Run the starting code and see.',
      'The outer loop should run as long as the word isn\'t [["stop"]]. Inside it, check the word first, then go forward.',
      "Two cases are enough under [[match read():]], right and left. If there's no word, neither one runs and the robot goes straight.",
    ],
    ozet: 'If you want a conveyor belt or a bouncy mushroom, the tile says what happens. The character just steps on it.',
  });

  D('oda-labirent', {
    testler: HARITA,
    gorev: `There are three mazes, and your code has to get out of all of them. Don't write the path by hand, because every maze is different.

There are no new commands. What you know is enough. Draw a maze on paper. How would you find the way out with your eyes closed?`,
    hints: [
      'With your eyes closed, put one hand on the wall and walk without ever letting go. What happens?',
      "Keep your right hand on the wall the whole time. If your right side is clear, turn that way. If not, check ahead. If that's blocked too, turn left.",
      "Repeat until you're at the door: if the right side is clear, turn right and go forward. If not, and the way ahead is clear, go forward. If that's blocked too, turn left.",
    ],
    ozet: "A method that solves a problem step by step like this is called an algorithm. Later you'll write one that looks at a map and finds the shortest path.",
  });

  D('oda-ev', {
    testler: HARITA,
    gorev: `The screw is at one end of the corridor, but you don't know which. Find it, pick it up and return to **the tile you started on**. Nothing marks that tile.

There are two new commands:

- [[go(direction)]] moves the robot one tile in that direction, and you don't have to turn first: [[go(Vector2i.RIGHT)]]. The robot faces that way from then on.
- [[position()]] gives you the tile the robot is on.

[[Vector2i]] is a Vector2 made of whole numbers.`,
    hints: [
      "Once you're on your way, how will you know where you started? When do you need to save it?",
      'Keep the direction in a variable. When you reach a wall, flip it: [[direction = -direction]]. Save the tile you started on before the first step.',
      "While there's no screw, go in [[direction]], and flip it when the way ahead is blocked. Pick up the screw. If your x is now greater than home's x, go left, otherwise go right. Stop when you're home.",
    ],
    ozet: 'An enemy on patrol also flips its direction when it reaches a wall. If it has to return to its post, it saves its spawn point at the start.',
  });

  D('oda-adres', {
    testler: HARITA,
    gorev: `The first two tiles hold the door's address: first **x**, then **y**. The top left corner is (0, 0). x grows as you go right, and y grows as you go down.

The hall is empty, with no walls in your way. But the door can be to your right, to your left or straight below you.

These will come in handy: [[abs(-3)]] gives 3, and [[sign(-3)]] gives -1. [[sign]] tells you whether a number is negative, positive or zero: -1, 1 or 0.`,
    hints: [
      'If the address is (7, 3), do you go seven tiles to the right? Which tile is the robot on now?',
      'Subtract your own position from the target. The size of the result says how many tiles to go, and its sign says which way.',
      '[[difference = Vector2i(x, y) - position()]]. For the horizontal part, go [[abs(difference.x)]] times, with [[sign(difference.x)]] as the x of the direction. Do the same vertically for y.',
    ],
    ozet: "An enemy that runs at the player and a bullet that flies to the cursor both start this way: they subtract their own position from the target's.",
  });

  D('oda-iz', {
    testler: HARITA,
    gorev: `Signs lead the robot to the screw. But there are no signs for the way back, and the corridors look alike. Pick up the screw and return to **the tile you started on**.

[[one_step()]] is ready. It reads the sign and walks one tile. Don't change it.`,
    hints: [
      'What do you need to save on the way there so you can find the way back?',
      "**Before** every step, add the tile you're on to an array. On the way back, go through the array from end to start. [[trail.reverse()]] reverses it.",
      'The difference between two neighboring tiles gives you the direction. For each tile in the reversed array, write [[go(tile - position())]].',
    ],
    ozet: "If you want a ghost car in a racing game, write the car's position to an array every frame.",
  });

  D('oda-ortalama', {
    testler: HARITA,
    gorev: `Some tiles on the shelf show the weight of a box, and some are empty. How many boxes are **heavier than average**? Say the answer once.

Don't count a box that weighs exactly the average.`,
    hints: [
      "You're standing on the first box. Is it heavy or light? What do you need to see before you can tell?",
      "Don't decide while you walk, just collect the numbers. At the end of the corridor you'll have them all.",
      "Add the ones that aren't empty to an array. When the loop ends, divide the total by the number of boxes. Then go through the array again and count the ones above the average.",
    ],
    ozet: 'To adjust the difficulty to the player, you collect their last few attempts first, then look at the average.',
  });

  D('oda-fiyat', {
    testler: HARITA,
    yazi: {
      'elma': 'apple',
      'muz': 'banana',
      'su': 'water',
      'çay': 'tea',
      'ayran': 'juice',
      'kola': 'cola',
      'simit': 'bagel',
    },
    gorev: `The top corridor holds a snack bar's price list: a name, its price next to it, then another name...

After the corner, a customer's order begins. The door's password is the **total price** of the order. If they ask for something that isn't on the list, don't count it.

Every room has a different snack bar. You can't know the names in advance.`,
    hints: [
      'The order says "tea". To find its price, do you ask "what number is it?" or "which one is it?"',
      'Write the prices in a dictionary, with the name as the key and the price as the value. In the top corridor, go forward two tiles on each pass.',
      'After the corner, add [[price.get(read(), 0)]] to the total on every tile. The locked door blocks the way ahead, so the loop stops there by itself.',
    ],
    ozet: 'Shop prices and crafting recipes go in a dictionary too. The code asks for an item by name and gets its price.',
  });

  D('oda-bozukkutu', {
    testler: HARITA,
    gorev: `Boxes with a negative number are bad. The code puts the boxes in an array, throws out the bad ones and says **how many good boxes are left**.

The warehouse worker says: "It worked for months. Yesterday two bad boxes came in a row, and it counted one of them as good!"

The code gives no error, but the answer is wrong. Find the problem.`,
    hints: [
      'Put [[print(k)]] inside the loop and look at the second map. Does every box in the array get its turn?',
      'When you remove an item, the ones behind it move up. The loop, meanwhile, goes on to the next spot. Who got skipped?',
      "Don't remove items from the array you're looping over. Add the good ones to a new array, or use [[filter]]. Then say its size.",
    ],
    ozet: 'If two enemies die at the same moment and one stays on the screen, check for this bug first.',
  });

  D('oda-emir', {
    testler: HARITA,
    gorev: `This time, [["right"]] and [["left"]] on the floor don't mean "turn now". They mean: **from now on, when the way ahead is blocked, turn this way.** That holds until you read a new word.

If the way ahead is clear, the robot goes straight. Get it to the door.`,
    hints: [
      'By the time you reach a wall, the word is behind you. How will the robot know which way to turn?',
      "Keep the last word it read in a variable. When it sees a word, only the variable changes. The robot doesn't turn.",
      "Repeat until you're at the door: if there's a word, put it in [[command]]. If the way ahead is clear, go forward. If it's blocked, turn right when [[command]] is [[\"right\"]], and left otherwise.",
    ],
    ozet: "If you write a guard who hears an alarm, don't let him forget it the moment the sound stops. He should keep looking for you a while longer.",
  });

  D('oda-devriye', {
    testler: HARITA,
    gorev: `Guards are walking the corridor. Each time you make a move, they walk one tile too. Turning and waiting also count as moves.

Get the screw and come back to the door. The door is right behind you.

- [[wait()]] waits for one move.
- [[front_safe()]] is true if you won't get caught by stepping onto the tile ahead **now**.`,
    hints: [
      'There are guards on the way there and on the way back. Will you write the same code twice?',
      "Write a new function: [[step()]]. It should wait until it's safe, then walk one tile.",
      "Inside [[step()]]: wait while it isn't safe ahead, then go forward. Call [[step()]] until you reach the screw, pick it up, turn twice, then call [[step()]] again until you reach the door.",
    ],
    ozet: 'In a corridor full of lasers, the player asks "what happens if I go now?" and waits for the right moment.',
  });

  D('oda-gece', {
    testler: HARITA,
    gorev: `Guards again, and one screw again. But this time the path **has corners**! Get the screw and come back the same way. The door is behind the spot where you started.

Careful: [[front_safe()]] is also false when there's a wall ahead.`,
    hints: [
      'Two things can stop the robot from going forward: a guard ahead or a wall. In which case does waiting help?',
      "Ask both questions together. If it isn't safe but the way ahead is clear, there's a guard. If it isn't clear either, there's a wall.",
      "Write a function that makes one move. If it's safe, go forward. If not, but it's clear, wait. If it's blocked, turn right if the right side is clear, otherwise turn left. Call it until you reach the screw, turn around, then call it until you reach the door.",
    ],
    ozet: "You decide what an enemy does when its way is blocked. If a friend is in front of it, it can wait. If it's a wall, it can go around.",
  });

  D('oda-supurge', {
    testler: HARITA,
    gorev: `There are screws all over the hall. Pick them all up. Sometimes the hall has four rows, sometimes only one. There's no door, so you're done when the screws are gone.

If you put everything in one function, it gets messy. Split the job into parts and give each part a name that says what it does. The parts are up to you.`,
    hints: [
      'How does someone mow a lawn? What do they keep repeating?',
      'Clearing a row is one job, and moving down to the next row is another. The way you turn when you move down changes every time.',
      'Clear the row and turn. As long as the way ahead is clear: go forward, turn the same way again, clear the row, switch the direction, turn. Keep the direction in a bool.',
    ],
    ozet: 'The aliens in Space Invaders reach the end of the row, move down one step and head back the other way. Your robot followed the same path.',
  });

  D('oda-bant', {
    testler: HARITA,
    gorev: `The floor has a list of commands on it: [["forward"]], [["right"]], [["left"]]. Read them all to the end first, and don't carry them out while you read.

When there are no more commands, carry them all out in order. If you haven't reached the door, **do them again from the start**, and keep going until you're at the door.`,
    hints: [
      'You can put strings and numbers in an array. Can you put a function in one too?',
      "If you write its name without parentheses, the function doesn't run, it gets stored: [[move_forward]]. Use a dictionary to say which word is which function.",
      "While reading, write [[band.append(jobs[read()])]]. Then, while you're not at the door, call [[command.call()]] for every command on the belt.",
    ],
    ozet: 'The attacks of many bosses are in a list like this one. To change the attack order, you only have to change the list.',
  });

  D('oda-ikirobot', {
    testler: HARITA,
    gorev: `**Don't** carry out the commands on the floor! They're for two robots in another room. The first command is for the red one, the second for the blue one, the third for red again, the fourth for blue...

Both start on the same tile, facing right. When the commands run out, **how many steps apart** are they? The door's password is the horizontal difference plus the vertical difference.

That room has no walls, and the robots can pass over each other.`,
    hints: [
      'What do you need to know about one robot? With two robots, you need two of each.',
      'Write a class with a place and a direction that changes itself when it gets a command. Make two of them. Turning right changes the direction (x, y) to (-y, x), and turning left changes it to (y, -x).',
      "Count which command you're on. If [[order % 2]] is zero the first robot gets the command, if it's one the second does. At the end, subtract one place from the other, take [[abs]] of both parts and add them.",
    ],
    ozet: 'In a strategy game, the computer works out a move first. If it likes the result, it plays it.',
  });

  D('kolonidoy', {
    yazi: { '# eksik kalan': "# what's missing" },
    b: {
      s: 'The village has 6 people. Two of them work in the field, four in the forest. A farmer brings in 3 food a day, and everyone eats 1 food a day. How does the barn look a week later?',
      o: ['The same as today', 'Overflowing', 'Empty'],
      n: [
        'To fill up, it would need more food coming in than gets eaten each day. How much food do two farmers bring in?',
        "The people in the forest don't bring in food, but what two farmers bring in is enough for six people.",
      ],
      a: 'Two farmers bring in 6 food, and 6 people eat 6 food. The barn stays the same. If one more person moves in, it loses 1 food every day.',
    },
    k: `A game's economy is built on what goes into a number and what comes out of it. The place where a resource comes in is called a **source**, and the place where it goes out is called a **sink**.

In this lesson you have a small village. For food, the field is the source and everyone's daily meal is the sink. Every morning you choose how many people go to the field and how many go to the forest. When the day ends, [[next_day]] runs.

- [[people]]: How many people live in the village?
- [[homes]]: How many homes are there? Two people live in each one.
- [[farmers]]: The people in the field today. The rest chop wood.
- [[food]] and [[wood]]: The food and wood in the barn.
- [[hungry]]: How many people went hungry today?

### Work out one day by hand

Say the village has 6 people and there's 4 food in the barn. Two farmers bring in 3 each, so the barn has 10. Everyone eats 1 food, and you're back to 4:

~~~
4 + 2 × 3 - 6 = 4
~~~

Don't forget the people in the forest when you count who eats. They need food too. If you sent one farmer from this village to the forest, how many days would the barn last?

### The order of the day

[[next_day]] adds the harvest to the barn first, then runs [[eat()]], and runs [[settle()]] last. So whether someone leaves the village is decided after you know if anyone went hungry today.

### A common mistake

[[hungry]] keeps yesterday's number. If everyone ate today and you don't set it to 0, people keep leaving a village that's well fed.`,
    gorev: `Play the village for a few days. Nobody eats, and the barn just keeps filling up.

Write the [[eat]] function:

- Everyone eats 1 food a day.
- If there isn't enough food, [[food]] stays at 0 and [[hungry]] is the number of people who went hungry.
- If everyone ate, [[hungry]] is 0. Yesterday's number shouldn't carry over to today.`,
    steps: [
      {
        baslik: 'Set the table',
        gorev: `Play the village for a few days. Nobody eats, and the barn just keeps filling up.

Write the [[eat]] function:

- Everyone eats 1 food a day.
- If there isn't enough food, [[food]] stays at 0 and [[hungry]] is the number of people who went hungry.
- If everyone ate, [[hungry]] is 0. Yesterday's number shouldn't carry over to today.`,
        hints: [
          "Take away everyone's food first. What does it mean if the result is negative?",
          'If [[food]] is -2, two people went hungry.',
          'Start with [[hungry = 0]]. If [[food < 0]], write [[hungry = -food]] first, then [[food = 0]].',
        ],
      },
      {
        baslik: 'Coming and going',
        gorev: `Now let people come and go. [[settle]] runs at the end of each day:

- If anyone went hungry, 1 person leaves the village.
- If nobody is hungry and there's room in the homes, 1 person arrives.
- Otherwise the number stays the same.

When you're done, look at the table. Three ways to play give you three different villages.`,
        hints: [
          "In a day, either someone leaves or someone arrives. Both shouldn't happen on the same day.",
          "If [[people]] is less than [[homes * 2]], there's room in the homes.",
          'Subtract under [[if hungry > 0:]], and add under [[elif people < homes * 2:]].',
        ],
      },
    ],
    testler: {
      'Aç kalınca biri gidiyor': 'Someone leaves when people go hungry',
      'Tek kişi aç kalsa da biri gidiyor': 'Someone leaves even if only one person is hungry',
      'Tok köye yeni biri geliyor': 'A new person comes to a fed village',
      'Ev doluysa kimse gelmiyor': 'Nobody comes when the homes are full',
      'Sofra hâlâ kurulu': 'Meals still work',
      'Herkes doyunca yemek kişi kadar azalıyor': 'When everyone eats, food drops by the number of people',
      'Yetmeyince aç kalan sayılıyor': 'When it runs short, the hungry are counted',
      'Tam yetince kimse aç değil': "When it's exactly enough, nobody is hungry",
      'Fazla yemek çürüyor': 'Extra food rots',
      'Sınırın altındaki yemeğe dokunulmuyor': 'Food below the limit stays',
      'Günde en çok 3 kişi geliyor': 'At most 3 people arrive per day',
      'Ev bitince gelen duruyor': 'Arrivals stop when the homes are full',
      'Yarına yemek yetmiyorsa gelmiyor': "Nobody comes if there isn't food for tomorrow",
      'Aç kalınan gün kimse gelmiyor': 'Nobody comes on a hungry day',
      'Bir günün tamamı doğru': 'A whole day works out',
    },
    mesaj: {
      'Köyde 5 kişi vardı, ikisi açtı. 4 kalmalıydı, {0} oldu.':
        'The village had 5 people and two were hungry. 4 should be left, but there are {0}.',
      'Bir kişi açtı. Köyden biri gitmeliydi ama nüfus {0} oldu.':
        'One person was hungry. Someone should have left, but the population is {0}.',
      '3 evde 6 kişilik yer var, 5 kişi doluydu. 6 olmalıydı, {0} oldu.':
        "3 homes have room for 6, and 5 people lived there. It should be 6 now, but it's {0}.",
      'Evler doluydu, yine de nüfus {0} oldu.': 'The homes were full, but the population still became {0}.',
      'eat() artık doğru saymıyor.': "eat() doesn't count correctly anymore.",
      'Ambarda 12 yemek, köyde 5 kişi vardı. 7 kalmalıydı, {0} kaldı.':
        "The barn had 12 food and the village had 5 people. 7 should be left, but there's {0}.",
      'Herkes doydu ama hungry hâlâ {0}.': 'Everyone ate, but hungry is still {0}.',
      '6 kişiye 4 yemek düştü. hungry 2 olmalıydı, {0} oldu.':
        "There was 4 food for 6 people. hungry should be 2, but it's {0}.",
      'Ambar 0 olmalıydı, {0} oldu.': "The barn should be at 0, but it's at {0}.",
      '4 kişiye 4 yemek tam yeter ama hungry {0}, food {1} oldu.':
        '4 food is exactly enough for 4 people, but hungry is {0} and food is {1}.',
      '{0} kişi, {1} ev ve {2} yemek vardı. Nüfus {3} olmalıydı, {4} oldu. {5}':
        "There were {0} people, {1} homes and {2} food. The population should be {3}, but it's {4}. {5}",
      'Yer de yemek de bol, 3 kişi gelmeli.': "There's plenty of room and food, so 3 people should arrive.",
      'Evlerdeki yer kadar kişi gelmeli.': 'Only as many people should arrive as the homes have room for.',
      'Yeni gelenle birlikte herkese yarın 1 yemek düşmeli.':
        'Counting the new person, there should be 1 food for everyone tomorrow.',
      'Gelenler yüzünden yemek {0} yerine {1} oldu.': "The new arrivals changed the food: it's {1} and should be {0}.",
      '{0} kişi ve {1} yemek vardı. Yemekten sonra {2} kalmalıydı, {3} kaldı.':
        "There were {0} people and {1} food. After the meal {2} should be left, but there's {3}.",
      'Herkes doydu ama hungry {0} oldu.': 'Everyone ate, but hungry is {0}.',
      '4 çiftçi 12 yemek topladı, ambarda 30 vardı. Akşam 12 yemek ve 7 kişi olmalıydı, {0} yemek ve {1} kişi oldu.':
        '4 farmers brought in 12 food, and the barn had 30. In the evening there should be 12 food and 7 people. Food is {0} and people is {1}.',
      '{0} fonksiyonu silinmiş, oyun onu çağırıyor.': 'The {0} function is gone, but the game calls it.',
      'Ev neredeyse bedava, bir günde sonu gelmeyen ev kuruldu.':
        'Homes are almost free, so an endless number was built in one day.',
      'Nüfus sınırsız büyüdü: {0}.': 'The population grew without limit: {0}.',
    },
    ozet: 'In games like Banished and RimWorld, the player does the same math: how many people produce, and how many consume?',
    c: [
      [
        'Every day 3 comes in and 4 goes out. The barn drops by 1 a day: 4, 3, 2.',
        [
          'To stay at 5, what comes in would have to equal what goes out.',
          "The food doesn't drop by 3 a day. 4 gets eaten, but 3 comes in too.",
        ],
      ],
    ],
    hg: ['There are 3 meals for 5 people. 2 should be hungry, but the table says minus 2.'],
    h: [
      [
        'The barn had 3, and five people ate. What was `food` after the subtraction?',
        'The barn dropped to -2. The number of hungry people is the positive version of that. Otherwise the village has "minus two hungry people".',
      ],
    ],
    g: [
      [
        'One farmer feeds 3 people. `farmers_needed(people)` should return the smallest number of farmers that leaves nobody hungry. `ceil()` rounds up.',
        '4 people need 2 farmers. If you divide two whole numbers, the fraction is lost before you can round it.',
      ],
    ],
    s: {
      s: 'In an online game, everyone earns 100 gold a day and spends 60. Prices go up every week. Which of these really reduces the gold in the game?',
      o: [
        'A horse the game sells for 3,000 gold',
        'A horse players sell each other for 3,000 gold',
        'A bank that stores gold',
        'A maximum price in the market',
      ],
      n: [
        'The gold moves from one player to another. The total stays the same.',
        "The gold waits in the bank. When the player takes it out, it's back in the market.",
        'The price tag stays put, but the gold keeps piling up.',
      ],
      a: "More gold comes into the game than goes out. Gold only disappears when it's paid to the game itself. Trading between players just moves it around.",
    },
    kav: {
      ne: 'The places where a resource comes into the game (source) and goes out of it (sink).',
      ara: 'In a game you play, where does money come from, and where does it go? Write both lists.',
    },
    bedel: {
      kim: [
        [
          'The one who wants to decorate their village in peace',
          'Feeding everyone every day wears them out. A mode without food worries would suit them.',
        ],
        [
          "The one who isn't good with numbers",
          'They can\'t work out how many people should be in the field. A line like "At this rate, enough for 3 days" would help.',
        ],
        [
          'The one who found the best setup',
          'Once they know the right split, they always use it. They need an event that makes them think again, like bad weather.',
        ],
      ],
      feda: 'You gave up the simple pleasure of watching the barn fill up.',
    },
    tasarim: {
      fikir: `If everyone farms, the village eats but can't grow. If everyone chops wood, the village empties out. You never told the player to "keep a balance". They work it out from the numbers.

When you build an economy, write down two things for every number: what goes in, and what comes out? If something goes in but nothing comes out, that number matters less and less over time. The barn in the first step was like that.`,
      kaynak: [
        [
          'Chemeketa Community College, "Feedback Loops" (adapted from Ian Schreiber\'s course)',
          'https://computerscience.chemeketa.edu/cis125greader/MechanicsDynamics/FeedbackLoops.html',
        ],
      ],
    },
    zor: {
      title: 'Rotting food',
      gorev: `Once the barn is full, the player stops thinking about food. And even with room to spare, at most one person arrives per day. Change two rules.

**Barn:** After everyone has eaten, the barn keeps at most **3 food per person**. The rest rots.

**Arrivals:** If nobody is hungry, more than one person can arrive on the same day.

- At most **3 people** arrive per day.
- No more people arrive than the homes have room for.
- Counting the new person, the barn must have enough food for everyone tomorrow. So [[food]] can't be less than the new population. If it isn't enough, that person doesn't come.
- New arrivals don't eat that day.

If anyone went hungry, 1 person still leaves. When you're done, look at how the three villages in the table changed.`,
      hints: [
        'The rotting happens after the meal, and the hungry still have to be counted correctly. What should come last in [[eat]]?',
        'There are three limits at once: 3 people, the homes and the food. Let people in one by one, and check the limits before each one.',
        'The village has 5 people and 7 food in the barn. Can a 6th person come? Can an 8th?',
      ],
      ozet: "In Don't Starve, food spoils as it waits. The player can't gather a lot once and relax, they have to think about it again every day.",
    },
  });

  /* The caravan tests list the days as "hungry, fed, ..." (hard_mode_design.js, kolonidongu). */
  const GUNLER = {};
  for (const plan of ['aataata', 'aaaaaaaa', 'aaattttaaa', 'aaatttttaaa', 'aaatttatttaaa', 'aaattttttttaaa'])
    for (let i = 1; i <= plan.length; i++) {
      const p = [...plan.slice(0, i)];
      GUNLER[p.map(g => (g === 't' ? 'tok' : 'aç')).join(', ')] = p.map(g => (g === 't' ? 'fed' : 'hungry')).join(', ');
    }

  D('kolonidongu', {
    yazi: { '# taban: en az bu kadar': '# floor: at least this much' },
    b: {
      s: 'A village normally produces 1.5 times what it eats. Hungry people work at half strength. The barn ran out, and everyone went hungry for a day. What happens the next day?',
      o: [
        'They go hungry again',
        'They recover, since they normally have extra',
        'Everyone eats their fill, and the barn stays empty',
      ],
      n: [
        "The extra was there when they worked at full strength. When they're hungry, production drops by half.",
        "To eat their fill, they'd have to produce exactly what they eat. What's half of 1.5?",
      ],
      a: "Half of 1.5 is 0.75, so there isn't enough food for everyone. They're hungry, so they produce less, and they produce less, so they go hungry again. In this lesson you'll open a way out of that loop.",
    },
    k: `A **vicious circle** (or death spiral) is something bad that feeds itself. The player falls behind once, and because they're behind, they fall even further behind.

This village has storms now too. On a stormy day the field gives nothing. If the barn is empty, people go hungry. If hunger also shrinks the next day's harvest, the village may not recover even when the weather clears. Tomorrow's weather is shown at the top, so get ready for it.

### The village's strength

[[power()]] says how strongly the village works today. [[1.0]] is full strength, [[0.5]] is half strength and [[0.0]] is none at all. [[next_day]] multiplies the harvest by this number.

In the starting code it always returns 1.0, so hunger doesn't change anything.

Say two farmers in a village of six bring in 3 food each. If half the village is hungry, the harvest is 2 × 3 × 0.5 = 3, which is enough for only half the village. At that point [[hungry]] holds the number of people who went hungry yesterday, because the harvest is worked out before today's meal.

### Careful with division

If you divide two whole numbers, GDScript drops the fraction. Turn one of them into a decimal with [[float()]] and the fraction stays:

~~~
print(3 / 6)           # 0
print(float(3) / 6)    # 0.5
~~~

To set a limit, [[max(a, b)]] can come in handy. It gives you the larger of two numbers.

### Follow the loop

After the first step, work out the village in the famine by hand. If everyone went hungry yesterday, what's the power today? And tomorrow? Those two numbers show why the player can't get out.`,
    gorev: `Right now, even if everyone goes hungry, they work at full strength the next day. Write the [[power]] function:

- If nobody is hungry, [[1.0]].
- If half the village is hungry, [[0.5]]. If everyone is, [[0.0]].

When you're done, look at the famine below the table. You'll see a problem there.`,
    steps: [
      {
        baslik: "Hungry people can't work",
        gorev: `Right now, even if everyone goes hungry, they work at full strength the next day. Write the [[power]] function:

- If nobody is hungry, [[1.0]].
- If half the village is hungry, [[0.5]]. If everyone is, [[0.0]].

When you're done, look at the famine below the table. You'll see a problem there.`,
        hints: [
          'How much of the village is hungry? Subtract that from 1.',
          '[[hungry / people]] divides two whole numbers, so here it comes out as 0 unless everyone is hungry. Put one of them inside [[float()]].',
          '[[return 1.0 - float(hungry) / people]].',
        ],
      },
      {
        baslik: 'A ladder out of the pit',
        gorev: `In the famine, everyone in the village is hungry. They can't work because they're hungry, and they go hungry again because they can't work. Even if the player sends everyone to the field, the village can't be saved.

Change the rule:

- When everyone goes to the field, the village in the famine should be able to feed everyone **within 5 days**.
- Hunger should still cost something. When everyone is hungry, the harvest should be at most 70% of what a fed village brings in.`,
        hints: [
          "How low does the power have to go before the village can't recover?",
          'Never let the power drop to that number. Even when everyone is hungry, they should be able to work a little.',
          '[[max]] picks the larger of two numbers. Find the lower limit yourself, then look at day 30.',
        ],
      },
    ],
    testler: {
      'Herkes tarlaya gidince köy toparlanıyor': 'The village recovers when everyone farms',
      'Açlık hâlâ acıtıyor': 'Hunger still hurts',
      'Tok köy eskisi gibi çalışıyor': 'A fed village works as before',
      'Tok köy tam güç': 'A fed village has full strength',
      'Yarısı aç köy yarım güç': 'A half-hungry village has half strength',
      'Herkes açken güç kalmıyor': 'No strength left when everyone is hungry',
      '3. aç günün sonunda kervan geliyor': 'The caravan comes at the end of the 3rd hungry day',
      'Tok gün sayımı baştan başlatıyor': 'A fed day restarts the count',
      'Tek kişi aç kalsa da gün sayılıyor': 'A day counts even if only one person is hungry',
      'Kervan arka arkaya gelmiyor': "The caravan doesn't come back to back",
      '4 tok gün kervanı hazırlamıyor': "4 fed days don't ready the caravan",
      '5 tok gün sonra kervan yeniden hazır': 'The caravan is ready again after 5 fed days',
      'Tok günler üst üste olmalı': 'The fed days must be in a row',
      'Hazır kervan tok günle kaybolmuyor': "Fed days don't use up a ready caravan",
      'Kervanın yemeği ertesi gün yeniyor': "The caravan's food is eaten the next day",
    },
    mesaj: Object.assign(GUNLER, {
      'Herkes tarlada çalıştı, on gün sonra hâlâ {0} kişi aç.':
        'Everyone worked in the field, but ten days later the number of hungry people is still {0}.',
      'Köy ancak {0}. günde doydu.': "The village didn't have enough food until day {0}.",
      'Tok köy {0}, aç köy {1} yemek çıkardı. Açlığın bir bedeli kalmamış.':
        "The fed village brought in {0} food and the hungry one {1}. Hunger doesn't cost enough.",
      'Tok 6 çiftçi 18 yemek çıkarmalı, {0} çıkardı.':
        '6 fed farmers should bring in 18 food, but they brought in {0}.',
      'Kimse aç değilken power() {0} döndürdü.': 'With nobody hungry, power() returned {0}.',
      "6 kişinin 3'ü açken 0.5 olmalıydı, {0} döndü.":
        'With 3 of 6 people hungry it should return 0.5, but it returned {0}.',
      'Herkes açken 0.0 olmalıydı, {0} döndü.': 'With everyone hungry it should return 0.0, but it returned {0}.',
      'Nüfus {0} kişiydi, {1} oldu. Bu görevde kimse gidip gelmiyor.':
        'The population was {0} and became {1}. Nobody comes or goes in this task.',
      'Ambar boştu, {0} kişi aç kaldı ama hungry {1} oldu.':
        'The barn was empty and {0} people went hungry, but hungry is {1}.',
      'Günler: {0}. {1}. günün sonunda kervan {2} yemek getirmeliydi, ambarda {3} var.':
        'Days: {0}. At the end of day {1} the caravan should have brought {2} food, but the barn has {3}.',
      'Günler: {0}. {1}. günün sonunda kervan gelmemeliydi, ambarda {2} yemek var.':
        "Days: {0}. The caravan shouldn't have come at the end of day {1}, but the barn has {2} food.",
      'Üç gün üst üste birer kişi aç kaldı. Kervan 12 yemek getirmeliydi, ambarda {0} var.':
        'One person went hungry three days in a row. The caravan should have brought 12 food, but the barn has {0}.',
      'Kervandan sonraki gün herkes doymalı ve 6 yemek kalmalıydı. {0} kişi aç, ambarda {1} yemek var.':
        'The day after the caravan, everyone should eat and 6 food should be left. Hungry people: {0}. Food in the barn: {1}.',
    }),
    ozet: "In chess, losing a piece makes everything harder. But you can resign whenever you like, and village games usually don't offer that.",
    c: [
      [
        'The power halves every day: 4, 2, 1.',
        [
          "2 is the power at the end of the second day. There's one more day.",
          "Halving doesn't take 8 to 0 in three days. On the last day, 2 is divided by two.",
        ],
      ],
    ],
    hg: [
      "If two of four people are hungry, the colony should work at half power. Right now, hunger doesn't slow it down.",
    ],
    h: [
      [
        'What does `2 / 4` give? Notice that both are whole numbers.',
        'Dividing two whole numbers dropped the fraction, so 2 / 4 became zero. With half the village hungry, the power never went down.',
      ],
    ],
    g: [
      [
        'Give a struggling player time to recover. `enemy_damage(player_health)`: hit a player below 30 health for 5, and everyone else for 10.',
        'A player with exactly 30 health takes 10 damage. Which comparison leaves 30 out?',
      ],
    ],
    s: {
      s: "In a strategy game, whoever loses the first battle has 30% less income until the end of the match. 90% of the players who lose the first battle also lose the match. You want losing to hurt, but you don't want the match to end there. Which one fits?",
      o: [
        'Income drops for two turns, then comes back',
        'Losing has no price at all',
        'The winner of the battle gets a reward too',
        'The match lasts twice as long',
      ],
      n: [
        "The match stays open, but losing a battle doesn't mean anything either. You wanted it to hurt.",
        'The gap between the two players gets even wider.',
        "As long as the income doesn't come back, a longer match only stretches out the hopeless part.",
      ],
      a: 'The price lasts two turns, so the battle matters. Then the income comes back, and the player has a chance to return.',
    },
    kav: {
      ne: 'One loss makes the next loss easier (a death spiral).',
      ara: 'Remember a moment in a game when you thought "I can\'t come back from this". How much longer did the game last?',
    },
    bedel: {
      kim: [
        [
          'The one who loves merciless games',
          'A village that always recovers feels safe to them. You can drop the lower limit in hard mode.',
        ],
        [
          'The one who stays at the bottom for a long time',
          "The village doesn't die, but it doesn't grow either. If they can't see a way out, that's even more boring for them.",
        ],
        [
          'The one who plays well',
          'The gap between them and a bad player got smaller. Good play should pay off in growth.',
        ],
      ],
      feda: 'You gave up part of the price of a mistake. The village is harder to sink now.',
    },
    tasarim: {
      fikir: `Hunger lowered the power, the power lowered the harvest, and a small harvest raised the hunger. When something comes back around and feeds itself, you have a **loop**. One that keeps pulling the player down is called a vicious circle, or a death spiral.

There are two ways to fix it: give the player a chance to recover, or end the game right there. You did the first one.`,
      kaynak: [
        [
          'Chemeketa Community College, "Feedback Loops" (adapted from Ian Schreiber\'s course)',
          'https://computerscience.chemeketa.edu/cis125greader/MechanicsDynamics/FeedbackLoops.html',
        ],
        [
          'Darran Jamieson, "The Snowball Effect"',
          'https://code.tutsplus.com/the-snowball-effect-and-how-to-avoid-it-in-game-design--cms-21892a',
        ],
      ],
    },
    zor: {
      title: 'Relief caravan',
      gorev: `When a famine drags on, the player feels that nothing they do matters. Send the village a **relief caravan**, but don't let the player get lazy and count on it.

- If someone goes hungry **3 days in a row**, **2 food per person** arrives in the barn at the end of the 3rd day.
- If everyone eats on a day in between, the count starts over.
- Once the caravan has come, it doesn't come again. If the village feeds everyone **5 days in a row**, the caravan is ready again.
- If someone goes hungry before the five days are up, that count starts over too.
- At the start of the game, the caravan is ready.

The caravan's food gets eaten the next day. People who went hungry that day still count as hungry in [[hungry]]. [[power]] stays the same.

When you're done, look at the village in the table where only two people farm.`,
      hints: [
        'The game has to remember three things. Two are numbers, and one is a yes or no.',
        'When the day ends, either someone is hungry or nobody is. In each case one counter grows and the other resets.',
        'Which variable switches off on the day the caravan comes, and what switches it back on? Do the counting after [[eat]] is done.',
      ],
      ozet: "In Mario Kart, players who are behind get stronger items. Too much help and the winner would be whoever stays behind on purpose, so there's a limit.",
    },
  });

  D('kolonikartopu', {
    yazi: { '# seviye arttıkça pahalı': '# costs more at higher levels' },
    b: {
      s: "Two players start with 100 gold. One player's gold grows by 20% every turn, and the other earns 25 gold every turn. After three turns they have 173 and 175. What happens after ten turns?",
      o: [
        'The first player has more than one and a half times as much gold',
        "They're still neck and neck",
        'The second player is slightly ahead',
      ],
      n: [
        'They look even after three turns, but the first player earns more every turn. The second always earns 25.',
        'The second player is ahead after three turns. But with 173 gold, the first will earn 35 on the fourth turn.',
      ],
      a: 'After ten turns the first player has 619 gold and the second has 350. When what you earn depends on what you have, every turn brings in more than the last. This is called the snowball effect.',
    },
    k: `The **snowball effect** is when the player who's ahead grows faster and faster.

In this village, a home fills up as soon as you build it, and two people move in at once. Send them to the forest and you gather the wood for the next home sooner. More homes mean more workers, and more workers mean new homes. That's how a small difference at the start gets bigger.

Say a home costs 6 wood:

- With 2 people in the forest, you wait 3 days for a new home.
- If the 2 people from that home go to the forest too, the next home is ready in 2 days, with some wood to spare.

### Building a home

There are no storms in this lesson, and you'll write two functions:

- [[home_cost()]]: Says how much wood the next home costs.
- [[build_home()]]: Runs when you press the button to build a home. If there isn't enough wood, both the wood and the number of homes should stay the same.

The price you check and the price you take from the barn have to be the same. In the second step the price will start to change. If you call [[home_cost()]] after adding the home, you may get the price of the next one.

### Reading the table

The table shows two neighboring villages that play the same way. The one on the left starts with 4 people, and the one on the right with 8. First look at the gap on days 10 and 30 while the price is fixed. Then change the price and compare the same days again. Which rule slows down the village that's ahead, and which slows down both?`,
    gorev: `Write the [[build_home]] function:

- If the barn has at least [[home_cost()]] wood, take that much away and add 1 to [[homes]].
- If there isn't enough wood, nothing happens.

Then look at day 30. How much did the villages grow?`,
    steps: [
      {
        baslik: 'Roll the snowball',
        gorev: `Write the [[build_home]] function:

- If the barn has at least [[home_cost()]] wood, take that much away and add 1 to [[homes]].
- If there isn't enough wood, nothing happens.

Then look at day 30. How much did the villages grow?`,
        hints: [
          "First check whether there's enough wood, then pay, then build the home.",
          'Put the price in a variable at the very start: [[var cost = home_cost()]]. The price will change in the second step.',
          'Under [[if wood >= cost:]], write [[wood -= cost]] and [[homes += 1]].',
        ],
      },
      {
        baslik: 'Slow the snowball',
        gorev: `The village on the right started only 4 people ahead, but by day 30 the gap is over a hundred. The player on the left has no chance.

Change the [[home_cost]] function:

- On day 30, the village ahead should be **at most 1.4 times** as big as the one behind.
- A good start should still be worth something. The village ahead should lead on most days, and it shouldn't be behind on day 30.
- The price shouldn't jump. A new home should cost at most 2.5 times as much as the one before.
- The village behind should grow too, to at least 12 people by day 30.`,
        hints: [
          'If the price never changes, the big village pays it more easily every day. What should the price depend on?',
          'Make the big village pay more. Raise the price with [[homes]] or [[people]].',
          "Start with a price that grows with [[people]]. If the gap is still big, make it grow faster. If the village behind can't grow, slow it down.",
        ],
      },
    ],
    testler: {
      'Önde başlayan fazla kaçmıyor': "The leader doesn't get too far away",
      'Önde başlamanın değeri var': 'Starting ahead is worth something',
      'Fiyat birden fırlamıyor': "The price doesn't jump",
      'Köy büyümeye devam ediyor': 'The village keeps growing',
      'Odunu yeten ev kuruyor': 'With enough wood, a home gets built',
      'Odun tam yetince de kuruyor': 'Exactly enough wood works too',
      'Yetmeyen kuramıyor': 'Without enough wood, nothing gets built',
      '10. günde öndeki 1,4 kat önde': 'On day 10 the leader is 1.4 times as big',
      '30. günde fark kapanıyor': 'By day 30 the gap closes',
      'Arkadaki köy en az 30 kişi': 'The village behind has at least 30 people',
      'Öndeki köy en çok 40 kişi': 'The village ahead has at most 40 people',
      'Fiyat hiç düşmüyor': 'The price never drops',
    },
    mesaj: {
      '30. günde arkadaki köy {0}, öndeki {1} kişi. Öndeki {2} katı.':
        "On day 30 the village behind has {0} people and the one ahead has {1}. That's {2} times as many.",
      '30. günde öndeki köy {0}, arkadaki {1} kişi. İyi başlamak işe yaramamış.':
        "On day 30 the village that started ahead has {0} people and the other has {1}. The good start didn't help.",
      'Öndeki köy 30 günün sadece {0} gününde öndeydi. İyi başlamak işe yaramamış.':
        "Days in the lead for the village that started ahead: {0} of 30. The good start didn't help.",
      '{0} evi olan köye sıradaki ev {1} odun, bir önceki {2} odundu. Oyuncu birden duvara çarpar. Fiyat yavaş yavaş artsın.':
        'With {0} homes, the next one costs {1} wood. The one before cost {2}. The player suddenly hits a wall. Raise the price little by little.',
      'Arkadaki köy 30 günde ancak {0} kişi oldu.': 'After 30 days the village behind only has {0} people.',
      'homes 2 idi, 3 olmalıydı, {0} oldu.': "homes was 2 and should be 3, but it's {0}.",
      'Ev {0} odundu, ambardan {1} odun gitti.': 'The home cost {0} wood, but {1} left the barn.',
      'Ambarda tam {0} odun vardı, ev kurulmadı.': 'The barn had exactly {0} wood, but no home was built.',
      '1 odun eksikti, yine de bir şey değişti.': 'There was 1 wood too little, but something still changed.',
      '10. günde arkadaki {0}, öndeki {1} kişi. {2} katı. İyi başlayan bunu fark etmiyor.':
        "On day 10 the village behind has {0} people and the one ahead has {1}. That's {2} times as many. The player with the good start won't notice it.",
      '30. günde arkadaki {0}, öndeki {1} kişi. {2} katı.':
        "On day 30 the village behind has {0} people and the one ahead has {1}. That's {2} times as many.",
      'Öndeki köy 30. günde geride kaldı.': 'The village ahead has fallen behind on day 30.',
      'Arkadaki köy 30. günde {0} kişi.': 'On day 30 the village behind has {0} people.',
      'Öndeki köy 30. günde {0} kişi.': 'On day 30 the village ahead has {0} people.',
      '{0} evi olan köy {1}, {2} evi olan {3} odun ödüyor.':
        'A village with {0} homes pays {1} wood, and one with {2} homes pays {3}.',
    },
    ozet: 'In Monopoly, a player who builds hotels early collects more rent every turn. It gets harder and harder for everyone else.',
    c: [
      [
        'The number that doubles reached 32 in five days, and the one that goes up by 3 stopped at 25. A snowball starts small.',
        [
          "1 doesn't go up by 2 every day, it doubles: 2, 4, 8, 16, 32.",
          '`b` goes up by 3 on all five days, not just once.',
        ],
      ],
    ],
    hg: [
      "Each new house costs 1 more wood than the last. Going up to 5 houses with 30 wood should use it all, but there's 6 left.",
    ],
    h: [
      [
        'The price on the sign goes up with the number of homes. Does the wood taken from the barn go up every time too?',
        'The price looked like it was rising, but the barn always paid the price of the first home.',
      ],
    ],
    g: [
      [
        'Help the players who are behind in a race. `item_chance(place)`: first place gets a chance of 10, second 20, third 30 and so on, but nobody goes above 60.',
        'A simple multiplication connects place and chance. What does it give for eighth place, and what should it be?',
      ],
    ],
    s: {
      s: "Two cities both start with an income of 100. City A's income grows by 10% every turn, and city B's by 15 every turn. In a five-turn test, B finished ahead: 175 to 161. But real matches last 15 turns. What do you do?",
      o: [
        'Extend the test to 15 turns, A might pull ahead',
        "Make A stronger, it's falling behind",
        'Lower B to 10, so the gap closes',
        'Nothing, the gap is small',
      ],
      n: [
        'A is a slow starter. If you make it stronger, B has no chance in a long match.',
        "B will already fall behind in a long match. You'd make it even weaker.",
        "It's small on turn five. On turn 15, A has 418 and B has 325.",
      ],
      a: "Something that grows by a percentage starts slow, then speeds up. On turn ten, A has 259 and B has 250. A short test doesn't show that.",
    },
    kav: {
      ne: 'The one who gets ahead gets even further ahead. Players also call it a snowball.',
      ara: 'In the last match you played, when was it clear who would win, and when did the match end?',
    },
    bedel: {
      kim: [
        [
          'The one who wants to build a huge village',
          'Homes that get more expensive slow them down. Give them another goal where the growth slows.',
        ],
        [
          'The one who plans everything from the start',
          'The lead from their good start shrinks over time. Keeping even a small lead makes them happy.',
        ],
        [
          'The one who loves the endgame',
          "If homes get very expensive, there's nothing left to buy in the last days. Come up with something special for those days.",
        ],
      ],
      feda: 'You gave up letting a good starter grow without limit and crush everyone.',
    },
    tasarim: {
      fikir: `This is a loop too, but it goes up. The one who's ahead gets further ahead. It makes the player feel powerful, so don't remove it completely. But with no limit at all, it can be clear far too early who's going to win.

A loop that feeds itself is called **positive** feedback, and a loop that evens things out is called **negative** feedback. "Positive" doesn't mean good here. Your homes that keep getting more expensive are negative feedback.`,
      kaynak: [
        [
          'Darran Jamieson, "The Snowball Effect"',
          'https://code.tutsplus.com/the-snowball-effect-and-how-to-avoid-it-in-game-design--cms-21892a',
        ],
        [
          'Chemeketa Community College, "Feedback Loops" (adapted from Ian Schreiber\'s course)',
          'https://computerscience.chemeketa.edu/cis125greader/MechanicsDynamics/FeedbackLoops.html',
        ],
      ],
    },
    zor: {
      title: 'The neighbor who catches up',
      gorev: `When the brake is strong from the start, a player with a good start never gets to enjoy it. Let them enjoy the lead **first**, and close the gap **later**.

Only change the [[home_cost]] function:

- On **day 10**, the village ahead should be at least **1.4 times** as big as the one behind.
- On **day 30**, it should be at most **1.1 times** as big, but not smaller.
- On day 30, the village behind should have at least **30** people, and the one ahead at most **40**.
- As the village grows, the price should never **drop**. A new home should still cost at most 2.5 times as much as the one before.

The table shows the population on days 0, 10, 20 and 30.`,
      hints: [
        'How big a gap does the price from the lesson leave on day 10, and on day 30? Which one is further from the goal?',
        "The price should barely rise in a small village and rise fast in a big one. A plain multiplication doesn't do that.",
        'The price in a small village decides day 10, and how fast it grows decides day 30. Keep one fixed and change the other. How does [[homes]] grow when you multiply it by itself?',
      ],
      ozet: "In Civilization V, every new city makes the next technology a little more expensive. Building lots of cities still pays off, but the leader can't run away forever.",
    },
  });

  D('koloniotuz', {
    yazi: {
      '# üç oyuncu, üç ayrı ölçü': '# three players, three different measures',
      '"tarla"': '"farm"',
      '"odun"': '"wood"',
      'odun\ntarla': 'wood\nfarm',
      'tarla\nodun': 'farm\nwood',
    },
    b: {
      s: 'You tried two tactics in the village, ten times each. The first left 14 people on average, but four of the ten villages fell apart. The second left 11 people on average, and none fell apart. Which tactic is better?',
      o: ['It depends on what the player wants', 'The first, its average is higher', 'The second, none fell apart'],
      n: [
        'The average is high, but the village fell apart in four games out of ten. Not everyone wants that risk.',
        "It's safe, but the village stays smaller. Someone who wants a big village might not choose it.",
      ],
      a: "Someone who wants a big village takes the risk. Someone who doesn't want to lose their village picks the second. If both make sense, the game has two different ways to play. To see that, you have to look at more than the average.",
    },
    k: `One way to understand a game's balance is to have different players play it. If they all get the same result, how they play doesn't matter.

The rules from the last three lessons are all in this village. If you last 30 days, you win. If the population drops to 2, the village falls apart.

### Four players

There are four players in the table. Each one plays through 60 different kinds of weather:

- **Memorizer:** Sends half the village to the field, whatever happens.
- **Lives day to day:** Only sends enough farmers to feed everyone today.
- **Careful:** Doesn't build a home until the barn has food for days.
- **Watches the weather:** If there's a storm tomorrow, gets ready today.

These four players are programs that always follow their rule. A real player can change their mind along the way. Still, they show you which ways of playing work with your numbers.

### Look at two numbers in the table

How many villages are still standing tells you how safe a way of playing is. The population tells you how much it grows. If you only look at one number, you can't tell a safe but small village from a risky but big one.

### Where to start?

Change one number at a time, then look at the table again. If you change several things at once, you can't tell which one made the difference. The chance of a storm, the food at the start and the price of hunger don't affect the four players equally.

There's no such thing as half a person, so you may need to round after a division. [[ceil(x)]] rounds a number up:

~~~
print(ceil(7 / 2.0))    # 4
~~~

Notice the [[2.0]] there. If you wrote [[7 / 2]], the fraction would be dropped right away and there'd be nothing left to round.`,
    gorev: `Right now all four get through the 30 days easily, and their villages look alike. How they play doesn't matter.

Change the numbers and the rules so that the four get different results:

- **Memorizer** keeps at most 45% of its villages standing.
- **Lives day to day** keeps at most 50%.
- **Watches the weather** keeps at least 75%, so the game stays fair.
- **Careful** is at least as safe as the one who watches the weather, but its village stays smaller. The weather watcher's village should be at least 20% bigger.

There's no single right answer. Build the village you'd like to run.`,
    hints: [
      'Make the game harder first. Have storms come more often, and let a stormy day bring no harvest at all. Look at the table after every change.',
      'If the memorizer still has it easy, the field gives too much food. Set [[HARVEST]] to 2, so that half the village can only just feed everyone.',
      'If the one who lives day to day still has it easy, hunger is too cheap. In [[settle]], have more people leave on a hungry day.',
    ],
    testler: {
      'Ezberci çoğunlukla batıyor': 'The memorizer mostly fails',
      'Yarını düşünmeyen de batıyor': 'So does the one who ignores tomorrow',
      'Havaya bakan kurtuluyor': 'The weather watcher survives',
      'Güven ile büyüme ayrı yerlerde': 'Safety and growth are in different places',
      'Ezberci %10 ile %35 arası': 'Memorizer between 10% and 35%',
      'Günü kurtaran %20 ile %40 arası': 'Lives day to day between 20% and 40%',
      'Havaya bakan en az %90': 'Watches the weather at least 90%',
      'Tedbirli en az onun kadar güvende': 'Careful is at least as safe',
      'Havaya bakanın köyü %40 büyük': "The weather watcher's village is 40% bigger",
      'Fırtına hâlâ var': 'There are still storms',
    },
    mesaj: {
      'Ezberci köylerin {0} kadarını ayakta tuttu. Havaya bakmadan da oluyormuş.':
        'The memorizer kept {0} of its villages standing. You can do fine without watching the weather.',
      'Günü kurtaran köylerin {0} kadarını ayakta tuttu. Hazırlıksız yakalanmak ucuza geliyor.':
        'The one who lives day to day kept {0} of its villages standing. Being unprepared is too cheap.',
      'Havaya bakan bile köylerin sadece {0} kadarını kurtarabildi. Fazla acımasız.':
        "Even the weather watcher only saved {0} of its villages. That's too harsh.",
      'Tedbirli {0}, havaya bakan {1} ayakta kaldı. Tedbirin bir karşılığı olmalı.':
        'Villages standing: careful {0}, weather watcher {1}. Being careful should pay off.',
      'Havaya bakanın köyü {0}, tedbirlininki {1} kişi. Risk alana bir şey kalmıyor.':
        "The weather watcher's village has {0} people and the careful one's has {1}. Taking a risk doesn't pay.",
      'Ezberci köylerin {0} kadarını ayakta tuttu. Hiç şansı kalmamış.':
        'The memorizer kept {0} of its villages standing. It has no chance.',
      'Ezberci köylerin {0} kadarını ayakta tuttu. Hazırlık yapmadan fazla rahat.':
        "The memorizer kept {0} of its villages standing. That's too easy without any preparation.",
      'Günü kurtaran köylerin {0} kadarını ayakta tuttu. Hiç şansı kalmamış.':
        'The one who lives day to day kept {0} of its villages standing. It has no chance.',
      'Günü kurtaran köylerin {0} kadarını ayakta tuttu. Hazırlık yapmadan fazla rahat.':
        "The one who lives day to day kept {0} of its villages standing. That's too easy without any preparation.",
      '{0} köylerin {1} kadarını ayakta tuttu. Hiç şansı kalmamış.':
        '{0}: {1} of the villages are standing. It has no chance.',
      '{0} köylerin {1} kadarını ayakta tuttu. Hazırlık yapmadan fazla rahat.':
        "{0}: {1} of the villages are standing. That's too easy without any preparation.",
      'Havaya bakan köylerin {0} kadarını ayakta tuttu.': 'The weather watcher kept {0} of its villages standing.',
      'Tedbirli {0}, havaya bakan {1} ayakta kaldı.': 'Villages standing: careful {0}, weather watcher {1}.',
      'Havaya bakanın köyü {0}, tedbirlininki {1} kişi. En az {2} olmalı.':
        "The weather watcher's village has {0} people and the careful one's has {1}. It should have at least {2}.",
      'STORM_CHANCE {0}. En az 0.1 olsun.': 'STORM_CHANCE is {0}. Keep it at 0.1 or more.',
    },
    ozet: "In Frostpunk, stocking up on coal can be right, and so can sending people out to explore. You look at the cold that's coming and choose.",
    ayar: ["One farmer's harvest", 'Harvest on a stormy day', 'Chance of a storm'],
    c: [
      [
        'On the first day the barn gains 2 and reaches 12. The two stormy days take 4 each, which leaves 4.',
        [
          "To have 10, there'd have to be a harvest on one of the stormy days too.",
          "There's no storm on the first day, and you left out that day's 6 food.",
        ],
      ],
    ],
    hg: [
      'With a storm coming, people should go to the field if there are fewer than 2 meals each, and get wood if not. The colony does the opposite.',
    ],
    h: [
      [
        'The village with 50 food goes to the field, and the one with 5 food chops wood. Which one needs the field?',
        'With a storm coming, the village with a full barn ran to the field and the one with an empty barn chopped wood. The comparison is the wrong way around.',
      ],
    ],
    g: [
      [
        'Check the barn before the storm. `days_left(food, people)` should return how many full days the food will last. If nobody lives in the village, return 0.',
        '20 food lasts 6 people 3 full days. What happens if you divide when the village is empty?',
      ],
    ],
    s: {
      s: 'Your game has three races. Their win rates are 52%, 49% and 51%. But players pick the first race in 80% of matches. What does that tell you?',
      o: [
        "They're about as strong, but the other two may be hard or boring to play",
        'The first race is too strong, I should weaken it',
        "The game is balanced, there's nothing to do",
        'I should make the other two races stronger',
      ],
      n: [
        "The gap between 52% and 49% is small. It doesn't explain why most players pick it.",
        'The win rates are balanced. But players hardly ever pick two of the races.',
        "The people who play them already win about half the time. Strength doesn't explain why so few pick them.",
      ],
      a: 'One number shows one side of the game. The win rate measures strength, and the pick rate measures interest. Here they say different things.',
    },
    kav: {
      ne: 'Reading a game through several separate results, not a single score.',
      ara: 'Compare a strategy game map that two of your friends have finished. Which one did "better", and by what measure?',
    },
    bedel: {
      kim: [
        [
          'The one who always plays the same way',
          "Most of their villages fail now. If they can't see why, they'll blame the game.",
        ],
        [
          'The one who wants to be first',
          "A big village, or few losses? They can't compare the two. You could keep two separate rankings.",
        ],
        [
          "The one who doesn't trust the weather",
          "They can't grow as much as the player who watches it. They lose less, and that may be enough for them.",
        ],
      ],
      feda: 'You gave up a single "you won" answer. The player can\'t tell from one number whether they played well.',
    },
    tasarim: {
      fikir: `Now there are two good ways to play this village. The careful player loses less, and the weather watcher builds a bigger village. Which one they want is up to the player.

With a single score, one of the two would always come out on top. Measure a few things separately in your own game too. If all the bots get the same result, the player's decisions don't change anything.`,
      kaynak: [
        [
          'Soren Johnson, "Water Finds a Crack"',
          'https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/',
        ],
        [
          'Chemeketa Community College, "Feedback Loops" (adapted from Ian Schreiber\'s course)',
          'https://computerscience.chemeketa.edu/cis125greader/MechanicsDynamics/FeedbackLoops.html',
        ],
      ],
    },
    zor: {
      title: 'A chance for everyone',
      gorev: `Right now the memorizer and the one who lives day to day fail almost every time. Beginners play like that, and if they always fail, they'll quit. Let them win now and then.

Adjust the numbers and rules again. Out of 60 villages, this many should still be standing:

- **Memorizer:** between **10% and 35%**.
- **Lives day to day:** between **20% and 40%**.
- **Watches the weather:** at least **90%**.
- **Careful:** at least as many as the weather watcher.
- The weather watcher's village should be at least **40% bigger** than the careful one's.

Keep the storms: [[STORM_CHANCE]] should be at least 0.1.`,
      hints: [
        'Which of the four rows in the table miss the goal? Which of them do the chance of a storm and the price of hunger affect most?',
        "The memorizer doesn't prepare, so the food at the start carries it. The one who lives day to day goes hungry in a storm. You can adjust the two separately.",
        "When does the careful player build a home? When the price of a home changes, whose village shrinks more, the careful one's or the weather watcher's?",
      ],
      ozet: 'In FTL, good players finish most of their runs, and a beginner makes it once in a while. That occasional win is enough to make them try again.',
    },
  });

  D('oda-enagir', {
    testler: HARITA,
    gorev: `Every tile in the corridor has a number on it. The robot should stop **on the largest number**.

The numbers can be negative too. They're different in every room, so don't look at the corridor and pick the tile yourself.`,
    hints: [
      "You only know the largest number once the corridor ends. But by then it's behind you. How will you find its place?",
      'Keep two things as you walk: the largest number so far, and the place where you saw it.',
      'Start with the first number, not with 0. When you see a larger one, change both the number and the place. Then go left until you reach that place.',
    ],
    ozet: 'For a tower that shoots at the nearest enemy, you\'d write "closer" where this code says "larger".',
  });

  D('oda-raf', {
    testler: HARITA,
    gorev: `Some tiles have a number, and some are empty. Arrange the numbers from left to right, **smallest to largest**. The empty tiles go **on the right**.

- [[write(x)]] writes x on the tile you're standing on and erases what was there.
- [[write(null)]] empties the tile.

The robot only sees the tile it's standing on. You can use the built-in [[sort()]] if you like.`,
    hints: [
      'When you tidy your bag, you take everything out first. Where can you put the numbers here?',
      'There are three jobs: collect them all in an array as you walk, sort the array, and write on the way back. The robot will be at the right end, so it writes starting from the last one.',
      "Count the tiles too. On the way back, write item i of the array on tile i. If there's no such item, write null. Then go left.",
    ],
    ozet: 'The "sort" button in an inventory does this too: it collects the items, sorts them and puts them back from the start.',
  });

  D('oda-kat', {
    testler: HARITA,
    gorev: `A player's total score is written on the floor. The door's password is the player's **level**.

To reach level n you need a total of [[n * n + 25 * n]] points. Level 1 takes 26 points, and level 2 takes 54. A player without enough points for level 1 is at level 0. The highest possible level is 100 million.

If you try the levels one by one, the last room takes far too long.`,
    hints: [
      'If you ask "is the score enough for level 50 million?", how many levels do you rule out at once?',
      'Up to some level the score is always enough, and after that it never is. Find that border by cutting the range in half.',
      'low = 0, high = 100 million. mid = (low + high + 1) / 2. If the score is enough for mid, low = mid. If not, high = mid - 1. When the two are equal, the answer is low.',
    ],
    ozet: 'You can use the same search to find the lowest speed that gets an arrow over a wall, or the largest font size that fits on the screen.',
  });

  D('oda-magara', {
    testler: HARITA,
    gorev: `The path in the cave splits into branches, and some of the branches join up again. Pick up all the screws and return to **the tile you started on**!

Now you can see the map too. [[map()]] gives you all the tiles, and [["#"]] is a wall. y comes first again: [[map()[y][x]]].`,
    hints: [
      "The path splits in two. You explored the left branch and came back. Is what you did in that branch similar to what you'll do in the whole cave?",
      'Write a function that says "explore everything from here and come back to this tile". Inside it, step onto a neighboring tile and have the function call itself. Keep a record of the tiles you\'ve visited so you don\'t enter one twice.',
      "[[walk()]]: mark the tile, and pick up a screw if there is one. For each of the four directions, if the neighboring tile isn't a wall and hasn't been visited: [[go(direction)]], [[walk()]], [[go(-direction)]].",
    ],
    ozet: "If you write code that generates mazes, you'll walk through the map in this order again.",
  });

  D('oda-kestirme', {
    testler: HARITA,
    gorev: `The doorkeeper asks **how many steps the shortest path** to the door takes. Say it once, then go to the door.

If you say the wrong number, you don't get in.`,
    hints: [
      'The robot has to know the answer before it walks. Can you find the path by looking at the map?',
      'Spread out on the map without walking: first the tiles one step away, then the ones two steps away. For each tile, write down where you came from.',
      'If the tile you take from the queue is [["K"]], follow [[came_from]] back, collect the path in an array and reverse it. Say how many steps it is, then write [[go(tile - position())]] for each tile.',
    ],
    ozet: 'Characters that walk to where you click use either this search or a faster version of it.',
  });

  D('oda-toplayici', {
    testler: HARITA,
    gorev: `Pick up all the screws, then go to the door. The number of screws and their places are different in every room.

[[map()]] doesn't show screws you've already picked up. The code you wrote in the Shortcut room will help you here too. What's the difference between going to a screw and going to the door?`,
    hints: [
      "To find the nearest screw, you don't have to search for a path to each one. Which screw does a spreading search reach first?",
      'Don\'t tell the search where to go, tell it what to look for: [["o"]] or [["K"]]. Have it report whether it found anything too.',
      '[[go_to_nearest(target)]] should walk there and return true if it finds one, and return false if it doesn\'t. While it returns true for [["o"]], pick up the screw. Then call it once for [["K"]].',
    ],
    ozet: 'To write a worker who collects ore, three steps are enough: find the nearest one, go there, repeat.',
  });

  D('oda-gerial', {
    testler: HARITA,
    gorev: `A builder dictated the commands on the floor, but he can't make up his mind. He had [["revert"]] and [["again"]] written in between.

- [["revert"]]: remove the last command.
- [["again"]]: put back the last one you removed.
- Once a new command comes in, the removed ones can't be put back anymore.
- If there's nothing to remove or put back, nothing happens.

Read everything to the end, then carry out the builder's **final version**.`,
    hints: [
      'If [["revert"]] comes after the robot has carried out the command, it\'s too late. Do you have to carry out commands while you read them?',
      'Keep two lists: the commands that count and the ones that were removed. [["revert"]] and [["again"]] take a command from the end of one list and put it at the end of the other.',
      'Add every other command to the list and clear the removed ones. Before you call [[pop_back()]], check whether the list is empty. When there are no more commands, run the list.',
    ],
    ozet: 'You could build the undo button in Sokoban with these same two lists.',
  });

  D('oda-telgraf', {
    testler: HARITA,
    yazi: {
      '"D"': '"E"',
      '"G"': '"S"',
      '"B"': '"W"',
      '"K"': '"N"',
      '2D3K2B': '2E3N2W',
      '10D2G': '10E2S',
      '1G1D1G': '1S1E1S',
    },
    gorev: `The robot has to go to the door and report its path by telegraph. You pay per letter, so keep it short. For example:

~~~
4E3S1E
~~~

This means "4 tiles east, 3 tiles south, 1 tile east". The letters are E for east (right), S for south (down), W for west (left) and N for north (up).

The path never splits, it only has corners. Go to the door and say the telegram once.`,
    hints: [
      'When can you write the number in the telegram? On every step, or when the direction changes?',
      'Count the steps from one corner to the next. At the corner, add the number and the letter: [[str(step) + letter]]. To find the direction, look at the difference between where you were and where you are.',
      "Repeat until you're at the door: if the way ahead is blocked, turn to the open side. Go forward and count until the way ahead is blocked. Get the direction's letter from a dictionary and add it to the telegram. Say it at the very end.",
    ],
    ozet: 'You need this when you make game replays smaller. You write "right for 60 frames", not "right" 60 times.',
  });

  D('oda-kurye', {
    testler: HARITA,
    gorev: `There's a hall without walls, with a few screws and a door. **How many steps is the shortest path** that picks up every screw and ends at the door? Say it first, then walk that path.

Always going to the nearest screw gives the wrong answer, even in the first room. Try it with your finger to see why.

You can pass over the door. There are four screws at most.`,
    hints: [
      'In how many different orders can you pick up three screws? Can the computer try them all?',
      'Try every screw as the "first stop". Once you pick one, you have the same question again, with one screw fewer.',
      '[[best(place, remaining, door)]]: if [[remaining]] is empty, return [door]. If not, for each h, join [h] with the best way to do the rest, and return the shortest total. Then say how many steps it is and walk to the stops in order.',
    ],
    ozet: "In a delivery game, the number of paths to try explodes as you add stops. That's when games settle for a path that's good enough.",
  });

  D('oda-rekor', {
    testler: HARITA,
    gorev: `This is the scoring code of a rhythm game. The tiles have points on them, and an empty tile breaks the combo. At the end the robot says the **highest combo total**.

A player wrote: "I got the combo of my life and didn't miss once all the way to the finish line. The record didn't change! My brother broke the record with a low score somewhere in the middle."

There's one mistake in the code. Don't rewrite it. Find the mistake and fix only that part.`,
    hints: [
      "One combo ended at the finish line, the other in the middle. What's the difference as far as the code is concerned?",
      '[[best_combo]] changes in only one place. When does the code get there?',
      "There's no empty tile after the last combo, so the code never ends it. After the loop, call [[_end_combo()]] before you say the answer.",
    ],
    ozet: 'If the reward for the last wave never arrives, this bug is usually the reason.',
  });

  D('oda-uzunsalon', {
    testler: HARITA,
    gorev: `This is pathfinding code. The robot should take the shortest path to the door.

The people testing the game wrote: "It's flawless on the test map. On the new maps the robot walks into walls, and on the wide map it doesn't move at all. The algorithm is from the internet, so we trust it."

There's one mistake in the code. Before you read all of it, think: how is the test map different from the others?`,
    hints: [
      'Imagine folding the test map from corner to corner, along the line from the top left to the bottom right. Are the two halves the same? Is that true for the other maps?',
      'The code reads the tiles of the map in only two places. In what order are x and y written there?',
      'In [[_is_free]], the row comes first, then the column: [[_grid[cell.y][cell.x]]].',
    ],
    ozet: 'You see this bug a lot in games with maps. Always test pathfinding on a map whose width and height are different.',
  });

  D('oda-kayitnoktasi', {
    testler: HARITA,
    gorev: `The numbers on the tiles are coins you collect. [["save"]] is a checkpoint, and [["dead"]] means the player died. When players die, they go back to the coins they had at the last save, or to no coins if they never saved. The door's password is the **total value of the coins** they end up with.

Two players wrote:

- "When I die I go back to the checkpoint, but I keep the coins I collected after it. Free money, don't tell anyone!"
- "That never happens to me. But I always die right after I save."

There's one mistake in the code. Find it and fix it.`,
    hints: [
      'When you collect another coin after saving, does the saved list change too? Print both on every tile.',
      'Two variables may be pointing at the same array. Does the checkpoint have a list of its own?',
      'Make a copy inside [[store]]: [[_coins = coins.duplicate()]].',
    ],
    ozet: "If a save isn't a copy, it keeps changing while the game goes on.",
  });
})(typeof window !== 'undefined' ? window : globalThis);
