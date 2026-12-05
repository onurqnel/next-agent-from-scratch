# Kurs: template-next-agent'ı sıfırdan yaz

CodeCrafters tarzı bir kurs. Her aşamada bir şey öğrenir, onu kendin yazar ve otomatik testlerle kanıtlarsın. Sonunda `../template-next-agent` projesinin aynısını kendi ellerinle yazmış olacaksın.

## Komutlar

```bash
bun run course        # ilerleme ve şu anki aşama
bun run course test   # tip kontrolü + testler; geçersen sonraki aşamaya geçer
```

Her aşama `course/stages/NN-isim/` klasöründe durur:

| Dosya | Ne işe yarar |
| --- | --- |
| `README.md` | Ne öğreneceksin, görevin, testlerin neyi kontrol ettiği, ipuçları |
| `test.ts` | Otomatik testler. Okumak serbest, değiştirmek yasak. |
| `check.md` | Elle yapılacak kontroller. Runner sana bu listeyi gösterip onay ister. |

**`bun run course test`:**

- Sadece şu anki aşamanın değil, **önceki bütün aşamaların** testlerini de çalıştırır. Yeni kod eski bir şeyi bozarsa hemen görürsün.
- Bir aşamayı geçince commit at. Runner sana commit komutunu da yazar:

  ```bash
  git add -A && git commit -m "Stage 01: ..."
  ```

## Kurallar

- **Uygulama kodunu sen yazarsın:** `app/`, `lib/`, `components/` ve sonra gelecek olan `workflows/`, `agent/` klasörleri.
- **Altyapı hazır gelir:** `/altyapi` komutu mantık dışındaki işi yapar: paket kurulumu, config, dosya ve route yapısı, import'lar, imzalar, JSX/HTML ve Tailwind. Mantık `// TODO(sen):` yazan yerlerde seni bekler.
- **Kopyala-yapıştır serbest:** sadece README'lerde "Kopyala-yapıştır serbest" başlığı altındaki kurulum ve config satırları.
- **Takılırsan:** Claude'a "Aşama 04'te takıldım, ipucu ver" de. Çözümü değil, ipucu verir.
- **Orijinal koda bakmak:** aşamayı **geçtikten sonra** README'deki "Geçtikten sonra" bölümüyle yap.
- **Testler çevrimdışı:** gerçek model çağrısı yapmazlar. Model sonraki modüllerde taklit edilecek.
- **Veri:** her zaman kurgusal. Gerçek banka dökümünü bu repoya koyma.

## Modüller

| Modül | Konu | Aşamalar | Durum |
| --- | --- | --- | --- |
| 1 | Temeller: tipler, CSV, kurallar, sunucu sınırı | 01–08 | ✅ yazıldı |
| 2 | Modele soru sormak: AI SDK, sorular, karar politikası | 09–15 | sırada |
| 3 | Dayanıklı workflow: adımlar, tekrar deneme, gruplar, hız sınırı | 16–20 | |
| 4 | Tarayıcıya canlı akış: stream, yeniden bağlanma, reducer | 21–28 | |
| 5 | Sertleştirme: erişim kapısı, boyut sınırı, deploy | 29–32 | |
| 6–8 | Asistan: EVE agent, Google girişi, onaylı görevler | 33+ | |
| 9 | İsteğe bağlı, ücretli: Takvim, bulut tarayıcı | | |

Bir modülün aşamaları, sen ona yaklaşırken yazılır. Bir modülü bitirdiğinde bir sonraki hazır olur.

## Ortam

- **Dev sunucusu:** `bun run dev` → http://127.0.0.1:3001. Orijinal proje 3000'de çalışabilir, çakışmaz.
- **Test verisi:** `course/fixtures/` klasöründe. Hepsi kurgusal.
