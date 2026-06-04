'use client'

import { useState, useRef } from 'react'

interface PDFDropZoneProps {
  onFileSelect: (text: string, filename: string) => void
  disabled?: boolean
  loading?: boolean
}

export default function PDFDropZone({
  onFileSelect,
  disabled = false,
  loading = false,
}: PDFDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>('')

  const handleFile = async (file: File) => {
    setError('')

    const isPdf = file.name.toLowerCase().endsWith('.pdf')
    const isTxt = file.name.toLowerCase().endsWith('.txt')

    if (!isPdf && !isTxt) {
      setError('Please upload a PDF or TXT file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File is too large (max 10MB)')
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('http://localhost:8000/api/upload-resume', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json()
        setError(
          data.detail || 'Failed to extract text from file'
        )
        return
      }

      const data = await response.json()
      onFileSelect(data.text, data.filename)
    } catch (err) {
      setError('Error reading file. Make sure backend is running.')
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && !loading && fileInputRef.current?.click()}
      className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition cursor-pointer ${
        isDragOver
          ? 'border-indigo-500 bg-indigo-100 shadow-lg scale-105'
          : 'border-gray-300 bg-gradient-to-br from-white to-gray-50 hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-md'
      } ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt"
        onChange={handleInputChange}
        disabled={disabled || loading}
        className="hidden"
      />

      <div className="space-y-4">
        <div className="text-6xl animate-bounce">📄</div>
        <div>
          <p className="text-2xl font-bold text-gray-900">
            {loading ? 'Processing...' : 'Drop your resume here'}
          </p>
          <p className="text-base text-gray-600 mt-2">
            {loading ? 'Extracting text from PDF...' : 'or click to select a file'}
          </p>
        </div>
        <p className="text-sm text-gray-500 font-medium">
          PDF or TXT • Max 10MB
        </p>
      </div>

      {loading && (
        <div className="mt-6 flex justify-center">
          <div className="w-6 h-6 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-300 rounded-lg">
          <p className="text-red-700 font-semibold">⚠️ Error</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}
    </div>
  )
}
