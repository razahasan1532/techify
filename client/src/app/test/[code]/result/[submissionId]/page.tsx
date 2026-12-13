'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import confetti from 'canvas-confetti';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Code2,
  ListOrdered,
  Clock,
  ShieldCheck,
  Award
} from 'lucide-react';
import { submissionAPI } from '@/lib/api';
import { Submission, Test } from '@/lib/types';

function AssessmentResultContent() {
  const params = useParams();
  const submissionId = (params?.submissionId as string) || '';
  const testCode = ((params?.code as string) || '').toUpperCase();

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadResult() {
      try {
        setLoading(true);
        const data = await submissionAPI.getResult(submissionId);
        setSubmission(data);

        // Fire celebratory confetti if passed!
        const testObj = data.testId as Test;
        const passMarks = testObj?.passingMarks || 40;
        const percentage = data.maxScore > 0 ? (data.totalScore / data.maxScore) * 100 : 0;
        if (percentage >= passMarks) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load assessment report');
      } finally {
        setLoading(false);
      }
    }
    loadResult();
  }, [submissionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-zinc-500 animate-pulse text-sm">
          Generating scorecard and compiling results...
        </div>
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <XCircle className="w-12 h-12 text-rose-500 mb-3" />
          <h2 className="text-xl font-bold">{error || 'Submission Not Found'}</h2>
          <Link href="/" className="mt-4 px-4 py-2 rounded-xl bg-zinc-800 text-xs font-semibold">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const test = submission.testId as Test;
  const percentage = submission.maxScore > 0 ? Math.round((submission.totalScore / submission.maxScore) * 100) : 0;
  const isPassed = percentage >= (test?.passingMarks || 40);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-indigo-500">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Scorecard Hero Banner */}
        <div className="p-8 rounded-3xl bg-gradient-to-b from-zinc-900 to-zinc-900/60 border border-zinc-800 text-center shadow-2xl relative overflow-hidden">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-4 border border-indigo-500/20">
            <Award className="w-3.5 h-3.5" />
            Official Assessment Report
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Assessment Completed
          </h1>
          <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
            Great job! Your answers and code submissions have been automatically evaluated.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 min-w-[200px]">
              <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block mb-1">
                Your Score
              </span>
              <div className="text-4xl font-extrabold font-mono text-white">
                <span className="text-indigo-400">{submission.totalScore}</span>
                <span className="text-zinc-600 text-2xl font-normal"> / {submission.maxScore}</span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 min-w-[200px]">
              <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block mb-1">
                Result Status
              </span>
              <div className={`text-2xl font-bold flex items-center justify-center gap-2 ${
                isPassed ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {isPassed ? (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    Passed ({percentage}%)
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6" />
                    Needs Improvement ({percentage}%)
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-400">
            <span>Candidate: <strong className="text-white">{submission.candidateName}</strong></span>
            <span>Email: <strong className="text-white">{submission.candidateEmail}</strong></span>
            <span>Tab Violations: <strong className={submission.tabSwitchViolations > 0 ? 'text-amber-400' : 'text-emerald-400'}>
              {submission.tabSwitchViolations}
            </strong></span>
          </div>
        </div>

        {/* Detailed Question Review */}
        <div className="mt-10 space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-indigo-400" />
            Evaluation Breakdown
          </h2>

          {submission.answers?.map((ans, idx) => {
            const q = ans.questionId as any;
            const isCoding = ans.type === 'coding';
            const isMcqCorrect = ans.isCorrect;

            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-zinc-400">
                      Q{idx + 1}.
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {q?.title || 'Question'}
                    </span>
                  </div>

                  <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded-full ${
                    ans.marksAwarded > 0
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    +{ans.marksAwarded} Marks
                  </span>
                </div>

                {/* MCQ Feedback */}
                {!isCoding && q?.mcqData && (
                  <div className="text-xs space-y-1.5 pt-1">
                    <p className="text-zinc-400">
                      Your Selected Option:{' '}
                      <strong className="text-white">
                        {ans.selectedOption !== undefined
                          ? `(${String.fromCharCode(65 + ans.selectedOption)}) ${q.mcqData.options[ans.selectedOption] || ''}`
                          : 'Not Answered'}
                      </strong>
                    </p>
                    <p className="text-zinc-400">
                      Correct Answer:{' '}
                      <strong className="text-emerald-400">
                        ({String.fromCharCode(65 + q.mcqData.correctOptionIndex)}) {q.mcqData.options[q.mcqData.correctOptionIndex]}
                      </strong>
                    </p>
                    {q.mcqData.explanation && (
                      <p className="text-[11px] text-zinc-500 italic mt-1">
                        Explanation: {q.mcqData.explanation}
                      </p>
                    )}
                  </div>
                )}

                {/* Coding Feedback */}
                {isCoding && (
                  <div className="text-xs space-y-2 pt-1">
                    <div className="flex items-center gap-3 text-zinc-400">
                      <span>Language: <strong className="text-indigo-400 uppercase">{ans.language}</strong></span>
                      <span>
                        Test Cases Passed:{' '}
                        <strong className="text-emerald-400 font-mono">
                          {ans.testCasesPassed || 0} / {ans.totalTestCases || 0}
                        </strong>
                      </span>
                    </div>

                    {ans.code && (
                      <pre className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 font-mono text-[11px] overflow-x-auto max-h-48">
                        {ans.code}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/"
            className="px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            Return to Homepage
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function AssessmentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
            <span>Loading evaluation results...</span>
          </div>
        </div>
      }
    >
      <AssessmentResultContent />
    </Suspense>
  );
}
