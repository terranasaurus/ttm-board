import { useState } from "react";

import type {
  AgeResult,
  AimsScoreResult,
  DemographicsInput,
  Observations,
} from "./lib";

interface Props {
  demo: DemographicsInput;
  age: AgeResult;
  observations: Observations;
  result: AimsScoreResult;
  notes?: string;
  disabled?: boolean;
  disabledReason?: string;
}

function tsStamp(): { filename: string; readable: string } {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return {
    filename: `aims-report_${yyyy}${mm}${dd}_${hh}${mi}.pdf`,
    readable: `${yyyy}-${mm}-${dd} ${hh}:${mi}`,
  };
}

export function PDFExportButton({
  demo,
  age,
  observations,
  result,
  notes,
  disabled,
  disabledReason,
}: Props) {
  const [busy, setBusy] = useState(false);

  async function handleExport() {
    if (disabled) return;
    setBusy(true);
    try {
      // Dynamic import keeps @react-pdf out of the main bundle until needed.
      const [{ pdf }, { AimsReportPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./AimsReportPDF"),
      ]);
      const stamp = tsStamp();
      const doc = (
        <AimsReportPDF
          demo={demo}
          age={age}
          observations={observations}
          result={result}
          generatedAt={stamp.readable}
          notes={notes}
        />
      );
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = stamp.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Could not generate PDF — see console for details.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent bg-ttm-orange px-3 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!!disabled || busy}
        title={disabled ? disabledReason : undefined}
        onClick={handleExport}
      >
        {busy ? "Generating…" : "Export PDF report"}
      </button>
      {disabled && disabledReason && (
        <p className="max-w-xs text-right text-xs text-amber-700">
          {disabledReason}
        </p>
      )}
    </div>
  );
}
