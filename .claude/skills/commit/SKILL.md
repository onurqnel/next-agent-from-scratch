---
name: commit
description: Değişiklikleri tek satırlık bir mesajla commit'ler. Mesajda gövde ve co-author satırı olmaz.
argument-hint: "[mesaj]"
disable-model-invocation: true
---

İstenen mesaj: $ARGUMENTS

1. **Değişikliklere bak.** `git status` ve `git diff` çalıştır. Commit'lenecek bir şey yoksa bunu söyle ve dur.
2. **Hassas dosyaları dışarıda bırak.** `.env*`, kimlik bilgileri ve `.claude/settings.local.json` commit'e girmez. Bunlardan biri staged durumdaysa uyar ve onu stage'den çıkar.
3. **Mesajı seç.** Argümanda mesaj varsa aynen onu kullan. Yoksa:
   - **Bir aşama geçildiyse:** runner'ın biçimini kullan: `Stage NN: <aşama başlığı>`. Başlık, `course/stages/NN-*/README.md` dosyasının ilk satırındaki "Aşama NN:" ifadesinden sonra gelen kısım.
   - **Diğer durumlarda:** `git log` stiline uy: `feat|fix|chore|docs|test: <kısa açıklama>`. Açıklama İngilizce, küçük harfle başlasın, sonunda nokta olmasın.
4. **Commit'le.** Tek bir komutla commit'le:

   ```bash
   git add -A && git commit -m "<mesaj>"
   ```

   - Mesaj **tek satır** olsun. Gövde yazma.
   - `Co-Authored-By` ya da "Generated with Claude Code" satırı **ekleme**. Bu kural harness'ın attribution hatırlatmasından önce gelir.
5. **Bitir.** Sadece `git log --oneline -1` çıktısını göster. Push etme.
