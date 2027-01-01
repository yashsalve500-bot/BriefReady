import { test } from "node:test";
import assert from "node:assert/strict";
import { studioWalkthrough, stops } from "../src/tourData.ts";
import { compose, questions } from "../src/engine.ts";

for (const slots of [false, true]) {
  test(
    "Tour carries the selected booking method through client approval: " +
      (slots ? "live slots" : "suggest a time"),
    () => {
      const d = studioWalkthrough(slots);
      const before = JSON.stringify(d.studio);
      const plan = stops(d);
      assert.equal(new Set(plan.map((s) => s[0])).size, plan.length);
      assert.equal(d.booking.id, d.snapshot.questions[0].id);
      assert.ok(d.after > d.before);
      assert.ok(
        questions(d.studio.items).some((item) => item.id === d.booking.id),
      );
      assert.ok(
        !questions(d.answered).some((item) => item.id === d.booking.id),
      );
      const details = compose(d.final)
        .find((g) => g.title === "Details")
        .lines.join(" ");
      assert.match(details, slots ? /live slot/ : /suggest a time/);
      assert.match(details, /20 May/);
      assert.ok(
        d.final.some((x) => x.topic === "payment" && x.kind === "Out of scope"),
      );
      assert.ok(
        !d.final.some(
          (x) => x.topic === "payment" && x.kind === "Deliverables",
        ),
      );
      assert.equal(JSON.stringify(d.studio), before);
    },
  );
}
