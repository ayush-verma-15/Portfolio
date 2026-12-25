import { describe, expect, it } from "vitest";
import { isStickyNoteArray, safeRead, safeWrite, storageKey } from "@/lib/storage";

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const values = new Map(Object.entries(initial));
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => Array.from(values.keys())[index] ?? null,
    removeItem: (key) => { values.delete(key); },
    setItem: (key, value) => { values.set(key, String(value)); },
  };
}

describe("versioned local storage", () => {
  it("uses a versioned namespace", () => {
    expect(storageKey("notes")).toBe("ayushos:v1:notes");
  });

  it("recovers from malformed JSON and invalid shapes", () => {
    const storage = memoryStorage({ [storageKey("notes")]: "{oops" });
    expect(safeRead(storage, storageKey("notes"), isStickyNoteArray, [])).toEqual([]);
    storage.setItem(storageKey("notes"), JSON.stringify([{ id: "bad", text: "hello", color: "pink" }]));
    expect(safeRead(storage, storageKey("notes"), isStickyNoteArray, [])).toEqual([]);
  });

  it("writes and reads a valid note", () => {
    const storage = memoryStorage();
    const note = { id: "one", text: "Practice reducer trace", color: "blue" as const, updatedAt: 100, x: 20, y: 30 };
    expect(safeWrite(storage, storageKey("notes"), [note])).toBe(true);
    expect(safeRead(storage, storageKey("notes"), isStickyNoteArray, [])).toEqual([note]);
  });

  it("handles missing or blocked storage", () => {
    expect(safeRead(undefined, "key", (value): value is string => typeof value === "string", "fallback")).toBe("fallback");
    expect(safeWrite(undefined, "key", "value")).toBe(false);
    const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } } as unknown as Storage;
    expect(safeRead(blocked, "key", (value): value is string => typeof value === "string", "fallback")).toBe("fallback");
    expect(safeWrite(blocked, "key", "value")).toBe(false);
  });
});
