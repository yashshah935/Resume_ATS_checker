'use client'

import { FormattingIssue } from '@/utils/formattingChecker'

interface FormattingIssuesProps {
  issues: FormattingIssue[]
}

export default function FormattingIssuesComponent({ issues }: FormattingIssuesProps) {
  if (!issues || issues.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✅</span>
          <p className="text-green-800 font-medium">No formatting issues detected!</p>
        </div>
      </div>
    )
  }

  const errors = issues.filter(i => i.type === 'error')
  const warnings = issues.filter(i => i.type === 'warning')

  return (
    <div className="space-y-3">
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="font-semibold text-red-900 flex items-center gap-2 mb-3">
            <span className="text-xl">🔴</span>
            Issues ({errors.length})
          </h4>
          <div className="space-y-2">
            {errors.map((issue, idx) => (
              <div key={idx} className="flex gap-3 text-sm text-red-800">
                <span className="mt-0.5">•</span>
                <span>{issue.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="font-semibold text-amber-900 flex items-center gap-2 mb-3">
            <span className="text-xl">⚠️</span>
            Warnings ({warnings.length})
          </h4>
          <div className="space-y-2">
            {warnings.map((issue, idx) => (
              <div key={idx} className="flex gap-3 text-sm text-amber-800">
                <span className="mt-0.5">•</span>
                <span>{issue.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
          <span>💡</span> Quick Tips
        </h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Use clean, simple formatting (no tables or images)</li>
          <li>• Include clear section headers (Experience, Education, Skills)</li>
          <li>• Use bullet points instead of long paragraphs</li>
          <li>• Avoid special characters and complex symbols</li>
        </ul>
      </div>
    </div>
  )
}
