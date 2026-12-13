import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import type { HelpDemographics } from "./demo";
import type { HelpMark, HelpResponses, HelpRow, StrandResult } from "./lib";
import { PageHead } from "~/components/PageHead";
import { PrivacyNote } from "../../ui";
import { emptyHelpDemographics } from "./demo";
import { HelpPDFButton } from "./HelpPDFButton";
import { HelpRowItem } from "./HelpRowItem";
import { childAgeMonths, HELP_DOMAINS, markKey, scoreHelp } from "./lib";

const STORAGE_KEY = "help-draft-v2";
const CARD =
  "rounded-lg border border-light-500 bg-light-50 shadow-sm dark:border-dark-400 dark:bg-dark-100";
const INPUT =
  "w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000";
const LABEL =
  "mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000";

function dalTone(r: StrandResult | undefined): string {
  if (!r?.dal)
    return "bg-light-100 text-light-800 ring-light-400 dark:bg-dark-200 dark:text-dark-800 dark:ring-dark-400";
  if (r.dal === "OK")
    return "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30";
  if (r.flagged || r.dal.endsWith("A"))
    return "bg-amber-50 text-amber-800 ring-amber-300 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30";
  return "bg-light-100 text-light-1000 ring-light-400 dark:bg-dark-200 dark:text-dark-1000 dark:ring-dark-400";
}

function DalPill({ r }: { r: StrandResult | undefined }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${dalTone(r)}`}
    >
      {r?.dal !== undefined && r.dal !== "" ? r.dal : "—"}
    </span>
  );
}

export default function HelpView() {
  const [demo, setDemo] = useState<HelpDemographics>(emptyHelpDemographics);
  const [responses, setResponses] = useState<HelpResponses>({});
  const [notes, setNotes] = useState("");
  const [activeDomain, setActiveDomain] = useState("0.0");
  const [nearAge, setNearAge] = useState(false);
  const [includeDetail, setIncludeDetail] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          demo?: Partial<HelpDemographics>;
          responses?: HelpResponses;
          notes?: string;
        };
        if (parsed.demo) setDemo({ ...emptyHelpDemographics, ...parsed.demo });
        if (parsed.responses) setResponses(parsed.responses);
        if (parsed.notes) setNotes(parsed.notes);
      }
    } catch {
      /* ignore a corrupt draft */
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
      /* storage full or blocked */
    }
  }, [demo, responses, notes, hydrated]);

  const ageMonths = useMemo(
    () => childAgeMonths(demo.dob, demo.assessmentDate, demo.prematurityMonths),
    [demo.dob, demo.assessmentDate, demo.prematurityMonths],
  );
  const result = useMemo(
    () => scoreHelp(responses, ageMonths),
    [responses, ageMonths],
  );
  const domain =
    HELP_DOMAINS.find((d) => d.code === activeDomain) ?? HELP_DOMAINS[0];

  const set = <K extends keyof HelpDemographics>(
    k: K,
    v: HelpDemographics[K],
  ) => setDemo((d) => ({ ...d, [k]: v }));

  function setMark(key: string, next: HelpMark | undefined) {
    setResponses((prev) => {
      const copy = { ...prev };
      if (next) copy[key] = next;
      else delete copy[key];
      return copy;
    });
  }

  function clearAll() {
    if (!confirm("Clear this entire HELP assessment?")) return;
    setResponses({});
    setDemo(emptyHelpDemographics);
    setNotes("");
  }

  function visible(row: HelpRow): boolean {
    if (!nearAge || ageMonths == null) return true;
    if (row.header) return false;
    const lo = row.lo ?? 0;
    const hi = row.openEnd ? lo + 6 : (row.hi ?? lo);
    return hi >= ageMonths - 9 && lo <= ageMonths + 9;
  }

  function domainCount(code: string): number {
    const d = HELP_DOMAINS.find((x) => x.code === code);
    return d
      ? d.strands.reduce((n, s) => n + (result.strands[s.key]?.entered ?? 0), 0)
      : 0;
  }

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-6 md:px-8">
      <PageHead title="HELP | Clinician Toolbox | TTM Portal" />
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            href="/toolbox#measure-help"
            className="text-sm font-semibold text-ttm-green hover:underline dark:text-ttm-orange"
          >
            ← Outcome measures
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-light-1000 dark:text-dark-1000">
            Hawaii Early Learning Profile (HELP) Strands 0-3
          </h1>
          <p className="text-sm text-light-900 dark:text-dark-900">
            Credit skills strand by strand. Each strand&apos;s approximate
            developmental age level is worked out with the same rules as the
            HELP 0-3 fillable booklet.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center justify-center rounded-md border border-transparent px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
          >
            Clear
          </button>
          <HelpPDFButton
            demo={demo}
            ageMonths={ageMonths}
            responses={responses}
            result={result}
            notes={notes}
            includeDetail={includeDetail}
            disabled={result.entered === 0}
            disabledReason="Credit at least one skill to export."
          />
        </div>
      </header>

      <PrivacyNote>
        <strong>No names, ever.</strong> The draft (dates and credits) stays in
        this browser so you can pick up where you left off; nothing is sent
        anywhere. The PDF is the only copy: rename it and file it in the chart.
      </PrivacyNote>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <div className={`${CARD} space-y-4 p-5`}>
            <h2 className="text-lg font-semibold text-light-1000 dark:text-dark-1000">
              Assessment details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={LABEL}>Date of birth</label>
                <input
                  type="date"
                  className={INPUT}
                  value={demo.dob}
                  onChange={(e) => set("dob", e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL}>Date of assessment</label>
                <input
                  type="date"
                  className={INPUT}
                  value={demo.assessmentDate}
                  onChange={(e) => set("assessmentDate", e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL}>Prematurity (months)</label>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.5}
                  placeholder="0"
                  className={INPUT}
                  value={demo.prematurityMonths || ""}
                  onChange={(e) =>
                    set("prematurityMonths", Number(e.target.value) || 0)
                  }
                />
                <p className="mt-1 text-xs text-light-900 dark:text-dark-900">
                  Subtracted until 24 months of age.
                </p>
              </div>
              <div>
                <label className={LABEL}>Examiner</label>
                <input
                  className={INPUT}
                  placeholder="Initials or role"
                  value={demo.examiner}
                  onChange={(e) => set("examiner", e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL}>Program</label>
                <input
                  className={INPUT}
                  placeholder="e.g. Early Start"
                  value={demo.program}
                  onChange={(e) => set("program", e.target.value)}
                />
              </div>
            </div>
            {ageMonths != null && (
              <p className="border-t border-light-500 pt-3 text-sm dark:border-dark-400">
                <span className="text-light-900 dark:text-dark-900">
                  Age used for levels:
                </span>{" "}
                <span className="font-medium text-light-1000 dark:text-dark-1000">
                  {ageMonths.toFixed(1)} months
                </span>
                {demo.prematurityMonths > 0 && ageMonths < 24 && (
                  <span className="text-xs text-amber-700 dark:text-amber-300">
                    {" "}
                    (adjusted for prematurity)
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {HELP_DOMAINS.map((d) => {
              const active = d.code === activeDomain;
              const n = domainCount(d.code);
              return (
                <button
                  key={d.code}
                  type="button"
                  onClick={() => setActiveDomain(d.code)}
                  className={`rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors ${
                    active
                      ? "border-ttm-green bg-ttm-green text-white"
                      : "border-light-500 bg-light-50 text-light-1000 hover:bg-light-200 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000 dark:hover:bg-dark-200"
                  }`}
                >
                  {d.code} {d.name}
                  {n > 0 && (
                    <span
                      className={
                        active
                          ? "text-white/80"
                          : "text-light-900 dark:text-dark-900"
                      }
                    >
                      {" "}
                      · {n}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-2 text-sm text-light-900 dark:text-dark-900">
            <input
              type="checkbox"
              checked={nearAge}
              disabled={ageMonths == null}
              onChange={(e) => setNearAge(e.target.checked)}
            />
            Show only skills near the child&apos;s age
            {ageMonths == null
              ? " (enter both dates)"
              : ` (about ${Math.round(ageMonths)} months, ±9)`}
          </label>

          <div className="space-y-5">
            {domain?.strands.map((s) => {
              const rows = s.rows.filter(visible);
              if (rows.length === 0) return null;
              const r = result.strands[s.key];
              return (
                <section key={s.key} className={`${CARD} p-4`}>
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-light-1000 dark:text-dark-1000">
                      {s.code} {s.name}
                      {s.subsection && (
                        <span className="font-normal text-light-900 dark:text-dark-900">
                          {" "}
                          · {s.subsection}
                        </span>
                      )}
                    </h3>
                    {s.sensory ? (
                      <span className="shrink-0 text-xs text-light-900 dark:text-dark-900">
                        A+ {result.hypersensitive || 0} · A−{" "}
                        {result.hyposensitive || 0}
                      </span>
                    ) : (
                      <DalPill r={r} />
                    )}
                  </div>
                  {s.bilateral && (
                    <p className="mb-1 text-xs text-light-900 dark:text-dark-900">
                      Credit left and right separately; a + on one side with −
                      or A on the other flags A.
                    </p>
                  )}
                  {s.sensory && (
                    <p className="mb-1 text-xs text-light-900 dark:text-dark-900">
                      Use A+ for hypersensitive and A− for hyposensitive
                      responses. The profile reports how many of each.
                    </p>
                  )}
                  {s.noDal && (
                    <p className="mb-1 text-xs text-light-900 dark:text-dark-900">
                      No age level is assigned for sleep patterns.
                    </p>
                  )}
                  <div>
                    {rows.map((row) => {
                      const key = markKey(s, row);
                      return (
                        <HelpRowItem
                          key={key}
                          strand={s}
                          row={row}
                          mark={responses[key]}
                          onChange={(next) => setMark(key, next)}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <div className={`${CARD} p-4`}>
            <label htmlFor="help-notes" className={LABEL}>
              Notes and priorities
            </label>
            <textarea
              id="help-notes"
              rows={4}
              className={INPUT}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Strengths, family priorities, adaptations, strands not assessed and why…"
            />
          </div>
        </div>

        <aside className={`${CARD} space-y-4 p-5 lg:sticky lg:top-6`}>
          <div>
            <div className="text-sm text-light-900 dark:text-dark-900">
              HELP 0-3 Profile
            </div>
            <div className="text-3xl font-bold text-light-1000 dark:text-dark-1000">
              {result.entered}
              <span className="text-base font-medium text-light-900 dark:text-dark-900">
                {" "}
                skills credited
              </span>
            </div>
            {result.support > 0 && (
              <div className="mt-1 text-xs text-light-900 dark:text-dark-900">
                {result.support} circled for support
              </div>
            )}
          </div>
          <div className="max-h-[50vh] space-y-3 overflow-y-auto border-t border-light-500 pt-3 dark:border-dark-400">
            {HELP_DOMAINS.map((d) => {
              const strands = d.strands.filter(
                (s) => !!s.sensory || (result.strands[s.key]?.dal ?? "") !== "",
              );
              if (strands.length === 0) return null;
              if (d.code === "0.0" && !result.hypersensitive) return null;
              return (
                <div key={d.code}>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-light-900 dark:text-dark-900">
                    {d.code} {d.name}
                  </div>
                  {strands.map((s) =>
                    s.sensory ? (
                      <div key={s.key} className="flex justify-between text-xs">
                        <span className="text-light-900 dark:text-dark-900">
                          Hyper (A+) · Hypo (A−)
                        </span>
                        <span className="font-medium text-light-1000 dark:text-dark-1000">
                          {result.hypersensitive} · {result.hyposensitive}
                        </span>
                      </div>
                    ) : (
                      <div
                        key={s.key}
                        className="flex items-center justify-between gap-2 py-0.5 text-xs"
                      >
                        <span className="truncate text-light-900 dark:text-dark-900">
                          {s.code}
                          {s.subsection ? ` ${s.subsection}` : ` ${s.name}`}
                        </span>
                        <DalPill r={result.strands[s.key]} />
                      </div>
                    ),
                  )}
                </div>
              );
            })}
            {result.entered === 0 && (
              <p className="text-xs text-light-900 dark:text-dark-900">
                Strand levels appear here as you credit skills.
              </p>
            )}
          </div>
          <label className="flex items-center gap-2 border-t border-light-500 pt-3 text-xs text-light-900 dark:border-dark-400 dark:text-dark-900">
            <input
              type="checkbox"
              checked={includeDetail}
              onChange={(e) => setIncludeDetail(e.target.checked)}
            />
            Include every credited skill in the PDF
          </label>
          <p className="border-t border-light-500 pt-3 text-[11px] text-light-900 dark:border-dark-400 dark:text-dark-900">
            OK: level is within the child&apos;s age, or the strand ends within
            3 months of it with the final skills credited +. &quot;A&quot; after
            a level: some skills were credited A. Levels are approximate; see
            Inside HELP for strand-specific notes.
          </p>
        </aside>
      </div>
    </div>
  );
}
