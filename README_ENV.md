Setup notes — Supabase keys and env

- Files added:
  - `.env` — contains your Supabase keys (DO NOT COMMIT)
  - `.env.example` — placeholders for collaborators
  - `.gitignore` — `.env` is ignored

- Important security notes:
  - Rotate these keys immediately if they were shared publicly.
  - Never expose the `SERVICE_ROLE` key in client/browser code — it has elevated privileges.
  - Only the anon key (and only when necessary) should be used in browser apps; prefer server-side calls.

- Quick use (static front-end / simple testing):
  - If you're loading Supabase in plain browser JS, you can place the anon key only in client code (not service role).
  - Example (only for quick local testing):

    <script type="module">
      import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
      const SUPABASE_URL = 'https://<your-project-ref>.supabase.co'
      const SUPABASE_ANON_KEY = '<your-anon-key-here>'
      const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    </script>

- Recommended production setup:
  - Store secrets in server environment variables and call Supabase from a backend when using `SERVICE_ROLE` features.
  - Use a build tool (Vite/webpack) and prefix public env vars with `VITE_` (for Vite) and keep secrets server-side.

- Next steps you may want me to do:
  - Replace placeholders in `app.js` with a small wrapper that reads env at build time (if using a bundler).
  - Add a minimal Node express proxy that uses the `SERVICE_ROLE` key for server-side-only operations.
