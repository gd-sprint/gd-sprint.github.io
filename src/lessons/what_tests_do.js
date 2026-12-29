/* what_tests_do.js — "Testler neye bakıyor?": görevin altında, testin ne olduğunu anlatan kısa bir not ve iki soru.
   L.denetim: notun metni. L.sorular: s soru, o şıklar (ilki doğru), n yanlışların açıklaması, a cevap. Ekranı ui/screens/workshop.js okuHtml.
   İngilizcesi src/i18n/en içinde dersin "denetim" ve "sorular" alanlarında. Test yazdıran dersler: devral, sessizhata. */
(function (root) {
  'use strict';
  const c = s => s.replace(/`([^`]+)`/g, '<code>$1</code>');
  Object.assign(
    root.LESSONS.find(l => l.id === 'kosul'),
    {
      denetim: c(
        "Çalıştır'a basınca uygulama, yazdığın fonksiyonları farklı değerlerle çağırır ve çıkan sonucu olması gerekenle karşılaştırır. Bu denemelerin her birine test denir. Sonuç doğruysa test geçer. Tek test yetmez, çünkü `grade(95)` doğru çıkarken `grade(75)` yanlış çıkabilir.",
      ),
      sorular: [
        {
          s: c('Diyelim ki `grade` her puana "A" veriyor. Hangi test bu hatayı yakalar?'),
          o: ['grade(89), "B" olmalı', 'grade(90), "A" olmalı', 'grade(95), "A" olmalı'],
          n: [
            'Fonksiyon 90 için de "A" veriyor. Doğru cevap da "A", yani test geçer.',
            'Fonksiyon 95 için de "A" veriyor. Doğru cevap da "A", yani test geçer.',
          ],
          a: '89 için "B" gelmeliydi, "A" geldi. Bir test, ancak kodun yanlış sonuç verdiği bir sayıyı denerse hatayı yakalar.',
        },
        {
          s: c('90 ve üstü "A" almalı ama kodda `score > 90` yazıyor. Hangi test bunu yakalar?'),
          o: ['grade(90), "A" olmalı', 'grade(91), "A" olmalı', 'grade(89), "B" olmalı'],
          n: [
            '91, 90\'dan büyük olduğu için bozuk kod da "A" verir.',
            '89, 90\'dan büyük değil, bozuk kod da "B" verir. Test geçer, hata gizli kalır.',
          ],
          a: c(
            "`>` ile `>=` yalnızca tam 90'da farklı sonuç verir. Kuralda bir sınır varsa testlerden biri tam o sayıyı denemeli.",
          ),
        },
      ],
    },
  );
})(typeof window !== 'undefined' ? window : globalThis);
