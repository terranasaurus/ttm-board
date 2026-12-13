import type { ClinicalAge } from "./age";
import type { PatientDemographics } from "./patient";
import { formatAge } from "./age";

interface Props {
  value: PatientDemographics;
  age: ClinicalAge;
  onChange: (next: PatientDemographics) => void;
  /** Whether to show the gestational-age field (HINE/AIMS use corrected age). */
  showGestational?: boolean;
}

export function PatientHeader({
  value,
  age,
  onChange,
  showGestational = true,
}: Props) {
  const set = <K extends keyof PatientDemographics>(
    key: K,
    val: PatientDemographics[K],
  ) => onChange({ ...value, [key]: val });

  return (
    <div className="space-y-4 rounded-lg border border-light-500 bg-light-50 p-5 shadow-sm dark:border-dark-400 dark:bg-dark-100">
      <div>
        <h2 className="text-lg font-semibold text-light-1000 dark:text-dark-1000">
          Assessment details
        </h2>
        <p className="mt-0.5 text-xs text-light-900 dark:text-dark-900">
          Dates compute age
          {showGestational ? "; gestational age corrects for prematurity" : ""}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Date of birth
          </label>
          <input
            type="date"
            value={value.dob}
            onChange={(e) => set("dob", e.target.value)}
            className="w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Date of assessment
          </label>
          <input
            type="date"
            value={value.assessmentDate}
            onChange={(e) => set("assessmentDate", e.target.value)}
            className="w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000"
          />
        </div>

        {showGestational && (
          <div>
            <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
              Gestational age at birth (wk)
            </label>
            <input
              type="number"
              min={20}
              max={42}
              placeholder="40"
              value={value.gestationalAgeWeeks || ""}
              onChange={(e) =>
                set("gestationalAgeWeeks", parseInt(e.target.value, 10) || 0)
              }
              className="w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000"
            />
            <p className="mt-1 text-xs text-light-900 dark:text-dark-900">
              40 = term. Under 37 triggers correction.
            </p>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Sex (optional)
          </label>
          <select
            value={value.sex}
            onChange={(e) =>
              set("sex", e.target.value as PatientDemographics["sex"])
            }
            className="w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000"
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
            value={value.examiner}
            onChange={(e) => set("examiner", e.target.value)}
            placeholder="Initials or role"
            className="w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-light-1000 dark:text-dark-1000">
            Setting
          </label>
          <input
            type="text"
            value={value.setting}
            onChange={(e) => set("setting", e.target.value)}
            placeholder="Clinic, home, telehealth…"
            className="w-full rounded-md border border-light-500 bg-light-50 px-2 py-1.5 text-sm text-light-1000 dark:border-dark-400 dark:bg-dark-100 dark:text-dark-1000"
          />
        </div>
      </div>

      {age.ready && (
        <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-light-500 pt-3 text-sm dark:border-dark-400">
          <span>
            <span className="text-light-900 dark:text-dark-900">
              Chronological age:
            </span>{" "}
            <span className="font-medium text-light-1000 dark:text-dark-1000">
              {formatAge(age.chronological)}
            </span>
          </span>
          {age.isPreterm && (
            <span>
              <span className="text-light-900 dark:text-dark-900">
                Corrected age:
              </span>{" "}
              <span className="font-medium text-light-1000 dark:text-dark-1000">
                {formatAge(age.corrected)}
              </span>{" "}
              <span className="text-xs text-amber-700 dark:text-amber-300">
                ({age.weeksPremature} wk preterm)
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
