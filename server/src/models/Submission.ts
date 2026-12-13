import mongoose, { Schema, Document } from 'mongoose';

export interface ISubmissionAnswer {
  questionId: mongoose.Types.ObjectId;
  type: 'mcq' | 'coding';
  selectedOption?: number;
  code?: string;
  language?: 'python' | 'java' | 'cpp' | 'c' | 'javascript';
  testCasesPassed?: number;
  totalTestCases?: number;
  isCorrect?: boolean;
  marksAwarded: number;
}

export interface ISubmission extends Document {
  testId: mongoose.Types.ObjectId;
  candidateName: string;
  candidateEmail: string;
  startTime: Date;
  submittedAt?: Date;
  status: 'in-progress' | 'submitted' | 'timed-out' | 'disqualified';
  totalScore: number;
  maxScore: number;
  tabSwitchViolations: number;
  answers: ISubmissionAnswer[];
  createdAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    testId: { type: Schema.Types.ObjectId, ref: 'Test', required: true },
    candidateName: { type: String, required: true, trim: true },
    candidateEmail: { type: String, required: true, lowercase: true, trim: true },
    startTime: { type: Date, default: Date.now },
    submittedAt: { type: Date },
    status: {
      type: String,
      enum: ['in-progress', 'submitted', 'timed-out', 'disqualified'],
      default: 'in-progress'
    },
    totalScore: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    tabSwitchViolations: { type: Number, default: 0 },
    answers: [
      {
        questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
        type: { type: String, enum: ['mcq', 'coding'], required: true },
        selectedOption: { type: Number },
        code: { type: String },
        language: { type: String, enum: ['python', 'java', 'cpp', 'c', 'javascript'] },
        testCasesPassed: { type: Number, default: 0 },
        totalTestCases: { type: Number, default: 0 },
        isCorrect: { type: Boolean, default: false },
        marksAwarded: { type: Number, default: 0 }
      }
    ]
  },
  { timestamps: true }
);

export const Submission = mongoose.model<ISubmission>('Submission', SubmissionSchema);
