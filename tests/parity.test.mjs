import test from "node:test";
import assert from "node:assert/strict";
import cases from "./parity.json" with { type: "json" };
import { analyse, questions } from "../src/engine.ts";

for (const c of cases)
  test("Browser review: " + c.request, () => {
    const items = analyse(c.request, c.category);
    if (!Object.keys(c.expected).length) assert.deepEqual(items, []);
    for (const [topic, kind] of Object.entries(c.expected)) {
      assert.deepEqual(
        items.filter((x) => x.topic === topic).map((x) => x.kind),
        [kind],
        topic,
      );
    }
    for (const topic of c.absent ?? [])
      assert.ok(!items.some((x) => x.topic === topic));
    if (c.forbidden)
      assert.doesNotMatch(
        items
          .filter((x) => x.kind === "Deliverables")
          .map((x) => x.text)
          .join(" "),
        new RegExp(c.forbidden, "i"),
      );
    assert.ok(questions(items).length <= 5);
  });
