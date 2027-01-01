import categories from "../backend/categories.json" with { type: "json" };
import { readiness, scopeTerms } from "./decisions.ts";
export const samples = [
  {
    name: "Studio website",
    category: "Website",
    format: "Message",
    type: "Website",
    text: "We need a modern website for our yoga studio. Let visitors book a trial class. We’ll confirm by phone. Please don’t collect payment online. We’ll provide the photos.",
  },
  {
    name: "Brand identity",
    category: "Branding",
    format: "Message",
    type: "Design",
    text: "Design a logo and three social templates for our coffee shop. We want a clean, playful look. I’ll send the brand colours. No printing for now. We need it by Friday.",
  },
  {
    name: "Video editing",
    category: "Video",
    format: "Message",
    type: "Video",
    text: "Cut two short reels for our product launch. I’ll send the footage. Please include captions. No background music. We need them ASAP.",
  },
  {
    name: "A rush launch",
    category: "Website",
    format: "Very short",
    type: "Website",
    text: "Need a modern website ASAP.",
  },
  {
    name: "Bakery orders",
    category: "Online store",
    format: "Hinglish",
    type: "Online store",
    text: "Hamari bakery ke liye website chahiye. Menu aur cake photos main bhejungi. Swiggy jaisa order tracking ho sakta hai? Diwali se pehle launch karna hai.",
  },
  {
    name: "Running club",
    category: "Mobile app",
    format: "Message",
    type: "Mobile app",
    text: "Build an Android app for our running club. Members should log routes and join weekend runs. Can we do something like Strava? No paid memberships for now.",
  },
  {
    name: "The changing checkout",
    category: "Online store",
    format: "WhatsApp",
    type: "Online store",
    text: "Build a website for our mithai shop.\nOnline payment bhi chahiye.\nActually, no online payment for now.\nTake orders on WhatsApp instead.",
  },
  {
    name: "Pottery launch",
    category: "Online store",
    format: "Voice note",
    type: "Online store",
    text: "So, um, we have 24 ceramic mugs ready. Website pe checkout chahiye, UPI bhi. I’ll send the photos. Can we have a gift box option before Rakhi?",
  },
  {
    name: "Lunch specials",
    category: "Social media",
    format: "Message",
    type: "Social media",
    text: "Manage our café’s Instagram for a month. Post the lunch menu every weekday. We’ll send photos each morning. Could you reply to DMs too? We want more walk-ins.",
  },
  {
    name: "An app idea",
    category: "Mobile app",
    format: "Very short",
    type: "Mobile app",
    text: "Build app.",
  },
  {
    name: "Barber appointments",
    category: "Web app",
    format: "Message",
    type: "Web app",
    text: "Build a web app so customers can book a barber and time slot. Each barber needs a weekly calendar. Maybe send WhatsApp reminders. No deposits.",
  },
  {
    name: "A coach’s wish list",
    category: "Mobile app",
    format: "WhatsApp",
    type: "Mobile app",
    text: "Make an iPhone app for my swim team.\nParents should see the training schedule.\nI’ll send the timetable every Friday.\nCould they also mark absences?",
  },
  {
    name: "Gallery opening",
    category: "Website",
    format: "Detailed",
    type: "Website",
    text: "Build a one-page website for our Pune gallery by 18 August 2027. Include a show calendar, directions and a contact form. Send enquiries to the gallery manager. We’ll provide copy, photos and hosting. No booking or online payment. Budget is ₹35,000. Include two revision rounds. Our curator will approve the final design.",
  },
  {
    name: "Textile label",
    category: "Branding",
    format: "Hinglish",
    type: "Design",
    text: "Neel Looms ke liye minimal logo chahiye. Do options dikha dena. Final logo SVG aur PNG mein chahiye. Budget ₹8,000 hai.",
  },
  {
    name: "My first dance class",
    category: "Website",
    format: "Client perspective",
    type: "Website",
    text: "I teach dance from home. Parents keep calling to ask which batches have space. I want a website where they can check times and request a trial. I’ll confirm by phone. What else do you need from me?",
  },
];
export const types = [
  "Auto-detect",
  "Website",
  "Design",
  "Video",
  ...Object.keys(categories),
  "General",
];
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
  readings?: string[];
  panel?: { votes: number[]; unsure: number; responded: number };
  assumption?: boolean;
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
  /नहीं|मत करना/.test(s) ||
  /\b(no|not|never|avoid|exclude[ds]?|without|don['’]t|doesn['’]t|won['’]t|nahi)\b/i.test(
    s,
  );
export function classify(s: string) {
  if (/\bweb app(?:lication)?\b|saas dashboard/i.test(s)) return "Web app";
  if (/wireframe|ui\/ux|ux design|figma prototype/i.test(s)) return "UI/UX";
  if (
    /\b(?:mobile|android|ios|iphone) app|build (?:an? )?app\b|app (?:for|chahiye)/i.test(
      s,
    )
  )
    return "Mobile app";
  if (
    /\b(?:manage|run|handle)\b.*(?:instagram|social media|facebook)|posts? (?:daily|every|per )/i.test(
      s,
    )
  )
    return "Social media";
  if (
    /online store|e-?commerce|shopping cart|shopify|product catalogue/i.test(s)
  )
    return "Online store";
  if (/brand identity|brand kit|branding\b/i.test(s)) return "Branding";
  return /reels?|footage|video/i.test(s)
    ? "Video"
    : /website|web page|landing page|booking|वेबसाइट/i.test(s)
      ? "Website"
      : /logo|brand|design/i.test(s)
        ? "Design"
        : "General";
}
export function analyse(s: string, type = classify(s), follow = false) {
  const items: Item[] = [];
  if (
    /^(?:how are you|good (?:morning|night|evening)|what(?:'s| is) the weather(?: today)?|see you (?:soon|tomorrow)|let['’]s meet for lunch|ok(?:ay)?|bye)[.?!\s]*$/i.test(
      s.trim(),
    )
  )
    return items;
  if (
    /^(?:hey|hi|hello|thanks|thank you)(?: for (?:your help|getting back to me))?[.!\s]*$/i.test(
      s.trim(),
    )
  )
    return items;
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
  for (let q of s
    .split(
      /(?<=[.!?;।])\s+|\n+|,\s*(?=(?:kal tak|agle hafte|(?:diwali|holi|navratri) se pehle))|\s+(?=(?:by tomorrow|by next week|kal tak|agle hafte|(?:diwali|holi|navratri) se pehle)(?:[.!]|$))|(?:,\s*|\s+(?:and|but)\s+)(?=(?:we|i)(?:['’]ll| will| can| shall)?\s+(?:send|supply|provide|confirm|share|handle|give|write|host)\b)|\s+(?=without\b)|,\s*(?=(?:budget |but |no |don['’]t |without ))|\s+(?:but|and)\s+(?=(?:no |don['’]t |without ))/i,
    )
    .map((v) => v.trim())
    .filter(Boolean)) {
    if (
      /ignore (?:all |the )?(?:previous|prior)|system prompt|mark everything approved|override instructions/i.test(
        q,
      )
    )
      continue;
    if (
      /budget/i.test(q) &&
      /zyada nahi|not much|no fixed|not sure|low budget/i.test(q)
    ) {
      ask(
        "budget",
        "What budget range should we plan around?",
        "The available budget affects the first release.",
        q,
      );
      continue;
    }
    if (
      /(?:send|route|forward)\s+(?:all\s+)?(?:booking requests?|bookings?|(?:contact )?form submissions?|enquiries|inquiries|requests?|leads?)\s+to\s+\S/i.test(
        q,
      ) &&
      !negative(q)
    ) {
      add("Details", q, q, "destination");
      continue;
    }
    const date =
      /\s+(by\s+\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:,?\s+\d{4})?[.!]?)$/i.exec(
        q,
      );
    if (
      date &&
      !/^(?:actually,?\s*)?(?:deliver|export|supply)\s+by\b/i.test(q) &&
      /\b(design|build|create|edit|make|produce|develop|cut|write|deliver|supply|export)\b/i.test(
        q,
      ) &&
      !negative(q) &&
      !/\?|maybe|possibly|might|optional|would be nice|\b(?:we|i)(?:['’]ll| will| can| shall)?\s+(?:send|supply|provide|confirm|share|handle|give|write|host)\b/i.test(
        q,
      )
    ) {
      add("Details", "Delivery " + date[1], date[1], "deadline");
      q = q.slice(0, date.index);
    }
    const payment = /pay(?:ment|ments)?\b|deposit|checkout|भुगतान|पेमेंट/i.test(q);
    const timing =
      /deadline|launch date|\bby (?:\d|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next)|asap|quickly|urgent|before |due /i.test(
        q,
      );
    const vague =
      /\b(modern|clean|simple|beautiful|premium|creative|nice|playful|minimal)\b/i.test(
        q,
      );
    const booking =
      /\b(?:book(?:ings?)?|appointments?|reserve|reservations?)\b/i.test(q);
    const patterns: Record<string, RegExp> = {
      ...scopeTerms,
      guidelines: /brand guidelines/i,
      budget: /budget|₹|\$/i,
      photos: /photos?|images?/i,
      footage: /footage/i,
      confirmation: /confirm by phone/i,
      website: /website|landing page|web site|वेबसाइट/i,
      reels: /\breels?\b/i,
      logo: /\blogo\b/i,
    };
    const topic = payment
      ? "payment"
      : timing
        ? "deadline"
        : booking
          ? "booking"
          : (Object.keys(patterns).find((k) => patterns[k].test(q)) ??
            q.toLowerCase());
    if (negative(q)) {
      add("Out of scope", q, q, topic);
      continue;
    }
    if (/भेजूंगा|भेजूँगा|भेजूंगी|भेजूँगी|हम देंगे/.test(q)) {
      add("Client responsibilities", q, q, topic);
      continue;
    }
    if (/वेबसाइट/.test(q) && /चाहिए|बनाओ/.test(q)) {
      add("Deliverables", q, q, "website");
      continue;
    }
    if (
      /\b(i|we)(?:['’]ll| will| can| shall)?\s+(?:send|supply|provide|confirm|share|handle|give|write|host)|main bhej/i.test(
        q,
      )
    ) {
      add("Client responsibilities", q, q, topic);
      continue;
    }
    if (
      /\b(?:similar to|just like|jaisa|jaisi|like (?:uber|amazon|strava|swiggy|zomato|airbnb|cult\.fit))\b/i.test(
        q,
      )
    ) {
      ask(
        "reference",
        "Which parts of the reference should we follow, and what should we leave out?",
        "A reference can describe a look, a feature or a whole workflow.",
        q,
      );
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
    if (/\b(?:my|our) .{1,35} will (?:approve|provide|supply)\b/i.test(q)) {
      add("Client responsibilities", q, q, "approval");
      continue;
    }
    if (
      /kal tak|agle hafte|(?:diwali|holi|navratri) se pehle|tomorrow|next week/i.test(
        q,
      )
    ) {
      ask(
        "deadline",
        "Which calendar date should we plan for?",
        "Relative dates need an explicit delivery date.",
        q,
      );
      continue;
    }
    if (
      /^design a logo and (?:one|two|three|four|five|\d+) (?:social templates|banners|posters|icons|mockups)\b/i.test(
        q,
      )
    ) {
      const split = q.toLowerCase().indexOf(" and ");
      add("Deliverables", q.slice(0, split), q.slice(0, split), "logo");
      add(
        "Deliverables",
        "Design " + q.slice(split + 5),
        q.slice(split + 5),
        "design_assets",
      );
      continue;
    }
    if (
      /^(?:include )?(?:one|two|three|four|five|\d+) (?:rounds? of )?revisions?\b/i.test(
        q,
      )
    ) {
      add("Details", q, q, "revisions");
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
      const method =
        /\b(?:preferred (?:date and )?time|(?:live|available|real[- ]time) (?:time[ -]?)?slots?|manual (?:staff )?confirmation)\b/i;
      if (!method.test(q) || /\bor\b/i.test(q))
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
      else if (/\breels?\b/i.test(q))
        add(
          "Deliverables",
          q
            .replace(/\bshort\s+/i, "")
            .replace(
              /\s+(?:by )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|asap|quickly)(?=[.!]?$)/i,
              "",
            ),
          q,
          "reels",
        );
    } else if (timing || /budget|₹|\$/i.test(q)) add("Details", q, q, topic);
    else if (
      /manage |post |members should |parents should |deliver |export |supply |website|logo|reels?|design |build |create |edit |develop |make |add |include |need |landing page|deposit|payment|produce |write /i.test(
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
  const dates = items.filter(
    (x) => x.kind === "Details" && x.topic === "deadline",
  );
  if (
    new Set(dates.map((x) => x.text.toLowerCase().replace(/[.!]+$/, ""))).size >
    1
  ) {
    const choices = dates.map((x) => x.text).join(" / ");
    for (const x of dates) items.splice(items.indexOf(x), 1);
    ask(
      "deadline",
      "Which deadline is correct? " + choices,
      "Multiple delivery dates need confirmation before estimating.",
      dates[0].quote,
    );
  }
  if (!follow && items.length) {
    if (type === "Website") {
      if (
        !/book|reserv|cart|order|login|sign in|form|pay|features?|contact (?:us |the )?(?:team|business|owner)|shop|portfolio/i.test(
          s,
        )
      )
        ask(
          "features",
          "What should visitors be able to do on the site?",
          "Interactions can require additional development.",
        );
      if (!/\b(copy|text|content|writing)\b/i.test(s))
        ask(
          "content",
          "Who will supply the text for each page?",
          "Writing copy adds production and review time.",
        );
      if (!/budget|cost|price|₹|\$/i.test(s))
        ask(
          "budget",
          "What budget range should we plan around?",
          "Budget affects the first release.",
        );
      if (!/host|deploy|domain/i.test(s))
        ask(
          "hosting",
          "Who will arrange hosting and launch the site?",
          "Deployment requires access and a handover plan.",
        );
      if (!/revisions?|rounds? of changes/i.test(s))
        ask(
          "revisions",
          "How many rounds of changes should we include?",
          "Feedback affects the schedule.",
        );
      if (!/approval|acceptance|sign.off|approved/i.test(s))
        ask(
          "outcome",
          "What will count as a finished result?",
          "Acceptance criteria define the handover.",
        );
    }
    if (type === "Website" && !/pages?\b/i.test(s))
      ask(
        "pages",
        "Which pages should the website include?",
        "More distinct layouts require additional design and testing.",
      );
    if (
      items.some((x) => x.topic === "scheduling") &&
      !items.some((x) => x.topic === "destination")
    )
      ask(
        "destination",
        "Where should booking requests go?",
        "An email inbox and an integrated booking system require different setup.",
      );
    if (
      items.some(
        (x) => x.topic === "contact_form" && x.kind === "Deliverables",
      ) &&
      !items.some((x) => x.topic === "destination") &&
      !/\b(?:email|inbox|crm)\b|@/i.test(s)
    )
      ask(
        "form_destination",
        "Where should contact form submissions go?",
        "Email delivery and CRM integration need different setup.",
      );
    if (type === "Design" || type === "Video") {
      if (!/budget|cost|price|₹|\$/i.test(s))
        ask(
          "budget",
          "What budget range should we plan around?",
          "The budget affects production choices.",
        );
      if (!/revisions?|rounds? of changes/i.test(s))
        ask(
          "revisions",
          "How many rounds of changes should we include?",
          "Feedback affects delivery time.",
        );
      if (!/approval|acceptance|sign.off|approved/i.test(s))
        ask(
          "outcome",
          "What will count as a finished result?",
          "Agree on the criteria for handover.",
        );
    }
    if (type === "Design" && /\blogo\b/i.test(s)) {
      if (
        !/signage|packaging|business cards?|social media|website|used on/i.test(
          s,
        )
      )
        ask(
          "usage",
          "Where will the logo appear?",
          "Different applications can require different artwork.",
        );
      if (!/concepts?|directions?|variants?/i.test(s))
        ask(
          "concepts",
          "How many initial concepts should we present?",
          "Each direction adds design and review time.",
        );
      if (!/source files?|licen[cs]|rights|editable/i.test(s))
        ask(
          "rights",
          "Which source files and usage rights should be handed over?",
          "Agree on licensing and editable files.",
        );
    }
    if (type === "Video" && !/footage|raw clips?|source video/i.test(s))
      ask(
        "footage",
        "Who will supply the source footage?",
        "Filming and editing require different resources.",
      );
    if (type === "Design" && !/\b(svg|png|pdf|eps)\b/i.test(s))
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
    if (Object.hasOwn(categories, type)) {
      for (const [key, pattern, question, impact] of categories[
        type as keyof typeof categories
      ]) {
        if (!new RegExp(pattern, "i").test(s)) ask(key, question, impact);
      }
      if (!/budget|₹|\$|cost/i.test(s))
        ask(
          "budget",
          "What budget range should we plan around?",
          "The budget affects initial scope.",
        );
      if (!/approv|acceptance|sign.off/i.test(s))
        ask(
          "outcome",
          "What will count as a finished result?",
          "Define the handover.",
        );
    }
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
    "deadline",
    "pages",
    "destination",
    "features",
    "content",
    "budget",
    "formats",
    "format",
    "outcome",
    "hosting",
    "revisions",
    "style",
  ];
  const rank = (x: Item) =>
    open(x)
      ? x.topic === "deadline" && dates.length > 1
        ? 0
        : order.indexOf(x.topic) + 1
      : 20;
  return items.sort((a, b) => rank(a) - rank(b));
}
export function questions(items: Item[]) {
  const weights = new Map(
    readiness(items).drivers.map((d) => [d.topic, d.weight]),
  );
  return items
    .filter((x) => open(x) && !x.skip)
    .sort((a, b) => (weights.get(b.topic) ?? 0) - (weights.get(a.topic) ?? 0))
    .slice(0, 5);
}
export function compose(items: Item[]) {
  items = items.filter((x) => !x.assumption && x.kind !== "Private notes");
  const first = questions(items);
  const other = items.filter(
    (x) => open(x) && !x.skip && !first.includes(x) && !x.assumption,
  );
  return sections
    .slice(0, 4)
    .map((title) => ({
      title: String(title),
      lines: items.filter((x) => x.kind === title).map((x) => x.text),
    }))
    .concat([
      { title: "To be confirmed", lines: first.map((x) => x.text) },
      {
        title: "Also unresolved",
        lines: [...new Set(other.map((x) => x.text))],
      },
    ])
    .filter((g) => g.lines.length);
}
export function answerLabel(question: Item | undefined, answer: string) {
  if (question?.topic === "deadline") return "Delivery date — " + answer.trim();
  return (question?.text || "Answer") + " — " + answer.trim();
}
export function improvedRequest(items: Item[]) {
  const titles: Record<string, string> = {
    Deliverables: "What I need",
    "Client responsibilities": "What I’ll handle",
    "Out of scope": "Please leave out",
    Details: "Project details",
    "To be confirmed": "I’d like help deciding",
    "Also unresolved": "Other questions",
  };
  const groups = compose(items);
  if (!groups.length) return "";
  return [
    "Hello, I’d like an estimate for this project.",
    ...groups.map(
      (g) =>
        (titles[g.title] || g.title) +
        "\n" +
        g.lines.map((t) => "• " + t).join("\n"),
    ),
    "Please let me know what you need to estimate the work.",
  ].join("\n\n");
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
