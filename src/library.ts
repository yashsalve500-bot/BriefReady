import { useEffect, useState, useRef } from "react";
import { type Item, sections, types, uid } from "./engine.ts";
import type { Link } from "./Share";

export type Brief = {
  id: string;
  name: string;
  source: string;
  type: string;
  items: Item[];
  history: Item[][];
  link?: Link;
  step?: string;
  baseline?: Item[];
  versions?: { at: number; items: Item[] }[];
  model?: string;
  warnings?: string[];
  client?: boolean;
  updated?: number;
  done?: string[];
};
const key = "briefready-device-v1";
function store<T>(action: (s: IDBObjectStore) => IDBRequest<T> | undefined) {
  return new Promise<T>((resolve, reject) => {
    const req = indexedDB.open("BriefReady", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("briefs", { keyPath: "id" });
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction("briefs", "readwrite");
      tx.onabort = () => reject(tx.error);
      try {
        const result = action(tx.objectStore("briefs"));
        tx.oncomplete = () => resolve(result?.result as T);
      } catch (error) {
        tx.abort();
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}
export function useLibrary(seed: Brief[], demo: boolean) {
  const [device, setDevice] = useState(() => {
    try {
      return !demo && localStorage.getItem(key) === "yes";
    } catch {
      return false;
    }
  });
  const [ready, setReady] = useState(!device);
  const [error, warn] = useState("");
  const [list, setList] = useState<Brief[]>(() => {
    if (demo) return seed;
    try {
      return JSON.parse(sessionStorage.getItem("briefs") || "[]");
    } catch {
      return [];
    }
  });
  const previous = useRef<Brief[]>([]);
  const initialized = useRef(false);
  useEffect(() => {
    if (!device || initialized.current) return;
    initialized.current = true;
    store<Brief[]>((s) => s.getAll())
      .then((saved) => {
        previous.current = saved;
        setList((old) =>
          [
            ...saved,
            ...old.filter((x) => !saved.some((y) => y.id === x.id)),
          ].sort((a, b) => (b.updated || 0) - (a.updated || 0)),
        );
      })
      .catch(() => {
        warn("Device storage unavailable. This session remains in memory.");
        setDevice(false);
      })
      .finally(() => setReady(true));
  }, [device]);
  useEffect(() => {
    if (demo || !ready) return;
    if (!device) {
      try {
        sessionStorage.setItem("briefs", JSON.stringify(list));
      } catch {
        warn("Session storage is full. Export a backup before closing.");
      }
      return;
    }
    const old = previous.current;
    previous.current = list;
    store((s) => {
      if (localStorage.getItem(key) !== "yes") throw Error();
      for (const x of old) if (!list.some((y) => y.id === x.id)) s.delete(x.id);
      for (const x of list) if (!old.includes(x)) s.put(x);
      return undefined;
    })
      .then(() => sessionStorage.removeItem("briefs"))
      .catch(() => {
        previous.current = [];
        warn("Device save failed. Export a backup and check storage settings.");
      });
  }, [list, device, demo, ready]);
  async function toggle() {
    if (
      !window.confirm(
        device
          ? "Remove saved device copies and continue in this tab? Export a backup first."
          : "Save drafts, original requests, private notes and link management credentials in this browser until removed? Use only on a private device.",
      )
    )
      return;
    try {
      if (device) {
        if (list.some((b) => b.link && b.link.expires * 1000 > Date.now())) {
          warn("Revoke active links before removing device storage.");
          return;
        }
        sessionStorage.setItem("briefs", JSON.stringify(list));
        localStorage.removeItem(key);
        await store((s) => s.clear());
        previous.current = [];
      } else {
        localStorage.setItem(key, "yes");
        initialized.current = false;
        setReady(false);
      }
      setDevice(!device);
      warn("");
    } catch {
      warn(
        "Could not change storage. Check available space and browser settings.",
      );
    }
  }
  return { list, setList, ready, device, toggle, error };
}
export function downloadBackup(list: Brief[]) {
  const url = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify({
          version: 1,
          briefs: list.map(({ link, ...brief }) => brief),
        }),
      ],
      { type: "application/json" },
    ),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "BriefReady-private-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export function readBackup(content: string): Brief[] {
  const data = JSON.parse(content);
  const valid = (v: unknown): v is string =>
    typeof v === "string" && v.length <= 12000;
  function rows(group: Item[]) {
    if (!Array.isArray(group) || group.length > 500) throw Error();
    return group.map((x) => {
      if (
        !sections.includes(x.kind) ||
        ![x.id, x.text, x.quote, x.topic].every(valid) ||
        !x.id.match(/^[0-9a-f-]{36}$/i)
      )
        throw Error();
      return {
        id: x.id,
        kind: x.kind,
        text: x.text,
        quote: x.quote,
        topic: x.topic,
        skip: !!x.skip,
        assumption: !!x.assumption,
        followUp: !!x.followUp,
        impact: valid(x.impact) ? x.impact : "",
        readings: Array.isArray(x.readings) ? x.readings.filter(valid) : [],
      };
    });
  }
  if (
    data.version !== 1 ||
    !Array.isArray(data.briefs) ||
    data.briefs.length > 500
  )
    throw Error();
  return data.briefs.map((x: Brief) => {
    if (!valid(x.name) || !valid(x.source) || !types.includes(x.type))
      throw Error();
    return {
      id: uid(),
      name: x.name.slice(0, 120),
      type: x.type,
      source: x.source,
      items: rows(x.items),
      history: x.history.slice(0, 25).map(rows),
      baseline: x.baseline && rows(x.baseline),
      client: !!x.client,
      step: valid(x.step) ? x.step : undefined,
      done: x.done?.filter(valid),
      versions: x.versions
        ?.slice(0, 25)
        .map((v) => ({ at: Number(v.at), items: rows(v.items) })),
      model: "Imported · verify source",
      updated: Date.now(),
    };
  });
}
