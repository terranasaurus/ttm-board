import { useState } from "react";

import type { HelpDemographics } from "./demo";
import type { HelpResponses, HelpResult } from "./lib";
import { buildReportFilename, nowReadable } from "../clinical/patient";

interface Props {
  demo: HelpDemographics;
  ageMonths: number | null;
  responses: HelpResponses;
  result: HelpResult;
  notes: string;
  includeDetail: boolean;
  disabled?: boolean;
  disabledReason?: string;
}

export function HelpPDFButton({ disabled, disabledReason, ...props }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    if (disabled) return;
    setBusy(true);
    setError(null);
    try {
      const [{ pdf }, { HelpReportPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./HelpReportPDF"),
      ]);
      const blob = await pdf(
        <HelpReportPDF {...props} generatedAt={nowReadable()} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = buildReportFilename({
        instrumentShort: "HELP",
        assessmentDate: props.demo.assessmentDate,
      });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error(e);
      setError("Couldn't build the PDF. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent bg-ttm-green px-3 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!!disabled || busy}
        title={disabled ? disabledReason : undefined}
        onClick={handleExport}
      >
        {busy ? "Building PDF…" : "Export PDF"}
      </button>
      {error && (
        <span className="mt-1 text-xs text-red-600 dark:text-red-400">
          {error}
        </span>
      )}
    </div>
  );
}
