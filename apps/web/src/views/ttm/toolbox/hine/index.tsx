import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import type { PatientDemographics } from "../clinical/patient";
import type { HineItemValue, HineResponses, HineSectionId } from "./lib";
import { PageHead } from "~/components/PageHead";
import { PrivacyNote } from "../../ui";
import { computeAge } from "../clinical/age";
import { emptyDemographics } from "../clinical/patient";
import { PatientHeader } from "../clinical/PatientHeader";
import { HineItemRow } from "./HineItemRow";
import { HinePDFButton } from "./HinePDFButton";
import {
  applyParachuteRule,
  HINE_ITEMS,
  interpretHine,
  scoreHine,
  SECTION_INFO,
  SECTION_ORDER,
} from "./lib";

const STORAGE_KEY = "hine-draft-v1";

const TONE_CLASS: Record<string, string> = {
  ok: "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
  watch:
    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-amber-50 text-amber-800 ring-1 ring-amber-300 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  concern:
    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30",
  neutral:
    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
};

export default function HineView() {
  const [demo, setDemo] = useState<PatientDemographics>(emptyDemographics);
  const [responses, setResponses] = useState<HineResponses>({});
  const [notes, setNotes] = useState("");
  const [activeTab, setActiveTab] = useState<HineSectionId>("cranial");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          demo?: Partial<PatientDemographics>;
          responses?: HineResponses;
          notes?: string;
        };
        if (parsed.demo)
          setDemo({ ...emptyDemographics, ...parsed.demo, patientName: "" });
        if (parsed.responses) setResponses(parsed.responses);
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
        JSON.stringify({ demo, responses, notes }),
      );
    } catch {
      /* ignore */
    }
  }, [demo, responses, notes, hydrated]);

  const age = useMemo(
    () => computeAge(demo.dob, demo.assessmentDate, demo.gestationalAgeWeeks),
    [demo.dob, demo.assessmentDate, demo.gestationalAgeWeeks],
  );
  const correctedMonths = age.ready
    ? age.isPreterm
      ? age.corrected.totalMonths
      : age.chronological.totalMonths
    : null;

  // Enforce the forward-parachute rule (auto 0 before 6 months corrected age).
  useEffect(() => {
    if (correctedMonths == null) return;
    setResponses((prev) => applyParachuteRule(prev, correctedMonths, true));
  }, [correctedMonths]);

  const result = useMemo(() => scoreHine(responses), [responses]);
  const interpretation = useMemo(
    () => interpretHine(result, correctedMonths),
    [result, correctedMonths],
  );

  function setItem(id: string, next: HineItemValue | undefined) {
    setResponses((prev) => {
      const copy = { ...prev };
      if (next == null) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  }

  function clearAll() {
    if (!confirm("Clear this entire HINE assessment?")) return;
    setResponses({});
    setDemo(emptyDemographics);
    setNotes("");
  }

  const parachuteLocked = correctedMonths != null && correctedMonths < 6;
  const exportDisabled = result.itemsScored === 0;
  const exportReason = exportDisabled
    ? "Score at least one item to export."
    : undefined;

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-6 md:px-8">
      <PageHead title="HINE | Clinician Toolbox | TTM Portal" />
      <header className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <Link
            href="/toolbox#measure-hine"
            className="text-sm font-semibold text-ttm-green hover:underline dark:text-ttm-orange"
          >
            ← Outcome measures
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-light-1000 dark:text-dark-1000">
            Hammersmith Infant Neurological Examination (HINE)
          </h1>
          <p className="text-sm text-light-900 dark:text-dark-900">
            26-item neurological exam (max 78) for infants about 2 to 24 months.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400"
            onClick={clearAll}
          >
            Clear
          </button>
          <HinePDFButton
            demo={demo}
            age={age}
            responses={responses}
            result={result}
            interpretation={interpretation}
            notes={notes}
            disabled={exportDisabled}
            disabledReason={exportReason}
          />
        </div>
      </header>

      <PrivacyNote>
        <strong>No names, ever.</strong> The draft (dates and item scores) stays
        in this browser so you can pick up where you left off; nothing is sent
        anywhere. The PDF is the only copy: rename it and file it in the chart.
      </PrivacyNote>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <PatientHeader
            value={demo}
            age={age}
            onChange={setDemo}
            showGestational
          />

          <div className="overflow-hidden rounded-lg border border-light-500 bg-light-50 shadow-sm dark:border-dark-400 dark:bg-dark-100">
            <div className="flex overflow-x-auto border-b border-light-500 dark:border-dark-400">
              {SECTION_ORDER.map((sec) => {
                const ss = result.sections.find((x) => x.section === sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setActiveTab(sec)}
                    className={[
                      "-mb-px min-w-[120px] flex-1 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                      activeTab === sec
                        ? "border-ttm-green bg-ttm-green/5 text-ttm-green dark:text-ttm-orange"
                        : "border-transparent text-light-900 hover:bg-light-100 dark:text-dark-900 dark:hover:bg-dark-200",
                    ].join(" ")}
                  >
                    <div className="truncate">{SECTION_INFO[sec].label}</div>
                    <div className="text-xs text-light-900 dark:text-dark-900">
                      {ss?.score ?? 0}/{SECTION_INFO[sec].max}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="space-y-3 bg-light-100 p-4 dark:bg-dark-50">
              {HINE_ITEMS.filter((i) => i.section === activeTab).map((item) => (
                <HineItemRow
                  key={item.id}
                  item={item}
                  value={responses[item.id]}
                  locked={!!item.parachuteRule && parachuteLocked}
                  lockedReason={
                    item.parachuteRule && parachuteLocked
                      ? "Auto-scored 0 — before 6 months corrected age the forward parachute scores 0 for all infants."
                      : undefined
                  }
                  onChange={(next) => setItem(item.id, next)}
                />
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-light-500 bg-light-50 p-4 shadow-sm dark:border-dark-400 dark:bg-dark-100">
            <label
              htmlFor="notes"
              className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000"
            >
              Comments / asymmetry summary
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Site/laterality of asymmetries, items left unscored and why, clinical impression…"
              className="w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000"
            />
          </div>
        </div>

        {/* Summary rail */}
        <aside className="space-y-4 rounded-lg border border-light-500 bg-light-50 p-5 shadow-sm dark:border-dark-400 dark:bg-dark-100 lg:sticky lg:top-6">
          <div>
            <div className="text-sm text-light-900 dark:text-dark-900">
              Global score
            </div>
            <div className="text-4xl font-bold text-light-1000 dark:text-dark-1000">
              {result.globalScore}
              <span className="text-lg font-medium text-light-900 dark:text-dark-900">
                {" "}
                / 78
              </span>
            </div>
            <div className="mt-1 text-xs text-light-900 dark:text-dark-900">
              {result.itemsScored}/{result.itemsTotal} items scored ·{" "}
              {result.asymmetryCount} asymmetr
              {result.asymmetryCount === 1 ? "y" : "ies"}
            </div>
          </div>

          <div className="border-t border-light-500 pt-3 dark:border-dark-400">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TONE_CLASS[interpretation.tone]}`}
            >
              {interpretation.headline}
            </span>
            <p className="mt-2 text-xs text-light-900 dark:text-dark-900">
              {interpretation.optimality}
            </p>
          </div>

          {interpretation.notes.length > 0 && (
            <ul className="space-y-1.5 border-t border-light-500 pt-3 dark:border-dark-400">
              {interpretation.notes.map((n, i) => (
                <li
                  key={i}
                  className="text-xs text-light-900 dark:text-dark-900"
                >
                  • {n}
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-1 border-t border-light-500 pt-3 dark:border-dark-400">
            {result.sections.map((s) => (
              <div key={s.section} className="flex justify-between text-xs">
                <span className="text-light-900 dark:text-dark-900">
                  {s.label}
                </span>
                <span className="font-medium text-light-1000 dark:text-dark-1000">
                  {s.score}/{s.max}
                </span>
              </div>
            ))}
          </div>

          <p className="border-t border-light-500 pt-3 text-[11px] text-light-900 dark:border-dark-400 dark:text-dark-900">
            Decision support only — not a diagnosis. Integrate with history,
            imaging and clinical judgement. Preterm interpretation uses
            corrected age.
          </p>
        </aside>
      </div>
    </div>
  );
}
