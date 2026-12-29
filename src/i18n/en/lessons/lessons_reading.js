/* lessons_reading.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;

  D('stil', {
    b: {
      s: "You're reading a friend's health code. The character has 10 health and takes 50 damage twice in a row. The death music is connected to the [[died]] signal. How many times does the music start?",
      o: ['Twice', 'Once', 'It never starts'],
      n: [
        "The character only dies once, but the code doesn't remember that. On the second hit, health ends up at 0 again.",
        '10 - 50 is below zero, and [[maxi]] turns it into 0. The condition is true, so the signal goes out.',
      ],
      a: "The first hit brought health to 0. The second one brought it to 0 again, and the signal was emitted a second time. When you read someone else's code, always ask: what happens if this gets called twice? The file in this lesson prevents it with a single line. Look for it as you read.",
    },
    k: `Most GDScript files are laid out in the same order. Once you know that order, you can find things quickly even in a 300-line file.

From top to bottom, it goes like this:

~~~
class_name, extends
## doc comment    what is this file for?
signal ...        what does it announce?
enum, const
@export var ...   what can you set in the editor?
var health        what can others read?
var _private      only for this file
@onready var ...
_ready, _process ...
functions called from outside
functions that start with _
~~~

### Read the file three times
- **Give the first pass 30 seconds.** Only look at [[class_name]], the doc comment, the signals, the [[@export]] lines and the function names. What is this file for?
- **On the second pass, follow one event.** Say someone calls [[take_damage(10)]]. What happens, in order? Which line changes the health, and when does the signal go out?
- **On the third pass, ask about unusual cases.** What if health is 0? What if the character is dead? What if the same function is called twice?

### What names tell you
- Names that start with [[is_]], [[has_]] or [[can_]] give you [[true]] or [[false]].
- Functions that start with [[_on_]] are usually connected to a signal.
- Names in the past tense, like [[died]] and [[health_changed]], are signals.
- Other files leave names that start with an underscore alone.
- Files, variables and functions are written in [[snake_case]], classes in [[PascalCase]] and constants in [[CONSTANT_CASE]].

### Setters

~~~
var ammo: int = 6:
    set = set_ammo
~~~
Written this way, [[set_ammo]] runs every time [[ammo]] is given a value. Even [[ammo -= 1]] goes through it. When you see [[set =]] in a file, always read that function, because that's where you'll find what happens when the value changes. The 6 at the start doesn't go through the setter.

### What's next?
Read the file below this way, answer the questions, then add a shield to it. Watch the health signal when you do. The health bar needs to hear about the health that was really lost, without the damage the shield stopped.`,
    gorev: `Your friends want you to add a **shield**. Follow the file's layout and naming style:

- [[@export var max_shield: int = 0]] and [[var shield: int = 0]]. Fill the shield in [[_ready()]].
- [[signal shield_broken]].
- [[take_damage]]: damage comes off the shield first, and whatever is **left over** goes to health. If this hit brings the shield to 0, emit [[shield_broken]].
- Everything that worked before should stay the same (i-frames, return value, signals).`,
    hints: [
      'Put each thing where it belongs: the signal with the other signals, the export with the other exports.',
      'The shield absorbs [[mini(shield, amount)]]. What gets through to health is [[amount - absorbed]].',
      'Write a small function: [[func _absorb(amount: int) -> int]] returns the damage that reaches health. Then only one line of [[take_damage]] changes: [[health -= _absorb(amount)]].',
    ],
    testler: {
      'Eski davranış: i-frame': 'Old behavior: i-frames',
      "Eski davranış: signal'ler": 'Old behavior: signals',
      'Kalkan bitmeden shield_broken gitmiyor': "shield_broken isn't emitted while there's shield left",
      'Kalkan hasarı emer': 'The shield absorbs damage',
      'Artan hasar cana geçer': 'Leftover damage goes to health',
      'shield_broken bir kez': 'shield_broken only once',
      '_ready kalkanı doldurur': '_ready fills the shield',
      '30 can gidince 30 can geri alınabilir': 'Losing 30 health makes 30 recoverable',
      'Düşmana vurunca can geri gelir': 'Hitting an enemy gives health back',
      'Güçlü vuruş kaybettiğinden fazlasını vermez': "A strong hit doesn't give back more than you lost",
      'Vurulmadan önce düşmana vurmak can vermez': "Hitting an enemy before you're hurt gives nothing",
      'Kalkanın tuttuğu hasar sayılmaz': "Damage absorbed by the shield doesn't count",
      'Hepsini kalkan tuttuysa pay 0 olur': 'If the shield absorbs it all, recoverable is 0',
      'Yeni vuruş eski payı siler': 'A new hit replaces the old amount',
      'Süre dolmadan can geri alınır': 'Health can be won back before time runs out',
      '3 saniye sonra geri alınamaz': "After 3 seconds it's gone",
      'Yeni vuruş süreyi baştan başlatır': 'A new hit restarts the timer',
      'I-frame sırasındaki vuruş sayıyı ve süreyi değiştirmez':
        'A hit during i-frames changes neither the amount nor the timer',
      'Ölü oyuncu dirilmez': "A dead player doesn't come back",
      'Can geri gelince signal gider': 'Winning health back emits the signal',
      '40 xp yetmez': "40 xp isn't enough",
      '230 xp iki seviye': '230 xp is two levels',
      'Sadece bir anahtar gider': 'Only one key is removed',
      'Olmayan eşya': "An item that isn't there",
    },
    ozet: "You'll find a HealthComponent much like this one in many Godot projects.",
    c: [
      [
        "`health -= 3` calls the setter, and so does the next line, so you get two lines. The 5 at the start doesn't go through the setter.",
        [
          'The `maxi` in the setter keeps health from going below 0.',
          'The setter doesn\'t run for the starting value, so "set 5" isn\'t printed.',
        ],
      ],
      [
        "The first hit kills the player, and the second one is turned away by the `is_dead()` check. Nothing in this code limits health, so it stays at -2. That's worth noticing as you read, too.",
        [
          "The player was already dead when the second hit came, so health didn't drop again.",
          'Health was 10 at the first hit. The player was alive, so the hit counted.',
          "To get 0 you'd need a limit like `maxi` or `clampi`, and this code has none.",
        ],
      ],
      [
        'The first shot starts the cooldown. The second comes right after it, so `can_shoot()` gives false and no bullet is used.',
        [
          'No time passed between the two shots. `_cooldown` is still 0.5.',
          'On the first shot there was ammo and the cooldown was 0. That shot went off.',
          'One bullet was used. Going below zero would take three shots that all count.',
        ],
      ],
    ],
    hg: [
      "There's a key in the bag and no sword. The code should give the right answer for both, but it gives an error.",
      'Your health went down from 50 to 30. The screen shows it going up from 30 to 50.',
      "The character's speed should be 250. You set it, but it's still 100.",
    ],
    h: [
      [
        '`has_item` should give true or false. What does `find` give?',
        "`find` tells you the position of the item: 0 if it's first in the list, -1 if it isn't there. Used as a bool, that would come out backwards, because 0 counts as false and -1 as true. `has` gives you true or false directly.",
      ],
      [
        "Which value comes first in the signal's definition? Compare it with the order they're sent in.",
        "The signal expects the old health first, then the new one. Godot doesn't complain if you swap them, but the health bar would fill up when you take damage.",
      ],
      [
        'How many things are called `speed` inside `setup`?',
        'When a parameter has the same name as the variable, `speed` means the parameter, so the line sets it to itself. `self.speed` means the variable. Naming the parameter `p_speed` works too.',
      ],
    ],
    g: [
      [
        'The health bar needs two small functions. `is_full_health` should return `true` when health is completely full. `health_ratio` should say how much of the health is left: 1 out of 4 gives 0.25. If `maximum` is 0, return 0.0.',
        'Dividing two ints drops the decimals, so 1 / 4 is 0. Turn one of them into a float before you divide.',
      ],
      [
        'The character should level up from xp. In `add_xp`, every 100 xp is one level: `xp` goes down by 100, `level` goes up by 1, and `leveled_up` is emitted with the new level. You can gain several levels at once. For example, 230 xp is two levels, with 30 xp left.',
        'How many times do you need to check when 230 xp comes in? `if` only looks once.',
      ],
      [
        "If the item is in the bag, `remove_item` should take one out and return `true`. If it isn't, return `false` and leave the bag alone. With two keys in the bag, one should remain.",
        'On an array, `has` checks whether an item is there, and `erase` removes the first one it finds.',
      ],
    ],
    sorular: [
      [
        'Someone called [[take_damage(10)]] and health went from 100 to 90. Which line emits the [[health_changed]] signal?',
        ['The emit inside set_health', 'The line health -= amount in take_damage itself', 'The maxf in _process'],
        '[[health -= amount]] triggers the setter, [[set_health]], and the signal is emitted there. Keep in mind that there may be a setter behind any assignment.',
      ],
      [
        'Why does [[_invulnerable_for]] start with an underscore?',
        [
          "It's an inner detail that other files shouldn't touch",
          "Because it's a float",
          "Godot requires it because it isn't an @export",
        ],
        "Godot doesn't enforce this. It's an agreement between programmers. To check from outside, there's [[is_invulnerable()]].",
      ],
      [
        'What happens if you call [[heal(50)]] on a dead character?',
        ['Nothing', 'Health becomes 50 and it comes back to life', 'died is emitted again'],
        "[[heal]] starts with an early return: if you're dead, leave.",
      ],
      [
        'Why does [[take_damage]] return a bool?',
        [
          'So the caller knows whether the hit landed',
          'To say whether the character died',
          'Because the setter needs it',
        ],
        'A bullet can ask "did the hit land?" and use the answer to play a sound or remove itself.',
      ],
    ],
    zor: {
      title: 'Win your health back',
      gorev: `Players always back away when they get hit. A new rule should get them to fight back: you can win back the health you just lost by hitting an enemy right away.

- [[var recoverable: int = 0]] holds the health you can win back. When a hit lands, set it to the health lost in that hit. Anything left from the previous hit is gone.
- Damage absorbed by the shield doesn't count. If the shield absorbed all of it, [[recoverable]] is 0.
- [[land_hit(damage: int)]] is called when the player hits an enemy. Health goes up by [[damage]], but by no more than [[recoverable]]. Take the health you win back off [[recoverable]].
- **3 seconds** after the last hit, [[recoverable]] becomes 0.
- A hit that comes during i-frames changes neither the amount nor the timer.
- A dead player can't come back to life this way.
- [[health_changed]] is still emitted whenever health changes.`,
      hints: [
        'In [[take_damage]], how can you tell how much health was really lost? The shield gets in the way.',
        'The file already has an example of a timer: [[_invulnerable_for]]. Look at where it gets filled and where it counts down.',
        'When health is 0, there may still be some recoverable health left. What happens if [[land_hit]] is called at that moment?',
      ],
      ozet: "In Bloodborne, you win back part of the health you lost by striking back right away. The rule nudges players to attack when they'd normally back off.",
    },
  });

  D('envanter', {
    b: {
      s: 'In your bag, slot 1 is empty and slot 5 has 3 potions. A slot holds 5 potions. The code goes through the slots from first to last and puts the potion in the first place it fits. Where does a new potion go?',
      o: ['Into slot 1, all alone', 'Into slot 5, with the others', 'Nowhere, the bag looks full'],
      n: [
        "That's what the player would want. But the code finds slot 1 empty before it ever gets to slot 5.",
        'Slot 1 is empty, and slot 5 has room for two more potions.',
      ],
      a: "The empty slot came first, so the potion went there. Keep going like this and your bag fills up with potions in ones and twos. The [[add]] you're about to read solves it with two loops. As you read, work out what each loop does.",
    },
    k: `In this lesson you'll read an inventory module. It's very close to the code you'll see in real games. The bag has a fixed number of slots. Each slot is either empty, which means [[null]], or holds a stack of items.

### New things you'll see
- [[StringName]]: a kind of text that's fast to compare. It's used for item ids and written like [[&"potion"]].
- [[p_item]]: the parameter has [[p_]] in front so it doesn't get mixed up with the class's own [[item]] variable.
- [[##]]: a doc comment. It explains what the function does, and the editor shows it when you hover over the function.

There's also a way to choose between two values on one line:

~~~
var text = "full" if count > 0 else "empty"
~~~
If the condition between [[if]] and [[else]] is true, you get the value on the left. If not, you get the one on the right.

### Why does add use two loops?
The first loop tops up stacks that aren't full yet. The second starts new stacks in empty slots. With a single loop, potions could spread into empty slots while there are still half-full stacks.

### What does the returned number mean?
[[add]] returns how many items did not fit, and that's easy to mistake for how many were added. Only the doc comment above it tells you this. When you're not sure what a function returns, look there first.

### Work it out by hand
Say [[max_stack]] is 5 and you add 7 potions to two empty slots:

- The first loop finds no stack to top up.
- The second loop puts 5 in the first slot, and [[amount]] becomes 2.
- Then it puts 2 in the second slot, and [[amount]] becomes 0.
- Everything fit, so [[add]] returns 0.

Now add 4 more potions to the same bag. What is [[amount]] after each line, and what does [[add]] return? Also note which slots emit [[slot_changed]]. It'll help with the first job below.`,
    gorev: `Three jobs came in for the inventory:

- **Bug:** "When I pick up a potion, the full slots flash too!" The menu flashes a slot whenever it hears [[slot_changed]]. Don't emit the signal for a slot that didn't change.
- **Request:** [[remove(item, amount)]]. If the player has enough, take that many away and return [[true]]. If not, touch no slot at all and return [[false]]. Start from the **last** slot, set emptied slots to [[null]], and emit the signal for every slot that changes. If no amount is given, use 1.
- **Request:** [[swap(from, to)]]. The player should be able to swap two slots, and one of them may be empty. Emit the signal for both.

If the file already has something that does a calculation, don't write it again.`,
    hints: [
      'What does [[moved]] come out as when the stack is full? As for [[remove]], it needs to know how many there are first. Is there a function in the file that tells you?',
      'Make the first loop skip full stacks. [[remove]] should use [[count_of]] to check whether there are enough. Then go through the slots from last to first and take what you can.',
      'To go from last to first, [[range]] can count backwards. If a stack drops to 0, empty the slot. When you swap two slots, keep one of them in a temporary variable.',
    ],
    testler: {
      'Hepsini çıkarabiliyor': 'Can remove all of them',
      'Ekleme çalışmayı sürdürüyor': 'Adding still works',
      'Dolu yığın için signal yok': 'No signal for a full stack',
      'Sondan eksiltir': 'Removes from the end',
      'Yetmiyorsa dokunmaz': "Touches nothing if there aren't enough",
      'swap boş yuvayla da çalışır': 'swap works with an empty slot too',
      'Boş yuvaya bölünür': 'Splits into an empty slot',
      'Bölünen iki yığın birbirine bağlı kalmaz': "The two halves aren't tied together",
      'Aynı eşyanın üstüne sığdığı kadar eklenir': 'Adds as many as fit onto the same item',
      'Birleşince boşalan yuva null olur': 'A slot emptied by merging becomes null',
      'Fazla istenirse yuvadakilerin hepsi gider': 'Asking for too many moves everything in the slot',
      'Başka eşyanın üstüne taşınmaz': "Doesn't move onto a different item",
      'Kendi üstüne ve boş yuvadan taşıma bir şey yapmaz': 'Moving onto itself or from an empty slot does nothing',
      'Dolu yığının üstüne eklenmez, signal gitmez': "Doesn't add to a full stack or emit a signal",
      'İki yuva için birer signal gider': 'One signal for each of the two slots',
    },
    ozet: 'Chest and shop screens can use the same inventory code.',
    yazi: { 'hata': 'error' },
    c: [
      [
        "`and` looks at its left side first. It sees null and stops, so `stack.count` is never read and there's no error.",
        [
          "Reading `null.count` would be an error. But when the left side fails, `and` doesn't look at the right.",
          "1 is only the number it's compared with. The value returned is `stack.count`, which is 3.",
        ],
      ],
      [
        'The first slot has room for 1 and the second for 5. The 2 that comes back is the number of potions left on the ground.',
        [
          "6 is how many potions went into the bag. The function returns the `amount` that's left.",
          "A slot holds 5 at most. `mini` won't put 7 in the second one.",
          'There was room for one in the first slot and five in the second.',
        ],
      ],
      [
        "`resize(4)` opens four empty slots, all null. The bag's size stays fixed, and you check for null to see whether a slot is taken.",
        [
          "`size` counts every slot, including the empty ones. The sword isn't in slot 0 either.",
          'An empty slot holds null, not 0.',
          "`resize` opened four slots at the start. Putting the sword in slot 1 doesn't make the bag shorter.",
        ],
      ],
    ],
    hg: [
      'If the bag has no free slot, the code should give -1. The bag is full, but it says slot 0 is free.',
      'A slot should hold 10 potions at most. Adding 6 to a stack of 7 made it 13.',
      'Only the middle one of three slots is filled, with 3 potions. The total should be 3, but the code gives an error.',
    ],
    h: [
      [
        "There's no empty slot in the bag. Which slot does 0 point to for the code that called this?",
        'Returning 0 when nothing is empty means "the first slot is empty", and the item there gets overwritten. -1 is the usual way to say "not found".',
      ],
      [
        'There are already 7 items in the slot. How many more can fit?',
        'The code worked out what fits without counting the 7 items already there. The free space is 10 - 7 = 3.',
      ],
      [
        "The loop stops at the first slot. What's in it?",
        'An empty slot is null, so there\'s no "count" to read, and the game stops at the first one. Check whether the slot is taken first.',
      ],
    ],
    g: [
      [
        'The items you pick up should be split into stacks. `split` should divide the count into stacks of at most `max_stack`. For 12 items and stacks of 5, the result is `[5, 5, 2]`. With no items, return an empty array.',
        'Take off one stack at a time and subtract it from the count. The last stack may be smaller.',
      ],
      [
        "How many more of this item can the bag hold? `free_space` should find the total free space. In `slots`, empty slots are `null` and the others are the number of items in them. A slot holds up to `cap` items. They're all the same item.",
        'An empty slot has room for `cap`. How much is left in a slot with 3 items?',
      ],
      [
        'The player pressed "Tidy bag". `compact` should move the filled slots to the front without changing their order, and the rest should be `null`. The number of slots stays the same.',
        'First collect the filled ones in a separate array. Then bring that array back to the old size. `resize` makes the new slots `null`.',
      ],
    ],
    sorular: [
      [
        'max_stack is 5, there are 2 slots and the inventory is empty. What does [[add(potion, 12)]] return?',
        ['2', '10', '12'],
        "The two slots take 5 + 5, and 2 are left out. The number you get back is how many **didn't fit**.",
      ],
      [
        'What happens when the first loop comes across a full stack ([[space_left()]] is 0)?',
        ['moved is 0, but slot_changed is still emitted', 'The loop ends', 'A new slot opens'],
        "A small flaw: the signal goes out even though nothing changed. You'll fix it in a moment.",
      ],
      [
        'What does [[_slots[i] == null]] tell you?',
        ['The slot is empty', 'The array has ended', 'The item was deleted'],
        '[[resize]] fills the array with [[null]]. The doc comment at the top of the class says so too.',
      ],
    ],
    zor: {
      title: 'Split, move, merge',
      gorev: `The player has 40 arrows and wants to put 10 of them in another slot. But [[swap]] moves the whole stack.

Write [[move(from: int, to: int, amount: int) -> int]]. It should move items from slot [[from]] to slot [[to]] and return how many it moved.

- If [[to]] is empty, start a new stack there.
- If [[to]] has the same item, add to it. The stack can't go over [[max_stack]], and whatever doesn't fit stays where it is.
- If [[to]] has a different item, move nothing.
- If [[amount]] is more than what's in the slot, move everything in it.
- If [[from]] is empty or both slots are the same, nothing happens.
- A slot that ends up empty becomes [[null]].
- Emit [[slot_changed]] once for each of the two slots that changed. If nothing moved, emit no signal and return 0.`,
      hints: [
        'Work out how many will move first, and touch the items after that. Three things limit that number.',
        "What you do when [[to]] is empty is different from when it's taken. The [[from]] side is the same in both cases.",
        'Say both slots point to the same [[ItemStack]] object after a split. If you drink a potion from one, what happens to the other?',
      ],
      ozet: 'In Minecraft, right-clicking a stack in a chest picks up half of it and leaves the rest. Drop it on the same item and the two stacks merge.',
    },
  });

  D('fsm', {
    b: {
      s: 'The same Dash object is used for the whole game. The first dash feels great. The second one ends as soon as it starts. Why?',
      o: [
        '[[left]] was filled once and never again',
        '[[delta]] is bigger on the second dash',
        'The Dash object is deleted after the first dash',
      ],
      n: [
        "[[delta]] is the length of a frame. It doesn't depend on which dash this is.",
        "If the object were deleted, you'd get an error. Here the same object is used again, with the old number still in it.",
      ],
      a: '[[left := 0.2]] only runs once, when the object is made. The first dash used it up, so there was no time left for the second. Anything that has to be refilled every time goes in [[enter()]].',
    },
    k: `The State pattern puts each state of a state machine in its own class. You wrote a state machine with [[enum]] and [[match]] before. As states pile up, that [[match]] can grow to hundreds of lines. That's why, in bigger projects, each state gets its own class or its own node.

Here's a sneaking state, where the character walks slowly:

~~~
class SneakState extends State:
    func enter() -> void:
        player.speed = 80.0

    func exit() -> void:
        player.speed = 200.0

    func update(_delta: float) -> String:
        if player.input_dir == 0.0:
            return "Idle"
        player.velocity.x = (
            player.input_dir * player.speed)
        return ""
~~~
- [[enter]] runs once when you go into the state and sets things up. Here it lowers the speed.
- [[update]] runs every frame while you're in the state. It returns the name of the state to switch to, and an empty string means "stay here".
- [[exit]] runs once when you leave the state and undoes what [[enter]] changed.

### What to look for in the code
- **What do all states have in common?** The [[State]] class has three empty functions. Each state fills in the ones it needs.
- **Who makes the switch?** A state only names the state it wants to go to. [[tick]], inside [[Player]], does the switching.
- **Where is the data kept?** What everyone uses is in [[player]]. What belongs to a single state, like the time left, stays inside that state.

The underscore in [[_delta]] says "I'm not using this parameter here", so Godot doesn't warn you.

[[tick()]] is there to make testing easy. In a real game, [[_physics_process]] would call it.

### Adding a new state
For a new behavior, you add a new class and leave the insides of the old states alone. This is called the open/closed principle.

### A common mistake
The state objects are made once at the start and used again for the whole game. That's why the starting value you give a timer inside the class doesn't come back the second time you enter. Try your new state at least twice in a row. Do both last the same time?`,
    gorev: `Players want a dash. The game will set [[wants_dash = true]], and you write the rest.

- The dash goes 600 pixels per second in the direction the character last faced. If it has never walked, it faces right.
- It lasts 0.2 seconds. When it ends, switch to [["Run"]] if a direction key is held, or to [["Idle"]] if not. Set [[velocity.x]] to 0 on the way out.
- Pressing again during a dash does nothing, and it isn't saved for later either. After [[tick()]], [[wants_dash]] is always [[false]].
- The second and third dash last as long as the first.
- The frame the dash starts on counts toward the 0.2 seconds.

Name the state [["Dash"]]. Running and standing still should work as before, and you don't need to touch [[IdleState]] or [[RunState]].`,
    hints: [
      'There are three pieces of data: the time left, the last direction faced and the dash request. Which one does only Dash need?',
      'Write a new state class. On the way in it fills the timer and sets the speed, on the way out it sets the speed to 0, and [[update]] counts the timer down. [[tick()]] should look at the direction first, then the dash request, then call [[update]] as before.',
      "Reset the dash request at the end of every [[tick]], even if it wasn't used. When the dash ends, check whether the player is still holding a direction.",
    ],
    testler: {
      'Koşma eskisi gibi': 'Running works as before',
      'Dash başlar': 'The dash starts',
      'Son bakılan yöne': 'Goes in the last direction faced',
      '0.2 saniye sonra biter': 'Ends after 0.2 seconds',
      'Dash sırasında yenisi başlamaz, sonra yeniden atılabilir':
        'No new dash during a dash, but you can dash again after',
      'Dash çıkışında hız sıfırlanır': 'Speed goes to 0 when the dash ends',
      'Basınca vuruş başlar': 'Pressing starts a hit',
      'Yeniden basılmazsa tek vuruşta biter': 'Without another press it ends after one hit',
      'Yön tuşu basılıysa Run durumuna geçer': 'Switches to Run if a direction key is held',
      'Vururken basınca sıradaki başlar ve o da 0.3 saniye sürer':
        'Pressing during a hit starts the next one, which also lasts 0.3 seconds',
      'Erken basılan da akılda kalır': 'An early press is remembered too',
      'Bir vuruşta iki kez basmak tek vuruş ekler': 'Pressing twice during a hit adds only one hit',
      'Üçüncü vuruştan sonra kombo biter': 'The combo ends after the third hit',
      "Bitince yeni kombo 1'den başlar": 'After it ends, a new combo starts at 1',
      'Dash vuruşu keser': 'A dash cuts off the hit',
      'Dash ile kesilen kombonun isteği sonraya kalmaz': "A press from a combo cut off by a dash isn't saved for later",
      'Dash sırasında basılan vuruş boşa gider': 'An attack pressed during a dash is lost',
      'Tablo ile geçiş': 'Switching with the table',
      'Zıplar ve havada kalır': 'Jumps and stays in the air',
      'Yere değince biter': 'Ends on touching the ground',
      'Önceki durum saklanır': 'The previous state is saved',
      'Aynı duruma geçiş sayılmaz': "Switching to the same state doesn't count",
    },
    ozet: "In open source games, you'll often see this enter, exit, update trio in player and boss code.",
    c: [
      [
        "Jump has its own `enter`, but it also calls the parent's with `super()`. Fall never wrote one, so the parent's runs.",
        [
          'The `super()` line runs the parent\'s `enter` before "jump" is printed.',
          'Fall looks empty, but it inherits `enter` from State.',
        ],
      ],
      [
        "On the first switch there's no state to leave. On the second, the old state's `exit()` runs first, then the new one's `enter()`.",
        [
          '`change_state` calls `exit()` first, then `enter()`. This has them the wrong way around.',
          "`current` is empty at the start, so `exit()` isn't called on the first switch.",
          'The second switch leaves the "idle" state, and that prints a line too.',
        ],
      ],
      [
        'An empty string means "stay where you are". The state only changes when the character touches the ground.',
        [
          'On the third round `on_floor` is true, so it returns "Idle".',
          'On the second round the character is still in the air, so it returned an empty string.',
          'The character starts in the jump state and is in the air for the first two rounds.',
        ],
      ],
    ],
    hg: [
      'A dash should last 0.2 seconds. The second one ends as soon as it starts.',
      'Running doubles the speed, and it should go back to 150 after. The character stays faster than before.',
      "Pressing the key should make the character run at 200. The code can't find the speed and gives an error.",
    ],
    h: [
      [
        'What is `left` when the first dash ends? Does the second `enter()` change it?',
        "The same object is used again. If `left` isn't set back to 0.2 on the way in, the second dash ends right away.",
      ],
      [
        'The speed starts at 150. What is it after `enter`, and after `exit`?',
        "`enter` doubled the speed, but `exit` subtracted 100. At a speed of 100 both give the same result, so you wouldn't notice the bug. `exit` should do the exact opposite of what `enter` did.",
      ],
      [
        'Which string does `update` return? Compare it with the keys in the dictionary, letter by letter.',
        'The dictionary has "Run", not "run". When state names are strings, one letter can stop the game. That\'s why some people keep the names in a `const`.',
      ],
    ],
    g: [
      [
        'Write a `Machine` that uses a table for its transitions. `add(key, next)` adds a state and its table, for example `add("closed", {"open": "opened"})`. The first state you add becomes `current`. If the current state\'s table has the event, `fire(event)` goes to that state and returns `true`. If not, the state doesn\'t change and it returns `false`.',
        'Keep all the tables in one dictionary, by state name. `fire` first looks at the table of the `current` state.',
      ],
      [
        'Write the `JumpState` class. `enter()` should set the player\'s `velocity_y` to -400.0. `update()` should return `"Idle"` if the player is on the ground, meaning `on_floor` is true, and `""` in the air.',
        'Both work with values inside `player`. Rewrite the two functions from the `State` class under the same names.',
      ],
      [
        '`change_state` should count transitions. If the character is already in that state, do nothing. Otherwise save the old state in `previous`, change `state_name` and add 1 to `changes`.',
        'Once `state_name` changes, the old name is gone. Which one do you need to write first?',
      ],
    ],
    sorular: [
      [
        'In what order do the functions run when the game starts?',
        [
          '_init → change_state("Idle") → IdleState.enter()',
          '_init → IdleState.exit() → IdleState.enter()',
          'tick → change_state → enter',
        ],
        '[[state_name]] is empty at the start, so the first [[exit]] is skipped.',
      ],
      [
        'On the frame that switches from Idle to Run, what is [[velocity.x]]?',
        ['Still 0, the speed is only set on the next tick', 'speed, right away', 'null'],
        "The Run state's [[update]] didn't run on that frame. A one-frame delay does no harm here. If you don't want it, set the speed in [[enter]] too.",
      ],
      [
        'When you add a new state, which existing code do you have to change?',
        [
          'Only _init (the line that adds it) and the states that switch to it',
          'change_state and tick',
          'The State class',
        ],
        "[[tick]] and [[change_state]] don't know what the states are, so you never touch them.",
      ],
    ],
    zor: {
      title: 'Three-hit combo',
      gorev: `The character is getting a sword. A single swing is boring, so pressing repeatedly should give a three-hit combo. The game will set [[wants_attack = true]].

- Name the new state [[Attack]]. Each hit lasts **0.3 seconds**, and the frame it starts on counts. [[velocity.x]] is 0 while attacking.
- [[var combo_step: int = 0]] holds which hit you're on: 1, 2 or 3. In any state other than [[Attack]], it's 0.
- If attack is pressed again during a hit, remember it and start the next hit when this one ends. However many times it's pressed during one hit, only one hit is added.
- If it wasn't pressed, or the third hit is over, switch to [[Run]] if a direction key is held, or to [[Idle]] if not.
- A dash cuts off the attack. If both are pressed at once, the dash wins.
- An attack pressed during a dash does nothing, and it isn't saved for later either.
- After [[tick()]], [[wants_attack]] is always [[false]].`,
      hints: [
        "A press does a different job in two places: standing still, it starts a hit, and during a hit it sets up the next one. [[tick]] knows which state you're in.",
        'When a hit ends, check three things: is another hit waiting, which hit are you on, and is a direction key held?',
        "If a dash cuts the combo short, what does [[combo_step]] stay at? There's a function that runs every time you leave a state.",
      ],
      ozet: 'In action games, the next hit comes out even if you press a little early. The game remembers your press until the current hit ends.',
    },
  });

  D('ayikla', {
    yazi: {
      '"Can"': '"Max"',
      'Can - ': 'Max - ',
      '"Ela"': '"Eve"',
      'hata': 'error',
      '# önce tahmin et, sonra yazana bak': '# guess first, then look at what it prints',
    },
    b: {
      s: "The game stopped. Godot says it tried to reach the [[text]] property, but on [[null]]. The place is [[hud.gd]], line 14, and it got there from [[level.gd]], line 40. What's empty?",
      o: [
        '[[$Bar/Coins]], no such node was found',
        '[[coins]], no number was ever put in it',
        '[[hud]], it was empty on line 40',
      ],
      n: [
        '[[coins]] is to the right of the equals sign. The message is about the thing whose [[text]] it tried to reach.',
        'If [[hud]] were empty, the game would have stopped on line 40 and never reached line 14.',
      ],
      a: "The message says that whatever is to the left of the dot is empty, and that's [[$Bar/Coins]]. If [[hud]] were empty, the game would have stopped on line 40. Most likely the node was renamed or moved.",
    },
    k: `An error message tells you what went wrong, on which line, and how the game got there. When you're hunting a bug, read it first.

~~~
Invalid access to property or key 'text'
on a base object of type 'null instance'.
   at: update_ui (res://hud.gd:14)
   at: _on_coin_taken (res://level.gd:40)
~~~
The first sentence says what Godot was trying to do: it wanted to reach the [[text]] property and found [[null]] instead. The lines below show the place. The game stopped on line 14 of [[hud.gd]], and it got there from line 40 of [[level.gd]].

Go to line 14 first and look at what's to the left of [[.text]]. That's the empty thing. If nothing looks wrong there, move on to line 40, which called it.

### Messages you'll see often
- **null instance:** The node's path may be wrong, [[@onready]] may be missing, or an [[@export]] may have been left empty.
- **Nonexistent function 'x' in base 'y':** The object isn't the type you think it is, or the function's name is wrong.
- **previously freed:** The node was deleted. You can check whether it's still there with [[is_instance_valid]].
- **Out of bounds get index '3':** The array isn't that long. [[size()]] and [[size() - 1]] may have been mixed up.
- **Invalid operands 'String' and 'int':** The code tried to add text and a number, and [[str()]] is missing.

### When the message isn't enough
- **Make it happen again.** Find the shortest way to trigger the bug every time.
- **Guess, then look.** Say "health should be 30 here". Then print it, or put a breakpoint (F9) on the line.
- **Write down what you're sure of.** [[assert(health >= 0)]] stops the game on that exact line when the condition is false. It only runs while you're developing and gets skipped in the released game, so don't put one of the game's rules inside [[assert]].
- **Cut it in half.** If the value is right at the start and wrong at the end, check the middle. That tells you which half the bug is in.
- **Change one thing at a time.** Otherwise you won't know what fixed it.

These steps also work for bugs that give no message at all. There, your clue is the result that isn't what you expected.

### A common mistake
Writing [[if x != null]] to silence a message usually just hides the bug. Find out why it's [[null]] first. After the fix, do the same thing in the game again and check that the message is really gone.`,
    gorev: `The score table below has **five** bugs. Read the messages and fix them one by one. Two of them give no message, so you'll find those from the wrong result. The code should work like this:

- [[add(player_name, points)]]: adds a score. If the player is already there, only replace it when the new one is **higher**.
- [[top(n)]]: returns n names, starting from the highest score. n can be larger than the number of players.
- [[average()]]: the average, with decimals. If the table is empty, 0.0.
- [[line(rank)]]: a string like [["1. Ada - 30"]]. Ranks start at 1.`,
    hints: [
      "Run the first test and read the message. Which line is it? What's to the left of the dot or the square bracket? Run it again after every fix.",
      "Try these one at a time: a player who isn't in the table, the top 99 of a table with three people, the average of an empty table, the average of 1 and 2, and the person in first place.",
      "For a player who isn't in the table, [[get]] can take a fallback value. Ranks start at 1, but arrays start at 0. Watch the division in the average.",
    ],
    testler: {
      'add ilk kez çağrılınca çökmez': "add doesn't crash on the first call",
      'Düşük skor eskisini ezmez': "A lower score doesn't replace the old one",
      'top taşmaz': "top doesn't go out of bounds",
      'Küsuratlı ortalama': 'Average with decimals',
      "Sıra 1'den başlar": 'Ranks start at 1',
      'Önceki en iyi skor geri gelir': 'The previous best score comes back',
      'Sonradan yapılan düşük skorlar da sayılır': 'Lower scores made later count too',
      'Düşük bir skoru silmek en iyiyi değiştirmez': "Deleting a low score doesn't change the best",
      'Aynı puandan sadece biri silinir': 'Only one of two equal scores is deleted',
      'Skoru kalmayan tablodan çıkar': 'A player with no scores left leaves the table',
      'Tablo tamamen boşalabilir': 'The table can end up empty',
      'Olmayan oyuncu ya da skor bir şey bozmaz': 'A missing player or score breaks nothing',
      'Ortalama sadece en iyi skorlardan': 'The average only uses best scores',
    },
    ozet: "These five bugs are the ones you'll run into most when you make games.",
    c: [
      [
        "When you delete from the end, only the elements to the right of the deleted one shift. You've already checked those.",
        [
          "The loop starts from the 4 at the end. 4 is even, so it's removed.",
          "Going from the start, the loop could look at an index that no longer exists. Going from the end, the ones you haven't checked stay in place.",
        ],
      ],
      [
        'Strings are compared letter by letter. The one that starts with "9" comes after the ones that start with "1" and "2". If your score table is sorted strangely, check whether the numbers are strings.',
        [
          "That's how numbers would be sorted. These are in quotes, so they count as text.",
          '`sort` goes from smallest to largest. Even the other way around, "9" would come first.',
        ],
      ],
      [
        "A computer can't store 0.1 exactly. Add it three times and you're a tiny bit off 0.3. Compare floats with `is_equal_approx` instead of `==`.",
        [
          '`==` wants an exact match. The total is very slightly too big.',
          'You have the two swapped. `is_equal_approx` is the one that accepts a small difference.',
          'The difference is so small that `is_equal_approx` treats them as equal.',
        ],
      ],
    ],
    hg: [
      '25 armor should bring 50 damage down to 40. In the game, it goes down to 0.',
      'The explosion should take 10 health from all three enemies. Nothing happened to the last one.',
      "Red and orange are warm colors, and blue isn't. The code says blue is warm too.",
    ],
    h: [
      [
        'What does the part in parentheses come to? Look at the types of the two numbers being divided.',
        '100 and 125 are ints, so the division dropped the decimals and left 0. Once one of them is a float, the result is 0.8.',
      ],
      [
        'There are three enemies in the list. How many times does the loop run?',
        '`range` already leaves out the number you give it. Subtracting 1 more meant the loop never got to the last enemy, and it walked away from the explosion unhurt.',
      ],
      [
        'For "blue", read each side of the `or` on its own. What is the right side comparing?',
        'The "orange" on its own to the right of `or` is a non-empty string, so it always counts as true. You need to write the comparison on both sides.',
      ],
    ],
    g: [
      [
        "Looking up an index that doesn't exist shouldn't stop the game. If `index` is valid, `safe_get` should return that element. If not, it should return `fallback`. Negative indexes count as invalid too.",
        "Valid indexes start at 0. In an array with two elements, what's the largest valid one?",
      ],
      [
        'Get the line number out of an error message. `error_line("res://hud.gd:14")` should return 14, as a number.',
        '`split(":")` splits the text at the colons. There\'s a colon in `res://` too, so which piece do you need?',
      ],
      [
        "You have a record of how many milliseconds each frame took, and you're looking for where the stutter begins. `first_spike` should return the index of the first frame that goes over `limit`. If there isn't one, return -1. A frame exactly at the limit isn't over it.",
        "You can leave with `return` at the first one you find. -1 only comes back after you've looked at every frame.",
      ],
    ],
    sorular: [
      [
        'Which error do you get when [[winner()]] is called?',
        ['The index is out of bounds (30)', 'null instance', 'No error, it returns "Ada"'],
        "[[scores.max()]] gives the largest **value** (30), not its index. There's no element at [[names[30]]].",
      ],
      [
        'How many separate bugs are there in [[summary()]]?',
        [
          "Two: the loop runs once too often, and an int can't be added to a string",
          "One: only that an int can't be added to a string",
          'None',
        ],
        "The first run only shows you one of them. Fix it and the other appears. That's why you always need to run the code again after a fix.",
      ],
      [
        'Is [[highest()]] correct?',
        [
          'Yes: best is an index, and starting at 1 is fine',
          'No: element 0 is never checked',
          'No: best should be a value',
        ],
        'best starts at 0, so element 0 is already the "best so far". A line that looks suspicious isn\'t always wrong.',
      ],
    ],
    zor: {
      title: 'Delete the cheated score',
      gorev: `Ada's score of 900 turned out to be a cheat. When it's deleted, the table should show Ada's best score apart from that one. But the code doesn't keep old scores.

Write [[cancel(player_name, points)]]. It should delete that player's score with those points.

- The player stays in the table with their highest remaining score. Lower scores made **after** the high one count too.
- If the player made the same score twice, only one of them is deleted.
- A player with no scores left leaves the table.
- If there's no such player or no such score, nothing changes.
- [[top]], [[average]] and [[line]] should still only look at each player's best score.`,
      hints: [
        '[[_scores]] keeps a single number for each player. Can you find out from it which score takes the place of the deleted one?',
        'You now need more than one number per player. Once you change that, go through every function that uses [[_scores]].',
        "The line that asks for a player's best score will show up in three places. If you move it into its own function, which ones get simpler?",
      ],
      ozet: "Online leaderboards delete cheated scores. If a game only stored the best score, the player's real scores would be lost with it.",
    },
  });

  const DEVRAL = `The current test says "all good" about this code. It isn't. **Before you run it**, compare the code with the three rules. Which one does it break?

Then add a line to [[check()]] that catches this bug. **Don't fix** [[drink]] yet.`;
  D('devral', {
    yazi: {
      '## İksir içen oyuncunun yeni canını döndürür.': "## Returns the player's new health after a potion.",
      '## Can MAX_HP sayısını geçmez.': '## Health never goes above MAX_HP.',
      '## Ölü oyuncu (canı 0) iksirle dirilmez.': "## A potion can't revive a dead player (0 health).",
      '## Zehirliyken iksir yarısı kadar, en az 1 can verir.':
        '## While poisoned, a potion heals half as much, at least 1.',
    },
    b: {
      s: "An AI wrote a function for you. You tried it once and it worked. If there's still a bug in it, where is it most likely to be?",
      o: [
        "At the edges you didn't try, like when health is exactly 0",
        'Nowhere, I tried it and it worked',
        "In the function's name",
      ],
      n: [
        "One try only tells you about those numbers. You haven't seen what happens with others.",
        "If the name were wrong, you'd have gotten an error on the first try.",
      ],
      a: "Easy examples usually work. Bugs are mostly at the edges: when health is exactly 0, when it's full, when the list is empty.",
    },
    k: `A test is code that checks whether other code works correctly. The [[drink]] function in this lesson was written by an AI. The names are tidy and there's no error message, but it breaks one of the rules.

### Read the rules first
The lines that start with [[##]] say what the function has to do. Compare the code with them one at a time. For each rule, ask yourself: which line takes care of this?

### Then write a test
Pick an example for each rule and work out the right answer yourself before you run the code. If you run it first, you might take a wrong result for the right one.

Say a shop has two rules: after you buy something, you get back the gold you have left, and if you can't afford it, your gold doesn't change. The test looks like this:

~~~
func check():
    if buy(50, 20) != 30:     # enough gold
        return false
    if buy(10, 20) != 10:     # not enough gold
        return false
    return buy(20, 20) == 0   # exactly enough
~~~
If even one example comes out wrong, [[check()]] returns [[false]]. If they're all right, the result is [[true]]. The last example sits exactly on the edge. If someone wrote [[>]] instead of [[>=]], it's the only one that would catch it.

### How is your test tested?
The app runs your [[check()]] on several versions of the code. One is correct and the others are broken. Your test should say [[true]] to the correct one and [[false]] to every broken one.`,
    gorev: DEVRAL,
    steps: [
      {
        baslik: 'See the ghost',
        gorev: DEVRAL,
        hints: [
          'Which of the three rules is never tried in the test?',
          'It says [["a dead player (0 health)"]]. What does the code do when health is 0? Look closely at the [[<]] sign.',
          'If someone with 0 health drinks a potion, what should their health be? Try that in the test and compare the result.',
        ],
      },
      {
        baslik: 'Catch them all',
        gorev: `Now fix the [[drink]] function.

Then make your test stronger. There are four more broken copies of this code, and we won't tell you what's wrong with them. If your test misses one, you'll see a hint in the scene. Catch them all.`,
        hints: [
          'Bugs hide at the edges: 0, 1, completely full, almost full.',
          'One try may not be enough for a rule. Change the size of the potion too.',
          'Try someone with 1 health, someone whose health is almost full, and a small potion. Work out the answer yourself first.',
        ],
      },
    ],
    testler: {
      'drink sözlerini tutuyor': 'drink keeps its rules',
      'Testin doğru kodu geçiriyor': 'Your test passes the correct code',
      'Testin bütün hayaletleri yakalıyor': 'Your test catches every ghost',
      'Testin devraldığın kodu yakalıyor': 'Your test catches the code you were given',
      'drink zehir kuralına uyuyor': 'drink follows the poison rule',
      'Testin beş bozuk kodu da yakalıyor': 'Your test catches all five broken versions',
    },
    mesaj: {
      '{0} hayalet kaçtı. İlki için ipucu: {1}': 'Ghosts that got away: {0}. A hint for the first one: {1}',
      '{0} bozuk kod kaçtı. İlki için ipucu: {1}': 'Broken versions that got away: {0}. A hint for the first one: {1}',
      'check() bozuk koda da true dedi. Hata hâlâ saklanıyor.':
        'check() said true to the broken code too. The bug is still hiding.',
      'Testin sağlam kodu da bozuk sanıyor. Beklediğin sayıları sözlerle karşılaştır.':
        'Your test thinks the correct code is broken too. Compare the numbers you expect with the rules.',
      'check() true ya da false döndürmeli.': 'check() should return true or false.',
      'check() fonksiyonu silinmiş. Testini onun içine yaz.':
        'The check() function is gone. Write your test inside it.',
      'Doğru yazılmış sürüm': 'The correct version',
      'Devraldığın kod': 'The code you were given',
      '1. hayalet': 'Ghost 1',
      '2. hayalet': 'Ghost 2',
      '3. hayalet': 'Ghost 3',
      '4. hayalet': 'Ghost 4',
      'Zehri bilmeyen kod': 'Code that ignores poison',
      'Üç sözden biri testinde hiç yok.': "One of the three rules isn't in your test at all.",
      "Canı 90 olan oyuncu 20'lik iksir içerse ne olmalı?":
        'What should happen when a player with 90 health drinks a potion of 20?',
      'Tam sınırda duran oyuncuya bak. Son canıyla yaşayan ölü sayılır mı?':
        'Look at the player right on the edge. Does someone on their last point of health count as dead?',
      'Can çubuğu gerçekten ağzına kadar doluyor mu?': 'Does the health bar really fill all the way up?',
      'Hep aynı boy iksirle deniyorsun. Büyük iksir ne yapıyor?':
        'You always try the same size of potion. What does a big one do?',
      'Zehirli oyuncu iksirin hepsini alıyor. Testinde zehirli biri var mı?':
        'A poisoned player gets the whole potion. Is anyone poisoned in your test?',
      'Zehirli olmayan oyuncu ne kadar can alıyor?': "How much health does a player who isn't poisoned get?",
      'Zehirliyken en küçük iksiri dene.': 'Try the smallest potion while poisoned.',
      'Zehirli oyuncunun canı neredeyse doluysa ne oluyor?':
        "What happens when a poisoned player's health is almost full?",
      'Hem ölü hem zehirli birini dene.': 'Try someone who is both dead and poisoned.',
    },
    ozet: 'The "I have 0 health but I\'m still walking" bug usually comes from a single equals sign.',
    c: [
      [
        "Only -5 is less than 0. A player with exactly 0 health doesn't count as dead. If you'd only tried -5 and 5, you'd never have seen this bug.",
        [
          "The code has `<`, not `<=`, so 0 doesn't meet the condition.",
          '-5 is less than 0, so the first result is true.',
        ],
      ],
    ],
    hg: ['A score of 90 or more should get an A. Exactly 90 gets a B.'],
    h: [
      [
        'The first letter is the wrong one, the one for exactly 90. Which line turns that score away?',
        '`>` left out exactly 90. To say "90 or more", write `>=`.',
      ],
    ],
    g: [
      [
        '`in_range(distance)`: from 0 to 100 it returns `true`, with both ends included. Outside that, `false`. The tests will look at the edges.',
        'Work out the answers for 0, 100, -1 and 101 in your head first. Then see where the code disagrees.',
      ],
    ],
    kav: {
      ne: 'The point where a rule changes. When you test, you try that number, one below it and one above it.',
      ara: 'In a game, find an item you can carry up to 99 of. When you have 98, and then 99, what happens if you pick up one more?',
    },
    s: {
      s: 'A door is open to levels 10 to 20, with 10 and 20 included. The code says: level > 10 and level <= 20. Which single try catches the bug?',
      o: ['10', '20', '9', '11'],
      n: [
        "20 should open it, and it does. There's no bug at that end.",
        "9 should be kept out, and it is. The bug doesn't show.",
        '11 should open it, and it does.',
      ],
      a: "10 should be included, but the > sign leaves it out. You won't notice unless you try right on the edge.",
    },
    tasarim: {
      fikir: `Simon Willison puts it this way: when an AI makes up a function that doesn't exist, you get an error right away, so it's easy to spot. The dangerous code is the kind that runs without an error and does the wrong thing.

Always try the edges in your test: zero, one, completely full. If you want to know whether your test is any good, run it on broken code. If it doesn't catch the bug, something is missing from the test.`,
      kaynak: [
        ['Simon Willison, "Hallucinations in code"', 'https://simonwillison.net/2025/Mar/2/hallucinations-in-code/'],
        [
          'Google, "What to look for in a code review"',
          'https://google.github.io/eng-practices/review/reviewer/looking-for.html',
        ],
        ['Martin Fowler, "Self Testing Code"', 'https://martinfowler.com/bliki/SelfTestingCode.html'],
      ],
    },
    zor: {
      title: 'Potions and poison',
      gorev: `Poison has come to the game. Potions do less for a poisoned player.

Give [[drink]] a third parameter: [[drink(hp, amount, poisoned = false)]]. The old rules stay the same, and these are added:

- While poisoned, a potion gives **half** as much health. Halves are rounded down: a potion of 15 gives 7 health.
- Even while poisoned, every potion gives **at least 1** health.
- Health still can't go above [[MAX_HP]], and the dead still stay dead.

Then extend [[check()]] to cover the new rules. There are five new broken copies, and your test should say [[false]] to all of them. Each one gets a different part of the poison rule wrong.`,
      hints: [
        "You need one try for every line of the new rule. Don't forget the player who isn't poisoned.",
        'Try poison together with the two old rules: a poisoned player whose health is almost full, and a poisoned player with 0 health.',
        'The smallest potion is 1. If you halve it and round down, what are you left with?',
      ],
      ozet: 'In World of Warcraft, some attacks reduce the healing the target receives for a while. A rule like that has to be tested again with every old healing rule.',
    },
  });

  D('duzenle', {
    yazi: { 'hata': 'error' },
    b: {
      s: 'Yesterday the member discount went up from 20% to 25%. Today a player says "my discount on potions is too small." What do you do so this bug **never happens again**?',
      o: [
        'Write the rate in one place and give it a name',
        'Put a reminder comment on all three lines',
        'Try all three after every change',
      ],
      n: [
        'You can forget to read a comment too. The same number is still written in three places.',
        'Trying them catches the bug, but you still have to change three lines every time.',
      ],
      a: "The discount is written separately on three lines, and someone forgot to change one of them. Write it in a single place and there's nothing left to forget. For the prices, a small table can replace the three separate [[if]] blocks.",
    },
    k: `Refactoring means improving how code is written without changing what it does. The player sees no difference, but you can read and change the code more easily.

### Tests first
You need tests first, so you notice right away if you break something. If there aren't any, write down the old results: what does each item cost with and without the discount? In this lesson the tests are ready. Some check the old prices, and some check the new item ([["shield"]]) and the layout of the code.

### What should you fix?
- **Numbers with no clear meaning:** What's 37 in [[if x > 37]]? Give it a name and make it a [[const]].
- **Copied lines:** If the same line is in three places, you might fix one and forget the other two.
- **Long functions:** If it doesn't fit on the screen, split it into smaller functions.
- **Names that say nothing:** [[d]], [[tmp2]], [[data]].
- **Endless** [[if type == ...]] **lines:** You can often replace them with a table (a Dictionary).

Here's how enemy damage turns into a table:

~~~
# before
if type == "slime": damage = 1
elif type == "orc": damage = 3

# after
const DAMAGE := {"slime": 1, "orc": 3}
var damage: int = DAMAGE.get(type, 0)
~~~
Both give the same result. For a type that isn't in the table, [[get]] returns 0. When a new enemy comes along, you don't add an [[elif]] anymore. One line in the table is enough.

### Take small steps
Rename something and run the code. Turn a piece into a function and run it again. If a test breaks, the cause is the last thing you changed, so undo it. Add the shield only once all the old prices still come out the same.

When the code is easy to read, stop there. Don't add extra code because you might need it someday.`,
    gorev: `Shields are coming to the shop: [["shield"]], 70 gold! Before you add it, clean up [[total_price(type, count, is_member)]]. None of the old prices should change:

- Sword 50, bow 40, potion 5. An unknown item is 0.
- Members pay × 0.8. Buying 10 or more is another × 0.9. The result is a whole number, so drop the decimals.

The code should look like this:

- The prices are in a [[const PRICES]] table.
- [[0.8]] and [[0.9]] each appear once in the code, and both are a [[const]] with a name.
- There's no [[elif]], and the body of the function is at most 8 lines.`,
    hints: [
      "What's the same in the code for the three items, and what's different? If the only difference is a number, do you need separate [[if]] blocks?",
      'Read the price from the table, with 0 for an unknown item. The discounts are the same for every item, so write each one once. Run the tests after every step.',
      'Multiply the price by the count first. Apply the two discounts separately, since both can happen at once. Convert to a whole number at the very end.',
    ],
    testler: {
      'Eski fiyatlar aynı': 'Old prices are the same',
      'İndirimler aynı': 'Discounts are the same',
      'Biçim: PRICES tablosu var': "Style: there's a PRICES table",
      'Biçim: elif yok': 'Style: no elif',
      'Biçim: oranlar tek yerde, const olarak': 'Style: each rate in one place, as a const',
      'Biçim: gövde en çok 8 satır': 'Style: body of at most 8 lines',
      'Sepetin toplamı': 'Cart total',
      'Her 3 taneden biri bedava': 'One in every 3 is free',
      'Bedava kuralı her eşyaya ayrı bakar': 'The free rule looks at each item separately',
      '10 eşya sayısı bütün sepetten': 'The 10 items are counted across the whole cart',
      'Bedava eşyalar da 10 sayısına dahil': 'Free items count toward the 10',
      'Küsurat bir kez, en sonda atılır': 'Decimals are dropped once, at the end',
      'Boş sepet ve bilinmeyen eşya': 'Empty cart and unknown item',
      'Verilen sepet aynı kalır': 'The cart you were given stays the same',
      'total_price bedava eşya vermez': 'total_price gives no free items',
      'elif yok': 'No elif',
    },
    mesaj: {
      'const PRICES := {...} tablosunu ekle': 'Add the table const PRICES := {...}',
      'elif zincirini tabloya çevir': 'Turn the elif chain into a table',
      '{0} kodda {1} kez geçiyor': 'Times {0} appears in the code: {1}',
      '{0} için bir const tanımla': 'Define a const for {0}',
      'Gövde {0} satır': 'The body has {0} lines',
      'Tablo kullan': 'Use a table',
    },
    ozet: 'Six months from now, when you want to add an item, one line in the table will do.',
    c: [
      [
        '"normal" isn\'t in the table. `get` gives back the 1.0 you passed instead, and the damage stays 10.',
        [
          'To get 0, the second value in `get` would have to be 0.',
          '`RATES["normal"]` would be an error. `get` doesn\'t give one.',
        ],
      ],
      [
        "3 × 1.5 = 4.5. The first line drops the decimals twice: 4 + 4 = 8. The second adds first, so there's nothing to drop and you get 9. If `int` moves while you shorten code, the result can change too.",
        [
          'On the first line, each 4.5 goes down to 4 on its own.',
          'On the second line, 6 × 1.5 is exactly 9, so there are no decimals to drop.',
          'You have the lines swapped. The first one drops the decimals twice.',
        ],
      ],
      [
        'Each tag multiplies the result. Two "crit" tags turn 10 into 40. The second one is 10 × 2 × 0.5 = 10, and "fire", which isn\'t in the table, counts as 1.0.',
        [
          '"crit" is in the list twice, and both multiply.',
          '"fire" isn\'t in the table, but `get` gives 1.0 for it, not 0.',
          "You'd get 25 by adding the multipliers together. The code multiplies by them one after the other.",
        ],
      ],
    ],
    hg: [
      'The carpet costs 3 gold per square meter. A 4 by 5 meter one should be 60 gold, but the code says 19.',
      'A sword is worth 50 gold, a bow 40 and a potion 5. The whole bag should be worth 110, but the code gets 95.',
      "With no ammo, the gun should only click. You're out, but it still fires.",
    ],
    h: [
      [
        "Each tile of a 4 by 5 area costs 3 gold. What's the area, and what should the price be?",
        "The area was worked out a second time, and wrongly: 4 + 5 × 3 = 19. Call the `area` function that's already there and you get 60.",
      ],
      [
        'You get 95 instead of 110. Which item is missing, and which one is counted twice?',
        "The line was copied and the price was changed, but the item's name stayed the same. With the prices in a table and a loop to add them up, this wouldn't have happened.",
      ],
      [
        'The player is alive but out of ammo. How many of the two problems are there?',
        'To shoot, you need to be alive and have ammo, and missing either one is enough to stop you. "If either is missing" is written with `or`. `and` was waiting for both to be missing.',
      ],
    ],
    g: [
      [
        'The ground should change the character\'s speed. `speed_for` should return 1.5 for "road", 0.5 for "mud", 2.0 for "ice" and 1.0 for anything else. Don\'t use `elif`.',
        "Put the ground types and speeds in a dictionary. `get` helps with ground that isn't in it.",
      ],
      [
        "The `DROPS` table is ready and says how much gold each type drops. `total_drops` should find the total gold from the enemies that died. A type that isn't in the table drops 0 gold.",
        'The same type can be in the list several times. Look in the table once for each kill.',
      ],
      [
        'There are three copies of the same line, and one of them forgot the limit. In `level_up`, `"hp"`, `"mp"` and `"str"` should each go up by 10, and none should go above 100. Write a loop in place of the copies.',
        'The only thing that changes across the three lines is the name of the key. Loop over those names.',
      ],
    ],
    sorular: [
      [
        'What does [[m]] mean?',
        ['Membership: a bool that gives 20% off', 'An amount', "There's no way to know, the code never uses it"],
        "You can work it out from how it's used, but everyone who reads the code has to do that detective work again. With the name [[is_member]], nobody would have to.",
      ],
      [
        'If the member discount goes up to 25%, how many places do you have to change?',
        ['Three', 'One', 'Four'],
        'Forget one and you get a bug that\'s hard to find, like "the price is wrong sometimes".',
      ],
      [
        'A new item, "shield", will be added for 70. Which structure is cleanest?',
        ['One line in the price table', 'A new elif block', 'A new function'],
        "With the prices in a table, the shield takes one line and you don't touch the function at all.",
      ],
    ],
    zor: {
      title: 'Shopping cart',
      gorev: `Players want a cart in the shop. Write [[cart_price(cart: Dictionary, is_member: bool) -> int]]. A cart looks like this: [[{"sword": 2, "potion": 3}]]

- **One in every 3** of the same item is free. If you take 7 potions, you pay for 5.
- If the cart has 10 or more items **in total**, the whole cart gets × 0.9. Free items count toward that number.
- Members still get × 0.8.
- Drop the decimals **only at the very end**, from the cart's total.
- Don't change the cart you're given.

[[total_price]] should work as before, without the free item rule. The style rules from the lesson still apply: 0.8 and 0.9 each appear only once in the code.`,
      hints: [
        'If you call [[total_price]] for each item, how many times do you drop the decimals?',
        'You need the discount in two places, but the rates can only appear once in the code. Move that calculation into a separate function that both can call.',
        'Say this shared function takes a price and a number of items. What would each side pass to it?',
      ],
      ozet: 'In shop games, discounts stack. Which one is applied first and where the decimals are dropped can change the final price by a few gold.',
    },
  });

  const SESSIZ = `Write what the player did into the test. Right now [[check()]] saves and loads straight away, and nothing happens in between.

Add the missing step so the test catches the bug. Leave [[save_game]] and [[load_game]] as they are for now.`;
  D('sessizhata', {
    yazi: {
      '"ekmek"': '"bread"',
      '"peynir"': '"cheese"',
      '# dün aynı kaldı': '# yesterday stays the same',
      '## Çantanın şu anki halini saklar.': '## Stores the bag as it is right now.',
      '## Çantayı son saklanan haline döndürür.': '## Puts the bag back to how it was last stored.',
      '## Aynı kayıt istendiği kadar yüklenebilir.': '## The same save can be loaded any number of times.',
      '## Çantanın şu anki halini verilen yere saklar.': '## Stores the bag as it is right now in the given slot.',
      '## Çantayı o yerde saklanan haline döndürür.': '## Puts the bag back to how it was stored in that slot.',
    },
    b: {
      s: "You added cheese to today's list, then printed yesterday's. What do you see on the screen when this code runs?",
      o: ["Yesterday's list has cheese too", "Yesterday's list only has bread", 'You get an error'],
      n: [
        "That's what would happen if the list had been copied. [[yesterday = today]] doesn't make a copy.",
        'Every line is valid, so Godot has nothing to complain about.',
      ],
      a: 'The list was never copied, and both names point to the same one. The cheese you added to today was added to yesterday too.',
    },
    k: `A silent bug is code that gives no message but does the wrong thing. The game doesn't stop, and nothing shows up in the console.

One player wrote: "I saved, went into the cave, died and loaded. I still had the sword I found in the cave. Not complaining, just letting you know." The save didn't keep the bag as it was when the player saved.

### Two names for one array
With arrays and dictionaries, [[a = b]] doesn't make a copy. Both names point to the same array, so when you change one, the other changes too. To get a separate array, call [[duplicate()]]:

~~~
var team = ["Ada", "Max"]
var same = team
var copy = team.duplicate()
team.append("Eve")
print(same.size())   # 3
print(copy.size())   # 2
~~~
[[same]] is a second name for the same array, so it sees Eve too. [[copy]] is a different array that was split off before Eve joined.

### The test needs a few steps
You can't see this bug by calling a single function. If you save and load right away, the bag is the same anyway and the test passes. Your test should do what the player did, in order: save, pick up an item, load, look in the bag.

You can compare two arrays with [[==]]. [[bag == ["potion", "key"]]] gives [[true]] if they hold the same things in the same order.

### After the fix
Don't delete the test. If the code changes later, the same bug could come back, and the test will tell you. Don't stop at one sequence either: what else could a player do one after another?`,
    gorev: SESSIZ,
    steps: [
      {
        baslik: "The player's story",
        gorev: SESSIZ,
        hints: [
          "What did the player do after saving? That line isn't in the test.",
          'Write [[pick("key")]] between saving and loading.',
          'After loading, the bag should only have the item from the save. Make the last line of the test ask for that.',
        ],
      },
      {
        baslik: 'The second bug underneath',
        gorev: `Fix the saving. The test will pass, but you're not done. What happens when the player loads a second time?

- [[save_game]] and [[load_game]] should work correctly.
- Your test should catch all four broken versions. Each one shows up with a different sequence.`,
        hints: [
          "Fix one bug and the one behind it appears. The [[=]] in [[load_game]] doesn't make a copy either.",
          'Continue the test: load, pick up an item, load **again**. Is the save still the same?',
          'Pick up an item before saving too. At the very end, save a second time and load. Do you get the latest save?',
        ],
      },
    ],
    testler: {
      'Kayıt kaç kez yüklenirse yüklensin aynı': 'The save is the same however many times you load it',
      'Testin doğru kodu geçiriyor': 'Your test passes the correct code',
      'Testin bütün hayaletleri yakalıyor': 'Your test catches every ghost',
      'Testin devraldığın kodu yakalıyor': 'Your test catches the code you were given',
      'Kayıt yerleri birbirine karışmıyor': "Save slots don't get mixed up",
      'Kayıt olmayan yer çantayı değiştirmiyor': "A slot with no save doesn't change the bag",
      'Boş çanta da kaydediliyor': 'An empty bag is saved too',
      'Testin beş bozuk kodu da yakalıyor': 'Your test catches all five broken versions',
      'Verilen dizi aynı kalıyor': 'The array you were given stays the same',
    },
    mesaj: {
      'ilk yüklemede çanta {0} oldu, kayıtta {1} vardı.': 'After the first load the bag was {0}, but the save had {1}.',
      'ikinci yüklemede çanta {0} oldu, kayıtta {1} vardı.':
        'After the second load the bag was {0}, but the save had {1}.',
      'üçüncü yüklemede çanta {0} oldu, kayıtta {1} vardı.':
        'After the third load the bag was {0}, but the save had {1}.',
      'İkinci kayıttan sonra çanta {0} geldi, {1} olmalıydı.':
        'After the second save the bag came back as {0}. It should be {1}.',
      '{0} hayalet kaçtı. İlki için ipucu: {1}': 'Ghosts that got away: {0}. A hint for the first one: {1}',
      '{0} bozuk kod kaçtı. İlki için ipucu: {1}': 'Broken versions that got away: {0}. A hint for the first one: {1}',
      '{0} numaralı yeri yükledim, çanta {1} geldi. {2} olmalıydı.':
        'I loaded slot {0} and the bag came back as {1}. It should be {2}.',
      'Hiç kayıt yokken 2 numarayı yükledim, çanta {0} oldu.':
        'I loaded slot 2 with nothing saved, and the bag became {0}.',
      '3 numarada kayıt yok ama yükleyince çanta {0} oldu.':
        'Slot 3 has no save, but loading it turned the bag into {0}.',
      'Boş çantayı kaydettim, yükleyince çantada {0} eşya vardı.':
        'I saved an empty bag and loaded it. Items in the bag: {0}. There should be none.',
      'Oyuncunun anlattığını testte baştan sona oynat.': "Play out the player's whole story in the test.",
      'İlk yükleme doğru. Yükle, eşya al, yeniden yükle.':
        'The first load is right. Load, pick up an item, load again.',
      'Yükleme gerçekten bir şey yapıyor mu? Kayıttan sonra çantayı değiştir.':
        'Does loading really do anything? Change the bag after saving.',
      'Kaydetmeden önce çantaya bir şey koy. Yükleyince o eşya geri geliyor mu?':
        'Put something in the bag before you save. Does it come back when you load?',
      'Oyuncu iki kez kaydederse hangisi yüklenmeli?': 'If the player saves twice, which save should load?',
      'Tek kayıt yeri olan kod': 'Code with only one slot',
      'İki ayrı yere farklı çantalar kaydet, sonra ilkini yükle.':
        'Save different bags in two slots, then load the first.',
      'Kayıttan sonra eşya almak kaydı değiştiriyor mu?': 'Does picking up an item after saving change the save?',
      'Aynı yeri iki kez yükle. Arada bir eşya al.': 'Load the same slot twice. Pick up an item in between.',
      'Hiç kayıt yapılmamış bir yeri yükle. Çantaya ne oldu?':
        'Load a slot that was never saved to. What happened to the bag?',
      'Çantası boşken kaydeden oyuncu ne yüklemeli?': 'What should a player get if they saved with an empty bag?',
    },
    ozet: 'Save bugs make players angrier than anything else, because they wipe out hours of play.',
    c: [
      [
        '`b` is a second name for the same array, so the 3 was added to it too. `c` is a different array, split off earlier.',
        [
          "`b = a` doesn't make a new array. When `a` grows, so does `b`.",
          '`c` was copied before the 3 was added, and it stayed separate.',
        ],
      ],
    ],
    hg: ['You made a backup of the player, then the player took 4 damage. The health in the backup went down too.'],
    h: [
      [
        'The backup should show 10 health. Why does it change when `player` takes damage?',
        'What looked like a backup was the player itself. When the player took damage, so did the backup. `duplicate()` gives you a separate dictionary.',
      ],
    ],
    g: [
      [
        "In the shop, you want to show \"this is what your bag will look like if you buy it\". `with_item` should return a new array with the item added. The `bag` you're given shouldn't change, because the player hasn't bought anything yet.",
        "The current code adds to the player's own bag. What do you need to do before adding?",
      ],
    ],
    kav: {
      ne: "A test that checks, every time, whether a bug you've already seen has come back.",
      ara: 'Look for a line in some patch notes that says a bug was "fixed again". Why might that bug have come back?',
    },
    s: {
      s: 'You fixed a bug, then wrote a test for it. The test passed on its first run. What do you do now?',
      o: [
        'Undo the fix for a moment and see the test fail',
        'Run the test a few more times',
        'Save it, the test passes',
        'Write a test for another function too',
      ],
      n: [
        "The same code gives the same answer. You won't learn anything new.",
        "Maybe the test passed on the broken code too. You haven't seen that yet.",
        'Good idea, but first make sure this test does its job.',
      ],
      a: "If the test has never failed, you can't know whether it catches the bug. Undo the fix and see the test fail. Then put the fix back.",
    },
    tasarim: {
      fikir: `The code gave no error and no warning. Bugs like this are hard to find by staring at the lines. They show up when you do what the player did, in the same order.

When a player reports a bug, first write what they did into a test and see it fail. Then fix the code. If the bug ever comes back, the test will tell you.`,
      kaynak: [
        ['Martin Fowler, "Self Testing Code"', 'https://martinfowler.com/bliki/SelfTestingCode.html'],
        [
          'Michael Feathers, "Characterization Testing"',
          'https://michaelfeathers.silvrback.com/characterization-testing',
        ],
        [
          'Godot docs, GDScript',
          'https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html',
        ],
      ],
    },
    zor: {
      title: 'Three save slots',
      gorev: `Siblings are playing the same game and wiping out each other's saves. Give the game three save slots: 1, 2 and 3.

- [[save_game(slot = 1)]] saves the bag in that slot. The saves in the other slots don't change.
- [[load_game(slot = 1)]] brings back the bag from that slot. The same save can be loaded any number of times.
- Loading a slot that was never saved to leaves the bag as it is.
- An empty bag is a save too. Load it and the bag comes back empty.

Then extend [[check()]]. There are five new broken copies, and your test should say [[false]] to all of them.

In your test, only use [[bag]], [[pick]], [[save_game]] and [[load_game]]. The copies don't have any other names. [[bag.clear()]] empties the bag.`,
      hints: [
        'What could you keep the saves in, so that you can ask for "the save in slot 3"?',
        '"Nothing was ever saved here" and "an empty bag was saved here" are different things. What question tells them apart?',
        'Write the test like a story: save different bags in two slots, load the first one twice, load an empty slot, and at the very end save with an empty bag.',
      ],
      ozet: "Celeste has three separate save slots. Three people at home can play the same game, and nobody wipes out anyone else's progress.",
    },
  });

  D('boss-r', {
    yazi: { '"ölü"': '"dead"', '"sağ"': '"alive"', '"yavaş"': '"slow"', '"hızlı"': '"fast"' },
    k: `A friend sent you their code to look over. This is called a **code review**. They wrote a turn-based battle system. "It works on my machine," they say. The code looks clean, but strange messages are coming in from players!

- "My unit died and it's still attacking."
- "The enemies target my dead unit and waste their turns."
- "When an enemy drops to exactly 0 health, the death effect doesn't play."
- "After the first round, my team is in a different order on the screen."

As you read each function, ask: What if the list is empty? What if the unit is dead? What if health is right on the edge? Does it change the array it was given? Does it do what its name says?

Each of the four bugs can be fixed on a single line. Don't rewrite the code. Find the bug and change only that spot.`,
    gorev: `Fix the four bugs. Add two small things along with them:

- If a unit that's already dead is attacked, [[unit_died]] shouldn't be emitted a **second time**, and its health shouldn't change.
- [[health]] should never go below 0.`,
    hints: [
      'The names of the tests tell you the symptoms. In which two places do dead units still count?',
      'Something else uses the [[units]] array too. When you sort it, the order changes there as well.',
      '[[attack]] should check whether the target is alive twice: before the hit and after health goes down. Only emit the signal if this hit killed it.',
    ],
    testler: {
      'İki takım da ayaktayken savaş sürer': 'The battle goes on while both teams are standing',
      'Ölen birim saldıramaz': "A dead unit can't attack",
      'Ölüler hedef alınmaz': "The dead aren't targeted",
      "Tam 0'da ölüm signal'i": 'Death signal at exactly 0',
      'Sıra hesaplanır, units bozulmaz': 'The turn order is worked out and units stays intact',
      "İkinci vuruş sessiz, can 0'da kalır": 'The second hit is silent, health stays at 0',
      'Savaş doğru biter': 'The battle ends correctly',
      'Sersemletme hâlâ çalışıyor': 'Stunning still works',
    },
    ozet: 'You can ask the same questions when you read an open source Godot project.',
    plan: [
      'Before you change any code, match each report to a function: who attacks, who picks the target, who announces the death, who sorts?',
      'For each report, think of the smallest situation that triggers it. For example, hit someone with 10 health for exactly 10.',
      'One report, one change, run the tests. Then move on to the next.',
      'The file already has an answer to "is it alive?" Don\'t write the same condition again by hand.',
      "Leave the two small requests for the end. They're both in the same function.",
    ],
    sorular: [
      [
        "What's wrong with [[var order := units]] in [[turn_order()]]?",
        ["It's the same array, not a copy, so sorting it changes units too", "The types don't match", 'Nothing'],
        'Remember the lesson on references: you need [[duplicate()]].',
      ],
      [
        'At which value does the condition in [[attack]] go wrong?',
        ['When health is exactly 0', 'When health is 1', 'When health is very large'],
        "[[is_alive()]] counts 0 as dead, but this line doesn't. When the same question is asked in two different ways, you get mismatches like this.",
      ],
    ],
    boss: 'Code Reviewer',
  });
})(typeof window !== 'undefined' ? window : globalThis);
