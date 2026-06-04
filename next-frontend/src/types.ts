export interface ScoreResult {
  overall_score: number
  matched_keywords: string[]
  missing_keywords: string[]
  total_jd_keywords: number
  total_matched: number
  resume_preview: string
  jd_preview: string
}
