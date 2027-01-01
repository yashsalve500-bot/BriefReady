import test from "node:test";
import assert from "node:assert/strict";
import { checks, logoCase } from "../src/quality.ts";
import {
  analyse,
  questions,
  compose,
  classify,
  samples,
} from "../src/engine.ts";
import { localReport } from "../src/language.ts";
import { clientReport } from "../src/report.ts";
for (const [name, rows] of Object.entries(checks()))
  test(name, () =>
    assert.deepEqual(
      rows.filter((x) => !x.pass),
      [],
    ),
  );
test("A revised deadline keeps SVG and PNG independent", () => {
  const rows = analyse(logoCase, "Design");
  const date = rows.find((x) => x.topic === "deadline");
  assert.match(date.text, /12 May.*19 May/);
  assert.doesNotMatch(date.text, /SVG|PNG/);
  assert.ok(
    rows.some(
      (x) => x.kind === "Deliverables" && x.quote === "Deliver SVG and PNG",
    ),
  );
});
test("Complete handoff, five priorities, no deferred or private material", () => {
  const rows = analyse(samples[0].text);
  rows.push(
    { ...rows[0], kind: "Private notes", text: "secret" },
    { ...rows[0], skip: true, text: "later" },
  );
  const sections = compose(rows);
  assert.equal(questions(rows).length, 5);
  assert.doesNotMatch(JSON.stringify(sections), /secret|later/);
  const hi = localReport(clientReport("Studio", rows, ""), true);
  assert.ok(hi.groups.some((g) => g.title === "अन्य खुले सवाल"));
  assert.ok(
    hi.groups.flatMap((g) => g.lines).some((t) => t.includes("payment")),
  );
});
for (const [request, category, key] of [
  ["Build a mobile app", "Mobile app", "platform"],
  ["Build a web app", "Web app", "roles"],
  ["Create an online store", "Online store", "inventory"],
  ["Manage my Instagram", "Social media", "frequency"],
  ["Design a brand kit", "Branding", "rights"],
  ["Design UI/UX wireframes", "UI/UX", "screens"],
])
  test(category, () => {
    assert.equal(classify(request), category);
    assert.ok(
      analyse(request).some((x) => x.kind === "Missing" && x.topic === key),
    );
  });
test("No project or speculative commitment", () => {
  assert.deepEqual(analyse("How are you?"), []);
  assert.ok(
    !analyse("Maybe deliver SVG by 12 May?").some(
      (x) => x.kind === "Deliverables",
    ),
  );
});

import { answerLabel, improvedRequest } from "../src/engine.ts";
import { readBackup } from "../src/library.ts";
test("answered deadlines replace stale dates in the client request", () => {
  const rows = analyse(logoCase, "Design").map((x) =>
    x.topic === "deadline"
      ? { ...x, kind: "Details", text: answerLabel(x, "19 May") }
      : x,
  );
  const copy = improvedRequest(rows);
  assert.match(copy, /19 May/);
  assert.match(copy, /SVG and PNG/);
  assert.doesNotMatch(copy, /12 May/);
});
test("restoring a private backup never grants share ownership", () => {
  const x = {
    name: "Studio",
    type: "Website",
    id: "old",
    source: samples[0].text,
    items: analyse(samples[0].text),
    history: [],
    link: { owner: "fake", token: "fake" },
  };
  const [item] = readBackup(JSON.stringify({ version: 1, briefs: [x] }));
  assert.notEqual(item.id, x.id);
  assert.ok(!item.link);
  assert.equal(item.items.length, x.items.length);
  assert.throws(() =>
    readBackup(
      JSON.stringify({
        version: 1,
        briefs: [{ ...x, items: [{ kind: "unknown" }] }],
      }),
    ),
  );
});
test("Hinglish instruction retains the project and keeps the festival open", () => {
  const rows = analyse(
    "Ek website chahiye, Diwali se pehle launch karna hai. Budget 15-20k.",
  );
  assert.ok(
    rows.some((x) => x.kind === "Deliverables" && x.text.includes("website")),
  );
  assert.ok(rows.some((x) => x.kind === "Unclear" && x.topic === "deadline"));
  assert.ok(
    rows.some((x) => x.kind === "Details" && x.text.includes("15-20k")),
  );
});
