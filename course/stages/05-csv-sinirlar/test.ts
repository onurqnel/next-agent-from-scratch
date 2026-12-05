import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "../../lib/solution";

const { parseTransactionCsv: parse, CsvImportError } = await load(
  "lib/transactions/csv.ts",
);

const amex = readFileSync(
  join(import.meta.dir, "../../fixtures/amex-synthetic-transactions.csv"),
  "utf8",
);

function errorOf(content: string): Error {
  try {
    parse(content);
  } catch (error) {
    return error as Error;
  }
  throw new Error("parseTransactionCsv hata fırlatmalıydı ama fırlatmadı.");
}

const amounts = (content: string) =>
  parse(content).map((row: { amountMinor: number }) => row.amountMinor);

const rowsOf = (count: number) =>
  Array.from({ length: count }, (_, index) => `2026-09-01,Row ${index + 1},-1.00`).join("\n");

describe("Aşama 05: borç/alacak sütunları", () => {
  test("Debit eksi, Credit artı", () => {
    expect(
      amounts("Date,Description,Debit,Credit\n2026-09-01,Coffee,4.50,\n2026-09-02,Refund,,12.00"),
    ).toEqual([-450, 1200]);
  });

  test("Withdrawal/Deposit ve Outflow/Inflow takma adları", () => {
    expect(amounts("Date,Description,Withdrawal,Deposit\n2026-09-01,A,1.00,")).toEqual([-100]);
    expect(amounts("Date,Description,Outflow,Inflow\n2026-09-01,A,,2.00")).toEqual([200]);
  });

  test("sadece Debit sütunu olan dosya", () => {
    expect(amounts("Date,Description,Debit\n2026-09-01,Coffee,4.50")).toEqual([-450]);
  });

  test.each([
    ["ikisi de dolu", "Date,Description,Debit,Credit\n2026-09-01,A,1.00,2.00"],
    ["ikisi de boş", "Date,Description,Debit,Credit\n2026-09-01,A,,"],
    ["borç değeri negatif yazılmış", "Date,Description,Debit,Credit\n2026-09-01,A,-4.50,"],
    ["borç değeri parantezli", "Date,Description,Debit,Credit\n2026-09-01,A,(4.50),"],
    ["alacak sıfır", "Date,Description,Debit,Credit\n2026-09-01,A,,0.00"],
    ["Amount ve Debit aynı dosyada", "Date,Description,Amount,Debit\n2026-09-01,A,-1.00,1.00"],
  ])("red: %s", (_name, content) => {
    expect(() => parse(content)).toThrow(CsvImportError);
  });
});

describe("Aşama 05: sınırlar", () => {
  test("25 satır kabul, 26 satır red", () => {
    expect(parse(`Date,Description,Amount\n${rowsOf(25)}`)).toHaveLength(25);
    expect(() => parse(`Date,Description,Amount\n${rowsOf(26)}`)).toThrow(CsvImportError);
  });

  test("sadece başlık var, veri satırı yok → red", () => {
    expect(() => parse("Date,Description,Amount\n")).toThrow(CsvImportError);
  });

  test("64 KB'yi aşan dosya → red", () => {
    const note = "x".repeat(70_000);
    expect(() => parse(`Date,Description,Amount,Note\n2026-09-01,A,-1.00,${note}`)).toThrow(
      CsvImportError,
    );
  });

  test("40.000 'ğ': karakter sayısı sınırın altında, byte sayısı üstünde → red", () => {
    const note = "ğ".repeat(40_000);
    expect(note.length).toBeLessThan(64 * 1024);
    expect(() => parse(`Date,Description,Amount,Note\n2026-09-01,A,-1.00,${note}`)).toThrow(
      CsvImportError,
    );
  });
});

describe("Aşama 05: satır hataları ve satır numaraları", () => {
  test.each([
    // Bozuk satır 4. satırda: mesajdaki sütun sayısı (3) satır numarası sanılmasın.
    [
      "eksik alan",
      "Date,Description,Amount\n2026-09-01,A,-1.00\n2026-09-02,B,-2.00\n2026-09-03,C",
      4,
    ],
    [
      "201 karakterlik açıklama",
      `Date,Description,Amount\n2026-09-01,A,-1.00\n2026-09-02,${"a".repeat(201)},-1.00`,
      3,
    ],
    ["boş açıklama", "Date,Description,Amount\n2026-09-01,A,-1.00\n2026-09-02,   ,-1.00", 3],
    [
      "EUR para birimi",
      "Date,Description,Amount,Currency\n2026-09-01,A,-1.00,CAD\n2026-09-02,B,-1.00,EUR",
      3,
    ],
    [
      "boş para birimi",
      "Date,Description,Amount,Currency\n2026-09-01,A,-1.00,CAD\n2026-09-02,B,-1.00,",
      3,
    ],
  ])("%s → CsvImportError, mesajda satır %p", (_name, content, row) => {
    const error = errorOf(content);
    expect(error).toBeInstanceOf(CsvImportError);
    expect(error.message).toMatch(new RegExp(`\\b${row}\\b`));
  });

  // Tırnak son alanda: Papa yine 3 alan döndürür, hatayı sadece `errors` dizisi gösterir.
  test("son alanda kapanmamış tırnak → CsvImportError", () => {
    expect(() => parse('Date,Description,Amount\n2026-09-01,Coffee,"-4.50')).toThrow(
      CsvImportError,
    );
  });

  test("200 karakterlik açıklama kabul", () => {
    const description = "a".repeat(200);
    expect(parse(`Date,Description,Amount\n2026-09-01,${description},-1.00`)[0].description).toBe(
      description,
    );
  });
});

describe("Aşama 05: gerçekçi bir dosya (sentetik Amex dökümü)", () => {
  const rows = parse(amex);

  test("25 satır, id'ler csv-1 … csv-25, hepsi USD", () => {
    expect(rows).toHaveLength(25);
    expect(rows[24].id).toBe("csv-25");
    expect(rows.every((row: { currency: string }) => row.currency === "USD")).toBe(true);
  });

  test("ilk satır tam olarak doğru", () => {
    expect(rows[0]).toEqual({
      id: "csv-1",
      date: "2026-09-01",
      description: "AMAZON WEB SERVICES AWS.AMAZON.COM",
      amountMinor: -14872,
      currency: "USD",
    });
  });

  test("tırnak içindeki virgül, büyük tutar ve para girişi", () => {
    expect(rows[9].description).toBe("HARBOR TABLE, RESTAURANT BOSTON MA");
    expect(rows[11].amountMinor).toBe(-124900);
    expect(rows[18].amountMinor).toBe(250000);
  });
});
