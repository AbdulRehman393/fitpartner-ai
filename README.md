# FitPartner AI

## Project structure

- `backend/` — Backend application and API
- `frontend/` — User interface
- `documents/` — Project documentation and resources
- `ml/` — Machine-learning code and assets
- `database/` — Database schema and related files
- `tests/` — Automated tests

## Backend data setup

From `C:\fitpartner-ai\backend`, run the idempotent dataset seed and then build the RAG index:

```powershell
.\.venv\Scripts\python.exe .\seed_all_data.py
.\.venv\Scripts\python.exe .\rag_ingest.py
```

The seed reads the article and exercise JSON datasets, validates the synthetic ML CSV, and
upserts article/exercise records by their stable IDs. RAG ingestion embeds all Supabase articles
and replaces prior document sections only after new embeddings have been inserted successfully.
See [backend/data/README.md](./backend/data/README.md) for dataset provenance and safety notes.

## Optional background music

The frontend loads `/audio/fitness-background.mp3` from
`frontend/public/audio/fitness-background.mp3`; the included 60-second instrumental loop was
originally synthesized for this project. Music starts only after the user presses Play; mute and
volume preferences are stored in browser local storage. Playback pauses when the app is hidden or
left. If the audio cannot be loaded, the controls hide silently after playback is attempted.

## Account authentication

Email/password registration and login use Supabase Auth through the FastAPI backend. The backend
reads `SUPABASE_URL` and `SUPABASE_KEY` from its existing `.env`; keep these values server-side.
Enable the Email provider in Supabase Auth. If email confirmation is enabled, new users must follow
the emailed confirmation link before logging in.

Start the backend from `C:\fitpartner-ai\backend`:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

The frontend defaults to `http://127.0.0.1:8000` for its API. The access token is kept in
tab-scoped browser session storage and attached to subsequent API requests. It is cleared on sign
out or when the tab closes; users must sign in again after the token expires. Authentication calls
the backend even while `VITE_USE_SAMPLE_DATA` is enabled. A signed-in user's fitness assessment is
also saved to the backend profile; other app features continue using their existing sample-data
behavior until backend mode is enabled.

Before using profile sync, run `database/profile_assessment_fields.sql` in the Supabase SQL Editor.
It adds a JSONB column used to persist the assessment's exact fitness goal, activity level, training
experience, and pregnancy status while retaining the existing normalized profile columns.
