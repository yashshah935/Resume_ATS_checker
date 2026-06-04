# Phase 3 Integration Testing Checklist

## Pre-Test Setup

- [ ] Backend dependencies installed: `pip install -r requirements.txt`
- [ ] Frontend dependencies installed: `npm install`
- [ ] Backend running: `python -m uvicorn api.main:app --reload`
- [ ] Frontend running: `npm run dev`
- [ ] No TypeScript errors in frontend
- [ ] No Python import errors in backend

## Backend Health Checks

- [ ] `GET /health` returns 200 with `{ "status": "ok" }`
- [ ] Database file created at `python-backend/ats_checker.db`
- [ ] Database tables exist: `users`, `analyses`, `premium_usage`

## Free Tier Functionality (Regression Test)

- [ ] Upload PDF resume → file accepted
- [ ] Resume extracts correctly (no garbled text)
- [ ] Paste job description → accepted
- [ ] ATS score calculated correctly
- [ ] Matched keywords display
- [ ] Missing keywords display
- [ ] Formatting issues detected (if any)
- [ ] "Check Another Resume" button resets form

## User Creation Flow

- [ ] First page load creates anonymous user automatically
- [ ] User ID stored in premiumService
- [ ] User exists in database with plan="free"
- [ ] Subsequent page loads don't create duplicate users

## Premium CTA Modal (Free User)

- [ ] Modal appears after ATS score displayed
- [ ] Shows current ATS score in blue box
- [ ] Lists 4 premium features (with ✓ icons)
- [ ] Shows "$9.99" pricing
- [ ] "Upgrade Now" button is clickable
- [ ] "Maybe later" button closes modal

## Premium Upgrade Flow

- [ ] Click "Upgrade Now" → API call to `/api/user/{id}/upgrade`
- [ ] Response: 200 with `{ "success": true, "plan": "premium" }`
- [ ] Database: user.plan updated to "premium"
- [ ] UI: Modal closes after upgrade
- [ ] UI: "Get Coaching Now" button appears

## AI Coaching Generation (Mock Mode)

- [ ] Click "Get Coaching Now" → loading state shows
- [ ] API call to `/api/premium/coach` with:
  - user_id
  - resume_text
  - jd_text
  - ats_score
  - matched_keywords (JSON)
  - missing_keywords (JSON)
- [ ] Response: 200 with coaching object
- [ ] Coaching data has 4 sections:
  - gap_analysis (string)
  - rewrite_suggestions (array of 3+)
  - strengths (array of 2+)
  - action_items (array of 3+)

## AI Coaching Display

- [ ] Gap Analysis card displays (red background)
- [ ] Strengths card displays (green background)
- [ ] Rewrite Suggestions card displays (blue background)
- [ ] Action Items card displays (purple background)
- [ ] All text is readable and formatted correctly
- [ ] Icons display correctly (ExclamationIcon, CheckCircleIcon, etc.)
- [ ] "Premium AI Coaching" badge shows at bottom

## Premium Landing Page

- [ ] Navigate to `/premium`
- [ ] Hero section displays correctly
- [ ] Pricing card shows $9.99
- [ ] Feature comparison table displays
- [ ] Free vs Premium columns clearly marked
- [ ] FAQ section shows all 4 Q&A pairs
- [ ] "Get Started" button links back to `/`
- [ ] Footer displays

## Database Persistence

- [ ] User exists in `users` table after visit
- [ ] Analysis record created in `analyses` table after scoring
- [ ] Coaching summary saved (as JSON string) in analysis
- [ ] `premium_usage` record created when premium user calls coach endpoint
- [ ] Second analysis for same user creates new record (not overwrite)

## API Response Validation

### GET /api/user/{user_id}/plan
```json
{
  "user_id": "...",
  "plan": "free" or "premium",
  "created_at": "2024-01-01T..."
}
```

### POST /api/premium/coach
```json
{
  "overall_score": 75.5,
  "matched_keywords": [...],
  "missing_keywords": [...],
  "total_jd_keywords": 42,
  "total_matched": 35,
  "resume_preview": "...",
  "jd_preview": "...",
  "coaching": {
    "gap_analysis": "...",
    "rewrite_suggestions": [...],
    "strengths": [...],
    "action_items": [...]
  }
}
```

## Error Handling

- [ ] Non-premium user calls /api/premium/coach → 403 "requires premium plan"
- [ ] Invalid user_id → handled gracefully
- [ ] Missing JSON keywords → fallback to empty arrays
- [ ] Backend down → frontend shows "Network error" message
- [ ] LLM timeout → graceful timeout with error message

## Performance

- [ ] ATS score calculated in < 2 seconds
- [ ] Coaching generated in < 10 seconds (mock) / < 30 seconds (OpenAI)
- [ ] No N+1 queries on database
- [ ] Page load time < 3 seconds

## Browser Compatibility

- [ ] Chrome latest
- [ ] Firefox latest
- [ ] Safari (if Mac available)
- [ ] Mobile responsiveness (test on phone/tablet emulator)

## Data Integrity

- [ ] Upgrade same user twice → no errors, idempotent
- [ ] Call coaching endpoint twice → two separate analysis records
- [ ] Check analysis history in database → all records present
- [ ] User data encrypted (future: add password hashing if email signup added)

## Real LLM Testing (Optional - if API keys available)

### OpenAI GPT-4
- [ ] Set `OPENAI_API_KEY` env var
- [ ] Coaching uses OpenAI model (watch API response)
- [ ] Response quality is realistic recruiter feedback
- [ ] No hallucinations or off-topic content

### Anthropic Claude
- [ ] Set `ANTHROPIC_API_KEY` env var
- [ ] Coaching uses Anthropic model
- [ ] Response quality similar to OpenAI
- [ ] Fallback works if API key wrong

## Post-Test Checklist

- [ ] All tests passed ✓
- [ ] No console errors in browser dev tools
- [ ] No Python errors in terminal
- [ ] Database file persists across restarts
- [ ] Ready for production deployment

---

## Known Limitations (Document in README)

- [ ] No payment processing yet (hardcoded "upgrade")
- [ ] No email verification
- [ ] SQLite only (upgrade to PostgreSQL needed for scale)
- [ ] No authentication/JWT
- [ ] User data not encrypted
- [ ] No SSL/HTTPS for local testing

---

## Test Data

### Sample Resume
```
John Smith | (555) 123-4567 | john@example.com | LinkedIn

EXPERIENCE
Senior Software Engineer - Tech Corp (2020-2024)
- Led development of REST API handling 1M+ requests/day
- Implemented Docker containerization reducing deployment time by 60%
- Mentored 3 junior engineers

SKILLS
Languages: Python, JavaScript, TypeScript, SQL
Frameworks: Django, FastAPI, React, Next.js
Databases: PostgreSQL, MongoDB, Redis
DevOps: Docker, Kubernetes, AWS, CI/CD
```

### Sample Job Description
```
Senior Software Engineer - TechCorp

We're looking for an experienced Senior Software Engineer to:
- Design and develop scalable microservices
- Lead technical architecture decisions
- Mentor junior team members
- Work with cloud infrastructure (AWS, Kubernetes)

Requirements:
- 5+ years Python/JavaScript experience
- Experience with REST APIs
- Docker and Kubernetes knowledge
- PostgreSQL and NoSQL databases
- CI/CD pipeline experience
- Team leadership experience

Nice to have:
- TypeScript experience
- FastAPI or Django experience
- Redis caching experience
- AWS Lambda experience
```

---

## Notes

- Mock provider generates realistic feedback based on actual resume/JD data
- No API keys needed for initial testing
- Upgrade to real LLM after confirming flow works
- All timestamps use UTC (datetime.utcnow())
- User IDs are UUID v4 (case-sensitive)
