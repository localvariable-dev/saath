/** Maps Prisma backend API payloads into frontend domain models and vice versa. */
import { Locale } from '../i18n/LocaleContext';
import {
  ChatMessage,
  Conversation,
  DietType,
  FamilyValuesType,
  InterestItem,
  ManagedBy,
  ManglikStatus,
  MarriageTimeline,
  PartnerPreferences,
  PrivacyMode,
  Profile,
  UserAccount,
} from '../types';

const RELOCATION_MAP: Record<string, Profile['relocation']> = {
  OPEN_TO_RELOCATE: 'Open to relocate',
  PREFER_SAME_CITY: 'Prefer same city',
  FLEXIBLE_GLOBALLY: 'Flexible globally',
};

const RELOCATION_REV: Record<Profile['relocation'], string> = {
  'Open to relocate': 'OPEN_TO_RELOCATE',
  'Prefer same city': 'PREFER_SAME_CITY',
  'Flexible globally': 'FLEXIBLE_GLOBALLY',
};

const MANAGED_MAP: Record<string, ManagedBy> = {
  SELF: 'Self',
  PARENT_GUARDIAN: 'Parent / Guardian',
  SIBLING: 'Sibling',
  CLOSE_FRIEND: 'Close Friend',
};

const MANAGED_REV: Record<ManagedBy, string> = {
  Self: 'SELF',
  'Parent / Guardian': 'PARENT_GUARDIAN',
  Sibling: 'SIBLING',
  'Close Friend': 'CLOSE_FRIEND',
};

const TIMELINE_MAP: Record<string, MarriageTimeline> = {
  WITHIN_6_MONTHS: 'Within 6 months',
  WITHIN_1_YEAR: 'Within 1 year',
  ONE_TO_TWO_YEARS: '1–2 years',
  GETTING_TO_KNOW_FIRST: 'Getting to know first',
};

const TIMELINE_REV: Record<MarriageTimeline, string> = {
  'Within 6 months': 'WITHIN_6_MONTHS',
  'Within 1 year': 'WITHIN_1_YEAR',
  '1–2 years': 'ONE_TO_TWO_YEARS',
  'Getting to know first': 'GETTING_TO_KNOW_FIRST',
};

const DIET_MAP: Record<string, DietType> = {
  VEGETARIAN: 'Vegetarian',
  EGGETARIAN: 'Eggetarian',
  NON_VEGETARIAN: 'Non-Vegetarian',
  VEGAN: 'Vegan',
  JAIN: 'Jain',
};

const DIET_REV: Record<DietType, string> = {
  Vegetarian: 'VEGETARIAN',
  Eggetarian: 'EGGETARIAN',
  'Non-Vegetarian': 'NON_VEGETARIAN',
  Vegan: 'VEGAN',
  Jain: 'JAIN',
};

const PRIVACY_MAP: Record<string, PrivacyMode> = {
  OPEN_TO_VERIFIED: 'Open to Verified',
  BLURRED_UNTIL_INTEREST: 'Blurred Until Interest',
  DISCREET_NO_PUBLIC_SEARCH: 'Discreet (No Public Search)',
};

const PRIVACY_REV: Record<PrivacyMode, string> = {
  'Open to Verified': 'OPEN_TO_VERIFIED',
  'Blurred Until Interest': 'BLURRED_UNTIL_INTEREST',
  'Discreet (No Public Search)': 'DISCREET_NO_PUBLIC_SEARCH',
};

const MANGLIK_MAP: Record<string, ManglikStatus> = {
  NO: 'No',
  YES: 'Yes',
  ANSHIK: 'Anshik',
  DO_NOT_BELIEVE: 'Do not believe',
};

const MANGLIK_REV: Record<ManglikStatus, string> = {
  No: 'NO',
  Yes: 'YES',
  Anshik: 'ANSHIK',
  'Do not believe': 'DO_NOT_BELIEVE',
};

const FAMILY_VALUES_MAP: Record<string, FamilyValuesType> = {
  TRADITIONAL: 'Traditional',
  MODERATE: 'Moderate',
  PROGRESSIVE: 'Progressive',
};

const FAMILY_VALUES_REV: Record<FamilyValuesType, string> = {
  Traditional: 'TRADITIONAL',
  Moderate: 'MODERATE',
  Progressive: 'PROGRESSIVE',
};

const PROMPT_CAT_MAP: Record<string, 'Values' | 'Lifestyle' | 'Family' | 'Future'> = {
  VALUES: 'Values',
  LIFESTYLE: 'Lifestyle',
  FAMILY: 'Family',
  FUTURE: 'Future',
};

const PROMPT_CAT_REV: Record<'Values' | 'Lifestyle' | 'Family' | 'Future', string> = {
  Values: 'VALUES',
  Lifestyle: 'LIFESTYLE',
  Family: 'FAMILY',
  Future: 'FUTURE',
};

const MEET_TYPE_MAP: Record<string, 'Coffee' | 'Video Call' | 'Family Intro'> = {
  COFFEE: 'Coffee',
  VIDEO_CALL: 'Video Call',
  FAMILY_INTRO: 'Family Intro',
};

const MEET_STATUS_MAP: Record<string, 'proposed' | 'accepted' | 'declined'> = {
  PROPOSED: 'proposed',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapBackendProfile(raw: any, locale: Locale = 'mr'): Profile {
  const isEn = locale === 'en';
  const fb = raw.familyBackground as
    | {
        fatherOccupation?: string;
        motherOccupation?: string;
        siblings?: string;
        familyValues?: string;
      }
    | undefined;

  return {
    id: raw.userId || raw.id,
    userId: raw.userId || raw.id,
    name: (isEn && raw.nameEn) || raw.name || 'Member',
    age: raw.age ?? 27,
    gender: (raw.gender === 'Man' || raw.gender === 'Woman' || raw.gender === 'Non-binary'
      ? raw.gender
      : 'Woman') as Profile['gender'],
    height: raw.height || '5\'5"',
    city: (isEn && raw.cityEn) || raw.city || 'Pune',
    hometown: (isEn && raw.hometownEn) || raw.hometown || 'Pune',
    relocation: RELOCATION_MAP[raw.relocation] ?? 'Open to relocate',
    managedBy: MANAGED_MAP[raw.managedBy] ?? 'Self',
    timeline: TIMELINE_MAP[raw.timeline] ?? 'Within 1 year',
    faith: raw.faith || 'Hindu',
    community: raw.community || 'Marathi',
    subCommunity: raw.subCommunity || undefined,
    gotra: raw.gotra || undefined,
    rashi: raw.rashi || undefined,
    nakshatra: raw.nakshatra || undefined,
    manglik: raw.manglik ? MANGLIK_MAP[raw.manglik] ?? 'No' : undefined,
    nativePlace: raw.nativePlace || undefined,
    mamakul: raw.mamakul || undefined,
    familyBackground: fb
      ? {
          fatherOccupation: fb.fatherOccupation,
          motherOccupation: fb.motherOccupation,
          siblings: fb.siblings,
          familyValues: fb.familyValues ? FAMILY_VALUES_MAP[fb.familyValues] : undefined,
        }
      : undefined,
    annualIncomeRange: raw.annualIncomeRange || undefined,
    motherTongue: raw.motherTongue || 'मराठी',
    education: raw.education || '',
    profession: raw.profession || '',
    company: raw.company || '',
    diet: DIET_MAP[raw.diet] ?? 'Vegetarian',
    habits: raw.habits || '',
    verifiedId: Boolean(raw.verifiedId),
    verifiedWork: Boolean(raw.verifiedWork),
    activeLabel: raw.activeLabel || (isEn ? 'Active today' : 'आज सक्रिय'),
    privacyMode: PRIVACY_MAP[raw.privacyMode] ?? 'Open to Verified',
    matchNote: (isEn && raw.matchNoteEn) || raw.matchNote || undefined,
    compatibilityScore: raw.compatibilityScore ?? 85,
    sharedGround: Array.isArray(raw.sharedGround) ? raw.sharedGround : [],
    photos: Array.isArray(raw.photos)
      ? raw.photos.map((ph: { id: string; url: string; caption?: string; captionEn?: string }) => ({
          id: ph.id,
          url: ph.url,
          caption: (isEn && ph.captionEn) || ph.caption || '',
        }))
      : [],
    prompts: Array.isArray(raw.prompts)
      ? raw.prompts.map(
          (pr: {
            id: string;
            category: string;
            question: string;
            questionEn?: string;
            answer: string;
            answerEn?: string;
          }) => ({
            id: pr.id,
            category: PROMPT_CAT_MAP[pr.category] ?? 'Values',
            question: (isEn && pr.questionEn) || pr.question,
            answer: (isEn && pr.answerEn) || pr.answer,
          })
        )
      : [],
    familyTake: raw.familyTake
      ? {
          authorName: raw.familyTake.authorName,
          relation: raw.familyTake.relation,
          quote: (isEn && raw.familyTake.quoteEn) || raw.familyTake.quote,
        }
      : undefined,
    convoStarters: Array.isArray(raw.convoStarters) ? raw.convoStarters : [],
  };
}

export function serializeProfileForBackend(profile: Profile) {
  return {
    name: profile.name,
    age: profile.age,
    gender: profile.gender,
    height: profile.height,
    city: profile.city,
    hometown: profile.hometown,
    relocation: RELOCATION_REV[profile.relocation],
    managedBy: MANAGED_REV[profile.managedBy],
    timeline: TIMELINE_REV[profile.timeline],
    faith: profile.faith,
    community: profile.community,
    subCommunity: profile.subCommunity,
    gotra: profile.gotra,
    rashi: profile.rashi,
    nakshatra: profile.nakshatra,
    manglik: profile.manglik ? MANGLIK_REV[profile.manglik] : undefined,
    nativePlace: profile.nativePlace,
    mamakul: profile.mamakul,
    familyBackground: profile.familyBackground
      ? {
          fatherOccupation: profile.familyBackground.fatherOccupation,
          motherOccupation: profile.familyBackground.motherOccupation,
          siblings: profile.familyBackground.siblings,
          familyValues: profile.familyBackground.familyValues
            ? FAMILY_VALUES_REV[profile.familyBackground.familyValues]
            : undefined,
        }
      : undefined,
    annualIncomeRange: profile.annualIncomeRange,
    motherTongue: profile.motherTongue,
    education: profile.education,
    profession: profile.profession,
    company: profile.company,
    diet: DIET_REV[profile.diet],
    habits: profile.habits,
    privacyMode: PRIVACY_REV[profile.privacyMode],
    matchNote: profile.matchNote,
    prompts: profile.prompts.map((p) => ({
      category: PROMPT_CAT_REV[p.category],
      question: p.question,
      answer: p.answer,
    })),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapBackendPreferences(raw: any): PartnerPreferences {
  return {
    ageRange: [raw?.ageMin ?? 24, raw?.ageMax ?? 33],
    cities: Array.isArray(raw?.cities) ? raw.cities : [],
    faiths: Array.isArray(raw?.faiths) ? raw.faiths : [],
    subCommunities: Array.isArray(raw?.subCommunities) ? raw.subCommunities : [],
    diets: Array.isArray(raw?.diets) ? raw.diets.map((d: string) => DIET_MAP[d] ?? 'Vegetarian') : [],
    manglikPreference: raw?.manglikPreference ?? 'Any',
    verifiedOnly: Boolean(raw?.verifiedOnly),
    timeline: raw?.timeline || 'Any',
  };
}

export function serializePreferencesForBackend(prefs: PartnerPreferences) {
  return {
    ageMin: prefs.ageRange[0],
    ageMax: prefs.ageRange[1],
    cities: prefs.cities,
    faiths: prefs.faiths,
    subCommunities: prefs.subCommunities ?? [],
    diets: prefs.diets.map((d) => DIET_REV[d]),
    manglikPreference: prefs.manglikPreference ?? 'Any',
    verifiedOnly: prefs.verifiedOnly,
    timeline: prefs.timeline,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapBackendMessage(raw: any, viewerId: string): ChatMessage {
  return {
    id: raw.id,
    sender: raw.isSystem ? 'system' : raw.senderId === viewerId ? 'me' : 'them',
    text: raw.text,
    timestamp: raw.createdAt
      ? new Date(raw.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Just now',
    anchoredTo: raw.anchoredTo || undefined,
    meetingProposal: raw.meetingProposal
      ? {
          type: MEET_TYPE_MAP[raw.meetingProposal.type] ?? 'Coffee',
          date: raw.meetingProposal.dateLabel,
          location: raw.meetingProposal.location,
          status: MEET_STATUS_MAP[raw.meetingProposal.status] ?? 'proposed',
        }
      : undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapBackendInterest(raw: any, direction: 'received' | 'sent', locale: Locale): InterestItem {
  const peer = direction === 'received' ? raw.sender?.profile : raw.receiver?.profile;
  return {
    id: raw.id,
    profile: mapBackendProfile(peer ?? {}, locale),
    direction,
    anchoredTarget: raw.anchoredTarget,
    note: raw.note,
    timestamp: raw.createdAt ? new Date(raw.createdAt).toLocaleDateString() : 'Just now',
    status: (raw.status?.toLowerCase() ?? 'pending') as InterestItem['status'],
    isPriority: Boolean(raw.isPriority),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapBackendConversation(raw: any, viewerId: string, locale: Locale): Conversation {
  const partnerProfile = mapBackendProfile(raw.partnerProfile ?? {}, locale);
  const messages: ChatMessage[] = Array.isArray(raw.messages)
    ? raw.messages.map((m: unknown) => mapBackendMessage(m, viewerId))
    : raw.lastMessage
    ? [mapBackendMessage(raw.lastMessage, viewerId)]
    : [];

  return {
    id: raw.id,
    profile: partnerProfile,
    turn: raw.turn ?? 'yours',
    lastActive: raw.lastMessageAt
      ? new Date(raw.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Just now',
    anchoredContext: raw.anchoredContext || '',
    messages,
    weMetStatus:
      raw.weMetStatus === 'MET_POSITIVE'
        ? 'met_positive'
        : raw.weMetStatus === 'MET_NO_SPARK'
        ? 'met_no_spark'
        : 'not_yet',
  };
}

export function mapTierToMembership(tier?: string): UserAccount['membership'] {
  if (tier === 'SAATH_STARTER') return 'Saath Starter';
  if (tier === 'SAATH_PLUS') return 'Saath Plus';
  if (tier === 'SAATH_CONCIERGE') return 'Saath Concierge';
  return 'Free';
}

export function mapMembershipToApiTier(
  membership: UserAccount['membership']
): 'FREE' | 'SAATH_STARTER' | 'SAATH_PLUS' | 'SAATH_CONCIERGE' {
  if (membership === 'Saath Starter') return 'SAATH_STARTER';
  if (membership === 'Saath Plus') return 'SAATH_PLUS';
  if (membership === 'Saath Concierge') return 'SAATH_CONCIERGE';
  return 'FREE';
}
