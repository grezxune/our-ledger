import { describe, expect, it } from "bun:test";
import { remainingTone, varianceChip, varianceTone } from "@/components/entity/budget-variance";

describe("budget variance tones", () => {
  it("marks income above plan as favorable and below plan as unfavorable", () => {
    expect(varianceTone(5000, true)).toBe("positive");
    expect(varianceTone(-5000, true)).toBe("critical");
  });

  it("marks spending below plan as favorable and above plan as unfavorable", () => {
    expect(varianceTone(-5000, false)).toBe("positive");
    expect(varianceTone(5000, false)).toBe("critical");
  });

  it("treats an on-plan variance as neutral", () => {
    expect(varianceTone(0, true)).toBe("neutral");
    expect(varianceTone(0, false)).toBe("neutral");
  });

  it("builds signed variance chip text against plan", () => {
    expect(varianceChip(12050, true, "USD")).toEqual({ text: "+$120.50 vs plan", tone: "positive" });
    expect(varianceChip(-12050, true, "USD")).toEqual({ text: "-$120.50 vs plan", tone: "critical" });
    expect(varianceChip(0, false, "USD")).toEqual({ text: "On plan", tone: "neutral" });
  });

  it("treats expected remaining at or above zero as positive, below zero as critical", () => {
    expect(remainingTone(0)).toBe("positive");
    expect(remainingTone(150)).toBe("positive");
    expect(remainingTone(-1)).toBe("critical");
  });
});
