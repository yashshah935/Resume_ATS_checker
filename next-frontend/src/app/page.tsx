'use client'

import { useState } from 'react'
import Link from 'next/link'
import ScoreForm from '@/components/ScoreForm'
import ScoreResult from '@/components/ScoreResult'
import { ScoreResult as ScoreResultType } from '@/types'

export default function Home() {
  const [score, setScore] = useState<ScoreResultType | null>(null)
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (resumeText: string, jdText: string) => {
    setLoading(true)
    setError('')
    setScore(null)
    try {
      const response = await fetch('http://localhost:8000/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_text: resumeText,
          jd_text: jdText,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle error response from backend
        // data.detail could be a string or array of validation errors
        let errorMessage = 'Error calculating score'
        
        if (typeof data.detail === 'string') {
          errorMessage = data.detail
        } else if (Array.isArray(data.detail)) {
          // Extract first error message from validation errors
          errorMessage = data.detail[0]?.msg || 'Validation error'
        }
        
        setError(errorMessage)
        setScore(null)
      } else {
        // Success response
        setScore(data)
        setError('')
      }
    } catch (err) {
      setError('Network error. Make sure backend is running on http://localhost:8000')
      setScore(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="flex justify-between items-center mb-12">
          <div className="text-center flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Resume ATS Checker
            </h1>
            <p className="text-gray-600">
              Check your resume compatibility with job descriptions
            </p>
          </div>
          <div className="ml-4">
            <Link
              href="/free"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition shadow-lg whitespace-nowrap"
            >
              Try Free Version →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <ScoreForm onSubmit={handleSubmit} loading={loading} />
          </div>

          <div>
            {score || error ? (
              <ScoreResult result={score} error={error} />
            ) : !loading ? (
              <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                <p className="text-gray-500">Results will appear here</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                <p className="mt-4 text-gray-600">Analyzing...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
