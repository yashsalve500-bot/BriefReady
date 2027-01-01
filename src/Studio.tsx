import { clientReport } from "./report";
import { PdfButton } from "./PdfButton";
import { useState } from "react";
import { sitePages, readiness, interpretations, checkReply } from "./decisions";
import { type Item, questions, open, printText } from "./engine";
import {
  Check,
  Copy,
  FileDown,
  GitBranch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
export function Meter({
  items,
  jump,
}: {
  items: Item[];
  jump: (x: Item) => void;
}) {
  const score = readiness(items);
  return (
    <section className="meter">
      <div className="meterTop">
        <div
          className="donut"
          style={
            {
              "--fill": score.score + "%",
              background:
                "conic-gradient(var(--green) var(--fill), var(--line) 0)",
            } as React.CSSProperties
          }
        >
          <b>{score.total ? score.score + "%" : "—"}</b>
        </div>
        <div>
          <small>Brief readiness</small>
          <h3>{score.label}</h3>
          <small>
            {score.settled} of {score.total} topics settled
          </small>
        </div>
      </div>
      <details>
        <summary>What changes the score?</summary>
        <p>
          Share of settled topic weights. Core scope and timing carry 5 points,
          conflicts 7 and style 1. Deferred questions remain unresolved. This is
          a planning aid, not approval.
        </p>
        {score.drivers.slice(0, 4).map((d) => (
          <button key={d.topic} onClick={() => d.issue && jump(d.issue)}>
            <span>+{d.gain}</span>
            {d.issue?.text || "Review conflicting commitments"}
          </button>
        ))}
      </details>
    </section>
  );
}
export function Readings({ item }: { item: Item }) {
  const choices = interpretations(item);
  const panel = item.panel;
  if (choices.length < 2) return null;
  return (
    <details className="readings">
      <summary>
        <Sparkles /> {choices.length}{" "}
        {item.kind === "Missing" ? "answer ideas" : "possible interpretations"}
        {panel &&
          (panel.votes.filter(Boolean).length > 1
            ? " · Split vote"
            : panel.unsure === panel.responded
              ? " · No clear reading"
              : " · View votes")}
      </summary>
      {panel ? (
        <p>
          {panel.votes.filter(Boolean).length > 1
            ? "Readers disagree"
            : panel.unsure === panel.responded
              ? "Insufficient context"
              : "Reader preferences"}{" "}
          · {panel.responded}/4 same-model replies · {panel.unsure} undecided.
          Votes do not establish client intent.
        </p>
      ) : (
        <p>Consider these alternatives before quoting. None is selected.</p>
      )}
      {choices.map((v, i) => (
        <div key={i}>
          <b>{String.fromCharCode(65 + i)}</b>
          {v}
          {panel && (
            <small>
              <progress max={panel.responded} value={panel.votes[i]} />{" "}
              {panel.votes[i]} votes
            </small>
          )}
        </div>
      ))}
    </details>
  );
}

export function Toolbox({
  title,
  items,
  source,
  step,
  setStep,
  copy,
}: {
  title: string;
  items: Item[];
  source: string;
  step: string;
  setStep: (v: string) => void;
  copy: (s: string) => void;
}) {
  const [draft, setDraft] = useState(() =>
    [
      "Thanks for the request. Could you confirm the following before I estimate the work?",
      ...questions(items).map((x, i) => i + 1 + ". " + x.text),
    ].join("\n"),
  );
  const flags = checkReply(draft, items);
  const [format, setFormat] = useState("Text");
  const doc = printText(title, items) + "\n\n" + step;
  const formatted = doc
    .split("\n")
    .map((l) =>
      !l ||
      l.startsWith("•") ||
      l === step ||
      l === "Draft for confirmation" ||
      format === "Text"
        ? l
        : format === "WhatsApp"
          ? "*" + l + "*"
          : "## " + l,
    )
    .join("\n");
  const names = sitePages;
  return (
    <div className="toolbox">
      <section className="pdfReports">
        <h3>PDF reports</h3>
        <p>
          The client brief includes the client preview and closing message.
          Check for personal details before sharing.
        </p>
        <PdfButton primary report={clientReport(title, items, step)} />
        <div>
          <h3>Freelancer report · Private</h3>
          <p>
            Includes readiness, unresolved decisions, assumptions, private notes
            and the original request. Keep this copy private.
          </p>
          <PdfButton
            report={{ kind: "freelancer", title, items, source, step }}
          />
        </div>
      </section>
      <h3>Client handoff</h3>
      <label className="stack">
        Closing message
        <textarea
          value={step}
          maxLength={500}
          onChange={(e) => setStep(e.target.value)}
        />
      </label>
      <div className="row">
        <select
          aria-label="Copy format"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          {["Text", "WhatsApp", "Markdown"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <button onClick={() => copy(formatted)}>
          <Copy />
          Copy brief
        </button>
      </div>
      <h3>Reply check</h3>
      <textarea
        aria-label="Reply draft"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      {flags.map((x) => (
        <p key={x} className="notice">
          {x}
        </p>
      ))}
      <small>
        Checks for dates, amounts, vague promises and payment exclusions. Review
        before sending.
      </small>
      <button disabled={!draft.trim()} onClick={() => copy(draft)}>
        <Copy />
        Copy reply
      </button>
      {/website|web site|landing page/i.test(source) && (
        <details>
          <summary>Draft sitemap</summary>
          <p>Page names found in the source. Confirm each before quoting.</p>
          {names.map((n) => (
            <div key={n} className="row">
              {n}
              <small>
                {new RegExp("\\b" + n + "\\b", "i").test(source)
                  ? "Mentioned"
                  : "Suggestion only"}
              </small>
            </div>
          ))}
        </details>
      )}
      <details>
        <summary>Improve my own request</summary>
        <p>{source}</p>
        <button
          onClick={() =>
            copy(
              [
                source,
                ...items
                  .filter(
                    (x) => x.followUp && !open(x) && x.kind !== "Private notes",
                  )
                  .map((x) => x.text),
                ...(questions(items).length
                  ? ["Still to decide", ...questions(items).map((x) => x.text)]
                  : []),
              ].join("\n"),
            )
          }
        >
          Copy request with answers
        </button>
      </details>
      <details>
        <summary>Private working copy</summary>
        <p>
          Includes private notes, assumptions and the original request. For your
          own use only.
        </p>
        <button onClick={() => window.print()}>
          <FileDown />
          Print private working copy
        </button>
        <div className="internalPrint">
          <h2>{title} · Internal</h2>
          <p>{source}</p>
          {items.map((x) => (
            <p key={x.id}>
              {x.kind} — {x.text} {x.impact}
            </p>
          ))}
        </div>
      </details>
    </div>
  );
}
export function Versions({
  history,
  restore,
}: {
  history: Item[][];
  restore: (x: Item[]) => void;
}) {
  return (
    <>
      {!history.length && <p>Past versions appear after your first edit.</p>}
      {history.map((v, i) => (
        <details key={i}>
          <summary>
            <GitBranch /> Version {history.length - i} · {v.length} items
          </summary>
          {v.map((x) => (
            <p key={x.id}>
              {x.kind} — {x.text}
            </p>
          ))}
          <button className="outline" onClick={() => restore(v)}>
            Restore these decisions
          </button>
        </details>
      ))}
    </>
  );
}
export function Trust({
  report,
}: {
  report: Array<{ name: string; pass: boolean }>;
}) {
  return (
    <>
      <p>
        <ShieldCheck /> Browser rules · {report.filter((x) => x.pass).length} of{" "}
        {report.length} live checks passed
      </p>
      <p>
        Fixed examples run on this device. This checks expected classifications,
        not real-world model accuracy.
      </p>
      {report.map((x) => (
        <div className="row diff" key={x.name}>
          {x.name}
          {x.pass ? <Check /> : "Review failed"}
        </div>
      ))}
    </>
  );
}
