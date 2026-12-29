/* tree.js — sahne ağacı: yerleşik düğümler, _ready/_process sırası, gruplar, Timer, Tween, PackedScene, FileAccess.
   Godot 4.7'nin davranışı örnek alındı; çizim ve fizik yok. */
(function (root) {
  'use strict';
  const GD = root.GD,
    { F, V2, GObj, GClass, GSignal, Col, NATIVE, BUILTINS_X, OBJ_METHODS, Runtime } = GD;
  const fl = x => new F(x),
    num = GD.num,
    err = (m, l, takildi) => {
      const e = new GD.GDError(m, l || 0);
      if (takildi) e.takildi = true;
      throw e;
    };
  const DT = 1 / 60;

  /* find_child kalıbı: * her şeyin, ? tek harfin yerine geçer */
  function kalip(p, s) {
    let i = 0,
      j = 0,
      y = -1,
      k = 0;
    while (j < s.length) {
      if (p[i] === '*') {
        y = i++;
        k = j;
      } else if (i < p.length && (p[i] === '?' || p[i] === s[j])) {
        i++;
        j++;
      } else if (y >= 0) {
        i = y + 1;
        j = ++k;
      } else return false;
    }
    while (p[i] === '*') i++;
    return i === p.length;
  }

  /* ---------- türler ---------- */
  const def = (n, base, o) => {
    const d = (NATIVE[n] = Object.assign({ base, props: {}, signals: [], methods: {} }, o));
    if (d.consts) d.consts = duz(d.consts);
  };
  const duz = (...o) => Object.assign(Object.create(null), ...o);
  /* bir node'un içine en çok bu kadar node girer, durmayan döngü sayfayı kilitlemesin */
  const COCUK = 10000;
  def('RefCounted', null);
  def('Resource', 'RefCounted', {
    props: { resource_name: '', resource_path: '' },
    methods: {
      duplicate: (h, a) => {
        const c = h.rt.instantiate(h.o.cls, null, []);
        for (const [k, v] of h.o.f) if (sakli(h.o, k)) c.f.set(k, a[0] ? derin(h.rt, v) : v);
        for (const [k, v] of h.p) if (k !== 'resource_path') c.host.p.set(k, v);
        return c;
      },
      emit_changed: h => h.emit('changed'),
    },
    signals: ['changed'],
  });
  /* duplicate() yalnızca @export alanlarını kopyalar; düz var alanları baştaki değerine döner */
  const sakli = (o, ad) => {
    for (let c = o.cls; c; c = c.base) {
      const v = c.node.vars.find(x => x.name === ad);
      if (v) return !!v.sakli;
    }
    return false;
  };
  const derin = (rt, v) =>
    Array.isArray(v) || v instanceof GD.GDict
      ? (Array.isArray(v) ? GD.ARRAY_M : GD.DICT_M).duplicate(rt, v, [true])
      : v;
  def('Node', null, {
    props: { name: '', process_mode: 0, unique_name_in_owner: false },
    signals: ['ready', 'tree_entered', 'tree_exiting', 'tree_exited', 'child_entered_tree'],
    consts: {
      PROCESS_MODE_INHERIT: 0,
      PROCESS_MODE_PAUSABLE: 1,
      PROCESS_MODE_WHEN_PAUSED: 2,
      PROCESS_MODE_ALWAYS: 3,
      PROCESS_MODE_DISABLED: 4,
    },
    methods: {
      add_child: (h, a) => {
        const c = a[0];
        if (!(c instanceof GObj) || !(c.host instanceof Host)) err('add_child() bir node bekler');
        if (c.host.par)
          err('"' + c.host.p.get('name') + "\" node'unun zaten bir parent'ı var. Önce remove_child() ile ayır.");
        let ad = c.host.p.get('name') || '@' + c.host.type;
        if (h.kids.length >= COCUK)
          err(
            "Aynı node'un içinde " +
              COCUK.toLocaleString(root.DIL ? root.DIL.yerel() : 'tr-TR') +
              ' node oldu, durdurdum. Döngün durmadan node ekliyor olabilir.',
            0,
            true,
          );
        /* çocukların adları bir kümede durur, sıradaki boş sayı da akılda kalır: her eklemede bütün çocuklara bakılmaz */
        if (!h.adlar || h.adlar.size !== h.kids.length) {
          GD.yuk(h.kids.length);
          h.adlar = new Set(h.kids.map(k => k.host.p.get('name')));
          h.sira = new Map();
        }
        if (h.adlar.has(ad)) {
          const kok = ad.replace(/\d+$/, '');
          let i = h.sira.get(kok) || 2;
          while (h.adlar.has(kok + i)) i++;
          h.sira.set(kok, i);
          ad = kok + i;
        }
        c.host.p.set('name', ad);
        c.host.par = h.o;
        h.kids.push(c);
        h.adlar.add(ad);
        GD.yuk(20);
        if (h.inTree) {
          enter(h.rt, c);
          ready(h.rt, c);
        }
      },
      remove_child: (h, a) => {
        const i = h.kids.indexOf(a[0]);
        if (i < 0) err('remove_child(): bu node çocuğum değil');
        if (h.inTree) exit(h.rt, a[0]);
        h.kids.splice(i, 1);
        a[0].host.par = null;
      },
      reparent: (h, a) => {
        /* haritadaki yer korunur; ikinci değer false ise korunmaz */ const g =
          a[1] !== false && h.has('global_position') ? h.get('global_position') : null;
        h.par.host.call('remove_child', [h.o]);
        a[0].host.call('add_child', [h.o]);
        if (g) h.set('global_position', g);
      },
      get_child: (h, a) => {
        const i = a[0] < 0 ? h.kids.length + a[0] : a[0];
        if (!h.kids[i]) err('get_child(' + a[0] + '): böyle bir çocuk yok (çocuk sayısı ' + h.kids.length + ')');
        return h.kids[i];
      },
      get_children: h => h.kids.slice(),
      get_child_count: h => h.kids.length,
      get_parent: h => h.par,
      get_index: h => (h.par ? h.par.host.kids.indexOf(h.o) : -1),
      move_child: (h, a) => {
        h.kids.splice(h.kids.indexOf(a[0]), 1);
        h.kids.splice(a[1], 0, a[0]);
      },
      get_node: (h, a) => h.rt.getNode(h.o, a[0]),
      get_node_or_null: (h, a) => find(h.rt, h.o, a[0]),
      has_node: (h, a) => !!find(h.rt, h.o, a[0]),
      find_child: (h, a) => {
        const f = o => {
          GD.yuk(o.host.kids.length + 1);
          for (const k of o.host.kids) {
            if (kalip(a[0], k.host.p.get('name'))) return k;
            const r = f(k);
            if (r) return r;
          }
          return null;
        };
        return f(h.o);
      },
      get_path: h => yol(h.o),
      is_inside_tree: h => h.inTree,
      is_node_ready: h => !!h.rdy,
      get_tree: h => {
        if (!h.rt.tree) err('Bu çalışma ortamında scene tree yok; get_tree() kullanılamaz.');
        if (!h.inTree)
          err('Node henüz ağaçta değil: get_tree() ancak add_child() sonrasında, örn. _ready() içinde çalışır.');
        return h.rt.tree.obj;
      },
      queue_free: h => {
        h.o.freed = true;
        if (h.rt.tree) h.rt.tree.kill.push(h.o);
      },
      free: h => sil(h.rt, h.o),
      add_to_group: (h, a) => {
        h.groups.add(a[0]);
      },
      remove_from_group: (h, a) => {
        h.groups.delete(a[0]);
      },
      is_in_group: (h, a) => h.groups.has(a[0]),
      get_groups: h => [...h.groups],
      set_process: (h, a) => {
        h.proc = a[0];
      },
      set_physics_process: (h, a) => {
        h.phys = a[0];
      },
      is_processing: h => h.proc && h.rt.hasMethod(h.o, '_process'),
      create_tween: h => tween(h.rt, h.o),
      duplicate: h => {
        const c = h.rt.instantiate(h.o.cls, null, []);
        for (const [k, v] of h.p) c.host.p.set(k, v);
        for (const [k, v] of h.o.f) if (sakli(h.o, k)) c.f.set(k, v);
        h.groups.forEach(g => c.host.groups.add(g));
        for (const k of h.kids) c.host.call('add_child', [k.host.call('duplicate', [])]);
        return c;
      },
      get_viewport: h => h.rt.tree.root,
      set_input_as_handled: () => {},
      print_tree_pretty: h => {
        for (const l of agac(h.o)) h.rt.out(l);
      },
    },
  });
  def('Window', 'Node');
  def('CanvasItem', 'Node', {
    props: { visible: true, modulate: new Col(1, 1, 1), self_modulate: new Col(1, 1, 1), z_index: 0 },
    signals: ['visibility_changed', 'draw'],
    methods: {
      show: h => h.o.host.set('visible', true),
      hide: h => h.o.host.set('visible', false),
      queue_redraw: () => {},
      is_visible_in_tree: h => {
        for (let o = h.o; o; o = o.host.par) if (o.host.p.get('visible') === false) return false;
        return true;
      },
    },
  });
  def('Node2D', 'CanvasItem', {
    props: { position: new V2(0, 0), rotation: fl(0), scale: new V2(1, 1) },
    get: {
      global_position: h => {
        let x = 0,
          y = 0;
        for (let o = h.o; o; o = o.host.par) {
          const p = o.host.p.get('position');
          if (p) {
            x += p.x;
            y += p.y;
          }
        }
        return new V2(x, y);
      },
      rotation_degrees: h => fl((num(h.p.get('rotation')) * 180) / Math.PI),
      global_rotation: h => h.p.get('rotation'),
    },
    set: {
      global_position: (h, v) => {
        const g = h.par && h.par.host.has('global_position') ? h.par.host.get('global_position') : new V2(0, 0);
        h.p.set('position', new V2(v.x - g.x, v.y - g.y));
      },
      rotation_degrees: (h, v) => {
        h.p.set('rotation', fl((num(v) * Math.PI) / 180));
      },
      global_rotation: (h, v) => {
        h.p.set('rotation', v);
      },
    },
    methods: {
      look_at: (h, a) => {
        const g = h.get('global_position');
        h.p.set('rotation', fl(Math.atan2(a[0].y - g.y, a[0].x - g.x)));
      },
      rotate: (h, a) => {
        h.p.set('rotation', fl(num(h.p.get('rotation')) + num(a[0])));
      },
      translate: (h, a) => {
        const p = h.p.get('position');
        h.p.set('position', new V2(p.x + a[0].x, p.y + a[0].y));
      },
    },
  });
  def('Sprite2D', 'Node2D', { props: { texture: null, flip_h: false, flip_v: false, frame: 0 } });
  def('AnimatedSprite2D', 'Node2D', {
    props: { animation: 'default', flip_h: false, frame: 0 },
    signals: ['animation_finished'],
    methods: {
      play: (h, a) => {
        if (a.length) h.p.set('animation', a[0]);
        h.oynuyor = true;
      },
      stop: h => {
        h.oynuyor = false;
      },
      is_playing: h => !!h.oynuyor,
    },
  });
  def('AnimationPlayer', 'Node', {
    props: { current_animation: '' },
    signals: ['animation_finished'],
    methods: {
      play: (h, a) => {
        h.p.set('current_animation', a[0]);
      },
      stop: h => {
        h.p.set('current_animation', '');
      },
      is_playing: h => h.p.get('current_animation') !== '',
    },
  });
  def('Camera2D', 'Node2D', { props: { zoom: new V2(1, 1), offset: new V2(0, 0) } });
  /* set_collision_layer_value(3, true): katman numarası 1'den 32'ye, sayının o bitini açar kapatır */
  function katman(ad, o) {
    const bit = n => {
        if (!Number.isInteger(n) || n < 1 || n > 32) err('Çarpışma katmanının numarası 1 ile 32 arasında olmalı.');
        return 2 ** (n - 1);
      },
      var_ = (s, b) => Math.floor(s / b) % 2 === 1;
    o['set_' + ad + '_value'] = (h, a) => {
      const b = bit(a[0]),
        s = h.p.get(ad);
      if (var_(s, b) !== a[1]) h.set(ad, a[1] ? s + b : s - b);
    };
    o['get_' + ad + '_value'] = (h, a) => var_(h.p.get(ad), bit(a[0]));
    return o;
  }
  def('Marker2D', 'Node2D');
  def('CollisionShape2D', 'Node2D', { props: { disabled: false } });
  def('CollisionObject2D', 'Node2D', {
    props: { collision_layer: 1, collision_mask: 1 },
    methods: katman('collision_layer', katman('collision_mask', {})),
  });
  def('Area2D', 'CollisionObject2D', {
    props: { monitoring: true, monitorable: true },
    signals: ['body_entered', 'body_exited', 'area_entered', 'area_exited'],
  });
  def('PhysicsBody2D', 'CollisionObject2D');
  def('StaticBody2D', 'PhysicsBody2D');
  def('RigidBody2D', 'PhysicsBody2D', { props: { linear_velocity: new V2(0, 0) } });
  def('CharacterBody2D', 'PhysicsBody2D', {
    props: { velocity: new V2(0, 0) },
    methods: {
      move_and_slide: h => {
        const p = h.p.get('position'),
          v = h.p.get('velocity');
        h.p.set('position', new V2(p.x + v.x * DT, p.y + v.y * DT));
        return false;
      },
      is_on_floor: () => false,
      is_on_wall: () => false,
      is_on_ceiling: () => false,
      get_gravity: () => new V2(0, 980),
      get_wall_normal: () => new V2(0, 0),
    },
  });
  def('CanvasLayer', 'Node', {
    props: { layer: 1, visible: true },
    methods: { show: h => h.p.set('visible', true), hide: h => h.p.set('visible', false) },
  });
  def('AudioStreamPlayer', 'Node', {
    props: { playing: false, stream: null, volume_db: fl(0), pitch_scale: fl(1) },
    signals: ['finished'],
    methods: {
      play: h => {
        h.p.set('playing', true);
      },
      stop: h => {
        h.p.set('playing', false);
      },
    },
  });
  def('Timer', 'Node', {
    props: { wait_time: fl(1), one_shot: false, autostart: false, paused: false },
    signals: ['timeout'],
    get: { time_left: h => fl(Math.max(0, h.left || 0)) },
    methods: {
      start: (h, a) => {
        if (a.length && num(a[0]) > 0) h.p.set('wait_time', fl(num(a[0])));
        if (!h.inTree) err('Timer ağaçta değilken start() çalışmaz; önce add_child() yap.');
        h.left = num(h.p.get('wait_time'));
      },
      stop: h => {
        h.left = 0;
      },
      is_stopped: h => !(h.left > 0),
    },
  });
  def('Control', 'CanvasItem', {
    props: { position: new V2(0, 0), size: new V2(0, 0), tooltip_text: '' },
    signals: ['mouse_entered', 'mouse_exited', 'gui_input', 'focus_entered'],
    methods: { grab_focus: () => {} },
  });
  def('Label', 'Control', { props: { text: '' } });
  def('BaseButton', 'Control', {
    props: { disabled: false, button_pressed: false },
    signals: ['pressed', 'toggled', 'button_down', 'button_up'],
  });
  def('Button', 'BaseButton', { props: { text: '' } });
  def('LineEdit', 'Control', {
    props: { text: '', placeholder_text: '' },
    signals: ['text_changed', 'text_submitted'],
  });
  def('Range', 'Control', {
    props: { value: fl(0), min_value: fl(0), max_value: fl(100), step: fl(0.01) },
    signals: ['value_changed'],
    set: {
      value: (h, v) => {
        const st = num(h.p.get('step')),
          lo = num(h.p.get('min_value'));
        let x = num(v);
        if (st > 0) x = Math.round((x - lo) / st) * st + lo;
        x = +Math.min(Math.max(x, lo), num(h.p.get('max_value'))).toFixed(6);
        if (x !== num(h.p.get('value'))) {
          h.p.set('value', fl(x));
          h.emit('value_changed', fl(x));
        }
      },
      max_value: (h, v) => {
        h.p.set('max_value', fl(num(v)));
        if (num(h.p.get('value')) > num(v)) h.set('value', v);
      },
    },
  });
  def('ProgressBar', 'Range', { props: { step: fl(0.01) } });
  def('TextureProgressBar', 'Range');
  def('Slider', 'Range');
  def('HSlider', 'Slider');
  for (const n of ['Panel', 'ColorRect', 'TextureRect', 'Container'])
    def(
      n,
      'Control',
      n === 'ColorRect'
        ? { props: { color: new Col(1, 1, 1) } }
        : n === 'TextureRect'
          ? { props: { texture: null } }
          : {},
    );
  for (const n of [
    'PanelContainer',
    'BoxContainer',
    'MarginContainer',
    'GridContainer',
    'CenterContainer',
    'ScrollContainer',
  ])
    def(n, 'Container');
  def('VBoxContainer', 'BoxContainer');
  def('HBoxContainer', 'BoxContainer');
  def('PackedScene', 'Resource', { methods: { instantiate: h => h.rt.build(h.spec), can_instantiate: () => true } });
  def('SceneTree', null, {
    props: { paused: false, current_scene: null, root: null },
    signals: ['process_frame', 'physics_frame', 'node_added', 'node_removed'],
    methods: {
      create_timer: (h, a) => {
        const o = h.rt.instantiate(h.rt.nativeClass('SceneTreeTimer'));
        h.rt.tree.timers.push({ o, left: num(a[0]) });
        return o;
      },
      create_tween: h => tween(h.rt, null),
      get_nodes_in_group: (h, a) => gruptakiler(h.rt, a[0]),
      get_first_node_in_group: (h, a) => gruptakiler(h.rt, a[0])[0] || null,
      get_node_count_in_group: (h, a) => gruptakiler(h.rt, a[0]).length,
      has_group: (h, a) => gruptakiler(h.rt, a[0]).length > 0,
      call_group: (h, a, l) => {
        for (const n of gruptakiler(h.rt, a[0]))
          if (h.rt.hasMethod(n, a[1]) || n.host.hasMethod(a[1])) h.rt.callMethod(n, a[1], a.slice(2), l);
      },
      change_scene_to_file: (h, a) => {
        h.rt.tree.sahne = a[0];
        return 0;
      },
      reload_current_scene: h => {
        h.rt.tree.yenile = (h.rt.tree.yenile || 0) + 1;
        return 0;
      },
      quit: h => {
        h.rt.tree.bitti = true;
      },
    },
  });
  def('SceneTreeTimer', 'RefCounted', {
    signals: ['timeout'],
    get: {
      time_left: h => {
        const t = h.rt.tree.timers.find(x => x.o === h.o);
        return fl(t ? Math.max(0, t.left) : 0);
      },
    },
  });
  def('PropertyTweener', 'RefCounted', {
    methods: {
      set_trans: h => h.o,
      set_ease: h => h.o,
      set_delay: (h, a) => {
        h.adim.bekle = num(a[0]);
        return h.o;
      },
      from: (h, a) => {
        h.adim.a = a[0];
        return h.o;
      },
      as_relative: h => {
        h.adim.goreli = true;
        return h.o;
      },
    },
  });
  def('Tween', 'RefCounted', {
    signals: ['finished', 'step_finished', 'loop_finished'],
    consts: Object.fromEntries(
      [
        'TRANS_LINEAR',
        'TRANS_SINE',
        'TRANS_QUINT',
        'TRANS_QUART',
        'TRANS_QUAD',
        'TRANS_EXPO',
        'TRANS_ELASTIC',
        'TRANS_CUBIC',
        'TRANS_CIRC',
        'TRANS_BOUNCE',
        'TRANS_BACK',
        'TRANS_SPRING',
      ]
        .map((k, i) => [k, i])
        .concat(['EASE_IN', 'EASE_OUT', 'EASE_IN_OUT', 'EASE_OUT_IN'].map((k, i) => [k, i])),
    ),
    methods: {
      tween_property: (h, a) => ekle(h, { t: 'p', o: a[0], n: a[1], b: a[2], sure: num(a[3]) }),
      tween_interval: (h, a) => ekle(h, { t: 'i', sure: num(a[0]) }),
      tween_callback: (h, a) => ekle(h, { t: 'c', f: a[0], sure: 0 }),
      tween_method: (h, a) => ekle(h, { t: 'm', f: a[0], a: a[1], b: a[2], sure: num(a[3]) }),
      set_parallel: (h, a) => {
        h.par_ = a.length ? a[0] : true;
        return h.o;
      },
      parallel: h => {
        h.bir = 'par';
        return h.o;
      },
      chain: h => {
        h.bir = 'sira';
        return h.o;
      },
      set_trans: h => h.o,
      set_ease: h => h.o,
      set_loops: (h, a) => {
        h.tur = a.length ? a[0] : 0;
        return h.o;
      },
      kill: h => {
        h.olu = true;
      },
      is_running: h => !h.olu && h.i < h.gr.length,
      is_valid: h => !h.olu,
      stop: h => {
        h.dur = true;
      },
      pause: h => {
        h.dur = true;
      },
      play: h => {
        h.dur = false;
      },
    },
  });
  def('RandomNumberGenerator', 'RefCounted', {
    props: { seed: 0 },
    set: {
      seed: (h, v) => {
        h.p.set('seed', v);
        h.r = null;
      },
    },
    methods: {
      randomize: h => {
        h.set('seed', Date.now() & 0xffffff);
      },
      randf: h => fl(rng(h)),
      randf_range: (h, a) => fl(num(a[0]) + rng(h) * (num(a[1]) - num(a[0]))),
      randi_range: (h, a) => a[0] + Math.floor(rng(h) * (a[1] - a[0] + 1)),
      randi: h => Math.floor(rng(h) * 4294967296),
    },
  });
  const rng = h => {
    if (h.r == null) h.r = ((num(h.p.get('seed')) >>> 0) + 0x9e3779b9) >>> 0;
    let t = (h.r = (h.r + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  def('FileAccess', 'RefCounted', {
    consts: { READ: 1, WRITE: 2, READ_WRITE: 3 },
    methods: {
      store_string: (h, a) => {
        h.rt.fs.set(h.yol, h.rt.fs.get(h.yol) + a[0]);
        return true;
      },
      store_line: (h, a) => {
        h.rt.fs.set(h.yol, h.rt.fs.get(h.yol) + a[0] + '\n');
        return true;
      },
      get_as_text: h => h.rt.fs.get(h.yol),
      close: () => {},
    },
  });
  def('InputEvent', 'Resource', {
    methods: {
      is_action_pressed: (h, a) => h.ak === a[0] && h.bas,
      is_action_released: (h, a) => h.ak === a[0] && !h.bas,
      is_action: (h, a) => h.ak === a[0],
    },
  });
  def('InputEventAction', 'InputEvent', {
    props: { action: '', pressed: false },
    methods: {
      is_action_pressed: (h, a) => h.p.get('action') === a[0] && h.p.get('pressed'),
      is_action_released: (h, a) => h.p.get('action') === a[0] && !h.p.get('pressed'),
      is_action: (h, a) => h.p.get('action') === a[0],
    },
  });
  def('Texture2D', 'Resource');
  def('AudioStream', 'Resource');

  /* türün bütün üyeleri (kalıtımla) */
  const cache = Object.create(null);
  function full(n) {
    if (cache[n]) return cache[n];
    const d = NATIVE[n],
      b = d.base ? full(d.base) : { props: {}, methods: {}, signals: [], get: {}, set: {} };
    return (cache[n] = {
      props: duz(b.props, d.props),
      methods: duz(b.methods, d.methods),
      signals: b.signals.concat(d.signals),
      get: duz(b.get, d.get),
      set: duz(b.set, d.set),
    });
  }
  class Host {
    constructor(rt, type) {
      this.rt = rt;
      this.type = type;
      this.d = full(type);
      this.p = new Map(Object.entries(this.d.props));
      this.kids = [];
      this.par = null;
      this.inTree = false;
      this.groups = new Set();
      this.proc = this.phys = true;
      this.o = null;
      if (type === 'Tween') {
        this.gr = [];
        this.i = 0;
        this.gecen = 0;
      }
    }
    bind(o) {
      this.o = o;
      for (const s of this.d.signals) o.sig.set(s, new GSignal(s));
    }
    has(n) {
      return this.p.has(n) || n in this.d.get;
    }
    get(n) {
      return this.d.get[n] ? this.d.get[n](this) : this.p.get(n);
    }
    set(n, v) {
      const e = this.p.get(n),
        t = GD.typeName(e);
      if (e !== null && e !== undefined && ['int', 'float', 'String', 'bool', 'Vector2'].includes(t))
        v = this.rt.conv(t, v, 0);
      if (this.d.set[n]) return this.d.set[n](this, v);
      if (n in this.d.get && !this.p.has(n)) err('"' + n + '" salt okunur');
      this.p.set(n, v);
      if (n === 'name' && this.par) this.par.host.adlar = null;
      if (n === 'visible' && e !== v) this.emit('visibility_changed');
    }
    hasMethod(n) {
      return Object.prototype.hasOwnProperty.call(this.d.methods, n);
    }
    call(n, a) {
      return this.d.methods[n](this, a || []);
    }
    emit(s, ...a) {
      const g = this.o.sig.get(s);
      if (g) this.rt.callMethod(g, 'emit', a, 0);
    }
  }
  Runtime.prototype.mkHost = function (n) {
    return new Host(this, n);
  };

  /* ---------- ağaç ---------- */
  const kids = o => o.host.kids.slice();
  function enter(rt, o) {
    o.host.inTree = true;
    if (rt.hasMethod(o, '_enter_tree')) rt.call(o, '_enter_tree', []);
    o.host.emit('tree_entered');
    for (const k of kids(o)) enter(rt, k);
  }
  function ready(rt, o) {
    for (const k of kids(o)) ready(rt, k);
    const h = o.host;
    if (h.rdy) return;
    h.rdy = true;
    rt.onready(o);
    if (h.type === 'Timer' && h.p.get('autostart')) h.call('start');
    if (rt.hasMethod(o, '_ready')) rt.call(o, '_ready', []);
    h.emit('ready');
  }
  Runtime.prototype.onready = function (o) {
    const r = o.ready;
    if (!r) return;
    o.ready = null;
    for (const [v, c] of r) {
      const x = GD.evalIn(this, v.expr, o, c);
      o.f.set(v.name, this.conv(v.type, x, v.line, v.expr));
    }
  };
  function exit(rt, o) {
    for (const k of kids(o)) exit(rt, k);
    o.host.emit('tree_exiting');
    if (rt.hasMethod(o, '_exit_tree')) rt.call(o, '_exit_tree', []);
    o.host.inTree = false;
    o.host.emit('tree_exited');
  }
  function sil(rt, o) {
    if (o.dead) return;
    if (o.host.inTree) exit(rt, o);
    if (o.host.par) {
      const k = o.host.par.host.kids;
      k.splice(k.indexOf(o), 1);
    }
    const f = x => {
      x.dead = x.freed = true;
      x.host.kids.forEach(f);
    };
    f(o);
  }
  function yol(o) {
    const a = [];
    for (; o; o = o.host.par) a.unshift(o.host.p.get('name'));
    return '/' + a.join('/');
  }
  function agac(o, on, son) {
    const p = o.host.p.get('name') + ' (' + o.host.type + ')';
    const out = [on === undefined ? p : on + (son ? '└ ' : '├ ') + p];
    const k = o.host.kids;
    k.forEach((c, i) => out.push(...agac(c, on === undefined ? '' : on + (son ? '   ' : '│  '), i === k.length - 1)));
    return out;
  }
  function* gez(o) {
    GD.yuk(1);
    yield o;
    for (const k of kids(o)) yield* gez(k);
  }
  function gruptakiler(rt, g) {
    const r = [];
    for (const o of gez(rt.tree.root)) if (o.host.groups.has(g)) r.push(o);
    return r;
  }
  function find(rt, o, path) {
    let c = o;
    if (path.startsWith('/')) {
      c = rt.tree.root;
      const s = path.slice(1).split('/');
      if (s[0] !== 'root') return null;
      path = s.slice(1).join('/');
      if (!path) return c;
    }
    for (const s of path.split('/')) {
      if (!c) return null;
      if (s === '..') c = c.host.par;
      else if (s === '.' || s === '') continue;
      else if (s[0] === '%') {
        let k = c;
        while (k.host.par && k !== rt.tree.root && !k.host.kok) k = k.host.par;
        c = [...gez(k)].find(x => x.host.p.get('unique_name_in_owner') && x.host.p.get('name') === s.slice(1));
      } else c = c.host.kids.find(k => k.host.p.get('name') === s);
    }
    return c || null;
  }
  Runtime.prototype.getNode = function (o, path, line) {
    if (!(o.host instanceof Host)) err('Bu nesne bir node değil', line);
    const r = find(this, o, path);
    if (!r)
      err(
        'Node bulunamadı: "' +
          path +
          '" ("' +
          o.host.p.get('name') +
          '" node\'una göre). Adı ve yolu kontrol et; _ready() öncesinde erişiyorsan @onready kullan.',
        line,
      );
    return r;
  };

  /* ---------- tween ---------- */
  function tween(rt, o) {
    const t = rt.instantiate(rt.nativeClass('Tween'));
    t.host.sahip = o;
    if (!rt.tree) err('Tween için scene tree gerekir');
    rt.tree.tweens.push(t);
    return t;
  }
  function ekle(h, a) {
    const par = h.bir ? h.bir === 'par' : h.par_;
    h.bir = null;
    if (par && h.gr.length) h.gr[h.gr.length - 1].push(a);
    else h.gr.push([a]);
    a.gecen = 0;
    const p = h.rt.instantiate(h.rt.nativeClass('PropertyTweener'));
    p.host.adim = a;
    return p;
  }
  const ara = (a, b, t) =>
    a instanceof V2
      ? new V2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)
      : a instanceof Col
        ? new Col(...a.c.map((x, i) => x + (b.c[i] - x) * t))
        : typeof a === 'number' && typeof b === 'number' && t >= 1
          ? b
          : fl(num(a) + (num(b) - num(a)) * t);
  function tweenStep(rt, h, dt) {
    if (h.dur || h.olu || (h.sahip && h.sahip.dead)) {
      if (h.sahip && h.sahip.dead) h.olu = true;
      return;
    }
    while (h.i < h.gr.length) {
      let bitti = true,
        artan = dt;
      for (const a of h.gr[h.i]) {
        if (a.son) continue;
        if (a.o && a.o.dead) {
          a.son = true;
          continue;
        }
        const once = a.gecen;
        a.gecen += dt;
        const top = (a.bekle || 0) + a.sure;
        if (a.gecen < (a.bekle || 0)) {
          bitti = false;
          continue;
        }
        const t = a.sure > 0 ? Math.min(1, (a.gecen - (a.bekle || 0)) / a.sure + 1e-9) : 1;
        if (a.t === 'p') {
          const [n, alt] = a.n.split(':');
          if (a.a === undefined) a.a = rt.getAttr(a.o, n);
          let v;
          if (alt) {
            const b = a.a,
              x = ara(alt === 'x' || alt === 'y' ? fl(b[alt]) : fl(b.c['rgba'.indexOf(alt)]), a.b, t);
            v =
              b instanceof V2
                ? b.with(alt, x)
                : new Col(...b.c.map((y, i) => (i === 'rgba'.indexOf(alt) ? num(x) : y)));
          } else {
            const b = a.goreli
              ? ara(a.a, a.a, 0) && (a.a instanceof V2 ? new V2(a.a.x + a.b.x, a.a.y + a.b.y) : fl(num(a.a) + num(a.b)))
              : a.b;
            v = ara(a.a, b, t);
          }
          OBJ_METHODS.set(rt, a.o, [n, v], 0);
        }
        if (a.t === 'm') rt.callValue(a.f, [ara(a.a, a.b, t)], 0);
        if (t >= 1) {
          a.son = true;
          if (a.t === 'c') rt.callValue(a.f, [], 0);
          artan = Math.min(artan, Math.max(0, a.gecen - Math.max(top, once)));
        } else bitti = false;
      }
      if (!bitti) return;
      h.i++;
      dt = artan;
      if (h.i >= h.gr.length && h.tur !== undefined && (h.tur === 0 || --h.tur > 0)) {
        h.i = 0;
        for (const g of h.gr)
          for (const a of g) {
            a.son = false;
            a.gecen = 0;
          }
        if (dt <= 1e-9) return;
      }
    }
    h.olu = true;
    h.emit('finished');
  }

  /* ---------- sahne kurma ve zaman ----------
   Tarif: [ad, tür, {özellik…, script: 'kaynak' | '@' (öğrencinin betiği), grup: [...], tek: true}, [çocuklar]] */
  Runtime.prototype.makeTree = function (o) {
    o = o || {};
    const t = (this.tree = { timers: [], tweens: [], later: [], kill: [], obj: null, root: null });
    t.root = this.instantiate(this.nativeClass('Window'));
    t.root.host.p.set('name', 'root');
    t.root.host.inTree = true;
    t.obj = this.instantiate(this.nativeClass('SceneTree'));
    t.obj.host.p.set('root', t.root);
    this.scripts = new Map();
    this.scenes = o.sahneler || this.scenes;
    for (const [n, src] of Object.entries(o.siniflar || {})) this.load(GD.parse(src));
    for (const [n, src] of Object.entries(o.autoload || {})) {
      const c = src === '@' ? this.user : this.load(GD.parse(src));
      const a = this.instantiate(c);
      a.host.p.set('name', n);
      this.globals.set(n, a);
      if (src === '@') this.inst = a;
      t.root.host.call('add_child', [a]);
    }
    return t;
  };
  const DEGER = v =>
    Array.isArray(v) && v.length === 2 && v.every(x => typeof x === 'number') ? new V2(v[0], v[1]) : v;
  Runtime.prototype.build = function (spec, ust) {
    const [ad, tur, oz, coc] = [spec[0], spec[1], spec[2] || {}, spec[3] || []];
    let c;
    if (oz.script) {
      if (oz.script === '@') c = this.user;
      else {
        c = this.scripts.get(oz.script);
        if (!c) this.scripts.set(oz.script, (c = this.load(GD.parse(oz.script))));
      }
    } else c = this.nativeClass(tur);
    const o = this.instantiate(c);
    if (!(o.host instanceof Host)) err("Script bir node'u genişletmeli: ilk satıra extends " + tur + ' yaz');
    if (oz.script === '@' && !this.inst) this.inst = o;
    o.host.p.set('name', ad);
    if (!ust) o.host.kok = true;
    for (const k in oz) {
      if (k === 'script') continue;
      if (k === 'grup') oz.grup.forEach(g => o.host.groups.add(g));
      else if (k === 'tek') o.host.p.set('unique_name_in_owner', true);
      else OBJ_METHODS.set(this, o, [k, DEGER(oz[k])], 0);
    }
    for (const k of coc) o.host.call('add_child', [this.build(k, o)]);
    return o;
  };
  Runtime.prototype.addRoot = function (o) {
    this.tree.obj.host.p.set('current_scene', o);
    this.tree.root.host.call('add_child', [o]);
    this.flush();
  };
  Runtime.prototype.flush = function () {
    const t = this.tree;
    for (let n = 0; t.later.length && n < 1000; n++) t.later.shift()();
    for (const o of t.kill.splice(0)) sil(this, o);
  };
  const calisir = (o, dur) => {
    for (let k = o; k; k = k.host.par) {
      const m = k.host.p.get('process_mode');
      if (m === 3) return true;
      if (m === 4) return false;
      if (m === 2) return dur;
      if (m === 1) return !dur;
    }
    return !dur;
  };
  Runtime.prototype.frame = function () {
    const t = this.tree,
      dt = fl(DT);
    let dur = t.obj.host.p.get('paused');
    this.time += DT;
    const calis = o => calisir(o, dur);
    for (const [fn, bay] of [
      ['_physics_process', 'phys'],
      ['_process', 'proc'],
    ]) {
      t.obj.host.emit(bay === 'phys' ? 'physics_frame' : 'process_frame');
      for (const o of [...gez(t.root)])
        if (!o.dead && o.host.inTree && o.host[bay] && calis(o)) {
          if (this.hasMethod(o, fn)) this.call(o, fn, [dt]);
          const h = o.host;
          if (bay === 'proc' && h.type === 'Timer' && h.left > 0 && !h.p.get('paused')) {
            h.left -= DT;
            if (h.left <= 1e-6) {
              h.left = h.p.get('one_shot') ? 0 : h.left + num(h.p.get('wait_time'));
              h.emit('timeout');
            }
          }
        }
      this.flush();
      dur = t.obj.host.p.get('paused');
    }
    for (const x of t.timers.slice()) {
      x.left -= DT;
      if (x.left <= 1e-6) {
        t.timers.splice(t.timers.indexOf(x), 1);
        x.o.host.emit('timeout');
      }
    }
    if (!dur)
      for (const w of t.tweens.slice()) {
        tweenStep(this, w.host, DT);
        if (w.host.olu) t.tweens.splice(t.tweens.indexOf(w), 1);
      }
    this.flush();
  };
  Runtime.prototype.advance = function (sn) {
    for (let i = 0, n = Math.round(sn * 60); i < n; i++) this.frame();
  };
  /* Bekleyen bir iş (zamanlayıcı, tween) var mı? */
  Runtime.prototype.pending = function () {
    const t = this.tree;
    if (
      ['process_frame', 'physics_frame'].some(n => {
        const s = t.obj.sig.get(n);
        return s && s.once.length > 0;
      })
    )
      return true;
    return (
      t.timers.length > 0 ||
      t.tweens.length > 0 ||
      [...gez(t.root)].some(o => o.host.type === 'Timer' && o.host.left > 0)
    );
  };
  Runtime.prototype.input_ = function (ak, bas) {
    const e = this.instantiate(this.nativeClass('InputEvent'));
    e.host.ak = ak;
    e.host.bas = bas !== false;
    let duyan = false;
    for (const f of ['_input', '_unhandled_input'])
      for (const o of [...gez(this.tree.root)])
        if (!o.dead && calisir(o, this.tree.obj.host.p.get('paused')) && this.hasMethod(o, f)) {
          duyan = true;
          this.call(o, f, [e]);
        }
    this.flush();
    /* basışı _process içinde Input ile okuyan kod: tuş bir kare basılı görünür */
    if (!duyan) {
      const el = new Set(this.input.held);
      if (e.host.bas) el.add(ak);
      else el.delete(ak);
      this.input.frame(el);
      this.frame();
      this.input.frame(el);
    }
  };

  const sahneYukle = (rt, a, line) => {
    const y = a[0];
    if (!rt.scenes[y]) err('Dosya bulunamadı: "' + y + '"', line);
    const s = rt.instantiate(rt.nativeClass('PackedScene'));
    s.host.spec = rt.scenes[y];
    s.host.p.set('resource_path', y);
    return s;
  };
  Object.assign(BUILTINS_X, {
    preload: sahneYukle,
    load: sahneYukle,
    _ilerle: (rt, a) => {
      rt.advance(num(a[0]));
    },
    _tus: (rt, a) => {
      rt.input_(a[0], a.length > 1 ? a[1] : true);
    },
  });
  /* sınıf üzerinden çağrılan yerleşikler */
  const cm = Runtime.prototype.callMethod;
  Runtime.prototype.callMethod = function (o, name, args, line) {
    if (o instanceof GClass && o.native === 'FileAccess' && name !== 'new') {
      if (name === 'file_exists') return this.fs.has(args[0]);
      if (name === 'open') {
        const w = args[1] === 2;
        if (!w && !this.fs.has(args[0])) return null;
        if (w) this.fs.set(args[0], '');
        const f = this.instantiate(o);
        f.host.yol = args[0];
        return f;
      }
      if (name === 'get_file_as_string') return this.fs.get(args[0]) || '';
    }
    return cm.call(this, o, name, args, line);
  };
  GD.agac = agac;
  GD.Host = Host;
})(typeof window !== 'undefined' ? window : globalThis);
