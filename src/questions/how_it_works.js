/* how_it_works.js — "Nasıl çalışıyor?" adımı: yeni konu açan derslerde tahmin sorusuyla görev arasında gelir.
   kod: kısa ve çalışan bir örnek, dersin çözümü değildir. cikti: ekrana yazdığı.
   adim: [ilk satır, son satır, metin]. Her "Devam"da o satırlar yanar, çıktı son adımda görünür. Örnek, görevin istediği yeni yazımların hepsini gösterir ama çözümü vermez. İngilizcesi src/i18n/en içinde dersin "nasil" listesinde.
   tests/test_how_it_works.js kodu çalıştırır, uzunlukları ve İngilizcesini denetler. */
(function (root) {
'use strict';
root.NASIL = {
  kosul: {
    kod: `func _ready():
	print(advice(20, true))

func advice(health, has_potion):
	if health <= 0:
		return "dead"
	elif health < 30 and has_potion:
		return "heal"
	else:
		return "fight"`,
    cikti: 'heal',
    adim: [
      [2, 2, 'Can 20. <code>true</code>, çantada iksir olduğunu söylüyor. Ne yapılacağını <code>advice</code> bulacak.'],
      [5, 6, 'Önce <code>if</code> satırına bakılır. 20, 0\'dan büyük. Şart tutmadığı için altındaki satır atlanır.'],
      [7, 7, 'Sıra <code>elif</code> satırında. <code>and</code>, iki şartın da tutmasını ister. 20, 30\'dan küçük ve iksir var.'],
      [8, 8, 'İki şart da tuttu, sonuç "heal" olur.'],
      [9, 10, '<code>else</code>, yukarıdakilerin hiçbiri tutmazsa çalışır. İksir olmasaydı sonuç "fight" olurdu.']
    ]
  },
  sozluk: {
    kod: `func _ready():
	var bag = {"potion": 2}
	bag["potion"] += 1
	bag["arrow"] = 5
	var item = "sword"
	print(bag.has(item))
	print(bag.get(item, 0))
	bag.erase("arrow")
	print(bag.has("arrow"))`,
    cikti: 'false\n0\nfalse',
    adim: [
      [2, 2, 'Sözlükte her değerin bir adı var. Burada ad "potion", değer 2. Bu ada anahtar (key) denir.'],
      [3, 3, 'Değere adıyla ulaşırsın. İksir sayısı 3 oldu.'],
      [4, 4, 'Çantada "arrow" yoktu, bu satır onu ekler. Olsaydı sayısı 5 olarak değişirdi.'],
      [5, 6, '<code>has</code>, bu ad çantada var mı diye bakar. Ad bir değişkendeyse tırnak koymazsın. Kılıç yok, <code>false</code> yazar.'],
      [7, 7, '<code>get</code> değeri verir. Ad çantada yoksa virgülden sonraki sayıyı alırsın, burada 0.'],
      [8, 9, '<code>erase</code>, "arrow" kaydını siler. Artık <code>has</code> ona da <code>false</code> der.']
    ]
  },
  sinyal: {
    kod: `signal door_opened(number)

func _ready():
	door_opened.connect(turn_on_lamp)
	open_door(3)

func open_door(number):
	door_opened.emit(number)

func turn_on_lamp(number):
	print("lamp ", number)`,
    cikti: 'lamp 3',
    adim: [
      [1, 1, 'Önce signal\'i tanımlarsın. Adı <code>door_opened</code>. Parantezdeki <code>number</code>, haberle birlikte giden değer.'],
      [4, 4, '<code>connect</code>, <code>turn_on_lamp</code> fonksiyonunu signal\'e bağlar. Fonksiyon şimdi çalışmaz, haberi bekler. Bu yüzden adından sonra parantez yok.'],
      [5, 5, '3 numaralı kapı açılıyor.'],
      [7, 8, '<code>emit</code> haberi gönderir, kapının numarası da onunla gider. Gidecek değer yoksa parantezin içi boş kalır: <code>emit()</code>.'],
      [10, 11, 'Haber gelince <code>turn_on_lamp</code> çalışır ve ekrana "lamp 3" yazar.']
    ]
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
