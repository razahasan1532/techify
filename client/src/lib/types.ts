export interface User {
  id: string;
  name: string;
  email: string;
  college?: string;
  countryCode?: string;
  phone?: string;
  role: 'admin' | 'candidate';
}

export interface McqData {
  options: string[];
  correctOptionIndex?: number;
  explanation?: string;
}

export interface TestCase {
  input: string;
  output: string;
  explanation?: string;
}

export interface CodingData {
  constraints: string;
  inputFormat: string;
  outputFormat: string;
  boilerplates: {
    python: string;
    java: string;
    cpp: string;
    c: string;
    javascript: string;
  };
  sampleCases: TestCase[];
  hiddenCases?: TestCase[];
  timeLimit?: number;
  memoryLimit?: number;
}

export interface Question {
  _id: string;
  testId?: string;
  type: 'mcq' | 'coding';
  title: string;
  description: string;
  marks: number;
  negativeMarks?: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  customDurationMinutes?: number;
  isDsaBank?: boolean;
  tags?: string[];
  mcqData?: McqData;
  codingData?: CodingData;
}

export interface TestSettings {
  shuffleQuestions: boolean;
  enableFullscreen: boolean;
  maxTabSwitches: number;
  showScoreImmediately: boolean;
}

export interface Test {
  _id: string;
  title: string;
  description: string;
  category: string;
  durationMinutes: number;
  passingMarks: number;
  accessCode: string;
  questions: Question[];
  settings: TestSettings;
  isActive: boolean;
  createdAt: string;
}

export interface SubmissionAnswer {
  questionId: string | Question;
  type: 'mcq' | 'coding';
  selectedOption?: number;
  code?: string;
  language?: 'python' | 'java' | 'cpp' | 'c' | 'javascript';
  testCasesPassed?: number;
  totalTestCases?: number;
  isCorrect?: boolean;
  marksAwarded: number;
}

export interface Submission {
  _id: string;
  testId: string | Test;
  candidateName: string;
  candidateEmail: string;
  startTime: string;
  submittedAt?: string;
  status: 'in-progress' | 'submitted' | 'timed-out' | 'disqualified';
  totalScore: number;
  maxScore: number;
  tabSwitchViolations: number;
  answers: SubmissionAnswer[];
}

export interface QuestionSet {
  _id: string;
  title: string;
  description: string;
  category: 'aptitude' | 'coding' | 'mixed';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: Question[];
  totalMarks: number;
  durationMinutes: number;
  createdAt: string;
}

export interface ParsedPdfQuestion {
  questionNumber: number;
  title: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}
