/* messages.js — errors from the interpreter and the linter, and feedback from the tests. {0}, {1} stand for the parts that change. */
DIL.ekle({
  /* ---------- suggestions ---------- */
  '{0} mi demek istedin?': 'Did you mean {0}?',
  '{0} mı demek istedin?': 'Did you mean {0}?',
  '{0} mu demek istedin?': 'Did you mean {0}?',
  '{0} mü demek istedin?': 'Did you mean {0}?',
  /* ---------- syntax ---------- */
  '"{0}" fonksiyonu iki kez tanımlanmış': 'The function "{0}" is defined twice',
  '"{0}" {1} argüman bekliyor, {2} verildi': '"{0}" needs {1} arguments, but got {2}',
  '"{0}" en fazla {1} argüman alır, {2} verildi': '"{0}" takes at most {1} arguments, but got {2}',
  '"{0}" bir sabit (const); değiştirilemez.': '"{0}" is a constant (const), so it can\'t be changed.',
  '"{0}" fonksiyonu bulunamadı': 'Couldn\'t find the function "{0}"',
  '"{0}" tanımlı değil. Yeni bir değişken için "var {1} = ..." yaz.':
    '"{0}" isn\'t defined. For a new variable, write "var {1} = ...".',
  '"{0}" sınıfı bulunamadı': 'Couldn\'t find the class "{0}"',
  '"{0}" okunamadı: isimler rakamla başlayamaz, sayının içinde de harf olamaz.':
    "Couldn't read \"{0}\": names can't start with a digit, and numbers can't contain letters.",
  '"{0}" zaten hazır bir özellik ({1} içinde var); yeniden tanımlama.':
    '"{0}" is already a built-in property of {1}. Don\'t define it again.',
  '"=" işaretinin solunda değer atanabilecek bir şey olmalı: bir değişken, özellik ya da dizi elemanı.':
    'The left side of "=" must be something you can assign to: a variable, a property or an array element.',
  '"@{0}" diye bir işaret yok.': 'There\'s no annotation called "@{0}".',
  '"in" için sağ taraf Array, Dictionary ya da String olmalı, {0} verildi':
    'The right side of "in" must be an Array, Dictionary or String, but it\'s {0}',
  '$ işaretinden sonra node yolu gelmeli, örn. $Zamanlayici': 'A node path must follow the $ sign, for example $Timer',
  'Bu satır gereğinden fazla içeride. Üstündeki satırla aynı hizaya getir.':
    'This line is indented too far. Line it up with the one above.',
  'Bu satır içeride ama üstünde ":" ile biten bir satır (func, if, for…) yok. Baştaki girintiyi sil.':
    'This line is indented, but the line above doesn\'t end with ":" (func, if, for...). Delete the indent.',
  'Bu satırda açtığın "{0}" hiç kapanmıyor. Sonuna "{1}" ekle.':
    'The "{0}" you opened on this line is never closed. Add "{1}" at the end.',
  'Bu satırın başında hem Tab hem boşluk var. Baştaki boşlukları silip sadece Tab kullan.':
    'This line starts with both tabs and spaces. Delete the spaces and only use tabs.',
  'Bu satırın girintisi üstteki hiçbir blokla aynı hizada değil. Ait olduğu blokla aynı hizaya getir.':
    "This line's indent doesn't match any block above it. Line it up with the block it belongs to.",
  'Kodda ondalık sayı virgülle değil noktayla yazılır: {0}': 'In code, decimals use a point, not a comma: {0}',
  "Aynı node'un içinde {0} node oldu, durdurdum.": 'There are {0} nodes inside the same node, so I stopped it.',
  'Döngün durmadan node ekliyor olabilir.': 'Your loop may be adding nodes without stopping.',
  'Kodun bitmesi çok uzun sürdü, durdurdum. Bir döngü hiç bitmiyor ya da aynı işi tekrar tekrar yapıyor olabilir.':
    'Your code took too long, so I stopped it. A loop may never end, or it may be doing the same work over and over.',
  'Çok fazla adım ({0}) — sonsuz döngü ya da çok yavaş bir algoritma olabilir.':
    'Too many steps ({0}). It could be an infinite loop or a very slow algorithm.',
  'Çok fazla büyük dizi ya da metin üretildi. Döngü durmuyor olabilir.':
    'Too many large arrays or strings were created. A loop may never stop.',
  'Satırın sonuna ":" koymayı unuttun. func, if, elif, else, for ve while satırları ":" ile biter.':
    'You forgot the ":" at the end of the line. Lines with func, if, elif, else, for and while end with ":".',
  'Fazladan bir "{0}" var; açılmamış bir parantezi kapatıyor. Sil ya da eksik "{1}" işaretini ekle.':
    'There\'s an extra "{0}" that closes something you never opened. Delete it or add the missing "{1}".',
  '"{0}" ile açtığın yeri "{1}" ile kapatamazsın (açılan satır: {2}).':
    'You can\'t close "{0}" with "{1}" (opened on line {2}).',
  '"{0}" ile açtığın yeri "{1}" ile kapatamazsın.': 'You can\'t close "{0}" with "{1}".',
  'Bu satırda açtığın tırnak kapanmamış. Metnin sonuna da aynı tırnağı koy.':
    "The quote you opened on this line isn't closed. Put the same quote mark at the end of the text.",
  'Üç tırnakla açtığın metin hiç kapanmıyor.': 'The text you opened with three quotes is never closed.',
  'Metnin içinde "{0}" diye bir kaçış yok. Ters bölü yazdırmak istiyorsan {1} yaz.':
    'There\'s no escape "{0}" in strings. To print a backslash, write {1}.',
  'else şart almaz. Şart yazacaksan elif kullan, yazmayacaksan else: yaz.':
    "else doesn't take a condition. If you need one, use elif. If not, write else:",
  'break/continue bir döngünün içinde olmalı': 'break and continue must be inside a loop',
  'assert başarısız: {0}': 'assert failed: {0}',
  'assert başarısız': 'assert failed',
  'Yığın taştı: fonksiyon kendini çok derin çağırıyor (bitiş şartı eksik olabilir).':
    'Stack overflow: the function keeps calling itself (it may be missing a base case, the condition that stops it).',
  '"{0}" GDScript\'in kendi kelimesi, isim olarak kullanılamaz. Başka bir isim seç':
    '"{0}" is one of GDScript\'s own words, so you can\'t use it as a name. Pick another one',
  '"{0}" bir if bloğunun hemen ardından ve onunla aynı girintide gelmeli':
    '"{0}" must come right after an if block, with the same indent',
  'Bu satır hiçbir fonksiyonun içinde değil. func _ready(): gibi bir fonksiyonun altına, bir Tab içeri yaz':
    "This line isn't inside any function. Put it under a function like func _ready():, indented by one tab",
  'Burada ":" olmaz. Değişken tanımlıyorsan başına var, şart yazıyorsan başına if koy':
    "\":\" doesn't belong here. Put var in front if you're defining a variable, or if when it's a condition",
  'Burada bir değer bekleniyordu': 'A value was expected here',
  'Burada bir tip adı bekleniyordu (int, float, String gibi)':
    'A type name was expected here (like int, float or String)',
  'Fonksiyonlar iç içe tanımlanamaz: bu func satırı en dış seviyede (girintisiz) olmalı':
    "You can't define a function inside another one: this func line must have no indent",
  'Parantez içindeki değerlerin arasına virgül koymayı unutmuş olabilirsin':
    'You may have forgotten a comma between the values in the parentheses',
  'Fonksiyon çağrısı ")" ile kapanmalı': 'A function call must end with ")"',
  'fonksiyon adından sonra ( gelmeli': "the function's name must be followed by (",
  'parametre listesi ) ile kapanmalı': 'the parameter list must end with )',
  'parantez kapanmadı': "the parenthesis isn't closed",
  'Satır "{0}" sonrasında bitmeliydi. Arada bir işaret (+ , . gibi) eksik ya da iki satır birleşmiş olabilir':
    'The line should have ended after "{0}". A symbol like + , . may be missing, or two lines may have run together',
  'Satır burada bitmeliydi': 'The line should have ended here',
  'extends satırı dosyanın en başında, bütün tanımlardan önce olmalı':
    'The extends line must be at the top of the file, before everything else',
  'for satırı "for eleman in liste:" biçiminde olmalı': 'A for line must look like "for item in list:"',
  'const tanımlarken değerini de ver: const {0} = ...': 'Give a constant its value when you define it: const {0} = ...',
  'Fonksiyon "func" kelimesiyle başlar: func {0}():': 'A function starts with the word "func": func {0}():',
  'Değişken "var" ile tanımlanır: var {0} = ...': 'You define a variable with "var": var {0} = ...',
  '"{0}" değil {1} yaz; GDScript\'te büyük küçük harf önemli.':
    'Write {1}, not "{0}". Capital letters matter in GDScript.',
  '"{0}" değil {1} yaz.': 'Write {1}, not "{0}".',
  'GDScript\'te "else if" yok; bitişik olarak elif yaz.': 'GDScript has no "else if". Write elif, as one word.',
  "GDScript'te ++ yok. 1 artırmak için {0} yaz.": 'GDScript has no ++. To add 1, write {0}.',
  "GDScript'te -- yok. 1 azaltmak için {0} yaz.": 'GDScript has no --. To subtract 1, write {0}.',
  '=> diye bir işaret yok. "Büyük ya da eşit" için >= yaz.':
    'There\'s no => sign. For "greater than or equal to", write >=.',
  '=< diye bir işaret yok. "Küçük ya da eşit" için <= yaz.':
    'There\'s no =< sign. For "less than or equal to", write <=.',
  "GDScript'te for bir listeyi dolaşır: for i in range(10): yaz.":
    'In GDScript, for goes through a list. Write for i in range(10):',
  'Bir satırda tek "=" olabilir. İkinci değeri ayrı satırda ver; karşılaştırıyorsan == yaz.':
    'A line can only have one "=". Set the second value on its own line, or write == if you\'re comparing.',
  'Tek "=" değer atar ve burada kullanılamaz. Karşılaştırmak için == yaz.':
    'A single "=" sets a value and can\'t be used here. To compare, write ==.',
  'GDScript\'te blok { } ile açılmaz. Satırın sonuna ":" koy, alt satırları bir Tab içeri al.':
    'GDScript doesn\'t open blocks with { }. End the line with ":" and indent the lines below by one tab.',
  'İki tane ":" yazmışsın, biri yeter.': 'You wrote ":" twice. Once is enough.',
  'Uzun çizgi (—) yerine eksi işareti (-) yaz.': 'Write a minus sign (-) instead of a long dash (—).',
  'Çarpma için × değil * yaz.': 'To multiply, write * and not ×.',
  'Bölme için ÷ değil / yaz.': 'To divide, write / and not ÷.',
  '≠ yerine != yaz.': 'Write != instead of ≠.',
  '≤ yerine <= yaz.': 'Write <= instead of ≤.',
  '≥ yerine >= yaz.': 'Write >= instead of ≥.',
  /* ---------- while running ---------- */
  '"{0}" özelliği yok': 'There\'s no property called "{0}"',
  'Boş dizide back() kullanılamaz': "back() doesn't work on an empty array",
  'Boş dizide front() kullanılamaz': "front() doesn't work on an empty array",
  'Dizi indeksi int olmalı, {0} verildi': "An array index must be an int, but it's {0}",
  'İndeks int olmalı, {0} verildi': "An index must be an int, but it's {0}",
  "İndeks dışında: {0} (boyut {1}). Son eleman {2} numarada, saymaya 0'dan başlanır.":
    'Index out of range: {0} (size {1}). The last element is number {2}, because counting starts at 0.',
  'İndeks dışında: {0} (boyut {1}). Dizi boş.': 'Index out of range: {0} (size {1}). The array is empty.',
  'İndeks metnin dışında: {0} (boyut {1})': 'Index outside the text: {0} (size {1})',
  'İndeks dizinin dışında: {0} (boyut {1})': 'Index outside the array: {0} (size {1})',
  'Geçersiz işlem: {0} — metni sayıyla birleştirmek için str(sayı) kullan.':
    'Invalid operation: {0}. To join text and a number, use str(number).',
  'Geçersiz işlem: {0} — değerlerden biri null (atanmamış olabilir).':
    'Invalid operation: {0}. One of the values is null (it may not have been set).',
  'Geçersiz işlem: {0}': 'Invalid operation: {0}',
  'Sıfıra bölme (int / 0)': 'Division by zero (int / 0)',
  'Sıfıra bölme': 'Division by zero',
  'Sıfıra göre mod (int % 0)': 'Remainder by zero (int % 0)',
  'Sözlükte {0} anahtarı yok. Emin değilsen .get(anahtar, varsayılan) ya da .has(anahtar) kullan.':
    "The dictionary has no key {0}. If you're not sure, use .get(key, default) or .has(key).",
  'Sözlükte "{0}" anahtarı yok': 'The dictionary has no key "{0}"',
  'Tanımsız aksiyon: "{0}". Kullanılabilenler: {1}': 'Unknown action: "{0}". You can use: {1}',
  "Fonksiyon signal'e zaten bağlı": 'The function is already connected to the signal',
  "Bu fonksiyon signal'e zaten bağlı": 'This function is already connected to the signal',
  "Bu fonksiyon signal'e bağlı değil": "This function isn't connected to the signal",
  'connect() bir fonksiyon bekler: signal.connect(fonksiyon_adi) — parantezsiz':
    'connect() needs a function, without parentheses: signal.connect(function_name)',
  'Signal içinde "{0}" yok (connect / emit kullan)': 'Signals have no "{0}" (use connect or emit)',
  'null bir değer indekslenemez (null instance).': "You can't index a null value (null instance).",
  'null bir değer üzerinde "{0}()" çağrılamaz (null instance). Değişken henüz atanmamış olabilir.':
    'You can\'t call "{0}()" on a null value (null instance). The variable may not have been set yet.',
  'null bir değerin "{0}" özelliğine erişilemez (null instance).':
    'You can\'t read "{0}" from a null value (null instance).',
  'null bir değerin "{0}" özelliği değiştirilemez (null instance).':
    'You can\'t change "{0}" on a null value (null instance).',
  'Silinmiş bir nesneye erişildi (previously freed). queue_free() sonrası is_instance_valid(nesne) ile kontrol et.':
    'The code used a deleted object (previously freed). After queue_free(), check with is_instance_valid(object).',
  'String bekleniyordu, {0} verildi (str() ile çevirebilirsin)':
    'A String was expected, but got {0} (you can convert it with str())',
  'velocity sonsuz ya da NaN oldu (sıfıra bölme olabilir)':
    'velocity became infinite or NaN (maybe a division by zero)',
  'float ile % kullanılamaz; fmod(a, b) kullan': "You can't use % with a float. Use fmod(a, b)",
  'range adımı 0 olamaz': "The step of range can't be 0",
  'range() 1-3 argüman alır': 'range() takes 1 to 3 arguments',
  'clamp(değer, min, max) 3 argüman alır': 'clamp(value, min, max) takes 3 arguments',
  'Çarpışma katmanının numarası 1 ile 32 arasında olmalı.': 'A collision layer number must be between 1 and 32.',
  '"{0}" {1} içinde yok, {2} içinde var. Node türünü kontrol et.':
    '{1} doesn\'t have "{0}", but {2} does. Check the node type.',
  '"{0}" Godot\'ta var ama bu alıştırma alanında yok. Kodun yanlış değil; burada başka bir yol dene.':
    '"{0}" exists in Godot but not in this practice area. Your code isn\'t wrong. Try another way here.',
  "Script bir node'u genişletmeli: ilk satıra extends {0} yaz":
    'The script must extend a node: write extends {0} on the first line',
  '(Bilgi: _ready() fonksiyonu yok; çalıştırılacak bir şey bulunamadı.)':
    "(Info: there's no _ready() function, so there was nothing to run.)",
  'Çıktı çok uzun (300 satır); durduruldu.': 'The output is too long (300 lines), so it was stopped.',
  'Önceki test takıldı, bunu denemedim.': "The previous test got stuck, so I didn't try this one.",
  'Beklenen davranış görülmedi': "The expected behavior didn't happen",
  'Kodun sonunda bir şey yarım kalmış.': 'Something is unfinished at the end of your code.',
  '"{0}" adını robot kullanıyor, başka bir ad seç.': 'The robot uses the name "{0}". Pick another one.',
  '{0} (test kodunu çalıştırırken)': '{0} (while running the test)',
  'Çıktı: {0}': 'Output: {0}',
  '{0} sonunda () yok. Parantezsiz yazınca fonksiyon çalışmaz, şart da hep doğru sayılır.':
    "{0} has no () at the end. Without parentheses the function doesn't run, and the condition always counts as true.",
  /* ---------- linter ---------- */
  '"{0}" diye bir şey tanımlı değil. Metin yazmak istediysen tırnak içine al; değişkense önce var {1} = ... ile tanımla.':
    'Nothing called "{0}" is defined. If it\'s text, put it in quotes. If it\'s a variable, define it first with var {1} = ...',
  '"{0}" diye bir şey tanımlı değil. Yeni bir değişkense başına var koy: var {1} = ...':
    'Nothing called "{0}" is defined. If it\'s a new variable, put var in front: var {1} = ...',
  '"{0}" diye bir şey tanımlı değil.': 'Nothing called "{0}" is defined.',
  '"{0}" adında bir fonksiyon yok. Yazımını kontrol et ya da func {1}(...): ile tanımla.':
    'There\'s no function called "{0}". Check the spelling, or define it with func {1}(...):',
  '"{0}" adında bir fonksiyon yok.': 'There\'s no function called "{0}".',
  '"{0}" diye bir sınıf yok. extends satırındaki adı kontrol et.':
    'There\'s no class called "{0}". Check the name on the extends line.',
  '"{0}" diye bir sınıf yok.': 'There\'s no class called "{0}".',
  'Dizilerde "{0}" yok.': 'Arrays have no "{0}".',
  'Metinlerde "{0}" yok.': 'Strings have no "{0}".',
  'Sözlüklerde "{0}" yok.': 'Dictionaries have no "{0}".',
  '{0} içinde "{1}" yok.': '{0} has no "{1}".',
  '"{0}" fonksiyonu iki kez tanımlanmış (ilki {1}. satırda). Birini sil ya da adını değiştir.':
    'The function "{0}" is defined twice (first on line {1}). Delete one or rename it.',
  '"{0}" değişkeni iki kez tanımlanmış (ilki {1}. satırda). Birini sil ya da adını değiştir.':
    'The variable "{0}" is defined twice (first on line {1}). Delete one or rename it.',
  '"{0}" adı iki kez tanımlanmış (ilki {1}. satırda). Birini sil ya da adını değiştir.':
    'The name "{0}" is defined twice (first on line {1}). Delete one or rename it.',
  '"{0}" adı {1}. satırda bir {2} için kullanılmış. Başka bir ad seç.':
    'The name "{0}" is already used for a {2} on line {1}. Pick another one.',
  'değişken': 'variable',
  'sabit': 'constant',
  'fonksiyon': 'function',
  'sinyal': 'signal',
  'sınıf': 'class',
  'enum değeri': 'enum value',
  'parametre': 'parameter',
  '"{0}" zaten {1} içinde hazır var. Yeniden tanımlama; doğrudan {2} = ... diye kullan ya da başka bir ad seç.':
    '"{0}" is already built into {1}. Don\'t define it again: use {2} = ... directly, or pick another name.',
  '"{0}" zaten {1} içinde hazır var. Başka bir ad seç.': '"{0}" is already built into {1}. Pick another name.',
  '"{0}" zaten {1} içinde hazır bir fonksiyon. Kendi fonksiyonuna başka bir ad ver.':
    '"{0}" is already a built-in function of {1}. Give yours another name.',
  '"{0}" Godot\'un hazır tiplerinden birinin adı. Başka bir ad seç.':
    '"{0}" is the name of a built-in Godot type. Pick another one.',
  '"{0}" Godot\'un hazır sınıflarından birinin adı. Başka bir ad seç.':
    '"{0}" is the name of a built-in Godot class. Pick another one.',
  '"{0}" bu fonksiyonda zaten var. Yeni değer vermek için başındaki var\'ı sil; ayrı bir değişken istiyorsan başka ad seç.':
    '"{0}" already exists in this function. To give it a new value, delete the var in front. For a separate variable, pick another name.',
  '"{0}" bu fonksiyonda zaten var (parametre). Yeni değer vermek için başındaki var\'ı sil; ayrı bir değişken istiyorsan başka ad seç.':
    '"{0}" already exists in this function (it\'s a parameter). To give it a new value, delete the var in front. For a separate variable, pick another name.',
  'Godot {0} fonksiyonunu tek parametreyle çağırır. func {1} yaz.':
    'Godot calls {0} with one parameter. Write func {1}',
  'Godot {0} fonksiyonunu parametresiz çağırır. func {1} yaz.': 'Godot calls {0} without parameters. Write func {1}',
  '"{0}" bir sabit (const), değeri değiştirilemez. Değişecekse var ile tanımla.':
    '"{0}" is a constant (const), so its value can\'t change. If it needs to change, define it with var.',
  '"{0}" {1} tipinde; ona {2} verilemez.': '"{0}" is {1}, so you can\'t give it {2}.',
  '"{0}" {1} tipinde; ona {2} verilemez. Metne çevirmek için str(...) kullan.':
    '"{0}" is {1}, so you can\'t give it {2}. Use str(...) to turn it into text.',
  '"{0}" {1} tipinde; ona {2} verilemez. Tırnakları kaldır.':
    '"{0}" is {1}, so you can\'t give it {2}. Remove the quotes.',
  '{0} {1} olmalı, sen {2} verdin.': '{0} must be {1}, but you gave it {2}.',
  '{0}() sayı ister, sen {1} verdin.': '{0}() needs a number, but you gave it {1}.',
  '{0}() içindeki "{1}"': '"{1}" in {0}()',
  'Metin ile {0} "+" işaretiyle birleştirilemez. str(...) ile metne çevir: {1}':
    'You can\'t join text and {0} with "+". Turn it into text with str(...): {1}',
  '{0} ile {1} karşılaştırılamaz; ikisi aynı tipte olmalı.':
    "You can't compare {0} with {1}. Both must be the same type.",
  '{0} ile {1} arasında "{2}" kullanılamaz.': 'You can\'t use "{2}" between {0} and {1}.',
  '{0}() en az {1} değer ister, sen {2} verdin.{3}': '{0}() needs at least {1} values, but you gave it {2}.{3}',
  '{0}() {1} değer ister, sen {2} verdin.': '{0}() needs {1} values, but you gave it {2}.',
  '{0}() {1} değer ister, sen {2} verdin. Sırası: {3}':
    '{0}() needs {1} values, but you gave it {2}. The order is: {3}',
  '{0}() {1} değer ister, parantezin içi boş.': '{0}() needs {1} values, but the parentheses are empty.',
  '{0}() {1} değer ister, parantezin içi boş. Sırası: {2}':
    '{0}() needs {1} values, but the parentheses are empty. The order is: {2}',
  '{0}() en fazla {1} değer alır, sen {2} verdin.': '{0}() takes at most {1} values, but you gave it {2}.',
  '{0}() en fazla {1} değer alır, sen {2} verdin. Sırası: {3}':
    '{0}() takes at most {1} values, but you gave it {2}. The order is: {3}',
  '{0}() değer almaz; parantezin içini boş bırak.': '{0}() takes no values. Leave the parentheses empty.',
  '"{0}" bir signal. Yaymak için {1}.emit(...) yaz.': '"{0}" is a signal. To send it, write {1}.emit(...).',
  '"{0}" bir sinyal. Signal\'i yaymak için {1}.emit(...) yaz.': '"{0}" is a signal. To send it, write {1}.emit(...).',
  '"{0}" bir değişken, doğrudan çağrılamaz. Parantezleri sil.':
    '"{0}" is a variable, so you can\'t call it. Delete the parentheses.',
  '"{0}" bir özellik, fonksiyon değil. Parantezleri sil.':
    '"{0}" is a property, not a function. Delete the parentheses.',
  '"{0}" burada henüz yok; {1}. satırda tanımlanıyor. Önce tanımla, sonra kullan.':
    '"{0}" doesn\'t exist here yet, it\'s defined on line {1}. Define it first, then use it.',
  '"{0}" {1}. satırdaki bloğun içinde tanımlı ve o blok bitince yok oluyor. Bloktan önce, dışarıda tanımla.':
    '"{0}" is defined inside the block on line {1} and disappears when the block ends. Define it before the block.',
  '"{0}" burada yok; "{1}" fonksiyonunun içinde tanımlı ve sadece orada geçerli. Parametre olarak ver ya da en üstte tanımla.':
    '"{0}" doesn\'t exist here. It\'s defined inside the function "{1}" and only works there. Pass it as a parameter or define it at the top.',
  '"{0}" bir değer döndürmez (void), bu yüzden sonucu kullanılamaz. print sadece ekrana yazar.':
    '"{0}" doesn\'t return a value (void), so you can\'t use its result. print only writes to the screen.',
  '"{0}" bir değer döndürmez (void), bu yüzden sonucu kullanılamaz. Ayrı bir satırda çağır.':
    '"{0}" doesn\'t return a value (void), so you can\'t use its result. Call it on its own line.',
  '"{0}" bir sonuç vermedi: return yazmayı unutmuş olabilirsin. print sadece ekrana yazar, return ise değeri geri verir.':
    '"{0}" gave no result. You may have forgotten return. print only writes to the screen, while return hands the value back.',
  '"{0}" bir sonuç vermedi: return yazmayı unutmuş olabilirsin. Hesapladığın değeri return ile geri ver.':
    '"{0}" gave no result. You may have forgotten return. Hand back the value you worked out with return.',
  '"{0}" bu değerlerle hiçbir return\'e ulaşmadı. Bütün durumlar için bir return olduğundan emin ol.':
    'With these values, "{0}" never reached a return. Make sure every case has one.',
  /* ---------- tests of the trial lessons ---------- */
  'Sağa basınca sola gidiyor. SPEED eksi olunca yön ters döner.':
    'It goes left when you press right. A negative SPEED flips the direction.',
  "Karakter hâlâ yerinde duruyor. SPEED 0'dan büyük olmalı.":
    "The character still isn't moving. SPEED must be greater than 0.",
  'Kıpırdıyor ama çok yavaş. SPEED biraz daha büyük olsun.': 'It moves, but very slowly. Make SPEED a bit bigger.',
  'Sola basınca geri dönmüyor.': "It doesn't go back when you press left.",
  'Sağa basınca sola gidiyor': 'Goes left when you press right',
  'Sola basınca sağa gidiyor': 'Goes right when you press left',
  'SPEED sayısının iki katı hızla gidiyor': 'Moves at twice the SPEED number',
  'Sağa bastım, yine sağa gitti.': 'I pressed right, and it still went right.',
  'Sağa bastım, karakter kıpırdamadı.': "I pressed right, and the character didn't move.",
  'Sola bastım, sağa gitmedi.': "I pressed left, and it didn't go right.",
  'SPEED {0}. Artı bir sayı kalsın, yönü başka yerde çevir.':
    'SPEED is {0}. Keep it positive and flip the direction somewhere else.',
  'SPEED {0}, karakterin hızı {1}. {2} olmalıydı.': "SPEED is {0} and the character's speed is {1}. It should be {2}.",
  'Üç satır doğru yazılıyor': 'All three lines are printed correctly',
  'Sağa basılıyken velocity.x {0} olmalı; şu an {1}': "While right is held, velocity.x should be {0}. It's {1}",
  'Tuş bırakılınca karakter durmalı; velocity.x = {0}':
    'The character should stop when the key is released. velocity.x is {0}',
  'Sola basılıyken velocity.x -{0} olmalı': 'While left is held, velocity.x should be -{0}',
  'Havadan bırakılan karakter 1,5 saniye içinde yere inmeli (yerçekimi)':
    'A character dropped from the air should land within 1.5 seconds (gravity)',
  'Karakter zeminde durmalı': 'The character should stand on the ground',
  '"jump" basılınca velocity.y yaklaşık {0} olmalı; şu an {1}':
    'When "jump" is pressed, velocity.y should be about {0}. It\'s {1}',
  'Zıplama yüksekliği {0} px; yaklaşık {1} px bekleniyordu': 'The jump is {0} px high. About {1} px was expected',
  'Zıpladıktan sonra yere geri inmeli': 'It should come back down after the jump',
  'Test için havada olmalıydı': 'It should have been in the air for this test',
  'Havadayken tekrar zıplanmamalı (çift zıplama olmamalı)': "It shouldn't jump again in the air (no double jump)",
  'Zıpladıktan hemen sonra bir daha basınca havada yeniden zıpladı. Zıpladığın an coyote süresini bitir.':
    'Pressing again right after a jump made it jump again in the air. End the coyote time the moment it jumps.',
  'Karakter çıkıntıdan yürüyerek düşemedi': "The character couldn't walk off the ledge",
  'Çıkıntıdan düştükten 0,05 sn sonra zıplama hâlâ çalışmalı (coyote time)':
    'A jump should still work 0.05 s after leaving the ledge (coyote time)',
  '0,25 sn sonra coyote süresi bitmiş olmalı; havada zıplanmamalı':
    "After 0.25 s, coyote time should be over and it shouldn't jump in the air",
  'Tam: {0} px, 4 kare basış: {1} px. Kısa basış en az 40 px daha alçak olmalı':
    'Full jump: {0} px, 4-frame press: {1} px. The short press should be at least 40 px lower',
  'En yüksek düşme hızı {0}; 700 ile sınırlanmalı': 'The top fall speed is {0}. It should be limited to 700',
  'Test için karakter havadan düşüp yere inebilmeli': 'For this test, the character must be able to fall and land',
  'Yere inmeden 4 kare önce basılan zıplama, iner inmez gerçekleşmeli (jump buffer)':
    'A jump pressed 4 frames before landing should happen on landing (jump buffer)',
  '20 kare (0,33 sn) önceki basış artık geçersiz olmalı; tampon süresi 0,1 sn':
    "A press from 20 frames (0.33 s) ago shouldn't count anymore. The buffer lasts 0.1 s",
  'Zıpladım, havada bir daha bastım. velocity.y {0} oldu, -560 civarı olmalıydı.':
    'I jumped and pressed again in the air. velocity.y became {0}. It should be around -560.',
  'Havada ikinci kez de zıpladı, yani toplam üç zıplama oldu.':
    "It jumped a second time in the air, so that's three jumps in total.",
  'Kenardan düştüm, 0,25 saniye sonra bastım, zıplamadı.':
    "I fell off the edge and pressed 0.25 seconds later. It didn't jump.",
  'Kenardan düştükten sonra havada iki kez zıpladı.': 'After falling off the edge, it jumped twice in the air.',
  'Kenardan yeni düştüm, hemen bastım, zıplamadı.': "I'd just left the edge and pressed right away. It didn't jump.",
  'Kenardan düşer düşmez zıpladım. Havada bir hakkım daha olmalıydı ama zıplamadı.':
    "I jumped right after leaving the edge. I should have had one more jump in the air, but it didn't jump.",
  'Yere indim, yeniden zıpladım. Havadaki hakkım geri gelmemiş.':
    "I landed and jumped again. The air jump hadn't come back.",
  'Havada bir kez daha zıplamalıydı.': 'It should have jumped once more in the air.',
  'Karakter yere inmedi.': "The character didn't land.",
  'Havadaki hakkımı kullandım, inişten 4 kare önce bastım. İnince zıplamalıydı.':
    'I used up the air jump and pressed 4 frames before landing. It should have jumped on landing.',
  'Hiç açmayan {0}, seçerek açan {1} altın topladı. Sandık açmaya değmiyor.':
    "Never opening got {0} gold, picking and choosing got {1}. Chests aren't worth opening.",
  'Hep açan {0}, seçerek açan {1} altın topladı. Sandığın bedeli hafif.':
    'Always opening got {0} gold, picking and choosing got {1}. The chest is too cheap.',
  'Sandık açan {0}, hiç açmayan {1} altın topladı. Kattan çıkan altının önemi kalmadı.':
    "Opening chests got {0} gold, never opening got {1}. The gold on the floors doesn't matter anymore.",
  'Torbada 30 altın vardı, sandıktan sonra {0} olmalıydı, {1} oldu.':
    'The bag had 30 gold. After the chest it should be {0}, but it was {1}.',
  "Meşale 15'ti, {0} kalmalıydı, {1} kaldı.": 'The torch was at 15. It should be {0} now, but it was {1}.',
  'İkinci kez açtım, yine altın verdi.': 'I opened it a second time and it gave gold again.',
  'Sandık altın vermedi.': "The chest didn't give any gold.",
  'Sandık olmayan katta altın ya da ışık değişti.': 'The gold or the light changed on a floor without a chest.',
  'Son ışığını sandıkta harcadın ama torbada {0} altın kaldı.':
    "You spent your last light on the chest, but there's still {0} gold in the bag.",
  'Dört sandık açtım, sırayla {0} ışık yaktı. {1} olmalıydı.':
    'I opened four chests, and they burned {0} light in order. It should be {1}.',
  'Üç boş katta open_chest() çağırdım, sonra ilk sandığı açtım. {0} ışık yakmalıydı, {1} yaktı.':
    'I called open_chest() on three empty floors, then opened the first chest. It should burn {0} light, but it burned {1}.',
  'CHEST_TORCH {0}, CHEST_GOLD {1}. CHEST_TORCH 1 ile 10 arasında, CHEST_GOLD en çok 200 olsun.':
    'CHEST_TORCH is {0}, CHEST_GOLD is {1}. Keep CHEST_TORCH between 1 and 10, and CHEST_GOLD at 200 or less.',
  'Hiç açmayan {0}, seçerek açan {1} altın topladı. Fark %40 olmalı.':
    'Never opening got {0} gold, picking and choosing got {1}. The gap should be 40%.',
  'Seçerek açan {0}, hiç açmayan {1} altın topladı. Sandık madenin önüne geçti.':
    'Picking and choosing got {0} gold, never opening got {1}. Chests now matter more than the mine.',
  'Hep açan {0}, seçerek açan {1} altın topladı. Hep açan en çok {2} toplamalı.':
    'Always opening got {0} gold, picking and choosing got {1}. Always opening should get {2} at most.',
});
DIL.ekle({
  '"{0}" tanımlı değil. Önce var {1} = ... ile tanımla ya da yazımını kontrol et.':
    '"{0}" isn\'t defined. Define it first with var {1} = ..., or check the spelling.',
  '"{0}" tanımlı değil. Önce var {1} = ... ile tanımla ya da yazımını kontrol et. (test kodunu çalıştırırken)':
    '"{0}" isn\'t defined. Define it first with var {1} = ..., or check the spelling. (while running the test)',
});
DIL.ekle({ 'Çıktı:': 'Output:' });
DIL.ekle({
  '"{0}" {1} tipinde; ona {2} verilemez. Sayıya çevirmek için int(...) kullan.':
    '"{0}" is {1}, so you can\'t give it {2}. Use int(...) to turn it into a number.',
  '"{0}" {1} tipinde; ona {2} verilemez. Sayıya çevirmek için float(...) kullan.':
    '"{0}" is {1}, so you can\'t give it {2}. Use float(...) to turn it into a number.',
  '{0} üzerinde "{1}()" çağrılamaz': 'You can\'t call "{1}()" on {0}',
  '{0} içinde "{1}" yok': '{0} has no "{1}"',
  '{0} (bulunan: {1})': '{0} (found: {1})',
  'satır sonu': 'end of line',
  'girinti azalması': 'end of the indent',
  '{0} tipinde "{1}()" diye bir şey yok.': '{0} has no "{1}()".',
  '{0} tipinde "{1}" diye bir özellik yok.': '{0} has no property "{1}".',
});
DIL.ekle({ 'Kodda {0} print var.': 'Your code has {0} print calls.' });
/* ---------- linter, rarer messages. Sentences are looked up one by one, so the shared endings are written once. ---------- */
DIL.ekle({
  '"{0}" bir sabit (const); içindeki değerler de değiştirilemez.':
    '"{0}" is a constant (const), so the values inside it can\'t change either.',
  'Değişecekse var ile tanımla.': 'If it needs to change, define it with var.',
  '"{0}" bu fonksiyonda zaten var.': '"{0}" already exists in this function.',
  '"{0}" bu fonksiyonda zaten var (parametre).': '"{0}" already exists in this function (it\'s a parameter).',
  '"{0}" bu fonksiyonda zaten var (for döngüsünün değişkeni).':
    '"{0}" already exists in this function (it\'s the for loop\'s variable).',
  '"{0}" bu fonksiyonda zaten var ({1}).': '"{0}" already exists in this function ({1}).',
  "Yeni değer vermek için başındaki var'ı sil; ayrı bir değişken istiyorsan başka ad seç.":
    'To give it a new value, delete the var in front. If you want a separate variable, pick another name.',
  'Başka bir ad seç.': 'Pick another name.',
  '"{0}" bu kalıpta iki kez kullanılmış.': '"{0}" is used twice in this pattern.',
  '"{0}" parametresi iki kez yazılmış.': 'The parameter "{0}" is written twice.',
  '"{0}" bu enum içinde iki kez var.': '"{0}" is in this enum twice.',
  '"{0}" {1} döndüreceğini söylüyor ama içinde return ile verilen bir değer yok.':
    '"{0}" says it returns {1}, but no return inside it gives a value.',
  '"{0}" {1} döndürmeli ama bazı yollarda return\'e ulaşılmıyor.':
    '"{0}" should return {1}, but some paths never reach a return.',
  'Fonksiyonun sonuna da bir return ekle.': 'Add a return at the end of the function too.',
  '"{0}" void yazıyor, yani değer döndürmez.': '"{0}" says void, so it doesn\'t return a value.',
  '"-> void" yerine döndürdüğün tipi yaz ya da return\'ün yanındaki değeri sil.':
    'Replace "-> void" with the type you return, or delete the value after return.',
  '"{0}" {1} döndürmeli; return\'ün yanına bir değer yaz.': '"{0}" should return {1}. Write a value after return.',
  '"{0}" {1} döndüreceğini söylüyor ama burada {2} dönüyor.': '"{0}" says it returns {1}, but here it returns {2}.',
  '":=" sağ taraftaki değerin tipini anlayamıyor.': '":=" can\'t work out the type of the value on the right.',
  'Tipi kendin yaz ({0}) ya da sadece "=" kullan.': 'Write the type yourself ({0}), or just use "=".',
  '{0} değer almaz; parantezin içini boş bırak.': '{0} takes no values. Leave the parentheses empty.',
  'Değer almasını istiyorsan sınıfa func _init(...) ekle.':
    'If you want it to take values, add func _init(...) to the class.',
  '{0} sadece bir for ya da while döngüsünün içinde kullanılabilir.': '{0} only works inside a for or while loop.',
  'null bir tip belirtmez, ":=" burada çalışmaz.': 'null has no type, so ":=" doesn\'t work here.',
  '"{0}: Tip = null" diye tipini yaz ya da sadece "=" kullan.':
    'Write its type, as in "{0}: Type = null", or just use "=".',
  '"{0}" tanımlı değil.': '"{0}" isn\'t defined.',
  'Önce var {0} = ... ile tanımla ya da yazımını kontrol et.':
    'Define it first with var {0} = ..., or check the spelling.',
  'Bu dizi sadece {0} alır; içinde {1} var.': 'This array only takes {0}, but it has {1} in it.',
  'Sayıya çevirmek için int(...) kullan.': 'Use int(...) to turn it into a number.',
  'Sayıya çevirmek için float(...) kullan.': 'Use float(...) to turn it into a number.',
  'Metne çevirmek için str(...) kullan.': 'Use str(...) to turn it into text.',
  'Tırnakları kaldır.': 'Remove the quotes.',
  '{0}() içindeki "{1}" {2} olmalı, sen {3} verdin.': '"{1}" in {0}() must be {2}, but you gave it {3}.',
  '% sadece tam sayılarla çalışır.': '% only works with whole numbers.',
  'Ondalıklı sayılar için fmod(a, b) kullan.': 'For decimals, use fmod(a, b).',
  '{0} önüne "{1}" konamaz.': 'You can\'t put "{1}" in front of {0}.',
  '"{0}" bir değer döndürmez (void), bu yüzden sonucu kullanılamaz.':
    '"{0}" doesn\'t return a value (void), so you can\'t use its result.',
  'Diziyi yerinde değiştirir; ayrı satırda çağır, sonra diziyi kullan.':
    'It changes the array in place. Call it on its own line, then use the array.',
  'Ayrı bir satırda çağır.': 'Call it on its own line.',
  'Sözlüklerde "{0}" yok.': 'Dictionaries have no "{0}".',
  '{0} tipinde bir değerin [ ] ile elemanı alınamaz.': "You can't use [ ] to get an element from {0}.",
  'Metnin sıra numarası sayı olmalı, metin olamaz.': "A String's index must be a number, not text.",
  'Dizinin sıra numarası sayı olmalı, metin olamaz.': "An array's index must be a number, not text.",
  'len() dizi, sözlük ya da metin uzunluğu verir; {0} için kullanılamaz.':
    "len() gives the length of an array, a dictionary or text. It doesn't work on {0}.",
  '{0} {1} tipine çevrilemez.': "{0} can't be converted to {1}.",
  '{0} iki sayı ister: {1}(x, y)': '{0} needs two numbers: {1}(x, y)',
  '{0}(x, y) iki sayı almalı': '{0}(x, y) needs two numbers',
  'for ile bool üzerinde dönülemez; bir sayı, dizi ya da metin ver.':
    "for can't loop over a bool. Give it a number, an array or text.",
  '{0} üzerinde for ile dönülemez': "for can't loop over {0}",
  '"{0}" bir fonksiyon; ona değer atanamaz.': '"{0}" is a function, so you can\'t assign to it.',
  '"{0}" bir sinyal; ona değer atanamaz.': '"{0}" is a signal, so you can\'t assign to it.',
  '"{0}" bir sınıf; ona değer atanamaz.': '"{0}" is a class, so you can\'t assign to it.',
  '"{0}" bir {1}; ona değer atanamaz.': 'You can\'t assign to "{0}", it\'s a {1}.',
  '"{0}" bir {1}, tip olarak kullanılamaz.': '"{0}" is a {1}, so it can\'t be used as a type.',
  'enum değerleri değiştirilemez.': "Enum values can't be changed.",
  'enum değerleri sadece tam sayı olabilir.': 'Enum values can only be whole numbers.',
  'enum değerleri { } içinde olmalı': 'Enum values go inside { }',
  '{0} değer döndürmez; "-> {1}" yerine "-> void" yaz.':
    '{0} doesn\'t return a value. Write "-> void" instead of "-> {1}".',
  "delta bir float'tır: func {0}(delta: float):": 'delta is a float: func {0}(delta: float):',
  "{0} değer döndürmez; return'ün yanındaki değeri sil.": "{0} doesn't return a value. Delete the value after return.",
  'const değeri kod çalışmadan önce belli olmalı; burada çalışınca hesaplanan bir şey var.':
    'A const value must be known before the code runs, but part of this is worked out while running.',
  'const yerine var kullan.': 'Use var instead of const.',
  '"{0}" kendi değerini tanımlarken kullanılıyor.': '"{0}" is used while its own value is being defined.',
  'Henüz bir değeri yok; başka bir değer ver.': 'It has no value yet, so give it another one.',
  'Dosya bulunamadı: "{0}"': 'File not found: "{0}"',
  'static fonksiyon "{0}" değişkenini göremez, çünkü o nesneye ait.':
    'A static function can\'t see the variable "{0}", because it belongs to the object.',
  'Parametre olarak ver ya da static var yap.': 'Pass it as a parameter, or make it static var.',
  'static fonksiyon "{0}" özelliğini göremez, çünkü o nesneye ait.':
    'A static function can\'t see the property "{0}", because it belongs to the object.',
  'static fonksiyondan static olmayan "{0}" çağrılamaz.': 'A static function can\'t call "{0}", which isn\'t static.',
  'static fonksiyonda self yoktur; static bir nesneye ait değildir.':
    "There's no self in a static function, because it doesn't belong to an object.",
  'static fonksiyondan "{0}" çağrılamaz; o bir nesneye ait.':
    'A static function can\'t call "{0}", because it belongs to an object.',
  'static fonksiyonda "{0}" signal\'i kullanılamaz.': 'A static function can\'t use the signal "{0}".',
  'static fonksiyonda $ kullanılamaz.': "You can't use $ in a static function.",
  'Üst sınıfta yazılmış bir "{0}" yok; super burada bir şey çağıramaz.':
    'The parent class has no "{0}", so super has nothing to call here.',
  'Bu satırı sil.': 'Delete this line.',
  '"{0}" üst sınıf {1} içinde {2} parametre alıyor; burada da aynı parametreleri yaz: func {3}':
    '"{0}" takes {2} parameters in the parent class {1}. Write the same parameters here: func {3}',
  '"{0}" üst sınıf {1} içinde static tanımlı; burada da static olmalı.':
    '"{0}" is static in the parent class {1}, so it must be static here too.',
  '"{0}" üst sınıfta {1} tipinde; burada {2} olamaz.': '"{0}" is {1} in the parent class. It can\'t be {2} here.',
  '"{0}" üst sınıfta {1} döndürüyor; burada {2} olamaz.':
    '"{0}" returns {1} in the parent class. It can\'t return {2} here.',
  '"{0}" zaten üst sınıf {1} içinde var.': '"{0}" is already in the parent class {1}.',
  'Yeniden tanımlamadan kullanabilirsin.': 'You can use it without defining it again.',
  '_init değer döndüremez; sadece "return" yaz ya da satırı sil.':
    '_init can\'t return a value. Write only "return", or delete the line.',
  '_init değer döndüremez; "-> {0}" kısmını sil.': '_init can\'t return a value. Delete "-> {0}".',
  'İçteki sınıf, dışarıdaki "{0}" değişkenini göremez.': 'The inner class can\'t see the outside variable "{0}".',
  'İçteki sınıf, dışarıdaki "{0}" fonksiyonunu göremez.': 'The inner class can\'t see the outside function "{0}".',
  'İçteki sınıf, dışarıdaki "{0}" signal\'ini göremez.': 'The inner class can\'t see the outside signal "{0}".',
  'Parametre olarak ver ya da bu sınıfın içinde tanımla.': 'Pass it as a parameter, or define it inside this class.',
  'Bu sınıfın içinde tanımla.': 'Define it inside this class.',
  'Bu sınıfta "{0}" yok; onu sadece Node\'dan türeyen sınıflar bilir.':
    'This class has no "{0}". Only classes that inherit from Node have it.',
  "$ sadece Node'dan türeyen sınıflarda çalışır.": '$ only works in classes that inherit from Node.',
  "@onready sadece Node'dan türeyen sınıflarda çalışır.": '@onready only works in classes that inherit from Node.',
  'Tek satırlık seçimde else de gerekir: a if şart else b': 'A one-line choice also needs else: a if condition else b',
  '"{0}" diye bir tip yok.': 'There\'s no type called "{0}".',
  '@export hangi tipte bir değer bekleyeceğini bilmeli.': '@export needs to know what type of value to expect.',
  'Tip yaz (@export var {0}: int) ya da başlangıç değeri ver.':
    'Write a type (@export var {0}: int) or give it a starting value.',
  'Node bulunamadı: "{0}" ("{1}" node\'una göre).': 'Node not found: "{0}" (relative to the node "{1}").',
  'Adı ve yolu kontrol et; _ready() öncesinde erişiyorsan @onready kullan.':
    'Check the name and the path. If you use it before _ready(), add @onready.',
  "Node'lar oyun başlarken henüz hazır değil.": "Nodes aren't ready yet when the game starts.",
  'Başına @onready koy: @onready var {0} = ...': 'Put @onready in front: @onready var {0} = ...',
  'Varsayılan değeri olan parametreler en sonda olmalı; "{0}" onlardan önce gelmeli.':
    'Parameters with a default value go last. "{0}" must come before them.',
  'Parametre void olamaz; void sadece "değer döndürmez" demektir.':
    'A parameter can\'t be void. void only means "returns nothing".',
  'Tipi sil ya da gerçek tipini yaz.': 'Delete the type, or write the real one.',
  '"{0}" bir değişken, doğrudan çağrılamaz.': '"{0}" is a variable, so you can\'t call it directly.',
  '"{0}" bir parametre, doğrudan çağrılamaz.': '"{0}" is a parameter, so you can\'t call it directly.',
  '"{0}" bir {1}, doğrudan çağrılamaz.': '"{0}" is a {1}, so you can\'t call it directly.',
  'İçinde fonksiyon varsa {0}.call(...) yaz.': 'If it holds a function, write {0}.call(...).',
  '"{0}" bir değişken; içinde fonksiyon varsa {1}.call(...) yaz.':
    '"{0}" is a variable. If it holds a function, write {1}.call(...).',
  "Signal'i yaymak için {0}.emit(...) yaz.": 'To send the signal, write {0}.emit(...).',
  'Fonksiyon gibi çağrılamaz.': "You can't call it like a function.",
  '"{0}" diye bir şey tanımlı değil.': 'Nothing called "{0}" is defined.',
  'Metin yazmak istediysen tırnak içine al; değişkense önce var {0} = ... ile tanımla.':
    "If it's text, put it in quotes. If it's a variable, define it first with var {0} = ...",
  'Yeni bir değişkense başına var koy: var {0} = ...': "If it's a new variable, put var in front: var {0} = ...",
  '"{0}" bir nesneye ait; {1} sınıfının üzerinden çağrılamaz.':
    '"{0}" belongs to an object. You can\'t call it on the class {1}.',
  "Sahnedeki node'u kullan: {0}": 'Use the node in the scene: {0}',
  '"{0}" bir nesneye ait.': '"{0}" belongs to an object.',
  'Önce var nesne = {0}.new() ile nesne oluştur, sonra nesne.{1}(...) yaz.':
    'First make one with var object = {0}.new(), then write object.{1}(...).',
  '"{0}" nesnelere ait.': '"{0}" belongs to objects.',
  'Önce {0}.new() ile bir nesne oluştur.': 'First make an object with {0}.new().',
  '"{0}" bir sınıf.': '"{0}" is a class.',
  'Nesne oluşturmak için {0} yaz.': 'To make an object, write {0}.',
  '"{0}" fonksiyonu bulunamadı.': 'The function "{0}" wasn\'t found.',
  '{0} diye tanımla.': 'Define it as {0}',
  'set için kullanılan "{0}" tek parametre almalı.': '"{0}", used for set, must take one parameter.',
  'preload yolu tırnak içinde doğrudan ister: preload("res://...").':
    'preload needs the path directly, in quotes: preload("res://...").',
  'Değişkenle yüklemek için load kullan.': 'To load with a variable, use load.',
  'Sözlükte {0} anahtarı iki kez var.': 'The dictionary has the key {0} twice.',
  'dizi ] ile kapanmalı': 'The array must end with ]',
  'sözlük } ile kapanmalı': 'The dictionary must end with }',
  'Burada bir isim bekleniyordu': 'A name was expected here',
  '"{0}" içinde await var; sonucunu almak için başına await yaz: {1}':
    '"{0}" has await inside. To get its result, put await in front: {1}',
  'class_name dosyanın başında, bütün tanımlardan önce olmalı':
    'class_name goes at the top of the file, before everything else',
  'Aynı satırda birden çok kalıp varken var kullanılamaz.': "You can't use var when a line has several patterns.",
  'Bir değişkende ya da dizide duran fonksiyon .call() ile çağrılır: {0}':
    'A function stored in a variable or an array is called with .call(): {0}',
  '"Dizinin elemanı" {0} tipinde; ona {1} verilemez.': "The array's elements are {0}, so you can't give it {1}.",
  '"{0}" {1} tipinde; ona {2} verilemez.': '"{0}" is {1}, so you can\'t give it {2}.',
  '"{0}" GDScript\'in kendi kelimesi, isim olarak kullanılamaz.':
    '"{0}" is one of GDScript\'s own words, so it can\'t be a name.',
  'Başka bir isim seç': 'Pick another name',
  '"{0}" bir tip adı, tek başına değer olamaz.': '"{0}" is a type name. It isn\'t a value on its own.',
  '{0} gibi yaz.': 'Write something like {0}.',
  '{0}(...) ile çevirebilir ya da bir değer yazabilirsin.': 'You can convert with {0}(...), or write a value.',
  '{0} tipi as ile {1} yapılamaz.': "You can't turn {0} into {1} with as.",
  '{0}(...) ile çevir.': 'Convert it with {0}(...).',
  'Buraya her tür olay gelir: func {0}(event: InputEvent): yaz, içeride "if event is {1}:" ile ayır.':
    'Every kind of event comes here. Write func {0}(event: InputEvent): and check inside with "if event is {1}:".',
  'Signal parametrelerinin varsayılan değeri olamaz.': "Signal parameters can't have default values.",
  'Bu satır boşlukla girintilenmiş ama yukarıda Tab kullandın.':
    'This line is indented with spaces, but you used Tab above.',
  "Baştaki boşlukları silip Tab'a bas.": 'Delete the spaces at the start and press Tab.',
  'Bu satır Tab ile girintilenmiş ama yukarıda boşluk kullandın.':
    'This line is indented with Tab, but you used spaces above.',
  'İkisi karışamaz; hepsini aynı yap.': "You can't mix them. Make them all the same.",
  'Bu satırı bir Tab içeri al: {0}. satırdaki ":" altındaki kodun içeride olmasını ister.':
    'Indent this line by one Tab. The ":" on line {0} needs the code below it to be indented.',
  '{0}. satır ":" ile bitiyor ama altı boş.': 'Line {0} ends with ":" but there\'s nothing under it.',
  'İçine bir Tab içeriden kod yaz; henüz hazır değilse pass koy.':
    "Write code under it, one Tab in. If it isn't ready yet, write pass.",
  'Sınıfın içi boş kalmış.': 'The class is empty.',
  'Altındaki satırları bir Tab içeri al; henüz yazmadıysan pass koy':
    "Indent the lines below by one Tab. If you haven't written them yet, write pass",
  'Sayının içinde yan yana iki alt çizgi olamaz.': "A number can't have two underscores in a row.",
  'Değişken "var" ile tanımlanır: var {0}': 'Variables are defined with "var": var {0}',
  'GDScript\'te "{0}" yok; onun yerine "{1}" koy.': 'GDScript has no "{0}". Use "{1}" instead.',
  'GDScript\'te "{0}" yok; onun yerine "{1}" yaz.': 'GDScript has no "{0}". Write "{1}" instead.',
  '"{0}" değil {1} yaz; GDScript\'te büyük küçük harf önemli.':
    'Write {1}, not "{0}". Upper and lower case matter in GDScript.',
  '"{0}" değil {1} yaz.': 'Write {1}, not "{0}".',
  "GDScript'te {0} yok.": 'GDScript has no {0}.',
  '1 artırmak için {0} yaz.': 'To add 1, write {0}.',
  '1 azaltmak için {0} yaz.': 'To subtract 1, write {0}.',
  '"{0}" ile açtığın yeri "{1}" ile kapatamazsın.': 'You opened with "{0}", so you can\'t close with "{1}".',
  '"{0}" ile açtığın yeri "{1}" ile kapatamazsın (açılan satır: {2}).':
    'You opened with "{0}" on line {2}, so you can\'t close with "{1}".',
  "GDScript'te ? işareti yok.": 'GDScript has no ? sign.',
  'Kısa seçim için "a if şart else b" yaz.': 'For a short choice, write "a if condition else b".',
  '"{0}" karakteri burada kullanılamaz.': 'The character "{0}" can\'t be used here.',
  'Yanlışlıkla yazıldıysa sil.': 'If you typed it by mistake, delete it.',
  'Üç nokta (…) burada kullanılamaz.': "An ellipsis (…) can't be used here.",
  'Metnin içinde "{0}" diye bir kaçış yok.': 'There\'s no escape "{0}" in a string.',
  'Ters bölü yazdırmak istiyorsan \\\\ yaz.': 'To print a backslash, write \\\\.',
  'static sonrası func ya da var bekleniyordu': 'func or var was expected after static',
  'Sınıf seviyesindeki fonksiyonun bir adı olmalı': 'A function at class level needs a name',
  'class satırı ":" ile bitmeli': 'The class line must end with ":"',
  'Sınıfın içi alt satırda, bir Tab içeride başlamalı': 'The inside of the class starts on the next line, one Tab in',
  'set/get bloğu girintili olmalı': 'The set/get block must be indented',
  'set(yeni_deger): tek parametre alır': 'set(new_value): takes one parameter',
  '@{0} bir fonksiyonun içinde kullanılamaz': "@{0} can't be used inside a function",
  'elif, else bloğundan sonra gelemez; önce bütün elif satırlarını yaz':
    "elif can't come after else. Write all the elif lines first",
  'match satırı ":" ile bitmeli': 'The match line must end with ":"',
  'match kalıpları alt satırlarda olmalı': 'match patterns go on the lines below',
  'match kalıpları girintili olmalı': 'match patterns must be indented',
  'match içinde "geri kalan her şey" için default değil _ yaz.':
    'In match, write _ and not default for "everything else".',
  'Sözlükte ya hep "anahtar": değer ya hep anahtar = değer yaz; ikisi karışamaz.':
    'In a dictionary, use "key": value everywhere or key = value everywhere. You can\'t mix them.',
  'Sözlükte her anahtardan sonra ":" ve değer gelmeli: {"can": 100}':
    'In a dictionary, every key needs ":" and a value: {"health": 100}',
  'Satır yarım kalmış: "{0}" sonrasında bir değer gelmeli.': 'The line is unfinished. A value must come after "{0}".',
  '"{0}" bir sonuç vermedi: return yazmayı unutmuş olabilirsin.':
    '"{0}" gave no result. You may have forgotten return.',
  'print sadece ekrana yazar, return ise değeri geri verir.':
    'print only writes to the screen, while return gives the value back.',
  'Hesapladığın değeri return ile geri ver.': 'Give back the value you worked out with return.',
  "yield Godot 3'te kaldı; Godot 4'te await kullan.": 'yield was in Godot 3. In Godot 4, use await.',
  "GDScript'te input() yok.": 'GDScript has no input().',
  'Tuşları Input.is_action_pressed(...) ile okuyabilirsin.': 'You can read keys with Input.is_action_pressed(...).',
  '"{0}" bir değer ister, parantezin içi boş.': '"{0}" needs a value, but the parentheses are empty.',
  '{0} değer ister, parantezin içi boş.': '{0} needs a value, but the parentheses are empty.',
  '{0} {1} değer ister, parantezin içi boş.': '{0} needs {1} values, but the parentheses are empty.',
  /* while running */
  'Çok fazla adım ({0}) — sonsuz döngü ya da çok yavaş bir algoritma olabilir.':
    'Too many steps ({0}). It could be an infinite loop or a very slow algorithm.',
  '{0}() sayı bekliyor, {1} verildi': '{0}() needs a number, but got {1}',
  '"{0}" zaten hazır bir özellik ({1} içinde var); yeniden tanımlama.':
    '"{0}" is already a built-in property ({1} has it). Don\'t define it again.',
  '{0} bekleniyordu ama {1} verildi.': '{0} was expected, but got {1}.',
  '{0} bekleniyordu, {1} verildi': '{0} was expected, but got {1}',
  'tipsiz bir Array': 'an untyped Array',
  'Elemanları kopyalamak için hedef.assign(kaynak) kullan': 'To copy the elements, use target.assign(source)',
  'Metnin sıra numarası int olmalı, {0} verildi': "A String's index must be an int, but it's {0}",
  'Metnin bir harfine String atanır, {0} verildi': 'Only a String can go into a letter of a String, but got {0}',
  '{0} üzerinde "{1}" atanamaz': 'You can\'t set "{1}" on {0}',
  '{0} üzerinde "{1}" özelliği yok — metot ise sonuna () koy':
    '{0} has no property "{1}". If it\'s a method, add () at the end',
  '{0} üzerinde "{1}" yok': '{0} has no "{1}"',
  '{0} içinde "{1}" diye bir özellik yok': '{0} has no property called "{1}"',
  '{0} içinde "{1}()" diye bir fonksiyon yok': '{0} has no function called "{1}()"',
  '{0} içinde "{1}" diye bir static değişken yok': '{0} has no static variable called "{1}"',
  '{0} sınıfında "{1}" yok': 'The class {0} has no "{1}"',
  '{0} içinde "{1}" yok (x ya da y)': '{0} has no "{1}" (use x or y)',
  '{0} çağrılabilir bir şey değil': "{0} isn't something you can call",
  "Geçici bir vektörün component'i değiştirilemez": "You can't change a component of a temporary vector",
  '{0} negatif yapılamaz': "{0} can't be negated",
  '{0} bir tip değil': "{0} isn't a type",
  'İndeks dışında: {0} (boyut {1}).': 'Index out of range: {0} (size {1}).',
  'Dizi boş.': 'The array is empty.',
  'Vektör indeksi 0 ya da 1 olmalı': "A vector's index must be 0 or 1",
  '{0} ile {1} karşılaştırılamaz; ikisi aynı tipte olmalı.':
    "You can't compare {0} and {1}. Both must be the same type.",
  'int(...) ya da str(...) ile çevir.': 'Convert one with int(...) or str(...).',
  '{0} ile {1} arasında "{2}" kullanılamaz.': 'You can\'t use "{2}" between {0} and {1}.',
  'String içinde arama için sol taraf da String olmalı': 'To search in a String, the left side must be a String too',
  'Biçim metninde değerden fazla % yer tutucusu var': 'The format string has more % placeholders than values',
  'Biçim metnine verilen değer sayısı % yer tutucularından fazla':
    'There are more values than % placeholders in the format string',
  'Biçim genişliği çok büyük': 'The format width is too big',
  'Kaydırma işleminde sayılar eksi olamaz': "Bit shifts can't use negative numbers",
  'Sıfıra göre mod': 'Remainder by zero',
  'posmod: sıfıra göre mod': 'posmod: remainder by zero',
  '{0}() 1 argüman alır': '{0}() takes 1 argument',
  'range çok büyük': 'The range is too big',
  'int() {0} çeviremez': "int() can't convert {0}",
  'float() {0} çeviremez': "float() can't convert {0}",
  'min() en az 2 değer alır (dizi için dizi.min() kullan)':
    'min() takes at least 2 values (for an array, use array.min())',
  'max() en az 2 değer alır (dizi için dizi.max() kullan)':
    'max() takes at least 2 values (for an array, use array.max())',
  '{0} çok büyüdü (en fazla {1} eleman).': '{0} got too big (at most {1} elements).',
  '{0} çok büyüdü (en fazla {1} harf).': '{0} got too big (at most {1} letters).',
  'Dizi': 'The array',
  'Döngü durmuyor olabilir.': 'The loop may never stop.',
  '{0} indeksi int olmalı': 'The index of {0} must be an int',
  '{0}: indeks dışında ({1}, boyut {2})': '{0}: index out of range ({1}, size {2})',
  'insert: geçersiz konum {0}': 'insert: invalid position {0}',
  'Seviye bir String dizisi olmalı': 'The level must be an array of Strings',
  '{0} bir Vector2 olmalı, {1} verildi': '{0} must be a Vector2, but got {1}',
  '{0}.new() argüman aldı ama sınıfta _init fonksiyonu yok':
    '{0}.new() got arguments, but the class has no _init function',
  'Bu fonksiyon await içeriyor; sonucunu almak için başına await yaz':
    'This function has await inside. To get its result, put await in front',
  'Bu veri çok büyük, tarayıcı yetişemedi.': 'This data is too big for the browser.',
  'Daha küçük bir dizi ya da metinle dene.': 'Try a smaller array or string.',
  'Yığın taştı: await içeren fonksiyon kendini durmadan çağırıyor.':
    'Stack overflow: a function with await keeps calling itself.',
  'super.{0}() bulunamadı': "super.{0}() wasn't found",
  'super tek başına kullanılamaz; super.metot() yaz': "super doesn't work alone. Write super.method()",
  'Burada scene tree yok; {0} kullanılamaz.': "There's no scene tree here, so {0} doesn't work.",
  'Bu çalışma ortamında scene tree yok; {0} kullanılamaz.': "There's no scene tree here, so {0} doesn't work.",
  '"{0}" adını robot kullanıyor, başka bir ad seç.': 'The robot uses the name "{0}". Pick another one.',
  '(test kodunu çalıştırırken)': '(while running the test code)',
  'İç hata: {0}': 'Internal error: {0}',
  '"{0}" node\'unun zaten bir parent\'ı var.': 'The node "{0}" already has a parent.',
  'Önce remove_child() ile ayır.': 'Detach it first with remove_child().',
  'remove_child(): bu node çocuğum değil': "remove_child(): this node isn't my child",
  'get_child({0}): böyle bir çocuk yok (çocuk sayısı {1})':
    "get_child({0}): there's no such child (number of children: {1})",
  'Node henüz ağaçta değil: get_tree() ancak add_child() sonrasında, örn. _ready() içinde çalışır.':
    "The node isn't in the tree yet. get_tree() only works after add_child(), for example in _ready().",
  'Timer ağaçta değilken start() çalışmaz; önce add_child() yap.':
    "start() doesn't work while the Timer is outside the tree. Call add_child() first.",
  'Bu nesne bir node değil': "This object isn't a node",
  'Tween için scene tree gerekir': 'A Tween needs a scene tree',
  'Zıplama kodunda YERCEKIMI ve ZIPLAMA adlı sayılar yok, bu yüzden yeni zıplama hesabını oyuna takamadım.':
    "Your jump code has no gravity and jump numbers, so the new jump couldn't be added to the game.",
  'Zıplama yüksekliği bölümlere uymuyor.': "The jump height doesn't fit the levels.",
  'Yükselirken yerçekimi yok.': "There's no gravity on the way up.",
  'donma hiç bitmedi.': 'The freeze never ended.',
  'Geri alındı. {0} hakkın kaldı.': 'Undone. {0} left.',
  'Zindan kodunun haritaları buraya sığmadı, bu katı yedek üreticiyle çizdim.':
    "Your dungeon maps don't fit here, so the backup generator drew this floor.",
  'LEVEL içinde P (başlangıç) yok.': 'LEVEL has no P (start).',
  'Final kodundaki LEVEL okunamadı, boş bir bölüm açtım.':
    "The LEVEL in your final code couldn't be read, so this is an empty level.",
});
/* second sentence starts in lower case, so these need the whole text */
DIL.ekle({
  'null bir tip belirtmez, ":=" burada çalışmaz. "{0}: Tip = null" diye tipini yaz ya da sadece "=" kullan.':
    'null has no type, so ":=" doesn\'t work here. Write its type, as in "{0}: Type = null", or just use "=".',
  'const değeri kod çalışmadan önce belli olmalı; burada çalışınca hesaplanan bir şey var. const yerine var kullan.':
    'A const value must be known before the code runs, but part of this is worked out while running. Use var instead of const.',
  'Node bulunamadı: "{0}" ("{1}" node\'una göre). Adı ve yolu kontrol et; _ready() öncesinde erişiyorsan @onready kullan.':
    'Node not found: "{0}" (relative to the node "{1}"). Check the name and the path. If you use it before _ready(), add @onready.',
  '"{0}" fonksiyonu bulunamadı. func {1}(deger): diye tanımla.':
    'The function "{0}" wasn\'t found. Define it as func {1}(value):',
  '"{0}" fonksiyonu bulunamadı. {1} diye tanımla.': 'The function "{0}" wasn\'t found. Define it as {1}',
  '"Dizinin elemanı" {0} tipinde; ona {1} verilemez. Sayıya çevirmek için int(...) kullan.':
    "The array's elements are {0}, so you can't give it {1}. Use int(...) to turn it into a number.",
  '"Dizinin elemanı" {0} tipinde; ona {1} verilemez. Metne çevirmek için str(...) kullan.':
    "The array's elements are {0}, so you can't give it {1}. Use str(...) to turn it into text.",
  '{0} tipi as ile {1} yapılamaz. {2}(...) ile çevir.':
    "You can't turn {0} into {1} with as. Convert it with {2}(...).",
});
/* seyrek görülen hatalar */
DIL.ekle({
  "GDScript'te === yok; == yeterli.": 'GDScript has no ===. Use ==.',
  '"{0}" signal\'i yok': 'There\'s no signal "{0}"',
  '{0} sonrasında {1} haneli bir kod olmalı, örneğin \\u00e7.':
    'After {0} there should be a {1}-digit code, like \\u00e7.',
  'Metnin içinde "{0}" diye bir kaçış yok. Ters bölü yazdırmak istiyorsan \\\\ yaz.':
    'There\'s no escape "{0}" in strings. To print a backslash, write \\\\.',
  '{0}. satır ":" ile bitiyor ama altı boş. İçine bir Tab içeriden kod yaz; henüz hazır değilse pass koy.':
    'Line {0} ends with ":" but there\'s nothing under it. Write code one Tab in, or use pass if it isn\'t ready yet.',
  'Noktadan sonra bir isim bekleniyordu': 'A name was expected after the dot',
  '"{0}" fonksiyonu yok': 'There\'s no function "{0}"',
  '{0}.new() argüman aldı ama sınıfta _init fonksiyonu yok':
    '{0}.new() got arguments, but the class has no _init function',
  '{0} bekleniyordu ama {1} verildi. Elemanları kopyalamak için hedef.assign(kaynak) kullan':
    '{0} was expected, but got {1}. To copy the elements, use target.assign(source)',
  'tipsiz bir Array': 'an untyped Array',
  'Burada self yok': "There's no self here",
  '~ sadece int ile': '~ only works with int',
  '{0} tipinde "{1}()" diye bir metot yok': '{0} has no method "{1}()"',
  '%v bir Vector2 bekler': '%v needs a Vector2',
  'Array() bir dizi bekler': 'Array() needs an array',
  'append_array bir dizi bekler': 'append_array needs an array',
  'join bir dizi bekler': 'join needs an array',
  'Dizi çok büyüdü (en fazla {0} eleman). Döngü durmuyor olabilir.':
    'The array got too big (at most {0} elements). Your loop may not be stopping.',
  'Metin çok büyüdü (en fazla {0} harf). Döngü durmuyor olabilir.':
    'The string got too long (at most {0} characters). Your loop may not be stopping.',
  'Çok fazla büyük dizi ya da metin üretildi. Döngü durmuyor olabilir.':
    'Too many large arrays or strings were made. Your loop may not be stopping.',
  '"{0}" üst sınıf {1} içinde {2} parametre alıyor; burada da aynı parametreleri yaz: func {3}':
    '"{0}" takes {2} parameters in the parent class {1}. Use the same parameters here: func {3}',
  'Godot {0} fonksiyonunu tek parametreyle çağırır. func {1} yaz.':
    'Godot calls {0} with one parameter. Write func {1}',
  'Godot {0} fonksiyonunu parametresiz çağırır. func {1} yaz.': 'Godot calls {0} with no parameters. Write func {1}',
  '":=" sağ taraftaki değerin tipini anlayamıyor. Tipi kendin yaz ({0}: int = ...) ya da sadece "=" kullan.':
    '":=" can\'t tell the type of the value on the right. Write the type yourself ({0}: int = ...) or just use "=".',
  'İçteki sınıf, dışarıdaki "{0}" değişkenini göremez. Parametre olarak ver ya da bu sınıfın içinde tanımla.':
    'The inner class can\'t see the outer variable "{0}". Pass it as a parameter or define it in this class.',
  'İçteki sınıf, dışarıdaki "{0}" fonksiyonunu göremez. Parametre olarak ver ya da bu sınıfın içinde tanımla.':
    'The inner class can\'t see the outer function "{0}". Pass it as a parameter or define it in this class.',
  'İçteki sınıf, dışarıdaki "{0}" fonksiyonunu göremez. Bu sınıfın içinde tanımla.':
    'The inner class can\'t see the outer function "{0}". Define it in this class.',
  'add_child() bir node bekler': 'add_child() needs a node',
  '"{0}" node\'unun zaten bir parent\'ı var. Önce remove_child() ile ayır.':
    'The node "{0}" already has a parent. Take it out with remove_child() first.',
  "Aynı node'un içinde {0} node oldu, durdurdum. Döngün durmadan node ekliyor olabilir.":
    'One node now has {0} children, so I stopped. Your loop may be adding nodes without end.',
});
DIL.ekle({ '{0} (bulunan: {1}) (satır {2})': '{0} (found: {1}) (line {2})' });
