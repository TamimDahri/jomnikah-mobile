import mongoose, { Document, Schema } from 'mongoose';
import { SupportedLanguage } from '@jomnikah/shared';

export interface IMessageDoc extends Document {
  matchId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  content: string;
  originalLanguage: SupportedLanguage;
  translations: Record<SupportedLanguage, string>;
  read: boolean;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessageDoc>(
  {
    matchId: { type: Schema.Types.ObjectId, ref: 'Match', required: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 2000 },
    originalLanguage: { type: String, enum: ['ms', 'th', 'en'], required: true },
    translations: {
      ms: { type: String, default: '' },
      th: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

MessageSchema.index({ matchId: 1, createdAt: 1 });

export const Message = mongoose.model<IMessageDoc>('Message', MessageSchema);
