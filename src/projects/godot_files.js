/* godot_files.js — projects.js ve mini_tasks.js'teki tariflerden gerçek Godot dosyaları üretir: sahneler, project.godot, kaynaklar ve zip.
   Tarayıcıdaki indirme düğmesi, ekran görüntüsü aracı ve Godot testleri aynı üreticiyi kullanır. */
(function (root) {
  'use strict';
  const T = s => (root.T ? root.T(s) : s); /* bazı testler dil dosyası olmadan yükler */
  const onda = x => (parseInt(x, 16) / 255).toFixed(4);
  const renk = t =>
    t.replace(/Color\("#(..)(..)(..)"\)/g, (m, r, g, b) => `Color(${onda(r)}, ${onda(g)}, ${onda(b)}, 1)`);
  const TUR = f =>
    /_tiles\.tres$/.test(f)
      ? 'TileSet'
      : f === 'hero_frames.tres'
        ? 'SpriteFrames'
        : { tscn: 'PackedScene', gd: 'Script', gdshader: 'Shader', wav: 'AudioStream', png: 'Texture2D' }[
            f.split('.').pop()
          ] || 'Resource';

  /* dosya adı -> projedeki yeri. Tarifler sadece ad yazar, klasörü burası seçer. */
  const YER = {
    tscn: 'scenes/',
    gd: 'scripts/',
    gdshader: 'shaders/',
    tres: 'resources/',
    png: 'assets/sprites/',
    wav: 'assets/sounds/',
  };
  const yol = f => (f.includes('/') ? f : (YER[f.split('.').pop()] || '') + f);
  /* pakette çıkan klasörler ve ne işe yaradıkları */
  const KLASOR = {
    'scenes/': 'Sahneler. Bir sahneyi açmak için .tscn dosyasına çift tıkla.',
    'scripts/': 'Kodlar. Senin yazacağın yer burası.',
    'assets/sprites/': 'Resimler.',
    'assets/sounds/': 'Sesler.',
    'resources/': 'Ayar dosyaları: tile seti, animasyon ya da düşman türleri.',
    'shaders/': 'Ekran kartında çalışan küçük görüntü kodları.',
    'tests/': 'Oyunu açmadan kuralları deneyen script.',
  };
  const klasorler = ds => Object.keys(KLASOR).filter(k => Object.keys(ds).some(f => f.startsWith(k)));

  /* tarif -> .tscn metni */
  function tscn(spec) {
    const ex = {},
      sub = [];
    let n = 0,
      govde = '';
    const dis = yol => `ExtResource("${(ex[yol] = ex[yol] || 'e' + ++n)}")`;
    const deg = v => {
      if (Array.isArray(v)) return `Vector2(${v.join(', ')})`;
      if (typeof v !== 'object') return JSON.stringify(v);
      if (v.ham) return renk(v.ham);
      if (v.dosya || v.sahne) return dis(v.dosya || v.sahne);
      if (v.hucre) {
        const b = [0, 0];
        for (const [x, y, k] of v.hucre)
          for (const q of [x, y, 0, k % v.sutun, (k / v.sutun) | 0, 0]) b.push(q & 255, (q >> 8) & 255);
        return `PackedByteArray(${b.join(', ')})`;
      }
      if (v.kaynaklar) return `[${v.kaynaklar.map(dis).join(', ')}]`;
      const ic = Object.keys(v)
          .filter(x => x !== 'yeni')
          .map(x => `${x} = ${deg(v[x])}\n`)
          .join(''),
        id = 's' + ++n;
      sub.push(`[sub_resource type="${v.yeni}" id="${id}"]\n${ic}`);
      return `SubResource("${id}")`;
    };
    const gez = (s, ust) => {
      const [ad, tur, oz = {}, coc = []] = s,
        k = tur.endsWith('.tscn');
      govde += `\n[node name="${ad}"${k ? '' : ` type="${tur}"`}${ust === null ? '' : ` parent="${ust}"`}${k ? ` instance=${dis(tur)}` : ''}${oz.grup ? ` groups=[${oz.grup.map(g => JSON.stringify(g)).join(', ')}]` : ''}]\n`;
      if (oz.tek) govde += 'unique_name_in_owner = true\n';
      if (oz.script) govde += `script = ${dis(oz.script)}\n`;
      for (const p in oz) if (!['grup', 'tek', 'script', 'not'].includes(p)) govde += `${p} = ${deg(oz[p])}\n`;
      for (const c of coc) gez(c, ust === null ? '.' : ust === '.' ? ad : ust + '/' + ad);
    };
    gez(spec, null);
    return (
      '[gd_scene format=3]\n\n' +
      Object.entries(ex)
        .map(([y, i]) => `[ext_resource type="${TUR(y)}" path="res://${yol(y)}" id="${i}"]\n`)
        .join('') +
      '\n' +
      sub.join('\n') +
      govde
    );
  }
  const tres = ([gd, oz]) => {
    const d = v => (v && v.ham ? renk(v.ham) : JSON.stringify(v));
    return `[gd_resource type="Resource" format=3]\n\n[ext_resource type="Script" path="res://${yol(gd)}" id="1"]\n\n[resource]\nscript = ExtResource("1")\n${Object.entries(
      oz,
    )
      .map(([k, v]) => `${k} = ${d(v)}\n`)
      .join('')}`;
  };

  /* tuş tablosu -> project.godot içindeki [input] bölümü */
  const TUS = {
    A: 65,
    E: 69,
    R: 82,
    D: 68,
    W: 87,
    S: 83,
    'Sol ok': 4194319,
    'Sağ ok': 4194321,
    'Yukarı ok': 4194320,
    'Aşağı ok': 4194322,
    1: 49,
    2: 50,
    'Boşluk': 32,
    Shift: 4194325,
  };
  const olay = ad => {
    const mod = '"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,',
      bas = '"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,' + mod;
    if (ad === 'Sol fare tuşu')
      return `Object(InputEventMouseButton,${bas}"button_mask":0,"position":Vector2(0, 0),"global_position":Vector2(0, 0),"factor":1.0,"button_index":1,"canceled":false,"pressed":false,"double_click":false,"script":null)`;
    if (!TUS[ad]) throw new Error('Bilinmeyen tuş: ' + ad);
    return `Object(InputEventKey,${bas}"pressed":false,"keycode":0,"physical_keycode":${TUS[ad]},"key_label":0,"unicode":0,"location":0,"echo":false,"script":null)`;
  };
  const girdi = tus => {
    const l = (tus || []).filter(t => !/^ui_/.test(t[0]));
    return l.length
      ? '\n[input]\n\n' +
          l.map(([a, t]) => `${a}={\n"deadzone": 0.2,\n"events": [${t.split(', ').map(olay).join(', ')}]\n}\n`).join('')
      : '';
  };

  /* Projenin açılış sahnesi ve pencere ayarı */
  const ANA = {
    platform: 'level.tscn',
    arena: 'arena.tscn',
    zindan: 'game.tscn',
    bitir: 'colony.tscn',
    'g-ilk': 'main.tscn',
    'g-karakter': 'level.tscn',
    'g-ses': 'level.tscn',
    'g-his': 'level.tscn',
    'g-hata': 'game.tscn',
    'g-cikis': 'catch.tscn',
  };
  function ayar(p, ad) {
    return (
      `; Engine configuration file.\nconfig_version=5\n\n[application]\n\nconfig/name=${JSON.stringify(ad || p.ad)}\n${p.id === 'g-cikis' ? 'config/version="0.1.0"\n' : ''}run/main_scene="res://${yol(ANA[p.id])}"\nconfig/features=PackedStringArray("4.7", "GL Compatibility")\n` +
      (p.id === 'arena'
        ? '\n[display]\n\nwindow/size/viewport_width=640\nwindow/size/viewport_height=360\nwindow/size/window_width_override=1280\nwindow/size/window_height_override=720\nwindow/stretch/mode="canvas_items"\n'
        : '') +
      (p.id === 'zindan'
        ? '\n[display]\n\nwindow/size/viewport_width=960\nwindow/size/viewport_height=540\nwindow/stretch/mode="canvas_items"\n'
        : '') +
      girdi(p.tus) +
      '\n[physics]\n\ncommon/physics_interpolation=true\n\n[rendering]\n\ntextures/canvas_textures/default_texture_filter=0\n' +
      (p.id === 'zindan' ? 'environment/defaults/default_clear_color=Color(0.1, 0.07, 0.13, 1)\n' : '') +
      'renderer/rendering_method="gl_compatibility"\nrenderer/rendering_method.mobile="gl_compatibility"\n'
    );
  }

  /* Fonksiyonların içini boşaltır. İmzalar, signal'ler ve @export'lar kalır, böylece sahne hatasız açılır. */
  const BOS = {
    bool: 'false',
    int: '0',
    float: '0.0',
    String: '""',
    Dictionary: '{}',
    Rect2i: 'Rect2i()',
    Vector2: 'Vector2.ZERO',
    Vector2i: 'Vector2i.ZERO',
  };
  function iskelet(src) {
    const out = [];
    let ic = -1;
    for (const l of src.replace(/\s+$/, '').split('\n')) {
      const t = /^\t*/.exec(l)[0].length;
      if (ic >= 0) {
        if (!l.trim() || t > ic) {
          if (!l.trim()) out.push(l);
          continue;
        }
        ic = -1;
      }
      out.push(l);
      const m = /^\t*(?:static )?func .*?(?:->\s*(.+?))?:\s*$/.exec(l);
      if (!m) continue;
      ic = t;
      const d = (m[1] || 'void').trim(),
        dn = /_initialize\(/.test(l)
          ? 'quit(1)'
          : d === 'void'
            ? 'pass'
            : 'return ' + (BOS[d] || (/^Array/.test(d) ? '[]' : /^Dictionary/.test(d) ? '{}' : 'null'));
      out.push('\t'.repeat(t + 1) + dn + '  # TODO');
    }
    return out.join('\n').replace(/\n{4,}/g, '\n\n\n') + '\n';
  }

  /* Oyun sesleri. Kayıt değil, hepsi burada hesaplanıyor. Ses: [başlangıç Hz, bitiş Hz, saniye, 'hisirti'] parçaları, arka arkaya çalar. */
  const SES = {
    'jump.wav': [[300, 620, 0.14]],
    'coin.wav': [
      [988, 988, 0.06],
      [1319, 1319, 0.2],
    ],
    'stomp.wav': [
      [420, 90, 0.12],
      [160, 60, 0.08, 'hisirti'],
    ],
    'shoot.wav': [[900, 340, 0.07]],
    'hit.wav': [
      [240, 120, 0.05, 'hisirti'],
      [200, 120, 0.04],
    ],
    'hurt.wav': [
      [300, 120, 0.1],
      [200, 70, 0.16, 'hisirti'],
    ],
    'fire.wav': [[700, 90, 0.35, 'hisirti']],
    'wave.wav': [
      [392, 392, 0.1],
      [523, 523, 0.22],
    ],
    'death.wav': [
      [520, 390, 0.14],
      [390, 260, 0.14],
      [260, 110, 0.28],
    ],
    'win.wav': [
      [523, 523, 0.1],
      [659, 659, 0.1],
      [784, 784, 0.1],
      [1047, 1047, 0.4],
    ],
  };
  function wav(parca) {
    const H = 22050,
      say = parca.map(p => Math.round(H * p[2])),
      n = say.reduce((a, b) => a + b, 0),
      b = new Uint8Array(44 + n * 2),
      v = new DataView(b.buffer),
      yaz = (o, s) => {
        for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i);
      };
    yaz(0, 'RIFF');
    v.setUint32(4, 36 + n * 2, true);
    yaz(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, H, true);
    v.setUint32(28, H * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    yaz(36, 'data');
    v.setUint32(40, n * 2, true);
    let faz = 0,
      yer = 0,
      r = 7,
      son = 0;
    parca.forEach(([f0, f1, , tur], k) => {
      for (let i = 0; i < say[k]; i++) {
        const o = i / say[k];
        faz += (f0 + (f1 - f0) * o) / H;
        r = (r * 16807) % 2147483647;
        const t = faz % 1,
          ucgen = 4 * Math.abs(t - 0.5) - 1,
          ham = tur ? r / 1073741823 - 1 : ucgen * 0.7 + (t < 0.5 ? 0.3 : -0.3);
        son += (ham - son) * 0.55; /* tiz tarafı biraz kısar, kulağı tırmalamasın */
        v.setInt16(44 + yer++ * 2, Math.round(son * 9000 * Math.min(1, i / 80) * Math.pow(1 - o, 1.3)), true);
      }
    });
    return b;
  }
  const KARE = { idle: [0], run: [0, 1], jump: [1] };
  function kareler() {
    const sub = Object.keys(KARE)
      .flatMap(a => KARE[a])
      .filter((x, i, l) => l.indexOf(x) === i)
      .map(
        x =>
          `[sub_resource type="AtlasTexture" id="k${x}"]\natlas = ExtResource("1")\nregion = Rect2(${x * 24}, 0, 24, 24)\n\n`,
      )
      .join('');
    return `[gd_resource type="SpriteFrames" format=3]\n\n[ext_resource type="Texture2D" path="res://${yol('tilemap-characters_packed.png')}" id="1"]\n\n${sub}[resource]\nanimations = [${Object.entries(
      KARE,
    )
      .map(
        ([ad, l]) =>
          `{\n"frames": [${l.map(x => `{\n"duration": 1.0,\n"texture": SubResource("k${x}")\n}`).join(', ')}],\n"loop": true,\n"name": &"${ad}",\n"speed": 10.0\n}`,
      )
      .join(', ')}]\n`;
  }
  /* TileSet kaynağı. kati: çarpışması olan tile numaraları */
  function tileset(png, b, sutun, satir, kati) {
    const h = b / 2;
    let t = '';
    for (let i = 0; i < sutun * satir; i++) {
      const k = `${i % sutun}:${(i / sutun) | 0}/0`;
      t +=
        k +
        ' = 0\n' +
        (kati.includes(i)
          ? `${k}/physics_layer_0/polygon_0/points = PackedVector2Array(${-h}, ${-h}, ${h}, ${-h}, ${h}, ${h}, ${-h}, ${h})\n`
          : '');
    }
    return `[gd_resource type="TileSet" format=3]\n\n[ext_resource type="Texture2D" path="res://${yol(png)}" id="1"]\n\n[sub_resource type="TileSetAtlasSource" id="a"]\ntexture = ExtResource("1")\ntexture_region_size = Vector2i(${b}, ${b})\n${t}\n[resource]\ntile_size = Vector2i(${b}, ${b})\nphysics_layer_0/collision_layer = 1\nsources/0 = SubResource("a")\n`;
  }
  const sifir = b => {
    if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b, 'base64'));
    const s = atob(b),
      o = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
    return o;
  };
  /* pixel.js'teki tablolar: tarayıcıda PX.VERI, Node'da dosyanın kendisinden okunur */
  let VERI = null;
  const veri = () =>
    VERI ||
    (VERI = root.PX
      ? root.PX.VERI
      : Object.fromEntries(
          [
            ...require('fs')
              .readFileSync(require('path').join(__dirname, '..', 'ui', 'core', 'pixel.js'), 'utf8')
              .matchAll(/^\s+(\w):\s+'([A-Za-z0-9+/=]+)'/gm),
          ].map(m => [m[1], m[2]]),
        ));
  const resim = f => {
    const C = root.CIZIM,
      h = Object.keys(C.TABLO).find(x => C.TABLO[x][0] === f);
    return sifir(h ? veri()[h] : C.VERI[f]);
  };
  /* projenin kullandığı resimler */
  function resimler(p) {
    const s = JSON.stringify(p.sahne || {}) + JSON.stringify(p.kod || {}),
      l = new Set([...s.matchAll(/([\w-]+\.png)/g)].map(m => m[1]));
    if (/ground_tiles/.test(s)) l.add('tilemap_packed.png');
    if (/dungeon_tiles/.test(s)) l.add('dungeon_packed.png');
    if (/hero_frames/.test(s)) l.add('tilemap-characters_packed.png');
    return Object.fromEntries([...l].sort().map(f => [f, resim(f)]));
  }

  /* projenin kullandığı sesler */
  const sesler = p => {
    const s = JSON.stringify(p.sahne || {});
    return Object.fromEntries(
      Object.keys(SES)
        .filter(f => s.includes('"' + f + '"'))
        .map(f => [f, wav(SES[f])]),
    );
  };

  /* paketin içindeki kısa açıklama */
  function benioku(p, bitmis, ds) {
    const en = Math.max(...klasorler(ds).map(k => k.length)) + 2;
    return [
      p.ad.toLocaleUpperCase(root.DIL ? root.DIL.kod : 'tr'),
      '',
      bitmis
        ? T('Projenin bitmiş hali. Takılınca kendi yaptığınla karşılaştır.')
        : p.id === 'g-hata'
          ? T('Bu proje bilerek bozuk. Açınca hata verecek, onu sen bulacaksın.')
          : T('Başlangıç dosyası. Sahneler hazır, scripts klasöründeki TODO yazan yerleri sen dolduracaksın.'),
      '',
      T('NASIL AÇILIR'),
      T("1. Zip'i bir klasöre ayıkla."),
      T("2. Godot'yu aç, proje listesinde İçe Aktar (Import) de."),
      T('3. Bu klasördeki project.godot dosyasını seç.'),
      T("4. Oyunu başlatmak için F5'e bas."),
      '',
      T('KLASÖRLER'),
      ...klasorler(ds).map(k => k.padEnd(en) + T(KLASOR[k])),
      '',
      T('İlk açılacak sahne:') + ' ' + yol(ANA[p.id]),
      '',
      ...(Object.keys(ds).some(f => /\.png$/.test(f))
        ? [T('Görseller: Kenney (kenney.nl), CC0. Kendi oyununda da kullanabilirsin.'), '']
        : []),
      ...(Object.keys(ds).some(f => /\.wav$/.test(f))
        ? [T('Sesler bu uygulama için bilgisayarda üretildi. Onları da istediğin gibi kullan.'), '']
        : []),
      T(
        'Bu paketteki dosyalar, ticari oyunlar dâhil olmak üzere kendi oyunlarınızda kullanılabilir. Projenin eğitim materyali olarak satılmasına izin verilmez.',
      ),
      'https://gd-sprint.github.io/#license',
      '',
    ].join('\r\n');
  }
  /* kodsuz paket: görseller, varsa sesler */
  const gorselPaketi = p =>
    zip(
      Object.fromEntries(Object.entries({ ...resimler(p), ...sesler(p) }).map(([f, v]) => [yol(f), v])),
      gorselAdi(p),
    );
  const gorselAdi = p => p.id.replace(/^g-/, '') + T('-gorseller');

  /* { dosya: metin | Uint8Array }. bitmis: örnek kodlarla, yoksa kod boş gelir. */
  function dosyalar(p, bitmis, ad) {
    const o = { 'project.godot': ayar(p, ad), '.gitignore': '.godot/\n/android/\n' };
    for (const f in p.sahne) o[f] = tscn(p.sahne[f]);
    if (p.id === 'g-ilk' && !bitmis)
      o['main.tscn'] = o['main.tscn'].replace('speed = 200\n', ''); /* hızı 4. adımda öğrenci verir */
    for (const f in p.kaynak || {}) o[f] = tres(p.kaynak[f]);
    for (const f in p.kod) o[f] = bitmis || !/\.gd$/.test(f) || p.id === 'g-hata' ? p.kod[f] : iskelet(p.kod[f]);
    const s = JSON.stringify(p.sahne);
    if (/ground_tiles/.test(s)) o['ground_tiles.tres'] = tileset('tilemap_packed.png', 18, 20, 9, root.CIZIM.KATI);
    if (/dungeon_tiles/.test(s)) o['dungeon_tiles.tres'] = tileset('dungeon_packed.png', 16, 12, 11, []);
    Object.assign(o, resimler(p));
    if (p.id === 'g-ilk') {
      if (bitmis) o['walker.gd'] = p.kod['walker_goal.gd'];
      delete o['walker_goal.gd'];
    }
    if (p.id === 'g-hata') {
      if (bitmis) o['game.gd'] = p.kod['game_fixed.gd'];
      delete o['game_fixed.gd'];
    }
    Object.assign(o, sesler(p));
    if (p.id === 'g-ses') o['hero_frames.tres'] = kareler();
    const son = Object.fromEntries(Object.entries(o).map(([f, v]) => [yol(f), v]));
    son['README.txt'] = benioku(p, bitmis, son);
    return son;
  }

  /* ---------- zip: sıkıştırmasız, kitaplıksız ---------- */
  const CRC = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  const crc = b => {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  function zip(ds, klasor) {
    const enc = new TextEncoder(),
      par = [],
      mer = [];
    let yer = 0;
    const bas = (imza, orta, ad) => {
      const h = new Uint8Array(orta.length * 2 + 4),
        v = new DataView(h.buffer);
      v.setUint32(0, imza, true);
      orta.forEach((x, i) => v.setUint16(4 + i * 2, x, true));
      const t = new Uint8Array(h.length + ad.length);
      t.set(h);
      t.set(ad, h.length);
      return t;
    };
    const iki = x => [x & 0xffff, x >>> 16];
    for (const [f, s] of Object.entries(ds)) {
      const ad = enc.encode(klasor + '/' + f),
        b = typeof s === 'string' ? enc.encode(s) : s,
        c = iki(crc(b)),
        n = iki(b.length),
        ortak = [0x0800, 0, 0, 0x5c21, ...c, ...n, ...n, ad.length, 0];
      const y = bas(0x04034b50, [20, ...ortak], ad);
      mer.push(bas(0x02014b50, [20, 20, ...ortak, 0, 0, 0, 0, 0, ...iki(yer)], ad));
      par.push(y, b);
      yer += y.length + b.length;
    }
    const mb = mer.reduce((n, x) => n + x.length, 0),
      son = bas(0x06054b50, [0, 0, mer.length, mer.length, ...iki(mb), ...iki(yer), 0], new Uint8Array(0)),
      hepsi = [...par, ...mer, son];
    const out = new Uint8Array(hepsi.reduce((n, x) => n + x.length, 0));
    let i = 0;
    for (const x of hepsi) {
      out.set(x, i);
      i += x.length;
    }
    return out;
  }
  const paketAdi = (p, bitmis) => p.id.replace(/^g-/, '') + T(bitmis ? '-bitmis' : '-baslangic');
  const paket = (p, bitmis) => zip(dosyalar(p, bitmis), paketAdi(p, bitmis));
  root.GodotFiles = {
    resimler,
    sesler,
    tscn,
    tres,
    ayar,
    iskelet,
    dosyalar,
    zip,
    paket,
    paketAdi,
    gorselPaketi,
    gorselAdi,
    yol,
    klasorler,
    KLASOR,
    ANA,
  };
})(typeof window === 'undefined' ? globalThis : window);
