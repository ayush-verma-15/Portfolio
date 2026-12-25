export type SearchItem = { id: string; title: string; kind: string; keywords?: string[]; detail?: string; appId?: string };

export function normalizeText(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
}

export function scoreSearchItem(query: string, item: SearchItem): number {
  const q = normalizeText(query);
  if (!q) return 0;
  const title = normalizeText(item.title);
  const keywords = (item.keywords ?? []).map(normalizeText);
  const detail = normalizeText(item.detail ?? "");
  if (title === q) return 1000;
  if (title.startsWith(q)) return 700;
  if (keywords.some((keyword) => keyword === q || keyword.startsWith(q))) return 500;
  if (title.includes(q)) return 300;
  if (keywords.some((keyword) => keyword.includes(q))) return 200;
  if (detail.includes(q)) return 100;
  return 0;
}

export function searchItems<T extends SearchItem>(query: string, items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index, score: scoreSearchItem(query, item) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ item }) => item);
}
