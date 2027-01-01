import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Check,
  HelpCircle,
  CircleDashed,
  Moon,
  Sun,
  MessageCircle,
  Mic,
  Image,
  AudioLines,
  AlignLeft,
  Plus,
  Minus,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  FileDown,
  History,
  MousePointerClick,
} from "lucide-react";
import { Features } from "./Features";
import type { Stop } from "./tourData";
import { Examples } from "./Examples";
import "./landing.css";

const stories = [
  {
    title: "Studio website",
    parts: [
      "We need a ",
      "modern",
      " website for our yoga studio. Let visitors ",
      "book a trial class",
      ".",
    ],
    rows: [
      "Website with trial bookings",
      "What does “modern” look like?",
      "When should it go live?",
    ],
  },
  {
    title: "Brand identity",
    parts: [
      "Design a logo and three social templates for our coffee shop. We want a ",
      "clean, playful",
      " look. ",
      "No printing",
      ".",
    ],
    rows: [
      "Digital logo and templates",
      "Which style references fit?",
      "Which file formats do you need?",
    ],
  },
  {
    title: "Video editing",
    parts: [
      "Cut two ",
      "short",
      " reels for our product launch. Please ",
      "include captions",
      ".",
    ],
    rows: [
      "Two reels with captions",
      "How long should each reel be?",
      "Which aspect ratio do you need?",
    ],
  },
];
const steps = [
  {
    title: "Bring the conversation",
    body: "Paste a message, import a WhatsApp chat or add a voice note. Review the text and hide sensitive details before analysis.",
    icon: MessageCircle,
  },
  {
    title: "Pin down the scope",
    body: "Jump from a finding to the client’s exact words. Compare possible meanings and ask the questions that affect your estimate.",
    icon: MousePointerClick,
  },
  {
    title: "Send a brief for approval",
    body: "Share a client copy, collect replies and approve changes one by one. Keep your assumptions and working notes private.",
    icon: FileDown,
  },
];
const faqs = [
  [
    "Can I try it without signing up?",
    "Yes. Open the workspace or choose a sample. Drafts stay in this tab by default. In My briefs you can enable device storage or export a private backup.",
  ],
  [
    "Where does my client’s message go?",
    "Automatic analysis masks common email addresses and phone numbers before sending text to the BriefReady server. Gemini or Groq may process it. Use Privacy & settings to hide other details or choose browser rules for text that must stay in this tab. On the hosted site, voice goes to Groq and screenshots to Gemini only with separate consent.",
  ],
  [
    "What if the AI gets something wrong?",
    "Review the linked quotes, edit a finding or defer a question. A possible interpretation stays a suggestion until you confirm it. The readiness score helps prioritize decisions and does not represent client approval.",
  ],
  [
    "How do I share the finished brief?",
    "Preview the client copy, then download a PDF or create a link that expires after seven days. Anyone with the link can read and reply. Your original request, private notes and freelancer report stay out of the shared copy.",
  ],
  [
    "What if the scope changes?",
    "Save the agreed scope, paste the follow-up and compare it with your draft. Apply only the changes you agree to. You can undo edits and return to earlier versions in the same session.",
  ],
];
function Desk({ open }: { open: (n: number) => void }) {
  const [n, select] = useState(0);
  const story = stories[n],
    p = story.parts;
  return (
    <div className="desk">
      <div className="deskArt">
        <svg className="sunburst" viewBox="0 0 560 465" aria-hidden="true">
          <defs>
            <pattern
              id="landGrid"
              width="21"
              height="21"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-9)"
            >
              <path
                d="M21 0H0V21"
                fill="none"
                stroke="#fff9ef"
                strokeWidth="1.4"
                opacity=".5"
              />
            </pattern>
          </defs>
          <defs>
            <path
              id="landShape"
              d="M75 349C-42 192 96 60 250 36C432 6 559 95 527 247C496 393 375 445 249 433Q130 421 75 349Z"
            />
          </defs>
          <use href="#landShape" fill="#f9b696" />
          <use
            href="#landShape"
            fill="url(#landGrid)"
            style={{ fill: "url(#landGrid)" }}
          />
          <path
            className="dashPath"
            d="M6 332c-8-72 88-96 87-40 0 42-67 20-54-48 15-79 133-178 257-144S547 214 545 91"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="5 7"
            strokeLinecap="round"
          />
        </svg>
        <div className="paperBack" />
        <div className="paperFront">
          <span className="tape" aria-hidden="true" />
          <div className="paperLabel">
            <MessageCircle /> Client message <span>0{n + 1} / 03</span>
          </div>
          <div key={n} aria-live="polite">
            <blockquote>
              “{p[0]}
              <mark>{p[1]}</mark>
              {p[2]}
              <mark>{p[3]}</mark>
              {p[4]}”
            </blockquote>
            <div className="paperRows">
              {[Check, HelpCircle, CircleDashed].map((Icon, i) => (
                <div key={i}>
                  <i>
                    <Icon />
                  </i>
                  <b>{["Confirmed", "Unclear", "Missing"][i]}</b>
                  <span>{story.rows[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <svg className="lpPencil" viewBox="0 0 80 250" aria-hidden="true">
          <g
            stroke="#29251e"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path
              d="M23 26Q23 15 42 15T60 26V199L41 237 23 199Z"
              fill="#ffbd43"
            />
            <path d="M31 51H51V198L41 205 31 198Z" fill="#ffe28b" />
            <path d="M51 51V198L60 199V51Z" fill="#e98a28" />
            <path d="M23 24Q23 12 42 12T60 24V44H23Z" fill="#ff826d" />
            <path d="M22 37Q40 32 61 37V55Q40 50 22 55Z" fill="#b8c7bf" />
            <path
              d="M26 42Q42 39 57 42M26 48Q42 45 57 48"
              fill="none"
              strokeWidth="1.6"
            />
            <path
              d="M23 199L31 194 41 201 51 194 60 199 41 237Z"
              fill="#ffe5c1"
            />
            <path d="M34 223H48L41 237Z" fill="#29251e" />
            <path d="M37 62V171M29 23Q29 19 37 19" stroke="#fff8dd" />
          </g>
        </svg>
        <svg className="lpFlair" viewBox="0 0 76 71" aria-hidden="true">
          <path
            d="M41 63 9 55M48 45 17 17M65 35 60 6"
            stroke="currentColor"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <svg className="lpSpark" viewBox="0 0 70 86" aria-hidden="true">
          <path
            d="M30 4q1 34 26 36-23 4-24 37Q28 43 5 42 28 38 30 4Z"
            fill="#ffcb48"
            stroke="#28261e"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="paperNav">
        <button
          aria-label="Previous example"
          onClick={() => select((n + 2) % 3)}
        >
          <ChevronLeft />
        </button>
        <button onClick={() => open(n)}>
          Try this example <ArrowUpRight />
        </button>
        <button aria-label="Next example" onClick={() => select((n + 1) % 3)}>
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
type Props = {
  open: (i?: number, instant?: boolean) => void;
  dark: boolean;
  theme: () => void;
  tour: (step?: Stop) => void;
  resume: boolean;
};
export function Landing({ open, dark, theme, tour, resume }: Props) {
  const [menu, toggle] = useState(false),
    [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    const scrollToSection = () => {
      const target = location.hash.slice(1);
      if (!["features", "examples"].includes(target)) return;
      void document.fonts.ready.then(() => {
        requestAnimationFrame(() => {
          if (
            active &&
            location.hash.slice(1) === target &&
            root.current?.offsetHeight
          )
            document
              .getElementById(target)
              ?.scrollIntoView({ behavior: "instant" });
        });
      });
    };
    if (document.readyState === "complete") scrollToSection();
    else window.addEventListener("load", scrollToSection, { once: true });
    window.addEventListener("hashchange", scrollToSection);
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("appeared");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    root.current
      ?.querySelectorAll(".arrive")
      .forEach((e) => observer.observe(e));
    return () => {
      active = false;
      window.removeEventListener("load", scrollToSection);
      observer.disconnect();
      window.removeEventListener("hashchange", scrollToSection);
    };
  }, []);
  const jump = (id: string) => {
    toggle(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  const cta = (
    <button className="lpAction" onClick={() => open()}>
      {resume ? "Return to workspace" : "Start a brief"}
      <ArrowRight />
    </button>
  );
  return (
    <div className={"app landing" + (dark ? " dark" : "")} ref={root} id="top">
      <header>
        <div className="lpWidth lpBar">
          <button className="brand" onClick={() => jump("top")}>
            <img src="/mark.svg" alt="" />
            BriefReady
          </button>
          <div className={"lpLinks" + (menu ? " visible" : "")}>
            {["How it works", "Features", "Examples", "FAQ"].map((label, i) => (
              <button
                key={label}
                onClick={() =>
                  jump(["workflow", "features", "examples", "faq"][i])
                }
              >
                {label}
              </button>
            ))}
          </div>
          <div className="lpTools">
            <button aria-label="Toggle theme" onClick={theme}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <button className="lpOpen" onClick={() => open()}>
              Open workspace <ArrowUpRight />
            </button>
            <button
              className="lpMenu"
              aria-expanded={menu}
              aria-label="Menu"
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="lpWidth lpHero">
          <div className="lpCopy">
            <div className="lpKicker">
              <span /> For freelancers & small studios
            </div>
            <h1>
              From client chat
              <br />
              to{" "}
              <em>
                clear briefs.
                <svg
                  viewBox="0 0 370 24"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 18Q153 -4 365 10Q229 7 68 21"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </em>
            </h1>
            <p>
              Turn scattered client messages into a project brief. See what’s
              agreed, what’s unclear, and what to ask before you quote.
            </p>
            <div className="lpButtons">
              {cta}
              <button
                className="lpTour"
                aria-label="Take the guided tour"
                onClick={() => tour()}
              >
                <i>
                  <Play fill="currentColor" />
                </i>{" "}
                Take the tour <small>90 sec</small>
              </button>
            </div>
            <small className="lpNote">
              <ShieldCheck /> No sign-up needed. Review every finding before
              sharing.
            </small>
          </div>
          <Desk open={open} />
        </section>
        <section className="lpBand" aria-label="Supported inputs">
          <div className="lpWidth">
            <strong>Start with what you have</strong>
            {[AlignLeft, MessageCircle, Mic, Image, AudioLines].map(
              (Icon, i) => (
                <span key={i}>
                  <Icon />
                  {
                    [
                      "Text",
                      "WhatsApp",
                      "Voice notes",
                      "Screenshots",
                      "Live calls",
                    ][i]
                  }
                </span>
              ),
            )}
          </div>
        </section>
        <section id="workflow" className="lpWidth landSection arrive">
          <div className="lpKicker">How it works</div>
          <h2>
            One conversation, <em>three steps.</em>
          </h2>
          <div className="stepsLayout">
            <div>
              {steps.map(({ title, body, icon: Icon }, i) => (
                <button
                  key={title}
                  aria-expanded={step === i}
                  className="lpStep"
                  onClick={() => setStep(i)}
                >
                  <span>0{i + 1}</span>
                  <div>
                    <strong>{title}</strong>
                    {step === i && <p>{body}</p>}
                  </div>
                  <Icon />
                </button>
              ))}
            </div>
            <div className="lpScene">
              <div key={step}>
                {step === 0 ? (
                  <>
                    <MessageCircle />
                    <h3>“Could you add bookings?”</h3>
                    <p>
                      We’ll confirm each request by phone. No online payments,
                      please.
                    </p>
                  </>
                ) : step === 1 ? (
                  <>
                    <MousePointerClick />
                    <h3>How should booking work?</h3>
                    <p>
                      Should visitors suggest a time or choose an available
                      slot?
                    </p>
                  </>
                ) : (
                  <>
                    <History />
                    <h3>Studio website · Draft</h3>
                    <p>
                      Include a trial class request form. The studio confirms by
                      phone. Online payments are excluded.
                    </p>
                  </>
                )}
                <button onClick={() => tour()}>
                  See the full walkthrough <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        </section>
        <Features tour={tour} />
        <section id="examples" className="lpWidth landSection arrive">
          <div className="lpKicker">Examples</div>
          <h2>
            Try a <em>client request.</em>
          </h2>
          <Examples open={open} />
        </section>
        <section id="faq" className="lpWidth landSection faqSection arrive">
          <h2>
            Good to <em>know.</em>
          </h2>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus />
                  <Minus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="lpEnd">
          <h2>
            Ready to write your <em>brief?</em>
          </h2>
          {cta}
        </section>
      </main>
      <footer className="lpWidth lpFoot">
        <button className="brand" onClick={() => jump("top")}>
          <img src="/mark.svg" alt="" />
          BriefReady
        </button>
        <button onClick={() => tour()}>Guided tour</button>
        <a href="#/trust">Trust report</a>
        <button onClick={() => jump("top")}>Back to top ↑</button>
      </footer>
    </div>
  );
}
