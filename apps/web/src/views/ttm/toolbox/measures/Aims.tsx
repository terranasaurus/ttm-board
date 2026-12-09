import Link from "next/link";

/** Entry in the Outcome measures list; the full scoring form lives at /toolbox/aims. */
export function Aims() {
  return (
    <div className="space-y-3 text-sm text-light-950 dark:text-dark-950">
      <p>
        Full AIMS scoring: mark each item in the prone, supine, sitting and
        standing subscales as observed or not. Items below the window are
        credited for you, and the total is placed on the percentile curve for
        the infant&apos;s age (corrected for prematurity). Export a PDF report
        for the chart when you&apos;re done.
      </p>
      <p className="text-xs text-light-900 dark:text-dark-900">
        Your in-progress assessment is kept in this browser until you clear it.
        Don&apos;t enter names.
      </p>
      <Link
        href="/toolbox/aims"
        className="inline-flex items-center rounded-md bg-ttm-orange px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
      >
        Open AIMS scoring →
      </Link>
    </div>
  );
}
