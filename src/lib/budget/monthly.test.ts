import { describe, expect, it } from "bun:test";
import { formatMonthLabel, getCurrentMonthKey, isMonthKey, shiftMonthKey } from "@/lib/budget/monthly";

describe("budget monthly helpers", () => {
  it("builds the current month key from a provided date", () => {
    expect(getCurrentMonthKey(new Date("2026-03-05T12:00:00.000Z"))).toBe("2026-03");
  });

  it("validates YYYY-MM month keys", () => {
    expect(isMonthKey("2026-03")).toBe(true);
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey("03-2026")).toBe(false);
  });

  it("formats a month key into a readable label", () => {
    expect(formatMonthLabel("2026-03")).toBe("March 2026");
  });

  it("shifts month keys forward and backward across year boundaries", () => {
    expect(shiftMonthKey("2026-07", 1)).toBe("2026-08");
    expect(shiftMonthKey("2026-07", -1)).toBe("2026-06");
    expect(shiftMonthKey("2026-12", 1)).toBe("2027-01");
    expect(shiftMonthKey("2026-01", -1)).toBe("2025-12");
    expect(shiftMonthKey("2026-01", -13)).toBe("2024-12");
  });

  it("returns invalid month keys unchanged when shifting", () => {
    expect(shiftMonthKey("not-a-month", 1)).toBe("not-a-month");
  });
});
