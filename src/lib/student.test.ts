import { describe, expect, it } from "vitest";
import { calculateAge } from "@/lib/student";

describe("calculateAge", () => {
  it("shows 17 on and after the 17th birthday", () => {
    expect(calculateAge("2009-09-29", new Date(2026, 8, 29))).toBe(17);
    expect(calculateAge("2009-09-29", new Date(2026, 11, 20))).toBe(17);
  });

  it("increases each year on September 29, not before", () => {
    expect(calculateAge("2009-09-29", new Date(2026, 8, 28))).toBe(16);
    expect(calculateAge("2009-09-29", new Date(2027, 8, 28))).toBe(17);
    expect(calculateAge("2009-09-29", new Date(2027, 8, 29))).toBe(18);
  });

  it("rejects invalid birthdays", () => {
    expect(calculateAge("2009-02-31", new Date(2026, 11, 20))).toBeNull();
  });
});