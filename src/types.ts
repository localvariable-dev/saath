/** Core domain types for Saath matrimonial profiles, interests, and chats. */
export type ManagedBy = 'Self' | 'Parent / Guardian' | 'Sibling' | 'Close Friend';

export type MarriageTimeline =
  | 'Within 6 months'
  | 'Within 1 year'
  | '1–2 years'
  | 'Getting to know first';

export type DietType = 'Vegetarian' | 'Eggetarian' | 'Non-Vegetarian' | 'Vegan' | 'Jain';

export type PrivacyMode = 'Open to Verified' | 'Blurred Until Interest' | 'Discreet (No Public Search)';

export type ManglikStatus = 'No' | 'Yes' | 'Anshik' | 'Do not believe';

export type FamilyValuesType = 'Traditional' | 'Moderate' | 'Progressive';

export interface FamilyBackground {
  fatherOccupation?: string;
  motherOccupation?: string;
  siblings?: string;
  familyValues?: FamilyValuesType;
}

export interface PromptItem {
  id: string;
  question: string;
  answer: string;
  category: 'Values' | 'Lifestyle' | 'Family' | 'Future';
}

export interface PhotoItem {
  id: string;
  url: string;
  caption: string;
}

export interface FamilyTake {
  authorName: string;
  relation: string;
  quote: string;
}

export interface Profile {
  id: string;
  userId?: string;
  name: string;
  age: number;
  gender: 'Woman' | 'Man' | 'Non-binary';
  height: string;
  city: string;
  hometown: string;
  relocation: 'Open to relocate' | 'Prefer same city' | 'Flexible globally';
  managedBy: ManagedBy;
  timeline: MarriageTimeline;
  faith: string;
  community: string;
  subCommunity?: string;
  gotra?: string;
  rashi?: string;
  nakshatra?: string;
  manglik?: ManglikStatus;
  nativePlace?: string;
  mamakul?: string;
  familyBackground?: FamilyBackground;
  annualIncomeRange?: string;
  motherTongue: string;
  education: string;
  profession: string;
  company: string;
  diet: DietType;
  habits: string;
  verifiedId: boolean;
  verifiedWork: boolean;
  activeLabel: string;
  privacyMode: PrivacyMode;
  matchNote?: string;
  compatibilityScore: number;
  sharedGround: string[];
  photos: PhotoItem[];
  prompts: PromptItem[];
  familyTake?: FamilyTake;
  convoStarters: string[];
}

export interface InterestItem {
  id: string;
  profile: Profile;
  direction: 'received' | 'sent';
  anchoredTarget: string;
  note: string;
  timestamp: string;
  status: 'pending' | 'accepted' | 'declined';
  isPriority?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them' | 'system';
  text: string;
  timestamp: string;
  anchoredTo?: string;
  meetingProposal?: {
    type: 'Coffee' | 'Video Call' | 'Family Intro';
    date: string;
    location: string;
    status: 'proposed' | 'accepted' | 'declined';
  };
}

export interface Conversation {
  id: string;
  profile: Profile;
  turn: 'yours' | 'theirs' | 'new';
  lastActive: string;
  anchoredContext: string;
  messages: ChatMessage[];
  weMetStatus?: 'not_yet' | 'met_positive' | 'met_no_spark';
}

export interface PartnerPreferences {
  ageRange: [number, number];
  lookingFor?: 'Woman' | 'Man' | 'Any';
  cities: string[];
  faiths: string[];
  subCommunities?: string[];
  diets: DietType[];
  manglikPreference?: 'Any' | 'No' | 'Anshik' | 'Yes';
  familyValues?: FamilyValuesType[];
  minIncomeRange?: string;
  verifiedOnly: boolean;
  timeline: string;
}

export type MembershipTierName = 'Free' | 'Saath Starter' | 'Saath Plus' | 'Saath Concierge';

export interface UserAccount {
  emailOrPhone: string;
  profile: Profile;
  preferences: PartnerPreferences;
  membership: MembershipTierName;
  billingCycle?: 'monthly' | 'quarterly';
  dailyIntrosRemaining: number;
  priorityNotesRemaining: number;
  shortlistedByCount?: number;
}
