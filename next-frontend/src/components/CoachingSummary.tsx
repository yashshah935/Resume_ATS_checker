'use client';

import React from 'react';
import {
  ExclamationTriangleIcon,
  CheckCircleIcon,
  LightBulbIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid';

interface CoachingData {
  gap_analysis: string;
  rewrite_suggestions: string[];
  strengths: string[];
  action_items: string[];
}

interface CoachingSummaryProps {
  coaching: CoachingData;
  isLoading?: boolean;
}

export default function CoachingSummary({ coaching, isLoading = false }: CoachingSummaryProps) {
  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4 p-6 bg-white rounded-lg border border-gray-200">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-3 bg-gray-100 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Gap Analysis */}
      <div className="p-6 bg-gradient-to-br from-red-50 to-orange-50 rounded-lg border border-red-100">
        <div className="flex items-start gap-3 mb-3">
          <ExclamationTriangleIcon className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-red-900">Key Gaps to Address</h3>
            <p className="text-red-700 mt-1">{coaching.gap_analysis}</p>
          </div>
        </div>
      </div>

      {/* Strengths */}
      <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
        <div className="flex items-start gap-3 mb-4">
          <CheckCircleIcon className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
          <h3 className="text-lg font-semibold text-green-900">Your Strengths</h3>
        </div>
        <ul className="space-y-2 ml-9">
          {coaching.strengths.map((strength, idx) => (
            <li key={idx} className="text-green-800 flex items-start gap-2">
              <span className="text-green-600 font-bold mt-0.5">•</span>
              <span>{strength}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Rewrite Suggestions */}
      <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
        <div className="flex items-start gap-3 mb-4">
          <LightBulbIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
          <h3 className="text-lg font-semibold text-blue-900">Rewrite Suggestions</h3>
        </div>
        <ul className="space-y-3 ml-9">
          {coaching.rewrite_suggestions.map((suggestion, idx) => (
            <li key={idx} className="text-blue-800 bg-white bg-opacity-50 p-3 rounded border border-blue-200">
              {suggestion}
            </li>
          ))}
        </ul>
      </div>

      {/* Action Items */}
      <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-100">
        <div className="flex items-start gap-3 mb-4">
          <SparklesIcon className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
          <h3 className="text-lg font-semibold text-purple-900">Your Action Plan</h3>
        </div>
        <ol className="space-y-2 ml-9 list-decimal">
          {coaching.action_items.map((item, idx) => (
            <li key={idx} className="text-purple-800">
              {item}
            </li>
          ))}
        </ol>
      </div>

      {/* Premium badge */}
      <div className="flex items-center justify-center gap-2 pt-4 text-sm text-gray-600">
        <span className="inline-block px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full font-semibold">
          ✨ Premium AI Coaching
        </span>
      </div>
    </div>
  );
}
