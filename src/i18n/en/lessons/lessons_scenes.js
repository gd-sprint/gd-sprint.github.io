/* lessons_scenes.js — English text of the lessons below. Fields are described above DIL.ders in i18n.js, style in docs/english_guide.md. */
(function (root) {
  'use strict';
  const D = root.DIL.ders;
  const EXIT = s => {
    const c = s.taze(),
      once = c.out.length;
    root.GD.runIn(c.rt, c.inst, 'get_parent().remove_child(self)');
    return (!once && c.out.join() === 'bullet gone') || 'Print "bullet gone" inside _exit_tree';
  };

  D('agac', {
    yazi: { 'Can: ': 'Health: ', '# %: tek ad': '# %: unique name', 'Merhaba': 'Hello', '"Tus"': '"Keys"' },
    b: {
      s: "The weapon is a child of the player. The player walks 100 pixels to the right with the weapon in hand. What does the weapon's [[position]] print?",
      o: ['(12.0, -4.0)', '(112.0, -4.0)', '(100.0, 0.0)'],
      n: [
        "That's where the weapon is on the map. You get that from [[global_position]].",
        "That's where the player is. The weapon sits 12 pixels to the right of the player and 4 pixels up.",
      ],
      a: "On the screen the weapon is at 112, but [[position]] is its place relative to the player. In the player's hand, it never moved. [[global_position]] gives its place on the map. Use that one when a bullet has to come out of the weapon.",
    },
    nasil: [
      '[[$House/Door]] finds the [[Door]] node inside [[House]], under this node.',
      "[[@onready]] runs this line when the scene is ready. Any earlier, it wouldn't find the door.",
      "[[%Title]] is a node with a unique name in the scene. It's found even if it moves to another place.",
      'A [[Label]] shows text on the screen. Its text is in [[text]].',
      '[[position]] is where the door is relative to the house. [[global_position]] is where it is on the map.',
      "[[get_child_count()]] counts direct children. Children of children aren't included.",
    ],
    k: `The scene tree is the tree that holds every node in the running game. Each node has a type and a name. All of them except the one at the top have a parent, and they can have children of their own.

If you add the weapon under the player, it moves with the player. In this lesson you'll work with this scene:

~~~
Player (Node2D)     ← your script is here
├ Weapon (Node2D)
│  └ Muzzle (Marker2D)
└ UI (CanvasLayer)
   └ Box (VBoxContainer)
      └ HealthLabel (Label)
~~~

### Reaching a node

- **By its path:** [[$UI/Box]]. The path starts from the node that has the script. It's the same as [[get_node("UI/Box")]].
- **By its unique name:** [[%HealthLabel]]. In the editor, right-click the node and choose "Access as Unique Name". It keeps working even if you move the node somewhere else in the same scene. In this scene, [[HealthLabel]] is already set up this way.

### @onready

When the variables are created, the children aren't ready yet. If you write [[@onready]], Godot saves that line until just before [[_ready()]]:

~~~
@onready var box: VBoxContainer = $UI/Box
~~~

Write the path once at the top, then use [[box]] everywhere else in the code. If the node moves, this is the only line you fix.

### position and global_position

[[position]] is the node's place relative to its parent, and [[global_position]] is its place on the map. When the player walks, the weapon's [[position]] stays the same and its [[global_position]] changes.

### Counting children

[[get_child_count()]] gives the number of direct children. The children's own children aren't included. To go through the children one by one, use [[get_children()]].

### A common mistake

If you get the path wrong, [[$Missing]] gives you [[null]], which means "nothing there". The line that uses it then fails with a "null instance" error. When you see that error, check the path first.`,
    gorev: `Bullets should come out of the tip of the muzzle, and the health text should show the right number. Here's the scene:

~~~
Player            ← your script is here
├ Weapon
│  └ Muzzle
└ UI
   └ Box
      └ HealthLabel  (unique name)
~~~

- When the game starts, the text should say [["Health: 100"]]. After [[show_health(35)]] is called, it should say [["Health: 35"]].
- [[muzzle_point()]]: where the muzzle is **on the map**. It should change when the player walks.
- [[child_total()]]: how many direct children does the Player have?

Keep the muzzle in a variable called [[muzzle]]. Tomorrow a friend is going to move [[Box]] somewhere else. The health text should still work.`,
    hints: [
      'You can reach the muzzle by writing its path. The health text is going to move, so how should you reach that one?',
      "You can't reach the children before they're ready, so start the line with [[@onready]]. For the health text, use its unique name with [[%]].",
      '[[@onready var muzzle: Marker2D = $Weapon/Muzzle]], [[@onready var health_label: Label = %HealthLabel]]. Call [[show_health(100)]] inside [[_ready]]. To count, use [[get_child_count()]].',
    ],
    testler: {
      'Oyuncu hareket edince namlu da gider': 'The muzzle moves with the player',
      'health_label benzersiz adla bulunuyor': 'health_label is found by its unique name',
      'İki çocuk': 'Two children',
      'Bir çocuk, iki torun': 'One child, two grandchildren',
      'Sadece Tus açık': 'Only Keys is open',
      'Geri dönünce Ses açılır': 'Going back opens Sound',
      'Bırakılan silah Ground altında': 'A dropped weapon is under Ground',
      'Haritada durduğu yerde kalıyor': 'It stays where it was on the map',
      'Oyuncu yürüyünce silah peşinden gelmiyor': "The weapon doesn't follow the player",
      'İki kez bırakmak bir şeyi bozmuyor': 'Dropping it twice breaks nothing',
      'Geri alınan silah elindeki yerine dönüyor': 'A picked-up weapon goes back to its place in the hand',
      'Uzaktaki silah alınmıyor, tam 50 alınıyor': "A distant weapon can't be picked up, exactly 50 can",
      'Elindeyken almak false veriyor': 'Picking it up while holding it gives false',
      'Bırak, al, yine bırak': 'Drop, pick up, drop again',
    },
    mesaj: {
      'health_label için uzun yolu yazma, %HealthLabel kullan. Yazı başka bir kutuya taşınınca yol bozulur, bu ad bozulmaz.':
        "Don't write the full path for health_label, use %HealthLabel. The path breaks when the text moves to another box, but this name doesn't.",
    },
    ozet: "At the top of most Godot scripts you'll find the same three things: signals, @export settings and @onready nodes.",
    c: [
      [
        "`position` is measured from the parent, `global_position` from the map. The parent is at 10 and the child is 5 to the right of it, so on the map it's at 15.",
        [
          'These two are swapped. `position` is printed first.',
          'The parent is 10 pixels to the right. The place on the map includes that too.',
        ],
      ],
      [
        '`get_child_count()` only counts direct children. Your only child is the weapon, and the weapon has two children.',
        [
          "The two nodes under the weapon aren't your direct children.",
          "The numbers are the wrong way round. Your children are counted first, then the weapon's.",
          "Two nodes were added under the weapon, so its count isn't 0.",
        ],
      ],
      [
        "Hand's parent is Arm. The path starts from your node, so if you skip the Arm in between, Hand can't be found.",
        [
          "Hand isn't your direct child. The path would have to be `Arm/Hand`.",
          '`get_parent()` gives the node one level up, not Hand itself.',
          "The name printed is the parent's. And you can't reach Hand without going through Arm.",
        ],
      ],
    ],
    hg: [
      "The text is inside the box. The code looks for it but can't find it.",
      'The character stands at 100, and the tip of its gun is 20 pixels ahead. The bullet should start at 120, but it starts at 20.',
      'The health text should be on the screen when the game opens. The game gives an error at the start, and the text never shows up.',
    ],
    h: [
      [
        'Which node was `tag` added under? Does the path go through it?',
        "Text isn't your direct child, it's inside Box. The path starts from the node that has the script, so it has to go through Box.",
      ],
      [
        'The player is at 100 on the map and the muzzle is 20 ahead. What is the value in the code measured from?',
        '`position` is measured from the parent. A bullet placed at (20, 0) would appear far from the player, near the start of the map.',
      ],
      [
        'When does the code look for `$Text`? Has the child been added by then?',
        'There are no children yet when the variables are created, so `$Text` finds nothing. Godot reports an error on this line right away. `@onready` saves it until just before `_ready`.',
      ],
    ],
    g: [
      [
        "List what's in your scene. `names` should return the names of the given node's direct children as Strings.",
        "A node's name isn't quite a String. Convert it with `str()`.",
      ],
      [
        "How many nodes are there in a huge scene? `count_descendants` should count everyone under the node `n`: its children, their children, all of them. `n` itself doesn't count.",
        'For each child, you need to count the child itself and everything under it. You already have a function that counts everything under a node.',
      ],
      [
        'The menu has tabs. Among the children of `n`, `open_tab` should leave only the one called `name` visible. You control that with `visible`.',
        "Hiding the others isn't enough. The tab you're opening may have been hidden earlier.",
      ],
    ],
    zor: {
      title: 'Drop the weapon',
      gorev: `The player should be able to drop the weapon and pick it up again later. A dropped weapon shouldn't follow the player around. The scene has grown a little, and there's a [[Ground]] next to the player now:

~~~
World
├ Player            ← your script is here
│  ├ Weapon
│  │  └ Muzzle
│  └ UI
│     └ Box
│        └ HealthLabel  (unique name)
└ Ground
~~~

- [[drop_weapon()]]: the weapon becomes a child of [[Ground]]. On the map, it should stay **right where it was**. If it's already on the ground, nothing should happen.
- [[pick_up() -> bool]]: if the weapon is on the ground and at most 50 pixels from the player, it becomes the player's child again and the function returns [[true]]. Otherwise nothing changes and it returns [[false]].
- A weapon that's picked up should go back to its original place relative to the player.
- The muzzle goes with the weapon. [[muzzle_point()]] should give the muzzle's place even when the weapon is on the ground.

Called on the parent, [[remove_child()]] takes a child out of the tree, and [[add_child()]] attaches it to its new parent. Neither one changes the child's [[position]].`,
      hints: [
        '[[position]] is the place relative to the parent. When the parent changes, the same numbers point to a different spot on the map.',
        'What do you need to save before you move the weapon? And where will you write it afterwards?',
        "While the weapon is on the ground, [[$Weapon]] can't find anything. How could you reach the weapon no matter where it is?",
      ],
      ozet: "In survival games, an item you drop waits there even when you walk away. In your hand it travels with you, and on the ground it's part of the world.",
    },
  });

  D('yasam', {
    yazi: {
      'mermi gitti': 'bullet gone',
      '# hâlâ var mı?': '# does it still exist?',
      '# kare sonunda silinir': '# deleted at the end of the frame',
      '# altı bu karede çalışmasın': '# skip the lines below on this frame',
      'çocuk': 'child',
      'ebeveyn': 'parent',
      'canı kaldı: ': 'health left: ',
      'son': 'end',
      'sonrası': 'sonrası' /* part of an error message, translated later */,
      'hazır': 'ready',
      'ağaca girdi': 'entered the tree',
      'doğdu': 'created',
      'hedef yok': 'no target',
    },
    b: {
      s: 'You deleted the bullet. On the very next line you ask, "Is it still there?" What does it print?',
      o: ['true', 'false', 'Nothing, it gives an error'],
      n: [
        "You asked for it to be deleted, but it hasn't happened yet. The frame isn't over.",
        "[[is_instance_valid]] doesn't give an error even for a deleted node. It just says false.",
      ],
      a: "[[queue_free()]] doesn't delete the bullet right away, it deletes it when the frame ends. While the lines below run, the bullet is still there. On the next frame it's gone, so check before you use it.",
    },
    nasil: [
      '[[is_instance_valid]] asks whether the object still exists. It was just made, so [[true]].',
      "[[free()]] removes it right away. The variable is still there but the object isn't, so [[false]].",
      "[[queue_free()]] waits for the end of the frame. That's why the next line still runs.",
      '[[_exit_tree]] runs when the node leaves the tree.',
    ],
    k: `The lifecycle is everything that happens to a node from the moment it's created until it's deleted. Along the way, Godot calls certain functions for you at certain moments.

Think of a bullet. It's created, it enters the scene, it moves every frame, and in the end it's deleted. Which function you put your code in depends on when that code needs to run:

- [[_init()]]: the node has been created but isn't in the tree yet.
- [[_enter_tree()]]: it entered the tree. Runs for the parent first, then for the children.
- [[_ready()]]: the node is ready. Runs for the children first, then for the parent.
- [[_process(delta)]]: runs on every drawn frame. Good for visuals and menus.
- [[_physics_process(delta)]]: runs 60 times per second unless you change the setting. Used for movement and collisions.
- [[_exit_tree()]]: runs when the node leaves the tree.

By the time the parent's [[_ready()]] runs, all of its children are ready. That's why code that reaches for the children usually goes there.

### Deleting

[[queue_free()]] puts the node in line to be deleted. The deletion happens at the end of the frame, so the lines below still run. If you don't want them to, write [[return]] right after it:

~~~
func hit():
    health -= 1
    if health <= 0:
        queue_free()
        return
    print("the crate cracked")
~~~

When the crate's health runs out, "the crate cracked" isn't printed, because [[return]] ended the function.

### A target that's gone

While a bullet chases an enemy, the enemy can die. When that happens, [[target]] doesn't turn into [[null]] by itself. It keeps pointing at the deleted object, and if you use it you get a "previously freed" error. Before you read its position, check it with [[is_instance_valid(target)]].

### Set it up before you add it

As soon as you call [[add_child()]], the new node's [[_ready()]] runs. Set values like health and position before that line.`,
    gorev: `Make a bullet that chases its target. [[speed]], [[lifetime]], [[target]] and [[direction]] are ready.

- It should move [[speed]] pixels per second. If it has a target, it turns toward it. If not, it keeps going in [[direction]].
- If the target dies on the way, the game shouldn't give an error, and the bullet should fly on in its last direction. [[is_target_valid()]] should tell whether the target is still there.
- It should delete itself after [[lifetime]] seconds. On the frame its lifetime ends, it shouldn't move at all.
- When it leaves the tree, inside [[_exit_tree()]], it should print [["bullet gone"]].

Do the movement inside [[_physics_process]].`,
    hints: [
      "What does the bullet do in one frame? Put it in order. Which of those shouldn't happen if its lifetime is over?",
      "Lower the lifetime, and if it's over, delete the bullet and leave. If there's a target, turn the direction toward it. Move last. Use both positions on the map to find the direction, because their parents may be different.",
      '[[direction = global_position.direction_to(target.global_position)]], [[position += direction * speed * delta]]. For the target, [[return is_instance_valid(target)]].',
    ],
    testler: {
      'Ömrü zamanla azalır, dolunca silinir': "Its lifetime goes down, and it's deleted at the end",
      'Yarım saniyede yaklaşık 100 piksel': 'About 100 pixels in half a second',
      'Hedefe döner': 'It turns toward the target',
      'Hedef silinince yoluna devam eder': 'It keeps going when the target is deleted',
      'Ömrü bitmeden silinmez': "It isn't deleted before its lifetime ends",
      'Ömrü bitince silinir ve hareket etmez': "When its lifetime ends, it's deleted and doesn't move",
      'Ağaçtan çıkarken "mermi gitti" yazdırır': 'It prints "bullet gone" when it leaves the tree',
      'Yolu yetince hedefin yerinde duruyor ve vuruyor': 'Stops on the target and hits when it can reach it',
      'Yolu yetmiyorsa sadece yaklaşıyor': "Only gets closer when it can't reach it",
      'Bir sonraki karede vuruyor': 'Hits on the next frame',
      'Yolu tam yetince de vuruyor': 'Also hits when the distance is exactly enough',
      'Silinmeyi beklerken bir daha vurmuyor': "Doesn't hit again while waiting to be deleted",
      'Ömrü biten mermi vurmuyor': "A bullet whose lifetime is over doesn't hit",
      'Silinmeyi bekleyen hedefe vurmuyor': "Doesn't hit a target that's waiting to be deleted",
      'Geri sayar': 'Counts down',
      'Biter ve durur': 'Finishes and stops',
      '0.6 saniyede durur': 'Still there after 0.6 seconds',
      '1.2 saniyede silinir': 'Deleted after 1.2 seconds',
      'Silineni atlar': 'Skips the deleted one',
      'Kimse kalmadı': 'Nobody left',
    },
    mesaj: { '_exit_tree içinde "mermi gitti" yazdır': 'Print "bullet gone" inside _exit_tree' },
    js: { 6: EXIT },
    ozet: 'The damage number that pops up over an enemy also deletes itself when its time is up.',
    c: [
      [
        '`_init` runs first. `_ready` runs in the children first, then in the parent.',
        [
          'The parent waits until its children are ready.',
          'The child is created inside `_init`, and "init" is printed before that.',
        ],
      ],
      [
        "The order you write the functions in the file doesn't matter. Godot calls `_init` first, then `_enter_tree`, and `_ready` last.",
        [
          "That's the order in the file. Godot doesn't look at it.",
          'A node has to enter the tree before it can be ready.',
          'A node has to be created before it can enter the tree.',
        ],
      ],
      [
        '`queue_free()` puts the node in line to be deleted, and that happens at the end of the frame. Until then the orc is still around.',
        [
          "The orc hasn't been deleted yet. It's waiting for the end of the frame.",
          'The request is recorded right away. Only the deletion itself waits.',
          "Both answers are the wrong way round. The orc still exists, and it's waiting to be deleted.",
        ],
      ],
    ],
    hg: [
      'An enemy with no health should be removed and print nothing more. This one still prints its health on the way out.',
      'The orc you were targeting is gone, so the game should say "no target". It gives an error while checking the removed orc.',
      'The character should move 120 pixels per second. It covered 1200 in one second.',
    ],
    h: [
      [
        'After `queue_free()` runs, what happens to the rest of the function?',
        "`queue_free()` doesn't end the function. Without a `return` after it, the dead enemy still printed its message.",
      ],
      [
        '`target` was deleted, but the variable is still there. Does the code check that the target still exists?',
        "After the target is deleted, the variable keeps pointing at an object that's no longer valid. Ask `is_instance_valid` before you use it.",
      ],
      [
        'Each of the ten steps is 0.1 seconds, so 1 second passes in total. How much distance is added on each step?',
        'The speed is 120 per second, but 120 was added on every frame. Multiply by `delta` and it moves exactly 120 pixels in a second.',
      ],
    ],
    g: [
      [
        'Write a countdown. On every frame, `_process` should lower `remaining` by the time that passed. When it runs out, `remaining` should be 0.0, `finished` should be sent once, and the timer should stop with `set_process(false)`.',
        'On the last frame the time can drop below 0. Bring it back to 0.0 before you send the signal.',
      ],
      [
        "The explosion effect shouldn't stay on the screen. `_physics_process` already lowers the lifetime. When `lifetime` reaches 0 or less, delete the node with `queue_free()`.",
        'The lifetime may not land exactly on 0. Your condition should catch that too.',
      ],
      [
        "The turret is looking for a target. `choose_target` should return the first node in the list that's still valid. If they've all been deleted, it should return `null`.",
        'A deleted node stays in the list. How do you check each one before you use it?',
      ],
    ],
    zor: {
      title: 'The bullet that jumps over its target',
      gorev: `A fast bullet can't stop when it reaches its target. It jumps over it in one step, turns around, jumps over it again, and ends up jittering around it. Make it hit the target.

- Add [[signal hit(target)]].
- If the distance the bullet covers in one frame is enough to reach the target (the target is that far away or closer), the bullet should move **exactly onto the target**, send [[hit]] with the target, and delete itself.
- If [[_physics_process]] runs once more while the bullet is waiting to be deleted, nothing should happen. The bullet shouldn't move, and [[hit]] shouldn't be sent a second time.
- If its lifetime ends on that frame, it shouldn't hit, even if it could reach the target.
- Another bullet may have killed the target. If [[queue_free()]] was called on the target but it hasn't been deleted yet, [[is_target_valid()]] should also return [[false]]. The bullet then flies straight on.

[[is_queued_for_deletion()]] tells you whether a node is waiting to be deleted.`,
      hints: [
        'The bullet takes a step every frame without asking anything. Which two lengths could you compare before it takes the step?',
        '[[queue_free()]] deletes the node when the frame ends. What does [[is_instance_valid()]] say until then?',
        'In which cases should the function stop right at the start? The target may not be the only one waiting to be deleted.',
      ],
      js: { 6: EXIT },
      ozet: 'When a fast bullet ends up on the other side of a target or a wall in one frame, it\'s called "tunneling". The faster the bullet and the lower the frame rate, the more often it happens.',
    },
  });

  D('grup', {
    yazi: {
      '"Ork"': '"Orc"',
      '# etiketi taşıyan herkes': '# everyone with the tag',
      'puan ': 'points ',
      'kalan: ': 'left: ',
    },
    b: {
      s: "The bullet looks at the name of whatever it hits to tell whether it's an enemy. You tried it on one orc and it worked. Now you've put a second orc in the scene. What happens?",
      o: [
        "The second orc can't be hurt, its name is Orc2",
        'Both take damage, they have the same name',
        "Godot won't add a second orc with the same name",
      ],
      n: [
        "Two nodes side by side can't have the same name. Godot changes the second one.",
        'It does add it, it just changes the name. And that new name is where the problem starts.',
      ],
      a: "Under the same parent, two nodes can't share a name, so Godot calls the second one Orc2. The bullet then doesn't see it as an enemy. For this, you give nodes a tag. In Godot, that's called a **group**.",
    },
    nasil: [
      '[[get_nodes_in_group]] gives you every node in the "coins" group in an array. You don\'t need to know how many there are.',
      "You connect to each coin's signal one by one. The coin doesn't know about you, you listen to it.",
      '[[call_group]] calls the same function on everyone in the group. Here, [[glow(true)]] runs on all of them.',
      'Whichever coin is taken, this function runs.',
    ],
    k: `A group is a tag you give to nodes. You can reach every node with the same tag at once, wherever they are in the tree.

Say a level has thirty lamps, and they should all go out when the power is cut. You don't need to find the lamps one by one. Put them all in the [["lamp"]] group:

~~~
get_tree().get_nodes_in_group("lamp")
get_tree().call_group("lamp", "turn", false)
node.is_in_group("lamp")
~~~

- The first line gives you every node in the group, in an array.
- The second line calls [[turn(false)]] on all of them.
- The third line checks whether this node is in the group.

You add a node to a group in the editor's Groups panel, or with [[add_to_group("lamp")]]. The same node can be in several groups.

If you misspell a group's name, Godot doesn't give an error, it returns an empty list. When something doesn't work, check the group name first.

### Why do names break?

[[if body.name == "Orc"]] only works while there's a single orc, because the second one gets a different name. Check the group for this. If you want to know whether something can take damage, you can ask with [[has_method("take_damage")]].

### Call down, signal up

Look at this line, which reaches the score text from inside the enemy:

~~~
get_parent().get_parent().get_node(
    "UI/Score").text = "10"
~~~

The enemy climbs up twice and looks for the text. Put it in a different level and this path may break.

Here's an arrangement that works well in Godot: the parent knows its child and calls its functions, and the child tells its parent things with a signal. For example, a chest can announce that it was opened, and the level can listen to the chests under it:

~~~
for c in $Chests.get_children():
    c.opened.connect(_on_chest_opened)
~~~

The chest's code doesn't have a single line about the gold text. You can put it in any level.`,
    gorev: `The level has three enemies, and tomorrow it could be thirty. They're all in the [["enemy"]] group. Their script already has [[health]], [[take_damage(n)]], [[freeze(b)]] and [[died(points)]], which is sent when they die.

- When an enemy dies, its points should be added to [[score]] and the [[$Score]] text should update. The enemies don't know about this text, so you'll be the one listening to them.
- [[explosion(center, radius, damage)]]: enemies inside the radius should take damage, including any right on the edge. Return how many enemies were hit.
- [[freeze_all(b)]]: call [[freeze(b)]] on every enemy.
- [[nearest(p)]]: the enemy closest to p. If there are no enemies left, [[null]].`,
    hints: [
      'All four jobs start with the same list of enemies. How do you get that list?',
      'When the game starts, connect a function to the [[died]] signal of every enemy in the group. While looking for the nearest, keep the closest one so far in a variable that starts as [[null]].',
      "To make everyone in a group do something at once, there's [[call_group]]. To find the ones nearby, measure the distance with [[distance_to]].",
    ],
    testler: {
      'Ölen düşman skor getirir': 'A dead enemy adds to the score',
      'Hepsi ölünce': 'When they all die',
      'Grup çağrısı': 'The group call',
      'Düşman kalmayınca null': 'null when there are no enemies left',
      'Düşmandan düşmana sıçrıyor': 'Jumps from enemy to enemy',
      'Uzaktaki ilk düşmana çarpmıyor': "Doesn't strike a first enemy that's too far",
      'Tam sınırdaki düşmana da sıçrıyor': 'Also jumps to an enemy right at the limit',
      'Başladığı yere en yakın olandan başlıyor': 'Starts with the one nearest to the start',
      'Sıradaki, son vurduğuna en yakın olan': 'The next one is the nearest to the last one hit',
      'Sayı sınırında duruyor': 'Stops at the maximum number of hits',
      'Sıfır sıçrayışta kimse vurulmuyor': 'With zero hits allowed, nobody is hit',
      'Öldürdüğü düşmandan da sıçrıyor, puan geliyor': 'Jumps on from an enemy it killed, and the points arrive',
      'Az önce ölen düşmanın üstünden sıçramıyor': "Doesn't jump through an enemy that just died",
      'Silinmekte olan sayılmaz': "One that's being deleted doesn't count",
      'Biri öldü, savaş sürüyor': 'One died, the fight goes on',
      'Bölüm temiz': 'The level is clear',
      'Ork hasar alır': 'The orc takes damage',
    },
    ozet: "Because the enemy doesn't know about the score, you can put the same enemy in every level.",
    c: [
      [
        'The group only counts nodes with the tag, and `get_child_count()` counts every child. When `i` is 1, no tag was given.',
        [
          "The middle node didn't get a tag, so the group has two nodes.",
          'All three nodes were added to the tree. One without a tag is still a child.',
        ],
      ],
      [
        "`call_group` only reaches nodes with that tag. The first orc isn't in the group, so it took no damage.",
        [
          "The first orc has no tag, so the hit didn't reach it.",
          "For the second orc `i` is 1, which is greater than 0. It's in the group too.",
          "It's the other way round. The first orc is the one that isn't in the group.",
        ],
      ],
      [
        "A node can be in many groups, and taking it out of one doesn't touch the others. The orc no longer counts as an enemy, but it still flies.",
        [
          'Only the "enemy" tag was removed. "flying" is still there.',
          'The "enemy" tag was removed with `remove_from_group`.',
          'The group that was removed is "enemy", not "flying".',
        ],
      ],
    ],
    hg: [
      "When the enemy dies, the game should print 10 points. There's an error before the enemy even dies.",
      'There are two orcs in the scene. The game misses one.',
      'Three enemies are still standing. The game says there are none left.',
    ],
    h: [
      [
        'Is the function inside the parentheses of `connect` being called there, or are you only giving its name?',
        'With parentheses, the function runs right then, and Godot tries to connect its result. When you connect, write only the name.',
      ],
      [
        'When the second orc is added, is its name still "Orc"?',
        "Two nodes under the same parent can't both be \"Orc\", so Godot renames the second one. Don't use the name to find out whether it's an orc. Check the group.",
      ],
      [
        'Which group were the enemies added to, and which one is the code looking for? Compare them letter by letter.',
        'If a group name is off by a single letter, Godot doesn\'t give an error, it returns an empty list. The level would count as "cleared" with enemies still in it.',
      ],
    ],
    g: [
      [
        "How many items are left in the room? `count_items` should count the children that are in this group and aren't waiting to be deleted. Use `get_children()`, `is_in_group` and `is_queued_for_deletion()`.",
        'A child has to be in the group and must not be waiting to be deleted. You can ask both in a single `if`.',
      ],
      [
        'The door opens when all the enemies are dead. `watch_enemy` should connect to the `died` signal of every enemy. Each death should lower `remaining`, and the last one should send `cleared`.',
        "Write a separate function that does the lowering, and connect it to every enemy's signal. Which number tells you the last one died?",
      ],
      [
        "The bullet doesn't know what it hit. If the target has a `take_damage` function, `hit` should call it with `n` and return `true`. If not, it should just return `false`.",
        "You don't need to ask for the target's class. `has_method` tells you whether an object has a certain function.",
      ],
    ],
    zor: {
      title: 'Chain lightning',
      gorev: `Give the player a new spell: lightning strikes an enemy, jumps from it to the one nearby, and from there to the next.

Add the function [[chain(start, reach, max_hits, damage) -> int]]. It should return how many enemies were hit.

- It should strike the enemy nearest to the point [[start]] first.
- After that, it should always jump to the enemy nearest to **the last one it hit**.
- Each jump, including the first strike, can be at most [[reach]] pixels. Exactly [[reach]] is fine too. If nobody is that close, the lightning ends.
- The same lightning shouldn't hit an enemy twice.
- It should hit at most [[max_hits]] enemies and deal [[damage]] to each.
- An enemy that just died stays in the group until the frame ends. The lightning shouldn't strike it or jump through it.

[[is_queued_for_deletion()]] tells you that a node is waiting to be deleted.`,
      hints: [
        'Your [[nearest]] function does half the work. But this time it needs to leave some enemies out.',
        'Keep two things in mind: where are you now, and who have you hit? Both change with every jump.',
        'The lightning can end for three reasons. List all three. Does your loop stop for each of them?',
      ],
      ozet: 'In the Diablo series and Warcraft III, the "Chain Lightning" spell jumps from enemy to enemy. Players wait for the pack to bunch up before they cast it.',
    },
  });

  D('bekle', {
    yazi: {
      'Açılıyor…': 'Opening…',
      'Başla!': 'Go!',
      '# yavaşça değişim': '# gradual change',
      '# bitene kadar bekle': "# wait until it's done",
      'İptal': 'Canceled',
      'yüklendi': 'loaded',
      'oyun başladı': 'game started',
      'çorba': 'soup',
      'yumurta': 'egg',
      'ocak yandı': 'stove on',
      'meşgul': 'busy',
      'açıldı': 'opened',
      'harita hazır': 'map ready',
      'başla': 'go',
    },
    b: {
      s: 'A chest waits for a moment and then gives 50 gold. The player got excited and pressed the button three times before the wait was over. How much gold do they end up with?',
      o: ['150', '50', '100'],
      n: [
        'For the chest to open only once, there would have to be a line that checks for it. The code has no line like that.',
        'All three presses started [[open()]]. None of them got lost.',
      ],
      a: "[[await]] doesn't stop the game, it only makes that function wait. Three presses started [[open()]] three times. All three waited, and each gave 50 gold! If you note in a variable that the chest has started opening, you can turn away the presses that follow.",
    },
    nasil: [
      'The third number in [[range]] is the step. With -1 it counts down: 3, 2, 1.',
      '[[create_timer]] starts a one-second timer. [[await]] makes this function wait for it while the game keeps going.',
      "A tween changes a value gradually. The door's [[position]] becomes (0, 50) in half a second.",
      'The tween sends [[finished]] when it\'s done. Without this line, "open" would be printed while the door is still moving.',
    ],
    k: `[[await]] makes a function wait until a signal arrives. Meanwhile the game keeps going, and it still accepts new presses. When the signal arrives, the function continues from the line where it left off.

When the player dies, the text "You lost" should show for a second, and then the level should start over:

~~~
func game_over() -> void:
    $Text.text = "You lost"
    await get_tree().create_timer(1.0).timeout
    get_tree().reload_current_scene()
~~~

- [[create_timer(1.0)]] creates a one-second timer.
- [[timeout]] is the signal it sends when the time is up, and [[await]] waits for it. If you forget either one, the code carries on without waiting at all.
- One second later the last line runs and the level is loaded again.

You can also wait for another function that has an [[await]] in it: [[await open_door()]]. Without the [[await]] in front, the lines below keep running while the door is opening.

### Tween

A tween changes a value gradually over time. For example, a door could slide up in 0.4 seconds and then turn invisible:

~~~
var tw := create_tween()
tw.tween_property($Door,
    "position", Vector2(0, -60), 0.4)
tw.tween_property($Door,
    "modulate:a", 0.0, 0.2)
await tw.finished
~~~

[[tween_property]] takes these in order: the node, the property to change, the value to reach, and the duration. [[modulate:a]] is how opaque the node is. At 0 it's invisible. The [[finished]] signal comes when all the steps are done.

- The steps run one after another. If you want them to run at the same time, write [[tw.set_parallel()]].
- If you want the movement to slow down toward the end, add [[.set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)]] to the end of the line. [[set_ease]] by itself changes nothing.

### What can happen during the wait?

- **The target can die.** If you're going to use it after the wait, check it with [[is_instance_valid]] first.
- **The player can press again.** The function starts over with each press. Keep track of being busy in a [[bool]] variable, and set it before you start waiting.
- **A new wait can start on every frame.** That's why you shouldn't use [[await]] inside [[_process]].

### Try it

Once your chest works, press the button a few times before the wait is over. How many rewards did you get?`,
    gorev: `When the player touches the chest, these should happen in order:

- It says [["Opening…"]] and waits half a second.
- [[$Lid]] slides to [[Vector2(0, -20)]] in 0.3 seconds.
- When the lid stops, it says [["+50"]] and the [[opened]] signal is sent with 50.

[[open()]] starts all of this. Even if the player presses the button three times, the chest should open once and give its gold once.

Also write [[countdown(n)]]. Each number from n down to 1 should show for 0.2 seconds, and at the end it should say [["Go!"]].

All the text appears in the [[$Text]] node. The [[…]] in "Opening…" is a single character, so copy it from here.`,
    hints: [
      'On the second press, how will [[open()]] know that the chest is already opening?',
      "That's what the [[busy]] variable is for. If it's true, leave right away. If not, set it to true. Write the rest in the order the player sees it.",
      'You can create a half-second timer and wait for it with [[await]]. You wait for the tween to finish the same way. [[range]] can count backward too.',
    ],
    testler: {
      'Hemen başlar': 'Starts right away',
      'Yarım saniye bekler': 'Waits half a second',
      '+50 kapak durunca çıkar': '+50 appears when the lid stops',
      'Kapak yolda': 'The lid is on its way',
      'Üç kez basılsa da bir kez açılır': 'Opens once, even with three presses',
      'Geri sayım': 'Countdown',
      'Yeni sayım eskisini susturuyor': 'A new countdown silences the old one',
      'Üç kez basılsa da started bir kez': 'started is sent once, even with three presses',
      'stop_countdown sayımı durduruyor': 'stop_countdown stops the countdown',
      'Durdurunca yeniden sayılabiliyor': 'You can count again after stopping',
      'Sayım yokken durdurmak yazıyı değiştirmiyor': 'Stopping with no countdown leaves the text alone',
      'Sandık açılınca sayım duruyor': 'Opening the chest stops the countdown',
      'Yanıp söner ve görünür kalır': 'Blinks and stays visible',
      'Yavaş dolar, iki kez basmak hızlandırmaz': "Fills slowly, and pressing twice doesn't speed it up",
      'Sonunda haber verir': 'Sends the signal at the end',
    },
    mesaj: {
      'Harfler tek tek gelmeli: başta {0} harf göründü':
        'The letters should come one by one, but {0} showed up at the start',
      'Beklenen sıra: sönük, açık, sönük, açık. Gelen: {0}, {1}, {2}, {3}, {4}':
        'Expected order: off, on, off, on. Got: {0}, {1}, {2}, {3}, {4}',
      'açık': 'on',
      'sönük': 'off',
      'Enerji 0, 1, 3 diye gitmeliydi, gelen: {0}': 'The energy should go 0, 1, 3, but it went {0}',
      "doldu signal'i gelmedi": 'The filled signal never came',
    },
    ozet: 'The "walk, stop, talk" order of a cutscene and the break between enemy waves are both written with <code>await</code>.',
    c: [
      [
        '`await` only makes its own function wait. `_ready` carries on without waiting, so 2 is printed before 3.',
        [
          'While `work()` waits, `_ready` doesn\'t stop. It moves on to the "2" line.',
          '`print("1")` comes before the wait, so it runs right away.',
        ],
      ],
      [
        '`_ready` starts both and carries on without waiting. After that, whichever time runs out first prints first.',
        [
          'Both dishes are waiting, but "stove on" is printed right away.',
          'The soup went on first, but it takes 0.3 seconds. The egg takes 0.1.',
          "`_ready` doesn't wait for the food, so the stove message comes first.",
        ],
      ],
      [
        "The first call set `busy` to true and started waiting. The second one saw that and left right away. The chest can't open twice.",
        [
          'On the second call `busy` is true, so it never gets to the "opened" line.',
          '"opened" comes 0.1 seconds later. "busy" is printed without any wait.',
          'When the first call came, `busy` was still false, so it went through.',
        ],
      ],
    ],
    hg: [
      'The game should start when loading is done. This one starts without waiting.',
      "The platform's position should be printed after it slides 50 pixels and stops. It's printed before it even moves.",
      'The game should start when the map is ready. It starts before that.',
    ],
    h: [
      [
        "There's a wait inside `load_game`. Does `_ready` wait for it to finish?",
        'The game started before the map was loaded. If you want a function that waits to finish first, write `await` in front of the call too.',
      ],
      [
        'Is the movement over when the position is printed? Look for a line that really waits.',
        "Writing the signal's name isn't enough to wait for it. Without `await`, the code carried on and read the position before the movement started.",
      ],
      [
        'It was supposed to wait 0.3 seconds. Is `await` waiting for a signal here, or for the timer itself?',
        '`create_timer` gives you the timer itself. What you wait for is its `timeout` signal. Without it, `await` went straight through.',
      ],
    ],
    g: [
      [
        'Give the dialogue box a typewriter effect. `write` should empty the text first, then add the letters to `label_text` one by one, 0.05 seconds apart. At the end, it should send `done`.',
        'If you go through a string with `for`, you get one letter each time around. Should the wait be inside the loop or outside it?',
      ],
      [
        'The character should blink when it takes damage. `blink` should do this `n` times: set `is_shown` to false, wait 0.1 seconds, set it to true, wait another 0.1 seconds.',
        'One blink has two waits: one while hidden, one while visible.',
      ],
      [
        "The ability should charge up slowly. `fill` should raise `energy` to 3 one at a time, waiting 0.1 seconds before each step. At the end it should send `filled`. A second call while it's still filling should do nothing.",
        'When should `filling` be true, and when should it go back to false? The second call can come during the first wait.',
      ],
    ],
    zor: {
      title: 'Tangled timers',
      gorev: `The player presses "restart" while the countdown is still running. Now two countdowns run on the screen at once: 9, 3, 8, 2...

- If [[countdown(n)]] is called again during a countdown, the old one should stop. It shouldn't change the text again.
- Add [[stop_countdown()]]. If a countdown is running, it should stop, and the text should become [["Canceled"]]. If there's no countdown or it's already over, it should do nothing.
- Add [[signal started]]. It should be sent once when the countdown reaches the end, at the moment it says [["Go!"]]. A countdown that was stopped shouldn't send it.
- If [[open()]] is called during a countdown, the countdown should stop and only the chest's text should show. "Canceled" shouldn't appear.`,
      hints: [
        "You can't stop a function from the outside while it's waiting on [[await]]. When it wakes up, it has to decide for itself whether to go on.",
        'When a countdown wakes up, it should be able to ask, "Am I still the current one?" If you only keep a [[true]] or [[false]], the old one also thinks it\'s current once a new one starts.',
        'Let every new countdown raise a shared number by one. When an old countdown wakes up and looks at that number, what can it tell?',
      ],
      ozet: "In the lobby of a multiplayer game, a countdown starts when everyone is ready and stops when someone backs out. If the old countdown isn't silenced, the match starts when nobody's ready.",
    },
  });

  D('sahneuret', {
    yazi: {
      'çubuk: ': 'bar: ',
      'const OK := preload("res://ok.tscn")': 'const ARROW := preload("res://arrow.tscn")',
      'OK.instantiate()': 'ARROW.instantiate()',
      '# kalıptan kopya': '# a copy of the scene',
      'ekranda ': 'on screen: ',
    },
    b: {
      s: 'You made a slime with 10 health. The slime sets up its health bar when it enters the game. What number does the bar show?',
      o: ['3', '10', '0'],
      n: [
        'The 10 is written last. The bar has already been set up before that line.',
        "[[health]] isn't empty. A slime is created with 3 health.",
      ],
      a: "As soon as you call [[add_child]], the slime enters the tree and its [[_ready()]] runs. That's where the bar was set up, with 3, and you wrote the 10 afterwards. Swap those two lines and it's fixed.",
    },
    nasil: [
      "[[preload]] loads the arrow scene from its file. It's a template, there's no arrow in the game yet.",
      '[[$Clock]] is a Timer. Once started, it sends [[timeout]] each time it runs out, and [[shoot]] runs.',
      '[[instantiate()]] makes a new arrow from the template.',
      'Set its values and connections before you add it to the scene.',
      "[[add_child]] puts the arrow in the scene. The arrow's [[_ready]] runs now and sees a speed of 300.",
    ],
    k: `A PackedScene is a scene you've saved. You prepare the scene once, then make as many copies of it as you like with [[instantiate()]]. Each copy has its own nodes and its own values.

Think of a turret that shoots. You save the bullet once as [[bullet.tscn]], and the turret creates a new one with every shot:

~~~
const BULLET := preload("res://bullet.tscn")

func shoot(place: Vector2) -> void:
    var b = BULLET.instantiate()
    b.position = place
    b.damage = 4
    add_child(b)
~~~

- [[instantiate()]] creates the new bullet, but it isn't in the game yet.
- The next two lines set its place and its damage.
- [[add_child()]] adds the bullet to the game.

### Why does the order matter?

The moment [[add_child()]] runs, the new node's [[_ready()]] runs too. If the health bar is set up there, it reads whatever the health is at that moment. That's why you set starting values like health and position before you add the node.

### Three ways to get the scene

- [[preload]] gets the scene while the script is loading. The path has to be fixed.
- [[load]] gets it when the code reaches that line. If the scene is big, the game may freeze for a moment.
- With [[@export var scene: PackedScene]], you drag and drop the scene in the editor. You can swap the slime for an orc without changing the code, so this is often the most convenient one.

### Where should you add it?

If you make the bullet a child of the player, it slides along when the player walks and turns when the player turns. Add the things you create under a separate node. In this lesson, the slimes go under [[$Enemies]]. You can count them there too, with [[get_child_count()]].

### Creating at regular intervals

Put a Timer node in the scene. Each time its time runs out, it sends the [[timeout]] signal, and you start it with [[start()]]. In this scene, the timer is called [[$TimerNode]].`,
    gorev: `Slimes should come out of the cave. The scene is ready in [[SLIME]]. A slime has a [[health]] variable and a [[died]] signal that it sends when it dies.

- [[spawn(health)]]: make a slime with the given health and return it. It should appear at [[$Point]] and be added under [[$Enemies]]. The slime records its health when it enters the game, and what it records should be the health you gave it.
- When a slime dies, [[dead_count]] should go up by one.
- [[start_game()]]: start [[$TimerNode]]. Each time it runs out, a slime with 3 health should appear. There should be at most [[max_count]] slimes at once, and when one dies a new one can come.

The [[spawn]] you're given is only half done, and its lines are in the wrong order too.`,
    hints: [
      'What does the slime need to know at the moment it enters the game? Write those before [[add_child]].',
      'First the copy, then the health, the place and the signal, and [[add_child]] last. Connect to the timer once, inside [[_ready()]]. [[$Enemies]] knows how many slimes there are.',
      "[[s.died.connect(func(): dead_count += 1)]]. In the timer's function, put [[spawn(3)]] under [[if $Enemies.get_child_count() < max_count:]].",
    ],
    testler: {
      "Ayarlar _ready'den önce verildi": 'The values are set before _ready',
      'Enemies altına eklendi': 'Added under Enemies',
      'Ölüm sayılıyor': 'Deaths are counted',
      'Kendi çıkan slime 3 canlı': 'A slime from the timer has 3 health',
      '1.25 saniyede 2 slime': '2 slimes in 1.25 seconds',
      'En çok 3 tane': 'At most 3',
      'Ölenin yerine yenisi gelir': 'A new one replaces a dead one',
      'Öldüğü yerde ikiye bölünüyor': 'Splits in two where it died',
      'Tek darbede ölen 5 canlı slime': 'A slime with 5 health killed in one hit',
      '1 canlı slime bölünmüyor': "A slime with 1 health doesn't split",
      'Yaralı slime bölünmüyor': "A wounded slime doesn't split",
      '4 canlı slime toplam 7 ölüm eder': 'A slime with 4 health makes 7 deaths in total',
      'Sayı max_count üstündeyken yenisi gelmiyor, düşünce geliyor':
        'No new ones while the count is above max_count, but they come once it drops',
      'İki kutu': 'Two boxes',
      'Eskiler siliniyor': 'The old ones are deleted',
      '6 mermi': '6 bullets',
      'Çeyrek turla dizilir': 'Placed a quarter turn apart',
      'En yeni ikisi kalır': 'The two newest stay',
      'Sınır aşılmadıysa dokunma': 'Nothing is deleted under the limit',
    },
    mesaj: {
      'get_child({0}): böyle bir çocuk yok (çocuk sayısı {1})':
        "get_child({0}): there's no such child (number of children: {1})",
      'get_child({0}): böyle bir çocuk yok (çocuk sayısı {1}) (test kodunu çalıştırırken)':
        "get_child({0}): there's no such child (number of children: {1}) (while running the test code)",
    },
    ozet: 'Bullets, explosions and the boxes in an inventory are all created from scenes while the game is running.',
    c: [
      [
        '`_ready` ran as soon as `add_child` was called, and it saved the old value. The 9 came later. Set things up before you add the node.',
        [
          '`first` was saved inside `_ready`, and `d` was still 1 then.',
          '`d` became 9 on the line before the last, and the second number reads it.',
        ],
      ],
      [
        'The bullet is your child, so when you walked, it slid to 30 on the map with you. This is why you put bullets under a separate node, outside the player.',
        [
          '`position` is measured from you. The bullet never moved relative to you.',
          "The parent moved 30 pixels, and the child's place on the map moves with it.",
          'These two are swapped. The first line prints the place relative to you.',
        ],
      ],
      [
        'When the limit is reached, no new ones are added. Deleting one makes room, the next call fills it, and the count is 2 again.',
        [
          'Three of the five calls ran into the limit.',
          '`spawn()` was called once more after the deletion.',
          "The `>= max_count` check doesn't let the count go above 2.",
        ],
      ],
    ],
    hg: [
      'Three copies of the mold should be added to the scene. The first one goes in, but the second one gives an error.',
      "Three slimes should stand 40 pixels apart. They're all on top of each other.",
      'All bullets should go under the `Bullets` node. Four were made, but there are none in there.',
    ],
    h: [
      [
        'The loop runs three times. Does `add_child` get a different node each time?',
        "You can't add the same node twice, because a node has only one parent. `duplicate()` gives you a new copy each time.",
      ],
      [
        'How is the position of the three slimes worked out? Does the loop counter come into it?',
        'The three slimes were on top of each other, so it looked like there was only one on the screen. Multiply the position by the loop counter and they line up side by side.',
      ],
      [
        'The counting happens inside `Bullets`. Are the bullets really being added under it?',
        'Without a node in front, `add_child` adds to the node that has the script. `Bullets` would stay empty, and a limit like "at most 10 bullets" would never do anything.',
      ],
    ],
    g: [
      [
        'Redraw the inventory boxes. `boxes` should first delete the old children with `queue_free`, then add `n` `Label` nodes. Their texts should go "1", "2", "3" in order.',
        '`for i in n` starts from 0, but the first text should be "1". `text` needs a string.',
      ],
      [
        'The boss fires its bullets in a ring. `ring` should create `n` `Node2D` nodes, place them evenly on a circle with radius `r`, and add them as children. The first one goes on the right. `Vector2.RIGHT.rotated(angle)` will help.',
        'A full turn is `TAU`. Divide it by the number of bullets to get the angle between two of them.',
      ],
      [
        "Don't let the bloodstains pile up on the floor. If there are more than `max_count` children, `clean` should delete them with `free()`, starting from the oldest.",
        'The oldest child is at the start of the list. You need to check the count again after each deletion.',
      ],
    ],
    zor: {
      title: 'The splitting slime',
      gorev: `When a slime dies, it should split in two. The small ones should split when they die too, until they're down to 1 health.

- If the slime that died entered the game with **2 health or more**, two slimes should take its place. One that entered with 1 health doesn't split.
- Each small slime's health should be half of what the dead one entered the game with. Drop the fraction: a slime with 5 health leaves two with 2 health.
- The small ones should appear **where the slime died**: one 12 pixels to the left, the other 12 pixels to the right.
- A slime that takes a lot of damage in one hit should split the same way.
- [[dead_count]] should count the deaths of the small ones too.
- Splitting can push the count above [[max_count]]. While it's above, the timer shouldn't bring new ones. Once the count drops, it should bring them again.`,
      hints: [
        "[[died]] doesn't tell you who died. You'll need to pass that along when you connect.",
        'When the slime dies, its [[health]] is 0 or negative. How can you find out what it started with?',
        "[[spawn]] already makes a slime with the right health and listens for its death. What's the only thing missing for the small ones?",
      ],
      ozet: "In Minecraft, a big slime splits into smaller ones when it dies, and the smallest don't split. Players learn to clear some space around them before they hit a big one.",
    },
  });

  D('otoyol', {
    yazi: {
      'Slime avı': 'Slime hunt',
      'Ork avı': 'Orc hunt',
      '# Events.gd: sahneler değişse de yaşar': '# Events.gd: stays alive when scenes change',
      '# bambaşka bir sahnede, adıyla ulaşırsın': '# in a completely different scene, reach it by name',
      'ses ': 'sound ',
      'skor ': 'score ',
      'yazı ': 'text ',
      'tebrikler': 'well done',
      'son': 'end',
      'görev tamam': 'quest complete',
    },
    b: {
      s: "You collected 50 gold in the village. The [[gold]] variable is in the Player's script. When you entered the cave, Godot closed the village scene and opened the cave scene. There's a Player there too. How much gold do you have?",
      o: [
        "0, the 50 gold was deleted with the village's Player",
        "50, variables aren't deleted while the game is open",
        '50, the new Player is a copy of the old one',
      ],
      n: [
        "A variable is deleted together with the node it lives in. The game being open doesn't protect it.",
        "The new Player is created from the scene file. It doesn't know how much gold the old one had.",
      ],
      a: "When the scene changes, everything in the old scene is deleted, including the village's Player. The Player in the cave is a new one and starts with 0 gold. For things that shouldn't get lost, you need a node that lives outside the scenes. In Godot, that's called an **Autoload**.",
    },
    k: `An Autoload is a node that's loaded when the game starts and isn't deleted when the scene changes. You keep things there that the next scene will need too, such as gold and settings.

You add a script in Project Settings → Globals → Autoload. Godot puts it under [[/root]], and you can reach it by name from anywhere: [[Events.gold]].

### What is it for?

- **The state of the game:** gold, unlocked levels, settings.
- **Shared signals** (an event bus): parts that are far apart talk to each other through these.

For example, when a key is found in the cave, the text in the corner of the screen should change. The key and the text are in different scenes:

~~~
# Events.gd
extends Node
signal key_found(color: String)

# the key
Events.key_found.emit("red")

# the text (in another scene)
Events.key_found.connect(_show_key)
~~~

The key sends the signal through [[Events]], and the text listens there. Neither one knows where the other is. If you want to add a sound later, you connect it to the same signal, and the key's code doesn't change.

### In this lesson

You'll write the Autoload itself. The [[Scoreboard]] in the scene listens to the [[Events.gold_changed]] signal and shows the number you send.

### How long does it last?

An Autoload lives until the game is closed. When the player goes back to the main menu and starts a new game, the old gold is still there, so you have to write which values get reset. Anything that should survive closing and reopening the game has to be saved to a file as well.

### A common mistake

If you put everything in an Autoload, any part of the game can change the same variables, and it gets hard to find out who lowered the gold. Between a parent and its child, a normal signal is enough.`,
    gorev: `You're writing the script that isn't deleted when the scene changes. It'll be used everywhere under the name [[Events]].

- [[gold]] should never go below 0. When it really changes, [[gold_changed(new_value)]] should be sent. A text far away is listening to it.
- [[spend(n)]]: if there's enough gold, subtract it and return [[true]]. If not, nothing should change and it should return [[false]].
- [[add_quest("Slime hunt", "slime", 2)]]: adds a new quest. The values are its name, the kind of enemy, and how many.
- [[enemy_died(kind)]]: every quest that wants that kind moves forward by one. For a quest that's done, [[quest_finished(name)]] should be sent once, and the quest should leave the list.
- [[quest_count()]]: how many quests are in progress?`,
    hints: [
      'You wrote the gold rule in the setter lesson too. Which three things do you need to keep for a quest?',
      "Keep the quests in an array, with a dictionary for each one. Don't delete elements while you go through the array. Lower them all first, then separate the finished ones from the rest.",
      'Use two [[filter]] calls: [[g["remaining"] <= 0]] and [[g["remaining"] > 0]]. Update the list, and send the signals last.',
    ],
    testler: {
      'Uzaktaki tabela güncellenir': 'The distant scoreboard updates',
      'Sadece değişince haber verir': 'Only sends the signal when it changes',
      'Görev ilerler ve biter': 'A quest moves forward and finishes',
      'Aynı türde iki görev, birer kez biter': 'Two quests of the same kind finish once each',
      'Tam yeten altın harcanabilir': 'You can spend exactly what you have',
      'Bekleyen görev ilerlemiyor, sayılmıyor': "A waiting quest doesn't move forward or count",
      'Önceki bitince başlıyor': 'Starts when the one before it finishes',
      'Aynı düşman yeni göreve sayılmıyor': "The same enemy doesn't count for the new quest",
      'Önceki çoktan bittiyse hemen başlıyor': 'Starts right away if the one before is already done',
      'Aynı görevi bekleyen iki görev, sırayla': 'Two quests waiting for the same one, in order',
      'Aynı anda biten iki görev': 'Two quests that finish at the same time',
      'Oku ve yaz': 'Read and write',
      'Aynı değerde sessiz': 'Silent when the value is the same',
      'İki dinleyici de duyar': 'Both listeners hear it',
      'Başka olay karışmaz': "Other events don't interfere",
      'Eşit puan rekor sayılmaz': "An equal score isn't a record",
      'Bir kez haber verir': 'Sends the signal once',
    },
    ozet: "The script that plays the game's music is usually an Autoload too, so the music doesn't cut out when the scene changes.",
    c: [
      [
        'More than one listener can connect to a signal. They run in the order they were connected.',
        [
          'The sound was connected first, so it also gets the signal first.',
          "The second connection doesn't replace the first one. Both run.",
        ],
      ],
      [
        '`disconnect` removes a single listener, and the others keep listening. The text is no longer connected, so only the sound runs.',
        [
          'The text was disconnected before the signal was sent.',
          'The text is what was disconnected. The sound is still listening.',
          "The text isn't moved to the end. Once it's disconnected, it never gets the signal.",
        ],
      ],
      [
        "A signal doesn't keep old messages. Nobody was listening the first time, so only the second one was heard.",
        [
          "When the first signal went out, the connection hadn't been made yet.",
          'The connected function runs as soon as the signal is sent. It doesn\'t wait for the "end" line.',
          'The connection was made before the second signal, so that one was heard.',
        ],
      ],
    ],
    hg: [
      'The list should be completely empty when the level changes. One item is left behind.',
      "You shouldn't be able to buy a 50-gold item with 30. The game sold it to you, and your gold went below zero.",
      "The quest asks for two slimes. You beat three in one hit, but the quest isn't done.",
    ],
    h: [
      [
        'While the loop goes through the list, it deletes elements from the same list. When "a" is deleted, which position does "b" move to?',
        "When you delete from the list you're going through, the next element slides forward and gets skipped. Go through a copy of the list, or make a new list with `filter`.",
      ],
      [
        'You can buy a 50 gold sword with 30 gold. Does the check look at the price?',
        'The code asked, "Am I in debt?" It should have asked, "Do I have enough?" The player bought the 50 gold sword with 30 gold and dropped to -20.',
      ],
      [
        'The quest needed 2 slimes, and 3 died at once. What did `remaining` become?',
        'When 3 slimes die at once, the counter jumps from 2 to -1 and never lands on 0. The quest would stay open forever.',
      ],
    ],
    g: [
      [
        "Write the `Settings` class that holds the game's settings. `write` should save a setting under its name and send the `changed` signal with the name and the value. If the same value is written again, don't send it. `take` should read a setting, and return `default_value` if there isn't one.",
        'You can keep the settings in a dictionary. Before you send the signal, check both: is that name saved already, and is its value the same?',
      ],
      [
        "Write a small system for listening to events by name. `listen(event, f)` should register the function for that event. `send(event, data)` should call every function registered for it with `data`. If nobody's listening, nothing should happen.",
        "In the dictionary, give each event a list of functions. The first time an event comes up, that list doesn't exist yet. You call the function with `f.call(data)`.",
      ],
      [
        'The game is over. Is it a new record? Inside `report_score`, if `p` is greater than `record_score`, update the record and send the `new_record` signal with `p`. Otherwise do nothing.',
        "A score equal to the record isn't a new record. Change the record before you send the signal.",
      ],
    ],
    zor: {
      title: 'Quest chain',
      gorev: `When a quest finishes, the next one should start by itself: first clear out the slimes, then find the orc chief.

Add [[add_next(after, name, kind, amount)]]. [[after]] is the name of the quest it waits for. The others are the same as in [[add_quest]]. Quest names will always be different.

- When the [[after]] quest finishes, the new quest should start. Until then it shouldn't move forward, and [[quest_count()]] shouldn't count it.
- If the [[after]] quest has **already finished**, the new quest should start right away.
- More than one quest can wait for the same quest. They should all start, in the order they were added.
- The enemy that finishes the previous quest shouldn't count for the one that just started.
- Add [[signal quest_started(name)]]. It should be sent once when each quest starts, including the ones added with [[add_quest]]. When one finishes and another starts, [[quest_finished]] should come first, then [[quest_started]].`,
      hints: [
        'There are three kinds of quests now: in progress, waiting and finished. Right now your code only keeps one of them.',
        "If you don't write down the name of a finished quest, a quest added later can't know whether it still has to wait.",
        "Inside [[enemy_died]], every quest moves forward first, then the finished ones are separated. When should you start the new quest so that the same enemy doesn't count for it?",
      ],
      ozet: 'In games like The Witcher 3 and Skyrim, the next quest lands in your journal by itself when one finishes. The player lives it as a single story, but in the code there are separate quests waiting for each other.',
    },
  });

  D('arayuz', {
    yazi: {
      'Duraklatıldı': 'Paused',
      'Öldün': 'You died',
      'seçildi ': 'picked ',
      '"Oyna"': '"Play"',
      '"Çık"': '"Quit"',
      'bölüm ': 'level ',
    },
    b: {
      s: 'Pressing Esc opens the menu and runs [[get_tree().paused = true]]. The game stops, just as it should. Now the player presses the Resume button in the menu. What happens?',
      o: [
        'Nothing, the button froze too',
        "The game resumes, buttons don't freeze",
        'The menu closes, the game stays frozen',
      ],
      n: [
        "Buttons stop like every other node in the scene. There's no special rule for them.",
        "The button is what would close the menu. It has stopped too, so it doesn't get the press.",
      ],
      a: "[[paused]] stops the whole tree, and the menu is part of the tree. The player can't get out of their own menu. You can tell each node separately what to do when the game is paused. Children follow their parent.",
    },
    nasil: [
      'With [[ALWAYS]], this node keeps working when the game is paused.',
      '[[PAUSABLE]] stops when the game is paused. The snow is a child of this node, but it stops with the game.',
      'When the button is pressed, it sends [[pressed]] and [[stop]] runs.',
      '[[_unhandled_input]] runs when a key is pressed. Use [[event]] to check which one.',
      "The game stops when [[paused]] is true and continues when it's false. [[visible]] hides or shows the button.",
      '[[$Bar]] is a bar. [[max_value]] is the most it can hold, and [[value]] is what it holds now.',
    ],
    k: `Menus and on-screen text are made with Control nodes. A [[Label]] shows text, a [[Button]] can be pressed, and a [[ProgressBar]] draws a bar.

Put them in a Container such as [[VBoxContainer]] and you don't have to set their positions by hand. They arrange themselves when the screen size changes. If you put all of them under a [[CanvasLayer]], they keep their place on the screen when the camera moves.

### Buttons

When a button is pressed, it sends the [[pressed]] signal. This signal doesn't carry a value. If your function expects one, you give it with [[bind]]:

~~~
$Shop/Buy.pressed.connect(buy.bind("potion"))
~~~

Every time the button is pressed, [[buy("potion")]] runs.

### Health bar

A [[ProgressBar]] fills up to [[max_value]] at most, and that starts out as 100. If the limit is 100 and you set [[value]] to 250, it stays at 100. So set the limit first, then the value.

### Reading keys

For things that go on while a key is held, like walking, you ask [[Input.is_action_pressed("right")]] every frame. For things that need a single press, like opening a map, you write [[_unhandled_input(event)]]:

~~~
func _unhandled_input(event: InputEvent):
    if event.is_action_pressed("map"):
        toggle_map()
~~~

[[_unhandled_input]] only gets the presses that the UI didn't use. That way, the character in the background doesn't shoot when the player clicks a button.

[["map"]] is the name of an action, not of a key. You assign keys to actions in Project Settings → Input Map. If you change the key later, the code stays the same.

### Pausing

[[get_tree().paused = true]] stops the nodes in the tree, including the menu. What a node does in the meantime depends on its [[process_mode]]:

- [[Node.PROCESS_MODE_PAUSABLE]]: stops when the game is paused.
- [[Node.PROCESS_MODE_ALWAYS]]: keeps running even when the game is paused.

For example, if you don't want the music to cut out during a pause:

~~~
$Music.process_mode = Node.PROCESS_MODE_ALWAYS
~~~

Unless you set it, children follow their parent. If you set the top node to ALWAYS, the world under it won't stop either. In that case, you need to set the world to PAUSABLE separately.

### A common mistake

If a key opens the menu but doesn't close it, the node that reads the press may have stopped too. The code that pauses and resumes the game has to run while the game is paused.`,
    gorev: `Make a pause menu. The scene has [[$World]], [[$Menu]] and [[$HealthBar]]. Inside the menu there's a [[Resume]] button and a [[Title]] text.

- Esc ([["ui_cancel"]]) should open the menu, and pressing it again should close it.
- While the menu is open the world should stop, and when it closes the world should go on. The title should say [["Paused"]].
- The Resume button should close the menu. The player has to be able to get out.
- [[menu(is_open)]] should open and close the menu, so that other code can call it too.
- [[show_health(health, maximum)]] should fill the bar, and [[maximum]] can be greater than 100. When health is at a quarter or less, the bar's [[modulate]] color should be [[Color.RED]], otherwise [[Color.WHITE]].`,
    hints: [
      "When the game is paused, who will notice that Esc was pressed? What's the only thing that has to stop?",
      'Let this node always run, and make [[$World]] pausable. Check for Esc inside [[_unhandled_input(event)]]. [[$Menu.visible]] tells you whether the menu is open.',
      'Write a single function that opens and closes the menu, and have both Esc and the button call it. Give the bar its largest value first, or the number gets cut off.',
    ],
    testler: {
      'Esc menüyü açar': 'Esc opens the menu',
      'Dünya durur': 'The world stops',
      'Duraklamışken Esc kapatır': 'Esc closes it while paused',
      'Devam düğmesi': 'The Resume button',
      "Üst sınır 100'ü geçebilir": 'The maximum can go above 100',
      'Az canda kırmızı': 'Red at low health',
      'Ayarlar açılınca düğmeler gizleniyor': 'Opening the settings hides the buttons',
      'Esc önce ayarları, sonra menüyü kapatıyor': 'Esc closes the settings first, then the menu',
      'Back sadece ayarları kapatıyor': 'Back only closes the settings',
      'Menü yeniden açılınca ayarlar kapalı': 'The settings are closed when the menu opens again',
      'Ölünce Resume yok, dünya duruyor': "After dying there's no Resume, and the world is stopped",
      'Ölüyken Esc menüyü kapatmıyor': "Esc doesn't close the menu while dead",
      'Ölüyken ayarlardan dönünce Resume gizli': 'Resume stays hidden after leaving the settings while dead',
      'Yeni oyunda menü eskisi gibi': 'The menu works as before in a new game',
      'Düğmeler doğru adla çağırır': 'The buttons call with the right name',
      'Yaralıyken görünür': 'Visible when wounded',
      'Doluyken gizli, vurulunca açılır': 'Hidden at full health, shown after a hit',
      'Basınca ödül gelir, düğme kapanır': 'Pressing gives the reward and disables the button',
    },
    ozet: 'Almost every game has a pause menu. You can use this code in your own project too.',
    c: [
      [
        'When 250 was written, the limit was still 100, so the bar stayed at 100. Set `max_value` first, then `value`.',
        [
          'The limit was 100 at that moment. The 300 came one line later.',
          "A larger limit doesn't fill the bar, it only gives it more room to fill.",
        ],
      ],
      [
        'Each button got its own number with `bind`. `get_child(1)` is the second button, and its number is 2.',
        [
          'Children are counted from 0. Child number 1 is the second button.',
          'The third button would be `get_child(2)`.',
          'The loop only connected the buttons. Just one of them was pressed.',
        ],
      ],
      [
        "When you hide the menu, everything in it disappears from the screen, but the `visible` settings inside don't change. When the menu opens again, they go back to how they were.",
        [
          "The menu is what was hidden. Nobody touched the button's own `visible`.",
          "If a button's parent is hidden, the button doesn't show on the screen either.",
          "The answers are swapped. The button's own setting is printed first.",
        ],
      ],
    ],
    hg: [
      'Pressing the button should pick item number 2. Right now nothing gets picked, and you get an error.',
      "The score should show up in the text on the screen. The text doesn't change, and you get an error.",
      "The bar should turn red at 25 percent health. It's red even with 60 out of 100.",
    ],
    h: [
      [
        '`pick` expects a value. When the button is pressed, is anything sent to it?',
        "`pressed` doesn't send a value along, and `pick` expects one. You give it with `bind(2)` when you connect.",
      ],
      [
        'What type of value does `text` want, and what type is `score`?',
        '`text` wants a string, and Godot refuses the assignment if you give it a number. `str()` turns the number into a string.',
      ],
      [
        'What does 60 / 100 come out as in this code? Both numbers are integers.',
        'When you divide two `int` values, 60 / 100 is zero, so the health bar would always be red. Turn one of the numbers into a `float()` and the fraction is kept.',
      ],
    ],
    g: [
      [
        'Build a level select menu. For each name, `build_menu` should add a `Button` with that name on it. When the button is pressed, `pick` should be called with that name.',
        "`pressed` doesn't tell you which button was pressed. You need to give the name when you connect.",
      ],
      [
        'Show the enemy\'s health above it. `write_health` should display it in the form `"30/100"`. It should hide the label when health is full, and show it otherwise.',
        'The label has to come back when the health drops. If you only write the hiding part, it never shows again.',
      ],
      [
        'The "Claim reward" button should only work once. `single_press` should set the button up: when it\'s pressed, `disabled` becomes true and `f` is called.',
        "If you disable the button right away, nobody can ever press it. Both things have to happen at the moment it's pressed.",
      ],
    ],
    zor: {
      title: 'Menus inside menus',
      gorev: `The menu is getting a settings page. Inside [[$Menu]] there's now an [[Options]] button and a [[Settings]] panel that starts out hidden. The panel has a [[Back]] button in it.

- [[Options]] should open the settings. While they're open, [[Resume]] and [[Options]] should be hidden.
- While the settings are open, Esc or [[Back]] should only close the settings. The buttons should come back, the menu should stay open, and the world should stay stopped. The next Esc should close the menu.
- Some other code may call [[menu(false)]] while the settings are open. When the menu opens again, the settings should be closed and both buttons visible.

The same menu will be used when the player dies. Add [[game_over()]]:

- The menu should open, the world should stop, the title should say [["You died"]], and [[Resume]] shouldn't be visible.
- Esc shouldn't close this menu. If the settings are open, it should still close only the settings, and [[Resume]] should stay hidden.
- [[menu(false)]] means a new game. After that, the menu should work as it did before.`,
      hints: [
        'Esc now does three different things in three different situations. Check which page is open on top and deal with that one first.',
        'Whether a button is visible depends on two things: are the settings open, and is the player dead? You may need to keep both somewhere.',
        "If you show and hide the buttons separately for every event, you'll forget one. What would a function look at if it decided for all of them in one place?",
      ],
      ozet: 'In most games, Esc or the back button always closes the page on top. Players are thrown off when they try to leave the settings and end up back in the game itself.',
    },
  });

  D('bos-g', {
    k: "There's no starting code. If you get stuck, look at the code you wrote in these lessons.",
    gorev: `The scene is empty. There's a single node, and its script is yours. Make it rain gems!

- A new gem should appear every half second.
- The screen is 640 wide. Gems should appear at a random spot at the top and fall down.
- The screen is 360 high. A gem that leaves the bottom should be deleted, or the game gets slower and slower.

There's no ready-made scene for the gem, a plain [[Node2D.new()]] is enough. Every child is drawn as a gem here.`,
    hints: [
      'There are three jobs: create gems, make them fall, and delete them. Start by creating a single gem and making it fall.',
      'Create the gems with a [[Timer]], or with a timer variable inside [[_process]]. Add the new node to the tree with [[add_child()]].',
      'Inside [[_process(delta)]], go through them all with [[get_children()]]. Move each one down, and when [[position.y]] passes 360, delete it with [[queue_free()]].',
    ],
    testler: {
      'Yarım saniyede bir elmas doğar': 'A gem appears every half second',
      'Yukarıdan aşağı düşer': 'It falls from top to bottom',
      'Hep başka yerde belirir': 'It appears in a different place each time',
      'Ekrandan çıkan silinir': 'Gems that leave the screen are deleted',
    },
    mesaj: {
      'Beş saniye bekledim, düşen bir şey görmedim.': "I waited five seconds and didn't see anything fall.",
      'Beş saniyede {0} elmas doğdu, 10 kadar olmalı.': 'In five seconds, {0} gems appeared. It should be about 10.',
      'Beş saniyede {0} elmas doğdu. Çok sık.': "In five seconds, {0} gems appeared. That's too many.",
      'Düşen bir elmas göremedim.': "I didn't see a gem fall.",
      'Bir elmas ekranın ortasında belirdi. Yukarıdan başlasın.':
        'A gem appeared in the middle of the screen. It should start at the top.',
      'Bazı elmaslar olduğu yerde duruyor.': "Some gems aren't moving.",
      'Yeterince elmas doğmadı.': 'Not enough gems appeared.',
      'Bir elmas ekranın dışında doğdu.': 'A gem appeared outside the screen.',
      'Elmaslar hep aynı yerde doğuyor.': 'The gems keep appearing in the same place.',
      'Ekranın altından çıkan elmaslar hâlâ ağaçta duruyor.':
        'Gems that left the bottom of the screen are still in the tree.',
    },
    ozet: 'An asteroid shower or falling obstacles take the same three steps: create, move, delete.',
    plan: [
      'A timer runs out every half second.',
      'Each time it does, a new node appears at a random spot.',
      'On every frame, all the children move down a little.',
      'Any that pass the bottom of the screen are deleted.',
    ],
  });

  D('ara-kilitoda', {
    ara: "Practice task. The scene is ready, and you'll write the rules of the room.",
    k: `If you get stuck, look at the code you wrote in these lessons.

~~~
Room (Node2D)        ← your script is here
├ Enemies (Node2D)
├ Door (Node2D)
└ Left (Label)
~~~

[[slime.tscn]] is ready. When a slime dies, it sends the [[died]] signal and deletes itself.`,
    gorev: `The door closes when the player enters the room. It opens when all the slimes are dead.

When [[start_room(count)]] is called:

- [[count]] slimes should appear under [[Enemies]].
- The door should close: [[$Door.visible]] becomes [[true]].
- The [[Left]] text should show how many slimes are left, like [["3"]]. It should go down with every death.
- When the last slime dies, the door should open, which means it becomes invisible. The [[cleared]] signal should also be sent once.

[[count]] is always at least 1.`,
    hints: [
      'Keep the number of slimes left in a variable. When does this number change?',
      'As you add each slime, connect its [[died]] signal to a function of your own. Lower the number there, and update the text there.',
      "Counting the slimes with [[get_child_count()]] causes a problem: a slime doesn't disappear right after [[queue_free]] is called. It's deleted at the end of the frame.",
    ],
    testler: {
      'Üç slime gelir, kapı kapanır': 'Three slimes appear and the door closes',
      'Biri ölünce 2 kalır, kapı hâlâ kapalı': 'One dies, 2 are left, the door is still closed',
      'Hepsi ölünce kapı bir kez açılır': 'When they all die, the door opens once',
      'Oda ikinci kez de çalışır': 'The room works a second time too',
    },
    ozet: "Rooms in The Binding of Isaac and Hades work like this. Once the door closes, the player can't run away and has to finish the fight.",
  });

  D('boss-g', {
    yazi: { 'Kazandın!': 'You won!', 'Süre doldu': "Time's up" },
    boss: 'Tree Keeper',
    k: `The Keeper doesn't let anyone past who doesn't know the scene tree! This time you'll write the whole **level manager** of a small game. It places the gold, counts what's collected, watches the time and shows the result.

~~~
Game (Node2D)              ← your script is here
├ Coins (Node2D)
├ Duration (Timer, one shot, 2 s)
└ UI (CanvasLayer)
   ├ %Score (Label)
   └ %Result (Label)
~~~

The gold scene, [[gold.tscn]], is ready. It has [[signal taken(value)]], [[var value := 1]] and [[collect()]], and it's in the [["gold"]] group.`,
    gorev: `When [[start_game(positions, values)]] is called, the game should go like this:

- Gold appears at the given positions with the given values, and the time starts.
- [[%Score]] shows the points collected and the total value of the gold, like [["3 / 10"]].
- When all the gold is collected, the player wins. If the time runs out first, they lose.
- When the game ends, [[%Result]] says [["You won!"]] or [["Time's up"]], [[is_finished]] becomes [[true]], and [[finished]] is sent.
- A game ends **once**. Gold collected after the end changes nothing.
- [[start_game]] can be called again, even in the middle of a game. Nothing from the old game should be left.

The tests also look for the names [[score]], [[is_finished]] and [[finished]]. How you split up the rest is up to you.`,
    hints: [
      'Split the work into small functions: [[_on_gold_taken(value)]], [[_write()]], [[_finish(won)]].',
      'Let [[_finish]] be the only thing that ends the game, and start it with [[if is_finished: return]]. For the time: [[_duration.timeout.connect(_finish.bind(false))]].',
      'Keep the total value of the gold in a variable. Look at the value, not at how many pieces there are: [[if score == _sum: _finish(true)]].',
    ],
    testler: {
      'Altınlar yerinde': 'The gold is in place',
      'Toplayınca skor artar': 'Collecting raises the score',
      'Hepsi toplanınca bir kez kazanılır': 'Collecting everything wins once',
      'Süre dolunca kaybedilir': 'Running out of time loses',
      'Bittikten sonra toplama sayılmaz': "Collecting after the end doesn't count",
      'Yeniden başlatılabilir': 'It can be restarted',
      'Yeniden başlayınca skor sıfırlanır': 'Restarting resets the score',
    },
    ozet: 'The main script of a small game usually looks a lot like this. If you build the same scene in Godot, this code works there too.',
    plan: [
      'Start with <code>start_game</code>: delete the old gold, place the new, work out the total value. If the text comes out right, stop and try it.',
      'A function that runs when gold is taken: if the game is over, leave. Raise the score and update the text.',
      'Have a single place where the game can end. Both winning and running out of time call it, and it turns away the second call by itself.',
      'Connect to the timer once, inside <code>_ready</code>. If you connect inside <code>start_game</code>, the second game will have two connections.',
      'Try restarting last: call <code>start_game</code> in the middle of an unfinished game.',
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
