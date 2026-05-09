import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { Persona, SubscriptionPlan, SubscriptionFeature } from '@jomnikah/shared';

export interface IUserDoc extends Document {
  email: string;
  phone: string;
  password: string;
  persona: Persona;
  isVerified: boolean;
  subscription: {
    plan: SubscriptionPlan;
    features: SubscriptionFeature[];
    expiresAt: Date | null;
  };
  mahramOf?: mongoose.Types.ObjectId;
  createdAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
  hasFeature(feature: SubscriptionFeature): boolean;
}

const UserSchema = new Schema<IUserDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false },
    persona: { type: String, enum: ['man', 'woman', 'mahram'], required: true },
    isVerified: { type: Boolean, default: false },
    subscription: {
      plan: { type: String, enum: ['free', 'premium', 'family'], default: 'free' },
      features: [{ type: String, enum: ['chat', 'viewPhotos', 'viewNetWorth'] }],
      expiresAt: { type: Date, default: null },
    },
    mahramOf: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

UserSchema.methods.hasFeature = function (feature: SubscriptionFeature): boolean {
  if (this.subscription.expiresAt && new Date() > this.subscription.expiresAt) return false;
  return this.subscription.features.includes(feature);
};

export const User = mongoose.model<IUserDoc>('User', UserSchema);
