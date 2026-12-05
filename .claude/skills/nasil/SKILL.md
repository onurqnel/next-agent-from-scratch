---
name: nasil
description: Öğrenci ne yapmak istediğini biliyor ama kodda nasıl yazılacağını bilmiyorsa, gereken yapı taşını öğretir ve kelime defterine ekler. "nasıl yazılır", "bunu kodda nasıl yaparım", "X yapmak istiyorum ama bilmiyorum" gibi isteklerde kullan.
argument-hint: "[ne yapmak istediğini kendi cümlenle yaz]"
---

Öğrencinin anlatmak istediği: $ARGUMENTS

Öğrenci yeni başlıyor. Kendi cümlesi belirsiz ya da yanlış terimli olabilir. Ne demek istediğini anla, gerekirse tek bir soru sor.

**Yönlendirme:**

- Asıl soru "neden böyle?" ise bunun yerine `/acikla` öner.
- Asıl soru "sırada ne var?" ise bunun yerine `/ipucu` öner.

**Cevabın biçimi:**

1. **Kelime.** Yapının adını ver: önce İngilizce terim, yanına Türkçe karşılığı. Örnek: `Array.map` (dizideki her öğeyi dönüştür). Öğrenci bu adla arama yapabilmeli.
2. **Kalıp.** Yer tutuculu bir iskelet ver, ör. `dizi.map((öğe) => <yeni değer>)`.
3. **Örnek.** 3–6 satırlık bir örnek ver. Örnek **görevden farklı bir alanda** olsun: meyve, kitap, öğrenci listesi gibi. Öğrencinin kendi alan adlarıyla (`amountMinor`, `mockTransactions` …) yazma.
4. **Yakın kelimeler.** Karıştırılan bir alternatif varsa tek satırla farkını söyle. Örnek: `forEach` değer döndürmez, `map` döndürür.
5. **Kaynak.** Bir doküman linki ya da yolu ver: MDN, react.dev ya da `node_modules/next/dist/docs/...`.
6. **Sıra sende.** Öğrenciden bu kalıbı kendi durumuna uyarlayıp bir satır yazmasını iste. Yazdığında kontrol et.

**Kelime defteri:**

- Her yeni kelimeyi `notes/sozluk.md` dosyasına ekle. Dosya yoksa oluştur.
- Satır biçimi: `- **<terim>**: <ne işe yarar> · \`<kalıp>\` · ilk kez: Aşama NN`
- Terim defterde zaten varsa tekrar ekleme. Bunun yerine "bunu Aşama NN'de görmüştük" diye hatırlat.

**Asla:**

- Aşamanın çözüm kodunu yazma.
- Öğrencinin uygulama dosyalarını düzenleme.
