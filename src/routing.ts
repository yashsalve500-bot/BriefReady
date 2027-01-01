export type Health = {
  local: string;
  cloud: Record<string, string>;
  ok: boolean;
};
export type Provider = "gemini" | "groq" | "local";
export type Mode = "auto" | "local" | "browser";
export const names = { gemini: "Gemini", groq: "Groq", local: "BGE" };
export async function health(signal: AbortSignal): Promise<Health> {
  const res = await fetch("/health", {
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(3500)]),
  });
  if (!res.ok) throw Error();
  const h = await res.json();
  if (
    !h.ok ||
    typeof h.local !== "string" ||
    !h.cloud ||
    typeof h.cloud !== "object"
  )
    throw Error();
  return h;
}
export function indicator(
  h: Health | null | undefined,
  mode: Mode,
  last?: string,
) {
  if (mode === "browser") return "Browser rules";
  if (h === undefined) return "Checking AI…";
  if (!h) return "AI offline · Browser rules";
  if (last === "rules") return "Last analysis used browser rules";
  if (
    h.local !== "Rules" ||
    (mode === "auto" && last === "cloud" && (h.cloud.gemini || h.cloud.groq))
  )
    return "AI ready";
  if (mode === "auto" && (h.cloud.gemini || h.cloud.groq))
    return "Cloud AI configured";
  return "AI unavailable · Rules";
}
export async function route<T>(
  mode: Mode,
  h: Health | null,
  signal: AbortSignal,
  attempt: (p: Provider, s: AbortSignal) => Promise<T>,
  stage: (p: Provider, missed: string[]) => void,
) {
  const order: Provider[] =
    mode === "auto"
      ? ["gemini", "groq", "local"]
      : mode === "local"
        ? ["local"]
        : [];
  const missed: string[] = [];
  for (const p of order) {
    if (signal.aborted || !h) break;
    if (p !== "local" && !h.cloud[p]) continue;
    if (p === "local" && h.local === "Rules") continue;
    stage(p, [...missed]);
    const limit = AbortSignal.timeout(p === "local" ? 12000 : 14000);
    try {
      const value = await attempt(p, AbortSignal.any([signal, limit]));
      if (signal.aborted) break;
      if (limit.aborted) throw Error();
      return { value, provider: p, missed };
    } catch {
      if (signal.aborted) break;
      missed.push(names[p]);
    }
  }
  return null;
}
