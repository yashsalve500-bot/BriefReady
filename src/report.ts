import { compose, open, questions, type Item } from "./engine.ts";
import { readiness, interpretations } from "./decisions.ts";

export type Group = { title: string; lines: string[] };
export type ClientReport = {
  kind: "client";
  title: string;
  groups: Group[];
  step: string;
};
export type Report =
  | ClientReport
  | {
      kind: "freelancer";
      title: string;
      items: Item[];
      step: string;
      source: string;
    };

export function clientReport(
  title: string,
  items: Item[],
  step: string,
): ClientReport {
  const visible = items.filter(
    (x) => !x.assumption && x.kind !== "Private notes",
  );
  return { kind: "client", title, groups: compose(visible), step };
}

export type Row = { text: string; notes?: string[] };
export type Chapter = { title: string; rows: Row[] };
export function outline(report: Report) {
  const internal = report.kind === "freelancer";
  const items = internal
    ? report.items.filter((x) => !x.assumption && x.kind !== "Private notes")
    : [];
  const groups = internal
    ? compose(items).filter(
        (g) => g.title !== "To be confirmed" && g.title !== "Also unresolved",
      )
    : report.groups;
  const chapters: Chapter[] = groups.map((g) => ({
    title: g.title,
    rows: g.lines.map((text) => ({ text })),
  }));
  const score = internal ? readiness(items) : undefined;
  if (internal && score) {
    const selected = questions(items);
    const risks: Row[] = [];
    for (const d of score.drivers) {
      const related = items.filter((x) => x.topic === d.topic);
      if (d.conflict)
        risks.push({
          text: "Conflicting scope",
          notes: related.map((x) => x.text),
        });
      for (const x of related.filter(open)) {
        const status = x.skip
          ? "Deferred"
          : selected.includes(x)
            ? "In client brief"
            : "Additional question";
        const options = interpretations(x);
        risks.push({
          text: x.text,
          notes: [
            [x.kind, status].join("  /  "),
            x.impact || "",
            x.quote ? "Evidence — " + x.quote : "",
            ...(options.length
              ? ["Possible meanings — " + options.join("  /  ")]
              : []),
          ].filter(Boolean),
        });
      }
    }
    if (risks.length)
      chapters.push({ title: "Risks and open decisions", rows: risks });
    const privateRows = report.items
      .filter((x) => x.assumption || x.kind === "Private notes")
      .map((x) => ({
        text: x.text,
        notes: [x.assumption ? "Unverified assumption" : "Private note"],
      }));
    if (privateRows.length)
      chapters.push({
        title: "Private notes and assumptions",
        rows: privateRows,
      });
  }
  if (report.step.trim())
    chapters.push({
      title: internal ? "Client closing message" : "Next step",
      rows: [{ text: report.step }],
    });
  if (internal && report.source.trim())
    chapters.push({
      title: "Original request",
      rows: [{ text: report.source }],
    });
  return { chapters: chapters.filter((c) => c.rows.length), score };
}

export function filename(report: Report) {
  const name = Array.from(
    report.title.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-"),
  )
    .slice(0, 64)
    .join("")
    .replace(/^-+|-+$/g, "");
  return (
    [
      "BriefReady",
      name,
      report.kind === "client" ? "client-brief" : "PRIVATE-freelancer",
    ]
      .filter(Boolean)
      .join("-") + ".pdf"
  );
}
