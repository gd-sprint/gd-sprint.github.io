/* app.js — arayüz, editör, görseller, ilerleme, Claude */
{
  window.DIL.uygula(true);
  const GD = window.GD,
    EN = window.GDEngine,
    K = window.KOC;
  const LESSONS = window.LESSONS || [],
    CHAPTERS = window.CHAPTERS || [];
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const inl = s =>
    esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
      .replace(/\n/g, '<br>');
  const codeify = s =>
    String(s)
      .split(/```[a-zA-Z]*\n?/)
      .map((p, i) => (i % 2 ? '<pre><code>' + esc(p.replace(/\n$/, '')) + '</code></pre>' : inl(p)))
      .join('');
  /* --cc bölümün yazı rengi, --cb dolgu rengi */
  const CH_COL = Object.fromEntries('eudhtkamosbgrnlc'.split('').map(k => [k, `var(--c-${k});--cb:var(--b-${k})`]));
  const main = $('#main'),
    ANA = LESSONS.filter(l => !l.secmeli);

  /* ---------- ilerleme ---------- */
  const KEY = 'gdkoc.v1';
  let P = { v: 1, done: {}, code: {}, hints: {}, extra: {}, step: {}, last: null, t: 0 };
  /* taban: bu sekmenin en son okuduğu ya da yazdığı kayıt. Depoda başkası duruyorsa başka bir sekme yazmıştır. */
  let taban = null;
  /* çeviri ertelendiyse: ana sayfanın baktığı yarım kalan derslerin kodu, eski kayıtta ise bütün dersler hemen çevrilir */
  const cevirDers = p => {
    p = p || {};
    const y = Object.assign({}, p.code, p.step),
      d = p.done || {};
    window.DIL.tamamla(Object.keys(d).length && !(p.ad >= 3) ? undefined : Object.keys(y).filter(id => !d[id]));
  };
  try {
    taban = localStorage.getItem(KEY);
    if (taban) {
      const p = JSON.parse(taban);
      cevirDers(p);
      P = Object.assign(P, K.temizle(p));
    }
  } catch (e) {
    /* yok */
  }
  window.adGecir(P);
  /* cihaza yazılamayan ilerleme sekmede duruyorsa (i18n.js kayitAl) onu da kat */
  let sekmeden = false;
  try {
    const s = DIL.kayitAl();
    if (s) {
      sekmeden = true;
      const p = JSON.parse(s);
      cevirDers(p);
      const o = Object.assign(
        { v: 1, done: {}, code: {}, hints: {}, extra: {}, step: {}, last: null, t: 0 },
        K.temizle(p),
      );
      window.adGecir(o);
      if (taban) {
        K.G(P);
        K.G(o);
        P = K.sifirli(o, P) || K.merge(o, P, (o.t || 0) >= (P.t || 0), true);
      } else P = o;
    }
  } catch (e) {
    /* bozuk */
  }
  const T0 = P.t || 0; /* bulutla karşılaştırma için açılıştaki zaman */
  let dbDoc = null,
    saveTimer = 0,
    writing = Promise.resolve();
  /* kayıt durumu: null henüz denenmedi, sayı son başarılı kaydın zamanı, false kaydedilemedi */
  const KAYIT = {
    yerel: null,
    bulut: null,
    sekme: false,
  }; /* sekme: cihaza yazılamadı ama sekme açık kaldıkça duruyor */
  if (sekmeden) {
    KAYIT.yerel = false;
    KAYIT.sekme = true;
    setTimeout(yerelYaz);
  } /* depo açıldıysa cihaza geçer, açılmadıysa uyarı görünür */
  /* P ve P.g'yi elinde tutan ekranlar var, o yüzden içleri değişir, kendileri kalır */
  function yerlestir(m) {
    const g = P.g,
      h = m.g;
    if (g && h && g !== h) {
      for (const k of Object.keys(g)) delete g[k];
      Object.assign(g, h);
      m.g = g;
    }
    if (m !== P) {
      for (const k of Object.keys(P)) delete P[k];
      Object.assign(P, m);
    }
  }
  /* başka sekmenin yazdıklarını kat. Bu sekmede değişmemiş kod ötekinden alınır. */
  function katil(m, yeniMi) {
    let o,
      t = {};
    try {
      o = K.temizle(JSON.parse(m));
      t = JSON.parse(taban || '{}').code || {};
    } catch (e) {
      return false;
    }
    if (!o) return false;
    window.adGecir(o);
    K.G(P);
    K.G(o);
    const son = K.sifirli(P, o);
    if (son) {
      if (son === o) yerlestir(o);
      taban = m;
      return son === o ? true : 'eski';
    }
    const r = K.merge(P, o, yeniMi, true);
    for (const id in o.code)
      if (P.code[id] === t[id]) r.code[id] = o.code[id];
      else if (P.code[id] !== undefined) r.code[id] = P.code[id];
    yerlestir(r);
    taban = m;
    return true;
  }
  window.addEventListener('storage', e => {
    const sonSifir = P.sifir;
    if (e.key !== KEY || !e.newValue || e.newValue === taban) return;
    const k = katil(e.newValue, false);
    if (!k) return;
    /* haberi geç alan bir sekme sıfırlanan ilerlemeyi geri yazmış: sıfırlanmış kaydı yeniden koy */
    if (k === 'eski') return yerelYaz();
    const ders =
      P.sifir === sonSifir &&
      /^(ders|zor|ekstra|bonus|pratik|oyunum|oda|gunluk|tekrar|serbest|dosya)/.test(window.YOL.simdi());
    if (ders) updateTop();
    else {
      const y = scrollY;
      route();
      scrollTo(0, y);
    }
  });
  function yerelYaz() {
    try {
      const s = localStorage.getItem(KEY);
      if (s && s !== taban) katil(s, true);
      const y = JSON.stringify(P);
      localStorage.setItem(KEY, y);
      taban = y;
      /* yazılamadıysa taban eski kalır, yoksa depodaki eski kayıt başka sekmeden gelmiş sanılır */ KAYIT.yerel =
        Date.now();
      DIL.kayitKoy('');
    } catch (e) {
      KAYIT.yerel = false;
      KAYIT.sekme = DIL.kayitKoy(JSON.stringify(P));
    }
    kayitUyari();
  }
  function kayitUyari() {
    let u = $('#kayituyari');
    const kotu = KAYIT.yerel === false;
    if (!kotu) {
      if (u) u.remove();
      return;
    }
    if (!u) {
      u = document.createElement('p');
      u.id = 'kayituyari';
      u.setAttribute('role', 'alert');
      $('#top').after(u);
    }
    const t =
      dbDoc && KAYIT.bulut !== false
        ? 'Bu cihaza kaydedemiyorum. İlerlemen Claude hesabına kaydediliyor.'
        : KAYIT.sekme
          ? 'İlerlemen yalnızca bu sekmede duruyor. Sekmeyi kapatırsan kaybolur.'
          : 'İlerlemen kaydedilmiyor. Sayfayı kapatırsan kaybolur.';
    if (u.dataset.t !== t) {
      u.dataset.t = t;
      u.innerHTML = t + ' <a href="#yedek">Yedek al</a>';
    }
  }
  const saat = t =>
    new Date(t).toLocaleString(DIL.yerel(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  function kayitYazi() {
    const son = Math.max(KAYIT.yerel || 0, KAYIT.bulut || 0),
      z = son ? ' Son kayıt: ' + saat(son) + '.' : '';
    if (KAYIT.bulut === false)
      return (
        (KAYIT.yerel === false
          ? KAYIT.sekme
            ? 'İlerlemen yalnızca bu sekmede duruyor.'
            : 'İlerlemen kaydedilmiyor.'
          : 'Hesabına kaydedemedim, ilerlemen bu cihazda duruyor.') + z
      );
    if (dbDoc) return 'İlerlemen hesabına kaydediliyor.' + z;
    return (
      (KAYIT.yerel === false
        ? KAYIT.sekme
          ? 'İlerlemen yalnızca bu sekmede duruyor.'
          : 'İlerlemen kaydedilmiyor.'
        : 'İlerlemen bu cihazda duruyor.') + z
    );
  }
  function save() {
    P.t = Date.now();
    yerelYaz();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!dbDoc) return;
      const body = JSON.parse(JSON.stringify(P));
      writing = writing
        .then(() => dbDoc.set(body))
        .then(
          () => {
            KAYIT.bulut = Date.now();
          },
          () => {
            KAYIT.bulut = false;
          },
        )
        .then(() => {
          kayitUyari();
          setSync();
        });
    }, 1500);
  }
  function sifirla() {
    yerlestir(K.sifirla(P, Date.now()));
    save();
    for (const k of [CKEY, 'gdkoc.hedef'])
      try {
        localStorage.removeItem(k);
      } catch (e) {
        /* kayıt kapalı */
      }
    /* ekranların elinde tuttuğu her şey de gitsin: ana sayfa baştan açılır */
    history.replaceState(null, '', location.pathname + location.search);
    location.reload();
  }
  function setSync() {
    const el = $('#sync');
    if (el) el.textContent = kayitYazi();
  }
  /* yedek: { uygulama, surum, t, veri: P }. Geri yüklerken eldeki ilerleme silinmez, ikisi birleşir. */
  const YEDEK = 'gdscript-atolyesi'; /* uygulamanın ilk adı; eski yedekler açılsın diye değişmez */
  const yedekAl = () => {
    try {
      localStorage.setItem('gdkoc.yedek', Date.now());
    } catch (e) {
      /* kayıt kapalı */
    }
    return yedekYaz();
  };
  const yedekYaz = () => JSON.stringify({ uygulama: YEDEK, surum: 1, t: Date.now(), veri: P });
  function yedekOku(m) {
    let y;
    try {
      y = JSON.parse(m);
    } catch (e) {
      throw new Error('Bu bir yedek değil ya da eksik kopyalanmış.');
    }
    const nesne = x => x && typeof x === 'object' && !Array.isArray(x);
    if (!nesne(y) || y.uygulama !== YEDEK || !nesne(y.veri) || !nesne(y.veri.done) || !nesne(y.veri.code))
      throw new Error('Bu dosya GDSprint yedeği değil.');
    if (!(y.surum <= 1)) throw new Error('Bu yedek uygulamanın daha yeni bir sürümünden. Önce uygulamayı güncelle.');
    y.veri = K.temizle(y.veri);
    return { t: +y.t > 0 && +y.t < 8e15 ? +y.t : 0, veri: y.veri, ders: LESSONS.filter(l => y.veri.done[l.id]).length };
  }
  function yedekKoy(y) {
    const v = window.adGecir(JSON.parse(JSON.stringify(y.veri)));
    K.G(P);
    K.G(v);
    yerlestir(K.merge(P, v, (P.t || 0) >= (v.t || 0)));
    save();
  }
  (async () => {
    try {
      const user = await claude.use('user');
      const db = await claude.use('db');
      if (!user || !db) {
        setSync();
        return;
      }
      const id = await user.id();
      if (!id) {
        setSync();
        return;
      }
      dbDoc = db.collection('data/users/' + id).doc('ilerleme');
      const snap = await dbDoc.get();
      if (snap.exists) {
        const d = snap.data();
        if (d) {
          const bulut = window.adGecir(K.temizle(JSON.parse(JSON.stringify(d)))),
            onceki = JSON.stringify(P);
          K.G(P);
          K.G(bulut);
          yerlestir(K.sifirli(P, bulut) || K.merge(P, bulut, T0 >= (d.t || 0)));
          yerelYaz();
          if (JSON.stringify(P) !== JSON.stringify(d)) save();
          /* yazmakta olanın ekranını altından çekme: ders açıkken ve değişiklik yoksa yeniden çizme */
          if (
            JSON.stringify(P) !== onceki &&
            !(document.activeElement && document.activeElement.tagName === 'TEXTAREA')
          )
            route();
        }
      } else if (P.t) save();
      setSync();
    } catch (e) {
      if (dbDoc) KAYIT.bulut = false;
      setSync();
    }
  })();

  /* ---------- yapay zeka ---------- */
  const AI = window.AI;
  AI.basla();

  /* istek seçilen dilde yazılır: sitede kullanıcı bu metni kendisi kopyalayıp yapıştırıyor. Alıştırma isteği yalnızca Claude içinde gider, Türkçe kalır. */
  const INGIL = DIL.kod === 'en';
  const YANIT = () => (DIL.kod === 'tr' ? 'Türkçe' : DIL.ad[DIL.kod] + ' dilinde');
  const SUBSET = `Desteklenen GDScript alt kümesi: extends, var/const (tip ipuçları), func (varsayılan parametre, -> dönüş tipi), if/elif/else, for x in (range, Array, Dictionary, String, int), while, break/continue, match (değer, _, var x, [a, b]), return, enum, signal (connect/emit), class_name, iç sınıflar (class X: ... X.new()), inheritance ve super(), setter/getter, _init, static func, lambda (yerel değişkenleri değer olarak yakalar), Array[T] ve Dictionary[K, V], await, Array/Dictionary/String/Vector2/Vector2i metotları, print/str/len/range/min/max/clamp/abs/sqrt/floor/ceil/round/randi/randf/randi_range/seed/lerp/move_toward, a if c else b, "%d" % x biçimleme. Scene tree basitleştirilmiş olarak var: $Yol, %Ad, get_node, add_child, queue_free, gruplar, Timer, create_tween, PackedScene, Label, Button, ProgressBar, get_tree(). YOK: gerçek çarpışma ve çizim, NavigationAgent, TileMapLayer, shader, ses çalma. Sayılar Godot 4.7 gibi yazılır (float 3 → 3.0).`;
  const SUBSET_EN = `Supported GDScript subset: extends, var/const (type hints), func (default parameters, -> return type), if/elif/else, for x in (range, Array, Dictionary, String, int), while, break/continue, match (value, _, var x, [a, b]), return, enum, signal (connect/emit), class_name, inner classes (class X: ... X.new()), inheritance and super(), setters/getters, _init, static func, lambdas (they capture local variables by value), Array[T] and Dictionary[K, V], await, Array/Dictionary/String/Vector2/Vector2i methods, print/str/len/range/min/max/clamp/abs/sqrt/floor/ceil/round/randi/randf/randi_range/seed/lerp/move_toward, a if c else b, "%d" % x formatting. A simplified scene tree: $Path, %Name, get_node, add_child, queue_free, groups, Timer, create_tween, PackedScene, Label, Button, ProgressBar, get_tree(). NOT available: real collision and drawing, NavigationAgent, TileMapLayer, shaders, audio playback. Numbers print like in Godot 4.7 (float 3 → 3.0).`;

  function lessonBrief(L) {
    const tmp = document.createElement('div');
    tmp.innerHTML = (L.konu || '') + ' ' + (L.gorev || '');
    return DIL.cev(L.title) + '\n' + tmp.textContent.replace(/\s+/g, ' ').slice(0, 1500);
  }
  function ipucuIstekEn(L, code, res, question) {
    const satir = n => (n ? ' (line ' + n + ')' : ''),
      fails = !res
        ? 'Not run yet.'
        : res.compileError
          ? 'Compile error' + satir(res.compileError.line) + ': ' + DIL.cev(res.compileError.msg)
          : res.results
              .filter(r => !r.ok)
              .slice(0, 5)
              .map(
                r =>
                  '- ' +
                  DIL.cev(r.label) +
                  (r.err
                    ? ' → ERROR: ' + DIL.cev(r.err) + satir(r.line)
                    : r.msg
                      ? ' → ' + DIL.cev(r.msg)
                      : ' → expected ' + r.exp + ', got ' + r.got),
              )
              .join('\n');
    return `You are a patient GDScript (Godot 4) teacher. The student is working on a phone. Answer in English.
RULES: Don't use praise or a flowery opening. NEVER write the whole solution. You may show a small piece of code, 2-3 lines at most. Explain WHERE the mistake is (line number) and WHY, then give a question or a next step that makes the student think. 130 words at most. Put code and names in \`backticks\` and use no other formatting (headings, bold).
${SUBSET_EN}

LESSON: ${lessonBrief(L)}

THE STUDENT'S CODE:
${code
  .split('\n')
  .map((l, i) => i + 1 + ': ' + l)
  .join('\n')}

TEST RESULTS:
${fails}

THE STUDENT'S QUESTION: ${question || '(no question; guess why they are stuck and point them in the right direction)'}`;
  }
  function ipucuIstek(L, code, res, question) {
    if (INGIL) return ipucuIstekEn(L, code, res, question);
    const fails = res
      ? res.compileError
        ? 'Derleme hatası (satır ' + res.compileError.line + '): ' + res.compileError.msg
        : res.results
            .filter(r => !r.ok)
            .slice(0, 5)
            .map(
              r =>
                '- ' +
                r.label +
                (r.err
                  ? ' → HATA: ' + r.err + (r.line ? ' (satır ' + r.line + ')' : '')
                  : r.msg
                    ? ' → ' + r.msg
                    : ' → beklenen ' + r.exp + ', gelen ' + r.got),
            )
            .join('\n')
      : 'Henüz çalıştırılmadı.';
    const numbered = code
      .split('\n')
      .map((l, i) => i + 1 + ': ' + l)
      .join('\n');
    return `Sen sabırlı bir GDScript (Godot 4) öğretmenisin. Öğrenci telefondan çalışıyor. ${YANIT()} yanıt ver.
KURALLAR: Değişken, fonksiyon ve signal adlarını İngilizce yaz; yerleşik terimleri çevirme (signal, node, state machine, cooldown gibi). Övgü ve süslü giriş cümlesi kullanma. Çözümün tamamını ASLA yazma. En fazla 2-3 satırlık küçük bir kod parçası gösterebilirsin. Hatanın NEREDE (satır numarası) ve NEDEN olduğunu açıkla, sonra düşünmesini sağlayacak bir soru ya da sonraki adımı ver. En fazla 130 kelime. Kod ve isimleri \`ters tırnak\` içinde yaz, başka biçimlendirme (başlık, kalın) kullanma.
${SUBSET}

DERS: ${lessonBrief(L)}

ÖĞRENCİNİN KODU:
${numbered}

TEST SONUÇLARI:
${fails}

ÖĞRENCİNİN SORUSU: ${question || '(soru yazmadı; neden takıldığını tahmin et ve yönlendir)'}`;
  }
  async function ipucuSor(istek, outEl, btn) {
    outEl.hidden = false;
    outEl.textContent = AI.bagli() + ' düşünüyor…';
    btn.disabled = true;
    try {
      const r = await AI.sor(istek, {
        onText: ({ text }) => {
          outEl.innerHTML = codeify(text);
        },
      });
      outEl.innerHTML = codeify(r.text);
    } catch (e) {
      outEl.textContent = AI.mesaj(e);
    } finally {
      btn.disabled = false;
    }
  }
  async function makeExtra(L, btn, statusEl) {
    if (!AI.bagli()) return;
    btn.disabled = true;
    const have = (P.extra[L.id] || []).map(x => x.title).join(', ');
    const prompt = `GDScript (Godot 4) öğrenen birine, aşağıdaki dersin konusunu pekiştiren YENİ bir alıştırma üret. Oyun geliştirmeyle ilgili somut bir senaryo seç (envanter, can, hasar, hareket, grid, düşman, puan...). Kodda ve testlerdeki bütün adlar İngilizce olsun, yerleşik terimleri çevirme. Zorluk ders seviyesinde ya da bir tık üstünde olsun.
${SUBSET}
DERS: ${lessonBrief(L)}
Daha önce üretilenler (tekrarlama): ${have || 'yok'}

Sadece şu JSON nesnesini döndür:
{"title": "${YANIT()} kısa başlık", "gorev": "${YANIT()} görev metni; fonksiyon imzalarını \`ters tırnak\` içinde ver", "starter": "extends Node ile başlayan, fonksiyon imzaları hazır ama gövdesi eksik GDScript (girinti için \\t)", "cozum": "tam çalışan çözüm", "tests": [{"ex": "fonk(1, 2)", "eq": "3"}, {"run": "var a = []\\nfonk2(a)\\nreturn a", "eq": "[1]"}], "hints": ["ipucu 1", "ipucu 2", "ipucu 3"], "ozet": "oyunlarda nerede kullanılır (1 cümle, övgü yok)"}
4-6 test yaz; ex ve eq geçerli GDScript ifadeleri olmalı, run çok satırlı gövdedir ve return ile biter.`;
    for (let attempt = 0; attempt < 2; attempt++) {
      statusEl.textContent = attempt
        ? 'İlki olmadı, bir daha deniyor…'
        : AI.bagli() + ' yeni bir alıştırma hazırlıyor…';
      try {
        const x = await AI.json(prompt);
        if (
          !x ||
          typeof x.starter !== 'string' ||
          typeof x.cozum !== 'string' ||
          !Array.isArray(x.tests) ||
          !x.tests.length
        )
          continue;
        const tests = x.tests
          .filter(t => t && typeof t.eq === 'string' && (typeof t.ex === 'string' || typeof t.run === 'string'))
          .slice(0, 8)
          .map(t => (t.run ? { run: t.run, eq: t.eq } : { ex: t.ex, eq: t.eq }));
        const ex = {
          id: 'x' + Date.now().toString(36),
          parent: L.id,
          ch: L.ch,
          extra: true,
          title: String(x.title || 'Ekstra pratik').slice(0, 80),
          gorevText: String(x.gorev || ''),
          starter: x.starter,
          cozum: x.cozum,
          tests,
          hints: (Array.isArray(x.hints) ? x.hints : []).slice(0, 3).map(String),
          ozetText: String(x.ozet || ''),
        };
        const ok = EN.runTests(ex, ex.cozum);
        if (!ok.passed) continue;
        const st = EN.runTests(ex, ex.starter);
        if (st.passed) continue;
        (P.extra[L.id] = P.extra[L.id] || []).push(ex);
        if (P.extra[L.id].length > 8) P.extra[L.id].shift();
        save();
        statusEl.textContent = 'Alıştırma hazır, bu dersin altında duruyor.';
        if (btn.isConnected) location.hash = 'ekstra-' + ex.id; /* başka sayfaya geçildiyse orada kalınır */
        return;
      } catch (e) {
        if (e && e.code && e.code !== 'bos') {
          statusEl.textContent = AI.mesaj(e);
          btn.disabled = false;
          return;
        }
      }
    }
    statusEl.textContent = 'Bu sefer testlerden geçen bir alıştırma çıkmadı. Bir daha dene.';
    btn.disabled = false;
  }

  /* ---------- konu soru-cevap ---------- */
  const CKEY = 'gdkoc.chat';
  let CH = {};
  try {
    CH = JSON.parse(localStorage.getItem(CKEY) || '{}');
  } catch (e) {
    CH = {};
  }
  if (!CH || typeof CH !== 'object' || Array.isArray(CH)) CH = {};
  const sohbet = id => (Array.isArray(CH[id]) ? CH[id].filter(m => m && typeof m.t === 'string') : []);
  const chTur = {}; /* ders > kaçıncı temizleme: temizlenince süren cevap düşer */
  let chCiz = null;
  function saveChat() {
    try {
      localStorage.setItem(CKEY, JSON.stringify(CH));
    } catch (e) {
      /* yok */
    }
  }
  function qaMount(L, ctx) {
    const box = $('#chat'),
      form = $('#qaf'),
      inp = $('#qai'),
      go = $('#qago'),
      clr = $('#qaclr');
    if (!box) return;
    let hist = sohbet(L.id);
    let busy = false;
    const render = () => {
      box.innerHTML = hist
        .map(
          m =>
            `<div class="msg ${m.r === 'u' ? 'u' : 'a'}">${m.r === 'u' ? esc(m.t).replace(/\n/g, '<br>') : codeify(m.t)}</div>`,
        )
        .join('');
      clr.hidden = !hist.length;
      $('#qan').textContent = hist.length ? '(' + Math.ceil(hist.length / 2) + ')' : '';
    };
    render();
    chCiz = id => {
      if (id === L.id && !busy && box.isConnected) {
        hist = sohbet(id);
        render();
      }
    };
    const istek = h => {
      const c = ctx();
      const stepTxt = c.step
        ? (() => {
            const d = document.createElement('div');
            d.innerHTML = c.step.gorev || '';
            return (
              (INGIL ? 'Current step: ' : 'Şu anki adım: ') +
              c.step.baslik +
              ': ' +
              d.textContent.replace(/\s+/g, ' ').slice(0, 600)
            );
          })()
        : '';
      const intro = INGIL
        ? `You are a patient GDScript (Godot 4) teacher who explains clearly. The student is working through the lesson below on a phone and asks about the parts they don't understand.
RULES: Answer in English and keep it simple. Don't use praise or a flowery opening. Usually stay under 160 words. You may give short code examples to explain an idea (multi-line code in a \`\`\`gdscript block, single words in \`backticks\`). DON'T write code that directly solves the student's current task. If they ask about the task, guide them so they think it through. Don't use headings. You may talk about the real Godot, but keep examples the student will try in this app to this subset: ${SUBSET_EN}

LESSON: ${lessonBrief(L)}
${stepTxt}${L.oku ? '\n\nCODE READ IN THE LESSON:\n' + L.oku.slice(0, 4500) : ''}${c.code && $('#qacode').checked ? "\n\nTHE STUDENT'S CURRENT CODE:\n" + c.code.slice(0, 4000) : ''}

First question:`
        : `Sen sabırlı ve net anlatan bir GDScript (Godot 4) öğretmenisin. Öğrenci telefondan aşağıdaki dersi çalışıyor ve konu anlatımında anlamadığı yerleri soruyor.
KURALLAR: ${YANIT()} yanıt ver; sade ol. Değişken, fonksiyon ve signal adlarını İngilizce yaz; yerleşik terimleri çevirme (signal, node, state machine, cooldown gibi). Övgü ve süslü giriş cümlesi kullanma. Yanıt genelde 160 kelimeyi geçme. Kavramı açıklamak için kısa kod örnekleri verebilirsin (çok satırlı kodu \`\`\`gdscript bloğu içinde yaz, tek kelimelik kodu \`ters tırnak\` içinde). Öğrencinin şu anki görevini doğrudan çözen kodu YAZMA; görevle ilgili sorarsa düşünmesini sağlayacak şekilde yol göster. Başlık kullanma. Gerçek Godot'tan söz edebilirsin, ama öğrencinin bu uygulamada deneyeceği örnekleri şu alt kümeyle sınırla: ${SUBSET}

DERS: ${lessonBrief(L)}
${stepTxt}${L.oku ? '\n\nDERSTE OKUNAN KOD:\n' + L.oku.slice(0, 4500) : ''}${c.code && $('#qacode').checked ? '\n\nÖĞRENCİNİN ŞU ANKİ KODU:\n' + c.code.slice(0, 4000) : ''}

İlk soru:`;
      const msgs = h.slice(-12).map((m, i, a) => ({ role: m.r === 'u' ? 'user' : 'assistant', content: m.t }));
      while (msgs.length && msgs[0].role !== 'user') msgs.shift();
      msgs[0] = { role: 'user', content: intro + '\n' + msgs[0].content };
      return msgs;
    };
    const kopyala = q => AI.kopyala(istek([{ r: 'u', t: q }])[0].content, $('#qakop'));
    const ask = async q => {
      q = q.trim();
      if (!q || busy) return;
      if (!AI.bagli()) return kopyala(q);
      busy = true;
      go.disabled = true;
      const no = (chTur[L.id] = chTur[L.id] || 1);
      hist.push({ r: 'u', t: q });
      render();
      const out = document.createElement('div');
      out.className = 'msg a';
      out.textContent = 'Düşünüyor…';
      box.appendChild(out);
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      try {
        const r = await AI.sor(istek(hist), {
          onText: ({ text }) => {
            out.innerHTML = codeify(text);
          },
          hizli: true,
        });
        if (no !== chTur[L.id]) return;
        /* bu arada dersten çıkılıp yeniden girilmiş olabilir: kayda ekle, ekranda olan yenilensin */
        hist = CH[L.id] = sohbet(L.id).concat({ r: 'u', t: q }, { r: 'a', t: r.text }).slice(-30);
        saveChat();
        if (!box.isConnected) {
          if (chCiz) chCiz(L.id);
          return;
        }
        inp.value = '';
      } catch (e) {
        if (no !== chTur[L.id]) return;
        hist.pop();
        out.textContent = AI.mesaj(e);
        out.classList.add('err');
        busy = false;
        go.disabled = false;
        return;
      }
      busy = false;
      go.disabled = false;
      render();
      box.lastElementChild && box.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('#qakopb').onclick = () => {
      const q = inp.value.trim();
      if (q) kopyala(q);
      else inp.focus();
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      ask(inp.value);
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && window.matchMedia('(hover: hover)').matches) {
        e.preventDefault();
        ask(inp.value);
      }
    });
    $('#chips').addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (b) ask(DIL.cev(b.dataset.q));
    });
    clr.onclick = () => {
      chTur[L.id] = (chTur[L.id] || 1) + 1;
      busy = false;
      go.disabled = false;
      hist = [];
      delete CH[L.id];
      saveChat();
      render();
    };
  }

  /* ---------- yönlendirme ---------- */
  const YG = window.YeniGorunum;
  const HK = window.Hakkinda({ main, updateTop: ev => updateTop(ev), chrome: t => V.chrome(t) });
  let stopVis = null;
  /* dersten çıkınca dönülecek sayfa: ders ve alıştırma dışındaki son yer */
  let geriYer = '';
  K.setMuted(() => !!K.G(P).mute);
  K.setSes(() => K.G(P).ses);
  Efekt.sec(
    () => {
      const e = K.G(P).efekt;
      return Efekt.BICIM.includes(e) ? e : 'guclu';
    },
    () => K.G(P).titre !== 0,
  );
  const V = window.Views({
    geri: () => geriYer,
    P: () => P,
    save,
    main,
    esc,
    codeify,
    CH_COL,
    updateTop: ev => updateTop(ev),
    reroute: () => {
      const y = scrollY;
      route();
      scrollTo(0, y);
    },
    setStop: f => {
      stopVis = f;
    },
    sync: setSync,
    yedek: { al: yedekAl, oku: yedekOku, koy: yedekKoy },
    sifirla,
  });
  function findExtra(id) {
    for (const k in P.extra) {
      const e = (P.extra[k] || []).find(x => x.id === id);
      if (e) return e;
    }
    return null;
  }
  const dosyaCtx = () => ({
    P: () => P,
    save,
    main,
    V,
    updateTop,
    setStop: f => {
      stopVis = f;
    },
  });
  /* seviye ve koleksiyon kartları: bitiş ekranında gösterilemediyse ders dışındaki ilk sayfada çıkar */
  let kartlar = [];
  function kartGoster() {
    const k = kartlar;
    kartlar = [];
    if (k.length) V.cele(k);
  }
  function route() {
    window.YOL.duzelt();
    if (stopVis) {
      stopVis();
      stopVis = null;
    }
    document.querySelectorAll('dialog[open]').forEach(d => {
      d.close();
      if (d.classList.contains('bolsec')) d.remove();
    });
    V.celeKapat();
    if (kartlar.length && !/^(ders|zor|ekstra)-/.test(window.YOL.simdi())) setTimeout(kartGoster, 400);
    document.body.classList.remove('yaz', 'sek', 'yd', 'yd-bitti');
    sekAc = null;
    const h = window.YOL.simdi();
    if (window.IlkPaket && window.IlkPaket.gec(h, P)) return; /* web/first_run.js */
    if (h) window.DIL.tamamla();
    else cevirDers(P);
    if (
      !/^((ders|zor|ekstra|bonus|pratik|proje|dosya)-|godot$|serbest$|bildir$|gizlilik$|lisans$|ayarlar$|yedek$)/.test(
        h,
      )
    )
      geriYer = h;
    if (h.startsWith('ders-')) {
      const L = LESSONS.find(l => l.id === h.slice(5));
      if (L) return renderLesson(L);
    }
    if (h.startsWith('ekstra-')) {
      const L = findExtra(h.slice(7));
      if (L) return renderLesson(L);
    }
    {
      const m = /^(?:zor|bonus)-(.+)$/.exec(h),
        Z = m && Object.hasOwn(window.ZOR, m[1]) && window.ZOR[m[1]];
      if (Z && P.done[m[1]]) {
        renderLesson(Object.assign({}, Z, { starter: window.zorBasla(Z, P.code[m[1]]) }));
        V.zorSoz();
        return;
      }
    }
    if (h.startsWith('bonus-') && Object.hasOwn(window.QUIZ, h.slice(6)) && P.done[h.slice(6)])
      return V.bonus(h.slice(6));
    if (h.startsWith('pratik-') && V.pratik(h.slice(7))) return;
    if (h.startsWith('proje-') && window.Atolye.proje(h.slice(6), { P: () => P, save, main, V, updateTop })) return;
    if (h === 'projeler') return window.Atolye.liste({ P: () => P, main, V, updateTop });
    if (h === 'godot') return window.GodotRehber.sayfa({ main, V, updateTop });
    if (h.startsWith('dosya-') && window.Dosyalar.ac(h.slice(6), dosyaCtx())) return;
    if (h === 'dosyalar') return window.Dosyalar.liste(dosyaCtx());
    const sayfa = {
      __proto__: null,
      serbest: renderFree,
      gunluk: V.daily,
      tekrar: V.review,
      oyunum: V.game,
      oda: V.oda,
      koleksiyon: V.coll,
      istatistik: V.stats,
      ayarlar: () => V.ayarlar(),
      yedek: () => V.ayarlar(1),
      kavramlar: V.kavramlar,
      gizlilik: HK.gizlilik,
      lisans: HK.lisans,
      bildir: HK.bildir,
    }[h];
    if (sayfa) return sayfa();
    if (h !== 'harita') {
      YG.ev({ P: () => P, V, main, CH_COL, updateTop, save, reroute: route });
      return;
    }
    V.home();
  }
  /* dersten derse geçerken araya kısa bir sahne girer (effects.js) */
  const dersi = h => {
    const m = /^(?:ders|zor|bonus)-(.+)$/.exec(h);
    return m ? LESSONS.findIndex(l => l.id === m[1]) : -1;
  };
  Efekt.kayit = () => P;
  let onceki = window.YOL.simdi();
  window.addEventListener('hashchange', () => {
    const git = () => {
        route();
        window.scrollTo(0, 0);
      },
      h = window.YOL.simdi(),
      a = dersi(onceki),
      b = dersi(h);
    onceki = h;
    Efekt.gecisSil();
    if (
      a < 0 ||
      b < 0 ||
      a === b ||
      !Efekt.gecis({ ad: T(LESSONS[b].title), ch: LESSONS[b].ch, yon: b < a ? -1 : 1 }, git)
    )
      git();
  });

  const PX = window.PX;
  /* ev: 1 harita ve karşılama, 2 ana sayfa (biten ders sayısı orada ayrıca yazar) */
  function updateTop(ev) {
    const g = K.G(P),
      lv = K.level(g.xp),
      s = K.streak(g.days);
    $('#topin').innerHTML =
      `<a href="#istatistik" class="cip" aria-label="${s.n} günlük seri">${PX.simge('y80')}${s.n}${ev ? ' gün' : ''}</a><a href="#istatistik" class="cip" aria-label="Seviye ${lv.l}">${PX.simge('t151')}${ev === 2 || (ev && window.PX.genis.matches) ? 'Seviye' : 'Sv'} ${lv.l}</a>${ev === 1 ? `<a href="#istatistik" class="cip" aria-label="Ana yoldaki ${ANA.length} dersten ${ANA.filter(l => P.done[l.id]).length} tanesi bitti">${PX.simge('t111')}${ANA.filter(l => P.done[l.id]).length}/${ANA.length}</a>` : ''}<a href="#ayarlar" class="cip cark" aria-label="Ayarlar">${V.IC.cark}</a>`;
    PX.simgeler($('#topin'));
  }

  const editor = window.Editor;

  /* ---------- ders ekranı ---------- */
  /* Uzun derslerde ekran üç sekmeye bölünür: Görev, Kod, Dene. Kapalı sekme sayfada kalır ama yer kaplamaz, böylece sahneler ölçüsünü bilir. */
  let sekAc = null;
  /* geniş ekranda kod solda, görev ve sahne sağda durur, sekme olmaz. Pencere sınırı geçince ders yeniden çizilir, kod kayıtlı olduğu için kaybolmaz. */
  const GENIS = window.PX.genis;
  for (const m of [GENIS, window.PX.uc])
    m.addEventListener('change', () => {
      if (
        $('.ye-ilk') ||
        /^(harita|oyunum|koleksiyon|istatistik|ayarlar|yedek|kavramlar|projeler|godot|proje-.*)$/.test(
          window.YOL.simdi(),
        ) ||
        (/^(ders|zor|ekstra)-/.test(window.YOL.simdi()) && $('.yd-ders') && $('#win').hidden)
      ) {
        const e = $('.ed textarea') && window.Editor.son,
          d = e && e.durum();
        route();
        scrollTo(0, 0);
        if (d && $('.ed textarea') && window.Editor.son !== e) window.Editor.son.don(d);
      }
    });
  function yanKur(L) {
    const kap = $('#gerisi'),
      yan = document.createElement('div'),
      son = $('.yd-alt');
    yan.className = 'yd-yan';
    $('.yd-ders').classList.add('genis');
    const boss = $('.yd-ders>.vis');
    for (const x of [boss, ...kap.children]) if (x && x !== son && !x.classList.contains('edwrap')) yan.append(x);
    kap.insertBefore(yan, son);
    /* yer varsa görev kendi sütununa çıkar, Defter de yanında durur */
    const uc = window.PX.uc.matches && !L.kur && !!(L.vis || L.vis2);
    if (uc) {
      const g = document.createElement('div'),
        d = $('#defter');
      g.className = 'yd-gor';
      g.append(
        ...(L.denetim ? ['.gorev', '#okusec', '#plan'] : ['#okusec', '.gorev', '#plan'])
          .map(q => $(q, yan))
          .filter(Boolean),
      );
      if (d) g.append(d);
      kap.prepend(g);
      $('.yd-ders').classList.add('uc');
    }
    /* seviye kurma derslerinde asıl iş odada: oda sola geçer */
    if (L.kur) {
      const sol = document.createElement('div'),
        ed = $('.edwrap');
      sol.className = 'yd-sol';
      kap.insertBefore(sol, yan);
      sol.append($(L.vis2 ? '#dene2' : '#vissec'), ed);
    }
    /* kod alanını genişletme: düğme sağ tarafı gizler, aradaki çizgi sürüklenir. Çizginin yeri bu cihazda kalır. */
    else {
      const u = document.createElement('div'),
        b = document.createElement('button'),
        f = $('.fgit');
      u.className = 'yd-gen';
      b.type = 'button';
      b.id = 'kodgen';
      b.className = 'btn ghost small';
      b.onclick = () => kodGenis(!kap.classList.contains('kodtam'));
      if (f) u.append(f);
      u.append(b);
      $('.edwrap').prepend(u);
    }
    const c = document.createElement('div'),
      koy = o => {
        o = Math.min(72, Math.max(35, Math.round(o)));
        kap.style.setProperty('--sol', o + '%');
        kap.style.setProperty('--solk', o / 100);
        c.setAttribute('aria-valuenow', o);
        return o;
      };
    let oran = 53;
    try {
      oran = +localStorage.getItem('gdkoc.oran') || 53;
    } catch (e) {
      /* kayıt kapalı */
    }
    const yaz = () => {
      try {
        localStorage.setItem('gdkoc.oran', oran);
      } catch (e) {
        /* kayıt kapalı */
      }
    };
    c.className = 'yd-cizgi';
    c.tabIndex = 0;
    for (const [k, v] of [
      ['role', 'separator'],
      ['aria-orientation', 'vertical'],
      ['aria-valuemin', 35],
      ['aria-valuemax', 72],
      ['aria-label', T('Kod alanının genişliği')],
    ])
      c.setAttribute(k, v);
    c.onpointerdown = e => {
      e.preventDefault();
      c.setPointerCapture(e.pointerId);
      c.classList.add('tut');
    };
    c.onpointermove = e => {
      if (!c.classList.contains('tut')) return;
      const r = kap.getBoundingClientRect(),
        p = parseFloat(getComputedStyle(kap).paddingLeft),
        s = uc ? $('.edwrap').getBoundingClientRect().left - r.left - p : 0;
      oran = koy(((e.clientX - r.left - p - s) / (r.width - 2 * p - s - (uc ? 28 : 0))) * 100);
    };
    c.onpointerup = c.onpointercancel = () => {
      c.classList.remove('tut');
      yaz();
    };
    c.onkeydown = e => {
      const y = { ArrowLeft: -3, ArrowRight: 3 }[e.key];
      if (!y) return;
      e.preventDefault();
      oran = koy(oran + y);
      yaz();
    };
    c.ondblclick = () => {
      oran = koy(53);
      yaz();
    };
    kap.insertBefore(c, yan);
    oran = koy(oran);
    kodGenis(false);
  }
  function kodGenis(a) {
    const b = $('#kodgen');
    if (!b) return;
    $('#gerisi').classList.toggle('kodtam', a);
    b.textContent = a ? T('Görevi göster') : T('Kodu genişlet');
  }
  function gor(el, o) {
    if (el.closest('.yd-yan,.yd-gor')) kodGenis(false);
    const p = el.closest('.pane');
    if (p && sekAc) sekAc(p.dataset.p);
    el.scrollIntoView(o || { behavior: 'smooth', block: 'start' });
  }
  const sekmeli = L =>
    (!L.extra || L.zor) &&
    !L.oda &&
    !L.kur &&
    !L.boss &&
    (!!L.steps || (L.cozum || '').trim().split('\n').length >= 20);
  function sekmeKur() {
    const yer = {},
      bar = $('.sekme'),
      kap = $('#gerisi');
    let ac = 'g';
    sekAc = p => {
      if (p === ac) return;
      const ust = Math.floor(kap.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(bar).top || 0)),
        eski = Math.ceil(scrollY),
        yapisik = eski >= ust;
      if (yapisik) yer[ac] = eski - ust;
      ac = p;
      kap.querySelectorAll('.pane').forEach(x => x.classList.toggle('ac', x.dataset.p === p));
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === p)));
      if (yapisik || yer[p]) scrollTo({ top: ust + (yer[p] || 0), behavior: 'instant' });
    };
    bar.onclick = e => {
      const b = e.target.closest('[data-s]');
      if (b) sekAc(b.dataset.s);
    };
  }
  function renderLesson(L) {
    const isX = !!L.extra;
    if (!isX) {
      P.last = L.id;
      save();
    }
    updateTop();
    V.chrome(null);
    K.G(P);
    document.body.classList.add('yd');
    const parent = isX ? LESSONS.find(l => l.id === L.parent) : null;
    if (!P.step) P.step = {};
    const steps = L.steps || null,
      N = steps ? steps.length : 1;
    /* ulas: açılmış son adım. Bitmiş ders baştan alınınca (P.yine) adımlar yeniden sırayla açılır. */
    const ulas = () => (P.done[L.id] && !(P.yine || {})[L.id] ? N - 1 : Math.min(P.step[L.id] || 0, N - 1));
    let cur = steps ? ulas() : 0;
    const S = () => (steps ? steps[cur] : L);
    const hk = () => (steps ? L.id + ':' + cur : L.id);
    const bil = !isX && L.bilmece,
      nasYarim = !!bil && !P.done[L.id] && !!(P.nas || {})[L.id] && !!(window.NASIL || {})[L.id],
      bilOk = !nasYarim && (!!(P.bil || {})[L.id] || !!P.done[L.id]),
      gAd = L.oda ? (L.oda.ariza ? 'Arıza kaydı' : 'Hedef') : L.boss ? 'Savaş' : L.bos ? 'Ne olsun?' : 'Bulmaca';
    const konu =
      isX && !L.zor
        ? ''
        : L.bos
          ? window.BOSDEFTER(L)
          : L.konu.replace(
              /<div class="derin"><h3>Derine in<\/h3>([^]*)<\/div>$/,
              '<details class="derin" id="derin"><summary>Derine in <small>istersen, ders bitince</small></summary>$1</details>',
            );
    const dene2 = L.vis2
      ? `<section class="band vis" id="dene2"><h2 class="${L.kur ? '' : 'sr'}">${L.kur ? 'Odalar' : 'Dene'}</h2><div id="vis2"></div></section>`
      : '';
    const visHtml =
      L.vis && !L.boss
        ? `<section class="band vis" id="vissec"><h2 class="${L.kur ? '' : 'sr'}">${/^(plat|cooldown|chase|signal|stage|agac|yangin|maden|arena|koloni|canta|avci|soz|kare|egri|okunur|sesler)$/.test(L.vis.kind) ? 'Dene' : L.oda || L.kur ? 'Oda' : 'Kodunu izle'}</h2><div id="vis"></div></section>`
        : '';
    const calis = L.kur ? 'Kontrol et' : 'Çalıştır',
      genis = GENIS.matches,
      sek = sekmeli(L) && !genis;
    sekAc = null;
    document.body.classList.toggle('sek', sek);
    const okuB = isX ? '' : window.Atolye.okuHtml(L),
      adimB = steps ? '<h3>Adımlar</h3><ol class="steps" id="steps"></ol>' : '',
      gorevB = `<section class="gorev band"><h2 id="gtitle" class="${steps ? '' : 'sr'}">${gAd}</h2><div class="prose" id="gbody"></div>${!isX && (window.NASIL || {})[L.id] ? `<button type="button" class="btn ghost small" id="defterac">${T("Defter'i aç")}</button>` : ''}</section>`,
      defterB = L.oda
        ? `<details class="konu band"><summary>Defter <small>robotun bildiği komutlar</small></summary><div class="prose">${window.Oda.defter(L)}</div></details>`
        : konu
          ? `<details class="konu band" id="defter"><summary>Defter <small>takılınca aç</small></summary><div class="prose">${konu}</div></details>`
          : '',
      planB = L.plan ? '<section class="band plan" id="plan"></section>' : '';
    const sekB = (k, t) => `<button type="button" role="tab" data-s="${k}" aria-selected="${k === 'g'}">${t}</button>`,
      pane = (k, h) => `<div class="pane ${k === 'g' ? 'ac' : ''}" data-p="${k}">${h}</div>`;
    const ipB = `<ol class="hints" id="hints"></ol>
      <div class="ai"><label for="q">Yapay zekaya sor <small class="ai-only">Koduna ve test sonuçlarına bakar, çözümü söylemez.</small><small class="no-ai">Kodun ve test sonuçların da kopyalanır.</small></label>
        <textarea id="q" rows="2" placeholder="Nerede takıldın? Boş da bırakabilirsin."></textarea>
        <div class="acts"><button class="btn ai-only" id="ask" type="button">Sor</button><button class="btn ghost" id="askkop" type="button">Soruyu kopyala</button></div>
        <div class="answer" id="ans" role="status" hidden></div></div>
      <div id="parca" hidden></div>
      <button class="btn ghost small" id="parcaver" type="button" hidden>Kod parçalarını ver</button>
      <button class="btn ghost small" id="showsol" type="button" hidden>Çözümü göster</button>
      <pre class="sol" id="sol" hidden></pre>`;
    const edB = `<section class="band edwrap">${L.oda ? window.Oda.komutHtml(L.oda.kom) : ''}${L.kur ? '<details class="kalan" id="kurkod"><summary>Odanın kodu</summary><div id="ed"></div></details>' : (sek || genis ? `${genis ? '' : '<div class="yd-gen">'}<div class="fgit" hidden><select id="fgit" aria-label="Fonksiyona git"></select></div>${genis ? '' : '</div>'}` : '') + '<div id="ed"></div>'}
    </section>`,
      qaB = `<details class="qa band" id="qa"><summary>Soru sor <small id="qan"></small></summary>
      <p class="muted ai-only">Anlamadığın yeri sor, örnekle anlatsın. Görevi çözmez.</p><p class="muted no-ai">Sorunu yaz ve kopyala. Ders bilgisiyle birlikte kopyalanır, istediğin yapay zekaya yapıştırırsın.</p>
      <div class="chat" id="chat" aria-live="polite"></div>
      <div class="chips" id="chips">${[
        'Bunu daha basit, adım adım anlatır mısın?|Daha basit anlat',
        'Başka bir kod örneği verir misin?|Başka örnek',
        'Bu bir oyunda nerede ve nasıl kullanılır?|Oyunda nerede?',
        'Bu konuda en sık yapılan hatalar neler?|Sık hatalar',
      ]
        .map(x => {
          const [q, t] = x.split('|');
          return `<button type="button" class="btn ghost small" data-q="${esc(q)}">${t}</button>`;
        })
        .join('')}</div>
      <form class="qaf" id="qaf"><textarea id="qai" rows="2" placeholder="Örn: delta neden her şeyle çarpılıyor?" aria-label="Sorun"></textarea>
        <div class="qrow"><label class="chk"><input type="checkbox" id="qacode"> Kodumu da gönder</label><span class="qbtn"><button class="btn ghost" id="qakopb" type="button">Soruyu kopyala</button><button class="btn ai-only" id="qago" type="submit">Sor</button></span></div></form>
      <p class="muted" id="qakop" role="status" hidden></p>
      <button class="btn ghost small" id="qaclr" type="button" hidden>Sohbeti temizle</button>
    </details>`,
      sonB = `${!isX && window.ZOR[L.id] && P.done[L.id] ? `<section class="band"><h2>${T('Zor hâli')}</h2><p>${window.ZOR[L.id].title}. ${window.ZOR[L.id].sabit ? T('Aynı konuda daha zor bir problem.') : T('Bu dersteki koduna yeni bir kural eklersin.')}</p><a class="btn ghost" href="#zor-${L.id}">${P.done['zor-' + L.id] ? T('Yeniden aç') : T('Dene')}</a></section>` : ''}${!isX && window.BEDEL[L.id] ? '<section class="band bedel" id="bedel"></section>' : ''}${!isX && window.KIYAS[L.id] ? `<section class="band vis" id="absec"></section>` : ''}
    ${
      !isX && !L.boss && !L.oda && !L.bos
        ? `<section class="band extra"><h2>Biraz daha pratik</h2>${V.pratikHtml(L.id)}${L.kur ? '<div hidden>' : '<div>'}<p class="muted ai-only">İstersen yapay zeka bu konudan yeni bir alıştırma da yazar. Çözümü testlerden geçmeyen alıştırma sana gelmez.</p>
      <ul class="xl">${(P.extra[L.id] || []).map(x => `<li><a href="#ekstra-${esc(x.id)}">${esc(x.title)}</a>${P.done[x.id] ? ' <span class="pill ok">Bitti</span>' : ''}</li>`).join('')}</ul>
      <button class="btn ghost ai-only" id="mkx" type="button">Yeni alıştırma iste</button> <span class="muted" id="xst"></span>
      </div></section>`
        : ''
    }`;
    const not =
      [
        L.bos && (L.bos.ara || 'Boş sayfa görevi. Hazır kod yok, nasıl kuracağın sana kalmış.'),
        L.secmeli && 'Yan yolda bir ders. Atlarsan sonraki derslerde eksikliğini çekmezsin.',
        L.uzun && !GENIS.matches && 'Kodu uzun bir ders. Telefonda da olur ama bilgisayarda daha rahat edersin.',
      ]
        .filter(Boolean)
        .map(x => `<p class="nott">${x}</p>`)
        .join('') + (L.id === 'final' ? window.sozHtml(P) : '');
    main.innerHTML = YG.dersHtml({
      baslik: L.title,
      renk: CH_COL[L.ch] || 'var(--c-t)',
      geri: isX && !P.done[parent.id] ? 'ders-' + parent.id : geriYer,
      calis,
      not,
      bitti: !!P.done[L.id],
      ustte: L.boss ? '<section class="band vis" id="vissec"><div id="vis"></div></section>' : '',
      bil: !!bil,
      soru: bil && !bilOk ? bilHtml(L) : '',
      ipucu: ipB,
      son: sonB,
      menu: `${adimB}${defterB}${qaB}${bil && bilOk ? `<details class="konu band"><summary>Sence? <small>cevapladın, yine bak</small></summary><div class="bil">${bilHtml(L, true)}</div></details>` : ''}<div class="acts"><button class="btn ghost" id="reset" type="button">${P.done[L.id] && !isX && !(K.G(P).st[L.id] & 2) ? 'Yıldız için baştan' : 'Baştan'}</button><button class="btn ghost" id="onceki" type="button" hidden>Önceki kodum</button></div><div class="confirm" id="cf" hidden></div><p class="bildirl"><a href="#bildir">${T('Bir şey bozuksa bildir')}</a></p>`,
      govde: sek
        ? `<div class="sekme" role="tablist">${sekB('g', 'Görev')}${sekB('k', 'Kod')}${!L.ust && visHtml ? sekB('d', 'Dene') : ''}</div>
      ${pane('g', (L.denetim ? gorevB + okuB : okuB + gorevB) + (L.ust ? visHtml : '') + dene2 + planB)}${pane('k', '<details class="ozgorev band" id="ozgorev"><summary></summary><div class="prose"></div></details>' + edB)}${visHtml && !L.ust ? pane('d', visHtml) : ''}`
        : `${!L.denetim ? okuB + gorevB : genis ? gorevB + okuB : gorevB}${L.kur ? '' : dene2}${planB}${L.kur ? visHtml + dene2 : ''}${L.ust ? visHtml : ''}${edB}${L.denetim && !genis ? okuB : ''}${L.ust || L.kur ? '' : visHtml}`,
    });

    if (genis) {
      yanKur(L);
      if (bil && !bilOk) YG.fon(L.ch, P);
    }
    YG.dersKur();
    window.Atolye.okuBagla();
    let kurApi = null;
    if (sek) sekmeKur();
    const ed = editor(
      $('#ed'),
      P.code[L.id] || L.starter,
      v => {
        P.code[L.id] = v;
        save();
        if (kurApi) kurApi.oku(v);
        fonk(v);
      },
      () => $('#run').click(),
      L,
    );
    if (sek) {
      const g0 = ed.goto,
        o0 = ed.odak;
      ed.goto = l => {
        sekAc('k');
        g0(l);
      };
      ed.odak = () => {
        sekAc('k');
        o0();
      };
    }
    /* uzun kodda fonksiyona atla */
    function fonk(v) {
      const f = $('#fgit');
      if (!f) return;
      const l = v
        .split('\n')
        .map((x, i) => [i + 1, (/^[ \t]*(?:static )?(func|class) +(\w+)/.exec(x) || []).slice(1).join(' ')])
        .filter(x => x[1]);
      f.parentNode.hidden = l.length < 3;
      const h =
        '<option value="">Fonksiyona git</option>' +
        l.map(x => `<option value="${x[0]}">${esc(x[1])}</option>`).join('');
      if (f.dataset.h !== h) {
        f.dataset.h = h;
        f.innerHTML = h;
      }
    }
    if ($('#fgit')) {
      fonk(ed.get());
      $('#fgit').onchange = e => {
        const l = +e.target.value;
        e.target.value = '';
        if (l) ed.goto(l);
      };
    }
    /* Silinen kod bir kez geri alınabilir */
    const sakla = () => {
      const v = ed.get();
      if (v.trim() === L.starter.trim() || v === (P.eski || {})[L.id]) return;
      P.eski = P.eski || {};
      P.eski[L.id] = v;
      if (P.geri) delete P.geri[L.id];
      save();
      $('#onceki').hidden = false;
    };
    $('#onceki').hidden = !(P.eski || {})[L.id];
    $('#onceki').onclick = () => {
      const v = P.eski[L.id],
        simdi = ed.get();
      if (v === simdi) return;
      P.eski[L.id] = simdi;
      ed.set(v);
      const r = steps && (P.geri || {})[L.id];
      if (r) {
        delete P.geri[L.id];
        P.step[L.id] = Math.max(P.step[L.id] || 0, r.s);
        if (!r.y && P.yine) delete P.yine[L.id];
        adimaGit(Math.min(r.a, N - 1));
      } /* "Kodu sıfırla"dan önceki adım */
      save();
    };
    let lastRes = null,
      visApi = null;
    if (L.oda) {
      ed.sona();
      const k = $('.komutlar');
      k.onmousedown = e => e.preventDefault();
      k.onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.sil) ed.sil();
        else ed.ekle(L.oda.kom[+b.dataset.p]);
      };
    }
    if (bil) bilBagla(L, nasYarim, bilOk);
    if (L.plan) planBagla(L, ed);
    if (L.vis && L.vis.ayar)
      L.vis.yaz = m => {
        const r = window.sabitYaz(ed.get(), m);
        ed.set(r.src);
        return r.eksik;
      };
    if (L.vis && L.vis.ab)
      L.vis.defter = {
        a: s => {
          const r = K.deneyA(P, L.id, s);
          if (s !== undefined) save();
          return r;
        },
        yaz: k => {
          const r = K.deneyYaz(P, Object.assign({ ders: L.id }, k));
          save();
          return r;
        },
        not: (id, t) => {
          K.deneyNot(P, id, t);
          save();
        },
        liste: () =>
          K.deney(P)
            .kayit.filter(r => r.ders === L.id)
            .reverse(),
        koy: s => {
          sakla();
          ed.set(s);
        },
      };
    if (L.kur) {
      L.kur.yaz = v => ed.set(v);
      $('#kurkod').ontoggle = () => ed.sigdir();
    }
    if (L.vis && (L.vis.kind === 'egri' || L.vis.kind === 'teshis')) L.vis.yazKod = v => ed.set(v);
    if (L.vis && L.vis.kind === 'okunur') L.vis.isaret = () => cur === N - 1 || !!P.done[L.id];
    if (L.vis) {
      visApi = mountVis(L, $('#vis'), () => ed.get());
      if (L.vis.ayarSonra && P.done[L.id]) visApi.ayarAc();
    }
    if (L.kur && !L.vis2) kurApi = visApi;
    let vis2 = null;
    if (L.vis2) {
      const dur = stopVis;
      vis2 = (L.kur ? window.visKur : window.MadenSahne.visDuello)(L, $('#vis2'), () => ed.get());
      const v2 = vis2;
      stopVis = () => {
        if (dur) dur();
        v2.stop();
      };
      if (L.kur) {
        kurApi = vis2;
        vis2 = null;
      }
    }

    if ($('#bedel')) bedelBagla(L);
    if ($('#absec'))
      kiyasBagla(
        L,
        () => ed.get(),
        () => {
          if (visApi && visApi.dur) visApi.dur();
        },
      );

    const hintsEl = $('#hints');
    const showHints = n => {
      const H = S().hints || [];
      $('#hinth').textContent = n ? 'İpuçları' : 'Takıldın mı?';
      hintsEl.innerHTML = H.slice(0, n)
        .map(h => `<li>${isX && !L.zor ? codeify(h) : h}</li>`)
        .join('');
      $('#hint').textContent = n >= H.length ? 'İpucu bitti' : 'İpucu ' + (n + 1) + '/' + H.length;
      const p = n >= H.length ? parcaList() : [];
      $('#parcaver').hidden = !p.length || parcaOn;
      $('#showsol').hidden = n < H.length || (p.length > 0 && !parcaOn);
    };
    /* İpuçları bitince önce karışık satırlar, en son çözüm */
    let parcaOn = false;
    const parcaList = () => {
      if (L.kur) return [];
      const p = window.Oda.parcalar(S().cozum || L.cozum, steps ? (cur ? steps[cur - 1].cozum : L.starter) : L.starter);
      return p.length > 1 && p.length <= 24 ? p : [];
    };
    $('#parcaver').onclick = () => {
      const p = parcaList();
      parcaOn = true;
      const h = $('#parca');
      h.hidden = false;
      h.innerHTML = window.Oda.parcaHtml(p);
      h.onclick = e => {
        const b = e.target.closest('[data-p]');
        if (b) {
          ed.ekle(p[+b.dataset.p]);
          b.classList.add('kon');
        }
      };
      showHints(hn);
      if (!L.kur) gor($('#ed'));
    };
    let hn = 0;
    const renderStep = () => {
      $('#gbody').innerHTML = isX && !L.zor ? codeify(L.gorevText) : S().gorev;
      $('#gtitle').textContent = steps ? cur + 1 + '. adım: ' + S().baslik : isX ? 'Görev' : gAd;
      if (steps) {
        const u = ulas(),
          bitti = P.done[L.id] && !(P.yine || {})[L.id];
        $('#steps').innerHTML = steps
          .map(
            (st, j) =>
              `<li class="${j === cur ? 'now' : j < u || bitti ? 'done' : ''}"><button type="button" data-ad="${j}" ${j > u ? 'disabled' : ''} ${j === cur ? 'aria-current="step"' : ''}><span>${j + 1}</span>${esc(st.baslik)}</button></li>`,
          )
          .join('');
        const n = $('#steps .now'),
          k = $('#steps');
        if (n) k.scrollLeft = Math.max(0, n.offsetLeft - k.offsetLeft - 16);
        const es = S().eski && P.code[S().eski];
        $('#gbody').insertAdjacentHTML(
          'beforeend',
          es
            ? `<details class="eskikod"><summary>Eski kodun: ${esc((LESSONS.find(l => l.id === S().eski) || {}).title || '')}</summary><pre class="kod">${editor.hl(es)}</pre></details>`
            : '',
        );
      }
      YG.sonra(null);
      YG.ilerle(cur, N);
      if (sek) {
        $('#ozgorev summary').textContent = $('#gtitle').textContent;
        $('#ozgorev .prose').innerHTML = $('#gbody').innerHTML;
      }
      hn = Math.min(P.hints[hk()] || 0, (S().hints || []).length);
      parcaOn = false;
      $('#parca').hidden = true;
      $('#sol').hidden = true;
      $('#cf').hidden = true;
      $('#cf').innerHTML = '';
      {
        const an = $('#ans');
        if (an) {
          an.hidden = true;
          an.innerHTML = '';
        }
      }
      showHints(hn);
    };
    renderStep();
    let kosu = 0; /* Baştan ve adım değiştirme, süren kontrolü geçersiz kılar */
    const kosuBitir = () => {
      kosu++;
      const b = $('#run');
      b.disabled = false;
      b.firstChild.textContent = calis;
    };
    const adimaGit = j => {
      kosuBitir();
      cur = j;
      lastRes = null;
      renderStep();
      $('#win').hidden = true;
      YG.kapat();
    };
    if (steps)
      $('#steps').onclick = e => {
        const b = e.target.closest('[data-ad]');
        if (b && +b.dataset.ad !== cur) adimaGit(+b.dataset.ad);
      };
    $('#hint').onclick = () => {
      const kapali = $('#hintsec').hidden;
      YG.kapat();
      $('#hintsec').hidden = false;
      if (kapali && hn) return;
      if (hn < (S().hints || []).length) {
        hn++;
        P.hints[hk()] = hn;
        save();
        showHints(hn);
      }
    };
    const confirmBox = (yer, msg, yes, fn) => {
      /* yer: onayın altında açılacağı düğme satırı */
      const cf = $('#cf');
      yer.after(cf);
      cf.hidden = false;
      cf.innerHTML = `<p>${msg}</p><button class="btn small" type="button">${yes}</button> <button class="btn ghost small" type="button">Vazgeç</button>`;
      const [a, b] = cf.querySelectorAll('button');
      a.onclick = () => {
        cf.hidden = true;
        fn();
      };
      b.onclick = () => {
        cf.hidden = true;
      };
      requestAnimationFrame(() =>
        cf.scrollIntoView({ block: 'nearest' }),
      ); /* İngilizcede yazı çevrilince kutunun boyu değişir */
    };
    /* kod ilk haline, adımlı ders ilk adıma döner. İpuçlarına dokunmaz. */
    const kodBas = () => {
      if (P.geri) delete P.geri[L.id];
      P.bas = Object.assign(P.bas || {}, { [L.id]: Date.now() });
      kosuBitir();
      sakla();
      ed.set(L.starter);
      ed.mark(0);
      if (steps) {
        cur = 0;
        if (P.done[L.id]) P.yine = Object.assign(P.yine || {}, { [L.id]: 1 });
        P.xs = Object.assign(P.xs || {}, {
          [L.id]: P.done[L.id] ? N : Math.max((P.xs || {})[L.id] || 0, P.step[L.id] || 0),
        });
        P.step[L.id] = 0;
      }
      save();
      lastRes = null;
      $('#win').hidden = $('#ressec').hidden = true;
      renderStep();
    };
    /* Yardım'daki "Baştan": ders yıldız için yeniden çözülür, ipuçları da sıfırlanır */
    $('#reset').onclick = () =>
      confirmBox(
        $('#reset').parentNode,
        (L.kur ? 'Oda' : 'Kodun') +
          ' ilk haline dönsün mü? Şimdiki kodunu "Önceki kodum" ile geri alabilirsin. ' +
          (steps ? 'İlk adıma dönersin, i' : 'İ') +
          'puçları da sıfırlanır.' +
          (isX ? '' : ' Bu sefer ipucusuz çözersen ikinci yıldızı alırsın.'),
        'Evet, baştan başla',
        () => {
          for (const k of Object.keys(P.hints)) if (k === L.id || k.startsWith(L.id + ':')) delete P.hints[k];
          P.bas = Object.assign(P.bas || {}, { [L.id + ':i']: Date.now() });
          const g = K.G(P);
          delete g.sol[L.id];
          delete g.tries[L.id];
          kodBas();
        },
      );
    /* editörün üstündeki "Kodu sıfırla": yalnızca kod. İlerlemiş adım varsa önce sorar. */
    {
      const sifirla = (yer, sonra) => {
        const yap = () => {
          const v = ed.get(),
            r = { a: cur, s: P.step[L.id] || 0, y: (P.yine || {})[L.id] ? 1 : 0 };
          kodBas();
          if (steps && (P.eski || {})[L.id] === v) {
            P.geri = Object.assign(P.geri || {}, { [L.id]: r });
            save();
          }
          if (!$('#onceki').hidden) sonra();
        };
        if (cur)
          confirmBox(
            yer.closest('.yd-gen') || yer,
            T('Kodun ilk haline dönsün mü? İlk adıma dönersin. Şimdiki kodunu "Önceki kodum" ile geri alabilirsin.'),
            T('Evet, sıfırla'),
            yap,
          );
        else yap();
      };
      const r = ed.sifirKur({ sor: sifirla, geri: () => $('#onceki').click() }),
        u = $('.edwrap .yd-gen');
      if (u) {
        const k = $('#kodgen');
        if (k) u.insertBefore(r, k);
        else u.append(r);
      }
    }
    $('#showsol').onclick = () => {
      const sol = $('#sol');
      if (!sol.hidden) {
        sol.hidden = true;
        return;
      }
      sol.hidden = false;
      K.G(P).sol[L.id] = 1;
      save();
      const cz = S().cozum || L.cozum;
      sol.innerHTML = `${steps ? '<small>Bu adımın sonunda kod böyle olabilir:</small><br>' : L.bos ? '<small>Çözümlerden biri. Seninki buna benzemek zorunda değil.</small><br>' : ''}<code>${editor.hl(cz)}</code><button class="btn small" id="usesol" type="button">${L.kur ? 'Odaya koy' : 'Editöre koy'}</button>`;
      $('#usesol').onclick = () =>
        confirmBox(
          sol,
          (L.kur ? 'Kurduğun oda gidecek' : 'Editördeki kodun gidecek') +
            ', yerine çözüm gelecek. Önce kendin denersen daha iyi öğrenirsin.',
          'Çözümü koy',
          () => {
            sakla();
            ed.set(cz);
            YG.kapat();
            if (!L.kur) gor($('#ed'));
          },
        );
    };
    const ipucu = () => ipucuIstek(L, ed.get(), lastRes, $('#q').value.trim());
    $('#ask').onclick = () => ipucuSor(ipucu(), $('#ans'), $('#ask'));
    $('#askkop').onclick = () => AI.kopyala(ipucu(), $('#ans'));
    qaMount(L, () => ({ step: steps ? S() : null, code: ed.get() }));
    const mk = $('#mkx');
    if (mk) mk.onclick = () => makeExtra(L, mk, $('#xst'));

    /* kod geçti: adımı ya da dersi kaydet, kazancı döndür */
    const gecti = src => {
      if (!isX && K.MODS.includes(L.id) && cur === N - 1) K.G(P).ok[L.id] = src;
      if (steps && cur < N - 1) {
        const yeni = !P.done[L.id] && cur + 1 > Math.max(P.step[L.id] || 0, (P.xs || {})[L.id] || 0);
        P.step[L.id] = Math.max(P.step[L.id] || 0, cur + 1);
        const a = yeni ? K.addXp(P, 15) : { n: 0, up: 0 };
        kartlar.push(...V.celeOf(a.up));
        return a;
      }
      if (P.yine) delete P.yine[L.id];
      const r = K.finish(P, L);
      if (L.oda && window.Robot.satirSay(src) <= L.oda.kisa && !(r.st & 4)) {
        const b = K.bonus(P, L.id);
        r.st |= 4;
        r.xp += b.n;
        r.why.push(['Kısa kod', b.n]);
        r.up = r.up || b.up;
      }
      if (L.zor) {
        r.st = K.G(P).st[L.parent] || 0;
        if (!K.G(P).sol[L.id]) {
          const b = K.bonus(P, L.parent);
          r.st |= 4;
          if (b.n) {
            r.xp += b.n;
            r.why.push(['Üçüncü yıldız', b.n]);
            r.up = r.up || b.up;
          }
        }
      }
      kartlar.push(...V.celeOf(r.up, r.yeni));
      return r;
    };
    $('#run').onclick = () => {
      const btn = $('#run'),
        no = ++kosu,
        bosa = () => no !== kosu || !main.contains(btn);
      YG.sonra(null);
      btn.disabled = true;
      btn.firstChild.textContent = 'Çalışıyor…';
      K.unlockAudio();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      setTimeout(async () => {
        if (bosa()) return;
        const src = duzelt(ed);
        const res = EN.runTests(L, src, cur),
          g = K.G(P);
        lastRes = res;
        g.tries[L.id] = (g.tries[L.id] || 0) + 1;
        const kazanc = res.passed ? gecti(src) : null;
        save(); /* ilerleme hemen yazılır, animasyon yarıda kalsa da ders bitmiş sayılır */
        if (L.oda && !res.compileError) {
          $('#ressec').hidden = $('#win').hidden = true;
          $('#vissec').scrollIntoView({ behavior: 'smooth', block: 'start' });
          await visApi.kosu(src);
          if (bosa()) return;
        }
        btn.firstChild.textContent = calis;
        showHints(hn);
        $('#win').hidden = true;
        if (vis2) vis2.onRun(res);
        if (L.oda) {
          /* sahnesi yukarıda oynadı */
        } else if (visApi && visApi.reset) visApi.reset();
        else if (visApi && visApi.onRun) visApi.onRun(res);
        if (!res.passed && !L.oda && g.tries[L.id] >= 2 && !hn && $('#ydmenu #defter')) $('#ydac').classList.add('bak');
        const hedef = !res.compileError && (L.boss || L.ust || sek) ? $('#vissec') : null;
        if (hedef) gor(hedef, { behavior: 'instant', block: 'start' });
        const bekle =
          L.oda && !res.compileError
            ? odaSonuc(res, ed)
            : YG.sonuc(res, src, ed, P, { cur, kur: L.kur, hit: L.boss && visApi ? visApi.hit : null, bosa });
        await bekle;
        if (bosa()) return; /* bu arada sayfadan çıkıldı ya da adım değişti */
        if (L.boss && visApi) {
          visApi.end(res);
          if (res.passed) await new Promise(f => setTimeout(f, 1500));
          if (bosa()) return;
        }
        btn.disabled = false;
        if (!res.passed) return;
        updateTop();
        if (steps && cur < N - 1) {
          K.snd('adim');
          YG.adim({
            no: cur + 1,
            xp: kazanc.n,
            metin:
              'Sırada <b>' +
              esc(steps[cur + 1].baslik) +
              '</b> var. ' +
              (L.kur && L.kur.izle
                ? ''
                : L.kur
                  ? 'Kurduğun oda duruyor, onu değiştireceksin.'
                  : 'Aynı kodun üstüne ekleyeceksin.'),
            dene: !!L.vis && !L.kur,
            git: () => {
              adimaGit(cur + 1);
              if (sek) sekAc('g');
              gor($('#gtitle'));
            },
            bak: () => gor($('#vissec')),
          });
          V.cele(kartlar);
          kartlar = [];
        } else {
          const r = kazanc;
          if (steps) renderStep();
          if (L.vis && L.vis.ayarSonra) visApi.ayarAc();
          showWin(L, r);
          if (kartlar.length)
            setTimeout(
              () => {
                if (main.contains(btn)) kartGoster();
              },
              L.boss || $('.yd-bolum') ? 4600 : 2600,
            );
        }
      }, 30);
    };
  }

  /* ---------- açılış bilmecesi: önce tahmin, sonra açıklama ve eldeki parça ---------- */
  function bilHtml(L, eski, akis) {
    /* akis: örnek ayrı sayfada, burada tekrar gösterilmez */
    const N = (window.NASIL || {})[L.id],
      b = L.bilmece,
      c = (P.bil || {})[L.id],
      ok = c || P.done[L.id],
      op = b.o.map((o, i) => [o, i]);
    for (let i = 0; i < (L.id.length * 7 + L.id.charCodeAt(1)) % op.length; i++) op.push(op.shift());
    return `<h2>Sence?</h2><div class="prose">${b.s}</div>${b.kod ? `<pre class="kod">${editor.hl(b.kod)}</pre>` : ''}
    <div class="siklar metin">${op.map(([o, i]) => `<button type="button" data-i="${i}" ${ok ? 'disabled' : ''} class="${ok && !i ? 'ok' : ok && c === i + 1 ? 'no' : ''}">${o}</button>`).join('')}</div>
    ${ok ? `<div class="aciklama"><div class="prose">${c === 1 ? '<p><b>Bildin.</b></p>' : c ? (b.n && b.n[c - 2] ? `<p class="neden">${b.n[c - 2]}</p>` : '<p><b>Böyle değilmiş.</b></p>') : ''}${b.a}</div></div>${N ? (!akis && (P.done[L.id] || eski) ? YG.nasilHtml(N) : '') : b.parca ? `<div class="elde"><h3>Eline geçen parça</h3><pre class="kod">${editor.hl(b.parca)}</pre></div>` : ''}` : '<p class="muted"></p>'}`;
  }
  /* Bölümler arasında gezinti. gorevde: görev açık, bölümlere yalnızca geri okuyla dönülür; o sırada ilerleme kaydı değişmez. */
  function bilBagla(L, yarim, gorevde) {
    const h = $('#bil');
    if (!h) return; /* bilmecesi olmayan ders */
    const N = (window.NASIL || {})[L.id],
      cevapli = () => !!((P.bil || {})[L.id] || P.done[L.id]);
    let don = null;
    const adimda = i => {
      if (don || (P.nas || {})[L.id] === i) return;
      P.nas = Object.assign(P.nas || {}, { [L.id]: i });
      save();
    }; /* pencere ya da sayfa değişirse aynı adımdan sürer */
    const goreve = () => {
      don = goreve;
      if (P.nas && P.nas[L.id]) {
        delete P.nas[L.id];
        save();
      }
      YG.goreve(h);
      YG.geri(gorevden);
    };
    const gorevden = () => {
      YG.gorevden(h);
      if (GENIS.matches) YG.fon(L.ch, P);
      if (N) nasil(N.adim.length);
      else soru();
    };
    const konu = (sondan, ilk) => YG.konu(h, L, { bit: () => soru(), don, sondan, ilk });
    const nasil = ilk => YG.nasil(h, N, { bit: goreve, adimda, ilk, geri: () => soru(), don });
    const ileri = () => (N ? nasil(1) : goreve());
    const soru = yeni => {
      h.innerHTML = bilHtml(L, false, true);
      YG.geri(() => konu(true));
      if (cevapli()) return YG.bildi(h, ileri, don, yeni);
      YG.soruda(h);
    };
    h.onclick = e => {
      const b = e.target.closest('.siklar button');
      if (!b || b.disabled) return;
      P.bil = P.bil || {};
      P.bil[L.id] = +b.dataset.i + 1;
      if (N) P.nas = Object.assign(P.nas || {}, { [L.id]: 1 });
      save();
      K.unlockAudio();
      K.snd(b.dataset.i === '0' ? 'ok' : 'tik', 4);
      soru(true);
    };
    YG.gorevKur(!gorevde);
    if (gorevde) {
      don = goreve;
      YG.geri(gorevden);
    } else if (yarim) nasil(P.nas[L.id]);
    else konu(false, true); /* önce konu anlatılır, sonra sorulur */
  }
  /* ---------- boss planı: önce sen böl, sonra yaz ---------- */
  function planBagla(L, ed) {
    const h = $('#plan'),
      v = (P.plan || {})[L.id] || '',
      bitti = P.done[L.id];
    if (L.planSoru) {
      /* iki soru, iki cevap: kayıtta yine satır satır durur */
      const [bir, ...iki] = v.split('\n');
      h.innerHTML = `<h2>Önce teşhis</h2>${L.planSoru.map((s, i) => `<label for="ps${i}">${s}</label><textarea rows="2" id="ps${i}">${esc(i ? iki.join('\n') : bir)}</textarea>`).join('')}
      ${bitti ? `<h3>Böyle de düzeltilebilirdi</h3><ol>${L.plan.map(x => `<li>${x}</li>`).join('')}</ol>` : ''}`;
      const ts = [...h.querySelectorAll('textarea')];
      for (const t of ts)
        t.oninput = () => {
          P.plan = P.plan || {};
          P.plan[L.id] = ts.map(x => x.value.replace(/\s*\n\s*/g, ' ')).join('\n');
          save();
        };
      return;
    }
    h.innerHTML = `<h2>Planın</h2><p>Kod yazmadan önce işi kendi cümlelerinle parçala. Neyi önce yapacaksın, hangisi ötekine dayanıyor? Her satıra bir parça.</p>
    <textarea rows="4" aria-label="Planın" placeholder="Önce ...&#10;Sonra ...&#10;En son ...">${esc(v)}</textarea><div class="acts"><button type="button" class="btn ghost">Koda yorum olarak ekle</button></div>
    ${bitti ? `<h3>Böyle de bölünebilirdi</h3><ol>${L.plan.map(x => `<li>${x}</li>`).join('')}</ol>` : ''}`;
    const t = $('textarea', h);
    t.oninput = () => {
      P.plan = P.plan || {};
      P.plan[L.id] = t.value;
      save();
    };
    $('button', h).onclick = () => {
      const ls = t.value
        .split('\n')
        .map(x => x.trim())
        .filter(Boolean);
      if (!ls.length) return t.focus();
      const k = ed
          .get()
          .split('\n')
          .filter(l => !/^# \d+\) /.test(l)),
        i = Math.max(0, k.findIndex(l => /^extends\b/.test(l)) + 1);
      k.splice(i, 0, ...ls.map((x, j) => '# ' + (j + 1) + ') ' + x));
      ed.set(k.join('\n'));
      $('#ed').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }
  /* Robot odası: sonuç sahnede görünür, burada yalnızca derleme hatası ve satır işareti kalır */
  async function odaSonuc(res, ed) {
    const k = res.results.find(r => !r.ok),
      m = k && /\(satır (\d+)\)$/.exec(k.msg || '');
    ed.mark(m ? +m[1] : 0);
    $('#ressec').hidden = true;
  }

  /* Telefonun koyduğu kıvrık tırnak gibi harfleri düzeltip çalışan kodu editöre de yazar */
  function duzelt(ed) {
    const a = ed.get(),
      b = GD.duzelt(a);
    if (b !== a) ed.set(b);
    return b;
  }

  /* Tasarım dersi bitince: bu kararı kim sevmez, bedeli ne? Doğru cevabı yok, seçim P.bedel'de durur. Bedel önce sorulur, sonra gösterilir. */
  function bedelBagla(L) {
    const h = $('#bedel'),
      k = window.BEDEL[L.id];
    let ac = false;
    const ciz = () => {
      const s = ((P.bedel || {})[L.id] || {}).s;
      h.innerHTML = `<h2>${T('Bunu kim sevmez?')}</h2><p>${T('Her tasarım kararı birinin hoşuna gitmez. En çok kimin canı sıkılır?')}</p><div class="siklar metin">${k.kim.map((x, i) => `<button type="button" data-s="${i}" class="${s === i ? 'secim' : ''}" aria-pressed="${s === i}">${x[0]}</button>`).join('')}</div>${s === undefined || !k.kim[s] ? '' : `<div class="aciklama" role="status"><p>${k.kim[s][1]}</p></div><h3>${T('Peki sen neyi feda ettin?')}</h3>${ac ? `<p>${k.feda}</p>` : `<p>${T('Önce kendin bir cümleyle söyle, sonra bizimkine bak.')}</p><button type="button" class="btn ghost" data-ac>${T('Bizim cevabımız')}</button>`}`}`;
    };
    h.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      K.snd('tik');
      if ('ac' in b.dataset) ac = true;
      else {
        P.bedel = P.bedel || {};
        P.bedel[L.id] = { s: +b.dataset.s, t: Date.now() };
        save();
      }
      const y = b.dataset.s;
      ciz();
      const f = y === undefined ? null : h.querySelector(`[data-s="${y}"]`);
      if (f) f.focus({ preventScroll: true });
    };
    ciz();
  }

  /* Biten mekaniğin karşılaştırması: aynı parkur, iki ayar. Doğru cevabı yok, seçim P.kiyas'ta durur. */
  function kiyasBagla(L, getSrc, anaDur) {
    const h = $('#absec'),
      k = window.KIYAS[L.id],
      AD = [...k.etiket, 'Fark etmedim'],
      sec = () => ((P.kiyas || {})[L.id] || {}).s;
    h.innerHTML = `<h2>Hangisi daha iyi?</h2><p>${k.soru}</p><div id="abvis"></div><div class="acts" id="abac"><button type="button" class="btn">Karşılaştır</button></div><div id="abcevap"></div>`;
    const cevap = () => {
      const s = sec();
      $('#abcevap').innerHTML =
        `<p><b>Hangisini oyununa koyardın?</b></p><div class="siklar metin">${AD.map((x, i) => `<button type="button" data-s="${i}" class="${s === i ? 'secim' : ''}" aria-pressed="${s === i}">${x}</button>`).join('')}</div>${s === undefined ? '' : `<div class="aciklama"><p>${k.a}</p></div>`}`;
    };
    if (sec() !== undefined) cevap();
    $('#abac button').onclick = () => {
      K.unlockAudio();
      anaDur();
      $('#abac').remove();
      const eksik = window.sabitYaz(getSrc(), k.sabit).eksik;
      const api = window.Stage(
          {
            vis: Object.assign({}, L.vis, {
              ayar: null,
              ornek: null,
              dugme: null,
              olcum: false,
              startText: 'Oyna',
              kiyas: { etiket: k.etiket, sabit: k.sabit, gorsel: false },
            }),
          },
          $('#abvis'),
          eksik.length ? () => L.cozum : getSrc,
        ),
        dur = stopVis;
      if (eksik.length)
        $('#abvis').insertAdjacentHTML(
          'beforeend',
          `<p class="muted">Kodunda ${eksik.join(' ve ')} yok, burada örnek çözüm oynuyor.</p>`,
        );
      stopVis = () => {
        if (dur) dur();
        api.stop();
      };
      cevap();
      $('#abvis [data-k=start]').click();
      $('#absec').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $('#abcevap').onclick = e => {
      const b = e.target.closest('[data-s]');
      if (!b) return;
      P.kiyas = P.kiyas || {};
      P.kiyas[L.id] = { s: +b.dataset.s, t: Date.now() };
      save();
      K.snd('tik');
      cevap();
    };
  }

  function showWin(L, r) {
    const isX = !!L.extra,
      st = r.st,
      ek =
        L.zor && !(st & 4)
          ? [`<p>${T('Çözüme baktığın için üçüncü yıldız gelmedi. Yardım\'dan "Baştan"a bas ve kendin çöz.')}</p>`]
          : [];
    const nx = V.ileri(isX ? L.parent : L.id);
    if (L.plan) {
      const p = ((P.plan || {})[L.id] || '').trim();
      ek.push(
        `${
          p
            ? `<h3>${L.planSoru ? 'Teşhisin' : 'Planın'}</h3><ul>${p
                .split('\n')
                .filter(x => x.trim())
                .map(x => `<li>${esc(x)}</li>`)
                .join('')}</ul>`
            : ''
        }<h3>${L.planSoru ? 'Böyle de düzeltilebilirdi' : 'Böyle de bölünebilirdi'}</h3><ol class="ornekplan">${L.plan.map(x => `<li>${x}</li>`).join('')}</ol>`,
      );
    }
    ek.push(isX && !L.zor ? `<p>${codeify(L.ozetText || '')}</p>` : `<h3>Oyunlarda</h3><p>${L.ozet.oyun}</p>`);
    if (L.tasarim) ek.push(window.MadenSahne.fikirHtml(L));
    if (!isX && window.KAVRAM[L.id]) ek.push(V.kavramHtml(L.id, 'h3'));
    if (!isX) {
      ek.push(window.Dosyalar ? window.Dosyalar.dersHtml(P, L.id) : '');
      if (!(st & 2))
        ek.push(
          '<p>' +
            (L.bos && L.bos.ara ? 'Öteki iki yıldız' : 'İkinci yıldız') +
            ' için Yardım\'daki "Yıldız için baştan"a bas ve dersi ipucusuz çöz.</p>',
        );
      if (L.oda && !(st & 4))
        ek.push(
          '<p>Üçüncü yıldız için odayı en çok ' +
            L.oda.kisa +
            ' satırla çöz. Kodun ' +
            window.Robot.satirSay(P.code[L.id] || L.starter) +
            ' satır.</p>',
        );
      if (L.plan && !(st & 4))
        ek.push(
          '<p>' +
            (L.planSoru
              ? 'Üçüncü yıldız için teşhisteki iki soruyu da cevapla.'
              : 'Üçüncü yıldız için kod yazmadan önce planını en az iki satır yaz.') +
            '</p>',
        );
    }
    const bol = !isX && !L.secmeli && r.first ? ANA.filter(l => l.ch === L.ch) : [],
      dug = [];
    if (!isX && !L.boss && !L.oda && !L.bos && !(st & 4))
      dug.push(
        window.ZOR[L.id]
          ? `<a class="btn ghost" href="#zor-${L.id}">${T('Üçüncü yıldız')}</a>`
          : `<a class="btn ghost" href="#bonus-${L.id}">${T('Üçüncü yıldız')}</a>`,
      );
    /* Oyunum'a yalnızca bu dersle yeni bir bölüm açılınca çağrılır */
    {
      const b = r.first && !isX && K.LEVELS.find(l => l.ders.includes(L.id) && l.ders.every(d => P.done[d]));
      if (b)
        dug.push(
          `<a class="btn ghost" href="#oyunum" data-bolum="${b.id}">${T('Yeni bölümü oyna:')} ${esc(T(b.ad))}</a>`,
        );
    }
    $('#ydson').hidden = false;
    const son = [
      $('#bedel') && ['Bunu kim sevmez?', '#bedel'],
      $('#absec') && ['İki ayarı karşılaştır', '#absec'],
      $('#derin') && ['Derine in', '#derin'],
    ].filter(Boolean);
    {
      const g = bol.length && bol.every(l => P.done[l.id]) ? window.Atolye.oneri(P) : null;
      if (g && g.bolum === L.ch)
        dug.push(`<a class="btn ghost" href="#proje-${g.id}">${T('Bilgisayarda yap:')} ${esc(g.ad)}</a>`);
    }
    YG.kazan(L, r, {
      P,
      V,
      nx,
      isX,
      oyunda: !isX && (K.EKLER[L.id] || K.ILK[L.id]),
      ek: ek.join(''),
      dug,
      son,
      eklendi: (!isX && (K.EKLER[L.id] || (!P.done.zipla && K.ILK[L.id]))) || '',
      bolum:
        bol.length && bol.every(l => P.done[l.id])
          ? {
              ad: T(CHAPTERS.find(c => c.id === L.ch).title),
              ders: bol.length,
              yildiz: bol.reduce((t, l) => t + K.stars(P, l.id), 0),
            }
          : null,
      git: q => {
        const e = $(q);
        if (q === '#derin') {
          if (e.closest('#ydmenu')) YG.menu();
          e.open = e.closest('.konu').open = true;
        }
        gor(e);
      },
    });
  }

  /* ---------- serbest alan ---------- */
  function renderFree() {
    updateTop();
    V.chrome(null);
    const ilk =
        'extends Node\n\nfunc _ready():\n\tvar enemies = ["slime", "bat", "skeleton"]\n\tfor d in enemies:\n\t\tprint(d.to_upper(), " ' +
        T('geldi!') +
        '")\n',
      start = P.code.__free || ilk;
    main.innerHTML = `<div class="lesson" style="--cc:var(--c-t)">
    ${YG.ust('Serbest alan', geriYer)}
    <section class="band"><p class="prose">Burada ne istersen yaz. <code>_ready()</code> çalışır, <code>print</code> ile yazdırdıkların aşağıda çıkar. <code>add_child</code> ile node eklersen scene tree'yi da görürsün.</p></section>
    <section class="band edwrap"><div id="ed"></div><div class="acts"><button class="btn big" id="run" type="button">Çalıştır</button></div></section>
    <section class="band" id="ressec" hidden><h2>Çıktı</h2><div id="res"></div></section></div>`;
    const ed = editor(
      $('#ed'),
      start,
      v => {
        P.code.__free = v;
        save();
      },
      () => $('#run').click(),
    );
    ed.sifirKur({
      bas: ilk,
      bitti: () => {
        $('#ressec').hidden = true;
      },
    });
    $('#run').onclick = () => {
      const r = EN.runFree(duzelt(ed));
      $('#ressec').hidden = false;
      ed.mark(r.line || 0);
      $('#res').innerHTML =
        `<pre class="console">${esc(r.out.join('\n') || T('(ekrana bir şey yazılmadı)'))}</pre>${r.agac ? '<h3>Scene tree</h3><pre class="agac">' + esc(r.agac.join('\n')) + '</pre>' : ''}${r.err ? `<div class="errbox"><b>${r.line ? r.line + '. satırda hata var' : 'Hata var'}</b><p>${esc(r.err)}</p></div>` : ''}`;
    };
  }

  /* ---------- görseller ---------- */
  const VW = 640,
    VH = 360;
  const cssCache = new Map();
  let cssProbe = null;
  function css(n) {
    let v = cssCache.get(n);
    if (v) return v;
    if (!cssProbe) {
      cssProbe = document.createElement('i');
      cssProbe.style.display = 'none';
      document.body.appendChild(cssProbe);
    }
    cssProbe.style.color = 'var(' + n + ')';
    v = getComputedStyle(cssProbe).color || '#888';
    cssCache.set(n, v);
    return v;
  }
  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => cssCache.clear());
  } catch (e) {
    /* yok */
  }
  new MutationObserver(() => cssCache.clear()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class', 'style'],
  });
  function canvasIn(host) {
    const fig = document.createElement('div');
    fig.className = 'fig';
    const cv = document.createElement('canvas');
    fig.appendChild(cv);
    host.appendChild(fig);
    const ctx = cv.getContext('2d');
    const fit = () => {
      const r = fig.getBoundingClientRect();
      const d = window.devicePixelRatio || 1;
      cv.width = Math.max(1, r.width * d);
      cv.height = Math.max(1, r.height * d);
      ctx.setTransform(cv.width / VW, 0, 0, cv.height / VH, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(() => {
      fit();
      if (api.redraw) api.redraw();
    });
    ro.observe(fig);
    const toV = e => {
      const r = cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * VW, y: ((e.clientY - r.top) / r.height) * VH };
    };
    const api = { cv, ctx, fig, toV, ro, redraw: null };
    return api;
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function note(host) {
    const p = document.createElement('p');
    p.className = 'vnote';
    host.appendChild(p);
    return t => {
      p.textContent = t;
    };
  }
  function controls(host, defs) {
    const d = document.createElement('div');
    d.className = 'pad';
    d.innerHTML = defs
      .map(x => `<button type="button" class="btn ${x.cls || 'ghost'}" data-k="${x.k}">${x.t}</button>`)
      .join('');
    host.appendChild(d);
    return d;
  }
  function holdButtons(pad, held) {
    pad.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      if (!k.startsWith('a:')) return;
      const a = k.slice(2);
      const on = e => {
        e.preventDefault();
        held.add(a);
        b.classList.add('on');
        try {
          b.setPointerCapture(e.pointerId);
        } catch (er) {
          /* yok */
        }
      };
      const off = () => {
        held.delete(a);
        b.classList.remove('on');
      };
      b.addEventListener('pointerdown', on);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('lostpointercapture', off);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  function gridOf(L) {
    return (L.vis.grid || []).map(r => r.slice());
  }
  function toGDGrid(g) {
    return g.map(r => r.slice());
  }
  function callUser(src, fn, args, extra) {
    const prog = GD.parse(src);
    const rt = new GD.Runtime({ stepLimit: 3000000 });
    const cls = rt.load(prog);
    const inst = rt.instantiate(cls, null);
    if (extra) extra(rt, inst);
    return { v: rt.call(inst, fn, args), rt, inst };
  }

  function mountVis(L, host, getSrc) {
    const k = L.vis.kind;
    const M = {
      oda: window.Oda.OdaVis,
      boss: V.boss,
      agac: window.Atolye.visAgac,
      yangin: window.Atolye.visYangin,
      maden: (window.MadenSahne || {}).visMaden,
      sans: window.visSans,
      arena: window.visArena,
      koloni: window.visKoloni,
      canta: window.visCanta,
      avci: window.visAvci,
      soz: window.visSoz,
      kare: window.visKare,
      kur: window.visKur,
      egri: window.visEgri,
      teshis: window.visTeshis,
      okunur: window.visOkunur,
      sesler: window.visSesler,
      stage: (a, b, c) => window.Stage(a, b, c),
      bars: visBars,
      fill: visGrid,
      path: visGrid,
      cost: visGrid,
      dungeon: visDungeon,
      plat: visPlat,
      cooldown: visCooldown,
      chase: visChase,
      signal: visSignal,
    }[k];
    if (!M) return null;
    const api = M(L, host, getSrc, { P: () => P, save }) || {};
    stopVis = () => {
      if (api.stop) api.stop();
    };
    return api;
  }

  function visBars(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [{ k: 'go', t: 'Karışık diziyle çalıştır', cls: '' }]);
    let frames = [],
      fi = 0,
      raf = 0,
      arr = [],
      changed = -1;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      const a = frames[fi] || arr;
      if (!a.length) return;
      const mx = Math.max(...a.map(x => GD.num(x))) || 1,
        w = VW / a.length;
      a.forEach((v, i) => {
        const h = (GD.num(v) / mx) * (VH - 40);
        c.fillStyle = i === changed ? css('--acc') : css('--c-a');
        rrect(c, i * w + 3, VH - h - 10, w - 6, h, 4);
        c.fill();
      });
    };
    C.redraw = draw;
    const go = () => {
      cancelAnimationFrame(raf);
      arr = Array.from({ length: 16 }, () => 5 + Math.floor(Math.random() * 95));
      frames = [arr.slice()];
      fi = 0;
      changed = -1;
      try {
        const input = arr.slice();
        callUser(getSrc(), L.vis.fn, [input], rt => {
          rt.trace = {
            arr: input,
            on: (o, j) => {
              if (frames.length < 3000) frames.push(Object.assign(o.slice(), { j }));
            },
          };
        });
        say(frames.length - 1 + ' kez diziye yazdın. Sarı çubuk o adımda değişen eleman.');
      } catch (e) {
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      let last = 0;
      const step = t => {
        if (t - last > 70) {
          last = t;
          if (fi < frames.length - 1) {
            fi++;
            changed = frames[fi].j;
          } else changed = -1;
          draw();
        }
        if (fi < frames.length - 1) raf = requestAnimationFrame(step);
        else {
          changed = -1;
          draw();
        }
      };
      raf = requestAnimationFrame(step);
    };
    pad.querySelector('[data-k=go]').onclick = go;
    say('Kodunu yazıp "Karışık diziyle çalıştır"a bas, sıralamayı adım adım izle.');
    draw();
    return { stop: () => cancelAnimationFrame(raf), onRun: () => go() };
  }

  function visGrid(L, host, getSrc) {
    const k = L.vis.kind;
    const C = canvasIn(host),
      say = note(host);
    let g = gridOf(L);
    let bas = L.vis.bas || [0, 0],
      hedef = L.vis.hedef || [g[0].length - 1, g.length - 1];
    let order = [],
      shown = 0,
      path = [],
      raf = 0,
      cost = 0;
    const geo = () => {
      const R = g.length,
        Cn = g[0].length,
        s = Math.min(VW / Cn, VH / R);
      return { R, Cn, s, ox: (VW - s * Cn) / 2, oy: (VH - s * R) / 2 };
    };
    const draw = () => {
      const c = C.ctx,
        { R, Cn, s, ox, oy } = geo();
      c.clearRect(0, 0, VW, VH);
      const vis = new Map(order.slice(0, shown).map((p, i) => [p.x + ',' + p.y, i]));
      for (let y = 0; y < R; y++)
        for (let x = 0; x < Cn; x++) {
          const v = g[y][x];
          let col;
          if (k === 'cost') col = v === 0 ? css('--ink') : v >= 5 ? '#8a6a3f' : css('--grass');
          else col = v === 1 ? css('--ink') : css('--soft');
          c.fillStyle = col;
          c.fillRect(ox + x * s + 1, oy + y * s + 1, s - 2, s - 2);
          const vi = vis.get(x + ',' + y);
          if (vi !== undefined) {
            c.fillStyle = css('--c-a');
            c.globalAlpha = 0.35 + 0.65 * (1 - vi / Math.max(1, order.length));
            c.fillRect(ox + x * s + 1, oy + y * s + 1, s - 2, s - 2);
            c.globalAlpha = 1;
          }
        }
      if (path.length > 1) {
        c.strokeStyle = css('--acc');
        c.lineWidth = Math.max(3, s * 0.22);
        c.lineJoin = 'round';
        c.lineCap = 'round';
        c.beginPath();
        path.forEach((p, i) => {
          const px = ox + (p.x + 0.5) * s,
            py = oy + (p.y + 0.5) * s;
          if (i) c.lineTo(px, py);
          else c.moveTo(px, py);
        });
        c.stroke();
      }
      const dotAt = (p, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(ox + (p[0] + 0.5) * s, oy + (p[1] + 0.5) * s, s * 0.32, 0, 7);
        c.fill();
      };
      dotAt(bas, css('--c-t'));
      if (k !== 'fill') dotAt(hedef, css('--c-m'));
    };
    C.redraw = draw;
    const run = () => {
      cancelAnimationFrame(raf);
      order = [];
      path = [];
      shown = 0;
      const V = p => new GD.V2(p[0], p[1], true);
      try {
        const args = k === 'fill' ? [toGDGrid(g), V(bas)] : [toGDGrid(g), V(bas), V(hedef)];
        const r = callUser(getSrc(), L.vis.fn, args).v;
        if (!Array.isArray(r)) throw new Error('Fonksiyon bir Array döndürmeli, ' + GD.typeName(r) + ' döndü');
        const pts = r.filter(p => p instanceof GD.V2).map(p => ({ x: p.x, y: p.y }));
        if (k === 'fill') {
          order = pts;
          say(
            pts.length +
              ' hücre dolduruldu. Renk ne kadar koyuysa o kadar erken ziyaret edildi. Başlangıcı değiştirmek için bir hücreye dokun.',
          );
        } else {
          path = pts;
          cost = k === 'cost' ? pts.slice(1).reduce((a, p) => a + (g[p.y] ? g[p.y][p.x] : 0), 0) : pts.length - 1;
          say(
            pts.length
              ? k === 'cost'
                ? 'Yol maliyeti: ' +
                  cost +
                  ' (' +
                  (pts.length - 1) +
                  ' adım). Hücreye dokunarak çim → çamur → duvar arasında değiştir.'
                : 'Yol uzunluğu: ' + (pts.length - 1) + ' adım. Duvar eklemek/kaldırmak için hücrelere dokun.'
              : 'Yol bulunamadı (boş dizi döndü).',
          );
        }
      } catch (e) {
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      if (k === 'fill') {
        const anim = () => {
          shown = Math.min(order.length, shown + 1);
          draw();
          if (shown < order.length) raf = requestAnimationFrame(anim);
        };
        raf = requestAnimationFrame(anim);
      } else {
        shown = 0;
        draw();
      }
    };
    C.cv.addEventListener('pointerdown', e => {
      const p = C.toV(e),
        { s, ox, oy, R, Cn } = geo();
      const x = Math.floor((p.x - ox) / s),
        y = Math.floor((p.y - oy) / s);
      if (x < 0 || y < 0 || x >= Cn || y >= R) return;
      if (k === 'fill') {
        if (g[y][x] === 0) {
          bas = [x, y];
          run();
        }
        return;
      }
      if ((x === bas[0] && y === bas[1]) || (x === hedef[0] && y === hedef[1])) return;
      if (k === 'cost') g[y][x] = g[y][x] === 1 ? 5 : g[y][x] === 5 ? 0 : 1;
      else g[y][x] = g[y][x] ? 0 : 1;
      run();
    });
    const pad = controls(host, [
      { k: 'go', t: 'Haritada dene', cls: '' },
      { k: 'rs', t: 'Haritayı sıfırla' },
    ]);
    pad.querySelector('[data-k=go]').onclick = run;
    pad.querySelector('[data-k=rs]').onclick = () => {
      g = gridOf(L);
      bas = L.vis.bas || [0, 0];
      run();
    };
    say('Kodunu çalıştırınca sonuç burada çizilir.');
    draw();
    return { stop: () => cancelAnimationFrame(raf), onRun: run };
  }

  function visDungeon(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    let g = null,
      tohum = 1,
      raf = 0,
      reveal = 0;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      if (!g || !g.length || !Array.isArray(g[0])) return;
      const R = g.length,
        Cn = g[0].length,
        s = Math.min(VW / Cn, VH / R),
        ox = (VW - s * Cn) / 2,
        oy = (VH - s * R) / 2;
      for (let y = 0; y < R; y++)
        for (let x = 0; x < Cn; x++) {
          const v = g[y][x];
          const d = Math.abs(x - Cn / 2) + Math.abs(y - R / 2);
          c.fillStyle = v === 0 ? (d <= reveal ? css('--soft') : css('--ink')) : css('--ink');
          c.fillRect(ox + x * s, oy + y * s, s + 0.5, s + 0.5);
        }
    };
    C.redraw = draw;
    const run = () => {
      cancelAnimationFrame(raf);
      try {
        const r = callUser(getSrc(), L.vis.fn, [48, 27, 900], rt => rt.rng.seed(tohum)).v;
        g = EN.toJS(r);
        const n = g.flat ? g.flat().filter(v => v === 0).length : 0;
        say(
          'Tohum ' +
            tohum +
            ' · ' +
            n +
            ' zemin karesi. "Yeni tohum" farklı bir zindan üretir; aynı tohum hep aynı zindanı verir.',
        );
      } catch (e) {
        g = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      reveal = 0;
      const anim = () => {
        reveal += 1.2;
        draw();
        if (reveal < 80) raf = requestAnimationFrame(anim);
      };
      raf = requestAnimationFrame(anim);
    };
    const pad = controls(host, [
      { k: 'go', t: 'Kodumla üret', cls: '' },
      { k: 'nt', t: 'Yeni tohum' },
    ]);
    pad.querySelector('[data-k=go]').onclick = run;
    pad.querySelector('[data-k=nt]').onclick = () => {
      tohum++;
      run();
    };
    say('dungeon(48, 27, 900)');
    return { stop: () => cancelAnimationFrame(raf), onRun: run };
  }

  /* gerçek zamanlı sim döngüsü */
  function loop(stepFn, draw) {
    let raf = 0,
      acc = 0,
      last = 0,
      on = true;
    const f = t => {
      if (!on) return;
      if (!last) last = t;
      acc += Math.min(0.1, (t - last) / 1000);
      last = t;
      let n = 0;
      while (acc >= 1 / 60 && n < 5) {
        acc -= 1 / 60;
        n++;
        if (stepFn() === false) {
          on = false;
          break;
        }
      }
      draw();
      if (on) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => {
      on = false;
      cancelAnimationFrame(raf);
    };
  }
  /* Tab ile gelinen düğmede boşluk tuşu düğmeye basar. Fareyle basılan düğmede (Oyna gibi) boşluk oyunda zıplatır. */
  let tabla = false;
  addEventListener(
    'keydown',
    e => {
      if (e.key === 'Tab') tabla = true;
    },
    true,
  );
  addEventListener(
    'pointerdown',
    () => {
      tabla = false;
    },
    true,
  );
  function keyHeld(held, map) {
    const bul = e => map[e.key] || map[e.key.length === 1 ? e.key.toLowerCase() : e.key],
      bas = new Map();
    const kd = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || !e.key) return;
      const h = e.target.closest ? e.target : null;
      if (
        h &&
        (h.closest('textarea,input,select,dialog') ||
          (e.key === ' ' && ((tabla && h.closest('button,a,summary,[role=button]')) || h.closest('#bil button'))))
      )
        return;
      const a = bul(e);
      if (a) {
        bas.set(e.code || e.key, a);
        held.add(a);
        e.preventDefault();
      }
    };
    /* tuş, basıldığı andaki işiyle bırakılır: arada Shift'e basılması hareketi takılı bırakmaz */
    const ku = e => {
      const c = e.code || e.key,
        a = bas.get(c);
      if (!a) return;
      bas.delete(c);
      if (![...bas.values()].includes(a)) held.delete(a);
    };
    const birak = () => {
      bas.forEach(a => held.delete(a));
      bas.clear();
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', birak);
    return () => {
      birak();
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', birak);
    };
  }
  /* col verilirse düşman, yoksa oyuncunun seçtiği karakter */
  function drawHero(c, x, y, w, h, face, dusman, squash) {
    const sq = squash || 0,
      g = h * 1.25;
    if (dusman)
      PX.ciz(c, 'c', 15 + (Math.floor(performance.now() / 160) % 2), x - g / 2, y + h / 2 - g, g, g, {
        ters: face > 0,
      });
    else PX.kahraman(c, K.skin(P).renk.k, x, y + h / 2 + 1, g, { yon: face, en: 1 + sq * 0.06, uz: 1 - sq * 0.06 });
  }

  function visPlat(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const held = new Set();
    const pad = controls(host, [
      { k: 'a:ui_left', t: '◀' },
      { k: 'a:ui_right', t: '▶' },
      { k: 'a:jump', t: 'Zıpla' },
      { k: 'start', t: 'Oyna', cls: '' },
    ]);
    holdButtons(pad, held);
    const unkey = keyHeld(held, {
      ArrowLeft: 'ui_left',
      ArrowRight: 'ui_right',
      ' ': 'jump',
      ArrowUp: 'jump',
      a: 'ui_left',
      d: 'ui_right',
      w: 'jump',
    });
    let sim = null,
      stop = null,
      face = 1,
      trail = [],
      label = '',
      errMsg = '';
    const opts = () => ({
      world: L.vis.world || { solids: [{ x: 0, y: 300, w: 640, h: 60 }] },
      x: L.vis.x == null ? 320 : L.vis.x,
      y: L.vis.y == null ? 284 : L.vis.y,
    });
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      const o = opts();
      PX.gok(c, VW, VH, 'mavi', 170, 120, 0);
      for (const s of o.world.solids)
        for (let y = 0; y < s.h; y += 20)
          for (let x = 0; x < s.w; x += 20)
            PX.zemin(c, 'cim', s.x + x, s.y + y, 20.5, y > 0, y + 20 < s.h, x > 0, x + 20 < s.w);
      c.strokeStyle = css('--line');
      c.lineWidth = 1;
      c.fillStyle = css('--c-m');
      trail.forEach((p, i) => {
        c.globalAlpha = (i / trail.length) * 0.25;
        c.beginPath();
        c.arc(p.x, p.y, 3, 0, 7);
        c.fill();
      });
      c.globalAlpha = 1;
      if (sim && sim.body) {
        const b = sim.body;
        const sq = b.floor ? 0 : Math.max(-3, Math.min(3, -b.vel.y / 200));
        drawHero(c, b.pos.x, b.pos.y, b.w, b.h, face, 0, sq);
        if (label) {
          c.font = '700 20px Rubik, sans-serif';
          c.textAlign = 'center';
          const tw = c.measureText(label).width + 14;
          c.fillStyle = css('--ink');
          c.fillRect(b.pos.x - tw / 2, b.pos.y - b.h / 2 - 38, tw, 28);
          c.fillStyle = css('--bg');
          c.fillText(label, b.pos.x, b.pos.y - b.h / 2 - 17);
        }
        c.font = '500 19px Recursive, monospace';
        c.textAlign = 'left';
        c.fillStyle = css('--ink');
        c.fillText(
          'velocity (' + b.vel.x.toFixed(0) + ', ' + b.vel.y.toFixed(0) + ')  ' + (b.floor ? 'yerde' : 'havada'),
          10,
          26,
        );
      } else {
        c.font = '700 23px Rubik, sans-serif';
        c.textAlign = 'center';
        c.fillStyle = css('--ink');
        c.fillText(errMsg ? 'Kod durdu, nedeni aşağıda' : '"Oyna"ya bas', VW / 2, 120);
      }
    };
    C.redraw = draw;
    const start = () => {
      if (stop) stop();
      errMsg = '';
      trail = [];
      try {
        sim = new GD.Sim(getSrc(), opts());
      } catch (e) {
        sim = null;
        errMsg = e.message;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
        draw();
        return;
      }
      say(
        "◀ ▶ ile yürü, Zıpla'ya bas ya da basılı tut. Klavyede ok tuşları ve boşluk da çalışır. Karakter düşerse yeniden başlar.",
      );
      let fr = 0;
      stop = loop(() => {
        try {
          sim.step(held);
        } catch (e) {
          errMsg = e.message;
          say('Kod çalışırken durdu: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
          sim = null;
          return false;
        }
        const b = sim.body;
        if (b.vel.x > 1) face = 1;
        else if (b.vel.x < -1) face = -1;
        if (++fr % 3 === 0) {
          trail.push({ x: b.pos.x, y: b.pos.y + b.h / 2 - 3 });
          if (trail.length > 40) trail.shift();
        }
        if (L.vis.label) {
          try {
            const v = sim.get(L.vis.label);
            const en = L.vis.enumName ? sim.rt.getAttr(sim.cls, L.vis.enumName) : null;
            label = en ? en.keys()[GD.num(v)] || String(GD.num(v)) : GD.gstr(v);
          } catch (e) {
            label = '?';
          }
        }
        if (b.pos.y > VH + 200) {
          const o = opts();
          b.pos = new GD.V2(o.x, o.y);
          b.vel = new GD.V2(0, 0);
          trail = [];
        }
      }, draw);
    };
    pad.querySelector('[data-k=start]').onclick = start;
    say('Kodunu yazdıktan sonra "Oyna"ya bas ve karakteri kendin oynat.');
    draw();
    return {
      stop: () => {
        if (stop) stop();
        unkey();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  function visCooldown(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [
      { k: 'atk', t: 'Saldır', cls: '' },
      { k: 'start', t: 'Oyna' },
    ]);
    let sim = null,
      stop = null,
      swing = 0,
      deny = 0,
      hits = 0,
      misses = 0;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      const x = VW / 2 + (deny > 0 ? Math.sin(deny * 2) * 6 : 0),
        y = 200;
      let k = 0,
        max = 0.5;
      if (sim) {
        try {
          k = GD.num(sim.get('remaining'));
          max = GD.num(sim.get('COOLDOWN')) || 0.5;
        } catch (e) {
          k = 0;
        }
      }
      c.lineWidth = 10;
      c.strokeStyle = css('--line');
      c.beginPath();
      c.arc(x, y, 70, 0, 7);
      c.stroke();
      if (k > 0) {
        c.strokeStyle = css('--c-m');
        c.beginPath();
        c.arc(x, y, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k / max));
        c.stroke();
      }
      drawHero(c, x, y, 34, 44, 1, 0, 0);
      if (swing > 0) {
        c.strokeStyle = css('--acc');
        c.lineWidth = 8;
        c.lineCap = 'round';
        c.beginPath();
        const a0 = -1.6 + (1 - swing / 14) * 2.6;
        c.arc(x, y, 52, a0 - 0.6, a0);
        c.stroke();
      }
      c.font = '700 23px Rubik, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = css('--ink');
      c.fillText(sim ? (k > 0 ? 'bekleme: ' + k.toFixed(2) + ' sn' : 'hazır') : '"Oyna"ya bas', x, 70);
      c.font = '500 20px Recursive, monospace';
      c.fillText('vuruş ' + hits + ' · reddedilen ' + misses, x, VH - 24);
      if (deny > 0) {
        c.fillStyle = css('--bad');
        c.fillText('false: henüz olmaz!', x, 300);
      }
    };
    C.redraw = draw;
    const start = () => {
      if (stop) stop();
      hits = misses = 0;
      try {
        sim = new GD.Sim(getSrc(), { body: false });
      } catch (e) {
        sim = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
        draw();
        return;
      }
      say(
        '"Saldır"a hızlı hızlı bas: attack() true dönerse kılıç sallanır, false dönerse karakter sallanıp reddeder. Halka kalan cooldown.',
      );
      stop = loop(() => {
        try {
          sim.step([]);
        } catch (e) {
          say('Kod durdu: ' + e.message);
          sim = null;
          return false;
        }
        if (swing > 0) swing--;
        if (deny > 0) deny--;
      }, draw);
    };
    pad.querySelector('[data-k=atk]').addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!sim) start();
      if (!sim) return;
      try {
        const r = sim.rt.call(sim.inst, 'attack', []);
        if (GD.truthy(r)) {
          swing = 14;
          hits++;
        } else {
          deny = 14;
          misses++;
        }
      } catch (er) {
        say('Hata: ' + er.message);
      }
    });
    pad.querySelector('[data-k=start]').onclick = start;
    say('Kodunu yazıp "Oyna"ya bas, sonra "Saldır"ı dene.');
    draw();
    return {
      stop: () => {
        if (stop) stop();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  function visChase(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [{ k: 'start', t: 'Oyna', cls: '' }]);
    let sim = null,
      stop = null,
      pl = { x: 320, y: 300 },
      en = { x: 320, y: 180 },
      target = null,
      seen = false;
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      let G = 160,
        pts = [];
      if (sim) {
        try {
          G = GD.num(sim.get('SIGHT_RANGE'));
          pts = EN.toJS(sim.get('patrol'));
        } catch (e) {
          /* yok */
        }
      }
      pts.forEach((p, i) => {
        c.strokeStyle = css('--line');
        c.lineWidth = 2;
        c.setLineDash([5, 5]);
        if (i) {
          c.beginPath();
          c.moveTo(pts[i - 1].x, pts[i - 1].y);
          c.lineTo(p.x, p.y);
          c.stroke();
        }
        c.setLineDash([]);
        c.fillStyle = css('--line');
        c.beginPath();
        c.arc(p.x, p.y, 6, 0, 7);
        c.fill();
      });
      c.fillStyle = seen ? 'rgba(214,69,107,.18)' : 'rgba(60,120,220,.14)';
      c.beginPath();
      c.arc(en.x, en.y, G, 0, 7);
      c.fill();
      c.strokeStyle = seen ? css('--c-m') : css('--c-t');
      c.lineWidth = 1.5;
      c.stroke();
      drawHero(c, pl.x, pl.y, 24, 28, 1, 0, 0);
      drawHero(c, en.x, en.y, 28, 28, pl.x < en.x ? -1 : 1, 1, 0);
      c.font = '700 22px Rubik, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = css('--ink');
      c.fillText(sim ? (seen ? 'Gördü! Kovalıyor' : 'Devriyede') : '"Oyna"ya bas', VW / 2, 30);
    };
    C.redraw = draw;
    const mv = e => {
      if (e.buttons || e.pointerType === 'touch') target = C.toV(e);
    };
    C.cv.addEventListener('pointerdown', e => {
      target = C.toV(e);
      C.cv.setPointerCapture(e.pointerId);
    });
    C.cv.addEventListener('pointermove', mv);
    C.cv.addEventListener('pointerup', () => {
      target = null;
    });
    const start = () => {
      if (stop) stop();
      pl = { x: 320, y: 320 };
      en = { x: 320, y: 180 };
      try {
        sim = new GD.Sim(getSrc(), { body: false });
      } catch (e) {
        sim = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
        draw();
        return;
      }
      say('Parmağını sürükle, karakterin oraya yürür. Turuncu robotun hızı enemy_velocity() fonksiyonundan gelir.');
      stop = loop(() => {
        if (target) {
          const dx = target.x - pl.x,
            dy = target.y - pl.y,
            l = Math.hypot(dx, dy);
          if (l > 2) {
            const s = Math.min(l, 150 / 60);
            pl.x += (dx / l) * s;
            pl.y += (dy / l) * s;
          }
        }
        try {
          sim.step([]);
          const v = sim.rt.call(sim.inst, 'enemy_velocity', [new GD.V2(en.x, en.y), new GD.V2(pl.x, pl.y)]);
          if (!(v instanceof GD.V2)) throw new GD.GDError('enemy_velocity bir Vector2 döndürmeli');
          en.x += v.x / 60;
          en.y += v.y / 60;
          seen = Math.hypot(pl.x - en.x, pl.y - en.y) < GD.num(sim.get('SIGHT_RANGE'));
        } catch (e) {
          say('Kod durdu: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
          sim = null;
          return false;
        }
      }, draw);
    };
    pad.querySelector('[data-k=start]').onclick = start;
    say('Kodunu yazıp "Oyna"ya bas.');
    draw();
    return {
      stop: () => {
        if (stop) stop();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  function visSignal(L, host, getSrc) {
    const C = canvasIn(host),
      say = note(host);
    const pad = controls(host, [
      { k: 'hit', t: 'Hasar ver (15)', cls: '' },
      { k: 'heal', t: 'İyileş (10)' },
      { k: 'start', t: 'Baştan' },
    ]);
    let sim = null,
      stop = null,
      shown = 100,
      target = 100,
      max = 100,
      dead = false,
      pops = [],
      log = [];
    const draw = () => {
      const c = C.ctx;
      c.clearRect(0, 0, VW, VH);
      shown += (target - shown) * 0.15;
      const x = 120,
        y = 150,
        w = 400,
        h = 30;
      c.fillStyle = css('--line');
      rrect(c, x, y, w, h, 8);
      c.fill();
      c.fillStyle = shown / max > 0.3 ? css('--ok') : css('--bad');
      rrect(c, x, y, Math.max(0, w * Math.min(1, shown / max)), h, 8);
      c.fill();
      c.font = '700 23px Rubik, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = css('--ink');
      c.fillText(sim ? 'can ' + Math.round(target) + ' / ' + max : 'Kodunda hata var', VW / 2, y - 14);
      pops = pops.filter(p => p.t > 0);
      pops.forEach(p => {
        p.t--;
        p.y -= 0.8;
        c.globalAlpha = p.t / 50;
        c.fillStyle = p.col;
        c.font = '700 22px Rubik, sans-serif';
        c.fillText(p.s, p.x, p.y);
        c.globalAlpha = 1;
      });
      c.font = '500 19px Recursive, monospace';
      c.textAlign = 'left';
      c.fillStyle = css('--ink');
      log.slice(-5).forEach((l, i) => c.fillText(l, 20, 232 + i * 25));
      if (dead) {
        c.fillStyle = 'rgba(0,0,0,.55)';
        c.fillRect(0, 0, VW, VH);
        c.fillStyle = '#fff';
        c.font = '700 40px Rubik, sans-serif';
        c.textAlign = 'center';
        c.fillText("died signal'i geldi", VW / 2, VH / 2 + 12);
      }
    };
    C.redraw = draw;
    const start = () => {
      if (stop) stop();
      dead = false;
      pops = [];
      log = [];
      try {
        sim = new GD.Sim(getSrc(), { body: false });
        max = GD.num(sim.get('MAX_HEALTH')) || 100;
        target = shown = GD.num(sim.get('health'));
        const cd = sim.inst.sig.get('health_changed'),
          ol = sim.inst.sig.get('died');
        if (!cd || !ol) throw new GD.GDError("health_changed ve died signal'leri tanımlı olmalı");
        cd.conns.push(v => {
          const n = GD.num(v);
          pops.push({
            s: (n - target > 0 ? '+' : '') + Math.round(n - target),
            x: 120 + 400 * Math.min(1, n / max),
            y: 140,
            t: 50,
            col: n >= target ? css('--ok') : css('--bad'),
          });
          target = n;
          log.push('health_changed.emit(' + GD.gstr(v) + ')');
        });
        ol.conns.push(() => {
          dead = true;
          log.push('died.emit()');
        });
        say(
          'Butonlar take_damage() ve heal() fonksiyonlarını çağırır. Bar, ekrandaki yazı ve "öldü" ekranı sadece signal\'lerine bağlı: signal yaymazsan hiçbiri kıpırdamaz.',
        );
      } catch (e) {
        sim = null;
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
      stop = loop(() => {}, draw);
    };
    const call = (fn, n) => {
      if (!sim) return;
      try {
        sim.rt.steps = 0;
        sim.rt.call(sim.inst, fn, [n]);
      } catch (e) {
        say('Hata: ' + e.message + (e.line > 0 ? ' (satır ' + e.line + ')' : ''));
      }
    };
    pad.querySelector('[data-k=hit]').onclick = () => call('take_damage', 15);
    pad.querySelector('[data-k=heal]').onclick = () => call('heal', 10);
    pad.querySelector('[data-k=start]').onclick = start;
    start();
    return {
      stop: () => {
        if (stop) stop();
      },
      onRun: res => {
        if (!res.compileError) start();
      },
    };
  }

  window.AppVis = { canvasIn, note, controls, holdButtons, keyHeld, loop, rrect, css };
  addEventListener(
    'pointerdown',
    () => {
      if (!K.G(P).mute) K.unlockAudio();
    },
    { once: true },
  );
  route();
}
