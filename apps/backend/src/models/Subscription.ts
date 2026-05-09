import mongoose, { Document, Schema } from 'mongoose';
import { SubscriptionPlan, SubscriptionFeature, PLAN_FEATURES } from '@jomnikah/shared';

export interface ISubscriptionDoc extends Document {
  userId: mongoose.Types.ObjectId;
  plan: SubscriptionPlan;
  features: SubscriptionFeature[];
  stripeSubscriptionId: string;
  stripeCustomerId: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}

const SubscriptionSchema = new Schema<ISubscriptionDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: String, enum: ['free', 'premium', 'family'], required: true },
    features: [{ type: String, enum: ['chat', 'viewPhotos', 'viewNetWorth'] }],
    stripeSubscriptionId: { type: String },
    stripeCustomerId: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

SubscriptionSchema.pre('save', function (next) {
  this.features = PLAN_FEATURES[this.plan];
  next();
});

export const Subscription = mongoose.model<ISubscriptionDoc>('Subscription', SubscriptionSchema);
