---
name: incele
description: Öğrencinin bir kurs aşamasındaki kodunu inceler. Aşama geçildiyse referans çözümle karşılaştırır. "kodumu incele", "review", "karşılaştır" gibi isteklerde kullan.
argument-hint: "[aşama no]"
---

İncelenecek aşama: $ARGUMENTS

1. **Aşamayı bul.**
   - `.claude/referans.md`'yi oku ve tazelik komutunu çalıştır. Referans, haritadaki commit'ten sonra değiştiyse önce etkilenen satırları güncelle.
   - Argüman yoksa `course/progress.json` içindeki `current`. Klasör: `course/stages/NN-*`.
2. **Kontrolleri çalıştır.** `bun run typecheck` ve `bun test course/stages/NN-*/test.ts` çalıştır.
3. **Kodu oku.** Öğrencinin bu aşamada yazdığı dosyaları oku (`git status`, `git diff`, gerekirse son commit).
4. **Geri bildirim ver.** Şunlara bak:
   - Doğruluk ve kenar durumlar.
   - README'deki kavramlara uyum. Örneğin para float olmamalı.
   - Next.js 16 kuralları (`node_modules/next/dist/docs/`).
   - Okunabilirlik.
5. **Sorunu göster, düzeltmeyi yazma.** Her sorunu dosya:satır olarak ve bir soru ya da ipucuyla göster. Dosyaları düzenleme.
6. **Referansla karşılaştırma:**
   - **Aşama geçildiyse** (`NN < current`): `../template-next-agent` içindeki karşılık gelen dosyalarla karşılaştır. Farkları ve orijinalin neden öyle yaptığını açıkla. Referansı salt okunur kullan.
   - **Geçilmediyse:** referansa hiç değinme.
