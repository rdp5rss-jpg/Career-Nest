import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IResume extends Document {
  studentId: mongoose.Types.ObjectId;
  fileName: string;
  fileUrl: string;
  targetRole: string;
  jobDescriptionSnippet: string;
  extractedText: string;
  analysisResults: {
    mode: 'gemini' | 'heuristic';
    score: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    matchedKeywords: string[];
    missingKeywords: string[];
    jdMatched: string[];
    jdMissing: string[];
    suggestedActionVerbs: string[];
    recommendedSkills: string[];
    bulletRewrites: { original: string; improved: string; reason: string }[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const ResumeSchema = new Schema<IResume>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileName: { type: String, default: 'pasted-resume.txt', trim: true, maxlength: 200 },
    fileUrl: { type: String, default: '', trim: true, maxlength: 500 },
    targetRole: { type: String, required: true, trim: true, maxlength: 100 },
    jobDescriptionSnippet: { type: String, default: '', maxlength: 2000 },
    extractedText: { type: String, required: true, maxlength: 20000 },
    analysisResults: {
      mode: { type: String, enum: ['gemini', 'heuristic'], default: 'heuristic' },
      score: { type: Number, required: true, min: 0, max: 100 },
      summary: { type: String, default: '' },
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      matchedKeywords: { type: [String], default: [] },
      missingKeywords: { type: [String], default: [] },
      jdMatched: { type: [String], default: [] },
      jdMissing: { type: [String], default: [] },
      suggestedActionVerbs: { type: [String], default: [] },
      recommendedSkills: { type: [String], default: [] },
      bulletRewrites: {
        type: [
          {
            original: String,
            improved: String,
            reason: String,
            _id: false,
          },
        ],
        default: [],
      },
    },
  },
  { timestamps: true }
);

ResumeSchema.index({ studentId: 1, createdAt: -1 });

export const ResumeModel: Model<IResume> =
  mongoose.models.Resume || mongoose.model<IResume>('Resume', ResumeSchema);
