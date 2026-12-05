# Referans haritası: `../template-next-agent`

> **SPOILER: öğrenciye gösterme.** Bu dosya, referans çözümün hangi dosyada neyi yaptığını anlatır. Okuyucusu gelecekteki Claude oturumlarıdır (`/modul-yaz`, `/altyapi`, `/incele`).
> - Öğrenci bir aşamayı geçmeden bu dosyadan bir şey aktarma.
> - Haritada kod alıntısı yok. Ayrıntı gerekirse referans dosyasını aç.

**Yollar.** Aksi yazılmadıkça bütün yollar `../template-next-agent/` köküne göredir. Referans salt okunurdur.

## 1. Tazelik

- **Harita commit'i:** `ab6a6bc` ("chore: upgrade Workflow SDK to 5.5.0", 2026-11-13).
- **Haritanın çıkarıldığı gün:** 2026-12-05.
- **Kontrol:** `git -C ../template-next-agent log --oneline ab6a6bc..HEAD -- . ':!docs/screenshots'`
  - Çıktı boşsa harita günceldir.
  - Değilse `git -C ../template-next-agent diff --stat ab6a6bc..HEAD -- . ':!docs/screenshots'` ile değişen dosyaları bul.
  - O dosyaları anan satırları güncelle, sonra bu bölümdeki hash'i ve tarihi yenile.
- **Modül 1 testleri referansta:** 2026-12-05'te 7 test dosyasının hepsi yeşildi (145 test). Aşama 06'nın `test.ts` dosyası yok.

## 2. Modül tablosu

Paket sürümleri referansın `package.json` dosyasından alındı. Kurulurken aynısı kullanılır, `^` işaretliler de dahil. Referansta kurulu olan tam sürümler:

| Paket | Sürüm |
| --- | --- |
| next | 16.4.6 |
| react / react-dom | 19.2.8 |
| zod | 4.4.3 |
| papaparse | 5.7.0 |
| ai | 7.0.105 |
| @ai-sdk/gateway | 4.0.85 |
| workflow / @workflow/core | 5.5.0 |
| eve | 0.47.7 |
| next-auth | 5.0.0-beta.32 |
| @vercel/connect | 2.6.0 |
| @vercel/sandbox | 3.8.0 |

### Modül 1: Temeller (01–08) ✅

- **Referans dosyaları:**
  - `lib/transactions/{types,mock,csv}.ts`
  - `lib/classification/{input,rules}.ts`
  - `app/transactions/page.tsx`
  - `components/transactions/transactions-playground.tsx`: tutar biçimi ve CSV yükleme
  - `app/api/runs/route.ts`: referansta artık workflow sürümü
- **Referans testleri:**
  - `tests/lib/transactions/csv.test.ts`
  - `tests/backend/classification.test.ts`: şema ve kural testleri
- **Docs:** `docs/CSV.md`.
- **Kavramlar:**
  - Kuruş cinsinden tamsayı para.
  - CSV normalleştirme, takvim round-trip kontrolü, string ile para ayrıştırma.
  - Sunucu ve istemci bileşenleri.
  - Dar kurallar.
  - Zod `.strict()` güven sınırı.
- **Paketler:** papaparse 5.7.0, @types/papaparse, zod 4.4.3.

### Modül 2: Modele soru sormak (09–15)

- **Referans dosyaları:**
  - `lib/classification/models.ts`: allowlist ve `defaultRunOptions`
  - `lib/classification/questions.ts`: `decisionQuestions`, `evaluationState`
  - `lib/classification/jev.ts`: `selectedProbability`, `decideJevAnswers`, `evaluateTransaction`, `classifyWithJev`
  - `lib/classification/input.ts`: `runOptionsSchema` ve `runInputSchema.options`
  - `lib/transactions/types.ts`: `RunOptions`, `ChoiceAnswer`, `DecisionTrace`, ayrıca `ClassificationRow` içindeki isteğe bağlı `trace`, `modelId` ve `rulesApplied`
- **Referans testleri:**
  - `tests/backend/classification.test.ts`: politika ve allowlist testleri. Saf testler, mock yok.
  - `tests/backend/workflow-batches.test.ts:129`: modeli taklit eden tek yer, `mock.module("ai")`.
- **Docs ve skills:**
  - `docs/TEACHING.md`: model tablosu, "What the values mean" bölümü, `experimental_decide` notu (satır 45)
  - `skills/typesafe-ai/SKILL.md`: Jev ve System One modelleri
  - `skills/ai-sdk/SKILL.md`, `skills/ai-gateway/SKILL.md`
- **Kavramlar:**
  - Model id'sine istemci karar vermez, sunucudaki allowlist karar verir.
  - Soru tipleri: choice, score, boolean.
  - Model durumunda (`state`) id bulunmaz ve açıklama güvenilmeyen veridir (prompt injection).
  - Seçilen seçeneğin olasılığı ve ikinciye göre "açık fark".
  - Tutarlılık kontrolleri: tutarın işareti ile hareket tipi, kategori ile hareket.
  - Belirsiz ya da çelişkili cevap otomatik kabul edilmez, `needs_review` olur.
  - Sıfır veri saklama (zero data retention) bayrağı.
- **Paketler:** ai 7.0.105. `@ai-sdk/gateway` kodda import edilmiyor; string model id zaten Gateway'e gider. `package.json` dosyasında yine de 4.0.85 var.

### Modül 3: Dayanıklı workflow (16–20)

- **Referans dosyaları:**
  - `workflows/classify-transactions.ts`: `classifyTransactionsWorkflow`, adımları `emitQueuedRows`, `emitBatchProgress`, `classifyRow`, `emitDone`, yardımcısı `writeEvent`
  - `lib/transactions/types.ts`: `RunEvent`
  - `next.config.ts`: `withWorkflow`
  - `lib/workflow/local-data.ts`
- **Referans testleri:**
  - `tests/backend/workflow-batches.test.ts`
  - `tests/backend/workflow-local-data.test.ts`
- **Docs ve skills:**
  - `docs/ARCHITECTURE.md`: "Transaction path" adımları 3–5 ve "Runtime and deployment"
  - `skills/workflow/SKILL.md`
- **Kavramlar:**
  - `"use workflow"` ve `"use step"` direktifleri.
  - Adım sınırı checkpoint'tir.
  - `getWritable` ile NDJSON olayları. Her `write` tek bir chunk'tır.
  - 4'lük gruplar ve grup içinde `Promise.all`.
  - Hata izolasyonu: model hatası satırı `failed` yapar ve sağlayıcının hata metni sızmaz.
  - Bütün gruplar bitince `FatalError` fırlatılır.
- **Paketler:** workflow 5.5.0 (`@workflow/core` 5.5.0 onunla gelir).
- **Not:** referansta retry, `sleep` ya da hız sınırı **yok**. Ayrıntısı 6. bölümde.

### Modül 4: Tarayıcıya canlı akış (21–28)

- **Referans dosyaları:**
  - `app/api/runs/route.ts`: `POST`, `start`, 202 `{runId}`
  - `app/api/runs/[runId]/stream/route.ts`: `GET`, `getRun().getReadable({startIndex})`, NDJSON
  - `vercel.json`: `supportsCancellation`
  - `components/transactions/run-stream.ts`: `readRunEvents`, `parseRunEvent`, `watchRun`, `RunStreamFatalError`
  - `components/transactions/run-progress.ts`: `createRunProgress`, `applyRunEvent`, `isTerminalStatus`, `summarizeRows`, `BATCH_SIZE`
  - `components/transactions/row-steps.tsx`: `rowStatusLabel`
  - `components/transactions/execution-status.ts`
  - `components/transactions/transactions-playground.tsx`: `startRun` (yaklaşık 255–360. satırlar) ve `TransactionStatus`
- **Referans testleri:**
  - `tests/backend/workflow-world.test.ts`
  - `tests/components/transactions/{run-stream,run-progress,transaction-status}.test.ts(x)`
- **Docs:** `docs/ARCHITECTURE.md`, 5. adım ve 2. paragraf: geri giden ilerlemenin yok sayılması.
- **Kavramlar:**
  - 202 ve arka planda çalışan iş.
  - Akış indeksi ve `startIndex` ile kaldığı yerden devam.
  - Akışta satır tamponlama, `TextDecoder` ile `stream: true`.
  - El yazımı olay doğrulama ve 64 KB olay sınırı.
  - En fazla 3 kez yeniden bağlanma, 4xx'te yeniden bağlanmama.
  - Saf reducer: monoton ilerleme, terminal durum koruması, tekrar oynatmada mükerrer kaydı önleme.
- **Paketler:** yeni paket yok.

### Modül 5: Sertleştirme (29–32)

- **Referans dosyaları:**
  - `lib/classification/auth.ts`: `authorizeDemoRequest`, `isLocalDemoRequest`
  - `app/api/runs/route.ts`: `readBody`, `MAX_BODY_BYTES`
  - iki run rotası ve kapının bağlandığı yer
  - `vercel.json`
  - `next.config.ts`: `poweredByHeader`, `logging.incomingRequests.ignore`
  - `.env.local.example`
  - `components/transactions/transactions-playground.tsx`: Bearer başlığı, yaklaşık 282–317. satırlar
- **Referans testleri:**
  - `tests/backend/classification.test.ts:87-198`: kapı testleri, saf, env enjekte ediliyor
  - `tests/backend/workflow-world.test.ts`: Bearer ile 202
- **Docs ve skills:**
  - `docs/SECURITY.md`
  - `README.md` "Deploy" bölümü (60–62. satırlar)
  - `skills/deployments-cicd/SKILL.md`
  - `skills/vercel-cli/SKILL.md`
- **Kavramlar:**
  - Kapalı başarısızlık: token yoksa 503, yanlışsa 401.
  - SHA-256 özet karşılaştırması ve `timingSafeEqual`.
  - Sadece development modunda loopback istisnası. Origin, Host ve `sec-fetch-site` kontrol edilir.
  - Akış halinde byte sayımıyla gövde sınırı.
  - `maxDuration`, `supportsCancellation`, ortam değişkenleri.
- **Paketler:** yeni paket yok (`node:crypto`).

### Modül 6: EVE agent (33–37)

- **Referans dosyaları:**
  - `agent/agent.ts`: `defineAgent`
  - `agent/instructions.md`, `agent/instructions/context.ts`
  - `agent/tools/*.ts`: 11 dosya `disableTool()`, gerisi `defineTool`
  - `agent/lib/preference.ts`: `defineState`
  - `agent/tools/{save,read,forget}_preference.ts`
  - `agent/channels/eve.ts`: `createAssistantChannel`
  - `components/assistant/assistant-chat.tsx`: `useEveAgent`
  - `app/assistant/page.tsx`
- **Referans testleri:**
  - `tests/backend/assistant-agent.test.ts`: `preferenceInputSchema`
  - `tests/components/assistant/chat-recovery.test.tsx`
- **Docs ve skills:**
  - `docs/ASSISTANT.md`
  - `skills/eve/SKILL.md`: sadece "node_modules/eve/docs'u oku" diyor
  - `skills/ai-elements/SKILL.md`
- **Kavramlar:**
  - Dosya sistemi bir API'dir: dosya adı aracın adıdır.
  - Yerleşik araçlar varsayılan olarak açıktır, kapatmak gerekir.
  - Konuşma kapsamlı durum.
  - Dinamik talimat.
  - Kanal ve route kimlik doğrulaması.
  - `useEveAgent` istemci kancası.
- **Paketler:** eve 0.47.7. `components/ai-elements/{conversation,message}.tsx` dosyaları shadcn ve AI Elements bileşenleridir.

### Modül 7: Google girişi (38–42)

- **Referans dosyaları:**
  - `lib/auth/actor.ts`
  - `auth.ts`: `assistantAuthConfig`, `handlers`, `auth`, `signIn`, `signOut`
  - `types/next-auth.d.ts`
  - `app/api/auth/[...nextauth]/route.ts`
  - `lib/auth/request.ts`: `readAssistantSession`, `assistantBrowserOriginAllowed`, `requireAssistantActor`
  - `app/assistant/page.tsx`
  - `components/assistant/{assistant-login,assistant-sign-in-button,assistant-session-boundary}.tsx`
  - `agent/lib/auth.ts`: `assistantGoogleAuth`, `assistantActorPrincipal`, `requireAssistantContextActor`
  - `proxy.ts`
- **Referans testleri:**
  - `tests/backend/assistant-login.test.ts`
  - `tests/backend/assistant-agent-auth.test.ts`
  - `tests/backend/assistant-boundaries.test.ts`: `proxy.ts` için :134 ve :161, yetki matrisi için :180
- **Docs:** `docs/AUTH.md`. `AUTH_URL` 127.0.0.1 değil `localhost` olmalı; geri dönüş adresi `/api/auth/callback/google`.
- **Kavramlar:**
  - OAuth ve JWT oturumu (8 saat).
  - Doğrulanmış e-posta ve isteğe bağlı Workspace alan adı (`hd`).
  - Cookie'den aktöre, yoksa 401.
  - Aynı köken kontrolü.
  - Araç seviyesinde `auth.current === auth.initiator` bekçisi.
  - EVE route kimlik doğrulaması oturum sahipliğini **zorlamaz**.
- **Paketler:** next-auth 5.0.0-beta.32 (`next-auth/providers/google`, `next-auth/jwt`, `next-auth/react`).

### Modül 8: Onaylı görevler (43–51)

- **Referans dosyaları:**
  - `lib/assistant/types.ts`
  - `lib/assistant/task-policy.ts`: `assistantTaskSchema`, `projectAssistantTask`, `allowedTaskActions`, `syntheticMeeting`
  - `lib/assistant/{task-errors,task-http,ownership,tasks,client}.ts`
  - `workflows/assistant-task.ts`: `assistantTaskWorkflow`, adımları `emit` ve `readMeeting`; `createHook`, onay kapısı yaklaşık 1008–1045. satırlarda
  - `app/api/assistant/tasks/**`
  - `agent/lib/task-backend.ts`: `createTaskBackend`, `requestTaskBackend`
  - `agent/tools/{start_task,list_tasks,inspect_task,control_task}.ts`
  - `components/assistant/{assistant-workspace,task-detail}.tsx`: gelen kutusu sekmesi
- **Referans testleri:**
  - `tests/backend/assistant-tasks.test.ts`
  - `tests/backend/assistant-isolation.test.ts` ve `tests/fixtures/assistant-isolation.ts`
  - `tests/backend/assistant-boundaries.test.ts`: 413 ve 400 için :63–89
  - `tests/backend/assistant-agent.test.ts`: köprü
- **Docs:** `docs/ASSISTANT.md`: limitler, saklama süresi, doğrulanmış davranış.
- **Kavramlar:**
  - Onay kancası, checkpoint'e bağlı onay ve `requestId` ile mükerrer engelleme.
  - Agent onay **veremez**: `approve` gerçek bir tarayıcı cookie'si ister (`allowService:false`).
  - Sahiplik: run attribute'unda SHA-256 sahip anahtarı.
  - İdempotent başlatma: `getHookByToken` ve `getConflict`.
  - Olaylardan durum projeksiyonu.
  - EVE'den Next'e HTTP köprüsü ve imzalı servis token'ı. EVE oturumları ayrı bir Workflow World'ünde çalışır, bu yüzden araçlar `start()` çağıramaz.
- **Paketler:** yeni paket yok (workflow, next-auth/jwt).

### Modül 9: İsteğe bağlı, ücretli

- **Takvim (Vercel Connect):**
  - `lib/assistant/{calendar,calendar-event-schema,calendar-callback,calendar-callouts,presentation}.ts`
  - `app/api/assistant/calendar/**`
  - `agent/tools/{read_calendar,find_availability,propose_calendar_event}.ts`
  - `agent/lib/calendar-proposal.ts`
  - workflow'daki `calendar_event` ve `calendar_watch` dalları (yaklaşık 626. ve 742. satırlar)
  - Docs: `docs/ASSISTANT-CALENDAR.md`
  - Testler: `tests/backend/assistant-calendar*.test.ts`, `tests/components/assistant/calendar-callouts.test.ts`
  - Paket: @vercel/connect 2.6.0
- **Bulut tarayıcı:**
  - `lib/assistant/{browser,browser-actions}.ts`
  - `app/api/assistant/browser/route.ts`
  - `agent/tools/browser.ts`: `approval: once()`
  - `components/assistant/browser-view.tsx`
  - Testler: `tests/backend/assistant-browser.test.ts`, `tests/components/assistant/browser-actions.test.tsx`
  - Paket: @vercel/sandbox 3.8.0
- **Kavramlar:** OAuth bağlayıcısı, sadece okuma kapsamı, deterministik olay id'si, onaylı yazma, sandbox ve araç onayı.

## 3. Aşama eşlemesi

### Modül 1 (mevcut aşamalar)

| Aşama | Referans dosyası → fonksiyon |
| --- | --- |
| 01 islem-tipi | `lib/transactions/types.ts` → `TransactionInput`; `lib/transactions/mock.ts` → `mockTransactions` (8 satır); `app/transactions/page.tsx`; tutar biçimi `components/transactions/transactions-playground.tsx` → `amount()` (yaklaşık 89. satır, `Intl.NumberFormat("en-CA")`) |
| 02 csv-basliklar | `lib/transactions/csv.ts` → `CsvImportError`, `normalizeHeader`, `findColumn`, `parseTransactionCsv` |
| 03 csv-tarihler | `lib/transactions/csv.ts` → `normalizeDate` |
| 04 csv-para | `lib/transactions/csv.ts` → `parseMoney` |
| 05 csv-sinirlar | `lib/transactions/csv.ts` → `amountFromRow`, `MAX_CSV_BYTES`, `MAX_CSV_ROWS`, `parseTransactionCsv` içindeki satır kontrolleri |
| 06 yukleme-ekrani | `components/transactions/transactions-playground.tsx` → `loadFile` ve `handleFile` (yaklaşık 228–247), dosya input'u (yaklaşık 504) |
| 07 kurallar | `lib/transactions/types.ts` → `ClassificationStatus`, `ClassificationRow`; `lib/classification/input.ts` → `queuedRow`; `lib/classification/rules.ts` → `classifyByRule` |
| 08 sunucu-siniri | `lib/classification/input.ts` → `transactionInputSchema`, `runInputSchema`; `app/api/runs/route.ts` → `POST` (referansta artık 202 dönen workflow sürümü; kursun senkron sürümü geçici) |

### Modül 2–9 için önerilen aşamalar

Bu liste bir öneri; `/modul-yaz` yazarken 6. bölümdeki kısıtlara bakılmalı.

**Modül 2: Modele soru sormak**

| No | Başlık | Kapsam | Referans |
| --- | --- | --- | --- |
| 09 | Model listesi | Sunucu tarafında bir allowlist ve `RunOptions`. `runInputSchema`'ya isteğe bağlı `options` eklenir. Sıfır saklamasız model ancak `syntheticData: true` ile seçilebilir. | `models.ts` → `decisionModels`, `getDecisionModel`, `defaultRunOptions`; `input.ts` → `runOptionsSchema` |
| 10 | Sorular veri olarak | İki choice, bir score ve bir boolean soru. Model durumu: id yok, mutlak tutar ve yön. | `questions.ts` → `decisionQuestions`, `evaluationState` |
| 11 | Seçilen olasılık | Choice cevabından seçilen seçeneğin olasılığı. Eksik, NaN ya da [0,1] dışı değer `null` olur. | `jev.ts` → `selectedProbability` |
| 12 | Cevabı anlama çevirmek | Seçimi `movement` ve `category`'ye eşle. İşaret ve kategori tutarlılığı tutmazsa `needs_review`. | `jev.ts` → `decideJevAnswers`, ilk yarısı (`directionFits`, `categoryFits`, `categoryLabels`) |
| 13 | Karar politikası | Açık fark kuralı (0.85 ve 0.9 eşikleri, en az 0.2 fark). `confidence` iki olasılığın küçüğü. `classified` ya da `needs_review` ve üç sabit gerekçe. | `jev.ts` → `decideJevAnswers` (`hasClearLead`) |
| 14 | Modele sormak | `experimental_evaluate` çağrısı (zaman aşımı, `maxRetries`, `providerOptions.gateway.zeroDataRetention`) ve cevaptan `DecisionTrace` üretmek. | `jev.ts` → `evaluateTransaction` (`readConfidence`) |
| 15 | Hepsi bir arada | Modelin cevabından ve politikadan tek bir satır üretmek. Elle kontrol: laya ile tek bir gerçek çağrı. | `jev.ts` → `classifyWithJev` |

**Modül 3: Dayanıklı workflow**

| No | Başlık | Kapsam | Referans |
| --- | --- | --- | --- |
| 16 | Workflow iskeleti | `"use workflow"`, `getWritable` ile NDJSON. Önce `queued` satırları, sonunda `done` ve `close`. | `classify-transactions.ts` → `classifyTransactionsWorkflow`, `emitQueuedRows`, `emitDone`, `writeEvent` |
| 17 | Satır adımı: kurallar | `classifyRow` önce `rules` olayını yazar; kural eşleşirse terminal satırı, eşleşmezse `jev` olayını. | `classifyRow`, `classifyByRule` |
| 18 | Satır adımı: model | Sırayla `evaluated` (iz ile), `policy` ve karar olayları. Hata olursa genel bir mesajla `failed`. | `classifyRow`, `evaluateTransaction`, `decideJevAnswers` |
| 19 | Dörtlü gruplar | Satırları dilimle; her grup için `processing`, `Promise.all`, `completed`. | `classifyTransactionsWorkflow` döngüsü (yaklaşık 149–160) |
| 20 | Başarısız bitiş | `done failed` yazıldıktan sonra `FatalError` fırlatılır. Retry ve hız sınırı sadece README ve `check.md` konusu olur (6. bölüm). | `classifyTransactionsWorkflow` (yaklaşık 166) |

**Modül 4: Tarayıcıya canlı akış**

| No | Başlık | Kapsam | Referans |
| --- | --- | --- | --- |
| 21 | Başlatma rotası | Zod doğrulamasından sonra `start()`. Başarıda 202 `{runId}`, hatalı girdide 400, `start` patlarsa 503. `withWorkflow` bağlanır. | `app/api/runs/route.ts` → `POST`; `next.config.ts` |
| 22 | Akış rotası | `runId` ve `startIndex` doğrulaması. Run yoksa (`exists` false) 404. `getReadable({startIndex})` NDJSON olarak döner. `vercel.json`. | `app/api/runs/[runId]/stream/route.ts` → `GET` |
| 23 | NDJSON okuyucu | Chunk'ları satırlara böl. Sonda decoder'ı flush et, reader'ı bırak. | `run-stream.ts` → `readRunEvents` |
| 24 | Olay doğrulama | `row`, `batch` ve `done` olayları için koruma kontrolleri; 64 KB olay sınırı. | `run-stream.ts` → `parseRunEvent` |
| 25 | Yeniden bağlanma | `nextIndex`'ten devam, en fazla 3 deneme, artan bekleme. İptalde dur; `RunStreamFatalError`'da yeniden deneme. | `run-stream.ts` → `watchRun` |
| 26 | İlerleme modeli | Başlangıç ilerlemesi ve 4'lük gruplar; terminal durum; özet. | `run-progress.ts` → `createRunProgress`, `isTerminalStatus`, `summarizeRows` |
| 27 | Reducer | Grup korumaları, monoton `statusOrder`, terminal koruması, geçmiş ve değişmezlik. | `run-progress.ts` → `applyRunEvent` |
| 28 | Arayüze bağlamak | POST, sonra `watchRun` ve `setState(applyRunEvent)`. 4xx'te `RunStreamFatalError`. Durum rozeti. | `transactions-playground.tsx` → `startRun`, `TransactionStatus`; `row-steps.tsx` → `rowStatusLabel` |

**Modül 5: Sertleştirme**

| No | Başlık | Kapsam | Referans |
| --- | --- | --- | --- |
| 29 | Paylaşılan anahtar kapısı | Token tanımlı değilse 503, Bearer yanlışsa 401 ve `WWW-Authenticate`. SHA-256 ve `timingSafeEqual`. | `lib/classification/auth.ts` → `authorizeDemoRequest` |
| 30 | Yerel geliştirme istisnası | Loopback URL ve Host, aynı port, Origin ve `sec-fetch-site` kontrolü. Sadece development modunda. | `isLocalDemoRequest` |
| 31 | Gövde sınırı | Önce `content-length`'e bak, sonra akışı byte byte say. 64 KB aşılırsa reader'ı iptal et. Sonuç **400** (referansla aynı). | `app/api/runs/route.ts` → `readBody` |
| 32 | Kapıyı bağla ve deploy et | Kapı iki rotada da ilk iş olur. `no-store`, `maxDuration`, `.env.local.example`, istemcinin Bearer başlığı. Deploy `check.md` ile yapılır. | iki run rotası, `vercel.json`, `next.config.ts` |

**Modül 6: EVE agent**

| No | Başlık | Kapsam | Referans |
| --- | --- | --- | --- |
| 33 | Agent iskeleti | `defineAgent` sabit `"convaiinnovations/laya"` modeliyle; `instructions.md`; `withEve` ile `withWorkflow` bileşimi. | `agent/agent.ts`, `agent/instructions.md`, `next.config.ts` |
| 34 | Yerleşik araçları kapat | Her biri için `disableTool()`: bash, read_file, write_file, web_fetch, web_search, todo, agent, ask_question, load_skill, task_cancel, task_update. | `agent/tools/bash.ts` ve diğerleri |
| 35 | Konuşma durumu ve ilk araçlar | `defineState` ile tercih; kaydet, oku ve unut araçları. | `agent/lib/preference.ts`, `agent/tools/*_preference.ts` |
| 36 | Dinamik talimat ve kanal | Her turda zaman ve tercih eklenir. `eveChannel` şimdilik `localDev()` ile; route filtresi. | `agent/instructions/context.ts`, `agent/channels/eve.ts` → `createAssistantChannel` |
| 37 | Sohbet arayüzü | `useEveAgent` ile send, status, messages ve respond. Henüz giriş kapısı yok. | `components/assistant/assistant-chat.tsx` → `AssistantChat`, `recoverUnacceptedDraft`; `app/assistant/page.tsx` |

**Modül 7: Google girişi**

| No | Başlık | Kapsam | Referans |
| --- | --- | --- | --- |
| 38 | Aktör | Zod ile `google:<sub>` id'si, `email_verified` ve isteğe bağlı alan adı kontrolü. | `lib/auth/actor.ts` → `parseAssistantActor`, `actorFromGoogleProfile` |
| 39 | Auth.js ayarı | Google sağlayıcısı, `hd`, 8 saatlik JWT, `signIn`/`jwt`/`session` callback'leri. Rota ayar eksikse 503 döner. | `auth.ts` → `assistantAuthConfig`; `app/api/auth/[...nextauth]/route.ts` |
| 40 | İstek doğrulama | Cookie'den aktöre, yoksa 401. Aynı köken kontrolü. | `lib/auth/request.ts` → `readAssistantSession`, `assistantBrowserOriginAllowed`, `requireAssistantActor` |
| 41 | Sayfa kapısı | `await auth()`, `signIn` server action'ı, `SessionProvider`. | `app/assistant/page.tsx`, `components/assistant/assistant-login.tsx`, `assistant-session-boundary.tsx` |
| 42 | Kanal kimliği ve araç bekçisi | `localDev()` yerine cookie'den principal üreten bir AuthFn. Her araçta `current === initiator` kontrolü. | `agent/lib/auth.ts` → `assistantGoogleAuth` (sadeleştirilmiş), `assistantActorPrincipal`, `requireAssistantContextActor` |

**Modül 8: Onaylı görevler**

| No | Başlık | Kapsam | Referans |
| --- | --- | --- | --- |
| 43 | Görev tipleri ve şema | Sadece rehearsal modu; `syntheticMeeting`. | `lib/assistant/types.ts`; `task-policy.ts` → `assistantTaskSchema`, `syntheticMeeting` |
| 44 | Görev workflow'u | `emit` ve `readMeeting` (rehearsal) adımları. Sahip yoksa `FatalError`. | `workflows/assistant-task.ts` → `assistantTaskWorkflow`, `emit`, `readMeeting` |
| 45 | Onay kancası | `createHook` token'ı sahip ve görev başına. Checkpoint'e bağlı approve ve deny. `getConflict`. | `workflows/assistant-task.ts` (yaklaşık 1008–1045) |
| 46 | Görev projeksiyonu | Olaylardan durum, izin verilen eylemler ve checkpoint. | `task-policy.ts` → `projectAssistantTask`, `allowedTaskActions` |
| 47 | Sahiplik | SHA-256 sahip attribute'u; filtrelenmiş liste, tarama eksik kalırsa 503. | `lib/assistant/ownership.ts` |
| 48 | Görev servisi | Oluştur, getir, kontrol et (`start` ile attributes, `resumeHook`). | `lib/assistant/tasks.ts` → `createAssistantTask`, `getAssistantTask`, `controlAssistantTask` |
| 49 | Görev API'si | Rotalar; 8 KB gövde sınırı ve 413; approve tarayıcı cookie'si ister; NDJSON akışı. | `app/api/assistant/tasks/**`, `lib/assistant/task-http.ts` |
| 50 | Köprü ve görev araçları | İmzalı servis token'ı, yolu kilitli fetch; `start_task`, `list_tasks`, `inspect_task` ve approve içermeyen `control_task`. | `agent/lib/task-backend.ts`, `lib/auth/request.ts` → `signAssistantServiceToken`, `agent/tools/{start_task,list_tasks,inspect_task,control_task}.ts` |
| 51 | Gelen kutusu | Görev listesi, olay listesi, onayla ve reddet. | `components/assistant/assistant-workspace.tsx` (inbox sekmesi), `task-detail.tsx`, `lib/assistant/client.ts` |

**Modül 9 (52+, isteğe bağlı):**

1. Takvim bağlantısı ve okuma.
2. Takvim etkinliği önerisi ve onaylı yazma.
3. Takvim izleme (`calendar-callouts.ts` saf, `sleep(Date)`).
4. Bulut tarayıcı.
5. İzleme döngüsü: `Promise.race(hook, sleep("15m"))`, yaklaşık 945–1140. satırlar. Bu bir ücret değil zorluk konusu; istenirse Modül 8'e de eklenebilir.

## 4. Bağımlılık sırası

**Dosya grafiği** (ok, "buna dayanır" demek):

- `lib/transactions/types.ts` → `lib/classification/models.ts` (tip import'u, döngüsel ama sadece tip)
- `lib/transactions/csv.ts`, `mock.ts` → `types.ts`
- `lib/classification/input.ts` → `models.ts`, `types.ts`, zod
- `lib/classification/rules.ts` → `input.ts` (`queuedRow`)
- `lib/classification/questions.ts` → `types.ts`
- `lib/classification/jev.ts` → `input.ts`, `models.ts`, `questions.ts`, `types.ts`, ai
- `lib/classification/auth.ts` → yalnızca `node:crypto`
- `workflows/classify-transactions.ts` → `jev.ts`, `models.ts`, `input.ts`, `rules.ts`, `types.ts`, workflow
- `app/api/runs/route.ts` → `auth.ts`, `input.ts`, workflow dosyası, `workflow/api`
- `app/api/runs/[runId]/stream/route.ts` → `auth.ts`, `workflow/api`; workflow dosyasına **dayanmaz**
- `components/transactions/run-stream.ts` ve `run-progress.ts` → yalnızca `types.ts`
- `row-steps.tsx` → `run-progress.ts`; `execution-status.ts` → `row-steps.tsx`
- `transactions-playground.tsx` → hepsi
- `next.config.ts` → `lib/workflow/local-data.ts`, `workflow/next`, `eve/next`
- `lib/auth/actor.ts` → zod; `lib/auth/request.ts` → `actor.ts`, `next-auth/jwt`; `auth.ts` → `actor.ts`, next-auth
- `agent/lib/auth.ts` → `lib/auth/{actor,request}.ts`
- `agent/channels/eve.ts` → `agent/lib/auth.ts`
- `agent/tools/*` → `agent/lib/auth.ts` (`requireAssistantContextActor`)
- `lib/assistant/task-policy.ts` → `types.ts`; `workflows/assistant-task.ts` → `task-policy.ts`, `types.ts`, workflow
- `lib/assistant/ownership.ts` → `workflow/runtime`
- `lib/assistant/tasks.ts` → workflow dosyası, `ownership.ts`, `task-policy.ts`, `workflow/api`
- `app/api/assistant/tasks/**` → `tasks.ts`, `task-http.ts`, `lib/auth/request.ts`
- `agent/lib/task-backend.ts` → `lib/auth/request.ts` (`signAssistantServiceToken`); görev araçları → `task-backend.ts`

**Aşama önkoşulları:**

- **09–15** için 07 ve 08 gerekir: `queuedRow` ve `runInputSchema`. 10, 09'a dayanır (`DecisionModelId` tipi). 11 → 12 → 13 sırayla ilerler, 14 ise 09 ve 10'a dayanır. 15 için 13 ve 14 gerekir.
- **16–20** için 07 (kurallar) ve 13–14 (politika ve model) gerekir. 16 → 17 → 18 → 19 → 20 sırayla ilerler.
- **21** 16'ya dayanır, çünkü `start` workflow'u alır. **22** sadece `workflow/api`'ye dayanır, ama anlamlı olması için 16 bitmiş olmalı.
- **23–27** sadece `types.ts`'teki `RunEvent`'e dayanır (16'da eklenir). 23 → 24 → 25 ve 26 → 27 sırayla ilerler, iki zincir birbirinden bağımsız. **28** için 21–27'nin hepsi gerekir.
- **29–30** bağımsızdır, istenirse Modül 3'ten önce de yazılabilir. **31–32** için 21 ve 22 gerekir.
- **33–37** için 16 gerekir, çünkü `withWorkflow` ve `withEve` birlikte bağlanır. 37 için 33–36 gerekir.
- **38–41** Modül 6'dan bağımsızdır, ama **42** için hem 36 hem 40 gerekir.
- **43–51** Modül 3 ve 7'ye dayanır. 44 → 45 → 46 sırayla ilerler. 48 için 44–47 gerekir. 49 için 40 ve 48, 50 için 42 ve 49, 51 için 49 gerekir.
- **Modül 9** için Modül 8 bitmiş olmalı.

## 5. Sürüm ve API tuzakları

Her madde eğitim verisinden farklı olan bir şeyi anlatır. Doğrulama kaynaklarının yolları `../template-next-agent/node_modules/` köküne göredir. Öğrencinin reposunda paket kurulunca aynı yollar `node_modules/` altında olur.

**Next 16.4**

Bu başlık altındaki kısa yollar `next/dist/docs/01-app/` köküne göredir.

- **Bundle'lı doküman:** dokümanlar `next/dist/docs/` altında. `next dev` AGENTS.md dosyasını yeniden yazar. Kaynak: `next/dist/server/lib/generate-agent-files.js`.
- **`middleware.ts` artık `proxy.ts`:** runtime sadece `nodejs` olabilir, `runtime` ayarı hata verir. Kaynak: `next/dist/docs/01-app/02-guides/upgrading/version-16.md:596`, `next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`, `next/dist/docs/01-app/01-getting-started/16-proxy.md`.
- **Senkron request API'leri tamamen kalktı:** `params`, `searchParams`, `cookies()` ve `headers()` Promise döner. Kaynak: `02-guides/upgrading/version-16.md:261-263`, `03-api-reference/03-file-conventions/route.md`, `03-api-reference/04-functions/{headers,cookies}.md`.
- **Route segment config:** `runtime`, `dynamic` ve `maxDuration` ayarları. Kaynak: `03-api-reference/03-file-conventions/02-route-segment-config/`.
- **Edge runtime:** referansta kullanılmıyor; her rota `runtime = "nodejs"`.

**AI SDK 7 (`ai` 7.0.105)**

- **Sınıflandırma `experimental_evaluate` ile yapılır:** `generateObject` ya da `Output` değil. Choice, score ve boolean sorular olasılıklarla döner. Slaytlardaki `experimental_decide` bu sürümde **yok**. Kaynak: `ai/docs/07-reference/01-ai-sdk-core/14-evaluate.mdx`, `ai/docs/03-ai-sdk-core/32-evaluation.mdx`, `ai/dist/index.d.ts:7606-7655`; referansta `docs/TEACHING.md:45`.
- **Cevap doğrulaması katıdır:** olasılıkların toplamı 1 olmalı ve score ağırlıklı ortalamaya eşit olmalı. Bozuk cevap `InvalidResponseDataError` fırlatır ve yeniden denenmez. Boolean cevabın değeri P(true)'dur, güven değildir. Choice olasılıkları isteğe bağlıdır, yani eksik gelebilir. Kaynak: `32-evaluation.mdx`, yaklaşık 183–262. satırlar.
- **String model id Gateway'e gider:** kod `globalThis.AI_SDK_DEFAULT_PROVIDER ?? gateway` ile çözer. Referans dokümanı ise bunun tersini söylüyor ("never implicitly falls back to Gateway", `14-evaluate.mdx:60-62`). Doğrusu kodda: `ai/dist/index.js:1134-1142`, `32-evaluation.mdx:127`.
- **Resmi test modeli:** `ai/test` altında `Experimental_EvaluationMockModelV4` var (`ai/dist/test/index.d.ts:59`, `:302`). Referans testleri bunu değil `mock.module("ai")` kullanıyor.
- **Diğer v7 değişiklikleri:** paket sadece ESM; `Output` export'u `output as Output`; `stepCountIs` artık `isStepCount`'un takma adı; `experimental_transcribe` artık `transcribe`. Kaynak: `ai/docs/08-migration-guides/23-migration-guide-7-0.mdx`.

**Workflow SDK 5.5**

- **Direktifler derleyici olmadan işlemez:** `"use workflow"` ve `"use step"` derleyici yoksa normal fonksiyon gibi çalışır, bu yüzden sadece adım çağıran bir workflow birim testinde düz fonksiyon olarak çalışır. `sleep`, hook ve retry ise runtime ister. `@workflow/vitest` **kurulu değil**. Kaynak: `workflow/docs/testing/index.mdx:15,80,85`.
- **Varsayılan adım retry'ı 3'tür:** adım fonksiyonuna `maxRetries` özelliği eklenerek değiştirilir. Kaynak: `workflow/docs/foundations/errors-and-retries.mdx:17`.
- **API'ler:**
  - `start(fn, args, options?)` ve `getRun(id)`. `getRun` senkron çalışır; `exists` ve `status` Promise döner. `getReadable({startIndex})` kaldığı yerden okur. Kaynak: `workflow/docs/api-reference/workflow-api/{start,get-run}.mdx`, `workflow/docs/foundations/streaming.mdx:87`.
  - `getWritable`: `workflow/docs/api-reference/workflow/get-writable.mdx`.
  - Hata sınıfları `FatalError` ve `RetryableError`: `@workflow/errors/dist/index.d.ts`.
- **v5 değişiklikleri:**
  - `runStep` kaldırıldı.
  - `experimental_setAttributes` kaldırıldı, yerine `setAttributes` geldi.
  - `getWorld` artık async.
  - Run başına olay sınırı var (`MAX_EVENTS_EXCEEDED`).
  - Yerel veri düzeni değişti; `lib/workflow/local-data.ts` bu yüzden var.
  - Kaynak: `workflow/docs/whats-new.mdx:129,200-210`.
- **`DurableAgent` artık deprecated:** yerine `@ai-sdk/workflow` paketindeki `WorkflowAgent` önerilir, ama ikisi de **kurulu değil**. Kaynak: `workflow/docs/api-reference/workflow-ai/durable-agent.mdx:13`.
- **Next entegrasyonu:** `withWorkflow` `"workflow/next"` paketinden gelir (`workflow/docs/api-reference/workflow-next/with-workflow.mdx`). Yerelde `WORKFLOW_LOCAL_HEADERS_TIMEOUT_MS=90000` tutulmalı (`.env.local.example:10`).
- **Akış indeksi hizası:** sunucu chunk sayar, istemci olay sayar. İkisi ancak her `write` tam bir NDJSON satırı olduğunda eşleşir. Bu bilerek öğretilmeli.

**EVE 0.47.7 (beta)**

- **Dosya sistemi bir API'dir:** her araç `agent/tools/<slug>.ts` dosyasının default export'udur ve dosya adı aracın adıdır. Yerleşik araçlar (bash, read_file, write_file, web_fetch, web_search, todo, agent, ask_question, load_skill …) **varsayılan olarak açıktır**. Aynı adlı dosyada `disableTool()` export etmek aracı kapatır, başka bir tanım yazmak onu değiştirir. Kaynak: `eve/docs/concepts/built-in-tools.md:6,108`, `eve/docs/tools/overview.mdx`.
- **Agent tanımı:** `defineAgent` `"eve"` paketinden gelir; `model` bir Gateway string'i ya da `defineDynamic` olabilir. Kaynak: `eve/docs/agent-config.md`, `eve/docs/reference/typescript-api.md`.
- **Durum ve talimat:** `defineState` `"eve/context"`, `defineInstructions` ve `defineDynamic` `"eve/instructions"` paketinden gelir. Kaynak: `eve/docs/concepts/state.md`, `eve/docs/instructions.mdx`, `eve/docs/guides/dynamic-capabilities.md`.
- **İstemci `useChat` değil:** `useEveAgent` `"eve/react"` paketinden gelir. Mesajlar `UIMessage` değil `EveMessage` tipindedir. Onay istekleri `part.toolMetadata?.eve?.inputRequest` altında, cevap `respond()` ile verilir. Kaynak: `eve/docs/guides/frontend/{overview,nextjs}.mdx`, `eve/docs/guides/client/messages.mdx`.
- **Kanal:** `eveChannel({auth})` `"eve/channels/eve"`, `localDev()` ve `vercelOidc()` `"eve/channels/auth"` paketinden gelir. Varsayılan kanal production trafiğini reddeder. Kaynak: `eve/docs/channels/eve.mdx:14,143`.
- **Route kimlik doğrulaması oturum sahipliğini zorlamaz:** bunu uygulama kendisi yazar. Kaynak: `eve/docs/guides/auth-and-route-protection.md:257-259`, `eve/docs/patterns/multi-tenant-auth.md`.
- **Araç onayı:** `once()`, `always()` ve `never()` `"eve/tools/approval"` paketinden gelir. Kaynak: `eve/docs/tools/human-in-the-loop.md`.
- **EVE oturumları ayrı World'deki Workflow run'larıdır:** araçlar Next'teki workflow'ları `start()` ile başlatamaz, HTTP köprüsü gerekir. Kaynak: `eve/docs/concepts/execution-model-and-durability.mdx`; referansta `docs/ARCHITECTURE.md` "Assistant path".
- **Next entegrasyonu:** `withEve` `"eve/next"` paketinden gelir ve `next dev` `eve dev`'i de başlatır. Kaynak: `eve/docs/guides/frontend/nextjs.mdx`.
- **Test modeli:** `mockModel` `"eve/evals"` paketinden gelir (`eve/docs/evals/overview.mdx:63`). Referans testleri EVE'yi hiç başlatmıyor; bağımlılık enjeksiyonu kullanıyor.

**next-auth 5.0.0-beta.32**

- `NextAuth(config)` `{handlers, auth, signIn, signOut}` döner. Ayar fonksiyon olarak verilebilir, böylece tembel yüklenir.
- Ortam değişkenleri `AUTH_*` önekiyle otomatik okunur. Kaynak: `next-auth/lib/env.js`.
- Ayrı bir düzyazı doküman yok. Kaynaklar: `next-auth/README.md`, `next-auth/src/{index,jwt,next}.ts`, `next-auth/providers/google.d.ts`.
- Testlerde oturum cookie'si `next-auth/jwt` paketindeki `encode` ile sahte olarak üretilir; salt `"authjs.session-token"`.

**AI Gateway (Hobby planı)**

- **Model:** sadece `convaiinnovations/laya` çalışıyor ve dakikada en fazla 5 istek kabul ediliyor. Referansın varsayılan sınıflandırma modeli `typesafe-ai/jev`; asistan modelleri `openai/gpt-6.1-*`, `anthropic/claude-sonnet-5.5` ve `google/gemini-3.8-flash`. Bunların hiçbiri Hobby'de çalışmaz. Kaynak: referansta `lib/classification/models.ts`, `lib/assistant/models.ts`.
- **laya'nın `zeroDataRetention` değeri `false`:** referans politikasında bu, `syntheticData: true` gönderilmezse hem şemanın (`runOptionsSchema`) hem `evaluateTransaction`'ın isteği reddetmesi demek. Kursun verisi kurgusal olduğu için arayüz `syntheticData: true` göndermeli.
- **İstek bütçesi:**
  - Bir grup 4 paralel `evaluate` çağrısı yapar. `maxRetries: 1` ile bu en fazla 8 istek demek.
  - Elle denemede modele en fazla 4 satır gitsin; geri kalanı kurala takılan satırlar olsun.
  - EVE'de araç kullanan bir tur en az 2 istektir, yani dakikada yaklaşık 2 sohbet turu yapılabilir.
- **Kimlik:** `AI_GATEWAY_API_KEY` ya da Vercel OIDC (`.env.local.example:6`). Kaynak: `@ai-sdk/gateway/docs/00-ai-gateway.mdx`; `@ai-sdk/gateway/dist/index.d.ts:986` (`evaluationModel`).

**Bun ve testler**

- `mock.module` kurulu olmayan bir paketi de taklit edebilir (2026-12-05'te denendi). Yani `ai`, `workflow` ya da `eve` kurulmadan da test yazılabilir.
- Ama runner önce `tsc` çalıştırır. Test dosyası kurulu olmayan bir paketten tip import ederse tip kontrolü kırılır. Ya tip import etme ya da paketi önce `/altyapi` ile kur.
- `mock.module` her zaman taklit edilen modülü kullanan kodun **dinamik** import'undan (`load()`) önce çağrılmalı.
- Aynı süreçteki `mock.module` çağrıları birbirini etkiler. Referans bu yüzden env'e ya da modüle dokunan testleri `Bun.spawnSync([process.execPath, "-e", source])` ile ayrı süreçte çalıştırıyor. Örnek: `tests/backend/assistant-login.test.ts`, `assistant-boundaries.test.ts`, `workflow-local-data.test.ts:120-218`.
- Runner aşama klasörlerini `^\d{2}-` ile buluyor (`course/run.ts:28`). Numaralar en fazla 99 olabilir.

## 6. Sadeleştirilecek ya da atlanacak kısımlar

### "Referansta yeşil" kuralının sonuçları

Kursun her testi referansta da geçmeli (CLAUDE.md). Bu yüzden:

- **Sadece referansın export ettiklerini test et.** `hasClearLead`, `directionFits`, `categoryFits`, `readConfidence`, `writeEvent`, `parseRunEvent`, `normalizeDate`, `parseMoney` export edilmiyor. Bunlar export edilen fonksiyon üzerinden test edilir: `decideJevAnswers`, `evaluateTransaction`, `classifyTransactionsWorkflow`, `readRunEvents`, `parseTransactionCsv`.
- **Referansın yapmadığını test etme.** Bunlar ancak README ya da `check.md` konusu olabilir:
  - Retry, `RetryableError` ya da gruplar arası `sleep`: referansta yok.
  - Büyük gövdeye 413: referans `/api/runs`'ta **400** dönüyor.
  - Varsayılan modelin laya olması: referansta varsayılan jev. Testler varsayılan model id'sini doğrulamasın, laya'yı açıkça ve `syntheticData: true` ile geçsin.
- **Kurstaki rota testlerinde hep `DEMO_ACCESS_TOKEN` ve Bearer kullan.** Referans rotası (Modül 5 kapısı) bunlar olmadan 503 ya da 401 döner. Öğrencinin kapısız rotası başlığı yok sayar, test iki tarafta da yeşil kalır. Örnek: `tests/backend/workflow-world.test.ts`.
- **Kursun `ClassificationRow` tipi referanstakinin alt kümesi** (Aşama 07). Modül 2 bu tipe isteğe bağlı `trace`, `modelId` ve `rulesApplied` alanlarını ekler.

### Atlanacak ya da sadeleştirilecek kısımlar

**Öğretme modu ve görselleştirme:**
- Dosyalar:
  - `components/transactions/decision-inspector.tsx` (785 satır)
  - `step-presentation.ts`
  - `components/ai-elements/{canvas,node,edge}.tsx`
  - `@xyflow/react`
- Neden: aynı olay geçmişinin sunumu. Sıralı bir durum listesi akışı aynı iyi öğretir.

**Model karşılaştırma ve deneyler:**
- Dosyalar:
  - playground'daki `Experiment[]` ve 20 deneme limiti
  - `compare` görünümü
  - `lab-controls.tsx`
  - `model-profile.tsx`
  - `lib/classification/model-facts.ts`
  - `app/api/models/route.ts`
  - `tests/backend/model-facts.test.ts`
- Neden: Hobby planda tek model çalışıyor. Fiyat ve bağlam bilgisi kursun konusu değil.

**Allowlist'te 5 model:**
- Öneri: laya'yı (ve istenirse jev'i) tut.
- Neden: "istemciye güvenme" fikri iki kayıtla da öğretilir.

**`evidence` (score) ve `ownAccount` (boolean) soruları:**
- Öneri: tip ve şekil öğretimi için dursun, ama politikayı etkilemiyorlar.
- Neden: referans testleri (`workflow-batches.test.ts`) dört soru anahtarının sırasını doğruluyor. Modül 3 testi referansta yeşil kalacaksa dört soru da kalmalı.

**`DecisionTrace` ayrıntıları:**
- Alanlar: `nativeConfidence`, zamanlamalar, `usage`.
- Öneri: tipte isteğe bağlı kalsın, görevde zorunlu olmasın.

**`?view=` gezinmesi:**
- Dosyalar: `lib/transactions/views.ts`, `components/transactions/navigation.ts`, `components/app-shell.tsx` kenar çubuğu.
- Neden: sadece yönlendirme deneyimi; tek sayfa yeter.

**`lib/workflow/local-data.ts` ve `WORKFLOW_TARGET_WORLD` ayarı:**
- Neden: v4 → v5 geçişi ve EVE ile birlikte çalışma içindir. Kurs düz `withWorkflow(nextConfig)` kullanabilir.
- EVE gelince (Aşama 33) `withEve` ile bileşim eklenir.

**Kullanılmayan kod:**
- `BatchProgressCards` (`batch-progress.tsx`), `RowSteps` (`row-steps.tsx`), `classifyWithJev`, `CLASSIFIER_MODEL`.
- Öneri: `BatchProgressCards` ve `RowSteps` Aşama 28'in basit arayüzü olarak kullanılabilir.

**Supabase:**
- Dosyalar: `lib/supabase/*`, `supabase/`, `docs/SUPABASE.md`.
- Neden: hiçbir akış import etmiyor ("optional, unused").
- Öneri: atla.

**Asistan demo araçları:**
- Kısımlar:
  - "Always-on story": `lib/assistant/always-on-story.ts`, `components/assistant/always-on-story.tsx`
  - rehearsal demosu: `lib/assistant/demonstration.ts`, workflow'daki `demoMode` dalı (yaklaşık 280–620. satırlar), `docs/ASSISTANT-DEMONSTRATION-TESTING.md`
  - restart: `restart*.ts`, `[runId]/restart` rotası
  - görselleştirme: `stage-map`, `flow-presentation`, `run-transport`, `run-viewer`, `workflow-timeline`
- Neden: sunum ve senaryo için yazılmış; yaklaşık 4 bin satır. Sadece `syntheticMeeting` ve rehearsal modu çevrimdışı veri kaynağı olarak kalsın.

**İki tercih sistemi:**
- `lib/assistant/preferences.ts` ve `app/api/assistant/preferences/route.ts`, tercihi bir workflow run'ı olarak saklıyor.
- Öneri: sadece EVE `defineState` tercihini tut.

**Asistan model seçici:**
- Kısımlar: `lib/assistant/models.ts`, cookie, `defineDynamic` model.
- Öneri: sabit `"convaiinnovations/laya"` kullan.

**Ağır EVE sertleştirmesi:**
- Kısımlar:
  - `proxy.ts` köken kanıtı (`signAssistantProxyProof`)
  - oturum sahibini `@workflow/core` iç API'leriyle çözme (`readAssistantSessionOwner`)
- Öneri: araç seviyesindeki `current === initiator` bekçisini öğret, açığı README'de belirt. İstenirse Modül 9'da ayrı bir aşama olabilir.

**Takvim ve bulut tarayıcı:**
- Neden: ücretli ya da harici servis gerekiyor. Modül 9.
- Ek risk: tarayıcı aracı görüntü işleyebilen bir model ister; laya'nın bunu destekleyip desteklemediği bilinmiyor.

## 7. Mock haritası

Testler tamamen çevrimdışı. Gerçek Gateway çağrısı sadece `check.md`'de, elle ve laya ile yapılır.

| Modül | Taklit edilecek | Referanstaki örnek |
| --- | --- | --- |
| 1 | hiçbir şey (saf) | `tests/lib/transactions/csv.test.ts` |
| 2 | `"ai"`: `experimental_evaluate` çağrıları kaydeder ve istenirse fırlatır. Seçenek: `ai/test` `Experimental_EvaluationMockModelV4`, ama `evaluateTransaction` model instance almadığı için referansta kullanılamaz. Politika aşamaları (11–13) saftır. | `tests/backend/workflow-batches.test.ts:129`; `tests/backend/classification.test.ts` (saf `decideJevAnswers`) |
| 3 | `"workflow"`: `FatalError`, `getWorkflowMetadata`, olayları diziye toplayan `getWritable`. Ayrıca `"ai"`. | `tests/backend/workflow-batches.test.ts:8`, sonra `:22` dinamik import |
| 4 (rotalar) | `"workflow/api"`: sahte `start` ve `getRun`. `"workflow/runtime"`: dokunulursa fırlatan `getWorld`. | `tests/backend/workflow-world.test.ts:7,13`, rotalar `:37-38` |
| 4 (istemci) | hiçbir şey; sahte `ReadableStream` ve `getStream` closure'ı | `tests/components/transactions/run-stream.test.ts` (`chunkedStream`), `run-progress.test.ts` |
| 4 (UI) | `"next/navigation"`, sadece playground render edilecekse | `tests/components/transactions/lab-views.test.tsx:9`; `transaction-status.test.tsx` (mock yok, `renderToStaticMarkup`) |
| 5 | hiçbir şey; env nesnesi enjekte edilir. Rota için `"workflow/api"`. | `tests/backend/classification.test.ts:87-198`; `workflow-world.test.ts` |
| 6 | `"eve/next"` ve `"workflow/next"`, `next.config.ts` testi için, alt süreçte. EVE runtime'ı başlatılmaz; araç şemaları ve `disableTool()` default export'u doğrudan import edilir. | `tests/backend/workflow-local-data.test.ts:132,135`; `tests/backend/assistant-agent.test.ts` |
| 7 | mock yok. Gerçek `next-auth/jwt` `encode` ve sahte `AUTH_SECRET` ile cookie üretilir, alt süreçte çalışır. | `tests/backend/assistant-login.test.ts`; `assistant-agent-auth.test.ts` (`assistantGoogleAuth({session, owner, proxyOrigin})` enjeksiyonu) |
| 8 | `"workflow"`: sahte `createHook`, NDJSON toplayan `getWritable`, hiç bitmeyen `sleep`, `getStepMetadata`. `"workflow/api"` ve `"workflow/runtime"`: bellek içi World (`runs.get` ve `runs.list` attribute'larıyla). `"ai"` (`generateText`), sadece takvim modunda. | `tests/backend/assistant-tasks.test.ts:84,104,107,162`; `assistant-calendar-actions.test.ts:29,58,59`; `tests/fixtures/assistant-isolation.ts:39,77`; `assistant-boundaries.test.ts:68,102,109` |
| 9 | `"@vercel/sandbox"`; takvim için `./lib/assistant/calendar.ts` modülü ya da `createCalendarClient` deps enjeksiyonu; `@vercel/connect` hata sınıfları gerçek | `tests/backend/assistant-browser.test.ts:37`; `assistant-calendar.test.ts`; `assistant-calendar-auth.test.ts:9` |

**Referansta hiç taklit edilmeyenler:** `"eve"`, `"next-auth"`, `"@/auth"`, `"@vercel/connect"`, `"@ai-sdk/gateway"`. Bunlar bağımlılık enjeksiyonu ya da gerçek, çevrimdışı çalışan fonksiyonlarla test ediliyor.

**Kursa uyarlarken:**

- **Alt süreçteki mock yolları.** Alt süreç kaynağında modül yolları cwd'ye göre yazılıyor (`"./lib/assistant/calendar.ts"`). Kurs testleri iki repoda da çalışacağı için cwd'ye göre yol, iki repoda da aynı yere düşer. `load()` aynı varsayımı yapıyor.
- **`@/` alias'ı.** `mock.module("@/lib/...")` tsconfig path'ine bağlıdır. İki repoda da `@/*` → `./*` (2026-12-05'te doğrulandı).
