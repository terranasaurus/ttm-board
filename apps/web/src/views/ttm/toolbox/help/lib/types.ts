/** One skill row in a HELP strand, as printed in the HELP Strands 0-3 booklet. */
export interface HelpRow {
  /** HELP skill ID, e.g. "1.13", "5.52a". Unique within a strand. */
  id: string;
  /** "Age range begins" cell as printed, e.g. "2.5-4", "30+", "↓". */
  age: string;
  /** Low and high age (months) from the booklet's scoring table. */
  lo?: number;
  hi?: number;
  /** "30+" style ranges with no fixed upper age. */
  openEnd?: boolean;
  /** Marked * in the booklet: always assess. */
  alwaysAssess?: boolean;
  /** "↓" rows introduce the lettered skills below them and are not credited. */
  header?: boolean;
  text: string;
}

export interface HelpStrand {
  /** Scoring key, e.g. "1_4A". */
  key: string;
  /** Printed code, e.g. "1-4" ("0.0" for Regulatory/Sensory). */
  code: string;
  name: string;
  /** e.g. "A. Object Permanence". */
  subsection?: string;
  insideHelpPage?: number;
  /** Strand 1-3: credited separately for left and right. */
  bilateral?: boolean;
  /** Strand 0.0: reported as counts of A+ and A- responses, not a DAL. */
  sensory?: boolean;
  /** Strand 6-4 Sleep: no age level is assigned. */
  noDal?: boolean;
  rows: HelpRow[];
}

export interface HelpDomain {
  code: string;
  name: string;
  strands: HelpStrand[];
}

/**
 * Skill Credit Key: + present, +/- emerging, - not observed, N/A not
 * appropriate to assess, A atypical. Strand 0.0 also uses A+ (hypersensitive)
 * and A- (hyposensitive).
 */
export type HelpCredit = "+" | "+/-" | "-" | "N/A" | "A" | "A+" | "A-";

export interface HelpMark {
  credit?: HelpCredit;
  /** Strand 1-3 only. */
  left?: HelpCredit;
  right?: HelpCredit;
  /** Circled credit: family requests support or environmental need. */
  support?: boolean;
}

/** Keyed by `${strand.key}:${row.id}`. */
export type HelpResponses = Record<string, HelpMark>;

export interface StrandResult {
  key: string;
  /** The value the booklet's profile page shows, e.g. "OK", "10-12 mo. A", "N/A". Empty if nothing entered. */
  dal: string;
  entered: number;
  scorable: number;
  plus: number;
  emerging: number;
  minus: number;
  atypical: number;
  na: number;
  support: number;
  /** Any A credit, an L/R mismatch, or a starred skill not achieved. */
  flagged: boolean;
}

export interface HelpResult {
  strands: Record<string, StrandResult>;
  /** Strand 0.0 counts (empty string if nothing entered there). */
  hypersensitive: string;
  hyposensitive: string;
  entered: number;
  support: number;
}
