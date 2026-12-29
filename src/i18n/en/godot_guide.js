/* godot_guide.js — resimli Godot rehberi, proje sayfasının sözlüğü ve indirilen paketlerin yazıları, İngilizce. İçerik projects/guides.js'in karşılığı. */
DIL.icerik('REHBERORTAK', {
  VARLIK: {
    platformer: { 1: 'Character, ground, coins, trees' },
    dungeon: { 1: 'Monsters, items, dungeon walls' },
    arayuzses: { 1: 'Button, confirm and coin sounds' },
    vurus: { 1: 'Hit, step and landing sounds' },
  },
  BELGE: {
    editor: ['First look at the editor'],
    sahne: ['Nodes and scenes'],
    tile: ['Using tilemaps'],
    sekil: ['2D collision shapes'],
    hata: ['Debugging tools'],
    sprite: ['2D sprite animation'],
  },
  ILK5: [
    [
      'Open the project',
      `When you first open Godot, you see the project list. To open a project you downloaded, unzip it into a folder first. Then choose **Import** and pick the [[project.godot]] file inside that folder.

The first launch can take a moment while Godot imports the images.`,
      [
        [
          ,
          'The project list.',
          ['Create: starts an empty project.', 'Import: adds a project you downloaded to the list.'],
        ],
      ],
    ],
    [
      'Get to know five places',
      `The editor has a lot of buttons, but in our projects you'll mostly look at these five places.`,
      [
        [
          ,
          'The editor with our first project open.',
          [
            'Scene: the list of nodes in the game. To change something, select it here first.',
            'The middle area: the scene itself. The mouse wheel zooms, and holding the wheel down while you drag moves you around.',
            'Inspector: the settings of the node you selected.',
            'FileSystem: the files in the project. Double-click a scene to open it.',
            'The run button. Its shortcut is F5.',
          ],
        ],
      ],
    ],
    [
      'Run and stop',
      `**F5** starts the game from the main scene. **F6** runs only the scene you have open, which helps when you're testing a single part. **F8** stops it.

Whatever you write with [[print]] shows up in the **Output** panel at the bottom.`,
      [[, 'The window that opens when you press F5.']],
    ],
    [
      'Change a number',
      `Try this in a project where the movement is already written. The **Finished version** of the "Open Godot, walk the character" task works well. In the starter file the code is empty and the character doesn't walk.

Click [[Player]] in the Scene panel. **Speed** is at the top on the right. Change 200 to 500 and press F5. The character is faster.

Every variable with [[@export]] in front of it in the script shows up here. If you don't like the result, press the curved arrow next to the number and it goes back to the value in the script.`,
      [[, 'The Inspector with Player selected.', ['Speed: the @export variable in walker.gd.']]],
    ],
    [
      'If something goes wrong',
      `- **To undo what you did:** Ctrl+Z.
- **If a panel disappeared:** Editor → Editor Layout → Default.
- **If you see red text:** Start with the top one. It shows the file name and the line number, and a double-click takes you there.
- **If there's a yellow triangle next to a node:** Hold the mouse over it and it tells you what's missing.
- **If you see 3D in the middle:** Click 2D at the top.`,
      [[, 'A floor whose shape was deleted.', ["Shape is empty, that's why it shows a warning."]]],
    ],
  ],
});
DIL.icerik('REHBER', {
  platform: {
    adim: {
      0: [
        [
          ,
          'The Input Map. There are five actions here. This project only needs the first three.',
          ['The name of the action.', 'Add a key.'],
        ],
      ],
      2: [
        [
          ,
          'The Inspector with EdgeCheck selected.',
          ["The ray reaches down to here. If it doesn't touch the ground, the enemy turns back."],
        ],
      ],
      3: [
        [, 'You can also pick the main scene in Project Settings.'],
        [, 'The finished level.'],
      ],
    },
    takil: [
      ['The enemy shakes in place', "EdgeCheck doesn't reach the ground. Increase the y value of Target Position."],
      [
        'I die when I land on an enemy',
        'The player has to be falling and has to be above the enemy. Look at the is_stomp line in enemy.gd.',
      ],
      ['The coin counter says 0 / 0', 'The coins have to be inside the Coins node.'],
      ["The door doesn't end the level", 'Collect all the coins first. The door only works after that.'],
    ],
  },
  arena: {
    adim: {
      0: [[, 'Project Settings → Display → Window.']],
      2: [
        [
          ,
          'The Inspector with crab.tres selected. For a new kind of enemy, duplicate this file and change the numbers.',
        ],
      ],
      3: [
        [, 'The Inspector with Spawner selected.', ['enemy.tscn goes here.', 'The enemy kinds go in this list.']],
        [, "The arena's tree."],
      ],
      6: [[, 'The wave is over and the game is paused. Pick one of the three and the next wave comes.']],
    },
    takil: [
      ['No enemies appear', 'Enemy Scene or Kinds is empty on the Spawner.'],
      ['Bullets swing when I turn', 'The bullet is being added inside Player. It should go in the Bullets node.'],
      [
        'Enemies get stuck behind a rock',
        "_go_around in enemy.gd isn't being called. Also, don't put a rock exactly halfway between two gates.",
      ],
      [
        'The wave never ends',
        'An enemy may have been pushed outside the wall. When two enemies spawn at the same spot at the same time, they push each other. _last_gate in wave_spawner.gd prevents this.',
      ],
      ["The buttons don't work when the panel opens", 'The Process Mode of UpgradePanel should be Always.'],
      ["EnemyKind isn't in the list", "enemy_kind.gd isn't saved, or class_name EnemyKind is missing at the top."],
      ['The character turns upside down when it faces the mouse', 'Call look_at on Aim, not on Player.'],
    ],
  },
  zindan: {
    adim: {
      3: [[, 'The scene looks empty in the editor. board.gd draws the map when the game starts.']],
      4: [[, 'The Inspector with demon.tres selected. Turns Per Step is 2, so it moves every other turn.']],
    },
    takil: [
      [
        '"Identifier not declared" error in the test',
        "Open the project once in the editor. That's when Godot learns the class_name names.",
      ],
      [
        'The screen is completely empty',
        "Board doesn't draw until it has the model. Look at the line in game.gd where the model is passed in.",
      ],
      [
        'I press keys and nothing happens',
        'Check that game.gd is attached to the root of the main scene. If health is 0, the game is waiting for Enter.',
      ],
      [
        "The potion or the scroll doesn't work",
        "You can't use a potion at full health or a scroll with no monster in sight. That's on purpose, so you don't waste them.",
      ],
      [
        'The game always starts on the same floor',
        "It's continuing from the save. To start over, delete dungeon.json: Project → Open User Data Folder.",
      ],
    ],
  },
  bitir: {
    adim: {
      3: [
        [
          ,
          'The start screen and the game screen are in the same scene.',
          ['Menu: the start screen.', 'Play: the game screen.'],
        ],
        [, 'In the editor the two screens overlap. In the game, _show only opens one of them.'],
      ],
    },
    takil: [
      ['"%StatsLabel" not found error', 'Right-click the node and check Access as Unique Name.'],
      [
        'Nothing happens when I press the buttons',
        'Another Control may be on top of them. Set its Mouse Filter to Ignore.',
      ],
      [
        'The buttons look gray and flat',
        "The colors are in the Theme of the root node, Colony. If it's empty the game still works, you just see the default buttons.",
      ],
      ['The meter always says 0', 'perf_meter.gd has to be attached to a Label.'],
    ],
  },
  'g-ilk': {
    adim: {
      0: [
        [
          ,
          'The window you see when Godot opens.',
          ['The Create button.', 'Import: opens a project you downloaded from this page.'],
        ],
      ],
      1: [
        [, 'This is how the Scene panel looks in a new project.', ['The 2D Scene button.']],
        [, 'The window for adding a node.', ['Type its name here.', 'When the right one is selected, press Create.']],
        [
          ,
          'The Inspector with Body selected.',
          ['Drag the image here.', 'How many characters sit side by side in the image.', 'Which character to show.'],
        ],
        [, 'The list that opens when you click the Shape field.'],
        [, "Player's position.", ['Position: x and y.']],
        [, 'The finished tree looks like this.'],
      ],
      2: [[, "The Attach Script window. Don't forget to set the template to Empty."]],
      3: [[, 'The Inspector with Player selected.', ['Change Speed here.']]],
      4: [
        [, "When Floor's shape is deleted.", ['The warning sign. Hold the mouse over it and it tells you why.']],
        [, 'The game with Visible Collision Shapes on. The colored boxes are the parts that collide.'],
      ],
    },
    takil: [
      [
        'The character looks blurry',
        'In Project Settings → Rendering → Textures, set Default Texture Filter to Nearest.',
      ],
      ['All the characters show up at once', 'Body should have Hframes 9 and Vframes 3.'],
      [
        'The character falls through the floor',
        'Player and Floor each need a Shape inside, and both need a shape selected.',
      ],
      [
        "The arrow keys don't work",
        'Is the script attached to Player? Look for the script icon in the tree. Then check whether Speed is 0.',
      ],
    ],
  },
  'g-karakter': {
    adim: {
      0: [
        [
          ,
          'The Input Map with the five actions added.',
          ['Type the name of the new action here.', 'This + adds a key to the action.'],
        ],
      ],
      2: [
        [, 'The TileSet panel. Texture Region should be 18×18.'],
        [, 'The TileMap panel. Pick a tile here, then paint it into the scene.'],
        [, "Our level looks like this. You don't have to paint exactly the same one."],
      ],
      3: [[, 'The Inspector with Camera selected.', ['Zoom (3, 3).']]],
    },
    takil: [
      [
        'The tiles are shifted or cut in half',
        'Tile Size may have changed after you added the image. Set it to 18×18 in the TileSet, then remove the image and add it again.',
      ],
      [
        'The character falls through the ground I painted',
        'The TileSet has no Physics Layer, or that tile has no shape painted on it.',
      ],
      [
        '"The InputMap action doesn\'t exist" error',
        "The action name isn't the same as in the code. Compare them letter by letter.",
      ],
      ['It says "Done!" as soon as the game opens', 'Flag is to the left of Player. Move it to the end of the level.'],
      ['F6 opens the wrong scene', "F6 runs the tab that's open. Switch to the level.tscn tab."],
    ],
  },
  'g-ses': {
    adim: {
      0: [[, 'The finished level. The coins are in groups of three.']],
      1: [
        [
          ,
          'The SpriteFrames panel. The three animations are on the left, the frames of the selected one on the right.',
        ],
      ],
      2: [[, 'The Inspector with JumpSound selected.', ['Drag the sound file here.', "If it's too loud, lower this."]]],
    },
    takil: [
      [
        '"There is no animation with name" error',
        'The animations have to be named idle, run and jump, all in lowercase.',
      ],
      [
        "There's no sound at all",
        "Check whether the Stream field is empty. If it isn't, does the node have the same name as in the code?",
      ],
      ['The picture never changes while running', 'The run animation has only one frame, or its loop is off.'],
      [
        'The coin sound stops before it plays',
        'If the sound node is inside the coin, it gets deleted with it. Move it into Player.',
      ],
    ],
  },
  'g-his': {
    adim: {
      0: [[, "Player's new tree.", ['Visual is inside Player.', 'Body is now inside Visual.']]],
      2: [[, 'The Inspector with Dust selected.', ['Emitting is off.', 'One Shot is on.', 'Explosiveness is 1.']]],
      3: [
        [, 'The test level with the spike.'],
        [, 'Body selected, with the Material section open.', ['The ShaderMaterial goes here.']],
      ],
    },
    takil: [
      ['The character stands inside the ground or in the air', 'Visual should be at (0, 10) and Body at (0, -12).'],
      ['The dust appears once and never again', 'Call restart() in the code instead of using emitting.'],
      [
        "The character doesn't flash when hit",
        "The shader has to be in Body's material, and the parameter has to be named flash_amount.",
      ],
      [
        'The game stays in slow motion after a hit',
        'The true at the end of the create_timer line in _freeze is missing. Without it, the timer slows down too.',
      ],
      ['The collision shape gets squashed too', 'The scale is set on Player. Set it on Visual.'],
    ],
  },
  'g-hata': {
    adim: {
      0: [[, 'The editor with game.tscn open.']],
      1: [
        [
          ,
          'The game stopped. The line with the yellow arrow is in the middle, the red message and the stack are below.',
        ],
      ],
      2: [[, 'The game stopped at a breakpoint. You can see the coins and i variables below.']],
      3: [[, 'The Scene panel while the game is running.', ['The Remote button.']]],
    },
    takil: [
      [
        "The game doesn't stop at the breakpoint",
        'The mark may be on an empty line. Put it on a line with code, then restart the game.',
      ],
      [
        "I can't see the Remote button",
        'It only appears while the game is running. Press F5 and go back to the editor without closing the game.',
      ],
      ["I can't see the variables", 'Click the top line of the stack. The list on its right fills in to match.'],
    ],
  },
  'g-cikis': {
    adim: {
      0: [[, 'Project Settings. The Version field is under Config.']],
      1: [[, 'The Export window is empty the first time. Choose Windows Desktop from Add at the top.']],
    },
    takil: [
      [
        "There's a red template warning in the window",
        "The export templates aren't installed, or they belong to another version. Get them from Editor → Manage Export Templates.",
      ],
      [
        'The exe opens and closes right away',
        "The .pck file next to it may be missing. If that's not it, open console.exe and it tells you why.",
      ],
      [
        'The web version opens an empty page',
        "index.html doesn't work with a double click. Use Run in Browser in the editor.",
      ],
    ],
  },
});
DIL.ekle({
  'Görüntüyü büyüt': 'Enlarge the image',
  'Görüntüyü büyüt: {0}': 'Enlarge the image: {0}',
  'Bitince böyle görünecek.': "This is how it looks when you're done.",
  'Dosyalar': 'Files',
  "Godot'u ilk kez açıyorsan önce şu 5 dakikalık sayfaya bak.":
    'Opening Godot for the first time? Look at this 5-minute page first.',
  'Başlangıç dosyası': 'Starter file',
  "Sahneler ve bozuk script'ler hazır, hataları sen bulacaksın.":
    'The scenes and the broken scripts are ready. You find the bugs.',
  "Sahneler ve görseller hazır, script'lerin içi boş. Kodu sen yazıyorsun.":
    'The scenes and images are ready, the scripts are empty. You write the code.',
  'Takılınca açıp karşılaştırmak için.': "Open it and compare when you're stuck.",
  'Görseller ve sesler': 'Images and sounds',
  'Sadece görseller': 'Images only',
  'Her şeyi sıfırdan kendin kuracaksan.': 'If you want to build everything from scratch yourself.',
  "Zip'i bir klasöre ayıkla. Godot'nun proje listesinde İçe Aktar (Import) de, klasördeki project.godot dosyasını seç.":
    "Unzip it into a folder. In Godot's project list choose Import and pick the project.godot file in that folder.",
  'Başlangıç dosyasıyla gidiyorsan sahne kurma adımları yapılmış gelir. Onları okuyup geçebilirsin.':
    'If you use the starter file, the scene-building steps are already done. Read them and move on.',
  'Klasörlerde ne var?': "What's in the folders?",
  'Görsel ve sesler nereden': 'Where the images and sounds come from',
  "Hepsi Kenney'nin, lisansı CC0. Kendi oyununda da ücretsiz kullanabilirsin.":
    "They're all by Kenney, licensed CC0. You can use them in your own game for free.",
  "Godot'nun kendi belgeleri": "Godot's own docs",
  'Belgeler İngilizce.': 'The docs are in English.',
  'Takıldım': "I'm stuck",
  'Kaydettiysen hazırsın:': "If you saved it, you're set:",
  'Dosya kaydedilmedi. İstersen yeniden dene.': "The file wasn't saved. You can try again.",
  'Bilgisayarda': 'On a computer',
  "Bütün Godot'yu öğrenmen gerekmiyor. Projelerimizi yapmak için bunlar yetiyor.":
    "You don't have to learn all of Godot. This is enough for our projects.",
  "Görüntüler Godot 4.7.2'nin Türkçe editöründen. Editör sende İngilizceyse parantez içindeki adlara bak.":
    'The screenshots are from the English editor of Godot 4.7.2.',
  'İlk projeye geç': 'Go to the first project',
  'Kısa görev, bilgisayarda': 'Short task, on a computer',
  'Proje, bilgisayarda': 'Project, on a computer',
  'Girdi haritası (Input Map)': 'Input Map',
  'Sahneler': 'Scenes',
  'Örnek: {0}': 'Example: {0}',
  'konum': 'position',
  'grup': 'group',
  'Bunların hazır örneği yok. Takılırsan ilgili derse dön ya da derslerin Yardım\'ındaki "Soru sor" kısmına yaz.':
    'There\'s no ready example for these. If you get stuck, go back to the lesson or write in "Ask a question" under Help in any lesson.',
  'A, Sol ok': 'A, Left arrow',
  'D, Sağ ok': 'D, Right arrow',
  'W, Yukarı ok': 'W, Up arrow',
  'S, Aşağı ok': 'S, Down arrow',
  'Boşluk': 'Space',
  'Sol fare tuşu': 'Left mouse button',
  "Sol ok, Godot'ta hazır gelir": 'Left arrow, built into Godot',
  "Sağ ok, Godot'ta hazır gelir": 'Right arrow, built into Godot',
  "Ok tuşları Godot'ta hazır gelir": 'The arrow keys are built into Godot',
  /* indirilen paketler */
  'Sahneler. Bir sahneyi açmak için .tscn dosyasına çift tıkla.': 'Scenes. Double-click a .tscn file to open a scene.',
  'Kodlar. Senin yazacağın yer burası.': 'Code. This is where you write.',
  'Resimler.': 'Images.',
  'Sesler.': 'Sounds.',
  'Ayar dosyaları: tile seti, animasyon ya da düşman türleri.':
    'Settings files: the tile set, animations or enemy kinds.',
  'Ekran kartında çalışan küçük görüntü kodları.': 'Small visual programs that run on the graphics card.',
  'Oyunu açmadan kuralları deneyen script.': 'A script that tests the rules without opening the game.',
  'Projenin bitmiş hali. Takılınca kendi yaptığınla karşılaştır.':
    "The finished version of the project. Compare it with yours when you're stuck.",
  'Bu proje bilerek bozuk. Açınca hata verecek, onu sen bulacaksın.':
    "This project is broken on purpose. It will show an error when you run it, and you'll find out why.",
  'Başlangıç dosyası. Sahneler hazır, scripts klasöründeki TODO yazan yerleri sen dolduracaksın.':
    'The starter file. The scenes are ready. You fill in the places marked TODO in the scripts folder.',
  'NASIL AÇILIR': 'HOW TO OPEN IT',
  "1. Zip'i bir klasöre ayıkla.": '1. Unzip it into a folder.',
  "2. Godot'yu aç, proje listesinde İçe Aktar (Import) de.": '2. Open Godot and choose Import in the project list.',
  '3. Bu klasördeki project.godot dosyasını seç.': '3. Pick the project.godot file in this folder.',
  "4. Oyunu başlatmak için F5'e bas.": '4. Press F5 to start the game.',
  'KLASÖRLER': 'FOLDERS',
  'İlk açılacak sahne:': 'Main scene:',
  'Görseller: Kenney (kenney.nl), CC0. Kendi oyununda da kullanabilirsin.':
    'Images: Kenney (kenney.nl), CC0. You can use them in your own game too.',
  'Sesler bu uygulama için bilgisayarda üretildi. Onları da istediğin gibi kullan.':
    'The sounds were generated on a computer for this app. Use them however you like.',
  '-gorseller': '-images',
  '-bitmis': '-finished',
  '-baslangic': '-start',
});
