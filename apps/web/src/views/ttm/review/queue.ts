// TTM addition: Card review. Pure helpers for stepping through a board one
// card at a time: review order, filters, and the smallest set of changes that
// turns a card into what the reviewer decided. Tested in queue.test.ts.

export interface ReviewCard {
  publicId: string;
  title: string;
  description: string;
  dueDate: Date | null;
  listPublicId: string;
  index: number;
  labelIds: string[];
  memberIds: string[];
}

export interface ReviewList {
  publicId: string;
  name: string;
}

/** What the reviewer wants the card to look like. */
export interface ReviewDraft {
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD, or "" for none
  listPublicId: string;
  labelIds: string[];
  memberIds: string[];
}

export interface ReviewFilters {
  /** A list publicId, OPEN_LISTS (everything not done) or ALL_LISTS. */
  list: string;
  /** A member publicId, ANYONE or UNASSIGNED. */
  member: string;
  /** A label publicId or ANY_LABEL. */
  label: string;
  /** Hide cards already reviewed in this pass. */
  todoOnly: boolean;
}

export const OPEN_LISTS = "__open";
export const ALL_LISTS = "__all";
export const ANYONE = "__anyone";
export const UNASSIGNED = "__unassigned";
export const ANY_LABEL = "__any";

/** Lists whose cards count as finished; skipped by default. */
export function isDoneList(name: string): boolean {
  return /^(done|complete|completed|archive|archived)$/i.test(name.trim());
}

/** Board order (Decide, Doing, Next…), board position within a list, done lists last. */
export function reviewOrder(
  lists: ReviewList[],
  cards: ReviewCard[],
): ReviewCard[] {
  const pos = new Map(
    lists.map((l, i) => [l.publicId, isDoneList(l.name) ? 1000 + i : i]),
  );
  return [...cards].sort(
    (a, b) =>
      (pos.get(a.listPublicId) ?? 999) - (pos.get(b.listPublicId) ?? 999) ||
      a.index - b.index,
  );
}

/** Whether a card matches the filters, ignoring "reviewed" state. */
export function inScope(
  card: ReviewCard,
  f: Omit<ReviewFilters, "todoOnly">,
  lists: ReviewList[],
): boolean {
  const listName =
    lists.find((l) => l.publicId === card.listPublicId)?.name ?? "";
  const listOk =
    f.list === ALL_LISTS ||
    (f.list === OPEN_LISTS
      ? !isDoneList(listName)
      : card.listPublicId === f.list);
  const memberOk =
    f.member === ANYONE ||
    (f.member === UNASSIGNED
      ? card.memberIds.length === 0
      : card.memberIds.includes(f.member));
  const labelOk = f.label === ANY_LABEL || card.labelIds.includes(f.label);
  return listOk && memberOk && labelOk;
}

/**
 * The cards to step through. The card on screen always stays in the queue,
 * so reviewing or moving it doesn't yank it away mid-decision.
 */
export function buildQueue(
  ordered: ReviewCard[],
  f: ReviewFilters,
  lists: ReviewList[],
  reviewed: Record<string, string>,
  currentId: string | null,
): ReviewCard[] {
  return ordered.filter(
    (c) =>
      c.publicId === currentId ||
      (inScope(c, f, lists) && (!f.todoOnly || !reviewed[c.publicId])),
  );
}

/** YYYY-MM-DD for a date input, in local time. */
export function toDateInput(d: Date | null): string {
  if (!d) return "";
  const x = new Date(d);
  if (Number.isNaN(x.getTime())) return "";
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const day = String(x.getDate()).padStart(2, "0");
  return `${x.getFullYear()}-${m}-${day}`;
}

/** A date input's value as a Date at local noon (so no timezone shifts the day). */
export function fromDateInput(v: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null;
}

export function draftFromCard(c: ReviewCard): ReviewDraft {
  return {
    title: c.title,
    description: c.description,
    dueDate: toDateInput(c.dueDate),
    listPublicId: c.listPublicId,
    labelIds: [...c.labelIds],
    memberIds: [...c.memberIds],
  };
}

export interface ChangePlan {
  /** Fields for card.update; null when none changed. */
  update: {
    title?: string;
    description?: string;
    dueDate?: Date | null;
    listPublicId?: string;
    index?: number;
  } | null;
  /** Labels / members to toggle (Kan's add-or-remove mutations). */
  toggleLabels: string[];
  toggleMembers: string[];
}

const symDiff = (a: string[], b: string[]) => [
  ...b.filter((x) => !a.includes(x)),
  ...a.filter((x) => !b.includes(x)),
];

export function planChanges(card: ReviewCard, d: ReviewDraft): ChangePlan {
  const update: NonNullable<ChangePlan["update"]> = {};
  const title = d.title.replace(/\s+/g, " ").trim();
  if (title && title !== card.title) update.title = title;
  if (d.description !== card.description) update.description = d.description;
  if (d.dueDate !== toDateInput(card.dueDate))
    update.dueDate = fromDateInput(d.dueDate);
  if (d.listPublicId !== card.listPublicId) {
    update.listPublicId = d.listPublicId;
    update.index = 0; // top of the new list
  }
  return {
    update: Object.keys(update).length ? update : null,
    toggleLabels: symDiff(card.labelIds, d.labelIds),
    toggleMembers: symDiff(card.memberIds, d.memberIds),
  };
}

export function isEmptyPlan(p: ChangePlan): boolean {
  return !p.update && !p.toggleLabels.length && !p.toggleMembers.length;
}

/** Labels that read as a priority (P0, P1, P2…), sorted. */
export function priorityLabelIds<T extends { publicId: string; name: string }>(
  labels: T[],
): T[] {
  return labels
    .filter((l) => /^P\d$/i.test(l.name.trim()))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Where to go after a card is reviewed: the next card still to do (wrapping
 * around) when hiding reviewed cards, otherwise simply the next card.
 */
export function nextAfterReview(
  queue: ReviewCard[],
  index: number,
  reviewed: Record<string, string>,
  todoOnly: boolean,
): ReviewCard | null {
  if (!todoOnly) return queue[index + 1] ?? null;
  const rest = [...queue.slice(index + 1), ...queue.slice(0, index)];
  return rest.find((c) => !reviewed[c.publicId]) ?? null;
}
