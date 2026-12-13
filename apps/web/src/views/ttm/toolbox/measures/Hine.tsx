import Link from "next/link";

import { HineReader } from "./Scales";

/** Entry in the Outcome measures list; the full scoring form lives at /toolbox/hine. */
export function Hine() {
  return (
    <div className="space-y-5 text-sm text-light-950 dark:text-dark-950">
      <div className="space-y-3">
        <p>
          Full HINE scoring: score all 26 items across cranial nerves, posture,
          movements, tone and reflexes, with left and right recorded separately
          when they differ. You get section scores, the global score, an
          asymmetry count and the published cut-offs for the infant&apos;s
          corrected age. Export a PDF report for the chart when you&apos;re
          done.
        </p>
        <p className="text-xs text-light-900 dark:text-dark-900">
          Your in-progress exam is kept in this browser until you clear it.
          Don&apos;t enter names.
        </p>
        <Link
          href="/toolbox/hine"
          className="inline-flex items-center rounded-md bg-ttm-orange px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Open HINE scoring →
        </Link>
      </div>
      <div className="border-t border-light-300 pt-4 dark:border-dark-300">
        <h3 className="mb-2 text-sm font-semibold text-light-1000 dark:text-dark-1000">
          Already scored on paper?
        </h3>
        <HineReader />
      </div>
    </div>
  );
}
