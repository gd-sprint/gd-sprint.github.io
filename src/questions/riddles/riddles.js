/* riddles.js — her dersi bir bilmeceyle açar. İçerik riddles_early.js ve riddles_late.js dosyalarında.
   BILMECE(id, {
     s: durum ve soru (kısa; önce oyunda bir şey oluyor, sonra "neden / ne olur / hangisi" diye soruluyor),
     kod: isteğe bağlı kısa GDScript parçası, cikti: kod çalışınca gerçekten yazılan metin (test_riddles.js Godot'ya da sorar),
     o: şıklar, DOĞRU OLAN İLK SIRADA (ekranda karışır),
     a: tahminden sonra çıkan açıklama,
     parca: eline geçen kod parçası, dersi çözmek için gereken en küçük örnek (çözümün kendisi değil),
     g: görevin bulmaca gibi yazılmış hali (sadece tek adımlı derslerde), b: daha boş bir başlangıç kodu, i: 3 ipucu,
     plan: boss derslerinde örnek plan, 3-5 madde })
   Yazılmayan alan dersteki haliyle kalır. */
(function (root) {
  'use strict';
  root.BILMECE = (id, o) => {
    const L = root.LESSONS.find(l => l.id === id),
      md = root.DERSMD,
      sat = s => md(s).replace(/^<p>|<\/p>$/g, '');
    if (!L) throw new Error('bilmece: ' + id + ' yok');
    const kod = s => {
      s = s.replace(/^\n+|\s+$/g, '') + '\n';
      return /^(extends|class_name|@|##)/.test(s) ? s : 'extends Node\n\n' + s;
    };
    if (o.s)
      L.bilmece = {
        s: md(o.s),
        kod: o.kod ? o.kod.replace(/^\n+|\s+$/g, '') : '',
        cikti: o.cikti,
        o: o.o.map(sat),
        a: md(o.a),
        parca: o.parca ? o.parca.replace(/^\n+|\s+$/g, '') : '',
      };
    if (o.g) {
      if (L.steps) throw new Error('bilmece: ' + id + ' adımlı ders, g yazılamaz');
      L.gorev = md(o.g);
    }
    if (o.b) L.starter = kod(o.b);
    if (o.i) L.hints = o.i.map(sat);
    if (o.plan) L.plan = o.plan.map(sat);
  };
})(typeof window !== 'undefined' ? window : globalThis);
