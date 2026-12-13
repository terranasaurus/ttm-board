import type { AimsItem, ItemStatus } from "./lib";
import { figureSrcFor } from "./lib/figures";

interface Props {
  item: AimsItem;
  status: ItemStatus;
  inWindow: boolean;
  belowWindow: boolean;
  onChange: (next: ItemStatus) => void;
}

export function ItemCard({
  item,
  status,
  inWindow,
  belowWindow,
  onChange,
}: Props) {
  const indexLabel = `${item.subscale.toUpperCase().slice(0, 2)}${item.index}`;
  const figureSrc = figureSrcFor(item.id);

  return (
    <div
      className={[
        "rounded-lg border border-light-500 bg-light-50 p-4 shadow-sm transition-colors dark:border-dark-400 dark:bg-dark-100",
        status === "observed" && inWindow && "ring-1 ring-emerald-200",
        status === "not_observed" && inWindow && "opacity-80",
        inWindow && status === "unset" && "ring-1 ring-amber-300",
        belowWindow && "border-emerald-200 bg-emerald-50/60",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {figureSrc && (
            <img
              src={figureSrc}
              alt={`Reference figure: ${item.name}`}
              className="h-24 w-24 shrink-0 rounded border border-light-600 bg-light-50 object-contain dark:border-dark-600 dark:bg-dark-100"
              loading="lazy"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-light-900 dark:text-dark-900">
                {indexLabel}
              </span>
              <h3 className="font-medium text-light-1000 dark:text-dark-1000">
                {item.name}
              </h3>
              {belowWindow && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4L8.5 12l6.8-6.7a1 1 0 011.4 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  auto-credited
                </span>
              )}
              {inWindow && status === "observed" && (
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                  observed
                </span>
              )}
              {inWindow && status === "not_observed" && (
                <span className="inline-flex items-center rounded-full bg-light-200 px-2 py-0.5 text-xs font-medium text-light-950 ring-1 ring-light-500 dark:bg-dark-200 dark:text-dark-950 dark:ring-dark-500">
                  not observed
                </span>
              )}
              {inWindow && status === "unset" && (
                <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">
                  resolve before scoring
                </span>
              )}
            </div>
            <ul className="list-disc space-y-0.5 pl-5 text-sm text-light-950 dark:text-dark-950">
              {item.descriptors.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            {item.prompt && (
              <p className="mt-2 text-xs text-light-900 dark:text-dark-900">
                <span className="font-medium">Prompt:</span> {item.prompt}
              </p>
            )}
            {item.note && (
              <p className="mt-1 text-xs italic text-light-900 dark:text-dark-900">
                {item.note}
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onChange("observed")}
            className={[
              "inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              status === "observed"
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "border-light-600 bg-light-50 hover:bg-emerald-50 dark:border-dark-600 dark:bg-dark-100",
            ].join(" ")}
          >
            Observed
          </button>
          <button
            type="button"
            onClick={() => onChange("not_observed")}
            className={[
              "inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              status === "not_observed"
                ? "bg-light-1000 text-white hover:opacity-90 dark:bg-dark-900"
                : "border-light-600 bg-light-50 hover:bg-light-200 dark:border-dark-600 dark:bg-dark-100 dark:hover:bg-dark-200",
            ].join(" ")}
          >
            Not observed
          </button>
          {status !== "unset" && (
            <button
              type="button"
              onClick={() => onChange("unset")}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-light-600 bg-light-50 px-3 py-1.5 text-xs font-medium text-light-1000 transition-colors hover:bg-light-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-dark-600 dark:bg-dark-100 dark:text-dark-1000 dark:hover:bg-dark-200"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
