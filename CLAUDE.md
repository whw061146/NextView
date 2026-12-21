# NextView 职鉴 · Engineering Guide (`CLAUDE.md`)

## Project Overview
**NextView 职鉴**（面向求职者与企业的沉浸式多模态智能面试与职业能力提升系统）— built for **第二十届全国大学生软件创新大赛（SWC2027）** and aligned 1:1 with the Challenge Cup (`NextView-科技发明制作B类.zip`) packaged capabilities.

## Architecture
- `frontend/`: React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Apache ECharts + Lucide Icons
  - `src/pages/LandingPage.tsx`: Domestic/International bilingual portal (CN/EN), dual-loop interactive flow, STAR 6-dim matrix, 5 benchmark pilots.
  - `src/pages/CandidateWorkspace.tsx`: Candidate C-End 5-Step Mastery Loop (`StarOverview`, `ResumeAnalyzer` [VLDB DocDB + Eq 3-1], `QuestionBank` [10 domains × 7 scenarios + Force Knowledge Graph], `InterviewRoom` [MIR 3-stage Eq 3-2 + real WebRTC/Canvas CHROM rPPG Eq 4-1 + SQI gate + MediaRecorder + Web Speech ASR/TTS], `ReviewReportView`, `CodingAssistant`).
  - `src/pages/EnterpriseConsole.tsx`: Enterprise HR B-End 5-Step Screening Loop (`JobConfigView`, `ScreeningPoolView` [42% auto-filter funnel], `CatMindReportView` [4-stream synced ECharts timeline Eq 4-2 + VideoMiner traceable contradiction clips + Anti-cheating panel + Ethics Guardrail + Human-in-the-loop HR decision persisted to SQLite]).
  - `src/pages/MobileFiveStage.tsx`: Guilin Bank “兴星计划” Mobile 5-Stage Mini-Program interactive experience (including playable Stroop cognitive game).
  - `src/pages/TechMonitorPage.tsx`: vLLM PagedAttention 10→120 concurrency simulator (16.80s vs 1.06s + animated KV physical block grid), 4-stream ablation lab (78.40% → 97.99%), 4-layer architecture + 6 papers / 3 patents matrix, CEC GreatWall PII desensitization sandbox & audit logs.
- `backend/`: FastAPI + SQLite (`nextview.db`) + `pypdf` + `python-docx` + `httpx`
  - Serves all REST APIs under `/api/*` AND mounts built `frontend/dist` at `/` for single-port deployment.
  - Dual-track LLM engine: configure any OpenAI-compatible API (`base_url`, `model`, `api_key`) in `.env` or live via the UI Settings modal; falls back seamlessly to the built-in MIR state-machine engine offline.

## Quick Commands
```bash
# Build frontend
cd frontend && npm run build

# Start unified full-stack server (port 8000)
./start.sh

# Dev mode (hot reload)
cd backend && .venv/bin/uvicorn main:app --reload --port 8000
cd frontend && npm run dev
```
