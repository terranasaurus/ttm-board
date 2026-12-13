import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import type {
  DemographicsInput,
  ItemStatus,
  Observations,
  Subscale,
} from "./lib";
import { PageHead } from "~/components/PageHead";
import { PrivacyNote } from "../../ui";
import { DemographicsForm } from "./DemographicsForm";
import { ageResult, scoreAims, SUBSCALE_INFO } from "./lib";
import { PDFExportButton } from "./PDFExportButton";
import { ScoreSummary } from "./ScoreSummary";
import { SubscaleSection } from "./SubscaleSection";

const STORAGE_KEY = "aims-draft-v1";

const emptyDemo: DemographicsInput = {
  dobYear: 0,
  dobMonth: 0,
  dobDay: 0,
  assessmentYear: 0,
  assessmentMonth: 0,
  assessmentDay: 0,
  gestationalAgeWeeks: 40,
  sex: "unspecified",
  examiner: "",
  placeOfAssessment: "",
};

const SUBSCALES: Subscale[] = ["prone", "supine", "sit", "stand"];

export default function AimsView() {
  const [demo, setDemo] = useState<DemographicsInput>(emptyDemo);
  const [observations, setObservations] = useState<Observations>({});
  const [notes, setNotes] = useState<string>("");
  const [activeTab, setActiveTab] = useState<Subscale>("prone");
  const [hydrated, setHydrated] = useState(false);

  // Restore draft from localStorage (no PHI ever stored — only assessment dates + items).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          demo: Partial<DemographicsInput>;
          observations: Observations;
          notes: string;
        }>;
        if (parsed.demo) setDemo({ ...emptyDemo, ...parsed.demo });
        if (parsed.observations) setObservations(parsed.observations);
        if (parsed.notes) setNotes(parsed.notes);
      }
    } catch {
      /* ignore corrupt draft */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ demo, observations, notes }),
      );
    } catch {
      /* storage full or unavailable — ignore */
    }
  }, [demo, observations, notes, hydrated]);

  const age = useMemo(() => ageResult(demo), [demo]);
  const ageReady =
    demo.dobYear > 0 &&
    demo.dobMonth > 0 &&
    demo.dobDay > 0 &&
    demo.assessmentYear > 0 &&
    demo.assessmentMonth > 0 &&
    demo.assessmentDay > 0;

  const totalMonths = age.isPreterm
    ? age.corrected.totalMonths
    : age.chronological.totalMonths;
  const result = useMemo(
    () => scoreAims(observations, ageReady ? totalMonths : -1),
    [observations, totalMonths, ageReady],
  );

  const activeResult = result.subscales.find((s) => s.subscale === activeTab);

  function setItemStatus(itemId: string, next: ItemStatus) {
    setObservations((prev) => ({ ...prev, [itemId]: next }));
  }

  function clearAll() {
    if (
      !confirm("Clear all observations and demographics for this assessment?")
    )
      return;
    setObservations({});
    setDemo(emptyDemo);
    setNotes("");
  }

  const exportDisabled =
    !ageReady || result.totalScore === 0 || result.unresolvedInWindowTotal > 0;
  const exportReason = !ageReady
    ? "Enter DOB and assessment date first."
    : result.totalScore === 0
      ? "Score at least one item to generate a report."
      : result.unresolvedInWindowTotal > 0
        ? `${result.unresolvedInWindowTotal} window item(s) still unresolved.`
        : undefined;

  return (
    <div className="m-auto h-full max-w-[1200px] overflow-y-auto px-4 py-6 sm:px-6 md:px-10 md:py-10">
      <PageHead title="AIMS | Clinician Toolbox | TTM Portal" />
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            href="/toolbox#measure-aims"
            className="text-sm font-semibold text-ttm-green hover:underline dark:text-ttm-orange"
          >
            ← Clinician Toolbox
          </Link>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-light-1000 dark:text-dark-1000">
            Alberta Infant Motor Scale (AIMS)
          </h1>
          <p className="text-sm text-light-900 dark:text-dark-900">
            Observational scoring for infants 0 to 18 months, with percentile
            and a PDF report for the chart.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400"
            onClick={clearAll}
          >
            Clear assessment
          </button>
          <PDFExportButton
            demo={demo}
            age={age}
            observations={observations}
            result={result}
            notes={notes}
            disabled={exportDisabled}
            disabledReason={exportReason}
          />
        </div>
      </header>

      <PrivacyNote>
        <strong>No names, ever.</strong> The draft (dates and item marks) stays
        in this browser so you can pick up where you left off; nothing is sent
        anywhere. The PDF is the only copy: rename it and file it in the chart.
      </PrivacyNote>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <DemographicsForm value={demo} onChange={setDemo} />

          <div className="overflow-hidden rounded-lg border border-light-500 bg-light-50 shadow-sm dark:border-dark-400 dark:bg-dark-100">
            <div className="flex border-b border-light-600 dark:border-dark-600">
              {SUBSCALES.map((s) => {
                const ss = result.subscales.find((x) => x.subscale === s);
                if (!ss) return null;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setActiveTab(s)}
                    className={[
                      "-mb-px flex-1 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                      activeTab === s
                        ? "border-ttm-green bg-ttm-green/5 text-ttm-green dark:border-ttm-orange dark:text-ttm-orange"
                        : "border-transparent text-light-950 hover:bg-light-200 dark:text-dark-950 dark:hover:bg-dark-200",
                    ].join(" ")}
                  >
                    <div>{SUBSCALE_INFO[s].label}</div>
                    <div className="text-xs text-light-900 dark:text-dark-900">
                      {ss.subscaleScore}/{ss.subscaleMax}
                      {ss.unresolvedInWindow.length > 0 && (
                        <span className="ml-1 text-amber-700">
                          · {ss.unresolvedInWindow.length} unresolved
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="bg-light-100 p-4 dark:bg-dark-50">
              {activeResult && (
                <SubscaleSection
                  subscale={activeTab}
                  observations={observations}
                  subscaleResult={activeResult}
                  onChange={setItemStatus}
                />
              )}
            </div>
          </div>

          <div className="rounded-lg border border-light-500 bg-light-50 p-4 shadow-sm dark:border-dark-400 dark:bg-dark-100">
            <label
              htmlFor="notes"
              className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000"
            >
              Comments / Recommendations
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Clinical observations, recommendations, follow-up plan…"
              className="w-full rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
            />
            <p className="mt-1 text-xs text-light-900 dark:text-dark-900">
              Anything you type here will appear in the exported PDF. Do not
              type patient identifiers if you want the PDF to be PHI-free until
              you rename and file it.
            </p>
          </div>
        </div>

        <ScoreSummary result={result} age={age} ageReady={ageReady} />
      </div>
    </div>
  );
}
