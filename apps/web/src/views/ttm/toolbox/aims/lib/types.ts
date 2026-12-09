export type Subscale = "prone" | "supine" | "sit" | "stand";

export type ItemStatus = "observed" | "not_observed" | "unset";

export interface AimsItem {
  id: string;
  subscale: Subscale;
  index: number;
  name: string;
  descriptors: string[];
  prompt?: string;
  note?: string;
}

export type Observations = Record<string, ItemStatus>;

export interface DemographicsInput {
  dobYear: number;
  dobMonth: number;
  dobDay: number;
  assessmentYear: number;
  assessmentMonth: number;
  assessmentDay: number;
  gestationalAgeWeeks: number;
  sex?: "male" | "female" | "unspecified";
  examiner?: string;
  placeOfAssessment?: string;
}

export interface AgeBreakdown {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
}

export interface AgeResult {
  chronological: AgeBreakdown;
  corrected: AgeBreakdown;
  isPreterm: boolean;
  daysPremature: number;
}

export interface SubscaleScore {
  subscale: Subscale;
  previousCredited: number;
  windowCredited: number;
  windowSize: number;
  leastMatureIndex: number | null;
  mostMatureIndex: number | null;
  subscaleScore: number;
  subscaleMax: number;
  unresolvedInWindow: number[];
}

export interface PercentileResult {
  percentile: number | null;
  band:
    | "<5th"
    | "5th–10th"
    | "10th–25th"
    | "25th–50th"
    | "50th–75th"
    | "75th–90th"
    | ">90th"
    | "out-of-range";
  ceiling: boolean;
  cutoffFlag: "below_cutoff_<=4mo" | "below_cutoff_>=8mo" | null;
  ageBin: number | null;
}

export interface AimsScoreResult {
  subscales: SubscaleScore[];
  totalScore: number;
  totalMax: 58;
  percentile: PercentileResult;
  unresolvedInWindowTotal: number;
}
