# Aşama 02: CSV başlıkları ve en basit durum

## Ne öğreneceksin

- **Dışarıdan gelen veriyi güvenilir bir tipe çevirmek.** Bankalar CSV dosyalarını farklı başlık adlarıyla verir: `Date`, `Posted Date`, `Transaction Date`... Ayrıştırıcının (parser) görevi bu karmaşayı tek bir `TransactionInput[]` dizisine dönüştürmek.
- **CSV'yi elle bölmemek.** `"HARBOR TABLE, RESTAURANT"` gibi tırnak içinde virgül olan alanlar `split(",")` ile bozulur. Bu yüzden test edilmiş bir kütüphane kullanırız: `papaparse`.
- **Kendi hata sınıfını yazmak.** `CsvImportError`, "kullanıcının dosyası bozuk" durumunu programdaki gerçek hatalardan ayırır. Arayüz bu hatanın mesajını kullanıcıya gösterebilir.

## Görev

`lib/transactions/csv.ts` dosyasında şu ikisini export et:

```ts
export class CsvImportError extends Error {} // name: "CsvImportError"
export function parseTransactionCsv(content: string): TransactionInput[];
```

**Başlıklar:**

- **Normalleştirme:** büyük-küçük harf, baştaki ve sondaki boşluklar, `_`, `-` ve boşluk karakterleri önemsizdir. Dosyanın başındaki BOM karakterini (`U+FEFF`) Papa Parse zaten siler; senin bir şey yapmana gerek yok.
- **Kabul edilen adlar:**

  | Sütun | Kabul edilen adlar |
  | --- | --- |
  | tarih | `date`, `transactiondate`, `posteddate` |
  | açıklama | `description`, `merchant`, `payee`, `name` |
  | tutar | `amount`, `transactionamount` |
  | para birimi | `currency`. İsteğe bağlı; yoksa `CAD` kabul edilir. Küçük harfle yazılmışsa büyük harfe çevrilir. |

- **Sıra ve fazla sütunlar:** sütunların sırası önemli değil. Bilinmeyen sütunlar yok sayılır.

**Satırlar:**

- `id` değeri sırayla `csv-1`, `csv-2`, ... olur.
- `description` alanının baştaki ve sondaki boşlukları kırpılır. İçindeki ardışık boşluklar teke indirilir.
- `amountMinor` kuruş cinsinden bir tamsayı olur: `-4.50` → `-450`. Bu aşamada tutarlar `-4.50` gibi basit biçimde gelir; zor biçimler Aşama 04'te.
- `date` bu aşamada sadece `YYYY-MM-DD` biçiminde gelir; olduğu gibi kalabilir. Gerçek tarih kontrolü Aşama 03'te.

**Hatalar:** şu durumlarda `CsvImportError` fırlat:

- İçerik boş.
- Tarih ya da açıklama sütunu yok.
- Tutar sütunu yok.
- Aynı sütun iki kez geçiyor, örneğin hem `Date` hem `Posted Date`.

## Testler neyi kontrol ediyor

- Basit bir satırın tam sonucu: `{ id, date, description, amountMinor, currency }`, başka alan yok.
- Farklı başlık adları, BOM, büyük harf ve sütun sırası.
- Fazla sütunların yok sayılması, tırnak içindeki virgül, boşlukların teke indirilmesi.
- `\r\n` satır sonları ve sondaki boş satırlar.
- Yukarıdaki dört hata durumu ve `CsvImportError`'ın `Error`'dan türemesi.

## Kopyala-yapıştır serbest

```bash
bun add papaparse@^5.7.0 && bun add -d @types/papaparse
```

## Okuma

- `node_modules/papaparse/README.md`
- Papa Parse'ın "config" seçenekleri: `skipEmptyLines` işine yarayacak.

## İpuçları

<details><summary>İpucu 1: Akış</summary>

İçeriği ayrıştır → ilk satır başlıklar, gerisi veri → başlıkları normalleştir → her alanın hangi sütunda olduğunu bul → her veri satırını bir `TransactionInput`'a dönüştür.
</details>

<details><summary>İpucu 2: Papa Parse'ı başlıksız kullan</summary>

`Papa.parse<string[]>(content, { skipEmptyLines: "greedy" })` her satırı bir string dizisi olarak verir. `header: true` seçeneğini kullanma: başlık eşleştirmesini kendin yapacaksın.
</details>

<details><summary>İpucu 3: Normalleştirme</summary>

```ts
value.trim().toLowerCase().replace(/[\s_-]+/g, "");
```

Takma adları `{ date: [...], description: [...], ... }` biçiminde bir nesnede tut. Bir alana birden fazla sütun uyuyorsa hata fırlat.
</details>

## Geçtikten sonra

```bash
code --diff lib/transactions/csv.ts ../template-next-agent/lib/transactions/csv.ts
```

Orijinaldeki `headerAliases`, `normalizeHeader` ve `findColumn` fonksiyonlarına bak. Orijinal `normalizeHeader` BOM'u yine de siliyor; Papa zaten sildiği için bu adım zararsız ama gereksiz.
