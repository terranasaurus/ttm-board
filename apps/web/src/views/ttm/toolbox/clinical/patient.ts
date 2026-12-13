/**
 * Shared patient/assessment header used by the clinical calculators.
 *
 * Patient name is captured ONLY so the exported PDF can be named for
 * filing. Nothing here is persisted server-side; drafts live in the
 * browser's localStorage and the PDF is generated client-side.
 */

export interface PatientDemographics {
  patientName: string;
  /** ISO yyyy-mm-dd */
  dob: string;
  /** ISO yyyy-mm-dd */
  assessmentDate: string;
  gestationalAgeWeeks: number;
  sex: "male" | "female" | "unspecified";
  examiner: string;
  setting: string;
}

export const emptyDemographics: PatientDemographics = {
  patientName: "",
  dob: "",
  assessmentDate: "",
  gestationalAgeWeeks: 40,
  sex: "unspecified",
  examiner: "",
  setting: "",
};

function sanitizeForFilename(raw: string): string {
  return raw
    .trim()
    .replace(/[/\\:*?"<>|]+/g, "") // strip filesystem-illegal characters
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[._]+|[._]+$/g, "")
    .slice(0, 80);
}

function todayISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/**
 * Build the export filename per spec:
 *  - If a patient name is entered, use "<Name>_<assessment date>.pdf".
 *  - Otherwise fall back to "<INSTRUMENT>_<date>.pdf".
 * The date defaults to the assessment date, or today's date if none was entered.
 */
export function buildReportFilename(opts: {
  instrumentShort: string;
  patientName?: string;
  assessmentDate?: string;
}): string {
  const datePart =
    sanitizeForFilename(
      opts.assessmentDate?.trim() ? opts.assessmentDate : todayISO(),
    ) || todayISO();
  const namePart = opts.patientName?.trim()
    ? sanitizeForFilename(opts.patientName)
    : opts.instrumentShort;
  const safeName = namePart || opts.instrumentShort;
  return `${safeName}_${datePart}.pdf`;
}

/** Human-readable label for the generation timestamp shown in the PDF. */
export function nowReadable(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}
