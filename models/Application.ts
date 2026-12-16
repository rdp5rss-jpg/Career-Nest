import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IApplication extends Document {
  studentId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  status: 'applied' | 'shortlisted' | 'interviewing' | 'rejected' | 'offered';
  note: string;
  appliedAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interviewing', 'rejected', 'offered'],
      default: 'applied',
      index: true,
    },
    note: { type: String, default: '', trim: true, maxlength: 600 },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

ApplicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });

export const ApplicationModel: Model<IApplication> =
  mongoose.models.Application || mongoose.model<IApplication>('Application', ApplicationSchema);
