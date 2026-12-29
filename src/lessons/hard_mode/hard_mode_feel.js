/* hard_mode_feel.js — Düşman ve kamera, Game feel bölümlerinin zor hâlleri (hard_mode.js'teki ZOR ile). */
(function (root) {
  'use strict';
  const { ZOR, D, ODA, yerde, havada, sf, N } = root.ZORYAZ;
  const GD = root.GD,
    V = (x, y) => new GD.V2(x, y),
    F = x => new GD.F(x),
    vir = (x, n) => x.toFixed(n == null ? 2 : n).replace('.', ',');
  const vek = (s, ad) => {
    const v = s.has(ad) ? s.get(ad) : null;
    if (!(v instanceof GD.V2)) throw new GD.GDError(ad + ' bir Vector2 olmalı.');
    return v;
  };
  const say = (s, ad) => {
    if (!s.has(ad)) throw new GD.GDError('Kodda "' + ad + '" yok.');
    return N(s.get(ad));
  };
  const R = (label, run, eq) => [label, { run, eq }];

  /* ================= DÜŞMAN VE KAMERA ================= */
  const VUR = 'change_state(State.ATTACK)\nparry()\n',
    AD = 'State.keys()[state]';
  ZOR('durum', {
    ad: 'Savuşturma',
    g: `Oyuncu artık kılıcı savuşturabiliyor. Savuşturulan muhafız sersemleyecek.

- [[State]] listesine [[STUNNED]] ekle. Oyuncu savuşturunca oyun senin [[parry()]] fonksiyonunu çağırır.
- Savuşturma sadece [[ATTACK]] durumunda işe yarasın. O zaman muhafız [[STUNNED]] durumuna geçsin.
- Muhafız **1 saniye** sersem kalsın. Bu sürede oyuncu ne yaparsa yapsın durumu değişmesin. Ölümcül hasar yine öldürsün.
- Süre dolunca oyuncu 300'den yakındaysa kovalasın, değilse devriyeye dönsün.
- Oyuncu muhafızı sonsuza kadar sersem tutamasın. **İki** sersemlemeden sonra savuşturma işe yaramasın. Muhafız devriyeye dönünce bu sayı sıfırlansın.`,
    i: [
      'Sersem kalma süresini ölçmek için yeni bir sayaca gerek yok. Saldırının süresini ne tutuyor?',
      'Kaç kez sersemlediğini ayrı bir değişkende say. Bütün geçişler tek bir fonksiyondan geçiyor, sıfırlama için iyi bir yer.',
      'Muhafız devriyeye iki farklı durumdan dönebilir. Sayı ikisinde de sıfırlanıyor mu?',
    ],
    z: `
extends Node

enum State { PATROL, CHASE, ATTACK, DEAD, STUNNED }

const STUN_TIME = 1.0
const MAX_STUNS = 2

var state := State.PATROL
var journal: Array[String] = []
var counter := 0.0
var stuns := 0

func change_state(new_state: State) -> void:
	if new_state == state or state == State.DEAD:
		return
	journal.append("exit:" + State.keys()[state])
	state = new_state
	journal.append("enter:" + State.keys()[state])
	counter = 0.0
	if state == State.PATROL:
		stuns = 0

func update(distance: float, delta: float) -> void:
	counter += delta
	match state:
		State.PATROL:
			if distance < 200:
				change_state(State.CHASE)
		State.CHASE:
			if distance < 40:
				change_state(State.ATTACK)
			elif distance > 300:
				change_state(State.PATROL)
		State.ATTACK:
			if distance >= 40 and counter >= 0.5:
				change_state(State.CHASE)
		State.STUNNED:
			if counter >= STUN_TIME:
				change_state(State.CHASE if distance < 300 else State.PATROL)

func parry() -> void:
	if state == State.ATTACK and stuns < MAX_STUNS:
		stuns += 1
		change_state(State.STUNNED)

func damage(lethal: bool) -> void:
	if lethal:
		change_state(State.DEAD)`,
    t: [
      R(
        'Saldırırken savuşturulunca sersemler',
        VUR + 'return [' + AD + ', journal.slice(-2)]',
        '["STUNNED", ["exit:ATTACK", "enter:STUNNED"]]',
      ),
      R('Kovalarken savuşturma işe yaramaz', 'change_state(State.CHASE)\nparry()\nreturn ' + AD, '"CHASE"'),
      R(
        '1 saniye dolmadan durum değişmez',
        VUR + 'update(10.0, 0.4)\nvar a = ' + AD + '\nupdate(900.0, 0.4)\nreturn [a, ' + AD + ']',
        '["STUNNED", "STUNNED"]',
      ),
      R(
        'Süre dolunca yakındaki oyuncuyu kovalar',
        VUR + 'update(10.0, 0.6)\nupdate(10.0, 0.6)\nreturn ' + AD,
        '"CHASE"',
      ),
      R('250 uzaktaki oyuncuyu da kovalar', VUR + 'update(250.0, 0.6)\nupdate(250.0, 0.6)\nreturn ' + AD, '"CHASE"'),
      R(
        'Süre dolunca oyuncu uzaktaysa devriyeye döner',
        VUR + 'update(500.0, 0.6)\nupdate(500.0, 0.6)\nreturn ' + AD,
        '"PATROL"',
      ),
      R('Sersemken ölebilir', VUR + 'damage(true)\nupdate(10.0, 1.2)\nreturn ' + AD, '"DEAD"'),
      R(
        'Üçüncü savuşturma işe yaramaz',
        'var g = []\nfor i in 3:\n\tchange_state(State.ATTACK)\n\tparry()\n\tg.append(' +
          AD +
          ')\n\tupdate(10.0, 1.2)\nreturn g',
        '["STUNNED", "STUNNED", "ATTACK"]',
      ),
      R(
        'Kovalarken kaçırınca hak geri gelir',
        'for i in 2:\n\tchange_state(State.ATTACK)\n\tparry()\n\tupdate(10.0, 1.2)\nupdate(500.0, 0.1)\nupdate(100.0, 0.1)\nupdate(10.0, 0.1)\nparry()\nreturn ' +
          AD,
        '"STUNNED"',
      ),
      R(
        'Sersemlikten devriyeye dönünce de hak geri gelir',
        'for i in 2:\n\tchange_state(State.ATTACK)\n\tparry()\n\tupdate(500.0, 1.2)\n' + VUR + 'return ' + AD,
        '"STUNNED"',
      ),
    ],
    oyun: "Sekiro'da kılıcı tam zamanında karşılarsan düşmanın duruşu bozulur. Birçok oyun aynı düşmanı üst üste sersemletmeyi sınırlar, yoksa bütün dövüş tek hareketle biter.",
  });

  const DUS = (x, bas, durum) =>
    `var d = {"position": Vector2(${x}, 300), "velocity": Vector2.ZERO, "state": State.${durum}, "start": Vector2(${bas}, 300), "time": 5.0, "direction": 1}\n`;
  /* n kare boyunca düşmanı yürütür, oyuncu yerinde durur */
  const YUR = (n, x, y) =>
    `for i in ${n}:\n\tupdate_enemy(d, Vector2(${x}, ${y || 300}), 0.02)\n\td["position"] += d["velocity"] * 0.02\n`;
  /* düşman 200'de, oyuncu 350'de görülür, sonra üst kata çıkıp kaybolur */
  const KAYIP = DUS(200, 100, 'PATROL') + YUR(3, 350);
  ZOR('dusman', {
    ad: 'Son gördüğü yer',
    g: `Düşman seni gözden kaybedince hemen evine dönüyor. Bir köşeyi dönmek ondan kurtulmaya yetiyor. Artık seni arasın.

- [[State]] listesine [[SEARCH]] ekle. Kovalarken seni kaybeden düşman bu duruma geçsin.
- Seni **son gördüğü yere** [[CHASE_SPEED]] hızıyla koşsun. O yere yatayda 4 px'ten yakına gelince dursun.
- Orada **1 saniye** beklesin, sonra [[RETURN]] durumuna geçsin. Süre oraya varınca başlasın.
- Ararken ya da beklerken seni görürse yeniden kovalasın.

[[d]] sözlüğüne kendi anahtarlarını ekleyebilirsin. Her düşmanın kendi sözlüğü var.`,
    i: [
      'Düşman seni kaybettiği karede nerede olduğunu artık bilmiyor. Bu bilgiyi ne zaman yazmalı?',
      'Aramak iki parça: önce koşmak, sonra beklemek. Hangisinde olduğunu o yere uzaklığından anlarsın.',
      'Süreyi [[d["time"]]] tutuyor. Koşarken de artarsa düşman ne zaman vazgeçer?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0

const PATROL_DISTANCE = 96.0
const PATROL_SPEED = 60.0
const SIGHT_RANGE = 160.0
const LOSE_RANGE = 220.0
const CHASE_SPEED = 130.0
const ATTACK_RANGE = 28.0
const ATTACK_TIME = 0.6
const RETURN_SPEED = 80.0
const SEARCH_TIME = 1.0

enum State { PATROL, CHASE, ATTACK, RETURN, SEARCH }

func update_enemy(d: Dictionary, player: Vector2, delta: float):
	var difference = player - d["position"]
	var can_see = abs(difference.x) < SIGHT_RANGE and abs(difference.y) < 48
	var is_lost = abs(difference.x) > LOSE_RANGE or abs(difference.y) >= 48
	if not is_lost:
		d["last_seen"] = player.x
	match d["state"]:
		State.PATROL:
			if can_see:
				d["state"] = State.CHASE
			else:
				if d["position"].x > d["start"].x + PATROL_DISTANCE:
					d["direction"] = -1
				elif d["position"].x < d["start"].x - PATROL_DISTANCE:
					d["direction"] = 1
				d["velocity"] = Vector2(d["direction"] * PATROL_SPEED, 0)
		State.CHASE:
			if is_lost:
				d["state"] = State.SEARCH
				d["time"] = 0.0
			elif abs(difference.x) < ATTACK_RANGE:
				d["state"] = State.ATTACK
				d["time"] = 0.0
				d["velocity"] = Vector2.ZERO
			else:
				d["velocity"] = Vector2(sign(difference.x) * CHASE_SPEED, 0)
		State.SEARCH:
			search(d, can_see, delta)
		State.ATTACK:
			d["velocity"] = Vector2.ZERO
			d["time"] += delta
			if d["time"] >= ATTACK_TIME:
				d["state"] = State.CHASE
		State.RETURN:
			if can_see:
				d["state"] = State.CHASE
			elif abs(d["position"].x - d["start"].x) < 4:
				d["state"] = State.PATROL
				d["velocity"] = Vector2.ZERO
			else:
				d["velocity"] = Vector2(sign(d["start"].x - d["position"].x) * RETURN_SPEED, 0)

func search(d: Dictionary, can_see: bool, delta: float):
	var distance = d["last_seen"] - d["position"].x
	if can_see:
		d["state"] = State.CHASE
	elif abs(distance) >= 4:
		d["velocity"] = Vector2(sign(distance) * CHASE_SPEED, 0)
	else:
		d["velocity"] = Vector2.ZERO
		d["time"] += delta
		if d["time"] >= SEARCH_TIME:
			d["state"] = State.RETURN

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()`,
    eski: l => !/Oyuncu kaçınca başlangıca döner/.test(l),
    t: [
      R(
        'Seni kaybedince aramaya başlar',
        KAYIP + YUR(3, 350, 100) + 'return [d["state"] == State.SEARCH, d["velocity"]]',
        '[true, Vector2(130, 0)]',
      ),
      R(
        'Son gördüğü yere gider, orada durur',
        KAYIP + YUR(75, 900, 100) + 'return [abs(d["position"].x - 350) < 5, d["velocity"]]',
        '[true, Vector2.ZERO]',
      ),
      R(
        'Sol tarafta kaybedince sola gider',
        DUS(500, 600, 'PATROL') + YUR(3, 380) + YUR(75, 900, 100) + 'return abs(d["position"].x - 380) < 5',
        'true',
      ),
      R(
        'Vardıktan sonra 1 saniye bekler',
        KAYIP +
          YUR(100, 350, 100) +
          'var a = d["state"] == State.SEARCH\n' +
          YUR(30, 350, 100) +
          'return [a, d["state"] == State.RETURN]',
        '[true, true]',
      ),
      R(
        'Ararken görürse yeniden kovalar',
        KAYIP + YUR(10, 350, 100) + YUR(1, 300) + 'return d["state"] == State.CHASE',
        'true',
      ),
      R(
        'İkinci aramada da baştan bekler',
        KAYIP + YUR(95, 350, 100) + YUR(2, 450) + YUR(80, 450, 100) + 'return d["state"] == State.SEARCH',
        'true',
      ),
      R(
        'Aramadan sonra evine varır',
        KAYIP + YUR(360, 350, 100) + 'return d["state"] == State.PATROL and abs(d["position"].x - 100) < 100',
        'true',
      ),
    ],
    oyun: "Metal Gear Solid'de seni kaybeden nöbetçiler hemen işlerine dönmez. Bir süre seni arar, sonra yerlerine giderler. Oyuncu da saklandığı yerde o sürenin bitmesini bekler.",
  });

  /* oyuncu düşmanın sağında durur. plan: her uyarıdan kaç saniye sonra hangi yöne zıplayacak. sonuç: uyarı ve atılma aralıkları (kare), vurulduğu atılma */
  function cift(src, plan, o) {
    o = Object.assign({ uzak: 145, kare: 150 }, o);
    const s = new GD.Sim(src, { level: UDUZ, x: 700 + o.uzak, y: 304 }),
      d = new GD.GDict(),
      p = V(700, 304),
      r = { uyari: [], hamle: [], yon: [], vurdu: 0 };
    if (!s.hasFn('update_enemy')) throw new GD.GDError('update_enemy fonksiyonu duruyor olmalı.');
    s.run(0.05, []);
    for (const [k, v] of [
      ['position', p],
      ['velocity', V(0, 0)],
      ['state', 0],
      ['start', p],
      ['time', F(0)],
      ['direction', 1],
    ])
      d.set(k, v);
    let isaret = false,
      kosu = false;
    for (let i = 0; i < o.kare; i++) {
      const n = r.uyari.length - 1,
        q = n >= 0 && plan && plan[n],
        basla = q ? r.uyari[n][0] + q[0] * 60 : 0;
      s.step(q && i >= basla && i < basla + 40 ? ['jump', q[1] > 0 ? 'ui_right' : 'ui_left'] : []);
      if (o.git && i === o.git[0]) s.body.pos = V(o.git[1], 304);
      s.call('update_enemy', [d, V(s.body.pos.x, s.body.pos.y), F(1 / 60)]);
      const h = d.get('velocity'),
        k = d.get('position'),
        w = d.get('warning'),
        u = w != null && GD.truthy(w),
        c = Math.abs(h.x) > 100;
      if (u && !isaret) r.uyari.push([i, i]);
      if (u) r.uyari[r.uyari.length - 1][1] = i + 1;
      if (c && (!kosu || Math.sign(h.x) !== r.yon[r.yon.length - 1])) {
        r.hamle.push([i, i]);
        r.yon.push(Math.sign(h.x));
      }
      if (c) r.hamle[r.hamle.length - 1][1] = i + 1;
      if (u && c) r.ust = true;
      isaret = u;
      kosu = c;
      d.set('position', V(k.x + h.x / 60, k.y + h.y / 60));
      if (Math.abs(d.get('position').x - s.body.pos.x) < 24 && Math.abs(k.y - s.body.pos.y) < 28) {
        r.vurdu = Math.max(1, r.hamle.length);
        if (!o.surdur) return r;
      }
    }
    return r;
  }
  const UDUZ = root.MECH_LEVELS.LV(48, 11);
  /* ilk uyarıdan 0,5 saniye sonra zıplayıp kurtulan ama durunca ikincide vurulan oyuncu, ikincide 0,3 ile 0,65 arasında zıplayıp kurtulabiliyor mu? tek kareye bakan bir kaçış sayılmaz, en az üç an yetmeli */
  function kacar(src) {
    let ilk = false;
    for (const y1 of [1, -1]) {
      const q = cift(src, [[0.5, y1]]);
      if (q.vurdu === 1) continue;
      ilk = true;
      if (!q.vurdu) continue;
      for (const y2 of [1, -1]) {
        let n = 0;
        for (let b = 0.3; b < 0.63; b += 0.05)
          if (
            !cift(src, [
              [0.5, y1],
              [b, y2],
            ]).vurdu
          )
            n++;
        if (n >= 3) return 2;
      }
    }
    return ilk ? 1 : 0;
  }
  ZOR('uyari', {
    ad: 'İki kere atılan düşman',
    g: `Oyuncular ilk atılmanın üstünden zıplayıp rahatlıyor. Düşman artık **iki kez** atılsın.

- İlk atılma bitince oyuncu [[LUNGE_RANGE]] içindeyse düşman dinlenmeden, hemen bir daha uyarsın ve yeniden atılsın. Uzaktaysa dinlensin.
- İkinci atılma oyuncunun yeni yerine doğru olsun. Oyuncu arkaya geçtiyse düşman dönsün.
- İkinci uyarı ilkinden en az **0,1 saniye** kısa sürsün. Atılırken ünlem kapalı olsun.
- İkinci atılmadan sonra düşman en az yarım saniye dinlensin. Sonra her şey baştan başlasın.
- İlk uyarıdan 0,5 saniye sonra zıplayan oyuncu ilkinden kurtulsun. Durursa ikincisi onu vursun. İkinci uyarıdan 0,3 ile 0,6 saniye arasında bir anda yeniden zıplarsa ikincisinden de kurtulabilsin.

Hız, menzil ve karakterin sayıları aynı kalsın. İki uyarının süresini sen seç. İlkini yine [[WARN_TIME]] tutsun ve en çok 1,2 saniye sürsün.`,
    i: [
      'Düşman kaçıncı atılmada olduğunu bilmeli. [[d]] sözlüğüne kendi anahtarını ekleyebilirsin.',
      'Atılma bittiğinde iki yol var: bir uyarı daha ya da dinlenme. Karar için hem sayıya hem uzaklığa bak.',
      'İkinci uyarı çok kısaysa kimse kaçamaz. İlk zıplayıştan sonra yere inmek de zaman alıyor. Biraz uzat, sonra ilkini de ona göre ayarla.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0
const MAX_HEALTH = 1

const LUNGE_RANGE = 160.0
const LUNGE_SPEED = 480.0
const WARN_TIME = 0.6
const SECOND_WARN_TIME = 0.4

enum State { WAIT, WARN, LUNGE, REST }

var health = MAX_HEALTH
var invincible = 0.0

func update_enemy(d: Dictionary, player: Vector2, delta: float):
	d["time"] += delta
	var distance = player.x - d["position"].x
	match d["state"]:
		State.WAIT:
			if abs(distance) < LUNGE_RANGE:
				d["lunges"] = 0
				start_warning(d, distance)
		State.WARN:
			var wait = WARN_TIME if d["lunges"] == 0 else SECOND_WARN_TIME
			if d["time"] >= wait:
				d["time"] = 0.0
				d["state"] = State.LUNGE
				d["warning"] = false
		State.LUNGE:
			d["velocity"] = Vector2(d["direction"] * LUNGE_SPEED, 0)
			if d["time"] >= 0.3:
				d["time"] = 0.0
				d["velocity"] = Vector2.ZERO
				d["lunges"] += 1
				if d["lunges"] < 2 and abs(distance) < LUNGE_RANGE:
					start_warning(d, distance)
				else:
					d["state"] = State.REST
		State.REST:
			if d["time"] >= 0.8:
				d["state"] = State.WAIT

func start_warning(d: Dictionary, distance: float):
	d["direction"] = sign(distance)
	d["time"] = 0.0
	d["state"] = State.WARN
	d["warning"] = true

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
	move_and_slide()`,
    /* bu iki test tek atılma bekliyor, yenileri aşağıda */
    eski: l => !/Atılınca uyarı kapanıyor|Atıldıktan sonra dinleniyor|0,5 saniyede tepki/.test(l),
    t: [
      [
        'Yakındaki oyuncuya iki kez uyarıp iki kez atılıyor',
        T => {
          const r = cift(T.src, null, { surdur: 1 });
          return r.hamle.length < 2 || (r.uyari.length > 1 && r.uyari[1][0] - r.hamle[0][1] > 12)
            ? 'Oyuncu yakındaydı ama düşman tek kez atılıp dinlendi.'
            : r.uyari.length < 2
              ? 'İkinci atılmadan önce ünlem çıkmadı.'
              : r.ust
                ? 'Düşman atılırken ünlem hâlâ duruyor.'
                : r.uyari[1][0] < r.hamle[0][1] - 1 || r.uyari[1][0] > r.hamle[1][0]
                  ? 'İkinci uyarı iki atılmanın arasında olmalı.'
                  : true;
        },
      ],
      [
        'Uzaklaşana ikinci kez atılmıyor',
        T => {
          const a = cift(T.src, null, { surdur: 1 }),
            r = cift(T.src, null, { surdur: 1, git: [a.hamle[0][0] + 5, 1300] });
          return r.hamle.length === 1 && r.uyari.length === 1
            ? true
            : 'Oyuncu 400 pikselden uzağa kaçtı, düşman yine de saldırıya devam etti.';
        },
      ],
      [
        'Arkaya geçen oyuncuya dönüyor',
        T => {
          const a = cift(T.src, null, { surdur: 1 }),
            r = cift(T.src, null, { surdur: 1, git: [a.hamle[0][0] + 5, 740] });
          return r.yon.length < 2
            ? 'Oyuncu arkaya geçti, ikinci atılma gelmedi.'
            : r.yon[0] === 1 && r.yon[1] === -1
              ? true
              : 'Oyuncu düşmanın soluna geçti ama ikinci atılma yine sağa oldu.';
        },
      ],
      [
        'İkinci uyarı daha kısa',
        T => {
          const r = cift(T.src, null, { surdur: 1 }),
            [a, b] = r.uyari.map(u => (u[1] - u[0]) / 60);
          return b == null
            ? 'İkinci uyarı yok.'
            : a - b > 0.08
              ? true
              : 'İlk uyarı ' + vir(a) + ', ikincisi ' + vir(b) + ' saniye sürdü.';
        },
      ],
      [
        'İkinciden sonra dinleniyor, sonra baştan başlıyor',
        T => {
          const r = cift(T.src, null, { surdur: 1, kare: 420 });
          if (r.uyari.length < 4)
            return 'Dinlendikten sonra düşman yine iki kez uyarmalıydı. 7 saniyede ' + r.uyari.length + ' uyarı geldi.';
          const s = (r.uyari[2][0] - r.hamle[1][1]) / 60,
            [, b, c] = r.uyari.map(u => u[1] - u[0]);
          return s < 0.48
            ? 'İkinci atılmadan ' + vir(s) + ' saniye sonra yeniden uyardı.'
            : c > b
              ? true
              : 'Yeni saldırının ilk uyarısı yine kısa sürdü.';
        },
      ],
      [
        'İkisinden de kurtulmak mümkün',
        T => {
          const k = kacar(T.src);
          return k === 2
            ? true
            : k
              ? 'Oyuncu ilkinden kurtuldu ama ikincide 0,3 ile 0,6 saniye arasında ne zaman zıplarsa zıplasın kurtulması çok zor. İkinci uyarı kısa kalıyor.'
              : 'İlk uyarıdan 0,5 saniye sonra zıplayan oyuncu ilk atılmada vuruldu.';
        },
      ],
      [
        'İlkinden sonra duran oyuncu vuruluyor',
        T => {
          const ok = [1, -1].some(y => [0.5, 0.6, 0.7, 0.8, 0.9].some(a => cift(T.src, [[a, y]]).vurdu === 2));
          return ok ? true : 'Oyuncu ilk atılmanın üstünden zıpladı, sonra durdu. İkinci atılma ona hiç değmedi.';
        },
      ],
    ],
    oyun: "Dark Souls'ta birçok boss ikinci vuruşu biraz farklı bir hızda yapar. İlkinden kaçınca hemen saldıran oyuncu ikincisini yer.",
  });

  ZOR('yumusat', {
    ad: 'Başarım bildirimi',
    g: `Oyuncu bir başarım açınca ekranın solundan küçük bir bildirim girecek, biraz duracak, sonra çıkacak. Birkaç başarım birden açılırsa sırayla gösterilecek.

- [[ease_in(t)]]: [[ease_out]] fonksiyonunun tersi. Yavaş başlasın, hızlı bitsin. 0'da 0, 1'de 1, **0.5'te 0.25** versin. [[t]] sınırın dışındaysa 0 ya da 1 say.
- [[toast_x(time, count)]]: bildirimin yatay yeri. [[time]] ilk başarımdan beri geçen saniye, [[count]] kaç bildirim olduğu.
- Bildirim 0.4 saniyede -200'den 20'ye girsin, sona doğru yavaşlasın.
- 2 saniye 20'de dursun. Sonra 0.4 saniyede -200'e çıksın, bu sefer yavaş başlayıp hızlansın.
- Biri çıkınca hemen sonraki girsin. Hepsi bitince ve daha başlamadan önce -200'de kalsın.

[[fmod(a, b)]] ondalıklı sayılarda bölmeden kalanı verir. [[fmod(7.5, 2.0)]] 1.5 eder.`,
    i: [
      'Önce tek bir bildirimi düşün: girişi, beklemesi ve çıkışı toplam kaç saniye?',
      'Sıradaki bildirim aynı hareketi baştan yapıyor. Toplam zamandan, o bildirimin kendi zamanını bul.',
      'Giriş için elinde hazır bir fonksiyon var. Çıkışta zamanı, çıkışın başladığı andan saymaya başla.',
    ],
    z: `
extends Node

const SLIDE = 0.4
const STAY = 2.0
const HIDDEN = -200.0
const SHOWN = 20.0

func follow(current: float, target: float, speed: float, delta: float) -> float:
	return lerpf(current, target, 1.0 - exp(-speed * delta))

func ease_out(t: float) -> float:
	t = clampf(t, 0.0, 1.0)
	return 1.0 - (1.0 - t) * (1.0 - t)

func ease_in(t: float) -> float:
	t = clampf(t, 0.0, 1.0)
	return t * t

func panel_x(elapsed: float, duration: float, start: float, end: float) -> float:
	return lerpf(start, end, ease_out(elapsed / duration))

func toast_x(time: float, count: int) -> float:
	var total = SLIDE + STAY + SLIDE
	if time < 0 or time >= total * count:
		return HIDDEN
	var t = fmod(time, total)
	if t < SLIDE + STAY:
		return panel_x(t, SLIDE, HIDDEN, SHOWN)
	return lerpf(SHOWN, HIDDEN, ease_in((t - SLIDE - STAY) / SLIDE))

func health_color(ratio: float) -> Color:
	return Color.RED.lerp(Color.GREEN, clampf(ratio, 0.0, 1.0))`,
    t: [
      D('ease_in yavaş başlıyor', '[ease_in(0.0), ease_in(0.5), ease_in(1.0)]', '[0.0, 0.25, 1.0]'),
      D('ease_in sınırda kalıyor', '[ease_in(-3.0), ease_in(7.0)]', '[0.0, 1.0]'),
      D('Girerken sona doğru yavaşlıyor', '[toast_x(0.0, 1), toast_x(0.2, 1)]', '[-200.0, -35.0]'),
      D('Ekranda duruyor', '[toast_x(0.5, 1), toast_x(2.3, 1)]', '[20.0, 20.0]'),
      D('Çıkarken yavaş başlıyor', 'toast_x(2.6, 1)', '-35.0'),
      D('Çıkışın dörtte birinde hâlâ yakın', 'toast_x(2.5, 1)', '6.25'),
      D('Tek bildirim bitince gizli', '[toast_x(2.9, 1), toast_x(50.0, 1)]', '[-200.0, -200.0]'),
      D(
        'İkinci ve üçüncü bildirim de aynı',
        '[toast_x(3.0, 3), toast_x(5.4, 3), toast_x(7.0, 3)]',
        '[-35.0, -35.0, 20.0]',
      ),
      D('Hepsi bitince gizli', '[toast_x(7.0, 2), toast_x(8.5, 3)]', '[-200.0, -200.0]'),
      D('Başlamadan önce ve bildirim yokken gizli', '[toast_x(-1.0, 2), toast_x(1.0, 0)]', '[-200.0, -200.0]'),
    ],
    oyun: 'Başarım bildirimleri aynı anda açılsa da genelde sıraya girer. Üst üste binselerdi hiçbirini okuyamazdın.',
  });

  const kam = (s, k, h, d) => {
    s.set('camera', V(k[0], k[1]));
    const r = s.call('update_camera', [V(h[0], h[1]), F(d)]);
    if (!(r instanceof GD.V2)) throw new GD.GDError('update_camera bir Vector2 döndürmeli.');
    return r;
  };
  ZOR('kamera', {
    ad: 'Geri dönmeyen ekran',
    g: `Bu bölümde oyuncu hep ileri gitsin. Ekran sağa kaysın ama **sola hiç kaymasın**. Geride kalan yer kapansın.

- Karakter geri yürürse kamera olduğu yerde beklesin. Sağa ve dikeyde eskisi gibi takip etsin.
- Karakter ekranın solundan çıkamasın. Yatay yeri, ekranın sol kenarına **12 pikselden** fazla yaklaşmasın.
- Dikene değen karakter bölümün başına ışınlanıyor. Kamera onu geride bırakmasın. Hedef ekranın sol kenarının da solundaysa kamera, yumuşatmadan, hemen onun üstüne gelsin.
- Kamera yine bölümün dışını göstermesin.`,
    i: [
      '[[camera]] ekranın ortası. Sol kenar ondan ne kadar geride? Bu sayı kodunda zaten var.',
      'İki ayrı iş var. Kamerayı [[update_camera]] tutuyor, karakteri [[_physics_process]] yürütüyor.',
      'Yürüyen karakter sol kenarı geçemiyor. O zaman hedef kenarın solundaysa ne olmuştur?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 260.0
const GRAVITY = 1400.0
const JUMP_VELOCITY = -560.0
const CAMERA_FOLLOW = 5.0
const LOOK_AHEAD = 0.35
const SCREEN = Vector2(640, 360)
const LEVEL_SIZE = Vector2(3200, 448)
const SHAKE_DECAY = 1.5
const EDGE = 12.0

var camera = Vector2(320, 180)
var shake = 0.0

func update_camera(target: Vector2, delta: float) -> Vector2:
	if target.x < left_edge():
		camera = target
	var farthest = camera.x
	var forward = target + Vector2(velocity.x * LOOK_AHEAD, 0)
	camera = camera.lerp(forward, 1.0 - exp(-CAMERA_FOLLOW * delta))
	camera.x = max(camera.x, farthest)
	camera.x = clamp(camera.x, SCREEN.x / 2, LEVEL_SIZE.x - SCREEN.x / 2)
	camera.y = clamp(camera.y, SCREEN.y / 2, LEVEL_SIZE.y - SCREEN.y / 2)
	return camera

func left_edge() -> float:
	return camera.x - SCREEN.x / 2

func _physics_process(delta):
	shake = max(shake - SHAKE_DECAY * delta, 0.0)
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	var fall_speed = velocity.y
	move_and_slide()
	position.x = max(position.x, left_edge() + EDGE)
	if is_on_floor() and fall_speed > 600:
		shake = 0.6`,
    t: [
      [
        'Geri yürüyünce kamera yerinde kalır',
        T => {
          const s = yerde(T);
          s.set('velocity', V(-260, 0));
          const r = kam(s, [1500, 200], [1300, 200], 0.1);
          return Math.abs(r.x - 1500) < 0.5
            ? true
            : "Karakter ekranın içinde sola yürüdü. Kamera 1500'den " + sf(r.x) + ' noktasına kaydı.';
        },
      ],
      [
        'Geri yürürken dikeyde takip sürer',
        T => {
          const s = yerde(T),
            r = kam(s, [1500, 200], [1400, 260], 0.1);
          return Math.abs(r.y - 223.6) < 1
            ? true
            : 'Karakter hem geride hem aşağıda. Kameranın y değeri ' + sf(r.y) + ' oldu, 224 civarı olmalıydı.';
        },
      ],
      [
        'Karakter ekranın solundan çıkamaz',
        T => {
          const s = yerde(T, 800);
          s.set('camera', V(1000, 200));
          s.run(1.5, ['ui_left']);
          const x = s.body.pos.x;
          return Math.abs(x - 692) < 2
            ? true
            : "Sol kenar 680'deydi. Karakter " + sf(x) + " noktasında durdu, 692'de durmalıydı.";
        },
      ],
      [
        'Kenardan yeniden sağa yürüyebilir',
        T => {
          const s = yerde(T, 800);
          s.set('camera', V(1000, 200));
          s.run(1, ['ui_left']);
          const x = s.body.pos.x;
          s.run(0.5, ['ui_right']);
          const y = s.body.pos.x - x;
          return y > 100
            ? true
            : 'Kenara dayandıktan sonra sağa bastım, karakter yarım saniyede ' + sf(y) + ' piksel gitti.';
        },
      ],
      [
        'Başa dönen karaktere hemen gider',
        T => {
          const s = yerde(T),
            r = kam(s, [2000, 200], [900, 250], 1 / 60);
          return Math.abs(r.x - 900) < 1 && Math.abs(r.y - 250) < 1
            ? true
            : 'Karakter ekranın 780 piksel soluna ışınlandı. Kamera (900, 250) yerine (' +
                sf(r.x) +
                ', ' +
                sf(r.y) +
                ') noktasında.';
        },
      ],
      [
        'Başa dönünce bölümün dışını göstermez',
        T => {
          const r = kam(yerde(T), [2000, 200], [80, 200], 1 / 60);
          return Math.abs(r.x - 320) < 1
            ? true
            : 'Karakter başa döndü, kameranın x değeri ' + sf(r.x) + ' oldu. 320 olmalıydı.';
        },
      ],
    ],
    oyun: "İlk Super Mario Bros.'ta ekran sola kaymaz. Kaçırdığın bir bloğa ekran geçtikten sonra dönemezsin, o yüzden oyuncu karar verip ilerler.",
  });

  /* sol uçta paralar, sağ uçta kapı. Dört diken grubu, aralarında 14 boş kare */
  const DG = [
      [16, 17],
      [32, 33],
      [48, 49],
      [64, 65],
    ].map(([a, b]) => [a * 32, (b + 1) * 32]),
    DBAS = 1200;
  const DON = root.MECH_LEVELS.LV(78, 11, a => {
    a.s(37, 9, 'P');
    for (const x of [3, 5, 7]) a.s(x, 9, 'C');
    for (const x of [16, 32, 48, 64]) a.h(x, x + 1, 9, '^');
    a.s(74, 9, 'X');
  });
  const gez = (T, yol, y, src) => {
    const s = new GD.Sim(src || T.src, { level: DON, x: DBAS, y: 304 });
    s.run(0.05, []);
    let x = DBAS;
    for (const h of yol)
      while (x !== h) {
        x = x < h ? Math.min(x + 4, h) : Math.max(x - 4, h);
        s.body.pos = V(x, y || 304);
        s.body.vel = V(0, 0);
        s.step([]);
      }
    s.call('take_damage', [V(x, 320)]);
    return s.body.pos.x;
  };
  const bayrak = T => {
    const s = new GD.Sim(T.src, { level: DON }),
      c = s.has('CHECKPOINTS') ? s.get('CHECKPOINTS') : null;
    if (!Array.isArray(c)) throw new GD.GDError('CHECKPOINTS bir liste olmalı.');
    return c.map(N).sort((a, b) => a - b);
  };
  ZOR('tekrar', {
    ad: 'Gidip dönülen bölüm',
    g: `Bu bölümde oyuncu ortada başlıyor. Önce soldaki paraları alıyor, sonra geri dönüp sağdaki kapıya gidiyor. En uzağa bakan eski kod burada işe yaramıyor.

- Ölen oyuncu, **en son yanından geçtiği** bayrakta doğsun. Hangi yöne gittiği önemli değil, havadan geçmesi de sayılsın. Daha hiç bayrak geçmediyse [[START_X]] noktasında doğsun.
- [[CHECKPOINTS_ON]] 0 ise hep [[START_X]] noktasında doğsun.
- [[CHECKPOINTS]] listesine **en çok dört** bayrak koy.
- Dikene hangi yönden gelirse gelsin, ölen oyuncu en çok **1,2 saniye** yürüyüp aynı dikene varsın. En az 0,3 saniyesi de olsun.

Karakterin hızı 220. Diken gruplarının başladığı ve bittiği yerler: 512-576, 1024-1088, 1536-1600, 2048-2112. Kapının yanından geri dönen oyuncuyu hesaba katma.`,
    i: [
      'Tek bir en uzak sayısı yetmiyor. Oyun hangi bilgiyi hatırlamalı, onu ne zaman değiştirmeli?',
      'Her karede bütün bayraklara bak. Karakter birine yeterince yakınsa onu aklında tut.',
      'Aynı bayrak hem sağa hem sola giden oyuncuya yarayabilir. İki diken grubunun arasında nereye koyarsın?',
    ],
    b: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0

const START_X = 1200.0
const CHECKPOINTS_ON = 1
const CHECKPOINTS = [1500.0, 2000.0]

var farthest = START_X

func respawn_x() -> float:
	var x = START_X
	if CHECKPOINTS_ON == 1:
		for c in CHECKPOINTS:
			if c <= farthest:
				x = max(x, c)
	return x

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
	move_and_slide()`,
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1500.0
const JUMP_VELOCITY = -560.0

const START_X = 1200.0
const CHECKPOINTS_ON = 1
const CHECKPOINTS = [350.0, 800.0, 1312.0, 1824.0]

var last_flag = START_X

func respawn_x() -> float:
	if CHECKPOINTS_ON == 1:
		return last_flag
	return START_X

func take_damage(_source: Vector2):
	position = Vector2(respawn_x(), 304)
	velocity = Vector2.ZERO

func _physics_process(delta):
	for c in CHECKPOINTS:
		if abs(position.x - c) < 16:
			last_flag = c
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()`,
    eski: () => false,
    t: [
      [
        'Bayrak geçmeden ölünce START_X',
        T => {
          const r = gez(T, [DBAS]);
          return Math.abs(r - DBAS) < 1 || bayrak(T).some(c => Math.abs(c - DBAS) < 40)
            ? true
            : 'Karakter hiç yürümeden öldü, ' + sf(r) + ' noktasında doğdu.';
        },
      ],
      [
        'En çok dört bayrak',
        T => {
          const n = bayrak(T).length;
          return n && n <= 4 ? true : 'Listede ' + n + ' bayrak var.';
        },
      ],
      [
        'Son geçilen bayrakta doğuyor',
        T => {
          const c = bayrak(T);
          if (c.length < 2) return 'Listede en az iki bayrak olmalı.';
          const a = c[0],
            b = c[c.length - 1];
          for (const [yol, bek, ad] of [
            [[b + 40], b, 'sağa'],
            [[b + 40, a - 40], a, 'sola'],
            [[a - 40, b + 40], b, 'soldan sağa'],
          ]) {
            const r = gez(T, yol);
            if (Math.abs(r - bek) > 20)
              return (
                'Karakter ' +
                ad +
                ' yürüyüp en son ' +
                sf(bek) +
                ' noktasındaki bayrağı geçti ama ' +
                sf(r) +
                ' noktasında doğdu.'
              );
          }
          return true;
        },
      ],
      [
        'Havadan geçilen bayrak da sayılıyor',
        T => {
          const c = bayrak(T),
            b = c[c.length - 1],
            r = gez(T, [b + 40], 200);
          return Math.abs(r - b) < 21
            ? true
            : 'Karakter son bayrağın üstünden zıpladı, ' + sf(b) + ' yerine ' + sf(r) + ' noktasında doğdu.';
        },
      ],
      [
        'Kapalıyken START_X',
        T => {
          const r = gez(T, [2000, 100], 304, root.sabitYaz(T.src, { CHECKPOINTS_ON: 0 }).src);
          return Math.abs(r - DBAS) < 1 ? true : 'CHECKPOINTS_ON 0 iken ' + sf(r) + ' noktasında doğdu.';
        },
      ],
      [
        'Dikene iki yönden de çabuk dönülüyor',
        T => {
          for (const c of bayrak(T))
            if (DG.some(([a, b]) => c > a - 24 && c < b + 24)) return sf(c) + ' noktasındaki bayrak dikenlerin içinde.';
          for (const [no, yon, yol] of [
            [1, 'sağdan', [1100]],
            [0, 'sağdan', [588]],
            [0, 'soldan', [100, 500]],
            [1, 'soldan', [100, 1012]],
            [2, 'soldan', [100, 1524]],
            [2, 'soldan', [1524]],
            [3, 'soldan', [2036]],
            [2, 'sağdan', [2036, 1612]],
          ]) {
            const kenar = yon === 'soldan' ? DG[no][0] : DG[no][1],
              r = gez(T, yol),
              s = (yon === 'soldan' ? kenar - r : r - kenar) / 220,
              ad = DG[no].join('-') + ' dikenine ' + yon + ' gelen oyuncu ';
            if (s < 0) return ad + 'dikenin öbür tarafında doğdu.';
            if (s > 1.2) return ad + 'ölünce ' + vir(s, 1) + ' saniye yürüyor.';
            if (s < 0.3) return ad + 'dikenin dibinde doğuyor.';
          }
          return true;
        },
      ],
    ],
    oyun: "Hollow Knight'ta en son oturduğun bankta doğarsın. Harita her yöne açık olduğu için oyunun hatırladığı tek yer son bank.",
    vis: { level: DON },
  });

  /* ================= GAME FEEL ================= */
  /* yerdeyken zıplar, inene kadar tuşu tutar, kaç piksel çıktığını verir */
  const cik = s => {
    const y0 = s.body.pos.y;
    let ust = y0,
      n = 0;
    s.step([]);
    s.step(['jump']);
    if (s.body.floor) throw new GD.GDError('Yerdeyken zıplaya bastım, karakter zıplamadı.');
    do {
      s.step(['jump']);
      ust = Math.min(ust, s.body.pos.y);
    } while (!s.body.floor && n++ < 300);
    return y0 - ust;
  };
  const uclu = (src, bekle, kez) => {
    const s = new GD.Sim(src, { level: ODA, x: 600, y: root.ZORYAZ.YER }),
      h = [];
    s.run(0.5, []);
    for (let i = 0; i < kez; i++) {
      h.push(cik(s));
      s.run(bekle, []);
    }
    return h;
  };
  const oranli = (h, o) => h.every((x, i) => Math.abs(x / h[0] - o[i]) < 0.07);
  ZOR('ziphis', {
    ad: 'Üçlü zıplama',
    g: `Karakter indikten hemen sonra yeniden zıplarsa daha yükseğe çıksın.

- İlk zıplama [[HEIGHT]] kadar çıkıyor. Hemen ardından gelen ikincisi onun **1,3 katı** yüksekliğe, üçüncüsü **1,6 katı** yüksekliğe çıksın. Dördüncüde seri baştan başlasın.
- Karakter yerde **0,2 saniyeden** uzun kalırsa seri bitsin, sıradaki zıplama ilk zıplama olsun.
- [[HEIGHT]] ya da [[DURATION]] değişince katlar yine tutsun. Yerçekimi aynı kalsın.

[[sqrt(x)]] bir sayının karekökünü verir. [[sqrt(9.0)]] 3 eder.`,
    i: [
      'Hızı 1,3 katına çıkarıp dene ve yüksekliği ölç. Sahnenin sol altında yazıyor. Beklediğin sayı mı çıktı?',
      'Yerçekimi aynıyken yükseklik, ilk hızın karesiyle büyür. Hız 2 katına çıkarsa yükseklik 4 katına çıkar.',
      'İki şey hatırlaman lazım: serinin kaçıncı zıplamasındasın ve ne zamandır yerdesin?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 230.0
# bir tile 32 piksel
const HEIGHT = 115.0
const DURATION = 0.35
const GRAVITY = 2.0 * HEIGHT / (DURATION * DURATION)
const JUMP_VELOCITY = -2.0 * HEIGHT / DURATION
const MAX_FALL_SPEED = 850.0
const FALL_MULTIPLIER = 2.4
const APEX_MULTIPLIER = 0.5
const APEX_SPEED = 40.0
const CHAIN = [1.0, 1.3, 1.6]
const CHAIN_TIME = 0.2

var jumps = 0
var floor_time = 0.0

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	if not is_on_floor():
		floor_time = 0.0
		var multiplier = 1.0
		if velocity.y > 0:
			multiplier = FALL_MULTIPLIER
		var pressed = Input.is_action_pressed("jump")
		if abs(velocity.y) < APEX_SPEED and pressed:
			multiplier = APEX_MULTIPLIER
		velocity.y += GRAVITY * multiplier * delta
		velocity.y = min(velocity.y, MAX_FALL_SPEED)
	else:
		floor_time += delta
		if floor_time > CHAIN_TIME:
			jumps = 0
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY * sqrt(CHAIN[jumps])
		jumps = (jumps + 1) % CHAIN.size()
	move_and_slide()`,
    t: [
      [
        'Art arda zıplamalar 1, 1,3 ve 1,6 kat',
        T => {
          const h = uclu(T.src, 0.05, 3);
          return oranli(h, [1, 1.3, 1.6])
            ? true
            : 'Yükseklikler ' +
                h.map(sf).join(', ') +
                ' piksel oldu. ' +
                [1, 1.3, 1.6].map(k => sf(h[0] * k)).join(', ') +
                ' olmalıydı.';
        },
      ],
      [
        'Dördüncü zıplama baştan başlar',
        T => {
          const h = uclu(T.src, 0.05, 5);
          return oranli(h, [1, 1.3, 1.6, 1, 1.3])
            ? true
            : 'Beş zıplama: ' +
                h.map(sf).join(', ') +
                ' piksel. Dördüncüsü ilki kadar, beşincisi ikincisi kadar olmalıydı.';
        },
      ],
      [
        'Yerde bekleyince seri biter',
        T => {
          const h = uclu(T.src, 0.35, 3);
          return oranli(h, [1, 1, 1])
            ? true
            : 'Her inişten sonra 0,35 saniye bekledim. Yükseklikler ' +
                h.map(sf).join(', ') +
                ' piksel oldu, hepsi aynı olmalıydı.';
        },
      ],
      [
        '0,15 saniyede basmak yetişir',
        T => {
          const h = uclu(T.src, 0.12, 2);
          return oranli(h, [1, 1.3])
            ? true
            : 'İnişten 0,15 saniye sonra bastım. İkinci zıplama ' +
                sf(h[1]) +
                ' piksel çıktı, ' +
                sf(h[0] * 1.3) +
                ' olmalıydı.';
        },
      ],
      [
        'Seri ortasında bekleyince de biter',
        T => {
          const s = yerde(T);
          s.run(0.4, []);
          const a = cik(s);
          s.run(0.05, []);
          cik(s);
          s.run(0.35, []);
          const b = cik(s);
          return Math.abs(b / a - 1) < 0.07
            ? true
            : 'İki zıplamadan sonra bekledim. Sonraki zıplama ' + sf(b) + ' piksel çıktı, ' + sf(a) + ' olmalıydı.';
        },
      ],
      [
        'HEIGHT ve DURATION değişince de tutuyor',
        T => {
          const h = uclu(root.sabitYaz(T.src, { HEIGHT: 80, DURATION: 0.3 }).src, 0.05, 3);
          return Math.abs(h[0] - 80) > 12
            ? 'HEIGHT 80 yaptım, ilk zıplama ' + sf(h[0]) + ' piksel çıktı.'
            : oranli(h, [1, 1.3, 1.6])
              ? true
              : 'HEIGHT 80, DURATION 0.3 yaptım. Yükseklikler ' +
                h.map(sf).join(', ') +
                ' oldu, 80, 104, 128 civarı olmalıydı.';
        },
      ],
    ],
    oyun: "Super Mario 64'te koşarken art arda üç kez zıplarsan üçüncüsü en yükseğe çıkar. Oyuncu iniş anını kollamaya başlar.",
  });

  /* sağ duvarın yanında yürüyüp çarpar, çarptığı karedeki s'yi verir */
  const carp = (T, yon) => {
    const s = yerde(T, yon > 0 ? 1100 : 160),
      t = [yon > 0 ? 'ui_right' : 'ui_left'];
    s.run(0.3, []);
    let n = 0;
    while (!s.body.wall && n++ < 120) s.step(t);
    if (n > 119) throw new GD.GDError('Karakter duvara kadar yürüyemedi.');
    return s;
  };
  const ENB = o => 'eni ' + vir(o.x) + ', boyu ' + vir(o.y);
  ZOR('esneme', {
    ad: 'Duvara da çarpar',
    g: `Karakter şimdilik sadece zıplarken ve inerken esniyor. İki yeri daha ekle.

- **Duvara çarptığı anda** yandan ezilsin: eni 0,5 ile 0,85 arasında olsun, boyu uzasın. Sağ duvarda da sol duvarda da olsun, havada da olsun.
- Duvarı itmeye devam ederse yeniden ezilmesin. Yarım saniyede normale dönsün.
- **Düşerken hızlandıkça uzasın.** 900 hızı geçince boyu en az 1,15 olsun, 1,6'yı geçmesin. Düşüş hızı 400'ün altındayken uzama görünmesin.
- En ile boyun çarpımı her zaman 1'e yakın kalsın. İnişteki ezilme eskisi gibi çalışsın.`,
    i: [
      'İniş için "bu karede mi değdi?" diye soruyordun. Duvar için de aynı soru var. Karakterin duvara değdiğini [[is_on_wall()]] söyler.',
      'Düşerken stretch her karede [[Vector2.ONE]] değerine çekiliyor. Belki çekildiği yer hep aynı kalmamalı.',
      'Uzama düşüş hızına bağlı bir sayı olsun ve bir sınırı olsun. Hız 400 iken bu sayı kaç çıkmalı?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 230.0
const GRAVITY = 1900.0
const JUMP_VELOCITY = -660.0
const STRETCH = 1.3
const RECOVERY = 12.0
const SQUASH = 0.5
const WALL_SQUASH = 0.7
const FALL_STRETCH = 0.35

var stretch = Vector2(1, 1)

func _physics_process(delta):
	var was_on_floor = is_on_floor()
	var was_on_wall = is_on_wall()
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	var ratio = 1.0 - exp(-RECOVERY * delta)
	stretch = stretch.lerp(resting_shape(), ratio)
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
		stretch = Vector2(1.0 / STRETCH, STRETCH)
	var fall_speed = velocity.y
	move_and_slide()
	if is_on_wall() and not was_on_wall:
		stretch = Vector2(WALL_SQUASH, 1.0 / WALL_SQUASH)
	if is_on_floor() and not was_on_floor:
		var squash = 1.0 + SQUASH * min(fall_speed / 900.0, 1.0)
		stretch = Vector2(squash, 1.0 / squash)

func resting_shape() -> Vector2:
	var speed_ratio = clamp((velocity.y - 400.0) / 500.0, 0.0, 1.0)
	var height = 1.0 + FALL_STRETCH * speed_ratio
	return Vector2(1.0 / height, height)`,
    t: [
      [
        'Yavaş düşerken uzama yok',
        T => {
          const s = havada(T, 600, 60);
          let k = 0;
          s.run(0.2, [], q => {
            k = Math.max(k, Math.abs(vek(q, 'stretch').y - 1));
          });
          return k < 0.05 ? true : "Karakter daha 400 hıza ulaşmadan boyu 1'den " + vir(k) + ' uzaklaştı.';
        },
      ],
      [
        'İki duvarda da çarpınca ezilir',
        T => {
          for (const y of [1, -1]) {
            const o = vek(carp(T, y), 'stretch'),
              h = o.x * o.y;
            if (o.x < 0.5 || o.x > 0.85)
              return (
                (y > 0 ? 'Sağ' : 'Sol') + ' duvara çarptı, ' + ENB(o) + ' oldu. Eni 0,5 ile 0,85 arasında olmalıydı.'
              );
            if (h < 0.9 || h > 1.1) return 'Duvarda en × boy ' + vir(h) + " oldu, 1'e yakın olmalıydı.";
          }
          return true;
        },
      ],
      [
        'Havada çarpınca da ezilir',
        T => {
          const s = havada(T, 1212, 100);
          let en = 9;
          for (let i = 0; i < 11; i++) {
            s.step(['ui_right']);
            if (s.body.wall) en = Math.min(en, vek(s, 'stretch').x);
          }
          return en > 8
            ? 'Karakter havada duvara ulaşamadı.'
            : en <= 0.85
              ? true
              : 'Havada duvara çarptı, eni en az ' + vir(en) + ' oldu.';
        },
      ],
      [
        'Duvarı itince yeniden ezilmez',
        T => {
          const s = carp(T, 1);
          s.run(0.5, ['ui_right']);
          let k = 1;
          s.run(0.5, ['ui_right'], q => {
            k = Math.min(k, vek(q, 'stretch').x);
          });
          return k > 0.95 ? true : 'Duvarı yarım saniyedir itiyor, eni hâlâ ' + vir(k) + '.';
        },
      ],
      [
        'Hızlı düşerken uzar',
        T => {
          const s = havada(T, 600, 60);
          let en = null;
          s.run(2, [], q => {
            if (q.body.vel.y > 900 && !q.body.floor && !en) en = vek(q, 'stretch');
            return !q.body.floor;
          });
          if (!en) return 'Karakter 900 hıza ulaşmadan durdu.';
          const h = en.x * en.y;
          return en.y < 1.15
            ? '900 hızla düşerken boyu ' + vir(en.y) + ' oldu, en az 1,15 olmalıydı.'
            : en.y > 1.6
              ? '900 hızla düşerken boyu ' + vir(en.y) + " oldu, 1,6'yı geçti."
              : h > 0.9 && h < 1.1
                ? true
                : 'Düşerken en × boy ' + vir(h) + " oldu, 1'e yakın olmalıydı.";
        },
      ],
      [
        'Hızlandıkça daha çok uzar',
        T => {
          const s = havada(T, 600, 60),
            b = [];
          s.run(2, [], q => {
            const v = q.body.vel.y;
            if (!q.body.floor && ((!b.length && v > 300) || (b.length === 1 && v > 950))) b.push(vek(q, 'stretch').y);
            return !q.body.floor;
          });
          return b.length === 2 && b[1] > b[0] + 0.03
            ? true
            : '300 hızda boyu ' + vir(b[0] || 1) + ', 950 hızda ' + vir(b[1] || 1) + '. Hızlanınca artmalıydı.';
        },
      ],
      [
        'Tepede uzama yok',
        T => {
          const s = yerde(T);
          s.run(0.3, []);
          s.step(['jump']);
          let k = 0;
          s.run(0.8, ['jump'], q => {
            if (Math.abs(q.body.vel.y) < 60 && !q.body.floor) k = Math.max(k, Math.abs(vek(q, 'stretch').y - 1));
          });
          return k < 0.07 ? true : "Zıplamanın tepesinde boyu 1'den " + vir(k) + ' uzakta.';
        },
      ],
    ],
    oyun: "Celeste'de Madeline zıplarken uzar, inerken ezilir, hızlı düşerken de incelir. Bunların hepsi birkaç karelik küçük değişiklikler.",
  });

  const isabet = (s, ad) => {
    s.call(ad || 'bullet_hit');
    return say(s, 'freeze_left');
  };
  ZOR('vurus', {
    ad: 'Her vuruş aynı değil',
    g: `Hızlı ateş edince oyun durmadan takılıyor. Sıradan isabetler hafiflesin, hedefi kıran vuruş ağır kalsın.

- İlk isabet [[FREEZE_TIME]] kadar dondursun. Son isabetin üstünden **0,6 saniye** geçmeden yeni isabet gelirse donma bir öncekinin **yarısı** kadar olsun: tam, yarım, çeyrek... Oyunun donduğu süre de bu 0,6 saniyeden sayılsın.
- 0,6 saniye isabet gelmezse sıradaki yine tam dondursun.
- Hedef kırılınca sahne [[target_broken()]] fonksiyonunu çağırır. Seri ne olursa olsun [[FREEZE_TIME]] sayısının **iki katı** kadar dondur.
- Yeni gelen kısa bir donma, süren uzun donmayı kısaltmasın.`,
    i: [
      'İki yeni bilgi lazım: son isabetten beri ne kadar geçti ve sıradaki donma ne kadar sürecek?',
      'Donma sırasında [[_physics_process]] erken çıkıyor. Yeni sayacın o sırada da işlemesi için yeri önemli.',
      'Mermi kırılan hedefe değince önce [[bullet_hit]], sonra [[target_broken]] çalışır. Hangisi son sözü söylemeli?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1900.0
const JUMP_VELOCITY = -620.0
const BULLET_SPEED = 620.0
const COOLDOWN = 0.35
const BUFFER = 0.12
const FREEZE_TIME = 0.06
const FLASH = 0.1
const CHAIN_TIME = 0.6

var facing = 1
var bullets = []
var shot_timer = 0.0
var buffer = 0.0
var freeze_left = 0.0
var flash_left = 0.0
var chain_left = 0.0
var next_freeze = FREEZE_TIME

# mermin hedefe değince sahne bunu çağırır
func bullet_hit():
	if chain_left <= 0:
		next_freeze = FREEZE_TIME
	freeze_left = max(freeze_left, next_freeze)
	next_freeze /= 2.0
	chain_left = CHAIN_TIME
	flash_left = FLASH

# hedef kırılınca sahne bunu çağırır
func target_broken():
	freeze_left = FREEZE_TIME * 2.0

func _physics_process(delta):
	chain_left -= delta
	if Input.is_action_just_pressed("jump"):
		buffer = BUFFER
	if freeze_left > 0:
		freeze_left -= delta
		return
	flash_left -= delta
	buffer -= delta
	movement(delta)
	move_bullets(delta)

func movement(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	if direction != 0:
		facing = 1 if direction > 0 else -1
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if buffer > 0 and is_on_floor():
		velocity.y = JUMP_VELOCITY
		buffer = 0.0
	move_and_slide()

func move_bullets(delta):
	shot_timer -= delta
	if Input.is_action_pressed("attack") and shot_timer <= 0:
		shot_timer = COOLDOWN
		bullets.append({
			"position": position + Vector2(facing * 16, 0),
			"velocity": Vector2(facing * BULLET_SPEED, 0),
			"lifetime": 0.8})
	for m in bullets:
		m["position"] += m["velocity"] * delta
		m["lifetime"] -= delta
	bullets = bullets.filter(func(m): return m["lifetime"] > 0)`,
    t: (() => {
      const seri = (T, ara, kez) => {
          const s = yerde(T),
            f = say(s, 'FREEZE_TIME'),
            g = [];
          for (let i = 0; i < kez; i++) {
            g.push(isabet(s) / f);
            s.run(ara, []);
          }
          return g;
        },
        ayni = (g, b) => g.every((x, i) => Math.abs(x - b[i]) < 0.02),
        yaz = g => g.map(x => vir(x)).join(', ');
      return [
        [
          'Art arda isabetler tam, yarım, çeyrek dondurur',
          T => {
            const g = seri(T, 0.4, 4);
            return ayni(g, [1, 0.5, 0.25, 0.125])
              ? true
              : '0,4 saniye arayla dört isabet geldi. Donmalar FREEZE_TIME sayısının ' +
                  yaz(g) +
                  ' katı oldu. 1, 0,5, 0,25, 0,13 olmalıydı.';
          },
        ],
        [
          '0,6 saniye geçince yine tam dondurur',
          T => {
            const g = seri(T, 0.75, 3);
            return ayni(g, [1, 1, 1])
              ? true
              : '0,75 saniye arayla üç isabet geldi. Donmalar ' + yaz(g) + ' kat oldu, hepsi 1 olmalıydı.';
          },
        ],
        [
          'Bekleyince uzun seri de sıfırlanır',
          T => {
            const s = yerde(T),
              f = say(s, 'FREEZE_TIME');
            for (let i = 0; i < 3; i++) {
              isabet(s);
              s.run(0.3, []);
            }
            s.run(0.6, []);
            const k = isabet(s) / f;
            return Math.abs(k - 1) < 0.02
              ? true
              : 'Üç isabetten sonra bekledim. Yeni isabet FREEZE_TIME sayısının ' + vir(k) + ' katı dondurdu.';
          },
        ],
        [
          'Donmada geçen süre de sayılır',
          T => {
            const s = yerde(T);
            isabet(s);
            const f = say(s, 'FREEZE_TIME');
            let n = 0;
            while (n < 32) {
              s.set('freeze_left', F(1));
              s.step([]);
              n++;
            }
            s.set('freeze_left', F(0));
            s.run(0.13, []);
            const k = isabet(s) / f;
            return Math.abs(k - 1) < 0.02
              ? true
              : 'Oyun donmuşken 0,6 saniye geçti ama yeni isabet hâlâ eski seriden sayıldı.';
          },
        ],
        [
          'Hedef kırılınca iki kat dondurur',
          T => {
            const s = yerde(T),
              f = say(s, 'FREEZE_TIME');
            if (!s.hasFn('target_broken')) return 'Kodda target_broken fonksiyonu yok.';
            for (let i = 0; i < 3; i++) {
              isabet(s);
              s.run(0.3, []);
            }
            isabet(s);
            const k = isabet(s, 'target_broken') / f;
            return Math.abs(k - 2) < 0.02
              ? true
              : 'Dördüncü isabet hedefi kırdı. Donma FREEZE_TIME sayısının ' + vir(k) + ' katı oldu, 2 olmalıydı.';
          },
        ],
        [
          'Süren donma kısalmaz',
          T => {
            const s = yerde(T),
              f = say(s, 'FREEZE_TIME');
            if (!s.hasFn('target_broken')) return 'Kodda target_broken fonksiyonu yok.';
            isabet(s);
            if (isabet(s) < f * 0.98) return 'Aynı karede iki isabet geldi, ikincisi donmayı kısalttı.';
            isabet(s, 'target_broken');
            const k = isabet(s) / f;
            return k > 1.98
              ? true
              : 'Hedef kırıldı, hemen ardından bir isabet daha geldi. Donma ' + vir(k) + ' kata düştü.';
          },
        ],
      ];
    })(),
    oyun: 'Dövüş oyunlarında hafif yumruklar oyunu neredeyse hiç durdurmaz, ağır vuruşlar epey durdurur. Donmanın süresi vuruşun ne kadar önemli olduğunu anlatır.',
  });

  /* hasar verir, rastgele sarsıntıyı kapatır, kalan kaymayı kare kare toplar */
  const tekme = (T, dx, dy, ayar, n) => {
    const s = yerde(T);
    if (ayar != null) s.set('shake_setting', F(ayar));
    const p = s.body.pos;
    s.call('take_damage', [V(p.x + dx, p.y + dy)]);
    const g = [];
    for (let i = 0; i < (n || 1); i++) {
      s.set('trauma', F(0));
      s.step([]);
      g.push(vek(s, 'camera_shake_offset'));
    }
    return g;
  };
  const YON = v => '(' + vir(v.x, 1) + ', ' + vir(v.y, 1) + ')';
  ZOR('travma', {
    ad: 'Darbe nereden geldi?',
    g: `Karakter vurulunca ekran sallanıyor ama darbenin nereden geldiği anlaşılmıyor. Ekran bir de **darbenin ittiği yöne** kaysın.

- Hasar alınca [[camera_shake_offset]] değerine bir itme eklensin. Yönü, hasarın kaynağından karaktere doğru olsun. Kaynak soldaysa sağa, alttaysa yukarı, çaprazsa çapraz.
- İtme **12 pikselden** başlasın, her yönde aynı uzunlukta olsun. Düzenli azalıp **0,3 saniyede** bitsin.
- Kaynak tam karakterin olduğu yerdeyse yukarı itsin.
- Rastgele sarsıntı eskisi gibi çalışsın, itme onun üstüne eklensin.
- [[shake_setting]] itmeyi de aynı oranda kıssın. Karakter dokunulmazken gelen vuruş itmesin.

[[take_damage]] içindeki [[_source]] hasarın geldiği yer. Baştaki alt çizgi "kullanmıyorum" demek, artık silebilirsin.`,
    i: [
      'Rastgele sarsıntı her karede yeniden seçiliyor. İtmenin yönü ise bir kere belli olup kalıyor. Onu nerede tutarsın?',
      'Vektör dersinde bir noktadan öbürüne giden yönü bulmuştun. İki nokta aynıysa bu yön ne çıkıyor?',
      'İtmeyi her karede sıfıra yaklaştır. Ayarı trauma ile mi yoksa ekran kaydırılırken mi çarpmalısın?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 230.0
const GRAVITY = 1900.0
const JUMP_VELOCITY = -660.0
const FADE = 1.5
const SLIDE = 18.0
const KICK = 12.0
const KICK_TIME = 0.25

var invincible = 0.0
var trauma = 0.0
var camera_shake_offset = Vector2(0, 0)
var shake_setting = 1.0
var kick = Vector2.ZERO

func shake(amount: float):
	trauma = min(trauma + amount, 1.0)

# dikene değince sahne bunu çağırır
func take_damage(source: Vector2):
	if invincible > 0:
		return
	invincible = 0.8
	velocity.y = -420.0
	shake(0.7)
	kick = Vector2.UP * KICK
	if position != source:
		kick = source.direction_to(position) * KICK

# yüksekten inince aşağıdan çağrılıyor
func landed_hard():
	shake(0.35)

func _physics_process(delta):
	invincible -= delta
	trauma = max(trauma - FADE * delta, 0.0)
	kick = kick.move_toward(Vector2.ZERO, KICK / KICK_TIME * delta)
	var power = trauma * trauma * shake_setting
	var x = randf_range(-1.0, 1.0)
	var y = randf_range(-1.0, 1.0)
	camera_shake_offset = Vector2(x, y) * SLIDE * power + kick * shake_setting
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	var was_on_floor = is_on_floor()
	var fall_speed = velocity.y
	move_and_slide()
	if is_on_floor() and not was_on_floor and fall_speed > 700:
		landed_hard()`,
    t: [
      [
        'Kaynaktan uzağa iter, her yönde aynı güçle',
        T => {
          for (const [dx, dy, ad] of [
            [-30, 0, 'solda'],
            [30, 0, 'sağda'],
            [0, 40, 'altta'],
            [-300, 400, 'sol altta'],
          ]) {
            const v = tekme(T, dx, dy)[0],
              u = Math.hypot(v.x, v.y),
              l = Math.hypot(dx, dy);
            if (u < 8 || u > 12.5) return 'Kaynak ' + ad + '. İtme ' + vir(u, 1) + ' piksel oldu, 12 civarı olmalıydı.';
            if ((v.x * -dx + v.y * -dy) / (u * l) < 0.98)
              return 'Kaynak ' + ad + ' ama ekran ' + YON(v) + ' yönüne kaydı.';
          }
          return true;
        },
      ],
      [
        'Kaynak tam üstündeyse yukarı',
        T => {
          const v = tekme(T, 0, 0)[0];
          return Math.abs(v.x) < 0.5 && v.y < -8 && v.y > -12.5
            ? true
            : 'Kaynak karakterle aynı yerdeydi, kayma ' + YON(v) + ' oldu.';
        },
      ],
      [
        'İtme azalarak 0,3 saniyede biter',
        T => {
          const g = tekme(T, -30, 0, null, 30).map(v => Math.hypot(v.x, v.y));
          if (g[4] > g[0] - 0.3 || g[8] > g[4])
            return 'İtme azalmıyor. İlk karede ' + vir(g[0], 1) + ', dokuzuncu karede ' + vir(g[8], 1) + ' piksel.';
          if (g[4] < 3) return 'İtme birkaç karede bitti, göz yetişemez.';
          return g[19] < 0.3 && g[29] < 0.3 ? true : '0,3 saniye geçti, ekran hâlâ ' + vir(g[19], 1) + ' piksel kayık.';
        },
      ],
      [
        'Ayar itmeyi de kısar',
        T => {
          const a = tekme(T, -30, 0)[0].x,
            b = tekme(T, -30, 0, 0.5)[0].x,
            c = tekme(T, -30, 0, 0)[0].x;
          return Math.abs(c) > 0.01
            ? 'shake_setting 0 iken ekran ' + vir(c, 1) + ' piksel kaydı.'
            : Math.abs(b / a - 0.5) < 0.05
              ? true
              : 'shake_setting 0.5 iken itme ' + vir(b / a) + ' katına indi, yarısı olmalıydı.';
        },
      ],
      [
        'Dokunulmazken itmez',
        T => {
          const s = yerde(T),
            p = s.body.pos;
          s.call('take_damage', [V(p.x - 30, p.y)]);
          s.run(0.4, []);
          s.call('take_damage', [V(p.x + 30, p.y)]);
          s.set('trauma', F(0));
          s.step([]);
          const v = vek(s, 'camera_shake_offset');
          return Math.hypot(v.x, v.y) < 0.3 ? true : 'Karakter dokunulmazdı, ekran yine de ' + YON(v) + ' kaydı.';
        },
      ],
      [
        'Rastgele sarsıntı da sürüyor',
        T => {
          const s = yerde(T),
            p = s.body.pos;
          s.call('take_damage', [V(p.x - 30, p.y)]);
          const g = [];
          for (let i = 0; i < 12; i++) {
            s.step([]);
            g.push(vek(s, 'camera_shake_offset').y);
          }
          return Math.max(...g) - Math.min(...g) > 1
            ? true
            : 'Yatay bir darbede ekran dikeyde hiç titremedi. Rastgele sarsıntı kaybolmuş.';
        },
      ],
    ],
    oyun: 'Nişancı oyunlarında vurulunca ekranda darbenin yönünü gösteren bir işaret çıkar. Oyuncu ateşin nereden geldiğini aramadan anlar.',
  });

  const DOLU = s => {
    s.run(0.6, []);
    s.set('budget', F(1));
    s.set('trauma', F(0));
    s.set('freeze_left', F(0));
    s.set('flash_left', F(0));
    s.set('stretch', V(1, 1));
    say(s, 'budget');
    return s;
  };
  const KUC = [
    ['Para', s => s.call('coin_collected')],
    ['İsabet', s => s.call('bullet_hit')],
    ['İniş', s => s.call('landed', [F(900)])],
  ];
  ZOR('butce', {
    ad: 'Büyük an için ayır',
    g: `Oyuncu para toplayıp ateş ederken [[budget]] bitiyor. Tam o sırada hedef kırılınca ekranda hiçbir şey olmuyor. Bütçenin yarısını önemli ana ayır.

- Para, isabet ve iniş, bütçeyi **0,5'in altına** indiremesin. Sadece 0,5'in üstünde kalan kısmı harcasınlar.
- Bütçe zaten 0,5 ya da daha azsa bu üç olay bütçeyi hiç değiştirmesin.
- Hedefin kırılması kalan bütçenin hepsini kullanabilsin. Bütçe 0,5 iken kırılan hedef oyunu dondursun ve [[trauma]] artırsın.
- Bütçe 0 olsa bile hedef kırılınca [[flash_left]] dolsun. Oyuncu hedefin kırıldığını yine görsün.
- [[effect(power)]] tek sayıyla çağrılınca eskisi gibi bütün bütçeyi kullanabilsin.`,
    i: [
      '[[effect]] fonksiyonu kendisini hangi olayın çağırdığını bilmiyor. Ona bunu nasıl söylersin?',
      'Bir parametreye başlangıç değeri verirsen eski çağrılar bozulmaz.',
      'Bütçe 0,2 iken ayrılan kısmı çıkarırsan harcanabilecek miktar kaç olur? Bütçeden düşünce ne olur?',
    ],
    z: `
extends CharacterBody2D

const SPEED = 220.0
const GRAVITY = 1900.0
const JUMP_VELOCITY = -620.0
const BULLET_SPEED = 620.0
const COOLDOWN = 0.35
const BUFFER = 0.12
const BUDGET = 1.0
const RELOAD_TIME = 1.0
const RESERVE = 0.5
const REASON = "İnişte sarsıntıyı kaldırdım, çünkü çok sık oluyor"

# geçen derslerden: sahne bunları okuyor
var stretch = Vector2(1, 1)
var freeze_left = 0.0
var flash_left = 0.0
var trauma = 0.0
var camera_shake_offset = Vector2(0, 0)
var score = 0
var budget = BUDGET

func effect(power: float, reserve: float = 0.0):
	power = min(power, max(budget - reserve, 0.0))
	budget -= power
	var width = 1.0 + power * 0.5
	stretch = Vector2(width, 1.0 / width)
	if power > 0.2:
		trauma = min(trauma + power * 0.7, 1.0)
	if power > 0.4:
		freeze_left = power * 0.1
		flash_left = 0.12

# --- olaylar: sahne çağırır ---
func coin_collected():
	score += 1
	effect(0.1, RESERVE)

func bullet_hit():
	effect(0.35, RESERVE)

func target_broken():
	score += 5
	effect(0.9)
	flash_left = 0.12

func landed(speed: float):
	effect(min(speed / 5000.0, 0.2), RESERVE)

# --- buradan sonrası hazır ---
var facing = 1
var bullets = []
var shot_timer = 0.0
var buffer = 0.0

func _physics_process(delta):
	if Input.is_action_just_pressed("jump"):
		buffer = BUFFER
	trauma = max(trauma - 1.5 * delta, 0.0)
	var x = randf_range(-1.0, 1.0)
	var y = randf_range(-1.0, 1.0)
	camera_shake_offset = Vector2(x, y) * 18.0 * trauma * trauma
	budget = min(budget + RELOAD_TIME * delta, BUDGET)
	if freeze_left > 0:
		freeze_left -= delta
		return
	flash_left -= delta
	buffer -= delta
	stretch = stretch.lerp(Vector2.ONE, 1.0 - exp(-12.0 * delta))
	var was_on_floor = is_on_floor()
	var fall_speed = velocity.y
	movement(delta)
	if is_on_floor() and not was_on_floor:
		landed(fall_speed)
	move_bullets(delta)

func movement(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * SPEED
	if direction != 0:
		facing = 1 if direction > 0 else -1
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if buffer > 0 and is_on_floor():
		velocity.y = JUMP_VELOCITY
		buffer = 0.0
	move_and_slide()

func move_bullets(delta):
	shot_timer -= delta
	if Input.is_action_pressed("attack") and shot_timer <= 0:
		shot_timer = COOLDOWN
		bullets.append({
			"position": position + Vector2(facing * 16, 0),
			"velocity": Vector2(facing * BULLET_SPEED, 0),
			"lifetime": 0.8})
	for m in bullets:
		m["position"] += m["velocity"] * delta
		m["lifetime"] -= delta
	bullets = bullets.filter(func(m): return m["lifetime"] > 0)`,
    t: [
      [
        "Küçük olaylar 0,5'in altına indiremez",
        T => {
          for (const [ad, f] of KUC) {
            const s = DOLU(yerde(T));
            for (let i = 0; i < 40; i++) f(s);
            const b = say(s, 'budget');
            if (b < 0.499) return ad + ' 40 kez üst üste geldi, bütçe ' + vir(b) + ' kaldı.';
            if (b > 0.98) return ad + ' bütçeden hiç harcamıyor.';
          }
          return true;
        },
      ],
      [
        'Bütçe azken küçük olaylar onu değiştirmez',
        T => {
          for (const b0 of [0.5, 0.2, 0])
            for (const [ad, f] of KUC) {
              const s = DOLU(yerde(T));
              s.set('budget', F(b0));
              f(s);
              const b = say(s, 'budget');
              if (Math.abs(b - b0) > 0.001)
                return (
                  'Bütçe ' + vir(b0, 1) + ' iken ' + ad.toLocaleLowerCase('tr') + ' geldi, bütçe ' + vir(b) + ' oldu.'
                );
            }
          return true;
        },
      ],
      [
        'Para ve isabet yağmurundan sonra kırılma hissedilir',
        T => {
          const s = DOLU(yerde(T));
          for (let i = 0; i < 20; i++) {
            KUC[0][1](s);
            KUC[1][1](s);
          }
          s.set('trauma', F(0));
          s.set('freeze_left', F(0));
          const b = say(s, 'budget');
          s.call('target_broken');
          return say(s, 'freeze_left') <= 0
            ? 'Bütçe ' + vir(b) + ' kalmıştı, hedef kırıldı ama oyun donmadı.'
            : say(s, 'trauma') <= 0.05
              ? 'Bütçe ' + vir(b) + ' kalmıştı, hedef kırıldı ama trauma artmadı.'
              : say(s, 'budget') < b - 0.3
                ? true
                : 'Hedefin kırılması ayrılan bütçeyi kullanmadı.';
        },
      ],
      [
        'Bütçe 0 iken kırılma yine parlar',
        T => {
          const s = DOLU(yerde(T));
          s.set('budget', F(0));
          s.call('target_broken');
          const b = say(s, 'budget');
          return say(s, 'flash_left') <= 0
            ? 'Bütçe 0 iken hedef kırıldı, flash_left dolmadı.'
            : say(s, 'freeze_left') > 0
              ? 'Bütçe 0 iken oyun yine de dondu.'
              : Math.abs(b) < 0.001
                ? true
                : 'Bütçe 0 iken hedef kırıldı, bütçe ' + vir(b) + ' oldu.';
        },
      ],
      [
        'effect tek sayıyla bütün bütçeyi kullanır',
        T => {
          const s = DOLU(yerde(T));
          s.call('effect', [F(1)]);
          const b = say(s, 'budget');
          return b < 0.02 ? true : 'effect(1.0) çağırdım, bütçe ' + vir(b) + ' kaldı.';
        },
      ],
    ],
    oyun: 'Ses programcıları da aynı şeyi yapar. Aynı anda çalabilecek ses sayısı sınırlıysa, önemli sesler için birkaç yer boş tutulur.',
  });

  const LUM = root.OKUNUR,
    kontur = (T, l, s, d) => {
      const G = root.MADEN.oyun(T.src);
      if (!G.cls.funcs.has('outline')) throw new GD.GDError('outline fonksiyonu yok.');
      return N(G.cal(G.yeni(), 'outline', [F(l), F(s), F(d)]));
    };
  const enk = (l, s, d) => Math.min(LUM.oran(l, s), LUM.oran(l, d));
  ZOR('okunur', {
    ad: 'Gündüz ve kontur',
    g: `Oyuna gündüz sahnesi geliyor. Aynı karakter hem gecede hem gündüzde görünmeli.

**Önce sahneyi gündüze çevir.** [[SKY]] en az **0.6** olsun. Dersteki bütün kontrast kuralları burada da geçerli:

- [[HERO]] ve [[SLIME]] göğe ve süslere karşı en az 4,5, [[COIN]] en az 3.
- [[DECOR]] ile [[SKY]] arasında en çok 1,5.
- [[HERO]], [[SLIME]] ve [[COIN]] arasında ikişer ikişer en az 1,25. En çok göze çarpan para olmasın.

**Sonra [[outline(light, sky, decor)]] fonksiyonunu yaz.** Bir şeyin çevresine çizilecek çizginin ışığını versin:

- [[light]] hem [[sky]] hem [[decor]] karşısında en az 4,5 kontrast veriyorsa çizgi gerekmez, [[light]] değerini döndür.
- Vermiyorsa siyah (0.0) ya da beyaz (1.0) döndür. Hangisi **en kötü yerinde** daha çok kontrast veriyorsa onu seç.`,
    i: [
      'Gökyüzü açık olunca koyu tarafta az yer var. 0.05 eklendiği için 0 ile 0.1 arasındaki fark sandığından büyük.',
      '[[contrast]] fonksiyonun hazır. Bir ışığın iki arka plana karşı en kötü hâlini nasıl bulursun?',
      'Aynı hesabı üç kez yapıyorsun: ışığın kendisi, siyah ve beyaz. Bunu ayrı bir fonksiyona taşıyabilirsin.',
    ],
    z: `
extends Node

const SKY = 0.8
const DECOR = 0.7
const HERO = 0.0
const SLIME = 0.05
const COIN = 0.12

func contrast(a, b):
	return (max(a, b) + 0.05) / (min(a, b) + 0.05)

func worst_contrast(light, sky, decor):
	return min(contrast(light, sky), contrast(light, decor))

func outline(light, sky, decor):
	if worst_contrast(light, sky, decor) >= 4.5:
		return light
	if worst_contrast(0.0, sky, decor) > worst_contrast(1.0, sky, decor):
		return 0.0
	return 1.0

func mark(kind):
	match kind:
		"spike", "slime":
			return "triangle"
		"coin", "potion":
			return "circle"
	return "square"`,
    t: [
      [
        'Gökyüzü gündüz ışığında',
        T => {
          const v = LUM.isik(T.src).SKY;
          return v >= 0.6 ? true : 'SKY ' + vir(v) + ', en az 0,6 olmalıydı.';
        },
      ],
      R('Zaten görünen şeye çizgi yok', 'return [outline(0.9, 0.05, 0.08), outline(0.02, 0.8, 0.7)]', '[0.9, 0.02]'),
      R('Koyu sahnede beyaz çizgi', 'return outline(0.15, 0.05, 0.1)', '1.0'),
      R('Açık sahnede siyah çizgi', 'return outline(0.6, 0.9, 0.7)', '0.0'),
      R(
        'Sadece süslerde kaybolan da çizgi alıyor',
        'return [outline(0.9, 0.05, 0.6), outline(0.9, 0.6, 0.05)]',
        '[0.0, 0.0]',
      ),
      [
        'Her arka planda doğru çizgi',
        T => {
          for (const l of [0, 0.1, 0.3, 0.5, 0.7, 1])
            for (const s of [0.02, 0.12, 0.2, 0.4, 0.75, 0.95])
              for (const d of [0.02, 0.15, 0.22, 0.5, 0.9]) {
                const v = kontur(T, l, s, d),
                  b = enk(l, s, d) >= 4.5 ? l : enk(0, s, d) > enk(1, s, d) ? 0 : 1;
                if (Math.abs(v - b) > 1e-6)
                  return 'outline(' + [l, s, d].join(', ') + ') ' + v + ' verdi, ' + b + ' olmalıydı.';
              }
          return true;
        },
      ],
    ],
    oyun: 'Birçok altyazıda beyaz harflerin çevresinde siyah bir çizgi olur. Arkadan kar da geçse gece de geçse yazı okunur.',
  });

  const SEC = (T, l) => root.SESLER.sec(T.src, l),
    KUME = l => l.slice().sort().join();
  /* add_sound(sound, playing) çağırır; verilen liste değiştiyse hata verir */
  const ekle = (T, s, l, src) => {
    const G = root.MADEN.oyun(src || T.src);
    if (!G.cls.funcs.has('add_sound')) throw new GD.GDError('add_sound fonksiyonu yok.');
    const a = l.slice(),
      v = G.cal(G.yeni(), 'add_sound', [s, a]);
    if (!Array.isArray(v)) throw new GD.GDError('add_sound bir liste döndürmeli.');
    if (a.join() !== l.join())
      throw new GD.GDError('add_sound kendisine verilen playing listesini değiştirdi. Yeni bir liste döndürmeli.');
    return v.map(String);
  };
  const beklenen = (T, s, l, b, src) => {
    const v = ekle(T, s, l, src);
    return KUME(v) === KUME(b)
      ? true
      : l.join(', ') +
          ' çalarken ' +
          s +
          ' istendi. Sonuç: ' +
          (v.join(', ') || 'boş') +
          '. Olması gereken: ' +
          b.join(', ') +
          '.';
  };
  const ESIT = T => {
    const m = /"coin"\s*:\s*([\d.]+)/.exec(T.src);
    if (!m || !/"jump"\s*:\s*[\d.]+/.test(T.src))
      throw new GD.GDError('PRIORITY içinde "coin" ve "jump" birer sayı olmalı.');
    return T.src.replace(/("jump"\s*:\s*)[\d.]+/, (_, a) => a + m[1]);
  };
  ZOR('sesler', {
    ad: 'Çalan sesi kesmek',
    g: `Sesler hep aynı anda istenmez. Üç ses çalarken dördüncüsü gelirse ne olacak?

**Uyarıya yer aç.** [[choose]] içinde [["warning"]] varsa en çok **iki** ses kalsın: uyarı ve ondan sonraki en önemli ses. Uyarı yoksa sınır yine [[MAX_SOUNDS]].

**Sonradan gelen sesi ekle.** [[add_sound(sound, playing)]] fonksiyonunu yaz. [[playing]] şu an çalan seslerin listesi. Yeni ses geldikten sonra çalacak listeyi döndürsün:

- Aynı ses zaten çalıyorsa ikinci kez eklenmesin.
- Yer varsa eklensin.
- Yer yoksa en önemsiz ses çıksın. Bu yeni gelen ses de olabilir.
- Yeni ses, çalan bir sesle **eşit önemdeyse** çalanı kesemesin.
- [["warning"]] gelince ya da çalarken burada da en çok iki ses olsun.
- [[playing]] listesinin kendisi değişmesin, yeni bir liste döndür.

Seslerin listedeki sırası önemli değil. [[playing.duplicate()]] listenin bir kopyasını verir.`,
    i: [
      'Sınır artık sabit bir sayı değil, listeye bakıp karar veriyorsun. Bu kararı iki fonksiyon da kullanacak.',
      'Listeden en önemsizi bulan fonksiyonun hazır. Yeni sesi listeye koyduktan sonra da işe yarar.',
      'Önemi eşit iki sesten [[least_important]] hangisini veriyor, önce geleni mi sonra geleni mi? Yeni ses listenin neresinde?',
    ],
    z: `
extends Node

const MAX_SOUNDS = 3
const PRIORITY = {
	"warning": 5,
	"hit": 4,
	"coin": 2,
	"jump": 2,
	"step": 1,
}

func choose(sounds):
	var result = []
	for sound in sounds:
		if not result.has(sound):
			result.append(sound)
	return shorten(result)

func add_sound(sound, playing):
	if playing.has(sound):
		return playing.duplicate()
	return shorten(playing + [sound])

func shorten(sounds):
	while sounds.size() > limit(sounds):
		sounds.erase(least_important(sounds))
	return sounds

func limit(sounds):
	return 2 if sounds.has("warning") else MAX_SOUNDS

func least_important(sounds):
	var least = sounds[0]
	for sound in sounds:
		if PRIORITY[sound] <= PRIORITY[least]:
			least = sound
	return least

func volume(sound, playing):
	if playing.has("warning") and sound != "warning":
		return 0.3
	return 1.0`,
    /* uyarı varken artık iki ses kalıyor, bu iki test üç bekliyordu */
    eski: l => !/Kısa listede hiçbir|En çok MAX_SOUNDS/.test(l),
    t: [
      [
        'Uyarı varsa iki ses kalıyor',
        T => {
          for (const l of [
            ['step', 'coin', 'step', 'warning'],
            ['step', 'coin', 'jump', 'hit', 'step', 'warning', 'coin'],
            ['warning', 'hit', 'jump'],
          ]) {
            const v = SEC(T, l);
            if (v.length !== 2 || !v.includes('warning'))
              return l.join(', ') + ' istendi, ' + v.join(', ') + ' çaldı. Uyarı ve bir ses daha kalmalıydı.';
            if (l.includes('hit') ? !v.includes('hit') : v.includes('step'))
              return (
                l.join(', ') + ' istendi, ' + v.join(', ') + ' çaldı. Uyarının yanında daha önemli bir ses kalmalıydı.'
              );
          }
          return SEC(T, ['warning', 'step']).length === 2 ? true : 'Uyarı ve adım istendi, ikisi de çalmalıydı.';
        },
      ],
      [
        'Uyarı yoksa sınır MAX_SOUNDS',
        T => {
          const l = ['step', 'hit', 'coin', 'jump', 'step'];
          for (const m of [3, 2]) {
            const v = root.SESLER.sec(root.sabitYaz(T.src, { MAX_SOUNDS: m }).src, l);
            if (v.length !== m) return 'MAX_SOUNDS ' + m + ' iken ' + v.length + ' ses çaldı.';
            if (v.includes('step')) return 'Sınır dolmuştu, adım çaldı.';
          }
          const v = SEC(T, ['step', 'coin', 'step', 'hit']);
          return v.length === 3 ? true : 'step, coin ve hit çalmalıydı, ' + v.join(', ') + ' çaldı.';
        },
      ],
      [
        'Yer varsa ekleniyor, aynı ses iki kez çalmıyor',
        T => {
          for (const [s, l, b] of [
            ['coin', [], ['coin']],
            ['step', ['hit', 'coin'], ['hit', 'coin', 'step']],
            ['coin', ['hit', 'coin'], ['hit', 'coin']],
            ['step', ['hit', 'coin', 'step'], ['hit', 'coin', 'step']],
          ]) {
            const r = beklenen(T, s, l, b);
            if (r !== true) return r;
          }
          return true;
        },
      ],
      [
        'Yer yoksa en önemsiz çıkıyor',
        T => {
          for (const [s, l, b] of [
            ['hit', ['coin', 'step', 'jump'], ['coin', 'hit', 'jump']],
            ['jump', ['step', 'hit', 'coin'], ['hit', 'coin', 'jump']],
            ['step', ['hit', 'coin', 'jump'], ['hit', 'coin', 'jump']],
          ]) {
            const r = beklenen(T, s, l, b);
            if (r !== true) return r;
          }
          return true;
        },
      ],
      [
        'Eşit önemdeki yeni ses çalanı kesmiyor',
        T => {
          const src = root.sabitYaz(ESIT(T), { MAX_SOUNDS: 2 }).src;
          for (const [s, l] of [
            ['jump', ['coin', 'hit']],
            ['coin', ['hit', 'jump']],
            ['coin', ['jump', 'hit']],
          ]) {
            const r = beklenen(T, s, l, l, src);
            if (r !== true) return 'coin ile jump eşit önemdeyken: ' + r;
          }
          return true;
        },
      ],
      [
        'Uyarı gelince iki ses kalıyor',
        T => {
          for (const [s, l, b] of [
            ['warning', ['step', 'hit', 'coin'], ['warning', 'hit']],
            ['coin', ['warning', 'step'], ['warning', 'coin']],
            ['step', ['warning', 'hit'], ['warning', 'hit']],
            ['warning', ['step'], ['warning', 'step']],
          ]) {
            const r = beklenen(T, s, l, b);
            if (r !== true) return r;
          }
          return true;
        },
      ],
    ],
    oyun: 'Oyun ses motorlarında aynı anda çalan ses sayısının bir sınırı vardır. Sınır dolunca önemsiz ses kesilir, yerini önemli olan alır. Buna voice stealing denir.',
  });

  /* tam hızdan sonra ters yöne basınca hızın 0'a inmesi kaç saniye sürüyor */
  const donus = src => {
    const s = new GD.Sim(src, { level: ODA, x: 200, y: root.ZORYAZ.YER });
    s.run(0.05, []);
    s.run(1.2, ['ui_right']);
    if (s.body.vel.x < 20) throw new GD.GDError('Karakter yürümüyor ya da duvara çok çabuk varıyor.');
    let n = 0;
    while (s.body.vel.x > 0 && n++ < 240) s.step(['ui_left']);
    const sifir = n / 60;
    n = 0;
    while (s.body.vel.x > -100 && n++ < 240) s.step(['ui_left']);
    return { sifir, kalkis: n / 60 };
  };
  const olc = (ad, f) => [ad, T => f(root.DUSMANDERS.tart(T.src))];
  ZOR('agirlik', {
    ad: 'Gergedan',
    g: `Yeni karakterin bir gergedan. Ağır kalkıyor ama isteyince yerinde duruyor. Eldeki **beş sayı buna yetmiyor**, hareket koduna da dokunman gerekecek.

- Hızı 250 ile 350 arasında olsun. O hıza **0,5 ile 0,9 saniye** arasında varsın.
- Tuşu bırakınca en geç **0,15 saniyede** dursun.
- Koşarken ters yöne basınca da en geç 0,15 saniyede dursun. Öbür yöne yine ağır ağır kalksın.
- 150 ile 190 piksel arasında zıplasın ama havada en çok **0,75 saniye** kalsın.
- Çıkışı, inişinin en az 1,5 katı sürsün.

Bütün süreleri tam hızla koşan karakterde ölçüyoruz.`,
    i: [
      'Şu anda kalkma ve durma aynı sayıya bağlı. Birini hızlandırınca öbürü de hızlanıyor.',
      'Karakter ne zaman hızlanıyor, ne zaman yavaşlıyor? Hızın ve basılan yönün işaretlerine bak.',
      'Zıplamada önce iniş çarpanını seç. İniş, çıkışın kaçta kaçı sürüyor? Sonra toplam süreyi [[DURATION]] ile ayarla.',
    ],
    z: `
extends CharacterBody2D

const SPEED = 300.0
const ACCELERATION = 450.0
const BRAKE = 3000.0
const HEIGHT = 170.0
const DURATION = 0.44
const FALL_MULTIPLIER = 3.0

const GRAVITY = 2.0 * HEIGHT / (DURATION * DURATION)
const JUMP_VELOCITY = -2.0 * HEIGHT / DURATION

func _physics_process(delta):
	var direction = Input.get_axis("ui_left", "ui_right")
	var rate = ACCELERATION
	if direction == 0 or direction * velocity.x < 0:
		rate = BRAKE
	velocity.x = move_toward(velocity.x, direction * SPEED, rate * delta)
	if not is_on_floor():
		velocity.y += GRAVITY * delta * (FALL_MULTIPLIER if velocity.y > 0 else 1.0)
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	move_and_slide()`,
    /* dersin hedefleri üç ayrı karakter içindi */
    eski: () => false,
    t: [
      olc('Hızı 250 ile 350 arasında', r =>
        r.hiz >= 249 && r.hiz <= 351 ? true : 'En yüksek hızı ' + sf(r.hiz) + '.',
      ),
      olc('Ağır kalkıyor', r =>
        r.hizlan >= 0.47 && r.hizlan <= 0.92 ? true : 'Tam hıza ' + vir(r.hizlan) + ' saniyede varıyor.',
      ),
      olc('Bırakınca hemen duruyor', r => (r.dur <= 0.16 ? true : 'Tuşu bıraktım, ' + vir(r.dur) + ' saniyede durdu.')),
      [
        'Ters yöne basınca hemen duruyor, ağır kalkıyor',
        T => {
          const r = donus(T.src);
          return r.sifir > 0.16
            ? 'Ters yöne bastım, ' + vir(r.sifir) + ' saniye daha eski yöne kaydı.'
            : r.kalkis < 0.13
              ? 'Dönüşte durdu ama öbür yöne ' +
                vir(r.kalkis) +
                ' saniyede 100 hıza çıktı. Orada yine ağır kalkmalıydı.'
              : true;
        },
      ],
      olc('Yükseğe zıplıyor', r => (r.h >= 148 && r.h <= 193 ? true : 'Zıplaması ' + sf(r.h) + ' piksel.')),
      olc('Havada az kalıyor', r => (r.hava <= 0.77 ? true : 'Havada ' + vir(r.hava) + ' saniye kalıyor.')),
      olc('Hızlı iniyor', r =>
        r.cik >= r.in * 1.47 ? true : 'Çıkışı ' + vir(r.cik) + ', inişi ' + vir(r.in) + ' saniye.',
      ),
    ],
    oyun: 'Birçok platform oyununda hızlanma, durma ve dönme için ayrı sayılar vardır. Karakter bu sayede hem ağır görünür hem de tuşa çabuk cevap verir.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
