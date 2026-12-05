---
name: modul-yaz
description: Kursun sıradaki modülünün aşamalarını (README, test.ts, check.md) yazar. "sıradaki modülü yaz" isteğinde kullan.
argument-hint: "[modül no]"
---

Yazılacak modül: $ARGUMENTS. Argüman yoksa `course/README.md` tablosunda "sırada" olan modülü yaz.

1. **Kapsamı çıkar.**
   - `.claude/referans.md`'yi oku ve tazelik komutunu çalıştır. Referans, haritadaki commit'ten sonra değiştiyse önce etkilenen satırları güncelle.
   - Sonra `../template-next-agent` içinde bu modülün konusunu oku: kod, `docs/` ve testler. Oraya hiçbir şey yazma.
2. **Mevcut biçime uy.** Biçim örneği olarak `course/stages/01-islem-tipi/` klasörüne bak. Her aşama `course/stages/NN-isim/` altına gider:
   - `README.md`: şu bölümler olsun: "Ne öğreneceksin", "Görev", "Testler neyi kontrol ediyor", "Okuma", kademeli ipuçları (`<details>`), "Geçtikten sonra".
   - `test.ts`: çözüm kodunu sadece `course/lib/solution.ts` içindeki `load()` ile yükle.
   - `check.md`: sadece testle doğrulanamayan şeyler için.
3. **Testler çevrimdışı olsun.** `ai`, workflow ve EVE modüllerini `mock.module` ile taklit et. Hiçbir test ağa çıkmasın.
4. **Her test iki koşulu sağlamalı:**
   - Öğrencinin şu anki kodunda **kırmızı**: `bun test course/stages/NN-*/test.ts`
   - Referansta **yeşil**: `cd ../template-next-agent && bun test ../next-agent-from-scratch/course/stages/NN-*/test.ts`
5. **Kurs README'sini güncelle.** `course/README.md` içindeki modül tablosunda bu modülü "✅ yazıldı" yap, sıradakini "sırada" yap.
6. **Sınırı koru.** Uygulama kodunu (`app/`, `lib/`, `components/`, `workflows/`, `agent/`) yazma. İskelet, öğrenci aşamaya gelince `/altyapi` ile yazılır.
7. **Görevi mantığa odakla.** README'deki "Görev" bölümünü mantık üzerine kur. JSX, markup ve stil işini görev olarak verme.

Bitince yazılan aşamaları ve iki test koşulunun sonucunu listele.
