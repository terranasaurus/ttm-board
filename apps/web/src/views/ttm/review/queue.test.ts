import { describe, expect, it } from "vitest";

import type { ReviewCard, ReviewFilters } from "./queue";
import {
  ALL_LISTS,
  ANY_LABEL,
  ANYONE,
  buildQueue,
  draftFromCard,
  fromDateInput,
  isEmptyPlan,
  nextAfterReview,
  OPEN_LISTS,
  planChanges,
  priorityLabelIds,
  reviewOrder,
  toDateInput,
  UNASSIGNED,
} from "./queue";

const lists = [
  { publicId: "l_done", name: "Done" },
  { publicId: "l_decide", name: "Decide" },
  { publicId: "l_next", name: "Next" },
];

const card = (over: Partial<ReviewCard>): ReviewCard => ({
  publicId: Math.random().toString(36).slice(2),
  title: "Call the insurer",
  description: "<p>Compare plans</p>",
  dueDate: null,
  listPublicId: "l_decide",
  index: 0,
  labelIds: [],
  memberIds: [],
  ...over,
});

const filters = (over: Partial<ReviewFilters> = {}): ReviewFilters => ({
  list: OPEN_LISTS,
  member: ANYONE,
  label: ANY_LABEL,
  todoOnly: true,
  ...over,
});

describe("reviewOrder", () => {
  it("follows board list order, then board position, done last", () => {
    const cards = [
      card({ publicId: "a", listPublicId: "l_done" }),
      card({ publicId: "b", listPublicId: "l_next", index: 1 }),
      card({ publicId: "c", listPublicId: "l_decide" }),
      card({ publicId: "d", listPublicId: "l_next", index: 0 }),
    ];
    expect(reviewOrder(lists, cards).map((c) => c.publicId)).toEqual([
      "c",
      "d",
      "b",
      "a",
    ]);
  });
});

describe("buildQueue", () => {
  const cards = [
    card({ publicId: "open1", memberIds: ["m1"] }),
    card({ publicId: "open2", listPublicId: "l_next", labelIds: ["p0"] }),
    card({ publicId: "done1", listPublicId: "l_done" }),
  ];

  it("skips done lists and reviewed cards by default", () => {
    const q = buildQueue(cards, filters(), lists, { open1: "x" }, null);
    expect(q.map((c) => c.publicId)).toEqual(["open2"]);
  });

  it("keeps the card on screen even once it no longer matches", () => {
    const q = buildQueue(cards, filters(), lists, { open1: "x" }, "open1");
    expect(q.map((c) => c.publicId)).toEqual(["open1", "open2"]);
  });

  it("filters by assignee, unassigned, label and list", () => {
    const ids = (f: Partial<ReviewFilters>) =>
      buildQueue(
        cards,
        filters({ todoOnly: false, ...f }),
        lists,
        {},
        null,
      ).map((c) => c.publicId);
    expect(ids({ member: "m1" })).toEqual(["open1"]);
    expect(ids({ member: UNASSIGNED })).toEqual(["open2"]);
    expect(ids({ label: "p0" })).toEqual(["open2"]);
    expect(ids({ list: ALL_LISTS })).toEqual(["open1", "open2", "done1"]);
    expect(ids({ list: "l_done" })).toEqual(["done1"]);
  });
});

describe("planChanges", () => {
  const c = card({
    dueDate: new Date(2026, 11, 20, 12),
    labelIds: ["p1", "ops"],
    memberIds: ["m1"],
  });

  it("an untouched draft changes nothing", () => {
    expect(isEmptyPlan(planChanges(c, draftFromCard(c)))).toBe(true);
  });

  it("moves to the top of the new list", () => {
    const p = planChanges(c, { ...draftFromCard(c), listPublicId: "l_done" });
    expect(p.update).toEqual({ listPublicId: "l_done", index: 0 });
  });

  it("toggles only the labels and members that changed", () => {
    const p = planChanges(c, {
      ...draftFromCard(c),
      labelIds: ["ops", "p0"],
      memberIds: ["m2"],
    });
    expect(p.update).toBeNull();
    expect(p.toggleLabels.sort()).toEqual(["p0", "p1"]);
    expect(p.toggleMembers.sort()).toEqual(["m1", "m2"]);
  });

  it("edits text and clears the due date; never saves an empty title", () => {
    const p = planChanges(c, {
      ...draftFromCard(c),
      title: "  New\ntitle ",
      description: "<p>x</p>",
      dueDate: "",
    });
    expect(p.update).toEqual({
      title: "New title",
      description: "<p>x</p>",
      dueDate: null,
    });
    expect(
      planChanges(c, { ...draftFromCard(c), title: "   " }).update,
    ).toBeNull();
  });
});

describe("dates", () => {
  it("round-trips the calendar day", () => {
    expect(toDateInput(fromDateInput("2027-01-05"))).toBe("2027-01-05");
    expect(fromDateInput("")).toBeNull();
    expect(toDateInput(null)).toBe("");
  });
});

describe("nextAfterReview", () => {
  const q = ["a", "b", "c", "d"].map((id) => card({ publicId: id }));
  it("skips reviewed cards and wraps around when hiding reviewed", () => {
    expect(nextAfterReview(q, 1, { c: "x" }, true)?.publicId).toBe("d");
    expect(nextAfterReview(q, 3, { b: "x" }, true)?.publicId).toBe("a");
    expect(nextAfterReview(q, 0, { b: "x", c: "x", d: "x" }, true)).toBeNull();
  });
  it("just steps forward otherwise", () => {
    expect(nextAfterReview(q, 1, { c: "x" }, false)?.publicId).toBe("c");
    expect(nextAfterReview(q, 3, {}, false)).toBeNull();
  });
});

describe("priorityLabelIds", () => {
  it("picks P-labels only, sorted", () => {
    const labels = ["P1", "OPS", "P0", "@Terran"].map((name) => ({
      publicId: name,
      name,
    }));
    expect(priorityLabelIds(labels).map((l) => l.name)).toEqual(["P0", "P1"]);
  });
});
