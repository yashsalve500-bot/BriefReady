// Keep code point offsets stable across Python and JavaScript, including emoji.
export function mask(source: string) {
  return source.replace(/[\w.+-]+@[\w.-]*\w|(?:\+?\d[\d ().-]{7,}\d)/gu, (s) =>
    "•".repeat(Array.from(s).length),
  );
}
