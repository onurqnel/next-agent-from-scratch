---
name: altyapi
description: Şu anki aşamanın mantık dışındaki altyapı işini otomatik yapar. Bunlar paket kurulumu, config, shadcn bileşenleri, dosya ve route yapısı, import'lar ve bağlantılar, imzalar, JSX/HTML ve Tailwind. Mantığı `// TODO(sen):` olarak öğrenciye bırakır. "altyapıyı kur", "iskeleti yaz", "boilerplate" gibi isteklerde kullan.
argument-hint: "[aşama no] [dosya]"
---

Hedef: $ARGUMENTS. Argüman yoksa `course/progress.json` içindeki `current` aşamasını kullan.

1. **Görevi anla.**
   - `.claude/referans.md`'yi oku ve tazelik komutunu çalıştır. Referans, haritadaki commit'ten sonra değiştiyse önce etkilenen satırları güncelle.
   - Aşamanın `README.md`, `test.ts` ve `check.md` dosyalarını, öğrencinin mevcut dosyalarını oku.
   - Next.js API'lerini `node_modules/next/dist/docs/` içinden doğrula.
   - Diğer paketlerin API'lerini `node_modules/<paket>/` içinden doğrula.
2. **İşi ikiye ayır:**
   - **Altyapı, sen yap:**
     - Paket kurulumu: `bun add` ve `@types/*`. Sürümü referans projenin `package.json` dosyasıyla aynı tut. Uzun sürecekse önce tahmini süreyi söyle.
     - Config dosyaları ve shadcn bileşenleri (`bunx shadcn add ...`).
     - Klasör, dosya ve route yapısı (`page.tsx`, `route.ts`, `components/...`).
     - import/export'lar ve bağlantılar, örneğin bir bileşeni sayfaya eklemek.
     - Bileşen ve fonksiyon imzaları, tipleriyle.
     - JSX/HTML yapısı, tablo ve form markup'ı, Tailwind sınıfları.
   - **Mantık, öğrenciye bırak:**
     - Testlerin ölçtüğü her şey.
     - Veri dönüşümü, doğrulama, koşullar.
     - State güncellemeleri, hata yönetimi.
     - README'deki "Ne öğreneceksin" bölümünün özü. Bu öz bir altyapı parçasıysa (Aşama 06'daki `"use client"` gibi) onu da öğrenciye bırak.

   Bir parçanın hangi tarafa ait olduğundan emin değilsen öğrenciye bırak.
3. **Mantık boşluklarını işaretle.** Her boşluğa bir `// TODO(sen): ...` yorumu koy:
   - Yorum **ne** yapılacağını ve hangi README ipucuna bakılacağını söylesin. **Nasıl** yapılacağını söylemesin.
   - Yorumun altına tip kontrolünden geçen geçici bir dönüş koy, örneğin `return ""`. Bu geçici dönüş testleri geçirmemeli.
4. **Öğrencinin kodunu koru.** Onun yazdığı satırların üzerine yazma.
   - Bir dosyada öğrenci kodu varsa sadece eksik altyapıyı ekle.
   - Dosyanın yapısını değiştirmek gerekiyorsa önce sor.
5. **Kontrol et ve listeyle bitir.**
   - `bun run typecheck` çalıştır. Aşamanın test dosyasındaki kırmızı testler beklenen bir durum.
   - Sonra "Senin işin" listesini yaz: her `TODO(sen)` satırını dosya:satır olarak ver ve hangi sırayla yapılacağını söyle.

**Asla:** testleri geçirecek mantığı yazma.
