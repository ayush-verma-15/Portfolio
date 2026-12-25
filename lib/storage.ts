export const STORAGE_VERSION = "v1";
export const storageKey = (name: string) => `ayushos:${STORAGE_VERSION}:${name}`;

export type Environment = "sunset" | "day" | "night" | "cyber" | "classic";

export function safeRead<T>(storage: Storage | undefined, key: string, validate: (value: unknown) => value is T, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function safeWrite(storage: Storage | undefined, key: string, value: unknown): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function isString(value: unknown): value is string {
  return typeof value === "string";
}

export function isTheme(value: unknown): value is Environment {
  return value === "sunset" || value === "day" || value === "night" || value === "cyber" || value === "classic";
}

export type StickyNote = { id: string; text: string; color: "blue" | "violet" | "amber"; updatedAt: number; x?: number; y?: number };
export function isStickyNote(value: unknown): value is StickyNote {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<StickyNote>;
  return typeof item.id === "string" && typeof item.text === "string" && item.text.length <= 800
    && (item.color === "blue" || item.color === "violet" || item.color === "amber")
    && typeof item.updatedAt === "number";
}

export function isStickyNoteArray(value: unknown): value is StickyNote[] {
  return Array.isArray(value) && value.every(isStickyNote);
}
