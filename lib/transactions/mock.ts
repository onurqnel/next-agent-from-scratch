// Aşama 01: Sayfada ve testlerde kullanılacak kurgusal örnek satırlar.

import type { TransactionInput } from "./types";

export const mockTransactions: TransactionInput[] = [
  // TODO: Satırları ekle.
  //   - En az 5 satır, hepsi kurgusal.
  //   - id'ler boş olmasın ve birbirinden farklı olsun.
  //   - date gerçek bir takvim günü olsun ("2025-02-30" geçmez).
  //   - amountMinor sıfır olmayan bir tamsayı olsun: 48.65 değil, 4865.
  //   - Hem eksi (para çıkışı) hem artı (para girişi) satırlar bulunsun.
  //   - Bir satırın description'ı tam olarak "Transfer between our own accounts"
  //     olsun ve tutarı eksi olsun. Aşama 07 bu satıra bakacak.
];
