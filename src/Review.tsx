import { useState } from "react";
import { open, type Item } from "./engine";
import { sitePages, readiness } from "./decisions";
import "./review.css";

const cues: Record<string, RegExp> = {
  style: /modern|clean|professional|simple|beautiful|sleek/i,
  deadline: /quickly|asap|soon|urgent\w*|next week/i,
  scheduling: /booking|schedule|appointments?/i,
  website: /website|landing page/i,
};
export function Evidence({
  source,
  items,
  focus = "",
  jump,
}: {
  source: string;
  items: Item[];
  focus?: string;
  jump?: (item: Item) => void;
}) {
  const ranges = items
    .flatMap((x) => {
      if (!x.quote || x.followUp) return [];
      const start = source.indexOf(x.quote);
      if (start < 0) return [];
      const cue = cues[x.topic]?.exec(x.quote);
      const a = start + (cue?.index ?? 0);
      return [{ a, b: a + (cue?.[0] || x.quote).length, x }];
    })
    .sort(
      (a, b) =>
        Number(b.x.id === focus) - Number(a.x.id === focus) ||
        Number(open(b.x)) - Number(open(a.x)) ||
        a.b - a.a - (b.b - b.a),
    );
  const accepted: typeof ranges = [];
  for (const r of ranges)
    if (!accepted.some((t) => t.a < r.b && t.b > r.a)) accepted.push(r);
  let end = 0;
  return (
    <p className="source woven" id={jump ? "source" : undefined}>
      {accepted
        .sort((a, b) => a.a - b.a)
        .map(({ a, b, x }) => {
          const before = source.slice(end, a);
          end = b;
          return (
            <span key={x.id}>
              {before}
              <mark
                title={x.text}
                data-active={focus === x.id}
                data-kind={x.kind}
                role={jump ? "button" : undefined}
                tabIndex={jump ? 0 : undefined}
                onClick={() => {
                  if (!window.getSelection()?.toString()) jump?.(x);
                }}
                onKeyDown={(e) => {
                  if (jump && ["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    jump(x);
                  }
                }}
              >
                {source.slice(a, b)}
              </mark>
            </span>
          );
        })}
      {source.slice(end)}
    </p>
  );
}
export function Progress({
  stage,
  items,
  source,
  comparing,
  accept,
}: {
  items: Item[];
  source: string;
  stage: string;
  comparing: boolean;
  accept: () => void;
}) {
  const issues = items.filter(open);
  const tasks = items.filter((x) => x.kind === "Deliverables").length,
    excluded = items.filter((x) => x.kind === "Out of scope").length;
  return (
    <div className="scan">
      <small className="scanStatus" aria-live="polite">
        {comparing ? "Evidence checked · Comparing four readings…" : stage}
      </small>
      <div className="rail" aria-hidden="true">
        <i />
        <i className={!comparing ? "live" : ""} />
        {comparing && <i className="live" />}
      </div>
      <h3>{comparing ? "Source checked" : "Provisional findings"}</h3>
      <Evidence items={items} source={source} />
      <p>
        {tasks} deliverable{tasks === 1 ? "" : "s"} · {issues.length} open
        question{issues.length === 1 ? "" : "s"} · {excluded} exclusion
        {excluded === 1 ? "" : "s"}
      </p>
      {issues.slice(0, 3).map((x) => (
        <details key={x.id}>
          <summary>{x.text}</summary>
          {x.impact || x.quote || "Confirm with the client."}
        </details>
      ))}
      <button onClick={accept}>
        {comparing ? "Continue without reader votes" : "Use quick results"}
      </button>
    </div>
  );
}

export function Builder({
  items,
  answer,
  source,
}: {
  items: Item[];
  answer: (x: Item, text?: string) => void;
  source: string;
}) {
  const drivers = readiness(items).drivers;
  const pages = items.find((x) => open(x) && x.topic === "pages");
  const [draft, setDraft] = useState<string[]>([]);
  const groups = [
    ["Deliverables", "Work"],
    ["Client responsibilities", "Client"],
    ["Details", "Details"],
    ["Out of scope", "Excluded"],
    ["Open", "Open"],
  ]
    .map(([kind, title]) => ({
      title,
      n: items.filter((x) => (kind === "Open" ? open(x) : x.kind === kind))
        .length,
    }))
    .filter((g) => g.n);
  const priorities = drivers
    .flatMap((d) => (d.issue && !d.issue.skip ? [{ ...d, item: d.issue }] : []))
    .slice(0, 3);
  return (
    <div className="builder">
      <h3>Scope at a glance</h3>
      <div className="rail">
        {groups.map((g) => (
          <i key={g.title} style={{ flex: g.n }} />
        ))}
      </div>
      <div className="legend">
        {groups.map((g) => (
          <small key={g.title}>
            {g.n} {g.title}
          </small>
        ))}
      </div>
      {!!priorities.length && (
        <>
          <h4>Clarify first</h4>
          <small>Estimated points if the whole topic is settled</small>
        </>
      )}
      {priorities.map((d) => (
        <button
          className="priority"
          key={d.topic}
          onClick={() => answer(d.item)}
        >
          <span>{d.item.text}</span>
          <b>{d.conflict ? "Conflict" : "+" + d.gain}</b>
        </button>
      ))}
      {pages && (
        <details>
          <summary>Sketch a sitemap · {draft.length} selected</summary>
          <p>
            Pick pages to propose. A mention in the request may also be an
            exclusion.
          </p>
          <div className="branches">
            {sitePages.map((name) => (
              <button
                key={name}
                aria-pressed={draft.includes(name)}
                onClick={() =>
                  setDraft((d) =>
                    d.includes(name)
                      ? d.filter((v) => v !== name)
                      : [...d, name],
                  )
                }
              >
                {name}{" "}
                <small>
                  {new RegExp("\\b" + name + "\\b", "i").test(source)
                    ? "mentioned"
                    : "idea"}
                </small>
              </button>
            ))}
          </div>
          {draft.length > 0 && (
            <div className="mapTree" aria-label="Proposed sitemap">
              <strong>Website</strong>
              <ul>
                {draft.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          )}
          {draft.length > 0 && (
            <button onClick={() => answer(pages, "Pages: " + draft.join(", "))}>
              Review proposed pages →
            </button>
          )}
        </details>
      )}
    </div>
  );
}
