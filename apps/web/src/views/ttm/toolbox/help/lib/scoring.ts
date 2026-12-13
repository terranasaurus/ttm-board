/**
 * HELP strand scoring, ported line for line from the "HELP_Scoring_Engine"
 * script embedded in the HELP Strands 0-3 fillable booklet, so the portal
 * gives the same profile values as the PDF.
 */
import type {
  HelpCredit,
  HelpMark,
  HelpResponses,
  HelpResult,
  HelpRow,
  HelpStrand,
  StrandResult,
} from "./types";
import { HELP_DOMAINS } from "./data";

export const ALL_STRANDS: HelpStrand[] = HELP_DOMAINS.flatMap((d) => d.strands);

export function markKey(strand: HelpStrand, row: HelpRow): string {
  return `${strand.key}:${row.id}`;
}

const DAYS_PER_MONTH = 30.4375;

function parseISO(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Child's age in months for comparing against strand ages: chronological age
 * from DOB to assessment date, less prematurity (months) while under 24 months.
 */
export function childAgeMonths(
  dobISO: string,
  assessmentISO: string,
  prematurityMonths: number,
): number | null {
  const dob = parseISO(dobISO);
  const asof = parseISO(assessmentISO);
  if (!dob || !asof || asof < dob) return null;
  let ca =
    (asof.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24 * DAYS_PER_MONTH);
  if (ca < 24 && prematurityMonths > 0)
    ca = Math.max(0, ca - prematurityMonths);
  return ca;
}

function fmt(n: number): string {
  return (Math.round(n * 10) / 10).toString();
}

interface Assessed {
  idx: number;
  v: HelpCredit;
  lo: number;
  hi: number;
  openEnd: boolean;
}

/** Combine left/right credits for strand 1-3 the way the booklet does. */
function bilateralCredit(m: HelpMark): {
  v: HelpCredit | null;
  mismatch: boolean;
} {
  const vL = m.left;
  const vR = m.right;
  if (!vL && !vR) return { v: null, mismatch: false };
  if (vL === "N/A" && vR === "N/A") return { v: "N/A", mismatch: false };
  const mismatch =
    (vL === "+" && (vR === "-" || vR === "A")) ||
    (vR === "+" && (vL === "-" || vL === "A"));
  let v: HelpCredit;
  if (vL === "A" || vR === "A") v = "A";
  else if (vL === "+" || vR === "+") v = "+";
  else if (vL === "+/-" || vR === "+/-") v = "+/-";
  else v = "-";
  return { v, mismatch };
}

function isA(v: HelpCredit): boolean {
  return v === "A" || v === "A+" || v === "A-";
}

export function scoreStrand(
  strand: HelpStrand,
  responses: HelpResponses,
  ageMonths: number | null,
): StrandResult {
  const rows = strand.rows.filter((r) => !r.header);
  const res: StrandResult = {
    key: strand.key,
    dal: "",
    entered: 0,
    scorable: rows.length,
    plus: 0,
    emerging: 0,
    minus: 0,
    atypical: 0,
    na: 0,
    support: 0,
    flagged: false,
  };

  const assessed: Assessed[] = [];
  let aCount = 0;
  let hasA = false;

  for (const [i, row] of rows.entries()) {
    const mark = responses[markKey(strand, row)];
    if (!mark) continue;
    let v: HelpCredit | null;
    if (strand.bilateral) {
      const b = bilateralCredit(mark);
      v = b.v;
      if (b.mismatch) hasA = true;
    } else {
      v = mark.credit ?? null;
    }
    if (mark.support && v) res.support += 1;
    if (!v) continue;
    res.entered += 1;
    if (v === "N/A") {
      res.na += 1;
      continue;
    }
    if (v === "+") res.plus += 1;
    else if (v === "+/-") res.emerging += 1;
    else if (v === "-") res.minus += 1;
    if (isA(v)) {
      res.atypical += 1;
      aCount += 1;
      hasA = true;
    }
    // Rule 4: a starred (always assess) skill missing or atypical flags A.
    if (row.alwaysAssess && (v === "-" || v === "A")) hasA = true;
    assessed.push({
      idx: i,
      v,
      lo: row.lo ?? 0,
      hi: row.hi ?? 0,
      openEnd: !!row.openEnd,
    });
  }

  res.flagged = hasA;
  if (strand.sensory) return res; // reported as counts only
  if (res.entered === 0) return res;
  if (assessed.length === 0) {
    res.dal = "N/A";
    return res;
  }
  // Profile key: only "A" if every skill assessed in the strand was atypical.
  if (aCount === assessed.length) {
    res.dal = "A";
    return res;
  }
  if (strand.noDal) {
    res.dal = hasA ? "A (No DAL)" : "No DAL";
    return res;
  }

  // Rule 1: the ceiling is two consecutive "-" after any "+".
  let seenPlus = false;
  let consecMinus = 0;
  let limit = assessed.length;
  for (let j = 0; j < assessed.length; j++) {
    const cr = assessed[j]?.v;
    if (cr === "+") {
      seenPlus = true;
      consecMinus = 0;
    } else if (cr === "-") {
      if (seenPlus) {
        consecMinus += 1;
        if (consecMinus >= 2) {
          limit = j - 1;
          break;
        }
      }
    } else {
      consecMinus = 0;
    }
  }

  // Highest "+" before the ceiling, preferring one backed by two "+" in a row.
  let bestPlus = -1;
  let bestConsec = -1;
  let run = 0;
  for (let k = 0; k < limit; k++) {
    if (assessed[k]?.v === "+") {
      run += 1;
      bestPlus = k;
      if (run >= 2) bestConsec = k;
    } else {
      run = 0;
    }
  }
  const chosen = bestConsec !== -1 ? bestConsec : bestPlus;
  const first = assessed[0];
  const S = assessed[chosen];
  if (!S || !first) {
    const r0 = first && first.lo > 0 ? `<${fmt(first.lo)} mo.` : "0 mo.";
    res.dal = hasA ? `${r0} A` : r0;
    return res;
  }

  const next = assessed[chosen + 1] ?? null;
  const isLastInStrand = S.idx >= rows.length - 1;
  let nextStrandHi: number | null = null;
  if (next) nextStrandHi = next.hi;
  else if (!isLastInStrand) nextStrandHi = rows[S.idx + 1]?.hi ?? null;

  // Rule 10: cap the upper age at the next unaccomplished skill's upper age.
  let capHi = S.hi;
  if (next && next.v !== "+" && capHi > next.hi)
    capHi = Math.max(S.lo, next.hi);

  let dal = "";
  const ca = ageMonths;
  if (ca != null) {
    const ok = hasA ? `${fmt(Math.round(ca))} mo. A` : "OK";
    if (ca >= S.lo && ca <= capHi)
      dal = ok; // Rule 8: age within the credited range
    else if (nextStrandHi != null && ca > capHi && ca < nextStrandHi)
      dal = ok; // Rule 2: age gap
    else if (isLastInStrand && ca >= S.lo && (S.openEnd || ca <= S.hi + 3)) {
      dal = hasA ? `${fmt(S.lo)}-${fmt(capHi)} mo. A` : "OK"; // Rule 7: aging out
    } else if (ca < S.lo) {
      dal = `${fmt(S.lo)} mo.${hasA ? " A" : ""}`; // Rule 9: younger than the skill
    }
  }
  if (dal === "") {
    if (S.openEnd) dal = `${fmt(S.lo)}+ mo.`;
    else if (S.lo === capHi) dal = `${fmt(S.lo)} mo.`;
    else dal = `${fmt(S.lo)}-${fmt(capHi)} mo.`;
    if (hasA) dal += " A";
  }
  res.dal = dal;
  return res;
}

export function scoreHelp(
  responses: HelpResponses,
  ageMonths: number | null,
): HelpResult {
  const strands: Record<string, StrandResult> = {};
  let entered = 0;
  let support = 0;
  for (const s of ALL_STRANDS) {
    const r = scoreStrand(s, responses, ageMonths);
    strands[s.key] = r;
    entered += r.entered;
    support += r.support;
  }
  // Strand 0.0: count of A+ (hyper) and A- (hypo) responses.
  const sensory = ALL_STRANDS.find((s) => s.sensory);
  let any = false;
  let hyper = 0;
  let hypo = 0;
  if (sensory) {
    for (const row of sensory.rows) {
      const c = responses[markKey(sensory, row)]?.credit;
      if (!c) continue;
      any = true;
      if (c === "A+") hyper += 1;
      if (c === "A-") hypo += 1;
    }
  }
  return {
    strands,
    hypersensitive: any ? String(hyper) : "",
    hyposensitive: any ? String(hypo) : "",
    entered,
    support,
  };
}
