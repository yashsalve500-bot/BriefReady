import { analyse, compose, questions, samples, type Item } from "./engine.ts";
import { readiness } from "./decisions.ts";

export function studioWalkthrough(slots = false) {
  const { text: source, name, type } = samples[0];
  const initial = analyse(source, type);
  const booking = initial.find((x) => x.topic === "scheduling")!;
  const answer = slots
    ? "Visitors choose a live slot. We’ll confirm by phone."
    : "Visitors suggest a time. Our team will call to confirm.";
  const answered = initial.map((x): Item =>
    x === booking
      ? {
          id: x.id,
          kind: "Details",
          topic: x.topic,
          text: x.text + " — " + answer,
          quote: answer,
          followUp: true,
        }
      : x,
  );
  const message = "Launch by 20 May. Add online payments.";
  const changes = analyse(message, type, true).map((x) => ({
    ...x,
    followUp: true,
  }));
  const launch = changes.find((x) => x.topic === "deadline")!;
  const final = [...answered.filter((x) => x.topic !== launch.topic), launch];
  const studio = {
    id: "example",
    name,
    type,
    source,
    model: "Browser rules",
    items: initial,
    history: [] as Item[][],
  };
  const snapshot = {
    title: name,
    sections: compose(initial).filter((g) => g.title !== "To be confirmed"),
    questions: questions(initial).map(({ id, text }) => ({ id, text })),
    next_step: "Please review the scope and confirm any outstanding decisions.",
  };
  return {
    studio,
    slots,
    answered,
    final,
    booking,
    answer,
    message,
    changes,
    launch,
    snapshot,
    before: readiness(initial).score,
    after: readiness(answered).score,
  };
}
export type Demo = ReturnType<typeof studioWalkthrough>;

export function stops(d: Demo) {
  return [
    [
      "request",
      ".composer",
      "Meet the yoga studio",
      "A studio wants trial bookings without online payments. We’ll review this example locally. Nothing is sent or saved.",
      "Analyze request",
    ],
    [
      "findings",
      ".filters",
      "Sort the request",
      "Confirmed work, unclear wording and missing details need different decisions. Start with what the studio ruled out.",
      "Check exclusions",
    ],
    [
      "exclusion",
      ".finding[data-topic=payment]",
      "Keep payments out",
      "“Don’t collect payment online” is a boundary. It belongs under Out of scope, even though it mentions a feature.",
      "Find the evidence",
    ],
    [
      "evidence",
      "#source",
      "Trace the booking request",
      "The highlighted words are the studio’s own. They asked for bookings, but didn’t specify how a time gets confirmed.",
      "Compare meanings",
    ],
    [
      "meanings",
      ".finding[data-topic=scheduling] .readings",
      "Two ways to book",
      "Live availability needs a calendar. A preferred-time form only needs a callback. Ask before choosing either.",
      "Build brief",
    ],
    [
      "brief",
      "[data-chapter=Unclear]",
      "Turn the gap into a question",
      "The editor separates unresolved questions from promised work. Share a draft to let the studio answer. This tour uses a simulated link.",
      "Open sharing",
    ],
    [
      "sharing",
      ".examplePanel",
      "Check what leaves your workspace",
      "The share link holds a copy for seven days. Inspect it before publishing. Here we’ll open a local example without creating a link.",
      "View as client",
    ],
    [
      "client",
      ".shared .stack",
      "The studio replies",
      "Act as the studio. Choose a booking method and see the reply change before sending it for review.",
      "Send example reply",
    ],
    [
      "inbox",
      ".examplePanel .diff",
      "Review before accepting",
      "A reply doesn’t change the agreement by itself. Check the answer against the original question, then accept it as a client detail.",
      "Accept example reply",
    ],
    [
      "accepted",
      "[data-chapter=Details]",
      "Keep the answer on record",
      "The booking decision is now a client detail. You can undo an accepted answer or restore an earlier version in History.",
      "Check readiness",
    ],
    [
      "score",
      ".meter",
      "From " + d.before + "% to " + d.after + "% ready",
      "Settling scheduling raised the weighted score. Other questions still need answers. Deferring one won’t raise the score.",
      "See a follow-up",
    ],
    [
      "follow",
      "textarea[aria-label=Follow-up]",
      "A new request arrives",
      "The studio adds a launch date and asks for online payments. Compare the message with the original exclusion before agreeing.",
      "Compare changes",
    ],
    [
      "changes",
      ".changeSet",
      "Take the date, leave the extra work",
      "Only the date is selected. Payments would reverse the original agreement, so leave them unchecked until you’ve discussed the cost.",
      "Apply selected",
    ],
    [
      "result",
      "[data-chapter=Details]",
      "Review the updated brief",
      "The client copy includes the chosen booking method and 20 May launch. Online payments remain excluded. Private notes stay in your workspace.",
      "See exports",
    ],
    [
      "export",
      ".preview>.row",
      "Ready for the studio",
      "Download the client PDF or share a snapshot. Brief tools also has a private freelancer report. Your own request is waiting where you left it.",
      "Return to workspace",
    ],
  ] as const;
}
export type Stop = ReturnType<typeof stops>[number][0];
