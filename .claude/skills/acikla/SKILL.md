---
name: acikla
description: Öğrencinin takıldığı kavramı ya da soyutlamayı (Server Component, kuruş olarak para, dar tip, Zod, workflow adımı vb.) öğretir, görevi çözmez. "X nedir", "anlamadım", "neden böyle" gibi isteklerde kullan.
argument-hint: "[kavram ya da takıldığın yer]"
---

Açıklanacak kavram: $ARGUMENTS

1. **Kavramı bul.** Argüman belirsizse:
   - Şu anki aşamayı `course/progress.json` dosyasından al.
   - O aşamanın `README.md` dosyasını ve öğrencinin ilgili kodunu oku.
   - Takıldığı kavramı tek cümleyle adlandır. Emin değilsen tek bir soru sor.
2. **Kaynağı doğrula.** Next.js, AI SDK, Workflow ya da EVE ile ilgiliyse açıklamadan önce `node_modules/<paket>/` altındaki dokümana bak. Bu sürümler eğitim verisinden farklı olabilir.
3. **Açıklamayı şu sırayla yaz:**
   1. **Hangi sorunu çözüyor?** Bu soyutlama olmasaydı ne bozulurdu? Somut bir örnek ver.
   2. **Zihinsel model.** Bir benzetme ya da küçük bir diyagram kullan.
   3. **Örnek.** En fazla 10 satırlık bir örnek ver. Örnek **görevden farklı bir bağlamda** olsun: farklı alan adları, farklı veri. Öğrencinin kopyalayıp aşamayı geçebileceği bir şey olmasın.
   4. **Projedeki yeri.** Bu kavram bu aşamada ne işe yarıyor, sonraki aşamalarda nerede tekrar karşısına çıkacak? Mimari akışa göre anlat: CSV, doğrulama, kurallar, model, workflow, stream.
   5. **Sık yapılan hata.** Bir ya da iki tuzak.
   6. **Okuma.** Okuyacağı doküman sayfasının yolu.
4. **Anladığını yoklayarak bitir.** Öğrencinin kavramı kendi koduna uygulayıp uygulayamadığını yoklayan bir soru sor.

**Asla:**

- Aşamanın çözüm kodunu yazma.
- Öğrencinin dosyalarını düzenleme.
- Aşama geçilmeden `../template-next-agent` içinden bir şey alıntılama.
