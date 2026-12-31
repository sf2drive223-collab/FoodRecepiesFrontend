export function key(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
}
export function week(d: Date) {
  return Array.from({ length: 7 }, (_, i) =>
    shift(d, i - ((d.getDay() + 6) % 7)),
  );
}
