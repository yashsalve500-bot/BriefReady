import test from "node:test";
import assert from "node:assert/strict";
import { route, indicator } from "../src/routing.ts";
const all = { ok: true, local: "BGE", cloud: { gemini: "gem", groq: "g" } };
for (const [mode, health, success, path] of [
  ["auto", all, "gemini", ["gemini"]],
  ["auto", all, "groq", ["gemini", "groq"]],
  ["auto", all, "local", ["gemini", "groq", "local"]],
  ["auto", all, null, ["gemini", "groq", "local"]],
  ["auto", { ...all, cloud: { groq: "g" } }, "groq", ["groq"]],
  ["local", all, "local", ["local"]],
  ["browser", all, null, []],
  ["auto", null, null, []],
  ["auto", { ...all, local: "Rules", cloud: {} }, null, []],
]) {
  test(
    mode + " route " + path.join(" > ") + " ends at " + (success || "rules"),
    async () => {
      const calls = [];
      const r = await route(
        mode,
        health,
        new AbortController().signal,
        async (p) => {
          calls.push(p);
          if (p !== success) throw Error();
          return p;
        },
        () => {},
      );
      assert.deepEqual(calls, path);
      assert.equal(r?.provider ?? null, success);
    },
  );
}
test("Cancellation blocks retry and ignores late results", async () => {
  for (const failure of [true, false]) {
    const c = new AbortController(),
      calls = [];
    const r = await route(
      "auto",
      all,
      c.signal,
      async (p) => {
        calls.push(p);
        c.abort();
        if (failure) throw Error();
        return p;
      },
      () => {},
    );
    assert.equal(r, null);
    assert.deepEqual(calls, ["gemini"]);
  }
});
test("Health distinguishes configuration, working inference, offline and rules", () => {
  const h = { ...all, local: "Rules" };
  assert.equal(indicator(all, "auto"), "AI ready");
  assert.equal(indicator(h, "auto"), "Cloud AI configured");
  assert.equal(indicator(h, "auto", "cloud"), "AI ready");
  assert.equal(indicator(null, "auto", "cloud"), "AI offline · Browser rules");
  assert.equal(indicator(h, "local", "cloud"), "AI unavailable · Rules");
  assert.equal(indicator(all, "browser"), "Browser rules");
});
