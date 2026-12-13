'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  ArrowLeft,
  FileUp,
  Code2,
  ListOrdered,
  Plus,
  Trash2,
  CheckCircle,
  Copy,
  Check,
  AlertCircle,
  Clock,
  Sparkles,
  Trophy,
  Save,
  FileCheck,
  Layers,
  Eye,
  X,
  BookOpen,
  Settings,
  ChevronRight,
  Shield,
  HelpCircle,
  Terminal,
  ExternalLink,
  ChevronDown,
  Lock
} from 'lucide-react';
import { testAPI, questionAPI, submissionAPI, questionSetAPI, dsaAPI } from '@/lib/api';
import { Test, Question, ParsedPdfQuestion, QuestionSet } from '@/lib/types';

function AdminTestDetailContent() {
  const params = useParams();
  const testId = (params?.id as string) || '';
  const router = useRouter();

  const [test, setTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Pipeline Stepper Active Tab:
  // Step 1: 'details'
  // Step 2: 'sets' | 'pdf' | 'mcq'
  // Step 3: 'dsa' | 'coding'
  // Step 4: 'bank'
  // Step 5: 'results'
  const [activeTab, setActiveTab] = useState<'details' | 'sets' | 'pdf' | 'mcq' | 'dsa' | 'coding' | 'bank' | 'results'>('details');
  const [copiedCode, setCopiedCode] = useState(false);

  // Step 1: Test Details & Configuration State
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDuration, setEditDuration] = useState(60);
  const [editPassingMarks, setEditPassingMarks] = useState(40);
  const [editEnableFullscreen, setEditEnableFullscreen] = useState(true);
  const [editShuffleQuestions, setEditShuffleQuestions] = useState(false);
  const [editMaxTabSwitches, setEditMaxTabSwitches] = useState(3);
  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsSaveSuccess, setDetailsSaveSuccess] = useState('');

  // Step 2: Question Sets State
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([]);
  const [loadingSets, setLoadingSets] = useState(false);
  const [setFilter, setSetFilter] = useState<'all' | 'aptitude' | 'coding' | 'mixed'>('all');
  const [inspectingSet, setInspectingSet] = useState<QuestionSet | null>(null);
  const [importingSetId, setImportingSetId] = useState<string | null>(null);
  const [setBatchImportSuccess, setSetBatchImportSuccess] = useState('');

  // Step 2: PDF Extraction State
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedQuestions, setExtractedQuestions] = useState<ParsedPdfQuestion[]>([]);
  const [importing, setImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState('');

  // Step 2: Manual MCQ State
  const [mcqTitle, setMcqTitle] = useState('');
  const [mcqOptions, setMcqOptions] = useState(['', '', '', '']);
  const [mcqCorrectIndex, setMcqCorrectIndex] = useState(0);
  const [mcqMarks, setMcqMarks] = useState(1);
  const [mcqExplanation, setMcqExplanation] = useState('');
  const [savingMcq, setSavingMcq] = useState(false);

  // Step 3: DSA Problems State
  const [dsaProblems, setDsaProblems] = useState<Question[]>([]);
  const [loadingDsa, setLoadingDsa] = useState(false);
  const [importingDsaId, setImportingDsaId] = useState<string | null>(null);

  // Step 3: Coding Challenge Creator State
  const [codingTitle, setCodingTitle] = useState('');
  const [codingDesc, setCodingDesc] = useState('');
  const [codingConstraints, setCodingConstraints] = useState('1 <= N <= 10^5\nTime Limit: 2.0s\nMemory Limit: 256MB');
  const [codingInputFormat, setCodingInputFormat] = useState('First line contains an integer T...');
  const [codingOutputFormat, setCodingOutputFormat] = useState('Print the evaluated answer on a new line...');
  const [codingMarks, setCodingMarks] = useState(10);
  const [sampleCases, setSampleCases] = useState([{ input: '5\n1 2 3 4 5', output: '15', explanation: 'Sum of elements' }]);
  const [hiddenCases, setHiddenCases] = useState([{ input: '3\n10 20 30', output: '60' }, { input: '1\n99', output: '99' }]);
  const [savingCoding, setSavingCoding] = useState(false);

  // Step 5: Leaderboard State
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  useEffect(() => {
    fetchTest();
    fetchSets('all');
    fetchDsaProblems();
  }, [testId]);

  const fetchDsaProblems = async () => {
    try {
      setLoadingDsa(true);
      const data = await dsaAPI.getAll('all');
      setDsaProblems(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingDsa(false);
    }
  };

  const handleImportDsaProblem = async (problemId: string) => {
    try {
      setImportingDsaId(problemId);
      setSetBatchImportSuccess('');
      const res = await questionSetAPI.importQuestionsToTest(testId, undefined, [problemId]);
      setSetBatchImportSuccess(res.message || 'DSA problem successfully added to test!');
      fetchTest();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to import DSA problem');
    } finally {
      setImportingDsaId(null);
    }
  };

  const fetchSets = async (category = 'all') => {
    try {
      setLoadingSets(true);
      const data = await questionSetAPI.getAll(category);
      setQuestionSets(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingSets(false);
    }
  };

  const handleFilterChange = (cat: 'all' | 'aptitude' | 'coding' | 'mixed') => {
    setSetFilter(cat);
    fetchSets(cat);
  };

  const handleImportSet = async (setId: string) => {
    try {
      setImportingSetId(setId);
      setSetBatchImportSuccess('');
      const res = await questionSetAPI.importQuestionsToTest(testId, setId);
      setSetBatchImportSuccess(res.message || 'Successfully imported questions!');
      fetchTest();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to import set questions');
    } finally {
      setImportingSetId(null);
    }
  };

  const fetchTest = async () => {
    try {
      setLoading(true);
      const data = await testAPI.getById(testId);
      setTest(data);
      if (data) {
        setEditTitle(data.title || '');
        setEditDesc(data.description || '');
        setEditCategory(data.category || 'Full Stack Engineering');
        setEditDuration(data.durationMinutes || 60);
        setEditPassingMarks(data.passingMarks || 40);
        setEditEnableFullscreen(data.settings?.enableFullscreen ?? true);
        setEditShuffleQuestions(data.settings?.shuffleQuestions ?? false);
        setEditMaxTabSwitches(data.settings?.maxTabSwitches ?? 3);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTestDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;

    try {
      setSavingDetails(true);
      setDetailsSaveSuccess('');
      const updated = await testAPI.update(testId, {
        title: editTitle,
        description: editDesc,
        category: editCategory,
        durationMinutes: Number(editDuration),
        passingMarks: Number(editPassingMarks),
        settings: {
          enableFullscreen: editEnableFullscreen,
          shuffleQuestions: editShuffleQuestions,
          maxTabSwitches: Number(editMaxTabSwitches),
          showScoreImmediately: true
        }
      });
      setTest(updated);
      setDetailsSaveSuccess('Test details & proctoring configuration saved successfully!');
      setTimeout(() => setDetailsSaveSuccess(''), 3000);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update test details');
    } finally {
      setSavingDetails(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      setLoadingLeaderboard(true);
      const subs = await submissionAPI.getLeaderboard(testId);
      setLeaderboard(subs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  const copyCode = () => {
    if (!test) return;
    navigator.clipboard.writeText(test.accessCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // PDF Upload & Extraction Handler
  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) return;

    try {
      setExtracting(true);
      setImportSuccess('');
      const res = await questionAPI.uploadPdf(pdfFile);
      setExtractedQuestions(res.questions);
      if (res.questions.length === 0) {
        alert('No MCQs could be automatically recognized from this PDF. Ensure it has numbered questions with 4 options.');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to extract questions from PDF');
    } finally {
      setExtracting(false);
    }
  };

  const handleUpdateExtractedQuestion = (idx: number, field: string, value: any) => {
    const updated = [...extractedQuestions];
    if (field === 'title') updated[idx].title = value;
    else if (field === 'correctOptionIndex') updated[idx].correctOptionIndex = Number(value);
    else if (field === 'explanation') updated[idx].explanation = value;
    setExtractedQuestions(updated);
  };

  const handleUpdateExtractedOption = (qIdx: number, optIdx: number, value: string) => {
    const updated = [...extractedQuestions];
    updated[qIdx].options[optIdx] = value;
    setExtractedQuestions(updated);
  };

  const handleDeleteExtractedQuestion = (idx: number) => {
    setExtractedQuestions(extractedQuestions.filter((_, i) => i !== idx));
  };

  const handleBulkImport = async () => {
    if (extractedQuestions.length === 0) return;
    try {
      setImporting(true);
      await questionAPI.bulkImport(testId, extractedQuestions);
      setImportSuccess(`Successfully imported ${extractedQuestions.length} questions into the assessment!`);
      setExtractedQuestions([]);
      setPdfFile(null);
      fetchTest();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Bulk import failed');
    } finally {
      setImporting(false);
    }
  };

  // Add Manual MCQ
  const handleSaveMcq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mcqTitle.trim()) return;

    try {
      setSavingMcq(true);
      await questionAPI.create({
        testId,
        type: 'mcq',
        title: mcqTitle,
        marks: Number(mcqMarks),
        mcqData: {
          options: mcqOptions,
          correctOptionIndex: Number(mcqCorrectIndex),
          explanation: mcqExplanation
        }
      });
      setMcqTitle('');
      setMcqOptions(['', '', '', '']);
      setMcqExplanation('');
      fetchTest();
      setActiveTab('bank');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save MCQ');
    } finally {
      setSavingMcq(false);
    }
  };

  // Add Coding Challenge
  const handleSaveCoding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codingTitle.trim()) return;

    try {
      setSavingCoding(true);
      await questionAPI.create({
        testId,
        type: 'coding',
        title: codingTitle,
        description: codingDesc,
        marks: Number(codingMarks),
        codingData: {
          constraints: codingConstraints,
          inputFormat: codingInputFormat,
          outputFormat: codingOutputFormat,
          boilerplates: {
            python: '# Python 3\nclass Solution:\n    def solve(self):\n        pass\n',
            java: 'import java.util.*;\n\nclass Solution {\n    public void solve() {\n    }\n}\n',
            cpp: '#include <iostream>\nusing namespace std;\n\nclass Solution {\npublic:\n    void solve() {\n    }\n};\n',
            c: '#include <stdio.h>\n\nvoid solve() {\n}\n',
            javascript: 'function solve() {\n}\n'
          },
          sampleCases,
          hiddenCases,
          timeLimit: 2,
          memoryLimit: 256
        }
      });
      setCodingTitle('');
      setCodingDesc('');
      fetchTest();
      setActiveTab('bank');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save coding question');
    } finally {
      setSavingCoding(false);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!confirm('Are you sure you want to remove this question from the test?')) return;
    try {
      await questionAPI.delete(qId);
      fetchTest();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete question');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-zinc-500 animate-pulse text-xs">
          Loading assessment workflow...
        </div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
          <h2 className="text-xl font-bold">Assessment Not Found</h2>
          <Link href="/admin_techify_2026" className="mt-4 px-4 py-2 rounded-xl bg-zinc-800 text-sm font-semibold">
            Back to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const mcqQuestions = (test.questions || []).filter((q: any) => q.type === 'mcq');
  const codingQuestions = (test.questions || []).filter((q: any) => q.type === 'coding');
  const totalQuestions = test.questions?.length || 0;

  const isStep1Active = activeTab === 'details';
  const isStep2Active = activeTab === 'sets' || activeTab === 'pdf' || activeTab === 'mcq';
  const isStep3Active = activeTab === 'dsa' || activeTab === 'coding';
  const isStep4Active = activeTab === 'bank';
  const isStep5Active = activeTab === 'results';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-indigo-500">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Breadcrumb Top Navigation */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link href="/admin_techify_2026" className="hover:text-white flex items-center gap-1 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Admin Dashboard</span>
            </Link>
            <span>/</span>
            <span className="text-zinc-200 font-semibold">{test.title}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
              <span className="text-zinc-500 uppercase text-[10px] font-bold">Access Code:</span>
              <span className="font-mono font-extrabold text-indigo-400 tracking-wider">{test.accessCode}</span>
              <button
                onClick={copyCode}
                title="Copy Access Code"
                className="p-1 hover:text-white text-zinc-400 transition-colors cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <Link
              href={`/test/${test.accessCode}`}
              target="_blank"
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Exam</span>
            </Link>
          </div>
        </div>

        {/* 2-Column Workflow Pipeline Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* ======================================================== */}
          {/* LEFT NAVBAR: Pipeline Stepper Connected with Vertical Line */}
          {/* ======================================================== */}
          <aside className="w-full lg:w-80 shrink-0 bg-zinc-900/95 border border-zinc-800 rounded-3xl p-5 shadow-2xl flex flex-col gap-6 lg:sticky lg:top-6">
            
            {/* Pipeline Header */}
            <div className="pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Test Builder Workflow</span>
              </div>
              <h2 className="text-sm font-extrabold text-white truncate">{test.title}</h2>
              <span className="text-[11px] text-zinc-400">
                {totalQuestions} Questions &bull; {test.durationMinutes} Minutes
              </span>
            </div>

            {/* Stepper Timeline Connected with Continuous Vertical Line */}
            <div className="relative pl-7 before:absolute before:left-[13px] before:top-3 before:bottom-3 before:w-[2px] before:bg-gradient-to-b before:from-indigo-500 via-indigo-700/60 before:to-zinc-800 space-y-6">
              
              {/* STEP 1: Test Details & Settings */}
              <div className="relative">
                <button
                  onClick={() => setActiveTab('details')}
                  className="w-full text-left group transition-all cursor-pointer"
                >
                  {/* Circular Node on the line */}
                  <span className={`absolute -left-7 top-0.5 w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs border transition-all ${
                    isStep1Active
                      ? 'bg-indigo-600 text-white border-indigo-400 ring-4 ring-indigo-500/20 shadow-lg shadow-indigo-600/30'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400 group-hover:border-zinc-500'
                  }`}>
                    1
                  </span>
                  <div className="pl-3">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-xs font-bold transition-colors ${isStep1Active ? 'text-indigo-400' : 'text-zinc-200 group-hover:text-white'}`}>
                        Test Details & Rules
                      </h3>
                      <span className="text-[10px] font-mono text-zinc-500">{test.durationMinutes}m</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                      Name, duration, passing & proctoring
                    </p>
                  </div>
                </button>
              </div>

              {/* STEP 2: Select or Upload MCQ */}
              <div className="relative">
                <button
                  onClick={() => {
                    if (!isStep2Active) setActiveTab('sets');
                  }}
                  className="w-full text-left group transition-all cursor-pointer"
                >
                  {/* Circular Node on the line */}
                  <span className={`absolute -left-7 top-0.5 w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs border transition-all ${
                    isStep2Active
                      ? 'bg-emerald-600 text-white border-emerald-400 ring-4 ring-emerald-500/20 shadow-lg shadow-emerald-600/30'
                      : mcqQuestions.length > 0
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-500'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400 group-hover:border-zinc-500'
                  }`}>
                    {mcqQuestions.length > 0 && !isStep2Active ? <Check className="w-3.5 h-3.5" /> : '2'}
                  </span>
                  <div className="pl-3">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-xs font-bold transition-colors ${isStep2Active ? 'text-emerald-400' : 'text-zinc-200 group-hover:text-white'}`}>
                        Select or Upload MCQ
                      </h3>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                        mcqQuestions.length > 0
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {mcqQuestions.length} Added
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                      Aptitude & Technical questions
                    </p>
                  </div>
                </button>

                {/* Sub-items under Step 2 */}
                <div className="pl-3 pt-2.5 space-y-1">
                  <button
                    onClick={() => setActiveTab('sets')}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11px] flex items-center justify-between transition-all cursor-pointer ${
                      activeTab === 'sets'
                        ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Layers className="w-3.5 h-3.5" />
                      Import from Question Sets
                    </span>
                    <span className={`text-[9px] font-mono px-1 rounded ${activeTab === 'sets' ? 'bg-indigo-700 text-white font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                      10 Ready Sets
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('pdf')}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11px] flex items-center justify-between transition-all cursor-pointer ${
                      activeTab === 'pdf'
                        ? 'bg-violet-600 text-white font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <FileUp className="w-3.5 h-3.5" />
                      Smart PDF MCQ Extractor
                    </span>
                    <span className={`text-[9px] font-mono px-1 rounded ${activeTab === 'pdf' ? 'bg-violet-700 text-white font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                      AI/Regex
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('mcq')}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11px] flex items-center justify-between transition-all cursor-pointer ${
                      activeTab === 'mcq'
                        ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Plus className="w-3.5 h-3.5" />
                      Add Single MCQ
                    </span>
                    <span className={`text-[9px] font-mono px-1 rounded ${activeTab === 'mcq' ? 'bg-cyan-700 text-white font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                      Manual
                    </span>
                  </button>
                </div>
              </div>

              {/* STEP 3: Coding Questions (Optional) */}
              <div className="relative">
                <button
                  onClick={() => {
                    if (!isStep3Active) setActiveTab('dsa');
                  }}
                  className="w-full text-left group transition-all cursor-pointer"
                >
                  {/* Circular Node on the line */}
                  <span className={`absolute -left-7 top-0.5 w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs border transition-all ${
                    isStep3Active
                      ? 'bg-indigo-600 text-white border-indigo-400 ring-4 ring-indigo-500/20 shadow-lg shadow-indigo-600/30'
                      : codingQuestions.length > 0
                      ? 'bg-indigo-950 text-indigo-400 border-indigo-500'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400 group-hover:border-zinc-500'
                  }`}>
                    {codingQuestions.length > 0 && !isStep3Active ? <Check className="w-3.5 h-3.5" /> : '3'}
                  </span>
                  <div className="pl-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <h3 className={`text-xs font-bold transition-colors ${isStep3Active ? 'text-indigo-400' : 'text-zinc-200 group-hover:text-white'}`}>
                          Coding Questions
                        </h3>
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Optional
                        </span>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                        codingQuestions.length > 0
                          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {codingQuestions.length} Added
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                      DSA & Algorithmic challenges
                    </p>
                  </div>
                </button>

                {/* Sub-items under Step 3 */}
                <div className="pl-3 pt-2.5 space-y-1">
                  <button
                    onClick={() => setActiveTab('dsa')}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11px] flex items-center justify-between transition-all cursor-pointer ${
                      activeTab === 'dsa'
                        ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Code2 className="w-3.5 h-3.5" />
                      Import DSA Problems
                    </span>
                    <span className={`text-[9px] font-mono px-1 rounded ${activeTab === 'dsa' ? 'bg-emerald-700 text-white font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                      10 Ready
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('coding')}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11px] flex items-center justify-between transition-all cursor-pointer ${
                      activeTab === 'coding'
                        ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Terminal className="w-3.5 h-3.5" />
                      Add Coding Question
                    </span>
                    <span className={`text-[9px] font-mono px-1 rounded ${activeTab === 'coding' ? 'bg-indigo-700 text-white font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                      5 Langs
                    </span>
                  </button>
                </div>
              </div>

              {/* STEP 4: Question Bank */}
              <div className="relative">
                <button
                  onClick={() => setActiveTab('bank')}
                  className="w-full text-left group transition-all cursor-pointer"
                >
                  {/* Circular Node on the line */}
                  <span className={`absolute -left-7 top-0.5 w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs border transition-all ${
                    isStep4Active
                      ? 'bg-indigo-600 text-white border-indigo-400 ring-4 ring-indigo-500/20 shadow-lg shadow-indigo-600/30'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400 group-hover:border-zinc-500'
                  }`}>
                    4
                  </span>
                  <div className="pl-3">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-xs font-bold transition-colors ${isStep4Active ? 'text-indigo-400' : 'text-zinc-200 group-hover:text-white'}`}>
                        Question Bank
                      </h3>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.2 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {totalQuestions} Total
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                      Review & manage all questions
                    </p>
                  </div>
                </button>
              </div>

              {/* STEP 5: Submissions & Leaderboard */}
              <div className="relative">
                <button
                  onClick={() => {
                    setActiveTab('results');
                    fetchLeaderboard();
                  }}
                  className="w-full text-left group transition-all cursor-pointer"
                >
                  {/* Circular Node on the line */}
                  <span className={`absolute -left-7 top-0.5 w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs border transition-all ${
                    isStep5Active
                      ? 'bg-amber-600 text-white border-amber-400 ring-4 ring-amber-500/20 shadow-lg shadow-amber-600/30'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400 group-hover:border-zinc-500'
                  }`}>
                    5
                  </span>
                  <div className="pl-3">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-xs font-bold transition-colors ${isStep5Active ? 'text-amber-400' : 'text-zinc-200 group-hover:text-white'}`}>
                        Submissions & Leaderboard
                      </h3>
                      <span className="text-[9px] font-mono text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded">
                        Live
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                      Candidate results & scorecards
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Access Code Card at Bottom of Left Sidebar */}
            <div className="mt-auto pt-4 border-t border-zinc-800 space-y-3">
              <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-1">
                  Candidate Access Code
                </span>
                <div className="flex items-center justify-between">
                  <span className="text-base font-mono font-extrabold text-indigo-400 tracking-wider">
                    {test.accessCode}
                  </span>
                  <button
                    onClick={copyCode}
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    title="Copy Access Code"
                  >
                    {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Link
                href={`/test/${test.accessCode}`}
                target="_blank"
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                <span>Open Live Test Arena</span>
              </Link>
            </div>
          </aside>

          {/* ======================================================== */}
          {/* RIGHT MAIN CONTENT AREA: Driven by Left Navbar Stepper   */}
          {/* ======================================================== */}
          <div className="flex-1 min-w-0 w-full space-y-6">

            {/* ===================================================== */}
            {/* STEP 1 VIEW: Test Details & Settings Form             */}
            {/* ===================================================== */}
            {isStep1Active && (
              <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-6 shadow-xl">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2">
                    <Settings className="w-3.5 h-3.5" />
                    Step 1: Test Details & Configuration
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Assessment Information & Proctoring Rules
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                    Set up your test title, category, duration, passing percentage, and secure anti-cheat rules before selecting questions.
                  </p>
                </div>

                {detailsSaveSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>{detailsSaveSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleSaveTestDetails} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Assessment Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="e.g. TCS National Qualifier Assessment 2026"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Category / Domain
                      </label>
                      <input
                        type="text"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        placeholder="e.g. Full Stack Engineering / Aptitude"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">
                          Duration (Mins) *
                        </label>
                        <input
                          type="number"
                          min="5"
                          max="300"
                          required
                          value={editDuration}
                          onChange={(e) => setEditDuration(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">
                          Pass Marks (%) *
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          required
                          value={editPassingMarks}
                          onChange={(e) => setEditPassingMarks(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Assessment Description
                      </label>
                      <textarea
                        rows={3}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Instructions, guidelines, or topics covered..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Proctoring & Security Settings */}
                  <div className="pt-4 border-t border-zinc-800">
                    <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-amber-400" />
                      Proctoring & Anti-Cheat Rules
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editEnableFullscreen}
                          onChange={(e) => setEditEnableFullscreen(e.target.checked)}
                          className="w-4 h-4 accent-indigo-600 rounded"
                        />
                        <div>
                          <span className="text-xs font-semibold text-white block">Enforce Fullscreen</span>
                          <span className="text-[10px] text-zinc-500">Auto-prompt fullscreen</span>
                        </div>
                      </label>

                      <label className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editShuffleQuestions}
                          onChange={(e) => setEditShuffleQuestions(e.target.checked)}
                          className="w-4 h-4 accent-indigo-600 rounded"
                        />
                        <div>
                          <span className="text-xs font-semibold text-white block">Shuffle Questions</span>
                          <span className="text-[10px] text-zinc-500">Randomized candidate order</span>
                        </div>
                      </label>

                      <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-white block">Max Tab Switches</span>
                          <span className="text-[10px] text-zinc-500">Violation threshold</span>
                        </div>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={editMaxTabSwitches}
                          onChange={(e) => setEditMaxTabSwitches(Number(e.target.value))}
                          className="w-14 p-1 rounded-lg bg-zinc-900 border border-zinc-700 text-white font-mono text-xs text-center"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions & Next Step Button */}
                  <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={savingDetails}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-indigo-400" />
                      {savingDetails ? 'Saving...' : 'Save Configuration'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('sets')}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                    >
                      <span>Proceed to Step 2: Select / Upload MCQ</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ===================================================== */}
            {/* STEP 2 VIEW: Select or Upload MCQ                     */}
            {/* ===================================================== */}
            {isStep2Active && (
              <div className="space-y-6">
                {/* Sub-Header Tabs for Step 2 */}
                <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        Step 2: Multiple Choice Questions (MCQ)
                      </div>
                      <h2 className="text-xl font-bold text-white tracking-tight">
                        Select from Question Sets, Upload PDF, or Add Single MCQ
                      </h2>
                    </div>

                    <button
                      onClick={() => setActiveTab('dsa')}
                      className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-all border border-zinc-700"
                    >
                      <span>Next: Coding (Optional)</span>
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                    </button>
                  </div>

                  {/* 3 MCQ Sub-Navigation Switcher Tabs */}
                  <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800 overflow-x-auto">
                    <button
                      onClick={() => setActiveTab('sets')}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                        activeTab === 'sets'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Import from Question Sets</span>
                      <span className="text-[10px] bg-indigo-700/50 px-1.5 py-0.2 rounded font-mono font-bold">10 Ready</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('pdf')}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                        activeTab === 'pdf'
                          ? 'bg-violet-600 text-white shadow-md'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <FileUp className="w-3.5 h-3.5" />
                      <span>Smart PDF MCQ Extractor</span>
                      <span className="text-[10px] bg-violet-700/50 px-1.5 py-0.2 rounded font-mono font-bold">AI/Regex</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('mcq')}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                        activeTab === 'mcq'
                          ? 'bg-cyan-600 text-white shadow-md'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Single MCQ</span>
                    </button>
                  </div>

                  {setBatchImportSuccess && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>{setBatchImportSuccess}</span>
                    </div>
                  )}
                </div>

                {/* Sub-Tab 1: Question Sets */}
                {activeTab === 'sets' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Layers className="w-4 h-4 text-indigo-400" />
                        Available Question Sets ({questionSets.length})
                      </h3>
                      {/* Filter Pills */}
                      <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                        {(['all', 'aptitude', 'coding', 'mixed'] as const).map((filter) => (
                          <button
                            key={filter}
                            onClick={() => handleFilterChange(filter)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                              setFilter === filter
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {filter}
                          </button>
                        ))}
                      </div>
                    </div>

                    {loadingSets ? (
                      <div className="text-center py-12 text-zinc-500 text-sm animate-pulse">
                        Loading question sets...
                      </div>
                    ) : questionSets.length === 0 ? (
                      <div className="text-center py-12 border border-dashed border-zinc-800 rounded-3xl p-6 text-zinc-500 text-sm">
                        No question sets found for this filter.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {questionSets.map((set) => {
                          const isAptitude = set.category === 'aptitude';
                          const isCoding = set.category === 'coding';
                          const badgeClass = isAptitude
                            ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                            : isCoding
                            ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20';

                          return (
                            <div
                              key={set._id}
                              className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between group shadow-lg"
                            >
                              <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${badgeClass}`}>
                                    {set.category}
                                  </span>
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-zinc-700 bg-zinc-800 text-zinc-300">
                                    {set.difficulty}
                                  </span>
                                </div>

                                <div>
                                  <h4 className="font-bold text-white text-base group-hover:text-indigo-400 transition-colors">
                                    {set.title}
                                  </h4>
                                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                                    {set.description}
                                  </p>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-zinc-400 pt-2 border-t border-zinc-800/60">
                                  <span className="flex items-center gap-1.5">
                                    <ListOrdered className="w-3.5 h-3.5 text-zinc-500" />
                                    {set.questions?.length || 0} Questions
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                                    {set.durationMinutes || 45} mins
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-4 mt-4 border-t border-zinc-800/80">
                                <button
                                  onClick={() => setInspectingSet(set)}
                                  className="flex-1 py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Inspect
                                </button>
                                <button
                                  onClick={() => handleImportSet(set._id)}
                                  disabled={importingSetId === set._id}
                                  className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 disabled:opacity-50 transition-all cursor-pointer"
                                >
                                  {importingSetId === set._id ? (
                                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                  ) : (
                                    <Plus className="w-3.5 h-3.5" />
                                  )}
                                  Import to Test
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-Tab 2: Smart PDF Extractor */}
                {activeTab === 'pdf' && (
                  <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-6">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 text-xs font-semibold mb-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        Automated AI / Regex Question Extraction
                      </div>
                      <h3 className="text-lg font-bold text-white tracking-tight">Upload PDF Question Paper</h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Upload any multiple-choice examination PDF. Our parser recognizes question statements, 4 options (A, B, C, D), and answer keys automatically.
                      </p>
                    </div>

                    {importSuccess && (
                      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        {importSuccess}
                      </div>
                    )}

                    <form onSubmit={handlePdfUpload} className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="w-full sm:flex-1">
                        <input
                          type="file"
                          accept=".pdf"
                          required
                          onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                          className="w-full text-xs text-zinc-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-violet-600 file:text-white hover:file:bg-violet-500 cursor-pointer p-2 rounded-xl bg-zinc-950 border border-zinc-800"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={!pdfFile || extracting}
                        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-violet-600/30 disabled:opacity-50 transition-all shrink-0 cursor-pointer"
                      >
                        {extracting ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                            Reading PDF...
                          </>
                        ) : (
                          <>
                            <FileUp className="w-4 h-4" />
                            Extract MCQs from PDF
                          </>
                        )}
                      </button>
                    </form>

                    <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                      <span>Want to test with a pre-made sample paper?</span>
                      <a
                        href="http://localhost:5000/api/questions/sample-pdf"
                        target="_blank"
                        download="sample-techify-exam.pdf"
                        className="text-violet-400 hover:text-violet-300 font-semibold underline underline-offset-2 flex items-center gap-1"
                      >
                        Download Sample Question Paper PDF
                      </a>
                    </div>

                    {/* Extracted Preview List */}
                    {extractedQuestions.length > 0 && (
                      <div className="pt-4 border-t border-zinc-800 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-base font-bold text-white flex items-center gap-2">
                            <FileCheck className="w-4 h-4 text-emerald-400" />
                            Extracted Questions ({extractedQuestions.length})
                          </h4>
                          <button
                            onClick={handleBulkImport}
                            disabled={importing}
                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/30 disabled:opacity-50 transition-all cursor-pointer"
                          >
                            {importing ? 'Importing...' : `Import All ${extractedQuestions.length} Questions to Test`}
                          </button>
                        </div>

                        <div className="space-y-3">
                          {extractedQuestions.map((q, idx) => (
                            <div key={idx} className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-mono font-bold text-violet-400">Q{idx + 1}.</span>
                                <button
                                  onClick={() => handleDeleteExtractedQuestion(idx)}
                                  className="text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                                  title="Discard question"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={q.title}
                                onChange={(e) => handleUpdateExtractedQuestion(idx, 'title', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-xs font-medium"
                              />
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                {q.options.map((opt, optIdx) => (
                                  <div
                                    key={optIdx}
                                    className={`p-2 rounded-lg border flex items-center gap-2 ${
                                      q.correctOptionIndex === optIdx
                                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-300'
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`correct-${idx}`}
                                      checked={q.correctOptionIndex === optIdx}
                                      onChange={() => handleUpdateExtractedQuestion(idx, 'correctOptionIndex', optIdx)}
                                      className="accent-emerald-500 cursor-pointer"
                                    />
                                    <span className="font-mono font-bold text-xs">{String.fromCharCode(65 + optIdx)}.</span>
                                    <input
                                      type="text"
                                      value={opt}
                                      onChange={(e) => handleUpdateExtractedOption(idx, optIdx, e.target.value)}
                                      className="flex-1 bg-transparent text-xs text-white focus:outline-none"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-Tab 3: Add Single MCQ */}
                {activeTab === 'mcq' && (
                  <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Plus className="w-4 h-4 text-cyan-400" />
                      Add Single Multiple Choice Question
                    </h3>

                    <form onSubmit={handleSaveMcq} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">
                          Question Statement *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={mcqTitle}
                          onChange={(e) => setMcqTitle(e.target.value)}
                          placeholder="e.g. Which data structure uses LIFO order?"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-zinc-300">
                          Options (Select the radio of the correct answer)
                        </label>
                        {mcqOptions.map((opt, idx) => {
                          const letter = String.fromCharCode(65 + idx);
                          const isCorrect = mcqCorrectIndex === idx;

                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border flex items-center gap-3 ${
                                isCorrect
                                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
                                  : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name="correctManualMcq"
                                checked={isCorrect}
                                onChange={() => setMcqCorrectIndex(idx)}
                                className="accent-cyan-500 cursor-pointer"
                              />
                              <span className="font-mono font-bold text-xs">{letter}.</span>
                              <input
                                type="text"
                                required
                                placeholder={`Option ${letter}`}
                                value={opt}
                                onChange={(e) => {
                                  const copy = [...mcqOptions];
                                  copy[idx] = e.target.value;
                                  setMcqOptions(copy);
                                }}
                                className="flex-1 bg-transparent text-xs text-white focus:outline-none"
                              />
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">Marks</label>
                          <input
                            type="number"
                            min="1"
                            value={mcqMarks}
                            onChange={(e) => setMcqMarks(Number(e.target.value))}
                            className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">Explanation (Optional)</label>
                          <input
                            type="text"
                            value={mcqExplanation}
                            onChange={(e) => setMcqExplanation(e.target.value)}
                            placeholder="Explanation shown after grading..."
                            className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-zinc-800 flex justify-end">
                        <button
                          type="submit"
                          disabled={savingMcq}
                          className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/30 disabled:opacity-50 transition-all cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          {savingMcq ? 'Saving...' : 'Add MCQ to Test'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* ===================================================== */}
            {/* STEP 3 VIEW: Coding Questions (Optional)              */}
            {/* ===================================================== */}
            {isStep3Active && (
              <div className="space-y-6">
                <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-1">
                        <Code2 className="w-3.5 h-3.5" />
                        Step 3: Coding Challenges &bull; <span className="text-amber-400 font-bold uppercase text-[10px]">Optional</span>
                      </div>
                      <h2 className="text-xl font-bold text-white tracking-tight">
                        Import Pre-verified DSA Problems or Add Custom Code Challenges
                      </h2>
                    </div>

                    <button
                      onClick={() => setActiveTab('bank')}
                      className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-all border border-zinc-700"
                    >
                      <span>Next: Review Question Bank</span>
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                    </button>
                  </div>

                  {/* 2 Coding Sub-Navigation Switcher Tabs */}
                  <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800">
                    <button
                      onClick={() => setActiveTab('dsa')}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                        activeTab === 'dsa'
                          ? 'bg-emerald-600 text-white shadow-md'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Import DSA Problems</span>
                      <span className="text-[10px] bg-emerald-700/50 px-1.5 py-0.2 rounded font-mono font-bold">10 Ready</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('coding')}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                        activeTab === 'coding'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Add Coding Question (5 Langs)</span>
                    </button>
                  </div>

                  {setBatchImportSuccess && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>{setBatchImportSuccess}</span>
                    </div>
                  )}
                </div>

                {/* Sub-Tab 1: Curated DSA Bank */}
                {activeTab === 'dsa' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-emerald-400" />
                      10 Curated DSA Benchmark Problems (3 Visible + 7 Hidden Cases Each)
                    </h3>

                    {loadingDsa ? (
                      <div className="text-center py-12 text-zinc-500 text-sm animate-pulse">
                        Loading DSA library...
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {dsaProblems.map((prob) => {
                          const isEasy = prob.difficulty === 'Easy';
                          const isHard = prob.difficulty === 'Hard';
                          const diffClass = isEasy
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : isHard
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20';

                          const duration = prob.customDurationMinutes || (isEasy ? 10 : isHard ? 30 : 20);
                          const isAlreadyInTest = test.questions?.some((q: any) => (q._id || q) === prob._id);

                          return (
                            <div
                              key={prob._id}
                              className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between group shadow-lg"
                            >
                              <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${diffClass}`}>
                                    {prob.difficulty}
                                  </span>
                                  <span className="text-xs text-zinc-400 font-mono font-semibold flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                                    {duration}m Allocated
                                  </span>
                                </div>

                                <div>
                                  <h4 className="font-bold text-white text-base group-hover:text-emerald-400 transition-colors">
                                    {prob.title}
                                  </h4>
                                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                                    {prob.description}
                                  </p>
                                </div>

                                <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-400 flex items-center justify-between">
                                  <span className="text-emerald-400 font-medium">3 Visible Cases</span>
                                  <span className="text-zinc-600">&bull;</span>
                                  <span className="text-amber-400 font-medium">7 Hidden Cases</span>
                                  <span className="text-zinc-600">&bull;</span>
                                  <span className="font-mono text-zinc-300 font-bold">{prob.marks || 10} pts</span>
                                </div>
                              </div>

                              <div className="pt-4 mt-4 border-t border-zinc-800/80">
                                <button
                                  onClick={() => handleImportDsaProblem(prob._id)}
                                  disabled={importingDsaId === prob._id || isAlreadyInTest}
                                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer ${
                                    isAlreadyInTest
                                      ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                                  }`}
                                >
                                  {importingDsaId === prob._id ? (
                                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                  ) : isAlreadyInTest ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      Added to Test
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-3.5 h-3.5" />
                                      Add to this Test
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-Tab 2: Custom Coding Problem Creator */}
                {activeTab === 'coding' && (
                  <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-5">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-indigo-400" />
                      Add Custom Programming Challenge (5 Languages)
                    </h3>

                    <form onSubmit={handleSaveCoding} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">Problem Title *</label>
                          <input
                            type="text"
                            required
                            value={codingTitle}
                            onChange={(e) => setCodingTitle(e.target.value)}
                            placeholder="e.g. Reverse Linked List"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">Marks</label>
                          <input
                            type="number"
                            min="1"
                            value={codingMarks}
                            onChange={(e) => setCodingMarks(Number(e.target.value))}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">Problem Statement *</label>
                        <textarea
                          rows={3}
                          required
                          value={codingDesc}
                          onChange={(e) => setCodingDesc(e.target.value)}
                          placeholder="Describe problem inputs, rules, and expected output..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Input Format</label>
                          <textarea
                            rows={2}
                            value={codingInputFormat}
                            onChange={(e) => setCodingInputFormat(e.target.value)}
                            className="w-full p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Output Format</label>
                          <textarea
                            rows={2}
                            value={codingOutputFormat}
                            onChange={(e) => setCodingOutputFormat(e.target.value)}
                            className="w-full p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Constraints</label>
                          <textarea
                            rows={2}
                            value={codingConstraints}
                            onChange={(e) => setCodingConstraints(e.target.value)}
                            className="w-full p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Sample Cases */}
                      <div className="pt-2">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-semibold text-zinc-300">
                            Sample Test Cases (Visible)
                          </label>
                          <button
                            type="button"
                            onClick={() => setSampleCases([...sampleCases, { input: '', output: '', explanation: '' }])}
                            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Sample Case
                          </button>
                        </div>
                        {sampleCases.map((tc, idx) => (
                          <div key={idx} className="p-3 mb-2 rounded-xl bg-zinc-950 border border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              placeholder="Input (stdin)"
                              value={tc.input}
                              onChange={(e) => {
                                const copy = [...sampleCases];
                                copy[idx].input = e.target.value;
                                setSampleCases(copy);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-xs font-mono"
                            />
                            <input
                              type="text"
                              placeholder="Expected Output (stdout)"
                              value={tc.output}
                              onChange={(e) => {
                                const copy = [...sampleCases];
                                copy[idx].output = e.target.value;
                                setSampleCases(copy);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-xs font-mono"
                            />
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Explanation (Optional)"
                                value={tc.explanation || ''}
                                onChange={(e) => {
                                  const copy = [...sampleCases];
                                  copy[idx].explanation = e.target.value;
                                  setSampleCases(copy);
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-xs"
                              />
                              {sampleCases.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setSampleCases(sampleCases.filter((_, i) => i !== idx))}
                                  className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-zinc-800 flex justify-end">
                        <button
                          type="submit"
                          disabled={savingCoding}
                          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 disabled:opacity-50 transition-all cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          {savingCoding ? 'Saving Challenge...' : 'Save Coding Challenge to Test'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* ===================================================== */}
            {/* STEP 4 VIEW: Question Bank & Review                   */}
            {/* ===================================================== */}
            {isStep4Active && (
              <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2">
                      <ListOrdered className="w-3.5 h-3.5" />
                      Step 4: Assessment Question Bank
                    </div>
                    <h2 className="text-xl font-bold text-white tracking-tight">
                      Configured Questions ({totalQuestions})
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      {mcqQuestions.length} Multiple Choice Questions &bull; {codingQuestions.length} Coding Challenges
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab('results');
                      fetchLeaderboard();
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-amber-600/20 transition-all cursor-pointer self-start sm:self-auto"
                  >
                    <span>View Submissions & Leaderboard</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {totalQuestions === 0 ? (
                  <div className="text-center py-16 border border-dashed border-zinc-800 rounded-3xl p-6 text-zinc-500 text-sm space-y-3">
                    <p>No questions added to this assessment yet.</p>
                    <button
                      onClick={() => setActiveTab('sets')}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                    >
                      Go to Step 2: Select MCQs
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Part 1: MCQ Section */}
                    {mcqQuestions.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/20">
                            Part 1: MCQ Section ({mcqQuestions.length})
                          </span>
                        </div>

                        <div className="space-y-3">
                          {mcqQuestions.map((q: any, idx: number) => (
                            <div
                              key={q._id || idx}
                              className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800/80 flex items-start justify-between gap-4"
                            >
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono font-bold text-emerald-400">
                                    Q{idx + 1}.
                                  </span>
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                                    MCQ &bull; {q.marks || 1} Mark
                                  </span>
                                </div>

                                <h4 className="text-sm font-semibold text-white">{q.title}</h4>

                                {q.mcqData?.options && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                                    {q.mcqData.options.map((opt: string, optIdx: number) => {
                                      const isCorrect = q.mcqData.correctOptionIndex === optIdx;
                                      return (
                                        <div
                                          key={optIdx}
                                          className={`p-2 rounded-lg border flex items-center gap-2 ${
                                            isCorrect
                                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-medium'
                                              : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                                          }`}
                                        >
                                          <span className="font-mono font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                                          <span>{opt}</span>
                                          {isCorrect && <Check className="w-3.5 h-3.5 ml-auto text-emerald-400" />}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => handleDeleteQuestion(q._id)}
                                className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                title="Delete question"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Part 2: Coding Section */}
                    {codingQuestions.length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-zinc-800">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-md border border-indigo-500/20">
                            Part 2: Coding Challenges ({codingQuestions.length})
                          </span>
                        </div>

                        <div className="space-y-3">
                          {codingQuestions.map((q: any, idx: number) => (
                            <div
                              key={q._id || idx}
                              className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800/80 flex items-start justify-between gap-4"
                            >
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono font-bold text-indigo-400">
                                    Problem {idx + 1}.
                                  </span>
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                                    CODING &bull; {q.marks || 10} Marks
                                  </span>
                                  {q.difficulty && (
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                      q.difficulty === 'Easy'
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                        : q.difficulty === 'Hard'
                                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    }`}>
                                      {q.difficulty}
                                    </span>
                                  )}
                                </div>

                                <h4 className="text-sm font-semibold text-white">{q.title}</h4>
                                <p className="text-xs text-zinc-400 line-clamp-2">{q.description}</p>

                                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-400 flex items-center gap-3">
                                  <span>{q.codingData?.sampleCases?.length || 0} Sample Cases</span>
                                  <span>&bull;</span>
                                  <span>{q.codingData?.hiddenCases?.length || 0} Hidden Scoring Cases</span>
                                </div>
                              </div>

                              <button
                                onClick={() => handleDeleteQuestion(q._id)}
                                className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                title="Delete question"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ===================================================== */}
            {/* STEP 5 VIEW: Submissions & Leaderboard                */}
            {/* ===================================================== */}
            {isStep5Active && (
              <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold mb-2">
                      <Trophy className="w-3.5 h-3.5" />
                      Step 5: Assessment Submissions & Leaderboard
                    </div>
                    <h2 className="text-xl font-bold text-white tracking-tight">
                      Candidate Results & Scorecards
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Real-time scores, violation tracking, and grading metrics for this assessment.
                    </p>
                  </div>

                  <button
                    onClick={fetchLeaderboard}
                    className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto border border-zinc-700"
                  >
                    <span>Refresh Results</span>
                  </button>
                </div>

                {loadingLeaderboard ? (
                  <div className="py-16 text-center text-zinc-500 animate-pulse text-xs">Loading submissions...</div>
                ) : leaderboard.length === 0 ? (
                  <div className="text-center py-16 text-zinc-500 text-sm">
                    No candidates have submitted this assessment yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-zinc-300">
                      <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="p-3">Rank</th>
                          <th className="p-3">Candidate</th>
                          <th className="p-3">Email</th>
                          <th className="p-3">Score</th>
                          <th className="p-3">Violations</th>
                          <th className="p-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                        {leaderboard.map((sub, idx) => (
                          <tr key={sub._id} className="hover:bg-zinc-800/40">
                            <td className="p-3 font-mono font-bold text-amber-400">#{idx + 1}</td>
                            <td className="p-3 font-semibold text-white">{sub.candidateName}</td>
                            <td className="p-3 text-zinc-400">{sub.candidateEmail}</td>
                            <td className="p-3 font-mono font-bold text-emerald-400">
                              {sub.totalScore} / {sub.maxScore}
                            </td>
                            <td className="p-3 font-mono">
                              <span className={`px-2 py-0.5 rounded text-[11px] ${
                                sub.tabSwitchViolations > 0 ? 'bg-rose-500/20 text-rose-300' : 'text-zinc-500'
                              }`}>
                                {sub.tabSwitchViolations}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold text-[10px] uppercase">
                                Submitted
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Set Questions Inspector Modal */}
        {inspectingSet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {inspectingSet.category}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {inspectingSet.questions?.length || 0} Questions &bull; {inspectingSet.durationMinutes} mins
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">{inspectingSet.title}</h3>
                </div>
                <button
                  onClick={() => setInspectingSet(null)}
                  className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 divide-y divide-zinc-800/60">
                {inspectingSet.questions?.map((q: any, qIdx: number) => (
                  <div key={q._id || qIdx} className={qIdx > 0 ? 'pt-4' : ''}>
                    <p className="text-sm font-semibold text-white">
                      <span className="text-indigo-400 font-mono mr-2">Q{qIdx + 1}.</span>
                      {q.title}
                    </p>

                    {q.mcqData?.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                        {q.mcqData.options.map((opt: string, optIdx: number) => {
                          const isCorrect = q.mcqData.correctOptionIndex === optIdx;
                          return (
                            <div
                              key={optIdx}
                              className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs ${
                                isCorrect
                                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-medium'
                                  : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                              }`}
                            >
                              <span className="font-mono font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                              <span>{opt}</span>
                              {isCorrect && <Check className="w-4 h-4 ml-auto text-emerald-400" />}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-zinc-800 bg-zinc-950/50 flex justify-end">
                <button
                  onClick={() => {
                    handleImportSet(inspectingSet._id);
                    setInspectingSet(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Import All Questions into Test
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminTestDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
            <span>Loading assessment details...</span>
          </div>
        </div>
      }
    >
      <AdminTestDetailContent />
    </Suspense>
  );
}
