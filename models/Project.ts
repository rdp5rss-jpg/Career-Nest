import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IProject extends Document {
  slug?: string;
  title: string;
  tagline: string;
  description: string;
  problemStatement: string;
  category:
    | 'Web Development'
    | 'AI & ML'
    | 'Full Stack'
    | 'FinTech'
    | 'HealthTech'
    | 'EdTech'
    | 'Systems';
  domain: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  technologies: string[];
  githubUrl: string;
  liveDemoUrl: string;
  author?: mongoose.Types.ObjectId;
  authorName: string;
  authorInitials: string;
  campus: string;
  accentTone: 'lavender' | 'mint' | 'sky' | 'rose';
  artworkVariant:
    | 'pulsecheck'
    | 'splitflow'
    | 'studyorbit'
    | 'vectorvault'
    | 'gridsense'
    | 'querylens'
    | 'mockmesh'
    | 'hostelpass'
    | 'traceguard'
    | 'dynamic';
  architectureHighlights: string[];
  metrics: { label: string; value: string }[];
  milestones: string[];
  upvotes: number;
  upvotedBy: mongoose.Types.ObjectId[];
  featured: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    slug: { type: String, trim: true, unique: true, sparse: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    tagline: { type: String, required: true, trim: true, maxlength: 350 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    problemStatement: { type: String, default: '', trim: true, maxlength: 1500 },
    category: {
      type: String,
      enum: [
        'Web Development',
        'AI & ML',
        'Full Stack',
        'FinTech',
        'HealthTech',
        'EdTech',
        'Systems',
      ],
      default: 'Full Stack',
    },
    domain: { type: String, default: 'Full Stack', trim: true, maxlength: 100 },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    duration: { type: String, default: '2-3 weeks', trim: true, maxlength: 60 },
    technologies: { type: [String], default: [] },
    githubUrl: { type: String, default: '', trim: true, maxlength: 400 },
    liveDemoUrl: { type: String, default: '', trim: true, maxlength: 400 },
    author: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    authorInitials: { type: String, required: true, trim: true, maxlength: 4 },
    campus: { type: String, default: 'Campus Builder', trim: true, maxlength: 160 },
    accentTone: {
      type: String,
      enum: ['lavender', 'mint', 'sky', 'rose'],
      default: 'lavender',
    },
    artworkVariant: {
      type: String,
      enum: [
        'pulsecheck',
        'splitflow',
        'studyorbit',
        'vectorvault',
        'gridsense',
        'querylens',
        'mockmesh',
        'hostelpass',
        'traceguard',
        'dynamic',
      ],
      default: 'dynamic',
    },
    architectureHighlights: { type: [String], default: [] },
    metrics: {
      type: [{ label: { type: String }, value: { type: String }, _id: false }],
      default: [],
    },
    milestones: { type: [String], default: [] },
    upvotes: { type: Number, default: 1, min: 0 },
    upvotedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
);

ProjectSchema.index({ status: 1, featured: -1, upvotes: -1 });

export const ProjectModel: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
