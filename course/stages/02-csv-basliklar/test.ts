import { describe, expect, test } from "bun:test";
import { load } from "../../lib/solution";

const { parseTransactionCsv: parse, CsvImportError } = await load(
  "lib/transactions/csv.ts",
);

describe("Aşama 02: CSV başlıkları ve en basit durum", () => {
  test("tek satırın tam sonucu (başka alan yok, varsayılan para birimi CAD)", () => {
    expect(parse("Date,Description,Amount\n2026-09-01,Coffee,-4.50")).toEqual([
      {
        id: "csv-1",
        date: "2026-09-01",
        description: "Coffee",
        amountMinor: -450,
        currency: "CAD",
      },
    ]);
  });

  test("id'ler sırayla csv-1, csv-2, csv-3", () => {
    const rows = parse(
      "Date,Description,Amount\n2026-09-01,A,-1.00\n2026-09-02,B,2.00\n2026-09-03,C,-3.00",
    );
    expect(rows.map((row: { id: string }) => row.id)).toEqual(["csv-1", "csv-2", "csv-3"]);
    expect(rows.map((row: { amountMinor: number }) => row.amountMinor)).toEqual([
      -100, 200, -300,
    ]);
  });

  test("takma adlar: Posted Date, Payee, Transaction Amount, Currency", () => {
    expect(
      parse(
        "Posted Date,Payee,Transaction Amount,Currency\n2026-09-02,Cloudfield Software,-39.00,USD",
      ),
    ).toEqual([
      {
        id: "csv-1",
        date: "2026-09-02",
        description: "Cloudfield Software",
        amountMinor: -3900,
        currency: "USD",
      },
    ]);
  });

  test("takma adlar: transaction_date, merchant / Name", () => {
    expect(parse("transaction_date,merchant,amount\n2026-09-03,Metro,-12.80")[0]).toMatchObject({
      date: "2026-09-03",
      description: "Metro",
      amountMinor: -1280,
    });
    expect(parse("Date,Name,Amount\n2026-09-03,Metro,-12.80")[0].description).toBe("Metro");
  });

  test("BOM, büyük harf ve boşluklu başlıklar", () => {
    expect(parse("\uFEFF DATE ,Description, AMOUNT \n2026-09-04,Taxi,-9.00")[0]).toMatchObject({
      date: "2026-09-04",
      description: "Taxi",
      amountMinor: -900,
    });
  });

  test("sütun sırası önemli değil; para birimi büyük harfe çevrilir", () => {
    expect(parse("Amount,Currency,Description,Date\n-12.00,usd,Taxi,2026-09-03")).toEqual([
      { id: "csv-1", date: "2026-09-03", description: "Taxi", amountMinor: -1200, currency: "USD" },
    ]);
  });

  test("bilinmeyen sütunlar yok sayılır", () => {
    expect(
      parse(
        "Date,Description,Amount,Card Member,Reference\n2026-09-01,AWS,-148.72,SYNTHETIC,SYN-1",
      ),
    ).toEqual([
      { id: "csv-1", date: "2026-09-01", description: "AWS", amountMinor: -14872, currency: "CAD" },
    ]);
  });

  test("tırnak içindeki virgül açıklamanın parçasıdır", () => {
    expect(
      parse('Date,Description,Amount\n2026-09-10,"HARBOR TABLE, RESTAURANT",-96.34')[0]
        .description,
    ).toBe("HARBOR TABLE, RESTAURANT");
  });

  test("açıklamada kırpma ve tekli boşluk", () => {
    expect(
      parse("Date,Description,Amount\n2026-09-09,  Bluebird    Cafe  ,-18.40")[0].description,
    ).toBe("Bluebird Cafe");
  });

  test("\\r\\n satır sonları ve sondaki boş satırlar", () => {
    expect(parse("Date,Description,Amount\r\n2026-09-01,Coffee,-4.50\r\n\r\n")).toHaveLength(1);
  });

  test("boş içerik → CsvImportError", () => {
    expect(() => parse("")).toThrow(CsvImportError);
  });

  test("tarih ya da açıklama sütunu yok → CsvImportError", () => {
    expect(() => parse("Description,Amount\nCoffee,-4.50")).toThrow(CsvImportError);
    expect(() => parse("Date,Amount\n2026-09-01,-4.50")).toThrow(CsvImportError);
  });

  test("tutar sütunu yok → CsvImportError", () => {
    expect(() => parse("Date,Description\n2026-09-01,Coffee")).toThrow(CsvImportError);
  });

  test("aynı alan iki sütunda (Date ve Posted Date) → CsvImportError", () => {
    expect(() =>
      parse("Date,Posted Date,Description,Amount\n2026-09-01,2026-09-01,Coffee,-4.50"),
    ).toThrow(CsvImportError);
  });

  test("CsvImportError bir Error ve adı CsvImportError", () => {
    const error = new CsvImportError("deneme");
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("CsvImportError");
  });
});
