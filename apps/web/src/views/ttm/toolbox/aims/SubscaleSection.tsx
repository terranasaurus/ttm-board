import type { ItemStatus, Observations, Subscale, SubscaleScore } from "./lib";
import { ItemCard } from "./ItemCard";
import { itemsBySubscale, SUBSCALE_INFO } from "./lib";

interface Props {
  subscale: Subscale;
  observations: Observations;
  subscaleResult: SubscaleScore;
  onChange: (itemId: string, next: ItemStatus) => void;
}

export function SubscaleSection({
  subscale,
  observations,
  subscaleResult,
  onChange,
}: Props) {
  const items = itemsBySubscale(subscale);
  const info = SUBSCALE_INFO[subscale];
  const {
    leastMatureIndex,
    mostMatureIndex,
    subscaleScore,
    subscaleMax,
    previousCredited,
    windowCredited,
    windowSize,
    unresolvedInWindow,
  } = subscaleResult;

  return (
    <section className="space-y-3">
      <header className="sticky top-0 z-10 flex flex-wrap items-baseline gap-4 rounded-lg border border-light-500 bg-light-50 bg-light-50/95 p-4 shadow-sm backdrop-blur dark:border-dark-400 dark:bg-dark-100 dark:bg-dark-100/95">
        <div className="min-w-[14rem] flex-1">
          <h2 className="text-lg font-semibold text-light-1000 dark:text-dark-1000">
            {info.label} subscale
          </h2>
          <p className="text-xs text-light-900 dark:text-dark-900">
            {info.count} items
          </p>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-light-900 dark:text-dark-900">
            Mark each item you observed as{" "}
            <span className="font-medium text-emerald-700">Observed</span>.
            Items <em>below</em> the lowest one you observed are credited
            automatically — no need to click them. Items <em>inside</em> the
            window (lowest to highest observed) must each be set to Observed or
            Not Observed.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-light-950 dark:text-dark-950">
          <span>
            <span className="text-light-900 dark:text-dark-900">Window:</span>{" "}
            {leastMatureIndex !== null && mostMatureIndex !== null
              ? `${leastMatureIndex}–${mostMatureIndex} (${windowSize} items)`
              : "—"}
          </span>
          <span>
            <span className="text-light-900 dark:text-dark-900">
              Previous credited:
            </span>{" "}
            {previousCredited}
          </span>
          <span>
            <span className="text-light-900 dark:text-dark-900">
              In-window observed:
            </span>{" "}
            {windowCredited}
            {windowSize > 0 && (
              <span className="text-light-900 dark:text-dark-900">
                {" "}
                / {windowSize}
              </span>
            )}
          </span>
          <span className="font-semibold text-light-1000 dark:text-dark-1000">
            Subscale score: {subscaleScore} / {subscaleMax}
          </span>
        </div>
        {unresolvedInWindow.length > 0 && (
          <p className="basis-full text-xs text-amber-700">
            {unresolvedInWindow.length} item
            {unresolvedInWindow.length === 1 ? "" : "s"} in the window still
            unresolved (
            {unresolvedInWindow
              .map((i) => `${info.label.slice(0, 2)}${i}`)
              .join(", ")}
            ). Mark each as Observed or Not Observed to finalize this subscale.
          </p>
        )}
      </header>

      <div className="space-y-2">
        {items.map((item) => {
          const status: ItemStatus = observations[item.id] ?? "unset";
          const inWindow =
            leastMatureIndex !== null &&
            mostMatureIndex !== null &&
            item.index >= leastMatureIndex &&
            item.index <= mostMatureIndex;
          const belowWindow =
            leastMatureIndex !== null && item.index < leastMatureIndex;
          return (
            <ItemCard
              key={item.id}
              item={item}
              status={status}
              inWindow={!!inWindow}
              belowWindow={!!belowWindow}
              onChange={(next) => onChange(item.id, next)}
            />
          );
        })}
      </div>
    </section>
  );
}
