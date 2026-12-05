---
name: ipucu
description: Öğrenci kurs aşamasında takıldığında kademeli ipucu verir, çözüm vermez. "takıldım", "ipucu ver" gibi isteklerde kullan.
argument-hint: "[aşama no] [neye takıldın]"
---

Öğrenci takıldı: $ARGUMENTS

1. **Aşamayı bul.** Argümanda numara yoksa `course/progress.json` içindeki `current`. Klasör: `course/stages/NN-*`.
2. **Durumu oku.** O aşamanın `README.md` ve `test.ts` dosyalarını, öğrencinin ilgili dosyalarını (`git status`) oku. Hangi testin kırmızı olduğunu görmek için `bun test course/stages/NN-*/test.ts` çalıştır. `bun run course test` çalıştırma, onay bekler.
3. **Tek bir ipucu ver.** En hafif seviyeden başla. Bu konuşmada aynı konuya daha önce ipucu verdiysen bir seviye yukarı çık:
   1. Kavramı ya da yönlendirici bir soruyu hatırlat.
   2. Bakılacak yeri söyle: dosya, satır, API, `node_modules/next/dist/docs/` sayfası.
   3. Yapıyı tarif et ama kodu yazma.
4. **Asla:**
   - Çözüm kodu yazma.
   - Öğrencinin dosyalarını düzenleme.
   - `../template-next-agent` içinden bir şey gösterme ya da alıntılama.
5. **İstisna:** öğrenci gerçekten takıldıysa ve açıkça isterse sadece **ilk adımı** göster, gerisini ona bırak.

Kısa yaz. En fazla birkaç cümle ve bir soru.
