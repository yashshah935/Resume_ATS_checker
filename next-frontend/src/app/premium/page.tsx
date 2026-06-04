'use client';

import React from 'react';
import Link from 'next/link';
import { SparklesIcon, CheckCircleIcon, ArrowRightIcon } from '@heroicons/react/24/solid';

export default function PremiumPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Navigation */}
      <nav className="px-4 py-4 sm:px-6 lg:px-8 border-b border-gray-200">
        <Link href="/" className="text-gray-700 hover:text-gray-900 font-semibold">
          ← Back to ATS Checker
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="px-4 py-12 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full mb-4">
            <SparklesIcon className="w-5 h-5" />
            <span className="font-semibold">Premium Features</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Get Recruiter-Level Coaching
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Go beyond ATS scoring. Get personalized AI feedback from an expert recruiter perspective,
            complete with actionable improvements to your resume.
          </p>
        </div>

        {/* Pricing Card */}
        <div className="max-w-md mx-auto mb-16">
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg shadow-xl overflow-hidden">
            <div className="p-8 text-white">
              <h2 className="text-2xl font-bold mb-2">Lifetime Premium Access</h2>
              <p className="text-purple-100 mb-6">Unlock all premium features forever</p>

              <div className="mb-8">
                <div className="text-5xl font-bold mb-2">$9.99</div>
                <p className="text-purple-100">One-time payment • No recurring fees</p>
              </div>

              <Link
                href="/"
                className="block w-full text-center bg-white text-purple-600 font-bold py-3 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Get Started <ArrowRightIcon className="w-4 h-4 inline ml-2" />
              </Link>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-lg p-8 border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">AI Recruiter Coaching</h3>
            <p className="text-gray-600 mb-4">
              Get feedback as if your resume was reviewed by a real recruiter with years of hiring experience.
            </p>
            <ul className="space-y-3">
              {[
                'Deep gap analysis - what\'s missing from your resume',
                'Industry-standard rewrite suggestions',
                'Your top strengths highlighted',
                'Prioritized action plan',
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-lg p-8 border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Free Tier Includes</h3>
            <p className="text-gray-600 mb-4">
              Start for free with core ATS matching functionality:
            </p>
            <ul className="space-y-3">
              {[
                'ATS match score (0-100%)',
                'Matched keywords highlight',
                'Missing keywords list',
                'Formatting error detection',
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <CheckCircleIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Feature Comparison</h2>
          <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Feature</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Free</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-purple-600">Premium</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'ATS Score Calculation', free: true, premium: true },
                  { name: 'Keyword Matching', free: true, premium: true },
                  { name: 'Formatting Checks', free: true, premium: true },
                  { name: 'AI Recruiter Coaching', free: false, premium: true },
                  { name: 'Gap Analysis', free: false, premium: true },
                  { name: 'Rewrite Suggestions', free: false, premium: true },
                  { name: 'Action Plan', free: false, premium: true },
                  { name: 'Analysis History', free: false, premium: true },
                ].map((feature, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 text-sm text-gray-900">{feature.name}</td>
                    <td className="px-6 py-4 text-center">
                      {feature.free && <CheckCircleIcon className="w-5 h-5 text-green-600 mx-auto" />}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {feature.premium && <CheckCircleIcon className="w-5 h-5 text-green-600 mx-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to elevate your resume?</h2>
          <p className="text-lg text-gray-600 mb-8">
            Get instant AI coaching for just $9.99. Improve your ATS score and impress recruiters.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-lg font-bold hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105"
          >
            <SparklesIcon className="w-5 h-5" />
            Upgrade to Premium
          </Link>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {[
              {
                q: 'Is the $9.99 charge a one-time payment?',
                a: 'Yes! You pay once and get lifetime access to all premium features. No subscriptions, no recurring charges.',
              },
              {
                q: 'How does the AI coaching work?',
                a: 'Our AI analyzes your resume and job description, then provides recruiter-style feedback including gap analysis, rewrite suggestions, and an action plan.',
              },
              {
                q: 'Can I try premium for free?',
                a: 'Start with free ATS scoring to see if our tool helps you. Premium adds the AI coaching layer on top.',
              },
              {
                q: 'How quickly will I see results?',
                a: 'AI coaching is generated instantly. Most users see actionable insights within seconds of upgrading.',
              },
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">{item.q}</h3>
                <p className="text-gray-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center text-gray-600">
          <p>ATS Checker © 2024. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
