import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IAnnouncement extends Document {
  title: string;
  description: string;
  category: 'Placement Drive' | 'Workshop' | 'Platform Update' | 'Deadline Alert';
  published: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: {
      type: String,
      enum: ['Placement Drive', 'Workshop', 'Platform Update', 'Deadline Alert'],
      default: 'Placement Drive',
    },
    published: { type: Boolean, default: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

AnnouncementSchema.index({ published: 1, createdAt: -1 });

export const AnnouncementModel: Model<IAnnouncement> =
  mongoose.models.Announcement || mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema);
