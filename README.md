# MindAid — AI Mental Health First-Aid

**MindAid** is an enterprise-ready, AI-powered mental health tracking and first-aid application. Designed with a calm, premium interface, it provides users with personalized insights, journal analysis, emotional tracking, and robust crisis resources.

**Live Demo**: [TBD]  
**GitHub**: [TBD]

---

## ?? Overview & Problem Statement

Mental well-being is often treated as an afterthought until a crisis occurs. Individuals need accessible, non-clinical, and immediate first-aid tools to process their emotions, track their moods, and receive empathetic guidance before escalating to professional help. 

**MindAid** solves this by providing a safe, AI-assisted reflective space. It is *not* a medical diagnostic tool, but rather a digital grounding space offering journaling, long-term pattern recognition, and immediate routing to crisis helplines when high-stress or self-harm keywords are detected.

---

## ? Key Features

- **3D Spatial Landing Hero**: A fully hardware-accelerated, interactive 3D landing visualization utilizing `framer-motion` to simulate a floating product experience at 60fps.
- **Mood Tracker**: A daily tracker mapping Energy and Stress metrics against a 5-point emotional scale, backed by historical charts.
- **Reflective Journal**: A secure space to write entries with tag-based filtering.
- **AI Mental Health Assistant**: A conversational agent powered by Gemini, capable of personalized insights based on your journal and mood history.
- **Crisis Detection Guardrails**: The AI strictly enforces domain boundaries (only discussing mental health/wellbeing) and intercepts crisis vocabulary to provide immediate emergency resources rather than generating generic AI advice.
- **Resource Catalog**: A searchable, categorized database of grounding exercises, breathing techniques, and national/global crisis hotlines.
- **Theme Support**: Seamless light, dark, and system theme preferences.

---

## ??? Architecture Overview

The system follows a feature-first monorepo pattern using **Clean Architecture (DDD)** for complex backend domains.

```text
ai-mental-health-dashboard/
+-- apps/
¦   +-- frontend/        # React 19 / Vite / Tailwind v4
¦   ¦   +-- src/features/ # Domain-driven feature slices (Auth, AI, Journal, etc.)
¦   +-- backend/         # FastAPI / Async PostgreSQL
¦       +-- src/features/ # DDD API, Application, Domain, and Repository layers
¦       +-- tests/       
+-- scripts/             # Database seeding and automation tools
+-- .gitignore
```

### Technology Stack

**Frontend**
- React 19 + TypeScript + Vite
- Tailwind CSS v4 + Framer Motion
- React Router + TanStack Query + React Hook Form (Zod)
- Recharts (Data visualization)

**Backend**
- Python 3.12+ + FastAPI
- SQLAlchemy 2.x (Asyncpg) + Alembic
- Pydantic v2
- Google GenAI SDK (Gemini 3.6 Flash)
- JWT (BCrypt password hashing)

---

## ?? AI Assistant & Safety Approach

MindAid takes AI safety seriously. The application architecture ensures that:
1. **Domain Guard**: The system refuses questions entirely unrelated to mental health, wellbeing, or personal reflection (e.g., "Write me a python script").
2. **Crisis Guard**: Hardcoded deterministic regex filters and high-priority AI classification intercept mentions of self-harm, suicide, or severe crisis, immediately rendering a fixed UI with emergency resources rather than an LLM hallucination.
3. **Data Privacy**: The AI context window is only populated with journal entries and mood data if the user explicitly authorizes it in their settings.
4. **Key Security**: `GEMINI_API_KEY` is completely isolated in the backend server. The frontend never possesses or requests the key.

---

## ?? Local Development Setup

### 1. Prerequisites
- Node.js (v20+)
- Python 3.12+ (or `uv`)
- PostgreSQL (running locally or via Docker)

### 2. Database Setup
Create an empty PostgreSQL database named `mental_health_db`.

### 3. Backend Setup
```bash
cd apps/backend
python -m venv venv
# Activate venv: `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
pip install -r requirements.txt

# Environment Variables
cp .env.example .env
# Edit .env with your local DATABASE_URL and a GEMINI_API_KEY.

# Run migrations
alembic upgrade head

# (Optional) Seed demo data
python scripts/write_seeds.py

# Start Server
python -m uvicorn src.main:app --reload --port 8000
```

### 4. Frontend Setup
```bash
cd apps/frontend
npm install

# Environment Variables
cp .env.example .env
# Verify VITE_API_BASE_URL=http://localhost:8000

# Start Client
npm run dev
```
Access the application at `http://localhost:5173`.

---

## ?? Testing

- **Backend**: Run `python -m pytest tests/` from `apps/backend/`.
- **Smoke Tests**: Run `python tests/smoke_test.py` to verify API key and Gemini connection.

---

## ?? Future Work

- Expanding offline PWA support for crisis resources.
- Adding WebSockets for real-time AI typing indicators.
- Localization (i18n) for global crisis hotline switching.

## ?? Team Members

- **Arnav** - Architect & Engineer

