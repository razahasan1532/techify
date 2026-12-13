import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  college?: string;
  countryCode?: string;
  phone?: string;
  role: 'admin' | 'candidate';
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    college: { type: String, trim: true, default: '' },
    countryCode: { type: String, trim: true, default: '+1' },
    phone: { type: String, trim: true, default: '' },
    role: { type: String, enum: ['admin', 'candidate'], default: 'candidate' }
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
