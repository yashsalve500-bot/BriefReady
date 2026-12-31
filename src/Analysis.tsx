import { useEffect, useRef, useState } from "react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { analyse, sections, uid, type Item } from "./engine";
import { mask } from "./mask";

export type Report = { items: Item[]; model: string; warnings: string[] };
type Health = { local: string; cloud: Record<string, string> };
type Props = {
  source: string;
  category: string;
  follow: boolean;
  finish: (r: Report) => void;
};

export function Analysis({ source, category, follow, finish }: Props) {
  const [health, setHealth] = useState<Health>();
  const [provider, setProvider] = useState("local");
  const [preview, setPreview] = useState(() => mask(source));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/health", {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(4000)]),
    })
      .then((r) => r.json())
      .then((h) => {
        if (!h.local || !h.cloud) throw Error();
        setHealth(h);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            "Analysis service unavailable. Use browser rules or restart the API.",
          );
      });
    return () => {
      controller.abort();
      active.current?.abort();
      active.current = null;
    };
  }, []);
  const browser = () => {
    active.current?.abort();
    active.current = null;
    finish({
      items: analyse(preview, category, follow).map((item) => {
        if (!item.quote) return item;
        const start = preview.indexOf(item.quote);
        if (start < 0) return item;
        const offset = Array.from(preview.slice(0, start)).length;
        return {
          ...item,
          quote: Array.from(source)
            .slice(offset, offset + Array.from(item.quote).length)
            .join(""),
        };
      }),
      model: "Browser rules",
      warnings: [],
    });
  };
  async function run() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError("");
    setSlow(false);
    const timer = setTimeout(() => setSlow(true), 8000);
    const timeout = setTimeout(
      () => controller.abort(),
      provider === "local" ? 20000 : 45000,
    );
    const request_id = uid();
    try {
      const res = await fetch("/v1/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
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
        (provider !== "local" && data.mode !== provider) ||
        !Array.isArray(data.items) ||
        typeof data.model !== "string" ||
        !Array.isArray(data.warnings)
      )
        throw Error("Invalid analysis response.");
      const masked = Array.from(preview),
        original = Array.from(source);
      const items = data.items.map(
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
      if (active.current === controller)
        finish({ items, model: data.model, warnings: data.warnings });
    } catch (e) {
      if (active.current === controller)
        setError(
          controller.signal.aborted
            ? "Analysis timed out. Your text is safe."
            : e instanceof Error
              ? e.message
              : "Analysis failed.",
        );
    } finally {
      clearTimeout(timer);
      clearTimeout(timeout);
      if (active.current === controller) {
        active.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <div className="consent">
      <p>
        {follow ? "Only the follow-up" : "Only this text"} and the project type
        will be sent to the analysis service. Check for names and sensitive
        details before continuing.
      </p>
      <textarea
        ref={field}
        readOnly
        aria-label="Redacted text"
        value={preview}
      />
      <div className="row">
        <button
          disabled={busy}
          onClick={() => {
            const el = field.current!;
            const a = el.selectionStart,
              b = el.selectionEnd;
            if (a === b) {
              setError("Select text in the preview to hide it.");
              return;
            }
            setPreview(
              preview.slice(0, a) +
                "•".repeat(Array.from(preview.slice(a, b)).length) +
                preview.slice(b),
            );
            setError("");
          }}
        >
          Hide selection
        </button>
        <button
          disabled={busy}
          onClick={() => {
            setPreview(mask(source));
            setError("");
          }}
        >
          Reset masking
        </button>
      </div>
      {health && (
        <>
          <label>
            Analysis engine
            <select
              value={provider}
              disabled={busy}
              onChange={(e) => {
                setProvider(e.target.value);
                setError("");
              }}
            >
              <option value="local">{health.local}</option>
              {["gemini", "groq"].map((name) => (
                <option value={name} key={name} disabled={!health.cloud[name]}>
                  {name === "gemini" ? "Gemini" : "Groq"} ·{" "}
                  {health.cloud[name] || "Not configured"}
                </option>
              ))}
            </select>
          </label>
          {provider === "local" ? (
            <p>
              <ShieldCheck /> Processed on the BriefReady server without a cloud
              provider. Requests are not saved by the API.
            </p>
          ) : (
            <p>
              Send to {provider}.{" "}
              {provider === "gemini"
                ? "Google may use unpaid API content for improvement and human review."
                : "Groq may retain data for abuse monitoring."}{" "}
              Retention depends on account settings.{" "}
              <a
                href={
                  provider === "gemini"
                    ? "https://ai.google.dev/gemini-api/terms"
                    : "https://console.groq.com/docs/your-data"
                }
                target="_blank"
                rel="noreferrer"
              >
                Review data terms
              </a>
            </p>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {slow && busy && (
        <p>Still working. You can switch to browser rules now.</p>
      )}
      <div className="row wrap">
        <button onClick={browser}>Use browser rules</button>
        {health ? (
          <button
            className="primary"
            disabled={busy || !preview.trim()}
            onClick={run}
          >
            {busy
              ? "Analysing…"
              : provider === "local"
                ? "Run analysis"
                : "Send to " + provider}{" "}
            <ArrowRight />
          </button>
        ) : (
          !error && <small>Checking service…</small>
        )}
      </div>
    </div>
  );
}
