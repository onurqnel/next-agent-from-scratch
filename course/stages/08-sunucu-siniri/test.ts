import { describe, expect, test } from "bun:test";
import { load } from "../../lib/solution";

const { runInputSchema, transactionInputSchema } = await load("lib/classification/input.ts");

const tx = (overrides: Record<string, unknown> = {}) => ({
  id: "t1",
  date: "2026-09-01",
  description: "Coffee",
  amountMinor: -450,
  currency: "CAD",
  ...overrides,
});
const many = (count: number) => Array.from({ length: count }, (_, index) => tx({ id: `t${index}` }));
const accepts = (body: unknown) => runInputSchema.safeParse(body).success;
const withTx = (overrides: Record<string, unknown>) => ({ transactions: [tx(overrides)] });

describe("Aşama 08: geçerli istekler", () => {
  test("iki satırlı geçerli gövde kabul edilir, satırlar korunur", () => {
    const body = { transactions: [tx(), tx({ id: "t2", amountMinor: 120000, currency: "USD" })] };
    const result = runInputSchema.safeParse(body);
    expect(result.success).toBe(true);
    expect(result.data.transactions).toEqual(body.transactions);
  });

  test("description kırpılır", () => {
    const result = runInputSchema.safeParse(withTx({ description: "  Coffee  " }));
    expect(result.success).toBe(true);
    expect(result.data.transactions[0].description).toBe("Coffee");
  });

  test("25 satır kabul", () => {
    expect(accepts({ transactions: many(25) })).toBe(true);
  });

  test("transactionInputSchema tek satırı doğrular", () => {
    expect(transactionInputSchema.safeParse(tx()).success).toBe(true);
    expect(transactionInputSchema.safeParse(tx({ currency: "EUR" })).success).toBe(false);
  });
});

describe("Aşama 08: reddedilen gövdeler", () => {
  test("üst seviyede fazla alan", () => {
    expect(accepts({ transactions: [tx()], admin: true })).toBe(false);
  });

  test("satırda fazla alan", () => {
    expect(accepts(withTx({ isAdmin: true }))).toBe(false);
  });

  test("0 ve 26 satır", () => {
    expect(accepts({ transactions: [] })).toBe(false);
    expect(accepts({ transactions: many(26) })).toBe(false);
  });

  test("aynı id iki kez", () => {
    expect(accepts({ transactions: [tx(), tx()] })).toBe(false);
  });

  test.each(["2026-02-30", "2026-9-1", "09/01/2026", ""])("tarih %p", (date) => {
    expect(accepts(withTx({ date }))).toBe(false);
  });

  test.each([12.5, 0, Number.MAX_SAFE_INTEGER + 1, "100"])("amountMinor %p", (amountMinor) => {
    expect(accepts(withTx({ amountMinor }))).toBe(false);
  });

  test("EUR para birimi", () => {
    expect(accepts(withTx({ currency: "EUR" }))).toBe(false);
  });

  test.each(["", "   ", "a".repeat(201)])("açıklama %p", (description) => {
    expect(accepts(withTx({ description }))).toBe(false);
  });

  test.each(["", "x".repeat(101)])("id %p", (id) => {
    expect(accepts(withTx({ id }))).toBe(false);
  });

  test("eksik alan", () => {
    const { currency: _currency, ...missing } = tx();
    expect(accepts({ transactions: [missing] })).toBe(false);
  });

  // Her vaka kendi dizisinde: test.each dizi elemanlarını argüman listesi sayar.
  test.each([[null], [[]], ["x"], [{}]])("gövde %p", (body) => {
    expect(accepts(body)).toBe(false);
  });
});
