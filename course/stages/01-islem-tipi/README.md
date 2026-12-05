# Aşama 01: İşlem tipi ve örnek satırlar

## Ne öğreneceksin

- **Bir banka işlemini tek bir tiple tarif etmek.** Bütün proje bu tipin etrafında dönecek.
- **Parayı kuruş cinsinden tamsayı olarak tutmak.**
  - JavaScript'te `0.1 + 0.2` işleminin sonucu `0.30000000000000004` çıkar. Parayı ondalıklı sayıyla (float) tutarsan kuruşlar sessizce kayar.
  - Bu yüzden `-48.65` dolar yerine `-4865` kuruş saklarız. Bu alanın adı `amountMinor`.
  - Eksi tutar paranın çıktığını, artı tutar paranın girdiğini gösterir.
- **Next.js'te sunucu bileşeni (server component).** `app/transactions/page.tsx` varsayılan olarak sunucuda çalışır ve tarayıcıya sadece HTML gönderir.

## Görev

1. `lib/transactions/types.ts` dosyasında şu tipi export et:

   ```ts
   export interface TransactionInput {
     id: string;
     date: string; // "YYYY-MM-DD"
     description: string;
     amountMinor: number; // kuruş cinsinden tamsayı; eksi = para çıktı
     currency: "CAD" | "USD";
   }
   ```

2. `lib/transactions/mock.ts` dosyasında `mockTransactions: TransactionInput[]` export et.
   - En az 5 satır olsun ve hepsi **kurgusal** olsun.
   - Hem eksi hem artı tutarlı satırlar bulunsun.
   - Bir satırın açıklaması tam olarak `Transfer between our own accounts` olsun ve tutarı eksi olsun. Aşama 07'deki kurallar bu satırı kullanacak.
3. `/transactions` sayfasında bu satırları bir tabloda göster: tarih, açıklama ve tutar. Tutar kuruş olarak değil, dolar olarak görünsün (`-$48.65` gibi).

## Testler neyi kontrol ediyor

- `mockTransactions` en az 5 satırlık bir dizi.
- `id`'ler boş değil ve benzersiz.
- `date` "YYYY-MM-DD" biçiminde ve gerçek bir takvim günü.
- `amountMinor` sıfır olmayan, güvenli bir tamsayı.
- `currency` ya "CAD" ya "USD". `description` 1 ile 200 karakter arasında.
- En az bir eksi ve bir artı tutar var. "Transfer between our own accounts" satırı var ve tutarı eksi.

Tablo sayfası testle değil, `check.md`'deki listeyle kontrol edilir.

## Okuma

- `node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`: ilk bölümü okuman yeterli.

## İpuçları

<details><summary>İpucu 1: Tarih neden string?</summary>

İşlemin tarihi bir gün bilgisi, belirli bir an değil. `Date` nesnesi saat dilimi taşır ve JSON'a dönüşürken saate çevrilir. "YYYY-MM-DD" string'i ise hem doğru sıralanır hem de saat dilimi sorunu çıkarmaz.
</details>

<details><summary>İpucu 2: Kuruşu nasıl dolar olarak gösteririm?</summary>

`Intl.NumberFormat` para birimi sembolünü de binlik ayırıcıyı da halleder. 100'e bölme işlemini sadece **gösterirken** yap, hesap yaparken asla.
</details>

<details><summary>İpucu 3: Biçimlendirici</summary>

```ts
new Intl.NumberFormat("en-CA", { style: "currency", currency: row.currency })
  .format(row.amountMinor / 100);
```
</details>

## Geçtikten sonra

Kendi kodunu orijinaliyle karşılaştır:

```bash
code --diff lib/transactions/types.ts ../template-next-agent/lib/transactions/types.ts
code --diff lib/transactions/mock.ts ../template-next-agent/lib/transactions/mock.ts
```

Orijinal `types.ts` çok daha fazla tip içeriyor; onlar sonraki aşamalarda gelecek. Şimdilik sadece `TransactionInput` tipine bak.
