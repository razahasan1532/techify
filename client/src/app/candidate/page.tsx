'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  GraduationCap,
  Clock,
  Code2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Terminal,
  Trophy,
  BookOpen,
  Calendar,
  AlertTriangle,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { authAPI, testAPI, submissionAPI } from '@/lib/api';
import { User, Test, Submission } from '@/lib/types';

export default function CandidateDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [mySubmissions, setMySubmissions] = useState<Submission[]>([]);
  const [accessCode, setAccessCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser) {
      router.push('/login');
      return;
    }
    setUser(currentUser);
    loadDashboardData(currentUser.email);
  }, []);

  const loadDashboardData = async (userEmail: string) => {
    try {
      setLoading(true);
      const [allTests, subs] = await Promise.all([
        testAPI.getAll(),
        submissionAPI.getCandidateSubmissions(userEmail)
      ]);
      setTests(allTests.filter((t) => t.isActive));
      setMySubmissions(subs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessCode.trim()) {
      setJoinError('Please enter a valid access code');
      return;
    }
    const cleanCode = accessCode.trim().toUpperCase();
    router.push(`/test/${cleanCode}`);
  };

  if (!user) return null;

  const totalAttempted = mySubmissions.length;
  const passedCount = mySubmissions.filter((s) => {
    const t = s.testId as Test;
    const passMarks = t?.passingMarks || 40;
    const pct = s.maxScore > 0 ? (s.totalScore / s.maxScore) * 100 : 0;
    return pct >= passMarks;
  }).length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-indigo-500">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10">
        {/* Welcome Header */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-zinc-900 via-indigo-950/30 to-zinc-900 border border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
              <GraduationCap className="w-3.5 h-3.5" />
              Candidate Student Portal
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {user.name}!
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400 pt-0.5">
              <span>Email: <strong className="text-zinc-200">{user.email}</strong></span>
              {user.college && (
                <span>&bull; College: <strong className="text-indigo-300">{user.college}</strong></span>
              )}
              {user.phone && (
                <span>&bull; Phone: <strong className="text-zinc-300 font-mono">{user.countryCode || ''} {user.phone}</strong></span>
              )}
            </div>
          </div>

          {/* Quick Candidate Stats */}
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 text-center min-w-[110px]">
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">Attempted</span>
              <span className="text-2xl font-mono font-extrabold text-white">{totalAttempted}</span>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 text-center min-w-[110px]">
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">Passed</span>
              <span className="text-2xl font-mono font-extrabold text-emerald-400">{passedCount}</span>
            </div>
            <button
              onClick={() => {
                authAPI.logout();
                router.push('/login');
              }}
              className="text-xs text-zinc-400 hover:text-rose-400 p-2 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition-colors self-center"
              title="Sign Out of Student Account"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Enter Code Card */}
        <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-lg">
          <div className="max-w-xl">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Terminal className="w-5 h-5 text-indigo-400" />
              Have an Assessment Access Code?
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              If your instructor or recruiter provided an access code (e.g. TC-4891), enter it below to begin your timed test.
            </p>

            <form onSubmit={handleJoinByCode} className="mt-4 flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={accessCode}
                  onChange={(e) => {
                    setAccessCode(e.target.value);
                    setJoinError('');
                  }}
                  placeholder="ENTER ACCESS CODE (e.g. TC-XXXX)"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono text-center tracking-widest text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {joinError && <p className="text-rose-400 text-xs mt-1">{joinError}</p>}
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all shrink-0"
              >
                Launch Test
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Available Tests Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              Available Assessments ({tests.length})
            </h2>
          </div>

          {loading ? (
            <div className="py-12 text-center text-zinc-500 animate-pulse text-xs">Loading assessments...</div>
          ) : tests.length === 0 ? (
            <div className="p-8 rounded-2xl bg-zinc-900/40 border border-dashed border-zinc-800 text-center text-zinc-500 text-xs">
              No public assessments available right now. Enter an access code above if you have one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tests.map((test) => (
                <div
                  key={test._id}
                  className="rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-indigo-500/50 p-6 flex flex-col justify-between transition-all duration-200 shadow-lg group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {test.category}
                      </span>
                      <span className="text-xs font-mono font-bold text-zinc-400">
                        Code: {test.accessCode}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mt-3 group-hover:text-indigo-300 transition-colors">
                      {test.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                      {test.description || 'Standard technical evaluation'}
                    </p>

                    <div className="mt-4 flex items-center gap-4 text-xs text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        {test.durationMinutes} mins
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
                        {test.questions?.length || 0} Questions
                      </span>
                    </div>

                    {/* Structure Breakdown: Part 1 MCQ & Part 2 Coding */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {test.questions?.some((q) => q.type === 'mcq') && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Part 1: MCQ ({test.questions.filter((q) => q.type === 'mcq').length})
                        </span>
                      )}
                      {test.questions?.some((q) => q.type === 'coding') && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          Part 2: Coding ({test.questions.filter((q) => q.type === 'coding').length})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-800/80">
                    <Link
                      href={`/test/${test.accessCode}`}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/20"
                    >
                      Start Assessment
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Assessment History Section */}
        <div className="space-y-4 pt-4 border-t border-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              My Past Assessments & Scorecards ({mySubmissions.length})
            </h2>
          </div>

          {mySubmissions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-zinc-900/40 border border-dashed border-zinc-800 text-center text-zinc-500 text-xs">
              You haven&apos;t taken any assessments yet. Launch a test above to see your scores here.
            </div>
          ) : (
            <div className="space-y-3">
              {mySubmissions.map((sub) => {
                const t = sub.testId as Test;
                const passMarks = t?.passingMarks || 40;
                const pct = sub.maxScore > 0 ? Math.round((sub.totalScore / sub.maxScore) * 100) : 0;
                const isPassed = pct >= passMarks;
                const dateStr = sub.submittedAt ? sub.submittedAt.toString().substring(0, 10) : 'In Progress';

                return (
                  <div
                    key={sub._id}
                    className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{t?.title || 'Assessment'}</h4>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          isPassed
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {isPassed ? 'Passed' : 'Needs Work'} ({pct}%)
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {dateStr}
                        </span>
                        <span>Score: <strong className="text-zinc-200">{sub.totalScore} / {sub.maxScore}</strong></span>
                        {sub.tabSwitchViolations > 0 && (
                          <span className="text-amber-400 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            {sub.tabSwitchViolations} Tab Violations
                          </span>
                        )}
                      </div>
                    </div>

                    {t?.accessCode && (
                      <Link
                        href={`/test/${t.accessCode}/result/${sub._id}`}
                        className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0"
                      >
                        View Full Scorecard
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
