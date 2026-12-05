import { describe, expect, test } from "bun:test";
import { load } from "../../lib/solution";

const { mockTransactions } = await load("lib/transactions/mock.ts");

type Row = {
  id: unknown;
  date: unknown;
  description: unknown;
  amountMinor: unknown;
  currency: unknown;
};
const rows = (Array.isArray(mockTransactions) ? mockTransactions : []) as Row[];

function isRealDate(value: unknown): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

describe("Aşama 01: örnek satırlar", () => {
  test("mockTransactions en az 5 satırlık bir dizi", () => {
    expect(Array.isArray(mockTransactions)).toBe(true);
    expect(rows.length).toBeGreaterThanOrEqual(5);
  });

  test("id'ler boş değil ve benzersiz", () => {
    const ids = rows.map((row) => row.id);
    expect(ids.filter((id) => typeof id !== "string" || id.length === 0)).toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("tarihler YYYY-MM-DD ve gerçek bir gün (hatalı satırların id'leri)", () => {
    expect(rows.filter((row) => !isRealDate(row.date)).map((row) => row.id)).toEqual([]);
  });

  test("amountMinor sıfır olmayan güvenli tamsayı, yani kuruş (hatalı satırlar)", () => {
    const bad = rows.filter(
      (row) => !Number.isSafeInteger(row.amountMinor) || row.amountMinor === 0,
    );
    expect(bad.map((row) => `${row.id}: ${row.amountMinor}`)).toEqual([]);
  });

  test("currency CAD ya da USD, description 1-200 karakter (hatalı satırlar)", () => {
    const bad = rows.filter(
      (row) =>
        (row.currency !== "CAD" && row.currency !== "USD") ||
        typeof row.description !== "string" ||
        row.description.length < 1 ||
        row.description.length > 200,
    );
    expect(bad.map((row) => row.id)).toEqual([]);
  });

  test("hem para çıkışı (eksi) hem para girişi (artı) var", () => {
    expect(rows.some((row) => (row.amountMinor as number) < 0)).toBe(true);
    expect(rows.some((row) => (row.amountMinor as number) > 0)).toBe(true);
  });

  test('"Transfer between our own accounts" satırı var ve tutarı eksi', () => {
    const transfer = rows.find(
      (row) => row.description === "Transfer between our own accounts",
    );
    expect(transfer).toBeDefined();
    expect(transfer!.amountMinor as number).toBeLessThan(0);
  });
});
