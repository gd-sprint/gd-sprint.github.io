/* new_situations.js — "Yeni durum" soruları. Tekrar sayfasında, konu yaklaşık bir haftadır biliniyorsa çıkar (game.js tur).
   Bildiğin şeyi derste görmediğin bir durumda kullanırsın. Dersin adı cevaptan sonra yazar, yoksa cevabı ele verir.
   Y(ders, [soru, [şıklar], [yanlışların açıklaması], açıklama], [aynısı İngilizce]). İlk şık doğru, ekranda sırası değişir. */
(function (root) {
  'use strict';
  root.YENIDURUM = {};
  const Y = (id, ...d) => {
    const [tr, en] = d.map(([s, o, n, a]) => ({ s, o, n, a }));
    root.YENIDURUM[id] = { tr, en };
  };

  Y(
    'degisken',
    [
      '`double_gold(gold)` altını iki katına çıkarıp `return` ile geri veriyor. `double_gold(coins)` diye çağırdın ama `coins` hâlâ 50. Neden?',
      ['Geri verdiği sayıyı hiçbir yere yazmadım', 'Fonksiyon hiç çalışmadı', 'Parametrenin adı da `coins` olmalıydı'],
      [
        'Çalıştı ve 100 sayısını geri verdi. O sayıya ne oldu?',
        'Parametreye istediğin adı verebilirsin. Fonksiyon 50 sayısını yine alır.',
      ],
      '`return` sayıyı çağrının olduğu yere verir. `coins = double_gold(coins)` yazınca o sayı `coins` içine girer.',
    ],
    [
      '`double_gold(gold)` doubles the gold and gives it back with `return`. You called `double_gold(coins)`, but `coins` is still 50. Why?',
      ['I never stored the number it gave back', 'The function never ran', 'The parameter should be named `coins` too'],
      [
        'It ran and gave back 100. What happened to that number?',
        'You can name a parameter anything. The function still gets the number 50.',
      ],
      '`return` hands the number to the place where you made the call. With `coins = double_gold(coins)`, that number goes into `coins`.',
    ],
  );
  Y(
    'girdi',
    [
      'Telsize basınca konuşmaya başlıyorsun. Mesaj, parmağını tuştan çekince bir kez gönderilsin. `_process` içinde neye bakarsın?',
      [
        '`Input.is_action_just_released("talk")`',
        '`not Input.is_action_pressed("talk")`',
        '`Input.is_action_just_pressed("talk")`',
      ],
      [
        'Bu, tuşa basmadığın her karede doğru. Mesaj saniyede onlarca kez gider.',
        'Bu, tuşa bastığın karede doğru olur. Daha konuşmadan mesaj gider.',
      ],
      '`just_released` yalnızca parmağını çektiğin karede doğru olur, o yüzden mesaj bir kez gider.',
    ],
    [
      'You press a key to talk on the radio. The message should be sent once, when you let go. What do you check in `_process`?',
      [
        '`Input.is_action_just_released("talk")`',
        '`not Input.is_action_pressed("talk")`',
        '`Input.is_action_just_pressed("talk")`',
      ],
      [
        "This is true in every frame when the key isn't down. The message goes out dozens of times a second.",
        "This is true in the frame you press the key. The message goes out before you've said anything.",
      ],
      '`just_released` is true only in the frame you let go, so the message is sent once.',
    ],
  );
  Y(
    'kare',
    [
      'Fenerin pili 600. `_process` her karede pili 1 azaltıyor. Saniyede 60 kare çizen ekranda fener 10 saniye yanıyor, 120 kare çizen ekranda 5 saniye. İkisinde de 10 saniye yansın. Ne yazarsın?',
      ['`battery -= 60 * delta`', '`battery -= 1 / 60.0`', '`battery -= delta / 60`'],
      [
        'Bu da her karede aynı miktarı azaltıyor. Çok kare çizen ekranda pil yine iki kat hızlı biter.',
        'İki ekran eşitlenir ama saniyede yalnızca 1/60 pil gider. Fener saatlerce yanar.',
      ],
      '`delta` son kareden bu yana geçen süredir. Saniyede 60 azalması için 60 ile çarparsın, kaç kare çizildiği fark etmez.',
    ],
    [
      'A flashlight battery holds 600. `_process` takes 1 from it every frame. The light lasts 10 seconds on a 60 FPS screen, but only 5 seconds at 120 FPS. It should last 10 seconds on both. What do you write?',
      ['`battery -= 60 * delta`', '`battery -= 1 / 60.0`', '`battery -= delta / 60`'],
      [
        'This still takes the same amount every frame. At 120 FPS, the battery still runs out twice as fast.',
        'Both screens now match, but only 1/60 is used per second. The light stays on for hours.',
      ],
      '`delta` is the time since the last frame. To use 60 per second, multiply it by 60, and the frame rate no longer matters.',
    ],
  );
  Y(
    'kosul',
    [
      'Müzede 6 yaşından küçükler bedava, 18 yaşından küçükler yarım bilet. 4 yaşındaki çocuktan yarım bilet parası alındı. Kod önce `if age < 18` diyor, sonra `elif age < 6`. Neyi değiştirirsin?',
      ['`age < 6` sorusunu öne alırım', '`age < 6` yerine `age <= 6` yazarım', 'En sona bir `else` eklerim'],
      [
        "4 zaten 6'dan küçük. Kod o satıra hiç gelmiyor.",
        '`else`, üstteki şartların hiçbiri tutmazsa çalışır. 4 yaş ilk şartta tutuyor.',
      ],
      "4, 18'den de küçük olduğu için ilk şart tutuyor ve `elif` satırına bakılmıyor. Dar olan şart önce gelmeli.",
    ],
    [
      'At a museum, children under 6 get in free and anyone under 18 pays half. A 4-year-old was charged half price. The code checks `if age < 18` first, then `elif age < 6`. What do you change?',
      ['I put the `age < 6` check first', 'I write `age <= 6` instead of `age < 6`', 'I add an `else` at the end'],
      [
        '4 is already less than 6. The code never gets to that line.',
        '`else` runs when none of the conditions above are true. For age 4, the first one is.',
      ],
      '4 is also less than 18, so the first condition is true and `elif` is never checked. The narrower condition has to come first.',
    ],
  );
  Y(
    'dongu',
    [
      "Gösteride 10 havai fişek var. İlki 1. saniyede, sonrakiler 2'şer saniye arayla patlayacak: 1, 3, 5… `for i in range(10)` içinde fişeğin saniyesini nasıl bulursun?",
      ['`1 + i * 2`', '`i * 2`', '`1 + i`'],
      [
        "İlk turda `i` 0'dır, ilk fişek 0. saniyede patlar.",
        'İlk fişek doğru ama sonraki 2. saniyede patlar. Aralık 1 saniye kalmış.',
      ],
      "`i` 0'dan başlar. Bu yüzden başlangıcı ayrıca eklersin, aralığı da `i` ile çarparsın.",
    ],
    [
      "A show has 10 fireworks. The first goes off at second 1, then one every 2 seconds: 1, 3, 5… Inside `for i in range(10)`, how do you find each one's second?",
      ['`1 + i * 2`', '`i * 2`', '`1 + i`'],
      [
        '`i` is 0 in the first round, so the first firework goes off at second 0.',
        "The first one is right, but the next goes off at second 2. They're only 1 second apart.",
      ],
      '`i` starts at 0. So you add the starting time and multiply the gap by `i`.',
    ],
  );
  Y(
    'while',
    [
      '6 gelene kadar zar atacaksın. Kaç atış süreceği belli değil. Zarı yeniden atan satırın üstüne ne yazarsın?',
      ['`while dice != 6:`', '`for i in range(6):`', '`if dice != 6:`'],
      ['Tam 6 kez atar. İlk atışta 6 gelse de durmaz.', 'En fazla bir kez daha atar. Yine 6 gelmezse orada kalır.'],
      'Şart doğru oldukça döngü döner. 6 gelince şart bozulur ve döngü durur.',
    ],
    [
      "You roll a die until you get a 6. You can't know how many rolls it will take. What goes above the line that rolls again?",
      ['`while dice != 6:`', '`for i in range(6):`', '`if dice != 6:`'],
      [
        'It rolls exactly 6 times, even if the first roll is a 6.',
        "It rolls one more time at most. If that isn't a 6 either, it stops there.",
      ],
      'The loop runs as long as the condition is true. A 6 makes it false, and the loop stops.',
    ],
  );
  Y(
    'intfloat',
    [
      "3 dosyanın 2'si indi. Yükleme ekranı `2 / 3 * 100` hesaplıyor ve hep 0 gösteriyor. Hangisi 66 verir?",
      ['`2 * 100 / 3`', '`float(2 / 3) * 100`', '`2 / 3 * 100.0`'],
      [
        'Parantezin içi önce hesaplanıyor. Orada 2 / 3 çoktan 0 olmuş, `float` onu 0.0 yapar.',
        'Önce soldaki bölme yapılıyor ve 0 çıkıyor. 0 ile 100.0 çarpılınca yine 0 olur.',
      ],
      'İki tam sayıyı bölünce küsurat atılır, 2 / 3 bu yüzden 0 olur. Önce çarparsan 200 / 3 kalır, o da 66 eder.',
    ],
    [
      '2 of 3 files have downloaded. The loading screen works out `2 / 3 * 100` and always shows 0. Which one gives 66?',
      ['`2 * 100 / 3`', '`float(2 / 3) * 100`', '`2 / 3 * 100.0`'],
      [
        'The part in parentheses goes first. 2 / 3 is already 0 there, and `float` only makes it 0.0.',
        'The division on the left goes first and gives 0. 0 times 100.0 is still 0.',
      ],
      'Dividing two whole numbers drops the fraction, so 2 / 3 is 0. If you multiply first, you get 200 / 3, which is 66.',
    ],
  );
  Y(
    'metin',
    [
      'Skorlar dosyadan metin olarak geldi. 9 puan alan oyuncu, 10 puan alanın üstünde duruyor, çünkü `"9" > "10"` doğru çıkıyor. Ne yaparsın?',
      [
        'Karşılaştırmadan önce ikisini `int()` ile çeviririm',
        'Karşılaştırmadan önce ikisini `str()` ile çeviririm',
        '`>` yerine `<` yazarım',
      ],
      ['Zaten ikisi de metin. `str()` bir şeyi değiştirmez.', 'Bu iki skor düzelir ama 5 ile 7 yarışınca 5 kazanır.'],
      'Metinler baştan başlayarak karakter karakter karşılaştırılır. "9", "1"den sonra geldiği için büyük sayılır. `int()` onları sayıya çevirir.',
    ],
    [
      'The scores came from a file as text. A player with 9 points is ranked above one with 10, because `"9" > "10"` is true. What do you do?',
      [
        'I convert both with `int()` before comparing',
        'I convert both with `str()` before comparing',
        'I write `<` instead of `>`',
      ],
      [
        "They're both text already. `str()` changes nothing.",
        'That fixes these two scores, but between 5 and 7, 5 would win.',
      ],
      'Text is compared character by character from the start. "9" comes after "1", so it counts as greater. `int()` turns them into numbers.',
    ],
  );
  Y(
    'yuru',
    [
      'Karakter buzlu bir göle çıkıyor. Tuşa basınca eskisi kadar çabuk hızlansın ama bırakınca uzun süre kaysın. Neyi değiştirirsin?',
      ['Sürtünmeyi düşürürüm', 'Hem ivmeyi hem sürtünmeyi düşürürüm', 'En yüksek hızı artırırım'],
      [
        'Uzun kayar ama hızlanması da yavaşlar. Onun aynı kalması gerekiyordu.',
        'Karakter daha hızlı koşar. Tuşu bırakınca yavaşlaması ise aynı sertlikte kalır.',
      ],
      'İvme tuşa basınca, sürtünme tuşu bırakınca çalışır. Yalnızca bırakınca olanı değiştirmek istiyorsun.',
    ],
    [
      'The character walks onto a frozen lake. It should speed up as quickly as before when you press a key, but slide for a long time when you let go. What do you change?',
      ['I lower the friction', 'I lower both acceleration and friction', 'I raise the top speed'],
      [
        'It slides for longer, but it also speeds up more slowly. That part was supposed to stay the same.',
        'The character runs faster. When you let go, it still slows down just as sharply.',
      ],
      'Acceleration works while you press a key, and friction works after you let go. You only want to change what happens after you let go.',
    ],
  );
  Y(
    'vektor',
    [
      'Ekrandaki ok hazineyi gösterecek. Hazine ne kadar uzakta olursa olsun okun boyu hep 1 olmalı. Okun vektörünü nasıl bulursun?',
      ['`(treasure - player).normalized()`', '`treasure - player`', '`(player - treasure).normalized()`'],
      [
        'Yönü doğru ama boyu aradaki mesafe kadar. Hazine uzaklaştıkça ok uzar.',
        'Boyu 1 ama ok hazinenin tam tersini gösterir.',
      ],
      'Hedeften kendi yerini çıkarınca hedefe giden vektörü bulursun. `normalized()` yönü tutar, boyu 1 yapar.',
    ],
    [
      "An arrow on the screen should point to the treasure. Its length should always be 1, no matter how far away the treasure is. How do you get the arrow's vector?",
      ['`(treasure - player).normalized()`', '`treasure - player`', '`(player - treasure).normalized()`'],
      [
        "The direction is right, but it's as long as the distance. The arrow grows as the treasure gets farther away.",
        'The length is 1, but the arrow points away from the treasure.',
      ],
      "Subtracting your position from the target's gives you the vector to the target. `normalized()` keeps the direction and makes the length 1.",
    ],
  );
  Y(
    'hasar',
    [
      'Yarış arabası duvara sürtünürken "çarptı!" sesi saniyede 60 kez çalıyor. Oyuncu sonra başka bir duvara çarparsa o çarpmanın sesi de duyulsun. Ne yaparsın?',
      [
        'Ses çalınca yarım saniye yenisini çalmam',
        'Yarış boyunca sesi yalnızca bir kez çalarım',
        'Rahatsız etmesin diye sesi kısarım',
      ],
      ['Sonraki duvara çarpınca ses çıkmaz.', 'Ses yine saniyede 60 kez çalar, yalnızca daha alçak duyulur.'],
      'Karakterin hasar aldıktan sonra kısa süre korunması gibi, çarpmadan sonra bir sayaç başlatırsın. Sayaç bitene kadar yeni çarpmalar sayılmaz.',
    ],
    [
      'When a race car scrapes along a wall, the crash sound plays 60 times a second. If the player hits another wall later, that crash should be heard too. What do you do?',
      [
        'I wait half a second before playing it again',
        'I play the sound only once in the whole race',
        "I turn the sound down so it's less annoying",
      ],
      ["There's no sound when the car hits the next wall.", 'It still plays 60 times a second, just more quietly.'],
      "You start a timer after a crash, just like the short protection a character gets after taking damage. New hits don't count until the timer runs out.",
    ],
  );
  Y(
    'sinyal',
    [
      "Boss ölünce kapı açılacak, müzik değişecek ve puan artacak. İleride bunlara başka şeyler de eklenecek. Boss'un kodu ne yapsın?",
      [
        '"Öldüm" haberini göndersin, isteyen dinlesin',
        'Kapıyı, müziği ve puanı bulup hepsini kendi değiştirsin',
        "Hiçbir şey yapmasın, ötekiler her karede Boss'un canına baksın",
      ],
      [
        "Her eklemede Boss'un kodunu değiştirirsin. Kapısı olmayan bölümde de hata çıkar.",
        "Çalışır ama hepsi Boss'u tanımak zorunda kalır ve saniyede 60 kez aynı şeyi sorar.",
      ],
      "Boss `died` signal'ini gönderir, kimin dinlediğini bilmesi gerekmez. Yeni bir şey eklerken onu bu signal'e bağlarsın, Boss'un koduna dokunmazsın.",
    ],
    [
      "When the boss dies, a door should open, the music should change and the score should go up. More will be added later. What should the boss's code do?",
      [
        'Announce that it died, and let others listen',
        'Find the door, the music and the score, and change them all itself',
        "Nothing. The others check the boss's health every frame",
      ],
      [
        "You'd have to change the boss's code for each addition. In a level without a door, you'd get an error.",
        'It works, but they all have to know the boss, and they ask the same thing 60 times a second.',
      ],
      "The boss sends its `died` signal and doesn't need to know who's listening. To add something new, you connect it to the signal and leave the boss's code alone.",
    ],
  );
  Y(
    'dizi',
    [
      'Oyuncu yerde mektuplar buluyor. Sonunda hepsini bulduğu sırayla okuyacak. Aynı mektuptan iki tane de bulabilir. Mektupları nerede tutarsın?',
      ['Bir Array içinde', 'Anahtarı mektubun adı olan bir Dictionary içinde', 'Her mektup için ayrı bir değişkende'],
      [
        'Aynı mektubu ikinci kez eklersen ilk kaydın üstüne yazılır. İki mektuptan biri kaybolur.',
        'Kaç mektup bulacağını baştan bilmiyorsun. Kaç değişken açacaksın?',
      ],
      'Array sırayı korur ve aynı şeyi iki kez tutabilir. Yeni mektubu `append` ile sona eklersin.',
    ],
    [
      'The player finds letters on the ground and will read them all at the end, in the order they were found. They may find the same letter twice. Where do you keep the letters?',
      ['In an Array', "In a Dictionary, with the letter's name as the key", 'In a separate variable for each letter'],
      [
        'Adding the same letter again writes over the first entry. One of the two is lost.',
        "You don't know in advance how many letters they'll find. How many variables would you make?",
      ],
      'An Array keeps the order and can hold the same thing twice. You add each new letter to the end with `append`.',
    ],
  );
  Y(
    'sozluk',
    [
      'Köyde 300 kişi yaşıyor. Oyuncu bir ad yazınca o kişinin ev numarası çıkacak. Adlar birbirinden farklı. Bilgiyi nasıl tutarsın?',
      [
        'Adı anahtar, ev numarasını değer yaparım',
        "Adları bir Array'de, evleri başka bir Array'de tutarım",
        '300 satırlık bir `match` yazarım',
      ],
      [
        'Bir listeden kişi silip ötekinden silmeyi unutursan sonrakilerin hepsi yanlış evde görünür.',
        'Biri taşınınca kodu değiştirmen gerekir. Oyun sırasında yeni köylü de ekleyemezsin.',
      ],
      'Bir şeyi adıyla arıyorsan Dictionary kullan. `houses["Ada"]` yazınca evi doğrudan bulursun.',
    ],
    [
      "300 people live in a village. When the player types a name, that person's house number should appear. All the names are different. How do you store this?",
      [
        'The name is the key and the house number is the value',
        'Names in one Array, houses in another',
        'I write a `match` with 300 cases',
      ],
      [
        'If you remove someone from one list and forget the other, everyone after them shows up in the wrong house.',
        "You'd have to change the code when someone moves. You also couldn't add new villagers during the game.",
      ],
      'When you look things up by name, use a Dictionary. `houses["Ada"]` gives you the house right away.',
    ],
  );
  Y(
    'filtre',
    [
      'Kovandaki balıklar 3, 12, 7 ve 20 kilo. 10 kilodan hafif olanları suya atacak, kalanları ağırdan hafife dizeceksin. Ne yaparsın?',
      ['Önce `filter`, sonra `sort_custom`', 'Önce `map`, sonra `sort_custom`', 'Yalnızca `sort_custom`'],
      [
        '`map` balıkları azaltmaz, her birini başka bir değere çevirir. Kovada yine 4 balık olur.',
        'Balıklar sıraya girer ama hafif olanlar da kovada kalır.',
      ],
      '`filter` şartı tutanları bırakır, `sort_custom` senin kuralınla dizer. Sonuç 20 ve 12 olur.',
    ],
    [
      "The fish in your bucket weigh 3, 12, 7 and 20 kilos. You'll throw back the ones under 10 kilos and list the rest from heaviest to lightest. What do you use?",
      ['`filter` first, then `sort_custom`', '`map` first, then `sort_custom`', 'Only `sort_custom`'],
      [
        "`map` doesn't remove any fish, it turns each one into another value. You'd still have 4 in the bucket.",
        'The fish end up in order, but the light ones stay in the bucket.',
      ],
      '`filter` keeps the ones that match a condition, and `sort_custom` sorts by your own rule. You get 20 and 12.',
    ],
  );
  Y(
    'sayma',
    [
      'Şifreli bir mektupta en çok geçen harfi arıyorsun. Mektubu bir kez, harf harf okuyacaksın. Okurken neyi tutarsın?',
      ['Her harfin kaç kez geçtiğini', 'Yalnızca o ana kadar en çok geçen harfi', 'Mektupta hangi harflerin olduğunu'],
      [
        'Başka bir harf sonradan öne geçebilir. Onun sayısını tutmadıysan bunu fark edemezsin.',
        'Harflerin listesi olur ama hangisinin çok geçtiği belli olmaz.',
      ],
      "Dictionary'de her harfin yanında sayısını tutarsın ve harfi gördükçe 1 artırırsın. Sonunda en büyük sayıyı ararsın.",
    ],
    [
      "You're looking for the most common letter in a coded message. You'll read it once, letter by letter. What do you keep track of as you read?",
      [
        'How many times each letter has appeared',
        'Only the most common letter so far',
        'Which letters are in the message',
      ],
      [
        "Another letter may take the lead later. If you didn't keep its count, you won't notice.",
        "You'd have a list of letters, but no idea which one appears most.",
      ],
      'In a Dictionary, you keep a count next to each letter and add 1 every time you see it. At the end, you look for the biggest count.',
    ],
  );
  Y(
    'ates',
    [
      'Kar yağıyor. Her karede listeye bir kar tanesi ekleniyor, kod da listedeki her taneyi aşağı taşıyor. 10 dakika sonra oyun yavaşlıyor. Ne yaparsın?',
      [
        'Ekrandan çıkan taneyi listeden silerim',
        'Ekrandan çıkan taneyi görünmez yaparım',
        'Tanelerin daha hızlı düşmesini sağlarım',
      ],
      [
        'Göremesen de kod onu her karede taşımaya devam eder.',
        'Ekrandan daha çabuk çıkarlar ama liste aynı hızla uzar.',
      ],
      '10 dakikada listeye 36.000 tane girer. İşi biten tane de ömrü dolan mermi gibi listeden silinmeli.',
    ],
    [
      "It's snowing. Every frame, a snowflake is added to a list, and the code moves every flake in the list down. After 10 minutes, the game slows down. What do you do?",
      [
        'I remove flakes that leave the screen from the list',
        'I make flakes invisible when they leave the screen',
        'I make all of the flakes fall faster',
      ],
      [
        "You can't see them, but the code still moves them every frame.",
        'They leave the screen sooner, but the list grows just as fast.',
      ],
      "In 10 minutes, 36,000 flakes enter the list. A flake that's done should be removed from the list, just like a bullet whose time is up.",
    ],
  );
  Y(
    'sinif',
    [
      'Çiftliğinde 30 inek var. Hepsi aynı kurallarla acıkıyor ama her birinin açlığı ayrı. İnekleri nasıl yaparsın?',
      [
        'Bir `Cow` sınıfı yazar, 30 kez `Cow.new()` derim',
        'Bir kez `Cow.new()` der, onu listeye 30 kez eklerim',
        '`hunger1`, `hunger2` diye 30 değişken açarım',
      ],
      [
        'Listenin 30 sırası da aynı ineği gösterir. Birini doyurunca hepsi doyar.',
        'Her kuralı 30 kez yazman gerekir. Yeni inek alınca kod yine değişir.',
      ],
      'Kurallar sınıfta bir kez yazılır. Her `new()` ise kendi açlığı olan ayrı bir inek verir.',
    ],
    [
      'Your farm has 30 cows. They all get hungry by the same rules, but each has its own hunger. How do you make them?',
      [
        'I write one `Cow` class and call `Cow.new()` 30 times',
        'I call `Cow.new()` once and add it to the list 30 times',
        'I make 30 variables: `hunger1`, `hunger2`…',
      ],
      [
        "All 30 places in the list hold the same cow. Feed one and they're all full.",
        "You'd have to write every rule 30 times. When you buy another cow, the code changes again.",
      ],
      'You write the rules once, in the class. Each `new()` gives you a separate cow with its own hunger.',
    ],
  );
  Y(
    'durum',
    [
      'Çamaşır makinesinde `is_filling`, `is_washing` ve `is_spinning` adlı üç bool var. Bazen makine aynı anda hem yıkıyor hem sıkıyor. Bunun hiç olmaması için ne yaparsın?',
      [
        'Üçünün yerine tek bir `state` koyarım',
        'Dördüncü bir bool eklerim: `is_busy`',
        'Sıkmaya başlarken `is_washing`i false yaparım',
      ],
      [
        'Yıkama ve sıkma yine aynı anda true olabilir. Takip edecek bir bool daha çıktı.',
        'Bu geçiş düzelir. Ama her yeni işte ötekileri kapatmayı yine sen hatırlayacaksın.',
      ],
      'Tek bir `state` aynı anda yalnızca bir değer tutar: `FILLING`, `WASHING` ya da `SPINNING`. İki işin birden sürmesi mümkün olmaz.',
    ],
    [
      'A washing machine has three bools: `is_filling`, `is_washing` and `is_spinning`. Sometimes it washes and spins at the same time. How do you make sure that can never happen?',
      [
        'I replace all three with a single `state`',
        'I add a fourth bool: `is_busy`',
        'I set `is_washing` to false when it starts to spin',
      ],
      [
        "Washing and spinning can still both be true. Now there's one more bool to keep track of.",
        'That change is fixed. But for every new step, you still have to remember to turn off the others.',
      ],
      "A single `state` holds only one value at a time: `FILLING`, `WASHING` or `SPINNING`. Two steps can't run at once.",
    ],
  );
  Y(
    'animasyon',
    [
      'Köpek dururken havlayınca ağzı oynuyor, yürürken havlayınca oynamıyor. Kod önce `if walking` ile yürüme animasyonunu, sonra `elif barking` ile havlamayı seçiyor. Ne yaparsın?',
      [
        'Havlama şartını yürümenin önüne alırım',
        'Havlama animasyonunu uzatırım',
        'Havlama şartını ikinci kez, en sona da yazarım',
      ],
      [
        'Köpek yürürken kod havlama satırına hiç gelmiyor. Animasyonun uzunluğu bunu değiştirmez.',
        'Köpek yürürken ilk şart tutuyor ve sonraki `elif` satırlarının hiçbirine bakılmıyor.',
      ],
      'Aynı anda iki şart tutunca önce yazılan kazanır. Daha önemli animasyon bu yüzden önce sorulur.',
    ],
    [
      "A dog's mouth moves when it barks standing still, but not when it barks while walking. The code picks the walk animation with `if walking`, then the bark with `elif barking`. What do you do?",
      [
        'I check for barking before walking',
        'I make the bark animation longer',
        'I add the barking check again at the very end',
      ],
      [
        "While the dog walks, the code never gets to the bark line. A longer animation doesn't change that.",
        'While the dog walks, the first condition is true and none of the `elif` lines after it are checked.',
      ],
      'When two conditions are true at once, the one written first wins. So you check for the more important animation first.',
    ],
  );
  Y(
    'dusman',
    [
      'Mağazadaki robot, müşteri 3 metreden yakındaysa ona doğru gidiyor, değilse köşesine dönüyor. Müşteri 3 metre sınırında kıpırdadıkça robot kararını değiştirip titriyor. Ne yaparsın?',
      ['3 metrede başlar, 5 metrede vazgeçer', 'Sınırı 3 yerine 4 metre yaparım', 'Robotun yürüme hızını düşürürüm'],
      ['Bu sefer 4 metre civarında titrer.', 'Robot yine bir ileri bir geri gider, yalnızca daha yavaş.'],
      'Başlama ve vazgeçme sınırı aynı olunca küçücük bir adım kararı değiştirir. Arada boşluk bırakırsan robot kararında kalır.',
    ],
    [
      'A shop robot moves toward a customer closer than 3 meters, and otherwise returns to its corner. When a customer shifts around the 3-meter mark, the robot keeps changing its mind and jitters. What do you do?',
      [
        'It starts at 3 meters and gives up past 5',
        'I change the limit from 3 to 4 meters',
        "I lower the robot's walking speed",
      ],
      ['Now it jitters at about 4 meters.', 'It still goes back and forth, just more slowly.'],
      'When the limits for starting and giving up are the same, one tiny step changes the decision. With a gap between them, the robot sticks to its choice.',
    ],
  );
  Y(
    'yumusat',
    [
      'Bir ışık oyuncuyu hafif geriden izliyor. Her karede `lerp(light, player, 0.1)` çalışıyor. Saniyede 144 kare çizen ekranda ışık oyuncuya çok daha yakın duruyor. İki ekranda da aynı olsun. 0.1 yerine ne yazarsın?',
      ['`1 - exp(-6 * delta)`', '`0.05`', '`0.1 * 60`'],
      [
        'Hızlı ekranda düzelir gibi olur ama saniyede 60 kare çizen ekranda ışık fazla geride kalır.',
        'Bu 6 eder. Işık her karede oyuncuyu geçip çok uzağa fırlar.',
      ],
      'Sabit bir oran, çok kare çizilen ekranda daha sık uygulanır. `delta` ile hesaplanan oran, kare kısa sürdüğünde küçülür.',
    ],
    [
      'A light follows the player from slightly behind. `lerp(light, player, 0.1)` runs every frame. On a 144 FPS screen, the light stays much closer to the player. It should look the same on both screens. What do you write in place of 0.1?',
      ['`1 - exp(-6 * delta)`', '`0.05`', '`0.1 * 60`'],
      [
        'The fast screen looks about right, but at 60 FPS the light falls too far behind.',
        'That makes 6. The light shoots far past the player every frame.',
      ],
      'A fixed ratio is applied more often on a screen that draws more frames. A ratio based on `delta` gets smaller when a frame is shorter.',
    ],
  );
  Y(
    'kamera',
    [
      'Yarış oyununda araba hep ekranın ortasında. Oyuncular hızlanınca virajı geç gördüklerini söylüyor. Arabanın hızı değişmesin. Ne yaparsın?',
      [
        'Kamerayı arabanın gittiği yöne kaydırırım',
        'Kameranın arabayı daha yavaş izlemesini sağlarım',
        'Virajlara büyük tabelalar koyarım',
      ],
      [
        'Araba kameranın önüne geçer ve ekranın ön kenarına yaklaşır. Oyuncu ilerisini daha da az görür.',
        'Tabela da ekrana virajla aynı anda girer.',
      ],
      'Kamera biraz ileri bakınca ekranın çoğu gidilecek yolu gösterir. Oyuncu virajı daha erken görür.',
    ],
    [
      "In a racing game, the car is always in the middle of the screen. Players say they see turns too late at high speed. The car's speed mustn't change. What do you do?",
      [
        'I shift the camera in the direction the car is going',
        'I make the camera follow the car more slowly',
        'I put big signs at the turns',
      ],
      [
        "The car gets ahead of the camera, closer to the front edge of the screen. Players see even less of what's coming.",
        'The sign enters the screen at the same time as the turn.',
      ],
      'When the camera looks a little ahead, most of the screen shows the road to come. Players see the turn sooner.',
    ],
  );
  Y(
    'halka',
    [
      'Balık tutuyor, satıyor, parayla daha iyi olta alıyorsun. Oyuncular en iyi oltayı alınca oyunu bırakıyor, "o oltayla yapacak bir şey yok" diyorlar. Önce neyi denersin?',
      [
        'Yalnızca o oltayla tutulan bir balık eklerim',
        'Balıkların satış fiyatını iki katına çıkarırım',
        'Bütün oltaların fiyatını biraz düşürürüm',
      ],
      [
        'Parası çoğalır ama alacak bir şeyi kalmamıştı.',
        'En iyi oltaya daha erken ulaşırlar ve daha erken bırakırlar.',
      ],
      'Olta yeni bir balığın yolunu açınca oyuncunun balık tutmak için yine bir sebebi olur. Kazandığı şey döngüyü yeniden başlatır.',
    ],
    [
      "You catch fish, sell them and buy better rods. Players quit after buying the best rod and say there's nothing to do with it. What do you try first?",
      [
        'I add a fish that only that rod can catch',
        'I double the price players get for each fish',
        'I make all of the rods a little cheaper',
      ],
      ['They have more money, but there was nothing left to buy.', 'They reach the best rod sooner and quit sooner.'],
      'When the rod makes a new fish possible, players have a reason to go fishing again. What they earned starts the loop over.',
    ],
  );
  Y(
    'referans',
    [
      'Beş muhafıza da aynı `sword` sözlüğünü verdin. Birinin kılıcını güçlendirince beşininki de güçleniyor. Ne yaparsın?',
      [
        'Her birine `sword.duplicate()` veririm',
        'Her birinde `var my_sword = sword` yazarım',
        'Öteki dört kılıcın gücünü eski hâline getiririm',
      ],
      ['Yeni bir ad olur ama sözlük yine aynı sözlük.', 'Güçlendirdiğin kılıç da eski hâline döner.'],
      'Beş muhafızın elinde tek bir sözlük vardı. `duplicate()` her muhafıza ayrı bir sözlük verir.',
    ],
    [
      "You gave five guards the same `sword` dictionary. When you upgrade one guard's sword, all five get stronger. What do you do?",
      [
        'I give each one `sword.duplicate()`',
        'I write `var my_sword = sword` in each one',
        'I set the other four swords back to their old power',
      ],
      ["That's a new name, but it's still the same dictionary.", 'The sword you upgraded goes back too.'],
      'All five guards were holding a single dictionary. `duplicate()` gives each guard a separate one.',
    ],
  );
  Y(
    'kalitim',
    [
      '`Dog`, `Cat` ve `Bird` sınıfları `Animal` sınıfından türüyor. Üçü de yemek yiyor ama yalnızca kuş uçuyor. `eat()` ve `fly()` fonksiyonlarını nereye yazarsın?',
      ['`eat()` `Animal` içine, `fly()` `Bird` içine', 'İkisini de `Animal` içine', 'İkisini de üç sınıfın her birine'],
      ['O zaman köpek de uçabilir.', 'Köpekle kedi yine uçar. Yeme kuralı değişince de üç yeri düzeltmen gerekir.'],
      'Hepsinin yaptığı iş üst sınıfa, yalnızca birinin yaptığı iş kendi sınıfına yazılır.',
    ],
    [
      'The classes `Dog`, `Cat` and `Bird` extend `Animal`. All three eat, but only the bird flies. Where do you write `eat()` and `fly()`?',
      [
        '`eat()` in `Animal`, `fly()` in `Bird`',
        'Both of them in `Animal`',
        'Both of them in each of the three classes',
      ],
      [
        'Then the dog can fly too.',
        'The dog and the cat can still fly. And when the eating rule changes, you have to fix three places.',
      ],
      'What they all do goes in the parent class. What only one of them does goes in its own class.',
    ],
  );
  Y(
    'bilesen',
    [
      'Ağaç, sandık ve oyuncu alev alabilsin. Üçü de farklı sınıflardan türüyor. Yanma kodunu nereye yazarsın?',
      [
        'Ayrı bir `Burnable` parçasına yazıp üçüne de eklerim',
        'Üçünü de `BurningThing` sınıfından türetirim',
        'Üç sınıfa da aynı kodu yazarım',
      ],
      [
        'Bir sınıfın tek bir üst sınıfı olabilir. Oyuncu zaten başka bir sınıftan türüyor.',
        'Yanmayı değiştirmek istediğinde üç yeri de bulup değiştirmen gerekir.',
      ],
      'Yanmak, farklı şeylerin ortak bir özelliği. Onu ayrı bir parça yapınca hangi nesneye eklersen o yanabilir.',
    ],
    [
      'A tree, a crate and the player should all be able to catch fire. They extend three different classes. Where do you put the burning code?',
      [
        'In a separate `Burnable` part that I add to all three',
        'I make all three extend `BurningThing`',
        'I write the same code in all three classes',
      ],
      [
        'A class can have only one parent class. The player already extends another one.',
        'When you want to change how burning works, you have to find and change three places.',
      ],
      "Burning is something different kinds of things can do. If it's a separate part, anything you add it to can burn.",
    ],
  );
  Y(
    'govde',
    [
      'Rüzgâr tüneli, içine giren karakteri yukarı itecek ama kimseyi durdurmayacak. Tünelin kendisi hangi node olsun?',
      ['Area2D', 'StaticBody2D', 'RigidBody2D'],
      ['Karakter tünele giremez, duvara çarpmış gibi durur.', 'Tünel yerçekimiyle düşer, çarpınca da yuvarlanır.'],
      'Area2D girenleri haber verir ve kimsenin yolunu kesmez. İtme kuvvetini, içeride kim varsa ona sen verirsin.',
    ],
    [
      'A wind tunnel should push characters inside it upward, without blocking anyone. Which node should the tunnel itself be?',
      ['Area2D', 'StaticBody2D', 'RigidBody2D'],
      [
        "The character can't enter. It stops as if it hit a wall.",
        'Gravity pulls the tunnel down, and it tumbles when something hits it.',
      ],
      'An Area2D tells you who has entered and blocks no one. You then push whoever is inside.',
    ],
  );
  Y(
    'grup',
    [
      'Gece olunca bölümdeki bütün sokak lambaları yansın. Lambalar farklı yerlerde duruyor ve her bölümde sayıları değişiyor. Nasıl yaparsın?',
      [
        'Lambaları `lamps` grubuna koyar, gruptaki herkesi çağırırım',
        'Her lambanın yolunu koda tek tek yazarım',
        "Adı `Lamp` olan node'u bulup yakarım",
      ],
      [
        'Her bölüm için ayrı liste tutman gerekir. Bir lambayı taşıyınca yolu da bozulur.',
        'Yalnızca bir lamba bulursun. Aynı yerdeki öteki lambaların adı `Lamp2`, `Lamp3` olur.',
      ],
      'Grup, sahnenin neresinde olduklarına bakmadan node\'ları bir arada çağırmanı sağlar: `get_tree().call_group("lamps", "turn_on")`.',
    ],
    [
      "At night, all the street lamps in the level should turn on. They're in different places, and each level has a different number of them. How do you do it?",
      [
        'I put the lamps in a `lamps` group and call everyone in it',
        "I write every lamp's path in the code",
        'I find the node named `Lamp` and turn it on',
      ],
      [
        "You'd need a separate list for each level. If you move a lamp, its path breaks too.",
        "You'd find only one lamp. Others in the same place are named `Lamp2`, `Lamp3` and so on.",
      ],
      'A group lets you call nodes together, wherever they are in the scene: `get_tree().call_group("lamps", "turn_on")`.',
    ],
  );
  Y(
    'katman',
    [
      'Kuşlar 4. katmanda, maskelerinde 1 (duvar) ve 4 (kuş) var. Oyuncunun ağı 4. katmana bakıp kuş yakalıyor. Kuşlar artık birbirine takılmasın, gerisi aynı kalsın. Ne yaparsın?',
      ["Kuşların maskesinden 4'ü çıkarırım", 'Kuşları 4. katmandan çıkarırım', "Kuşların maskesinden 1'i çıkarırım"],
      [
        'Birbirlerine takılmazlar ama ağ da artık onları bulamaz.',
        'Duvarların içinden geçerler, birbirlerine ise hâlâ takılırlar.',
      ],
      'Katman "ben neredeyim", maske "ben kime bakıyorum" demektir. Kuşlar birbirine bakmayı bırakır, ağ ise onları 4. katmanda bulmaya devam eder.',
    ],
    [
      "Birds are on layer 4, and their mask has 1 (walls) and 4 (birds). The player's net looks at layer 4 to catch birds. Birds should stop bumping into each other, and nothing else should change. What do you do?",
      ["I remove 4 from the birds' mask", 'I take the birds off layer 4', "I remove 1 from the birds' mask"],
      [
        "They stop bumping into each other, but the net can't find them anymore either.",
        'They fly through walls, and still bump into each other.',
      ],
      'The layer says where I am, and the mask says who I look for. The birds stop looking for each other, but the net still finds them on layer 4.',
    ],
  );
  Y(
    'bekle',
    [
      'Fırına ekmek koydun, 5 saniye sonra pişecek. Bu sırada oyun akmaya devam etmeli. `bake()` içinde nasıl beklersin?',
      [
        '`await get_tree().create_timer(5).timeout`',
        '5 saniye geçene kadar dönen bir `while` yazarım',
        '`OS.delay_msec(5000)`',
      ],
      ['Döngü bitene kadar Godot yeni kare çizemez. Oyun 5 saniye donar.', 'Bu bütün oyunu 5 saniye durdurur.'],
      '`await` yalnızca bu fonksiyonu bekletir. Süre dolunca fonksiyon kaldığı yerden devam eder, oyun ise hiç durmaz.',
    ],
    [
      "You put bread in the oven, and it'll be ready in 5 seconds. The game should keep running meanwhile. How do you wait inside `bake()`?",
      [
        '`await get_tree().create_timer(5).timeout`',
        'I write a `while` that runs until 5 seconds have passed',
        '`OS.delay_msec(5000)`',
      ],
      [
        "Godot can't draw a new frame until the loop ends. The game freezes for 5 seconds.",
        'This stops the whole game for 5 seconds.',
      ],
      '`await` pauses only this function. When the time is up, it continues where it left off, and the game never stops.',
    ],
  );
  Y(
    'sahneuret',
    [
      'Yumurta çatlayınca civciv çıkacak. `var chick = CHICK.instantiate()` satırı hatasız çalışıyor ama ekranda civciv yok. Ne eksik?',
      ['Civcivi `add_child` ile sahneye eklemek', '`instantiate()` satırını iki kez çağırmak', '`chick.show()` demek'],
      [
        'İki civciv oluşur ama ikisi de sahnenin dışında kalır.',
        'Civciv gizli değil. Henüz sahnede olmadığı için çizilmiyor.',
      ],
      "`instantiate()` civcivi oluşturur ama hiçbir yere koymaz. Sahneye girmesi için bir node'un çocuğu olması gerekir.",
    ],
    [
      "When an egg cracks, a chick should come out. The line `var chick = CHICK.instantiate()` runs without errors, but there's no chick on the screen. What's missing?",
      ['Adding the chick to the scene with `add_child`', 'Calling `instantiate()` twice', 'Calling `chick.show()`'],
      [
        "You'd get two chicks, and both would still be outside the scene.",
        "The chick isn't hidden. It isn't drawn because it isn't in the scene yet.",
      ],
      "`instantiate()` makes the chick but doesn't put it anywhere. To enter the scene, it has to become the child of a node.",
    ],
  );
  Y(
    'akis',
    [
      'Karaoke oyununda şarkı bitince puanın ekranda yazıyor. "Yeniden söyle"ye basınca yeni şarkı eski puanla başlıyor. Puanı ne zaman sıfırlarsın?',
      ['Yeni şarkı başlarken', 'Şarkı biter bitmez', 'Oyun ilk açılırken'],
      [
        'Oyuncu bitiş ekranında kendi puanı yerine 0 görür.',
        'Oyun bir kez açılıyor. İkinci şarkıda puan yine eskisinden devam eder.',
      ],
      'Her tur kendi başlangıcını hazırlar. Böylece son puan, oyuncu yeniden başlayana kadar ekranda kalır.',
    ],
    [
      'In a karaoke game, your score stays on the screen when the song ends. When you press "Sing again", the new song starts with the old score. When do you reset the score?',
      ['When the new song starts', 'As soon as the song ends', 'When the game is first opened'],
      [
        'On the end screen, players see 0 where their score should be.',
        'The game opens only once. In the second song, the score still carries on from before.',
      ],
      'Each round sets up its own start. That way, the last score stays on the screen until the player starts again.',
    ],
  );
  Y(
    'herkes',
    [
      'Balık çekmek için tuşu 20 saniye basılı tutmak gerekiyor. Bazı oyuncuların eli yoruluyor ve balığı bırakıyorlar. Balık tutmak aynı kalsın. Ayarlara ne eklersin?',
      [
        'Bir basışta çekmeye başlama, bir basışta bırakma',
        'Balığı başka bir tuşla çekebilme',
        'Kalan saniyeleri ekranda gösterme',
      ],
      [
        'Bazılarına yardımcı olur ama o tuşu da 20 saniye basılı tutmaları gerekir.',
        'Ne kadar kaldığını görürler, elleri yine yorulur.',
      ],
      'Onları yoran şey tuşu basılı tutmak. Aynı işi iki kısa basışla yapabilirlerse balığı onlar da çekebilir.',
    ],
    [
      "To reel in a fish, you have to hold a key for 20 seconds. Some players' hands get tired and they lose the fish. Fishing itself should stay the same. What do you add to the settings?",
      [
        'Press once to start reeling, press again to let go',
        'Reeling in with a different key',
        'Showing the seconds left on the screen',
      ],
      [
        'That helps some players, but they still have to hold that key for 20 seconds.',
        'They can see how long is left, but their hands still get tired.',
      ],
      'What tires them is holding the key. If two short presses do the same job, they can reel in the fish too.',
    ],
  );
  Y(
    'flood',
    [
      'Jeneratörü çalıştırınca ona telle bağlı bütün lambalar yanacak, o lambalara bağlı olanlar da. Teller bir yerde halka oluşturuyor ve kod hiç bitmiyor. Ne yaparsın?',
      [
        'Uğradığım lambayı işaretler, bir daha uğramam',
        'En fazla 100 lambaya bakıp dururum',
        'Yalnızca jeneratöre doğrudan bağlı lambaları yakarım',
      ],
      [
        'Halkada aynı lambalara tekrar tekrar bakar ve 100 hakkını orada bitirebilir. Uzaktaki lambalar yanmaz.',
        'Kod biter ama arkadaki lambalar karanlıkta kalır.',
      ],
      'Halkada bir lambadan çıkıp yine ona dönersin. İşaretlenen lamba bir daha sıraya girmez, bakılacak lamba kalmayınca kod biter.',
    ],
    [
      'When you start a generator, every lamp wired to it should turn on, and so should the lamps wired to those. In one place the wires form a loop, and the code never ends. What do you do?',
      [
        'I mark each lamp I visit and never visit it again',
        'I stop after checking 100 lamps',
        'I turn on only the lamps wired straight to the generator',
      ],
      [
        'It can use up all 100 checks going around the same lamps in the loop. Lamps farther away stay off.',
        'The code ends, but the lamps farther back stay dark.',
      ],
      "In a loop, you leave a lamp and come back to it. A marked lamp isn't added again, and the code ends when no lamps are left to check.",
    ],
  );
  Y(
    'bfs',
    [
      'Metroda bir duraktan ötekine en az durak geçerek gitmek istiyorsun. Yalnızca hangi durakların yan yana olduğunu biliyorsun. En kısa yolu nasıl bulursun?',
      [
        'Önce 1 durak ötedekilere, sonra 2 durak ötedekilere bakarım',
        'Bir hattı sonuna kadar gider, hedefi bulunca dururum',
        'Hedefe ulaşana kadar rastgele durak seçerim',
      ],
      [
        'Hedefe varırsın ama belki uzun yoldan. İki durakla gidilen bir yol da olabilir.',
        'Sonunda varabilirsin ama bulduğun yolun en kısası olduğunu bilemezsin.',
      ],
      'Uzaklığı birer birer artırarak ararsan hedefe ilk ulaştığın yol en az duraklı olandır. Her durağa nereden geldiğini yazarsan yolu geriye doğru okursun.',
    ],
    [
      'You want to get from one metro station to another through as few stations as possible. You only know which stations are next to each other. How do you find the shortest route?',
      [
        'I check stations 1 stop away first, then those 2 stops away',
        'I follow one line to its end and stop when I find the target',
        'I pick random stations until I reach the target',
      ],
      [
        "You'd get there, but maybe the long way. There could be a route with just two stops.",
        "You might get there in the end, but you couldn't tell whether your route is the shortest.",
      ],
      'If you search one stop farther at a time, the first route that reaches the target has the fewest stops. Write down where you came from at each station, and you can read the route backward.',
    ],
  );
  Y(
    'ganimet',
    [
      'Blok oyununda 7 parçanın gelme şansı eşit. Bazen uzun parça 30 turda bir kez bile gelmiyor. Her 13 turda en az bir kez gelsin. Ne yaparsın?',
      [
        'Yedisini karıştırıp sırayla verir, bitince yine karıştırırım',
        'Uzun parçanın ağırlığını öteki parçaların iki katına çıkarırım',
        'Aynı parçanın üst üste iki kez gelmesini yasaklarım',
      ],
      [
        'Daha sık gelir ama yine şansa kalır. 30 tur beklemek hâlâ mümkün.',
        'Öteki altı parça kendi arasında dönüp durabilir, uzun parça yine gelmez.',
      ],
      'Her karışımda uzun parça bir kez vardır. İki uzun parçanın arasına en fazla 12 parça girebilir.',
    ],
    [
      "In a block game, 7 pieces have equal chances. Sometimes the long piece doesn't come even once in 30 turns. It should come at least once every 13 turns. What do you do?",
      [
        'I shuffle all seven, deal them out, then shuffle again',
        "I make the long piece's weight twice that of the others",
        'I never give the same piece twice in a row',
      ],
      [
        "It comes more often, but it's still up to luck. Waiting 30 turns is still possible.",
        "The other six can keep taking turns, and the long piece still doesn't come.",
      ],
      'Each shuffle has one long piece. At most 12 other pieces can come between two of them.',
    ],
  );
  Y(
    'kayit',
    [
      'Oyuncu sandıktaki altını alıp oyunu kaydediyor. Oyunu yeniden açınca altını duruyor ama sandık da yine dolu. Ne yaparsın?',
      [
        'Hangi sandıkların açıldığını da kaydederim',
        'Altını sandık açılır açılmaz kaydederim',
        'Oyuncuyu sandıktan uzakta başlatırım',
      ],
      [
        'Altın zaten doğru geliyor. Sandığın boşaldığını ise hâlâ kimse yazmıyor.',
        'Oyuncu yürüyüp aynı altını bir daha alır.',
      ],
      'Kaydetmediğin her şey, oyun açılınca ilk hâline döner. Sandığın açıldığı da kayıtta yazmalı.',
    ],
    [
      'The player takes the gold from a chest and saves the game. When they open it again, the gold is still there, but the chest is full again too. What do you do?',
      [
        'I also save which chests have been opened',
        'I save the gold as soon as a chest is opened',
        'I start the player far away from the chest',
      ],
      [
        'The gold already loads correctly. Nothing records that the chest is empty.',
        'They walk back and take the same gold again.',
      ],
      "Anything you don't save goes back to how it started. The save also has to say that the chest was opened.",
    ],
  );
  Y(
    'dalga',
    [
      "Her patlamada 200 konfeti node'u oluşturup düşünce siliyorsun. Arka arkaya patlamalarda oyun takılıyor. Konfeti sayısı aynı kalsın. Ne yaparsın?",
      [
        'Düşen konfetileri saklar, sonraki patlamada kullanırım',
        'Düşen konfetileri ekranın dışına taşırım',
        'Konfetileri yere düşmeden daha erken silerim',
      ],
      [
        'Her patlamada yine 200 yeni konfeti oluşur, eskiler de dışarıda birikir.',
        'Her patlamada yine 200 tane oluşturup silersin.',
      ],
      "Oyunu yoran, node'ları sürekli oluşturup silmek. Object pool biten parçaları saklar ve sonraki patlamada yeniden kullanır.",
    ],
    [
      'Each explosion creates 200 confetti nodes, and you delete them when they land. The game stutters when explosions come one after another. The amount of confetti should stay the same. What do you do?',
      [
        'I keep the landed pieces and use them in the next explosion',
        'I move the landed pieces somewhere off the screen',
        'I delete the pieces earlier, before they reach the ground',
      ],
      [
        'Each explosion still creates 200 new pieces, and the old ones pile up out there.',
        'You still create and delete 200 for each explosion.',
      ],
      'Creating and deleting nodes over and over is what slows the game down. An object pool keeps finished pieces and uses them again in the next explosion.',
    ],
  );
  Y(
    'ayikla',
    [
      'Ekranda canın -30 yazıyor. Canı kodun altı ayrı yeri değiştiriyor, hangisinin yanlış olduğunu bilmiyorsun. Önce ne yaparsın?',
      [
        'Altı yerde de canı yazdırıp ilk nerede bozulduğuna bakarım',
        "Can 0'ın altındaysa ekrana 0 yazdırırım",
        'Altı yeri de baştan yazarım',
      ],
      [
        'Ekran düzgün görünür ama can hâlâ -30. İyileşme iksiri içince de hata yine ortaya çıkar.',
        'Beşi zaten doğru olabilir. Onları yazarken yeni hata da ekleyebilirsin.',
      ],
      "Önce hatanın nerede başladığını bulursun. Canın 0'ın altına ilk indiği satır sana bakacağın yeri gösterir.",
    ],
    [
      "Your health shows as -30 on the screen. Six different places in the code change it, and you don't know which one is wrong. What do you do first?",
      [
        'I print the health in all six and see where it first goes wrong',
        'I show 0 on the screen when health is below 0',
        'I rewrite all six places',
      ],
      [
        'The screen looks right, but the health is still -30. The bug shows up again when you drink a healing potion.',
        'Five of them may be fine already. You could also add new bugs while rewriting them.',
      ],
      'First, find where the bug starts. The line where health first drops below 0 shows you where to look.',
    ],
  );
})(typeof window !== 'undefined' ? window : globalThis);
