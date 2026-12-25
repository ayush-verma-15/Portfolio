export function formatIST(date: Date): { time: string; date: string; day: string } {
  const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }).format(date);
  const dateText = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" }).format(date);
  const day = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long" }).format(date);
  return { time, date: dateText, day };
}

export function lessonForDate<T>(items: T[], date: Date): T | null {
  if (!items.length) return null;
  const dateKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  const seed = [...dateKey].reduce((total, char) => total + char.charCodeAt(0), 0);
  return items[seed % items.length];
}
