import mongoose, { Schema, Document } from 'mongoose';

export type SetCategory = 'aptitude' | 'coding' | 'mixed';

export interface IQuestionSet extends Document {
  title: string;
  description: string;
  category: SetCategory;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: mongoose.Types.ObjectId[];
  totalMarks: number;
  durationMinutes: number;
  createdAt: Date;
}

const QuestionSetSchema = new Schema<IQuestionSet>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['aptitude', 'coding', 'mixed'],
      required: true,
      default: 'mixed'
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium'
    },
    questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    totalMarks: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 45 }
  },
  { timestamps: true }
);

export const QuestionSet = mongoose.model<IQuestionSet>('QuestionSet', QuestionSetSchema);
