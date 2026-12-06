/** Server-side compatibility scoring, shared ground computation, and bilingual domain helpers. */
import { Locale, PartnerPreferences, Profile } from '@prisma/client';

export function computeCompatibility(
  viewerProfile: Profile | null,
  viewerPrefs: PartnerPreferences | null,
  candidate: Profile,
  locale: Locale
): { compatibilityScore: number; sharedGround: string[] } {
  let score = 68;
  const sharedGround: string[] = [];

  if (viewerProfile) {
    if (viewerProfile.city === candidate.city || viewerProfile.cityEn === candidate.cityEn) {
      score += 8;
      sharedGround.push(locale === 'mr' ? `समान शहर (${candidate.city})` : `Same city (${candidate.cityEn || candidate.city})`);
    }
    if (viewerProfile.diet === candidate.diet) {
      score += 6;
      sharedGround.push(
        locale === 'mr'
          ? candidate.diet === 'VEGETARIAN'
            ? 'शाकाहारी'
            : 'समान आहार'
          : 'Matching Diet'
      );
    }
    if (viewerProfile.timeline === candidate.timeline) {
      score += 5;
      sharedGround.push(locale === 'mr' ? 'समान विवाह कालावधी' : 'Aligned timeline');
    }
    if (viewerProfile.motherTongue === candidate.motherTongue) {
      score += 4;
    }
  }

  if (candidate.verifiedId && candidate.verifiedWork) {
    score += 5;
    sharedGround.push(locale === 'mr' ? 'ओळखपत्र व नोकरी सत्यापित' : 'ID & Work Verified');
  }

  if (viewerPrefs?.cities?.length && viewerPrefs.cities.includes(candidate.city)) {
    score += 3;
  }

  if (candidate.manglik === 'NO' || candidate.manglik === 'DO_NOT_BELIEVE') {
    score += 1;
  }

  return {
    compatibilityScore: Math.min(99, score),
    sharedGround: sharedGround.slice(0, 4),
  };
}

export const SYSTEM_MESSAGES = {
  acceptedInterest: (name: string, locale: Locale) =>
    locale === 'mr'
      ? `तुम्ही ${name} यांचा प्रस्ताव स्वीकारला.`
      : `You accepted ${name}’s interest.`,
  gracefulExit: (name: string, reason: string, locale: Locale) =>
    locale === 'mr'
      ? `${name} यांनी संवाद आदरपूर्वक बंद केला: "${reason}"`
      : `${name} closed the conversation respectfully: "${reason}"`,
};
