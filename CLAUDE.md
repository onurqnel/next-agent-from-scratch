@AGENTS.md

# next-agent-from-scratch

Bu repo, `template-next-agent` projesini sıfırdan yeniden yazmak için kurulmuş CodeCrafters tarzı bir kurs.

## Referans çözüm

- **Yeri:** `../template-next-agent`.
- **Salt okunur:** oraya hiçbir şey yazma.
- **Kullanımı:** öğrenci bir aşamayı geçtikten sonra kendi kodunu onunla karşılaştırır.
- **Harita:** `.claude/referans.md` (öğrenciye spoiler). Referansa dalmadan önce haritayı oku ve içindeki tazelik komutunu çalıştır.

## Kurs

- **Yeri:** `course/` klasörü. İçinde aşama README'leri (`course/stages/NN-isim/`), testler ve runner (`course/run.ts`) var.
- **Komutlar:** `bun run course` ilerlemeyi gösterir; `bun run course test` testleri çalıştırır ve geçince bir sonraki aşamaya ilerler.
- **İlerleme:** `course/progress.json`.

## Kurallar

- **Uygulama kodunu öğrenci yazar:** `app/`, `lib/`, `components/`, `workflows/`, `agent/` ve diğerleri.
  - Claude çözüm kodu yazmaz.
  - İstenirse kademeli ipucu verir ve inceleme yapar; çözümü vermez.
  - Öğrenci gerçekten takıldıysa ilk adımı gösterir, gerisini ona bırakır.
  - **İstisna, altyapı:** mantık dışındaki tekrar eden işi Claude yapar (`/altyapi`):
    - paket kurulumu, config, shadcn bileşenleri
    - dosya ve route yapısı, import/export ve bağlantılar
    - bileşen ve fonksiyon imzaları, JSX/HTML yapısı, Tailwind sınıfları
  - **Mantık her zaman öğrencide:** veri dönüşümü, doğrulama, koşullar, state güncellemeleri, hata yönetimi, testlerin ölçtüğü her şey ve aşamanın öğrettiği asıl konu. Bunlar `// TODO(sen):` olarak bırakılır.
- **Claude'un işi:**
  - `course/` klasörü: aşamaları ve testleri yazmak. Öğrencinin her zaman en az bir modül önünde olmak.
  - Kurulum ve config desteği.
- **Testler tamamen çevrimdışı:** model (`ai`), workflow ve EVE modülleri `mock.module` ile taklit edilir.
  - AI Gateway hesabı Hobby planında: sadece `convaiinnovations/laya` çalışıyor ve dakikada en fazla 5 istek kabul ediyor.
- **Yeni bir aşama testi iki koşulu sağlamalı:**
  - Başlangıç durumunda kırmızı olmalı.
  - Referans çözümde yeşil olmalı. Kontrol için: `cd ../template-next-agent && bun test ../next-agent-from-scratch/course/stages/NN-isim/test.ts`
  - Testler çözüm kodunu sadece `course/lib/solution.ts` içindeki `load()` ile yükler.
- **Port:** dev sunucusu 3001'de çalışır, referans 3000'de.
- **Paket yöneticisi:** her şey Bun ile yapılır; npm, pnpm ya da yarn kullanılmaz.
- **Uzun komutlar:** kurulum ya da build gibi uzun sürecek bir komuttan önce öğrenciye tahmini süreyi söyle.
