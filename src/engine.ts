export const samples = [
  {
    name: "Studio website",
    type: "Website",
    text: "We need a modern website for our yoga studio. Let visitors book a trial class. We’ll confirm by phone. Please don’t collect payment online. We’ll provide the photos.",
  },
  {
    name: "Brand identity",
    type: "Design",
    text: "Design a logo and three social templates for our coffee shop. We want a clean, playful look. I’ll send the brand colours. No printing for now. We need it by Friday.",
  },
  {
    name: "Video editing",
    type: "Video",
    text: "Cut two short reels for our product launch. I’ll send the footage. Please include captions. No background music. We need them ASAP.",
  },
];
export const types = ["Auto-detect", "Website", "Design", "Video", "General"];
export type Kind =
  | "Deliverables"
  | "Client responsibilities"
  | "Out of scope"
  | "Details"
  | "Unclear"
  | "Missing"
  | "Private notes";
export const sections: Kind[] = [
  "Deliverables",
  "Client responsibilities",
  "Out of scope",
  "Details",
  "Unclear",
  "Missing",
  "Private notes",
];
export type Item = {
  followUp?: boolean;
  id: string;
  kind: Kind;
  text: string;
  quote: string;
  impact?: string;
  topic: string;
  skip?: boolean;
};
export const uid = () => crypto.randomUUID();
export const open = (x: Item) => x.kind === "Unclear" || x.kind === "Missing";
export const negative = (s: string) =>
  /\b(no|not|never|avoid|exclude[ds]?|without|don['’]t|doesn['’]t|won['’]t|nahi)\b/i.test(
    s,
  );
export function classify(s: string) {
  return /reels?|footage|video/i.test(s)
    ? "Video"
    : /website|web page|landing page|booking/i.test(s)
      ? "Website"
      : /logo|brand|design/i.test(s)
        ? "Design"
        : "General";
}
export function analyse(s: string, type = classify(s), follow = false) {
  const items: Item[] = [];
  const add = (
    kind: Kind,
    text: string,
    quote: string,
    topic: string,
    impact = "",
  ) => items.push({ id: uid(), kind, text, quote, topic, impact });
  const ask = (topic: string, text: string, impact: string, quote = "") => {
    if (!items.some((x) => x.topic === topic && open(x)))
      add(quote ? "Unclear" : "Missing", text, quote, topic, impact);
  };
  for (const q of s
    .split(
      /(?<=[.!?;])\s+|\n+|,\s*(?=(?:but |no |don['’]t |without ))|\s+(?:but|and)\s+(?=(?:no |don['’]t |without ))/i,
    )
    .map((v) => v.trim())
    .filter(Boolean)) {
    const payment = /pay(?:ment|ments)?\b|deposit|checkout/i.test(q);
    const timing =
      /deadline|launch date|\bby (?:\d|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next)|asap|quickly|urgent|before |due /i.test(
        q,
      );
    const vague =
      /\b(modern|clean|simple|beautiful|premium|creative|nice|playful|minimal)\b/i.test(
        q,
      );
    const booking = /\bbook(?:ing|ings)?\b/i.test(q);
    const topic = payment
      ? "payment"
      : timing
        ? "deadline"
        : booking
          ? "booking"
          : /photos|images/i.test(q)
            ? "photos"
            : /footage/i.test(q)
              ? "footage"
              : /confirm by phone/i.test(q)
                ? "confirmation"
                : /website/i.test(q)
                  ? "website"
                  : /reels?/i.test(q)
                    ? "reels"
                    : /logo/i.test(q)
                      ? "logo"
                      : q.toLowerCase();
    if (negative(q)) {
      add("Out of scope", q, q, topic);
      continue;
    }
    if (
      /\b(i|we)(?:['’]ll| will| can| shall)\s+(?:send|supply|provide|confirm|share|handle|give)/i.test(
        q,
      )
    ) {
      add("Client responsibilities", q, q, topic);
      continue;
    }
    if (/\?|maybe|possibly|might|would be nice/i.test(q)) {
      ask(
        topic,
        "Should we include “" + q + "” in the agreed work?",
        "Confirm this before adding it to the estimate.",
        q,
      );
      continue;
    }
    if (booking) {
      add(
        "Deliverables",
        /let visitors book a trial class/i.test(q)
          ? "Allow visitors to request a trial class."
          : q,
        q,
        topic,
      );
      if (!/live slots|available slots|preferred time/i.test(q))
        ask(
          "scheduling",
          "Should visitors suggest a time or choose an available slot?",
          "A form leaves scheduling to staff. Live slots need availability data and double-booking checks.",
          q,
        );
    } else if (
      timing &&
      /asap|quickly|urgent|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next/i.test(
        q,
      )
    ) {
      ask(
        "deadline",
        "What exact delivery date works for you?",
        "A firm date determines the review window and production schedule.",
        q,
      );
      if (/website/i.test(q)) add("Deliverables", "Website", q, "website");
    } else if (timing || /budget|₹|\$/.test(q)) add("Details", q, q, topic);
    else if (
      /website|logo|reels?|design |build |create |edit |develop |make |add |include |need |landing page|deposit|payment|produce |write /i.test(
        q,
      )
    ) {
      add(
        "Deliverables",
        q
          .replace(
            /\b(modern|clean|simple|premium|minimal)\s+(?=website\b)/gi,
            "",
          )
          .replace(/\bshort\s+(?=reels?\b)/gi, ""),
        q,
        topic,
      );
    } else if (!vague)
      ask(
        topic,
        "What should we agree on for “" + q + "”?",
        "Clarify the intended outcome before committing to work.",
        q,
      );
    if (vague)
      ask(
        "style",
        "Which visual references best match the look you want?",
        "A reference helps avoid extra design revisions.",
        q,
      );
    if (/short reels?/i.test(q))
      ask(
        "length",
        "How long should each reel be?",
        "Duration affects footage selection and editing time.",
        q,
      );
  }
  if (!follow) {
    if (type === "Website" && !/pages?\b/i.test(s))
      ask(
        "pages",
        "Which pages should the website include?",
        "More distinct layouts require additional design and testing.",
      );
    if (items.some((x) => x.topic === "scheduling"))
      ask(
        "destination",
        "Where should booking requests go?",
        "An email inbox and an integrated booking system require different setup.",
      );
    if (type === "Design")
      ask(
        "formats",
        "Which file formats and sizes do you need?",
        "Print and digital assets have different export requirements.",
      );
    if (type === "Video" && !/vertical|landscape|9:16/i.test(s))
      ask(
        "format",
        "What aspect ratio should we deliver?",
        "Additional formats may require reframing each cut.",
      );
    if (!items.some((x) => x.topic === "deadline"))
      ask(
        "deadline",
        "When do you need the project delivered?",
        "A target date sets the available time for production and review.",
      );
    if (type === "General")
      ask(
        "outcome",
        "What will count as a finished result?",
        "Acceptance criteria define the handover.",
      );
  }
  const excluded = items.filter((x) => x.kind === "Out of scope");
  for (const x of items) {
    if (
      x.kind === "Deliverables" &&
      excluded.some((y) => x.topic === y.topic)
    ) {
      x.kind = "Unclear";
      x.text = "Should we include or exclude this work?";
      x.impact =
        "The request also excludes this topic. Resolve the conflict before adding a task.";
    }
  }
  const order = [
    "scheduling",
    "length",
    "pages",
    "destination",
    "deadline",
    "formats",
    "format",
    "style",
  ];
  const rank = (x: Item) => (open(x) ? order.indexOf(x.topic) + 1 : 20);
  return items.sort((a, b) => rank(a) - rank(b));
}
export function questions(items: Item[]) {
  return items.filter((x) => open(x) && !x.skip).slice(0, 5);
}
export function compose(items: Item[]) {
  return sections
    .slice(0, 4)
    .map((title) => ({
      title: String(title),
      lines: items.filter((x) => x.kind === title).map((x) => x.text),
    }))
    .concat([
      { title: "To be confirmed", lines: questions(items).map((x) => x.text) },
    ])
    .filter((g) => g.lines.length);
}
export function printText(name: string, items: Item[]) {
  return [
    name,
    "Draft for confirmation",
    ...compose(items).map(
      (g) => g.title + "\n" + g.lines.map((t) => "• " + t).join("\n"),
    ),
  ].join("\n\n");
}
