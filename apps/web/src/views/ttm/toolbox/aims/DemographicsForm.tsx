import type { DemographicsInput } from "./lib";

interface Props {
  value: DemographicsInput;
  onChange: (next: DemographicsInput) => void;
}

const intInput = (s: string): number => {
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : 0;
};

export function DemographicsForm({ value, onChange }: Props) {
  const set = <K extends keyof DemographicsInput>(
    key: K,
    val: DemographicsInput[K],
  ) => onChange({ ...value, [key]: val });

  return (
    <div className="space-y-5 rounded-lg border border-light-500 bg-light-50 p-5 shadow-sm dark:border-dark-400 dark:bg-dark-100">
      <div>
        <h2 className="text-lg font-semibold text-light-1000 dark:text-dark-1000">
          Assessment details
        </h2>
        <p className="mt-0.5 text-xs text-light-900 dark:text-dark-900">
          No patient identifiers are stored. Dates are used only to compute age
          and to stamp the exported PDF; gestational age corrects for
          prematurity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Date of birth
          </label>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              placeholder="YYYY"
              value={value.dobYear || ""}
              onChange={(e) => set("dobYear", intInput(e.target.value))}
              className="rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
            />
            <input
              type="number"
              min={1}
              max={12}
              placeholder="MM"
              value={value.dobMonth || ""}
              onChange={(e) => set("dobMonth", intInput(e.target.value))}
              className="rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
            />
            <input
              type="number"
              min={1}
              max={31}
              placeholder="DD"
              value={value.dobDay || ""}
              onChange={(e) => set("dobDay", intInput(e.target.value))}
              className="rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Date of assessment
          </label>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              placeholder="YYYY"
              value={value.assessmentYear || ""}
              onChange={(e) => set("assessmentYear", intInput(e.target.value))}
              className="rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
            />
            <input
              type="number"
              min={1}
              max={12}
              placeholder="MM"
              value={value.assessmentMonth || ""}
              onChange={(e) => set("assessmentMonth", intInput(e.target.value))}
              className="rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
            />
            <input
              type="number"
              min={1}
              max={31}
              placeholder="DD"
              value={value.assessmentDay || ""}
              onChange={(e) => set("assessmentDay", intInput(e.target.value))}
              className="rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Gestational age at birth (weeks)
          </label>
          <input
            type="number"
            min={20}
            max={42}
            placeholder="40"
            value={value.gestationalAgeWeeks || ""}
            onChange={(e) =>
              set("gestationalAgeWeeks", intInput(e.target.value))
            }
            className="w-full rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
          />
          <p className="mt-1 text-xs text-light-900 dark:text-dark-900">
            Enter 40 for term. Anything under 37 triggers preterm correction.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Sex (optional)
          </label>
          <select
            value={value.sex ?? "unspecified"}
            onChange={(e) =>
              set("sex", e.target.value as DemographicsInput["sex"])
            }
            className="w-full rounded-md border border-light-600 bg-light-50 px-2 py-1.5 text-sm dark:border-dark-600 dark:bg-dark-100"
          >
            <option value="unspecified">Unspecified</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Examiner
          </label>
          <input
            type="text"
            value={value.examiner ?? ""}
            onChange={(e) => set("examiner", e.target.value)}
            placeholder="e.g. Initials or role"
            className="w-full rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Place of assessment
          </label>
          <input
            type="text"
            value={value.placeOfAssessment ?? ""}
            onChange={(e) => set("placeOfAssessment", e.target.value)}
            placeholder="Clinic, home, etc."
            className="w-full rounded-md border border-light-600 px-2 py-1.5 text-sm dark:border-dark-600"
          />
        </div>
      </div>
    </div>
  );
}
