'use client';

import React, { useState } from 'react';
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/solid';
import Link from 'next/link';

interface PremiumCTAProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  atsScore: number;
}

export default function PremiumCTA({ isOpen, onClose, onUpgrade, atsScore }: PremiumCTAProps) {
  const [isUpgrading, setIsUpgrading] = useState(false);

  if (!isOpen) return null;

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    try {
      await onUpgrade();
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
          <div className="flex items-center gap-2 mb-2">
            <SparklesIcon className="w-6 h-6" />
            <h2 className="text-2xl font-bold">Unlock Premium Coaching</h2>
          </div>
          <p className="text-purple-100">Get personalized AI recruiter feedback</p>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-900">
              Your resume scored <span className="font-bold">{Math.round(atsScore)}%</span> match on the free ATS scan.
            </p>
          </div>

          <h3 className="font-semibold text-gray-900 mb-3">Premium features include:</h3>
          <ul className="space-y-3 mb-6">
            {[
              {
                title: 'AI Recruiter Coaching',
                desc: 'Get feedback as if reviewed by a real recruiter',
              },
              {
                title: 'Gap Analysis',
                desc: 'Understand exactly what you\'re missing',
              },
              {
                title: 'Rewrite Suggestions',
                desc: 'Targeted improvements for better matches',
              },
              {
                title: 'Action Plan',
                desc: 'Step-by-step guide to improve your profile',
              },
            ].map((feature, idx) => (
              <li key={idx} className="flex gap-3 items-start">
                <span className="inline-block w-5 h-5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                  ✓
                </span>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{feature.title}</p>
                  <p className="text-xs text-gray-600">{feature.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* Pricing */}
          <div className="mb-6 p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-100">
            <div className="text-center">
              <p className="text-gray-600 text-xs uppercase tracking-wide">One-time payment</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">$9.99</p>
              <p className="text-xs text-gray-600 mt-1">Lifetime access • No subscription</p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-center font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Maybe later
            </button>
            <button
              onClick={handleUpgrade}
              disabled={isUpgrading}
              className="flex-1 px-4 py-2 text-center font-medium text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors disabled:opacity-50"
            >
              {isUpgrading ? 'Upgrading...' : 'Upgrade Now'}
            </button>
          </div>

          {/* Footer */}
          <p className="text-xs text-center text-gray-500 mt-4">
            Questions? Check our{' '}
            <Link href="/premium" className="text-purple-600 hover:text-purple-700 font-medium">
              premium page
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
