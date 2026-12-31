import { useState } from "react";
import { FileDown } from "lucide-react";
import { filename, type Report } from "./report";

export function PdfButton({
  report,
  primary = false,
}: {
  report: Report;
  primary?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const internal = report.kind === "freelancer";
  async function download() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const { generatePdf } = await import("./pdf");
      const data = await generatePdf(report);
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(data)], { type: "application/pdf" }),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename(report);
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        disabled={busy}
        aria-busy={busy}
        className={primary ? "primary" : "outline"}
        onClick={download}
      >
        <FileDown />
        {busy
          ? "Preparing PDF…"
          : internal
            ? "Download freelancer PDF"
            : "Download client PDF"}
      </button>
      {error && (
        <span role="alert">
          Couldn’t prepare the PDF. Check your connection and retry, or use
          Print.
        </span>
      )}
    </>
  );
}
