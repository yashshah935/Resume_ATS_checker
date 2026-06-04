'use client'

import { useState } from 'react'

interface ScoreFormProps {
  onSubmit: (resumeText: string, jdText: string) => void
  loading: boolean
}

export default function ScoreForm({ onSubmit, loading }: ScoreFormProps) {
  const [resumeText, setResumeText] = useState('')
  const [jdText, setJdText] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!resumeText.trim() || !jdText.trim()) {
      alert('Please fill in both fields')
      return
    }
    onSubmit(resumeText, jdText)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Resume Text
        </label>
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Paste your resume content here..."
          className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent resize-none"
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Job Description
        </label>
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the job description here..."
          className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent resize-none"
          disabled={loading}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition"
      >
        {loading ? 'Analyzing...' : 'Calculate Score'}
      </button>
    </form>
  )
}
