import mongoose, { Document, Schema } from 'mongoose';
import { Persona, PurposeToNikah, Country, SupportedLanguage } from '@jomnikah/shared';

export interface IProfileDoc extends Document {
  userId: mongoose.Types.ObjectId;
  persona: Persona;
  name: string;
  dateOfBirth: Date;
  country: Country;
  city: string;
  ethnicity: string;
  languages: SupportedLanguage[];
  photos: { url: string; blurredUrl: string; isPrimary: boolean }[];
  bio: string;
  education: string;
  occupation: string;
  religiosity: string;
  sect: string;
  purposeToNikah: PurposeToNikah;
  targetYearToMarry: number;
  dowryExpectation?: string;
  netWorth?: string;
  mahramOf?: mongoose.Types.ObjectId;
  isActive: boolean;
  lastSeen: Date;
}

const ProfileSchema = new Schema<IProfileDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    persona: { type: String, enum: ['man', 'woman', 'mahram'], required: true },
    name: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    country: { type: String, enum: ['MY', 'TH', 'SG', 'ID', 'BN'], required: true },
    city: { type: String, required: true, trim: true },
    ethnicity: { type: String, required: true },
    languages: [{ type: String, enum: ['ms', 'th', 'en'] }],
    photos: [
      {
        url: { type: String, required: true },
        blurredUrl: { type: String, required: true },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    bio: { type: String, maxlength: 500 },
    education: { type: String },
    occupation: { type: String },
    religiosity: { type: String },
    sect: { type: String },
    purposeToNikah: { type: String, enum: ['monogamy', 'polygamy', 'open'], required: true },
    targetYearToMarry: { type: Number, required: true },
    dowryExpectation: { type: String },
    netWorth: { type: String },
    mahramOf: { type: Schema.Types.ObjectId, ref: 'Profile' },
    isActive: { type: Boolean, default: true },
    lastSeen: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

ProfileSchema.index({ country: 1, persona: 1, isActive: 1 });

export const Profile = mongoose.model<IProfileDoc>('Profile', ProfileSchema);
