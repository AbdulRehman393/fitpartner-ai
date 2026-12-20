# API layer

Pages and components get data only through `services.ts` (and the query options in `queries.ts`).

| File               | Purpose                                                                             |
| ------------------ | ----------------------------------------------------------------------------------- |
| `config.ts`        | `API_BASE_URL` (default `http://127.0.0.1:8000`) and the `USE_SAMPLE_DATA` switch   |
| `endpoints.ts`     | Every backend path in one place                                                     |
| `client.ts`        | `apiRequest()` fetch wrapper, `ApiError`, and bearer-token attachment               |
| `auth-session.ts` | Tab-scoped storage and subscriptions for the current access token                  |
| `types.ts`         | Request and response shapes shared with the FastAPI models                          |
| `services.ts`      | Feature services; auth always calls FastAPI, other data follows the sample-data switch |
| `queries.ts`       | TanStack Query options for read endpoints                                           |
| `sample-data.ts`   | Example content used while `USE_SAMPLE_DATA` is true                                |

## Connecting the FastAPI backend

1. Run FastAPI on `http://127.0.0.1:8000` (or set `VITE_API_BASE_URL`) and allow the app's origin in CORS.
2. Set `VITE_USE_SAMPLE_DATA=false` when the non-authentication features should use backend data.

The AI coach always calls the FastAPI `/rag/chat` endpoint, even while other services use sample data.
It sends the latest user message as `{ "question": "..." }` and displays the returned answer and
retrieved source labels.
Simple greetings are answered directly; fitness questions use retrieved article context and Groq.
If retrieval finds no relevant context, the API reports that rather than asking Groq to invent an answer.

Registration and login call `/auth/register` and `/auth/login` regardless of sample-data mode.
The returned access token stays in browser session storage and is attached to subsequent API
requests; signing out clears it. Configure Supabase Auth's Email provider and confirmation URL as
needed for the project.

Requests are made from the browser, so `127.0.0.1` means the visitor's own machine.
