import { useEffect, useRef, useState } from "react";
import { MessageCircle, Mic, Image, PhoneCall, Square } from "lucide-react";
import { chatMessages } from "./decisions";
import { analyse, questions } from "./engine";

const hosted = import.meta.env.VITE_HOSTED === "1";
export type Evidence = {
  file: Blob;
  parts: Segment[];
  mode: number;
  source: string;
};
type Segment = {
  box?: number[];
  text: string;
  side?: string;
  start?: number;
  skip?: boolean;
};
const modes = ["Chat", "Voice", "Screenshot", "Live call"];
const icons = [MessageCircle, Mic, Image, PhoneCall];
export function Intake({
  initialMode,
  accept,
  initial,
}: {
  accept: (text: string, media?: Evidence) => void;
  initial: string;
  initialMode: number;
}) {
  const [mode, setMode] = useState(initialMode),
    [text, setText] = useState(initial),
    [speaker, setSpeaker] = useState(""),
    [parts, setParts] = useState<Segment[]>([]);
  const [consent, setConsent] = useState(false),
    [error, setError] = useState(""),
    [pending, setPending] = useState(0),
    [recording, setRecording] = useState(false);
  const [url, setUrl] = useState("");
  const audio = useRef<HTMLAudioElement>(null),
    rec = useRef<MediaRecorder | undefined>(undefined),
    alive = useRef(true),
    queue = useRef(Promise.resolve());
  const stream = useRef<MediaStream | undefined>(undefined),
    clock = useRef<number | undefined>(undefined);
  const [tabAudio, setTabAudio] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [asset, setAsset] = useState<Blob>();
  const chat = chatMessages(text);
  const names = [...new Set(chat.map((x) => x.speaker))];
  const draft = (
    mode === 0
      ? chat.filter((x) => x.speaker === speaker)
      : parts.filter((x) => !x.skip)
  )
    .map((x) => x.text.trim())
    .filter(Boolean)
    .join("\n");
  function stop() {
    window.clearTimeout(clock.current);
    if (rec.current?.state === "recording") rec.current.stop();
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = undefined;
    setRecording(false);
  }
  useEffect(
    () => () => {
      alive.current = false;
      stop();
    },
    [],
  );
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  function process(file: Blob) {
    setPending((n) => n + 1);
    queue.current = queue.current.then(async () => {
      if (!alive.current) return;
      try {
        const body = hosted ? await compact(file) : file;
        const r = await fetch("/v1/media", {
          method: "POST",
          headers: {
            "Content-Type": body.type,
            "X-Media-Consent": "yes",
            ...(hosted ? { "X-Hosted-Media-Consent": "yes" } : {}),
          },
          body,
          signal: AbortSignal.timeout(90000),
        });
        const result = await r.json().catch(() => {
          throw Error(
            "Media processing is unavailable. Try again or paste the text.",
          );
        });
        if (!r.ok) throw Error(result.detail || "Processing failed.");
        if (!result.length)
          throw Error(
            "No text detected. Try another file or add a line manually.",
          );
        if (alive.current)
          setParts((old) => (mode === 3 ? [...old, ...result] : result));
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "Processing failed. Check the server.",
        );
      } finally {
        setPending((n) => n - 1);
      }
    });
  }
  async function record() {
    setError("");
    setParts([]);
    setAsset(undefined);
    setUrl("");
    setConnecting(true);
    try {
      const tab = mode === 3 && tabAudio;
      const live = tab
        ? await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true,
          })
        : await navigator.mediaDevices.getUserMedia({ audio: true });
      if (tab) {
        const surface = live.getVideoTracks()[0]?.getSettings().displaySurface;
        live.getVideoTracks().forEach((track) => track.stop());
        if (surface !== "browser" || !live.getAudioTracks().length) {
          live.getTracks().forEach((track) => track.stop());
          setError(
            "Choose a browser tab with Share tab audio enabled, or use the microphone.",
          );
          return;
        }
      }
      if (!alive.current) {
        live.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = live;
      const sound = new MediaStream(live.getAudioTracks());
      for (const track of sound.getAudioTracks()) track.onended = stop;
      const next = () => {
        const recorder = new MediaRecorder(sound);
        rec.current = recorder;
        recorder.ondataavailable = (e) => {
          if (alive.current && e.data.size) {
            if (mode === 1) {
              setParts([]);
              setAsset(e.data);
              setUrl(URL.createObjectURL(e.data));
            }
            process(e.data);
          }
        };
        recorder.onstop = () => {
          if (mode === 3 && stream.current && alive.current) next();
        };
        recorder.onerror = () => {
          setError("Recording failed. Check microphone access.");
          stop();
        };
        recorder.start();
        clock.current = window.setTimeout(
          () => (mode === 3 ? recorder.stop() : stop()),
          mode === 3 ? 12000 : 175000,
        );
      };
      next();
      setRecording(true);
    } catch {
      stop();
      setError(
        tabAudio && mode === 3
          ? "Tab audio unavailable. Check sharing permissions or use the microphone."
          : "Microphone unavailable. Check permissions or import a file.",
      );
    } finally {
      setConnecting(false);
    }
  }
  const busy = connecting || recording || pending > 0;
  const liveRows = mode === 3 && draft ? analyse(draft) : [];
  const hint = questions(liveRows)[0];
  return (
    <div className="intake">
      <div className="sourceModes">
        {modes.map((m, i) => {
          const Icon = icons[i];
          return (
            <button
              key={m}
              disabled={busy}
              aria-pressed={mode === i}
              onClick={() => {
                setMode(i);
                setConsent(false);
                setParts([]);
                setError("");
                setAsset(undefined);
                setUrl("");
              }}
            >
              <Icon />
              {m}
            </button>
          );
        })}
      </div>
      {mode === 0 ? (
        <>
          <p>
            Paste a WhatsApp export or open its .txt file. Only the selected
            speaker’s messages will enter the request.
          </p>
          <input
            type="file"
            accept=".txt"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) {
                e.target.value = "";
                if (
                  file.size > 1000000 ||
                  !file.size ||
                  !/\.txt$/i.test(file.name)
                )
                  return setError(
                    "Choose a nonempty WhatsApp .txt export under 1 MB.",
                  );
                try {
                  const content = await file.text();
                  if (!chatMessages(content).length)
                    return setError(
                      "No timestamped messages found. Choose a WhatsApp export.",
                    );
                  setText(content);
                } catch {
                  return setError(
                    "Could not read the chat. Try pasting the messages.",
                  );
                }
                setSpeaker("");
                setError("");
              }
            }}
          />
          <textarea
            placeholder="12/05/26, 09:15 - Mia: We need a website."
            aria-label="WhatsApp conversation"
            value={text}
            onChange={(e) => {
              setError("");
              setText(e.target.value);
              setSpeaker("");
            }}
          />
          {names.length ? (
            <>
              <label>
                Client
                <select
                  value={speaker}
                  onChange={(e) => setSpeaker(e.target.value)}
                >
                  <option value="">Choose speaker</option>
                  {names.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <p className="source">{draft}</p>
            </>
          ) : (
            text && (
              <p>No timestamped messages found. Try a WhatsApp text export.</p>
            )
          )}
        </>
      ) : (
        <>
          <p>
            {mode === 2
              ? "Open a PNG, JPEG or WebP screenshot up to 6 MB. Check the recognised lines and exclude your own messages."
              : mode === 3
                ? tabAudio
                  ? "Shared tab audio is transcribed in 12-second chunks. Your microphone is excluded."
                  : "Microphone audio is transcribed in 12-second chunks. Use speakerphone. Interruptions may miss words. Exclude your own lines before review."
                : "Choose an English voice note up to 15 MB and three minutes, or record one here."}
          </p>
          {mode !== 3 && (
            <input
              key={mode}
              type="file"
              disabled={busy}
              accept={
                mode === 1 ? "audio/*" : "image/png,image/jpeg,image/webp"
              }
              onChange={(e) => {
                const f = e.target.files?.[0];
                setAsset(undefined);
                setUrl("");
                setError("");
                setParts([]);
                if (f) {
                  if (
                    !f.size ||
                    !(mode === 1
                      ? f.type.startsWith("audio/")
                      : ["image/png", "image/jpeg", "image/webp"].includes(
                          f.type,
                        ))
                  )
                    return setError(
                      mode === 1
                        ? "Choose a nonempty audio file."
                        : "Choose a nonempty PNG, JPEG or WebP image.",
                    );
                  if (f.size > (mode === 1 ? 15000000 : 6000000))
                    return setError("File too large.");
                  setAsset(f);
                  setUrl(URL.createObjectURL(f));
                }
              }}
            />
          )}
          {url &&
            (mode === 1 ? (
              <audio controls ref={audio} src={url} />
            ) : (
              <img alt="Screenshot preview" src={url} />
            ))}
          {mode === 3 &&
            typeof navigator.mediaDevices?.getDisplayMedia === "function" && (
              <label className="permission">
                <input
                  type="checkbox"
                  checked={tabAudio}
                  disabled={busy}
                  onChange={(e) => {
                    setTabAudio(e.target.checked);
                    setConsent(false);
                  }}
                />
                Use audio from a shared browser tab instead of the microphone.
                Choose a tab and enable tab audio. Only the audio is recorded
                and sent for transcription.
              </label>
            )}
          <label className="permission">
            <input
              type="checkbox"
              checked={consent}
              disabled={busy}
              onChange={(e) => setConsent(e.target.checked)}
            />
            Everyone involved agrees to send this unmasked media to the
            BriefReady server
            {hosted
              ? mode === 2
                ? " and Google Gemini for screenshot transcription"
                : " and Groq for voice transcription"
              : " for processing"}
            . BriefReady does not save the file.
            {hosted ? " Provider retention policies apply." : ""}
          </label>
          <div className="row wrap">
            {asset && (
              <button
                disabled={!consent || busy}
                className="outline"
                onClick={() => {
                  setError("");
                  process(asset);
                }}
              >
                {mode === 1 ? "Transcribe audio" : "Read screenshot"}
              </button>
            )}
            {mode !== 2 &&
              (recording ? (
                <button className="primary" onClick={stop}>
                  <Square />
                  Stop recording
                </button>
              ) : (
                <button
                  className="outline"
                  disabled={!consent || busy}
                  onClick={record}
                >
                  <Mic />
                  {mode === 3 ? "Start call notes" : "Record voice note"}
                </button>
              ))}
          </div>
          {pending > 0 && <p aria-live="polite">Processing media…</p>}
          {liveRows.length > 0 && (
            <section className="proofBox" aria-live="polite">
              <strong>
                Call notes ·{" "}
                {liveRows.filter((x) => x.kind === "Deliverables").length} tasks
                ·{" "}
                {
                  liveRows.filter(
                    (x) => x.kind === "Unclear" || x.kind === "Missing",
                  ).length
                }{" "}
                open
              </strong>
              {hint && <p>Ask next — {hint.text}</p>}
              <details>
                <summary>Review topics so far</summary>
                {liveRows.map((x) => (
                  <p key={x.id}>
                    {x.kind} · {x.text}
                  </p>
                ))}
              </details>
            </section>
          )}
          {parts.length > 0 && mode === 2 && (
            <div className="row">
              {["left", "right", "all"].map((side) => (
                <button
                  key={side}
                  onClick={() =>
                    setParts(
                      parts.map((p) => ({
                        ...p,
                        skip: side !== "all" && p.side !== side,
                      })),
                    )
                  }
                >
                  {side} messages
                </button>
              ))}
            </div>
          )}
          {parts.map((p, i) => (
            <div className="segment" key={i}>
              <input
                aria-label={"Include line " + (i + 1)}
                type="checkbox"
                checked={!p.skip}
                onChange={() =>
                  setParts(
                    parts.map((x, j) =>
                      i === j ? { ...x, skip: !x.skip } : x,
                    ),
                  )
                }
              />
              {typeof p.start === "number" && mode === 1 && (
                <button
                  onClick={() => {
                    if (audio.current) {
                      audio.current.currentTime = p.start!;
                      void audio.current.play();
                    }
                  }}
                >
                  {p.start}s
                </button>
              )}
              <textarea
                aria-label={"Line " + (i + 1)}
                value={p.text}
                onChange={(e) =>
                  setParts(
                    parts.map((x, j) =>
                      i === j ? { ...x, text: e.target.value } : x,
                    ),
                  )
                }
              />
            </div>
          ))}
          <button onClick={() => setParts([...parts, { text: "" }])}>
            + Add a line
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <small>{draft.length} / 12,000</small>
        <button
          className="primary"
          disabled={busy || !draft || draft.length > 12000}
          onClick={() =>
            accept(
              draft,
              asset && (mode === 1 || mode === 2)
                ? {
                    mode,
                    file: asset,
                    source: draft,
                    parts: parts.filter((x) => !x.skip),
                  }
                : undefined,
            )
          }
        >
          Use selected text
        </button>
      </div>
    </div>
  );
}

// Fit large inputs within Vercel's request limit before sending them.
async function compact(file: Blob) {
  if (file.size <= 4100000) return file;
  if (file.type.startsWith("image/")) {
    const image = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
    canvas.width = image.width * scale;
    canvas.height = image.height * scale;
    canvas
      .getContext("2d")!
      .drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) =>
          b && b.size <= 4100000
            ? resolve(b)
            : reject(Error("Crop the screenshot and retry.")),
        "image/jpeg",
        0.88,
      ),
    );
  }
  const ctx = new OfflineAudioContext(1, 1, 11025);
  const audio = await ctx.decodeAudioData(await file.arrayBuffer());
  if (audio.duration > 180) throw Error("Limit audio to three minutes.");
  const bytes = new ArrayBuffer(44 + audio.length * 2),
    v = new DataView(bytes);
  const str = (i: number, t: string) =>
    Array.from(t).forEach((c, j) => v.setUint8(i + j, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, bytes.byteLength - 8, true);
  str(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 11025, true);
  v.setUint32(28, 22050, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, bytes.byteLength - 44, true);
  const channels = Array.from({ length: audio.numberOfChannels }, (_, i) =>
    audio.getChannelData(i),
  );
  for (let i = 0; i < audio.length; i++)
    v.setInt16(
      44 + i * 2,
      Math.max(
        -1,
        Math.min(1, channels.reduce((n, ch) => n + ch[i], 0) / channels.length),
      ) * 32767,
      true,
    );
  return new Blob([bytes], { type: "audio/wav" });
}

export function MediaQuote({
  media,
  quote,
}: {
  media: Evidence;
  quote: string;
}) {
  const matches = media.parts.filter((p) => p.text.includes(quote));
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);
  if (!quote || matches.length !== 1) return null;
  const { start, box } = matches[0];
  const audio = media.mode === 1;
  return (
    <div>
      <button
        className="outline"
        onClick={() => setUrl(url ? "" : URL.createObjectURL(media.file))}
      >
        {url
          ? "Close evidence"
          : audio
            ? "Listen at " + (start || 0) + "s"
            : box
              ? "Locate on screenshot"
              : "View screenshot"}
      </button>
      {url && (
        <div className="sourceEvidence">
          {audio ? (
            <audio
              controls
              autoPlay
              src={url}
              onLoadedMetadata={(e) => {
                e.currentTarget.currentTime = start || 0;
              }}
            />
          ) : (
            <>
              <img alt="Original chat screenshot" src={url} />
              {box && (
                <span
                  style={{
                    top: box[0] / 10 + "%",
                    left: box[1] / 10 + "%",
                    height: (box[2] - box[0]) / 10 + "%",
                    width: (box[3] - box[1]) / 10 + "%",
                  }}
                />
              )}
            </>
          )}
        </div>
      )}
      {url && (
        <small>
          Original file · Check the match against the edited transcript. Media
          stays available in this tab until refresh.
        </small>
      )}
    </div>
  );
}
