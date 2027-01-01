import { PdfButton } from "./PdfButton";
import { readDarkTheme } from "./theme";
import { useEffect, useState } from "react";
import { compose, answerLabel, questions, type Item } from "./engine";
import { mask } from "./mask";
import { checkFieldPaste } from "./inputChecks";
import { excludedReply } from "./decisions";
import { Copy, RefreshCcw, ShieldCheck } from "lucide-react";
type Q = { id: string; text: string };
type Snapshot = {
  title: string;
  sections: ReturnType<typeof compose>;
  questions: Q[];
  next_step: string;
  expires?: number;
};
export type Link = {
  token: string;
  owner: string;
  expires: number;
  source: Snapshot;
};
type Answer = { id: string; answer: string; replyId: string };
async function request(
  path: string,
  method = "GET",
  data?: unknown,
  owner?: string,
) {
  const r = await fetch("/v1/shares" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(owner ? { "X-Owner": owner } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  if (!r.ok)
    throw Error(
      r.status === 404
        ? "Link expired or revoked."
        : r.status === 403
          ? "Owner access denied."
          : r.status === 429
            ? "Please wait and try again."
            : "Could not save or load this brief. Check the connection and text length.",
    );
  return r.json();
}
const problem = (e: unknown) =>
  e instanceof Error ? e.message : "Connection failed.";
const date = (v: number) => new Date(v * 1000).toLocaleDateString();
import { hindi, localReport } from "./language";
export function SharedPage({
  token,
  example,
}: {
  token: string;
  example?: { snapshot: Snapshot; answer: string };
}) {
  const [hi, setHi] = useState(false);
  const [loaded, setDoc] = useState<Snapshot>(),
    [error, setError] = useState(""),
    [draftAnswers, setAnswers] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  useEffect(() => {
    if (example) return;
    request("/" + token)
      .then(setDoc)
      .catch((e) => setError(problem(e)));
  }, [token]);
  const doc = example?.snapshot ?? loaded;
  const answers = example
    ? { [example.snapshot.questions[0].id]: example.answer }
    : draftAnswers;
  const ready = Object.entries(answers)
    .filter(([, a]) => a.trim())
    .map(([id, answer]) => ({ id, answer: mask(answer) }));
  return (
    <div className={readDarkTheme() ? "app dark" : "app"}>
      <main className="shared">
        <div className="brand">
          <img src="/mark.svg" alt="" />
          BriefReady
        </div>
        {doc ? (
          <article className="panel document">
            <small>
              {hi ? "पुष्टि के लिए मसौदा" : "Draft for confirmation"} ·{" "}
              {example ? "Example only" : "Link expires " + date(doc.expires!)}
            </small>
            <h2>{doc.title}</h2>
            <PdfButton
              report={localReport(
                {
                  kind: "client",
                  title: doc.title,
                  groups: [
                    ...doc.sections,
                    ...(doc.questions.length
                      ? [
                          {
                            title: "To be confirmed",
                            lines: doc.questions.map((q) => q.text),
                          },
                        ]
                      : []),
                  ],
                  step: doc.next_step,
                },
                hi,
              )}
            />{" "}
            <button
              className="outline"
              lang="hi"
              aria-pressed={hi}
              onClick={() => setHi(!hi)}
            >
              {hi ? "English" : "हिन्दी सहायता"}
            </button>
            {doc.sections.map((g) => (
              <section key={g.title}>
                <h3>{hi ? hindi[g.title] || g.title : g.title}</h3>
                {g.lines.map((line, i) => (
                  <p key={i}>
                    • {hi && Object.hasOwn(hindi, line) ? hindi[line] : line}
                  </p>
                ))}
              </section>
            ))}
            {doc.questions.length > 0 && (
              <section>
                <h3>{hi ? "शुरू करने से पहले" : "Before we start"}</h3>
                {doc.questions.map((q) => (
                  <label className="stack" key={q.id}>
                    {q.text}
                    {hi && Object.hasOwn(hindi, q.text) && (
                      <p lang="hi">{hindi[q.text]}</p>
                    )}
                    <textarea
                      maxLength={3000}
                      onPaste={checkFieldPaste}
                      disabled={done || busy}
                      placeholder={hi ? "आपका उत्तर" : "Your answer"}
                      value={answers[q.id] || ""}
                      onChange={(e) => {
                        setError("");
                        setAnswers({ ...answers, [q.id]: e.target.value });
                      }}
                    />
                  </label>
                ))}
              </section>
            )}
            <p>{doc.next_step}</p>
            {done ? (
              <strong>Answers sent for review.</strong>
            ) : (
              doc.questions.length > 0 && (
                <>
                  <p>
                    Answers are shared with the brief owner and stored until
                    link expiry. Avoid private details. Email and phone patterns
                    are masked.
                  </p>
                  <button
                    disabled={!!example || busy || !ready.length}
                    className="primary"
                    onClick={async () => {
                      setBusy(true);
                      setError("");
                      try {
                        await request("/" + token + "/answers", "POST", ready);
                        setDone(true);
                      } catch (e) {
                        setError(problem(e));
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    {hi ? "उत्तर भेजें" : "Send answers"} ({ready.length})
                  </button>
                </>
              )
            )}
          </article>
        ) : (
          !error && <p>Loading shared brief…</p>
        )}
        {error && <p role="alert">{error}</p>}
      </main>
    </div>
  );
}

type Props = {
  title: string;
  items: Item[];
  step: string;
  link?: Link;
  store: (s?: Link) => void;
  apply: (items: Item[]) => void;
  copy: (s: string) => void;
};
export function Share({ title, items, step, link, store, apply, copy }: Props) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [inbox, setInbox] = useState<Answer[]>([]);
  const snapshot: Snapshot = {
    title: mask(title),
    sections: compose(items)
      .filter((g) => g.title !== "To be confirmed")
      .map((g) => ({ ...g, lines: g.lines.map(mask) })),
    questions: questions(items).map((x) => ({ id: x.id, text: mask(x.text) })),
    next_step: mask(step),
  };
  const expired = link && Date.now() >= link.expires * 1000;
  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  }
  const refresh = () =>
    run(async () => {
      if (link)
        setInbox(
          await request(
            "/" + link.token + "/answers",
            "GET",
            undefined,
            link.owner,
          ),
        );
    });
  useEffect(() => {
    if (link && !expired) void refresh();
  }, [link?.token]);
  const url = location.origin + "/#/client/" + link?.token;
  return (
    <>
      {!link ? (
        <>
          <p>
            <ShieldCheck /> A copy of the client sections and up to five
            questions will be stored on this server for seven days. Anyone with
            the link can read and answer. No private notes or original message
            are included.
          </p>
          <details>
            <summary>Inspect the exact snapshot</summary>
            <p>{snapshot.title}</p>
            {snapshot.sections.map((g) => (
              <p key={g.title}>
                <b>{g.title}</b>
                <br />
                {g.lines.join(" • ")}
              </p>
            ))}
            {snapshot.questions.map((q) => (
              <p key={q.id}>{q.text}</p>
            ))}
            <p>{snapshot.next_step}</p>
          </details>
          <p>
            Keep this tab or enable device storage in My briefs to manage this
            link. Revoke it before clearing your data.
          </p>
          <button
            className="primary"
            disabled={
              busy || !(snapshot.sections.length || snapshot.questions.length)
            }
            onClick={() =>
              run(async () =>
                store({
                  ...(await request("", "POST", {
                    ...snapshot,
                    consent: true,
                  })),
                  source: snapshot,
                }),
              )
            }
          >
            Create 7-day link
          </button>
        </>
      ) : expired ? (
        <button onClick={() => store()}>Remove expired link</button>
      ) : (
        <>
          {location.hostname.match(/^(localhost|127\.0\.0\.1)$/) && (
            <p className="notice">
              This local link works only on this computer. A hosted server is
              needed for remote clients.
            </p>
          )}
          <small>
            Expires {date(link.expires)} · Snapshot stays unchanged after
            editing
          </small>
          <p>
            <a href={url} target="_blank" rel="noreferrer">
              Open shared copy ↗
            </a>
          </p>
          <div className="row wrap">
            <button className="primary" onClick={() => copy(url)}>
              <Copy />
              Copy link
            </button>
            <button disabled={busy} onClick={refresh}>
              <RefreshCcw />
              Check replies
            </button>
          </div>
          {JSON.stringify(snapshot) !== JSON.stringify(link.source) && (
            <p>
              Current draft differs from the shared version. Revoke and recreate
              to publish changes.
            </p>
          )}
          {!inbox.length && <p>No answers loaded yet.</p>}
          {inbox.map((r) => (
            <ReplyCard
              key={r.replyId}
              r={r}
              snapshot={link.source}
              items={items}
              apply={apply}
            />
          ))}
          <hr />
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                try {
                  await request(
                    "/" + link.token,
                    "DELETE",
                    undefined,
                    link.owner,
                  );
                } catch (e) {
                  if (!problem(e).includes("expired")) throw e;
                }
                store();
                setInbox([]);
              })
            }
          >
            Revoke link and delete answers
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}

export function ReplyCard({
  r,
  snapshot,
  items,
  apply,
}: {
  r: Answer;
  snapshot: Snapshot;
  items: Item[];
  apply: Props["apply"];
}) {
  const old = snapshot.questions.find((q) => q.id === r.id);
  const current = questions(items).find(
    (q) => q.id === r.id && mask(q.text) === old?.text,
  );
  return (
    <section key={r.replyId} className="diff">
      <strong>{old?.text}</strong>
      <p>{r.answer}</p>
      {current && excludedReply(r.answer, items) ? (
        <p className="notice">
          This reply mentions excluded work. Review the message in Changes
          before accepting.
        </p>
      ) : current ? (
        <button
          className="outline"
          onClick={() => {
            apply(
              items.map((x) =>
                x.id === current.id
                  ? {
                      id: x.id,
                      topic: x.topic,
                      kind: "Details",
                      text: answerLabel(x, r.answer),
                      quote: r.answer,
                      followUp: true,
                    }
                  : x,
              ),
            );
          }}
        >
          Accept as client detail
        </button>
      ) : (
        <small>Already answered or changed. Original preserved.</small>
      )}
    </section>
  );
}
