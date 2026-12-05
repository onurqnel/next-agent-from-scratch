# Aşama 04: Parayı kuruşa çevirmek

## Ne öğreneceksin

- **`Math.round(Number(text) * 100)` neden yetmez?**
  - `4.35 * 100` sonucu `434.99999999999994` çıkar. `Math.round` bu örneği kurtarır, ama `Number("1,234.56")` sonucu `NaN` olur.
  - Asıl sorun daha temelde: ondalık bir sayıyı float'a çevirdiğin anda hassasiyeti kaybetmeye başlarsın.
- **Doğru yol, sayıyı string olarak parçalamak.** Tam kısmı ve kuruş kısmını ayrı ayrı oku, sonra hesapla: `tam × 100 + kuruş`. Hesabın tamamı tamsayılarla yapılır.
- **Muhasebe gösterimleri.** Banka dökümlerinde negatif tutar `(12.50)` biçiminde, yani parantez içinde yazılır. Binlik ayırıcı da `1,234.56` gibi virgüldür.
- **Güvenli tamsayı sınırı.** `Number.MAX_SAFE_INTEGER` değerinin üstündeki sayılarda JavaScript tam değeri tutamaz. Böyle bir tutar sessizce yanlış hesaplanacağına reddedilmeli.

## Görev

`amount` sütunundaki metni kuruş cinsinden bir tamsayıya çevir.

- **Biçim:**
  - İsteğe bağlı bir işaret (`+` ya da `-`) ve isteğe bağlı bir `$` ile başlayabilir.
  - Ardından rakamlar gelir. Binlik ayırıcı kullanılacaksa her grupta tam 3 rakam olmalı.
  - En fazla 2 ondalık basamak olabilir.
- **Parantez negatif demektir:** `(12.50)` ve `($12.50)` → `-1250`. Ama parantez ile eksi işareti birlikte (`(-12.50)`) ya da tek taraflı parantez kabul edilmez.
- **Boşluk:** baştaki ve sondaki boşluklar kırpılır.
- **Sıfır:** `0`, `0.00` ya da `-0.00` gibi sıfır tutar reddedilir.
- **Büyüklük:** güvenli tamsayı sınırını aşan tutar reddedilir.
- **Hata:** geçersiz her durumda `CsvImportError` fırlat ve mesajda satır numarası geçsin.

## Testler neyi kontrol ediyor

- **Kabul edilenler:** `12.5`, `12.50`, `-12.50`, `+12.50`, `$12.50`, `-$12.50`, `(12.50)`, `($12.50)`, `1,234.56`, `-1,234,567.89`, `1234`, `0.07`, `4.35`, `1.15`, boşluklu `" -8.20 "` ve güvenli sınıra yakın `90000000000000.01`. Sonuncusu float yolunu yakalar: `Math.round(Number(text) * 100)` burada `9000000000000002` verir, doğrusu `9000000000000001`.
- **Reddedilenler:** `12.345`, `1,23.45`, `12,50`, `(12.50`, `12.50)`, `(-12.50)`, `abc`, `--12`, `1.2.3`, boş tutar, sıfır tutarlar ve `99999999999999999.99`.
- **Satır numarası:** 2. veri satırındaki bozuk tutarın mesajında `3` geçiyor.

## İpuçları

<details><summary>İpucu 1: Tek regex, dört grup</summary>

Desen şu parçalardan oluşur: açılış parantezi, işaret, `$`, sayı ve kapanış parantezi. Her biri kendi yakalama grubunda olursa doğrulamayı tek seferde yapabilirsin. Parantezlerin dengeli olup olmadığını regex'ten sonra kodda kontrol et.
</details>

<details><summary>İpucu 2: Sayı kısmının deseni</summary>

```ts
/^(\()?([+-])?\$?((?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?)(\))?$/
```

Bu desenin 3. grubu sayının kendisidir: `1,234.56`.
</details>

<details><summary>İpucu 3: Tamsayıya çevirme</summary>

Virgülleri sil ve noktadan böl: `whole = "1234"`, `fraction = "56"`. Kuruş kısmını `fraction.padEnd(2, "0")` ile iki haneye tamamla; böylece `"5"` → `"50"` olur. Sonuç `whole * 100 + Number(fraction)`. İki ara sonucu da `Number.isSafeInteger` ile kontrol et.
</details>

## Geçtikten sonra

```bash
code --diff lib/transactions/csv.ts ../template-next-agent/lib/transactions/csv.ts
```

Orijinaldeki `parseMoney` fonksiyonuna bak. Tam kısmın büyüklüğünü neden ayrıca kontrol ediyor?
