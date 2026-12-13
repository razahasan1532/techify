import axios from 'axios';
import { Test, Question, Submission, ParsedPdfQuestion, QuestionSet } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token based on route context (Admin vs Student)
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const isAdminRoute = window.location.pathname.includes('admin');
    const adminToken = localStorage.getItem('techify_admin_token');
    const studentToken = localStorage.getItem('techify_token');

    const token = isAdminRoute ? (adminToken || studentToken) : (studentToken || adminToken);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Student / Candidate Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.token && typeof window !== 'undefined') {
      localStorage.setItem('techify_token', res.data.token);
      localStorage.setItem('techify_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },
  register: async (
    name: string,
    email: string,
    password: string,
    role = 'candidate',
    college?: string,
    countryCode?: string,
    phone?: string
  ) => {
    const res = await api.post('/auth/register', {
      name,
      email,
      password,
      role,
      college,
      countryCode,
      phone
    });
    if (res.data.token && typeof window !== 'undefined') {
      localStorage.setItem('techify_token', res.data.token);
      localStorage.setItem('techify_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data.user;
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('techify_token');
      localStorage.removeItem('techify_user');
    }
  },
  getCurrentUser: () => {
    if (typeof window !== 'undefined') {
      const u = localStorage.getItem('techify_user');
      return u ? JSON.parse(u) : null;
    }
    return null;
  }
};

// Isolated Admin Auth API (Does NOT touch or redirect student portal session!)
export const adminAuthAPI = {
  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.token && typeof window !== 'undefined') {
      localStorage.setItem('techify_admin_token', res.data.token);
      localStorage.setItem('techify_admin_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },
  register: async (name: string, email: string, password: string) => {
    const res = await api.post('/auth/register', { name, email, password, role: 'admin' });
    if (res.data.token && typeof window !== 'undefined') {
      localStorage.setItem('techify_admin_token', res.data.token);
      localStorage.setItem('techify_admin_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('techify_admin_token');
      localStorage.removeItem('techify_admin_user');
    }
  },
  getCurrentAdmin: () => {
    if (typeof window !== 'undefined') {
      const u = localStorage.getItem('techify_admin_user');
      return u ? JSON.parse(u) : null;
    }
    return null;
  }
};

export const testAPI = {
  getAll: async (): Promise<Test[]> => {
    const res = await api.get('/tests');
    return res.data.tests;
  },
  getById: async (id: string): Promise<Test> => {
    const res = await api.get(`/tests/${id}`);
    return res.data.test;
  },
  getByAccessCode: async (code: string): Promise<Test> => {
    const res = await api.get(`/tests/code/${code}`);
    return res.data.test;
  },
  create: async (data: Partial<Test> & { questionIds?: string[] }): Promise<Test> => {
    const res = await api.post('/tests', data);
    return res.data.test;
  },
  update: async (id: string, data: Partial<Test>): Promise<Test> => {
    const res = await api.put(`/tests/${id}`, data);
    return res.data.test;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/tests/${id}`);
    return res.data;
  }
};

export const questionAPI = {
  create: async (data: Partial<Question>): Promise<Question> => {
    const res = await api.post('/questions', data);
    return res.data.question;
  },
  uploadPdf: async (file: File): Promise<{ message: string; count: number; questions: ParsedPdfQuestion[] }> => {
    const formData = new FormData();
    formData.append('pdf', file);
    const res = await api.post('/questions/upload-pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },
  bulkImport: async (testId: string, questions: ParsedPdfQuestion[]) => {
    const res = await api.post('/questions/bulk-import', { testId, questions });
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/questions/${id}`);
    return res.data;
  }
};

export const submissionAPI = {
  start: async (testId: string, candidateName: string, candidateEmail: string): Promise<Submission> => {
    const res = await api.post('/submissions/start', { testId, candidateName, candidateEmail });
    return res.data.submission;
  },
  saveAnswer: async (data: {
    submissionId: string;
    questionId: string;
    type: 'mcq' | 'coding';
    selectedOption?: number;
    code?: string;
    language?: string;
  }) => {
    const res = await api.post('/submissions/save-answer', data);
    return res.data;
  },
  recordViolation: async (submissionId: string) => {
    const res = await api.post('/submissions/violation', { submissionId });
    return res.data;
  },
  finish: async (submissionId: string, answers?: any[]): Promise<Submission> => {
    const res = await api.post('/submissions/finish', { submissionId, answers });
    return res.data.submission;
  },
  getResult: async (submissionId: string): Promise<Submission> => {
    const res = await api.get(`/submissions/${submissionId}`);
    return res.data.submission;
  },
  getCandidateSubmissions: async (email: string): Promise<Submission[]> => {
    const res = await api.get(`/submissions/candidate/${email}`);
    return res.data.submissions;
  },
  getLeaderboard: async (testId: string) => {
    const res = await api.get(`/submissions/leaderboard/${testId}`);
    return res.data.submissions;
  }
};

export const questionSetAPI = {
  getAll: async (category?: string): Promise<QuestionSet[]> => {
    const url = category && category !== 'all' ? `/sets?category=${category}` : '/sets';
    const res = await api.get(url);
    return res.data.sets;
  },
  getById: async (id: string): Promise<QuestionSet> => {
    const res = await api.get(`/sets/${id}`);
    return res.data.set;
  },
  uploadPdfSet: async (file: File, meta: { title: string; category: string; difficulty: string; durationMinutes: number; description?: string }) => {
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('title', meta.title);
    formData.append('category', meta.category);
    formData.append('difficulty', meta.difficulty);
    formData.append('durationMinutes', String(meta.durationMinutes));
    if (meta.description) formData.append('description', meta.description);

    const res = await api.post('/sets/upload-pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },
  createTestFromSet: async (setId: string): Promise<Test> => {
    const res = await api.post('/sets/create-test', { setId });
    return res.data.test;
  },
  importQuestionsToTest: async (testId: string, setId?: string, questionIds?: string[]) => {
    const res = await api.post('/sets/import-to-test', { testId, setId, questionIds });
    return res.data;
  }
};

export const executeAPI = {
  runCode: async (language: string, code: string, stdin?: string) => {
    const res = await api.post('/execute/run', { language, code, stdin });
    return res.data.result;
  },
  testSamples: async (questionId: string, language: string, code: string) => {
    const res = await api.post('/execute/test-samples', { questionId, language, code });
    return res.data.evaluation;
  }
};

export const dsaAPI = {
  getAll: async (difficulty?: string): Promise<Question[]> => {
    const url = difficulty && difficulty !== 'all' ? `/dsa-problems?difficulty=${difficulty}` : '/dsa-problems';
    const res = await api.get(url);
    return res.data.problems;
  },
  getById: async (id: string): Promise<Question> => {
    const res = await api.get(`/dsa-problems/${id}`);
    return res.data.problem;
  }
};

export default api;
