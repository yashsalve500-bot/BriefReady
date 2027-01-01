import { Builder, Evidence } from "./Review";
import { exceedsLimit, requestIssue, checkFieldPaste } from "./inputChecks";
import { interpretations } from "./decisions";
import { Walkthrough } from "./Walkthrough";
import type { Demo, Stop } from "./tourData";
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
import { Examples } from "./Examples";
import { Letter, Art } from "./Art";
import { ReplyCard, Share, SharedPage } from "./Share";
import { Intake } from "./Intake";
import { Meter, Readings, Toolbox, Trust, Versions } from "./Studio";
import { guardReason, readiness } from "./decisions";
import { checks } from "./quality";
import { Quality } from "./TrustPage";
import { tr, localReport, reportText } from "./language";
import { analyse, improvedRequest, answerLabel } from "./engine";
import "./workspace.css";
import "./design.css";
import "./motion.css";
import { Landing } from "./Landing";
import "./analysis.css";
import { AudioLines, History, Share2, Play, WandSparkles } from "lucide-react";
import { Analysis, Controls, type Options, type Report } from "./Analysis";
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

import { MediaQuote, type Evidence as MediaEvidence } from "./Intake";
import { useLibrary, downloadBackup, readBackup, type Brief } from "./library";
import "./workflow.css";
type Page =
  "New brief" | "My briefs" | "Review" | "Brief" | "Changes" | "Client preview";
const tabs: Page[] = ["Review", "Brief", "Changes"];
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
function App({
  landing,
  example,
  scene,
  tour,
}: {
  landing?: boolean;
  example?: Demo;
  scene?: Stop;
  tour?: (step?: Stop) => void;
}) {
  const approved = scene === "result" || scene === "export";
  const answered =
    approved ||
    scene === "accepted" ||
    scene === "score" ||
    scene === "follow" ||
    scene === "changes";
  const examplePage: Page =
    scene === "request"
      ? "New brief"
      : scene === "brief" || scene === "accepted"
        ? "Brief"
        : scene === "changes" || scene === "follow"
          ? "Changes"
          : approved
            ? "Client preview"
            : "Review";
  const seed: Brief[] = example
    ? [
        {
          ...example.studio,
          items: approved
            ? example.final
            : answered
              ? example.answered
              : example.studio.items,
          history: answered ? [example.studio.items] : [],
          baseline:
            scene === "changes" || scene === "follow"
              ? example.answered
              : undefined,
        },
      ]
    : [];

  const [verified, setVerified] = useState(false);
  const [search, setSearch] = useState("");
  const {
    list,
    setList,
    device,
    toggle,
    ready,
    error: storageError,
  } = useLibrary(seed, !!example);
  const pendingEvidence = useRef<MediaEvidence | undefined>(undefined);
  const files = useRef(new Map<string, MediaEvidence>());
  const [hi, language] = useState(() => {
    try {
      return !example && localStorage.getItem("briefready-hi") === "yes";
    } catch {
      return false;
    }
  });
  const t = (value: string) => tr(value, hi);
  const [chapter, showChapter] = useState("All");
  const [client, setClient] = useState(false),
    [sort, setSort] = useState("Recent"),
    [removed, setRemoved] = useState<Brief>(),
    [signature, setSignature] = useState(() => {
      try {
        return localStorage.getItem("briefready-signature") || "";
      } catch {
        return "";
      }
    });
  const backup = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState<Page>(example ? examplePage : "New brief");
  const [id, setId] = useState(example?.studio.id ?? ""),
    [raw, setRaw] = useState(""),
    [type, setType] = useState(example?.studio.type ?? types[0]);
  const [importMode, setImportMode] = useState(0);
  const [dark, setDark] = useState(readDarkTheme),
    [modal, setModal] = useState(""),
    [toast, setToast] = useState("");
  const [edit, setEdit] = useState<Item>(),
    [focus, setFocus] = useState(
      scene === "evidence" ? example!.booking.id : "",
    ),
    [filter, setFilter] = useState(
      scene === "exclusion" ? "Out of scope" : "All",
    );
  const [message, setMessage] = useState(example?.message ?? ""),
    [changes, setChanges] = useState<Item[]>(
      scene === "changes" ? example!.changes : [],
    ),
    [picked, setPicked] = useState<string[]>(
      scene === "changes" ? [example!.launch.id] : [],
    );
  const [running, setRunning] = useState(false);
  const [options, setOptions] = useState<Options>({
    mode: "auto",
    compare: true,
  });
  const [last, setLast] = useState<string>();
  const [comparison, setComparison] = useState("");
  const [fallback, setFallback] = useState(""),
    [manual, setManual] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null),
    file = useRef<HTMLInputElement>(null);
  const b = list.find((x) => x.id === id),
    items = b?.items || [];
  const [fold, setFold] = useState<string[]>([]);
  const preview = page === "Client preview";
  const step =
    b?.step ?? "Please review the scope and confirm any outstanding decisions.";
  const previewReport = b
    ? localReport(clientReport(b.name, items, step), hi)
    : undefined;
  const update = (fields: Partial<Brief>) =>
    setList((old) =>
      old.map((x) =>
        x.id === id ? { ...x, ...fields, updated: Date.now() } : x,
      ),
    );
  const isAnswer = modal === "Record client answer";
  const reason = edit ? guardReason(edit, items, isAnswer) : "";
  const guarded = reason && (!verified || reason.startsWith("This conflicts"));
  useEffect(() => {
    if (!example || scene !== "request") return;
    const text = example.studio.source;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRaw(text);
      return;
    }
    let end = 0;
    const timer = setInterval(() => {
      end += 3;
      setRaw(text.slice(0, end));
      if (end >= text.length) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [example, scene]);
  useEffect(() => {
    if (toast) {
      let t = setTimeout(() => setToast(""), 3200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function go(p: Page) {
    setToast("");
    setRunning(false);
    setOptions((old) => ({ ...old, redaction: undefined }));
    setPage(p);
    showChapter("All");
    setFilter("All");
    setFocus("");
    setChanges([]);
    setMessage("");
    setComparison("");
    setPicked([]);
    window.scrollTo(0, 0);
  }
  function checkPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    if (exceedsLimit(e.currentTarget, e.clipboardData.getData("text/plain"))) {
      e.preventDefault();
      setToast("Nothing pasted. Shorten the message to fit 12,000 characters.");
    }
  }
  function beginAnalysis(source: string) {
    if (options.redaction && options.redaction.source !== source.trim()) {
      setToast(
        "Text changed after masking. Check Privacy & settings before sending.",
      );
      return;
    }
    const issue = requestIssue(
      options.redaction?.text ?? source,
      page === "Changes",
    );
    if (issue) return setToast(issue);
    setToast("");
    setRunning(true);
    window.scrollTo(0, 0);
  }
  function start() {
    if (!raw.trim()) return;
    if (
      !manual &&
      /^(?:how are you|good (?:morning|night|evening)|what(?:'s| is) the weather(?: today)?|see you (?:soon|tomorrow)|let['’]s meet for lunch|ok(?:ay)?|bye)[.?!\s]*$/i.test(
        raw.trim(),
      )
    )
      return setToast(
        "This looks like a conversation. Add what you want to make or choose manual review.",
      );
    if (
      !manual &&
      /^(hi|hello|hey|thanks|thank you)(?: for (?:your help|getting back to me))?[.!?\s]*$/i.test(
        raw.trim(),
      )
    )
      return setToast("Add a project request or choose manual review.");
    if (!manual) {
      beginAnalysis(raw);
      return;
    }
    finish({ items: [], model: "Manual review", warnings: [] });
  }
  function finish(report: Report, sample?: (typeof samples)[number]) {
    setRunning(false);
    setModal("");
    if (!sample && page === "Changes") {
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
    const s = sample?.text ?? raw.trim(),
      t = sample?.type ?? (type === types[0] ? classify(s) : type);
    const name =
      samples.find((x) => x.text === s)?.name ||
      t + " brief " + (list.length + 1);
    const next = {
      id: uid(),
      name,
      type: t,
      source: s,
      client: sample ? sample.format === "Client perspective" : client,
      updated: Date.now(),
      step: signature.trim()
        ? "Please review the scope and confirm any outstanding decisions.\n\n" +
          signature.trim()
        : undefined,
      ...report,
      history: [],
    };
    if (pendingEvidence.current?.source === s && !sample)
      files.current.set(next.id, pendingEvidence.current);
    pendingEvidence.current = undefined;
    setList([next, ...list]);
    setId(next.id);
    go("Review");
  }
  function save(next: Item[], undo = false) {
    if (!b) return;
    const history = undo
      ? b.history.slice(1)
      : [b.items, ...b.history].slice(0, 25);
    setList(
      list.map((x) =>
        x === b ? { ...b, history, items: next, updated: Date.now() } : x,
      ),
    );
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
  const matching = (v: string) =>
    items.filter(
      (x) =>
        v === "All" ||
        v === x.kind ||
        (v === "Confirmed" &&
          !open(x) &&
          x.kind !== "Private notes" &&
          x.kind !== "Out of scope"),
    );
  const shown = matching(filter);
  function jump(x: Item) {
    setFilter("All");
    setFocus(x.id);
    setFold((old) => old.filter((id) => id !== x.id));
    requestAnimationFrame(() =>
      document
        .getElementById("decision-" + x.id)
        ?.scrollIntoView({ block: "center" }),
    );
  }
  function answer(x: Item, text = "") {
    change({ ...x, kind: "Details", text, quote: "", impact: "", skip: false });
    setModal("Record client answer");
  }
  const question = isAnswer ? items.find((x) => x.id === edit?.id) : undefined;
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
      ? list
          .filter((x) =>
            (x.name + " " + x.source)
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
          )
          .sort((a, b) =>
            sort === "Name"
              ? a.name.localeCompare(b.name)
              : sort === "Readiness"
                ? readiness(b.items).score - readiness(a.items).score
                : (b.updated || 0) - (a.updated || 0),
          )
      : [];
  useEffect(() => {
    if (!example) window.scrollTo(0, 0);
    // Browser Back must not replay a cancelled cloud request on Forward.
    if (landing) {
      setRunning(false);
      setModal("");
    }
  }, [landing, example]);
  const [browse, setBrowse] = useState(false);
  function loadSample(i?: number, instant = false) {
    if (i !== undefined) {
      const sample = samples[i];
      if (
        raw.trim() &&
        page === "New brief" &&
        !samples.some((s) => s.text === raw.trim()) &&
        !window.confirm(
          "Replace your current unsaved request with this example?",
        )
      )
        return;
      setRaw(sample.text);
      setClient(sample.format === "Client perspective");
      setType(sample.type);
      setManual(false);
      setBrowse(false);
      if (instant) {
        finish(
          {
            items: analyse(sample.text, sample.type),
            model: "Browser rules",
            warnings: [],
          },
          sample,
        );
      } else {
        go("New brief");
        requestAnimationFrame(() =>
          input.current?.focus({ preventScroll: true }),
        );
      }
    }
    if (landing) location.hash = "/app";
  }
  if (!ready) return <main role="status">Opening your saved briefs…</main>;
  if (landing && tour)
    return (
      <Landing
        dark={dark}
        resume={!!raw || page !== "New brief"}
        theme={() => {
          rememberTheme(!dark);
          setDark(!dark);
        }}
        tour={tour}
        open={loadSample}
      />
    );
  const brand = (
    <button
      className="brand"
      aria-label="BriefReady home"
      onClick={() => {
        if (example) return;
        setRunning(false);
        location.hash = "/";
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
                  {t(p)}
                </button>
              ))}
            </nav>
          )}
          <div className="tools">
            {!example && (
              <button
                className="langChoice"
                aria-label="Hindi assistance"
                aria-pressed={hi}
                title="Translate navigation, headings and supported client questions. Original wording is retained."
                onClick={() => {
                  language(!hi);
                  try {
                    localStorage.setItem("briefready-hi", hi ? "no" : "yes");
                  } catch {}
                }}
              >
                {hi ? "EN" : "हिं"}
              </button>
            )}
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
      {storageError && (
        <p role="alert" className="notice">
          {storageError}
        </p>
      )}
      {running ? (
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
          options={options}
          result={setLast}
          cancel={() => setRunning(false)}
          finish={finish}
        />
      ) : page === "New brief" ? (
        <main className="home">
          <div className="hero">
            <div className="intro">
              <h1>
                {hi ? (
                  client ? (
                    <>
                      अपनी ज़रूरत
                      <br />
                      साफ़ लिखें।
                    </>
                  ) : (
                    <>
                      बातचीत से
                      <br />
                      स्पष्ट ब्रीफ़ बनाएँ।
                    </>
                  )
                ) : client ? (
                  <>
                    Turn your idea
                    <br />
                    into a <em>clear request.</em>
                  </>
                ) : (
                  <>
                    From client chatter
                    <br />
                    to a <em>clear brief.</em>
                  </>
                )}
              </h1>
              <button
                className="launchTour"
                onClick={() => tour?.()}
                aria-label="Guided tour"
              >
                <Play fill="currentColor" />
                Take the guided tour <small>90 sec</small>
              </button>
            </div>
            <Letter />
          </div>
          {!example && (
            <div className="modeBar" role="group" aria-label="Request mode">
              <button aria-pressed={!client} onClick={() => setClient(false)}>
                {t("Review a client request")}
              </button>
              <button aria-pressed={client} onClick={() => setClient(true)}>
                {t("Improve my own request")}
              </button>
            </div>
          )}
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
                  <AlignLeft /> {t("Text")}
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
                    {t(["WhatsApp", "Voice", "Screenshot", "Live call"][i])}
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
                {t("Paste")}
              </button>
            </div>
            <textarea
              id={example ? "tour-request" : "request"}
              aria-label="Client request"
              ref={input}
              value={raw}
              onPaste={checkPaste}
              maxLength={12000}
              placeholder={
                hi
                  ? "अपना प्रोजेक्ट, संदेश या ज़रूरत यहाँ लिखें…"
                  : client
                    ? "Describe the project you want a freelancer to help with…"
                    : "Paste a client’s email, chat, or project description here…"
              }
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
                      if (
                        !t.trim() ||
                        t.includes("\0") ||
                        t.includes("\uFFFD") ||
                        t.length > 12000
                      )
                        throw Error();
                      setRaw(t);
                    } catch {
                      setToast(
                        "Choose a nonempty UTF-8 .txt or .md file up to 12,000 characters.",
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
                  {manual
                    ? "Review manually"
                    : t(client ? "Check my request" : "Analyze request")}{" "}
                  <ArrowRight />
                </button>
              </div>
            </div>
          </section>
          <div className="analysisControls">
            <Controls
              source={raw.trim()}
              options={options}
              change={setOptions}
              manual={manual}
              last={last}
              demo={!!example}
            />
            <div className="privacy">
              <label>
                <input
                  type="checkbox"
                  checked={manual}
                  onChange={(e) => setManual(e.target.checked)}
                />
                Review manually
              </label>
            </div>
          </div>
          <div className="sampleHead">
            <span>
              <Layers /> Try an example
            </span>
            <i />
            <button onClick={() => setModal("Trust checks")}>
              <ShieldCheck />
              {t("Trust checks")}
            </button>
          </div>
          <button
            className="browseSamples"
            aria-expanded={browse}
            onClick={() => setBrowse(!browse)}
          >
            {browse
              ? "Show quick picks"
              : "Browse all " + samples.length + " examples"}{" "}
            <Layers />
          </button>
          {browse ? (
            <Examples open={loadSample} />
          ) : (
            <div className="samples">
              {samples.slice(0, 3).map((x, i) => (
                <button key={x.name} onClick={() => loadSample(i)}>
                  <Art i={i} />
                  <div>
                    {x.name}
                    <small>{x.category}</small>
                  </div>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          )}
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
                setManual(false);
                go("New brief");
              }}
            >
              <Plus />
              New brief
            </button>
          </div>
          <section className="libraryTools">
            <div className="row wrap">
              <label>
                <input type="checkbox" checked={device} onChange={toggle} />{" "}
                Save on this device
              </label>
              <select
                aria-label="Sort briefs"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                {["Recent", "Name", "Readiness"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <button
                disabled={!list.length}
                onClick={() => {
                  if (
                    window.confirm(
                      "Export original text and private notes? Keep this file private. Active share credentials are excluded.",
                    )
                  )
                    downloadBackup(list);
                }}
              >
                Export backup
              </button>
              <button onClick={() => backup.current?.click()}>
                Import backup
              </button>
              <input
                hidden
                ref={backup}
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  try {
                    if (file.size > 20_000_000) throw Error();
                    const more = readBackup(await file.text());
                    if (
                      window.confirm(
                        "Import " + more.length + " briefs as separate drafts?",
                      )
                    )
                      setList((old) => [...more, ...old]);
                  } catch {
                    setToast("Select a valid BriefReady backup under 20 MB.");
                  }
                }}
              />
            </div>
            <p>
              {device
                ? "Stored in this browser until you remove them."
                : "Drafts and link controls stay in this tab for this session."}
            </p>
            <details>
              <summary>Profile and sign-off</summary>
              <label>
                Signature for new briefs
                <input
                  maxLength={160}
                  placeholder="Your name · Studio"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                />
              </label>
              <button
                onClick={() => {
                  try {
                    localStorage.setItem("briefready-signature", signature);
                    setToast("Signature saved for new briefs on this device.");
                  } catch {
                    setToast("Device preferences unavailable.");
                  }
                }}
              >
                Save on device
              </button>
            </details>
            {removed && (
              <button
                onClick={() => {
                  setList([removed, ...list]);
                  setRemoved(undefined);
                }}
              >
                Undo deletion · {removed.name}
              </button>
            )}
          </section>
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
                <div className="fileTools">
                  <button
                    onClick={() => {
                      const name = window.prompt("Brief title", x.name)?.trim();
                      if (name)
                        setList(
                          list.map((y) =>
                            y.id === x.id
                              ? {
                                  ...y,
                                  name: name.slice(0, 120),
                                  updated: Date.now(),
                                }
                              : y,
                          ),
                        );
                    }}
                  >
                    {t("Rename")}
                  </button>
                  <button
                    onClick={() =>
                      setList([
                        {
                          ...x,
                          id: uid(),
                          name: (x.name + " · Copy").slice(0, 120),
                          link: undefined,
                          baseline: undefined,
                          versions: [],
                          done: [],
                          history: [],
                          updated: Date.now(),
                        },
                        ...list,
                      ])
                    }
                  >
                    {t("Duplicate")}
                  </button>
                  {x.link && (
                    <button
                      onClick={() => {
                        setId(x.id);
                        go("Brief");
                        setModal("Share and replies");
                      }}
                    >
                      Manage link
                    </button>
                  )}
                  <button
                    aria-label={"Delete " + x.name}
                    onClick={() => {
                      setId(x.id);
                      setModal("Delete brief?");
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              </section>
            ))}
          </div>
          {list.length > 0 && (
            <button onClick={() => setModal("Clear session?")}>
              {t("Clear all briefs")}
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
                    setClient(!!b.client);
                    setRaw(b.source);
                    setType(b.type);
                    go("New brief");
                  }
                }}
              >
                <ArrowLeft />
                {t(preview ? "Back to editor" : "Original request")}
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
                    onClick={() => copy(reportText(previewReport!, hi))}
                  >
                    <Copy />
                    {t("Copy client brief")}
                  </button>
                  <PdfButton primary report={previewReport!} />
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
                    {t(page === "Review" ? "Build brief" : "Client preview")}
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
                {b.client && (
                  <section className="clientBuilder">
                    <div>
                      <h3>{t("Prepare your request")}</h3>
                      <p>
                        Answer the open questions, then copy your request for a
                        freelancer. Unanswered points stay visible.
                      </p>
                    </div>
                    <details>
                      <summary>{t("Preview improved request")}</summary>
                      <pre>{improvedRequest(items)}</pre>
                    </details>
                    <div className="row wrap">
                      <button
                        className="primary"
                        disabled={!improvedRequest(items)}
                        onClick={() => copy(improvedRequest(items))}
                      >
                        {t("Copy improved request")}
                      </button>
                      {qs[0] && (
                        <button onClick={() => answer(qs[0])}>
                          {t("Answer next question")}
                        </button>
                      )}
                    </div>
                  </section>
                )}
                {!example &&
                  b.model === "Browser rules" &&
                  page === "Review" && (
                    <button
                      className="outline"
                      onClick={() => {
                        setClient(!!b.client);
                        setRaw(b.source);
                        setType(b.type);
                        setManual(false);
                        go("New brief");
                      }}
                    >
                      Edit and analyse again
                    </button>
                  )}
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
                        {tr(t, hi)}
                      </button>
                    ))}
                  </div>
                  <div className="studioBar">
                    <button onClick={() => setModal("Brief tools")}>
                      <WandSparkles />
                      {t("Brief tools")}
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
                  <Meter items={items} jump={jump} />
                  <section className="panel">
                    <h3>{t("Client request")}</h3>
                    <small>Select a highlight to review its finding.</small>
                    <Evidence
                      source={b.source}
                      items={items}
                      focus={focus}
                      jump={jump}
                    />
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
                    <h3>{t("Review findings")}</h3>
                    <button onClick={() => change()}>
                      <Plus />
                      {t("Add item")}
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
                        {t(v)} · {matching(v).length}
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
                      data-topic={x.topic}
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
                          aria-expanded={!fold.includes(x.id)}
                          onClick={() =>
                            setFold((old) =>
                              old.includes(x.id)
                                ? old.filter((id) => id !== x.id)
                                : [...old, x.id],
                            )
                          }
                        >
                          {fold.includes(x.id) ? "Expand" : "Collapse"}
                        </button>
                        <button
                          aria-label="Edit item"
                          onClick={() => change(x)}
                        >
                          <PenLine />
                        </button>
                      </div>
                      <strong>{x.text}</strong>
                      {hi && t(x.text) !== x.text && (
                        <p lang="hi">{t(x.text)}</p>
                      )}
                      {!fold.includes(x.id) && (
                        <>
                          <small className="trace">
                            {open(x)
                              ? "Client to clarify"
                              : x.kind === "Client responsibilities"
                                ? "Client owns this"
                                : x.kind === "Deliverables"
                                  ? "Your delivery"
                                  : x.kind === "Private notes"
                                    ? "Only you"
                                    : "Shared scope"}{" "}
                            ·{" "}
                            {x.followUp
                              ? "Later input"
                              : x.quote && b.source.includes(x.quote)
                                ? "Source linked"
                                : x.kind === "Missing"
                                  ? "No source found"
                                  : "Manual entry"}
                          </small>
                          {x.impact && <p>{x.impact}</p>}
                          <Readings item={x} />
                          {files.current.has(b.id) &&
                            x.quote &&
                            !x.followUp && (
                              <MediaQuote
                                media={files.current.get(b.id)!}
                                quote={x.quote}
                              />
                            )}
                          {x.quote &&
                            (x.followUp || !b.source.includes(x.quote) ? (
                              <p className="quote">
                                Later message · “{x.quote}”
                              </p>
                            ) : (
                              <button
                                className="quote"
                                onClick={() => {
                                  setFocus(x.id);
                                  requestAnimationFrame(() =>
                                    document
                                      .querySelector(
                                        "#source mark[data-active=true]",
                                      )
                                      ?.scrollIntoView({ block: "nearest" }),
                                  );
                                }}
                              >
                                “{x.quote}” <ArrowUpRight />
                              </button>
                            ))}
                          {open(x) && (
                            <div className="row wrap">
                              <button onClick={() => answer(x)}>
                                <Plus />
                                {t("Add answer")}
                              </button>
                              {x.kind === "Missing" && (
                                <button
                                  onClick={() =>
                                    answer(x, "Not needed for this project.")
                                  }
                                >
                                  {t("Not needed")}
                                </button>
                              )}
                              <button
                                onClick={() =>
                                  save(
                                    items.map((y) =>
                                      x === y ? { ...x, skip: !x.skip } : y,
                                    ),
                                  )
                                }
                              >
                                {t(x.skip ? "Include question" : "Defer")}
                              </button>
                            </div>
                          )}
                        </>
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
                    onClick={() => {
                      if (
                        !window.confirm(
                          "Record this draft as the scope agreed with your client? Unresolved questions remain open.",
                        )
                      )
                        return;
                      update({
                        baseline: [...items],
                        versions: [
                          { at: Date.now(), items: [...items] },
                          ...(b.versions || []),
                        ].slice(0, 25),
                      });
                    }}
                  >
                    {b.baseline
                      ? "Update agreed baseline"
                      : "Mark scope agreed"}
                  </button>
                </div>
                {b.baseline && (
                  <details>
                    <summary>
                      Agreed scope{" "}
                      {b.versions?.length
                        ? "· " + new Date(b.versions[0].at).toLocaleString()
                        : ""}{" "}
                      ·{" "}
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
                      Each proposal shows the last agreement and current draft.
                      Applying a change edits the draft only.
                    </small>
                  </details>
                )}
                {b.versions?.slice(1).map((v) => (
                  <details key={v.at}>
                    <summary>
                      Previous agreement · {new Date(v.at).toLocaleString()}
                    </summary>
                    {compose(v.items).map((g) => (
                      <p key={g.title}>
                        {g.title} — {g.lines.join(" · ")}
                      </p>
                    ))}
                  </details>
                ))}
                <p>
                  Paste the new message. Only the changes you select will update
                  the brief.
                </p>
                <textarea
                  aria-label="Follow-up"
                  onPaste={checkPaste}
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
                    beginAnalysis(message);
                    setPicked([]);
                  }}
                >
                  {t("Compare changes")}
                  <ArrowRight />
                </button>
                <Controls
                  source={message.trim()}
                  options={options}
                  change={setOptions}
                  last={last}
                  demo={!!example}
                />
                {comparison && <p>{comparison}</p>}
                <div className="changeSet">
                  {changes.map((x) => {
                    const agreed = b.baseline?.filter(
                      (y) => y.topic === x.topic && y.kind !== "Private notes",
                    );
                    const prev = items.filter(
                      (y) => y.topic === x.topic && y.kind !== "Private notes",
                    );
                    const same = prev.some(
                      (y) => y.text === x.text && y.kind === x.kind,
                    );
                    const reversal = prev.some(
                      (y) =>
                        (y.kind === "Out of scope" &&
                          x.kind === "Deliverables") ||
                        (y.kind === "Deliverables" &&
                          x.kind === "Out of scope"),
                    );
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
                            : reversal
                              ? "Scope reversal · " + label(x)
                              : prev.length
                                ? "Changed · " + label(x)
                                : "New · " + label(x)}
                        </label>
                        {agreed && (
                          <p>
                            Agreed —{" "}
                            {agreed.map((y) => y.text).join(" ") ||
                              "Outside the recorded agreement"}
                            {agreed.some(
                              (y) => y.text === x.text && y.kind === x.kind,
                            )
                              ? " · Already agreed"
                              : ""}
                          </p>
                        )}
                        {prev.length > 0 && (
                          <p>Before — {prev.map((y) => y.text).join(" ")}</p>
                        )}
                        <strong>Proposed — {x.text}</strong>
                        {reversal && (
                          <p className="notice">
                            This reverses an existing scope decision. Confirm
                            the change with the client before applying it.
                          </p>
                        )}
                        {prev.some((y) => y.kind === "Out of scope") &&
                          /deposit/i.test(x.text) && (
                            <p>Other online payments will remain excluded.</p>
                          )}
                      </section>
                    );
                  })}
                </div>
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
                        setComparison("");
                        setPicked([]);
                        setOptions((old) => ({ ...old, redaction: undefined }));
                        setToast("Changes declined. Your brief is unchanged.");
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
                <small>{t("Draft for confirmation")}</small>
                {hi && (
                  <p lang="hi">
                    शीर्षक और उपलब्ध सवाल हिन्दी में हैं। मूल विवरण सुरक्षित रखा गया है।
                  </p>
                )}
                <h2>{b.name}</h2>
                {previewReport!.groups.map((g) => (
                  <section data-chapter={g.title} key={g.title}>
                    <h3>{g.title}</h3>
                    {g.lines.map((s, i) => (
                      <p key={i}>• {s}</p>
                    ))}
                  </section>
                ))}
                {!compose(items).length && <p>No client-facing items yet.</p>}
                <p>{previewReport!.step}</p>
              </article>
            ) : (
              <section className="panel document">
                <Builder
                  key={b.id}
                  items={items}
                  source={b.source}
                  answer={answer}
                />
                <div className="row wrap">
                  <button
                    onClick={() => copy(answerText)}
                    disabled={!qs.length}
                  >
                    <Copy />
                    {t("Copy questions")}
                  </button>
                  <button
                    disabled={!items.some((x) => x.kind === "Deliverables")}
                    onClick={() =>
                      copy(
                        items
                          .filter((x) => x.kind === "Deliverables")
                          .map(
                            (x) =>
                              (b.done?.includes(x.id) ? "☑ " : "☐ ") + x.text,
                          )
                          .join("\n"),
                      )
                    }
                  >
                    <Copy />
                    {t("Copy checklist")}
                  </button>
                </div>
                <nav className="briefNav" aria-label="Brief sections">
                  {["All", "Scope", "Open questions", "Private notes"].map(
                    (t) => (
                      <button
                        key={t}
                        aria-pressed={chapter === t}
                        onClick={() => showChapter(t)}
                      >
                        {t}
                      </button>
                    ),
                  )}
                </nav>
                {sections
                  .filter(
                    (k) =>
                      chapter === "All" ||
                      (chapter === "Scope"
                        ? sections.indexOf(k) < 4
                        : chapter === "Open questions"
                          ? ["Unclear", "Missing"].includes(k)
                          : k === chapter),
                  )
                  .map((k) => (
                    <section data-chapter={k} key={k}>
                      <div className="row">
                        <h3>
                          {t(k)}
                          {k === "Deliverables" && (
                            <small>
                              {" "}
                              ·{" "}
                              {
                                items.filter(
                                  (x) => x.kind === k && b.done?.includes(x.id),
                                ).length
                              }
                              /{items.filter((x) => x.kind === k).length} done
                            </small>
                          )}
                        </h3>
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
                              {k === "Deliverables" && (
                                <input
                                  type="checkbox"
                                  aria-label={"Complete " + x.text}
                                  checked={!!b.done?.includes(x.id)}
                                  onChange={(e) =>
                                    update({
                                      done: e.target.checked
                                        ? [...(b.done || []), x.id]
                                        : b.done?.filter((id) => id !== x.id),
                                    })
                                  }
                                />
                              )}
                              {x.text}
                              {open(x) && !qs.includes(x) && (
                                <small>
                                  {" "}
                                  · {x.skip ? "Deferred" : "Next round"}
                                </small>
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
              accept={(t, media) => {
                pendingEvidence.current = media;
                setRaw(t);
                setType(types[0]);
                setModal("");
                input.current?.focus();
              }}
            />
          ) : modal === "Trust checks" ? (
            <>
              <a href="#/trust" onClick={() => setModal("")}>
                Open full trust report ↗
              </a>
              <Trust report={Object.values(checks()).flat()} />
            </>
          ) : modal === "Brief tools" && b ? (
            <Toolbox
              hi={hi}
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
          ) : modal === "How it works" ? (
            <>
              <h3>1. Start with the client’s words</h3>
              <p>
                Paste a request or load an example. Analyze request masks
                contact details and tries Gemini, Groq, then BGE. Browser rules
                work when AI is unavailable. Open Privacy & settings to hide
                more text or keep analysis in the browser. Manual review starts
                with a blank list.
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
                    {device ? "from this device." : "from this tab."}
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      if (modal.startsWith("Clear")) {
                        files.current.clear();
                        pendingEvidence.current = undefined;
                        setRemoved(undefined);
                        setList([]);
                        setRaw("");
                        setMessage("");
                        setEdit(undefined);
                        setFallback("");
                        setChanges([]);
                        setPicked([]);
                        setId("");
                      } else {
                        files.current.delete(id);
                        setRemoved(b);
                        setList(list.filter((x) => x.id !== id));
                      }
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
                    disabled={isAnswer}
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
                {question && (
                  <>
                    <strong>{question.text}</strong>
                    <p>
                      Use only an answer the client has confirmed. Edit any
                      suggestion before saving.
                    </p>
                    <div className="branches">
                      {interpretations(question).map((text, i) => (
                        <button
                          key={i}
                          aria-pressed={edit.text === text}
                          onClick={() => {
                            setEdit({ ...edit, text });
                            setVerified(false);
                          }}
                        >
                          {text}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <textarea
                  autoFocus
                  aria-label="Item wording"
                  maxLength={12000}
                  onPaste={checkFieldPaste}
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
                  {!isAnswer && items.some((x) => x.id === edit.id) ? (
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
                        readings: undefined,
                        panel: undefined,
                        assumption:
                          edit.kind === "Private notes" && edit.assumption,
                        followUp: isAnswer || verified || edit.followUp,
                        text:
                          isAnswer && edit.kind === "Details"
                            ? answerLabel(question, edit.text)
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
                    {isAnswer ? "Confirm client answer" : "Save item"}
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
function Workspace({ landing }: { landing: boolean }) {
  const [playing, setPlaying] = useState(
    () => new URLSearchParams(location.search).get("tour") === "1",
  );
  const [tourStart, setTourStart] = useState<Stop>();
  const scroll = useRef(0);
  const launcher = useRef<HTMLElement | null>(null);
  function exit() {
    setPlaying(false);
    if (new URLSearchParams(location.search).get("tour") === "1") {
      const url = new URL(location.href);
      url.searchParams.delete("tour");
      history.replaceState(null, "", url);
    }
    requestAnimationFrame(() => {
      window.scrollTo(0, scroll.current);
      (
        launcher.current ??
        document.querySelector<HTMLButtonElement>(".launchTour, .lpTour")
      )?.focus({ preventScroll: true });
    });
  }
  return (
    <>
      <div hidden={playing}>
        <App
          landing={landing}
          tour={(step) => {
            setTourStart(step);
            launcher.current =
              document.activeElement instanceof HTMLButtonElement
                ? document.activeElement
                : null;
            scroll.current = window.scrollY;
            setPlaying(true);
          }}
        />
      </div>
      {playing && (
        <Walkthrough
          start={tourStart}
          exit={exit}
          render={(example, scene) =>
            scene === "sharing" || scene === "inbox" ? (
              <div className={readDarkTheme() ? "app dark" : "app"}>
                <main className="shared">
                  <div className="brand">
                    <img alt="" src="/mark.svg" />
                    BriefReady
                  </div>
                  <section className="panel examplePanel">
                    <h3>Share and replies</h3>
                    {scene === "sharing" ? (
                      <Share
                        title={example.studio.name}
                        items={example.studio.items}
                        step={example.snapshot.next_step}
                        store={() => {}}
                        apply={() => {}}
                        copy={() => {}}
                      />
                    ) : (
                      <ReplyCard
                        snapshot={example.snapshot}
                        r={{
                          id: example.booking.id,
                          replyId: "example",
                          answer: example.answer,
                        }}
                        items={example.studio.items}
                        apply={() => {}}
                      />
                    )}
                  </section>
                </main>
              </div>
            ) : scene === "client" ? (
              <SharedPage token="" example={example} />
            ) : (
              <App example={example} scene={scene} />
            )
          }
        />
      )}
    </>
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
  if (hash === "#/trust") return <Quality />;
  return token ? (
    <SharedPage key={token} token={token} />
  ) : (
    <Workspace landing={hash !== "#/app"} />
  );
}
createRoot(document.getElementById("root")!).render(<Root />);
