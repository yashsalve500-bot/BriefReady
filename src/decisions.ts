import type { Item } from "./engine";

const priority: Record<string, number> = {
  deadline: 5,
  platform: 5,
  roles: 5,
  inventory: 4,
  fulfilment: 5,
  payments: 5,
  frequency: 5,
  screens: 5,
  identity: 5,
  reference: 4,
  pages: 5,
  scheduling: 5,
  features: 5,
  booking: 5,
  website: 5,
  budget: 4,
  length: 5,
  form_destination: 4,
  outcome: 4,
  format: 3,
  formats: 3,
  content: 3,
  style: 1,
};
const unresolved = (x: Item) => x.kind === "Missing" || x.kind === "Unclear";
export function readiness(items: Item[]) {
  const groups = new Map<string, Item[]>();
  for (const x of items)
    if (x.kind !== "Private notes")
      groups.set(x.topic, [...(groups.get(x.topic) || []), x]);
  const topics = Array.from(groups, ([topic, rows]) => {
    const conflict =
      rows.some((x) =>
        /conflict|multiple delivery|contradict/i.test(x.impact || ""),
      ) ||
      (rows.some((x) => x.kind === "Out of scope") &&
        rows.some(
          (x) => x.kind === "Deliverables" && !/deposit/i.test(x.text),
        ));
    const issue = rows.find(unresolved);
    return {
      topic,
      weight: conflict ? 7 : priority[topic] || 2,
      issue,
      conflict,
      settled: !issue && !conflict,
    };
  });
  const total = topics.reduce((n, x) => n + x.weight, 0);
  const done = topics.filter((x) => x.settled);
  const points = done.reduce((n, x) => n + x.weight, 0);
  const score = total ? Math.round((100 * points) / total) : 0;
  const drivers = topics
    .filter((x) => !x.settled)
    .sort((a, b) => b.weight - a.weight)
    .map((x) => ({
      ...x,
      gain: Math.round((100 * (points + x.weight)) / total) - score,
    }));
  const conflict = drivers.some((x) => x.conflict);
  const task = items.some((x) => x.kind === "Deliverables");
  return {
    score,
    settled: done.length,
    total: topics.length,
    drivers,
    label: conflict
      ? "Resolve a conflict"
      : !task
        ? "Define deliverables"
        : drivers.some((x) => x.weight >= 4)
          ? "Needs clarification"
          : drivers.length
            ? "Review remaining details"
            : "Ready for review",
  };
}
const choices: Record<string, string[]> = {
  usage: ["Digital channels only", "Print and digital applications"],
  concepts: ["One initial direction", "Two distinct concepts for review"],
  footage: ["Client supplies the footage", "Filming is part of production"],
  scheduling: [
    "Request a time, then wait for staff confirmation",
    "Choose a live slot with availability checks",
  ],
  style: [
    "A minimal layout with restrained colours",
    "A bold visual direction with distinctive typography",
    "Mobile-first navigation and performance",
  ],
  deadline: ["A fixed launch date", "A flexible target after feedback"],
  pages: ["A single scrolling page", "Separate pages for each service"],
  features: [
    "A read-only information site",
    "A site with forms or interactive services",
  ],
  length: [
    "A short teaser under 15 seconds",
    "A longer cut with a complete story",
  ],
  form_destination: ["Deliver to a team inbox", "Send to the client’s CRM"],
  destination: [
    "Notify the team by email",
    "Send requests to a booking system",
  ],
  content: [
    "Client supplies final copy",
    "Writing and revision are part of the work",
  ],
  formats: [
    "Digital assets for screens",
    "Print-ready artwork with source files",
  ],
  format: ["Vertical social video", "Landscape video for web"],
  hosting: ["Client handles deployment", "Builder deploys to an agreed host"],
  budget: ["Fixed spending limit", "Indicative range with flexible scope"],
  revisions: [
    "One consolidated review",
    "Multiple rounds with stakeholder feedback",
  ],
  payment: ["No payment processing", "Collect an agreed deposit only"],
  outcome: [
    "Approval after a client review",
    "Acceptance against specific requirements",
  ],
};
export function interpretations(x: Item) {
  if (!unresolved(x)) return [];
  if (x.readings?.length && x.readings.length >= 2) return x.readings;
  if (/which deadline is correct/i.test(x.text))
    return x.text.split("? ").slice(1).join("? ").split(" / ");
  return choices[x.topic] || [];
}
export const scopeTerms: Record<string, RegExp> = {
  newsletter: /\bnewsletters?\b/i,
  contact_form: /\bcontact form\b/i,
  printing: /\bprinting\b/i,
  music: /\bmusic\b/i,
  store: /\b(?:shop|online store)\b/i,
  captions: /\b(?:captions?|subtitles?)\b/i,
};
export function excludedReply(text: string, items: Item[]) {
  if (paymentConflict(text, items)) return true;
  if (/\b(no|without|not|don['’]t|never|avoid)\b|नहीं/i.test(text)) return false;
  return items.some(
    (x) =>
      x.kind === "Out of scope" &&
      Object.values(scopeTerms).some((re) => re.test(x.text) && re.test(text)),
  );
}
export const sitePages = [
  "Home",
  "About",
  "Services",
  "Menu",
  "Gallery",
  "Classes",
  "Booking",
  "Portfolio",
  "Contact",
  "FAQ",
  "Blog",
  "Pricing",
  "Shop",
];
export function paymentConflict(text: string, items: Item[]) {
  return (
    /payment|checkout|deposit|भुगतान|पेमेंट/i.test(text) &&
    !/\b(no|without|not|don['’]t|never|avoid)\b|नहीं/i.test(text) &&
    items.some(
      (x) =>
        x.kind === "Out of scope" &&
        /payment|checkout|deposit|भुगतान|पेमेंट/i.test(x.text),
    )
  );
}
export function guardReason(item: Item, existing: Item[], answer = false) {
  if (unresolved(item) || item.kind === "Private notes") return "";
  const old = existing.find((x) => x.id === item.id);
  if (old && old.text === item.text && old.kind === item.kind) return "";
  if (excludedReply(item.text, existing) && item.kind !== "Out of scope")
    return "This conflicts with an exclusion. Review it in Changes.";
  if (
    item.kind === "Deliverables" &&
    existing.some(
      (x) =>
        x.kind === "Out of scope" &&
        (x.topic === item.topic ||
          (/payment|checkout|deposit/i.test(x.text) &&
            /payment|checkout|deposit/i.test(item.text))),
    )
  )
    return "This conflicts with an exclusion. Review it in Changes.";
  if (answer) return "";
  if (
    item.kind === "Deliverables" &&
    /\b(we|i)(?:['’]ll| will)\s+(?:provide|send|supply|confirm)\b/i.test(
      item.text,
    )
  )
    return "This looks like a client responsibility.";
  if (
    !item.quote ||
    item.text.trim() !== item.quote.trim() ||
    (old && old.kind !== item.kind)
  )
    return "This change is not established by the original evidence.";
  return "";
}
export function checkReply(text: string, items: Item[]) {
  const facts = items
    .filter(
      (x) =>
        x.kind !== "Private notes" &&
        !unresolved(x) &&
        x.kind !== "Out of scope",
    )
    .map((x) => x.text)
    .join(" ")
    .toLowerCase();
  // Compare complete values so a confirmed $500 cannot justify a $50 offer.
  const values = (s: string) =>
    s.match(
      /(?:[₹$£€]\s*)?\d+(?:[.,]\d+)*(?:\s*(?:(?:days?|weeks?|months?|hours?|k)\b|%))?|\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow)\b/gi,
    ) ?? [];
  const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, "");
  const confirmed = new Set(values(facts).map(normalize));
  const body = text.replace(/^[ \t]*\d{1,2}[.)][ \t]+/gm, "");
  const hits = values(body).filter((t) => !confirmed.has(normalize(t)));
  const flags: string[] = [];
  if (hits.length)
    flags.push(
      "Check unconfirmed dates or amounts — " + [...new Set(hits)].join(", "),
    );
  if (/\b(asap|quickly|soon|unlimited|guaranteed)\b/i.test(text))
    flags.push("Replace vague timing or open-ended promises with a question.");
  if (
    /payment|checkout|deposit/i.test(text) &&
    items.some(
      (x) =>
        x.kind === "Out of scope" && /payment|checkout|deposit/i.test(x.text),
    )
  )
    flags.push("Check the payment exclusion before sending.");
  return flags;
}
export function chatMessages(raw: string) {
  const entries: { speaker: string; text: string }[] = [];
  for (const line of raw.replace(/[\u200e\u200f\u202f]/g, " ").split(/\r?\n/)) {
    const m = line
      .trim()
      .match(
        /^\[?\d{1,4}[./-]\d{1,2}[./-]\d{1,4},?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?\]?\s*(?:-\s*)?([^:\n]{1,80}):\s*(.*)$/i,
      );
    if (m) entries.push({ speaker: m[1].trim(), text: m[2] });
    else if (entries.length && !/^\[?\d{1,4}[./-]\d/.test(line.trim()))
      entries[entries.length - 1].text += "\n" + line;
  }
  return entries.filter(
    (x) =>
      x.text.trim() &&
      !/^(<media omitted>|image omitted|audio omitted)/i.test(x.text),
  );
}
