import { analyse, samples, compose, questions } from "./engine.ts";
import fixtures from "../tests/parity.json" with { type: "json" };
const labels: Record<string, [string, string?, string?]> = {
  "Studio website": ["trial class", "phone", "payment"],
  "Brand identity": ["social templates", "colours", "printing"],
  "Video editing": ["captions", "footage", "music"],
  "A rush launch": ["website"],
  "Bakery orders": ["bakery", "photos"],
  "Running club": ["log routes", undefined, "paid memberships"],
  "The changing checkout": ["website", undefined, "payment"],
  "Pottery launch": ["upi", "photos"],
  "Lunch specials": ["every weekday", "photos"],
  "An app idea": ["app"],
  "Barber appointments": ["time slot", undefined, "deposits"],
  "A coach’s wish list": ["training schedule", "timetable"],
  "Gallery opening": ["contact form", "curator", "payment"],
  "Textile label": ["svg"],
  "My first dance class": ["website", "phone"],
};
export const logoCase =
  "Design a logo for Leaf Studio. Deliver SVG and PNG by 12 May. Budget ₹8,000. We’ll provide the colours. No printing. Actually, deliver by 19 May instead.";
export function checks() {
  const classifications = fixtures.map((c) => {
    const rows = analyse(c.request, c.category);
    return {
      name: c.request,
      pass: !!(
        (Object.keys(c.expected).length || !rows.length) &&
        Object.entries(c.expected).every(
          ([key, val]) =>
            rows.filter((x) => x.topic === key).length === 1 &&
            rows.find((x) => x.topic === key)?.kind === val,
        ) &&
        !rows.some(
          (x) =>
            c.absent?.includes(x.topic) ||
            (x.kind === "Deliverables" &&
              c.forbidden &&
              new RegExp(c.forbidden, "i").test(x.text)),
        )
      ),
    };
  });
  const library = samples.map((s) => {
    const rows = analyse(s.text, s.type);
    const [task, owner, exclude] = labels[s.name] || ["unlabelled"];
    const match = (kind: string, word: string) =>
      rows.some((x) => x.kind === kind && x.text.toLowerCase().includes(word));
    return {
      name: s.name,
      pass:
        match("Deliverables", task) &&
        (!owner || match("Client responsibilities", owner)) &&
        (!exclude ||
          (match("Out of scope", exclude) &&
            !match("Deliverables", exclude))) &&
        rows.every((x) => !x.quote || s.text.includes(x.quote)),
    };
  });
  const logo = analyse(logoCase, "Design"),
    studio = analyse(samples[0].text, "Website"),
    groups = compose(studio);
  const protections = [
    {
      name: "Preserve formats independently of conflicting dates",
      pass:
        logo.some(
          (x) =>
            x.kind === "Deliverables" &&
            /SVG and PNG/.test(x.text) &&
            !x.text.includes("May"),
        ) && logo.some((x) => x.topic === "deadline" && x.kind === "Unclear"),
    },
    {
      name: "Rank booking before styling",
      pass: questions(studio)[0]?.topic === "scheduling",
    },
    {
      name: "Keep additional questions visible after the first five",
      pass:
        groups.some((g) => g.title === "Also unresolved") &&
        questions(studio).length === 5,
    },
    {
      name: "Keep payment out of the task checklist",
      pass:
        groups.some(
          (g) =>
            g.title === "Out of scope" &&
            g.lines.some((t) => t.includes("payment")),
        ) &&
        !studio.some(
          (x) => x.kind === "Deliverables" && x.text.includes("payment"),
        ),
    },
  ];
  return {
    "Classification and exclusions": classifications,
    "Sample tasks, owners and quotes": library,
    "Scope and handoff": protections,
  };
}
