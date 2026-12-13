'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  Code2,
  FileUp,
  ShieldCheck,
  Zap,
  ArrowRight,
  Terminal,
  Clock,
  Sparkles,
  GraduationCap,
  CheckCircle2,
  ChevronDown,
  Layers,
  Cpu,
  Lock,
  Flame,
  Award,
  BookOpen,
  HelpCircle,
  Activity
} from 'lucide-react';
import { authAPI } from '@/lib/api';
import { User } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [activeCodeLang, setActiveCodeLang] = useState<'python' | 'java' | 'cpp' | 'c' | 'javascript'>('python');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setUser(authAPI.getCurrentUser());
  }, []);

  const handleJoinTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessCode.trim()) {
      setError('Please enter a valid test access code');
      return;
    }
    const cleanCode = accessCode.trim().toUpperCase();
    router.push(`/test/${cleanCode}`);
  };

  const codeSnippets: Record<string, { code: string; runtime: string }> = {
    python: {
      code: `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []\n\n# Execution: Passed all test cases (0.04s)`,
      runtime: 'Python 3.10 Runtime'
    },
    java: {
      code: `import java.util.*;\n\npublic class Solution {\n    public static int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int diff = target - nums[i];\n            if (map.containsKey(diff)) {\n                return new int[] { map.get(diff), i };\n            }\n            map.put(nums[i], i);\n        }\n        return new int[0];\n    }\n}`,
      runtime: 'Java 15 OpenJDK'
    },
    cpp: {
      code: `#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nvector<int> twoSum(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < nums.size(); i++) {\n        int comp = target - nums[i];\n        if (seen.count(comp)) return {seen[comp], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}`,
      runtime: 'G++ 10.2 Compiler'
    },
    c: {
      code: `#include <stdio.h>\n#include <stdlib.h>\n\nint* twoSum(int* nums, int numsSize, int target, int* returnSize) {\n    int* res = (int*)malloc(2 * sizeof(int));\n    *returnSize = 2;\n    for (int i = 0; i < numsSize; i++) {\n        for (int j = i + 1; j < numsSize; j++) {\n            if (nums[i] + nums[j] == target) {\n                res[0] = i; res[1] = j;\n                return res;\n            }\n        }\n    }\n    *returnSize = 0;\n    return NULL;\n}`,
      runtime: 'GCC 10.2 Compiler'
    },
    javascript: {
      code: `function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n}\n\n// Node.js 18 Sandbox - Sub-second Execution`,
      runtime: 'Node.js 18 Engine'
    }
  };

  const faqs = [
    {
      q: 'Which programming languages are supported in coding questions?',
      a: 'Techify natively supports 5 programming languages: Python 3, Java (OpenJDK), C (GCC), C++ (G++), and JavaScript (Node.js). Each comes with language-specific boilerplates, syntax highlighting, and sandboxed test execution.'
    },
    {
      q: 'How does the proctoring and anti-cheat mechanism work?',
      a: 'When an assessment starts, full-screen mode is enforced. The assessment engine continuously monitors tab switches and browser window blur events. Any attempt to leave the test records a strike violation and triggers immediate warnings.'
    },
    {
      q: 'Can candidates test custom inputs and sample test cases?',
      a: 'Yes! The assessment arena features a built-in interactive console with two tabs: one to run arbitrary standard input (stdin) for manual debugging, and another to run code against public sample test cases before submitting.'
    },
    {
      q: 'How are test results and scores calculated?',
      a: 'MCQ questions are evaluated instantaneously against the answer key. Coding problems are executed against hidden evaluation test cases, awarding proportional marks based on passed test cases.'
    },
    {
      q: 'What if a candidate’s connection drops briefly during a test?',
      a: 'Answers are auto-saved in real-time on every question change and code edit. If a candidate refreshes or reconnects, their answers and editor state remain preserved.'
    }
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      <Navbar />

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-32 px-4 sm:px-6 lg:px-8 border-b border-zinc-800/60">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))] pointer-events-none" />

          <div className="max-w-5xl mx-auto text-center flex flex-col items-center relative z-10">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-8 shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              Next-Gen Online Assessment & Coding Platform
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.12]">
              Demonstrate Your Code. <br />
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Excel in Technical Assessments.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-xl text-zinc-400 max-w-2xl leading-relaxed">
              Take proctored online examinations featuring real-time code execution across{' '}
              <span className="text-zinc-200 font-semibold">Java, Python, C, C++, and JavaScript</span>, interactive MCQs, and instant automated scorecards.
            </p>

            {/* Candidate Quick Launcher Form (Hero CTA) */}
            <div id="join" className="mt-10 w-full max-w-xl mx-auto">
              <div className="p-3 sm:p-4 rounded-3xl bg-zinc-900/90 border border-zinc-800 shadow-2xl shadow-indigo-950/40 backdrop-blur-md">
                <form onSubmit={handleJoinTest} className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <Terminal className="w-5 h-5 text-indigo-400 absolute left-4 top-3.5" />
                    <input
                      type="text"
                      value={accessCode}
                      onChange={(e) => {
                        setAccessCode(e.target.value);
                        setError('');
                      }}
                      placeholder="ENTER TEST CODE (e.g. TC-8921)"
                      className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-700/80 text-white placeholder-zinc-500 font-mono tracking-wider text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-center sm:text-left"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-3.5 px-7 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all shrink-0"
                  >
                    Start Assessment
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {error && <p className="text-rose-400 text-xs mt-2 font-medium text-center">{error}</p>}

                {/* Trust Badges */}
                <div className="mt-4 pt-3 border-t border-zinc-800/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 px-2">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    Live Countdown Timer
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Anti-Cheat Proctoring
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    Instant Scorecards
                  </span>
                </div>
              </div>
            </div>

            {/* Student Account Quick CTA */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs">
              <span className="text-zinc-400">Are you a student or candidate?</span>
              <div className="flex items-center gap-2">
                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-semibold transition-all flex items-center gap-1.5"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  Student Sign Up (Free)
                </Link>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 font-semibold transition-all"
                >
                  Student Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5-Language Interactive Code Showcase */}
        <section id="languages" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 text-xs font-semibold mb-3 border border-violet-500/20">
              <Code2 className="w-3.5 h-3.5" />
              Multi-Language Assessment Sandbox
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Supports 5 Industry-Standard Languages
            </h2>
            <p className="text-sm text-zinc-400 mt-2">
              Solve coding challenges in your language of choice. Powered by the Monaco Editor with instant compiler feedback.
            </p>
          </div>

          <div className="max-w-4xl mx-auto rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden">
            {/* Language Switcher Tabs */}
            <div className="flex border-b border-zinc-800 bg-zinc-950/80 px-4 pt-3 gap-2 overflow-x-auto">
              {(['python', 'java', 'cpp', 'c', 'javascript'] as const).map((lang) => {
                const labelMap = {
                  python: 'Python 3',
                  java: 'Java 15',
                  cpp: 'C++ 20',
                  c: 'C (GCC)',
                  javascript: 'JavaScript'
                };

                return (
                  <button
                    key={lang}
                    onClick={() => setActiveCodeLang(lang)}
                    className={`px-4 py-2.5 rounded-t-xl text-xs font-mono font-semibold transition-all border-b-2 whitespace-nowrap ${
                      activeCodeLang === lang
                        ? 'border-indigo-500 text-indigo-400 bg-zinc-900 shadow-sm'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {labelMap[lang]}
                  </button>
                );
              })}
            </div>

            {/* Code Body */}
            <div className="p-6 bg-[#18181b] flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 text-xs text-zinc-400">
                <span className="font-mono text-indigo-400">solution.{activeCodeLang === 'javascript' ? 'js' : activeCodeLang === 'cpp' ? 'cpp' : activeCodeLang}</span>
                <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[11px]">
                  {codeSnippets[activeCodeLang].runtime}
                </span>
              </div>
              <pre className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800/80 font-mono text-xs sm:text-sm text-zinc-200 overflow-x-auto leading-relaxed mt-4">
                <code>{codeSnippets[activeCodeLang].code}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 bg-zinc-900/40 border-y border-zinc-800/80 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block mb-2">
                Candidate Workflow
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                How Candidates Take Assessments
              </h2>
              <p className="text-sm text-zinc-400 mt-2">
                A seamless, fair, and high-performance evaluation process from start to finish.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 relative group hover:border-indigo-500/40 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-bold font-mono text-lg mb-6">
                  01
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Enter Test Code</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Join using an exam key provided by your organization or instructor. Verify your candidate details and review test guidelines.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 relative group hover:border-indigo-500/40 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-violet-600/10 border border-violet-500/30 text-violet-400 flex items-center justify-center font-bold font-mono text-lg mb-6">
                  02
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Proctored Exam Arena</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Solve 4-option MCQs and coding challenges in a secure fullscreen environment with synchronized countdown timers and question palettes.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 relative group hover:border-indigo-500/40 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-cyan-600/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-bold font-mono text-lg mb-6">
                  03
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Instant Automated Scorecard</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Your answers and code are automatically compiled and evaluated against hidden test cases, returning detailed feedback and scores immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block mb-2">
              Platform Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Engineered for Speed, Accuracy & Integrity
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-indigo-500/50 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4">
                <Code2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white">Monaco Code Editor</h4>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                The same engine that powers VS Code. Features bracket matching, line numbers, syntax highlighting, and auto-indentation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-violet-500/50 transition-all">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white">Anti-Cheat Proctoring Guard</h4>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Tab-switch detection, window blur listeners, fullscreen enforcement, and automated strike logging ensure exam integrity.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-emerald-500/50 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white">Sub-Second Code Runner</h4>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Instant sandboxed execution across Python, Java, C, C++, and Node.js with standard input and runtime diagnostics.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-amber-500/50 transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white">Synchronized Timer</h4>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Live countdown clock with critical warnings under 5 minutes and fail-safe automatic submission on expiration.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-cyan-500/50 transition-all">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white">Question Navigator Palette</h4>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Interactive status grid tracking Answered, Marked for Review, and Unanswered questions with 1-click jump navigation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-rose-500/50 transition-all">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white">Instant Scorecards & Confetti</h4>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Celebratory feedback upon passing, detailed percentage accuracy, and individual answer review breakdowns.
              </p>
            </div>
          </div>
        </section>

        {/* About Techify Section */}
        <section id="about" className="py-20 bg-zinc-900/40 border-y border-zinc-800/80 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                About Techify Platform
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Empowering Technical Talent & Academic Institutions
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Techify is an enterprise-grade technical assessment platform designed from the ground up for universities, coding bootcamps, and engineering recruitment teams.
              </p>
              <p className="text-sm text-zinc-400 leading-relaxed">
                By combining automated PDF question parsing for multiple-choice questions with high-performance sandboxed code execution, Techify eliminates grading friction while ensuring 100% assessment integrity.
              </p>
              <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold text-zinc-300">
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Full Stack Next.js & Node.js
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  MongoDB Scalable Storage
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  5 Supported Languages
                </span>
              </div>
            </div>

            <div className="w-full md:w-5/12 p-6 rounded-3xl bg-zinc-950 border border-zinc-800 shadow-xl space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                Live Assessment Metrics
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold block">Execution Latency</span>
                  <span className="text-xl font-mono font-bold text-emerald-400">&lt; 350ms</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold block">Proctoring Accuracy</span>
                  <span className="text-xl font-mono font-bold text-indigo-400">100%</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold block">Supported Langs</span>
                  <span className="text-xl font-mono font-bold text-amber-400">5 Run-times</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold block">Database SLA</span>
                  <span className="text-xl font-mono font-bold text-cyan-400">99.9%</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block mb-2">
              Common Questions
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm text-white"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 transition-transform ${
                        isOpen ? 'rotate-180 text-indigo-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs text-zinc-400 leading-relaxed border-t border-zinc-800/60">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Comprehensive Dark-Mode Footer */}
      <footer className="border-t border-zinc-800 bg-zinc-950 pt-16 pb-12 px-4 sm:px-6 lg:px-8 text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-zinc-800/80">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold">
                <Terminal className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">Techify</span>
            </div>
            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              Modern online assessment platform featuring smart PDF question extraction, 5-language code sandboxing, and proctored examination environments.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
              <span className="text-xs text-emerald-400 font-medium">All Assessment Systems Operational</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px] mb-3">
              Student Portal
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/#join" className="hover:text-white transition-colors">
                  Take Assessment
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-white transition-colors">
                  Student Sign Up (Free)
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Student Sign In
                </Link>
              </li>
              <li>
                <Link href="/candidate" className="hover:text-white transition-colors">
                  My Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white transition-colors">
                  Student FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px] mb-3">
              Tech Stack & Compliance
            </h4>
            <ul className="space-y-2 text-zinc-400">
              <li>Next.js 15+ App Router</li>
              <li>Node.js & Express API</li>
              <li>MongoDB Atlas Storage</li>
              <li>Monaco VS Code Editor</li>
              <li>Piston Multi-Language Sandbox</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-500 text-[11px]">
          <p>&copy; 2026 Techify Assessment Engine. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-zinc-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-zinc-400 cursor-pointer">Terms of Assessment</span>
            <span className="hover:text-zinc-400 cursor-pointer">Security Safeguards</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
