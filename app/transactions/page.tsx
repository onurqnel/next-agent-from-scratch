// Aşama 01: /transactions sayfası. Sunucu bileşeni olduğu için "use client" yok.
// Altyapı hazır. Senin işin TODO(sen) yazan yerler.

import { mockTransactions } from "@/lib/transactions/mock";
import type { TransactionInput } from "@/lib/transactions/types";

function formatAmount(row: TransactionInput): string {
  // TODO(sen): Kuruşu dolar olarak biçimlendir (-4865 → "-$48.65").
  //   100'e bölmeyi sadece burada, gösterirken yap (README İpucu 2 ve 3).
  return String(row.amountMinor);
}

function amountClass(row: TransactionInput): string {
  // TODO(sen): Para çıkışı ve girişi için farklı bir renk sınıfı döndür.
  //   Örnek sınıflar: "text-red-600" ve "text-emerald-700".
  void row;
  return "";
}

export default function TransactionsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">İşlemler</h1>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-zinc-500">
            <th className="py-2 font-medium">Tarih</th>
            <th className="py-2 font-medium">Açıklama</th>
            <th className="py-2 text-right font-medium">Tutar</th>
          </tr>
        </thead>
        <tbody>
          {mockTransactions.map((row) => (
            // TODO(sen): React her satırı tanımak için benzersiz bir `key` ister.
            //   Hangi alan buna uygun?
            <tr key={undefined} className="border-b last:border-0">
              <td className="py-2 tabular-nums">{row.date}</td>
              <td className="py-2">{row.description}</td>
              <td className={`py-2 text-right tabular-nums ${amountClass(row)}`}>
                {formatAmount(row)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
