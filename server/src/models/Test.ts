import mongoose, { Schema, Document } from 'mongoose';

export interface ITestSettings {
  shuffleQuestions: boolean;
  enableFullscreen: boolean;
  maxTabSwitches: number;
  showScoreImmediately: boolean;
}

export interface ITest extends Document {
  title: string;
  description: string;
  category: string;
  durationMinutes: number;
  passingMarks: number;
  accessCode: string;
  questions: mongoose.Types.ObjectId[];
  settings: ITestSettings;
  createdBy?: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
}

const TestSchema = new Schema<ITest>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'General' },
    durationMinutes: { type: Number, default: 60 },
    passingMarks: { type: Number, default: 40 },
    accessCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    settings: {
      shuffleQuestions: { type: Boolean, default: false },
      enableFullscreen: { type: Boolean, default: true },
      maxTabSwitches: { type: Number, default: 3 },
      showScoreImmediately: { type: Boolean, default: true }
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Test = mongoose.model<ITest>('Test', TestSchema);
