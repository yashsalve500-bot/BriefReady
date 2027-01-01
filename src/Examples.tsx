import { useState } from "react";
import {
  ArrowUpRight,
  MessageCircle,
  Mic,
  FileText,
  Pencil,
  Plus,
} from "lucide-react";
import { samples } from "./engine";
import "./examples.css";

const filters = ["All", ...new Set(samples.map((x) => x.format))];
export function Examples({
  open,
}: {
  open: (index: number, instant?: boolean) => void;
}) {
  const [filter, setFilter] = useState("All"),
    [expanded, expand] = useState(false);
  const results = samples.filter(
    (x) =>
      filter === "All" ||
      x.format === filter ||
      (filter === "Hinglish" && /chahiye/i.test(x.text)),
  );
  const visible = expanded ? results : results.slice(0, 6);
  return (
    <div className="requestShelf">
      <p>
        Review a sample instantly using browser rules, or edit it before running
        AI analysis.
      </p>
      <div className="requestFilters" role="group" aria-label="Filter examples">
        {filters.map((f) => (
          <button
            key={f}
            aria-pressed={filter === f}
            onClick={() => {
              setFilter(f);
              expand(false);
            }}
          >
            {f}
            {f === "All" ? " · " + samples.length : ""}
          </button>
        ))}
      </div>
      <div className="requestGrid">
        {visible.map((x) => {
          const Icon =
            x.format === "Voice note"
              ? Mic
              : x.format === "WhatsApp"
                ? MessageCircle
                : FileText;
          const index = samples.indexOf(x);
          return (
            <article key={x.name} className="requestCard">
              <div>
                <Icon size={17} />
                {x.format}
                <span>{x.category}</span>
              </div>
              <h3>{x.name}</h3>
              <p>{x.text}</p>
              <footer>
                <button
                  onClick={() => open(index, true)}
                  aria-label={"Review " + x.name}
                >
                  Review now <ArrowUpRight size={16} />
                </button>
                <button
                  onClick={() => open(index)}
                  aria-label={"Edit " + x.name}
                >
                  <Pencil size={14} />
                  Edit
                </button>
              </footer>
            </article>
          );
        })}
      </div>
      {results.length > visible.length && (
        <button className="moreRequests" onClick={() => expand(true)}>
          <Plus size={16} />
          Show {results.length - visible.length} more examples
        </button>
      )}
    </div>
  );
}
