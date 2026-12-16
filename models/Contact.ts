import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IContact extends Document {
  name: string;
  email: string;
  roleType: 'student' | 'tpo' | 'recruiter';
  subject: string;
  message: string;
  status: 'new' | 'in_review' | 'resolved';
  adminNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactSchema = new Schema<IContact>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    roleType: { type: String, enum: ['student', 'tpo', 'recruiter'], default: 'tpo' },
    subject: { type: String, default: 'Campus / General Inquiry', trim: true, maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['new', 'in_review', 'resolved'], default: 'new', index: true },
    adminNote: { type: String, default: '', trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

ContactSchema.index({ status: 1, createdAt: -1 });

export const ContactModel: Model<IContact> =
  mongoose.models.Contact || mongoose.model<IContact>('Contact', ContactSchema);
