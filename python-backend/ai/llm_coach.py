"""LLM-based recruiter coaching for premium users."""
import json
import os
from typing import Dict, List, Optional
from enum import Enum


class LLMProvider(Enum):
    """Supported LLM providers."""
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    MOCK = "mock"  # For testing without API keys


class RecruiterCoach:
    """
    AI recruiter coach powered by LLM.
    Analyzes resume vs JD and provides coaching.
    """

    def __init__(self, provider: str = "openai"):
        """Initialize coach with specified LLM provider."""
        self.provider = provider
        self.api_key = os.getenv(f"{provider.upper()}_API_KEY")

        if provider == "openai" and not self.api_key:
            raise ValueError(f"Missing {provider.upper()}_API_KEY environment variable")

    def coach_resume(
        self,
        resume_text: str,
        jd_text: str,
        ats_score: float,
        matched_keywords: List[str],
        missing_keywords: List[str],
    ) -> Dict:
        """
        Get AI coaching summary for resume improvement.

        Returns:
        {
            "gap_analysis": "string",
            "rewrite_suggestions": ["suggestion1", "suggestion2", "suggestion3"],
            "strengths": ["strength1", "strength2", ...],
            "action_items": ["action1", "action2", "action3"]
        }
        """
        if self.provider == "mock":
            return self._mock_coach(ats_score, matched_keywords, missing_keywords)

        if self.provider == "openai":
            return self._openai_coach(
                resume_text, jd_text, ats_score, matched_keywords, missing_keywords
            )

        if self.provider == "anthropic":
            return self._anthropic_coach(
                resume_text, jd_text, ats_score, matched_keywords, missing_keywords
            )

        raise ValueError(f"Unsupported LLM provider: {self.provider}")

    def _openai_coach(
        self,
        resume_text: str,
        jd_text: str,
        ats_score: float,
        matched_keywords: List[str],
        missing_keywords: List[str],
    ) -> Dict:
        """Use OpenAI GPT-4 for coaching."""
        try:
            from openai import OpenAI
        except ImportError:
            raise ImportError("Install openai: pip install openai")

        client = OpenAI(api_key=self.api_key)

        prompt = self._build_coaching_prompt(
            resume_text, jd_text, ats_score, matched_keywords, missing_keywords
        )

        response = client.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1000,
        )

        response_text = response.choices[0].message.content

        # Parse JSON response
        try:
            # Try to extract JSON from response
            if "```json" in response_text:
                json_str = response_text.split("```json")[1].split("```")[0]
            elif "{" in response_text:
                json_str = response_text[response_text.index("{") : response_text.rindex("}") + 1]
            else:
                json_str = response_text

            coaching = json.loads(json_str)
            return self._validate_coaching_response(coaching)
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            return self._parse_text_response(response_text, missing_keywords)

    def _anthropic_coach(
        self,
        resume_text: str,
        jd_text: str,
        ats_score: float,
        matched_keywords: List[str],
        missing_keywords: List[str],
    ) -> Dict:
        """Use Anthropic Claude for coaching."""
        try:
            import anthropic
        except ImportError:
            raise ImportError("Install anthropic: pip install anthropic")

        client = anthropic.Anthropic(api_key=self.api_key)

        prompt = self._build_coaching_prompt(
            resume_text, jd_text, ats_score, matched_keywords, missing_keywords
        )

        response = client.messages.create(
            model="claude-3-sonnet-20240229",
            max_tokens=1000,
            messages=[{"role": "user", "content": prompt}],
        )

        response_text = response.content[0].text

        # Parse JSON response
        try:
            if "```json" in response_text:
                json_str = response_text.split("```json")[1].split("```")[0]
            elif "{" in response_text:
                json_str = response_text[response_text.index("{") : response_text.rindex("}") + 1]
            else:
                json_str = response_text

            coaching = json.loads(json_str)
            return self._validate_coaching_response(coaching)
        except json.JSONDecodeError:
            return self._parse_text_response(response_text, missing_keywords)

    def _build_coaching_prompt(
        self,
        resume_text: str,
        jd_text: str,
        ats_score: float,
        matched_keywords: List[str],
        missing_keywords: List[str],
    ) -> str:
        """Build the prompt for the LLM."""
        return f"""You are an expert recruiter with 20+ years of experience recruiting for tech roles.

A candidate submitted their resume for this job:

---
JOB DESCRIPTION:
{jd_text[:2000]}  # Limit to 2000 chars
---

---
CANDIDATE RESUME:
{resume_text[:2000]}  # Limit to 2000 chars
---

RESUME ANALYSIS:
- ATS Match Score: {ats_score:.1f}%
- Keywords Found: {', '.join(matched_keywords[:10])}
- Keywords Missing: {', '.join(missing_keywords[:10])}

Your job is to provide coaching to help this candidate improve their resume.

Provide your response as JSON with these exact keys:
{{
    "gap_analysis": "2-3 sentence summary of the main gaps between resume and job requirements",
    "rewrite_suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
    "strengths": ["strength 1 shown in resume", "strength 2", "strength 3"],
    "action_items": ["action 1 to improve match", "action 2", "action 3"]
}}

Be specific, actionable, and encouraging. Focus on what matters for THIS specific job."""

    def _validate_coaching_response(self, coaching: Dict) -> Dict:
        """Validate and clean coaching response."""
        required_keys = ["gap_analysis", "rewrite_suggestions", "strengths", "action_items"]
        validated = {}

        for key in required_keys:
            if key in coaching:
                value = coaching[key]
                if isinstance(value, list):
                    validated[key] = [str(item).strip() for item in value[:3]]
                else:
                    validated[key] = str(value).strip()
            else:
                # Provide defaults if keys missing
                if key == "gap_analysis":
                    validated[key] = "Review the job requirements and highlight key differences."
                else:
                    validated[key] = ["See coaching above for details."] * 3

        return validated

    def _parse_text_response(self, response_text: str, missing_keywords: List[str]) -> Dict:
        """Fallback: Parse plain text response into coaching structure."""
        return {
            "gap_analysis": response_text[:300],
            "rewrite_suggestions": [
                f"Add {missing_keywords[0] if missing_keywords else 'missing keywords'} to your experience",
                "Highlight quantifiable achievements and metrics",
                "Use action verbs and specific examples",
            ],
            "strengths": [
                "Strong technical foundation demonstrated",
                "Clear career progression shown",
            ],
            "action_items": [
                f"Research the {missing_keywords[0] if missing_keywords else 'job'} requirements",
                "Update resume with relevant projects",
                "Practice explaining your experience",
            ],
        }

    def _mock_coach(
        self, ats_score: float, matched_keywords: List[str], missing_keywords: List[str]
    ) -> Dict:
        """Generate mock coaching for testing without API calls."""
        return {
            "gap_analysis": f"You have a {ats_score:.0f}% match. The main gaps are in {missing_keywords[0] if missing_keywords else 'specialized skills'}. "
            f"You're strong in {matched_keywords[0] if matched_keywords else 'foundational skills'}, which is great.",
            "rewrite_suggestions": [
                f"Add concrete experience with {missing_keywords[0] if missing_keywords else 'the required tools'}",
                "Include metrics and business impact of your projects",
                f"Highlight any {missing_keywords[1] if len(missing_keywords) > 1 else 'relevant'} certifications or training",
            ],
            "strengths": [
                f"{matched_keywords[0].title() if matched_keywords else 'Technical skills'} is clearly demonstrated",
                "Good progression shown in your roles",
                "Strong communication in your descriptions",
            ],
            "action_items": [
                f"Learn {missing_keywords[0] if missing_keywords else 'the missing technology'} if possible",
                f"Rewrite experience section to emphasize {missing_keywords[1] if len(missing_keywords) > 1 else 'impact'}",
                "Get feedback from a peer or mentor",
            ],
        }


def get_coach(provider: str = "openai") -> RecruiterCoach:
    """Factory function to get a coach instance."""
    # Default to mock if API key not set
    env_key = f"{provider.upper()}_API_KEY"
    if not os.getenv(env_key):
        provider = "mock"
    return RecruiterCoach(provider=provider)
