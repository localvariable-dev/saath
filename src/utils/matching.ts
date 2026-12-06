/** Client-side compatibility ranking, gender filtering, and contextual question suggestion engine. */
import { Locale } from '../i18n/LocaleContext';
import { PartnerPreferences, Profile } from '../types';

export function getDefaultLookingFor(gender: Profile['gender']): 'Woman' | 'Man' | 'Any' {
  if (gender === 'Man') return 'Woman';
  if (gender === 'Woman') return 'Man';
  return 'Any';
}

export function scoreAndRankProfiles(
  candidates: Profile[],
  viewer: Profile,
  preferences: PartnerPreferences,
  locale: Locale
): Profile[] {
  const targetGender = preferences.lookingFor ?? getDefaultLookingFor(viewer.gender);

  const filtered = candidates.filter((candidate) => {
    if (candidate.id === viewer.id) return false;
    if (targetGender !== 'Any' && candidate.gender !== targetGender) return false;
    return true;
  });

  const scored = filtered.map((candidate) => {
    let score = 52;
    const sharedGround: string[] = [];

    // 1. Age preference fit (up to +12)
    const [minAge, maxAge] = preferences.ageRange;
    if (candidate.age >= minAge && candidate.age <= maxAge) {
      score += 12;
    } else if (candidate.age >= minAge - 2 && candidate.age <= maxAge + 2) {
      score += 5;
    } else {
      score -= 8;
    }

    // 2. City & relocation alignment (up to +12)
    const preferredCities = preferences.cities.map((c) => c.toLowerCase());
    const candidateCityLower = candidate.city.toLowerCase();
    const sameCity = viewer.city.toLowerCase() === candidateCityLower;
    const inPreferredCities = preferredCities.some((c) => candidateCityLower.includes(c));

    if (sameCity || inPreferredCities) {
      score += 12;
      sharedGround.push(
        locale === 'mr' ? `शहर जुळते (${candidate.city})` : `City match (${candidate.city})`
      );
    } else if (candidate.relocation !== 'Prefer same city') {
      score += 6;
      sharedGround.push(
        locale === 'mr' ? 'स्थलांतरास तयार' : 'Open to relocate'
      );
    }

    // 3. Faith, mother tongue & community roots (up to +10)
    if (viewer.motherTongue && candidate.motherTongue === viewer.motherTongue) {
      score += 5;
    }
    if (viewer.faith && candidate.faith === viewer.faith) {
      score += 3;
    }
    if (
      viewer.subCommunity &&
      candidate.subCommunity &&
      viewer.subCommunity === candidate.subCommunity
    ) {
      score += 2;
    }

    // 4. Marriage timeline alignment (up to +10)
    if (viewer.timeline === candidate.timeline) {
      score += 10;
      sharedGround.push(
        locale === 'mr' ? 'समान विवाह कालावधी' : 'Aligned timeline'
      );
    } else if (
      (viewer.timeline === 'Within 6 months' && candidate.timeline === 'Within 1 year') ||
      (viewer.timeline === 'Within 1 year' && candidate.timeline === 'Within 6 months')
    ) {
      score += 5;
    }

    // 5. Diet compatibility (up to +8)
    const dietAllowed =
      preferences.diets.length === 0 || preferences.diets.includes(candidate.diet);
    if (viewer.diet === candidate.diet) {
      score += 8;
      sharedGround.push(
        locale === 'mr'
          ? candidate.diet === 'Vegetarian'
            ? 'शाकाहारी'
            : 'समान आहार'
          : `${candidate.diet} diet`
      );
    } else if (dietAllowed) {
      score += 4;
    }

    // 6. Trust & verification (up to +8)
    if (candidate.verifiedId && candidate.verifiedWork) {
      score += 8;
      sharedGround.push(
        locale === 'mr' ? 'ओळख व नोकरी सत्यापित' : 'ID & Work Verified'
      );
    } else if (candidate.verifiedId) {
      score += 4;
    }

    // 7. Profile depth & family context (up to +5)
    if (candidate.familyTake) score += 2;
    if (candidate.matchNote) score += 1;
    if (candidate.prompts.length >= 2) score += 2;

    const finalScore = Math.max(60, Math.min(99, score));
    const mergedGround = Array.from(
      new Set([...sharedGround, ...candidate.sharedGround])
    ).slice(0, 3);

    return {
      ...candidate,
      compatibilityScore: finalScore,
      sharedGround: mergedGround,
    };
  });

  return scored.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}

export function getSuggestedQuestions(
  profile: Profile,
  viewer: Profile,
  anchoredTarget: string,
  locale: Locale
): string[] {
  const firstName = profile.name.split(' ')[0];
  const suggestions: string[] = [];
  const lowerTarget = anchoredTarget.toLowerCase();

  // 1. Anchor-aware contextual question
  if (lowerTarget.includes('photo') || lowerTarget.includes('फोटो')) {
    suggestions.push(
      locale === 'mr'
        ? `${firstName}, हा फोटो कुठला आहे? त्यामागील आठवण सांगशील का?`
        : `Hi ${firstName}, great photo! Where was this taken?`
    );
  } else if (lowerTarget.includes('prompt') || lowerTarget.includes('प्रॉम्प्ट')) {
    suggestions.push(
      locale === 'mr'
        ? `${firstName}, तुझ्या उत्तराशी मी खूप सहमत आहे — याबद्दल अजून जाणून घ्यायला आवडेल.`
        : `Hi ${firstName}, your answer really resonated with me — would love to hear more!`
    );
  }

  // 2. Shared city / hometown / profession hook
  if (viewer.city.toLowerCase() === profile.city.toLowerCase()) {
    suggestions.push(
      locale === 'mr'
        ? `आपण दोघेही ${profile.city} मध्ये आहोत! वीकेंडला तुझं आवडतं ठिकाण कोणतं?`
        : `We’re both in ${profile.city}! What’s your favorite weekend spot around the city?`
    );
  } else if (profile.nativePlace || profile.hometown) {
    const roots = profile.nativePlace || profile.hometown;
    suggestions.push(
      locale === 'mr'
        ? `${roots} मधली तुझी सर्वात आवडती आठवण किंवा सण कोणता?`
        : `What do you miss most about ${roots} when you’re away?`
    );
  }

  // 3. Merge profile's curated starters
  for (const starter of profile.convoStarters) {
    if (!suggestions.includes(starter)) {
      suggestions.push(starter);
    }
  }

  return suggestions.slice(0, 4);
}
