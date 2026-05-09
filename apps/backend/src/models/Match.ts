import mongoose, { Document, Schema } from 'mongoose';
import { MatchStatus } from '@jomnikah/shared';

export interface IMatchDoc extends Document {
  fromUser: mongoose.Types.ObjectId;
  toUser: mongoose.Types.ObjectId;
  status: MatchStatus;
  createdAt: Date;
}

const MatchSchema = new Schema<IMatchDoc>(
  {
    fromUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    toUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

MatchSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });

export const Match = mongoose.model<IMatchDoc>('Match', MatchSchema);
