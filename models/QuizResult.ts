import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IQuizResult extends Document {
  studentId: mongoose.Types.ObjectId;
  answers: Record<string, string>;
  recommendedTrack: 'fullstack' | 'aiml' | 'backend' | 'analytics';
  scores: Record<string, number>;
  topScore: number;
  aiAdvice: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuizResultSchema = new Schema<IQuizResult>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    answers: { type: Schema.Types.Mixed, required: true },
    recommendedTrack: {
      type: String,
      enum: ['fullstack', 'aiml', 'backend', 'analytics'],
      required: true,
    },
    scores: { type: Schema.Types.Mixed, default: {} },
    topScore: { type: Number, default: 0 },
    aiAdvice: { type: String, default: '', maxlength: 1500 },
  },
  { timestamps: true }
);

QuizResultSchema.index({ studentId: 1, createdAt: -1 });

export const QuizResultModel: Model<IQuizResult> =
  mongoose.models.QuizResult || mongoose.model<IQuizResult>('QuizResult', QuizResultSchema);
