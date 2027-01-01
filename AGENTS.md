# Project architecture
- Keep the standalone Pizza Fractions activity in public/pizza_fractions.html, opened with a native new-tab link; this preserves its isolated document styles and scripts without adding a router entry.
- Resolve the activity’s voice files on the same origin under /clips/ using /clips/manifest.json, with readable fallback text when audio is unavailable.
- Store fractions checkpoints in Lovable Cloud behind an HTTP-only device capability cookie; keep a phone copy for offline recovery because the standalone activity has no account sign-in.
