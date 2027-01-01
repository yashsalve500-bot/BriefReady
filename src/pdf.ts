import {
  PDFDocument,
  StandardFonts,
  rgb,
  PageSizes,
  type PDFPage,
  type PDFFont,
} from "pdf-lib";
import { outline, type Report } from "./report.ts";

const [width, height] = PageSizes.A4;
const margin = 46,
  right = width - margin,
  span = right - margin,
  bottom = height - 67;
const ink = rgb(0.125, 0.11, 0.2),
  muted = rgb(0.33, 0.32, 0.42),
  purple = rgb(0.36, 0.19, 0.8),
  paper = rgb(1, 1, 1),
  line = rgb(0.87, 0.86, 0.92),
  lavender = rgb(0.95, 0.94, 1),
  amber = rgb(0.58, 0.25, 0.04);
type Color = typeof ink;

// Preserve native text for WinAnsi. Use browser shaping for other scripts,
// including joined Devanagari characters and emoji.
function typography(font: PDFFont, bold: boolean) {
  const supported = new Set(font.getCharacterSet());
  const native = (s: string) =>
    Array.from(s).every((c) => supported.has(c.codePointAt(0)!));
  let canvas: HTMLCanvasElement | undefined;
  function context(size: number) {
    canvas ??= document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    ctx.font = (bold ? "bold " : "") + size * 3 + "px Arial, sans-serif";
    return ctx;
  }
  const measure = (s: string, size: number) =>
    native(s)
      ? font.widthOfTextAtSize(s, size)
      : context(size).measureText(s).width / 3;
  function wrap(text: string, size: number, limit: number) {
    const lines: string[] = [];
    for (const paragraph of text
      .replace(/\r\n?/g, "\n")
      .replace(/[\x00-\x09\x0b-\x1f\x7f]/g, " ")
      .trim()
      .split("\n")) {
      let current = "";
      for (const word of paragraph.trim().split(/\s+/)) {
        const joined = current ? current + " " + word : word;
        if (measure(joined, size) <= limit) {
          current = joined;
          continue;
        }
        if (current) lines.push(current);
        current = "";
        if (measure(word, size) <= limit) {
          current = word;
          continue;
        }
        for (const { segment } of new Intl.Segmenter(undefined, {
          granularity: "grapheme",
        }).segment(word)) {
          if (current && measure(current + segment, size) > limit) {
            lines.push(current);
            current = "";
          }
          current += segment;
        }
      }
      lines.push(current);
    }
    return lines;
  }
  return { font, native, context, measure, wrap };
}

export async function generatePdf(report: Report, date = new Date()) {
  const doc = await PDFDocument.create();
  const regular = typography(
    await doc.embedFont(StandardFonts.Helvetica),
    false,
  );
  const heavy = typography(
    await doc.embedFont(StandardFonts.HelveticaBold),
    true,
  );
  const { chapters, score } = outline(report);
  const internal = report.kind === "freelancer";
  const label = internal
    ? "PRIVATE   /   FREELANCER REPORT"
    : "CLIENT   /   PROJECT BRIEF";
  const stamp = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  doc.setTitle(report.title + " — " + label);
  doc.setAuthor("BriefReady");
  doc.setCreationDate(date);
  let page: PDFPage;
  let y = 0;
  function box(x: number, top: number, w: number, h: number, color: Color) {
    page.drawRectangle({ x, y: height - top - h, width: w, height: h, color });
  }
  function put(
    s: string,
    x: number,
    base: number,
    size: number,
    color = ink,
    face = regular,
  ) {
    if (s)
      page.drawText(s, { x, y: height - base, size, color, font: face.font });
  }
  async function write(
    s: string,
    x: number,
    size: number,
    color = ink,
    face = regular,
  ) {
    if (face.native(s)) {
      put(s, x, y, size, color, face);
      return;
    }
    const w = Math.ceil(face.measure(s, size)) + 6,
      h = Math.ceil(size * 1.9);
    const canvas = face.context(size).canvas;
    canvas.width = w * 3;
    canvas.height = h * 3;
    const ctx = face.context(size);
    ctx.fillStyle =
      "rgb(" +
      [color.red, color.green, color.blue]
        .map((v) => Math.round(v * 255))
        .join(",") +
      ")";
    ctx.fillText(s, 9, size * 3.6);
    const image = await doc.embedPng(canvas.toDataURL("image/png"));
    page.drawImage(image, {
      x: x - 3,
      y: height - y + size * 1.2 - h,
      width: w,
      height: h,
    });
  }
  function start() {
    page = doc.addPage(PageSizes.A4);
    box(margin, 34, 20, 20, purple);
    const tick = (a: number, b: number, c: number, d: number) =>
      page.drawLine({
        start: { x: margin + a, y: height - b },
        end: { x: margin + c, y: height - d },
        color: paper,
        thickness: 2,
      });
    tick(5, 44, 9, 48);
    tick(8, 48, 15, 40);
    put("BriefReady", margin + 28, 49, 15, ink, heavy);
    put(
      label,
      right - heavy.measure(label, 9),
      47,
      9,
      internal ? amber : purple,
      heavy,
    );
    box(margin, 68, span, 0.8, line);
    y = 99;
  }
  function room(required: number) {
    if (y + required > bottom) start();
  }
  start();
  const title = heavy.wrap(report.title || "Untitled project", 26, span);
  for (const t of title) {
    room(32);
    await write(t, margin, 26, ink, heavy);
    y += 32;
  }
  room(81);
  if (score) {
    box(margin, y - 10, span, 63, lavender);
    put(
      score.total ? score.score + "%" : "—",
      margin + 14,
      y + 22,
      22,
      purple,
      heavy,
    );
    put("READINESS", margin + 14, y + 38, 8, purple, heavy);
    put(score.label, margin + 108, y + 11, 13, ink, heavy);
    put(
      score.settled +
        " of " +
        score.total +
        " topics settled. Weighted score for planning only.",
      margin + 108,
      y + 29,
      10,
      muted,
    );
    box(margin + 108, y + 37, span - 125, 3, line);
    box(margin + 108, y + 37, ((span - 125) * score.score) / 100, 3, purple);
    y += 81;
  } else {
    box(margin, y - 10, span, 34, lavender);
    box(margin, y - 10, 3, 34, purple);
    put("Draft for confirmation", margin + 12, y + 11, 11, purple, heavy);
    put(stamp, right - regular.measure(stamp, 10) - 12, y + 11, 10, muted);
    y += 53;
  }
  for (const [index, chapter] of chapters.entries()) {
    async function heading(continued = false) {
      put(String(index + 1).padStart(2, "0"), margin, y, 10, purple, heavy);
      await write(
        chapter.title + (continued ? "  (continued)" : ""),
        margin + 30,
        14,
        ink,
        heavy,
      );
      box(margin + 30, y + 8, span - 30, 0.65, line);
      y += 26;
    }
    for (const [rowIndex, row] of chapter.rows.entries()) {
      const lines = regular
        .wrap(row.text, 11, span - 32)
        .map((text) => ({ text, size: 11, leading: 16, color: ink }));
      for (const [n, note] of (row.notes ?? []).entries()) {
        for (const text of regular.wrap(note, 9.5, span - 32))
          lines.push({
            text,
            size: 9.5,
            leading: 14,
            color: n === 0 ? purple : muted,
          });
      }
      const block = lines.reduce((v, l) => v + l.leading, 0);
      const needs = block < 260 ? block - lines[lines.length - 1].leading : 48;
      if (y + needs + (rowIndex === 0 ? 28 : 0) > bottom) {
        start();
        await heading(rowIndex > 0);
      } else if (rowIndex === 0) await heading();
      for (const [j, l] of lines.entries()) {
        if (y > bottom) {
          start();
          await heading(true);
        }
        if (j === 0)
          put(
            chapter.title === "To be confirmed" ||
              chapter.title === "पुष्टि के लिए"
              ? String(rowIndex + 1) + "."
              : "•",
            margin + 5,
            y,
            11,
            purple,
            heavy,
          );
        await write(l.text, margin + 30, l.size, l.color);
        y += l.leading;
      }
      y += row.notes ? 8 : 5;
    }
    y += 12;
  }
  const pages = doc.getPages();
  for (const [i, p] of pages.entries()) {
    page = p;
    box(margin, height - 49, span, 0.7, line);
    put(
      internal
        ? "Private working copy   /   Do not forward"
        : "BriefReady   /   Draft for confirmation",
      margin,
      height - 30,
      9,
      internal ? amber : muted,
    );
    const count = stamp + "     /     " + (i + 1) + " of " + pages.length;
    put(count, right - regular.measure(count, 9), height - 30, 9, muted);
  }
  return doc.save();
}
