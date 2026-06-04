"""Shared data contracts between frontend and backend."""
from pydantic import BaseModel
from typing import List


class MatchRequest(BaseModel):
    """Request payload for score matching."""
    resume_text: str  # extracted resume text
    jd_text: str  # job description text


class ScoreResult(BaseModel):
    """ATS score result returned from backend."""
    overall_score: float  # 0-100
    matched_keywords: List[str]
    missing_keywords: List[str]
    total_jd_keywords: int
    total_matched: int
    resume_preview: str
    jd_preview: str

