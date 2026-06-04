'use client'

import { ScoreResult } from '@/types'

interface ScoreDisplayProps {
  result: ScoreResult
  formattingIssues: FormattingIssue[]
}

export interface FormattingIssue {
  type: 'warning' | 'error'
  message: string
}

export default function ScoreDisplay({
  result,
  formattingIssues,
}: ScoreDisplayProps) {
  const score = result.overall_score
  const scoreColor =
    score >= 75
      ? 'from-green-500 to-green-600'
      : score >= 50
        ? 'from-yellow-500 to-yellow-600'
        : 'from-red-500 to-red-600'

  const getScoreLevel = (s: number) => {
    if (s >= 75) return 'Strong Match'
    if (s >= 50) return 'Moderate Match'
    return 'Needs Work'
  }

  return (
    <div className="space-y-6">
      {/* Score Display */}
      <div className={`bg-gradient-to-r ${scoreColor} rounded-xl p-8 text-white shadow-lg`}>
        <div className="text-center">
          <div className="text-6xl font-bold mb-2">
            {Math.round(score)}%
          </div>
          <p className="text-lg opacity-90">{getScoreLevel(score)}</p>
          <div className="mt-4 h-2 bg-white bg-opacity-30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white"
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </div>

      {/* Matched Keywords */}
      {result.matched_keywords && result.matched_keywords.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">✅</span>
            <h3 className="font-semibold text-gray-900">
              Found {result.matched_keywords.length} Keywords
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.matched_keywords.slice(0, 12).map((kw) => (
              <span
                key={kw}
                className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"
              >
                {kw}
              </span>
            ))}
            {result.matched_keywords.length > 12 && (
              <span className="px-3 py-1 text-gray-600 text-sm">
                +{result.matched_keywords.length - 12} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Missing Keywords */}
      {result.missing_keywords && result.missing_keywords.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">⚠️</span>
            <h3 className="font-semibold text-gray-900">
              Missing {result.missing_keywords.length} Keywords
            </h3>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            Add these to improve your match score:
          </p>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex flex-wrap gap-2">
              {result.missing_keywords.slice(0, 12).map((kw) => (
                <span
                  key={kw}
                  className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium"
                >
                  {kw}
                </span>
              ))}
            </div>
            {result.missing_keywords.length > 12 && (
              <p className="text-sm text-gray-600 mt-3">
                +{result.missing_keywords.length - 12} more missing keywords
              </p>
            )}
          </div>
        </div>
      )}

      {/* Formatting Issues */}
      {formattingIssues.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
          <h4 className="font-semibold text-blue-900 flex items-center gap-2">
            <span>🔍</span> Formatting Issues
          </h4>
          <div className="space-y-1">
            {formattingIssues.map((issue, idx) => (
              <div key={idx} className="flex gap-2 text-sm">
                <span className={issue.type === 'error' ? '🔴' : '🟡'}>
                </span>
                <span
                  className={
                    issue.type === 'error'
                      ? 'text-red-700'
                      : 'text-yellow-700'
                  }
                >
                  {issue.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Improvement Tips */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <h4 className="font-semibold text-indigo-900 mb-2 flex items-center gap-2">
          <span>💡</span> Tips to Improve
        </h4>
        <ul className="text-sm text-indigo-800 space-y-1">
          <li>• Use exact phrases from the job description</li>
          <li>• Highlight relevant skills and experience</li>
          <li>• Use consistent formatting and spacing</li>
          <li>• Include metrics and quantifiable achievements</li>
        </ul>
      </div>
    </div>
  )
}
