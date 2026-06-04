# Phase 3 Complete Application Workflow

## End-to-End User Journey

```
┌─────────────────────────────────────────────────────────────────────┐
│                     USER VISITS http://localhost:3000               │
└─────────────────────────┬───────────────────────────────────────────┘
                          │
                          ▼
        ┌─────────────────────────────────────┐
        │  Frontend App Mounts                 │
        │  - Initialize premiumService        │
        │  - Create anonymous user (UUID)     │
        │  → POST /api/user/get-or-create    │
        └────────────┬────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Database: Create User Record      │
        │  users table:                      │
        │  - id: UUID                        │
        │  - plan: "free"                    │
        │  - created_at: now()               │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  User sees Free Tier Page          │
        │  (/free)                           │
        │  - Upload Resume button            │
        │  - Info cards                      │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  USER UPLOADS RESUME PDF           │
        │  → POST /api/upload-resume         │
        │  ← Extract text from PDF           │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Analyze Formatting Issues         │
        │  - Check for tables, images        │
        │  - Check spacing/structure         │
        │  Display warnings to user          │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  USER PASTES JOB DESCRIPTION       │
        │  Clicks "Calculate ATS Score"     │
        │  → POST /api/score                │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Backend Scoring:                 │
        │  1. Extract keywords from JD      │
        │  2. Match against resume          │
        │  3. Calculate score (0-100%)      │
        │  4. Identify gaps                 │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Display Results:                 │
        │  - Large score display (%)        │
        │  - Matched keywords (green)       │
        │  - Missing keywords (amber)       │
        │  - Color-coded progress bar       │
        │  - Improvement tips               │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  User is FREE TIER:                │
        │  → Show PremiumCTA Modal           │
        │                                    │
        │  Features listed:                 │
        │  ✓ AI Recruiter Coaching          │
        │  ✓ Gap Analysis                   │
        │  ✓ Rewrite Suggestions            │
        │  ✓ Action Plan                    │
        │                                    │
        │  "$9.99 lifetime access"          │
        └────────────┬───────────────────────┘
                     │
          ┌──────────┴──────────┐
          │                     │
     User Clicks          User Clicks
    "Maybe Later"          "Upgrade Now"
          │                     │
          ▼                     ▼
    ┌──────────┐        ┌──────────────────────┐
    │ Modal    │        │ API Call             │
    │ Closes   │        │ POST /api/user/{id}/ │
    │          │        │      upgrade         │
    │ User can │        │                      │
    │ try again│        └──────┬───────────────┘
    │ later    │               │
    └──────────┘               ▼
                   ┌──────────────────────┐
                   │ Database Update:     │
                   │ users.plan = premium │
                   └──────┬───────────────┘
                          │
                          ▼
                   ┌──────────────────────┐
                   │ UI Update:           │
                   │ Modal closes         │
                   │ Premium buttons show │
                   │ "Get Coaching Now"   │
                   └──────┬───────────────┘
                          │
                          ▼
                   ┌──────────────────────┐
                   │ USER CLICKS:         │
                   │ "Get Coaching Now"   │
                   │                      │
                   │ → POST /api/premium/ │
                   │       coach          │
                   └──────┬───────────────┘
                          │
                          ▼
        ┌─────────────────────────────────────┐
        │  Backend Authorization Check       │
        │  → SELECT plan FROM users           │
        │                                     │
        │  if plan != "premium":              │
        │    → 403 Forbidden                  │
        │                                     │
        │  if plan == "premium": CONTINUE ✓  │
        └────────────┬────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Initialize LLM Coach               │
        │  Auto-selects provider:            │
        │  - OPENAI_API_KEY? → GPT-4         │
        │  - ANTHROPIC_API_KEY? → Claude     │
        │  - else → Mock Provider            │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Build Coaching Prompt:            │
        │  "Act as recruiter...              │
        │                                    │
        │  Resume: [first 2000 chars]        │
        │  Job Desc: [first 2000 chars]      │
        │  Score: [ATS match %]              │
        │  Matched: [keywords list]          │
        │  Missing: [keywords list]          │
        │                                    │
        │  Find gaps. Suggest rewrites."     │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Call LLM API:                     │
        │  → OpenAI GPT-4 OR                 │
        │  → Anthropic Claude OR             │
        │  → Mock Provider                   │
        │                                    │
        │  Returns JSON response with:       │
        │  - gap_analysis (string)           │
        │  - rewrite_suggestions (3+ items)  │
        │  - strengths (2+ items)            │
        │  - action_items (3+ items)         │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Database: Save Analysis           │
        │                                    │
        │  analyses table:                   │
        │  - user_id: UUID                   │
        │  - resume_text: text               │
        │  - jd_text: text                   │
        │  - ats_score: 75.5                 │
        │  - coaching_summary: JSON          │
        │  - created_at: now()               │
        │                                    │
        │  premium_usage table:              │
        │  - api_call_count++                │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Frontend: Display Coaching        │
        │  CoachingSummary component:        │
        │                                    │
        │  🔴 Red Card:                      │
        │     Gap Analysis                   │
        │                                    │
        │  🟢 Green Card:                    │
        │     Your Strengths                 │
        │                                    │
        │  🔵 Blue Card:                     │
        │     Rewrite Suggestions            │
        │                                    │
        │  🟣 Purple Card:                   │
        │     Your Action Plan               │
        └────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Premium User Sees:                │
        │                                    │
        │  ✨ Complete coaching summary      │
        │  ✨ Beautiful formatted results    │
        │  ✨ "Premium AI Coaching" badge    │
        │  ✨ Action plan they can follow    │
        │                                    │
        │  Can:                              │
        │  - Check Another Resume            │
        │  - Go to Premium Page (/premium)   │
        │  - See more coaching results       │
        └────────────────────────────────────┘
```

---

## Database State Throughout Flow

### Initial State (New User)
```
USERS Table:
┌────────┬───────┬──────────┬────────────────┐
│ id     │ email │ plan     │ created_at     │
├────────┼───────┼──────────┼────────────────┤
│ UUID-1 │ NULL  │ "free"   │ 2024-01-15...  │
└────────┴───────┴──────────┴────────────────┘
```

### After Upgrade
```
USERS Table:
┌────────┬───────┬──────────┬────────────────┬────────────────┐
│ id     │ email │ plan     │ created_at     │ updated_at     │
├────────┼───────┼──────────┼────────────────┼────────────────┤
│ UUID-1 │ NULL  │"premium" │ 2024-01-15...  │ 2024-01-15...  │
└────────┴───────┴──────────┴────────────────┴────────────────┘
```

### After Coaching
```
ANALYSES Table:
┌────────┬────────┬──────────────┬──────────────┬───────────┬────────────────┐
│ id     │user_id │resume_text   │jd_text       │ats_score  │coaching_summary│
├────────┼────────┼──────────────┼──────────────┼───────────┼────────────────┤
│ UUID-2 │UUID-1  │"John Smith..." │"Senior SWE..." │ 75.5     │{"gap_...}      │
└────────┴────────┴──────────────┴──────────────┴───────────┴────────────────┘

PREMIUM_USAGE Table:
┌────────┬────────┬───────────────┬────────────────┐
│ id     │user_id │api_call_count │last_call       │
├────────┼────────┼───────────────┼────────────────┤
│ UUID-3 │UUID-1  │ 1             │ 2024-01-15...  │
└────────┴────────┴───────────────┴────────────────┘
```

---

## API Request/Response Examples

### 1. Create User
```
POST /api/user/get-or-create

Response:
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "plan": "free",
  "created_at": "2024-01-15T12:00:00"
}
```

### 2. Get ATS Score
```
POST /api/score

Body:
{
  "resume_text": "John Smith...",
  "jd_text": "Senior Software Engineer..."
}

Response:
{
  "overall_score": 75.5,
  "matched_keywords": ["python", "react", "sql", ...],
  "missing_keywords": ["docker", "kubernetes", ...],
  "total_jd_keywords": 20,
  "total_matched": 15,
  "resume_preview": "John Smith...",
  "jd_preview": "Senior Software Engineer..."
}
```

### 3. Upgrade to Premium
```
POST /api/user/550e8400-e29b-41d4-a716-446655440000/upgrade

Response:
{
  "success": true,
  "message": "Upgraded to premium",
  "plan": "premium"
}
```

### 4. Get AI Coaching
```
POST /api/premium/coach?
  user_id=550e8400-e29b-41d4-a716-446655440000&
  resume_text=John Smith...&
  jd_text=Senior Software...&
  ats_score=75.5&
  matched_keywords=["python","react"]&
  missing_keywords=["docker"]

Response:
{
  "overall_score": 75.5,
  "matched_keywords": [...],
  "missing_keywords": [...],
  "coaching": {
    "gap_analysis": "You're missing Docker and Kubernetes...",
    "rewrite_suggestions": [
      "Change 'Led team' to 'Led cross-functional team'...",
      "Add specific metrics to achievements...",
      "Include certifications..."
    ],
    "strengths": [
      "Good project examples with metrics",
      "Strong technical background",
      "Clear career progression"
    ],
    "action_items": [
      "Add missing technical keywords",
      "Rewrite bullet points",
      "Include certifications"
    ]
  }
}
```

---

## Component Communication

```
┌─────────────────────────────────────────────┐
│         Next.js App (/free)                 │
├─────────────────────────────────────────────┤
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │  premiumService (API Client)          │  │
│  │  - getOrCreateUser()                  │  │
│  │  - getUserPlan()                      │  │
│  │  - upgradeToPremium()                 │  │
│  │  - getCoaching()                      │  │
│  │  - isPremium()                        │  │
│  └──────────────┬────────────────────────┘  │
│                 │                           │
│      ┌──────────┴──────────┐                │
│      │                     │                │
│      ▼                     ▼                │
│  ┌────────────┐      ┌──────────────┐      │
│  │ PDFDropZone│      │ ScoreDisplay │      │
│  └────────────┘      └──────────────┘      │
│                                             │
│      ┌──────────┬──────────┬──────────┐    │
│      │          │          │          │    │
│      ▼          ▼          ▼          ▼    │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│  │Premium │ │Coaching│ │Formatting│Misc│
│  │ CTA    │ │Summary │ │ Issues  │    │
│  └────────┘ └────────┘ └────────┘ └────────┘
│                                             │
└─────────────────────────────────────────────┘
             │
             │ HTTP/JSON
             │
             ▼
┌─────────────────────────────────────────────┐
│         FastAPI Backend                     │
├─────────────────────────────────────────────┤
│  ┌───────────────────────────────────────┐  │
│  │  /api/score (free)                    │  │
│  │  /api/upload-resume (free)            │  │
│  │  /api/health (health check)           │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │  Premium Endpoints                    │  │
│  │  /api/user/get-or-create              │  │
│  │  /api/user/{id}/plan                  │  │
│  │  /api/user/{id}/upgrade               │  │
│  │  /api/premium/coach (gated)           │  │
│  └───────────────────────────────────────┘  │
│          │                    │             │
│          ▼                    ▼             │
│      ┌────────────┐     ┌──────────────┐   │
│      │ Database   │     │ LLM Coach    │   │
│      │ (SQLite)   │     │ (OpenAI/Mock)│   │
│      │            │     │              │   │
│      │ - users    │     │ - Prompting  │   │
│      │ - analyses │     │ - Parsing    │   │
│      │ - usage    │     │ - Fallback   │   │
│      └────────────┘     └──────────────┘   │
└─────────────────────────────────────────────┘
```

---

## State Management Flow

```
Frontend State:

const [userId, setUserId] = useState(null)           // User ID
const [isPremium, setIsPremium] = useState(false)    // Subscription status
const [showPremiumCTA, setShowPremiumCTA] = useState(false)  // Modal visibility
const [coaching, setCoaching] = useState(null)       // Coaching results
const [isLoadingCoaching, setIsLoadingCoaching] = useState(false) // Loading

Flow:
1. Mount → getOrCreateUser() → setUserId() + setIsPremium()
2. Score displayed → setShowPremiumCTA(true) if not premium
3. User clicks Upgrade → upgradeToPremium() → setIsPremium(true) → close modal
4. Click "Get Coaching" → getCoaching() → setCoaching() → display results
```

---

## Error Handling Paths

```
Premium Coach Endpoint:

┌──────────────────────────┐
│ POST /api/premium/coach  │
└────────────┬─────────────┘
             │
             ▼
    ┌─────────────────┐
    │ Check User Plan │
    └────────┬────────┘
             │
      ┌──────┴──────┐
      │             │
   FREE?          PREMIUM?
      │             │
      ▼             ▼
  403 ERROR    Continue...
  "requires      │
   premium"      ▼
            ┌─────────────┐
            │ Call LLM    │
            └────┬────────┘
                 │
      ┌──────────┴──────────┐
      │                     │
   SUCCESS              TIMEOUT/ERROR
      │                     │
      ▼                     ▼
  Return coaching      Return 500
  + save to DB         with error msg

Mock Provider Fallback:
- No OPENAI_API_KEY? Try Anthropic
- No ANTHROPIC_API_KEY? Use Mock Provider
- Mock generates realistic response from resume/JD data
- Never fails, always returns coaching
```

---

## Performance Considerations

```
Operation Timings:

1. User Creation: ~5ms
   - Generate UUID
   - SQLite insert
   - Return response

2. ATS Scoring: ~200ms
   - Tokenize texts
   - Extract keywords
   - Calculate matches
   - Format response

3. Premium Upgrade: ~10ms
   - Update user.plan
   - SQLite update
   - Return response

4. AI Coaching (Mock): ~500ms
   - Build prompt
   - Call mock provider
   - Parse response
   - Save to DB
   - Return response

5. AI Coaching (OpenAI): ~5-10 seconds
   - Build prompt
   - Call GPT-4 API
   - Parse response
   - Save to DB
   - Return response

6. Frontend Page Load: ~2-3 seconds
   - Next.js hydration
   - User initialization
   - Premium status check
   - Ready for interaction
```

---

## Deployment Architecture

```
Production Setup:

┌──────────────────────────────────────────────────┐
│         Load Balancer / Reverse Proxy             │
│         (Nginx / CloudFlare)                      │
└──────────────────┬───────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
        ▼                     ▼
   ┌─────────────┐       ┌─────────────┐
   │ Next.js     │       │ FastAPI     │
   │ (Frontend)  │       │ (Backend)   │
   │             │       │             │
   │ Vercel or   │       │ Fly.io or   │
   │ Cloud Run   │       │ Railway     │
   └─────────────┘       └────┬────────┘
                               │
        ┌──────────────────────┴──────────────┐
        │                                     │
        ▼                                     ▼
   ┌──────────────┐                  ┌──────────────┐
   │ PostgreSQL   │                  │  External    │
   │ (Cloud SQL)  │                  │  LLM APIs    │
   │              │                  │              │
   │ Replicas for │                  │ OpenAI/      │
   │ HA/DR        │                  │ Anthropic    │
   └──────────────┘                  └──────────────┘
```

---

This complete workflow diagram shows every step of the Phase 3 application in action!
