import { describe, expect, it } from "bun:test";
import {
  formatIncomeCurrency,
  toAmountInputValue,
  toCadenceLabel,
  toMonthlyCents,
} from "@/components/entity/planned-income-source-format";

describe("planned income source helpers", () => {
  it("formats cents to decimal string for form defaults", () => {
    expect(toAmountInputValue(125)).toBe("1.25");
    expect(toAmountInputValue(100000)).toBe("1000.00");
  });

  it("normalizes cadence labels for table display", () => {
    expect(toCadenceLabel("weekly")).toBe("Weekly");
    expect(toCadenceLabel("monthly")).toBe("Monthly");
    expect(toCadenceLabel("yearly")).toBe("Yearly");
  });

  it("normalizes amounts to monthly cents by cadence", () => {
    expect(toMonthlyCents(120000, "monthly")).toBe(120000);
    expect(toMonthlyCents(1200000, "yearly")).toBe(100000);
    expect(toMonthlyCents(10000, "weekly")).toBe(43333);
  });

  it("formats income currency via the shared cents formatter", () => {
    expect(formatIncomeCurrency(850000, "USD")).toBe("$8,500.00");
  });
});
