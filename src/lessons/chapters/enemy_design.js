/* enemy_design.js — "Düşman ve his" kısmının tasarım dersleri: uyari, aynidusman, tekrar, agirlik.
   Testler oyunu gerçekten oynatır: tepki süresi belli oyuncular, odayı koşan botlar, ölüp yeniden başlayan karakter.
   Kabul edilen ve edilmeyen yazımlar tests/lessons/test_enemy_design.js'te. */
(function (root) {
  'use strict';
  const GD = root.GD,
    N = v => GD.num(v),
    { LV } = root.MECH_LEVELS,
    O = root.ODADERS,
    hata = m => {
      throw new GD.GDError(m);
    },
    v1 = x => x.toFixed(1).replace('.', ','),
    v2 = x => x.toFixed(2).replace('.', ',');
  const K_STOUT = [
    'Mike Stout, "Enemy Attacks and Telegraphing" (İngilizce)',
    'https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing',
  ];
  const K_DUSMAN = [
    'The Level Design Book, "Enemy design" (İngilizce)',
    'https://book.leveldesignbook.com/process/combat/enemy',
  ];
  const K_KARSI = [
    'The Level Design Book, "Encounter" (İngilizce)',
    'https://book.leveldesignbook.com/process/combat/encounter',
  ];
  const K_JUUL = ['Jesper Juul, "Fear of Failing?" (İngilizce)', 'https://www.jesperjuul.net/text/fearoffailing/'];
  const K_SWINK = [
    'Steve Swink, "Game Feel: The Secret Ingredient" (İngilizce)',
    'https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient',
  ];

  /* ================= 1) UYARI ================= */
  const uyariKod = (n, sure) => `extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0
const MAX_HEALTH = 1

const LUNGE_RANGE = 160.0
const LUNGE_SPEED = 480.0
const WARN_TIME = ${sure}

enum State { WAIT, WARN, LUNGE, REST }

var health = MAX_HEALTH
var invincible = 0.0

func update_enemy(d: Dictionary, player: Vector2, delta: float):
	d["time"] += delta
	match d["state"]:
		State.WAIT:
			var distance = player.x - d["position"].x
			if abs(distance) < LUNGE_RANGE:
				d["direction"] = sign(distance)
				d["time"] = 0.0
${n ? '\t\t\t\td["state"] = State.WARN\n\t\t\t\td["warning"] = true\n\t\tState.WARN:\n\t\t\tif d["time"] >= WARN_TIME:\n\t\t\t\td["time"] = 0.0\n\t\t\t\td["state"] = State.LUNGE\n\t\t\t\td["warning"] = false' : '\t\t\t\td["state"] = State.LUNGE'}
		State.LUNGE:
			d["velocity"] = Vector2(d["direction"] * LUNGE_SPEED, 0)
			if d["time"] >= 0.3:
				d["time"] = 0.0
				d["velocity"] = Vector2.ZERO
				d["state"] = State.REST
		State.REST:
			if d["time"] >= 0.8:
				d["state"] = State.WAIT

func take_damage(_source: Vector2):
	if invincible <= 0:
		health -= 1
		invincible = 1.0

func _physics_process(delta):
	invincible -= delta
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()
`;
  const DUZ = LV(30, 11);
  /* Oyuncu düşmanın menzilinde durur. Bir işaret görünce (uyarı ya da saldırının kendisi) tepki saniye sonra ileri zıplar. tepki null: hiç kıpırdamaz */
  function karsilas(src, tepki, uzak = 155) {
    const s = new GD.Sim(src, { level: DUZ, x: 400, y: 304 }),
      V = (x, y) => new GD.V2(x, y),
      d = new GD.GDict(),
      p = V(400 + uzak, 304);
    s.run(0.05, []);
    d.set('position', p);
    d.set('velocity', V(0, 0));
    d.set('state', 0);
    d.set('start', p);
    d.set('time', new GD.F(0));
    d.set('direction', 1);
    if (!s.hasFn('update_enemy')) hata('update_enemy fonksiyonu duruyor olmalı.');
    const r = { vurdu: false, isaret: -1, hamle: -1, kaydi: false, yalan: false };
    for (let i = 0; i < 100; i++) {
      const basla = r.isaret >= 0 ? r.isaret : r.hamle,
        tus = tepki !== null && basla >= 0 && i >= basla + tepki * 60 ? ['jump', 'ui_right'] : [];
      s.step(tus);
      s.call('update_enemy', [d, V(s.body.pos.x, s.body.pos.y), new GD.F(1 / 60)]);
      const h = d.get('velocity'),
        k = d.get('position'),
        w = d.get('warning'),
        u = w != null && GD.truthy(w),
        kos = Math.abs(h.x) > 100;
      if (u && r.isaret < 0) r.isaret = i;
      if (kos && r.hamle < 0) r.hamle = i;
      if (u && r.hamle < 0 && h.x < -5) r.kaydi = true;
      if (u && r.hamle >= 0 && i < r.hamle + 40 && i > r.hamle + 1) r.yalan = true;
      d.set('position', V(k.x + h.x / 60, k.y + h.y / 60));
      if (Math.abs(d.get('position').x - s.body.pos.x) < 24 && Math.abs(k.y - s.body.pos.y) < 28) {
        r.vurdu = true;
        break;
      }
    }
    r.sure = r.isaret >= 0 && r.hamle >= 0 ? (r.hamle - r.isaret) / 60 : 0;
    return r;
  }
  /* Bazı oyuncular uyarı uzunsa zıplamak için bekler: tepki süresinden sonraki anlardan biri yetiyorsa kurtulmuş sayılır */
  const kurtulur = (src, tepki) => {
    for (let g = 0; g <= 1.01; g += 0.1) if (!karsilas(src, tepki + g).vurdu) return true;
    return false;
  };
  /* atılma bitince yeni uyarıya ya da atılmaya kadar geçen süre */
  function dinlenme(src) {
    const s = new GD.Sim(src, { level: DUZ, x: 400, y: 304 }),
      V = (x, y) => new GD.V2(x, y),
      d = new GD.GDict(),
      p = V(500, 304);
    let bitti = -1,
      kosuyor = false;
    s.run(0.05, []);
    d.set('position', p);
    d.set('velocity', V(0, 0));
    d.set('state', 0);
    d.set('start', p);
    d.set('time', new GD.F(0));
    d.set('direction', 1);
    for (let i = 0; i < 420; i++) {
      s.call('update_enemy', [d, V(400, 304), new GD.F(1 / 60)]);
      const w = d.get('warning'),
        u = w != null && GD.truthy(w),
        k = Math.abs(d.get('velocity').x) > 100;
      if (bitti >= 0 && (u || k)) return (i - bitti) / 60;
      if (kosuyor && !k) bitti = i;
      kosuyor = k;
    }
    return 9;
  }
  root.TASARIM('uyari', 'Uyarı', {
    ch: 'd',
    k: `**Uyarı**, düşmanın saldırmadan önce bunu belli etmesidir. Oyuncu uyarıyı görür ve kaçmaya çalışır.

Düşman sözlüğünde bunun için yeni bir anahtar var:

- [[d["warning"]]]: [[true]] yaparsan düşmanın üstünde ünlem çıkar, [[false]] yaparsan kaybolur.
- [[d["time"]]]: her karede artar. Bir duruma girerken sıfırlarsan o durumda ne kadar kaldığını ölçersin.

"Uyarısız" ve "Uyarılı" düğmeleriyle aynı düşmanı iki şekilde oyna. Hasarı, hızı ve menzili aynı. Bir canın var!`,
    b: uyariKod(0, '0.2'),
    adim: [
      {
        b: 'İşaret ver',
        g: `Bu düşman seni görür görmez üstüne atılıyor. Önce birkaç kez oyna.

Sonra araya bir durum ekle:

- [[WAIT]] durumunda oyuncuyu görünce [[LUNGE]] yerine [[WARN]] durumuna geçsin ve [[d["warning"]]] [[true]] olsun.
- [[WARN]] durumunda [[WARN_TIME]] saniye beklesin. Süre dolunca [[LUNGE]] başlasın, uyarı kapansın.`,
        i: [
          '[[State]] listesinde [[WARN]] hazır ama hiçbir satır onu kullanmıyor.',
          '[[match]] içine [[State.WARN:]] ekle. [[LUNGE]] kısmındaki süreye bak, seninki de ona benzeyecek.',
          '[[if d["time"] >= WARN_TIME:]] altına üç satır yaz: [[d["time"] = 0.0]], [[d["state"] = State.LUNGE]], [[d["warning"] = false]].',
        ],
        z: uyariKod(1, '0.2'),
        t: [
          [
            'Atılmadan önce uyarıyor',
            T => {
              const r = karsilas(T.src, null);
              return r.isaret < 0
                ? 'Ünlem hiç çıkmadı: d["warning"] true olmadı.'
                : r.hamle < 0
                  ? 'Düşman uyardı ama hiç atılmadı.'
                  : r.kaydi
                    ? 'Düşman uyarırken üstüne yürüyor. Dursun ya da geri çekilsin.'
                    : r.sure > 0.05
                      ? true
                      : 'Uyarı ile atılma arasında hiç süre yok.';
            },
          ],
          [
            'Uyarı WARN_TIME kadar sürüyor',
            T => {
              for (const w of [0.4, 0.7]) {
                const r = karsilas(root.sabitYaz(T.src, { WARN_TIME: w }).src, null);
                if (Math.abs(r.sure - w) > 0.05)
                  return 'WARN_TIME ' + v1(w) + ' iken uyarı ' + v2(r.sure) + ' saniye sürdü.';
              }
              return true;
            },
          ],
          [
            'Atılınca uyarı kapanıyor',
            T => (karsilas(T.src, null).yalan ? 'Düşman atıldıktan sonra da ünlem duruyor.' : true),
          ],
          [
            'Kıpırdamayan oyuncu yine vuruluyor',
            T => (karsilas(T.src, null, 120).vurdu ? true : 'Düşman artık duran oyuncuya bile vuramıyor.'),
          ],
        ],
      },
      {
        b: 'Süresini ayarla',
        g: `0,2 saniyelik uyarı çok kısa. Oyuncu görüyor ama kaçamıyor. [[WARN_TIME]] sayısını sürgüyle ayarla, sonra koduna yaz.

- Uyarıyı görüp **0,5 saniyede** zıplayan oyuncu kurtulsun.
- Kıpırdamayan yine vurulsun.
- Uyarı 1,2 saniyeyi geçmesin, düşman donmuş gibi durmasın.
- Karakterin sayıları ve düşmanın atılma hızı aynı kalsın. Atıldıktan sonra yine en az yarım saniye dinlensin.

Bu iki süreyi bu ders için biz seçtik. Kendi oyununda oynayıp bulursun.`,
        i: [
          'Sürgüyü iki uca da götür ve oyna. Hangisinde sinirlendin, hangisinde sıkıldın?',
          'Düşman atıldıktan 0,25 saniye sonra sana ulaşıyor. Uyarı en az ne kadar sürmeli ki 0,5 saniye tamamlansın?',
          'Uyarı çok kısaysa oyuncu kaçamaz, çok uzunsa sıkılır. İki uçtan ortaya doğru küçük adımlarla gel.',
        ],
        z: uyariKod(1, '0.5'),
        t: [
          [
            '0,5 saniyede tepki veren kurtuluyor',
            T =>
              kurtulur(T.src, 0.5)
                ? true
                : 'Uyarı ' + v2(karsilas(T.src, null).sure) + ' saniye sürdü, oyuncu zıplayamadan vuruldu.',
          ],
          [
            'Kıpırdamayan vuruluyor',
            T => (karsilas(T.src, null, 120).vurdu ? true : 'Duran oyuncuya bir şey olmuyor.'),
          ],
          [
            'Menzilin ucundan atılınca da yetişiyor',
            T => {
              const m = root.MADEN.oyun(T.src).sabit('LUNGE_RANGE');
              return karsilas(T.src, null, m * 0.8).vurdu
                ? true
                : 'LUNGE_RANGE ' + m + ' olunca düşman çok uzaktan atılıyor ve oyuncuya yetişemiyor.';
            },
          ],
          [
            'Atılma hızı aynı',
            T => {
              const h = root.MADEN.oyun(T.src).sabit('LUNGE_SPEED');
              return h === 480
                ? true
                : 'LUNGE_SPEED ' + h + ' olmuş. Bu adımda sadece uyarının süresini değiştir, hız 480 kalsın.';
            },
          ],
          [
            'Karakter aynı',
            T => {
              const G = root.MADEN.oyun(T.src);
              for (const [k, v] of [
                ['SPEED', 220],
                ['GRAVITY', 1500],
                ['JUMP_VELOCITY', -560],
                ['MAX_HEALTH', 1],
              ]) {
                const x = G.sabit(k);
                if (x !== v)
                  return k + ' ' + x + ' olmuş. Karakteri değiştirme, ' + v + ' kalsın. Oyuncuya zamanı uyarı versin.';
              }
              return true;
            },
          ],
          [
            'Atıldıktan sonra dinleniyor',
            T => {
              const s = dinlenme(T.src);
              return s >= 0.48
                ? true
                : 'Düşman ' + v2(s) + ' saniye sonra yeniden saldırıyor. Oyuncuya karşılık verecek zaman kalmıyor.';
            },
          ],
          [
            'Uyarı en çok 1,2 saniye',
            T => {
              const r = karsilas(T.src, null);
              return r.sure <= 1.22 ? true : 'Uyarı ' + v2(r.sure) + ' saniye sürüyor.';
            },
          ],
        ],
      },
    ],
    oyun: "Dark Souls'ta boss kılıcını kaldırıp bir an bekler. Oyuncular o anları öğrenerek boss'u yener.",
    fikir: `Düşmanın gücü aynı kaldı ama artık daha adil. Uyarı yokken vurulan oyuncu çoğunlukla oyuna kızar. Uyarı varken "erken zıpladım" deyip yeniden deneyebilir.

Buna **telegraph** denir. Düşmanı zorlaştırmak istersen önce uyarının süresini biraz kısaltıp dene. Uyarıyı tamamen kaldırırsan oyuncu neye tepki vereceğini bilemez.`,
    kaynak: [K_STOUT, K_DUSMAN],
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      level: LV(30, 11, a => {
        a.s(3, 9, 'P');
        a.s(13, 9, 'E');
        a.s(22, 9, 'E');
        a.s(27, 9, 'X');
      }),
      kiyas: { etiket: ['Uyarısız', 'Uyarılı'], sabit: { WARN_TIME: 0 }, gorsel: false },
      ayar: [{ ad: 'WARN_TIME', etiket: 'Uyarı süresi', min: 0, max: 1.5, adim: 0.05, birim: 'sn' }],
    },
    q: {
      c: [
        `func can_dodge(warn, reaction):
	return warn + 0.25 > reaction

func _ready():
	print(can_dodge(0.2, 0.5))
	print(can_dodge(0.4, 0.5))`,
        ['false\ntrue', 'true\ntrue', 'false\nfalse'],
        `0.45 tepkiye yetmiyor, 0.65 yetiyor.`,
      ],
      h: [
        `var time = 0.0

func warn(delta):
	time = delta
	return time >= 0.5

func _ready():
	var done = false
	for i in 6:
		done = warn(0.1)
	print(done)`,
        4,
        '\ttime += delta',
        'true',
        `Süre birikmeli. [[=]] ile her seferinde baştan başlıyor.`,
      ],
      k: [
        '`enemy_action(time, warn)`: `time`, `warn` süresinden küçükse `"warn"`, değilse `"lunge"` döndür.',
        `func enemy_action(time, warn):
	return ""`,
        `func enemy_action(time, warn):
	if time < warn:
		return "warn"
	return "lunge"`,
        [
          ['enemy_action(0.2, 0.5)', '"warn"'],
          ['enemy_action(0.5, 0.5)', '"lunge"'],
          ['enemy_action(1.0, 0.5)', '"lunge"'],
        ],
      ],
    },
  });

  /* ================= 2) AYNI DÜŞMAN, BAŞKA YER ================= */
  const A0 = O.cer(`
..............
..............
..............
..............
..............
..............
.P......E...X.
##############
##############`),
    A1 = O.cer(`
..............
..............
..............
....#######...
..............
..............
.P......E...X.
##############
##############`),
    A2 = O.cer(`
..............
..............
..............
..............
..............
........===...
.P......E...X.
##############
##############`);
  const SRC = () => {
    const s = {};
    for (const id of ['zipla', 'dusman']) s[id] = root.LESSONS.find(l => l.id === id).cozum;
    return s;
  };
  const odaBak = T => {
    const q = root.ODA.odalar(T.src)[0];
    if (!q) hata('Kodda LEVEL yok. Yardım\'daki "Baştan" ile ilk haline dönebilirsin.');
    if (!q[1]) hata('LEVEL bozulmuş: 11 satır, her satırda 16 karakter olmalı, kenarları # olmalı.');
    return q[1];
  };
  const say = (rows, c) => rows.join('').split(c).length - 1,
    bot = T => root.ODA.oynat(odaBak(T), SRC());
  const TEK = [
    'Odada tek slime var, başka tehlike yok',
    T => {
      const r = odaBak(T);
      return say(r, 'E') !== 1
        ? 'Odada ' + say(r, 'E') + ' slime var.'
        : say(r, '^')
          ? 'Bu derste diken yok. Zorluğu odanın şekli versin.'
          : true;
    },
  ];
  const KOR = [
    "Slime'a aldırmadan koşan vuruluyor",
    T => (bot(T).kor ? true : 'Slime yolun üstünde değil, hiç bakmadan koşan bile geçiyor.'),
  ];
  O.ODA('aynidusman', 'Aynı düşman, başka yer', {
    ch: 'd',
    bot: true,
    src: SRC,
    parca: 'blok zemin duvar platform bas cikis sil',
    k: `Bir düşmanın ne kadar zor olduğu, durduğu yere de bağlıdır. Bu derste slime'ın kodu hiç değişmeyecek, sadece odayı değiştireceksin. Kod, "Enemy AI" dersindeki kodun aynısı.

Sen odayı kurarken 24 bot da oynuyor. Hepsi sağa koşuyor, önüne duvar, boşluk ya da slime gelince zıplıyor. Bazısı erken zıplıyor, bazısı geç. Bazısı tuşa kısa basıyor, bazısı uzun.

Kaç botun geçtiği, odanın ne kadar hata affettiğini gösterir. Eğlenceli olup olmadığını ise kendin oynayarak anlarsın.`,
    b: O.yaz([A0]),
    adim: [
      {
        b: 'Zorlaştır',
        g: `Bu odada 24 bottan 20'si geçiyor. Slime'ın koduna dokunma, sadece blok ve platform koyarak **aynı slime'ı zorlaştır**!

- En çok 12 bot geçsin.
- Ama en az 4 bot geçebilsin.`,
        i: [
          "Botlar slime'dan nasıl kaçıyor? Bunu ne zorlaştırır?",
          'Tavan alçak olunca zıplama yarıda kesilir.',
          "Zıplamayı kısaltan bloklar slime'ın üstünde olsun. Ne kadar alçak koyarsan o kadar zorlaşır ama birkaç bot yine geçebilmeli.",
        ],
        z: O.yaz([A1]),
        t: [
          TEK,
          [
            'En çok 12 bot geçiyor',
            T => {
              const r = bot(T);
              return r.gecen <= 12 ? true : r.gecen + ' bot geçti.';
            },
          ],
          [
            'En az 4 bot geçiyor',
            T => {
              const r = bot(T);
              return r.gecen >= 4
                ? true
                : r.gecen
                  ? 'Sadece ' + r.gecen + ' bot geçti.'
                  : r.takilan > 12
                    ? 'Botlar çıkışa varamadı, yol kapalı olabilir.'
                    : 'Hiçbir bot geçemedi.';
            },
          ],
          [
            'Botları slime zorluyor, duvar değil',
            T => {
              const r = bot(T);
              return r.takilan <= 4
                ? true
                : r.takilan + " bot slime'a varmadan yolda takıldı. Slime'ı zorlaştır, yolu kapatma.";
            },
          ],
          KOR,
        ],
      },
      {
        b: 'Kolaylaştır',
        g: `Şimdi tersini yap. Slime aynı, kodu aynı ama oda **oyuncuya yardım etsin**.

- En az 23 bot geçsin.
- Slime yine yolun üstünde olsun. Hiç bakmadan koşan vurulsun.`,
        i: [
          'Tavanı kaldırmak yetmez, boş odada 20 bot geçiyordu. Oyuncuya başka ne verebilirsin?',
          'Slime yüksekteki oyuncuya ulaşamaz.',
          "Slime'ın üstünden geçen bir yol yap. Hiç bakmadan koşan yine yerden gitsin.",
        ],
        z: O.yaz([A2]),
        t: [
          TEK,
          [
            'En az 23 bot geçiyor',
            T => {
              const r = bot(T);
              return r.gecen >= 23
                ? true
                : r.gecen +
                    ' bot geçti, ' +
                    r.vurulan +
                    ' bot vuruldu' +
                    (r.takilan ? ', ' + r.takilan + ' bot yolda takıldı' : '') +
                    '.';
            },
          ],
          KOR,
        ],
      },
    ],
    oyun: "Resident Evil 4'te aynı köylüler dar bir evde çok korkutucu, geniş meydanda daha kolaydır.",
    fikir: `Slime'ın kodunu hiç değiştirmedin. Ama ilk odanı en çok 12 bot geçti, ikincisini en az 23. Zorluk, **düşman ile yer** birlikte ortaya çıkıyor.

Yeni bir düşman yazmadan önce elindekini üç yere koyup dene: dar, açık ve yüksek. Her birinde başka türlü oynanır.`,
    kaynak: [K_KARSI, K_SWINK],
    q: {
      c: [
        `func headroom(ceiling_y, floor_y):
	return floor_y - ceiling_y - 1

func _ready():
	print(headroom(4, 8))
	print(headroom(5, 8))`,
        ['3\n2', '4\n3', '12\n13'],
        `Tavanla zemin arasındaki boş kare sayısı. Tavan bir kare inince zıplayacak yer azalır.`,
      ],
      h: [
        `func pass_rate(passed, total):
	return total * 100 / passed

func _ready():
	print(pass_rate(12, 24))`,
        2,
        '\treturn passed * 100 / total',
        '50',
        `Geçenler toplama bölünmeli. Ters bölünce yüzde 200 çıkıyor.`,
      ],
      k: [
        '`difficulty(passed, total)`: geçenler toplamın yarısından azsa `"hard"`, değilse `"easy"` döndür.',
        `func difficulty(passed, total):
	return ""`,
        `func difficulty(passed, total):
	if passed * 2 < total:
		return "hard"
	return "easy"`,
        [
          ['difficulty(5, 24)', '"hard"'],
          ['difficulty(12, 24)', '"easy"'],
          ['difficulty(20, 24)', '"easy"'],
        ],
      ],
    },
  });

  /* ================= 3) TEKRAR DENE ================= */
  const TUZAK = [
      [10, 11],
      [15, 16],
      [44, 45],
      [49, 51],
      [76, 78],
      [83, 84],
      [106, 107],
      [111, 113],
    ],
    GRUP = [10, 44, 76, 106].map(x => x * 32);
  const UZUN = LV(122, 11, a => {
    a.s(3, 9, 'P');
    for (const [x, y] of TUZAK) a.h(x, y, 9, '^');
    a.s(118, 9, 'X');
  });
  const tekrarKod = (n, l) => `extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0

const START_X = 112.0
const CHECKPOINTS_ON = 1
const CHECKPOINTS = [${l}]

var farthest = START_X

func respawn_x() -> float:
${n ? '\tvar x = START_X\n\tif CHECKPOINTS_ON == 1:\n\t\tfor c in CHECKPOINTS:\n\t\t\tif c <= farthest:\n\t\t\t\tx = max(x, c)\n\treturn x' : '\treturn START_X'}

func take_damage(_source: Vector2):
	position = Vector2(respawn_x(), 304)
	velocity = Vector2.ZERO

func _physics_process(delta):
	farthest = max(farthest, position.x)
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()
`;
  const T0 = '800.0, 1700.0, 2900.0',
    T1 = '1240.0, 2270.0, 3230.0';
  const dogus = (T, x, src) => {
    const s = new GD.Sim(src || T.src, { level: UZUN });
    if (!s.hasFn('respawn_x') || !s.has('farthest')) hata('respawn_x fonksiyonu ve farthest değişkeni duruyor olmalı.');
    s.set('farthest', new GD.F(x));
    const r = s.call('respawn_x', []);
    if (typeof r !== 'number' && !(r instanceof GD.F)) hata('respawn_x bir sayı döndürmeli.');
    return N(r);
  };
  const cps = T => {
    const s = new GD.Sim(T.src, { level: UZUN }),
      c = s.has('CHECKPOINTS') ? s.get('CHECKPOINTS') : null;
    if (!Array.isArray(c)) hata('CHECKPOINTS bir liste olmalı.');
    return c.map(N);
  };
  root.TASARIM('tekrar', 'Tekrar dene', {
    ch: 'd',
    k: `**Checkpoint**, oyuncunun ölünce yeniden başladığı yerdir. Doğru yere koyarsan oyuncu takıldığı yeri hemen bir daha dener.

Bu derste şunlar hazır:

- [[farthest]]: karakterin şimdiye kadar gittiği en uzak yer. Bir checkpoint'i geçip geçmediğini bununla anlarsın.
- [[CHECKPOINTS]]: bayrakların yatay yerleri, piksel olarak. Bir kare 32 piksel.

Dikenler dört grupta. Grupların başladığı yerler: 320, 1408, 2432, 3392.`,
    b: tekrarKod(0, T0),
    adim: [
      {
        b: 'Checkpoint',
        g: `Dikene değen en başa dönüyor. Bir kez sona kadar gitmeyi dene.

Sonra [[respawn_x()]] fonksiyonunu yaz. **Geçilen** checkpoint'lerin en ilerisini versin. Hiçbiri geçilmediyse ya da [[CHECKPOINTS_ON]] 0 ise [[START_X]] versin.`,
        i: [
          "Bir checkpoint'in geçilip geçilmediğini [[c <= farthest]] söyler.",
          "[[var x = START_X]] ile başla. Listeyi gez, geçilen her checkpoint için [[x]]'i değiştir.",
          '[[if c <= farthest:]] altına [[x = max(x, c)]] yaz. Hepsi [[if CHECKPOINTS_ON == 1:]] içinde olsun.',
        ],
        z: tekrarKod(1, T0),
        t: [
          [
            "Geçilen son checkpoint'ten başlıyor",
            T => {
              const c = cps(T).sort((a, b) => a - b);
              for (const x of c) {
                const r = dogus(T, x + 20);
                if (Math.abs(r - x) > 0.5)
                  return 'Karakter ' + (x + 20) + ' noktasına varmıştı, ' + x + ' yerine ' + r + ' noktasında doğdu.';
              }
              return c.length ? true : 'Listede checkpoint yok.';
            },
          ],
          [
            "Geçilmemiş checkpoint'e ışınlamıyor",
            T => {
              const c = Math.min(...cps(T)),
                r = dogus(T, c - 20);
              return Math.abs(r - 112) < 0.5
                ? true
                : "Karakter ilk checkpoint'e varmadan öldü ama " + r + ' noktasında doğdu.';
            },
          ],
          [
            'Kapalıyken baştan başlıyor',
            T => {
              const r = dogus(T, 3000, root.sabitYaz(T.src, { CHECKPOINTS_ON: 0 }).src);
              return Math.abs(r - 112) < 0.5 ? true : 'CHECKPOINTS_ON 0 iken ' + r + ' noktasında doğdu.';
            },
          ],
        ],
      },
      {
        b: 'Bayrakların yeri',
        g: `Checkpoint'ler var ama yerleri kötü. Ölen oyuncu dikene gelene kadar boş yolda koşuyor.

Listedeki üç sayıyı değiştir:

- Oyuncu en çok **1 saniye** yürüyüp takıldığı yere gelsin.
- Dikenin dibinde doğmasın, en az 0,3 saniyesi olsun.
- En çok üç checkpoint kullan.`,
        i: [
          'İki düğmeyle de oyna. En baştan başlayınca boş yolda ne öğreniyorsun?',
          'Karakter saniyede 220 piksel gidiyor. Bayrak dikenlerden en çok ne kadar geride olabilir?',
          'Her grubun başladığı yerden 150 piksel kadar çıkar. İlk grup başlangıca zaten yakın.',
        ],
        z: tekrarKod(1, T1),
        t: [
          [
            'En çok üç checkpoint var',
            T => {
              const n = cps(T).length;
              return n && n <= 3 ? true : 'Listede ' + n + ' checkpoint var.';
            },
          ],
          [
            'Her grupta tekrar yürüyüşü en çok 1 saniye',
            T => {
              for (let i = 0; i < 4; i++) {
                const s = (GRUP[i] - dogus(T, GRUP[i] - 14)) / 220;
                if (s > 1) return i + 1 + '. grupta ölen oyuncu ' + v1(s) + ' saniye boş yol koşuyor.';
              }
              return true;
            },
          ],
          [
            'Kimse dikenin dibinde doğmuyor',
            T => {
              for (let i = 0; i < 4; i++) {
                const s = (GRUP[i] - dogus(T, GRUP[i] - 14)) / 220;
                if (s < 0.3) return i + 1 + '. grubun hemen dibinde doğuyor, tuşa basmaya vakti yok.';
              }
              for (const c of cps(T))
                if (TUZAK.some(([a, b]) => c > a * 32 - 40 && c < b * 32 + 72))
                  return c + ' noktasındaki checkpoint dikenlerin arasında.';
              return true;
            },
          ],
        ],
      },
    ],
    oyun: "Super Meat Boy'da ölünce hemen yeniden başlarsın. Bölümler çok zordur ama beklemezsin.",
    fikir: `Dikenler aynı kaldı. Sadece ölünce **ne kadarını yeniden oynadığın** değişti. Boş yolu tekrar koşmak oyuncuya bir şey öğretmiyor.

Dikeni zor bırakıp dönüşü kısaltabilirsin. O zaman oyuncu aynı sürede daha çok dener. Uzun bir geri dönüş istiyorsan onu bilerek koy.`,
    kaynak: [K_JUUL],
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      level: UZUN,
      bayrak: 'CHECKPOINTS',
      kiyas: { etiket: ['Hep baştan', 'Checkpoint'], sabit: { CHECKPOINTS_ON: 0 }, gorsel: false },
    },
    q: {
      c: [
        `func _ready():
	var x = 100
	for c in [300, 700, 1200]:
		if c <= 900:
			x = c
	print(x)`,
        ['700', '300', '1200'],
        `900'e kadar gelen oyuncu 300 ve 700'ü geçti. Son geçilen 700.`,
      ],
      h: [
        `func respawn(checkpoints, farthest):
	var x = 0
	for c in checkpoints:
		if c >= farthest:
			x = max(x, c)
	return x

func _ready():
	print(respawn([300, 700, 1200], 900))`,
        4,
        '\t\tif c <= farthest:',
        '700',
        `Karşılaştırma ters. Oyuncu hiç varmadığı 1200'de doğuyordu.`,
      ],
      k: [
        '`walk_back(death_x, checkpoint_x, speed)`: ölen oyuncunun aynı yere dönmesi kaç saniye sürer?',
        `func walk_back(death_x, checkpoint_x, speed):
	return 0.0`,
        `func walk_back(death_x, checkpoint_x, speed):
	return (death_x - checkpoint_x) / speed`,
        [
          ['walk_back(900.0, 700.0, 200.0)', '1.0'],
          ['walk_back(500.0, 100.0, 200.0)', '2.0'],
          ['walk_back(300.0, 300.0, 200.0)', '0.0'],
        ],
      ],
    },
  });

  /* ================= 4) ÜÇ AĞIRLIK ================= */
  const AG0 = { SPEED: 230, ACCELERATION: 1800, HEIGHT: 100, DURATION: 0.38, FALL_MULTIPLIER: 1 };
  const agirKod = m => {
    const f = k => {
      const v = m[k];
      return Number.isInteger(v) ? v + '.0' : String(v);
    };
    return `extends CharacterBody2D

const SPEED = ${f('SPEED')}
const ACCELERATION = ${f('ACCELERATION')}
const HEIGHT = ${f('HEIGHT')}
const DURATION = ${f('DURATION')}
const FALL_MULTIPLIER = ${f('FALL_MULTIPLIER')}

const GRAVITY = 2.0 * HEIGHT / (DURATION * DURATION)
const JUMP_VELOCITY = -2.0 * HEIGHT / DURATION

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)
	if not is_on_floor():
		velocity.y += GRAVITY * delta * (FALL_MULTIPLIER if velocity.y > 0 else 1.0)
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()
`;
  };
  const GENIS = LV(60, 24),
    GY = 22 * 32 + 16;
  /* { hizlan: tam hıza varma süresi, hiz, dur: durma süresi, h: yükseklik, cik, in: çıkış ve iniş süresi, hava } */
  function tart(src) {
    const s = new GD.Sim(src, { level: GENIS, x: 300, y: GY }),
      r = {};
    s.run(0.05, []);
    let n = 0;
    const vs = [];
    for (; n < 150; n++) {
      s.step(['ui_right']);
      vs.push(s.body.vel.x);
    }
    r.hiz = Math.max(...vs);
    /* çok hızlı karakter duvara varır, son kareye bakılmaz */ if (r.hiz < 20) hata('Karakter yürümüyor.');
    r.hizlan = (vs.findIndex(v => v >= r.hiz * 0.95) + 1) / 60;
    const q = new GD.Sim(src, { level: GENIS, x: 300, y: GY });
    q.run(0.05, []);
    for (n = 0; n < 150 && q.body.vel.x < r.hiz * 0.95; n++) q.step(['ui_right']);
    for (n = 0; n < 240 && q.body.vel.x > 1; n++) q.step([]);
    r.dur = n / 60;
    const z = new GD.Sim(src, { level: GENIS, x: 300, y: GY });
    z.run(0.05, []);
    const y0 = z.body.pos.y;
    let ust = y0,
      tepe = 0;
    for (n = 1; n < 400; n++) {
      z.step(['jump']);
      if (z.body.pos.y < ust - 1e-6) {
        ust = z.body.pos.y;
        tepe = n;
      }
      if (n > 2 && z.body.floor) break;
    }
    if (!tepe) hata('Karakter zıplamıyor.');
    r.h = y0 - ust;
    r.cik = tepe / 60;
    r.in = (n - tepe) / 60;
    r.hava = n / 60;
    return r;
  }
  const olcum = (ad, f) => [ad, T => f(tart(T.src))];
  const SAV = Object.assign({}, AG0, { SPEED: 170, ACCELERATION: 400, HEIGHT: 64, DURATION: 0.32, FALL_MULTIPLIER: 3 }),
    SUI = Object.assign({}, AG0, { SPEED: 330, ACCELERATION: 6000, HEIGHT: 110, DURATION: 0.28, FALL_MULTIPLIER: 1.4 }),
    UZA = Object.assign({}, AG0, { SPEED: 150, ACCELERATION: 500, HEIGHT: 150, DURATION: 0.75, FALL_MULTIPLIER: 1 });
  root.TASARIM('agirlik', 'Üç ağırlık', {
    ch: 'h',
    k: `**Ağırlık hissi**, karakterin ne kadar çabuk hızlandığından, durduğundan ve düştüğünden gelir. Bu derste beş sayıyı değiştireceksin:

- [[SPEED]]: en yüksek hız.
- [[ACCELERATION]]: o hıza ne kadar çabuk varıyor ve ne kadar çabuk duruyor?
- [[HEIGHT]]: kaç piksel zıplıyor? Bir kare 32 piksel.
- [[DURATION]]: tepeye kaç saniyede varıyor?
- [[FALL_MULTIPLIER]]: inerken yerçekimi kaç katına çıkıyor?

"Eski" düğmesi dersin başındaki karakteri açar. Aynı parkuru bir onunla, bir seninkiyle koş.`,
    b: agirKod(AG0),
    adim: [
      {
        b: 'Ağır savaşçı',
        g: `Görüntü aynı kalacak, sadece beş sayıyı değiştireceksin. İlk karakter zırhlı bir savaşçı.

- Hızı 100 ile 400 arasında olsun, o hıza 0,2 ile 1 saniye arasında varsın.
- 40 ile 130 piksel arasında zıplasın ama havada en çok 0,8 saniye kalsın.
- Çıktığından en az 1,4 kat hızlı insin.`,
        i: [
          'Ağır biri nasıl hareket eder? Geç hızlanır, geç durur, hızlı iner.',
          'Geç hızlanması için [[ACCELERATION]], hızlı inmesi için [[FALL_MULTIPLIER]] değerini değiştir.',
          'Tek bir sayıyı değiştir ve oyna. İstediğin his gelince öbürüne geç. Ağır biri yavaş koşar ve alçak zıplar.',
        ],
        z: agirKod(SAV),
        t: [
          olcum('Ağır kalkıyor', r =>
            r.hiz < 99
              ? 'En yüksek hızı ' + Math.round(r.hiz) + '. Bu hızla parkur bitmez.'
              : r.hiz > 401
                ? 'En yüksek hızı ' + Math.round(r.hiz) + '. Zırhlı biri bu kadar hızlı koşmaz.'
                : r.hizlan < 0.195
                  ? 'Tam hıza ' + v2(r.hizlan) + ' saniyede varıyor.'
                  : r.hizlan > 1.02
                    ? 'Tam hıza ' + v2(r.hizlan) + ' saniyede varıyor. Bu kadar yavaş olunca bozuk gibi hissettirir.'
                    : true,
          ),
          olcum('Havada az kalıyor', r =>
            r.h < 38
              ? 'Zıplaması ' + Math.round(r.h) + ' piksel, engelleri aşamaz.'
              : r.h > 132
                ? 'Zıplaması ' + Math.round(r.h) + ' piksel. Zırhlı biri bu kadar yükselmez.'
                : r.hava <= 0.82
                  ? true
                  : 'Havada ' + v2(r.hava) + ' saniye kalıyor, balon gibi süzülüyor.',
          ),
          olcum('Küt diye iniyor', r =>
            r.cik >= r.in * 1.4 ? true : 'Çıkışı ' + v2(r.cik) + ', inişi ' + v2(r.in) + ' saniye.',
          ),
        ],
      },
      {
        b: 'Çevik suikastçı',
        g: `Kod aynı ama bu sefer bir suikastçı yapıyorsun:

- Hızı 290 ile 600 arasında olsun, o hıza 0,1 saniyede varsın.
- 90 ile 260 piksel arasında zıplasın.
- Havada en çok 0,6 saniye kalsın.`,
        i: [
          'Savaşçıda yaptıklarının tersini düşün.',
          'Yükseğe kısa sürede çıkması için [[HEIGHT]] büyük, [[DURATION]] küçük olmalı.',
          '[[SPEED]] tek başına yetmez. Tuşa basınca hemen hızlansın istiyorsan [[ACCELERATION]] de büyük olmalı.',
        ],
        z: agirKod(SUI),
        t: [
          olcum('Hızlı koşuyor', r =>
            r.hiz >= 289 && r.hiz <= 601
              ? true
              : 'En yüksek hızı ' + Math.round(r.hiz) + '.' + (r.hiz > 601 ? ' Oyuncu bu hızda duramaz.' : ''),
          ),
          olcum('Anında hızlanıyor', r =>
            r.hizlan <= 0.105 ? true : 'Tam hıza ' + v2(r.hizlan) + ' saniyede varıyor.',
          ),
          olcum('Yükseğe zıplıyor', r =>
            r.h >= 88 && r.h <= 264
              ? true
              : 'Zıplaması ' + Math.round(r.h) + ' piksel.' + (r.h > 264 ? ' Ekrandan çıkıyor.' : ''),
          ),
          olcum('Çabuk iniyor', r => (r.hava <= 0.62 ? true : 'Havada ' + v2(r.hava) + ' saniye kalıyor.')),
        ],
      },
      {
        b: 'Uzay kâşifi',
        g: `Son karakter Ay'da yürüyen bir kâşif:

- Havada 1,3 ile 2,5 saniye arasında kalsın.
- 130 ile 260 piksel arasında yükselsin.
- İnişi çıkışından hızlı olmasın.
- Durması 0,2 ile 1,5 saniye arasında sürsün.`,
        i: [
          "Ay'da yerçekimi az, her şey daha yavaş ve uzun sürer.",
          'Havada kalma süresini en çok [[DURATION]] belirler. [[FALL_MULTIPLIER]] 1 olunca iniş ile çıkış aynı sürer.',
          'Hem yüksek zıplasın hem havada uzun kalsın. Yürürken de yavaş hızlansın.',
        ],
        z: agirKod(UZA),
        t: [
          olcum('Havada uzun kalıyor', r =>
            r.hava >= 1.28 && r.hava <= 2.53
              ? true
              : 'Havada ' + v2(r.hava) + ' saniye kalıyor.' + (r.hava > 2.53 ? ' Oyuncu inişi beklerken sıkılır.' : ''),
          ),
          olcum('Yükseğe çıkıyor', r =>
            r.h >= 128 && r.h <= 264
              ? true
              : 'Zıplaması ' + Math.round(r.h) + ' piksel.' + (r.h > 264 ? ' Ekrandan çıkıyor.' : ''),
          ),
          olcum('Süzülerek iniyor', r =>
            r.in >= r.cik * 0.93 ? true : 'Çıkışı ' + v2(r.cik) + ', inişi ' + v2(r.in) + ' saniye.',
          ),
          olcum('Kayarak duruyor', r => (r.dur >= 0.195 && r.dur <= 1.52 ? true : v2(r.dur) + ' saniyede duruyor.')),
        ],
      },
    ],
    oyun: "Overwatch'ta Reinhardt ile Tracer aynı tuşlarla yürür ama biri çok ağır, öbürü çok hafiftir.",
    fikir: `Üç karakterin görüntüsü de kodu da aynı. Aralarındaki farkı sadece **süreler** yaptı: ne kadar geç hızlanıyor, ne kadar geç duruyor, ne kadar sürede iniyor?

Karakterini yaparken önce onu bir cümleyle anlat, mesela "zırhlı ve inatçı biri". Sonra sayıları bu cümleye göre seç.`,
    kaynak: [K_SWINK],
    vis: {
      kind: 'stage',
      buttons: ['ui_left', 'ui_right', 'jump'],
      sade: true,
      olcum: true,
      level: LV(44, 11, a => {
        a.s(3, 9, 'P');
        [8, 15, 23, 31].forEach((x, i) => a.h(x, x + 2, i % 2 ? 9 : 8, i % 2 ? '#' : '='));
        [9, 16, 24, 32, 37].forEach((x, i) => a.s(x, i % 2 || i === 4 ? 7 : 6, 'C'));
        a.s(41, 9, 'X');
      }),
      kiyas: { etiket: ['Eski', 'Seninki'], sabit: AG0, gorsel: false },
      ayar: [
        { ad: 'SPEED', etiket: 'Hız', min: 100, max: 400, adim: 10 },
        { ad: 'ACCELERATION', etiket: 'Hızlanma', min: 200, max: 8000, adim: 100 },
        { ad: 'HEIGHT', etiket: 'Zıplama yüksekliği', min: 40, max: 180, adim: 2, birim: 'px' },
        { ad: 'DURATION', etiket: 'Tepeye varma', min: 0.2, max: 1, adim: 0.01, birim: 'sn' },
        { ad: 'FALL_MULTIPLIER', etiket: 'İniş çarpanı', min: 0.6, max: 4, adim: 0.1 },
      ],
    },
    q: {
      c: [
        `func time_to_speed(speed, acceleration):
	return speed / acceleration

func _ready():
	print(time_to_speed(200.0, 400.0))
	print(time_to_speed(300.0, 3000.0))`,
        ['0.5\n0.1', '2.0\n10.0', '0.1\n0.5'],
        `Hız ivmeye bölünür. İlk karakter ağır, ikincisi çevik.`,
      ],
      h: [
        `func gravity(height, duration):
	return 2.0 * height / duration

func _ready():
	print(gravity(100.0, 0.5))`,
        2,
        '\treturn 2.0 * height / (duration * duration)',
        '800.0',
        `Yerçekiminde sürenin karesi var. Karesi unutulursa zıplama tutmaz.`,
      ],
      k: [
        '`feels_heavy(speed_up_time, fall_multiplier)`: hızlanma en az 0.3 saniyeyse ve iniş çarpanı 1.5 ya da fazlaysa `true` döndür.',
        `func feels_heavy(speed_up_time, fall_multiplier):
	return false`,
        `func feels_heavy(speed_up_time, fall_multiplier):
	return speed_up_time >= 0.3 and fall_multiplier >= 1.5`,
        [
          ['feels_heavy(0.4, 2.0)', 'true'],
          ['feels_heavy(0.1, 2.0)', 'false'],
          ['feels_heavy(0.4, 1.0)', 'false'],
        ],
      ],
    },
  });
  for (const id of ['aynidusman', 'agirlik'])
    root.LESSONS.find(l => l.id === id).ayri = true; /* hedefler birbirine zıt, her adım tek başına sınanır */
  root.DUSMANDERS = { karsilas, tart, UZUN, tekrarKod, uyariKod, agirKod, SRC };
})(typeof window !== 'undefined' ? window : globalThis);
