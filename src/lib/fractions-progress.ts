import { z } from "zod";

const stage = z.enum(["welcome", "learn", "play", "write", "tf", "listen", "add", "finale"]);
const quiz = z.object({
  i: z.number().int().min(0).max(6),
  wrong: z.number().int().min(0).max(10000),
  earned: z.number().int().min(0).max(7),
});
export const fractionsProgressSchema = z.object({
  stage,
  unlocked: z.number().int().min(0).max(7),
  stars: z.number().int().min(0).max(1000),
  learnIndex: z.number().int().min(0).max(8),
  completed: z.array(stage).max(8),
  awarded: z.array(z.string().regex(/^(write|tf|listen|add):[0-6]$/)).max(30),
  qdone: z.object({ write: z.boolean().optional(), tf: z.boolean().optional(), listen: z.boolean().optional(), add: z.boolean().optional() }),
  questions: z.object({ write: quiz.optional(), tf: quiz.optional(), listen: quiz.optional(), add: quiz.optional() }).default({}),
});
