# Aşama 07: Kurallar

## Ne öğreneceksin

- **Önce deterministik kod, model sonra gelir.** Açıklamada "transfer between our own accounts" yazıyorsa modele sormaya gerek yok. Kural bedava, anında çalışır, her seferinde aynı cevabı verir ve neden öyle karar verdiğini açıklayabilir. Bu, senin `lead-qualifier` projendeki "rules first" fikrinin aynısı.
- **Kurallar bilerek dar tutulur.** Bir kural sadece açık kanıt olduğunda karar verir; emin değilse `null` döner ve "bilmiyorum" der. Geniş bir kural, yanlış kararı tıpkı doğrusu gibi kesin bir dille verir.
- **Ortak bir sonuç biçimi.** Kural ya da model, kararı kim verirse versin sonuç aynı `ClassificationRow` biçiminde döner.

## Görev

1. **`lib/transactions/types.ts` dosyasına şu tipleri ekle:**

   ```ts
   export type ClassificationStatus =
     | "queued" | "rules" | "jev" | "evaluated" | "policy"
     | "classified" | "needs_review" | "failed";

   export interface ClassificationRow extends TransactionInput {
     status: ClassificationStatus;
     category: string | null;
     movement: "expense" | "income" | "transfer" | null;
     confidence: number | null;
     source: "rule" | "model" | "jev" | null;
     reason: string | null;
   }
   ```

2. **`lib/classification/input.ts` dosyasında `queuedRow(transaction)` fonksiyonunu export et:**
   - Satırın bütün alanlarını korusun.
   - `status: "queued"` olsun; diğer bütün karar alanları `null` olsun.
   - Girdiyi değiştirmesin, yeni bir nesne döndürsün.

3. **`lib/classification/rules.ts` dosyasında `classifyByRule(transaction): ClassificationRow | null` fonksiyonunu export et.** Büyük-küçük harf farkı önemsiz.
   - **Kendi hesaplar arası transfer:**
     - Kalıplar: "transfer between/to/from" + "my/our (own)" ya da "own" + "account(s)". Ayrıca "payment to/of" + "my/our (own)" ya da "own" + "credit card".
     - Tutarın işareti fark etmez.
     - Sonuç: `movement: "transfer"`, `category: null`.
   - **Banka ücreti:**
     - Tutar eksi olmalı.
     - Açıklamanın *tamamı*, kırpıldıktan sonra, "(monthly) bank/account/wire (service) fee" kalıbına uymalı.
     - Sonuç: `movement: "expense"`, `category: "Bank fees"`.
   - **İki kural için de ortak alanlar:** `status: "classified"`, `confidence: 1`, `source: "rule"`. `reason` alanı boş olmayan bir açıklama içersin. Satırın kendi alanları korunsun.
   - **Hiçbir kurala uymuyorsa** `null` döndür.

## Testler neyi kontrol ediyor

- **`queuedRow`:** sonucun tam biçimi, ve dondurulmuş (`Object.freeze`) bir girdiyle hata vermeden çalışması.
- **Transfer kuralı:** 6 farklı yazılış, artı tutarlı bir transfer dahil.
- **Banka ücreti kuralı:** 4 farklı yazılış.
- **`null` dönmesi gerekenler:** pozitif tutarlı ücret, "Bank fee refund", "Transfer between accounts" (kimin hesabı olduğu belli değil), "Transferwise payment", "Transfer to my accountant" (kelime sınırı), tedarikçiye yapılan banka transferi, yabancı işlem ücreti, Amex yıllık ücreti ve **SYN-0019**.

**Düşün:** SYN-0019'un açıklamasında "OUR OWN CHECKING ACCOUNT" geçiyor, ama yine de kurala uymamalı. Neden? Bu karar doğru mu, yanlış mı? Kural hangi durumda daha zararlı olurdu: yanlışlıkla uyduğunda mı, yanlışlıkla uymadığında mı?

## İpuçları

<details><summary>İpucu 1: Kelime sınırı</summary>

`\b` kullanmazsan "Transfer to my accountant", yani muhasebeciye yapılan bir ödeme, "transfer to my account" kalıbına uyar. Kural bu ödemeyi `confidence: 1` ile transfer sayar. Kalıbı `\b(?: ... )\b` ile sar.
</details>

<details><summary>İpucu 2: Tamamı mı, bir kısmı mı?</summary>

Transfer kuralı açıklamanın *içinde* arar. Ücret kuralı ise açıklamanın *tamamını* ister, bu yüzden `^...$` kullanır. "Bank fee refund" ancak böyle elenir.
</details>

<details><summary>İpucu 3: Sonucu kurmak</summary>

`{ ...queuedRow(transaction), status: "classified", movement: "transfer", confidence: 1, source: "rule", reason: "..." }`
</details>

## Geçtikten sonra

```bash
code --diff lib/classification/rules.ts ../template-next-agent/lib/classification/rules.ts
```

Orijinaldeki iki regex'i oku. Hangi kalıbı sen daha geniş, hangisini daha dar yazdın?
