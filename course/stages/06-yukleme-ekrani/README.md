# Aşama 06: Dosya yükleme ekranı

## Ne öğreneceksin

- **`"use client"` sınırı.** Şimdiye kadar yazdığın sayfa sunucuda çalışıyordu. Dosya seçmek, state tutmak ve olaylara (`onChange`) cevap vermek ise tarayıcıda olur. Böyle bir bileşenin ilk satırına `"use client"` yazarsın.
- **Ayrıştırma neden tarayıcıda?**
  - **Gizlilik:** ham CSV, yani kullanıcının bütün banka dökümü, bilgisayarından hiç çıkmaz. Sunucuya sadece doğrulanmış satırlar gider; onu Aşama 08'de yapacaksın.
  - **Hız:** hata anında, ağ gecikmesi olmadan görünür.
- **Paylaşılan bileşen.** State ve olay içermeyen bir bileşeni hem sunucu hem istemci bileşenleri kullanabilir. Tabloyu tek bir yerde yazıp iki yerden çağırabilirsin.

## Görev

1. `"use client"` ile başlayan bir yükleme bileşeni yaz, örneğin `components/transactions/csv-upload.tsx`:
   - `<input type="file" accept=".csv,text/csv">` ile dosya seçtir.
   - `await file.text()` ile içeriği oku ve `parseTransactionCsv`'ye ver.
   - **Başarılı olursa** satırları tabloda göster.
   - **`CsvImportError` gelirse** mesajını göster. Başka bir hata gelirse genel bir mesaj göster ("Dosya okunamadı" gibi).
   - Yeni bir dosya seçilince önceki hata ya da tablo temizlensin.
2. Bileşeni `/transactions` sayfasına ekle. Aşama 01'deki örnek satırlar da sayfada kalabilir.

Bu aşamanın otomatik testi yok. Kontrol `check.md`'deki listeyle yapılır. Önceki aşamaların testleri yine çalışır.

## Okuma

- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`: "Using client components" bölümü.
- `node_modules/next/dist/docs/01-app/02-guides/server-and-client-boundary.md`

## İpuçları

<details><summary>İpucu 1: State'in şekli</summary>

İki parça state yeter: `rows: TransactionInput[]` ve `error: string | null`. Dosya seçilince ikisini birlikte güncelle.
</details>

<details><summary>İpucu 2: Hata türünü ayırt etmek</summary>

`error instanceof CsvImportError ? error.message : "Dosya okunamadı."`. Böylece kendi hata mesajların kullanıcıya gider, beklenmeyen hatalar gitmez.
</details>

<details><summary>İpucu 3: Aynı dosyayı tekrar seçmek</summary>

Aynı dosyayı iki kez seçersen `onChange` ikinci kez tetiklenmez. İşlem bitince `event.target.value = ""` ile input'u sıfırla.
</details>

## Geçtikten sonra

Orijinal projede bu iş çok daha büyük bir bileşenin içinde: `components/transactions/transactions-playground.tsx`. Dosyada `parseTransactionCsv` kelimesini aratarak o kısmı bul. Sürükle-bırak desteğini ve "kurgusal veri" onayını nasıl eklediklerine bak.
