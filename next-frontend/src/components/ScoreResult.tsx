'use client'

import { ScoreResult } from '@/types'

interface ResultProps {
  result: ScoreResult | null
  error?: string
}

export default function ScoreResultComponent({ result, error }: ResultProps) {
  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <div className="text-6xl font-bold text-red-600 mb-2">⚠️</div>
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      </div>
    )
  }

  if (!result || result.overall_score === undefined) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <p className="text-gray-500">No results yet</p>
      </div>
    )
  }

  const scorePercentage = result.overall_score
  const scoreColor =
    scorePercentage >= 70
      ? 'text-green-600'
      : scorePercentage >= 40
        ? 'text-yellow-600'
        : 'text-red-600'

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="text-center mb-8">
        <div className={`text-6xl font-bold ${scoreColor} mb-2`}>
          {scorePercentage.toFixed(1)}%
        </div>
        <p className="text-gray-600">Match Score</p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-green-700 mb-2">
            ✓ Matched Keywords ({result.matched_keywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.matched_keywords?.slice(0, 15).map((kw) => (
              <span
                key={kw}
                className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
              >
                {kw}
              </span>
            ))}
            {result.matched_keywords && result.matched_keywords.length > 15 && (
              <span className="px-3 py-1 text-gray-500 text-sm">
                +{result.matched_keywords.length - 15} more
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-red-700 mb-2">
            ✗ Missing Keywords ({result.missing_keywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.missing_keywords?.slice(0, 15).map((kw) => (
              <span
                key={kw}
                className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
              >
                {kw}
              </span>
            ))}
            {result.missing_keywords && result.missing_keywords.length > 15 && (
              <span className="px-3 py-1 text-gray-500 text-sm">
                +{result.missing_keywords.length - 15} more
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Tip: Add the missing keywords to your resume to improve your score!
          </p>
        </div>
      </div>
    </div>
  )
}
