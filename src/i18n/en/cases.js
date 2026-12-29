/* cases.js — Oyun dosyaları, İngilizce. İçerik lessons/game_cases.js'in, sözlük ui/scenes/cases_view.js'in karşılığı. */
DIL.icerik('DOSYAHESAP', { HAMLE: { hafif: ['Light hit'], agir: ['Heavy hit'], bekle: ['Waiting'] } });
DIL.icerik('DOSYA', {
  celeste: {
    ad: "What do you do when players say it's too hard?",
    durum:
      "You're making a game about climbing a mountain. The difficulty is part of the story: you want players to fall, get back up, make it, and trust themselves a little more. But some of them never see past the first level because their fingers can't keep up.",
    dene: 'Play it as it is first. Then turn on the assists and see how much the game changes.',
    soru: {
      s: 'How do you put assist settings in the game?',
      o: [
        [
          'Three choices: easy, normal, hard',
          "Easy to build. But players have to label themselves before they've played, and someone stuck in one spot has to make the whole game easier.",
        ],
        [
          'Separate settings for things like speed and health',
          "Everyone changes only the thing they're stuck on. The cost is that some players never experience the difficulty you tuned so carefully.",
        ],
        [
          'No settings, the game is what it is',
          "The game stays the same for everyone. But players whose fingers can't keep up never see what you wanted to say.",
        ],
      ],
    },
    olan: 'Celeste made each setting separate: game speed, stamina, invincibility, skipping chapters. Its designer admits this breaks the game but chooses to leave it to the player. The menu was first called "Cheat Mode". That name was judging people, so they changed it to "Assist Mode".',
    tahmin: {
      s: 'In the first version, players who turned on assists got a small stamp on their save file. What happened to it?',
      o: ['They removed it', 'They made it bigger', 'They turned off achievements when assists were on'],
      a: "The stamp set players who used assists apart from everyone else. The next year they also changed the menu's wording after criticism from players.",
    },
    cep: 'When you add an assist setting, think about its name too. Some players won\'t want to open a menu called "Cheat Mode".',
    kaynak: [['Vice, 2018: the designer on assist mode'], ["Vice, 2019: why the menu's wording changed"]],
  },
  rollerdrome: {
    ad: 'How many things at once?',
    durum:
      'You put roller skates and guns in the same game. The idea is good, but people who try it fall apart: they have to jump obstacles, balance their landings and aim at the same time.',
    dene: 'Try all three jobs at once. Then take one out and play again. Every obstacle you jump reloads two bullets.',
    soru: {
      s: 'One job has to go. Which one?',
      o: [
        [
          'Let the game do the aiming',
          "Players think about when to fire and don't worry about where. People who love precise aiming lose something to master.",
        ],
        [
          'No falling after a bad landing',
          'The flow never breaks. But the tension of nailing a landing is gone, and you may need to bring it back with points.',
        ],
        ['Fewer enemies', 'Players can breathe, but the gun matters less. The idea of mixing two genres gets weaker.'],
      ],
    },
    olan: 'During development the character fell over after a bad landing. They saw that this added little to the game and made it needlessly hard, so they took it out. They wanted a small set of moves that players could master.',
    tahmin: {
      s: 'Which rule tied the skates and the guns together?',
      o: [
        'Doing tricks reloads your ammo',
        'Bullets do more damage when you skate faster',
        'You need a ramp to switch weapons',
      ],
      a: 'If you want bullets, you have to skate. The idea came from a game jam about one mechanic doing two jobs.',
    },
    cep: 'When you join two systems, first make one need the other. Then take out the jobs that are too much.',
    kaynak: [['Geek Culture, 2022: interview with the creative director']],
  },
  swindle: {
    ad: 'Why are the burglars so timid?',
    durum:
      "You made a heist game. The deeper you go, the more money and danger there is. But players grab the first bag, run, and do the same thing again. They win, but they're bored.",
    dene: 'Pick a rule and get 120 gold into the vault. Then change the rule and try again.',
    soru: {
      s: 'Which rule do you add to draw players in?',
      o: [
        [
          'A limited number of nights',
          'Taking a little and running now has a cost. Players who fall behind can feel trapped, and some of them hate that.',
        ],
        [
          'A reward for visiting every room',
          'Bold players love it. But someone who only wants to win keeps running from the first room, because the safe way is still open.',
        ],
        [
          'Every night costs money',
          'The first room alone now loses money, so you have to go in. But players who get caught a few times in a row go broke.',
        ],
      ],
    },
    olan: 'The Swindle set a limit of 100 days. Its developer says this stops players from running off at the first sign of danger. Many people asked for an unlimited mode. The developer tried it, saw the urge to stay in the game disappear, and left it out of the release.',
    tahmin: {
      s: 'In an earlier version, the building protected the entrance you broke through the next time you came. What did players do?',
      o: [
        'They went in through a different entrance',
        'They found new ways to beat the protection',
        'They kept breaking through the same entrance',
      ],
      a: 'Going around was easier, so the smart protection never mattered. In the end this system was cut from the game.',
    },
    cep: 'After you add a rule, ask: what does someone who only wants to win do now?',
    kaynak: [['The Making Of The Swindle, 2016'], ['Geeks With Wives, 2015: interview with the developer']],
  },
  hollow: {
    ad: 'The player is lost',
    durum:
      "You built a big underground world where everything connects. The player found the locked door but can't find the key, and keeps walking through the same rooms. With an arrow they'd find it, but they wouldn't have explored.",
    dene: 'Open two new passages so players waste fewer steps. The key is at the bottom left, the locked door at the bottom right.',
    soru: {
      s: 'What do you do when the player is stuck?',
      o: [
        [
          'Put an arrow on the map',
          'Nobody gets lost. But players watch the arrow instead of the map, and miss the rooms off the path.',
        ],
        [
          'Connect the paths to each other',
          "Players can still get lost, but they don't walk up and down the same hallway. Making the areas fit together is a lot of work for you.",
        ],
        [
          'Put something worth seeing on the wrong path too',
          "Getting lost isn't a waste. But you have to make something new for every corner.",
        ],
      ],
    },
    olan: "Hollow Knight did the last two together. They made as many connections between areas as they could. And so that lost players wouldn't come back empty-handed, they filled the world with small secrets and rare enemies.",
    tahmin: {
      s: 'They cut one of the biggest areas on the map when it was already well under way. Why?',
      o: [
        'There was already too much for players to keep in their heads',
        'Players had a very hard time finding the area',
        "It didn't fit the story",
      ],
      a: 'Finishing it in time was hard too, but one of their main worries was that the world already felt like too much for some players.',
    },
    cep: 'Put something worth seeing in every corner a lost player can reach.',
    kaynak: [['PC Gamer, 2017: Team Cherry on their map']],
  },
  spire: {
    ad: 'How much should an enemy surprise you?',
    durum:
      "You're making a turn-based fighting game. The enemy always shows what it will do this turn. But should the move after that follow a fixed order, or a roll of the dice?",
    dene: 'Fight both enemies. One always follows the same order, the other rolls the dice every turn.',
    soru: {
      s: 'Which one do you pick for the boss?',
      o: [
        [
          'Fixed order',
          'Players plan a few turns ahead and see their own mistake when they lose. But after a few fights they know it by heart.',
        ],
        [
          'Dice every turn',
          'No two fights are the same. But even good players sometimes take three heavy hits in a row and lose.',
        ],
        [
          'Fixed order, but it changes at half health',
          "Players can plan, and the plan breaks once in the middle. If you don't signal the change, it feels unfair.",
        ],
      ],
    },
    olan: "The first game had a lot of randomness. By one player's count, 60% of its bosses picked their moves at random. In the second game that number is zero. The developers explained why: to many players it felt like too much chaos and unfairness in a fight.",
    tahmin: {
      s: 'Once enemies became more predictable, where did the uncertainty go in the second game?',
      o: ["To effects that mess with the player's cards", "To the enemies' health", 'To the paths on the map'],
      a: "Your cards change for that fight. There's still luck, but you see it in your hand and play around it.",
    },
    cep: 'If the dice roll before players decide, they can plan around the result. If they roll after, the plan can fall apart.',
    kaynak: [['Mega Crit newsletter, December 2026: questions and answers']],
  },
});
DIL.ekle({
  '{0} dersinden sonra': 'After the lesson {0}',
  '{0} dersi': 'Lesson: {0}',
  'Oyun adları sahiplerine aittir. Bu uygulamanın o oyunlarla ya da yapımcılarıyla bir bağı yoktur. Buradaki sahneler o oyunlardan alınmadı, bu uygulama için yapıldı.':
    "Game names belong to their owners. This app has no connection to those games or their makers. The scenes here weren't taken from those games. They were made for this app.",
  'Karar senin': 'Your call',
  'Bunun bedeli': 'What it costs',
  '{0} ne yaptı?': 'What did {0} do?',
  'Tahmin et': 'Take a guess',
  'Buldun.': 'You got it.',
  'Aklında kalsın': 'Remember this',
  'Dosyalara dön': 'Back to the files',
  'Bir daha': 'Again',
  'Kural': 'Rule',
  'Denge': 'Balance',
  'Üste ateş': 'Fire high',
  'Alta ateş': 'Fire low',
  'Üç iş birden': 'All three jobs',
  'Nişan almak yok': 'No aiming',
  'Düşmek yok': 'No falling',
  'Düşman yok': 'No enemies',
  "Engelden atla, yarasaları vur. Denge açıksa inerken Denge'ye bas.":
    'Jump the obstacles and shoot the bats. If balance is on, press Balance on the way down.',
  'Çarpma': 'Crashes',
  'Düşme': 'Falls',
  'Kaçan yarasa': 'Bats missed',
  'Şimdi bir işi çıkar, aynı parkuru bir daha oyna.': 'Now take one job out and play the same course again.',
  'Hangisinde elin rahatladı ama oyun hâlâ ilgini çekti?':
    'Which one felt easier on your hands but still held your interest?',
  'Oyun hızı': 'Game speed',
  'Hız %100': 'Speed 100%',
  'Çarpınca biter': 'A crash ends it',
  'Çarpınca devam': 'Keep going after a crash',
  '12 dikenin üstünden atla.': 'Jump over 12 spikes.',
  '{0}. denemede bitti.': 'Attempt {0} ended.',
  'Yukarıdan hızı düşürüp bir daha dene.': 'Lower the speed above and try again.',
  '{0}. denemede bitti. Yukarıdan hızı düşürüp bir daha dene.':
    'Attempt {0} ended. Lower the speed above and try again.',
  'Bitirdin, {0}. denemede. Yavaşlattın ama her zıplayışı yine kendin yaptın.':
    'You finished on attempt {0}. You slowed it down, but every jump was still yours.',
  'Bitirdin, {0}. denemede. Yardım almadan geçtin. Sence herkes geçebilir mi?':
    'You finished on attempt {0} with no assists. Do you think everyone could?',
  'Sona vardın, yolda {0} kez çarptın. Bu haliyle oyunun ne kadarı kaldı?':
    'You reached the end and crashed {0} times on the way. How much of the game is left like this?',
  'Kural yok': 'No rule',
  '{0} gece': '{0} nights',
  'Hepsine ödül': 'Reward for all',
  'Gece masrafı': 'Cost per night',
  'İstediğin kadar gece var. Yakalanırsan o geceki çanta gider.':
    "You have as many nights as you like. If you're caught, you lose that night's bag.",
  'Sadece {0} gecen var. Yakalanırsan o geceki çanta gider.':
    "You only have {0} nights. If you're caught, you lose that night's bag.",
  'Dört odayı da gezersen {0} altın ek gelir. Yakalanırsan o geceki çanta gider.':
    "Visit all four rooms for {0} extra gold. If you're caught, you lose that night's bag.",
  'Her gece {0} altına mal oluyor. {1} altınla başlıyorsun. Yakalanırsan o geceki çanta gider.':
    "Each night costs {0} gold. You start with {1} gold. If you're caught, you lose that night's bag.",
  '{0} altın': '{0} gold',
  'risk %{0}': 'risk {0}%',
  'Kasa {0}': 'Vault {0}',
  'Çanta {0}': 'Bag {0}',
  '{0} gece kaldı': '{0} nights left',
  '1 gece kaldı': '1 night left',
  '{0}. gece': 'Night {0}',
  'Gir, +{0}': 'Go in, +{0}',
  'Kaç': 'Run',
  'Sen, gecede': 'You, per night',
  'Hep kazanmak isteyen': 'Someone who only wants to win',
  'Başarısı': 'Their success',
  '{0} oda': '{0} rooms',
  '1,0 oda': '1.0 rooms',
  '"Hep kazanmak isteyen" eğlenceye bakmaz, her adımda kazanma ihtimalini en yükseğe çıkarır. 4000 oyunun ortalaması.':
    '"Someone who only wants to win" doesn\'t care about fun. They pick the best odds at every step. Average of 4,000 games.',
  'Yakalandın, çantadaki {0} altın gitti.': 'You got caught and lost the {0} gold in the bag.',
  'Devam mı, kaçış mı?': 'Keep going or run?',
  'Bütün odaları gezdin ve çıktın.': 'You visited every room and got out.',
  '{0} altınla kaçtın.': 'You got away with {0} gold.',
  'Kasa doldu, {0} gece sürdü.': 'The vault is full. It took {0} nights.',
  'Kasa doldu, 1 gece sürdü.': 'The vault is full. It took 1 night.',
  'Geceler bitti, kasa dolmadı.': "You're out of nights and the vault isn't full.",
  'Masrafa yetecek para kalmadı.': "You can't pay for another night.",
  'Kesik çizgilere dokunarak iki geçit aç.': 'Tap the dashed lines to open two passages.',
  '2000 oyuncu gezsin': 'Send in 2,000 players',
  '{0} ile {1} arası geçit': 'Passage between {0} and {1}',
  'Giriş': 'Start',
  'Anahtar': 'Key',
  'Boşa yürüme': 'Wasted steps',
  'Gördüğü oda': 'Rooms seen',
  'Boşa yürüme: daha önce gördüğü odaya yeniden girmesi. Oyuncular haritayı bilmez, görmediği odayı seçer.':
    "Wasted steps: walking into a room they've already seen. Players don't know the map and prefer rooms they haven't seen.",
  'İki geçit hakkın var. Birini kapat, sonra yenisini aç.':
    'You can have two passages. Close one before you open another.',
  '{0} geçit daha açabilirsin.': 'You can open {0} more.',
  'Hazır, oyuncuları yolla.': 'Ready. Send in the players.',
  'Eski harita': 'Old map',
  'Ok gösterince': 'With an arrow',
  'Senin haritan': 'Your map',
  'Daha da çok dolaştılar. Yeni geçit onları aynı yere geri getiriyor.':
    'They wandered even more. The new passage brings them back to the same place.',
  'Çok iyi. Yine de oku izleyenden daha çok oda görüyorlar.':
    'Very good. And they still see more rooms than someone following an arrow.',
  'Azaldı ama daha iyisi var. En iyin {0}. Oyuncular en çok hangi köşeden geri dönüyor?':
    'Fewer, but it can get better. Your best is {0}. Which corner do players turn back from the most?',
  'Hep aynı sıra': 'Same order',
  'Her tur zar': 'Dice every turn',
  'Vur, 6': 'Hit, 6',
  'Koru, 9': 'Block, 9',
  'Topla, x3': 'Charge, x3',
  'Sen {0}': 'You {0}',
  'Düşman {0}': 'Enemy {0}',
  'Sana kalan can': 'Your health left',
  'İyi planlayana kalan': "A good planner's",
  'Kaybı': 'Their losses',
  '{0} ile {1} arası': '{0} to {1}',
  'İyi planlayan oyuncu 1000 kez dövüştü. İki düşmanın canı da hamleleri de aynı, sadece sırası farklı.':
    'The good planner fought 1,000 times. Both enemies have the same health and the same moves. Only the order is different.',
  'Sırası: hafif, ağır, bekle. Sonra baştan.': 'Its order: light, heavy, wait. Then it starts over.',
  'Bu turu görüyorsun, sonrakini kimse bilmiyor.': 'You can see this turn. Nobody knows the next one.',
  '{0} vurdun.': 'You hit for {0}.',
  'Sonraki vuruşun üç katı.': 'Your next hit does triple.',
  'Korundun.': 'You blocked.',
  '{0} hasar aldın.': 'You took {0} damage.',
  'Hasar almadın.': 'You took no damage.',
  'Kazandın, {0} canın kaldı.': 'You won with {0} health left.',
  'Kaybettin.': 'You lost.',
});
