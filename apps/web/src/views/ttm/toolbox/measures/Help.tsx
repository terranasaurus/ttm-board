import Link from "next/link";

/** Entry in the Outcome measures list; the full form lives at /toolbox/help. */
export function Help() {
  return (
    <div className="space-y-3 text-sm text-light-950 dark:text-dark-950">
      <p>
        HELP Strands 0-3: credit each skill +, +/−, −, A or N/A across all 62
        strands (left and right for sound localization, A+ and A− for
        regulatory/sensory). Each strand&apos;s approximate developmental age
        level is worked out with the same rules as the fillable booklet, and you
        can export the HELP 0-3 Profile as a PDF.
      </p>
      <p className="text-xs text-light-900 dark:text-dark-900">
        Your in-progress assessment is kept in this browser until you clear it.
        Don&apos;t enter names.
      </p>
      <Link
        href="/toolbox/help"
        className="inline-flex items-center rounded-md bg-ttm-orange px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
      >
        Open HELP →
      </Link>
    </div>
  );
}
