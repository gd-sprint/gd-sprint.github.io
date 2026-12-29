/* mini_tasks.js — yarım saatlik bilgisayar görevleri, İngilizce. Menü adları Godot 4.7.2'nin İngilizce editöründeki gibidir. */
DIL.proje('g-ilk', {
  ogren: [
    'Where things are in the editor',
    'Building a scene, adding nodes, attaching a script',
    'Recognizing the three classic first-day problems',
  ],
  adim: [
    {
      ad: 'Install it and open a project',
      m: "In this task you build the scene from scratch, because that's what teaches you the most on the first day. If you're short on time, download the **Starter file** above: step 2 comes ready, and in step 3 you open the [[walker.gd]] file in the [[scripts]] folder instead of creating a new script.\n\nOn your computer, go to [[godotengine.org]] and get the **Standard** version from the download page. The .NET version next to it is for people who write C#. We tested everything in 4.7.2. A newer 4.x works too, though a menu or two may have moved.\n\nThere's nothing to install. Right-click the zip, choose **Extract All**, and double-click Godot in the folder that comes out.\n\n- The window that opens is the project list. Press the **Create** button.\n- Project Name: [[my-first-game]]. Pick an empty folder for Project Path.\n- Renderer: **Compatibility**. It's enough for a 2D game and also runs on old computers.\n\nWhen the editor opens, the large area in the middle is where you'll see your scene. **Scene** is at the top left with **FileSystem** below it. On the right is the **Inspector**, which shows the settings of whatever you select. At the bottom is **Output**, where your text appears. If you see 3D in the middle, choose **2D** at the top.",
      k: [
        "Godot opened and you're looking at an empty project in the editor",
        'You found the Scene, FileSystem, Inspector and Output panels',
      ],
    },
    {
      ad: 'Add the character and the floor',
      m: "Get the images first: download the **Images only** pack at the top of this page, open the zip and drag the [[assets]] folder inside it onto FileSystem. The images are under [[assets/sprites]]. To keep the pixels from looking blurry, set Default Texture Filter to **Nearest** under Project Settings → Rendering → Textures. Also turn on **Physics Interpolation** under Physics → Common. When it's off, the character looks like it stutters on fast screens.\n\nPress the **2D Scene** button in the Scene panel. You get a [[Node2D]]. With it selected, press F2 and rename it [[Main]].\n\n- With [[Main]] selected, use the **+** at the top of the panel (shortcut Ctrl+A) to add a [[CharacterBody2D]] named [[Player]].\n- With [[Player]] selected, add a [[CollisionShape2D]] inside it named [[Shape]]. On the right, click the Shape field and pick **RectangleShape2D** from the list. Click it again and set Size to 42 and 60.\n- With [[Player]] still selected, add a [[Sprite2D]] named [[Body]]. Drag the [[tilemap-characters_packed.png]] image from FileSystem onto the Texture field. The image has 27 characters. Open the Animation section and set Hframes to 9 and Vframes to 3, and a single character is left. In the Transform section, set Scale to (3, 3) and Position to (0, -6).\n- Go back to [[Main]] and add a [[StaticBody2D]] named [[Floor]]. Inside it put a [[Shape]] that's 972×108 and a [[Body]] with the image [[floor.png]].\n- Add one last [[Sprite2D]] inside [[Main]], named [[Sky]], with the image [[sky.png]]. Drag it up in the tree so it's the first child of [[Main]]. Whatever is higher is drawn first, so the sky stays in the back.\n\nNow select [[Player]] and type 300 and 300 into the Transform → Position boxes on the right. For [[Floor]] use 576 and 594, for [[Sky]] 576 and 324. The sizes don't have to match exactly. Compare with the [[main.tscn]] tree above and make sure the nesting is the same.\n\nSkip [[Flag]] and [[Speech]] in the tree for now. We'll add them in step 5.\n\nSave with Ctrl+S. In the window that opens, choose **Create Folder** and name it [[scenes]]. Save the scene inside it as [[main.tscn]].",
      k: [
        'Apart from Flag and Speech, the scene tree matches main.tscn above',
        'No node has a yellow warning triangle next to it',
        'The character is above the floor, and both are inside the thin frame of the screen',
      ],
    },
    {
      ad: 'Attach a script, see your first text',
      m: 'Right-click [[Player]] → **Attach Script**. Under Template choose **Object: Empty**, or Godot puts ready-made movement code in it. Use the folder icon next to the Path box to create a folder named [[scripts]], and name the file [[walker.gd]]. Then press **Create**.\n\nDelete what\'s inside and start the way you did in the app:\n\n~~~\nextends CharacterBody2D\n\n\nfunc _ready() -> void:\n\tprint("Hello, Godot!")\n~~~\n\nPress F5. The first time, it asks for the main scene. Choose **Select Current**. The game opens, and your text appears in the Output panel at the bottom. F8 stops the game.',
      k: [
        'F5 opens the game, and you can see the character and the floor',
        'The Output panel says "Hello, Godot!"',
        "There's a script icon next to Player in the tree",
      ],
    },
    {
      ad: 'Make it walk',
      m: "Put the example code into [[walker.gd]] and press F5. The character falls to the floor but doesn't react to the arrow keys. Does that look familiar? The speed is 0, just like in the first lesson.\n\nThis time you don't need to go into the code. [[@export]] at the start of the [[speed]] line brings that number out to the Inspector. Select [[Player]], type 200 into the **Speed** box on the right, and press F5 again.\n\nApart from [[if]] and functions, there are only two new things in the code: [[move_and_slide()]] moves the character by its velocity and stops it where it hits something, and [[_physics_process]] calls that 60 times a second.",
      k: [
        'The character falls and stands on the floor',
        'It walks both ways with the arrow keys',
        'You also tried speeds of 50 and 600 and kept the number you liked',
      ],
    },
    {
      ad: 'Give it a goal',
      m: 'The character walks but has nowhere to go. And when it falls off the edge of the floor, it never comes back. We solve both with [[if]].\n\n- Add a [[Sprite2D]] to [[Main]], named [[Flag]], with the image [[tilemap_packed.png]]. Hframes 20, Vframes 9, Frame 111, Scale (3, 3), position (1000, 513). Drag it above [[Player]] in the tree so the character passes in front of the flag.\n- Add a [[Label]] inside [[Player]], named [[Speech]]. Move it above the character\'s head and center the text.\n\n[[walker_goal.gd]] is the example code with three additions. Copy them into your own [[walker.gd]] file:\n\n- The character faces the way it\'s going. The image was drawn facing left, so [[flip_h]] turns on when it goes right.\n- If it falls below the screen, it goes back to where it started.\n- When it passes the flag it says "I made it!". If you go back, the text disappears.\n\nIn the finished project, [[walker.gd]] already looks like this.',
      k: [
        "The character faces the way it's going",
        'It goes back to the start when it falls off the edge',
        'Text appears above its head at the flag',
      ],
    },
    {
      ad: 'Cause three problems on purpose',
      m: "These happen to everyone in the first few days. Cause them now so you'll recognize them later. Undo each one when you're done.\n\n- **An empty gray window.** Either the game opens a different scene or the character is off the screen. To see it, set [[Player]]'s position to (-500, 300). The top left corner of the screen is (0, 0), the bottom right is (1152, 648). If you're in the right scene, right-click [[main.tscn]] in FileSystem → Set as Main Scene.\n- **The character falls through the floor.** One of the two has no collision shape. Clear the shape of [[Shape]] inside [[Floor]] and a yellow triangle appears in the tree. With Debug → Visible Collision Shapes on, you can see it in the game too: whatever has no shape has no outline.\n- **The keys don't work and there's no error.** The script is on the wrong node or the function name is wrong. Delete one letter from [[_physics_process]]: Godot no longer calls it, and it doesn't show an error either. Check the script icon next to [[Player]] first, then this name.\n\nIf you get a red error, start with the top one. The line number is there.",
      k: [
        'You caused all three problems and fixed them again',
        'You saw the outline of the floor in the game with Visible Collision Shapes',
        'The game works again and you saved the project',
      ],
    },
  ],
  ek: [
    'Move the flag to the far left and turn the goal_x comparison around to match',
    'Count from 1 to 5 with a for loop in _ready and watch it in Output',
  ],
  yazi: { 'Merhaba, Godot!': 'Hello, Godot!', 'Vardım!': 'I made it!' },
});
DIL.proje('g-karakter', {
  ogren: [
    'Adding your own actions to the Input Map',
    'Painting a level that collides with TileMapLayer',
    'Attaching the camera to the character',
  ],
  adim: [
    {
      ad: 'Add the actions',
      m: 'Create a new project, with Compatibility again. Go to the Project → Project Settings → Input Map tab.\n\nType [[move_left]] into the **Add New Action** box and press **Add**. Use the **+** on its row, press a key and confirm. Add all five actions in the table this way.\n\nTo keep the files tidy, right-click [[res://]] in FileSystem → Create New → Folder. Four folders are enough: [[scenes]], [[scripts]], [[assets]], [[resources]].\n\nWhen the code uses an action name instead of a key name, you can add a gamepad or change a key right here without touching the code. The names have to match letter for letter: [[Jump]] and [[jump]] are two different actions.',
      k: ['Five actions are in the list, and each has at least one key'],
    },
    {
      ad: 'Bring your own code',
      m: "Make a new scene for [[player.tscn]]. This time the root node is a [[CharacterBody2D]]. Complete the scene from the tree above and attach [[player.gd]].\n\nPaste your final code from the dash lesson here. You used [[ui_left]] and [[ui_right]] there. Change them to [[move_left]] and [[move_right]]. The world in the app was bigger, so the speeds may be too much here. Turn the [[const]] lines at the top into [[@export var]] so you can change the numbers in the Inspector. Then start from the numbers in the example and tune them yourself.\n\nYou also need ground to try the scene. You'll paint it in the next step.",
      k: ['The script was saved with no red lines', 'Speed, gravity and jump are @export and show up in the Inspector'],
    },
    {
      ad: 'Paint the level',
      m: "Download the **Pixel Platformer** pack from kenney.nl (CC0, so you can use it anywhere). Drag the tile image **without spacing** from the zip, named [[tilemap_packed.png]], onto FileSystem. To keep the pixels from looking blurry, set Default Texture Filter to **Nearest** under Project Settings → Rendering → Textures. Also turn on **Physics Interpolation** under Physics → Common. When it's off, the character looks like it stutters on fast screens.\n\nMake a new scene with a [[Node2D]] root named [[Level]]. Add a [[TileMapLayer]] inside it named [[Ground]].\n\n- In the Inspector, put a **new TileSet** in the Tile Set field and click it to open it. Set **Tile Size before you add the image**: it's 18×18 in this pack.\n- Physics Layers → **Add Element**.\n- Drag the image onto the **TileSet** panel at the bottom. When it asks whether to create the tiles for you, say yes.\n- In the same panel choose **Paint** → Physics Layer 0 as the property. If the tile is empty, press F to fill the whole square. Then click each tile that will be ground.\n- Switch to the **TileMap** panel at the bottom, pick a tile and paint it into the scene. Right-click erases, and holding Shift draws a straight line.\n\nDrag [[player.tscn]] from FileSystem into the scene and try it with F6.",
      k: [
        'The character stands on the tiles you painted',
        "It can't pass through a wall tile",
        "There's a gap 8 tiles wide: a jump isn't enough, but a jump and a dash get you across",
      ],
    },
    {
      ad: 'The camera and coyote time',
      m: "Add a [[Camera2D]] inside [[player.tscn]]. Set Zoom to (3, 3) and turn **Position Smoothing** on. If there's no other camera in the scene, the game uses this one automatically.\n\nNow for coyote time. If your code doesn't have it yet, take the [[_coyote_left]] lines from the example. Run off the end of a platform and jump the moment your feet leave it. Try ten times with [[coyote_time]] at 0, then ten times at 0.1. The moments where you say \"I pressed it but it didn't jump\" at 0 are gone at 0.1.\n\nYou can change numbers while the game is running too: press the **Remote** button at the top of the Scene panel, find [[Player]] and change them in the Inspector. These values are lost when you close the game, so write down the ones you like.",
      k: [
        'The camera follows the character smoothly',
        'You felt the difference between coyote_time 0 and 0.1 in your hands',
        'You saved the speed and jump numbers you liked in the scene',
      ],
    },
    {
      ad: 'A beginning and an end',
      m: "Right now you fall forever when you drop into a pit, and the level has no end.\n\nTake the [[_go_to_start()]] function from [[player.gd]]. When the character drops below the [[fall_limit]] line, it goes back to where it started. We also reset the velocity, or it would slam into the ground at the speed it was falling.\n\nPut a flag at the end of the level, named [[Flag]]. Then add two [[Label]] nodes inside a [[CanvasLayer]]: [[TimeLabel]] and [[MessageLabel]]. Right-click both and check Access as Unique Name. Attach [[level.gd]] to the root.\n\nThe clock starts with your first step and stops when you pass the flag. R restarts the level. The best time is in a [[static var]], so it isn't lost when the scene reloads. It's gone when you close the game.\n\nSometimes this number is all it takes to make someone play again. Do a few runs and see where you save time: maybe by crossing a gap without a dash, or by never stopping.",
      k: [
        'You go back to the start when you fall into a pit',
        "The clock doesn't start until you move",
        'You did a run that was faster than your first',
      ],
    },
  ],
  ek: [
    'Add the code from the wall jump lesson too, and paint a narrow chimney for it in the level',
    'Put a second TileMapLayer in the back: decoration tiles with no collision',
  ],
  yazi: {
    '%.1f sn': '%.1f s',
    'Bitti! %.1f sn, en iyin %.1f sn\\nR: yeniden': 'Done! %.1f s, your best is %.1f s\\nR: restart',
  },
});
DIL.proje('g-ses', {
  ogren: [
    'Standing, running and jumping with AnimatedSprite2D',
    'Playing sounds with AudioStreamPlayer',
    'Raising the pitch when coins are collected in a row',
  ],
  adim: [
    {
      ad: 'Bring in the files',
      m: "Open the project from the last task. You're adding to it. If you painted your own level, you don't need the ground in [[level.tscn]]. Put the coins in your own level.\n\nThe character image is in the Pixel Platformer pack: [[tilemap-characters_packed.png]]. For the sounds, download one of the sound packs from kenney.nl. They're all CC0. Pick four sounds from the pack: jump, dash, coin and one to play when the level ends. Keep them all short.\n\nDrag the files onto FileSystem. Double-click a sound file to hear it in the editor.",
      k: ['The character image and four sounds are in the project', 'You listened to the sounds in the editor'],
    },
    {
      ad: 'Three animations',
      m: "Delete [[Body]] in [[player.tscn]] and add an [[AnimatedSprite2D]] in its place, named [[Sprite]]. In the Inspector, put a new **SpriteFrames** in the Sprite Frames field and click it. The panel for editing frames opens at the bottom.\n\nWith [[Body]] gone, the [[$Body.flip_h]] line in [[player.gd]] can't find it and the game shows an error. Delete that line and the comment above it. In a moment, [[hero_sprite.gd]] will take over turning the character.\n\n- Rename the [[default]] animation that's already there to [[idle]]. Add [[run]] and [[jump]] with the button at the top left of the panel. The names are lowercase.\n- Open the character image with the **Add Frames from Sprite Sheet** button, the one with the grid icon. Type the number of columns and rows into the Horizontal and Vertical boxes so the lines fall between the characters. Select the frames and add them.\n- One frame is enough for [[idle]] and [[jump]]. [[run]] needs at least two. Try [[run]] at 10 FPS with Animation Looping on.\n\nThen attach the [[hero_sprite.gd]] file to [[Sprite]]. It decides which animation to play just by looking at the character's velocity and whether it's on the floor. If your character faces the wrong way, change the [[>]] in the [[flip_h]] line to [[<]]. The drawing here faces left, but some face right.",
      k: [
        'idle plays when standing, run when walking, jump in the air',
        'It faces left when it walks left',
        'The image is sharp, not blurry',
      ],
    },
    {
      ad: 'Jump and dash sounds',
      m: 'Add an [[AudioStreamPlayer]] inside [[Player]], named [[JumpSound]]. Drag the jump sound onto the Stream field.\n\nAt the top of [[player.gd]], below the other variables, add the sound:\n\n~~~\n@onready var _jump_sound: AudioStreamPlayer = $JumpSound\n~~~\n\nThen a single line is enough where you jump: [[_jump_sound.play()]]. If you put it where the key is read, it plays even when you press the key in the air for nothing. Put it next to the line where you change [[velocity.y]].\n\nIf the sound is too loud, set Volume dB to -6 or -10.\n\nDo the same for the dash: [[DashSound]], [[_dash_sound]] and [[_dash_sound.play()]] where the dash starts.',
      k: [
        'The sound only plays when you really jump',
        'Pressing the key in the air makes no sound',
        "There's no sound when you press Shift during the dash cooldown",
      ],
    },
    {
      ad: 'A coin sound that rises',
      m: "Build [[coin.tscn]]: an [[Area2D]], a shape, an image. We connect the [[body_entered]] signal inside [[_ready]], as in the Signals lesson.\n\nAdd another [[AudioStreamPlayer]] inside [[Player]], named [[CoinSound]]. Drag the coin sound onto the Stream field, and attach [[coin_sound.gd]] to this node. Then bring [[player.gd]] to its final form in the example: the [[_coin_sound]] line and the [[collect_coin()]] function are new.\n\nThe sound node is on the player, not on the coin. A collected coin is deleted with [[queue_free()]], and a sound inside it would be deleted before it could play.\n\n[[coin_sound.gd]] raises [[pitch_scale]] a little with every coin. If you don't get a coin for 0.8 seconds, it resets. Take three coins in a row, then try again with pauses.",
      k: [
        'The sound of coins taken in a row gets higher',
        'After a one-second wait, the sound starts from the bottom',
        'You played with pitch_step and found what sounds good to you',
      ],
    },
    {
      ad: 'Place the coins',
      m: 'Now fill the level with coins. The example has five groups of three. The coins in a group are close together, so if you take them without stopping, the pitch keeps rising. The groups are far apart, so it resets on the way. The spacing of the coins sets the rhythm of the sound.\n\nCoins also show the player where to go. Two of the groups are on thin platforms, and when you see them you know you have to jump without anyone telling you.\n\n[[level.gd]] decides what happens when you take the last coin. It checks how many coins are left under [[Coins]], and plays the ending sound when there are none.',
      k: [
        'The pitch rises when you collect a group without stopping',
        'Seeing the coins tells you where to go',
        'The ending sound plays once on the last coin',
      ],
    },
  ],
  ek: [
    'Put three footstep sounds in an Array and play one with pick_random() while running',
    'Check whether velocity.y points up or down and add a fall animation next to jump',
  ],
  yazi: { 'Hepsini topladın!\\nR: yeniden': 'You got them all!\\nR: restart' },
});
DIL.proje('g-his', {
  ogren: [
    'Writing a small canvas_item shader',
    'One-shot dust with GPUParticles2D',
    'Squash with a Tween, camera shake and a brief freeze',
  ],
  adim: [
    {
      ad: 'Separate the visuals',
      m: "Open your character project. Add a [[Node2D]] inside [[Player]], named [[Visual]], with its position at foot level (0, 10). Drag the visuals, meaning [[Body]] or your AnimatedSprite2D, into it and subtract 10 from its y value. In the example it ends up at (0, -12). It shouldn't have moved on the screen.\n\n[[player.gd]] still looks for the visuals in the old place. Change the line with [[$Body.flip_h]] to [[$Visual/Body.flip_h]], or the game shows an error when it opens.\n\nIn a moment we'll squash and stretch the character. When the scale is on [[Visual]], only the visuals stretch and the collision shape stays the same. And because it sits at foot level, the feet don't leave the ground when it squashes.\n\nIf you use AnimatedSprite2D, [[hero_sprite.gd]] found the player with [[get_parent()]]. Now [[Visual]] is in between, so change that line to [[get_parent().get_parent()]]. In the example code the visuals are named [[Body]]. If yours is named [[Sprite]], change [[$Body]] in [[visual.gd]].",
      k: [
        'The game works the way it did before',
        "When you set Visual's scale to (1.3, 0.7) in the editor, the feet stay in place",
      ],
    },
    {
      ad: 'Squash and stretch',
      m: "Attach the [[visual.gd]] file to [[Visual]]. [[squash]] changes the scale in an instant, then a [[Tween]] brings it back in a quarter of a second. [[TRANS_BACK]] goes a little too far and comes back, so it feels like rubber.\n\nIf you jump twice quickly, the old tween may still be running. That's why [[kill()]] is called first, or the two would fight over the same scale.\n\nIt stretches when it jumps (0.75, 1.3) and squashes when it lands hard (1.3, 0.7). Add these to your own [[player.gd]]. At the top, below the other variables:\n\n~~~\n@export var hard_landing_speed: float = 150.0\n@onready var _visual: Visual = $Visual\n~~~\n\nIn place of the [[move_and_slide()]] line in [[_physics_process]]:\n\n~~~\n\tvar was_on_floor := is_on_floor()\n\tvar fall_speed := velocity.y\n\tmove_and_slide()\n\tif is_on_floor() and not was_on_floor and fall_speed > hard_landing_speed:\n\t\t_visual.squash(Vector2(1.3, 0.7))\n~~~\n\nAnd where you jump, below the [[velocity.y]] line: [[_visual.squash(Vector2(0.75, 1.3))]].",
      k: [
        'It stretches when it jumps and squashes when it lands',
        "It doesn't squash when it steps down a small step",
        'The scale goes back to (1, 1) every time',
      ],
    },
    {
      ad: 'Dust on landing',
      m: "Add a [[GPUParticles2D]] to [[Player]], named [[Dust]]. Put a new **ParticleProcessMaterial** in the Process Material field. The dust comes from the feet, so this one is at foot level too.\n\n- **One Shot** on, **Emitting** off: only when the code asks, and only once.\n- **Explosiveness** 1: all the particles come out at the same time.\n- In the material: direction (0, -1, 0), Spread 85, initial velocity between 25 and 60, gravity (0, 60, 0), scale between 2 and 4. Make the color an earthy brown. If you leave it white, you can't see it against the clouds.\n\nThere are two lines in the code: [[@onready var _dust: GPUParticles2D = $Dust]] at the top, and [[_dust.restart()]] below the [[squash]] line on a hard landing. To test it, you can also check the Emitting box in the editor with [[Dust]] selected. It bursts once and turns itself off.",
      k: ['Dust comes out at the feet on a hard landing', "There's no dust while walking or standing"],
    },
    {
      ad: 'Flash when hit',
      m: "Select [[Body]], put a new **ShaderMaterial** in the Material field in the Inspector and click it. Create a new Shader from the Shader field that opens, named [[flash.gdshader]]. Write the example code in it.\n\n[[fragment()]] runs for every pixel of the image. [[mix]] blends two colors: with [[flash_amount]] at 0 you get the image itself, at 1 you get plain white. It leaves the transparent parts alone.\n\nCheck the **Local to Scene** box in the Resource section of the material. If you don't, all copies of the scene share one material, and when one is hit they all flash.\n\nAdd the [[take_hit()]] function from the example to your [[player.gd]]. Then put a spike in the level and walk into it.",
      k: [
        'The character turns bright white for a moment when it touches the spike',
        "The transparent area around it doesn't show up as a white box",
        'You saw how it looks with flash_time at 0.05 and at 0.3',
      ],
    },
    {
      ad: 'Shake, freeze and compare',
      m: "Two things are left that give the hit weight.\n\n- **Shake:** Attach [[shaking_camera.gd]] to [[Camera]]. When [[shake()]] is called, the camera moves by a few pixels and settles in a quarter of a second.\n- **Freeze:** [[_freeze()]] almost stops the game for a very short moment. The timer that's waiting isn't affected by this slowdown, or it would delay its own end.\n\nNow for the most important part. Attach [[level.gd]] to the root so the **E** key turns all the effects on and off. Touch the spike once with them on and once with them off. The movement code is the same either way. Only what you see changes.\n\nThen tune it. With the shake at 20 instead of 5, the hit doesn't get stronger, the screen just gets harder to follow. There are smaller events in the game too, so leave the smaller effects for them. If everything shakes, nothing looks important.",
      k: [
        'The game moves the same with the effects off',
        'You described in one sentence how the hit differs with effects on and off',
        'You overdid the shake and brought it back down',
      ],
    },
  ],
  ek: [
    "Attach the same visual.gd file to an enemy so it flashes too when it's hit",
    'Make dust during the dash as well, flying in the opposite direction',
  ],
  yazi: { 'E: efektler %s': 'E: effects %s', 'açık': 'on', 'kapalı': 'off' },
});
DIL.proje('g-hata', {
  ogren: [
    'Reading a red error and the stack',
    'Setting a breakpoint and going line by line',
    'Looking at the scene tree of a running game',
  ],
  adim: [
    {
      ad: 'Set up the broken game',
      m: "Don't bother building the scenes. Download the **Starter file** at the top of this page and choose Import in Godot's project list. It has three scenes and the broken scripts. If you spot the mistakes in [[game.gd]], **don't fix them yet**. The point is to see how to look for a bug more than to find it.\n\nThe game should work like this: you walk around with the arrow keys, each coin is worth 10 points, and you leave a trail of dots that disappear after a second. When you take the last coin it says \"Done!\".\n\nRun [[game.tscn]] with F6. The game will stop as soon as it opens. That's expected.",
      k: ['The game stopped as it opened, and the editor came to the front', 'A line is marked in game.gd'],
    },
    {
      ad: 'Read the red error',
      m: "The **Debugger** opened at the bottom. The message is:\n\n~~~\nInvalid assignment of property or key 'text' with value of type 'String' on a base object of type 'null instance'.\n~~~\n\nRead it from the end: [[null instance]], so there's no node there. The code tried to change the [[text]] of something that doesn't exist. That means [[_score_label]] is empty.\n\nRight below it is the stack (Stack Frames). The top line is where you stopped, [[_show_score]]. The one below called it, [[_ready]]. Click the lines and the editor takes you there. The place where the error blew up isn't the place where the mistake was made: [[_score_label]] gets its value further up, on the [[@onready]] line.\n\nLook at the **Errors** tab too. There's a line there that starts with \"Node not found\" and shows the path it was looking for. Compare the path with the scene tree letter by letter, fix it, and run the game again.",
      k: [
        'You found out which variable the null instance in the message is',
        'You clicked the line below in the stack and went to _ready',
        'You fixed the path, the game opens and says "Score 0"',
      ],
    },
    {
      ad: 'Run it line by line',
      m: "Collect all three coins. The score should be 30, but it's 20. There's nothing red this time, so we'll stop the code and look inside.\n\nIn [[_connect_coins]], click to the left of the line number of [[var coin: Coin = coins[i]]] (or press F9) and a red mark appears. This is called a **breakpoint**. Run the game and it stops right there.\n\n- The current variables are listed on the right side of the Debugger. What is [[i]]?\n- **Step Over**, F10: moves one line ahead without going into the function it calls. **Step Into**, F11: goes in.\n- Go through the whole loop with F10 and note which values [[i]] takes.\n- **Continue**, F12: the game carries on from where it stopped.\n\nWhat was the index of the first element of an array? Fix the loop, then click the mark again to remove it.",
      k: [
        'You saw the variable i in the debugger',
        'You can say which coin is never connected',
        'Three coins give 30 points',
      ],
    },
    {
      ad: 'Look inside the running game',
      m: "This bug is silent: the game looks right but gets slower the longer you play. Run the game and go back to the editor without closing it.\n\nThe **Remote** and **Local** buttons appeared at the top of the Scene panel. Remote is the tree of the game that's running right now. Open [[Trail]] and you'll see it filling up without end. The node count under Debugger → Monitors keeps going up too.\n\nGo back to Local and look at [[_drop_dot]]. A dot is added and nobody deletes it. The [[DOT_LIFETIME]] constant is defined, but it isn't used anywhere. Write the missing line yourself.",
      k: ['You saw Trail filling up in the Remote tree', 'After your fix, the number of dots settled at around 10'],
    },
    {
      ad: 'The last one is yours',
      m: "Three coins, 30 points, the dots disappear. But it doesn't say \"Done!\" when you take the last coin. There's nothing red either.\n\nThis time I won't tell you where to look. You have breakpoints, the variable list and the Remote tree, and that's enough for this one. Don't guess from the code. Stop the game in the right place first and see what the number really is.\n\nThe reason may surprise you when you find it. Still, work on it yourself first. If half an hour has gone by, look at [[game_fixed.gd]]. The reason is written above the fix. It isn't the only right solution, so if yours works in another way, keep it.",
      k: [
        'You stopped the game on the line with the condition',
        'You saw what the number was when you took the last coin',
        'It says "Done!"',
        'You can explain each of the four bugs in one sentence',
      ],
    },
  ],
  ek: [
    'Break the name of a node in your own project and read the error yourself from start to finish',
    'While stopped at a breakpoint, type coins.size() in the Evaluator tab',
  ],
  yazi: { 'Bitti! Skor %d': 'Done! Score %d', 'Skor %d': 'Score %d' },
});
DIL.proje('g-cikis', {
  ogren: [
    'Export templates and presets',
    'Making a Windows and a web build',
    'Reading an error that happens outside the editor',
  ],
  adim: [
    {
      ad: 'Get ready',
      m: "Pick one of the projects you've made so far. The one with the character works well. Its main scene should be set, and it should open with F5 without errors.\n\nIf you don't have a game you want to send, use the example, **Catch the coin**. It's a small twenty-second game: you click the coin before it disappears, and it speeds up as you catch it. It only needs clicks, so it also plays in a phone browser. You can download the **Finished version** at the top of the page and go straight to step 2.\n\nIn Project Settings, on the General tab, type [[0.1.0]] into the **Version** field under Application → Config.\n\nBuild [[build_label.tscn]] and drag it into your main scene. Its root is a [[CanvasLayer]], because what's inside one doesn't scroll with the camera and always stays in the corner of the screen. It shows the version, the system the game is running on, and how many times the game has been opened. That last number is saved under [[user://]], so it tells you whether saving works outside the editor.\n\nOpen the Editor → Manage Export Templates window. If it says you're offline, press **Go Online**. Download the **Windows** and **Web** templates from the list. You only do this once, but every Godot version needs its own templates.",
      k: [
        'The corner says "v0.1.0" and "Windows"',
        'The launch count goes up by one with every F5',
        'The templates show as installed',
      ],
    },
    {
      ad: 'The Windows build',
      m: "Project → Export → **Add** → **Windows Desktop**. If there's no red warning at the bottom, you're ready.\n\nPress **Export Project**. Pick an empty folder **outside** the project folder and name the file [[my-game.exe]]. For the first try, leave **Export With Debug** checked.\n\nThree files appear in the folder: [[my-game.exe]], [[my-game.pck]] and [[my-game.console.exe]]. All of the game's content is in the [[.pck]], so if you only send the [[.exe]], it won't open. Zip the folder when you give it to a friend.\n\nWindows may show a warning for an exe it doesn't know, because your game isn't signed.",
      k: [
        'The game opens with a double click while Godot is closed',
        'The launch count goes up here too',
        'You unzipped it in another folder or on another computer and tried it',
      ],
    },
    {
      ad: 'The web build',
      m: "Add one more preset in the same window: **Web**. Export into an empty folder and name the file **[[index.html]]**. itch.io looks for this name.\n\nDouble-clicking [[index.html]] doesn't work, because the browser won't let the game read its files from the disk. To try it, use the **Remote Deploy** icon at the top right of the editor → **Run in Browser**. Godot starts a small server and shows the game in the browser.\n\nBrowsers don't play sound until the user clicks somewhere. If your game opens with a \"Start\" button, that problem goes away by itself.",
      k: [
        'The game plays in the browser',
        'The corner says "Web"',
        'The launch count goes up when you refresh the page',
      ],
    },
    {
      ad: 'Read an error outside the editor',
      m: "There's no Output panel out there, but you can still see the text.\n\n- **Windows:** Open [[my-game.console.exe]]. A black window comes up next to the game, and [[print]] and errors are written there.\n- **Web:** F12 → Console in the browser.\n\nThe most common reason something works in the editor and breaks outside is upper and lower case. If the file is [[coin.tscn]] and the code says [[res://scenes/Coin.tscn]], the editor opens it on Windows but the exported game can't find it. Do this once on purpose and see which line shows up in the console. If you always use lowercase file names, it won't happen to you.",
      k: [
        'You saw your own version line in the console window',
        'You found the same line in the browser console',
        'You caused the letter-case error, read it in the console, then fixed it',
      ],
    },
    {
      ad: 'Upload to a hidden page',
      m: "Select the files **inside** the web folder and zip them, so [[index.html]] is right there when the zip is opened.\n\nCreate an account on itch.io and make a new project. Choose **HTML** as the kind, upload the zip and mark that it will be played in the browser. Set the size of the game area to match your window: if you never changed it, that's 1152×648.\n\nLeave the visibility on **Draft**. Like this, only you and the people you give the secret link to can see the page, and it doesn't show up in search. Send the link to a friend. If your game needs a keyboard, they should open it on a computer. Catch the coin works on a phone too.",
      k: [
        'The game opens on your itch.io page',
        'A friend played it on their own device',
        'There are no red lines in the browser console',
      ],
    },
  ],
  ek: [
    'Add your own icon and splash screen: Project Settings, under Application',
    'Add touch buttons to the screen (TouchScreenButton) and open the web build on a phone',
  ],
  yazi: {
    'Başla': 'Start',
    'Parayı kaybolmadan yakala.\\nBoşa tıklarsan bir puan gider.':
      'Catch the coin before it disappears.\\nA missed click costs a point.',
    'Para %d': 'Coins %d',
    '%d sn': '%d s',
    '%d para yakaladın.\\n%s': 'You caught %d coins.\\n%s',
    'Yeni rekor!': 'New record!',
    'Rekorun %d.': 'Your best is %d.',
    'Rekor yazılamadı: %s': 'Could not write the record: %s',
    'v%s  %s  açılış: %d': 'v%s  %s  launches: %d',
    'Kayıt yazılamadı: %s': 'Could not write the save: %s',
  },
});
