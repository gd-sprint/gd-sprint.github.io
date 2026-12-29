/* riddles_early.js — ilk yarının açılış bilmeceleri (t, u, m, k, d, h). Biçim: riddles.js */
(function (root) {
  'use strict';
  const B = root.BILMECE;

  /* ---------- t: Temeller ---------- */
  B('uyandir', {
    s: 'Tuşa basıyorsun ama karakter yerinden kıpırdamıyor. Oysa onu yürüten kod çalışıyor. Sence neden?',
    kod: 'const SPEED = 0.0\n\nvelocity.x = direction * SPEED',
    o: ['SPEED 0 olduğu için', 'direction yanlış yazıldığı için', 'Tuşlar bozuk olduğu için'],
    a: 'Karakterin hızı [[direction * SPEED]]. [[SPEED]] 0 olunca sonuç da hep 0 çıkıyor. Hangi yöne basarsan bas, hız yok.',
    parca: 'const SPEED = 0.0   # bir sayıya isim verir',
    g: `Karakteri uyandır! Sağa basınca sağa, sola basınca sola yürüsün. Sadece bir sayı değiştireceksin.

**Çalıştır**'a bas. Testler geçince karakteri sen yürüteceksin.`,
    i: [
      'Kodda 0 nerede yazıyor? Sadece ona dokunacaksın.',
      "[[0.0]] yazısını sil. Yerine 0'dan büyük bir sayı yaz, mesela 200.",
      'Şunu yaz: [[const SPEED = 200.0]]',
    ],
  });

  B('paralar', {
    s: 'Üç para topladın. Her biri 10 puan. Ama ekranda hâlâ 10 yazıyor. Oyun her parada bu satırı çalıştırıyor. Sorun ne?',
    kod: 'score = 10',
    o: ['Her para puanı baştan 10 yapıyor', 'Oyun sadece ilk parayı sayıyor', 'Üç para aynı anda alınmış sayılıyor'],
    a: '[[score = 10]] puana ekleme yapmaz, puanı 10 yapar. Kaç para alırsan al, sonuç 10. Eklemek için [[+=]] kullan.',
    parca: 'var score = 0   # var: sonradan değişebilir\nscore += 5      # üstüne 5 ekle',
    g: `Paraları topluyorsun ama puan 0'da kalıyor. Çünkü [[coin_collected]] fonksiyonunun içi boş. [[pass]] "şimdilik boş" demek. Onu silip yerine kendi satırını yaz.

Her para 10 puan versin. Sonra üç parayı topla. Sol üstte 30 yazıyorsa oldu.`,
    i: [
      'Para alınınca hangi fonksiyon çalışıyor? Sadece onu değiştireceksin.',
      '[[pass]] satırını sil. Yerine puanı artıran satırı yaz. Başındaki tab kalsın.',
      'Şunu yaz: [[score += 10]]',
    ],
  });

  B('yerde', {
    s: 'Zıpla tuşuna art arda bastın. Karakter yere hiç inmeden tavana kadar çıktı! Kod, zıplatmadan önce neyi sormalıydı?',
    kod: 'if Input.is_action_just_pressed("jump"):\n\tvelocity.y = -560',
    o: ['Karakter yere basıyor mu', 'Tuşa gerçekten basıldı mı', 'Tavana ne kadar yol kaldı'],
    a: '[[if]] "eğer" demek. Bu kod sadece tuşa basılıp basılmadığını soruyor. Havadayken de basabilirsin, o zaman karakter bir daha zıplar.',
    parca: 'if health == 0:\n\tprint("oyun bitti")  # if\'in içinde\n\nis_on_floor()   # yere basıyorsa doğru',
    g: `Karakter sadece yerdeyken zıplasın. Havadayken tuşa basınca hiçbir şey olmasın.

Denemek için zıpla ve tuşa art arda bas. İkinci kez zıplamıyorsa oldu. Satırı içeri almak için editörün üstündeki ⇥ tuşunu kullan.`,
    i: [
      'Kod tuşu zaten soruyor. Zıplatmadan önce bir şey daha sorması lazım. Ne sormalı?',
      'Soru şu: [[if is_on_floor():]]. Zıplama satırı bunun altına, bir tab daha içeri girecek.',
      'Tuş satırının altına iki tab içeriden [[if is_on_floor():]] yaz. Onun altında, üç tab içeride [[velocity.y = -560]] dursun.',
    ],
  });

  B('firlat', {
    s: 'Başka bir projede zıplama kodu yazdın, hata da yok. Ama tuşa basınca karakter zıplamıyor. Kodun tamamı bu. Sorun ne?',
    kod: 'func jump(power):\n\tvelocity.y = -power',
    o: [
      'Kod yazılı ama onu kimse çalıştırmıyor',
      'Eksi işareti karakteri yere bastırıyor',
      'power diye bir tuş olmadığı için',
    ],
    a: "[[func]] sadece işin nasıl yapılacağını yazar. İşin yapılması için fonksiyonu çağırman lazım, yani adını parantezle yazman: [[jump(560)]]. Bu kodda onu çağıran yok. Eksi işareti doğru, çünkü Godot'da yukarı eksi yöndür.",
    parca: 'jump(300)   # az zıpla\njump(900)   # çok zıpla',
    g: `Yukarıdaki platforma normal zıplamayla çıkamazsın. Para seni oraya fırlatsın.

- Karakter para alınca 700 güçle havaya çıksın.
- Zıpla tuşu eskisi gibi çalışsın.`,
    i: [
      'Para alınınca hangi fonksiyon çalışıyordu? Kodunu oraya yazacaksın.',
      'Zıplatan fonksiyon hazır. Kodun sonlarında [[jump(560)]] diye çağrılıyor. Sen de aynısını başka bir sayıyla yap.',
      '[[coin_collected]] içindeki [[pass]] satırını sil. Yerine şunu yaz: [[jump(700)]]',
    ],
  });

  B('merhaba', {
    s: 'Bu iki satırın tek farkı tırnaklar. Sence ekranda ne yazar?',
    kod: 'func _ready():\n\tprint("2 + 3")\n\tprint(2 + 3)',
    cikti: '2 + 3\n5',
    o: ['Önce 2 + 3, sonra 5', 'İkisinde de 5', 'İkisinde de 2 + 3'],
    a: 'Tırnak içindeki yazı olduğu gibi çıkar. Tırnak yoksa Godot önce hesaplar, sonra sonucu yazar. Odalarda da gördüğün [[_ready]] ise oyun açılınca bir kez çalışır.',
    parca: 'func _ready():\n\tprint("Selam")   # yazı tırnak içinde',
    g: `Oyun açılınca ekrana iki satır yazılsın. Önce [[Merhaba, Godot!]], altına [[Oyun başlıyor]].

Virgül, ünlem ve büyük harfler aynen böyle olsun.`,
    b: 'func _ready():\n\tpass',
    i: [
      'Ekrana hangi komutla yazıyordun? İki satır için onu kaç kez kullanman lazım?',
      '[[pass]] satırını sil. Yerine alt alta iki [[print]] yaz, ikisi de bir tab içeride dursun.',
      'İlk satır: [[print("Merhaba, Godot!")]]. İkinci satırda sadece tırnağın içi değişecek.',
    ],
  });

  B('kutu', {
    s: 'Oyuncunun 100 canı var. Önce 30 hasar aldı, sonra 10 can topladı. Ekranda ne yazar?',
    kod: 'var health = 100\n\nfunc _ready():\n\thealth = health - 30\n\thealth = health + 10\n\tprint(health)',
    cikti: '80',
    o: ['80', '100', '110', 'health'],
    a: 'Buradaki [[=]] "eşittir" demek değil. Önce sağ tarafı hesaplar, sonucu soldaki değişkene koyar. 100 önce 70 olur, sonra 80.',
    parca: 'var health = 100\nhealth = health - 30  # artık 70',
    g: `Oyuncunun 50 altını var, [[gold]] değişkeninde duruyor. Sırayla iki şey oluyor:

- İksir alıyor. Fiyatı [[POTION]].
- Sandık buluyor. İçinden 15 altın çıkıyor.

İkisinden sonra da kalan altını yazdır. Ekranda önce 20, altında 35 görmelisin.

Hesabı kod yapsın, sonucu elle yazma. İksirin fiyatı değişince de doğru çıkmalı.`,
    b: 'const POTION = 30\n\nfunc _ready():\n\tvar gold = 50',
    i: [
      'İksir alınca [[gold]] artar mı, azalır mı? Önce onu değiştir, sonra yazdır.',
      'Her olay için iki satır lazım: önce [[gold]] değişsin, sonra [[print(gold)]]. Azaltmak için [[-=]], artırmak için [[+=]] kullan.',
      'Dört satırı alt alta yaz: [[gold -= POTION]], [[print(gold)]], [[gold += 15]], [[print(gold)]]',
    ],
  });

  B('degisken', {
    s: 'Oyuncunun 20 canı vardı, 50 hasar yedi. Ama ölmedi. Can çubuğu da ters tarafa taştı. Oyun ölüm için "can tam 0 mı?" diye soruyor. Ne olmuş olabilir?',
    kod: 'func hit(health, damage):\n\treturn health - damage\n\nfunc _ready():\n\tprint(hit(20, 50))',
    cikti: '-30',
    o: ["Can -30 oldu, 0'ı atlayıp geçti", 'Darbe candan büyük diye sayılmadı', 'Can 0 oldu, oyun geç fark etti'],
    a: "20 eksi 50, -30 eder. Can 0'ı geçip eksiye düştü, oyun da ölümü kaçırdı. [[return]] sonucu geri verir: [[hit(20, 50)]] yazan yere -30 gelir.",
    parca:
      'func heal(health, amount):\n\treturn min(health + amount, 100)\n\n# heal(90, 20) yazan yere 100 gelir\n# min iki sayıdan küçük olanı seçer',
    g: `Oyuncu hasar alıyor. [[take_damage(health, damage)]] geriye kalan canı versin.

- Can hiçbir zaman eksiye düşmesin. 20 canı olan 50 hasar yiyince 0 kalsın.

[[: int]] "bu bir tam sayı" demek. [[-> int]] de fonksiyonun tam sayı vereceğini söyler.`,
    b: 'func take_damage(health: int, damage: int) -> int:\n\treturn health',
    i: [
      'Önce hasarı candan çıkar. Sonuç eksi çıkarsa ne vermen lazım?',
      "[[min]] küçük olanı seçiyordu, [[max]] büyük olanı seçer. Kalan can ile 0'ı karşılaştır.",
      'Şunu yaz: [[return max(health - damage, 0)]]',
    ],
  });

  /* ---------- u: Karar ve döngü ---------- */
  B('kosul', {
    s: '5 canın kaldı. Ekranda hangi uyarı çıkar?',
    kod: 'func _ready():\n\tvar health = 5\n\tif health < 50:\n\t\tprint("dikkat")\n\telif health < 10:\n\t\tprint("ölüyorsun")',
    cikti: 'dikkat',
    o: ['dikkat', 'ölüyorsun', 'İkisi de, alt alta'],
    a: '5 iki şarta da uyuyor. Ama kod yukarıdan aşağı bakar ve tutan ilk şartta durur. [[elif]] "yukarıdaki tutmadıysa buna bak" demek. İlk şart tuttuğu için "ölüyorsun" satırına hiç bakılmadı.',
    parca:
      'if health <= 0:        # 0 ya da daha az\n\treturn "öldün"\nelif health < 30:\n\treturn "critical"\nelse:               # hiçbiri tutmadıysa\n\treturn "iyi"',
    g: `Bölüm sonunda puana göre harf çıkacak ama iki harf eksik. Silah da mermi bitince bile ateş ediyor. İkisini düzelt.

- [[grade(score)]]: 90 ve üstü [["A"]], 70 ve üstü [["B"]], 50 ve üstü [["C"]], gerisi [["F"]].
- [[can_attack(distance, reach, bullet)]]: düşman menzildeyse ve mermi varsa [[true]] (evet), yoksa [[false]] (hayır). Tam menzil sınırındaki düşman da vurulsun.

[[float]] ondalıklı sayı demek, [[bool]] ise evet ya da hayır.`,
    i: [
      '89 puan hangi harfi almalı? Şartları sırayla oku ve hangisinde durduğuna bak.',
      "A'nın altına B ve C için birer [[elif]] ekle. Büyük sayıdan küçüğe git. İki şart birden lazımsa aralarına [[and]] yaz.",
      'B için: [[elif score >= 70: return "B"]]. C için de aynısını 50 ile yap. Silah için: [[return distance <= reach and bullet > 0]]',
    ],
  });

  B('dongu', {
    s: 'Üç düşman doğacak, her birinin numarası ekrana yazılacak. Hangi numaraları görürsün?',
    kod: 'func _ready():\n\tfor i in range(3):\n\t\tprint(i)',
    cikti: '0\n1\n2',
    o: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3'],
    a: "[[range(3)]] saymaya 0'dan başlar, 3'e gelmeden durur. Yine üç sayı var: 0, 1, 2. 1'den başlasın istersen [[range(1, 4)]] yaz. Son sayı hep dışarıda kalır.",
    parca:
      'for i in range(1, 4):\n\tprint(i)       # 1, 2, 3\n\nvar list = []     # boş liste\nlist.append(5)    # liste artık [5]',
    g: `İki fonksiyon da sayıları tek tek gezecek.

- [[total(n)]]: 1'den n'e kadar bütün sayıları toplasın, n de dahil. 10 için 55 çıkmalı ama şu an 45 çıkıyor.
- [[squares(n)]]: 1'den n'e kadar her sayıyı kendisiyle çarpsın, sonuçları sırayla listeye koysun. 4 için [[[1, 4, 9, 16]]], 0 için boş liste.

Listenin Godot'daki adı [[Array]]. Birden çok değeri sırayla tutar. [[append]] sonuna yeni bir değer ekler.`,
    b: 'func total(n: int) -> int:\n\tvar result = 0\n\tfor i in range(n):\n\t\tresult += i\n\treturn result\n\nfunc squares(n: int) -> Array:\n\tvar list = []\n\treturn list',
    i: [
      '55 olması lazım, 45 çıkıyor. Döngü hangi sayıyı atladı?',
      "[[range(n)]] n'e gelmeden durur. n'i de saysın istiyorsan [[range(1, n + 1)]] yaz.",
      'İkinci fonksiyonda da aynı döngüyü kur. İçine [[list.append(i * i)]] yaz.',
    ],
  });

  B('while', {
    s: 'Oyuncu zehirlendi, canı bitene kadar yanacak. [[while]] "şart doğru oldukça tekrarla" demek. Oyunu açtın ve ekran dondu! Neden?',
    kod: 'var health = 10\nwhile health > 0:\n\tprint("zehir yakıyor")',
    o: [
      'Can hiç azalmadığı için döngü bitmiyor',
      'Can 10 olduğu için döngü hiç başlamıyor',
      'Yazılar çok hızlı çıktığı için görünmüyor',
    ],
    a: 'Döngü her turda "can 0\'dan büyük mü?" diye soruyor. Can hep 10, o yüzden döngü hiç bitmiyor. Godot da ekranı çizmeye sıra bulamıyor. Döngünün içinde canı azaltan bir satır olmalı.',
    parca: 'var bullet = 7\nwhile bullet > 0:\n\tbullet -= 2    # 5, 3, 1, -1 ve durur',
    g: `Bu iki sorunun cevabını baştan bilemezsin. Olana kadar dene ve say.

- [[hits_needed(health, damage)]]: düşman kaç vuruşta ölür? 10 cana 10 hasar 1 vuruş, 100 cana 30 hasar 4 vuruş. Can baştan 0 ise 0.
- [[xp_level(xp)]]: bu kadar XP ile kaçıncı seviyeye çıkılır? Herkes seviye 1'de başlar. İlk seviye 100 XP ister, sonraki 200, ondan sonraki 400. Hep iki katı. 299 ile 2, 300 ile 3, 700 ile 4 çıkmalı.`,
    b: 'func hits_needed(health: int, damage: int) -> int:\n\treturn 0\n\nfunc xp_level(xp: int) -> int:\n\treturn 1',
    i: [
      'Kâğıtta yapsan her turda hangi sayı değişirdi? Ne zaman dururdun?',
      "[[hits_needed]] için: can 0'dan büyük oldukça canı azalt, vuruşu 1 artır. [[xp_level]] için iki değişken aç: seviye ve sıradaki seviyenin fiyatı.",
      '[[while xp >= required:]] içine [[xp -= required]], [[level += 1]] ve [[required *= 2]] yaz. Döngü bitince [[return level]].',
    ],
  });

  B('intfloat', {
    s: "Oyuncunun 60 canı vardı, 45'i kaldı. Can çubuğu yüzde kaç dolu? Ekranda ne yazar?",
    kod: 'func _ready():\n\tvar health = 45\n\tvar max_value = 60\n\tprint(health / max_value * 100)',
    cikti: '0',
    o: ['0', '75', '0.75'],
    a: 'İki tam sayıyı bölersen GDScript virgülden sonrasını atar. 45 / 60 aslında 0.75, ama burada 0 oldu. 0 çarpı 100 de 0. Hata mesajı da çıkmaz, o yüzden bulması zordur.',
    parca: '7 / 2      # 3, küsurat gitti\n7 / 2.0    # 3.5\nfloat(7)   # 7.0, ondalıklıya çevirir',
    g: `İki fonksiyon da yanlış sonuç veriyor ama hata çıkmıyor. Sorunu bul ve düzelt.

- [[average(a, b)]]: iki sayının ortası. 3 ile 4 için 3.5 vermeli.
- [[percent(value, total)]]: değer, toplamın yüzde kaçı? 4'te 1 için 25.0 vermeli.`,
    i: [
      'Çalıştır ve sonuca bak. [[average(3, 4)]] neden 3.5 yerine 3 veriyor?',
      'İki tam sayı bölününce virgülden sonrası gidiyor. Bölmeden önce birini ondalıklı yap.',
      '[[average]] içinde 2 yerine [[2.0]] ile böl. [[percent]] için: [[float(value) / total * 100.0]]',
    ],
  });

  B('metin', {
    s: 'Oyuncunun canını ekrana yazmak istiyorsun. Bu iki satır çalışınca ne olur?',
    kod: 'var health = 5\nprint("Can: " + health)',
    o: ['Hata verir, hiçbir şey yazmaz', 'Can: 5 yazar', 'Can: health yazar'],
    a: '[[+]] iki sayıyı toplar, iki yazıyı da birleştirir. Ama biri yazı biri sayı olunca hata verir. Önce sayıyı yazıya çevir: [[str(5)]] sana [["5"]] verir.',
    parca: 'str(5)          # "5", artık yazı\n"Kat %d" % 3    # "Kat 3"\n"%d. kat %d. oda" % [3, 8]   # iki sayı',
    g: `Envanterde eşyaların adı yazacaktı ama kod hata veriyor. Can yazısı da yarım kalmış.

- [[tag(name_text, level)]]: [["Kılıç"]] ve 3 gelince [["Kılıç (Sv. 3)"]] versin.
- [[health_text(health, max_value)]]: 45 ve 100 gelince [["Can: 45/100"]] versin.

Boşluk, nokta ve parantezler aynen böyle olsun. [[String]] yazı demek.`,
    i: [
      'Çalıştır ve hatayı oku. Hangi iki şeyi birleştiremiyor?',
      'Sayıyı yazıya çevirmek için [[str(level)]] kullan. Ya da yazının içine [[%d]] koy, sayıyı sonra ver.',
      'İlki için: [[name_text + " (Sv. " + str(level) + ")"]]. İkincisi için: [["Can: %d/%d" % [health, max_value]]]',
    ],
  });

  B('match', {
    s: "Karakteri 10 piksel yukarı almak istedin ve y'ye 10 ekledin. Karakter aşağı indi! Neden?",
    kod: 'position.y += 10',
    o: ['Ekranda y aşağı doğru büyüyor', 'y sağa sola gitmek için kullanılıyor', 'Yerçekimi 10 pikseli hemen yuttu'],
    a: "Godot'da ölçüm ekranın sol üst köşesinden başlar. Sağa gittikçe x, aşağı indikçe y büyür. Yukarı çıkmak için y'den çıkarman lazım. Zıplarken eksi sayı kullanman da bundandı.",
    parca:
      'match weapon:        # silah ne?\n\t"sword":\n\t\treturn 10\n\t"bow", "slingshot": # ikisinden biri\n\t\treturn 6\n\t_:              # başka ne gelirse\n\t\treturn 1',
    g: `Oyuncu bir tuşa basıyor, oyun sana tuşun adını veriyor. Sen de yönü söyle. Bir de zar var.

- [[direction_vector(key)]]: [["left"]], [["right"]], [["up"]] ve [["down"]] için o yöne bir adım versin. Başka bir şey gelirse [[Vector2.ZERO]], yani dursun.
- [[dice_result(number)]]: 1 gelirse [["kritik ıska"]], 6 gelirse [["kritik vuruş"]], aradakiler [["normal"]].

[[Vector2]] x ile y'yi bir arada tutar. [[Vector2.LEFT]] ile [[Vector2(-1, 0)]] aynı şey: sola bir adım.`,
    i: [
      'Yukarı çıkarken y artar mı, azalır mı?',
      '[["left"]] satırının altına öbür üç tuşu da ekle. Yönler hazır: [[Vector2.RIGHT]], [[Vector2.UP]], [[Vector2.DOWN]]. [[_]] en sonda kalsın.',
      '[[dice_result]] içine [[match number:]] yaz. Altına [[1:]], [[6:]] ve [[_:]] ekle. Her biri kendi yazısını [[return]] ile versin.',
    ],
  });

  B('boss-t', {
    plan: [
      'Önce [[hit]]. Dövüşün hesabı ona dayanıyor, dört testi de var.',
      'Sonra [[turns_to_win]], ama önce slime can toplamıyormuş gibi yaz.',
      'Çalışınca 2 canı ekle. Dövüşün hiç bitmediği durumu en sona bırak.',
      '[[report]] kimseye bağlı değil, takılınca ona geçebilirsin.',
    ],
  });

  /* ---------- m: Karakterin (adımlı dersler, vektor ve sinyal hariç) ---------- */
  B('yuru', {
    s: "Karakter artık yavaş yavaş hızlanıyor. Hızı her karede 100'e doğru 30 yaklaşıyor. Dört kare sonra hızı kaç olur?",
    kod: 'func _ready():\n\tvar speed = 0.0\n\tfor frame in range(4):\n\t\tspeed = move_toward(speed, 100, 30)\n\tprint(speed)',
    cikti: '100.0',
    o: ['100.0', '120.0', '90.0', '30.0'],
    a: "Hız sırayla 30, 60, 90 ve 100 olur. [[move_toward]] hedefi geçmez, 100'e gelince durur. Hız birkaç karede artınca karakterin ağırlığı varmış gibi olur.",
    parca:
      'move_toward(90, 100, 30)   # 100\nmove_toward(90, 0, 30)     # 60\n\n# basılan yön: -1, 0 ya da 1\nInput.get_axis("ui_left", "ui_right")',
  });

  B('zipla', {
    s: 'Karakter platformun kenarından düştü. Sen iki kare geç, zıplaya bastın ve hiçbir şey olmadı. "Bastım ya!" dedin. Bunu nasıl düzeltirsin?',
    o: [
      'Kenardan düşünce kısa bir süre daha zıplatırdım',
      'Havadayken her zaman zıplamaya izin verirdim',
      'Tuşa basılan kareyi ekranda gösterirdim',
    ],
    a: 'Yerden ayrılalı saniyenin onda biri bile olmadıysa zıplamayı yine kabul edersin. Buna coyote time denir. İyi platform oyunlarının çoğunda vardır. Havada her zaman izin verirsen karakter uçar.',
    parca:
      'func on_button_pressed():\n\tdoor = 0.5       # sayacı doldur\n\nfunc _physics_process(delta):\n\tdoor -= delta    # geçen süreyi düş\n\tif door > 0:\n\t\tprint("kapı hâlâ açık")',
  });

  B('vektor', {
    s: "Bomba 0 noktasında patladı. 10'da duran karakter 15'e savrulacaktı ama 5'e geldi. Bombaya yaklaştı. Hata nerede?",
    kod: 'func _ready():\n\tvar my_pos = Vector2(10, 0)\n\tvar bomb = Vector2(0, 0)\n\tvar direction = my_pos.direction_to(bomb)\n\tprint(my_pos + direction * 5)',
    cikti: '(5.0, 0.0)',
    o: ['Yön benden bombaya doğru alınmış', '5 sayısı itmek için çok küçük', 'Toplamak yerine çarpmak gerekiyordu'],
    a: "[[a.direction_to(b)]] a'dan b'ye giden yönü verir. Kodda yön karakterden bombaya doğru alınmış, karakter de oraya gitmiş. Yönün uzunluğu hep 1'dir. 5 ile çarpınca 5 piksel gidersin.",
    parca:
      'var a = Vector2(0, 0)\nvar b = Vector2(3, 4)\na.distance_to(b)    # 5.0, uzaklık\na.direction_to(b)   # (0.6, 0.8), yön',
    g: `Bomba patladı! Oyun iki şey soruyor: kim etkilendi, nereye savruldu?

- [[is_in_range(a, b, reach)]]: iki nokta arasındaki uzaklık menzilden büyük değilse [[true]] versin.
- [[push(position, source, power)]]: konum, kaynaktan uzağa tam [[power]] piksel savrulsun. Yeni konumu geri ver.

Mesela (10, 0) noktası (0, 0)'dan 5 güçle itilirse (15, 0)'a gider. Çapraz itince de yol [[power]] kadar olsun.`,
    i: [
      'Kâğıda bombayı ve karakteri çiz. Savrulma oku hangisinden başlar, nereye bakar?',
      'Uzaklık için [[a.distance_to(b)]] kullan. İtmek için yönü bul, [[power]] ile çarp, konuma ekle.',
      '[[position + source.direction_to(position) * power]]',
    ],
  });

  B('dash', {
    s: 'Dash, öne doğru kısa ve hızlı bir atılma. Koşarken çalışıyor ama dururken basınca karakter kıpırdamıyor. Neden?',
    kod: '# direction: solda -1, sağda 1\nvelocity.x = direction * 600',
    o: [
      'Yön tuşu bırakılınca direction 0 oluyor',
      '600 hız duran karaktere yetmiyor',
      'Yerçekimi duran karakteri yere çiviliyor',
    ],
    a: 'Tuşu bırakınca yön 0 olur. 0 çarpı 600 de 0 eder. Oysa karakter hâlâ bir tarafa bakıyor. En son nereye baktığını bir değişkende tutman lazım.',
    parca: 'var last_weapon = "sword"\n\n# elim boşsa eskisi aklımda kalsın\nif weapon != "":\n\tlast_weapon = weapon',
  });

  B('duvar', {
    s: 'Karakter sağdaki duvara yaslı. Sağa basarken zıpladın, kod onu sola fırlattı. Ama hemen duvara geri yapıştı. Neden?',
    kod: '# her karede çalışan yürüme satırı\nvelocity.x = direction * SPEED',
    o: [
      'Yürüme satırı hızı hemen sağa çeviriyor',
      'Fırlatma gücü duvardan koparmaya yetmiyor',
      'Duvar yakındaki karakteri kendine çekiyor',
    ],
    a: 'Fırlatma sadece bir kez çalışır, yürüme satırı ise her karede. Bir kare sonra sağ tuşu gördü ve hızı yine sağa çevirdi. Bu derste yürüme satırını kısa bir süre durduracaksın.',
    parca:
      '# duvara değiyor ama yerde değil mi\nis_on_wall_only()\n\n# duvar hangi yana itiyor: 1 ya da -1\nget_wall_normal().x',
  });

  B('sinyal', {
    s: 'İksir içtin, canın doldu. Ama can çubuğu hiç kıpırdamadı. Oysa hasar alınca düzgün kısalıyordu. Sorun ne?',
    kod: 'func take_damage(amount):\n\thealth -= amount\n\tdraw_bar()\n\nfunc heal(amount):\n\thealth += amount',
    o: ['İyileşince çubuğu çizen kimse yok', 'Çubuk kısalır ama geri uzayamaz', 'can iyileşince aslında artmıyor'],
    a: "Çubuğu sadece [[take_damage]] çiziyor. Aynı satırı [[heal]] içine de koyabilirsin. Ama sonra ses gelir, titreme gelir, birini unutursun. Daha kolayı: can değişince haber ver, çubuk kendi çizilsin. Bu habere Godot'da signal deniyor.",
    parca:
      'signal door_opened(no)   # haberin adı\n\nfunc _ready():\n\tdoor_opened.connect(lamp)   # dinle\n\nfunc lamp(no):\n\tprint("lamba ", no)\n\n# door_opened.emit(3)  → lamba 3',
    g: `Can çubuğu ve "öldü" yazısı senden haber bekliyor. İki signal hazır: [[health_changed]] ve [[died]].

- [[take_damage(amount)]]: canı azalt, 0'ın altına düşmesin. Yeni canı haber ver. Can 0 olduysa [[died]] haberini de gönder.
- [[heal(amount)]]: canı artır, [[MAX_HEALTH]]'i geçmesin. Yeni canı haber ver.
- Can zaten 0 ise vurulunca hiçbir şey olmasın, haber de gitmesin. Yoksa aynı düşmandan iki kez puan alırsın.`,
    i: [
      'Önce canı değiştir, sonra haber ver. Peki can zaten 0 ise ne yapmalı?',
      "En başa [[if health == 0:]] yaz, altına [[return]]. 0'ın altına inmemek için [[max]], fazla dolmamak için [[min]] kullan.",
      'Sırayla: [[health = max(health - amount, 0)]], [[health_changed.emit(health)]], sonra [[if health == 0:]] altında [[died.emit()]].',
    ],
  });

  B('toplama', {
    s: '1,5 saniye içinde alınan ikinci para kombo sayılıyor. Bir para aldın, çay koymaya gittin, dönüp bir para daha aldın. Oyun yine "kombo!" dedi. Ne eksik?',
    kod: '# para alınınca\ncombo_time_left = 1.5\n\n# sonraki parada\nif combo_time_left > 0:\n\tcombo += 1',
    o: ['Süreyi azaltan bir satır yok', '1,5 saniye bir kombo için çok uzun', 'kombo ikinci parada 0 yapılmalıydı'],
    a: "[[combo_time_left]] senin için bir süre ama bilgisayar için 1.5 yazan bir sayı. Kimse azaltmazsa hep 1.5 kalır. Dash'teki sayaç gibi bunu da her karede azaltman lazım.",
    parca: 'score += 10 * combo\n# kombo 1 ise 10, 2 ise 20, 3 ise 30',
  });

  B('hasar', {
    s: 'Karakterin 3 canı var. Diken her değişte 1 can alıyor. Dikene bir kez bastın ve kaçamadan öldün! Nasıl oldu?',
    o: [
      'Oyun teması saniyede 60 kez sayıyor',
      'Diken canların hepsini bir anda alıyor',
      'Dikenin üç ucu var, üçü ayrı sayılıyor',
    ],
    a: 'Oyun saniyede 60 kez "değiyor mu?" diye bakıyor. Her karede 1 can gidince 3 can hemen biter. O yüzden oyunlar, vurulan karaktere kısa bir süre hasar vermez. Karakterin yanıp söndüğü süre budur.',
    parca:
      'func ring_bell():\n\tif wait > 0:\n\t\treturn       # daha yeni çaldı\n\twait = 2.0      # 2 saniye sussun\n\tprint("zırr")',
  });

  /* ---------- k: Veri ve mermi ---------- */
  B('dizi', {
    s: 'Buz bölümünde üç odanın sıcaklığı -5, -2 ve -9. Kod en sıcak odayı arıyor. Ne bulur?',
    kod: 'func _ready():\n\tvar best = 0\n\tfor x in [-5, -2, -9]:\n\t\tif x > best:\n\t\t\tbest = x\n\tprint(best)',
    cikti: '0',
    o: ['0', '-2', '-9', '-5'],
    a: "Kod 0 buldu ama sıcaklığı 0 olan bir oda yok. Aramaya 0'dan başladığı için eksi sayılar onu geçemedi. Köşeli parantez içindeki listeye dizi denir, Godot'daki adı [[Array]].",
    parca:
      "var health = [30, 0, 12]\nhealth[0]          # 30, sayım 0'dan başlar\nhealth.size()      # 3, kaç eleman var\nfor c in health:\n\tprint(c)    # sırayla hepsi",
    g: `Skor ekranına iki sayı lazım.

- [[largest(list)]]: dizideki en büyük sayı. Dizi boş gelmez ama içindekilerin hepsi eksi olabilir. [[max()]] kullanmak yok, kendin ara.
- [[total_damage(strikes)]]: bütün vuruşların toplamı. Hiç vuruş yoksa 0.`,
    b: 'func largest(list: Array) -> int:\n\treturn 0\n\nfunc total_damage(strikes: Array) -> int:\n\treturn 0',
    i: [
      'Sana kartları tek tek gösterseler en büyüğünü nasıl bulurdun? İlk kartı görünce aklında hangi sayı olurdu?',
      'Şimdiye kadarki en büyük sayıyı bir değişkende tut. Dizinin ilk elemanıyla başla: [[list[0]]].',
      "Listeyi baştan sona gez. Gördüğün sayı aklındakinden büyükse onu tut. Toplam da aynı şekilde gezer ama 0'dan başlar.",
    ],
  });

  B('filtre', {
    s: 'Canı 0 olan düşmanı listeden ayıkladın. Sonra listeyi yazdırdın. Ne görürsün?',
    kod: 'func _ready():\n\tvar healths = [30, 0, 12]\n\thealths.filter(func(c): return c > 0)\n\tprint(healths)',
    cikti: '[30, 0, 12]',
    o: ['[30, 0, 12]', '[30, 12]', '[0]'],
    a: '[[filter]] eski listeyi değiştirmez, yeni bir liste verir. Yeni listeyi bir yere koymadığın için kayboldu. Parantezdeki [[func(c): return c > 0]] adı olmayan küçük bir fonksiyon. Her elemana "kalsın mı?" diye sorar. Buna lambda denir.',
    parca: 'var a = [4, -1, 7]\na.filter(func(x): return x > 5)  # [7]\na.map(func(x): return x + 1)  # [5, 0, 8]',
  });

  B('sozluk', {
    s: 'Çantanda iksir ve ok var ama anahtar yok. Kapı "kaç anahtarı var?" diye soruyor. Ne olur?',
    kod: 'var bag = {"potion": 2, "ok": 10}\nprint(bag["key"])',
    o: ['Hata verir, oyun orada durur', '0 yazar, çünkü hiç yok', 'Boş bir satır yazar, oyun sürer'],
    a: 'Bu bir sözlük, Godot\'daki adı [[Dictionary]]. Değerleri sırayla değil adıyla arar. Aradığın ad yoksa hata verir. Önce [[has]] ile sorabilirsin. Ya da [[get]] ile "yoksa 0 ver" dersin.',
    parca:
      'bag["ok"] = 9        # değiştir ya da ekle\nbag.has("ok")        # var mı? true\nbag.get("sword", 0)  # yoksa 0 say\nbag.erase("ok")      # kaydı sil',
    g: `Oyuncunun çantası bir sözlük. Solda eşyanın adı, sağda kaç tane olduğu var.

- [[add_item(env, name, amount)]]: çantada 2 iksir varken 1 tane daha gelirse 3 olsun. Çantada olmayan bir eşya da eklenebilsin. Çantayı geri ver.
- [[use_item(env, name)]]: eşyadan bir tane harca ve [[true]] ver. Eşya yoksa [[false]] ver. Sonuncusu da harcanınca eşyanın adı çantadan silinsin.`,
    b: 'func add_item(env: Dictionary, name: String, amount: int) -> Dictionary:\n\treturn env\n\nfunc use_item(env: Dictionary, name: String) -> bool:\n\treturn false',
    i: [
      'Eşya çantada yoksa eskiden kaç tane vardı dersin?',
      '[[env.get(name, 0)]] eski sayıyı verir, yoksa 0. Kullanırken önce [[has]] ile sor. Azalttıktan sonra kaç kaldığına bak.',
      "Eklerken eski sayıyı al, üstüne koy, geri yaz. Kullanınca sayı 0'a indiyse eşyayı [[erase]] ile sil. Kullanıp kullanamadığını da döndür.",
    ],
  });

  B('sayma', {
    s: 'İki slime ve bir ork yendin. Görev ekranı kaç slime yendiğini yazacak. Kaç yazar?',
    kod: 'func _ready():\n\tvar tally = {}\n\tfor d in ["slime", "orc", "slime"]:\n\t\ttally[d] = 1\n\tprint(tally["slime"])',
    cikti: '1',
    o: ['1', '2', '3'],
    a: 'İkinci slime gelince de değer 1 yapıldı. Eski sayıya hiç bakılmadı. Paralar dersindeki hatanın aynısı. Eski sayıyı alıp üstüne 1 eklemen lazım.',
    parca:
      '# aradaki boşlukları atar\n"ok  yay".split(" ", false)  # [ok, yay]\n\nfor name in tally:       # isimleri gezer\n\tprint(tally[name])   # ismin değeri',
    g: `Oyunun sohbetinde en çok hangi kelime yazılmış?

- [[count_words(text)]]: her kelime kaç kez geçiyor? Cevap bir sözlük olsun, solda kelime, sağda sayısı. Oyuncular bazen iki boşluk bırakıyor, boşlukları kelime sayma. Boş metin gelirse boş sözlük ver.
- [[most_common(tally)]]: bu sözlükte sayısı en büyük olan kelime.`,
    b: 'func count_words(text: String) -> Dictionary:\n\treturn {}\n\nfunc most_common(tally: Dictionary) -> String:\n\treturn ""',
    i: [
      'Bir kelimeyi ilk kez görünce ne yazarsın? İkinci kez görünce?',
      'Eski sayıyı [[tally.get(word, 0)]] ile al, 1 ekle, geri koy. [[most_common]] için hem en iyi kelimeyi hem sayısını bir değişkende tut.',
      'En çoğu bulmak için sözlüğü bir kez daha gez. Daha büyük bir sayı görünce hem sayıyı hem kelimeyi güncelle.',
    ],
  });

  B('ates', {
    s: 'Listede üç merminin ömrü var. Ömrü 0 olanlar silinecek, sadece 5 kalacak. Kod gerçekten bunu mu yazar?',
    kod: 'func _ready():\n\tvar lifetimes = [0, 0, 5]\n\tfor o in lifetimes:\n\t\tif o == 0:\n\t\t\tlifetimes.erase(o)\n\tprint(lifetimes)',
    cikti: '[0, 5]',
    o: ['[0, 5] yazar', '[5] yazar', '[0, 0, 5] yazar'],
    a: "İlk 0 silinince arkadakiler bir sıra öne kaydı. Döngü ise ikinci sıraya geçti. Öne kayan 0'a hiç bakılmadı. Oyunda bu, havada asılı kalan bir mermi demek. Sondan başa gidersen hiçbiri atlanmaz.",
    parca: 'for i in range(2, -1, -1):\n\tprint(i)         # 2, 1, 0\n\nlist.remove_at(i)   # i. sıradakini siler',
  });

  B('sinif', {
    s: 'Yarasanın bir tarifi var. Ondan iki yarasa çıkardın, birine 30 vurdun. Öbürünün canı kaç?',
    kod: 'class Bat:\n\tvar health = 100\n\nfunc _ready():\n\tvar a = Bat.new()\n\tvar b = Bat.new()\n\ta.health -= 30\n\tprint(b.health)',
    cikti: '100',
    o: ['100', '70', '30'],
    a: '[[class]] tariftir, [[new()]] ondan yeni bir tane yapar. Her yarasanın kendi canı var. Birine vurunca öbürü etkilenmez.',
    parca:
      'class Enemy:\n\tvar health: int\n\n\tfunc _init(c: int):   # new çağırır\n\t\thealth = c\n\n\tfunc hit(h: int):\n\t\thealth -= h\n# Enemy.new(50) → canı 50 olan düşman',
    g: `Oyunda bir sürü çanta olacak: oyuncunun, satıcının, sandıkların. Hepsini [[Inventory]] adlı tek bir sınıftan yap.

- [[Inventory.new(10)]] boş bir çanta versin. En fazla ne kadar ağırlık taşıdığını [[capacity]] söylesin, burada 10.
- [[total()]]: içindekilerin toplam ağırlığı.
- [[add(name, weight)]]: eşya sığıyorsa koysun ve [[true]] versin. Sığmıyorsa çantaya dokunmasın ve [[false]] versin. Çanta tam dolabilir.

Bir çantaya koyduğun eşya öbüründe görünmesin. Eşyaları içeride nasıl tutacağını sen seç.`,
    b: 'class Inventory:\n\tvar capacity: int',
    i: [
      'Çanta "sığar mı?" sorusuna cevap vermek için neleri bilmeli? Her biri sınıfın içinde bir değişken olacak.',
      'Sınıfın içine boş bir dizi koy. Her eşyayı küçük bir sözlük olarak ekle: [[{"name": name, "weight": weight}]]. [[total]] bu diziyi gezsin.',
      '[[add]] önce yeni ağırlığı da sayıp sınıra baksın. Sığmıyorsa hiçbir şey değişmesin. Sınırı [[_init]] içinde kaydet.',
    ],
  });

  B('boss-k', {
    plan: [
      '[[missing]] öbürlerinden bağımsız ve sayma dersine çok benziyor. Isınmak için onunla başla.',
      'Eşyaları değerine göre dizen bir yardımcı fonksiyon yaz.',
      '[[fewest_to_pay]] o listeyi baştan gezip toplar.',
      '[[pick]] de aynı listeyi gezer. Tür sınırını en son ekle.',
    ],
  });

  /* ---------- d: Düşman ve kamera ---------- */
  B('durum', {
    s: 'Bir oyuncu ekran görüntüsü yolladı. Karakter aynı anda hem zıplıyor, hem dash yapıyor, hem sersemlemiş! Kod buna nasıl izin verdi?',
    kod: 'var is_jumping = false\nvar is_dashing = false\nvar stunned = false',
    o: [
      'Üçü birbirinden habersiz, hepsi true olabiliyor',
      'true olan değişken bir daha false olamıyor',
      'Oyun aynı anda üç tuşa basılınca karışıyor',
    ],
    a: 'Üç ayrı değişken var ve birbirlerinden haberleri yok. Üçü de aynı anda true olabilir. Bunun yerine tek bir değişken tut: karakter şu an ne yapıyor? Tek değişken iki şeyi birden tutamaz. Buna state machine denir.',
    parca:
      'enum Light { RED, GREEN }  # seçenekler\nvar light := Light.RED\n\nmatch light:\n\tLight.RED:\n\t\tprint("stop")\n\nLight.keys()[light]   # "RED", adı',
    g: `Kapıda bir muhafız var. Her an şu dört durumdan birinde: [[PATROL]], [[CHASE]], [[ATTACK]], [[DEAD]].

- [[update(distance, delta)]] her karede çalışır. [[distance]] senin ona uzaklığın.
- Devriyedeyken 200'den yakına gelirsen kovalasın.
- Kovalarken 40'tan yakına gelirsen saldırsın, 300'den uzağa kaçarsan devriyeye dönsün.
- Saldırı en az 0.5 saniye sürsün. Süre dolduysa ve sen 40 ya da daha uzaktaysan yeniden kovalasın.
- [[change_state(new_state)]] durumu değiştirsin. [[journal]] dizisine önce [["exit:PATROL"]], sonra [["enter:CHASE"]] gibi iki yazı eklesin. Zaten o durumdaysa hiçbir şey yapmasın.
- [[counter]] şu anki durumda kaç saniye geçtiğini tutsun.
- [[damage(true)]] muhafızı öldürsün, [[damage(false)]] bir şey yapmasın. Ölen muhafız başka bir duruma geçemesin.`,
    i: [
      '[[change_state]] iki durumda hiçbir şey yapmamalı. Hangileri? Yeni bir duruma girince [[counter]] kaç olmalı?',
      'Önce [[change_state]] fonksiyonunu bitir: çıkışı yaz, durumu değiştir, girişi yaz, sayacı sıfırla. [[update]] ise önce sayacı artırsın, sonra [[match state:]] ile o durumun kurallarına baksın.',
      '[[State.keys()]] durum adlarını yazı olarak verir. Saldırıdan çıkmak için iki şart birden tutmalı: süre dolmuş olacak ve oyuncu uzakta olacak.',
    ],
  });

  B('dusman', {
    s: 'Düşman evinin 96 px sağıyla solu arasında geziyordu. Seni kovalarken uzağa gitti ve seni kaybetti. Şimdi olduğu yerde sağa sola titriyor. Neden?',
    kod: 'if abs(position.x - home.x) > 96:\n\tdirection = -direction    # ters dön',
    o: [
      'Hâlâ sınırın dışında, her karede dönüyor',
      'Seni bir görüyor, bir gözden kaçırıyor',
      '96 px gezmek için çok dar bir alan',
    ],
    a: 'Dönünce eve doğru bir adım atıyor ama hâlâ sınırın dışında. Sonraki karede yine dönüyor. Yönü ters çevirme, hangi tarafta olduğuna bak. Sağdan çıktıysa sola, soldan çıktıysa sağa gitsin.',
    parca:
      '# d: düşmanın bilgileri, bir sözlük\nd["position"].x       # nerede\nd["start"].x   # evi nerede\nd["velocity"] = Vector2(60, 0)   # sağa yürü\n\nsign(-35)   # -1, yani sol taraf',
  });

  B('yumusat', {
    s: 'Menü ekrana kayarak giriyor. Aynı oyunu arkadaşın da açtı ama onda menü çok daha çabuk geldi. Onun ekranı saniyede 144 kare çiziyor, seninki 60. Kod aynı. Fark nereden geliyor?',
    kod: '# her karede, kalan yolun onda biri\nx = lerp(x, target, 0.1)',
    o: [
      'Bu satır onda saniyede daha çok çalışıyor',
      'Onun ekranında menünün yolu daha kısa',
      '0.1 hızlı bilgisayarda daha büyük oluyor',
    ],
    a: "[[lerp(a, b, ratio)]] a'dan b'ye doğru verdiğin oran kadar gider. Sende saniyede 60 kez çalışıyor, onda 144 kez. Oranı geçen süreye göre hesaplarsan ikisinde de aynı anda gelir. Formülü aşağıda, ezberlemen gerekmez.",
    parca:
      'lerpf(0.0, 100.0, 0.25)   # 25.0\nclampf(7.0, 0.0, 1.0)     # 1.0, sınırda\n\n# geçen süreye uyan oran\n1.0 - exp(-speed * delta)',
    g: `Oyunun menülerini yumuşatmak için dört küçük fonksiyon yaz.

- [[follow(current, target, speed, delta)]]: hedefe yaklaşan yeni değeri versin. 0.1 saniyelik tek adım ile 0.05 saniyelik iki adım aynı yere varmalı.
- [[ease_out(t)]]: hızlı başlayıp yavaş bitsin. Formülü [[1 - (1 - t) * (1 - t)]]. [[t]] 0'dan küçükse 0, 1'den büyükse 1 say.
- [[panel_x(elapsed, duration, start, end)]]: panel [[duration]] saniyede [[start]]'tan [[end]]'e kaysın, sona doğru yavaşlasın. Süre geçtiyse [[end]]'de dursun.
- [[health_color(ratio)]]: 0 iken [[Color.RED]], 1 iken [[Color.GREEN]], arada ikisinin karışımı olsun.`,
    i: [
      'Panel yolun ne kadarını gitti? Geçen süreyi toplam süreye bölünce ne çıkar?',
      '[[follow]] için [[lerpf]] ve aşağıdaki süreye uyan oranı kullan. [[panel_x]] için önce [[elapsed / duration]], sonra [[ease_out]], sonra [[lerpf]]. Renklerin de kendi [[lerp]] fonksiyonu var.',
      '[[lerpf(start, end, ease_out(elapsed / duration))]] ve [[Color.RED.lerp(Color.GREEN, ratio)]]',
    ],
  });

  B('kamera', {
    s: 'Kamerayı oyuncuya yapıştırdın, oyuncu hep ekranın ortasında. Zıplayınca ekranda ne görürsün?',
    kod: 'func update_camera(target, delta):\n\treturn target    # tam oyuncunun yeri',
    o: [
      'Oyuncu sabit durur, bütün bölüm sallanır',
      'Oyuncu yükselir, bölüm yerinde durur',
      'İkisi de yerinde durur, bir şey oynamaz',
    ],
    a: 'Kamera da oyuncuyla birlikte çıkıp iniyor. Oyuncu ekranda yerinde kalıyor, bütün bölüm aşağı yukarı sallanıyor. Kamera biraz geriden gelirse göz daha az yorulur.',
    parca:
      'var a = Vector2(0, 0)\nvar b = Vector2(100, 40)\na.lerp(b, 0.5)      # (50, 20), yolun yarısı\n\nclamp(900, 0, 500)  # 500, sınırda tutar',
  });

  B('boss-m', {
    plan: [
      'Önce sadece ilk evre: sayaç çalışsın, bir mermi çıksın.',
      'Sonra can ve evreler. Bekleme süresi evreye göre değişsin.',
      'Evre haberini ekle.',
      'Üç mermiyi ve canın bittiği durumu en sona bırak.',
    ],
  });

  /* ---------- n: İlginç kararlar ---------- */
  B('sampiyon', {
    s: 'Kılıç 10 altın, saniyede 8 hasar. Balta 25 altın, saniyede 12 hasar. Asa 40 altın, saniyede 11 hasar. Oyuncunun parası bol. Hangi silah süs olarak kalır?',
    o: ['Asa, hem pahalı hem baltadan zayıf', 'Kılıç, en az hasarı o veriyor', 'Balta, ortada kaldığı için'],
    a: 'Asa baltadan pahalı, üstelik daha az vuruyor. Onu almak için bir sebep yok. Kılıç zayıf ama ucuz, parası az olan onu alır. Hep en iyi olan seçeneğe baskın strateji (dominant strategy) denir. Bu derste maden oyununda onu arayacaksın.',
    parca: `
func wants_to_dig():
	return bag < 50   # torba dolunca dön`,
  });

  B('kararkur', {
    s: "Yol ikiye ayrılıyor. Soldan altın parıltısı geliyor, sağdan hiçbir şey. Testte 20 oyuncunun 20'si sola gitti. Seçimi nasıl ilginç yaparsın?",
    o: ['Soldan bir de hırlama sesi gelsin', 'Soldaki parıltı daha güçlü olsun', 'İki yol da tamamen karanlık olsun'],
    a: 'Şimdi solda bir ödül var, sağda hiçbir şey. Seçecek bir durum yok. Parıltının yanına bir tehlike gelince oyuncu canına bakıp düşünür. İki yol da karanlık olursa yazı tura atar.',
    parca: `
func should_run(health, enemies):
	# iki şeye birden bakan bir karar
	return health < enemies * 10`,
  });

  B('sandikbedel', {
    s: 'Üç can iksirin var. Canın yarıda, boss üç oda sonra. Oyun her odadan sonra canı biraz dolduruyor. İksiri şimdi içersen neyi kaybedersin?',
    o: ["Boss'ta içebileceğin bir iksiri", 'Hiçbir şeyi, üç tane var', 'Odaların verdiği canı'],
    a: "Şimdi içersen iyileşirsin ama boss'a iki iksirle girersin. Bir şeyi kullanmanın bedeli, onu ileride kullanamamaktır. Bu derste sandıklara böyle bir bedel koyacaksın.",
    parca: `
func drink():
	if potions > 0:
		potions -= 1   # bedel
		health += 30   # ödül`,
  });

  B('beklenen', {
    s: 'Hancı bir oyun öneriyor. Her atış 10 altın. Zarda 6 gelirse 50 altın alıyorsun. Bütün gece 60 kez attın. Sabah ne durumdasın?',
    o: ['Yaklaşık 100 altın eksideyim', 'Aşağı yukarı başladığım yerdeyim', 'Yaklaşık 100 altın kârdayım'],
    a: '60 atışta 10 kez kadar 6 gelir, 500 altın alırsın. 60 atışa da 600 altın verdin. Tek tek kazandığın anlar aklında kalır ama hancı her atışta ortalama 1,7 altın kazanır.',
    parca: `
var wins = 60 / 6      # 10
print(wins * 50 - 60 * 10)   # -100`,
  });

  B('birdalis', {
    s: 'Zindandan 50 altınla dönüyorsun. Kılıç 200 altın ve 4 dönüşte alınıyor. Kılıç alınca zindandan 60 altınla dönüyorsun. Sıradaki kılıç 900 altın. Oyuncu ne zaman sıkılır?',
    o: [
      'İkinci kılıcı beklerken, 15 dönüş sürüyor',
      'İlk kılıcı beklerken, daha zayıf çünkü',
      'İkinci kılıcı alınca, işi kolaylaşıyor',
    ],
    a: '900 altın, dönüş başına 60 altınla 15 dönüş eder. İlki 4 dönüştü. Fiyat kazançtan çok daha hızlı büyümüş. Bu derste ikisini birlikte ayarlayacaksın.',
    parca: `
func buy_potion():
	var cost = 25
	if gold >= cost:
		gold -= cost
		potions += 1`,
  });

  /* ---------- h: Oyun hissi ---------- */
  B('ziphis', {
    s: 'Zıplama fazla süzülüyor. Yerçekimini iki katına çıkardın, zıplama hızına dokunmadın. Şimdi zıplama nasıl oldu?',
    o: ['Hem alçaldı hem kısa sürdü', 'Yüksekliği aynı, daha kısa sürdü', 'Alçaldı ama aynı sürede bitti'],
    a: 'Yerçekimi iki katına çıkınca yükseklik de süre de yarıya iner. Hızı artırıp yüksekliği düzeltirsen bu sefer süre uzar. Bu derste tersini yapacaksın. Yüksekliği ve süreyi sen seç, sayıları kod hesaplasın.',
    parca:
      '# tepeye ne kadar ve kaç saniyede?\n# yerçekimi = 2 × yükseklik / süre²\n# ilk hız   = 2 × yükseklik / süre',
  });

  B('esneme', {
    s: 'Karakter zıplarken lastik gibi uzasın istedin ve boyunu 1,3 katına çıkardın. Oyuncular "zıplayınca büyüyor" dedi. Ne eksik?',
    kod: 'stretch = Vector2(1, 1.3)   # x eni, y boyu',
    o: ['Boyu uzarken eninin daralması', 'Eninin de 1,3 katına çıkması', 'Boyunun daha az, 1,1 kat uzaması'],
    a: 'Bir lastiği çekince uzar ama incelir de. Sadece boyu uzarsa karakter büyümüş görünür. En ile boyu çarpınca hep 1 çıkarsa esnemiş görünür.',
    parca:
      'Vector2(1, 1)     # normal, çarpım 1\nVector2(0.5, 2)   # ince uzun, çarpım 1\nVector2(2, 0.5)   # basık, çarpım 1',
  });

  B('vurus', {
    s: 'Kılıç aynı, hasar aynı. A\'da kılıç değiyor ve oyun akıp gidiyor. B\'de kılıç değince her şey 0,06 saniye donuyor. Oyuncular hangisine "daha güçlü" der?',
    o: [
      "B'ye, kısa duruş darbeyi hissettiriyor",
      "A'ya, hiç durmadığı için daha sert geliyor",
      'Fark etmezler, 0,06 saniye çok kısa',
    ],
    a: '0,06 saniye dört kare kadar sürer. Oyuncu durduğunu fark etmez ama vuruşu daha güçlü hisseder. Buna hit stop denir. Donma sırasında basılan tuş kaybolmasın yeter.',
    parca: 'func _physics_process(delta):\n\tif door_closed:\n\t\treturn     # aşağısı bu kare çalışmaz\n\twalk()',
  });

  B('travma', {
    s: 'Her darbenin 0 ile 1 arasında bir gücü var. Ekran bu gücün karesi kadar sallanıyor. Gücü 1 olan bomba ekranı 25 piksel kaydırıyor. Gücü 0,2 olan bir çarpma kaç piksel kaydırır?',
    o: ['1 piksel', '5 piksel', '12 piksel', '25 piksel'],
    a: "0,2 × 0,2 = 0,04 eder. 25 pikselin 0,04'ü de 1 piksel. Karesini alınca küçük darbeler ekranı neredeyse hiç oynatmaz, bomba ise iyice sallar.",
    parca:
      '0.5 * 0.5                # 0.25\nmin(1.4, 1.0)            # 1.0, üst sınır\nrandf_range(-1.0, 1.0)   # arada rastgele',
  });

  B('butce', {
    s: "En sevdiğin efekti her şeye bağladın. Para alınca da kutu kırılınca da ekran sallanıyor. Yirmi dakika sonra oyuncu boss'u yendi ve aynı efekt geldi. Ne hisseder?",
    o: ['Pek bir şey, onu yüz kez gördü', 'Büyük heyecan, en güçlü efekt bu', 'Rahatlık, efekt ona tanıdık geliyor'],
    a: 'Oyuncu o efekti belki yüz kez gördü, artık heyecanlanmıyor. Büyük efekti büyük anlara sakla. Bu derste efektlere bir bütçe vereceksin: sık olan şeyler az harcayacak, boss çok.',
    parca: 'var coins = 0.4\nvar spend = min(0.9, coins)   # 0.4\ncoins -= spend                # 0.0',
  });

  B('okunur', {
    s: "Oyuncular aynı slime'a çarpıp duruyor. Slime yavaş, yeri de hep aynı. Koyu yeşil, arkasında da koyu yeşil ağaçlar var. Önce neyi değiştirirsin?",
    o: [
      "Slime'ın ya da ağaçların ışığını",
      "Slime'ın hızını, biraz daha yavaş olsun",
      'Karakterin canını, biraz daha çok olsun',
    ],
    a: 'Slime ağaçlara karışıyor, oyuncular onu çarpınca fark ediyor. Aralarındaki ışık farkını açarsan önceden görürler. Bu derste o farkı ölçeceksin.',
    parca: 'max(0.2, 0.7)   # 0.7, büyük olan\nmin(0.2, 0.7)   # 0.2, küçük olan',
  });

  B('sesler', {
    s: 'Boss saldırmadan önce bir uyarı sesi veriyor. Tam o anda dört para, iki vuruş ve ayak sesleri de çalıyor. Oyuncu uyarıyı duymuyor. Ne yaparsın?',
    o: ['O anda daha az ses çalarım', 'Uyarıyla birlikte her sesi açarım', 'Uyarı sesini iki kez çalarım'],
    a: 'Uyarı çalıyor ama öbür sesler onu bastırıyor. Hepsini açarsan aralarındaki fark değişmez. Bu derste oyuna hangi sesin önemli olduğunu öğreteceksin.',
    parca: 'var sounds = ["coin", "step"]\nsounds.has("coin")     # true\nsounds.erase("step")   # ["coin"]',
  });
})(typeof window !== 'undefined' ? window : globalThis);
