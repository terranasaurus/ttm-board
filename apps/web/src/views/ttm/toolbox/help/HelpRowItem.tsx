import type { HelpCredit, HelpMark, HelpRow, HelpStrand } from "./lib";

const CREDIT_TITLE: Record<HelpCredit, string> = {
  "+": "Present: part of the child's typical functioning",
  "+/-": "Emerging: not yet a full part of the repertoire",
  "-": "Not observed or reported",
  "N/A":
    "Not appropriate to assess (age, disability, culture, family preference)",
  A: "Atypical, dysfunctional, or quality concerns",
  "A+": "Atypical: hypersensitive response",
  "A-": "Atypical: hyposensitive response",
};

const STANDARD: HelpCredit[] = ["+", "+/-", "-", "A", "N/A"];
const SENSORY: HelpCredit[] = ["+", "-", "A+", "A-", "N/A"];
const SIDE: HelpCredit[] = ["+", "+/-", "-", "A", "N/A"];

function Credits({
  options,
  value,
  onPick,
  label,
}: {
  options: HelpCredit[];
  value: HelpCredit | undefined;
  onPick: (c: HelpCredit | undefined) => void;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {label && (
        <span className="w-9 text-[11px] font-semibold uppercase text-light-900 dark:text-dark-900">
          {label}
        </span>
      )}
      {options.map((c) => {
        const active = value === c;
        return (
          <button
            key={c}
            type="button"
            title={CREDIT_TITLE[c]}
            aria-pressed={active}
            onClick={() => onPick(active ? undefined : c)}
            className={`h-7 min-w-[36px] rounded-md border px-2 text-xs font-semibold transition-colors ${
              active
                ? c.startsWith("A")
                  ? "border-amber-600 bg-amber-600 text-white"
                  : "border-ttm-green bg-ttm-green text-white"
                : "border-light-500 bg-light-50 text-light-900 hover:bg-light-200 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-900 dark:hover:bg-dark-200"
            }`}
          >
            {c === "-" ? "−" : c.replace("-", "−")}
          </button>
        );
      })}
    </div>
  );
}

interface Props {
  strand: HelpStrand;
  row: HelpRow;
  mark: HelpMark | undefined;
  onChange: (next: HelpMark | undefined) => void;
}

function clean(m: HelpMark): HelpMark | undefined {
  return (m.credit ?? m.left ?? m.right ?? m.support) ? m : undefined;
}

export function HelpRowItem({ strand, row, mark, onChange }: Props) {
  if (row.header) {
    return (
      <div className="flex gap-3 border-b border-light-300 py-2 last:border-b-0 dark:border-dark-300">
        <div className="w-16 shrink-0 text-xs font-semibold text-light-1000 dark:text-dark-1000">
          {row.id}
        </div>
        <p className="text-sm font-medium text-light-1000 dark:text-dark-1000">
          {row.text}
        </p>
      </div>
    );
  }
  const [name, ...rest] = row.text.split("—");
  const detail = rest.join("—");
  const set = (patch: Partial<HelpMark>) =>
    onChange(clean({ ...mark, ...patch }));

  return (
    <div className="flex gap-3 border-b border-light-300 py-2.5 last:border-b-0 dark:border-dark-300">
      <div className="w-16 shrink-0 pt-0.5">
        <div className="text-xs font-semibold text-light-1000 dark:text-dark-1000">
          {row.id}
          {row.alwaysAssess && (
            <span className="text-ttm-orange" title="Always assess">
              *
            </span>
          )}
        </div>
        <div className="text-[11px] text-light-900 dark:text-dark-900">
          {row.age} mo
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug text-light-1000 dark:text-dark-1000">
          <span className="font-semibold">{name}</span>
          {detail && (
            <span className="text-light-900 dark:text-dark-900">
              : {detail}
            </span>
          )}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {strand.bilateral ? (
            <>
              <Credits
                label="Left"
                options={SIDE}
                value={mark?.left}
                onPick={(c) => set({ left: c })}
              />
              <Credits
                label="Right"
                options={SIDE}
                value={mark?.right}
                onPick={(c) => set({ right: c })}
              />
            </>
          ) : (
            <Credits
              options={strand.sensory ? SENSORY : STANDARD}
              value={mark?.credit}
              onPick={(c) => set({ credit: c })}
            />
          )}
          <button
            type="button"
            aria-pressed={!!mark?.support}
            title="Circle: family requests support, or an environmental/interactional need"
            onClick={() => set({ support: !mark?.support })}
            className={`h-7 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
              mark?.support
                ? "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                : "border-light-500 text-light-800 hover:bg-light-200 dark:border-dark-400 dark:text-dark-800 dark:hover:bg-dark-200"
            }`}
          >
            ◯ Support
          </button>
        </div>
      </div>
    </div>
  );
}
