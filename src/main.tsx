import { clientReport } from "./report";
import { PdfButton } from "./PdfButton";
import { readDarkTheme, rememberTheme } from "./theme";
import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus,
  ArrowRight,
  ArrowUpRight,
  Clipboard,
  ShieldCheck,
  Sun,
  Moon,
  FolderOpen,
  CircleHelp,
  AlignLeft,
  MessageCircle,
  Mic,
  Image,
  PhoneCall,
  Sparkles,
  Layers,
  ChevronDown,
  Paperclip,
  ScanLine,
  ArrowLeft,
  Copy,
  Undo2,
  Check,
  PenLine,
  X,
  Trash2,
  Printer,
  FileText,
  ChevronRight,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./style.css";
import { Flourish, Art } from "./Art";
import { Share, SharedPage, type Link } from "./Share";
import { Intake } from "./Intake";
import { Meter, Readings, Toolbox, Trust, Tour, Versions } from "./Studio";
import { guardReason, readiness } from "./decisions";
import fixtures from "../tests/parity.json";
import { analyse } from "./engine";
import "./workspace.css";
import "./design.css";
import {
  AudioLines,
  History,
  Share2,
  BookOpen,
  WandSparkles,
} from "lucide-react";
import { Analysis, type Report } from "./Analysis";
import {
  types,
  uid,
  samples,
  open,
  negative,
  sections,
  questions,
  compose,
  printText,
  classify,
  type Item,
  type Kind,
} from "./engine";

type Brief = {
  link?: Link;
  step?: string;
  baseline?: Item[];
  model?: string;
  warnings?: string[];
  id: string;
  name: string;
  source: string;
  type: string;
  items: Item[];
  history: Item[][];
};
type Page =
  "New brief" | "My briefs" | "Review" | "Brief" | "Changes" | "Client preview";
const tabs: Page[] = ["Review", "Brief", "Changes"];
function load(): Brief[] {
  try {
    return JSON.parse(sessionStorage.getItem("briefs") || "[]");
  } catch {
    return [];
  }
}
function Modal({
  children,
  title,
  close,
}: {
  children: React.ReactNode;
  title: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <div className="row">
        <h2>{title}</h2>
        <button onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function App() {
  const [verified, setVerified] = useState(false);
  const [search, setSearch] = useState("");
  const [list, setList] = useState(load),
    [page, setPage] = useState<Page>("New brief");
  const [id, setId] = useState(""),
    [raw, setRaw] = useState(""),
    [type, setType] = useState(types[0]);
  const [importMode, setImportMode] = useState(0);
  const [dark, setDark] = useState(readDarkTheme),
    [modal, setModal] = useState(""),
    [toast, setToast] = useState("");
  const [edit, setEdit] = useState<Item>(),
    [focus, setFocus] = useState(""),
    [filter, setFilter] = useState("All");
  const [message, setMessage] = useState(""),
    [changes, setChanges] = useState<Item[]>([]),
    [picked, setPicked] = useState<string[]>([]);
  const [comparison, setComparison] = useState("");
  const [fallback, setFallback] = useState(""),
    [manual, setManual] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null),
    file = useRef<HTMLInputElement>(null);
  const b = list.find((x) => x.id === id),
    items = b?.items || [],
    selected = items.find((x) => x.id === focus);
  const preview = page === "Client preview";
  const step =
    b?.step ?? "Please review the scope and confirm any outstanding decisions.";
  const update = (fields: Partial<Brief>) =>
    setList((old) => old.map((x) => (x.id === id ? { ...x, ...fields } : x)));
  const isAnswer = modal === "Record client answer";
  const reason = edit ? guardReason(edit, items, isAnswer) : "";
  const guarded = reason && (!verified || reason.startsWith("This conflicts"));
  function demo() {
    setModal("");
    setManual(false);
    setType(samples[0].type);
    setRaw(samples[0].text);
    go("New brief");
  }
  useEffect(() => {
    try {
      sessionStorage.setItem("briefs", JSON.stringify(list));
    } catch {
      setToast("Session storage unavailable. Keep this tab open.");
    }
  }, [list]);
  useEffect(() => {
    if (toast) {
      let t = setTimeout(() => setToast(""), 3200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function go(p: Page) {
    setPage(p);
    setFilter("All");
    setFocus("");
    setChanges([]);
    setMessage("");
    setComparison("");
    setPicked([]);
    window.scrollTo(0, 0);
  }
  function start() {
    if (!raw.trim()) return;
    if (
      !manual &&
      /^(hi|hello|hey|thanks|thank you)(?: for (?:your help|getting back to me))?[.!?\s]*$/i.test(
        raw.trim(),
      )
    )
      return setToast("Add a project request or choose manual review.");
    if (!manual) {
      setModal("Review before sending");
      return;
    }
    finish({ items: [], model: "Manual review", warnings: [] });
  }
  function finish(report: Report) {
    setModal("");
    if (page === "Changes") {
      setComparison(
        [
          report.model,
          ...report.warnings,
          report.items.length ? "" : "No changes detected.",
        ].join(" "),
      );
      setChanges(report.items.map((x) => ({ ...x, followUp: true })));
      setPicked([]);
      return;
    }
    const s = raw.trim(),
      t = type === types[0] ? classify(s) : type;
    const name =
      samples.find((x) => x.text === s)?.name ||
      t + " brief " + (list.length + 1);
    const next = {
      id: uid(),
      name,
      type: t,
      source: s,
      ...report,
      history: [],
    };
    setList([next, ...list]);
    setId(next.id);
    go("Review");
  }
  function save(next: Item[], undo = false) {
    if (!b) return;
    const history = undo
      ? b.history.slice(1)
      : [b.items, ...b.history].slice(0, 25);
    setList(list.map((x) => (x === b ? { ...b, history, items: next } : x)));
    setChanges([]);
    setFilter("All");
  }
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s);
      setToast("Copied to clipboard");
    } catch {
      setFallback(s);
      setModal("Copy text");
    }
  }
  function change(x?: Item, kind: Kind = "Deliverables", quote = "") {
    setVerified(false);
    setEdit(x || { id: uid(), kind, text: quote, quote, topic: uid() });
    setModal(x ? "Edit item" : "Add item");
  }
  function apply() {
    const accepted = changes.filter((x) => picked.includes(x.id));
    const keep = items.filter(
      (x) =>
        !accepted.some((y) => y.topic === x.topic && !open(y)) ||
        x.kind === "Private notes",
    );
    const extra =
      accepted.some(
        (y) =>
          y.topic === "payment" &&
          /deposit/i.test(y.text) &&
          y.kind === "Deliverables",
      ) && items.some((x) => x.kind === "Out of scope" && x.topic === "payment")
        ? [
            {
              id: uid(),
              text: "Online payments other than the approved deposit.",
              kind: "Out of scope" as Kind,
              topic: "payment",
              quote: "",
            },
          ]
        : [];
    save([...keep, ...accepted, ...extra]);
    go("Brief");
    setToast("Selected changes applied. Undo is available.");
  }
  const qs = questions(items),
    answerText = qs.map((x, i) => i + 1 + ". " + x.text).join("\n");
  const shown = items.filter(
    (x) =>
      filter === "All" ||
      filter === x.kind ||
      (filter === "Confirmed" && !open(x) && x.kind !== "Private notes"),
  );
  const evidence = selected?.quote || "",
    pos = b?.source.indexOf(evidence) ?? -1;
  const label = (x: Item) =>
    open(x) || x.kind === "Out of scope" || x.kind === "Private notes"
      ? x.kind
      : x.kind === "Client responsibilities"
        ? "Client responsibility"
        : x.kind === "Details"
          ? "Detail"
          : "Deliverable";
  const matches =
    page === "My briefs"
      ? list.filter((x) =>
          (x.name + " " + x.source)
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
        )
      : [];
  const brand = (
    <button
      className="brand"
      onClick={() => {
        if (page !== "New brief") {
          setRaw("");
          setType(types[0]);
          setManual(false);
        }
        go("New brief");
      }}
    >
      <img src="/mark.svg" alt="" />
      BriefReady
    </button>
  );
  return (
    <div className={dark ? "app dark" : "app"}>
      <header>
        <div className="shell">
          {brand}
          {!preview && (
            <nav>
              {(["New brief", "My briefs"] as Page[]).map((p, i) => (
                <button
                  key={p}
                  className={page === p ? "active" : ""}
                  onClick={() => {
                    if (p === "New brief" && page !== "New brief") {
                      setRaw("");
                      setType(types[0]);
                      setManual(false);
                    }
                    go(p);
                  }}
                >
                  {i ? <FolderOpen /> : <Plus />}
                  {p}
                </button>
              ))}
            </nav>
          )}
          <div className="tools">
            {!preview && (
              <button
                aria-label="How it works"
                onClick={() => setModal("How it works")}
              >
                <CircleHelp />
                <span>How it works</span>
              </button>
            )}
            <button
              className="theme"
              aria-label="Toggle theme"
              onClick={() => {
                rememberTheme(!dark);
                setDark(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      {page === "New brief" ? (
        <main className="home">
          <div className="hero">
            <h1>
              Messy requests,{" "}
              <em>
                clear briefs.
                <Flourish />
              </em>
            </h1>
            <p>
              Turn client messages into a project brief with clear scope and
              next steps.
            </p>
          </div>
          <section className="composer">
            <div className="inputBar">
              <small className="mobileCount">
                {raw.length.toLocaleString("en-US")} / 12,000
              </small>
              <div
                className="channels"
                role="group"
                aria-label="Request source"
              >
                <button
                  aria-pressed="true"
                  onClick={() => input.current?.focus()}
                >
                  <AlignLeft /> Text
                </button>
                {[MessageCircle, Mic, Image, PhoneCall].map((Icon, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setImportMode(i);
                      setModal("Import request");
                    }}
                  >
                    <Icon />
                    {["WhatsApp", "Voice", "Screenshot", "Live call"][i]}
                  </button>
                ))}
              </div>
              <button
                className="paste"
                title="Paste from clipboard"
                onClick={async () => {
                  try {
                    const t = await navigator.clipboard.readText();
                    if (t.length > 12000 || !t.trim())
                      return setToast("Paste up to 12,000 characters of text.");
                    setRaw(t);
                  } catch {
                    setToast(
                      "Press Ctrl + V or use your device’s paste action.",
                    );
                  }
                  input.current?.focus();
                }}
              >
                <Clipboard />
                Paste
              </button>
            </div>
            <textarea
              id="request"
              aria-label="Client request"
              ref={input}
              value={raw}
              maxLength={12000}
              placeholder="Paste a client’s email, chat, or project description here…"
              onChange={(e) => setRaw(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) start();
              }}
            />
            <div className="row actions">
              <div className="inline">
                <label className="select">
                  <ScanLine />
                  <select
                    aria-label="Project type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    {types.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <ChevronDown />
                </label>
                <button
                  className="attach"
                  aria-label="Import text file"
                  title="Import a text or Markdown file"
                  onClick={() => file.current?.click()}
                >
                  <Paperclip />
                  <span>Attach file</span>
                </button>
                <input
                  type="file"
                  hidden
                  ref={file}
                  accept=".txt,.md,text/plain"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    try {
                      if (f.size > 48000 || !/\.(txt|md)$/i.test(f.name))
                        throw Error();
                      const t = await f.text();
                      if (t.length > 12000) throw Error();
                      setRaw(t);
                    } catch {
                      setToast(
                        "Use a .txt or .md file up to 12,000 characters.",
                      );
                    }
                  }}
                />
              </div>
              <div className="inline">
                <small>{raw.length.toLocaleString("en-US")} / 12,000</small>
                <button
                  className="primary"
                  title="Ctrl or Cmd + Enter"
                  disabled={!raw.trim()}
                  onClick={start}
                >
                  <Sparkles /> {manual ? "Review manually" : "Review request"}
                </button>
              </div>
            </div>
          </section>
          <div className="privacy">
            <span>
              <ShieldCheck />
              {manual ? "Private to this tab" : "Preview before sending"}
            </span>
            <label>
              <input
                type="checkbox"
                checked={manual}
                onChange={(e) => setManual(e.target.checked)}
              />
              Review manually
            </label>
          </div>
          <div className="sampleHead">
            <span>
              <Layers /> Try an example
            </span>
            <i />
            <button onClick={() => setModal("Guided tour")}>
              <BookOpen />
              Guided tour
            </button>
            <button onClick={() => setModal("Trust checks")}>
              <ShieldCheck />
              Trust checks
            </button>
          </div>
          <div className="samples">
            {samples.map((x, i) => (
              <button
                key={x.name}
                onClick={() => {
                  setRaw(x.text);
                  setType(x.type);
                  input.current?.focus();
                }}
              >
                <Art i={i} />
                <div>
                  {x.name}
                  <small>
                    {
                      ["Website development", "Graphic design", "Social media"][
                        i
                      ]
                    }
                  </small>
                </div>
                <ArrowUpRight />
              </button>
            ))}
          </div>
        </main>
      ) : page === "My briefs" ? (
        <main className="library">
          <div className="row">
            <h2>My briefs</h2>
            <button
              className="primary"
              onClick={() => {
                setRaw("");
                setType(types[0]);
                go("New brief");
              }}
            >
              <Plus />
              New brief
            </button>
          </div>
          <p>Saved in this tab for this session only.</p>
          <input
            className="search"
            type="search"
            aria-label="Search briefs"
            placeholder="Search briefs by title or request"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="projects">
            {list.length > 0 && !matches.length && (
              <p>No matching briefs. Try another title or keyword.</p>
            )}
            {!list.length && (
              <section className="panel">
                Your reviewed requests will appear here.
              </section>
            )}
            {matches.map((x) => (
              <section className="project panel" key={x.id}>
                <button
                  aria-label={x.name}
                  onClick={() => {
                    setId(x.id);
                    go("Review");
                  }}
                >
                  <div className="row">
                    <FileText />
                    {x.type}
                    <ChevronRight />
                  </div>
                  <strong>{x.name}</strong>
                  <small>
                    {readiness(x.items).score}% ready ·{" "}
                    {x.items.filter(open).length} open
                  </small>
                  <progress
                    aria-label="Brief readiness"
                    max={100}
                    value={readiness(x.items).score}
                  />
                </button>
                <button
                  aria-label={"Delete " + x.name}
                  onClick={() => {
                    setId(x.id);
                    setModal("Delete brief?");
                  }}
                >
                  <Trash2 />
                </button>
              </section>
            ))}
          </div>
          {list.length > 0 && (
            <button onClick={() => setModal("Clear session?")}>
              Clear session
            </button>
          )}
        </main>
      ) : (
        b && (
          <main className={preview ? "work preview" : "work editing"}>
            <div className="row wrap">
              <button
                onClick={() => {
                  if (preview) go("Brief");
                  else {
                    setRaw(b.source);
                    setType(b.type);
                    go("New brief");
                  }
                }}
              >
                <ArrowLeft />
                {preview ? "Back to editor" : "Original request"}
              </button>
              {preview ? (
                <div className="inline">
                  <button onClick={() => setModal("Share and replies")}>
                    <Share2 />
                    Share
                  </button>
                  <button onClick={() => window.print()}>
                    <Printer />
                    Print
                  </button>
                  <button
                    className="outline"
                    onClick={() =>
                      copy(printText(b.name, items) + "\n\n" + step)
                    }
                  >
                    <Copy />
                    Copy client brief
                  </button>
                  <PdfButton
                    primary
                    report={clientReport(b.name, items, step)}
                  />
                </div>
              ) : (
                <>
                  <button
                    aria-label="Undo"
                    title="Undo"
                    disabled={!b.history.length}
                    onClick={() => save(b.history[0], true)}
                  >
                    <Undo2 />
                    <span>Undo</span>
                  </button>
                  <button
                    className="primary"
                    onClick={() =>
                      go(page === "Review" ? "Brief" : "Client preview")
                    }
                  >
                    {page === "Review" ? "Build brief" : "Client preview"}
                    <ArrowRight />
                  </button>
                </>
              )}
            </div>
            {!preview && (
              <>
                <div className="row wrap">
                  <h2>{b.name}</h2>
                  <small>
                    {b.type} · {b.model || "Browser rules"} · Check every item
                  </small>
                </div>
                {b.warnings?.map((w) => (
                  <p key={w}>{w}</p>
                ))}
                <div className="reviewNav">
                  <div className="tabs">
                    {tabs.map((t) => (
                      <button
                        className={page === t ? "active" : ""}
                        key={t}
                        onClick={() => go(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="studioBar">
                    <button onClick={() => setModal("Brief tools")}>
                      <WandSparkles />
                      Brief tools
                    </button>
                    <button onClick={() => setModal("Version history")}>
                      <History />
                      History ({b.history.length})
                    </button>
                    <button onClick={() => setModal("Share and replies")}>
                      <Share2 />
                      {b.link ? "Replies" : "Share"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {page === "Review" ? (
              <div className="grid">
                <aside>
                  <Meter
                    items={items}
                    jump={(x) => {
                      setFilter("All");
                      setFocus(x.id);
                      requestAnimationFrame(() =>
                        document
                          .getElementById("decision-" + x.id)
                          ?.scrollIntoView({ block: "center" }),
                      );
                    }}
                  />
                  <section className="panel">
                    <h3>Client request</h3>
                    <p className="source" id="source">
                      {pos >= 0 && evidence ? (
                        <>
                          {b.source.slice(0, pos)}
                          <mark>{evidence}</mark>
                          {b.source.slice(pos + evidence.length)}
                        </>
                      ) : (
                        b.source
                      )}
                    </p>
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        const s = window.getSelection()?.toString() || "";
                        change(
                          undefined,
                          "Deliverables",
                          s && b.source.includes(s) ? s : "",
                        );
                      }}
                    >
                      <Plus />
                      Add selected text
                    </button>
                  </section>
                  <button
                    className="outline"
                    disabled={!qs.length}
                    onClick={() => copy(answerText)}
                  >
                    <Copy />
                    Copy questions ({qs.length})
                  </button>
                </aside>
                <div>
                  <div className="row">
                    <h3>Review findings</h3>
                    <button onClick={() => change()}>
                      <Plus />
                      Add item
                    </button>
                  </div>
                  <div className="filters">
                    {[
                      "All",
                      "Confirmed",
                      "Unclear",
                      "Missing",
                      "Out of scope",
                    ].map((v) => (
                      <button
                        key={v}
                        className={filter === v ? "on" : ""}
                        onClick={() => setFilter(v)}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  {!shown.length && (
                    <p>
                      No items here. Add an item manually or change the filter.
                    </p>
                  )}
                  {shown.map((x) => (
                    <section
                      id={"decision-" + x.id}
                      className={
                        "panel finding " + (focus === x.id ? "chosen" : "")
                      }
                      key={x.id}
                    >
                      <div className="row">
                        <span className="badge" data-kind={x.kind}>
                          {x.assumption ? "Private assumption" : label(x)}
                        </span>
                        <button
                          aria-label="Edit item"
                          onClick={() => change(x)}
                        >
                          <PenLine />
                        </button>
                      </div>
                      <strong>{x.text}</strong>
                      {x.impact && <p>{x.impact}</p>}
                      <Readings item={x} />
                      {x.quote &&
                        (x.followUp || !b.source.includes(x.quote) ? (
                          <p className="quote">Later message · “{x.quote}”</p>
                        ) : (
                          <button
                            className="quote"
                            onClick={() => {
                              setFocus(x.id);
                              requestAnimationFrame(() =>
                                document
                                  .querySelector("#source mark")
                                  ?.scrollIntoView({ block: "nearest" }),
                              );
                            }}
                          >
                            “{x.quote}” <ArrowUpRight />
                          </button>
                        ))}
                      {open(x) && (
                        <div className="row">
                          <button
                            onClick={() => {
                              change({
                                ...x,
                                kind: "Details",
                                text: "",
                                quote: "",
                                impact: "",
                                skip: false,
                              });
                              setModal("Record client answer");
                            }}
                          >
                            <Plus />
                            Add answer
                          </button>
                          <button
                            onClick={() =>
                              save(
                                items.map((y) =>
                                  x === y ? { ...x, skip: !x.skip } : y,
                                ),
                              )
                            }
                          >
                            {x.skip ? "Include question" : "Defer"}
                          </button>
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              </div>
            ) : page === "Changes" ? (
              <section className="panel">
                <div className="row wrap">
                  <h3>Compare a client follow-up</h3>
                  <button
                    className="outline"
                    onClick={() => update({ baseline: [...items] })}
                  >
                    {b.baseline
                      ? "Update agreed baseline"
                      : "Mark scope agreed"}
                  </button>
                </div>
                {b.baseline && (
                  <details>
                    <summary>
                      Agreed scope ·{" "}
                      {
                        b.baseline.filter((x) => x.kind === "Deliverables")
                          .length
                      }{" "}
                      deliverables
                    </summary>
                    {compose(b.baseline).map((g) => (
                      <p key={g.title}>
                        {g.title} — {g.lines.join(" · ")}
                      </p>
                    ))}
                    <small>
                      Proposals compare against your latest draft. This snapshot
                      stays fixed until you update it.
                    </small>
                  </details>
                )}
                <p>
                  Paste the new message. Only the changes you select will update
                  the brief.
                </p>
                <textarea
                  aria-label="Follow-up"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setComparison("");
                    setChanges([]);
                  }}
                  placeholder="For example, take a deposit online."
                  maxLength={12000}
                />
                <button
                  className="primary"
                  disabled={!message.trim()}
                  onClick={() => {
                    setModal("Review before sending");
                    setPicked([]);
                  }}
                >
                  Compare changes
                  <ArrowRight />
                </button>
                {comparison && <p>{comparison}</p>}
                {changes.map((x) => {
                  const prev = items.filter(
                    (y) => y.topic === x.topic && y.kind !== "Private notes",
                  );
                  const same = prev.some((y) => y.text === x.text);
                  return (
                    <section className="diff" key={x.id}>
                      <label>
                        <input
                          type="checkbox"
                          disabled={same}
                          checked={picked.includes(x.id)}
                          onChange={(e) =>
                            setPicked(
                              e.target.checked
                                ? [
                                    ...picked.filter(
                                      (id) =>
                                        changes.find((c) => c.id === id)
                                          ?.topic !== x.topic,
                                    ),
                                    x.id,
                                  ]
                                : picked.filter((i) => i !== x.id),
                            )
                          }
                        />
                        {same
                          ? "Already recorded"
                          : prev.length
                            ? "Changed · " + label(x)
                            : "New · " + label(x)}
                      </label>
                      {prev.length > 0 && (
                        <p>Before — {prev.map((y) => y.text).join(" ")}</p>
                      )}
                      <strong>Proposed — {x.text}</strong>
                      {prev.some((y) => y.kind === "Out of scope") &&
                        /deposit/i.test(x.text) && (
                          <p>Other online payments will remain excluded.</p>
                        )}
                    </section>
                  );
                })}
                {!!changes.length && (
                  <button
                    onClick={() =>
                      copy(
                        "Thanks for the update. Before I revise the agreed scope, could you confirm these points?\n" +
                          changes.map((x) => "• " + x.text).join("\n") +
                          "\nI’ll review the impact on effort and timing before committing.",
                      )
                    }
                  >
                    <Copy />
                    Copy change reply
                  </button>
                )}
                {!!changes.length && (
                  <div className="row">
                    <button
                      onClick={() => {
                        setMessage("");
                        setChanges([]);
                      }}
                    >
                      Decline changes
                    </button>
                    <button
                      className="primary"
                      disabled={!picked.length}
                      onClick={apply}
                    >
                      Apply selected ({picked.length})
                    </button>
                  </div>
                )}
              </section>
            ) : preview ? (
              <article className="panel document">
                <small>Draft for confirmation</small>
                <h2>{b.name}</h2>
                {compose(items).map((g) => (
                  <section key={g.title}>
                    <h3>{g.title}</h3>
                    {g.lines.map((s, i) => (
                      <p key={i}>• {s}</p>
                    ))}
                  </section>
                ))}
                {!compose(items).length && <p>No client-facing items yet.</p>}
                <p>{step}</p>
              </article>
            ) : (
              <section className="panel document">
                <div className="row wrap">
                  <button
                    onClick={() => copy(answerText)}
                    disabled={!qs.length}
                  >
                    <Copy />
                    Copy questions
                  </button>
                  <button
                    disabled={!items.some((x) => x.kind === "Deliverables")}
                    onClick={() =>
                      copy(
                        items
                          .filter((x) => x.kind === "Deliverables")
                          .map((x) => "☐ " + x.text)
                          .join("\n"),
                      )
                    }
                  >
                    <Copy />
                    Copy checklist
                  </button>
                </div>
                {sections.map((k) => (
                  <section key={k}>
                    <div className="row">
                      <h3>{k}</h3>
                      <button
                        onClick={() => change(undefined, k)}
                        aria-label={"Add " + k}
                      >
                        <Plus />
                      </button>
                    </div>
                    {items
                      .filter((x) => x.kind === k)
                      .map((x) => (
                        <div className="row" key={x.id}>
                          <p>
                            {k === "Deliverables" ? "☐ " : ""}
                            {x.text}
                            {open(x) && !qs.includes(x) && (
                              <small> · Deferred</small>
                            )}
                          </p>
                          <button
                            aria-label="Edit item"
                            onClick={() => change(x)}
                          >
                            <PenLine />
                          </button>
                        </div>
                      ))}
                    {!items.some((x) => x.kind === k) && (
                      <small>None added</small>
                    )}
                  </section>
                ))}
              </section>
            )}
          </main>
        )
      )}
      {modal && (
        <Modal key={modal} title={modal} close={() => setModal("")}>
          {modal === "Import request" ? (
            <Intake
              initialMode={importMode}
              initial={raw}
              accept={(t) => {
                setRaw(t);
                setType(types[0]);
                setModal("");
                input.current?.focus();
              }}
            />
          ) : modal === "Guided tour" ? (
            <Tour start={demo} />
          ) : modal === "Trust checks" ? (
            <Trust
              report={fixtures.map((c) => {
                const rows = analyse(c.request, c.category);
                return {
                  name: c.request,
                  pass:
                    (Object.keys(c.expected).length > 0 || !rows.length) &&
                    Object.entries(c.expected).every(
                      ([key, val]) =>
                        rows.filter((x) => x.topic === key).length === 1 &&
                        rows.find((x) => x.topic === key)?.kind === val,
                    ) &&
                    !rows.some(
                      (x) =>
                        x.kind === "Deliverables" &&
                        c.forbidden &&
                        new RegExp(c.forbidden, "i").test(x.text),
                    ),
                };
              })}
            />
          ) : modal === "Brief tools" && b ? (
            <Toolbox
              title={b.name}
              items={items}
              step={step}
              setStep={(step) => update({ step })}
              copy={copy}
              source={b.source}
            />
          ) : modal === "Version history" && b ? (
            <Versions
              history={b.history}
              restore={(v) => {
                save(v);
                setModal("");
              }}
            />
          ) : modal === "Share and replies" && b ? (
            <Share
              title={b.name}
              items={items}
              step={step}
              link={b.link}
              store={(link) => update({ link })}
              apply={(next) => {
                save(next);
                setModal("");
                go("Brief");
              }}
              copy={copy}
            />
          ) : modal === "Review before sending" ? (
            <Analysis
              source={(page === "Changes" ? message : raw).trim()}
              category={
                page === "Changes" && b
                  ? b.type
                  : type === types[0]
                    ? classify(raw)
                    : type
              }
              follow={page === "Changes"}
              finish={finish}
            />
          ) : modal === "How it works" ? (
            <>
              <h3>1. Start with the client’s words</h3>
              <p>
                Paste a request or load an example. Check the masked preview and
                choose a model or use browser rules. Automatic results can miss
                context. Manual review starts with a blank list.
              </p>
              <h3>2. Check the evidence</h3>
              <p>
                Click a quotation to find it in the request. Edit the findings,
                add answers or defer questions. Up to five questions appear in
                the client draft.
              </p>
              <h3>3. Share only what’s agreed</h3>
              <p>
                Check the preview before copying. Private notes stay here. Use
                Changes for follow-ups and Undo to restore earlier decisions.
              </p>
            </>
          ) : modal === "Copy text" ? (
            <textarea
              readOnly
              value={fallback}
              onFocus={(e) => e.target.select()}
              aria-label="Select and copy"
            />
          ) : modal.endsWith("?") ? (
            <>
              {(modal.startsWith("Clear") ? list : [b]).some(
                (x) => x?.link && x.link.expires * 1000 > Date.now(),
              ) ? (
                <p>
                  Revoke active links in Share and replies before deleting. This
                  keeps you from losing the owner controls.
                </p>
              ) : (
                <>
                  <p>
                    This removes{" "}
                    {modal.startsWith("Clear")
                      ? "all briefs and the current request"
                      : "this brief"}{" "}
                    from this tab.
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      if (modal.startsWith("Clear")) {
                        setList([]);
                        setRaw("");
                        setMessage("");
                        setEdit(undefined);
                        setFallback("");
                        setChanges([]);
                        setPicked([]);
                        setId("");
                      } else setList(list.filter((x) => x.id !== id));
                      setModal("");
                    }}
                  >
                    Confirm
                  </button>
                </>
              )}
            </>
          ) : (
            edit && (
              <>
                <label>
                  Section
                  <select
                    value={edit.kind}
                    onChange={(e) => {
                      setVerified(false);
                      setEdit({ ...edit, kind: e.target.value as Kind });
                    }}
                  >
                    {sections.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <textarea
                  autoFocus
                  aria-label="Item wording"
                  value={edit.text}
                  onChange={(e) => {
                    setVerified(false);
                    setEdit({ ...edit, text: e.target.value });
                  }}
                />
                {edit.quote && <p>Source — {edit.quote}</p>}
                {reason && edit.text.trim() && (
                  <div className="notice">
                    <strong>Check this commitment</strong>
                    <p>{reason}</p>
                    {!reason.startsWith("This conflicts") && (
                      <label>
                        <input
                          type="checkbox"
                          checked={verified}
                          onChange={(e) => setVerified(e.target.checked)}
                        />
                        I verified this with the client
                      </label>
                    )}
                    <button
                      className="outline"
                      onClick={() => {
                        save([
                          ...items,
                          {
                            id: uid(),
                            topic: uid(),
                            kind: "Private notes",
                            text: edit.text,
                            quote: "",
                            assumption: true,
                          },
                        ]);
                        setModal("");
                        setToast("Saved privately. Existing scope preserved.");
                      }}
                    >
                      Keep as private assumption
                    </button>
                  </div>
                )}
                {edit.kind === "Deliverables" && negative(edit.text) && (
                  <p>Keep exclusions separate from deliverables.</p>
                )}
                <div className="row">
                  {items.some((x) => x.id === edit.id) ? (
                    <button
                      onClick={() => {
                        save(items.filter((x) => x.id !== edit.id));
                        setModal("");
                      }}
                    >
                      <Trash2 />
                      Remove
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    className="primary"
                    disabled={
                      !!guarded ||
                      !edit.text.trim() ||
                      (edit.kind === "Deliverables" && negative(edit.text))
                    }
                    onClick={() => {
                      const updated = {
                        ...edit,
                        assumption:
                          edit.kind === "Private notes" && edit.assumption,
                        followUp: isAnswer || verified || edit.followUp,
                        text:
                          isAnswer && edit.kind === "Details"
                            ? (items.find((x) => x.id === edit.id)?.text ||
                                "Answer") +
                              " — " +
                              edit.text
                            : edit.text,
                        quote:
                          edit.kind === "Missing"
                            ? ""
                            : isAnswer
                              ? edit.text
                              : verified
                                ? ""
                                : edit.quote,
                      };
                      save(
                        items.some((x) => x.id === edit.id)
                          ? items.map((x) => (x.id === edit.id ? updated : x))
                          : [...items, updated],
                      );
                      setModal("");
                    }}
                  >
                    <Check />
                    Save item
                  </button>
                </div>
              </>
            )
          )}
        </Modal>
      )}
      {toast && <div role="status">{toast}</div>}
    </div>
  );
}
function Root() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => setHash(location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  const token = hash.match(/^#\/client\/([A-Za-z0-9_-]+)$/)?.[1];
  return token ? <SharedPage key={token} token={token} /> : <App />;
}
createRoot(document.getElementById("root")!).render(<Root />);
