'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import CodeEditor from '@/components/CodeEditor';
import QuestionPalette from '@/components/QuestionPalette';
import AntiCheatModal from '@/components/AntiCheatModal';
import {
  Clock,
  Shield,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Bookmark,
  Play,
  CheckCircle2,
  AlertCircle,
  Terminal,
  Maximize2,
  Code2,
  RotateCcw,
  Check,
  Send,
  XCircle,
  Sparkles,
  GripHorizontal,
  BookOpen,
  HelpCircle
} from 'lucide-react';
import { testAPI, submissionAPI, executeAPI, authAPI } from '@/lib/api';
import { Test, Question, Submission } from '@/lib/types';

type SupportedLanguage = 'python' | 'java' | 'cpp' | 'c' | 'javascript';

const DEFAULT_BOILERPLATES: Record<SupportedLanguage, string> = {
  python: `# Python 3

class Solution:
    def solve(self, *args):
        # Write your code here
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    lines = sys.stdin.read().split()
    # Call Solution().solve(...) and print result
`,
  java: `import java.util.*;

class Solution {
    public void solve() {
        // Write your code here
        
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Solution sol = new Solution();
        sol.solve();
    }
}
`,
  cpp: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

class Solution {
public:
    void solve() {
        // Write your code here
        
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    Solution sol;
    sol.solve();
    return 0;
}
`,
  c: `#include <stdio.h>
#include <stdlib.h>

void solve() {
    // Write your code here
    
}

int main() {
    solve();
    return 0;
}
`,
  javascript: `function solve() {
    // Write your code here
    
}

// --- Driver Code ---
const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim();
solve();
`
};

function AssessmentArenaContent() {
  const params = useParams();
  const testCode = ((params?.code as string) || '').toUpperCase();
  const router = useRouter();

  // Test & Candidate State
  const [test, setTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(null);

  // Question navigation & answers
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<string, any>>({});
  const [reviewMap, setReviewMap] = useState<Record<string, boolean>>({});

  // Coding Question State
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('python');
  const [codeMap, setCodeMap] = useState<Record<string, Record<string, string>>>({});
  
  // LeetCode-Style Console & Resizable Sliding Drawer State
  const [consoleTab, setConsoleTab] = useState<'testcase' | 'result'>('testcase');
  const [consoleHeight, setConsoleHeight] = useState<number>(240);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const startYRef = useRef<number>(0);
  const startHeightRef = useRef<number>(0);

  const [activeSampleTab, setActiveSampleTab] = useState<number>(0);
  const [customStdin, setCustomStdin] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customOutput, setCustomOutput] = useState<{ stdout: string; stderr: string; exitCode?: number } | null>(null);
  const [executingCustom, setExecutingCustom] = useState(false);

  // LeetCode Run & Evaluation State
  const [executingCode, setExecutingCode] = useState(false);
  const [sampleEvaluations, setSampleEvaluations] = useState<any[] | null>(null);
  const [runStatus, setRunStatus] = useState<{
    allPassed: boolean;
    passedCount: number;
    totalCount: number;
    runtime?: number;
    error?: string;
  } | null>(null);
  const [selectedCaseResultIdx, setSelectedCaseResultIdx] = useState<number>(0);

  // Timer State
  const [secondsRemaining, setSecondsRemaining] = useState<number>(3600);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Anti-Cheat Proctoring State
  const [violations, setViolations] = useState(0);
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch test details by access code
  useEffect(() => {
    async function loadTest() {
      try {
        setLoading(true);
        const data = await testAPI.getByAccessCode(testCode);
        setTest(data);
        setSecondsRemaining(data.durationMinutes * 60);

        // Pre-fill user if candidate is logged in
        const curr = authAPI.getCurrentUser();
        if (curr) {
          if (curr.name) setCandidateName(curr.name);
          if (curr.email) setCandidateEmail(curr.email);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Assessment not found or inactive');
      } finally {
        setLoading(false);
      }
    }
    loadTest();
  }, [testCode]);

  // Timer Countdown
  useEffect(() => {
    if (!isStarted || secondsRemaining <= 0) return;

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleFinalSubmit(true); // Auto-submit on time expiry
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted]);

  // Anti-Cheat Listeners (Tab change / Blur)
  useEffect(() => {
    if (!isStarted) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleViolation();
      }
    };

    const handleWindowBlur = () => {
      handleViolation();
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [isStarted, submission]);

  const handleViolation = async () => {
    setViolations((prev) => {
      const nextVal = prev + 1;
      setShowViolationModal(true);
      if (submission?._id) {
        submissionAPI.recordViolation(submission._id).catch(() => {});
      }
      return nextVal;
    });
  };

  const requestFullscreen = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  // Draggable Divider Mouse Handlers (Slide up / down with mouse pointer)
  const handleDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    setIsDragging(true);
    startYRef.current = e.clientY;
    startHeightRef.current = consoleHeight;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDraggingRef.current) return;
      // Moving mouse UP (smaller clientY) increases drawer height
      const delta = startYRef.current - event.clientY;
      const newHeight = Math.min(Math.max(startHeightRef.current + delta, 44), 620);
      setConsoleHeight(newHeight);
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      setIsDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Start Assessment Handler
  const handleStartAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !candidateEmail.trim() || !test) return;

    try {
      setLoading(true);
      const sub = await submissionAPI.start(test._id, candidateName, candidateEmail);
      setSubmission(sub);

      // Pre-fill boilerplates for coding questions
      const initialCodeMap: Record<string, Record<string, string>> = {};
      const initialAnswersMap: Record<string, any> = {};

      test.questions?.forEach((q) => {
        if (q.type === 'coding') {
          initialCodeMap[q._id] = {
            ...(q.codingData?.boilerplates || {})
          };
          // Set initial answer to python boilerplate if available
          const defaultCode = q.codingData?.boilerplates?.python || DEFAULT_BOILERPLATES.python;
          initialAnswersMap[q._id] = defaultCode;
        }
      });

      // Restore previously saved answers if returning to existing submission
      if (sub.answers && sub.answers.length > 0) {
        sub.answers.forEach((ans: any) => {
          const qId = ans.questionId?.toString();
          if (qId) {
            if (ans.type === 'mcq') {
              initialAnswersMap[qId] = ans.selectedOption;
            } else if (ans.type === 'coding' && ans.code) {
              initialAnswersMap[qId] = ans.code;
              const lang = (ans.language || 'python') as SupportedLanguage;
              if (!initialCodeMap[qId]) initialCodeMap[qId] = {};
              initialCodeMap[qId][lang] = ans.code;
            }
          }
        });
      }

      setCodeMap(initialCodeMap);
      setAnswersMap(initialAnswersMap);
      setIsStarted(true);
      requestFullscreen();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to start assessment');
    } finally {
      setLoading(false);
    }
  };

  // Current Question
  const currentQ = test?.questions?.[currentIndex];

  // Section breakdown: Part 1 (MCQ) & Part 2 (Coding)
  const mcqQuestions = (test?.questions || [])
    .map((q, idx) => ({ ...q, globalIdx: idx }))
    .filter((q) => q.type === 'mcq');

  const codingQuestions = (test?.questions || [])
    .map((q, idx) => ({ ...q, globalIdx: idx }))
    .filter((q) => q.type === 'coding');

  const hasMcq = mcqQuestions.length > 0;
  const hasCoding = codingQuestions.length > 0;

  const mcqTotalMarks = mcqQuestions.reduce((sum, q) => sum + (q.marks || 1), 0);
  const codingTotalMarks = codingQuestions.reduce((sum, q) => sum + (q.marks || 10), 0);

  const answeredMcqCount = mcqQuestions.filter(
    (q) => answersMap[q._id] !== undefined && answersMap[q._id] !== ''
  ).length;

  const answeredCodingCount = codingQuestions.filter(
    (q) => answersMap[q._id] !== undefined && answersMap[q._id] !== ''
  ).length;

  const isCurrentInMcq = currentQ?.type === 'mcq';
  const isCurrentInCoding = currentQ?.type === 'coding';

  const mcqSubIndex = mcqQuestions.findIndex((q) => q.globalIdx === currentIndex);
  const codingSubIndex = codingQuestions.findIndex((q) => q.globalIdx === currentIndex);

  // Resolve current code safely with full fallbacks
  const getCurrentCode = (): string => {
    if (!currentQ || currentQ.type !== 'coding') return '';
    if (codeMap[currentQ._id]?.[selectedLang] !== undefined) {
      return codeMap[currentQ._id][selectedLang];
    }
    if (currentQ.codingData?.boilerplates?.[selectedLang]) {
      return currentQ.codingData.boilerplates[selectedLang];
    }
    return DEFAULT_BOILERPLATES[selectedLang] || '';
  };

  const currentCode = getCurrentCode();

  // Reset to default boilerplate for current language
  const handleResetToBoilerplate = () => {
    if (!currentQ || currentQ.type !== 'coding') return;
    if (!confirm(`Reset ${selectedLang.toUpperCase()} code back to original boilerplate?`)) return;

    const boilerplate = currentQ.codingData?.boilerplates?.[selectedLang] || DEFAULT_BOILERPLATES[selectedLang];
    handleCodeChange(boilerplate);
  };

  // Answer Handlers
  const handleSelectOption = (optionIndex: number) => {
    if (!currentQ || !submission) return;
    const updated = { ...answersMap, [currentQ._id]: optionIndex };
    setAnswersMap(updated);

    submissionAPI.saveAnswer({
      submissionId: submission._id,
      questionId: currentQ._id,
      type: 'mcq',
      selectedOption: optionIndex
    }).catch(() => {});
  };

  const handleCodeChange = (newCode: string) => {
    if (!currentQ || !submission) return;
    setCodeMap((prev) => ({
      ...prev,
      [currentQ._id]: {
        ...(prev[currentQ._id] || {}),
        [selectedLang]: newCode
      }
    }));

    setAnswersMap((prev) => ({
      ...prev,
      [currentQ._id]: newCode
    }));

    submissionAPI.saveAnswer({
      submissionId: submission._id,
      questionId: currentQ._id,
      type: 'coding',
      code: newCode,
      language: selectedLang
    }).catch(() => {});
  };

  const handleToggleReview = () => {
    if (!currentQ) return;
    setReviewMap((prev) => ({
      ...prev,
      [currentQ._id]: !prev[currentQ._id]
    }));
  };

  // LeetCode: Run Code against Sample Test Cases (Slides drawer up to half screen!)
  const handleRunSampleCases = async () => {
    if (!currentQ || currentQ.type !== 'coding') return;
    const codeToRun = currentCode;
    if (!codeToRun || !codeToRun.trim()) {
      alert('Please enter your solution before running');
      return;
    }

    try {
      setExecutingCode(true);
      // Slide up the test case section to half screen (360px) like LeetCode!
      setConsoleHeight((prev) => Math.max(prev, 360));
      setConsoleTab('result');
      setRunStatus(null);
      setSampleEvaluations(null);

      const evalData = await executeAPI.testSamples(currentQ._id, selectedLang, codeToRun);
      const evals = evalData?.results || [];
      setSampleEvaluations(evals);

      const allPassed = evalData?.allPassed ?? false;
      const passedCount = evalData?.passedCount ?? 0;
      const totalCount = evalData?.totalCount ?? evals.length;
      const totalRuntime = evals.reduce((sum: number, r: any) => sum + (r.duration || 0), 0);

      setRunStatus({
        allPassed,
        passedCount,
        totalCount,
        runtime: totalRuntime
      });

      // Select first failing case or case 0
      const firstFailIdx = evals.findIndex((r: any) => !r.passed);
      setSelectedCaseResultIdx(firstFailIdx >= 0 ? firstFailIdx : 0);
    } catch (err: any) {
      setRunStatus({
        allPassed: false,
        passedCount: 0,
        totalCount: currentQ.codingData?.sampleCases?.length || 0,
        error: err.response?.data?.message || err.message || 'Execution failed'
      });
    } finally {
      setExecutingCode(false);
    }
  };

  // Run Custom Stdin Input
  const handleRunCustomCode = async () => {
    if (!currentQ) return;
    const codeToRun = currentCode;
    if (!codeToRun || !codeToRun.trim()) return;

    try {
      setExecutingCustom(true);
      setCustomOutput(null);
      const res = await executeAPI.runCode(selectedLang, codeToRun, customStdin);
      setCustomOutput(res);
    } catch (err: any) {
      setCustomOutput({
        stdout: '',
        stderr: err.response?.data?.message || 'Execution failed',
        exitCode: 1
      });
    } finally {
      setExecutingCustom(false);
    }
  };

  // Final Assessment Submit
  const handleFinalSubmit = async (forced = false) => {
    if (!forced && !confirm('Are you sure you want to finish and submit your assessment? All solutions will be graded.')) {
      return;
    }
    if (!submission) return;

    try {
      setSubmitting(true);
      const answersPayload = Object.entries(answersMap).map(([qId, val]) => {
        const q = test?.questions?.find((item) => item._id === qId);
        if (q?.type === 'coding') {
          return {
            questionId: qId,
            type: 'coding',
            code: val,
            language: selectedLang
          };
        }
        return {
          questionId: qId,
          type: 'mcq',
          selectedOption: val
        };
      });

      const finishedSub = await submissionAPI.finish(submission._id, answersPayload);
      router.push(`/test/${testCode}/result/${finishedSub._id}`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Submission error');
      setSubmitting(false);
    }
  };

  // Timer formatting
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <span className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
          <span>Loading assessment arena...</span>
        </div>
      </div>
    );
  }

  if (error || !test) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
        <h2 className="text-xl font-bold">{error || 'Assessment Not Found'}</h2>
        <Link href="/" className="mt-4 px-4 py-2 rounded-xl bg-zinc-800 text-xs font-semibold">
          Return to Home
        </Link>
      </div>
    );
  }

  // Gate: Candidate details before starting
  if (!isStarted) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <span className="text-[11px] font-semibold uppercase px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {test.category}
            </span>
            <h1 className="text-2xl font-bold text-white mt-3">{test.title}</h1>
            <p className="text-xs text-zinc-400 mt-1">{test.description || 'Proctored Online Assessment'}</p>
          </div>

          {/* Assessment Structure & Two-Part UI Description */}
          <div className="space-y-3 mb-6 text-left">
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center justify-between px-1">
              <span>Assessment Structure (2 Sections)</span>
              <span className="text-indigo-400 font-mono">{test.questions?.length || 0} Questions &bull; {test.durationMinutes} Mins</span>
            </div>

            {/* Part 1: MCQ Description Card */}
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800/90 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0 mt-0.5">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-white">Part 1: Multiple Choice Questions (MCQ)</h4>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {mcqQuestions.length} Questions
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                  Single-choice questions covering Aptitude & Technical fundamentals. Select 1 option per question.
                </p>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 mt-2 font-mono">
                  <span>Marks: {mcqTotalMarks} pts</span>
                  <span>&bull;</span>
                  <span>Auto-saved instantly</span>
                </div>
              </div>
            </div>

            {/* Part 2: Coding Description Card (if available) */}
            {hasCoding ? (
              <div className="p-3.5 rounded-2xl bg-zinc-950 border border-indigo-500/30 flex items-start gap-3 bg-gradient-to-r from-zinc-950 via-indigo-950/20 to-zinc-950">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0 mt-0.5">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      Part 2: Coding Challenges (DSA)
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                    </h4>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {codingQuestions.length} Problems
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                    LeetCode-style algorithmic challenges. Solve in the in-browser IDE with interactive test execution & automated grading.
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400 mt-2">
                    <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-indigo-300">5 Languages</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-emerald-300">Marks: {codingTotalMarks} pts</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-amber-300">3 Sample + 7 Hidden Cases</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-zinc-950/40 border border-dashed border-zinc-800 text-center text-[11px] text-zinc-500">
                Part 2: Coding Challenges &bull; None in this assessment (Pure MCQ Test)
              </div>
            )}
          </div>

          <form onSubmit={handleStartAssessment} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Your Full Name *</label>
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="e.g. Alex Johnson"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Your Email Address *</label>
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="e.g. alex@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
              Start Assessment in Fullscreen
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Active Assessment Arena
  const isTimeCritical = secondsRemaining < 300; // Under 5 mins
  const sampleCases = currentQ?.codingData?.sampleCases || [];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col select-none">
      <AntiCheatModal
        isOpen={showViolationModal}
        violations={violations}
        maxViolations={test.settings?.maxTabSwitches || 3}
        onAcknowledge={() => setShowViolationModal(false)}
        onRequestFullscreen={requestFullscreen}
        isFullscreenRequired={test.settings?.enableFullscreen}
      />

      {/* Top Bar Navigation */}
      <header className="h-14 px-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-indigo-600/20">
            T
          </div>
          <div>
            <h1 className="text-xs font-bold text-white tracking-tight truncate max-w-xs sm:max-w-md">
              {test.title}
            </h1>
            <span className="text-[10px] text-zinc-400">
              Candidate: {candidateName}
            </span>
          </div>
        </div>

        {/* Live Countdown Timer */}
        <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-sm font-bold border transition-colors ${
          isTimeCritical
            ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
            : 'bg-zinc-950 text-indigo-300 border-zinc-800'
        }`}>
          <Clock className="w-4 h-4" />
          <span>{formatTime(secondsRemaining)}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={requestFullscreen}
            title="Fullscreen"
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors hidden sm:block cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleFinalSubmit(false)}
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-rose-600/30 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting ? 'Submitting...' : 'Submit Test'}
          </button>
        </div>
      </header>

      {/* Two-Part UI: Test Section Switcher Bar */}
      <div className="bg-zinc-900/95 border-b border-zinc-800 px-4 py-2 flex items-center justify-between gap-3 overflow-x-auto shrink-0 z-20">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mr-1 hidden sm:inline">
            Test Sections:
          </span>

          {hasMcq && (
            <button
              onClick={() => {
                if (isCurrentInMcq) return;
                const target = mcqQuestions[0];
                if (target) {
                  setCurrentIndex(target.globalIdx);
                  setRunStatus(null);
                  setSampleEvaluations(null);
                }
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                isCurrentInMcq
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-1 ring-emerald-400'
                  : 'bg-zinc-950 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Part 1: MCQ</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                isCurrentInMcq ? 'bg-emerald-700 text-white font-bold' : 'bg-zinc-900 text-zinc-400'
              }`}>
                {answeredMcqCount}/{mcqQuestions.length}
              </span>
            </button>
          )}

          {hasCoding && (
            <button
              onClick={() => {
                if (isCurrentInCoding) return;
                const target = codingQuestions[0];
                if (target) {
                  setCurrentIndex(target.globalIdx);
                  setRunStatus(null);
                  setSampleEvaluations(null);
                }
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                isCurrentInCoding
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400'
                  : 'bg-zinc-950 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Part 2: Coding</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                isCurrentInCoding ? 'bg-indigo-700 text-white font-bold' : 'bg-zinc-900 text-zinc-400'
              }`}>
                {answeredCodingCount}/{codingQuestions.length}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span className="hidden md:inline font-mono text-[11px]">
            Active:{' '}
            <strong className={isCurrentInCoding ? 'text-indigo-400 font-bold' : 'text-emerald-400 font-bold'}>
              {isCurrentInCoding
                ? `Part 2 (Problem ${codingSubIndex + 1} of ${codingQuestions.length})`
                : `Part 1 (Question ${mcqSubIndex + 1} of ${mcqQuestions.length})`}
            </strong>
          </span>
          <span className="text-[11px] text-zinc-500 font-mono hidden sm:inline">
            Total Marks: {mcqTotalMarks + codingTotalMarks}
          </span>
        </div>
      </div>

      {/* Main Assessment Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left / Center Area: Current Question */}
        <div className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-5">
          {currentQ ? (
            <div className="max-w-7xl w-full mx-auto flex-1 flex flex-col gap-3">
              {/* Question Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-zinc-800">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${
                    currentQ.type === 'coding'
                      ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {currentQ.type === 'coding' ? 'PART 2: CODING' : 'PART 1: MCQ'}
                  </span>
                  <span className="text-sm font-mono font-bold text-zinc-200">
                    {currentQ.type === 'coding'
                      ? `Problem ${codingSubIndex + 1} of ${codingQuestions.length}`
                      : `Question ${mcqSubIndex + 1} of ${mcqQuestions.length}`}
                  </span>
                  <span className="text-xs text-zinc-500 font-normal">
                    (Overall Q{currentIndex + 1} of {test.questions.length})
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {currentQ.marks || (currentQ.type === 'coding' ? 10 : 1)} {currentQ.marks === 1 ? 'Mark' : 'Marks'}
                  </span>
                  {currentQ.difficulty && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      currentQ.difficulty === 'Easy'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : currentQ.difficulty === 'Hard'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {currentQ.difficulty}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleReview}
                    className={`text-xs px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                      reviewMap[currentQ._id]
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-semibold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {reviewMap[currentQ._id] ? 'Marked for Review' : 'Mark for Review'}
                  </button>
                </div>
              </div>

              {/* MCQ Mode */}
              {currentQ.type === 'mcq' && (
                <div className="flex-1 flex flex-col justify-between max-w-3xl mx-auto w-full pt-4">
                  <div className="space-y-6">
                    <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                      {currentQ.title}
                    </h2>

                    {currentQ.description && (
                      <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">
                        {currentQ.description}
                      </p>
                    )}

                    {/* 4 MCQ Option Cards */}
                    <div className="space-y-3 pt-2">
                      {currentQ.mcqData?.options.map((opt: string, optIdx: number) => {
                        const isSelected = answersMap[currentQ._id] === optIdx;
                        const letter = String.fromCharCode(65 + optIdx);

                        return (
                          <div
                            key={optIdx}
                            onClick={() => handleSelectOption(optIdx)}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center gap-4 ${
                              isSelected
                                ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-600/10'
                                : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-xl border flex items-center justify-center font-mono font-bold text-xs ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-400'
                                : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                            }`}>
                              {letter}
                            </div>
                            <span className="text-sm font-medium flex-1">{opt}</span>
                            {isSelected && <Check className="w-5 h-5 text-indigo-400" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* MCQ Footer Navigation */}
                  <div className="flex items-center justify-between pt-8 border-t border-zinc-800 mt-8">
                    <button
                      onClick={() => {
                        if (mcqSubIndex > 0) {
                          setCurrentIndex(mcqQuestions[mcqSubIndex - 1].globalIdx);
                        } else {
                          setCurrentIndex((prev) => Math.max(0, prev - 1));
                        }
                      }}
                      disabled={currentIndex === 0}
                      className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous Question
                    </button>

                    {mcqSubIndex === mcqQuestions.length - 1 && hasCoding ? (
                      <button
                        onClick={() => {
                          const firstCoding = codingQuestions[0];
                          if (firstCoding) {
                            setCurrentIndex(firstCoding.globalIdx);
                            setRunStatus(null);
                            setSampleEvaluations(null);
                          }
                        }}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/30 cursor-pointer"
                      >
                        <span>Proceed to Part 2: Coding Challenges</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          if (mcqSubIndex < mcqQuestions.length - 1) {
                            setCurrentIndex(mcqQuestions[mcqSubIndex + 1].globalIdx);
                          } else {
                            setCurrentIndex((prev) => Math.min(test.questions.length - 1, prev + 1));
                          }
                        }}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 cursor-pointer"
                      >
                        Next Question
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* LeetCode-Style Coding Arena with Sliding & Draggable Drawer */}
              {currentQ.type === 'coding' && (
                <div className="flex-1 flex flex-col lg:flex-row gap-4 h-[calc(100vh-140px)] min-h-[640px]">
                  {/* Left Column: Problem Description & Sample Cases */}
                  <div className="w-full lg:w-5/12 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 overflow-y-auto space-y-5">
                    <div>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        {currentQ.difficulty && (
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            currentQ.difficulty === 'Easy'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : currentQ.difficulty === 'Hard'
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {currentQ.difficulty}
                          </span>
                        )}
                        <span className="text-[11px] text-zinc-400 font-mono flex items-center gap-1 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-zinc-500" />
                          {currentQ.customDurationMinutes || (currentQ.difficulty === 'Easy' ? 10 : currentQ.difficulty === 'Hard' ? 30 : 20)}m Allocated
                        </span>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 font-medium">
                          {sampleCases.length} Visible &bull; 7 Hidden Cases
                        </span>
                      </div>

                      <h2 className="text-lg font-bold text-white tracking-tight">{currentQ.title}</h2>
                      <div className="mt-3 text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans">
                        {currentQ.description}
                      </div>
                    </div>

                    {/* Test Cases Summary Pill */}
                    <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800 text-xs flex items-center justify-between">
                      <span className="text-zinc-300 font-medium flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                        Automated Grading:
                      </span>
                      <span className="text-zinc-400 text-[11px]">
                        <strong className="text-emerald-400">{sampleCases.length} Visible</strong> + <strong className="text-amber-400">7 Hidden</strong> (10 Total)
                      </span>
                    </div>

                    {currentQ.codingData?.constraints && (
                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs">
                        <span className="font-semibold text-zinc-400 block mb-1">Constraints:</span>
                        <pre className="font-mono text-zinc-300 whitespace-pre-wrap text-[11px]">
                          {currentQ.codingData.constraints}
                        </pre>
                      </div>
                    )}

                    {currentQ.codingData?.inputFormat && (
                      <div className="text-xs">
                        <span className="font-semibold text-zinc-400 block mb-1">Input Format:</span>
                        <p className="text-zinc-300 leading-relaxed">{currentQ.codingData.inputFormat}</p>
                      </div>
                    )}

                    {currentQ.codingData?.outputFormat && (
                      <div className="text-xs">
                        <span className="font-semibold text-zinc-400 block mb-1">Output Format:</span>
                        <p className="text-zinc-300 leading-relaxed">{currentQ.codingData.outputFormat}</p>
                      </div>
                    )}

                    {/* Sample Cases List */}
                    {sampleCases.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <span className="font-semibold text-xs text-zinc-300 block">Sample Test Cases:</span>
                        {sampleCases.map((sc, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
                            <span className="font-mono font-bold text-indigo-400 block">Example {idx + 1}</span>
                            <div>
                              <span className="text-[10px] text-zinc-500 uppercase font-semibold">Input:</span>
                              <pre className="p-2 rounded bg-zinc-900 font-mono text-zinc-300 mt-0.5 whitespace-pre-wrap">{sc.input}</pre>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-500 uppercase font-semibold">Expected Output:</span>
                              <pre className="p-2 rounded bg-zinc-900 font-mono text-zinc-300 mt-0.5 whitespace-pre-wrap">{sc.output}</pre>
                            </div>
                            {sc.explanation && (
                              <p className="text-[11px] text-zinc-400 italic">Explanation: {sc.explanation}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Language Bar, Monaco Editor, Sliding/Draggable Drawer */}
                  <div className="w-full lg:w-7/12 flex flex-col gap-2 relative overflow-hidden">
                    {/* LeetCode Action & Language Bar */}
                    <div className="flex items-center justify-between bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-800 shrink-0">
                      <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-semibold text-zinc-300">Language:</span>
                        <select
                          value={selectedLang}
                          onChange={(e) => setSelectedLang(e.target.value as SupportedLanguage)}
                          className="bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-indigo-300 font-medium focus:outline-none cursor-pointer"
                        >
                          <option value="python">Python 3 (Python 3.12)</option>
                          <option value="java">Java (JDK 17)</option>
                          <option value="cpp">C++ (GCC 14)</option>
                          <option value="c">C (GCC 14)</option>
                          <option value="javascript">JavaScript (Node.js 22)</option>
                        </select>

                        <button
                          onClick={handleResetToBoilerplate}
                          title="Reset to default boilerplate"
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* LeetCode Run & Submit Actions */}
                      <div className="flex items-center gap-2">
                        {hasMcq && (
                          <button
                            onClick={() => {
                              const firstMcq = mcqQuestions[0];
                              if (firstMcq) {
                                setCurrentIndex(firstMcq.globalIdx);
                                setRunStatus(null);
                                setSampleEvaluations(null);
                              }
                            }}
                            title="Return to Part 1: MCQ Section"
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="hidden sm:inline">Part 1: MCQ</span>
                          </button>
                        )}

                        {/* Run Button (triggers slide-up of testcase drawer) */}
                        <button
                          onClick={handleRunSampleCases}
                          disabled={executingCode}
                          className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer shadow-sm"
                        >
                          {executingCode ? (
                            <>
                              <span className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></span>
                              <span>Running...</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                              <span>Run</span>
                            </>
                          )}
                        </button>

                        {/* Submit Solution Button */}
                        <button
                          onClick={() => {
                            if (codingSubIndex < codingQuestions.length - 1) {
                              setCurrentIndex(codingQuestions[codingSubIndex + 1].globalIdx);
                              setRunStatus(null);
                              setSampleEvaluations(null);
                            } else {
                              handleFinalSubmit(false);
                            }
                          }}
                          className={`px-4 py-1.5 rounded-lg text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ${
                            runStatus?.allPassed
                              ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30 ring-2 ring-emerald-500/50'
                              : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {codingSubIndex === codingQuestions.length - 1
                              ? 'Finish Assessment'
                              : 'Save & Next Problem'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Monaco Editor Container */}
                    <div className="flex-1 min-h-[180px] w-full overflow-hidden">
                      <CodeEditor
                        language={selectedLang}
                        value={currentCode}
                        onChange={handleCodeChange}
                      />
                    </div>

                    {/* Interactive Draggable Resize Bar between Editor and Console */}
                    <div
                      onMouseDown={handleDragStart}
                      className="group relative h-2 flex items-center justify-center cursor-row-resize select-none py-1 -my-1 z-20"
                      title="Drag up or down using mouse to resize testcase section"
                    >
                      <div className="w-full h-[1px] bg-zinc-800 group-hover:bg-indigo-500/70 transition-colors" />
                      <div className="absolute px-3 py-0.5 rounded-full bg-zinc-800 group-hover:bg-indigo-600 border border-zinc-700 group-hover:border-indigo-400 transition-all flex items-center gap-1 shadow-sm">
                        <div className="w-1 h-1 rounded-full bg-zinc-400 group-hover:bg-white" />
                        <div className="w-1 h-1 rounded-full bg-zinc-400 group-hover:bg-white" />
                        <div className="w-1 h-1 rounded-full bg-zinc-400 group-hover:bg-white" />
                      </div>
                    </div>

                    {/* LeetCode Bottom Sliding & Resizable Console Drawer */}
                    <div
                      style={{
                        height: `${consoleHeight}px`,
                        transition: isDragging ? 'none' : 'height 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                      className="bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden shrink-0 shadow-2xl"
                    >
                      {/* Console Header */}
                      <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-950 border-b border-zinc-800 text-xs shrink-0 select-none">
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => {
                              if (consoleHeight < 80) setConsoleHeight(340);
                              setConsoleTab('testcase');
                            }}
                            className={`font-semibold pb-1 border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
                              consoleTab === 'testcase'
                                ? 'border-indigo-500 text-indigo-400'
                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            <Terminal className="w-3.5 h-3.5" />
                            Testcase
                          </button>

                          <button
                            onClick={() => {
                              if (consoleHeight < 80) setConsoleHeight(340);
                              setConsoleTab('result');
                            }}
                            className={`font-semibold pb-1 border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
                              consoleTab === 'result'
                                ? 'border-indigo-500 text-indigo-400'
                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5" />
                            Test Result
                            {runStatus && (
                              <span className={`w-2 h-2 rounded-full ${runStatus.allPassed ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          {runStatus?.runtime !== undefined && consoleTab === 'result' && (
                            <span className="text-[11px] font-mono text-zinc-400">
                              Runtime: <strong className="text-zinc-200">{runStatus.runtime} ms</strong>
                            </span>
                          )}

                          {/* Quick Slide Up / Slide Down Toggle Button */}
                          <button
                            onClick={() => setConsoleHeight((h) => (h > 60 ? 44 : 360))}
                            title={consoleHeight > 60 ? 'Slide down testcase section' : 'Slide up testcase section to half screen'}
                            className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
                          >
                            {consoleHeight > 60 ? (
                              <>
                                <span className="hidden sm:inline text-zinc-400">Slide Down</span>
                                <ChevronDown className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                <span className="hidden sm:inline text-indigo-400 font-semibold">Slide Up</span>
                                <ChevronUp className="w-3.5 h-3.5 text-indigo-400" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Tab 1: Testcase View */}
                      {consoleTab === 'testcase' && (
                        <div className="flex-1 p-3 overflow-y-auto font-mono text-xs flex flex-col gap-2">
                          <div className="flex items-center gap-2 mb-1">
                            {sampleCases.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => {
                                  setIsCustomMode(false);
                                  setActiveSampleTab(idx);
                                }}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                  !isCustomMode && activeSampleTab === idx
                                    ? 'bg-zinc-800 text-white border border-zinc-700'
                                    : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                                }`}
                              >
                                Case {idx + 1}
                              </button>
                            ))}
                            <button
                              onClick={() => setIsCustomMode(true)}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                isCustomMode
                                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/50'
                                  : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                              }`}
                            >
                              + Custom Input
                            </button>
                          </div>

                          {!isCustomMode ? (
                            sampleCases[activeSampleTab] ? (
                              <div className="space-y-2">
                                <div>
                                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Input:</span>
                                  <pre className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/80 text-zinc-200 whitespace-pre-wrap mt-0.5">
                                    {sampleCases[activeSampleTab].input}
                                  </pre>
                                </div>
                                <div>
                                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Expected Output:</span>
                                  <pre className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/80 text-zinc-200 whitespace-pre-wrap mt-0.5">
                                    {sampleCases[activeSampleTab].output}
                                  </pre>
                                </div>
                              </div>
                            ) : (
                              <div className="text-zinc-500 py-6 text-center">No sample test case available.</div>
                            )
                          ) : (
                            <div className="grid grid-cols-2 gap-3 flex-1">
                              <div className="flex flex-col">
                                <span className="text-[10px] text-zinc-400 mb-1">Standard Input (stdin):</span>
                                <textarea
                                  value={customStdin}
                                  onChange={(e) => setCustomStdin(e.target.value)}
                                  placeholder="Enter custom stdin lines here..."
                                  className="flex-1 p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-white resize-none focus:outline-none font-mono text-xs"
                                />
                                <button
                                  onClick={handleRunCustomCode}
                                  disabled={executingCustom}
                                  className="mt-2 py-1 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-1.5 self-start cursor-pointer disabled:opacity-50"
                                >
                                  {executingCustom ? 'Running...' : 'Run Custom'}
                                </button>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[10px] text-zinc-400 mb-1">Custom Output:</span>
                                <div className="flex-1 p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 overflow-y-auto whitespace-pre-wrap font-mono text-xs">
                                  {customOutput ? (
                                    customOutput.stderr ? (
                                      <span className="text-rose-400">{customOutput.stderr}</span>
                                    ) : (
                                      customOutput.stdout || '<No output>'
                                    )
                                  ) : (
                                    <span className="text-zinc-600">Enter custom input and click &apos;Run Custom&apos;...</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Tab 2: LeetCode Test Result View */}
                      {consoleTab === 'result' && (
                        <div className="flex-1 p-3 overflow-y-auto font-mono text-xs flex flex-col">
                          {executingCode ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-zinc-400">
                              <span className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></span>
                              <span className="text-xs">Evaluating your code against sample test cases...</span>
                            </div>
                          ) : !runStatus ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-zinc-500">
                              <Play className="w-8 h-8 text-zinc-700" />
                              <span>Click &quot;Run&quot; above to execute your solution against test cases.</span>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {/* LeetCode Status Pill */}
                              <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                                <div className="flex items-center gap-2">
                                  {runStatus.allPassed ? (
                                    <span className="text-emerald-400 font-bold text-sm sm:text-base flex items-center gap-1.5">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                      Accepted
                                    </span>
                                  ) : (
                                    <span className="text-rose-400 font-bold text-sm sm:text-base flex items-center gap-1.5">
                                      <XCircle className="w-4 h-4 text-rose-400" />
                                      Wrong Answer
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                    runStatus.allPassed
                                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                      : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                                  }`}>
                                    {runStatus.passedCount} / {runStatus.totalCount} Test Cases Passed
                                  </span>
                                  {runStatus.allPassed && (
                                    <span className="text-emerald-400 text-xs hidden sm:inline flex items-center gap-1 font-sans">
                                      <Sparkles className="w-3.5 h-3.5" />
                                      Ready to submit!
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Case Pills for Result */}
                              {sampleEvaluations && sampleEvaluations.length > 0 && (
                                <>
                                  <div className="flex items-center gap-2">
                                    {sampleEvaluations.map((ev, idx) => (
                                      <button
                                        key={idx}
                                        onClick={() => setSelectedCaseResultIdx(idx)}
                                        className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                                          selectedCaseResultIdx === idx
                                            ? 'bg-zinc-800 text-white border border-zinc-600'
                                            : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                                        }`}
                                      >
                                        <span className={`w-2 h-2 rounded-full ${ev.passed ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                                        Case {ev.testCaseIndex}
                                      </button>
                                    ))}
                                  </div>

                                  {/* Selected Case Result Card */}
                                  {sampleEvaluations[selectedCaseResultIdx] && (
                                    <div className="space-y-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                                      <div>
                                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Input:</span>
                                        <pre className="p-2 rounded bg-zinc-900 text-zinc-200 mt-0.5 whitespace-pre-wrap">
                                          {sampleEvaluations[selectedCaseResultIdx].input}
                                        </pre>
                                      </div>

                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Your Output:</span>
                                          <pre className={`p-2 rounded mt-0.5 whitespace-pre-wrap ${
                                            sampleEvaluations[selectedCaseResultIdx].passed
                                              ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-900/40'
                                              : 'bg-rose-950/40 text-rose-300 border border-rose-900/40'
                                          }`}>
                                            {sampleEvaluations[selectedCaseResultIdx].actualOutput || '<No output>'}
                                          </pre>
                                        </div>
                                        <div>
                                          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Expected Output:</span>
                                          <pre className="p-2 rounded bg-zinc-900 text-zinc-200 mt-0.5 whitespace-pre-wrap border border-zinc-800">
                                            {sampleEvaluations[selectedCaseResultIdx].expectedOutput}
                                          </pre>
                                        </div>
                                      </div>

                                      {sampleEvaluations[selectedCaseResultIdx].error && (
                                        <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs">
                                          <span className="font-bold block mb-1">Runtime / Compilation Stderr:</span>
                                          <pre className="whitespace-pre-wrap font-mono text-[11px]">
                                            {sampleEvaluations[selectedCaseResultIdx].error}
                                          </pre>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </>
                              )}

                              {runStatus.error && (
                                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs whitespace-pre-wrap font-mono">
                                  {runStatus.error}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20 text-zinc-500">No question selected</div>
          )}
        </div>

        {/* Right Sidebar: Question Palette */}
        <aside className="w-64 border-l border-zinc-800 bg-zinc-950 p-4 shrink-0 hidden md:block overflow-y-auto">
          <QuestionPalette
            questions={test.questions}
            currentIndex={currentIndex}
            onSelect={(idx) => {
              setCurrentIndex(idx);
              setRunStatus(null);
              setSampleEvaluations(null);
            }}
            answersMap={answersMap}
            reviewMap={reviewMap}
          />
        </aside>
      </div>
    </div>
  );
}

export default function AssessmentArenaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
            <span>Loading assessment arena...</span>
          </div>
        </div>
      }
    >
      <AssessmentArenaContent />
    </Suspense>
  );
}
