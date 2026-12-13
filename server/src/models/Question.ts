import mongoose, { Schema, Document } from 'mongoose';

export interface IMcqData {
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}

export interface ITestCase {
  input: string;
  output: string;
  explanation?: string;
}

export interface ICodingData {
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
  sampleCases: ITestCase[];
  hiddenCases: ITestCase[];
  timeLimit?: number;
  memoryLimit?: number;
}

export interface IQuestion extends Document {
  testId?: mongoose.Types.ObjectId;
  type: 'mcq' | 'coding';
  title: string;
  description: string;
  marks: number;
  negativeMarks?: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  customDurationMinutes?: number;
  isDsaBank?: boolean;
  tags?: string[];
  mcqData?: IMcqData;
  codingData?: ICodingData;
  createdAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    testId: { type: Schema.Types.ObjectId, ref: 'Test' },
    type: { type: String, enum: ['mcq', 'coding'], required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    marks: { type: Number, default: 1 },
    negativeMarks: { type: Number, default: 0 },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    customDurationMinutes: { type: Number, default: 20 },
    isDsaBank: { type: Boolean, default: false },
    tags: [{ type: String }],
    mcqData: {
      options: [{ type: String }],
      correctOptionIndex: { type: Number, default: 0 },
      explanation: { type: String, default: '' }
    },
    codingData: {
      constraints: { type: String, default: '' },
      inputFormat: { type: String, default: '' },
      outputFormat: { type: String, default: '' },
      boilerplates: {
        python: { type: String, default: '# Write your Python code here\n' },
        java: { type: String, default: 'import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write code here\n    }\n}\n' },
        cpp: { type: String, default: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write C++ code here\n    return 0;\n}\n' },
        c: { type: String, default: '#include <stdio.h>\n\nint main() {\n    // Write C code here\n    return 0;\n}\n' },
        javascript: { type: String, default: 'const fs = require("fs");\nconst input = fs.readFileSync("/dev/stdin", "utf-8").trim();\n// Write JavaScript code here\n' }
      },
      sampleCases: [
        {
          input: { type: String, default: '' },
          output: { type: String, default: '' },
          explanation: { type: String, default: '' }
        }
      ],
      hiddenCases: [
        {
          input: { type: String, default: '' },
          output: { type: String, default: '' }
        }
      ],
      timeLimit: { type: Number, default: 2 },
      memoryLimit: { type: Number, default: 256 }
    }
  },
  { timestamps: true }
);

export const Question = mongoose.model<IQuestion>('Question', QuestionSchema);
