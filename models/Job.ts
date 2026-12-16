import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IJob extends Document {
  slug?: string;
  companyName: string;
  companyInitials: string;
  jobTitle: string;
  description: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  jobType: 'Internship' | 'Full-time' | 'Contract';
  compensation: string;
  ctcNumericLpa: number;
  minCgpa: number;
  maxBacklogs: number;
  degrees: string;
  candidateType: string;
  eligibilityNotes: string;
  requiredSkills: string[];
  graduationBatches: number[];
  responsibilities: string[];
  interviewRounds: string[];
  applicationDeadline?: Date | null;
  deadlineLabel: string;
  applicationUrl: string;
  easyApply: boolean;
  accentTone: 'lavender' | 'mint' | 'sky' | 'rose';
  featured: boolean;
  status: 'active' | 'expired' | 'draft';
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    slug: { type: String, trim: true, unique: true, sparse: true },
    companyName: { type: String, required: true, trim: true, maxlength: 140 },
    companyInitials: { type: String, required: true, trim: true, maxlength: 4 },
    jobTitle: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    location: { type: String, required: true, trim: true, maxlength: 140 },
    workMode: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'Remote' },
    jobType: { type: String, enum: ['Internship', 'Full-time', 'Contract'], default: 'Full-time' },
    compensation: { type: String, required: true, trim: true, maxlength: 80 },
    ctcNumericLpa: { type: Number, default: 6, min: 0, max: 200 },
    minCgpa: { type: Number, default: 6.0, min: 0, max: 10 },
    maxBacklogs: { type: Number, default: 0, min: 0, max: 20 },
    degrees: { type: String, default: 'B.Tech, B.E.', trim: true, maxlength: 200 },
    candidateType: { type: String, default: 'Freshers & Final-Year Students', trim: true, maxlength: 160 },
    eligibilityNotes: { type: String, default: '', trim: true, maxlength: 500 },
    requiredSkills: { type: [String], default: [] },
    graduationBatches: { type: [Number], default: [2025, 2026, 2027] },
    responsibilities: { type: [String], default: [] },
    interviewRounds: { type: [String], default: [] },
    applicationDeadline: { type: Date, default: null },
    deadlineLabel: { type: String, default: 'Rolling / No expiry', trim: true, maxlength: 100 },
    applicationUrl: { type: String, default: '', trim: true, maxlength: 400 },
    easyApply: { type: Boolean, default: true },
    accentTone: {
      type: String,
      enum: ['lavender', 'mint', 'sky', 'rose'],
      default: 'lavender',
    },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'expired', 'draft'],
      default: 'active',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

JobSchema.index({ status: 1, featured: -1, createdAt: -1 });
JobSchema.index({ graduationBatches: 1, minCgpa: 1 });

export const JobModel: Model<IJob> =
  mongoose.models.Job || mongoose.model<IJob>('Job', JobSchema);
