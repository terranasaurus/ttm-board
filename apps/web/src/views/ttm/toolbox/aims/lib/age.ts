import type { AgeBreakdown, AgeResult, DemographicsInput } from "./types";

function normalize(years: number, months: number, days: number): AgeBreakdown {
  // Manual convention: 12 months/year, 30 days/month. Loop in case a borrow spans
  // multiple months (e.g. preterm correction subtracting weeks of prematurity).
  while (days < 0) {
    days += 30;
    months -= 1;
  }
  while (months < 0) {
    months += 12;
    years -= 1;
  }
  while (days >= 30) {
    days -= 30;
    months += 1;
  }
  while (months >= 12) {
    months -= 12;
    years += 1;
  }
  const totalMonths = years * 12 + months + days / 30;
  return { years, months, days, totalMonths };
}

export function chronologicalAge(input: DemographicsInput): AgeBreakdown {
  const days = input.assessmentDay - input.dobDay;
  const months = input.assessmentMonth - input.dobMonth;
  const years = input.assessmentYear - input.dobYear;
  return normalize(years, months, days);
}

export function correctedAge(input: DemographicsInput): {
  age: AgeBreakdown;
  isPreterm: boolean;
  daysPremature: number;
} {
  const chrono = chronologicalAge(input);
  const isPreterm =
    input.gestationalAgeWeeks < 37 && input.gestationalAgeWeeks > 0;
  const daysPremature = isPreterm ? (40 - input.gestationalAgeWeeks) * 7 : 0;

  if (!isPreterm) {
    return { age: chrono, isPreterm: false, daysPremature: 0 };
  }
  const adjustedDays = chrono.days - daysPremature;
  const normalized = normalize(chrono.years, chrono.months, adjustedDays);
  return { age: normalized, isPreterm: true, daysPremature };
}

export function ageResult(input: DemographicsInput): AgeResult {
  const chronological = chronologicalAge(input);
  const { age: corrected, isPreterm, daysPremature } = correctedAge(input);
  return { chronological, corrected, isPreterm, daysPremature };
}

export function formatAge(a: AgeBreakdown): string {
  return `${a.years > 0 ? `${a.years}y ` : ""}${a.months}mo ${a.days}d`;
}

export function ageBin(totalMonths: number): number {
  return Math.max(0, Math.min(18, Math.floor(totalMonths)));
}
