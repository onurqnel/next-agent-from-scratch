import { describe, expect, test } from "bun:test";
import { load } from "../../lib/solution";

const { parseTransactionCsv: parse, CsvImportError } = await load(
  "lib/transactions/csv.ts",
);

const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
const amountOf = (text: string) =>
  parse(`Date,Description,Amount\n2026-09-01,Test,${quote(text)}`)[0].amountMinor;

function errorOf(content: string): Error {
  try {
    parse(content);
  } catch (error) {
    return error as Error;
  }
  throw new Error("parseTransactionCsv hata fırlatmalıydı ama fırlatmadı.");
}

describe("Aşama 04: parayı kuruşa çevirmek", () => {
  test.each([
    ["12.5", 1250],
    ["12.50", 1250],
    ["-12.50", -1250],
    ["+12.50", 1250],
    ["$12.50", 1250],
    ["-$12.50", -1250],
    ["(12.50)", -1250],
    ["($12.50)", -1250],
    ["1,234.56", 123456],
    ["-1,234,567.89", -123456789],
    ["1234", 123400],
    ["0.07", 7],
    ["4.35", 435],
    ["1.15", 115],
    [" -8.20 ", -820],
    // Güvenli sınıra yakın: Math.round(Number(text) * 100) burada 1 kuruş fazla verir.
    ["90000000000000.01", 9000000000000001],
  ])("kabul: %p → %p kuruş", (input, expected) => {
    const value = amountOf(input);
    expect(value).toBe(expected);
    expect(Number.isSafeInteger(value)).toBe(true);
  });

  test.each([
    "12.345",
    "1,23.45",
    "12,50",
    "(12.50",
    "12.50)",
    "(-12.50)",
    "abc",
    "--12",
    "1.2.3",
    "",
    "0",
    "0.00",
    "-0.00",
    "99999999999999999.99",
  ])("red: %p → CsvImportError", (input) => {
    expect(() => amountOf(input)).toThrow(CsvImportError);
  });

  test("hata mesajı bozuk satırın numarasını içerir", () => {
    const error = errorOf("Date,Description,Amount\n2026-09-01,A,-1.00\n2026-09-02,B,12.345");
    expect(error).toBeInstanceOf(CsvImportError);
    expect(error.message).toMatch(/\b3\b/);
  });
});
