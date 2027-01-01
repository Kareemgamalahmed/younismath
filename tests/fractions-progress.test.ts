import { test, expect } from "bun:test";
import { fractionsProgressSchema } from "../src/lib/fractions-progress";

const checkpoint = { stage: "write", unlocked: 3, stars: 2, learnIndex: 8, completed: ["learn"], awarded: ["write:0", "write:1"], qdone: { write: false }, questions: { write: { i: 2, wrong: 0, earned: 2 } } };
test("save a child's question checkpoint and earned stars without losing progress", () => {
  const saved = fractionsProgressSchema.parse(checkpoint);
  expect(saved.questions.write?.i).toBe(2);
  expect(saved.stars).toBe(2);
  expect(saved.awarded).toEqual(["write:0", "write:1"]);
});
test("reset permits a fresh activity with no earned stars or completed lessons", () => {
  const reset = fractionsProgressSchema.parse({ stage: "welcome", unlocked: 0, stars: 0, learnIndex: 0, completed: [], awarded: [], qdone: {}, questions: {} });
  expect(reset.stars).toBe(0);
  expect(reset.completed).toEqual([]);
});
test("reject impossible question positions and unbounded progress", () => {
  expect(fractionsProgressSchema.safeParse({ ...checkpoint, questions: { write: { i: 200, wrong: 0, earned: 0 } } }).success).toBe(false);
  expect(fractionsProgressSchema.safeParse({ ...checkpoint, stars: -1 }).success).toBe(false);
});
