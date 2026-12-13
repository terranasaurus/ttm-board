import { useState } from "react";

import type { ClinicalAge } from "../clinical/age";
import type { PatientDemographics } from "../clinical/patient";
import type { HineInterpretation, HineResponses, HineResult } from "./lib";
import { buildReportFilename, nowReadable } from "../clinical/patient";

interface Props {
  demo: PatientDemographics;
  age: ClinicalAge;
  responses: HineResponses;
  result: HineResult;
  interpretation: HineInterpretation;
  notes?: string;
  disabled?: boolean;
  disabledReason?: string;
}

export function HinePDFButton(props: Props) {
  const {
    demo,
    age,
    responses,
    result,
    interpretation,
    notes,
    disabled,
    disabledReason,
  } = props;
  const [busy, setBusy] = useState(false);

  async function handleExport() {
    if (disabled) return;
    setBusy(true);
    try {
      const [{ pdf }, { HineReportPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./HineReportPDF"),
      ]);
      const doc = (
        <HineReportPDF
          demo={demo}
          age={age}
          responses={responses}
          result={result}
          interpretation={interpretation}
          generatedAt={nowReadable()}
          notes={notes}
        />
      );
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = buildReportFilename({
        instrumentShort: "HINE",
        patientName: demo.patientName,
        assessmentDate: demo.assessmentDate,
      });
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
        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent bg-ttm-green px-3 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!!disabled || busy}
        title={disabled ? disabledReason : undefined}
        onClick={handleExport}
      >
        {busy ? "Generating…" : "Export PDF"}
      </button>
      {disabled && disabledReason && (
        <p className="max-w-xs text-right text-xs text-amber-700 dark:text-amber-300">
          {disabledReason}
        </p>
      )}
    </div>
  );
}
