import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  accountStatus: 'active' | 'suspended';
  college: string;
  branch: string;
  graduationYear: number;
  cgpa: number;
  backlogs: number;
  bio: string;
  skillsChecked: string[];
  savedJobIds: mongoose.Types.ObjectId[];
  savedProjectIds: mongoose.Types.ObjectId[];
  interviewNotes: Map<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    accountStatus: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
      index: true,
    },
    college: { type: String, default: '', trim: true, maxlength: 180 },
    branch: { type: String, default: 'Computer Science & Engineering', trim: true, maxlength: 120 },
    graduationYear: { type: Number, default: 2026, min: 2020, max: 2032 },
    cgpa: { type: Number, default: 8.3, min: 0, max: 10 },
    backlogs: { type: Number, default: 0, min: 0, max: 20 },
    bio: { type: String, default: '', trim: true, maxlength: 600 },
    skillsChecked: { type: [String], default: ['fs-react', 'fs-ts', 'fs-rest'] },
    savedJobIds: [{ type: Schema.Types.ObjectId, ref: 'Job' }],
    savedProjectIds: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
    interviewNotes: { type: Map, of: String, default: () => new Map() },
  },
  { timestamps: true }
);

UserSchema.index({ college: 1, branch: 1, graduationYear: 1 });

export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
