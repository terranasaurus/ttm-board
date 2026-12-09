// TTM addition: Card review (/review). Admins step through a board one card
// at a time and decide: keep it, edit it, move it, reassign it, set priority
// or a due date, mark it done, or delete it. Modelled on MilestonesHEP's
// content review: arrow keys move, and where you are plus which cards you've
// reviewed this pass are remembered in this browser.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { twMerge } from "tailwind-merge";

import { authClient } from "@kan/auth/client";

import type { ReviewCard, ReviewDraft, ReviewList } from "./queue";
import Editor from "~/components/Editor";
import { PageHead } from "~/components/PageHead";
import { usePopup } from "~/providers/popup";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";
import { Card, inputClass, PageShell } from "../ui";
import {
  ALL_LISTS,
  ANY_LABEL,
  ANYONE,
  buildQueue,
  draftFromCard,
  inScope,
  isDoneList,
  isEmptyPlan,
  nextAfterReview,
  OPEN_LISTS,
  planChanges,
  priorityLabelIds,
  reviewOrder,
  UNASSIGNED,
} from "./queue";

interface Activity {
  publicId: string;
  type: string;
  createdAt: Date;
  user: { name: string | null; email: string } | null;
  comment: { comment: string; deletedAt: Date | null } | null;
  label: { name: string } | null;
  member: { user: { name: string | null; email: string } | null } | null;
  toList: { name: string } | null;
  toTitle: string | null;
}

const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, v: string) {
    try {
      localStorage.setItem(key, v);
    } catch {
      /* private window: just isn't remembered */
    }
  },
};

const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.every((x) => b.includes(x));

const sameDraft = (a: ReviewDraft, b: ReviewDraft) =>
  a.title.trim() === b.title.trim() &&
  a.description === b.description &&
  a.dueDate === b.dueDate &&
  a.listPublicId === b.listPublicId &&
  sameSet(a.labelIds, b.labelIds) &&
  sameSet(a.memberIds, b.memberIds);

function ago(d: Date | string): string {
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  return new Date(d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function describeActivity(a: Activity): string {
  const memberName = a.member?.user?.name ?? a.member?.user?.email ?? "someone";
  switch (a.type) {
    case "card.created":
      return "created the card";
    case "card.updated.title":
      return a.toTitle ? `renamed it to “${a.toTitle}”` : "renamed it";
    case "card.updated.description":
      return "edited the description";
    case "card.updated.list":
      return a.toList ? `moved it to ${a.toList.name}` : "moved it";
    case "card.updated.label.added":
      return `added ${a.label?.name ?? "a label"}`;
    case "card.updated.label.removed":
      return `removed ${a.label?.name ?? "a label"}`;
    case "card.updated.member.added":
      return `assigned ${memberName}`;
    case "card.updated.member.removed":
      return `unassigned ${memberName}`;
    case "card.updated.comment.added":
      return "commented";
    default:
      return a.type.replace(/^card\.(updated\.)?/, "").replace(/\./g, " ");
  }
}

function Pill({
  on,
  onClick,
  children,
  dot,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  dot?: string | null;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={twMerge(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition",
        on
          ? "border-ttm-green bg-ttm-green text-white dark:border-ttm-orange dark:bg-ttm-orange"
          : "border-light-600 text-light-950 hover:bg-light-200 dark:border-dark-600 dark:text-dark-950 dark:hover:bg-dark-200",
      )}
    >
      {dot !== undefined && (
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: dot ?? "#b3b3b3" }}
        />
      )}
      {children}
    </button>
  );
}

const btn =
  "rounded-md px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
const btnPrimary = `${btn} bg-ttm-orange text-white hover:opacity-90`;
const btnSecondary = `${btn} border border-light-600 text-light-1000 hover:bg-light-200 dark:border-dark-600 dark:text-dark-1000 dark:hover:bg-dark-200`;
const btnGhost = `${btn} text-light-950 hover:bg-light-200 dark:text-dark-950 dark:hover:bg-dark-200`;
const sectionLabel =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-light-900 dark:text-dark-900";

export default function CardReviewView() {
  const { workspace } = useWorkspace();
  const { data: session } = authClient.useSession();
  const { showPopup } = usePopup();
  const utils = api.useUtils();
  const isAdmin = workspace.role === "admin";

  // Remembered per person and workspace, in this browser.
  const keyBase = `ttm-review:${session?.user.id ?? "anon"}:${workspace.publicId}`;
  const [boardId, setBoardId] = useState<string | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [reviewed, setReviewed] = useState<Record<string, string>>({});
  const [listFilter, setListFilter] = useState(OPEN_LISTS);
  const [memberFilter, setMemberFilter] = useState(ANYONE);
  const [labelFilter, setLabelFilter] = useState(ANY_LABEL);
  const [todoOnly, setTodoOnly] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!workspace.publicId || !session) return;
    try {
      setReviewed(
        JSON.parse(store.get(`${keyBase}:reviewed`) ?? "{}") as Record<
          string,
          string
        >,
      );
    } catch {
      setReviewed({});
    }
    setBoardId(store.get(`${keyBase}:board`));
    setCurrentId(store.get(`${keyBase}:pos`));
    setDrafts({});
  }, [keyBase, workspace.publicId, session]);

  const { data: boards, isLoading: boardsLoading } = api.board.all.useQuery(
    { workspacePublicId: workspace.publicId },
    { enabled: !!workspace.publicId && isAdmin },
  );
  const activeBoardId =
    boards?.find((b) => b.publicId === boardId)?.publicId ??
    boards?.[0]?.publicId ??
    null;
  const { data: board, isLoading: boardLoading } = api.board.byId.useQuery(
    { boardPublicId: activeBoardId ?? "" },
    { enabled: !!activeBoardId && isAdmin },
  );

  const lists: ReviewList[] = useMemo(
    () =>
      (board?.lists ?? []).map((l) => ({ publicId: l.publicId, name: l.name })),
    [board],
  );
  const cards: ReviewCard[] = useMemo(
    () =>
      (board?.lists ?? []).flatMap((l) =>
        l.cards.map((c) => ({
          publicId: c.publicId,
          title: c.title,
          description: c.description ?? "",
          dueDate: c.dueDate ? new Date(c.dueDate) : null,
          listPublicId: l.publicId,
          index: c.index,
          labelIds: c.labels.map((x) => x.publicId),
          memberIds: c.members.map((m) => m.publicId),
        })),
      ),
    [board],
  );
  const ordered = useMemo(() => reviewOrder(lists, cards), [lists, cards]);
  const refs = useMemo(
    () =>
      new Map(
        (board?.lists ?? []).flatMap((l) =>
          l.cards.map((c) => [
            c.publicId,
            c.cardNumber != null
              ? `${board?.workspace.cardPrefix ?? ""}-${c.cardNumber}`
              : "",
          ]),
        ),
      ),
    [board],
  );
  const filters = {
    list: listFilter,
    member: memberFilter,
    label: labelFilter,
    todoOnly,
  };
  const queue = useMemo(
    () => buildQueue(ordered, filters, lists, reviewed, currentId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      ordered,
      listFilter,
      memberFilter,
      labelFilter,
      todoOnly,
      lists,
      reviewed,
      currentId,
    ],
  );
  const index = Math.max(
    0,
    queue.findIndex((c) => c.publicId === currentId),
  );
  const card = queue[index] ?? null;
  const original = useMemo(() => (card ? draftFromCard(card) : null), [card]);
  const draft = card ? (drafts[card.publicId] ?? original) : null;
  const dirty = Boolean(draft && original && !sameDraft(draft, original));

  const scoped = ordered.filter((c) => inScope(c, filters, lists));
  const reviewedCount = scoped.filter((c) => reviewed[c.publicId]).length;

  useEffect(() => {
    if (card && card.publicId !== currentId) setCurrentId(card.publicId);
  }, [card, currentId]);
  useEffect(() => {
    if (currentId && session) store.set(`${keyBase}:pos`, currentId);
    setConfirmDelete(false);
  }, [currentId, keyBase, session]);

  const { data: activity, isLoading: activityLoading } =
    api.card.getActivities.useQuery(
      { cardPublicId: card?.publicId ?? "", order: "newest", limit: 25 },
      { enabled: !!card && isAdmin },
    );

  const update = api.card.update.useMutation();
  const toggleLabel = api.card.addOrRemoveLabel.useMutation();
  const toggleMember = api.card.addOrRemoveMember.useMutation();
  const deleteCard = api.card.delete.useMutation();

  const members = useMemo(
    () =>
      (board?.workspace.members ?? []).map((m) => ({
        publicId: m.publicId,
        name: m.user?.name ?? m.email,
      })),
    [board],
  );
  const editorMembers = useMemo(
    () =>
      (board?.workspace.members ?? [])
        .filter((m) => m.email)
        .map((m) => ({
          publicId: m.publicId,
          email: m.email,
          user: m.user
            ? {
                id: m.user.id,
                name: m.user.name ?? null,
                image: m.user.image ?? null,
              }
            : null,
        })),
    [board],
  );
  const labels = board?.labels ?? [];
  const priorities = priorityLabelIds(labels);
  const otherLabels = labels.filter(
    (l) => !priorities.some((p) => p.publicId === l.publicId),
  );
  const doneList = lists.find((l) => isDoneList(l.name)) ?? null;
  const listName = (id: string) =>
    lists.find((l) => l.publicId === id)?.name ?? "";

  const markReviewed = useCallback(
    (id: string) => {
      setReviewed((r) => {
        const next = { ...r, [id]: new Date().toISOString() };
        store.set(`${keyBase}:reviewed`, JSON.stringify(next));
        return next;
      });
    },
    [keyBase],
  );

  const setDraft = (patch: Partial<ReviewDraft>) => {
    if (!card || !draft) return;
    setSavedAt(null);
    setDrafts((d) => ({ ...d, [card.publicId]: { ...draft, ...patch } }));
  };

  const clearDraft = (id: string) =>
    setDrafts((d) => {
      const next = { ...d };
      delete next[id];
      return next;
    });

  /** Save the card on screen if anything changed. Returns false if saving failed. */
  const save = useCallback(
    async (override?: Partial<ReviewDraft>): Promise<boolean> => {
      if (!card || !draft) return true;
      const plan = planChanges(card, { ...draft, ...override });
      if (isEmptyPlan(plan)) return true;
      try {
        if (plan.update)
          await update.mutateAsync({
            cardPublicId: card.publicId,
            ...plan.update,
          });
        for (const id of plan.toggleLabels)
          await toggleLabel.mutateAsync({
            cardPublicId: card.publicId,
            labelPublicId: id,
          });
        for (const id of plan.toggleMembers)
          await toggleMember.mutateAsync({
            cardPublicId: card.publicId,
            workspaceMemberPublicId: id,
          });
        clearDraft(card.publicId);
        setSavedAt(card.publicId);
        return true;
      } catch {
        showPopup({
          header: "Card not saved",
          message:
            "Some changes may not have gone through. Check the card and try again.",
          icon: "error",
        });
        return false;
      } finally {
        await utils.board.byId.invalidate({
          boardPublicId: activeBoardId ?? "",
        });
        await utils.card.getActivities.invalidate({
          cardPublicId: card.publicId,
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [card, draft, activeBoardId],
  );

  const go = useCallback(
    async (
      delta: number,
      opts?: { review?: boolean; override?: Partial<ReviewDraft> },
    ) => {
      if (!card || busy) return;
      setBusy(true);
      const ok = await save(opts?.override);
      setBusy(false);
      if (!ok) return;
      let target: ReviewCard | null;
      if (opts?.review) {
        markReviewed(card.publicId);
        target = nextAfterReview(queue, index, reviewed, todoOnly);
        if (!target && todoOnly) {
          setCurrentId(null); // that was the last one
          return;
        }
      } else {
        target =
          queue[Math.min(queue.length - 1, Math.max(0, index + delta))] ?? null;
      }
      if (target) setCurrentId(target.publicId);
    },
    [card, busy, save, markReviewed, queue, index, reviewed, todoOnly],
  );

  const remove = async () => {
    if (!card || busy) return;
    setBusy(true);
    const next = queue[index + 1] ?? queue[index - 1] ?? null;
    try {
      await deleteCard.mutateAsync({ cardPublicId: card.publicId });
      markReviewed(card.publicId);
      clearDraft(card.publicId);
      setCurrentId(next?.publicId ?? null);
      await utils.board.byId.invalidate({ boardPublicId: activeBoardId ?? "" });
    } catch {
      showPopup({
        header: "Card not deleted",
        message: "Please try again.",
        icon: "error",
      });
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  // Keys: ← → move (saving edits), K keep & next, ⌘/Ctrl+Enter save & next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        void go(1, { review: true });
        return;
      }
      const el = e.target as HTMLElement | null;
      const typing =
        el &&
        (el.tagName === "TEXTAREA" ||
          el.tagName === "INPUT" ||
          el.tagName === "SELECT" ||
          el.isContentEditable);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") void go(1);
      else if (e.key === "ArrowLeft") void go(-1);
      else if (e.key === "k" || e.key === "K") void go(1, { review: true });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [dirty]);

  if (!isAdmin) {
    return (
      <>
        <PageHead title="Card review | TTM Portal" />
        <PageShell title="Card review">
          <Card>
            <p className="text-sm text-light-900 dark:text-dark-900">
              Card review is for workspace admins. Ask an admin of{" "}
              {workspace.name} if you need it.
            </p>
          </Card>
        </PageShell>
      </>
    );
  }

  const nav = (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={btnSecondary}
        disabled={index === 0 || busy}
        onClick={() => void go(-1)}
      >
        ← Prev
      </button>
      <span className="min-w-[5rem] text-center text-sm font-semibold tabular-nums text-light-1000 dark:text-dark-1000">
        {queue.length ? index + 1 : 0} / {queue.length}
      </span>
      <button
        type="button"
        className={btnSecondary}
        disabled={index >= queue.length - 1 || busy}
        onClick={() => void go(1)}
      >
        Next →
      </button>
      <span className="ml-auto text-xs text-light-900 dark:text-dark-900">
        {busy
          ? "Saving…"
          : dirty
            ? "Unsaved edits"
            : savedAt === card?.publicId
              ? "Saved ✓"
              : ""}
        <span className="ml-3 hidden text-light-800 dark:text-dark-800 md:inline">
          ← → move (saves edits) · K keep &amp; next · ⌘/Ctrl+Enter save &amp;
          next
        </span>
      </span>
    </div>
  );

  return (
    <>
      <PageHead title="Card review | TTM Portal" />
      <PageShell
        title="Card review"
        subtitle="Every card, one at a time. Keep it, fix it, hand it off, or delete it."
        actions={
          <button
            type="button"
            className={btnGhost}
            onClick={() => {
              if (
                !window.confirm(
                  "Start a new pass? Every card shows as not reviewed again. Nothing on the board changes.",
                )
              )
                return;
              setReviewed({});
              store.set(`${keyBase}:reviewed`, "{}");
            }}
          >
            Start a new pass
          </button>
        }
      >
        {/* Filters */}
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          {(boards ?? []).map((b) => (
            <Pill
              key={b.publicId}
              on={b.publicId === activeBoardId}
              onClick={() => {
                setBoardId(b.publicId);
                store.set(`${keyBase}:board`, b.publicId);
                setCurrentId(null);
                setMemberFilter(ANYONE);
                setLabelFilter(ANY_LABEL);
                setListFilter(OPEN_LISTS);
              }}
            >
              {b.name}
            </Pill>
          ))}
          <select
            className={twMerge(inputClass, "w-auto py-1.5")}
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
            aria-label="List"
          >
            <option value={OPEN_LISTS}>All open lists</option>
            {lists.map((l) => (
              <option key={l.publicId} value={l.publicId}>
                {l.name} (
                {cards.filter((c) => c.listPublicId === l.publicId).length})
              </option>
            ))}
            <option value={ALL_LISTS}>Everything, including done</option>
          </select>
          {members.length > 1 && (
            <select
              className={twMerge(inputClass, "w-auto py-1.5")}
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value)}
              aria-label="Assignee"
            >
              <option value={ANYONE}>Anyone</option>
              <option value={UNASSIGNED}>Unassigned</option>
              {members.map((m) => (
                <option key={m.publicId} value={m.publicId}>
                  {m.name}
                </option>
              ))}
            </select>
          )}
          <select
            className={twMerge(inputClass, "w-auto py-1.5")}
            value={labelFilter}
            onChange={(e) => setLabelFilter(e.target.value)}
            aria-label="Label"
          >
            <option value={ANY_LABEL}>Any label</option>
            {labels.map((l) => (
              <option key={l.publicId} value={l.publicId}>
                {l.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-light-950 dark:text-dark-950">
            <input
              type="checkbox"
              checked={todoOnly}
              onChange={(e) => setTodoOnly(e.target.checked)}
            />
            Not reviewed yet
          </label>
          <span className="ml-auto text-light-900 dark:text-dark-900">
            <strong className="text-light-1000 dark:text-dark-1000">
              {reviewedCount}
            </strong>{" "}
            of {scoped.length} reviewed
          </span>
        </div>
        <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-light-300 dark:bg-dark-300">
          <div
            className="h-full bg-ttm-green transition-all dark:bg-ttm-orange"
            style={{
              width: `${scoped.length ? (reviewedCount / scoped.length) * 100 : 0}%`,
            }}
          />
        </div>

        {boardsLoading || boardLoading ? (
          <p className="text-sm text-light-900 dark:text-dark-900">
            Loading the board…
          </p>
        ) : !card || !draft ? (
          <Card className="py-10 text-center">
            <p className="text-lg font-bold text-light-1000 dark:text-dark-1000">
              Nothing left here 🎉
            </p>
            <p className="mt-1 text-sm text-light-900 dark:text-dark-900">
              Every card in this view has been reviewed. Change the filters,
              pick another board, or start a new pass.
            </p>
          </Card>
        ) : (
          <div className="space-y-4 pb-16">
            {nav}
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              {/* The card */}
              <Card>
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                  {refs.get(card.publicId) && (
                    <span className="font-mono text-light-900 dark:text-dark-900">
                      {refs.get(card.publicId)}
                    </span>
                  )}
                  <span className="rounded-full bg-light-300 px-2 py-0.5 font-semibold text-light-950 dark:bg-dark-300 dark:text-dark-950">
                    in {listName(card.listPublicId)}
                  </span>
                  {reviewed[card.publicId] && (
                    <span className="rounded-full bg-ttm-green/10 px-2 py-0.5 font-semibold text-ttm-green dark:text-dark-1000">
                      Reviewed {ago(reviewed[card.publicId] ?? "")}
                    </span>
                  )}
                  <Link
                    href={`/cards/${card.publicId}`}
                    target="_blank"
                    className="ml-auto font-semibold text-ttm-green hover:underline dark:text-ttm-orange"
                  >
                    Open card ↗
                  </Link>
                </div>

                <label htmlFor="review-title" className="sr-only">
                  Title
                </label>
                <textarea
                  id="review-title"
                  rows={2}
                  maxLength={2000}
                  className={twMerge(
                    inputClass,
                    "resize-none text-lg font-bold leading-snug",
                  )}
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ title: e.target.value.replace(/\n/g, " ") })
                  }
                />

                <span className={twMerge(sectionLabel, "mt-4")}>
                  Description
                </span>
                <div className="min-h-[140px] rounded-md border border-light-600 px-3 py-2 text-sm dark:border-dark-600">
                  <Editor
                    key={card.publicId}
                    content={card.description || null}
                    onChange={(html) => setDraft({ description: html })}
                    workspaceMembers={editorMembers}
                    placeholder="No description"
                  />
                </div>

                {otherLabels.length > 0 && (
                  <>
                    <span className={twMerge(sectionLabel, "mt-4")}>
                      Labels
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {otherLabels.map((l) => {
                        const on = draft.labelIds.includes(l.publicId);
                        return (
                          <Pill
                            key={l.publicId}
                            on={on}
                            dot={l.colourCode}
                            onClick={() =>
                              setDraft({
                                labelIds: on
                                  ? draft.labelIds.filter(
                                      (x) => x !== l.publicId,
                                    )
                                  : [...draft.labelIds, l.publicId],
                              })
                            }
                          >
                            {l.name}
                          </Pill>
                        );
                      })}
                    </div>
                  </>
                )}

                <details className="mt-5" open>
                  <summary className={twMerge(sectionLabel, "cursor-pointer")}>
                    Comments &amp; history
                  </summary>
                  {activityLoading ? (
                    <p className="text-xs text-light-900 dark:text-dark-900">
                      Loading…
                    </p>
                  ) : !activity?.activities.length ? (
                    <p className="text-xs text-light-900 dark:text-dark-900">
                      Nothing yet.
                    </p>
                  ) : (
                    <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                      {(activity.activities as Activity[])
                        .filter((a) => !a.comment?.deletedAt)
                        .map((a) => (
                          <li
                            key={a.publicId}
                            className="text-xs text-light-950 dark:text-dark-950"
                          >
                            <span className="font-semibold">
                              {a.user?.name ?? a.user?.email ?? "Someone"}
                            </span>{" "}
                            {a.comment ? (
                              <>
                                commented:{" "}
                                <span className="text-light-1000 dark:text-dark-1000">
                                  {a.comment.comment
                                    .replace(/<[^>]+>/g, " ")
                                    .replace(/\s+/g, " ")
                                    .trim()}
                                </span>
                              </>
                            ) : (
                              describeActivity(a)
                            )}{" "}
                            <span className="text-light-800 dark:text-dark-800">
                              · {ago(a.createdAt)}
                            </span>
                          </li>
                        ))}
                    </ul>
                  )}
                </details>
              </Card>

              {/* Decisions */}
              <Card>
                <div className="space-y-5">
                  <div>
                    <label htmlFor="review-list" className={sectionLabel}>
                      Status (list)
                    </label>
                    <select
                      id="review-list"
                      className={inputClass}
                      value={draft.listPublicId}
                      onChange={(e) =>
                        setDraft({ listPublicId: e.target.value })
                      }
                    >
                      {lists.map((l) => (
                        <option key={l.publicId} value={l.publicId}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="review-assign" className={sectionLabel}>
                      Assigned to
                    </label>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {draft.memberIds.length === 0 && (
                        <span className="text-sm text-light-800 dark:text-dark-800">
                          Nobody yet
                        </span>
                      )}
                      {draft.memberIds.map((id) => (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 rounded-full bg-ttm-green/10 px-2.5 py-0.5 text-sm font-semibold text-ttm-green dark:text-dark-1000"
                        >
                          {members.find((m) => m.publicId === id)?.name ??
                            "Former member"}
                          <button
                            type="button"
                            aria-label="Unassign"
                            className="ml-0.5 opacity-70 hover:opacity-100"
                            onClick={() =>
                              setDraft({
                                memberIds: draft.memberIds.filter(
                                  (x) => x !== id,
                                ),
                              })
                            }
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <select
                      id="review-assign"
                      className={inputClass}
                      value=""
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v === UNASSIGNED) setDraft({ memberIds: [] });
                        else if (v.startsWith("only:"))
                          setDraft({ memberIds: [v.slice(5)] });
                        else if (v)
                          setDraft({ memberIds: [...draft.memberIds, v] });
                      }}
                    >
                      <option value="">Change assignment…</option>
                      <optgroup label="Hand it to">
                        {members.map((m) => (
                          <option key={m.publicId} value={`only:${m.publicId}`}>
                            {m.name} only
                          </option>
                        ))}
                      </optgroup>
                      {members.some(
                        (m) => !draft.memberIds.includes(m.publicId),
                      ) && (
                        <optgroup label="Add">
                          {members
                            .filter(
                              (m) => !draft.memberIds.includes(m.publicId),
                            )
                            .map((m) => (
                              <option key={m.publicId} value={m.publicId}>
                                + {m.name}
                              </option>
                            ))}
                        </optgroup>
                      )}
                      {draft.memberIds.length > 0 && (
                        <option value={UNASSIGNED}>Unassign everyone</option>
                      )}
                    </select>
                  </div>

                  {priorities.length > 0 && (
                    <div>
                      <span className={sectionLabel}>Priority</span>
                      <div className="flex flex-wrap gap-2">
                        {[...priorities, null].map((p) => {
                          const current = priorities.filter((x) =>
                            draft.labelIds.includes(x.publicId),
                          );
                          const on = p
                            ? current.some((x) => x.publicId === p.publicId)
                            : current.length === 0;
                          return (
                            <Pill
                              key={p?.publicId ?? "none"}
                              on={on}
                              onClick={() => {
                                const rest = draft.labelIds.filter(
                                  (id) =>
                                    !priorities.some((x) => x.publicId === id),
                                );
                                setDraft({
                                  labelIds: p ? [...rest, p.publicId] : rest,
                                });
                              }}
                            >
                              {p ? p.name : "None"}
                            </Pill>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="review-due" className={sectionLabel}>
                      Due date
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="review-due"
                        type="date"
                        className={inputClass}
                        value={draft.dueDate}
                        onChange={(e) => setDraft({ dueDate: e.target.value })}
                      />
                      {draft.dueDate && (
                        <button
                          type="button"
                          className={btnGhost}
                          onClick={() => setDraft({ dueDate: "" })}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-light-500 pt-4 dark:border-dark-400">
                    <button
                      type="button"
                      className={twMerge(btnPrimary, "w-full")}
                      disabled={busy}
                      onClick={() => void go(1, { review: true })}
                    >
                      {dirty ? "Save & next" : "Keep as is & next"}
                    </button>
                    {doneList && card.listPublicId !== doneList.publicId && (
                      <button
                        type="button"
                        className={twMerge(btnSecondary, "w-full")}
                        disabled={busy}
                        onClick={() =>
                          void go(1, {
                            review: true,
                            override: { listPublicId: doneList.publicId },
                          })
                        }
                      >
                        Move to {doneList.name} &amp; next
                      </button>
                    )}
                    {dirty && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className={twMerge(btnSecondary, "flex-1")}
                          disabled={busy}
                          onClick={() => void save()}
                        >
                          Save, stay here
                        </button>
                        <button
                          type="button"
                          className={twMerge(btnGhost, "flex-1")}
                          disabled={busy}
                          onClick={() => clearDraft(card.publicId)}
                        >
                          Undo edits
                        </button>
                      </div>
                    )}
                    {!confirmDelete ? (
                      <button
                        type="button"
                        className={twMerge(
                          btnGhost,
                          "w-full text-red-600 dark:text-red-400",
                        )}
                        disabled={busy}
                        onClick={() => setConfirmDelete(true)}
                      >
                        Delete card…
                      </button>
                    ) : (
                      <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm">
                        <p className="font-semibold text-light-1000 dark:text-dark-1000">
                          Delete “{card.title}”?
                        </p>
                        <p className="mt-0.5 text-xs text-light-900 dark:text-dark-900">
                          It disappears from the board for everyone.
                        </p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            className={twMerge(
                              btn,
                              "flex-1 bg-red-600 text-white hover:bg-red-700",
                            )}
                            disabled={busy}
                            onClick={() => void remove()}
                          >
                            Yes, delete
                          </button>
                          <button
                            type="button"
                            className={twMerge(btnGhost, "flex-1")}
                            onClick={() => setConfirmDelete(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
            {nav}
          </div>
        )}
      </PageShell>
    </>
  );
}
