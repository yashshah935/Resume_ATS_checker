"""FastAPI backend for ATS score calculation."""
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import sys
from pathlib import Path
import os

# Add parent dir to path to import shared types
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from shared.types import ScoreResult, MatchRequest
from parser.pdf_parser import extract_text_from_pdf
from engine.matcher import extract_keywords_tfidf, calculate_match_score
from db.database import (
    init_db,
    get_or_create_user,
    get_user_plan,
    upgrade_to_premium,
    save_analysis,
    track_premium_api_call,
)
from ai.llm_coach import get_coach
from pydantic import BaseModel, validator

app = FastAPI(title="ATS Checker API", version="1.0.0")

# --- Request / Response models ---

class MatchRequest(BaseModel):
    resume_text: str
    jd_text: str

    @validator("resume_text", "jd_text")
    def must_not_be_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Text cannot be empty")
        if len(v.strip()) < 5:
            raise ValueError("Text is too short to analyse (min 5 chars)")
        return v.strip()

class ScoreResult(BaseModel):
    overall_score: float
    matched_keywords: list[str]
    missing_keywords: list[str]
    total_jd_keywords: int
    total_matched: int
    resume_preview: str      # first 300 chars for UI display
    jd_preview: str


# Premium response models
class CoachingResponse(BaseModel):
    gap_analysis: str
    rewrite_suggestions: list[str]
    strengths: list[str]
    action_items: list[str]


class PremiumScoreResponse(ScoreResult):
    coaching: CoachingResponse


class UserPlanResponse(BaseModel):
    user_id: str
    plan: str
    created_at: str


class UpgradeResponse(BaseModel):
    success: bool
    message: str
    plan: str


# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# FREE TIER ENDPOINTS
# ============================================================

@app.post("/api/score", response_model=ScoreResult)
async def calculate_ats_score(request: MatchRequest) -> ScoreResult:
    """
    Calculate ATS match score between resume and job description.
    
    POST /api/score
    {
        "resume_text": "...",
        "jd_text": "..."
    }
    """
    if not request.resume_text or not request.jd_text:
        raise HTTPException(status_code=400, detail="Resume and JD text are required")
    
    try:
        score, matched, missing = calculate_match_score(
            resume_text=request.resume_text,
            jd_text=request.jd_text,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring failed: {str(e)}")

    return ScoreResult(
        overall_score=score,
        matched_keywords=matched,
        missing_keywords=missing,
        total_jd_keywords=len(matched) + len(missing),
        total_matched=len(matched),
        resume_preview=request.resume_text[:300],
        jd_preview=request.jd_text[:300],
    )


@app.post("/api/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    """
    Upload and extract text from PDF resume.
    
    POST /api/upload-resume (multipart/form-data)
    """
    if file.content_type not in ["application/pdf", "text/plain"]:
        raise HTTPException(status_code=400, detail="Only PDF or TXT files allowed")
    
    try:
        contents = await file.read()
        
        if file.content_type == "application/pdf":
            text = extract_text_from_pdf(contents)
        else:
            text = contents.decode("utf-8")
        
        if not text:
            raise HTTPException(status_code=400, detail="Could not extract text from file")
        
        return JSONResponse({
            "success": True,
            "text": text,
            "filename": file.filename
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok"}


# ============================================================
# PREMIUM API ENDPOINTS
# ============================================================


@app.post("/api/user/get-or-create")
async def get_or_create_user_endpoint(user_id: str = Query(None), email: str = Query(None)):
    """Get or create a user."""
    init_db()
    user = get_or_create_user(user_id=user_id, email=email)
    return {"user_id": user["id"], "plan": user["plan"], "created_at": user["created_at"]}


@app.get("/api/user/{user_id}/plan")
async def get_user_plan_endpoint(user_id: str) -> UserPlanResponse:
    """Get user's subscription plan."""
    init_db()
    plan = get_user_plan(user_id)
    user = get_or_create_user(user_id=user_id)
    return UserPlanResponse(user_id=user_id, plan=plan, created_at=user["created_at"])


@app.post("/api/user/{user_id}/upgrade")
async def upgrade_user_endpoint(user_id: str) -> UpgradeResponse:
    """Upgrade user to premium plan."""
    init_db()
    success = upgrade_to_premium(user_id)
    if not success:
        raise HTTPException(status_code=404, detail="User not found")
    return UpgradeResponse(success=True, message="Upgraded to premium", plan="premium")


@app.post("/api/premium/coach", response_model=PremiumScoreResponse)
async def get_premium_coaching(
    user_id: str = Query(...),
    resume_text: str = Query(...),
    jd_text: str = Query(...),
    ats_score: float = Query(...),
    matched_keywords: str = Query(...),
    missing_keywords: str = Query(...),
) -> PremiumScoreResponse:
    """
    Get AI recruiter coaching for premium users.
    
    This endpoint requires premium plan.
    Query parameters:
    - user_id: User identifier
    - resume_text: Resume content
    - jd_text: Job description content
    - ats_score: ATS match score (0-100)
    - matched_keywords: JSON array of matched keywords
    - missing_keywords: JSON array of missing keywords
    """
    init_db()
    
    # Check if user exists and is premium
    plan = get_user_plan(user_id)
    if plan != "premium":
        raise HTTPException(status_code=403, detail="This feature requires premium plan")
    
    # Parse JSON keywords
    import json
    try:
        matched_kw = json.loads(matched_keywords)
        missing_kw = json.loads(missing_keywords)
    except json.JSONDecodeError:
        matched_kw = []
        missing_kw = []
    
    # Track API usage
    track_premium_api_call(user_id)
    
    # Get coaching from LLM
    try:
        coach = get_coach()
        coaching_dict = coach.coach_resume(
            resume_text=resume_text,
            jd_text=jd_text,
            ats_score=ats_score,
            matched_keywords=matched_kw,
            missing_keywords=missing_kw,
        )
        coaching = CoachingResponse(**coaching_dict)
        
        # Save to database
        save_analysis(
            user_id=user_id,
            resume_text=resume_text,
            jd_text=jd_text,
            ats_score=ats_score,
            matched_keywords=matched_kw,
            missing_keywords=missing_kw,
            coaching_summary=coaching_dict,
        )
        
        return PremiumScoreResponse(
            overall_score=ats_score,
            matched_keywords=matched_kw,
            missing_keywords=missing_kw,
            total_jd_keywords=len(matched_kw) + len(missing_kw),
            total_matched=len(matched_kw),
            resume_preview=resume_text[:300],
            jd_preview=jd_text[:300],
            coaching=coaching,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Coaching failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
