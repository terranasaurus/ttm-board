import { useState } from "react";

import type { HineItem, HineItemValue, HineScore } from "./lib";
import { itemScore } from "./lib";

interface Props {
  item: HineItem;
  value: HineItemValue | undefined;
  locked?: boolean;
  lockedReason?: string;
  onChange: (next: HineItemValue | undefined) => void;
}

const SCORES: HineScore[] = [3, 2, 1, 0];

function descriptorFor(item: HineItem, score: HineScore): string {
  const opt = item.options.find((o) => o.score === score);
  if (opt) return opt.label;
  if (score === 2)
    return "Intermediate — not optimal, but not poor enough to score 1";
  return "—";
}

function ScoreButtons({
  item,
  selected,
  onPick,
  disabled,
}: {
  item: HineItem;
  selected: HineScore | undefined;
  onPick: (s: HineScore) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {SCORES.map((s) => {
        const active = selected === s;
        return (
          <button
            key={s}
            type="button"
            disabled={disabled}
            onClick={() => onPick(s)}
            title={descriptorFor(item, s)}
            className={[
              "h-9 w-9 rounded-md border text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              active
                ? "border-ttm-green bg-ttm-green text-white"
                : "border-light-500 bg-light-50 text-light-1000 hover:bg-light-100 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000 dark:hover:bg-dark-200",
            ].join(" ")}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}

export function HineItemRow({
  item,
  value,
  locked,
  lockedReason,
  onChange,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const asym = value?.asymmetric ?? false;
  const resolved = itemScore(value);

  function setSymmetric(score: HineScore) {
    onChange({ asymmetric: false, score, comment: value?.comment });
  }
  function setSide(side: "left" | "right", score: HineScore) {
    onChange({
      asymmetric: true,
      left: side === "left" ? score : value?.left,
      right: side === "right" ? score : value?.right,
      comment: value?.comment,
    });
  }
  function toggleAsym(next: boolean) {
    if (next) {
      onChange({
        asymmetric: true,
        left: value?.score,
        right: value?.score,
        comment: value?.comment,
      });
    } else {
      onChange({
        asymmetric: false,
        score: value?.left ?? value?.right,
        comment: value?.comment,
      });
    }
  }

  return (
    <div className="rounded-lg border border-light-500 bg-light-50 p-3 dark:border-dark-400 dark:bg-dark-100">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-light-1000 dark:text-dark-1000">
              {item.name}
            </span>
            {resolved != null && (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                {resolved}
              </span>
            )}
          </div>
          {item.instruction && (
            <p className="mt-0.5 text-xs text-light-900 dark:text-dark-900">
              {item.instruction}
            </p>
          )}
        </div>
        {!locked && (
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-light-900 dark:text-dark-900">
            <input
              type="checkbox"
              checked={asym}
              onChange={(e) => toggleAsym(e.target.checked)}
            />
            Asymmetric (L/R)
          </label>
        )}
      </div>

      {locked ? (
        <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
          {lockedReason}
        </p>
      ) : !asym ? (
        <div className="mt-2">
          <ScoreButtons
            item={item}
            selected={value?.score}
            onPick={setSymmetric}
          />
        </div>
      ) : (
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div>
            <div className="mb-1 text-xs text-light-900 dark:text-dark-900">
              Left
            </div>
            <ScoreButtons
              item={item}
              selected={value?.left}
              onPick={(s) => setSide("left", s)}
            />
          </div>
          <div>
            <div className="mb-1 text-xs text-light-900 dark:text-dark-900">
              Right
            </div>
            <ScoreButtons
              item={item}
              selected={value?.right}
              onPick={(s) => setSide("right", s)}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-2 text-xs text-ttm-green hover:underline dark:text-ttm-orange"
      >
        {expanded ? "Hide descriptors" : "Show descriptors"}
      </button>
      {expanded && (
        <ul className="mt-1.5 space-y-1">
          {SCORES.filter((s) => item.options.some((o) => o.score === s)).map(
            (s) => (
              <li
                key={s}
                className="flex gap-2 text-xs text-light-900 dark:text-dark-900"
              >
                <span className="w-3 shrink-0 font-semibold text-light-1000 dark:text-dark-1000">
                  {s}
                </span>
                <span>{descriptorFor(item, s)}</span>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
