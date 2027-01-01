import {
  put,
  get,
  head,
  del,
  BlobNotFoundError,
  BlobPreconditionFailedError,
} from "@vercel/blob";
import { randomBytes, timingSafeEqual } from "node:crypto";
const nonce = (n) => randomBytes(n).toString("base64url");
const text = (x, max = 3000) =>
  typeof x === "string" && x.trim() && x.length <= max;
const list = (x, n, check) =>
  Array.isArray(x) && x.length <= n && x.every(check);
const titles = [
  "Deliverables",
  "Client responsibilities",
  "Out of scope",
  "Details",
  "Also unresolved",
];
function valid(x) {
  return (
    x?.consent === true &&
    text(x.title, 120) &&
    typeof x.next_step === "string" &&
    x.next_step.length <= 500 &&
    list(
      x.sections,
      5,
      (s) => titles.includes(s?.title) && list(s.lines, 100, (l) => text(l)),
    ) &&
    list(
      x.questions,
      5,
      (q) =>
        typeof q?.id === "string" &&
        /^[a-f0-9-]{36}$/.test(q.id) &&
        text(q.text),
    )
  );
}
const now = () => Math.floor(Date.now() / 1000);
const write = (path, row, etag) =>
  put(path, JSON.stringify(row), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    ttlDays: Math.max(1, Math.ceil((row.expires - now()) / 86400)),
    ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}),
  });
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const fail = (code = 422) =>
    res.status(code).json({ detail: "Share request unavailable." });
  try {
    const method = req.method;
    const token = req.query.token;
    const inbox = req.query.inbox === "1";
    if (
      method === "POST" &&
      (!req.headers["content-type"]?.startsWith("application/json") ||
        Number(req.headers["content-length"]) > 80000)
    )
      return fail(413);
    if (!token) {
      if (method !== "POST" || inbox || !valid(req.body)) return fail();
      const { title, sections, questions, next_step } = req.body;
      const snapshot = {
        title,
        sections: sections.map(({ title, lines }) => ({ title, lines })),
        questions: questions.map(({ id, text }) => ({ id, text })),
        next_step,
      };
      const token = nonce(24),
        owner = nonce(32),
        expires = now() + 604800;
      await write("briefs/" + token + ".json", {
        snapshot,
        expires,
        owner,
        answers: [],
      });
      return res.json({ token, owner, expires });
    }
    if (typeof token !== "string" || !/^[-_a-zA-Z0-9]{32}$/.test(token))
      return fail(404);
    const path = "briefs/" + token + ".json";
    // Use the storage API's version, not the HTTP representation's ETag.
    // Obtain it before reading so an intervening update fails the write.
    const version = method === "GET" ? undefined : (await head(path)).etag;
    if (method !== "GET" && !version) return fail(503);
    const file = await get(path, { access: "private", useCache: false });
    if (!file || file.statusCode !== 200) return fail(404);
    const row = await new Response(file.stream).json();
    if (row.expires <= now()) return fail(404);
    if (!inbox && method === "GET")
      return res.json({ ...row.snapshot, expires: row.expires });
    if (inbox && method === "POST") {
      const replies = req.body;
      if (
        !list(
          replies,
          5,
          (r) =>
            text(r?.answer) &&
            row.snapshot.questions.some((q) => q.id === r.id),
        ) ||
        !replies.length
      )
        return fail();
      if (row.answers.length + replies.length > 50) return fail(429);
      row.answers.push(
        ...replies.map(({ id, answer }) => ({
          id,
          answer,
          replyId: nonce(12),
        })),
      );
      await write(path, row, version);
      return res.json({ received: replies.length });
    }
    const owner = Buffer.from(req.headers["x-owner"] || "");
    if (
      owner.length !== Buffer.byteLength(row.owner) ||
      !timingSafeEqual(owner, Buffer.from(row.owner))
    )
      return fail(403);
    if (inbox && method === "GET") return res.json(row.answers);
    if (!inbox && method === "DELETE") {
      await del(path, { ifMatch: version });
      return res.json({ revoked: true });
    }
    return fail(405);
  } catch (err) {
    if (err instanceof BlobNotFoundError) return fail(404);
    return fail(err instanceof BlobPreconditionFailedError ? 429 : 503);
  }
}
