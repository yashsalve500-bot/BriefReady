import { Progress } from "./Review";
import { interpretations } from "./decisions";
import { useEffect, useRef, useState } from "react";
import { ShieldCheck, SlidersHorizontal, ArrowLeft } from "lucide-react";
import {
  health,
  indicator,
  names,
  route,
  type Mode,
  type Provider,
  type Health,
} from "./routing";
import { analyse, sections, uid, type Item } from "./engine";
import { mask } from "./mask";

export type Report = { items: Item[]; model: string; warnings: string[] };

export type Options = {
  mode: Mode;
  compare: boolean;
  redaction?: { source: string; text: string };
};
const masked = (source: string, options: Options) =>
  options.redaction?.source === source ? options.redaction.text : mask(source);

export function Controls({
  source,
  options,
  change,
  manual,
  last,
  demo,
}: {
  source: string;
  options: Options;
  change: (o: Options) => void;
  manual?: boolean;
  last?: string;
  demo?: boolean;
}) {
  const [status, setStatus] = useState<Health | null>();
  const [expanded, expand] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const { mode, compare } = options;
  const preview = masked(source, options);
  useEffect(() => {
    if (demo || manual || mode === "browser") {
      setStatus(undefined);
      return;
    }
    const c = new AbortController();
    let running = false;
    const refresh = async () => {
      if (running || document.hidden) return;
      running = true;
      try {
        const h = await health(c.signal);
        if (!c.signal.aborted) setStatus(h);
      } catch {
        if (!c.signal.aborted) setStatus(null);
      } finally {
        running = false;
      }
    };
    refresh();
    const timer = setInterval(refresh, 30000);
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      c.abort();
      clearInterval(timer);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [demo, manual, mode]);
  const stale = options.redaction && options.redaction.source !== source;
  const label = manual
    ? "Manual review"
    : demo
      ? "Demo"
      : indicator(status, mode, last);
  const [error, setError] = useState("");
  return (
    <div className="aiControls">
      <div className="aiLine">
        <span
          className="aiBadge"
          aria-live="polite"
          title={
            label === "AI ready"
              ? last === "cloud"
                ? "A cloud analysis succeeded this session."
                : "BGE passed its local probe. Cloud availability is checked on each request."
              : label
          }
          data-ready={label === "AI ready"}
        >
          {label}
        </span>
        <small>
          {manual || demo
            ? "Private to this tab"
            : mode === "auto"
              ? "Masks emails and phones before sending to Gemini or Groq."
              : mode === "local"
                ? "Masked text goes only to the BriefReady server."
                : "Analyze in this tab without sending text."}
        </small>
        {!manual && !demo && (
          <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
            <SlidersHorizontal />
            Privacy & settings
          </button>
        )}
      </div>
      {stale && !manual && (
        <p role="alert">
          Text changed after masking. Review the masked preview and hide
          sensitive details again, or reset masking to use automatic masking
          only.
        </p>
      )}
      {expanded && !manual && (
        <section className="aiOptions panel">
          <h3>
            <ShieldCheck /> Analysis settings
          </h3>
          <p>
            {status?.local && status.local !== "Rules"
              ? "BGE passed its local inference check. "
              : status === null
                ? "Analysis service unreachable. "
                : ""}
            {mode === "auto" && status && (
              <>
                Cloud providers configured:{" "}
                {["gemini", "groq"]
                  .filter((k) => status.cloud[k])
                  .map((k) => (k === "groq" ? "Groq" : "Gemini"))
                  .join(", ") || "none"}
                . Availability is checked during analysis.
              </>
            )}
          </p>
          <label>
            Processing
            <select
              value={mode}
              onChange={(e) =>
                change({ ...options, mode: e.target.value as Mode })
              }
            >
              <option value="auto">
                Automatic · Gemini → Groq → BGE → browser rules
              </option>
              <option value="local">Server only · BGE → browser rules</option>
              <option value="browser">Browser rules only</option>
            </select>
          </label>
          {mode === "auto" && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={compare}
                  onChange={(e) =>
                    change({ ...options, compare: e.target.checked })
                  }
                />{" "}
                Compare ambiguous phrases with four readings (up to four extra
                calls)
              </label>
              <p>
                Google may review unpaid API content. Groq may retain data for
                abuse monitoring. Check{" "}
                <a
                  href="https://ai.google.dev/gemini-api/terms"
                  target="_blank"
                  rel="noreferrer"
                >
                  Gemini terms
                </a>{" "}
                and{" "}
                <a
                  href="https://console.groq.com/docs/your-data"
                  target="_blank"
                  rel="noreferrer"
                >
                  Groq data controls
                </a>
                .
              </p>
            </>
          )}
          <label>
            Masked preview
            <textarea
              readOnly
              ref={field}
              value={preview}
              placeholder="Enter a request above to preview masking."
            />
          </label>
          <small>
            Masking can miss details. Select names or other sensitive text to
            hide them before analysis.
          </small>
          <div className="row wrap">
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const el = field.current!,
                  a = el.selectionStart,
                  b = el.selectionEnd;
                if (a === b)
                  return setError("Select text in the preview first.");
                change({
                  ...options,
                  redaction: {
                    source,
                    text:
                      preview.slice(0, a) +
                      "•".repeat(Array.from(preview.slice(a, b)).length) +
                      preview.slice(b),
                  },
                });
                setError("");
              }}
            >
              Hide selection
            </button>
            <button
              onClick={() => {
                change({ ...options, redaction: undefined });
                setError("");
              }}
            >
              Reset masking
            </button>
          </div>
          {error && <small role="alert">{error}</small>}
        </section>
      )}
    </div>
  );
}
type Props = {
  source: string;
  category: string;
  follow: boolean;
  options: Options;
  finish: (r: Report) => void;
  cancel: () => void;
  result: (s: string) => void;
};
export function Analysis({
  source,
  category,
  follow,
  options,
  finish,
  cancel,
  result,
}: Props) {
  const [preview] = useState(() => masked(source, options));
  const [quick] = useState(() => analyse(preview, category, follow));
  const [base, setBase] = useState<{ report: Report; masked: Item[] }>();
  const [stage, setStage] = useState("Checking available engines…");
  const active = useRef<AbortController | null>(null);
  function browser(warnings: string[] = []) {
    const original = Array.from(source);
    finish({
      items: quick.map((item) => {
        if (!item.quote) return item;
        const start = preview.indexOf(item.quote);
        if (start < 0) return item;
        const offset = Array.from(preview.slice(0, start)).length;
        return {
          ...item,
          quote: original
            .slice(offset, offset + Array.from(item.quote).length)
            .join(""),
        };
      }),
      model: "Browser rules",
      warnings,
    });
  }
  async function attempt(provider: Provider, signal: AbortSignal) {
    const request_id = uid();
    const res = await fetch("/v1/analyse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        request_id,
        source: preview,
        category,
        follow_up: follow,
        provider,
        consent: true,
      }),
    });
    if (!res.ok) {
      const failure = await res.json().catch(() => null);
      const detail =
        typeof failure?.detail === "string"
          ? failure.detail
          : "Analysis failed.";
      throw Error(detail + " Retry or use browser rules.");
    }
    const data = await res.json();
    if (
      data.request_id !== request_id ||
      data.mode !== provider ||
      !Array.isArray(data.items) ||
      typeof data.model !== "string" ||
      !Array.isArray(data.warnings)
    )
      throw Error("Invalid analysis response.");
    const masked = Array.from(preview),
      original = Array.from(source);
    const items: Item[] = data.items.map(
      (x: Item & { start: number; end: number }) => {
        if (
          !sections.includes(x.kind) ||
          typeof x.text !== "string" ||
          !x.text ||
          typeof x.topic !== "string" ||
          typeof x.quote !== "string" ||
          typeof x.id !== "string"
        )
          throw Error("Invalid item.");
        if (x.kind === "Missing") {
          if (x.quote || x.start !== null || x.end !== null)
            throw Error("Unexpected evidence.");
          return x;
        }
        if (
          !x.quote ||
          !Number.isInteger(x.start) ||
          !Number.isInteger(x.end) ||
          x.start < 0 ||
          x.end > masked.length ||
          masked.slice(x.start, x.end).join("") !== x.quote
        )
          throw Error("Evidence mismatch. Try browser rules.");
        return { ...x, quote: original.slice(x.start, x.end).join("") };
      },
    );

    if (!items.length && quick.length) throw Error("Empty analysis");
    return { items, data };
  }
  async function run(controller: AbortController) {
    const { signal } = controller;
    if (options.mode === "browser") return browser();
    const h = await health(signal).catch(() => null);
    if (signal.aborted) return;
    const routed = await route(options.mode, h, signal, attempt, (p, missed) =>
      setStage(
        (missed.length ? missed.join(" and ") + " unavailable · " : "") +
          "Checking evidence with " +
          names[p] +
          "…",
      ),
    );
    if (signal.aborted) return;
    if (!routed) {
      result("rules");
      return browser([
        "AI unavailable. Browser rules were used. Check the findings before sharing.",
      ]);
    }
    const {
      provider,
      value: { items, data },
      missed,
    } = routed;
    result(provider === "local" ? "local" : "cloud");
    const report: Report = {
      items,
      model: data.model,
      warnings: [
        ...(missed.length
          ? [
              missed.join(" and ") +
                " unavailable. Used " +
                names[provider] +
                ".",
            ]
          : []),
        ...data.warnings,
      ],
    };
    if (options.compare && provider !== "local") {
      const prompts = (data.items as Item[])
        .flatMap((x, i) => {
          if (
            x.kind !== "Unclear" ||
            !x.quote ||
            x.quote.length > 2000 ||
            /conflict|contradict|multiple delivery/i.test(x.impact || "")
          )
            return [];
          const choices = interpretations(x);
          return choices.length >= 2 &&
            choices.length <= 4 &&
            choices.every((v) => v.length <= 300)
            ? [{ i, quote: x.quote, choices }]
            : [];
        })
        .slice(0, 6);
      if (prompts.length) {
        setBase({ report, masked: data.items });
        try {
          const result = await fetch("/v1/readers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(10000),
            ]),
            body: JSON.stringify({
              provider,
              consent: true,
              questions: prompts.map(({ quote, choices }) => ({
                quote,
                choices,
              })),
            }),
          });
          if (!result.ok) throw Error();
          const panels: NonNullable<Item["panel"]>[] = await result.json();
          if (
            !Array.isArray(panels) ||
            panels.length !== prompts.length ||
            panels.some(
              (p, i) =>
                !Array.isArray(p.votes) ||
                p.votes.length !== prompts[i].choices.length ||
                ![...p.votes, p.unsure, p.responded].every(
                  (v) => Number.isInteger(v) && v >= 0,
                ) ||
                p.responded < 1 ||
                p.responded > 4 ||
                p.unsure + p.votes.reduce((a, b) => a + b, 0) !== p.responded,
            )
          )
            throw Error();
          prompts.forEach(({ i, choices }, j) => {
            items[i] = { ...items[i], readings: choices, panel: panels[j] };
          });
          if (panels[0].responded < 4)
            report.warnings.push(
              "Only " + panels[0].responded + " of 4 readers responded.",
            );
        } catch {
          if (controller.signal.aborted) return;
          report.warnings.push(
            "Reader comparison unavailable. Findings retained without votes.",
          );
        }
      }
    }
    if (!signal.aborted) finish(report);
  }
  useEffect(() => {
    const c = new AbortController();
    active.current = c;
    void run(c).catch(() => {
      if (!c.signal.aborted)
        browser(["Analysis interrupted. Browser rules were used."]);
    });
    return () => c.abort();
  }, []);
  return (
    <main className="analysisPage">
      <button
        onClick={() => {
          active.current?.abort();
          cancel();
        }}
      >
        <ArrowLeft /> Cancel and edit
      </button>
      <div className="analysisTitle">
        <small>
          {follow ? "Follow-up" : "Client request"} · {category}
        </small>
        <h1>
          {base ? "Comparing interpretations" : "Reading your request"}
          <em>…</em>
        </h1>
      </div>
      <section className="panel">
        <Progress
          stage={stage}
          items={base?.masked ?? quick}
          source={preview}
          comparing={!!base}
          accept={() => {
            active.current?.abort();
            if (base) finish(base.report);
            else browser();
          }}
        />
      </section>
    </main>
  );
}
