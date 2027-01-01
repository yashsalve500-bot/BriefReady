import test from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { analyse, samples, compose } from "../src/engine.ts";
import { clientReport, outline, filename } from "../src/report.ts";
import { generatePdf } from "../src/pdf.ts";
const items = analyse(samples[0].text);
const privateItems = [
  { kind: "Private notes", text: "PRIVATE-MARKER", topic: "note" },
  {
    kind: "Deliverables",
    assumption: true,
    text: "UNVERIFIED-MARKER",
    topic: "exchange",
  },
];
const internal = {
  kind: "freelancer",
  title: "Studio / launch",
  items: [...items, ...privateItems],
  step: "Please confirm Friday.",
  source: "SOURCE-MARKER",
};
const client = clientReport(internal.title, internal.items, internal.step);
test("client projection excludes private fields and limits questions to the preview", () => {
  assert.deepEqual(client.groups, compose(items));
  assert.equal(
    client.groups.find((x) => x.title === "To be confirmed").lines.length,
    5,
  );
  assert.doesNotMatch(JSON.stringify(client), /MARKER|impact|readings|quote/);
  assert.match(JSON.stringify(outline(client)), /Please confirm Friday/);
  assert.match(filename(client), /^BriefReady-Studio-launch-client-brief.pdf$/);
});
test("internal report includes risks, deferred questions, assumptions and source", () => {
  const details = outline({
    ...internal,
    items: internal.items.map((x) => ({ ...x, skip: true })),
  });
  assert.ok(details.score.score > 0);
  for (const marker of [
    "Deferred",
    "Possible meanings",
    "PRIVATE-MARKER",
    "UNVERIFIED-MARKER",
    "SOURCE-MARKER",
  ])
    assert.ok(JSON.stringify(details).includes(marker));
  assert.match(filename(internal), /PRIVATE/);
});
test("both formats serialize as A4 PDFs and long text paginates", async () => {
  for (const report of [
    client,
    internal,
    { ...internal, source: "w".repeat(12000) },
  ]) {
    const pdf = await PDFDocument.load(await generatePdf(report));
    assert.equal(pdf.getAuthor(), "BriefReady");
    assert.ok(pdf.getTitle().includes(report.title));
    assert.equal(Math.round(pdf.getPage(0).getWidth()), 595);
    if (report === client) assert.equal(pdf.getPageCount(), 1);
    else assert.ok(pdf.getPageCount() >= (report === internal ? 2 : 5));
  }
});

test("Hindi section titles and continuation headers use the shaped text renderer", async () => {
  const rendered = [];
  const canvas = {
    getContext: () => ({
      canvas,
      measureText: (s) => ({ width: s.length * 15 }),
      fillText: (s) => rendered.push(s),
    }),
    toDataURL: () =>
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
  };
  const previous = globalThis.document;
  try {
    globalThis.document = { createElement: () => canvas };
    const bytes = await generatePdf({
      ...client,
      groups: [{ title: "पुष्टि के लिए", lines: Array(55).fill("क्या यह सही है?") }],
    });
    assert.ok((await PDFDocument.load(bytes)).getPageCount() > 1);
    assert.ok(rendered.includes("पुष्टि के लिए"));
    assert.ok(rendered.some((s) => s.includes("(continued)")));
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
