export interface FormattingIssue {
  type: 'warning' | 'error'
  message: string
  severity: 'low' | 'medium' | 'high'
}

/**
 * Analyze resume text for common ATS formatting issues
 */
export function detectFormattingIssues(resumeText: string): FormattingIssue[] {
  const issues: FormattingIssue[] = []

  if (!resumeText || resumeText.trim().length === 0) {
    return issues
  }

  const text = resumeText.trim()

  // 1. Check for excessive special characters (may indicate formatting issues)
  const specialCharCount = (text.match(/[^a-zA-Z0-9\s\.\,\-\:\(\)\/]/g) || []).length
  const specialCharRatio = specialCharCount / text.length
  if (specialCharRatio > 0.15) {
    issues.push({
      type: 'warning',
      message: 'Resume contains many special characters. Some ATS systems struggle with complex formatting.',
      severity: 'medium',
    })
  }

  // 2. Check for very short text (may be parsing error)
  if (text.length < 200) {
    issues.push({
      type: 'error',
      message: 'Resume text is very short. May be a PDF parsing error.',
      severity: 'high',
    })
  }

  // 3. Check for excessive blank lines (odd spacing/formatting)
  const blankLines = (text.match(/\n\s*\n/g) || []).length
  if (blankLines > (text.split('\n').length * 0.3)) {
    issues.push({
      type: 'warning',
      message: 'Resume has excessive blank lines. Try to tighten up spacing.',
      severity: 'low',
    })
  }

  // 4. Check for common ATS-problematic words/patterns
  const atsProblems = [
    /table/i, // Tables not parsed well
    /figure|fig\./i, // Images/figures
    /image|image file/i,
    /chart|graph/i,
  ]

  const foundProblems = atsProblems.filter(pattern => pattern.test(text))
  if (foundProblems.length > 0) {
    issues.push({
      type: 'warning',
      message: 'Resume may contain tables, images, or charts. ATS systems may not parse these correctly.',
      severity: 'high',
    })
  }

  // 5. Check for very long paragraphs (ATS prefers structure)
  const lines = text.split('\n')
  const longLines = lines.filter(line => line.length > 200)
  if (longLines.length > (lines.length * 0.2)) {
    issues.push({
      type: 'warning',
      message: 'Some lines are very long. Break them up with bullet points.',
      severity: 'low',
    })
  }

  // 6. Check for lack of standard resume sections
  const sections = [
    /experience|employment|work history/i,
    /education|schooling|degree/i,
    /skill|technical|competenc/i,
  ]

  const foundSections = sections.filter(pattern => pattern.test(text))
  if (foundSections.length < 2) {
    issues.push({
      type: 'warning',
      message: 'Resume may be missing standard sections (Experience, Education, Skills). Add clear headers.',
      severity: 'medium',
    })
  }

  return issues
}

/**
 * Get severity score (0-100) based on formatting issues
 */
export function getFormattingSeverityScore(issues: FormattingIssue[]): number {
  if (issues.length === 0) return 100

  const errorCount = issues.filter(i => i.type === 'error').length
  const highSeverity = issues.filter(i => i.severity === 'high').length
  const mediumSeverity = issues.filter(i => i.severity === 'medium').length

  // Deduct points for each issue
  let deduction = 0
  deduction += errorCount * 15
  deduction += highSeverity * 10
  deduction += mediumSeverity * 5

  return Math.max(0, 100 - deduction)
}
