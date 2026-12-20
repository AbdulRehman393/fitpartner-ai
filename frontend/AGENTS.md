<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All data access goes through `src/lib/api/services.ts`; components never import sample data or call `fetch` directly. Why: one switch (`USE_SAMPLE_DATA`) moves the app to the FastAPI backend.
- Backend calls run in the browser with `useQuery`/`useMutation`, not in route loaders or server functions. Why: the backend is a local FastAPI server (`API_BASE_URL`) that the hosting server cannot reach.
- Saved browser data is read and written only in `src/lib/storage.ts`, and read in components with `useAppState()`. Why: a single module to replace when data moves to a backend.
- Fitness formulas live in `src/lib/fitness.ts` with tests in `src/test/fitness.test.ts`. Why: the numbers are rules the owner cares about.
- Signed-in app pages are `src/routes/_shell.<page>.tsx` under the `_shell` layout (sidebar + header); public pages sit at the top level.
