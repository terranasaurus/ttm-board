import type { AgeResult, AimsScoreResult } from "./lib";
import { SUBSCALE_INFO } from "./lib";
import { formatAge } from "./lib/age";

interface Props {
  result: AimsScoreResult;
  age: AgeResult;
  ageReady: boolean;
}

export function ScoreSummary({ result, age, ageReady }: Props) {
  const usedAge = age.isPreterm ? age.corrected : age.chronological;
  const pct = result.percentile;

  return (
    <aside className="sticky top-0 space-y-4 rounded-lg border border-light-500 bg-light-50 p-5 shadow-sm dark:border-dark-400 dark:bg-dark-100">
      <h2 className="text-lg font-semibold text-light-1000 dark:text-dark-1000">
        Live score
      </h2>

      <div>
        <p className="text-xs text-light-900 dark:text-dark-900">
          Age used for percentile lookup
        </p>
        <p className="text-sm">
          {ageReady ? formatAge(usedAge) : "Enter DOB + assessment date"}
          {age.isPreterm && (
            <span className="ml-2 inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-300 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">
              corrected · −{age.daysPremature}d
            </span>
          )}
        </p>
        {ageReady && (
          <p className="mt-0.5 text-xs text-light-900 dark:text-dark-900">
            Chronological: {formatAge(age.chronological)}
          </p>
        )}
      </div>

      <div className="border-t border-light-600 pt-4 dark:border-dark-600">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-light-900 dark:text-dark-900">
              <th className="py-1 font-normal">Subscale</th>
              <th className="py-1 text-right font-normal">Prev</th>
              <th className="py-1 text-right font-normal">Win</th>
              <th className="py-1 text-right font-normal">Score</th>
            </tr>
          </thead>
          <tbody>
            {result.subscales.map((s) => (
              <tr
                key={s.subscale}
                className="border-t border-light-600 dark:border-dark-600"
              >
                <td className="py-1.5">{SUBSCALE_INFO[s.subscale].label}</td>
                <td className="py-1.5 text-right">{s.previousCredited}</td>
                <td className="py-1.5 text-right">
                  {s.windowCredited}
                  {s.windowSize > 0 && (
                    <span className="text-light-900 dark:text-dark-900">
                      /{s.windowSize}
                    </span>
                  )}
                </td>
                <td className="py-1.5 text-right font-medium">
                  {s.subscaleScore}
                  <span className="text-light-900 dark:text-dark-900">
                    /{s.subscaleMax}
                  </span>
                </td>
              </tr>
            ))}
            <tr className="border-t border-light-600 dark:border-dark-600">
              <td className="py-2 font-semibold">Total</td>
              <td></td>
              <td></td>
              <td className="py-2 text-right font-semibold">
                {result.totalScore}
                <span className="text-light-900 dark:text-dark-900">/58</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-1 border-t border-light-600 pt-4 dark:border-dark-600">
        <p className="text-xs text-light-900 dark:text-dark-900">
          Percentile rank
        </p>
        {pct.percentile === null ? (
          <p className="text-sm text-light-900 dark:text-dark-900">
            Age out of normative range (0–&lt;19 mo) — percentile not computed.
          </p>
        ) : (
          <>
            <p className="text-3xl font-semibold text-light-1000 dark:text-dark-1000">
              {pct.percentile}
              <span className="text-sm font-normal text-light-900 dark:text-dark-900">
                th
              </span>
            </p>
            <p className="text-xs text-light-900 dark:text-dark-900">
              Band: {pct.band}
              {pct.ceiling && <> · near ceiling — interpret cautiously</>}
            </p>
            {pct.cutoffFlag && (
              <p className="mt-2 inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30">
                Below clinical cutoff
                {pct.cutoffFlag === "below_cutoff_<=4mo"
                  ? " (<10th pct at ≤4 mo)"
                  : " (<5th pct at ≥8 mo)"}
              </p>
            )}
          </>
        )}
      </div>

      {result.unresolvedInWindowTotal > 0 && (
        <div className="border-t border-light-600 pt-4 dark:border-dark-600">
          <p className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-300 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">
            {result.unresolvedInWindowTotal} unresolved window item
            {result.unresolvedInWindowTotal === 1 ? "" : "s"}
          </p>
          <p className="mt-1 text-xs text-light-900 dark:text-dark-900">
            Items inside the motor window must be marked Observed or Not
            Observed before this assessment can be finalized. Per the manual:
            any window item not seen is recorded Not Observed.
          </p>
        </div>
      )}
    </aside>
  );
}
