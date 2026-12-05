# Aşama 05: Borç/alacak sütunları, sınırlar, hata mesajları

## Ne öğreneceksin

- **Aynı bilginin iki farklı biçimi.** Bazı bankalar tek bir `Amount` sütunu kullanır. Bazıları ise `Debit` (çıkan para) ve `Credit` (giren para) diye iki ayrı sütun verir. İkisi de aynı `amountMinor` değerine dönüşmeli.
- **Girdiye sınır koymak bir güvenlik önlemidir.** Sınırsız bir dosya tarayıcıyı kilitleyebilir, sunucuyu yorabilir ya da model faturasını şişirebilir. Bu projede sınırlar 64 KB ve 25 satır.
- **Byte ile karakter aynı şey değil.** `"ğ".length` 1'dir, ama UTF-8'de 2 byte yer kaplar. Dosya boyutu sınırı byte cinsindendir.
- **İyi hata mesajı kullanıcıya düzeltme yolu gösterir.** "CSV bozuk" yerine "4. satır: açıklama 1-200 karakter olmalı" gibi bir mesaj ver.

## Görev

`parseTransactionCsv` aşağıdakilerin hepsini desteklesin. Bunlarla birlikte CSV ayrıştırıcısı tamamlanmış olacak.

**Borç/alacak sütunları:**

- Sütun adları:
  - borç: `debit`, `withdrawal`, `outflow`
  - alacak: `credit`, `deposit`, `inflow`
- Her satırda bu iki sütundan **tam olarak biri** dolu olmalı. Borç tutarı negatif, alacak tutarı pozitif olur.
- Borç ve alacak değerleri sıfırdan büyük olmalı. `-4.50` ya da `(4.50)` gibi negatif yazılmış bir değer hatadır.
- Sadece biri bulunan dosya da geçerlidir: yalnız `Debit` sütunu olabilir, yalnız `Credit` sütunu da olabilir.
- Aynı dosyada hem `Amount` hem `Debit`/`Credit` sütunu varsa hata ver.

**Sınırlar:**

- İçerik UTF-8'de en fazla 64 × 1024 byte olabilir.
- En az 1, en fazla 25 veri satırı olmalı.

**Satır kontrolleri:**

- Satırdaki alan sayısı başlıktaki alan sayısına eşit olmalı.
- Açıklama, kırpıldıktan sonra 1 ile 200 karakter arasında olmalı.
- Para birimi `CAD` ya da `USD` olmalı.

**CSV'nin kendisi bozuksa** (örneğin kapanmamış bir tırnak) `CsvImportError` ver.

**Satıra ait her hatanın mesajında satır numarası geçmeli.**

## Testler neyi kontrol ediyor

- `Debit`/`Credit`, `Withdrawal`/`Deposit` ve `Outflow`/`Inflow` sütun çiftleri. Sadece borç sütunu olan dosya.
- **Borç/alacak hataları:** iki sütun birden dolu, ikisi de boş, borç değeri negatif yazılmış, alacak sıfır, `Amount` ile `Debit` aynı dosyada.
- **Sınırlar:**
  - 25 satır kabul ediliyor, 26 satır ve hiç veri satırı olmaması reddediliyor.
  - 64 KB'yi aşan dosya reddediliyor.
  - **40.000 adet `ğ` içeren dosya** reddediliyor: karakter sayısı sınırın altında, ama byte sayısı üstünde.
- **Satır hataları:** eksik alan, 201 karakterlik ya da boş açıklama, `EUR` ya da boş para birimi, son alanda kapanmamış tırnak (bunu sadece Papa'nın `errors` dizisi yakalar). Mesajlarda satır numarası var.
- **Gerçekçi bir dosya:** `course/fixtures/amex-synthetic-transactions.csv`. 25 satır, ABD biçiminde tarihler, tırnak içinde virgül ve çok sayıda fazla sütun içeriyor.

## İpuçları

<details><summary>İpucu 1: Byte sayısı</summary>

`new TextEncoder().encode(content).byteLength`
</details>

<details><summary>İpucu 2: "Tam olarak biri dolu" kontrolü</summary>

`Boolean(debitText) === Boolean(creditText)` ifadesi doğruysa ya ikisi de dolu ya da ikisi de boştur. İki durumda da hata ver.
</details>

<details><summary>İpucu 3: Papa Parse hataları</summary>

`Papa.parse` sonucundaki `errors` dizisi boş değilse ilk hatanın `row` ve `message` alanlarını kullanarak bir `CsvImportError` fırlat.
</details>

## Geçtikten sonra

```bash
code --diff lib/transactions/csv.ts ../template-next-agent/lib/transactions/csv.ts
cat ../template-next-agent/tests/lib/transactions/csv.test.ts
```

İkinci komut orijinal projenin kendi CSV testlerini gösterir. Onlar senin geçtiğin testlerden hangi açılardan farklı?
