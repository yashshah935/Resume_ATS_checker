# Resume ATS Score Checker

A full-stack application to check how well your resume matches a job description using ATS (Applicant Tracking System) scoring.

## 🎯 Features

### Free Tier
- **PDF Resume Parsing** — Extract text from PDF resumes reliably
- **Keyword Matching** — Compare resume against job description keywords
- **ATS Score** — Get a 0-100 match percentage
- **Keyword Analysis** — See what's matched and what's missing
- **Formatting Checks** — Detect common ATS-problematic formatting issues
- **Polished UI** — Clean, responsive Next.js frontend with drop zone

### Premium Tier ($9.99 lifetime)
- **AI Recruiter Coaching** — Get feedback as if reviewed by a real recruiter
- **Gap Analysis** — Understand exactly what's missing from your resume
- **Rewrite Suggestions** — Targeted improvements for better ATS matches
- **Strengths Highlight** — See what you're doing well
- **Action Plan** — Prioritized next steps to improve your profile
- **LLM Integration** — Powered by OpenAI GPT-4 or Anthropic Claude

## 🚀 Quick Start

### Backend Setup (Python)

```bash
cd python-backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
python -m api.main
```

Server runs at `http://localhost:8000`  
API docs at `http://localhost:8000/docs`

### Frontend Setup (Next.js)

```bash
cd next-frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

## 📋 Architecture

```
ats-checker/
├── python-backend/
│   ├── parser/        — PDF text extraction
│   ├── engine/        — Keyword matching algorithm
│   ├── db/            — SQLite database layer (users, analyses, premium tracking)
│   ├── ai/            — LLM coaching module (OpenAI, Anthropic, mock)
│   ├── api/           — FastAPI routes (free + premium endpoints)
│   └── requirements.txt
├── next-frontend/
│   ├── src/app/       — Next.js pages (/free, /premium)
│   ├── src/components/— React components (PDFDropZone, CoachingSummary, PremiumCTA, etc.)
│   ├── src/services/  — API client (premiumService.ts)
│   ├── src/utils/     — Utility functions (formatting checks)
│   └── package.json
├── shared/            — Data contracts (types.py)
├── PHASE_3_IMPLEMENTATION.md — Detailed Phase 3 documentation
└── TESTING_CHECKLIST.md      — Integration testing guide
```

## 🔧 API Endpoints

### Free Tier Endpoints

#### POST `/api/score`
Calculate match score between resume and job description.

**Request:**
```json
{
  "resume_text": "...",
  "jd_text": "..."
}
```

**Response:**
```json
{
  "overall_score": 75.5,
  "matched_keywords": ["python", "react", "sql", ...],
  "missing_keywords": ["docker", "kubernetes", ...],
  "total_jd_keywords": 20,
  "total_matched": 15,
  "resume_preview": "...",
  "jd_preview": "..."
}
```

#### POST `/api/upload-resume`
Upload a PDF or TXT resume file.

**Request:** `multipart/form-data` with file
**Response:**
```json
{
  "success": true,
  "text": "extracted text...",
  "filename": "resume.pdf"
}
```

#### GET `/health`
Health check endpoint.

### Premium Tier Endpoints

#### POST `/api/user/get-or-create`
Create a user or retrieve existing user.

**Query Parameters:**
- `user_id` (optional): Existing user ID
- `email` (optional): Email for future signup

**Response:**
```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "plan": "free",
  "created_at": "2024-01-01T12:00:00"
}
```

#### GET `/api/user/{user_id}/plan`
Check user's subscription plan.

**Response:**
```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "plan": "free" | "premium",
  "created_at": "2024-01-01T12:00:00"
}
```

#### POST `/api/user/{user_id}/upgrade`
Upgrade user to premium plan.

**Response:**
```json
{
  "success": true,
  "message": "Upgraded to premium",
  "plan": "premium"
}
```

#### POST `/api/premium/coach` (Premium Required)
Get AI recruiter coaching for the resume.

**Query Parameters:**
- `user_id`: User ID (must be premium)
- `resume_text`: Resume content
- `jd_text`: Job description
- `ats_score`: ATS match score (0-100)
- `matched_keywords`: JSON array of matched keywords
- `missing_keywords`: JSON array of missing keywords

**Response:**
```json
{
  "overall_score": 75.5,
  "matched_keywords": [...],
  "missing_keywords": [...],
  "coaching": {
    "gap_analysis": "You're missing...",
    "rewrite_suggestions": ["Change X to Y...", "Add Z...", "..."],
    "strengths": ["Good project examples...", "..."],
    "action_items": ["Add missing keywords...", "Rewrite bullets...", "..."]
  }
}
```

## 🎨 Matching Algorithm

**Current approach (Week 1):**
- Tokenize both texts (lowercase, remove special chars)
- Count keyword frequencies
- Calculate: `(matched JD keywords / total JD keywords) * 100`

**Future improvements:**
- Semantic matching with sentence-transformers
- Phrase matching (multi-word terms)
- Skill grouping (Python, Python3, Python 3.9 → same skill)

## 🎨 UI Features (Phase 2)

### Free Tier Interface (`/free`)
- **Clean Drop Zone** — Intuitive PDF upload with drag-and-drop
- **ATS Score Display** — Large, prominent 0-100% score with color coding:
  - 🟢 Green (75%+): Strong Match
  - 🟡 Amber (50-74%): Moderate Match
  - 🔴 Red (<50%): Needs Work
- **Keyword Analysis** — Color-coded badges for matched/missing keywords
- **Formatting Checks** — Detects common ATS issues:
  - Tables, images, special characters
  - Excessive spacing or long paragraphs
  - Missing standard sections (Experience, Education, Skills)
- **Actionable Tips** — Suggestions to improve your score
- **Mobile Responsive** — Works seamlessly on all devices

### Premium Landing Page (`/premium`)
- Feature comparison (Free vs Premium)
- Clear pricing and value proposition
- FAQ section
- Links to free tier

## ⚙️ Premium Configuration

### Environment Variables

**Backend (.env or system environment):**
```bash
# Optional: OpenAI API (defaults to mock mode if not set)
OPENAI_API_KEY=sk-...

# Optional: Anthropic API (alternative to OpenAI)
ANTHROPIC_API_KEY=sk-ant-...
```

**Frontend (.env.local):**
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Database

- **Location**: `python-backend/ats_checker.db` (auto-created on first run)
- **Type**: SQLite 3
- **Tables**: users, analyses, premium_usage
- **Auto-initialization**: Database schema created automatically

### LLM Providers

**Supported:**
- OpenAI GPT-4 (recommended) — Best quality responses
- Anthropic Claude — Cost-effective alternative
- Mock Provider (default) — No API key needed, realistic responses

**Auto-detection:**
- If OPENAI_API_KEY set → uses OpenAI
- Else if ANTHROPIC_API_KEY set → uses Anthropic
- Else → falls back to mock provider (for testing)

## 📖 Implementation Guides

- **[PHASE_3_IMPLEMENTATION.md](./PHASE_3_IMPLEMENTATION.md)** — Detailed documentation of all Phase 3 backend and frontend components, database schema, configuration, and design decisions.
- **[TESTING_CHECKLIST.md](./TESTING_CHECKLIST.md)** — Comprehensive integration testing guide with test cases, expected responses, and troubleshooting.

## 📝 Example Usage

### Free Tier
1. Navigate to `http://localhost:3000/free`
2. Upload your resume PDF or TXT file
3. Paste the job description text
4. See your ATS match score, formatting issues, and keyword analysis
5. Review tips to improve your score

### Premium Tier
1. On the results page, click **"Upgrade Now"** in the premium CTA modal
2. After upgrade, click **"Get Coaching Now"** to request AI coaching
3. View detailed coaching feedback with:
   - Gap analysis of missing qualifications
   - Specific rewrite suggestions
   - Your resume strengths
   - Prioritized action plan

### Premium Landing Page
- Visit `/premium` to see feature comparison, pricing details, and FAQ

## 🛠 Tech Stack

**Backend:**
- FastAPI — async web framework
- pdfminer.six — PDF text extraction
- Pydantic — data validation
- scikit-learn — TF-IDF utilities
- SQLite — user/analysis persistence
- OpenAI API — LLM coaching (GPT-4)
- Anthropic API — LLM coaching alternative (Claude)

**Frontend:**
- Next.js 14 — React framework
- TypeScript — type safety
- Tailwind CSS — styling
- React Hooks — state management

## 📦 Dependencies

See `python-backend/requirements.txt` and `next-frontend/package.json`

## 🧪 Testing

```bash
# Backend
cd python-backend
pytest

# Frontend
cd next-frontend
npm test
```

## 📄 License

MIT
