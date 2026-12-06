import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const historyInput = z.object({
  sessionId: z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/),
  lesson: z.enum(["math_add", "math_compare", "arabic"]).optional(),
});

export const getScoreHistory = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => historyInput.parse(input))
  .handler(async ({ data }) => {
    // The session ID is the device's private, high-entropy history key.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let query = supabaseAdmin
      .from("scores")
      .select("id,lesson,correct,total,created_at")
      .eq("session_id", data.sessionId)
      .order("created_at", { ascending: false })
      .limit(10);
    if (data.lesson) query = query.eq("lesson", data.lesson);

    const { data: rows, error } = await query;
    if (error) throw new Error("Could not load score history.");
    return rows ?? [];
  });
