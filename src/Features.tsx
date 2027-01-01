import { useRef, useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  Clock3,
  Eye,
  EyeOff,
  FileText,
  GitCompare,
  Link2,
  Lock,
  MessageSquare,
  Quote,
  Split,
  Undo2,
  X,
} from "lucide-react";
import { studioWalkthrough, type Stop } from "./tourData";
import { mask } from "./mask";
import "./features.css";

type Feature = {
  title: string;
  description: string;
  scene: Stop | "mask";
  sample: string;
  note: string;
  icon: typeof Quote;
};
const groups: Record<string, Feature[]> = {
  Review: [
    {
      title: "Trace a finding",
      description:
        "Select a finding to see the client’s exact words highlighted in the original request.",
      scene: "evidence",
      sample: "“Let visitors book a trial class.”",
      note: "From the studio’s message",
      icon: Quote,
    },
    {
      title: "Compare interpretations",
      description:
        "Does booking mean a callback or a live calendar? Compare possible readings before estimating either option.",
      scene: "meanings",
      sample: "Request a time",
      note: "Or pick an available slot?",
      icon: Split,
    },
    {
      title: "Find missing details",
      description:
        "See which decisions are still open for a website, design project or video edit.",
      scene: "findings",
      sample: "When should it go live?",
      note: "Missing · Delivery date",
      icon: CircleHelp,
    },
    {
      title: "Keep exclusions visible",
      description:
        "Separate what the client ruled out from what you’ve agreed to build.",
      scene: "exclusion",
      sample: "“Don’t collect payment online.”",
      note: "Out of scope",
      icon: X,
    },
  ],
  Brief: [
    {
      title: "Prioritize questions",
      description:
        "Start with up to five questions that affect the work most. Defer the rest for later.",
      scene: "brief",
      sample: "How should booking work?",
      note: "Ask the client first",
      icon: CircleHelp,
    },
    {
      title: "Track readiness",
      description:
        "See how the score changes when a client answers a question, and which decisions still matter most.",
      scene: "score",
      sample: "Booking confirmed",
      note: "Brief readiness",
      icon: Check,
    },
    {
      title: "Compare scope changes",
      description:
        "Check a follow-up against the current brief. Accept a new date without agreeing to extra work.",
      scene: "changes",
      sample: "Launch by 20 May",
      note: "Online payments still excluded",
      icon: GitCompare,
    },
    {
      title: "Keep a decision history",
      description:
        "Keep confirmed answers with the brief. Undo edits or restore a previous version in the same session.",
      scene: "accepted",
      sample: "Confirm by phone",
      note: "Answer added to Details",
      icon: Undo2,
    },
  ],
  Share: [
    {
      title: "Share a review link",
      description:
        "Inspect a copy before sharing. Anyone with the link can read and reply until it expires or you revoke it.",
      scene: "sharing",
      sample: "Studio website",
      note: "Link expires in 7 days",
      icon: Link2,
    },
    {
      title: "See the client’s view",
      description:
        "Give clients the questions alongside the draft. Try answering as the studio in the interactive example.",
      scene: "client",
      sample: "“We’ll call to confirm.”",
      note: "Client reply",
      icon: MessageSquare,
    },
    {
      title: "Approve replies",
      description:
        "Read each reply beside its question. You decide which answers become part of the agreement.",
      scene: "inbox",
      sample: "Visitors suggest a time",
      note: "Waiting for your review",
      icon: Clock3,
    },
    {
      title: "Export two PDFs",
      description:
        "Download a clean client brief and a separate freelancer report with the analysis and internal notes.",
      scene: "export",
      sample: "Studio website.pdf",
      note: "Client copy",
      icon: FileText,
    },
  ],
  Privacy: [
    {
      title: "Mask contact details",
      description:
        "Common email addresses and phone numbers are masked before text analysis. Hide other details in Privacy & settings.",
      scene: "mask",
      sample: "mia@example.com",
      note: "Sample email",
      icon: EyeOff,
    },
    {
      title: "Keep notes private",
      description:
        "Write down assumptions for yourself. Private notes stay out of client previews, links and client PDFs.",
      scene: "result",
      sample: "Check calendar costs",
      note: "Private note · Only you",
      icon: Lock,
    },
    {
      title: "Check before publishing",
      description:
        "Preview the exact snapshot. The original message and your private report stay out of the shared copy.",
      scene: "sharing",
      sample: "Scope and questions",
      note: "Visible to the client",
      icon: Eye,
    },
    {
      title: "Review text offline",
      description:
        "Choose browser rules in Privacy & settings to analyze text in the open tab without a server. The tour uses these rules too.",
      scene: "request",
      sample: "Browser rules",
      note: "No cloud analysis",
      icon: Check,
    },
  ],
};
const categories = Object.keys(groups);
export function Features({ tour }: { tour: (step: Stop) => void }) {
  const [category, choose] = useState(0),
    [hidden, hide] = useState(false);
  const [score] = useState(() => {
    const { before, after } = studioWalkthrough();
    return { before, after };
  });
  const tabs = useRef<HTMLDivElement>(null),
    track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ first: true, last: false });
  const name = categories[category];
  useEffect(() => {
    const row = track.current!;
    const update = () =>
      setEdges({
        first: row.scrollLeft < 2,
        last: row.scrollLeft + row.clientWidth >= row.scrollWidth - 2,
      });
    const resize = new ResizeObserver(update);
    resize.observe(row);
    row.addEventListener("scroll", update);
    update();
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [category]);
  function select(i: number) {
    choose(i);
    hide(false);
    track.current?.scrollTo({ left: 0, behavior: "instant" });
    tabs.current?.querySelectorAll("button")[i]?.focus({ preventScroll: true });
  }
  function move(dir: number) {
    const row = track.current;
    if (!row) return;
    const offset =
      row.children[1].getBoundingClientRect().left -
      row.children[0].getBoundingClientRect().left;
    row.scrollBy({
      left: dir * offset,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section
      id="features"
      className="lpWidth landSection arrive"
      aria-labelledby="featureTitle"
    >
      <div className="lpKicker">Features</div>
      <h2 id="featureTitle">
        A closer look at <em>BriefReady.</em>
      </h2>
      <div className="featureNav">
        <div
          role="tablist"
          ref={tabs}
          aria-label="Feature groups"
          onKeyDown={(e) => {
            const next = (
              {
                ArrowRight: (category + 1) % 4,
                ArrowLeft: (category + 3) % 4,
                Home: 0,
                End: 3,
              } as Record<string, number>
            )[e.key];
            if (typeof next === "number") {
              e.preventDefault();
              select(next);
            }
          }}
        >
          {categories.map((title, i) => (
            <button
              key={title}
              id={"tab-" + title}
              role="tab"
              aria-selected={category === i}
              tabIndex={category === i ? 0 : -1}
              aria-controls="featureCards"
              onClick={() => select(i)}
            >
              {title}
            </button>
          ))}
        </div>
        <div className="featureArrows">
          <button
            aria-label="Previous features"
            disabled={edges.first}
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next features"
            disabled={edges.last}
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        role="tabpanel"
        className="featureCards"
        id="featureCards"
        aria-labelledby={"tab-" + name}
        ref={track}
      >
        {groups[name].map(
          ({ title, description, scene, sample, note, icon: Icon }) => (
            <button
              key={title}
              className="featureCard"
              onClick={() => (scene === "mask" ? hide(!hidden) : tour(scene))}
            >
              <span className="featureArt">
                <span className="featureSlip">
                  <span>
                    <Icon />
                    {scene === "mask" && hidden ? "Masked in this tab" : note}
                  </span>
                  <strong>
                    {scene === "mask" && hidden
                      ? mask(sample)
                      : scene === "score"
                        ? score.before + "% → " + score.after + "%"
                        : sample}
                  </strong>
                  {scene === "score" && (
                    <progress value={score.after} max={100} />
                  )}
                </span>
              </span>
              <span className="featureName">{title}</span>
              <span className="featureBody">{description}</span>
              <span className="featureLink">
                {scene === "mask"
                  ? hidden
                    ? "Show sample email"
                    : "Mask sample email"
                  : "See in tour"}
                {scene === "mask" ? (
                  hidden ? (
                    <Eye />
                  ) : (
                    <EyeOff />
                  )
                ) : (
                  <ArrowUpRight />
                )}
              </span>
            </button>
          ),
        )}
      </div>
    </section>
  );
}
