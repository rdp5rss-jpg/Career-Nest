import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type AdminLogLevel = 'info' | 'warning' | 'error';

export interface IAdminLog extends Document {
  actorId: mongoose.Types.ObjectId;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  level: AdminLogLevel;
  actorRole: 'student' | 'admin';
  createdAt: Date;
}

const AdminLogSchema = new Schema<IAdminLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    method: { type: String, required: true, maxlength: 8 },
    path: { type: String, required: true, maxlength: 180 },
    statusCode: { type: Number, required: true, min: 0, max: 599 },
    durationMs: { type: Number, required: true, min: 0, max: 300000 },
    level: { type: String, enum: ['info', 'warning', 'error'], required: true },
    actorRole: { type: String, enum: ['student', 'admin'], required: true },
  },
  { timestamps: true }
);

AdminLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 });

export const AdminLogModel: Model<IAdminLog> =
  mongoose.models.AdminLog || mongoose.model<IAdminLog>('AdminLog', AdminLogSchema);
