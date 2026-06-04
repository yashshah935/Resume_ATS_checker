'use client'

import { useState, useEffect } from 'react'
import PDFDropZone from '@/components/PDFDropZone'
import FormattingIssuesComponent from '@/components/FormattingIssues'
import PremiumCTA from '@/components/PremiumCTA'
import CoachingSummary from '@/components/CoachingSummary'
import { detectFormattingIssues, FormattingIssue } from '@/utils/formattingChecker'
import { ScoreResult } from '@/types'
import { premiumService, CoachingResponse } from '@/services/premiumService'

export default function FreeTierPage() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescText, setJobDescText] = useState('')
  const [score, setScore] = useState<ScoreResult | null>(null)
  const [formattingIssues, setFormattingIssues] = useState<FormattingIssue[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'upload' | 'jd' | 'results'>('upload')
  
  // Premium states
  const [userId, setUserId] = useState<string | null>(null)
  const [isPremium, setIsPremium] = useState(false)
  const [showPremiumCTA, setShowPremiumCTA] = useState(false)
  const [coaching, setCoaching] = useState<CoachingResponse | null>(null)
  const [isLoadingCoaching, setIsLoadingCoaching] = useState(false)

  // Initialize user on component mount
  useEffect(() => {
    const initializeUser = async () => {
      try {
        const user = await premiumService.getOrCreateUser()
        setUserId(user.user_id)
        const premium = await premiumService.isPremium(user.user_id)
        setIsPremium(premium)
      } catch (err) {
        console.error('Failed to initialize user:', err)
      }
    }

    initializeUser()
  }, [])

  const handleResumeSelect = (text: string, filename: string) => {
    setResumeText(text)
    const issues = detectFormattingIssues(text)
    setFormattingIssues(issues)
    setStep('jd')
    setError('')
  }

  const handleJDSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!jobDescText.trim()) {
      setError('Please enter a job description')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('http://localhost:8000/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_text: resumeText,
          jd_text: jobDescText,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        let errorMessage = 'Error calculating score'
        if (typeof data.detail === 'string') {
          errorMessage = data.detail
        } else if (Array.isArray(data.detail)) {
          errorMessage = data.detail[0]?.msg || 'Validation error'
        }
        setError(errorMessage)
      } else {
        setScore(data)
        setStep('results')
        // Show premium CTA if user is not premium
        if (!isPremium) {
          setShowPremiumCTA(true)
        }
      }
    } catch (err) {
      setError('Network error. Make sure backend is running on http://localhost:8000')
    } finally {
      setLoading(false)
    }
  }

  const handleGetCoaching = async () => {
    if (!score || !userId) return

    setIsLoadingCoaching(true)
    try {
      const response = await premiumService.getCoaching(
        userId,
        resumeText,
        jobDescText,
        score.overall_score,
        score.matched_keywords,
        score.missing_keywords
      )
      setCoaching(response.coaching)
    } catch (err) {
      setError(`Failed to get coaching: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsLoadingCoaching(false)
    }
  }

  const handleUpgradeToPremium = async () => {
    if (!userId) return

    try {
      await premiumService.upgradeToPremium(userId)
      setIsPremium(true)
      setShowPremiumCTA(false)
    } catch (err) {
      setError(`Failed to upgrade: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const handleReset = () => {
    setResumeText('')
    setJobDescText('')
    setScore(null)
    setFormattingIssues([])
    setError('')
    setStep('upload')
    setCoaching(null)
    setShowPremiumCTA(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white py-12 px-4 shadow-lg">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-5xl font-bold mb-4">Resume ATS Checker</h1>
          <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
            Optimize your resume to pass ATS systems. Upload your PDF and get instant feedback on keyword matches.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto max-w-4xl px-4 py-12">
        {step === 'upload' && (
          <div className="space-y-8">
            {/* Upload Section */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 px-8 py-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span className="text-3xl">📄</span>
                  Step 1: Upload Your Resume
                </h2>
              </div>
              <div className="p-8">
                <PDFDropZone onFileSelect={handleResumeSelect} disabled={loading} loading={loading} />
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-indigo-500">
                <div className="text-3xl mb-3">⚡</div>
                <h3 className="font-bold text-gray-900 mb-2">Instant Analysis</h3>
                <p className="text-gray-600 text-sm">Get your ATS score in seconds with detailed keyword analysis</p>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
                <div className="text-3xl mb-3">🎯</div>
                <h3 className="font-bold text-gray-900 mb-2">Keyword Matching</h3>
                <p className="text-gray-600 text-sm">See which keywords you have and which ones you're missing</p>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
                <div className="text-3xl mb-3">✨</div>
                <h3 className="font-bold text-gray-900 mb-2">ATS Friendly</h3>
                <p className="text-gray-600 text-sm">Get tips to make your resume more ATS-compatible</p>
              </div>
            </div>
          </div>
        )}

        {step === 'jd' && (
          <div className="space-y-8">
            {/* Resume Info */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <span className="text-3xl">✅</span>
                <div>
                  <h3 className="font-bold text-green-900">Resume Uploaded Successfully</h3>
                  <p className="text-green-800 text-sm mt-1">
                    {resumeText.length} characters detected
                  </p>
                </div>
              </div>
            </div>

            {/* Formatting Issues */}
            {formattingIssues.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Resume Formatting Check</h3>
                <FormattingIssuesComponent issues={formattingIssues} />
              </div>
            )}

            {/* Job Description Form */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 px-8 py-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span className="text-3xl">📋</span>
                  Step 2: Paste Job Description
                </h2>
              </div>
              <div className="p-8">
                <form onSubmit={handleJDSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Job Description
                    </label>
                    <textarea
                      value={jobDescText}
                      onChange={(e) => setJobDescText(e.target.value)}
                      placeholder="Paste the job description here..."
                      className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent resize-none"
                      disabled={loading}
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-800">
                        <span className="font-bold">Error:</span> {error}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-4 rounded-lg transition"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Analyzing...
                        </span>
                      ) : (
                        'Calculate ATS Score'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={loading}
                      className="px-6 border border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-4 rounded-lg transition disabled:opacity-50"
                    >
                      Back
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {step === 'results' && score && (
          <div className="space-y-8">
            {/* Score Display */}
            <div className="relative">
              <div className={`
                bg-gradient-to-br ${
                  score.overall_score >= 75
                    ? 'from-green-500 to-emerald-600'
                    : score.overall_score >= 50
                    ? 'from-amber-500 to-orange-600'
                    : 'from-red-500 to-rose-600'
                } text-white rounded-2xl shadow-2xl p-12 text-center
              `}>
                <div className="text-7xl font-bold mb-2">
                  {Math.round(score.overall_score)}%
                </div>
                <div className="text-2xl font-semibold mb-6 opacity-90">
                  {score.overall_score >= 75
                    ? '🎉 Strong Match'
                    : score.overall_score >= 50
                    ? '📈 Moderate Match'
                    : '⚠️ Needs Work'}
                </div>
                
                {/* Progress Bar */}
                <div className="h-3 bg-white bg-opacity-30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-500"
                    style={{ width: `${score.overall_score}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Matched Keywords */}
            {score.matched_keywords && score.matched_keywords.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-6">
                  <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span>✅</span>
                    Found {score.matched_keywords.length} Keywords
                  </h3>
                </div>
                <div className="p-8">
                  <div className="flex flex-wrap gap-3">
                    {score.matched_keywords.slice(0, 20).map((kw) => (
                      <span
                        key={kw}
                        className="px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-semibold border border-green-300"
                      >
                        {kw}
                      </span>
                    ))}
                    {score.matched_keywords.length > 20 && (
                      <span className="px-4 py-2 text-gray-600 font-semibold text-sm">
                        +{score.matched_keywords.length - 20} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Missing Keywords */}
            {score.missing_keywords && score.missing_keywords.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-amber-500 to-orange-600 px-8 py-6">
                  <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span>⚠️</span>
                    Missing {score.missing_keywords.length} Keywords
                  </h3>
                </div>
                <div className="p-8">
                  <p className="text-gray-700 mb-4 font-medium">
                    Add these keywords to improve your match score:
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {score.missing_keywords.slice(0, 20).map((kw) => (
                      <span
                        key={kw}
                        className="px-4 py-2 bg-amber-100 text-amber-800 rounded-full text-sm font-semibold border border-amber-300"
                      >
                        {kw}
                      </span>
                    ))}
                    {score.missing_keywords.length > 20 && (
                      <span className="px-4 py-2 text-gray-600 font-semibold text-sm">
                        +{score.missing_keywords.length - 20} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Premium Coaching Section */}
            {isPremium && (
              <>
                {coaching ? (
                  <>
                    <CoachingSummary coaching={coaching} />
                  </>
                ) : (
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-2xl p-8">
                    <div className="flex items-start gap-4 mb-4">
                      <span className="text-3xl">✨</span>
                      <div className="flex-1">
                        <h3 className="font-bold text-purple-900 text-lg mb-2">Get AI Recruiter Coaching</h3>
                        <p className="text-purple-800 mb-4">
                          Unlock personalized feedback from an AI recruiter. Get gap analysis, rewrite suggestions, and an action plan to improve your resume.
                        </p>
                        <button
                          onClick={handleGetCoaching}
                          disabled={isLoadingCoaching}
                          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-lg transition"
                        >
                          {isLoadingCoaching ? 'Generating...' : 'Get Coaching Now'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Tips */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                <span>💡</span> Tips to Improve Your Score
              </h3>
              <ul className="space-y-3 text-blue-900">
                <li className="flex gap-3">
                  <span>•</span>
                  <span>Add the missing keywords naturally throughout your resume</span>
                </li>
                <li className="flex gap-3">
                  <span>•</span>
                  <span>Use exact phrases from the job description when possible</span>
                </li>
                <li className="flex gap-3">
                  <span>•</span>
                  <span>Include relevant projects, achievements, and metrics</span>
                </li>
                <li className="flex gap-3">
                  <span>•</span>
                  <span>Use clean formatting with clear section headers</span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleReset}
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition shadow-lg"
              >
                Check Another Resume
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Premium CTA Modal */}
      <PremiumCTA
        isOpen={showPremiumCTA}
        onClose={() => setShowPremiumCTA(false)}
        onUpgrade={handleUpgradeToPremium}
        atsScore={score?.overall_score || 0}
      />

      {/* Footer */}
      <div className="bg-gray-900 text-gray-300 py-8 mt-16">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <p className="text-sm">
            © 2026 Resume ATS Checker. Free tool to help you optimize your resume.
          </p>
        </div>
      </div>
    </div>
  )
}
