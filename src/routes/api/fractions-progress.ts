import { createFileRoute } from "@tanstack/react-router";
import { fractionsProgressSchema } from "@/lib/fractions-progress";

const COOKIE = "pz_device_v1";
function deviceKey(request: Request) {
  const key = request.headers.get("cookie")?.split(";").map((v) => v.trim()).find((v) => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  return key && /^[a-f0-9]{64}$/.test(key) ? key : null;
}
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return request.headers.get("sec-fetch-site") !== "cross-site" && (!origin || origin === new URL(request.url).origin);
}
async function hash(key: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key))), (b) => b.toString(16).padStart(2, "0")).join("");
}
function reply(data: unknown, status = 200, cookie?: string) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...(cookie ? { "Set-Cookie": cookie } : {}) } });
}
export const Route = createFileRoute("/api/fractions-progress")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!sameOrigin(request)) return reply({ error: "Forbidden" }, 403);
        const key = deviceKey(request);
        if (!key) {
          const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
          return reply({ progress: null }, 200, `${COOKIE}=${token}; Path=/api/fractions-progress; HttpOnly; SameSite=Lax; Max-Age=31536000${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`);
        }
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin.from("fractions_progress").select("progress").eq("device_key_hash", await hash(key)).maybeSingle();
          if (error) return reply({ error: "Progress unavailable" }, 503);
          return reply({ progress: data?.progress ?? null });
        } catch { return reply({ error: "Progress unavailable" }, 503); }
      },
      PUT: async ({ request }) => {
        if (!sameOrigin(request) || request.headers.get("origin") !== new URL(request.url).origin) return reply({ error: "Forbidden" }, 403);
        const key = deviceKey(request);
        if (!key) return reply({ error: "Open the activity before saving" }, 401);
        const text = await request.text();
        if (text.length > 12000) return reply({ error: "Progress too large" }, 413);
        let input;
        try { input = fractionsProgressSchema.safeParse(JSON.parse(text)); } catch { return reply({ error: "Invalid progress" }, 400); }
        if (!input.success) return reply({ error: "Invalid progress" }, 400);
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.from("fractions_progress").upsert({ device_key_hash: await hash(key), progress: input.data, updated_at: new Date().toISOString() });
          return error ? reply({ error: "Could not save progress" }, 503) : reply({ saved: true });
        } catch { return reply({ error: "Could not save progress" }, 503); }
      },
    },
  },
});
