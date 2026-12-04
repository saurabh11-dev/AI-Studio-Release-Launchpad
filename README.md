# Idea Machine — Studio Release Launchpad

A full-stack AI creative studio assistant that turns a track mood or short film premise into a structured, ready-to-publish YouTube Launch Kit (titles, plain-text description, hashtags, thumbnail concept + image prompt, and pinned comment).

## Tech Stack

- **Frontend:** React 18, Vite, Lucide Icons
- **Backend:** FastAPI, Pydantic v2, Uvicorn
- **AI Orchestration:** LangGraph (stateful 3-node workflow), LangChain (`with_structured_output`)
- **LLM Providers:** Groq (`openai/gpt-oss-120b` with multi-key automatic failover) or Google Gemini (`gemini-2.0-flash`)
- **DevOps:** Docker, Docker Compose, GitHub Actions CI/CD

---

## System Architecture

```mermaid
flowchart LR
    User["Producer / Creator"] --> UI["React Studio UI (Vite)"]
    UI -->|"POST /api/generate"| API["FastAPI Backend"]
    API -->|"Compiled Graph (app.state)"| LG["LangGraph Workflow"]
    LG -->|"Structured Output + Failover"| LLM["Groq / Gemini LLM"]
    LLM --> LG
    LG -->|"Validated JSON"| API
    API -->|"LaunchKitOutput"| UI
```

### LangGraph Workflow

The backend compiles a 3-node `StateGraph` once at FastAPI startup (`lifespan`) and executes it asynchronously per request:

```mermaid
flowchart TD
    Start(["START"]) --> Route["Node 1: route_format\nInjects format rules (music vs. film) and tone guidance"]
    Route --> Generate["Node 2: generate_kit\nCalls LLM with .with_structured_output(LaunchKitOutput)\nRetries or fails over across configured Groq keys"]
    Generate --> Polish["Node 3: polish_and_check\nCaps title lengths, normalizes #hashtags,\ndeduplicates tags, and trims output fields"]
    Polish --> EndNode(["END"])
```

### Request Lifecycle

```mermaid
sequenceDiagram
    participant C as React Frontend
    participant F as FastAPI (/api/generate)
    participant G as LangGraph Pipeline
    participant M as Groq / Gemini API

    C->>F: POST {topic, format_type, tone, studio_name}
    F->>F: Validate payload & assign request_id
    F->>G: ainvoke(state)
    G->>G: route_format (music or film rules)
    G->>M: Prompt + LaunchKitOutput schema
    M-->>G: Structured LaunchKitOutput
    G->>G: polish_and_check (normalize titles & #hashtags)
    G-->>F: final_kit
    F-->>C: 200 OK {request_id, kit}
```

---

## Project Structure

```text
.
├── .github/workflows/ci-cd.yml   # GitHub Actions CI (pytest + Vite build) & GHCR Docker push
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI app, CORS, lifespan graph compile, /health & /api/generate
│   │   ├── schemas.py            # Pydantic request & structured AI output models
│   │   ├── prompts.py            # Format rules, tone guidance, and ChatPromptTemplate
│   │   └── graph.py              # LangGraph StateGraph, multi-key Groq failover, polishing pass
│   ├── tests/
│   │   └── test_api.py           # Unit & API tests (pytest)
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── InputPanel.jsx    # Format toggle, tone selector, sample chips, prompt input
│   │   │   └── OutputGrid.jsx    # Copyable cards for titles, description, thumbnail, tags, comment
│   │   ├── services/
│   │   │   └── api.js            # Fetch client for /api/generate and /health
│   │   ├── App.jsx
│   │   └── index.css
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── .env.example
└── docker-compose.yml
```

---

## API Contract

### `GET /health`
Returns `{"status": "ok"}`.

### `POST /api/generate`
**Request Body:**
```json
{
  "topic": "Late-night cyberpunk synthwave drive in Neo-Tokyo rain, 95 BPM",
  "format_type": "music",
  "tone": "cinematic",
  "studio_name": "Neon Lab"
}
```
- `topic`: `string` (3–500 characters)
- `format_type`: `"music"` | `"film"`
- `tone`: `"cinematic"` | `"viral"` | `"chill"`
- `studio_name`: `string | null` (defaults to `"Studio Cut"`)

**Response (`200 OK`):**
Returns `request_id`, normalized metadata, and `kit` containing:
- `titles`: 3 objects with `angle` (`"Curiosity"`, `"Aesthetic"`, `"SEO"`) and `title`
- `description`: plain-text YouTube description with hook, credits, and timestamp/link placeholders
- `hashtags`: deduplicated list of `#`-prefixed tags
- `thumbnail`: `headline_text`, `visual_idea`, and `image_prompt`
- `pinned_comment`: viewer engagement prompt

---

## Running Locally

### Option 1: Local Development (Python + Node)

**1. Backend:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Add your GROQ_API_KEY (and optional GROQ_API_KEY_2, GROQ_API_KEY_3) or GOOGLE_API_KEY in .env
uvicorn app.main:app --reload --port 8000
```

**2. Frontend (in a second terminal):**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

### Option 2: Docker Compose

```bash
# Ensure backend/.env is configured first
docker compose up --build
```
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

---

## Testing & CI/CD

Run the backend test suite:
```bash
cd backend
.venv/bin/python -m pytest -v
```

Run the frontend production build:
```bash
cd frontend
npm run build
```

GitHub Actions (`.github/workflows/ci-cd.yml`) automatically runs `pytest -v` and `npm run build` on every push and pull request to `main`, and publishes Docker images to GitHub Container Registry (`ghcr.io`) on pushes to `main`.
