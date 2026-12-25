import { describe, expect, it } from "vitest";
import { searchItems } from "@/lib/search";

const candidates = [
  { id: "a", title: "Projects", kind: "App", keywords: ["newsly", "railpulse"] },
  { id: "b", title: "Project details", kind: "Page", keywords: ["case file"] },
  { id: "c", title: "React", kind: "Skill", keywords: ["projects"] },
];

describe("local search ranking", () => {
  it("ranks exact title, title prefix, and then keyword matches", () => {
    const results = searchItems("project", candidates);
    expect(results.map((item) => item.id)).toEqual(["a", "b", "c"]);
    expect(searchItems("Projects", candidates).map((item) => item.id)).toEqual(["a", "c"]);
  });

  it("normalizes case and accents", () => {
    const results = searchItems("react", [{ id: "x", title: "Réact basics", kind: "Note" }]);
    expect(results).toHaveLength(1);
  });

  it("returns no unrelated matches", () => {
    expect(searchItems("cooking", candidates)).toEqual([]);
  });
});
