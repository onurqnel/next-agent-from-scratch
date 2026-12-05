// Aşama 01: Bir banka işlemini tarif eden tip.

export interface TransactionInput {
  // TODO: Alanları ekle:
  //   - id          → string
  //   - date        → string, "YYYY-MM-DD" (neden Date değil? README İpucu 1)
  //   - description → string
  //   - amountMinor → kuruş cinsinden tamsayı; eksi = para çıktı, artı = para girdi
  //   - currency    → sadece "CAD" ya da "USD" olabilir (string değil, daha dar bir tip)
}
