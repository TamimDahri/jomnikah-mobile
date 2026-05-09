export type Persona = 'man' | 'woman' | 'mahram';

export type SubscriptionPlan = 'free' | 'premium' | 'family';

export type SubscriptionFeature = 'chat' | 'viewPhotos' | 'viewNetWorth';

export type PurposeToNikah = 'monogamy' | 'polygamy' | 'open';

export type MatchStatus = 'pending' | 'accepted' | 'rejected';

export type SupportedLanguage = 'ms' | 'th' | 'en';

export type Country = 'MY' | 'TH' | 'SG' | 'ID' | 'BN';

export interface UserSubscription {
  plan: SubscriptionPlan;
  features: SubscriptionFeature[];
  expiresAt: string | null;
}

export interface Photo {
  url: string;
  blurredUrl: string;
  isPrimary: boolean;
}

export interface IProfile {
  _id: string;
  userId: string;
  persona: Persona;
  name: string;
  dateOfBirth: string;
  country: Country;
  city: string;
  ethnicity: string;
  languages: SupportedLanguage[];
  photos: Photo[];
  bio: string;
  education: string;
  occupation: string;
  religiosity: string;
  sect: string;
  purposeToNikah: PurposeToNikah;
  targetYearToMarry: number;
  dowryExpectation?: string;
  netWorth?: string;
  mahramOf?: string;
  isActive: boolean;
  lastSeen: string;
  createdAt: string;
}

export interface IMatch {
  _id: string;
  fromUser: string;
  toUser: string;
  fromProfile: IProfile;
  toProfile: IProfile;
  status: MatchStatus;
  createdAt: string;
}

export interface IMessage {
  _id: string;
  matchId: string;
  senderId: string;
  content: string;
  originalLanguage: SupportedLanguage;
  translations: Record<SupportedLanguage, string>;
  read: boolean;
  createdAt: string;
}

export interface IUser {
  _id: string;
  email: string;
  phone: string;
  persona: Persona;
  isVerified: boolean;
  subscription: UserSubscription;
  mahramOf?: string;
  createdAt: string;
}

export const PLAN_FEATURES: Record<SubscriptionPlan, SubscriptionFeature[]> = {
  free: [],
  premium: ['chat', 'viewPhotos', 'viewNetWorth'],
  family: ['chat', 'viewPhotos', 'viewNetWorth'],
};

export const COUNTRY_FLAGS: Record<Country, string> = {
  MY: '🇲🇾',
  TH: '🇹🇭',
  SG: '🇸🇬',
  ID: '🇮🇩',
  BN: '🇧🇳',
};
