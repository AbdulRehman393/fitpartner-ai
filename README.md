<div align="center">

# 🏋️ FitPartner AI

**Your personal companion for smarter, more informed fitness.**

Understand your health metrics, explore workouts and nutrition, and get AI-assisted guidance—all in one place.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Data-Supabase-3FCF8E?logo=supabase&logoColor=white)

</div>

## 📸 Screenshots

<div align="center">

![FitPartner AI home page](images/home_page.png)

*The FitPartner AI home page*

</div>

## ✨ What you can do

| Explore | Make informed choices | Stay on track |
| --- | --- | --- |
| Calculate BMI, BMR, TDEE, and nutrition estimates | Learn about body composition, heart health, and fitness tests | Track your profile and progress |
| Browse exercise guidance and fitness articles | Get workout recommendations and AI-assisted answers | Find guidance for different goals and experience levels |

Additional assessments cover waist-to-hip ratio, flexibility, cardiovascular fitness, and common strength exercises. Recommendations are educational starting points, not a substitute for professional advice.

> **Health disclaimer:** FitPartner AI provides general educational information, not medical diagnosis or treatment. Consult a qualified health professional for advice about your health or exercise needs.

## 🧰 Technology

- **Frontend:** React 19, TypeScript, TanStack Router, Vite, and Tailwind CSS
- **API:** Python, FastAPI, and Pydantic
- **Data and identity:** Supabase PostgreSQL and Supabase Authentication
- **AI and recommendations:** Retrieval-Augmented Generation (RAG), pgvector, Groq, Sentence Transformers, and scikit-learn

## 🚀 Run the frontend

You’ll need Node.js and npm installed.

```bash
git clone https://github.com/AbdulRehman393/fitpartner-ai.git
cd fitpartner-ai/frontend
npm ci
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## ⚙️ Backend configuration

The API code and data utilities are in `backend/`. Configure the service credentials in your local `backend/.env` file:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_backend_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_groq_model_name
```

With the backend dependencies installed and configuration in place, start the API from the `backend/` directory:

```bash
python -m uvicorn main:app --reload
```

The interactive API documentation is available at `http://127.0.0.1:8000/docs` while the server is running. To seed database content or ingest RAG documents, run `seed_database.py` or `rag_ingest.py` from `backend/` after configuring the required services.

## 🗂️ Repository layout

```text
fitpartner-ai/
├── backend/       # FastAPI app, AI services, and datasets
├── database/      # Database setup scripts
├── documents/     # Reference and ingestion documents
├── frontend/      # React application
├── images/        # Project screenshots
└── tests/         # Project tests
```

## 🔐 Security

- Keep Supabase and Groq credentials private; never add real secrets to source control.
- Do not expose privileged Supabase keys in frontend code.
- Apply Row Level Security to user-specific database records.
