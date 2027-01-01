import test from "node:test";
import assert from "node:assert/strict";
import { exceedsLimit, requestIssue } from "../src/inputChecks.ts";
import { indicator } from "../src/routing.ts";
test("Reject meaningless requests and masked-only contacts", () => {
  for (const value of ["!!!", "123", "   ", "💬", "user@example.org", "•••"])
    assert.ok(requestIssue(value));
  for (const value of ["Logo", "वीडियो", "网站"])
    assert.equal(requestIssue(value), "");
});
test("Follow-ups allow numbers but need content", () => {
  assert.equal(requestIssue("500", true), "");
  assert.ok(requestIssue("?", true));
});
test("Preserve the end of pasted requests, accounting for selections and CRLF", () => {
  const field = {
    value: "logo",
    selectionStart: 1,
    selectionEnd: 4,
    maxLength: 5,
  };
  assert.equal(exceedsLimit(field, "a\r\nbc"), false);
  assert.equal(exceedsLimit(field, "a\r\nbcd"), true);
});
test("A successful health probe cannot hide a failed analysis", () => {
  assert.match(
    indicator({ ok: true, local: "BGE", cloud: {} }, "auto", "rules"),
    /browser rules/,
  );
});
