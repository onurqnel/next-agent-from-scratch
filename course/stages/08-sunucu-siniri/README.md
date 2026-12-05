# Aşama 08: Sunucu sınırı

## Ne öğreneceksin

- **İstemciye güvenme.** Tarayıcı CSV'yi zaten doğruladı. Ama API'n internette duruyor ve herkes onu `curl` ile, istediği gövdeyle çağırabilir. Bu yüzden sunucu, verinin tamamını **yeniden** doğrular. Bu bir güven sınırıdır.
- **`.strict()`.** Beklemediğin alanlar sessizce kabul edilmemeli; böyle bir alan gelirse istek reddedilir. Örneğin kötü niyetli biri satırlara `"isAdmin": true` ekleyemesin.
- **Sınırlar burada da geçerli.** 25 satır ve benzersiz `id`'ler. Tarih artık sadece normalleştirilmiş `YYYY-MM-DD` biçiminde kabul edilir, çünkü normalleştirmeyi tarayıcı zaten yaptı.
- **Next.js route handler.** `app/api/runs/route.ts` dosyasından `POST` adında bir fonksiyon export edersin. Fonksiyon bir `Request` alır, bir `Response` döndürür.
- **Hata cevabında ayrıntı sızdırma.** Hata cevabında sadece "Geçersiz istek" de; doğrulama şemanın iç ayrıntılarını gösterme. Ayrıntılar saldırgana yol haritası olur.

## Görev

1. `bun add zod@4.4.3` (aşağıda kopyalanabilir hâli var).
2. `lib/classification/input.ts` dosyasında iki şema export et:
   - **`transactionInputSchema`: tek bir satır.**
     - `.strict()` olsun.
     - `id`: kırpılmış, 1–100 karakter.
     - `date`: gerçek bir `YYYY-MM-DD` günü.
     - `description`: kırpılmış, 1–200 karakter.
     - `amountMinor`: güvenli, sıfır olmayan bir tamsayı.
     - `currency`: `CAD` ya da `USD`.
   - **`runInputSchema`: bütün istek gövdesi.**
     - Biçimi `{ transactions: [...] }`; `.strict()` olsun.
     - 1–25 satır.
     - `id`'ler benzersiz olmalı.
3. `app/api/runs/route.ts` dosyasına bir `POST` handler yaz:
   - **JSON bozuk ya da şemaya uymuyorsa** `400` ve `{ "error": "..." }` döndür.
   - **Geçerliyse** her satır için önce kuralları dene: `classifyByRule(t) ?? queuedRow(t)`. Sonra `200` ve `{ "rows": [...] }` döndür.

   Bu senkron rota geçici bir çözüm. Modül 3'te `202` döndüren ve işi arka planda bir workflow'a devreden bir rotaya dönüşecek. Bu yüzden rotanın kendisi testle değil, `check.md`'deki `curl` komutlarıyla kontrol edilir.

## Testler neyi kontrol ediyor

Testler sadece şemaları kontrol ediyor:

- **Geçerli istek:** geçiyor ve `description` kırpılıyor.
- **Reddedilen gövdeler:**
  - Fazla alan, hem üst seviyede hem satırda.
  - 0 ya da 26 satır.
  - Aynı `id` iki kez.
  - Takvimde olmayan ya da normalleştirilmemiş tarihler (`2026-02-30`, `2026-9-1`, `09/01/2026`).
  - Ondalıklı, sıfır, güvenli sınırı aşan ya da string olarak gelen tutar.
  - `EUR` para birimi.
  - Boş ya da 201 karakterlik açıklama; boş ya da 101 karakterlik `id`.
  - Eksik alan.
  - `null`, dizi ya da `{}` gibi nesne olmayan ya da boş gövdeler.
- **Sınırda kalanlar:** 25 satır kabul ediliyor.

## Kopyala-yapıştır serbest

```bash
bun add zod@4.4.3
```

## Okuma

- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`
- Zod 4: `z.object().strict()`, `.refine()`, `.safeParse()`

## İpuçları

<details><summary>İpucu 1: Gerçek gün kontrolü</summary>

Önce regex ile biçimi kontrol et, sonra `.refine()` içinde round-trip yap. Fikir Aşama 03'tekine benziyor, ama iki tuzak var:

- Zod 4, `.regex()` tutmasa bile `.refine()`'ı yine çalıştırır. Yani `09/01/2026` gibi bir değer de refine'a ulaşır.
- Böyle bir değerde `new Date(...)` "Invalid Date" döndürür ve `toISOString()` `RangeError` fırlatır. O zaman `safeParse` sonuç döndürmez, hata fırlatır; rotan 400 yerine 500 döner.

Bu yüzden önce tarihin geçerli olduğunu kontrol et:

```ts
const date = new Date(`${value}T12:00:00.000Z`);
return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
```

</details>

<details><summary>İpucu 2: Benzersiz id'ler</summary>

Dizinin üzerinde bir `.refine()` kullan: `new Set(list.map((t) => t.id)).size === list.length`.
</details>

<details><summary>İpucu 3: JSON.parse hata fırlatır</summary>

`await request.json()` bozuk bir gövdede exception fırlatır. Bunu `try/catch` ile yakala ve `400` döndür. Sonra `safeParse` kullan; `parse` kullanma, o da hata fırlatır.
</details>

## Geçtikten sonra

```bash
code --diff lib/classification/input.ts ../template-next-agent/lib/classification/input.ts
code --diff app/api/runs/route.ts ../template-next-agent/app/api/runs/route.ts
```

Orijinal rota senin yazdığından çok daha fazla iş yapıyor. Erişim token'ını kontrol ediyor, istek gövdesini 64 KB ile sınırlıyor ve `202` döndürüyor. Bunları sırasıyla Modül 5'te ve Modül 3'te yapacaksın.
