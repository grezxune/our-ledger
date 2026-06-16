import { describe, expect, it } from "bun:test";
import { formatCurrencyInput, normalizeCurrencyInput, parseCurrencyInput } from "@/lib/currency-input";

describe("currency input helpers", () => {
  it("normalizes formatted money text into a decimal string", () => {
    expect(normalizeCurrencyInput("$001,234.567")).toBe("1234.56");
    expect(normalizeCurrencyInput(".5")).toBe("0.5");
    expect(normalizeCurrencyInput("")).toBe("");
  });

  it("formats dollars with grouping separators and optional fixed decimals", () => {
    expect(formatCurrencyInput("1234")).toBe("$1,234");
    expect(formatCurrencyInput("1234.5")).toBe("$1,234.5");
    expect(formatCurrencyInput("1234", { padDecimals: true })).toBe("$1,234.00");
  });

  it("parses formatted money text back into a number", () => {
    expect(parseCurrencyInput("$1,234.56")).toBe(1234.56);
    expect(parseCurrencyInput("0.99")).toBe(0.99);
    expect(Number.isNaN(parseCurrencyInput(""))).toBe(true);
  });
});
