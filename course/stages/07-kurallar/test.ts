import { describe, expect, test } from "bun:test";
import { load } from "../../lib/solution";

const { queuedRow } = await load("lib/classification/input.ts");
const { classifyByRule } = await load("lib/classification/rules.ts");

const tx = (description: string, amountMinor = -1000) => ({
  id: "t1",
  date: "2026-09-01",
  description,
  amountMinor,
  currency: "CAD" as const,
});

describe("Aşama 07: queuedRow", () => {
  test("satırı korur, durumu queued yapar, karar alanlarını null bırakır", () => {
    expect(queuedRow(tx("Coffee", -450))).toEqual({
      ...tx("Coffee", -450),
      status: "queued",
      category: null,
      movement: null,
      confidence: null,
      source: null,
      reason: null,
    });
  });

  test("girdiyi değiştirmez (dondurulmuş nesneyle çalışır)", () => {
    const input = Object.freeze(tx("Coffee"));
    const result = queuedRow(input);
    expect(result).not.toBe(input);
    expect(input).toEqual(tx("Coffee"));
  });
});

describe("Aşama 07: transfer kuralı", () => {
  test.each([
    ["Transfer between our own accounts", -50000],
    ["TRANSFER TO MY ACCOUNT", -1000],
    ["transfer from own accounts", -1000],
    ["Payment to our own credit card", -1000],
    ["payment of my credit card", -1000],
    ["Transfer from our own account", 50000],
  ])("%p (%p) → transfer", (description, amountMinor) => {
    const result = classifyByRule(tx(description, amountMinor));
    expect(result).toMatchObject({
      ...tx(description, amountMinor),
      status: "classified",
      movement: "transfer",
      category: null,
      confidence: 1,
      source: "rule",
    });
    expect(typeof result.reason).toBe("string");
    expect(result.reason.length).toBeGreaterThan(0);
  });
});

describe("Aşama 07: banka ücreti kuralı", () => {
  test.each([
    ["Monthly bank fee", -500],
    ["WIRE FEE", -2500],
    ["Account service fee", -1000],
    ["  bank fee  ", -300],
  ])("%p (%p) → Bank fees", (description, amountMinor) => {
    const result = classifyByRule(tx(description, amountMinor));
    expect(result).toMatchObject({
      status: "classified",
      movement: "expense",
      category: "Bank fees",
      confidence: 1,
      source: "rule",
    });
    expect(result.reason.length).toBeGreaterThan(0);
  });
});

describe("Aşama 07: kurala uymayanlar null döner", () => {
  test.each([
    ["Monthly bank fee", 500],
    ["Bank fee refund", -500],
    ["Harbor Stationery", -4865],
    ["Transfer between accounts", -1000],
    ["Transferwise payment", -1000],
    ["Transfer to my accountant", -1000],
    ["Paid via bank transfer to supplier", -1000],
    ["FOREIGN TRANSACTION FEE", -462],
    ["AMERICAN EXPRESS ANNUAL MEMBERSHIP FEE", -29500],
    ["ONLINE PAYMENT THANK YOU PAYMENT FROM OUR OWN CHECKING ACCOUNT", 250000],
  ])("%p (%p) → null", (description, amountMinor) => {
    expect(classifyByRule(tx(description, amountMinor))).toBeNull();
  });
});
