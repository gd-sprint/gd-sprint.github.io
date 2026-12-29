/* editor.js — telefon için GDScript editörü: renklendirme, öneri çubuğu, simge çubuğu, kendi geri al/yinele geçmişi, canlı hata işareti. */
(function (root) {
  'use strict';
  const GD = root.GD;
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const KW =
    'var const func return if elif else for in while break continue pass match true false null and or not class extends signal enum self'.split(
      ' ',
    );
  const KWS = new Set(KW),
    TYPES = new Set('int float bool String Array Dictionary Vector2 Vector2i Node CharacterBody2D Input'.split(' '));
  const NOARG = new Set(
    'size is_empty clear reverse sort duplicate keys values pop_back pop_front length normalized to_upper to_lower move_and_slide is_on_floor is_on_wall is_on_wall_only is_on_ceiling get_wall_normal randf randi front back shuffle max min'
      .split(' ')
      .filter(x => x !== 'max' && x !== 'min'),
  );
  const BODY = [
    'velocity',
    'position',
    'move_and_slide',
    'is_on_floor',
    'is_on_wall',
    'is_on_wall_only',
    'is_on_ceiling',
    'get_wall_normal',
  ];
  const FUNCS = Object.keys(GD.BUILTINS),
    METH = [
      ...new Set([
        ...Object.keys(GD.ARRAY_M),
        ...Object.keys(GD.DICT_M),
        ...Object.keys(GD.STR_M),
        ...Object.keys(GD.VEC_M),
        'emit',
        'connect',
        'new',
        'x',
        'y',
      ]),
    ];
  const COMMON = [
    'append',
    'size',
    'has',
    'get',
    'is_empty',
    'x',
    'y',
    'filter',
    'map',
    'emit',
    'connect',
    'normalized',
    'distance_to',
    'direction_to',
    'length',
    'erase',
    'keys',
    'pop_front',
    'remove_at',
    'add_child',
    'queue_free',
    'instantiate',
    'global_position',
    'text',
  ];
  const INPUT = ['get_axis', 'is_action_pressed', 'is_action_just_pressed', 'is_action_just_released', 'get_vector'],
    ACT = ['ui_left', 'ui_right', 'ui_up', 'ui_down', 'ui_cancel', 'ui_accept', 'jump', 'dash', 'attack'],
    VEC = ['ZERO', 'LEFT', 'RIGHT', 'UP', 'DOWN', 'ONE'];
  const PROPS = new Set(['x', 'y', 'velocity', 'position', 'global_position', 'text', ...VEC]);
  const NODE = [
    'add_child',
    'queue_free',
    'get_node',
    'get_children',
    'get_child_count',
    'get_tree',
    'create_tween',
    'is_instance_valid',
    'position',
    'global_position',
    'await',
    'preload',
  ];
  const SNIP = [
    ['var', 'var '],
    ['func', 'func '],
    ['if', 'if '],
    ['for', 'for '],
    ['return', 'return '],
    ['print()', 'print()'],
    ['while', 'while '],
    ['else:', 'else:'],
    ['in range()', 'in range()'],
  ];
  const SYMS = [
    ['⇥', '\t', 'Tab'],
    ['⇤', 'OUT', 'Girintiyi azalt'],
    ['↶', 'UNDO', 'Geri al'],
    ['↷', 'REDO', 'Yinele'],
    ['( )', '()'],
    ['[ ]', '[]'],
    [':', ':'],
    ['" "', '""'],
    ['=', ' = '],
    ['.', '.'],
    [',', ', '],
    ['_', '_'],
    ['+', ' + '],
    ['-', ' - '],
    ['*', ' * '],
    ['/', ' / '],
    ['<', ' < '],
    ['>', ' > '],
    ['{ }', '{}'],
    ['!', '!'],
    ['%', '%'],
    ['#', '# '],
    ['Uzun satırı böl', 'SAR', 'Uzun satırları böl'],
  ];
  const TOK = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b\d[\d_]*(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)/gu;
  function hl(src) {
    let o = '',
      p = 0,
      m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(src))) {
      o += esc(src.slice(p, m.index));
      p = TOK.lastIndex;
      const w = m[0],
        c = m[1]
          ? 'c'
          : m[2]
            ? 's'
            : m[3]
              ? 'n'
              : KWS.has(w)
                ? 'k'
                : TYPES.has(w)
                  ? 't'
                  : src[p] === '('
                    ? 'f'
                    : /^[A-ZÇĞİÖŞÜ_0-9]{2,}$/.test(w)
                      ? 'n'
                      : '';
      o += c ? `<i class="${c}">${esc(w)}</i>` : esc(w);
    }
    return o + esc(src.slice(p)) + '\n';
  }
  /* imlecin solundaki metne göre öneriler: {pre, list:[[etiket, eklenecek]]} */
  function suggest(src, pos) {
    const ls = src.lastIndexOf('\n', pos - 1) + 1,
      line = src.slice(ls, pos);
    let q = '',
      i = 0;
    for (; i < line.length; i++) {
      const c = line[i];
      if (q) {
        if (c === '\\') i++;
        else if (c === q) q = '';
      } else if (c === '"' || c === "'") q = c;
      else if (c === '#') return { pre: '', list: [] };
    }
    const pre = (line.match(/[\p{L}_][\p{L}\p{N}_]*$/u) || [''])[0],
      before = line.slice(0, line.length - pre.length);
    const pick = a => a.filter(w => w.startsWith(pre) && w !== pre).slice(0, 12);
    if (q) return { pre, list: /Input\.\w+\([^)]*$/.test(line) ? pick(ACT).map(w => [w, w]) : [] };
    const fn = w => [w + '()', w + '()'];
    if (/(^|[^\d\s])\.$/.test(before) || /[\p{L}_)\]"]\d*\.$/u.test(before)) {
      if (/\bInput\.$/.test(before)) return { pre, list: pick(INPUT).map(fn) };
      if (/\bVector2i?\.$/.test(before)) return { pre, list: pick(VEC).map(w => [w, w]) };
      const en = before.match(/([\p{L}_][\p{L}\p{N}_]*)\.$/u),
        em = en && src.match(new RegExp('enum\\s+' + en[1] + '\\s*\\{([^}]*)\\}'));
      if (em)
        return {
          pre,
          list: pick(
            em[1]
              .split(',')
              .map(x => x.split('=')[0].trim())
              .filter(Boolean),
          ).map(w => [w, w]),
        };
      return {
        pre,
        list: pick([...new Set([...COMMON, ...(pre ? METH : [])])]).map(w => (PROPS.has(w) ? [w, w] : fn(w))),
      };
    }
    if (!pre) return { pre, list: SNIP.map(s => s.slice()) };
    if (/\b(var|const|func|class|enum|signal|for)\s+$/.test(before))
      return {
        pre,
        list:
          pre === 'i'
            ? []
            : pick(/func\s+$/.test(before) ? ['_ready', '_physics_process', '_process', '_init'] : []).map(w => [
                w,
                w === '_ready' || w === '_init' ? w + '():' : w + '(delta):',
              ]),
      };
    const funcs = new Set([...src.matchAll(/func\s+([\p{L}_][\p{L}\p{N}_]*)/gu)].map(m => m[1]));
    const own = new Set();
    const rest = src.slice(0, pos - pre.length) + ' ' + src.slice(pos).replace(/^[\p{L}\p{N}_]+/u, '');
    for (const m of rest.replace(/#[^\n]*|"[^"\n]*"|'[^'\n]*'/g, ' ').matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu))
      if (m[0].length > 2 && !KWS.has(m[0])) own.add(m[0]);
    /* deyim başlatan sözcükler yalnızca satır başında önerilir */
    const kw = before.trim()
      ? KW.filter(w => /^(and|or|not|in|if|else|true|false|null|self|func|pass|return)$/.test(w))
      : KW;
    const all = [
      ...new Set([
        ...own,
        ...kw,
        ...(/CharacterBody2D/.test(src) ? BODY : []),
        ...(/extends \w*(Node|Area|Body|Control|Layer|Label)|\$|@onready/.test(src) ? NODE : []),
        ...TYPES,
        ...FUNCS,
      ]),
    ];
    const isF = w =>
      funcs.has(w) ||
      (GD.BUILTINS[w] && !TYPES.has(w)) ||
      ((BODY.includes(w) || NODE.includes(w)) && !PROPS.has(w) && w !== 'await');
    return {
      pre,
      list: pick(all)
        .map(w =>
          /^_(ready|physics_process|process)$/.test(w)
            ? null
            : isF(w)
              ? fn(w)
              : [
                  w,
                  /^(var|const|func|return|if|elif|for|in|while|match|and|or|not|class|extends|signal|enum)$/.test(w)
                    ? w + ' '
                    : w === 'else'
                      ? 'else:'
                      : w,
                ],
        )
        .filter(Boolean),
    };
  }

  const SAR = 'gdkoc.sar';
  /* iPhone'da textarea yazının iki yanına kaldırılamayan bir boşluk koyar. Ölçülür ki alttaki renkli yazıyla aynı yerden bölünsün. */
  let icBos = -1;
  function icBosluk(host) {
    if (icBos >= 0) return icBos;
    const t = document.createElement('textarea'),
      s = document.createElement('span'),
      st =
        'position:absolute;visibility:hidden;left:0;top:0;font:16px/20px monospace;letter-spacing:0;padding:0;border:0;margin:0;';
    s.style.cssText = st + 'white-space:pre';
    s.textContent = t.value = 'aaaaaaaaaa';
    t.style.cssText =
      st +
      'height:0;min-height:0;white-space:pre-wrap;overflow-wrap:break-word;overflow:hidden;box-sizing:content-box;resize:none';
    host.append(s, t);
    const w = Math.ceil(s.getBoundingClientRect().width);
    let e = 0;
    if (w) {
      for (; e < 13; e++) {
        t.style.width = w + e + 'px';
        if (t.scrollHeight < 30) break;
      }
      icBos = e > 12 ? 0 : e >> 1;
    }
    s.remove();
    t.remove();
    return Math.max(icBos, 0);
  }
  function Editor(host, code, onChange, onRun, ders) {
    host.innerHTML = `<div class="edbar"><div class="sugr"><div class="sug" data-dil="yok" aria-label="Öneriler"></div>${onRun ? '<button type="button" class="ekrun" aria-label="Kodu çalıştır"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500l12 7.500-12 7.500z" fill="currentColor"/></svg></button>' : ''}</div><div class="syms" role="toolbar" aria-label="Simgeler">${SYMS.map((s, i) => `<button type="button" data-i="${i}" aria-label="${esc(s[2] || s[0])}">${esc(s[0])}</button>`).join('')}</div></div>
    <div class="ed"><pre class="gut" aria-hidden="true"></pre><div class="edc"><div class="errln" hidden></div><pre class="hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Kod editörü. Çıkmak için Escape, sonra Tab. Çalıştırmak için Ctrl ve Enter."></textarea></div></div><p class="edmsg" role="status" hidden></p>`;
    const $ = s => host.querySelector(s),
      ta = $('textarea'),
      gut = $('.gut'),
      pre = $('.hl'),
      errEl = $('.errln'),
      msg = $('.edmsg'),
      sug = $('.sug');
    ta.value = code;
    let errLine = 0,
      soft = false,
      chk = 0,
      H = [{ v: code, a: 0, b: 0 }],
      hi = 0,
      lastT = 0,
      lines = -1;
    let dokun = false; /* düğmeyle yazılırken imlecin satırı işaretli durur */
    const lh = () => parseFloat(getComputedStyle(ta).lineHeight) || 25;
    /* sar: uzun satır yana taşmaz, altına bölünür. Telefonda açık başlar, seçim bu cihazda kalır. */
    let sar = root.innerWidth < 700;
    try {
      const s = localStorage.getItem(SAR);
      if (s) sar = s === '1';
    } catch (e) {
      /* yok */
    }
    const ed = $('.ed'),
      sarBtn = $(`[data-i="${SYMS.findIndex(s => s[1] === 'SAR')}"]`);
    const sarKur = () => {
      const ic = icBosluk(document.body);
      ta.style.marginInline = -ic + 'px';
      ta.style.width = `calc(100% + ${ic * 2}px)`;
      ed.classList.toggle('sar', sar);
      ta.wrap = sar ? 'soft' : 'off';
      sarBtn.setAttribute('aria-pressed', sar);
      lines = -1;
      if (sar) {
        ta.scrollLeft = 0;
        pre.style.transform = '';
      }
    };
    /* bölünmüş satırların yüksekliği ölçülür, numaralar ve hata çizgisi ona göre yerleşir */
    const fitSar = () => {
      const v = ta.value,
        n = v.split('\n').length;
      lines = n;
      pre.innerHTML = hl(v)
        .replace(/\n$/, '')
        .split('\n')
        .map(l => `<div>${l || ' '}</div>`)
        .join('');
      const h = lh(),
        kat = [...pre.children].map(d => Math.max(1, Math.round(d.offsetHeight / h)));
      gut.innerHTML = kat
        .map(
          (k, i) =>
            `<span class="${i + 1 === errLine ? (soft ? 'warn' : 'err') : dokun && i + 1 === caretLine() ? 'imlec' : ''}">${i + 1}</span>` +
            '\n<i>↪</i>'.repeat(k - 1),
        )
        .join('\n');
      ta.style.height = Math.max(kat.reduce((a, b) => a + b, 0) * h + 40, 220) + 'px';
      errEl.hidden = !errLine || errLine > n;
      errEl.className = 'errln' + (soft ? ' warn' : '');
      if (!errEl.hidden) {
        errEl.style.top = 12 + kat.slice(0, errLine - 1).reduce((a, b) => a + b, 0) * h + 'px';
        errEl.style.height = kat[errLine - 1] * h + 'px';
      }
    };
    const fit = () => {
      if (sar) return fitSar();
      errEl.style.height = '';
      const v = ta.value,
        n = v.split('\n').length;
      if (n !== lines) {
        lines = n;
        gut.innerHTML = Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join('\n');
        ta.style.height = Math.max(n * lh() + 40, 220) + 'px';
      }
      [...gut.children].forEach((s, i) => {
        s.className = i + 1 === errLine ? (soft ? 'warn' : 'err') : dokun && i + 1 === caretLine() ? 'imlec' : '';
      });
      pre.innerHTML = hl(v);
      errEl.hidden = !errLine || errLine > n;
      errEl.className = 'errln' + (soft ? ' warn' : '');
      if (errLine) errEl.style.top = 12 + (errLine - 1) * lh() + 'px';
    };
    const setErr = (l, m, sf) => {
      errLine = l || 0;
      soft = !!sf;
      msg.hidden = !m;
      msg.textContent = m || '';
      fit();
    };
    const caretLine = () => ta.value.slice(0, ta.selectionStart).split('\n').length;
    const check = () => {
      let l = 0,
        m = '';
      try {
        const pr = GD.parse(ta.value),
          h = window.GDDenetle && window.GDDenetle.denetle(pr, ders);
        if (h) throw h;
      } catch (e) {
        l = e.line > 0 ? e.line : 0;
        m = e.message;
      }
      if (l && l === caretLine() && document.activeElement === ta) return; /* yazılmakta olan satıra karışma */
      if (l) setErr(l, 'Satır ' + l + ': ' + m, true);
      else if (soft) setErr(0);
    };
    const showSug = () => {
      const s = suggest(ta.value, ta.selectionStart);
      sug.innerHTML = s.list
        .map(
          (x, i) =>
            `<button type="button" data-s="${i}">${s.pre && x[0].startsWith(s.pre) ? '<b>' + esc(s.pre) + '</b>' + esc(x[0].slice(s.pre.length)) : esc(x[0])}</button>`,
        )
        .join('');
      sug.scrollLeft = 0;
      sug.s = s;
    };
    const push = () => {
      const now = Date.now(),
        top = H[hi],
        st = { v: ta.value, a: ta.selectionStart, b: ta.selectionEnd };
      if (st.v === top.v) return;
      const small = Math.abs(st.v.length - top.v.length) === 1 && !/\s/.test(st.v[st.a - 1] || ' ');
      H = H.slice(0, hi + 1);
      if (small && now - lastT < 700 && hi > 0) H[hi] = st;
      else {
        H.push(st);
        if (H.length > 200) H.shift();
      }
      hi = H.length - 1;
      lastT = now;
    };
    const changed = () => {
      if (errLine && !soft) setErr(0);
      else fit();
      onChange(ta.value);
      showSug();
      clearTimeout(chk);
      chk = setTimeout(check, 900);
    };
    const jump = d => {
      const n = hi + d;
      if (n < 0 || n >= H.length) return;
      hi = n;
      lastT = 0;
      ta.value = H[hi].v;
      ta.focus();
      ta.setSelectionRange(H[hi].a, H[hi].b);
      changed();
    };
    const ins = t => {
      ta.focus();
      ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end');
      push();
      changed();
    };

    if (onRun) $('.ekrun').addEventListener('click', onRun);
    /* Klavye açıkken üst başlık çekilir, koda yer kalır */
    ta.addEventListener('focus', () => document.body.classList.add('yaz'));
    ta.addEventListener('blur', () => document.body.classList.remove('yaz'));
    const sync = () => {
      pre.style.transform = 'translateX(' + -ta.scrollLeft + 'px)';
    };
    ta.addEventListener('scroll', sync);
    ta.addEventListener('input', () => {
      push();
      changed();
      sync();
    });
    ta.addEventListener('beforeinput', e => {
      if (e.inputType === 'historyUndo') {
        e.preventDefault();
        jump(-1);
      } else if (e.inputType === 'historyRedo') {
        e.preventDefault();
        jump(1);
      }
    });
    document.addEventListener('selectionchange', function f() {
      if (!ta.isConnected) return document.removeEventListener('selectionchange', f);
      if (document.activeElement === ta) showSug();
    });
    /* Tab: seçili satırların hepsini içeri alır. Shift + Tab ve ⇤ geri çeker. Seçim aynı satırlarda kalır. */
    const girinti = geri => {
      const v = ta.value,
        s = ta.selectionStart,
        e = ta.selectionEnd,
        a = v.lastIndexOf('\n', s - 1) + 1,
        sn = e > s && v[e - 1] === '\n' ? e - 1 : e;
      let b = v.indexOf('\n', sn);
      if (b < 0) b = v.length;
      const es = v.slice(a, b).split('\n'),
        ys = es.map(l => (geri ? l.replace(/^(\t| {1,4})/, '') : l.trim() || es.length === 1 ? '\t' + l : l)),
        y = ys.join('\n');
      ta.focus();
      if (y === v.slice(a, b)) return;
      const ilk = ys[0].length - es[0].length;
      ta.setRangeText(y, a, b, 'end');
      ta.setSelectionRange(Math.max(a, s + ilk), Math.max(a, e + y.length - (b - a)));
      push();
      changed();
    };
    let cik = false;
    ta.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) {
        e.preventDefault();
        jump(e.shiftKey || e.key.toLowerCase() === 'y' ? 1 : -1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (onRun) onRun();
        return;
      }
      /* Escape'ten sonraki Tab girinti yazmaz, editörden çıkar */
      if (e.key === 'Escape') {
        cik = true;
        return;
      }
      const cikis = cik;
      if (e.key !== 'Shift') cik = false;
      if (e.key === 'Tab') {
        if (cikis) return;
        e.preventDefault();
        const s = sug.s;
        if (e.shiftKey || ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n')) girinti(e.shiftKey);
        else if (s && s.pre && s.list.length && ta.selectionStart === ta.selectionEnd) take(0);
        else ins('\t');
      } else if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        const v = ta.value,
          p = ta.selectionStart,
          ls = v.lastIndexOf('\n', p - 1) + 1,
          line = v.slice(ls, p),
          ind = (line.match(/^[\t ]*/) || [''])[0];
        ins('\n' + ind + (/:\s*(#.*)?$/.test(line) ? '\t' : ''));
      }
    });
    const take = i => {
      const s = sug.s,
        x = s && s.list[i];
      if (!x) return;
      const p = ta.selectionStart;
      ta.focus();
      ta.setSelectionRange(p - s.pre.length, p);
      let t = x[1];
      const call = t.endsWith('()');
      if (call && ta.value[p] === '(') t = t.slice(0, -2);
      ins(t);
      if (t.endsWith('()') && !NOARG.has(t.slice(0, -2))) {
        const q = ta.selectionStart - 1;
        ta.setSelectionRange(q, q);
        H[hi].a = H[hi].b = q;
        showSug();
      }
    };
    host.querySelector('.edbar').addEventListener('pointerdown', e => {
      if (e.target.closest('button') && e.pointerType === 'mouse') e.preventDefault();
    });
    host.querySelector('.edbar').addEventListener('mousedown', e => {
      if (e.target.closest('button')) e.preventDefault();
    });
    sug.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) take(+b.dataset.s);
    });
    $('.syms').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const t = SYMS[+b.dataset.i][1];
      if (t === 'UNDO') return jump(-1);
      if (t === 'REDO') return jump(1);
      if (t === 'SAR') {
        sar = !sar;
        try {
          localStorage.setItem(SAR, sar ? '1' : '0');
        } catch (e2) {
          /* yok */
        }
        sarKur();
        fit();
        return;
      }
      if (t === 'OUT') return girinti(true);
      if (t === '\t' && ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n')) return girinti(false);
      ins(t);
      if (t.length === 2 && '([{"'.includes(t[0])) {
        const q = ta.selectionStart - 1;
        ta.setSelectionRange(q, q);
      }
    });
    /* Klavye açmadan satır ekler. İfadeler ([[oku()]] gibi) imlecin yerine, komutlar yeni satıra yazılır. */
    const satir = () => {
      const v = ta.value,
        p = ta.selectionStart,
        a = v.lastIndexOf('\n', p - 1) + 1;
      let b = v.indexOf('\n', p);
      if (b < 0) b = v.length;
      return { a, b, t: v.slice(a, b) };
    };
    const koy = (a, b, t, geri) => {
      ta.setRangeText(t, a, b, 'end');
      const q = a + t.length - (geri || 0);
      ta.setSelectionRange(q, q);
      push();
      changed();
      fit();
    };
    const ekle = t => {
      dokun = document.activeElement !== ta;
      const bos = /\((x|direction)\)$/.test(t);
      t = t.replace(/\((x|direction)\)$/, '()');
      if (/^(front_clear|left_clear|right_clear|front_safe|at_door|has_screw|read|position|map)\(\)$/.test(t))
        koy(ta.selectionStart, ta.selectionEnd, t);
      else {
        const s = satir(),
          dolu = s.t.trim() && s.t.trim() !== 'pass',
          once =
            ta.value
              .slice(0, dolu ? s.b : s.a)
              .split('\n')
              .filter(l => l.trim())
              .pop() || '';
        const g =
          !dolu && /\S|^[\t ]+$/.test(s.t)
            ? /^[\t ]*/.exec(s.t)[0]
            : /^[\t ]*/.exec(once)[0] + (/:\s*(#.*)?$/.test(once) ? '\t' : '');
        if (/^(elif\b|else:)/.test(t) && !dolu && g) koy(s.a, s.b, g.slice(1) + t);
        else if (dolu) koy(s.b, s.b, '\n' + (/^(func|class|signal|const)\b/.test(t) ? '\n' : g) + t, bos ? 1 : 0);
        else koy(s.a, s.b, g + t, bos ? 1 : 0);
      }
      if (bos) ta.focus();
    };
    const sil = () => {
      dokun = document.activeElement !== ta;
      const s = satir(),
        i = s.a > 0 ? s.a - 1 : 0;
      koy(i, s.a > 0 ? s.b : Math.min(ta.value.length, s.b + 1), '');
    };
    ta.addEventListener('focus', () => {
      dokun = false;
      fit();
      if (root.matchMedia && matchMedia('(pointer: coarse)').matches)
        setTimeout(() => {
          if (document.activeElement === ta) satira(caretLine());
        }, 450);
    }); /* klavye açılınca yazılan satır görünür kalsın */
    sarKur();
    fit();
    showSug();
    if (root.ResizeObserver) {
      let en = 0;
      new ResizeObserver(() => {
        const w = ta.clientWidth;
        if (w !== en) {
          en = w;
          if (sar && w) fit();
        }
      }).observe(ta);
    }
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => {
        if (ta.isConnected) {
          lines = -1;
          fit();
        }
      });
    /* satırı, yapışık çubukların altında kalan yerin üst yarısına getirir */
    const satira = l => {
      const s = gut.querySelectorAll('span')[l - 1];
      if (!s) return;
      const y = s.getBoundingClientRect(),
        ust = $('.edbar').getBoundingClientRect(),
        vv = root.visualViewport,
        h = vv ? vv.height : innerHeight,
        bar = Math.max(ust.height + (parseFloat(getComputedStyle($('.edbar')).top) || 0), 0);
      if (y.top < Math.max(bar, ust.bottom) + 8 || y.bottom > h - 90)
        scrollBy({ top: y.top - bar - (h - bar) * 0.3, behavior: 'instant' });
    };
    const api = {
      /* pencere boyutu değişip ekran yeniden çizilince geri alma geçmişi ve imleç kaybolmasın */
      durum: () => ({
        H,
        hi,
        a: ta.selectionStart,
        b: ta.selectionEnd,
        odak: document.activeElement === ta,
        kod: ta.value,
      }),
      don: d => {
        if (!d || d.kod !== ta.value) return;
        H = d.H;
        hi = d.hi;
        lastT = 0;
        ta.setSelectionRange(d.a, d.b);
        if (d.odak) ta.focus({ preventScroll: true });
      },
      /* editörün üstündeki "Kodu sıfırla" satırı. bas: ilk kod, bitti: sıfırlanınca çağrılır.
       sor verilirse iş ona kalır (ders: ilerlemiş adım varsa önce onay sorar). Sıfırlanınca yanında geri alma düğmesi çıkar. */
      sifirKur: ({ bas, bitti, sor, geri }) => {
        const r = document.createElement('div'),
          T = root.T;
        r.className = 'edust';
        r.innerHTML = `<button type="button" class="btn ghost small" data-geri hidden>${T('Önceki kodum')}</button><button type="button" class="btn ghost small" data-sifir>${T('Kodu sıfırla')}</button>`;
        const [g, b] = r.children;
        let once = '';
        const al = () => {
          g.hidden = false;
        };
        b.onclick = () => {
          if (sor) return sor(r, al);
          if (ta.value === bas) return;
          once = ta.value;
          api.set(bas);
          api.mark(0);
          al();
          if (bitti) bitti();
        };
        g.onclick = () => {
          if (geri) return geri();
          const v = ta.value;
          api.set(once);
          once = v;
          if (bitti) bitti();
        };
        host.before(r);
        return r;
      },
      ekle,
      sil,
      sona: () => {
        const v = ta.value.replace(/\s+$/, '');
        ta.setSelectionRange(v.length, v.length);
        dokun = true;
        fit();
      },
      get: () => ta.value,
      sigdir: () => fit(),
      set: v => {
        ta.value = v;
        lastT = 0;
        push();
        changed();
      },
      mark: l => {
        clearTimeout(chk);
        setErr(l || 0);
      },
      odak: () => ta.focus({ preventScroll: true }),
      goto: l => {
        const ls = ta.value.split('\n');
        let p = 0;
        for (let i = 0; i < l - 1 && i < ls.length; i++) p += ls[i].length + 1;
        ta.focus({ preventScroll: true });
        p += (ls[l - 1] || '').length;
        ta.setSelectionRange(p, p);
        /* satır seçilmez: seçilseydi ilk tuş onu silerdi */ satira(l);
        setTimeout(() => {
          if (document.activeElement === ta) satira(l);
        }, 450); /* klavye açılınca yer değişir */
      },
    };
    return (Editor.son = api);
  }
  root.Editor = Editor;
  Editor.hl = hl;
  Editor.suggest = suggest;
})(typeof window !== 'undefined' ? window : globalThis);
