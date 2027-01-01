import {
  useState,
  useLayoutEffect,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { ArrowRight, ChevronLeft, Pause, Play, X } from "lucide-react";
import { stops, studioWalkthrough, type Demo, type Stop } from "./tourData";

export function Walkthrough({
  start,
  render,
  exit,
}: {
  start?: Stop;
  render: (d: Demo, step: Stop) => ReactNode;
  exit: () => void;
}) {
  const [variants] = useState(() => [
    studioWalkthrough(),
    studioWalkthrough(true),
  ]);
  const [slots, setSlots] = useState(false);
  const demo = variants[Number(slots)];
  const steps = stops(demo);
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      steps.findIndex((s) => s[0] === start),
    ),
  );
  const [playing, setPlaying] = useState(
    () => !start && !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [step, selector, title, body, action] = steps[index];
  const stage = useRef<HTMLDivElement>(null),
    card = useRef<HTMLDivElement>(null),
    halo = useRef<HTMLButtonElement>(null),
    primary = useRef<HTMLButtonElement>(null);
  const last = index === steps.length - 1;
  function move(delta: number) {
    setPlaying(false);
    if (last && delta === 1) exit();
    else setIndex((i) => Math.max(0, Math.min(steps.length - 1, i + delta)));
  }
  useEffect(() => {
    if (!playing || last) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), 6400);
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [playing, index, last]);
  useLayoutEffect(() => {
    const root = stage.current!,
      coach = card.current!,
      ring = halo.current!;
    const target =
      root.querySelector<HTMLElement>(selector) || root.querySelector("main")!;
    if (step === "meanings") (target as HTMLDetailsElement).open = true;
    const layout = () => {
      const w = root.clientWidth,
        h = root.clientHeight,
        cw = coach.offsetWidth,
        ch = coach.offsetHeight;
      const r = target.getBoundingClientRect();
      const beside = w > 880 && (w - r.right >= cw + 36 || r.left >= cw + 36);
      const space = Math.max(90, h - (beside ? 40 : ch + 64));
      const height = Math.min(r.height, space);
      const top = Math.max(16, (space - height) / 2 + 16);
      root.scrollTop += r.top - top;
      const box = target.getBoundingClientRect();
      const y = Math.max(8, box.top - 6),
        x = Math.max(8, box.left - 6);
      Object.assign(ring.style, {
        top: y + "px",
        left: x + "px",
        width: Math.min(box.width + 12, w - x - 6) + "px",
        height: height + 12 + "px",
      });
      const left = beside
        ? r.left > cw + 36
          ? r.left - cw - 24
          : r.right + 24
        : (w - cw) / 2;
      const cy = beside
        ? Math.min(h - ch - 14, Math.max(14, box.top + height / 2 - ch / 2))
        : Math.min(h - ch - 12, box.top + height + 22);
      Object.assign(coach.style, {
        left: Math.max(6, left) + "px",
        top: Math.max(6, cy) + "px",
      });
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(coach);
    observer.observe(target);
    observer.observe(root);
    if (!coach.contains(document.activeElement) || step !== "client")
      primary.current?.focus({ preventScroll: true });
    return () => observer.disconnect();
  }, [index, selector, step, demo]);
  function keys(e: React.KeyboardEvent) {
    if (e.key === "Escape") exit();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
    if (e.key === "Tab") {
      const buttons = Array.from(
        card.current!.querySelectorAll<HTMLButtonElement>(
          "button:not(:disabled)",
        ),
      );
      const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
      e.preventDefault();
      buttons[
        (i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length
      ].focus();
    }
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio website guided tour"
      className="walk"
      onKeyDown={keys}
    >
      <div className="walkScreen" ref={stage} inert aria-hidden="true">
        <div key={step} className="walkScene">
          {render(demo, step)}
        </div>
      </div>
      <div className="walkGlass" />
      <button
        tabIndex={-1}
        ref={halo}
        aria-label={"Continue tour — " + action}
        className="walkRing"
        onClick={() => move(1)}
      />
      <div className="walkCoach" ref={card}>
        <div className="row">
          <small>
            STUDIO WEBSITE　{index + 1} / {steps.length}
          </small>
          <div className="inline">
            {!last && (
              <button
                aria-label={playing ? "Pause tour" : "Play tour"}
                title={playing ? "Pause tour" : "Play tour"}
                onClick={() => setPlaying(!playing)}
              >
                {playing ? <Pause /> : <Play />}
              </button>
            )}
            <button
              aria-label="Exit tour"
              title="Exit tour (Esc)"
              onClick={exit}
            >
              <X />
            </button>
          </div>
        </div>
        <div className="walkTrack">
          {steps.map(([id], i) => (
            <i
              key={id}
              className={
                i < index || last
                  ? "past"
                  : i === index && playing
                    ? "running"
                    : i === index
                      ? "current"
                      : ""
              }
            />
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true" key={step}>
          <h3>{title}</h3>
          <p>{body}</p>
          {step === "client" && (
            <div
              className="tourChoices"
              role="group"
              aria-label="Example booking method"
            >
              {["Suggest a time", "Live slots"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={slots === Boolean(i)}
                  onClick={() => {
                    setPlaying(false);
                    setSlots(Boolean(i));
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="row">
          <button disabled={!index} onClick={() => move(-1)}>
            <ChevronLeft />
            Back
          </button>
          <button className="primary" ref={primary} onClick={() => move(1)}>
            {action}
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
