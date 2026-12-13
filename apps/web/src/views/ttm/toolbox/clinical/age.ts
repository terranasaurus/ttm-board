/**
 * Shared age math for the clinical calculators (HINE, HELP, …).
 *
 * Works from ISO date strings (yyyy-mm-dd) using calendar-accurate
 * year/month/day differencing, and applies preterm correction by
 * subtracting weeks of prematurity from the chronological age.
 *
 * No identifiers are persisted by these utilities — dates are only used
 * to compute age and to stamp the exported PDF.
 */

export interface AgeBreakdown {
  years: number;
  months: number;
  days: number;
  /** Decimal months (months + days/30.4375) — used for milestone banding. */
  totalMonths: number;
}

export interface ClinicalAge {
  chronological: AgeBreakdown;
  corrected: AgeBreakdown;
  isPreterm: boolean;
  weeksPremature: number;
  ready: boolean;
}

const AVG_DAYS_PER_MONTH = 30.4375;

function parseISO(iso: string): Date | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : d;
  }
  const [, y, mo, d] = m;
  const dt = new Date(Number(y), Number(mo) - 1, Number(d));
  return isNaN(dt.getTime()) ? null : dt;
}

/** Calendar-accurate Y/M/D difference between two dates (to >= from). */
function diffYMD(from: Date, to: Date): AgeBreakdown {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();

  if (days < 0) {
    // Borrow days from the previous month of `to`.
    const prevMonth = new Date(to.getFullYear(), to.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }
  const totalMonths = years * 12 + months + days / AVG_DAYS_PER_MONTH;
  return { years, months, days, totalMonths: Math.max(0, totalMonths) };
}

function shiftDays(d: Date, deltaDays: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + deltaDays);
  return out;
}

const EMPTY: AgeBreakdown = { years: 0, months: 0, days: 0, totalMonths: 0 };

export function computeAge(
  dobISO: string,
  assessmentISO: string,
  gestationalAgeWeeks: number,
): ClinicalAge {
  const dob = parseISO(dobISO);
  const asof = parseISO(assessmentISO);
  if (!dob || !asof || asof < dob) {
    return {
      chronological: EMPTY,
      corrected: EMPTY,
      isPreterm: false,
      weeksPremature: 0,
      ready: false,
    };
  }

  const chronological = diffYMD(dob, asof);
  const ga = gestationalAgeWeeks > 0 ? gestationalAgeWeeks : 40;
  const isPreterm = ga > 0 && ga < 37;
  const weeksPremature = isPreterm ? 40 - ga : 0;

  let corrected = chronological;
  if (isPreterm) {
    const correctedDob = shiftDays(dob, weeksPremature * 7);
    corrected = asof >= correctedDob ? diffYMD(correctedDob, asof) : EMPTY;
  }

  return { chronological, corrected, isPreterm, weeksPremature, ready: true };
}

export function formatAge(a: AgeBreakdown): string {
  if (a.years <= 0 && a.months <= 0 && a.days <= 0) return "0mo 0d";
  return `${a.years > 0 ? `${a.years}y ` : ""}${a.months}mo ${a.days}d`;
}

/** Decimal months, rounded to one place, for display next to milestone bands. */
export function formatMonths(a: AgeBreakdown): string {
  return `${a.totalMonths.toFixed(1)} mo`;
}
