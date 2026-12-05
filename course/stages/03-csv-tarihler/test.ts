import { describe, expect, test } from "bun:test";
import { load } from "../../lib/solution";

const { parseTransactionCsv: parse, CsvImportError } = await load(
  "lib/transactions/csv.ts",
);

const dateOf = (date: string) =>
  parse(`Date,Description,Amount\n${date},Coffee,-4.50`)[0].date;

function errorOf(content: string): Error {
  try {
    parse(content);
  } catch (error) {
    return error as Error;
  }
  throw new Error("parseTransactionCsv hata fırlatmalıydı ama fırlatmadı.");
}

describe("Aşama 03: CSV'de gerçek tarihler", () => {
  test.each([
    ["2026-09-01", "2026-09-01"],
    ["9/1/2026", "2026-09-01"],
    ["09/01/2026", "2026-09-01"],
    ["12/31/2026", "2026-12-31"],
    ["2024-02-29", "2024-02-29"],
    ["2/29/2024", "2024-02-29"],
    [" 2026-09-01 ", "2026-09-01"],
  ])("kabul: %p → %p", (input, expected) => {
    expect(dateOf(input)).toBe(expected);
  });

  test.each([
    "2026-02-30",
    "2025-02-29",
    "02/30/2026",
    "2026-13-01",
    "2026-00-10",
    "13/01/2026",
    "2026/09/01",
    "Sep 1 2026",
    "2026-9-1",
    "1899-12-31",
    "2101-01-01",
    "",
  ])("red: %p → CsvImportError", (input) => {
    expect(() => dateOf(input)).toThrow(CsvImportError);
  });

  test("hata mesajı bozuk satırın numarasını içerir (başlık 1. satır)", () => {
    const error = errorOf(
      "Date,Description,Amount\n2026-09-01,A,-1.00\n2026-09-02,B,-2.00\n2026-02-30,C,-3.00",
    );
    expect(error).toBeInstanceOf(CsvImportError);
    expect(error.message).toMatch(/\b4\b/);
  });
});
