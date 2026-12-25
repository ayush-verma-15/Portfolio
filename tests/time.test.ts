import { describe, expect, it } from "vitest";
import { formatIST, lessonForDate } from "@/lib/time";

describe("IST helpers", () => {
  it("formats a date in India Standard Time", () => {
    const value = formatIST(new Date("2026-01-01T00:00:00Z"));
    expect(value.time).toMatch(/05:30/);
    expect(value.date).toContain("1");
  });

  it("chooses the same daily lesson for the same local date", () => {
    const date = new Date("2026-04-05T00:00:00Z");
    expect(lessonForDate(["a", "b", "c"], date)).toBe(lessonForDate(["a", "b", "c"], date));
    expect(lessonForDate([], date)).toBeNull();
  });
});
