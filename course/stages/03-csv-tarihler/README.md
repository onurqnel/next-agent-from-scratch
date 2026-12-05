# Aşama 03: CSV'de gerçek tarihler

## Ne öğreneceksin

- **Biçim doğru olsa bile tarih geçersiz olabilir.** `2026-02-30` regex'ten geçer ama takvimde böyle bir gün yok.
- **JavaScript'in `Date`'i bu hatayı sessizce düzeltir.** `new Date(Date.UTC(2026, 1, 30))` sana 2 Mart'ı verir, hata vermez. Bu yüzden tarihi oluşturduktan sonra yıl, ay ve günü geri okuyup girdiyle karşılaştırırız. Buna "round-trip kontrolü" denir.
- **Çıktıyı tek biçime sokmak (normalleştirme).** Amerikan bankaları `09/01/2026` yazar. İçeride her zaman `2026-09-01` kullanırız, böylece sonraki hiçbir kod iki biçimi birden düşünmek zorunda kalmaz.
- **Kullanıcıya hangi satırın bozuk olduğunu söylemek.** Başlık 1. satırdır, ilk veri satırı 2. satır.

## Görev

`parseTransactionCsv` tarihleri şöyle işlesin:

- **Kabul edilen biçimler:**
  - `YYYY-MM-DD`: ay ve gün tam iki haneli.
  - `M/D/YYYY` ya da `MM/DD/YYYY`: ABD biçimi, önce ay gelir.
- **Çıktı:** her zaman `YYYY-MM-DD`. Örneğin `9/1/2026` → `2026-09-01`.
- **Boşluk:** tarihin başındaki ve sonundaki boşluklar kırpılır.
- **Geçerli aralık:** yıl 1900 ile 2100 arasında olmalı. Ay ve gün gerçek bir tarihe karşılık gelmeli; artık yıllar dahil.
- **Hata:** geçersiz bir tarihte `CsvImportError` fırlat. Mesaj, satırın numarasını içersin (dil serbest: "Row 4" ya da "4. satır").

## Testler neyi kontrol ediyor

- **Kabul edilenler:** `2026-09-01`, `9/1/2026`, `09/01/2026`, `12/31/2026`, `2024-02-29` (artık yıl), `2/29/2024`, boşluklu `" 2026-09-01 "`.
- **Reddedilenler:**
  - Takvimde olmayan günler: `2026-02-30`, `2025-02-29`, `02/30/2026`.
  - Geçersiz aylar: `2026-13-01`, `2026-00-10`, `13/01/2026`.
  - Desteklenmeyen biçimler: `2026/09/01`, `Sep 1 2026`, `2026-9-1`.
  - Aralık dışı yıllar: `1899-12-31`, `2101-01-01`.
  - Boş tarih.
- **Satır numarası:** 3. veri satırındaki bozuk tarihin mesajında `4` geçiyor.

## Okuma

- MDN: `Date.UTC`, `getUTCFullYear`, `getUTCMonth`, `getUTCDate`
- Neden UTC? Yerel saat dilimi, gece yarısındaki tarihleri bir gün kaydırabilir.

## İpuçları

<details><summary>İpucu 1: İki regex, tek yol</summary>

Önce iki biçimi ayrı regex'lerle yakala. Sonra ikisinden de aynı üç sayıyı çıkar: yıl, ay, gün. Doğrulama ve çıktı tek bir kod yolundan geçsin.
</details>

<details><summary>İpucu 2: Round-trip kontrolü</summary>

```ts
const parsed = new Date(Date.UTC(year, month - 1, day));
const real = parsed.getUTCFullYear() === year
  && parsed.getUTCMonth() + 1 === month
  && parsed.getUTCDate() === day;
```
</details>

<details><summary>İpucu 3: Satır numarası</summary>

Veri satırlarını `index` ile dolaşıyorsan satır numarası `index + 2` olur: 1 başlık için, 1 de sayımın sıfırdan başlaması için. Satır numarasını tarih fonksiyonuna parametre olarak geç.
</details>

## Geçtikten sonra

```bash
code --diff lib/transactions/csv.ts ../template-next-agent/lib/transactions/csv.ts
```

Orijinaldeki `normalizeDate` fonksiyonuna bak.
