'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  Shield,
  Plus,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  BookOpen,
  Users,
  Clock,
  Sparkles,
  ArrowRight,
  FileText,
  Layers,
  Code2,
  BrainCircuit,
  FileUp,
  Eye,
  Play,
  CheckCircle2,
  X,
  GraduationCap,
  Terminal,
  CheckSquare
} from 'lucide-react';
import { testAPI, adminAuthAPI, questionSetAPI, dsaAPI } from '@/lib/api';
import { Test, User, QuestionSet, Question } from '@/lib/types';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dashboard Tabs: 'tests' | 'sets' | 'dsa' | 'upload-set-pdf'
  const [activeTab, setActiveTab] = useState<'tests' | 'sets' | 'dsa' | 'upload-set-pdf'>('tests');

  // Question Sets State
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([]);
  const [loadingSets, setLoadingSets] = useState(false);
  const [setFilter, setSetFilter] = useState<'all' | 'aptitude' | 'coding' | 'mixed'>('all');
  const [inspectingSet, setInspectingSet] = useState<QuestionSet | null>(null);
  const [launchingSetId, setLaunchingSetId] = useState<string | null>(null);
  const [setNotice, setSetNotice] = useState('');

  // DSA Problems State
  const [dsaProblems, setDsaProblems] = useState<Question[]>([]);
  const [loadingDsa, setLoadingDsa] = useState(false);
  const [dsaFilter, setDsaFilter] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [inspectingDsa, setInspectingDsa] = useState<Question | null>(null);
  const [selectedDsaIds, setSelectedDsaIds] = useState<string[]>([]);
  const [launchingDsaId, setLaunchingDsaId] = useState<string | null>(null);
  const [inspectingDsaLang, setInspectingDsaLang] = useState<'python' | 'java' | 'cpp' | 'c' | 'javascript'>('python');

  // Upload PDF to Create Set State
  const [setPdfFile, setSetPdfFile] = useState<File | null>(null);
  const [newSetTitle, setNewSetTitle] = useState('');
  const [newSetCategory, setNewSetCategory] = useState<'aptitude' | 'coding' | 'mixed'>('aptitude');
  const [newSetDifficulty, setNewSetDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [newSetDuration, setNewSetDuration] = useState(45);
  const [newSetDesc, setNewSetDesc] = useState('');
  const [creatingSet, setCreatingSet] = useState(false);
  const [createSetSuccess, setCreateSetSuccess] = useState('');

  // Auth form state
  const [isRegistering, setIsRegistering] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');

  // New Test Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Full Stack Engineering');
  const [newDuration, setNewDuration] = useState(60);
  const [newPassingMarks, setNewPassingMarks] = useState(40);
  const [newMaxTabSwitches, setNewMaxTabSwitches] = useState(3);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const currAdmin = adminAuthAPI.getCurrentAdmin();
    setUser(currAdmin);
    if (currAdmin) {
      fetchTests();
      fetchSets('all');
      fetchDsaProblems('all');
    } else {
      setLoading(false);
    }
  }, []);

  const fetchDsaProblems = async (diff = 'all') => {
    try {
      setLoadingDsa(true);
      const data = await dsaAPI.getAll(diff);
      setDsaProblems(data);
    } catch (err: any) {
      console.error('Failed to load DSA problems', err);
    } finally {
      setLoadingDsa(false);
    }
  };

  const handleDsaFilterChange = (filter: 'all' | 'Easy' | 'Medium' | 'Hard') => {
    setDsaFilter(filter);
    fetchDsaProblems(filter);
  };

  const toggleDsaSelection = (id: string) => {
    setSelectedDsaIds((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      // Auto-compute recommended duration
      const selected = dsaProblems.filter((p) => updated.includes(p._id));
      const autoDur = selected.reduce((sum, p) => {
        return sum + (p.customDurationMinutes || (p.difficulty === 'Easy' ? 10 : p.difficulty === 'Hard' ? 30 : 20));
      }, 0);
      if (autoDur > 0) {
        setNewDuration(autoDur);
      }
      return updated;
    });
  };

  const handleLaunchDsaTest = async (problem: Question) => {
    try {
      setLaunchingDsaId(problem._id);
      setSetNotice('');
      const duration = problem.customDurationMinutes || (problem.difficulty === 'Easy' ? 10 : problem.difficulty === 'Hard' ? 30 : 20);
      const newTest = await testAPI.create({
        title: `${problem.title} (DSA Arena)`,
        description: `Live coding assessment: ${problem.title}. Contains 3 visible sample test cases and 7 hidden edge test cases with 5-language Monaco support. Time limit: ${duration} minutes.`,
        category: 'Data Structures & Algorithms',
        durationMinutes: duration,
        passingMarks: 50,
        questionIds: [problem._id],
        settings: {
          shuffleQuestions: false,
          enableFullscreen: true,
          maxTabSwitches: 3,
          showScoreImmediately: true
        }
      });
      setSetNotice(`Successfully generated live test "${newTest.title}" with Join Code: ${newTest.accessCode}!`);
      await fetchTests();
      setActiveTab('tests');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create DSA test');
    } finally {
      setLaunchingDsaId(null);
    }
  };

  const fetchTests = async () => {
    try {
      setLoading(true);
      const data = await testAPI.getAll();
      setTests(data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load tests');
    } finally {
      setLoading(false);
    }
  };

  const fetchSets = async (category = 'all') => {
    try {
      setLoadingSets(true);
      const data = await questionSetAPI.getAll(category);
      setQuestionSets(data);
    } catch (err: any) {
      console.error('Failed to load sets', err);
    } finally {
      setLoadingSets(false);
    }
  };

  const handleFilterChange = (filter: 'all' | 'aptitude' | 'coding' | 'mixed') => {
    setSetFilter(filter);
    fetchSets(filter);
  };

  const handleLaunchTestFromSet = async (setId: string) => {
    try {
      setLaunchingSetId(setId);
      setSetNotice('');
      const newTest = await questionSetAPI.createTestFromSet(setId);
      setSetNotice(`Successfully generated live test "${newTest.title}" with Join Code: ${newTest.accessCode}!`);
      await fetchTests();
      setActiveTab('tests');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create test from set');
    } finally {
      setLaunchingSetId(null);
    }
  };

  const handleCreateSetFromPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setPdfFile || !newSetTitle.trim()) return;

    try {
      setCreatingSet(true);
      setCreateSetSuccess('');
      const res = await questionSetAPI.uploadPdfSet(setPdfFile, {
        title: newSetTitle,
        category: newSetCategory,
        difficulty: newSetDifficulty,
        durationMinutes: Number(newSetDuration),
        description: newSetDesc
      });
      setCreateSetSuccess(res.message);
      setNewSetTitle('');
      setNewSetDesc('');
      setSetPdfFile(null);
      await fetchSets(setFilter);
      setActiveTab('sets');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to extract questions and create set');
    } finally {
      setCreatingSet(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      let data;
      if (isRegistering) {
        data = await adminAuthAPI.register(authName, authEmail, authPassword);
      } else {
        data = await adminAuthAPI.login(authEmail, authPassword);
      }
      setUser(data.user);
      fetchTests();
      fetchSets('all');
      fetchDsaProblems('all');
    } catch (err: any) {
      setAuthError(err.response?.data?.message || 'Admin authentication failed');
    }
  };

  const handleQuickAdminLogin = async () => {
    try {
      const data = await adminAuthAPI.register('Admin Developer', 'admin@techify.io', 'admin123456');
      setUser(data.user);
      fetchTests();
      fetchSets('all');
      fetchDsaProblems('all');
    } catch {
      try {
        const data = await adminAuthAPI.login('admin@techify.io', 'admin123456');
        setUser(data.user);
        fetchTests();
        fetchSets('all');
        fetchDsaProblems('all');
      } catch (err: any) {
        setAuthError(err.response?.data?.message || 'Quick login failed');
      }
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      setCreating(true);
      const created = await testAPI.create({
        title: newTitle,
        description: newDesc,
        category: newCategory,
        durationMinutes: Number(newDuration),
        passingMarks: Number(newPassingMarks),
        questionIds: selectedDsaIds,
        settings: {
          shuffleQuestions: false,
          enableFullscreen: true,
          maxTabSwitches: Number(newMaxTabSwitches),
          showScoreImmediately: true
        }
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewDesc('');
      setSelectedDsaIds([]);
      router.push(`/admin_techify_2026/test/${created._id}`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create test');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTest = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this test and all its questions?')) return;
    try {
      await testAPI.delete(id);
      setTests(tests.filter((t) => t._id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete test');
    }
  };

  const copyAccessCode = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedId(code);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* If signed in as Candidate */}
        {user && user.role !== 'admin' ? (
          <div className="max-w-md mx-auto my-12 p-8 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Admin Privileges Required</h2>
            <p className="text-xs text-zinc-400">
              You are currently signed in as a <strong className="text-zinc-200">Candidate ({user.email})</strong>. This area is reserved for administrators and test creators.
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/candidate"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Go to Candidate Portal
              </Link>
              <button
                onClick={() => {
                  adminAuthAPI.logout();
                  setUser(null);
                }}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold"
              >
                Sign Out & Switch Account
              </button>
            </div>
          </div>
        ) : !user ? (
          /* Admin Login Form */
          <div className="max-w-md mx-auto my-12 p-8 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-violet-600/10 border border-violet-500/30 flex items-center justify-center text-violet-400 mx-auto mb-3">
                <Shield className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {isRegistering ? 'Create Master Admin Account' : 'Admin Portal Login'}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Secure Administrator Zone &bull; Manage tests, question sets & PDF parsing
              </p>
            </div>

            {authError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs text-center font-medium">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              {isRegistering && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Admin In-Charge"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@techify.io"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm shadow-lg shadow-violet-600/20 transition-all"
              >
                {isRegistering ? 'Register Admin Credentials' : 'Sign In to Admin Portal'}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-zinc-800 flex flex-col gap-2">
              <button
                onClick={handleQuickAdminLogin}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                1-Click Quick Demo Admin Sign In
              </button>

              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setAuthError('');
                }}
                className="text-xs text-zinc-400 hover:text-white transition-colors text-center mt-2"
              >
                {isRegistering ? 'Already have an account? Sign In' : "Don't have an admin account? Register"}
              </button>
            </div>
          </div>
        ) : (
          /* Logged In Admin Dashboard */
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-zinc-800">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-violet-500/10 text-violet-400 text-xs font-semibold border border-violet-500/20 mb-2">
                  <Shield className="w-3.5 h-3.5" />
                  Admin Control Center
                </div>
                <h1 className="text-3xl font-extrabold text-white tracking-tight">Assessment Dashboard</h1>
                <p className="text-sm text-zinc-400 mt-1">
                  Manage live tests, select from 10 pre-built Question Sets (Aptitude, Coding, Mixed), or upload PDF to create new sets.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  Visit Student Portal
                </Link>
                <button
                  onClick={() => {
                    adminAuthAPI.logout();
                    setUser(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-rose-500/20 hover:text-rose-300 text-zinc-400 text-xs font-semibold transition-colors"
                >
                  Admin Logout
                </button>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-violet-600/30 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Create Assessment (with DSA Picker)
                </button>
              </div>
            </div>

            {/* Success Notifications */}
            {setNotice && (
              <div className="mt-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{setNotice}</span>
                </div>
                <button onClick={() => setSetNotice('')} className="p-1 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Dashboard Sub-Tabs */}
            <div className="flex border-b border-zinc-800 mt-6 gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setActiveTab('tests')}
                className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'tests'
                    ? 'border-violet-500 text-violet-400 bg-violet-500/10'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileText className="w-4 h-4" />
                Active Tests ({tests.length})
              </button>

              <button
                onClick={() => {
                  setActiveTab('sets');
                  fetchSets(setFilter);
                }}
                className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'sets'
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                Question Sets Library (10 Sets Available)
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 font-bold">
                  Aptitude / Coding / Mixed
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('dsa');
                  fetchDsaProblems(dsaFilter);
                }}
                className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'dsa'
                    ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Code2 className="w-4 h-4" />
                DSA Coding Bank (10 Problems)
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">
                  3 Visible / 7 Hidden Cases
                </span>
              </button>

              <button
                onClick={() => setActiveTab('upload-set-pdf')}
                className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'upload-set-pdf'
                    ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileUp className="w-4 h-4" />
                Create New Set via PDF Upload
              </button>
            </div>

            {/* TAB 1: ACTIVE TESTS */}
            {activeTab === 'tests' && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-violet-400" />
                    Active Assessment Exams ({tests.length})
                  </h2>
                </div>

                {loading ? (
                  <div className="py-20 text-center text-zinc-500 animate-pulse">Loading assessments...</div>
                ) : tests.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-zinc-800 rounded-3xl p-8 bg-zinc-900/30">
                    <FileText className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-white">No assessments created yet</h3>
                    <p className="text-sm text-zinc-400 mt-1 max-w-sm mx-auto">
                      Go to the &quot;Question Sets Library&quot; tab to launch one of the 10 pre-made sets with 1 click, or create a blank test.
                    </p>
                    <div className="mt-5 flex items-center justify-center gap-3">
                      <button
                        onClick={() => setActiveTab('sets')}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                      >
                        Browse 10 Question Sets
                      </button>
                      <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold"
                      >
                        Create Blank Test
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tests.map((test) => (
                      <div
                        key={test._id}
                        className="group rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-violet-500/50 p-6 flex flex-col justify-between transition-all duration-200 shadow-lg hover:shadow-violet-950/20"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
                              {test.category}
                            </span>
                            <button
                              onClick={(e) => handleDeleteTest(test._id, e)}
                              title="Delete test"
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <h3 className="text-xl font-bold text-white mt-3 group-hover:text-violet-300 transition-colors">
                            {test.title}
                          </h3>
                          <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                            {test.description || 'No description provided.'}
                          </p>

                          <div className="mt-4 p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold block">
                                Access Code
                              </span>
                              <span className="text-sm font-mono font-bold text-indigo-400 tracking-wider">
                                {test.accessCode}
                              </span>
                            </div>
                            <button
                              onClick={(e) => copyAccessCode(test.accessCode, e)}
                              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                              title="Copy Access Code"
                            >
                              {copiedId === test.accessCode ? (
                                <Check className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-zinc-800/80 flex flex-col gap-3">
                          <div className="flex items-center justify-between text-xs text-zinc-400">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-zinc-500" />
                              {test.durationMinutes} mins
                            </span>
                            <span className="flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
                              {test.questions?.length || 0} Questions
                            </span>
                          </div>

                          <Link
                            href={`/admin_techify_2026/test/${test._id}`}
                            className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-violet-600 text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-all"
                          >
                            Manage Questions & PDF Import
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: QUESTION SETS LIBRARY */}
            {activeTab === 'sets' && (
              <div className="mt-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <Layers className="w-5 h-5 text-indigo-400" />
                      Question Sets Library ({questionSets.length} Sets Available)
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Select any set below to inspect its MCQs or launch a real test directly for students.
                    </p>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-2 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
                    <button
                      onClick={() => handleFilterChange('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        setFilter === 'all'
                          ? 'bg-zinc-800 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      All ({questionSets.length})
                    </button>
                    <button
                      onClick={() => handleFilterChange('aptitude')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
                        setFilter === 'aptitude'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <BrainCircuit className="w-3.5 h-3.5" />
                      Aptitude
                    </button>
                    <button
                      onClick={() => handleFilterChange('coding')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
                        setFilter === 'coding'
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      Coding
                    </button>
                    <button
                      onClick={() => handleFilterChange('mixed')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
                        setFilter === 'mixed'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Both / Mixed
                    </button>
                  </div>
                </div>

                {loadingSets ? (
                  <div className="py-20 text-center text-zinc-500 animate-pulse">Loading Question Sets...</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {questionSets.map((set) => {
                      const isAptitude = set.category === 'aptitude';
                      const isCoding = set.category === 'coding';
                      const isMixed = set.category === 'mixed';

                      return (
                        <div
                          key={set._id}
                          className="rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 p-6 flex flex-col justify-between transition-all shadow-xl group"
                        >
                          <div>
                            {/* Category Badges */}
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
                                isAptitude
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                  : isCoding
                                  ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                  : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                              }`}>
                                {isAptitude && <BrainCircuit className="w-3 h-3" />}
                                {isCoding && <Code2 className="w-3 h-3" />}
                                {isMixed && <Sparkles className="w-3 h-3" />}
                                {set.category === 'mixed' ? 'MIXED (APTITUDE & CODING)' : set.category.toUpperCase()}
                              </span>

                              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-950 text-zinc-400">
                                {set.difficulty}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-white mt-3 group-hover:text-indigo-300 transition-colors">
                              {set.title}
                            </h3>
                            <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                              {set.description}
                            </p>

                            <div className="mt-4 flex items-center gap-4 text-xs text-zinc-400">
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
                                {set.questions?.length || 0} Questions
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                                {set.durationMinutes} mins
                              </span>
                            </div>
                          </div>

                          <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center gap-2">
                            <button
                              onClick={() => setInspectingSet(set)}
                              className="flex-1 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View Questions
                            </button>

                            <button
                              onClick={() => handleLaunchTestFromSet(set._id)}
                              disabled={launchingSetId === set._id}
                              className="flex-1 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
                            >
                              <Play className="w-3.5 h-3.5" />
                              {launchingSetId === set._id ? 'Launching...' : 'Select & Launch'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CREATE NEW SET VIA PDF UPLOAD */}
            {activeTab === 'upload-set-pdf' && (
              <div className="mt-8 max-w-3xl p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-semibold mb-2 border border-cyan-500/20">
                    <FileUp className="w-3.5 h-3.5" />
                    Custom Question Set Builder
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Upload PDF to Generate a New Question Set
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Upload a question paper PDF, tag whether it belongs to Aptitude, Coding, or Mixed, and the parser will automatically extract 4-option MCQs.
                  </p>
                </div>

                {createSetSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    {createSetSuccess}
                  </div>
                )}

                <form onSubmit={handleCreateSetFromPdf} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Set Title *</label>
                    <input
                      type="text"
                      required
                      value={newSetTitle}
                      onChange={(e) => setNewSetTitle(e.target.value)}
                      placeholder="e.g. Set 11: Quantitative & Data Structures"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">Set Category *</label>
                      <select
                        value={newSetCategory}
                        onChange={(e) => setNewSetCategory(e.target.value as any)}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      >
                        <option value="aptitude">Aptitude (Reasoning & Math)</option>
                        <option value="coding">Coding (Technical MCQs)</option>
                        <option value="mixed">Mixed (Both Aptitude & Coding)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">Difficulty</label>
                      <select
                        value={newSetDifficulty}
                        onChange={(e) => setNewSetDifficulty(e.target.value as any)}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">Duration (Mins)</label>
                      <input
                        type="number"
                        min="5"
                        max="180"
                        value={newSetDuration}
                        onChange={(e) => setNewSetDuration(Number(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Description (Optional)</label>
                    <textarea
                      rows={2}
                      value={newSetDesc}
                      onChange={(e) => setNewSetDesc(e.target.value)}
                      placeholder="Topics covered, syllabus, or instructions..."
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Upload Question Paper PDF *</label>
                    <input
                      type="file"
                      accept=".pdf"
                      required
                      onChange={(e) => setSetPdfFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-zinc-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-600 file:text-white hover:file:bg-cyan-500 cursor-pointer p-2 rounded-xl bg-zinc-950 border border-zinc-800"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={creatingSet || !setPdfFile}
                      className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/30 disabled:opacity-50 transition-all"
                    >
                      {creatingSet ? 'Parsing & Creating Set...' : 'Extract Questions & Save Set'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: DSA CODING BANK (10 PROBLEMS) */}
        {activeTab === 'dsa' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20 mb-2">
                  <Code2 className="w-3.5 h-3.5" />
                  10 Industry-Standard DSA Problems
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Curated DSA Coding Library
                </h2>
                <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
                  Every problem features <strong>3 visible sample test cases</strong> (with explanations) and <strong>7 hidden test cases</strong> for rigorous automated scoring, with custom timings: <strong>Easy (10m)</strong>, <strong>Medium (20m)</strong>, and <strong>Hard (30m)</strong>.
                </p>
              </div>

              {/* Difficulty Filter */}
              <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800 shrink-0">
                {(['all', 'Easy', 'Medium', 'Hard'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => handleDsaFilterChange(filter)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                      dsaFilter === filter
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                    }`}
                  >
                    {filter === 'all' ? 'All (10)' : filter === 'Easy' ? 'Easy (10m)' : filter === 'Medium' ? 'Medium (20m)' : 'Hard (30m)'}
                  </button>
                ))}
              </div>
            </div>

            {loadingDsa ? (
              <div className="py-20 text-center text-zinc-500 animate-pulse">Loading DSA problems...</div>
            ) : dsaProblems.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-zinc-800 rounded-3xl p-8 text-zinc-500 text-sm">
                No DSA problems found for this filter.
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

                  return (
                    <div
                      key={prob._id}
                      className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between group shadow-lg"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${diffClass}`}>
                            {prob.difficulty}
                          </span>
                          <span className="text-xs text-zinc-400 font-mono flex items-center gap-1 font-semibold">
                            <Clock className="w-3.5 h-3.5 text-zinc-500" />
                            {duration} mins
                          </span>
                        </div>

                        <div>
                          <h3 className="font-bold text-white text-base group-hover:text-emerald-400 transition-colors">
                            {prob.title}
                          </h3>
                          <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                            {prob.description}
                          </p>
                        </div>

                        {/* Tags */}
                        {prob.tags && prob.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {prob.tags.map((tag, tIdx) => (
                              <span key={tIdx} className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-950 text-zinc-400 border border-zinc-800">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Test Cases Count Breakdown */}
                        <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-400 flex items-center justify-between">
                          <span className="flex items-center gap-1 text-emerald-400 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            3 Sample Visible
                          </span>
                          <span className="text-zinc-600">&bull;</span>
                          <span className="flex items-center gap-1 text-amber-400 font-medium">
                            <Shield className="w-3.5 h-3.5" />
                            7 Hidden Cases
                          </span>
                          <span className="text-zinc-600">&bull;</span>
                          <span className="font-mono font-bold text-zinc-300">
                            {prob.marks || 10} M
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-4 mt-4 border-t border-zinc-800/80">
                        <button
                          onClick={() => setInspectingDsa(prob)}
                          className="flex-1 py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                        <button
                          onClick={() => handleLaunchDsaTest(prob)}
                          disabled={launchingDsaId === prob._id}
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 disabled:opacity-50 transition-all"
                        >
                          {launchingDsaId === prob._id ? (
                            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          1-Click Test
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Inspect Set Questions Modal */}
      {inspectingSet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-3xl max-h-[85vh] bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-4 overflow-hidden">
            <div className="flex items-start justify-between pb-4 border-b border-zinc-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    inspectingSet.category === 'aptitude'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : inspectingSet.category === 'coding'
                      ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                      : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                  }`}>
                    {inspectingSet.category.toUpperCase()} &bull; {inspectingSet.difficulty}
                  </span>
                  <span className="text-xs text-zinc-400">{inspectingSet.durationMinutes} mins</span>
                </div>
                <h3 className="text-xl font-bold text-white mt-1">{inspectingSet.title}</h3>
                <p className="text-xs text-zinc-400 mt-0.5">{inspectingSet.description}</p>
              </div>

              <button
                onClick={() => setInspectingSet(null)}
                className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Questions List */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {inspectingSet.questions?.map((q: any, idx: number) => (
                <div key={q._id || idx} className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-indigo-400">Q{idx + 1}.</span>
                    <span className="text-[10px] font-semibold text-zinc-400">{q.marks || 1} Mark</span>
                  </div>

                  <p className="text-xs font-semibold text-white">{q.title}</p>

                  {q.mcqData?.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.mcqData.options.map((opt: string, optIdx: number) => {
                        const isCorrect = q.mcqData.correctOptionIndex === optIdx;
                        return (
                          <div
                            key={optIdx}
                            className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                              isCorrect
                                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-semibold'
                                : 'bg-zinc-900/60 border-zinc-800 text-zinc-400'
                            }`}
                          >
                            <span className="font-mono font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                            <span className="flex-1">{opt}</span>
                            {isCorrect && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {q.mcqData?.explanation && (
                    <p className="text-[11px] text-zinc-500 italic">
                      Explanation: {q.mcqData.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                Total Questions: {inspectingSet.questions?.length || 0}
              </span>
              <button
                onClick={() => {
                  const sId = inspectingSet._id;
                  setInspectingSet(null);
                  handleLaunchTestFromSet(sId);
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-indigo-600/30"
              >
                <Play className="w-4 h-4" />
                Select this Set & Launch Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect DSA Problem Modal */}
      {inspectingDsa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-4xl max-h-[90vh] bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-4 overflow-hidden">
            <div className="flex items-start justify-between pb-4 border-b border-zinc-800">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    inspectingDsa.difficulty === 'Easy'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : inspectingDsa.difficulty === 'Hard'
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {inspectingDsa.difficulty}
                  </span>
                  <span className="text-xs text-zinc-400 font-mono flex items-center gap-1 font-semibold">
                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                    {inspectingDsa.customDurationMinutes || (inspectingDsa.difficulty === 'Easy' ? 10 : inspectingDsa.difficulty === 'Hard' ? 30 : 20)} Mins Allocated
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700/60 font-semibold">
                    {inspectingDsa.marks || 10} Marks
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-white mt-1.5">{inspectingDsa.title}</h3>
              </div>

              <button
                onClick={() => setInspectingDsa(null)}
                className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-1">
              <div>
                <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider mb-1.5">Problem Statement</h4>
                <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans">
                  {inspectingDsa.description}
                </div>
              </div>

              {inspectingDsa.codingData?.constraints && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider mb-1.5">Constraints</h4>
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-300 whitespace-pre-wrap">
                    {inspectingDsa.codingData.constraints}
                  </div>
                </div>
              )}

              {/* 3 Visible Sample Test Cases */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase text-emerald-400 tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    3 Visible Sample Test Cases
                  </h4>
                  <span className="text-[11px] text-zinc-500">Visible to candidate in test arena</span>
                </div>
                <div className="space-y-3">
                  {inspectingDsa.codingData?.sampleCases?.map((sc, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-indigo-400">Sample Case #{idx + 1}</span>
                        {sc.explanation && (
                          <span className="text-[11px] text-zinc-400 italic">Explanation: {sc.explanation}</span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/80">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold block mb-1">Input</span>
                          <pre className="font-mono text-zinc-200 whitespace-pre-wrap">{sc.input}</pre>
                        </div>
                        <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/80">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold block mb-1">Expected Output</span>
                          <pre className="font-mono text-emerald-300 whitespace-pre-wrap">{sc.output}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7 Hidden Test Cases */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                    <Shield className="w-4 h-4" />
                    7 Hidden Evaluation Test Cases
                  </h4>
                  <span className="text-[11px] text-zinc-500">Secure: hidden from candidate, tested on final submit</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {inspectingDsa.codingData?.hiddenCases?.map((hc, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800/80 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-amber-400">Hidden #{idx + 1}</span>
                        <span className="text-[10px] text-zinc-500 font-mono">Edge Case Test</span>
                      </div>
                      <div className="p-2 rounded-xl bg-zinc-900 text-[11px] font-mono text-zinc-300">
                        <span className="text-zinc-500 block text-[9px] uppercase">Input</span>
                        <span className="whitespace-pre-wrap">{hc.input || '(empty)'}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-zinc-900 text-[11px] font-mono text-emerald-400">
                        <span className="text-zinc-500 block text-[9px] uppercase">Expected Output</span>
                        <span className="whitespace-pre-wrap">{hc.output}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Boilerplates in 5 Languages */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">
                    Preloaded Boilerplates (5 Languages)
                  </h4>
                  <div className="flex gap-1">
                    {(['python', 'java', 'cpp', 'c', 'javascript'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setInspectingDsaLang(lang)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                          inspectingDsaLang === lang
                            ? 'bg-indigo-600 text-white'
                            : 'bg-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {lang === 'cpp' ? 'C++' : lang}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
                  <pre className="font-mono text-xs text-zinc-300 whitespace-pre-wrap overflow-x-auto max-h-48">
                    {inspectingDsa.codingData?.boilerplates?.[inspectingDsaLang]}
                  </pre>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                10 Test Cases (3 Visible + 7 Hidden) &bull; Custom Time: {inspectingDsa.customDurationMinutes || 20}m
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setInspectingDsa(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const prob = inspectingDsa;
                    setInspectingDsa(null);
                    handleLaunchDsaTest(prob);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-emerald-600/30"
                >
                  <Play className="w-4 h-4" />
                  Launch 1-Click Test ({inspectingDsa.customDurationMinutes || 20}m)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Assessment Modal (with DSA Problem Multi-Selection) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-2xl max-h-[90vh] bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-4 overflow-hidden">
            <div className="flex items-start justify-between pb-2 border-b border-zinc-800">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Create Coding Assessment</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Set exam parameters and select 2, 3 or more DSA problems with custom timings (10m, 20m, 30m).
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTest} className="flex-1 overflow-y-auto space-y-4 pr-1">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Assessment Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Technical Round 1: DSA & Problem Solving"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Category / Domain</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="e.g. Data Structures & Algorithms"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Passing Score (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newPassingMarks}
                    onChange={(e) => setNewPassingMarks(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Exam instructions for candidates..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* DSA Problem Picker */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-200">
                      Select DSA Coding Problems (Optional)
                    </label>
                    <span className="text-[11px] text-zinc-400">
                      Pick 1, 2, 3 or more problems. Custom timing: Easy (10m), Medium (20m), Hard (30m).
                    </span>
                  </div>
                  {selectedDsaIds.length > 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                      {selectedDsaIds.length} Selected
                    </span>
                  )}
                </div>

                {/* Auto Duration Helper Banner */}
                {selectedDsaIds.length > 0 && (
                  <div className="p-3 mb-3 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between text-xs text-indigo-200">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>
                        Recommended Duration for {selectedDsaIds.length} problem{selectedDsaIds.length > 1 ? 's' : ''}:{' '}
                        <strong className="text-white">
                          {dsaProblems
                            .filter((p) => selectedDsaIds.includes(p._id))
                            .reduce((sum, p) => sum + (p.customDurationMinutes || (p.difficulty === 'Easy' ? 10 : p.difficulty === 'Hard' ? 30 : 20)), 0)}{' '}
                          Minutes
                        </strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const rec = dsaProblems
                          .filter((p) => selectedDsaIds.includes(p._id))
                          .reduce((sum, p) => sum + (p.customDurationMinutes || (p.difficulty === 'Easy' ? 10 : p.difficulty === 'Hard' ? 30 : 20)), 0);
                        if (rec > 0) setNewDuration(rec);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] shadow-sm transition-all"
                    >
                      Apply Recommended Time
                    </button>
                  </div>
                )}

                {/* Problems List with Checkboxes */}
                <div className="max-h-56 overflow-y-auto space-y-2 border border-zinc-800 rounded-2xl p-2.5 bg-zinc-950/60 divide-y divide-zinc-900">
                  {dsaProblems.map((prob) => {
                    const isSelected = selectedDsaIds.includes(prob._id);
                    const isEasy = prob.difficulty === 'Easy';
                    const isHard = prob.difficulty === 'Hard';
                    const diffBadge = isEasy
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : isHard
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20';

                    const duration = prob.customDurationMinutes || (isEasy ? 10 : isHard ? 30 : 20);

                    return (
                      <div
                        key={prob._id}
                        onClick={() => toggleDsaSelection(prob._id)}
                        className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-indigo-600/15 border border-indigo-500/40 text-white'
                            : 'hover:bg-zinc-900/80 border border-transparent text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // click handled on container
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-0 bg-zinc-800 border-zinc-700 pointer-events-none"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{prob.title}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${diffBadge}`}>
                                {prob.difficulty}
                              </span>
                              <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-1">
                                <Clock className="w-3 h-3 text-zinc-500" />
                                {duration}m
                              </span>
                            </div>
                            <span className="text-[11px] text-zinc-500 block mt-0.5">
                              3 Visible Sample Cases &bull; 7 Hidden Cases (10 Total) &bull; {prob.marks || 10} Marks
                            </span>
                          </div>
                        </div>

                        {isSelected && <Check className="w-4 h-4 text-indigo-400 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Duration and Anti-cheat */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Exam Duration (Minutes) *
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="300"
                    required
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Proctoring: Max Tab Switches
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newMaxTabSwitches}
                    onChange={(e) => setNewMaxTabSwitches(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 disabled:opacity-50 flex items-center gap-2"
                >
                  {creating ? 'Creating...' : selectedDsaIds.length > 0 ? `Create Test (${selectedDsaIds.length} Problems)` : 'Create Blank Assessment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
